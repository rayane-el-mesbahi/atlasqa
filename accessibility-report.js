const esc=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;')
  .replaceAll('>','&gt;').replaceAll('"','&quot;')
function ruleCard(rule,manual){
  const guide=/^https:\/\/dequeuniversity\.com\//.test(rule.help)?
    `<a href="${esc(rule.help)}" rel="noreferrer">Rule guidance ↗</a>`:''
  return `<article>
    <header><h3>${esc(rule.title)}</h3><b class="${manual?'manual':esc(rule.impact)}">${manual?'Verify manually':esc(rule.impact)}</b></header>
    <small>${esc(rule.id)} · ${esc(rule.tags.join(' · '))}</small>
    <p>${manual?'Check in context before deciding whether a fix is needed. ':''}${esc(rule.guidance)}</p>
    ${rule.nodes.map(node=>`<div class="evidence">
      <code>&lt;${esc(node.element)}&gt; &nbsp; ${esc(node.selector)}</code>
      <div>${esc(node.reason)}</div></div>`).join('')}
    ${guide}</article>`
}
export function accessibilityReport(data){
  return `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'">
<title>AtlasQA · Accessibility audit</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;max-width:980px;padding:28px 5%;color:#14334c;background:#f3f7fa;font:16px/1.5 system-ui;overflow-wrap:anywhere}
header{display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px}
i{font-style:normal;background:#14334c;color:#79ffdc;padding:5px 10px;border-radius:8px}
small,p{color:#465e71}h1{margin-bottom:0;letter-spacing:-.04em}h2{margin:30px 0 4px}h3{margin:0;font-size:18px}
.stats{margin:20px 0;display:grid;grid-template-columns:repeat(4,1fr);background:#14334c;color:white;border-radius:14px;padding:18px;gap:14px;font-size:14px}
strong{display:block;font-size:26px}
article{background:white;padding:20px;border:1px solid #d5e0e9;border-radius:15px;margin:12px 0}
b{font-size:14px;text-transform:capitalize;background:#e6edf5;padding:5px 10px;border-radius:8px}
.critical,.serious{color:#952347;background:#ffe6ed}.manual,.moderate{color:#75400a;background:#fff0cc}
.evidence{padding:12px;background:#f3f6fa;margin:10px 0;border-left:3px solid #18736b;white-space:pre-line;font-size:14px}
code{display:block;font-weight:700;margin-bottom:6px}a{color:#11645c;font-weight:650}
@media(max-width:650px){.stats{grid-template-columns:1fr 1fr}article{padding:14px}}
@media print{body{background:white;font-size:11pt;padding:0}.stats{background:white;color:#14334c;border:1px solid}article,.evidence{break-inside:avoid}h2,h3{break-after:avoid}}
</style><body>
<header><span><i>Λ</i> &nbsp; AtlasQA / Accessibility audit</span><small>${esc(data.time)}</small></header>
<h1>${esc(data.target)}</h1>
<small>Chromium · axe-core ${esc(data.scans[0].version)} · WCAG 2.0 and 2.1 A / AA rule tags</small>
<div class="stats"><div>Viewports<strong>${data.scans.length}</strong></div><div>Distinct failed rules<strong>${data.rules}</strong></div>
<div>Violation instances<strong>${data.findings}</strong></div><div>Manual checks<strong>${data.manual}</strong></div></div>
<p>Each rule counts affected elements separately at each width. The same defect may appear more than once. Automated checks cover only part of accessibility. This report cannot establish WCAG conformance.</p>
<nav>${data.scans.map(s=>`<a href="#w${s.width}">${s.width} px</a>`).join(' &nbsp; · &nbsp; ')}</nav>
${data.scans.map(s=>`<section id="w${s.width}"><h2>${s.width} × 844 px</h2>
<p>${s.passes} rules passed · ${s.violations.length} failed · ${s.incomplete.length} need manual review</p>
<h3>Automated violations</h3>
${s.violations.map(r=>ruleCard(r,false)).join('')||'<p>No violations found by the selected rules.</p>'}
<h3>Manual review</h3>
${s.incomplete.map(r=>ruleCard(r,true)).join('')||'<p>No inconclusive results from axe-core.</p>'}</section>`).join('')}
<h2>Follow-up</h2><p>Check keyboard order, visible focus and announcements with a screen reader. Repeat the same task and widths after fixes. Use the browser print menu to save a PDF.</p></body></html>`
}
