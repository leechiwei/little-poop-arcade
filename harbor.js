// The island story advances through things the player actually builds or delivers.
const Harbor=(()=>{
 const V=CityView,A=Arcade,D=Frontier
 const chapters=[
  ['斷掉的棧橋','暴風雨沖走了渡船！小橘還困在燈塔。','先賣木頭，換回修船的工具。用旋風斬能一次砍好幾棵。'],
  ['搶修碼頭','船匠說木頭會浮，但貓可不會划船。','找個幫手，讓工廠鋸出船板。'],
  ['紅楓船骨','舊龍骨裂開了，要用紅楓巨木替換。','去紅楓島砍一棵巨樹，蓋分站轉運。'],
  ['四個爪印','電台傳來四聲喵。小橘身邊還有誰？','到紫晶島裝船艙，準備救援物資。'],
  ['燈塔的鑰匙','望遠鏡裡，小橘把三隻小貓護在懷裡。','打開四座島的寶箱，拼回燈塔的鑰匙。'],
  ['出海救貓','船修好了！去把四隻貓全部接回家。','點「出海救貓」，滑動渡船靠近貓咪。'],
  ['一個都沒少','去接一隻，回來四隻。碼頭多了家貓食堂。','主線已完成，還能自由經營、探索外島。']
 ]
 function count(a,k,prop){return D.region(a,k)[prop].filter(Boolean).length}
 const visit=(a,k)=>{if(k>=a.lands){woodMenu('map');return}if(a.area!==k)D.change(a,k)}
 function task(a){
  let n=a.port,goal=(title,l,r,act)=>({title,l:Math.min(l,r),r,act,text:title+' '+Math.min(l,r)+'/'+r})
  const hire=()=>woodMenu('camp'),work=()=>woodMenu('factory'),next=()=>woodMenu('map')
  const loc=(k,field,rad)=>()=>{
   visit(a,k)
   if(a.area!==k)return
   let items=field==='bosses'?a.bosses.filter(p=>p.hp):field==='treasure'?a.treasure.filter(p=>!a.reg.chests[p.i]):a.outposts.filter(p=>!a.reg.stands[p.i])
   items.sort((b,c)=>Math.hypot(b.x-a.px,b.y-a.py)-Math.hypot(c.x-a.px,c.y-a.py))
   if(items[0])D.walk(a,items[0],rad)
  }
  if(n===0&&a.hauled<20)return goal('賣出木材',a.hauled,20,()=>{if(a.logs)return walkToMarket();let trees=a.trees.filter(t=>t.hp&&t.giant==null);let near=trees.sort((u,v)=>Math.hypot(u.x-a.px,u.y-a.py)-Math.hypot(v.x-a.px,v.y-a.py))[0];if(near)D.walk(a,near,.94)})
  if(n===1){
   if(!a.crew.length)return goal('雇用伐木工',0,1,hire)
   if(!a.mill)return goal('建造加工廠',0,1,work)
   if(a.crafts<40)return goal('加工船板',a.crafts,40,()=>{if(a.logs&&!a.boards)walkToMill();else work()})
  }
  if(n===2){
   if(a.lands<2)return goal('開通紅楓島',a.lands,2,next)
   if(!D.clearCount(a,1))return goal('紅楓島巨樹',0,1,loc(1,'bosses',1.14))
   if(!count(a,1,'stands'))return goal('紅楓島建分站',0,1,loc(1,'outposts',.46))
  }
  if(n===3){
   if(a.lands<3)return goal('開通紫晶島',a.lands,3,next)
   if(a.mill<3)return goal('工廠等級',a.mill,3,work)
   if(a.boxesMade<60)return goal(a.recipe===2?'製造補給木箱':'切換生產木箱',a.boxesMade,60,work)
   if(!D.clearCount(a,2))return goal('紫晶島巨樹',0,1,loc(2,'bosses',1.14))
  }
  if(n===4){
   if(a.lands<4)return goal('開通白樺灣',a.lands,4,next)
   if(!count(a,3,'stands'))return goal('白樺灣建分站',0,1,loc(3,'outposts',.46))
   const locks=[0,1,2,3].filter(k=>!count(a,k,'chests'))
   if(locks.length){
    const k=locks.includes(a.area)?a.area:locks[0]
    return goal(islands[k].name+'尋寶箱',4-locks.length,4,loc(k,'treasure',.46))
   }
   if(!D.clearCount(a,3))return goal('白樺灣巨樹',0,1,loc(3,'bosses',1.14))
   if(a.crafts<300)return goal('累計加工',a.crafts,300,work)
  }
  if(n===5)return {title:'出海救貓',text:'出海救貓',l:1,r:1,act:()=>launch(a)}
  if(n>=6)return {title:'貓咪已回家',text:'已救回 4 隻貓',l:1,r:1,act:()=>woodMenu('voyage')}
  return null
 }
 function updatePort(a){
  let q,changed=false
  while(!(q=task(a))&&a.port<5){a.port++;changed=true}
  if(changed){
   a.portFlash=1
   Impact.sound('coin');Impact.spray(a,2.8,-2.3,.81,20,['#ffd43d','#fffcef','#ffc153'])
   saveIdle()
  }
  a.mission=q
 }
 function display(a,top,short){
  const q=a.mission
  if(!q)return
  let width=Math.min(187,W*.59),cx=short?W/2:width/2+38,yy=short?top+17:35
  if(short&&a.rush>0)return
  if(!short&&W>390)cx=38+width*.5
  let size=Math.min(short?11.3:11.6,(width-12)/(q.text.length+.5))
  if(short)A.pill(q.text,cx,yy,size,'#ffea88','#1e225eda')
  else{
   A.text(q.text+' ›',40,yy,size,'#ffec9e','left')
   let start=Math.min(W-55,47+Math.ceil(c.measureText(q.text+' ›').width)),bar=W-start-12
   rounded(start,32,bar,6,'#44516d',4)
   if(q.l>0)rounded(start,32,Math.max(4,bar*q.l/q.r),6,'#70f6bd',4)
  }
  zone(short?cx-width/2:38,short?yy-16:22,short?width:W-38,short?32:26,()=>woodMenu('voyage'))
 }
 function pane(a,ui){
  const {title,info,offer,small,dlg}=ui
  const [name,speech,hint]=chapters[a.port]
  info('救援渡船　·　'+name,speech)
  small(hint)
  const q=task(a)||a.mission
  const go=()=>{dlg.close();q.act()}
  if(a.port<6){
   offer(q.text,a.port===0?'點此走到樹邊，背滿再點「去賣貨」':a.port===5?'登船出發，工人會照常工作':'點我前往目標或打開對應升級',a.port===5?'開船':'前往',go,'ready')
  }else offer('再開一次救援船','重玩海上救援，不會重設林場。','出發',()=>{dlg.close();launch(a)},'ready')
  title('造船進度')
  let names=['修好棧橋','鋪船底','裝龍骨','裝補給箱','點亮燈塔','接貓回家']
  const needs=['賣出 20 根原木','雇人、蓋廠，累計加工 40 件','紅楓島巨樹和分站各 1','紫晶島巨樹、工廠 Lv.3，做 60 個木箱','白樺灣砍巨樹、建分站，四島各找 1 個寶箱，累計加工 300 件','開船把四隻貓接回來']
  names.forEach((text,i)=>small((i<a.port?'✓ ':i===a.port?'▶ ':'○ ')+text+'　'+needs[i]))
  small('累計加工 '+A.fmt(a.crafts)+' 件，含 '+A.fmt(a.boxesMade)+' 個木箱。木料都可照常出售。')
 }


 function assets(){
  if(V.models.has('pier'))return
  V.build('pier',({flat,block,tube})=>{
   flat(0,0,0,2.68,1.68,'#87502c')
   for(let i=-4;i<=4;i++)block(i*.295,.017,0,.277,.12,1.66,i%2?'#efa858':'#dc8739')
   for(let dx of [-1,1])for(let dz of [-1,1])tube(dx*1.24,.05,dz*.708,.11,.38,'#723e2e',7,.111,'#efb376')
  })
  V.build('slip',({block})=>{
   for(let dx of [-1,1])block(dx*.67,.12,0,.24,.37,1.213,'#693e29')
   block(0,.223,.26,2.03,.13,.19,'#ffb05d')
   block(.13,.39,-.14,1.82,.11,.17,'#f9bd68')
  })
  V.build('rescueHull',({block,face})=>{
   block(.05,0,0,1.65,.36,.64,'#b43830',2.07,.956,'#e69045')
   block(.05,.36,0,2.08,.084,.95,'#fff8dd',2.136,.993)
   block(.07,.444,0,1.95,.055,.855,'#a25129')
   for(let i=-3;i<=3;i++)block(.07+i*.264,.5,0,.25,.045,.84,'#ffbe67')
   for(let d of [-1,1]){
    face('#ec4732',.93,[.87,0,d*.31],[1.086,.36,d*.49],[1.43,.413,0],[1.024,.08,0])
    face('#ffad48',1,[1.086,.36,d*.49],[1.43,.413,0],[1.086,.48,0])
   }
  })
  V.build('rescueBooth',({block,tube})=>{
   block(-.34,.534,0,.734,.56,.803,'#fff1c5',.582,.633)
   for(let d of [-1,1])block(-.34,.764,d*.38,.474,.212,.059,'#197999')
   block(.009,.769,0,.049,.221,.513,'#243d67')
   block(-.34,1.058,0,.88,.13,.936,'#f03833')
   tube(-.511,1.17,0,.122,.32,'#364968',7)
   tube(-.511,1.47,0,.153,.067,'#ffbb32',8)
  })
  V.build('rescueCargo',({block,tube})=>{
   for(let z of [-.255,.255]){
    block(.519,.534,z,.395,.406,.351,'#d77227')
    block(.517,.534,z,.14,.421,.362,'#ffda60')
   }
   tube(.184,.528,.09,.035,1.078,'#fff6c0',7)
   block(.323,1.386,.098,.316,.182,.066,'#ff3438')
   block(.332,1.427,.139,.102,.101,.035,'#fff')
  })
  for(let k=0;k<4;k++)V.build('harborCat'+k,({tube,block,ball})=>{
   let fur=['#ff922c','#faf2e5','#685375','#ffa541'][k]
   block(0,.026,0,.43,.421,.372,fur,.386,.342)
   block(0,.083,.18,.269,.329,.038,'#fff0c7')
   block(0,.411,0,.557,.427,.532,fur,.512,.48)
   block(0,.46,.27,.317,.163,.051,'#fff4d3')
   block(0,.57,.301,.066,.062,.029,'#e45762')
   for(let d of [-1,1]){
    block(d*.188,.822,0,.161,.17,.221,fur,.036,.122)
    block(d*.139,.647,.26,.067,.081,.031,'#33213d')
    block(d*.135,.022,.173,.12,.096,.106,'#fff')
   }
   block(-.266,.172,-.029,.095,.319,.106,fur)
   block(-.266,.47,-.029,.116,.16,.106,'#fff')
  })
  V.build('tidalFoam',({disk})=>disk(0,0,0,.12,'#eeffff',7))
 }
 function boat(add,x,z,y,turn,scale,phase,rescued){
  add('rescueHull',x,z,y,scale,turn,1.06*scale)
  if(phase>=3)add('rescueBooth',x,z,y,scale,turn)
  if(phase>=4)add('rescueCargo',x,z,y,scale,turn)
  for(let i=0;i<4;i++)if(rescued&(1<<i)){
   let u=([-.599,-.118,.67,.85][i])*scale,v=([-.154,.162,-.211,.184][i])*scale
   add('harborCat'+i,x+u*Math.cos(turn)-v*Math.sin(turn),z+u*Math.sin(turn)+v*Math.cos(turn),y+(i<2?1.189:.956)*scale,.478*scale,-.266)
  }
 }
 function dock(a,v,add){
  assets()
  const x=2.86,z=-2.93
  if(Math.abs(a.px-x)>11||Math.abs(a.py-z)>13)return
  const t=a.port
  add('pier',x,z,.07,1,0,1.49)
  if(t<2)add('slip',x,z,.15)
  if(t>=2)boat(add,x,z,.251,-.11,.93,t,0)
  if(t>=6)for(let i=0;i<4;i++)add('harborCat'+i,x-1.246+i*.806,z+1.164,.073+.067*Math.sin(a.clock*3+i),i?.553:.804,-.265,.314)
  const [u,b]=V.project(v,x,z,.791)
  a.touchables.push({u,v:b,w:v.zoom*1.28,h:v.zoom*1.33,pier:true})
 }
 function sign(a,place){
  place(2.86,-2.93,a.port>2?2.196:1.46,a.port===6?'貓咪碼頭':a.port===5?'出海救貓':'修船 '+a.port+'/5','#235c85ed',()=>woodMenu('voyage'))
 }


 const cats=[[-4.66,1.23],[5.26,-6.48],[-5.32,-8.32],[8.41,4.66]]
 const harbor=[0,9.04],rocks=[[-1,-2],[-8,1.76],[-4.3,6.86],[3.55,3.84],[9.44,-3.28],[.47,-9.99],[.01,-12.29]]
 function seaModels(){
  assets()
  if(V.models.has('rescueOcean'))return
  V.build('rescueOcean',({flat,disk})=>{
   const rng=A.random(152)
   flat(0,0,0,76,76,'#159aba')
   for(let i=0;i<220;i++){
    let x=rng()*38-19,z=rng()*36-18
    if(i%7===0)disk(x,.004,z,rng()*1.48+.411,'#1994b9',8)
    flat(x,.01,z,.25+rng()*1.4,rng()*.068+.029,i%6?'#4bbed3':'#9be8e8')
   }
   for(let [x,z] of rocks)disk(x,.016,z,1.167,'#5ce2df',11)
   for(let i=0;i<3;i++)disk(0,.017+i*.004,17-i*.34,7.17-i*.44,['#7ef1e4','#ffde83','#89d053'][i],21)
   for(let j=0;j<10;j++)flat(0,.038,10.11+j*.291,2.267,.274,j%2?'#b46c35':'#e99a54')
  })
  V.build('rescueBeacon',({tube,block})=>{
   tube(0,0,0,1.17,.617,'#8c7474',11,.966)
   for(let i=0;i<5;i++)tube(0,.611+i*.667,0,.79-.057*i,.669,i%2?'#e93432':'#fff6df',10,.733-.057*i)
   tube(0,3.91,0,.673,.224,'#345570',10)
   tube(0,4.13,0,.437,.652,'#ffed53',10)
   tube(0,4.774,0,.672,.676,'#ff473b',10,.067)
   block(0,.62,.723,.37,.611,.166,'#364962')
  })
  V.build('rescueRock',({tube})=>{
   tube(0,0,0,.927,.51,'#607492',8,.639)
   tube(.214,.441,.002,.434,.361,'#899caf',7,.316)
  })
  V.build('floatRing',({rim,flat})=>{
   rim(0,0,0,.609,.221,'#ff652f',14)
   for(let i of [-1,1]){
    flat(i*.483,.004,0,.222,.131,'#fff')
    flat(0,.005,i*.483,.131,.222,'#fff')
   }
  })
 }
 function launch(a){
  stopWalk();seaModels()
  a.boat={x:0,z:8.49,theta:-1.64,found:a.port>=6?0:a.portCrew||0,clock:0,mouse:null,goal:null,tip:0}
  update()
 }
 function leave(a){
  stopWalk();a.boat=null;saveIdle();update()
 }
 function down(a,e,x,y){
  const b=a.boat
  if(A.checkZone(x,y)||!b?.view)return
  b.mouse={x,y,dx:0,dy:0,id:e.pointerId}
  const [u,v]=V.pointer(b.view,x-W/2,y-b.view.center)
  b.goal=[A.clamp(b.x+u,-12,12),A.clamp(b.z+v,-11.28,10.33)]
 }
 function move(a,e){
  const b=a.boat,p=b?.mouse
  if(!p||p.id!==e.pointerId)return
  let [x,y]=A.point(e)
  p.dx=x-p.x;p.dy=y-p.y
  if(Math.hypot(p.dx,p.dy)>5){p.drag=true;b.goal=null}
 }
 function up(a){if(a.boat)a.boat.mouse=null}
 function frame(a,dt){
  const b=a.boat
  a.clock+=dt;b.clock+=dt;b.tip-=dt
  if(dt){regenWoods(a,dt);crewTick(dt);flushWoods(dt)}
  let u=0,v=0
  if(b.mouse?.drag&&b.view)[u,v]=V.pointer(b.view,b.mouse.dx,b.mouse.dy)
  else if(b.goal){u=b.goal[0]-b.x;v=b.goal[1]-b.z;if(Math.hypot(u,v)<.13)b.goal=null}
  let dist=Math.hypot(u,v),speed=dt*3.67
  if(dist>.001){
   let diff=Math.atan2(v,u)-b.theta
   b.theta+=Math.atan2(Math.sin(diff),Math.cos(diff))*Math.min(1,dt*12)
   let p=Math.min(dist,speed)
   b.x=A.clamp(b.x+u*p/dist,-12,12)
   b.z=A.clamp(b.z+v*p/dist,-11.28,10.33)
   for(let [x,z] of rocks){
    let d=Math.hypot(b.x-x,b.z-z)
    if(d<1.36&&d>.01){b.x=x+(b.x-x)*1.36/d;b.z=z+(b.z-z)*1.36/d}
   }
  }
  let near=null,best=1e6,n=0
  for(let j=0;j<cats.length;j++){
   let [x,z]=cats[j],d=Math.hypot(b.x-x,b.z-z)
   if(!(b.found&(1<<j))&&d<1.58){
    b.found|=1<<j;b.tip=1.2
    if(a.port<6)a.portCrew=b.found
    saveIdle();Impact.sound('coin');tone(442+j*117,.146)
   }
   if(b.found&(1<<j))n++
   else if(d<best){best=d;near=cats[j]}
  }
  if(!near){
   near=harbor
   if(Math.hypot(b.x-harbor[0],b.z-harbor[1])<1.57){
    a.port=6;a.portCrew=15;a.mission=task(a)
    leave(a);D.change(a,0);Impact.sound('coin')
    notice('全員登岸！四隻貓都回家了');a.until=t+3.2;return
   }
  }
  const view=b.view={clock:b.clock,camX:b.x,camZ:b.z,zoom:Math.min(W/10.28,(H-31)/7.62,78),center:H*.528,half:29,px:b.x,pz:b.z,focus:1.3}
  const {add,finish}=V.stage(view,'rescueOcean',[.098,.603,.75])
  add('rescueBeacon',.01,-12.29,.071,1,0,1.41)
  add('pier',0,10.64,.072,1.239)
  for(let [x,z] of rocks)add('rescueRock',x,z,.041,1.031,.19,.911)
  for(let i=0;i<4;i++)if(!(b.found&(1<<i))){
   let [x,z]=cats[i],h=.128+.077*Math.sin(b.clock*3+i)
   add('floatRing',x,z,h)
   add('harborCat'+i,x,z,h+.028,.885,-.182,.577)
  }
  boat(add,b.x,b.z,.134+.056*Math.sin(b.clock*4.5),b.theta,1.014,5,b.found)
  if(dist>0)for(let j=0;j<13;j++){
   let f=(b.clock*1.17+j*.171)%1,m=-.197-f*1.94,k=(j%2?.43:-.43)*(1+f*1.159)
   add('tidalFoam',b.x+m*Math.cos(b.theta)-k*Math.sin(b.theta),b.z+m*Math.sin(b.theta)+k*Math.cos(b.theta),.064,1.19-f)
  }
  finish()
  const [tx,ty]=V.project(view,...near)
  let theta=Math.atan2(ty-view.center,tx-W/2),wide=Math.min(W,H)*.314
  let ready=tx>33&&tx<W-33&&ty>82&&ty<H-55
  const guide=n===4?'回碼頭':'救我！'
  if(ready)A.pill(guide,tx,ty-42+Math.sin(a.clock*4)*3,13,'#fff7a8')
  else{
   let x=W/2+wide*Math.cos(theta),y=view.center+wide*Math.sin(theta)
   c.save();c.translate(x,y);c.rotate(theta);disk(0,0,16,'#1b3467ce')
   c.beginPath();c.moveTo(11,0);c.lineTo(-7,-8);c.lineTo(-3,0);c.lineTo(-7,8);c.closePath();c.fillStyle='#ffed62';c.fill();c.restore()
  }
  rounded(0,0,W,38,'#0d2351d6',10)
  A.text('登船 '+n+' / 4',45,18,15,'#fff0a1','left')
  A.pill('返回林場',W-48,18,13,'#fff','#264d74')
  zone(W-96,0,96,40,()=>leave(a))
  A.pill(n===4?'四隻都上船了！回碼頭':b.tip>0?'接到你了！':'跟著箭頭滑動，靠近泳圈救貓',W/2,H-31,14,'#fffadd')
  A.joystick(b.mouse)
 }
 return {chapters,updatePort,display,pane,sign,dock,launch,leave,down,move,up,frame,task}
})()

