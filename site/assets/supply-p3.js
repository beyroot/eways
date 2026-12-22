// Drawing units only. This plate shares the 510 envelope. The spaces below
// are illustrative, not a seating plan or an allocation of staff.
export const supplyLevel=Object.freeze({id:'supply-p3',n:'طبقهٔ سوم (+۳) · واحد خرید',c:'#6cd0c3'});
export const teams=Object.freeze([
 {id:'mobile',name:'موبایل',x:8.88,tint:'#8bcaef',floor:'#92b9d2',trim:'#2e6e94'},
 {id:'glass',name:'گلس',x:0,tint:'#7cd9c5',floor:'#91bfb9',trim:'#246c69'},
 {id:'accessories',name:'لوازم جانبی',x:-8.88,tint:'#c1b3f2',floor:'#abaed0',trim:'#60568d'}
]);
const side='#566d80', silver='#dbe6eb', wood='#eed0a6', ink='#183446';
export function supplyVolumes(draw,detail=true){
  // Emit the same X/Z coordinates for the WebGL, top and SVG views.
  const box=(x,y,z,w,h,d,color,id,kind)=>draw({x,y,z,w,h,d,color,id,kind});
  box(0,-.17,0,27,.34,14,'#486278');
  box(0,.01,0,26.94,.04,13.94,'#ccdae1');
  box(0,-.13,6.99,26.98,.16,.02,'#4fb9b3');
  box(0,.045,4.94,26.45,.025,2.98,'#47647a');
  for (const z of [3.53,6.36])box(0,.07,z,26.38,.018,.06,'#99d7da');
  for (let i=-4;i<=4;i++)box(i*2.96,.065,4.94,.037,.014,2.78,'#688699');
  for(const s of [-1,1]){
    box(13.37*s,.49,-1.73,.24,.93,10.46,silver);
    box(13.37*s,.98,-1.73,.245,.07,10.46,side);
    box(4.44*s,.42,-1.75,.13,.82,10.36,'#e0eaed');
    box(4.44*s,.92,-1.75,.15,.10,10.36,side);
    if(detail){
      box(4.44*s,1.26,-1.75,.07,.6,10.35,'#98bdcd',null,'glass');
      box(4.44*s,1.57,-1.75,.12,.065,10.35,side);
      for(const z of [-6.86,-3.5,0,3.35])box(4.44*s,1.27,z,.14,.65,.09,side);
    }
  }
  box(0,.65,-6.91,26.9,1.26,.17,silver);
  box(0,1.30,-6.91,26.9,.07,.17,side);
  for(const {x,id,floor,trim} of teams){
    const part=(u,y,z,w,h,d,c,k)=>box(x+u,y,z,w,h,d,c,id,k);
    part(0,.055,-1.69,8.55,.04,10.14,floor,'pad');
    part(0,.09,3.17,2.32,.035,.37,trim,'accent');
    // Low boundary with an open threshold facing the shared corridor.
    for(const sign of [-1,1]){
      part(2.77*sign,.34,3.29,3.04,.58,.14,silver);
      part(2.77*sign,.65,3.29,3.04,.06,.15,trim,'accent');
    }
    part(0,.51,-6.17,6.6,.87,.94,'#e1e9e9');
    part(0,.98,-6.17,6.7,.07,.98,wood);
    for(let i=-2;i<=2;i++)part(i*1.29,.54,-5.69,1.23,.69,.05,trim);
    if(detail){
      for(let i=0;i<7;i++)part(-2.74+i*.17,1.29,-6.15,.15,.54+(i%2)*.10,.43,[ink,trim,silver][i%3]);
      part(2.55,1.19,-6.12,.57,.37,.57,'#f0ede6');
      for(let i=-1;i<2;i++)part(2.55+i*.17,1.51,-6.12+i*.09,.21,.43-(i*i*.15),.24,i?'#3f8170':'#679c78');
    }
    // One paired desk island. Clear passage around it and behind each chair.
    for(const s of [-1,1]){
      const z=-1.5+s*.72;
      for(const leg of [-1,1])part(2.67*leg,.44,z,.16,.74,1.14,side);
      part(0,.81,z,5.76,.09,1.22,side);
      part(0,.91,z,5.92,.13,1.39,wood,'desk');
      for(const dx of [-1.46,1.46]){
        const chair=z+s*1.14;
        part(dx,.54,chair,1.02,.21,.95,ink);
        if(detail)part(dx,.66,chair, .91,.054,.81,trim);
        part(dx,.89,chair+s*.42,1.02,.75,.19,trim,'back');
        part(dx,1.40,z-s*.25,1.24,.72,.10,ink);
        if(!detail)continue;
        part(dx,1.41,z-s*.19,1.12,.58,.032,'#59869d');
        part(dx,1.13,z-s*.27,.14,.32,.12,side);
        part(dx,.992,z-s*.24,.61,.054,.31,ink);
        part(dx,1.006,z+s*.31,.95,.045,.33,'#e7ecef');
        part(dx+.74*s,1.01,z+s*.3,.17,.06,.26,side);
        if(s===1&&dx<0){
          part(dx-.99,1.015,z-.03,.53,.065,.7,trim);
          part(dx-.94,1.057,z-.03,.47,.02,.66,'#faf5e6');
        }
        part(dx,.32,chair,.17,.41,.18,side);
        part(dx,.144,chair,1,.08,.15,side);
        part(dx,.144,chair,.15,.08,1,side);
        for(const u of [-.5,.5])part(dx+u,.72,chair,.09,.14,.56,side);
      }
    }
    part(0,1.19,-1.5,5.92,.51,.074,trim,'accent');
  }
}

