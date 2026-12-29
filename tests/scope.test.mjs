import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { WorkAssistantStore } from '../src/host/core/store.js'
import { createAssistantService, REMINDER_MARKER } from '../src/host/core/service.js'
import { createWorkAssistantTool } from '../src/host/core/tool.js'
import { isWorkAssistantSession } from '../index.js'

function fixture() {
  const dir = mkdtempSync(join(tmpdir(), 'work-assistant-scope-'))
  const store = new WorkAssistantStore({
    filePath: join(dir, 'state.json'),
    now: () => Date.parse('2026-12-15T02:00:00.000Z'),
  })
  return { dir, store, cleanup: () => rmSync(dir, { recursive: true, force: true }) }
}

function sessionWithFirstPrompt(id, source, text) {
  return {
    id,
    ownEvents: () => [
      { type: 'system/message', data: {} },
      { type: 'user/message', data: { source: { kind: source }, content: [{ type: 'text', text }] } },
    ],
  }
}

function scheduleFraming(prompt) {
  return [
    '[SCHEDULE REMINDER]',
    'This is a scheduled message from the user',
    'schedule_id_json: "sch_owned"',
    'occurrence_at: 2026-12-16T12:00:00.000Z',
    `reminder_prompt_json: ${JSON.stringify(prompt)}`,
  ].join('\n')
}

test('work-assistant context is limited to tracked conversations and reminder sessions', () => {
  const f = fixture()
  try {
    f.store.addConversation({ id: 'session-work-assistant', title: '周报' })
    assert.equal(isWorkAssistantSession({ id: 'session-work-assistant' }, f.store), true)
    assert.equal(isWorkAssistantSession(
      sessionWithFirstPrompt('session-workspace', 'user', '帮我修一下这个构建问题'),
      f.store,
    ), false)
    assert.equal(isWorkAssistantSession(
      sessionWithFirstPrompt('session-reminder', 'schedule', scheduleFraming(`${REMINDER_MARKER}请提醒我喝水`)),
      f.store,
    ), true)
    const batch = [
      '[SCHEDULE REMINDER BATCH]',
      'This is a scheduled message from the user',
      `reminders_json: ${JSON.stringify([
        { schedule_id: 'sch_other', occurrence_at: '2026-12-16T12:00:00.000Z', reminder_prompt: '普通自动化任务' },
        { schedule_id: 'sch_owned', occurrence_at: '2026-12-16T12:00:00.000Z', reminder_prompt: `${REMINDER_MARKER}喝水` },
      ])}`,
    ].join('\n')
    assert.equal(isWorkAssistantSession(
      sessionWithFirstPrompt('session-reminder-batch', 'schedule', batch), f.store,
    ), true)
    assert.equal(isWorkAssistantSession(
      sessionWithFirstPrompt('session-other-schedule', 'schedule', scheduleFraming('其他自动化任务')),
      f.store,
    ), false)
    // A user typing the marker does not promote an ordinary session.
    assert.equal(isWorkAssistantSession(
      sessionWithFirstPrompt('session-manual-marker', 'user', `${REMINDER_MARKER}手动伪造`),
      f.store,
    ), false)
    assert.equal(isWorkAssistantSession(
      sessionWithFirstPrompt('session-injected', 'agent.inject', `${REMINDER_MARKER}fake`),
      f.store,
    ), false)
    assert.equal(isWorkAssistantSession(null, f.store), false)
  } finally {
    f.cleanup()
  }
})

test('the work_assistant tool refuses ordinary workspace sessions', async () => {
  const f = fixture()
  try {
    f.store.addConversation({ id: 'session-work-assistant', title: '周报' })
    const service = createAssistantService({ store: f.store, getSchedule: () => undefined })
    const tool = createWorkAssistantTool(service, id => f.store.hasConversation(id))
    const allowed = await tool.execute({ action: 'state' }, { agent: { id: 'session-work-assistant' } })
    assert.equal(allowed.ok, true)
    const denied = await tool.execute({ action: 'state' }, { agent: { id: 'session-workspace' } })
    assert.equal(denied.ok, false)
    assert.match(denied.message, /只在工作助理专属会话/)
    assert.equal((await tool.execute({ action: 'state' }, { agent: {} })).ok, false)
    // Direct callers without an Agent (unit/SDK contexts) keep the old behavior.
    assert.equal((await tool.execute({ action: 'state' })).ok, true)
  } finally {
    f.cleanup()
  }
})
