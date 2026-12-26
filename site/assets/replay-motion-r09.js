import { SALES, SALES_POS } from "./sales-replay-data.js";
import { officeVolumes,officeRooms,officeBox } from "/assets/sales-floor510.js?v=5";
import{a as $,b as V,d as q,f as U,g as A,h as T,i as X,j as g,k as F,l as K,m as J,n as Z,o as _,p as O,q as tt,r as et,s as st,t as it,u as ot,x as nt}from"./shared-3FBIYFLQ.js";import{a as Y,c as H}from"./shared-7HVHYHAE.js";
const requested=new URLSearchParams(location.search).get('scenario');
const buying=requested?.startsWith('buy-')?await (await import('/procurement/replay.js?v=1')).purchasePlayer():null;
const partnerKeys=new Set(["s-buyer","s-shipping"]);
const isPartner=id=>partnerKeys.has(id);
function salesSpatialPositions(){
  const role=(id,label)=>{const room=officeRooms.find(r=>r.id===id);
    const [x,z]=officeBox(room.box);
    return [56+x,z,label,"sales"];
  };
  return {
    "s-manager":role("manager","مدیر فروش"),
    "s-left":role("left","ایستگاه کارشناسی · بالا"),
    "s-right":role("right","ایستگاه کارشناسی · پایین"),
    "s-center":officeRooms.find(r=>r.id==="staff")?.box?role("staff","کارشناسان ستادی"):[56,-2.8,"کارشناسان ستادی","sales"],
    "s-supervisor":officeRooms.some(r=>r.id==="supervisor")?role("supervisor","سرپرست فروش"):[71.8,-5.8,"سرپرست · نقش فرایندی","external"],
    "s-buyer":[77.6,3.1,"مشتری / فروشگاه","partner"],
    "s-panel":[71.7,3.9,"پنل سفارش","external"],
    "s-warehouse":[71.7,-.2,"انبار و ارسال","external"],
    "s-tech":[39.8,-5,"واحد فنی","external"],
    "s-marketing":[47,-8.3,"مارکتینگ و انبار","external"],
    "s-support":[39.6,4.3,"پشتیبانی","external"],
    "s-review":[39.8,0,"بازبینی مدارک","external"],
    "s-finance":[74.1,-8.9,"واحد مالی","external"],
    "s-ticket":[44,8.8,"رسیدگی به تیکت","external"],
    "s-channel":[53,8.8,"کانال اطلاع‌رسانی","external"],
    "s-shipping":[77.6,-3.1,"پیمانکار ارسال","partner"],
  };
}
function sharedSalesScenery(view,parent,positions){
  // Consume the canonical floor volumes, with their actual angle convention.
  const g2=new g;
  officeVolumes((x,y,z,w,h,d,color,id,kind,angle,triangle)=>{
    const mesh=view.box(g2,w,h,d,56+x,y,z,parseInt(color.slice(1),16));
    mesh.rotation.y=-angle;
    if(triangle){
      if(!view.replayTriangle){
        const geometry=view.geo.clone(), pos=geometry.getAttribute("position");
        for(let i=0;i<pos.count;i++)if(pos.getX(i)<0)pos.setZ(i,0);
        pos.needsUpdate=true; geometry.computeVertexNormals(); geometry.computeBoundingSphere();
        view.replayTriangle=geometry;
      }
      mesh.geometry=view.replayTriangle;
    }
  },0,false);
  for (const [id,[x,z,,kind]] of Object.entries(positions)) if(kind==="external") exteriorBox(view,g2,id,x,z);
  // Delineate the schematic external partners from the building and other teams.
  const px=77.6, accent=0xdbac72;
  view.box(g2,6.8,.15,13.3,px,-.085,0,0x253641);
  for(let i=0;i<11;i++){
    const z=(i-5)*1.14;
    for(const x of [74.38,80.82])view.box(g2,.08,.025,.64,x,.023,z,accent,.25);
  }
  for(const z of [-6.39,0,6.39])for(let i=0;i<6;i++)
    view.box(g2,.59,.025,.08,px+(i-2.5)*1.065,.023,z,accent,.25);
  for(const id of partnerKeys)partnerBay(view,g2,id,...positions[id].slice(0,2));
  const byGeometry=new Map;
  for (const mesh of g2.children) {
    const mats=byGeometry.get(mesh.geometry)||new Map();
    const copies=mats.get(mesh.material)||[];
    mesh.updateMatrix(); copies.push(mesh.matrix);
    mats.set(mesh.material,copies); byGeometry.set(mesh.geometry,mats);
  }
  for (const [geometry,mats] of byGeometry) for(const [material,copies] of mats){
    const batch=new K(geometry,material,copies.length);
    copies.forEach((matrix,i)=>batch.setMatrixAt(i,matrix)); parent.add(batch);
  }
}
const routeDot = document.getElementById("motionProgress");
const flatLayer = document.getElementById("motionFallback");
const flatHeading = document.getElementById("fallback");
const svgNS="http://www.w3.org/2000/svg";
let flatStep,flatPath,flatDot,flatRing,flatGlyph,flatCompanion,flatCompanionPath,flatLength=0;
function svgNode(name,attrs,parent){
  const el=document.createElementNS(svgNS,name);
  for(const [k,v] of Object.entries(attrs)) el.setAttribute(k,String(v));
  parent.append(el);
  return el;
}
function flatMotion(step,phase){
  if(!step || !flatHeading || flatHeading.hidden) return;
  if(flatStep!==step){
    flatStep=step;
    flatLayer.replaceChildren();
    const primary=channelPath(step,step.path),all=[...primary,...(step.second||[])];
    const coords=all.map(key=>P[key]); 
    let xmin=Math.min(...coords.map(x=>x[0])), xmax=Math.max(...coords.map(x=>x[0]));
    let zmin=Math.min(...coords.map(x=>x[1])), zmax=Math.max(...coords.map(x=>x[1]));
    const W=500,H=215,cx=(xmin+xmax)/2,cz=(zmin+zmax)/2;
    const zoom=Math.min(350/Math.max(2,xmax-xmin),112/Math.max(2,zmax-zmin));
    const project=key=>buying&&primary.length===2?[key===primary[0]?390:110,H/2]:[(P[key][0]-cx)*zoom+W/2,(P[key][1]-cz)*zoom+H/2];
    const kind=motionKind(step),col=transportMeta[kind].css;
          const trace=keys=>{
            const pts=keys.map(project), out=[pts[0]], n=kind==="call"?9:kind==="ticket"?8:1;
            for(let i=1;i<pts.length;i++){
              const [x,y]=pts[i-1],[a,b]=pts[i],dx=a-x,dy=b-y, dist=Math.hypot(dx,dy)||1;
              for(let j=1;j<=n;j++){
                const t=j/n, bow=kind==="call"?Math.min(29,dist*.25)*Math.sin(Math.PI*t):kind==="ticket"?Math.min(12,dist*.14)*Math.min(1,t*4,(1-t)*4):0;
                out.push([x+dx*t-dy/dist*bow,y+dy*t+dx/dist*bow]);
              }
            }
            return "M "+out.map(pair=>pair.map(v=>v.toFixed(2)).join(" ")).join(" L ")+(keys.length===1?" l 0 .01":"");
          };
    const geom={viewBox:'0 0 500 215',role:'img','aria-label':'مسیر شماتیک گام فعال'};
    const view=svgNode('svg',geom,flatLayer);
    flatCompanion=null; flatCompanionPath=null;
    if(step.second){
      flatCompanionPath=svgNode('path',{d:trace(step.second),class:'trail secondary'},view);
      flatCompanion=svgNode('path',{d:FLAT_ICONS.goods,class:'motion-glyph',style:'--symbol:#a9b8cf','data-kind':'companion'},view);
    }
    flatPath=svgNode('path',{d:trace(primary),class:'trail',style:'stroke:'+col},view);
    flatLength=kind==="stock"?0:flatPath.getTotalLength();
    for(const key of new Set(all)){
      const [x,y]=project(key),title=P[key][2];
      if(!title)continue;
      if(isPartner(key)){
        svgNode('rect',{x:x-19,y:y-11,width:38,height:22,rx:2,class:'partner-box','data-partner':key},view);
        const mark=key==="s-buyer"?"M -4 -2 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0 M -8 8 q 0 -6 8 -6 t8 6 M -9 8 h18":"M -11 -7 h13 v5 h5 l4 4 v3 h-22 Z M -7 7 a2 2 0 1 0 0 -.01 M 7 7 a2 2 0 1 0 0 -.01";
        svgNode('path',{d:mark,class:'partner-icon',transform:'translate('+x+' '+y+')'},view);
      }else if(P[key][3]==='external')svgNode('rect',{x:x-10,y:y-7,width:20,height:14,rx:2,class:'station-box'},view);else svgNode('circle',{cx:x,cy:y,r:5,class:'station'},view);
      const tx=svgNode('text',{x,y:y-(buying?28:14)},view); tx.textContent=title;
    }
    flatRing=svgNode('circle',{cx:W/2,cy:H/2,r:12,class:'motion-ring'},view);
    flatDot=svgNode('circle',{cx:W/2,cy:H/2,r:7,class:'motion-dot'},view);flatDot.style.display='none';
    flatGlyph=svgNode('path',{d:FLAT_ICONS[kind],class:'motion-glyph',style:'--symbol:'+col,'data-kind':kind},view);
  }
  const u=phase*phase*(3-2*phase);
  const p=flatPath.getPointAtLength(flatLength*u);
  if(flatCompanion){
    const b=flatCompanionPath.getPointAtLength(flatCompanionPath.getTotalLength()*u);
    flatCompanion.setAttribute('transform','translate('+b.x+' '+b.y+')');
  }
  for(const marker of [flatDot,flatRing]){
    marker.setAttribute('cx',p.x); marker.setAttribute('cy',p.y);
  }
  flatRing.setAttribute('r',String(11+7*phase));flatGlyph.setAttribute('transform','translate('+p.x+' '+p.y+')'+(matchMedia('(max-width:600px)').matches&&['call','ticket'].includes(flatGlyph.dataset.kind)?' scale(1.15)':''));
}
function buildMotionFX(view){
  const line=new g;
  view.scene.add(line);
  const trail=[];
  const sphere=new O(.12,10,7);
  for(let i=0;i<5;i++){
    const material=new A({color:i===0?0xf2ffff:0x3ed2ff,transparent:true,opacity:0,depthWrite:false,toneMapped:false});
    const dot=new T(sphere,material);
    dot.renderOrder=3;line.add(dot);trail.push(dot);
  }
  const arrival=new T(new _(.46,.50,36),new A({color:0xffbd66,transparent:true,opacity:.3,depthWrite:false,toneMapped:false,side:$}));
  arrival.rotation.x=-Math.PI/2;line.add(arrival);
  const plate=new T(new _(.32,.40,28),new A({color:0x88ddf6,transparent:true,opacity:.26,depthWrite:false,toneMapped:false,side:$}));
  plate.rotation.x=-Math.PI/2;line.add(plate);
  const signal=view.box(line,.48,.24,.35,0,0,0,0x8cecff,.58);
  signal.visible=false;
  return {trail,arrival,plate,signal,special:stationArtifacts(view)};
}
function moveMotionFX(view,phase){
  const kind=motionKind(view.step), info=transportMeta[kind];
  const fx=view.motionFX, path=view.route;
  if(!path?.length)return;
  const sales=office(k), still=path.length===1, trace=cacheTrace(view,path,kind);
  const t=Math.max(0,Math.min(1,phase));
  const progress=kind==="stock"?0:t*t*(3-2*t);
  const p=trace.at(progress,trace.origin);
  moveChannel(view,view.step,t,fx,p,kind);
  const extreme=path.at(-1);
  for(const [i,dot] of fx.trail.entries()){
    const tau=progress-i*.07;
    dot.visible=kind!=="stock"&&!still && tau>=0 && (C||t>0);
    if (!dot.visible) continue;
    const point=trace.at(tau);
    dot.position.set(point.x,(buying?1.75:.22)+point.y+(j.matches?0:Math.sin(Math.PI*tau)*.10),point.z);
    dot.material.color.set(i===0?0xf2ffff:info.color);
    dot.scale.setScalar(i===0?1.55:1.25-i*.12);
    dot.material.opacity=i===0?.96:Math.max(.10,.6-i*.115);
  }
  fx.arrival.visible=true;
  fx.arrival.position.set(extreme.x,buying?1.62:.179,extreme.z);
  const strength=still?Math.sin(Math.PI*t):Math.max(0,(t-.73)/.27);
  const swell=1+1.4*strength;
  fx.arrival.scale.setScalar(swell);
  fx.arrival.material.opacity=.24+.57*strength;
  fx.plate.position.set(p.x,buying?1.61:.171,p.z);
  fx.plate.scale.setScalar(1+(still?.65:0)*Math.sin(Math.PI*t));
  fx.plate.visible=true;
  fx.signal.visible=sales&&kind==="data";
  if(sales){
    fx.signal.rotation.y=still?Math.PI*t/3:view.handoff.rotation.y;
    fx.signal.position.set(p.x,(buying?1.91:.43)+(j.matches?0:Math.sin(Math.PI*t)*.20),p.z);
    fx.signal.scale.setScalar(1+(still?.26:0)*Math.sin(Math.PI*t));
  }
}


