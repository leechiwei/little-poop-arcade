// Six quick-play puzzle and timing games. Seeded boards let retries keep the same puzzle.
const Classic=(()=>{
 const A=Arcade,F=Impact,pi=Math.PI
 const palette=['#ff5277','#51cbff','#ffcf42','#8ce34e','#bd81ff','#ff942c']
 const actionNames=['按住蓄力，放開跳','提示下一步','擊敗戰力比你低的怪','選一瓶再倒入同色或空瓶','點一扇門','點一下放方塊']
 const mix=A.ease,clamp=A.clamp
 const exact=x=>String(Math.floor(x)).replace(/\B(?=(\d{3})+(?!\d))/g,',')
 function poly(fill,...points){
  c.beginPath();for(let [x,y] of points)c.lineTo(x,y);c.closePath();c.fillStyle=fill;c.fill()
 }
 function card(x,y,w,h,bg,trim='#1b2343',r=9){
  rounded(x,y+3,w,h,trim,r)
  rounded(x,y,w,h,bg,r)
 }
 function fit(txt,x,y,px,width,col='white',align='center'){
  c.font='800 '+px+'px system-ui, sans-serif'
  const size=Math.min(px,px*width/Math.max(1,c.measureText(txt).width))
  A.text(txt,x,y,size,col,align)
 }
 function toast(msg,life=1.16){
  s.tip=msg;s.ttl=life
 }
 function sparkle(x,y,col,n=9){
  for(let i=0;i<n;i++){
   let theta=2*pi*(i+.32)/n,k=26+Math.random()*67
   s.dust.push({x,y,vx:Math.cos(theta)*k,vy:Math.sin(theta)*k-76,col,life:.513})
  }
 }
 function drawDust(){
  for(let p of s.dust){
   c.globalAlpha=Math.min(1,p.life*5)
   rect(p.x-2,p.y-2,5,5,p.col)
  }
  c.globalAlpha=1
 }
 function top(a,objective,accent='#fff'){
  let target=Stories.plots[id][1],h=H<360?33:38
  let x=44,w=Math.min(W*.291,102)
  card(x,4,w,h-6,'#16203cdb','#2424476c',9)
  fit('第 '+a.n+(a.n<=target?' / '+target:'')+' 關',x+w*.5,3+h*.439,14,w-8,'#ffdd68')
  const xx=x+w+6,size=W-xx-5
  card(xx,4,size,h-6,'#16203cdb','#2424476c',9)
  fit(objective,xx+size*.5,3+h*.439,14,size-10,accent)
 }
 function init(a){
  a.age=0;a.dust=[];a.ttl=0;a.hint=0;a.combo=0;a.lock=0
  const seed=A.random((id+1)*173129+a.n*997)
  ;[jumpStart,pinStart,towerStart,bottleStart,paradeStart,blockStart][id](a,seed)
  return a
 }
 function primary(a){
  if(a.end||a.lock>0||a.drop)return
  if(id===0){
   if(a.air||a.hold||a.slide)return
   a.hold=true;a.charge=0;a.dir=1;go.classList.add('down');tone(265)
  }else if(id===1){
   const n=pinHint(a)
   if(n===-2){toast('換個順序試試，從這一關重來');return}
   a.hintPin=n;a.hint=3
   toast(n===-1?'拉開下方插銷，送出金幣':'拉亮起來的插銷')
   tone(554)
  }else if(id===3){
   if(a.pouring)return
   if(a.history.length){
    a.vials=a.history.pop();a.chosen=-1;update();tone(447)
   }else toast('點一瓶，再點空瓶或頂端同色的瓶子')
  }else if(id===5)placeBlock(a)
 }
 function release(a){
  if(!a.hold||id!==0)return
  a.hold=false;a.air=.0001;a.dist=.835*a.charge
  go.classList.remove('down');tone(540,.146)
 }
 function frame(dt){
  if(s.end)dt=0
  s.age+=dt;s.ttl-=dt;s.hint-=dt;s.lock-=dt
  s.dust=s.dust.filter(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=292*dt;p.life-=dt;return p.life>0})
  ;[jump,pins,towers,water,parade,blocks][id](s,dt)
  drawDust()
  if(!s.end&&s.ttl>0&&s.tip){
   const y=id===0?H-131:id===1||id===3?H-72:H-33
   A.pill(s.tip,W/2,y,Math.min(13,(W-36)/s.tip.length),'#ffe489','#1c2145ed')
  }
 }

 // Every stack is written bottom first. The order used during generation is
 // one valid solution, while a small search supplies hints after other legal plays.
 function pinStart(a,rng){
  let k=Math.min(a.n,32)
  a.tubes=Array.from({length:k<3?2:k<11?3:4},()=>[])
  a.lava=1+(k>=12&&k%3===0?1:0)
  a.slimes=k>=6&&k%2===0?1:0
  a.coins=0;a.vault=0;a.needed=0;a.used=0;a.hintPin=null;a.drop=null
  let order=[]
  for(let i=0;i<a.lava;i++)order.push('water')
  if(a.slimes)order.push('rock')
  order.push('gold')
  if(k>=2&&k%2===0)order.push('gold')
  for(let i=1;i<Math.min(4,1+Math.floor((k+2)/7));i++){
   const heat=k<6||rng()<.52
   order.push(heat?'lava':'slime')
   order.push(heat?'water':'rock')
   if(k>=18&&rng()<.61)order.push('lava','water')
   order.push('gold')
  }
  if(k===3||k===5)order.push('lava','water','gold')
  for(let j=0;j<order.length;j++){
   const m=Math.min(...a.tubes.map(q=>q.length)),places=a.tubes.filter(q=>q.length===m)
   const o=order[j]
   places[Math.floor(rng()*places.length)].push(o)
   if(o==='gold')a.needed++
  }
  if(k===1)a.tubes[order.length%2].push('lava')
  a.height=Math.max(...a.tubes.map(q=>q.length))
 }
 function pinResult(a,thing){
  let {lava,slimes,coins,vault}=a,err=''
  if(thing==='gold'){
   if(lava>0||slimes>0)err=lava>0?'金幣被岩漿吞了':'怪物搶走金幣了'
   else coins++
  }
  if(thing==='water')lava--
  if(thing==='rock')slimes--
  if(thing==='lava'&&++lava>0&&coins)err='先把槽裡的金幣送下去'
  if(thing==='slime'&&++slimes>0&&coins)err='先送金幣，別讓怪物搶走'
  if(thing==='open'){
   if(lava>0||slimes>0)err='危險！不能直接開底門'
   else{vault+=coins;coins=0}
  }
  return {lava,slimes,coins,vault,err}
 }
 function pinHint(a){
  if(a.coins)return -1
  let seen=new Set()
  function search(p){
   if(p.coins)return -1
   const key=p.tubes.map(t=>t.length).join(',')+'|'+p.lava+','+p.slimes
   if(seen.has(key))return -2
   seen.add(key)
   let options=p.tubes.map((q,i)=>({i,q,z:q[0]})).filter(o=>o.z)
   const score=o=>o.z==='gold'?3:o.z==='water'&&p.lava>0||o.z==='rock'&&p.slimes>0?2:o.z==='water'||o.z==='rock'?1:0
   options.sort((l,r)=>score(r)-score(l))
   for(let {z,i} of options){
    let result=pinResult(p,z)
    if(result.err)continue
    result.tubes=p.tubes.map((q,k)=>i===k?q.slice(1):q)
    if(result.coins){
     result.vault+=result.coins;result.coins=0
     if(result.vault===a.needed)return i
    }
    if(search(result)!==-2)return i
   }
   return -2
  }
  return search(a)
 }
 function pull(a,i){
  if(a.drop||a.end)return
  let token=i===-1?'open':a.tubes[i][0]
  if(!token)return
  if(i===-1&&!a.coins&&a.lava<=0&&a.slimes<=0){toast('先拉下金幣，再送給小白');return}
  a.hint=0;a.ttl=0;a.used++
  if(i>=0)a.tubes[i].shift()
  a.drop={i,token,time:0,duration:i===-1?.433:.388,count:a.coins}
  tone(307+i*36,.077)
 }
 function material(which,x,y,r,phase,moving=false){
  switch(which){
   case 'gold':
    for(let j=0;j<3;j++){
     let u=x+(j-1)*r*.613,v=y+(j===1?-.162:.13)*r
     disk(u,v+r*.15,r*.493,'#c0661d');disk(u,v,r*.493,'#ffe06b')
     disk(u,v,r*.346,'#f29c16');rect(u-1,v-r*.224,3,r*.455,'#fff588')
    }break
   case 'rock':
    poly('#5b6183',[x-r,y],[x-r*.46,y-r*.68],[x+r*.55,y-r*.73],[x+r,y+.3*r],[x+.43*r,y+.75*r],[x-.55*r,y+.65*r])
    poly('#a7b4c7',[x-r,y],[x-r*.46,y-r*.68],[x+r*.55,y-r*.73],[x+.162*r,y+.17*r])
    poly('#d1d5e8',[x-r*.58,y-r*.19],[x-r*.43,y-r*.58],[x+.17*r,y-r*.61]);break
   case 'slime':
    sprite(c,9,x,y+r*.69,r*.127);break
   default:{
    const water=which==='water',color=water?'#1caafa':'#f04a25',light=water?'#91fdff':'#ffcd34'
    if(!moving){
     rounded(x-r*1.19,y-r*.48,r*2.38,r*1.06,color,4)
     for(let j=-3;j<=3;j++)disk(x+r*j*.325,y-r*.447+r*.095*Math.sin(phase*5+j),r*.237,j%2?light:color)
     rounded(x-r*.87,y-.16*r,.664*r,.22*r,light,2)
    }else for(let j=0;j<6;j++)disk(x+Math.sin(j+phase*6)*r*.41,y-r*j*.244,r*(.326+.125*(j%2)),j%2?light:color)
   }
  }
 }

 function pins(a,dt){
  const n=a.tubes.length,short=H<380
  let topY=H<397?43:115,bottom=H-(short?48:57)
  let u=Math.min(W-25,486),x=(W-u)*.5,w=u/n,h=bottom-topY
  let chute=topY+h*.454,floor=topY+h*.758,baseY=topY+h*.949
  let rh=Math.min((chute-topY-9)/a.height,w*.65)
  let size=Math.min(rh*.504,w*.294)
  if(a.drop){
   let d=a.drop;d.time+=dt
   if(d.time>=d.duration){
    let result=pinResult(a,d.token)
    Object.assign(a,result);a.drop=null
    if(a.err)finish(false,a.err)
    else{
     const bank=d.token==='open',metal=bank||d.token==='gold'
     sparkle(W/2,bank?baseY:floor-16,metal?'#ffe55e':'#c4f6ff')
     if(metal)F.sound('coin',.65);else F.sound('chip',.78)
     if(bank&&a.vault>=a.needed)finish(true,a.n%8===0?'下一道門開了！':'小白安全了！')
    }
   }
  }
  top(a,'救出小白　'+a.vault+' / '+a.needed+' 枚','#9fffe3')
  if(H>=397){
   let half=u/2
   for(let i=0;i<2;i++){
    let xx=x+i*half,y=74
    card(xx-2,y-21,half-1,42,'#232143d9','#23244580',10)
    material(i?'rock':'water',xx+half*.157,y,Math.min(13,w*.177),a.age)
    fit(i?'石頭壓怪物':'用水滅岩漿',xx+half*.616,y,13.5,half*.591,'#fff9c1')
   }
  }
  card(x-5,topY-5,u+10,h+10,'#625582','#2e2550',13)
  card(x,topY,u,h,'#292341','#191b33')
  function pin(i,xx,y,ww){
   let hint=a.hint>0&&a.hintPin===i
   let d=a.drop?.i===i,sink=d?Math.sin(Math.min(1,a.drop.time/.25)*pi)*.216*ww:0
   const xx1=xx+(i===-1||i%2===0?-sink:sink),v=short?7:11
   if(hint){c.globalAlpha=.5+.2*Math.sin(a.age*9);rounded(xx-5,y-v-5,ww+10,v*2+10,'#70fff9',v);c.globalAlpha=1}
   rounded(xx1,y-4,ww,11,'#47192c',4)
   rounded(xx1,y-6,ww,10,hint?'#9fffd7':'#ffab29',4)
   rounded(xx1+2,y-5,ww-4,3,'#fff297',2)
   let knob=i===-1?xx1+ww-4:xx1+ww/2
   disk(knob,y+1,v+3,'#5c3041');disk(knob,y-1,v+1,hint?'#d6ffce':'#ffd757')
   disk(knob,y-1,v*.48,'#bf5d18')
  }
  a.tubes.forEach((q,i)=>{
   let xx=x+i*w,u=xx+w/2
   rounded(xx+3,topY+3,w-6,chute-topY-10,'#413866',6)
   let fall=a.drop?.i===i?(1-Math.min(1,a.drop.time/.251))**2*rh:0
   for(let j=0;j<q.length;j++){
    let v=chute-8-rh*(j+.54)-fall
    c.globalAlpha=j?.772:1
    rounded(xx+6.5,v-rh*.479,w-13,rh*.938,j?'#352f53':'#181837',5)
    material(q[j],u,v,size,a.age+i)
   }
   c.globalAlpha=1
   if(q.length||a.drop?.i===i){
    pin(i,xx+2,chute,w-4)
    zone(xx,topY,w,chute-topY+14,()=>pull(a,i))
   }else A.text('✓',u,chute-32,18,'#7becce')
  })
  let x0=x+8,x1=x+u-8
  poly('#483f6b',[x0,chute+10],[x0+u*.225,floor-22],[x0,floor-22])
  poly('#483f6b',[x1,chute+10],[x1-u*.225,floor-22],[x1,floor-22])
  let stuff=[]
  for(let i=0;i<Math.abs(a.lava);i++)stuff.push(a.lava>0?'lava':'water')
  for(let i=0;i<Math.abs(a.slimes);i++)stuff.push(a.slimes>0?'slime':'rock')
  for(let i=0;i<a.coins;i++)stuff.push('gold')
  let slot=Math.min(u*.21,u*.59/Math.max(1,stuff.length)),ry=floor-Math.min(40,h*.097)
  for(let j=0;j<stuff.length;j++){
   material(stuff[j],W/2+(j-(stuff.length-1)/2)*slot,ry,Math.min(slot*.344,h*.063),a.age+j)
  }
  let advice=a.coins?'拉底門，把金幣送下去':a.lava>0?'用水澆熄 '+a.lava+' 團岩漿':a.slimes>0?'用石頭壓住 '+a.slimes+' 隻怪物':'安全了！拉金幣進來'
  if(h>271)fit(advice,W/2,chute+Math.min(38,h*.092),14,u*.69,a.lava>0||a.slimes>0?'#ff9b82':'#a4ffdd')
  pin(-1,x+6,floor,u-12)
  zone(x-6,floor-21,u+12,bottom-floor+25,()=>pull(a,-1))
  sprite(c,0,W*.5,baseY,Math.min(4,h/85))
  for(let j=0;j<a.vault;j++)sprite(c,8,W*.5+(j%2===0?-1:1)*(u*.179+Math.floor(j/2)*18),baseY-2,2)
  if(a.drop){
   const d=a.drop,k=Math.min(1,d.time/d.duration),bank=d.i===-1
   let u=bank?W*.5:mix(x+w*(d.i+.5),W/2,k*k)
   let v=bank?mix(ry,baseY-15,k*k):mix(chute-rh*.51,ry,k*k)
   material(bank?'gold':d.token,u,v,Math.max(9,size),a.age,true)
  }
  if(!a.end&&h<=271&&a.ttl<=0)A.pill(advice,W/2,bottom-4,11,'#fff8be')
 }

 function towerStart(a,rng){
  a.power=5+Math.min(36,a.n);a.pillar=[[],[],[]];a.swing=null;a.keys=0;a.cleared=0
  let h=a.levels=Math.min(4,2+Math.floor((a.n+2)/7)),f=a.power
  let open=0
  for(let j=0;j<h*3;j++){
   let pool=a.pillar.filter(q=>q.length<h)
   let q=pool[Math.floor(rng()*pool.length)]
   let kind='monster',value=Math.max(1,Math.floor(f*(.38+.595*rng())))
   if(j===h*3-1){kind='dragon';value=Math.max(1,f-1)}
   else if(a.n>2&&j===Math.floor(h*1.45))kind='sword'
   else if(a.n>=5&&j===2){kind='key';open++}
   else if(j===h*3-3&&open){kind='lock';open--}
   q.push({kind,value})
   f+=kind==='sword'?f:value
  }
  a.total=3*h
 }
 function assault(a,index){
  let q=a.pillar[index],enemy=q[0]
  if(!enemy||a.swing||a.end)return
  if(enemy.kind==='lock'&&!a.keys){toast('先打倒帶著鑰匙的守衛');tone(178);return}
  const fail=enemy.kind!=='sword'&&a.power<=enemy.value
  a.swing={index,age:0,enemy,fail};tone(264,.046)
 }
 function hitMonster(a,x,y){
  let {index,enemy,fail}=a.swing
  a.swing=null
  if(fail){F.sound('boom',.59);finish(false,'戰力不夠，先找弱的！');return}
  a.pillar[index].shift()
  let plus=enemy.kind==='sword'?a.power:enemy.value
  a.power+=plus;a.cleared++
  if(enemy.kind==='key')a.keys++
  if(enemy.kind==='lock')a.keys--
  sparkle(x,y,'#ffd351',14);F.sound(enemy.kind==='dragon'?'boom':'chip',.72);tone(384+a.cleared*29,.1)
  a.floatGold={x,y,plus,age:0}
  if(a.cleared===a.total)finish(true,'奪回 '+exact(a.power)+' 戰力！')
  else if(!a.pillar.some(([v])=>v&&(v.kind==='sword'||v.value<a.power&&(v.kind!=='lock'||a.keys))))finish(false,'寶劍留到後面再拿！')
 }

 function beast(q,x,y,u,n,tick){
  // Upright dragon, sentry and blobs have distinct silhouettes on a tiny screen.
  const boss=q.kind==='dragon',guard=q.kind==='lock'||q.kind==='key'
  const colors=[['#43cf92','#1d9777'],['#76cef2','#4579cc'],['#d888ff','#9442bb'],['#ff9770','#c74664']]
  let [skin,shade]=boss?['#ff7050','#c43652']:guard?['#ffd95a','#c3913f']:colors[(q.value+n)%4]
  c.save();c.translate(x,y);c.scale(u,u)
  const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
  if(boss){
   for(let d of [-1,1]){
    c.save();c.scale(d,1)
    let yy=-9+Math.sin(tick*6)
    poly('#25143e',[3,-6],[10,yy-1],[11,-4],[9,-4],[8,-1],[4,-2])
    poly('#ae3c4e',[4,-5],[9,yy+.25],[10,-5],[8,-5],[7,-3],[4,-4])
    r(3,-11,2,4,'#ffdd85');r(5,-12,1,3,'#ffbc4f')
    c.restore()
   }
  }
  let edge='#201939'
  r(-5,-8,10,8,edge);r(-6,-6,12,5,edge)
  r(-4,-7,8,6,skin);r(-5,-5,10,3,skin);r(-4,-2,8,1,shade)
  if(!guard&&!boss){r(-3,-6,2,1,'#ffffec');r(-4,-5,1,1,'#eafff7')}
  if(guard){r(-5,-9,10,2,edge);r(-4,-10,8,3,'#baa5df');r(-4,-8,8,1,'#655990');r(-1,-11,2,4,'#e1d3f7')}
  r(-3,-5,2,2,edge);r(1,-5,2,2,edge)
  r(-2.9,-4.9,.86,.86,'white');r(1.06,-4.9,.86,.86,'white')
  if(boss){r(-4,-6,3,1,'#761e40');r(1,-6,3,1,'#761e40');r(-2,-2,4,1,'#8f1434');r(-2,-2,1,1.5,'white');r(1,-2,1,1.5,'white')}
  c.restore()
 }
 function towers(a,dt){
  let short=H<370
  top(a,'戰力 '+exact(a.power)+'  ·  '+a.cleared+'/'+a.total,'#fdf39e')
  let width=Math.min(W-14,497),left=(W-width)/2,w=width/3
  let bottom=H*(short?.806:.771),h=Math.min((bottom-(H>=397?121:54))/a.levels,w*1.23)
  let heroY=H*.938
  rect(-bleed.left,bottom-1,bleed.w,H-bottom+bleed.bottom+1,'#3e3553')
  for(let i=0;i<W;i+=52)rect(i+2,bottom+4,47,9,'#635570')
  if(H>=397){
   const text=a.n<=2?'每座塔最下面的怪物可以挑戰':a.n<5?'寶劍翻倍，最後再拿更划算':'先搶鑰匙再開鎖，寶劍能翻倍'
   A.pill(text,W*.5,74,Math.min(14,W*.045),'#fff4be')
  }
  const pos=(i,j)=>[left+w*(i+.5),bottom-h*(j+.5)]
  for(let i=0;i<3;i++){
   let q=a.pillar[i],xx=left+i*w,yy=bottom-h*q.length
   if(q.length){
    rect(xx+4,yy-7,w-8,h*q.length+6,'#282543')
    rect(xx+4,yy-9,w-9,6,'#856a8e')
    for(let z=0;z<4;z++)rect(xx+4+z*(w-8)/4,yy-14,w*.154,9,'#514560')
   }
   for(let j=0;j<q.length;j++){
    let b=q[j],y=bottom-h*(j+1),[u,v]=pos(i,j),strong=b.value>=a.power&&!['sword'].includes(b.kind)
    let boss=b.kind==='dragon',key=b.kind==='key',lock=b.kind==='lock'
    let disabled=j>0||lock&&!a.keys
    card(xx+7,y+3,w-14,h-8,disabled?'#48446c':strong?'#922e56':'#126b66','#20193c',4)
    let k=clamp(Math.min(w*.044,h*(short?.035:.038)),1.34,4.8)
    if(disabled)c.globalAlpha=.786
    if(b.kind==='sword'){
     sprite(c,2,u,v+h*.092,k)
     fit('寶劍 ×2',u,y+h*.766,14,w-16,'#ffdf76')
    }else{
     let bob=Math.sin(a.age*4+i+j)*(j?1:2.44)
     let zx=boss?Math.min(w*.036,h*.037):k*1.17
     beast(b,u,v+.104*h+bob,zx,a.n,a.age)
     if(key||lock){
      let icon=key?'鑰匙':'鎖'
      A.pill(icon,xx+w*.762,y+h*.219,Math.min(11,h*.233),key?'#ffeb64':'#cfd3ed','#21183df0',4)
     }
     fit(exact(b.value),u,y+h*.757,Math.min(h*.274,18),w-21,strong&&!disabled?'#ffd0d8':'#f9faff')
    }
    c.globalAlpha=1
    if(j>0)rect(xx+7,y+h-6,w-14,3,'#ac86a1')
   }
   if(!q.length)label('✓',xx+w/2,bottom-26,24,'#99ffbc')
   else zone(xx,yy-12,w,h*q.length+21,()=>assault(a,i))
  }
  let x=W*.5,y=heroY,unit=Math.min(4.86,H*.00591)
  if(a.swing){
   let hit=a.swing
   hit.age+=dt
   let k=Math.min(1,hit.age/.331),[u,v]=pos(hit.index,0)
   x=mix(x,u,k);y=mix(y,v+unit*5,k)-Math.sin(pi*k)*Math.min(101,H*.217)
   if(k>=1)hitMonster(a,u,v)
  }
  sprite(c,0,x,y,unit)
  sprite(c,2,x+unit*7.94,y-2,unit*.712)
  if(!a.swing){
   A.pill(a.keys?'鑰匙 ×'+a.keys:'勇者',W*.206,H*.886,short?11:13,'#fff0a6')
   A.pill(exact(a.power),W*.809,H*.886,short?12:16,'#ffea6b')
   if(!short&&a.ttl<=0)A.text('從底層打起，戰力要比怪物高',W/2,H-18,Math.min(W/22,14))
  }
  if(a.floatGold){
   const f=a.floatGold
   f.age+=dt;c.globalAlpha=Math.min(1,(.624-f.age)*4)
   label('+'+A.fmt(f.plus),f.x,f.y-f.age*83,18,'#ffdd63')
   c.globalAlpha=1;if(f.age>.61)a.floatGold=null
  }
 }

 function bottleStart(a,rng){
  const colors=Math.min(6,2+Math.floor(a.n/2)),full=Array.from({length:colors},(_,i)=>[i,i,i,i])
  let best=-1
  // Reverse only steps that can legally pour back. Keep the most mixed board
  // of four candidates and its known route, so there's always a solution.
  for(let attempt=0;attempt<4;attempt++){
   let items=[...full.map(q=>q.slice()),[],[]],prev=-1,back=[]
   for(let j=0;j<colors*11+7;j++){
    let choices=[]
    for(let i=0;i<items.length;i++){
     let src=items[i]
     if(!src.length||src.length>1&&src.at(-1)!==src.at(-2))continue
     for(let h=0;h<items.length;h++){
      let dest=items[h]
      if(i===h||dest.length>=4||!dest.length&&src.length===1||i===prev)continue
      choices.push([i,h])
      if(dest.length&&src.at(-1)!==dest.at(-1))choices.push([i,h],[i,h])
     }
    }
    if(!choices.length)break
    let [i,h]=choices[Math.floor(rng()*choices.length)]
    prev=h;back.push([h,i]);items[h].push(items[i].pop())
   }
   const mix=items.reduce((sum,q)=>sum+q.filter((v,i)=>i>0&&q[i-1]!==v).length,0)
   if(mix>best){a.vials=items;a.guide=back.reverse();best=mix}
  }
  a.history=[];a.pouring=null;a.chosen=-1
 }
 function solved(q){return !q.length||q.length===4&&q.every(x=>x===q[0])}
 function pour(a,i){
  if(a.pouring||a.end)return
  let to=a.vials[i],from=a.vials[a.chosen]
  if(from===to){a.chosen=-1;return}
  if(!from){if(to.length){a.chosen=i;tone(447,.058)}return}
  if(to.length===4||to.length&&to.at(-1)!==from.at(-1)){
   a.chosen=i;tone(173,.089);toast(to.length===4?'滿了，找別瓶':'只能倒進同色或空瓶');return
  }
  if(a.history.length>=240)a.history.shift()
  a.history.push(a.vials.map(q=>q.slice()))
  a.pouring={src:a.chosen,to:i,color:from.pop(),t:0}
  a.ttl=0;a.chosen=-1;tone(552,.085);update()
 }
 function water(a,dt){
  let v=a.vials,k=Math.ceil(v.length/2),short=H<390
  let w=Math.min((W-8)/(k+.11),104),u=Math.min(w*.675,(H-89)/4.3)
  let topY=H<397?50:Math.max(123,H*.157),zoneH=Math.min((H-55-topY)/2,u*3.54)
  let h=zoneH*.766,unit=(h-10)/4
  const spot=i=>[W/2+(i%k+.5-(i<k?k:v.length-k)/2)*w,topY+(i<k?0:zoneH)]
  let q=a.pouring
  if(q&&(q.t+=dt)>=.278){
   let bottle=v[q.to]
   bottle.push(q.color)
   const [x,y]=spot(q.to)
   const ok=solved(bottle)
   sparkle(x,y+h-bottle.length*unit,palette[q.color],ok?13:4)
   if(ok)F.sound('coin',.76)
   tone(ok?813:664,.084)
   a.pouring=q=null;update()
   if(v.every(solved))finish(true,'調出完美的顏色！')
  }
  top(a,'已分好 '+v.filter(q=>q.length&&solved(q)).length+' / '+(v.length-2)+' 瓶')
  for(let row=0;row<2;row++){
   let y=topY+row*zoneH+h,span=k*w*.99
   card(W/2-span/2,y+2,span,9,'#835553','#402e4d',3)
  }
  for(let i=0;i<v.length;i++){
   let b=v[i],[x,y]=spot(i)
   const origin=y,ok=b.length&&solved(b)
   if(i===a.chosen)y-=Math.min(16,.142*h)
   if(q&&q.src===i)y-=14*Math.sin(q.t/.278*pi)
   let trim=i===a.chosen?'#ffe25f':ok?'#96ff88':'#f2fafa'
   rounded(x-u/2-3,y-2,u+6,h+6,trim,Math.min(13,h*.15))
   rounded(x-u/2,y,u,h,'#2b2c55',10)
   for(let j=0;j<b.length;j++){
    let head=y+h-4-(j+1)*unit
    rounded(x-u/2+3,head,u-6,Math.max(2,unit-.45),palette[b[j]],3)
    rounded(x-u/2+4,head,u-8,2.4,'#ffffff70',2)
    // Tiny shape codes keep adjacent colors distinct.
    let col=b[j],r=Math.min(5,unit*.224),yy=head+unit*.49
    c.save();c.translate(x,yy);if(col===1||col===4)c.rotate(pi*.25)
    if(col===0)disk(0,0,r,'#50194d9a')
    else if(col===1||col===2)rect(-r,-r,r*2,r*2,'#20205091')
    else if(col===3)poly('#146339ba',[0,-r*1.38],[r,r],[-r,r])
    else{c.fillStyle='#432858d4';c.fillRect(-r*1.19,-1,r*2.38,2);c.fillRect(-1,-r*1.19,2,r*2.38)}
    c.restore()
   }
   rect(x-u/2+5,y+5,3,h-14,'#ffffff57')
   rounded(x-u/2-6,y-3,u+12,6,trim,3)
   if(ok)label('✓',x,y+h*.44,Math.min(26,u*.54),'white')
   zone(x-w/2,origin-Math.min(23,h*.165),w,h+26,()=>pour(a,i))
  }
  if(q){
   let [x,y]=spot(q.src),[u,vv]=spot(q.to),t=q.t/.278
   for(let i=0;i<7;i++){
    let k=clamp((t-i*.021)*1.2,0,1)
    disk(mix(x,u,k),mix(y-8,vv-8,k)-Math.min(91,H*.101)*Math.sin(pi*k),6-i*.45,palette[q.color])
   }
  }
 }

 // Preview the next gate above this one. Each seeded parade has a reachable crowd target.
 function paradeStart(a,rng){
  a.power=a.n+3;a.gates=[];a.step=0;a.crossing=null;a.recruits=0;a.required=a.n<6?0:a.n<23?1:2
  let p=a.power
  const count=Math.min(7,4+Math.floor(a.n/8))
  for(let j=0;j<count;j++){
   let m=2+Math.floor(rng()*2),q=Math.round(p*(m-1)*(.54+rng()*.913))
   let gates=[{type:'×',v:m},{type:'+',v:q}]
   if(a.n>=5&&j%3===2)gates=[{type:'−',v:Math.ceil(p*(.26+.47*rng()))},{type:'÷',v:2}]
   if(a.n>=10&&j===1)gates=[{type:'+',v:p+1},{type:'×',v:2}]
   if(a.n>=15&&j===count-1&&j%3===2)gates=[{type:'×',v:3},{type:'+',v:2*p+Math.floor(p*.05)}]
   if(rng()<.5)gates.reverse()
   p=Math.max(...gates.map(g=>through(p,g)));a.gates.push(gates)
  }
  // Two chances to pick up each missing drummer. Keep the best possible
  // crowd for every number of rescued performers, including the hard choices.
  if(a.required){
   let chances=a.required+1
   for(let j=0;j<chances;j++){
    const row=Math.floor(j*(count-1)/chances)+1
    a.gates[row][Math.floor(rng()*2)].star=true
   }
   let best=[a.power]
   for(let pair of a.gates){
    const next=[]
    for(let i=0;i<best.length;i++)for(let g of pair){
     let index=Math.min(a.required,i+Number(!!g.star))
     next[index]=Math.max(next[index]||0,through(best[i],g))
    }
    best=next
   }
   p=best[a.required]
  }
  a.target=Math.max(1,Math.floor(p*(a.n<6?.826:a.n<17?.894:.931)))
 }
 function through(n,g){
  if(g.type==='×')return n*g.v
  if(g.type==='÷')return Math.floor(n/g.v)
  return g.type==='+'?n+g.v:Math.max(0,n-g.v)
 }
 function chooseGate(a,i){
  if(a.crossing||a.end||!a.gates[a.step])return
  a.crossing={i,time:0,prev:a.power}
  tone(372)
 }
 function parade(a,dt){
  const short=H<385,x=W/2,w=Math.min(W*.93,502),lineY=H>=397?Math.max(196,H*.421):H*.407,h=H*.145
  let k=0,dir=0
  if(a.crossing){
   const u=a.crossing
   u.time+=dt
   k=clamp(u.time/.591,0,1);dir=u.i?1:-1
   if(k>.52&&!u.paid){
    u.paid=true
    let gate=a.gates[a.step][u.i]
    a.power=through(a.power,gate)
    if(gate.star){
     a.recruits++;tone(890,.187)
     toast('救回鼓手！　★ '+a.recruits,1.052)
    }
    sparkle(x+dir*w*.201,H*.576,a.power>=u.prev?'#ffdd48':'#ff6d81',15)
    F.sound(a.power>=u.prev?'coin':'chip',.8)
   }
   if(k>=1){
    a.crossing=null;a.step++;k=0
    if(a.step===a.gates.length||a.power<=0){
     let all=a.recruits>=a.required
     finish(all&&a.power>=a.target,!all?'漏了鼓手！找有 ★ 的門':exact(a.power)+' / '+exact(a.target)+' 人')
    }
   }
  }
  const pathWidth=y=>w*(.34+y/H*.737)
  const Y=short?35:H*.107,X0=pathWidth(Y)*.5
  poly('#44467d',[x-X0,Y],[x+X0,Y],[x+w*.616,H],[x-w*.616,H])
  poly('#657292',[x-X0+4,Y],[x+X0-4,Y],[x+w*.6,H],[x-w*.6,H])
  for(let j=0;j<18;j++){
   let z=((j/18+.107*k)%1)**1.53,yy=mix(Y,H,z)
   for(let d of [-1,1]){
    let u=x+d*pathWidth(yy)*.517
    rect(u-4,yy,8,3+7*z,j%2?'#ffce48':'white')
   }
   rect(x-1.4,yy,2+2*z,3+z*5,'#ffffff84')
  }
  top(a,'目標 '+exact(a.target)+' 人　'+Math.min(a.gates.length,a.step+1)+'/'+a.gates.length,'#ffef9d')
  function pair(index,y,size,live){
   const row=a.gates[index]
   if(!row)return
   row.forEach((g,i)=>{
    let loss=g.type==='−'||g.type==='÷',hot=a.crossing?.i===i&&live
    let width=w*.455*size,hgt=h*size,x0=x+(i?.011:-.011)*w-(i?0:width),yy=y-hgt*.5
    let color=loss?i?'#a62352':'#de3c36':i?'#843fda':'#177edb'
    card(x0,yy,width,hgt,hot?'#17ac7f':color,'#2d2757',7)
    rounded(x0+3,yy+2,width-6,3,loss?'#ff938d':'#a2fffb')
    for(let u of [x0,x0+width-3])rect(u,yy+4,3,hgt+6,loss?'#ffc579':'#65ecff')
    fit(g.type+exact(g.v),x0+width/2,y,Math.min(35*size,hgt*.58),width-7,'#fff')
    if(g.star){
     const r=Math.min(14,hgt*.293),sx=x0+(i?width-6:6)
     disk(sx,yy+4,r+1,'#a34516');disk(sx,yy+3,r,'#ffe27b')
     A.text('★',sx,yy+3,1.55*r,'#c44a24')
    }
    if(live)zone(x0-1,yy-7,width+2,hgt+19,()=>chooseGate(a,i))
   })
  }
  const roll=clamp((k-.512)/.488,0,1)
  if(a.step===a.gates.length-1)A.pill('會場入口',x,H*.197,13,'#fff8b1')
  else pair(a.step+1,mix(H>=397?Math.max(114+h*.319,H*.209):H*.208,lineY,roll),mix(.588,1,roll),false)
  if(roll<.98){
   c.globalAlpha=1-roll
   pair(a.step,lineY+roll*H*.176,1+roll*.14,true)
   c.globalAlpha=1
  }
  const qty=Math.min(71,a.power),cols=Math.max(2,Math.ceil(Math.sqrt(qty*1.43))),rows=Math.ceil(qty/cols)
  const pitch=Math.min(w*.61/cols,H*.243/Math.max(3,rows),45)
  let jump=Math.sin(pi*k),cx=x+dir*jump*w*.207,cy=H*.742-jump*H*.212
  let unit=clamp(pitch/15,short?.842:1.24,3.14)*(1-.273*jump)
  for(let j=0;j<qty;j++){
   let r=Math.floor(j/cols),n=Math.min(cols,qty-r*cols),gx=(j%cols-(n-1)/2)*pitch*(1-jump*.34)
   let u=cx+gx,v=cy+(r-(rows-1)/2)*pitch*.742+Math.sin(a.age*9+j)*2
   sprite(c,0,u,v,unit)
  }
  A.pill(exact(a.power)+' 人',x,H*.928,17,'#ffeb6a')
  if(a.required&&!a.end){
   const all=a.recruits>=a.required
   A.pill(all?'鼓手到齊！':'走 ★ 門救鼓手　'+a.recruits+' / '+a.required,x,lineY+h*.5+(short?18:24),short?11:13,all?'#87ffc3':'#ffe34e')
  }else if(!a.crossing&&a.step===0&&H>419)A.pill('點中間的門帶隊前進',x,lineY+h*.5+26,12,'white')
 }

 // A chain of islands forms one stop on the way to the cloud train.
 function train(x,y,side){
  const u=clamp(Math.min(W*.0087,H*.0048),1.3,4),h=side?-1:1
  c.save();c.translate(x,y);c.scale(h*u,u)
  const R=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)}
  R(0,-3,69,3,'#3e2b53')
  R(2,-4,67,1,'#ffda82')
  for(let j=0;j<2;j++){
   let d=j*32+1
   R(d,-21,31,16,'#332145')
   R(d+1,-20,29,14,j?'#317bc2':'#df4453')
   R(d+1,-9,29,2,'#ffc55d')
   R(d+1,-22,29,3,'#5d4769')
   R(d+3,-23,25,2,'#ffecbd')
   for(let i=0;i<3;i++){
    R(d+3+9*i,-18,7,7,'#31264c')
    R(d+4+9*i,-17,5,5,'#c2f6fc')
    if(i===1&&j===0){
     R(d+12,-14,7,3,'#ffaa51');R(d+12,-16,1,2,'#ffaa51')
     R(d+18,-16,1,2,'#ffaa51');R(d+13,-13,1,1,'#32182d');R(d+16,-13,1,1,'#32182d')
    }
   }
   for(let i of [7,23]){disk(d+i,-4,3,'#322243');disk(d+i,-4,1.45,'#9394a0')}
  }
  R(-1,-15,2,3,'#ffca46')
  R(-4,-11,5,3,'#352341')
  c.restore()
 }
 function jumpStart(a,rng){
  a.isles=[];a.air=0;a.misses=0;a.slide=0;a.lost=0
  let count=4+Math.min(2,Math.floor((a.n-1)/10))
  for(let i=0;i<count;i++){
   a.isles.push({
    x:.485+rng()*.292,
    w:Math.max(.125,.238-.0041*a.n-.019*rng()),
    y:.61+(rng()-.5)*.134,
    wave:a.n>=6&&(i+a.n)%3!==0?.028+.031*rng():0,
    phase:rng()*pi*2
   })
  }
 }
 function aimJump(a,g,time){
  return g.x+Math.sin(g.phase+time*(1.63+Math.min(1.1,a.n*.041)))*g.wave
 }
 function jump(a,dt){
  let origin=.153,startH=.64,small=H<412
  let sky=['','#e3a8ff23','#fd5a5237','#765df83e'][Math.min(3,Math.floor((a.n-1)/8))]
  if(sky)rect(-bleed.left,-bleed.top,bleed.w,bleed.h,sky)
  let g=a.isles[a.step],last=a.step===a.isles.length-1
  const travel=.565
  let target=aimJump(a,g,a.age),zoneW=g.w*.5+Math.min(.052,a.misses*.016)
  if(a.hold){
   a.charge+=dt*a.dir*Math.min(1.061,.583+.011*a.n)/(1+.11*Math.min(3,a.misses))
   if(a.charge>=1||a.charge<=0){a.dir=-a.dir;a.charge=clamp(a.charge,0,1)}
  }
  if(a.air){
   a.air+=dt
   if(a.air>=travel&&!a.lost){
    if(Math.abs(origin+a.dist-target)<=zoneW){
     a.touch=target;a.offset=origin+a.dist-target
     sparkle(target*W,g.y*H,'#fff469',14)
     let center=Math.abs(a.offset)<.035
     a.combo=center?a.combo+1:0
     toast(center?'正中！  ×'+a.combo:'跳到了！',.72)
     F.sound('coin')
     a.slide=.53;a.air=0;a.misses=0
     if(last)finish(true,'趕上第 '+a.n+' 站！')
    }else{
     a.lost=1;a.combo=0
     tone(183,.14);toast(origin+a.dist<target?'差一點，再多蓄一點力！':'跳過頭了，早一點放手！')
    }
   }
   if(a.lost&&a.air>travel+.34){
    a.lost=0;a.air=0;a.misses++;a.charge=0
   }
  }
  if(a.slide&&!a.end){
   a.slide=Math.max(0,a.slide-dt)
   if(!a.slide){
    a.charge=0;a.step++;g=a.isles[a.step];target=aimJump(a,g,a.age)
    zoneW=g.w*.5;last=a.step===a.isles.length-1
   }
  }
  const slide=a.slide?A.smooth(1-a.slide/.53):0
  let dx=a.slide?(a.touch-origin)*slide:0,dy=(startH-g.y)*slide
  let y=H*startH,fy=g.y*H
  let arc=Math.min(H*.269,W*.57)
  function island(x,y,w,final){
   cliff(x-w/2,y,w)
   if(final){
    cliff(x+w/2-3,y,W+bleed.right-x-w*.5+5)
    train(x+w*.41,y,false)
    flag(x-w*.31,y)
   }
   else{
    let u=H<380?2:3
    sprite(c,8,x,y-14+Math.sin(a.age*4)*4,u)
   }
  }
  let oldX=W*(origin-dx)
  cliff(oldX-W*.158-bleed.left,y+dy*H,W*.295+bleed.left)
  if(a.slide){
   cliff(W*(a.touch-dx-mix(g.w/2,.158,slide))-slide*bleed.left,fy+dy*H,W*mix(g.w,.295,slide)+slide*bleed.left)
   if(last){
    cliff(W*(a.touch-dx+g.w*.5)-3,fy+dy*H,W)
    train(W*(a.touch-dx+g.w*.41),fy+dy*H,false)
    flag(W*(a.touch-dx-g.w*.31),fy+dy*H)
   }else{
    let next=a.isles[a.step+1]
    island(W*(aimJump(a,next,a.age)+1-slide),next.y*H,next.w*W,a.step+2===a.isles.length)
   }
  }else island(target*W,fy,zoneW*2*W,last)
  let u=clamp(a.air/travel,0,1),catX=(origin+(a.slide?a.dist:a.dist*u||0)-dx-(a.slide?a.offset*slide:0))*W
  let catY=a.slide?fy+dy*H:mix(y,fy,u)-4*u*(1-u)*arc
  if(a.lost)catY+=Math.pow((a.air-travel)/.34,1.5)*H*.55
  const size=Math.round(clamp(Math.min(W/94,H/93),2,5))
  if(a.hold){
   let power=a.charge*.835
   for(let j=1;j<=12;j++){
    let q=j/12,x=W*(origin+q*power),v=mix(y,fy,q)-4*q*(1-q)*arc
    disk(x,v-2,j===12?5:2.2,j===12?'#ffca2c':'#fffbd3')
   }
  }
  sprite(c,0,catX,catY-(a.hold?0:Math.sin(a.age*5)*2),size)
  top(a,'月台 '+(a.step+1)+' / '+a.isles.length+(last?'　終點旗':'　接住金幣'),'#fff095')
  let by=H-28,bw=Math.min(368,W*.818),bx=W/2-bw/2
  if(!a.end){
   card(bx-4,by-4,bw+8,20,'#252345','#181431',8)
   const p=aimJump(a,g,a.age+travel)
   let ideal=(p-origin)/.835,margin=zoneW/.835
   rounded(bx,by,bw,12,'#454470',5)
   rounded(bx+bw*(ideal-margin),by,2*margin*bw,12,'#66e6a8',4)
   if(a.charge>0)rounded(bx,by,bw*a.charge,12,'#ffd650bf',5)
   rounded(bx+bw*a.charge-3,by-6,6,24,'white',3)
   if(!a.hold&&!a.air&&!a.slide&&a.misses===0)A.pill(g.wave?'月台在移動，對準綠格！':'按住畫面，進綠格就放手',W/2,small?H*.298:H*.775,13,'#fff5c7')
  }
 }

 // Project the intersecting footprints of each new slab onto the two tower axes.
 function blockStart(a,rng){
  a.blocks=[{x:-.5,z:-.5,w:1,d:1,index:0}]
  a.goal=11+Math.min(6,Math.floor(a.n/4))
  a.scraps=[];a.lean=0;a.rng=rng
  nextSlab(a)
 }
 function nextSlab(a){
  a.axis=a.blocks.length%2?'x':'z'
  a.dir=a.rng()>.5?1:-1
  a.shift=-a.dir*(1.02+a.rng()*.136)
  a.speed=.875+.0116*Math.min(a.n,30)+.021*a.blocks.length
  a.speed*=.886+.215*a.rng()
 }
 function placeBlock(a){
  let prev=a.blocks.at(-1),axis=a.axis,span=axis==='x'?'w':'d'
  let offset=a.shift,delta=Math.abs(offset),size=prev[span]
  let plate={...prev,index:a.blocks.length}
  if(delta<.062+.019*size){
   a.combo++
   let wide=a.combo%3===0
   if(wide){
    let more=Math.min(1.13-size,.149)
    plate[axis]-=more*.5;plate[span]+=more
   }
   toast(wide?'連續完美！底座變寬':'完美對齊 ×'+a.combo,.87)
   sparkle(W*.5,H*.483,'#fff8b1',15);F.sound('coin',.61)
  }else{
   a.combo=0
   if(delta>=size){
    finish(false,'掉下去了！差 '+(a.goal-a.blocks.length+1)+' 層')
    return
   }
   let chip={...plate,age:0}
   chip[axis]+=offset<0?offset:size
   chip[span]=delta
   a.scraps.push(chip)
   plate[axis]+=Math.max(0,offset);plate[span]-=delta
   if(plate[span]<.241)toast('連續對準三次能加寬',1.18)
   F.sound('chip',.632)
  }
  a.blocks.push(plate);a.lean=1;a.lock=.147
  tone(345+22*plate.index,.075)
  if(plate.index===a.goal)finish(true,'蓋好 '+a.goal+' 層高塔！')
  else nextSlab(a)
  if(plate.index===1)update()
 }
 function blocks(a,dt){
  const small=H<386
  let count=a.blocks.length-1
  if(a.lock<=0&&!a.end){
   a.shift+=dt*a.speed*a.dir
   if(Math.abs(a.shift)>1.16){a.dir*=-1;a.shift=Math.sign(a.shift)*1.16}
  }
  a.lean=Math.max(0,a.lean-dt*4.7)
  const unit=Math.min(W*.213,H*.247),rise=unit*.246,thick=clamp(H*.056,13,unit*.314)
  let progress=clamp(((Math.min(a.n,32)-1)+count/a.goal)/32,0,1)
  rect(-bleed.left,-bleed.top,bleed.w,bleed.h,'#261252'+Math.floor(99+progress*134).toString(16))
  let rng=A.random(149)
  for(let i=0;i<47;i++){
   let x=W*rng(),y=H*((rng()+.115*progress)%1)
   c.globalAlpha=.68+.32*Math.cos(a.age*2+i)
   rect(x,y,2,2,'#ffffcd')
   if(i%5===0){rect(x-2,y,6,2,'#fffce0');rect(x,y-2,2,6,'#fffce0')}
  }
  c.globalAlpha=1
  let radius=Math.min(W*.093,H*.069,43),my=H>=397?Math.max(H*.22,122+radius):H*.225,mx=W*.743
  disk(mx,my,radius,'#fff3a1')
  for(let i=0;i<4;i++)disk(mx+Math.cos(i*4)*radius*.67,my+Math.sin(i*4)*radius*.63,.16*radius,'#f5cf71')
  if(a.n<Stories.plots[5][1]||count<a.goal)poly('#33205f',[mx,my],[mx+radius*1.1,my-radius*.45],[mx+radius*1.1,my+radius*.56])
  const base=H*(small?.69:.754),shift=Math.max(0,(count+a.lean*-1)*thick-H*.207)
  const center=a.blocks.at(-1)
  let cx=W/2-unit*(center.x+center.w/2-center.z-center.d/2),cy=base+shift
  const colors=['#69e8ee','#7beebb','#b7fb92','#ffd878','#ff9860','#ff7b97','#d38dfa','#8995ff']
  function slab(q,extra=0){
   const h=cy-q.index*thick+extra
   let p=(x,z,lower=0)=>[cx+(x-z)*unit,h+(x+z)*rise+lower]
   let {x,z,w,d,index}=q,u=x+w,v=z+d
   let fill=colors[(index+a.n)%colors.length]
   let top=[p(x,z),p(u,z),p(u,v),p(x,v)]
   let left=[p(x,v),p(u,v),p(u,v,thick+1),p(x,v,thick+1)]
   let right=[p(u,z),p(u,v),p(u,v,thick+1),p(u,z,thick+1)]
   poly(fill,...left);poly('#2c075337',...left)
   poly(fill,...right);poly('#11174f82',...right)
   poly(fill,...top)
   poly('#ffffff34',...top)
   c.lineWidth=1.2;c.strokeStyle='#fff8ee8c';c.closePath();c.stroke()
  }
  const root=a.blocks[0]
  for(let i=-Math.ceil((H+bleed.bottom-cy+rise)/thick);i<0;i++){
   slab({...root,index:i+80},thick*80)
  }
  for(let q of a.blocks)slab(q)
  a.scraps=a.scraps.filter(b=>{b.age+=dt;slab(b,H*b.age*b.age*3);return b.age<.67})
  if(!a.end){
   const q={...center,index:count+1}
   q[a.axis]+=a.shift
   slab(q,-a.lean*thick*.4)
   let lineY=H*(small?.827:.88),bw=Math.min(278,W*.61)
   if(count>0&&a.ttl<=0){
    rounded(W/2-bw*.5,lineY,bw,6,'#241b44',4)
    rounded(W/2-.045*bw,lineY-.9,bw*.09,8,'#fff5a2',3)
    disk(W/2+bw*.421*a.shift,lineY+3,5,'#ffffff')
   }
   if(!count&&H>400)A.pill('對齊就點一下，別讓方塊掉下去！',W/2,Math.max(H*.348,175),13,'#fff5c1')
  }
  top(a,'月亮高塔　'+count+' / '+a.goal+' 層','#ffe66d')
 }
 return {init,primary,release,frame,actionNames}
})()

