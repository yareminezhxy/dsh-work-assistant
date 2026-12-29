import { realpathSync } from 'node:fs'
import { queryFor,rankHistory,quoteHistory } from './recall.js'
import { AssistantInputError, looksLikeSecret } from '../core/store.js'
import { buildRollingSummary, extractAssistantText, extractUserText } from './rolling.js'

const timeout = () => AbortSignal.timeout(5000)
function check(ok, message = '会话状态已变化，请重新预览。') {
  if (!ok) throw new AssistantInputError(message)
}

export function highUsage(records) {
  const messages = records.map(r=>r.event).filter(e=>e?.type?.endsWith('/message')).slice(-6)
  return messages.length === 6 && messages.every((e,i)=>{
    if (!(i%2)) return e.type === 'user/message' && e.data?.source?.kind === 'user'
    const u = e.data?.usage
    const parts = [u?.inputTokens,u?.cacheReadTokens,u?.cacheWriteTokens]
    return e.type === 'assistant/message' && e.data?.message?.content?.every(b=>b.type==='text')
      && parts.every(n=>Number.isSafeInteger(n) && n>=0) && parts.reduce((a,b)=>a+b,0)>16384
  })
}

export class Continuity {
  constructor(host) { this.host = host }
  get remote() { return this.host.store.state.remote }

  current(id) {
    check(id && id===this.remote.sessionId && this.host.store.hasConversation(id))
    return this.remote
  }

  async idle(sc,sessionId,cursor) {
    const s = await sc.state({sessionId},timeout())
    check(Number.isSafeInteger(s.cursor) && !s.running && !s.queue?.length && !s.pendingInput?.length,
      '会话正在执行、排队或等待确认，请稍后再试。')
    check(cursor===undefined || s.cursor===cursor)
    return s.cursor
  }

  async preview(sessionId) {
    const r = this.current(sessionId)
    await this.host.validateNativeForTask()
    const sc = this.host.getSessionController()
    const cursor = await this.idle(sc,sessionId)
    const page = await sc.events({address:{kind:'session',sessionId},throughSeq:cursor,maxMessages:80},timeout())
    this.current(sessionId)
    check(Array.isArray(page.records))
    const result = buildRollingSummary(page.records,r.handoff?.summary)
    return {sessionId,cursor,...result,partial:!!page.hasMore,high:highUsage(page.records)}
  }

  async recall(sessionId,text,bindingId) {
    const r=this.remote
    const allowed=()=>this.remote===r && r.sessionId===sessionId && r.recall && !this.rotating &&
      r.bindings.length<=1 && (!bindingId || this.host.isBound(bindingId))
    if (!allowed()) return ''
    const query=queryFor(text)
    if (!query) return ''
    try {
      const limit=Math.min(6,r.segments.length-r.recallFloor)
      if (limit<=0) return ''
      const list=r.workspaceId?null:await this.host.getSessionController().list({},AbortSignal.timeout(1500))
      const floor=r.recallFloor
      const pages=await Promise.all(Array.from({length:Math.max(0,limit)},async (_,index)=>{
        try {
          const {entries}=await this.history({sessionId,index},true,list)
          return {entries,segment:r.segments.length-index}
        } catch { return {entries:[]} }
      }))
      return allowed() && r.recallFloor===floor?quoteHistory(rankHistory(query,pages)):''
    } catch { return '' }
  }

  async history({sessionId,index,beforeSeq},search=false,list=null) {
    const r = this.current(sessionId)
    check(Number.isSafeInteger(index) && !!r.segments[index])
    const id = r.segments[index]
    check(beforeSeq===undefined || Number.isSafeInteger(beforeSeq) && beforeSeq>=0)
    const binding=await this.host.validateNativeForTask()
    if (binding) check(new Set(binding.workspace.sessionIds).has(id),'该段已移出工作区。')
    else if (search) {
      const row=list.items.find(s=>s.sessionId===id)
      check(row && !row.archived && realpathSync(row.cwd)===realpathSync(r.workspace),'目录已变化。')
    }
    const registry=this.host.getWorkspaceRegistryService()
    if (binding || registry?.archivedSessionIds) check(!this.host.isArchivedSession(registry,binding?.workspace,id),'该段已归档。')
    const page = await this.host.getSessionController().events({
      address:{kind:'session',sessionId:id},maxMessages:search?80:30,...(beforeSeq===undefined?{}:{beforeSeq})
    },search?AbortSignal.timeout(1500):timeout())
    check(this.current(sessionId).segments[index]===id)
    const entries = []
    for (const {event:e} of page.records) {
      if (!e?.data) continue
      const user = e.type==='user/message' && e.data.source?.kind==='user'
      if (!user && e.type!=='assistant/message') continue
      const text = user ? extractUserText(e.data) : extractAssistantText(e.data)
      if (text && Number.isSafeInteger(e.seq) && (beforeSeq==null || e.seq<beforeSeq))
        entries.push({role:user?'user':'assistant',text,seq:e.seq,time:e.time})
    }
    const first = page.records.find(r=>Number.isSafeInteger(r.event?.seq))?.event.seq
    return {entries:[...new Map(entries.map(e=>[e.seq,e])).values()].sort((a,b)=>a.seq-b.seq),beforeSeq:page.hasMore && first>=0 && first<(beforeSeq??Infinity)?first:null}
  }

