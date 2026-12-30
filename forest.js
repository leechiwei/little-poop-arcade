const islands=[
 {name:'青松島',cost:0,rate:1,grass:'#93d958',shade:'#5eb248',leaf:['#13604f','#21804e','#32a347','#68c63d','#a0dc46']},
 {name:'紅楓島',cost:90,rate:2,grass:'#e8c569',shade:'#c59655',leaf:['#922f39','#bb3e26','#dd5723','#ff8a29','#ffbf37']},
 {name:'紫晶島',cost:360,rate:4,grass:'#74d5bd',shade:'#44a29f',leaf:['#422784','#663abe','#8f52d7','#bb76ef','#e699ff']}
]
const clampWood=(x,a,b)=>Math.min(b,Math.max(a,x))
const logPrice=()=> (3+Math.floor((s.n-1)/2))*islands[s.area].rate
function initWoods(a,d){
 let area=d.area||0
 Object.assign(a,{logs:d.logs||0,value:d.value??((d.logs||0)*(3+Math.floor((a.n-1)/2))),sold:d.sold||0,goal:135*a.n,area,lands:d.lands||1,
 px:area*12,py:1.35,cx:area*12,cy:.45,wait:0,face:1,gait:0,swing:0,trees:[],moved:false})
 for(let k=0;k<3;k++){
 let spots=[[-3.9,-4.65],[-2.3,-4.15],[2.4,-4.6],[4,-3.6],[-3.9,-2.1],[-2.23,-1.15],[2.45,-1.85],[-3.7,.18],[3.95,-1.57],[-1.95,1.45],[1.97,1.25],[-3.85,2.38],[3.86,2.75],[-2.6,4.63],[-.74,4.02],[1.22,4.65],[3.12,4.77]]
 spots.forEach(([x,y],i)=>{let hp=5+2*k+i%3;a.trees.push({x:x+12*k,y,i,k,hp,max:hp,back:0,hit:0})})
 }
 loadMill(a,d)
}
function stopWalk(){s.stick=null;s.dest=null;s.speed=0}
function travel(k){
 stopWalk();s.area=k;s.cx=s.px=k*12;s.cy=.45;s.py=1.35;s.swing=0;s.fx=[]
 notice(islands[k].name);saveIdle()
}
function woodMenu(){
 stopWalk()
 let dlg=$('#camp'),el=$('#goods')
 el.replaceChildren()
 let item=(tag,str)=>{let e=document.createElement(tag);e.textContent=str;el.append(e);return e}
 item('p',s.money+' 金　·　'+(s.boards?'木板 ':'原木 ')+s.logs+' / '+woodCap()+'　·　價值 '+s.value+' 金')
 function offer(title,desc,action,cost,cb){
 let b=item('button','');b.disabled=action==='尚未開放';b.className='buy '+(cost>s.money?'short':cost?'ready':'')
 let span=document.createElement('span'),sm=document.createElement('small'),em=document.createElement('em')
 span.textContent=title;sm.textContent=desc;span.append(sm);em.textContent=action;b.append(span,em)
 b.onclick=()=>{if(s.money<cost){em.textContent='還差 '+(cost-s.money)+' 金';tone(150);return}
 s.money-=cost;cb();tone(720);saveIdle();if(dlg.open)woodMenu()}
 }
 item('h3','木板加工　·　售價 ×2')
 let fee=s.mill?Math.round(180*1.7**(s.mill-1)):75
 offer(s.mill?'擴建加工廠 Lv.'+s.mill:'建造加工廠',s.mill?s.mill+' → '+(s.mill+1)+' 座鋸台，效率 +20%':'工人自動送貨，每根原木製成一片木板',fee+' 金',fee,()=>{
 s.mill++;if(s.mill===1){clearSite(s);notice('加工廠完工！')}
 })
 if(s.mill){item('p','加工中及排隊 '+batchCount(s.queue)+' 根　·　待運 '+batchCount(s.ready)+' 片');item('small','工人會送木板去賣。每座鋸台排滿 4 批時，工人會先賣原木。')}
 item('h3','工具與人手　·　訂單 '+s.sold+' / '+s.goal+' 金')
 ;['斧頭','背包','伐木工'].forEach((name,i)=>{
 let lv=s.lv[i],cost=Math.ceil([24,30,54][i]*1.44**lv)
 offer(i===2?'雇用伐木工 · 現有 '+lv+' 人':name+' Lv.'+lv,['每斧 '+(1+lv)+' 根 → '+(2+lv)+' 根','容量 '+woodCap()+' → '+(woodCap()+8)+' 根','每人背 5 根，自己砍樹、運貨和賣貨'][i],cost+' 金',cost,()=>{s.lv[i]++;if(i===2)s.crew.push(newLogger(s.crew.length))})
 })
 item('h3','林場開拓')
 islands.forEach((a,k)=>{
 let unlocked=k<s.lands,next=k===s.lands
 offer(a.name,'木材售價 ×'+a.rate+'　'+(unlocked?'已開放':'開拓費 '+a.cost+' 金'),unlocked?(s.area===k?'所在島嶼':'前往'):next?'開拓 '+a.cost+' 金':'尚未開放',unlocked||!next?0:a.cost,()=>{
 if(!unlocked&&!next)return
 if(next)s.lands++
 if(s.area!==k)travel(k)
 dlg.close()})
 })
 if(!dlg.open)dlg.showModal()
}
function woodDown(e,x,y){
 if(s.stick)return
 let a=zones.find(v=>x>=v.x&&y>=v.y&&x<v.x+v.w&&y<v.y+v.h)
 if(a){a.fn();return}
 s.dest=null;s.stick={id:e.pointerId,x,y,dx:0,dy:0,drag:false}
}
function woodMove(e){
 let j=s.stick
 if(!j||j.id!==e.pointerId)return
 let r=cv.getBoundingClientRect()
 j.dx=(e.clientX-r.left)*W/r.width-j.x;j.dy=(e.clientY-r.top)*H/r.height-j.y
 if(Math.hypot(j.dx,j.dy)>4)j.drag=true
}
function woodUp(e){
 let j=s.stick
 if(!j||j.id!==e.pointerId)return
 if(!j.drag){
 let a=s.touchables.slice().reverse().find(o=>Math.hypot((j.x-o.u)/o.w,(j.y-o.v)/o.h)<1)
 if(a?.market)return walkToMarket()
 if(a?.mill)return walkToMill()
 s.dest=a?{x:a.x,y:a.y}:{x:s.cx+(j.x-W/2)/s.zoom,y:s.cy+(j.y-H*.54)/(.65*s.zoom)}
 }
 s.stick=null
}
// Find a walkable route to the local trading pad on a quarter-tile grid.
function woodRoute(px,py,goal){
 const trees=s.trees.filter(a=>a.k===s.area)
 let start={x:Math.round(px*4),y:Math.round(py*4)},queue=[start],seen=new Set()
 for(let i=0;i<queue.length;i++){
 let a=queue[i]
 if(goal(a.x/4,a.y/4)){
 let dest=null
 for(let b=a;b;b=b.prev)dest={x:b.x/4,y:b.y/4,next:dest}
 return dest.next||dest
 }
 for(let [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1],[1,1],[1,-1],[-1,-1],[-1,1]]){
 let x=a.x+dx,y=a.y+dy,key=64*x+y
 if(seen.has(key)||Math.abs(x)>24||Math.abs(y)>20||Math.abs(x)>19&&Math.abs(y)>3)continue
 seen.add(key)
 if(Math.abs(x)<5&&y<-8&&y>-16||s.mill&&millBlock(x/4,y/4))continue
 if(trees.some(o=>(s.area*12+x/4-o.x)**2+(y/4-o.y)**2<.3364))continue
 queue.push({x,y,prev:a})
 }
 }
 return null
}
function woodWalk(goal){
 let home=s.area*12
 s.dest=woodRoute(s.px-home,s.py,goal)
 for(let r=s.dest;r;r=r.next)r.x+=home
}
function walkToMarket(){woodWalk((x,y)=>Math.abs(x)<=1&&y>=-2&&y<=-1)}
function walkToMill(){woodWalk((x,y)=>Math.abs(x+2.86)<.8&&y>=-1.5&&y<=-.75)}
function selling(w=s){
 let cash=w.value,board=w.boards
 s.money+=cash;s.sold+=cash;w.logs=0;w.value=0;w.boards=false;s.cash=.8
 if(s.offscreen)s.away=(s.away||0)+cash
 else if(w===s)tone(906,.22)
 else s.fx.push({x:w.x+s.area*12,y:w.y,num:cash+'金',life:.63})
 let old=s.n
 while(s.sold>=s.goal){s.sold-=s.goal;records[8]=Math.max(records[8],s.n);s.n++;s.goal=s.n*135}
 if(s.n>old){try{localStorage.poopBest=JSON.stringify(records)}catch{}if(!s.offscreen)update()}
 if(!s.offscreen&&(w===s||s.n>old))notice((w===s?'':'工人')+(board?'木板':'木材')+'賣出 +'+cash+' 金'+(s.n>old?'　訂單完成！':''))
 saveIdle()
}
function collectWood(a,num){
 let v=Math.min(woodCap()-s.logs,num)
 if(v<=0)return
 s.logs+=v;s.value+=v*logPrice();s.fx.push({x:a.x,y:a.y,num:v,life:.63})
 saveIdle()
}
function forestTick(dt){
 s.clock+=dt;s.wait-=dt;s.swing=Math.max(0,s.swing-dt);s.cash=Math.max(0,(s.cash||0)-dt)
 let j=s.stick,dx=0,dy=0,ax=s.area*12
 if(j?.drag){let m=Math.max(30,Math.hypot(j.dx,j.dy));dx=j.dx/m;dy=j.dy/m}
 else if(s.dest){
 let u=s.dest.x-s.px,v=s.dest.y-s.py,m=Math.hypot(u,v)
 if(m<.08){s.dest=s.dest.next||null;dx=dy=0}
 else {let k=Math.min(1,m/(dt*4.35));dx=u/m*k;dy=v/m*k*4.35/5.1}
 }
 let x=s.px+dx*dt*4.35,y=s.py+dy*dt*5.1
 let crossing=Math.abs(y)<1.04
 if(Math.abs(x-ax)>4.85&&crossing&&((x>ax&&s.area+1<s.lands)||(x<ax&&s.area>0))){
 y=clampWood(y,-.98,.98)
 if(Math.abs(x-ax)>6){s.area+=Math.sign(x-ax);notice(islands[s.area].name);saveIdle()}
 }else if(Math.abs(s.px-ax)>4.86&&Math.abs(x-ax)>4.85){
 y=clampWood(y,-.98,.98)
 if(Math.abs(x-ax)>6){s.area+=Math.sign(x-ax);notice(islands[s.area].name);saveIdle()}
 }else x=clampWood(x,ax-4.85,ax+4.85)
 y=clampWood(y,-5.1,5.15)
 let home=s.area*12
 if(s.mill&&millBlock(x-home,y)){
 if(Math.abs(s.px-home+2.86)>=1.04)x=home-2.86+Math.sign(s.px-home+2.86)*1.045
 else y=s.py<-2.6?-3.52:-1.775
 }
 if(Math.abs(x-home)<1.15&&y<-2.16&&y>-3.85){
 if(Math.abs(s.px-home)>=1.15)x=home+Math.sign(s.px-home)*1.15
 else y=s.py<-3?-3.85:-2.16
 }
 for(let a of s.trees){
 a.hit=Math.max(0,a.hit-dt)
 if(!a.hp&&(a.back-=dt)<=0&&Math.hypot(x-a.x,y-a.y)>.7)a.hp=a.max
 if(a.k!==s.area||!a.hp)continue
 let m=Math.hypot(x-a.x,y-a.y)
 if(m<.47&&m>0){x=a.x+(x-a.x)*.47/m;y=a.y+(y-a.y)*.47/m}
 }
 s.speed=Math.hypot(x-s.px,y-s.py)
 if(s.speed>.001){s.moved=true;s.gait+=s.speed*5;if(Math.abs(dx)>.1)s.face=Math.sign(dx)}
 else if(s.dest&&dt>0&&(dx||dy))s.dest=null
 s.px=x;s.py=y
 let ease=Math.min(1,dt*9)
 s.cx+=(x-s.cx)*ease;s.cy+=(y*.82-.52-s.cy)*ease
 let sellingNow=Math.abs(x-home)<1.39&&y>=-2.3&&y<=-.66
 let millNow=atMill(x-home,y)
 if(sellingNow&&s.logs)selling()
 if(millNow&&!s.boards&&(s.logs||s.ready.length))unloadMill(s)
 let near=null,r=1.34
 for(let a of s.trees)if(a.k===s.area&&a.hp){
 let m=Math.hypot(x-a.x,y-a.y)
 if(m<r){near=a;r=m}
 }
 s.near=near
 if(!sellingNow&&!millNow&&!s.boards&&s.logs<woodCap()){
 if(near&&s.wait<=0){
 s.wait=.36;s.swing=.28;s.face=near.x<x?-1:1;near.hit=.19
 let amount=Math.min(1+s.lv[0],near.hp,woodCap()-s.logs)
 near.hp-=amount;collectWood(near,amount);tone(near.hp?164:385,.08)
 if(!near.hp)near.back=6
 }
 }
 crewTick(dt)
 s.fx=s.fx.filter(f=>(f.life-=dt)>0)
}


