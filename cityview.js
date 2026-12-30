// A small orthographic model renderer for the city. Models are built once from
// primitives. The canvas path uses the same geometry when WebGL is unavailable.
const CityView=(()=>{
 const TAU=Math.PI*2,cy=Math.cos(.247),sy=Math.sin(.247),cp=.7846,sp=Math.sqrt(1-cp*cp)
 const models=new Map(),colors=new Map()
 let gl,layer,program,locations,instanceBuffer,body,soft=false
 const col=(hex,k=1)=>{
  if(!colors.has(hex)){
   const n=parseInt(hex.slice(1),16)
   colors.set(hex,[n>>16&255,n>>8&255,n&255])
  }
  return colors.get(hex).map(v=>Math.min(255,Math.round(v*k)))
 }
 function build(name,make){
  let rows=[],polys=[],high=0,bounds=.12,low=0
  function face(hex,k,...pts){
   const rgb=col(hex,k)
   for(let i=1;i<pts.length-1;i++)for(let xyz of [pts[0],pts[i],pts[i+1]]){
    high=Math.max(high,xyz[1]);low=Math.min(low,xyz[1]);bounds=Math.max(bounds,Math.hypot(xyz[0],xyz[2]));rows.push(...xyz,...rgb)
   }
   polys.push({rgb:'rgb('+rgb.join(',')+')',pts})
  }
  // Axis-aligned prism, with optional narrower upper face for roofs and bevels.
  function block(x,y,z,w,h,d,hex,topW=w,topD=d,upper=hex){
   let corners=(hh,u,v)=>[[x-u/2,hh,z-v/2],[x+u/2,hh,z-v/2],[x+u/2,hh,z+v/2],[x-u/2,hh,z+v/2]]
   let bottom=corners(y,w,d),top=corners(y+h,topW,topD)
   for(let i=0;i<4;i++){
    let j=(i+1)%4
    face(hex,[.89,.74,.91,.81][i],bottom[i],bottom[j],top[j],top[i])
   }
   face(upper,1.06,...top)
  }
  function flat(x,y,z,w,d,hex){
   face(hex,1,[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2])
  }
  function tube(x,y,z,r,h,hex,n=10,end=r,cap=hex){
   let points=(radius,height)=>Array.from({length:n},(_,i)=>[x+radius*Math.cos(i*TAU/n),height,z+radius*Math.sin(i*TAU/n)])
   let a=points(r,y),b=points(end,y+h)
   for(let i=0;i<n;i++){
    let j=(i+1)%n
    face(hex,.85-.14*Math.cos(i*TAU/n+.6),a[i],a[j],b[j],b[i])
   }
   if(end>0)face(cap,1.05,...b)
  }
  function disk(x,y,z,r,hex,n=12){
   face(hex,1,...Array.from({length:n},(_,i)=>[x+r*Math.cos(i*TAU/n),y,z+r*Math.sin(i*TAU/n)]))
  }
  function wheel(x,y,z,r,w,hex){
   let a=[],b=[]
   for(let i=0;i<10;i++){
    let p=Math.cos(i*TAU/10)*r,q=Math.sin(i*TAU/10)*r
    a.push([x-w/2,y+p,z+q]);b.push([x+w/2,y+p,z+q])
   }
   for(let i=0;i<10;i++){let j=(i+1)%10;face(hex,.89+.254*Math.cos(TAU*(i+.5)/10)-.07*Math.sin(TAU*(i+.5)/10),a[i],a[j],b[j],b[i])}
   face(hex,.9,...a);face(hex,.9,...b)
  }
  function ball(x,y,z,rx,ry,rz,hex,n=9,layers=5){
   let prev
   for(let i=0;i<=layers;i++){
    let lat=Math.PI*(i/layers-.5),p=Math.cos(lat),q=Math.sin(lat)
    let ring=Array.from({length:n},(_,j)=>[x+rx*p*Math.cos(j*TAU/n),y+ry*q,z+rz*p*Math.sin(j*TAU/n)])
    if(prev)for(let j=0;j<n;j++){
     let k=(j+1)%n,shade=.885+.205*(Math.sin(lat-.22))-.11*Math.cos(j*TAU/n-.54)*p
     face(hex,shade,prev[j],prev[k],ring[k],ring[j])
    }
    prev=ring
   }
  }
  function rim(x,y,z,r,wide,hex,n=22){
   let edge=(i,v)=>[x+Math.cos(i*TAU/n)*v,y,z+Math.sin(i*TAU/n)*v]
   for(let i=0;i<n;i++)face(hex,1,edge(i,r),edge(i+1,r),edge(i+1,r-wide),edge(i,r-wide))
  }
  make({face,block,flat,tube,disk,wheel,ball,rim})
  let model={name,vertices:new Float32Array(rows),polys,high,low,bounds}
  models.set(name,model)
  return model
 }
 function assets(){
  if(models.has('coin'))return
  build('coin',({tube,disk,flat})=>{
   tube(0,0,0,.28,.095,'#ff8b10',14,.28,'#ffbe16')
   tube(0,.095,0,.28,.034,'#ffc028',14,.258,'#ffed4b')
   disk(0,.132,0,.201,'#e79804',14)
   disk(0,.137,0,.172,'#ffc617',14)
   flat(0,.144,0,.082,.254,'#fff491')
   flat(-.047,.145,-.085,.065,.044,'#fff491')
  })
  build('cone',({block,tube})=>{
   block(0,0,0,.51,.11,.51,'#da4131',.49,.49)
   tube(0,.1,0,.21,.25,'#ff5f26',9,.148)
   tube(0,.35,0,.148,.17,'#fffbe0',9,.099)
   tube(0,.52,0,.099,.2,'#ff6526',9,.045)
  })
  build('box',({block,flat})=>{
   block(0,0,0,.64,.56,.62,'#de8641',.64,.62,'#f5b969')
   block(0,.01,0,.14,.552,.632,'#ffda90')
   flat(.17,.568,.07,.14,.22,'#fff1d6')
   block(-.17,.09,.314,.16,.1,.02,'#9f5529')
  })
  build('bin',({block,tube})=>{
   tube(0,0,0,.35,.9,'#18ac9d',10,.41)
   tube(0,.87,0,.45,.14,'#105c63',10,.4)
   block(0,.99,0,.48,.15,.18,'#0d5f6d')
   block(0,.36,.39,.38,.24,.025,'#dcf5d8')
  })
  build('lamp',({block,tube})=>{
   tube(0,0,0,.25,.26,'#283c60',8,.17)
   tube(0,.2,0,.08,1.82,'#3c5378',8,.07)
   block(.18,2.01,0,.61,.11,.12,'#334865')
   block(.43,1.97,0,.36,.12,.24,'#effcff')
   block(.43,2.08,0,.42,.08,.27,'#38617d')
  })
  for(let i=0;i<3;i++)build('tree'+i,({tube})=>{
   const leaves=[['#008d65','#22bb62','#92e34f'],['#069968','#4dcb53','#b1ee54'],['#d44262','#fa6184','#ffb59e']][i]
   tube(0,0,0,.14,1.1,'#955337',7,.12)
   tube(0,.65,0,.35,.4,leaves[0],8,.72)
   tube(0,1.05,0,.72,.69,leaves[1],8,.67)
   tube(0,1.74,0,.67,.48,leaves[2],8,.29)
  })
  const paints=['#ef4038','#ffe046','#366fff','#f6fffa','#13c993','#ff7794']
  paints.forEach((paint,i)=>build('auto'+i,({block,wheel,flat})=>{
   for(let k of [-1,1])for(let j of [-1,1]){
    wheel(.52*k,.245,.73*j,.237,.2,'#17243e')
    wheel(.621*k,.245,.73*j,.123,.02,'#cfdef0')
   }
   block(0,.19,0,1.07,.4,2.14,paint,1.13,2.09)
   block(0,.58,.05,1.03,.45,1.33,'#28506c',.88,.88,'#70d9ec')
   block(0,.99,.08,.94,.09,.96,paint,.86,.91)
   block(0,.59,.13,1.05,.42,.102,paint,.89,.11)
   flat(0,.608,-.87,1.02,.28,paint)
   for(let k of [-1,1]){
    block(.35*k,.355,-1.06,.29,.15,.055,'#fffacc')
    block(.35*k,.36,1.05,.23,.17,.067,'#bc1e38')
   }
   block(0,.26,1.085,.35,.10,.045,'#f9feff')
   if(i===1)block(0,1.08,.08,.36,.16,.19,'#333a5d')
  }))
  build('truck',({block,wheel})=>{
   block(0,.18,0,1.38,.36,3.3,'#294565')
   block(0,.43,-1.11,1.5,1.25,1.08,'#008ae7')
   block(0,.98,-1.135,1.53,.5,1.08,'#173654')
   block(0,.53,.55,1.58,1.48,2.1,'#f7f4de',1.58,2.1,'#fcfffe')
   block(0,.86,.55,1.6,.4,2.13,'#ff7252')
   for(let k of [-1,1])for(let j of [-1,1]){
    wheel(.695*k,.341,1.04*j,.327,.22,'#1b2437')
    wheel(.813*k,.341,1.04*j,.172,.025,'#bfcfd9')
   }
  })
  build('kiosk',({block,tube})=>{
   block(0,0,0,1.82,1.11,1.67,'#ff8841')
   for(let x of [-.8,.8])for(let z of [-.72,.72])block(x,1.1,z,.12,.82,.12,'#643752')
   for(let j=0;j<7;j++)block(-1.02+.34*j,1.9,0,.345,.23,2.2,j%2?'#fff4c8':'#ff4e4d',.34,1.91)
   tube(0,2.13,0,.52,.31,'#ffc22d',10,.45)
   tube(0,2.44,0,.55,.15,'#a74425',10)
   tube(0,2.58,0,.59,.13,'#80da34',10)
   tube(0,2.71,0,.56,.27,'#ffa926',10,.34)
  })
  for(let i=0;i<4;i++)build('shop'+i,({block,flat})=>{
   let red=['#ff594a','#009494','#bf56c7','#ff9228'][i]
   block(0,0,0,3.12,2.08,2.84,'#ffdfac')
   block(0,.25,0,3.14,1.21,2.87,'#27708e')
   for(let x of [-1.44,-.44,.44,1.44])block(x,.25,1.44,.10,1.28,.05,'#ffefd4')
   block(0,0,1.45,.77,1.32,.03,'#204362')
   for(let i=0;i<9;i++)block((i-4)*.367,1.45,1.45,.37,.36,.72,i%2?'#fff4dd':red,.36,.39)
   block(0,2.04,0,3.34,.18,3.04,red)
   flat(0,2.226,0,2.99,2.68,'#f2eaed')
   block(-.78,2.25,-.54,.9,.39,.78,'#879ebe')
   for(let k=0;k<4;k++)flat(-.78,2.65,-.82+k*.16,.6,.075,'#404e69')
   block(.28,2.21,.66,1.5,.77,.2,red)
   block(.28,2.45,.78,1.1,.2,.03,'#fff7bc')
  })
  const walls=['#3f94dc','#8369c9','#ff9865','#27afad','#e76286','#466aa6']
  for(let i=0;i<6;i++)for(let tier=0;tier<3;tier++)build('high'+tier+'-'+i,({block,flat})=>{
   const w=[3.35,4.1,4.7][tier],d=w*.91,floors=[3,5,8][tier]+(i%2),height=1.3+floors*.96,paint=walls[i]
   block(0,0,0,w+.28,.32,d+.3,'#7d8bb2')
   block(0,.25,0,w,1.02,d,'#24547e')
   for(let p of [-.39,.39])block(w*p,0,d*.5,.28,1.26,.26,'#fff2d0')
   block(0,.33,.51*d,.9,.93,.08,'#1f3152')
   block(0,1.2,0,w+.32,.17,d+.25,'#fff2db')
   block(0,1.35,0,w,height-1.35,d,paint)
   for(let j=0;j<floors;j++){
    let y=1.58+j*.96
    let glass=j%3===1?'#96e7fa':'#c7f2ff'
    block(0,y,d*.51,w*.88,.53,.09,glass)
    block(w*.509,y,0,.08,.53,d*.83,glass)
    block(-w*.509,y,0,.08,.53,d*.83,glass)
    block(0,y,-d*.51,w*.88,.53,.09,glass)
   }
   for(let f of [-.26,0,.26])for(let k of [-1,1]){
    block(f*w,1.35,k*(d*.5+.06),.14,height-1.35,.12,paint)
    block(k*(w*.5+.06),1.35,f*d,.12,height-1.35,.13,paint)
   }
   block(0,height,0,w+.24,.27,d+.25,'#e6f0ff')
   flat(0,height+.28,0,w-.28,d-.27,'#acbfd9')
   block(-w*.18,height+.28,-.36,w*.42,.68,d*.48,'#eaf3ff')
   block(.66,height+.29,.54,.86,.42,.86,'#c4d7de')
   flat(.66,height+.73,.54,.68,.67,'#7d87a6')
  })
  build('crown',({block,tube})=>{
   block(0,0,0,6,.5,6,'#e16f27')
   for(let n=0;n<3;n++){
    let w=5.6-1.06*n,y=.5+4.2*n
    block(0,y,0,w,4.24,w,'#363287')
    for(let j=0;j<4;j++)block(0,y+.18+j,w*.001,w+.07,.49,w+.07,'#a492fd')
    for(let i of [-1,1])for(let k of [-1,1])block(i*(w/2-.14),y,k*(w/2-.14),.43,4.2,.43,'#ffb929')
    block(0,y+3.92,0,w+.4,.34,w+.4,'#ffd843')
   }
   tube(0,13.05,0,1.54,1.1,'#ffb317',8,1.9)
   for(let i=0;i<8;i++)tube(1.52*Math.cos(i*TAU/8),14.11,1.52*Math.sin(i*TAU/8),.56,1.55,'#ffdc3d',6,.05)
   tube(0,13.4,0,.54,3.9,'#fefbca',7,.085)
  })
 }


 function terrain(a){
  const tag='ground'+(a.n%3)
  if(models.has(tag))return tag
  const asphalt=['#7588a0','#586780','#536186'][a.n%3]
  const grass=['#6edb99','#85db78','#71ccbc'][a.n%3]
  return build(tag,({flat})=>{
   let seed=Arcade.random(a.n%3+122),rad=a.half
   flat(0,-.08,0,rad*2+2.7,rad*2+2.7,'#e1c490')
   flat(0,-.04,0,rad*2+1.18,rad*2+1.18,'#fff3ce')
   flat(0,0,0,rad*2,rad*2,asphalt)
   let grid=a.grid
   for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
    let x=i*grid,z=j*grid
    for(let t of [-4,-2,2,4]){
     if(Math.abs(x+t)<rad)flat(x+t,.004,z,1.02,.09,'#ffda7b')
     if(Math.abs(z+t)<rad)flat(x,.004,z+t,.09,1.02,'#ffda7b')
    }
    if(i<3&&j<3){
     let mx=x+grid*.5,mz=z+grid*.5,w=grid-4.64
     flat(mx,.008,mz,w+.3,w+.3,'#a5aeca')
     flat(mx,.013,mz,w+.10,w+.1,'#f3ede7')
     flat(mx,.019,mz,w-.12,w-.12,'#dadbee')
     flat(mx,.025,mz,w-1.28,w-1.28,grass)
     for(let k=0;k<13;k++){
      let u=mx+(seed()-.5)*(w-1.7),v=mz+(seed()-.5)*(w-1.7)
      flat(u,.03,v,.21+seed()*.42,.13+seed()*.29,k%2?'#69c488':'#9fed7d')
     }
    }
    for(let side of [-1,1]){
     if(Math.abs(z+side*2.8)<rad)for(let p=-3;p<=3;p++)flat(x+p*.52,.012,z+side*2.8,.28,.88,'#ebeee8')
     if(Math.abs(x+side*2.8)<rad)for(let p=-3;p<=3;p++)flat(x+side*2.8,.014,z+p*.52,.88,.28,'#ebeee8')
    }
   }
   for(let i=0;i<540;i++){
    let x=seed()*148-74,z=seed()*148-74
    if(Math.max(Math.abs(x),Math.abs(z))>rad+1.7)flat(x,-.17,z,seed()*1.6+.5,.11+seed()*.13,i%3?'#49e6e4':'#b8f8ef')
   }
  }).name
 }
 const vertex=`#version 300 es
 precision highp float;
 layout(location=0) in vec3 pos;
 layout(location=1) in vec3 tint;
 layout(location=2) in vec4 transform;
 layout(location=3) in vec4 angles;
 layout(location=4) in vec4 flags;
 uniform vec4 cam;
 uniform vec4 zoom;
 uniform vec2 stretch;
 out vec3 rgb;
 out vec3 world;
 out float fade;
 void main(){
  vec3 p=pos*transform.w;
  float tilt=angles.y;
  vec2 r=vec2(cos(angles.z),sin(angles.z));
  float ang=angles.x;
  p.xz=mat2(cos(ang),sin(ang),-sin(ang),cos(ang))*p.xz;
  float proj=dot(p.xz,r),cs=cos(tilt),ss=sin(tilt);
  p.xz+=r*(proj*(cs-1.)+ss*p.y);
  p.y=cs*p.y-ss*proj;
  world=p+transform.xyz;
  vec2 q=world.xz-cam.xy;
  float xx=q.x*cam.z-q.y*cam.w;
  float zz=q.x*cam.w+q.y*cam.z;
  float base=dot(transform.xz-cam.xy,cam.wz);
  zz+=stretch.x*mix(base,zz,stretch.y);
  gl_Position=vec4(xx*zoom.x+zoom.w,(world.y*${sp}-zz*${cp})*zoom.y+zoom.z,-(zz*${sp}+world.y*${cp})*.008,1.);
  rgb=mix(tint*(1./255.)*angles.w,vec3(1.,1.,.85),flags.y);
  fade=flags.x;
 }`
 const fragment=`#version 300 es
 precision highp float;
 in vec3 rgb;
 in vec3 world;
 in float fade;
 uniform vec4 hole;
 uniform float time;
 uniform vec3 focus;
 uniform int mode;
 out vec4 frag;
 void main(){
   vec2 off=world.xz-hole.xy;
   float d=length(off)/hole.z;
   if(mode==1){
    vec3 color=rgb;
    if(d<1.17){
     float a=atan(off.y,off.x);
     float w=sin(a*4.+d*31.+time*5.);
     vec3 glow=mix(vec3(.17,.9,1.),vec3(.97,.4,.94),.5+.5*cos(a*2.+time*2.));
     if(hole.w>.5)glow=mix(vec3(1.,.39,.11),vec3(1.,.94,.4),.5+.5*sin(a*5.+time*6.));
     if(d<.95)color=vec3(.021,.018,.08)+glow*pow(d,4.)*(.06+max(w,0.)*.18);
     else if(d<.985)color=vec3(.05,.02,.21);
     else if(d<1.05)color=mix(glow,vec3(1.),.35+.35*sin(a*4.+time*6.));
     else color=mix(color,glow,max(0.,1.-(d-1.05)/.12)*.52);
    }
    frag=vec4(color,1.);
   }else{
    if(world.y<.021 || (mode==2&&d<1.08))discard;
    if(fade<.99){
     vec2 q=(gl_FragCoord.xy-focus.xy)*vec2(1.,1.18);
     float alpha=mix(fade,1.,smoothstep(.76,1.44,length(q)/focus.z));
     if(mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y)*3.,5.)>alpha*5.)discard;
    }
    frag=vec4(rgb,mode==2?.32:1.);
   }
 }`


 function programFor(gl){
  const p=gl.createProgram()
  for(const [kind,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
   const sh=gl.createShader(kind)
   gl.shaderSource(sh,src);gl.compileShader(sh)
   if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
   gl.attachShader(p,sh);gl.deleteShader(sh)
  }
  gl.linkProgram(p)
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
  return p
 }
 function init(){
  if(layer||soft)return
  layer=document.createElement('canvas')
  layer.className='city-render'
  try{
   gl=layer.getContext('webgl2',{antialias:true,alpha:false,depth:true,stencil:false,powerPreference:'low-power'})
   if(!gl)throw Error('WebGL2 unavailable')
   program=programFor(gl);gl.useProgram(program)
   locations={}
   for(let key of ['cam','zoom','hole','time','mode','focus','stretch'])locations[key]=gl.getUniformLocation(program,key)
   gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL)
   instanceBuffer=gl.createBuffer()
   layer.addEventListener('webglcontextlost',()=>{soft=true;layer.hidden=true})
   cv.parentElement.insertBefore(layer,cv)
  }catch(e){soft=true;console.info('Using canvas city renderer.',e.message)}
 }
 function enter(){
  init()
  if(!soft){layer.hidden=false;cv.classList.add('with-world')}
 }
 function exit(){
  if(layer)layer.hidden=true
  cv.classList.remove('with-world')
 }
 function vao(m){
  if(!m.vao){
   m.vao=gl.createVertexArray()
   gl.bindVertexArray(m.vao);m.buffer=gl.createBuffer()
   gl.bindBuffer(gl.ARRAY_BUFFER,m.buffer)
   gl.bufferData(gl.ARRAY_BUFFER,m.vertices,gl.STATIC_DRAW)
   for(let i=0;i<2;i++){
    gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12)
   }
   gl.bindBuffer(gl.ARRAY_BUFFER,instanceBuffer)
   for(let i=0;i<3;i++){
    gl.enableVertexAttribArray(i+2);gl.vertexAttribDivisor(i+2,1)
    gl.vertexAttribPointer(i+2,4,gl.FLOAT,false,48,i*16)
   }
  }else gl.bindVertexArray(m.vao)
 }
 function drawBatch(name,data){
  let m=models.get(name)
  vao(m)
  gl.bindBuffer(gl.ARRAY_BUFFER,instanceBuffer)
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW)
  gl.drawArraysInstanced(gl.TRIANGLES,0,m.vertices.length/6,data.length/12)
 }
 function project(a,x,z,y=0){
  const u=x-a.camX,v=z-a.camZ
  return [W/2+a.zoom*(u*cy-v*sy),a.center+a.zoom*(cp*(u*sy+v*cy)*(a.stretch||1)-sp*y)]
 }
 function pointer(a,dx,dy){
  let u=dx/a.zoom,v=dy/a.zoom/cp/(a.stretch||1)
  return [u*cy+v*sy,-u*sy+v*cy]
 }
 function visible(a){
  const list=[]
  for(let o of a.objects){
   if(o.eaten)continue
   let model=models.get(o.type)
   let [u,v]=project(a,o.x,o.z),e=a.zoom*o.size*1.33
   if(v+e<-bleed.top||v-e-model.high*a.zoom*o.scale>H+bleed.bottom||u+e<-bleed.left||u-e>W+bleed.right)continue
   let x=o.x,z=o.z,y=.065,scale=o.scale,turn=o.turn,tilt=0,ang=0,f=1
   if(o.seal&&!o.trip){
    y+=.37+.19*Math.sin(o.key+a.clock*2.5)
    turn=.81*Math.sin(a.clock*2)
   }else if(o.type==='coin'){
    y+=.07+.09*Math.sin(o.key+a.clock*3.5)
    tilt=.4*Math.sin(o.key+a.clock*2.7)
    turn=a.clock*1.55
   }
   if(o.fall){
    const p=o.fall
    ang=o.toward;tilt=p*(o.tier>=5?.87:1.93)
    turn+=p*p*.91
    y+=o.size*.38*Math.sin(p*Math.PI*2)-Math.pow(p,2.05)*(o.size*1.2+model.high*o.scale*.97)
   }else if(o.tier>=3){
    const p=project(a,a.px,a.pz),d=v-p[1]
    if(d>0&&d<model.high*scale*a.zoom*sp+a.radius*a.zoom*.62&&Math.abs(u-p[0])<e*.87+a.radius*a.zoom*.6)f=.16
   }
   list.push({o,x,y,z,scale,turn,tilt,ang,fade:f,glint:Math.max(0,(o.blink||0)*2.3),depth:(x*sy+z*cy)})
  }
  return list
 }
 // Additional stages share projection, instanced geometry and the canvas fallback.
 function stage(a,ground,background=[.12,.74,.88]){
  const draw=[]
  const add=(type,x,z,y=.06,scale=1,turn=0,size=0,tilt=0,ang=0,glint=0,fade=1,light=1)=>{
   const model=models.get(type)
   if(!model)throw Error('No model: '+type)
   let [u,v]=project(a,x,z,y),e=(model.bounds+Math.abs(tilt)*model.high)*scale*a.zoom
   if(v+e-model.low*scale*a.zoom<-bleed.top||v-e-model.high*a.zoom*scale>H+bleed.bottom||u+e<-bleed.left||u-e>W+bleed.right)return
   draw.push({o:{type,size},x,z,y,scale,turn,tilt,ang,glint,fade,light,depth:x*sy+z*cy+y*.24})
  }
  return {add,finish(){render(a,ground,draw,background)}}
 }
 // Reduce only the 3D buffer on a struggling device. The overlay stays sharp.
 let avg=16,lastFrame=0,samples=0,quality=1
 function scaleForWorld(){
  let now=performance.now(),delta=now-lastFrame
  lastFrame=now
  if(delta>=4&&delta<175){
   avg+=.065*(delta-avg)
   if(++samples>=100){
    samples=0
    if(avg>35)quality=Math.max(.61,quality-.195)
    else if(avg<17.6)quality=Math.min(1,quality+.195)
   }
  }
  return Math.min(quality,Math.sqrt(1900000/(cv.width*cv.height)))
 }
 function render(a,ground,list,background){
  init()
  if(!ground){assets();ground=terrain(a);list=visible(a)}
  if(soft){software(a,ground,list);return}
  const scale=scaleForWorld(a)
  let w=Math.round(cv.width*scale),h=Math.round(cv.height*scale)
  if(layer.width!==w||layer.height!==h){layer.width=w;layer.height=h}
  c.clearRect(-bleed.left,-bleed.top,bleed.w,bleed.h)
  gl.viewport(0,0,layer.width,layer.height)
  gl.clearColor(...(background||[.087,.756,.85]),1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.uniform4f(locations.cam,a.camX,a.camZ,cy,sy)
  gl.uniform4f(locations.zoom,2*a.zoom/bleed.w,2*a.zoom/bleed.h,1-2*(a.center+bleed.top)/bleed.h,(bleed.left-bleed.right)/bleed.w)
  gl.uniform4f(locations.hole,a.px,a.pz,a.radius||.00001,a.power>0?1:0)
  const [fx,fy]=project(a,a.px,a.pz)
  gl.uniform3f(locations.focus,(fx+bleed.left)*layer.width/bleed.w,(bleed.h-fy-bleed.top)*layer.height/bleed.h,Math.max(1,(a.focus||a.radius||1)*a.zoom*layer.width/bleed.w))
  gl.uniform1f(locations.time,a.clock%180)
  gl.uniform2f(locations.stretch,(a.stretch||1)-1,1)
  gl.uniform1i(locations.mode,1)
  drawBatch(ground,[0,0,0,1,0,0,0,1,1,0,0,0])
  gl.uniform2f(locations.stretch,(a.stretch||1)-1,0)
  const batches=new Map(),shadows=[]
  if(!models.has('shade'))build('shade',({disk})=>disk(0,0,0,1,'#142946',13))
  for(const a of list){
   const name=a.o.type
   if(!batches.has(name))batches.set(name,[])
   batches.get(name).push(a.x,a.y,a.z,a.scale,a.turn,a.tilt,a.ang,a.light||1,a.fade,a.glint,0,0)
   if(!a.o.fall&&a.fade>.98&&a.o.size>0){
    const r=a.o.size
    shadows.push(a.x+r*.19,.047,a.z+r*.19,r*.84,0,0,0,1,1,0,0,0)
   }
  }
  if(shadows.length){
   gl.uniform1i(locations.mode,2)
   gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
   gl.depthMask(false);drawBatch('shade',shadows);gl.depthMask(true);gl.disable(gl.BLEND)
  }
  gl.uniform1i(locations.mode,0)
  for(let [name,list] of batches)drawBatch(name,list)
  gl.bindVertexArray(null)
 }


 const stamps=new Map()
 function paint(ctx,model,turn,tilt,ang,base,zoom,dx,dy,isGround=false){
  let cs=Math.cos(turn),sn=Math.sin(turn),ct=Math.cos(tilt),st=Math.sin(tilt),nx=Math.cos(ang),nz=Math.sin(ang)
  let faces=[]
  for(const f of model.polys){
   let depth=0,xy=[],peak=-Infinity
   for(let [x,y,z] of f.pts){
    let u=x*cs-z*sn,v=x*sn+z*cs,k=u*nx+v*nz
    u+=nx*(k*(ct-1)+st*y);v+=nz*(k*(ct-1)+st*y);y=ct*y-st*k+base
    peak=Math.max(peak,y)
    let front=u*sy+v*cy
    depth+=(y*cp+front*sp)
    xy.push(dx+zoom*(u*cy-v*sy),dy+zoom*(front*cp-y*sp))
   }
   if(!isGround&&peak<-.006)continue
   faces.push({xy,d:depth/f.pts.length,col:f.rgb})
  }
  if(!isGround)faces.sort((a,b)=>a.d-b.d)
  ctx.lineWidth=.6;ctx.lineJoin='round'
  for(let f of faces){
   ctx.fillStyle=ctx.strokeStyle=f.col;ctx.beginPath()
   for(let i=0;i<f.xy.length;i+=2)ctx.lineTo(f.xy[i],f.xy[i+1])
   ctx.closePath();ctx.fill();ctx.stroke()
  }
 }
 function software(a,ground,list){
  const z=a.zoom
  rect(-bleed.left,-bleed.top,bleed.w,bleed.h,'#20cada')
  let [cx,cz]=project(a,0,0)
  if(!stamps.has(ground)){
   for(let [name,entry] of stamps)if(entry.terrain)stamps.delete(name)
   let tile=document.createElement('canvas')
   let px=Math.min(64,3000/((a.half+2)*2.7))
   tile.width=tile.height=Math.ceil(px*(a.half+2)*2.65)
   paint(tile.getContext('2d'),models.get(ground),0,0,0,0,px,tile.width/2,tile.height/2,true)
   stamps.set(ground,{tile,px,terrain:true})
  }
  let m=stamps.get(ground),w=m.tile.width*z/m.px
  const hh=w*(a.stretch||1)
  c.drawImage(m.tile,cx-w/2,cz-hh/2,w,hh)
  let [u,v]=project(a,a.px,a.pz)
  if(a.radius>0){
   let r=a.radius*z
   c.save();c.translate(u,v);c.scale(1,cp)
   disk(0,0,r*1.11,'#24234888');disk(0,0,r*1.044,a.power>0?'#ffe331':'#66fffa')
   disk(0,0,r*.97,'#553897');disk(0,0,r*.87,'#070516')
   c.restore()
  }
  list.sort((a,b)=>a.depth-b.depth)
  for(let b of list){
   let [x,y]=project(a,b.x,b.z,b.y)
   let model=models.get(b.o.type),d=b.o.size*z
   if(!b.o.fall&&b.fade===1&&b.o.size>0){
    c.fillStyle='#26365e52';c.beginPath();c.ellipse(x+d*.23,y+d*.18,d*.79,d*.54,0,0,TAU);c.fill()
   }
   c.globalAlpha=b.fade
   if(b.o.fall||b.tilt&&b.o.type!=='coin'){
    if(b.o.fall)c.globalAlpha*=Math.min(1,(1-b.o.fall)*3.5)
    paint(c,model,b.turn,b.tilt,b.ang,b.y/b.scale,b.scale*z,x,y+b.y*z*sp)
   }else{
    let angle=b.o.type==='coin'?0:Math.round(b.turn*4)/4
    const key=b.o.type+':'+angle
    if(!stamps.has(key)){
     const tile=document.createElement('canvas'),r=Math.max(model.bounds*1.06,-model.low+.02)
     let px=Math.min(104,280/(model.high+2*r))
     tile.width=Math.ceil(2*r*px);tile.height=Math.ceil((model.high+2*r)*px)
     paint(tile.getContext('2d'),model,angle,0,0,-model.low,px,r*px,(model.high+r-model.low*sp)*px)
     if(stamps.size>220)for(let [n,v] of stamps){if(!v.terrain){stamps.delete(n);break}}
     stamps.set(key,{tile,r,px})
    }
    let {tile,r,px}=stamps.get(key),size=z*b.scale
    c.drawImage(tile,x-r*size,y-(model.high+r)*size,tile.width*size/px,tile.height*size/px)
   }
  }
  c.globalAlpha=1
 }
 function forget(key){
  let model=models.get(key)
  if(model?.buffer&&gl&&!soft){gl.deleteBuffer(model.buffer);gl.deleteVertexArray(model.vao)}
  models.delete(key);stamps.delete(key)
 }
 return {get reduced(){return soft||quality<.8},forget,enter,exit,render,stage,project,pointer,build,models,cp,cy,sy,sp}
})()

