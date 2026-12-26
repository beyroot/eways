// Diagram units only. No architectural dimensions, doors or personnel data.
const rooms = [
  {id:"manager",name:"مدیر فروش", box:[240,66,266,165], detail:"در بخش بالایی پلان، میان دو فضای کارشناسان فروش و بالاتر از کارشناسان ستادی."},
  {id:"left",name:"کارشناسان فروش",side:"سمت چپ",box:[12,12,202,428],detail:"فضای سمت چپ پلان، کنار مدیر فروش و کارشناسان ستادی. کارشناسان مرکز تماس در دو سمت، پیشنهادها و سفارش‌ها را پیگیری می‌کنند."},
  {id:"right",name:"کارشناسان فروش",side:"سمت راست",box:[532,30,204,361],detail:"فضای سمت راست پلان، بالاتر از سرپرست فروش. این بخش هم در تماس با مغازه‌داران و پیگیری سفارش فعالیت دارد."},
  {id:"staff",name:"کارشناسان ستادی",box:[240,255,266,182],detail:"ستاد در مرکز پلان، اطلاع‌رسانی عمومی و ارجاع تیکت‌های مغایرت را پی می‌گیرد."},
  {id:"supervisor",name:"سرپرست فروش",box:[532,417,204,183],detail:"پایین‌تر از فضای کارشناسان سمت راست، در بخش پایین و راست پلان."},
  {id:"neighbor",name:"فناوری اطلاعات",side:"واحد مجاور",box:[50,487,294,151],detail:"فضای مجاور در پایینِ سمت چپ پلان است و زیرمجموعهٔ فروش نیست."}
];
const el=id=>document.getElementById(id);
const scene=el('floorScene'), svg=el('architecture');
const defaultText=[el('focusTitle').textContent,el('focusBody').textContent];
let flat=matchMedia('(max-width:600px)').matches, selected=null;
const viewButtons=[...document.querySelectorAll('.switch button')];
function tab(id){
  const was=el('sales').dataset.tab;
  for(const button of viewButtons){
    const target=button.getAttribute('aria-controls');
    button.setAttribute('aria-pressed',target===id);
    el(target).hidden=target!==id;
  }
  el('sales').dataset.tab=id;
  if(was!==id)document.querySelector('.reading').scrollTop=0;
}
viewButtons.forEach(button=>button.onclick=()=>tab(button.getAttribute('aria-controls')));
function select(room,fromList=false){
  selected=room;
  tab('spaces');
  el('focusTitle').textContent=room ? [room.name,room.side].filter(Boolean).join('، ') : defaultText[0];
  el('focusBody').textContent=room ? room.detail : defaultText[1];
  const links=el('roomFlows');
  links.replaceChildren();
  for(const [path,title] of Object.entries(connections[room?.id] || {})){
    const a=document.createElement('a');
    a.href='/sales/flows/'+path+'/';a.textContent=title;
    links.append(a);
  }
  el('clear').disabled=!room;
  for(const b of document.querySelectorAll('[data-room]'))b.setAttribute('aria-pressed',String(b.dataset.room===room?.id));
  render();
  const smooth=matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth';
  if(fromList && matchMedia('(max-width:860px)').matches){
    document.querySelector('.plot').scrollIntoView({block:'start',behavior:smooth});
    room.pin.focus({preventScroll:true});
  }else if(!fromList)document.querySelector('.reading').scrollTop=0;
}
for(const room of rooms){
  for(const pin of [false,true]){
    const button=document.createElement('button');
    button.dataset.room=room.id;button.textContent=room.name;
    if(room.side){
      const sub=document.createElement(pin?'small':'span');
      sub.textContent=room.side;button.append(sub);
    }
    button.setAttribute('aria-label',[room.name,room.side].filter(Boolean).join('، '));
    button.onclick=()=>select(room,!pin);
    if(pin){el('callouts').append(button); room.pin=button;button.className=room.id}
    else el(room.id==='neighbor'?'nextDoor':'staffList').append(button);
  }
}
el('three').onclick=()=>{flat=false;render()};
el('flat').onclick=()=>{flat=true;render()};
el('clear').onclick=()=>{const pin=selected?.pin;select(null);pin?.focus({preventScroll:true})};
el('sales').addEventListener('keydown',e=>{if(e.key==='Escape'&&selected)select(null)});

