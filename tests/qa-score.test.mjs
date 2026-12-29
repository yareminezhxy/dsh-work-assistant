import test from 'node:test'
import assert from 'node:assert/strict'
import {grade} from '../qa/score.mjs'
import cases from '../qa/cases.json' with {type:'json'}
test('acceptance requires evidence, complete coverage and no blocking failure',()=>{
  const rows=Object.fromEntries(cases.map(([id])=>[id,{status:'通过',evidence:'观察记录'}]))
  assert.equal(grade(cases,rows,true).verdict,'通过')
  assert.equal(grade(cases,rows,false).verdict,'阻断')
  rows.C01.status='失败'
  assert.equal(grade(cases,rows,true).verdict,'阻断')
  rows.C01.status='受阻'
  assert.equal(grade(cases,rows,true).completed,19)
  assert.equal(grade(cases,rows,true).verdict,'待验收')
  rows.C01.evidence=' '
  assert.throws(()=>grade(cases,rows,true))
})
