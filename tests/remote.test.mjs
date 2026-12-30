import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { WorkAssistantStore } from '../src/host/core/store.js'
import {
  RemoteAssistantService, normalizeFeishuEvent, splitRemoteText, toolDetailFromEvents,
} from '../src/host/remote/remote.js'

class FakeGateway {
  constructor() {
    this.sent = []
    this.started = false
    this.stopped = false
  }
  async start() { this.started = true }
  async stop() { this.stopped = true }
  async sendMessage(message) { this.sent.push(message) }
}

class FakeSessionController {
  constructor() {
    this.created = 0
    this.createCalls = []
    this.prompts = []
    this.cancelled = []
    this.cursor = 0
    this.turnResults = []
  }
  async create(options) {
    this.created += 1
    this.createCalls.push(options)
    return { sessionId: `session-remote-${this.created}` }
  }
  async state() {
    return { cursor: this.cursor, active: true, running: false, queue: null, pendingInput: [] }
  }
  async prompt(request) {
    this.prompts.push(request)
    this.turnResults.push({ cursor: this.cursor + 1, text: `第 ${this.prompts.length} 个结果` })
    this.cursor += 1
    return { accepted: true }
  }
  async wait() {
    const next = this.turnResults.at(-1) || { cursor: this.cursor, text: '' }
    this.cursor = next.cursor
    return {
      reason: 'idle',
      state: await this.state(),
      output: {
        records: next.text ? [{
          type: 'event',
          event: {
            seq: next.cursor,
            type: 'assistant/message',
            data: { message: { content: [{ type: 'text', text: next.text }] } },
          },
        }] : [],
      },
    }
  }
  cancel(request) { this.cancelled.push(request); return { accepted: true } }
  async events() {
    return {
      records: [{
        type: 'event',
        event: { type: 'tool/call', data: { callId: 'call-1', arguments: JSON.stringify({ file_path: '/tmp/report.docx' }) } },
      }],
    }
  }
}

function fixture() {
  const dir = mkdtempSync(join(tmpdir(), 'work-assistant-remote-'))
  const store = new WorkAssistantStore({
    filePath: join(dir, 'state.json'),
    now: () => Date.parse('2026-12-23T07:00:00.000Z'),
  })
  const gateway = new FakeGateway()
  const sessionController = new FakeSessionController()
  let hooks
  const remote = new RemoteAssistantService({
    store,
    gatewayFactory: nextHooks => { hooks = nextHooks; return gateway },
    getSessionController: () => sessionController,
    now: () => Date.parse('2026-12-23T07:00:00.000Z'),
  })
  return {
    dir, store, gateway, sessionController, remote,
    getHooks: () => hooks,
    cleanup: async () => { await store.flush(); rmSync(dir, { recursive: true, force: true }) },
  }
}

function feishuEvent(text, { messageId, senderId = 'ou_owner', chatId = 'oc_owner' } = {}) {
  const id = messageId || `om_${Math.random().toString(16).slice(2)}`
  return {
    event_id: `ev_${id}`,
    message_id: id,
    message_type: 'text',
    chat_type: 'p2p',
    sender_type: 'user',
    sender_id: senderId,
    chat_id: chatId,
    content: text,
  }
}

async function flush() {
  for (let i = 0; i < 20; i += 1) await new Promise(resolve => setTimeout(resolve, 0))
}

test('Feishu normalization only accepts private text messages from users and splits long output', () => {
  assert.equal(normalizeFeishuEvent({
    message_type: 'text', chat_type: 'group', sender_type: 'user', chat_id: 'oc_1', sender_id: 'ou_1', content: 'hi',
  }), null)
  assert.equal(normalizeFeishuEvent({
    message_type: 'image', chat_type: 'p2p', sender_type: 'user', chat_id: 'oc_1', sender_id: 'ou_1', content: 'x',
  }), null)
  assert.equal(normalizeFeishuEvent({
    message_type: 'text', chat_type: 'p2p', sender_type: 'app', chat_id: 'oc_1', sender_id: 'ou_1', content: 'x',
  }), null)
  const event = normalizeFeishuEvent(feishuEvent('帮我写周报'))
  assert.equal(event.chatId, 'oc_owner')
  assert.equal(event.text, '帮我写周报')
  const chunks = splitRemoteText('a'.repeat(10), 4)
  assert.deepEqual(chunks.map(chunk => chunk.length), [4, 4, 2])
  assert.equal(toolDetailFromEvents([{
    type: 'event', event: { type: 'tool/call', data: { callId: 'c1', arguments: '{"command":"ls"}' } },
  }], 'c1'), 'ls')
})

