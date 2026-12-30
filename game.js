const $=s=>document.querySelector(s), cv=$('#screen'),c=cv.getContext('2d'),go=$('#go'),nav=$('nav'),names=['蓄力跳跳','拔銷救貓','勇者爬塔','倒水分色','倍增大軍','堆高高','十倍火力','貓咪塔防','伐木大亨','孤塔生存','深地鑽探','彈珠爆破','割草富翁']
for(let [i,g] of games)names[i]=g.name
const pal={k:'#241934',w:'#fffef2',s:'#c3bce1',p:'#fe939c',r:'#ed3851',o:'#f88628',y:'#ffcf35',l:'#fff695',b:'#469df8',a:'#85f6ff',g:'#59e488',v:'#9a68fa',m:'#ad542b',d:'#683442'}
const sprites=[
'...kk.....kk.../...kwk...kwk.../...kpwkkkwwk.../..kwwwwwwwwwk../..kwwwwkwkwkk../..kwppwkwkwkk../..kswwwwwwwsk../kkkrrrrrrrrk.../.rrkwwwwwwk..kk/kkkwswwwwwwkksk/..kswwskwwwksk./...kkkkkkkkkk../...kswk.kswk.../...kkk..kkk....',
'..........kkk../.........kylyk./........kylkyk./.......kylokyk./......kylo.kk../.....kylo....../....kylo......./...kylo......../..kylo........./.kylo........../kyo............/kk.............',
'..........kkkk./.........kawk../........kawsk../.......kawsk.../..kk..kawsk..../..kykkawsk...../...kyywsk....../....kyyk......./...kvkyyk....../..kvk.kyk....../.kyk...kk....../.kk............',
'....kkkkkk..../....kawwak..../.....kawk...../.....kawk...../....kawwak..../...kawwwsak.../..kavvvvvvak../.kavwvvvvvvak./.kawvvvvvvvak./.kavvvvvvvvak./..kssssssss k../...kkkkkkkk...'.replace(' ',''),
'..kkk....kkk../.kaabk..kaabk./.kabbk..kabbk./..kkk....kkk../.kbbbk..kbbbk./kabbkkkkkkbbbk/kbbkylllyykbbk/.kkkylkykykkk./...kyykykyk.../....kkkkkk..../...koyyyyok.../..koyyyyyyok../..kkkyyykkk.../...kkk.kkk....',
'....kkkkkkkkkk/....kllllllyyk/....kyyyyyyyyk/....kooooooook/..kkkkkkkkkkk./..kaaaaaaabk../..kbbbbbbbbk../..kvvvvvvvvk../kkkkkkkkkkk.../kpppppppprk.../krrrrrrrrrk.../kmmmmmmmmmk.../kkkkkkkkkkk...',
'......kk......./.....kyyk....../.....koyyk...../....kyllyyk..../...kyyyyyyyk.../..kyooyyyyook../.kyllyyyyyyyyk./.kyykkyyykkyyk./kyyykkyyykkyyyk/koyyyyyyyyyyyok/koyyykwwwkyyyok/.kooyykkkyyook./..kkkkkkkkkkk..',
'..kkkkkkkkk../kkkylllllykkk/kykyyyyyyykyk/kyklyyyyyokyk/.kkyyyyyyokk./...koyyyok.../....koyok..../.....kyk...../.....kyk...../...kkyyykk.../...kmmmmmk.../...kkkkkkk...',
'..kkk../.klyyk./klyoyyk/klyoyyk/klyoyyk/.kyyok./..kkk..',
'....kkkkk..../..kkgggggkk../.kgwgggggggk./kgwgggggggggk/kggkkgggkkggk/kggkkgggkkggk/kggggkkkggggk/.kkkkkkkkkkk.']
sprites.push('.....kkk...../....klyyk..../.....kok...../...kkkkkkk.../...kassssk.../...kbbbbbkk../..kbbbbbbbk../.kawawawawak./.kbbbbbbbbbk./.kkkkyyykkkk./...koyyyok.../...kooyook.../..kkkkkkkkk..','kkykk...kkykk/kyyyk...kyyyk/kswskkkkkswsk/kwwwwwwwwwwwk/.ksswwwwwssk./.kwwkwwwkwwk./.ksskkkkkssk./.kwwwwwwwwwk./.ksswwwwwssk./.kwwkyyykwwk./.kswkoookwsk./kkkkkkkkkkkkk')
sprites.push('......kk....../.....kggk...../....kglggk..../...kgllgggk.../..kgllgggggk../...kkggggkk.../..kglggggggk../.kglggggggggk./..kkggggggkk../.kglggggggggk./kggggggggggggk/kkkkkmmodkkkkk/....kmodk...../....kkkkk.....','.....kak....../....kabak...../...kabwbak..../..kabbwbbak.../.kaabwwwbaak../kabbawwwabbak/.kbbawwwabbk../..kbbawabbk.../...kbbabbk..../..kswwwwsk..../.kswvvvvwsk.../kswvvaavvwsk../kkkkkkkkkkkkk.')
sprites.push('....kkkkkk..../...kyoyoyok.../...kyoyoyok.../..kkkkkkkkkk../..kyllllllyk../..kooooooook../...kkkkkkkk.../...ksswwwsk.../....kwwssk..../....ksswwk..../.....kwwk...../.....kssk...../......kk......','...kkkk..kkkk./..kbyyk..krrk./..kkkkk..kkkk./.kvvvk.kkkkkk./.kkkkk.kggggk./.......kkkkkk./....kkk......./...kawwk..kk../...kabbk.kwak./....kkk...kk../.kkkkkkkkkkkk./.kvvvvvvvvvvk./.kkkkkkkkkkkk.','kk............/kwk.........../.kwk........../..kwkkkkkkk.../...kryyyyyrk../..kkrrrrrrrkk./.kggggggggggk./.kkkkkkkkkkkk./.kswk....kswk./.kkk..g..kkk../....ggg..gg.../..gggggggggg../.gggggggggggg.')
for(let [i,g] of games)sprites[i+4]=g.sprite
function badge(i){return i>5?i+4:i}
function sprite(ctx,i,x,y,u){let rows=sprites[i].split('/');rows.forEach((r,j)=>[...r].forEach((p,h)=>{if(pal[p]){ctx.fillStyle=pal[p];ctx.fillRect(Math.round(x-rows[0].length*u/2)+h*u,Math.round(y-rows.length*u)+j*u,u,u)}}))}
function icon(el,i,n){let a=document.createElement('canvas');a.width=a.height=16;a.style.width=n+'px';sprite(a.getContext('2d'),i,8,15,1);let img=document.createElement('img');img.width=img.height=n;img.alt='';img.src=a.toDataURL();el.append(img)}
icon($('#logo'),6,42);icon($('#cup'),7,30)
Speaker.install()
let id=0,S=[],s,W,H,t=0,base,bg,records=[0,0,0,0,0,0]
try{records=JSON.parse(localStorage.poopBest)}catch{}
records=names.map((_,i)=>Number(records?.[i])||0)
function rect(x,y,w,h,col,ctx=c){ctx.fillStyle=col;ctx.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))}
function label(str,x,y,size=16,color='white',edge=true){c.font='1000 '+size+'px system-ui,sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=4;c.strokeStyle='#242042';if(edge)c.strokeText(str,x,y);c.fillStyle=color;c.fillText(str,x,y)}
function box(x,y,w,h,color='#252243',border='#17132e'){rect(x+3,y,w-6,h,border);rect(x,y+3,w,h-6,border);rect(x+3,y+3,w-6,h-6,color)}
function landscape(){
let a=document.createElement('canvas');a.width=W;a.height=H;let g=a.getContext('2d'),R=(...v)=>rect(...v,g),seed=28,rand=()=> (seed=seed*16807%2147483647)/2147483647
let grad=g.createLinearGradient(0,0,0,H*.8);grad.addColorStop(0,'#489df7');grad.addColorStop(.75,'#a1edff');grad.addColorStop(1,'#ffeeb4');R(0,0,W,H,grad)
function cloud(x,y,u){for(let j=0;j<2;j++)for(let [dx,dy,w,h] of [[0,0,28,2],[2,-2,23,4],[5,-5,10,6],[7,-7,6,8],[16,-3,6,4],[29,0,3,1]])R(x+dx*u,y+dy*u-j*u,w*u,h*u,j?'#fffdf0':'#cff5ff')}
cloud(-20,H*.27,3);cloud(W*.34,H*.17,2);cloud(W*.72,H*.32,4);cloud(W*.15,H*.42,2)
for(let i=0;i<34;i++){let x=rand()*W,y=rand()*H*.45;R(x,y,2,2,'#ffffffaa');if(i%4==0){R(x-2,y,6,2,'#fff');R(x,y-2,2,6,'#fff')}}
for(let i=0;i<3;i++)for(let x=0;x<W;x+=3){let y=H*(.55+i*.126)+Math.sin(x*.026+i*4)*24+Math.cos(x*.048+i)*9;y=Math.floor(y/3)*3;R(x,y,3,H-y,['#73c6df','#4ca7c2','#357fa2'][i]);if(i<2)R(x,y,3,6,['#9ddbdc','#63c3c5'][i]);if(i&&rand()<.3)for(let j=0;j<5;j++)R(x-j*2,y-19+j*5,j*4+3,6,i==1?'#4ca7c2':'#357fa2')}
for(let i=0;i<2;i++)for(let x=0;x<W;x+=8){let y=H*(.88+i*.09)-rand()*26;for(let j=0;j<10;j++)R(x-j*2,y+j*4,j*4+4,H,i?'#20395e':'#255275')}
bg=a}
function resize(){let r=cv.getBoundingClientRect();H=cv.height=Math.round(r.height/1.14);W=cv.width=Math.round(r.width/1.14);if(id===6||id>=8){cv.width=W*2;cv.height=H*2;c.scale(2,2);cv.style.imageRendering="auto"}else cv.style.imageRendering="pixelated";base=Math.round(H*.68);landscape()
let a=$('#stars');a.width=innerWidth;a.height=innerHeight;let g=a.getContext('2d');for(let i=0;i<a.width*a.height/5700;i++){let x=Math.random()*a.width,y=Math.random()*a.height;rect(x,y,2,2,'#7978ac99',g);if(i%9==0){rect(x-3,y,8,2,'#544e86',g);rect(x,y-3,2,8,'#544e86',g)}}}
resize();window.addEventListener('resize',resize)
if(window.ResizeObserver)new ResizeObserver(()=>{let r=cv.getBoundingClientRect();if(Math.round(r.height/1.14)!==H||Math.round(r.width/1.14)!==W)resize()}).observe(cv)
let focused=false
function focusPlay(next){
 focused=next;document.body.classList.toggle('focused',next)
 let title=next?'還原畫面':'放大遊戲'
 $('#fit').setAttribute('aria-label',title);$('#fit').title=title
 resize()
}
$('#fit').onclick=()=>{
 focusPlay(!focused)
 const root=document.documentElement
 try{
  if(focused&&navigator.maxTouchPoints>0&&!document.fullscreenElement&&root.requestFullscreen)root.requestFullscreen({navigationUI:'hide'})?.catch(()=>{})
  else if(!focused&&document.fullscreenElement)document.exitFullscreen()?.catch(()=>{})
 }catch{}
}
document.addEventListener('fullscreenchange',()=>{if(focused&&!document.fullscreenElement)focusPlay(false)})
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&focused&&!document.querySelector('dialog[open]'))focusPlay(false)})
function cliff(x,y,w){
rect(x,y,w,H,'#302043');for(let i=0;i<w-5;i+=12)for(let j=16;j<H-y;j+=12)rect(x+i+3,y+j,Math.min(w-i-5,12),12,['#844238','#a35139','#663646','#93473e'][Math.abs(Math.floor(Math.sin(i*88+j)*35))%4])
for(let i=3;i<w-7;i+=9){rect(x+i,y+9,9,10+i%7,'#4d302c');rect(x+i,y+5,9,8+i%7,'#318740');rect(x+i,y+3,9,6+i%5,'#82da36');if(i%5===0)rect(x+i,y-5,3,6,'#75d539')}
rect(x-2,y,w+4,4,'#334434');rect(x,y+3,w,4,'#c6fa45');rect(x,y+7,w,4,'#76cd33')}
function flag(x,y){rect(x-2,y-56,5,56,'#302442');rect(x,y-55,2,55,'white');rect(x-3,y-60,7,6,'#ffda44');for(let i=0;i<9;i++)rect(x+3+i*3,y-54+Math.sin(i*.8+t*4)*2,3,18-i*.6,'#f63450');rect(x+9,y-49,6,6,'white')}

