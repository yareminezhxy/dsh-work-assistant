import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {WorkAssistantStore} from '../src/host/core/store.js'
import {RemoteAssistantService} from '../src/host/remote/remote.js'

function setup(t) {
  const workspace=mkdtempSync(join(tmpdir(),'wa-cont-'))
  t.after(()=>rmSync(workspace,{recursive:true,force:true}))
  const filePath=join(workspace,'state.json')
  const store=new WorkAssistantStore({filePath})
  store.updateRemote({workspace,sessionId:'s0',enabled:true})
  store.addConversation({id:'s0',title:'远程助理'})
  let n=0
  const records=Array.from({length:400},(_,seq)=>{
    const content=[{type:'text',text:'目标是完成迭代 '+seq}]
    return {type:'event',event:{seq,type:seq%2?'assistant/message':'user/message',
      data:seq%2?{message:{content},usage:{inputTokens:18000,cacheReadTokens:0,cacheWriteTokens:0}}:
        {source:{kind:'user'},content:[...content,{type:'text',text:'outbox'}]}}}
  })
  const sc={
    state:async()=>({cursor:99,running:false,queue:[],pendingInput:[]}),
    create:async()=>({sessionId:'s'+(++n)}),
    events:async({address,maxMessages,beforeSeq=Infinity})=>{
      const start=100*Number(address.sessionId.slice(1))
      const all=records.slice(start,start+100).filter(r=>r.event.seq<beforeSeq)
      return {records:all.slice(-maxMessages),hasMore:all.length>maxMessages}
    }
  }
  const host=new RemoteAssistantService({store,getSessionController:()=>sc})
  return {sc,store,host,records,read:()=>new WorkAssistantStore({filePath}).state,
    act:(a,p)=>host.act('remote-context-'+a,{sessionId:store.state.remote.sessionId,...p})}
}

test('200 rounds across four rotations, paged history, restart and clear',async t=>{
  const {act,read}=setup(t)
  for(let i=0;i<4;i++) {
    const p=await act('preview')
    assert.equal(p.turns,40)
    assert.ok(p.partial && p.summary && !p.summary.includes('outbox'))
    await act('rotate',p)
    assert.deepEqual(read().conversations.map(c=>c.id),['s'+(i+1)])
    assert.equal(read().remote.handoff.summary,p.summary)
  }
  const texts=[]
  for(let index=3;index>=0;index--){
    let beforeSeq
    const entries=[]
    do {
      const page=await act('history',{index,beforeSeq})
      entries.unshift(...page.entries)
      beforeSeq=page.beforeSeq
    } while(beforeSeq!=null)
    texts.push(...entries.map(e=>e.text))
  }
  assert.deepEqual(texts,Array.from({length:400},(_,i)=>'目标是完成迭代 '+i))
  await assert.rejects(act('history',{index:4}))
  await act('clear')
  assert.equal(read().remote.handoff,null)
  assert.equal(read().remote.segments.length,4)
})

test('stale cursor, busy, race, duplicate and disk failure keep original',async t=>{
  const {act,sc,store,read}=setup(t)
  await store.persist()
  const p=await act('preview')
  await assert.rejects(act('rotate',{...p,cursor:98}))
  const state=sc.state
  sc.state=async()=>({cursor:99,pendingInput:[{}]})
  await assert.rejects(act('rotate',p))
  sc.state=state
  sc.create=async()=>{
    await assert.rejects(act('rotate',p))
    sc.state=async()=>({cursor:100})
    return {sessionId:'other'}
  }
  await assert.rejects(act('rotate',p))
  sc.state=state
  sc.create=async()=>({sessionId:'new'})
  store.persist=async()=>{throw Error('disk')}
  await assert.rejects(act('rotate',p),/disk/)
  assert.equal(store.state.remote.sessionId,'s0')
  assert.equal(read().remote.sessionId,'s0')
})
test('automatic continuation requires opt-in and measured usage',async t=>{
  const {host,records,act,store}=setup(t)
  await host.continuity.automatic()
  assert.equal(store.state.remote.sessionId,'s0')
  await act('auto',{enabled:true})
  const data=records[99].event.data
  const u=data.usage
  delete data.usage
  await host.continuity.automatic()
  assert.equal(store.state.remote.sessionId,'s0')
  data.usage=u
  await host.continuity.automatic()
  assert.equal(store.state.remote.sessionId,'s1')
})
test('ambiguous automatic create is not retried after reload',async t=>{
  const {host,sc,act,read}=setup(t)
  await act('auto',{enabled:true})
  let calls=0
  sc.create=async()=>{calls++; throw Error('timeout')}
  await host.continuity.automatic()
  host.store.state=read()
  await host.continuity.automatic()
  assert.equal(calls,1)
  assert.equal(read().remote.sessionId,'s0')
})

