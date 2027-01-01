import test from 'node:test'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {dashboard} from './server.js'
import {compareImages} from './visual.js'
const {PNG}=createRequire(import.meta.url)('pngjs')

function shot(width=320,changed=0,page='Page'){
  const image=new PNG({width,height:844})
  image.data.fill(255)
  image.data.fill(0,0,changed*4)
  return {width,page,src:'data:image/png;base64,'+PNG.sync.write(image).toString('base64')}
}
const blank=shot()
test('unchanged images pass at zero tolerance',()=>{
  const result=compareImages([blank],[blank],0)
  assert.equal(result.review,false)
  assert.equal(result.results[0].changed,0)
})
test('a single pixel is marked in pink and fails at zero',()=>{
  const [row]=compareImages([blank],[shot(320,1)],0).results
  assert.equal(row.review,true)
  assert.equal(row.changed,1)
  assert.deepEqual(row.bounds,{left:0,right:0,top:0,bottom:0})
  const pixels=PNG.sync.read(Buffer.from(row.difference.split(',')[1],'base64')).data
  assert.deepEqual([...pixels.subarray(0,4)],[220,20,86,255])
  assert.equal(pixels[4],pixels[5])
})
test('threshold equality passes and a higher change fails per width',()=>{
  const result=compareImages([blank,shot(400)],[shot(400,33761),shot(320,27008)],10)
  assert.equal(result.results[0].percent,10)
  assert.equal(result.results[0].review,false)
  assert.equal(result.results[1].review,true)
  assert.equal(compareImages([blank],[shot(320,27009)],10).review,true)
})
test('invalid thresholds and incompatible dimensions are rejected',()=>{
  for(const x of [-1,101,NaN,Infinity,'0',null])assert.throws(()=>compareImages([blank],[blank],x))
  assert.throws(()=>compareImages([blank],[shot(400)],1))
  assert.throws(()=>compareImages([blank],[{...shot(400),width:320}],1))
})
test('local API protects baseline, matches exact URL and supports demo and downloads',async()=>{
  const old=process.cwd(), temp=mkdtempSync(join(tmpdir(),'atlas-vis-'))
  process.chdir(temp)
  let changed=0
  const app=dashboard(async url=>({time:new Date().toISOString(),captures:url?[shot(320,changed)]:
    [shot(390,0,'Order review'),shot(390,10,'Regression sample')]}))
  try{
    await new Promise(resolve=>app.listen(0,'127.0.0.1',resolve))
    const origin='http://127.0.0.1:'+app.address().port
    const post=(mode,url='http://localhost/cart')=>fetch(origin+'/run',{
      method:'POST',headers:{origin,'Content-Type':'application/json'},
      body:JSON.stringify({url,mode,widths:url?[320]:undefined,limit:0})})
    assert.equal((await post('compare')).status,400)
    assert.equal((await post('baseline')).status,200)
    assert.equal((await post('compare','http://localhost/other')).status,400)
    assert.equal((await (await post('compare')).json()).review,false)
    changed=1
    assert.equal((await post('baseline')).status,400)
    const result=await (await post('compare')).json()
    assert.equal(result.review,true)
    const html=await (await fetch(origin+'/'+result.file)).text()
    assert.match(html,/1 of 270,080 pixels/)
    assert.match(html,/difference-320.png/)
    assert.equal((await (await post('example','')).json()).review,true)
    assert.equal((await fetch(origin+'/reports/baselines/test.json')).status,404)
  }finally{
    app.close()
    process.chdir(old)
    rmSync(temp,{recursive:true,force:true})
  }
})