export function mountSupply(stage,group,level,detail,material){
 const zone={type:'zone',key:supplyLevel.id};
 stage.supplyTiles=[];
 if(!detail){
   // Reference posts span the gap without assigning a use or plan to +2.
   const bottom=level*3.02/5.02;
   for(const x of [-13.28,13.28])for(const z of [-6.8,6.8])
     stage.box(group,x,(bottom+level)/2,z,.105,level-bottom,.105,'#718897');
 }
 supplyVolumes(({x,y,z,w,h,d,color,id,kind})=>{
   const key=detail?(id?{type:'supplyTeam',key:id}:null):zone;
   const mesh=stage.box(group,x,y+level,z,w,h,d,color,key);
   if(!detail)return;
   if(kind==='glass'){
     if(!stage.supplyGlass){
       stage.supplyGlass=material(color,0).clone();
       Object.assign(stage.supplyGlass,{transparent:true,opacity:.33,depthWrite:false});
     }
     mesh.material=stage.supplyGlass;
   }
   if(kind==='pad'||kind==='accent')stage.supplyTiles.push({mesh,id,kind,original:mesh.material});
 },detail);
 if(!detail){
   stage.mark(7.8,level+.75,-1.9,'واحد خرید · +۳',supplyLevel.c,zone);
   stage.marks.at(-1).e.dataset.supplyLevel='true';
   stage.marks.unshift(stage.marks.pop());
   return;
 }
 for(const team of teams){
   stage.mark(team.x,1.18,-4.38,team.name,team.tint,{type:'supplyTeam',key:team.id});
   const tag=stage.marks.at(-1).e;
   tag.dataset.supplyTeam=team.id;
   tag.setAttribute('aria-pressed','false');
 }
 stage.mark(0,.09,6.12,'راهرو','#afc7d7',{type:'noop'});
 stage.marks.at(-1).e.dataset.walkway='true';
}

export function focusSupply(stage,id,material){
 const target=teams.find(t=>t.id===id);
 for(const {mesh,id:key,kind,original} of stage.supplyTiles||[])
   mesh.material=key===id?material(kind==='pad'?'#edb678':'#b6611f',.06):original;
 for(const {e} of stage.marks)if(e.dataset.supplyTeam)
   e.setAttribute('aria-pressed',String(e.dataset.supplyTeam===id));
 Object.assign(stage.aim,target?{cx:target.x*.94,cy:.48,cz:-1.28,zoom:18}:
    {cx:0,cy:stage.home.cy,cz:0,zoom:stage.aim.pitch>1.54?26:stage.home.zoom});
 stage.invalidate();
}
