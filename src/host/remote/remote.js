import { parseProjectMessage } from '../tasks/project-commands.js'
import { ProjectRunner, conflicts } from '../tasks/project-runner.js'
import { TaskHistory, TASK_LABELS } from '../tasks/tasks.js'
import { existsSync, mkdirSync, realpathSync, statSync } from 'node:fs'
import { randomInt, randomUUID } from 'node:crypto'
import { Continuity } from '../context/continuity.js'
import { AssistantInputError } from '../core/store.js'
import { basename, dirname, isAbsolute, parse } from 'node:path'
import { rmdir } from 'node:fs/promises'
import { stageIncoming, inputPath, createOutput, collectOutputs, sendOutput } from './attachments.js'
import { FeishuCliGateway, attachmentName } from './feishu-cli.js'
import { isPureSmallTalk, buildPromptContext, measurePromptUsage, inspectSessionController } from '../context/context.js'

const BIND_CODE_TTL_MS = 10 * 60 * 1000
const PENDING_BINDING_TTL_MS = 10 * 60 * 1000
const EVENT_TTL_MS = 24 * 60 * 60 * 1000
const PENDING_TTL_MS = 30 * 60 * 1000
const OUT_TEXT_LIMIT = 3500

const HELP_TEXT = [
  '工作助理远程命令：',
  '逐条发送「前端：检查构建」「后端：补测试」即可并行。先在桌面授权并设置并发数。',
  '/projects 项目列表 · /run 别名 任务 · /batch 换行每行 别名 任务',
  '/sessions 别名 · /continue 别名 序号 任务',
  '/status  查看当前状态、是否正在执行和排队数量',
  '/stop    停止当前任务，清空待确认和排队消息',
  '直接发送图片或文件，再发文字说明处理要求。',
  '/use 12,13 汇总数据   指定已接收的附件',
  '/preview 14 1   在聊天中预览文本或图片',
  '/files 14   列出任务成果',
  '/send 14 1   发送第 1 个成果到此私聊',
  '/tasks   查看最近 10 个任务及编号',
  '/result 12   查看指定任务的结果',
  '/retry 12   继续未提交的任务或补发结果，省略编号则重试最近一条',
  '/stop 12    仅停止指定任务，也可用 /stop 批次号',
  '/help    显示本帮助',
  '',
  '直接发普通文字就是给远程助理的指令或追问。',
  '需要确认时按提示回复「允许 A1」或「拒绝 A1」。',
].join('\n')

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function localResourcePath(resource) {
  return resource?.kind === 'dir' ? resource.path : undefined
}

function realDirectoryPath(value) {
  if (typeof value !== 'string' || value.length === 0 || value.length > 1024 || !isAbsolute(value)) {
    return undefined
  }
  let real
  try {
    real = realpathSync(value)
  } catch {
    return undefined
  }
  if (!real || real === parse(real).root) return undefined
  try {
    if (!statSync(real).isDirectory()) return undefined
  } catch {
    return undefined
  }
  return real
}

function sessionIdList(ids) {
  if (Array.isArray(ids) || ids instanceof Set) return [...ids]
  throw new AssistantInputError('无法核实工作区会话列表。')
}

function textFromBlocks(content) {
  if (!Array.isArray(content)) return ''
  return content
    .filter(block => block && block.type === 'text' && typeof block.text === 'string')
    .map(block => block.text)
    .join('')
}

function clampDetail(value) {
  const text = String(value || '').replace(/\s+/g, ' ').trim()
  return text.length > 600 ? `${text.slice(0, 600)}…` : text
}

export function imageCaption(raw) {
  if (!raw || raw.length > 8000) return ''
  let text = raw
  if (raw.trimStart().startsWith('{')) {
    try {
      const post = JSON.parse(raw)
      const rows = (post.zh_cn || post.en_us || post).content
      text = rows.map(row => row.map(part => {
        if (part.tag === 'img' && /^img_[\w-]+$/.test(part.image_key)) return '![](' + part.image_key + ')'
        if (part.tag === 'text' && typeof part.text === 'string') return part.text
        throw new Error()
      }).join('')).join('\n')
    } catch { return '' }
  }
  const images = /!\[[^\]\n]*\]\(img_[\w-]+\)/g
  if (text.match(images)?.length !== 1) return ''
  const caption = text.replace(images, '').trim()
  return caption.startsWith('/') || /<file\b|<img\b|!\[/.test(caption) ? '' : caption
}

export function normalizeFeishuEvent(raw) {
  if (!isRecord(raw)) return null
  const messageType = typeof raw.message_type === 'string' ? raw.message_type : ''
  const chatType = typeof raw.chat_type === 'string' ? raw.chat_type : ''
  const senderType = typeof raw.sender_type === 'string' ? raw.sender_type : ''
  if (!['text', 'image', 'file', 'post'].includes(messageType) || chatType !== 'p2p' || senderType !== 'user') return null
  if (messageType !== 'text' && (typeof raw.message_id !== 'string' || !/^om_[\w-]+$/.test(raw.message_id))) return null
  return {
    eventId: typeof raw.event_id === 'string' ? raw.event_id : '',
    messageId: typeof raw.message_id === 'string' ? raw.message_id : '',
    chatId: typeof raw.chat_id === 'string' ? raw.chat_id : '',
    chatType,
    senderId: typeof raw.sender_id === 'string' ? raw.sender_id : '',
    senderType,
    messageType,
    text: typeof raw.content === 'string' ? raw.content : '',
  }
}

export function splitRemoteText(text, limit = OUT_TEXT_LIMIT) {
  const value = String(text ?? '')
  if (value.length <= limit) return value.length > 0 ? [value] : []
  const chunks = []
  let rest = value
  while (rest.length > limit) {
    let cut = rest.lastIndexOf('\n', limit)
    if (cut < Math.floor(limit / 2)) cut = limit
    chunks.push(rest.slice(0, cut))
    rest = rest.slice(cut).replace(/^\n+/, '')
  }
  if (rest.length > 0) chunks.push(rest)
  return chunks
}

export function extractAssistantText(record) {
  if (!record || record.type !== 'event' || record.event?.type !== 'assistant/message') return ''
  const content = record.event.data?.message?.content
  return textFromBlocks(content).trim()
}

export function toolDetailFromEvents(records, callId) {
  if (!callId) return ''
  for (const record of records || []) {
    const event = record?.type === 'event' ? record.event : record
    if (!event || event.type !== 'tool/call') continue
    const data = event.data || {}
    if (data.callId !== callId) continue
    let detail = String(data.arguments || '')
    try {
      const args = JSON.parse(detail || '{}')
      detail = (args && (args.file_path || args.path || args.command || args.pattern)) || detail
    } catch {}
    return clampDetail(detail)
  }
  return ''
}

/**
 * Owns the single remote-assistant conversation, its durable binding/state,
 * the Feishu channel process, and the bridge between IM approvals and the
 * browser's native pending-interaction objects.
 */
export class RemoteAssistantService {
  constructor(options = {}) {
    this.store = options.store
    this.capture = options.capture
    this.getSessionController = options.getSessionController ?? (() => undefined)
    this.getWorkspaceRegistry = options.getWorkspaceRegistry ?? (() => undefined)
    this.log = options.log ?? console
    this.now = options.now ?? Date.now
    this.newId = options.newId ?? (prefix => `${prefix}_${randomUUID().slice(0, 8)}`)
    this.instanceNonce = randomUUID().replace(/-/g, '').slice(0, 8)
    this.gatewayFactory = options.gatewayFactory
      ?? (hooks => new FeishuCliGateway({ ...hooks, command: options.command, log: this.log }))
    this.phase = this.store.state.remote.enabled ? 'connecting' : 'disabled'
    this.channelError = ''
    this.lastError = ''
    this.gateway = undefined
    this.starting = false
    this.restartTimer = undefined
    this.restartAttempt = 0
    this.stopping = false
    this.queue = []
    this.turn = undefined
    this.draining = false
    this.bindCode = undefined
    this.pendingBinding = undefined
    this.pending = new Map()
    this.transfers = new Map()
    this.tasks = new TaskHistory(this.store, this.now)
    this.continuity = new Continuity(this)
    this.projects = new ProjectRunner(this)
  }

  enqueueProjects(origin,jobs) {
    return this.projects.enqueue(origin,jobs)
  }

  canReadTask(row) {
    return !row.project || this.projects.allowed(row.project,row.bindingId)
  }

  isBound(id) {
    const remote = this.store.state.remote
    return remote.enabled && !this.stopping && remote.bindings.some(b => b.id === id && b.enabled)
  }

  expirePending() {
    for (const [id, item] of this.pending) {
      if (this.now() - item.createdAt >= PENDING_TTL_MS || !this.isBound(item.bindingId)
        || (item.sessionId !== this.store.state.remote.sessionId && !this.projects.bySession(item.sessionId))) this.pending.delete(id)
    }
  }

