// Region ground meshes and map props, generated once per visit.
const WoodMap=(()=>{
 const A=Arcade,V=CityView,D=Frontier,pi=Math.PI
 let last
 function terrain(a){
  const key=a.mapKey
  if(V.models.has(key))return key
  if(last&&last!==key)V.forget(last)
  last=key
  V.build(key,({disk,flat,block,face})=>{
   const seed=A.random(7140+a.sea*2817+a.area*19),biome=islands[a.area]
   for(let i=0;i<394;i++){
    let x=seed()*55-27.5,y=seed()*50-25
    if(Math.abs(x)<D.TX+1&&Math.abs(y)<D.TZ+1)continue
    flat(x,-.51,y,.21+seed()*1.22,.053+.067*seed(),i%4?'#55e3e1':'#b4f9ea')
   }
   const bx=D.TX+.38,by=D.TZ+.4
   for(let [extra,alt,shade] of [[1.1,-.356,'#4cdada'],[.85,-.25,'#c6fff0'],[.595,-.144,'#ffe1a3'],[.18,-.061,biome.shade],[0,.006,biome.grass]]){
    let arr=[]
    for(let [dx,dz,start] of [[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]]){
     for(let i=0;i<=5;i++){
      let phi=(start+i*.2)*pi/2,r=1.095+extra
      arr.push([dx*(bx-1.095)+r*Math.cos(phi),alt,dz*(by-1.095)+r*Math.sin(phi)])
     }
    }
    face(shade,1,...arr)
   }
   let patches=['#83d94b','#dfb353','#68cfaa','#aad66a','#b8dce9','#eba35a','#86cda3','#72a4ba','#83ba8b']
   for(let i=0;i<827;i++){
    let x=(seed()-.5)*D.TX*1.98,y=(seed()-.5)*D.TZ*1.98
    let light=biome.type===1?'#ffe48a':biome.type===0?'#bcfa9d':'#96e3bc'
    if(i%7===0)disk(x,.009,y,.28+seed()*.67,patches[a.area],8)
    else{
     flat(x,.011,y,seed()*.186+.048,.05,i%3?patches[a.area]:light)
     if(i%3===0)flat(x+.06,.012,y+.063,.088,.044,light)
    }
    if(i%9===0){
     for(let k=-1;k<=1;k++)face(k===0?biome.shade:light,1,[x+k*.08-.05,.013,y],[x+k*.08+.046,.013,y],[x+k*.118,.174+seed()*.054,y-.032])
    }
    if(i%23===0){disk(x,.018,y,.106,biome.type===1?'#ff9761':'#fef8f0',7);disk(x,.021,y,.036,'#ffc63a',5)}
   }
   const road=a.area===4?'#f3f3ee':'#ecbe78'
   flat(0,.016,0,2*D.TX+1.04,1.151,road)
   flat(0,.017,-1.2,1.71,2.51,road)
   disk(0,.018,0,.873,road,12)
   for(let i=0;i<82;i++)flat((seed()*2-1)*D.TX,.02,seed()-.5,.059+seed()*.149,.065,'#d5aa6a')
   for(let o of a.outposts){
    flat(o.x,.017,o.y*.5,1.086,Math.abs(o.y),road)
    disk(o.x,.018,0,.569,road,9)
    disk(o.x,.022,o.y,1.51,road,10)
    for(let i=0;i<29;i++)flat(o.x+seed()-.5,.025,seed()*o.y,.226,.074,'#dba361')
   }
   for(let o of a.ponds){
    for(let [i,m,shade] of [[0,1.116,biome.shade],[1,1.046,'#ffe3a2'],[2,1,'#8ff9e5'],[3,.907,'#27b9cb']]){
     face(shade,1,...Array.from({length:21},(_,j)=>[o.x+m*o.rx*Math.cos(j*pi*2/21),.026+i*.002,o.y+m*o.ry*Math.sin(j*pi*2/21)]))
    }
    for(let j=0;j<21;j++){
     let x=(seed()-.5)*o.rx*1.23,y=(seed()-.5)*o.ry*1.09
     flat(o.x+x,.036,o.y+y,.334,.046,j%2?'#6aeafa':'#9ef2ef')
    }
   }
   flat(0,.026,-1.44,2.41,1.51,'#ffe47b')
   flat(0,.029,-1.44,2.27,1.37,'#31904b')
   flat(0,.031,-1.44,2.19,1.22,'#58c661')
   for(let j=-1;j<=1;j++){
    let x=j*.62
    flat(x,.033,-1.27,.17,.49,'#fff5ce')
    face('#fff5ce',1,[x-.254,.034,-1.47],[x+.254,.034,-1.47],[x,.034,-1.76])
   }
   for(let d of [-1,1])for(let i=0;i<26;i++){
    let x=d*(D.TX-1.07+i*.244)
    flat(x,.029,0,.247,1.99,'#884427')
    flat(x,.033,0,.215,1.926,i%2?'#ffb864':'#d98b44')
    flat(x-.081,.036,0,.022,1.831,'#ffc580')
    for(let u of [-1,1])flat(x,.039,u*.75,.051,.043,'#8f492c')
   }
  })
  return key
 }


 function structures(){
  if(V.models.has('lumberTruck'))return
  V.build('lumberTruck',({block,wheel,tube,flat})=>{
   block(0,.145,0,.89,.257,1.64,'#324359')
   block(0,.301,.457,.916,.38,.792,'#f45b25')
   block(0,.61,.41,.872,.341,.627,'#265378',.82,.572)
   block(0,.914,.412,.966,.105,.76,'#ffc022',.921,.686)
   block(0,.473,.873,.847,.164,.094,'#ffd83c')
   block(0,.39,-.413,.946,.112,.947,'#ffa629')
   for(let i of [-1,1]){
    block(i*.404,.5,-.386,.12,.313,.974,'#dc6126')
    block(i*.319,.475,.927,.148,.109,.077,'#fff5c3')
    for(let d of [-1,1]){
     block(i*.371,.57,.412+d*.279,.09,.369,.085,'#ff9221')
     wheel(.441*i,.219,d*.542,.219,.135,'#322c44');wheel(.46*i,.219,d*.542,.119,.123,'#ccd7eb')
    }
   }
  })
  V.build('supplyChest',({block,flat})=>{
   block(0,.037,0,1.064,.628,.804,'#935034')
   block(0,.65,0,1.09,.314,.831,'#ce652f',1.024,.497)
   for(let x of [-.358,.358]){
    block(x,.081,0,.123,.573,.843,'#ffcb33')
    block(x,.649,0,.123,.33,.846,'#ffc629',.113,.522)
   }
   block(0,.498,.011,1.119,.129,.862,'#ffab32')
   block(0,.378,.463,.259,.328,.062,'#ffdd54')
   block(0,.466,.504,.074,.127,.043,'#5d3824')
  })
  V.build('outpost',({block,face,tube})=>{
   block(0,.011,0,1.926,.196,1.4,'#824638')
   for(let d of [-1,1]){
    block(d*.768,.182,0,.202,1.39,1.313,'#ae603b')
    block(d*.749,.36,.678,.211,1.23,.188,'#b97736')
   }
   block(0,.19,-.518,1.623,1.406,.157,'#703f3f')
   block(0,.197,.163,1.29,.102,.807,'#ac7239')
   block(0,1.482,0,2.236,.63,1.722,'#2a9c91',2.172,.115)
   block(0,2.082,0,2.272,.116,.18,'#a5efb6')
   block(.724,1.96,0,.076,.974,.076,'#834419')
   block(.954,2.61,0,.476,.285,.047,'#ffcc42')
  })
  V.build('sitePlan',({block,flat})=>{
   flat(0,0,0,2.012,1.314,'#e2ab5f')
   for(let i of [-1,1])for(let d of [-1,1]){
    block(.902*i,0,.61*d,.122,.71,.119,'#8a4f28')
    block(.902*i,.49,.61*d,.132,.116,.128,'#ffeb4b')
   }
   block(0,.049,0,.493,.18,.997,'#fff9be')
   block(0,.051,0,1.11,.18,.38,'#fff9be')
  })
  V.build('cargo',({block})=>{
   block(0,.032,0,.769,.481,.54,'#e89742')
   for(let i of [-1,1])block(.226*i,.014,0,.083,.537,.578,'#ffc57a')
   block(0,.185,.29,.255,.137,.024,'#fff4c1')
  })
  V.build('chair',({block})=>{
   block(0,.12,0,.712,.165,.585,'#8e4a2b')
   block(0,.279,.071,.654,.141,.509,'#50b7aa')
   block(0,.157,-.223,.701,.552,.135,'#69d8b9')
   for(let i of [-1,1]){
    block(.3*i,0,0,.089,.363,.108,'#824028')
    block(.31*i,.323,.025,.103,.191,.554,'#b96935')
   }
  })
  V.build('treeGold',({rim,tube})=>{
   rim(0,0,0,.721,.053,'#fff78c',14)
   for(let i=0;i<5;i++)tube(.678*Math.cos(i*1.258),0,.678*Math.sin(i*1.258),.068,.238,'#ffdd34',5,.012)
  })
  V.build('heartGem',({tube})=>{
   tube(0,0,0,.024,.218,'#da153f',6,.169)
   tube(0,.218,0,.169,.152,'#ff606f',6,.061)
  })
 }
 function addWorld(a,v,add){
  structures()
  for(let dir of [-1,1]){
   if(dir<0&&a.area<1||dir>0&&a.area+1>=a.lands)add('woodGate',dir*(D.TX+.46),0,.061)
   for(let i=0;i<3;i++)add('woodBridge',dir*(D.TX+i*2.08),0,.056)
  }
  for(let spot of a.deco)if(Math.abs(a.px-spot.x)<10&&Math.abs(a.py-spot.y)<14){
   add(spot.i%3?'toadstool':'outcrop',spot.x,spot.y,.057,spot.i%2?1:.91,.414*spot.i,.28)
  }
  for(let p of a.outposts){
   const built=a.reg.stands[p.i]
   add(built?'outpost':'sitePlan',p.x,p.y-.74,.063,1,0,1.38)
   if(built)for(let j=0;j<3;j++)add('log',p.x,p.y-.42,.475+j*.236,.855)
   let [u,b]=V.project(v,p.x,p.y-.51,.855)
   a.touchables.push({u,v:b,w:1.132*v.zoom,h:1.121*v.zoom,post:p})
  }
  for(let p of a.treasure)if(!a.reg.chests[p.i]){
   add('supplyChest',p.x,p.y,.064,1,0,.884)
   add('heartGem',p.x,p.y,1.2+Math.sin(a.clock*3)*.128,1.16,a.clock)
   let [u,b]=V.project(v,p.x,p.y,.554)
   a.touchables.push({u,v:b,w:.86*v.zoom,h:1.033*v.zoom,chest:p})
  }
  const w=a.truck
  if(w){
   let turn=w.heading||0
   add('lumberTruck',w.x,w.y,.085+(w.speed?.035*Math.sin(a.clock*33):0),1,turn,1.061)
   for(let i=0;i<Math.min(6,w.logs);i++){
    let dist=.271+.235*(i%2)
    add(w.boards?'plank':'log',w.x+Math.sin(turn)*dist,w.y-Math.cos(turn)*dist,.704+Math.floor(i/2)*.218,.818,turn)
   }
  }
 }
 function signs(a,v,sign){
  for(let p of a.outposts){
   let built=a.reg.stands[p.i]
   sign(p.x,p.y-.62,built?2.887:1.21,built?p.name:'分站 '+A.fmt(D.campFee(a,p.i))+' 金','#694623e9',()=>D.walk(a,p,.4))
  }
  for(let p of a.treasure)if(!a.reg.chests[p.i])sign(p.x,p.y,1.932,'寶箱','#9c611c',()=>D.walk(a,p,.48))
  if(a.area>0)sign(1.09-D.TX,0,1.26,'西橋','#3b257c',()=>travel(a.area-1))
  sign(D.TX-1.09,0,1.26,a.area+1<a.lands?'東橋':'修橋開拓','#3b257c',()=>a.area+1<a.lands?travel(a.area+1):woodMenu('map'))
  if(a.truck?.order==='pickup')sign(a.truck.x,a.truck.y,1.496,'來收貨了','#18645a',()=>{})
 }
 function overlay(a,v,top,bottom){
  const short=H<345,h=short?31:37
  let u=W-44,y=top+h/2+5
  A.pill('▦ 地圖',u,y,13,'#fff','#23344df0',12)
  zone(W-88,top,88,h+10,()=>woodMenu('atlas'))
  let target=a.roadTo
  if(a.dest&&target){
   const [tx,ty]=V.project(v,target.x,target.y)
   const dir=Math.atan2(ty-v.center,tx-W/2)
   const r=Math.min(W*.27,(bottom-top)*.263)
   c.save();c.translate(W/2+r*Math.cos(dir),v.center+r*Math.sin(dir));c.rotate(dir)
   disk(0,0,13.7,'#122440dc')
   c.fillStyle='#fcf491';c.beginPath();c.moveTo(9,0);c.lineTo(-7,-8);c.lineTo(-4,0);c.lineTo(-7,8);c.closePath();c.fill();c.restore()
   let left=Math.round(Math.hypot(target.x-a.px,target.y-a.py))
   A.pill('前往'+(a.plan||'標記')+'　'+left+' m',78,y,12,'#fff79d')
  }else if(!short&&a.near?.giant!=null&&a.near.hp>0){
   A.pill(a.near.name+' '+a.near.hp+'/'+a.near.max,77,y,12,'#ffe99a','#802051e7')
  }else if(!short){
   const msg=a.felt===0?'找巨樹':'◆ '+fmt(a.hearts)+' 樹心'
   A.pill(msg,45,y,12,'#fcef84','#16372ddc',10)
   zone(0,top,87,h+8,()=>woodMenu(a.felt?'lab':'atlas'))
  }
  if(a.nearPost&&!a.reg.stands[a.nearPost.i]){
   let p=a.nearPost,amount=D.campFee(a,p.i),w=Math.min(W-18,221)
   let yy=bottom-56
   rounded(W/2-w*.5,yy-17,w,34,a.money>=amount?'#0d6253':'#413e5e',10)
   A.text('建造'+p.name+'  '+A.fmt(amount)+' 金',W/2,yy,14,'#fff79a')
   zone(W/2-w*.5,yy-19,w,39,()=>D.open(a,p.i))
  }
 }
 const fmt=A.fmt
 return {terrain,addWorld,signs,overlay}
})()

