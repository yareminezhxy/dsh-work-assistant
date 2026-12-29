import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { tmpdir } from 'node:os'
import { Readable } from 'node:stream'
import vm from 'node:vm'
import { extractExperienceDraft } from '../src/host/memory/experience.js'
import { apply } from '../index.js'

test('experience draft prefers one solution/root-cause/conclusion sentence and stays short', async () => {
  const experienceModule = await import('../src/host/memory/experience.js')
  for (const alias of [
    'draftExperience', 'experienceDraft', 'draftTaskExperience', 'extractExperience',
    'pickExperienceDraft', 'previewExperience', 'confirmTaskExperience', 'saveExperience',
    'buildTaskExperienceDraft',
  ]) {
    assert.equal(experienceModule[alias], undefined, `unexpected alias ${alias}`)
  }
  const sample = '先检查了日志和监控。根因是缓存没有及时刷新。解决方案是增加版本号并主动失效缓存。建议后续补充告警。'
  assert.equal(extractExperienceDraft(sample), '解决方案是增加版本号并主动失效缓存。')

  assert.equal(extractExperienceDraft('只记录了背景信息。没有明确关键词的第二句。'), '只记录了背景信息。')
  assert.equal(extractExperienceDraft('## 排查记录\n- 背景：服务变慢。\n- 结论：连接池需要定期回收。\n'),
    '结论：连接池需要定期回收。')
  assert.equal(extractExperienceDraft('First we inspected the logs. Root cause is a stale cache. Next we deploy.'),
    'Root cause is a stale cache.')
  assert.equal(extractExperienceDraft(''), '')
  assert.equal(extractExperienceDraft('任务已经结束，但工作助理没有返回文本结果。'), '')

  const long = `根因是${'很长的说明'.repeat(80)}。`
  const clipped = extractExperienceDraft(long)
  assert.equal(clipped.length, 280)
  assert.ok(clipped.endsWith('…'))
  assert.ok(!clipped.includes(long.slice(0, 281)))
})

