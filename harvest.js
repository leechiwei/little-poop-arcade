// Tilted 3D field, with a floating joystick or tap-to-drive.
const Harvest=(()=>{
 const A=Arcade,V=CityView,F=Impact,pi=Math.PI
 const themes=[
  ['#99d853','#a5e05e','#1c9148','#3ebe32','#78ee4e'],
  ['#bcdc6b','#a3cf5e','#45812e','#94b72e','#f0ea54'],
  ['#80cd81','#75bf77','#126953','#429d64','#9bed5a'],
  ['#aad985','#b8ea88','#247d58','#62bd45','#fed9e8'],
  ['#c8ba51','#dace54','#d97914','#ffb616','#fff062']
 ]
 function assets(k){
  if(!V.models.has('meadow'+k)){
   let data=themes[k]
   V.build('meadow'+k,({flat,block,disk})=>{
    let rng=A.random(31253+k)
    flat(0,-.12,0,54,44,'#68b966')
    flat(0,-.06,0,21.94,18.06,'#ffe394')
    for(let v=0;v<16;v++)for(let u=0;u<20;u++){
     flat(u-9.5,.001,v-7.5,1.005,1.005,data[(u+v)%2])
     for(let n=0;n<2;n++)flat(u-9.73+.42*n,.004,v-7.84+rng()*.68,.05+rng()*.18,.029,n?'#f8ef9c':'#89bc52')
    }
    function fence(x,z,axis){
     block(x,-.04,z,.184,.909,.19,'#c78242',.151,.143,'#fff4dc')
     block(x+(axis?1:0),.262,z+(axis?0:1),axis?1.94:.097,.159,axis?.097:1.94,'#e9b369')
     block(x+(axis?1:0),.537,z+(axis?0:1),axis?1.94:.097,.154,axis?.097:1.94,'#ffe5b4')
    }
    for(let d of [-1,1]){
     for(let i=-10;i<10;i+=2)fence(i,8.273*d,true)
     for(let i=-8;i<8;i+=2)fence(d*10.32,i,false)
    }
    for(let j=0;j<84;j++){
     let x=rng()*32-16,z=rng()*32-16
     if(Math.abs(x)<11.3&&Math.abs(z)<9.3)continue
     disk(x,.007,z,.989+rng()*1.1,'#76ce53',8)
     if(j%3===0)for(let i=0;i<3;i++)disk(x+rng(),.011,z+rng(),.126,['#fff2cc','#fb9899','#ffd349'][i],6)
    }
   })
  }
  for(let type of [k,4]){
   if(V.models.has('hay'+type))continue
   let colors=themes[type]
   for(let size=0;size<2;size++)V.build((size?'lowHay':'hay')+type,({face,flat})=>{
    if(!size)flat(0,0,0,1.005,1.005,colors[2])
    for(let u=0;u<3;u++)for(let v=0;v<3;v++){
     let x=(u-1)*.321,z=(v-1)*.321,h=(size?.066:.407)+(size?.036:.31)*((u*5+v*3)%7)/6
     face(colors[3+(u+v)%2],.9+.13*((u+v*3)%7)/6,[x-.131,0,z-.08],[x+.137,0,z+.079],[x+.104,h,z+.029],[x+.02,h+.082,z-.029])
     face(colors[3],.85+.17*(u/2),[x-.038,0,z-.13],[x+.042,0,z+.135],[x+.088,h,z-.051])
    }
   })
  }
  if(V.models.has('tractor'))return
  for(let [key,paint] of [['tractor','#ff4d24'],['tractorBot','#2882fd']])V.build(key,({block,tube,wheel,ball})=>{
   for(let i of [-1,1])for(let j of [-1,1]){
    let r=j>0?.158:.203
    wheel(i*.316,.199,j*.296,r,.181,'#212e48')
    wheel(i*.325,.199,j*.296,r*.6,.187,'#ffa934')
   }
   block(0,.218,0,.633,.254,.964,paint,.546,.857)
   block(0,.465,.261,.534,.14,.402,paint)
   block(0,.352,.456,.57,.09,.044,'#ffe162')
   block(0,.584,.411,.44,.11,.09,'#572c42')
   for(let d of [-1,1]){
    block(.223*d,.426,.477,.117,.094,.066,'#fffde4')
    block(.281*d,.48,-.181,.21,.15,.62,paint)
   }
   if(key==='tractor'){
    block(0,.415,-.23,.419,.444,.282,'#194779')
    ball(0,.991,-.19,.242,.267,.249,'#ffb578',8,5)
    tube(0,1.063,-.186,.271,.186,'#ffb512',10,.236)
    tube(0,1.249,-.186,.237,.054,'#ffda21',10,.129)
    block(0,1.079,.013,.512,.056,.218,'#ffe638')
    for(let i of [-1,1]){
     block(.1*i,.941,.041,.051,.055,.05,'#253255')
     block(.221*i,.634,-.027,.121,.121,.318,'#ffb17c')
    }
   }else{
    block(0,.543,-.174,.514,.25,.354,'#d7f6ff',.353,.261)
    block(0,.624,.014,.418,.12,.066,'#302d51')
    for(let i of [-1,1])block(.097*i,.651,.043,.061,.042,.051,'#54eeff')
   }
  })
  V.build('sickle',({rim,block,tube})=>{
   rim(0,0,0,1,.031,'#fbffc5',22)
   block(0,.016,0,1.972,.036,.095,'#c3f7ee')
   block(0,.016,0,.092,.036,1.97,'#e5fff2')
   tube(0,0,0,.24,.094,'#405475',8)
  })
  V.build('hayBag',({block})=>{
   block(0,0,0,.619,.476,.486,'#df912a',.689,.542,'#ffd32a')
   for(let d of [-1,1])block(.166*d,0,0,.066,.493,.554,'#b06328')
  })
  V.build('bouquet',({ball,block})=>{
   block(0,0,0,.186,.406,.142,'#ea3074')
   for(let j=0;j<5;j++)ball(.222*Math.cos(j*1.26),.437,.213*Math.sin(j*1.26),.157,.154,.169,j%2?'#fffde8':'#fc5c99',6,3)
   ball(0,.541,0,.167,.168,.164,'#ffdc3c',7,4)
  })
  V.build('lostRing',({rim,block,ball,tube})=>{
   rim(0,0,0,.424,.114,'#ffda22',18)
   rim(0,.057,0,.424,.113,'#ffed91',18)
   tube(.347,.055,0,.048,.176,'#6be8ff',7,.196)
   tube(.347,.223,0,.195,.067,'#e1fdff',7,.101)
  })
 }
 function reset(a){
  const newField=!a.field
  a.field=true;a.stick=null;a.goal=null;a.x=0;a.y=0;a.facing=-.17;a.speed=0
  a.scene=null;a.tracks=[];a.notes=[];a.hay=0;a.wild=0;a.autoseek=null
  a.treasure=0;a.bots.length=0;a.lastPrize=0
  if(newField)a.tipDelay=4
  F.init(a)
 }
 function prize(b,reward){
  let x=b.i-9.5,z=b.k-7.5
  if(b.kind){
   F.spray(s,x,z,.42,b.kind==='keepsake'?18:6,['#ffef64','#ffdb2c','#deff8b'],.61)
   let msg=''
   if(b.kind==='keepsake'){
    s.treasure=1;s.pieces++;s.money+=32
    msg=['找到喜帖','撿回紅毯','找到捧花','找到戒指'][s.phase]
    F.ring(s,x,z,.47,1.42,'#fff6bb',.45,4);F.sound('coin')
   }else if(b.kind==='bloom'){
    s.wild=3.7;msg='刀盤放大';F.ring(s,x,z,.42,1.08,'#f0fff4',.32,3)
   }else if(b.kind==='bag'){
    s.cool=Math.max(0,s.cool-3);s.money+=16;msg='充能 −3 秒'
   }else if(s.clock-s.lastPrize>.19)msg='+'+reward
   if(msg){s.notes.push({x,z,msg,life:.898});s.lastPrize=s.clock}
  }else if(s.sparks.length<40)F.spray(s,x,z,.14,3,['#d9fa48','#faffbc','#a4ea32'],.55)
 }
 function drive(a,w,index,dt){
  const auto=w!==a,stick=!auto&&a.stick
  let dx=0,dz=0,velocity=1
  if(auto){
   if(!w.target?.hp){
    let best=Infinity
    for(let b of a.tiles){
     if(b.hp<=0)continue
     let d=(b.i-9.5-w.x)**2+(b.k-7.5-w.y)**2
     if(d<best&&a.bots.some(other=>other!==w&&other.target===b))d+=25
     if(d<best){best=d;w.target=b}
    }
   }
   if(w.target?.hp){dx=w.target.i-9.5-w.x;dz=w.target.k-7.5-w.y}
  }else if(stick?.drag&&a.scene){
   ;[dx,dz]=V.pointer(a.scene,stick.dx,stick.dy)
   velocity=Math.min(1,Math.hypot(stick.dx,stick.dy)/23)
  }else if(a.goal){
   dx=a.goal.x-w.x;dz=a.goal.y-w.y
   if(Math.hypot(dx,dz)<.12)a.goal=null
  }
  let d=Math.hypot(dx,dz),lv=Math.min(a.lv[1],9)
  let speed=(auto?1.009+.061*lv:3.48+.193*lv)*(a.boost>0?1.254:1)
  w.speed=d<.02?0:speed*velocity
  if(d>.02){
   let travel=stick?.drag?dt*w.speed:Math.min(d,dt*w.speed)
   let turn=Math.atan2(-dx,dz)-w.facing
   w.facing+=Math.atan2(Math.sin(turn),Math.cos(turn))*Math.min(1,dt*13)
   w.x=A.clamp(w.x+dx*travel/d,-9.69,9.69)
   w.y=A.clamp(w.y+dz*travel/d,-7.73,7.73)
  }
  let r=w.r=(auto?.667:.955)*(1+.096*Math.min(8,a.lv[0]))*(a.boost?1.42:1)*(a.wild>0?1.167:1)
  const u=w.x+9.5,v=w.y+7.5
  for(let j=Math.max(0,Math.ceil(v-r));j<=Math.min(a.rows-1,v+r);j++)for(let i=Math.max(0,Math.ceil(u-r));i<=Math.min(a.cols-1,u+r);i++){
   const b=a.tiles[j*a.cols+i]
   if(b.hp>0&&(b.i-u)**2+(b.k-v)**2<r*r)gainTile(b,1,0,0)
  }
 }
 function tick(a,dt){
  a.wild=Math.max(0,a.wild-dt)
  F.tick(a,dt)
  a.notes=a.notes.filter(f=>(f.life-=dt)>0)
  while(a.bots.length<Math.min(5,a.lv[2]))a.bots.push({x:(a.bots.length-1)*.74,y:.92,facing:.5,r:.7})
  if(!dt||a.intermission>0)return
  drive(a,a,0,dt)
  for(let i=0;i<a.bots.length;i++)drive(a,a.bots[i],i+1,dt)
 }
 function drawField(a,dt){
  assets(a.phase)
  const zoom=Math.min(W/10.61,(H-60)/7.65,83)
  const bottom=shopTop(),height=bottom-34
  const view=a.scene={zoom,half:21,clock:a.clock,camX:a.x,camZ:a.y,px:a.x,pz:a.y,focus:1.46,center:34+height*.517}
  const {add,finish}=V.stage(view,'meadow'+a.phase,[.34,.753,.46])
  let nearest=null,d=1e5
  const reduced=V.reduced
  const extX=(W*.5+Math.max(bleed.left,bleed.right))/zoom+1.18,extZ=(H*.5+Math.max(bleed.top,bleed.bottom))/zoom/V.cp+1.68
  for(let b of a.tiles){
   let x=b.i-9.5,y=b.k-7.5,u=x-a.x,v=y-a.y,dist=u*u+v*v
   if(b.hp>0&&dist<d){d=dist;nearest=b}
   if(Math.abs(u*V.cy-v*V.sy)>extX||Math.abs(u*V.sy+v*V.cy)>extZ)continue
   if(b.hp<=0){if(b.flash)add('lowHay'+a.phase,x,y,.038);continue}
   let type=b.rare?4:a.phase
   add('hay'+type,x,y,.042,1,0,0,reduced?0:.062*Math.sin(b.i*.766+a.clock*2.06+b.k*.66))
   let val=.7+.081*Math.sin(b.key+a.clock*3)
   if(!b.kind&&b.salt>.958)add('bouquet',x,y,.442,.379,b.key)
   if(b.kind==='bag')add('hayBag',x,y,val,.789,.334)
   if(b.kind==='keepsake')add(a.phase===3?'lostRing':a.phase===0?'hayBag':'bouquet',x,y,val+.209,1.086,a.clock*2.05)
   if(b.kind==='bloom')add('bouquet',x,y,val,.61)
  }
  const mower=(w,hero)=>{
   let factor=hero?1.215:.961
   add('sickle',w.x,w.y,.161,w.r||.87,a.clock*13.67,.71)
   add(hero?'tractor':'tractorBot',w.x,w.y,.184+(w.speed?.023*Math.sin(a.clock*34):0),factor,w.facing,.582)
  }
  for(let w of a.bots)mower(w,false)
  mower(a,true)
  finish();F.overlay(a,view)
  if(nearest){
   let [tx,ty]=V.project(view,nearest.i-9.5,nearest.k-7.5)
   const top=45,bound=bottom-33
   if(tx<15||tx>W-15||ty<top||ty>bound){
    let angle=Math.atan2(ty-view.center,tx-W/2)
    let r=Math.min(Math.abs((W/2-25)/Math.cos(angle)),Math.abs((height*.43-17)/Math.sin(angle)))
    c.save();c.translate(W/2+r*Math.cos(angle),view.center+r*Math.sin(angle));c.rotate(angle)
    disk(0,0,14,'#1a3653dc')
    c.fillStyle='#fff578';c.beginPath();c.moveTo(10,0);c.lineTo(-7,-8);c.lineTo(-4,0);c.lineTo(-7,8);c.closePath();c.fill();c.restore()
   }else if(a.left<=8)A.pill('這裡！',tx,Math.max(57,ty-37),11,'#fff29f')
  }
  for(let f of a.notes){
   let [x,y]=V.project(view,f.x,f.z,1.08)
   if(y>75&&y<bottom)label(f.msg,A.clamp(x,36,W-36),y-31*(.9-f.life),14,'#ffe767')
  }
  A.joystick(a.stick)
 }
 function frame(a,dt){
  tick(a,dt)
  drawField(a,dt)
 }
 function down(a,e,x,y){
  if(a.stick||!a.scene||y<33)return
  a.stick={id:e.pointerId,x,y,dx:0,dy:0}
  let [u,v]=V.pointer(a.scene,x-W/2,y-a.scene.center)
  a.goal={x:A.clamp(a.x+u,-9.65,9.65),y:A.clamp(a.y+v,-7.69,7.69)}
 }
 function move(a,e){
  let j=a.stick
  if(!j||j.id!==e.pointerId)return
  const [x,y]=A.point(e)
  j.dx=x-j.x;j.dy=y-j.y
  if(Math.hypot(j.dx,j.dy)>4){j.drag=true;a.goal=null}
 }
 function up(a){a.stick=null}
 return {frame,reset,prize,down,move,up}
})()

