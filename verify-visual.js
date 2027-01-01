import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {once} from 'node:events'
import {mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import assert from 'node:assert/strict'
import {dashboard} from './server.js'

async function listen(server){
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  return 'http://127.0.0.1:'+server.address().port
}
let changed=false
const store=createServer((req,res)=>{
  res.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store'})
  res.end(`<!doctype html><html lang="en"><title>Test</title>
    <style>body{margin:0;background:white}div{width:10px;height:10px;background:${changed?'black':'white'}}</style>
    <body><div></div></body></html>`)
})
const app=dashboard()
const root=process.cwd()
const temp=mkdtempSync(join(tmpdir(),'atlas-visual-'))
let browser
try{
  process.chdir(temp)
  const home=await listen(app),url=await listen(store)
  browser=await chromium.launch()
  const page=await browser.newPage()
  await page.goto(home)
  await page.fill('#url',url)
  await page.fill('#widths','390, 768')
  async function run(action){
    const response=page.waitForResponse(r=>r.url()===home+'/run',{timeout:90000})
    await page.click('#'+action)
    const reply=await response
    if(!reply.ok())throw Error(await reply.text())
    await page.waitForSelector('#compare:enabled')
    return reply.json()
  }
  assert.ok((await run('baseline')).saved)
  assert.equal((await run('compare')).review,false)
  console.log('Unchanged baseline passed at 390 and 768 px')
  changed=true
  const diff=await run('compare')
  assert.equal(diff.review,true)
  const report=await browser.newPage()
  await report.goto(home+'/'+diff.file)
  assert.equal(await report.locator('section').count(),2)
  assert.equal(await report.locator('section p').evaluateAll(nodes=>nodes.every(n=>n.textContent.startsWith('100 of '))),true)
  assert.equal(await report.locator('img').count(),6)
  await report.evaluate(()=>Promise.all([...document.images].map(img=>img.decode())))
  const panel=report.locator('section').first()
  assert.equal(await panel.getAttribute('data-w'),'240')
  await panel.locator('.frame').first().click()
  await report.locator('dialog[open] img').waitFor({timeout:5000})
  await report.keyboard.press('Escape')
  await panel.locator('.wipe').click()
  const slider=report.locator('#control input')
  await slider.waitFor({timeout:5000})
  await slider.press('End')
  assert.equal(await slider.inputValue(),'100')
  assert.equal(await report.locator('#stage').evaluate(e=>e.style.getPropertyValue('--split')),'100%')
  await slider.press('Home')
  assert.equal(await slider.inputValue(),'0')
  await report.click('#close')
  await report.setViewportSize({width:390,height:844})
  assert.ok(await report.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await report.emulateMedia({media:'print'})
  assert.equal(await report.locator('#print').isVisible(),false)
  assert.ok((await report.pdf({format:'A4'})).length>1000)
  console.log('Verified focused previews, viewer, keyboard slider, phone layout and PDF rendering')
  console.log('Verified 100 changed pixels at each width and all six images')
  await page.fill('#limit','0.1')
  assert.equal((await run('compare')).review,false)
  await page.fill('#limit','0')
  assert.equal((await run('example')).review,true)
  const download=page.waitForEvent('download')
  await page.click('#visual-status a[download]')
  assert.equal(await (await download).failure(),null)
  console.log('Verified tolerance, checkout example and HTML download')
}finally{
  await browser?.close()
  store.close()
  app.close()
  process.chdir(root)
  rmSync(temp,{recursive:true,force:true})
}
