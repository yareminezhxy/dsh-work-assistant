import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { AssistantInputError, WorkAssistantStore } from '../src/host/core/store.js'
import { createAssistantService, REMINDER_MARKER } from '../src/host/core/service.js'
import { createAssistantHandler } from '../src/host/core/http.js'
import { createWorkAssistantTool } from '../src/host/core/tool.js'

function fixture(options = {}) {
  const dir = mkdtempSync(join(tmpdir(), 'work-assistant-service-'))
  const filePath = join(dir, 'state.json')
  const clock = options.clock || (() => Date.parse('2026-12-15T02:00:00.000Z'))
  const store = new WorkAssistantStore({
    filePath, now: clock,
    newId: (() => { let n = 0; return prefix => `${prefix}_${++n}` })(),
  })
  const calls = []
  let catalog = options.catalog || []
  const schedule = options.noSchedule ? undefined : {
    async catalog() { return catalog },
    async create(request) {
      calls.push({ method: 'create', request })
      if (options.createError) throw options.createError
      return { id: 'sch_created', status: 'active', scheduledAt: '2026-12-16T12:00:00.000Z', ...request, kind: request.timing.kind }
    },
    async edit(request) {
      calls.push({ method: 'edit', request })
      if (request.action === 'delete') return { id: request.id, deleted: true }
      return { id: request.id, status: request.patch?.active === false ? 'paused' : 'active' }
    },
  }
  const service = createAssistantService({
    store, getSchedule: () => schedule, now: clock,
  })
  return {
    dir, filePath, store, service, calls,
    setCatalog: next => { catalog = next },
    cleanup: () => rmSync(dir, { recursive: true, force: true }),
  }
}

async function withServer(handler, run) {
  const server = createServer(handler)
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address()
  try {
    return await run(`http://127.0.0.1:${port}`)
  } finally {
    await new Promise(resolve => server.close(resolve))
  }
}

test('assistant state includes only active future reminders sorted by scheduled time', async () => {
  const f = fixture({
    catalog: [
      { id: 'b', title: 'Later', status: 'active', kind: 'daily', scheduledAt: '2026-12-17T10:00:00.000Z', prompt: `${REMINDER_MARKER}p`, timeZone: 'Asia/Shanghai', time: '18:00' },
      { id: 'a', title: 'Soon', status: 'active', kind: 'at', scheduledAt: '2026-12-16T01:00:00.000Z', prompt: `${REMINDER_MARKER}sooner` },
      { id: 'c', title: 'Paused', status: 'paused', kind: 'at', scheduledAt: '2026-12-16T00:00:00.000Z', prompt: `${REMINDER_MARKER}x` },
      { id: 'external', title: '由自动化任务页创建', status: 'active', kind: 'at', scheduledAt: '2026-12-15T09:00:00.000Z', prompt: '其它助手的任务，不带工作助理标记' },
    ],
  })
  try {
    const state = await f.service.getState()
    assert.equal(state.reminders.available, true)
    assert.equal(state.reminders.total, 2)
    assert.deepEqual(state.reminders.items.map(item => item.id), ['a', 'b'])
    assert.equal(state.reminders.items[1].timeZone, 'Asia/Shanghai')
    assert.ok(Array.isArray(state.memories))
    assert.equal(state.summary.pendingMemories, 0)
    assert.equal(state.profile.assistantName, '小序')
  } finally {
    f.cleanup()
  }
})

