export function grade(cases,results,green) {
  const ids=cases.map(c=>c[0])
  if (ids.length!==20 || new Set(ids).size!==20 || Object.keys(results).length!==ids.length) throw Error('题目数量错误')
  let pass=0, fail=0
  const stops=[]
  for (const [id,,critical] of cases) {
    const {status,evidence}=results[id]||{}
    if (!['通过','失败','待测','受阻'].includes(status) || typeof evidence!=='string' ||
      (status!=='待测' && !evidence.trim())) throw Error(id+' 状态或证据无效')
    if(status==='通过') pass++
    if(status==='失败') {
      fail++
      if(critical) stops.push(id)
    }
  }
  const completed=pass+fail
  const verdict=!green || stops.length?'阻断':completed<20?'待验收':pass>=18?'通过':'需改进'
  return {pass,fail,completed,stops,verdict,low:pass*5,high:100-fail*5}
}
