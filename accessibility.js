import AxeBuilder from '@axe-core/playwright'
import {chromium} from 'playwright'
import {randomUUID} from 'node:crypto'
import {mkdirSync,writeFileSync} from 'node:fs'
import {inspectionWidths} from './widths.js'
import {fixture} from './fixtures.js'
import {accessibilityReport} from './accessibility-report.js'

export const tags=['wcag2a','wcag2aa','wcag21a','wcag21aa']
const impacts=['critical','serious','moderate','minor','unknown']
const fixes={
  'button-name':'Give the button a visible action label, such as “Confirm order”. Verify its accessible name.',
  'label':'Add a visible label whose for attribute matches the input ID. Check the label with a screen reader.',
  'color-contrast':'Increase contrast between text and its background. Retest the normal, hover and focus states.',
  'image-alt':'Describe informative images in alt text. Use empty alt text for decorative images.',
  'link-name':'Use meaningful link text that identifies the destination.'
}
function normalize(rules){
  return rules.map(rule=>({
    id:rule.id,impact:impacts.includes(rule.impact)?rule.impact:'unknown',
    title:rule.help,help:rule.helpUrl,tags:rule.tags.filter(tag=>tag.startsWith('wcag')),
    guidance:Object.hasOwn(fixes,rule.id)?fixes[rule.id]:rule.description,
    nodes:rule.nodes.map(node=>({
      selector:JSON.stringify(node.target),
      element:(node.html||'').match(/^<([a-z0-9:-]+)/i)?.[1]||'element',
      reason:node.failureSummary||rule.description
    }))
  })).sort((a,b)=>impacts.indexOf(a.impact)-impacts.indexOf(b.impact))
}

export function summarize(target,scans){
  if(!scans.length)throw Error('No accessibility scans completed.')
  const failures=scans.flatMap(s=>s.violations)
  const count=key=>scans.reduce((sum,s)=>sum+s[key].reduce((n,r)=>n+r.nodes.length,0),0)
  return {target,time:new Date().toISOString(),tags,scans,
    rules:new Set(failures.map(r=>r.id)).size,findings:count('violations'),manual:count('incomplete')}
}

export async function scanAccessibility(target,widths,driver=chromium){
  const selected=inspectionWidths(widths)
  const scans=[]
  const browser=await driver.launch()
  try{
    for(const width of selected){
      const context=await browser.newContext({acceptDownloads:false,viewport:{width,height:844}})
      try{
        const page=await context.newPage()
        if(target){
          const response=await page.goto(target.href,{waitUntil:'load',timeout:30000})
          if(!response?.ok())throw Error('Page failed to load. Check the URL.')
          if(new URL(page.url()).origin!==target.origin)throw Error('Review the redirect destination before testing.')
        }else{
          await page.setContent(fixture(true).replace('</main>',
            '<input id="email" type="email"><p style="background:white;color:#bbb">Shipping included</p></main>'))
        }
        const result=await new AxeBuilder({page}).withTags([...tags]).analyze()
        scans.push({width,version:result.testEngine.version,passes:result.passes.length,
          violations:normalize(result.violations),incomplete:normalize(result.incomplete)})
      }finally{await context.close()}
    }
  }finally{await browser.close()}
  return summarize(target?.origin||'Simulated checkout',scans)
}

export function saveAccessibility(data){
  const file='reports/accessibility-'+randomUUID()
  const html=accessibilityReport(data)
  mkdirSync('reports',{recursive:true})
  writeFileSync(file+'.json',JSON.stringify(data,null,2),{flag:'wx'})
  writeFileSync(file+'.html',html,{flag:'wx'})
  return {file:file+'.html',json:file+'.json',findings:data.findings,manual:data.manual}
}
