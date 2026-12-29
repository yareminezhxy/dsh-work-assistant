import { organize, organizeActions, parseTags } from '../memory/memory.js'
import { registerProject } from '../workspace/projects.js'
import { binding, configure, catalog, changeSpace } from '../workspace/spaces.js'
import { createSync } from '../sync/sync.js'
import { AssistantInputError, MEMORY_CATEGORIES, CAPTURE_MODES } from './store.js'
import { findTaskExperience } from '../memory/experience.js'

export const REMINDER_MARKER = '[工作助理提醒] '

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function limitReminder(task) {
  return {
    id: String(task.id),
    title: typeof task.title === 'string' ? task.title : '',
    prompt: typeof task.prompt === 'string' ? task.prompt : '',
    kind: typeof task.kind === 'string' ? task.kind : 'at',
    status: typeof task.status === 'string' ? task.status : 'active',
    scheduledAt: typeof task.scheduledAt === 'string' ? task.scheduledAt : '',
    ...(typeof task.timeZone === 'string' ? { timeZone: task.timeZone } : {}),
    ...(typeof task.time === 'string' ? { time: task.time } : {}),
    ...(Array.isArray(task.weekdays) ? { weekdays: task.weekdays } : {}),
  }
}

function validTimeZone(value) {
  if (typeof value !== 'string' || value.trim().length === 0 || value.length > 80) return false
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: value }).format(0)
    return true
  } catch {
    return false
  }
}

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  if (year < 2000 || year > 2200 || month < 1 || month > 12 || day < 1 || day > 31) return false
  const parsed = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(parsed.getTime())
    && parsed.getUTCFullYear() === year
    && parsed.getUTCMonth() === month - 1
    && parsed.getUTCDate() === day
}

function scheduleFailure(error, fallback) {
  if (error instanceof AssistantInputError) return error
  const code = String(error?.code ?? '')
  const message = String(error?.message ?? '')
  if (/not_future/i.test(code) || /not_future|future/i.test(message)) {
    return new AssistantInputError('提醒时间需要晚于现在，请调整时间。')
  }
  if (code.includes('input-invalid') || code.includes('invalid')) {
    return new AssistantInputError(`提醒没有创建：${message || '时间或重复规则无效'}`)
  }
  return new AssistantInputError(fallback)
}

