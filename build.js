import {readFileSync,writeFileSync} from 'node:fs'
const read=name=>readFileSync(name,'utf8')
async function demo(){
 const rows=[]
 for(const item of cases)for(const width of views){
  const frame=document.createElement('iframe')
  frame.width=width
  frame.height=840
  const ready=new Promise(resolve=>frame.onload=resolve)
  frame.srcdoc=fixture(item.broken)
  document.body.append(frame)
  await ready
  const checks=inspectPage(frame.contentDocument)
  rows.push(...classify(checks,item.broken,width).map(r=>({...r,width,page:item.name})))
  frame.remove()
 }
 show({demo:true,target:'Local browser · synthetic pages',time:new Date().toISOString(),rows})
}
const script=[read('checks.cjs'),read('fixtures.js').replaceAll('export ',''),demo.toString(),'demo().catch(e=>document.querySelector("h1").textContent=e.message)'].join('\n')
writeFileSync('Open-AtlasQA.html',read('dashboard.html').replace('/*INJECT*/',()=>script))
