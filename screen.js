// Keep the game live behind a single menu control. Native fullscreen is an
// optional enhancement. The page itself always fills its viewport.
// The world uses the complete display. W and H are the unobstructed area
// reserved for HUD layout, pointer coordinates and camera projection.
const bleed={left:0,right:0,top:0,bottom:0,w:0,h:0}
const PlayScreen=(()=>{
 function measure(){
  const canvas=cv.getBoundingClientRect(),safe=$('#safe').getBoundingClientRect()
  const px=x=>Math.max(0,Math.round(x/1.14))
  let left=px(safe.left-canvas.left),top=px(safe.top-canvas.top)
  const w=Math.max(1,px(canvas.width)),h=Math.max(1,px(canvas.height))
  let width=Math.max(1,px(safe.width)),height=Math.max(1,px(safe.height))
  return {w,h,width,height,left,top,right:Math.max(0,w-left-width),bottom:Math.max(0,h-top-height)}
 }
 function changed(){
  const b=measure()
  return b.w!==bleed.w||b.h!==bleed.h||b.width!==W||b.height!==H||b.left!==bleed.left||b.top!==bleed.top
 }
 let tried=false,wanted=true,wasFull=false
 function isFull(){return !!(document.fullscreenElement||document.webkitFullscreenElement)}
 function root(){return document.documentElement}
 function available(){return !!(root()?.requestFullscreen||root()?.webkitRequestFullscreen)}
 function standalone(){return !!(window.matchMedia?.('(display-mode: standalone)')?.matches||window.matchMedia?.('(display-mode: fullscreen)')?.matches||navigator.standalone)}
 function refresh(){
  const full=isFull(),fit=$('#fit')
  let name=full?'退出全螢幕':'全螢幕'
  fit.dataset.caption=name;fit.setAttribute('aria-label',name);fit.classList.toggle('active',full)
  let hint=$('#fsNote')
  if(full||standalone())hint.textContent=''
  else if(!available())hint.textContent='目前已鋪滿視窗。可用瀏覽器的「加入主畫面」，從主畫面開啟遊戲。'
  if(wasFull&&!full)wanted=false
  wasFull=full
 }
 function failed(){
  $('#fsNote').textContent='已鋪滿瀏覽器視窗。可再點一次「全螢幕」，或加入主畫面後開啟。'
 }
 function enter(){
  if(isFull()||standalone()||!available())return
  const el=root()
  try{
   const promise=el.requestFullscreen?el.requestFullscreen({navigationUI:'hide'}):el.webkitRequestFullscreen()
   promise?.catch(failed)
  }catch{failed()}
 }
 function first(e){
  if(tried||!wanted||standalone()||!available()||navigator.maxTouchPoints<1)return
  if(e.target!==cv&&e.target!==go)return
  if(e.type==='pointerup'&&e.pointerType==='mouse')return
  if(document.querySelector('dialog[open]'))return
  tried=true;enter()
 }
 function install(){
  $('#sound').dataset.caption='音效'
  $('#cup').dataset.caption='紀錄'
  $('#reset').dataset.caption='重玩'
  const lib=$('#library')
  for(let name of ['sound','cup','reset','fit'])$('#'+name).addEventListener('click',()=>lib.close(),{capture:true})
  $('#fit').onclick=()=>{
   if(isFull()){
    wanted=false
    try{(document.exitFullscreen?.()||document.webkitExitFullscreen?.())?.catch(()=>{})}catch{}
   }else if(available()){wanted=true;enter()}
   else{lib.showModal();refresh()}
  }
  document.addEventListener('fullscreenchange',refresh)
  document.addEventListener('webkitfullscreenchange',refresh)
  document.addEventListener('fullscreenerror',failed)
  window.addEventListener('pointerup',first,{passive:true})
  window.addEventListener('touchend',first,{passive:true})
  refresh()
 }
 function arrange(){
  const dock=id===8||id>=10
  const battle=id===6||id===7||id===9
  $('#reset').dataset.caption=id===8?'回營地':id===13?'回中心':'重玩'
  go.hidden=!!(id===8&&s.boat||s.done&&id===13||s.end&&id!==13||battle&&s.run&&!s.pause||s.pick&&!s.pause||id===5&&s.blocks?.length>1)
  go.classList.toggle('corner',dock)
  go.classList.toggle('standby',battle)
  go.classList.toggle('minor',id===1||id===2||id===3||id===4)
  if(dock){
   let height=id===8?(H<336?41:50):id===13?Math.min(58,Math.max(45,H*.14)):H-shopTop()
   go.style.height=Math.round(height*1.14-9)+'px'
   if(id===8)go.textContent='升級開拓'
  }else go.style.height=''
  if(id===0&&!s.end){go.textContent='按住蓄力，放開跳';go.style.bottom='calc(55px + var(--safe-bottom))'}
  else go.style.bottom=''
  if(id===4&&!s.end)go.hidden=true
  if(id===2&&!s.end)go.hidden=true
 }
 return {install,arrange,refresh,measure,changed}
})()