const actions=['長按蓄力，放開跳！','點插銷，避開岩漿','點比你弱的怪物','先點來源，再點空瓶或同色','選一扇門前進','點一下放方塊','出發！','開始第 1 波','出售木材','開始防守']
function fresh(n){
let z={n,end:0,msg:'',x:0,h:0,dir:1,charge:0,chosen:-1,step:0}
if(id==1){z.lava=n%2;z.pins=[1,1,1];z.hot=n>1}
if(id==2){let a=n+4;z.power=a;z.foes=[a-1,a+2,3*a,5*a,10*a,19*a].sort(()=>Math.random()-.5)}
if(id==3){let k=Math.min(5,2+Math.floor(n/2));z.vials=Array.from({length:k},(_,i)=>Array(4).fill(i));z.vials.push([],[])
// Reverse legal pours to guarantee a solution
for(let j=0;j<40+n*3&&j<180;j++){let v=z.vials,choices=[];v.forEach((a,i)=>v.forEach((b,h)=>{if(i!=h&&a.length&&b.length<4&&(a.length==1||a.at(-1)==a.at(-2))&&(b.length||a.length>1))choices.push([a,b])}));if(!choices.length)break;let [a,b]=choices[Math.floor(Math.random()*choices.length)];b.push(a.pop())}
if(z.vials.every(a=>!a.length||a.length==4&&new Set(a).size==1))return fresh(n);z.history=[]}
if(id==4){z.power=3+n;let p=z.power;z.gates=Array.from({length:4},(_,j)=>{let m=2+Math.floor(Math.random()*2),a=Math.max(1,Math.round(p*(m-1)*(.5+Math.random())));let g=[['×'+m,v=>v*m],['+'+a,v=>v+a]];p=Math.max(p*m,p+a);return Math.random()<.5?g:g.reverse()});z.target=p}
if(id==5){z.blocks=[[.33,.34]];z.x=0;z.w=.34}
if(id===6)setupRun(z)
if(games.has(id))return games.get(id).init()
if(id>=10)initGrowth(z)
else if(id>=8)initIdle(z)
if(id===7)Object.assign(z,{money:n>=7?180:120,hp:5,wave:0,towers:Array(6).fill(0),cd:Array(6).fill(0),mobs:[],beams:[],clock:0})
return z}
function update(){
$('#tag').textContent='LV.'+String(s.n).padStart(2,'0');$('#title').textContent=names[id];$('#best').replaceChildren();icon($('#best'),7,23);$('#best').append('最高 '+records[id]+' 關')
if(games.has(id)){Arcade.refresh(s);go.classList.remove('down');return}
go.textContent=id>=10?growthLabel():s.end?(s.end>0?'下一關':'再試一次'):id===8?'升級與開拓':id==3&&s.history.length?'復原上一步':id>=6?s.run?'暫停':s.pause?'繼續遊戲':id===7?'開始第 '+(s.wave+1)+' 波':actions[id]:actions[id];go.classList.remove('down')
$('#reset').setAttribute('aria-label',id===8?'停止砍伐，回到林地中央':id>=9?'重新開始本關，保留金幣和升級':'重玩本關')
}
function select(i){if(s){if(games.has(id))Arcade.exit(s);else if(id>=10)saveGrowth();if(id===8){CityView.exit();saveIdle();stopWalk();s.away=0}s.hold=false;s.drag=false;if(id!==i&&id>=6&&s.run&&!s.end){s.run=false;s.pause=true}}zones=[];id=i;resize();s=S[i]??=fresh(i>=8?readIdle(i).stage||1:1);Arcade.enter(s);if(i===8)CityView.enter();if(i===8&&s.away){notice('工人幫你賺了 '+s.away+' 金');s.until=t+2.5;s.away=0}[...nav.children].forEach((b,j)=>b.classList.toggle('active',+b.dataset.game===i));cv.setAttribute('aria-label',names[i]);update()}
;[...games.keys(),8,10,11,12,6,9,7,0,1,2,3,4,5].forEach(i=>{let name=names[i],b=document.createElement('button');icon(b,badge(i),48);b.dataset.game=i;b.append(name);nav.append(b);b.onclick=()=>{select(i);setGameLink(i);tone(490);b.scrollIntoView({behavior:'smooth',block:'nearest',inline:'center'})}})

