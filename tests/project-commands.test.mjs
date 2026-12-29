import test from 'node:test'
import assert from 'node:assert/strict'
import { ProjectCommands } from '../src/host/tasks/project-commands.js'

function setup() {
  let clock = 1_000_000
  const sent = []
  const enqueued = []
  const listCalls = []
  const resolvedCalls = []
  const boundCalls = []
  const alphaWorkspace = {
    id: 'w1',
    sessionIds: ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'],
    archivedSessionIds: ['s7'],
  }
  const betaWorkspace = { id: 'w2', sessionIds: ['b1'] }
  const projects = [
    { alias: 'alpha', workspaceId: 'w1', environmentId: 'e1', workspace: '/real/alpha', bindingId: 'b1', history: true, resume: true },
    { alias: 'beta', workspaceId: 'w2', environmentId: 'e2', workspace: '/real/beta', bindingId: 'b1', history: false, resume: false },
    { alias: 'other', workspaceId: 'w3', environmentId: 'e3', workspace: '/real/other', bindingId: 'b2', history: true, resume: true },
  ]
  const items = [
    { sessionId: 's1', updatedAt: '2024-01-01T00:00:00Z', running: false, projections: { values: { title: 'S1' } } },
    { sessionId: 's2', updatedAt: '2024-01-02T00:00:00Z', running: false, projections: { values: { title: 'S2' } } },
    { sessionId: 's3', updatedAt: '2024-01-03T00:00:00Z', running: false, projections: { values: { title: 'S3' } } },
    { sessionId: 's4', updatedAt: '2024-01-04T00:00:00Z', running: false, projections: { values: { title: 'S4' } } },
    { sessionId: 's5', updatedAt: '2024-01-05T00:00:00Z', running: true, projections: { values: { title: 'S5' } } },
    { sessionId: 's6', updatedAt: '2024-01-06T00:00:00Z', running: false, projections: { values: { title: 'S6' } } },
    { sessionId: 's7', updatedAt: '2024-01-08T00:00:00Z', running: false, projections: { values: { title: 'S7 archived' } } },
    { sessionId: 's8', updatedAt: '2024-01-09T00:00:00Z', running: false, projections: { values: { title: 'S8 archived' } } },
    { sessionId: 'outsider', updatedAt: '2024-02-01T00:00:00Z', running: false, projections: { values: { title: 'Outsider' } } },
  ]
  for (const item of items) {
    item.cwd = '/real/alpha'
    Object.defineProperty(item, 'body', {
      enumerable: false,
      get() { throw new Error('body must not be read') },
    })
  }
  const workspaces = { w1: alphaWorkspace, w2: betaWorkspace, w3: { id: 'w3', sessionIds: [] } }
  const registry = { archivedSessionIds: ['s8'] }
  const host = {
    store: { state: { remote: { projects } } },
    now: () => clock,
    bound: true,
    items,
    projects,
    workspaces,
    registry,
    sent,
    enqueued,
    listCalls,
    resolvedCalls,
    boundCalls,
    isBound(id) {
      boundCalls.push(id)
      return this.bound
    },
    async resolveWorkspaceBinding(workspaceId, workspace) {
      resolvedCalls.push([workspaceId, workspace])
      if (workspaceId === 'bad') throw new Error('failed /secret/path')
      const project = projects.find(item => item.workspaceId === workspaceId && item.workspace === workspace)
      if (!project) throw new Error(`failed ${workspace}`)
      return {
        workspace: workspaces[workspaceId],
        environmentId: project.environmentId,
        realPath: project.workspace,
      }
    },
    getSessionController() {
      return {
        state() { throw new Error('content must not be read') },
        messages() { throw new Error('content must not be read') },
        async list(args, signal) {
          listCalls.push({ args, signal })
          return { items: host.items }
        },
      }
    },
    getWorkspaceRegistry() {
      return registry
    },
    async enqueueProjects(origin, jobs) {
      enqueued.push({ origin, jobs })
    },
    async safeSend(chatId, text, key) {
      sent.push({ chatId, text, key })
      return true
    },
  }
  const origin = { bindingId: 'b1', chatId: 'chat-1', messageId: 'm1' }
  const commands = new ProjectCommands(host)
  return {
    host, commands, origin, projects, alphaWorkspace, registry,
    advance(ms) { clock += ms },
  }
}

