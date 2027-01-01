import {createRequire} from 'node:module'
import {createServer} from 'node:http'
import assert from 'node:assert/strict'
import {dashboard} from './server.js'
import {audit} from './engine.js'
import {fixture} from './fixtures.js'

const {chromium}=createRequire(import.meta.url)('playwright')
const launch=()=>chromium.launch()
const sample=createServer((req,res)=>{
  res.setHeader('Content-Type','text/html')
  res.end(fixture(true))
})
const app=dashboard((url,_,widths)=>audit(url,{launch},widths))
async function listen(server){
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  return 'http://127.0.0.1:'+server.address().port
}
const browser=await launch()
try{
  const page=await browser.newPage()
  const base=await listen(app)
  await page.goto(base)
  await page.fill('#url',await listen(sample))
  await page.click('#tablet')
  await page.click('form button')
  await page.click('#status a',{timeout:60000})
  assert.deepEqual(await page.locator('#device option').allTextContents(),['All widths','390','768','1280'])
  assert.equal(await page.locator('#shots img').count(),3)
  await page.selectOption('#filter',{index:0})
  assert.equal(await page.locator('#rows details').count(),18)
  await page.selectOption('#device','768')
  assert.equal(await page.locator('#rows details').count(),6)
  await page.selectOption('#filter','Review')
  assert.equal(await page.locator('#rows details').count(),1)
  await page.selectOption('#device','390')
  assert.equal(await page.locator('#rows details').count(),2)
  console.log('Verified three widths, 18 checks and report filtering:',page.url())
  await page.goto(base)
  await page.click('#demo')
  await page.click('#status a',{timeout:60000})
  assert.equal(await page.locator('#rows details').count(),24)
  assert.deepEqual(await page.locator('#device option').allTextContents(),['All widths','390','1280'])
  console.log('Verified original 24-check demo')
}finally{
  await browser.close()
  app.close()
  sample.close()
}
