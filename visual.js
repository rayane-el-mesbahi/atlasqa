import {createRequire} from 'node:module'
import {createHash,randomUUID} from 'node:crypto'
import {mkdirSync,writeFileSync,readFileSync,existsSync} from 'node:fs'
import {visualReport} from './visual-report.js'

const {PNG}=createRequire(import.meta.url)('pngjs')
const prefix='data:image/png;base64,'
const encode=image=>prefix+PNG.sync.write(image).toString('base64')

function decode(shot){
  if(!shot.src.startsWith(prefix))throw Error('Expected a PNG screenshot.')
  const image=PNG.sync.read(Buffer.from(shot.src.slice(prefix.length),'base64'))
  if(image.width!==shot.width || image.height!==844)throw Error('Screenshot dimensions do not match the viewport.')
  return image
}

export function compareImages(before,after,limit){
  if(typeof limit!=='number'||!Number.isFinite(limit)||limit<0||limit>100)
    throw Error('Choose a percentage from 0 to 100.')
  if(!before.length || before.length!==after.length ||
     new Set(before.map(s=>s.width)).size!==before.length)throw Error('Different viewport sets.')
  const results=before.map(old=>{
    const next=after.find(s=>s.width===old.width)
    if(!next)throw Error('Missing matching viewport.')
    const a=decode(old), b=decode(next)
    const total=a.width*a.height
    let changed=0, left=a.width, right=-1, top=a.height, bottom=-1
    for(let i=0;i<a.data.length;i+=4){
      const different=a.data[i]!==b.data[i] || a.data[i+1]!==b.data[i+1] ||
        a.data[i+2]!==b.data[i+2] || a.data[i+3]!==b.data[i+3]
      const grey=Math.round(185+(b.data[i]+b.data[i+1]+b.data[i+2])*0.09)
      if(different){
        changed++
        const x=(i/4)%a.width, y=Math.floor(i/4/a.width)
        left=Math.min(left,x)
        right=Math.max(right,x)
        top=Math.min(top,y)
        bottom=Math.max(bottom,y)
      }
      b.data[i]=different?220:grey
      b.data[i+1]=different?20:grey
      b.data[i+2]=different?86:grey
      b.data[i+3]=255
    }
    const percent=100*changed/total
    const bounds=changed?{left,right,top,bottom}:null
    return {width:a.width,bounds,changed,total,percent,review:percent>limit,
      baseline:old.src,current:next.src,difference:encode(b)}
  })
  return {limit,results,review:results.some(r=>r.review)}
}

export async function visualRun(mode,target,widths,limit,capture){
  const demo=mode==='example'
  if(!['baseline','compare','example'].includes(mode)||demo!==!target)
    throw Error('Choose a valid visual action and page.')
  if(!Number.isFinite(limit)||limit<0||limit>100)throw Error('Enter a limit from 0 to 100%.')
  const key=createHash('sha256').update(JSON.stringify([target?.href,[...widths].sort((a,b)=>a-b)])).digest('hex')
  const path='reports/baselines/'+key+'.json'
  if(mode==='baseline' && existsSync(path))throw Error('Baseline exists. Compare it first. To replace it, move '+path+' to a backup folder.')
  if(mode==='compare' && !existsSync(path))throw Error('Save a baseline for this exact URL and width set first.')
  const prior=mode==='compare'?JSON.parse(readFileSync(path,'utf8')):null
  const {captures,time}=await capture()
  mkdirSync('reports/baselines',{recursive:true})
  if(mode==='baseline'){
    writeFileSync(path,JSON.stringify({captures,time}),{flag:'wx'})
    return {saved:path,time}
  }
  const before=demo?captures.filter(c=>c.page==='Order review'):prior.captures
  const after=demo?captures.filter(c=>c.page==='Regression sample'):captures
  const summary=compareImages(before,after,limit)
  const file='reports/visual-'+randomUUID()+'.html'
  const data={...summary,origin:demo?'Simulated checkout':target.origin,time,baselineTime:prior?.time||time}
  writeFileSync(file,visualReport(data),{flag:'wx'})
  return {file,review:summary.review,count:summary.results.length}
}
