// Extra games run inside the arcade screen. They share the speaker and navigation
// while keeping their simulations, saves and controls separate.
const games = new Map()
function register(i,g) { games.set(i,g) }
const Arcade = {
  clamp(x,a,b){return Math.min(b,Math.max(x,a))},
  ease(a,b,t){return a+(b-a)*t},
  smooth(x){return x*x*(3-2*x)},
  random(seed){
    return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  },
  fmt(n){
    if(n<1e4)return String(Math.floor(n))
    return n<1e8?(n/1e4).toFixed(1)+'萬':(n/1e8).toFixed(1)+'億'
  },
  read(key){
    try{return JSON.parse(localStorage.getItem('tiny.arcade.'+key))||{}}catch{return {}}
  },
  store(key,data){
    try{localStorage.setItem('tiny.arcade.'+key,JSON.stringify(data));return true}catch{return false}
  },
  record(i,stage){
    if(records[i]>=stage)return
    records[i]=stage
    try{localStorage.poopBest=JSON.stringify(records)}catch{}
    if(id===i)update()
  },
  message(a,str,life=1.25){a.toast=str;a.ttl=life},
  text(str,x,y,sz=14,col='#fdfdff',align='center',weight=800){
    c.textBaseline='middle';c.textAlign=align
    c.font=weight+' '+sz+'px system-ui, sans-serif';c.fillStyle=col;c.fillText(str,x,y)
  },
  pill(str,x,y,sz=13,fg='#fff',bg='#0c183be8',pad=11){
    c.font='800 '+sz+'px system-ui, sans-serif'
    const width=Math.min(W-10,Math.ceil(c.measureText(str).width)+pad*2),height=sz+12
    x=Arcade.clamp(x,width*.5+4,W-width*.5-4)
    rounded(x-width/2,y-height/2,width,height,bg,height/2)
    Arcade.text(str,x,y,sz,fg)
    return width
  },
  joystick(stick){
    if(!stick||!stick.drag)return
    let {x,y,dx,dy}=stick,n=Math.max(1,Math.hypot(dx,dy)/25)
    disk(x,y,31,'#1b264966')
    c.strokeStyle='#ffffffcc';c.lineWidth=1.5;c.stroke()
    disk(x+dx/n,y+dy/n,13,'#ffffffee')
  },
  checkZone(x,y){
    for(let i=zones.length-1;i>=0;i--){
      let a=zones[i]
      if(x>=a.x&&y>=a.y&&x<a.x+a.w&&y<a.y+a.h){a.fn();return true}
    }
    return false
  },
  point(e){
    let r=cv.getBoundingClientRect()
    return [(e.clientX-r.left)*bleed.w/r.width-bleed.left,(e.clientY-r.top)*bleed.h/r.height-bleed.top]
  },
  pauseOpen(){return !!document.querySelector('dialog[open]')||document.hidden},
  action(str){if(go.textContent!==str)go.textContent=str},
  enter(s){
    if(!s)return
    let g=games.get(id)
    g?.enter?.(s)
  },
  exit(s){
    if(!s)return
    let g=games.get(id)
    g?.stop?.(s)
    g?.save?.(s)
    g?.leave?.(s)
  },
  refresh(s){
    let g=games.get(id)
    if(!g)return
    Arcade.action(g.action(s))
    $('#reset').setAttribute('aria-label',g.resetLabel||'回到起點')
  },
  frame(dt){
    let g=games.get(id)
    if(!g)return
    c.save()
    g.frame(s,Arcade.pauseOpen()?0:dt)
    c.restore()
  },
  stop(){
    let g=games.get(id)
    if(g){g.stop?.(s);g.save?.(s)}
  },
  upgradeBar(a,items,y,h){
    const w=W/(items.length+1)
    rect(0,y,W,h,'#101529ca')
    items.forEach((b,i)=>{
      const x=i*w+3,wide=w-6,ok=!b.full&&a.money>=b.cost
      rounded(x,y+4,wide,h-7,ok?'#0e6b5a':'#292942',8)
      rounded(x,y+4,wide,h-10,ok?'#197e6f':'#353657',8)
      Arcade.text(b.title,x+wide*.5,y+h*.32,Math.min(14.5,W/21,h*.29),'#fff')
      Arcade.text(b.full?'已滿級':Arcade.fmt(b.cost)+' 金',x+wide*.5,y+h*.71,Math.min(14,h*.27),'#ffe476')
      zone(i*w,y,w,h,()=>{
        if(b.full){Arcade.message(a,'已升到最高級');return}
        if(a.money<b.cost){Arcade.message(a,'還差 '+Arcade.fmt(b.cost-a.money)+' 金');tone(126,.08);return}
        a.money-=b.cost;b.buy();tone(768,.08)
        games.get(id).save(a)
      })
    })
  }
}

