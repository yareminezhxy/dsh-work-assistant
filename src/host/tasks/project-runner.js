import { existsSync, realpathSync } from 'node:fs'
import { dirname, join, sep } from 'node:path'
import { randomUUID } from 'node:crypto'
import { AssistantInputError } from '../core/store.js'
import { ProjectCommands } from './project-commands.js'

const waitLabels = { primary:'默认会话正在使用此目录', conflict:'同项目或同仓库正在执行',
  limit:'已达并发上限', cooldown:'服务限流，稍后自动放行' }
const fail = message => { throw new AssistantInputError(message) }
function root(path) {
  try { path = realpathSync(path) } catch {}
  for (let dir = path; dir !== dirname(dir); dir = dirname(dir)) {
    if (existsSync(join(dir, '.git'))) return dir
  }
  return path
}
export function conflicts(a,b) {
  const x = root(a), y = root(b)
  return x === y || x.startsWith(y + sep) || y.startsWith(x + sep)
}

export class ProjectRunner {
  constructor(host) {
    this.host = host
    this.queue = []
    this.active = new Map()
    this.commands = new ProjectCommands(host)
  }
  get remote() { return this.host.store.state.remote }
  get count() { return this.queue.length + this.active.size }
  get running() { return [...this.active.values()] }
  has(bindingId) { return [...this.queue,...this.running].some(t => t.item.bindingId === bindingId) }
  bySession(id) {
    return id && this.running.find(t => t.sessionId === id && t.submitted && !t.finished && !t.cancelled)
  }
  waitReason(project) {
    if (this.cooldown) return 'cooldown'
    if (this.host.turn && conflicts(this.remote.workspace,project.workspace)) return 'primary'
    if (this.running.some(t=>conflicts(t.item.project.workspace,project.workspace))) return 'conflict'
    if (this.active.size >= (this.remote.parallelLimit || 1)) return 'limit'
    return ''
  }
  waitLabel(row) {
    return row.status === 'queued' && row.project ? waitLabels[this.waitReason(row.project)] || '' : ''
  }
  backoff() {
    clearTimeout(this.cooldown)
    this.cooldown = setTimeout(()=>{ this.cooldown = null; this.pump() },30000)
    this.cooldown.unref?.()
  }
  async setDesktop(workspaceId, paused) {
    const p = this.remote.projects.find(x=>x.workspaceId===workspaceId)
    if (!p || typeof paused!=='boolean' || this.saving) fail('请检查项目设置。')
    if ([...this.running,...this.queue].some(t=>conflicts(t.item.project.workspace,p.workspace)) ||
        ((this.host.turn || this.host.queue.length) && conflicts(p.workspace,this.remote.workspace))) {
      fail('该项目还有远程任务，请等待完成或按编号停止。')
    }
    const before = this.remote.desktopProjects || []
    this.saving = true
    this.remote.desktopProjects = paused ? [...new Set([...before,workspaceId])] : before.filter(id=>id!==workspaceId)
    this.commands = new ProjectCommands(this.host)
    try { await this.host.persistOrThrow() }
    catch (error) { this.remote.desktopProjects=before; throw error }
    finally { this.saving=false }
    return {workspaceId,paused}
  }
  isDesktop(path) {
    return this.remote.projects?.some(p=>this.remote.desktopProjects?.includes(p.workspaceId) && conflicts(path,p.workspace))
  }
  async configure({projects,parallelLimit}) {
    if (!this.saving && Number.isInteger(parallelLimit) && parallelLimit>=1 && parallelLimit<=5 &&
        JSON.stringify(projects) === JSON.stringify(this.remote.projects)) {
      const before = this.remote.parallelLimit
      this.saving = true
      this.remote.parallelLimit = parallelLimit
      try { await this.host.persistOrThrow() }
      catch (error) { this.remote.parallelLimit=before; throw error }
      finally { this.saving=false }
      this.pump()
      return {count:projects.length}
    }
    if (this.saving || this.count || this.host.transfers.size) fail('请等待项目任务和回传结束。')
    if (!Array.isArray(projects) || projects.length > 50 || !Number.isInteger(parallelLimit) ||
        parallelLimit < 1 || parallelLimit > 5) fail('请配置最多 50 个项目，并发数为 1–5。')
    this.saving = true
    try {
      const clean = []
      for (const p of projects) {
        if (typeof p?.alias !== 'string' || !/^[\p{Script=Han}a-zA-Z0-9_-]{1,24}$/u.test(p.alias) ||
            clean.some(x => x.bindingId === p.bindingId && (x.workspaceId === p.workspaceId ||
              x.alias.toLowerCase() === p.alias.toLowerCase()))) fail('请检查项目别名或重复授权。')
        // Keep unchanged grants removable even if another project has gone offline.
        const existing = this.remote.projects?.find(x=>x.bindingId===p.bindingId && x.alias===p.alias &&
          x.workspaceId===p.workspaceId && x.environmentId===p.environmentId && x.workspace===p.workspace &&
          x.history===p.history && x.resume===p.resume)
        if (existing) { clean.push(existing); continue }
        const b = await this.host.resolveWorkspaceBinding(p.workspaceId,p.workspace)
        if (b.workspace.id !== p.workspaceId || b.environmentId !== p.environmentId) fail('工作区环境已变化。')
        clean.push({alias:p.alias, workspaceId:b.workspace.id, environmentId:b.environmentId,
          workspace:b.realPath, bindingId:p.bindingId, history:p.history === true,
          resume:p.resume === true && p.history === true})
      }
      if (clean.some(p=>!this.remote.bindings.some(b=>b.enabled && b.id===p.bindingId))) fail('飞书绑定已失效。')
      const old = { projects:this.remote.projects, parallelLimit:this.remote.parallelLimit, desktopProjects:this.remote.desktopProjects }
      const desktopProjects = old.desktopProjects.filter(id=>clean.some(p=>p.workspaceId===id))
      Object.assign(this.remote,{projects:clean,parallelLimit,desktopProjects})
      this.commands = new ProjectCommands(this.host)
      try { await this.host.persistOrThrow() } catch (e) { Object.assign(this.remote,old); throw e }
      return {count:clean.length}
    } finally { this.saving = false }
  }
  allowed(p,bindingId) {
    return this.host.isBound(bindingId) && p.bindingId === bindingId &&
      this.remote.projects?.some(x => x.bindingId===bindingId && x.alias===p.alias &&
        x.workspaceId===p.workspaceId && x.workspace===p.workspace && x.environmentId===p.environmentId &&
        x.history===p.history && x.resume===p.resume)
  }
  async check(p,bindingId,id) {
    if (!this.allowed(p,bindingId)) fail('项目授权已失效。')
    const b = await this.host.resolveWorkspaceBinding(p.workspaceId,p.workspace)
    const archived = this.host.getWorkspaceRegistry().archivedSessionIds
    if (!this.allowed(p,bindingId) || b.environmentId!==p.environmentId || b.realPath!==p.workspace ||
        (id && (id===this.remote.sessionId || this.remote.segments?.includes(id) || !b.workspace.sessionIds.includes(id) ||
          !Array.isArray(archived) || archived.includes(id)))) fail('项目或会话已变化，请在桌面核对。')
    return b.workspace
  }
  async enqueue(origin,jobs) {
    const h = this.host
    if (jobs.some(j=>this.isDesktop(j.project.workspace))) throw new AssistantInputError('桌面接管中。','desktop_hold')
    if (this.saving) fail('授权正在保存。')
    if (!jobs.length || jobs.length>5 || this.count+jobs.length>50) fail('请检查批次大小或稍后再试。')
    for (const {project:p,sessionId} of jobs) {
      if (!this.allowed(p,origin.bindingId) || (sessionId && !(p.history && p.resume))) fail('没有项目执行权限。')
    }
    await h.persistOrThrow()
    if (this.saving || this.count+jobs.length>50 || jobs.some(j=>this.isDesktop(j.project.workspace) || !this.allowed(j.project,origin.bindingId))) fail('队列或授权已变化。')
    const batchId = 'B'+randomUUID().slice(0,8)
    const turns = []
    try {
      for (const {project,text,sessionId} of jobs) {
        const row = h.tasks.enqueue({bindingId:origin.bindingId,text,project,batchId})
        turns.push({item:{...origin,project,text,taskId:row.id,id:randomUUID(),resumeId:sessionId},
          waitAbort:new AbortController(),cancelled:false})
      }
    } catch(e) {
      for (const t of turns) h.tasks.finish(t.item.taskId,'cancelled')
      throw e
    }
    this.queue.push(...turns)
    this.pump()
    const lines = turns.map(({item})=>{
      const reason = this.waitLabel(h.tasks.rows.get(item.taskId))
      return '#' + item.taskId + ' ' + item.project.alias + (reason ? ' 排队中（'+reason+'）' : ' 已开始准备')
    })
    const controls = turns.length === 1 ? h.taskControls?.(h.tasks.rows.get(turns[0].item.taskId)) : undefined
    if (h.isBound(origin.bindingId)) await h.safeSend(origin.chatId,
      (jobs.length > 1 ? batchId + '\n' : '') + lines.join('\n'), batchId, controls)
  }
  pump() {
    const h = this.host
    while (!this.cooldown && this.active.size < (this.remote.parallelLimit || 1)) {
      const i = this.queue.findIndex(({item}) => !this.waitReason(item.project))
      if (i<0) break
      const [turn] = this.queue.splice(i,1)
      this.active.set(turn.item.taskId,turn)
      void this.execute(turn)
    }
  }
  async session(sc,turn) {
    const {project:p,bindingId,taskId,resumeId} = turn.item
    const workspace = await this.check(p,bindingId,resumeId)
    if (resumeId && this.host.store.hasConversation(resumeId)) fail('工作助理专用会话请在桌面继续。')
    if (resumeId) {
      const list = await sc.list({},AbortSignal.timeout(5000))
      const row = list.items.find(s=>s.sessionId===resumeId)
      if (!row || row.cwd!==p.workspace || row.running) fail('历史会话忙碌或目录已变化。')
    }
    if (turn.cancelled) fail('已取消。')
    const prior = new Set(workspace.sessionIds)
    let id = resumeId
    if (!id) {
      this.host.tasks.update(taskId,'preparing',{creating:true})
      id = (await sc.create({workspaceId:p.workspaceId}))?.sessionId
      if (typeof id!=='string' || !id || prior.has(id)) fail('未能确认新会话，请检查 DSH。')
    }
    if (turn.cancelled) fail('已取消。')
    await this.check(p,bindingId,id)
    if (this.running.some(t=>t!==turn && t.sessionId===id)) fail('该会话已有任务。')
    turn.sessionId = id
    if (!turn.cancelled) this.host.tasks.update(taskId,'preparing',{sessionId:id,creating:false})
    return id
  }
  async execute(turn) {
    const h = this.host, item = turn.item, id = item.taskId
    turn.startedAt = h.now()
    try {
      h.tasks.update(id,'preparing')
      await h.runTurn(item,turn)
      if (!turn.cancelled) h.tasks.finish(id,'completed',{delivery:item.delivery})
    } catch(e) {
      if (turn.cancelled) return
      if (e?.status===429 || e?.statusCode===429 || e?.code==='rate_limit_exceeded') this.backoff()
      const uncertain = turn.submitted || h.tasks.rows.get(id)?.creating
      const error = item.delivery ? '结果回传失败，请查看任务中心。' : uncertain ? '请在 DSH 核对执行情况。'
        : e instanceof AssistantInputError ? e.message : '未提交，请检查项目会话。'
      h.tasks.finish(id,item.delivery?'undelivered':uncertain?'uncertain':'failed',{delivery:item.delivery,error})
      if (h.isBound(item.bindingId)) await h.safeSend(item.chatId,'#'+id+' '+item.project.alias+' '+error,item.id)
    } finally {
      await turn.cancellation
      this.active.delete(id)
      h.expirePending()
      this.pump()
      if (h.queue.length) void h.drain()
    }
  }
  cancel(bindingId,id) {
    if (!bindingId && !id) { clearTimeout(this.cooldown); this.cooldown=null }
    for (const t of [...this.queue,...this.running]) {
      if ((bindingId && t.item.bindingId!==bindingId) || (id && t.item.taskId!==id) || t.cancelled) continue
      this.queue = this.queue.filter(x=>x!==t)
      t.cancelled = true
      t.waitAbort.abort()
      if (t.submitted && !t.finished) t.cancellation = this.host.requestCancel(this.host.getSessionController(),t.sessionId,t.item.taskId)
    }
    this.host.expirePending()
  }
}
