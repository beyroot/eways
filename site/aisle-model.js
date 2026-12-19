'use strict';
const FLOOR=typeof location==='object'&&['1','2','3'].includes(new URLSearchParams(location.search).get('floor'))?new URLSearchParams(location.search).get('floor'):'2';
const floorCode=v=>FLOOR+String(v).slice(1);
const demoFloor=FLOOR!=='2';
const LETTERS='ABCDEFGHI';
const segments=[
 {id:'L1', title:'چپ · بخش اول',side:'L',start:301,end:317,levels:9,x:0},
 {id:'L2', title:'چپ · بخش دوم',side:'L',start:318,end:340,levels:9,x:19,assumed:true},
 {id:'R1', title:'راست · باکس بزرگ',side:'R',start:365,end:358,levels:7,x:0},
 {id:'R2', title:'راست · ۹ طبقه',side:'R',start:357,end:341,levels:9,x:11.44}
];
const racks=segments.flatMap(seg=>Array.from({length:Math.abs(seg.end-seg.start)+1},(_,i)=>{
 const wide=seg.side==='R',large=seg.levels===7;
 return {id:FLOOR+'.'+(seg.start+i*Math.sign(seg.end-seg.start)),seg:seg.id,side:seg.side,levels:seg.levels,x:seg.x+i*(wide?1.43:1.04),y:wide?2.1:-2.1,w:wide?1.33:.92,d:large?1.15:wide?.97:.81,h:3.42,dir:wide?-1:1,assumed:!!seg.assumed};
}));
const locations=racks.flatMap(r=>Array.from({length:r.levels},(_,l)=>({id:r.id+LETTERS[l],rack:r.id,level:LETTERS[l],index:l})));
const known=new Map(locations.map(l=>[l.id,l])), byRack=new Map(racks.map(r=>[r.id,r]));
function norm(v){return String(v??'').replace(/[۰-۹]/g,d=>'۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[٫]/g,'.').replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\u200e\u200f]/g,'').trim().toUpperCase();}
function codeNorm(v){return norm(v).replace(/\s+/g,'');}
if(typeof module!=='undefined')module.exports={segments,racks,locations,known,byRack,norm,codeNorm};
