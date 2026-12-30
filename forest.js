const islands=[
 {name:'青松島',cost:0,rate:1,grass:'#93d958',shade:'#5eb248',leaf:['#13604f','#21804e','#32a347','#68c63d','#a0dc46']},
 {name:'紅楓島',cost:90,rate:2,grass:'#e8c569',shade:'#c59655',leaf:['#922f39','#bb3e26','#dd5723','#ff8a29','#ffbf37']},
 {name:'紫晶島',cost:360,rate:4,grass:'#74d5bd',shade:'#44a29f',leaf:['#422784','#663abe','#8f52d7','#bb76ef','#e699ff']}
]
const clampWood=(x,a,b)=>Math.min(b,Math.max(a,x))
const logPrice=()=> (3+Math.floor((s.n-1)/2))*islands[s.area].rate
function initWoods(a,d){
 let area=d.area||0;a.burstCd=d.burstCd||0;a.rush=d.rush||0;a.touchables=[]
 Object.assign(a,{logs:d.logs||0,value:d.value??((d.logs||0)*(3+Math.floor((a.n-1)/2))),sold:d.sold||0,goal:135*a.n,area,lands:d.lands||1,
 px:area*12,py:1.35,cx:area*12,cy:.45,wait:0,face:1,gait:0,swing:0,trees:[],moved:false})
 for(let k=0;k<3;k++){
 let spots=[[-3.9,-4.65],[-2.3,-4.15],[2.4,-4.6],[4,-3.6],[-3.9,-2.1],[-2.23,-1.15],[2.45,-1.85],[-3.7,.18],[3.95,-1.57],[-1.95,1.45],[1.97,1.25],[-3.85,2.38],[3.86,2.75],[-2.6,4.63],[-.74,4.02],[1.22,4.65],[3.12,4.77]]
 spots.forEach(([x,y],i)=>{let hp=5+2*k+i%3;a.trees.push({x:x+12*k,y,i,k,hp,max:hp,back:0,hit:0})})
 }
 loadMill(a,d)
}
function stopWalk(){s.stick=null;s.dest=null;s.speed=0}
function travel(k){
 stopWalk();s.area=k;s.cx=s.px=k*12;s.cy=.45;s.py=1.35;s.swing=0;s.fx=[];s.pickups=[];s.spin=0;s.sparks=[];s.blasts=[]
 notice(islands[k].name);saveIdle()
}
function woodMenu(){
 stopWalk()
 let dlg=$('#camp'),el=$('#goods')
 el.replaceChildren()
 let item=(tag,str)=>{let e=document.createElement(tag);e.textContent=str;el.append(e);return e}
 item('p',Arcade.fmt(s.money)+' 金　·　'+(s.boards?'木板 ':'原木 ')+s.logs+' / '+woodCap()+'　·　價值 '+s.value+' 金')
 function offer(title,desc,action,cost,cb){
 let b=item('button','');b.disabled=action==='尚未開放';b.className='buy '+(cost>s.money?'short':cost?'ready':'')
 let span=document.createElement('span'),sm=document.createElement('small'),em=document.createElement('em')
 span.textContent=title;sm.textContent=desc;span.append(sm);em.textContent=action;b.append(span,em)
 b.onclick=()=>{if(s.money<cost){em.textContent='還差 '+(cost-s.money)+' 金';tone(150);return}
 s.money-=cost;cb();tone(720);saveIdle();if(dlg.open)woodMenu()}
 }
 item('small','完成訂單可得到 8 秒黃金斧，親手砍的木材價值翻倍！')
 item('h3','木板加工　·　售價 ×2')
 let fee=s.mill?Math.round(180*1.7**(s.mill-1)):75
 offer(s.mill?'擴建加工廠 Lv.'+s.mill:'建造加工廠',s.mill?s.mill+' → '+(s.mill+1)+' 座鋸台，效率 +20%':'工人自動送貨，每根原木製成一片木板',fee+' 金',fee,()=>{
 s.mill++;if(s.mill===1){clearSite(s);notice('加工廠完工！')}
 })
 if(s.mill){item('p','加工中及排隊 '+batchCount(s.queue)+' 根　·　待運 '+batchCount(s.ready)+' 片');item('small','工人會送木板去賣。每座鋸台排滿 4 批時，工人會先賣原木。')}
 item('h3','工具與人手　·　訂單 '+s.sold+' / '+s.goal+' 金')
 ;['斧頭','背包','伐木工'].forEach((name,i)=>{
 let lv=s.lv[i],cost=Math.ceil([24,30,54][i]*1.44**lv)
 offer(i===2?'雇用伐木工 · 現有 '+lv+' 人':name+' Lv.'+lv,['每斧 '+(1+lv)+' 根 → '+(2+lv)+' 根','容量 '+woodCap()+' → '+(woodCap()+8)+' 根','每人背 5 根，自己砍樹、運貨和賣貨'][i],cost+' 金',cost,()=>{s.lv[i]++;if(i===2)s.crew.push(newLogger(s.crew.length))})
 })
 item('h3','林場開拓')
 islands.forEach((a,k)=>{
 let unlocked=k<s.lands,next=k===s.lands
 offer(a.name,'木材售價 ×'+a.rate+'　'+(unlocked?'已開放':'開拓費 '+a.cost+' 金'),unlocked?(s.area===k?'所在島嶼':'前往'):next?'開拓 '+a.cost+' 金':'尚未開放',unlocked||!next?0:a.cost,()=>{
 if(!unlocked&&!next)return
 if(next)s.lands++
 if(s.area!==k)travel(k)
 dlg.close()})
 })
 if(!dlg.open)dlg.showModal()
}
function woodDown(e,x,y){
 if(s.stick)return
 let a=zones.find(v=>x>=v.x&&y>=v.y&&x<v.x+v.w&&y<v.y+v.h)
 if(a){a.fn();return}
 s.dest=null;s.stick={id:e.pointerId,x,y,dx:0,dy:0,drag:false}
}
function woodMove(e){
 let j=s.stick
 if(!j||j.id!==e.pointerId)return
 let r=cv.getBoundingClientRect()
 j.dx=(e.clientX-r.left)*W/r.width-j.x;j.dy=(e.clientY-r.top)*H/r.height-j.y
 if(Math.hypot(j.dx,j.dy)>4)j.drag=true
}
function woodUp(e){
 let j=s.stick
 if(!j||j.id!==e.pointerId)return
 if(!j.drag){
 let a=s.touchables.slice().reverse().find(o=>Math.hypot((j.x-o.u)/o.w,(j.y-o.v)/o.h)<1)
 if(a?.market)return walkToMarket()
 if(a?.mill)return walkToMill()
 if(a){
  woodWalk((x,z)=>Math.hypot(x+s.area*12-a.x,z-a.y)<.96)
 }else if(s.view){
  const [dx,dz]=CityView.pointer(s.view,j.x-W/2,j.y-s.view.center)
  s.dest={x:s.view.camX+dx,y:s.view.camZ+dz}
 }
 }
 s.stick=null
}
// Find a walkable route to the local trading pad on a quarter-tile grid.
function woodRoute(px,py,goal){
 const trees=s.trees.filter(a=>a.k===s.area)
 let start={x:Math.round(px*4),y:Math.round(py*4)},queue=[start],seen=new Set()
 for(let i=0;i<queue.length;i++){
 let a=queue[i]
 if(goal(a.x/4,a.y/4)){
 let dest=null
 for(let b=a;b;b=b.prev)dest={x:b.x/4,y:b.y/4,next:dest}
 return dest.next||dest
 }
 for(let [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1],[1,1],[1,-1],[-1,-1],[-1,1]]){
 let x=a.x+dx,y=a.y+dy,key=64*x+y
 if(seen.has(key)||Math.abs(x)>24||Math.abs(y)>20||Math.abs(x)>19&&Math.abs(y)>3)continue
 seen.add(key)
 if(Math.abs(x)<5&&y<-8&&y>-16||s.mill&&millBlock(x/4,y/4))continue
 if(trees.some(o=>(s.area*12+x/4-o.x)**2+(y/4-o.y)**2<.3364))continue
 queue.push({x,y,prev:a})
 }
 }
 return null
}
function woodWalk(goal){
 let home=s.area*12
 s.dest=woodRoute(s.px-home,s.py,goal)
 for(let r=s.dest;r;r=r.next)r.x+=home
}
function walkToMarket(){woodWalk((x,y)=>Math.abs(x)<=1&&y>=-2&&y<=-1)}
function walkToMill(){woodWalk((x,y)=>Math.abs(x+2.86)<.8&&y>=-1.5&&y<=-.75)}
function selling(w=s){
 let cash=w.value,board=w.boards
 if(!s.offscreen)Woodland.paid(w,cash,board)
 s.money+=cash;s.sold+=cash;w.logs=0;w.value=0;w.boards=false;s.cash=.8
 if(s.offscreen)s.away=(s.away||0)+cash
 else if(w===s)s.cash=.85
 else s.fx.push({x:w.x+s.area*12,y:w.y,num:cash+'金',life:.63})
 let old=s.n
 while(s.sold>=s.goal){s.sold-=s.goal;records[8]=Math.max(records[8],s.n);s.n++;s.goal=s.n*135}
 if(s.n>old){s.rush=8;s.burstCd=0;try{localStorage.poopBest=JSON.stringify(records)}catch{}if(!s.offscreen)update()}
 if(!s.offscreen&&(w===s||s.n>old))notice((w===s?'':'工人')+(board?'木板':'木材')+'賣出 +'+cash+' 金'+(s.n>old?'　黃金斧！':''))
 saveIdle()
}
function collectWood(a,num){
 let v=Math.min(woodCap()-s.logs,num)
 if(v<=0)return
 s.logs+=v;s.value+=v*logPrice()*(s.rush>0?2:1);s.fx.push({x:a.x,y:a.y,num:v,life:.63})
 saveIdle()
}
function forestTick(dt){
 s.clock+=dt;s.wait-=dt;s.swing=Math.max(0,s.swing-dt);s.cash=Math.max(0,(s.cash||0)-dt)
 let j=s.stick,dx=0,dy=0,ax=s.area*12
 if(j?.drag&&s.view){
 let [u,v]=CityView.pointer(s.view,j.dx,j.dy),m=Math.hypot(u,v)||1
 let pace=Math.min(1,Math.hypot(j.dx,j.dy)/27)
 dx=u/m*pace;dy=v/m*pace*4.35/5.1
 }
 else if(s.dest){
 let u=s.dest.x-s.px,v=s.dest.y-s.py,m=Math.hypot(u,v)
 if(m<.08){s.dest=s.dest.next||null;dx=dy=0}
 else {let k=Math.min(1,m/(dt*4.35));dx=u/m*k;dy=v/m*k*4.35/5.1}
 }
 let x=s.px+dx*dt*4.35,y=s.py+dy*dt*5.1
 let crossing=Math.abs(y)<1.04
 if(Math.abs(x-ax)>4.85&&crossing&&((x>ax&&s.area+1<s.lands)||(x<ax&&s.area>0))){
 y=clampWood(y,-.98,.98)
 if(Math.abs(x-ax)>6){s.area+=Math.sign(x-ax);notice(islands[s.area].name);saveIdle()}
 }else if(Math.abs(s.px-ax)>4.86&&Math.abs(x-ax)>4.85){
 y=clampWood(y,-.98,.98)
 if(Math.abs(x-ax)>6){s.area+=Math.sign(x-ax);notice(islands[s.area].name);saveIdle()}
 }else x=clampWood(x,ax-4.85,ax+4.85)
 y=clampWood(y,-5.1,5.15)
 let home=s.area*12
 if(s.mill&&millBlock(x-home,y)){
 if(Math.abs(s.px-home+2.86)>=1.04)x=home-2.86+Math.sign(s.px-home+2.86)*1.045
 else y=s.py<-2.6?-3.52:-1.775
 }
 if(Math.abs(x-home)<1.15&&y<-2.16&&y>-3.85){
 if(Math.abs(s.px-home)>=1.15)x=home+Math.sign(s.px-home)*1.15
 else y=s.py<-3?-3.85:-2.16
 }
 for(let a of s.trees){
 a.hit=Math.max(0,a.hit-dt)
 if(!a.hp&&(a.back-=dt)<=0&&Math.hypot(x-a.x,y-a.y)>.7){a.hp=a.max;a.back=-.001;a.grown=true}
 if(a.k!==s.area||!a.hp)continue
 let m=Math.hypot(x-a.x,y-a.y)
 if(m<.47&&m>0){x=a.x+(x-a.x)*.47/m;y=a.y+(y-a.y)*.47/m}
 }
 s.speed=Math.hypot(x-s.px,y-s.py)
 if(s.speed>.001){s.moved=true;s.gait+=s.speed*5;if(s.swing<=.05||!s.near)s.heading=Math.atan2(y-s.py,x-s.px)-Math.PI/2;if(Math.abs(dx)>.1)s.face=Math.sign(dx)}
 else if(s.dest&&dt>0&&(dx||dy))s.dest=null
 s.px=x;s.py=y
 let ease=Math.min(1,dt*9)
 s.cx+=(x-s.cx)*ease;s.cy+=(y*.82-.52-s.cy)*ease
 let sellingNow=Math.abs(x-home)<1.39&&y>=-2.3&&y<=-.66
 let millNow=atMill(x-home,y)
 if(sellingNow&&s.logs)selling()
 if(millNow&&!s.boards&&(s.logs||s.ready.length))unloadMill(s)
 let near=null,r=1.34
 for(let a of s.trees)if(a.k===s.area&&a.hp){
 let m=Math.hypot(x-a.x,y-a.y)
 if(m<r){near=a;r=m}
 }
 s.near=near
 if(!s.spin&&!sellingNow&&!millNow&&!s.boards&&s.logs<woodCap()){
 if(near&&s.wait<=0){
 s.wait=s.rush>0?.194:.36;s.swing=.28;s.face=near.x<x?-1:1;near.hit=.19
 let amount=Math.min((1+s.lv[0])*(s.rush>0?2:1),near.hp,woodCap()-s.logs)
 near.hp-=amount;collectWood(near,amount);Woodland.hit(near,s,amount)
 if(!near.hp)near.back=6
 }
 }
 crewTick(dt)
 s.fx=s.fx.filter(f=>(f.life-=dt)>0)
}