test('matches only project commands and blocks invalid arguments', async () => {
  const { commands, host, origin } = setup()
  assert.equal(await commands.handle('hello', origin), false)
  assert.equal(await commands.handle('/unknown', origin), false)
  assert.equal(host.sent.length, 0)

  assert.equal(await commands.handle('/projects extra', origin), true)
  assert.equal(await commands.handle('/run alpha', origin), true)
  assert.equal(await commands.handle('/run', origin), true)
  assert.equal(await commands.handle('/batch alpha task', origin), true)
  assert.equal(await commands.handle('/batch\nalpha task\nbeta', origin), true)
  assert.equal(await commands.handle('/batch\n' + 'alpha t\n'.repeat(6), origin), true)
  assert.equal(await commands.handle('/sessions alpha extra', origin), true)
  assert.equal(await commands.handle('/continue alpha 1', origin), true)
  assert.equal(await commands.handle('/continue alpha 0 task', origin), true)
  assert.equal(await commands.handle('/continue alpha 6 task', origin), true)
  assert.equal(host.enqueued.length, 0)
  assert.ok(host.sent.every(entry => entry.text.includes('参数无效')))
})

test('/projects lists only projects bound to origin and respects isBound', async () => {
  const { commands, host, origin } = setup()
  assert.equal(await commands.handle('/projects', origin), true)
  assert.match(host.sent.at(-1).text, /alpha/)
  assert.match(host.sent.at(-1).text, /beta/)
  assert.doesNotMatch(host.sent.at(-1).text, /other/)
  assert.doesNotMatch(host.sent.at(-1).text, /\/real\//)
  assert.ok(host.boundCalls.every(id => id === 'b1'))

  host.bound = false
  const count = host.sent.length
  assert.equal(await commands.handle('/projects', origin), true)
  assert.equal(host.sent.length, count)
})

test('/run validates workspace and enqueues multiline text without sessionId', async () => {
  const { commands, host, origin, projects } = setup()
  assert.equal(await commands.handle('/run alpha line one\nline two', origin), true)
  assert.equal(host.enqueued.length, 1)
  const job = host.enqueued[0].jobs[0]
  assert.equal(host.enqueued[0].origin, origin)
  assert.equal(job.project, projects[0])
  assert.equal(job.text, 'line one\nline two')
  assert.equal('sessionId' in job, false)
  assert.deepEqual(host.resolvedCalls[0], ['w1', '/real/alpha'])
  assert.equal(host.sent.length, 0)

  assert.equal(await commands.handle('/run other task', origin), true)
  assert.equal(host.enqueued.length, 1)
  assert.match(host.sent.at(-1).text, /无权访问/)

  const original = host.resolveWorkspaceBinding
  host.resolveWorkspaceBinding = async () => ({
    workspace: host.workspaces.w1,
    environmentId: 'e1',
    realPath: '/secret/other',
  })
  assert.equal(await commands.handle('/run alpha task', origin), true)
  assert.equal(host.enqueued.length, 1)
  assert.doesNotMatch(host.sent.at(-1).text, /secret|path|\/real\//)

  host.resolveWorkspaceBinding = async () => { throw new Error('boom /secret/path') }
  assert.equal(await commands.handle('/run alpha task', origin), true)
  assert.equal(host.enqueued.length, 1)
  assert.doesNotMatch(host.sent.at(-1).text, /boom|secret|path/)

  host.resolveWorkspaceBinding = original
  host.bound = false
  assert.equal(await commands.handle('/run alpha task', origin), true)
  assert.equal(host.enqueued.length, 1)
})

test('/batch parses newline entries atomically and caps at five', async () => {
  const { commands, host, origin, projects } = setup()
  assert.equal(await commands.handle('/batch\nalpha a1\nbeta b1\nalpha a2', origin), true)
  assert.equal(host.enqueued.length, 1)
  assert.deepEqual(host.enqueued[0].jobs.map(job => job.project.alias), ['alpha', 'beta', 'alpha'])
  assert.deepEqual(host.enqueued[0].jobs.map(job => job.text), ['a1', 'b1', 'a2'])
  assert.ok(host.enqueued[0].jobs.every(job => !('sessionId' in job)))
  assert.equal(host.sent.length, 0)

  const before = host.enqueued.length
  assert.equal(await commands.handle('/batch\nalpha t1\nmissing t2', origin), true)
  assert.equal(host.enqueued.length, before)
  assert.equal(await commands.handle('/batch\nalpha t1\n\nbeta t2', origin), true)
  assert.equal(host.enqueued.length, before)
  assert.equal(await commands.handle('/batch\n' + Array.from({ length: 6 }, (_, i) => `alpha t${i}`).join('\n'), origin), true)
  assert.equal(host.enqueued.length, before)
  assert.ok(host.sent.length >= 3)
})

test('/sessions requires history, filters archived/non-members, lists latest five, no body', async () => {
  const { commands, host, origin } = setup()
  assert.equal(await commands.handle('/sessions alpha', origin), true)
  assert.equal(host.listCalls.length, 1)
  assert.deepEqual(host.listCalls[0].args, {})
  assert.ok(host.listCalls[0].signal instanceof AbortSignal)
  assert.deepEqual(host.resolvedCalls[0], ['w1', '/real/alpha'])
  const lines = host.sent.at(-1).text.split('\n')
  assert.deepEqual(lines, [
    '1. S6',
    '2. S5（执行中）',
    '3. S4',
    '4. S3',
    '5. S2',
  ])
  assert.equal(host.enqueued.length, 0)

  const listCount = host.listCalls.length
  assert.equal(await commands.handle('/sessions beta', origin), true)
  assert.equal(host.listCalls.length, listCount)
  assert.match(host.sent.at(-1).text, /未授权查看历史会话/)
})

test('/continue requires resume, cached ordinal, snapshot, and revalidation', async () => {
  const { commands, host, origin, projects, alphaWorkspace, registry, advance } = setup()
  assert.equal(await commands.handle('/continue beta 1 task', origin), true)
  assert.equal(host.enqueued.length, 0)
  assert.match(host.sent.at(-1).text, /未授权继续会话/)

  assert.equal(await commands.handle('/sessions alpha', origin), true)
  const sentBeforeContinue = host.sent.length
  assert.equal(await commands.handle('/continue alpha 1 follow up', origin), true)
  assert.equal(host.enqueued.length, 1)
  const job = host.enqueued[0].jobs[0]
  assert.equal(job.project, projects[0])
  assert.equal(job.text, 'follow up')
  assert.equal(job.sessionId, 's6')
  assert.equal(host.sent.length, sentBeforeContinue)

  const before = host.enqueued.length
  assert.equal(await commands.handle('/sessions alpha', origin), true)
  advance(10 * 60 * 1000)
  assert.equal(await commands.handle('/continue alpha 1 task', origin), true)
  assert.equal(host.enqueued.length, before)
  assert.match(host.sent.at(-1).text, /已失效/)

  advance(-10 * 60 * 1000)
  assert.equal(await commands.handle('/sessions alpha', origin), true)
  const originalWorkspace = projects[0].workspace
  projects[0].workspace = '/real/changed'
  assert.equal(await commands.handle('/continue alpha 1 task', origin), true)
  assert.equal(host.enqueued.length, before)
  assert.match(host.sent.at(-1).text, /已失效/)
  projects[0].workspace = originalWorkspace

  assert.equal(await commands.handle('/sessions alpha', origin), true)
  registry.archivedSessionIds.push('s6')
  assert.equal(await commands.handle('/continue alpha 1 task', origin), true)
  assert.equal(host.enqueued.length, before)
  assert.match(host.sent.at(-1).text, /已失效/)
  registry.archivedSessionIds.pop()

  assert.equal(await commands.handle('/sessions alpha', origin), true)
  const originalResolve = host.resolveWorkspaceBinding
  host.resolveWorkspaceBinding = async () => ({
    workspace: alphaWorkspace,
    environmentId: 'wrong',
    realPath: '/secret/path',
  })
  assert.equal(await commands.handle('/continue alpha 1 task', origin), true)
  assert.equal(host.enqueued.length, before)
  assert.doesNotMatch(host.sent.at(-1).text, /wrong|secret|path/)
  host.resolveWorkspaceBinding = originalResolve
})

test('wrong origin binding and unbind block all side effects', async () => {
  const { commands, host, origin } = setup()
  const otherOrigin = { bindingId: 'b2', chatId: 'chat-2', messageId: 'm2' }
  assert.equal(await commands.handle('/run alpha task', otherOrigin), true)
  assert.equal(host.enqueued.length, 0)
  assert.match(host.sent.at(-1).text, /无权访问/)
  assert.ok(host.boundCalls.includes('b2'))

  host.bound = false
  const sentCount = host.sent.length
  const listCount = host.listCalls.length
  for (const text of ['/run alpha task', '/batch\nalpha task', '/sessions alpha', '/continue alpha 1 task']) {
    assert.equal(await commands.handle(text, origin), true)
  }
  assert.equal(host.enqueued.length, 0)
  assert.equal(host.sent.length, sentCount)
  assert.equal(host.listCalls.length, listCount)
})
