// Transient hit sounds, damping and world-space particles shared by the 3D stages.
const Impact=(()=>{
 const tau=Math.PI*2,rand=(a,b)=>a+(b-a)*Math.random()
 const reduce=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches
 let noiseBuffer
 const last=Object.create(null)
 function unlock(){
  if(!on||!window.AudioContext)return
  try{audio??=new AudioContext();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}
 }
 window.addEventListener('pointerdown',unlock,{passive:true,capture:true})
 window.addEventListener('keydown',unlock,{passive:true})
 function sound(kind,vol=1){
  if(!on||!audio||audio.state!=='running')return
  let t=audio.currentTime
  if(t-(last[kind]??-1)<(kind==='chip'?.11:.052))return
  last[kind]=t
  if(!noiseBuffer){
   noiseBuffer=audio.createBuffer(1,Math.floor(audio.sampleRate*.6),audio.sampleRate)
   let data=noiseBuffer.getChannelData(0)
   for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
  }
  function burst(amp,duration,f1,f2,wave,delay=0){
   const now=t+delay,g=audio.createGain()
   let src,filter,mod
   if(wave==='noise'){
    src=audio.createBufferSource();src.buffer=noiseBuffer
    filter=audio.createBiquadFilter();filter.type='lowpass';filter.Q.value=1.7
    mod=filter.frequency;src.connect(filter).connect(g)
   }else{
    src=audio.createOscillator();src.type=wave;src.connect(g);mod=src.frequency
   }
   g.gain.setValueAtTime(.0001,now);g.gain.linearRampToValueAtTime(amp*vol,now+.003)
   g.gain.exponentialRampToValueAtTime(.0001,now+duration)
   mod.setValueAtTime(f1*rand(.92,1.08),now)
   mod.exponentialRampToValueAtTime(f2,now+duration*.81)
   g.connect(audio.destination);src.start(now);src.stop(now+duration+.01)
  }
  if(kind==='chip'||kind==='chop'){
   burst(.12,.145,222,61,'triangle')
   burst(.115,.09,3350,460,'noise')
   burst(.037,.075,582,320,'sine',.013)
  }else if(kind==='timber'){
   burst(.14,.39,108,43,'sine')
   burst(.16,.44,2450,130,'noise')
   for(let i=0;i<3;i++)burst(.055,.11,1250+i*785,390,'noise',.039*i)
  }else if(kind==='whirl'){
   burst(.145,.48,430,5400,'noise');burst(.117,.23,366,80,'triangle',.115)
  }else if(kind==='shot'){
   burst(.085,.135,217,56,'triangle')
   burst(.085,.088,3700,1100,'noise')
  }else if(kind==='splash'||kind==='boom'){
   let big=kind==='boom'
   burst(big?.18:.092,big?.46:.177,big?122:175,35,'sine')
   burst(big?.24:.09,big?.5:.18,big?1700:2420,88,'noise')
  }else if(kind==='burst'){
   burst(.13,.47,540,47,'triangle')
   burst(.17,.52,5180,188,'noise')
  }else if(kind==='coin'){
   burst(.088,.17,990,1580,'sine');burst(.035,.24,1600,2410,'sine',.045)
  }else if(kind==='zap'){
   burst(.06,.15,1210,108,'sawtooth')
   burst(.055,.12,4400,590,'noise')
  }
 }
 function init(a){
  a.sparks=[];a.blasts=[];a.kick=0;a.shakeX=0;a.shakeY=0
 }
 function shake(a,magnitude){if(!reduce)a.kick=Math.max(a.kick||0,magnitude)}
 function tick(a,dt){
  if(!a.sparks)init(a)
  a.kick*=Math.exp(-16*dt)
  if(a.kick<.05)a.kick=0
  a.shakeX=Math.sin(a.clock*104)*a.kick
  a.shakeY=Math.cos(a.clock*111)*a.kick*.73
  a.sparks=a.sparks.filter(o=>{
   o.life-=dt
   if(o.life<=0)return false
   o.x+=o.vx*dt;o.z+=o.vz*dt;o.y+=o.vy*dt;o.vy-=dt*o.gravity
   if(o.y<.02){o.y=.02;o.vy*=-.25;o.vx*=.69;o.vz*=.69}
   return true
  })
  a.blasts=a.blasts.filter(o=>(o.age+=dt)<o.life)
 }
 function spray(a,x,z,y,count,colors,force=1,angle=0,spread=tau){
  if(!a.sparks)init(a)
  count=reduce?Math.ceil(count*.38):count
  for(let i=0;i<count&&a.sparks.length<150;i++){
   let ang=angle+rand(-.5,.5)*spread,l=rand(.19,.56)
   let v=force*rand(1.3,4.25)
   a.sparks.push({x,z,y,vx:v*Math.cos(ang),vz:v*Math.sin(ang),vy:rand(1.1,4.5)*force,
    gravity:12.8*force,life:l,span:l,r:rand(.028,.093)*force,rot:rand(-9,9),
    col:colors[i%colors.length]})
  }
 }
 function ring(a,x,z,y,size,color,life=.36,width=3,flame=false){
  if(!a.blasts)init(a)
  a.blasts.push({x,z,y,size,color,life,width,flame,age:0})
  if(a.blasts.length>45)a.blasts.shift()
 }
 function overlay(a,view){
  const V=CityView
  c.save()
  for(const b of a.blasts||[]){
   let q=b.age/b.life,w=(1-q),r=view.zoom*b.size*(1-w*w)
   let [x,y]=V.project(view,b.x,b.z,b.y)
   if(b.flame&&q<.62){
    let k=1-q/.62
    disk(x,y,r*1.06,'#ff592766');disk(x,y,r*.72,'#ffae22cc')
    disk(x,y,r*(.3+.27*k),'#fffaab')
   }
   c.globalAlpha=Math.min(1,w*1.4)
   c.beginPath();c.ellipse(x,y,Math.max(1,r),Math.max(1,r*V.cp),0,0,tau)
   c.strokeStyle=b.color;c.lineWidth=Math.max(.5,b.width*w);c.stroke()
   c.globalAlpha=1
  }
  for(const p of a.sparks||[]){
   const [x,y]=V.project(view,p.x,p.z,p.y)
   let k=p.life/p.span,r=Math.max(.6,view.zoom*p.r*Math.min(k*3,1))
   c.save();c.globalAlpha=Math.min(1,k*3);c.translate(x,y);c.rotate(p.rot*(p.life+1))
   c.fillStyle=p.col;c.fillRect(-r,-r*.42,2*r,.92*r);c.restore()
  }
  c.restore()
 }
 return {sound,shake,rand,spray,init,ring,tick,overlay,reduce}
})()

