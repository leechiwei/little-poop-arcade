const upgrades=[
 ['鑽頭','馬力','自動鑽機'],
 ['彈珠','撞擊力','彈速'],
 ['刀盤','時速','收割機']
]
const powers=['爆破採礦','彈珠狂潮','旋風收割']
function growthLabel(){
 let name=powers[id-10]
 return s.boost>0?name+'  '+Math.ceil(s.boost)+' 秒':s.cool>0?'充能中  '+Math.ceil(s.cool)+' 秒':name+'！'
}
function saveGrowth(){
 let d={stage:s.n,money:s.money,lv:s.lv.slice(),count:s.count,field:s.tiles.map(b=>[b.hp,b.max,b.rare]),cool:s.cool,boost:s.boost}
 idleCache[id]=d
 try{localStorage.setItem('tinyIdle'+id,JSON.stringify(d));localStorage.poopBest=JSON.stringify(records)}catch{}
 s.dirty=false
}
function initGrowth(a){
 let v=readIdle(id)
 Object.assign(a,{money:v.money||0,lv:v.lv||[0,0,0],count:v.count||0,boost:0,cool:0,clock:0,fx:[],combo:0,streak:0,saveTime:0,pulse:0,
 tx:.5,ty:.52,x:.5,y:.52,hit:0,auto:0,balls:[],bots:[],tiles:[],lastTone:0})
 fillField(a)
 if(v.field?.length===a.tiles.length){
 a.tiles.forEach((b,i)=>{[b.hp,b.max,b.rare]=v.field[i]})
 a.left=a.tiles.filter(b=>b.hp>0).length
 a.cool=v.cool||0;a.boost=v.boost||0
 if(!a.left)fillField(a)
 }
}
function fillField(a){
 let cols=id===10?5:id===11?6:20,rows=id===10?4:id===11?5:16
 a.cols=cols;a.rows=rows;a.tiles=[]
 for(let j=0;j<cols*rows;j++){
 let i=j%cols,k=Math.floor(j/cols),rare=Math.random()<.12
 let hp=id===12?1:Math.ceil((id===10?2:1.2)*(1+(a.n-1)*.4+Math.pow(a.n/12,2.2))*(.66+Math.random()*.65)*(rare?1.5:1))
 a.tiles.push({i,k,hp,max:hp,rare,flash:0,salt:Math.random()})
 }
 a.left=a.tiles.length
}
function gainTile(b,power,x,y){
 if(!b||b.hp<=0||s.intermission>0)return
 b.hp-=power;b.flash=.105
 if(b.hp>0)return
 s.left--
 s.streak=s.combo>0?s.streak+1:1;s.combo=1
 let reward=(id===12?1:4)*(b.rare?4:1)*(1+Math.floor(Math.sqrt(s.n-1)/2))
 if(s.streak>=10)reward*=2
 s.money+=reward;s.count++;s.dirty=true
 if(s.clock-s.lastTone>.115){tone(245+Math.min(14,s.streak)*29,.052);s.lastTone=s.clock}
 for(let i=0;i<(id===12?2:6);i++)s.fx.push({x,y,vx:Math.random()*116-58,vy:-40-Math.random()*90,color:b.rare?'#fff485':id===12?'#abfb38':'#52ecff',age:0})
 if(id!==12||b.rare)s.fx.push({x,y,txt:'+'+reward,age:0})
}
function superPower(){
 if(s.cool>0){notice('技能充能中');return}
 s.cool=15;s.boost=5;tone(832,.22);update()
}
function growthTouch(x,y,moving=false){
 s.tx=clampWood(x/W,.03,.97);s.ty=clampWood((y-34)/(shopTop()-34),.04,.96)
 if(!moving){s.hit=1;tone(350,.045)}
}
function growthShop(){
 let y=shopTop(),w=W/4,h=H-y
 rect(0,y,W,h,'#111328')
 upgrades[id-10].forEach((name,i)=>{
 let lv=s.lv[i],cost=Math.ceil([12,19,32][i]*1.56**lv)
 let cap=lv>=(id===12?[10,12,9]:id===11?[22,50,10]:[4,50,9])[i],ok=s.money>=cost&&!cap
 rounded(i*w+2,y+3,w-4,h-6,ok?'#12604d':'#353454')
 label(name+' '+(id===10&&i===0?1+Math.min(4,lv):lv+(id===10&&i===2||id===12&&i===2?0:1)),w*(i+.5),y+h*.31,Math.min(14,W/21),ok?'#8fffd6':'#fff',false)
 label(cap?'滿級':Arcade.fmt(cost)+' 金',w*(i+.5),y+h*.69,14,'#ffdc66',false)
 zone(i*w,y,w,h,()=>{
 if(cap||!ok){notice(cap?'已滿級':'還差 '+(cost-s.money)+' 金');return}
 s.money-=cost;s.lv[i]++;tone(716);s.pulse=.35;saveGrowth();notice(name+' 升級！')
 })
 })
}
function growth(dt){
 if(document.querySelector('dialog[open]'))dt=0
 s.intermission=Math.max(0,(s.intermission||0)-dt)
 let old=growthLabel()
 s.clock+=dt;s.cool=Math.max(0,s.cool-dt);s.boost=Math.max(0,s.boost-dt);s.combo-=dt;s.pulse-=dt
 if(old!==growthLabel())update()
 for(let b of s.tiles)b.flash=Math.max(0,b.flash-dt)
 let bottom=shopTop()
 c.save();c.beginPath();c.rect(0,30,W,bottom-30);c.clip()
 ;[mining,breaker,mowing][id-10](dt,bottom)
 s.hit=0
 s.fx=s.fx.filter(f=>(f.age+=dt)<.53)
 for(let f of s.fx){
 c.globalAlpha=Math.min(1,3*(.53-f.age))
 if(f.txt)label(f.txt,f.x,f.y-72*f.age,15,'#fff585')
 else rect(f.x+f.vx*f.age,f.y+f.vy*f.age+200*f.age*f.age,4,6,f.color)
 }
 c.globalAlpha=1;c.restore()
 if(!s.left){
 let bonus=30*Math.ceil(Math.sqrt(s.n));s.streak=0;s.combo=0;s.money+=bonus;records[id]=s.n++;fillField(s);s.intermission=.7;saveGrowth();update();notice('全清！獎勵 '+bonus+' 金');tone(966,.24)
 }
 if(s.dirty&&s.clock>s.saveTime){saveGrowth();s.saveTime=s.clock+1}
 topBar([s.money+' 金',s.combo>0&&s.streak>=3?s.streak+' 連擊'+(s.streak>=10?' ×2':''):['礦層 ','磚牆 ','草地 '][id-10]+s.n,'剩餘 '+s.left])
 if(s.until>t)tip('');else if(s.clock<3.8)tip(['拖曳鑽頭挖礦，買鑽機自動挖','點擊瞄準，賺金幣買更多彈珠','拖曳割草，雇用收割機自動清場'][id-10])
 growthShop()
}
function mining(dt,bottom){
 let top=86,h=(bottom-top)/4,w=W/5
 rect(0,30,W,bottom,'#302033')
 for(let j=0;j<10;j++)rect(0,30+j*35,W,3,'#452739')
 rect(0,32,W,42,'#57485c');rect(0,60,W,5,'#9f9699')
 for(let j=0;j<W;j+=23)rect(j,40,12,12,'#362e47')
 let index=Math.min(4,Math.floor(s.tx*5)),span=1+Math.min(4,s.lv[0])
 s.x+=(s.tx-s.x)*Math.min(1,dt*16)
 function mine(i,damage){
 let b=s.tiles.find(a=>a.i===i&&a.hp>0)
 if(b)gainTile(b,damage,(i+.5)*w,top+(b.k+.5)*h)
 }
 s.auto-=dt
 if(s.auto<=0||s.hit){
 s.auto=s.boost?.13:.32
 for(let j=0;j<span;j++)mine(clampWood(index-Math.floor(span/2),0,5-span)+j,(s.lv[1]+1)*(s.boost?3:1)*(1+s.lv[0]*.12))
 for(let j=0;j<s.lv[2];j++){
 let choices=s.tiles.filter(a=>a.hp>0)
 if(choices.length)mine(choices[j%choices.length].i,1+s.lv[1])
 }
 }
 for(let b of s.tiles){
 if(b.hp<=0)continue
 let x=b.i*w,y=top+b.k*h,r=Math.min(w,h)*.24
 rounded(x+1,y+1,w-2,h-2,'#532e32',4)
 rounded(x+2,y+1,w-4,h-6,b.flash?'#f9d39a':['#a45838','#96513b','#794344','#643c4c'][b.k],5)
 rect(x+6,y+4,w-12,3,'#ffc47766')
 let col=b.rare?'#ffca26':['#68f1fa','#7dbaff','#cc9cff'][Math.floor(b.salt*3)]
 c.save();c.translate(x+w*.5,y+h*.41);c.rotate(.7);rounded(-r*.72,-r*.72,r*1.44,r*1.44,col,2);rect(-r*.6,-r*.6,r*.96,r*.36,'#ffffffaa');c.restore()
 label(Math.ceil(b.hp),x+w*.5,y+h*.68,Math.min(15,h*.38))
 }
 function drill(x,y,u,metal){
 c.save();c.translate(x,y);c.scale(u,u)
 rounded(-17,-38,34,23,'#2c213b');rounded(-15,-37,30,17,metal,3)
 for(let j=0;j<3;j++)rect(-10+j*8,-35,4,12,'#493342')
 for(let j=0;j<4;j++){let a=13-3*j;rounded(-a,-18+j*5,a*2,5,j%2?'#9cb1c3':'#ebfaff',2);rect(-a+(s.clock*38%1)*a, -18+j*5,a*.48,4,'#6a829d')}
 c.restore()
 }
 for(let j=0;j<s.lv[2];j++){
 let alive=s.tiles.filter(a=>a.hp>0),b=alive[j%alive.length];if(!b)break
 drill((b.i+.5)*w+(j%3-1)*10,top+b.k*h+3,.68,'#49e0ee')
 }
 for(let j=0;j<span;j++){
 let i=clampWood(index-Math.floor(span/2),0,5-span)+j,b=s.tiles.find(a=>a.i===i&&a.hp>0)
 let y=b?top+b.k*h+5:bottom-7,x=(i+.5)*w
 rect(x-5,34,10,y-61,'#8995a2');rect(x-2,34,3,y-61,'#dcfaff')
 drill(x,y+Math.sin(s.clock*50)*2,1,s.boost?'#ff6342':'#ffd42e')
 }
}


