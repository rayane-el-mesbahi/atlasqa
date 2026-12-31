import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Script} from 'node:vm'
import inspect from './checks.cjs'
import {classify} from './fixtures.js'
import {report} from './report.js'
const mock=(bad=false,width=390)=>({
 title:bad?'':'Order', documentElement:{lang:bad?'':'en',clientWidth:width,scrollWidth:bad?590:width},
 querySelectorAll:s=>s==='h1'?(bad?[]:[{}]):bad?[{textContent:'',getAttribute:()=>null,querySelector:()=>null}]:[]
})
test('all six rules accept a clean page',()=>assert.ok(inspect(mock()).every(r=>r.ok)))
for(const r of inspect(mock(true)))test('flag '+r.id,()=>assert.equal(r.ok,false))
test('mobile seeded issues are expected',()=>assert.equal(classify(inspect(mock(true)),true,390).filter(r=>r.state==='Detected').length,2))
test('desktop expects only missing label',()=>assert.equal(classify(inspect(mock(true,1280)),true,1280).filter(r=>r.state==='Detected').length,1))
test('missing fault fails demo',()=>assert.equal(classify(inspect(mock()),true,390).filter(r=>r.state==='Missed').length,2))
test('external pages have no seeded faults',()=>assert.ok(classify(inspect(mock(true)),false,390).every(r=>r.state==='Review')))
test('report safely embeds untrusted titles',()=>assert.ok(!report({title:'</script><img>'}).includes('</script><img>')))
test('bundled demo script parses',()=>new Script(readFileSync('Open-AtlasQA.html','utf8').split('<script>')[1].split('</script>')[0]))
