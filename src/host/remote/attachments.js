import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { constants } from 'node:fs'
import { lstat, mkdir, mkdtemp, open, readdir, realpath, rm, writeFile } from 'node:fs/promises'
import { basename, extname, join, resolve, sep } from 'node:path'
import { tmpdir } from 'node:os'
import { createHash, randomUUID } from 'node:crypto'
import { AssistantInputError } from '../core/store.js'

export const MAX_ATTACHMENT = 20 * 1024 * 1024
const documents = new Set(['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'csv', 'tsv', 'md', 'json'])
const images = new Set(['jpg', 'jpeg', 'png', 'gif', 'webp'])
const fail = message => { throw new AssistantInputError(message) }
const extension = name => extname(name).slice(1).toLowerCase()
const hash = data => createHash('sha256').update(data).digest('hex')
const validName = name => typeof name === 'string' && name.length > 0 && !name.startsWith('.')
  && !/[\x00-\x1f\x7f/\\:\u202a-\u202e\u2066-\u2069]/.test(name) && Buffer.byteLength(name) <= 200

function imageType(data) {
  const start = data.subarray(0, 12)
  if (start.toString('hex').startsWith('89504e470d0a1a0a')) return 'png'
  if (start.toString('hex').startsWith('ffd8ff')) return 'jpg'
  if (/^GIF8[79]a/.test(start.toString('latin1'))) return 'gif'
  if (/^RIFF....WEBP/s.test(start.toString('latin1'))) return 'webp'
  return ''
}

function checkType(name, data) {
  const ext = extension(name)
  if (!validName(name) || (!documents.has(ext) && !images.has(ext))) fail('仅支持常见图片、PDF、Office 文档及文本表格。')
  if (images.has(ext) && imageType(data) !== (ext === 'jpeg' ? 'jpg' : ext)) fail('图片格式与扩展名不符。')
  if (['txt', 'md', 'json', 'csv', 'tsv'].includes(ext) && data.includes(0)) fail('文本附件包含二进制内容。')
  return images.has(ext) ? 'image' : 'file'
}

async function readRegular(path, root) {
  const actual = await realpath(path)
  if (!actual.startsWith(root + sep) || actual !== path) fail('附件路径无效或包含符号链接。')
  const fd = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK)
  try {
    const stat = await fd.stat()
    if (!stat.isFile() || stat.nlink !== 1 || !stat.size || stat.size > MAX_ATTACHMENT) fail('只支持非空普通文件，单个附件最多 20 MiB。')
    const data = Buffer.alloc(stat.size)
    let offset = 0
    while (offset < data.length) {
      const { bytesRead } = await fd.read(data, offset, data.length - offset, offset)
      if (!bytesRead) fail('文件正在变化，请重新生成。')
      offset += bytesRead
    }
    return data
  } finally { await fd.close() }
}

async function bucket(workspace, kind, id, create = false) {
  if (!Number.isSafeInteger(id) || id <= 0) fail('无效任务编号。')
  const root = await realpath(workspace)
  const parent = join(root, 'Feishu-' + kind)
  const path = join(parent, String(id))
  for (const part of [parent, path]) {
    if (create) {
      try { await mkdir(part, { mode: 0o700 }) } catch (e) { if (e.code !== 'EEXIST') throw e }
    }
    if (!(await lstat(part)).isDirectory() || await realpath(part) !== part) fail('附件目录不能是链接。')
  }
  return path
}

export async function stageIncoming(workspace, id, resource, gateway, signal) {
  const temp = await realpath(await mkdtemp(join(tmpdir(), 'wa-receive-')))
  try {
    const downloaded = await gateway.downloadAttachment({ ...resource, cwd: temp, signal })
    const file = resolve(temp, downloaded.path)
    const data = await readRegular(file, temp)
    const image = imageType(data)
    if (resource.type === 'image' && !image) fail('暂不支持此图片格式，请发送 PNG、JPEG、GIF 或 WebP。')
    const name = resource.type === 'image' ? 'image.' + image : (resource.name || downloaded.name || basename(file))
    const type = checkType(name, data)
    const dir = await bucket(workspace, 'Inbox', id, true)
    signal.throwIfAborted()
    const path = join(dir, name)
    try { await writeFile(path, data, { mode: 0o600, flag: 'wx' }) } catch (error) {
      if (error.code !== 'EEXIST' || !(await readRegular(path, dir)).equals(data)) fail('无法保存附件或同名文件已变更。')
    }
    return { name, type, size: data.length, digest: hash(data) }
  } finally { await rm(temp, { recursive: true, force: true }) }
}

export async function inputPath(row) {
  const dir = await bucket(row.workspace, 'Inbox', row.id)
  if (!validName(row.input.name)) fail('附件名称无效。')
  const path = join(dir, row.input.name)
  if (hash(await readRegular(path, dir)) !== row.input.digest) fail('原附件已变化，请重新发送。')
  return path
}

export async function createOutput(workspace, id) {
  const parent = await bucket(workspace, 'Outbox', id, true)
  return mkdtemp(join(parent, 'run-'))
}

export async function collectOutputs(dir) {
  if (await realpath(dir) !== dir) fail('成果目录不可用。')
  const files = []
  let skipped = 0
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue
    try {
      if (files.length >= 10 || !entry.isFile() || !validName(entry.name)) throw new Error()
      const data = await readRegular(join(dir, entry.name), dir)
      const type = checkType(entry.name, data)
      files.push({ name: entry.name, size: data.length, type, digest: hash(data) })
    } catch { skipped++ }
  }
  return { files, skipped }
}

