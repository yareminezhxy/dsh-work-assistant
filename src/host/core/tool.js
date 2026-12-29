import { rank } from '../memory/memory.js'
import { AssistantInputError, CONFIDENCE_LEVELS, GOAL_CATEGORIES, GOAL_STATUSES, MEMORY_CATEGORIES, MEMORY_SCOPES, PROFILE_PRESETS } from './store.js'

const ACTIONS = [
  'state', 'search_memory',
  'update_profile',
  'remember',
  'propose_memory',
  'update_memory',
  'forget_memory',
  'promote_memory',
  'add_goal',
  'update_goal',
  'check_in_goal',
  'delete_goal',
]

const PROFILE_FIELDS = ['assistantName', 'userName', 'role', 'tone', 'replyStyle', 'principles']

const PARAMETERS = {
  type: 'object',
  additionalProperties: false,
  required: ['action'],
  properties: {
    action: {
      type: 'string',
      enum: ACTIONS,
      description: '要执行的操作。state 和 search_memory 只读；其余操作会修改本机的工作助理数据。',
    },
    query: { type: 'string', description: 'search_memory 检索已生效的记忆，传入项目名、关键词或标签。' },
    id: { type: 'string', description: '记忆或成长目标的 id（forget_memory、promote_memory、update_memory、update_goal、check_in_goal、delete_goal 使用）。' },
    scope: { type: 'string', enum: MEMORY_SCOPES, description: '记忆类型：long 长期偏好/习惯；short 当前项目/阶段安排。' },
    category: { type: 'string', enum: [...new Set([...MEMORY_CATEGORIES, ...GOAL_CATEGORIES])], description: '记忆分类：preference/habit/background/goal/other；成长目标分类：tech/ai/workplace/thinking/other。' },
    content: { type: 'string', description: '一条独立、简洁、可复核的记忆事实，最多 280 字。不要包含密钥、密码等敏感信息。' },
    importance: { type: 'integer', description: '记忆重要度 1–5；省略时为 3。' },
    expiresAt: { type: 'string', description: '短期记忆的可选 ISO 到期时间，必须晚于现在；长期记忆会忽略此字段。' },
    reason: { type: 'string', description: 'propose_memory 的候选理由，便于用户确认。' },
    confidence: { type: 'string', enum: CONFIDENCE_LEVELS, description: 'propose_memory 的置信度，默认 medium。' },
    title: { type: 'string', description: '成长目标标题，2–80 字。' },
    target: { type: 'string', description: '成长目标的可验证描述，2–300 字。' },
    why: { type: 'string', description: '为什么要提升这项能力（可选，最多 300 字）。' },
    progress: { type: 'integer', description: '进度 0–100。' },
    status: { type: 'string', enum: GOAL_STATUSES, description: '成长目标状态：active/paused/completed。' },
    note: { type: 'string', description: '本次打卡/复盘的简短笔记，最多 300 字。' },
    minutes: { type: 'integer', description: '本次投入的分钟数，1–1440。' },
    assistantName: { type: 'string', description: '助理名称，1–40 字。' },
    userName: { type: 'string', description: '希望助理如何称呼用户，可为空，最多 40 字。' },
    role: { type: 'string', description: '助理的角色定位，1–160 字。' },
    tone: { type: 'string', description: '助理的对话语气，1–160 字。' },
    replyStyle: { type: 'string', description: '助理的回复风格，1–200 字。' },
    principles: { type: 'string', description: '助理的行事原则，1–800 字。' },
    preset: { type: 'string', enum: PROFILE_PRESETS, description: '人格预设 id；手动修改时用 custom。' },
  },
}

const OUTPUT_SCHEMA = {
  type: 'object',
  additionalProperties: true,
  required: ['ok', 'action', 'message'],
  properties: {
    ok: { type: 'boolean' },
    action: { type: 'string' },
    message: { type: 'string' },
    state: { type: 'object', additionalProperties: true },
  },
}

const DESCRIPTION = [
  '管理用户的长期工作助理：读取人格设定、长期/短期记忆、成长目标与近期提醒；',
  '在用户明确确认后记住/更新/忘记记忆，把不确定的候选放进待确认箱；',
  '更新人格设定、创建或更新成长目标并记录打卡。',
  '日常的信息搜索、日程、会议、文档、代码和统计请使用各自的专用工具/技能，不要用本工具代替。',
  '不要保存密码、token、密钥、证件号等敏感信息；不要在用户未确认时把推测当作已确认的记忆。',
].join('')

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function optionalString(args, key, max) {
  const value = args[key]
  if (value === undefined) return undefined
  if (typeof value !== 'string') throw new AssistantInputError(`${key} 必须是文字。`)
  if (value.length > max) throw new AssistantInputError(`${key} 不能超过 ${max} 个字符。`)
  return value
}

function requiredString(args, key, max) {
  const value = optionalString(args, key, max)
  if (value === undefined || value.trim().length === 0) throw new AssistantInputError(`缺少 ${key}。`)
  return value
}

