const idleCache={}
function readIdle(i){
 if(idleCache[i])return idleCache[i]
 try{return JSON.parse(localStorage.getItem('tinyIdle'+i))||{}}catch{return {}}
}
function saveIdle(won=false){
 let v={money:s.money,lv:s.lv.slice(),stage:s.n+(won?1:0)}
 if(id===8)Object.assign(v,{logs:s.logs,sold:won?0:s.sold})
 idleCache[id]=v
 try{localStorage.setItem('tinyIdle'+id,JSON.stringify(v))}catch{}
}
function initIdle(a){
 let data=readIdle(id)
 Object.assign(a,{money:data.money||0,lv:data.lv||[0,0,0],clock:0,fx:[],until:0})
 if(id===8){
 Object.assign(a,{logs:data.logs||0,sold:data.sold||0,price:3+Math.floor((a.n-1)/2),goal:135*a.n,px:.5,py:.43,job:-1,wait:0,helper:0,
 trees:Array.from({length:6},(_,i)=>({x:.18+i%3*.32,y:.29+Math.floor(i/3)*.32,hp:3+a.n+(i%3),max:3+a.n+(i%3),back:0,hit:0}))})
 }else Object.assign(a,{hp:12+4*a.lv[2],mobs:[],rays:[],pulse:0,spawn:0,shot:0,count:0,total:26+6*a.n,kills:0})
}
function resetIdle(){
 if(s.end===1){restart(s.n+1);return}
 if(id===8){s.job=-1;s.px=.5;s.py=.43;notice('已回到林地中央');return}
 restart(s.n)
}
function notice(msg){s.note=msg;s.until=t+1.1}
function sellLogs(){
 if(!s.logs){notice('點一棵樹開始砍伐');return}
 let gold=s.price*s.logs
 s.sold+=gold;s.money+=gold;s.logs=0;notice('售出木材  +'+gold+' 金');tone(800,.18)
 if(s.sold>=s.goal)finish(true,'木材訂單完成！')
 else{saveIdle();update()}
}
function rounded(x,y,w,h,col,r=7){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function disk(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
function line(x,y,u,v,w,col){c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
function shopTop(){return H-Math.min(64,H*.19)}
function shop(){
 let woods=id===8,labels=woods?['斧頭','背包','伐木工']:['砲擊','射速','城牆'],y=shopTop(),w=W/3
 rect(0,y,W,H-y,'#12132e')
 labels.forEach((name,i)=>{
 let lv=s.lv[i],cost=Math.ceil((woods?[24,30,54]:[18,24,22])[i]*Math.pow(1.44,lv)),cap=!woods&&i===1&&lv>=9,ok=!cap&&s.money>=cost
 rounded(i*w+3,y+3,w-6,H-y-6,ok?'#175643':'#363357')
 label(name+' '+lv,(i+.5)*w,y+(H-y)*.32,Math.min(15,(H-y)*.3),ok?'#76ffdc':'white',false)
 label(cap?'已滿級':'升級 '+cost+' 金',(i+.5)*w,y+(H-y)*.71,Math.min(14,(H-y)*.27,W/23),'#ffe07d',false)
 zone(i*w,y,w,H-y,()=>{
 if(!ok){notice(cap?'已滿級':'還差 '+(cost-s.money)+' 金');return}
 s.money-=cost;s.lv[i]++;tone(695);if(!woods&&i===2)s.hp+=4
 notice(name+' 升級！');saveIdle()
 })
 })
}
function topBar(words){
 rect(0,0,W,30,'#14182e')
 words.forEach((v,i)=>label(v,W*(i+.5)/3,15,Math.min(15,W/22),['#ffdc6e','white','#92ffce'][i],false))
}
function tip(str){
 let msg=s.until>t?s.note:str
 if(!msg)return
 let w=Math.min(W-6,msg.length*15+22)
 rounded((W-w)/2,shopTop()-26,w,23,'#131b32e6',10)
 label(msg,W/2,shopTop()-14,13,'white',false)
}
function woodCap(){return 10+8*s.lv[1]}
function harvest(a,num){
 let v=Math.min(woodCap()-s.logs,num)
 if(!v)return
 s.logs+=v;s.fx.push({x:a.x,y:a.y,text:'+'+v,life:.68});update();saveIdle()
}
function forest(dt){
 let cap=woodCap(),yMax=shopTop(),tile=Math.min(W*.23,H*.246),a=s.trees[s.job]
 if(!s.end){
 s.clock+=dt
 for(let tree of s.trees){if(tree.hp<=0&&(tree.back-=dt)<=0)tree.hp=tree.max;tree.hit-=dt}
 if(a&&a.hp>0&&s.logs<cap){
 let dx=a.x+.064-s.px,dy=a.y+.085-s.py,r=Math.hypot(dx,dy)
 if(r>.014){let k=Math.min(1,dt*1.25/r);s.px+=dx*k;s.py+=dy*k}
 else if((s.wait-=dt)<=0){
 s.wait=.31;a.hit=.15;tone(173,.065)
 let amount=Math.min(1+s.lv[0],a.hp,cap-s.logs)
 a.hp-=amount;harvest(a,amount)
 if(a.hp===0){a.back=3;s.job=-1;tone(486)}
 }}
 if(s.lv[2]&&s.logs<cap&&(s.helper-=dt)<=0){s.helper=1.25;harvest(s.trees[Math.floor(s.clock)%6],s.lv[2])}
 s.fx=s.fx.filter(f=>(f.life-=dt)>0)
 }
 rect(0,0,W,H,'#82ce66')
 for(let i=0;i<108;i++){let x=(i*199)%W,y=(i*71)%H;rect(x,y,4,3,'#60b461');rect(x+4,y-3,2,6,'#9bdb64');if(i%8===0)disk(x,y,2,'#fff4b0')}
 for(let i=0;i<6;i++){
 let tree=s.trees[i],x=tree.x*W,y=tree.y*H,r=tile*.29
 disk(x,y+5,r*.86,'#599f52')
 if(tree===a&&tree.hp>0){c.strokeStyle='#fff18b';c.lineWidth=3;c.beginPath();c.ellipse(x,y+6,r*1.2,r*.56,0,0,7);c.stroke()}
 rounded(x-r*.24,y-(tree.hp>0?r:3),r*.48,tree.hp>0?r+9:12,'#783f29',2)
 if(tree.hp>0){
 let u=x+(tree.hit>0?3:0)
 for(let [p,q,col] of [[0,0,'#166547'],[-.52,-.3,'#13814d'],[.52,-.36,'#259953'],[0,-.76,'#3fb743'],[-.18,-.94,'#7ed849']])disk(u+p*r,y-r*.94+q*r,r*(q===0?1:.73),col)
 if(tree.hp<tree.max){rounded(x-r,y+6,2*r,5,'#303443');rounded(x-r,y+6,2*r*tree.hp/tree.max,5,'#ffd240')}
 }else disk(x,y-2,r*.29,'#f7bd78')
 zone(x-W*.15,y-H*.18,W*.30,H*.29,()=>{
 if(!tree.hp)return notice('樹木正在生長')
 if(s.logs>=cap)return notice('背包滿了，先賣木材')
 s.job=i;s.wait=0;tone(360)
 })
 }
 let x=s.px*W,y=s.py*H
 sprite(c,0,x,y,Math.max(2,Math.floor(tile/23)))
 let ax=x-14,ay=y-(s.wait>.16?11:28)
 line(x-7,y-8,ax,ay,4,'#723c24');rounded(ax-6,ay-4,11,8,'#e8f6ff',2)
 if(s.lv[2])sprite(c,0,W*(.5+.33*Math.sin(s.clock)),H*.45,2)
 for(let f of s.fx)label(f.text,f.x*W,f.y*H-20-(.68-f.life)*48,17,'#ffec65')
 topBar([s.money+' 金','木材 '+s.logs+'/'+cap,'訂單 '+s.sold+'/'+s.goal])
 tip(s.logs>=cap?'背包滿了，點下方出售':s.job<0?'點樹自動砍伐，每根 '+s.price+' 金':'砍伐中，點其他樹換目標')
 shop()
}


function fortTick(dt){
 s.clock+=dt;s.pulse=Math.max(0,s.pulse-dt)
 if((s.spawn-=dt)<=0&&s.count<s.total){
 let boss=++s.count===s.total,ang=s.count*2.4+Math.random()*.95
 s.spawn=Math.max(.36,.82-s.n*.035)
 let hp=(3+Math.ceil(s.n*1.45)+Math.floor(s.count/11))*(boss?6:1)
 s.mobs.push({x:Math.cos(ang),y:Math.sin(ang),ang,hp,max:hp,boss,speed:(.145+s.n*.007+Math.random()*.06)*(boss?.58:1)})
 }
 s.rays=s.rays.filter(r=>(r.life-=dt)>0)
 s.mobs.sort((a,b)=>Math.hypot(a.x,a.y)-Math.hypot(b.x,b.y))
 s.shot-=dt
 if(s.shot<=0&&s.mobs.length){
 let a=s.mobs[0];a.hp-=2+2*s.lv[0]
 s.shot=.59*Math.pow(.84,s.lv[1]);s.rays.push({x:a.x,y:a.y,life:.115})
 tone(280,.035)
 }
 let earned=0
 for(let a of s.mobs){
 if(a.hp<=0){earned+=a.boss?28:5;s.kills++;continue}
 let r=Math.hypot(a.x,a.y),v=dt*a.speed/r,bend=Math.sin(3*s.clock+a.ang)*.24
 let dx=(a.x+a.y*bend)*v
 a.y-=(a.y-a.x*bend)*v;a.x-=dx
 if(r<.136){s.hp-=a.boss?8:2;a.hp=0;s.hit=.17;tone(97)}
 }
 s.hit=Math.max(0,(s.hit||0)-dt)
 s.mobs=s.mobs.filter(a=>a.hp>0)
 if(earned){s.money+=earned;saveIdle()}
 if(s.hp<=0){s.hp=0;finish(false,'基地陷落，升級保留！')}
 else if(s.count===s.total&&!s.mobs.length){s.money+=30;finish(true,'守住基地！獎勵 30 金')}
}
function fort(dt){
 if(s.run&&!s.end)fortTick(dt)
 let yMax=shopTop(),cx=W*.5,cy=(yMax+30)/2,rx=W*.46,ry=(yMax-38)*.455
 rect(0,0,W,H,s.hit?'#682749':'#142c40')
 for(let x=0;x<W;x+=24)rect(x,0,1,H,'#254359')
 for(let y=0;y<H;y+=24)rect(0,y,W,1,'#254359')
 for(let i=1;i<=3;i++){c.strokeStyle='#337088';c.lineWidth=1.4;c.beginPath();c.ellipse(cx,cy,rx*i/3,ry*i/3,0,0,7);c.stroke()}
 if(s.pulse>4.2){let k=(5-s.pulse)*1.35;c.strokeStyle='#68ffeb';c.lineWidth=4;c.beginPath();c.ellipse(cx,cy,rx*k,ry*k,0,0,7);c.stroke()}
 for(let r of s.rays){line(cx,cy,cx+r.x*rx,cy+r.y*ry,6,'#24daff');line(cx,cy,cx+r.x*rx,cy+r.y*ry,2,'white')}
 for(let a of s.mobs){
 let x=cx+rx*a.x,y=cy+ry*a.y,u=a.boss?4:2
 sprite(c,9,x,y+u*4,u)
 rounded(x-u*6,y-u*6,12*u,4,'#311a40',2);rounded(x-u*6,y-u*6,12*u*a.hp/a.max,4,'#ff6a76',2)
 }
 let r=Math.min(30,ry*.25)
 disk(cx,cy,r+4,s.pulse?'#6582a4':'#62ffea');disk(cx,cy,r,'#0f2250')
 sprite(c,13,cx,cy+14,Math.max(2,Math.floor(r/9)))
 label(s.pulse?'冷卻 '+Math.ceil(s.pulse):'震波',cx,cy+r+12,13,'#8fffee')
 zone(0,30,W,yMax-30,()=>{
 if(!s.run)return start()
 if(s.pulse>0)return notice('震波冷卻中')
 s.pulse=5;tone(456,.24)
 for(let a of s.mobs){a.hp-=4+s.lv[0];let k=Math.min(1.09,1/Math.hypot(a.x,a.y));a.x*=k;a.y*=k}
 })
 topBar([s.money+' 金','耐久 '+s.hp,'敵軍 '+s.count+'/'+s.total])
 tip(!s.run?'四面來襲，自動瞄準，點戰場放震波':s.clock<3?'擊殺賺金，點下方升級':'')
 shop()
}