test('recall is opt-in, scope checked, revocable and persistent',async t=>{
  const {act,records,sc,store,read,host}=setup(t)
  const text='上次为什么没有上 Redis？'
  const original='Redis 缓存命中率太低，决定暂缓。'
  records[99].event.data.message.content[0].text=original
  sc.list=async()=>({items:[{sessionId:'s0',cwd:store.state.remote.workspace}]})
  await act('rotate',await act('preview'))
  assert.equal(await act('recall',{text}),'')
  await act('recall-setting',{enabled:true})
  assert.equal(read().remote.recall,true)
  assert.match(await act('recall',{text}),/Redis 缓存/)
  assert.equal(await host.continuity.recall('s1',text,'other'),'')
  assert.equal(await act('recall',{text:'你好'}),'')
  assert.equal(await act('recall',{text:'上次 MongoDB 呢'}),'')
  host.getWorkspaceRegistry=()=>({archivedSessionIds:['s0']})
  assert.equal(await act('recall',{text}),'')
  host.getWorkspaceRegistry=()=>undefined
  const list=sc.list
  sc.list=async()=>({items:[{sessionId:'s0',cwd:'/'}]})
  assert.equal(await act('recall',{text}),'')
  sc.list=list
  await act('forget')
  await act('recall-setting',{enabled:true})
  assert.equal(await act('recall',{text}),'')
  assert.equal(read().remote.recallFloor,1)
  assert.equal((await act('history',{index:0})).entries.at(-1).text,original)
})

test('binding changes disable recall and exclude the transition segment',async t=>{
  const {store,act}=setup(t)
  await act('recall-setting',{enabled:true})
  const first=store.addRemoteBinding({userId:'a',chatId:'aa'})
  assert.equal(store.state.remote.recall,false)
  assert.equal(store.state.remote.recallFloor,1)
  store.addRemoteBinding({userId:'b',chatId:'bb'})
  await assert.rejects(act('recall-setting',{enabled:true}))
  store.removeRemoteBinding(first.id)
  await act('forget')
  assert.equal(store.state.remote.recallFloor,1)
})

test('desktop preview contract reaches remote service through HTTP handler',async t=>{
  const {createAssistantHandler}=await import('../src/host/core/http.js')
  const {createAssistantService}=await import('../src/host/core/service.js')
  const {Readable}=await import('node:stream')
  const {store,host}=setup(t)
  const service=createAssistantService({store,getSchedule:()=>undefined})
  const handler=createAssistantHandler(service,{remote:host})
  const req=Readable.from([Buffer.from(JSON.stringify({action:'remote-context-preview',payload:{sessionId:'s0'}}))])
  req.method='POST'
  req.headers={'content-type':'application/json'}
  let status,body
  await handler(req,{writeHead(code){status=code},end(data){body=JSON.parse(data)}})
  assert.equal(status,200)
  assert.equal(body.outcome.sessionId,'s0')
  assert.ok(body.outcome.summary)
  assert.equal(body.state.remote.sessionId,'s0')
})
