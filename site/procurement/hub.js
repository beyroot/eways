import {teams,supplyVolumes} from '/assets/supply-p3.js?v=2';
import {diagram,draw,text} from './diagram.js?v=3';
const qs=new URLSearchParams(location.search);
const floor='/?warehouse=510&zone=supply-p3';
const studio='/studio/?flow=',replay='/operations/?scenario=',net='/network/?node=';
const ref={sales:['فروش و اعلام کمبود','/sales/?view=research'],intake:['ورود و شارژ',studio+'intake#process'],replenishment:['شارژ از دپو',studio+'replenishment#process'],'sales-news':['اطلاع‌رسانی فروش',studio+'sales-news#process'],'sales-call':['تماس هدفمند',studio+'sales-call#process'],pickup:['باجهٔ فرفره','/pickup/?via=ferfere']};
const fa=n=>Number(n).toLocaleString('fa-IR');
const room=id=>teams.find(t=>t.id===id);
function el(tag,cls='',value=''){
 const a=document.createElement(tag);if(cls)a.className=cls;if(value)a.textContent=value;return a;
}
const link=(value,href)=>Object.assign(el('a','',value),{href});
const button=(value,onclick)=>Object.assign(el('button','',value),{type:'button',onclick});
function select(title,options,value,change){
 const box=el('label','',title);
 const s=el('select');s.setAttribute('aria-label',title);
 for(const [id,name] of options)s.add(new Option(name,id));
 s.value=value;s.onchange=()=>change(s.value);
 box.append(s);return box;
}
const groupOptions=teams.map(t=>[t.id,t.name]);
const label=m=>(m.evidence?'گزارش‌شده':'پیشنهادی')+' · '+m.title;
const network=team=>'/network/?scope=buy&team='+team;
const path=(id,team,mode)=>mode==='operations'?replay+id+'&team='+team:studio+id+'&team='+team+'#process';
const jump=href=>location.assign(href);
function bar(root,mode,team,model){
 const b=el('nav','buy-nav');b.setAttribute('aria-label','نمایش مسیرهای مستند یا پیشنهادی');
 const old=mode==='network'?'/network/':mode==='operations'?'/operations/':'/studio/#process';
 b.append(link('انبار و فروش',old),el('strong','',model.status),link('پلان طبقهٔ سوم',floor+'&team='+team));
 if(mode!=='network')b.append(link('بوم ارتباط‌ها',network(team)+'&flow='+model.id));
 if(mode!=='studio')b.append(link('نمودار خرید',path(model.id,team,'studio')));
 if(mode!=='operations')b.append(link('بازپخش',path(model.id,team,'operations')));
 root.append(b);
}
function mapScene(host,team){
 const svg=draw(host,'svg',{viewBox:'-17 -11 34 23',role:'img','aria-label':'پلان سه‌بعدی شماتیک، '+room(team).name});
 const iso=(x,y,z)=>[x*.95-z*.32,(x*.32+z*.95)*.69-y*.74];
 const items=[];
 supplyVolumes((v)=>{if(v.kind!=='glass')items.push(v)},false);
 items.sort((a,b)=>a.y-b.y||a.z-b.z);
 for(const {x,y,z,w,h,d,color,id,kind} of items){
  const pts=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>iso(x+a*w/2,y+h/2,z+b*d/2));
  const down=i=>[pts[i][0],pts[i][1]+h*.74];
  const paint=(ps,fill)=>draw(svg,'polygon',{points:ps.map(p=>p.join(',')).join(' '),fill,opacity:!id||id===team?1:.63});
  paint([pts[1],pts[2],down(2),down(1)],'#324e63');paint([pts[2],pts[3],down(3),down(2)],'#496a7e');
  paint(pts,id===team&&kind==='pad'?'#ffc080':color);
 }
 const t=room(team),[x,y]=iso(t.x,1.2,t.z);
 svg.dataset.anchor=x+','+y;
 draw(svg,'path',{d:'M'+x+' '+y+'v-2',stroke:'#ffcd93','stroke-width':.14});
 draw(svg,'rect',{x:x-3.5,y:y-4,width:7,height:2.1,rx:.28,fill:'#ffe2bb'});
 text(svg,x,y-2.95,t.short,13,.99,'#362410');
}
function networkView(root,models,team){
 const match=models.filter(m=>m.rooms.includes(team)).sort((a,b)=>Number(b.rooms[0]===team)-Number(a.rooms[0]===team));
 bar(root,'network',team,match[0]);
 root.append(el('h1','','بوم طبقهٔ سوم'),el('p','','یک گروه را انتخاب کنید. خط‌چین ارتباط گروه با یک مسیر را نشان می‌دهد. پیوندهای سمت مقابل برای مقایسه با مسیرهای مستند هستند و ارجاع خودکار ایجاد نمی‌کنند.'));
 const graph=el('div','buy-graph');
 const col=(title)=>{const c=el('section');c.append(el('h2','',title));graph.append(c);return c};
 const units=col('فضاهای طبقهٔ سوم'),flows=col('روال‌ها و پیشنهادها'),targets=col('مرجع مستند');
 for(const t of teams){
  const a=link(t.name,network(t.id));if(t.id===team)a.setAttribute('aria-current','true');units.append(a);
 }
 let selected=match.find(m=>m.id===qs.get('flow'))||match[0];
 const connectors=draw(graph,'svg',{class:'buy-connectors','aria-hidden':'true'});
 function align(){
  connectors.replaceChildren();
  if(innerWidth<=760)return;
  const r=graph.getBoundingClientRect();
  const curve=(src,to,active)=>{
    const a=src.getBoundingClientRect(),b=to.getBoundingClientRect();
    const x=a.left-r.left,y=a.top+a.height/2-r.top,z=b.right-r.left,v=b.top+b.height/2-r.top;
    const mid=(x+z)/2;
    draw(connectors,'path',{d:'M'+x+' '+y+' C'+mid+' '+y+' '+mid+' '+v+' '+z+' '+v,stroke:active?'#ffb869':'#5d8299','stroke-width':active?2.4:1.2,'stroke-dasharray':'5 4',fill:'none'});
    if(active)draw(connectors,'circle',{cx:z,cy:v,r:3.4,fill:'#ffbd73'});
  };
  const origin=units.querySelector('[aria-current]'),active=flows.querySelector('[aria-pressed=true]');
  for(const b of flows.querySelectorAll('button'))curve(origin,b,b===active);
  curve(active,targets.querySelector('a'),true);
 }
 const detail=el('div','buy-info');detail.setAttribute('aria-live','polite');
 function render(){
  for(const b of flows.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.id===selected.id));
  const [name,url]=ref[selected.ref];
  root.querySelector('.buy-nav strong').textContent=selected.status;
  root.querySelector('.buy-nav a[href*="flow="]').href=path(selected.id,team,'studio');
  root.querySelector('.buy-nav a[href*="scenario="]').href=path(selected.id,team,'operations');
  requestAnimationFrame(align);
  targets.replaceChildren(el('h2','','مرجع مستند'),link(name,url),el('p','',room(team).about),link('دیدن فضا روی پلان',floor+'&team='+team));
  detail.replaceChildren(el('h2','',selected.title),el('strong','',selected.status),el('p','',selected.evidence||selected.question),link('نمودار و فایل BPMN',path(selected.id,team,'studio')),link('بازپخش تصمیم',path(selected.id,team,'operations')));
 }
 for(const m of match){
  const b=button(label(m),()=>{selected=m;render();history.replaceState(null,'',network(team)+'&flow='+m.id);if(innerWidth<760)detail.scrollIntoView({block:'nearest'})});
  b.dataset.id=m.id;flows.append(b);
 }
 render();root.append(graph,detail);new ResizeObserver(align).observe(graph);document.fonts.ready.then(align);
}
async function show(root,mode){
 root.classList.add('buy');
 const res=await fetch('/procurement/index.json?v=3');
 if(!res.ok)throw Error('index');
 const {models}=await res.json();
 const id=qs.get(mode==='operations'?'scenario':'flow');
 const m=models.find(t=>t.id===id)||models[0];
 const team=m.rooms.includes(qs.get('team'))?qs.get('team'):m.rooms[0];
 if(mode==='network')return networkView(root,models,room(qs.get('team'))?.id||team);
 bar(root,mode,team,m);
 const head=el('div','buy-head');
 head.append(el('h1','',m.title),link('دریافت BPMN 2.0','/procurement/'+m.id+'.bpmn'));
 head.lastChild.download=m.id+'.bpmn';
 const filters=el('div','buy-filters');
 function filter(key,active){
  const entries=models.filter(t=>!key||t.rooms.includes(key));
  const flowList=select('فرایند',entries.map(t=>[t.id,label(t)]),active,key2=>jump(path(key2,key||models.find(t=>t.id===key2).rooms[0],mode)));
  if(!active){const s=flowList.querySelector('select');s.add(new Option('انتخاب فرایند',''),0);s.value='';s.options[0].disabled=true}
  return flowList;
 }
 const key=qs.has('team')?team:'';
 const group=select('فضای کاری',[['','همهٔ فضاها'],...groupOptions],key,k=>{
   const opts=filter(k,(!k||m.rooms.includes(k))?m.id:'');
   filters.children[1].replaceWith(opts);
   if(k)jump(path(models.find(t=>t.id===m.id&&t.rooms.includes(k))?.id||models.find(t=>t.rooms.includes(k)).id,k,mode));
 });
 filters.append(group,filter(key,m.id));
 const frame=el('div','buy-frame'),board=el('div','buy-board'),info=el('div','buy-info');
 board.tabIndex=0;board.setAttribute('aria-label','نمودار قابل پیمایش، از راست به چپ');
 const steps=el('div','buy-steps'),note=el('div','buy-current'),runner=el('div','buy-run');
 note.setAttribute('aria-live','polite');
 const motions=mode==='operations';
 const scene=el('div','buy-scene');
 if(motions){mapScene(scene,team);frame.append(scene);scene.setAttribute('aria-label','رابطهٔ نقش‌ها با فضای انتخاب‌شده')}
 else frame.append(board);
 frame.append(note);
 root.append(head);
 if(m.evidence)root.append(el('p','',m.evidence));
 root.append(filters,runner,frame,steps);
 const nodes=await diagram(board,m,k=>{stop();if(['hold','pending'].includes(k))branch=1;if(['accept','done'].includes(k))branch=0;set(sequence().indexOf(k))});
 head.lastChild.href=nodes.download;
 let branch=Number(qs.get('branch')==='1'),index=0,timer=null;
 const sequence=()=>['start','define','verify','gate',...(branch?['hold','pending']:['accept','done'])];
 const prev=button('قبلی',()=>{stop();set(index-1)}),next=button('بعدی',()=>{stop();set(index+1)});
 const play=button('پخش',()=>{if(timer){stop();return}if(index===5)set(0);play.textContent='مکث';timer=setInterval(()=>{set(index+1);if(index===5)stop()},3200)});
 const slider=el('input');slider.type='range';slider.min=0;slider.max=5;slider.step=1;slider.setAttribute('aria-label','گام فرایند');
 slider.oninput=()=>{stop();set(+slider.value)};
 const branchMenu=select(m.evidence?m.steps[2].split('|')[0]:'پاسخ به تصمیم',[['0','بله'],['1','خیر']],String(branch),v=>{stop();branch=+v;set(3)});
 runner.append(branchMenu,prev,play,next,slider);
 const buttons=Array.from({length:6},(_,i)=>button('',()=>{stop();set(i)}));steps.append(...buttons);
 function stop(){clearInterval(timer);timer=null;play.textContent='پخش'}
 function set(i){
  const route=sequence();
  index=Math.max(0,Math.min(5,i||0));
  const key=route[index],n=nodes.get(key);
  branchMenu.querySelector('select').value=String(branch);
  slider.value=index;prev.disabled=!index;next.disabled=index===5;
  for(const [k,{g}] of nodes)g.setAttribute('aria-pressed',String(k===key));
  for(const line of board.querySelectorAll('[data-wire]'))line.classList.toggle('lit',line.dataset.wire===route[index-1]+'_'+key);
  buttons.forEach((b,j)=>{b.textContent=fa(j+1)+' · '+nodes.get(route[j]).name;b.setAttribute('aria-pressed',String(index===j))});
  note.replaceChildren(el('strong','',fa(index+1)+' از ۶ · '+n.lane),el('h2','',n.name),el('p','',n.note||(m.evidence?(index===0?m.evidence:m.steps[branch+3].split('|')[1]):index===0?'مسیر با این رویداد آغاز می‌شود.':branch?'پایان این شاخه به معنی رفع مسئله نیست.':'نتیجهٔ این شاخه برای بازبینی ثبت می‌شود.')),el('small','',m.status));
  if(motions){
   scene.querySelector('.buy-lanes')?.remove();
   const lanes=el('div','buy-lanes');
   for(const l of m.lanes){const tag=el('span','',l);if(l===n.lane)tag.className='active';lanes.append(tag)}
   scene.append(lanes);
   // Role hand-off, not a physical route. No assignment to a specific seat.
   const plane=scene.querySelector('svg');
   plane.querySelector('.buy-pointer')?.remove();
   const p=draw(plane,'g',{class:'buy-pointer'});
   const [x,y]=plane.dataset.anchor.split(',').map(Number),dest=[10,0,-10][m.lanes.indexOf(n.lane)];
   const curve=draw(p,'path',{d:'M'+x+','+y+' Q'+x+',9 '+dest+',11',fill:'none',stroke:'#ffca8b','stroke-width':.17,'stroke-dasharray':'.42 .24'});
   draw(p,'circle',{cx:dest,cy:11,r:.46,fill:'#ffbd6f',stroke:'#333','stroke-width':.09});
   if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
    const token=draw(p,'circle',{r:.32,fill:'white'});
    const motion=draw(token,'animateMotion',{path:curve.getAttribute('d'),dur:'.82s',fill:'freeze',begin:'indefinite'});
    motion.beginElement?.();
   }
  }
  if(board.isConnected&&board.scrollWidth>board.clientWidth){
   const r=n.g.getBoundingClientRect(),b=board.getBoundingClientRect();
   board.scrollBy({left:r.left+r.width/2-b.left-b.width/2,behavior:'instant'});
  }
  const u=new URL(location.href);
  u.searchParams.set('branch',branch);u.searchParams.set('step',index+1);
  history.replaceState(null,'',u);
 }
 set(Math.trunc(+qs.get('step'))-1);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 addEventListener('hashchange',stop);addEventListener('pagehide',stop);
 if(motions){root.insertBefore(el('p','','خط‌چین نقش هر گام را به فضای انتخاب‌شده وصل می‌کند. جای افراد و مسیر رفت‌وآمد مشخص نشده است.'),steps);const more=el('details');more.append(el('summary','','نمایش نمودار تصمیم'),board);root.append(more)}
 const [name,url]=ref[m.ref];
 info.append(el('h2','','نیاز به تأیید'),el('p','',m.question),el('p','','شاخص پیشنهادی · '+m.kpi),
  link('مرجع مستند · '+name,url),link('دفتر شناخت','/studio/#docs'));
 if(m.evidence){
   info.append(link('ارتباط با واحدها',net+m.id),link('فروش و پیگیری‌ها','/sales/?view=research'));
   if(m.id==='buy-demand')info.append(link('شارژ از دپو',ref.replenishment[1]),link('بررسی رسوب',path('buy-stagnant',team,mode)));
   if(m.next)info.append(link('در صورت نیاز · مقایسهٔ منابع',path(m.next,team,mode)));
   else info.append(link('بازگشت به تشخیص نیاز',path('buy-demand',team,mode)));
 }
 root.append(info);
}
export function mount(root,mode){
 show(root,mode).catch(err=>{
  console.error(err);
  root.replaceChildren(el('p','','دریافت الگو کامل نشد. اتصال را بررسی و دوباره تلاش کنید.'),button('تلاش دوباره',()=>location.reload()),link('بازگشت به پلان',floor));
 });
}
