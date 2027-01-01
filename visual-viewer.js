const dialog=document.querySelector('dialog')
const stage=document.querySelector('#stage')
const control=document.querySelector('#control')
const range=control.querySelector('input')
const title=document.querySelector('#viewer-title')
function slide(){
  const {x,w,width}=stage.dataset
  stage.style.setProperty('--cut',100*(Number(x)+w*range.value/100)/width+'%')
  stage.style.setProperty('--split',range.value+'%')
  range.setAttribute('aria-valuetext',range.value+'% baseline, '+(100-range.value)+'% current')
}
range.addEventListener('input',slide)
document.querySelector('#print').onclick=()=>window.print()
document.querySelector('#close').onclick=()=>dialog.close()
dialog.addEventListener('close',()=>{if(!dialog.open)stage.replaceChildren()})
for(const section of document.querySelectorAll('section')){
  function copy(key){
    return section.querySelector('[data-view="'+key+'"] img').cloneNode()
  }
  for(const button of section.querySelectorAll('button')){
    button.onclick=()=>{
      const key=button.dataset.view
      const slider=!key
      control.hidden=!slider
      stage.classList.toggle('split',slider)
      stage.replaceChildren()
      if(slider){
        title.textContent='Baseline and current · '+section.dataset.width+' px'
        const {x,w,h,width}=section.dataset
        Object.assign(stage.dataset,{x,w,width})
        stage.style.cssText=section.style.cssText
        stage.style.setProperty('--cap',(62*w/h)+'dvh')
        stage.append(copy('current'),copy('baseline'))
        range.value='50'
        slide()
      }else{
        stage.removeAttribute('style')
        const image=copy(key)
        title.textContent=image.alt
        stage.append(image)
      }
      dialog.showModal()
      if(slider)range.focus()
    }
  }
}
