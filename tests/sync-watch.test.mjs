import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { WorkAssistantStore } from '../src/host/core/store.js'
import { createAssistantService } from '../src/host/core/service.js'
import { readBranchHead, withGitTree } from '../src/host/sync/sync-git.js'

const target = { url: 'https://gitee.com/demo/sync.git', branch: 'master', privateRepo: true }
function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'watch-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const repo = join(dir, 'test.git')
  execFileSync('git', ['init', '--bare', '-q', repo])
  let time = Date.now()
  const f = { repo, calls: 0, advance: minutes => { time += minutes * 60000 } }
  f.device = (name, opts = {}) => {
    const store = new WorkAssistantStore({ filePath: join(dir, name, 'state.json') })
    const service = createAssistantService({
      store, now: () => time,
      repository: (root, dest, fn) => withGitTree(root, repo, dest.branch, fn),
      readHead: (root, dest) => { f.calls++; return readBranchHead(root, { url: repo, branch: dest.branch }) },
      ...opts,
    })
    const watch = async () => (await service.getState()).sync.watch
    const check = async reason => (await service.act('sync-check', { reason })).outcome
    async function sync(mode) {
      const { outcome } = await service.act('sync-preview', { ...target, mode })
      return service.act('sync-confirm', { id: outcome.id, confirm: true })
    }
    return { store, service, watch, check, sync }
  }
  return f
}

test('remote branch tip distinguishes local changes, remote changes and conflicts without applying data', async t => {
  const f = fixture(t)
  const a = f.device('a'), b = f.device('b')
  assert.equal((await a.check()).state, 'unknown')
  await a.sync('push')
  assert.equal((await a.check()).state, 'current')
  await b.sync('pull')
  b.store.updateProfile({ assistantName: '远端' })
  assert.equal((await b.watch()).state, 'local')
  const before = a.store.getSnapshot()
  await b.sync('push')
  assert.equal((await a.check()).state, 'remote')
  assert.equal((await a.watch()).notify, true)
  assert.deepEqual(a.store.getSnapshot(), before)
  a.store.updateProfile({ assistantName: '本机' })
  assert.equal((await a.watch()).state, 'conflict')
  await a.sync('pull')
  assert.equal((await a.watch()).state, 'current')
  assert.equal((await a.watch()).notify, false)
  execFileSync('git', ['--git-dir', f.repo, 'update-ref', '-d', 'refs/heads/master'])
  assert.equal((await a.check()).state, 'missing')
})

test('automatic checks respect saved settings, manual override, interval and unverified drafts', async t => {
  const f = fixture(t)
  const a = f.device('a')
  await a.service.act('sync-draft', target)
  assert.equal((await a.check('open')).available, false)
  assert.equal(f.calls, 0)
  await a.sync('push')
  assert.equal((await a.watch()).minutes, 30)
  await a.check('due')
  assert.equal(f.calls, 0)
  f.advance(30)
  await a.check('due')
  assert.equal(f.calls, 1)
  await a.service.act('sync-options', { enabled: false, minutes: 5 })
  const b = f.device('a')
  assert.equal((await b.watch()).enabled, false)
  f.advance(60)
  await b.check('open')
  await b.check('due')
  assert.equal(f.calls, 1)
  await b.check('manual')
  assert.equal(f.calls, 2)
  await assert.rejects(b.service.act('sync-options', { enabled: true, minutes: 0 }))
  await b.service.act('sync-draft', { ...target, url: 'https://gitee.com/demo/another.git' })
  assert.equal((await b.check('manual')).available, false)
  assert.equal(f.calls, 2)
})

test('concurrent checks share one request, failures are sanitized and a late result cannot undo a push', async t => {
  const f = fixture(t)
  const gate = Promise.withResolvers()
  let requests = 0
  const a = f.device('a', { readHead: async () => {
    if (++requests === 1) throw new Error('private network details')
    return gate.promise
  } })
  await a.sync('push')
  const err = await a.check()
  assert.equal(err.state, 'error')
  assert.doesNotMatch(err.error, /private network/)
  const pending = [a.check('open'), a.check('manual')]
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(requests, 2)
  a.store.updateProfile({ assistantName: '已更新' })
  await a.sync('push')
  gate.resolve('stale')
  await Promise.all(pending)
  assert.equal((await a.watch()).state, 'current')
})

test('bound empty repository is checked without a baseline and stops on unbind', async t => {
  const f = fixture(t)
  const a = f.device('a', { vault: async () => {}, probe: async () => ({ status: 'empty' }) })
  await a.service.act('sync-bind', { ...target, username: 'demo', token: 'dummy-test-only', confirm: true })
  assert.equal((await a.check()).state, 'empty')
  await f.device('b').sync('push')
  assert.equal((await a.check()).state, 'initial')
  await a.sync('pull')
  await a.service.act('sync-unbind', { ...target, confirm: true })
  const calls = f.calls
  assert.equal((await a.check('open')).available, false)
  assert.equal(f.calls, calls)
})
