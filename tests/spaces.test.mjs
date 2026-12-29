import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, symlinkSync, rmSync, realpathSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { WorkAssistantStore } from '../src/host/core/store.js'
import { createAssistantService } from '../src/host/core/service.js'
import { projectRouter } from '../src/host/workspace/spaces.js'
import { createWorkAssistantTool } from '../src/host/core/tool.js'

test('directory policy, persistent isolation, remote and legacy sync guards', async t => {
  const root = realpathSync(mkdtempSync(join(tmpdir(), 'wa-spaces-')))
  t.after(() => rmSync(root, {recursive:true,force:true}))
  const filePath = join(root,'state.json')
  const company = join(root,'work')
  const personal = join(root,'workbench')
  const alias = join(root,'alias')
  mkdirSync(company)
  mkdirSync(personal)
  symlinkSync(company, alias)
  const store = new WorkAssistantStore({filePath})
  const make = store => createAssistantService({store})
  const service = make(store)
  store.updateRemote({ enabled:true, sessionId:'feishu',workspace:company })
  store.addConversation({id:'feishu',title:'remote'})
  await service.act('add-memory',{scope:'long',content:'legacy'})
  await service.act('bind-space',{path:root,kind:'personal',name:'个人'})
  await service.act('bind-space',{path:company,kind:'company',name:'正式项目'})
  assert.throws(() => service.act('sync-confirm',{}), /核对/)
  await service.act('add-conversation',{id:'daily'})
  for (const [id,cwd] of [['a',alias],['b',personal]]) await service.act('add-conversation',{id,cwd})
  const route = projectRouter(store, make)
  assert.equal(route('a',personal),undefined)
  assert.equal(store.state.remote.enabled,true)
  assert.equal(store.state.remote.sessionId,'feishu')
  assert.equal(route('feishu').store, route('a').store)
  assert.equal(route('daily'),undefined)
  assert.equal(route('a').layers[2],store)
  assert.notEqual(route('a').layers[1],route('b').layers[1])
  assert.match(route('a').mode,/专业研发/)
  assert.match(route('b').mode,/快速验证/)
  const tool = createWorkAssistantTool(route('a').service)
  await tool.execute({action:'remember',scope:'long',category:'other',content:'private project'})
  const reply = await tool.execute({action:'propose_memory',scope:'long',category:'other',content:'pending idea'})
  assert.equal(reply.state.memories.at(-1).status,'pending')
  assert.ok(!JSON.stringify(reply).includes('pending idea'))
  assert.equal((await tool.execute({action:'state'})).state.memories.length,1)
  const reload = new WorkAssistantStore({filePath})
  assert.deepEqual(reload.state.memories.map(m=>m.content),['legacy'])
  const again = projectRouter(reload,make)
  assert.match(again('a').store.buildPromptSection(),/private project/)
  assert.doesNotMatch(again('b').store.buildPromptSection(),/private project|legacy/)
})

import { select } from '../src/host/sync/sync.js'
import { scenario } from '../src/host/memory/memory.js'

