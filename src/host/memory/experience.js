import { isAbsolute, resolve } from 'node:path'
import { AssistantInputError, LIMITS, looksLikeSecret } from '../core/store.js'
import { binding, matchRule } from '../workspace/spaces.js'

export const EXPERIENCE_LIMIT = LIMITS.memoryContent

// Higher weight keywords win when a result contains several candidate sentences.
export const EXPERIENCE_KEYWORDS = Object.freeze([
  ['解决方案', 5], ['解决办法', 5], ['解决方式', 5], ['修复方案', 5], ['处理方案', 5],
  ['solution', 5], ['fix', 5],
  ['根因', 4], ['根本原因', 4], ['root cause', 4],
  ['结论', 3], ['总结', 3], ['conclusion', 3], ['summary', 3], ['takeaway', 3],
  ['原因', 2], ['cause', 2],
  ['经验', 1], ['教训', 1], ['建议', 1], ['注意', 1],
  ['lesson', 1], ['recommendation', 1],
])

function cleanLine(line) {
  return line
    .replace(/^\s{0,3}#{1,6}\s+/, '')
    .replace(/^\s*(?:[-*+]|\d+[.)、])\s+/, '')
    .replace(/\*\*|__|`/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function normalizeResult(result) {
  return String(result ?? '')
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map(cleanLine)
    .filter(line => line.length > 0 && !line.startsWith('```'))
    .join('\n')
}

function pushSentence(list, value) {
  const text = value.replace(/\s+/g, ' ').trim()
  if (text.length > 0) list.push(text)
}

function splitSentences(text) {
  const sentences = []
  let buffer = ''
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index]
    if (char === '\n') {
      pushSentence(sentences, buffer)
      buffer = ''
      continue
    }
    buffer += char
    if ('。！？!?'.includes(char)) {
      while (index + 1 < text.length && '。！？!?'.includes(text[index + 1])) {
        index += 1
        buffer += text[index]
      }
      pushSentence(sentences, buffer)
      buffer = ''
      continue
    }
    if (char === '.') {
      const next = text[index + 1]
      if (next === undefined || /\s/.test(next)) {
        let probe = index + 1
        while (probe < text.length && /\s/.test(text[probe])) probe += 1
        const following = text[probe]
        if (following === undefined || /[A-Z0-9\u3400-\u9fff#*+-]/.test(following)) {
          pushSentence(sentences, buffer)
          buffer = ''
        }
      }
    }
  }
  pushSentence(sentences, buffer)
  return sentences
    .filter(sentence => !/^\d+[.)、]\s+.*\s·\s+\d+\s*KB$/i.test(sentence))
    .filter(sentence => !/^(?:发送\s*)?\/send\s+\d+/i.test(sentence))
    .filter(sentence => !/^任务已经结束，但工作助理没有返回(?:文本|文字)结果[。.]?$/.test(sentence))
}

function keywordWeight(sentence) {
  const lower = sentence.toLowerCase()
  let score = 0
  for (const [word, weight] of EXPERIENCE_KEYWORDS) {
    if (lower.includes(word.toLowerCase())) score += weight
  }
  return score
}

function clipDraft(text, limit) {
  if (text.length <= limit) return text
  if (limit <= 1) return text.slice(0, Math.max(0, limit))
  const end = text.slice(0, limit - 1).replace(/\s+$/, '')
  return `${end}…`
}

/**
 * Pick one short, editable experience sentence from a task result without any
 * model or network call. Sentences with solution/root-cause/conclusion keywords
 * are preferred; otherwise the first meaningful sentence is used.
 */
export function extractExperienceDraft(result, limit = EXPERIENCE_LIMIT) {
  const max = Number.isInteger(limit) && limit > 0 ? limit : EXPERIENCE_LIMIT
  const sentences = splitSentences(normalizeResult(result))
  if (sentences.length === 0) return ''
  let best = sentences[0]
  let bestScore = -1
  for (const sentence of sentences) {
    const score = keywordWeight(sentence)
    if (score > bestScore) {
      best = sentence
      bestScore = score
    }
  }
  return clipDraft(best, max)
}

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function requireTaskId(value) {
  if (typeof value === 'number' && Number.isSafeInteger(value) && value > 0) return value
  if (typeof value === 'string' && /^[1-9]\d*$/.test(value.trim())) {
    const parsed = Number(value.trim())
    if (Number.isSafeInteger(parsed)) return parsed
  }
  throw new AssistantInputError('缺少有效的任务编号。')
}

