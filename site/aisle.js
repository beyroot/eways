'use strict';
const $=x=>document.getElementById(x), svg=$('scene'), ns='http://www.w3.org/2000/svg';
const el=(tag,attrs={},txt='')=>{const n=document.createElementNS(ns,tag);for(const k in attrs)n.setAttribute(k,attrs[k]);if(txt)n.textContent=txt;return n;};
const html=(tag,txt='',cls='')=>{const n=document.createElement(tag);n.textContent=txt;if(cls)n.className=cls;return n;};
const DEMO_ROWS=[
 ['2.301A','گلس محافظ گوشی',25,'GLS-01'],
 ['2.308D','شارژر دیواری ۲۰ وات',10,'CHG-20'],
 ['2.309A','قاب شفاف گوشی',18,'CASE-01'],
 ['2.309B','کابل شارژ تایپ‌سی',24,'CBL-C1'],
 ['2.309B','مبدل USB به تایپ‌سی',8,'ADP-02'],
 ['2.317I','پایه رومیزی موبایل',12,'HLD-01'],
 ['2.322C','هاب چهار پورت USB',9,'HUB-04'],
 ['2.335F','هندزفری سیمی',14,'EAR-01'],
 ['2.345I','موس بی‌سیم',8,'MSE-02'],
 ['2.357A','ماوس‌پد پارچه‌ای',12,'PAD-01'],
 ['2.365A','پاوربانک ۱۰٬۰۰۰',6,'PWB-10'],
 ['2.365G','هدفون بی‌سیم',4,'HPH-01'],
 ['2.365G','اسپیکر بلوتوثی',3,'SPK-01']
].map(([id,item,qty,sku])=>({id:floorCode(id),item,qty:String(qty),sku:'DEMO-'+sku,demo:true}));
let current=null,slot=null,entries=DEMO_ROWS,stockMode='demo',section='all',hits=new Set(),segmentChip=new Map();
let state={x:20.2,y:0,z:.9,scale:21,yaw:-.23,elev:.59,top:0,focus:0}, goal={...state}, overviewYaw=-.23, opened={}, frame=0;
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const stages=[-.23,.30,2.91,3.44];
let overIndex=0,view='iso',zoom=1,focusYaw=0,focusTurn=0;
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
const pnum=n=>n.toLocaleString('fa-IR');
function controls(){
 $('iso').setAttribute('aria-pressed',String(view==='iso'));
 $('plan').setAttribute('aria-pressed',String(view==='plan'));
 $('rotate').disabled=view==='plan';
 $('reset').textContent=current?'نمای کلی':'بازنشانی';
 $('viewStatus').textContent=current&&view==='iso'?'نمای نزدیک '+current:view==='plan'?'پلان بالا':'انتخاب قفسه از نمای کلی';
}
function target(){
 const r=byRack.get(current);
 if(r&&view==='iso')return {x:r.x+r.w*.5,y:r.y,z:1.63,scale:118*zoom,yaw:(r.side==='L'?-.27:Math.PI-.27)+focusYaw,elev:.24,top:0,focus:1};
 const inSection=segments.find(s=>s.id===section);
 const ss=inSection?racks.filter(r=>r.seg===inSection.id):racks;
 const a=ss[0].x,b=Math.max(...ss.map(r=>r.x+r.w)), mid=(a+b)/2;
 return {x:mid,y:0,z:view==='plan'?0:.87,scale:Math.min(44,870/(b-a+2))*zoom,yaw:view==='plan'?0:overviewYaw,elev:.63,top:view==='plan'?1:0,focus:0};
}
function go(){
 const next=target();
 while(next.yaw-state.yaw>Math.PI)next.yaw-=2*Math.PI;
 while(next.yaw-state.yaw< -Math.PI)next.yaw+=2*Math.PI;
 goal=next;
 if(motion.matches){state={...goal};opened=slot&&view==='iso'?{[slot]:1}:{};draw();return;}
 if(!frame)frame=requestAnimationFrame(tick);
}
function tick(){
 frame=0;let again=false;
 for(const k in goal){const d=goal[k]-state[k];if(Math.abs(d)>(k==='scale'?.12:.003)){state[k]+=d*.155;again=true;}else state[k]=goal[k];}
 const desired=slot&&view==='iso'&&state.focus>.78?slot:null;
 if(desired&&!(desired in opened))opened[desired]=0;
 for(const id in opened){const want=id===desired?1:0, d=want-opened[id];if(Math.abs(d)>.007){opened[id]+=d*.18;again=true;}else if(!want)delete opened[id];else opened[id]=1;}
 draw();if(again)frame=requestAnimationFrame(tick);
}
function project([x,y,z=0]){
 const u=x-state.x,v=y-state.y,h=z-state.z,c=Math.cos(state.yaw),s=Math.sin(state.yaw);
 return [500+state.scale*(c*u+s*v),276+state.scale*((-s*u+c*v)*(state.elev+(1-state.elev)*state.top)-(1-state.top)*h)];
}
function polygon(g,pts,fill,stroke='none',w=1,cl=''){
 g.append(el('polygon',{points:pts.map(p=>project(p).map(v=>v.toFixed(2)).join(',')).join(' '),fill,stroke,'stroke-width':w,'stroke-linejoin':'round',class:cl}));
}
function flat(g,x,y,w,d,fill,edge='none',z=0,cl=''){polygon(g,[[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]],fill,edge,1,cl);}
function line(g,a,b,stroke,w=1,dash=''){const [x1,y1]=project(a),[x2,y2]=project(b);g.append(el('line',{x1,y1,x2,y2,stroke,'stroke-width':w,'stroke-dasharray':dash}));}
function box(g,x,y,z,w,d,h,p,cl=''){
 const front=Math.cos(state.yaw)>0?y+d:y, xx=Math.sin(state.yaw)>0?x:x+w;
 polygon(g,[[x,front,z],[x+w,front,z],[x+w,front,z+h],[x,front,z+h]],p[1],p[3],.64,cl);
 polygon(g,[[xx,y,z],[xx,y+d,z],[xx,y+d,z+h],[xx,y,z+h]],p[2],p[3],.64,cl);
 flat(g,x,y,w,d,p[0],p[3],z+h,cl);
}
function badge(g,p,t,active,w=60,h=21,font=12){
 const [x,y]=project(p);
 g.append(el('rect',{x:x-w/2,y:y-h/2,width:w,height:h,rx:5,fill:active?'#ff963d':'#122b3c',stroke:active?'#ffd3ad':'#59788e',class:'keytag'}));
 g.append(el('text',{x,y,'text-anchor':'middle','dominant-baseline':'central','font-size':font,'font-family':'monospace','font-weight':700,fill:active?'#261406':'#f6fbff','pointer-events':'none'},t));
}
const rackPalette={
 '1':['#d8844d','#a24f2d','#73351f','#f0af7e'],
 '2':['#5f9fc9','#2d6c99','#204e70','#7db5d7'],
 '3':['#61b992','#2d8265','#205744','#85dbb5']
};
const blue=rackPalette[FLOOR],steel=['#7f9fb0','#395a70','#2b495d','#7a93a4'],
 orange=['#ffad67','#dc671e','#ab4715','#ffd4aa'],dark=['#244258','#183343','#0f2432','#416175'];
