import { spawn as nodeSpawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { homedir } from 'node:os'

export function attachmentName(content) {
  if (typeof content !== 'string') return ''
  try {
    const value = JSON.parse(content)
    if (typeof value?.file_name === 'string') return value.file_name
  } catch {}
  return /<file\b[^>]*?\b(?:file_name|name)="([^"]+)"/i.exec(content)?.[1] || ''
}

const EVENT_KEY = 'im.message.receive_v1'
const CARD_EVENT_KEY = 'card.action.trigger'

/** Resolve the Lark CLI shipped with the DSH profile, or an explicit override. */
export function resolveLarkCliPath(env = process.env) {
  if (typeof env.LARK_CLI_PATH === 'string' && env.LARK_CLI_PATH.trim().length > 0) {
    return env.LARK_CLI_PATH.trim()
  }
  const candidates = []
  if (typeof env.DSH_PROFILE_DIR === 'string' && env.DSH_PROFILE_DIR.trim().length > 0) {
    candidates.push(join(env.DSH_PROFILE_DIR.trim(), 'node_modules', '@larksuite', 'cli', 'bin', 'lark-cli'))
  }
  const home = typeof env.DSH_HOME === 'string' && env.DSH_HOME.trim().length > 0
    ? env.DSH_HOME.trim() : join(homedir(), '.dsh')
  const profile = typeof env.DSH_PROFILE === 'string' && env.DSH_PROFILE.trim().length > 0
    ? env.DSH_PROFILE.trim() : 'desktop'
  candidates.push(join(home, 'profiles', profile, 'node_modules', '@larksuite', 'cli', 'bin', 'lark-cli'))
  for (const candidate of candidates) {
    if (existsSync(candidate)) return candidate
  }
  return 'lark-cli'
}

function conciseError(stderr, fallback) {
  const text = String(stderr || '').trim()
  if (text.length === 0) return fallback
  try {
    const parsed = JSON.parse(text.split('\n').at(-1))
    const error = parsed && parsed.error
    if (error) {
      const message = typeof error.message === 'string' ? error.message : ''
      const type = typeof error.type === 'string' ? error.type : ''
      const subtype = typeof error.subtype === 'string' ? error.subtype : ''
      const label = [type, subtype].filter(Boolean).join('/')
      if (message || label) return `${label ? `${label}: ` : ''}${message || fallback}`.slice(0, 500)
    }
  } catch {}
  return text.split('\n').at(-1).slice(0, 500)
}

/**
 * Thin subprocess adapter around the official Lark CLI. It consumes bot
 * message events as NDJSON and sends reply text with the same bot identity.
 * Credentials stay in lark-cli's own configuration; this plugin never sees them.
 */
export class FeishuCliGateway {
  constructor(options = {}) {
    this.command = options.command ?? resolveLarkCliPath()
    this.env = options.env ?? process.env
    this.spawn = options.spawn ?? nodeSpawn
    this.eventKey = options.eventKey ?? EVENT_KEY
    this.cardListener = undefined
    this.onEvent = options.onEvent ?? (() => {})
    this.onStatus = options.onStatus ?? (() => {})
    this.log = options.log ?? console
    this.child = undefined
    this.ready = false
    this.stopping = false
    this.readyTimer = undefined
  }