test('binding, a single remote conversation, prompt result and approval round trip', async t => {
  const f = fixture()
  try {
    f.store.updateRemote({ workspace: join(f.dir, 'workspace') })
    await f.remote.act('remote-set-enabled', { enabled: true })
    await flush()
    assert.equal(f.gateway.started, true)
    assert.equal(f.remote.snapshot().phase, 'online')

    const generated = await f.remote.act('remote-generate-bind-code', {})
    assert.match(generated.bindCode.code, /^\d{6}$/)
    const code = generated.bindCode.code
    await f.remote.handleEvent(feishuEvent(code, { messageId: 'om_bind' }))
    assert.ok(f.remote.snapshot().pendingBinding)
    assert.equal(f.gateway.sent.at(-1).text.includes('确认绑定'), true)
    assert.equal(f.store.state.remote.bindings.length, 0)

    const binding = await f.remote.act('remote-confirm-binding', {})
    assert.equal(binding.userId, 'ou_owner')
    assert.equal(f.store.state.remote.bindings.length, 1)

    await f.remote.handleEvent(feishuEvent('帮我整理本周周报', { messageId: 'om_work' }))
    await t.waitFor(() => assert.ok(!f.remote.draining && !f.remote.queue.length), { timeout: 3000, interval: 5 })
    assert.equal(f.sessionController.prompts.length, 1)
    assert.equal(f.sessionController.prompts[0].content[0].text, '帮我整理本周周报')
    assert.equal(f.store.state.remote.sessionId, 'session-remote-1')
    assert.equal(f.store.hasConversation('session-remote-1'), true)
    assert.equal(f.gateway.sent.some(item => item.text.includes('第 1 个结果')), true)

    const pending = await f.remote.act('remote-pending', {
      kind: 'approval', key: 'approval:call-1', callId: 'call-1',
      toolName: 'write', reason: '需要写入文件', sessionId: f.store.state.remote.sessionId,
    })
    assert.equal(pending.code, 'A1')
    assert.equal(f.gateway.sent.at(-1).text.includes('/tmp/report.docx'), true)
    assert.equal(f.gateway.sent.at(-1).text.includes('允许 A1'), true)
    await f.remote.handleEvent(feishuEvent('允许 a1', { messageId: 'om_allow' }))
    let item = f.remote.snapshot().pending.find(entry => entry.code === 'A1')
    assert.equal(item.state, 'answered')
    assert.equal(item.answer, 'allowed-once')
    await f.remote.act('remote-pending-consumed', { id: item.id })
    item = f.remote.snapshot().pending.find(entry => entry.code === 'A1')
    assert.equal(item.state, 'consumed')

    await f.remote.handleEvent(feishuEvent('再帮我写一份', { senderId: 'ou_stranger', messageId: 'om_stranger' }))
    await flush()
    assert.equal(f.sessionController.prompts.length, 1)

    const secondWorkspace = join(f.dir, 'workspace-2')
    const changed = await f.remote.act('remote-set-workspace', { workspace: secondWorkspace })
    assert.equal(changed.newSession, true)
    assert.equal(f.store.state.remote.sessionId, '')
    await f.remote.handleEvent(feishuEvent('在新的工作目录继续', { messageId: 'om_work_2' }))
    await t.waitFor(() => assert.ok(!f.remote.draining && !f.remote.queue.length), { timeout: 3000, interval: 5 })
    assert.equal(f.sessionController.createCalls.length, 2)
    assert.equal(f.sessionController.createCalls[1].cwd, secondWorkspace)
    assert.equal(f.store.state.remote.sessionId, 'session-remote-2')
    assert.equal(f.sessionController.prompts.length, 2)
  } finally {
    await f.remote.stop()
    await f.cleanup()
  }
})

