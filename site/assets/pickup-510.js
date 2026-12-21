// Street elevations in drawing units. No floor elevations or interior connections are inferred.
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join("");
const rect=(x,y,w,h,color,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`;
const defs=`<defs>
 <linearGradient id="stone" x2=".24" y2="1"><stop stop-color="#efe3c9"/><stop offset="1" stop-color="#bca78f"/></linearGradient>
 <linearGradient id="slate" x2=".12" y2="1"><stop stop-color="#8a7264"/><stop offset="1" stop-color="#544b48"/></linearGradient>
 <linearGradient id="pane" x2=".35" y2="1"><stop stop-color="#466676"/><stop offset=".66" stop-color="#8cb1b6"/><stop offset="1" stop-color="#6d8c90"/></linearGradient>
 <linearGradient id="darkglass" x2=".3" y2="1"><stop stop-color="#182d3b"/><stop offset="1" stop-color="#425b66"/></linearGradient>
 <linearGradient id="wrap" x2=".48" y2="1"><stop stop-color="#b5e3ff"/><stop offset="1" stop-color="#5884c1"/></linearGradient>
 <linearGradient id="roll" x2="0" y2="1"><stop stop-color="#898888"/><stop offset=".32" stop-color="#f5f0e3"/><stop offset="1" stop-color="#9a9f9d"/></linearGradient>
 <linearGradient id="bag"><stop stop-color="#9eaebe"/><stop offset=".22" stop-color="#edf4fb"/><stop offset=".7" stop-color="#cddce7"/><stop offset="1" stop-color="#8eacbd"/></linearGradient>
 <pattern id="masonry" width="64" height="15" patternUnits="userSpaceOnUse"><path d="M0 0H64M0 0V15" stroke="#746858" opacity=".56" stroke-width="1.3"/><path d="M0 1H64" stroke="white" opacity=".24" stroke-width=".7"/></pattern>
 <pattern id="blinds" width="5" height="4" patternUnits="userSpaceOnUse"><path d="M0 0H5" stroke="#f3e7c9" stroke-width="2"/></pattern>
 <pattern id="flute" width="5" height="6" patternUnits="userSpaceOnUse"><path d="M0 0V6" stroke="#332e29" stroke-width="1.65"/></pattern>
 <pattern id="gridStone" width="60" height="25" patternUnits="userSpaceOnUse"><path d="M0 0H60M0 0V25" fill="none" stroke="#8c999d" stroke-width="1.5"/></pattern>
 <g id="unit"><rect width="32" height="20" rx="1" fill="#b8b3a6"/><circle cx="11" cy="10" r="8" fill="#374450"/><circle cx="11" cy="10" r="3" fill="#7c8584"/> ${repeat(5,i=>rect(22,4+i*2.6,7,.9,'#767573'))}</g>
 <g id="carton"><path fill="#c3622d" d="M0 3L11 7V20L0 16Z"/><path fill="#ec904a" d="M11 7L24 3V16L11 20Z"/><path fill="#ffc176" d="M0 3L12 0L24 3L11 7Z"/><path d="M6 2L17 5V10" stroke="#ffe0a4" stroke-width="2.1" fill="none"/><path d="M2 10L8 12V16L2 14Z" fill="#ffece1"/></g>
 <g id="polybag"><path d="M-8 0C-8-8 8-8 8 0L12 10Q16 13 15 28L13 35L-12 35Q-16 33-15 22L-13 11Z M-4 2Q0-6 4 2L6 8H-6Z" fill="url(#bag)" fill-rule="evenodd"/><path d="M-9 9L-11 30M7 8L12 26" stroke="#fff" stroke-opacity=".7" fill="none"/><rect x="-6" y="16" width="11" height="8" rx="1" fill="white"/><path d="M-4 19H3M-4 21H0" stroke="#788d99"/></g>
</defs>`;

function windowBay(x,y,w,n,blinds){
 return rect(x-3,y-6,w+6,52,'#675b50')+rect(x,y,w,45,'url(#pane)')+
  (blinds?rect(x,y,w,45,'url(#blinds)'):'')+
  `<path fill="#fbffff" opacity=".13" d="M${x+5} ${y+45}l35-45h40l-35 45Z"/>`+
  repeat(n+1,i=>rect(x+i*w/n-1.4,y,2.8,45,'#e3e2d4'))+
  rect(x-2,y,w+4,4,'#18253455')+rect(x-3,y+45,w+6,3,'#f5e7cc');
}
function wall(){
 return rect(0,0,600,650,'url(#stone)')+rect(0,0,600,650,'url(#masonry)')+
 repeat(4,j=>[[42,157,4],[248,148,4],[448,107,3]].map(([x,w,n],i)=>windowBay(x,44+j*108,w,n,[3,7,9,10].includes(3*j+i))).join(''))+
 repeat(2,i=>rect(218+i*202,0,4,449,'#52483d42'))+
 `<path d="M399 1V279Q399 307 371 307H248V411Q248 424 265 424H529V449M433 449V312Q433 304 443 304H548V438" stroke="#5b534a" stroke-width="2.6" fill="none"/>`+
 rect(0,443,600,207,'#544e48')+rect(0,450,435,200,'#837d74')+
 repeat(2,i=>rect(22+201*i,507,184,143,'#b0aba4')+`<g transform="translate(${206+201*i} 507) rotate(90)">${rect(0,0,143,184,'url(#flute)')}</g>`)+
 rect(444,498,151,152,'#a59583')+rect(462,511,112,139,'url(#darkglass)')+
 repeat(3,i=>rect(459+i*57,511,5,139,'#ede9df'))+repeat(9,i=>rect(465+i*13,515,1.8,132,'#e7e3d8'))+
 repeat(3,i=>rect(462,516+i*56,112,3,'#e7e3d8'))+
 repeat(4,i=>`<path d="M${464+i*27} 534l13.5 15l13.5-15M${464+i*27} 579l13.5 15l13.5-15" stroke="#e7e3d8" stroke-width="2" fill="none"/>`)+
 rect(461,615,114,27,'#d9d6cb')+rect(514,513,5,137,'#e7e3d8')+
 rect(600,251,172,399,'url(#slate)')+windowBay(607,306,151,7,false)+
 rect(600,412,172,238,'#242831')+rect(609,419,153,89,'#38414a')+
 rect(610,425,150,79,'url(#flute)')+rect(602,505,168,145,'#96968e');
}
const signs=rect(-2,448,438,55,'#d3d3ca')+rect(-2,486,438,5,'#cb5c26')+
 rect(110,455,212,43,'#d3d3ca')+`<text x="216" y="484" font-size="26" fill="#b54f23" font-weight="800" text-anchor="middle">بانک مسکن</text>`+
 rect(438,448,160,55,'#bdb4a4')+rect(438,448,160,55,'url(#flute)')+rect(484,454,70,40,'#123359',1.2)+
 `<text x="519" y="470" fill="#fff" font-size="9.4" text-anchor="middle" font-weight="700">ساختمان ۵۱۰</text>
 <path d="M491 475h56" stroke="#90c4ec" stroke-width=".6"/>
 <text x="519" y="488" fill="#fff" font-size="10" text-anchor="middle" direction="ltr">510</text>`;
const poster=rect(607,518,105,92,'url(#wrap)')+
 `<path d="M608 603C651 592 701 598 676 558" fill="none" stroke="#5271ae" stroke-width="13"/>
 <path d="M608 603C651 592 701 598 676 558" fill="none" stroke="white" stroke-width="1.3" stroke-dasharray="6 4"/>
 <rect x="619" y="521" width="21" height="21" rx="8" fill="#ec641c"/>
 <text x="629.5" y="538" font-family="Georgia,serif" font-size="22" font-style="italic" font-weight="bold" text-anchor="middle" fill="#fff">e</text>
 <ellipse cx="682" cy="576" rx="27" ry="4.5" fill="#304682" opacity=".4"/>
 <path d="M662 544L695 541L702 559L707 562V573H657Z" fill="#dae9f6"/>
 <path d="M694 544L700 558H691L690 544Z" fill="#283d58"/>
 <path d="M661 545H688V573H657Z" fill="#304665"/>
 <circle cx="698" cy="573" r="4" fill="#1d314c"/>
 <use href="#carton" transform="translate(660 553) scale(.68)"/>
 <use href="#carton" transform="translate(671 557) scale(.68)"/>
 <use href="#carton" transform="translate(620 550) scale(1.45)"/>
 <use href="#carton" transform="translate(611 571) scale(.94)"/>
 <path d="M675 584Q661 571 675 568Q689 571 675 584" fill="#245bac"/><circle cx="675" cy="574" r="3" fill="white"/>`+
 rect(607,610,105,40,'#506574')+rect(716,518,45,132,'url(#darkglass)')+
 `<path d="M717 563L760 532V551L717 582Z" fill="#ffffff17"/>`+
 rect(716,599,45,9,'#91a1a6')+rect(716,642,45,8,'#c6c7c1')+rect(719,580,2.4,16,'#d8d6cb',1)+
 repeat(3,i=>rect([603,711,761][i],514,5,136,'#e8e3d8'))+rect(603,514,163,4,'#d4d4cd');
const parcels=rect(607,518,105,132,'url(#darkglass)')+
 repeat(2,j=>rect(610,531+40*j,98,2,'#a2b1b9')+repeat(4,i=>`<use href="#polybag" transform="translate(${623+i*23} ${535+40*j}) scale(${[.69,.8,.63,.74][(i+j)%4]})"/>`))+
 rect(610,606,98,3,'#b1c0cc')+
 `<use href="#carton" transform="translate(616 612) scale(1.55)"/><use href="#carton" transform="translate(661 619) scale(1.2)"/><use href="#carton" transform="translate(664 606) scale(.8)"/>`;

function street(){
 const faces=[];
 const plane=(x,y,z,axis,paint)=>faces.push(`<g data-axis="${axis}" data-pos="${x} ${y} ${z}">${paint}</g>`);
 // The axes of the side and roof faces are expressed in the same local coordinates as the facade.
 const slab=(x,y,w,h,d,front,side,top)=>{
  plane(x,y,0,'top',rect(0,0,w,d,top));
  plane(x,y,0,'left',rect(0,0,d,h,side));
  plane(x+w,y,0,'right',rect(0,0,d,h,side));
  plane(x,y,d,'front',front);
 };
 plane(-95,658,-145,'top',rect(0,0,963,248,'#71828c')+rect(0,0,963,248,'url(#gridStone)')+rect(0,245,963,4,'#bbc5c7'));
 plane(-95,658,103,'front',rect(0,0,963,8,'#405164'));
 for(const [x,y,w] of [[0,0,600],[600,251,172]]){
  const h=650-y;
  plane(x,y,-146,'top',rect(0,0,w,146,'#d5ccbb')+rect(5,6,w-10,135,'#a39a89'));
  const side=rect(0,0,146,h,x?'#625850':'#9e9584')+rect(0,0,146,h,'url(#masonry)');
  if(!x)plane(x,y,-146,'left',side+repeat(4,i=>windowBay(17,44+i*108,108,6,false)));
  plane(x+w,y,-146,'right',x?side:rect(0,0,146,251,'#968971')+rect(0,0,146,251,'url(#masonry)'));
 }
 plane(0,0,0,'front',wall()+poster+rect(0,498,600,28,'#1d1e2955')+rect(600,410,172,51,'#0c12196e'));
 plane(0,0,1,'front','<g id="pk-bags" visibility="hidden">'+parcels+'</g>');
 slab(0,650,772,8,13,rect(0,0,772,8,'#797675'),'#726b61','#c6bca6');
 slab(0,-4,600,6,5,rect(0,0,600,6,'#d4c7ae'),'#a09382','#eee1ce');
 slab(0,448,598,55,13,`<g transform="translate(0 -448)">${signs}</g>`,'#807764','#d3c7af');
 for(const [x,y] of [[50,311],[257,312],[300,312],[463,312],[340,201],[328,420],[466,420],[513,420],[630,443]]){
  plane(x+3,y+5,1,'front',rect(0,0,36,20,'#31241650'));
  slab(x,y,32,20,10,'<use href="#unit"/>','#968e82','#e0d9ca');
 }
 slab(600,375,172,36,12,rect(0,0,172,36,'url(#slate)')+rect(0,32,172,4,'#413b39'),'#403834','#8f8276');
 plane(600,354,11,'front',repeat(25,i=>rect(1+7*i,0,1.5,22,'#c6bfaa'))+repeat(2,i=>rect(0,i*20,172,2,'#d8d3c5')));
 plane(600,413,5,'front',repeat(3,i=>rect(4,i*7,164,1.1,'#6e7373'))+repeat(14,i=>rect(5+i*12,0,1,18,'#515a62')));
 slab(605,480,160,34,6,rect(0,0,160,34,'#ccc6b7')+repeat(8,i=>rect(0,i*4,160,1,'#807e76')),'#77756b','#e3ddd1');
 slab(604,480,163,16,12,rect(0,0,163,16,'url(#roll)',2)+rect(0,13,163,2,'#515051'),'#77756b','#e3ddd1');
 slab(598,574,13,76,14,rect(0,0,13,76,'#cb661c')+rect(0,0,13,3,'#ffb348'),'#964522','#f6ad41');
 return defs+faces.join('');
}

function createViewer(){
 const modal=document.createElement('dialog');
 modal.id='pickup510';
 modal.dir='rtl';
 modal.setAttribute('aria-labelledby','pk-heading');
 modal.innerHTML=`<header class="pk-head"><div><p>ساختمان ۵۱۰ · همکف</p><h2 id="pk-heading">باجهٔ تحویل حضوری</h2></div>
  <button type="button" data-close autofocus>بازگشت به ساختمان</button></header>
 <div class="pk-scene">
   <svg dir="ltr" role="img" aria-label="از خیابان، بانک مسکن در سمت چپ، ورودی مشبک ۵۱۰ در میانه و باجه با ویترین آبی و در شیشه‌ای در سمت راست" xmlns="http://www.w3.org/2000/svg">${street()}</svg>
   <button class="pk-pin" type="button" aria-label="تمرکز روی باجهٔ تحویل حضوری">باجهٔ تحویل</button>
   <div class="pk-turn" role="group" aria-label="زاویهٔ دید">
     <button type="button" aria-label="نمای سمت راست" data-turn="1">↷</button>
     <button type="button" aria-label="نمای روبه‌رو" data-turn="0">⊙</button>
     <button type="button" aria-label="نمای سمت چپ" data-turn="-1">↶</button>
   </div>
 </div>
 <div class="pk-text">
  <div class="pk-switch" role="group" aria-label="نمای باجه"><button type="button" data-view="0">نمای خیابان</button><button type="button" data-view="1">نمای نزدیک</button><button type="button" data-view="2">بسته‌ها</button></div>
  <div role="status" class="pk-copy"><strong></strong><p></p></div>
  <small>بازسازی شماتیک از روی نمای بیرونی · مقیاس برآوردی است.</small>
 </div>
 <nav class="pk-links" aria-label="مسیرهای تحویل"><a href="/pickup/">پلان و مسیر تحویل</a><a href="/network/?node=pickup">شبکهٔ فرایندها</a><a href="/pickup/?via=ferfere">مسیر فرفره</a></nav>`;
 document.body.append(modal);
 const find=s=>modal.querySelector(s), scene=find('.pk-scene'), svg=find('svg'),pin=find('.pk-pin');
 const faces=[...svg.querySelectorAll('[data-axis]')].map(el=>({el,axis:el.dataset.axis,p:el.dataset.pos.split(' ').map(Number)}));
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=x=>Math.max(-.55,Math.min(.55,x));
 let state=[0,-.29],target=[0,-.29],frame=0,last=0,view=0,drag,invoker;
 function paint(){
  const w=scene.clientWidth,h=scene.clientHeight;
  if(!w||!h)return;
  const [progress,angle]=state;
  const cx=389+progress*222,cy=327+progress*201;
  const s=Math.sin(angle),c=Math.cos(angle),tilt=.158-.087*progress,ct=Math.cos(tilt),st=Math.sin(tilt);
  const scale=Math.min(w/(952-progress*564),h/(826-progress*474));
  const project=(x,y,z)=>[w/2+((x-cx)*c+s*z)*scale,h/2+((y-cy)*ct+st*((x-cx)*-s+c*z))*scale];
  for(const {el,axis,p} of faces){
   const show=axis==='left'?s>0:axis==='right'?s<0:true;
   el.style.display=show?'':'none';
   if(!show)continue;
   const a=[c,-st*s],b=[0,ct],depth=[s,st*c];
   const mat=axis==='top'?[...a,...depth]:axis==='front'?[...a,...b]:[...depth,...b];
   el.setAttribute('transform','matrix('+[...mat.map(v=>v*scale),...project(...p)].join(' ')+')');
  }
  const [x,y]=project(683,514,10);
  pin.style.left=Math.min(w-59,Math.max(59,x))+'px';
  pin.style.top=y+'px';
 }
 function animate(now){
  frame=0;
  if(!modal.open)return;
  const t=reduce.matches?1:1-Math.exp(-Math.min(64,now-last||16)/115);
  last=now;
  state=state.map((v,i)=>Math.abs(target[i]-v)<.001?target[i]:v+(target[i]-v)*t);
  paint();
  if(state.some((v,i)=>v!==target[i]))frame=requestAnimationFrame(animate);
 }
 function move(){
  if(reduce.matches){state=[...target];paint();return}
  if(!frame){last=performance.now();frame=requestAnimationFrame(animate)}
 }
 const copy=[
  ['از خیابان، سمت راستِ در ۵۱۰','درِ مشبک با تابلوی آبی بین بانک مسکن و باجه است. برای دیدن ورودی باجه، نشان روی نما را انتخاب کنید.'],
  ['ورود از درِ شیشه‌ای کنار ویترین آبی','سفارش‌های آمادهٔ ایویز و فرفره که روش تحویل حضوری دارند، تا زمان تحویل اینجا نگهداری می‌شوند.'],
  ['چیدمان شماتیک بسته‌ها','بیشتر بسته‌ها در کیسه‌های پلاستیکی آویز و بقیه در کارتن‌های کوچک و بزرگ‌اند. جای بسته‌ها و تعدادشان صرفاً نمونه است.']
 ];
 function choose(n){
  view=n;target=[n?1:0,n?-.145:-.29];
  for(const b of modal.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',String(+b.dataset.view===n));
  find('.pk-copy strong').textContent=copy[n][0];find('.pk-copy p').textContent=copy[n][1];
  find('#pk-bags').setAttribute('visibility',n===2?'visible':'hidden');
  pin.hidden=n!==0;
  move();
 }
 for(const b of modal.querySelectorAll('[data-view]'))b.onclick=()=>choose(+b.dataset.view);
 for(const b of modal.querySelectorAll('[data-turn]'))b.onclick=()=>{
   const dir=+b.dataset.turn;target[1]=dir?clamp(target[1]+dir*.22):0;move();
 };
 pin.onclick=()=>{choose(1);find('[data-view="1"]').focus({preventScroll:true})};
 svg.onpointerdown=e=>{if(e.button!==0||drag)return;svg.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,yaw:state[1]}};
 svg.onpointermove=e=>{if(e.pointerId===drag?.id){target[1]=clamp(drag.yaw+(e.clientX-drag.x)*.005);move()}};
 svg.onlostpointercapture=()=>{drag=null};
 find('[data-close]').onclick=()=>modal.close();
 modal.onclose=()=>{
   cancelAnimationFrame(frame);frame=0;drag=null;
   if(new URL(location.href).searchParams.get('zone')==='pickup'){
     const url=new URL(location.href);url.searchParams.delete('zone');history.replaceState(history.state,'',url);
   }
   (invoker?.isConnected&&invoker!==document.body?invoker:document.querySelector('[data-pickup]'))?.focus({preventScroll:true});
 };
 new ResizeObserver(paint).observe(scene);
 return (near,opener)=>{
  if(modal.open)return;
  invoker=opener||document.activeElement;state=[0,-.29];
  modal.showModal();modal.scrollTop=0;paint();choose(near?1:0);
 };
}
let viewer;
export function openPickup(near=false,opener){(viewer??=createViewer())(near,opener)}
