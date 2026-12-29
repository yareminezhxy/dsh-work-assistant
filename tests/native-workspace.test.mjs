import test from 'node:test'
import assert from 'node:assert/strict'
import { realpathSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { Readable } from 'node:stream'
import { WorkAssistantStore, normalizeSyncPayload } from '../src/host/core/store.js'
import { RemoteAssistantService } from '../src/host/remote/remote.js'
import { select } from '../src/host/sync/sync.js'
import { apply } from '../index.js'

function fakeGateway() {
  const sent = []
  return {
    sent,
    async start() {},
    async stop() {},
    async sendMessage(message) { sent.push(message) },
    async sendAttachment() {},
  }
}

function fakeSc() {
  const calls = { create: [], state: [], prompt: [], wait: [], cancel: [] }
  const sc = {
    calls,
    nextSessionId: 'sess_1',
    createError: undefined,
    stateError: undefined,
    onCreate: undefined,
    async create(options) {
      calls.create.push({ ...options })
      if (sc.createError) throw sc.createError
      if (sc.onCreate) return await sc.onCreate(options)
      return { sessionId: sc.nextSessionId }
    },
    async state(input) {
      calls.state.push(input)
      if (sc.stateError) throw sc.stateError
      return { cursor: 0 }
    },
    async prompt(input) {
      calls.prompt.push(input)
      return { accepted: true }
    },
    async wait(input) {
      calls.wait.push(input)
      return { reason: 'idle', state: { cursor: 1 }, output: { records: [] } }
    },
    async cancel(input) {
      calls.cancel.push(input)
      return { accepted: true }
    },
  }
  return sc
}

function buildRegistry({
  workspaceId = 'ws_1',
  environmentId = 'env_1',
  workspaceDir,
  resources,
  sessionIds = [],
  archivedSessionIds = [],
} = {}) {
  const workspace = {
    id: workspaceId,
    defaultEnvironmentId: environmentId,
    sessionIds: [...sessionIds],
  }
  const environment = {
    id: environmentId,
    resources: resources ?? [{ kind: 'dir', path: workspaceDir }],
  }
  const calls = { get: [], environmentGet: [] }
  const registry = {
    workspace,
    environment,
    calls,
    archivedSessionIds,
    async get(id) {
      calls.get.push(id)
      return id === workspace.id ? workspace : undefined
    },
    environments: {
      async get(id) {
        calls.environmentGet.push(id)
        return id === environment.id ? environment : undefined
      },
    },
  }
  return registry
}

function makeFixture(t, { registry, sc = fakeSc(), root, storePath } = {}) {
  const ownRoot = root ?? mkdtempSync(join(tmpdir(), 'wa161-'))
  if (!root) t.after(() => rmSync(ownRoot, { recursive: true, force: true }))
  const filePath = storePath ?? join(ownRoot, 'data', 'state.json')
  const store = new WorkAssistantStore({ filePath })
  const gateway = fakeGateway()
  const remote = new RemoteAssistantService({
    store,
    getSessionController: () => sc,
    getWorkspaceRegistry: () => registry,
    gatewayFactory: () => gateway,
    command: '/nonexistent-feishu-cli',
    log: { warn() {}, error() {} },
  })
  remote.gateway = gateway
  return { root: ownRoot, storePath: filePath, store, remote, gateway, sc, registry }
}

function enableAndBind(store) {
  store.updateRemote({ enabled: true })
  return store.addRemoteBinding({ userId: 'u1', chatId: 'c1' })
}

async function runRemoteTurn(remote, binding, text = '你好') {
  const row = remote.tasks.enqueue({
    bindingId: binding.id,
    text,
    messageId: 'm1',
    userId: binding.userId,
    chatId: binding.chatId,
  })
  const item = {
    taskId: row.id,
    bindingId: binding.id,
    text,
    messageId: 'm1',
    userId: binding.userId,
    chatId: binding.chatId,
  }
  const turn = {
    item,
    cancelled: false,
    startedAt: remote.now(),
    waitAbort: new AbortController(),
    progressSent: false,
  }
  await remote.runTurn(item, turn)
  return row
}

async function prepareNativeSession(t, { registry, sc }) {
  const fixture = makeFixture(t, { registry, sc })
  const dir = mkdtempSync(join(fixture.root, 'workspace-'))
  registry.environment.resources = [{ kind: 'dir', path: dir }]
  const binding = enableAndBind(fixture.store)
  await fixture.remote.act('remote-set-workspace', { workspaceId: registry.workspace.id, workspace: dir })
  sc.nextSessionId = 'sess_1'
  sc.onCreate = () => {
    if (!registry.workspace.sessionIds.includes('sess_1')) registry.workspace.sessionIds.push('sess_1')
    return { sessionId: 'sess_1' }
  }
  await runRemoteTurn(fixture.remote, binding)
  assert.equal(fixture.store.state.remote.sessionId, 'sess_1')
  assert.equal(sc.calls.create.length, 1)
  assert.equal(sc.calls.prompt.length, 1)
  return { ...fixture, dir, binding }
}

test('manual workspace path clears native binding and keeps legacy directory creation', async (t) => {
  const sc = fakeSc()
  const fixture = makeFixture(t, { sc })
  const manualDir = join(fixture.root, 'manual', 'nested')
  fixture.store.updateRemote({ workspaceId: 'ws_old', environmentId: 'env_old', sessionId: 'sess_old' })
  const outcome = await fixture.remote.act('remote-set-workspace', { workspace: manualDir })
  assert.equal(outcome.workspace, resolve(manualDir))
  assert.equal(outcome.newSession, true)
  assert.equal(existsSync(manualDir), true)
  assert.equal(fixture.store.state.remote.workspaceId, '')
  assert.equal(fixture.store.state.remote.environmentId, '')
  assert.equal(fixture.store.state.remote.sessionId, '')
  assert.equal(fixture.store.state.remote.pendingSession, null)
})

test('native workspace binding validates registry resources and persists workspaceId/environmentId', async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'wa161-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const workspaceDir = join(root, 'workspace')
  mkdirSync(workspaceDir)
  const registry = buildRegistry({ workspaceDir })
  const fixture = makeFixture(t, { registry, root })
  const outcome = await fixture.remote.act('remote-set-workspace', {
    workspaceId: 'ws_1',
    workspace: workspaceDir,
  })
  assert.equal(outcome.workspace, realpathSync(workspaceDir))
  assert.equal(outcome.workspaceId, 'ws_1')
  assert.equal(outcome.environmentId, 'env_1')
  assert.equal(outcome.newSession, false)
  assert.equal(fixture.store.state.remote.workspace, realpathSync(workspaceDir))
  assert.equal(fixture.store.state.remote.workspaceId, 'ws_1')
  assert.equal(fixture.store.state.remote.environmentId, 'env_1')
  const saved = JSON.parse(readFileSync(fixture.storePath, 'utf8'))
  assert.equal(saved.remote.workspaceId, 'ws_1')
  assert.equal(saved.remote.environmentId, 'env_1')
  // Switching native workspaces keeps the original session-clearing behavior.
  const secondDir = join(root, 'workspace2')
  mkdirSync(secondDir)
  fixture.store.updateRemote({ sessionId: 'sess_old' })
  registry.workspace.sessionIds.push('sess_old')
  registry.environment.resources = [{ kind: 'dir', path: secondDir }]
  const switched = await fixture.remote.act('remote-set-workspace', {
    workspaceId: 'ws_1',
    workspace: secondDir,
  })
  assert.equal(switched.newSession, true)
  assert.equal(fixture.store.state.remote.sessionId, '')
  assert.equal(fixture.store.state.remote.workspace, realpathSync(secondDir))
})

