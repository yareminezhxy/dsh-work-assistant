import test from 'node:test'
import assert from 'node:assert/strict'
import { inspect } from '../scripts/privacy.mjs'

test('privacy findings report only categories and line numbers', () => {
  const sample = [
    '-----BEGIN ' + 'OPENSSH PRIVATE KEY-----',
    'github_pat_' + 'x'.repeat(30),
    'alice@' + 'private.invalid',
    '/Users/' + 'private/projects',
    'https://user:' + 'pass@host/path',
    'api_key=' + 'x'.repeat(32),
    '192.' + '168.1.1',
    '138' + '0'.repeat(8),
  ]
  assert.deepEqual(inspect('notes', sample.join('\n')), [
    'private-key:1','token:2','email:3','home:4','url-auth:5','credential:6','internal-ip:7','phone:8',
  ])
})

test('privacy scan distinguishes local data, test fixtures and public identities', () => {
  assert.deepEqual(inspect('.env.local', ''), ['private-file'])
  assert.deepEqual(inspect('avatar', '\0'), ['binary-review'])
  assert.deepEqual(inspect('notes', '123+demo@users.noreply.github.com'), [])
  const fixture = 'token=' + 'dummy-not-a-real-token'
  assert.deepEqual(inspect('tests/demo.js', fixture), [])
  assert.deepEqual(inspect('src/demo.js', fixture), ['credential:1'])
})