test('dispatch mutations persist and survive a fresh store instance', async () => {
  const f = fixture()
  try {
    let state = await f.service.dispatch('update-profile', {
      assistantName: '小导', role: '严谨幕僚', tone: '冷静直接', preset: 'advisor',
    })
    assert.equal(state.profile.assistantName, '小导')
    state = await f.service.dispatch('add-memory', {
      scope: 'long', category: 'preference', content: '周报先写结论。', importance: 5,
    })
    const memoryId = state.memories[0].id
    state = await f.service.dispatch('propose-memory', {
      scope: 'short', category: 'background', content: '最近在推进迁移项目。', reason: '当前项目背景',
    })
    assert.equal(state.summary.pendingMemories, 1)
    await f.service.dispatch('confirm-memory', { id: state.memories.find(m => m.status === 'pending').id })
    const shortId = state.memories.find(m => m.scope === 'short').id
    state = await f.service.dispatch('add-goal', {
      title: '练习表达', category: 'thinking', target: '每周一次三分钟复述',
    })
    const goalId = state.goals[0].id
    state = await f.service.dispatch('check-in-goal', { id: goalId, progress: 25, note: '第一次完成', minutes: 20 })
    assert.equal(state.goals[0].progress, 25)
    assert.equal(state.goals[0].checkIns.length, 1)
    await f.service.dispatch('promote-memory', { id: shortId })
    state = await f.service.dispatch('update-memory', { id: memoryId, importance: 4 })
    assert.equal(state.memories.find(m => m.id === memoryId).importance, 4)

    const raw = JSON.parse(readFileSync(f.filePath, 'utf8'))
    assert.equal(raw.profile.assistantName, '小导')
    assert.equal(raw.memories.some(m => m.id === memoryId), true)
    const reopened = new WorkAssistantStore({ filePath: f.filePath })
    assert.equal(reopened.getProfile().assistantName, '小导')
    assert.equal(reopened.getSnapshot().goals.length, 1)
    state = await f.service.dispatch('update-goal', { id: goalId, status: 'completed' })
    assert.equal(state.goals[0].status, 'completed')
    state = await f.service.dispatch('delete-goal', { id: goalId })
    assert.equal(state.goals.length, 0)
    await assert.rejects(() => f.service.dispatch('does-not-exist', {}), /不支持/)
  } finally {
    f.cleanup()
  }
})

test('conversation records are created, renamed, ordered and removed through the shared service', async () => {
  const f = fixture()
  try {
    let state = await f.service.dispatch('add-conversation', { id: 'session-a', title: '' })
    assert.equal(state.conversations.length, 1)
    assert.equal(state.conversations[0].id, 'session-a')
    state = await f.service.dispatch('update-conversation', { id: 'session-a', title: '周报讨论' })
    assert.equal(state.conversations[0].title, '周报讨论')
    state = await f.service.dispatch('add-conversation', { id: 'session-b', title: '新对话' })
    assert.equal(state.conversations.length, 2)
    const result = await f.service.act('update-conversation', { id: 'session-b' })
    assert.equal(result.state.conversations.find(item => item.id === 'session-b').updatedAt !== undefined, true)
    assert.equal(result.outcome.id, 'session-b')
    state = await f.service.dispatch('remove-conversation', { id: 'session-a' })
    assert.deepEqual(state.conversations.map(item => item.id), ['session-b'])
    const persisted = JSON.parse(readFileSync(f.filePath, 'utf8'))
    assert.deepEqual(persisted.conversations.map(item => item.id), ['session-b'])
  } finally {
    f.cleanup()
  }
})

test('reminder creation uses the native schedule service with explicit time zone and target', async () => {
  const f = fixture()
  try {
    await f.service.dispatch('create-reminder', {
      title: '整理周报', note: '先看本周关键数据', repeat: 'once',
      date: '2026-12-18', time: '16:30', timeZone: 'Asia/Shanghai',
    })
    assert.equal(f.calls.length, 1)
    const request = f.calls[0].request
    assert.equal(request.title, '整理周报')
    assert.equal(request.timing.kind, 'at')
    assert.equal(request.timing.at.date, '2026-12-18')
    assert.equal(request.timing.at.time, '16:30:00')
    assert.equal(request.timing.at.time_zone, 'Asia/Shanghai')
    assert.deepEqual(request.target, { kind: 'new_once' })
    assert.equal(request.prompt.startsWith(REMINDER_MARKER), true)
    assert.match(request.prompt, /整理周报/)
    assert.match(request.prompt, /先看本周关键数据/)

    await f.service.dispatch('create-reminder', {
      title: '每日复盘', repeat: 'daily', time: '20:00', timeZone: 'Asia/Shanghai',
    })
    const daily = f.calls[1].request
    assert.equal(daily.timing.kind, 'daily')
    assert.deepEqual(daily.timing.daily, { time: '20:00:00', time_zone: 'Asia/Shanghai' })
    assert.deepEqual(daily.target, { kind: 'new_once' })

    await f.service.dispatch('set-reminder-active', { id: 'sch_created', active: false })
    assert.deepEqual(f.calls[2].request, { id: 'sch_created', action: 'update', patch: { active: false } })
    await f.service.dispatch('delete-reminder', { id: 'sch_created' })
    assert.deepEqual(f.calls[3].request, { id: 'sch_created', action: 'delete' })
  } finally {
    f.cleanup()
  }
})

