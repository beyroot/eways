// R09 playback adapter. The BPMN generator owns names, lanes, outcomes and evidence.
// Only the selected team's anchor is physical. Peers are diagram symbols, not rooms.
import {teams,supplyVolumes} from '/assets/supply-p3.js?v=2';
const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const floorX=116;
const peers={
  bi:'گزارش BI', sales:'فروش', inventory:'موجودی', need:'نیاز تأمین', receipt:'نتیجهٔ دریافت',
  cause:'علت رسوب', remedy:'راهکار موردی', auction:'مزایده', market:'قیمت بازار',
  terms:'شرایط منابع', company:'منبع شرکتی', individual:'منبع شخصی', spec:'مشخصات کالا',
  evidence:'شواهد منبع', supplier:'تأمین‌کننده', quotes:'گزینه‌های تأمین',
  draft:'پیش‌نویس', authority:'حدود اختیار', warehouse:'انبار', revision:'بازنگری',
  quality:'سوابق کیفیت', record:'سابقهٔ منبع', range:'سبد کالا', price:'قیمت و موجودی',
  content:'پیام آفر', capacity:'توان اجرا', staff:'ستاد فروش', campaign:'درخواست آفر',
  catalog:'کاتالوگ', variation:'تنوع کالا', listing:'دادهٔ عرضه', owner:'پیگیری داده',
  order:'وضعیت سفارش', ready:'آمادگی بسته', pickup:'باجهٔ همکف', support:'پشتیبانی',
  feedback:'بازخورد', issue:'شرح مسئله', product:'محصول فرفره', result:'نتیجهٔ اصلاح'
};
// Slots: start, definition, verification, decision, yes, no. Final event holds its result.
// Arrows depict information, a referral (!) or a prepared package (*). No invented calls.
const paths={
 'buy-demand':['bi>team','team','inventory>team','team','team>need','team'],
 'buy-stagnant':['inventory>team','cause>team','remedy>team','team','!team>auction','team>remedy'],
 'buy-quote':['need>team','market>team','terms>team','team','company>team','individual>team'],
 'buy-source':['need>team','team>spec','evidence>team','team','team>quotes','!team>supplier'],
 'buy-po':['quotes>team','team>draft','authority>team','team','!team>warehouse','team>revision'],
 'buy-review':['receipt>team','quality>team','terms>team','team','team>record','!team>supplier'],
 'buy-range':['range>team','variation>team','price>team','team','!team>sales','team>revision'],
 'buy-campaign':['campaign>team','team>content','capacity>team','team','!team>staff','team>revision'],
 'buy-catalog':['catalog>team','variation>team','price>team','team','team>listing','!team>owner'],
 'buy-order':['order>team','order>team','ready>team','team','*ready>pickup','!team>support'],
 'buy-feedback':['feedback>team','team>issue','issue>team','team','result>team','!team>support']
};
function route(spec){
 const channel=spec.startsWith('!')?'ticket':spec.startsWith('*')?'goods':'data';
 return {channel,path:spec.replace(/^[!*]/,'').split('>').map(k=>'p-'+k)};
}
function optionList(select,values,value,onChange){
 select.replaceChildren(...values.map(([id,name])=>new Option(name,id)));
 select.value=value;
 select.onchange=()=>onChange(select.value);
}
export async function purchasePlayer(){
 const response=await fetch('/procurement/index.json?v=3');
 if(!response.ok)throw Error('procurement index');
 const {models}=await response.json();
 const model=models.find(m=>m.id===params.get('scenario'));
 if(!model||!paths[model.id])throw Error('unknown process');
 const team=teams.find(t=>t.id===params.get('team')&&model.rooms.includes(t.id))||teams.find(t=>t.id===model.rooms[0]);

 const names=model.steps.map(s=>s.split('|'));
 const lanes=model.lanes;
 const teamName=team.short;
 const positions={'p-team':[floorX+team.x,team.z,teamName,'sales']};
 // Use only the ports needed for this model. Keep annotation symbols outside the plate.
 const active=paths[model.id].map(route);
 if(model.id==='buy-demand'){
  const signal=params.get('source')==='sales'?'sales':'bi';
  active[0]=route(signal+'>team');
  const label=document.createElement('label');
  label.textContent='آغاز';
  const input=document.createElement('select');
  input.id='purchaseSignal';
  label.append(input);
  $('purchaseInputs').append(label);
  optionList(input,[['bi','گزارش روزانهٔ BI'],['sales','اعلام کمبود فروش']],signal,v=>{
   params.set('source',v);params.set('step',1);params.delete('offset');
   location.assign('?'+params);
  });
 }
 const ids=[...new Set(active.flatMap(s=>s.path))].filter(k=>k!=='p-team');
 ids.forEach((id,i)=>{
  const dir=team.x<0?-1:1;
  positions[id]=[floorX+dir*(12-i*5.9),Math.sign(team.z)*9.7,peers[id.slice(2)],'external'];
 });
 const variants=[0,1].map(b=>{
  const action=names[3+b],role=lanes[b?2:0],handoff=active[4+b];
  return {name:(b?'خیر':'بله')+' · '+action[0],steps:[
   {...handoff,role,title:action[0],text:action[1]},
   {path:[handoff.path.at(-1)],channel:handoff.channel,role,title:model.ends[b],text:action[1]}
  ]};
 });
 const scenario={name:model.title,rule:[model.evidence,model.question,'مسیرها نمادین‌اند. هیچ سفارش یا پیامی ثبت نمی‌شود.'].filter(Boolean).join(' '),variants,
  steps:[{...active[0],role:lanes[0],title:model.trigger,text:model.evidence||'این سناریو برای بررسی پیشنهاد شده و به تأیید واحد نیاز دارد.'},
  ...names.slice(0,3).map(([title,text],i)=>({...active[i+1],role:lanes[i?1:0],title,text}))]};
 const navigate=(id,room)=>location.assign('/operations/?scenario='+id+'&team='+room+
  (id===model.id?'&branch='+params.get('branch')+'&step='+params.get('step')+
    (params.has('offset')?'&offset='+encodeURIComponent(params.get('offset')):'')+
    (params.get('source')==='sales'?'&source=sales':''):''));
 optionList($('purchaseFlow'),models.map(m=>[m.id,(m.evidence?'گزارش‌شده':'پیشنهادی')+' · '+m.title]),model.id,id=>{
  const choices=models.find(m=>m.id===id).rooms;
  navigate(id,choices.includes(team.id)?team.id:choices[0]);
 });
 optionList($('purchaseTeam'),model.rooms.map(id=>[id,teams.find(t=>t.id===id).short]),team.id,id=>navigate(model.id,id));
 const source=$('purchaseStatus');
 source.textContent=model.status;
 source.dataset.reported=String(!!model.evidence);
 $('purchaseInputs').hidden=false;
 $('scenario-title').hidden=true;
 $('scenarios').hidden=true;
 $('salesBranch').parentElement.firstChild.textContent=names[2][0];
 $('floorLink').href='/?warehouse=510&zone=supply-p3&team='+team.id;
 $('atlasLink').href='/network/?scope=buy&team='+team.id+'&flow='+model.id;
 if(model.evidence){
  const link=document.createElement('a');
  link.id='processNetwork';
  link.href='/network/?node='+model.id;
  link.textContent='شبکهٔ فرایندها';
  $('purchaseLinks').append(link);
 }
 $('purchaseLinks').hidden=false;
 $('purchaseLegend').hidden=false;
 $('purchaseLegend').textContent=model.status+' · نقاط بیرونی نمادین‌اند. داده‌ها زنده نیستند.';
 document.body.classList.add('purchase');
 document.title=model.title+' | بازپخش ایویز';
 const intro=document.querySelector('.intro');
 intro.querySelector('h1').textContent='بازپخش خرید و هم‌طبقه‌ها';
 intro.querySelector('.note').hidden=true;
 intro.querySelector('.buy-switch').hidden=true;
 const step=Number(params.get('step'));
 const start=Number.isInteger(step)&&step>=1&&step<=6?step:1;
 const offset=Number(params.get('offset'));
 const validOffset=offset>0&&(offset<4||offset===4&&start===6)?offset:0;
 const viewport=document.querySelector('.viewport');
 const caption=document.createElement('div');
 caption.className='purchase-caption';
 viewport.querySelector('.play-readout').before(caption);
 $('steps').addEventListener('click',event=>{
  if(event.detail&&event.target.closest('button')&&matchMedia('(max-width:860px)').matches)
   viewport.scrollIntoView({block:'start',behavior:'instant'});
 });
 const clockFormat=new Intl.NumberFormat('fa-IR',{minimumFractionDigits:1,maximumFractionDigits:1});
 let last='',tick=-1;
 function sync(index,time,selected,step,playing){
  const key=[index,selected].join('/');
  if(key!==last){
   last=key;tick=-1;
   caption.textContent=step.title;
   const pair=step.path.map(id=>positions[id][2]);
   $('purchaseRoute').textContent=pair.length===1?'تمرکز بر '+pair[0]:pair[0]+' ← '+pair[1];
   $('purchaseRoute').hidden=false;
   $('benchLink').href='/studio/?flow='+model.id+'&team='+team.id+'&branch='+selected+'&step='+(index+1)+(params.get('source')==='sales'?'&source=sales':'')+'#process';
  }
  const elapsed=Math.floor(time*10)/10;
  if(elapsed!==tick){
   tick=elapsed;
   $('clock').textContent=clockFormat.format(elapsed)+' از ۲۴ ثانیه';
   $('time').setAttribute('aria-valuetext',$('clock').textContent+' · '+step.title);
  }
  if(playing&&time<24&&params.get('step')===String(index+1))return;
  params.set('team',team.id);params.set('step',index+1);params.set('branch',selected);
  const fraction=playing&&time<24?0:Math.floor((time-index*4)*100+1e-7)/100;
  if(fraction)params.set('offset',fraction);else params.delete('offset');
  const next='?'+params;
  if(location.search!==next)history.replaceState({},'',next);
 }
 function scenery(view,group){
  supplyVolumes(({x,y,z,w,h,d,color,kind,id})=>{
   if(kind==='glass')return;
   view.box(group,w,h,d,floorX+x,y,z,kind==='pad'&&id===team.id?0xffc280:parseInt(color.slice(1),16));
  });
  const markers={};
  for(const id of ids){
   const [x,z]=positions[id];
   markers[id]=[view.box(group,2.8,.16,1.7,x,0,z,0x345367),view.box(group,2.65,.05,1.55,x,.1,z,0x81c9ec)];
  }
  return visible=>{for(const [id,meshes] of Object.entries(markers))for(const mesh of meshes)mesh.visible=visible.has(id)};
 }
 return {floorX,scenario,positions,teamName,scenery,sync,start:(start-1)*4+validOffset};
}
