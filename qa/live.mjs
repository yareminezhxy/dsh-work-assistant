import fs from 'node:fs'
import assert from 'node:assert/strict'
const dir=process.argv[2]
assert.match(dir,/^\/private\/tmp\/wa-qa\.[a-zA-Z0-9]+$/)
assert.equal(fs.realpathSync(dir),dir)
assert.ok(fs.existsSync(dir+'/.wa-lab'))
const url=new URL(fs.readFileSync(dir+'/boot.log','utf8').match(/dsh web: (\S+)/)[1])
assert.equal(url.hostname,'127.0.0.1')
const endpoint=new URL('/api/work-assistant',url)
const login=await fetch(url,{redirect:'manual'})
const cookie=login.headers.getSetCookie().map(s=>s.split(';')[0]).join('; ')
console.log('Login',login.status,!!cookie)
async function call(action,payload) {
  const r=await fetch(endpoint,{redirect:'error',method:action?'POST':'GET',headers:{cookie,origin:url.origin,'content-type':'application/json'},body:action?JSON.stringify({action,payload}):undefined})
  assert.equal(r.status,200)
  const d=await r.json()
  assert.ok(d.ok)
  return d
}
const {state}=await call()
assert.ok(state.remote.workspace.startsWith(dir+'/'))
console.log('Isolated DSH HTTP ready',state.memories.length)
import {rank,chooseContext} from '../src/host/memory/memory.js'
import {WorkAssistantStore} from '../src/host/core/store.js'
import {projectRouter} from '../src/host/workspace/spaces.js'
const path=dir+'/.dsh/data/work-assistant/state.json'
const reload=()=>new WorkAssistantStore({filePath:path})
const id='qa-day'
if (!state.conversations.some(c=>c.id===id)) await call('add-conversation',{id})
await call('capture-mode',{mode:'smart'})
for(const acceptedText of ['记住我的周报先写结论','天气如何？','记住我的周报先写结论'])
  await call('update-conversation',{id,acceptedText})
let snap=(await call()).state
const pref=snap.memories.filter(m=>m.content.includes('周报先写结论'))
assert.equal(pref.length,1)
assert.equal(snap.notes[pref[0].id].session,id)
assert.equal(snap.notes[pref[0].id].method,'对话自动记录')
assert.ok(!snap.memories.some(m=>m.content.includes('天气')))
console.log('M01 unique=1 weather=0 source=chat')
if (!snap.archive.some(m=>m.content==='简报先列风险和结论')) {
 const ids=[]
 for(const content of ['简报先列风险','简报风险优先']) {
   const m=await call('add-memory',{content,category:'preference',scope:'long',tags:'QA'})
   ids.push(m.outcome.memory.id)
 }
 snap=(await call()).state
 assert.equal(rank(snap.memories,snap.notes,'QA',true).filter(x=>ids.includes(x.id)).length,2)
 const merged=(await call('merge-memory',{ids,content:'简报先列风险和结论'})).state
 const row=merged.memories.find(m=>m.content==='简报先列风险和结论')
 assert.deepEqual(merged.notes[row.id].parents,ids)
 assert.ok(merged.notes[row.id].tags.includes('QA'))
 await call('archive-memory',{id:row.id})
}
assert.ok(!chooseContext([reload()],'简报').items.some(x=>x.m.content.includes('简报')))
console.log('M02 tag=2 merge=2 parents retained archived excluded')
const projects=[]
for(const k of ['A','B']){
 const cwd=dir+'/projects/'+k
 const sid='qa-'+k
 if(!state.conversations.some(c=>c.id===sid)){
   await call('bind-space',{name:'测试'+k,path:cwd,kind:k==='A'?'company':'personal'})
   await call('add-conversation',{id:sid,cwd,scene:'开发'})
 }
 const key=(await call()).state.conversations.find(c=>c.id===sid).project.key
 if(k==='A') await call('project-memory',{id:key,action:'add-memory',input:{scope:'long',content:'QA-A-73',category:'project'}})
 projects.push({sid,cwd})
}
for(const i of [0,1,0]){
 const {sid,cwd}=projects[i]
 const layers=projectRouter(reload(),store=>({store}))(sid,cwd).layers
 const ctx=chooseContext(layers,'QA-A-73','开发')
 assert.equal(ctx.items.some(x=>x.m.content==='QA-A-73'),!i)
}
console.log('M03 real disk context A=true B=false A=true')
