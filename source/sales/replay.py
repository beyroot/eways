"""Build the shared operations player's first-floor Sales extension.
Sales steps come from the same model as the process reader and BPMN exports.
"""
import json
from .processes import flows, compensation

# Coordinates are diagram units only; outlying nodes are symbolic interfaces.
STATIONS = {
    's-manager': (55,-5.2,'مدیر فروش','sales'),
    's-left': (49.4,-1.5,'کارشناسان فروش · چپ','sales'),
    's-right': (60.8,-1.5,'کارشناسان فروش · راست','sales'),
    's-center': (55,0,'کارشناسان ستادی','sales'),
    's-supervisor': (60.8,4.8,'سرپرست فروش','sales'),
    's-neighbor': (50.4,5.8,'فناوری اطلاعات · مجاور','external'),
    's-buyer': (55,10,'مشتری و پنل','external'),
    's-panel': (55,8,'پنل سفارش','external'),
    's-warehouse': (65.6,-5.8,'انبار و ارسال','external'),
    's-tech': (45,-5.8,'واحد فنی','external'),
    's-marketing': (48,-9.3,'مارکتینگ و انبار','external'),
    's-support': (43.8,5.7,'پشتیبانی','external'),
    's-review': (42.8,0,'بازبینی مدارک','external'),
    's-finance': (65.7,4.8,'واحد مالی','external'),
    's-ticket': (65.7,.1,'رسیدگی به تیکت','external'),
    's-channel': (62.8,9.2,'کانال اطلاع‌رسانی','external'),
    's-shipping': (66,8,'پیگیری ارسال','external'),
}
# Each pair maps a documented handoff or a decision to schematic roles.
PATHS = {
'order': (('buyer panel','panel','panel warehouse','warehouse'), ()),
'payment': (('center left','left buyer','left'), (
   ('left',), ('left buyer',), ('left tech','tech','tech right buyer'))),
'news': ((), (('center','center channel'), ('marketing center','center','center channel'))),
'call': (('left','left buyer','right buyer','right','right'), ()),
'claim': (('support center','center review','review','review'), (
   ('review center','center left','left buyer','left warehouse','warehouse buyer','ticket'),
   ('review center','center shipping'))),
'refund': (('buyer','buyer center'), (('center panel',),('center','center finance'))),
}

def spec(key, flow):
    paths, branches = PATHS[key]
    def rows(steps, routes):
        return [dict(title=s.title, text=s.note, path=['s-'+p for p in route.split()],
                     role=s.role, prop='none', kind=s.kind)
                for s,route in zip(steps,routes,strict=True)]
    return dict(name=flow.title, rule=flow.intro + (' ' + compensation if key=='claim' else ''),
                steps=rows(flow.steps,paths),
                variants=[dict(name=name, steps=rows(steps,route)) for (name,steps),route in zip(flow.branches,branches,strict=True)],
                link='/sales/flows/'+key+'/')

