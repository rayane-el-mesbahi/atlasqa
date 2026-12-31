import {readFileSync} from 'node:fs'
const template=readFileSync(new URL('./dashboard.html',import.meta.url),'utf8')
export function report(data){
 const encoded=JSON.stringify(data).replaceAll('<','\\u003c')
 return template.replace('/*INJECT*/',()=> 'window.addEventListener("DOMContentLoaded",()=>show('+encoded+'))')
}
