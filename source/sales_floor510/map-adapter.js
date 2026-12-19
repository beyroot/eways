function focusOffice(id){
  if(id==="core")id="staff"; // An earlier schematic called this the central area.
  if(t.z?.id!==officeLevel.id || !["manager","left","right","staff","supervisor","entry","communal"].includes(id))return;
  const focused=document.activeElement;
  t.salesRoom=t.salesRoom===id?null:id;
  P?.officeFocus?.(t.salesRoom);
  Mt();
  if(focused?.dataset.salesRole===id)
    l("selection").querySelector('[data-sales-role="'+id+'"]')?.focus({preventScroll:true});
  if(Ie) salesFallback();
}
function salesFallback(){
  const el=l("officeFallback");
  if(!el)return;
  const visible=Ie&&t.z?.id===officeLevel.id;
  if(visible&&el.hidden){
    const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
    svg.setAttribute("viewBox","-4 -4 278 148");
    svg.setAttribute("role","img");
    svg.setAttribute("aria-label","پلان شماتیک طبقهٔ اول ساختمان ۵۱۰؛ ورودی سمت راست و باکس مدیر در انتهای چپ");
    officeVolumes((x,y,z,w,h,d,c,id,kind,angle,triangle)=>{
      if(["desk-leg","desk-base","monitor-base","table-base","glass"].includes(kind))return;
      const shape=document.createElementNS(svg.namespaceURI,triangle?"polygon":"rect");
      const cx=135+x*10,cy=70+z*10;
      for(const [k,v] of Object.entries(triangle?{points:[[cx-w*5,cy],[cx+w*5,cy-d*5],[cx+w*5,cy+d*5]].map(p=>p.join(",")).join(" "),fill:c}:{x:cx-w*5,y:cy-d*5,width:w*10,height:d*10,fill:c,transform:"rotate("+(angle*180/Math.PI)+" "+cx+" "+cy+")"}))
        shape.setAttribute(k,v);
      if(id)shape.dataset.role=id;
      shape.dataset.kind=kind;
      svg.append(shape);
    },0,true);
    el.replaceChildren(svg);
  }
  el.hidden=!visible;
  if(Ie)l("fallback").hidden=visible;
  if(visible)for(const shape of el.querySelectorAll("[data-role]")){
    const selected=shape.dataset.role===t.salesRoom && ["desk","desk-band","role-pad","communal-table","doorway"].includes(shape.dataset.kind);
    shape.setAttribute("stroke",selected?"#ffddae":"none");
    shape.setAttribute("stroke-width",selected?"1.5":"0");
  }
}
