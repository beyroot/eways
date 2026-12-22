import {supplyVolumes} from "/assets/supply-p3.js?v=2";
import {groundVolumes} from '/assets/pickup-marker.js?v=2';
import {openPickup} from "/assets/pickup-510.js?v=2";
const pickup=document.querySelector("[data-pickup]");
pickup.onclick=()=>openPickup(false,pickup);
import{officeVolumes}from"/assets/sales-floor510.js?v=5";
'use strict';
const $=id=>document.getElementById(id),svg=$('building'),NS='http://www.w3.org/2000/svg';
const team=[
 {n:1,id:'−۱',main:'#f8984b',edge:'#ffbd8b',top:'#5a3d32',rack:'#c56e3d',low:'#6f3d2e',tag:'#ffad72',bg:'#4d2a21'},
 {n:2,id:'−۲',main:'#5aaff5',edge:'#9edaff',top:'#263f5b',rack:'#3d7bb1',low:'#25466b',tag:'#90d0ff',bg:'#182d48'},
 {n:3,id:'−۳',main:'#55dfaa',edge:'#a5fdd5',top:'#244a42',rack:'#398f72',low:'#244e48',tag:'#95f7cb',bg:'#153b32'}
];
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const base={yaw:-.56,el:.34,scale:12.5,gap:8,aim:3,focus:0},state={...base},goal={...base};let raf=0,selection=0,hover=0,angle=0,spread=true;
const cams=[-.56,.52,2.55,3.63],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function node(tag,attrs={},text=''){const n=document.createElementNS(NS,tag);for(const k in attrs)n.setAttribute(k,attrs[k]);if(text)n.textContent=text;return n;}
function pr([x,y,z]){const c=Math.cos(state.yaw),s=Math.sin(state.yaw),k=state.scale;return [480+(c*x+s*y)*k,319+((-s*x+c*y)*state.el-(z-state.aim))*k];}
function line(g,a,b,stroke,w=1,dash=''){const [x1,y1]=pr(a),[x2,y2]=pr(b);g.append(node('line',{x1,y1,x2,y2,stroke,'stroke-width':w,'stroke-dasharray':dash}));}
function shape(g,pts,fill,stroke='none',w=1,cl=''){g.append(node('polygon',{points:pts.map(p=>pr(p).map(v=>v.toFixed(1)).join(',')).join(' '),fill,stroke,'stroke-width':w,'stroke-linejoin':'round',class:cl}));}
function flat(g,x,y,z,w,d,c,s='none',cl=''){shape(g,[[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]],c,s,1,cl);}
function box(g,x,y,z,w,d,h,colors,cl=''){
 const xx=Math.sin(state.yaw)>0?x:x+w, yy=Math.cos(state.yaw)>0?y+d:y;
 shape(g,[[x,yy,z],[x+w,yy,z],[x+w,yy,z+h],[x,yy,z+h]],colors[1],colors[3],.65,cl);
 shape(g,[[xx,y,z],[xx,y+d,z],[xx,y+d,z+h],[xx,y,z+h]],colors[2],colors[3],.65,cl);
 flat(g,x,y,z+h,w,d,colors[0],colors[3],cl);
}
function label(g,a,f){const [x,y]=pr(a);g.append(node('rect',{x:x-32,y:y-12,width:64,height:25,rx:7,fill:f.main,stroke:f.edge,class:'rim'}));g.append(node('text',{x,y:y+1,'text-anchor':'middle','dominant-baseline':'central','font-family':'Vazirmatn Variable, Tahoma, sans-serif','font-size':16,'font-weight':700,direction:'ltr','unicode-bidi':'isolate',fill:'#122332','pointer-events':'none'},f.id));}
function draw(){
 const fragment=document.createDocumentFragment(),grid=node('g',{opacity:Math.max(.13,1-state.focus)});
 const low=-state.gap-1.75;
 for(let x=-27;x<=27;x+=3)line(grid,[x,-19,low],[x,19,low],'#30475c');
 for(let y=-18;y<=18;y+=3)line(grid,[-27,y,low],[27,y,low],'#30475c');
 fragment.append(grid);
 const cols=[[-18.7,-8.6],[18.7,-8.6],[-18.7,8.6],[18.7,8.6]];
 const beams=node('g',{opacity:.72*(1-state.focus)});
 for(const [x,y] of cols)line(beams,[x,y,-state.gap],[x,y,state.gap+.25],'#b2ccdf',1.6,'5 5');
 fragment.append(beams);
 const prior=document.activeElement?.getAttribute('data-floor');
 for(const f of [...team].reverse()){
  const z=(2-f.n)*state.gap,hot=hover===f.n||selection===f.n;
  const g=node('g',{role:'button',tabindex:0,class:'b-level','data-floor':f.n,'aria-label':'ورود به طبقهٔ '+f.id,opacity:selection&&selection!==f.n?1-state.focus*.86:1});
  box(g,-18.7,-8.6,z-.62,37.4,17.2,.62,[f.top,f.low,f.low,hot?f.edge:f.main],'rim');
  const sign=Math.cos(state.yaw)>0?1:-1,front=sign*8.59;
  line(g,[-18.7,front,z-.27],[18.7,front,z-.27],f.main,2.5);
  for(let i=-16;i<=16;i+=3)line(g,[i,-7.8,z+.012],[i,7.8,z+.012],f.main,.23);
  for(let j=-6;j<=6;j+=3)line(g,[-18,j,z+.013],[18,j,z+.013],f.main,.25);
  const r=[];
  for(const yy of [-5.7,-3.1,2.5,5.1])for(let i=0;i<8;i++)r.push([-15.3+i*4.17,yy]);
  r.sort((a,b)=>(-Math.sin(state.yaw)*a[0]+Math.cos(state.yaw)*a[1])-(-Math.sin(state.yaw)*b[0]+Math.cos(state.yaw)*b[1]));
  for(const [x,y] of r){box(g,x,y,z+.015,3.18,1.4,.94,[f.rack,f.low,f.top,f.edge]);const rr=y+(sign===1?1.4:0);line(g,[x+.10,rr,z+.35],[x+3.05,rr,z+.35],f.main,.8);}
  flat(g,-18,-1.18,z+.02,6.0,2.36,f.low,f.main);
  line(g,[-11.9,0,z+.04],[17,0,z+.04],f.main,1,'5 7');
  for(const [x,y] of cols)box(g,x-.16,y-.16,z+.01,.32,.32,.62,[f.tag,f.low,f.top,f.main]);
  label(g,[0,front+sign*.7,z-.39],f);
  g.onclick=()=>openFloor(f.n);
  g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openFloor(f.n);}};
  fragment.append(g);
 }

 const ground=node('g',{role:'button',tabindex:'0',class:'b-level','data-floor':'pickup','aria-label':'همکف، باجهٔ تحویل حضوری',opacity:1-state.focus*.88});
 groundVolumes(4.35,(x,y,z,w,h,d,c)=>{
   const X=37.4/27,Z=17.2/14,H=(state.gap*1.05-1.10)/(4.35*1.02-.12-.72);
   box(ground,(x-w/2)*X,(z-d/2)*Z,state.gap+1.10+(y-h/2-.72)*H,w*X,d*Z,h*H,[c,c,c,'none']);
 });
 label(ground,[18.45,8.55,state.gap*1.46],{main:'#ffba71',edge:'#fff1d1',id:'۰'});
 ground.onclick=()=>openPickup(false,ground);
 ground.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();ground.onclick()}};
 fragment.append(ground);
 const office=node('g',{role:'button',tabindex:'0',class:'b-level','data-floor':'office','aria-label':'طبقهٔ اول، فروش'});
 const level=state.gap*2.05;
 officeVolumes((x,y,z,w,h,d,c,_id,kind,angle,triangle)=>{
  const pts=(triangle?[[-w/2,0],[w/2,-d/2],[w/2,d/2]]:[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]]).map(([u,v])=>[(x+u*Math.cos(angle)-v*Math.sin(angle))*(37.4/27),(z+u*Math.sin(angle)+v*Math.cos(angle))*(17.2/14),level+y+h/2]);
  shape(office,pts,c,kind==='glass-rail'?'#567280':'#667a85',.4);
 });
 label(office,[0,9.2,level],{id:'+۱',main:'#efba7d',edge:'#ffdfbb'});
 office.onclick=()=>location.assign('/?warehouse=510&zone=sales-p1');
 office.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();location.assign('/?warehouse=510&zone=sales-p1');}};
 fragment.append(office);
 const supply=node('g',{role:'button',tabindex:0,class:'b-level','data-floor':'supply','aria-label':'طبقهٔ سوم، واحد خرید و هم‌طبقه‌ها'});
 const tier=state.gap*4.05;
 supplyVolumes(({x,y,z,w,h,d,color})=>{
   const X=37.4/27,Z=17.2/14;
   box(supply,(x-w/2)*X,(z-d/2)*Z,tier+y-h/2,w*X,d*Z,h,[color,color,color,'none']);
 },false);
 label(supply,[0,9.2,tier],{id:'+۳',main:'#6cd0c3',edge:'#ccf8ec'});
 supply.onclick=()=>location.assign('/?warehouse=510&zone=supply-p3');
 supply.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();supply.onclick()}};
 fragment.append(supply);
 svg.replaceChildren(fragment);
 if(prior)svg.querySelector('[data-floor="'+prior+'"]')?.focus({preventScroll:true});
}
function update(){if(reduce.matches){Object.assign(state,goal);draw();return;}if(!raf)raf=requestAnimationFrame(tick);}
function tick(){raf=0;let more=false;for(const k in goal){const d=goal[k]-state[k];if(Math.abs(d)>.004){state[k]+=d*.135;more=true;}else state[k]=goal[k];}draw();if(more)raf=requestAnimationFrame(tick);}
function openFloor(n){
 if(selection)return;
 selection=n;const f=team.find(x=>x.n===n);$('b-hint').textContent='در حال ورود به طبقهٔ '+f.id;
 document.querySelector('[data-enter="'+n+'"]').classList.add('is-active');
 sessionStorage.setItem('eways-floor-entry',String(n));
 if(reduce.matches){location.assign('aisle.html?mode=accessible&floor='+n);return;}
 goal.aim=(2-n)*goal.gap;goal.scale=Math.max(20,goal.scale*1.32);goal.el=.26;goal.focus=1;
 $('b-veil').style.setProperty('--jump',f.bg);$('b-veil').classList.add('show');
 update();setTimeout(()=>location.assign('aisle.html?mode=accessible&floor='+n),480);
}
for(const a of document.querySelectorAll('[data-enter]'))a.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();openFloor(Number(a.dataset.enter));};
$('b-rot').onclick=()=>{if(selection)return;angle=(angle+1)%cams.length;let v=cams[angle];while(v-state.yaw>Math.PI)v-=2*Math.PI;while(v-state.yaw< -Math.PI)v+=2*Math.PI;goal.yaw=v;update();};
function zoom(f){if(selection)return;goal.scale=clamp(goal.scale*f,7.4,27);update();}
$('b-in').onclick=()=>zoom(1.16);$('b-out').onclick=()=>zoom(1/1.16);
$('b-reset').onclick=()=>{if(selection)return;Object.assign(goal,base);angle=0;spread=true;$('b-gap').setAttribute('aria-pressed','true');update();};
$('b-gap').onclick=()=>{if(selection)return;spread=!spread;goal.gap=spread?9.45:6.55;$('b-gap').setAttribute('aria-pressed',String(spread));update();};
const active=new Map();let drag=false,initial=null,lastPinch=0,guard=0;
const dist=()=>{const [a,b]=[...active.values()];return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0;};
svg.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(clamp(-e.deltaY,-170,170)*.0021));},{passive:false});
svg.addEventListener('pointerdown',e=>{if(selection||(e.pointerType==='mouse'&&e.button!==0))return;
active.set(e.pointerId,{x:e.clientX,y:e.clientY});if(active.size===1){initial={x:e.clientX,y:e.clientY};drag=false;}
if(active.size===2){lastPinch=dist();drag=true;for(const id of active.keys())svg.setPointerCapture(id);}
});
svg.addEventListener('pointermove',e=>{const old=active.get(e.pointerId);if(!old){if(!selection&&e.pointerType==='mouse'){const v=Number(e.target.closest('[data-floor]')?.dataset.floor||0);if(v!==hover){hover=v;for(const n of document.querySelectorAll('[data-enter]'))n.classList.toggle('is-active',Number(n.dataset.enter)===v);}}return;}
 active.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(active.size>=2){const d=dist();if(lastPinch&&d)zoom(d/lastPinch);lastPinch=d;return;}
 if(!initial)return;if(!drag&&Math.hypot(e.clientX-initial.x,e.clientY-initial.y)>5){drag=true;svg.setPointerCapture(e.pointerId);}
 if(drag){goal.yaw+=(e.clientX-old.x)*.009;goal.el=clamp(goal.el+(e.clientY-old.y)*.0016,.20,.58);update();}
});
function stop(e){if(!active.has(e.pointerId))return;if(drag)guard=performance.now()+250;active.delete(e.pointerId);lastPinch=0;initial=[...active.values()][0];if(!active.size)drag=false;}
window.addEventListener('pointerup',stop);svg.addEventListener('pointercancel',stop);
svg.addEventListener('click',e=>{if(performance.now()<guard){e.preventDefault();e.stopImmediatePropagation();}},true);
svg.addEventListener('pointerleave',()=>{hover=0;if(!selection)document.querySelectorAll('[data-enter]').forEach(n=>n.classList.remove('is-active'));});
window.addEventListener('pageshow',e=>{if(e.persisted){selection=0;hover=0;Object.assign(goal,base);Object.assign(state,base);$('b-veil').classList.remove('show');$('b-hint').textContent='چرخش: بکش · زوم: اسکرول یا دو انگشت · ورود: روی طبقه بزن';document.querySelectorAll('[data-enter]').forEach(n=>n.classList.remove('is-active'));draw();}});
draw();
