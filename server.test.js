import test from 'node:test'
import assert from 'node:assert/strict'
import {dashboard} from './server.js'
import {audit,parseTarget} from './engine.js'
import {readFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {Script} from 'node:vm'
import {report} from './report.js'

test('reject credentials and non-web URLs',()=>{
 for(const url of ['file:///tmp/page','https://name:pass@example.com','bad'])assert.throws(()=>parseTarget(url))
})
test('local page URL preserves port',()=>assert.equal(parseTarget('http://localhost:3000/a').port,'3000'))
test('dashboard and embedded report scripts parse',()=>{
 for(const html of [readFileSync('home.html','utf8'),report({rows:[]})])
  new Script(html.split('<script>')[1].split('</script>')[0])
})
test('demo collects a PNG per page and width using a browser double',async()=>{
 const result=await audit('',{launch:async()=>({
  newPage:async()=>({setContent:async()=>{},screenshot:async()=>Buffer.from('abc'),evaluate:async()=>[],close:async()=>{}}),
  close:async()=>{}
 })})
 assert.deepEqual(result.captures.map(s=>s.width),[390,1280,390,1280])
 assert.equal(result.captures[0].src,'data:image/png;base64,YWJj')
})
test('loopback dashboard integration',async t=>{
 const old=process.cwd(),temp=mkdtempSync(join(tmpdir(),'atlas-test-'))
 process.chdir(temp)
 let release,ready
 const started=new Promise(resolve=>ready=resolve)
 const app=dashboard(async()=>{ready();await new Promise(resolve=>release=resolve);return {rows:[],demo:true}})
 await new Promise(resolve=>app.listen(0,'127.0.0.1',resolve))
 const base='http://127.0.0.1:'+app.address().port
 const post=(url,origin=base)=>fetch(base+'/run',{method:'POST',headers:{origin,'content-type':'application/json'},body:JSON.stringify({url})})
 try{
  assert.equal((await fetch(base)).status,200)
  assert.equal((await post('','https://example.org')).status,403)
  assert.equal((await post('file:///tmp')).status,400)
  assert.equal((await post(base)).status,400)
  const pending=post('')
  await started
  assert.equal((await post('')).status,409)
  release()
  const summary=await (await pending).json()
  const history=await (await fetch(base+'/history')).json()
  assert.equal(summary.file,'reports/'+history[0])
  assert.equal((await fetch(base+'/'+summary.file)).status,200)
  assert.equal((await fetch(base+'/reports/other.html')).status,404)
 }finally{
  release?.()
  app.close()
  process.chdir(old)
  rmSync(temp,{recursive:true,force:true})
 }
})
