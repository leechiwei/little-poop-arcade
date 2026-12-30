// Each island is a walkable region, measured in the same world units as a logger.
const islands=[
 {name:'青松島',cost:0,rate:1,type:0,grass:'#93d958',shade:'#5eb248',leaf:['#13604f','#21804e','#32a347','#68c63d','#a0dc46']},
 {name:'紅楓島',cost:90,rate:2,type:1,grass:'#e8c569',shade:'#c59655',leaf:['#922f39','#bb3e26','#dd5723','#ff8a29','#ffbf37']},
 {name:'紫晶島',cost:950,rate:3,type:2,grass:'#74d5bd',shade:'#44a29f',leaf:['#422784','#663abe','#8f52d7','#bb76ef','#e699ff']},
 {name:'白樺灣',cost:3800,rate:4,type:1,grass:'#aada79',shade:'#6da65e',leaf:['#3a8668','#52a771','#84c95e','#b8e873','#ede781']},
 {name:'雪松峰',cost:10800,rate:13,type:0,grass:'#c8eaee',shade:'#98c4da',leaf:['#225980','#367494','#47a2a6','#9ce8ed','#f6ffff']},
 {name:'琥珀谷',cost:43000,rate:24,type:2,grass:'#edac62',shade:'#bd734b',leaf:['#7e3929','#af4f23','#e57416','#ffaf26','#ffda4c']},
 {name:'櫻花嶺',cost:168000,rate:42,type:1,grass:'#99dd9a',shade:'#71b98e',leaf:['#9e3058','#db4875','#ff71a6','#ffafc2','#ffe7df']},
 {name:'月光林',cost:605000,rate:78,type:0,grass:'#78adc3',shade:'#508298',leaf:['#15345e','#254387','#367cc6','#5faffd','#94ffff']},
 {name:'翡翠峽',cost:2150000,rate:144,type:2,grass:'#92c397',shade:'#5a9a78',leaf:['#0e574d','#057d64','#20bf87','#6be7b2','#c5ffdc']}
]
const Frontier=(()=>{
 const A=Arcade,TX=16,TZ=14,C=TX*4+1,R=TZ*4+1
 const names=['西北','東北','東南','西南']
 const home={x:0,y:-1.34,name:'收購站'},mill={x:-2.86,y:-1.13,name:'加工廠'}
 function init(a,d){
  a.sea=Math.max(0,Math.floor(d.sea||0));a.area=A.clamp(d.area||0,0,islands.length-1)
  a.lands=A.clamp(d.lands||1,1,islands.length)
  a.regions=d.regions||{}
  a.hearts=d.hearts||0;a.research=d.research||[0,0,0]
  a.crafts=d.crafts||0;a.hauled=d.hauled||0;a.truckLv=d.truckLv||0
  a.felt=d.felt||0;a.sprint=d.sprint||0;a.recipe=d.recipe||1
  a.truck=d.truck||null;a.woodJob=d.woodJob||1
  a.plan='';a.roadTo=null;a.minimap=d.minimap!==false
  a.quickZoom=d.quickZoom||false;a.charter=d.charter||0
  a.home=home;a.heartrate=0
  a.port=d.port||0;a.planksMade=d.planksMade||0;a.boxesMade=d.boxesMade||0;a.furnitureMade=d.furnitureMade||0
  a.portCrew=d.portCrew||0
 }
 function snapshot(a){
  const {sea,regions,hearts,research,crafts,hauled,truckLv,felt,sprint,recipe,woodJob,minimap,quickZoom,charter}=a
  let truck=null
  if(a.truck){let {x,y,logs,value,boards,job,heading,wait}=a.truck;truck={x,y,logs,value,boards,job,heading,wait}}
  return {sea,regions,hearts,research,crafts,hauled,truckLv,felt,sprint,recipe,truck,woodJob,minimap,quickZoom,charter,
   woodX:a.px,woodZ:a.py,compact:true,port:a.port,planksMade:a.planksMade,boxesMade:a.boxesMade,furnitureMade:a.furnitureMade,portCrew:a.portCrew}
 }
 function region(a,k=a.area){
  return a.regions[k]??={stands:[0,0,0,0],boss:[null,null,null,null],chests:[0,0,0,0],discovered:[],cut:0}
 }
 function landscape(a){
  let r=region(a),k=a.area
  const rng=A.random(726184+k*22603+a.sea*1451)
  const spots=[],outposts=[],bosses=[],ponds=[],treasure=[]
  for(let i=0;i<4;i++){
   let dx=i===0||i===3?-1:1,dz=i<2?-1:1
   const u=dx*(8.78+rng()*1.81),v=dz*(7.21+rng()*1.27)
   outposts.push({i,x:u,y:v,name:names[i]+'分站'})
   bosses.push({x:dx*(13.03+rng()*1.09),y:dz*(10.87+rng()*1.45),giant:i,name:names[i]+'巨樹'})
   let swap=(k+i+a.sea)%2===0
   treasure.push({i,x:dx*(swap?13.69+rng()*1.06:3.7+rng()*1.65),y:dz*(swap?2.97+rng()*1.44:11.71+rng()*.71),name:'藏寶箱'})
   ponds.push({x:dx*(swap?4.57+rng()*1.19:10.71+rng()*.91),y:dz*(swap?8.05+rng()*1.2:3.37+rng()*.73),rx:1.42+rng()*.41,ry:.98+rng()*.54})
  }
  a.ponds=ponds;a.outposts=outposts;a.treasure=treasure;a.trees=spots;a.bosses=[];a.deco=[]
  const basics=[[-3.9,-4.65],[-2.3,-4.15],[2.4,-4.6],[4,-3.6],[-3.9,-2.1],[-2.23,-1.15],[2.45,-1.85],[-3.7,.18],[3.95,-1.57],[-1.95,1.45],[1.97,1.25],[-3.85,2.38],[3.86,2.75],[-2.6,4.63],[-.74,4.02],[1.22,4.65],[3.12,4.77]]
  function sapling(x,y,i,giant){
   const rare=giant==null&&i>17&&rng()<.08
   let hp=5+k+i%3+Math.floor(Math.hypot(x,y)/8)*2+Math.min(a.sea,2)*2
   if(rare)hp=Math.round(hp*1.38)
   if(giant!=null)hp=29+k*11+Math.min(2,a.sea)*8+giant*4
   let left=giant==null?hp:Math.min(hp,r.boss[giant]??hp)
   let tree={x,y,i,k,hp:left,max:hp,back:0,hit:0,rare,giant,kind:k}
   spots.push(tree)
   if(giant!=null){a.bosses.push(tree);tree.name=names[giant]+'巨樹'}
  }
  basics.forEach(([x,y],i)=>{if((!a.mill||i!==4&&i!==5)&&![2,3,6,8].includes(i))sapling(x,y,i)})
  for(let b of bosses)sapling(b.x,b.y,760+b.giant,b.giant)
  let idx=17
  for(let j=-6;j<=6;j++)for(let i=-7;i<=7;i++){
   let x=i*2.13+rng()*.66-.33,y=j*2.148+rng()*.66-.33
   if(Math.abs(x)<5.16&&Math.abs(y)<5.83)continue
   if(Math.abs(y)<1.19||Math.abs(x)<.72||rng()<.056)continue
   if(wet(a,x,y,.52))continue
   if(outposts.some(p=>Math.hypot(x-p.x,y-p.y)<2.39))continue
   if(treasure.some(p=>Math.hypot(x-p.x,y-p.y)<1.28))continue
   if(bosses.some(p=>Math.hypot(x-p.x,y-p.y)<2.74))continue
   if(spots.some(p=>(x-p.x)**2+(y-p.y)**2<2.248))continue
   sapling(x,y,idx++)
  }
  for(let i=0;i<56;i++){
   let x=rng()*(2*TX-2)-TX+1,y=rng()*(2*TZ-2)-TZ+1
   if(!wet(a,x,y,.3)&&Math.hypot(x,y)>2.7&&!(x>1.32&&x<4.4&&y< -1.17&&y> -4.13))a.deco.push({x,y,i})
  }
  a.reg=r;a.mapKey='grove'+k+'_'+a.sea
  a.fieldKey=null
  makeGrid(a)
 }
 function wet(a,x,y,margin=0){
  return a.ponds.some(p=>((x-p.x)/(p.rx+margin))**2+((y-p.y)/(p.ry+margin))**2<1)
 }
 function building(a,x,y){
  return (x>1.68&&x<4.04&&y< -2.09&&y> -3.83)||Math.abs(x)<1.16&&y<-2.16&&y>-3.85||a.mill&&millBlock(x,y)||
   a.outposts.some(p=>Math.abs(x-p.x)<.929&&y>p.y-1.56&&y<p.y-.11)
 }
 function stopAt(a,x,y){
  return building(a,x,y)||wet(a,x,y,.18)
 }


 function makeGrid(a){
  const mask=new Uint8Array(C*R)
  for(let i=0;i<C*R;i++)if(stopAt(a,i%C/2-TX,Math.floor(i/C)/2-TZ))mask[i]=1
  // Keep a narrow clearance around stumps too, so a route stays walkable on regrowth.
  for(let tree of a.trees){
   let u=Math.round((tree.x+TX)*2),v=Math.round((tree.y+TZ)*2)
   for(let j=v-2;j<=v+2;j++)for(let i=u-2;i<=u+2;i++)
    if((i/2-TX-tree.x)**2+(j/2-TZ-tree.y)**2<(tree.giant!=null?.78:.544)**2)mask[j*C+i]=1
  }
  a.mask=mask
 }
 // A* on a half-unit grid. A generation stamp avoids clearing the whole map for every worker.
 const previous=new Int32Array(C*R),weight=new Float32Array(C*R),seen=new Uint32Array(C*R),closed=new Uint32Array(C*R)
 let stamp=0
 function path(a,px,py,target,stop=.48){
  if(!target)return null
  stamp++
  let mask=a.mask,x=A.clamp(target.x,-TX,TX),y=A.clamp(target.y,-TZ,TZ)
  let goalX=(x+TX)*2,goalY=(y+TZ)*2
  let startX=A.clamp(Math.round((px+TX)*2),0,C-1),startY=A.clamp(Math.round((py+TZ)*2),0,R-1),start=startY*C+startX
  const original=start
  // A tap may be inside a building, tree or lake. Pick the nearest walkable
  // tile first, rather than exhausting the whole island for a blocked goal.
  function freeCell(u,v){
   let best=Infinity,dest=null
   for(let r=0;r<=16;r++){
    for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
     if(r&&Math.abs(j)!==r&&Math.abs(i)!==r)continue
     let px=Math.round(u)+i,py=Math.round(v)+j,idx=py*C+px
     if(px<0||px>=C||py<0||py>=R||mask[idx])continue
     let d=Math.hypot(px-u,py-v)
     if(d<best){dest=idx;best=d}
    }
    if(best<=r+.5)break
   }
   return {best,dest}
  }
  if(mask[start])start=freeCell(startX,startY).dest??start
  let heap=[],nearest=start,remain=Infinity
  function push(idx,score){
   let pos=heap.length
   while(pos>0){
    const parent=(pos-1)>>1
    if(heap[parent].cost<=score)break
    heap[pos]=heap[parent];pos=parent
   }
   heap[pos]={idx,cost:score}
  }
  function take(){
   let first=heap[0],last=heap.pop()
   if(heap.length){
    let i=0
    while(i*2+1<heap.length){
     let j=i*2+1
     if(j+1<heap.length&&heap[j+1].cost<heap[j].cost)j++
     if(heap[j].cost>=last.cost)break
     heap[i]=heap[j];i=j
    }
    heap[i]=last
   }
   return first.idx
  }
  push(start,0);seen[start]=stamp;previous[start]=-1;weight[start]=0
  const limit=Math.max(stop*2,freeCell(goalX,goalY).best+.0001)
  let walk=0
  while(heap.length&&walk++<4050){
   let id=take()
   if(closed[id]===stamp)continue
   closed[id]=stamp
   let ix=id%C,iy=Math.floor(id/C),d=Math.hypot(ix-goalX,iy-goalY)
   if(d<remain){remain=d;nearest=id}
   if(d<=limit)break
   
   for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
    if(!i&&!j)continue
    let u=ix+i,v=iy+j,dest=v*C+u
    if(u<0||v<0||u>=C||v>=R||mask[dest]||closed[dest]===stamp)continue
    if(i&&j&&(mask[id+i]&&mask[id+j*C]))continue
    let score=weight[id]+(i&&j?1.414:1)
    if(seen[dest]===stamp&&weight[dest]<=score)continue
    seen[dest]=stamp;weight[dest]=score;previous[dest]=id
    let dx=Math.abs(u-goalX),dy=Math.abs(v-goalY)
    push(dest,score+1.078*(Math.max(dx,dy)+.414*Math.min(dx,dy)))
   }
  }
  let route=null
  for(let n=nearest;n!==start&&n>=0;n=previous[n]){
   route={x:n%C/2-TX,y:Math.floor(n/C)/2-TZ,next:route}
  }
  if(start!==original)route={x:start%C/2-TX,y:Math.floor(start/C)/2-TZ,next:route}
  return route||{x:nearest%C/2-TX,y:Math.floor(nearest/C)/2-TZ,next:null}
 }
 function walk(a,target,margin=.48){
  if(!target)return
  a.stick=null
  a.roadTo=target
  a.dest=path(a,a.px,a.py,target,margin)
  a.moved=true
  a.plan=target.name||''
 }
 function move(w,key,distance){
  const player=w===s
  let x=player?w.px:w.x,y=player?w.py:w.y,moved=0
  while(w[key]&&distance>0){
   let q=w[key],dx=q.x-x,dy=q.y-y,len=Math.hypot(dx,dy),step=Math.min(distance,len)
   if(len>.0001){x+=dx/len*step;y+=dy/len*step;w.heading=Math.atan2(dy,dx)-Math.PI/2}
   moved+=step;distance-=step
   if(len<=step+1e-6)w[key]=q.next
  }
  if(player){w.px=x;w.py=y}
  else{w.x=x;w.y=y}
  return moved
 }
 function rank(a){return 1+a.sea*1.37+Math.sqrt(a.sea)*.77}
 function adjust(a){return Math.max(1,Math.round(islands[a.area].rate*rank(a)))}
 function sale(a){return Math.max(3,Math.floor((3+Math.min(3.1,Math.sqrt(a.n-1)*.81))*(1+a.research[2]*.12)*adjust(a)))}
 function goal(a){return Math.round(135*a.n*(1+Math.max(0,a.n-4)*.17))}
 function fee(a,area){return Math.floor(([0,160,950,3800,8500,16500,35000,58000,92000][area])*rank(a))}
 function campFee(a,i){return Math.round(adjust(a)*(72+55*a.reg.stands.filter(Boolean).length)*(a.sea?5:1))}
 function clearCount(a,k=a.area){return region(a,k).boss.filter(n=>n===0).length}
 function gate(a){
  let k=a.lands,path=region(a,k-1)
  let need=k<=2?0:k===islands.length?2:1
  let stands=k<4?0:1
  let bill=k===islands.length?Math.floor(180000*rank(a)):fee(a,k)
  let stars=path.boss.filter(h=>h===0).length,bases=path.stands.filter(Boolean).length
  let title=k===islands.length?'遠航至第 '+(a.sea+2)+' 群島':islands[k].name
  let tasks=[]
  if(need)tasks.push('巨樹 '+stars+'/'+need)
  if(stands)tasks.push('分站 '+bases+'/'+stands)
  return {k,title,bill,stars,bases,need,stands,tasks:tasks.join(' · '),ok:stars>=need&&bases>=stands}
 }
 function change(a,k,enter=0){
  stopWalk();a.area=k
  a.cx=a.px=enter?enter*(TX-.63):0;a.cy=enter?0:.45;a.py=enter?0:1.35
  a.swing=0;a.fx=[];a.pickups=[];a.spin=0;a.sparks=[];a.blasts=[];a.near=null;a.nearPost=null
  a.gateShown=0;a.roadTo=null;a.heading=-.1
  for(let w of a.crew){w.x=0;w.y=-.64;w.order=null;w.tree=null;w.route=null}
  if(a.truck){a.truck.x=0;a.truck.y=0;a.truck.route=null;a.truck.order=null}
  landscape(a)
  notice(islands[k].name);saveIdle()
 }
 function cut(a,tree,num,hero){
  a.reg.cut+=num
  if(tree.giant!=null){
   a.reg.boss[tree.giant]=tree.hp
   if(tree.hp<=0){
    a.hearts+=3+a.area;a.felt++
    let gold=Math.round((260+90*tree.giant)*adjust(a))
    a.money+=gold;a.rush=10;a.burstCd=0
    if(!a.offscreen){
     notice(tree.name+'倒下了！ +'+Arcade.fmt(gold)+' 金 · 樹心 +'+(3+a.area));a.until=t+2.8
     Impact.sound('coin');Impact.shake(a,5.6)
    }
   }
  }else if(!tree.hp&&tree.rare&&hero){
   a.hearts++;notice('稀有木掉落樹心 +1')
  }
 }
 function open(a,i){
  const r=a.reg
  if(r.stands[i])return
  let money=campFee(a,i)
  if(a.money<money){notice('開站還差 '+A.fmt(money-a.money)+' 金');return}
  a.money-=money;r.stands[i]=1
  const o=a.outposts[i]
  Impact.ring(a,o.x,o.y,.21,2.21,'#fff281',.58,6)
  Impact.sound('coin');notice(o.name+' 完工！');a.until=t+1.91;saveIdle()
 }
 function findClosest(a,worker){
  let best=home,d=Math.hypot(worker.x-home.x,worker.y-home.y)
  for(let p of a.outposts){
   if(!a.reg.stands[p.i])continue
   let cost=Math.hypot(worker.x-p.x,worker.y-p.y)
   if(cost<d){d=cost;best=p}
  }
  return best
 }
 return {init,snapshot,landscape,makeGrid,path,move,walk,home,mill,TX,TZ,wet,stopAt,change,sale,goal,adjust,rank,fee,campFee,gate,cut,region,clearCount,open,findClosest}
})()