test('remote commands stop, status and private-message scoping behave safely', async () => {
  const f = fixture()
  try {
    f.store.updateRemote({ workspace: join(f.dir, 'workspace') })
    f.store.addRemoteBinding({ userId: 'ou_owner', chatId: 'oc_owner' })
    await f.remote.act('remote-set-enabled', { enabled: true })
    await flush()
    await f.remote.handleEvent(feishuEvent('hello', { senderId: 'ou_other', chatId: 'oc_other' }))
    await flush()
    assert.equal(f.sessionController.prompts.length, 0)
    assert.equal(f.gateway.sent.length, 0)

    await f.remote.handleEvent(feishuEvent('/help'))
    assert.match(f.gateway.sent.at(-1).text, /\/status/)
    await f.remote.handleEvent(feishuEvent('/status'))
    assert.match(f.gateway.sent.at(-1).text, /工作目录/)
    await f.remote.handleEvent(feishuEvent('/stop'))
    assert.match(f.gateway.sent.at(-1).text, /没有正在执行的任务/)
  } finally {
    await f.remote.stop()
    await f.cleanup()
  }
})

async function connected(t) {
  const f = fixture()
  f.remote.log = { warn() {} }
  f.store.updateRemote({ workspace: join(f.dir, 'workspace') })
  f.owner = f.store.addRemoteBinding({ userId: 'ou_owner', chatId: 'oc_owner' })
  await f.remote.act('remote-set-enabled', { enabled: true })
  t.after(async () => { await f.remote.stop(); await f.cleanup() })
  f.send = (text, options) => f.remote.handleEvent(feishuEvent(text, options))
  f.idle = () => t.waitFor(() => assert.ok(!f.remote.draining && !f.remote.queue.length), { timeout: 2000, interval: 5 })
  return f
}

test('stop during session creation prevents submission and clears queued tasks', async t => {
  const f = await connected(t)
  const gate = Promise.withResolvers()
  const entered = Promise.withResolvers()
  f.sessionController.create = async () => { entered.resolve(); return gate.promise }
  await f.send('one')
  await entered.promise
  await f.send('two')
  await f.send('/stop')
  gate.resolve({ sessionId: 'delayed' })
  await f.idle()
  assert.equal(f.sessionController.prompts.length, 0)
  assert.equal(f.remote.snapshot().queueLength, 0)
})

test('unbinding aborts a running task and removes queued work and approvals', async t => {
  const f = await connected(t)
  const entered = Promise.withResolvers()
  f.sessionController.wait = (_, signal) => new Promise((resolve, reject) => {
    signal.addEventListener('abort', () => reject(signal.reason), { once: true })
    entered.resolve()
  })
  await f.send('one')
  await entered.promise
  await f.send('two')
  await f.remote.act('remote-pending', { kind: 'approval', key: 'x' })
  assert.equal(f.remote.snapshot().pending.length, 1)
  await f.remote.act('remote-remove-binding', { id: f.owner.id })
  await f.idle()
  assert.equal(f.sessionController.cancelled.length, 1)
  assert.equal(f.sessionController.prompts.length, 1)
  assert.equal(f.remote.snapshot().pending.length, 0)
  assert.equal(f.gateway.sent.at(-1).text.includes('解除'), true)
})

test('retry only resubmits a rejected prompt once and stays with the sender', async t => {
  const f = await connected(t)
  const other = { userId: 'ou_other', chatId: 'oc_other' }
  f.store.addRemoteBinding(other)
  const prompt = f.sessionController.prompt.bind(f.sessionController)
  f.sessionController.prompt = async () => ({ accepted: false })
  await f.send('report')
  await f.idle()
  f.sessionController.prompt = prompt
  await f.send('/retry', { senderId: other.userId, chatId: other.chatId })
  await f.idle()
  assert.equal(f.sessionController.prompts.length, 0)
  await f.send('/retry')
  await f.idle()
  await f.send('/retry')
  await f.idle()
  assert.equal(f.sessionController.prompts.length, 1)
  assert.equal(f.sessionController.prompts[0].content[0].text, 'report')
})

