import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'

const css=readFileSync(new URL('./visual-report.css',import.meta.url),'utf8')
const script=readFileSync(new URL('./visual-viewer.js',import.meta.url),'utf8').replace(/\r\n?/g,'\n')
const hash=createHash('sha256').update(script).digest('base64')
function escape(value){
  return String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
}

// One crop for all three images. Bounds include the last changed pixel.
export function focusBox(width,bounds){
  if(!bounds)return {x:0,y:0,w:width,h:844}
  const {left,right,top,bottom}=bounds
  const w=Math.min(width,Math.max(240,right-left+97))
  const h=Math.min(844,Math.max(150,bottom-top+97))
  const x=Math.max(0,Math.min(width-w,Math.floor((left+right+1-w)/2)))
  const y=Math.max(0,Math.min(844-h,Math.floor((top+bottom+1-h)/2)))
  return {x,y,w,h}
}

const labels={baseline:'Baseline',current:'Current',difference:'Difference'}
function panel(row){
  const {width,bounds,changed,total,percent,review}=row
  const {x,y,w,h}=focusBox(width,bounds)
  const frame=`--cap:${410*w/h}px;--paper:${85*w/h}mm;--ratio:${w}/${h};--size:${100*width/w}%;--left:${-100*x/w}%;--top:${-100*y/h}%`
  const zoomed=w<width||h<844
  const images=Object.entries(labels).map(([key,label])=>{
    const src=escape(row[key])
    return `<figure>
      <figcaption>${label}<a href="${src}" download="${key}-${width}.png" aria-label="Download ${label} PNG at ${width} pixels">PNG ↓</a></figcaption>
      <button class="frame" data-view="${key}" aria-label="Expand ${label} at ${width} pixels">
        <img src="${src}" alt="${label} at ${width} pixels">
      </button>
    </figure>`
  }).join('')
  return `<section data-width="${width}" data-x="${x}" data-w="${w}" data-h="${h}" style="${frame}">
    <header><h2>${width} × 844 px</h2><strong class="${review?'review':'pass'}">${review?'Review':'Within limit'}</strong></header>
    <p>${changed.toLocaleString('en-US')} of ${total.toLocaleString('en-US')} pixels changed · ${percent.toFixed(5)}%</p>
    <div class="grid">${images}</div>
    <footer><small>${zoomed?'Detail · '+w+' × '+h+' px at ('+x+', '+y+')':'Full viewport'} · Pink marks changed pixels</small>
    <button class="wipe">Compare with slider</button></footer>
  </section>`
}

export function visualReport({origin,time,baselineTime,limit,results}){
  const flagged=results.filter(r=>r.review).length
  const changed=results.filter(r=>r.changed>0).length
  const status=flagged?'Review changes':changed?'Changes within limit':'No pixel changes'
  const dates=time===baselineTime?'Same run · '+escape(time):
    'Baseline '+escape(baselineTime)+' · Current '+escape(time)
  return `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'sha256-${hash}'; base-uri 'none'; form-action 'none'">
<title>AtlasQA · Visual comparison</title><style>${css}</style>
<body><main>
<header class="brand"><span><i>Λ</i> AtlasQA <small>/ Visual comparison</small></span><button id="print">Print / Save PDF</button></header>
<header class="heading"><h1>${escape(origin)}</h1><strong class="${flagged?'review':'pass'}">${status}</strong></header>
<small>${dates}</small>
<div class="metrics">
  <div>Viewports tested<b>${results.length}</b></div><div>With changes<b>${changed}</b></div>
  <div>Over limit<b>${flagged}</b></div><div>Allowed change<b>${limit}%</b></div>
</div>
<aside>${changed?'Review changed controls even when the percentage is within the limit.':'The captured pixels match. Test interactions separately.'}
 Percentages use the entire viewport. <span>Click a preview for the full image.</span></aside>
${results.map(panel).join('')}
<small>Exact pixel comparison · Visible area only · Fonts and dynamic content may affect results.</small>
</main>
<dialog aria-labelledby="viewer-title">
<header><h2 id="viewer-title"></h2><button id="close" autofocus>Close ×</button></header>
<div id="stage"></div>
<label id="control">Baseline <input type="range" min="0" max="100" value="50" aria-label="Percentage of baseline visible"> Current</label>
</dialog>
<script>${script}</script></body></html>`
}
