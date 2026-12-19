"""Integrate Sales as the actual +1 tier in the recovered R09 map build.

The tiny adapter updates known unique R09 anchors and fails on a mismatched
upstream. Business process content and warehouse models still build separately.
"""
from pathlib import Path
import re
import shutil

source = Path(__file__).parent

def replace(text, old, new):
    assert text.count(old) == 1, (old[:130],text.count(old))
    return text.replace(old,new)

def integrate_floor510(out):
    for src, dest in [('geometry.js','sales-floor510.js'),('inspector.js','sales-floor510-ui.js'),('office.css','sales-floor510.css')]:
        shutil.copyfile(source/src,out/'assets'/dest)
    entry, = (out/'assets').glob('map-*.js')
    detail, = (out/'assets').glob('shared-QS*.js')
    mapping=(source/'map-adapter.js').read_text()
    m=entry.read_text()
    m='import{officeLevel,officeVolumes}from"./sales-floor510.js?v=2";import{showOfficePanel}from"./sales-floor510-ui.js?v=2";'+m
    m=replace(m,'Re={510:Qe,2:Ge}','Re={510:[officeLevel,...Qe],2:Ge}')
    m=replace(m,'k(-10,!0),k(10,!1);','k(-10,!0),k(10,!1);officeVolumes((x,y,z,w,h,d,c,_id,kind,angle,triangle)=>{if(angle&&kind===\"perimeter\"&&Math.abs(Math.sin(angle)*Math.cos(angle))>.001)return;f=triangle?6:2;const swap=Math.abs(Math.sin(angle))>.999;s(10+x*(17.12/27),y,-2.62+z,(swap?d:w)*(17.12/27),h,swap?w:d,c)},8.3);f=2;')
    m=replace(m,' vec3 p=center+size*point-vec3(0.,2.65,0.);',' vec3 shape=point; if(pigment.w>5. && point.x<0.) shape.z=0.; vec3 p=center+size*shape-vec3(0.,2.65,0.);')
    m=replace(m,'pigment.w/4.','mod(pigment.w,4.)/4.')
    m=replace(m,'[10,7.96,-4,','[10,8.93,-4,')
    m=replace(m,'if(!Ie){if(t.view==="campus")','salesFallback();if(!Ie){if(t.view==="campus")')
    m=replace(m,'l("canvaswrap").querySelectorAll("canvas").forEach(e=>e.remove())','l("canvaswrap").querySelectorAll("canvas").forEach(e=>e.remove()),salesFallback()')
    m=replace(m,f'import("./{detail.name}")',f'import("./{detail.name}?office=2")')
    m=replace(m,'if(e.type==="stationLink")','if(e.type==="salesRoom"){focusOffice(e.key);return}if(e.type==="stationLink")')
    m=replace(m,'function Me(e){t.wh=e','function Me(e){t.salesRoom=null,t.wh=e')
    m=replace(m,'function ze(e){Be(e),t.z&&','function ze(e){Be(e),t.z&&t.z.id!==officeLevel.id&&')
    m=replace(m,'function Be(e){let o=','function Be(e){t.salesRoom=null;let o=')
    m=replace(m,'var pt=()=>t.z?t.wh','var pt=()=>t.z&&t.z.id!==officeLevel.id?t.wh')
    m=replace(m,'function Mt(){let e=l("selection");','function Mt(){let e=l("selection");if(t.z?.id===officeLevel.id){e.replaceChildren();showOfficePanel(e,t.salesRoom,focusOffice);return}')
    m=replace(m,'t.top&&P.changeMode(!0),l("inspect").hidden','t.top&&P.changeMode(!0),t.z?.id===officeLevel.id&&t.salesRoom&&P.officeFocus(t.salesRoom),l("inspect").hidden')
    m=replace(m,'l("backLevel").hidden=t.view==="campus"','t.z?.id===officeLevel.id&&(l("stagehint").textContent="برای دیدن نقش هر بخش، میز یا فضای آن را انتخاب کنید."),l("backLevel").hidden=t.view==="campus"')
    m=replace(m,'e.get("zone")&&Be(e.get("zone")),','e.get("zone")&&Be(e.get("zone")),e.get("room")&&t.z?.id===officeLevel.id&&focusOffice(e.get("room")),')
    m=replace(m,'l("floorPicker").onchange=',mapping+'\nl("floorPicker").onchange=')
    entry.write_text(m)
    d='import{officeLevel,officeRooms,officeBox,officeVolumes}from"./sales-floor510.js?v=2";'+detail.read_text()
    d=replace(d,'this.home={yaw:.45,pitch:.42,zoom:37,cx:0,cy:(o*2+2)/2,cz:0}','this.office(i,3.02*o,false);this.home={yaw:.45,pitch:.42,zoom:39,cx:0,cy:(o*3.02+1)/2,cz:0}')
    d=replace(d,'}}else{let o=s==="510"?O(Number(r.id[1]))','}}else if(t==="zone"&&s==="510"&&r.id===officeLevel.id){this.office(i,0,true);this.home={yaw:.42,pitch:.68,zoom:33,cx:0,cy:.2,cz:0}}else{let o=s==="510"?O(Number(r.id[1]))')
    d=replace(d,'clean(){', (source/'stage-methods.js').read_text()+'\nclean(){')
    d=replace(d,'this.aim.zoom=this.data.wh==="510"?43:32','this.aim.zoom=this.data.z?.id===officeLevel.id&&this.el.clientWidth>=720?33:this.data.wh==="510"?43:32')
    detail.write_text(d)
    for path in [out/'index.html',out/'studio/index.html']:
        html=path.read_text()
        html=replace(html,'<a class="floor-sales" href="/sales/">طبقهٔ اول · فروش</a>','')
        html=replace(html,f'src="/assets/{entry.name}"',f'src="/assets/{entry.name}?office=2"')
        html=replace(html,'</head>','<link rel="stylesheet" href="/assets/sales-floor510.css?v=2"></head>')
        html=replace(html,'<div id="labels"></div>','<div id="officeFallback" hidden></div><div id="labels"></div>')
        html=replace(html,'src="/studio/nav.js?v=9s"','src="/studio/nav.js?v=9s-office2"')
        path.write_text(html)
    # Only remove the retired Sales <select> redirect, not any shared navigation.
    nav=out/'studio/nav.js'
    legacy=(source.parent/'sales/floors.js').read_text()
    nav.write_text(replace(nav.read_text(),legacy,''))
    accessible_svg(out)

