import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync,rmSync,realpathSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import { WorkAssistantStore } from '../src/host/core/store.js'
import { RemoteAssistantService } from '../src/host/remote/remote.js'
import { conflicts } from '../src/host/tasks/project-runner.js'

async function fixture(t) {
  const root = realpathSync(mkdtempSync(join(tmpdir(),'wa-parallel-')))
  const store = new WorkAssistantStore({filePath:join(root,'state.json')})
  store.updateRemote({enabled:true,workspace:join(root,'main')})
  const owner = store.addRemoteBinding({userId:'owner',chatId:'chat'})
  const spaces = new Map(), env = new Map(), prompts = [], cancels = [], sent = [], gates = new Map()
  const registry = {get:id=>spaces.get(id),environments:env,archivedSessionIds:[]}
  const sc = {
    async create({workspaceId}) {
      const sessionId = workspaceId+'-'+randomUUID()
      spaces.get(workspaceId).sessionIds.push(sessionId)
      return {sessionId}
    },
    async state(){return {cursor:0,running:false}},
    async prompt(request) {
      prompts.push(request)
      gates.set(request.sessionId,Promise.withResolvers())
      return {accepted:true}
    },
    async wait({sessionId},signal) {
      const gate = gates.get(sessionId)
      signal.addEventListener('abort',()=>gate.reject(Error('cancelled')),{once:true})
      await gate.promise
      return {reason:'idle',state:{cursor:1},output:{records:[{type:'event',event:{seq:1,type:'assistant/message',
        data:{message:{content:[{type:'text',text:'result-'+sessionId}]}}}}]}}
    },
    async cancel({sessionId}){cancels.push(sessionId);return {accepted:true}},
    async list(){return {items:[...spaces.values()].flatMap(w=>w.sessionIds.map(sessionId=>({sessionId,cwd:join(root,w.id),updatedAt:1,running:false})))}}
  }
  const host = new RemoteAssistantService({store,getSessionController:()=>sc,getWorkspaceRegistry:()=>registry})
  host.gateway = {async sendMessage({text}){sent.push(text)}}
  t.after(async()=>{host.clearTasks();await store.flush();rmSync(root,{recursive:true,force:true})})
  const projects = [...'ABCDE'].map(alias=>{
    const workspace = join(root,alias)
    mkdirSync(workspace)
    spaces.set(alias,{id:alias,defaultEnvironmentId:alias,sessionIds:[]})
    env.set(alias,{id:alias,resources:[{kind:'dir',path:workspace}]})
    return {alias,workspaceId:alias,workspace,environmentId:alias,bindingId:owner.id,history:true,resume:true}
  })
  await host.act('remote-set-projects',{projects,parallelLimit:5})
  const send = content => host.handleEvent({message_id:randomUUID(),message_type:'text',chat_type:'p2p',sender_type:'user',sender_id:'owner',chat_id:'chat',content})
  const wait = f=>t.waitFor(()=>assert.ok(f(),sent.join(';')),{interval:10,timeout:2000})
  return {store,host,projects,prompts,gates,cancels,sent,send,wait,spaces,registry}
}

test('five active DSH calls overlap; pending, cancellation and replies are scoped by session',async t=>{
  const {host,projects,prompts,gates,cancels,sent,send,wait,store} = await fixture(t)
  assert.equal(new WorkAssistantStore({filePath:store.filePath}).state.remote.projects.length,5)
  await send('/batch\n'+projects.map(p=>p.alias+' build-'+p.alias).join('\n'))
  await wait(()=>prompts.length===5)
  assert.equal(host.snapshot().taskCount,5)
  assert.equal(host.snapshot().projectSessions.length,5)
  for(const r of prompts)assert.equal(r.content[0].text,'build-'+r.sessionId[0])
  const rows = [...host.tasks.rows.values()]
  assert.equal(new Set(rows.map(r=>r.batchId)).size,1)
  for(const row of rows.slice(0,2)) await host.registerPending({kind:'approval',key:'same',sessionId:row.sessionId})
  const pending = host.snapshot().pending
  assert.equal(pending.length,2)
  await send('允许 '+pending[1].code)
  assert.equal(host.snapshot().pending[0].state,'waiting')
  assert.equal(host.snapshot().pending[1].state,'answered')
  await send('/stop')
  assert.equal(cancels.length,0)
  await send('/stop '+rows[0].id)
  assert.deepEqual(cancels,[rows[0].sessionId])
  assert.equal(host.snapshot().pending.length,1)
  for(const row of rows.slice(1).reverse()) gates.get(row.sessionId).resolve()
  await wait(()=>!host.projects.count)
  assert.equal(host.snapshot().pending.length,0)
  for(const row of rows.slice(1)){
    const detail = host.tasks.detail(row.id)
    assert.equal(detail.status,'completed')
    assert.ok(detail.result.includes('result-'+row.sessionId))
    assert.ok(sent.includes(detail.result))
  }
  assert.equal(host.tasks.detail(rows[0].id).status,'cancelled')
  assert.equal(store.state.remote.sessionId,'')
})

