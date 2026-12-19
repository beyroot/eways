office(group,y,detailed){
  this.officeTiles=new Map();
  if(detailed&&!this.officeGlass){
    this.officeGlass=C("#a9dbe6",.03).clone();
    this.officeGlass.transparent=true;this.officeGlass.opacity=.34;
    this.officeGlass.depthWrite=false;
  }
  officeVolumes((x,yy,z,w,h,d,c,id,kind,angle,triangle)=>{
    const action=detailed ? (id&&["desk","desk-band","role-pad","communal-table","doorway"].includes(kind)?{type:"salesRoom",key:id}:null) : {type:"zone",key:officeLevel.id};
    const mesh=this.box(group,x,yy,z,w,h,d,c,action);
    if(triangle){
      if(!this.officeTriangle){
        const geometry=et.clone(),pos=geometry.getAttribute("position");
        for(let index=0;index<pos.count;index++)if(pos.getX(index)<0)pos.setZ(index,0);
        pos.needsUpdate=true;geometry.computeVertexNormals();geometry.computeBoundingSphere();
        this.officeTriangle=geometry;
      }
      mesh.geometry=this.officeTriangle;
    }
    if(angle)mesh.rotation.y=-angle;
    if(kind==="glass")mesh.material=this.officeGlass;
    if(detailed&&id&&["desk","desk-band","role-pad","communal-table","doorway"].includes(kind)){
      if(!this.officeTiles.has(id))this.officeTiles.set(id,[]);
      this.officeTiles.get(id).push([mesh,c]);
    }
  },y,detailed);
  if(!detailed){
    this.mark(-7.4,y+.66,2.5,officeLevel.n,officeLevel.c,{type:"zone",key:officeLevel.id});
    this.marks.unshift(this.marks.pop());return;
  }
  for(const room of officeRooms){
    if(!room.box)continue;
    const [x,z]=officeBox(room.box);
    this.mark(x,y+.93,z,room.short,room.tint,{type:"salesRoom",key:room.id});
    const marker=this.marks.at(-1).e;
    marker.dataset.officeRoom=room.id;marker.setAttribute("aria-label",room.name);
    marker.setAttribute("aria-pressed","false");
  }
}
officeFocus(id){
  const active=officeRooms.find(room=>room.id===id);
  for(const [rid,items] of this.officeTiles||[])
    for(const [mesh,color] of items)mesh.material=C(rid===id?"#f3c58a":color,rid===id ? .13 : 0);
  for(const {e} of this.marks)if(e.dataset.officeRoom)
    e.setAttribute("aria-pressed",String(e.dataset.officeRoom===id));
  if(active?.box){
    const [x,z,w,d]=officeBox(active.box);
    this.aim={...this.aim,cx:x*.77,cy:.16,cz:z*.79,zoom:Math.max(17,w*1.38,d*1.50)};
  }else{
    this.aim={...this.aim,cx:this.home.cx,cy:this.home.cy,cz:this.home.cz,zoom:this.home.zoom};
  }
  this.invalidate();
}
