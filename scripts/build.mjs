import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {Script} from 'node:vm'
import assert from 'node:assert/strict'
const read=file=>readFileSync(file,'utf8')
const root='src/client/'
const order=JSON.parse(read(root+'order.json'))
const parts=readdirSync(root,{recursive:true}).filter(f=>f.endsWith('.js') && f!=='entry.js')
assert.deepEqual(order.map(k=>k+'.js').sort(),parts.sort(),'Update src/client/order.json')
const template=read(root+'entry.js')
const marker='    /* @sections */'
assert.equal(template.split(marker).length,2)
const code=template.replace(marker,()=>order.map(k=>read(root+k+'.js').trimEnd()).join('\n\n'))
new Script(code,{filename:'client.js'})
if(process.argv.includes('--check')) assert.ok(code===read('client.js'),'Run npm run build to update client.js')
else writeFileSync('client.js',code)
