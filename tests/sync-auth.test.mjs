import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, writeFileSync, symlinkSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { execFileSync } from 'node:child_process'
import { WorkAssistantStore } from '../src/host/core/store.js'
import { createAssistantService } from '../src/host/core/service.js'
import { publicKeys } from '../src/host/sync/sync-auth.js'
import { withGitTree } from '../src/host/sync/sync-git.js'

const target = { url: 'https://gitee.com/owner/demo.git', privateRepo: true }
const binding = { ...target, username: 'alice', confirm: true, token: 'dummy-not-a-real-token' }

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'wa-auth-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const calls = []
  const store = new WorkAssistantStore({ filePath: join(dir, 'state.json') })
  const vault = async (_, action) => { calls.push(action) }
  const probe = async (_, dest, auth) => {
    calls.push('probe')
    assert.equal(auth.url, dest.url)
    assert.equal(auth.token, undefined)
    return { status: 'empty' }
  }
  const repository = async (_, dest, run, auth) => {
    calls.push('repo')
    assert.equal(auth.url, dest.url)
    return run({ head: '', text: '', push: async () => 'abc' })
  }
  const service = opts => createAssistantService({ store, vault, probe, repository, ...opts })
  return { dir, calls, service, store }
}

test('bound credential restricts push, pull and probe to the same HTTPS repository across restarts', async t => {
  const { dir, calls, service, store } = fixture(t)
  const result = await service().act('sync-bind', binding)
  assert.equal(result.state.sync.boundUrl, target.url)
  const s = service()
  for (const url of ['https://gitee.com/owner/other.git', 'git@gitee.com:owner/demo.git']) {
    for (const mode of ['push', 'pull']) await assert.rejects(s.act('sync-preview', { ...target, url, mode }), /已绑定/)
    await assert.rejects(s.act('sync-test', { ...target, url }), /已绑定/)
  }
  assert.deepEqual(calls, ['store', 'probe'])
  const { outcome } = await s.act('sync-preview', { ...target, mode: 'push' })
  await s.act('sync-confirm', { id: outcome.id, confirm: true })
  assert.deepEqual(calls.slice(-2), ['repo', 'repo'])
  for (const text of [JSON.stringify(result), readFileSync(store.filePath, 'utf8'), readFileSync(join(dir, 'sync-binding.json'), 'utf8')]) {
    assert.ok(!text.includes(binding.token))
  }
  await assert.rejects(s.act('sync-unbind', target), /核对/)
  await s.act('sync-unbind', { ...target, confirm: true })
  assert.equal(calls.at(-1), 'erase')
  assert.equal((await s.getState()).sync.boundUrl, undefined)
})

test('invalid credentials never reach Keychain and failed probes remove staged credentials', async t => {
  const { service, calls } = fixture(t)
  const s = service({ probe: async () => { throw new Error('sensitive provider error') } })
  for (const props of [{ username: undefined }, { token: 'abc\npassword=other' }, { confirm: false }]) {
    await assert.rejects(s.act('sync-bind', { ...binding, ...props }))
  }
  assert.deepEqual(calls, [])
  await assert.rejects(s.act('sync-bind', binding), /同步失败/)
  assert.deepEqual(calls, ['store', 'erase'])
  assert.equal((await s.getState()).sync.boundUrl, undefined)
})

test('unbinding invalidates prepared uploads and damaged binding fails closed', async t => {
  const { service, dir } = fixture(t)
  const s = service()
  await s.act('sync-bind', binding)
  const { outcome } = await s.act('sync-preview', { ...target, mode: 'push' })
  await s.act('sync-unbind', { ...target, confirm: true })
  await assert.rejects(s.act('sync-confirm', { id: outcome.id, confirm: true }), /重新预览/)
  writeFileSync(join(dir, 'sync-binding.json'), '{}')
  await assert.rejects(s.act('sync-preview', { ...target, mode: 'push' }), /绑定文件异常/)
})

