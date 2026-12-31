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

async function checkReportKeyboard(page) {
  const focused=async locator=>assert.ok(await locator.evaluate(el=>el===document.activeElement),
    'Expected focus on '+locator)
  const tabTo=async locator=>{
    await page.keyboard.press('Tab')
    await focused(locator)
  }
  const result=page.getByRole('combobox',{name:'Result filter'})
  const width=page.getByRole('combobox',{name:'Viewport'})
  const findings=page.locator('details')
  await tabTo(page.locator('#shots a').first())
  await tabTo(page.locator('#shots a').nth(1))
  await tabTo(result)
  await page.keyboard.press('r')
  await focused(result)
  assert.equal(await result.inputValue(),'Review')
  assert.equal(await findings.count(),3)

  await tabTo(width)
  await page.keyboard.press('ArrowDown')
  await focused(width)
  assert.equal(await width.inputValue(),'390')
  assert.equal(await findings.count(),2)
  assert.equal(await findings.filter({hasText:'390 px'}).count(),2)
  await tabTo(page.getByRole('button',{name:'Export JSON'}))
  await tabTo(page.getByRole('button',{name:'Print / PDF'}))

  const first=findings.first()
  const summary=first.locator('summary')
  await tabTo(summary)
  const evidence=first.locator('p')
  assert.equal(await evidence.count(),1)
  assert.ok(await evidence.isHidden())
  for(const [key,open] of [['Enter',true],['Space',false]]){
    await page.keyboard.press(key)
    await focused(summary)
    assert.equal(await first.evaluate(row=>row.open),open)
    assert.equal(await evidence.isVisible(),open)
  }
  await tabTo(findings.nth(1).locator('summary'))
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
      await checkReportKeyboard(page)
      // Restore both widths for the documentation screenshot.
      await page.locator('#device').selectOption({index:0})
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