  async start() {
    if (this.child) return
    this.stopping = false
    this.ready = false
    if (this.eventKey === EVENT_KEY) {
      this.cardListener = new FeishuCliGateway({
        command: this.command, env: this.env, spawn: this.spawn, log: this.log,
        eventKey: CARD_EVENT_KEY, onEvent: this.onEvent,
      })
      void this.cardListener.start().catch(() => {})
    }
    return await new Promise((resolve, reject) => {
      let settled = false
      const finishReady = () => {
        if (settled) return
        settled = true
        this.ready = true
        clearTimeout(this.readyTimer)
        this.onStatus({ phase: 'online' })
        resolve()
      }
      const fail = (error) => {
        if (settled) return
        settled = true
        clearTimeout(this.readyTimer)
        reject(error)
      }
      let child
      try {
        child = this.spawn(this.command, ['event', 'consume', this.eventKey, '--as', 'bot'], {
          stdio: ['pipe', 'pipe', 'pipe'],
          env: this.env,
        })
      } catch (error) {
        fail(error)
        return
      }
      this.child = child
      let outBuffer = ''
      let errBuffer = ''
      let lastStderrLine = ''
      child.stdout?.setEncoding?.('utf8')
      child.stderr?.setEncoding?.('utf8')
      child.stdout?.on('data', chunk => {
        outBuffer += String(chunk)
        const lines = outBuffer.split('\n')
        outBuffer = lines.pop() ?? ''
        for (const line of lines) {
          if (line.trim().length === 0) continue
          try {
            this.onEvent(JSON.parse(line))
          } catch (error) {
            this.log.warn?.('[work-assistant] ignored invalid Feishu event frame', error)
          }
        }
      })
      child.stderr?.on('data', chunk => {
        errBuffer += String(chunk)
        const lines = errBuffer.split('\n')
        errBuffer = lines.pop() ?? ''
        for (const line of lines) {
          if (line.includes(`[event] ready event_key=${this.eventKey}`)) finishReady()
          else if (line.trim().length > 0) lastStderrLine = line
        }
      })
      child.on('error', error => {
        if (this.child === child) this.child = undefined
        this.onStatus({ phase: 'error', error: conciseError('', error.message) })
        fail(error)
      })
      child.on('exit', (code, signal) => {
        if (this.child === child) this.child = undefined
        clearTimeout(this.readyTimer)
        const detail = conciseError(lastStderrLine || errBuffer, `飞书事件通道已退出（code=${code ?? 'null'}${signal ? `, signal=${signal}` : ''}）`)
        this.ready = false
        if (!this.stopping) this.onStatus({ phase: 'error', error: detail })
        if (!settled) fail(new Error(detail))
      })
      this.readyTimer = setTimeout(() => {
        fail(new Error('飞书事件通道启动超时；请检查 lark-cli 登录状态和机器人事件订阅配置。'))
        this.stop().catch(() => {})
      }, 15_000)
    })
  }

  async stop() {
    this.stopping = true
    clearTimeout(this.readyTimer)
    const cardListener = this.cardListener
    this.cardListener = undefined
    if (cardListener) await cardListener.stop()
    const child = this.child
    this.child = undefined
    this.ready = false
    if (!child) return
    await new Promise((resolve) => {
      let done = false
      const finish = () => {
        if (done) return
        done = true
        clearTimeout(timer)
        resolve()
      }
      const timer = setTimeout(() => {
        try { child.kill('SIGTERM') } catch {}
        finish()
      }, 800)
      child.once('exit', finish)
      try { child.stdin?.end() } catch { try { child.kill('SIGTERM') } catch {} }
    })
  }

  async resourceCommand(args, cwd, signal) {
    return new Promise((resolve, reject) => {
      const child = this.spawn(this.command, ['im', ...args, '--as', 'bot', '--format', 'json'], {
        cwd, signal, timeout: 90000, stdio: ['ignore', 'pipe', 'pipe'], env: this.env,
      })
      let stdout = '', stderr = ''
      child.stdout.setEncoding('utf8')
      child.stderr.setEncoding('utf8')
      child.stdout.on('data', chunk => {
        if (stdout.length + chunk.length <= 2_000_000) stdout += chunk
        else child.kill()
      })
      child.stderr.on('data', chunk => { stderr = (stderr + chunk).slice(-4096) })
      child.once('error', reject)
      child.once('close', code => {
        if (code !== 0) return reject(new Error(conciseError(stderr, '飞书附件传输失败，请检查机器人权限。')))
        try {
          const response = JSON.parse(stdout)
          if (response.ok === false) return reject(new Error('飞书附件处理失败。'))
          resolve(response.data ?? response)
        } catch { reject(new Error('无法解析飞书附件响应。')) }
      })
    })
  }

  async downloadAttachment({ messageId, type, cwd, signal }) {
    if (!/^om_[\w-]+$/.test(messageId)) throw new Error('飞书附件消息 ID 无效。')
    const result = await this.resourceCommand(['+messages-mget', '--message-ids', messageId,
      '--no-reactions', '--download-resources'], cwd, signal)
    const message = result.messages?.find(m => m.message_id === messageId)
    const matches = message?.resources?.filter(r => r.message_id === messageId && r.type === type)
    if (matches?.length > 1) throw new Error('请将多张图片分开发送。')
    const resource = matches?.[0]
    if (!resource?.local_path || resource.error) throw new Error('下载附件失败，请检查机器人读取消息权限。')
    return { path: resource.local_path, name: attachmentName(message.content) }
  }

