// Hand-built, low-poly island models. Y is height. X and Z lie on the ground.
const Woodland=(()=>{
 const A=Arcade,V=CityView,F=Impact,pi=Math.PI,TAU=pi*2
 const gold=['#ffb52e','#fff5a5','#ffdb48','#ff974a']
 const chips=['#ffe5a2','#ffa547','#fff4c3','#b86e38','#ffc473']
 function landscape3d(){
  if(V.models.has('grove'))return
  V.build('grove',({block,disk,tube,flat,face})=>{
   const rnd=A.random(743)
   for(let k=0;k<3;k++){
    const mid=k*12,biome=islands[k],patch=['#82d651','#e8b760','#6cceac'][k],highlight=['#b5eb63','#f6db73','#8be3ba'][k]
    for(let step=0;step<5;step++){
     let y=[-.48,-.31,-.19,-.085,.006][step],w=[5.76,5.61,5.48,5.3,5.14][step],color=['#23d4d4','#9aefdf','#fff2ca',biome.shade,biome.grass][step]
     let pts=[]
     for(let [u,v,start] of [[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]]){
      for(let j=0;j<=5;j++){
       let a=(start+j/5)*pi/2
       pts.push([mid+u*(w-1)+Math.cos(a),y,v*(w-.62)+Math.sin(a)])
      }
     }
     face(color,1,...pts)
    }
    for(let i=0;i<205;i++){
     let x=rnd()*9.79-4.9,z=rnd()*10.55-5.25
     if(Math.abs(x)>4&&Math.abs(z)>4.75)continue
     if(i%11===0)disk(mid+x,.009,z,rnd()*.5+.29,patch,8)
     else{
      let color=i%3?patch:highlight
      flat(mid+x,.012,z,rnd()*.22+.057,.054,color)
      if(i%5===0)flat(mid+x+.07,.013,z+.08,.074,.037,color)
     }
    }
    for(let i=0;i<54;i++){
     let x=rnd()*9.5-4.75,z=rnd()*9.95-4.97
     if(Math.abs(z)<.94||Math.abs(x)<1.5&&z<.7)continue
     let r=.051+rnd()*.05
     if(i%5){
      for(let q=0;q<3;q++){
       let v=(q-1)*r
       face(q===2?highlight:biome.shade,1,[mid+x+v-r*.6,.015,z],[mid+x+v+.048,.015,z],[mid+x+1.71*v,.16+r*rnd(),z-.035])
      }
     }else{
      disk(mid+x,.02,z,.107,'#fff8d3',6)
      disk(mid+x,.023,z,.046,'#ff9548',6)
     }
    }
    // Walking paths and painted loading pads.
    let road=['#eac579','#f3d995','#ede1c5'][k]
    if(k>0)flat(mid-2.58,.015,0,5.17,1.17,road)
    if(k<2)flat(mid+2.58,.015,0,5.17,1.17,road)
    flat(mid,.016,-1.25,1.74,2.5,road)
    disk(mid,.017,0,.89,road,14)
    for(let i=0;i<26;i++){
     let x=k===0?rnd()*5:k===2?-rnd()*5:rnd()*9.99-5
     flat(mid+x,.019,rnd()*.94-.5,rnd()*.12+.066,.069,'#daad6c')
    }
    flat(mid,.026,-1.44,2.41,1.51,'#ffe47b')
    flat(mid,.029,-1.44,2.27,1.37,'#31904b')
    flat(mid,.031,-1.44,2.19,1.22,'#58c661')
    for(let j=-1;j<=1;j++){
     let x=mid+j*.62
     flat(x,.033,-1.27,.17,.49,'#fff5ce')
     face('#fff5ce',1,[x-.254,.034,-1.47],[x+.254,.034,-1.47],[x,.034,-1.76])
    }
    for(let i=0;i<8;i++){
     let x=mid+(i%2?1:-1)*(3.26+rnd()*1.02),z=(i<4?1:-1)*(5.05+rnd()*.2)
     disk(x,.02,z,rnd()*.12+.14,i%2?biome.shade:patch,7)
    }
    if(k<2)for(let i=0;i<10;i++){
     let x=mid+4.86+.254*i
     flat(x,.029,0,.248,1.99,'#884427');flat(x,.034,0,.214,1.91,i%2?'#e69d55':'#ffc06a')
     flat(x-.078,.037,0,.033,1.9,'#ffd685')
     flat(x,.038,-.72,.05,.048,'#8e5433');flat(x,.038,.72,.05,.048,'#8e5433')
    }
   }
   for(let i=0;i<540;i++){
    let x=rnd()*57-16,z=rnd()*32-16
    if(Math.abs(z)<5.66&&x>-5.62&&x<29.62)continue
    flat(x,-.56,z,rnd()*.97+.11,.043+rnd()*.048,i%4?'#51e3e0':'#aaefe6')
   }
  })
  V.build('pineBase',({tube,disk})=>{
   tube(0,0,0,.24,.23,'#955129',8,.183,'#ffd08b')
   disk(0,.237,0,.132,'#cb7841',8);disk(0,.239,0,.098,'#f8be7d',8)
  })
  for(let k=0;k<3;k++)for(let variant=0;variant<3;variant++)V.build('stand'+k+variant,({tube,ball,disk,block})=>{
   let leaf=islands[k].leaf
   tube(0,0,0,.2,1.24,'#9b582f',8,.112)
   for(let i=0;i<5;i++)tube(.16*Math.cos(i*1.26),0,.156*Math.sin(i*1.26),.094,.31,'#a76940',6,.02)
   if(!k){
    for(let i=0;i<3;i++){
     let r=.75-i*.121,h=.725+i*.413
     tube(0,h,0,r*.88,.104,leaf[i],9,r)
     tube(0,h+.104,0,r,i===2?.83:.594,leaf[i+1],9,i===2?.018:.133)
    }
    tube(0,2.11,0,.221,.373,leaf[4],9,.006)
    if(variant===2)for(let i=0;i<4;i++)ball(.52*Math.cos(i*1.55),1.24,.52*Math.sin(i*1.55),.09,.11,.09,'#ffd731',6,3)
   }else if(k===1){
    ball(0,1.16,0,.69,.61,.66,leaf[1],8,4)
    for(let [x,y,z,r,i] of [[-.37,1.45,-.14,.47,2],[.34,1.41,.04,.46,2],[-.14,1.68,.28,.46,3],[.1,1.95,-.14,.53,4]])ball(x,y,z,r,r*.96,r,leaf[i],8,4)
    for(let i=0;i<4;i++)ball(.54*Math.cos(i*1.55),1.28,.54*Math.sin(i*1.55),.085,.087,.085,'#ffce38',5,3)
   }else{
    for(let i=0;i<5;i++){
     let x=.37*Math.sin(1.256*i),z=.37*Math.cos(1.256*i)
     tube(x,.64,z,.066,.71,leaf[i%3],5,.306);tube(x,1.35,z,.306,.75,leaf[i%3+1],5,.016)
    }
    tube(0,.6,0,.215,1.18,leaf[2],6,.42);tube(0,1.78,0,.42,.94,leaf[4],6,0)
   }
  })
  V.build('woodBridge',({block,tube,disk})=>{
   for(let d of [-1,1]){
    for(let i=-1;i<=1;i++){
     tube(i*.99,0,d*.945,.11,.52,'#9e5435',8,.098,'#ffd68d')
     tube(i*.99,.31,d*.945,.105,.074,'#ffcc68',8)
    }
    block(0,.235,d*.945,1.97,.079,.088,'#b55e31')
   }
  })
  V.build('woodGate',({block})=>{
   for(let d of [-1,1])block(0,0,d*.81,.155,.9,.17,'#884022')
   for(let i=0;i<8;i++)block(0,.42,-.777+.22*i,.2,.29,.22,i%2?'#ffe584':'#ef522d')
  })
  V.build('toadstool',({tube,disk})=>{
   for(let i=0;i<2;i++){
    let x=i*.221,f=i?.65:1
    tube(x,0,0,.068*f,.142*f,'#f4f0bb',7)
    tube(x,.133*f,0,.154*f,.134*f,'#ff5235',8,.071*f)
    disk(x,.27*f,0,.046*f,'#fffbcc',7)
   }
  })
  V.build('outcrop',({ball})=>{
   ball(0,.12,0,.31,.23,.23,'#a5acc2',6,4);ball(.23,.066,.11,.13,.122,.13,'#d3caba',6,4)
  })
 }


 function structures(){
  if(V.models.has('lumberShop'))return
  V.build('lumberShop',({block,tube,wheel,flat,face})=>{
   block(0,0,0,2.46,.215,1.88,'#b87748')
   block(0,.21,0,2.22,1.16,1.54,'#ffdc87')
   for(let side of [-1,1]){
    for(let z of [-.78,.78])block(side*1.06,.13,z,.15,1.31,.15,'#915033')
    block(1.127*side,.55,-.08,.04,.6,.83,'#834024')
    block(1.15*side,.6,-.08,.05,.5,.73,'#78dcff')
    block(1.181*side,.6,-.08,.05,.5,.064,'#93412f')
   }
   block(0,.41,.78,1.78,.83,.09,'#734530')
   block(0,.48,.846,1.64,.69,.061,'#3a3a54')
   block(0,.24,.976,1.91,.23,.38,'#bd6541')
   block(0,.48,.993,2.1,.13,.45,'#ffbf58')
   block(.46,.61,1,.41,.25,.27,'#55a497')
   block(.46,.76,1,.35,.126,.25,'#3f506a')
   for(let side of [-1,1])for(let j=0;j<2;j++){
    wheel(-.51+side*.143,.733+j*.2,1,.115,.39,'#89401a')
    wheel(-.51+side*.143,.733+j*.2,1,.078,.402,'#ffca76')
   }
   // A folded, striped canvas roof over a shop counter.
   for(let i=-4;i<=4;i++){
    let x=i*.296,col=i%2?'#fff3d5':'#ff5240'
    block(x,1.33,-.03,.296,.74,2.19,col,.296,.16)
    block(x,1.21,1.01,.296,.183,.214,col)
   }
   block(0,1.607,.72,.678,.696,.102,'#b25719',.682,.093)
   block(0,1.629,.779,.586,.624,.095,'#ffcc31')
   block(0,1.743,.838,.103,.388,.039,'#fff7b6')
   block(-.055,2.01,.852,.078,.069,.034,'#fff7b6')
  })
  V.build('sawmill',({block,tube,wheel})=>{
   block(0,-.01,0,2.13,.194,1.7,'#486079')
   block(0,.15,-.26,1.95,1.12,1.14,'#c68c54')
   for(let d of [-1,1])for(let z of [-.72,.53])block(d*.9,.155,z,.144,1.285,.154,'#874c36')
   block(0,.49,.32,1.61,.81,.087,'#352d43')
   for(let i=0;i<4;i++)block(0,.51+.165*i,.365,1.47,.047,.043,'#62576e')
   block(0,1.28,-.14,2.23,.52,1.8,'#0d6b99',2.21,.32)
   block(0,1.79,-.14,2.24,.09,.24,'#54dcee')
   for(let i=-2;i<=2;i++)block(i*.458,1.3,-.14,.062,.504,1.79,'#37b4c7',.062,.36)
   tube(-.56,1.41,-.388,.155,.73,'#3a5372',8)
   tube(-.56,2.08,-.388,.21,.143,'#ff9853',8,.19,'#213b5d')
   block(0,.16,.67,1.82,.25,.831,'#4b556e')
   for(let j=-4;j<=4;j++)block(j*.185,.415,.67,.12,.08,.79,'#9fb3ca')
   for(let d of [-1,1]){
    block(0,.41,.66+d*.397,1.97,.12,.06,'#f89525')
    block(d*.76,.2,.87,.175,.22,.175,'#f05831')
   }
  })
  V.build('saw',({face})=>{
   for(let i=0;i<14;i++){
    let pt=(n,r,z)=>[r*Math.cos(n*TAU/14),r*Math.sin(n*TAU/14),z]
    face('#d7edff',1,[0,0,0],pt(i,.41,0),pt(i+.39,.321,0),pt(i+1,.41,0))
    face('#91a7c5',1,[0,0,.023],pt(i,.23,.023),pt(i+1,.23,.023))
    face('#ffac2a',1,[0,0,.035],pt(i,.101,.035),pt(i+1,.101,.035))
   }
  })
  V.build('smoke',({ball})=>ball(0,0,0,.18,.176,.181,'#effcfe',6,3))
  V.build('plank',({block,flat})=>{
   block(0,0,0,1.16,.147,.294,'#d48942',1.135,.286,'#ffd188')
   flat(.02,.15,.044,.8,.024,'#f1ad5c')
   flat(-.15,.15,-.054,.65,.018,'#f3b873')
  })
  V.build('log',({wheel})=>{
   wheel(0,0,0,.133,1.02,'#b95d28')
   for(let i of [-.414,.414])wheel(i,0,0,.137,.055,'#864025')
   wheel(0,0,0,.109,1.045,'#ffcd81')
   wheel(0,0,0,.066,1.063,'#ce7339')
   wheel(0,0,0,.039,1.066,'#ffe2a1')
  })
  V.build('millDeck',({flat})=>{
   flat(0,0,0,2.08,1.31,'#f9eb87')
   flat(0,.002,0,1.96,1.19,'#2599ba')
   for(let j=-1;j<=1;j++)flat(j*.56,.005,0,.28,.79,'#68c9d1')
  })
  V.build('woodAura',({rim})=>{
   rim(0,0,0,.49,.045,'#fafaf0')
   rim(0,.001,0,.52,.023,'#28f7fe')
  })
  V.build('cutMark',({rim})=>rim(0,0,0,.46,.059,'#fff083'))
 }
 function people(){
  if(V.models.has('bossLogger'))return
  for(let crew of [false,true]){
   let hat=crew?'#2cc6fa':'#ffbf20',shirt=crew?'#2466b5':'#f05032',pants=crew?'#21376e':'#344675'
   V.build(crew?'handLogger':'bossLogger',({block,tube,ball,disk})=>{
    block(0,.226,0,.453,.282,.384,pants,.486,.423)
    block(0,.372,0,.503,.361,.416,shirt,.452,.364)
    for(let d of [-1,1]){
     block(d*.145,.38,.203,.074,.352,.061,pants)
     block(d*.146,.552,.239,.057,.055,.031,'#ffdc67')
     block(d*.133,.56,-.2,.067,.178,.047,'#532e31')
    }
    block(0,.375,.211,.43,.174,.054,pants)
    block(0,.351,-.255,.495,.254,.22,'#6e392d')
    block(0,.405,-.277,.401,.291,.222,'#b96036')
    block(0,.543,-.27,.554,.049,.263,'#663626')
    tube(0,.649,.041,.267,.137,'#f7a050',10)
    block(0,.718,.018,.594,.45,.544,'#ffb473',.561,.546)
    block(0,.725,-.182,.602,.32,.247,'#773b28')
    for(let d of [-1,1]){
     block(d*.142,.879,.292,.054,.114,.033,'#1b2046')
     block(d*.139,.967,.315,.024,.024,.012,'#ffffff')
     block(d*.197,.838,.297,.078,.029,.025,'#f57c5d')
     block(d*.291,.817,.042,.069,.119,.106,'#f4a566')
    }
    block(0,.833,.31,.099,.057,.061,'#fc995d')
    block(0,.77,.299,.101,.021,.023,'#633133')
    tube(0,1.049,0,.408,.082,crew?'#156ed1':'#f47f18',12,.385)
    block(0,1.086,.23,.634,.056,.42,hat,.558,.38)
    tube(0,1.111,0,.354,.133,hat,12,.325)
    tube(0,1.243,0,.325,.138,hat,12,.214)
    block(0,1.273,-.02,.085,.129,.532,crew?'#81ebff':'#ffe378',.075,.376)
    block(0,1.141,.345,.154,.126,.035,'#fff1c0')
   })
  }
  V.build('boot',({block})=>{
   block(0,0,.038,.177,.15,.31,'#472938')
   block(0,.12,0,.151,.227,.181,'#234072')
  })
  V.build('glove',({ball,block})=>{
   block(0,-.10,0,.155,.266,.159,'#dc4a32')
   ball(0,-.168,.024,.104,.126,.116,'#ffb855',7,4)
   block(0,-.133,0,.179,.073,.16,'#734637')
  })
  for(let lv=0;lv<3;lv++)V.build('axe'+lv,({block})=>{
   const metal=['#bcdded','#ffce34','#78fafa'][lv]
   block(0,-.23,0,.086,.897,.082,'#9e5126')
   block(0,-.207,0,.093,.147,.094,'#462635')
   block(0,.429,.066,.17,.196,.345,metal)
   block(0,.348,.19,.146,.363,.144,metal,.13,.144)
   block(0,.344,.258,.094,.36,.051,'#fafbf5')
   block(0,.494,-.134,.147,.114,.118,'#535881')
  })
 }


 function ready(a){
  landscape3d();structures();people()
  if(a.ground)return
  F.init(a);a.ground=true;a.pickups=[];a.spin=0;a.burstCd=a.burstCd||0;a.strikes=0;a.mult=0;a.lastCut=-10
  a.faceAngle=-.19;a.heading=-.19;a.squash=0
 }
 function hit(tree,who,num,whirl=false){
  if(s.offscreen)return
  const hero=who===s,home=s.area*12
  const x=hero?s.px:home+who.x,z=hero?s.py:who.y
  const phi=Math.atan2(tree.y-z,tree.x-x)
  who.heading=phi-pi/2
  who.swing=.28
  tree.hit=.19;tree.lean=phi
  if(!tree.hp){tree.fell=.001;tree.back=6}
  F.spray(s,tree.x-Math.cos(phi)*.18,tree.y-Math.sin(phi)*.18,.59,hero?10:5,chips,hero?.88:.61,phi+pi,3.55)
  if(hero){
   s.mult=s.clock-s.lastCut<1.16?s.mult+1:1;s.lastCut=s.clock
   s.burstCd=Math.max(0,s.burstCd-(whirl?0:.32))
   s.squash=.115
   F.shake(s,tree.hp?1.86:3.55)
   F.ring(s,tree.x,tree.y,.45,tree.hp?.45:.81,'#fff7a4',.24,3)
   F.sound(tree.hp?'chop':'timber',whirl?.74:1)
   if(!tree.hp&&!whirl)s.freeze=.045
  }else F.sound('chip',.29)
  if(s.pickups.length<65){
   for(let i=0;i<Math.min(num,hero?4:1);i++)s.pickups.push({x:tree.x,z:tree.y,who,age:-i*.041,phi})
  }
 }
 function paid(w,value,boards){
  if(s.offscreen)return
  let x=w===s?s.px:w.x+s.area*12,z=w===s?s.py:w.y
  F.spray(s,x,z,1.06,w===s?19:7,gold,.83)
  F.sound('coin',w===s?1:.39)
  if(w===s){
   s.fx.push({x,y:z,num:value+' 金',life:.63})
   F.ring(s,x,z,.18,1.17,'#fff387',.34,4)
  }
 }
 function whirlwind(){
  if(s.burstCd>.05){notice('旋風斬還要 '+Math.ceil(s.burstCd)+' 秒');return}
  const candidates=s.trees.filter(u=>u.k===s.area&&u.hp&&Math.hypot(u.x-s.px,u.y-s.py)<3.06)
  if(!candidates.length){notice('再靠近一點，附近沒有樹');return}
  s.spin=1.14;s.burstCd=13;s.strikes=0;s.freeze=0;s.spinExtra=0
  F.sound('whirl');F.shake(s,3.4)
  F.ring(s,s.px,s.py,.18,3.21,'#fff5bc',.55,5)
  saveIdle()
 }
 function chopCircle(){
  let radius=[3.1,3.1,3.24,3.42][s.strikes++]
  if(!radius)return
  let cut=0
  for(let tree of s.trees){
   if(!tree.hp||tree.k!==s.area||Math.hypot(tree.x-s.px,tree.y-s.py)>=radius)continue
   let num=Math.min(tree.hp,2+s.lv[0])
   tree.hp-=num;cut+=num
   let load=s.boards?0:Math.min(num,woodCap()-s.logs)
   if(load)collectWood(tree,load)
   s.spinExtra+=num-load
   hit(tree,s,num,true)
  }
  if(cut)F.ring(s,s.px,s.py,.46,radius,'#d9ffff',.297,4)
  if(s.spinExtra){
   // A skill also dispatches overflow so a nearly full bag cannot waste a cast.
   let count=s.spinExtra,price=logPrice()*(s.rush>0?2:1)
   if(s.mill){
    s.queue.push({logs:count,value:count*price*2,left:count,total:count})
    notice('旋風快送　'+count+' 根進廠')
   }else{
    selling({x:s.px-s.area*12,y:s.py,logs:count,value:count*price,special:true})
    notice('旋風加賣 +'+count*price+' 金')
   }
   s.spinExtra=0
  }
  saveIdle()
 }
 function animate(dt){
  const a=s
  F.tick(a,dt)
  a.squash=Math.max(0,a.squash-dt)
  a.rush=Math.max(0,a.rush-dt)
  a.burstCd=Math.max(0,a.burstCd-dt)
  if(a.spin>0){
   a.spin=Math.max(0,a.spin-dt)
   if(1.14-a.spin>.064+.248*a.strikes&&a.strikes<4)chopCircle()
   if(!a.spin){a.swing=0;a.wait=.2}
  }
  for(let o of a.trees){
   if(o.fell){
    o.fell+=dt
    if(o.fell>.36&&!o.fallHit){
     let x=o.x+Math.cos(o.lean)*1.27,z=o.y+Math.sin(o.lean)*1.27
     o.fallHit=true
     F.spray(a,x,z,.25,12,[islands[o.k].leaf[2],islands[o.k].leaf[3],'#ffe2a1'],.77)
     F.ring(a,x,z,.13,.69,'#fffad1',.38,3);F.sound('timber',.52)
     if(Math.hypot(a.px-x,a.py-z)<2.5)F.shake(a,2.67)
    }
    if(o.fell>.68){o.fell=0;o.fallHit=false}
   }
  }
  for(let p of a.pickups)p.age+=dt
  a.pickups=a.pickups.filter(p=>p.age<.292)
 }
 function orientation(w,goal,delta){
  let from=w.faceAngle??0
  let dif=Math.atan2(Math.sin(goal-from),Math.cos(goal-from))
  return w.faceAngle=from+dif*Math.min(1,delta*21)
 }
 function actor(view,add,w,x,z,dt){
  let hero=w===s,factor=hero?1:.8
  let swinging=w.swing>0,dashing=hero&&s.spin>0,moving=w.speed>.0004
  let turn=orientation(w,w.heading??-.25,dt)
  if(dashing)turn-=s.spin*TAU*2/1.14
  let dx=Math.cos(turn),dz=Math.sin(turn),fx=-dz,fz=dx
  let step=moving?Math.sin(w.gait)*.162:0
  let bend=swinging?.12*Math.sin(pi*w.swing/.28):0
  let lift=.062+Math.abs(step)*.39+(dashing?.115*Math.sin(s.spin*pi/1.14):0)
  let local=(model,u,v,h,k=1,tilt=0,ang=0,size=0)=>{
   const X=x+(dx*u+fx*v)*factor,Z=z+(dz*u+fz*v)*factor
   add(model,X,Z,lift+h*factor,k*factor,turn,size,tilt,ang)
  }
  let dir=turn+pi/2
  if(hero)add('woodAura',x,z,.069,1+Math.sin(s.clock*5)*.035)
  for(let h of [-1,1]){
   local('boot',h*.126,h*step,Math.max(0,-h*step*.4))
  }
  local(hero?'bossLogger':'handLogger',0,bend,0,1,bend,dir,.56*factor)
  local('glove',-.295,-step*.95+.09,.574,1,.12+step,dir)
  let p=swinging?1-w.swing/.28:1
  let forward=swinging?.31+p*.1:.11
  let liftArm=swinging?.55+.22*p:.59
  local('glove',.261,forward,liftArm,1,-.91,dir)
  let tilt=dashing?1.4:swinging?1.69-1.49*A.smooth(p):-.19+.27*Math.sin(w.gait)
  let axeScale=hero?(s.rush>0?1.56:1+Math.min(.37,.06*s.lv[0])):.85
  let model='axe'+(hero?(s.rush>0?1:Math.min(2,Math.floor(s.lv[0]/2))):0)
  local(model,swinging?.294:.461,dashing?.47:forward+.15,dashing?.79:liftArm-.028,dashing?1.93:axeScale,tilt,dir)
  if(w.logs){
   const shown=Math.min(w.logs,hero?11:5),stepH=w.boards?.205:.273
   for(let j=0;j<shown;j++){
    let va=j/shown,wiggle=va*va*step*.49
    let rear=Math.max(0,-(fx*V.sy+fz*V.cy))
    let off=.412+j*stepH
    let side=wiggle+rear*(.19+va*.625)
    local(w.boards?'plank':'log',side,-.412-.036*j,off,hero?.929:.874,wiggle,turn)
   }
  }

 }


 function drawShop(view,add,home){
  add('lumberShop',home,-3.01,.056,1,0,1.54,0,0,Math.max(0,s.cash||0)*.48)
  if(!s.mill)return
  const x=home-2.86
  add('millDeck',x,-1.163,.036)
  add('sawmill',x,-2.75,.067,1,0,1.35)
  let now=s.clock,going=s.queue.length>0,blade=now*(going?10:1.45)
  for(let j=0;j<Math.min(3,s.mill);j++){
   let u=x-.61+.598*j
   add('saw',u,-2.11,.91,.76,0,0,blade,0)
  }
  for(let i=0;i<Math.min(6,batchCount(s.ready));i++){
   add('plank',x+.625,-1.979,.595+i*.122,.72,0)
  }
  if(going){
   let t=(now*millSpeed())%1
   add(t<.49?'log':'plank',x-.816+1.48*t,-1.892,.676,.62)
   if(t>.24&&t<.61&&Math.random()>.74)F.spray(s,x-.48,-1.822,.74,2,chips,.48)
   for(let i=0;i<3;i++){
    let q=(i/3+now*.68)%1
    add('smoke',x-.56+q*q*.52,-3.125,2.28+q*1.1,(.34+q)*.92,0,0,0,0,0,1-q)
   }
  }
 }
 function drawMap(view,dt){
  const stage=V.stage(view,'grove',[.065,.745,.82]),add=stage.add,home=s.area*12
  const pos=(x,z,y=0)=>V.project(view,x,z,y)
  s.touchables=[]
  for(let k=0;k<3;k++){
   let origin=k*12
   if(k<2){
    add('woodBridge',origin+6,0,.045)
    if(k+1>=s.lands)add('woodGate',origin+5.029,0,.051)
   }
   for(let q=0;q<6;q++){
    let x=origin+[3.48,-4.61,3.48,-2.98,-.71,1.72][q],z=[-4.68,3.53,1.44,-4.9,4.83,-4.65][q]
    add(q%3?'toadstool':'outcrop',x,z,.056,q%2?1:.81,.4*q,.235)
   }
   drawShop(view,add,origin)
  }
  let [su,sv]=pos(home,-2.73,.73)
  s.touchables.push({market:true,u:su,v:sv,w:1.41*view.zoom,h:1.57*view.zoom})
  if(s.mill){
   let [mu,mv]=pos(home-2.86,-2.39,.85)
   s.touchables.push({mill:true,u:mu,v:mv,w:1.13*view.zoom,h:1.42*view.zoom})
  }
  for(let a of s.trees){
   let [x,z]=[a.x,a.y],h=.86+.086*(a.i%4),kind='stand'+a.k+(a.i%3)
   let [u,v]=pos(x,z)
   if(u< -view.zoom*3||u>W+view.zoom*3||v< -view.zoom||v>H+view.zoom*3)continue
   if(a.hp){
    let near=s.near===a&&s.logs<woodCap()&&!s.boards
    if(a.k===s.area)s.touchables.push({x,y:z,u,v:v-.75*view.zoom*h,w:.785*view.zoom*h,h:1.02*view.zoom*h})
    const [pu,pv]=pos(s.px,s.py)
    const front=(v-pv)/view.zoom
    let fade=front>-.025&&front<1.89*h&&Math.abs(pu-u)<.89*view.zoom?.19:1
    let j=a.hit/.19,lean=.168*j*Math.sin(j*5.5-3)
    if(near)add('cutMark',x,z,.058,1+.06*Math.sin(s.clock*8))
    if(a.back<=0&&a.back>-.38&&a.grown){a.back-=dt;h*=.39+.61*A.smooth(Math.min(1,-a.back/.38))}
    add(kind,x,z,.058,h,a.i*1.24,.835*h,lean,a.lean||0,.56*j*j,fade)
   }else{
    add('pineBase',x,z,.06,h,0,.326)
    if(a.fell){
     let f=Math.min(1,a.fell/.411),lean=1.565*f*f+(f===1?-.16*Math.sin((a.fell-.41)*13):0)
     add(kind,x,z,.148,h*Math.min(1,(.687-a.fell)/.2),a.i*1.24,0,lean,a.lean||0,.28*(1-f))
    }
   }
  }
  for(let w of s.crew)actor(view,add,w,w.x+home,w.y,dt)
  actor(view,add,s,s.px,s.py,dt)
  for(let o of s.pickups){
   let p=Math.max(0,o.age/.292),k=A.smooth(p)
   let w=o.who,tx=w===s?s.px:w.x+home,tz=w===s?s.py:w.y
   add('log',A.ease(o.x,tx,k),A.ease(o.z,tz,k),.54+Math.sin(p*pi)*1.07+k*Math.min(1.54,w.logs*.16),.49+.28*k,k*2*pi+o.phi,0,p*1.16,o.phi)
  }
  stage.finish()
  F.overlay(s,view)
  if(s.spin>0){
   let [u,v]=pos(s.px,s.py,.62)
   c.save();c.translate(u,v);c.scale(1,V.cp)
   for(let i=0;i<5;i++){
    c.lineCap='round';c.lineWidth=2.5+i*.78;c.strokeStyle=['#e3ffef99','#ffde5499','#fffeb5ee','#ffffffbb','#fdfde688'][i]
    c.beginPath()
    let phi=i*1.4-s.spin*14
    c.arc(0,0,view.zoom*(1.23+.34*i),phi,phi+1.81);c.stroke()
   }
   c.restore()
  }else if(s.swing>0&&s.swing>.095){
   let [u,v]=pos(s.px,s.py,.69),turn=s.faceAngle+pi/2+.247
   let p=(.28-s.swing)/.185
   c.save();c.translate(u,v);c.scale(1,V.cp);c.globalAlpha=1-p;c.beginPath();c.lineWidth=5
   c.strokeStyle='#ffffb7';c.arc(0,0,1.21*view.zoom,turn-.61,turn+.62);c.stroke()
   c.restore()
  }
  for(let a of s.trees)if(a.hp&&a.k===s.area&&(a.hit>0||a===s.near||a.hp<a.max)){
   let [x,y]=pos(a.x,a.y,2.35*(.86+.086*(a.i%4))+.14)
   let w=a===s.near?35:24
   rounded(x-w*.5,y,w,5,'#4b382d',3)
   rounded(x-w*.5+1,y+.8,(w-2)*a.hp/a.max,3.4,a===s.near?'#ffda3e':'#bfff7c',2)
  }
 }


 function hud(a,v){
  let home=a.area*12,short=H<336,top=short?33:48,bottom=H-(short?41:50)
  let [x,y]=V.project(v,a.px,a.py,1.78)
  if(!a.moved&&!a.crew.length&&a.clock<7){
   y-=Math.sin(a.clock*5)*3
   c.fillStyle='#fffab1';c.beginPath();c.moveTo(x,y);c.lineTo(x-7,y-9);c.lineTo(x+7,y-9);c.fill()
  }
  for(let f of a.fx){
   let [u,vv]=V.project(v,f.x,f.y,1.58)
   let q=.63-f.life
   c.globalAlpha=Math.min(1,f.life*5)
   label('+'+f.num,u,vv-47*q,Math.min(20,13+q*18),'#ffec62')
  }
  c.globalAlpha=1
  function sign(x,z,h,txt,bg,fn){
   let [u,vv]=V.project(v,x,z,h)
   if(u<21||u>W-21||vv<top+12||vv>bottom-49)return
   let w=A.pill(txt,u,vv,11.7,'#fff8cb',bg,7)
   zone(u-w/2-4,vv-16,w+8,32,fn)
  }
  sign(home,-3.12,2.43,'收購站','#78381eef',walkToMarket)
  if(a.mill)sign(home-2.86,-2.79,2.23,a.ready.length?'木板 '+batchCount(a.ready):'加工廠','#124779ea',walkToMill)
  if(a.area<2){
   let next=a.area+1
   sign(home+4.62,0,1.14,next<a.lands?islands[next].name:'開拓 '+islands[next].cost,'#382157e5',woodMenu)
  }
  if(a.rush>0)A.pill('黃金斧 ×2　'+Math.ceil(a.rush)+'s',W/2,top+16,12.5,'#fff598','#843b15ed')
  if(a.mult>=3&&a.clock-a.lastCut<1.08&&!a.spin){
   let [x,y]=V.project(v,a.px,a.py,2.14)
   label(a.mult+' 連斬',A.clamp(x,42,W-42),Math.max(top+16,y),15,'#ffef69')
  }
  A.joystick(a.stick)
  rect(0,0,W,top,'#101c31')
  let row=short?16:15,size=Math.min(14.5,W/21)
  sprite(c,8,17,row+7,2)
  A.text(A.fmt(a.money),29,row,size,'#ffe867','left')
  A.text((a.boards?'木板 ':'原木 ')+a.logs+'/'+woodCap(),W*.508,row,size,a.logs===woodCap()?'#ffeb85':'#fbfffa')
  A.text(islands[a.area].name,W-10,row,size,'#91ffbf','right')
  if(!short){
   let goal='訂單 '+A.fmt(a.sold)+' / '+A.fmt(a.goal)
   A.text(goal,9,35,11.5,'#b5d4ea','left')
   let start=Math.min(W-80,Math.max(96,Math.ceil(c.measureText(goal).width)+19))
   rounded(start,32,W-start-10,6,'#3d4966',4)
   if(a.sold)rounded(start,32,Math.max(4,(W-start-10)*a.sold/a.goal),6,'#53edaa',4)
  }
  let hint=a.until>t?a.note:a.boards?'木板值 '+A.fmt(a.value)+' 金，點收購站就能賣':a.logs>=woodCap()?(a.mill?'背包滿了！送加工廠翻倍賣':'背包滿了！點收購站自動跑回去'):!a.moved&&!a.crew.length?'滑動跑步，點樹走過去自動砍':a.ready.length?'木板已完成，到加工廠領貨':a.mill&&a.queue.length?'正在鋸木 '+batchCount(a.queue)+' 根':a.logs?'背上木材值 '+A.fmt(a.value)+' 金':a.crew.length?'伐木工 '+a.crew.length+' 人　·　'+(a.mill?'鋸台 '+a.mill+' 座':'自動砍樹賣木材'):'每根原木可賣 '+logPrice()+' 金'
  if(!short||a.until>t||!a.moved||a.logs>=woodCap())A.pill(hint,W/2,bottom-18,Math.min(12.8,(W-31)/hint.length),'#fff','#102033e5',9)
  let w=W/3,height=H-bottom
  rect(0,bottom,W,height,'#101a31')
  function key(i,txt,sub,color,cb){
   rounded(i*w+3,bottom+3,w-6,height-6,color,9)
   A.text(txt,(i+.5)*w,bottom+height*.357,Math.min(14.4,W/21),'#fff')
   A.text(sub,(i+.5)*w,bottom+height*.731,Math.min(11.7,W/24),'#fff1b1')
   zone(i*w,bottom,w,height,cb)
  }
  key(0,'去賣貨',a.logs?'＋'+A.fmt(a.value)+' 金':'收購站',a.logs?'#19816a':'#324860',walkToMarket)
  key(1,a.mill?'去加工廠':'建加工廠',a.mill?(a.ready.length?'領 '+batchCount(a.ready)+' 片':a.queue.length?'加工 '+batchCount(a.queue)+' 根':'售價 ×2'):'75 金 · ×2',a.mill?'#206a9f':a.money>=75?'#197d69':'#3d4860',a.mill?walkToMill:woodMenu)
  key(2,'旋風斬',a.spin?'掃蕩中':a.burstCd>.05?'還要 '+Math.ceil(a.burstCd)+' 秒':'範圍砍伐',a.burstCd>.05?'#414464':'#b84627',whirlwind)
  if(a.burstCd>0)rounded(2*w+7,H-5,(w-14)*(1-a.burstCd/13),2.4,'#ffce5b')
 }
 function frame(dt){
  const a=s
  ready(a)
  if(A.pauseOpen())dt=0
  if(dt>0){
   if(a.freeze>0){a.freeze-=dt;F.tick(a,dt)}
   else{forestTick(dt);animate(dt)}
  }
  let goal=Math.min(W/7.57,(H-30)/5.46,75)
  if(!a.zoom||a.lastW!==W||a.lastH!==H)a.zoom=goal
  a.lastW=W;a.lastH=H
  a.zoom=A.ease(a.zoom,goal*(a.spin?.864:1),Math.min(1,dt*9))
  const view=a.view={clock:a.clock,camX:a.cx+(a.shakeX||0)/a.zoom,camZ:a.cy+(a.shakeY||0)/a.zoom,
   zoom:a.zoom,center:H*.48,half:31,px:a.px,pz:a.py-.36,radius:0,focus:1.09}
  drawMap(view,dt)
  hud(a,view)
 }
 return {frame,hit,paid}
})()
function forest(dt){Woodland.frame(dt)}