  guard(id,auto) {
    const h = this.host
    const r = this.current(id)
    h.assertWorkspaceChangeAllowed(true)
    check(!h.projects.isDesktop(r.workspace) && !r.pendingSession && ![...h.pending.values()].some(p=>p.sessionId===id && !p.consumed))
    check(!auto || r.autoContext && r.enabled)
    check(![...h.tasks.rows.values()].some(t=>t.sessionId===id && ['uncertain','undelivered','waiting'].includes(t.status)))
    return r
  }

  async rotate({sessionId:id,cursor,summary},auto=false) {
    check(!this.rotating && Number.isSafeInteger(cursor))
    check(typeof summary==='string' && summary.trim() && summary.length<=1200 && !looksLikeSecret(summary),
      '请填写 1 至 1200 字的背景，并移除敏感凭据。')
    this.rotating = true
    const h = this.host
    try {
      const r = this.guard(id,auto)
      const sc = h.getSessionController()
      const binding = await h.validateNativeForTask()
      const known = new Set(binding?.workspace.sessionIds)
      await this.idle(sc,id,cursor)
      this.guard(id,auto)
      // Journal automatic attempts before the non-idempotent host call.
      if (auto) {
        r.autoAttempt = id
        await h.store.persist()
        this.guard(id,true)
        await this.idle(sc,id,cursor)
        this.guard(id,true)
      }
      const {sessionId:next} = await sc.create(r.workspaceId ? {workspaceId:r.workspaceId} : {cwd:r.workspace})
      check(typeof next==='string' && next && !known.has(next) && !h.store.hasConversation(next) && !r.segments.includes(next))
      const verified = await h.validateNativeForTask()
      if (verified) check(new Set(verified.workspace.sessionIds).has(next) &&
        !h.isArchivedSession(h.getWorkspaceRegistryService(),verified.workspace,next))
      await this.idle(sc,next)
      await this.idle(sc,id,cursor)
      check(this.guard(id,auto)===r)
      const before = h.store.getSnapshot()
      const row = h.store.state.conversations.find(c=>c.id===id)
      row.id = next
      row.updatedAt = new Date().toISOString()
      r.segments.unshift(id)
      r.handoff = {summary:summary.trim(),previousId:id}
      r.autoAttempt = null
      r.sessionId = next
      r.ownerId = null
      try { await h.store.persist() } catch (err) { h.store.restore(before); throw err }
    } finally {
      this.rotating = false
      if (h.queue.length) void h.drain()
    }
  }

  async automatic() {
    const r = this.remote
    if (!r.autoContext || !r.enabled || r.autoAttempt===r.sessionId || this.rotating) return
    try {
      const p = await this.preview(r.sessionId)
      if (p.high && p.turns>=8) await this.rotate(p,true)
    } catch { /* Keep the original session on missing data or contention. */ }
  }

  async act(action,p) {
    if (action==='remote-context-recall') {
      this.current(p.sessionId)
      const result=await this.recall(p.sessionId,p.text)
      this.current(p.sessionId)
      check(!this.rotating)
      return result
    }
    if (action==='remote-context-preview') return this.preview(p.sessionId)
    if (action==='remote-context-history') return this.history(p)
    if (action==='remote-context-rotate') return this.rotate(p)
    check(!this.rotating)
    const r = this.current(p.sessionId)
    const before = this.host.store.getSnapshot()
    if (action==='remote-context-auto' && typeof p.enabled==='boolean') { r.autoContext=p.enabled; r.autoAttempt=null }
    else if (action==='remote-context-recall-setting' && typeof p.enabled==='boolean') {
      check(!p.enabled || r.bindings.length<=1,'多个飞书绑定共用主会话，暂不支持自动召回。')
      r.recall=p.enabled
    }
    else if (action==='remote-context-forget') {
      r.recall=false
      r.recallFloor=Math.max(r.recallFloor,r.segments.length)
    }
    else if (action==='remote-context-clear') r.handoff=null
    else check(false)
    try { await this.host.store.persist() } catch (err) { this.host.store.restore(before); throw err }
  }
}
