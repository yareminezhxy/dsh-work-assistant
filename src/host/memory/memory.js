import { AssistantInputError } from '../core/store.js'

const fail = message => { throw new AssistantInputError(message) }
export const organizeActions = ['restore-content', 'memory-limits', 'archive-memory', 'restore-memory', 'merge-memory', 'undo-merge', 'annotate-memory', 'erase-archive']

export function parseTags(text) {
  return [...new Set(text.split(/[，,\s]+/).filter(Boolean))].slice(0,8).map(x=>x.slice(0,24))
}

export function organize(store, action, input) {
  const { archive, notes, memories } = store.state
  const stamp = new Date(store.now()).toISOString()
  function active(id) {
    const row = memories.find(m => m.id === id && m.status === 'active')
    if (!row) fail('记忆已变化，请刷新后再试。')
    return row
  }
  function archiveOne(id) {
    active(id)
    archive.unshift({ ...store.deleteMemory(id), archivedAt: stamp })
  }
  function restore(id) {
    const i = archive.findIndex(m => m.id === id)
    if (i < 0) fail('原记录已移除，无法恢复。')
    const { archivedAt, ...row } = archive[i]
    if (memories.some(m => m.id === id || (!store.isExpired(m) && m.content.trim().toLowerCase() === row.content.trim().toLowerCase())))
      fail('已有相同记忆，请先确认当前内容。')
    store.checkCapacity(row)
    archive.splice(i, 1)
    memories.push(row)
  }
  const { id } = input
  if (action === 'restore-content') {
    const current = memories.find(m=>m.id===id)
    const version = notes[id]?.history?.find(v=>v.key===input.key)
    if (!current || !version || current.content !== input.expected) fail('记忆已变化，请刷新后重新选择版本。')
    const restored = store.updateMemory(id,{content:version.content,restoring:true})
    // A previously local version must not become eligible for upload on restore.
    notes[id].local = true
    return restored
  }
  if (action === 'memory-limits') store.setMemoryLimits(input)
  if (action === 'archive-memory') archiveOne(id)
  if (action === 'restore-memory') restore(id)
  if (action === 'erase-archive') {
    const i = archive.findIndex(m => m.id === id)
    if (i < 0) fail('找不到归档。')
    archive.splice(i, 1)
    delete notes[id]
  }
  if (action === 'annotate-memory') {
    if (!memories.some(m => m.id === id)) fail('记忆不存在。')
    const note = notes[id] ||= {}
    if (typeof input.pinned === 'boolean') note.pinned = input.pinned
    if (typeof input.tags === 'string') note.tags = parseTags(input.tags)
    if (typeof input.local === 'boolean') note.local = input.local
  }
  if (action === 'merge-memory') {
    if (!Array.isArray(input.ids) || new Set(input.ids).size < 2 || input.ids.length > 20) fail('请选择 2 至 20 条生效记忆。')
    const rows = input.ids.map(active)
    if (input.expected && rows.some((row,i)=>row.content!==input.expected[i])) fail('原文已变化，请重新预览。')
    const first = rows[0]
    if (rows.some(m => store.isExpired(m) || m.scope !== first.scope || m.expiresAt !== first.expiresAt))
      fail('请合并期限相同的生效记忆，避免延长短期信息的有效期。')
    for (const m of rows) archiveOne(m.id)
    const result = store.remember({ content: input.content, category: first.category, scope: first.scope,
      expiresAt: first.expiresAt, importance: Math.max(...rows.map(m=>m.importance)) })
    if (result.duplicate) fail('合并内容与已有记忆重复。')
    notes[result.memory.id] = { method:'合并', parents: input.ids.slice(), mergedAt: stamp,
      local: rows.some(m=>notes[m.id]?.local), pinned: rows.some(m=>notes[m.id]?.pinned),
      tags: [...new Set(rows.flatMap(m=>notes[m.id]?.tags || []))].slice(0,8) }
    return result.memory
  }
  if (action === 'undo-merge') {
    active(id)
    const note = notes[id]
    if (!note?.parents || note.reverted) fail('该合并不可撤销。')
    archiveOne(id)
    for (const parent of note.parents) restore(parent)
    note.reverted = true
  }
  store.state.meta.updatedAt = stamp
}

export function scenario(text) {
  return [
    [/排查|异常|报错|错误|bug|debug/i,'排障'], [/架构|设计|方案/,'设计'], [/开发|实现|代码|重构|测试/,'开发'],
    [/周报|管理|会议|进度/,'管理'], [/学习|解释|原理/,'学习'], [/搜索|查一下|检索|查询/,'检索'],
  ].find(([re])=>re.test(text))?.[1] || '日常'
}

