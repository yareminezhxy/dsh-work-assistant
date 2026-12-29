import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import vm from 'node:vm'

const source = readFileSync(join(import.meta.dirname, '..', 'dist/client.js'), 'utf8')

function loadClient(options = {}) {
  let captured
  const context = {
    window: { __ModuleLoader__: { load(spec) { captured = spec } } },
    console,
    setTimeout,
    clearTimeout,
    document: {
      createElement() { return { setAttribute() {}, textContent: '', remove() {} } },
      head: { appendChild() {} },
    },
  }
  vm.createContext(context)
  vm.runInContext(source, context)
  const noop = () => {}
  const React = {
    createElement: options.createElement ?? noop, Fragment: {}, useState: noop, useEffect: noop, useMemo: noop,
    useRef: noop, useCallback: noop, useId: noop, useSyncExternalStore: noop,
  }
  const plugin = captured.factory(name => {
    if (name === 'react') return React
    throw new Error(`unexpected require: ${name}`)
  })
  return { captured, plugin }
}

test('client module declares a single React dependency and both complete locale dictionaries', () => {
  const { captured, plugin } = loadClient()
  assert.equal(captured.id, '@local/dsh-work-assistant')
  assert.equal(plugin.__panelId, 'work-assistant')
  assert.equal(plugin.__messages.zh['nav'], '工作助理')
  const zhKeys = Object.keys(plugin.__messages.zh)
  const enKeys = Object.keys(plugin.__messages.en)
  assert.equal(zhKeys.length, enKeys.length)
  assert.equal(zhKeys.filter(key => !(key in plugin.__messages.en)).length, 0)
  assert.equal(enKeys.filter(key => !(key in plugin.__messages.zh)).length, 0)
  assert.equal(source.match(/require\(/g).length, 1, 'only require("react") is expected in the client module')
  assert.equal(source.includes('@deepseek-ai/dsh-client-ui-primitives'), false)
  assert.equal(source.includes('document.body.appendChild'), false)

  const literalKeys = new Set([...source.matchAll(/\bt\('([^']+)'/g)].map(match => match[1]))
  const missing = [...literalKeys].filter(key => !(key in plugin.__messages.zh) || !(key in plugin.__messages.en))
  assert.deepEqual(missing, [])

  const dynamicSamples = [
    'memory.scope.long', 'memory.scope.short', 'memory.status.pending',
    'memory.filter.all', 'memory.filter.long', 'memory.filter.short', 'memory.filter.pending', 'memory.filter.expired',
    'memory.empty.all', 'memory.empty.long', 'memory.empty.short', 'memory.empty.pending', 'memory.empty.expired',
    'growth.status.active', 'growth.status.paused', 'growth.status.completed',
    'cat.preference', 'cat.habit', 'cat.background', 'cat.goal', 'cat.other', 'cat.tech', 'cat.ai', 'cat.workplace', 'cat.thinking',
    'prompt.search', 'prompt.meeting', 'prompt.weekly', 'prompt.doc', 'prompt.code', 'prompt.stats', 'prompt.coach',
    'cap.search.title', 'cap.search.desc', 'cap.reminder.title', 'cap.reminder.desc', 'cap.meeting.title', 'cap.meeting.desc',
    'cap.weekly.title', 'cap.weekly.desc', 'cap.doc.title', 'cap.doc.desc', 'cap.code.title', 'cap.code.desc',
    'cap.stats.title', 'cap.stats.desc', 'cap.coach.title', 'cap.coach.desc',
    'preset.partner.name', 'preset.partner.desc', 'preset.partner.role', 'preset.partner.tone', 'preset.partner.replyStyle', 'preset.partner.principles',
    'preset.coach.name', 'preset.coach.desc', 'preset.coach.role', 'preset.coach.tone', 'preset.coach.replyStyle', 'preset.coach.principles',
    'preset.advisor.name', 'preset.advisor.desc', 'preset.advisor.role', 'preset.advisor.tone', 'preset.advisor.replyStyle', 'preset.advisor.principles',
    'preset.buddy.name', 'preset.buddy.desc', 'preset.buddy.role', 'preset.buddy.tone', 'preset.buddy.replyStyle', 'preset.buddy.principles',
    'settings.fields.assistantName', 'settings.fields.userName', 'settings.fields.role', 'settings.fields.tone', 'settings.fields.replyStyle', 'settings.fields.principles',
    'settings.placeholders.assistantName', 'settings.placeholders.userName', 'settings.placeholders.role', 'settings.placeholders.tone', 'settings.placeholders.replyStyle', 'settings.placeholders.principles',
  ]
  const missingDynamic = dynamicSamples.filter(key => !(key in plugin.__messages.zh) || !(key in plugin.__messages.en))
  assert.deepEqual(missingDynamic, [])
})

test('client apply registers the sidebar entry and a sessions-backed chat panel', () => {
  const { plugin } = loadClient()
  const registered = []
  let localeRegistered
  const returns = []
  const fakeSessions = { marker: 'sessions-service' }
  const fakeWorkspaces = { marker: 'workspaces-service' }
  const fakeUiSession = { marker: 'ui-session-service' }
  const fakeRemote = { marker: 'remote-service' }
  const ctx = {
    effect(callback) {
      const cleanup = callback()
      if (typeof cleanup === 'function') returns.push(cleanup)
      return cleanup
    },
    locale: {
      register(ns, dicts) { localeRegistered = { ns, dicts }; return () => {} },
      bind() {
        return (key, params) => {
          let text = plugin.__messages.zh[key] || key
          if (params) text = text.replace(/\{(\w+)\}/g, (match, name) => name in params ? String(params[name]) : match)
          return text
        }
      },
    },
    sessions: fakeSessions,
    workspaces: fakeWorkspaces,
    uiSession: fakeUiSession,
    remote: fakeRemote,
    slots: {
      inject(key, callback) { return callback() },
      register(options, component) { registered.push({ options, component }); return () => {} },
    },
  }
  plugin.apply(ctx)
  assert.equal(JSON.stringify(plugin.inject), JSON.stringify(['slots', 'locale', 'sessions', 'workspaces', 'uiSession', 'remote', 'remote.desktopFiles']))
  assert.equal(localeRegistered.ns, 'work-assistant')
  assert.equal(localeRegistered.dicts.zh['nav'], '工作助理')
  const nav = registered.find(entry => entry.options.name === 'sidebar.panellist')
  const main = registered.find(entry => entry.options.name === 'main')
  assert.ok(nav)
  assert.ok(main)
  assert.equal(nav.options.id, 'work-assistant')
  assert.equal(nav.options.order, 5)
  assert.equal(nav.options.label(), '工作助理')
  assert.equal(main.options.key, 'work-assistant')
  assert.equal(typeof main.component, 'function')
  const injected = main.options.inject()
  assert.equal(injected.sessions, fakeSessions)
  assert.equal(injected.workspaces, fakeWorkspaces)
  assert.equal(injected.uiSession, fakeUiSession)
  assert.equal(injected.remote, fakeRemote)
  assert.equal(source.includes('sessions.create('), true)
  assert.equal(source.includes('targetSession.prompt('), true)
  assert.equal(source.includes('eventSource'), true)
  assert.equal(source.includes('desktopFiles.open('), true)
  assert.equal(returns.length >= 2, true)
})

test('chat event projection keeps real user messages, tools, turn errors and streamed text coherent', () => {
  const { plugin } = loadClient()
  const { buildChatItems, liveFromEntries, conversationTitleFromText } = plugin.__test
  assert.equal(typeof buildChatItems, 'function')
  const entries = [
    { type: 'event', event: { type: 'user/message', seq: 1, data: { source: { kind: 'agent.inject' }, content: [{ type: 'text', text: '注入上下文' }] } } },
    { type: 'event', event: { type: 'user/message', seq: 2, time: 1002, data: { source: { kind: 'user' }, content: [{ type: 'text', text: '你好' }] } } },
    { type: 'event', event: { type: 'assistant/message', seq: 3, time: 1003, data: { turn: 1, step: 1, message: { content: [{ type: 'reasoning', text: '想一想' }, { type: 'text', text: '**答复**' }] } } } },
    { type: 'event', event: { type: 'tool/call', seq: 4, time: 1004, data: { callId: 'call-a', name: 'web_search' } } },
    { type: 'event', event: { type: 'tool/result', seq: 5, data: { message: { toolCallId: 'call-a', isError: false } } } },
    { type: 'event', event: { type: 'tool/call', seq: 6, data: { callId: 'call-b', name: 'work_assistant' } } },
    { type: 'event', event: { type: 'tool/result', seq: 7, data: { message: { source: { callId: 'call-b' }, isError: true } } } },
    { type: 'event', event: { type: 'turn/end', seq: 8, data: { reason: { kind: 'error', error: { message: '额度不足', code: 'QUOTA' } } } } },
    { type: 'event', event: { type: 'turn/end', seq: 9, data: { reason: { kind: 'aborted' } } } },
    { type: 'event', event: { type: 'turn/end', seq: 10, data: { reason: { kind: 'interrupted' } } } },
    { type: 'transient', event: { type: 'assistant/live-chunk', data: { turn: 1, step: 1, chunk: { type: 'text-delta', text: '重复的流' } } } },
    { type: 'transient', event: { type: 'assistant/live-chunk', data: { turn: 1, step: 2, chunk: { type: 'text-delta', text: '新' } } } },
    { type: 'transient', event: { type: 'assistant/live-chunk', data: { turn: 1, step: 2, chunk: { type: 'reasoning-delta', text: '思路' } } } },
  ]
  const items = buildChatItems(entries)
  assert.equal(JSON.stringify(items.filter(item => item.kind === 'user').map(item => item.text)), JSON.stringify(['你好']))
  const assistant = items.find(item => item.kind === 'assistant' && item.turn === 1 && item.step === 1)
  assert.equal(assistant.text, '**答复**')
  assert.equal(assistant.reasoning, '想一想')
  const tools = items.filter(item => item.kind === 'tool')
  assert.equal(JSON.stringify(tools.map(item => [item.name, item.status])), JSON.stringify([['web_search', 'done'], ['work_assistant', 'error']]))
  const errors = items.filter(item => item.kind === 'error')
  assert.equal(errors.length, 2)
  assert.equal(errors[0].text, '额度不足')
  assert.equal(errors[1].code, 'INTERRUPTED')
  const live = liveFromEntries(entries, items)
  assert.equal(live.text, '新')
  assert.equal(live.reasoning, '思路')
  assert.equal(Number.isFinite(assistant.time), true)
  assert.equal(Number.isFinite(tools[0].time), true)
  assert.equal(conversationTitleFromText('  第一行\n第二行  '), '第一行 第二行')
  assert.equal(conversationTitleFromText('字'.repeat(40)).length, 28)
})

test('chat helpers select one safe workspace, timestamps, trace groups, approval and question context', async () => {
  const { plugin } = loadClient()
  const {
    chooseWorkAssistantCwd, waitForWorkspaceSnapshot, formatChatTime,
    groupChatTimeline, pendingApprovalReason, pendingApprovalDetail, buildQuestionAnswerItems,
    decodeLocalPath, isLocalFileLinkTarget, resolveLocalFilePath, isBlockedOpenPath,
  } = plugin.__test
  assert.equal(chooseWorkAssistantCwd({
    items: [
      { path: '/Users/alice/deepseek', sessionIds: ['1', '2', '3'], updatedAt: '2026-12-15T00:00:00Z' },
      { path: '/Users/alice/IdeaProjects/demo', sessionIds: ['1'], updatedAt: '2026-12-16T00:00:00Z' },
    ],
  }), '/Users/alice/deepseek')
  assert.equal(chooseWorkAssistantCwd({
    items: [
      { path: '/a/short', sessionIds: ['1'], updatedAt: '2026-12-15T00:00:00Z' },
      { path: '/b/longer', sessionIds: ['1'], updatedAt: '2026-12-15T00:00:00Z' },
    ],
  }), '/a/short')
  assert.equal(chooseWorkAssistantCwd({ items: [{ path: '/srv/project' }] }), '/srv/project')
  assert.equal(chooseWorkAssistantCwd({ items: [] }), undefined)
  assert.equal(chooseWorkAssistantCwd({ items: [{ path: '/' }] }), undefined)
  assert.equal(await waitForWorkspaceSnapshot(null), undefined)
  const ready = { phase: 'ready', items: [] }
  assert.equal(await waitForWorkspaceSnapshot({ list: { getSnapshot: () => ready } }), ready)
  let snapshot = { phase: 'pending', items: [] }
  let listener
  const source = {
    list: {
      getSnapshot: () => snapshot,
      subscribe: callback => { listener = callback; return () => { listener = undefined } },
    },
  }
  const pending = waitForWorkspaceSnapshot(source, 100)
  snapshot = ready
  listener()
  assert.equal(await pending, ready)
  let syncSnapshot = { phase: 'pending', items: [] }
  let syncUnsubscribed = false
  const syncSource = {
    list: {
      getSnapshot: () => syncSnapshot,
      subscribe: callback => {
        syncSnapshot = ready
        callback()
        return () => { syncUnsubscribed = true }
      },
    },
  }
  assert.equal(await waitForWorkspaceSnapshot(syncSource, 50), ready)
  assert.equal(syncUnsubscribed, true)

  const t = key => ({ 'date.locale': 'zh-CN' }[key] || key)
  const sameDay = new Date(2026, 11, 15, 10, 44).getTime()
  const now = new Date(2026, 11, 15, 11, 5).getTime()
  assert.equal(formatChatTime(sameDay, t, now), '10:44')
  const older = formatChatTime(new Date(2026, 11, 14, 9, 5).getTime(), t, now)
  assert.match(older, /14/)
  assert.match(older, /09:05/)
  assert.equal(formatChatTime('invalid', t, now), '')

  const tool = { kind: 'tool', id: 't1', name: 'bash', status: 'done', time: sameDay }
  const reasoningOnly = { kind: 'assistant', id: 'a1', text: '', reasoning: '想一想', time: sameDay }
  const assistant = { kind: 'assistant', id: 'a2', text: '结果', reasoning: '', time: sameDay }
  const user = { kind: 'user', id: 'u1', text: '任务', time: sameDay }
  const timeline = groupChatTimeline([user, reasoningOnly, tool, { ...tool, id: 't2', name: 'write', status: 'running' }, assistant])
  assert.equal(JSON.stringify(timeline.map(block => block.kind)), JSON.stringify(['user', 'trace', 'assistant']))
  assert.equal(timeline[1].tools.length, 2)
  assert.equal(timeline[2].text, '结果')
  const interrupted = { kind: 'assistant', id: 'a3', text: '', reasoning: '被中断', interrupted: true, time: sameDay }
  const failure = { kind: 'error', id: 'e1', text: '', code: 'INTERRUPTED', time: sameDay }
  const interruptedTimeline = groupChatTimeline([user, interrupted, failure])
  assert.equal(JSON.stringify(interruptedTimeline.map(block => block.kind)), JSON.stringify(['user', 'assistant', 'error']))

  assert.equal(pendingApprovalReason({ reason: '需要写入文件' }), '需要写入文件')
  assert.equal(pendingApprovalReason({ displayReason: { zh: '显示原因' } }), '显示原因')
  assert.equal(pendingApprovalReason({ displayReason: { en: 'Reason', zh: '原因' } }, 'en-US'), 'Reason')
  const detail = pendingApprovalDetail([
    { type: 'event', event: { type: 'tool/call', data: { callId: 'call-1', arguments: JSON.stringify({ file_path: '/Users/a/周报.md' }) } } },
  ], 'call-1')
  assert.equal(detail, '/Users/a/周报.md')
  assert.equal(pendingApprovalDetail([], 'call-1'), '')
  assert.equal(JSON.stringify(buildQuestionAnswerItems([
    { id: 'multi', question: '多选', multiSelect: true },
    { id: 'single', question: '单选' },
  ], {
    multi: { selected: ['A'], custom: ' extra ' },
    single: { selected: ['A'], custom: 'replace' },
  })), JSON.stringify([
    { id: 'multi', selected: ['A'], custom: 'extra' },
    { id: 'single', selected: [], custom: 'replace' },
  ]))
  assert.equal(decodeLocalPath('/Users/a/My%20Report.md'), '/Users/a/My Report.md')
  assert.equal(decodeLocalPath('/Users/a/100%.md'), '/Users/a/100%.md')
  assert.equal(isLocalFileLinkTarget('/Users/a/周报.md'), true)
  assert.equal(isLocalFileLinkTarget('docs/周报.md'), true)
  assert.equal(isLocalFileLinkTarget('C:\\work\\demo.md'), true)
  assert.equal(isLocalFileLinkTarget('https://example.com/a.md'), false)
  assert.equal(isLocalFileLinkTarget('mailto:a@example.com'), false)
  assert.equal(isLocalFileLinkTarget('#section'), false)
  assert.equal(resolveLocalFilePath('/Users/a/周报.md', '/Users/a'), '/Users/a/周报.md')
  assert.equal(resolveLocalFilePath('docs/report.md', '/Users/a/deepseek'), '/Users/a/deepseek/docs/report.md')
  assert.equal(resolveLocalFilePath('~/deepseek/周报.md', '/cwd', '/Users/a'), '/Users/a/deepseek/周报.md')
  assert.equal(resolveLocalFilePath('~/x.md', '/cwd'), '~/x.md')
  assert.equal(resolveLocalFilePath('/a/b.md#L24', '/cwd'), '/a/b.md')
  assert.equal(resolveLocalFilePath('./report.md', 'C:\\work'), 'C:\\work\\report.md')
  assert.equal(resolveLocalFilePath('report.md', undefined), 'report.md')
  assert.equal(isBlockedOpenPath('/tmp/run.command'), true)
  assert.equal(isBlockedOpenPath('/Applications/Calculator.app'), true)
  assert.equal(isBlockedOpenPath('/Applications/Calculator.app/Contents/MacOS/Calculator'), true)
  assert.equal(isBlockedOpenPath('/Users/a/周报.md'), false)
  assert.equal(isBlockedOpenPath('/Users/a/Makefile'), false)
})

test('local paths in inline code and plain text become clickable file chips', () => {
  const createElement = (type, props, ...children) => ({ type, props: props || {}, children })
  const { plugin } = loadClient({ createElement })
  const opened = []
  const text = '已写好并核对：`/tmp/work-assistant-approval-test.txt` 里就一行。另见 /tmp/work-assistant-approval-test.txt。'
  const tree = plugin.__test.renderMarkdown(text, path => opened.push(path))
  const buttons = []
  const codes = []
  const visit = (node) => {
    if (!node) return
    if (Array.isArray(node)) { node.forEach(visit); return }
    if (typeof node !== 'object') return
    if (node.type === 'button' && typeof node.props?.className === 'string'
      && node.props.className.includes('wa-md-file')) buttons.push(node)
    if (node.type === 'code') codes.push(node)
    ;(node.children || []).forEach(visit)
  }
  visit(tree)
  assert.equal(buttons.length, 2)
  buttons.forEach(button => {
    assert.equal(button.props.type, 'button')
    assert.equal(button.props.title, '/tmp/work-assistant-approval-test.txt')
    button.props.onClick()
  })
  assert.deepEqual(opened, ['/tmp/work-assistant-approval-test.txt', '/tmp/work-assistant-approval-test.txt'])
  assert.equal(codes.length, 0)

  const withoutHandler = plugin.__test.renderMarkdown('`/tmp/a.txt`', undefined)
  const noButtonCodes = []
  const visitAsCode = (node) => {
    if (!node) return
    if (Array.isArray(node)) { node.forEach(visitAsCode); return }
    if (typeof node !== 'object') return
    assert.notEqual(node.type, 'button')
    if (node.type === 'code') noButtonCodes.push(node)
    ;(node.children || []).forEach(visitAsCode)
  }
  visitAsCode(withoutHandler)
  assert.equal(noButtonCodes.length, 1)

  const commandTree = plugin.__test.renderMarkdown('`/status` 是命令，不是文件。', () => {})
  let foundButton = false
  const findButton = (node) => {
    if (!node) return
    if (Array.isArray(node)) { node.forEach(findButton); return }
    if (typeof node !== 'object') return
    if (node.type === 'button') foundButton = true
    ;(node.children || []).forEach(findButton)
  }
  findButton(commandTree)
  assert.equal(foundButton, false)
  assert.equal(plugin.__test.isPathLikeOpenTarget('/tmp/work-assistant-approval-test.txt'), true)
  assert.equal(plugin.__test.isPathLikeOpenTarget('https://example.com/a.txt'), false)
  assert.equal(plugin.__test.isPathLikeOpenTarget('src/app.js'), false)
})