test('client dictionaries stay bilingual and rely on the server draft endpoint', () => {
  const source = readFileSync(new URL('../dist/client.js', import.meta.url), 'utf8')
  let spec
  const context = {
    window: { __ModuleLoader__: { load(value) { spec = value } } },
    console, setTimeout, clearTimeout, setInterval, clearInterval,
  }
  vm.runInNewContext(source, context, { filename: 'dist/client.js' })
  const React = {
    createElement: () => ({}), useState: () => [], useEffect() {}, useMemo() {},
    useRef() {}, useCallback() {}, useId: () => '', useSyncExternalStore() {},
  }
  const plugin = spec.factory(id => id === 'react' ? React : {})
  const zh = plugin.__messages.zh
  const en = plugin.__messages.en
  assert.deepEqual(Object.keys(zh).sort(), Object.keys(en).sort())
  for (const key of ['tasks.experience', 'tasks.experienceProject', 'tasks.experienceLocal',
    'tasks.experienceConfirm', 'tasks.experienceSaved', 'memory.sourceTask']) {
    assert.equal(typeof zh[key], 'string', key)
    assert.equal(typeof en[key], 'string', key)
    assert.ok(zh[key].length > 0 && en[key].length > 0, key)
  }
  assert.equal(zh['tasks.experience'], '提炼经验')
  assert.match(en['tasks.experience'], /experience/i)
  assert.equal(zh['tasks.experienceInvalid'], '请输入 2–280 个字符的经验内容。')
  assert.match(en['tasks.experienceInvalid'], /2 and 280/)
  assert.equal(plugin.__test.draftTaskExperience, undefined)
  assert.equal(plugin.__test.experienceDraft, undefined)
  assert.equal(plugin.__test.extractExperienceDraft, undefined)
  assert.doesNotMatch(source, /function draftTaskExperience/)
  assert.match(source, /performAssistantAction\('task-experience-draft'/)
  assert.match(source, /outcome\.draft/)
  assert.match(source, /saved\.libraryKey/)
  assert.match(source, /initialLibrary: memoryFilter === 'pending'/)
  assert.match(source, /const \[filter, setFilter\] = useState\(props\.filter \|\| 'all'\)/)
})

test('task experience preview and confirm use server task history, bound workspace and pending project memory', async t => {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'wa-experience-')))
  const previousHome = process.env.DSH_HOME
  process.env.DSH_HOME = root
  const workspace = join(root, 'work')
  const projectDir = join(workspace, 'alpha')
  const other = join(root, 'other')
  const unbound = join(root, 'unbound')
  for (const dir of [workspace, projectDir, other, unbound]) mkdirSync(dir, { recursive: true })
  const dataDir = join(root, 'data', 'work-assistant')
  const taskDir = join(dataDir, 'remote-tasks')
  mkdirSync(taskDir, { recursive: true })
  const stamp = Date.now()
  const tasks = {
    1: {
      id: 1, status: 'completed', bindingId: 'bind-1', text: '排查慢查询任务',
      workspace: projectDir, createdAt: stamp, updatedAt: stamp, attempts: 1,
      delivery: { chunks: ['排查发现慢查询。根因是索引失效。解决方案是补充复合索引并验证执行计划。'], index: 1, key: 'k1' },
    },
    2: {
      id: 2, status: 'completed', bindingId: 'bind-1', text: '附件 · data.csv',
      workspace: projectDir, createdAt: stamp, updatedAt: stamp, attempts: 1,
      input: { name: 'data.csv', size: 12 }, sourceIds: [9],
      delivery: { chunks: ['#2 已保存 data.csv（1 KB）。请在 15 分钟内发送处理要求。'], index: 1, key: 'k2' },
    },
    3: {
      id: 3, status: 'failed', bindingId: 'bind-1', text: '提交失败的任务',
      workspace: projectDir, createdAt: stamp, updatedAt: stamp, attempts: 1,
      delivery: { chunks: ['半成品'], index: 0, key: 'k3' },
    },
    4: {
      id: 4, status: 'completed', bindingId: 'bind-1', text: '没有文本结果',
      workspace: projectDir, createdAt: stamp, updatedAt: stamp, attempts: 1,
      delivery: { chunks: [''], index: 1, key: 'k4' },
    },
    5: {
      id: 5, status: 'completed', bindingId: 'bind-1', text: '未绑定目录任务',
      workspace: unbound, createdAt: stamp, updatedAt: stamp, attempts: 1,
      delivery: { chunks: ['结论是这里不能保存。'], index: 1, key: 'k5' },
    },
    6: {
      id: 6, status: 'completed', bindingId: 'bind-1', text: '并发保存任务',
      workspace: projectDir, createdAt: stamp, updatedAt: stamp, attempts: 1,
      delivery: { chunks: ['经验是保持写入幂等。'], index: 1, key: 'k6' },
    },
    8: {
      id: 8, status: 'completed', bindingId: 'bind-1', text: '附件回传任务',
      workspace: projectDir, createdAt: stamp, updatedAt: stamp, attempts: 1,
      resource: { messageId: 'om_1', type: 'file', name: 'a.txt' },
      delivery: { chunks: ['结论是附件任务不能提炼。'], index: 1, key: 'k8' },
    },
    9: {
      id: 9, status: 'completed', bindingId: 'bind-1', text: '重复内容任务',
      workspace: projectDir, createdAt: stamp, updatedAt: stamp, attempts: 1,
      delivery: { chunks: ['结论是重复内容不应保存。'], index: 1, key: 'k9' },
    },
  }
  const taskFileText = {}
  for (const [id, row] of Object.entries(tasks)) {
    const text = JSON.stringify(row)
    taskFileText[id] = text
    writeFileSync(join(taskDir, `${id}.json`), text)
  }

  const cleanup = []
  t.after(async () => {
    for (const stop of cleanup.reverse()) await stop()
    if (previousHome === undefined) delete process.env.DSH_HOME
    else process.env.DSH_HOME = previousHome
    rmSync(root, { recursive: true, force: true })
  })
  let http
  apply({
    get: () => undefined,
    effect(register) {
      const stop = register()
      if (typeof stop === 'function') cleanup.push(stop)
    },
    tools: { register() {} },
    systemPrompt: { section() {} },
    webServer: { register(route) { http = route.handler } },
  })
  async function request(action, payload) {
    let status = 200
    let result
    const req = Readable.from([Buffer.from(JSON.stringify({ action, payload }))])
    req.method = 'POST'
    req.headers = { 'content-type': 'application/json' }
    await http(req, {
      writeHead(code) { status = code },
      end(data) { if (data) result = JSON.parse(data) },
    })
    return { status, body: result }
  }
  async function post(action, payload) {
    const response = await request(action, payload)
    assert.equal(response.body.ok, true, response.body.error)
    return response.body
  }
  async function getState() {
    let result
    const req = Readable.from([])
    req.method = 'GET'
    req.headers = {}
    await http(req, { writeHead() {}, end(data) { result = JSON.parse(data) } })
    return result.state
  }

  await post('bind-space', { name: '工作空间', kind: 'company', path: workspace })
  await post('bind-space', { name: '其他空间', kind: 'personal', path: other })
  await post('remote-set-workspace', { workspace: other })
  // The remote session/workspace has moved elsewhere, but task 1 still records alpha.
  let state = await getState()
  assert.equal(state.remote.workspace, other)
  assert.equal(state.conversations.length, 0)

  const preview = await post('task-experience-draft', { id: 1 })
  assert.equal(preview.outcome.draft, '解决方案是补充复合索引并验证执行计划。')
  assert.equal(preview.outcome.limit, 280)
  assert.equal(preview.outcome.local, true)
  assert.equal(preview.outcome.sourceTaskId, 1)
  assert.equal(preview.outcome.project.cwd, projectDir)
  assert.equal(preview.outcome.project.name, '工作空间')
  const key = preview.outcome.project.key
  assert.ok(!state.catalog.some(p => p.key === key))

  // Only the two experience actions are exposed over HTTP; internal store action is blocked.
  for (const [action, payload] of [
    ['task-experience-preview', { id: 1 }],
    ['experience-draft', { id: 1 }],
    ['remote-task-experience-draft', { id: 1 }],
    ['task-experience-confirm', { id: 1, content: '尝试保存经验', confirm: true }],
    ['save-experience', { id: 1, content: '尝试保存经验', confirm: true }],
    ['store-task-experience', { taskId: 1, content: '绕过通用接口保存', confirm: true }],
  ]) {
    const response = await request(action, payload)
    assert.equal(response.body.ok, false, action)
    assert.match(response.body.error, /不支持/, action)
  }

  // Client-supplied directory hints must never redirect the target.
  const withHints = await post('task-experience-draft', {
    id: 1, workspace: other, cwd: other, project: { key: 'f'.repeat(64) }, library: other,
  })
  assert.equal(withHints.outcome.project.cwd, projectDir)
  assert.equal(withHints.outcome.project.key, key)

  for (const [action, payload, pattern] of [
    ['task-experience-draft', { id: 2 }, /附件/],
    ['task-experience-save', { id: 2, content: '尝试保存附件任务', confirm: true }, /附件/],
    ['task-experience-draft', { id: 8 }, /附件/],
    ['task-experience-draft', { id: 3 }, /已完成/],
    ['task-experience-save', { id: 3, content: '尝试保存运行中任务', confirm: true }, /已完成/],
    ['task-experience-draft', { id: 4 }, /文字结果/],
    ['task-experience-draft', { id: 5 }, /绑定/],
    ['task-experience-save', { id: 5, content: '尝试写入未绑定目录', confirm: true }, /绑定/],
    ['task-experience-draft', { id: 999 }, /找不到/],
    ['task-experience-save', { id: 1, content: '缺少确认', confirm: 'true' }, /确认/],
    ['task-experience-save', { id: 1, content: '缺少确认' }, /确认/],
    ['task-experience-save', { id: 1, content: '', confirm: true }, /经验内容/],
    ['task-experience-save', { id: 1, content: '长', confirm: true }, /至少|2/],
    ['task-experience-save', { id: 1, content: '长'.repeat(281), confirm: true }, /280/],
    ['task-experience-save', { id: 1, content: `使用 sk-${'x'.repeat(30)} 连接`, confirm: true }, /密钥|令牌/],
  ]) {
    const response = await request(action, payload)
    assert.equal(response.body.ok, false, `${action} ${JSON.stringify(payload)}`)
    assert.match(response.body.error, pattern)
  }
  state = await getState()
  assert.equal(state.memories.length, 0)
  assert.ok(!state.catalog.some(p => p.cwd === unbound))

  const taskBefore = readFileSync(join(taskDir, '1.json'), 'utf8')
  const saved = await post('task-experience-save', {
    id: 1,
    content: '  根因是索引失效，已补充复合索引。  ',
    confirm: true,
    workspace: other,
    cwd: other,
    libraryKey: 'f'.repeat(64),
  })
  assert.equal(saved.outcome.memory.scope, 'long')
  assert.equal(saved.outcome.memory.status, 'pending')
  assert.equal(saved.outcome.memory.category, 'experience')
  assert.equal(saved.outcome.memory.content, '根因是索引失效，已补充复合索引。')
  assert.equal(saved.outcome.project.cwd, projectDir)
  assert.equal(saved.outcome.local, true)
  assert.equal(saved.outcome.sourceTaskId, 1)
  assert.equal(saved.outcome.duplicate, false)

  state = await getState()
  assert.ok(state.catalog.some(p => p.key === key), 'project library must be visible in catalog')
  assert.ok(state.libraries.some(p => p.key === key))
  assert.equal(state.memories.length, 0, 'experience must not enter the general library')
  assert.equal(state.remote.workspace, other)
  assert.equal(readFileSync(join(taskDir, '1.json'), 'utf8'), taskBefore)

  const listed = await post('project-memory', { id: key, action: 'list' })
  assert.equal(listed.state.memories.length, 1)
  const memory = listed.state.memories[0]
  assert.equal(memory.scope, 'long')
  assert.equal(memory.status, 'pending')
  assert.equal(memory.category, 'experience')
  assert.equal(memory.content, '根因是索引失效，已补充复合索引。')
  const note = listed.state.notes[memory.id]
  assert.equal(note.method, '任务经验')
  assert.equal(note.local, true)
  assert.equal(note.taskId, 1)
  assert.equal(note.sourceTaskId, 1)
  assert.equal(JSON.stringify(memory).includes('taskId'), false)

  const persisted = JSON.parse(readFileSync(join(dataDir, 'projects', key + '.json'), 'utf8'))
  assert.equal(persisted.memories[0].status, 'pending')
  assert.equal(persisted.notes[persisted.memories[0].id].taskId, 1)

  const again = await post('task-experience-draft', { id: 1 })
  assert.equal(again.outcome.alreadySaved, true)

  // Same content as an existing project memory must fail instead of reporting success.
  const duplicateContent = await request('task-experience-save', {
    id: 9,
    content: '根因是索引失效，已补充复合索引。',
    confirm: true,
  })
  assert.equal(duplicateContent.body.ok, false)
  assert.match(duplicateContent.body.error, /相同|重复/)

  const duplicate = await request('task-experience-save', { id: 1, content: '另一个写法', confirm: true })
  assert.equal(duplicate.body.ok, false)
  assert.match(duplicate.body.error, /已提炼/)

  // Concurrent confirmations for the same task must create only one candidate.
  const [left, right] = await Promise.all([
    request('task-experience-save', { id: 6, content: '并发任务经验甲', confirm: true }),
    request('task-experience-save', { id: 6, content: '并发任务经验乙', confirm: true }),
  ])
  const statuses = [left.status, right.status].sort((a, b) => a - b)
  assert.deepEqual(statuses, [200, 400])
  const winner = left.body.ok ? left.body : right.body
  assert.equal(winner.outcome.memory.status, 'pending')
  const loser = left.body.ok ? right.body : left.body
  assert.match(loser.error, /已提炼/)

  const finalList = await post('project-memory', { id: key, action: 'list' })
  assert.equal(finalList.state.memories.filter(m => m.status === 'pending' && m.category === 'experience').length, 2)
  assert.equal(Object.values(finalList.state.notes).filter(n => n.taskId === 6).length, 1)
  assert.equal(Object.values(finalList.state.notes).filter(n => n.taskId === 9).length, 0)
  assert.equal(finalList.state.memories.some(m => m.status === 'active'), false)
})
