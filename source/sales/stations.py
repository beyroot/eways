"""Semantic station / contact extension to the verified R09 replay."""
from pathlib import Path

STATIONS_JS = r'''
const transportMeta={
  call:{label:"تماس تلفنی",color:0x7ee6c6,css:"#7ee6c6"},
  ticket:{label:"تیکت و ارجاع",color:0xeec083,css:"#eec083"},
  goods:{label:"کالا و بسته",color:0xf4ab72,css:"#f4ab72"},
  stock:{label:"ناموجودی · رسیدگی موردی",color:0xf6b47c,css:"#f6b47c"},
  data:{label:"گردش اطلاعات",color:0x54cdff,css:"#54cdff"},
};
function motionKind(step){
  if(!step)return "data";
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
  el.dataset.channel=kind; el.style.setProperty("--channel",info.css);el.textContent=info.label;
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
  const special=fx.special[kind], sales=step.path[0]?.startsWith("s-");
  for (const [label,mesh] of Object.entries(fx.special))mesh.visible=sales&&label===kind;
  if(!sales || !special)return;
  // Stay outside of walking animation: these travel along symbolic data links.
  const ease=Math.sin(Math.PI*phase), u=phase<=.5?phase*2:(1-phase)*2;
  const height=kind==="call"?Math.max(.65,p.y+.5):kind==="ticket"?.67:kind==="goods"?.42:.64;
  special.position.set(p.x,height+(j.matches?0:kind==="ticket"?.23*ease:kind==="stock"?.10*ease:0),p.z);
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
'''