const transportMeta={
  call:{label:"تماس تلفنی",color:0x7ee6c6,css:"#7ee6c6"},
  ticket:{label:"تیکت و ارجاع",color:0xeec083,css:"#eec083"},
  goods:{label:"کالا و بسته",color:0xf4ab72,css:"#f4ab72"},
  stock:{label:"ناموجودی · رسیدگی موردی",color:0xf6b47c,css:"#f6b47c"},
  data:{label:"گردش اطلاعات",color:0x54cdff,css:"#54cdff"},
};
function motionKind(step){
  if(!step)return "data";
  if(step.channel)return step.channel;
  const title=step.title||"";
  if(step.path[0]?.startsWith("s-")){
    if(/تماس با|تماس مجدد/.test(title))return "call";
    if(/تیکت|ارجاع برای بررسی|گزارش قلم جاافتاده|بازگرداندن نتیجه/.test(title))return "ticket";
    if(k==="sales-payment"&&/(رسیدگی موردی)/.test(title))return "stock";
    if(/ارسال بستهٔ دوم|جمع‌آوری اقلام جاافتاده|برداشت، بسته‌بندی و ارسال/.test(title))return "goods";
    return "data";
  }
  return step.prop&&step.prop!=="none"?"goods":"data";
}
function channelPath(step,path){
  if(/^تماس مجدد/.test(step.title)&&path===step.path&&path.length>2)return path.slice(-2);
  return path;
}
function cacheTrace(view,route,kind){
  if(view.traceSource===route && view.traceKind===kind)return view.channelTrace;
  const points=trace3(route,kind), lengths=[];
  let total=0;
  for(let i=1;i<points.length;i++){total+=points[i-1].distanceTo(points[i]);lengths.push(total);}
  const result=new q;
  view.traceSource=route;view.traceKind=kind;
  return view.channelTrace={
    at(t,out=result){
      if(!total)return out.copy(points[0]);
      const distance=Math.min(1,Math.max(0,t))*total;
      let i=0;while(i<lengths.length-1 && lengths[i]<distance)i++;
      const prev=i?lengths[i-1]:0;
      return out.copy(points[i]).lerp(points[i+1],(distance-prev)/(lengths[i]-prev||1));
    },
    origin:new q
  };
}
function semanticStep(step){
  const kind=motionKind(step), info=transportMeta[kind];
  const el=document.getElementById("stageChannel");
  el.dataset.channel=kind; el.style.setProperty("--channel",info.css);el.textContent=buying?(step.path.length===1?(S===5?'نتیجهٔ شاخه':'بررسی در محل'):kind==='ticket'?'ارجاع':kind==='goods'?'بستهٔ آماده':info.label):info.label;
  el.hidden=false;
}
function trace3(points,kind){
  if(points.length<2 || (kind!=="call" && kind!=="ticket"))return points;
  const out=[];
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz);
    if(len<.03){if(!out.length)out.push(a);continue;}
    const n=kind==="call"?12:10;
    for(let j=i===1?0:1;j<=n;j++){
      const t=j/n,curve=Math.sin(Math.PI*t);
      const bow=kind==="call"?Math.min(2.1,len*.19)*curve:Math.min(.75,len*.10)*Math.min(1,t*4,(1-t)*4);
      out.push(new q(a.x+dx*t-dz/len*bow,.155+(kind==="call"?Math.min(1.65,len*.1)*curve:0),a.z+dz*t+dx/len*bow));
    }
  }
  return out.length>1?out:points;
}
function makeSymbol(view,kind){
  const glyph=new g;
  const b=(w,h,d,x,y,z,c)=>view.box(glyph,w,h,d,x,y,z,c,.23);
  if(kind==="call"){
    // Upright handset rendered as recognisable connected body and two receivers.
    b(.52,.20,.17,0,0,.035,0x7ee6c6);
    for(const sign of [-1,1]){
      b(.20,.29,.18,sign*.31,.12,.035,0x7ee6c6);
      b(.14,.09,.045,sign*.31,.19,.14,0xdafeed);
    }
  }else if(kind==="ticket"){
    b(.83,.49,.13,0,0,0,0xf4d4a0);
    b(.92,.57,.09,0,0,-.043,0x8e5f32);
    for(const s of [-1,1]){
      const seam=b(.50,.032,.045,s*.209,.055,.086,0x88643d);seam.rotation.z=s*.48;
    }
    b(.33,.12,.018,.15,-.13,.075,0xffedcb);
  }else if(kind==="goods"){
    view.parcel(glyph,0,-.19,0,.63,.45,.55);
  }else if(kind==="stock"){
    b(.65,.48,.15,0,0,0,0x314b60);
    b(.57,.39,.12,0,.04,.04,0xf3b46f);
    b(.39,.075,.055,0,.05,.119,0x8c4924);
  }
  glyph.visible=false;
  view.scene.add(glyph);
  return glyph;
}
function partnerBay(view,group,id,x,z){
  const b=(w,h,d,dx,y,dz,c,e)=>view.box(group,w,h,d,x+dx,y,z+dz,c,e);
  b(4,.12,3.64,0,.07,0,0x364753);
  b(3.9,.035,.085,0,.15,1.75,0xd6a36f,.2);
  if(id==="s-shipping"){
    const truck=new g;
    view.truck(truck);
    truck.rotation.y=Math.PI/2;
    truck.scale.setScalar(1.16);
    truck.position.set(x,.14,z-.20);
    truck.updateMatrix();
    for(const wheel of [...truck.children]){
      wheel.updateMatrix();wheel.applyMatrix4(truck.matrix);group.add(wheel);
    }
    for(const dx of [-1.5,1.5])b(.085,.035,1.9,dx,.154,0,0xad967e);
    return;
  }
  // Open shop counter and standing customer with room for the route to end in front.
  b(2.50,.86,.66,.03,.57,-.56,0x406169);
  b(2.66,.13,.81,.03,1.05,-.57,0xcdac80);
  b(.57,.38,.09,.54,1.37,-.64,0x263743);
  b(.45,.25,.018,.54,1.39,-.583,0x9accc4,.16);
  b(.46,.52,.31,-.35,.76,.51,0x519589);
  b(.33,.33,.35,-.35,1.21,.51,0xd9aa86);
  b(.35,.105,.38,-.35,1.397,.51,0x37404b);
  for(const side of [-1,1]){
    b(.15,.38,.17,-.35+.112*side,.34,.51,0x263743);
    b(.20,.11,.24,-.35+.112*side,.19,.48,0x202a34);
    b(.13,.43,.153,-.35+.28*side,.77,.47,0x519589);
  }
  for(let i=0;i<5;i++)b(.52,.105,.42,(i-2)*.52,1.68,-1.20,i%2?0xe3c597:0x587e7b);
  for(const side of [-1,1])b(.085,1.52,.09,1.25*side,.91,-1.30,0x738888);
}
function exteriorBox(view,group,id,x,z){
  const b=(w,h,d,dx,y,dz,color)=>view.box(group,w,h,d,x+dx,y,z+dz,color);
  const kind=/tech|ticket|review|support/.test(id)?0x6c6c92:/warehouse|shipping/.test(id)?0x99724f:/panel|buyer/.test(id)?0x548989:0x6f8298;
  b(2.18,.18,1.79,0,.035,0,0x243d50);
  b(2.04,.048,1.65,0,.150,0,0x3c586b);
  b(2.10,.86,.12,0,.56,-.76,0x576c7f);
  b(.12,.86,1.60,-1.0,.56,0,0x4d6376);
  b(.14,.86,1.60,1.0,.56,0,0x4d6376);
  b(2.18,.10,.18,0,1.015,-.78,kind);
  b(1.52,.034,.07,0,.181,.68,kind);
  b(1.19,.11,.38,0,.45,-.35,0x9aa7ae);
  b(.13,.31,.25,-.47,.28,-.35,0x677e8f);
  b(.13,.31,.25,.47,.28,-.35,0x677e8f);
  if(/warehouse|shipping/.test(id)){
    view.parcel(group,x-.29,.51,z-.34,.34,.28,.26);view.parcel(group,x+.19,.51,z-.30,.38,.22,.32);
  }else{
    b(.55,.33,.08,0,.79,-.42,0x233b4e);
    b(.46,.25,.025,0,.79,-.367,kind);
    b(.086,.13,.06,0,.57,-.43,0x313c48);
  }
}
function stationArtifacts(view){
  return Object.fromEntries(["call","ticket","goods","stock"].map(kind=>[kind,makeSymbol(view,kind)]));
}
function moveChannel(view,step,phase,fx,p,kind){
  const special=fx.special[kind], sales=office(k);
  for (const [label,mesh] of Object.entries(fx.special))mesh.visible=sales&&label===kind;
  if(!sales || !special)return;
  // Stay outside of walking animation: these travel along symbolic data links.
  const ease=Math.sin(Math.PI*phase), u=phase<=.5?phase*2:(1-phase)*2;
  const height=kind==="call"?Math.max(.65,p.y+.5):kind==="ticket"?.67:kind==="goods"?.42:.64;
  special.position.set(p.x,(buying?1.56:0)+height+(j.matches?0:kind==="ticket"?.23*ease:kind==="stock"?.10*ease:0),p.z);
  special.rotation.y=0;special.rotation.z=0;
  if(kind==="call")special.rotation.z=j.matches?.22:.20+.12*Math.sin(phase*Math.PI*2);
  if(kind==="ticket"){special.rotation.y=j.matches?0:(phase-.5)*.63;special.rotation.z=j.matches?0:Math.sin(Math.PI*2*phase)*.05;}
  if(kind==="stock")special.scale.setScalar(1+u*.17);else special.scale.setScalar((view.w<600&&(kind==="call"||kind==="ticket")?1.34:1)*(1.04+(kind==="call"?ease*.18:0)));
}
const FLAT_ICONS={
  call:"M -8,6 Q -13,-7 -9,-10 L -4,-10 L -2,-4 L -5,-1 Q -2,4 3,6 L 5,3 L 11,6 L 10,10 Q 2,14 -8,6Z",
  ticket:"M -13,-8 H 13 V 8 H -13 Z M -12,-7 L 0,2 L 12,-7",
  goods:"M -10,-8 H 10 V 8 H -10 Z M -2,-8 V 8 M 2,-8 V 8",
  stock:"M -10,-8 H 10 V 8 H -10 Z M -5,0 H 5",
  data:"M 0,-5 A 5,5 0 1,1 -.01,-5 Z"
};

