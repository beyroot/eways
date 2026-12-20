const $ = selector => document.querySelector(selector);
const icons = {
  pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  down:'m6 9 6 6 6-6',
  heart:'M12 21 3.5 12.2C-1.5 6.4 6.3-.7 12 5.7 17.7-.7 25.5 6.4 20.5 12.2Z',
  search:'M18.5 10.5a8 8 0 1 1-16 0 8 8 0 0 1 16 0M16.5 16.5l5 5',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  wave:'M2 11v2M6 7v10M10 2v20M14 6v12M18 9v6M22 11v2',
  spark:'M10 4Q11 13 19 13Q11 14 10 22Q9 14 1 13Q9 12 10 4ZM19 2v6M16 5h6',
  truck:'M2 17V5h13v12H9m6-9h4l3 5v4h-1M4 17H2m7 1a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0m12 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0',
  undo:'M4 9h11a6 6 0 0 1 0 12H9M9 4 4 9l5 5',
  close:'M6 6l12 12M18 6 6 18',
  house:'M3 10 12 3l9 7v11h-6v-7H9v7H3z'
};
const icon = type => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${icons[type]}"/></svg>`;
document.querySelectorAll('[data-icon]').forEach(el => el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)));
const cats = [
  ['موبایل','0-5','گوشی-موبایل','#e7efff'],
  ['هدفون','1-5','هدفون-هدست-هندزفری','#ffecda'],
  ['ساعت هوشمند','2-0','ساعت-هوشمند','#daf7f1'],
  ['پاوربانک','3-0','پاوربانک','#f3eaff'],
  ['اسپیکر','4-4','اسپیکر-2','#ffebed'],
  ['لپ‌تاپ','5-1','لپ-تاپ','#e0f3ff']
];
$('.cats').innerHTML=cats.map(([name,img,slug,color],i)=>`<button data-category="${i}" aria-pressed="false"><span style="background:${color}"><img src="${img}.webp" alt=""></span>${name}</button>`).join('');
const query=$('#query'), dialog=$('dialog'), grid=$('#grid'), browse=$('#browse'), more=$('#more');
const cities=['تهران','کرج','اصفهان','شیراز','مشهد','تبریز','رشت','قم','اهواز','سایر شهرها'];
let saved=new Set(), city='', mode='home', detail=null;
try {saved=new Set(JSON.parse(localStorage.getItem('favoriteIds') || '[]'))}catch{}
const normalize = s=>s.toLowerCase().replace(/[ي]/g,'ی').replace(/ك/g,'ک').replace(/[۰-۹]/g,x=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(x)).replace(/[\s\u200c-]/g,'');
function show(view, scroll=true){
 mode=view;
 let list=products, title='منتخب فرفره';
 if (view!=='search') query.value='';
 browse.hidden=true;
 more.hidden=false;
 more.textContent=view==='home'?'نمایش همه':'پاک کردن فیلتر';
 if(view==='home') list=products.slice(0,10);
 if(view==='all'){title='همهٔ کالاهای منتخب';more.textContent='نمایش کمتر'}
 if(view==='saved'){title='علاقه‌مندی‌ها';list=list.filter(p=>saved.has(p.id));more.textContent='همهٔ کالاها'}
 if(typeof view==='number'){
  title=cats[view][0];
  list=list.filter(p=>Number(p.id[0])===view);
  browse.href='https://ferfere.com/category/'+cats[view][2];
  browse.textContent='همهٔ محصولات این دسته در فرفره';
  browse.hidden=false;
 }
 if(view==='search'){
  title='نتایج جستجو';
  const terms=query.value.trim().split(/\s+/).map(normalize);
  list=list.filter(p=>terms.every(t=>normalize([p.title,p.name,p.model,cats[p.id[0]][0],cats[p.id[0]][2]].join(' ')).includes(t)));
  browse.href='https://ferfere.com/filtersearch?q='+encodeURIComponent(query.value.trim());
  browse.textContent='جستجو در فروشگاه اصلی فرفره';
  browse.hidden=false;
 }
 $('.hero').hidden=['search','saved'].includes(view);
 $('#heading').textContent=title;
 document.querySelectorAll('.cats button').forEach(el=>el.setAttribute('aria-pressed',Number(el.dataset.category)===view));
 grid.innerHTML=list.map(p=>`<article>
 <button class="fav" data-fav="${p.id}" aria-label="پسندیدن ${p.model}" aria-pressed="${saved.has(p.id)}">${icon('heart')}</button>
 <button class="product" data-id="${p.id}"><img src="${p.id}.webp" alt=""><strong>${p.name}</strong><bdi dir="ltr">${p.model}</bdi><span>مشاهده جزئیات</span></button>
 </article>`).join('')||`<p class="empty">${view==='saved'?'برای ذخیرهٔ یک کالا، قلب روی کارت آن را بزنید.':'در کالاهای منتخب نتیجه‌ای پیدا نشد.'}</p>`;
 if(scroll){$('#heading').focus({preventScroll:true});$('#products').scrollIntoView()}
}
const shipping=()=>city?`<b>ارسال به ${city} با ${city==='تهران'?'پیک':'پست'}</b><p>زمان تحویل و هزینهٔ ارسال برای این مقصد هنوز تأیید نشده‌اند.</p>`:'برای بررسی روش ارسال، شهر مقصد را انتخاب کنید.';
function openPanel(html){
 $('.body').innerHTML=html;
 if(!dialog.open)dialog.showModal();
 dialog.scrollTop=0;
 $('#dialog-title').focus({preventScroll:true});
}
function destination(){
 openPanel(`<h2 tabindex="-1" id="dialog-title">انتخاب شهر مقصد</h2>
 <div class="cities">${cities.map(c=>`<button aria-pressed="${city===c}" data-place="${c}">${c}</button>`).join('')}</div>
 <div class="notice" aria-live="polite">${shipping()}</div>
 <a href="https://ferfere.com/posting-methods" target="_blank" rel="noopener">روش‌های ارسال فرفره</a>
 <button class="primary" data-done>${detail?'بازگشت به کالا':'بستن و ادامه'}</button>`);
}
function showDetails(p){
 detail=p;
 openPanel(`<img class="large" src="${p.id}.webp" alt=""><h2 id="dialog-title" tabindex="-1">${p.title}</h2>
 <div class="notice">${shipping()} <button data-city>${city?'تغییر شهر':'انتخاب شهر'}</button></div>
 <a class="primary" href="${p.url}" target="_blank" rel="noopener">قیمت و موجودی در فرفره</a><button data-return>بازگشت به فهرست</button>`);
}
document.addEventListener('click',event=>{
 const el=event.target.closest('button,a');
 if(!el)return;
 const d=el.dataset;
 if('home' in d)show('home',false);
 if('all' in d)show('all',false);
 if('saved' in d)show('saved');
 if('category' in d)show(Number(d.category));
 if('id' in d)showDetails(products.find(p=>p.id===d.id));
 if('fav' in d){
  if(saved.has(d.fav))saved.delete(d.fav);else saved.add(d.fav);
  try{localStorage.setItem('favoriteIds',JSON.stringify([...saved]))}catch{}
  el.setAttribute('aria-pressed',saved.has(d.fav));
  if(mode==='saved'){show('saved',false);(grid.querySelector('button')||more).focus()}
 }
 if('city' in d)destination();
 if('place' in d){
  city=d.place;
  $('.city span').textContent=city;
  $('.notice').innerHTML=shipping();
  document.querySelectorAll('[data-place]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.place===city));
 }
 if('done' in d)detail?showDetails(detail):dialog.close();
 if('return' in d)dialog.close();
});
dialog.addEventListener('close',()=>detail=null);
dialog.addEventListener('click',e=>{if(e.target===dialog && !dialog.matches(':hover'))dialog.close()});
more.onclick=()=>show(['home','saved'].includes(mode)?'all':'home');
query.oninput=()=>show(query.value.trim()?'search':'home',false);
$('form[role=search]').onsubmit=e=>{e.preventDefault();show(query.value.trim()?'search':'all')};
show('home',false);