test('same project serializes, archived history is blocked and removal revokes access',async t=>{
  const {host,projects,prompts,gates,send,wait,registry} = await fixture(t)
  await send('/run A feature')
  await send('/run A test')
  await wait(()=>prompts.length===1)
  assert.equal(host.projects.queue.length,1)
  gates.get(prompts[0].sessionId).resolve()
  await wait(()=>prompts.length===2)
  gates.get(prompts[1].sessionId).resolve()
  await wait(()=>!host.projects.count)
  await send('/sessions A')
  registry.archivedSessionIds.push(...prompts.map(p=>p.sessionId))
  await send('/continue A 1 more')
  assert.equal(host.projects.count,0)
  await host.act('remote-set-projects',{projects:projects.slice(1),parallelLimit:2})
  await send('/run A forbidden')
  assert.equal(host.projects.count,0)
  assert.equal(prompts.length,2)
  assert.equal(conflicts(projects[0].workspace,join(projects[0].workspace,'child')),true)
})

test('continue uses listed session, never creates another, and detects external desktop turns',async t=>{
  const {host,prompts,send,wait,spaces,sent} = await fixture(t)
  spaces.get('A').sessionIds.push('historical')
  host.getSessionController().wait = async () => ({reason:'idle',output:{records:[
    {type:'event',event:{seq:1,type:'user/message',data:{source:{kind:'user',rpcId:'foreign'}}}},
    {type:'event',event:{seq:2,type:'assistant/message',data:{message:{content:[{type:'text',text:'foreign-response'}]}}}}
  ]}})
  await send('/sessions A')
  await send('/continue A 1 test')
  await wait(()=>!host.projects.count)
  assert.equal(prompts[0].sessionId,'historical')
  assert.deepEqual(spaces.get('A').sessionIds,['historical'])
  assert.equal(host.tasks.detail(1).status,'uncertain')
  assert.ok(!sent.join('').includes('foreign-response'))
})

test('batch stop retires only that batch, queued requests never reach controller',async t=>{
  const {host,projects,prompts,cancels,send,wait} = await fixture(t)
  await host.act('remote-set-projects',{projects,parallelLimit:2})
  await send('/batch\nA a\nB b\nC c')
  await wait(()=>prompts.length===2)
  await send('/stop '+host.tasks.detail(1).batchId)
  await wait(()=>host.projects.count===0)
  assert.equal(prompts.length,2)
  assert.equal(cancels.length,2)
  assert.ok(host.tasks.recent().every(row=>row.status==='cancelled'))
})

test('two directories in one repository serialize and project grants stay local',async t=>{
  const {projects,store,send,prompts,wait,gates,host} = await fixture(t)
  const {select} = await import('../src/host/sync/sync.js')
  const snapshot = JSON.stringify(select(store.state))
  assert.ok(!snapshot.includes(projects[0].workspace))
  assert.ok(!snapshot.includes(projects[0].bindingId))
  mkdirSync(join(projects[0].workspace,'..','.git'))
  assert.ok(conflicts(projects[0].workspace,projects[1].workspace))
  await send('/batch\nA first\nB second')
  await wait(()=>prompts.length===1)
  assert.equal(host.projects.queue.length,1)
  gates.get(prompts[0].sessionId).resolve()
  await wait(()=>prompts.length===2)
  gates.get(prompts[1].sessionId).resolve()
  await wait(()=>host.projects.count===0)
})

test('a project with an invalid environment cannot dispatch even one job from a batch',async t=>{
  const {spaces,send,prompts,host} = await fixture(t)
  spaces.get('B').defaultEnvironmentId='changed'
  await send('/batch\nA first\nB second')
  assert.equal(host.projects.count,0)
  assert.equal(prompts.length,0)
  assert.equal(host.tasks.rows.size,0)
})

