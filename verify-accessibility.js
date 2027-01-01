import {chromium} from 'playwright'
import {once} from 'node:events'
import {createServer} from 'node:http'
import {mkdtempSync,rmSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {dashboard} from './server.js'

async function local(server){
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  return 'http://127.0.0.1:'+server.address().port
}
const app=dashboard()
const sample=createServer((req,res)=>{
  res.writeHead(200,{'Content-Type':'text/html'})
  res.end('<!doctype html><html lang="en"><title>Checkout</title><main><button>Confirm</button></main></html>')
})
const old=process.cwd()
const temp=mkdtempSync(join(tmpdir(),'atlas-axe-'))
let browser
try{
  process.chdir(temp)
  const home=await local(app),url=await local(sample)
  browser=await chromium.launch()
  const page=await browser.newPage()
  page.setDefaultTimeout(60000)
  await page.goto(home)
  const run=async button=>{
    const pending=page.waitForResponse(r=>r.url()===home+'/run')
    await page.click(button)
    const res=await pending
    if(!res.ok())throw Error(await res.text())
    await page.waitForSelector('#audit-example:enabled')
    return res.json()
  }
  const example=await run('#audit-example')
  const downloaded=page.waitForEvent('download')
  await page.getByText('Download JSON',{exact:true}).click()
  const data=JSON.parse(readFileSync(await (await downloaded).path(),'utf8'))
  assert.deepEqual(data.scans.map(s=>s.width),[390,1280])
  for(const scan of data.scans){
    for(const id of ['button-name','label','color-contrast'])
      assert.ok(scan.violations.some(r=>r.id===id && r.nodes.length),id)
  }
  console.log('Verified button names, form labels and contrast at both demo widths')
  const report=await browser.newPage({viewport:{width:390,height:844}})
  await report.goto(home+'/'+example.file)
  assert.equal(await report.locator('section').count(),2)
  assert.ok(await report.locator('article code').count()>=6)
  assert.ok(await report.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  assert.ok((await report.pdf({format:'A4'})).length>1000)
  const html=page.waitForEvent('download')
  await page.locator('#a11y-status a[download]').first().click()
  assert.ok(readFileSync(await (await html).path(),'utf8').includes('button-name'))
  console.log('Verified phone layout, PDF rendering and HTML/JSON downloads')
  await page.fill('#url',url)
  await page.fill('#widths','768')
  const custom=await run('#audit-access')
  const result=await (await fetch(home+'/'+custom.json)).json()
  assert.deepEqual(result.scans.map(s=>s.width),[768])
  assert.equal(result.findings,0)
  console.log('Verified custom URL at 768 px with a labeled button')
}finally{
  await browser?.close()
  app.close()
  sample.close()
  process.chdir(old)
  rmSync(temp,{recursive:true,force:true})
}