test('native workspace binding rejects invalid paths/resources and never creates directories', async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'wa161-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const workspaceDir = join(root, 'workspace')
  const otherDir = join(root, 'other')
  mkdirSync(workspaceDir)
  mkdirSync(otherDir)
  const missingDir = join(root, 'missing')

  const cases = [
    {
      name: 'missing directory',
      workspaceDir: missingDir,
      build: () => buildRegistry({ workspaceDir: missingDir }),
    },
    {
      name: 'relative path',
      workspaceDir: 'relative/workspace',
      build: () => buildRegistry({ workspaceDir }),
    },
    {
      name: 'resource path mismatch',
      workspaceDir,
      build: () => buildRegistry({ workspaceDir, resources: [{ kind: 'dir', path: otherDir }] }),
    },
    {
      name: 'multiple resources',
      workspaceDir,
      build: () => buildRegistry({
        workspaceDir,
        resources: [
          { kind: 'dir', path: workspaceDir },
          { kind: 'dir', path: otherDir },
        ],
      }),
    },
    {
      name: 'non-local resource',
      workspaceDir,
      build: () => buildRegistry({ workspaceDir, resources: [{ type: 'remote', path: workspaceDir }] }),
    },
    {
      name: 'relative resource path',
      workspaceDir,
      build: () => buildRegistry({ workspaceDir, resources: [{ kind: 'dir', path: 'workspace' }] }),
    },
    {
      name: 'root resource',
      workspaceDir: '/',
      build: () => buildRegistry({ workspaceDir: '/', resources: [{ kind: 'dir', path: '/' }] }),
    },
    {
      name: 'unknown workspace',
      workspaceDir,
      build: () => ({ ...buildRegistry({ workspaceDir }), get: async () => undefined }),
    },
    {
      name: 'missing environment',
      workspaceDir,
      build: () => ({
        ...buildRegistry({ workspaceDir }),
        environments: { get: async () => undefined },
      }),
    },
  ]

  for (const entry of cases) {
    await t.test(entry.name, async () => {
      const registry = entry.build()
      const fixture = makeFixture(t, { registry, root: undefined })
      fixture.store.updateRemote({ workspace: resolve(otherDir) })
      const before = fixture.store.state.remote.workspace
      await assert.rejects(
        fixture.remote.act('remote-set-workspace', {
          workspaceId: 'ws_1',
          workspace: entry.workspaceDir,
        }),
        /工作|环境|目录/,
      )
      assert.equal(fixture.store.state.remote.workspace, before)
      assert.equal(fixture.store.state.remote.workspaceId, '')
      assert.equal(fixture.store.state.remote.environmentId, '')
      assert.equal(existsSync(missingDir), false)
    })
  }
})