// Take an immutable copy of the exact result listed to the user. No path
// supplied by the phone or by the model is ever passed to the CLI.
export async function sendOutput(row, number, gateway, chatId, signal, preview = false) {
  const file = row.files?.[number - 1]
  if (!file || !validName(file.name) || !/^run-[a-zA-Z0-9]+$/.test(row.outputDir)) fail('未找到该成果。')
  const parent = await bucket(row.workspace, 'Outbox', row.id)
  const dir = join(parent, row.outputDir)
  const data = await readRegular(join(dir, file.name), dir)
  if (hash(data) !== file.digest) fail('成果文件已变化，请重新生成后再发送。')
  const type = checkType(file.name, data)
  if (preview && type !== 'image') {
    if (!['txt', 'md', 'json', 'csv', 'tsv'].includes(extension(file.name))) {
      return sendThumbnail(data, extension(file.name), row.id, number, gateway, chatId, signal)
    }
    let text
    try {
      text = new TextDecoder('utf-8', { fatal: true }).decode(data.subarray(0, 8192), { stream: data.length > 8192 })
    } catch { fail('无法预览非 UTF-8 文本，请获取原件。') }
    const chars = Array.from(text)
    const suffix = chars.length > 1500 || data.length > 8192 ? '　（已截断）' : ''
    signal.throwIfAborted()
    return gateway.sendMessage({ chatId, signal, idempotencyKey: randomUUID(),
      text: ['预览 · ' + file.name + suffix, chars.slice(0, 1500).join('') || '（空文件）',
        '/send ' + row.id + ' ' + number + ' 获取原件'].join('\n') })
  }
  const cwd = await mkdtemp(join(tmpdir(), 'wa-send-'))
  try {
    await writeFile(join(cwd, file.name), data, { mode: 0o600, flag: 'wx' })
    signal.throwIfAborted()
    await gateway.sendAttachment({ chatId, type, cwd, name: file.name, signal, idempotencyKey: randomUUID() })
  } finally { await rm(cwd, { recursive: true, force: true }) }
}


// Render only the verified bytes, with a neutral name and no neighbouring files.
async function sendThumbnail(data, ext, id, number, gateway, chatId, signal) {
  const unavailable = () => fail('无法生成文档预览。发送 /send ' + id + ' ' + number + ' 获取原件。')
  if (process.platform !== 'darwin') unavailable()
  const cwd = await realpath(await mkdtemp(join(tmpdir(), 'wa-preview-')))
  const source = 'document.' + ext
  const name = source + '.png'
  try {
    try {
      signal.throwIfAborted()
      await writeFile(join(cwd, source), data, { mode: 0o600, flag: 'wx' })
      await promisify(execFile)('/usr/bin/qlmanage', ['-t', '-s', '1600', '-o', cwd, join(cwd, source)],
        { cwd, signal, timeout: 15000, maxBuffer: 65536 })
      const png = await readRegular(join(cwd, name), cwd)
      if (imageType(png) !== 'png') unavailable()
    } catch {
      signal.throwIfAborted()
      unavailable()
    }
    await rm(join(cwd, source))
    signal.throwIfAborted()
    await gateway.sendAttachment({ chatId, type: 'image', name, cwd, signal, idempotencyKey: randomUUID() })
  } finally {
    await rm(cwd, { recursive: true, force: true })
  }
}
