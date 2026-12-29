import { opendir, readFile } from 'node:fs/promises'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { AssistantInputError } from '../core/store.js'
import { binding, catalog, directory, matchRule } from './spaces.js'

const markers = new Set(['.git', '.hg', '.svn', '.idea', 'pom.xml', 'build.gradle', 'build.gradle.kts',
  'settings.gradle', 'settings.gradle.kts', 'package.json', 'pnpm-workspace.yaml', 'go.mod', 'Cargo.toml',
  'pyproject.toml', 'requirements.txt', 'setup.py', 'composer.json', 'Gemfile', 'CMakeLists.txt', 'Package.swift'])
const ignore = new Set(['node_modules','vendor','target','build','dist','out','coverage','venv','__pycache__','Pods'])
const invalid = message => { throw new AssistantInputError(message) }

function workspace(state, root) {
  const rule = state.spaces?.find(r=>r.path === root)
  if (!rule || directory(root) !== root) invalid('工作空间不可用，请检查目录。')
  return rule
}

export function registerProject(state, input) {
  const rule = workspace(state, input.root)
  if (typeof input.cwd !== 'string' || !input.cwd.trim()) invalid('请输入已有项目的相对或绝对路径。')
  const project = binding(state, resolve(rule.path, input.cwd.trim()))
  if (matchRule(state.spaces, project.cwd) !== rule || (input.key && input.key !== project.key))
    invalid('该目录不属于当前空间或路径已变化，请切换空间或刷新。')
  let row = state.libraries.find(p=>p.key === project.key)
  if (!row) {
    row = project
    state.libraries.push(row)
  }
  if (typeof input.pinned === 'boolean') row.pinned = input.pinned
  return { ...row }
}

// Enumerate names only. Never traverse symlinks, dependency trees or other workspaces.
async function inspect(path, descend) {
  const children = []
  let marker
  const dir = await opendir(path)
  for await (const item of dir) {
    if (item.isSymbolicLink()) continue
    if (markers.has(item.name) || /\.(sln|csproj|xcodeproj|iml)$/.test(item.name)) marker = true
    if (descend && item.isDirectory() && !item.name.startsWith('.') && !ignore.has(item.name))
      children.push(join(path,item.name))
    if (!descend && marker) break
  }
  return { children, marker }
}

// Counts come only from the plugin's own local JSON, never from the workspace.
async function count(filePath,key) {
  try {
    const data = JSON.parse(await readFile(join(dirname(filePath),'projects',key+'.json'),'utf8'))
    return data.memories.length
  } catch (error) { return error.code === 'ENOENT' ? 0 : null }
}

export async function discoverProjects(store, root) {
  const state = store.getSnapshot()
  const rule = workspace(state, root)
  const saved = new Map(catalog(state).filter(p=>!p.space).map(p=>[p.key,p]))
  const recents = new Map()
  for (const c of state.conversations) if (c.project) {
    const time = Date.parse(c.updatedAt)
    recents.set(c.project.key, Math.max(time,recents.get(c.project.key)||0))
  }
  const rows = new Map()
  let skipped = 0
  const queue = [{path:root,depth:0}]
  const budget = 500
  function include(p, plain = false) {
    rows.set(p.key,{...p, label:relative(root,p.cwd) || basename(root), plain,
      pinned:!!saved.get(p.key)?.pinned, recent:recents.get(p.key)||0, count:0})
  }
  let i = 0
  for (; i < queue.length && i < budget; i++) {
    const {path,depth} = queue[i]
    if (matchRule(state.spaces,path) !== rule) continue
    try {
      if (directory(path) !== path) continue
      const {children,marker} = await inspect(path,depth < 2)
      if (marker || depth===1) include(binding(state,path), !marker)
      if (depth===0 || !marker) {
        for (const child of children.sort()) queue.push({path:child,depth:depth+1})
      }
    } catch {
      if (!depth) invalid('无法读取工作空间目录，请检查访问权限。')
      skipped++
    }
  }
  for (const p of saved.values()) {
    if (matchRule(state.spaces,p.cwd) !== rule) continue
    try {
      if (binding(state,p.cwd).key !== p.key) continue
      include(p)
    } catch { /* Missing libraries remain accessible from the historical list. */ }
  }
  for (const row of rows.values()) {
    if (saved.has(row.key)) row.count = await count(store.filePath,row.key)
  }
  const items = [...rows.values()].sort((a,b)=>Number(b.pinned)-Number(a.pinned)
    || b.recent-a.recent || Number(a.plain)-Number(b.plain) || a.label.localeCompare(b.label,'zh-CN'))
  return {items,skipped,truncated:i < queue.length}
}
