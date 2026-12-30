// A load keeps its harvest value, even if the crew travels to another island.
function newLogger(i,old={}){
 return {x:old.x??(i%4-.5)*.35,y:old.y??-.54,logs:old.logs||0,value:old.value||0,boards:!!old.boards,
  face:i%2?1:-1,gait:0,swing:0,speed:0,wait:0,order:null,route:null,last:old.last??-1}
}
function loadMill(a,d){
 a.mill=d.mill||0;a.boards=!!d.boards;a.queue=d.queue||[];a.ready=d.ready||[]
 a.crew=Array.from({length:a.lv[2]},(_,i)=>newLogger(i,d.crew?.[i]))
 a.workArea=a.area
 if(a.mill)clearSite(a)
}
function clearSite(a){
 a.trees=a.trees.filter(t=>![4,5].includes(t.i))
 for(let w of a.crew){w.route=null;w.order=null;if(millBlock(w.x,w.y))w.y=-1}
 if(millBlock(a.px-a.area*12,a.py))a.py=-1
}
function millSnapshot(){
 return {mill:s.mill,boards:s.boards,queue:s.queue,ready:s.ready,
 crew:s.crew.map(({x,y,logs,value,boards,last})=>({x,y,logs,value,boards,last}))}
}
function millBlock(x,y){return Math.abs(x+2.86)<1.04&&y<-1.78&&y>-3.51}
function atMill(x,y){return s.mill&&Math.abs(x+2.86)<1.06&&y>=-1.8&&y<-.51}
function millSpeed(){return 1+.2*(s.mill-1)}
function batchCount(batches){return batches.reduce((sum,b)=>sum+b.logs,0)}
function unloadMill(w){
 if(w.logs&&!w.boards){
 s.queue.push({logs:w.logs,value:w.value*2,left:w.logs,total:w.logs})
 if(w===s)notice('送進加工廠 '+w.logs+' 根')
 w.logs=0;w.value=0
 }
 if(!w.logs&&s.ready.length){
 let limit=w===s?woodCap():5
 while(w.logs<limit&&s.ready.length){
 let b=s.ready[0],qty=Math.min(limit-w.logs,b.logs),price=Math.round(b.value*qty/b.logs)
 w.logs+=qty;w.value+=price;w.boards=true;b.logs-=qty;b.value-=price
 if(!b.logs)s.ready.shift()
 }
 if(w===s)notice('領取 '+w.logs+' 片木板，送往收購站')
 }
 saveIdle()
}
function processMill(dt){
 for(let i=Math.min(s.queue.length,s.mill)-1;i>=0;i--){
 let b=s.queue[i];b.left-=dt*millSpeed()
 if(b.left<=0){s.ready.push({logs:b.logs,value:b.value});s.queue.splice(i,1);saveIdle()}
 }
}
function orderWorker(w,type,tree=null){
 let i=s.crew.indexOf(w),home=s.area*12
 let dest=type==='cut'?(x,y)=>Math.hypot(x+home-tree.x,y-tree.y)<.86:
 type==='mill'?(x,y)=>Math.abs(x+2.85-(i%3-1)*.47)<.26&&Math.abs(y+1.12)<.35:
 (x,y)=>Math.abs(x-(i%3-1)*.55)<.32&&Math.abs(y+1.31)<.4
 w.route=woodRoute(w.x,w.y,dest)
 w.order=type;w.tree=tree
}
function findWork(w){
 if(w.boards||w.logs>=5){orderWorker(w,w.boards||!s.mill||s.queue.length>=s.mill*4?'sell':'mill');return}
 if(!w.logs&&s.ready.length&&s.crew.filter(a=>a.order==='mill').length<Math.ceil(batchCount(s.ready)/5)){
 orderWorker(w,'mill');return
 }
 let options=s.trees.filter(a=>a.k===s.area&&a.hp>0)
 let best=Infinity,choice
 for(let tree of options){
 let score=Math.hypot(w.x+s.area*12-tree.x,w.y-tree.y)+(tree.i===w.last?6:0)+Math.random()*1.7
 if(s.crew.some(a=>a.tree===tree)||s.near===tree)score+=14
 if(score<best){best=score;choice=tree}
 }
 if(choice)orderWorker(w,'cut',choice)
 else if(w.logs)orderWorker(w,s.mill&&s.queue.length<s.mill*4?'mill':'sell')
 else w.wait=.42
}
function crewTick(dt){
 processMill(dt)
 if(s.workArea!==s.area){
 s.workArea=s.area
 for(let w of s.crew){w.order=null;w.tree=null;w.route=null}
 }
 for(let w of s.crew){
 w.wait-=dt;w.swing=Math.max(0,w.swing-dt);w.speed=0
 if(w.wait>0)continue
 if(w.order==='cut'&&!w.tree?.hp){w.tree=null;w.order=null}
 if(!w.order)findWork(w)
 if(!w.order)continue
 let distance=dt*2.48
 while(w.route&&distance>0){
 let r=w.route,dx=r.x-w.x,dy=r.y-w.y,m=Math.hypot(dx,dy),step=Math.min(distance,m)
 if(Math.abs(dx)>.01)w.face=Math.sign(dx)
 if(m){w.heading=Math.atan2(dy,dx)-Math.PI/2;w.x+=dx/m*step;w.y+=dy/m*step}
 w.speed+=step;w.gait+=step*5;distance-=step
 if(m<=step)w.route=r.next
 }
 if(w.route)continue
 if(w.order==='cut'){
 let a=w.tree
 if(Math.hypot(a.x-s.area*12-w.x,a.y-w.y)>.95){w.order=null;w.tree=null;w.wait=.3;continue}
 w.face=a.x-w.x-s.area*12<0?-1:1;w.swing=.28;w.wait=.46;a.hit=.18
 w.logs++;w.value+=logPrice();a.hp--;if(!a.hp)a.back=6;Woodland.hit(a,w,1)
 if(w.logs===5||!a.hp){w.order=null;w.last=a.i;w.tree=null}
 saveIdle();continue
 }
 if(w.order==='sell'&&Math.abs(w.x)<1.4&&w.y<-.65&&w.y>-2.3)selling(w)
 if(w.order==='mill'&&atMill(w.x,w.y)){if(w.logs&&s.queue.length>=s.mill*4){orderWorker(w,'sell');continue}unloadMill(w)}
 w.order=null;w.wait=.2
 }
}


// Simulate only the crew, in small steps while another game is on screen.
let millClock=0
function backgroundMill(dt){
 const farm=S[8]
 if(!farm.crew.length&&!farm.queue.length)return
 millClock+=dt
 if(millClock<.12)return
 const active=s,activeId=id
 try{
 s=farm;id=8;s.offscreen=true
 for(let a of s.trees){
 a.hit=Math.max(0,a.hit-millClock)
 if(!a.hp&&(a.back-=millClock)<=0&&Math.hypot(a.x-s.px,a.y-s.py)>.7)a.hp=a.max
 }
 crewTick(millClock)
 }finally{
 farm.offscreen=false;s=active;id=activeId;millClock=0
 }
}
