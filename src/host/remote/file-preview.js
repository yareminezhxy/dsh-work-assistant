import { closeSync, openSync, readSync, statSync } from 'node:fs'
import { basename, extname } from 'node:path'
import { AssistantInputError } from '../core/store.js'

export const PREVIEW_MAX_BYTES = 256 * 1024

/** Text-like extensions that are safe to show read-only inside the chat panel. */
export const PREVIEW_EXTENSIONS = new Set([
  'txt', 'text', 'md', 'markdown', 'json', 'jsonl', 'yaml', 'yml', 'toml',
  'csv', 'tsv', 'log', 'ini', 'conf', 'cfg', 'properties',
  'js', 'mjs', 'cjs', 'jsx', 'ts', 'tsx', 'py', 'java', 'kt', 'swift',
  'go', 'rb', 'rs', 'c', 'h', 'cpp', 'hpp', 'cs', 'php', 'sh', 'zsh',
  'bash', 'sql', 'xml', 'html', 'htm', 'css', 'scss', 'less', 'vue',
  'svelte', 'gradle', 'diff', 'patch',
])

export function canPreviewFilePath(filePath) {
  if (typeof filePath !== 'string' || filePath.length === 0) return false
  return PREVIEW_EXTENSIONS.has(extname(filePath).slice(1).toLowerCase())
}

/**
 * Read a bounded, read-only text preview from a local regular file. This is
 * intentionally separate from desktopFiles.open: it never launches a program
 * and therefore works for files DSH's filesystem bindings cannot open in an app.
 */
export function readFilePreview(filePath) {
  if (typeof filePath !== 'string' || filePath.length === 0 || filePath.length > 4096) {
    throw new AssistantInputError('文件路径无效。')
  }
  if (!canPreviewFilePath(filePath)) {
    throw new AssistantInputError('这种文件类型暂不支持内嵌预览，请使用“用系统应用打开”。', 'unsupported_preview')
  }
  let stat
  try {
    stat = statSync(filePath)
  } catch {
    throw new AssistantInputError('无法读取文件：文件不存在或没有读取权限。', 'not_found')
  }
  if (!stat.isFile()) throw new AssistantInputError('只能预览普通文件。')
  const size = Math.min(stat.size, PREVIEW_MAX_BYTES)
  const buffer = Buffer.alloc(size)
  let fd
  try {
    fd = openSync(filePath, 'r')
    let offset = 0
    while (offset < size) {
      const count = readSync(fd, buffer, offset, size - offset, offset)
      if (count <= 0) break
      offset += count
    }
    if (offset < size) buffer.fill(0, offset)
  } catch {
    throw new AssistantInputError('无法读取这个文件，请确认文件仍然存在且可读。', 'not_found')
  } finally {
    if (fd !== undefined) {
      try { closeSync(fd) } catch {}
    }
  }
  if (buffer.includes(0)) {
    throw new AssistantInputError('这个文件包含二进制内容，暂不支持内嵌预览，请使用“用系统应用打开”。', 'unsupported_preview')
  }
  let text = buffer.toString('utf8')
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1)
  return {
    path: filePath,
    name: basename(filePath),
    size: stat.size,
    truncated: stat.size > PREVIEW_MAX_BYTES,
    modifiedAt: Number.isFinite(stat.mtimeMs) ? new Date(stat.mtimeMs).toISOString() : '',
    text,
  }
}
