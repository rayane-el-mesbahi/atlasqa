function escape(value){
  return String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
}
export function visualReport({origin,time,baselineTime,limit,review,results}){
  return `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'">
<title>AtlasQA · Visual comparison</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;padding:32px 4%;max-width:1390px;background:#f3f7fa;color:#132e45;font:16px/1.5 system-ui}
header,h2{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px}
header{border-bottom:1px solid #ccdce4;padding-bottom:18px;font-weight:750}
i{background:#14334c;color:#6ff6d6;padding:6px 10px;border-radius:8px;margin-right:8px}
h1{font-size:clamp(24px,4vw,42px);letter-spacing:-.04em;margin-bottom:4px;overflow-wrap:anywhere}
p{color:#465f71;margin:6px 0}section{background:white;padding:20px;border-radius:16px;border:1px solid #d3e1eb;margin:24px 0}
h2{font-size:20px;margin:0 0 12px}strong{font-size:14px;color:#08614d;background:#ddfaf0;border-radius:8px;padding:6px 11px}
.review{color:#9b2441;background:#ffe7ee}div{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
figure{margin:0}figcaption{font-weight:650;padding:12px 0}img{width:100%;height:clamp(240px,35vw,520px);object-fit:contain;object-position:top;background:#f4f7fa;border:1px solid #dae6ed;border-radius:8px}
a{color:#125b61}@media(max-width:680px){div{grid-template-columns:1fr}}
@media print{body{padding:0;background:white}section{break-inside:avoid}div{grid-template-columns:repeat(3,1fr)}img{height:270px}}
</style><header><span><i>Λ</i>AtlasQA / Visual comparison</span>
<strong class="${review?'review':''}">${review?'Review changes':'Within limit'}</strong></header>
<h1>${escape(origin)}</h1>
<p>Baseline ${escape(baselineTime)} · Current ${escape(time)}</p>
<p>Limit per viewport ${limit}% · Pink marks changed pixels. Select a label to download a full-size PNG.</p>
${results.map(r=>`<section><h2>${r.width} × 844 px
<strong class="${r.review?'review':''}">${r.review?'Review':'Within limit'}</strong></h2>
<p>${r.changed.toLocaleString('en-US')} of ${r.total.toLocaleString('en-US')} pixels changed · ${r.percent.toFixed(5)}%</p>
<div>${['baseline','current','difference'].map(k=>`<figure><figcaption><a download="${k}-${r.width}.png" href="${escape(r[k])}">${k[0].toUpperCase()+k.slice(1)} ↓</a></figcaption><img alt="${k} at ${r.width} pixels" src="${escape(r[k])}"></figure>`).join('')}</div></section>`).join('')}
<footer>Exact pixel comparison of visible viewports only. Confirm changes manually. Dynamic content and font differences can affect results.</footer></html>`
}