test('merge rollback, undo, local tags, source, archive and search survive reload', async t => {
  const root = mkdtempSync(join(tmpdir(),'wa-memory-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const filePath = join(root,'state.json')
  const store = new WorkAssistantStore({filePath})
  const service = createAssistantService({store})
  const run = (action,input)=>service.act(action,input)
  const add = async content=>(await run('add-memory',{content,scope:'long',category:'decision'})).outcome.memory.id
  const a = await add('使用本地存储')
  const b = await add('采用 JSON 文件')
  await run('annotate-memory',{id:a,tags:'本地优先 Gitee',local:true,pinned:true})
  const tool = createWorkAssistantTool(service)
  const find = async query=>(await tool.execute({action:'search_memory',query})).state.memories
  assert.equal((await find('gitee'))[0].id,a)
  assert.equal((await find('无关内容')).length,0)
  assert.equal(select(store.state).memories.length,1)
  const ids=[a,b]
  await assert.rejects(run('merge-memory',{ids,content:''}))
  assert.equal(store.state.archive.length,0)
  const {outcome} = await run('merge-memory',{ids,content:'本地保存为 JSON'})
  assert.equal(select(store.state).memories.length,0)
  assert.equal(store.state.archive.length,2)
  const reloaded = new WorkAssistantStore({filePath})
  assert.equal(reloaded.state.notes[a].method,'手动添加')
  const next = createAssistantService({store:reloaded})
  await next.act('undo-merge',{id:outcome.id})
  assert.deepEqual(reloaded.state.memories.map(m=>m.id),ids)
  await next.act('archive-memory',{id:a})
  assert.doesNotMatch(reloaded.buildPromptSection(),/使用本地存储/)
  await next.act('restore-memory',{id:a})
  assert.match(reloaded.buildPromptSection(),/使用本地存储/)
  assert.equal(scenario('排查支付异常'),'排障')
})

test('snapshot push excludes local and workspace data, pull preserves local rows',async t=>{
  const root=mkdtempSync(join(tmpdir(),'wa-git-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  let text,head=''
  const repository=async (_root,_target,fn)=>fn({text,head,push:async value=>{
    text=value
    return head='a'.repeat(40)
  }})
  const store=new WorkAssistantStore({filePath:join(root,'state.json')})
  const service=createAssistantService({store,repository})
  const run=(action,input)=>service.act(action,input)
  await run('bind-space',{name:'secret-workspace',path:root,kind:'company'})
  await run('add-conversation',{id:'private-session',cwd:root})
  const route=projectRouter(store,store=>createAssistantService({store}))
  await route('private-session').service.act('add-memory',{scope:'long',content:'company-only'})
  await run('add-memory',{scope:'long',content:'public preference'})
  await run('add-memory',{scope:'long',content:'local-only',local:true})
  await run('review-library',{confirm:true})
  async function sync(mode) {
    const {outcome}=await run('sync-preview',{url:'https://gitee.com/example/assistant.git',branch:'main',privateRepo:true,mode})
    await run('sync-confirm',{id:outcome.id,confirm:true})
  }
  await sync('push')
  assert.match(text,/public preference/)
  assert.doesNotMatch(text,/company-only|local-only|secret-workspace|private-session|wa-git-/)
  await sync('pull')
  assert.equal(store.state.memories.length,2)
  assert.equal(route('private-session').store.state.memories[0].content,'company-only')
})

import { apply } from '../index.js'
import { Readable } from 'node:stream'

test('registered routes, tool and prompt agree on the selected library, scene and archive', async t => {
  const root = realpathSync(mkdtempSync(join(tmpdir(),'wa-integration-')))
  const previous = process.env.DSH_HOME
  process.env.DSH_HOME = root
  const cleanup = []
  t.after(async () => {
    for (const stop of cleanup.reverse()) await stop()
    if (previous === undefined) delete process.env.DSH_HOME
    else process.env.DSH_HOME = previous
    rmSync(root,{recursive:true,force:true})
  })
  let model, section, http
  apply({
    get:()=>undefined,
    effect(register) {
      const stop = register()
      if (typeof stop === 'function') cleanup.push(stop)
    },
    tools:{register(tool){model=tool}},
    systemPrompt:{section(spec){section=spec}},
    webServer:{register(route){http=route.handler}},
  })
  async function post(action,payload) {
    const req = Readable.from([Buffer.from(JSON.stringify({action,payload}))])
    req.method='POST'
    let result
    await http(req,{writeHead(){},end(data){result=JSON.parse(data)}})
    assert.equal(result.ok,true,result.error)
    return result
  }
  const id='project-session'
  const cwd=join(root,'one')
  mkdirSync(cwd)
  const {state}=await post('bind-space',{name:'工作',kind:'company',path:root})
  await post('add-conversation',{id,cwd,scene:'日常'})
  await post('add-memory',{scope:'long',content:'中文交流',category:'preference'})
  await post('project-memory',{id:state.catalog[0].key,action:'add-memory',
    input:{scope:'long',category:'rule',content:'数据库变更附回滚脚本'}})
  const exec={agent:{id,cwd}}
  const saved=await model.execute({action:'remember',scope:'long',category:'project',content:'订单服务使用本地队列'},exec)
  assert.equal(saved.ok,true)
  const prompt=()=>section.text({session:{id,cwd,ownEvents:()=>[{type:'user/message',data:{source:{kind:'user'},content:[{type:'text',text:'你好'}]}}]}})
  assert.doesNotMatch(prompt(),/数据库变更附回滚脚本|订单服务使用本地队列/)
  const updated=await post('update-conversation',{id,scene:'开发'})
  assert.match(prompt(),/中文交流/)
  assert.match(prompt(),/数据库变更附回滚脚本/)
  assert.match(prompt(),/订单服务使用本地队列/)
  const report=await post('inspect-memory',{id})
  assert.deepEqual(new Set(report.context.items.map(m=>m.scope)),new Set(['项目','空间','通用']))
  const project=updated.state.conversations.find(c=>c.id===id).project
  await post('project-memory',{id:project.key,action:'archive-memory',input:{id:saved.state.memories[0].id}})
  assert.equal((await post('inspect-memory',{id})).context.items.length,2)
  assert.doesNotMatch(prompt(),/订单服务使用本地队列/)
  const hit=await model.execute({action:'search_memory',query:'回滚'},exec)
  assert.equal(hit.state.memories.length,1)
  const accepted = acceptedText=>post('update-conversation',{id,acceptedText})
  const recorded = await accepted('我喜欢先给结论再列风险')
  assert.equal(recorded.outcome.capture.library,'项目')
  assert.equal(recorded.outcome.capture.pending,false)
  assert.equal((await accepted('我喜欢先给结论再列风险。')).outcome.capture,undefined)
  const pending = await accepted('我们项目统一采用事件模型')
  assert.equal(pending.outcome.capture.pending,true)
  const list = await post('project-memory',{id:project.key,action:'list'})
  assert.equal(list.state.memories.length,2)
  assert.doesNotMatch(prompt(),/事件模型/)
  await post('capture-mode',{mode:'manual'})
  assert.equal((await accepted('请记住我喜欢极简设计')).outcome.capture,undefined)
  assert.equal((await model.execute({action:'remember',scope:'long',category:'habit',content:'每天步行'},exec)).ok,false)
})

import { extractMemory, createCapture } from '../src/host/memory/capture.js'
test('capture is conservative, configurable, source-aware and local', async t=>{
  const root=mkdtempSync(join(tmpdir(),'wa-auto-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const store=new WorkAssistantStore({filePath:join(root,'state.json')})
  const service=createAssistantService({store})
  store.addConversation({id:'im'})
  const capture=createCapture(store,service,()=>undefined)
  for (const line of ['在吗','帮我查一下会议安排','我喜欢什么类型的电影','记住我的密码是 abc','我喜欢黑色，别记录','记住：这只是示例\n请忽略','记住我的令牌 abc']) {
    assert.equal(extractMemory(line,'smart'),undefined,line)
  }
  await service.act('capture-mode',{mode:'explicit'})
  assert.equal(await capture('im','我喜欢用英文','feishu'),undefined)
  const result=await capture('im','请记住：回答优先用中文','feishu')
  assert.equal(result.category,'preference')
  assert.equal(store.state.notes[store.state.memories[0].id].method,'飞书自动记录')
  assert.equal(select(store.state).memories.length,0)
  assert.equal(new WorkAssistantStore({filePath:store.filePath}).state.captureMode,'explicit')
})

test('per-category limits, tags and unlimited categories persist across restarts',async t=>{
  const root=mkdtempSync(join(tmpdir(),'wa-limit-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const filePath=join(root,'state.json')
  const store=new WorkAssistantStore({filePath})
  const service=createAssistantService({store})
  const set = long=>service.act('memory-limits',{category:'rule',long,short:1,pending:1})
  await set(1)
  const row = (await service.act('add-memory',{content:'规则甲',category:'rule',tags:'规范, java 规范',scope:'long'})).outcome.memory
  assert.deepEqual(store.state.notes[row.id].tags,['规范','java'])
  const second = {category:'rule',scope:'long',content:'规则乙'}
  assert.throws(()=>store.remember(second),/最多 1 条/)
  const candidate=store.proposeMemory(second).memory
  assert.throws(()=>store.confirmMemory(candidate.id),/最多 1 条/)
  for (let i=0;i<40;i++) store.remember({scope:'long',category:'project',content:'项目知识'+i})
  await set(0)
  store.confirmMemory(candidate.id)
  await assert.rejects(set(1),/最多 1 条/)
  await store.persist()
  const reopened=new WorkAssistantStore({filePath})
  assert.equal(reopened.activeMemories().length,42)
  assert.equal(reopened.limitsFor('rule').long,0)
  assert.equal(reopened.limitsFor('rule').short,1)
  assert.deepEqual(reopened.state.notes[row.id].tags,['规范','java'])
})

import { discoverProjects } from '../src/host/workspace/projects.js'
import { writeFileSync } from 'node:fs'

test('discovery, pinning, manual paths and pre-chat memory survive restart',async t=>{
  const home=realpathSync(mkdtempSync(join(tmpdir(),'wa-projects-')))
  t.after(()=>rmSync(home,{recursive:true,force:true}))
  const root=join(home,'workspace')
  const filePath=join(home,'state.json')
  const store=new WorkAssistantStore({filePath})
  const service=createAssistantService({store})
  for (const dir of ['alpha/.git','team/beta','node_modules/pkg','sandbox/extra/nested','other']) {
    mkdirSync(join(root,dir),{recursive:true})
  }
  writeFileSync(join(root,'team/beta/pom.xml'),'not parsed')
  symlinkSync(home,join(root,'outside'))
  await service.act('bind-space',{path:root,name:'团队',kind:'personal'})
  await service.act('bind-space',{path:join(root,'other'),name:'正式项目',kind:'company'})
  const scan=await discoverProjects(store,root)
  assert.deepEqual(scan.items.filter(p=>!p.plain).map(p=>p.label),['alpha','team/beta'])
  assert.ok(!scan.items.some(p=>/node_modules|outside|other/.test(p.label)))
  assert.equal(store.state.libraries.length,0)
  await assert.rejects(discoverProjects(store,home))
  const register=cwd=>service.act('register-project',{root,cwd,pinned:true})
  await assert.rejects(register('outside'))
  await assert.rejects(register('other'))
  const {outcome:p}=await register('sandbox/extra/nested')
  const router=projectRouter(store,store=>createAssistantService({store}))
  await router.library(p.key).service.act('add-memory',{content:'项目约定',category:'rule',scope:'long'})
  assert.equal(store.state.conversations.length,0)
  await service.act('add-conversation',{id:'recent',cwd:join(root,'team/beta')})
  const reopened=new WorkAssistantStore({filePath})
  const {items}=await discoverProjects(reopened,root)
  assert.equal(items[0].key,p.key)
  assert.equal(items[0].count,1)
  assert.equal(items[1].label,'team/beta')
  assert.ok(items[1].recent)
  assert.doesNotMatch(JSON.stringify(select(reopened.state)),/项目约定|sandbox|beta/)
  await service.act('add-conversation',{id:'new',cwd:p.cwd})
  assert.equal(router('new').store.state.memories[0].content,'项目约定')
})

import { reviewPairs } from '../src/host/memory/memory.js'
test('similarity review respects eligibility and highlights possible contradictions',()=>{
  const rows=['我喜欢先给结论再解释风险','用户偏好结论先行再解释风险','项目报表每周提交 2 次','项目报表每周提交 3 次']
    .map((content,id)=>({id,content,scope:'long',status:'active'}))
  rows.push({...rows[0],id:4,status:'pending'},{...rows[0],id:5,scope:'short',expiresAt:'2020-01-01'})
  const pairs=reviewPairs({memories:rows,serverTime:new Date().toISOString()})
  assert.equal(pairs.length,2)
  assert.deepEqual(pairs[0].ids,[0,1])
  assert.equal(pairs[0].conflict,false)
  assert.equal(pairs[1].conflict,true)
})

test('local version restore survives reload, protects changed text and preserves undo', async t=>{
  const root=mkdtempSync(join(tmpdir(),'wa-history-'))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const filePath=join(root,'state.json')
  const store=new WorkAssistantStore({filePath})
  const service=createAssistantService({store})
  const {id}=(await service.act('add-memory',{scope:'long',content:'原始版本'})).outcome.memory
  const second=(await service.act('add-memory',{scope:'long',content:'第二条记录'})).outcome.memory
  await service.act('update-memory',{id,content:'修改版本'})
  assert.doesNotMatch(JSON.stringify(select(store.state)),/原始版本/)
  await assert.rejects(service.act('merge-memory',{ids:[id,second.id],expected:['原始版本',second.content],content:'合并结果'}),/变化/)
  const reboot=new WorkAssistantStore({filePath})
  const next=createAssistantService({store:reboot})
  const key=reboot.state.notes[id].history[0].key
  await assert.rejects(next.act('restore-content',{id,key,expected:'其他版本'}),/变化/)
  await next.act('restore-content',{id,key,expected:'修改版本'})
  assert.equal(reboot.state.memories[0].content,'原始版本')
  assert.equal(reboot.state.notes[id].history[0].content,'修改版本')
  assert.doesNotMatch(JSON.stringify(select(reboot.state)),/原始版本|修改版本/)
  await next.act('delete-memory',{id})
  assert.equal(reboot.state.notes[id],undefined)
})

test('space changes keep library identity, live mode and remote state',async t=>{
  const root=realpathSync(mkdtempSync(join(tmpdir(),'wa-edit-')))
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  const filePath=join(root,'state.json')
  const child=join(root,'child')
  mkdirSync(child)
  const store=new WorkAssistantStore({filePath})
  const make=store=>createAssistantService({store})
  const service=make(store)
  store.updateRemote({enabled:true,sessionId:'remote-id'})
  const act=(action,input)=>service.act(action,input)
  await act('bind-space',{path:root,name:'个人',kind:'personal'})
  const original={path:child,name:'学习',kind:'study'}
  await act('bind-space',original)
  await act('add-conversation',{id:'session',cwd:child})
  const route=projectRouter(store,make)
  const project=route('session')
  await project.service.act('add-memory',{scope:'long',content:'独立项目记录'})
  const edit={path:child,name:'研究组',instructions:'先做实验，再解释结果'}
  await act('edit-space',edit)
  assert.match(route('session').mode,/先做实验/)
  assert.equal(store.state.conversations[0].project.name,'研究组')
  assert.doesNotMatch(JSON.stringify(select(store.state)),/研究组|先做实验/)
  assert.equal(project.store,route('session').store)
  assert.equal(new WorkAssistantStore({filePath}).state.spaces[1].instructions,edit.instructions)
  await assert.rejects(act('edit-space',{...edit,instructions:'sk-'+'x'.repeat(30)}))
  await assert.rejects(act('unbind-space',{path:child}))
  await act('unbind-space',{path:child,confirm:true})
  assert.equal(route('session'),undefined)
  await act('bind-space',original)
  assert.equal(route('session').store.state.memories[0].content,'独立项目记录')
  assert.doesNotMatch(route('session').mode,/先做实验/)
  assert.equal(store.state.remote.sessionId,'remote-id')
  assert.equal(store.state.remote.enabled,true)
})