function restart(n){s=S[id]=fresh(n);update()}
$('#reset').onclick=()=>{if(games.has(id))return games.get(id).reset(s);if(id>=10){saveGrowth();let v=readIdle(id);delete v.field;restart(s.n);saveGrowth();return}if(id>=8){resetIdle();return}if(id===3){while(s.history.length)s.vials=s.history.pop();s.chosen=-1;s.end=0;s.msg='';update()}else if(id===4){s.step=0;s.power=3+s.n;s.end=0;s.msg='';update()}else restart(s.n);tone(325)}
$('#cup').onclick=()=>{$('#scores').replaceChildren();names.forEach((n,i)=>{let p=document.createElement('p');icon(p,badge(i),36);p.append(n);let e=document.createElement('strong');e.textContent=records[i]+' 關';p.append(e);$('#scores').append(p)});$('dialog').showModal()}
function finish(win,msg){s.end=win?1:-1;s.msg=msg;if(id>=8)saveIdle(win);if(win){records[id]=Math.max(records[id],s.n);try{localStorage.poopBest=JSON.stringify(records)}catch{}}tone(win?820:120,.3);update()}
function jumpGoal(){return .59+.22*((s.n*7+1)%11)/10}
function width(){return Math.max(.135,.26-s.n*.012)}
function start(){if(games.has(id))return games.get(id).activate(s);if(id>=10)return superPower();if(s.end){if(s.end>0)restart(s.n+1);else $('#reset').click();return}
if(id===8){woodMenu();return}
if(id>=6){
 if(s.run){s.run=false;s.pause=true}
 else{if(id===7&&!s.pause){if(!s.towers.some(Boolean)){s.note='先點 ＋ 蓋一座塔';s.until=t+1.3;return} s.wave++;s.left=6+s.wave*2;s.timer=0}
 s.run=true;s.pause=false;tone(480)}
 update();return}
if(id===0&&!s.air){s.hold=true;s.charge=0;s.dir=1;go.classList.add('down');tone(300)}
else if(id===5){let [x,w]=s.blocks.at(-1),left=Math.max(x,s.x),right=Math.min(x+w,s.x+s.w);if(right<=left)return finish(false,'歪掉啦！');s.w=right-left;s.blocks.push([left,s.w]);s.x=0;s.dir=1;tone(290+s.blocks.length*50);if(s.blocks.length>=Math.min(11,5+s.n))finish(true,'蓋好了！')}
else if(id===3&&s.history.length){s.vials=s.history.pop();s.chosen=-1;update()}
else if(id!==0){s.hint=t+1.3;tone(330)}}
function release(){if(!s.hold)return;s.hold=false;s.air=.001;s.dist=s.charge*.85;go.classList.remove('down');tone(540,.16)}
go.onpointerdown=e=>{go.setPointerCapture(e.pointerId);if(id!==8)start()};go.onpointerup=release
go.onpointercancel=cv.onpointercancel=()=>{s.hold=false;go.classList.remove('down')}
go.oncontextmenu=cv.oncontextmenu=e=>e.preventDefault()
go.onclick=e=>{if(id===8||(!e.detail&&id!==0))start()}
window.onkeydown=e=>{if(e.code==='Space'&&!document.querySelector('dialog[open]')){e.preventDefault();if(!e.repeat)start()}}
window.onkeyup=e=>{if(e.code==='Space')release()}
let zones=[]
const gameLinks=['jump','pins','tower','water','gates','stack','run','defense','forest','fort','mine','balls','grass']
for(let [i,g] of games)gameLinks[i]=g.slug
function setGameLink(i){
 try{history.replaceState(null,'','#'+gameLinks[i])}catch{}
}
function linkedGame(){
 let idx=gameLinks.indexOf(location.hash.slice(1))
 let i=idx===-1?13:idx
 select(i);nav.querySelector('[data-game="'+i+'"]')?.scrollIntoView({block:'nearest',inline:'nearest'})
}
$('#grid').onclick=()=>{
 if(s.run&&!s.end&&!games.has(id))start()
 let box=$('#titles');box.replaceChildren()
 for(let a of nav.children){let i=+a.dataset.game,b=document.createElement('button');icon(b,badge(i),36);b.append(names[i]);b.classList.toggle('active',id===i);b.onclick=()=>{$('#library').close();a.click()};box.append(b)}
 $('#library').showModal()
}
if(readIdle(8).lv?.[2]||readIdle(8).queue?.length){id=8;S[8]=fresh(readIdle(8).stage||1)}
linkedGame();window.addEventListener('hashchange',linkedGame)
function zone(x,y,w,h,fn){zones.push({x,y,w,h,fn})}
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);let r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height
if(games.has(id)){if(!Arcade.checkZone(x,y))games.get(id).down?.(s,e,x,y);return}
if(s.end||id===0||id===5||s.pause)return start()
if(id>=10&&y<shopTop()){s.drag=true;growthTouch(x,y);return}
if(id===8){woodDown(e,x,y);return}
if(id===6){if(!s.run)start();s.drag=true;aim(x);return}
zones.find(a=>x>=a.x&&y>=a.y&&x<a.x+a.w&&y<a.y+a.h)?.fn()}
function aim(x){s.target=Math.max(-.69,Math.min(.69,(x-W/2)/Math.min(W*.45,H*.73)))}
cv.onpointermove=e=>{if(games.has(id))return games.get(id).move?.(s,e,...Arcade.point(e));if(id>=10&&s.drag){let r=cv.getBoundingClientRect();growthTouch((e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height,true);return}if(id===8)return woodMove(e);if(id===6&&s.drag&&s.run&&!s.end){let r=cv.getBoundingClientRect();aim((e.clientX-r.left)*W/r.width)}}
cv.onpointerup=e=>{if(games.has(id))return games.get(id).up?.(s,e,...Arcade.point(e));if(id===8)woodUp(e);s.drag=false;release()}
cv.onlostpointercapture=e=>{if(games.has(id))return games.get(id).cancel?.(s,e);if(id===8&&s.stick?.id===e.pointerId)s.stick=null;s.drag=false}
window.addEventListener('pagehide',()=>{if(games.has(id))Arcade.stop();else if(id>=10)saveGrowth();if(id===8)saveIdle()})
window.addEventListener('blur',()=>{if(games.has(id))Arcade.stop();if(id===8)stopWalk()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&games.has(id)){Arcade.stop();return}if(document.hidden&&id>=10)saveGrowth();if(document.hidden&&id>=6&&s.run&&!s.end)start()})
$('#cup').addEventListener('click',()=>{if(id>=6&&s.run&&!s.end&&!games.has(id))start()})
function jump(dt){
let a=.16*W,b=jumpGoal()*W,w=width()*W,left=.307*W
cliff(-4,base,left+4);cliff(b-w/2,base,w);flag(b+w*.26,base)
if(s.hold){s.charge+=dt*s.dir*Math.min(1.6,.78+s.n*.055);if(s.charge>=1||s.charge<=0){s.dir*=-1;s.charge=Math.max(0,Math.min(1,s.charge))}}
if(s.air&&!s.end){s.air+=dt/.7;if(s.air>=1){if(Math.abs(a+s.dist*W-b)<w/2){s.air=1;finish(true,'完美落地！')}else if(s.air>1.27)finish(false,s.dist*W+a>b?'飛過頭了！':'差一點點！')}}
let p=Math.min(s.air||0,1),x=a+(s.dist||0)*W*p,y=base-4*(s.air||0)*(1-(s.air||0))*H*.35
for(let i=1;i<=3;i++){let q=i/4;if(p<q)sprite(c,8,a+(b-a)*q,base-H*(.09+q*(1-q)*.91)+Math.sin(t*3+i)*3,Math.max(2,Math.floor(W/230)))}
let unit=W>520?4:3;sprite(c,0,x,y+(s.hold?4:Math.round(Math.sin(t*4)*1.5)),unit)
if(!s.air&&!s.hold){let xx=a,yy=base-unit*14-21;for(let i=0;i<3;i++)rect(xx-8+i*3,yy+i*3,16-i*6,3,'#ffda44')}
let bw=Math.min(280,W*.63);box((W-bw)/2,H-41,bw,21);rect((W-bw)/2+5,H-36,bw-10,11,'#464262');rect((W-bw)/2+5,H-36,(bw-10)*s.charge,11,'#ffda40');for(let j=1;j<10;j++)rect((W-bw)/2+(bw-10)*j/10+4,H-36,2,11,'#22213e')
}
function pins(){
let x=W/2,u=Math.min(W*.38,146),y=H*.15,h=H*.235
box(x-u,y,2*u,h*3.4,'#56507a')
for(let i=0;i<2;i++){
let a=x+(i-1)*u;rect(a+5,y+6,u-10,h*2-6,'#28213e')
if(s.pins[i]){if(s.lava==i&&s.hot){rect(a+6,y+h*.4,u-12,h*.6,'#279eff');rect(a+6,y+h*.4,u-12,6,'#92edff')}else if(s.lava==i){rect(a+6,y+h*.4,u-12,h*.6,'#fa4324');for(let k=0;k<u-15;k+=8)rect(a+6+k,y+h*.4+Math.sin(k+t*5)*3,8,7,'#ffac22')}
else for(let k=-1;k<=1;k++)sprite(c,8,a+u/2+k*17,y+h-6-Math.abs(k)*4,2)}
else if(s.pins[2]){if(i==s.lava)rect(a+5,y+h*1.6,u-10,h*.4,s.hot?'#7e8499':'#fa4324');else sprite(c,8,a+u/2,y+2*h-5,3)}
}
if(s.hot&&s.pins[2]&&s.pins[s.lava]){rect(x-u+5,y+1.6*h,2*u-10,h*.4,'#f43d21');rect(x-u+5,y+1.6*h,2*u-10,6,'#ffb529')}
function pin(i,a,b,len){if(!s.pins[i])return;box(a-4,b-6,len+8,14,'#ffbb26');let knob=i===0?a:a+len;box(knob-12,b-12,24,26,'#ffcf3c');zone(a-17,b-23,len+34,46,()=>{s.pins[i]=0;tone(433)
if(s.hot&&i!==s.lava&&s.pins[s.lava])return finish(false,'先用水冷卻岩漿！');if(!s.hot&&!s.pins[2]&&!s.pins[s.lava])finish(false,'貓咪變烤肉了！')
else if(!s.pins[2]&&!s.pins[1-s.lava])finish(true,'金幣到手！')})}
pin(0,x-u-13,y+h,u+10);pin(1,x+3,y+h,u+10);pin(2,x-u,y+2*h,u*2+14)
sprite(c,0,x,y+3.25*h,3)
}
function tower(){
label('你的戰力  '+s.power,W/2,H*.115,21,'#ffec74')
let w=Math.min(140,W*.29),h=H*.34
s.foes.forEach((v,i)=>{let x=W/2+(i%3-1.5)*w,y=H*.21+Math.floor(i/3)*h;box(x+3,y,w-6,h-5,v?'#413b6a':'#245566')
if(!v)return label('✓',x+w/2,y+h*.45,26,'#72ffc5')
sprite(c,9,x+w/2,y+h*.56,Math.min(4,Math.floor(h/25)));label(v,x+w/2,y+h*.76,18)
zone(x,y,w,h,()=>{if(s.power<=v)return finish(false,'打不贏啦！');s.power+=v;s.foes[i]=0;tone(490);if(!s.foes.some(Boolean))finish(true,'清光了！')})})
}

