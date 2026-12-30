// One shared Web Audio graph. The first gesture and resume attempts run synchronously
// inside input events so both tap and drag count on mobile browsers.
let audio=null,on=true
const Speaker=(()=>{
 const soundKey='sound-prefs'
 const prefs=Arcade.read(soundKey)
 on=prefs.on!==false
 let level=Number(prefs.level)||70,media=!!prefs.media
 let output=null,meter=null,points=null,initialized=false,primed=false
 let peak=0,audSession=null,ctxType=null,peaking=false,lastTap=0,paused=false
 function config(){Arcade.store(soundKey,{on,level,media})}
 function session(){
  if(!audSession)return
  try{audSession.type=media&&on&&!document.hidden?'playback':'auto'}catch{}
 }
 function graph(){
  if(!ctxType||!on)return
  if(!audio||audio.state==='closed'){
   try{
    session()
    audio=new ctxType()
    output=audio.createGain();output.gain.value=level/70
    if(audio.createAnalyser){
     meter=audio.createAnalyser();meter.fftSize=512
     points=new Uint8Array(meter.fftSize)
     output.connect(meter);meter.connect(audio.destination)
    }else output.connect(audio.destination)
    audio.onstatechange=refresh
    primed=false
   }catch{audio=output=meter=null;return}
  }
  return audio
 }
 function resume(gesture=false){
  if(!initialized||!on||document.hidden)return
  if(!gesture&&!audio)return
  let ctx=graph()
  if(!ctx)return
  if(ctx.state!=='running'&&ctx.resume){
   try{ctx.resume()?.then(refresh).catch(refresh)}catch{}
  }
  if(gesture&&!primed){
   try{
    const sample=ctx.createBuffer(1,2,ctx.sampleRate)
    let src=ctx.createBufferSource()
    src.buffer=sample;src.connect(output);src.start(0);primed=true
   }catch{}
  }
 }
 function refresh(){
  if(!initialized)return
  let ok=audio?.state==='running',state=!on?'音效已關閉':!ctxType?'此瀏覽器不支援遊戲音效':ok?'音效已開啟'+(media?' · 手機播放模式':''):!audio?'輕觸畫面開啟音效':'瀏覽器暫停了聲音，請點試聽'
  $('#nowAudio').textContent=state
  $('#mute').textContent=on?'關閉音效':'開啟音效'
  $('#mediaMode').setAttribute('aria-pressed',String(media))
  $('#mediaMode').textContent=media?'改回一般播放':'啟用手機播放模式'
  $('#soundHelp').textContent=audSession?'指示條有動但聽不到時，可試手機播放模式。此模式可能會暫停其他 App 的聲音。':'指示條有動但聽不到時，請檢查媒體音量、靜音開關或藍牙耳機。也可以用手機內建瀏覽器開啟。'
  $('#sound').setAttribute('title',state)
  if($('#sound').dataset.on===String(on))return
  $('#sound').dataset.on=String(on)
  $('#sound').innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2.3" stroke-linecap="round"><path fill="white" d="M3 9h4l5-5v16l-5-5H3Z"/><path d="'+(on?'M16 8q4 4 0 8M19 5q7 7 0 14':'M16 9l6 6m0-6-6 6')+'"/></svg>'
 }
 function setVolume(){
  if(output){
   let v=on?level/70:0
   if(output.gain.setTargetAtTime)output.gain.setTargetAtTime(v,audio.currentTime,.008)
   else output.gain.value=v
  }
 }
 function meterFrame(){
  if(!$('#soundPrefs').open){peaking=false;return}
  let fill=0
  if(meter&&audio?.state==='running'){
   meter.getByteTimeDomainData(points)
   for(let p of points)fill=Math.max(fill,Math.abs(p-128))
  }
  peak=Math.max(peak*.937,Math.min(100,fill*8));$('#meter>div').style.width=(on?peak:0)+'%'
  requestAnimationFrame(meterFrame)
 }
 function preview(){
  on=true;session();resume(true);setVolume();refresh();config()
  if(!audio)return
  const ctx=audio
  const play=()=>{
   if(!on||ctx!==audio||!$('#soundPrefs').open)return
   tone(660,.32);Impact.sound('coin',1.04)
  }
  if(audio.state==='running')play()
  else if(audio.resume)try{audio.resume()?.then(play).catch(refresh)}catch{}
 }
 function input(e){
  if(!on)return
  if(audio?.state==='running'&&primed)return
  const now=performance.now()
  if(now-lastTap<25&&e.type==='pointerdown'&&primed)return
  lastTap=now;resume(true)
 }
 function visibility(){
  if(document.hidden){
   paused=true;primed=false
   if(audio?.state==='running')try{audio.suspend()?.catch(()=>{})}catch{}
   session()
  }else if(paused||audio){
   paused=false;session();resume()
  }
 }
 function install(){
  ctxType=window.AudioContext||window.webkitAudioContext
  try{if(navigator.audioSession&&'type' in navigator.audioSession)audSession=navigator.audioSession}catch{}
  if(!audSession)media=false
  initialized=true
  const dlg=$('#soundPrefs')
  $('#mediaMode').hidden=!audSession
  $('#level input').value=level
  $('#level input').oninput=e=>{level=Number(e.target.value);setVolume();config()}
  $('#level input').onchange=preview
  $('#listen').onclick=preview
  $('#mediaMode').onclick=()=>{media=!media;preview()}
  $('#mute').onclick=()=>{
   if(!on)return preview()
   on=false;setVolume();session();config();refresh()
  }
  $('#sound').onclick=()=>{
   if(typeof s!=='undefined'&&s?.run&&!s.end&&!games.has(id))start()
   dlg.showModal();refresh()
   if(!peaking){peaking=true;meterFrame()}
   if(on)preview()
  }
  for(let type of ['touchstart','touchend','pointerdown','pointerup','keydown','click'])window.addEventListener(type,input,{passive:true,capture:true})
  window.addEventListener('pageshow',visibility)
  window.addEventListener('pagehide',()=>{paused=true;primed=false})
  window.addEventListener('focus',()=>resume())
  document.addEventListener('visibilitychange',visibility)
  refresh()
 }
 function dest(){return output||audio?.destination}
 return {install,dest}
})()
function tone(f,d=.09){
 if(!on||!audio||audio.state!=='running'||document.hidden)return
 let ctx=audio,t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain()
 o.type='square';o.frequency.value=f
 g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.049,t+.003)
 g.gain.exponentialRampToValueAtTime(.0001,t+d)
 o.connect(g);g.connect(Speaker.dest());o.start(t);o.stop(t+d+.01)
}