function breaker(dt,bottom){
 let w=W/6,h=(bottom-34)*.117,r=clampWood(w*.086,3,7),count=(1+s.lv[0])*(s.boost?4:1)
 rect(0,30,W,bottom,'#101235')
 for(let i=0;i<70;i++)disk((i*97)%W,32+(i*57)%(bottom-32),1,'#59427a')
 for(let b of s.tiles){
 if(b.hp<=0)continue
 let x=b.i*w,y=34+b.k*h,col=b.rare?'#ffe461':['#dc6bff','#ff6392','#5cdeff','#5df7b2','#8c98ff'][b.k]
 rounded(x+2,y+2,w-4,h-4,col,5);rounded(x+4,y+4,w-8,h-8,b.flash?'#fffdce':'#302457',3)
 label(Math.ceil(b.hp),x+w*.5,y+h*.51,Math.min(h*.62,17),col,false)
 }
 let startY=bottom-17
 s.x+=(s.tx-s.x)*Math.min(1,dt*14)
 function aim(i){
 let angle=Math.atan2(s.tx*W-s.x*W,Math.max(40,(1-s.ty)*(bottom-30)))+Math.sin(i*2.4)*.5
 if(Math.abs(angle)<.13)angle=.2
 return {x:s.x*W,y:startY-8,vx:Math.sin(angle),vy:-Math.cos(angle),trail:[]}
 }
 if(s.hit)s.balls=s.balls.map((_,i)=>aim(i))
 if(s.balls.length>count)s.balls.length=count
 while(s.balls.length<count)s.balls.push(aim(s.balls.length))
 let speed=Math.min(430,(bottom-30)*.94)*(1+s.lv[2]*.08)
 let steps=Math.max(1,Math.ceil(speed*dt/5))
 for(let [i,a] of s.balls.entries()){
 a.trail.push([a.x,a.y]);if(a.trail.length>5)a.trail.shift()
 for(let m=0;m<steps;m++){
 let ox=a.x,oy=a.y
 a.x+=a.vx*speed*dt/steps;a.y+=a.vy*speed*dt/steps
 if(a.x<r||a.x>W-r){a.vx*=-1;a.x=clampWood(a.x,r,W-r)}
 if(a.y<32+r){a.vy=Math.abs(a.vy);a.y=32+r}
 if(a.y>=bottom-r){
 let alive=s.tiles.filter(b=>b.hp>0)
 let target=alive[(i+Math.floor(s.clock))%alive.length]
 if(target){
 let angle=Math.atan2((target.i+.5)*w-a.x,bottom-34-(target.k+.5)*h)
 a.vx=Math.sin(angle);a.vy=-Math.cos(angle)
 }else a.vy=-Math.abs(a.vy)
 a.y=bottom-r
 }
 let b=s.tiles.find(b=>b.hp>0&&a.x+r>b.i*w+2&&a.x-r<(b.i+1)*w-2&&a.y+r>36+b.k*h&&a.y-r<32+(b.k+1)*h)
 if(b){
 gainTile(b,1+s.lv[1],a.x,a.y)
 if(!s.boost){
 if(oy+r<=36+b.k*h||oy-r>=32+(b.k+1)*h)a.vy*=-1;else a.vx*=-1
 a.x=ox;a.y=oy
 }}
 }
 let col=s.boost?'#ffda50':'#47eefe'
 a.trail.forEach(([x,y],j)=>disk(x,y,r*(j+1)*.15,col+'70'))
 disk(a.x,a.y,r,col);disk(a.x-1,a.y-1,r*.55,'white')
 }
 rounded(s.x*W-20,startY,40,12,'#af6dff');rounded(s.x*W-7,startY-10,14,17,'#d6b5ff')
}
function mowing(dt,bottom){
 let w=W/s.cols,h=(bottom-31)/s.rows,alive=s.tiles.filter(b=>b.hp>0)
 rect(0,30,W,bottom,'#82b949')
 for(let b of s.tiles){
 let x=b.i*w,y=31+b.k*h
 if(!b.hp){rect(x,y,w+.2,h+.2,(b.i+b.k)%2?'#9ec84e':'#a8d65a');continue}
 rect(x,y,w+.2,h+.2,b.rare?'#ce8e25':'#28834b')
 for(let k=0;k<3;k++){
 let p=x+w*(k+.5)/3,v=y+h*(.96-.2*(k%2))
 line(p,v,p+w*.1*Math.sin(s.clock*2+b.i),v-h*(.5+b.salt*.45),Math.max(2,w*.24),b.rare?'#ffde48':['#51b739','#69c83e','#40ab52'][k])
 }
 }
 function mower(a,bot,index){
 let dest=bot?alive[(index*37+Math.floor(s.clock*.4))%alive.length]:null
 let u=bot&&dest?(dest.i+.5)/s.cols:s.tx,v=bot&&dest?(dest.k+.5)/s.rows:s.ty
 let dx=u-a.x,dy=v-a.y,d=Math.hypot(dx,dy),k=Math.min(1,dt*(bot?.21:.77)*(1+s.lv[1]*.085)*(s.boost?2:1)/(d||1))
 a.x+=dx*k;a.y+=dy*k
 let x=a.x*W,y=31+a.y*(bottom-31),r=Math.min(w,h)*(bot?.92:1.6)*(1+s.lv[0]*.105)*(s.boost?1.55:1)
 for(let b of alive)if(b.hp>0&&Math.hypot((b.i+.5)*w-x,31+(b.k+.5)*h-y)<r)gainTile(b,1,(b.i+.5)*w,31+(b.k+.5)*h)
 disk(x,y,r,'#ffffff34')
 c.save();c.translate(x,y);c.rotate(s.clock*16)
 for(let j=0;j<3;j++){c.rotate(Math.PI/3);rounded(-r,-2,r*2,4,'#e9f7e6',2)}
 c.restore()
 c.save();c.translate(x,y);if(bot)c.scale(.72,.72)
 rounded(-15,-9,30,24,'#263442');rounded(-12,-15,24,26,bot?'#49ceff':'#ff582c')
 rounded(-9,-11,18,15,'#334450');for(let j=0;j<3;j++)rect(-6+j*5,-9,2,11,'#92aeac')
 rounded(-9,7,18,4,'#ffe68c',2);c.restore()
 }
 while(s.bots.length<s.lv[2])s.bots.push({x:.5,y:.5})
 s.bots.forEach((b,i)=>mower(b,true,i));mower(s,false,0)
}

