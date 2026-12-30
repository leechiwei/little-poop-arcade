const ForestMenu=(()=>{
 const D=Frontier,A=Arcade,fmt=A.fmt
 const sections=[['voyage','救援'],['atlas','地圖'],['camp','經營'],['factory','加工'],['map','開拓'],['lab','研究']]
 function paintMap(canvas,a){
  const scale=18
  canvas.width=D.TX*2*scale;canvas.height=D.TZ*2*scale
  const g=canvas.getContext('2d'),px=x=>(x+D.TX)*scale,py=y=>(y+D.TZ)*scale
  g.fillStyle='#29b6cb';g.fillRect(0,0,canvas.width,canvas.height)
  g.fillStyle=islands[a.area].grass;g.beginPath();g.roundRect(4,4,canvas.width-8,canvas.height-8,38);g.fill()
  const oval=(x,y,w,h,tint)=>{
   g.fillStyle=tint;g.beginPath();g.ellipse(px(x),py(y),w*scale,h*scale,0,0,Math.PI*2);g.fill()
  }
  g.lineWidth=13;g.strokeStyle='#ebcd80';g.lineCap='round';g.lineJoin='round'
  const trail=(x1,z1,x2,z2)=>{
   g.beginPath();g.moveTo(px(x1),py(z1));g.lineTo(px(x2),py(z2));g.stroke()
  }
  trail(-D.TX,0,D.TX,0)
  for(let p of a.outposts){trail(p.x,0,p.x,p.y);trail(p.x,p.y,p.x+(p.x>0?2:-2),p.y)}
  for(let p of a.ponds)oval(p.x,p.y,p.rx,p.ry,'#2faeca')
  for(let o of a.trees)if(o.hp&&o.giant==null)oval(o.x,o.y,.45,.45,o.rare?'#ffec4c':islands[a.area].shade)
  function tag(o,text,bg,dy=0,sz=19){
   g.font='900 '+sz+'px system-ui, sans-serif';let w=Math.ceil(g.measureText(text).width)+16
   let x=A.clamp(px(o.x),w/2+5,canvas.width-w/2-5),y=A.clamp(py(o.y)+dy,18,canvas.height-18)
   g.fillStyle='#13173583';g.beginPath();g.roundRect(x-w/2,y-14,w,33,10);g.fill()
   g.fillStyle=bg;g.beginPath();g.roundRect(x-w/2,y-17,w,33,10);g.fill()
   g.fillStyle='white';g.textAlign='center';g.textBaseline='middle';g.fillText(text,x,y)
  }
  for(let p of a.outposts)tag(p,a.reg.stands[p.i]?'分站':'建站',a.reg.stands[p.i]?'#186261':'#725023')
  for(let p of a.treasure)if(!a.reg.chests[p.i])tag(p,'寶箱','#c06c09',0,17)
  for(let b of a.bosses)tag(b,b.hp?'巨樹':'已砍',b.hp?'#a02e58':'#526a59',0,19)
  tag(D.home,'主營地','#302356',-18)
  tag({x:D.TX-1.6,y:0},a.area+1<a.lands?'東橋':'開拓','#484580')
  if(a.area)tag({x:1.6-D.TX,y:0},'西橋','#484580')
  oval(a.px,a.py,1.07,1.07,'#1d2146');oval(a.px,a.py,.91,.91,'#ffffff');oval(a.px,a.py,.65,.65,'#2879fd')
  for(let w of a.crew)oval(w.x,w.y,.32,.32,'#0f7ab9')
 }
 function open(which='camp',preserve=false){
  stopWalk()
  let a=s,dlg=$('#camp'),el=$('#goods'),scroll=preserve?dlg.scrollTop:0
  el.replaceChildren()
  const add=(tag,txt,root=el,cls='')=>{
   let n=document.createElement(tag);n.textContent=txt||'';n.className=cls;root.append(n);return n
  }
  const small=txt=>add('small',txt,el,'guide')
  const title=txt=>add('h3',txt)
  const button=(name,cb,root=el,cls='')=>{let b=add('button',name,root,cls);b.onclick=cb;return b}
  let funds=add('div','',el,'funds')
  add('span',fmt(a.money)+' 金　◆ '+fmt(a.hearts)+' 樹心',funds)
  add('span',woodGoods[a.boards?a.job||1:0]+' '+a.logs+'/'+woodCap(),funds)
  let bar=add('div','',el,'bar')
  for(let [key,name] of sections){
   let b=button(name,()=>open(key),bar,key===which?'active':'')
   b.setAttribute('aria-pressed',String(key===which))
  }
  function offer(label,desc,action,cb,style=''){
   let b=button('',cb,el,'buy '+style),span=add('span',label,b),text=add('small',desc,span),em=add('em',action,b)
   if(!cb)b.disabled=true
   return {b,span,text,em}
  }
  function buy(label,desc,cost,cb,currency='money',action='',full=false){
   if(full){offer(label,'已完成升級','完成',null);return}
   let txt=currency==='hearts'?' 樹心':' 金',can=a[currency]>=cost
   let ui=offer(label,desc,action||fmt(cost)+txt,()=>{
    if(a[currency]<cost){
     ui.em.textContent='差 '+fmt(cost-a[currency])+txt;tone(145,.064);return
    }
    a[currency]-=cost;cb();saveIdle();Impact.sound('coin')
    if(dlg.open)open(which,true)
   },can?'ready':'short')
  }
  function walk(target,radius){
   dlg.close();D.walk(a,target,radius)
   tone(531,.075)
  }
  function warp(target){
   dlg.close();stopWalk()
   a.px=a.cx=target.x;a.py=a.cy=target.y+.33
   a.fx=[];a.pickups=[];a.sparks=[];a.blasts=[];a.moved=true
   saveIdle();tone(600)
  }
  function info(head,detail){
   let pane=add('div','',el,'delta')
   add('p',head,pane);add('small',detail,pane)
  }
  if(which==='voyage')Harbor.pane(a,{title,info,offer,small,dlg})
  if(which==='atlas'){
   let atlas=add('canvas','',el,'atlas')
   atlas.setAttribute('aria-label','林場地圖，點地點自動前往')
   paintMap(atlas,a)
   atlas.onclick=e=>{
    let b=atlas.getBoundingClientRect(),x=((e.clientX-b.left)/b.width*2-1)*D.TX,y=((e.clientY-b.top)/b.height*2-1)*D.TZ
    let points=[...a.outposts,...a.bosses.filter(p=>p.hp),...a.treasure.filter(p=>!a.reg.chests[p.i]),D.home,{x:D.TX-1,y:0,gate:true,name:'東橋'}]
    if(a.area)points.push({x:1-D.TX,y:0,gate:true,name:'西橋'})
    let near=points.map(p=>({p,d:Math.hypot(x-p.x,y-p.y)})).sort((u,v)=>u.d-v.d)[0]
    if(near.d>1.96)return walk({x,y,name:'地圖標記'},.67)
    let p=near.p
    if(p.gate){
     if(p.x<0||a.area+1<a.lands){dlg.close();travel(a.area+Math.sign(p.x));return}
     return open('map')
    }
    if(p===D.home||a.outposts.includes(p)&&a.reg.stands[p.i])return warp(p)
    walk(p,p.giant!=null?1.17:.52)
   }
   small('大藍點是你。點地圖自動前往，點主營地或已建分站可直接傳送。')
   let quick=add('div','',el,'gap')
   button('回主營地',()=>warp(D.home),quick)
   button(a.quickZoom?'近距離視角':'拉遠看林場',()=>{a.quickZoom=!a.quickZoom;saveIdle();dlg.close()},quick)
   let left=a.treasure.filter(p=>!a.reg.chests[p.i])
   title(islands[a.area].name+'　·　巨樹 '+D.clearCount(a)+'/4　寶箱 '+(4-left.length)+'/4')
   for(let b of a.bosses)if(b.hp)offer(b.name,'耐久 '+b.hp+'/'+b.max+' · 獎勵 '+(3+a.area)+' 樹心','導航',()=>walk(b,1.1),'arrive')
   for(let p of left)offer('未開的寶箱','金幣、樹心與旋風斬充能','導航',()=>walk(p,.41))
   title('運材分站')
   for(let p of a.outposts){
    let built=a.reg.stands[p.i],here=Math.hypot(a.px-p.x,a.py-p.y)<1.46
    if(!built&&here){
     let amount=D.campFee(a,p.i)
     offer(p.name,'抵達工地，點此建設',fmt(amount)+' 金',()=>{D.open(a,p.i);if(a.reg.stands[p.i])dlg.close();else open(which,true)},'ready')
    }else offer(p.name,built?'已完工 · 可以收貨或傳送':'建造費 '+fmt(D.campFee(a,p.i))+' 金',built?'傳送':'導航',()=>built?warp(p):walk(p,.47),built?'arrive':'')
   }
  }
  if(which==='camp'){
   info('訂單 '+a.n+'　'+fmt(a.sold)+' / '+fmt(a.goal)+' 金','完成後獲得 8 秒黃金斧，自己砍的木材售價翻倍，旋風斬立刻充滿。')
   let lv=a.lv
   let workers=lv[2]
   buy('雇用伐木工 · 現有 '+workers+' 人','每人背 '+workerCap()+' 根，砍滿會送去加工或販賣',Math.ceil(54*1.44**workers),()=>{a.lv[2]++;a.crew.push(newLogger(workers))},'money','',workers>=8)
   buy('斧頭 Lv.'+(lv[0]+1),'每斧 '+(1+lv[0])+' 根 → '+(2+lv[0])+' 根',Math.ceil(24*1.44**lv[0]),()=>a.lv[0]++,'money','',lv[0]>=9)
   buy('背包 Lv.'+(lv[1]+1),'容量 '+woodCap()+' → '+(woodCap()+8)+' 根',Math.ceil(30*1.44**lv[1]),()=>a.lv[1]++,'money','',lv[1]>=8)
   if(!a.mill)buy('建造加工廠','工人自動送貨，原木鋸成木板售價 ×2',75,()=>{a.mill=1;clearSite(a)})
   else offer('擴建加工廠 · '+a.mill+' 座鋸台','生產 '+woodGoods[a.recipe]+' · 售價 ×'+woodValue[a.recipe],'管理',()=>open('factory'),'arrive')
   if(a.sprint<5)buy('跑鞋 Lv.'+(a.sprint+1),'加快你和工人的移動速度',Math.ceil(60*1.91**a.sprint),()=>a.sprint++)
   if(a.truckLv<4)buy(a.truckLv?'貨車 Lv.'+a.truckLv:'購買運材車',a.truckLv?'載重 '+truckCap()+' → '+(truckCap()+12)+'，速度提高':'背包滿了自動來收貨，也會將成品送去賣',Math.ceil(330*1.83**a.truckLv),()=>{a.truckLv++;a.truck??=van()})
   if(a.truck)offer('叫車收貨','背包還沒滿也能叫車來收貨',a.logs?'叫車':'空背包',a.logs?()=>{a.callTruck=true;dlg.close();notice('貨車會來收貨')}:null)
   small('工人會在你玩其他小遊戲時繼續工作。離開網頁後暫停。')
  }


  if(which==='factory'){
   info('累計加工 '+fmt(a.crafts)+' 件　·　售出 '+fmt(a.hauled)+' 件',a.mill?'排隊及生產 '+batchCount(a.queue)+' 根，待運成品 '+batchCount(a.ready)+' 件。工廠滿載時，工人會直接賣原木。':'工人會自動送原木進廠，領取成品，送到商店賣出。')
   const fee=a.mill?Math.round(180*1.7**(a.mill-1)):75
   buy(a.mill?'擴建工廠 Lv.'+a.mill:'建造加工廠',a.mill?'鋸台 '+a.mill+' → '+(a.mill+1)+' 座，加工更快':'原木鋸成木板，售價 ×2',fee,()=>{a.mill++;if(a.mill===1)clearSite(a)},'money','',a.mill>=6)
   if(a.mill){
    title('選擇接下來要生產的貨物')
    for(let i=1;i<=3;i++){
     let need=[0,1,3,6][i]
     offer(woodGoods[i]+'　×'+woodValue[i],(woodDelay[i]/millSpeed()).toFixed(2)+' 秒／根 · '+(i===1?'快速週轉':i===2?'兼顧價格和速度':'高單價，耗時最長'),
     need>a.mill?'工廠 Lv.'+need:i===a.recipe?'生產中':'切換',need>a.mill?null:()=>{a.recipe=i;saveIdle();open('factory',true)},i===a.recipe?'ready':'')
    }
    if(a.queue.length){
     title('鋸台進度')
     for(let b of a.queue.slice(0,Math.min(4,a.mill))){
      add('small',woodGoods[b.job||1]+' ×'+b.logs+'　'+Math.floor((1-b.left/b.total)*100)+'%　約 '+Math.ceil(b.left/millSpeed())+' 秒')
     }
    }
    offer('前往加工廠','卸下原木或領成品','導航',()=>walk(D.mill,.469),'arrive')
   }
  }
  if(which==='map'){
   let g=D.gate(a)
   info('救援航線　·　已開通 '+Math.min(4,a.lands)+' / 4 座島',a.port>=6?'小貓都回家了！外島可以自由探索。':'救援只需到白樺灣。前往其他島嶼會保留工人、木材和工廠。')
   if(a.lands>=4&&a.port<6&&a.lands!==islands.length){
    offer('準備救援渡船','前四座島就能救回小橘一家。','查看',()=>open('voyage'),'ready')
   }else if(a.lands<islands.length){
    if(g.ok)buy('修橋到'+g.title,'該島木材售價 ×'+islands[g.k].rate, g.bill,()=>{a.lands++;dlg.close();D.change(a,g.k)})
    else offer('開拓'+g.title,islands[g.k-1].name+'　'+g.tasks,'前往',()=>{
     if(a.area!==g.k-1)D.change(a,g.k-1)
     open('atlas')
    },'arrive')
   }else{
    if(g.ok){
     offer(g.title,'保留金幣、設備、工人、樹心和研究，出發後舊群島留在紀錄裡。',fmt(g.bill)+' 金',()=>{
      if(a.money<g.bill)return
      const ok=offer('確認出航','航程會換新地圖，已走過的群島無法返回。','開船',()=>{
       a.money-=g.bill;a.sea++;a.regions={};a.lands=1;a.hearts+=25
       dlg.close();D.change(a,0);a.charter++
      },'ready')
      ok.b.scrollIntoView({block:'nearest'})
     },a.money>=g.bill?'ready':'short')
    }else offer('遠航到新群島','翡翠峽　'+g.tasks,'前往',()=>{if(a.area!==8)D.change(a,8);open('atlas')})
   }
   title('島嶼航線')
   islands.forEach((o,k)=>{
    if(a.port<6&&k>=Math.max(a.lands,4))return
    if(k<a.lands){
     let head=o.name+'　×'+o.rate,details='巨樹 '+D.clearCount(a,k)+'/4 · 分站 '+D.region(a,k).stands.filter(Boolean).length+'/4'
     offer(head,details,k===a.area?'探索地圖':'前往',()=>{
      if(k===a.area)open('atlas')
      else{dlg.close();D.change(a,k)}
     },k===a.area?'ready':'arrive')
    }else offer(o.name+'　×'+o.rate,'修橋 '+fmt(D.fee(a,k))+' 金',k===g.k?'下一站':'未開放',null)
   })
  }
  if(which==='lab'){
   info('研究所　·　樹心 '+a.hearts+' 顆','探索寶箱、砍倒帶金光的稀有樹和各地巨樹，取得樹心。研究效果會保留到下一個群島。')
   let [l,m,n]=a.research
   const descriptions=[
    '旋風斬範圍更大，每次揮斧多一份傷害',
    '工人背包 +2，走路和鋸木加速，每 3 級多砍 1 根',
    '所有新採集的木材售價再提高 12%'
   ]
   for(let i=0;i<3;i++){
    let cost=Math.ceil(2+1.58*a.research[i]+.36*a.research[i]**2)
    buy(['旋風斬','工人訓練','木材貿易'][i]+' Lv.'+a.research[i],descriptions[i],cost,()=>a.research[i]++,'hearts','',a.research[i]>=4)
   }
   title('探索紀錄')
   small('砍倒巨樹 '+a.felt+' 棵 · 遠航 '+a.sea+' 次')
   small('本島木價 '+fmt(logPrice())+' 金／根 · 累計砍下 '+fmt(a.reg.cut)+' 根')
   small('旋風斬等級 '+l+'　訓練等級 '+m+'　貿易加成 '+n*12+'%')
  }
  if(!dlg.open)dlg.showModal()
  dlg.scrollTop=scroll
 }
 return {open,paintMap}
})()
function woodMenu(which='camp'){ForestMenu.open(which)}

