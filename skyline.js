// Landmarks share the city grid, while each district has a different skyline.
const Skyline=(()=>{
 const V=CityView,A=Arcade
 const stops=[
  ['晴海市','王冠大樓','crown'],['櫻花灣','五重塔','pagoda'],['星河港','星際火箭','rocket'],
  ['金砂洲','金字塔','pyramid'],['風帆港','燈塔','beacon'],['雲端城','天空城堡','citadel'],
  ['極光市','水晶峰','spire'],['摩天灣','觀景高塔','skydeck']
 ]
 const rare=['開場吞噬','超重力','連鎖獎勵']
 const info=['新城市起始體積提高一級，最多從汽車起步','加寬吸力範圍，冷卻再縮短 0.6 秒','連吞時間加長，連吞獎金再提升']
 function assets(){
  if(V.models.has('pagoda'))return
  const pi=Math.PI,t=pi*2
  V.build('pagoda',({block,tube})=>{
   block(0,0,0,6.55,.58,6.55,'#ac6571')
   for(let i=0;i<5;i++){
    let y=.54+i*2.464,w=5.26-i*.637
    block(0,y,0,w*.829,1.53,w*.829,'#ffddd0')
    for(let d of [-1,1])for(let j=-1;j<=1;j++){
     block(j*w*.359,y,d*w*.414,.212,1.56,.23,'#dc2e56')
     block(d*w*.414,y,j*w*.36,.22,1.56,.224,'#db3452')
    }
    block(0,y+1.41,0,w+1.14,.179,w+1.14,'#ff5473')
    block(0,y+1.58,0,w+1.18,.923,w+1.18,i%2?'#45398b':'#3c4aa0',w*.692,w*.692)
   }
   tube(0,12.69,0,.681,3.993,'#ffb328',8,.036)
   for(let j=0;j<4;j++)tube(0,13.291+j*.561,0,.688-.117*j,.144,'#ffe462',8)
  })
  V.build('rocket',({block,tube})=>{
   block(0,0,0,6.86,.53,6.85,'#404c78')
   tube(0,.53,0,2.84,.44,'#ff9d29',12)
   tube(0,.97,0,1.74,1.69,'#424069',12,1.19)
   tube(0,2.66,0,1.7,8.98,'#ecf4fe',12,1.7)
   tube(0,3.24,0,1.73,1.31,'#ff602f',12)
   tube(0,9.7,0,1.72,1.43,'#2769a1',12)
   tube(0,11.65,0,1.74,4.54,'#ff4331',12,.026)
   for(let i=0;i<4;i++){
    let x=Math.cos(i*pi/2)*2.27,z=Math.sin(i*pi/2)*2.27
    tube(x,.948,z,.755,5.373,'#ff992a',9)
    tube(x,6.32,z,.755,1.825,'#fff8dd',9,.091)
    tube(x,1.35,z,.766,.543,'#ca3d43',9)
   }
  })
  V.build('pyramid',({block,tube})=>{
   block(0,0,0,7.37,.646,7.37,'#ffb535')
   for(let i=0;i<16;i++){
    let w=7.03-i*.411
    block(0,.646+i*.642,0,w,.656,w,i%3===0?'#ff9431':'#ffcf62',w-.206,w-.206,'#ffe58d')
    if(i<12)block(0,.67+i*.642,w*.489,.851,.563,.23,'#914634')
   }
   tube(0,10.94,0,.64,1.828,'#ffeb55',4,.001)
   block(0,.653,3.5,1.6,2.47,.135,'#3d264b')
  })
  V.build('beacon',({block,tube,rim})=>{
   tube(0,0,0,3.81,1.01,'#40568b',9,3.16)
   for(let i=0;i<7;i++)tube(0,1+i*1.422,0,2.375-i*.146,1.424,i%2?'#fff1d8':'#ea4739',11,2.229-i*.146)
   tube(0,10.922,0,2.264,.72,'#314466',13)
   tube(0,11.642,0,1.288,2.27,'#fff799',10)
   for(let i=0;i<9;i++)tube(1.32*Math.cos(i*t/9),11.608,1.32*Math.sin(i*t/9),.128,2.357,'#333b61',6)
   tube(0,13.968,0,1.88,2.089,'#ed4a2f',11,.18)
   block(0,1.13,2.27,.991,1.827,.29,'#245690')
  })
  V.build('citadel',({block,tube,ball})=>{
   block(0,.01,0,5.74,5.56,5.74,'#ece0e0')
   block(0,0,2.91,1.75,3.29,.11,'#453967')
   for(let q=0;q<5;q++){
    let x=q===4?0:(q%2?2.37:-2.37),z=q===4?0:(q>1?2.37:-2.37),h=q===4?12:8
    tube(x,0,z,1.23,h,'#dcdeff',9,.892)
    tube(x,h-.667,z,1.267,.711,'#ffce63',9)
    tube(x,h,z,1.511,3.776,q===4?'#ff4c93':'#654dda',9,0)
    ball(x,h+3.82,z,.242,.242,.242,'#ffd752',6,4)
    for(let j=0;j<h-2;j+=2)block(x,j+.57,z+1,.577,.867,.29,'#684699')
   }
  })
  V.build('spire',({tube})=>{
   tube(0,0,0,3.84,.644,'#4a326d',8)
   for(let j=0;j<8;j++){
    let x=2.2*Math.cos(t*j/8),z=2.2*Math.sin(t*j/8),h=3.66+j%3*1.777
    tube(x,.642,z,.987,h,'#3865cf',5,1.369)
    tube(x,.642+h,z,1.369,h*.61,'#4ce8ff',5,.042)
   }
   tube(0,.261,0,1.14,10.89,'#9a4df4',6,1.978)
   tube(0,11.15,0,1.978,5.83,'#ffd4ff',6,0)
  })
  V.build('skydeck',({tube,block})=>{
   tube(0,0,0,3.81,.74,'#5286c7',12)
   tube(0,.741,0,2.613,8.67,'#d5e8ff',8,.815)
   for(let j=0;j<6;j++)tube(0,9.41+j*.561,0,3.522-j*.138,.561,['#ff7249','#ffe87c','#2658a6','#8ffaff','#2253a8','#ff7654'][j],14,3.37-j*.138)
   tube(0,12.78,0,1.31,5.57,'#ff7553',9,.043)
  })
  V.build('starSeal',({tube,face})=>{
   tube(0,.02,0,.545,.183,'#9151db',8,.521)
   for(let i=0;i<10;i++){
    let pt=j=>[Math.cos(t*j/10)*(j%2?.32:.66),.989+Math.sin(t*j/10)*(j%2?.32:.66),0]
    face(i%2?'#ffe441':'#ffb421',1,[0,.945,.329],pt(i),pt(i+1))
    face('#ffc42d',1,[0,.945,-.271],pt(i),pt(i+1))
   }
  })
 }


 function init(a,d){
  assets()
  let index=(a.n-1)%stops.length
  ;[a.city,a.landmark,a.landmarkType]=stops[index]
  a.awards=d.awards||0;a.ranks=d.ranks||[0,0,0]
  a.seals=d.seals||0;a.clean=d.clean||0;a.topCombo=d.topCombo||0
  a.sweep=!!d.sweep;a.cleaned=!!d.cleaned;a.found=0
  a.clockwork=d.clockwork||0
  a.sector=1+Math.floor((a.n-1)/stops.length)
  a.size=d.size??a.ranks[0]
  a.emblems=[]
  a.levelCost=1+Math.min(.95,.063*(a.n-1))
 }
 function location(a,u,v){
  const spots=[[7,-21],[-21,-7],[21,21],[-35,21],[35,-35],[7,35],[-21,-35],[-35,35]]
  let [x,z]=spots[(a.n-1)%spots.length]
  if(u===7&&v===-21)return [x,z]
  if(u===x&&v===z)return [7,-21]
  return [u,v]
 }
 function place(a,put){
  const marks=[[-14,-14],[14,-14],[0,28],[28,14],[-28,14],[14,28],[-14,-28],[28,-14]]
  const num=a.n<2?2:Math.min(5,Math.floor(a.n/3)+3)
  for(let j=0;j<num;j++){
   let [x,z]=marks[(j+a.n*3)%marks.length]
   let o=put('starSeal',2,x,z,.541)
   o.seal=true;a.emblems.push(o)
  }
 }
 function snapshot(a){
  const {awards,ranks,seals,clean,sweep,cleaned,topCombo,clockwork}=a
  return {awards,ranks,seals,clean,sweep,cleaned,topCombo,clockwork}
 }
 function consume(a,o){
  a.topCombo=Math.max(a.topCombo,a.combo)
  if(o.seal){
   a.awards++;a.seals++;a.found++;a.flash=.46
   A.message(a,'找到星星！永久星幣 +1');Impact.sound('coin')
  }
  if(o.tier===9){
   a.awards+=2;a.flash=.55
   a.done=true;a.auto=false;a.stick=null;a.dest=null;a.target=null;a.money+=300*a.n
   A.record(13,a.n);Impact.sound('boom');tone(745,.31)
  }
  if(a.sweep&&a.eaten===a.objects.length&&!a.cleaned){
   a.done=true;a.cleaned=true;a.stick=null;a.auto=false;a.clean++;a.awards+=4
   a.money+=1450*a.n;Impact.sound('coin')
  }
 }
 function open(a){
  let dlg=$('#observatory'),slot=$('#cityOffers')
  slot.replaceChildren();a.stick=null;a.dest=null
  const add=(tag,txt,root=slot)=>{
   let el=document.createElement(tag);el.textContent=txt;root.append(el);return el
  }
  add('p','★ '+a.awards+' 星幣　·　第 '+a.sector+' 輪　·　全清 '+a.clean+' 城')
  add('small','找到街上星星 +1，吞地標 +2，再把整座城市吞光 +4。升級跨城市保留。')
  for(let i=0;i<3;i++){
   let n=a.ranks[i],max=[4,10,12][i],cost=[6,4,3][i]+Math.ceil(n*1.76)
   let b=add('button',''),span=add('span',rare[i]+' Lv.'+n,b)
   add('small',info[i],span)
   let fee=add('em',n>=max?'滿級':'★ '+cost,b)
   b.className='buy '+(a.awards>=cost&&n<max?'ready':'')
   if(n>=max)b.disabled=true
   b.onclick=()=>{
    if(a.awards<cost){fee.textContent='差 '+(cost-a.awards)+' 星';tone(150);return}
    a.awards-=cost;a.ranks[i]++
    if(!i&&a.size<a.ranks[i]){a.size=a.ranks[i];a.flash=.6}
    games.get(13).save(a);Impact.sound('coin');open(a)
   }
  }
  const tours=add('div','');tours.className='skylines'
  stops.forEach(([name,land],i)=>{
   const index=(a.n-1)%stops.length
   let b=add('div',name,tours)
   b.className=i===index?'current':i<index?'won':''
   add('small',(i<index||i===index&&a.goal.eaten?'✓ ':'')+land,b)
  })
  add('small','生涯最長 '+a.topCombo+' 連吞　·　累計找到 '+a.seals+' 顆街頭星星')
  if(a.sweep&&!a.done){
   let finish=add('button','結束掃街，前往下一座城市')
   finish.onclick=()=>{dlg.close();a.done=true;games.get(13).activate(a)}
  }
  if(!dlg.open)dlg.showModal()
 }
 function controls(a){
  const y=a.hud+18
  A.pill('★ '+A.fmt(a.awards)+' 升級',48,y,12,'#ffec73','#291746ec',9)
  zone(0,a.hud,99,37,()=>open(a))
  if(a.sweep&&!a.done){
   const amount=a.objects.length-a.eaten
   A.pill('剩 '+amount+' 件',W/2,a.bottom-22,13,'#baffef')
  }
 }
 function win(a){
  rect(0,a.hud,W,H-a.hud,'#141233b8')
  let width=Math.min(W-20,315),h=Math.min(187,H-64),x=(W-width)/2,y=(H-h)*.5
  rounded(x,y,width,h,'#1b193ff9',18)
  A.text(a.cleaned?'整座城市都吞光了！':'吞下'+a.landmark+'！',W/2,y+h*.161,22,'#ffe579')
  A.text('吞 '+a.eaten+' 件　金幣 +'+A.fmt((a.cleaned?1450:300)*a.n)+'　★ +'+(a.cleaned?4:2),W/2,y+h*.338,14,'#f9feff')
  if(!a.cleaned){
   rounded(x+13,y+h*.485,width-26,h*.247,'#186f7a',9)
   A.text('繼續吞光全城　★ +4',W/2,y+h*.611,15,'#fffdaa')
   zone(x+10,y+h*.45,width-20,h*.315,()=>{
    a.sweep=true;a.done=false;a.auto=true;a.dest=null;a.stick=null;a.target=null
    a.power=5;a.cool=6;a.flash=.6;a.ttl=0
    games.get(13).save(a);Impact.sound('burst');update()
   })
  }else A.text('你已經全清 '+a.clean+' 城',W/2,y+h*.59,15,'#82ffdc')
  A.text('下一座城市  ›',W/2,y+h*.861,16,'#ffd953')
  zone(x,y+h*.748,width,h*.252,()=>games.get(13).activate(a))
 }
 return {assets,init,location,place,win,consume,snapshot,controls,open}
})()

