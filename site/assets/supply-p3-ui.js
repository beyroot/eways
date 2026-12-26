import {teams,supplyLevel,supplyVolumes} from './supply-p3.js?v=2';
export {teams,supplyLevel};
const link=(href,text)=>{const a=element('a',text);a.href=href;return a};
const rooms=[...teams];
export const supplyUnit=Object.freeze({id:'procurement',name:'واحد خرید',building:'510',level:supplyLevel.id,
 groups:rooms.filter(t=>!['marketing','b2c'].includes(t.id)),neighbours:rooms.filter(t=>['marketing','b2c'].includes(t.id))});
function element(tag,content){
 const el=document.createElement(tag);
 if(content)el.textContent=content;
 return el;
}
export function showSupply(panel,id,choose){
 if(!panel.querySelector('[data-unit="procurement"]')){
   const section=element('section');
   section.dataset.unit=supplyUnit.id;
   section.setAttribute('aria-label',supplyUnit.name);
   section.append(element('h2','واحد خرید و هم‌طبقه‌ها'),element('p','تأمین کالا در طبقهٔ سوم ۵۱۰ · هر گروه محصول مدیر محصول دارد. مارکتینگ و فرفره در همین طبقه‌اند.'));
   const nav=element('div');
   nav.setAttribute('role','group');
   nav.setAttribute('aria-label','انتخاب فضای کاری');
   for(const team of rooms){
     const b=element('button',team.id==='corporate'?'جانبی شرکتی':team.short);
     b.type='button';b.dataset.team=team.id;b.setAttribute('aria-label',team.name);
     b.onclick=()=>choose(team.id);nav.append(b);
   }
   const detail=element('div');detail.className='supply-note';
   section.append(nav,detail,element('p','جانمایی، مرزها و صندلی‌ها شماتیک‌اند. فقط ظرفیت پنج‌نفرهٔ جانبی شرکتی قطعی است.'),element('div'));
   panel.replaceChildren(section);
 }
 const t=rooms.find(t=>t.id===id),key=t?.id||'';
 for(const button of panel.querySelectorAll('[data-team]'))button.setAttribute('aria-pressed',String(button.dataset.team===id));
 const note=panel.querySelector('.supply-note');
 note.replaceChildren(element('strong',t?.name||'شش فضای کاری و یک راهروی اصلی'),element('p',t?.about||'گوشی و لوازم جانبی اورجینال، جانبی و قاب و گلس سه گروه اصلی‌اند. یک فضا را انتخاب کنید و با انتخاب دوباره به پلان برگردید.'));
 const links=note.parentElement.lastElementChild;
 links.replaceChildren();
 const catalog=element('div');
 catalog.className='floor-catalog';
 links.append(catalog);
 // This panel is replaced each time a room changes. Never append stale results to a new room.
 loadCatalog().then(({models})=>{
   const visible=models.filter(m=>!key||m.rooms.includes(key));
   for(const reported of [true,false]){
     const entries=visible.filter(m=>Boolean(m.evidence)===reported);
     if(!entries.length)continue;
     catalog.append(element('h3',entries[0].status));
     for(const m of entries){
       const row=element('div'),tail=key?'&team='+key:'';
       const play=link('/operations/?scenario='+m.id+tail,'بازپخش');
       play.setAttribute('aria-label','بازپخش '+m.title);
       row.append(link('/studio/?flow='+m.id+tail+'#process',m.title),play);
       catalog.append(row);
     }
   }
 }).catch(()=>catalog.append(link('/operations/?scenario=buy-demand','تلاش دوباره در بازپخش خرید')));
 links.append(element('h3','مسیرهای مرتبط'));
 if(key==='b2c')links.append(link('/pickup/?via=ferfere','تحویل حضوری فرفره در همکف ←'),link('https://ferfere.com/','فروشگاه رسمی فرفره ←'));
 else{
   if(key!=='marketing')links.append(link('/studio/?flow=intake#process','مغایرت جدی در ورود کالا ←'),element('p','مورد عادی با مسئول انبار است. موارد جدی یا تعهدآور به کارگروه خرید و تأمین ارجاع می‌شوند.'));
   links.append(link('/studio/?flow=sales-news#process','اطلاع‌رسانی آفرهای فروش ←'));
 }
 links.append(link('/network/?node='+({b2c:'ferfere',marketing:'marketing'}[key]||'procurement'),'ارتباط با واحدها ←'),
 link('/studio/#docs','دفتر شناخت و پرسش‌ها ←'));
}
export function fallbackSupply(panel,id,choose){
 const ns='http://www.w3.org/2000/svg';
 function node(type,attrs,parent,title){
   const el=document.createElementNS(ns,type);
   for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
   if(title)el.textContent=title;
   parent.append(el);return el;
 }
 if(!panel.firstChild){
   const plan=node('svg',{viewBox:'-14 -8 28 16',role:'group','aria-label':'پلان شماتیک طبقهٔ سوم'},panel);
   supplyVolumes(({x,z,w,d,color,kind})=>{
     if(kind==='glass')return;
     node('rect',{x:x-w/2,y:z-d/2,width:w,height:d,fill:color},plan);
   },false);
   function title(parent,x,y,name){
     node('text',{x,y,'font-size':1.03,'text-anchor':'middle','font-weight':'700',fill:'white'},parent,name);
   }
   title(plan,0,.32,'راهرو');
   for(const team of teams){
     const group=node('g',{'data-supply-team':team.id,tabindex:0,role:'button','aria-label':team.name},plan);
     node('rect',{x:team.x-team.w/2+.1,y:team.z-2.8,width:team.w-.2,height:5.6,fill:'transparent','stroke-width':.33},group);
     node('rect',{x:team.x-team.w*.42,y:team.z-.89,width:team.w*.84,height:1.78,rx:.3,fill:'#183446'},group);
     title(group,team.x,team.z+.36,team.short);
     group.onclick=()=>choose(team.id);
     group.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(team.id)}};
   }
 }
 for(const group of panel.querySelectorAll('g'))group.setAttribute('aria-pressed',String(group.dataset.supplyTeam===id));
}

let catalogPromise;
function loadCatalog(){
 return catalogPromise??=fetch('/procurement/index.json?v=3').then(r=>{
   if(!r.ok)throw Error('index');
   return r.json();
 }).catch(err=>{catalogPromise=null;throw err});
}