var P={gate:[17,7,"\u0648\u0631\u0648\u062F \u0628\u0627\u0631","02"],recv:[16,3,"\u067E\u0630\u06CC\u0631\u0634","02"],inQC:[13,3,"\u06A9\u0646\u062A\u0631\u0644 \u0633\u0644\u0627\u0645\u062A","QC"],diag:[15,-3,"\u062A\u0634\u062E\u06CC\u0635","02"],photo:[17,-6,"\u0639\u06A9\u0627\u0633\u06CC","02"],label:[11,-3,"\u0644\u06CC\u0628\u0644\u200C\u0632\u0646\u06CC","02"],rack:[7,-1,"\u0642\u0641\u0633\u0647\u200C\u0647\u0627\u06CC \u0627\u0646\u0628\u0627\u0631 \u06F2","02"],reserve:[7,-6,"\u062F\u067E\u0648","02"],pick2:[8,2,"\u067E\u06CC\u06A9\u0627\u067E \u0627\u0646\u0628\u0627\u0631 \u06F2","02"],qc2:[10,6,"\u06A9\u0646\u062A\u0631\u0644 \u06A9\u06CC\u0641\u06CC\u062A \u0627\u0646\u0628\u0627\u0631 \u06F2","QC"],out2:[15,7,"\u062E\u0631\u0648\u062C \u0627\u0646\u0628\u0627\u0631 \u06F2","02"],rack510:[-13,-2,"\u0642\u0641\u0633\u0647\u200C\u0647\u0627\u06CC \u06F5\u06F1\u06F0","510"],pick510:[-13,2,"\u067E\u06CC\u06A9\u0627\u067E \u06F5\u06F1\u06F0","510"],freeze:[-7,5,"\u0641\u0631\u06CC\u0632 \u06F5\u06F1\u06F0","510"],merge:[-9,2,"\u0627\u062F\u063A\u0627\u0645 \u0633\u0641\u0627\u0631\u0634","510"],qc510:[-12,5,"\u06A9\u0646\u062A\u0631\u0644 \u06A9\u06CC\u0641\u06CC\u062A \u06F5\u06F1\u06F0","QC"],out510:[-16,7,"\u062E\u0631\u0648\u062C \u06F5\u06F1\u06F0","510"],roadE:[8,9],roadW:[-7,9],fleetE:[20,9],fleetW:[-20,9]},f=(h,t,e,o="box",r="02",n={})=>({title:h,text:t,path:e,prop:o,role:r,...n}),y={mixed:{name:"\u0633\u0641\u0627\u0631\u0634 \u062A\u0631\u06A9\u06CC\u0628\u06CC",mark:"02 / 510",rule:"\u0633\u0628\u062F \u0628\u062F\u0648\u0646 \u062A\u0623\u06CC\u06CC\u062F QC \u0627\u0632 \u0627\u0646\u0628\u0627\u0631 \u06F2 \u062E\u0627\u0631\u062C \u0646\u0645\u06CC\u200C\u0634\u0648\u062F. \u06A9\u0646\u062A\u0631\u0644 \u06A9\u06CC\u0641\u06CC\u062A \u06F5\u06F1\u06F0 \u062C\u062F\u0627 \u0648 \u067E\u0633 \u0627\u0632 \u0627\u062F\u063A\u0627\u0645 \u0627\u0633\u062A.",steps:[f("\u067E\u06CC\u06A9\u0627\u067E \u062F\u0631 \u062F\u0648 \u0627\u0646\u0628\u0627\u0631","\u0647\u0631 \u062A\u06CC\u0645\u060C \u0627\u0642\u0644\u0627\u0645 \u0633\u0641\u0627\u0631\u0634 \u0631\u0627 \u0627\u0632 \u0642\u0641\u0633\u0647\u0654 \u062E\u0648\u062F\u0634 \u062C\u0645\u0639 \u0645\u06CC\u200C\u06A9\u0646\u062F. \u0628\u0631\u06AF\u0647\u0654 \u067E\u06CC\u06A9\u0627\u067E \u06F5\u06F1\u06F0 \u0646\u0634\u0627\u0646 \u0645\u06CC\u200C\u062F\u0647\u062F \u06A9\u0647 \u0633\u0641\u0627\u0631\u0634 \u0627\u0632 \u0627\u0646\u0628\u0627\u0631 \u06F2 \u0647\u0645 \u06A9\u0627\u0644\u0627 \u062F\u0627\u0631\u062F.",["rack","pick2"],"box","02",{second:["rack510","pick510"]}),f("\u06A9\u0646\u062A\u0631\u0644 \u06A9\u06CC\u0641\u06CC\u062A \u0627\u0646\u0628\u0627\u0631 \u06F2","\u062A\u06CC\u0645 \u0627\u0646\u0628\u0627\u0631 \u06F2 \u0627\u0642\u0644\u0627\u0645 \u062E\u0648\u062F\u0634 \u0631\u0627 \u06A9\u0646\u062A\u0631\u0644 \u0645\u06CC\u200C\u06A9\u0646\u062F \u0648 \u062A\u0623\u06CC\u06CC\u062F \u062E\u0631\u0648\u062C \u0645\u06CC\u200C\u0632\u0646\u062F. \u0627\u0642\u0644\u0627\u0645 \u06F5\u06F1\u06F0 \u0628\u0631\u0627\u06CC \u0627\u062F\u063A\u0627\u0645 \u0628\u0647 \u0645\u062D\u0644 \u0641\u0631\u06CC\u0632 \u0645\u06CC\u200C\u0631\u0648\u0646\u062F.",["pick2","qc2"],"box","02",{second:["pick510","freeze"],check:!0}),f("\u0627\u0646\u062A\u0642\u0627\u0644 \u0628\u0627 \u0628\u0633\u06A9\u062A \u0622\u0647\u0646\u06CC","\u0627\u0642\u0644\u0627\u0645 \u062A\u0623\u06CC\u06CC\u062F\u0634\u062F\u0647\u0654 \u0627\u0646\u0628\u0627\u0631 \u06F2 \u0628\u0627 \u0628\u0633\u06A9\u062A \u0622\u0647\u0646\u06CC \u0628\u0647 \u0645\u062D\u0644 \u0627\u0646\u062A\u0638\u0627\u0631 \u0641\u06CC\u0632\u06CC\u06A9\u06CC (\u0641\u0631\u06CC\u0632) \u062F\u0631 \u0633\u0627\u062E\u062A\u0645\u0627\u0646 \u06F5\u06F1\u06F0 \u0645\u0646\u062A\u0642\u0644 \u0645\u06CC\u200C\u0634\u0648\u0646\u062F.",["qc2","roadE","roadW","freeze"],"basket","02",{second:["freeze"]}),f("\u0627\u062F\u063A\u0627\u0645 \u062F\u0631 \u0633\u0627\u062E\u062A\u0645\u0627\u0646 \u06F5\u06F1\u06F0","\u062F\u0648 \u0628\u062E\u0634\u0650 \u0647\u0645\u0627\u0646 \u0633\u0641\u0627\u0631\u0634 \u0627\u0632 \u0641\u0631\u06CC\u0632 \u0628\u0631\u062F\u0627\u0634\u062A\u0647 \u0648 \u062F\u0631 \u06F5\u06F1\u06F0 \u0628\u0627 \u0647\u0645 \u0627\u062F\u063A\u0627\u0645 \u0645\u06CC\u200C\u0634\u0648\u0646\u062F. \u0646\u0645\u0627\u06CC\u0634 \u0641\u0631\u06CC\u0632 \u0645\u0631\u0628\u0648\u0637 \u0628\u0647 \u0645\u062D\u0644 \u0627\u0646\u062A\u0638\u0627\u0631 \u0641\u06CC\u0632\u06CC\u06A9\u06CC \u0627\u0633\u062A.",["freeze","merge"],"basket","510"),f("\u06A9\u0646\u062A\u0631\u0644 \u06A9\u06CC\u0641\u06CC\u062A \u06F5\u06F1\u06F0","\u062A\u06CC\u0645 \u06F5\u06F1\u06F0 \u06A9\u0646\u062A\u0631\u0644 \u062E\u0648\u062F\u0634 \u0631\u0627 \u0631\u0648\u06CC \u0633\u0641\u0627\u0631\u0634 \u0627\u062F\u063A\u0627\u0645\u200C\u0634\u062F\u0647 \u0627\u0646\u062C\u0627\u0645 \u0645\u06CC\u200C\u062F\u0647\u062F \u0648 \u062A\u0623\u06CC\u06CC\u062F \u0646\u0647\u0627\u06CC\u06CC \u0631\u0627 \u062B\u0628\u062A \u0645\u06CC\u200C\u06A9\u0646\u062F.",["merge","qc510"],"box","510",{check:!0}),f("\u0628\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC \u0648 \u0627\u0631\u0633\u0627\u0644","\u067E\u0633 \u0627\u0632 \u062A\u0623\u06CC\u06CC\u062F \u06F5\u06F1\u06F0\u060C \u0628\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC \u062A\u06A9\u0645\u06CC\u0644 \u0645\u06CC\u200C\u0634\u0648\u062F \u0648 \u0633\u0641\u0627\u0631\u0634 \u06CC\u06A9\u067E\u0627\u0631\u0686\u0647 \u062E\u0627\u0631\u062C \u0645\u06CC\u200C\u0634\u0648\u062F.",["qc510","out510","fleetW"],"box","510")]},local:{name:"\u0627\u0631\u0633\u0627\u0644 \u0627\u0632 \u0627\u0646\u0628\u0627\u0631 \u06F2",mark:"02 / DISPATCH",rule:"\u0633\u0641\u0627\u0631\u0634 \u062A\u06A9\u200C\u0627\u0646\u0628\u0627\u0631\u06CC \u0627\u0632 \u062E\u0648\u062F \u0627\u0646\u0628\u0627\u0631 \u06F2 \u0627\u0631\u0633\u0627\u0644 \u0645\u06CC\u200C\u0634\u0648\u062F\u061B \u0627\u0646\u062A\u0642\u0627\u0644 \u0628\u0647 \u06F5\u06F1\u06F0 \u0646\u062F\u0627\u0631\u062F.",steps:[f("\u067E\u06CC\u06A9\u0627\u067E \u0633\u0641\u0627\u0631\u0634","\u062A\u06CC\u0645 \u067E\u06CC\u06A9\u0627\u067E \u0637\u0628\u0642 \u0641\u0647\u0631\u0633\u062A \u0633\u0641\u0627\u0631\u0634\u060C \u0627\u0642\u0644\u0627\u0645 \u0631\u0627 \u0627\u0632 \u0642\u0641\u0633\u0647\u200C\u0647\u0627\u06CC \u0627\u0646\u0628\u0627\u0631 \u06F2 \u062C\u0645\u0639 \u0645\u06CC\u200C\u06A9\u0646\u062F.",["rack","pick2"]),f("\u06A9\u0646\u062A\u0631\u0644 \u06A9\u06CC\u0641\u06CC\u062A \u0642\u0628\u0644 \u0627\u0632 \u062E\u0631\u0648\u062C","\u062A\u06CC\u0645 \u0627\u0646\u0628\u0627\u0631 \u06F2 \u062A\u0637\u0628\u06CC\u0642 \u0645\u06CC\u200C\u062F\u0647\u062F \u0648 \u062A\u0623\u06CC\u06CC\u062F \u062E\u0631\u0648\u062C \u0645\u06CC\u200C\u0632\u0646\u062F. \u0628\u062F\u0648\u0646 \u0627\u06CC\u0646 \u062A\u0623\u06CC\u06CC\u062F\u060C \u06A9\u0627\u0644\u0627 \u062E\u0627\u0631\u062C \u0646\u0645\u06CC\u200C\u0634\u0648\u062F.",["pick2","qc2"],"box","02",{check:!0}),f("\u0628\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC \u0648 \u062A\u062D\u0648\u06CC\u0644","\u0633\u0641\u0627\u0631\u0634 \u0647\u0645\u0627\u0646\u200C\u062C\u0627 \u0628\u0633\u062A\u0647\u200C\u0628\u0646\u062F\u06CC \u0648 \u0627\u0632 \u0627\u0646\u0628\u0627\u0631 \u06F2 \u0628\u0631\u0627\u06CC \u0627\u0631\u0633\u0627\u0644 \u06CC\u0627 \u062A\u062D\u0648\u06CC\u0644 \u062D\u0636\u0648\u0631\u06CC \u0648\u0627\u06AF\u0630\u0627\u0631 \u0645\u06CC\u200C\u0634\u0648\u062F.",["qc2","out2","fleetE"])]},inbound:{name:"\u0648\u0631\u0648\u062F \u0648 \u062C\u0627\u0646\u0645\u0627\u06CC\u06CC \u0628\u0627\u0631",mark:"02 / RECEIVING",rule:"\u0628\u062F\u0648\u0646 \u0641\u0627\u06A9\u062A\u0648\u0631\u060C \u067E\u0630\u06CC\u0631\u0634 \u0627\u0646\u062C\u0627\u0645 \u0646\u0645\u06CC\u200C\u0634\u0648\u062F. \u062F\u0631 \u0627\u06CC\u0646 \u0628\u0627\u0632\u067E\u062E\u0634\u060C \u0646\u0645\u0648\u0646\u0647\u0654 \u06A9\u0627\u0644\u0627\u06CC \u062C\u062F\u06CC\u062F \u062F\u0646\u0628\u0627\u0644 \u0645\u06CC\u200C\u0634\u0648\u062F.",steps:[f("\u0648\u0631\u0648\u062F \u0628\u0627\u0631 \u0648 \u067E\u0630\u06CC\u0631\u0634","\u0644\u062C\u0633\u062A\u06CC\u06A9 \u0628\u0627\u0631 \u0631\u0627 \u062A\u062D\u0648\u06CC\u0644 \u0645\u06CC\u200C\u062F\u0647\u062F. \u0627\u0646\u0628\u0627\u0631 \u0641\u0642\u0637 \u0628\u0627 \u0641\u0627\u06A9\u062A\u0648\u0631 \u0622\u0646 \u0631\u0627 \u062A\u062D\u0648\u06CC\u0644 \u0645\u06CC\u200C\u06AF\u06CC\u0631\u062F.",["fleetE","gate","recv"],"truck"),f("\u0634\u0645\u0627\u0631\u0634 \u0648 \u06A9\u0646\u062A\u0631\u0644 \u0633\u0644\u0627\u0645\u062A","\u062A\u0639\u062F\u0627\u062F \u0628\u0627 \u0641\u0627\u06A9\u062A\u0648\u0631 \u062A\u0637\u0628\u06CC\u0642 \u062F\u0627\u062F\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F\u061B \u0628\u0631\u0627\u06CC \u0627\u0642\u0644\u0627\u0645 \u0644\u0627\u0632\u0645\u060C \u0633\u0644\u0627\u0645\u062A \u0647\u0645 \u0628\u0631\u0631\u0633\u06CC \u0645\u06CC\u200C\u0634\u0648\u062F. \u0641\u0642\u0637 \u0628\u062E\u0634 \u062A\u0623\u06CC\u06CC\u062F\u0634\u062F\u0647 \u0648\u0627\u0631\u062F \u0627\u062F\u0627\u0645\u0647\u0654 \u0641\u0631\u0627\u06CC\u0646\u062F \u0627\u0633\u062A.",["recv","inQC"],"box","02",{check:!0}),f("\u0646\u0645\u0648\u0646\u0647\u200C\u0628\u0631\u062F\u0627\u0631\u06CC \u0648 \u062A\u0634\u062E\u06CC\u0635","\u0627\u0632 \u0647\u0631 \u0645\u062F\u0644 \u06CC\u06A9 \u0646\u0645\u0648\u0646\u0647 \u062C\u062F\u0627 \u0645\u06CC\u200C\u0634\u0648\u062F \u0648 \u062A\u0639\u062F\u0627\u062F \u0628\u0627 \u062E\u0648\u062F\u06A9\u0627\u0631 \u062B\u0628\u062A \u0645\u06CC\u200C\u0634\u0648\u062F. \u06A9\u0627\u0644\u0627\u06CC \u0645\u0648\u062C\u0648\u062F \u0628\u0627 \u06A9\u062F \u0642\u0628\u0644\u06CC \u062C\u0644\u0648 \u0645\u06CC\u200C\u0631\u0648\u062F\u061B \u06A9\u0627\u0644\u0627\u06CC \u062C\u062F\u06CC\u062F \u0627\u06CC\u0646\u062C\u0627 \u062C\u062F\u0627 \u0645\u06CC\u200C\u0634\u0648\u062F.",["inQC","diag"]),f("\u062F\u0648 \u0628\u0627\u0631\u06A9\u062F\u060C \u062F\u0648 \u06A9\u0627\u0631\u0628\u0631\u062F","\u0644\u06CC\u0628\u0644 \u062A\u0648\u0636\u06CC\u062D\u200C\u062F\u0627\u0631 \u0628\u0631\u0627\u06CC \u0628\u0633\u062A\u0647 \u0627\u0633\u062A. \u0646\u0645\u0648\u0646\u0647 \u0628\u0627 \u0628\u0627\u0631\u06A9\u062F \u0639\u062F\u062F\u06CC \u0628\u0647 \u0639\u06A9\u0627\u0633\u06CC \u0648 \u0627\u062F\u06CC\u062A \u0645\u06CC\u200C\u0631\u0648\u062F\u061B \u06A9\u062F \u0646\u0645\u0648\u0646\u0647\u060C \u0639\u06A9\u0633\u200C\u0647\u0627 \u0631\u0627 \u0628\u0647 \u0628\u0627\u0631\u06A9\u062F \u0627\u0635\u0644\u06CC \u0648\u0635\u0644 \u0645\u06CC\u200C\u06A9\u0646\u062F.",["diag","photo"],"sample"),f("\u0644\u06CC\u0628\u0644\u200C\u0632\u0646\u06CC \u0648 \u0686\u06A9 \u0646\u0647\u0627\u06CC\u06CC","\u0645\u0633\u06CC\u0631 \u06A9\u0627\u0644\u0627\u06CC \u062C\u062F\u06CC\u062F \u0628\u0647 \u0645\u0633\u06CC\u0631 \u0645\u0634\u062A\u0631\u06A9 \u0628\u0631\u0645\u06CC\u200C\u06AF\u0631\u062F\u062F. \u0628\u0639\u062F \u0627\u0632 \u062A\u0637\u0628\u06CC\u0642\u060C \u0644\u06CC\u0628\u0644 \u0647\u0631 \u0631\u0646\u06AF \u0631\u0648\u06CC \u0628\u0633\u062A\u0647\u0654 \u062E\u0648\u062F\u0634 \u0645\u06CC\u200C\u062E\u0648\u0631\u062F\u061B \u062E\u0637\u0627\u06CC \u062C\u0632\u0626\u06CC \u0647\u0645\u0627\u0646\u200C\u062C\u0627 \u0627\u0635\u0644\u0627\u062D \u0645\u06CC\u200C\u0634\u0648\u062F.",["photo","label"]),f("\u062C\u0627\u0646\u0645\u0627\u06CC\u06CC \u0648 \u0634\u0627\u0631\u0698 \u0645\u0648\u062C\u0648\u062F\u06CC","\u06A9\u0627\u0644\u0627\u06CC \u062A\u0627\u0632\u0647 \u062F\u0631 \u062C\u0627\u06CC \u062E\u0627\u0644\u06CC \u062A\u0639\u06CC\u06CC\u0646\u200C\u0634\u062F\u0647 \u0648 \u06A9\u0627\u0644\u0627\u06CC \u0645\u0648\u062C\u0648\u062F \u062F\u0631 \u062C\u0627\u06CC \u0642\u0628\u0644\u06CC \u0642\u0631\u0627\u0631 \u0645\u06CC\u200C\u06AF\u06CC\u0631\u062F. \u062A\u0639\u062F\u0627\u062F \u0646\u0647\u0627\u06CC\u06CC \u0647\u0645\u0627\u0646 \u0628\u0627\u0631\u06A9\u062F \u062F\u0631 \u0627\u0646\u0628\u0627\u0631 \u0648 \u0633\u0627\u06CC\u062A \u0634\u0627\u0631\u0698 \u0645\u06CC\u200C\u0634\u0648\u062F\u061B \u0631\u0648\u0634 \u0647\u0645\u06AF\u0627\u0645\u200C\u0633\u0627\u0632\u06CC \u0645\u0634\u062E\u0635 \u0646\u0634\u062F\u0647 \u0627\u0633\u062A.",["label","rack"])]},stock:{name:"\u0634\u0627\u0631\u0698 \u0642\u0641\u0633\u0647 \u0627\u0632 \u062F\u067E\u0648",mark:"02 / REPLENISH",rule:"\u062F\u067E\u0648 \u0628\u0631\u0627\u06CC \u0634\u0627\u0631\u0698 \u0642\u0641\u0633\u0647 \u0627\u0633\u062A\u060C \u0646\u0647 \u0645\u0628\u062F\u0623 \u0633\u0648\u0645 \u0633\u0641\u0627\u0631\u0634. \u0646\u0628\u0648\u062F \u06A9\u0627\u0644\u0627 \u062F\u0631 \u062F\u067E\u0648 \u06CC\u0627 \u0645\u063A\u0627\u06CC\u0631\u062A \u0628\u0627 \u0633\u0627\u06CC\u062A \u0647\u0646\u0648\u0632 \u0645\u0633\u06CC\u0631 \u0642\u0637\u0639\u06CC \u0646\u062F\u0627\u0631\u062F.",steps:[f("\u0646\u06CC\u0627\u0632 \u0628\u0647 \u0634\u0627\u0631\u0698 \u0642\u0641\u0633\u0647","\u0648\u0642\u062A\u06CC \u0642\u0641\u0633\u0647\u0654 \u06A9\u0627\u0644\u0627\u06CC \u067E\u0631\u0641\u0631\u0648\u0634 \u0628\u0647 \u0634\u0627\u0631\u0698 \u0646\u06CC\u0627\u0632 \u062F\u0627\u0631\u062F\u060C \u0645\u0648\u062C\u0648\u062F\u06CC \u062F\u067E\u0648 \u0628\u0631\u0631\u0633\u06CC \u0645\u06CC\u200C\u0634\u0648\u062F.",["rack","reserve"],"none"),f("\u0628\u0631\u062F\u0627\u0634\u062A \u0627\u0632 \u062F\u067E\u0648 \u0648 \u0634\u0627\u0631\u0698 \u0642\u0641\u0633\u0647","\u062F\u0631 \u0635\u0648\u0631\u062A \u0648\u062C\u0648\u062F \u06A9\u0627\u0644\u0627\u060C \u0628\u062E\u0634\u06CC \u0627\u0632 \u0630\u062E\u06CC\u0631\u0647\u0654 \u062F\u067E\u0648 \u0628\u0647 \u0642\u0641\u0633\u0647 \u0628\u0631\u0645\u06CC\u200C\u06AF\u0631\u062F\u062F. \u0627\u06CC\u0646 \u0645\u0633\u06CC\u0631 \u0627\u0632 \u0627\u0631\u0633\u0627\u0644 \u0633\u0641\u0627\u0631\u0634 \u062C\u062F\u0627\u0633\u062A.",["reserve","rack"])]}};Object.assign(P,SALES_POS,salesSpatialPositions()); for(const [id,data] of Object.entries(SALES))y[id]={...data,steps:[...data.steps,...(data.variants[0]?.steps||[])]};

