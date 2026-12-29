import {mkdirSync,readFileSync,readdirSync,writeFileSync,existsSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {grade} from './score.mjs'
const read=p=>JSON.parse(readFileSync(p,'utf8'))
const write=(p,data)=>writeFileSync(p,data,{flag:'wx'})
const digest=files=>{
  const hash=createHash('sha256')
  for(const f of files.sort()) hash.update(f).update(readFileSync(f))
  return hash.digest('hex').slice(0,16)
}
const cases=read('qa/cases.json')
const version=read('package.json').version
const suite=digest(['qa/cases.json','qa/score.mjs','qa/README.md'])
const build=digest(['dist/client.js','index.js','package.json','cordis.patch.yml',...readdirSync('src/host',{recursive:true}).filter(f=>/\.m?js$/.test(f)).map(f=>'src/host/'+f)])
const dir='qa/reports/'
mkdirSync(dir,{recursive:true})
const now=new Date().toISOString()
const arg=process.argv[2]
const file=arg && arg!=='--init'?arg:dir+now.replaceAll(':','-')+'-'+version+'.json'
if(!/^qa\/reports\/[\w.-]+\.json$/.test(file)) throw Error('实测文件须放在 qa/reports 下')
if(!arg || arg==='--init') {
  const results=Object.fromEntries(cases.map(([id])=>[id,{status:'待测',evidence:''}]))
  write(file,JSON.stringify({version,suite,build,created:now,environment:'',results},null,2)+'\n')
  console.log(file)
  if(arg) process.exit(0)
}
const run=read(file)
if(run.version!==version || run.suite!==suite || run.build!==build) throw Error('版本、题库或源码已变化，请重新实测')
const report=file.slice(0,-5)+'.md'
if(existsSync(report)) throw Error('已有报告，请新建实测表')
const summary=grade(cases,run.results,true)
if(summary.completed && !run.environment.trim()) throw Error('缺少实测环境')
const tests=['tests'].flatMap(d=>readdirSync(d).filter(f=>f.endsWith('.test.mjs')).map(f=>d+'/'+f))
const result=spawnSync(process.execPath,['--test','--test-reporter=spec',...tests],{encoding:'utf8',timeout:180000,env:{...process.env,NO_COLOR:'1'}})
const out=result.stdout||''
const count=k=>Number(out.match(new RegExp('^ℹ '+k+' (\\d+)','m'))?.[1])
const pass=count('pass'),total=count('tests')
const green=result.status===0 && pass>0 && total===pass
if(!green) console.error(out.slice(-1800),result.stderr?.slice(-500))
const g=grade(cases,run.results,green)
const prior=readdirSync(dir).filter(f=>f.endsWith('.json') && existsSync(dir+f.slice(0,-5)+'.md')).sort().reverse()
const old=prior.map(f=>read(dir+f)).find(r=>r.suite===suite && r.created<run.created)
const clean=s=>s.replaceAll('|','／').replace(/[\r\n]/g,' ')
const rows=cases.map(([id,title,critical,step,expected])=>{
  const {status,evidence}=run.results[id]
  const prev=old?.results[id]?.status
  const both=[status,prev].every(v=>['通过','失败'].includes(v))
  return [id,title+(critical?' ★':''),step,expected,status,evidence||'—',both?(prev===status?'持平':status==='通过'?'改善':'退化'):'—'].map(clean).join(' | ')
})
const lines=[
  '# 工作助理 '+version+' · '+g.verdict,'',
  '实测 '+g.completed+'/20，覆盖率 '+g.completed*5+'%。通过 '+g.pass+'，失败 '+g.fail+'，未完成 '+(20-g.completed)+'。',
  g.completed===20?'体验分 '+g.low+'/100。':'总分暂缺。已确认 '+g.low+' 分，剩余项全通过时最高 '+g.high+' 分。',
  '阻断场景 '+(g.stops.join('、')||'无')+'。自动回归 '+(green?'通过':'异常')+'（'+(pass||0)+'/'+(total||0)+'），不计体验分。','',
  run.environment||'未做实机验收', '', '实测表创建于 '+run.created+'，报告生成于 '+now+'。Node '+process.version+'。构建 '+build+'，题库 '+suite+'。',
  old?'对比上次实测表 '+old.version+' '+old.created:'首次基线，无可比报告。','',
  '★ 为阻断项。未完成项不计为失败，也不能据此判定可用。','',
  '编号 | 场景 | 操作 | 通过条件 | 结果 | 去敏证据 | 变化','---|---|---|---|---|---|---',...rows,'']
write(report,lines.join('\n'))
console.log(report,lines.slice(0,5).join('\n'))
process.exitCode=g.verdict==='通过'?0:g.verdict==='待验收'?2:1
