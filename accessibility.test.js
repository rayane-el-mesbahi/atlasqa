import test from 'node:test'
import assert from 'node:assert/strict'
import {scanAccessibility,summarize} from './accessibility.js'
import {accessibilityReport} from './accessibility-report.js'

const rule={id:'label',title:'Label',impact:'critical',help:'javascript:alert(1)',tags:['wcag2a'],
  guidance:'<script>bad()</script>',nodes:[{selector:'<img src=x>',element:'input',reason:'Missing'}]}
const scan={width:390,version:'test',passes:1,violations:[rule],incomplete:[]}
test('repeated failures count once per rule and separately per element and width',()=>{
  const data=summarize('Demo',[scan,{...scan,width:768,incomplete:[rule]}])
  assert.deepEqual([data.rules,data.findings,data.manual],[1,2,1])
})
test('empty scans cannot produce a clean report',()=>{
  assert.throws(()=>summarize('Demo',[]),/No accessibility scans/)
})
test('manual checks stay separate and unsafe markup and links stay inert',()=>{
  const data=summarize('<script>',[{...scan,violations:[],incomplete:[rule]}])
  const html=accessibilityReport(data)
  assert.equal(data.findings,0)
  assert.match(html,/Verify manually/)
  assert.match(html,/&lt;img src=x&gt;/)
  assert.doesNotMatch(html,/<script>|javascript:/)
})
test('redirect to a different origin aborts the scan and closes both resources',async()=>{
  const closed=[]
  const page={goto:async()=>({ok:()=>true}),url:()=> 'https://other.example/'}
  const context={newPage:async()=>page,close:async()=>closed.push('context')}
  const driver={launch:async()=>({newContext:async()=>context,close:async()=>closed.push('browser')})}
  await assert.rejects(scanAccessibility(new URL('https://test.example'),[390],driver),/redirect/)
  assert.deepEqual(closed,['context','browser'])
})
