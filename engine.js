import {createRequire} from 'node:module'
import {writeFileSync,mkdirSync} from 'node:fs'
import inspectPage from './checks.cjs'
import {cases,fixture,views,classify} from './fixtures.js'
import {report} from './report.js'

export function parseTarget(input){
const target=input?new URL(input):null
if(target && (!['http:','https:'].includes(target.protocol)||target.username||target.password))
 throw Error('Supply an HTTP(S) page without credentials.')
return target
}
import {inspectionWidths} from './widths.js'

export async function audit(input,driver,widths){
const target=parseTarget(input)
const selected=target?inspectionWidths(widths):views
const chromium=driver??createRequire(import.meta.url)('playwright').chromium
const result={demo:!target,target:target?.origin||'Chromium · synthetic pages',time:new Date().toISOString(),rows:[],captures:[]}
const browser=await chromium.launch()
try{
 for(const item of target?[{name:'Page',broken:false}]:cases){
  for(const width of selected){
   const page=await browser.newPage({acceptDownloads:false,viewport:{width,height:844}})
   try{
    if(target){
     const response=await page.goto(target.href,{waitUntil:'load',timeout:30000})
     if(!response?.ok())throw Error('Navigation returned '+response?.status())
     if(new URL(page.url()).origin!==target.origin)throw Error('Redirect changed origin. Review the destination before testing.')
    }else await page.setContent(fixture(item.broken))
    const png=await page.screenshot({type:'png',animations:'disabled',caret:'hide',timeout:12000})
    result.captures.push({page:item.name,width,src:'data:image/png;base64,'+png.toString('base64')})
    const checks=await page.evaluate(inspectPage)
    result.rows.push(...classify(checks,item.broken,width).map(r=>({...r,width,page:item.name})))
   }finally{await page.close()}
  }
 }
}finally{await browser.close()}
return result
}
export function save(result){
mkdirSync('reports',{recursive:true})
const base='reports/run-'+Date.now()
writeFileSync(base+'.html',report(result))
writeFileSync(base+'.json',JSON.stringify(result,null,2))
const problems=result.rows.filter(r=>['Review','Missed'].includes(r.state))
return {file:base+'.html',checks:result.rows.length,issues:problems.length}
}