def integrate_stations(out: Path):
    motion=out/'assets/replay-motion-r09.js'
    page=out/'operations/index.html'
    s=motion.read_text()
    h=page.read_text()
    def change(v,a,b):
        assert v.count(a)==1,a
        return v.replace(a,b,1)
    def patch(a,b):
        nonlocal s
        s=change(s,a,b)
    patch('var P=', STATIONS_JS+'\nvar P=')
    patch('for (const [x,z,,kind] of Object.values(positions)) {\n    if(kind!=="external") continue;\n    view.box(g2,1.32,.10,.91,x,.028,z,0x476174);\n    view.box(g2,1.17,.016,.79,x,.09,z,0x658491);\n    view.box(g2,.15,.13,.15,x,.172,z,0xb0c8d0);\n  }',
          'for (const [id,[x,z,,kind]] of Object.entries(positions)) if(kind==="external") exteriorBox(view,g2,id,x,z);')
    patch('return {trail,arrival,plate,signal};','return {trail,arrival,plate,signal,special:stationArtifacts(view)};')
    patch('function moveMotionFX(view,phase){','function moveMotionFX(view,phase){\n  const kind=motionKind(view.step), info=transportMeta[kind];')
    patch('const sales=isSale(k), still=path.length===1;', 'const sales=isSale(k), still=path.length===1, trace=cacheTrace(view,path,kind);')
    patch('const [p]=view.sample(path,progress);','const p=trace.at(progress,trace.origin);\n  moveChannel(view,view.step,t,fx,p,kind);')
    patch('let [point]=view.sample(path,tau);','const point=trace.at(tau);')
    patch('dot.position.set(point.x,.22+Math.sin(Math.PI*tau)*.14,point.z);','dot.position.set(point.x,.22+point.y+(j.matches?0:Math.sin(Math.PI*tau)*.10),point.z);\n    dot.material.color.set(i===0?0xf2ffff:info.color);')
    patch('fx.signal.visible=sales;','fx.signal.visible=sales&&kind==="data";')
    patch('p("next").disabled=t===h.length-1,m?.change(h[t],t)', 'p("next").disabled=t===h.length-1,semanticStep(h[t]),m?.change(h[t],t)')
    # Use a single accessible DOM label rather than reliance on color alone.
    patch('if(path.length<2)continue;const points=R(path).map(i=>i.setY(.153));const curve=new Z;',
          'if(path.length<2)continue;const kind=motionKind(step), points=trace3(R(channelPath(step,path)).map(i=>i.setY(.153)),kind);const curve=new Z;')
    patch('this.route=R(t.path),this.secondary=', 'this.route=R(channelPath(t,t.path)),this.secondary=')
    patch('this.current=new Set([...t.path,...t.second||[]]', 'this.current=new Set([...channelPath(t,t.path),...t.second||[]]')
    patch('const all=[...step.path,...(step.second||[])];','const primary=channelPath(step,step.path),all=[...primary,...(step.second||[])];')
    patch('path===step.path?0x54cdff:0x94acbb','path===step.path?transportMeta[kind].color:0x94acbb')
    patch('x.el.hidden=!this.current.has(d);','x.el.hidden=!this.current.has(d),x.el.classList.toggle("exterior",isSale(k)&&P[d][3]==="external");')
    patch('let flatStep,flatPath,flatDot,flatRing,flatLength=0;','let flatStep,flatPath,flatDot,flatRing,flatGlyph,flatLength=0;')
    patch('const trace=keys=> \'M \'+keys.map(key=>project(key).map(x=>x.toFixed(2)).join(\' \')).join(\' L \')+(keys.length===1?\' l 0 .01\':\'\');',
          '''const kind=motionKind(step),col=transportMeta[kind].css;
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
          };''')
    patch("svgNode('path',{d:trace(step.path),class:'trail'},view)","svgNode('path',{d:trace(primary),class:'trail',style:'stroke:'+col},view)")
    patch("svgNode('circle',{cx:x,cy:y,r:5,class:'station'},view);","if(P[key][3]==='external')svgNode('rect',{x:x-10,y:y-7,width:20,height:14,rx:2,class:'station-box'},view);else svgNode('circle',{cx:x,cy:y,r:5,class:'station'},view);")
    patch("flatDot=svgNode('circle',{cx:W/2,cy:H/2,r:7,class:'motion-dot'},view);",
          "flatDot=svgNode('circle',{cx:W/2,cy:H/2,r:7,class:'motion-dot'},view);flatDot.style.display='none';\n    flatGlyph=svgNode('path',{d:FLAT_ICONS[kind],class:'motion-glyph',style:'--symbol:'+col,'data-kind':kind},view);")
    patch("flatRing.setAttribute('r',String(11+7*phase));","flatRing.setAttribute('r',String(11+7*phase));flatGlyph.setAttribute('transform','translate('+p.x+' '+p.y+')'+(matchMedia('(max-width:600px)').matches&&['call','ticket'].includes(flatGlyph.dataset.kind)?' scale(1.15)':''));")
    patch('const progress=t*t*(3-2*t);','const progress=kind==="stock"?0:t*t*(3-2*t);')
    patch('dot.visible=!still && tau>=0 && (C||t>0);','dot.visible=kind!=="stock"&&!still && tau>=0 && (C||t>0);')
    patch('flatLength=flatPath.getTotalLength();','flatLength=kind==="stock"?0:flatPath.getTotalLength();')
    patch('s-center":[70.8,-8.6,"ستاد · نقش فرایندی","external"]','s-center":officeRooms.find(r=>r.id==="staff")?.box?role("staff","کارشناسان ستادی"):[56,-2.8,"کارشناسان ستادی","sales"]')
    motion.write_text(s)

    h=change(h,'<div class="serial" id="serial"></div>','<div class="serial" id="serial"></div><p id="stageChannel" hidden></p>')
    h=change(h,'<span><i style="--c:#54cdff"></i>مسیر گردش اطلاعات</span>',
        '<span><i style="--c:#54cdff"></i>گردش اطلاعات</span><span><i style="--c:#7ee6c6"></i>تماس تلفنی</span><span><i style="--c:#eec083"></i>تیکت و ارجاع</span><span><i style="--c:#f4ab72"></i>کالا و بسته</span>')
    h=change(h,'</head>','''<style>
#stageChannel{display:inline-block;padding:1px 8px;margin:.3rem 0 0;border-inline-start:3px solid var(--channel,#54cdff);background:#edf2f6;color:#243e50;font-size:.77rem;font-weight:700;white-space:normal}
#stageChannel[hidden]{display:none}
#labels .label.exterior{border-block-start:2px solid #a8bdca}
#motionFallback .station-box{fill:#30495f;stroke:#adbfcb;stroke-width:1.1}
#motionFallback .motion-glyph{fill:var(--symbol);stroke:#102335;stroke-width:1.5;stroke-linejoin:round;filter:drop-shadow(0 0 4px #10233785)}
#motionFallback .motion-glyph[data-kind="ticket"]{stroke:#795233}
</style></head>''')
    page.write_text(h)