  clearTasks(bindingId, preserveOwner = false) {
    this.projects.cancel(bindingId)
    const matches = item => !bindingId || item.bindingId === bindingId
    this.queue = this.queue.filter(item => !matches(item))
    if (this.turn && matches(this.turn.item)) this.cancelActiveTurn()
    for (const [id, item] of this.pending) {
      if (matches(item)) this.pending.delete(id)
    }
    for (const transfer of this.transfers.values()) {
      if (matches(transfer)) transfer.controller.abort()
    }
    this.tasks.interrupt(bindingId, preserveOwner)
    // A stale desktop card must not re-register against a different binding.
    if (!preserveOwner && (!bindingId || this.store.state.remote.ownerId === bindingId)) {
      this.store.state.remote.ownerId = null
    }
  }

  snapshot() {
    this.expirePending()
    const remote = this.store.state.remote
    const now = this.now()
    const bindCode = this.bindCode && this.bindCode.expiresAt > now ? this.bindCode : undefined
    const pendingBinding = this.pendingBinding && this.pendingBinding.expiresAt > now
      ? this.pendingBinding : undefined
    return {
      phase: this.phase,
      enabled: remote.enabled,
      platform: 'feishu',
      workspace: remote.workspace,
      workspaceId: remote.workspaceId,
      environmentId: remote.environmentId,
      sessionId: remote.sessionId,
      pendingSession: remote.pendingSession ? { ...remote.pendingSession } : null,
      channelError: this.channelError,
      lastError: this.lastError,
      bindCode: bindCode ? { code: bindCode.code, expiresAt: new Date(bindCode.expiresAt).toISOString() } : null,
      pendingBinding: pendingBinding ? {
        platform: 'feishu',
        userId: pendingBinding.userId,
        chatId: pendingBinding.chatId,
        expiresAt: new Date(pendingBinding.expiresAt).toISOString(),
      } : null,
      active: Boolean(this.turn || this.projects.active.size),
      projectSessions: this.projects.running.filter(t=>this.projects.bySession(t.sessionId)).map(t=>t.sessionId),
      queueLength: this.queue.length + this.projects.queue.length,
      taskWarning: this.tasks.warning,
      taskCount: this.projects.count + this.queue.length + (this.turn && !this.turn.cancelled ? 1 : 0),
      pending: [...this.pending.values()].slice(-50).map(item => ({
        id: item.id,
        sessionId: item.sessionId,
        code: item.code,
        kind: item.kind,
        key: item.key,
        callId: item.callId,
        state: item.consumedAt ? 'consumed' : item.dismissedAt ? 'dismissed' : item.answer ? 'answered' : 'waiting',
        answer: item.answer,
        answers: item.answers,
      })),
      bindings: remote.bindings.map(binding => ({ ...binding })),
    }
  }

  async persistOrThrow() {
    try {
      await this.store.persist()
    } catch {
      throw new AssistantInputError('保存远程助理设置失败，请检查数据目录权限或磁盘空间后重试。', 'persist_failed')
    }
  }

  persistQuietly() {
    this.store.persist().catch(error => {
      this.log.warn?.('[work-assistant] remote state persist failed', error)
      this.lastError = '保存远程助理状态失败。'
    })
  }

  async start() {
    if (!this.store.state.remote.enabled) {
      this.phase = 'disabled'
      return
    }
    if (this.gateway || this.starting) return
    this.starting = true
    this.stopping = false
    let gateway
    gateway = this.gatewayFactory({
      onEvent: raw => { void this.handleEvent(raw) },
      onStatus: status => {
        if (this.gateway !== gateway) return
        if (status?.phase === 'online') {
          this.phase = 'online'
          this.channelError = ''
          this.restartAttempt = 0
        } else if (status?.phase === 'error') {
          this.phase = 'error'
          this.channelError = typeof status.error === 'string' ? status.error : '飞书通道异常'
          if (this.gateway === gateway) this.gateway = undefined
          gateway.stop().catch(() => {})
          this.scheduleRestart()
        }
      },
    })
    this.gateway = gateway
    this.phase = 'connecting'
    this.channelError = ''
    try {
      await gateway.start()
      if (this.gateway === gateway) {
        this.phase = 'online'
        this.channelError = ''
        this.restartAttempt = 0
      }
    } catch (error) {
      if (this.gateway === gateway) {
        this.gateway = undefined
        this.phase = 'error'
        this.channelError = error?.message || '飞书通道启动失败'
        gateway.stop().catch(() => {})
        this.scheduleRestart()
      }
    } finally {
      this.starting = false
    }
  }

  scheduleRestart() {
    if (this.stopping || !this.store.state.remote.enabled) return
    if (this.restartTimer) return
    const delay = Math.min(30_000, 2_000 * (2 ** Math.min(4, this.restartAttempt++)))
    this.restartTimer = setTimeout(() => {
      this.restartTimer = undefined
      if (!this.stopping && this.store.state.remote.enabled) void this.start()
    }, delay)
    this.restartTimer.unref?.()
  }

  async stop() {
    this.stopping = true
    clearTimeout(this.restartTimer)
    this.restartTimer = undefined
    this.clearTasks(undefined, true)
    this.bindCode = this.pendingBinding = undefined
    const gateway = this.gateway
    this.gateway = undefined
    this.phase = 'disabled'
    if (gateway) await gateway.stop().catch(() => {})
  }

  async act(action, payload = {}) {
    if (typeof action !== 'string') throw new AssistantInputError('缺少操作名称。')
    if (action.startsWith('remote-context-')) return this.continuity.act(action,payload)
    switch (action) {
      case 'remote-generate-bind-code': {
        this.bindCode = {
          code: String(randomInt(0, 1_000_000)).padStart(6, '0'),
          expiresAt: this.now() + BIND_CODE_TTL_MS,
        }
        this.pendingBinding = undefined
        return { bindCode: { ...this.bindCode, expiresAt: new Date(this.bindCode.expiresAt).toISOString() } }
      }
      case 'remote-cancel-bind-code':
        this.bindCode = undefined
        this.pendingBinding = undefined
        return null
      case 'remote-confirm-binding': {
        const candidate = this.pendingBinding
        if (!candidate || candidate.expiresAt <= this.now()) {
          this.pendingBinding = undefined
          throw new AssistantInputError('绑定请求已过期，请重新生成绑定码。', 'not_found')
        }
        const binding = this.store.addRemoteBinding({
          userId: candidate.userId,
          chatId: candidate.chatId,
        })
        this.pendingBinding = undefined
        this.bindCode = undefined
        await this.persistOrThrow()
        await this.safeSend(binding.chatId,
          '绑定成功。你现在可以在这里给电脑上的工作助理发消息，回复 /help 查看命令。',
          `bind-ok-${binding.id}`)
        return binding
      }
      case 'remote-reject-binding': {
        const candidate = this.pendingBinding
        this.pendingBinding = undefined
        if (candidate) await this.safeSend(candidate.chatId, '电脑端拒绝了这次绑定；如需使用，请重新生成绑定码。', 'bind-reject')
        return null
      }
      case 'remote-remove-binding': {
        if (typeof payload.id !== 'string') throw new AssistantInputError('缺少绑定 ID。')
        const removed = this.store.removeRemoteBinding(payload.id)
        this.clearTasks(removed.id)
        await this.persistOrThrow()
        await this.safeSend(removed.chatId, '远程助理绑定已解除。此聊天不再能控制电脑上的工作助理。', `unbind-${removed.id}`)
        return removed
      }
      case 'remote-set-enabled': {
        if (typeof payload.enabled !== 'boolean') throw new AssistantInputError('远程助理开关无效。')
        if (payload.enabled && !this.store.state.remote.workspaceId) this.ensureWorkspaceDirectory()
        this.store.updateRemote({ enabled: payload.enabled })
        if (!payload.enabled) this.clearTasks()
        await this.persistOrThrow()
        if (payload.enabled) {
          void this.start()
        } else {
          await this.stop()
        }
        return { enabled: payload.enabled }
      }
      case 'remote-project-desktop': return this.projects.setDesktop(payload.workspaceId,payload.paused)
      case 'remote-set-projects': return this.projects.configure(payload)
      case 'remote-set-workspace': {
        if (typeof payload.workspace !== 'string') throw new AssistantInputError('工作目录无效。')
        this.assertWorkspaceChangeAllowed()
        let workspaceId = ''
        if (payload.workspaceId !== undefined && payload.workspaceId !== null) {
          if (typeof payload.workspaceId !== 'string') throw new AssistantInputError('工作区 ID 无效。')
          workspaceId = payload.workspaceId.trim()
          if (workspaceId.length > 200) throw new AssistantInputError('工作区 ID 无效。')
        }
        if (workspaceId.length > 0) {
          const binding = await this.resolveWorkspaceBinding(workspaceId, payload.workspace)
          if (payload.environmentId !== undefined && payload.environmentId !== binding.environmentId) {
            throw new AssistantInputError('工作区环境已变化，请重新选择。')
          }
          this.assertWorkspaceChangeAllowed()
          const before = this.store.getSnapshot()
          const hadSession = Boolean(this.store.state.remote.sessionId)
          let remote
          try {
            remote = this.store.updateRemote({
              workspace: binding.realPath,
              workspaceId,
              environmentId: binding.environmentId,
              pendingSession: null,
              ...(hadSession ? { sessionId: '' } : {}),
            })
          } catch (error) {
            this.store.restore(before)
            throw error
          }
          this.clearTasks()
          this.store.state.remote.ownerId = undefined
          try {
            await this.persistOrThrow()
          } catch (error) {
            this.store.restore(before)
            throw error
          }
          return {
            workspace: remote.workspace,
            workspaceId: remote.workspaceId,
            environmentId: remote.environmentId,
            newSession: hadSession,
          }
        }
        const before = this.store.getSnapshot()
        const hadSession = Boolean(this.store.state.remote.sessionId)
        let remote
        try {
          remote = this.store.updateRemote({
            workspace: payload.workspace,
            workspaceId: '',
            environmentId: '',
            pendingSession: null,
            ...(hadSession ? { sessionId: '' } : {}),
          })
        } catch (error) {
          this.store.restore(before)
          throw error
        }
        try {
          mkdirSync(remote.workspace, { recursive: true })
        } catch (error) {
          this.store.restore(before)
          throw new AssistantInputError(`无法创建远程助理工作目录：${error?.message || String(error)}`)
        }
        this.clearTasks()
        this.store.state.remote.ownerId = undefined
        try {
          await this.persistOrThrow()
        } catch (error) {
          this.store.restore(before)
          throw error
        }
        return { workspace: remote.workspace, newSession: hadSession }
      }
      case 'remote-task-send': {
        const row = this.tasks.rows.get(payload.id)
        if (!row || payload.confirm !== true) throw new AssistantInputError('请确认回传任务成果。')
        await this.sendTaskFile(row, payload.number)
        return { sent: true }
      }
      case 'remote-task-list':
        return this.tasks.recent().map(row => ({
          ...this.tasks.summary(row),
          ...(row.project && row.status==='queued' ? {waitReason:this.projects.waitReason(row.project)} : {}),
        }))
      case 'remote-task-detail': {
        const detail = this.tasks.detail(payload.id)
        const row = this.tasks.rows.get(payload.id)
        const remote = this.store.state.remote
        const recipient = remote.bindings.find(b => b.id === row.bindingId && b.enabled)
        if (detail.files?.length && recipient && this.isBound(row.bindingId) && (row.project ? this.canReadTask(row) : row.workspace === remote.workspace)) {
          detail.recipient = recipient.displayName || recipient.userId
        }
        let sc
        try { sc = this.getSessionController() } catch {}
        detail.sessionController = inspectSessionController(sc)
        return detail
      }
      case 'remote-task-stop':
        this.stopTask(payload.id)
        return { id: payload.id }
      case 'remote-task-retry': {
        const row = this.tasks.rows.get(payload.id)
        await this.retryTask(row, this.newId('task'))
        return { id: row.id }
      }
      case 'remote-pending':
        return await this.registerPending(payload)
      case 'remote-pending-consumed':
        return this.consumePending(payload)
      case 'remote-pending-dismiss':
        return this.dismissPending(payload)
      default:
        throw new AssistantInputError('不支持的远程助理操作。')
    }
  }