test('partial delivery retries only missing chunks with the same key', async t => {
  const f = await connected(t)
  const wait = f.sessionController.wait.bind(f.sessionController)
  f.sessionController.wait = async () => {
    const result = await wait()
    result.output.records[0].event.data.message.content[0].text = 'x'.repeat(3500) + 'tail'
    return result
  }
  const attempts = []
  f.gateway.sendMessage = async message => {
    attempts.push(message)
    if (message.text === 'tail' && attempts.filter(m => m.text === 'tail').length === 1) throw new Error('offline')
  }
  await f.send('report')
  await f.idle()
  await f.send('/retry')
  await f.idle()
  const tails = attempts.filter(m => m.text === 'tail')
  assert.equal(tails.length, 2)
  assert.equal(tails[0].idempotencyKey, tails[1].idempotencyKey)
  assert.equal(attempts.filter(m => m.text.startsWith('xxx')).length, 1)
  assert.equal(f.sessionController.prompts.length, 1)
})

test('late or foreign approvals cannot answer, and restart preserves deduplication and code sequence', async t => {
  const f = await connected(t)
  f.store.addRemoteBinding({ userId: 'ou_other', chatId: 'oc_other' })
  const other = { senderId: 'ou_other', chatId: 'oc_other' }
  await f.send('one', { messageId: 'repeat' })
  await f.idle()
  await f.send('/status', other)
  const approval = { kind: 'approval', key: 'a' }
  await f.remote.act('remote-pending', approval)
  assert.equal(f.gateway.sent.at(-1).chatId, 'oc_owner')
  await f.send('允许 A1', other)
  assert.equal(f.remote.snapshot().pending[0].state, 'waiting')
  const now = f.remote.now()
  f.remote.now = () => now + 30 * 60 * 1000
  await f.send('允许 A1')
  assert.equal(f.remote.snapshot().pending.length, 0)
  await f.remote.stop()
  await f.store.flush()
  const store = new WorkAssistantStore({ filePath: f.store.filePath, now: f.remote.now })
  const remote = new RemoteAssistantService({ store, now: f.remote.now,
    gatewayFactory: () => f.gateway, getSessionController: () => f.sessionController })
  t.after(async () => { await remote.stop(); await store.flush() })
  await remote.start()
  await remote.handleEvent(feishuEvent('one', { messageId: 'repeat' }))
  assert.equal(remote.draining, false)
  assert.equal(f.sessionController.prompts.length, 1)
  await remote.handleEvent(feishuEvent('two'))
  await t.waitFor(() => assert.ok(!remote.draining))
  assert.equal((await remote.act('remote-pending', approval)).code, 'A2')
})

async function restartTasks(f) {
  await f.remote.stop()
  await f.store.flush()
  const store = new WorkAssistantStore({ filePath: f.store.filePath, now: f.remote.now })
  f.store = store
  f.remote = new RemoteAssistantService({
    store, now: f.remote.now, gatewayFactory: () => f.gateway,
    getSessionController: () => f.sessionController, log: { warn() {} },
  })
  await f.remote.start()
}

