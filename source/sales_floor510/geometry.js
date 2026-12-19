/* +1 schematic. Coordinates preserve the approved drawing, not physical dimensions. */
export const officeLevel=Object.freeze({id:"sales-p1",n:"طبقهٔ اول (+۱) · فروش",c:"#efba7d"});
const common=["پیگیری پرداخت ناموفق","payment","پیشنهاد و پیگیری تلفنی","call","مغایرت پس از تحویل","claim"];
export const officeRooms=Object.freeze([
  {id:"manager",name:"مدیر فروش",short:"مدیر فروش",box:[111,590,111,330],tint:"#d3a571",about:"اتاق شیشه‌ای در امتداد بخش ستادی؛ هماهنگی رسیدگی جبرانی موردی در کنار تیم فروش.",links:["مغایرت پس از تحویل","claim"]},
  {id:"staff",name:"کارشناسان ستادی",short:"ستاد",box:[235,580,280,345],tint:"#b8c98f",about:"دو نوار پیوستهٔ چپ و راست، چسبیده به سطح داخلی شیشه؛ اطلاع‌رسانی، ارجاع تیکت و پیگیری پرداخت یا درخواست برگشت وجه.",links:["اطلاع‌رسانی عمومی","news","پیگیری پرداخت ناموفق","payment","مغایرت پس از تحویل","claim","لغو و برگشت وجه","refund"]},
  {id:"left",name:"کارشناسان فروش · یک سوی سالن",short:"فروش · سوی اول",box:[120,320,590,245],tint:"#85bad2",about:"میزهای پیوستهٔ کارشناسی در امتداد دیوار و سمت بیرونی شیشهٔ مشترک با ستاد.",links:common},
  {id:"right",name:"کارشناسان فروش · سوی دیگر سالن",short:"فروش · سوی دوم",box:[120,943,590,245],tint:"#86b9d2",about:"میزها به هم وصل‌اند و امتداد دیوار و شیشهٔ مشترک با ستاد را دنبال می‌کنند.",links:common},
  {id:"entry",name:"ورود به طبقه",short:"ورود",box:[719,679,44,54],tint:"#b7d6e7",about:"ورودی در سمت راست و ابتدای سالن است؛ آستانه و چارچوب ورودی آن را مشخص می‌کنند.",links:[]},
  {id:"communal",name:"میز سراسری آغاز سالن",short:"میز سراسری",box:[572,805,135,53],tint:"#d5b894",about:"میز بلند جمعی کنار ورودی است، جدا از نوارهای میز کارشناسان.",links:[]},
  {id:"supervisor",name:"سرپرست فروش",short:"سرپرست",box:[608,1124,35,118],tint:"#beacc6",about:"نقش فرایندی است؛ میز بزرگ‌تر در ابتدای سوی دوم سالن، با چرخش نود درجه و پشت به دیوار کنار ورودی قرار دارد.",links:[]}
]);
const sx=23.8/625,sz=13/925,px=x=>(x-388)*sx,pz=z=>(z-755)*sz;
export const officeBox=([x,z,w,h])=>[px(x+w/2),pz(z+h/2),w*sx,h*sz];
// Native 510 cap uses the same 27 × 14 envelope as its basement tiers.
export const salesFootprint=Object.freeze([[-10.8,-7],[13.5,-7],[13.5,7],[-10.8,7],[-10.8,-2.4],[-13.5,-4.7],[-10.8,-7]]);
const raw=(x,z)=>[388+x/sx,755+z/sz];
const row=(id,points,counts,face)=>({id,points:points.map(v=>raw(...v)),counts,face});
// Common openings repeat the same 1.24-unit architectural gap and frame.
const doorOffset=.62;
const salesDoor={x:9.65,z:4.70};
const managerDoor={x:-6.05,z:0};
const crossDivider=(x,z,a,b)=>[[[x,a],[x,z-doorOffset]],[[x,z+doorOffset],[x,b]]];
const dividers=[
  [[-10.72,-2.43],[salesDoor.x,-2.43]],
  [[-10.72,2.43],[salesDoor.x,2.43]],
  [[-10.72,-2.43],[-10.72,2.43]],
  ...crossDivider(managerDoor.x,managerDoor.z,-2.43,2.43),
  ...crossDivider(salesDoor.x,-salesDoor.z,-7,-2.43),
  ...crossDivider(salesDoor.x,salesDoor.z,2.43,7)
].map(line=>line.map(v=>raw(...v)));
const perimeter=[
  [[-10.8,-7],[-13.5,-4.7],[-10.8,-2.4]],
  [[-10.8,-7],[-10.8,-5.32]],
  [[-10.8,-4.08],[-10.8,7]],
  [[-10.8,-7],[13.5,-7],[13.5,-1.31]],
  [[13.5,-.07],[13.5,7],[-10.8,7]]
].map(line=>line.map(v=>raw(...v)));
const bands=[
  row("left",[[-10.14,-5.47],[-10.14,-6.40],[9.10,-6.40],[9.10,-5.64]], [1,10,2],[1,1,1]),
  row("left",[[-10.14,-2.76],[9.10,-2.76]],[3],[-1]),
  row("right",[[-10.14,2.76],[-10.14,6.40],[7.86,6.40]],[2,6],[-1,-1]),
  row("right",[[-10.14,2.76],[9.60,2.76]],[5],[1]),
  row("staff",[[-5.67,-2.12],[5.95,-2.12]],[4],[1]),
  row("staff",[[-5.67,2.12],[5.95,2.12]],[5],[-1])
];
export const workstationCount=bands.reduce((n,b)=>n+b.counts.reduce((x,y)=>x+y,0),0);
export function officeVolumes(visit,elevation=0,detailed=false){
  const box=(x,y,z,w,h,d,c,id=null,kind="fixture",angle=0,triangle=false)=>visit(x,elevation+y,z,w,h,d,c,id,kind,angle,triangle);
  const seg=(a,b)=>{
    const ax=px(a[0]),az=pz(a[1]),bx=px(b[0]),bz=pz(b[1]);
    return {ax,az,bx,bz,angle:Math.atan2(bz-az,bx-ax),len:Math.hypot(bx-ax,bz-az)};
  };
  const rail=(a,b,color,id,kind,y,h,d)=>{
    const {ax,az,bx,bz,angle,len}=seg(a,b);
    box((ax+bx)/2,y,(az+bz)/2,len+.045,h,d,color,id,kind,angle);
  };
  for(const [y,h,color] of [[-.16,.32,"#405569"],[.01,.04,"#334e61"]]){
    box(1.35,y,0,24.3,h,14,color,null,"slab");
    box(-12.15,y,-4.70,2.70,h,4.60,color,null,"slab",0,true);
  }
  for(const wall of perimeter)for(let i=1;i<wall.length;i++){
    rail(wall[i-1],wall[i],"#7b96a4",null,"perimeter",.12,.20,.11);
    if(detailed)rail(wall[i-1],wall[i],"#839eac",null,"perimeter",.53,.67,.095);
  }
  const [mx,mz,mw,md]=officeBox(officeRooms[0].box);
  box(mx,.065,mz,mw,.065,md,"#496475","manager","role-pad");
  for(const wall of dividers)for(let i=1;i<wall.length;i++){
    const a=wall[i-1],b=wall[i];
    if(detailed){
      rail(a,b,"#b5e0e8",null,"glass",.55,.87,.115);
      rail(a,b,"#7296a2",null,"glass-rail",.13,.08,.13);
      rail(a,b,"#b4cfd8",null,"glass-rail",1.02,.055,.13);
    }else rail(a,b,"#95c1cb",null,"glass-rail",.24,.35,.13);
  }
  function equipment(x,z,angle,sign,id){
    const cs=Math.cos(angle),sn=Math.sin(angle);
    const put=(u,y,v,w,h,d,c,kind)=>box(x+u*cs-v*sn,y,z+u*sn+v*cs,w,h,d,c,id,kind,angle);
    if(detailed){
      put(.12,.68,-.14*sign,.35,.24,.060,"#244253","monitor");
      put(.12,.48,-.14*sign,.2,.055,.11,"#527384","monitor-base");
      put(-.19,.24,-.14*sign,.13,.25,.21,"#345568","pc");
      put(0,.20,.44*sign,.28,.15,.27,"#648293","chair");
      put(0,.32,.54*sign,.28,.20,.07,"#648293","chair");
    }else put(.09,.58,-.12*sign,.25,.14,.06,"#547987","monitor");
  }
  box(mx,.40,mz,1.14,.14,.64,"#d6ad7d","manager","desk");
  equipment(mx,mz,0,1,"manager");
  for(const band of bands){
    const {id,points,counts,face}=band;
    const color=id==="staff"?"#e0c697":"#d4ad83";
    // The same surface material and overlapping corner joints read as one run.
    for(let i=0;i<points.length;i++){
      const p=points[i];
      box(px(p[0]),.40,pz(p[1]),.53,.14,.53,color,id,"desk-band");
      if(i===0)continue;
      const {ax,az,bx,bz,angle,len}=seg(points[i-1],p);
      box((ax+bx)/2,.40,(az+bz)/2,len+.08,.14,.53,color,id,"desk-band",angle);
      if(detailed)box((ax+bx)/2,.22,(az+bz)/2,len*.94,.27,.12,"#869097",null,"desk-base",angle);
      const num=counts[i-1];
      for(let j=0;j<num;j++){
        const t=(j+.5)/num;
        equipment(ax+(bx-ax)*t,az+(bz-az)*t,angle,face[i-1],id);
      }
    }
  }
  const [tx,tz,tw,td]=officeBox(officeRooms.find(r=>r.id==="communal").box);
  box(tx,.60,tz,tw*.97,.16,td*.85,"#d9b38b","communal","communal-table");
  if(detailed){
    for(const k of [-1,1]){
      box(tx+k*tw*.35,.29,tz,.14,.54,td*.58,"#82929b","communal","table-base");
      box(tx,.25,tz+k*td*.64,tw*.78,.12,.23,"#b79a7a","communal","bench");
    }
  }
  const [sxDesk,szDesk]=officeBox(officeRooms.find(r=>r.id==="supervisor").box);
  box(sxDesk,.4,szDesk,1.66,.14,.90,"#dcb895","supervisor","desk",Math.PI/2);
  if(detailed)box(sxDesk,.19,szDesk,1.49,.28,.19,"#869097",null,"desk-base",Math.PI/2);
  equipment(sxDesk,szDesk,Math.PI/2,-1,"supervisor");
  // The repeated threshold is a physical opening, never an arrow.
  function doorway(x,z,id){
    box(x,.047,z,.58,.05,1.18,"#152b3b",id,"doorway");
    box(x-.27,.082,z,.09,.035,1.10,"#83b8d5",id,"doorway");
    for(const k of [-1,1])box(x,.36,z+k*doorOffset,.12,.63,.12,"#899da9",id,"doorway");
  }
  doorway(13.47,-.69,"entry");
  doorway(-10.80,-4.70,null);
  doorway(managerDoor.x,managerDoor.z,"manager");
  doorway(salesDoor.x,-salesDoor.z,"left");
  doorway(salesDoor.x,salesDoor.z,"right");
}