// Orthographic projection, extruded slabs, wall returns and illustrative furniture.
// Label anchors share the same transform as the room underneath them.
function render(){
  const W=scene.clientWidth,H=scene.clientHeight;
  if(!W||!H)return;
  const small=W<510;
  const a=flat?0:small ? .12 : .255;
  const b=flat?0:small ? .15 : .44;
  const depth=flat?(small?1.12:1):small ? .99 : .75;
  const scale=Math.min((W-(small?9:48))/(766+640*b),(H-12)/(667*depth+750*a+(flat?0:74)));
  const point=(x,y,z=0)=>[W/2+scale*(x-374-(y-325)*b),H/2+scale*((y-325)*depth+(x-374)*a-(flat?0:z-17))];
  const path=(points,fill,stroke='none',width=1)=>'<polygon points="'+points.map(v=>point(...v).map(n=>n.toFixed(1)).join(',')).join(' ')+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'" stroke-linejoin="round"/>';
  const slab=(x,y,w,d,z,top,front,edge,base=0)=>{
    const X=x+w,Y=y+d;
    let s='';
    if(!flat){
      s+=path([[x,Y,base],[X,Y,base],[X,Y,z],[x,Y,z]],front);
      s+=path([[X,y,base],[X,Y,base],[X,Y,z],[X,y,z]],edge);
    }
    return s+path([[x,y,z],[X,y,z],[X,Y,z],[x,Y,z]],top);
  };
  function desk(x,y,w){
    let s=slab(x+4,y+6,w,43,1,'#788e9d','#788e9d','#788e9d');
    for(const dx of [4,w-11])s+=slab(x+dx,y+2,7,33,21,'#718491','#657887','#365268');
    s+=slab(x,y,w,40,24,'#e1b581','#b28159','#916444',21);
    s+=slab(x+w/2-17,y+8,34,4,45,'#344e61','#163144','#6c889c',24);
    s+=slab(x+w/2-13,y+21,26,9,26,'#405466','#324355','#2c3c49',24);
    s+=slab(x+10,y+18,13,16,26,'#fffcf5','#c5d4dd','#97aebb',24);
    return s;
  }
  function plant(x,y){
    let s=slab(x,y,19,19,18,'#45646b','#e5edf2','#899fa9');
    for(let j=0;j<7;j++){
      const t=j*6.283/7;
      const [u,v]=point(x+9+Math.cos(t)*9,y+10+Math.sin(t)*10,27+j%3*4);
      s+='<circle cx="'+u+'" cy="'+v+'" r="'+scale*(8+j%3)+'" fill="'+['#568d82','#36736c','#609f91'][j%3]+'"/>';
    }return s;
  }
  let html='';
  for(const r of rooms){
    const [x,y,w,h]=r.box,active=r===selected,adjacent=r.id==='neighbor',tall=h>300;
    const top=active?'#edcfad':adjacent?'#778995':'#adc4d4';
    const rim=active?'#ffac52':adjacent?'#9cacb7':'#ecf6fa';
    const ft=active?'#bd7332':'#627e92';
    html+='<g class="room '+(selected&&!active?'quiet':'')+'">';
    html+=slab(x,y,w,h,0,top,ft,'#415f76',-20);
    for(let j=44;j<w;j+=44)html+=slab(x+j,y,1,h,.1,'#1d435421','none','none');
    for(let k=44;k<h;k+=44)html+=slab(x,y+k,w,1,.1,'#1d435421','none','none');
    html+=slab(x,y,w,10,44,rim,ft,'#69869c');
    html+=slab(x,y,9,h,44,rim,ft,'#7895a8');
    html+=slab(x+w-9,y,9,h,25,rim,ft,'#59798f');
    if(!adjacent){
      if(!flat)for(let i=24;i<w-35;i+=36)html+=path([[x+i,y+10,31],[x+i+26,y+10,31],[x+i+26,y+10,12],[x+i,y+10,12]],'#365872');
      const dw=Math.min(w*.54,130);
      html+=desk(x+(w-dw)/2,y+(tall?47:28),dw);
      html+=plant(x+19,y+22);
      if(tall){
        html+=desk(x+(w-dw)/2,y+h-85,dw);
        html+=plant(x+w-40,y+h-46);
      }
    }
    html+=slab(x,y+h-8,w,8,6,rim,ft,'#42657c');
    html+='</g>';
    const [left,topY]=point(x+w/2,y+h*((tall || adjacent) ? .48 : .705),2);
    Object.assign(r.pin.style,{left:left+'px',top:topY+'px'});
  }
  svg.setAttribute('viewBox','0 0 '+W+' '+H);
  svg.innerHTML=html;
  el('flat').setAttribute('aria-pressed',flat);
  el('three').setAttribute('aria-pressed',!flat);
}
const calls={payment:'پرداخت ناموفق',call:'پیگیری تلفنی',claim:'تیکت مغایرت'};
const connections={left:calls,right:calls,manager:{claim:'جبران موردی'},staff:{refund:'لغو و برگشت وجه',payment:'پرداخت ناموفق',news:'اطلاع‌رسانی عمومی',claim:'تیکت مغایرت'}};
new ResizeObserver(render).observe(scene);
const params=new URLSearchParams(location.search);
select(rooms.find(r=>r.id===params.get('room')) || null);
if(params.get('view')==='research')tab('research');