const categories = { 排障:['experience','project'], 设计:['decision','rule'], 开发:['rule','project','decision'],
  管理:['goal','project'], 学习:['knowledge','goal'], 检索:['knowledge'], 日常:['preference','habit'] }

function scored(memories, notes, text, strict, scene) {
  const query = text.toLowerCase().trim().slice(0,300)
  const terms = new Set(query.match(/[a-z0-9_-]+|[\u3400-\u9fff]+/g)?.flatMap(word =>
    word.length > 2 && /^[\u3400-\u9fff]/.test(word) ? Array.from(word.slice(1), (_,i)=>word.slice(i,i+2)) : [word]))
  return memories.map(m => {
    const note = notes?.[m.id]
    const hay = [m.content,...(note?.tags || [])].join(' ').toLowerCase()
    const hits = [...terms].filter(term => hay.includes(term)).length
    const match = query && hay.includes(query) ? 20 : Math.min(15,hits*3)
    const score = match + (note?.pinned ? 8 : 0) + (categories[scene]?.includes(m.category) ? 4 : 0) + m.importance
    const reason = [note?.pinned && '置顶',match && '关键词匹配',categories[scene]?.includes(m.category) && scene+'相关'].filter(Boolean).join(' · ') || '重要度与更新时间'
    return { m, score, match, reason }
  }).filter(row=>!strict || row.match).sort((a,b)=>b.score-a.score || Date.parse(b.m.updatedAt)-Date.parse(a.m.updatedAt))
}

export function rank(memories, notes, text, strict = false, scene = scenario(text)) {
  return scored(memories, notes, text, strict, scene).map(row=>row.m)
}

export function chooseContext(layers, text, override) {
  const scene = Object.hasOwn(categories, override) ? override : scenario(text)
  const items = layers.flatMap((layer, index) => {
    const scope = ['通用','空间','项目'][layers.length - 1 - index]
    return scored(layer.activeMemories(), layer.state.notes, text, false, scene)
      .filter(row => row.match || layer.state.notes[row.m.id]?.pinned ||
        ['preference','habit','background'].includes(row.m.category) ||
        categories[scene].includes(row.m.category) ||
        (scope !== '通用' && !['日常','检索'].includes(scene) && row.m.category === 'rule'))
      .map(row=>({ ...row, layer, scope, score:row.score + layers.length - index }))
  }).sort((a,b)=>b.score-a.score || Date.parse(b.m.updatedAt)-Date.parse(a.m.updatedAt))
  return { scene, items:items.slice(0,10) }
}

// Bounded inverted index. Candidate pairs never cross a library or expiry boundary.
export function reviewPairs(state) {
  const postings = new Map()
  const pairs = []
  const now = Date.parse(state.serverTime)
  for (const row of state.memories) {
    if (row.status !== 'active' || (row.expiresAt && Date.parse(row.expiresAt) <= now)) continue
    const text = row.content.normalize('NFKC').toLowerCase().replace(/[\p{P}\s]/gu,'')
      .replace(/^(?:用户|我)(?:比较|更)?(?:喜欢|偏好|希望|习惯)/,'')
      .replace(/简洁|简短|精简/g,'简短').replace(/先给结论|先说结论|先看结论/g,'结论先行')
    if (text.length < 4) continue
    const grams = new Set(Array.from(text.slice(1),(_,i)=>text.slice(i,i+2)))
    const candidates = new Map()
    const current = {row,size:grams.size}
    for (const gram of grams) {
      const key = [row.scope,row.expiresAt || '',gram].join('|')
      const bucket = postings.get(key) || []
      for (const other of bucket) candidates.set(other,(candidates.get(other)||0)+1)
      bucket.push(current)
      if (bucket.length>24) bucket.shift()
      postings.set(key,bucket)
    }
    for (const [other, common] of candidates) {
      const score = 2*common/(grams.size+other.size)
      if (common<3 || score<0.58) continue
      const left = other.row
      const values = s=>s.match(/\d+(?:\.\d+)?/g)?.join(',') || ''
      const negated = s=>/不|禁止|避免|拒绝|无需|勿|不能|never|\bnot\b/i.test(s)
      const conflict = negated(left.content)!==negated(row.content) || values(left.content)!==values(row.content)
      pairs.push({ids:[left.id,row.id],score:Math.round(score*100),conflict})
    }
  }
  return pairs.sort((a,b)=>b.score-a.score).slice(0,12)
}
