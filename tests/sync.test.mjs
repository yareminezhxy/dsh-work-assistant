import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { WorkAssistantStore } from '../src/host/core/store.js'
import { createAssistantService } from '../src/host/core/service.js'
import { destination, withGitTree } from '../src/host/sync/sync-git.js'

const target = { url: 'https://gitee.com/example/assistant.git', branch: 'main', privateRepo: true }

function setup(t) {
  const dir = mkdtempSync(join(tmpdir(), 'wa-sync-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const repo = join(dir, 'repo.git')
  execFileSync('git', ['init', '--bare', '-q', repo])
  const repository = (root, remote, fn) => withGitTree(root, repo, remote.branch, fn)
  function device(name) {
    const store = new WorkAssistantStore({ filePath: join(dir, name, 'state.json') })
    const service = createAssistantService({ store, repository })
    const preview = async mode => (await service.act('sync-preview', { ...target, mode })).outcome
    const confirm = plan => service.act('sync-confirm', { id: plan.id, confirm: true })
    return { store, service, preview, confirm, run: async mode => confirm(await preview(mode)) }
  }
  return { device, repo, tree: fn => repository(dir, target, fn) }
}

test('Gitee targets require private acknowledgement and reject embedded secrets or invalid refs', () => {
  assert.equal(destination(target).url, target.url)
  assert.equal(destination({ ...target, url: 'git@gitee.com:me/demo' }).url, 'git@gitee.com:me/demo.git')
  for (const url of ['https://user:token@gitee.com/me/a', 'file:///tmp/repo', 'https://gitee.com/me/a?key=x', 'https://gitee.com/x/..']) {
    assert.throws(() => destination({ ...target, url }))
  }
  for (const branch of ['--all', 'a..b', 'a.lock', 'a:b', 'main\n']) assert.throws(() => destination({ ...target, branch }))
  assert.throws(() => destination({ ...target, privateRepo: false }))
})

test('two devices round-trip only allowed fields, persist revisions and restore local backup', async t => {
  const { device, tree } = setup(t)
  const a = device('a')
  const b = device('b')
  await assert.rejects(b.preview('pull'), /没有快照/)
  a.store.updateProfile({ assistantName: '第一台' })
  a.store.proposeMemory({ scope: 'long', content: '测试偏好' })
  a.store.remember({ scope: 'short', content: '短期事项' })
  const goal = a.store.addGoal({ title: '练习', target: '持续练习' })
  a.store.checkInGoal(goal.id, { minutes: 10, note: '练习记录' })
  a.store.addConversation({ id: 'private-session', title: '本机对话' })
  a.store.addRemoteBinding({ userId: 'private-user', chatId: 'private-chat' })
  const plan = await a.preview('push')
  assert.equal(plan.changes.memories.added, 2)
  await tree(async remote => assert.equal(remote.head, ''))
  await a.confirm(plan)
  await assert.rejects(a.confirm(plan), /重新预览/)
  await tree(async remote => {
    assert.doesNotMatch(remote.text, /private-session|private-user|private-chat/)
    assert.deepEqual(Object.keys(JSON.parse(remote.text).payload).sort(), ['goals', 'memories', 'profile'])
  })
  assert.equal((await device('a').service.getState()).sync.dirty, false)
  b.store.updateProfile({ assistantName: '第二台' })
  b.store.addConversation({ id: 'b', title: '本机' })
  b.store.addRemoteBinding({ userId: 'user-b', chatId: 'chat-b' })
  await assert.rejects(b.preview('push'), /未同步/)
  await b.run('pull')
  assert.deepEqual(b.store.state.goals, a.store.state.goals)
  assert.deepEqual(b.store.state.memories, a.store.state.memories)
  assert.equal(b.store.state.profile.assistantName, '第一台')
  assert.equal(b.store.state.conversations[0].id, 'b')
  assert.equal(b.store.state.remote.bindings[0].userId, 'user-b')
  const reopened = device('b')
  await reopened.run('restore')
  assert.equal(reopened.store.state.profile.assistantName, '第二台')
  assert.equal((await reopened.service.getState()).sync.dirty, true)
  await reopened.run('restore')
  assert.equal(reopened.store.state.profile.assistantName, '第一台')
})

test('changed local state and competing pushes invalidate previews without overwriting data', async t => {
  const { device } = setup(t)
  const a = device('a')
  const b = device('b')
  await a.run('push')
  await b.run('pull')
  const stale = await a.preview('pull')
  a.store.updateProfile({ assistantName: '更新' })
  await assert.rejects(a.confirm(stale), /本机数据已变化/)
  const competing = await b.preview('push')
  await a.run('push')
  await assert.rejects(b.confirm(competing), /远端已变化/)
  await assert.rejects(b.preview('push'), /未同步/)
  const before = b.store.getSnapshot()
  b.store.persist = async () => { throw new Error('disk full') }
  await assert.rejects(b.run('pull'), /保存失败/)
  assert.deepEqual(b.store.getSnapshot(), before)
})

test('sensitive persona, malformed or extra payload fields and wrong schema are refused', async t => {
  const { device, tree } = setup(t)
  const a = device('a')
  for (const prefix of ['github_pat_', 'xoxb-']) {
    a.store.updateProfile({ principles: prefix + 'a'.repeat(40) })
    await assert.rejects(a.preview('push'), /密钥/)
  }
  a.store.updateProfile({ principles: 'password=should-not-upload' })
  await assert.rejects(a.preview('push'), /密钥/)
  a.store.updateProfile({ principles: '测试原则' })
  await a.run('push')
  const before = a.store.getSnapshot()
  const doc = await tree(async remote => JSON.parse(remote.text))
  for (const bad of [{ ...doc, schema: 2 }, { ...doc, payload: { ...doc.payload, remote: {} } },
    { ...doc, payload: { ...doc.payload, goals: [{}] } }]) {
    await tree(remote => remote.push(JSON.stringify(bad)))
    await assert.rejects(a.run('pull'), /快照/)
    assert.deepEqual(a.store.getSnapshot(), before)
  }
})
