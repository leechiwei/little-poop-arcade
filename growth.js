// Short arcade campaigns share a toolbar and saving, with separate controls and simulations.
const upgrades=[
 ['鑽頭','馬力','自動鑽機'],
 ['彈珠','撞擊力','彈速'],
 ['刀盤','時速','收割機']
]
const powers=['爆破採礦','彈珠狂潮','旋風收割']
const limits=[[4,12,4],[14,12,8],[7,8,3]]
function growthLabel(){
 let name=powers[id-10]
 if(s.boost>0)return '發動中 '+Math.ceil(s.boost)+'s'
 return s.cool>0?'充能 '+Math.ceil(s.cool)+'s':name
}
function growthPrice(i){return Math.ceil([12,19,32][i]*([1.9,1.59,1.85][i]**s.lv[i])*(id===12?1.56:1))}
function saveGrowth(){
 let d={stage:s.n,money:s.money,lv:s.lv.slice(),count:s.count,field:s.tiles.map(b=>[b.hp,b.max,b.rare,b.kind]),
  cool:s.cool,boost:s.boost,width:s.cols,version:2,bonus:s.bonus,pieces:s.pieces}
 if(id===12&&s.field)d.mower={x:s.x,y:s.y,treasure:s.treasure||0}
 idleCache[id]=d
 try{localStorage.setItem('tinyIdle'+id,JSON.stringify(d));localStorage.poopBest=JSON.stringify(records)}catch{}
 s.dirty=false
}
function initGrowth(a){
 let v=readIdle(id)
 Object.assign(a,{money:v.money||0,lv:v.lv||[0,0,0],count:v.count||0,boost:0,cool:0,clock:0,fx:[],combo:0,streak:0,saveTime:0,pulse:0,
  tx:.5,ty:.52,x:.5,y:.52,hit:0,auto:0,balls:[],bots:[],tiles:[],lastTone:0,bonus:0,pieces:v.pieces||0,waves:[],beams:[],bump:0})
 fillField(a)
 if(id!==12&&v.field?.length===(id===10?20:30)){
  a.tiles.length=v.field.length;a.rows=a.tiles.length/a.cols
 }
 if(v.field?.length===a.tiles.length){
  a.tiles.forEach((b,i)=>{let [hp,max,rare,kind]=v.field[i];Object.assign(b,{hp,max,rare,kind:kind??(v.version?b.kind:rare?'gold':'')})})
  a.left=a.tiles.filter(b=>b.hp>0).length
  a.cool=v.cool||0;a.boost=v.boost||0;a.bonus=v.bonus||0
  if(id===12&&v.mower)Object.assign(a,v.mower)
  if(!a.left)fillField(a)
 }
}
function fillField(a){
 let draw=Arcade.random(a.n*2723+id*172809),n=Math.min(a.n,38)
 let cols=id===10?5:id===11?6:20,rows=id===10?Math.min(10,6+Math.floor(n/4)):id===11?Math.min(8,5+Math.floor(n/4)):16
 a.cols=cols;a.rows=rows;a.tiles=[];a.bonus=0;a.waves=[];a.beams=[];a.boss=null;a.scroll=0
 a.phase=Math.min(3,Math.floor((n-1)*4/Stories.plots[id][1]))
 let seed=draw(),bossLevel=n%4===0||n===Stories.plots[id][1]
 for(let j=0;j<cols*rows;j++){
  let i=j%cols,k=Math.floor(j/cols),rare=draw()<.103,kind=rare?'gold':'',h=draw()
  if(id===10){
   if((j+a.n*11)%19===12)kind='tnt'
   else if(j===cols*rows-1-a.n%cols)kind=bossLevel?'vault':'radio'
   else if(h<.106&&n>=3)kind='stone'
   else if(j===a.n%cols+cols*2&&a.n>1)kind='spark'
  }
  if(id===11){
   if((j+a.n*7)%22===15)kind='bolt'
   else if(j===cols+Math.floor(seed*cols))kind=bossLevel?'eye':'orb'
   else if((j+a.n*9)%19===16)kind='split'
   else if(n>=4&&(a.n+j*5)%17===10)kind='shield'
  }
  if(id===12){
   if((j+Math.round(seed*60))%103===91)kind='bloom'
   if((j+Math.round(seed*10))%132===14)kind='bag'
   if(j===Math.floor(44+seed*217))kind='keepsake'
  }
  let strength=id===10?2+8.25*(n-1)+Math.min(14,(n-1)**1.7*.49):2+11*(n-1)+.41*(n-1)**2
  let mult={stone:1.61,radio:1.38,tnt:.55,vault:4,eye:4.25,shield:1.56,split:.71,orb:1.15,bolt:.74,gold:1.18}[kind]||1
  let hp=id===12?1:Math.max(1,Math.round(strength*(.758+draw()*.504)*mult))
  if(id===11&&!kind&&n>1&&(a.n%3===0?Math.abs(i-2.5)<1&&k===2:(j*11+n*3)%15===0))hp=0
  let tile={i,k,hp,max:hp,rare:kind==='gold',kind,flash:0,salt:draw(),key:j}
  a.tiles.push(tile)
  if(kind==='eye'||kind==='vault')a.boss=tile
 }
 a.left=a.tiles.filter(b=>b.hp>0).length
 if(id===11)a.balls=[]
 if(id===12)Harvest.reset(a)
}
function sparkWave(x,y,color,r){
 s.waves.push({x,y,r,col:color,age:0})
 if(s.waves.length>14)s.waves.shift()
}
function gainTile(b,power,x,y,chain=false){
 if(!b||b.hp<=0||s.intermission>0)return false
 b.hp=Math.max(0,b.hp-power);b.flash=.101;s.dirty=true
 if(b.hp>0)return false
 s.left--
 s.streak=s.combo>0?s.streak+1:1;s.combo=1.39
 let boss=b.kind==='eye'||b.kind==='vault'
 let reward=(id===12?1:3)*(b.rare?4:boss?20:1)*(1+Math.floor(Math.sqrt(s.n-1)/2))
 if(s.streak>=10)reward*=2
 s.money+=reward;s.count++
 if(s.clock-s.lastTone>.094){tone(245+Math.min(14,s.streak)*29,.052);s.lastTone=s.clock}
 if(id!==12){
  for(let i=0;i<(boss?18:6)&&s.fx.length<75;i++)s.fx.push({x,y,vx:Math.random()*116-58,vy:-40-Math.random()*90,color:b.rare?'#fff485':id===10?'#52ecff':'#ff7194',age:0})
  s.fx.push({x,y,txt:'+'+reward,age:0})
  sparkWave(x,y,boss?'#ffdc43':'#bcfffc',boss?96:28)
  if(boss){s.bump=.34;s.pieces++;Impact.sound('boom');notice(id===10?'找到一段求救錄音':'核心破壞！力場減弱了')}
  if(!chain&&b.kind)specialBrick(b,x,y)
 }else Harvest.prize(b,reward)
 return true
}
function specialBrick(b,x,y){
 if(b.kind==='radio'){s.cool=0;s.pieces++;notice('聽見敲擊聲！爆破充能完成');Impact.sound('coin')}
 if(b.kind==='orb'){s.cool=Math.max(0,s.cool-6);notice('狂潮提前 6 秒！')}
 if(b.kind==='split'){s.bonus+=3;notice('本關彈珠 +3');Impact.sound('zap')}
 if(['tnt','spark','bolt'].includes(b.kind)){
  let bomb=b.kind==='tnt',row=b.kind==='bolt'
  s.bump=bomb?.19:.096;Impact.sound(bomb?'boom':'zap',.68)
  sparkWave(x,y,bomb?'#ffa530':'#6cffff',bomb?Math.min(118,W*.35):50)
  let unit=1+Math.min(s.lv[1],12)
  for(let target of s.tiles){
   if(target.hp<=0)continue
   if(bomb?Math.abs(target.i-b.i)>1||Math.abs(target.k-b.k)>1:row?target.k!==b.k:target.i!==b.i)continue
   let [u,v]=brickPoint(target)
   if(!bomb)s.beams.push({x,y,u,v,age:0})
   gainTile(target,Math.max(unit*1.4,Math.ceil(target.max*(bomb?.77:.6))),u,v,true)
  }
 }
}
function superPower(){
 if(s.cool>0||s.boost>0){notice('技能充能中');return}
 s.cool=16;s.boost=id===11?2.68:4.65
 Impact.sound('burst',.72);s.bump=.18;s.dirty=true;update()
}
function growthTouch(x,y,moving=false){
 if(id===12)return
 s.tx=clampWood(x/W,.03,.97);s.ty=clampWood((y-34)/(shopTop()-34),.04,.96)
 if(!moving){s.hit=1;tone(350,.045)}
}
function growthShop(){
 let y=shopTop(),w=W/4,h=H-y
 rect(0,y,W,h,'#111328e6')
 upgrades[id-10].forEach((name,i)=>{
  let lv=s.lv[i],cost=growthPrice(i)
  let cap=lv>=limits[id-10][i],ok=s.money>=cost&&!cap,rank=lv+(id!==11&&i===2?0:1)
  rounded(i*w+3,y+3,w-6,h-6,ok?'#19775f':'#353454')
  label(name+' '+rank,w*(i+.5),y+h*.31,Math.min(14,W/21),ok?'#c1ffe7':'#fff',false)
  label(cap?'滿級':Arcade.fmt(cost)+' 金',w*(i+.5),y+h*.69,Math.min(14,W/21),'#ffdc66',false)
  zone(i*w,y,w,h,()=>{
   if(s.lv[i]>=limits[id-10][i]||s.money<growthPrice(i)){notice(cap?'已滿級':'還差 '+(growthPrice(i)-s.money)+' 金');return}
   s.money-=growthPrice(i);s.lv[i]++;tone(716);s.pulse=.35;saveGrowth();notice(name+' 升級！')
  })
 })
}