export function createAssistantService(options) {
  const { store } = options
  const getSchedule = options.getSchedule ?? (() => undefined)
  const now = options.now ?? (() => Date.now())
  const log = options.log
  let queueTail = Promise.resolve()

  /** Serialize complete read-modify-persist transactions so a rollback cannot race another write. */
  function serialized(task) {
    const run = queueTail.then(task)
    queueTail = run.then(() => undefined, () => undefined)
    return run
  }

  const sync = createSync({ store, now, serialized, repository: options.repository, probe: options.probe, vault: options.vault, readHead: options.readHead })

  async function readReminders() {
    const schedule = getSchedule()
    if (!schedule || typeof schedule.catalog !== 'function') {
      return { available: false, total: 0, items: [] }
    }
    try {
      const catalog = await schedule.catalog()
      if (!Array.isArray(catalog)) return { available: false, total: 0, items: [] }
      const active = catalog
        .filter(task => task && task.status === 'active'
          && typeof task.prompt === 'string' && task.prompt.startsWith(REMINDER_MARKER))
        .toSorted((left, right) => {
          const a = Date.parse(left.scheduledAt ?? '')
          const b = Date.parse(right.scheduledAt ?? '')
          if (!Number.isFinite(a)) return 1
          if (!Number.isFinite(b)) return -1
          return a - b
        })
      return {
        available: true,
        total: active.length,
        items: active.slice(0, 20).map(limitReminder),
      }
    } catch (error) {
      if (log && typeof log.warn === 'function') {
        log.warn('[work-assistant] failed to read schedule catalog', error)
      }
      return { available: false, total: 0, items: [] }
    }
  }

  async function computeState() {
    const reminders = await readReminders()
    const snapshot = store.getSnapshot()
    delete snapshot.remote.recentEvents
    delete snapshot.remote.pendingSeq
    delete snapshot.remote.ownerId
    const state = {
      ...snapshot,
      catalog: catalog(snapshot),
      memoryLimits: Object.fromEntries(MEMORY_CATEGORIES.map(c=>[c, {...store.limitsFor(c)}])),
      sync: sync.status(),
      summary: store.summary(now()),
      reminders,
      serverTime: new Date(now()).toISOString(),
    }
    if (store.loadWarning) state.notice = store.loadWarning
    return state
  }

  function getState() {
    return serialized(computeState)
  }

  async function persistOrThrow(before) {
    try {
      await store.persist()
    } catch {
      store.restore(before)
      throw new AssistantInputError('保存失败，请检查数据目录权限或磁盘空间后重试。', 'persist_failed')
    }
  }

  async function createReminder(input) {
    if (!isRecord(input)) throw new AssistantInputError('提醒格式无效。')
    const schedule = getSchedule()
    if (!schedule || typeof schedule.create !== 'function') {
      throw new AssistantInputError('当前 profile 未启用自动化任务服务，暂时不能创建提醒。')
    }
    if (typeof input.title !== 'string' || input.title.trim().length === 0) {
      throw new AssistantInputError('请填写提醒标题。')
    }
    const title = input.title.trim()
    if (title.length > 120) throw new AssistantInputError('提醒标题不能超过 120 个字符。')
    if (typeof input.time !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(input.time)) {
      throw new AssistantInputError('请填写有效的提醒时间（时:分）。')
    }
    const timeZone = typeof input.timeZone === 'string' ? input.timeZone.trim() : ''
    if (!validTimeZone(timeZone)) throw new AssistantInputError('时区无效，无法创建提醒。')
    if (input.repeat !== undefined && input.repeat !== 'once' && input.repeat !== 'daily') {
      throw new AssistantInputError('当前页面只支持“仅一次”或“每天”的提醒。')
    }
    const repeat = input.repeat === 'daily' ? 'daily' : 'once'
    if (repeat === 'once' && !validDate(input.date)) throw new AssistantInputError('请选择有效的提醒日期。')
    const note = typeof input.note === 'string' ? input.note.trim() : ''
    if (note.length > 500) throw new AssistantInputError('提醒备注不能超过 500 个字符。')
    const prompt = note.length > 0
      ? `${REMINDER_MARKER}请提醒我：${title}。备注：${note}。提醒后简短确认即可。`
      : `${REMINDER_MARKER}请提醒我：${title}。提醒后简短确认即可。`
    const clockTime = `${input.time}:00`
    const timing = repeat === 'daily'
      ? { kind: 'daily', daily: { time: clockTime, time_zone: timeZone } }
      : { kind: 'at', at: { date: input.date, time: clockTime, time_zone: timeZone } }
    try {
      const created = await schedule.create({
        title,
        prompt,
        timing,
        target: { kind: 'new_once' },
      })
      return created
    } catch (error) {
      throw scheduleFailure(error, '提醒创建失败，请检查时间设置后重试。')
    }
  }

  async function deleteReminder(id) {
    if (typeof id !== 'string' || id.length === 0) throw new AssistantInputError('缺少提醒 ID。')
    const schedule = getSchedule()
    if (!schedule || typeof schedule.edit !== 'function') {
      throw new AssistantInputError('当前 profile 未启用自动化任务服务。')
    }
    let result
    try {
      result = await schedule.edit({ id, action: 'delete' })
    } catch (error) {
      throw scheduleFailure(error, '删除提醒失败，请稍后重试。')
    }
    if (result && result.deleted === false) throw new AssistantInputError('提醒不存在或已被删除。', 'not_found')
    if (result && result.code === 'schedule_not_found') throw new AssistantInputError('提醒不存在或已被删除。', 'not_found')
    if (result && result.code === 'schedule_conflict') throw new AssistantInputError('提醒刚刚被更新，请刷新后再试。')
    return result
  }

  async function setReminderActive(id, active) {
    if (typeof id !== 'string' || id.length === 0) throw new AssistantInputError('缺少提醒 ID。')
    if (typeof active !== 'boolean') throw new AssistantInputError('提醒状态无效。')
    const schedule = getSchedule()
    if (!schedule || typeof schedule.edit !== 'function') {
      throw new AssistantInputError('当前 profile 未启用自动化任务服务。')
    }
    try {
      const result = await schedule.edit({ id, action: 'update', patch: { active } })
      if (result && result.code === 'schedule_not_found') {
        throw new AssistantInputError('提醒不存在或已被删除。', 'not_found')
      }
      if (result && result.code === 'schedule_conflict') {
        throw new AssistantInputError('提醒刚刚被更新，请刷新后再试。')
      }
      return result
    } catch (error) {
      throw scheduleFailure(error, active ? '恢复提醒失败，请稍后重试。' : '暂停提醒失败，请稍后重试。')
    }
  }

  async function applyAction(action, payload = {}) {
    if (typeof action !== 'string' || action.length === 0) throw new AssistantInputError('缺少操作名称。')
    if (!isRecord(payload)) throw new AssistantInputError('请求格式无效。')
    const before = store.getSnapshot()
    let dirty = false
    let outcome

    if (organizeActions.includes(action)) {
      try { outcome = organize(store, action, payload) }
      catch (error) { store.restore(before); throw error }
      dirty = true
    } else switch (action) {
      case 'capture-mode':
        if (!CAPTURE_MODES.includes(payload.mode)) throw new AssistantInputError('记忆记录方式无效。')
        store.state.captureMode = payload.mode
        dirty = true
        break
      case 'edit-space':
      case 'unbind-space':
        changeSpace(store.state,payload,action==='edit-space'?'edit':'remove')
        dirty = true
        break
      case 'bind-space':
        sync.beforeIsolation()
        configure(store.state, payload)
        dirty = true
        break
      case 'review-library':
        if (!store.state.spaces || payload.confirm !== true) throw new AssistantInputError('请先核对共享库。')
        store.state.reviewed = true
        dirty = true
        break
      case 'update-profile':
        outcome = store.updateProfile(payload)
        dirty = true
        break
      case 'add-memory':
        outcome = store.remember(payload)
        dirty = true
        break
      case 'propose-memory':
        outcome = store.proposeMemory(payload)
        dirty = true
        break
      case 'store-task-experience': {
        const rawId = payload.taskId
        const taskId = typeof rawId === 'number' && Number.isSafeInteger(rawId) && rawId > 0
          ? rawId
          : typeof rawId === 'string' && /^[1-9]\d*$/.test(rawId.trim()) ? Number(rawId.trim()) : NaN
        if (!Number.isSafeInteger(taskId) || taskId <= 0) throw new AssistantInputError('缺少有效的任务编号。')
        if (findTaskExperience(store, taskId)) {
          throw new AssistantInputError('该任务已提炼过经验，请到记忆页确认或忽略已有候选。')
        }
        outcome = store.proposeMemory({
          scope: 'long',
          category: 'experience',
          content: payload.content,
          reason: `来自任务 #${taskId} 的经验草稿`,
          confidence: 'medium',
        })
        if (outcome.duplicate) {
          throw new AssistantInputError('已有一条内容相同的记忆，不能重复保存。')
        }
        store.state.notes[outcome.memory.id] = {
          method: '任务经验',
          local: true,
          taskId,
          sourceTaskId: taskId,
          tags: [],
        }
        dirty = true
        break
      }
      case 'update-memory': {
        const { id, ...patch } = payload
        outcome = store.updateMemory(id, patch)
        dirty = true
        break
      }
      case 'delete-memory':
        outcome = store.deleteMemory(payload.id)
        dirty = true
        break
      case 'confirm-memory':
        outcome = store.confirmMemory(payload.id)
        dirty = true
        break
      case 'promote-memory':
        outcome = store.promoteMemory(payload.id)
        dirty = true
        break
      case 'purge-expired':
        outcome = store.purgeExpired()
        dirty = true
        break
      case 'add-goal':
        outcome = store.addGoal(payload)
        dirty = true
        break
      case 'update-goal': {
        const { id, ...patch } = payload
        outcome = store.updateGoal(id, patch)
        dirty = true
        break
      }
      case 'check-in-goal':
        outcome = store.checkInGoal(payload.id, {
          note: payload.note,
          minutes: payload.minutes,
          progress: payload.progress,
        })
        dirty = true
        break
      case 'delete-goal':
        outcome = store.deleteGoal(payload.id)
        dirty = true
        break
      case 'register-project':
        outcome = registerProject(store.state, payload)
        dirty = true
        break
      case 'resolve-project':
        if (!store.state.spaces) throw new AssistantInputError('尚未配置工作空间。')
        outcome = binding(store.state, payload.cwd)
        break
      case 'add-conversation':
        if (store.state.spaces && payload.cwd) {
          const project = binding(store.state, payload.cwd)
          if (typeof payload.id !== 'string' || payload.id !== payload.id.trim() || store.hasConversation(payload.id) || payload.id === store.state.remote.sessionId) throw new AssistantInputError('请创建新会话。')
          outcome = store.addConversation(payload)
          store.state.conversations.at(-1).project = project
          if (!store.state.libraries.some(p => p.key === project.key)) store.state.libraries.push(project)
        } else outcome = store.addConversation(payload)
        dirty = true
        break
      case 'update-conversation': {
        const { id, ...patch } = payload
        outcome = store.updateConversation(id, patch)
        dirty = true
        break
      }
      case 'remove-conversation':
        outcome = store.removeConversation(payload.id)
        dirty = true
        break
      case 'create-reminder':
        outcome = await createReminder(payload)
        break
      case 'delete-reminder':
        outcome = await deleteReminder(payload.id)
        break
      case 'set-reminder-active':
        outcome = await setReminderActive(payload.id, payload.active)
        break
      default:
        throw new AssistantInputError('不支持的工作助理操作。')
    }

    if (action === 'add-memory' || action === 'propose-memory') {
      if (!outcome.duplicate) store.state.notes[outcome.memory.id] = {
        tags: typeof payload.tags === 'string' ? parseTags(payload.tags) : [],
        method: payload.captureChannel ? (payload.captureChannel === 'feishu' ? '飞书自动记录' : '对话自动记录') : action === 'propose-memory' ? '助理提议' : payload.viaTool ? '对话记录' : '手动添加',
        session: typeof payload.session === 'string' ? payload.session.slice(0,160) : undefined,
        reason: outcome.memory.reason || (payload.captureChannel ? payload.reason : undefined),
        local: Boolean(payload.local || payload.viaTool),
      }
    }
    if (action === 'delete-memory' || action === 'purge-expired') {
      for (const m of before.memories) if (!store.state.memories.some(row=>row.id === m.id)) delete store.state.notes[m.id]
    }
    if (action === 'update-memory' && typeof payload.tags === 'string') {
      const note = store.state.notes[payload.id] ||= {}
      note.tags = parseTags(payload.tags)
    }
    if (action === 'update-memory' && payload.viaTool) {
      const note = store.state.notes[payload.id] ||= {}
      note.local = true
    }
    if (dirty) await persistOrThrow(before)
    return {
      state: await computeState(),
      outcome: outcome === undefined ? null : outcome,
    }
  }

  /** Run one validated action and return both its resulting state and mutation detail. */
  function act(action, payload = {}) {
    // Network I/O must not block chat, reminders or the approval bridge.
    if (typeof action === 'string' && action.startsWith('sync-')) {
      if (['sync-preview','sync-confirm'].includes(action) && store.state.spaces && !store.state.reviewed) throw new AssistantInputError('请先在工作空间中核对旧记忆、人格及目标。')
      return sync.act(action, payload).then(async outcome => ({ state: await getState(), outcome }))
    }
    return serialized(() => applyAction(action, payload))
  }

  /** Compatibility face for callers that only need the resulting public state. */
  async function dispatch(action, payload = {}) {
    return (await act(action, payload)).state
  }

  return {
    getState,
    startSyncWatch: sync.start,
    dispatch,
    act,
  }
}
