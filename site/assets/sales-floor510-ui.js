import {officeRooms} from "./sales-floor510.js?v=5";
export function showOfficePanel(el, active, act) {
  const title = document.createElement("b");
  title.textContent="فروش · طبقهٔ اول ساختمان ۵۱۰";
  const text = document.createElement("p");
  text.className="note";
  text.textContent="جانمایی شماتیک است. یک فضا را برای دیدن نقش آن انتخاب کنید.";
  const places = document.createElement("div");
  places.className="office-role-grid";
  for(const room of officeRooms){
    const button=document.createElement("button");
    button.type="button"; button.dataset.salesRole=room.id; button.textContent=room.name;
    button.className="wide"; button.setAttribute("aria-pressed", String(active===room.id));
    button.onclick=()=>act(room.id);
    places.append(button);
  }
  const body = document.createElement("div");
  body.className="office-role-info";
  body.setAttribute("aria-live","polite");
  const room=officeRooms.find(r=>r.id===active);
  if(room){
    const name=document.createElement("strong"); name.textContent=room.name;
    const summary=document.createElement("p");summary.textContent=room.about;
    body.append(name,summary);
    for(let i=0;i<room.links.length;i+=2){
      const key=room.links[i+1], row=document.createElement("div");
      row.className="office-links";
      const flow=document.createElement("a"), play=document.createElement("a");
      flow.href="/studio/?flow=sales-"+key+"#process";flow.textContent=room.links[i];
      play.href="/operations/?scenario=sales-"+key;play.textContent="بازپخش";
      row.append(flow,play);body.append(row);
    }
  }
  const guide=document.createElement("a");guide.href="/sales/?view=research";guide.textContent="مستندات شناخت واحد فروش";
  guide.className="office-research";
  const studio=document.createElement("a");studio.href="/studio/?flow=sales-order#process";
  studio.textContent="هر شش فرایند فروش"; studio.className="wide";
  const bridge=document.createElement('div');
  bridge.className='office-role-info';
  const context=document.createElement('p');
  context.textContent='فروش می‌تواند کمبود کالا را به خرید اعلام کند. سفارش معتبر پرداخت‌شده مستقیماً وارد فرایند انبار می‌شود.';
  bridge.append(context);
  for(const [flow,label] of [['buy-demand','اعلام کمبود و بررسی خرید'],['fulfillment','برداشت و ارسال انبار']]){
    const row=document.createElement('div'),a=document.createElement('a');
    row.className='office-links';
    a.href='/studio/?flow='+flow+'#process';a.textContent=label;row.append(a);bridge.append(row);
  }
  guide.textContent='راهنمای فروش و ارتباط با واحدها';
  el.append(title,text,places,body,guide,bridge,studio);
}
