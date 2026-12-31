// Self-contained so the same checks run inside Playwright and a local frame.
function inspectPage(doc = document) {
  const all = selector => Array.from(doc.querySelectorAll(selector))
  const images = all('img:not([alt])')
  const buttons = all('button').filter(b => !(b.textContent.trim() || b.getAttribute('aria-label')?.trim() || b.getAttribute('aria-labelledby') || b.querySelector('img[alt]:not([alt=""])')))
  const width = doc.documentElement.clientWidth
  const content = doc.documentElement.scrollWidth
  const headings = all('h1').length
  return [
    ['title','Page title',!!doc.title.trim(),doc.title || 'Missing title','Give the page a descriptive title.'],
    ['lang','Document language',!!doc.documentElement.lang.trim(),doc.documentElement.lang || 'Missing lang','Set the primary language on the html element.'],
    ['heading','Main heading',headings===1,headings+' H1 elements','Check the heading structure. This suite expects one H1.'],
    ['alt','Image alternatives',!images.length,images.length+' images missing alt','Describe meaningful images and use empty alt for decorative images.'],
    ['button','Button labels',!buttons.length,buttons.length+' buttons without a label hint','Give each button visible text or an accessible name.'],
    ['width','Horizontal fit',content<=width+1,content+' px content / '+width+' px viewport','Check fixed widths and long unbroken text at this viewport.']
  ].map(([id,name,ok,evidence,tip])=>({id,name,ok,evidence,tip}))
}
if(typeof module!=='undefined') module.exports=inspectPage
