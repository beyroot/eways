import {teams,supplyLevel,supplyVolumes} from './supply-p3.js?v=1';
export {teams,supplyLevel};
export const supplyUnit=Object.freeze({
 id:'procurement', name:'واحد خرید',scope:'تأمین کالا', building:'510', level:supplyLevel.id,
 groups:teams, references:[
   {flow:'intake',name:'مغایرت جدی در ورود کالا',summary:'در موارد جدی یا پذیرش تعهدآور، کارگروه خرید و تأمین دربارهٔ تأیید یا رد تصمیم می‌گیرد. مغایرت‌های عادی با مسئول انبار است.'},
   {flow:'sales-news',name:'اطلاع‌رسانی آفرهای فروش',summary:'کارگروه‌ها در هماهنگی آفرها مشارکت دارند. در نمودار فعلی، مارکتینگ و انبار اطلاعات کالا را به فروش می‌دهند و ستاد اطلاعیه را منتشر می‌کند. گام دقیق خرید هنوز مشخص نیست.'}
 ]
});
function element(tag,content){
 const el=document.createElement(tag);
 if(content)el.textContent=content;
 return el;
}
export function showSupply(panel,id,choose){
 const unit=supplyUnit;
 if(!panel.querySelector('[data-unit="procurement"]')){
   const section=element('section');
   section.dataset.unit=unit.id;
   section.setAttribute('aria-label',unit.name);
   section.append(element('h2',unit.name),element('p',unit.scope+' در ایویز بر عهدهٔ این واحد مستقل است. سه کارگروه آن در طبقهٔ سوم ساختمان ۵۱۰ مستقرند.'));
   const nav=element('div');
   nav.setAttribute('role','group');
   nav.setAttribute('aria-label','انتخاب کارگروه');
   for(const team of unit.groups){
     const b=element('button',team.name);
     b.type='button';
     b.dataset.team=team.id;
     b.onclick=()=>choose(team.id);
     nav.append(b);
   }
   const note=element('p','جانمایی گروه‌ها، مرز اتاق‌ها و تعداد صندلی‌ها شماتیک‌اند.');
   const focus=element('p');
   focus.className='supply-note';
   section.append(nav,focus,note,element('h3','ارتباط‌های بین‌واحدی'));
   for(const ref of unit.references){
     const a=element('a',ref.name+' ←');
     a.href='/studio/?flow='+ref.flow+'#process';
     section.append(a,element('p',ref.summary));
   }
   panel.replaceChildren(section);
 }
 const selected=unit.groups.find(team=>team.id===id);
 for(const button of panel.querySelectorAll('[data-team]'))button.setAttribute('aria-pressed',String(button.dataset.team===id));
 panel.querySelector('.supply-note').textContent=selected?
  'کارگروه '+selected.name+' · حدود اختیار و مراحل کار داخلی این گروه هنوز ثبت نشده است.':
  'برای دیدن میزها یک گروه را انتخاب کنید. با انتخاب دوباره به نمای کامل برگردید.';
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
   title(plan,0,5.98,'راهرو');
   for(const team of teams){
     const group=node('g',{'data-supply-team':team.id,tabindex:0,role:'button','aria-label':team.name},plan);
     node('rect',{x:team.x-4.18,y:-6.59,width:8.36,height:9.84,fill:'transparent','stroke-width':.33},group);
     node('rect',{x:team.x-3.6,y:.82,width:7.2,height:1.78,rx:.3,fill:'#183446'},group);
     title(group,team.x,2.04,team.name);
     group.onclick=()=>choose(team.id);
     group.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(team.id)}};
   }
 }
 for(const group of panel.querySelectorAll('g'))group.setAttribute('aria-pressed',String(group.dataset.supplyTeam===id));
}
