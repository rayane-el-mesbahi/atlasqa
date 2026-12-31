import {createRequire} from 'node:module'
import {dashboard} from './server.js'
import assert from 'node:assert/strict'
const {chromium}=createRequire(import.meta.url)('playwright')
const browser=await chromium.launch()
const server=dashboard()
try{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
 const page=await browser.newPage()
 await page.goto('http://127.0.0.1:'+server.address().port)
 await page.locator('#demo').click()
 await page.locator('#status a').click({timeout:60000})
 await page.locator('#shots img').first().waitFor()
 assert.equal(await page.locator('#shots img').count(),4)
 assert.equal(await page.locator('details').count(),24)
 assert.equal(await page.locator('.Detected').count(),3)
 assert.equal(await page.locator('.Review,.Missed').count(),0)
 console.log('Dashboard demo passed')
}finally{server.close();await browser.close()}