test('first native execution creates session with workspaceId, verifies membership and saves', async (t) => {
  const registry = buildRegistry({ workspaceDir: '' })
  const fixture = makeFixture(t, { registry })
  const dir = mkdtempSync(join(fixture.root, 'workspace-'))
  registry.environment.resources = [{ kind: 'dir', path: dir }]
  const binding = enableAndBind(fixture.store)
  await fixture.remote.act('remote-set-workspace', { workspaceId: 'ws_1', workspace: dir })
  const sc = fixture.sc
  sc.nextSessionId = 'sess_new'
  sc.onCreate = () => {
    registry.workspace.sessionIds.push('sess_new')
    return { sessionId: 'sess_new' }
  }
  await runRemoteTurn(fixture.remote, binding)
  assert.deepEqual(sc.calls.create, [{ workspaceId: 'ws_1' }])
  assert.equal(fixture.store.state.remote.sessionId, 'sess_new')
  assert.equal(fixture.store.state.remote.pendingSession, null)
  assert.equal(fixture.store.hasConversation('sess_new'), true)
  const getCallsBefore = registry.calls.get.length
  assert.ok(getCallsBefore >= 2, 'membership must be re-queried after create')
  const saved = JSON.parse(readFileSync(fixture.storePath, 'utf8'))
  assert.equal(saved.remote.sessionId, 'sess_new')
  assert.equal(saved.remote.workspaceId, 'ws_1')
  assert.equal(saved.remote.environmentId, 'env_1')
})

test('native session creation only accepts a newly created session id', async (t) => {
  const registry = buildRegistry({ workspaceDir: '', sessionIds: ['sess_existing'] })
  const fixture = makeFixture(t, { registry })
  const dir = mkdtempSync(join(fixture.root, 'workspace-'))
  registry.environment.resources = [{ kind: 'dir', path: dir }]
  const binding = enableAndBind(fixture.store)
  await fixture.remote.act('remote-set-workspace', { workspaceId: 'ws_1', workspace: dir })
  const sc = fixture.sc
  sc.nextSessionId = 'sess_existing'
  await assert.rejects(runRemoteTurn(fixture.remote, binding), /新|会话/)
  assert.equal(fixture.store.state.remote.sessionId, '')
  assert.equal(fixture.store.hasConversation('sess_existing'), false)
  assert.equal(sc.calls.prompt.length, 0)
})

