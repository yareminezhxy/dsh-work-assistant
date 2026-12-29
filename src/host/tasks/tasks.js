import { mkdirSync, readdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { AssistantInputError } from '../core/store.js'

export const TASK_LABELS = {
  queued: '排队中', preparing: '准备中', running: '执行中', waiting: '等待确认', delivering: '回传中',
  completed: '已完成', failed: '提交失败', undelivered: '回传失败', paused: '待继续',
  uncertain: '待核对', cancelled: '已取消',
}
const active = new Set(['queued', 'preparing', 'running', 'waiting', 'delivering'])
const retryable = new Set(['failed', 'paused', 'undelivered'])
const fail = message => { throw new AssistantInputError(message) }

// Persist the handoff boundary before sc.prompt. A crash on either side of
// that call must never turn an ambiguous operation into a fresh submission.
function recovered(task) {
  if (task.creating) return 'uncertain'
  if (task.delivery) return task.delivery.index === task.delivery.chunks.length ? 'completed' : 'undelivered'
  return ['queued', 'preparing'].includes(task.status) ? 'paused' : 'uncertain'
}

export class TaskHistory {
  constructor(store, now) {
    this.store = store
    this.now = now
    this.dir = join(dirname(store.filePath), 'remote-tasks')
    this.rows = new Map()
    this.seq = 0
    this.warning = ''
    try {
      mkdirSync(this.dir, { recursive: true, mode: 0o700 })
      const ids = readdirSync(this.dir).filter(name => /^[1-9]\d*\.json$/.test(name))
        .map(name => Number.parseInt(name, 10)).filter(Number.isSafeInteger).sort((a, b) => a - b)
      for (const id of ids) {
        this.seq = id
        try {
          const row = JSON.parse(readFileSync(this.path(id), 'utf8'))
          if (row.id !== id || !Object.hasOwn(TASK_LABELS, row.status) || typeof row.text !== 'string'
            || typeof row.bindingId !== 'string' || typeof row.workspace !== 'string'
            || !Number.isFinite(row.createdAt) || !Number.isFinite(row.updatedAt)) throw new Error()
          if (row.delivery) {
            const { chunks, index, key } = row.delivery
            if (!Array.isArray(chunks) || !chunks.length || !chunks.every(c => typeof c === 'string')
              || !Number.isInteger(index) || index < 0 || index > chunks.length || typeof key !== 'string') throw new Error()
          }
          if (active.has(row.status)) row.status = recovered(row)
          if (row.status === 'undelivered' && !row.delivery) row.status = 'uncertain'
          this.rows.set(id, row)
        } catch { this.warning = '部分任务记录损坏，已跳过。' }
      }
      this.trim()
    } catch { this.warning = '无法读取本机任务记录，请检查数据目录。' }
  }

  path(id) { return join(this.dir, id + '.json') }

  trim() {
    for (const [id, row] of this.rows) {
      if (this.rows.size <= 100) break
      if (active.has(row.status) || retryable.has(row.status) || row.status === 'uncertain' || id === this.seq) continue
      try { unlinkSync(this.path(id)); this.rows.delete(id) } catch { this.warning = '无法清理旧任务记录。' }
    }
  }

  save(row) {
    const tmp = this.path(row.id) + '.' + randomUUID() + '.tmp'
    try {
      writeFileSync(tmp, JSON.stringify(row), { mode: 0o600, flag: 'wx' })
      renameSync(tmp, this.path(row.id))
    } catch {
      try { unlinkSync(tmp) } catch {}
      this.warning = '无法保存任务记录，请检查本机数据目录和磁盘空间。'
      fail(this.warning)
    }
    this.rows.set(row.id, row)
    return row
  }

  enqueue(item) {
    if (item.taskId) {
      const row = this.rows.get(item.taskId)
      if (!this.canRetry(row) || row.bindingId !== item.bindingId) fail('任务无法重试。')
      return this.update(row.id, 'queued', { attempts: row.attempts + 1, error: '' })
    }
    const row = this.save({
      id: ++this.seq, status: 'queued', bindingId: item.bindingId, text: item.text,
      createdAt: this.now(), updatedAt: this.now(), attempts: 1,
      ...(item.project ? {project:item.project, batchId:item.batchId} : {}),
      workspace: item.project?.workspace ?? this.store.state.remote.workspace, resource: item.resource, sourceIds: item.sourceIds,
    })
    this.trim()
    return row
  }

  update(id, status, patch = {}) {
    const row = this.rows.get(id)
    if (!row) fail('找不到任务记录。')
    return this.save({ ...row, ...patch, status, updatedAt: this.now() })
  }

  // For cancellation and errors, retire the live attempt even on disk failure.
  finish(id, status, patch = {}) {
    const row = this.rows.get(id)
    if (!row) return
    try { this.update(id, status, patch) } catch {
      this.rows.set(id, { ...row, ...patch, status, updatedAt: this.now() })
    }
    this.trim()
  }

  canRetry(row) {
    const remote = this.store.state.remote
    return Boolean(row && !row.project && retryable.has(row.status) && remote.enabled && row.workspace === remote.workspace
      && remote.bindings.some(b => b.id === row.bindingId && b.enabled))
  }

  recent(bindingId) {
    return [...this.rows.values()].reverse().filter(row => !bindingId || row.bindingId === bindingId)
  }

  latest(bindingId) {
    return this.recent(bindingId).filter(row => this.canRetry(row)).sort((a, b) => b.updatedAt - a.updatedAt)[0]
  }

  interrupt(bindingId, shutdown) {
    for (const row of this.recent(bindingId)) {
      if (active.has(row.status)) this.finish(row.id, shutdown ? recovered(row) : 'cancelled')
      else if (!shutdown && retryable.has(row.status)) this.finish(row.id, 'cancelled')
    }
  }

  summary(row) {
    return {
      ...(row.project ? {projectAlias:row.project.alias,batchId:row.batchId} : {}),
      id: row.id, status: row.status, createdAt: row.createdAt, updatedAt: row.updatedAt,
      title: row.text.replace(/\s+/g, ' ').slice(0, 100), attempts: row.attempts,
      canRetry: this.canRetry(row), active: active.has(row.status),
      sessionId: row.sessionId, startedAt: row.startedAt, sent: row.delivery?.index, total: row.delivery?.chunks.length,
    }
  }

  detail(id) {
    const row = this.rows.get(id)
    if (!row) fail('找不到任务记录。')
    return { ...this.summary(row), text: row.text, workspace: row.workspace,
      ...(row.project ? {workspaceId:row.project.workspaceId, environmentId:row.project.environmentId} : {}),
      input: row.input, sourceIds: row.sourceIds, files: row.files, outputDir: row.outputDir,
      result: row.delivery?.chunks.join(''), error: row.error,
      usage: row.usage ? { ...row.usage } : null }
  }
}
