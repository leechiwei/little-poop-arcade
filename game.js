const $=s=>document.querySelector(s), cv=$('#screen'),c=cv.getContext('2d'),go=$('#go'),names=['蓄力跳跳','拔銷救貓','勇者爬塔','倒水分色','倍增大軍','堆高高','十倍火力','貓咪塔防','伐木大亨','孤塔生存','深地鑽探','彈珠爆破','割草富翁']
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
const pixels=new Map()
function sprite(ctx,i,x,y,u){
 let a=pixels.get(i)
 if(!a){
  const rows=sprites[i].split('/')
  a=document.createElement('canvas')
  a.width=rows[0].length;a.height=rows.length
  const p=a.getContext('2d')
  rows.forEach((r,j)=>[...r].forEach((v,h)=>{if(pal[v]){p.fillStyle=pal[v];p.fillRect(h,j,1,1)}}))
  pixels.set(i,a)
 }
 const smoothing=ctx.imageSmoothingEnabled
 ctx.imageSmoothingEnabled=false
 ctx.drawImage(a,Math.round(x-a.width*u/2),Math.round(y-a.height*u),a.width*u,a.height*u)
 ctx.imageSmoothingEnabled=smoothing
}
function icon(el,i,n){let a=document.createElement('canvas');a.width=a.height=16;a.style.width=n+'px';sprite(a.getContext('2d'),i,8,15,1);let img=document.createElement('img');img.width=img.height=n;img.alt='';img.src=a.toDataURL();el.append(img)}
icon($('#logo'),6,42);icon($('#cup'),7,30)
Speaker.install()
let covered=false,id=0,S=[],s,W,H,t=0,base,bg,records=[0,0,0,0,0,0]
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
function resize(){
 if(s)covered=false
 Object.assign(bleed,PlayScreen.measure())
 W=bleed.width;H=bleed.height
 let scale=2
 cv.width=bleed.w*scale;cv.height=bleed.h*scale
 c.scale(scale,scale);c.translate(bleed.left,bleed.top)
 cv.style.imageRendering='auto'
 base=Math.round(H*.68)
 if(id<6)landscape()
 if(s)PlayScreen.arrange()
}
resize();window.addEventListener('resize',resize)
if(window.ResizeObserver){
 let watch=new ResizeObserver(()=>{if(PlayScreen.changed())resize()})
 watch.observe(cv);watch.observe($('#safe'))
}
PlayScreen.install()
ArcadeShare.install()
function cliff(x,y,w){
rect(x,y,w,H,'#302043');for(let i=0;i<w-5;i+=12)for(let j=16;j<H-y;j+=12)rect(x+i+3,y+j,Math.min(w-i-5,12),12,['#844238','#a35139','#663646','#93473e'][Math.abs(Math.floor(Math.sin(i*88+j)*35))%4])
for(let i=3;i<w-7;i+=9){rect(x+i,y+9,9,10+i%7,'#4d302c');rect(x+i,y+5,9,8+i%7,'#318740');rect(x+i,y+3,9,6+i%5,'#82da36');if(i%5===0)rect(x+i,y-5,3,6,'#75d539')}
rect(x-2,y,w+4,4,'#334434');rect(x,y+3,w,4,'#c6fa45');rect(x,y+7,w,4,'#76cd33')}
function flag(x,y){rect(x-2,y-56,5,56,'#302442');rect(x,y-55,2,55,'white');rect(x-3,y-60,7,6,'#ffda44');for(let i=0;i<9;i++)rect(x+3+i*3,y-54+Math.sin(i*.8+t*4)*2,3,18-i*.6,'#f63450');rect(x+9,y-49,6,6,'white')}