function water(){
let v=s.vials,k=Math.ceil(v.length/2),w=Math.min(W/(k+.5),94),h=H*.31
v.forEach((a,i)=>{let x=W/2+(i%k+.5-(i<k?k:v.length-k)/2)*w,y=H*(i<k?.145:.595)-(i===s.chosen?11:0),u=w*.54
box(x-u/2,y,u,h,'#393258',i===s.chosen?'#ffda42':'#fff')
a.forEach((p,j)=>{rect(x-u/2+4,y+h-4-(j+1)*(h-9)/4,u-8,(h-9)/4,['#ff4562','#49e6ff','#ffcf35','#8bed59','#bf6dff'][p])})
rect(x-u/2+6,y+6,4,h-14,'#ffffff50');rect(x-u/2-3,y,u+6,4,i===s.chosen?'#ffda42':'#fff')
zone(x-w/2,y-6,w,h+14,()=>{let b=v[s.chosen];if(!b||b===a){s.chosen=b||!a.length?-1:i;tone(450);return}
if(a.length===4||a.length&&a.at(-1)!==b.at(-1)){tone(130);s.chosen=i;return}
s.history.push(v.map(q=>q.slice()));a.push(b.pop());s.chosen=-1;tone(640);update()
if(v.every(q=>!q.length||q.length===4&&new Set(q).size===1))finish(true,'分好了！')})})
}
function gate(){
label('目標 '+s.target+' 人   ·   '+Math.min(4,s.step+1)+'/4',W/2,H*.115,19)
let w=Math.min(185,W*.43)
s.gates[s.step]?.forEach(([txt,f],i)=>{let x=W/2+(i-1)*w;box(x+4,H*.23,w-8,H*.3,i?'#ac48cf':'#256ae6');label(txt,x+w/2,H*.38,29);zone(x,H*.2,w,H*.4,()=>{s.power=f(s.power);tone(540);if(++s.step===4)finish(s.power>=s.target,s.power+' / '+s.target+' 人')})})
for(let i=0;i<Math.min(21,s.power);i++)sprite(c,0,W/2+((i%7)-3)*29,H*.72+Math.floor(i/7)*18,2)
label(s.power+' 人',W/2,H*.91,19,'#ffe464')}
function stack(dt){let h=H*.061,y=H*.92
if(!s.end){s.x+=dt*s.dir*(.42+s.blocks.length*.055+s.n*.035);if(s.x<0||s.x+s.w>1){s.dir*=-1;s.x=Math.max(0,Math.min(1-s.w,s.x))}}
function block(x,w,i){box(x*W,y-h*i,Math.max(7,w*W),h+1,['#fc6f71','#ffc63d','#56e8b3','#9370ff'][i%4])}
s.blocks.forEach(([x,w],i)=>block(x,w,i));block(s.x,s.w,s.blocks.length);label((s.blocks.length-1)+' / '+Math.min(10,4+s.n),W/2,H*.11,22)}
function frame(now){let dt=Math.max(0,Math.min(.05,now/1000-t));if(id!==8&&S[8])backgroundMill(dt);t=now/1000;zones=[];if(games.has(id)){Arcade.frame(dt);requestAnimationFrame(frame);return}c.drawImage(bg,0,0);if(id)rect(0,0,W,H,'#17194336');[jump,pins,tower,water,gate,stack,shoot,defend,forest,fort,growth,growth,growth][id](dt);if(s.pause&&!s.end){box(W/2-80,H/2-24,160,48);label("點一下繼續",W/2,H/2)}
if(s.end||s.hint>t){let w=Math.min(284,W*.9);box((W-w)/2,H/2-39,w,78,'#25223fee','#afa0ff');label(s.end?s.msg:actions[id],W/2,H/2-10,18,s.end<0?'#ff90a4':'#ffdf65');label(s.end?'點畫面'+(s.end>0?'進下一關':'再試一次'):'直接點遊戲畫面',W/2,H/2+16,14)}
requestAnimationFrame(frame)}
requestAnimationFrame(frame)