if(buying){
 Object.assign(P,buying.positions);
 y[requested]={...buying.scenario};
}
const office=id=>!!buying||isSale(id);
const isSale = id => id.startsWith("sales-");
const chooser = document.getElementById("salesBranch");
const section = document.getElementById("scenarioUnit");
const stepsFor = (scenario,index) => [...scenario.steps,...(scenario.variants[index]?.steps||[])];
const applyBranch = (id, keep) => {
  if (!office(id)) { chooser.parentElement.hidden=true; return; }
  const data=buying?.scenario||SALES[id], params = new URLSearchParams(location.search);
  const index=keep&&/^[0-9]+$/.test(params.get("branch")||"")?Number(params.get("branch")):0;
  const selected=data.variants[index]?index:0;
  chooser.replaceChildren(...data.variants.map(({name},i)=>new Option(name,String(i))));
  chooser.value=String(selected);
  chooser.parentElement.hidden=!data.variants.length;
  y[id].steps=stepsFor(data,selected);
};
const showScenarios = sale => {
  if(buying){
    section.value='purchase';
    p('warehouseLegend').hidden=p('salesLegend').hidden=true;
    return;
  }
  section.value=sale?"sales":"warehouse";
  Object.entries(ft).forEach(([id,button])=>button.hidden=isSale(id)!==sale);
  const legend=document.getElementById("salesLegend");
  legend.hidden=!sale;
  document.getElementById("warehouseLegend").hidden=sale;
};
function addSalesModel(view,parent,positions){
  const b=(...args)=>view.box(parent,...args);
  // Same front/back orientation as the supplied floor; IT remains adjacent.
  b(16,.22,16,55,-.1,0,1847619);
  for(let x=47;x<=63;x++) b(.026,.012,16,x,.03,0,3031633);
  for(let n=-8;n<=8;n++) b(16,.012,.026,55,.03,n,3031633);
  b(16,.12,.1,55,.14,-8,9353181);
  const rooms=[
    [55,-5.1,4.7,2.65],[49.4,-1.6,3.4,9.1],[60.8,-1.6,3.35,9.1],
    [55,.25,4.72,3.6],[60.8,4.8,3.35,2.65],[50.4,5.8,5.3,2.7],
  ];
  for(let [i,[x,z0,w,h]] of rooms.entries()){
    const color=i===5?2964561:i===3?3621199:2834518;
    b(w,.067,h,x,.058,z0,color);
    const wall=i===5?5400926:5997479;
    b(w,.65,.075,x,.37,z0-h/2,wall);
    b(.075,.65,h,x-w/2,.37,z0,wall);
    b(w,.027,.04,x,.107,z0+h/2,9353181);
    for(const side of ((i===1||i===2)?[-1,0,1]:[0])){
      const z=z0+side*2.45;
      b(1.3,.1,.67,x,.77,z,8886950);
      for(const dx of [-.52,.52]) b(.085,.65,.11,x+dx,.385,z,7175303);
      b(.43,.30,.06,x,.994,z-.18,1450285);
      b(.32,.20,.018,x,1.01,z-.143,4300236);
      b(.10,.17,.08,x,.91,z-.16,1450285);
      b(.41,.09,.35,x,.535,z+.54,3978050);
      b(.39,.34,.10,x,.715,z+.69,3978050);
    }
  }
  for(const [x,z0,,kind] of Object.values(positions)){
    if(kind!=="external" || (x===50.4&&z0===5.8)) continue;
    b(1.45,.12,1.28,x,.07,z0,2964561);
    b(1.35,.026,1.14,x,.149,z0,9353181);
    b(.15,.28,.15,x,.27,z0,5997479);
  }
}

