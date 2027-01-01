import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {Script} from 'node:vm'
import {focusBox,visualReport} from './visual-report.js'

test('focus box preserves surrounding context for small changes',()=>{
  assert.deepEqual(focusBox(1280,{left:600,right:699,top:200,bottom:239}),{x:530,y:145,w:240,h:150})
  assert.deepEqual(focusBox(390,null),{x:0,y:0,w:390,h:844})
})
test('crop always contains the complete change and stays inside the image',()=>{
  for(const width of [320,390,768,1280,2560]){
    for(const left of [0,100,width-1])for(const top of [0,200,843]){
      for(const right of [left,width-1])for(const bottom of [top,843]){
        const {x,y,w,h}=focusBox(width,{left,right,top,bottom})
        assert.ok(x>=0 && y>=0 && x+w<=width && y+h<=844)
        assert.ok(x<=left && y<=top && x+w>right && y+h>bottom)
      }
    }
  }
})
test('report distinguishes changes from threshold failures and embeds the viewer safely',()=>{
  const input={origin:'<script>untrusted</script>',time:'now',baselineTime:'then',limit:0.5,
    results:[{width:390,total:329160,changed:3933,percent:1.19486,review:true},
      {width:1280,total:1080320,changed:3933,percent:0.36406,review:false}]}
  const html=visualReport(input)
  assert.match(html,/With changes<b>2/)
  assert.match(html,/Over limit<b>1/)
  assert.ok(!html.includes(input.origin))
  const code=html.split('<script>')[1].split('</script>')[0]
  new Script(code)
  assert.ok(html.includes('sha256-'+createHash('sha256').update(code).digest('base64')))
  assert.equal((html.match(/<img /g)||[]).length,6)
  assert.equal((html.match(/ download=/g)||[]).length,6)
})
