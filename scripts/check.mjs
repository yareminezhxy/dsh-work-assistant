import {dirname,resolve} from 'node:path'
import {readdirSync,readFileSync,existsSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
const read=f=>readFileSync(f,'utf8')
execFileSync(process.execPath,['scripts/privacy.mjs'], {stdio:'inherit'})
const pkg=JSON.parse(read('package.json'))
assert.ok(read('cordis.patch.yml').includes(pkg.name))
assert.ok(read('LICENSE').includes('MIT License'))
execFileSync(process.execPath,['scripts/build.mjs','--check'])
const code=['dist/client.js','index.js',...['src','qa','tests','scripts'].flatMap(d=>readdirSync(d,{recursive:true}).filter(f=>/\.m?js$/.test(f)).map(f=>d+'/'+f))]
for(const f of code) execFileSync(process.execPath,['--check',f])
for(const f of readdirSync('locale')) JSON.parse(read('locale/'+f))
for(const f of ['README.md','README.en.md','CHANGELOG.md','CONTRIBUTING.md','docs/install.md','src/README.md','docs/release-review.md']){
 for(const [,target] of read(f).matchAll(/\]\(([^)]+)\)/g)){
   if(!target.startsWith('http')) assert.ok(existsSync(resolve(dirname(f),target.split('#')[0])),target)
 }
}
console.log('Checked',code.length,'modules and public docs')