test('SSH scan excludes symlinks, comments and non-public files', async t => {
  const { dir } = fixture(t)
  const data = Buffer.concat([Buffer.from('0000000b7373682d6564323535313900000020','hex'), Buffer.alloc(32, 5)])
  const key = 'ssh-ed25519 ' + data.toString('base64')
  writeFileSync(join(dir, 'example.pub'), key + ' private-comment')
  writeFileSync(join(dir, 'invalid.pub'), 'not a public key')
  writeFileSync(join(dir, 'other'), key)
  symlinkSync(join(dir, 'other'), join(dir, 'linked.pub'))
  const keys = await publicKeys(dir)
  assert.equal(keys.length, 1)
  assert.equal(keys[0].key, key)
  assert.match(keys[0].fingerprint, /^SHA256:/)
})

test('read-only Git probe distinguishes empty, missing and existing branches', async t => {
  const { dir } = fixture(t)
  const repo = join(dir, 'test.git')
  execFileSync('git', ['init', '--bare', '-q', repo])
  const check = async branch => (await withGitTree(dir, repo, branch, null)).status
  assert.equal(await check('main'), 'empty')
  await withGitTree(dir, repo, 'main', r => r.push('test'))
  assert.equal(await check('main'), 'readable')
  assert.equal(await check('other'), 'missing')
})

test('isolated Git restores login HOME only for the Keychain helper', async t => {
  const { gitOptions } = await import('../src/host/sync/sync-git.js')
  const { homedir } = await import('node:os')
  const { dir } = fixture(t)
  const { env, auth } = gitOptions(dir, 'https', { id: 'a'.repeat(36), username: 'alice' })
  assert.equal(env.HOME, dir)
  assert.equal(env.WA_KEYCHAIN_HOME, homedir())
  // Exercise the real Git credential protocol with a temporary stub, offline.
  writeFileSync(join(dir, 'git-credential-osxkeychain'), `#!/bin/sh
test "$HOME" = "$EXPECTED_HOME" || exit 1
test "$1" = get || exit 1
grep -q '^host=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa.work-assistant.invalid$' || exit 1
echo password=local-test-value
`, { mode: 0o700 })
  const result = execFileSync('git', [...auth, 'credential', 'fill'], {
    cwd: dir, env: { ...env, GIT_EXEC_PATH: dir, EXPECTED_HOME: homedir() },
    input: 'protocol=https\nhost=gitee.com\n\n', encoding: 'utf8',
  })
  assert.ok(result.includes('password=local-test-value'))
})

test('personal login case is normalized before authentication and a failed bind preserves only safe settings', async t => {
  const { dir, service } = fixture(t)
  let login
  const s = service({ probe: async (_, dest, auth) => { login = auth.username; throw new Error('failed') } })
  await assert.rejects(s.act('sync-bind', { ...binding, username: 'OwNer', branch: 'master' }))
  assert.equal(login, 'owner')
  const expected = { url: target.url, branch: 'master', method: 'token', username: 'owner' }
  assert.deepEqual(JSON.parse(readFileSync(join(dir, 'sync-draft.json'), 'utf8')), expected)
  const reopened = createAssistantService({ store: new WorkAssistantStore({ filePath: join(dir, 'state.json') }) })
  const { sync } = await reopened.getState()
  assert.deepEqual(sync.draft, expected)
  assert.equal(sync.boundUrl, undefined)
  assert.equal(sync.syncedAt, undefined)
})

test('editing the draft preserves collaborator case and rejects credential URLs without overwriting', async t => {
  const { service } = fixture(t)
  const s = service()
  const draft = { url: target.url, branch: 'feature/demo', username: 'OtherAccount', method: 'https' }
  await s.act('sync-draft', { ...binding, ...draft })
  await assert.rejects(s.act('sync-draft', { ...draft, url: 'https://user:password@gitee.com/me/example.git' }))
  assert.deepEqual((await service().getState()).sync.draft, draft)
})
