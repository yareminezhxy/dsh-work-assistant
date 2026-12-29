import {mkdirSync,mkdtempSync,realpathSync,readFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {randomUUID} from 'node:crypto'
import {execFile} from 'node:child_process'
import assert from 'node:assert/strict'
import {WorkAssistantStore} from '../src/host/core/store.js'
import {RemoteAssistantService} from '../src/host/remote/remote.js'
import {setTimeout as wait} from 'node:timers/promises'
const dir=realpathSync(process.argv[2])
assert.match(dir,/^\/private\/tmp\/wa-qa\.[a-zA-Z0-9]+$/)
assert.ok(existsSync(dir+'/.wa-lab'))
const root=mkdtempSync(join(dir,'dispatch-'))
const store=new WorkAssistantStore({filePath:join(root,'state.json')})
mkdirSync(join(root,'main'))
store.updateRemote({enabled:true,workspace:join(root,'main')})
const owner=store.addRemoteBinding({userId:'owner',chatId:'chat'})
const spaces=new Map(), env=new Map(), jobs=new Map(), sent=[]
const registry={get:id=>spaces.get(id),environments:env,archivedSessionIds:[]}
const projects=[...'ABCDE'].map(alias=>{
 const workspace=join(dir,'projects',alias)
 assert.equal(realpathSync(workspace),workspace)
 assert.equal(readFileSync(join(workspace,'verify.sh'),'utf8'),'#!/bin/sh\npwd\ndate +%s\nsleep 45\ndate +%s\n')
 spaces.set(alias,{id:alias,defaultEnvironmentId:alias,sessionIds:[]})
 env.set(alias,{id:alias,resources:[{kind:'dir',path:workspace}]})
 return {alias,workspaceId:alias,workspace,environmentId:alias,bindingId:owner.id,history:true,resume:true}
})
const sc={
 async create({workspaceId}){
   const sessionId=(workspaceId||'main')+'-'+randomUUID()
   spaces.get(workspaceId)?.sessionIds.push(sessionId)
   return {sessionId}
 },
 async state(){return {cursor:0,running:false}},
 async prompt({sessionId,content}){
   const p=projects.find(p=>p.alias===sessionId[0])
   const job={sessionId,text:content[0].text}
   jobs.set(sessionId,job)
   job.done=new Promise(resolve=>{
     if(!p)return resolve('QA-61')
     job.child=execFile('/bin/sh',['verify.sh'],{cwd:p.workspace,env:{PATH:'/usr/bin:/bin'},timeout:55000},(err,result)=>{
       job.output=result.trim().split('\n')
       resolve(err?'cancelled':result.trim())
     })
   })
   return {accepted:true}
 },
 async wait({sessionId},signal){
   const text=await Promise.race([jobs.get(sessionId).done,new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(Error('cancelled')),{once:true}))])
   return {reason:'idle',state:{cursor:1},output:{records:[{type:'event',event:{seq:1,type:'assistant/message',data:{message:{content:[{type:'text',text}]}}}}]}}
 },
 async cancel({sessionId}){jobs.get(sessionId).child.kill();return {accepted:true}}
}
const host=new RemoteAssistantService({store,getSessionController:()=>sc,getWorkspaceRegistry:()=>registry})
host.gateway={async sendMessage({text}){sent.push(text)}}
const send=content=>host.handleEvent({message_id:randomUUID(),message_type:'text',chat_type:'p2p',sender_type:'user',sender_id:'owner',chat_id:'chat',content})
async function until(check){
 for(let i=0;i<650;i++){if(check())return;await wait(100)}
 throw Error('timeout '+JSON.stringify([...host.tasks.rows.values()].map(x=>[x.id,x.status,x.error])))
}
await host.act('remote-set-projects',{projects,parallelLimit:5})
await send('你好，回复 QA-61')
await until(()=>!host.turn && !host.queue.length)
const rows=()=>[...host.tasks.rows.values()]
assert.equal(rows().length,1)
assert.equal(sent.filter(x=>x.includes('QA-61')).length,1)
assert.ok(!sent.join('').includes(dir))
const detail=()=>host.act('remote-task-detail',{id:rows()[0].id})
assert.equal((await detail()).result,'QA-61')
assert.equal((await detail()).status,'completed')
console.log('F01/T01 local gateway OK',rows()[0].id)
for(const p of projects)await send(p.alias+'：运行本目录验收脚本')
await until(()=>host.snapshot().projectSessions.length===5)
console.log('F02 running=5')
await until(()=>!host.projects.count)
const intervals=rows().slice(1).map((r,i)=>{
 assert.equal(r.status,'completed')
 const [cwd,start,end]=jobs.get(r.sessionId).output
 assert.equal(cwd,projects[i].workspace)
 assert.ok(host.tasks.detail(r.id).result.includes(cwd))
 return [+start,+end]
})
const overlap=Math.min(...intervals.map(x=>x[1]))-Math.max(...intervals.map(x=>x[0]))
console.log('F02 overlap seconds',overlap,intervals)
assert.ok(overlap>0)
await host.act('remote-set-projects',{projects,parallelLimit:2})
for(const msg of ['A：运行脚本 A1','A：运行脚本 A2','B：运行脚本 B1'])await send(msg)
await until(()=>rows()[6]?.status==='running' && rows()[8]?.status==='running')
assert.equal(rows()[7].status,'queued')
await send('/stop '+rows()[6].id)
await until(()=>rows()[7]?.status==='running')
await until(()=>!host.projects.count)
const statuses=rows().slice(6).map(x=>x.status)
console.log('F03 A1 A2 B1',statuses)
assert.deepEqual(statuses,['cancelled','completed','completed'])
await store.flush()