  async safeSend(chatId, text, keyHint = '', taskControls) {
    try {
      await this.sendText(chatId, text, keyHint, taskControls)
      return true
    } catch (error) {
      this.lastError = `发送飞书消息失败：${error?.message || String(error)}`
      this.log.warn?.('[work-assistant] failed to send Feishu message', error)
      return false
    }
  }

  async sendText(chatId, text, keyHint = '', taskControls) {
    if (!this.gateway) throw new Error('飞书通道尚未连接。')
    const chunks = splitRemoteText(text)
    for (let index = 0; index < chunks.length; index += 1) {
      const hint = String(keyHint || 'msg').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 12) || 'msg'
      const key = `${hint}-${this.instanceNonce}-${randomUUID().slice(0, 8)}-${index}`.slice(0, 50)
      await this.gateway.sendMessage({ chatId, text: chunks[index], idempotencyKey: key, taskControls: index === 0 ? taskControls : undefined })
    }
  }

  async handleEvent(raw) {
    if (raw?.type === 'card.action.trigger') return this.handleCardAction(raw)
    const event = normalizeFeishuEvent(raw)
    if (!event || !event.messageId && !event.eventId) return
    if (!event.chatId || !event.senderId) return
    const eventKey = event.messageId || event.eventId
    const remote = this.store.state.remote
    if (!remote.enabled || this.stopping || eventKey.length > 256) return
    const now = this.now()
    remote.recentEvents = remote.recentEvents.filter(entry => now - entry.at < EVENT_TTL_MS)
    if (remote.recentEvents.some(entry => entry.id === eventKey)) return
    const incoming = event.messageType !== 'text'
    const text = incoming ? (event.messageType === 'image' ? '接收图片' : '接收文件') : event.text.trim()
    if (text.length === 0) return

    if (this.bindCode && this.bindCode.expiresAt > this.now() && text === this.bindCode.code) {
      const existing = this.store.state.remote.bindings.find(binding => binding.platform === 'feishu'
        && binding.userId === event.senderId && binding.chatId === event.chatId)
      if (existing) {
        this.bindCode = undefined
        await this.safeSend(event.chatId, '这个飞书账号已经绑定过了。回复 /help 查看可用命令。', `bound-${event.messageId}`)
        return
      }
      this.pendingBinding = {
        platform: 'feishu',
        userId: event.senderId,
        chatId: event.chatId,
        expiresAt: this.now() + PENDING_BINDING_TTL_MS,
      }
      this.bindCode = undefined
      await this.safeSend(event.chatId, '验证码正确。请回到电脑端「工作助理 → 记忆与设定 → 远程助理」确认绑定。', `bind-wait-${event.messageId}`)
      return
    }

    const binding = this.store.state.remote.bindings.find(candidate => candidate.platform === 'feishu'
      && candidate.userId === event.senderId && candidate.chatId === event.chatId && candidate.enabled)
    if (!binding) return
    remote.recentEvents.push({ id: eventKey, at: now })
    if (remote.recentEvents.length > 500) remote.recentEvents.shift()
    this.expirePending()
    this.store.touchRemoteBinding(binding.id)
    this.persistQuietly()

    const origin = { bindingId: binding.id, chatId: binding.chatId, userId: binding.userId, messageId: event.messageId }
    if (event.messageType === 'post') {
      const caption = imageCaption(event.text)
      if (caption) return this.enqueuePrompt({ ...origin, text: caption,
        resource: { type: 'image', messageId: event.messageId, caption: true } })
      return this.safeSend(binding.chatId, '图文或富文本消息尚未处理。请先单独发送图片或文件，再发纯文字说明。多张图片可以连续发送。', event.messageId)
    }
    if (incoming) {
      const resource = { messageId: event.messageId, type: event.messageType, name: attachmentName(event.text) }
      return this.enqueuePrompt({ ...origin, text, resource })
    }
    const aliases = remote.projects.filter(p=>p.bindingId===binding.id).map(p=>p.alias)
    const routed = aliases.length && !text.startsWith('/') && !/^(允许|拒绝|回答)\s*[AaQq]\d+/.test(text)
      ? parseProjectMessage(text,aliases) : null
    if (routed === '') return this.safeSend(origin.chatId,
      '未派发。请用「项目别名：任务」每行一项，最多 5 项。发送 /projects 查看授权。',event.messageId)
    if (routed || /^\/(projects|run|batch|sessions|continue)(?:\s|$)/i.test(text)) {
      try {
        if (await this.projects.commands.handle(routed || text,origin)) return
      } catch {}
      return this.safeSend(origin.chatId,'项目命令未执行，请核对授权和参数。','project-'+origin.messageId)
    }
    const preview = /^预览(?:任务)?\s*#?(\d+)(?:\s*第\s*(\d+)\s*(?:个|份)(?:文件)?)?[。！]?$/.exec(text)
    const fileCommand = preview ? [text, 'preview', preview[1], preview[2]] : /^\/(files|send|preview)\s+#?(\d+)(?:\s+(\d+))?$/i.exec(text)
    if (fileCommand) {
      const row = this.tasks.rows.get(Number(fileCommand[2]))
      try {
        if (!row || row.bindingId !== binding.id || !this.canReadTask(row) || !row.files?.length) throw new AssistantInputError('没有可回传的成果。')
        if (fileCommand[1].toLowerCase() === 'files') {
          await this.safeSend(binding.chatId, this.fileList(row), 'files')
        } else if (fileCommand[1].toLowerCase() === 'preview' && !fileCommand[3] && row.files.length > 1) {
          await this.safeSend(binding.chatId, this.fileList(row), event.messageId)
        } else {
          const isPreview = fileCommand[1].toLowerCase() === 'preview'
          await this.sendTaskFile(row, Number(fileCommand[3] ?? (isPreview ? 1 : 0)), isPreview)
        }
      } catch (e) {
        if (this.isBound(binding.id)) await this.safeSend(binding.chatId, e.message, 'file-error')
      }
      return
    }
    const use = /^\/use\s+#?(\d+(?:[,，]\d+){0,9})\s+([\s\S]+)$/i.exec(text)
    if (use) {
      const sourceIds = [...new Set(use[1].split(/[,，]/).map(Number))]
      if (!sourceIds.every(id => {
        const row = this.tasks.rows.get(id)
        return row?.bindingId === binding.id && row.workspace === remote.workspace && row.resource
      })) return this.safeSend(binding.chatId, '附件编号无效，请用 /tasks 核对。', 'invalid-input')
      return this.enqueuePrompt({ ...origin, sourceIds, text: use[2].trim() })
    }

    if (/^(允许|拒绝|回答)/.test(text) && await this.handlePendingReply(text, binding)) return
    if (!this.isBound(binding.id)) return

    const command = text.trim().toLowerCase()
    if (command === '/help') {
      await this.safeSend(binding.chatId, HELP_TEXT, `help-${event.messageId}`)
      return
    }
    if (command === '/status') {
      await this.safeSend(binding.chatId, await this.statusText(binding.id), `status-${event.messageId}`)
      return
    }
    const stopBatch = /^\/stop\s+(b[0-9a-f]{8})$/.exec(command)
    if (stopBatch) {
      const ids = this.tasks.recent(binding.id).filter(row =>
        row.batchId?.toLowerCase() === stopBatch[1] && this.tasks.summary(row).active).map(row=>row.id)
      for (const id of ids) this.stopTask(id)
      return this.safeSend(binding.chatId, ids.length ? '已请求停止 '+ids.map(id=>'#'+id).join('、') : '没有可停止的批次。',event.messageId)
    }
    if (command === '/stop') {
      if (this.projects.has(binding.id)) return this.safeSend(binding.chatId,'请用 /tasks 查看任务，再用 /stop 编号 停止指定任务。','stop-'+event.messageId)
      const cleared = this.queue.filter(item => item.bindingId === binding.id).length
      const wasActive = this.turn?.item.bindingId === binding.id
      this.clearTasks(binding.id)
      await this.safeSend(binding.chatId,
        wasActive ? `已请求停止当前任务并清空 ${cleared} 条排队消息。` : `当前没有正在执行的任务，已清空 ${cleared} 条排队消息。`,
        `stop-${event.messageId}`)
      return
    }
    if (command === '/tasks') {
      const lines = this.tasks.recent(binding.id).filter(r=>this.canReadTask(r)).slice(0, 10).map(row =>
        `#${row.id}${row.project ? ' '+row.project.alias : ''} · ${this.projects.waitLabel(row) || TASK_LABELS[row.status]} · ${row.text.replace(/\s+/g, ' ').slice(0, 50)}`)
      await this.safeSend(binding.chatId, lines.length ? lines.join('\n') : '暂无任务记录。', 'tasks')
      return
    }
    const lookup = /^\/(retry|result|stop)(?:\s+#?(\d+))?$/.exec(command)
    if (lookup) {
      const [, action, number] = lookup
      const row = number ? this.tasks.rows.get(Number(number)) : action === 'retry' ? this.tasks.latest(binding.id) : null
      let message
      if (!row || row.bindingId !== binding.id || !this.canReadTask(row)) message = action === 'retry' ? '没有可重试的任务。' : '请用 /tasks 查看有效任务编号。'
      else if (action === 'result') {
        if (row.status === 'completed' && row.delivery) {
          for (const chunk of row.delivery.chunks) {
            if (!this.isBound(binding.id) || !await this.safeSend(binding.chatId, chunk, 'result')) break
          }
          return
        }
        message = `#${row.id} · ${TASK_LABELS[row.status]}`
      } else {
        try {
          if (action === 'retry') return await this.retryTask(row, event.messageId)
          this.stopTask(row.id)
          message = `已请求停止 #${row.id}。`
        } catch (error) { message = error.message }
      }
      await this.safeSend(binding.chatId, message, 'task-status')
      return
    }
    if (command.startsWith('/')) {
      await this.safeSend(binding.chatId, '暂不支持这个命令。回复 /help 查看可用命令。', `unknown-${event.messageId}`)
      return
    }
    const sourceIds = []
    for (const row of this.tasks.recent(binding.id)) {
      if (!row.resource || row.resource.caption || row.workspace !== remote.workspace || this.now() - row.createdAt > 15 * 60000) break
      if (['cancelled', 'failed'].includes(row.status)) break
      sourceIds.unshift(row.id)
      if (sourceIds.length >= 10) break
    }
    const reference = /(?:刚才|之前|上一|这)(?:发的|的)?(?:那|这)?(?:张|个|份)?(图片|图|表格|文件|附件)/.exec(text)
    if (reference && !sourceIds.length) {
      const kind = reference[1]
      const recent = this.tasks.recent(binding.id).filter(r => r.workspace === remote.workspace &&
        r.input && r.status === 'completed' && this.now() - r.createdAt < 15 * 60000 &&
        (kind === '附件' || (kind === '表格' ? /\.(csv|tsv|xlsx?)$/i.test(r.input.name)
          : r.input.type === (kind.startsWith('图') ? 'image' : 'file'))))
      if (recent.length === 1) sourceIds.push(recent[0].id)
      else if (recent.length > 1) return this.safeSend(binding.chatId,
        '有多个匹配附件，请用 /use 编号 说明要求：\n' + recent.slice(0, 5).map(r => '#' + r.id + ' ' + r.input.name).join('\n'), event.messageId)
    }
    await this.enqueuePrompt({ ...origin, text, sourceIds })
  }

  fileList(row) {
    return [`#${row.id} 成果（按编号回传）：`,
      ...row.files.map((file, i) => `${i + 1}. ${file.name} · ${Math.ceil(file.size / 1024)} KB`),
      `回复「预览 #${row.id} 第1个」查看内容，或 /send ${row.id} 1 获取原件。`].join('\n')
  }

  async handleCardAction(raw) {
    const remote = this.store.state.remote
    if (!remote.enabled || this.stopping || raw.action_tag !== 'button' || raw.host !== 'im_message') return
    if (typeof raw.event_id !== 'string' || !raw.event_id || raw.event_id.length > 250) return
    const binding = remote.bindings.find(b => b.platform === 'feishu' && b.enabled &&
      b.userId === raw.operator_id && b.chatId === raw.chat_id)
    if (!binding || typeof raw.action_value !== 'string' || raw.action_value.length > 1024) return
    let action
    try { action = JSON.parse(raw.action_value) } catch { return }
    const fileAction = action?.source === 'work-assistant-output' &&
      ['preview', 'send'].includes(action.operation) && Number.isSafeInteger(action.number)
    const taskAction = action?.source === 'work-assistant-task' &&
      ['status', 'stop', 'retry'].includes(action.operation)
    if ((!fileAction && !taskAction) || !Number.isSafeInteger(action.taskId)) return
    const row = this.tasks.rows.get(action.taskId)
    if (!row || row.bindingId !== binding.id || !this.canReadTask(row)) return
    const key = 'card:' + raw.event_id
    const now = this.now()
    remote.recentEvents = remote.recentEvents.filter(entry => now - entry.at < EVENT_TTL_MS)
    if (remote.recentEvents.some(entry => entry.id === key)) return
    remote.recentEvents.push({ id: key, at: now })
    if (remote.recentEvents.length > 500) remote.recentEvents.shift()
    try {
      await this.persistOrThrow()
      const current = this.tasks.rows.get(row.id)
      if (!this.isBound(binding.id) || current?.bindingId !== binding.id || !this.canReadTask(current)) return
      if (fileAction) return await this.sendTaskFile(current, action.number, action.operation === 'preview')
      if (action.operation !== 'status' && action.attempt !== current.attempts) {
        return await this.safeSend(binding.chatId, `#${current.id} 已进入新一轮，请使用最新卡片。`, key,
          this.taskControls(current))
      }
      if (action.operation === 'retry') return await this.retryTask(current, key)
      if (action.operation === 'stop') {
        this.stopTask(current.id)
        return await this.safeSend(binding.chatId, `#${current.id} 已请求停止。`, key)
      }
      return await this.safeSend(binding.chatId, `#${current.id} · ${TASK_LABELS[current.status]}`, key,
        this.taskControls(current))
    } catch (error) {
      if (this.isBound(binding.id)) await this.safeSend(binding.chatId,
        error instanceof AssistantInputError ? error.message : '卡片操作未完成，请重试。', key)
    }
  }

  taskControls(row) {
    const operations = ['status']
    if (this.tasks.summary(row).active) operations.push('stop')
    else if (this.tasks.canRetry(row)) operations.push(row.status === 'undelivered' ? 'resend' : 'retry')
    return { id: row.id, attempt: row.attempts, label: TASK_LABELS[row.status], operations }
  }

  async sendTaskFile(row, number, preview = false) {
    const remote = this.store.state.remote
    const binding = remote.bindings.find(b => b.id === row.bindingId)
    if (!this.isBound(row.bindingId) || !this.gateway || (row.project ? !this.canReadTask(row) : row.workspace !== remote.workspace) ||
      !['completed', 'undelivered'].includes(row.status) || !Number.isInteger(number) || !row.files?.[number - 1]) {
      throw new AssistantInputError('请检查通道、工作目录和成果编号。')
    }
    const key = row.id + ':' + number
    if (this.transfers.has(key)) throw new AssistantInputError('文件正在发送。')
    const controller = new AbortController()
    this.transfers.set(key, { controller, bindingId: row.bindingId })
    try {
      if (row.project) await this.projects.check(row.project,row.bindingId,row.sessionId)
      else if (remote.workspaceId) await this.validateNativeForTask()
      await sendOutput(row, number, this.gateway, binding.chatId, controller.signal, preview)
    } catch (error) {
      if (error instanceof AssistantInputError) throw error
      throw new AssistantInputError('回传失败，请检查文件是否存在、通道及机器人权限。')
    } finally { this.transfers.delete(key) }
  }

  async receiveFile(item, turn) {
    if (this.store.state.remote.workspaceId) await this.validateNativeForTask()
    const row = this.tasks.rows.get(item.taskId)
    await this.persistOrThrow()
    if (turn.cancelled) return
    const input = await stageIncoming(row.workspace, row.id, row.resource, this.gateway, turn.waitAbort.signal)
    if (turn.cancelled || !this.isBound(row.bindingId)) return
    if (row.resource.caption) {
      this.tasks.update(row.id, 'preparing', { input })
      return this.runTurn(item, turn)
    }
    const receipt = `#${row.id} 已保存 ${input.name}（${Math.ceil(input.size / 1024)} KB）。请在 15 分钟内发送处理要求，或用 /use ${row.id} 说明要求。`
    item.delivery = { chunks: [receipt], key: randomUUID(), index: 0 }
    this.tasks.update(row.id, 'delivering', { input, text: '附件 · ' + input.name, delivery: structuredClone(item.delivery) })
    await this.deliver(item, turn)
  }

  stopTask(id) {
    const row = this.tasks.rows.get(id)
    if (!row || !this.tasks.summary(row).active) throw new AssistantInputError('任务不在执行或排队中。')
    if (row.project) this.projects.cancel(row.bindingId,id)
    this.queue = this.queue.filter(item => item.taskId !== id)
    this.tasks.finish(id, 'cancelled')
    if (this.turn?.item.taskId === id) {
      this.cancelActiveTurn()
      for (const [key, pending] of this.pending) {
        if (pending.bindingId === row.bindingId && pending.sessionId === this.store.state.remote.sessionId) this.pending.delete(key)
      }
      this.store.state.remote.ownerId = null
      this.persistQuietly()
    }
  }

  async retryTask(row, messageId) {
    if (!this.tasks.canRetry(row) || !this.isBound(row.bindingId) || !this.gateway) {
      throw new AssistantInputError('任务不可重试，请检查任务状态、通道和原工作目录。')
    }
    const binding = this.store.state.remote.bindings.find(b => b.id === row.bindingId)
    await this.enqueuePrompt({ taskId: row.id, text: row.text, messageId, bindingId: row.bindingId,
      userId: binding.userId, chatId: binding.chatId, delivery: row.delivery && structuredClone(row.delivery) })
  }

  async enqueuePrompt(item) {
    if (!this.store.state.remote.enabled) {
      await this.safeSend(item.chatId, '远程助理当前未启用。', `disabled-${item.messageId}`)
      return
    }
    if (!this.isBound(item.bindingId)) return
    if (this.projects.isDesktop(this.store.state.remote.workspace)) {
      return this.safeSend(item.chatId,'默认工作目录正由桌面接管，请先恢复远程。',item.messageId)
    }
    let row
    try { row = this.tasks.enqueue(item) } catch (error) {
      if (item.taskId) throw error
      await this.safeSend(item.chatId, '任务未提交：' + error.message, 'queue-failed')
      return
    }
    this.queue.push({ ...item, taskId: row.id, id: this.newId('rin') })
    const ack = item.delivery ? '正在补发结果。' : row.resource ? '正在接收附件。'
      : row.sourceIds?.length ? '已关联附件 ' + row.sourceIds.map(id => '#' + id).join('、') + '。'
        : '已收到，交给工作助理处理。'
    if (!row.resource || row.resource.caption || item.delivery || this.turn || this.queue.length > 1) {
      await this.safeSend(item.chatId, `#${row.id} ${ack}`, `ack-${item.messageId}`, this.taskControls(row))
    }
    void this.drain()
  }

  async drain() {
    if (this.draining || this.continuity.rotating) return
    let completed = false
    this.draining = true
    try {
      while (this.queue.length > 0 && this.store.state.remote.enabled) {
        if (this.projects.running.some(t=>conflicts(t.item.project.workspace,this.store.state.remote.workspace))) return
        completed = false
        const item = this.queue.shift()
        if (!this.isBound(item.bindingId)) {
          this.tasks.finish(item.taskId, 'cancelled')
          continue
        }
        this.turn = {
          item,
          cancelled: false,
          startedAt: this.now(),
          waitAbort: new AbortController(),
          progressSent: false,
        }
        try {
          this.tasks.update(item.taskId, item.delivery ? 'delivering' : 'preparing')
          if (item.delivery) await this.persistOrThrow()
          if (this.turn.cancelled || !this.isBound(item.bindingId)) continue
          if (item.delivery) await this.deliver(item, this.turn)
          else if (this.tasks.rows.get(item.taskId).resource) await this.receiveFile(item, this.turn)
          else {
            await this.runTurn(item, this.turn)
            completed = !this.turn.cancelled && this.turn.submitted && !item.project && !this.tasks.rows.get(item.taskId)?.sourceIds?.length
          }
          if (!this.turn.cancelled) this.tasks.finish(item.taskId, 'completed', { delivery: item.delivery })
        } catch (error) {
          if (!this.turn?.cancelled && this.isBound(item.bindingId)) {
            const canRetry = item.delivery || !this.turn.submitted
            this.tasks.finish(item.taskId, item.delivery ? 'undelivered' : canRetry ? 'failed' : 'uncertain',
              { delivery: item.delivery, error: String(error?.message || error).slice(0, 400) })
            const advice = item.delivery ? `结果回传失败，发送 /retry ${item.taskId} 补发。`
              : canRetry ? `任务未提交，发送 /retry ${item.taskId} 重试。` : '任务状态未知，请先在电脑端核对，避免重复执行。'
            this.lastError = error?.message || String(error)
            this.log.warn?.('[work-assistant] remote turn failed', error)
            await this.safeSend(item.chatId, `${advice}
${this.lastError}`, `err-${item.id}`, this.taskControls(this.tasks.rows.get(item.taskId)))
          }
        } finally {
          await this.turn.cancellation
          this.turn = undefined
          this.projects.pump()
        }
      }
    } finally {
      this.draining = false
      if (completed && !this.queue.length) await this.continuity.automatic()
    }
  }

  cancelActiveTurn() {
    const turn = this.turn
    if (!turn || turn.cancelled) return
    turn.cancelled = true
    try { turn.waitAbort.abort(new Error('remote stop')) } catch {}
    const sc = this.getSessionController()
    const sessionId = this.store.state.remote.sessionId
    if (sc && sessionId && turn.submitted && !turn.finished) {
      turn.cancellation = this.requestCancel(sc, sessionId, turn.item.taskId)
    }
  }

  async requestCancel(sc, sessionId, taskId) {
    try {
      const result = await sc.cancel({ sessionId })
      if (result?.accepted === false) throw new Error('会话未接受停止请求。')
    } catch (error) {
      this.lastError = '停止请求失败，请在电脑端检查会话。'
      this.tasks.finish(taskId, 'uncertain', { error: this.lastError })
      this.log.warn?.('[work-assistant] cancel session failed', error)
    }
  }

  assertWorkspaceChangeAllowed(rotating=false) {
    if (!rotating && this.continuity.rotating) throw new AssistantInputError('主会话正在接续。')
    if (this.projects.count || this.turn || this.queue.length > 0 || this.transfers.size > 0) {
      throw new AssistantInputError('当前有远程任务正在执行或排队，请先用 /stop 停止后再修改工作目录。')
    }
  }

  getWorkspaceRegistryService() {
    try {
      return this.getWorkspaceRegistry()
    } catch {
      return undefined
    }
  }

  async resolveWorkspaceBinding(workspaceId, workspacePath) {
    if (typeof workspaceId !== 'string' || workspaceId.trim().length === 0 || workspaceId.length > 200) {
      throw new AssistantInputError('工作区 ID 无效。')
    }
    const id = workspaceId.trim()
    const registry = this.getWorkspaceRegistryService()
    if (!registry || typeof registry.get !== 'function'
      || !registry.environments || typeof registry.environments.get !== 'function') {
      throw new AssistantInputError('当前 DSH 未提供工作区注册服务，无法绑定原生工作区。')
    }
    const workspaceReal = realDirectoryPath(typeof workspacePath === 'string' ? workspacePath.trim() : workspacePath)
    if (!workspaceReal) {
      throw new AssistantInputError('远程助理工作目录必须是存在且可访问的绝对目录，不能使用根目录。')
    }
    let workspace
    try {
      workspace = await registry.get(id)
    } catch {
      throw new AssistantInputError('找不到这个工作区，请重新选择。')
    }
    if (!isRecord(workspace) || (workspace.id !== undefined && workspace.id !== id)) {
      throw new AssistantInputError('找不到这个工作区，请重新选择。')
    }
    const environmentId = typeof workspace.defaultEnvironmentId === 'string'
      ? workspace.defaultEnvironmentId.trim() : ''
    if (!environmentId || environmentId.length > 200) {
      throw new AssistantInputError('工作区的默认环境无效，请重新选择。')
    }
    let environment
    try {
      environment = await registry.environments.get(environmentId)
    } catch {
      environment = undefined
    }
    if (!isRecord(environment) || !Array.isArray(environment.resources)
      || (environment.id !== undefined && environment.id !== environmentId)) {
      throw new AssistantInputError('工作区的默认环境无效，请重新选择。')
    }
    if (environment.resources.length !== 1) {
      throw new AssistantInputError('远程助理只支持绑定包含单个本地目录的工作区。')
    }
    const resourcePath = localResourcePath(environment.resources[0])
    const resourceReal = realDirectoryPath(resourcePath)
    if (!resourceReal) {
      throw new AssistantInputError('工作区资源必须是存在且可访问的单个本地绝对目录，不能使用根目录。')
    }
    if (resourceReal !== workspaceReal) {
      throw new AssistantInputError('工作目录与工作区绑定的本地目录不一致，已拒绝绑定。')
    }
    return { workspace, environment, environmentId, realPath: workspaceReal }
  }

  async validateNativeWorkspace() {
    const remote = this.store.state.remote
    if (!remote.workspaceId) return null
    if (!remote.environmentId) {
      throw new AssistantInputError('原生工作区绑定不完整，请到电脑端重新绑定工作区。')
    }
    const binding = await this.resolveWorkspaceBinding(remote.workspaceId, remote.workspace)
    if (binding.environmentId !== remote.environmentId || binding.realPath !== remote.workspace) {
      throw new AssistantInputError('工作区默认环境已变化，请到电脑端重新绑定工作区。')
    }
    return binding
  }

  isArchivedSession(registry, workspace, sessionId) {
    return sessionIdList(registry?.archivedSessionIds).includes(sessionId)
      || (workspace?.archivedSessionIds != null && sessionIdList(workspace.archivedSessionIds).includes(sessionId))
  }

  async validateNativeForTask() {
    const remote = this.store.state.remote
    if (!remote.workspaceId) return null
    if (remote.pendingSession) {
      throw new AssistantInputError('上次会话创建结果待核对，请先到电脑端「工作助理 → 记忆与设定 → 远程助理」重新绑定工作区。')
    }
    const binding = await this.validateNativeWorkspace()
    if (remote.sessionId) {
      const registry = this.getWorkspaceRegistryService()
      if (this.isArchivedSession(registry, binding.workspace, remote.sessionId)) {
        throw new AssistantInputError('远程助理会话已归档，请到电脑端重新绑定工作区。')
      }
      if (!sessionIdList(binding.workspace.sessionIds).includes(remote.sessionId)) {
        throw new AssistantInputError('远程助理会话已不在当前工作区中，请到电脑端重新绑定工作区。')
      }
    }
    return binding
  }

  async persistPendingSession({ sessionId = '', error = '' } = {}) {
    const remote = this.store.state.remote
    const before = this.store.getSnapshot()
    try {
      this.store.updateRemote({
        pendingSession: {
          workspaceId: remote.workspaceId,
          environmentId: remote.environmentId,
          sessionId,
          error,
          at: new Date(this.now()).toISOString(),
        },
      })
      await this.persistOrThrow()
    } catch (persistError) {
      this.store.restore(before)
      throw persistError
    }
  }

  async updatePendingSessionQuietly(patch) {
    const remote = this.store.state.remote
    if (!remote.pendingSession) return
    const before = this.store.getSnapshot()
    try {
      this.store.updateRemote({
        pendingSession: {
          ...remote.pendingSession,
          ...patch,
          workspaceId: remote.pendingSession.workspaceId || remote.workspaceId,
          environmentId: remote.pendingSession.environmentId || remote.environmentId,
          at: new Date(this.now()).toISOString(),
        },
      })
      await this.store.persist()
    } catch {
      this.store.restore(before)
    }
  }

  async ensureNativeRemoteSession(sc) {
    const remote = this.store.state.remote
    if (remote.pendingSession) {
      throw new AssistantInputError('上次会话创建结果待核对，请先到电脑端「工作助理 → 记忆与设定 → 远程助理」重新绑定工作区。')
    }
    const binding = await this.validateNativeWorkspace()
    const registry = this.getWorkspaceRegistryService()
    const sessionIds = sessionIdList(binding.workspace.sessionIds)
    if (remote.sessionId) {
      if (this.isArchivedSession(registry, binding.workspace, remote.sessionId)) {
        throw new AssistantInputError('远程助理会话已归档，请到电脑端重新绑定工作区。')
      }
      if (!sessionIds.includes(remote.sessionId)) {
        throw new AssistantInputError('远程助理会话已不在当前工作区中，请到电脑端重新绑定工作区。')
      }
      try {
        await sc.state({ sessionId: remote.sessionId }, AbortSignal.timeout(5000))
      } catch (error) {
        if (error?.code === 'session/not-found') {
          throw new AssistantInputError('远程助理会话已失效，请到电脑端重新绑定工作区。')
        }
        throw error
      }
      return remote.sessionId
    }
    const priorSessionIds = new Set(sessionIds)
    // Mark the creation as pending before calling create. If mounting or the
    // post-create membership check fails, never risk creating a duplicate later.
    await this.persistPendingSession()
    let created
    try {
      created = await sc.create({ workspaceId: remote.workspaceId })
    } catch (error) {
      const failedId = error?.data?.sessionId ?? error?.details?.sessionId
      await this.updatePendingSessionQuietly({ sessionId: typeof failedId === 'string' ? failedId.slice(0,200) : '', error: 'DSH 创建或挂载会话失败' })
      throw new AssistantInputError(`创建远程助理会话失败。为避免重复创建，请到电脑端重新绑定工作区后再试。`)
    }
    const sessionId = created?.sessionId
    if (typeof sessionId !== 'string' || sessionId.length === 0) {
      await this.updatePendingSessionQuietly({ error: '创建远程助理会话失败：未返回会话 ID。' })
      throw new Error('创建远程助理会话失败。')
    }
    if (priorSessionIds.has(sessionId)) {
      await this.updatePendingSessionQuietly({ sessionId, error: '创建远程助理会话失败：返回了已有会话。' })
      throw new AssistantInputError('远程助理只接受新建会话，请到电脑端重新绑定工作区后再试。')
    }
    let verified
    try {
      verified = await this.validateNativeWorkspace()
      const currentRegistry = this.getWorkspaceRegistryService()
      if (this.isArchivedSession(currentRegistry, verified.workspace, sessionId)
        || !sessionIdList(verified.workspace.sessionIds).includes(sessionId)) {
        throw new Error('新会话未出现在工作区成员中。')
      }
    } catch (error) {
      await this.updatePendingSessionQuietly({
        sessionId,
        error: `核对新会话成员失败：${error?.message || String(error)}`,
      })
      throw new AssistantInputError('远程助理会话已创建但成员核对失败，请到电脑端重新绑定工作区后再试。')
    }
    const before = this.store.getSnapshot()
    try {
      this.store.updateRemote({ sessionId, pendingSession: null })
      this.store.addConversation({ id: sessionId, title: '远程助理' })
      await this.store.persist()
    } catch (error) {
      this.store.restore(before)
      await this.updatePendingSessionQuietly({
        sessionId,
        error: `保存远程助理会话失败：${error?.message || String(error)}`,
      })
      throw error
    }
    return sessionId
  }

  async ensureRemoteSession(sc) {
    const remote = this.store.state.remote
    if (remote.workspaceId) return await this.ensureNativeRemoteSession(sc)
    if (remote.sessionId) {
      try {
        await sc.state({ sessionId: remote.sessionId }, AbortSignal.timeout(5000))
        return remote.sessionId
      } catch (error) {
        if (error?.code !== 'session/not-found') {
          // A transient state read failure should not silently replace the conversation.
          throw error
        }
      }
    }
    if (!existsSync(remote.workspace)) {
      throw new AssistantInputError('远程助理工作目录不存在。请到「工作助理 → 记忆与设定 → 远程助理」重新保存工作目录。')
    }
    const created = await sc.create({ cwd: remote.workspace })
    const sessionId = created?.sessionId
    if (typeof sessionId !== 'string' || sessionId.length === 0) throw new Error('创建远程助理会话失败。')
    const before = this.store.getSnapshot()
    try {
      this.store.updateRemote({ sessionId })
      this.store.addConversation({ id: sessionId, title: '远程助理' })
      await this.store.persist()
    } catch (error) {
      this.store.restore(before)
      throw error
    }
    return sessionId
  }

  ensureWorkspaceDirectory() {
    try {
      mkdirSync(this.store.state.remote.workspace, { recursive: true })
    } catch (error) {
      throw new AssistantInputError(`无法创建远程助理工作目录：${error?.message || String(error)}`)
    }
  }

  async runTurn(item, turn) {
    const sc = this.getSessionController()
    if (!sc) throw new Error('当前 DSH 未提供 Session 控制服务。')
    const row = this.tasks.rows.get(item.taskId)
    const inputs = row.resource?.caption ? [await inputPath(row)] : []
    for (const id of row.sourceIds || []) {
      const source = this.tasks.rows.get(id)
      if (!source?.input || source.bindingId !== row.bindingId || source.workspace !== row.workspace) {
        throw new AssistantInputError(`附件 #${id} 尚未就绪，请先检查接收任务。`)
      }
      inputs.push(await inputPath(source))
    }
    if (turn.cancelled) return
    const sessionId = item.project ? await this.projects.session(sc,turn) : await this.ensureRemoteSession(sc)
    if (turn.cancelled) return
    const before = await sc.state({ sessionId }, AbortSignal.timeout(10_000))
    if ((item.project || this.store.state.remote.workspaceId) && (before.running || before.queue?.length || before.pendingInput?.length)) {
      throw new AssistantInputError('此项目会话正在执行或等待确认，请先在 DSH 核对。')
    }
    let cursor = typeof before.cursor === 'number' ? before.cursor : -1
    const results = new Map()
    const timeZone = (() => {
      try { return Intl.DateTimeFormat().resolvedOptions().timeZone } catch { return 'Asia/Shanghai' }
    })()
    if (turn.cancelled || !this.isBound(item.bindingId)) return
    // Persist the event ID and approval recipient before handing work to DSH.
    if (!item.project) this.store.state.remote.ownerId = item.bindingId
    await this.persistOrThrow()
    if (turn.cancelled || !this.isBound(item.bindingId)) return
    const smallTalk = inputs.length === 0 && !row.input && !row.resource && isPureSmallTalk(item.text)
    const output = smallTalk ? undefined : await createOutput(row.workspace, row.id)
    if (turn.cancelled || !this.isBound(item.bindingId)) return
    if (item.project) {
      await this.projects.check(item.project,item.bindingId,sessionId)
      const latest = await sc.state({ sessionId }, AbortSignal.timeout(10000))
      if (latest.cursor !== before.cursor || latest.running || latest.queue?.length || latest.pendingInput?.length) {
        throw new AssistantInputError('会话已变化，请核对后再发起任务。')
      }
    } else if (this.store.state.remote.workspaceId) await this.validateNativeForTask()
    if (turn.cancelled || !this.isBound(item.bindingId)) return
    const context = buildPromptContext({ inputs, output, smallTalk })
    const content = [{ type: 'text', text: item.text }, { type: 'text', text: '\n\n' + context }]
    if (!item.project && !smallTalk && !inputs.length && this.store.state.remote.recall) {
      const quote=await this.continuity.recall(sessionId,item.text,item.bindingId)
      if (turn.cancelled || !this.isBound(item.bindingId) || this.store.state.remote.sessionId!==sessionId) return
      if (quote) content.push({type:'text',text:quote})
    }
    const usage = measurePromptUsage(content)
    const requestId = randomUUID()
    this.tasks.update(item.taskId, 'running', {
      requestId, sessionId, startedAt: this.now(), usage,
      ...(output ? { outputDir: basename(output) } : {}),
    })
    turn.submitted = true
    const response = await sc.prompt({
      requestId,
      sessionId,
      mode: 'queue',
      content,
      clientTimeZone: timeZone,
    }, AbortSignal.timeout(15_000))

    if (response?.accepted === false) {
      turn.submitted = false
      throw new Error('会话未接受指令。')
    }
    if (!item.project && !turn.cancelled && this.capture) {
      try { await this.capture(sessionId,item.text,'feishu') }
      catch { this.log.warn?.('[work-assistant] 远程对话记忆未保存。') }
    }
    if (turn.cancelled) {
      await this.requestCancel(sc, sessionId, turn.item.taskId)
      return
    }
    while (!turn.cancelled) {
      let result
      try {
        const signal = turn.waitAbort?.signal ?? new AbortController().signal
        result = await sc.wait({ sessionId, afterSeq: cursor, timeoutMs: 15_000, maxMessages: 50 }, signal)
      } catch (error) {
        if (turn.cancelled) return
        throw error
      }
      if (turn.cancelled) return
      for (const record of result.output?.records || []) {
        if (item.project && record?.event?.type === 'user/message' &&
            record.event.data?.source?.kind === 'user' && record.event.data.source.rpcId !== requestId) {
          throw new AssistantInputError('检测到其他会话输入，已暂停回传。')
        }
        const seq = record?.event?.seq
        const text = extractAssistantText(record)
        if (typeof seq === 'number' && text.length > 0) results.set(seq, text)
      }
      cursor = Math.max(cursor, typeof result.state?.cursor === 'number' ? result.state.cursor : cursor)
      const status = result.reason === 'input-required' ? 'waiting' : 'running'
      if (this.tasks.rows.get(item.taskId)?.status !== status) this.tasks.update(item.taskId, status)
      if (result.reason === 'idle') break
      if (result.reason === 'input-required') {
        await this.delay(400, turn.waitAbort?.signal)
        continue
      }
      if (result.reason === 'timeout') {
        if (!turn.progressSent && this.now() - turn.startedAt >= 60_000) {
          turn.progressSent = true
          await this.safeSend(item.chatId, '任务还在进行中，完成后会自动把结果发给你。', `progress-${item.id}`)
        }
        continue
      }
    }
    if (turn.cancelled) return
    const ordered = [...results.entries()].sort((left, right) => left[0] - right[0])
    const answer = ordered.length > 0 ? ordered.at(-1)[1] : ''
    turn.finished = true
    let files = []
    let skipped = 0
    if (output) {
      const collected = await collectOutputs(output).catch(() => ({ files: [], skipped: 1 }))
      files = collected.files || []
      skipped = collected.skipped || 0
      if (!files.length) {
        await rmdir(output).catch(() => {})
        await rmdir(dirname(output)).catch(() => {})
      }
    }
    if (turn.cancelled) return
    const reply = [answer || (!files.length ? '任务已经结束，但工作助理没有返回文本结果。' : ''),

      skipped ? '部分成果无法回传，请在电脑端查看。' : ''].filter(Boolean).join('\n\n')
    if (item.project) await this.projects.check(item.project,item.bindingId,sessionId)
    if (turn.cancelled) return
    const prefix = item.project ? '#' + row.id + ' ' + item.project.alias + ' · ' + row.batchId + '\n' : ''
    const chunks = splitRemoteText(reply, OUT_TEXT_LIMIT - prefix.length).map(chunk => prefix + chunk)
    item.delivery = {
      chunks,
      ...(files.length ? { cardIndex: chunks.length } : {}),
      key: randomUUID(), index: 0,
    }
    if (files.length) chunks.push('\n\n' + prefix + this.fileList({ id: row.id, files }))
    this.tasks.update(item.taskId, 'delivering', { files, delivery: structuredClone(item.delivery) })
    await this.deliver(item, turn)
  }

  async deliver(item, turn) {
    const delivery = item.delivery
    const resource = this.tasks.rows.get(item.taskId)?.resource
    const format = resource && !resource.caption ? 'text' : 'markdown'
    while (delivery.index < delivery.chunks.length) {
      if (turn.cancelled || !this.isBound(item.bindingId)) return
      if (!this.gateway) throw new Error('飞书通道尚未连接。')
      await this.gateway.sendMessage({
        chatId: item.chatId, text: delivery.chunks[delivery.index],
        format: delivery.index === delivery.cardIndex ? 'card' : format,
        ...(delivery.index === delivery.cardIndex ? { taskId: item.taskId, files: this.tasks.rows.get(item.taskId)?.files } : {}),
        idempotencyKey: `${delivery.key}-${delivery.index}`,
      })
      if (turn.cancelled) return
      delivery.index += 1
      if (delivery.index < delivery.chunks.length) {
        this.tasks.update(item.taskId, 'delivering', { delivery: structuredClone(delivery) })
      }
    }
  }

  async statusText(bindingId) {
    const active = this.turn?.item.bindingId === bindingId && Boolean(this.turn)
    const remote = this.store.state.remote
    const lines = [
      '远程助理状态',
      `通道：${this.phase === 'online' ? '在线' : this.phase === 'connecting' ? '连接中' : this.phase === 'error' ? '异常' : '未启用'}`,
      `工作目录：${remote.workspace}`,
      `执行中：${active ? '是' : '否'}`,
      `排队消息：${this.queue.filter(item => item.bindingId === bindingId).length}`,
    ]
    const mine = turn => turn.item.bindingId === bindingId
    const running = this.projects.running.filter(mine)
    if (this.projects.has(bindingId)) lines.push(
      `项目执行中：${running.length} · 排队：${this.projects.queue.filter(mine).length} · 并发上限：${remote.parallelLimit}`,
      ...running.map(t => '#' + t.item.taskId + ' ' + t.item.project.alias))
    if (active) lines.push(`当前任务开始于：${new Date(this.turn.startedAt).toLocaleTimeString('zh-CN', { hour12: false })}`)
    if (active) lines.push(`任务编号：#${this.turn.item.taskId}`)
    const latest = this.tasks.latest(bindingId)
    if (latest) lines.push(`可发送 /retry ${latest.id} 继续未提交任务或补发结果。`)
    if (!this.phase || this.phase !== 'online') {
      if (this.channelError) lines.push(`通道错误：${this.channelError}`)
    }
    const waiting = [...this.pending.values()].find(item => item.bindingId === bindingId && !item.answer && !item.consumedAt && !item.dismissedAt)
    if (waiting) lines.push(`等待确认：${waiting.code}`)
    return lines.join('\n')
  }

  async handlePendingReply(text, binding) {
    const approval = /^(允许|拒绝)\s*([Aa]\d+)$/.exec(text)
    if (approval) {
      const code = approval[2].toUpperCase()
      const item = [...this.pending.values()].find(candidate => candidate.code === code
        && candidate.kind === 'approval' && candidate.bindingId === binding.id)
      if (!item) {
        await this.safeSend(binding.chatId, `确认码 ${code} 不存在或已失效。`, `pending-missing-${code}`)
        return true
      }
      if (item.consumedAt || item.dismissedAt) {
        await this.safeSend(binding.chatId, `${code} 已经处理过，不会重复生效。`, `pending-used-${code}`)
        return true
      }
      if (item.answer) {
        await this.safeSend(binding.chatId, `${code} 已经有结果，不会重复生效。`, `pending-dupe-${code}`)
        return true
      }
      item.answer = approval[1] === '允许' ? 'allowed-once' : 'rejected'
      item.answeredAt = this.now()
      await this.safeSend(binding.chatId, `已收到：${approval[1]} ${code}。正在提交给工作助理。`, `pending-ack-${code}`)
      return true
    }
    const answer = /^回答\s*([Qq]\d+)\s*([\s\S]+)$/.exec(text)
    if (answer) {
      const code = answer[1].toUpperCase()
      const item = [...this.pending.values()].find(candidate => candidate.code === code
        && candidate.kind === 'question' && candidate.bindingId === binding.id)
      if (!item) {
        await this.safeSend(binding.chatId, `问题码 ${code} 不存在或已失效。`, `pending-missing-${code}`)
        return true
      }
      if (item.answer || item.consumedAt || item.dismissedAt) {
        await this.safeSend(binding.chatId, `${code} 已经处理过，不会重复生效。`, `pending-used-${code}`)
        return true
      }
      const parsed = this.parseQuestionAnswer(item, answer[2])
      if (!parsed) {
        await this.safeSend(binding.chatId, `无法理解这个回答。请按提示回复「回答 ${code} 选项序号」或「回答 ${code} 自定义文字」。`, `pending-bad-${code}`)
        return true
      }
      item.answers = parsed
      item.answer = 'question'
      item.answeredAt = this.now()
      await this.safeSend(binding.chatId, `已收到回答 ${code}，正在提交给工作助理。`, `pending-ack-${code}`)
      return true
    }
    return false
  }

  parseQuestionAnswer(item, raw) {
    const question = item.question
    if (!question || typeof question.id !== 'string') return null
    const options = Array.isArray(question.options) ? question.options : []
    const body = String(raw ?? '').trim()
    if (body.length === 0) return null
    if (options.length > 0) {
      if (/^[\d\s,，]+$/.test(body)) {
        const parts = body.split(/[\s,，]+/).filter(Boolean)
        const indices = parts.map(part => Number.parseInt(part, 10))
        if (!indices.every(index => Number.isInteger(index) && index >= 1 && index <= options.length)) {
          return null
        }
        if (!question.multiSelect && indices.length > 1) return null
        const selected = [...new Set(indices)].map(index => options[index - 1]?.label).filter(Boolean)
        return [{ id: question.id, selected }]
      }
      return [{ id: question.id, selected: [], custom: body.slice(0, 1000) }]
    }
    return [{ id: question.id, selected: [], custom: body.slice(0, 1000) }]
  }

  async registerPending(payload) {
    if (!isRecord(payload)) throw new AssistantInputError('待确认信息格式无效。')
    const kind = payload.kind === 'approval' ? 'approval'
      : (payload.kind === 'question' || payload.kind === 'plan-review') ? 'question' : ''
    if (!kind) return { code: null }
    const remote = this.store.state.remote
    const projectTurn = this.projects.bySession(payload.sessionId)
    const sessionId = projectTurn?.sessionId || remote.sessionId
    if (!sessionId || (payload.sessionId !== undefined && payload.sessionId !== sessionId)) return { code:null }
    if (!projectTurn && remote.workspaceId && (payload.sessionId !== sessionId ||
        !this.turn?.submitted || this.turn.finished || this.turn.item.bindingId !== remote.ownerId)) return { code:null }
    const callId = typeof payload.callId === 'string' ? payload.callId : ''
    const key = typeof payload.key === 'string' && payload.key.length > 0
      ? payload.key : `${kind}:${callId || payload.toolName || 'unknown'}`
    this.expirePending()
    const existing = [...this.pending.values()].find(item => item.sessionId === sessionId && item.key === key
      && !item.consumedAt && !item.dismissedAt)
    if (existing) return { code: existing.code }
    const bindings = this.store.state.remote.bindings.filter(b => b.enabled)
    const ownerId = projectTurn?.item.bindingId ?? this.store.state.remote.ownerId
    if (ownerId === null) return { code: null }
    const binding = ownerId ? bindings.find(b => b.id === ownerId)
      : bindings.length === 1 ? bindings[0] : undefined
    if (!this.store.state.remote.enabled || this.stopping || (projectTurn || this.turn)?.cancelled) return { code: null }
    if (!binding) return { code: null }

    if (kind === 'question') {
      const questions = Array.isArray(payload.questions) ? payload.questions : []
      if (questions.length !== 1 || typeof questions[0]?.question !== 'string') {
        await this.safeSend(binding.chatId,
          '工作助理正在等待你回答问题。这个确认包含多个问题，请在电脑端的工作助理里完成回答。',
          `question-desktop-${key}`)
        return { code: null }
      }
    }

    const code = `${kind === 'approval' ? 'A' : 'Q'}${++this.store.state.remote.pendingSeq}`
    const item = {
      id: this.newId('pend'),
      bindingId: binding.id,
      code,
      kind,
      key,
      callId,
      sessionId,
      chatId: binding.chatId,
      createdAt: this.now(),
      question: kind === 'question' ? payload.questions[0] : undefined,
      answer: null,
      answers: null,
    }
    this.pending.set(item.id, item)
    while (this.pending.size > 50) {
      const oldest = this.pending.values().next().value
      this.pending.delete(oldest.id)
    }

    let message
    if (kind === 'approval') {
      let detail = typeof payload.detail === 'string' ? clampDetail(payload.detail) : ''
      if (!detail && callId) detail = await this.lookupToolDetail(sessionId, callId)
      const toolName = typeof payload.toolName === 'string' && payload.toolName.length > 0 ? payload.toolName : '工具'
      const reason = typeof payload.reason === 'string' ? clampDetail(payload.reason) : ''
      message = [
        `【需要确认】工作助理请求执行：${toolName}`,
        detail ? `内容：${detail}` : '',
        reason ? `原因：${reason}` : '',
        '',
        `回复「允许 ${code}」或「拒绝 ${code}」。`,
        '仅本次生效；也可以回到电脑端工作助理的确认卡处理。',
      ].filter(Boolean).join('\n')
    } else {
      const question = item.question
      const lines = [`【需要回答】${question.header ? `${question.header}\n` : ''}${question.question}`]
      const options = Array.isArray(question.options) ? question.options : []
      if (options.length > 0) {
        lines.push('选项：')
        options.forEach((option, index) => {
          const label = typeof option?.label === 'string' ? option.label : ''
          if (label) lines.push(`${index + 1}. ${label}${option?.description ? ` — ${clampDetail(option.description)}` : ''}`)
        })
        lines.push(question.multiSelect
          ? `回复「回答 ${code} 1,3」选择多个选项，或直接回复自定义回答。`
          : `回复「回答 ${code} 1」选择一项，或直接回复自定义回答。`)
      } else {
        lines.push(`回复「回答 ${code} 你的回答」。`)
      }
      if (question.detail) lines.push(clampDetail(question.detail))
      message = lines.join('\n')
    }
    try {
      await this.persistOrThrow()
      if (!this.pending.has(item.id) || !this.isBound(binding.id)) return { code: null }
      if (projectTurn && this.projects.bySession(sessionId) !== projectTurn) return {code:null}
      if (projectTurn) message = '#' + projectTurn.item.taskId + ' ' + projectTurn.item.project.alias + '\n' + message
      await this.sendText(binding.chatId, message, `pending-${code}`)
    } catch (error) {
      this.pending.delete(item.id)
      throw error
    }
    return { code }
  }

  async lookupToolDetail(sessionId, callId) {
    const sc = this.getSessionController()
    if (!sc || typeof sc.events !== 'function') return ''
    try {
      const page = await sc.events({
        address: { kind: 'session', sessionId },
        maxMessages: 80,
      }, AbortSignal.timeout(5000))
      return toolDetailFromEvents(page.records || [], callId)
    } catch {
      return ''
    }
  }

  consumePending(payload) {
    const item = [...this.pending.values()].find(candidate => candidate.id === payload?.id)
    if (!item) return null
    item.consumedAt = this.now()
    return { id: item.id, consumed: true }
  }

  async dismissPending(payload) {
    const item = [...this.pending.values()].find(candidate => candidate.id === payload?.id)
    if (!item || item.consumedAt || item.dismissedAt) return null
    item.dismissedAt = this.now()
    await this.safeSend(item.chatId, `${item.code} 已在电脑端处理或已失效，不再生效。`, `pending-dismiss-${item.code}`)
    return { id: item.id, dismissed: true }
  }

  delay(ms, signal) {
    return new Promise((resolve, reject) => {
      if (signal?.aborted) {
        reject(signal.reason ?? new Error('aborted'))
        return
      }
      const timer = setTimeout(resolve, ms)
      signal?.addEventListener('abort', () => {
        clearTimeout(timer)
        reject(signal.reason ?? new Error('aborted'))
      }, { once: true })
    })
  }
}

export const remoteTestHelpers = { textFromBlocks, clampDetail }