// Public summaries refer to the existing six executable views, never a live order.
const paths=[
 ['order','ثبت سفارش و پرداخت موفق','مشتری در پنل سفارش می‌دهد. پس از پرداخت موفق، سفارش معتبر بدون تأیید دستی فروش به انبار می‌رود. کنترل انبار ۲ پیش از خروج سبد است. در ۵۱۰، سبد در فریز فیزیکی منتظر ادغام می‌ماند و کنترل دوم بعد از ادغام انجام می‌شود.'],
 ['payment','پیگیری پرداخت ناموفق','ستاد سه نوبت در روز فهرست را به مرکز تماس می‌دهد. کارشناس علت را از مشتری می‌پرسد. عدم پرداخت به معنی لغو نیست. خطای فنی با تیکت و تماس دوباره پس از رفع پیگیری می‌شود. ناموجودی واقعی رسیدگی موردی دارد. فقط پرداخت موفق به مسیر انبار برمی‌گردد.'],
 ['news','اطلاع‌رسانی و آفر روزانه','اطلاعات کالا با همکاری مارکتینگ، انبار و کارگروه‌ها به ستاد می‌رسد. ستاد بنر «شکار» را در گروه‌های واتس‌اپ به تفکیک دسته منتشر می‌کند. اطلاعیهٔ تغییر وضعیت ارسال مسیر عمومی جدا دارد. مسئول تأیید بنر هنوز روشن نیست.'],
 ['call','پیشنهاد و پیگیری تلفنی','کارشناسان دو سوی سالن بر اساس فیلترهای داشبورد با مغازه‌داران تماس می‌گیرند. سبد یا جایگزین قلم ناموجود پیشنهاد می‌شود. تخفیف و شرایط ارسال موردی‌اند. تماس لزوماً به سفارش نمی‌رسد.'],
 ['claim','مغایرت پس از تحویل','پشتیبانی تیکت را به ستاد و ستاد به بازبینی شواهد کنترل کیفیت می‌فرستد. اگر قلمی جا افتاده باشد، ستاد فروش را در جریان می‌گذارد. فروش به مشتری اطلاع می‌دهد و با انبار هماهنگ می‌کند. با ارسال بستهٔ تکمیلی و تکمیل اقلام تیکت بسته می‌شود. جبران موردی معمولاً با هماهنگی مدیر فروش است. اگر بسته‌بندی درست باشد، تحویل جداگانه و در صورت نیاز با پیمانکار بررسی می‌شود.'],
 ['refund','لغو و برگشت وجه','در مسیر لغو سفارش پرداخت‌شده، حذف یک قلم مجاز نیست. کل سفارش لغو می‌شود. به درخواست مشتری، ستاد پس از تأییدها اعتبار پنل را شارژ می‌کند یا پس از تطبیق اطلاعات پرداخت اولیه درخواست واریز را به مالی می‌دهد. زمان واریز و جزئیات تأییدها مشخص نیست.']
];
for(const [key,name,description] of paths){
 const item=document.createElement('details'),heading=document.createElement('summary'),p=document.createElement('p');
 heading.textContent=name;p.textContent=description;
 const links=document.createElement('nav');links.className='handoffs';
 for(const [label,url] of [['نمودار و فایل','/studio/?flow=sales-'+key+'#process'],['بازپخش','/operations/?scenario=sales-'+key],['شبکه','/network/?node=sales-'+key]]){
  const a=document.createElement('a');a.href=url;a.textContent=label;links.append(a);
 }
 item.append(heading,p,links);el('salePaths').append(item);
}