def accessible_svg(out):
    path=out/'building.html'
    html=path.read_text()
    html=replace(html,'سه طبقه، یک ساختمان','ساختمان ۵۱۰ · فروش و انبار')
    html=replace(html,'510 / B1—B3','510 / +1 · B1—B3')
    html=replace(html,'ساختمان ۵۱۰ با سه طبقهٔ قابل انتخاب','ساختمان ۵۱۰ با سه زیرزمین و طبقهٔ اول فروش')
    html=replace(html,'<h2>طبقات زیرزمین</h2>','<h2>طبقات ساختمان</h2><a class="b-floor" href="/?warehouse=510&amp;zone=sales-p1"><span class="b-number">+۱</span><span><b>واحد فروش</b><small>طبقهٔ اول، بالاتر از همکف</small></span><i>←</i></a>')
    html=replace(html,'<script defer src="building.js?v=510f"></script>','<script type="module" src="building.js?v=510-office2"></script>')
    path.write_text(html)
    path=out/'building.js'
    text='import{officeVolumes}from"/assets/sales-floor510.js?v=2";\n'+path.read_text()
    text=replace(text,' svg.replaceChildren(fragment);',"""
 const office=node('g',{role:'button',tabindex:'0',class:'b-level','data-floor':'office','aria-label':'طبقهٔ اول، فروش'});
 const level=state.gap*2.05;
 officeVolumes((x,y,z,w,h,d,c,_id,kind,angle,triangle)=>{
  const pts=(triangle?[[-w/2,0],[w/2,-d/2],[w/2,d/2]]:[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]]).map(([u,v])=>[(x+u*Math.cos(angle)-v*Math.sin(angle))*(37.4/27),(z+u*Math.sin(angle)+v*Math.cos(angle))*(17.2/14),level+y+h/2]);
  shape(office,pts,c,kind==='glass-rail'?'#567280':'#667a85',.4);
 });
 label(office,[0,9.2,level],{id:'+۱',main:'#efba7d',edge:'#ffdfbb'});
 office.onclick=()=>location.assign('/?warehouse=510&zone=sales-p1');
 office.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();location.assign('/?warehouse=510&zone=sales-p1');}};
 fragment.append(office);
 svg.replaceChildren(fragment);""")
    text=replace(text,'scale:14.2,gap:9.45,aim:0','scale:12.5,gap:8,aim:3')
    path.write_text(text)