function optionalInteger(args, key, min, max) {
  const value = args[key]
  if (value === undefined) return undefined
  if (typeof value !== 'number' || !Number.isInteger(value) || value < min || value > max) {
    throw new AssistantInputError(`${key} 必须是 ${min}–${max} 之间的整数。`)
  }
  return value
}

function optionalEnum(args, key, allowed) {
  const value = args[key]
  if (value === undefined) return undefined
  if (typeof value !== 'string' || !allowed.includes(value)) throw new AssistantInputError(`${key} 无效。`)
  return value
}

function pickProfileFields(args) {
  const patch = {}
  for (const field of PROFILE_FIELDS) {
    const value = optionalString(args, field, field === 'principles' ? 800 : 300)
    if (value !== undefined) patch[field] = value
  }
  const preset = optionalEnum(args, 'preset', PROFILE_PRESETS)
  if (preset !== undefined) patch.preset = preset
  return patch
}

function pickMemoryFields(args) {
  const payload = {}
  for (const key of ['scope', 'category', 'content', 'importance', 'expiresAt', 'reason', 'confidence']) {
    if (args[key] !== undefined) payload[key] = args[key]
  }
  return payload
}

function pickGoalFields(args) {
  const payload = {}
  for (const key of ['title', 'category', 'target', 'why', 'progress']) {
    if (args[key] !== undefined) payload[key] = args[key]
  }
  return payload
}

function compactState(state, receipt) {
  return {
    now: state.serverTime,
    profile: state.profile,
    memories: state.memories.filter(m => m.status === 'active' &&
      (!m.expiresAt || Date.parse(m.expiresAt) > Date.parse(state.serverTime))).concat(receipt ? [receipt] : []),
    goals: state.goals,
    summary: state.summary,
    reminders: {
      available: state.reminders.available,
      total: state.reminders.total,
      items: state.reminders.items.slice(0, 10).map(item => ({
        id: item.id,
        title: item.title,
        kind: item.kind,
        status: item.status,
        scheduledAt: item.scheduledAt,
      })),
    },
  }
}

/**
 * Model-facing management tool. All mutations go through the same service as
 * the Web UI so validation, persistence, and observable state stay consistent.
 */
