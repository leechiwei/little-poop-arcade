// Stories have finite goals. Progress is measured in completed rounds or in-world events.
const Stories=(()=>{
 const A=Arcade
 // Title, endpoint, unit, short chapters. A story is never gated by a timer.
 const plots=[
  ['末班雲朵列車',32,'站',[
    ['車門要關了','小白的車票飛了！沿著金幣跳過山谷。'],
    ['缺一角的票','票上印著「一人一貓」，還有人在等我？'],
    ['風吹來的紙條','「我在終點幫你留了個窗邊位。」'],
    ['最後的月台','聽見汽笛了！看準旗子再放手。'],
    ['靠窗的座位','列車長接過半張車票。另一半，在奶奶手裡。']
  ]],
  ['把貓從地牢救出來',32,'間',[
    ['下面有貓！','小白踩進寶庫，頭頂的岩漿開始冒泡。'],
    ['被鎖住的水槽','小白聽見水聲。先滅火，再拿金幣！'],
    ['第三道門','怪物也來了！上面的石頭剛好能壓住牠。'],
    ['紙箱的聲音','門外有人叫小白的名字。別拔錯了！'],
    ['賠本的寶庫','小白叼回唯一的寶物，牠最愛的破紙箱。']
  ]],
  ['勇者被偷走的等級',36,'層',[
    ['一夜變菜鳥','魔王偷走你的等級！先挑戰最弱的怪。'],
    ['樓梯上的腳印','怪物身上都掛著一小片你的名牌。'],
    ['塔頂的假貨','冒牌勇者正拿你的戰力向村民收錢！'],
    ['拆穿把戲','守衛把門反鎖了，搶回最後幾片名牌。'],
    ['真正的勇者','你把戰力還給大家。最小的史萊姆長出一頂王冠。']
  ]],
  ['弄丟顏色的海灣',15,'批',[
    ['顏料全倒了','畫家打翻了整箱顏料。先救回天空的藍！'],
    ['雲朵復工','白雲回來了，海水卻還是草莓色。'],
    ['桔子色的月亮','月亮拿到了夕陽的顏料，得在天黑前換回來。'],
    ['還差一罐','畫家把最後的顏色留給灰色的小屋。'],
    ['海灣的第一道彩虹','屋頂刷好時，整片海灣倒映出一條彩虹。']
  ]],
  ['失散的遊行隊伍',36,'站',[
    ['只有四個人？','嘉年華快開場了，選對門找回遊行隊。'],
    ['弄丟的鼓手','前面有人打拍子！帶隊走進星星門，找回鼓手。'],
    ['路線被改了','有人把路牌翻面。先看看後面的門再決定。'],
    ['廣場的燈亮了','主持人正在倒數，還有幾隊卡在橋上。'],
    ['全城大遊行','壓軸花車上擠滿小貓。牠們才是今天的主角！']
  ]],
  ['蓋到月亮去',32,'座',[
    ['月亮斷了一角','小白想幫月亮補洞。把方塊疊高一點！'],
    ['穿過雲層','雲上有一串奶油色的腳印。'],
    ['星星的證詞','星星說昨晚有隻大老鼠溜了過去。'],
    ['誰在偷吃？','塔頂飄來起司味，再蓋幾層就看得見了。'],
    ['一起吃月亮','月亮原來是起司蛋糕。老鼠切下最大一塊給小白。']
  ]],
  ['最後一班撤離車',18,'段',[
    ['橋上還有人','巴士拋錨，屍群來了！打掉路障找隊友。'],
    ['來自車尾的呼救','校車藏在車陣裡。射橘門把火力拉高！'],
    ['斷訊六分鐘','無線電傳來求救聲。盾兵衝來時，呼叫空襲！'],
    ['閘門正在關閉','最大一波屍群衝來，守住車隊！'],
    ['最後一個座位','車窗裡伸出一隻手。「隊長，你也得上車。」']
  ]],
  ['罐罐保衛戰',9,'關',[
    ['早餐危機','史萊姆聞到魚味了！守住城裡最後一箱罐頭。'],
    ['雪貓的冰箱','牠們衝得更快了，雪貓能凍住一整群。'],
    ['腳印通往廚房','偷魚賊在城堡裡？守衛發現一條小尾巴。'],
    ['城門前的大傢伙','把黑貓部署在彎道，攔住最後的巨怪。'],
    ['多擺一副碗筷','原來巨怪想替幼崽討早餐。貓城今天多了一桌客人。']
  ]],
  ['燈塔上的小橘',6,'章',Harbor.chapters],
  ['孤塔的求救訊號',16,'夜',[
    ['無人回應','發射器只剩一座。撐到天亮，把訊號送出去。'],
    ['第一個回音','「收到……請再撐一下。」聲音是從地下來的。'],
    ['城外的藍光','救援隊正在靠近。別讓怪物撞倒天線。'],
    ['最後一夜的風暴','雷達全紅了！等怪物靠近，放出震波。'],
    ['早安，守塔人','地下掩體的門打開了，整座城一起向你揮手。']
  ]],
  ['礦坑裡的敲擊聲',32,'層',[
    ['三短三長','礦坑塌了，岩壁後面還有工人在敲管子！'],
    ['安全帽','鑽頭碰到一頂黃色安全帽。敲擊聲近了。'],
    ['地下河','水位還在升，得先鑽通排水道。'],
    ['牆後有光','最後幾層太硬了，啟動爆破採礦！'],
    ['全員點名','人都齊了。最後敲管子的，是礦工帶下去的啄木鳥。']
  ]],
  ['打碎封城力場',24,'面',[
    ['一張求救貼紙','透明牆上貼了張紙條。「拜託打破這面牆！」'],
    ['回彈測試','牆後的工程師正在用手電筒指路。'],
    ['備用電源','力場又亮了！多發幾顆彈珠打穿核心。'],
    ['最後的鎖','球彈上天花板時，就是反攻的好機會。'],
    ['全城開門','力場消散的瞬間，困在裡面的人一起把門推開。']
  ]],
  ['荒田裡的婚禮',28,'塊',[
    ['婚禮就在今天','草長得比人高！新郎連會場都找不到。'],
    ['失蹤的紅毯','草叢下露出一條通往池塘的紅毯。'],
    ['叼花的小狗','牠嘴裡咬著捧花，項圈上好像還有東西。'],
    ['找戒指！','沿著金色草叢割，別漏掉角落。'],
    ['趕上了！','小狗翻過肚皮，兩枚戒指正掛在牠的項圈上。']
  ]],
  ['黑洞的八份點心',8,'城',[
    ['一枚不夠','路邊的小黑點餓扁了。先餵它幾枚金幣。'],
    ['胃口越來越大','冰淇淋車開走了！追上去，下一道還有火箭。'],
    ['海邊的甜點','黑洞堆好十棟千層酥，指著燈塔說少一根蠟燭。'],
    ['最後一口','它指向觀景高塔。「吃完這道，我就回家。」'],
    ['飽到起飛','一聲大嗝，八座城回到地面。黑洞變成一顆圓月。']
  ]]
 ]


 const guides=[
  '按住蓄力，游標進入綠色區域時放手。失足可以從原地再試。','放水滅岩漿，用石頭壓住怪物。安全後再放金幣，拉開底門交給小白。',
  '先打每座塔最底層。打贏弱怪吸收戰力，寶劍能讓戰力翻倍，鑰匙能開鎖。','點一瓶，再點空瓶或頂端同色的瓶子。每種顏色各裝滿一瓶。',
  '每排挑一扇門，湊夠遊行人數。第 6 站起還要找有星星的門救鼓手。','點一下放下方塊。歪掉的部分會切掉，連續三次對準就能補寬。',
  '左右滑動，射橘門提升倍率，打破箱子救人、換武器。敵人靠近時點右下角呼叫空襲。','點下方貓咪再點空地蓋塔。再次點塔能升級，怪物聚集時放大招。',
  '滑動跑步，點樹自動砍。點上方任務查看修船進度，靠近店鋪會自動賣。','怪物從四周來襲。金幣可升級砲塔，近身時放震波。',
  '拖曳瞄準，炸藥能炸開附近礦石，擊破無線電立刻充能。','點擊瞄準，閃電磚能橫掃一排，分裂磚多 3 顆球。護盾會擋住穿透彈。',
  '滑動割草車，找花束放大刀盤、收草捆縮短充能。可以買收割機幫忙。','滑動黑洞，從硬幣開始吞。第二城起，點「找食材」能指路。照點心單吃完再吞地標，還可以繼續掃街。'
 ]
 let live=-1,shown=-1,banner=null,upTo={},ending={}
 const visited=new Set()
 const gallery=A.read('episodes')
 upTo=gallery.upTo||{}
 ending=gallery.ending||{}
 function store(){A.store('episodes',{upTo,ending})}
 function start(i){
  if(i>=8)return readIdle(i).stage||1
  return Math.max(1,(records[i]||0)+1)
 }
 function score(i,a=S[i]){
  if(i===8)return a?.port??readIdle(8).port??0
  if(i===13)return Math.max(records[i]||0,(a?.n||1)-1+(a?.goal?.eaten?1:0))
  return Math.max(records[i]||0,(a?.n||1)-1)
 }
 function chapter(i,n){
  const [,total,,scenes]=plots[i]
  return Math.min(scenes.length-1,Math.floor(n*(scenes.length-1)/total))
 }
 function range(i){
  let [title,total,unit,scenes]=plots[i],n=score(i),index=chapter(i,n)
  return {title,total,unit,scenes,n,index,end:n>=total,str:n>=total?'故事完成':n+' / '+total+' '+unit}
 }
 function menu(){
  let p=range(id),el=$('#storyNow')
  el.textContent='';el.replaceChildren()
  let title=document.createElement('span')
  title.textContent=p.title
  let badge=document.createElement('span')
  badge.textContent=p.str+'  ›'
  el.append(title,badge)
  el.onclick=()=>{$('#library').close();open(false)}
 }
 function clear(){
  banner=null
 }
 function enter(i){
  live=i;shown=-1;banner=null
 }
 function show(i,index){
  banner={time:0,i,index,ttl:5.6}
 }
 function art(canvas,i,part,done){
  const g=canvas.getContext('2d')
  canvas.width=600;canvas.height=224;g.scale(2,2)
  let sky=[['#386feb','#c0ffff'],['#392968','#955687'],['#46316e','#f3976a'],['#6387fd','#ffe2a8'],['#25bedc','#fff6aa'],['#311a78','#925add'],['#2267aa','#ffbc85'],['#4e83ae','#dfcf91'],['#3c73b9','#92effa'],['#181439','#6b4585'],['#512949','#e0804a'],['#231958','#384abc'],['#4dadff','#e1f993'],['#663fd2','#f8abab']][i]
  let grad=g.createLinearGradient(0,0,0,105)
  grad.addColorStop(0,done?'#fa7557':sky[0]);grad.addColorStop(1,done?'#fff7ab':sky[1])
  const R=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))}
  const O=(x,y,r,col)=>{g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,6.29);g.fill()}
  R(0,0,300,112,grad)
  O(232,31,21,'#fff9bf')
  const rand=A.random(31*i+16)
  for(let k=0;k<44;k++)R(rand()*300,rand()*60,1+rand(),1+rand(),'#fffbd788')
  for(let x=0;x<300;x+=4)R(x,63+9*Math.sin(x*.039)+3*Math.sin(x*.138),4,70,'#313f786b')
  for(let x=0;x<300;x+=4)R(x,76+9*Math.sin(x*.072),4,62,'#2a3053a5')
  R(0,87,300,25,'#423151')
  R(0,88,300,6,'#916066')
  function cat(x,y,u=2){sprite(g,0,x,y,u);if(i===8){R(x-3*u,y-9*u,6*u,u,'#ff8c39');R(x-u,y-10*u,2*u,3*u,'#ffa331');R(x-4*u,y-3*u,8*u,u,'#ff9833')}}
  if(i===8||i===3){
   R(0,65,300,50,'#278ccc')
   for(let k=0;k<68;k++)R(rand()*300,67+rand()*46,4+rand()*9,1,'#77e9f2')
   R(201,69,111,31,'#b97052');R(202,68,116,7,'#8de46d')
   for(let j=0;j<4;j++)R(237+j,57-j*10,20-j*2,10,j%2?'#ff4959':'#fff9d9')
   R(236,14,22,6,'#632344');R(241,20,11,7,'#ffe63b')
   R(45,82,97,10,'#d23434');R(49,92,89,5,'#6c2f4e');R(43,80,101,5,'#ffecd0')
   if(part>1||i===3){R(65,59,35,21,'#fff8c3');R(68,62,28,8,'#4773aa');R(61,55,43,5,'#da3444')}
   cat(done?117:216,done?82:69,2)
   if(done||part>3)for(let j=0;j<3;j++)cat((done?71:255)+j*16,done?56:70,1)
   if(i===3)for(let j=0;j<5;j++)R(117+j*18,54,15,18,['#f55250','#ffa731','#fff44a','#77ffab','#9a75fd'][j])
  }else if(i===6||i===13||i===9||i===11){
   for(let j=0;j<15;j++){
    let h=19+Math.floor(rand()*49),x=j*20
    R(x,88-h,18,h,j%2?'#393161':'#3c426b')
    for(let z=0;z<h-8;z+=8)for(let w=0;w<2;w++)R(x+3+w*8,91-h+z,4,4,rand()>.45?'#ffc958':'#8394de')
   }
   R(0,92,300,20,'#56536d')
   for(let i=0;i<15;i++)R(i*23,102,12,2,'white')
   if(i===13){O(132,70,37,'#ff95f6');O(132,70,32,'#100927');sprite(g,8,133,57,3);cat(208,94)}
   if(i===9){sprite(g,13,151,93,5);for(let j=0;j<3;j++)sprite(g,9,57+j*19,94,1)}
   if(i===11){for(let j=0;j<5;j++)for(let k=0;k<4;k++)R(92+j*24,k*14+21,21,12,['#f65599','#af71ff','#56f6c3','#ffde5d'][k]);O(128,86,6,'white')}
   if(i===6){
    R(95,51,111,36,'#ffd61c');R(95,75,111,6,'#fb622d')
    for(let j=0;j<6;j++)R(100+j*17,54,13,14,'#473467')
    for(let x of [114,184]){O(x,88,8,'#302047');O(x,88,4,'#dbd0e3')}
    cat(220,94);if(!done)for(let j=0;j<3;j++)sprite(g,9,18+j*26,94,2)
   }
  }else{
   if(i===2||i===5||i===7)for(let j=0;j<(done?6:part+3);j++){R(113,76-j*11,72,11,'#5c2d66');R(115,76-j*11,68,9,['#df7c66','#ffbd67','#a07ced'][j%3])}
   if(i===12||i===7||i===4)for(let j=0;j<52;j++){let x=rand()*298,y=83+rand()*33;R(x,y-10,3,12,'#50b140');R(x-1,y-11,5,4,j%2?'#ffef7b':'#ffb6ef')}
   if(i===1||i===10){
    for(let j=0;j<12;j++){let x=rand()*138+149;R(x,10+rand()*68,16,16,j%2?'#834472':'#b26572')}
    sprite(g,i===1?1:14,161,75,4)
   }
   if(i===0){R(103,86,115,30,'#4979a5');for(let j=0;j<3;j++)sprite(g,8,121+34*j,44-9*(j%2),2)}
   if(i===4)for(let j=0;j<7;j++)cat(112+20*j,87,1)
   cat(70,89,3);sprite(g,badge(i),234,73,3)
  }
  if(done)for(let k=0;k<60;k++)R(rand()*300,rand()*111,2,3,['#ffee70','#f15668','#ffffff','#56fecd'][k%4])
 }


 function open(finish=false){
  let p=range(id),dlg=$('#serial'),content=$('#storyBody')
  content.replaceChildren()
  function add(tag,txt='',cls='',parent=content){
   let n=document.createElement(tag);n.textContent=txt;n.className=cls
   parent.append(n);return n
  }
  $('#serialTitle').textContent=p.title
  let pic=add('canvas','','postcard')
  pic.setAttribute('aria-label',p.scenes[p.index][0])
  art(pic,id,p.index,p.end)
  add('p',p.end?'★  故事完成  ·  '+names[id]:names[id]+'　·　'+p.str,'storyProgress')
  let line=add('div','','timeline')
  for(let k=0;k<p.scenes.length;k++)add('span','',k<=p.index?'lit':'',line)
  let [title,str]=p.scenes[p.index]
  add('h3',title);add('p',str,'storyWords')
  if(!p.end){
   let goal=id===8?s.mission?.text:id===13?Snacks.task(s):id===9?'守住第 '+s.n+' 夜':'通過第 '+s.n+' 關'
   add('p',goal||'開船接回四隻貓','storyTask')
   add('small',guides[id])
  }
  const resume=add('button',id===8&&!p.end&&!s.boat?'查看救援任務':p.end?'繼續自由玩':'回到遊戲','storyGo')
  resume.onclick=()=>{
   dlg.close()
   if(id===8&&!p.end&&!s.boat)woodMenu('voyage')
   else if(s.end>0&&finish)startNext()
  }
  if(p.index>0){
   const old=add('details')
   add('summary','回顧前情','',old)
   for(let i=p.index-1;i>=0;i--){
    const [name,words]=p.scenes[i]
    add('h4',name,'',old);add('small',words,'',old)
   }
  }
  add('button','換一款遊戲','storySwitch').onclick=()=>{dlg.close();$('#grid').click()}
  if(!dlg.open)dlg.showModal()
  dlg.scrollTop=0
 }
 function startNext(){if(id<=7||id===9)restart(s.n+1)}
 function frame(dt){
  if(live!==id)enter(id)
  if(Arcade.pauseOpen())return
  let n=score(id),idx=chapter(id,n)
  if(shown!==idx){
   if(s.pause||s.pick)return
   let already=upTo[id]??-1
   if(n>=plots[id][1]){
    shown=idx;banner=null
    if(!ending[id]){
     ending[id]=true;upTo[id]=idx;store()
     Impact.sound('coin');open(true)
    }
   }else if(!(s.end||s.done||s.boat)){
    shown=idx
    if(idx>already||!visited.has(id)){
     visited.add(id)
     if(idx>already){upTo[id]=idx;store()}
     show(id,idx)
    }
   }
  }
  if(!banner)return
  let b=banner
  b.time+=dt
  if(b.i!==id||b.ttl<=b.time||s.pick||s.end||s.done||s.boat){clear();return}
  let [title,words]=plots[id][3][b.index]
  const part=plots[id][3].length-1
  const w=Math.min(348,W-16),h=H<397?50:64,x=W*.5-w*.5
  let k=Math.min(1,b.time*6,(b.ttl-b.time)*3)
  let y=H<397?H-h-62:id===6?63:id===7||id===9?H*.172:id<6?42:H*.69
  const body=w-68
  c.save();c.globalAlpha=A.clamp(k,0,1)
  c.translate(0,(1-k)*9)
  rounded(x,y+4,w,h,'#050f2650',13)
  rounded(x,y,w,h,'#132341ee',13)
  rounded(x+7,y+(h-38)*.5,38,38,'#30446a',11)
  sprite(c,badge(id),x+26,y+h*.5+13+Math.cos(b.time*5),2)
  A.text(title,x+54,y+14,13.4,'#ffe681','left')
  A.text('◆ '+(b.index+1)+'/'+part,x+w-10,y+14,11,'#81eecb','right')
  let size=H<397?Math.min(12,body/words.length):Math.min(14,body/Math.min(15,words.length))
  let chars=Math.max(1,Math.floor(body/size)),two=words.length>chars
  if(two&&H>=397){
   let cut=Math.ceil(words.length/2),best=words.search(/[！？，。]/)
   if(best>3&&best<chars&&words.length-best-1<=chars)cut=best+1
   A.text(words.slice(0,cut),x+54,y+32,size,'white','left')
   A.text(words.slice(cut),x+54,y+49,size,'white','left')
  }else A.text(words,x+54,y+(h<51?33:39),size,'white','left')
  c.restore()
 }
 function result(a){
  if(!a.end)return
  let p=range(id),win=a.end>0
  let w=Math.min(W-25,330),h=H<350?117:139,x=(W-w)/2,y=H*.49-h*.5
  let col=win?'#86f8ca':'#ff92a2',k=win?Math.min(1,p.n/p.total):Math.min(1,(a.n-1)/p.total)
  const caption=p.end?'自由挑戰　·　第 '+a.n+' 關':p.title+'　'+p.str
  rounded(x,y+5,w,h,'#1011279c',15)
  rounded(x,y,w,h,'#151835f7',15)
  rounded(x+12,y+10,33,33,'#373056',10)
  sprite(c,win?7:badge(id),x+29,y+39,1.75)
  A.text(caption,x+50,y+23,Math.min(13,(w-59)/caption.length),col,'left')
  rounded(x+51,y+36,w-65,4,'#424562',2)
  if(k)rounded(x+51,y+36,(w-65)*k,4,col,2)
  const text=a.msg
  c.font='900 18px system-ui'
  let size=18*Math.min(1,(w-19)/c.measureText(text).width)
  A.text(text,W*.5,y+h*.503,size,win?'#fff2b2':'white')
  rounded(x+13,y+h-42,w-26,32,win?'#fee171':'#6a50cc',10)
  A.text(win?'點一下，繼續前進  ›':'點一下，再試一次',W*.5,y+h-26,14,win?'#362348':'white')
 }
 function touch(){
  if(banner)banner.ttl=Math.min(banner.ttl,banner.time+.23)
 }
 return {enter,frame,menu,touch,score,chapter,range,start,plots,result}
})()

