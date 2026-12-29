import {execFileSync} from 'node:child_process'
import {mkdtempSync,realpathSync,existsSync,cpSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {WorkAssistantStore} from '../src/host/core/store.js'
import {createAssistantService} from '../src/host/core/service.js'
import {withGitTree} from '../src/host/sync/sync-git.js'
const dir=realpathSync(process.argv[2])
assert.match(dir,/^\/private\/tmp\/wa-qa\.[a-zA-Z0-9]+$/)
assert.ok(existsSync(dir+'/.wa-lab'))
const root=mkdtempSync(dir+'/git-')
process.env.HOME=root
process.env.GIT_CONFIG_GLOBAL='/dev/null'
process.env.GIT_CONFIG_NOSYSTEM='1'
const repo=root+'/private.git'
execFileSync('git',['init','--bare','-q',repo])
cpSync(dir+'/.dsh/data/work-assistant',root+'/local',{recursive:true})
const store=new WorkAssistantStore({filePath:root+'/local/state.json'})
const project=store.state.conversations.find(c=>c.id==='qa-A').project
const path=root+'/local/projects/'+project.key+'.json'
const original=readFileSync(path,'utf8')
assert.match(original,/QA-A-73/)
const repository=(cwd,target,fn)=>withGitTree(cwd,repo,target.branch,fn)
const service=createAssistantService({store,repository})
const preview=async mode=>(await service.act('sync-preview',{url:'https://gitee.com/example/qa.git',branch:'main',privateRepo:true,mode})).outcome
const confirm=plan=>service.act('sync-confirm',{id:plan.id,confirm:true})
store.addRemoteBinding({userId:'private-user',chatId:'private-chat'})
await service.act('add-memory',{content:'QA-PUBLIC-19',scope:'long',category:'preference'})
await service.act('review-library',{confirm:true});const plan=await preview('push')
assert.equal(plan.changes.memories.added,1)
await confirm(plan)
const diff=execFileSync('git',['--git-dir',repo,'show','main','--format='],{encoding:'utf8'})
assert.match(diff,/QA-PUBLIC-19/)
assert.doesNotMatch(diff,/QA-A-73|private-user|private-chat|qa-day|wa-qa\.|周报先写结论|access_token|password/)
console.log('S01 local bare Git commit: public only')
await service.act('add-memory',{content:'QA-LOCAL-20',scope:'long',category:'preference'})
assert.equal((await service.getState()).sync.dirty,true)
const cancelled=await preview('pull')
assert.ok(store.state.memories.some(m=>m.content==='QA-LOCAL-20'))
const pull=await preview('pull')
await assert.rejects(confirm(cancelled))
await confirm(pull)
assert.ok(store.state.memories.some(m=>m.content==='QA-PUBLIC-19'))
assert.ok(!store.state.memories.some(m=>m.content==='QA-LOCAL-20'))
assert.equal(readFileSync(path,'utf8'),original)
console.log('S02 dirty, discard, stale rejection, pull, project unchanged')
