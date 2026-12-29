const CACHE_TTL_MS = 10 * 60 * 1000
const SESSION_LIMIT = 5
const BATCH_LIMIT = 5

const MESSAGES = Object.freeze({
  usageProjects: '参数无效。用法：/projects',
  usageRun: '参数无效。用法：/run 别名 任务',
  usageBatch: '参数无效。用法：/batch 后换行填写「别名 任务」，最多 5 条。',
  usageSessions: '参数无效。用法：/sessions 别名',
  usageContinue: '参数无效。用法：/continue 别名 序号 任务',
  notFound: '项目不存在或当前绑定无权访问。',
  historyDenied: '该项目未授权查看历史会话。',
  resumeDenied: '该项目未授权继续会话。',
  workspaceInvalid: '项目工作区校验失败，请检查项目配置后重试。',
  listFailed: '读取会话列表失败，请稍后重试。',
  expired: '会话序号已失效，请先发送 /sessions 别名 查看最新会话。',
  submitFailed: '任务提交失败，请稍后重试。',
  unexpected: '操作失败，请稍后重试。',
})

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function oneLine(value, max = 80) {
  if (typeof value !== 'string') return ''
  const text = value.replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, ' ').replace(/\s+/g, ' ').trim()
  return text.length > max ? `${text.slice(0, Math.max(0, max - 1))}…` : text
}

function sessionTitle(item) {
  return oneLine(item.projections?.values?.title, 80) || '未命名会话'
}

function timeValue(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string') {
    const parsed = Date.parse(value)
    return Number.isFinite(parsed) ? parsed : 0
  }
  return 0
}

function projectSnapshot(project) {
  const sorted = {}
  for (const key of Object.keys(project).sort()) sorted[key] = project[key]
  try {
    return JSON.stringify(sorted)
  } catch {
    return JSON.stringify([
      project.alias, project.workspaceId, project.environmentId,
      project.workspace, project.bindingId, project.history, project.resume,
    ])
  }
}

function parseRun(rest) {
  const body = rest.trim()
  if (!body) return null
  const match = /^(\S+)(?:\s+([\s\S]+))?$/.exec(body)
  if (!match || !match[2]) return null
  const text = match[2].trim()
  if (!text) return null
  return { alias: match[1], text }
}

function parseBatch(rest) {
  const head = /^[ \t]*\n([\s\S]*)$/.exec(rest)
  if (!head || !head[1]) return null
  const lines = head[1].split('\n')
  if (lines.length === 0 || lines.length > BATCH_LIMIT) return null
  const entries = []
  for (const rawLine of lines) {
    const line = rawLine.trim()
    if (!line) return null
    const match = /^(\S+)[ \t]+([\s\S]+)$/.exec(line)
    if (!match) return null
    const text = match[2].trim()
    if (!text) return null
    entries.push({ alias: match[1], text })
  }
  return entries
}

function parseSessions(rest) {
  const body = rest.trim()
  if (!body || /\s/.test(body)) return null
  return body
}