test('five separate Feishu messages overlap without /batch and each can finish independently', async t=>{
  const {prompts,gates,send,wait,host}=await fixture(t)
  for (const [i,message] of ['/run A check','B：检查构建','C: add tests','帮我在D项目中修登录','让E检查构建'].entries()) {
    await send(message)
    await wait(()=>prompts.length===i+1)
    assert.equal(host.projects.active.size,i+1)
  }
  assert.equal(new Set(host.tasks.recent().map(r=>r.batchId)).size,5)
  assert.deepEqual(prompts.map(p=>p.sessionId[0]),[...'ABCDE'])
  for (const gate of gates.values()) gate.resolve()
  await wait(()=>!host.projects.count)
})

test('independent task skips blocked project, waiting reason changes with the slot limit',async t=>{
  const {prompts,gates,send,wait,host,projects}=await fixture(t)
  await host.act('remote-set-projects',{projects,parallelLimit:2})
  await send('A：检查')
  await send('A：修复')
  await send('B：测试')
  await send('C：验证')
  await wait(()=>prompts.length===2)
  const list = await host.act('remote-task-list')
  assert.equal(list.find(r=>r.id===2).waitReason,'conflict')
  assert.equal(list.find(r=>r.id===4).waitReason,'limit')
  assert.deepEqual(prompts.map(p=>p.sessionId[0]),['A','B'])
  gates.get(prompts[1].sessionId).resolve()
  await wait(()=>prompts.length===3)
  assert.equal(prompts[2].sessionId[0],'C')
  gates.get(prompts[0].sessionId).resolve()
  await wait(()=>prompts.length===4)
  assert.equal(prompts[3].sessionId[0],'A')
  for(const g of gates.values()) g.resolve()
  await wait(()=>!host.projects.count)
})

test('desktop takeover persists, blocks remote submissions, and allows other projects',async t=>{
  const {prompts,gates,send,wait,host,store,sent}=await fixture(t)
  const hold=paused=>host.act('remote-project-desktop',{workspaceId:'A',paused})
  await hold(true)
  assert.deepEqual(new WorkAssistantStore({filePath:store.filePath}).state.remote.desktopProjects,['A'])
  await send('A：更新')
  assert.match(sent.at(-1),/桌面接管/)
  await send('B：检查')
  await wait(()=>prompts.length===1)
  assert.equal(prompts[0].sessionId[0],'B')
  await hold(false)
  await send('A：更新')
  await wait(()=>prompts.length===2)
  await assert.rejects(hold(true),/远程任务/)
  for(const g of gates.values()) g.resolve()
  await wait(()=>!host.projects.count)
})

test('a 429 delays only future requests and never resubmits a failed turn',async t=>{
  const {prompts,send,wait,host}=await fixture(t)
  host.getSessionController().prompt=async request=>{
    prompts.push(request)
    throw Object.assign(new Error('limited'),{status:429})
  }
  await send('A：检查')
  await wait(()=>!host.projects.count)
  await send('B：检查')
  assert.equal((await host.act('remote-task-list'))[0].waitReason,'cooldown')
  assert.equal(prompts.length,1)
  assert.equal(host.tasks.detail(1).status,'uncertain')
  await send('/stop 2')
})

test('raising the live limit starts a queued message without resending it',async t=>{
  const {host,prompts,send,wait,store,gates}=await fixture(t)
  const change=parallelLimit=>host.act('remote-set-projects',{projects:store.state.remote.projects,parallelLimit})
  await change(1)
  await send('A：检查')
  await send('B：验证')
  await wait(()=>prompts.length===1)
  assert.equal(host.projects.queue.length,1)
  await change(2)
  await wait(()=>prompts.length===2)
  await change(1)
  assert.equal(host.projects.active.size,2)
  for(const g of gates.values()) g.resolve()
  await wait(()=>!host.projects.count)
})

test('aliases dispatch separate jobs in one message and mixed or unauthorized targets never reach main',async t=>{
  const {host,prompts,send,wait,gates}=await fixture(t)
  await send('A：检查\n未知：补测试')
  await send('项目【未知】改登录')
  await send('A：检查，B：补测试')
  assert.equal(host.tasks.rows.size,0)
  await send('A：检查\nB：补测试')
  await wait(()=>prompts.length===2)
  assert.equal(host.tasks.detail(1).batchId,host.tasks.detail(2).batchId)
  for(const g of gates.values()) g.resolve()
  await wait(()=>!host.projects.count)
})
