import { realpathSync, statSync } from 'node:fs'
import { isAbsolute, relative, sep, dirname, join } from 'node:path'
import { createHash } from 'node:crypto'
import { changeRule } from './rules.mjs'
import { AssistantInputError, looksLikeSecret, WorkAssistantStore } from '../core/store.js'

const modes = {
  company: '专业研发。遵循项目规范，检查兼容性、边界、安全和回归风险。不得外发项目内容。',
  personal: '快速验证。优先最小可用实现，减少依赖，验证核心流程和基本安全。',
  study: '学习研究。解释原理、取舍和验证步骤，优先使用模拟数据。',
  daily: '日常助理。简洁自然，不主动记录普通闲聊和临时查询。',
}
export function directory(path) {
  try {
    if (typeof path === 'string' && isAbsolute(path)) {
      const real = realpathSync(path)
      if (real !== sep && statSync(real).isDirectory()) return real
    }
  } catch {}
  throw new AssistantInputError('请选择存在且可访问的绝对目录，不能使用根目录。')
}

function contains(root, path) {
  const rest = relative(root, path)
  return rest !== '..' && !rest.startsWith('..' + sep) && !isAbsolute(rest)
}

export function matchRule(rules, path) {
  const candidates = rules.filter(r => contains(r.path, path))
  return candidates.sort((a,b) => Number(b.kind === 'company') - Number(a.kind === 'company')
    || b.path.length - a.path.length)[0]
}

export function configure(state, input) {
  const path = directory(input.path)
  const name = String(input.name || '').trim()
  if (!name || name.length > 40 || !Object.hasOwn(modes, input.kind)) throw new AssistantInputError('请填写空间名称并选择类型。')
  const rules = state.spaces || []
  if (rules.some(r => r.path === path)) throw new AssistantInputError('目录已绑定。')
  if (input.kind !== 'company' && matchRule(rules, path)?.kind === 'company') throw new AssistantInputError('正式项目目录内不能降低保护等级。')
  state.spaces = [...rules, { path, name, kind: input.kind }]
  if (state.reviewed === undefined) state.reviewed = false
}

export function changeSpace(state, payload, action) {
  let next
  try { next = changeRule(state.spaces || [], { ...payload, action }) }
  catch (error) { throw new AssistantInputError(error.message) }
  if (action === 'edit') {
    const edited = next.find(r=>r.path===payload.path)
    if (looksLikeSecret(edited.instructions) || looksLikeSecret(edited.name) ||
        /(?:密码|令牌|secret|token|password)\s*[:=：]/i.test(edited.instructions))
      throw new AssistantInputError('请移除工作规范中的敏感凭据。')
    for (const p of [...state.libraries, ...state.conversations.map(c=>c.project)]) {
      if (p && matchRule(next,p.cwd)===edited) p.name=edited.name
    }
  }
  state.spaces = next
}

export function binding(state, input) {
  const cwd = directory(input)
  const rule = matchRule(state.spaces, cwd)
  if (!rule) throw new AssistantInputError('请先绑定该目录或其上级目录。')
  const key = createHash('sha256').update(JSON.stringify([rule.path,rule.kind,cwd])).digest('hex')
  return { cwd, key, kind: rule.kind, name: rule.name }
}

function spaceKey(rule) {
  return createHash('sha256').update('space:' + rule.path).digest('hex')
}

function autoProject(state, path) {
  if (!state.spaces || !path) return
  try { return binding(state, path) } catch { return }
}

export function catalog(state) {
  const list = new Map()
  for (const r of state.spaces || []) {
    const key = spaceKey(r)
    list.set(key, { key, name:r.name, cwd:r.path, kind:r.kind, space:true })
  }
  for (const p of [...state.conversations.map(c=>c.project),
    autoProject(state,state.remote.workspace), ...state.libraries]) {
    if (p && /^[a-f0-9]{64}$/.test(p.key)) list.set(p.key,p)
  }
  return [...list.values()]
}

export function projectRouter(store, makeService) {
  const projects = new Map()
  function open(p) {
    if (!projects.has(p.key)) {
      const local = new WorkAssistantStore({ filePath: join(dirname(store.filePath), 'projects', p.key + '.json') })
      projects.set(p.key, { store: local, service: makeService(local), mode: modes[p.kind] })
    }
    return projects.get(p.key)
  }
  function resolve(id, hostCwd) {
    const state = store.state
    const row = state.conversations.find(c => c.id === id)
    if (!row) return
    const path = id === state.remote.sessionId ? state.remote.workspace : row.project?.cwd || hostCwd
    const p = autoProject(state, path)
    if (!p || (row.project && row.project.key !== p.key)) return
    if (hostCwd && row.project && autoProject(state, hostCwd)?.cwd !== p.cwd) return
    const rule = matchRule(state.spaces, p.cwd)
    const space = open({key:spaceKey(rule),kind:rule.kind})
    const project = open(p)
    const layers = [project.store, space.store, store]
    const mode = modes[rule.kind] + (rule.instructions ? '\n用户设置的空间工作规范：' + JSON.stringify(rule.instructions) : '')
    return { ...project, layers, mode }
  }
  resolve.library = key => {
    const p = catalog(store.state).find(p=>p.key === key)
    return p && open(p)
  }
  return resolve
}
