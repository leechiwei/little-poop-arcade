// The eight-course trip reuses the existing city and star IDs. The side
// orders can be collected as the hole grows, in any order. No countdowns.
const Snacks=(()=>{
 const A=Arcade,V=CityView
 // Street food, tier, servings and number of returning ice-cream trucks.
 const menu=[
  ['王冠布丁',0,0,0],['櫻花沙拉',3,18,1],['火箭冷飲',6,9,2],['沙漠車輪餅',4,69,2],
  ['海鹽千層',7,10,3],['雲端大餐',5,26,3],['水晶脆片',6,15,4],['摩天蛋糕',8,12,5]
 ]
 const nouns=['硬幣','路障','街燈','樹木','汽車','貨車','商店','公寓','高樓']
 function models(){
  if(V.models.has('iceTruck'))return
  V.build('iceTruck',({block,wheel,ball,tube,face})=>{
   for(let d of [-1,1])for(let z of [-.83,.83]){
    wheel(.654*d,.263,z,.277,.182,'#273756')
    wheel(.76*d,.263,z,.121,.037,'#ffe2cb')
   }
   block(0,.221,0,1.38,.606,2.473,'#ff922b')
   block(0,.826,0,1.379,.136,2.47,'#fff9d8')
   block(0,.954,-.38,1.343,.717,1.692,'#ff4f85')
   block(0,.954,.812,1.336,.463,.728,'#69d5e5',1.23,.584)
   block(0,1.417,.742,1.33,.139,.782,'#fff4d0')
   block(0,1.663,-.38,1.51,.147,1.741,'#ffbf32')
   for(let d of [-1,1]){
    block(d*.681,1.037,-.38,.086,.455,1.396,'#32416b')
    block(d*.417,.53,1.263,.235,.2,.06,'#ffffff')
    for(let j=0;j<6;j++)block(d*.763,1.427,-1.067+j*.276,.353,.212,.27,j%2?'#ff507d':'#fff5cf')
   }
   tube(0,1.782,-.34,.083,.677,'#f99b28',7,.306)
   ball(0,2.453,-.34,.417,.403,.411,'#ffe5ac',8,6)
   ball(0,2.913,-.34,.306,.322,.308,'#ff6797',8,5)
   ball(0,3.244,-.34,.123,.127,.121,'#e92460',6,4)
  })
 }
 function init(a){
  models()
  let [name,tier,want,trucks]=menu[(a.n-1)%8]
  if(a.n>8||a.goal.eaten){want=0;trucks=0}
  a.order={name,tier,want,trucks,count:0}
  a.order.count=a.objects.reduce((sum,q)=>sum+Number(q.eaten&&q.tier===tier&&!q.seal),0)
  a.guiding=false
  for(let i=0;i<a.emblems.length;i++){
   if(!trucks)break
   const o=a.emblems[i]
   o.type='iceTruck';o.size=1.24;o.tier=4
   const x=o.x,z=o.z
   const sx=x>=0?-14:14,sz=z>=0?-14:14
   let route=[[x,z],[x+sx,z],[x+sx,z+sz],[x,z+sz]]
   if(i%2)route=[route[0],route[3],route[2],route[1]]
   o.trip={route,next:1,speed:1.41+i*.224+a.n*.094}
  }
 }
 function complete(a){
  let b=a.order
  return a.found>=b.trucks&&b.count>=b.want
 }
 function eligible(a,o){
  return o.tier<=a.size&&(o!==a.goal||complete(a))
 }
 function advance(a,dt,attract){
  if(a.sweep)return
  for(let o of a.emblems){
   let trip=o.trip
   if(o.eaten||o.fall||!trip)continue
   if(o.tier<=a.size&&Math.hypot(o.x-a.px,o.z-a.pz)<attract)continue
   let [x,z]=trip.route[trip.next],dx=x-o.x,dz=z-o.z
   let distance=Math.hypot(dx,dz),step=dt*trip.speed
   if(distance<=step){
    o.x=x;o.z=z;trip.next=(trip.next+1)%trip.route.length
   }else{
    o.x+=dx*step/distance;o.z+=dz*step/distance
    o.turn=Math.atan2(dx,dz)
   }
  }
 }
 function eat(a,o){
  let b=a.order
  if(o.tier===b.tier&&!o.seal)b.count++
  if(a.sweep||a.done||!b.trucks)return
  if(o.seal){
   A.message(a,'抓到冰淇淋車！ ★ +1',1.24)
   a.flash=.58
  }
  if(o.seal&&a.found===b.trucks||o.tier===b.tier&&!o.seal&&b.count===b.want){
   if(complete(a)){
    A.message(a,b.name+' 上桌！　超重力充滿',2.1)
    a.cool=0;a.flash=.51;Impact.sound('coin')
   }else if(!o.seal)A.message(a,nouns[b.tier]+'收齊！再找冰淇淋車',1.5)
   a.target=null
  }
 }
 function wanted(a,o){
  let b=a.order
  return o.seal?a.found<b.trucks:o.tier===b.tier&&b.count<b.want
 }
 function find(a){
  let near=null,best=Infinity
  for(let o of a.objects){
   if(o.eaten||o.fall||!wanted(a,o)||o.tier>a.size)continue
   let d=((o.x-a.px)**2+(o.z-a.pz)**2)*(o.seal?.614:1)
   if(d<best){best=d;near=o}
  }
  return near
 }
 function task(a){
  const b=a.order
  return (b.trucks&&!complete(a)?'先收集'+nouns[b.tier]+' ×'+b.want+'、冰淇淋車 ×'+b.trucks+'，再':'')+'吞下'+a.landmark+'，完成第 '+a.n+' 座城'
 }
 function controls(a){
  let b=a.order
  if(a.sweep||a.done||!b.trucks||complete(a))return 0
  let small=H<337
  for(let o of a.emblems){
   if(o.eaten||o.fall||a.namedTruck===o)continue
   const [x,y]=V.project(a,o.x,o.z,3.8+.273*Math.sin(a.clock*3))
   if(x<10||x>W-10||y<a.hud+37||y>a.bottom-47)continue
   disk(x,y,10,'#4c2045cc')
   A.text('★',x,y,16,'#ffe268')
  }
  let y=a.bottom-(small?16:21),w=Math.min(W-18,310),x=(W-w)*.5
  const p=b.count>=b.want,q=a.found>=b.trucks
  rounded(x,y-15,w,30,'#172146ef',14)
  let color=a.guiding?'#72ffd1':'#ffe290'
  A.text(a.guiding?'導航中':'找食材 ›',x+w*.132,y,Math.min(12,w*.046),color)
  A.text(nouns[b.tier]+' '+Math.min(b.count,b.want)+'/'+b.want,x+w*.415,y,Math.min(13,w*.048),p?'#82ffba':'white')
  A.text('★ 冰淇淋車 '+Math.min(a.found,b.trucks)+'/'+b.trucks,x+w*.767,y,Math.min(13,w*.044),q?'#82ffba':'#ffda62')
  zone(x,y-20,w,39,()=>{
   a.guiding=!a.guiding;a.target=null;tone(a.guiding?662:363)
   if(a.guiding){
    let o=find(a)
    A.message(a,o?'跟著箭頭找食材':'先把黑洞養大，再追餐車',1.15)
   }else A.message(a,'自由探索',.8)
  })
  return small?31:37
 }
 function tip(a,target){
  return target===a.goal?a.landmark:target.seal&&target.trip?'★ 冰淇淋車':nouns[target.tier]
 }
 return {init,advance,eat,eligible,complete,find,wanted,task,controls,tip}
})()