  async sendAttachment({ chatId, type, name, cwd, idempotencyKey, signal }) {
    if (!['image', 'file'].includes(type) || !name || /[\/\\]/.test(name)) throw new Error('附件参数无效。')
    await this.resourceCommand(['+messages-send', '--chat-id', chatId, '--' + type, './' + name,
      '--idempotency-key', idempotencyKey], cwd, signal)
  }


  async sendMessage({ chatId, text, idempotencyKey, format, files, taskId, signal, taskControls }) {
    if (typeof chatId !== 'string' || chatId.length === 0) throw new Error('缺少飞书会话 ID。')
    if (typeof text !== 'string' || text.length === 0) throw new Error('不能发送空消息。')
    const controls = this.cardListener?.ready ? taskControls : undefined
    const args = [
      'im', '+messages-send', '--as', 'bot',
      '--chat-id', chatId,
      ...messageArgs(text, format, this.cardListener?.ready ? files : undefined, taskId, controls),
    ]
    if (typeof idempotencyKey === 'string' && idempotencyKey.length > 0) {
      args.push('--idempotency-key', idempotencyKey.slice(0, 50))
    }
    await new Promise((resolve, reject) => {
      let child
      try {
        child = this.spawn(this.command, args, { stdio: ['ignore', 'pipe', 'pipe'], env: this.env, signal, timeout: 90000 })
      } catch (error) {
        reject(error)
        return
      }
      let stdout = ''
      let stderr = ''
      child.stdout?.setEncoding?.('utf8')
      child.stderr?.setEncoding?.('utf8')
      child.stdout?.on('data', chunk => { stdout += String(chunk) })
      child.stderr?.on('data', chunk => { stderr += String(chunk) })
      child.on('error', reject)
      child.on('exit', (code) => {
        if (code === 0) {
          resolve()
        } else {
          reject(new Error(conciseError(stderr || stdout, `飞书发送失败（exit=${code ?? 'null'}）`)))
        }
      })
    })
  }
}

// Explicit JSON avoids the CLI's automatic Markdown image downloads.
export function messageArgs(text, format, files, taskId, taskControls) {
  if (taskControls?.operations.length) {
    const labels = { status: '查看状态', stop: '停止', retry: '重试', resend: '补发结果' }
    const actions = taskControls.operations.map(operation => ({
      tag: 'button', type: 'default',
      text: { tag: 'plain_text', content: labels[operation] },
      value: { source: 'work-assistant-task', operation: operation === 'resend' ? 'retry' : operation,
        taskId: taskControls.id, attempt: taskControls.attempt },
    }))
    const card = {
      header: { template: 'blue', title: { tag: 'plain_text', content: `#${taskControls.id} · ${taskControls.label}` } },
      elements: [{ tag: 'div', text: { tag: 'plain_text', content: text } }, { tag: 'action', actions }],
    }
    return ['--msg-type', 'interactive', '--content', JSON.stringify(card)]
  }
  if (format === 'card') {
    const card = { header: { template: 'blue', title: { tag: 'plain_text', content: '工作助理 · 任务成果' } },
      elements: [{ tag: 'div', text: { tag: 'plain_text', content: text } }] }
    if (files?.length) {
      for (const [index, file] of files.entries()) {
        const actions = ['preview', 'send'].map(operation => ({
          tag: 'button', text: { tag: 'plain_text', content: operation === 'preview' ? '预览' : '获取原件' },
          type: operation === 'preview' ? 'primary' : 'default',
          value: { source: 'work-assistant-output', operation, taskId, number: index + 1 },
        }))
        card.elements.push({ tag: 'div', text: { tag: 'plain_text', content: file.name } },
          { tag: 'action', actions })
      }
    }
    return ['--msg-type', 'interactive', '--content', JSON.stringify(card)]
  }
  if (format === 'markdown') {
    const post = { zh_cn: { content: [[{ tag: 'md', text }]] } }
    return ['--msg-type', 'post', '--content', JSON.stringify(post)]
  }
  return ['--text', text]
}