function clickable(g,fn){
 g.onclick=e=>{e.stopPropagation();fn(false);};
 g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();fn(true);}};
}
function drawer(g,r,i,delta,active){
 const l=LETTERS[i],id=r.id+l,step=r.h/r.levels,z=.105+(r.levels-1-i)*step,h=step*.77,w=r.w-.15,d=r.d-.11,
  y=r.y-d/2+delta*r.dir*(r.d*.83+.14),x=r.x+.075, pal=active?orange:blue;
 const yOpen=r.dir>0?y+d:y, back=r.dir>0?y:y+d;
 box(g,x,y,z,w,d,.035,pal,'hit');
 box(g,x,y,z+.033,.048,d,h,pal,'hit');
 box(g,x+w-.048,y,z+.033,.048,d,h,pal,'hit');
 box(g,x,back-(r.dir<0?.047:0),z+.033,w,.047,h,pal,'hit');
 const goods=delta>.33?entries.filter(e=>e.id===id):[];
 if(goods.length){
  const group=el('g',{'data-stock-model':id,role:'img','aria-label':goods.map(e=>e.item).join('، ')});
  const colors=[['#fff1cd','#ddc39a','#aa906b','#fff8e4'],['#8ae1d0','#3e9184','#286762','#b7f3e8'],['#eee5ff','#a48dd3','#735e9f','#f8f2ff']];
  const count=Math.min(3,goods.length===1?2:goods.length),cw=w/(count+.9);
  for(let j=0;j<count;j++){
   const item=goods[j%goods.length], x1=x+w*.10+j*(cw+w*.045);
   const hh=h*(j%2?.95:1.27),dd=d*(j%2?.45:.54),yy=y+d*(j%2?.27:.19);
   const pal=colors[j%colors.length];
   box(group,x1,yy,z+.048,cw,dd,hh,pal);
   flat(group,x1+cw*.10,yy+dd*.24,cw*.80,dd*.46,j%2?'#c7fff6':'#fffdf6',pal[3],z+.049+hh);
   if(state.scale>=93&&delta>.78) {
    const [tx,ty]=project([x1+cw*.5,yy+dd*.47,z+.052+hh]);
    group.append(el('text',{x:tx,y:ty,'text-anchor':'middle','dominant-baseline':'central','font-family':'monospace','font-size':7,'font-weight':700,fill:'#13242b','pointer-events':'none'},item.sku?item.sku.replace(/^DEMO-/,'').slice(0,8):'SKU'));
   }
  }
  g.append(group);
 }
 polygon(g,[[x,yOpen,z+.03],[x+w,yOpen,z+.03],[x+w*.94,yOpen,z+h*.55],[x+w*.06,yOpen,z+h*.55]],pal[1],pal[3],1,'hit');
 if(state.focus>.80)badge(g,[x+w/2,yOpen+.012*r.dir,z+h*.30],id,active,61,15,10.5);
}
function draw(){
 const focus=byRack.get(current), near=state.focus>.53,top=state.top>.70;
 svg.setAttribute('viewBox',near&&matchMedia('(max-width: 550px)').matches?'108 0 784 540':'0 0 1000 540');
 svg.dataset.zoom=zoom.toFixed(2);
 const previous=document.activeElement?.getAttribute('data-focus-key');
 const root=document.createDocumentFragment(), ground=el('g');
 const cx=Math.floor(state.x);
 const xmin=near?cx-9:-3,xmax=near?cx+10:47;
 for(let x=xmin;x<=xmax;x++)line(ground,[x,-7,-.19],[x,7,-.19],'#344b59',.85);
 for(let y=-7;y<=7;y++)line(ground,[xmin,y,-.19],[xmax,y,-.19],'#344b59',.85);
 flat(ground,-.8,-3.37,44.25,6.74,'#293e4c','#5d7889',-.07);
 flat(ground,-.7,-1.41,44.06,2.82,'#3b525e','#677e8c',-.045);
 line(ground,[-.6,0,-.028],[43.25,0,-.028],'#adc2ca',1,'5 9');
 if(!near&&state.scale>13)badge(ground,[-.35,0,-.01],'ورودی',true,48,18,10);
 root.append(ground);
 const depth=r=>-Math.sin(state.yaw)*(r.x+r.w/2)+Math.cos(state.yaw)*r.y;
 let visible=racks.filter(r=>Math.abs(r.x-state.x)<620/Math.max(1,state.scale)+5);
 if(near&&focus)visible=visible.filter(r=>r.side===focus.side);
 visible.sort((a,b)=>depth(a)-depth(b));
 for(const r of visible){
  const active=current===r.id, found=hits.has(r.id),full=near&&state.scale>46,framePal=active?steel:dark;
  const g=el('g',{class:'pick',role:full&&active?'group':'button',tabindex:full&&active?-1:0,'data-focus-key':r.id,'data-rack':r.id,'aria-label':'قفسه '+r.id});
  if(!full||!active)clickable(g,k=>pick(r.id,null,k));
  const y=r.y-r.d/2;
  if(top)flat(g,r.x,y,r.w,r.d,active||found?'#f69243':blue[0],active||found?'#ffd8af':blue[3],0,'hit');
  else if(!full){
   box(g,r.x,y,0,r.w,r.d,r.h,active||found?orange:blue,'hit');
   const a=r.dir>0?y+r.d:y;
   if(state.scale>14)for(let i=1;i<r.levels;i++)line(g,[r.x+.025,a,i*r.h/r.levels],[r.x+r.w-.025,a,i*r.h/r.levels],active||found?'#ffbf8b':blue[2],.60);
  }else{
   box(g,r.x,y,0,r.w,r.d,r.h,framePal);
   const idx=slot&&known.get(slot)?.rack===r.id?known.get(slot).index:-1;
   for(let i=r.levels-1;i>=0;i--){
    const step=r.h/r.levels,z=.08+(r.levels-1-i)*step;
    box(g,r.x,y,z,r.w,r.d,.033,steel);
    if((opened[r.id+LETTERS[i]]||0)>.015)continue;
    const b=el('g',active?{class:'pick',role:'button',tabindex:0,'aria-label':'باکس '+r.id+LETTERS[i],'data-bin':r.id+LETTERS[i],'data-focus-key':r.id+LETTERS[i],'aria-pressed':String(i===idx)}:{});
    drawer(b,r,i,0,i===idx);
    if(active)clickable(b,k=>pick(r.id,r.id+LETTERS[i],k,true));
    g.append(b);
   }
   box(g,r.x,y,r.h-.041,r.w,r.d,.047,framePal);
   const f=r.dir>0?y+r.d-.043:y;
   for(const xx of [r.x,r.x+r.w-.045])box(g,xx,f,0,.045,.043,r.h,steel);
  }
  if(full||active||found||(!current&&(state.scale>30||Number(r.id.slice(2))%4===1||r.id===floorCode('2.365'))))badge(g,[r.x+r.w/2,r.y,top?0:r.h+.11],r.id,active||found,state.scale>35?54:39,state.scale>35?19:15,state.scale>35?12:9.4);
  root.append(g);
 }
 if(near&&!top)for(const [id,v] of Object.entries(opened)){
  if(v<.014)continue;
  const l=known.get(id),r=byRack.get(l.rack),g=el('g',{class:'pick',role:'button',tabindex:0,'aria-label':'باکس '+id,'aria-pressed':String(id===slot),'data-bin':id,'data-extension':v.toFixed(3),'data-focus-key':id});
  drawer(g,r,l.index,v,id===slot);clickable(g,k=>pick(r.id,id,k,true));root.append(g);
 }
 svg.replaceChildren(root);
 if(previous)svg.querySelector('[data-focus-key="'+previous+'"]')?.focus({preventScroll:true});
}
function matches(){
 const q=norm($('query').value),code=codeNorm(q);
 if(!q)return[];
 const normalized=code.replace(/^([3][0-9]{2})([A-I]?)$/,FLOOR+'.$1$2');
 return locations.filter(l=>l.id.includes(normalized)||entries.some(e=>e.id===l.id&&(norm(e.item).includes(q)||norm(e.sku).includes(q)||norm(e.catalogId).includes(q))));
}
function pick(r,id,key=false,toggle=false){
 const sameRack=current===r&&view==='iso', same=sameRack&&slot===id;
 if(!sameRack){zoom=1;focusYaw=0;focusTurn=0;}
 current=r;slot=toggle&&same?null:id||r+'A';view='iso';
 render();controls();go();
 if(key)$('rackCode').focus({preventScroll:true});
}
function overview(mode='iso',seg='all'){
 view=mode;current=null;slot=null;section=seg;zoom=1;render();controls();go();
}
function render(){
 const q=norm($('query').value),found=matches();hits=new Set(found.map(l=>l.rack));
 $('hits').textContent=q? pnum(found.length)+' جایگاه پیدا شد':'مثال: '+floorCode('2.309B')+' یا '+floorCode('2.365G');
 const res=$('results');res.replaceChildren();
 if(q&&found.length){const exact=found.find(l=>l.id===codeNorm(q));(exact?[exact]:Array.from(hits).slice(0,18).map(r=>found.find(l=>l.rack===r))).forEach(l=>{const b=html('button',exact?l.id:l.rack,'code');b.onclick=()=>pick(l.rack,l.id);res.append(b);});}
 for(const [id,chip] of segmentChip)chip.setAttribute('aria-pressed',String(section===id&&!current));
 const panel=$('bins'),r=byRack.get(current);panel.replaceChildren();$('rackCode').textContent=r?.id||'—';
 $('rackHint').textContent=r?('A بالا · '+LETTERS[r.levels-1]+' پایین'+(r.assumed?' · طبقات این بخش فرضی‌اند':'')):'یک قفسه روی مدل انتخاب کن.';
 if(r)for(const l of locations.filter(x=>x.rack===r.id)){
  const b=html('button',l.level,'code');b.setAttribute('aria-label','جایگاه '+l.id);b.setAttribute('aria-pressed',String(slot===l.id));b.dataset.loc=l.id;
  if(found.some(x=>x.id===l.id))b.classList.add('match');
  b.onclick=()=>{const keyboard=document.activeElement===b;pick(r.id,l.id,false,true);if(keyboard)panel.querySelector('[data-loc="'+l.id+'"]')?.focus({preventScroll:true});};panel.append(b);
 }
 $('sampleControls').hidden=stockMode!=='demo';
 const items=$('items');items.replaceChildren(html('strong','محتویات باکس'));
 if(stockMode==='demo')items.append(html('span','فرضی','demo-badge'));
 if(!slot){items.append(html('p',r?'برای بیرون‌کشیدن، یک باکس را انتخاب کن.':'با انتخاب یک قفسه، باکس بالایی باز می‌شود.','caption'));return;}
 items.append(html('bdi',slot,'code item-code'));
 const matching=entries.filter(x=>x.id===slot);
 if(matching.length){
  const ul=html('ul');
  for(const x of matching){const li=html('li');li.append(html('span',x.item));if(x.qty!=='')li.append(html('small','تعداد '+(x.demo?pnum(Number(x.qty)):x.qty)+(x.demo?' · نمونه':''),'caption'));const p=catalog?.products.find(p=>p.id===x.catalogId);if(p){const a=html('a','مشاهدهٔ کالا در ایویز');a.href=new URL(p.path,catalog.source).href;a.target='_blank';a.rel='noopener noreferrer';li.append(a);}ul.append(li);}items.append(ul);
 }else items.append(html('p',stockMode==='demo'?'برای این باکس کالای فرضی تعریف نشده.':entries.length?'برای این جایگاه کالایی در فایل ثبت نشده.':'هیچ ردیف منطبق با این راهرو پیدا نشد.','caption'));
}
function parse(text){
 const first=text.split(/\r?\n/,1)[0];const sep=first.includes('\t')?'\t':first.includes(';')?';':',';const records=[];
 let a=[],f='',q=false;
 for(let i=0;i<text.length;i++){const x=text[i];if(x==='"'){if(q&&text[i+1]==='"'){f+='"';i++;}else q=!q;}else if(!q&&(x===sep||x==='\n'||x==='\r')){a.push(f.trim());f='';if(x!==sep){if(a.some(Boolean))records.push(a);a=[];}}else f+=x;}
 if(q)throw Error('ساختار CSV معتبر نیست.');a.push(f.trim());if(a.some(Boolean))records.push(a);
 const h=(records.shift()||[]).map(norm),col=(...words)=>h.findIndex(i=>words.includes(i));
 const i=col('کد جایگاه','جایگاه','LOCATION','LOCATION_ID','شماره قفسه'),j=col('کالا','نام کالا','ITEM','NAME'),k=col('تعداد','QTY','QUANTITY'),s=col('SKU','کد کالا'),c=col('شناسه کاتالوگ','CATALOG_ID');
 if(i<0||(j<0&&s<0&&c<0))throw Error('ستون «کد جایگاه» و یکی از «نام کالا»، «کد کالا» یا «شناسه کاتالوگ» لازم است.');
 return records.filter(r=>r[i]&&(r[j]||r[s]||r[c])).map(r=>({id:codeNorm(r[i]),item:r[j]||r[s]||r[c],qty:r[k]||'',sku:r[s]||'',catalogId:norm(r[c])}));
}
$('iso').onclick=()=>overview('iso',section);$('plan').onclick=()=>overview('plan',section);
$('rotate').onclick=()=>{
 if(view==='plan')return;
 if(current){const a=[0,.53,-.48];focusTurn=(focusTurn+1)%a.length;focusYaw=a[focusTurn];go();return;}
 overIndex=(overIndex+1)%stages.length;overviewYaw=stages[overIndex];go();
};
$('reset').onclick=()=>overview('iso');
function changeZoom(ratio){zoom=clamp(zoom*ratio,.55,2.6);go();}
$('plus').onclick=()=>changeZoom(1.18);$('minus').onclick=()=>changeZoom(1/1.18);
const pointers=new Map();let suppressUntil=0,dragging=false,pinch=0,origin=null;
const distance=()=>{const [a,b]=[...pointers.values()];return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0;};
svg.addEventListener('wheel',e=>{e.preventDefault();changeZoom(Math.exp(clamp(-e.deltaY,-160,160)*.0025));},{passive:false});
svg.addEventListener('pointerdown',e=>{
 if(e.pointerType==='mouse'&&e.button!==0)return;
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pointers.size===1){origin={x:e.clientX,y:e.clientY};dragging=false;}
 if(pointers.size===2){pinch=distance();dragging=true;for(const id of pointers.keys())svg.setPointerCapture(id);}
});
svg.addEventListener('pointermove',e=>{
 const prev=pointers.get(e.pointerId);if(!prev)return;
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pointers.size>1){const n=distance();if(pinch&&n)changeZoom(n/pinch);pinch=n;return;}
 if(!origin||view==='plan')return;
 if(!dragging&&Math.hypot(e.clientX-origin.x,e.clientY-origin.y)>5){dragging=true;svg.setPointerCapture(e.pointerId);}
 if(dragging){const by=(e.clientX-prev.x)*.009;if(current)focusYaw=clamp(focusYaw+by,-.82,.84);else overviewYaw+=by;go();}
});
function endPointer(e){if(!pointers.has(e.pointerId))return;if(dragging)suppressUntil=performance.now()+210;pointers.delete(e.pointerId);pinch=0;if(!pointers.size){dragging=false;origin=null;}else origin=[...pointers.values()][0];}
svg.addEventListener('pointerup',endPointer);svg.addEventListener('pointercancel',endPointer);window.addEventListener('pointerup',endPointer);
svg.addEventListener('click',e=>{if(performance.now()<suppressUntil){e.preventDefault();e.stopImmediatePropagation();}},true);
$('query').oninput=()=>{render();draw();};
$('query').onkeydown=e=>{if(e.key==='Enter'){const found=matches(),l=found.find(x=>x.id===codeNorm(e.target.value))||found[0];if(l){e.preventDefault();pick(l.rack,l.id);}}};
$('inventory').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const all=parse(await f.text());entries=all.filter(x=>known.has(x.id));stockMode='file';$('fileStatus').textContent=pnum(entries.length)+' سطر متصل · '+pnum(all.length-entries.length)+' کد ناشناخته';render();renderCatalog();draw();}catch(e){$('fileStatus').textContent=e.message;}};
for(const [id,name] of [['all','همهٔ راهرو'],...segments.map(s=>[s.id,s.title])]){const b=html('button',name);b.onclick=()=>overview(view,id);segmentChip.set(id,b);$('segments').append(b);}
$('rackTotal').textContent=pnum(racks.length)+' قفسه';$('binTotal').textContent=pnum(locations.length)+' جایگاه';
let catalog=null, catPage=0;
const fa=n=>n.toLocaleString('fa-IR');
const catalogPageSize=12;
function filterCatalog(products, query, brand){
 const q=norm(query).split(/\s+/).filter(Boolean);
 return products.filter(p=>(!brand||p.brand===brand)&&q.every(term=>norm(p.name+' '+p.brand+' '+p.id).includes(term)));
}
function renderCatalog(){
 if(!catalog)return;
 const results=filterCatalog(catalog.products,$('catalogQuery').value,$('catalogBrand').value);
 const last=Math.max(0,Math.ceil(results.length/catalogPageSize)-1);
 catPage=Math.max(0,Math.min(last,catPage));
 $('catalogStatus').textContent=fa(results.length)+' از '+fa(catalog.products.length)+' کالا · '+fa(new Set(catalog.products.map(p=>p.brand)).size)+' برند در منبع · برداشت '+new Intl.DateTimeFormat('fa-IR',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(catalog.date+'T00:00:00Z'));
 $('catalogPrev').disabled=catPage===0;$('catalogNext').disabled=catPage===last;
 $('catalogPage').textContent='صفحهٔ '+fa(catPage+1)+' از '+fa(last+1);
 $('catalogPages').hidden=!results.length;
 const list=$('catalogList');list.replaceChildren();
 if(!results.length){list.append(html('li','کالایی با این جست‌وجو پیدا نشد.'));return;}
 for(const p of results.slice(catPage*catalogPageSize,(catPage+1)*catalogPageSize)){
  const li=html('li','','cat-item'),meta=html('div','','meta'),a=html('a',p.name);
  a.href=new URL(p.path,catalog.source).href;a.target='_blank';a.rel='noopener noreferrer';
  meta.append(html('bdi',p.id),html('bdi',p.brand));li.append(meta,a);
  const placed=entries.filter(e=>e.catalogId===p.id);
  if(placed.length){
   const b=html('button','نمایش '+fa(new Set(placed.map(e=>e.id)).size)+' جایگاه','cat-locate');
   b.onclick=()=>{const l=known.get(placed[0].id);$('query').value=p.id;pick(l.rack,l.id);$('aisle').scrollIntoView({block:'start'});$('query').focus({preventScroll:true});};li.append(b);
  }else li.append(html('small','جایگاه ثبت نشده','caption'));
  list.append(li);
 }
}
$('catalogQuery').oninput=$('catalogBrand').onchange=()=>{catPage=0;renderCatalog();};
$('catalogPrev').onclick=()=>{catPage--;renderCatalog();};$('catalogNext').onclick=()=>{catPage++;renderCatalog();};
fetch('eways/catalog.json').then(r=>{if(!r.ok)throw Error('Catalog unavailable');return r.json();}).then(data=>{
 catalog=data;
 const brands=Array.from(new Set(data.products.map(p=>p.brand))).sort((a,b)=>a.localeCompare(b));
 for(const brand of brands){const o=html('option',brand);o.value=brand;$('catalogBrand').append(o);}
 renderCatalog();render();
}).catch(()=>{$('catalogStatus').textContent='کاتالوگ در دسترس نیست؛ لینک منبع رسمی بالاست.';});
for(const b of $('sampleControls').querySelectorAll('[data-demo]'))b.onclick=()=>{
 const l=known.get(floorCode(b.dataset.demo));$('query').value='';pick(l.rack,l.id);
};
const floorTitles={'1':'−۱ · نارنجی','2':'−۲ · آبی','3':'−۳ · سبز'};
document.documentElement.dataset.floor=FLOOR;
$('floorTitle').textContent='طبقهٔ '+floorTitles[FLOOR];
document.title='ایویز | طبقهٔ '+floorTitles[FLOOR];
$('floorStatus').textContent=demoFloor?'چیدمان، ابعاد و کدهای این طبقه نمونه‌اند و از روی پلان واقعی ساخته نشده‌اند.':'این نمای شماتیک راهروی طبقهٔ −۲ است؛ ابعاد به مقیاس برداشت نشده‌اند.';
$('query').placeholder='مثلاً '+floorCode('2.309B');
for(const n of document.querySelectorAll('[data-floor-link]')){if(n.dataset.floorLink===FLOOR)n.setAttribute('aria-current','page');}
for(const n of document.querySelectorAll('[data-b2-only]'))n.hidden=demoFloor;
for(const n of document.querySelectorAll('[data-adjust-code]'))n.textContent=floorCode(n.textContent);
if(demoFloor){$('inventory').disabled=true;$('inventory-note').textContent='ورود موجودی واقعی این طبقه تا تأیید پلان و کدهای جایگاه غیرفعال است.';}
state=target();goal={...state};render();controls();draw();
if(new URLSearchParams(location.search).get('demo')==='1')pick(floorCode('2.365'),floorCode('2.365G'));
if(sessionStorage.getItem('eways-floor-entry')===FLOOR){sessionStorage.removeItem('eways-floor-entry');document.querySelector('main').classList.add('lift-arrival');}
