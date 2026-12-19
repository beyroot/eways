"""Patch the approved integrated replay bundle. Does not publish or change workflow data."""
from pathlib import Path

REPLAY = 'replay-sales-r09.js'
NEXT = 'replay-motion-r09.js'

MOTION = r'''
function salesSpatialPositions(){
  const role=(id,label)=>{const room=officeRooms.find(r=>r.id===id);
    const [x,z]=officeBox(room.box);
    return [56+x,z,label,"sales"];
  };
  return {
    "s-manager":role("manager","مدیر فروش"),
    "s-left":role("left","ایستگاه کارشناسی · بالا"),
    "s-right":role("right","ایستگاه کارشناسی · پایین"),
    "s-center":[70.8,-8.6,"ستاد · نقش فرایندی","external"],
    "s-supervisor":[73.6,-5.8,"سرپرست · نقش فرایندی","external"],
    "s-buyer":[70.9,7.5,"مشتری و پنل","external"],
    "s-panel":[73.6,3.9,"پنل سفارش","external"],
    "s-warehouse":[74.9,-1,"انبار و ارسال","external"],
    "s-tech":[39.8,-5,"واحد فنی","external"],
    "s-marketing":[47,-8.3,"مارکتینگ و انبار","external"],
    "s-support":[39.6,4.3,"پشتیبانی","external"],
    "s-review":[39.8,0,"بازبینی مدارک","external"],
    "s-finance":[74.1,-8.9,"واحد مالی","external"],
    "s-ticket":[44,8.8,"رسیدگی به تیکت","external"],
    "s-channel":[53,8.8,"کانال اطلاع‌رسانی","external"],
    "s-shipping":[61,8.8,"پیگیری ارسال","external"],
  };
}
function sharedSalesScenery(view,parent,positions){
  // Consume the canonical floor volumes, with their actual angle convention.
  const g2=new g;
  officeVolumes((x,y,z,w,h,d,color,id,kind,angle)=>{
    const mesh=view.box(g2,w,h,d,56+x,y,z,parseInt(color.slice(1),16));
    mesh.rotation.y=-angle;
  },0,false);
  for (const [x,z,,kind] of Object.values(positions)) {
    if(kind!=="external") continue;
    view.box(g2,1.32,.10,.91,x,.028,z,0x476174);
    view.box(g2,1.17,.016,.79,x,.09,z,0x658491);
    view.box(g2,.15,.13,.15,x,.172,z,0xb0c8d0);
  }
  const byMaterial=new Map;
  for (const mesh of g2.children) {
    const copies=byMaterial.get(mesh.material)||[];
    mesh.updateMatrix(); copies.push(mesh.matrix); byMaterial.set(mesh.material,copies);
  }
  for (const [material,copies] of byMaterial) {
    const batch=new K(view.geo,material,copies.length);
    copies.forEach((matrix,i)=>batch.setMatrixAt(i,matrix)); parent.add(batch);
  }
}
const routeDot = document.getElementById("motionProgress");
const flatLayer = document.getElementById("motionFallback");
const flatHeading = document.getElementById("fallback");
const svgNS="http://www.w3.org/2000/svg";
let flatStep,flatPath,flatDot,flatRing,flatLength=0;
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
    const all=[...step.path,...(step.second||[])];
    const coords=all.map(key=>P[key]); 
    let xmin=Math.min(...coords.map(x=>x[0])), xmax=Math.max(...coords.map(x=>x[0]));
    let zmin=Math.min(...coords.map(x=>x[1])), zmax=Math.max(...coords.map(x=>x[1]));
    const W=500,H=215,cx=(xmin+xmax)/2,cz=(zmin+zmax)/2;
    const zoom=Math.min(350/Math.max(2,xmax-xmin),112/Math.max(2,zmax-zmin));
    const project=key=>[(P[key][0]-cx)*zoom+W/2,(P[key][1]-cz)*zoom+H/2];
    const trace=keys=> 'M '+keys.map(key=>project(key).map(x=>x.toFixed(2)).join(' ')).join(' L ')+(keys.length===1?' l 0 .01':'');
    const geom={viewBox:'0 0 500 215',role:'img','aria-label':'مسیر شماتیک گام فعال'};
    const view=svgNode('svg',geom,flatLayer);
    if(step.second) svgNode('path',{d:trace(step.second),class:'trail secondary'},view);
    flatPath=svgNode('path',{d:trace(step.path),class:'trail'},view);
    flatLength=flatPath.getTotalLength();
    for(const key of new Set(all)){
      const [x,y]=project(key),title=P[key][2];
      if(!title)continue;
      svgNode('circle',{cx:x,cy:y,r:5,class:'station'},view);
      const tx=svgNode('text',{x,y:y-14},view); tx.textContent=title;
    }
    flatRing=svgNode('circle',{cx:W/2,cy:H/2,r:12,class:'motion-ring'},view);
    flatDot=svgNode('circle',{cx:W/2,cy:H/2,r:7,class:'motion-dot'},view);
  }
  const p=flatPath.getPointAtLength(flatLength*phase);
  for(const marker of [flatDot,flatRing]){
    marker.setAttribute('cx',p.x); marker.setAttribute('cy',p.y);
  }
  flatRing.setAttribute('r',String(11+7*phase));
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
  return {trail,arrival,plate,signal};
}
function moveMotionFX(view,phase){
  const fx=view.motionFX, path=view.route;
  if(!path?.length)return;
  const sales=isSale(k), still=path.length===1;
  const t=Math.max(0,Math.min(1,phase));
  const progress=t*t*(3-2*t);
  const [p]=view.sample(path,progress);
  const extreme=path.at(-1);
  for(const [i,dot] of fx.trail.entries()){
    const tau=progress-i*.07;
    dot.visible=!still && tau>=0 && (C||t>0);
    if (!dot.visible) continue;
    let [point]=view.sample(path,tau);
    dot.position.set(point.x,.22+Math.sin(Math.PI*tau)*.14,point.z);
    dot.scale.setScalar(i===0?1.55:1.25-i*.12);
    dot.material.opacity=i===0?.96:Math.max(.10,.6-i*.115);
  }
  fx.arrival.visible=true;
  fx.arrival.position.set(extreme.x,.179,extreme.z);
  const strength=still?Math.sin(Math.PI*t):Math.max(0,(t-.73)/.27);
  const swell=1+1.4*strength;
  fx.arrival.scale.setScalar(swell);
  fx.arrival.material.opacity=.24+.57*strength;
  fx.plate.position.set(p.x,.171,p.z);
  fx.plate.scale.setScalar(1+(still?.65:0)*Math.sin(Math.PI*t));
  fx.plate.visible=true;
  fx.signal.visible=sales;
  if(sales){
    fx.signal.rotation.y=still?Math.PI*t/3:view.handoff.rotation.y;
    fx.signal.position.set(p.x,.43+(j.matches?0:Math.sin(Math.PI*t)*.20),p.z);
    fx.signal.scale.setScalar(1+(still?.26:0)*Math.sin(Math.PI*t));
  }
}
'''