function parseContinue(rest) {
  const body = rest.trim()
  if (!body) return null
  const match = /^(\S+)\s+(\S+)\s+([\s\S]+)$/.exec(body)
  if (!match) return null
  const ordinal = match[2]
  if (!/^#?[1-9]\d*$/.test(ordinal)) return null
  const number = Number(ordinal.replace(/^#/, ''))
  if (!Number.isSafeInteger(number) || number < 1 || number > SESSION_LIMIT) return null
  const text = match[3].trim()
  if (!text) return null
  return { alias: match[1], number, text }
}

const PROJECT_ACTION_RE = /^(?:修复|修改|修正|优化|重构|检查|排查|构建|编译|打包|测试|部署|发布|上线|回滚|调试|分析|实现|开发|编写|新增|添加|删除|移除|更新|升级|迁移|接入|对接|梳理|整理|清理|审查|评审|确认|查看|处理|解决|生成|补充|完善|调整|定位|验证|复现|执行|运行|review|fix|check|build|test|deploy|debug|refactor|update|add|remove|run|verify|audit|migrate|修|改|写|加|跑)/i
const PROJECT_ALIAS_TOKEN_RE = /^[A-Za-z0-9_\-\u4e00-\u9fff]{1,24}$/
const PROJECT_NON_ALIAS_PREFIXES = new Set([
  '注意', '提示', '说明', '备注', '问题', '时间', '日期', '地点', '地址', '链接', '网址',
  '示例', '例如', '比如', '总结', '结论', '计划', '安排', '目标', '需求', '背景', '方案',
  '步骤', '结果', '原因', '待办', '提醒', '题目', '答案', '方法', '建议', '警告', '标题',
  '内容', '消息', '回复', '参考', '补充', '重点', '风险', '影响', '现象', '期望', '实际',
  '操作', '命令', '日志', '代码', '文件', '配置', '版本', '环境', 'PS', 'NOTE', 'TODO',
  'FIXME',
])
const PROJECT_MIXED_MARKER_RE = /(?:^|[\s，,。;；、])[A-Za-z\u4e00-\u9fff][A-Za-z0-9_\-\u4e00-\u9fff]{0,23}[:：](?!\/\/)/
const PROJECT_URL_RE = /^(?:[A-Za-z][A-Za-z0-9+.-]*:\/\/|www\.)/i
const PROJECT_TIME_RE = /^(?:(?:[上下中早晚]午?|明天|今天|昨天|周[一二三四五六日天])\s*)?\d{1,2}:\d{2}|^(?:(?:[上下中早晚]午?|明天|今天|昨天|周[一二三四五六日天])\s*)?\d{1,2}：\d{2}/
const PROJECT_CODE_RE = /^(?:```|~~~|\/\/|\/\*|#include\b|(?:const|let|var|function|class|import|export|return|def|if|else|for|while|switch|case|try|catch|async|await|public|private|static|SELECT|INSERT|UPDATE|DELETE|CREATE|ALTER|DROP)\b|[{[(<])/

function projectAliases(value) {
  if (!Array.isArray(value)) return []
  const seen = new Set()
  const list = []
  for (const item of value) {
    if (typeof item !== 'string' || item.length === 0 || seen.has(item)) continue
    seen.add(item)
    list.push(item)
  }
  return list.sort((left, right) => right.length - left.length)
}

function stripProjectHelpPrefix(text) {
  return text.replace(/^(?:帮我|帮忙|给我)\s*/, '').trim()
}

function projectLineResult(status, alias, task) {
  return { status, alias, task }
}

function parseProjectColonLine(line, aliasSet) {
  const index = line.search(/[:：]/)
  if (index <= 0) return null
  const rawPrefix = line.slice(0, index)
  const prefix = rawPrefix.trim()
  if (!prefix || /\s/.test(prefix)) return null
  const target = line.slice(index + 1).trim()
  if (aliasSet.has(prefix)) {
    if (!target || PROJECT_MIXED_MARKER_RE.test(target)) return projectLineResult('invalid')
    return projectLineResult('ok', prefix, target)
  }
  if (line[index]===':' && !PROJECT_ACTION_RE.test(target)) return null
  if (!PROJECT_ALIAS_TOKEN_RE.test(prefix)
    || PROJECT_NON_ALIAS_PREFIXES.has(prefix)
    || /^\d+$/.test(prefix)) {
    return null
  }
  return projectLineResult('invalid')
}

function parseProjectBracketLine(line, aliasSet) {
  const match = /^项目\s*【\s*([^【】]+?)\s*】\s*([\s\S]*)$/.exec(line)
  if (!match) return null
  const alias = match[1]
  const task = match[2].trim()
  if (!aliasSet.has(alias) || !task || PROJECT_MIXED_MARKER_RE.test(task)) {
    return projectLineResult('invalid')
  }
  return projectLineResult('ok', alias, task)
}

function parseProjectHelpLine(line, aliases, aliasSet) {
  const match = /^(?:请\s*)?帮我(?:在)?\s*/.exec(line)
  if (!match) return null
  const rest = line.slice(match[0].length)
  for (const alias of aliases) {
    let tail = null
    for (const suffix of ['项目中', '项目里', '项目']) {
      if (rest.startsWith(alias + suffix)) {
        tail = rest.slice(alias.length + suffix.length)
        break
      }
    }
    if (tail === null) continue
    if (!aliasSet.has(alias)) return projectLineResult('none')
    const task = stripProjectHelpPrefix(tail.trim())
    if (!task) return projectLineResult('invalid')
    if (!PROJECT_ACTION_RE.test(task)) return projectLineResult('none')
    if (PROJECT_MIXED_MARKER_RE.test(task)) return projectLineResult('invalid')
    return projectLineResult('ok', alias, task)
  }
  return null
}

function parseProjectLetLine(line, aliases) {
  const match = /^(?:请\s*)?让\s*/.exec(line)
  if (!match) return null
  const rest = line.slice(match[0].length)
  const alias = aliases.find(item => rest.startsWith(item))
  if (!alias) return /^.{1,24}(?:检查|修复|构建|部署|修改|执行|重构|测试)/.test(rest) ? projectLineResult('invalid') : null
  const task = stripProjectHelpPrefix(rest.slice(alias.length).trim())
  if (!task) return projectLineResult('invalid')
  if (!PROJECT_ACTION_RE.test(task)) return projectLineResult('none')
  if (PROJECT_MIXED_MARKER_RE.test(task)) return projectLineResult('invalid')
  return projectLineResult('ok', alias, task)
}

function parseProjectLine(line, aliases, aliasSet) {
  if (line.startsWith('/')) return projectLineResult('none')
  if (PROJECT_URL_RE.test(line) || PROJECT_TIME_RE.test(line)) {
    return projectLineResult('none')
  }
  const bracket = parseProjectBracketLine(line, aliasSet)
  if (bracket) return bracket
  const colon = parseProjectColonLine(line, aliasSet)
  if (colon) return colon
  if (PROJECT_CODE_RE.test(line)) return projectLineResult('none')
  const help = parseProjectHelpLine(line, aliases, aliasSet)
  if (help) return help
  if (/^(?:请\s*)?帮我在\S{1,24}项目[里中]/.test(line)) return projectLineResult('invalid')
  const letLine = parseProjectLetLine(line, aliases)
  if (letLine) return letLine
  return projectLineResult('none')
}

export function parseProjectMessage(text, aliases) {
  if (typeof text !== 'string') return null
  const normalized = text.replace(/\r\n?/g, '\n').trim()
  if (!normalized || normalized.startsWith('/')) return null
  const aliasList = projectAliases(aliases)
  const aliasSet = new Set(aliasList)
  const lines = normalized.split('\n').map(line => line.trim()).filter(line => line.length > 0)
  if (lines.length === 0) return null
  const results = lines.map(line => parseProjectLine(line, aliasList, aliasSet))
  if (results.some(result => result.status === 'invalid')) return ''
  const entries = results.filter(result => result.status === 'ok')
  if (entries.length === 0) return null
  if (entries.length !== results.length) return ''
  if (entries.length > BATCH_LIMIT) return ''
  if (entries.length === 1) return `/run ${entries[0].alias} ${entries[0].task}`
  return `/batch\n${entries.map(entry => `${entry.alias} ${entry.task}`).join('\n')}`
}

function addIds(target, value, allowMissing) {
  if (value === undefined || value === null) {
    if (allowMissing) return
    throw new Error('invalid id list')
  }
  if (!(Array.isArray(value) || value instanceof Set)) throw new Error('invalid id list')
  for (const id of value) {
    if (typeof id === 'string' && id.length > 0) target.add(id)
  }
}

function workspaceSessionIds(workspace) {
  if (!isRecord(workspace)) throw new Error('invalid workspace')
  const ids = new Set()
  addIds(ids, workspace.sessionIds, false)
  return ids
}

function validProject(project) {
  return isRecord(project)
    && typeof project.alias === 'string' && project.alias.trim().length > 0
    && typeof project.workspaceId === 'string' && project.workspaceId.trim().length > 0
    && typeof project.environmentId === 'string' && project.environmentId.trim().length > 0
    && typeof project.workspace === 'string' && project.workspace.length > 0
    && typeof project.bindingId === 'string' && project.bindingId.length > 0
}

export class ProjectCommands {
  constructor(host) {
    this.host = host
    this.cache = new Map()
  }

  now() {
    let value
    try {
      value = typeof this.host?.now === 'function' ? this.host.now() : Date.now()
    } catch {
      value = Date.now()
    }
    return typeof value === 'number' && Number.isFinite(value) ? value : Date.now()
  }

  allowed(origin) {
    try {
      return isRecord(origin)
        && typeof origin.bindingId === 'string' && origin.bindingId.length > 0
        && typeof origin.chatId === 'string' && origin.chatId.length > 0
        && typeof this.host?.isBound === 'function'
        && Boolean(this.host.isBound(origin.bindingId))
    } catch {
      return false
    }
  }

  projectsFor(origin) {
    try {
      const projects = this.host?.store?.state?.remote?.projects
      if (!Array.isArray(projects)) return []
      return projects.filter(project => isRecord(project)
        && typeof project.alias === 'string' && project.alias.trim().length > 0
        && project.bindingId === origin.bindingId)
    } catch {
      return []
    }
  }

  findProject(alias, origin) {
    try {
      const projects = this.host?.store?.state?.remote?.projects
      if (!Array.isArray(projects)) return undefined
      return projects.find(project => validProject(project)
        && project.alias === alias
        && project.bindingId === origin.bindingId)
    } catch {
      return undefined
    }
  }

  async resolveProject(project) {
    const resolved = await this.host.resolveWorkspaceBinding(project.workspaceId, project.workspace)
    if (!isRecord(resolved)
      || typeof resolved.environmentId !== 'string'
      || resolved.environmentId !== project.environmentId
      || typeof resolved.realPath !== 'string'
      || resolved.realPath !== project.workspace) {
      throw new Error('project binding mismatch')
    }
    if (isRecord(resolved.workspace) && resolved.workspace.id !== undefined
      && resolved.workspace.id !== project.workspaceId) {
      throw new Error('workspace mismatch')
    }
    return resolved
  }

  async archivedIds(resolved) {
    if (typeof this.host.getWorkspaceRegistry !== 'function') throw new Error('registry unavailable')
    const registry = await this.host.getWorkspaceRegistry()
    if (!isRecord(registry)) throw new Error('registry unavailable')
    const ids = new Set()
    addIds(ids, registry.archivedSessionIds, false)
    addIds(ids, resolved.workspace?.archivedSessionIds, true)
    return ids
  }

  async collectSessions(resolved) {
    const memberIds = workspaceSessionIds(resolved.workspace)
    const controller = this.host.getSessionController()
    if (!controller || typeof controller.list !== 'function') throw new Error('controller unavailable')
    const result = await controller.list({}, AbortSignal.timeout(5000))
    if (!isRecord(result) || !Array.isArray(result.items)) throw new Error('invalid session list')
    const archived = await this.archivedIds(resolved)
    const rows = []
    result.items.forEach((item, index) => {
      if (!isRecord(item)) return
      const sessionId = item.sessionId
      if (typeof sessionId !== 'string' || sessionId.length === 0) return
      if (item.cwd !== resolved.realPath) return
      if (!memberIds.has(sessionId) || archived.has(sessionId)) return
      rows.push({
        sessionId,
        title: sessionTitle(item),
        running: item.running === true,
        updatedAt: timeValue(item.updatedAt),
        index,
      })
    })
    rows.sort((left, right) => right.updatedAt - left.updatedAt || left.index - right.index)
    const seen = new Set()
    const sessions = []
    for (const row of rows) {
      if (seen.has(row.sessionId)) continue
      seen.add(row.sessionId)
      sessions.push({ sessionId: row.sessionId, title: row.title, running: row.running })
    }
    return sessions
  }

  cacheKey(origin, project) {
    return `${origin.bindingId}\u0000${projectSnapshot(project)}`
  }

  storeCache(origin, project, sessions) {
    const now = this.now()
    for (const [key, entry] of this.cache) {
      if (now - entry.createdAt >= CACHE_TTL_MS) this.cache.delete(key)
    }
    this.cache.set(this.cacheKey(origin, project), { createdAt: now, sessions })
  }

  async reply(origin, text, keyHint) {
    if (!this.allowed(origin)) return false
    const suffix = typeof origin.messageId === 'string' && origin.messageId.length > 0
      ? origin.messageId : 'cmd'
    try {
      return (await this.host.safeSend(origin.chatId, text, `${keyHint}-${suffix}`)) !== false
    } catch {
      return false
    }
  }

  async handle(text, origin) {
    if (typeof text !== 'string') return false
    const normalized = text.replace(/\r\n?/g, '\n').trim()
    if (!normalized.startsWith('/')) return false
    const match = /^\/(projects|run|batch|sessions|continue)(?=$|\s)/i.exec(normalized)
    if (!match) return false
    const command = match[1].toLowerCase()
    if (!this.allowed(origin)) return true
    const rest = normalized.slice(match[0].length)
    try {
      switch (command) {
        case 'projects':
          return await this.handleProjects(rest, origin)
        case 'run':
          return await this.handleRun(rest, origin)
        case 'batch':
          return await this.handleBatch(rest, origin)
        case 'sessions':
          return await this.handleSessions(rest, origin)
        case 'continue':
          return await this.handleContinue(rest, origin)
        default:
          return false
      }
    } catch {
      await this.reply(origin, MESSAGES.unexpected, 'project-error')
      return true
    }
  }

  async handleProjects(rest, origin) {
    if (rest.trim().length > 0) {
      await this.reply(origin, MESSAGES.usageProjects, 'projects-usage')
      return true
    }
    const projects = this.projectsFor(origin)
    const lines = projects.map(project => oneLine(project.alias, 80)).filter(Boolean)
    await this.reply(origin, lines.length > 0 ? lines.join('\n') : '暂无可用项目。', 'projects')
    return true
  }

  async handleRun(rest, origin) {
    const parsed = parseRun(rest)
    if (!parsed) {
      await this.reply(origin, MESSAGES.usageRun, 'run-usage')
      return true
    }
    const project = this.findProject(parsed.alias, origin)
    if (!project) {
      await this.reply(origin, MESSAGES.notFound, 'run-not-found')
      return true
    }
    try {
      await this.resolveProject(project)
    } catch {
      await this.reply(origin, MESSAGES.workspaceInvalid, 'run-workspace')
      return true
    }
    if (!this.allowed(origin)) return true
    try {
      await this.host.enqueueProjects(origin, [{ project, text: parsed.text }])
    } catch (error) {
      await this.reply(origin, error?.code === 'desktop_hold' ? '此项目已由桌面接管，请在电脑端恢复远程调度。' : MESSAGES.submitFailed, 'run-failed')
    }
    return true
  }

  async handleBatch(rest, origin) {
    const entries = parseBatch(rest)
    if (!entries) {
      await this.reply(origin, MESSAGES.usageBatch, 'batch-usage')
      return true
    }
    const jobs = []
    for (const entry of entries) {
      const project = this.findProject(entry.alias, origin)
      if (!project) {
        await this.reply(origin, MESSAGES.notFound, 'batch-not-found')
        return true
      }
      try {
        await this.resolveProject(project)
      } catch {
        await this.reply(origin, MESSAGES.workspaceInvalid, 'batch-workspace')
        return true
      }
      if (!this.allowed(origin)) return true
      jobs.push({ project, text: entry.text })
    }
    if (!this.allowed(origin)) return true
    try {
      await this.host.enqueueProjects(origin, jobs)
    } catch (error) {
      await this.reply(origin, error?.code === 'desktop_hold' ? '此项目已由桌面接管，请在电脑端恢复远程调度。' : MESSAGES.submitFailed, 'batch-failed')
    }
    return true
  }

  async handleSessions(rest, origin) {
    const alias = parseSessions(rest)
    if (!alias) {
      await this.reply(origin, MESSAGES.usageSessions, 'sessions-usage')
      return true
    }
    const project = this.findProject(alias, origin)
    if (!project) {
      await this.reply(origin, MESSAGES.notFound, 'sessions-not-found')
      return true
    }
    if (this.host.projects?.isDesktop?.(project.workspace)) {
      await this.reply(origin,'此项目已由桌面接管。','desktop')
      return true
    }
    if (project.history !== true) {
      await this.reply(origin, MESSAGES.historyDenied, 'sessions-denied')
      return true
    }
    let resolved
    try {
      resolved = await this.resolveProject(project)
    } catch {
      await this.reply(origin, MESSAGES.workspaceInvalid, 'sessions-workspace')
      return true
    }
    if (!this.allowed(origin)) return true
    let sessions
    try {
      sessions = await this.collectSessions(resolved)
    } catch {
      await this.reply(origin, MESSAGES.listFailed, 'sessions-failed')
      return true
    }
    if (!this.allowed(origin)) return true
    const current = this.findProject(alias,origin)
    if (this.host.projects?.isDesktop?.(project.workspace) || !current?.history || this.cacheKey(origin,current) !== this.cacheKey(origin,project)) return true
    const latest = sessions.filter(row=>row.sessionId !== this.host.store.state.remote.sessionId && !this.host.store.state.remote.segments?.includes(row.sessionId) && !this.host.store.hasConversation?.(row.sessionId)).slice(0, SESSION_LIMIT)
    const text = latest.length > 0
      ? latest.map((session, index) =>
        `${index + 1}. ${session.title}${session.running ? '（执行中）' : ''}`).join('\n')
      : '暂无可用会话。'
    this.cache.delete(this.cacheKey(origin,project))
    if (await this.reply(origin, text, 'sessions')) this.storeCache(origin,project,latest)
    return true
  }

  async handleContinue(rest, origin) {
    const parsed = parseContinue(rest)
    if (!parsed) {
      await this.reply(origin, MESSAGES.usageContinue, 'continue-usage')
      return true
    }
    const project = this.findProject(parsed.alias, origin)
    if (!project) {
      await this.reply(origin, MESSAGES.notFound, 'continue-not-found')
      return true
    }
    if (project.resume !== true) {
      await this.reply(origin, MESSAGES.resumeDenied, 'continue-denied')
      return true
    }
    const key = this.cacheKey(origin, project)
    const entry = this.cache.get(key)
    const now = this.now()
    if (!entry || now - entry.createdAt >= CACHE_TTL_MS) {
      if (entry) this.cache.delete(key)
      await this.reply(origin, MESSAGES.expired, 'continue-expired')
      return true
    }
    const cached = entry.sessions[parsed.number - 1]
    if (!cached) {
      await this.reply(origin, MESSAGES.expired, 'continue-expired')
      return true
    }
    let resolved
    try {
      resolved = await this.resolveProject(project)
    } catch {
      await this.reply(origin, MESSAGES.workspaceInvalid, 'continue-workspace')
      return true
    }
    if (!this.allowed(origin)) return true
    let sessions
    try {
      sessions = await this.collectSessions(resolved)
    } catch {
      await this.reply(origin, MESSAGES.listFailed, 'continue-failed')
      return true
    }
    if (!this.allowed(origin)) return true
    const current = this.findProject(parsed.alias, origin)
    if (!current || this.cacheKey(origin, current) !== key) {
      await this.reply(origin, MESSAGES.expired, 'continue-expired')
      return true
    }
    if (this.cache.get(key)!==entry || this.now() - entry.createdAt >= CACHE_TTL_MS || !sessions.some(session => session.sessionId === cached.sessionId)) {
      this.cache.delete(key)
      await this.reply(origin, MESSAGES.expired, 'continue-expired')
      return true
    }
    try {
      await this.host.enqueueProjects(origin, [{ project, text: parsed.text, sessionId: cached.sessionId }])
    } catch (error) {
      await this.reply(origin, error?.code === 'desktop_hold' ? '此项目已由桌面接管，请在电脑端恢复远程调度。' : MESSAGES.submitFailed, 'continue-submit-failed')
    }
    return true
  }
}