test('each native execution revalidates workspace, environment, membership and archived sessions', async (t) => {
  const cases = [
    {
      name: 'workspace directory removed',
      async mutate({ dir, registry }) {
        rmSync(dir, { recursive: true, force: true })
        return { verify: () => assert.equal(existsSync(dir), false) }
      },
    },
    {
      name: 'environment resource path changed',
      async mutate({ root, registry }) {
        const other = join(root, 'other')
        mkdirSync(other)
        registry.environment.resources = [{ kind: 'dir', path: other }]
      },
    },
    {
      name: 'default environment changed',
      async mutate({ registry }) {
        registry.workspace.defaultEnvironmentId = 'env_2'
      },
    },
    {
      name: 'session removed from workspace membership',
      async mutate({ registry }) {
        registry.workspace.sessionIds = []
      },
    },
    {
      name: 'session archived in registry array',
      async mutate({ registry }) {
        registry.archivedSessionIds = ['sess_1']
      },
    },
    {
      name: 'session archived in registry Set',
      async mutate({ registry }) {
        registry.archivedSessionIds = new Set(['sess_1'])
      },
    },
    {
      name: 'registry lookup fails',
      async mutate({ registry }) {
        registry.get = async () => { throw new Error('mount lost') }
      },
    },
    {
      name: 'session state is not found',
      async mutate({ sc }) {
        sc.stateError = Object.assign(new Error('not found'), { code: 'session/not-found' })
      },
    },
  ]

  for (const entry of cases) {
    await t.test(entry.name, async () => {
      const registry = buildRegistry({ workspaceDir: '' })
      const sc = fakeSc()
      const prepared = await prepareNativeSession(t, {
        registry,
        sc,
      })
      const mutation = await entry.mutate({ dir: prepared.dir, root: prepared.root, registry, sc })
      const beforeCreate = sc.calls.create.length
      const beforePrompt = sc.calls.prompt.length
      await assert.rejects(runRemoteTurn(prepared.remote, prepared.binding), /工作|环境|会话|归档|挂载/)
      assert.equal(sc.calls.create.length, beforeCreate, 'must not create a fallback session')
      assert.equal(sc.calls.prompt.length, beforePrompt, 'must not submit to the session')
      assert.equal(prepared.store.state.remote.sessionId, 'sess_1')
      mutation?.verify?.()
    })
  }
})

test('post-create membership verification failure persists pending check and blocks duplicate creation until desktop rebinds', async (t) => {
  const registry = buildRegistry({ workspaceDir: '' })
  const sc = fakeSc()
  const fixture = makeFixture(t, { registry, sc })
  const dir = mkdtempSync(join(fixture.root, 'workspace-'))
  registry.environment.resources = [{ kind: 'dir', path: dir }]
  const binding = enableAndBind(fixture.store)
  await fixture.remote.act('remote-set-workspace', { workspaceId: 'ws_1', workspace: dir })
  sc.nextSessionId = 'sess_orphan'
  await assert.rejects(runRemoteTurn(fixture.remote, binding), /核对|重新绑定/)
  assert.equal(sc.calls.create.length, 1)
  assert.equal(sc.calls.create[0].workspaceId, 'ws_1')
  assert.equal(fixture.store.state.remote.sessionId, '')
  assert.equal(fixture.store.hasConversation('sess_orphan'), false)
  assert.ok(fixture.store.state.remote.pendingSession)
  assert.equal(fixture.store.state.remote.pendingSession.sessionId, 'sess_orphan')
  const saved = JSON.parse(readFileSync(fixture.storePath, 'utf8'))
  assert.equal(saved.remote.pendingSession.sessionId, 'sess_orphan')

  // A fresh service reading the persisted state must not call create again.
  const sc2 = fakeSc()
  const reopened = makeFixture(t, {
    registry,
    sc: sc2,
    root: fixture.root,
    storePath: fixture.storePath,
  })
  assert.ok(reopened.store.state.remote.pendingSession)
  await assert.rejects(runRemoteTurn(reopened.remote, binding), /待核对|重新绑定/)
  assert.equal(sc2.calls.create.length, 0)
  assert.equal(sc2.calls.prompt.length, 0)

  // Desktop rebinding clears the pending check and allows a fresh creation.
  await reopened.remote.act('remote-set-workspace', { workspaceId: 'ws_1', workspace: dir })
  assert.equal(reopened.store.state.remote.pendingSession, null)
  sc2.onCreate = () => {
    registry.workspace.sessionIds.push('sess_recovered')
    return { sessionId: 'sess_recovered' }
  }
  await runRemoteTurn(reopened.remote, binding)
  assert.equal(sc2.calls.create.length, 1)
  assert.equal(reopened.store.state.remote.sessionId, 'sess_recovered')
})