test('reminder validation and failures surface actionable errors without touching data', async () => {
  const f = fixture()
  try {
    await assert.rejects(() => f.service.dispatch('create-reminder', {
      title: '', repeat: 'once', date: '2026-12-18', time: '10:00', timeZone: 'Asia/Shanghai',
    }), /请填写提醒标题/)
    await assert.rejects(() => f.service.dispatch('create-reminder', {
      title: 'x', repeat: 'once', date: '2026-02-30', time: '10:00', timeZone: 'Asia/Shanghai',
    }), /有效的提醒日期/)
    await assert.rejects(() => f.service.dispatch('create-reminder', {
      title: 'x', repeat: 'once', date: '2026-12-18', time: '25:00', timeZone: 'Asia/Shanghai',
    }), /有效的提醒时间/)
    await assert.rejects(() => f.service.dispatch('create-reminder', {
      title: 'x', repeat: 'daily', time: '10:00', timeZone: 'Not/AZone',
    }), /时区无效/)
    assert.equal(f.calls.length, 0)
  } finally {
    f.cleanup()
  }

  const noSchedule = fixture({ noSchedule: true })
  try {
    await assert.rejects(() => noSchedule.service.dispatch('create-reminder', {
      title: 'x', repeat: 'daily', time: '10:00', timeZone: 'UTC',
    }), /未启用自动化任务服务/)
    const state = await noSchedule.service.getState()
    assert.equal(state.reminders.available, false)
  } finally {
    noSchedule.cleanup()
  }

  const invalid = fixture({ createError: Object.assign(new Error('not_future'), { code: 'schedule/input-invalid' }) })
  try {
    await assert.rejects(() => invalid.service.dispatch('create-reminder', {
      title: 'x', repeat: 'once', date: '2020-01-01', time: '10:00', timeZone: 'UTC',
    }), /晚于现在/)
  } finally {
    invalid.cleanup()
  }
})

test('a failed durable write rolls the in-memory state back and reports failure', async () => {
  const f = fixture()
  try {
    const before = f.store.getSnapshot()
    f.store.persist = async () => { throw new Error('disk full') }
    await assert.rejects(() => f.service.dispatch('add-memory', {
      scope: 'long', category: 'other', content: '这条不应留下',
    }), error => error instanceof AssistantInputError && /保存失败/.test(error.message))
    assert.deepEqual(f.store.getSnapshot().memories, before.memories)
    assert.equal(f.store.getSnapshot().profile.updatedAt, before.profile.updatedAt)
  } finally {
    f.cleanup()
  }
})

test('a failed write cannot roll back a concurrent successful write', async () => {
  const f = fixture()
  try {
    const originalPersist = f.store.persist.bind(f.store)
    let calls = 0
    f.store.persist = async () => {
      calls += 1
      if (calls === 1) {
        await new Promise(resolve => setTimeout(resolve, 20))
        throw new Error('disk full')
      }
      return originalPersist()
    }
    const first = f.service.dispatch('add-memory', {
      scope: 'long', category: 'other', content: '第一笔写入失败。',
    })
    const second = f.service.dispatch('add-memory', {
      scope: 'long', category: 'other', content: '第二笔写入成功。',
    })
    const results = await Promise.allSettled([first, second])
    assert.equal(results[0].status, 'rejected')
    assert.match(results[0].reason.message, /保存失败/)
    assert.equal(results[1].status, 'fulfilled')
    assert.deepEqual(results[1].value.memories.map(memory => memory.content), ['第二笔写入成功。'])
    const state = await f.service.getState()
    assert.deepEqual(state.memories.map(memory => memory.content), ['第二笔写入成功。'])
    assert.ok(state.memories[0].id)
    const persisted = JSON.parse(readFileSync(f.filePath, 'utf8'))
    assert.deepEqual(persisted.memories.map(memory => memory.content), ['第二笔写入成功。'])
  } finally {
    f.cleanup()
  }
})

