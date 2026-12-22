// Render exactly the BPMN DI geometry used for interchange and print.
const ns='http://www.w3.org/2000/svg';
export function draw(parent,type,attrs={},value=''){
 const el=document.createElementNS(ns,type);
 for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
 if(value)el.textContent=value;
 parent.append(el);return el;
}
export function text(parent,x,y,value,limit=19,size=18,fill='#122f43'){
 const lines=[''];
 for(const word of value.split(' ')){
  if((lines.at(-1)+' '+word).length>limit&&lines.at(-1))lines.push('');
  lines[lines.length-1]=(lines.at(-1)+' '+word).trim();
 }
 const el=draw(parent,'text',{'text-anchor':'middle',direction:'rtl','font-size':size,'font-weight':600,fill});
 const base=y-(lines.length-1)*size*.69+size*.34;
 lines.forEach((line,i)=>draw(el,'tspan',{x,y:base+i*size*1.38},line));
}
const all=(el,name)=>Array.from(el.getElementsByTagNameNS('*',name));
const attr=(el,name)=>el.getAttribute(name);
function bounds(el){
 const b=all(el,'Bounds')[0];
 return ['x','y','width','height'].map(k=>Number(attr(b,k)));
}
export async function diagram(host,m,activate){
 const res=await fetch('/procurement/'+m.id+'.bpmn');
 if(!res.ok)throw Error('XML');
 const file=await res.blob();
 const doc=new DOMParser().parseFromString(await file.text(),'application/xml');
 if(!all(doc,'process').length)throw Error('BPMN');
 const svg=draw(host,'svg',{viewBox:'0 0 1300 548',role:'group','aria-label':m.title+'، الگوی پیشنهادی / نیازمند تأیید',class:'buy-svg'});
 const arrow=draw(draw(svg,'defs'),'marker',{id:'buyArrow',viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:5,markerHeight:5,orient:'auto'});
 draw(arrow,'path',{d:'M0 0L10 5L0 10Z',fill:'#345c75'});
 const byId=new Map(Array.from(doc.querySelectorAll('[id]')).map(n=>[attr(n,'id'),n]));
 const nodes=new Map();
 for(const item of all(doc,'BPMNShape')){
  const id=attr(item,'bpmnElement'),obj=byId.get(id),name=attr(obj,'name'),[x,y,width,height]=bounds(item);
  const cx=x+width/2,cy=y+height/2;
  if(obj.localName==='lane'){
   draw(svg,'rect',{x,y,width,height,fill:id==='Lane1'?'#edf4f7':'#fafcfd',stroke:'#a9bdca'});
   draw(svg,'rect',{x:1160,y,width:136,height,fill:'#19384b',stroke:'#95adbb'});
   text(svg,1228,cy,name,11,17,'white');
   continue;
  }
  const g=draw(svg,'g',{'data-step':id,role:'button',tabindex:0,'aria-label':name});
  const attrs={fill:'white',stroke:'#256687','stroke-width':2.6,class:'shape'};
  if(obj.localName==='task'){
   draw(g,'rect',{x,y,width,height,rx:13,...attrs});text(g,cx,cy,name,19,17);
  }else if(obj.localName==='exclusiveGateway'){
   draw(g,'path',{d:'M435 240L469 274L435 308L401 274Z',...attrs,stroke:'#956325',fill:'#fff2db'});
   draw(g,'path',{d:'M425 264L445 284M425 284L445 264',stroke:'#77430b','stroke-width':5});
   text(g,251,274,name,23);
  }else{
   draw(g,'circle',{cx,cy,r:19,...attrs,'stroke-width':id==='start'?2.5:5,stroke:id==='start'?'#187562':'#294659'});
   text(g,cx,cy+50,name,id==='start'?15:11,16);
  }
  g.onclick=()=>activate(id);
  g.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();activate(id)}};
  const lane=all(doc,'lane').find(l=>all(l,'flowNodeRef').some(n=>n.textContent===id));
  nodes.set(id,{id,g,name,lane:attr(lane,'name'),note:all(obj,'documentation')[0]?.textContent||''});
 }
 for(const edge of all(doc,'BPMNEdge')){
  const id=attr(edge,'bpmnElement'),name=attr(byId.get(id),'name');
  const points=all(edge,'waypoint').map(p=>attr(p,'x')+','+attr(p,'y')).join(' ');
  draw(svg,'polyline',{points,'data-wire':id,fill:'none',stroke:'#345c75','stroke-width':2.5,'marker-end':'url(#buyArrow)'});
  if(name){
   const [x,y,w,h]=bounds(edge);
   text(svg,x+w/2,y+h/2,name,10,18,'#7d4411');
  }
 }
 const url=URL.createObjectURL(file);
 nodes.download=url;
 return nodes;
}
