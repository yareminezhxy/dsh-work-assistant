import { createSyncWatch } from './sync-watch.js'
import { readFileSync, renameSync, writeFileSync } from 'node:fs'
import { publicKeys, repositoryLock, repositoryLogin } from './sync-auth.js'
import { randomUUID, createHash } from 'node:crypto'
import { mkdir, readFile, writeFile, stat } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { isDeepStrictEqual } from 'node:util'
import { AssistantInputError, LIMITS, normalizeSyncPayload, looksLikeSecret } from '../core/store.js'
import { destination, MAX_BYTES, withRepository, testConnection } from './sync-git.js'

const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/
const date = value => typeof value === 'string' && Number.isFinite(Date.parse(value))
const fail = message => { throw new AssistantInputError(message) }
export const select = ({ profile, memories, goals, notes }) => ({
  profile, memories: memories.filter(m => !notes?.[m.id]?.local), goals,
})
function digest(data) {
  // Property order can change when the store normalizes records on restart.
  const text = JSON.stringify(data, (_, value) => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return value
    return Object.fromEntries(Object.keys(value).sort().map(key => [key, value[key]]))
  })
  return createHash('sha256').update(text).digest('hex')
}
const secret = /(?:password|passwd|secret|token|api[_ -]?key|密码|密钥|令牌)\s*["']?\s*[:=：]\s*\S+|Bearer\s+[\w.-]{8,}|https?:\/\/[^\s/]+:[^\s/]+@/i

function validate(data, now, local = false) {
  const invalid = () => fail('快照内容、字段或数量不符合要求，已停止同步。')
  if (!data || !Array.isArray(data.memories) || !Array.isArray(data.goals)
    || data.goals.length > LIMITS.goals || data.memories.length > 10000) invalid()
  const clean = normalizeSyncPayload(data, now)
  if (!isDeepStrictEqual(clean, data)) invalid()
  const { profile, memories, goals } = clean
  for (const key of ['assistantName', 'userName', 'role', 'tone', 'replyStyle', 'principles']) {
    const limit = LIMITS['profile' + key[0].toUpperCase() + key.slice(1)]
    if ((key !== 'userName' && !profile[key].trim()) || profile[key].length > limit) invalid()
  }
  const ids = new Set()
  function checkId(id) {
    if (!/^[\w-]{1,120}$/.test(id) || ids.has(id)) invalid()
    ids.add(id)
  }
  if (!date(profile.updatedAt)) invalid()
  for (const entry of [...memories, ...goals]) {
    checkId(entry.id)
    if (!date(entry.createdAt) || !date(entry.updatedAt)) invalid()
  }
  for (const m of memories) {
    if (!['proposal', 'user'].includes(m.source) || (m.confirmedAt !== undefined && !date(m.confirmedAt))) invalid()
  }
  for (const goal of goals) {
    if (goal.title.length < 2 || goal.target.trim().length < 2 || (goal.status === 'completed' && goal.progress !== 100)) invalid()
    for (const item of goal.checkIns) {
      checkId(item.id)
      if (!date(item.at) || item.minutes > 1440) invalid()
    }
  }
  const text = JSON.stringify(clean)
  if (Buffer.byteLength(text) > MAX_BYTES) invalid()
  if (!local && (looksLikeSecret(text) || secret.test(text.replaceAll('\\"', '"')))) fail('快照可能包含密码、密钥或令牌，请清理后重试。')
  return clean
}

function decode(text, now) {
  if (Buffer.byteLength(text) > MAX_BYTES) fail('快照超过 4 MiB。')
  let doc
  try { doc = JSON.parse(text) } catch { fail('无法读取快照 JSON。') }
  if (doc?.schema !== 1 || typeof doc.revision !== 'string' || !uuid.test(doc.revision)
    || typeof doc.deviceId !== 'string' || !uuid.test(doc.deviceId) || !date(doc.exportedAt)
    || Object.keys(doc).length !== 5) fail('不支持的快照版本或元数据。')
  return { ...doc, payload: validate(doc.payload, now) }
}

function changes(current, next = { memories: [], goals: [] }) {
  function compare(list, incoming) {
    const old = new Map(list.map(item => [item.id, item]))
    let added = 0
    let changed = 0
    for (const item of incoming) {
      if (!old.has(item.id)) added++
      else if (!isDeepStrictEqual(old.get(item.id), item)) changed++
      old.delete(item.id)
    }
    return { added, changed, removed: old.size }
  }
  return {
    profile: !isDeepStrictEqual(current.profile, next.profile),
    memories: compare(current.memories, next.memories), goals: compare(current.goals, next.goals),
  }
}

export function createSync({ store, now, serialized, repository = withRepository, probe = testConnection, vault, readHead }) {
  const root = dirname(store.filePath)
  const backups = join(root, 'backups')
  const lock = repositoryLock(root, vault)
  function authorize(target) {
    const binding = lock.current()
    if (binding && binding.url !== target.url) fail('本机只允许访问已绑定的仓库，请先解除绑定。')
    return binding
  }

  // Keep editable connection settings separate from the last synced revision.
  // Only validated fields are persisted, even when authentication later fails.
  const draftPath = join(root, 'sync-draft.json')
  function cleanDraft(input) {
    const target = destination({ url: input.url, branch: input.branch, privateRepo: true })
    const method = target.url.startsWith('git@') ? 'ssh' : input.method === 'token' ? 'token' : 'https'
    const username = repositoryLogin(target, input.username)
    if (username && (!/^[A-Za-z0-9_@.+-]{1,128}$/.test(username) || /^[a-f0-9]{32,}$/i.test(username))) {
      fail('请检查 Gitee 登录名，勿在用户名栏输入令牌。')
    }
    return { url: target.url, branch: target.branch, method, username }
  }
  let draft
  try { draft = cleanDraft(JSON.parse(readFileSync(draftPath, 'utf8'))) } catch { /* Optional local draft. */ }
  function saveDraft(input) {
    const next = cleanDraft(input)
    authorize(next)
    if (!isDeepStrictEqual(next, draft)) {
      const tmp = draftPath + '.' + randomUUID()
      writeFileSync(tmp, JSON.stringify(next), { mode: 0o600, flag: 'wx' })
      renameSync(tmp, draftPath)
      draft = next
    }
    return { ...next }
  }

  let pending
  let busy = false
  const watch = createSyncWatch({ root, now, store, lock, readHead, getDraft: () => draft, isBusy: () => busy })

  function status() {
    const { url, branch, revision, syncedAt, backup, digest: previous } = store.state.sync || {}
    let boundUrl, username, lockError
    try {
      const binding = lock.current()
      boundUrl = binding?.url
      username = binding?.username
    } catch (error) { lockError = error.message }
    const dirty = previous !== digest(select(store.state))
    return { watch: watch.status(dirty), keychainProtocol: 3, draft: draft && { ...draft }, boundUrl, username, lockError, url, branch, revision, syncedAt, backup, dirty }
  }

  async function backupData(name) {
    if (!/^pre-sync-\d+-[a-f0-9-]{36}\.json$/.test(name)) fail('暂无可恢复备份。')
    const file = join(backups, name)
    if ((await stat(file)).size > MAX_BYTES) fail('备份过大。')
    return validate(JSON.parse(await readFile(file, 'utf8')), now(), true)
  }

  async function preview(input) {
    pending = undefined
    const mode = input.mode
    if (!['push', 'pull', 'restore'].includes(mode)) fail('请选择同步方向。')
    const local = await serialized(() => structuredClone(select(store.state)))
    const meta = store.state.sync || {}
    let target, head, revision, incoming, binding
    if (mode === 'restore') {
      incoming = await backupData(meta.backup)
    } else {
      target = destination(input)
      binding = authorize(target)
      if (mode === 'push') validate(local, now())
      await repository(root, target, async remote => {
        head = remote.head
        watch.observed({ url: target.url, branch: target.branch, head })
        const doc = remote.text ? decode(remote.text, now()) : null
        revision = doc?.revision
        incoming = doc?.payload
        if (mode === 'pull' && !doc) fail('此分支没有快照，请先在原电脑上传。')
        const same = meta.url === target.url && meta.branch === target.branch
        if (mode === 'push' && ((same && meta.head !== head) || (!same && doc))) {
          fail('远端已有未同步的更改。请先预览拉取，确认后再上传。')
        }
      }, binding)
    }
    const id = randomUUID()
    pending = { id, mode, bindingId: binding?.id, target, head, revision, local, incoming, expires: now() + 300000 }
    return { id, mode, revision, snapshot: structuredClone(mode === 'push' ? local : incoming), changes: mode === 'push'
      ? changes(incoming || { memories: [], goals: [] }, local) : changes(local, incoming) }
  }

  async function confirm(input) {
    const plan = pending
    if (!plan || input.id !== plan.id || input.confirm !== true || now() >= plan.expires) fail('请重新预览并确认。')
    pending = undefined
    const { mode, target, local, incoming } = plan
    const checkLocal = () => {
      if (!isDeepStrictEqual(select(store.state), local)) fail('本机数据已变化，请重新预览。')
    }
    checkLocal()
    const meta = { ...store.state.sync }
    if (mode !== 'restore') {
      const binding = authorize(target)
      if (binding?.id !== plan.bindingId) fail('绑定已变化，请重新预览。')
      meta.method = binding ? 'token' : target.url.startsWith('git@') ? 'ssh' : 'https'
      meta.url = target.url
      meta.branch = target.branch
      if (!uuid.test(meta.deviceId)) meta.deviceId = randomUUID()
      await repository(root, target, async remote => {
        if (remote.head !== plan.head) {
          watch.observed({ url: target.url, branch: target.branch, head: remote.head })
          fail('远端已变化，请重新预览。')
        }
        checkLocal()
        if (mode === 'push') {
          meta.revision = randomUUID()
          const content = JSON.stringify({ schema: 1, revision: meta.revision,
            deviceId: meta.deviceId, exportedAt: new Date(now()).toISOString(), payload: validate(local, now()) })
          if (Buffer.byteLength(content) > MAX_BYTES) fail('快照超过 4 MiB。')
          if (authorize(target)?.id !== plan.bindingId) fail('绑定已变化，请重新预览。')
          meta.head = await remote.push(content)
        } else {
          meta.revision = plan.revision
          meta.head = plan.head
        }
      }, binding)
      meta.syncedAt = new Date(now()).toISOString()
      meta.digest = digest(mode === 'push' ? local : incoming)
    }
    return serialized(async () => {
      const oldMeta = store.state.sync
      const original = store.getSnapshot()
      if (mode !== 'push') {
        checkLocal()
        const backup = 'pre-sync-' + now() + '-' + randomUUID() + '.json'
        await mkdir(backups, { recursive: true, mode: 0o700 })
        await writeFile(join(backups, backup), JSON.stringify(validate(local, now(), true)), { flag: 'wx', mode: 0o600 })
        meta.backup = backup
        const kept = original.memories.filter(m => original.notes[m.id]?.local)
        const protectedIds = new Set([...kept, ...original.archive].map(m=>m.id))
        const combined = { ...incoming, memories: [...kept, ...incoming.memories.filter(m=>!protectedIds.has(m.id))] }
        validate(combined, now(), true)
        for (const row of combined.memories) store.checkCapacity(row, combined.memories)
        Object.assign(store.state, combined)
      }
      store.state.sync = meta
      try { await store.persist() } catch {
        if (mode !== 'push') store.restore(original)
        if (oldMeta) store.state.sync = oldMeta
        else delete store.state.sync
        fail(mode === 'push' ? '已上传，但本机同步状态保存失败，请重新拉取。' : '保存失败，已保留本机数据。')
      }
      if (mode !== 'restore') watch.observed(meta)
      return { mode, revision: meta.revision }
    })
  }

  async function act(action, input) {
    if (!input || typeof input !== 'object') fail('同步参数无效。')
    if (action === 'sync-options') return watch.configure(input)
    if (action === 'sync-check') {
      await watch.check(input.reason || 'manual')
      return status().watch
    }
    if (action === 'sync-draft') {
      try { return saveDraft(input) } catch (error) {
        if (error instanceof AssistantInputError) throw error
        fail('无法保存本机同步配置，请检查数据目录权限。')
      }
    }
    if (busy) fail('正在同步，请稍后再试。')
    if (['sync-bind', 'sync-unbind', 'sync-confirm'].includes(action)) watch.invalidate()
    busy = true
    try {
      if (action === 'sync-bind' && !lock.current()) saveDraft({ ...input, method: 'token' })
      if (action === 'sync-test' || (action === 'sync-preview' && input.mode !== 'restore')) {
        const binding = lock.current()
        saveDraft({ ...input, method: binding ? 'token' : input.method, username: binding?.username || input.username })
      }
      if (action === 'sync-keys') return { keys: await publicKeys() }
      if (action === 'sync-bind' || action === 'sync-unbind') {
        pending = undefined
        return action === 'sync-bind' ? await lock.bind(destination(input), input, probe) : await lock.unbind(input)
      }
      if (action === 'sync-test') {
        const target = destination(input)
        return await probe(root, target, authorize(target))
      }
      if (action === 'sync-preview') return await preview(input)
      if (action === 'sync-confirm') return await confirm(input)
      fail('无效的同步操作。')
    } catch (error) {
      if (error instanceof AssistantInputError) throw error
      fail('同步失败，请检查本机数据目录、备份文件和磁盘空间。')
    } finally { busy = false }
  }
  return { act, status, start: watch.start, beforeIsolation() {
    if (busy) fail('请等待同步完成再绑定目录。')
    pending = undefined
  } }
}