function defend(dt){
 let d=s.run&&!s.end?dt:0
 let road=[[0,.22],[.84,.22],[.84,.5],[.16,.5],[.16,.8],[.95,.8]]
 let pads=[[.17,.36],[.42,.36],[.67,.36],[.33,.65],[.58,.65],[.83,.65]]
 function xy(p){let j=Math.min(4,Math.floor(p)),a=road[j],b=road[j+1];return [W*(a[0]+(p-j)*(b[0]-a[0])),H*(a[1]+(p-j)*(b[1]-a[1]))]}
 let size=Math.min(53,W*.17,H*.175)
 rect(0,0,W,H,'#32865c')
 for(let i=0;i<95;i++){let x=(i*79)%W,y=(i*47)%H;rect(x,y,6,4,'#50a467');rect(x+4,y-3,3,5,'#226943')}
 for(let a of [5,0])for(let j=0;j<5;j++){
 let [x,y]=xy(j),[u,v]=xy(j+1),r=size*.36+a
 rect(Math.min(x,u)-r,Math.min(y,v)-r,Math.abs(u-x)+2*r,Math.abs(v-y)+2*r,a?'#654531':'#dca15a')
 }
 for(let q=.03;q<5;q+=.09){let [x,y]=xy(q);rect(x-2,y,5,4,'#f2bd76')}
 sprite(c,11,W*.93,H*.8+size*.46,Math.max(2,Math.floor(size/12)))
 if(d){
 s.clock+=d;s.timer-=d
 if(s.left&&s.timer<=0){
 let boss=s.left===1&&s.wave===3
 let hp=Math.round((4+3*s.wave)*(1+.04*Math.min(s.n-1,8))*(boss?4.5:1))
 s.mobs.push({p:0,hp,max:hp,boss});s.left--;s.timer=.97-s.wave*.09
 }
 for(let a of s.mobs){
 let j=Math.floor(a.p);a.p+=d*(.25+.025*s.wave)*(j%2?2.4:1)*(a.boss?.72:1)
 if(a.p>=5){s.hp=Math.max(0,s.hp-(a.boss?5:1));a.hp=0;tone(105);if(!s.hp){finish(false,'城堡失守！');break}}
 }
 if(!s.end)pads.forEach(([x,y],i)=>{
 let lv=s.towers[i];s.cd[i]-=d
 if(!lv||s.cd[i]>0)return
 let target=s.mobs.filter(a=>{let [u,v]=xy(a.p);return a.hp>0&&Math.hypot((u/W-x)*1.08,v/H-y)<.264+lv*.022}).sort((a,b)=>b.p-a.p)[0]
 if(!target)return
 s.cd[i]=.48-.055*lv;target.hp-=lv
 s.beams.push({x,y,p:target.p,life:.12})
 if(target.hp<=0){s.money+=22;tone(555,.045)}
 })
 s.mobs=s.mobs.filter(a=>a.hp>0)
 s.beams=s.beams.filter(b=>(b.life-=d)>0)
 if(!s.left&&!s.mobs.length&&!s.end){s.run=false;s.money+=50;if(s.wave===3)finish(true,'城堡守住了！');else update()}
 }
 for(let a of s.mobs){let [x,y]=xy(a.p);sprite(c,9,x,y+8,a.boss?4:2);rect(x-14,y-17,28,5,'#352136');rect(x-14,y-17,28*a.hp/a.max,5,'#ff525b')}
 for(let b of s.beams){let [x,y]=xy(b.p);c.strokeStyle='#fff286';c.lineWidth=4;c.beginPath();c.moveTo(b.x*W,b.y*H);c.lineTo(x,y);c.stroke()}
 pads.forEach(([u,v],i)=>{
 let x=u*W,y=v*H,lv=s.towers[i],cost=[60,80,110][lv]
 box(x-size/2,y-size/2,size,size,lv?'#294974':s.money>=60?'#196452':'#455967',lv?'#f7dc76':'#acffca')
 if(lv){sprite(c,11,x,y+size*.22,Math.max(1,Math.floor(size/15)));label('★'.repeat(lv),x,y+size*.31,12,'#ffcf38')}
 else label('+',x,y-1,25)
 let hit=Math.max(40,size)
 zone(x-hit/2,y-hit/2,hit,hit,()=>{
 if(s.pause||s.end)return
 s.until=t+1.2
 if(!cost){s.note='已達最高等級';return}
 if(s.money<cost){s.note='還差 '+(cost-s.money)+' 金幣';tone(130);return}
 s.money-=cost;s.towers[i]++;tone(710);s.note=lv?'火力升級！':'建造完成！'
 })
 })
 rect(0,0,W,31,'#17243b');label('♥ '+s.hp,W*.15,16,17,'#ff818b');label('第 '+(s.wave||1)+'/3 波',W*.49,16,15);sprite(c,8,W*.78,22,2);label(s.money,W*.88,16,16,'#ffda53')
 rect(0,H-26,W,26,'#17243b');label(s.until>t?s.note:'點 ＋ 建塔 60  ·  點塔升級 80 / 110',W/2,H-13,Math.min(14,W/20),'#ffe89e')
}




