// Capture only app views generated from synthetic fixtures in a fresh directory.
import {chromium} from 'playwright'
import {createServer} from 'node:http'
import {once} from 'node:events'
import {mkdtempSync,rmSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import assert from 'node:assert/strict'
import {fixture} from './fixtures.js'
import {dashboard} from './server.js'

async function local(server) {
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  return 'http://127.0.0.1:'+server.address().port
}
const store=createServer((req,res)=>{
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'})
  res.end(fixture(req.url==='/broken'))
})
const app=dashboard()
const root=process.cwd()
const work=mkdtempSync(join(tmpdir(),'atlas-docs-'))
const docs=join(root,'docs')
mkdirSync(docs,{recursive:true})
process.chdir(work)
let browser
try {
  const home=await local(app)
  const site=await local(store)
  browser=await chromium.launch()
  const page=await browser.newPage({viewport:{width:1080,height:850}})
  const capture=async name=>page.screenshot({path:join(docs,name+'.png'),fullPage:true})
  for(const path of ['/','/broken']){
    await page.goto(home)
    await page.locator('#url').fill(site+path)
    if(path==='/')await capture('dashboard')
    await page.locator('form button').click()
    await page.locator('#status a').click({timeout:90000})
    await page.locator('#shots img').first().waitFor()
    assert.equal(await page.locator('details').count(),12)
    assert.equal(await page.locator('#shots img').count(),2)
    await page.evaluate(()=>Promise.all(Array.from(document.images,img=>img.decode())))
    const flagged=await page.locator('details:has(.Review)').evaluateAll(rows=>rows.map(row=>
      [row.querySelector('b').textContent,parseInt(row.querySelector('small').textContent.split('·')[1],10)]))
    assert.deepEqual(flagged,path==='/'?[]:[
      ['Button labels',390],['Horizontal fit',390],['Button labels',1280]
    ])
    assert.equal(await page.locator('.Clear').count(),12-flagged.length)
    console.log(path,12-flagged.length,'clear,',flagged.length,'review')
    if(path==='/broken'){
      await page.locator('#filter').selectOption({label:'Review'})
      assert.equal(await page.locator('details').count(),3)
      await page.locator('summary').nth(1).click()
      await capture('review')
    }
  }
  console.log('URL checks passed. Screenshots saved in docs.')
} finally {
  await browser?.close()
  app.close()
  store.close()
  process.chdir(root)
  rmSync(work,{recursive:true,force:true})
}
