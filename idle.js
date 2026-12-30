const idleCache={}
function readIdle(i){
 if(idleCache[i])return idleCache[i]
 try{return JSON.parse(localStorage.getItem('tinyIdle'+i))||{}}catch{return {}}
}
function saveIdle(won=false){
 let v={money:s.money,lv:s.lv.slice(),stage:s.n+(won?1:0)}
 if(id===8)Object.assign(v,millSnapshot(),{burstCd:s.burstCd||0,rush:s.rush||0,logs:s.logs,sold:s.sold,value:s.value,lands:s.lands,area:s.area})
 idleCache[id]=v
 try{localStorage.setItem('tinyIdle'+id,JSON.stringify(v))}catch{}
}
function initIdle(a){
 let data=readIdle(id)
 Object.assign(a,{money:data.money||0,lv:data.lv||[0,0,0],clock:0,fx:[],until:0})
 if(id===8)initWoods(a,data)
 else Object.assign(a,{hp:12+4*a.lv[2],mobs:[],rays:[],pulse:0,spawn:0,shot:0,count:0,total:26+6*a.n,kills:0})
}
function resetIdle(){
 if(s.end===1){restart(s.n+1);return}
 if(id===8){travel(s.area);return}
 restart(s.n)
}
function notice(msg){s.note=msg;s.until=t+1.1}
function rounded(x,y,w,h,col,r=7){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function disk(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
function line(x,y,u,v,w,col){c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
function shopTop(){return H-Math.min(64,H*.19)}
function shop(){
 let labels=['砲擊','射速','城牆'],y=shopTop(),w=W/3
 rect(0,y,W,H-y,'#12132e')
 labels.forEach((name,i)=>{
 let lv=s.lv[i],cost=Math.ceil([18,24,22][i]*Math.pow(1.44,lv)),cap=i===1&&lv>=9,ok=!cap&&s.money>=cost
 rounded(i*w+3,y+3,w-6,H-y-6,ok?'#175643':'#363357')
 label(name+' '+lv,(i+.5)*w,y+(H-y)*.32,Math.min(15,(H-y)*.3),ok?'#76ffdc':'white',false)
 label(cap?'已滿級':'升級 '+cost+' 金',(i+.5)*w,y+(H-y)*.71,Math.min(14,(H-y)*.27,W/23),'#ffe07d',false)
 zone(i*w,y,w,H-y,()=>{
 if(!ok){notice(cap?'已滿級':'還差 '+(cost-s.money)+' 金');return}
 s.money-=cost;s.lv[i]++;tone(695);if(i===2)s.hp+=4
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

