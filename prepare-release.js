// Run from the repository root. Only synthetic fixtures are used for public examples.
import {readFileSync,writeFileSync,mkdirSync,copyFileSync,mkdtempSync,rmSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {tmpdir} from 'node:os'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {dashboard} from './server.js'
import {audit,save} from './engine.js'
import {visualRun} from './visual.js'
import {scanAccessibility,saveAccessibility} from './accessibility.js'
import './build.js'

const root=process.cwd()
const read=file=>readFileSync(join(root,file),'utf8').replaceAll('\r\n','\n')
const docs=resolve('docs')
const out=resolve('reports','samples-v0.3.0')
const old=read('README.md')
let md=old
if(!md.includes('docs/visual-v0.3.0.png')){
  const intro=/^Test a page in Chromium at .*$/m
  assert.match(md,intro,'Unexpected README opening. Review before updating.')
  md=md.replace(intro,()=>read('docs/overview-v0.3.0.txt').trim())
    .replace('](docs/review.png)','](docs/responsive-v0.3.0.png)')
    .replace('AtlasQA showing three flagged checks on a synthetic checkout page','AtlasQA responsive checkout demo')
    .replace('![Local dashboard with an example URL](docs/dashboard.png)','')
    .replace(/## Start the local dashboard\nOpen PowerShell[^#]*?Keep PowerShell open/, '## Dashboard walkthrough\n\nKeep PowerShell open')
    .replace('A single URL gets 12 checks and two screenshots.','The default pair produces 12 checks and two screenshots.')
    .replace('The history lists the newest 25 HTML reports','The history lists the newest 25 page inspection reports')
    .replace('Each HTML and JSON report includes viewport screenshots','Page inspection reports include viewport screenshots')
}
const work=mkdtempSync(join(tmpdir(),'atlasqa-samples-'))
const app=dashboard()
let browser
try{
  process.chdir(work)
  app.listen(0,'127.0.0.1')
  await once(app,'listening')
  browser=await chromium.launch()
  const page=await browser.newPage({viewport:{width:1080,height:880}})
  const shot=name=>page.screenshot({path:join(work,name+'.png'),fullPage:true})
  await page.goto('http://127.0.0.1:'+app.address().port)
  await shot('dashboard')
  const sample=await audit('')
  assert.equal(sample.rows.length,24)
  assert.equal(sample.rows.filter(r=>r.state==='Detected').length,3)
  const basic=save(sample)
  const visual=await visualRun('example',null,[390,1280],0.5,async()=>sample)
  const data=await scanAccessibility(null,[390,1280])
  assert.deepEqual([data.rules,data.findings],[3,6])
  const access=saveAccessibility(data)
  mkdirSync(out,{recursive:true})
  for(const [name,result] of Object.entries({responsive:basic,visual,accessibility:access})){
    await page.goto(pathToFileURL(resolve(result.file)).href)
    await page.evaluate(()=>Promise.all(Array.from(document.images,img=>img.decode())))
    assert.ok(await page.locator('h1').innerText())
    if(name==='visual')assert.equal(await page.locator('.frame').count(),6)
    if(name==='accessibility')assert.equal(await page.locator('article').count(),6)
    await shot(name)
    copyFileSync(result.file,join(out,name+'.html'))
    if(result!==visual)copyFileSync(result.file.replace(/html$/,'json'),join(out,name+'.json'))
  }
  for(const name of ['dashboard','visual','accessibility','responsive'])
    copyFileSync(name+'.png',join(docs,name+'-v0.3.0.png'))
  const notes=read('docs/release-v0.3.0.md')
  if(read('RELEASE.md').startsWith('AtlasQA v0.2.0 checks one page'))writeFileSync(join(root,'RELEASE.md'),notes)
  if(md!==old)writeFileSync(join(root,'README.md'),md)
  console.log('Verified 24 checks, 3 detections and 6 accessibility instances. Samples saved in',out)
}finally{
  await browser?.close()
  app.close()
  process.chdir(root)
  rmSync(work,{recursive:true,force:true})
}