function forest(dt){
 if(!document.querySelector('dialog[open]'))forestTick(dt)
 const z=s.zoom=Math.min(W/9.2,H/7.2,72),mid=H*.54
 const X=x=>W/2+(x-s.cx)*z,Y=y=>mid+(y-s.cy)*z*.65
 const draw=[]
 s.touchables=[]
 function at(x,y,paint){
 let u=X(x),v=Y(y)
 if(u<-z*2||u>W+z*2||v<-z||v>H+z*3)return
 c.save();c.translate(u,v);c.scale(z/50,z/50);paint();c.restore()
 }
 function poly(col,...pts){c.fillStyle=col;c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fill()}
 function oval(x,y,w,h,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()}
 function pill(x,y,str,col='#20354ce8',fg='white',size=13){
 let w=str.length*size+13
 rounded(x-w/2,y-10,w,21,col,8);label(str,x,y,size,fg,false)
 }
 function timber(x,y,w,h){
 rounded(x-w/2,y-h/2,w,h,'#763c23',h*.42);rounded(x-w/2,y-h/2,w,h*.62,'#be672e',h*.32)
 line(x-w*.35,y-h*.29,x+w*.32,y-h*.29,1.5,'#f3aa59')
 oval(x+w*.42,y,h*.48,h*.5,'#613720');oval(x+w*.42,y,h*.36,h*.4,'#ffd28b');disk(x+w*.42,y,h*.19,'#ce8546')
 }
 function pine(a){
 let p=islands[a.k].leaf
 rounded(-6,-30,12,33,'#753d2d',3);rect(-5,-28,4,29,'#b96c39')
 if(!a.hp){rounded(-6,-31,13,31,islands[a.k].grass,0);rounded(-8,-7,16,10,'#85402a',3);oval(0,-7,8,4,'#fbc376');oval(0,-7,5,2,'#ac6332');return}
 c.rotate(a.hit*.6)
 c.scale(.92+(a.i%3)*.07,.9+(a.i%4)*.065)
 if(a.k===1){
 for(let [x,y,r,i] of [[0,-34,29,0],[-15,-44,20,1],[16,-42,18,2],[1,-58,22,3],[-6,-65,13,4]]){
 poly(p[i],x-r,y,x-r*.74,y-r*.76,x+r*.12,y-r,x+r*.82,y-r*.64,x+r,y+r*.24,x+r*.46,y+r*.89,x-r*.56,y+r*.82)
 }
 }else if(a.k===2){
 for(let [x,y,k] of [[-14,-58,1],[15,-63,2],[0,-88,3]]){
 poly(p[k],0,-15,x-14,y+18,x,y,x+14,y+18)
 poly(p[k-1],0,-15,x,y+26,x+14,y+18)
 poly('#f6caff',x,y,x-14,y+18,x,y+26)
 }
 }else for(let j=0;j<3;j++){
 let w=31-j*6,y=-17-j*17
 poly(p[j],-w,y,-w*.68,y+6,0,y+10,w*.72,y+5,w,y,0,y-33)
 poly(p[j+1],-w,y,-w*.32,y+4,0,y-33)
 poly(p[j+2],-w*.32,y+4,w*.49,y,0,y-33)
 poly(p[j+1],w*.49,y,w,y,0,y-33)
 }
 if(a.hit>0)for(let i=0;i<5;i++)rect(Math.sin(i*34)*(.2-a.hit)*108,-7-120*a.hit*Math.abs(Math.cos(i*32)),5,4,'#ffe4a3')
 }
 function hut(){
 oval(6,0,72,22,'#24563149')
 rounded(-54,-56,108,58,'#844429',4)
 for(let j=0;j<6;j++)rect(-52,-51+j*9,104,7,j%2?'#d88a40':'#eb9d48')
 rect(-18,-37,36,40,'#663326');rect(-14,-34,28,36,'#442736')
 for(let i of [-1,1]){
 rounded(i*35-12,-37,24,23,'#713829',2);rect(i*35-9,-34,18,17,'#87e4f7')
 line(i*35,-34,i*35,-17,3,'#fff2b5');line(i*35-9,-26,i*35+9,-26,3,'#fff2b5')
 }
 rect(33,-93,14,40,'#98452f');rect(29,-96,22,8,'#73372c')
 poly('#862d30',-66,-47,-46,-87,46,-87,66,-47,66,-39,-66,-39)
 for(let j=0;j<8;j++){
 let l=-64+j*16,u=-46+j*11.5
 poly(j%2?'#fff0b8':'#ff5f44',l,-47,l+16,-47,u+11.7,-86,u,-86)
 rounded(l,-49,16,11,j%2?'#ffc97d':'#d33832',5)
 }
 rounded(-49,-91,98,9,'#af322d',3)
 for(let j=0;j<3;j++)timber(63,2-j*9,33,10)
 }
 function sawmill(){
 oval(0,4,56,15,'#37522f55')
 rounded(-45,-42,90,47,'#57352e',3)
 for(let i=0;i<7;i++)rect(-43+i*13,-40,10,43,'#d28449')
 rect(-27,-34,54,38,'#402d33');rect(-48,-48,96,9,'#254366')
 for(let j=0;j<8;j++)poly(j%2?'#1983ad':'#38aed3',-50+j*12.5,-48,-38+j*12.5,-48,-29+j*10,-76,-39+j*10,-76)
 rect(-40,-80,82,5,'#284869')
 rect(28,-97,12,26,'#595165');rect(26,-98,16,6,'#353549')
 if(s.queue.length)for(let i=0;i<3;i++){
 let p=(s.clock*.9+i/3)%1
 disk(34+p*12,-101-p*25,4+p*4,'rgba(255,255,255,'+(.76-p*.74)+')')
 }
 for(let j=0;j<3;j++)timber(-33,-j*8,31,9)
 c.save();c.translate(0,-16);if(s.queue.length)c.rotate(s.clock*4)
 for(let i=0;i<10;i++){c.rotate(Math.PI/5);poly('#efffff',-5,-10,2,-17,4,-9)}
 disk(0,0,12,'#a3c2ce');disk(0,0,5,'#34485a');c.restore()
 for(let j=0;j<Math.min(6,1+batchCount(s.ready));j++)plank(32,-j*5)
 for(let j=0;j<Math.min(s.mill,6);j++)disk(-32+12*j,-70,3.8,j<s.queue.length?'#92ff77':'#ffdb58')
 if(s.queue.length){
 let a=s.queue[0]
 rounded(-33,-62,66,8,'#173448');rounded(-32,-61,64*(1-a.left/a.total),6,'#ffe051')
 }
 }
 function plank(x,y){
 rounded(x-17,y-3,34,6,'#914623',1);rect(x-17,y-4,34,4,'#ffcf68');rect(x+11,y-3,5,4,'#ee9345')
 }
 function worker(w=s){
 let helper=w!==s,f=w.face,bob=w.speed>.001?Math.sin(w.gait):0
 if(helper)c.scale(.82,.82)
 c.scale(f,1);c.translate(0,-Math.abs(bob)*3)
 for(let i of [-1,1]){
 let tx=i*7+3*bob*i,ty=-6-bob*i*4
 line(i*5,-18,tx,ty,8,'#214786');rounded(tx-5,ty-3,12,8,'#41273a',3)
 }
 rounded(-13,-34,25,21,'#c64427',7);rounded(-9,-34,18,21,'#1b66af',4);rounded(-7,-28,14,10,'#368adb',2)
 rounded(-12,-54,27,24,'#87442c',8);rounded(-7,-50,23,19,'#ffbf79',7)
 for(let i of [2,12])oval(i,-41,1.65,2.7,'#342638')
 rounded(-15,-61,32,18,helper?'#268fca':'#ff9a14',9);rounded(-16,-52,37,6,helper?'#65e4fa':'#ffd24b',2);rounded(-5,-63,8,14,'#fff497',3)
 if(w.logs){
 rounded(-20,-33,12,19,'#673e2e',3)
 let n=Math.min(w.logs,22),step=Math.min(7,76/n)
 for(let i=0;i<n;i++)(w.boards?plank:timber)(-21+Math.sin(i*1.5+w.gait)*1.4,-26-i*step,31,Math.min(9,step+2))
 }
 c.save();c.translate(10,-25);c.rotate(.28+Math.sin(w.swing/.28*Math.PI)*1.52)
 line(0,6,8,-19,4,'#793c28');poly('#394358',3,-25,20,-28,20,-13,4,-17);poly('#d7f6ff',14,-27,21,-29,21,-13,14,-15)
 disk(2,0,5,'#ffbd78');c.restore()
 }
 let sea=c.createLinearGradient(0,0,0,H);sea.addColorStop(0,'#21bfd0');sea.addColorStop(1,'#098fc2');rect(0,0,W,H,sea)
 for(let i=0;i<42;i++)rect((i*113+s.clock*8)%W,i*47%H,14,2,'#b9ffff70')
 for(let k=0;k<3;k++){
 let home=12*k,is=islands[k],u=X(home),v=Y(0),w=z*10.45,h=z*7.56
 if(u+w/2<-z||u-w/2>W+z)continue
 for(let [off,col] of [[.6,'#82e8ea'],[.48,'#874c35'],[.24,'#c68148'],[.1,is.shade],[0,is.grass]])rounded(u-w/2,v-h/2+off*z,w,h,col,z*.78)
 at(home,0,()=>{
 for(let i=0;i<190;i++){
 let x=Math.sin(i*527)*244,y=Math.cos(i*717)*175
 if(Math.abs(x)>222&&Math.abs(y)>153)continue
 oval(x,y,3+i%6,2+i%3,is.shade+'64')
 if(i%6===0){poly(is.shade,x-5,y,x-6,y-7,x,y-1,x+4,y-6,x+3,y);if(i%12===0){disk(x+4,y-6,3,'#fff6d0');disk(x+4,y-6,1.5,'#ff8535')}}
 }
 if(s.mill){
 line(-141,-39,-141,3,62,'#ebc174');line(-141,3,0,3,42,'#ebc174')
 rounded(-187,-58,88,40,'#ffed94',7);rounded(-184,-55,82,34,'#237c92',6)
 for(let i=0;i<3;i++)poly('#a1ffff',-174+i*23,-32,-165+i*23,-44,-156+i*23,-32)
 }
 line(0,-69,0,12,63,'#ebc174');line(0,4,244,4,44,'#ebc174')
 if(k)line(-245,4,0,4,44,'#ebc174')
 for(let i=0;i<25;i++)oval((i*67)%232,Math.sin(i*33)*12,4,2,'#d4a75e')
 rounded(-66,-70,132,49,'#ffed94',13);rounded(-62,-66,124,41,'#70ba5a',11)
 rounded(-57,-63,114,34,'#479854',9)
 for(let i of [-1,0,1]){let x=i*31;poly('#fff8aa',x,-59,x-10,-46,x-4,-46,x-4,-36,x+4,-36,x+4,-46,x+10,-46)}
 })
 if(k<2)at(home+6,0,()=>{
 for(let i=-4;i<=4;i++){rounded(i*12-6,-34,11,68,'#96552f',2);rounded(i*12-6,-35,11,60,'#e5a054',2)}
 for(let j of [-1,1]){line(-51,j*30,51,j*30,5,'#8a472a');for(let i of [-1,0,1])rounded(47*i-5,30*j-14,10,18,'#b37539',3)}
 if(k+1>=s.lands){rounded(-55,-40,10,78,'#72342d');for(let i=0;i<5;i++)rect(-55,-39+i*16,10,8,'#ffd85c')}
 })
 draw.push({x:home,y:-2.25,paint:hut})
 s.touchables.push({market:true,x:home,y:-1.45,u,v:Y(-2.6),w:1.25*z,h:1.35*z})
 if(s.mill){
 draw.push({x:home-2.86,y:-1.79,paint:sawmill})
 s.touchables.push({mill:true,u:X(home-2.86),v:Y(-2.4),w:1.05*z,h:z})
 }
 }
 for(let a of s.trees){
 let u=X(a.x),v=Y(a.y)
 if(u<-z||u>W+z||v<-z||v>H+2*z)continue
 oval(u+z*.09,v,z*(a.hp?.61:.26),z*.19,'#21552d50')
 if(a.hp)s.touchables.push({x:a.x,y:a.y,u,v:v-z*.57,w:z*.58,h:z*.85})
 draw.push({x:a.x,y:a.y,paint:()=>{if(Math.abs(s.px-a.x)<.82&&a.y>s.py&&a.y-s.py<2.7)c.globalAlpha=.34;pine(a)}})
 }
 for(let w of s.crew){
 let x=w.x+s.area*12
 oval(X(x),Y(w.y),z*.32,z*.13,'#23483077')
 draw.push({x,y:w.y,paint:()=>worker(w)})
 }
 oval(X(s.px),Y(s.py),z*.44,z*.18,'#23483077')
 draw.push({x:s.px,y:s.py,paint:()=>worker()})
 draw.sort((a,b)=>a.y-b.y).forEach(o=>at(o.x,o.y,o.paint))
 let home=s.area*12,shopX=X(home),shopY=Y(-2.25)-1.56*z
 let markerX=clampWood(shopX,44,W-44),markerY=clampWood(shopY,52,H-56)
 if(s.mill){
 let u=clampWood(X(home-2.86),42,W-42),v=clampWood(Y(-1.79)-z*1.91,52,H-54)
 if(Math.abs(u-markerX)<86&&Math.abs(v-markerY)<25)v=markerY+26
 pill(u,v,s.ready.length?'木板 '+batchCount(s.ready):s.queue.length?'加工 '+batchCount(s.queue):'加工廠','#0c506b','#ffffbb',12)
 zone(u-35,v-12,70,25,walkToMill)
 }
 pill(markerX,markerY,'木材收購','#683629','#ffed95',13)
 zones.push({x:markerX-36,y:markerY-13,w:72,h:26,fn:walkToMarket})
 if(s.area<2&&X(home+4.75)<W+26){
 let i=s.area+1,u=clampWood(X(home+4.75),43,W-43),v=clampWood(Y(0)-z*.58,68,H-59)
 pill(u,v,i<s.lands?islands[i].name:'開拓 '+islands[i].cost+' 金','#433260','#fff5a0',12)
 zone(u-42,v-14,84,30,woodMenu)
 }
 for(let f of s.fx)label('+'+f.num,X(f.x),Y(f.y)-z-(.63-f.life)*45,16,'#ffef8c')
 topBar([s.money+' 金',(s.boards?'木板 ':'木材 ')+s.logs+'/'+woodCap(),islands[s.area].name])
 if(s.stick?.drag){
 let {x,y,dx,dy}=s.stick,m=Math.max(1,Math.hypot(dx,dy)/26)
 disk(x,y,31,'#13293863');disk(x+dx/m,y+dy/m,14,'#ffffffbc')
 }
 let msg=s.until>t?s.note:s.boards?'木板值 '+s.value+' 金，送往收購站':s.logs===woodCap()?(s.mill?'送到加工廠，木板售價翻倍':'背包滿了，跑到商店自動賣出'):s.mill&&s.ready.length?'加工完成，可到廠領取木板':!s.moved&&!s.crew.length?'滑動跑步，靠近樹木自動砍伐':s.logs?'背上木材值 '+s.value+' 金':s.crew.length?'伐木工 '+s.crew.length+' 人　·　'+(s.mill?'鋸台 '+s.mill+' 座':'自動砍樹賣木材'):'木材每根 '+logPrice()+' 金'
 pill(W/2,H-19,msg)
}

