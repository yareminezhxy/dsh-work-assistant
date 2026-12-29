import { readFileSync, renameSync, writeFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { join } from 'node:path'
import { AssistantInputError } from '../core/store.js'
import { destination, readBranchHead } from './sync-git.js'

const intervals = [5, 15, 30, 60, 120]
const valid = p => typeof p?.enabled === 'boolean' && intervals.includes(p.minutes)
const identity = target => JSON.stringify([target.url, target.branch, target.binding?.id])

export function createSyncWatch({ root, now, store, lock, getDraft, isBusy, readHead = readBranchHead }) {
  const file = join(root, 'sync-watch.json')
  let prefs = { enabled: true, minutes: 30 }
  let last, flight
  try {
    const saved = JSON.parse(readFileSync(file, 'utf8'))
    if (!valid(saved)) throw new Error()
    prefs = { enabled: saved.enabled, minutes: saved.minutes }
    const entry = saved.last
    if (Number.isSafeInteger(entry?.at) && entry.at >= 0 && entry.at <= now()
      && typeof entry.key === 'string' && (typeof entry.head === 'string' || typeof entry.error === 'string')) {
      last = entry
    }
  } catch (error) {
    if (error.code !== 'ENOENT') prefs.enabled = false
  }

  function persist(settings, result) {
    const tmp = file + '.' + randomUUID()
    writeFileSync(tmp, JSON.stringify({ ...settings, last: result }), { mode: 0o600, flag: 'wx' })
    renameSync(tmp, file)
  }

  function configure(input) {
    if (!valid(input)) throw new AssistantInputError('检测间隔请选择 5、15、30、60 或 120 分钟。')
    const next = { enabled: input.enabled, minutes: input.minutes }
    try { persist(next, last) } catch { throw new AssistantInputError('无法保存自动检测设置。') }
    if (!next.enabled) flight = undefined
    prefs = next
    return { ...prefs }
  }

  // Never contact a new URL just because it was typed into the settings form.
  function target() {
    const meta = store.state.sync || {}
    const draft = getDraft()
    const binding = lock.current()
    const url = binding?.url || meta.url
    if (!url || (!binding && (meta.method === 'token' || draft?.method === 'token'))) return
    if (draft && (draft.url !== url || (!binding && draft.branch !== meta.branch))) return
    const branch = draft?.branch || meta.branch || 'main'
    return { ...destination({ url, branch, privateRepo: true }), binding }
  }

  function record(key, head, error) {
    last = { key, head, error, at: now() }
    try { persist(prefs, last) } catch { /* A cache write cannot undo a completed sync. */ }
  }

  function observed(meta) {
    try {
      const t = target()
      if (t && t.url === meta.url && t.branch === meta.branch) {
        flight = undefined
        record(identity(t), meta.head)
      }
    } catch { last = undefined }
  }

  function status(dirty) {
    const result = { ...prefs, state: 'unknown', available: false, notify: false }
    let t
    try { t = target() } catch { return { ...result, state: 'error' } }
    if (!t) return result
    const key = identity(t)
    Object.assign(result, { available: true, url: t.url, branch: t.branch, checking: flight?.key === key })
    if (last?.key !== key) return result
    const meta = store.state.sync || {}
    const base = meta.url === t.url && meta.branch === t.branch && meta.head
    result.checkedAt = new Date(last.at).toISOString()
    result.head = last.head
    if (last.error) return { ...result, state: 'error', error: last.error }
    if (!last.head) return { ...result, state: base ? 'missing' : 'empty', notify: Boolean(base) }
    if (!base) return { ...result, state: 'initial', notify: true }
    const remote = base !== last.head
    result.notify = remote
    result.state = remote ? (dirty ? 'conflict' : 'remote') : (dirty ? 'local' : 'current')
    return result
  }

  async function check(reason) {
    if (reason !== 'manual' && !prefs.enabled) return
    if (isBusy()) {
      if (reason === 'manual') throw new AssistantInputError('同步正在进行，请稍后刷新。')
      return
    }
    const t = target()
    if (!t) return
    const key = identity(t)
    if (flight?.key === key) return flight.promise
    if (reason === 'due' && last?.key === key && now() - last.at < prefs.minutes * 60000) return
    const request = { key }
    flight = request
    request.promise = Promise.resolve().then(async () => {
      let head, error
      try { head = await readHead(root, t, t.binding) } catch (e) {
        error = e instanceof AssistantInputError ? e.message : '无法读取远端分支，请检查网络和认证。'
      }
      // A push, unbind or branch switch may have completed while Git was running.
      if (flight === request && identity(target() || {}) === key) record(key, head, error)
    }).finally(() => { if (flight === request) flight = undefined })
    return request.promise
  }

  function start() {
    const tick = () => { void check('due').catch(() => {}) }
    const timer = setInterval(tick, 60000)
    timer.unref?.()
    return () => { clearInterval(timer); flight = undefined }
  }

  return { status, configure, check, start, observed, invalidate: () => { flight = undefined } }
}