test('HTTP handler serves state and actions, and rejects malformed requests', async () => {
  const f = fixture()
  try {
    const handler = createAssistantHandler(f.service, { maxBodyBytes: 4096, log: { error() {} } })
    await withServer(handler, async base => {
      let response = await fetch(`${base}/api/work-assistant`)
      assert.equal(response.status, 200)
      assert.match(response.headers.get('content-type'), /application\/json/)
      assert.equal(response.headers.get('cache-control'), 'no-store')
      let payload = await response.json()
      assert.equal(payload.ok, true)
      assert.equal(payload.state.profile.assistantName, '小序')

      response = await fetch(`${base}/api/work-assistant`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ action: 'add-memory', payload: { scope: 'long', category: 'other', content: '记住我爱喝乌龙茶。' } }),
      })
      assert.equal(response.status, 200)
      payload = await response.json()
      assert.equal(payload.state.memories.length, 1)

      response = await fetch(`${base}/api/work-assistant`, {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: '{bad json',
      })
      assert.equal(response.status, 400)
      assert.equal((await response.json()).code, 'invalid_json')

      response = await fetch(`${base}/api/work-assistant`, {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'nope' }),
      })
      assert.equal(response.status, 400)
      assert.equal((await response.json()).ok, false)

      response = await fetch(`${base}/api/work-assistant`, { method: 'PUT' })
      assert.equal(response.status, 405)
      assert.equal(response.headers.get('allow'), 'GET, POST')

      response = await fetch(`${base}/api/work-assistant`, {
        method: 'POST', headers: { 'content-type': 'text/plain' }, body: '{}',
      })
      assert.equal(response.status, 415)

      response = await fetch(`${base}/api/work-assistant`, {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ pad: 'x'.repeat(5000) }),
      })
      assert.equal(response.status, 413)
    })
  } finally {
    f.cleanup()
  }
})

test('work_assistant tool reads and mutates through the same persisted service', async () => {
  const f = fixture()
  try {
    const tool = createWorkAssistantTool(f.service)
    assert.equal(tool.name, 'work_assistant')
    assert.equal(tool.parameters.properties.action.enum.includes('propose_memory'), true)
    assert.deepEqual(tool.parameters.required, ['action'])

    let value = await tool.execute({ action: 'state' })
    assert.equal(value.ok, true)
    assert.equal(value.state.profile.assistantName, '小序')
    assert.equal(tool.output.render({ action: 'state' }, value)[0].type, 'text')

    value = await tool.execute({ action: 'update_profile', assistantName: '小导', tone: '冷静', preset: 'advisor' })
    assert.equal(value.ok, true)
    assert.equal(value.state.profile.assistantName, '小导')

    value = await tool.execute({ action: 'remember', scope: 'long', category: 'preference', content: '偏好先看结论。', importance: 5 })
    assert.equal(value.ok, true)
    assert.equal(value.state.memories.length, 1)

    value = await tool.execute({ action: 'propose_memory', scope: 'short', category: 'background', content: '可能正在学英语。', reason: '猜测', confidence: 'low' })
    assert.equal(value.ok, true)
    const pending = value.state.memories.find(memory => memory.status === 'pending')
    assert.ok(pending)
    assert.equal(value.state.summary.pendingMemories, 1)

    value = await tool.execute({ action: 'update_memory', id: pending.id, content: '正在学英语，准备下月考试。' })
    assert.equal(value.ok, true)
    value = await tool.execute({ action: 'forget_memory', id: pending.id })
    assert.equal(value.ok, true)
    assert.equal(value.state.memories.some(memory => memory.id === pending.id), false)

    value = await tool.execute({ action: 'add_goal', title: '提升表达能力', category: 'workplace', target: '每周做一次五分钟分享' })
    assert.equal(value.ok, true)
    const goalId = value.state.goals[0].id
    value = await tool.execute({ action: 'check_in_goal', id: goalId, note: '第一次分享完成', progress: 30, minutes: 30 })
    assert.equal(value.ok, true)
    assert.equal(value.state.goals[0].progress, 30)

    value = await tool.execute({ action: 'add_goal', title: 'x', target: 'y' })
    assert.equal(value.ok, false)
    assert.match(value.message, /目标标题/)
    value = await tool.execute({ action: 'remember', scope: 'bogus', category: 'other', content: 'x' })
    assert.equal(value.ok, false)

    const persisted = JSON.parse(readFileSync(f.filePath, 'utf8'))
    assert.equal(persisted.goals.length, 1)
    assert.equal(persisted.profile.assistantName, '小导')
  } finally {
    f.cleanup()
  }
})
