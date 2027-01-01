import test from 'node:test'
import assert from 'node:assert/strict'
import {inspectionWidths} from './widths.js'
import {audit} from './engine.js'
import {dashboard} from './server.js'

test('widths default to the original pair and preserve custom order',()=>{
  assert.deepEqual(inspectionWidths(),[390,1280])
  assert.deepEqual(inspectionWidths([2560,768,320]),[2560,768,320])
  assert.deepEqual(inspectionWidths([600]),[600])
  assert.equal(inspectionWidths([320,390,768,1024,1280]).length,5)
})

test('reject invalid, duplicate and oversized width lists',()=>{
  for(const bad of [null,390,[],[319],[2561],[768.5],['768'],[390,390],[320,400,500,600,700,800]])
    assert.throws(()=>inspectionWidths(bad),/widths/)
})

test('URL audit drives one page per selected width',async()=>{
  const sizes=[]
  const driver={launch:async()=>({
    newPage:async({viewport})=>{
      sizes.push(viewport)
      return {
        goto:async()=>({ok:()=>true}),url:()=> 'http://localhost/',
        screenshot:async()=>Buffer.from('test'),
        evaluate:async()=>[{id:'title',ok:true}],close:async()=>{}
      }
    },close:async()=>{}
  })}
  const widths=[375,768,1440]
  const result=await audit('http://localhost/',driver,widths)
  assert.deepEqual(sizes,widths.map(width=>({width,height:844})))
  assert.deepEqual(result.rows.map(r=>r.width),widths)
  assert.deepEqual(result.captures.map(c=>c.width),widths)
})

test('dashboard rejects invalid widths before launching a browser',async()=>{
  let calls=0
  const app=dashboard(async()=>{calls++;throw Error('unexpected audit')})
  await new Promise(resolve=>app.listen(0,'127.0.0.1',resolve))
  try{
    const origin='http://127.0.0.1:'+app.address().port
    for(const payload of [{url:'http://localhost/',widths:[100]},{url:'',widths:[768]}]){
      const res=await fetch(origin+'/run',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify(payload)})
      assert.equal(res.status,400)
      assert.match(await res.text(),/widths/)
    }
    assert.equal(calls,0)
  }finally{app.close()}
})
