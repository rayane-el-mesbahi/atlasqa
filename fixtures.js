export const views = [390,1280]
export const cases = [
 {name:'Order review', broken:false},
 {name:'Regression sample', broken:true}
]
export function fixture(broken){
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Review order</title>
 <style>body{font:16px system-ui;margin:0;background:#f6f6fa}main{padding:22px;max-width:580px;margin:auto}button{padding:12px 22px;background:#19463e;color:white;border:0}section{min-width:${broken?560:0}px}</style></head>
 <body><main><h1>Order review</h1><section>Canvas bag · $24.00</section>
 <p><button>${broken?'':'Confirm order'}</button></p></main></body></html>`
}
export function classify(rows,broken,width){
 const expected=broken?['button',...(width===390?['width']:[])]:[]
 return rows.map(row=>({...row,state:expected.includes(row.id)?(row.ok?'Missed':'Detected'):(row.ok?'Clear':'Review')}))
}