# Injected as a private sibling module, leaving the original replay asset intact.
EXTRA_JS = '''
const isSale = id => id.startsWith("sales-");
const chooser = document.getElementById("salesBranch");
const section = document.getElementById("scenarioUnit");
const stepsFor = (scenario,index) => [...scenario.steps,...(scenario.variants[index]?.steps||[])];
const applyBranch = (id, keep) => {
  if (!isSale(id)) { chooser.parentElement.hidden=true; return; }
  const data=SALES[id], params = new URLSearchParams(location.search);
  const index=keep&&/^[0-9]+$/.test(params.get("branch")||"")?Number(params.get("branch")):0;
  const selected=data.variants[index]?index:0;
  chooser.replaceChildren(...data.variants.map(({name},i)=>new Option(name,String(i))));
  chooser.value=String(selected);
  chooser.parentElement.hidden=!data.variants.length;
  y[id].steps=stepsFor(data,selected);
};
const showScenarios = sale => {
  section.value=sale?"sales":"warehouse";
  Object.entries(ft).forEach(([id,button])=>button.hidden=isSale(id)!==sale);
  const legend=document.getElementById("salesLegend");
  legend.hidden=!sale;
  document.getElementById("warehouseLegend").hidden=sale;
};
function addSalesModel(view,parent,positions){
  const b=(...args)=>view.box(parent,...args);
  // Same front/back orientation as the supplied floor; IT remains adjacent.
  b(16,.22,16,55,-.1,0,1847619);
  for(let x=47;x<=63;x++) b(.026,.012,16,x,.03,0,3031633);
  for(let n=-8;n<=8;n++) b(16,.012,.026,55,.03,n,3031633);
  b(16,.12,.1,55,.14,-8,9353181);
  const rooms=[
    [55,-5.1,4.7,2.65],[49.4,-1.6,3.4,9.1],[60.8,-1.6,3.35,9.1],
    [55,.25,4.72,3.6],[60.8,4.8,3.35,2.65],[50.4,5.8,5.3,2.7],
  ];
  for(let [i,[x,z0,w,h]] of rooms.entries()){
    const color=i===5?2964561:i===3?3621199:2834518;
    b(w,.067,h,x,.058,z0,color);
    const wall=i===5?5400926:5997479;
    b(w,.65,.075,x,.37,z0-h/2,wall);
    b(.075,.65,h,x-w/2,.37,z0,wall);
    b(w,.027,.04,x,.107,z0+h/2,9353181);
    for(const side of ((i===1||i===2)?[-1,0,1]:[0])){
      const z=z0+side*2.45;
      b(1.3,.1,.67,x,.77,z,8886950);
      for(const dx of [-.52,.52]) b(.085,.65,.11,x+dx,.385,z,7175303);
      b(.43,.30,.06,x,.994,z-.18,1450285);
      b(.32,.20,.018,x,1.01,z-.143,4300236);
      b(.10,.17,.08,x,.91,z-.16,1450285);
      b(.41,.09,.35,x,.535,z+.54,3978050);
      b(.39,.34,.10,x,.715,z+.69,3978050);
    }
  }
  for(const [x,z0,,kind] of Object.values(positions)){
    if(kind!=="external" || (x===50.4&&z0===5.8)) continue;
    b(1.45,.12,1.28,x,.07,z0,2964561);
    b(1.35,.026,1.14,x,.149,z0,9353181);
    b(.15,.28,.15,x,.27,z0,5997479);
  }
}
'''
EXTRA_END=r'''
section.onchange=()=>lt(section.value==="sales"?"sales-order":"mixed",true);
chooser.onchange=()=>{
  const url=new URL(location.href); url.searchParams.set("branch",chooser.value);url.searchParams.delete("step");
  history.replaceState({},"",url); lt(k);
};
'''

