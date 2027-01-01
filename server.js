import {scanAccessibility,saveAccessibility} from './accessibility.js'
import {visualRun} from './visual.js'
import {inspectionWidths} from './widths.js'
import {createServer} from 'node:http'
import {readFileSync,readdirSync,existsSync} from 'node:fs'
import {audit,save,parseTarget} from './engine.js'
const home=readFileSync(new URL('home.html',import.meta.url))
export function dashboard(run=audit){
 let busy=false
 const server=createServer(async(req,res)=>{
  const host='127.0.0.1:'+server.address().port
  function send(status,body,type='text/plain'){
   res.writeHead(status,{'Content-Type':type+'; charset=utf-8','X-Frame-Options':'DENY','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
   res.end(body)
  }
  if(req.headers.host!==host)return send(403,'Local access only')
  try{
   if(req.method==='GET'){
    if(req.url==='/')return send(200,home,'text/html')
    if(/^\/reports\/visual-[a-f0-9-]{36}\.html$/.test(req.url))
     return send(200,readFileSync(req.url.slice(1)),'text/html')
    if(/^\/reports\/accessibility-[a-f0-9-]{36}\.(html|json)$/.test(req.url)){
     return send(200,readFileSync(req.url.slice(1)),req.url.endsWith('.json')?'application/json':'text/html')
    }
    if(req.url==='/history'){
     const files=existsSync('reports')?readdirSync('reports').filter(f=>/^run-\d+\.html$/.test(f)).sort().reverse().slice(0,25):[]
     return send(200,JSON.stringify(files),'application/json')
    }
    if(/^\/reports\/run-\d+\.html$/.test(req.url))return send(200,readFileSync(req.url.slice(1)),'text/html')
   }
   if(req.method!=='POST'||req.url!=='/run')return send(404,'Unknown route')
   if(req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json')return send(403,'Open the local dashboard first.')
   let body=''
   req.setEncoding('utf8')
   for await(const chunk of req){
    body+=chunk
    if(body.length>4096)return send(413,'URL too long')
   }
   const {url,widths,mode,limit}=JSON.parse(body)
   if(typeof url!=='string')return send(400,'Expected a URL or an empty string.')
   const target=parseTarget(url)
   if(target?.hostname==='127.0.0.1' && target.host===host)return send(400,'Choose a different site.')
   if(!target && widths!==undefined)return send(400,'Demo widths are fixed.')
   const selected=inspectionWidths(widths)
   if(busy)return send(409,'One inspection is already running.')
   busy=true
   try{
    if(mode==='accessibility'){
     const data=await scanAccessibility(target,selected)
     return send(200,JSON.stringify(saveAccessibility(data)),'application/json')
    }
    const capture=()=>run(url,undefined,selected)
    const summary=mode===undefined?save(await capture()):await visualRun(mode,target,selected,limit,capture)
    send(200,JSON.stringify(summary),'application/json')
   }finally{busy=false}
  }catch(error){send(400,error.message.slice(0,420))}
 })
 return server
}
