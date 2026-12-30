// Black hole city. The street plan and item IDs are deterministic per district.
(()=>{
 const key='hole',idNo=13,A=Arcade,V=CityView,TAU=Math.PI*2
 const tiers=['金幣','路障','街燈','路樹','汽車','貨車','店舖','公寓','高樓','王冠大樓']
 const radii=[.51,.64,.82,1.02,1.3,1.62,2.06,2.65,3.46,4.8,5.6]
 const xp=[1,3,6,9,14,23,44,78,119,520]
 const bar=[9,20,38,65,114,190,320,540,830,1550]
 const cash=[1,2,3,5,8,12,20,40,70,600]
 const colors=['#ffe865','#ff9359','#69e7c9','#b7ff73','#ff9bdc','#6be9ff','#ffbe5b','#e5b3ff','#ffec7a','#ffdd59']
 const nextGrowth=a=>Math.ceil(bar[a.size]*a.levelCost)
 const foodName=(a,t)=>t===9?a.landmark:tiers[t]
 const chainBonus=a=>a.combo>=12?2+a.ranks[2]*.25:1
 function populate(a){
  let seed=A.random(a.n*12559),n=0,items=[]
  function put(type,tier,x,z,size,turn=0,scale=1){
   let o={key:n++,type,tier,x,z,size,turn,scale,fall:0,eaten:false,blink:0}
   items.push(o);return o
  }
  const coin=(x,z)=>put('coin',0,x,z,.29)
  for(let i=-3;i<3;i++)for(let j=-3;j<3;j++){
   let u=(i+.5)*a.grid,v=(j+.5)*a.grid,city=a.n%3
   ;[u,v]=Skyline.location(a,u,v)
   function item(type,t,x,z,r,rot=0,k=1){return put(type,t,u+x,v+z,r,rot,k)}
   let residential=Math.hypot(u,v)<12
   let right=i>=0?1:-1,front=j>=0?1:-1
   let zi=Math.floor(seed()*6)
   if(i===0&&j===-2){
    a.goal=item(a.landmarkType,9,0,0,4.05)
   }else if(residential||seed()<.48){
    item('shop'+(zi%4),6,2*right,1.93*front,2.04)
    item('kiosk',5,-2.14*right,1.81*front,1.47,0,.9)
    if(residential){
     item('tree'+(city===2?2:1),3,-1.72*right,-2.45*front,.74)
     item('box',1,-2.94*right,-1.39*front,.43)
     item('box',1,-3.1*right,-.56*front,.43)
     if(v<0)item('high0-'+zi,7,2.03*right,-1.95*front,2.26)
     else item('shop'+((zi+1)%4),6,2.08*right,-1.91*front,2)
    }else{
     item('high0-'+zi,7,-1.86*right,-2.03*front,2.27)
     item('kiosk',5,2.02*right,-1.65*front,1.46)
    }
   }else{
    item('high'+(seed()>.45?1:2)+'-'+zi,8,0,0,3.12)
    for(let x of [-1,1])for(let z of [-1,1])item('tree'+(city===2?2:0),3,3.23*x,3.15*z,.74)
   }
   // Parked cars and street furniture leave several open paths to the next block.
   for(let d of [-1,1]){
    item('lamp',2,d*3.96,-3.92,.45)
    item('bin',2,d*3.99,1.1,.46)
    item('cone',1,d*3.97,2.83,.33)
    item('cone',1,d*3.97,3.57,.33)
    let car=seed()<.79
    item(car?'auto'+Math.floor(seed()*6):'truck',car?4:5,d*5.56,d*-1.49,car?1.16:1.52,0,car?1:.88)
    item('auto'+Math.floor(seed()*6),4,d*2.5,d*5.64,1.16,d*Math.PI*.5)
    for(let h=0;h<3;h++)coin(u+4.96*d,v+2*d+h*d*.74)
   }
   for(let k=-3;k<=3;k++)coin(u+k*.79,v-6.99)
   if(residential)for(let k=-3;k<=3;k++)coin(u-7,v+k*.77)
  }
  for(let q=0;q<12;q++)coin(1.55*Math.cos(q*TAU/12),1.55*Math.sin(q*TAU/12))
  for(let q=0;q<4;q++){
   let angle=q*TAU/4,c=Math.cos(angle),s=Math.sin(angle)
   for(let i=0;i<5;i++)coin(c*(2.24+i*.74),s*(2.24+i*.74))
   for(let i of [-1,1])put('cone',1,c*2.16-i*s*1.15,s*2.16+i*c*1.15,.31)
  }
  Skyline.place(a,put)
  a.objects=items
 }
 function init(d=A.read(key)){
  let a={n:d.n||1,grid:14,half:44,px:d.x||0,pz:d.z||0,camX:d.x||0,camZ:d.z||0,
    size:d.size||0,mass:d.mass||0,lv:d.lv||[0,0,0],money:d.money||0,clock:0,power:d.power||0,cool:d.cool||0,chain:0,combo:0,ttl:0,
    fx:[],streaks:[],idle:0,auto:!!d.auto,step:0,goal:null,flash:0,sound:0,saveIn:.5,zoom:0,objects:[],done:false,stick:null,tx:0,tz:0,vx:0,vz:0}
  Skyline.init(a,d)
  populate(a)
  for(let i of d.eaten||[])if(a.objects[i])a.objects[i].eaten=true
  a.eaten=a.objects.filter(o=>o.eaten).length
  a.radius=radii[a.size]*1.02
  a.found=a.emblems.filter(o=>o.eaten).length
  Snacks.init(a)
  a.done=a.goal.eaten&&(!a.sweep||a.cleaned)
  a.help=a.eaten===0?4:0
  return a
 }
 function save(a){
  A.store(key,{...Skyline.snapshot(a),n:a.n,x:a.px,z:a.pz,size:a.size,mass:a.mass,money:a.money,lv:a.lv,power:a.power,cool:a.cool,auto:a.auto,eaten:a.objects.filter(o=>o.eaten).map(o=>o.key)})
  a.saveIn=.75
 }
 function layout(a){
  a.hud=H<340?49:58
  a.bottom=H-Math.min(58,Math.max(45,H*.14))
  a.center=a.hud+(a.bottom-a.hud)*.53
  a.unit=Math.min(W,(a.bottom-a.hud)*1.19)
  if(!a.zoom)a.zoom=a.unit/(8.5+a.radius*6)
 }
 function drop(a,o){
  o.eaten=true;a.eaten++
  a.combo=a.chain>0?a.combo+1:1;a.chain=1.38+a.ranks[2]*.18
  let raw=cash[o.tier]*(1+a.lv[2]*.4+(a.n-1)*.17)*chainBonus(a)+(a.fraction||0)
  let reward=Math.floor(raw+1e-6);a.fraction=raw-reward
  a.money+=reward;a.mass+=xp[o.tier]
  const [x,y]=V.project(a,a.px,a.pz)
  if(o.tier>=a.size-1||a.eaten%4===0){
   a.fx.push({x:x+(Math.random()-.5)*50,y:y-a.radius*a.zoom*.5,text:'+'+reward,age:0,col:'#ffee76'})
  }
  if(a.sound<=0){tone(o.tier>=6?95:222+20*Math.min(a.combo,13),o.tier>=5?.17:.07);a.sound=.065}
  if(a.size<9&&a.mass>=nextGrowth(a)){
   a.mass-=nextGrowth(a);a.size++;a.flash=.52
   A.message(a,'變大了！現在可以吞'+foodName(a,a.size),1.28)
   tone(588+a.size*33,.16)
  }
  Skyline.consume(a,o)
  Snacks.eat(a,o)
  if(o.seal||a.done)save(a)
  if(a.done)update()
 }
 function seek(a){
  if(!a.sweep&&!Snacks.complete(a)&&(a.guiding||a.size>=9)){
   const target=Snacks.find(a)
   if(target)return target
  }
  let nearest=null,score=Infinity
  for(let o of a.objects){
   if(o.eaten||o.fall||!Snacks.eligible(a,o))continue
   let d=(o.x-a.px)**2+(o.z-a.pz)**2
   let cost=d/(1+o.tier*.72+(o.tier===9?500:o.seal?3.2:0))**2
   if(cost<score){nearest=o;score=cost}
  }
  return nearest
 }
 function step(a,dt){
  a.clock+=dt;a.cool=Math.max(0,a.cool-dt);a.power=Math.max(0,a.power-dt)
  a.flash=Math.max(0,a.flash-dt);a.chain=Math.max(0,a.chain-dt);a.ttl-=dt;a.sound-=dt;a.help-=dt
  let k=a.stick,dx=0,dz=0,pace=1
  if(k?.drag){
   ;[dx,dz]=V.pointer(a,k.dx,k.dy)
   pace=Math.min(1,Math.hypot(k.dx,k.dy)/26)
  }else if(a.dest){
   dx=a.dest[0]-a.px;dz=a.dest[1]-a.pz
   if(Math.hypot(dx,dz)<.23){a.dest=null;dx=dz=0}
  }else if(a.auto&&!k){
   if(!a.target||a.target.eaten||a.target.fall||a.clock>a.nextSeek){
    a.target=seek(a);a.nextSeek=a.clock+.3
   }
   if(a.target){dx=a.target.x-a.px;dz=a.target.z-a.pz}
  }
  let dist=Math.hypot(dx,dz),speed=(3.65+1.02*a.radius)*(1+a.lv[1]*.12)*(a.power>0?1.3:1)
  if(!k?.drag)speed=Math.min(speed,dist*6)
  let force=Math.min(1,dt*16)
  a.vx+=((dist>.001?dx/dist*speed*pace:0)-a.vx)*force
  a.vz+=((dist>.001?dz/dist*speed*pace:0)-a.vz)*force
  let limit=a.half-Math.min(a.radius*.58,2)
  a.px=A.clamp(a.px+a.vx*dt,-limit,limit);a.pz=A.clamp(a.pz+a.vz*dt,-limit,limit)
  const fill=Math.min(1,a.mass/nextGrowth(a))
  let size=a.sweep?6+7*(a.eaten/a.objects.length)**1.6:A.ease(radii[a.size],radii[a.size+1],fill*.66)
  a.radius=A.ease(a.radius,size,Math.min(1,dt*7))
  a.camX=A.ease(a.camX,a.px+a.vx*.15,Math.min(1,dt*8))
  a.camZ=A.ease(a.camZ,a.pz+a.vz*.15,Math.min(1,dt*8))
  a.zoom=A.ease(a.zoom,a.unit/(8.5+Math.min(a.radius,10)*5.85),Math.min(1,dt*4))
  let attract=a.radius*(1.48+.17*a.lv[0])+(a.power>0?3.2+.65*a.ranks[1]:0)+.25
  Snacks.advance(a,dt,attract)
  a.near=null
  let closest=1e6
  for(let o of a.objects){
   if(o.eaten)continue
   let x=a.px-o.x,z=a.pz-o.z,r2=x*x+z*z
   if(o.fall){
    let duration=.28+o.tier*.046
    o.fall=Math.min(1,o.fall+dt/duration)
    let r=Math.min(1,dt*(8+o.fall*18))
    o.x+=r*x;o.z+=r*z
    if(o.fall>=1){drop(a,o);if(a.done)break}
    continue
   }
   if(o.blink>0)o.blink-=dt
   if(!Snacks.eligible(a,o)){
    if(r2<closest&&r2<(o.size+a.radius+.11)**2){a.near=o;closest=r2}
    continue
   }
   if(r2>attract**2)continue
   let dist=Math.sqrt(r2)
   if(dist<=a.radius*.88+o.size*.22){
    o.fall=.002;o.toward=Math.atan2(z,x);o.blink=.13
   }else{
    let speed=(.31+(attract-dist)/attract)*(a.power?16:6)*(1+a.radius*.56)
    o.x+=x/dist*speed*dt;o.z+=z/dist*speed*dt
   }
  }
  a.fx=a.fx.filter(f=>(f.age+=dt)<.62).slice(-15)
  if((a.saveIn-=dt)<0)save(a)
 }


 function ripple(a,u,v){
  const r=a.radius*a.zoom
  c.save();c.translate(u,v);c.scale(1,V.cp)
  for(let i=0;i<8;i++){
   const phi=i*TAU/8-a.clock*1.32,p=(a.clock*1.6+i*.381)%1
   c.lineCap='round'
   c.lineWidth=a.power?2.4:1.4
   c.globalAlpha=.82*Math.sin(p*Math.PI)
   c.strokeStyle=a.power?(i%2?'#fffebd':'#ffb334'):(i%2?'#9affff':'#f7a3ff')
   c.beginPath();c.arc(0,0,r*(1.17+(1-p)*(a.power?1.24:.25)),phi,phi+p*.5);c.stroke()
  }
  if(a.flash){
   c.strokeStyle='#fffbd1';c.lineWidth=4*a.flash+.6;c.globalAlpha=a.flash*1.85
   c.beginPath();c.arc(0,0,r*(2.1-a.flash*1.81),0,TAU);c.stroke()
  }
  c.restore()
 }
 function heading(a){
  a.namedTruck=null
  let guided=!a.sweep&&(a.guiding||a.size===9)
  if(!guided&&a.size<9&&a.chain>.2)return
  if(!a.arrow||a.arrow.fall||a.arrow.eaten||a.clock>a.pointTime||!Snacks.eligible(a,a.arrow)||a.arrowSize!==a.size){
   a.arrow=seek(a);a.pointTime=a.clock+.155;a.arrowSize=a.size
  }
  let target=a.arrow
  if(!target)return
  let [x,y]=V.project(a,target.x,target.z)
  let edge=x<22||x>W-22||y<a.hud+25||y>a.bottom-29
  if(target!==a.goal&&!edge&&!(guided&&Snacks.wanted(a,target)))return
  if(!edge){
   if(target.trip)a.namedTruck=target
   A.pill(Snacks.tip(a,target),x,Math.max(a.hud+51,y-42),12,'#ffe351')
   return
  }
  let theta=Math.atan2(y-a.center,x-W/2)
  let k=Math.min(Math.abs((W/2-24)/Math.cos(theta)),Math.abs(((a.bottom-a.hud)*.44-17)/Math.sin(theta)))
  c.save();c.translate(W/2+Math.cos(theta)*k,a.center+Math.sin(theta)*k);c.rotate(theta)
  disk(0,0,16,'#161a3ee8')
  c.fillStyle=target.seal?'#ffdd59':colors[target.tier];c.beginPath();c.moveTo(10,0);c.lineTo(-6,-9);c.lineTo(-3,0);c.lineTo(-6,9);c.closePath();c.fill()
  c.restore()
 }
 function hud(a){
  let [u,v]=V.project(a,a.px,a.pz)
  ripple(a,u,v)
  for(let f of a.fx){
   c.globalAlpha=Math.min(1,(.62-f.age)*5)
   label(f.text,f.x,f.y-16-f.age*82,Math.min(19,14+f.age*9),f.col)
  }
  c.globalAlpha=1
  if(!a.done)heading(a)
  const h=a.hud,step=h*.5,row=step*.56
  rounded(0,0,W,h,'#111934e0',8)
  sprite(c,8,47,row+7,2)
  A.text(A.fmt(a.money),57,row,Math.min(14,W/22),'#ffe462','left')
  A.text(a.city+' '+a.n,W*.541,row,Math.min(W/22,14),'#fefffe')
  rounded(W-74,3,70,step-1,a.auto?'#139d7f':'#434564',8)
  A.text(a.auto?'自動中':'自動吞',W-39,row+1,13)
  zone(W-84,0,84,step+8,()=>{
   if(a.done)return
   a.auto=!a.auto;a.dest=null;a.target=null;a.stick=null;a.help=0
   A.message(a,a.auto?'自動找食物 · 滑動接手':'手動操控',1.05);save(a);tone(560)
  })
  let y=step*1.53,pr=a.sweep?a.eaten/a.objects.length:a.size===9?1:Math.min(1,a.mass/nextGrowth(a)),x=72,w=W-171
  A.text('Lv.'+(a.size+1)+' '+(a.size===9?'巨洞':tiers[a.size]),6,y,11.7,colors[a.size],'left')
  rounded(x,y-5,w,10,'#434768',5)
  if(pr>.01)rounded(x,y-5,Math.max(3,w*pr),10,colors[a.size],5)
  A.text(a.done?'本城完成':a.sweep?'全清 '+Math.floor(pr*100)+'%':a.size===9?(Snacks.complete(a)?'吞下'+a.landmark:'找齊食材'):'下一級 '+foodName(a,a.size+1),W-6,y,12,'#edf1ff','right')
  if(a.done){Skyline.win(a);return}
  Skyline.controls(a)
  let hintY=a.bottom-25-Snacks.controls(a)
  if(a.chain>0&&a.combo>=2){
   A.pill(a.combo+' 連吞'+(a.combo>=12?' ×'+chainBonus(a):''),W/2,h+18,W<330?11:13,a.combo>=12?'#ffdd4e':'#fff','#201849df',9)
  }
  if(!a.done&&a.power>0)A.pill('重力 '+a.power.toFixed(1),W-46,h+18,13,'#ffec8b','#a84524')
  if(a.ttl>0)A.pill(a.toast,W/2,a.sweep?a.bottom-55:hintY,Math.min(14,(W-19)/a.toast.length),'#fffabd')
  else if(a.help>0)A.pill(a.order.trucks?a.order.name+'　·　收齊食材再吞地標':'滑動黑洞，從金幣開始吞！',W/2,hintY,Math.min(14,W/21))
  else if(!a.sweep&&a.size===9&&!Snacks.complete(a))A.pill('跟著箭頭備齊點心，再吃地標',W/2,hintY,13,'#fff1a1')
  else if(a.near&&a.chain<=0&&!a.auto)A.pill('Lv.'+(a.near.tier+1)+' 可吞'+Snacks.tip(a,a.near),W/2,hintY,13,'#fff1a1')
  else if(!a.sweep&&a.size===9)A.pill('跟著箭頭吃掉'+a.landmark,W/2,a.bottom-25,13,'#fff1a1')
  A.joystick(a.stick)
  A.upgradeBar(a,['磁力','移速','收益'].map((txt,i)=>({
   title:txt+' Lv.'+(a.lv[i]+1),cost:Math.round([15,30,45][i]*1.65**a.lv[i]),full:a.lv[i]>=[9,7,15][i],
   buy(){a.lv[i]++;A.message(a,['吸力範圍擴大','移動速度提升','吞噬獎金提高'][i])}
  })),a.bottom,H-a.bottom)
 }
 function action(a){
  if(a.done)return '下一座城市  ›'
  if(a.power>0)return '重力 '+Math.ceil(a.power)+'s'
  if(a.cool>0)return '充能 '+Math.ceil(a.cool)+'s'
  return '釋放超重力'
 }
 function activate(a){
  if(a.done){
   let memory={...Skyline.snapshot(a),n:a.n+1,lv:a.lv,money:a.money,sweep:false,cleaned:false}
   Object.assign(a,init(memory),{fraction:0,target:null,dest:null,arrow:null,pointTime:0});layout(a);save(a);update();tone(610);return
  }
  if(a.cool>0){A.message(a,'再 '+Math.ceil(a.cool)+' 秒可用',.6);return}
  a.power=4.8;a.cool=14-.6*a.ranks[1];a.help=0;a.flash=.47
  tone(83,.32);save(a);A.action(action(a))
 }
 function stop(a){a.dest=null;a.stick=null;a.vx=a.vz=0}
 register(idNo,{
  name:'黑洞吞城',slug:'hole',
  sprite:'......kk....../.....kyyk...../..kk.klyk.kk../.kavkkyykkvak./kaavvkkkkvvaak/kavkkkkkkkkvak/kvkkkkswkkkkvk/kvkkkskkkkkkvk/kpkkkskkkkkkpk/.kpvkkkkkkvpk./..kpvvvvvvpk../...kkppppkk.../.....kkkk.....',
  init,save,stop,activate,action,
  enter(a){layout(a);V.enter()},
  leave(){V.exit()},
  frame(a,dt){
   layout(a)
   if(dt>0&&!a.done)step(a,dt)
   V.render(a);hud(a);A.action(action(a))
  },
  down(a,e,x,y){if(!a.done&&y>a.hud&&y<a.bottom){a.help=0;a.stick={id:e.pointerId,x,y,dx:0,dy:0};a.dest=null}},
  move(a,e,x,y){
   const k=a.stick
   if(!k||k.id!==e.pointerId)return
   k.dx=x-k.x;k.dy=y-k.y
   if(Math.hypot(k.dx,k.dy)>4)k.drag=true
  },
  up(a,e,x,y){
   const k=a.stick
   if(!k||k.id!==e.pointerId)return
   if(!k.drag){
    const [dx,dz]=V.pointer(a,x-W/2,y-a.center),l=a.half-Math.min(a.radius*.58,2)
    a.dest=[A.clamp(a.camX+dx,-l,l),A.clamp(a.camZ+dz,-l,l)]
   }
   a.stick=null
  },
  cancel(a,e){if(a.stick?.id===e.pointerId)a.stick=null},
  resetLabel:'回到市中心，保留進度',
  reset(a){if(!a.done){stop(a);a.px=a.pz=a.camX=a.camZ=0;A.message(a,'回到市中心');save(a);tone(360)}}
 })
})()

