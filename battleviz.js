// Animated dioramas for the open arena and the cat castle.
const BattleView=(()=>{
 const V=CityView,A=Arcade,F=Impact,G=Siege,tau=Math.PI*2,pi=Math.PI
 const hot=['#ffd755','#96faff','#ff9e4a','#ffe879','#fe794e']
 const skins=[
  ['#607752','#779644','#8ea94b','#a3ba56','#aea557','#edd885','#daba6e','#f7dc8b'],
  ['#393867','#3f4476','#454d80','#546095','#627ca6','#61c6f4','#375581','#72f5fe'],
  ['#5f3b68','#854969','#94556a','#b76864','#cd7961','#ffc06c','#bb574e','#ffcf58']
 ]
 function terrain(a){
  const variation=a.route?(a.n-1)%3:a.n%3
  const key=(a.route?'catland':'fortland')+variation
  if(V.models.has(key))return key
  V.build(key,({disk,rim,flat,face})=>{
   const seed=A.random(71234+variation*931)
   let colors=skins[variation]
   flat(0,-.12,0,44,44,colors[0])
   for(let i=0;i<580;i++){
    let x=seed()*40-20,z=seed()*40-20
    if(Math.hypot(x,z)>9.2)flat(x,-.065,z,seed()*.48+.06,seed()*.17+.045,i%4?colors[1]:colors[3])
   }
   for(let i=0;i<4;i++){
    let x=a.route?9.1:8.83,z=a.route?8.07:9.52
    let pts=[]
    for(let j=0;j<44;j++){
     let angle=tau*j/44
     let r=1-.026*i+.019*Math.sin(angle*6)
     let p=G.world(x*Math.cos(angle)*r,z*Math.sin(angle)*r)
     pts.push([p.x,-.04+i*.014,p.z])
    }
    face([colors[4],colors[0],colors[1],colors[2]][i],1,...pts)
   }
   for(let i=0;i<270;i++){
    let x=seed()*14.67-7.33,z=seed()*16-8
    if(Math.hypot(x,z)>7.52)continue
    if(i%9===0)disk(x,.006,z,.12+seed()*.35,colors[1],8)
    flat(x,.011,z,seed()*.27+.051,.051,i%2?colors[1]:colors[3])
    if(i%5===0)flat(x-.111,.011,z+.09,.11,.044,colors[3])
   }
   if(a.route){
    for(let [width,color,h] of [[1.97,'#966444',.015],[1.77,'#e6ac5b',.018],[1.55,'#f8ca79',.021]]){
     for(let i=0;i<5;i++){
      let p=a.road[i],q=a.road[i+1],phi=Math.atan2(q.z-p.z,q.x-p.x)
      let u=-Math.sin(phi)*width*.5,v=Math.cos(phi)*width*.5
      face(color,1,[p.x+u,h,p.z+v],[p.x-u,h,p.z-v],[q.x-u,h,q.z-v],[q.x+u,h,q.z+v])
      disk(p.x,h,p.z,width*.5,color,12);disk(q.x,h,q.z,width*.5,color,12)
      if(width<1.6){
       for(let d=.64;d<a.length[i+1]-a.length[i];d+=.66){
        const amt=(seed()-.5)*1.6
        flat(p.x+d*Math.cos(phi)+u*amt,.024,p.z+d*Math.sin(phi)+v*amt,.12+seed()*.17,.064,seed()<.5?'#e3a958':'#ffe29b')
       }
       let mid={x:(p.x+q.x)/2,z:(p.z+q.z)/2}
       for(let d of [-.27,0]){
        let at=(x,z)=>[mid.x+(x+d)*Math.cos(phi)-z*Math.sin(phi),.028,mid.z+(x+d)*Math.sin(phi)+z*Math.cos(phi)]
        face('#fff5bf',1,at(-.1,.28),at(.154,0),at(-.1,-.28),at(.02,-.28),at(.29,0),at(.025,.28))
       }
      }
     }
    }
    for(let p of a.pads){
     disk(p.x,.024,p.z,1.166,colors[0],10);disk(p.x,.027,p.z,1.091,colors[3],10)
    }
   }else{
    disk(0,.014,0,5.93,colors[1],24)
    disk(0,.016,0,5.77,colors[2],24)
    for(let n=0;n<4;n++){
     let r=1.93+n*1.27
     rim(0,.019,0,r,n===3?.09:.045,colors[3],32)
    }
    for(let i=0;i<12;i++){
     let phi=i*tau/12
     let at=(x,z,h=.022)=>[x*Math.cos(phi)-z*Math.sin(phi),h,x*Math.sin(phi)+z*Math.cos(phi)]
     face(colors[3],1,at(2.1,-.04),at(5.46,-.028),at(5.46,.028),at(2.1,.04))
     face(colors[5],1,at(5.35,0),at(5.68,.124),at(6.05,0),at(5.68,-.124))
    }
    disk(0,.027,0,1.78,colors[0],12)
    rim(0,.032,0,1.77,.121,colors[7],12)
   }
  })
  return key
 }
 function buildScene(){
  if(V.models.has('stonePad'))return
  V.build('stonePad',({tube,disk,rim})=>{
   tube(0,0,0,.947,.127,'#5c5a72',10,.974)
   tube(0,.132,0,.974,.112,'#ceced7',10,.889)
   disk(0,.251,0,.753,'#625c78',10)
   rim(0,.258,0,.719,.043,'#97a4be',10)
  })
  for(let i=0;i<3;i++){
   V.build('boulder'+i,({tube,ball})=>{
    tube(0,0,0,.462,.49,['#68625a','#495271','#614355'][i],7,.376,['#8a9473','#8592b1','#c87565'][i])
    ball(.375,.111,.125,.226,.21,.223,['#8d9f6a','#636b9e','#97505d'][i],6,3)
   })
   V.build('spruce'+i,({tube})=>{
    tube(0,0,0,.149,.8,'#633741',7)
    tube(0,.354,0,.64,1.31,['#206d43','#264665','#894053'][i],8,.076)
    tube(0,.862,0,.535,1.21,['#31964e','#316180','#c65c4b'][i],8,.022)
    tube(0,1.342,0,.344,.759,['#68c64d','#44a7ae','#ffa13d'][i],8,.023)
   })
   V.build('shard'+i,({tube})=>{
    let h=skins[i]
    for(let d of [-1,1]){
     tube(d*.15,0,0,.18,.514+d*.17,h[5],5,.194)
     tube(d*.15,.514+d*.17,0,.194,.266,h[7],5,.022)
    }
   })
  }
  V.build('castleGoal',({block,tube,ball})=>{
   block(0,0,0,1.7,1.28,1.39,'#f3dec1')
   block(0,.065,.71,.75,.93,.13,'#6f544e')
   for(let i of [-1,1])for(let j of [-1,1]){
    tube(.737*i,0,.596*j,.307,1.52,'#e9d9c3',8)
    tube(.737*i,1.32,.596*j,.35,.21,'#fff5ee',8)
    tube(.737*i,1.54,.596*j,.466,.675,'#3b75f0',8,.066)
    ball(.737*i,2.245,.596*j,.079,.104,.079,'#ffdb58',6,3)
   }
   block(0,1.29,0,1.35,.531,1.21,'#5899ff',.358,.24)
   block(0,1.811,0,.085,.79,.085,'#744531')
   block(.258,2.203,0,.5,.361,.07,'#ff5159')
  })
  V.build('fortBase',({block,tube,rim})=>{
   tube(0,0,0,1.358,.23,'#193451',10)
   tube(0,.231,0,1.33,.094,'#5ae4fa',10)
   tube(0,.324,0,1.25,.367,'#8797bb',10,1.08)
   tube(0,.691,0,1.12,.128,'#324f81',10)
   rim(0,.827,0,1.071,.115,'#86faff',10)
   for(let i of [-1,1])for(let j of [-1,1]){
    block(i*.894,.17,j*.752,.46,.563,.458,'#4561ae',.316,.316)
    block(i*.894,.734,j*.752,.336,.136,.33,'#99f2f2')
   }
  })
  V.build('fortGun',({block,tube})=>{
   tube(0,0,0,.858,.512,'#344d91',10,.799)
   tube(0,.53,0,.876,.116,'#a4edff',10)
   block(0,.66,-.071,1.236,.322,1.146,'#2677d4',1.064,.996)
   block(0,.995,-.091,.614,.105,.654,'#ffd149',.56,.6)
   block(0,1.101,-.09,.26,.052,.36,'#fff4af')
   for(let d of [-1,1]){
    block(.66*d,.36,0,.44,.5,.967,'#3c8ae9',.365,.79)
    block(.66*d,.87,0,.124,.074,.58,'#d4ffff')
   }
  })


  for(let i=0;i<5;i++){
   V.build('barrel'+i,({face,block})=>{
    const barrel=(r,z,len,mat,cap=mat)=>{
     const pt=(d,side)=>[r*Math.cos(tau*d/10),r*Math.sin(tau*d/10),z+side*len]
     for(let j=0;j<10;j++){
      face(mat,.91+.212*Math.sin(tau*(j+.5)/10),pt(j,0),pt(j,1),pt(j+1,1),pt(j+1,0))
      face(cap,1,[0,0,z+len],pt(j,1),pt(j+1,1))
     }
    }
    barrel(.292,0,1.22,'#35425c')
    barrel(.338,.34,.273,hot[i])
    barrel(.336,1.047,.235,'#7082a1','#24203c')
    barrel(.34,1.14,.061,hot[i])
    barrel(.187,1.282,.01,'#161937','#11132b')
   })
   V.build('shell'+i,({ball})=>ball(0,0,0,.18,.182,.216,hot[i],6,4))
  }
  for(let i=0;i<3;i++){
   V.build('kitty'+i,({block,tube,ball,face})=>{
    const coat=['#ffa336','#ecf8ff','#514774'][i],light=['#fff0c9','#fff','#aaa2cc'][i]
    tube(0,0,0,.69,.291,'#293553',10)
    tube(0,.24,0,.714,.188,hot[i],10,.712)
    ball(0,.756,.01,.715,.679,.651,coat,10,6)
    for(let d of [-1,1]){
     block(.433*d,1.096,-.049,.472,.606,.342,coat,.047,.039)
     face('#ff9c9e',1,[.43*d-.152,1.162,.136],[.43*d+.151,1.162,.136],[.44*d,1.564,.045])
     ball(d*.333,.881,.568,.073,.114,.057,i===2?'#ffe888':'#251f3b',7,4)
     ball(d*.183,.682,.581,.225,.16,.144,light,7,4)
     block(d*.543,.623,.397,.318,.051,.097,i===2?'#ffe7ad':'#734141')
     block(d*.543,.724,.387,.33,.052,.084,i===2?'#ffe7ad':'#734141')
    }
    ball(0,.771,.691,.074,.076,.051,'#ff6a83',6,3)
    block(0,1.387,0,.137,.072,.52,['#c96825','#60c4ed','#c486f4'][i])
   })
  }
  V.build('paw',({ball})=>{
   ball(0,0,0,.982,.55,.855,'#ffbd72',9,5)
   ball(0,.495,.037,.444,.126,.39,'#ff8393',8,4)
   for(let j=-1;j<=1;j++){
    ball(j*.685,0,-.638+(j===0?-.166:0),.428,.44,.446,'#ffca72',7,4)
    ball(j*.685,.405,-.638+(j===0?-.166:0),.2,.104,.2,'#ff7f89',7,4)
   }
  })
  V.build('booster',({block,tube})=>{
   block(0,0,0,.464,.678,.695,'#203447',.427,.649)
   block(0,.53,0,.46,.261,.693,'#fc7435',.393,.637)
   tube(0,.791,0,.16,.171,'#ffce34',7)
  })
  V.build('shield',({tube,rim})=>{
   tube(0,0,0,.254,.608,'#3f5d82',8,.224)
   rim(0,.61,0,.228,.087,'#ffd651',8)
  })
  for(let i=0;i<5;i++){
   const color=['#ff5e47','#ffd12e','#7c72cb','#48e777','#e33969'][i],dark=['#b93035','#c67d21','#3c3974','#159453','#b1245d'][i]
   V.build('foe'+i,({block,ball,tube,face})=>{
    let h=i===4?1.19:i===2?1.093:.954
    ball(0,.265,0,.512,.259,.441,dark,8,4)
    ball(0,.49,0,.542,h*.547,.494,color,9,5)
    for(let d of [-1,1]){
     ball(.179*d,.593,.423,.135,.153,.072,'#fff6db',6,4)
     block(.137*d,.546,.484,.084,.118,.059,'#211f3a')
     face('#3c1b36',1,[.063*d,.629,.558],[.331*d,.771,.456],[.329*d,.866,.437],[.058*d,.72,.523])
     if(i===1||i===3){
      tube(.299*d,.816,-.027,.168,.3,i===3?'#ff9758':'#fff4ca',6,.012)
     }else{
      ball(.497*d,.42,-.002,.154,.165,.154,dark,6,3)
     }
    }
    if(i===0)tube(0,.901,0,.16,.187,'#fc8546',6,.043)
    if(i===2||i===4){
     tube(0,.865,0,.544,.143,i===2?'#565d79':'#dc7c25',8,.526)
     tube(0,.998,0,.527,.214,i===2?'#8e99b3':'#ffcc28',8,.349)
     if(i===2)block(0,.671,.437,.101,.511,.137,'#ffc941')
     for(let j=0;j<(i===4?6:2);j++){
      let phi=j*(i===4?tau/6:pi)
      tube(.409*Math.cos(phi),1.144,.409*Math.sin(phi),.132,i===4?.354:.215,i===2?'#e5e9ec':'#ffda35',6,.014)
     }
    }
    if(i===4){
     block(0,.303,.454,.335,.116,.08,'#631733')
     for(let d of [-1,1]){
      block(.104*d,.259,.494,.066,.153,.047,'#fffbb9')
      ball(.599*d,.422,-.028,.198,.237,.219,'#54366d',7,4)
     }
    }
   })
  }
  V.build('foot',({ball})=>ball(0,.106,0,.174,.13,.241,'#552a40',6,3))
  V.build('muzzle',({ball})=>ball(0,0,0,.284,.305,.42,'#fff592',7,4))
 }
 function layout(a){
  const compact=H<330
  let top=compact?31:42,bottom=H-(compact?41:55)
  let play=bottom-top,center=(top+bottom)/2+(a.route?0:1)
  let zoom=a.route?Math.min(W/13.29,play/11.79):Math.min(W/13.01,play/13.4)
  const stretch=A.clamp(play/zoom/(a.route?11.79:13.4),1,1.72)
  return {top,bottom,compact,center,zoom,stretch,clock:a.anim,camX:(a.shakeX||0)/zoom,camZ:(a.shakeY||0)/zoom,px:0,pz:0,radius:0,half:16}
 }
 function scenery(a,v,add){
  let k=a.route?(a.n-1)%3:a.n%3
  for(let j=0;j<40;j++){
   let angle=tau*j/40
   let q=(1+.036*Math.sin(j*2.3))
   let x=Math.cos(angle)*(a.route?8.16:7.18)*q,z=Math.sin(angle)*(a.route?7.53:8.94)*q
   if(a.route&&x< -3&&z< -3&&z> -6.81)continue
   let p=G.world(x,z),name=j%3===0?'boulder':j%4===0?'shard':'spruce'
   add(name+k,p.x,p.z,.067,.688+.261*Math.sin(j*6),j,.645)
  }
  if(a.route){
   let p=a.road.at(-1)
   add('castleGoal',p.x,p.z,.077,1.03,.12,1.456,0,0,a.hit*2.43)
  }else{
   for(let j=0;j<6;j++){
    let phi=tau*j/6+.386
    let p=G.world(5.807*Math.cos(phi),5.807*Math.sin(phi))
    add('shard'+k,p.x,p.z,.049,.72,j,.35)
   }
   for(let i=0;i<Math.min(a.lv[2],8);i++){
    let angle=i*pi/4+.324
    add('shield',1.374*Math.cos(angle),1.374*Math.sin(angle),.062,1,0,.28)
   }
  }
 }


 function gun(a,v,g,add){
  let x=g.x,z=g.z,heading=g.angle
  if(a.route)add('stonePad',x,z,.066,1,0,1.176)
  else add('fortBase',0,0,.058,1,0,1.46,0,0,a.hit*2.34)
  if(!g.lv)return
  let kick=g.kick/.173,stress=Math.sin((g.appear||0)*pi/.32)
  let factor=(1+stress*.19)*(a.route?.924+g.lv*.072:1+Math.min(.22,a.lv[0]*.012))
  let height=a.route?.306:.879
  let fx=-Math.sin(heading),fz=Math.cos(heading),dx=fz,dz=-fx
  if(!a.route&&a.lv[0]>=2)for(let d of [-1,1]){
   add('booster',dx*d*.936-fx*.26,dz*d*.936-fz*.26,height+.1,1,heading)
  }
  let gaze=a.route?-.247+.663*Math.sin(heading+.247):heading
  add(a.route?'kitty'+g.kind:'fortGun',x-fx*.052*kick,z-fz*.052*kick,height,factor,gaze,0,-.108*kick-(a.route?.293:0),gaze+pi/2,stress*.27)
  let multi=a.route?(g.kind===0?2:g.lv>=3?2:1):1+(a.lv[1]>=5?1:0)+(a.lv[1]>=9?1:0)
  let color=a.route?g.kind:a.evo.includes(2)?1:a.evo.includes(3)?4:3
  let span=a.route?(multi===1?.811:.583):(multi===1?.979:.79)
  let y=height+(a.route?.319:.48)*factor
  for(let j=0;j<multi;j++){
   let p=(j-(multi-1)*.5)*(a.route?.67:.591)*factor,d=(a.route?.439:.485)-.311*kick
   add('barrel'+color,x+fx*d+dx*p,z+fz*d+dz*p,y,span*factor,heading,0,-.046,heading+pi/2)
   if(kick>.41){
    let h=d+span*factor*1.317
    add('muzzle',x+fx*h+dx*p,z+fz*h+dz*p,y+.053,(kick-.24)*1.46,heading)
   }
  }
 }
 function foe(a,v,m,add){
  const hp=m.hp,alive=hp>0
  if(!alive)return
  let ph=m.walk??a.anim*2.6+m.index
  let f=m.scale*(m.age!=null?Math.min(1,.42+m.age*3.7):1)
  let yaw=m.dir,leg=Math.sin(ph),dx=Math.cos(yaw),dz=Math.sin(yaw)
  let bump=(m.flash||0)/.123
  let level=.117+Math.abs(leg)*.146*f
  if(m.age==null)level+=.05*Math.sin(a.anim*2.19+m.index)
  add('foe'+m.kind,m.x,m.z,level,f,yaw,f*.653,-bump*.35+leg*.09,yaw+pi/2,.86*bump,1,m.slow>0?.9:1)
  for(let d of [-1,1]){
   add('foot',m.x+(dx*.195-dz*leg*.142)*d*f,m.z+(dz*.195+dx*leg*.142)*d*f,.054+Math.max(0,leg*d)*.114*f,f,yaw)
  }
 }
 function path(a,v,p,cl,th,alpha=1){
  c.save();c.globalAlpha=alpha;c.lineCap='round';c.lineJoin='round';c.lineWidth=th;c.strokeStyle=cl;c.beginPath()
  for(let [x,z,y] of p){let [u,w]=V.project(v,x,z,y);c.lineTo(u,w)}
  c.stroke();c.restore()
 }
 function fx(a,v){
  const project=(x,z,y)=>V.project(v,x,z,y)
  for(let b of a.shots){
   let trail=[...b.path,[b.x,b.z,b.y]],rgb=hot[b.kind]
   path(a,v,trail,rgb,Math.max(3,v.zoom*(b.big?.294:.198)),.64)
   path(a,v,trail,'#fffde1',Math.max(1,v.zoom*.078),.97)
   let [x,y]=project(b.x,b.z,b.y)
   disk(x,y,Math.max(1.47,v.zoom*.103),'#fffde4')
  }
  for(let b of a.trails){
   let p=[[b.x,b.z,.63]]
   for(let i=1;i<=6;i++)p.push([A.ease(b.x,b.tx,i/6)+Math.sin(i*29)*.144,A.ease(b.z,b.tz,i/6)+Math.cos(i*9)*.194,.6+i*.045])
   path(a,v,p,'#bd66fc',6,b.life*3.92);path(a,v,p,'#edffff',2.1,Math.min(1,b.life*7))
  }
  if(a.route&&a.ring&&!a.ring.sent){
   let [x,y]=project(a.ring.x,a.ring.z,0)
   c.beginPath();c.ellipse(x,y,v.zoom*2.89,v.zoom*2.89*V.cp,0,0,tau)
   c.fillStyle='#ffd97456';c.fill();c.lineWidth=2;c.strokeStyle='#fff7ab';c.stroke()
  }
  F.overlay(a,v)
  for(let m of a.mobs){
   if(m.dead)continue
   let [x,y]=project(m.x,m.z,m.scale*(m.boss?1.78:1.52)+.3)
   let w=m.boss?57:A.clamp(m.scale*v.zoom*.915,13,33)
   let k=m.hp/m.max
   if(m.slow>0){
    let [u,z]=project(m.x,m.z,.07)
    c.beginPath();c.ellipse(u,z,m.scale*v.zoom*.579,m.scale*v.zoom*.579*V.cp,0,0,tau)
    c.strokeStyle='#78ffff';c.lineWidth=1.8;c.stroke()
   }
   if(k<1||m.boss||m.kind===2){
    rounded(x-w*.5-1,y-1,w+2,5,'#311536',2.1)
    rounded(x-w*.5,y,w*k,3,m.slow>0?'#84f4ff':m.boss?'#ffab43':'#ff4f63',1.5)
   }
  }
  for(let f of a.flashes){
   let [x,y]=project(f.x,f.z,f.h+.662)
   c.globalAlpha=Math.min(1,(.485-f.age)*6.1)
   label(f.n,x+f.age*21,y-f.age*64,f.heavy?19:13,f.heavy?'#ffe36c':f.k===1?'#a8ffff':'#fff9e8')
  }
  for(let d of a.drops){
   let [x,y]=project(d.x,d.z,1.14),f=d.age/.622
   let u=A.ease(x,17,f*f),w=A.ease(y-12,19,f*f)-Math.sin(pi*f)*32
   c.globalAlpha=Math.min(1,(1-f)*6)
   disk(u,w,5.6,'#ad5a14');disk(u,w-.8,4.8,'#ffbf17');disk(u,w-1.3,3.1,'#ffe057')
   rect(u-.51,w-4,1.51,4.83,'#fff3a6')
  }
  c.globalAlpha=1
  if(a.hit>.04){
   c.strokeStyle='rgba(250,48,83,'+(a.hit*2.51)+')';c.lineWidth=11;c.strokeRect(0,v.top,W,v.bottom-v.top)
  }
 }


 function top(a,v){
  let h=v.top,y=h*.493,size=Math.min((W-36)/21.8,14.8)
  rounded(0,0,W,h,'#12182edb',8)
  sprite(c,8,47,y+7,2)
  A.text(A.fmt(a.money),57,y,size,'#ffdc63','left')
  A.text('♥ '+a.hp+(a.route?'':'/'+a.maxHp),37+.355*(W-37),y,size,'#ff969b')
  let msg=a.route?'第 '+Math.max(1,a.wave)+'/3 波':a.kills+' / '+a.total
  A.text(msg,37+(W-37)*.637,y,size,'#eeeaff')
  rounded(W-49,4,45,h-8,a.speed===2?'#116b61':'#383952',7)
  A.text('×'+a.speed,W-26,y,14,'#e0f3ff')
  zone(W-57,0,57,h,()=>{a.speed=a.speed===1?2:1;tone(516,.07)})
  if(a.big&&!a.big.dead){
   rounded(11,h+9,W-22,14,'#300d35',6)
   rounded(13,h+11,(W-26)*a.big.hp/a.big.max,10,'#ee3660',6)
   label('巨獸  '+a.big.hp+' / '+a.big.max,W/2,h+16,11.6,'#fbfbfe')
  }else if(a.chain>=3&&a.streak>0)A.pill(a.chain+' 連殺',47,h+19,13,'#ffdd74')
  if(!a.route&&a.evo.length&&!a.big){
   a.evo.forEach((which,i)=>{
    let [name,desc,col]=G.perks[which]
    A.pill(name,W-44,h+17+i*26,11.2,'#fff',col,8)
   })
  }
 }
 function pads(a,v){
  for(let [i,g] of a.gun.entries()){
   let [x,y]=V.project(v,g.x,g.z,.34)
   let r=A.clamp(v.zoom*.74,14,26),amount=G.price(a,g)
   if(!g.lv){
    disk(x,y,r,a.money>=amount?'#208966':'#30304c')
    c.lineWidth=1.84;c.strokeStyle=a.money>=amount?'#94ffbd':'#7990b2';c.stroke()
    A.text('+',x,y-1,25,'#f5ffd9')
   }else{
    let col=g.lv>=4?'#ffe475':'#ffffff'
    A.pill(amount?'↑ '+amount:'滿級',x,y+v.zoom*.811,11.6,a.money>=amount?'#90ffce':col,'#121532e6',6)
    label('★'.repeat(g.lv),x,y-v.zoom*1.467,10.7,'#ffd149')
   }
   let edge=Math.max(23,r*1.31)
   zone(x-edge,y-edge-(g.lv?17:0),edge*2,2*edge+(g.lv?29:0),()=>G.build(a,i))
   if(a.focus===g&&a.heat>0){
    let range=(3.93+.38*(g.lv-1)+(g.kind===2?.53:0))*v.zoom
    c.save();c.globalAlpha=Math.min(a.heat*1.82,.87)
    c.strokeStyle='#f7ffb7';c.lineWidth=1.42;c.setLineDash([4,4])
    c.beginPath();c.ellipse(x,y,range,range*V.cp*v.stretch,0,0,tau);c.stroke();c.restore()
   }
  }
 }
 function shop(a,v){
  let y=v.bottom,w=W/3,h=H-y
  rounded(0,y,W,h,'#101529d0',9)
  for(let i=0;i<3;i++){
   const [name,desc,color,cost]=G.cats[i]
   let val=a.route?cost:G.cost(a,i)
   let active=a.route&&a.buildType===i,affordable=a.money>=val
   let main=a.route?name:['砲擊','射速','城牆'][i]+' Lv.'+(a.lv[i]+1)
   let sub=!a.route&&i===1&&a.lv[1]>=12?'已滿級':A.fmt(val)+' 金'
   let fg=a.route?color:affordable?'#177560':'#313956'
   if(active)rounded(i*w+2,y+2,w-4,h-4,'#ffed98',9)
   rounded(i*w+4,y+4,w-8,h-8,fg,7)
   A.text(main,(i+.5)*w,y+h*.351,Math.min(14,W/20,h*.296),'#fff')
   A.text(sub,(i+.5)*w,y+h*.737,Math.min(13.5,h*.262),affordable?'#fff6ad':'#e1def2')
   zone(i*w,y,w,h,()=>{
    if(!a.route)return G.buy(a,i)
    a.buildType=i;tone(539,.059);notice(desc+'，點 ＋ 建塔')
   })
  }
 }
 function powers(a,v){
  const u=W-53,y=v.bottom-25
  let tap=v.compact?31:38
  let name=a.route?'巨貓掌':'震波'
  const boss=G.pawBoss(a)
  let clock=a.pulse>0?Math.ceil(a.pulse)+'s':boss?'拍巨獸！':name+'！'
  if(a.run){
   let fill=a.pulse>0?'#303252e3':boss?'#b53827':'#187ad9'
   rounded(u-42,y-tap/2,87,tap,'#161735',11)
   rounded(u-40,y-tap/2+2,83,tap-4,fill,10)
   A.text(a.pulse>0?name+' '+clock:clock,u+1,y,13,'#fffcb0')
   zone(u-46,y-tap/2-5,96,tap+10,()=>G.pulse(a))
  }
  if(a.until>t)A.pill(a.note,W/2,v.top+(a.big?44:22),13,'#fff69b')
  else if(!a.run&&!a.pause&&!a.end){
   let hint=a.route?(a.wave?'本波守住了！點塔升級再開戰':a.towers.some(Boolean)?'點塔升級，準備好就開始':'選下方貓咪，點 ＋ 蓋塔'):'自動開砲，點戰場釋放震波'
   A.pill(hint,W/2,v.bottom-72,Math.min(14,W/19),'#ffefb2')
  }else if(a.run&&a.clock<4.47&&W>278)A.pill(a.route?'點敵群放巨貓掌':'擊殺賺金，點下方升級',(W-93)/2,v.bottom-24,Math.min(12.5,W/22),'#fff')
  if(!a.route&&!a.big&&a.evo.length<2){
   const prior=a.evo.length?14:0,ratio=Math.min(1,Math.max(0,(a.kills-prior)/(a.nextPick-prior)))
   if(a.run&&a.clock>4.49){
    A.text('進化 '+(a.nextPick-a.kills)+' 殺',15,v.bottom-33,12,'#e9ffff','left')
    rounded(14,v.bottom-21,Math.min(128,W-137),6,'#141e39',4)
    if(ratio)rounded(14,v.bottom-21,Math.min(128,W-137)*ratio,6,'#65fdcb',4)
   }
  }

 }
 function selection(a,v){
  let width=Math.min(390,W-21),h=Math.min(72,(H-76)/3),start=(H-h*3-45)/2
  rect(0,0,W,H,'#0f1021b3')
  A.text('武器進化 · 三選一',W/2,start+16,19,'#fff499')
  zones=[]
  a.pick.forEach((p,i)=>{
   let [name,info,col]=G.perks[p],y=start+38+i*h
   let x=(W-width)/2
   rounded(x,y,width,h-6,'#11172c',12)
   rounded(x+1,y+1,width-2,h-9,col,10)
   A.text(name,x+18,y+h*.294,Math.min(17,h*.315),'#fffbd9','left')
   A.text(info,x+18,y+h*.663,Math.min(14,h*.25),'#ffffff','left')
   A.text('›',x+width-23,y+h*.414,30,'#fff')
   zone(x,y,width,h,()=>G.choose(a,i))
  })
 }
 function frame(a,dt){
  buildScene()
  const v=a.view=layout(a)
  Siege.tick(a,A.pauseOpen()?0:dt)
  let st=V.stage(v,terrain(a),[.114,.149,.31]),add=st.add
  scenery(a,v,add)
  for(let g of a.gun)gun(a,v,g,add)
  for(let m of a.mobs.length?a.mobs:a.preview)foe(a,v,m,add)
  for(let b of a.shots)add('shell'+b.kind,b.x,b.z,b.y,b.big?1.47:.878)
  if(a.route&&a.ring){
   let r=a.ring,f=Math.max(0,r.age-.34)/.27
   add('paw',r.x,r.z,.37+6*(Math.max(0,1-r.age/.333)**2+f*f),1.45,pi,1.77,0,0,0,1-f)
  }
  st.finish()
  c.save()
  c.beginPath();c.rect(0,v.top,W,v.bottom-v.top);c.clip()
  fx(a,v)
  if(a.route)pads(a,v)
  c.restore()
  top(a,v);shop(a,v);powers(a,v)
  if(a.pick&&!a.pause)selection(a,v)
 }
 function touch(a,x,y){
  const v=a.view
  if(!v||a.pick){A.checkZone(x,y);return}
  if(A.checkZone(x,y)||y<v.top||y>v.bottom)return
  if(!a.run){if(!a.route)G.begin(a);return}
  let [dx,dz]=V.pointer(v,x-W/2,y-v.center)
  G.pulse(a,dx+v.camX,dz+v.camZ)
 }
 return {frame,touch}
})()
function defend(dt){BattleView.frame(s,dt)}
function fort(dt){BattleView.frame(s,dt)}