def integrate_motion(out: Path):
    js=out/'assets'/REPLAY
    original=js.read_text()
    data=out/'assets'/'sales-replay-data.js'
    html=out/'operations/index.html'
    page=html.read_text()

    def patch(s, a, b):
        assert s.count(a)==1, a
        return s.replace(a,b,1)
    def sw(a,b):
        nonlocal original
        original=patch(original,a,b)
    sw('import { SALES, SALES_POS } from "./sales-replay-data.js";',
       'import { SALES, SALES_POS } from "./sales-replay-data.js";\nimport { officeVolumes,officeRooms,officeBox } from "/assets/sales-floor510.js?v=2";')
    sw('Object.assign(P,SALES_POS);','Object.assign(P,SALES_POS,salesSpatialPositions());')
    sw('this.model();this.salesModel=new g;this.salesModel.visible=false;this.scene.add(this.salesModel);addSalesModel(this,this.salesModel,SALES_POS);this.handoff=this.box(this.salesModel,.24,.16,.24,55,.35,0,4501503,.55);',
       'this.model();this.salesModel=new g;this.salesModel.visible=false;this.scene.add(this.salesModel);sharedSalesScenery(this,this.salesModel,Object.fromEntries(Object.entries(P).filter(([id])=>id.startsWith("s-"))));this.handoff=new g;this.motionFX=buildMotionFX(this);')
    # The desktop/mobile DPR bounds are intentionally conservative for WebGL devices.
    sw('Math.min(devicePixelRatio,1.6)', 'Math.min(devicePixelRatio,matchMedia("(max-width:700px)").matches?1.15:1.40)')
    # In the sales plan, labels use the stage's real geometry, not legacy desk rectangles.
    sw('SALES[k].link,o.textContent="نمودار و دانلود BPMN"','"/studio/?flow="+k+"#process",o.textContent="نمودار و دانلود BPMN"')
    # Defer trails to the selected step; no translucent overdraw from ghost trails across other stages.
    sw('makeTrails(t){for(;this.routeGroup.children.length;){let e=this.routeGroup.children[0];this.routeGroup.remove(e),e.geometry.dispose(),e.material.dispose()}this.trails=t.steps.map(e=>[e.path,e.second].filter(Boolean).filter(r=>r.length>1).flatMap(r=>{let n=R(r).map(i=>i.setY(.148)),s=new Z;for(let i=1;i<n.length;i++)s.add(new J(n[i-1],n[i]));return[.048,.145].map(i=>{let l=new T(new tt(s,Math.max(12,n.length*14),i,5,!1),new A({color:16763768,transparent:!0,opacity:.18,depthWrite:!1}));return l.userData.glow=i>.1,this.routeGroup.add(l),l})}))}',
       '''makeTrails(){this.drawnStep=null}
       drawStepTrail(step){if(this.drawnStep===step)return;this.drawnStep=step;
          for(const child of [...this.routeGroup.children]){this.routeGroup.remove(child);child.geometry.dispose();child.material.dispose();}
          for(const path of [step.path,step.second].filter(Boolean)){
            if(path.length<2)continue;const points=R(path).map(i=>i.setY(.153));const curve=new Z;
            for(let i=1;i<points.length;i++)curve.add(new J(points[i-1],points[i]));
            const line=new T(new tt(curve,Math.max(12,points.length*7),.066,4,false),
              new A({color:path===step.path?0x54cdff:0x94acbb,transparent:true,
                     opacity:path===step.path?.94:.43,depthWrite:false,toneMapped:false}));
            this.routeGroup.add(line);
          }
       }''')
    sw('this.salesModel.visible=isSale(k),this.step=t,this.route=','this.salesModel.visible=isSale(k),this.drawStepTrail(t),this.step=t,this.route=')
    sw('Math.max(l+(this.w<600?11:7),30)', 'Math.max(l+(this.w<600?16:8),this.w<600?38:32)')
    sw('a.position.y=d+.14*Math.sin(Math.PI*o)', 'a.position.y=d+(j.matches?0:.14*Math.sin(Math.PI*o))')
    sw('if(this.follow){let t=', 'if(this.follow&&!j.matches){let t=')
    sw('this.motionFX=buildMotionFX(this);', 'this.motionFX=buildMotionFX(this);this.slowFrames=0;this.ratioAdjusted=false;')

    sw('this.previousStep=this.step;if(isSale(k)){','this.previousStep=this.step;moveMotionFX(this,t);if(isSale(k)){')
    sw('if(this.focus.distanceTo(this.target)>.014||Math.abs(this.span-this.goalSpan)>.02)',
       'if(this.focus.distanceTo(this.target)>.014||Math.abs(this.span-this.goalSpan)>.025)')
    sw('let M=i.offsetWidth/2+4;', 'let M=l._halfWidth || (l._halfWidth=i.offsetWidth/2+4);')
    # The original timeline was an accumulated, capped delta. Use actual monotonic deltas
    # for playback; only camera interpolation still receives clamped frame time.
    sw('function G(h){C=h,h&&u(),p("play").textContent=h?',
       'function G(h){h&&!C&&(W=0),C=h,h&&u(),p("play").setAttribute("aria-pressed",String(h)),p("play").textContent=h?')
    sw('m?.pose(j.matches?e>.5?1:0:e)}','routeDot.style.setProperty("--phase",e),flatMotion(h[t],e),m?.pose(j.matches&&!C?(e>.5?1:0):e)}')
    sw('function ut(h){N=0;let t=Math.min(.085,(h-(W||h))/1e3);W=h,C&&(w=Math.min(y[k].steps.length*v,w+t*at),w>=y[k].steps.length*v&&G(!1),Q()),m?.render(t),C&&u()}',
       '''function ut(h){N=0;const elapsed=W?Math.max(0,(h-W)/1e3):0; W=h; if(C){const end=y[k].steps.length*v;w=Math.min(end,w+elapsed*at);Q();if(w>=end)G(false)} if(C&&m&&elapsed>0&&!m.ratioAdjusted){
      m.slowFrames=elapsed>.027?m.slowFrames+1:Math.max(0,m.slowFrames-1);
      if(m.slowFrames>=9){m.renderer.setPixelRatio(Math.min(devicePixelRatio,m.w<600?.86:1));m.resize();m.ratioAdjusted=true;}
    }m?.render(Math.min(.08,elapsed));if(C)u()}''')
    # Declare motion helpers after imports, before any replay initialization.
    sw('var P=',MOTION+'\nvar P=')
    (out/'assets'/NEXT).write_text(original)
    js.unlink()

    page=patch(page,REPLAY,NEXT)
    page=patch(page,'نمای سه‌بعدی در این مرورگر در دسترس نیست؛ از گام‌های فرایند استفاده\n            کنید.',
               '<p>نمای دوبعدی جایگزین · گام‌ها و حرکت همچنان در دسترس‌اند.</p><div id="motionFallback"></div>')
    page=patch(page,'<div class="trans">','<div id="motionProgress" aria-hidden="true"></div><div class="trans">')
    page=patch(page,'</head>', '''<style>
#scene .fail{position:absolute;inset:0;display:grid;grid-template-rows:auto 1fr;place-items:stretch;padding:10px 14px;color:#d7e6ee;text-align:center;font-size:.82rem}
#scene .fail[hidden]{display:none!important}
#scene .fail p{margin:0}
#motionFallback{min-height:0}
#motionFallback svg{width:100%;height:100%;display:block}
#motionFallback .trail{fill:none;stroke:#54cdff;stroke-width:3}
#motionFallback .secondary{stroke:#9aafbf;stroke-dasharray:4 5}
#motionFallback .station{fill:#a8bfc7}
#motionFallback .motion-ring{fill:none;stroke:#ffc174;stroke-width:1.5}
#motionFallback .motion-dot{fill:#fff8df;stroke:#54cdff;stroke-width:2}
#motionFallback text{fill:#f4f6f6;font-size:13px;text-anchor:middle;paint-order:stroke;stroke:#142638;stroke-width:3px}
#motionProgress{height:3px;background:rgba(111,156,186,.25);overflow:hidden}
#motionProgress::after{content:"";display:block;width:100%;height:100%;transform-origin:right;transform:scaleX(var(--phase,0));background:#54cdff}
</style></head>''')
    html.write_text(page)
