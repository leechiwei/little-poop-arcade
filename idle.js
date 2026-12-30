const idleCache={}
function readIdle(i){
 if(idleCache[i])return idleCache[i]
 try{return JSON.parse(localStorage.getItem('tinyIdle'+i))||{}}catch{return {}}
}
function saveIdle(won=false){
 let v={money:s.money,lv:s.lv.slice(),stage:s.n+(won?1:0)}
 if(id===8)s.woodDirty=false
 if(id===8)Object.assign(v,millSnapshot(),Frontier.snapshot(s),{burstCd:s.burstCd||0,rush:s.rush||0,logs:s.logs,sold:s.sold,value:s.value,lands:s.lands,area:s.area})
 idleCache[id]=v
 try{localStorage.setItem('tinyIdle'+id,JSON.stringify(v))}catch{}
}
function initIdle(a){
 let data=readIdle(id)
 Object.assign(a,{money:data.money||0,lv:data.lv||[0,0,0],clock:0,fx:[],until:0})
 if(id===8)initWoods(a,data)

}
function resetIdle(){
 if(s.end===1){restart(s.n+1);return}
 if(id===8){if(s.boat)Harbor.leave(s);travel(s.area);return}
 restart(s.n)
}
function notice(msg){s.note=msg;s.until=t+1.1}
function rounded(x,y,w,h,col,r=7){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function disk(x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
function line(x,y,u,v,w,col){c.lineWidth=w;c.strokeStyle=col;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
function shopTop(){return H-Math.min(64,H*.19)}
function topBar(words){
 rect(0,0,W,33,'#14182e')
 words.forEach((v,i)=>label(v,38+(W-38)*(i+.5)/3,16,Math.min(14,(W-38)/21),['#ffdc6e','white','#92ffce'][i],false))
}
function tip(str){
 let msg=s.until>t?s.note:str
 if(!msg)return
 let w=Math.min(W-6,msg.length*15+22)
 rounded((W-w)/2,shopTop()-26,w,23,'#131b32e6',10)
 label(msg,W/2,shopTop()-14,13,'white',false)
}
function woodCap(){return 10+8*s.lv[1]}