var p=h=>document.getElementById(h),z=h=>h.toLocaleString("fa-IR"),E={"02":15836021,510:9353181,QC:16750140,sales:9353181,external:10398900,partner:14593138},R=h=>{let t=[];for(let[e,o]of h.entries()){let[r,n]=P[o],s=h[e-1],i=(l,c)=>t.push(new q(l,0,c));s==="inQC"&&o==="diag"&&(i(14.5,3.68),i(14.5,-1.65)),s==="diag"&&o==="photo"&&(i(16.56,-2.38),i(16.55,-4.84)),s==="photo"&&o==="label"&&(i(13.35,-5.32),i(13.32,-2.35)),s==="pick2"&&o==="qc2"&&i(8.35,6.55),s==="merge"&&o==="qc510"&&i(-10.6,5.68),o==="reserve"||o==="rack"?i(8.55,n+.65):o==="freeze"?i(r-.23,n+.5):i(r,n+(["recv","inQC","diag","photo","label","qc2","merge","qc510"].includes(o)?.68:0))}return t},k="mixed",w=0,S=-1,C=!1,at=1,W=0,m,ht=[],j=matchMedia("(prefers-reduced-motion: reduce)"),v=4;function ct(h,t){let e=document.createElement("button");return e.type="button",e.textContent=h,e.onclick=t,e}var ft=Object.fromEntries(Object.entries(y).map(([h,t])=>{let e=ct(t.name,()=>lt(h,!0));return p("scenarios").append(e),[h,e]}));function lt(h,t=!1){if(k=h,w=0,S=-1,G(!1),t){let o=new URL(location.href);o.searchParams.set("scenario",h),o.searchParams.delete("step"),o.searchParams.delete("branch"),history.replaceState({},"",o)}applyBranch(k,!t),showScenarios(isSale(k));let e=y[k];for(let[o,r]of Object.entries(ft))r.setAttribute("aria-pressed",String(o===k));p("time").value=0,p("rule").textContent=e.rule,p("time").max=e.steps.length*v,p("steps").replaceChildren(),ht=e.steps.map((o,r)=>{let n=ct(o.title,()=>I(r*v)),s=document.createElement("span");s.className="no",s.textContent=z(r+1),n.prepend(s);let i=document.createElement("li");return i.append(n),p("steps").append(i),n}),m?.makeTrails(e),Q()}function G(h){h&&!C&&(W=0),C=h,h&&u(),p("play").setAttribute("aria-pressed",String(h)),p("play").textContent=h?"\u0645\u06A9\u062B":"\u067E\u062E\u0634"}function I(h){G(!1),w=Math.max(0,Math.min(y[k].steps.length*v,h)),Q()}function Q(){let h=y[k].steps,t=Math.min(h.length-1,Math.floor(w/v)),e=Math.max(0,Math.min(1,w/v-t));if(p("time").value=w,!buying&&p("time").setAttribute("aria-valuetext",`\u06AF\u0627\u0645 ${z(t+1)} \u0627\u0632 ${z(h.length)}`),t!==S){let o=p("benchLink");o.hidden=!(office(k)||["inbound","mixed"].includes(k)),o.href="/?station="+(k==="mixed"?"transfer":"bench"),o.textContent=k==="mixed"?"\u0646\u0645\u0627\u06CC \u0627\u0646\u062A\u0642\u0627\u0644 \u0628\u06CC\u0646 \u0627\u0646\u0628\u0627\u0631\u0647\u0627":"\u0646\u0645\u0627\u06CC \u0645\u06CC\u0632 \u062A\u0634\u062E\u06CC\u0635",office(k)&&(o.href="/studio/?flow="+k+"#process",o.textContent="نمودار و دانلود BPMN"),S=t,p("serial").textContent="\u06AF\u0627\u0645 "+z(t+1)+" از "+z(h.length)+(office(k)?" · "+h[t].role:""),p("stepTitle").textContent=h[t].title,p("stepText").textContent=h[t].text,ht.forEach((r,n)=>n===t?r.setAttribute("aria-current","step"):r.removeAttribute("aria-current")),p("prev").disabled=t===0,p("next").disabled=t===h.length-1,semanticStep(h[t]),m?.change(h[t],t)}
 if(buying){
  if(p('viewTitle').dataset.index!==String(t)){p('viewTitle').dataset.index=t;p('viewTitle').textContent=buying.teamName+' · '+z(t+1)+' از ۶';}
  buying.sync(t,w,chooser.value,h[t],C);
 }
 routeDot.style.setProperty("--phase",e),flatMotion(h[t],e),m?.pose(e)}p('restart').onclick=()=>I(0);
