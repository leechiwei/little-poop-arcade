// Exploration, movement and sales. Keep the original player and staff save fields.
const clampWood=Arcade.clamp
const logPrice=()=>Frontier.sale(s)
const woodGoods=['原木','木板','木箱','家具']
const woodValue=[1,2,3.5,6]
const woodDelay=[1,1,1.64,2.61]
function initWoods(a,d){
 Frontier.init(a,d)
 Object.assign(a,{logs:d.logs||0,value:d.value??((d.logs||0)*3),sold:d.sold||0,goal:Frontier.goal(a),
  px:d.woodX??0,py:d.woodZ??1.35,cx:d.woodX??0,cy:d.woodZ??.45,wait:0,face:1,gait:0,swing:0,trees:[],moved:false,
  burstCd:d.burstCd||0,rush:d.rush||0,touchables:[],near:null,nearPost:null,cash:0,gateShown:0})
 loadMill(a,d)
 Frontier.landscape(a)
 // Keep all cargo and level data when moving a save from the wide islands.
 const invalid=(x,y)=>Math.abs(x)>Frontier.TX||Math.abs(y)>Frontier.TZ||Frontier.stopAt(a,x,y)||a.trees.some(t=>t.hp&&(x-t.x)**2+(y-t.y)**2<.15)
 if(invalid(a.px,a.py)){a.px=a.cx=0;a.py=a.cy=1.35}
 for(let w of [...a.crew,a.truck].filter(Boolean))if(invalid(w.x,w.y)){w.x=0;w.y=-.21}
 a.hireWait=.74
}
function stopWalk(){if(s.boat){s.boat.mouse=null;s.boat.goal=null}s.stick=null;s.dest=null;s.speed=0;s.plan='';s.roadTo=null}
function travel(k){if(k>=0&&k<s.lands)Frontier.change(s,k)}
function walkToMarket(){
 let target=s.boards?Frontier.home:Frontier.findClosest(s,{x:s.px,y:s.py})
 Frontier.walk(s,target,.47)
}
function walkToMill(){
 if(!s.mill)return woodMenu('factory')
 Frontier.walk(s,Frontier.mill,.44)
}
function woodDown(e,x,y){
 if(s.boat)return Harbor.down(s,e,x,y)
 if(s.stick)return
 if(Arcade.checkZone(x,y))return
 stopWalk()
 s.stick={id:e.pointerId,x,y,dx:0,dy:0,drag:false}
}
function woodMove(e){
 if(s.boat)return Harbor.move(s,e)
 let j=s.stick
 if(!j||j.id!==e.pointerId)return
 let [x,y]=Arcade.point(e)
 j.dx=x-j.x;j.dy=y-j.y
 if(Math.hypot(j.dx,j.dy)>4)j.drag=true
}
function woodUp(e){
 if(s.boat)return Harbor.up(s)
 let j=s.stick
 if(!j||j.id!==e.pointerId)return
 s.stick=null
 if(j.drag||!s.view)return
 let a=s.touchables.slice().reverse().find(o=>Math.hypot((j.x-o.u)/o.w,(j.y-o.v)/o.h)<1)
 if(a?.pier)return woodMenu('voyage')
 if(a?.market)return walkToMarket()
 if(a?.mill)return walkToMill()
 if(a?.post)return Frontier.walk(s,a.post,.42)
 if(a?.tree)return Frontier.walk(s,a.tree,a.tree.giant!=null?1.164:.93)
 if(a?.chest)return Frontier.walk(s,a.chest,.41)
 const [dx,dz]=CityView.pointer(s.view,j.x-W/2,j.y-s.view.center)
 Frontier.walk(s,{x:s.view.camX+dx,y:s.view.camZ+dz},.406)
}
function selling(w=s){
 if(!w.logs)return
 let cash=w.value,board=w.boards,qty=w.logs,goods=woodGoods[board?(w.job||w.woodJob||1):0]
 if(!s.offscreen)Woodland.paid(w,cash,board)
 s.hauled+=qty
 s.money+=cash;s.sold+=cash;w.logs=0;w.value=0;w.boards=false;w.job=0
 s.cash=.53
 if(s.offscreen)s.away=(s.away||0)+cash
 else if(w!==s)s.fx.push({x:w.x,y:w.y,num:Arcade.fmt(cash)+'金',life:.63})
 let old=s.n
 while(s.sold>=s.goal){
  s.sold-=s.goal;records[8]=Math.max(records[8],s.n);s.n++;s.goal=Frontier.goal(s)
 }
 if(s.n>old){
  s.rush=8;s.burstCd=0
  try{localStorage.poopBest=JSON.stringify(records)}catch{}
  if(!s.offscreen)update()
 }
 if(!s.offscreen&&(w===s||s.n>old))notice((w===s?'':w===s.truck?'貨車':'工人')+goods+'賣出 +'+Arcade.fmt(cash)+' 金'+(s.n>old?'　黃金斧！':''))
 s.woodDirty=true
}
function unitValue(tree,hero){
 return logPrice()*(hero&&s.rush>0?2:1)*(tree?.rare?3:tree?.giant!=null?2:1)
}
function collectWood(a,num){
 let v=Math.min(woodCap()-s.logs,num)
 if(v<=0)return
 s.logs+=v;s.value+=v*unitValue(a,true);s.fx.push({x:a.x,y:a.y,num:v,life:.63})
}
function fell(a,num,w=s,special=false){
 if(!a.hp||num<1)return
 a.hp-=num
 if(w===s){
  let carry=s.boards?0:Math.min(num,woodCap()-s.logs)
  if(carry)collectWood(a,carry)
  if(num>carry){
   s.spinExtra=(s.spinExtra||0)+(num-carry)
   s.extraValue=(s.extraValue||0)+(num-carry)*unitValue(a,true)
  }
 }else{w.logs+=num;w.value+=num*unitValue(a,false)}
 Frontier.cut(s,a,num,w===s)
 Woodland.hit(a,w,num,special)
 if(!a.hp&&a.giant==null)a.back=9
 s.woodDirty=true
}
function regenWoods(a,dt){
 for(let tree of a.trees){
  tree.hit=Math.max(0,tree.hit-dt)
  if(tree.hp||tree.giant!=null)continue
  if((tree.back-=dt)<=0&&Math.hypot(a.px-tree.x,a.py-tree.y)>.92){
   tree.hp=tree.max;tree.grown=true;tree.back=-.001
  }
 }
}
function woodTravel(dt){
 let j=s.stick,x=s.px,y=s.py,D=Frontier
 let speed=(4.57+.34*Math.min(s.sprint,11))*(s.rush>0?1.11:1)
 let oldX=x,oldY=y
 if(j?.drag&&s.view){
  let [u,v]=CityView.pointer(s.view,j.dx,j.dy),m=Math.hypot(u,v)||1
  let pace=Math.min(1,Math.hypot(j.dx,j.dy)/26)*dt*speed
  let nx=x+u/m*pace,ny=y+v/m*pace
  if(!D.stopAt(s,nx,ny)){x=nx;y=ny}
  else if(!D.stopAt(s,nx,y))x=nx
  else if(!D.stopAt(s,x,ny))y=ny
  else if(D.wet(s,nx,ny,.18)){
   // Slide around the shoreline instead of sticking to the collision boundary.
   let sign=v>0?1:-1
   if(!D.stopAt(s,x,y+sign*pace))y+=sign*pace
   else if(!D.stopAt(s,x+Math.sign(u)*pace,y))x+=Math.sign(u)*pace
  }
  for(let tree of s.trees)if(tree.hp&&Math.abs(x-tree.x)<1&&Math.abs(y-tree.y)<1){
   let r=tree.giant==null?.446:.74,d=Math.hypot(x-tree.x,y-tree.y)
   if(d<r&&d>0){x=tree.x+(x-tree.x)*r/d;y=tree.y+(y-tree.y)*r/d}
  }
  x=clampWood(x,-D.TX,D.TX);y=clampWood(y,-D.TZ,D.TZ)
  if(Math.abs(y)<1.12&&Math.abs(x)>=D.TX-.015){
   let next=s.area+Math.sign(x)
   if(next>=0&&next<s.lands){D.change(s,next,-Math.sign(x));return}
   if(x>0&&s.gateShown<=0){s.gateShown=3;woodMenu('map');return}
  }
  s.px=x;s.py=y
 }else if(s.dest){
  D.move(s,'dest',dt*speed*1.177)
  x=s.px;y=s.py
 }
 s.speed=Math.hypot(x-oldX,y-oldY)
 if(s.speed>.001){
  s.moved=true;s.gait+=s.speed*5
  if(s.swing<=.061||!s.near)s.heading=Math.atan2(y-oldY,x-oldX)-Math.PI/2
 }
 let ease=Math.min(1,dt*9)
 s.cx+=(x-s.cx)*ease;s.cy+=(y-.48-s.cy)*ease
}
function flushWoods(dt){
 if((s.hireWait-=dt)>0)return
 if(s.woodDirty||s.queue.length||s.crew.length||s.truck?.order)saveIdle()
 s.hireWait=1.125
}
function forestTick(dt){
 let D=Frontier
 s.clock+=dt;s.wait-=dt;s.gateShown=Math.max(0,s.gateShown-dt)
 s.swing=Math.max(0,s.swing-dt);s.cash=Math.max(0,s.cash-dt)
 regenWoods(s,dt);woodTravel(dt)
 const {px:x,py:y}=s
 let sellingNow=Math.abs(x)<1.38&&y>=-2.31&&y<=-.68
 let millNow=atMill(x,y)
 let post=s.outposts.find(o=>Math.hypot(x-o.x,y-o.y)<1.46)
 s.nearPost=post
 let onRoute=!!s.dest
 if(!onRoute){
  if(sellingNow&&s.logs)selling()
  if(millNow&&!s.boards&&(s.logs||s.ready.length))unloadMill(s)
  if(post&&s.reg.stands[post.i]&&s.logs){
   if(s.mill&&!s.boards){millBatch(s.logs,s.value);s.logs=0;s.value=0;notice('分站轉運到工廠');saveIdle()}
   else selling()
  }
  if(s.roadTo?.gate){s.roadTo=null;woodMenu('map');return}
  s.roadTo=null;s.plan=''
 }
 for(let p of s.treasure)if(!s.reg.chests[p.i]&&Math.hypot(x-p.x,y-p.y)<1.1){
  s.reg.chests[p.i]=1
  let reward=(85+40*p.i)*D.adjust(s)
  s.money+=reward;s.hearts++;s.burstCd=0
  Impact.spray(s,p.x,p.y,.7,24,['#ffe182','#ff912b','#fff4a4'])
  Impact.sound('coin');notice('開寶箱　+'+Arcade.fmt(reward)+' 金　樹心 +1');s.until=t+2.4;saveIdle()
 }
 let near=null,r=1.378
 for(let a of s.trees)if(a.hp){
  if(Math.abs(x-a.x)>1.78||Math.abs(y-a.y)>1.78)continue
  let m=Math.hypot(x-a.x,y-a.y)-(a.giant!=null?.365:0)
  if(m<r){near=a;r=m}
 }
 s.near=near
 if(!onRoute&&!s.spin&&!sellingNow&&!millNow&&!s.boards&&s.logs<woodCap()&&near&&s.wait<=0){
  s.wait=s.rush>0?.187:Math.max(.238,.362-s.lv[0]*.008)
  s.swing=.28;s.face=near.x<x?-1:1
  let amount=Math.min((1+s.lv[0])*(s.rush>0?2:1),near.hp,woodCap()-s.logs)
  fell(near,amount)
 }
 crewTick(dt)
 if(s.speed>.01||s.spin)s.woodDirty=true
 flushWoods(dt)
 s.fx=s.fx.filter(f=>(f.life-=dt)>0)
}