const actions=[...Classic.actionNames,'出發！','開始第 1 波','出售木材','開始防守']
function fresh(n){
let z={n,end:0,msg:'',x:0,h:0,dir:1,charge:0,chosen:-1,step:0}
if(id<6)return Classic.init(z)
if(id===6)setupRun(z)
if(games.has(id))return games.get(id).init()
if(id>=10)initGrowth(z)
else if(id>=8)initIdle(z)
if(id===7||id===9)Siege.init(z)
return z}
function update(){
PlayScreen.arrange()
$('#tag').textContent='LV.'+String(s.n).padStart(2,'0');$('#title').textContent=names[id];$('#best').replaceChildren();icon($('#best'),7,23);$('#best').append('最高 '+records[id]+' 關')
if(games.has(id)){Arcade.refresh(s);go.classList.remove('down');PlayScreen.arrange();return}
go.textContent=s.pick&&!s.pause?'選擇上方一項進化':id>=10?growthLabel():s.end?(s.end>0?'下一關':'再試一次'):id===8?'升級與開拓':id==3&&s.history.length?'復原上一步':id>=6?s.run?'暫停':s.pause?'繼續遊戲':id===7?'開始第 '+(s.wave+1)+' 波':actions[id]:actions[id];go.classList.remove('down')
PlayScreen.arrange()
$('#reset').setAttribute('aria-label',id===8?'停止砍伐，回到林地中央':id>=9?'重新開始本關，保留金幣和升級':'重玩本關')
}
function select(i){if(s){if(games.has(id))Arcade.exit(s);else if(id>=10)saveGrowth();if(id===7||id===8||id===9||id===12)CityView.exit();if(id===12){s.stick=null;s.goal=null}if(id===8){saveIdle();stopWalk();s.away=0}s.hold=false;s.drag=false;if(id!==i&&id>=6&&s.run&&!s.end){s.run=false;s.pause=true}}zones=[];id=i;resize();s=S[i]??=fresh(Stories.start(i));Stories.enter(i);Arcade.enter(s);if(i===7||i===8||i===9||i===12)CityView.enter();if(i===8&&s.away){notice('工人幫你賺了 '+s.away+' 金');s.until=t+2.5;s.away=0}cv.setAttribute('aria-label',names[i]);update()}
const order=[...games.keys(),8,10,11,12,6,9,7,0,1,2,3,4,5]
const tiles=new Map()
function fillLibrary(){
 let box=$('#titles')
 for(let i of order){
  if(!tiles.has(i)){
   const button=document.createElement('button'),track=document.createElement('span'),bar=document.createElement('span')
   icon(button,badge(i),36);button.append(names[i]);button.dataset.game=i
   track.className='trail';track.setAttribute('aria-hidden','true')
   track.append(bar);button.append(track)
   button.onclick=()=>{$('#library').close();select(i);setGameLink(i);tone(490)}
   box.append(button);tiles.set(i,{button,bar})
  }
  const {button,bar}=tiles.get(i),p=Stories.range(i)
  button.classList.toggle('active',i===id)
  button.classList.toggle('cleared',p.end)
  button.setAttribute('title',p.title+' · '+p.str)
  bar.style.width=(100*Math.min(1,p.n/p.total))+'%'
 }
}
function restart(n){s=S[id]=fresh(n);update()}
$('#reset').onclick=()=>{if(games.has(id))return games.get(id).reset(s);if(id>=10){saveGrowth();let v=readIdle(id);delete v.field;restart(s.n);saveGrowth();return}if(id>=8){resetIdle();return}restart(s.n);tone(325)}
$('#cup').onclick=()=>{$('#scores').replaceChildren();names.forEach((n,i)=>{let p=document.createElement('p');icon(p,badge(i),36);p.append(n);let e=document.createElement('strong');e.textContent=records[i]+' 關';p.append(e);$('#scores').append(p)});$('dialog').showModal()}
function finish(win,msg){s.end=win?1:-1;s.msg=msg;if(id>=8)saveIdle(win);if(win){records[id]=Math.max(records[id],s.n);try{localStorage.poopBest=JSON.stringify(records)}catch{}}tone(win?820:120,.3);update()}
function start(){if(games.has(id))return games.get(id).activate(s);if(id>=10)return superPower();if(s.end){if(s.end>0)restart(s.n+1);else $('#reset').click();return}
if(id===8){if(s.boat)return;woodMenu();return}
if(id===7||id===9){if(s.pick&&!s.pause)return;Siege.begin(s);return}
if(id>=6){
 if(s.run){s.run=false;s.pause=true}
 else{
 s.run=true;s.pause=false;tone(480)}
 update();return}
return Classic.primary(s)}
function release(){if(id===0)Classic.release(s)}
go.onpointerdown=e=>{Stories.touch();go.setPointerCapture(e.pointerId);if(id!==8)start()};go.onpointerup=release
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
 select(i)
}
$('#grid').onclick=()=>{
 PlayScreen.refresh();Stories.menu();Stories.touch()
 if(s.run&&!s.end&&!games.has(id))start()
 fillLibrary()
 $('#library').showModal()
}
if(readIdle(8).lv?.[2]||readIdle(8).queue?.length){id=8;S[8]=fresh(readIdle(8).stage||1)}
linkedGame();window.addEventListener('hashchange',linkedGame)
function zone(x,y,w,h,fn){zones.push({x,y,w,h,fn})}
cv.onpointerdown=e=>{Stories.touch();cv.setPointerCapture(e.pointerId);let [x,y]=Arcade.point(e)
if(games.has(id)){if(!Arcade.checkZone(x,y))games.get(id).down?.(s,e,x,y);return}
if(s.end||id===0||id===5||s.pause)return start()
if(id>=10&&y<shopTop()){if(Arcade.checkZone(x,y))return;if(id===12)return Harvest.down(s,e,x,y);s.drag=true;growthTouch(x,y);return}
if(id===7||id===9)return BattleView.touch(s,x,y)
if(id===8){woodDown(e,x,y);return}
if(id===6){if(s.run&&Arcade.checkZone(x,y))return;if(!s.run)start();s.drag=true;aim(x);return}
zones.find(a=>x>=a.x&&y>=a.y&&x<a.x+a.w&&y<a.y+a.h)?.fn()}
function aim(x){s.target=Math.max(-.69,Math.min(.69,(x-W/2)/Math.min(W*.45,H*.73)))}
cv.onpointermove=e=>{if(games.has(id))return games.get(id).move?.(s,e,...Arcade.point(e));if(id===12)return Harvest.move(s,e);if(id>=10&&s.drag){growthTouch(...Arcade.point(e),true);return}if(id===8)return woodMove(e);if(id===6&&s.drag&&s.run&&!s.end){aim(Arcade.point(e)[0])}}
cv.onpointerup=e=>{if(games.has(id))return games.get(id).up?.(s,e,...Arcade.point(e));if(id===8)woodUp(e);if(id===12)Harvest.up(s);s.drag=false;release()}
cv.onlostpointercapture=e=>{if(games.has(id))return games.get(id).cancel?.(s,e);if(id===8&&s.boat)Harbor.up(s);if(id===12)Harvest.up(s);if(id===8&&s.stick?.id===e.pointerId)s.stick=null;s.drag=false}
function saveWoodsNow(){
 const a=S[8]
 if(!a)return
 const active=s,i=id
 try{s=a;id=8;saveIdle()}finally{s=active;id=i}
}
window.addEventListener('pagehide',()=>{saveWoodsNow();if(games.has(id))Arcade.stop();else if(id>=10)saveGrowth()})
window.addEventListener('blur',()=>{if(games.has(id))Arcade.stop();if(id===8)stopWalk()})
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveWoodsNow();if(document.hidden&&games.has(id)){Arcade.stop();return}if(document.hidden&&id>=10)saveGrowth();if(document.hidden&&id>=6&&s.run&&!s.end)start()})
$('#cup').addEventListener('click',()=>{if(id>=6&&s.run&&!s.end&&!games.has(id))start()})
function frame(now){
 let dt=Math.max(0,Math.min(.05,now/1000-t))
 if(id!==8&&S[8]&&!document.hidden)backgroundMill(dt)
 let paused=Arcade.pauseOpen()
 t=now/1000
 if(paused&&covered){requestAnimationFrame(frame);return}
 covered=paused
 if(paused)dt=0
 zones=[];if(games.has(id)){Arcade.frame(dt);Stories.frame(dt);requestAnimationFrame(frame);return}if(id<6){c.drawImage(bg,-bleed.left,-bleed.top,bleed.w,bleed.h);if(id)rect(-bleed.left,-bleed.top,bleed.w,bleed.h,'#17194336')}else if(id===10||id===11)rect(-bleed.left,-bleed.top,bleed.w,bleed.h,id===10?'#302033':'#101235');if(id<6)Classic.frame(dt);else [shoot,defend,forest,fort,growth,growth,growth][id-6](dt);if(s.pause&&!s.end){box(W/2-80,H/2-24,160,48);label("點一下繼續",W/2,H/2)}
if(s.end)Stories.result(s)
Stories.frame(dt)
requestAnimationFrame(frame)}
requestAnimationFrame(frame)
