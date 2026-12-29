import test from 'node:test'
import assert from 'node:assert/strict'
import { parseProjectMessage } from '../src/host/tasks/project-commands.js'

const aliases = ['前端', '后端', 'api']

test('parses explicit project colon message', () => {
  assert.equal(parseProjectMessage('前端：修登录', aliases), '/run 前端 修登录')
  assert.equal(parseProjectMessage('前端： 修复登录问题 ', aliases), '/run 前端 修复登录问题')
})

test('parses natural language project messages', () => {
  assert.equal(parseProjectMessage('帮我在前端项目中修登录', aliases), '/run 前端 修登录')
  assert.equal(parseProjectMessage('让前端检查构建', aliases), '/run 前端 检查构建')
  assert.equal(parseProjectMessage('项目【前端】修登录', aliases), '/run 前端 修登录')
})

test('only matches exact authorized aliases in natural sentences', () => {
  assert.equal(parseProjectMessage('帮我在运维项目中修登录', aliases), '')
  assert.equal(parseProjectMessage('让运维检查构建', aliases), '')
  assert.equal(parseProjectMessage('让前端学习一下', aliases), null)
  assert.equal(parseProjectMessage('帮我在前端项目中休息', aliases), null)
})

test('intercepts unknown project in Chinese colon form', () => {
  assert.equal(parseProjectMessage('未知：修登录', aliases), '')
  assert.equal(parseProjectMessage('运维：修登录', aliases), '')
  assert.equal(parseProjectMessage('项目1：修登录', aliases), '')
})

test('returns empty string for explicit format with empty target or mixed content', () => {
  assert.equal(parseProjectMessage('前端：', aliases), '')
  assert.equal(parseProjectMessage('前端：   ', aliases), '')
  assert.equal(parseProjectMessage('项目【前端】', aliases), '')
  assert.equal(parseProjectMessage('项目【未知】修登录', aliases), '')
  assert.equal(parseProjectMessage('前端：修登录 后端：修构建', aliases), '')
  assert.equal(parseProjectMessage('前端：修登录\n今天天气不错', aliases), '')
  assert.equal(parseProjectMessage('前端：修登录\n项目【后端】', aliases), '')
})

test('parses multiline tasks into batch command up to five items', () => {
  assert.equal(
    parseProjectMessage('前端：修登录\n后端：修构建', aliases),
    '/batch\n前端 修登录\n后端 修构建',
  )
  assert.equal(
    parseProjectMessage('帮我在前端项目中修登录\n让后端检查构建\n项目【api】补测试', aliases),
    '/batch\n前端 修登录\n后端 检查构建\napi 补测试',
  )
  const six = Array.from({ length: 6 }, (_, index) => `前端：修登录${index}`).join('\n')
  assert.equal(parseProjectMessage(six, aliases), '')
})

test('ignores ordinary chat, urls, times, code, prompts and slash commands', () => {
  assert.equal(parseProjectMessage('今天天气不错', aliases), null)
  assert.equal(parseProjectMessage('帮我想想前端项目方案', aliases), null)
  assert.equal(parseProjectMessage('注意：明天要开会', aliases), null)
  assert.equal(parseProjectMessage('https://example.com', aliases), null)
  assert.equal(parseProjectMessage('www.example.com', aliases), null)
  assert.equal(parseProjectMessage('10:30 开会', aliases), null)
  assert.equal(parseProjectMessage('10：30 开会', aliases), null)
  assert.equal(parseProjectMessage('明天 10：30 开会', aliases), null)
  assert.equal(parseProjectMessage('const x = 1', aliases), null)
  assert.equal(parseProjectMessage('function 前端() {}', aliases), null)
  assert.equal(parseProjectMessage('{ 前端：修登录 }', aliases), null)
  assert.equal(parseProjectMessage('/run 前端 修登录', aliases), null)
  assert.equal(parseProjectMessage('/batch\n前端 修登录', aliases), null)
  assert.equal(parseProjectMessage('', aliases), null)
  assert.equal(parseProjectMessage(null, aliases), null)
})