def integrate_replay(out):
    assets=out/'assets'
    operation=out/'operations/index.html'
    html=operation.read_text()
    def once(s,a,b):
        assert s.count(a)==1,a
        return s.replace(a,b,1)
    old='replay-2DUNEO2J.js'
    new='replay-sales-r09.js'
    data={f'sales-{key}':spec(key,flow) for key,flow in flows.items()}
    def js(x): return json.dumps(x,ensure_ascii=False,separators=(',',':'))
    (assets/'sales-replay-data.js').write_text(f'export const SALES={js(data)};\nexport const SALES_POS={js(STATIONS)};\n')
    source=(assets/old).read_text()
    def swap(a,b):
        nonlocal source
        source=once(source,a,b)
    source='import { SALES, SALES_POS } from "./sales-replay-data.js";\n'+source
    swap('var p=h=>', 'Object.assign(P,SALES_POS); for(const [id,data] of Object.entries(SALES))y[id]={...data,steps:[...data.steps,...(data.variants[0]?.steps||[])]};\n'+EXTRA_JS+'\nvar p=h=>')
    swap('QC:16750140}', 'QC:16750140,sales:9353181,external:10398900}')
    swap('o.searchParams.delete("step"),history.replaceState','o.searchParams.delete("step"),o.searchParams.delete("branch"),history.replaceState')
    swap('let e=y[k];for(let[o,r]', 'applyBranch(k,!t),showScenarios(isSale(k));let e=y[k];for(let[o,r]')
    swap('p("rule").textContent=e.rule', 'p("time").value=0,p("rule").textContent=e.rule')
    swap('o.hidden=!["inbound","mixed"].includes(k)', 'o.hidden=!(isSale(k)||["inbound","mixed"].includes(k))')
    swap('S=t,p("serial")','isSale(k)&&(o.href=SALES[k].link,o.textContent="نمودار و دانلود BPMN"),S=t,p("serial")')
    swap('this.model();let o=new Map','this.model();this.salesModel=new g;this.salesModel.visible=false;this.scene.add(this.salesModel);addSalesModel(this,this.salesModel,SALES_POS);this.handoff=this.box(this.salesModel,.24,.16,.24,55,.35,0,4501503,.55);let o=new Map')
    swap('[...r,"reserve","rack","rack510"].includes(n)?2.06:1.84','n.startsWith("s-")?1.38:[...r,"reserve","rack","rack510"].includes(n)?2.06:1.84')
    swap(r'z(t+1)+" \u0627\u0632 "+z(h.length)', 'z(t+1)+" از "+z(h.length)+(isSale(k)?" · "+h[t].role:"")')
    swap('this.step=t,this.route=','this.salesModel.visible=isSale(k),this.step=t,this.route=')
    swap('p("viewTitle").textContent=a?', 'p("viewTitle").textContent=isSale(k)?"فروش · طبقهٔ اول ساختمان ۵۱۰":a?')
    swap('this.actor.visible?this.actor.position:this.truckProp.visible?', 'isSale(k)?this.handoff.position:this.actor.visible?this.actor.position:this.truckProp.visible?')
    swap('this.previousStep=this.step;let e=', '''this.previousStep=this.step;if(isSale(k)){
      const [dot,turn]=this.sample(this.route,t);
      this.handoff.position.set(dot.x,.37,dot.z);
      this.handoff.rotation.y=turn;
      for(const prop of [this.actor,this.second,this.partnerBox,this.boxProp,this.basketProp,this.sampleProp,this.truckProp,this.departure,this.check])prop.visible=false;
      this.track(); this.dirty=true; u(); return;
    }let e=''')
    swap('var rt=new URLSearchParams', EXTRA_END+'\nvar rt=new URLSearchParams')
    (assets/new).write_text(source)
    (assets/old).unlink()
    html=once(html,old,new)
    html=once(html,'<span class="scenario-title" id="scenario-title">انتخاب سناریو</span>', '''<div class="scope-selectors">
      <label for="scenarioUnit">واحد <select id="scenarioUnit"><option value="warehouse">انبار</option><option value="sales">فروش · طبقهٔ اول ۵۱۰</option></select></label>
      <label for="salesBranch" hidden>شاخهٔ فرایند <select id="salesBranch"></select></label>
      </div><span class="scenario-title" id="scenario-title">انتخاب سناریو</span>''')
    html=once(html,'<div class="legend" aria-label="راهنمای رنگ">','<div id="warehouseLegend" class="legend" aria-label="راهنمای رنگ">')
    html=once(html,'</div>\n      </section>\n      <aside class="steps"', '''</div>
        <div id="salesLegend" class="legend" aria-label="راهنمای بازپخش فروش" hidden>
          <span><i style="--c:#89bbed"></i>فضای فروش</span>
          <span><i style="--c:#ff963c"></i>گام فعال</span>
          <span><i style="--c:#54cdff"></i>مسیر گردش اطلاعات</span>
          <span>نقاط بیرونی نمادین‌اند؛ مسیر رفت‌وآمد واقعی نیست.</span>
        </div>
      </section>
      <aside class="steps"''')
    html=once(html,'</head>','''<style>.scope-selectors{display:flex;gap:9px;flex-wrap:wrap;margin-bottom:6px}.scope-selectors label{display:flex;align-items:center;gap:6px;font-size:.86rem}.scope-selectors select{font:inherit;min-height:30px;padding:3px 6px;color:inherit;background:#fff;border:1px solid #9cb3c3;border-radius:4px}.scope-selectors [hidden],.scenarios [hidden],.legend[hidden]{display:none!important}</style></head>''')
    operation.write_text(html)
    for key in flows:
        p=out/'sales/flows'/key/'index.html'
        s=p.read_text()
        s=once(s, '</header>\n <p class="intro">', f'</header>\n <p><a class="download" href="/operations/?scenario=sales-{key}">بازپخش سه‌بعدی این فرایند</a></p>\n <p class="intro">')
        p.write_text(s)
    p=out/'sales/index.html'
    s=p.read_text()
    entry='<a class="seeFlows" href="/sales/flows/order/">فرایندها</a>'
    if entry in s:
        s=once(s,entry,entry+'<a class="seeFlows" href="/operations/?scenario=sales-order">بازپخش سه‌بعدی</a>')
    p.write_text(s)
