// Distances are measured along the bridge, with the front rank at z = 0.
const weapons=['衝鋒槍','雙管砲','機關砲','電漿砲']
function setupRun(a){
 Object.assign(a,{pos:0,target:0,army:5,gun:0,shots:[],fx:[],clock:0,travel:0,timer:0,kills:0,row:0,boost:5,trip:Math.min(3,Math.floor((a.n-1)*4/18)),radio:0,blast:0,waves:[],saved:0,streak:0,radioSaid:false,course:Arcade.random(a.n*29731)})
 supply(a);nextGate(a,.43)
}
function nextGate(a,z=.67){
 const prev=a.gate?.lane??1
 const lane=a.n===1&&a.row===0?1:(prev+1+Math.floor(a.course()*2))%3
 const high=(lane+1+Math.floor(a.course()*2))%3
 a.gate={z,lane,cells:[0,1,2].map(i=>({
  value:i===lane?3:i===high?(a.row%3===1?10:7+Math.floor(a.course()*3)):Math.max(2,5-a.trip),
  up:i===lane,hits:0,glow:0
 }))}
}
function runnerLane(x){return Math.max(0,Math.min(2,Math.floor((x+1)*1.5)))}
function advanceGate(d){
 let g=s.gate
 g.z-=d*.21
 for(let a of g.cells)a.glow=Math.max(0,a.glow-d)
 if(g.z<=0){
 let a=g.cells[runnerLane(s.pos)]
 s.boost=a.value;s.row++;tone(410+s.boost*35,.14)
 if(s.boost>=11)chargeRadio(8)
 burst(s.pos,.08,'#45ffce','火力 ×'+s.boost)
 nextGate(s)
 }
}
function hitGate(b){
 if(!b.gate||b.gate!==s.gate||b.z<b.gate.z)return
 let cell=b.gate.cells[b.lane]
 b.gate=null
 if(!cell.up||cell.value>=15)return
 cell.glow=.12
 if(++cell.hits===2){cell.hits=0;cell.value+=2;tone(350+25*cell.value,.045)}
}
function supply(a){
 let wave=a.step,level=1+Math.min(17,a.n-1)*.04
 let rewards=[[2,10,5],[10,5,2],[5,2,10]][wave].slice()
 if(a.n>1){
  const skip=Math.floor(a.course()*3)
  rewards=rewards.slice(skip).concat(rewards.slice(0,skip))
  if(a.course()<.5)rewards.reverse()
 }
 a.crates=rewards.map((m,i)=>{
 let weapon=m===10,bus=a.n>=3&&m===5&&wave===(a.n%3)
 let hp=Math.round([1,4.15,9.6][wave]*level*(weapon?182:m===5?202:115)*(bus?1.16:1))
 return {x:(i-1)*.655,z:.99,hp,max:hp,weapon,bus,num:bus?10:m===5?8:4,flash:0}
 })
 a.enemies=[]
 let count=[35,60,90][wave]+Math.min(20,(a.n-1)*3)
 for(let i=0;i<count;i++){
 let boss=wave===2&&i===count-1
 let shield=!boss&&a.n>=5&&i%(a.trip===3?6:9)===(a.n+wave)%6
 let sprinter=!shield&&!boss&&a.n>=9&&(i+wave)%7===1
 let hp=Math.round([7,18,38][wave]*level*(boss?101+a.trip*9:shield?3.15:sprinter?.78:1))
 let lane=((i*5%9)-4)*.197
 a.enemies.push({x:lane+Math.sin(i*90)*.045,z:2.12+Math.floor(i/9)*.14+a.course()*.13+(boss?.48:0),seed:i,hp,max:hp,boss,shield,sprinter,flash:0})
 }
 a.shots=[];a.timer=0;a.phase=0
}
function burst(x,z,col,txt){
 const count=txt?11:s.fx.length>185?0:s.fx.length>76?3:7
 for(let j=0;j<count;j++)s.fx.push({x,z,vx:Math.random()-.5,vy:Math.random()*1.7,col,age:0})
 if(txt)s.fx.push({x,z,age:0,txt})
}
function chargeRadio(n){
 s.radio=Math.min(55,s.radio+n)
 if(s.radio>=55&&!s.radioSaid){
  s.radioSaid=true
  Impact.sound('coin',.77)
  burst(0,.78,'#ffb63d','空襲準備好了！')
 }
}
const airPattern=[.215,.343,.461,.552,.649,.73]
function callAirstrike(){
 if(s.radio<55||!s.run||s.end||s.pause||s.blast>0)return
 s.radio=0;s.blast=1.03;s.radioSaid=false
 s.waves=airPattern.slice()
 Impact.sound('whirl',1.16)
}
function defeatEnemy(a,air){
 s.kills++;s.streak++
 if(!air)chargeRadio(a.shield?3:1)
 burst(a.x,a.z,a.shield?'#ffa628':'#acff49')
 if(s.kills%6===0)Impact.sound(a.shield?'chip':'shot',.47)
}
function coverFire(dt){
 if(s.blast<=0)return
 s.blast=Math.max(0,s.blast-dt)
 while(s.waves.length&&1.03-s.blast>=s.waves[0]){
  let distance=s.waves.shift(),x=(2-s.waves.length)*.304
  burst(x,distance,'#ffad18')
  Impact.sound('boom',.55)
  for(let e of s.enemies){
   if(e.hp<=0||e.z>1.69||Math.abs(x-e.x)>.77)continue
   e.hp-=e.boss?e.max*.118:e.max;e.flash=.16
   if(e.hp<=0)defeatEnemy(e,true)
  }
  for(let box of s.crates)if(box.hp>1&&Math.abs(box.x-x)<.374){
   box.hp=Math.max(1,box.hp-box.max*.4);box.flash=.152
  }
 }
}
function fire(){
 let lane=runnerLane(s.pos),mult=s.boost
 let crates=s.crates.filter(a=>a.hp>0&&Math.abs(a.x-s.pos)<.34)
 let living=s.enemies.filter(a=>a.hp>0&&a.z<.91).sort((a,b)=>(a.z+.36*Math.abs(a.x-s.pos))-(b.z+.36*Math.abs(b.x-s.pos)))
 let target=crates[0]
 let damage=s.army*[1,1.55,2.05,2.75][s.gun],groups=target?1:Math.min(mult,Math.max(1,living.length))
 for(let j=0;j<groups;j++){
 let enemy=target||living[j],x=s.pos+(j-(groups-1)*.5)*.022
 s.shots.push({gate:j===0?s.gate:null,lane,x,z:0,target:enemy,m:mult,power:damage/groups,spread:groups===1?mult:1,to:enemy?enemy.x:s.pos})
 }
 if(s.shots.length<35)Impact.sound(s.gun===3?'zap':'shot',.36)
 s.timer+= [.21,.18,.145,.13][s.gun]
}
function simulateRun(dt){
 s.clock+=dt;s.travel+=dt*.21;s.phase+=dt
 s.pos+=(s.target-s.pos)*Math.min(1,dt*15)
 advanceGate(dt);coverFire(dt);s.timer-=dt
 if(s.timer<=0)fire()
 for(let a of s.crates){
 a.z-=dt*.182;a.flash-=dt
 if(a.hp>0&&a.z<.015){a.hp=0;if(Math.abs(s.pos-a.x)<.32){s.army-=2;burst(a.x,.05,'#ff844a','−2 人')}}
 }
 for(let a of s.enemies){
 a.flash-=dt
 a.z-=dt*(s.phase<4.55?.179:.31+(a.seed%5)*.016+(a.sprinter?.108:0))
 if(a.z<.68)a.x+=(s.pos-a.x)*Math.min(1,dt*(a.z<.35?5:.95))
 }
 for(let b of s.shots){
 b.z+=dt*2.45;hitGate(b)
 let a=b.target
 if(!a||a.hp<=0){b.dead=b.z>1.8;continue}
 b.to=a.x
 if(b.z>=a.z){
 b.dead=true
 let factor=b.m
 a.hp-=b.power*factor;a.flash=.085
 if(a.hp<=0){
 if(a.weapon){s.gun++;tone(839,.2);burst(a.x,a.z,'#ffbe24',weapons[s.gun]+'！')}
 else if(a.num){
  s.army+=a.num;tone(640,.16)
  if(a.bus){s.saved++;chargeRadio(23);Impact.sound('coin')}
  burst(a.x,a.z,a.bus?'#ffd837':'#43dbff',(a.bus?'救援成功 ':'')+'+'+a.num+' 人')
 }
 else defeatEnemy(a,false)
 }
 }}
 s.shots=s.shots.filter(b=>!b.dead)
 for(let a of s.enemies)if(a.hp>0&&a.z<=.015){
 a.hp=0;s.army-=a.boss?99:a.shield?2:1;s.hit=.16;s.streak=0;burst(a.x,.04,'#ff5533')
 }
 s.enemies=s.enemies.filter(a=>a.hp>0)
 s.fx=s.fx.filter(f=>(f.age+=dt)<(f.txt?1:.36))
 s.hit=Math.max(0,(s.hit||0)-dt)
 if(s.army<=0){s.army=0;finish(false,'小隊全滅！')}
 else if(!s.enemies.length){if(s.step===2)finish(true,(s.saved?'救出校車！':'守住了！')+'擊倒 '+s.kills+' 隻');else {s.step++;supply(s)}}
}
const figures=new Map()
function runner(kind,phase,gun){
 let key=kind*100+phase*10+gun
 if(figures.has(key))return figures.get(key)
 let a=document.createElement('canvas');a.width=128;a.height=152
 let g=a.getContext('2d');g.translate(64,136);g.scale(2,2)
 let zombie=kind>0,boss=kind===2,skin=zombie?boss?'#aa5ace':'#8bc64d':'#f7ad69',dark=zombie?'#243236':'#102958',cloth=zombie?boss?'#682541':'#70434a':'#1472ed'
 function oval(x,y,w,h,col){g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill()}
 function part(x,y,w,h,r,col,shade){
 let f=g.createLinearGradient(x,y,x+w*.3,y+h);f.addColorStop(0,col);f.addColorStop(.74,shade||col);f.addColorStop(1,shade||col);g.fillStyle=f;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
 }
 function limb(x,y,u,v,w,col){g.beginPath();g.lineCap='round';g.strokeStyle=col;g.lineWidth=w;g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
 let swing=Math.sin(phase*Math.PI/4),bob=Math.abs(swing)*2
 g.translate(0,-bob)
 for(let i of [-1,1]){
 let k=swing*i,x=i*(5+k*2),y=-6-k*5
 limb(4*i,-22,x,-13-k*2,8,dark);limb(x,-13-k*2,x+i*2,y,7,zombie?'#4d4561':'#254e93')
 part(x+i*2-5,y-3,10,7,3,'#344360','#111a32')
 }
 part(-10,-36,20,20,5,cloth,dark)
 for(let i of [-1,1]){
 let y=zombie?-27+swing*i*5:-23+swing*i*3
 limb(8*i,-32,13*i,y,8,cloth);limb(13*i,y,14*i,y-5,6,skin)
 if(!zombie&&(i===1||gun===1)){
 part(i*16-3,y-20,6,21,2,['#434959','#ffad27','#575869','#37efff'][gun],'#152443')
 part(i*16-2,y-24,4,6,1,'#353e53')
 }}
 if(!zombie){
 part(-8,-33,16,15,3,'#57bcff','#0c438c');part(-6,-27,12,7,2,'#3c89e1','#124985')
 part(-4,-26,8,2,1,'#83e3ff')
 }
 part(-12,-52,24,19,7,skin,zombie?boss?'#673380':'#478436':'#ce713b')
 if(zombie){
 part(-12,-55,21,6,2,'#364b37','#253730');part(-11,-53,4,10,1,'#364b37')
 for(let i of [-1,1]){oval(i*5,-44,4,4,'#302434');oval(i*5,-44,2.6,2.5,'#ff5430');oval(i*5,-45,1,1,'#fff5c7')}
 part(-5,-39,10,5,1,'#341e32');part(-4,-39,3,2,0,'white');part(1,-36,2,2,0,'white')
 }else{
 part(-13,-51,26,15,5,'#1b2855','#122240')
 part(-15,-60,30,21,10,'#62dfff','#1265dd');part(-15,-46,30,7,3,'#1363ce','#0c367d')
 part(-3,-59,6,14,2,'#dfffff','#88c9ff');part(-5,-44,10,4,1,'#223458')
 oval(-8,-55,3,1.6,'#abedff')
 }
 figures.set(key,a);return a
}


const routes=[
  ['藍海大橋','#319ef3','#c5f4ff','#208bd6','#1ee5c7','#528fbb','#fff4bb'],
  ['日落海岸','#a267ed','#ffe29d','#7274ce','#fb9c7d','#926492','#ffffbd'],
  ['港灣隧道口','#111c58','#a190ec','#283077','#2876a7','#4f517d','#f1f8ff'],
  ['最後的出口','#d5375a','#ffc477','#443e99','#d85161','#80405c','#fff968']
 ]
function shoot(dt){
 if(s.run&&!s.end)simulateRun(dt)
 let skySet=routes[s.trip]
 let time=s.clock,road=Math.min(W*.54,H*.82),sky=H*.155,cam=s.pos*.14
 function P(x,z){let k=1/(1+1.76*z);return [W/2+road*((x-cam)*k+cam*.45),sky+H*.65*k,k]}
 function poly(col,...pts){c.beginPath();for(let [x,y] of pts)c.lineTo(x,y);c.closePath();c.fillStyle=col;c.fill()}
 function strip(x,u,z,v,col){poly(col,P(x,z),P(u,z),P(u,v),P(x,v))}
 function oval(x,y,w,h,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()}
 function pad(x,y,w,h,r,col){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 function gradient(y,h,a,b){let g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);return g}
 function txt(str,x,y,size,col='#fff',outline='#162945'){c.textAlign='center';c.textBaseline='middle';c.font='1000 '+size+'px system-ui,sans-serif';c.lineJoin='round';c.strokeStyle=outline;c.lineWidth=size*.19;c.strokeText(str,x,y);c.fillStyle=col;c.fillText(str,x,y)}
 rect(-bleed.left,-bleed.top,bleed.w,sky+2+bleed.top,gradient(-bleed.top,sky+bleed.top,skySet[1],skySet[2]))
 if(s.trip===2){
  for(let i=0;i<28;i++)rect(Math.abs(Math.sin(i*713))*W,Math.abs(Math.cos(i*27))*sky,2,2,'#fdfbff')
 }
 disk(W*(s.trip===2?.735:.333),sky*.751,Math.min(26,sky*.232),skySet[6])
 if(s.trip===2)disk(W*.735+8,sky*.75-6,Math.min(22,sky*.2),'#6765b2')
 for(let i=0;i<6;i++){let x=W*(i*.2-.05),y=sky*(.55+.15*Math.cos(i*3));oval(x,y,35,6,'#ffffffba');oval(x+7,y-4,14,7,'#ffffffba')}
 rect(-bleed.left,sky,bleed.w,bleed.h,gradient(sky,H,skySet[3],skySet[4]))
 for(let i=0;i<17;i++){
 let x=W*i/16,y=sky+Math.sin(i)*6
 if(s.trip===0)poly(skySet[5],[x-50,sky+3],[x-10,y-14],[x+10,y-11],[x+41,sky+3])
 else{
  let w=W/16+1,h=Math.min(51,sky*(.131+.27*Math.abs(Math.sin(i*149))))
  rect(x-w/2,sky-h,w,h+3,skySet[5])
  for(let z=0;z<2;z++)for(let q=1;q*7<h-4;q++)if((i+z+q)%3)rect(x-w*.342+z*w*.423,sky-h+q*7,w*.171,3,s.trip===2?'#fff798':'#f9dfbe7c')
 }
 }
 for(let j=0;j<78;j++){let y=(j*.1327+s.travel*.18)%1;rect((j*89)%W,sky+H*y,8+18*y,2,'#affffe91')}
 for(let side of [-1,1])for(let j=0;j<5;j++){
 let z=(j*1.37+7-(s.travel%6.85))%6.85,[x,y,k]=P(side*(1.6+j%2*.7),z),r=road*k*.56
 oval(x,y,r,r*.21,'#f8db90');oval(x,y-r*.08,r*.85,r*.21,'#82c653')
 for(let m of [-1,1]){
 let u=x+r*m*.3,v=y-r*.77
 if(s.trip===2||s.trip===3){
  let ht=r*(m===1?.891:1.56)
  rect(u-r*.219,y-ht,r*.456,ht,'#423c66')
  for(let j=1;j<=3;j++)rect(u-r*.11,y-ht*(j/4),r*.106,ht*.12,'#ffd97d')
  rect(u,y-ht-r*.29,2,r*.314,'#3a314b')
  oval(u,y-ht-r*.29,2,2,'#ff723c')
  continue
 }
 poly('#805236',[u-2,y],[u+r*.09,v],[u+r*.15,v],[u+5,y])
 for(let q of [-1,1]){poly('#188c64',[u,v],[u+q*r*.32,v-r*.09],[u+q*r*.5,v+r*.16]);poly('#4ace78',[u,v],[u+q*r*.16,v-r*.25],[u+q*r*.37,v-r*.17])}
 }}
 strip(-1.08,1.08,-.17,40,'#384864')
 strip(-1,1,-.17,40,gradient(sky,H,s.trip===2?'#6660a5':s.trip===3?'#bf9194':'#abc0d4',s.trip===2?'#35335d':'#667797'))
 for(let i=44;i>=-1;i--){
 let z=i*.27-(s.travel%.27)+.1
 if(z<-.40)continue
 for(let side of [-1,1]){
 strip(side*.97,side*.99,z,z+.274,'#fafdff')
 strip(side*.32,side*.34,z,z+.125,'#e4efffc7')
 strip(side*1,side*1.075,z,z+.27,'#fcfaf1');strip(side*1,side*1.075,z,z+.135,'#ff6946')
 let [x,y,k]=P(side*1.05,z),[u,v,l]=P(side*1.05,z+.27)
 rect(x-3*k,y-k*21,6*k,k*21,'#485474')
 poly('#e4efff',[x,y-k*23],[u,v-l*23],[u,v-l*17],[x,y-k*17])
 }}
 function person(x,z,kind,seed,flash,sx,foe){
 let [u,v,k]=P(x,z),h=Math.min(54,H*.125,road*.294)*k*(kind===2?2.6:kind?1.28:1)
 if(sx!==undefined)u=sx
 oval(u,v,h*.37,h*.103,'#18223d66')
 let phase=Math.floor((s.pause||s.end||s.run?time:t*.35)*13+seed*2.35)%8
 if(flash>0)c.globalAlpha=.63
 c.drawImage(runner(kind,phase,kind?0:s.gun),u-h*.53,v-h*1.13,h*1.06,h*1.26)
 c.globalAlpha=1
 if(foe?.shield){
  pad(u-h*.251,v-h*.975,h*.502,h*.256,3,'#344d7a')
  pad(u-h*.193,v-h*.968,h*.386,h*.058,2,'#73bbeb')
  pad(u-h*.29,v-h*.779,h*.58,h*.071,1.2,'#253862')
  poly('#2c3759',[u-h*.31,v-h*.54],[u+h*.27,v-h*.54],[u+h*.245,v-h*.267],[u,v-h*.11],[u-h*.288,v-h*.244])
  poly('#b4d6fb',[u-h*.224,v-h*.49],[u+h*.192,v-h*.49],[u+h*.166,v-h*.282],[u,v-h*.175],[u-h*.216,v-h*.272])
  rect(u-h*.043,v-h*.462,h*.083,h*.232,'#386a9d')
 }else if(foe?.sprinter){
  pad(u-h*.24,v-h*.854,h*.48,h*.125,1.5,'#ff442b')
  for(let j=0;j<3;j++)rect(u-h*(.16-j*.15),v-h*(1.21+j%2*.14),1.3,h*.26,'#ffebabce')
 }
 if(kind===2){pad(u-31,v-h-10,62,7,3,'#411d3c');pad(u-30,v-h-9,60*seed,5,2,'#ff425a')}
 }
 function crate(a){
 let [x,y,k]=P(a.x,a.z),w=Math.min(road*.59*k,H*.28),h=w*.85,f=a.weapon,edge=f?'#a84812':'#075097',mid=f?'#ff8c16':'#0892ea',light=f?'#ffdf61':'#70ecff'
 let dx=(W/2-x)*.085,up=h*.18
 oval(x,y,w*.6,up*.6,'#28345160')
 if(a.bus){
  for(let d of [-1,1]){
   pad(x+d*.321*w-w*.091,y-h*.138,w*.18,h*.22,2,'#25273c')
   pad(x+d*.508*w-w*.043,y-h*.75,w*.086,h*.25,2,'#ff960e')
  }
  pad(x-w*.49,y-h*1.177,w*.98,h*1.18,6,'#ad5022')
  pad(x-w*.46,y-h*1.145,w*.92,h*1.048,5,a.flash>0?'#fffde1':'#ffd34a')
  pad(x-w*.406,y-h*.85,w*.812,h*.475,4,'#196082')
  pad(x-w*.36,y-h*.809,w*.722,h*.064,1,'#8ce6ff')
  for(let d of [-1,1])oval(x+d*.349*w,y-h*.215,w*.069,w*.058,'#fffdf9')
  txt('救援 +10',x,y-h*.987,Math.min(w*.181,15),'#fffcdd','#ad5022')
  txt(Math.ceil(a.hp),x,y-h*.582,Math.min(w*.272,22),'#fffdec')
  pad(x-w*.41,y-4,w*.82*a.hp/a.max,4,2,'#9eff6a')
  return
 }
 poly(light,[x-w/2,y-h],[x+w/2,y-h],[x+w*.44+dx,y-h-up],[x-w*.44+dx,y-h-up])
 pad(x-w/2,y-h,w,h,4,edge);pad(x-w*.47,y-h*.96,w*.94,h*.87,3,gradient(y-h,h,light,mid))
 pad(x-w*.4,y-h*.88,w*.8,h*.72,3,a.flash>0?'#fff4c8':mid)
 for(let i of [-1,1])for(let j of [.13,.87])oval(x+i*w*.436,y-h*j,w*.026,w*.026,edge)
 txt(f?'武器':('+'+a.num+'人'),x,y-h*.69,Math.min(w*.25,23),'#fff')
 txt(Math.ceil(a.hp),x,y-h*.32,Math.min(w*.27,23),'#fff78d')
 pad(x-w*.45,y-5,w*.9*a.hp/a.max,4,2,'#75ff70')
 }
 function gates(){
 let z=s.gate.z
 for(let i=0;i<3;i++){
 let [x,y,k]=P((i-1)*.633,z),w=Math.min(W*.32,road*.587*k),h=Math.min(H*.109,w*.57),cell=s.gate.cells[i],m=cell.value,hot=runnerLane(s.pos)===i
 x=Math.max(w/2+2,Math.min(W-w/2-2,x))
 let col=cell.up?'#ffce46':m>=7?'#4affba':'#9adfff',rise=Math.max(0,1-z/.27)*H*.146
 for(let side of [-1,1]){pad(x+side*w/2-2,y-h-rise,4,h+rise,2,col);pad(x+side*w/2-4,y-3,8,5,1,'#223351')}
 y-=rise
 pad(x-w/2,y-h,w,h,3,cell.glow?'#fff4b5':cell.up?'#ec8224db':m>=7?'#009e85d9':'#0879d3cc')
 pad(x-w/2,y-h-2,w,hot?4:2,1,hot?'white':col)
 if(hot)poly('#ffff8a',[x-6,y-h-11],[x+6,y-h-11],[x,y-h-4])
 txt('×'+m,x,y-h*(cell.up?.64:.49),Math.min(w*.29,h*.59),hot?'#ffff87':'white')
 if(cell.up)txt(m===15?'MAX':cell.hits?'再打 1 發':'射擊 +2',x,y-h*.19,Math.min(h*.3,w*.18),'#fff')
 }}
 let scene=[{z:s.gate.z,draw:gates}]
 for(let a of s.enemies)scene.push({z:a.z,draw:()=>person(a.x,a.z,a.boss?2:1,a.boss?a.hp/a.max:a.seed,a.flash,undefined,a)})
 for(let a of s.crates)if(a.hp>0)scene.push({z:a.z,draw:()=>crate(a)})
 for(let b of s.shots){
 let n=b.z>.12?b.spread:Math.min(s.army,7)
 for(let i=0;i<n;i++){
 let q=Math.min(1,b.z/Math.max(.25,b.target?.z||.9)),x=b.x+(b.to-b.x)*q+(i-(n-1)/2)*(b.z>.12?.037:.052)
 let [u,v,k]=P(x,b.z);v+=i%2*6*k
 pad(u-2*k,v-H*.08*k,4*k,15*k,2,s.gun>=2?'#22eeff':'#ffad16');pad(u-k,v-H*.08*k,2*k,11*k,1,'#fffedc')
 }}
 scene.sort((a,b)=>b.z-a.z).forEach(o=>o.draw())
 let cols=Math.min(8,Math.max(3,Math.ceil(Math.sqrt(s.army*1.6)))),rows=Math.ceil(s.army/cols)
 let gap=Math.min(road*.18,H*.069,W*.54/cols),margin=(cols-1)*gap/2+Math.min(road*.12,H*.056)
 let center=Math.max(margin,Math.min(W-margin,P(s.pos,0)[0]))
 for(let i=0;i<s.army;i++){
 let row=Math.floor(i/cols),n=Math.min(cols,s.army-row*cols),x=center+(i%cols-(n-1)/2)*gap
 let z=-row*Math.min(.044,.119/Math.max(1,rows-1))
 person(0,z,0,i,0,x)
 if(row===0&&s.timer>.102&&s.run&&!s.end){let v=P(0,0)[1];oval(x+10,v-H*.099,3,5,'#fff59d')}
 }
 for(let f of s.fx){
 let [x,y,k]=P(f.x,f.z)
 if(f.txt)txt(f.txt,Math.min(W-55,Math.max(55,x)),y-H*.12-50*f.age,19,'#fffb80')
 else rect(x+f.vx*175*f.age,y-20*k-135*f.vy*f.age+480*f.age*f.age,5,5,f.col)
 }
 if(s.blast>0){
  const k=1.03-s.blast
  for(const [index,z] of airPattern.entries()){
   let age=k-z
   if(age<-.22||age>.305)continue
   const [x,y,scale]=P((index-3)*.304,z)
   c.save()
   if(age<0){
    let l=age/.22
    c.translate(x+W*l*.167,y+H*l*.526)
    c.rotate(-.318)
    pad(-3,-24,6,25,3,'#fffbc2');pad(-5,-5,10,16,4,'#ff680f')
   }else{
    c.globalAlpha=Math.max(0,1-age/.305)
    oval(x,y,scale*(22+254*age),scale*(9+174*age),'#ff7013af')
    oval(x,y,scale*(17+170*age),scale*(8+124*age),'#fff29a')
    for(let j=0;j<5;j++){
     let f=j*1.257
     oval(x+Math.cos(f)*age*125,y-(103+61*Math.sin(f))*age,(1-age*3)*9,(1-age*3)*14,'#ffcb26')
    }
   }
   c.restore()
  }
  let x=W*(k*1.6-.224),y=H*(.73-.571*k)
  c.save();c.translate(x,y);c.rotate(-.81)
  c.scale(Math.min(.96,W/390),Math.min(.96,W/390))
  poly('#d8f3ff',[-47,8],[-44,-5],[-26,-7],[-10,-35],[2,-35],[-9,-7],[29,-5],[49,0],[25,6],[-11,7],[3,35],[-11,35],[-25,7])
  poly('#3e5f9a',[-48,4],[-46,-17],[-37,-16],[-29,4])
  oval(22,-2,9,3.4,'#27496a')
  c.restore()
 }
 if(s.hit>0)rect(0,0,W,H,'#ff35412f')
 for(let i=0;i<3;i++){let x=38+(W-38)*(i+.5)/3;pad(x-(W-38)*.152,7,(W-38)*.304,26,10,'#102947dc');txt(['第 '+(s.step+1)+'/3 波',s.army+' 人',weapons[s.gun]][i],x,20,Math.min(15,(W-38)*.049),['#fff','#76ffdc','#ffdd55'][i])}
 pad(6,37,79,22,10,'#112041de');txt('火力 ×'+s.boost,45,48,13,'#ffef62')
 if(!s.end){
  const mark='第 '+s.n+' 段　'+skySet[0],w=Math.min(W-99,149)
  pad(W-w-6,37,w,22,10,'#112041df')
  txt(mark,W-w*.5-6,48,Math.min(13,w*.091),'#e7fffa')
  if(s.run){
   let h=H<350?34:44,bw=H<350?103:118,x=W-bw-6,y=H-h-6
   let ready=s.radio>=55
   pad(x,y+3,bw,h,12,ready?'#b4530b':'#101e44')
   pad(x,y,bw,h,12,ready?'#ffd53b':'#14254fee')
   if(ready){
    pad(x+3,y+3,bw-6,h-6,10,Math.sin(s.clock*10)>.25?'#ffbc23':'#ffdc4b')
    txt('呼叫空襲',x+bw*.5,y+h*.51,h*.401,'#3b2846','#ffe475')
    zone(x-4,y-8,bw+12,h+17,callAirstrike)
   }else{
    txt('空襲 '+Math.min(99,Math.floor(s.radio*100/55))+'%',x+bw*.5,y+h*.398,Math.min(h*.355,14),'#aeedff')
    pad(x+8,y+h-11,bw-16,5,2,'#46569b')
    if(s.radio)pad(x+8,y+h-11,(bw-16)*s.radio/55,5,2,'#5afff1')
   }
   if(s.streak>=12&&H>355){
    pad(6,H-35,86,28,12,'#112041df');txt(s.streak+' 連擊',49,H-21,14,'#ffea83')
   }
  }
 }
 if(!s.run&&!s.pause&&!s.end){pad(W/2-101,H-36,202,29,14,'#112041df');txt('左右滑動，射橘門升倍率',W/2,H-22,15)}
}

