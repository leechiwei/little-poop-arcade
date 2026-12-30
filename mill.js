// Sawmill and dispatch. Inventory always travels with its source value and product.
function newLogger(i,old={}){
 return {x:old.x??(i%4-.5)*.35,y:old.y??-.54,logs:old.logs||0,value:old.value||0,
  boards:!!old.boards,job:old.job||1,face:i%2?1:-1,gait:0,swing:0,speed:0,wait:0,
  order:null,route:null,last:old.last??-1,base:old.base??-1}
}
function van(old={}){
 return {x:old.x??0,y:old.y??-.18,logs:old.logs||0,value:old.value||0,boards:!!old.boards,job:old.job||1,
  heading:old.heading||0,speed:0,wait:0,order:null,route:null}
}
function loadMill(a,d){
 a.mill=d.mill||0;a.boards=!!d.boards;a.queue=d.queue||[];a.ready=d.ready||[];a.job=a.woodJob
 a.crew=Array.from({length:a.lv[2]},(_,i)=>newLogger(i,d.crew?.[i]))
 if(a.truckLv)a.truck=van(d.truck||{})
}
function clearSite(a){
 a.trees=a.trees.filter(t=>![4,5].includes(t.i))
 for(let w of [...a.crew,a.truck].filter(Boolean)){w.route=null;w.order=null;if(millBlock(w.x,w.y))w.y=-1}
 if(millBlock(a.px,a.py))a.py=-1
 Frontier.makeGrid(a)
}
function millSnapshot(){
 return {mill:s.mill,boards:s.boards,queue:s.queue,ready:s.ready,
 crew:s.crew.map(({x,y,logs,value,boards,job,last,base})=>({x,y,logs,value,boards,job,last,base}))}
}
function millBlock(x,y){return Math.abs(x+2.86)<1.04&&y<-1.78&&y>-3.51}
function atMill(x,y){return s.mill&&Math.abs(x+2.86)<1.06&&y>=-1.8&&y<-.51}
function millSpeed(){return (1+.20*(s.mill-1))*(1+.127*s.research[1])}
function batchCount(batches){return batches.reduce((sum,b)=>sum+b.logs,0)}
function workerCap(){return 5+s.research[1]*2}
function truckCap(){return 24+12*s.truckLv}
function millBatch(q,v){
 if(!q)return
 let job=s.recipe,cost=Math.round(v*woodValue[job]),time=q*woodDelay[job]
 const tail=s.queue.at(-1)
 if(tail&&s.queue.length>s.mill*3&&tail.job===job){
  tail.logs+=q;tail.value+=cost;tail.left+=time;tail.total+=time
 }else s.queue.push({logs:q,value:cost,left:time,total:time,job})
}
function unloadMill(w){
 if(w.logs&&!w.boards){
  millBatch(w.logs,w.value)
  if(w===s)notice('送進加工廠 '+w.logs+' 根')
  w.logs=0;w.value=0
 }
 if(!w.logs&&s.ready.length){
  let limit=w===s?woodCap():w===s.truck?truckCap():workerCap()
  while(w.logs<limit&&s.ready.length){
   let b=s.ready[0],qty=Math.min(limit-w.logs,b.logs),price=Math.round(b.value*qty/b.logs)
   if(w.logs&&w.job!==(b.job||1))break
   w.job=b.job||1;if(w===s)s.woodJob=w.job
   w.logs+=qty;w.value+=price;w.boards=true;b.logs-=qty;b.value-=price
   if(!b.logs)s.ready.shift()
  }
  if(w===s)notice('領取 '+w.logs+' 件'+woodGoods[w.job]+'，送往收購站')
 }
 s.woodDirty=true
}
function processMill(dt){
 for(let i=Math.min(s.queue.length,s.mill)-1;i>=0;i--){
  let b=s.queue[i];b.left-=dt*millSpeed()
  if(b.left<=0){
   const tail=s.ready.at(-1)
   if(tail&&tail.job===(b.job||1)){tail.logs+=b.logs;tail.value+=b.value}
   else s.ready.push({logs:b.logs,value:b.value,job:b.job||1})
   s.crafts+=b.logs;s.queue.splice(i,1)
   const item=['','planksMade','boxesMade','furnitureMade'][b.job||1]
   s[item]+=b.logs
   if(!s.offscreen&&Math.hypot(s.px+2.86,s.py+1.2)<4){
    s.fx.push({x:-2.86,y:-1.43,num:b.logs+' '+woodGoods[b.job||1],life:.63})
   }
   s.woodDirty=true
  }
 }
}
function dispatch(w,order,target,range=.453){
 w.order=order;w.target=target;w.route=Frontier.path(s,w.x,w.y,target,range)
}
function findWork(w,i){
 if(w.boards){dispatch(w,'sell',Frontier.home);return}
 if(w.logs>=workerCap()){
  const near=Frontier.findClosest(s,w)
  if(near!==Frontier.home)dispatch(w,'depot',near)
  else if(s.mill&&s.queue.length<s.mill*5)dispatch(w,'mill',Frontier.mill)
  else dispatch(w,'sell',Frontier.home)
  return
 }
 let stations=s.outposts.filter(p=>s.reg.stands[p.i])
 let post=i>0&&stations.length?stations[(i-1)%(stations.length+1)]:null
 if(!w.logs&&s.ready.length&&(!post||s.ready.length>4)&&s.crew.filter(a=>a.order==='mill').length<Math.ceil(batchCount(s.ready)/workerCap())){
  dispatch(w,'mill',Frontier.mill);return
 }
 if(!w.logs&&post&&w.base!==post.i){
  w.base=post.i;dispatch(w,'relocate',post);return
 }
 let best=Infinity,choice
 const center=post||Frontier.home
 for(let tree of s.trees){
  if(tree.hp<=0||tree.giant!=null)continue
  let distance=Math.hypot(tree.x-w.x,tree.y-w.y)
  if(distance>best+4)continue
  let score=distance+(tree.i===w.last?4:0)+Math.random()*1.61
  score+=.33*Math.hypot(center.x-tree.x,center.y-tree.y)
  if(s.crew.some(a=>a!==w&&a.tree===tree)||s.near===tree)score+=14
  if(tree.rare)score-=.88
  if(score<best){best=score;choice=tree}
 }
 if(choice){w.tree=choice;dispatch(w,'cut',choice,1.027)}
 else if(w.logs)dispatch(w,s.mill?'mill':'sell',s.mill?Frontier.mill:Frontier.home)
 else w.wait=.41
}
function truckTick(dt){
 const van=s.truck
 if(!van)return
 van.wait-=dt;van.speed=0
 if(van.wait>0)return
 if(!van.order){
  if(van.logs)dispatch(van,van.boards||!s.mill?'sell':'mill',van.boards||!s.mill?Frontier.home:Frontier.mill)
  else if((s.logs>=woodCap()||s.callTruck&&s.logs)&&!s.offscreen){
   dispatch(van,'pickup',{x:s.px,y:s.py},1.06)
   van.follow=.51
  }else if(s.ready.length)dispatch(van,'mill',Frontier.mill)
  else{van.wait=.26;return}
 }
 if(van.order==='pickup'){
  if(!s.logs||s.offscreen){van.order=null;van.route=null;s.callTruck=false;return}
  if((van.follow-=dt)<=0&&Math.hypot(van.target.x-s.px,van.target.y-s.py)>.81){
   dispatch(van,'pickup',{x:s.px,y:s.py},1.06);van.follow=.58
  }
 }
 van.speed=Frontier.move(van,'route',dt*(6.2+s.truckLv*1.33))
 if(van.route)return
 if(van.order==='pickup'&&Math.hypot(van.x-s.px,van.y-s.py)<1.53){
  let qty=Math.min(s.logs,truckCap())
  van.value=Math.round(s.value*qty/s.logs);van.logs=qty;van.boards=s.boards;van.job=s.job||1
  s.value-=van.value;s.logs-=qty;s.callTruck=false
  if(!s.logs)s.boards=false
  if(!s.offscreen){
   Impact.sound('coin',.53)
   notice('貨車載走 '+qty+' 件，繼續砍！')
   Impact.ring(s,van.x,van.y,.12,1.31,'#fff688',.29,3)
  }
  s.woodDirty=true
 }else if(van.order==='sell'&&Math.hypot(van.x,van.y+1.34)<.93)selling(van)
 else if(van.order==='mill'&&atMill(van.x,van.y))unloadMill(van)
 van.order=null;van.wait=.17
}
function crewTick(dt){
 processMill(dt);truckTick(dt)
 for(let i=0;i<s.crew.length;i++){
  let w=s.crew[i]
  w.wait-=dt;w.swing=Math.max(0,w.swing-dt);w.speed=0
  if(w.wait>0)continue
  if(w.order==='cut'&&!w.tree?.hp){w.tree=null;w.order=null}
  if(!w.order)findWork(w,i)
  if(!w.order)continue
  let distance=dt*(2.71+Math.min(2.61,s.research[1]*.235+s.sprint*.096))
  w.speed=Frontier.move(w,'route',distance);w.gait+=w.speed*5
  if(w.route)continue
  if(w.order==='cut'){
   let a=w.tree
   if(Math.hypot(a.x-w.x,a.y-w.y)>1.173){w.last=a.i;w.order=null;w.tree=null;w.wait=.26;continue}
   w.face=a.x<w.x?-1:1;w.swing=.28;w.wait=Math.max(.205,.472-.017*s.research[1])
   let n=Math.min(a.hp,workerCap()-w.logs,1+Math.floor(s.research[1]/3))
   fell(a,n,w)
   if(w.logs>=workerCap()||!a.hp){w.order=null;w.last=a.i;w.tree=null}
   continue
  }
  if(w.order==='sell'&&Math.hypot(w.x,w.y+1.34)<.951)selling(w)
  if(w.order==='mill'&&atMill(w.x,w.y)){
   if(w.logs&&s.queue.length>=s.mill*5){dispatch(w,'sell',Frontier.home);continue}
   unloadMill(w)
  }
  if(w.order==='depot'&&Math.hypot(w.x-w.target.x,w.y-w.target.y)<1.44){
   if(s.mill&&s.queue.length<s.mill*5){
    millBatch(w.logs,w.value);w.logs=0;w.value=0;s.woodDirty=true
   }else selling(w)
  }
  w.order=null;w.wait=.169
 }
}
let millClock=0
function backgroundMill(dt){
 const farm=S[8]
 if(!farm.crew.length&&!farm.queue.length&&!farm.truck)return
 millClock+=dt
 if(millClock<.12)return
 const active=s,activeId=id
 try{
  s=farm;id=8;s.offscreen=true
  regenWoods(s,millClock);crewTick(millClock);flushWoods(millClock)
 }finally{
  farm.offscreen=false;s=active;id=activeId;millClock=0
 }
}

