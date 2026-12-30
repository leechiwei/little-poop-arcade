// Two original tower-defense games, one shared projectile and hit simulation.
const Siege=(()=>{
 const A=Arcade,F=Impact,V=CityView,pi=Math.PI,tau=2*pi
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
 const world=(u,v)=>({x:u*V.cy+v*V.sy,z:v*V.cy-u*V.sy})
 const lerp=A.ease
 const perks=[
  ['連鎖閃電','命中時電擊旁邊 2 隻怪','#8450d5'],
  ['分裂彈頭','齊射時多打一個目標','#287bb7'],
  ['冰封彈','緩速敵人，擴大爆炸範圍','#148b89'],
  ['熔岩火砲','每 3 發砲彈打出三倍傷害','#c44f29'],
  ['吸血護甲','立刻修復 5 點，每 6 殺回 1 點','#a83f66'],
  ['雷暴力場','震波冷卻減半，傷害翻倍','#5c60cc']
 ]
 const cats=[
  ['橘貓連射','雙管速射','#c97b24',60],
  ['雪貓冰砲','凍住整群','#267db0',75],
  ['黑貓榴彈','範圍爆破','#7144bf',95]
 ]
 const power=lv=>1+.39*lv+.027*lv*lv
 function init(a){
  const route=id===7
  Object.assign(a,{route,clock:0,anim:0,mobs:[],shots:[],trails:[],flashes:[],decals:[],drops:[],gun:[],speed:1,score:0,kills:0,
   streak:0,chain:0,hit:0,spawn:0,sent:0,spawned:0,run:false,pause:false,pulse:0,started:false,focus:null,
   ring:null,evo:[],pick:null,nextPick:14,until:0,delay:0,heat:0,big:null,beat:0,burst:0,show:0,preview:[]})
  F.init(a)
  if(route){
   // The story ends at 9. In free play, enemy growth levels off to match the fixed tower slots and upgrade cap.
   const extra=Math.max(0,a.n-9)
   a.threat=extra?8+7*extra/(7+extra):a.n-1
   a.pawCooldown=9.35-Math.min(1.35,extra*.15)
   a.money=155+Math.min(65,(a.n-1)*8)+Math.min(60,extra*6)
   a.hp=a.maxHp=5;a.wave=0;a.buildType=0
   a.padCost=[60,80,110,145]
   a.road=[[-7,-5.35],[4.82,-5.35],[4.82,0],[-4.82,0],[-4.82,5.35],[4.76,5.35]].map(([x,z])=>world(x,z+x*.093))
   a.pads=[[-4.37,-2.68],[-1.08,-2.68],[2.13,-2.68],[-2.06,2.66],[1.04,2.66],[4.28,2.66]].map(([x,z])=>world(x,z+x*.093))
   a.length=[0]
   for(let j=1;j<a.road.length;j++)a.length.push(a.length.at(-1)+dist(a.road[j-1],a.road[j]))
   a.limit=a.length.at(-1);a.gun=a.pads.map(p=>({...p,kind:0,lv:0,angle:0,cd:0,kick:0,appear:0}))
   a.towers=Array(6).fill(0)
   a.preview=[{...atRoad(a,1.02),kind:0,index:0,max:1,hp:1,scale:.86,dir:-1.45}]
  }else{
   a.hp=a.maxHp=18+a.lv[2]*5
   a.total=88+Math.min(104,Math.max(0,a.n-1)*7)
   a.hordeWave=0;a.shotsFired=0
   a.gun=[{x:0,z:0,angle:.36,kind:3,kick:0,cd:0,lv:1}]
   for(let i=0;i<12;i++){
    let phi=tau*(i+.23)/12
    a.preview.push({...world(Math.cos(phi)*5.25,Math.sin(phi)*6.1),kind:i%4,index:i,hp:1,max:1,scale:i%4===2?1.18:.89,dir:phi+pi/2-.247})
   }
  }
 }
 function atRoad(a,distance){
  let idx=0
  while(idx<4&&distance>a.length[idx+1])idx++
  let p=a.road[idx],q=a.road[idx+1],k=(distance-a.length[idx])/(a.length[idx+1]-a.length[idx])
  return {x:lerp(p.x,q.x,k),z:lerp(p.z,q.z,k),dir:Math.atan2(q.z-p.z,q.x-p.x)-pi/2}
 }
 function begin(a){
  if(a.run){a.run=false;a.pause=true;update();return}
  if(a.pick){a.run=true;a.pause=false;update();return}
  if(a.route&&!a.pause){
   if(!a.towers.some(Boolean)){notice('先選一隻貓，再點 ＋ 蓋塔');return}
   a.wave++;a.sent=0;a.spawn=.035;a.total=8+5*a.wave+Math.min(5,a.n-1)
   a.show=1.25
  }
  a.started=true;a.run=true;a.pause=false;a.preview=[];F.sound('shot',.67);update()
 }
 function addMob(a,angle=0){
  const last=++a.sent===a.total
  const boss=last&&(!a.route||a.wave===3),elite=!boss&&a.sent%(a.route?7:11)===0
  let kind=boss?4:elite?2:(a.sent%6===0?3:a.sent%4===0?1:0)
  let scale=[.89,.83,1.15,.95,1.79][kind]
  let mult=[1,.68,2.13,1.37,1][kind]
  let hp,speed,pos
  if(a.route){
   const step=Math.pow(1+.127*a.threat,1.14)
   hp=Math.ceil(([0,9,18,33][a.wave])*step*mult*(boss?11.5:1))
   speed=(2.48+.219*a.wave+.051*a.threat)*[1,1.38,.85,1,.59][kind]
   pos=atRoad(a,0)
  }else{
   const gain=(1+.41*(a.n-1)+.142*(a.n-1)**2)
   hp=Math.ceil((boss?159:4.7+Math.floor(a.sent/31)*1.59)*gain*mult)
   speed=(1.09+.028*Math.min(22,a.n-1)+Math.random()*.18)*[1,1.46,.855,1.075,.56][kind]
   pos=world(Math.cos(angle)*5.99,Math.sin(angle)*7.38);pos.dir=Math.atan2(-pos.z,-pos.x)-pi/2
  }
  const m={...pos,kind,boss,index:a.spawned++,hp,max:hp,scale,speed,
    walk:Math.random()*tau,flash:0,slow:0,knock:0,p:0,age:0,dead:false,xv:0,zv:0,tag:0}
  a.mobs.push(m)
  if(boss){a.big=m;a.show=1.2;F.sound('boom',.64)}
 }
 function orders(a,dt){
  if(a.sent>=a.total)return
  a.spawn-=dt
  if(a.spawn>0)return
  if(a.route){
   addMob(a);a.spawn=(a.sent%5===0?1.02:.57)-.037*a.wave
  }else{
   let remaining=a.total-a.sent,group=remaining<=1?1:Math.min(remaining-1,5+Math.floor(a.sent/16)%4)
   if(remaining===1&&a.mobs.length>5){a.spawn=.24;return}
   if(remaining>13&&a.hordeWave%4===2)group=Math.min(remaining-1,group+3+Math.min(4,a.n-1))
   let phi=(a.hordeWave++*2.41+.365)%tau
   for(let i=0;i<group;i++){
    let ang=phi+(i-(group-1)/2)*.245+(a.hordeWave%3?0:i%2*pi)
    addMob(a,ang)
   }
   a.spawn=remaining===2?1.1:Math.max(.72,1.42-.044*(a.n-1))
  }
 }
 function strike(a,m,dmg,knock,kind){
  if(m.dead||m.hp<=0)return
  m.flash=.123;m.hp=Math.max(0,m.hp-dmg)
  m.knock=Math.max(m.knock,knock*(m.boss?.17:m.kind===2?.58:1))
  if(kind===1)m.slow=Math.max(m.slow,m.boss?.61:1.83)
  if(m.hp===0){
   m.dead=true;a.kills++;a.chain=a.streak>0?a.chain+1:1;a.streak=1.39
   let coins=m.boss?(a.route?55:37):a.route?13:m.kind===2?7:4
   if(!a.route&&a.evo.includes(4)&&a.kills%6===0)a.hp=Math.min(a.maxHp,a.hp+1)
   a.money+=coins;a.score+=coins
   if(a.route)a.pulse=Math.max(0,a.pulse-.25)
   else saveIdle()
   F.spray(a,m.x,m.z,.67,m.boss?33:7,kind===1?['#a9faff','#74bbfc','#eeffff']:['#ffeaa3','#ffbe38','#ff7247','#fff2c8'],m.boss?1.37:.87)
   a.drops.push({x:m.x,z:m.z,gold:coins,age:0,seed:Math.random()})
   if(a.drops.length>25)a.drops.shift()
   if(m.boss){
    F.shake(a,6);F.sound('boom')
    F.ring(a,m.x,m.z,.32,2.25,'#ffed89',.58,6,true)
    a.delay=.63
   }
  }
 }


 function impact(a,b){
  let m=b.mob,x=b.x,z=b.z,k=b.kind,sign=k===1?'#a0faff':k===5?'#c596ff':'#fff088'
  const splash=b.splash
  let heavy=k===2||k===4
  if(m)m.incoming=Math.max(0,(m.incoming||0)-b.dmg)
  let center=m&&!m.dead?m:null
  if(center)strike(a,center,b.dmg,k===1?1:heavy?4.4:1.89,k)
  if(splash>0){
   for(let v of a.mobs)if(v!==m&&!v.dead&&dist(b,v)<splash){
    strike(a,v,Math.ceil(b.dmg*(heavy?.79:.58)),heavy?3.25:1.21,k)
   }
  }
  if(!a.route&&a.evo.includes(0)){
   let chain=a.mobs.filter(v=>!v.dead&&v!==m&&dist(b,v)<2.83).sort((u,v)=>dist(u,b)-dist(v,b)).slice(0,2)
   let prev={x,z}
   for(let enemy of chain){
    a.trails.push({x:prev.x,z:prev.z,tx:enemy.x,tz:enemy.z,life:.227})
    strike(a,enemy,Math.ceil(b.dmg*.82),1.57,5);prev=enemy
   }
   if(chain.length)F.sound('zap',.38)
  }
  let r=heavy?1.3:k===1?1:.617
  F.ring(a,x,z,.297,r,sign,heavy?.39:.238,heavy?5:3,k!==1)
  F.spray(a,x,z,.51,heavy?10:4,k===1?['#f8ffff','#80eefb','#82c9ff']:['#ff9548','#fff8a2','#ffdd4d'],heavy?1.04:.67)
  F.sound(heavy?'boom':'splash',heavy?.66:.41)
  if(heavy)F.shake(a,2.86)
  if(center)a.flashes.push({x:m.x,z:m.z,h:m.scale*.79,age:0,n:b.dmg,k,heavy})
  if(a.flashes.length>19)a.flashes.shift()
 }
 function shoot(a,g,m,kind,damage,radius,aux=0){
  let angle=Math.atan2(m.z-g.z,m.x-g.x)
  let dx=Math.cos(angle),dz=Math.sin(angle),range=dist(g,m)
  const x=g.x+dx*(a.route?.63:1.02)-dz*aux,z=g.z+dz*(a.route?.63:1.02)+dx*aux
  const high=a.route?1.24:1.38
  g.angle=angle-pi/2;g.kick=.173;g.aim=m
  g.flash={x,z,high}
  let big=kind===2||kind===4
  let flight=A.clamp(range/(big?12.6:19.2),.113,big?.52:.34)
  let shell={x,z,y:high,sx:x,sz:z,sy:high,mob:m,age:0,flight,
   dx,dz,dmg:damage,splash:radius,kind,big,path:[],tx:m.x,tz:m.z}
  m.incoming=(m.incoming||0)+damage
  a.shots.push(shell)
  F.sound(kind===1?'zap':'shot',a.route?.56:.82)
 }
 function guns(a,dt){
  for(let g of a.gun){
   if(!g.lv)continue
   g.cd-=dt
   if(g.cd>.001)continue
   const range=a.route?3.93+.38*(g.lv-1)+(g.kind===2?.53:0):9
   const choices=a.mobs.filter(o=>!o.dead&&dist(g,o)<=range)
   const urgency=m=>(m.incoming>=m.hp?55:0)+(a.route?-m.p:dist(m,g))
   choices.sort((u,v)=>urgency(u)-urgency(v))
   const m=choices[0]
   if(!m)continue
   if(a.route){
    let type=g.kind,lv=g.lv
    const power=[3.46,4.1,8.61][type]*(1+.586*(lv-1)+.088*(lv-1)**2)
    g.cd=[.316,.827,1.17][type]*Math.pow(.917,lv-1)
    shoot(a,g,m,type,Math.round(power),[0,1.24,1.67][type]+(type?.068*lv:0))
   }else{
    let l=a.lv
    const triple=a.evo.includes(3)&&a.shotsFired%3===2
    const frost=a.evo.includes(2)
    const damage=Math.round(4*power(l[0])*(triple?3:1))
    const num=1+(a.evo.includes(1)?1:0)+(l[1]>=5?1:0)+(l[1]>=9?1:0)
    let rad=triple?1.92:frost?1.66:1.11
    let kind=triple?4:frost?1:3
    g.cd=.46*Math.pow(.899,Math.min(12,l[1]));a.shotsFired++
    for(let i=0;i<num;i++){
     let next=choices[i]||m
     shoot(a,g,next,kind,i?Math.ceil(damage*.78):damage,rad,(i-(num-1)*.5)*.206)
    }
    g.angle=Math.atan2(m.z-g.z,m.x-g.x)-pi/2;g.aim=m
    if(triple)F.shake(a,2.4)
   }
  }
 }
 function shells(a,dt){
  for(let b of a.shots){
   let f=Math.min(1,(b.age+=dt)/b.flight),m=b.mob
   if(!m.dead){b.tx=m.x;b.tz=m.z}
   b.path.push([b.x,b.z,b.y])
   if(b.path.length>6)b.path.shift()
   b.x=lerp(b.sx,b.tx,f);b.z=lerp(b.sz,b.tz,f);b.y=lerp(b.sy,m.scale*.56,f)+(b.big?1.52:.445)*Math.sin(pi*f)
   if(f===1)impact(a,b)
  }
  a.shots=a.shots.filter(b=>b.age<b.flight)
 }
 function pawBoss(a){
  return a.route&&a.n>9&&a.big&&!a.big.dead?a.big:null
 }
 function pulse(a,x=0,z=0){
  if(!a.run||a.pause||a.pick||a.end)return
  if(a.pulse>0){notice('技能還要 '+Math.ceil(a.pulse)+' 秒');return}
  if(a.route){
   let ordered=a.mobs.filter(m=>!m.dead).sort((u,v)=>v.p-u.p)
   if(!ordered.length){notice('敵人出現時再施放');return}
   let target=pawBoss(a)||ordered[0]
   if(typeof x==='number'&&arguments.length>1)target=ordered.sort((u,v)=>dist(u,{x,z})-dist(v,{x,z}))[0]
   x=target.x;z=target.z
   a.ring={x,z,age:0,sent:false}
   a.pulse=a.pawCooldown;F.sound('whirl',.62)
  }else{
   a.pulse=a.evo.includes(5)?2.9:5.8
   a.ring={x:0,z:0,age:0,seen:new Set()}
   F.sound('burst');F.shake(a,4.25)
   F.ring(a,0,0,.19,8.32,'#b7fcff',.68,7)
   F.ring(a,0,0,.22,7.91,'#56bcff',.81,5)
  }
 }
 function wave(a,dt){
  let r=a.ring
  if(!r)return
  r.age+=dt
  if(a.route){
   if(!r.sent&&r.age>.33){
    r.sent=true;F.sound('boom');F.shake(a,5)
    F.ring(a,r.x,r.z,.18,2.95,'#ffeda7',.46,7,true)
    F.spray(a,r.x,r.z,.32,25,['#ff825a','#ffd33e','#ffffd7'],1.46)
    for(let m of a.mobs)if(dist(m,r)<3.15)strike(a,m,Math.round((18+5*a.wave)*(1+.074*Math.min(19,a.n-1))),9,4)
   }
   if(r.age>.61)a.ring=null
  }else{
   let rad=8.33*(1-(1-Math.min(1,r.age/.68))**2)
   for(let m of a.mobs)if(!r.seen.has(m)&&dist(m,r)<rad){
    r.seen.add(m)
    strike(a,m,Math.ceil((3+.95*a.lv[0])*(a.evo.includes(5)?2:1)),12,6)
    F.spray(a,m.x,m.z,.5,6,['#8bc9ff','#ddfcff','#28cdfd'],.76)
   }
   if(r.age>.68)a.ring=null
  }
 }
 function advance(a,dt){
  for(let m of a.mobs){
   if(m.dead)continue
   m.age+=dt;m.slow=Math.max(0,m.slow-dt);m.flash=Math.max(0,m.flash-dt)
   const speed=m.speed*(m.slow?.457:1)
   m.walk+=speed*dt*4.9
   let push=m.knock;m.knock*=Math.exp(-8.85*dt)
   let arrived=false
   if(a.route){
    m.p=Math.max(0,m.p+(speed-push)*dt)
    Object.assign(m,atRoad(a,m.p));arrived=m.p>=a.limit
   }else{
    let d=Math.hypot(m.x,m.z),dx=m.x/d,dz=m.z/d
    let drift=Math.sin(a.clock*2.36+m.index*.929)*.31
    m.x+=((push-speed)*dx-dz*drift)*dt
    m.z+=((push-speed)*dz+dx*drift)*dt
    m.dir=Math.atan2(-m.z,-m.x)-pi/2
    arrived=d<(m.boss?1.26:.99)
   }
   if(arrived){
    m.dead=true;a.hp=Math.max(0,a.hp-(m.boss?(a.route?5:12):a.route?1:m.kind===2?3:2))
    a.hit=.29
    F.shake(a,5.7);F.sound('boom',.74)
    F.ring(a,m.x,m.z,.6,1.68,'#ff694e',.42,5,true)
   }
  }
  if(!a.route)for(let i=0;i<a.mobs.length;i++){
   let u=a.mobs[i]
   for(let j=i+1;j<a.mobs.length;j++){
    let v=a.mobs[j],d=dist(u,v),gap=.39*(u.scale+v.scale)
    if(d<gap&&d>.003){
     let f=(gap-d)*Math.min(.27,dt*6)/d,dx=(u.x-v.x)*f,dz=(u.z-v.z)*f
     u.x+=dx;u.z+=dz;v.x-=dx;v.z-=dz
    }
   }
  }
 }


 function choose(a,index){
  if(!a.pick)return
  let chosen=a.pick[index]
  if(chosen==null)return
  a.evo.push(chosen);a.pick=null;a.run=true;a.pause=false
  if(chosen===4)a.hp=Math.min(a.maxHp,a.hp+5)
  if(chosen===5)a.pulse=0
  F.sound('coin');F.ring(a,0,0,.84,2.46,'#fff495',.41,5)
  notice(perks[chosen][0]+' 啟動！');update()
 }
 function offer(a){
  let options=[]
  for(let i=0;i<6;i++)if(!a.evo.includes(i))options.push(i)
  let seed=A.random(a.n*85311+a.evo.length*1781)
  if(a.evo.length||a.n>1)for(let i=options.length-1;i>0;i--){
   let j=Math.floor(seed()*(i+1));[options[j],options[i]]=[options[i],options[j]]
  }
  a.pick=options.slice(0,3);a.nextPick+=Math.floor(a.total*.38)
  F.sound('coin');update()
 }
 function price(a,g){return g.lv?a.padCost[g.lv]:cats[a.buildType][3]}
 function build(a,i){
  const g=a.gun[i],cost=price(a,g)
  if(!cost){notice('已是最高等級');return}
  if(a.money<cost){notice('還差 '+(cost-a.money)+' 金');tone(136,.095);return}
  if(a.end||a.pause)return
  a.money-=cost
  if(!g.lv){g.kind=a.buildType;g.angle=1.68}
  g.lv++;a.towers[i]=g.lv;g.appear=.32;g.cd=0;a.focus=g;a.heat=1.08
  F.ring(a,g.x,g.z,.144,1.23,'#f6ff83',.37,4)
  F.spray(a,g.x,g.z,.64,13,['#fff386','#ffeeaf','#ffe83b'],.79)
  F.sound('coin');notice(cats[g.kind][0]+' Lv.'+g.lv)
 }
 function cost(a,i){return Math.ceil([17,23,19][i]*[1.35,1.48,1.4][i]**a.lv[i])}
 function buy(a,i){
  if(a.end||a.pick||a.pause)return
  let price=cost(a,i)
  if(i===1&&a.lv[1]>=12){notice('射速已滿級');return}
  if(a.money<price){notice('還差 '+(price-a.money)+' 金');return}
  a.money-=price;a.lv[i]++
  if(i===2){a.maxHp+=5;a.hp=Math.min(a.maxHp,a.hp+9)}
  a.gun[0].appear=.32
  F.ring(a,0,0,.47,2.39,'#ffef72',.51,4)
  F.spray(a,0,0,.71,16,['#ffdd33','#ffff8f','#ffefb2'],1)
  F.sound('coin')
  let msg=['砲彈傷害提升','射擊加快','耐久 +5，修復城牆'][i]
  if(i===1&&[5,9].includes(a.lv[i]))msg='解鎖多管齊射！'
  notice(msg);saveIdle()
 }
 function tick(a,dt){
  if(a.pause||a.end||a.pick||!dt)return
  const d=dt*a.speed
  F.tick(a,d);a.anim+=dt
  a.heat=Math.max(0,a.heat-d);a.show=Math.max(0,a.show-d)
  a.hit=Math.max(0,a.hit-d);a.streak=Math.max(0,a.streak-d)
  for(let g of a.gun){
   g.kick=Math.max(0,g.kick-d)
   g.appear=Math.max(0,(g.appear||0)-d)
   if(g.aim&&!g.aim.dead&&g.kick<.09)g.angle=Math.atan2(g.aim.z-g.z,g.aim.x-g.x)-pi/2
  }
  a.flashes=a.flashes.filter(o=>(o.age+=d)<.485)
  a.trails=a.trails.filter(o=>(o.life-=d)>0)
  a.drops=a.drops.filter(o=>(o.age+=d)<.622)
  if(!a.run)return
  a.clock+=d;a.pulse=Math.max(0,a.pulse-d)
  if(a.delay>0)a.delay-=d
  orders(a,d);wave(a,d);shells(a,d);advance(a,d)
  a.mobs=a.mobs.filter(m=>!m.dead)
  if(a.hp<=0){a.run=false;finish(false,a.route?'城堡失守！':'基地陷落，保留升級');return}
  if(!a.route&&a.kills>=a.nextPick&&a.evo.length<2&&a.sent<a.total){
   offer(a);return
  }
  guns(a,d)
  if(a.sent>=a.total&&!a.mobs.length&&a.delay<=0){
   a.run=false;a.shots=[];a.ring=null
   if(a.route){
    a.money+=50;a.pulse=0
    if(a.wave===3)finish(true,'守住貓咪城堡！')
    else{notice('守住了！獎勵 +50 金');F.sound('coin');update()}
   }else{
    a.money+=42;finish(true,'守住基地！獎勵 42 金')
   }
  }
 }
 return {begin,init,tick,world,pulse,pawBoss,build,choose,price,buy,cost,perks,cats}
})()

