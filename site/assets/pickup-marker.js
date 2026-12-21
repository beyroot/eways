// Shared drawing units for the full 27 x 14 footprint between -1 and +1.
// Front is +Z. The bank, separate grille and pickup share one continuous wall.
export function groundVolumes(spacing,draw){
 const low=.72, top=spacing*1.02-.12, slab=.1, height=top-low-slab;
 const skin='#c7b69c',metal='#dedbd0',ink='#283949';
 const box=(x,y,z,w,h,d,color)=>draw(x,low+slab+y*height,z,w,h*height,d,color);
 draw(0,low+slab/2,0,27,slab,14,'#ac9f8b');
 box(0,.5,0,27,.96,13.60,skin);
 box(0,.975,0,27,.05,14,'#ebdfca');
 box(-5.9,.46,6.84,15.2,.91,.20,'#938e86');
 for(let i=0;i<3;i++)box(-11+5.05*i,.37,6.95,4.77,.72,.05,'#bbb6ab');
 box(-5.9,.82,6.95,15.2,.18,.06,metal);
 box(-5.9,.76,6.99,15.2,.019,.02,'#c16a38');
 box(4.34,.45,6.84,5.28,.90,.18,skin);
 box(4.34,.36,6.94,3.94,.72,.08,ink);
 for(let i=0;i<=10;i++)box(2.4+i*.388,.36,6.99,.07,.72,.02,metal);
 for(const y of [.04,.38,.70])box(4.34,y,6.99,4,.023,.02,metal);
 box(4.34,.83,6.96,2.36,.17,.08,'#164579');
 box(10.24,.47,6.87,6.51,.94,.2,ink);
 box(9.12,.33,6.976,4.06,.65,.04,'#327eba');
 box(8.25,.51,6.998,.53,.18,.004,'#ff872c');
 box(12.32,.33,6.976,2.05,.65,.04,'#416477');
 for(const x of [7.06,11.2,13.41])box(x,.34,6.985,.13,.68,.03,metal);
 box(10.24,.70,6.985,6.48,.08,.03,metal);
 for(let i=0;i<16;i++)box(7.24+i*.4,.85,6.98,.048,.15,.03,'#707783');
 box(10.24,.84,6.98,6.48,.015,.03,'#929b9d');
}
export function pickupMarker(stage,group,spacing){
 const event={type:'pickup'},base=2*spacing+.08;
 groundVolumes(spacing,(x,y,z,w,h,d,c)=>stage.box(group,x,base+y,z,w,h,d,c,event));
 stage.mark(10.3,base+.78+(spacing-.92)*.4,7,'همکف · تحویل','#ffa654',event);
 const tag=stage.marks.at(-1).e;
 tag.dataset.pickup='marker';
 tag.setAttribute('aria-label','باجهٔ تحویل حضوری، همکف');
 tag.setAttribute('aria-haspopup','dialog');
}
