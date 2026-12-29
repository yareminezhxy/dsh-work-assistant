import { organizeActions, reviewPairs } from '../memory/memory.js'
import { AssistantInputError } from './store.js'
import { readFilePreview } from '../remote/file-preview.js'
import { previewTaskExperience, saveTaskExperience } from '../memory/experience.js'

const DEFAULT_MAX_BODY_BYTES = 64 * 1024
const EXPERIENCE_DRAFT_ACTION = 'task-experience-draft'
const EXPERIENCE_SAVE_ACTION = 'task-experience-save'

class HttpRequestError extends Error {
  constructor(status, message, code = 'bad_request') {
    super(message)
    this.status = status
    this.code = code
  }
}

function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function sendJson(res, status, body, extraHeaders = {}) {
  if (res.headersSent) {
    res.end()
    return
  }
  const payload = JSON.stringify(body)
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': Buffer.byteLength(payload),
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    ...extraHeaders,
  })
  res.end(payload)
}

async function readJson(req, maxBytes) {
  const declared = Number(req.headers?.['content-length'])
  if (Number.isFinite(declared) && declared > maxBytes) {
    throw new HttpRequestError(413, '请求内容过大。', 'too_large')
  }
  const chunks = []
  let size = 0
  for await (const chunk of req) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)
    size += buffer.length
    if (size > maxBytes) {
      throw new HttpRequestError(413, '请求内容过大。', 'too_large')
    }
    chunks.push(buffer)
  }
  if (size === 0) return {}
  let parsed
  try {
    parsed = JSON.parse(Buffer.concat(chunks).toString('utf8'))
  } catch {
    throw new HttpRequestError(400, '请求内容不是有效的 JSON。', 'invalid_json')
  }
  return parsed
}

/**
 * Build the authenticated Node request handler served by DSH WebServer.
 * The surrounding WebServer route is registered with auth: 'required', so
 * DSH connection trust checks and session authentication run before this code.
 */
export function createAssistantHandler(service, options = {}) {
  const maxBytes = options.maxBodyBytes ?? DEFAULT_MAX_BODY_BYTES
  const log = options.log ?? console
  return async function handler(req, res) {
    try {
      if (req.method === 'GET') {
        const state = await service.getState()
        if (options.remote) state.remoteRuntime = options.remote.snapshot()
        sendJson(res, 200, { ok: true, state })
        return
      }
      if (req.method === 'POST') {
        const contentType = req.headers?.['content-type']
        if (typeof contentType === 'string' && contentType.length > 0
          && !contentType.toLowerCase().includes('application/json')) {
          throw new HttpRequestError(415, '请使用 application/json 提交工作助理操作。', 'unsupported_media_type')
        }
        const body = await readJson(req, maxBytes)
        if (!isRecord(body)) throw new HttpRequestError(400, '请求内容必须是 JSON 对象。', 'invalid_body')
        if (body.action === 'discover-projects' && options.discover) {
          const outcome = await options.discover(body.payload?.root)
          sendJson(res, 200, { ok:true, outcome })
          return
        }
        if (body.action === 'review-pairs') {
          const key = body.payload?.library
          const target = key ? options.project?.library(key)?.service : service
          if (!target) throw new AssistantInputError('该记忆库不可用。')
          const snapshot = await target.getState()
          const outcome = reviewPairs(snapshot).map(pair=>({...pair,
            original:pair.ids.map(id=>snapshot.memories.find(m=>m.id===id).content)}))
          sendJson(res,200,{ok:true,outcome})
          return
        }
        if (body.action === 'inspect-memory') {
          sendJson(res, 200, { ok:true, context:options.inspect?.(body.payload?.id) || null })
          return
        }
        if (body.action === 'project-memory') {
          const { id, action, input } = body.payload || {}
          const local = options.project?.library(id)
          if (!local || ![...organizeActions,'list','add-memory','confirm-memory','delete-memory','update-memory','promote-memory','purge-expired'].includes(action))
            throw new AssistantInputError('项目不可用或操作不支持。')
          const result = action === 'list' ? { state: await local.service.getState() } : await local.service.act(action, input)
          sendJson(res, 200, { ok: true, ...result })
          return
        }
        if (body.action === 'preview-local-file') {
          const payload = isRecord(body.payload) ? body.payload : {}
          const preview = readFilePreview(payload.path)
          sendJson(res, 200, { ok: true, preview })
          return
        }
        if (body.action === EXPERIENCE_DRAFT_ACTION || body.action === EXPERIENCE_SAVE_ACTION) {
          const payload = body.payload ?? {}
          const context = {
            store: options.store ?? options.remote?.store,
            tasks: options.tasks ?? options.remote?.tasks,
            project: options.project,
            service,
          }
          if (body.action === EXPERIENCE_SAVE_ACTION) {
            const outcome = await saveTaskExperience(context, payload)
            const state = await service.getState()
            if (options.remote) state.remoteRuntime = options.remote.snapshot()
            sendJson(res, 200, { ok: true, state, outcome })
            return
          }
          const outcome = previewTaskExperience(context, payload)
          const state = await service.getState()
          if (options.remote) state.remoteRuntime = options.remote.snapshot()
          sendJson(res, 200, { ok: true, state, outcome })
          return
        }
        if (body.action === 'store-task-experience') {
          throw new AssistantInputError('不支持的工作助理操作。')
        }
        if (options.remote && typeof body.action === 'string' && body.action.startsWith('remote-')) {
          const outcome = await options.remote.act(body.action, body.payload ?? {})
          if (body.action === 'remote-task-list' || body.action === 'remote-task-detail') {
            sendJson(res, 200, { ok: true, outcome, warning: options.remote.tasks.warning })
            return
          }
          const state = await service.getState()
          state.remoteRuntime = options.remote.snapshot()
          sendJson(res, 200, { ok: true, state, outcome: outcome === undefined ? null : outcome })
          return
        }
        const result = await service.act(body.action, body.payload ?? {})
        if (body.action === 'update-conversation' && body.payload?.acceptedText && options.capture) {
          try {
            const saved = await options.capture(body.payload.id,body.payload.acceptedText,'chat')
            if (saved) {
              result.outcome.capture = saved
              result.state = await service.getState()
            }
          } catch (err) {
            result.outcome.captureError = err instanceof AssistantInputError ? err.message : '本次记忆未保存。'
          }
        }
        if (options.remote) result.state.remoteRuntime = options.remote.snapshot()
        sendJson(res, 200, { ok: true, state: result.state, outcome: result.outcome })
        return
      }
      sendJson(res, 405, { ok: false, error: '只支持 GET 和 POST。', code: 'method_not_allowed' }, { allow: 'GET, POST' })
    } catch (error) {
      if (error instanceof HttpRequestError) {
        sendJson(res, error.status, { ok: false, error: error.message, code: error.code })
        return
      }
      if (error instanceof AssistantInputError) {
        const status = error.code === 'not_found' ? 404 : 400
        sendJson(res, status, { ok: false, error: error.message, code: error.code })
        return
      }
      if (log && typeof log.error === 'function') log.error('[work-assistant] request failed', error)
      sendJson(res, 500, { ok: false, error: '工作助理暂时遇到内部错误，请稍后重试。', code: 'internal_error' })
    }
  }
}