test('mount failure during create persists pending check and blocks repeat creation', async (t) => {
  const registry = buildRegistry({ workspaceDir: '' })
  const sc = fakeSc()
  const fixture = makeFixture(t, { registry, sc })
  const dir = mkdtempSync(join(fixture.root, 'workspace-'))
  registry.environment.resources = [{ kind: 'dir', path: dir }]
  const binding = enableAndBind(fixture.store)
  await fixture.remote.act('remote-set-workspace', { workspaceId: 'ws_1', workspace: dir })
  sc.createError = new Error('workspace mount unavailable')
  await assert.rejects(runRemoteTurn(fixture.remote, binding), /创建远程助理会话失败|重新绑定/)
  assert.equal(sc.calls.create.length, 1)
  assert.equal(fixture.store.state.remote.sessionId, '')
  assert.ok(fixture.store.state.remote.pendingSession)
  assert.match(fixture.store.state.remote.pendingSession.error, /挂载会话失败/)
  const sc2 = fakeSc()
  const reopened = makeFixture(t, {
    registry,
    sc: sc2,
    root: fixture.root,
    storePath: fixture.storePath,
  })
  await assert.rejects(runRemoteTurn(reopened.remote, binding), /待核对|重新绑定/)
  assert.equal(sc2.calls.create.length, 0)
})

test('registry failure during post-create re-query persists pending check', async (t) => {
  const registry = buildRegistry({ workspaceDir: '' })
  const sc = fakeSc()
  const fixture = makeFixture(t, { registry, sc })
  const dir = mkdtempSync(join(fixture.root, 'workspace-'))
  registry.environment.resources = [{ kind: 'dir', path: dir }]
  const binding = enableAndBind(fixture.store)
  await fixture.remote.act('remote-set-workspace', { workspaceId: 'ws_1', workspace: dir })
  let getCalls = 0
  const originalGet = registry.get.bind(registry)
  registry.get = async (id) => {
    getCalls += 1
    if (getCalls >= 2) throw new Error('mount gone')
    return await originalGet(id)
  }
  sc.nextSessionId = 'sess_mount_lost'
  await assert.rejects(runRemoteTurn(fixture.remote, binding), /核对|重新绑定/)
  assert.equal(sc.calls.create.length, 1)
  assert.equal(fixture.store.state.remote.sessionId, '')
  assert.equal(fixture.store.state.remote.pendingSession.sessionId, 'sess_mount_lost')
  assert.match(fixture.store.state.remote.pendingSession.error, /核对新会话成员失败/)
})

test('legacy unbound execution still creates session with cwd', async (t) => {
  const sc = fakeSc()
  const fixture = makeFixture(t, { sc })
  const dir = join(fixture.root, 'legacy-workspace')
  const binding = enableAndBind(fixture.store)
  await fixture.remote.act('remote-set-workspace', { workspace: dir })
  sc.nextSessionId = 'sess_legacy'
  await runRemoteTurn(fixture.remote, binding)
  assert.deepEqual(sc.calls.create, [{ cwd: resolve(dir) }])
  assert.equal(fixture.store.state.remote.sessionId, 'sess_legacy')
  assert.equal(fixture.store.state.remote.workspaceId, '')
  assert.equal(fixture.store.hasConversation('sess_legacy'), true)
})

test('Gitee sync selection does not include native workspace fields', async (t) => {
  const registry = buildRegistry({ workspaceDir: '' })
  const fixture = makeFixture(t, { registry })
  const dir = mkdtempSync(join(fixture.root, 'workspace-'))
  registry.environment.resources = [{ kind: 'dir', path: dir }]
  await fixture.remote.act('remote-set-workspace', { workspaceId: 'ws_1', workspace: dir })
  const payload = normalizeSyncPayload({
    profile: fixture.store.state.profile,
    memories: [],
    goals: [],
  }, Date.now())
  assert.deepEqual(Object.keys(payload).sort(), ['goals', 'memories', 'profile'])
  const selected = select(fixture.store.state)
  assert.deepEqual(Object.keys(selected).sort(), ['goals', 'memories', 'profile'])
  const text = JSON.stringify(selected)
  assert.equal(text.includes('workspaceId'), false)
  assert.equal(text.includes('environmentId'), false)
})

