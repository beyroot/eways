// Drawing units, not measurements. Keep the original 27 × 14 envelope.
export const supplyLevel=Object.freeze({id:'supply-p3',n:'طبقهٔ سوم (+۳) · واحد خرید و هم‌طبقه‌ها',c:'#6cd0c3'});
export const teams=Object.freeze([
 {id:'mobile',short:'گوشی',name:'گوشی و لوازم جانبی اورجینال',x:8.88,z:-4,w:8.8,tint:'#8bcaef',floor:'#96bcd2',trim:'#2e6e94',about:'گوشی و لوازم جانبی اورجینال در یک گروه محصول قرار دارند. معیار تشخیص اصالت و مرز اقلام با گروه جانبی باید روشن شود.'},
 {id:'accessories',short:'جانبی',name:'لوازم جانبی',x:0,z:-4,w:8.8,tint:'#7cd9c5',floor:'#8fc1bb',trim:'#246c69',about:'گروه جانبی از جانبی شرکتی جداست. تقسیم کالاهای مشترک و حدود تصمیم خرید هنوز مشخص نشده است.'},
 {id:'glass',short:'قاب و گلس',name:'قاب و گلس',x:-8.88,z:-4,w:8.8,tint:'#c1b3f2',floor:'#b3b4d9',trim:'#60568d',about:'قاب و گلس یک گروه محصول است. روش تطبیق مدل گوشی با تنوع قاب، رنگ و گلس نیاز به بررسی دارد.'},
 {id:'b2c',short:'فرفره',name:'فرفره · فروش مصرفی',x:8.24,z:4,w:10.08,tint:'#ffc098',floor:'#e2c1a5',trim:'#905130',about:'پشتیبانی، خرید، فروش و محصول فرفره در این فضا گرد هم می‌آیند. مقصد تحویل حضوری بستهٔ آماده همکف ۵۱۰ است. قیمت و موجودی زنده به این نقشه وصل نیست.'},
 {id:'marketing',short:'مارکتینگ',name:'مارکتینگ',x:-1.52,z:4,w:9.2,tint:'#ebaccc',floor:'#dcb8c8',trim:'#8b4565',about:'مارکتینگ هم‌طبقهٔ خرید است. اطلاعات کالا با همکاری انبار به فروش می‌رسد. مرجع تأیید بنر هنوز مشخص نیست.'},
 {id:'corporate',short:'شرکتی',name:'جانبی شرکتی',x:-9.76,z:4,w:7.04,tint:'#beda8c',floor:'#b9cda4',trim:'#476c3d',seats:5,about:'ظرفیت این فضا پنج نفر است. گروه با تأمین‌کنندگان جانبی شرکتی کار می‌کند. انکر، یسیدو و تسکو نمونه‌اند و اشاره به آن‌ها به معنی نمایندگی رسمی نیست.'}
]);
const silver='#dfebee',ink='#183649',wood='#efd1a8',side='#516d7e';
export function supplyVolumes(draw,detail=true){
 const box=(x,y,z,w,h,d,color,id,kind)=>draw({x,y,z,w,h,d,color,id,kind});
 box(0,-.17,0,27,.34,14,'#49647b');
 box(0,.01,0,26.98,.04,13.98,'#d6e3e7');
 box(0,.05,0,26.85,.03,2.12,'#446479');
 for(const sign of [-1,1])box(0,.07,sign*.94,26.8,.022,.055,'#a1d5d3');
 for(let i=-4;i<=4;i++)box(i*2.94,.07,0,.024,.02,1.86,'#638395');
 for(const team of teams){
   const {id,x,z,w,floor,trim}=team,s=Math.sign(z);
   const part=(u,y,v,a,b,c,color,k)=>box(x+u,y,z+s*v,a,b,c,color,id,k);
   part(0,.052,0,w,.04,5.76,floor,'pad');
   part(0,.46,2.83,w,.8,.12,silver);
   part(0,.88,2.83,w,.055,.14,side);
   for(const sign of [-1,1]){
     const u=sign*(w/2-.045),a=w/2-1.07;
     part(u,.42,0,.09,.74,5.65,silver);
     part(u,.84,0,.09,.08,5.65,side);
     if(detail&&sign===1){
       part(u,1.12,0,.06,.52,5.62,'#92bdce','glass');
       part(u,1.4,0,.075,.055,5.65,side);
       for(const v of [-2.8,0,2.8])part(u,1.12,v,.08,.52,.08,side);
     }
     part(sign*(a/2+1),.29,-2.82,a,.44,.11,silver);
     part(sign*(a/2+1),.53,-2.82,a,.055,.13,trim,'accent');
   }
   part(0,.092,-2.72,1.95,.04,.25,trim,'accent');
   part(0,.38,2.39,w*.66,.61,.65,'#dbe2df');
   part(0,.72,2.39,w*.67,.07,.67,wood);
   if(detail){
     for(let i=0;i<6;i++)part(-w*.26+i*.15,.91,2.37,.13,.32+i%2*.12,.35,[ink,trim,silver][i%3]);
     part(w*.25,.9,2.41,.42,.31,.42,'#f5f3ee');
     for(let i=-1;i<=1;i++)part(w*.25+i*.13,1.16,2.4+i*.07,.15,.4-.12*i*i,.21,i?'#427968':'#66916e');
   }
   // An illustration of office furniture. Only corporate has a specified capacity.
   const desks=team.seats||4, width=id==='corporate'?1.71:2.3;
   for(const row of [-1,1]){
     const count=row===1?Math.ceil(desks/2):Math.floor(desks/2);
     const v=row*.48;
     if(detail)for(const sign of [-1,1])part(sign*(count*width/2-.19),.4,v,.09,.62,.79,side);
     part(0,.71,v,count*width,.105,.94,wood,'desk');
     for(let i=0;i<count;i++){
       const u=(i-(count-1)/2)*width,c=row*1.33;
       part(u,.43,c,.77,.14,.7,ink,'seat');
       part(u,.66,c+row*.32,.76,.58,.12,trim);
       part(u,1.11,row*.22,.95,.58,.09,ink);
       if(!detail)continue;
       part(u,1.11,row*.277,.85,.46,.022,'#59869d');
       part(u,.83,row*.22,.13,.2,.1,side);
       part(u,.79,row*.68,.73,.04,.24,'#faf5ed');
       part(u+.61,.79,row*.64,.14,.035,.22,side);
       part(u,.24,c,.1,.29,.11,side);
       for(const sign of [-1,1])part(u+sign*.38,.57,c,.06,.11,.44,side);
       part(u,.145,c,.8,.06,.12,side);
       part(u,.145,c,.12,.06,.78,side);
     }
   }
   part(0,.93,0,width*Math.ceil(desks/2),.4,.07,trim,'accent');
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
   stage.mark(team.x,.89,team.z-.74,team.short,team.tint,{type:'supplyTeam',key:team.id});
   const tag=stage.marks.at(-1).e;
   tag.dataset.supplyTeam=team.id;
   tag.setAttribute('aria-label',team.name);
   tag.setAttribute('aria-pressed','false');
 }
 stage.mark(-11,.09,.3,'راهرو','#afc7d7',{type:'noop'});
 stage.marks.at(-1).e.dataset.walkway='true';
}

export function focusSupply(stage,id,material){
 const target=teams.find(t=>t.id===id);
 for(const {mesh,id:key,kind,original} of stage.supplyTiles||[])
   mesh.material=key===id?material(kind==='pad'?'#edb678':'#b6611f',.06):original;
 for(const {e} of stage.marks)if(e.dataset.supplyTeam)
   e.setAttribute('aria-pressed',String(e.dataset.supplyTeam===id));
 Object.assign(stage.aim,target?{cx:target.x*.94,cy:.48,cz:target.z*.92,zoom:14.5}:
    {cx:0,cy:stage.home.cy,cz:0,zoom:stage.aim.pitch>1.54?26:stage.home.zoom});
 stage.invalidate();
}