function growth(dt){
 if(Arcade.pauseOpen())dt=0
 let bottom=shopTop()
 s.intermission=Math.max(0,(s.intermission||0)-dt)
 let old=growthLabel()
 s.clock+=dt;s.cool=Math.max(0,s.cool-dt);s.boost=Math.max(0,s.boost-dt);s.combo-=dt;s.pulse-=dt;s.bump=Math.max(0,s.bump-dt)
 if(old!==growthLabel())update()
 for(let b of s.tiles)if(b.flash)b.flash=Math.max(0,b.flash-dt)
 if(id===12)Harvest.frame(s,dt)
 else{
  c.save();c.beginPath();c.rect(0,31,W,bottom-31);c.clip()
  if(s.bump)c.translate(2.61*Math.sin(s.clock*119)*s.bump*3,2.58*Math.cos(s.clock*122)*s.bump*3)
  ;[mining,breaker][id-10](dt,bottom)
  s.fx=s.fx.filter(f=>(f.age+=dt)<.53)
  for(let f of s.fx){
   c.globalAlpha=Math.min(1,3*(.53-f.age))
   if(f.txt)label(f.txt,f.x,f.y-72*f.age,15,'#fff585')
   else rect(f.x+f.vx*f.age,f.y+f.vy*f.age+200*f.age*f.age,4,6,f.color)
  }
  s.waves=s.waves.filter(f=>(f.age+=dt)<.36)
  for(let f of s.waves){
   let a=f.age/.36
   c.globalAlpha=1-a;c.strokeStyle=f.col;c.lineWidth=4-a*3;c.beginPath();c.arc(f.x,f.y,f.r*(1-(1-a)**2),0,Math.PI*2);c.stroke()
  }
  s.beams=s.beams.filter(b=>(b.age+=dt)<.23)
  for(let b of s.beams){c.globalAlpha=1-b.age/.23;line(b.x,b.y,b.u,b.v,10,'#28ffff69');line(b.x,b.y,b.u,b.v,3,'#fdffff')}
  c.globalAlpha=1;c.restore()
 }
 s.hit=0
 if(!s.left){
  let bonus=28*Math.ceil(Math.sqrt(s.n));s.streak=0;s.combo=0;s.money+=bonus;records[id]=Math.max(records[id],s.n++);fillField(s)
  s.intermission=.81;saveGrowth();update();notice('全清！獎勵 '+bonus+' 金');tone(966,.24)
 }
 if(s.dirty&&s.clock>s.saveTime){saveGrowth();s.saveTime=s.clock+1}
 const story=Stories.plots[id][1],chapter=['礦層','磚牆','草地'][id-10]
 topBar([Arcade.fmt(s.money)+' 金',chapter+' '+s.n+(s.n<=story?'/'+story:''),'剩 '+s.left])
 if(s.until>t)tip('')
 else if(s.clock<4.8)tip(['左右拖曳鑽頭，炸藥會引爆周圍礦石','點擊瞄準縫隙，擊破閃電磚能清一排','滑動割草，金色草叢特別值錢'][id-10])
 else if(s.combo>0&&s.streak>=3)Arcade.pill(s.streak+' 連擊'+(s.streak>=10?' ×2':''),W/2,bottom-27,14,'#ffe28c')
 growthShop()
}

