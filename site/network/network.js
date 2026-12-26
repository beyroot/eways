(() => {
'use strict';
const $ = id => document.getElementById(id);
const narrow = matchMedia('(max-width:960px)');
const reduce = matchMedia('(prefers-reduced-motion:reduce)');
const types = { action:'عملیات و ارجاع', if:'مشروط', info:'تبادل اطلاعات', auto:'خودکار' };
const places = {sales:'/?warehouse=510&zone=sales-p1',procurement:'/?warehouse=510&zone=supply-p3',marketing:'/?warehouse=510&zone=supply-p3&team=marketing',ferfere:'/?warehouse=510&zone=supply-p3&team=b2c',pickup:'/?warehouse=510&zone=pickup',w510:'/?warehouse=510', w2:'/?warehouse=2', staff:'/?warehouse=510&zone=sales-p1', warehouse:'/'};
const normalize = s => s.toLowerCase().replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/510/g,'۵۱۰').replace(/2/g,'۲').replace(/[\s\u200c\u064b-\u065f]/g,'');
let nodes, edges, selected, list=false, positions, observer;
const byId = id => nodes.get(id);
const related = id => edges.filter(e=>e.from===id || e.to===id);
function el(tag, cls, text){
 const x=document.createElement(tag);
 if(cls)x.className=cls;
 if(text)x.textContent=text;
 return x;
}
function svg(tag,attrs,parent=$('routes')){
 const x=document.createElementNS('http://www.w3.org/2000/svg',tag);
 for(const [k,v] of Object.entries(attrs))x.setAttribute(k,v);
 parent.append(x);
 return x;
}
function link(text,url){
 const a=el('a','',text);a.href=url;return a;
}
function addDetail(){
 const box=$('detail'), n=byId(selected);
 box.replaceChildren(el('div','net-kind',(n.title?'فرایند':'نقش یا جایگاه')+' · '+n.group),
  el('h2','',n.title||n.label),el('p','',n.about));
 const actions=el('div','actions');
 if(n.title)actions.append(link('نمودار فرایند','/studio/?flow='+n.id+'#process'),link('بازپخش','/operations/?scenario='+n.scenario));
 else if(places[n.id])actions.append(link('دیدن روی نقشه',places[n.id]));
 if(n.id==='sales'||n.id.startsWith('sales-'))actions.append(link('راهنمای شش مسیر فروش','/sales/?view=research'));
 if(n.id.startsWith('buy-'))actions.append(link('کارگروه‌های خرید',places.procurement));
 if(n.id==='pickup'||n.id==='fulfillment') actions.append(link('راهنمای تحویل حضوری','/pickup/'));
 if(n.id==='ferfere')actions.append(link('مسیر فرفره','/pickup/?via=ferfere'));
 if(['procurement','marketing','ferfere','intake','sales-news'].includes(n.id)){
   const team={marketing:'marketing',ferfere:'b2c','sales-news':'marketing'}[n.id]||'mobile';
   actions.append(link('بوم طبقهٔ سوم · روال‌ها و پیشنهادها','/network/?scope=buy&team='+team));
 }
 if(actions.children.length)box.append(actions);
 for(const incoming of [true,false]){
  const links=edges.filter(e=>e[incoming?'to':'from']===selected);
  if(!links.length)continue;
  box.append(el('h3','',incoming?'ارتباط‌های ورودی':'ارتباط‌های خروجی'));
  for(const e of links){
   const row=el('div','conn'), other=byId(e[incoming?'from':'to']);
   const b=el('button','',other.label);
   b.dataset.node=other.id;
   b.append(el('small','',types[e.type]+'  ‹'));
   row.append(b,el('p','',e.note));box.append(row);
  }
 }
 const back=el('button','return-map','بازگشت به '+(list?'فهرست':'شبکه'));
 back.onclick=()=>{const current=document.querySelector((list?'.row':'.pin')+'[aria-pressed=true]');current?.focus();current?.scrollIntoView({block:'center'})};
 box.append(back);
 box.scrollTop=0;
}
function addList(){
 const d=$('directory');
 d.replaceChildren();
 for(const process of [true,false]){
  d.append(el('h2','',process?'۱۲ فرایند':'نقش‌ها و جایگاه‌ها'));
  for(const n of nodes.values()){
   if(Boolean(n.title)!==process)continue;
   const b=el('button','row',n.title||n.label);
   b.dataset.node=n.id;b.append(el('small','',n.group));
   d.append(b);
  }
 }
}
function coords(w,h){
 const map=new Map();
 if(!narrow.matches){
  for(const n of nodes.values())map.set(n.id,[n.x*w/1000,n.y*h/852]);
  return map;
 }
 // In a narrow view only direct neighbours are drawn, with inputs above outputs.
 const incoming=edges.filter(e=>e.to===selected).map(e=>e.from);
 const outgoing=edges.filter(e=>e.from===selected).map(e=>e.to);
 const line=93;
 let y=34;
 // A three-way fan puts the long connection in the middle.

 const fan=(ids,before)=>{
  if(ids.length===3){
   if(before){rows([ids[0]]);rows(ids.slice(1))}
   else{rows(ids.slice(1));rows([ids[0]])}
  }else rows(ids);
 };
 function rows(ids){
  for(let i=0;i<ids.length;i+=2){
   const pair=ids.slice(i,i+2);
   pair.forEach((id,j)=>map.set(id,[w*(pair.length===1 ? .5 : j ? .79 : .21),y]));
   y+=line;
  }
 }
 fan(incoming,true);
 map.set(selected,[w/2,y]); y+=line+12;fan(outgoing,false);
 $('diagram').style.height=(y-20)+'px';
 return map;
}
function wire(e,hot,w,h,avoid){
 const [x,y]=positions.get(e.from),[u,v]=positions.get(e.to);
 const dx=u-x,dy=v-y;
 let d='M '+x+' '+y;
 if(narrow.matches){
  const bend=dx===0?Math.min(Math.abs(dy)>140?67:92,w*.24):0;
  if(dx===0&&Math.abs(dy)>140){
   d+=' C '+[x+45,y+dy*.28,u,v-dy*.35,u,v].join(' ');
  }else if(Math.abs(dy)>170){
   d+=' C '+[x+dx*.12,y+dy*.6,u-dx*.3,v-dy*.25,u,v].join(' ');
  }else d+=' C '+[x+bend,y+dy*.48,u+bend,v-dy*.48,u,v].join(' ');
 }else if(e.via?.length===2){
  const [a,b]=e.via;d+=' Q '+[a*w/1000,b*h/852,u,v].join(' ');
 }else if(e.via?.length===4){
  const [a,b,c,f]=e.via;d+=' C '+[a*w/1000,b*h/852,c*w/1000,f*h/852,u,v].join(' ');
 }else{
  const bend=Math.min(25, Math.hypot(dx,dy)*.11);
  const angle=Math.atan2(dy,dx);
  d+=' Q '+[(x+u)/2-Math.sin(angle)*bend,(y+v)/2+Math.cos(angle)*bend,u,v].join(' ');
 }
 const cls=hot?' lit':selected?' faint':'';
 const path=svg('path',{d,class:'link '+e.type+cls});
 const length=path.getTotalLength();
 // Put the arrow before the destination, clear of labels and adjacent arrows.
 let at=length-Math.min(37,length*.37);
 for(let test=at;test>24;test-=4){
  const pt=path.getPointAtLength(test);
  if(avoid.some(([l,t,r,b])=>pt.x>l-8&&pt.y>t-8&&pt.x<r+8&&pt.y<b+8))continue;
  at=test;
  avoid.push([pt.x-6,pt.y-6,pt.x+6,pt.y+6]);
  break;
 }
 const tip=path.getPointAtLength(at),prev=path.getPointAtLength(at-2);
 const rot=Math.atan2(tip.y-prev.y,tip.x-prev.x)*180/Math.PI;
 svg('path',{d:'M-6 -4 L1 0 L-6 4',transform:'translate('+tip.x+' '+tip.y+') rotate('+rot+')',class:'link chevron'+cls});
 if(hot&&!reduce.matches){
  const dot=svg('circle',{class:'dot',r:3.2});
  svg('animateMotion',{path:d,dur:'1.25s',repeatCount:'1',fill:'freeze'},dot);
 }
}
function draw(){
 if(list)return;
 const stage=$('diagram');
 if(!narrow.matches)stage.style.height='';
 const w=stage.clientWidth,h=stage.clientHeight;
 if(!w)return;
 positions=coords(w,h);
 const direct=selected?related(selected):[];
 $('routes').replaceChildren();
 for(const pin of $('pins').children){
  const id=pin.dataset.node,xy=positions.get(id);
  pin.hidden=!xy;
  if(!xy)continue;
  pin.style.left=xy[0]+'px';pin.style.top=xy[1]+'px';
  pin.classList.toggle('near',direct.some(e=>e.from===id||e.to===id));
 }
 const base=stage.getBoundingClientRect();
 const avoid=[...stage.querySelectorAll('.pin:not([hidden]) .caption')].map(c=>{
  const r=c.getBoundingClientRect();
  return [r.left-base.left,r.top-base.top,r.right-base.left,r.bottom-base.top];
 });
 for(const e of [...edges].sort((a,b)=>Number(direct.includes(a))-Number(direct.includes(b)))){
  if(!positions.has(e.from)||!positions.has(e.to)||narrow.matches&&!direct.includes(e))continue;
  wire(e,direct.includes(e),w,h,avoid);
 }

}
function render(){
 $('diagram').hidden=list;
 $('plot').hidden=list;
 $('directory').hidden=!list;
 $('mapView').setAttribute('aria-pressed',!list);
 $('listView').setAttribute('aria-pressed',list);
 const active=byId(selected);
 $('guide').textContent=narrow.matches?'ارتباط‌های مستقیم · '+active.label:(active?'ارتباط‌های مستقیم · '+active.label:'یک فرایند یا واحد را انتخاب کنید.');
 $('reset').textContent=narrow.matches?'همه در فهرست':'نمای کامل';
 $('diagram').setAttribute('aria-label',narrow.matches?'ارتباط‌های مستقیم گرهٔ منتخب':'شبکهٔ همهٔ فرایندها و نقش‌ها');
 for(const b of document.querySelectorAll('.pin,.row'))b.setAttribute('aria-pressed',String(b.dataset.node===selected));
 if(active){
  addDetail();
  $('announce').textContent=(active.title||active.label)+'، '+related(selected).length.toLocaleString('fa-IR')+' ارتباط مستقیم';
 }else{
  $('detail').replaceChildren(el('h2','','۱۲ فرایند در یک نگاه'),el('p','','دایره‌ها فرایند و لوزی‌ها نقش یا جایگاه را نشان می‌دهند. هر پیکان از مبدأ به مقصد است. فقط خط ضخیم ارجاع خودکار را نشان می‌دهد.'));
  for(const n of nodes.values())if(n.title){
   const b=el('button','row',n.title);b.dataset.node=n.id;b.append(el('small','',n.group));$('detail').append(b);
  }
  $('detail').scrollTop=0;
 }
 draw();
}
function choose(id,source,write=true){
 selected=id;
 if(source==='search'||source==='connection')list=false;
 closeResults();
 $('query').value='';
 if(write){
  const url=new URL(location.href);
  if(id)url.searchParams.set('node',id);else url.searchParams.delete('node');
  if(url.href!==location.href)history.pushState({},'',url);
 }
 render();
 if(!source)return;
 const target=list?$('detail'):$('pins').querySelector('[data-node="'+id+'"]');
 if(target)target.focus({preventScroll:true});
 if(narrow.matches){
  const view=list?$('detail'):$('plot');
  view.scrollIntoView({block:'start',behavior:'instant'});
 }else if(list)$('directory').querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest'});
}
function closeResults(){ $('results').hidden=true; }
function search(){
 const term=normalize($('query').value);
 if(!term){$('results').replaceChildren();return closeResults()}
 const results=$('results');results.replaceChildren();
 const hits=[...nodes.values()].filter(n=>normalize([n.title,n.label,n.id,n.group,n.id==="procurement"?n.about:"",['qc','w2','w510'].includes(n.id)?'کنترل کیفیت QC':''].join(' ')).includes(term));
 for(const n of hits){
  const b=el('button','',n.title||n.label);b.type='button';b.dataset.node=n.id;results.append(b);
 }
 if(!hits.length)results.append(el('p','','نتیجه‌ای پیدا نشد.'));
 results.hidden=false;$('announce').textContent=hits.length.toLocaleString('fa-IR')+' نتیجه';
}
const symbols={
 'sales-order':'M4 4h2l2 11h11l2-8H7 M10 20h.1M18 20h.1',
 'sales-payment':'M20 12V6H3v12h8 M3 10h17 M16 15l5 5 M21 15l-5 5',
 'sales-refund':'M9 4L3 10l6 6 M4 10h10a6 6 0 0 1 0 12h-3',
 'sales-call':'M8 3H4Q1 6 6 14Q12 22 20 21L22 16L16 13L14 16Q9 14 8 10L11 8Z',
 'sales-news':'M4 9v6h4l12 4V5L8 9Z M9 15l2 5H7l-2-5',
 'sales-claim':'M6 3h12v18H6Z M12 7v6 M12 17h.1',
 'intake':'M3 14v6h18v-6 M12 3v12 M7 10l5 5 5-5',
 'fulfillment':'M2 5h13v12H2Z M15 10h4l3 4v3h-7 M8 18a2 2 0 1 1-4 0 M21 18a2 2 0 1 1-4 0',
 'replenishment':'M3 8l9-5 9 5-9 5Z M3 12l9 5 9-5 M3 16l9 5 9-5'
};
function start(data){
 nodes=new Map(data.nodes.map(n=>[n.id,n]));edges=data.edges;
 if(!nodes.has('fulfillment')||data.nodes.filter(n=>n.title).length!==12||!edges.length||edges.some(e=>!byId(e.from)||!byId(e.to)||!types[e.type]))throw Error('graph');
 for(const n of nodes.values()){
  const b=el('button','pin '+(n.title?'flow ':'')+(n.group==='انبار'?'warehouse':n.group==='فروش'?'sales':''));
  b.dataset.node=n.id;b.setAttribute('aria-label',n.title||n.label);
  const hub=el('span','hub');
  if(n.title){
   const icon=svg('svg',{viewBox:'0 0 24 24',width:19,height:19,'aria-hidden':true},hub);
   svg('path',{d:symbols[n.id]||'M3 6H21M3 12H14M3 18H18',stroke:'currentColor','stroke-linecap':'round','stroke-linejoin':'round','stroke-width':1.9,fill:'none'},icon);
  }
  b.append(hub,el('span','caption',n.label));$('pins').append(b);
 }
 addList();
 const read=()=>{const id=new URL(location.href).searchParams.get('node');return byId(id)?id:'fulfillment'};
 selected=read();
 $('workspace').hidden=$('tools').hidden=false;
 $('fallback').hidden=true;
 $('network').addEventListener('click',event=>{
  const b=event.target.closest('button[data-node]');
  if(b)choose(b.dataset.node,b.closest('#results')?'search':b.closest('.conn')?'connection':'button');
 });
 $('reset').onclick=()=>{if(narrow.matches){list=true;render();$('directory').scrollTop=0;$('listView').focus()}else choose(null)};
 $('mapView').onclick=()=>{list=false;render()};
 $('listView').onclick=()=>{list=true;render();$('directory').scrollTop=0};
 $('query').oninput=search;$('query').onfocus=search;
 $('search').onsubmit=e=>{e.preventDefault();if(!$('results').hidden)$('results').querySelector('button')?.click()};
 $('search').onkeydown=e=>{
  if(e.key==='Escape'){ $('query').focus(); closeResults(); }
  if(['ArrowDown','ArrowUp'].includes(e.key)){
   e.preventDefault();
   if($('results').hidden)search();
   const items=[$('query'),...$('results').querySelectorAll('button')];
   items[(items.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:items.length-1))%items.length].focus();
  }
 };
 for(const type of ['pointerdown','focusin'])document.addEventListener(type,e=>{if(!$('search').contains(e.target))closeResults()});
 addEventListener('popstate',()=>choose(read(),null,false));
 narrow.addEventListener('change',()=>{if(!selected)selected='fulfillment';render()});
 reduce.addEventListener('change',draw);
 render();
 observer=new ResizeObserver(draw);observer.observe($('frame'));
 document.fonts.ready.then(draw);
}
fetch('./graph.json?v=4').then(r=>{if(!r.ok)throw Error('fetch');return r.json()}).then(start).catch(()=>{
 $('workspace').hidden=$('tools').hidden=true;
 $('fallback').hidden=false;
 $('fault').textContent='شبکه بارگیری نشد. نمودار و بازپخش هر فرایند از فهرست زیر در دسترس است.';
});
})();