test('index.js passes ctx.get("workspaceRegistry") into the remote service', async (t) => {
  const root = mkdtempSync(join(tmpdir(), 'wa161-index-'))
  const previousHome = process.env.DSH_HOME
  process.env.DSH_HOME = root
  t.after(() => {
    if (previousHome === undefined) delete process.env.DSH_HOME
    else process.env.DSH_HOME = previousHome
    rmSync(root, { recursive: true, force: true })
  })
  const workspaceDir = join(root, 'workspace')
  mkdirSync(workspaceDir)
  const registry = buildRegistry({ workspaceDir })
  const disposers = []
  let handler
  const ctx = {
    logger: { warn() {}, error() {} },
    get(name) {
      if (name === 'workspaceRegistry') return registry
      return undefined
    },
    effect(fn) {
      const dispose = fn()
      if (typeof dispose === 'function') disposers.push(dispose)
    },
    tools: { register() { return () => {} } },
    systemPrompt: { section() { return () => {} } },
    webServer: {
      register(route) {
        handler = route.handler
        return () => {}
      },
    },
  }
  apply(ctx)
  assert.equal(typeof handler, 'function')
  const body = JSON.stringify({
    action: 'remote-set-workspace',
    payload: { workspaceId: 'ws_1', workspace: workspaceDir },
  })
  const req = Readable.from([Buffer.from(body)])
  req.method = 'POST'
  req.headers = {
    'content-type': 'application/json',
    'content-length': String(Buffer.byteLength(body)),
  }
  let responseBody = ''
  const res = {
    headersSent: false,
    writeHead() {},
    end(text = '') { responseBody += text },
  }
  await handler(req, res)
  const parsed = JSON.parse(responseBody)
  assert.equal(parsed.ok, true)
  assert.equal(parsed.state.remote.workspaceId, 'ws_1')
  assert.equal(parsed.state.remote.environmentId, 'env_1')
  assert.equal(parsed.state.remote.workspace, realpathSync(workspaceDir))
  for (const dispose of disposers.reverse()) dispose()
})

test('desktop approvals stay on desktop and busy sessions reject remote submissions', async t => {
  const registry = buildRegistry({})
  const sc = fakeSc()
  const { remote, binding, gateway, dir } = await prepareNativeSession(t, { registry, sc })
  const count = gateway.sent.length
  const ack = await remote.registerPending({ sessionId: 'sess_1', kind:'approval', key:'local-only' })
  assert.equal(ack.code, null)
  assert.equal(gateway.sent.length, count)
  sc.state = async () => ({ running:true, cursor:2 })
  await assert.rejects(runRemoteTurn(remote, binding), /正在执行/)
  assert.equal(sc.calls.prompt.length, 1)
  await assert.rejects(remote.act('remote-set-workspace', {
    workspace: dir, workspaceId: registry.workspace.id, environmentId:'stale',
  }), /环境已变化/)
})

test('desktop native navigation checks the expected workspace, archive, visibility and late attachment', async () => {
  const { runInNewContext } = await import('node:vm')
  let spec
  runInNewContext(readFileSync(new URL('../dist/client.js', import.meta.url), 'utf8'), {
    window: { __ModuleLoader__: { load(s) { spec = s } } }, setTimeout, clearTimeout,
  })
  const api = spec.factory(() => ({})).__test
  const w = { workspaceId:'w', path:'/project', defaultEnvironmentId:'e', sessionIds:['s'] }
  const snapshot = { items:[w], archivedSessionIds:[], phase:'ready' }
  const list = { byId:{ s:{} } }
  const expected = api.nativeWorkspaceIdentity(w)
  const check = () => api.validateNativeOpenSession(snapshot, list, 'w', 's', expected)
  assert.ok(check().ok)
  w.defaultEnvironmentId = 'other'
  assert.equal(check().reason, 'stale')
  w.defaultEnvironmentId = 'e'
  snapshot.archivedSessionIds = ['s']
  assert.equal(check().reason, 'archived')
  snapshot.archivedSessionIds = []
  w.sessionIds = []
  assert.equal(check().ok, false)
  const options = { workspaceId:'w', sessionId:'s', expectedWorkspace:expected,
    workspaces:{list:{getSnapshot:()=>snapshot}}, sessions:{list:{getSnapshot:()=>list}} }
  assert.equal((await api.waitForNativeSessionVisible({...options,timeoutMs:0})).reason, 'timeout')
  const waiting = api.waitForNativeSessionVisible(options)
  w.sessionIds.push('s')
  assert.ok((await waiting).ok)
})