function brickPoint(b){
 let f=s.brickView
 return [(b.i+.5)*f.w,f.top+(b.k+.5)*f.h]
}
function drillArt(x,y,size,shell,bit,time){
 c.save();c.translate(x,y);c.scale(size,size)
 rounded(-17,-42,34,27,'#29243d',7);rounded(-15,-41,30,21,shell,5)
 rounded(-12,-39,24,3,'#fff6d7aa',1)
 for(let j=0;j<3;j++)rect(-10+j*8,-34,4,11,'#53415a')
 rounded(-19,-24,38,8,'#382e4e',3);rounded(-17,-22,34,4,bit,2)
 for(let j=0;j<4;j++){
  let a=14-3*j
  rounded(-a,-18+j*5,a*2,5,j%2?'#89a5c7':'#ebfaff',2)
  rect(-a+((time*7+j*.17)%1)*a*1.31,-18+j*5,a*.54,4,'#536581')
 }
 c.restore()
}
function drillTick(dt){
 const cap=Math.min(4,s.lv[0])+1,force=1+Math.min(s.lv[1],15)
 let tops=Array(s.cols).fill(null)
 for(let b of s.tiles)if(b.hp>0&&!tops[b.i])tops[b.i]=b
 function rail(){
  let u=Arcade.clamp(Math.floor(s.tx*5)-Math.floor(cap/2),0,5-cap)
  if(!tops.slice(u,u+cap).some(Boolean)){
   let nearest=tops.filter(Boolean).sort((a,b)=>Math.abs(a.i-u)-Math.abs(b.i-u))[0]
   if(nearest)u=Arcade.clamp(nearest.i-Math.floor(cap/2),0,5-cap)
  }
  return u
 }
 const left=rail()
 s.x+=((left+cap/2)*.2-s.x)*Math.min(1,dt*13)
 const hit=(b,dmg)=>{if(b)gainTile(b,dmg,...brickPoint(b))}
 s.auto-=dt
 if(s.auto<=0||s.hit&&s.auto<.208){
  s.auto=s.boost?.179:.34
  for(let j=0;j<cap;j++)hit(tops[left+j],force*(s.boost?2:1))
  let stack=tops.filter(b=>b?.hp>0).sort((a,b)=>a.k-b.k||b.hp-a.hp)
  if(stack.length)for(let j=0;j<Math.min(s.lv[2],6);j++)hit(stack[j%stack.length],Math.ceil(force*.48))
 }
 return {tops,left,cap}
}
function mining(dt,bottom){
 const top=Math.min(88,44+(bottom-31)*.111),count=s.rows,w=W/5,h=(bottom-top)/count
 s.brickView={top,w,h}
 const {tops,left,cap}=drillTick(dt)
 let stone=['#a55436','#734057','#674697','#2d6588'][s.phase]
 rect(0,31,W,bottom,'#2e2335')
 for(let j=0;j<count;j++){
  let y=top+j*h
  rect(0,y,W,h-2,s.phase===3?'#103c53':'#492c39')
  for(let i=0;i<10;i++)rect(i*w*.5+6,y+h*.46,w*.15,4,'#211b2e50')
 }
 if(s.n>1){
  for(let i=0;i<4;i++){
   let u=Arcade.clamp(Math.floor((i+1)*.196*W),10,W-10)
   let y=bottom-22
   if(i<=s.phase)sprite(c,0,u,y+8,1)
  }
 }
 rect(0,32,W,top-32,'#55475a');rect(0,top-16,W,5,'#9f9699')
 for(let j=0;j<W;j+=27)rect(j+3,42,15,9,'#2d2742')
 const stroke=Math.min(w,h)
 for(let b of s.tiles){
  if(b.hp<=0)continue
  let x=b.i*w,y=top+b.k*h,r=stroke*.244
  let tank=b.kind==='vault',blast=b.kind==='tnt'
  let col=blast?'#f24139':tank?'#cd792b':b.kind==='stone'?'#727687':b.kind==='radio'?'#137870':b.kind==='spark'?'#3883ca':stone
  rounded(x+1,y+1,w-2,h-2,'#392533',4)
  rounded(x+2,y+1,w-4,h-5,b.flash?'#ffd089':col,5)
  rect(x+5,y+3,w-10,2,'#ffefa267')
  if(b.kind!=='stone')rect(x+6,y+h-8,w-13,2,'#3223393d')
  const u=x+w*.5,v=y+h*.397
  c.save();c.translate(u,v)
  if(blast){
   rounded(-r*1.35,-r*.66,r*2.7,r*1.32,'#fff0c9',3)
   Arcade.text('TNT',0,0,Math.min(16,r),'#c32e2f')
  }else if(tank||b.kind==='radio'){
   rounded(-1.2*r,-r*.61,2.4*r,1.3*r,'#3b264e',3)
   line(-r*.74,-r*.5,-r*.29,-r,2,'#ffeaa4')
   disk(r*.48,0,r*.33,'#52fddd')
   for(let j=0;j<3;j++)rect(-r*.94+j*r*.29,-r*.31,.143*r,.68*r,'#ffe269')
  }else if(b.kind==='spark'){
   label('↯',0,0,r*1.86,'#ffe077')
  }else{
   c.rotate(.71)
   let gem=b.rare?'#ffde36':b.kind==='stone'?'#403852':['#69f5ff','#94c4ff','#ebb2ff'][Math.floor(b.salt*3)]
   rounded(-r*.673,-r*.673,r*1.346,r*1.346,gem,2)
   rect(-r*.59,-r*.59,r*1.088,r*.306,'#fffaffb8')
   rect(-r*.59,-r*.59,r*.28,r*.931,'#ffffff5a')
  }
  c.restore()
  if(h>32)label(Math.ceil(b.hp),u,y+h*.746,Math.max(10,Math.min(15,h*.255)))
  if(b.hp<b.max){
   let wide=w-12
   rounded(x+6,y+h-8,wide,3,'#29233c',2)
   rounded(x+6,y+h-8,wide*b.hp/b.max,3,tank?'#ffdb57':'#82f7da',2)
  }
 }
 let workers=tops.filter(b=>b?.hp>0).sort((a,b)=>a.k-b.k||b.hp-a.hp)
 let factor=Math.min(1.14,w/49,(top-32)/42)
 if(workers.length)for(let j=0;j<Math.min(6,s.lv[2]);j++){
  let b=workers[j%workers.length],x=(b.i+.5)*w+(j%2?-w:w)*.243
  drillArt(x,top+b.k*h+4,Math.max(.413,factor*.63),'#36cff2','#e6fff7',s.clock)
 }
 for(let j=0;j<cap;j++){
  let i=left+j,b=tops[i],y=b?top+b.k*h+6:bottom-9,x=(i+.5)*w
  rect(x-6,34,12,Math.max(12,y-64),'#72889b');rect(x-3,34,4,Math.max(12,y-64),'#d7fdff')
  drillArt(x,y+Math.sin(s.clock*50)*2,factor,s.boost?'#ff582d':'#fdbf1b',s.boost?'#ffff65':'#ffec87',s.clock)
 }
}