p('time').addEventListener('change',()=>{if(buying)Q()});
p("play").onclick=()=>{!C&&w>=y[k].steps.length*v&&(w=0,Q()),G(!C);if(buying&&!C)Q()};p("prev").onclick=()=>I((S-1)*v);p("next").onclick=()=>I((S+1)*v);p("time").step=.02;p("time").oninput=h=>I(+h.target.value);p("speed").onchange=h=>{at=+h.target.value};p("follow").onclick=()=>{m&&(m.follow=!m.follow,p("follow").setAttribute("aria-pressed",String(m.follow)),m.track())};function setCameraAvailability(available){
  for(const id of ["top","iso","zin","zout"])p(id).disabled=!available;
  p("follow").disabled=!available||j.matches;
  p("follow").hidden=!available||j.matches;
  p("follow").title=j.matches?"در حالت حرکت کمتر، دوربین ثابت می‌ماند":"";
}
j.addEventListener("change",()=>{setCameraAvailability(Boolean(m&&!m.lost));m?.track()});
p("iso").onclick=()=>m?.preset(!1);p("top").onclick=()=>m?.preset(!0);p("zin").onclick=()=>m?.scale(1.21);p("zout").onclick=()=>m?.scale(1/1.21);var D=class{constructor(t){this.host=t,this.scene=new F,this.cam=new it(-12,12,9,-9,.1,180),this.renderer=new nt({antialias:!0,alpha:!0}),this.renderer.setPixelRatio(Math.min(devicePixelRatio,matchMedia("(max-width:700px)").matches?1.15:1.40)),this.renderer.toneMapping=V,this.renderer.toneMappingExposure=1.24,this.renderer.domElement.setAttribute("aria-hidden","true"),t.prepend(this.renderer.domElement),this.renderer.domElement.addEventListener("webglcontextlost",s=>{s.preventDefault(),p("fallback").hidden=!1,this.lost=!0,setCameraAvailability(false),Q()}),this.renderer.domElement.addEventListener("webglcontextrestored",()=>{this.lost=!1,this.dirty=!0,u(),p("fallback").hidden=!0,setCameraAvailability(true)}),this.geo=new X(1,1,1),this.mats=new Map,this.dynamic=new g,this.scene.add(this.dynamic),this.dirty=!0,u(),this.zoom=1,this.angle=.25,this.elev=.83,this.target=new q(0,0,0),this.focus=this.target.clone(),this.span=33,this.goalSpan=33,this.scene.add(new st(14019071,4806236,2.1));let e=new ot(16772833,2.1);e.position.set(-7,18,14),this.scene.add(e),this.model();
if(buying){
 const floor=new g;
 this.showPeers=buying.scenery(this,floor);
 // Transfer static volumes to the existing material batches. Peer symbols stay selectable.
 const parts=[...floor.children];
 this.scene.add(floor);
 for(const mesh of parts)if(Math.abs(mesh.position.z)<8)this.scene.add(mesh);
}
this.salesModel=new g;this.salesModel.visible=false;this.scene.add(this.salesModel);if(!buying)sharedSalesScenery(this,this.salesModel,Object.fromEntries(Object.entries(P).filter(([id])=>id.startsWith("s-"))));this.handoff=new g;this.motionFX=buildMotionFX(this);this.slowFrames=0;this.ratioAdjusted=false;let o=new Map;for(let s of[...this.scene.children])s.geometry===this.geo&&(o.has(s.material)||o.set(s.material,[]),s.updateMatrix(),o.get(s.material).push(s.matrix),this.scene.remove(s));for(let[s,i]of o){let l=new K(this.geo,s,i.length);i.forEach((c,a)=>l.setMatrixAt(a,c)),this.scene.add(l)}this.beacon=new g,this.scene.add(this.beacon);let r=new T(new O(.16,16,10),new A({color:16748589})),n=new T(new _(.29,.34,36),new A({color:16749101,side:$}));n.rotation.x=-Math.PI/2,this.beacon.add(r,n),this.partnerBox=new g,this.scene.add(this.partnerBox),this.parcel(this.partnerBox,0,0,0,.55,.42,.42),this.actor=this.person(15440756),this.second=this.person(8632031),this.boxProp=new g,this.basketProp=new g,this.sampleProp=new g,this.truckProp=new g,this.departure=new g,this.dynamic.add(this.actor,this.second,this.boxProp,this.basketProp,this.sampleProp,this.truckProp,this.departure),this.parcel(this.boxProp,0,0,0,.63,.5,.48),this.basket(this.basketProp),this.box(this.sampleProp,.48,.08,.3,0,.05,0,15394012),this.box(this.sampleProp,.2,.01,.15,0,.096,0,13397312),this.truck(this.truckProp),this.truck(this.departure),this.departure.visible=!1,this.check=this.box(this.dynamic,.24,.13,.24,0,0,0,6553534,.65),this.cameraInput(this.renderer.domElement),new ResizeObserver(()=>{this.resize(),this.dirty=!0,u()}).observe(t),this.resize()}m(t,e=0){let o=t+":"+e;return this.mats.has(o)||this.mats.set(o,new et({color:t,roughness:.76,metalness:.15,emissive:t,emissiveIntensity:e})),this.mats.get(o)}box(t,e,o,r,n,s,i,l,c=0){let a=new T(this.geo,this.m(l,c));return a.scale.set(e,o,r),a.position.set(n,s,i),t.add(a),a}parcel(t,e,o,r,n=.55,s=.4,i=.52){this.box(t,n,s,i,e,o+s/2,r,10975571),this.box(t,n*.21,.013,i*.99,e,o+s+.006,r,15056256),this.box(t,n*.23,.018,i*.31,e+n*.22,o+s+.012,r,15986143)}basket(t){this.box(t,.92,.06,.64,0,.035,0,8293525);for(let e of[-1,1]){for(let o of[.12,.44])this.box(t,.94,.038,.035,0,o,.32*e,12372949),this.box(t,.035,.038,.64,.46*e,o,0,12372949);for(let o=-4;o<=4;o++)this.box(t,.018,.35,.022,o*.104,.27,.32*e,10861e3);for(let o=-2;o<=2;o++)this.box(t,.022,.35,.018,.46*e,.27,o*.13,10861e3)}this.parcel(t,-.2,.06,0,.35,.28,.43),this.parcel(t,.19,.06,.01,.34,.32,.38)}truck(t){this.box(t,1.1,.54,1.86,0,.56,-.08,14869990),this.box(t,1.13,.63,1,0,.48,.89,13073751),this.box(t,.91,.25,.02,0,.67,1.397,3887977);for(let e of[-.53,.53])for(let o of[-.63,.91])this.box(t,.23,.33,.36,e,.19,o,2107181);this.box(t,.1,.34,1.6,.555,.6,-.14,15903095)}model(){if(buying)return this.buildLabels([]);let t=this.scene,e=this.box.bind(this,t);e(43,.24,22,0,-.19,1,1318958),e(40,.022,2.55,0,-.052,9.12,2304817);for(let n=-19;n<=19;n+=1.9)e(.87,.024,.055,n,-.035,9.15,8289645);for(let[n,s]of[[-11.7,"510"],[11.8,"02"]]){let i=E[s],l=s==="02"?3360601:2834518;e(15.9,.3,16.9,n,-.105,-.92,s==="02"?2240833:1847619),e(16.1,.16,.14,n,.18,7.5,i),e(16.1,1.7,.25,n,.87,-9.42,l),e(.24,1.65,13.2,n+(s==="02"?7.92:-7.92),.85,-2.82,l),e(15.8,.06,.3,n,1.75,-9.4,i);for(let a=-7;a<=7;a+=2)e(.085,.019,16.4,n+a,.057,-.9,3031633),e(15.6,.018,.065,n,.057,a-1,3031633);for(let a=-7;a<=7;a+=3.5)e(.18,1.77,.24,n+a,.88,-9.21,10201004)}let o=(n,s,i)=>{let l=i==="02"?9339513:5997479;for(let c of[-.48,.48])for(let a of[-1.37,1.37])e(.095,1.76,.08,n+a,.92,s+c,10398900);for(let c=0;c<4;c++){let a=.19+c*.42;e(2.85,.077,1.09,n,a,s,8293780);for(let d=0;d<5;d++){let x=n-1.09+d*.545,b=(c+d)%3===0?l:i==="02"?7630439:3958412;e(.46,.22,.76,x,a+.16,s,b),e(.27,.068,.013,x,a+.16,s+.386,15656150)}}};[[6.6,-7],[6.6,-4],[6.6,-1.1],[10.2,-7],[12.9,-7],[-15.6,-7],[-12,-7],[-8.4,-7],[-15.8,-4.2],[-12.6,-2.7],[-8.8,-3.6]].forEach(([n,s])=>o(n,s,n>0?"02":"510"));let r=["recv","inQC","diag","photo","label","qc2","merge","qc510"];for(let n of r){let[s,i,,l]=P[n],c=E[l];e(2.1,.14,1.02,s,.92,i-.5,8886950);for(let a of[-.84,.84])for(let d of[-.34,.34])e(.075,.85,.075,s+a,.45,i-.5+d,7175303);if(e(.68,.06,.35,s-.32,1.02,i-.47,c),n==="diag"){for(let a=0;a<3;a++)this.parcel(t,s-.65+a*.31,1.06,i-.61,.24,.1,.33);e(.47,.018,.38,s+.5,1.01,i-.38,16511972),e(.04,.025,.31,s+.63,1.04,i-.36,1535412),e(.56,.42,.05,s+.48,1.37,i-.89,1450285),e(.48,.32,.01,s+.48,1.37,i-.86,4300236),e(.045,.27,.05,s+.48,1.11,i-.89,1450285)}n==="label"&&(e(.48,.27,.46,s+.47,1.12,i-.56,2504261),e(.28,.028,.35,s+.47,1.06,i-.3,15395034)),n==="photo"&&(e(.61,.74,.035,s+.33,1.24,i-.89,15723488),e(.21,.17,.15,s-.13,1.26,i-.22,2701119)),l==="QC"&&e(.27,.44,.035,s+.54,1.22,i-.85,c)}for(let n of["gate","out2","out510","freeze"]){let[s,i,,l]=P[n];if(e(2.44,.022,1.58,s,.079,i,E[l]),n==="freeze")e(2.23,.024,1.39,s,.091,i,3621199),this.parcel(t,s+.62,.11,i+.31,.46,.29,.48);else{for(let c of[-.97,.97])e(.1,1.52,.14,s+c,.81,i+.61,10399413);e(2.03,.11,.14,s,1.57,i+.61,E[l])}}this.buildLabels(r)}
buildLabels(r){
 this.labels={};
 Object.entries(P).filter(([id,n])=>n[2]&&(!buying||id.startsWith("p-"))).forEach(([n,[s,i,l,c]])=>{let a=document.createElement("div");a.className="label",a.dataset.node=n,a.style.setProperty("--tone","#"+new U(E[c]).getHexString()),a.textContent=l,p("labels").append(a),this.labels[n]={el:a,v:new q(s,n.startsWith("s-")?1.38:[...r,"reserve","rack","rack510"].includes(n)?2.06:1.84,i)}}),this.routeGroup=new g,this.scene.add(this.routeGroup)}person(t){let e=new g,o=this.box.bind(this,e),r=new T(new O(.193,12,8),this.m(13609614));r.position.y=1.43,e.add(r),o(.37,.1,.38,0,1.56,0,t),o(.39,.41,.24,0,1.05,0,t),o(.36,.11,.24,0,.84,0,3161671),e.legs=[],e.arms=[];for(let n of[-1,1]){let s=new g;s.position.set(n*.105,.83,0),e.add(s),this.box(s,.14,.59,.15,0,-.3,0,3161671),this.box(s,.16,.14,.25,0,-.68,.047,1976111),e.legs.push(s);let i=new g;i.position.set(n*.239,1.2,.02),e.add(i),this.box(i,.105,.37,.13,0,-.19,0,t),this.box(i,.095,.09,.11,0,-.41,0,13609614),e.arms.push(i)}return e}makeTrails(){this.drawnStep=null}
       drawStepTrail(step){if(this.drawnStep===step)return;this.drawnStep=step;
          for(const child of [...this.routeGroup.children]){this.routeGroup.remove(child);child.geometry.dispose();child.material.dispose();}
          for(const path of [step.path,step.second].filter(Boolean)){
            if(path.length<2)continue;const kind=motionKind(step), points=trace3(R(channelPath(step,path)).map(i=>i.setY(.153)),kind);const curve=new Z;
            for(let i=1;i<points.length;i++)curve.add(new J(points[i-1],points[i]));
            const line=new T(new tt(curve,Math.max(12,points.length*7),.066,4,false),
              new A({color:path===step.path?transportMeta[kind].color:0x94acbb,transparent:true,
                     opacity:path===step.path?.94:.43,depthWrite:false,toneMapped:false}));
            if(buying)line.position.y=1.48;
            this.routeGroup.add(line);
          }
       }change(t,e){this.salesModel.visible=isSale(k),this.drawStepTrail(t),this.step=t,this.route=R(channelPath(t,t.path)),this.secondary=t.second?R(t.second):null,this.beacon.position.copy(this.route.at(-1)),this.beacon.position.y=.17;let o=[...this.route,...this.secondary||[]],r=1/0,n=-1/0,s=1/0,i=-1/0;o.forEach(d=>{r=Math.min(d.x,r),n=Math.max(d.x,n),s=Math.min(d.z,s),i=Math.max(d.z,i)}),this.current=new Set([...channelPath(t,t.path),...t.second||[]].filter(d=>P[d][2]));let l=n-r,c=i-s,a=r<0&&n>0;this.target.set((n+r)/2,0,(i+s)/2-.8),this.overviewTarget=this.target.clone(),this.goalSpan=a?Math.max(l+(this.w<600?16:8),this.w<600?38:32):Math.max(9,l+6,c+6),this.overviewSpan=this.goalSpan;
 if(buying){
   this.showPeers(this.current);
   this.beacon.position.y=1.68;
   if(e===0){
     this.target.set(buying.floorX,0,0);this.overviewTarget=this.target.clone();
   }
   this.fitPurchase=()=>{
    const aspect=this.w/Math.max(1,this.h);
    const width=e===0?35:Math.max(13,l+9+c*.30);
    const depth=e===0?24:Math.max(11,c+7+l*.26);
    this.overviewSpan=Math.max(width,depth*aspect);
    if(!this.follow||j.matches)this.goalSpan=this.overviewSpan;
   };
   this.fitPurchase();
 }
 (!this.initial||j.matches)&&(this.focus.copy(this.target),this.span=this.goalSpan,this.initial=!0),p("viewTitle").textContent=isSale(k)?"فروش · طبقهٔ اول ساختمان ۵۱۰":a?"\u0646\u0645\u0627\u06CC \u0627\u0631\u062A\u0628\u0627\u0637 \u062F\u0648 \u0627\u0646\u0628\u0627\u0631":t.role==="510"?"\u0633\u0627\u062E\u062A\u0645\u0627\u0646 \u06F5\u06F1\u06F0":"\u0627\u0646\u0628\u0627\u0631 \u06F2",this.trails?.forEach((d,x)=>d.forEach(b=>{b.material.opacity=x===e?b.userData.glow?.1:1:b.userData.glow?0:.12,b.material.color.set(x===e?4377087:9940159),b.material.toneMapped=!1}));for(let[d,x]of Object.entries(this.labels))x.el.classList.toggle("hot",this.current.has(d)),x.el.hidden=!this.current.has(d),x.el.classList.toggle("exterior",office(k)&&["external","partner"].includes(P[d][3])),x.el.classList.toggle("partner",isSale(k)&&isPartner(d));this.dirty=!0,u()}sample(t,e){if(t.length===1)return[t[0].clone(),0];let o=t.slice(1).map((s,i)=>s.distanceTo(t[i])),r=o.reduce((s,i)=>s+i,0),n=e*r;for(let s=0;s<o.length;s++){if(n<=o[s]||s===o.length-1){let i=t[s],l=t[s+1];return[i.clone().lerp(l,Math.min(1,n/o[s])),Math.atan2(l.x-i.x,l.z-i.z)]}n-=o[s]}}move(t,e,o,r,n){let s=o*o*(3-2*o),[i]=this.sample(e,s),[l]=this.sample(e,Math.max(0,s-.035)),[c]=this.sample(e,Math.min(1,s+.035)),a=Math.atan2(c.x-l.x,c.z-l.z);t.position.copy(i),t.position.y=.07,t.rotation.y=a;let x=r>.1&&r<.87&&e.length>1&&!j.matches?Math.sin(s*(9+e[0].distanceTo(e.at(-1))*4))*.42*Math.min(1,o*8,(1-o)*8):0;return t.legs.forEach((b,M)=>b.rotation.x=x*(M===0?1:-1)),t.arms.forEach((b,M)=>b.rotation.x=n?-.92:-x*(M===0?1:-1)),[i,a]}track(){if(this.overviewTarget){if(this.follow&&!this.lost&&!j.matches){let t=office(k)?this.handoff.position:this.actor.visible?this.actor.position:this.truckProp.visible?this.truckProp.position:this.route.at(-1);this.target.set(t.x,buying?1.4:.75,t.z),this.goalSpan=Math.min(12,this.overviewSpan)}else this.target.copy(this.overviewTarget),this.goalSpan=this.overviewSpan;this.dirty=!0,u()}}pose(t){if(!this.step||t===this.previous&&this.step===this.previousStep)return;this.previous=t,this.previousStep=this.step;moveMotionFX(this,t);if(office(k)){
      const kind=motionKind(this.step), trace=cacheTrace(this,this.route,kind);
      const eased=kind==="stock"?0:t*t*(3-2*t);
      const dot=trace.at(eased,trace.origin);
      const turn=0;
      this.handoff.position.set(dot.x,.37,dot.z);
      this.handoff.rotation.y=turn;
      for(const prop of [this.actor,this.second,this.partnerBox,this.boxProp,this.basketProp,this.sampleProp,this.truckProp,this.departure,this.check])prop.visible=false;
      this.track(); this.dirty=true; u(); return;
    }let e=this.step.path.at(-1).startsWith("fleet")&&this.step.prop!=="truck",o=Math.min(1,Math.max(0,(t-.1)/(e?.6:.77))),{prop:r,check:n}=this.step,s=r==="truck",[i,l]=this.move(this.actor,s?this.route.slice(1):this.route,s?Math.max(0,(o-.42)/.58):o,t,r!=="none");if(s){let[c,a]=this.sample(this.route.slice(0,2),Math.min(1,o/.42)*.63);this.truckProp.position.copy(c),this.truckProp.rotation.y=a,this.truckProp.visible=!0}this.actor.visible=(!s||o>=.42)&&(!e||t<.72),this.second.visible=!!this.secondary,this.partnerBox.visible=!!this.secondary,this.secondary&&(this.move(this.second,this.secondary,o,t,!0),this.secondary.length===1&&(this.second.position.x-=.68),this.partnerBox.position.copy(this.second.position),this.partnerBox.translateY(.83),this.partnerBox.position.x+=Math.sin(this.second.rotation.y)*.42,this.partnerBox.position.z+=Math.cos(this.second.rotation.y)*.42);for(let[c,a]of Object.entries({box:this.boxProp,basket:this.basketProp,sample:this.sampleProp,truck:this.truckProp}))if(!(s&&c==="truck")&&(a.visible=(r===c||s&&o>=.42&&c==="box")&&(!e||t<.72),!!a.visible&&(a.rotation.y=l,a.position.copy(i),c!=="truck"))){let d=c==="basket"?.6:.87;a.position.y=d+(j.matches?0:.14*Math.sin(Math.PI*o)),a.position.x+=Math.sin(l)*.43,a.position.z+=Math.cos(l)*.43}if(this.departure.visible=e,e){let c=this.route.at(-1),a=Math.sign(c.x);this.departure.rotation.y=a*Math.PI/2,this.departure.position.set(c.x+a*Math.max(0,(t-.73)/.27)*5,.05,c.z+1.08)}this.track(),this.check.visible=!!(n&&t>.77),this.check.visible&&(this.check.position.set(i.x,2.02,i.z),this.check.rotation.y=t*4),this.dirty=!0,u()}resize(){this.w=this.host.clientWidth,this.h=this.host.clientHeight,this.fitPurchase?.(),this.renderer.setSize(this.w,this.h,!1)}preset(t){this.elev=t?1.566:.83,this.angle=t?0:.25,this.zoom=1,p("top").setAttribute("aria-pressed",String(t)),p("iso").setAttribute("aria-pressed",String(!t)),this.dirty=!0,u()}scale(t){this.zoom=Math.min(2.6,Math.max(.54,this.zoom*t)),this.dirty=!0,u()}cameraInput(t){let e=new Map,o=()=>{let[r,n]=[...e.values()];return n?Math.hypot(r.x-n.x,r.y-n.y):0};t.onpointerdown=r=>{e.set(r.pointerId,{x:r.clientX,y:r.clientY}),t.setPointerCapture(r.pointerId)},t.onpointermove=r=>{let n=e.get(r.pointerId);if(!n)return;let s=o();e.set(r.pointerId,{x:r.clientX,y:r.clientY});let i=o();if(s>0&&i>0){this.scale(i/s);return}this.angle-=(r.clientX-n.x)*.009,this.elev=Math.max(.36,Math.min(1.566,this.elev+(r.clientY-n.y)*.007)),p("top").setAttribute("aria-pressed",String(this.elev>1.54)),p("iso").setAttribute("aria-pressed",String(this.elev<=1.54)),this.dirty=!0,u()},t.onpointercancel=t.onlostpointercapture=t.onpointerup=r=>e.delete(r.pointerId),t.addEventListener("wheel",r=>{!r.ctrlKey&&!r.metaKey||(r.preventDefault(),this.scale(Math.exp(-r.deltaY*.0014)))},{passive:!1})}render(t){if(this.lost||!this.w||!this.h)return;if(this.focus.distanceTo(this.target)>.014||Math.abs(this.span-this.goalSpan)>.025){if(j.matches)this.focus.copy(this.target),this.span=this.goalSpan;else{let s=H(t*1e3);this.focus.lerp(this.target,s),this.span+=s*(this.goalSpan-this.span)}this.dirty=!0,u()}if(!this.dirty)return;this.dirty=!1;let e=this.w/this.h,o=Math.max(this.span,e*10)/this.zoom,r=o/e;this.cam.left=-o/2,this.cam.right=o/2,this.cam.top=r/2,this.cam.bottom=-r/2,this.cam.position.set(this.focus.x+38*Math.cos(this.elev)*Math.sin(this.angle),38*Math.sin(this.elev),this.focus.z+38*Math.cos(this.elev)*Math.cos(this.angle)),this.cam.lookAt(this.focus),this.cam.updateProjectionMatrix(),this.renderer.render(this.scene,this.cam);let n=[];for(let[s,{el:i,v:l}]of Object.entries(this.labels)){if(!this.current?.has(s))continue;let c=l.clone().project(this.cam),a=(1+c.x)*.5*this.w,d=(1-c.y)*.5*this.h,x=a,b=d;d-=18;let M=l._halfWidth || (l._halfWidth=i.offsetWidth/2+4);a>0&&a<this.w&&(a=Math.min(this.w-M,Math.max(M,a)));for(let[pt,B,dt]of n)Math.abs(a-pt)<M+dt&&Math.abs(d-B)<32&&(d=B>68?B-33:B+33);n.push([a,d,M]),i.style.visibility=a<23||a>this.w-23||d<29||d>this.h-8?"hidden":"visible",i.style.left=`${a}px`,i.style.top=`${d}px`,Y(i,a,d,x,b)}}},N=0;function u(){!N&&!document.hidden&&(N=requestAnimationFrame(ut))}try{
 const probe=document.createElement("canvas").getContext("webgl2");
 if(probe){probe.getExtension("WEBGL_lose_context")?.loseContext();m=new D(p("scene"))}
 else {setCameraAvailability(false);p("fallback").hidden=false}
}catch(h){setCameraAvailability(false),console.warn("Motion scene unavailable",h),p("fallback").hidden=!1}
section.onchange=()=>{
 const next={warehouse:'mixed',sales:'sales-order',purchase:'buy-demand'}[section.value];
 if(buying||section.value==='purchase')location.assign('/operations/?scenario='+next);
 else lt(next,true);
};
chooser.onchange=()=>{
  const url=new URL(location.href); url.searchParams.set("branch",chooser.value);url.searchParams.delete("step");
  history.replaceState({},"",url);
  if(buying){
    const step=Math.max(3,S);
    lt(k); I(step*v);
  }else lt(k);
};

setCameraAvailability(Boolean(m&&!m.lost));var rt=new URLSearchParams(location.search).get("scenario");const L=Number(new URLSearchParams(location.search).get("step"));
lt(Object.hasOwn(y,rt)?rt:"mixed");
if(buying)I(buying.start);
else if(Number.isInteger(L)&&L>=1&&L<=y[k].steps.length)I((L-1)*v);
function ut(h){N=0;const elapsed=W?Math.max(0,(h-W)/1e3):0; W=h; if(C){const end=y[k].steps.length*v;w=Math.min(end,w+elapsed*at);Q();if(w>=end)G(false)} if(C&&m&&elapsed>0&&!m.ratioAdjusted){
      m.slowFrames=elapsed>.027?m.slowFrames+1:Math.max(0,m.slowFrames-1);
      if(m.slowFrames>=9){m.renderer.setPixelRatio(Math.min(devicePixelRatio,m.w<600?.86:1));m.resize();m.ratioAdjusted=true;}
    }m?.render(Math.min(.08,elapsed));if(C)u()}document.addEventListener("visibilitychange",()=>{document.hidden?G(!1):u(),W=0;if(buying&&document.hidden)Q()});u();
