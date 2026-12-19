'use strict';
(() => {
const $=x=>document.getElementById(x), c=$('scanCanvas'), preview=$('scanImage'), info=$('scanInfo');
const tools=Array.from($('scanTools').querySelectorAll('button'));
const say=s=>info.textContent=s;
let gl,program, mode='color', yaw=1.13, pitch=.46, zoom=1;
let frame=0, job=0, initial=true, pinch=0;
const gpu=new Map(), pointers=new Map();
const uniform=(n,...a)=>gl.uniform1f(gl.getUniformLocation(program,n),...a);
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
function shader(t,src){const sh=gl.createShader(t);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh;}
function setup(){
 gl=c.getContext('webgl',{alpha:false,antialias:true,depth:true,powerPreference:'low-power'});
 if(!gl)throw Error('no WebGL');
 program=gl.createProgram();
 gl.attachShader(program,shader(gl.VERTEX_SHADER,`
 attribute vec3 p;attribute vec3 tint; varying vec3 col;uniform float ya,pi,sx,sy,pt,isMesh;
 void main(){
 float a=cos(ya),b=sin(ya),q=cos(pi),s=sin(pi);
 vec3 v=p*8.0115; float u=a*v.x-b*v.z,z=b*v.x+a*v.z;
 float y=q*v.y-s*z,dep=s*v.y+q*z;
 gl_Position=vec4(u*sx,y*sy,-dep/28.0,1.0);gl_PointSize=pt;
 col=mix(tint,vec3(.57,.76,.95)*tint.r,isMesh);
 }`));
 gl.attachShader(program,shader(gl.FRAGMENT_SHADER,`precision mediump float;varying vec3 col;
 void main(){gl_FragColor=vec4(col,1.0);}`));
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(.035,.09,.16,1);
}
function render(){
 frame=0; const g=gpu.get(mode); if(!gl||!g||c.hidden)return;
 const ratio=Math.min(devicePixelRatio||1,1.8), w=Math.max(1,Math.round(c.clientWidth*ratio)),h=Math.max(1,Math.round(c.clientHeight*ratio));
 if(c.width!==w)c.width=w;if(c.height!==h)c.height=h;gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const fit=Math.min(w/15.5,h/11.8)*zoom;
 uniform('ya',yaw);uniform('pi',pitch);uniform('sx',2*fit/w);uniform('sy',2*fit/h);
 uniform('pt',clamp(1.65*ratio*Math.sqrt(zoom),1.5,5));uniform('isMesh',mode==='mesh'?1:0);
 gl.bindBuffer(gl.ARRAY_BUFFER,g.vbo);
 const p=gl.getAttribLocation(program,'p'), t=gl.getAttribLocation(program,'tint');
 gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,3,gl.SHORT,true,g.stride,0);
 gl.enableVertexAttribArray(t);gl.vertexAttribPointer(t,g.mesh?1:3,gl.UNSIGNED_BYTE,true,g.stride,6);
 gl.drawArrays(g.mesh?gl.TRIANGLES:gl.POINTS,0,g.count);
 c.dataset.ready=mode;
}
function paint(){if(!frame)frame=requestAnimationFrame(render);}
async function load(next){
 const id=++job;const mesh=next==='mesh';
 $('scanColor').setAttribute('aria-pressed',String(!mesh));$('scanMesh').setAttribute('aria-pressed',String(mesh));
 try{
  if(!gpu.has(next)){
   say('در حال بارگذاری '+(mesh?'مدل سطحی':'ابرنقاط رنگی')+'…');
   const res=await fetch('scan/'+(mesh?'mesh.bin':'points.bin'));if(!res.ok)throw Error(res.status);
   const b=await res.arrayBuffer(), stride=mesh?8:10;
   if(b.byteLength!==(mesh?4519224:2000010))throw Error('invalid file size');
   if(!gpu.has(next)){const vbo=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vbo);gl.bufferData(gl.ARRAY_BUFFER,b,gl.STATIC_DRAW);gpu.set(next,{vbo,stride,count:b.byteLength/stride,mesh});}
  }
  if(id!==job)return;
  mode=next;c.hidden=false;preview.hidden=true;initial=false;
  say(mesh?'مدل سطحی STL · ۱۸۸٬۳۰۱ مثلث':'ابرنقاط رنگی · ۲۰۰٬۰۰۱ نقطه');paint();
 }catch(e){
  if(id!==job)return;
  $('scanColor').setAttribute('aria-pressed',String(mode==='color'));$('scanMesh').setAttribute('aria-pressed',String(mode==='mesh'));
  say(initial?'مدل تعاملی بار نشد؛ پیش‌نمایش ثابت نمایش داده می‌شود.':'این نما بار نشد؛ نمای قبلی همچنان فعال است.');
 }
}
try{setup();}catch(e){say('نمای ثابت اسکن؛ نمایش تعاملی در این مرورگر در دسترس نیست.');for(const b of tools)b.disabled=true;return;}
$('scanColor').onclick=()=>load('color');$('scanMesh').onclick=()=>load('mesh');
$('scanReset').onclick=()=>{yaw=1.13;pitch=.46;zoom=1;paint();};
$('scanTop').onclick=()=>{yaw=Math.PI/2;pitch=Math.PI/2;zoom=1;paint();};
function resize(f){zoom=clamp(zoom*f,.48,7);paint();}
$('scanPlus').onclick=()=>resize(1.25);$('scanMinus').onclick=()=>resize(.8);
function dist(){const a=[...pointers.values()];return a.length===2?Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]):0;}
c.onpointerdown=e=>{if(pointers.size>=2)return;c.setPointerCapture(e.pointerId);pointers.set(e.pointerId,[e.clientX,e.clientY]);pinch=dist();};
c.onpointermove=e=>{const p=pointers.get(e.pointerId);if(!p)return;pointers.set(e.pointerId,[e.clientX,e.clientY]);if(pointers.size===2){let d=dist();if(pinch>0&&d>0)resize(d/pinch);pinch=d;}else{yaw+=(e.clientX-p[0])*.009;pitch=clamp(pitch+(e.clientY-p[1])*.009,-1.49,Math.PI/2);paint();}};
c.onpointerup=c.onpointercancel=c.onlostpointercapture=e=>{pointers.delete(e.pointerId);pinch=dist();};
c.addEventListener('wheel',e=>{e.preventDefault();resize(Math.exp(clamp(-e.deltaY*.001,-.5,.5)));},{passive:false});
c.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-'].includes(e.key))return;e.preventDefault();if(e.key==='+')resize(1.25);else if(e.key==='-')resize(.8);else if(e.key==='ArrowLeft')yaw-=.16;else if(e.key==='ArrowRight')yaw+=.16;else pitch=clamp(pitch+(e.key==='ArrowUp'?.13:-.13),-1.49,Math.PI/2);paint();};
c.addEventListener('webglcontextlost',e=>{e.preventDefault();c.hidden=true;preview.hidden=false;say('نمای سه‌بعدی متوقف شد؛ برای بارگذاری دوباره صفحه را تازه کن.');for(const b of tools)b.disabled=true;});
new ResizeObserver(paint).observe(c);
load('color');
})();
