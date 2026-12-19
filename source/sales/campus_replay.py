"""Campus replay release adapter. Input: unpacked verified Sales-Routes release."""
from pathlib import Path

def integrate_campus_replay(root: Path):
    js=root/'assets/replay-motion-r09.js'
    html=root/'operations/index.html'
    source=js.read_text()
    def rep(before,after):
        nonlocal source
        if source.count(before)!=1: raise ValueError(f'Replay release mismatch: {before[:100]}')
        source=source.replace(before,after)
    rep('function salesSpatialPositions(){','''const partnerKeys=new Set(["s-buyer","s-shipping"]);
const isPartner=id=>partnerKeys.has(id);
function salesSpatialPositions(){''')
    rep('[73.6,-5.8,"سرپرست · نقش فرایندی","external"]','officeRooms.some(r=>r.id==="supervisor")?role("supervisor","سرپرست فروش"):[71.8,-5.8,"سرپرست · نقش فرایندی","external"]')
    rep('[70.9,7.5,"مشتری و پنل","external"]','[77.6,3.1,"مشتری / فروشگاه","partner"]')
    rep('[61,8.8,"پیگیری ارسال","external"]','[77.6,-3.1,"پیمانکار ارسال","partner"]')
    rep('[73.6,3.9,"پنل سفارش","external"]','[71.7,3.9,"پنل سفارش","external"]')
    rep('[74.9,-1,"انبار و ارسال","external"]','[71.7,-.2,"انبار و ارسال","external"]')
    rep('if(kind==="external") exteriorBox(view,g2,id,x,z);','''if(kind==="external") exteriorBox(view,g2,id,x,z);
  // Delineate the schematic external partners from the building and other teams.
  const px=77.6, accent=0xdbac72;
  view.box(g2,6.8,.15,13.3,px,-.085,0,0x253641);
  for(let i=0;i<11;i++){
    const z=(i-5)*1.14;
    for(const x of [74.38,80.82])view.box(g2,.08,.025,.64,x,.023,z,accent,.25);
  }
  for(const z of [-6.39,0,6.39])for(let i=0;i<6;i++)
    view.box(g2,.59,.025,.08,px+(i-2.5)*1.065,.023,z,accent,.25);
  for(const id of partnerKeys)partnerBay(view,g2,id,...positions[id].slice(0,2));''')
    rep('officeVolumes((x,y,z,w,h,d,color,id,kind,angle)=>{','officeVolumes((x,y,z,w,h,d,color,id,kind,angle,triangle)=>{')
    rep('mesh.rotation.y=-angle;', '''mesh.rotation.y=-angle;
    if(triangle){
      if(!view.replayTriangle){
        const geometry=view.geo.clone(), pos=geometry.getAttribute("position");
        for(let i=0;i<pos.count;i++)if(pos.getX(i)<0)pos.setZ(i,0);
        pos.needsUpdate=true; geometry.computeVertexNormals(); geometry.computeBoundingSphere();
        view.replayTriangle=geometry;
      }
      mesh.geometry=view.replayTriangle;
    }''')
    rep('''  const byMaterial=new Map;
  for (const mesh of g2.children) {
    const copies=byMaterial.get(mesh.material)||[];
    mesh.updateMatrix(); copies.push(mesh.matrix); byMaterial.set(mesh.material,copies);
  }
  for (const [material,copies] of byMaterial) {
    const batch=new K(view.geo,material,copies.length);
    copies.forEach((matrix,i)=>batch.setMatrixAt(i,matrix)); parent.add(batch);
  }''','''  const byGeometry=new Map;
  for (const mesh of g2.children) {
    const mats=byGeometry.get(mesh.geometry)||new Map();
    const copies=mats.get(mesh.material)||[];
    mesh.updateMatrix(); copies.push(mesh.matrix);
    mats.set(mesh.material,copies); byGeometry.set(mesh.geometry,mats);
  }
  for (const [geometry,mats] of byGeometry) for(const [material,copies] of mats){
    const batch=new K(geometry,material,copies.length);
    copies.forEach((matrix,i)=>batch.setMatrixAt(i,matrix)); parent.add(batch);
  }''')
    rep('function exteriorBox(view,group,id,x,z){','''function partnerBay(view,group,id,x,z){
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
function exteriorBox(view,group,id,x,z){''')
    rep('external:10398900},R=', 'external:10398900,partner:14593138},R=')
    rep('x.el.classList.toggle("exterior",isSale(k)&&P[d][3]==="external")','x.el.classList.toggle("exterior",isSale(k)&&["external","partner"].includes(P[d][3])),x.el.classList.toggle("partner",isSale(k)&&isPartner(d))')
    rep('const [dot,turn]=this.sample(this.route,t)','''const kind=motionKind(this.step), trace=cacheTrace(this,this.route,kind);
      const eased=kind==="stock"?0:t*t*(3-2*t);
      const dot=trace.at(eased,trace.origin);
      const turn=0''')
    rep('m?.pose(j.matches&&!C?(e>.5?1:0):e)','m?.pose(e)')
    rep('p("fallback").hidden=!1,this.lost=!0','p("fallback").hidden=!1,this.lost=!0, Q()')
    rep('if(this.follow&&!j.matches)', 'if(this.follow&&!this.lost&&!j.matches)')
    rep('p("follow").hidden=!0,console.warn', 'setCameraAvailability(false),console.warn')
    rep('p("fallback").hidden=!1,this.lost=!0, Q()', 'p("fallback").hidden=!1,this.lost=!0,setCameraAvailability(false),Q()')
    rep('this.lost=!1,this.dirty=!0,u(),p("fallback").hidden=!0','this.lost=!1,this.dirty=!0,u(),p("fallback").hidden=!0,setCameraAvailability(true)')
    rep('p("iso").onclick=', '''function setCameraAvailability(available){
  for(const id of ["top","iso","zin","zout"])p(id).disabled=!available;
  p("follow").disabled=!available||j.matches;
  p("follow").hidden=!available||j.matches;
  p("follow").title=j.matches?"در حالت حرکت کمتر، دوربین ثابت می‌ماند":"";
}
j.addEventListener("change",()=>{setCameraAvailability(Boolean(m&&!m.lost));m?.track()});
p("iso").onclick=''')
    rep('var rt=new URLSearchParams(location.search).get("scenario");','setCameraAvailability(Boolean(m&&!m.lost));var rt=new URLSearchParams(location.search).get("scenario");')
    rep('if(P[key][3]===\'external\')svgNode', '''if(isPartner(key)){
        svgNode('rect',{x:x-19,y:y-11,width:38,height:22,rx:2,class:'partner-box','data-partner':key},view);
        const mark=key==="s-buyer"?"M -4 -2 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0 M -8 8 q 0 -6 8 -6 t8 6 M -9 8 h18":"M -11 -7 h13 v5 h5 l4 4 v3 h-22 Z M -7 7 a2 2 0 1 0 0 -.01 M 7 7 a2 2 0 1 0 0 -.01";
        svgNode('path',{d:mark,class:'partner-icon',transform:'translate('+x+' '+y+')'},view);
      }else if(P[key][3]==='external')svgNode''')
    rep('if(step.second) svgNode(\'path\',{d:trace(step.second),class:\'trail secondary\'},view);','''flatCompanion=null; flatCompanionPath=null;
    if(step.second){
      flatCompanionPath=svgNode('path',{d:trace(step.second),class:'trail secondary'},view);
      flatCompanion=svgNode('path',{d:FLAT_ICONS.goods,class:'motion-glyph',style:'--symbol:#a9b8cf','data-kind':'companion'},view);
    }''')
    rep('let flatStep,flatPath,flatDot,flatRing,flatGlyph,flatLength=0;','let flatStep,flatPath,flatDot,flatRing,flatGlyph,flatCompanion,flatCompanionPath,flatLength=0;')
    rep('const p=flatPath.getPointAtLength(flatLength*phase);','''const u=phase*phase*(3-2*phase);
  const p=flatPath.getPointAtLength(flatLength*u);
  if(flatCompanion){
    const b=flatCompanionPath.getPointAtLength(flatCompanionPath.getTotalLength()*u);
    flatCompanion.setAttribute('transform','translate('+b.x+' '+b.y+')');
  }''')
    rep('a.className="label",a.style.setProperty', 'a.className="label",a.dataset.node=n,a.style.setProperty')
    js.write_text(source)
    page=html.read_text()
    anchor='<div id="salesLegend" class="legend" aria-label="راهنمای بازپخش فروش" hidden>'
    if page.count(anchor)!=1: raise ValueError("Replay legend anchor not found")
    page=page.replace(anchor,anchor+'''<span class="partner-legend">مشتری و پیمانکار ارسال · بیرون از ساختمان (شماتیک)</span>''')
    page=page.replace('</style>','''#follow[hidden]{display:none!important}
@media(max-width:860px){
  .replay .viewbar #follow{position:static;inset:auto;z-index:auto;grid-column:1;grid-row:2;justify-self:start;}
  .replay .viewport > :is(.viewbar,.trans,.legend){flex:none}
}
#labels .label.partner{color:#ffdeb0;border-style:dashed;border-color:#d6a36f;background:#282321}
.partner-legend{color:#e9bf90;padding-inline-start:.55rem;border-inline-start:2px dashed #d6a36f}
#motionFallback .partner-box{fill:#332c28;stroke:#ddb078;stroke-width:1.5;stroke-dasharray:4 3}
#motionFallback .partner-icon{fill:none;stroke:#ffdfb1;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
</style>''',1)
    html.write_text(page)