test('task summaries and details persist across restart without exposing tasks to another chat', async t => {
  const f = await connected(t)
  f.store.addRemoteBinding({ userId: 'other', chatId: 'other-chat' })
  const other = { senderId: 'other', chatId: 'other-chat' }
  await f.send('private report')
  await f.idle()
  const rows = await f.remote.act('remote-task-list')
  assert.equal(rows.length, 1)
  assert.equal(rows[0].status, 'completed')
  assert.equal(rows[0].result, undefined)
  assert.equal(rows[0].sessionId, 'session-remote-1')
  await restartTasks(f)
  assert.equal((await f.remote.act('remote-task-detail', { id: 1 })).result, '第 1 个结果')
  await f.send('/tasks', other)
  assert.doesNotMatch(f.gateway.sent.at(-1).text, /private report/)
  await f.send('/result 1', other)
  assert.doesNotMatch(f.gateway.sent.at(-1).text, /第 1 个结果/)
  await f.send('/tasks')
  assert.match(f.gateway.sent.at(-1).text, /#1 · 已完成 · private report/)
  await f.send('/result 1')
  assert.equal(f.gateway.sent.at(-1).text, '第 1 个结果')
  await f.send('/retry 1')
  await f.idle()
  assert.equal(f.sessionController.prompts.length, 1)
  assert.equal(JSON.stringify(f.store.getSnapshot()).includes('private report'), false)
  await f.store.flush()
})

test('queued tasks survive restart but submitted tasks require manual review, never automatic replay', async t => {
  const f = await connected(t)
  const wait = f.sessionController.wait.bind(f.sessionController)
  f.sessionController.wait = async () => ({ reason: 'input-required' })
  await f.send('waiting')
  await t.waitFor(() => assert.equal(f.remote.tasks.detail(1).status, 'waiting'))
  await f.send('queued')
  assert.equal(f.remote.tasks.detail(2).status, 'queued')
  const old = f.remote
  await restartTasks(f)
  await t.waitFor(() => assert.equal(old.draining, false))
  assert.equal(f.remote.tasks.detail(1).status, 'uncertain')
  assert.equal(f.remote.tasks.detail(2).status, 'paused')
  await assert.rejects(f.remote.act('remote-task-retry', { id: 1 }), /不可重试/)
  assert.equal(f.sessionController.prompts.length, 1)
  f.sessionController.wait = wait
  await f.remote.act('remote-task-retry', { id: 2 })
  await f.idle()
  assert.equal(f.sessionController.prompts.length, 2)
  assert.equal(f.sessionController.prompts[1].content[0].text, 'queued')
  assert.equal(f.remote.tasks.detail(2).attempts, 2)
  assert.equal(f.remote.tasks.detail(2).status, 'completed')
  await f.store.flush()
})

function taskButton(taskId, operation, attempt) {
  return { type: 'card.action.trigger', action_tag: 'button', host: 'im_message',
    event_id: `button-${taskId}-${operation}-${attempt}`, chat_id: 'oc_owner', operator_id: 'ou_owner',
    action_value: JSON.stringify({ source: 'work-assistant-task', taskId, operation, attempt }) }
}

test('single task cancellation leaves other queued tasks intact and checks binding', async t => {
  const f = await connected(t)
  f.store.addRemoteBinding({ userId: 'other', chatId: 'other-chat' })
  const gate = Promise.withResolvers()
  const wait = f.sessionController.wait.bind(f.sessionController)
  f.sessionController.wait = async () => { await gate.promise; return wait() }
  await f.send('one')
  await t.waitFor(() => assert.equal(f.sessionController.prompts.length, 1))
  await f.send('two')
  const controls = f.gateway.sent.at(-1).taskControls
  assert.deepEqual(controls.operations, ['status', 'stop'])
  await f.send('three')
  const action = taskButton(2, 'stop', controls.attempt)
  await f.remote.handleEvent({ ...action, operator_id: 'other' })
  await f.remote.handleEvent({ ...taskButton(2, 'stop', controls.attempt - 1), event_id: 'stale-card' })
  assert.equal(f.remote.tasks.detail(2).status, 'queued')
  await f.remote.handleEvent(action)
  const messages = f.gateway.sent.length
  await f.remote.handleEvent(action)
  assert.equal(f.gateway.sent.length, messages)
  assert.equal(f.remote.tasks.detail(2).status, 'cancelled')
  assert.equal(f.remote.snapshot().queueLength, 1)
  gate.resolve()
  await f.idle()
  assert.deepEqual(f.sessionController.prompts.map(p => p.content[0].text), ['one', 'three'])
})

test('numbered retry after restart resumes unsent chunks and never repeats execution', async t => {
  const f = await connected(t)
  const wait = f.sessionController.wait.bind(f.sessionController)
  f.sessionController.wait = async () => {
    const result = await wait()
    result.output.records[0].event.data.message.content[0].text = 'a'.repeat(3500) + 'last'
    return result
  }
  const attempts = []
  f.gateway.sendMessage = async m => {
    attempts.push(m)
    if (m.text === 'last' && attempts.filter(x => x.text === 'last').length === 1) throw new Error('offline')
  }
  await f.send('long task')
  await f.idle()
  await restartTasks(f)
  assert.equal(f.remote.tasks.detail(1).status, 'undelivered')
  assert.equal(f.remote.tasks.detail(1).sent, 1)
  const failed = attempts.find(m => m.taskControls?.operations.includes('resend'))
  assert.ok(failed)
  await f.remote.handleEvent(taskButton(1, 'retry', failed.taskControls.attempt))
  await f.idle()
  assert.equal(f.sessionController.prompts.length, 1)
  assert.equal(attempts.filter(m => m.text.startsWith('aaa')).length, 1)
  const tails = attempts.filter(m => m.text === 'last')
  assert.equal(tails.length, 2)
  assert.equal(tails[0].idempotencyKey, tails[1].idempotencyKey)
  assert.equal(f.remote.tasks.detail(1).status, 'completed')
  await f.store.flush()
})

function uploadEvent(type, name, id, options = {}) {
  return { ...feishuEvent(type === 'file' ? '<file name="' + name + '" key="file_v3_x"/>' : '![Image](img_v3_x)',
    { messageId: id, ...options }), message_type: type }
}

test('rich messages return guidance without executing embedded instructions', async t => {
  const f = await connected(t)
  await f.remote.handleEvent(uploadEvent('post', '', 'om_post'))
  assert.match(f.gateway.sent.at(-1).text, /单独发送/)
  assert.equal(f.remote.tasks.rows.size, 0)
  await f.store.flush()
})

test('Feishu attachment intake is scoped, deduplicated and attached to the following text only', async t => {
  const f = await connected(t)
  const fs = await import('node:fs/promises')
  const calls = []
  f.gateway.downloadAttachment = async ({ messageId, cwd, type }) => {
    calls.push(messageId)
    const path = join(cwd, 'download')
    await fs.writeFile(path, type === 'image' ? Buffer.from('89504e470d0a1a0a','hex') : 'title,value')
    return { path }
  }
  const event = uploadEvent('file', '销售汇总.csv', 'om_sale')
  await f.remote.handleEvent({ ...event, chat_type: 'group' })
  await f.remote.handleEvent({ ...event, sender_id: 'intruder' })
  await f.remote.handleEvent(event)
  await f.remote.handleEvent(event)
  await f.remote.handleEvent(uploadEvent('image', '', 'om_pic'))
  await f.send('汇总这两个附件')
  await f.idle()
  assert.deepEqual(calls, ['om_sale', 'om_pic'])
  assert.equal(f.sessionController.prompts.length, 1)
  assert.equal(f.remote.tasks.detail(1).input.name, '销售汇总.csv')
  assert.equal(f.remote.tasks.detail(2).input.name, 'image.png')
  assert.deepEqual(f.remote.tasks.detail(3).sourceIds, [1, 2])
  const context = f.sessionController.prompts[0].content[1].text
  assert.match(context, /销售汇总.csv/)
  assert.match(context, /image.png/)
  await f.send('下一条')
  await f.idle()
  assert.deepEqual(f.remote.tasks.detail(4).sourceIds, [])
  await restartTasks(f)
  await f.send('/use 1 再检查')
  await f.idle()
  assert.deepEqual(f.remote.tasks.detail(5).sourceIds, [1])
  await f.store.flush()
})

test('only listed task outputs can be sent, by explicit action, to the original binding', async t => {
  const f = await connected(t)
  const fs = await import('node:fs/promises')
  const sent = []
  let output
  f.store.addRemoteBinding({ userId: 'other', chatId: 'other-chat' })
  const prompt = f.sessionController.prompt.bind(f.sessionController)
  f.sessionController.prompt = async request => {
    output = JSON.parse(request.content[1].text.split('\n').find(s => s.includes('Feishu-Outbox')).match(/".*"$/)[0])
    await fs.writeFile(join(output, '报告.csv'), '1,2')
    await fs.writeFile(join(output, 'ignore.sh'), 'echo')
    await fs.symlink(join(output, '报告.csv'), join(output, 'bad.csv'))
    return prompt(request)
  }
  f.gateway.sendAttachment = async ({ cwd, name, type, chatId }) => {
    sent.push([chatId, name, type, await fs.readFile(join(cwd, name), 'utf8')])
  }
  await f.send('生成报告')
  await f.idle()
  assert.equal(f.remote.tasks.detail(1).files.length, 1)
  assert.equal(f.gateway.sent.at(-1).format, 'card')
  await f.send('预览 #1 第1个')
  assert.match(f.gateway.sent.at(-1).text, /报告.csv/)
  await f.send('预览任务1')
  assert.match(f.gateway.sent.at(-1).text, /1,2/)
  await f.send('/preview 1 1')
  assert.match(f.gateway.sent.at(-1).text, /预览.*报告.csv\n1,2/)
  assert.equal(sent.length, 0)
  await f.send('/files 1')
  assert.match(f.gateway.sent.at(-1).text, /报告.csv/)
  await f.send('/send 1 1', { senderId: 'other', chatId: 'other-chat' })
  await f.send('/send 1 ../../secret')
  await assert.rejects(f.remote.act('remote-task-send', { id: 1, number: 1 }))
  assert.equal(sent.length, 0)
  const cardEvent = {
    type: 'card.action.trigger', action_tag: 'button', host: 'im_message', event_id: 'demo-click',
    chat_id: 'oc_owner', operator_id: 'ou_owner',
    action_value: JSON.stringify({ source: 'work-assistant-output', taskId: 1, number: 1, operation: 'send' }),
  }
  await f.remote.handleEvent({ ...cardEvent, operator_id: 'ou_other' })
  await f.remote.handleEvent({ ...cardEvent, chat_id: 'oc_other' })
  assert.equal(sent.length, 0)
  await f.remote.handleEvent(cardEvent)
  await f.remote.handleEvent(cardEvent)
  assert.deepEqual(sent, [['oc_owner', '报告.csv', 'file', '1,2']])
  await restartTasks(f)
  await f.remote.act('remote-task-send', { id: 1, number: 1, confirm: true })
  assert.equal(sent.length, 2)
  await fs.writeFile(join(output, '报告.csv'), 'replaced')
  await f.send('/send 1 1')
  assert.match(f.gateway.sent.at(-1).text, /已变化/)
  assert.equal(sent.length, 2)
  await f.store.flush()
})

test('traversal, executables, oversized files and fake images are rejected before model submission', async t => {
  const f = await connected(t)
  const fs = await import('node:fs/promises')
  f.gateway.downloadAttachment = async ({ cwd, messageId }) => {
    const path = join(cwd, 'temp')
    await fs.writeFile(path, 'data')
    if (messageId === 'om_large') await fs.truncate(path, 21 * 1024 * 1024)
    return { path }
  }
  for (const [name, id] of [['../evil.txt','om_traversal'], ['test.sh','om_exe'], ['big.txt','om_large'],['fake.png','om_fake']]) {
    await f.remote.handleEvent(uploadEvent('file', name, id))
  }
  await f.idle()
  assert.equal(f.remote.tasks.recent().length, 4)
  assert.ok(f.remote.tasks.recent().every(row => row.status === 'failed'))
  assert.equal(f.sessionController.prompts.length, 0)
})

test('CLI resource lookup checks the message ID and the image sender uses a relative path', async () => {
  const { FeishuCliGateway } = await import('../src/host/remote/feishu-cli.js')
  const gateway = new FeishuCliGateway()
  const calls = []
  gateway.resourceCommand = async args => {
    calls.push(args)
    return { messages: [{ message_id: 'om_x', resources: [{ message_id: 'om_x', type: 'image', local_path: './x.png' }] }] }
  }
  await assert.rejects(gateway.downloadAttachment({ messageId: 'om_y', type: 'image' }))
  const image = await gateway.downloadAttachment({ messageId: 'om_x', type: 'image' })
  assert.equal(image.path, './x.png')
  await gateway.sendAttachment({ name: '图.png', type: 'image', chatId: 'oc_test', idempotencyKey: 'id' })
  assert.deepEqual(calls[2], ['+messages-send', '--chat-id', 'oc_test', '--image', './图.png', '--idempotency-key', 'id'])
})

test('Feishu Markdown is encoded as a post, while previews remain literal', async () => {
  const { messageArgs } = await import('../src/host/remote/feishu-cli.js')
  const text = '**bold**\n- item'
  const args = messageArgs(text, 'markdown')
  assert.equal(args[1], 'post')
  assert.deepEqual(JSON.parse(args[3]).zh_cn.content, [[{ tag: 'md', text }]])
  assert.deepEqual(messageArgs(text), ['--text', text])
  const plainCard = JSON.parse(messageArgs(text, 'card')[3])
  assert.equal(plainCard.elements.length, 1)
  const interactiveCard = JSON.parse(messageArgs(text, 'card', [{ name: 'demo.csv' }], 17)[3])
  assert.deepEqual(interactiveCard.elements[2].actions.map(a => a.value), [
    { source: 'work-assistant-output', operation: 'preview', taskId: 17, number: 1 },
    { source: 'work-assistant-output', operation: 'send', taskId: 17, number: 1 },
  ])
})

test('a caption and its image run together, follow-ups clarify ambiguous references', async t => {
  const f = await connected(t)
  const fs = await import('node:fs/promises')
  f.gateway.downloadAttachment = async ({ cwd }) => {
    const path = join(cwd, 'download')
    await fs.writeFile(path, Buffer.from('89504e470d0a1a0a','hex'))
    return { path }
  }
  const post = uploadEvent('post', '', 'om_photo')
  post.content += ' 描述这张图片'
  await f.remote.handleEvent(post)
  await f.idle()
  assert.equal(f.sessionController.prompts.length, 1)
  assert.match(f.sessionController.prompts[0].content[1].text, /image.png/)
  assert.equal(f.gateway.sent.at(-1).format, 'markdown')
  await f.send('再看刚才那张图片')
  await f.idle()
  assert.deepEqual(f.remote.tasks.detail(2).sourceIds, [1])
  await f.remote.handleEvent({ ...post, message_id: 'om_photo2', event_id: 'evt2' })
  await f.idle()
  await f.send('再看刚才那张图片')
  await f.idle()
  assert.match(f.gateway.sent.at(-1).text, /多个匹配/)
  await f.store.flush()
})

test('document preview sends only a PNG or fails closed without uploading the source', async t => {
  const { createOutput, collectOutputs, sendOutput } = await import('../src/host/remote/attachments.js')
  const fs = await import('node:fs/promises')
  const { basename } = await import('node:path')
  const workspace = await fs.realpath(mkdtempSync(join(tmpdir(), 'wa-doc-test-')))
  t.after(() => fs.rm(workspace, { recursive: true, force: true }))
  const dir = await createOutput(workspace, 1)
  if (process.platform === 'darwin') {
    const { execFileSync } = await import('node:child_process')
    execFileSync('/usr/bin/textutil', ['-convert', 'docx', '-stdin', '-format', 'txt', '-output', join(dir, 'sample.docx')], { input: 'Sample preview 42' })
  } else await fs.writeFile(join(dir, 'sample.pdf'), 'placeholder')
  const { files } = await collectOutputs(dir)
  const row = { id: 1, workspace, files, outputDir: basename(dir) }
  let temp
  const gateway = { async sendAttachment({ type, cwd, name }) {
    temp = cwd
    assert.equal(type, 'image')
    assert.deepEqual(await fs.readdir(cwd), [name])
    assert.equal((await fs.readFile(join(cwd, name))).subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
  } }
  const preview = () => sendOutput(row, 1, gateway, 'demo', new AbortController().signal, true)
  if (process.platform === 'darwin') {
    await preview()
    assert.ok(temp)
    await assert.rejects(fs.stat(temp), { code: 'ENOENT' })
  } else {
    await assert.rejects(preview(), /无法生成文档预览/)
    assert.equal(temp, undefined)
  }
  await fs.writeFile(join(dir, files[0].name), 'changed')
  await assert.rejects(preview(), /已变化/)
})