function ballTick(dt,bottom){
 const f=s.brickView,w=f.w,h=f.h,r=clampWood(Math.min(w,h*1.4)*.088,2.8,6.2)
 const baseCount=Math.min(19,1+s.lv[0])+s.bonus,count=baseCount*(s.boost?2:1),base=bottom-19
 s.x+=(s.tx-s.x)*Math.min(1,dt*14)
 function aim(i){
  let desired=Math.atan2(s.tx*W-s.x*W,Math.max(43,(1-s.ty)*(bottom-32)))
  let angle=Arcade.clamp(desired+Math.sin(i*2.4)*.62,-1.191,1.191)
  if(Math.abs(angle)<.072&&(!s.hit||i!==0))angle=i%2?-.109:.109
  return {x:s.x*W,y:base-9,vx:Math.sin(angle),vy:-Math.cos(angle),trail:[],touch:-1,life:0}
 }
 if(s.hit){
  for(let i=0;i<s.balls.length;i++)if(i%3===0)s.balls[i]=aim(i)
 }
 if(s.balls.length>count)s.balls.length=count
 while(s.balls.length<count)s.balls.push(aim(s.balls.length))
 const speed=Math.min(591,(bottom-30)*.902)*(1+Math.min(10,s.lv[2])*.065),power=1+Math.min(16,s.lv[1])
 let steps=Math.max(1,Math.ceil(speed*dt/Math.min(h*.44,7)))
 for(let i=0;i<s.balls.length;i++){
  let a=s.balls[i]
  if(!dt||s.intermission>0)continue
  a.trail.push([a.x,a.y])
  if(a.trail.length>5)a.trail.shift()
  a.life+=dt
  for(let m=0;m<steps;m++){
   let ox=a.x,oy=a.y
   a.x+=a.vx*speed*dt/steps;a.y+=a.vy*speed*dt/steps
   if(a.x<r||a.x>W-r){a.vx*=-1;a.x=clampWood(a.x,r,W-r)}
   if(a.y<35+r){a.vy=Math.abs(a.vy);a.y=35+r}
   if(a.y>=bottom-r||a.life>4.9){
    let alive=s.tiles.filter(b=>b.hp>0)
    let target=alive[(i+Math.floor(s.clock))%alive.length]
    if(target){
     let angle=Math.atan2((target.i+.5)*w-a.x,bottom-36-(target.k+.5)*h)
     a.vx=Math.sin(angle);a.vy=-Math.cos(angle)
    }else a.vy=-Math.abs(a.vy)
    a.y=bottom-r;a.life=0;a.touch=-1
   }
   if(a.y>f.top+f.h*s.rows+r)continue
   let b=null
   const i1=Math.max(0,Math.floor((a.x-r+2)/w)),i2=Math.min(s.cols-1,Math.floor((a.x+r-2)/w))
   const j1=Math.max(0,Math.floor((a.y-f.top-r+2)/h)),j2=Math.min(s.rows-1,Math.floor((a.y-f.top+r-2)/h))
   for(let y=j1;y<=j2&&!b;y++)for(let x=i1;x<=i2;x++){
    let candidate=s.tiles[y*s.cols+x]
    if(candidate?.hp>0){b=candidate;break}
   }
   if(!b){a.touch=-1;continue}
   if(b.key===a.touch)continue
   a.touch=b.key
   gainTile(b,power,a.x,a.y)
   if(!s.boost||b.kind==='shield'){
    if(oy+r<=f.top+2+b.k*h||oy-r>=f.top-2+(b.k+1)*h)a.vy*=-1
    else a.vx*=-1
    a.x=ox;a.y=oy
   }
  }
 }
 return {base,r}
}
function breaker(dt,bottom){
 let w=W/s.cols,h=(bottom-36)*.633/s.rows
 if(s.renderW&&s.renderW!==W||s.renderH&&s.renderH!==bottom)s.balls=[]
 s.renderW=W;s.renderH=bottom
 s.brickView={w,h,top:35}
 const {base,r}=ballTick(dt,bottom)
 rect(0,30,W,bottom,['#101235','#191136','#271a3a','#0e263a'][s.phase])
 for(let i=0;i<65;i++)disk((i*97)%W,32+(i*57)%(bottom-32),1,'#6f588f')
 for(let b of s.tiles){
  if(b.hp<=0)continue
  let x=b.i*w,y=35+b.k*h,K=b.kind
  let col=({bolt:'#ffed63',split:'#64ffff',orb:'#ff84e2',shield:'#e6ddff',gold:'#ffc231',eye:'#ff7064'})[K]||['#dc6bff','#ff6392','#5cdeff','#5df7b2','#8c98ff'][(b.k+s.phase)%5]
  rounded(x+2,y+2,w-4,h-4,col,5);rounded(x+4,y+4,w-8,h-8,b.flash?'#fff7b9':K==='eye'?'#9f302a':'#302457',4)
  if(b.hp<b.max)rounded(x+5,y+h-7,(w-10)*b.hp/b.max,2,col,2)
  let name=({bolt:'↯',split:'+3',orb:'−6s',eye:'◉',shield:'◆'})[K]
  if(h<31)name=''
  if(name)Arcade.text(name,x+w*.5,y+h*.29,Math.min(h*.31,14),K==='eye'?'#ffdf95':col)
  label(Math.ceil(b.hp),x+w*.5,y+h*(name?.649:.503),Math.min(h*(name?.358:.55),17),b.flash?'#432c6a':K==='eye'?'#fff':col,false)
 }
 for(let a of s.balls){
  let col=s.boost?'#ffda50':'#47eefe'
  a.trail.forEach(([x,y],j)=>disk(x,y,r*(j+1)*.151,col+'6a'))
  disk(a.x,a.y,r,col);disk(a.x-1,a.y-1,r*.53,'white')
 }
 let cx=Arcade.clamp(s.x*W,21,W-21)
 rounded(cx-24,base+2,48,12,'#693cc1')
 rounded(cx-22,base,44,10,'#bd81ff')
 rounded(cx-7,base-11,14,16,'#f7c7ff',4)
 disk(cx,base-7,4,'#593467')
}