export function createWorkAssistantTool(service, isSessionAllowed) {
  return {
    name: 'work_assistant',
    description: DESCRIPTION,
    parameters: PARAMETERS,
    output: {
      schema: OUTPUT_SCHEMA,
      render(_args, value) {
        const statePart = value.state === undefined ? '' : `\n\n${JSON.stringify(value.state)}`
        return [{ type: 'text', text: `${value.message}${statePart}` }]
      },
    },
    timeoutMs: 15_000,
    isConcurrencySafe: () => false,
    async execute(rawArgs, exec) {
      const args = isRecord(rawArgs) ? rawArgs : {}
      const action = typeof args.action === 'string' ? args.action : ''
      const hasAgent = Boolean(exec && exec.agent)
      const sessionId = hasAgent && typeof exec.agent.id === 'string' ? exec.agent.id : undefined
      if (typeof isSessionAllowed === 'function' && hasAgent
        && (sessionId === undefined || !isSessionAllowed(sessionId))) {
        return {
          ok: false,
          action,
          message: 'work_assistant 工具只在工作助理专属会话中可用；当前工作区会话没有启用工作助理的人格与记忆。',
        }
      }
      try {
        if (!ACTIONS.includes(action)) throw new AssistantInputError('不支持的 work_assistant 操作。')
        let message = ''
        let receipt
        let next
        switch (action) {
          case 'search_memory': {
            const query = requiredString(args, 'query', 200)
            next = await service.getState()
            const available = compactState(next).memories
            const matches = rank(available, next.notes, query, true).slice(0, 8)
            return { ok: true, action, message: '匹配到 ' + matches.length + ' 条生效记忆。', state: { memories: matches } }
          }
          case 'state':
            next = await service.getState()
            message = '已读取工作助理的当前人格、记忆与成长目标。'
            break
          case 'update_profile': {
            const patch = pickProfileFields(args)
            next = await service.dispatch('update-profile', patch)
            message = '已更新工作助理的人格设定。'
            break
          }
          case 'remember': {
            const payload = pickMemoryFields(args)
            const scope = optionalEnum(args, 'scope', MEMORY_SCOPES)
            const category = optionalEnum(args, 'category', MEMORY_CATEGORIES)
            const content = requiredString(args, 'content', 280)
            const importance = optionalInteger(args, 'importance', 1, 5)
            if (scope === undefined) throw new AssistantInputError('remember 需要 scope（long 或 short）。')
            if (category === undefined) throw new AssistantInputError('remember 需要 category。')
            const result = await service.act('add-memory', {
              ...payload, viaTool: true, session: sessionId,
              scope,
              category,
              content,
              ...(importance === undefined ? {} : { importance }),
              ...(args.expiresAt === undefined ? {} : { expiresAt: optionalString(args, 'expiresAt', 80) }),
            })
            next = result.state
            if (result.outcome && result.outcome.duplicate) {
              message = result.outcome.memory && result.outcome.memory.status === 'pending'
                ? '已存在内容相同的待确认候选，未自动生效；请用户到“工作助理 → 记忆”确认或忽略。'
                : '已存在内容相同的生效记忆，未重复添加。'
            } else {
              message = `已记住这条${scope === 'long' ? '长期' : '短期'}记忆。`
            }
            break
          }
          case 'propose_memory': {
            const payload = pickMemoryFields(args)
            const scope = optionalEnum(args, 'scope', MEMORY_SCOPES)
            const category = optionalEnum(args, 'category', MEMORY_CATEGORIES)
            const content = requiredString(args, 'content', 280)
            const importance = optionalInteger(args, 'importance', 1, 5)
            if (scope === undefined) throw new AssistantInputError('propose_memory 需要 scope（long 或 short）。')
            if (category === undefined) throw new AssistantInputError('propose_memory 需要 category。')
            const result = await service.act('propose-memory', {
              ...payload, viaTool: true, session: sessionId,
              scope,
              category,
              content,
              ...(importance === undefined ? {} : { importance }),
              ...(args.reason === undefined ? {} : { reason: optionalString(args, 'reason', 300) }),
              ...(args.confidence === undefined ? {} : { confidence: optionalEnum(args, 'confidence', CONFIDENCE_LEVELS) }),
              ...(args.expiresAt === undefined ? {} : { expiresAt: optionalString(args, 'expiresAt', 80) }),
            })
            next = result.state
            if (result.outcome?.memory?.status === 'pending') receipt = { id: result.outcome.memory.id, status: 'pending' }
            if (result.outcome && result.outcome.duplicate) {
              message = result.outcome.memory && result.outcome.memory.status === 'active'
                ? '已有相同内容的生效记忆，无需重复提议。'
                : '已存在内容相同的待确认候选，未重复添加。'
            } else {
              message = '已把这条候选放入待确认箱；它尚未生效。请告诉用户可在“工作助理 → 记忆”确认或忽略。'
            }
            break
          }
          case 'update_memory': {
            const id = requiredString(args, 'id', 120)
            const patch = {}
            if (args.scope !== undefined) patch.scope = optionalEnum(args, 'scope', MEMORY_SCOPES)
            if (args.category !== undefined) patch.category = optionalEnum(args, 'category', MEMORY_CATEGORIES)
            if (args.content !== undefined) patch.content = optionalString(args, 'content', 280)
            if (args.importance !== undefined) patch.importance = optionalInteger(args, 'importance', 1, 5)
            if (args.expiresAt !== undefined) patch.expiresAt = args.expiresAt === '' ? null : optionalString(args, 'expiresAt', 80)
            next = await service.dispatch('update-memory', { id, ...patch, viaTool: true })
            message = '已更新这条记忆。'
            break
          }
          case 'forget_memory':
            next = await service.dispatch('delete-memory', { id: requiredString(args, 'id', 120) })
            message = '已删除这条记忆。'
            break
          case 'promote_memory':
            next = await service.dispatch('promote-memory', { id: requiredString(args, 'id', 120) })
            message = '已把这条短期记忆转为长期记忆。'
            break
          case 'add_goal': {
            const payload = pickGoalFields(args)
            const title = requiredString(args, 'title', 80)
            const target = requiredString(args, 'target', 300)
            const category = optionalEnum(args, 'category', GOAL_CATEGORIES) ?? 'other'
            const why = optionalString(args, 'why', 300)
            const progress = optionalInteger(args, 'progress', 0, 100)
            next = await service.dispatch('add-goal', {
              ...payload,
              title,
              target,
              category,
              ...(why === undefined ? {} : { why }),
              ...(progress === undefined ? {} : { progress }),
            })
            message = '已添加成长目标。'
            break
          }
          case 'update_goal': {
            const id = requiredString(args, 'id', 120)
            const patch = pickGoalFields(args)
            if (args.category !== undefined) patch.category = optionalEnum(args, 'category', GOAL_CATEGORIES)
            const status = optionalEnum(args, 'status', GOAL_STATUSES)
            if (status !== undefined) patch.status = status
            if (args.why !== undefined) patch.why = optionalString(args, 'why', 300)
            next = await service.dispatch('update-goal', { id, ...patch })
            message = '已更新成长目标。'
            break
          }
          case 'check_in_goal': {
            const id = requiredString(args, 'id', 120)
            const payload = {
              id,
              ...(args.note === undefined ? {} : { note: optionalString(args, 'note', 300) }),
              ...(args.progress === undefined ? {} : { progress: optionalInteger(args, 'progress', 0, 100) }),
              ...(args.minutes === undefined ? {} : { minutes: optionalInteger(args, 'minutes', 1, 1440) }),
            }
            next = await service.dispatch('check-in-goal', payload)
            message = '已记录本次成长打卡。'
            break
          }
          case 'delete_goal':
            next = await service.dispatch('delete-goal', { id: requiredString(args, 'id', 120) })
            message = '已删除成长目标。'
            break
          default:
            throw new AssistantInputError('不支持的 work_assistant 操作。')
        }
        return {
          ok: true,
          action,
          message,
          state: compactState(next, receipt),
        }
      } catch (error) {
        if (error instanceof AssistantInputError) {
          return { ok: false, action, message: error.message }
        }
        throw error
      }
    },
  }
}