function requireTask(tasks, payload) {
  if (!isRecord(payload)) throw new AssistantInputError('请求格式无效。')
  if (!tasks || !(tasks.rows instanceof Map)) throw new AssistantInputError('任务记录暂时不可用，请稍后重试。')
  const id = requireTaskId(payload.id !== undefined ? payload.id : payload.taskId)
  const row = tasks.rows.get(id)
  if (!row) throw new AssistantInputError('找不到任务记录。', 'not_found')
  if (row.status !== 'completed') throw new AssistantInputError('只有已完成的任务可以提炼经验。')
  if (row.input || row.resource) throw new AssistantInputError('附件任务不能提炼经验。')
  const result = Array.isArray(row.delivery?.chunks) ? row.delivery.chunks.join('') : ''
  if (result.trim().length === 0) throw new AssistantInputError('该任务没有可提炼的文字结果。')
  return { id, row, result }
}

function requireContent(payload) {
  if (typeof payload.content !== 'string') throw new AssistantInputError('经验内容必须是文字。')
  const content = payload.content.trim()
  if (content.length === 0) throw new AssistantInputError('请填写经验内容。')
  if (content.length > EXPERIENCE_LIMIT) {
    throw new AssistantInputError(`经验内容不能超过 ${EXPERIENCE_LIMIT} 个字符。`)
  }
  if (content.length < 2) throw new AssistantInputError('经验内容至少需要 2 个字符。')
  if (looksLikeSecret(content)) {
    throw new AssistantInputError('这段内容看起来包含密钥或令牌，不能保存为记忆。请移除敏感信息后再试。')
  }
  return content
}

/**
 * Match the task's recorded workspace against currently bound spaces. The
 * active remote session/workspace is deliberately ignored so switching the
 * remote session cannot redirect an experience to another library.
 */
export function resolveTaskProject(store, row) {
  const state = store?.state
  if (!state || !Array.isArray(state.spaces) || state.spaces.length === 0) {
    throw new AssistantInputError('该任务目录尚未绑定工作空间，请先绑定对应目录后再提炼经验。')
  }
  if (!row || typeof row.workspace !== 'string' || !isAbsolute(row.workspace)) {
    throw new AssistantInputError('该任务目录尚未绑定工作空间，请先绑定对应目录后再提炼经验。')
  }
  let project
  try {
    project = binding(state, resolve(row.workspace))
  } catch {
    throw new AssistantInputError('该任务目录尚未绑定工作空间，请先绑定对应目录后再提炼经验。')
  }
  const rule = matchRule(state.spaces, project.cwd)
  if (!rule) throw new AssistantInputError('该任务目录尚未绑定工作空间，请先绑定对应目录后再提炼经验。')
  return { project, rule }
}

export function findTaskExperience(store, taskId) {
  const state = store?.state
  if (!state) return undefined
  const notes = state.notes && typeof state.notes === 'object' ? state.notes : {}
  const rows = [...(state.memories || []), ...(state.archive || [])]
  return rows.find(row => {
    const note = row && notes[row.id]
    if (!note) return false
    const stored = note.taskId ?? note.sourceTaskId
    return stored !== undefined && stored !== null && String(stored) === String(taskId)
  })
}

function projectInfo(project) {
  return { key: project.key, name: project.name, cwd: project.cwd }
}

export function previewTaskExperience(context, payload) {
  const { store, tasks, project } = context || {}
  const { id, row, result } = requireTask(tasks, payload)
  const { project: target } = resolveTaskProject(store, row)
  const local = typeof project?.library === 'function' ? project.library(target.key) : undefined
  const alreadySaved = Boolean(local && findTaskExperience(local.store, id))
  return {
    id,
    taskId: id,
    sourceTaskId: id,
    draft: extractExperienceDraft(result),
    limit: EXPERIENCE_LIMIT,
    local: true,
    project: projectInfo(target),
    libraryKey: target.key,
    alreadySaved,
  }
}

export async function saveTaskExperience(context, payload) {
  const { store, tasks, project, service } = context || {}
  if (!isRecord(payload)) throw new AssistantInputError('请求格式无效。')
  if (payload.confirm !== true) throw new AssistantInputError('请明确确认后再保存经验。')
  const { id, row } = requireTask(tasks, payload)
  const content = requireContent(payload)
  const { project: target, rule } = resolveTaskProject(store, row)
  // Register the project library so every bound task workspace becomes visible
  // in catalog even when no local conversation has ever used that directory.
  if (service && typeof service.act === 'function') {
    await service.act('register-project', { root: rule.path, cwd: target.cwd })
  } else {
    if (!store.state.libraries.some(p => p.key === target.key)) {
      store.state.libraries.push({ ...target })
      await store.persist()
    }
  }
  const local = typeof project?.library === 'function' ? project.library(target.key) : undefined
  if (!local || !local.service) throw new AssistantInputError('目标项目库暂时不可用，请刷新后重试。')
  const saved = await local.service.act('store-task-experience', {
    content,
    taskId: id,
    sourceTaskId: id,
  })
  const outcome = saved?.outcome || {}
  return {
    id,
    taskId: id,
    sourceTaskId: id,
    local: true,
    limit: EXPERIENCE_LIMIT,
    project: projectInfo(target),
    libraryKey: target.key,
    memory: outcome.memory,
    duplicate: Boolean(outcome.duplicate),
  }
}
