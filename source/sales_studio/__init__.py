"""Project the approved Sales BPMN diagrams into the existing Studio graph viewer."""
from collections import defaultdict
from pathlib import Path
from html import unescape
from xml.etree import ElementTree as ET
from urllib.parse import urlsplit, urlunsplit, parse_qsl, urlencode
import json, re

HERE=Path(__file__).resolve().parent
BPMN="http://www.omg.org/spec/BPMN/20100524/MODEL"
BPMNDI="http://www.omg.org/spec/BPMN/20100524/DI"
DC="http://www.omg.org/spec/DD/20100524/DC"
DI="http://www.omg.org/spec/DD/20100524/DI"
NS={"bpmn":BPMN,"bpmndi":BPMNDI,"dc":DC,"di":DI}
VERSION='r09s2'
ORDER=['order','payment','news','call','claim','refund']
NODES={
 'startEvent':'start','endEvent':'end','task':'task','serviceTask':'service',
 'manualTask':'manual','userTask':'task','exclusiveGateway':'xor',
 'parallelGateway':'parallel','inclusiveGateway':'or',
}
START_NAME={
 'order':'آغاز سفارش در پنل','payment':'آغاز نوبت پیگیری','call':'آغاز پیگیری فروش',
 'claim':'اعلام مغایرت پس از تحویل','refund':'آغاز مسیر لغو',
}
SCENARIO_NAME={'order':'پرداخت موفق و ارجاع خودکار','call':'تماس و پیگیری','claim':'بررسی مغایرت','refund':'لغو و بازپرداخت'}
SCENARIO_REPLAY={ 'order':'sales-order','payment':'sales-payment','news':'sales-news','call':'sales-call','claim':'sales-claim','refund':'sales-refund' }
RELATED={
 'order':[{'label':'فرایند انبار: برداشت و ارسال','model':'fulfillment'}, {'label':'پرداخت ناموفق','model':'sales-payment'}],
 'payment':[{'label':'مسیر سفارش معتبر','model':'sales-order'}],
}


def bounds(el):
    b=el.find('dc:Bounds',NS)
    if b is None:raise ValueError('BPMN DI element is missing bounds')
    return {k:int(float(b.get(src))) for k,src in zip(('x','y','w','h'),('x','y','width','height'))}


def bbox(el):
    child=el.find('bpmndi:BPMNLabel',NS)
    return bounds(child) if child is not None else None


def graph(slug,xml):
    defs=ET.fromstring(xml)
    process=defs.find('bpmn:process',NS); plane=defs.find('bpmndi:BPMNDiagram/bpmndi:BPMNPlane',NS)
    assert process is not None and plane is not None and process.get('isExecutable')=='false'
    assert plane.get('bpmnElement')==process.get('id'), slug
    diagram_shapes={el.get('bpmnElement'):el for el in plane.findall('bpmndi:BPMNShape',NS)}
    diagram_edges={el.get('bpmnElement'):el for el in plane.findall('bpmndi:BPMNEdge',NS)}
    title=process.get('name')
    notes=[]
    for t in process.findall('bpmn:documentation',NS):
        if not t.text: continue
        intro, sep, question = t.text.partition(' مدل توصیفی بر پایهٔ شرح واحد فروش. ')
        if sep:
            notes.extend([intro,'پرسش باز: '+question] if slug!='order' else [intro,'مسیر جداگانه: '+question])
        else:notes.append(t.text)
    lanes=[]; role={}
    for l in process.findall('bpmn:laneSet/bpmn:lane',NS):
        key=l.get('id')
        lanes.append(dict(id=key,name=l.get('name'),**bounds(diagram_shapes[key])))
        for ref in l.findall('bpmn:flowNodeRef',NS):
            assert ref.text not in role, (slug,ref.text)
            role[ref.text]=key
    idset=set(role); nodes=[]; annotations=[]
    for el in process:
        kind=el.tag.rsplit('}',1)[-1]
        if kind not in NODES: continue
        id=el.get('id'); ty=NODES[kind]; geom=diagram_shapes[id]
        note=' '.join(t.text for t in el.findall('bpmn:documentation',NS) if t.text)
        title_=el.get('name')
        if not title_ and ty=='start':title_=note if slug=='news' and note else START_NAME.get(slug,'آغاز مسیر')
        if not title_ and ty=='end':title_='پایان بخش مستند'
        n=dict(id=id,name=title_ or '',type=ty,lane=role[id],note=note,**bounds(geom))
        lb=bbox(geom)
        if lb:n['labelBox']=lb
        nodes.append(n)
    edges=[]
    def path(edge_el):
        return [[int(float(w.get('x'))),int(float(w.get('y')))] for w in edge_el.findall('di:waypoint',NS)]
    for el in process.findall('bpmn:sequenceFlow',NS):
        id=el.get('id'); geom=diagram_edges[id]
        e=dict(id=id,source=el.get('sourceRef'),target=el.get('targetRef'),label=el.get('name',''),points=path(geom))
        if bbox(geom):e['labelBox']=bbox(geom)
        assert e['source'] in idset and e['target'] in idset and len(e['points'])>=2, (slug,id)
        edges.append(e)
    nmap={n['id']:n for n in nodes}
    for el in process.findall('bpmn:association',NS):
        id=el.get('id'); source=el.get('sourceRef'); target=el.get('targetRef')
        obj=next(o for o in process.findall('bpmn:textAnnotation',NS) if o.get('id')==target)
        text=obj.findtext('bpmn:text',namespaces=NS)
        annotations.append(dict(id=target,source=source,text=text,points=path(diagram_edges[id]),**bounds(diagram_shapes[target])))
        nmap[source]['note'] += ('\n\n' if nmap[source]['note'] else '')+'پیشنهاد جبرانی اختیاری: '+text
    outgoing=defaultdict(list)
    for edge in edges:outgoing[edge['source']].append(edge)
    paths=[]
    def walk(n,active,names):
        assert n not in active, (slug,n)
        active=[*active,n]
        if not outgoing[n]:
            assert nmap[n]['type']=='end'
            paths.append((active,names))
        for edge in outgoing[n]:
            walk(edge['target'],active,[*names,edge['label']] if edge['label'] else names)
    for nd in (x for x in nodes if x['type']=='start'):
        walk(nd['id'],[],[nd['name']] if slug=='news' else [])
    assert {a for ids,_ in paths for a in ids}==set(nmap)==idset and len(paths)>0
    assert set(diagram_shapes)==set(idset)|{l['id'] for l in lanes}|{a['id'] for a in annotations}
    assert set(diagram_edges)=={e['id'] for e in edges}|{e.get('id') for e in process.findall('bpmn:association',NS)}
    sc=[]
    for i,(ids,labels) in enumerate(paths,1):
        if slug=='payment' and labels[-1] in ('بله','خیر'):
            labels[-1]={'بله':'پرداخت موفق ثبت شد','خیر':'پرداخت موفق ثبت نشد'}[labels[-1]]
        name=' · '.join(labels) or SCENARIO_NAME.get(slug,title)
        sc.append(dict(id=f'path-{i}',name=name,steps=ids))
    return dict(id='sales-'+slug,title=title,unit='sales',width=max(l['x']+l['w'] for l in lanes)+35,
                height=max(l['y']+l['h'] for l in lanes)+35, lanes=lanes,nodes=nodes,edges=edges,
                notes=notes,scenarios=sc,annotations=annotations,replay=SCENARIO_REPLAY[slug],
                related=RELATED.get(slug,[]))


def integrate_studio_sales(out):
    root=Path(out)
    fp=root/'studio/flows/graph.json'
    pack=json.loads(fp.read_text())
    warehouse=[m for m in pack['models'] if not m['id'].startswith('sales-')]
    assert [m['id'] for m in warehouse]==['intake','fulfillment','replenishment']
    sales=[]
    for slug in ORDER:
        source=root/'sales/flows'/f'{slug}.bpmn'
        xml=source.read_bytes()
        sales.append(graph(slug,xml))
        (fp.parent/f'sales-{slug}.bpmn').write_bytes(xml)
    fp.write_text(json.dumps({'models':warehouse+sales},ensure_ascii=False,indent=2)+'\n')
    htmlp=root/'studio/index.html'; html=htmlp.read_text()
    html=re.sub(r'<aside class="sales-process-hub"[^>]*>.*?</aside>', '', html, count=1, flags=re.S)
    html=re.sub(r'<style>\s*\.sales-process-hub\{.*?</style>', '', html,count=1,flags=re.S)
    assert 'sales-process-hub' not in html
    if 'sales-processes.css?' not in html:
        html=html.replace('</head>','  <link rel="stylesheet" href="/studio/sales-processes.css?v=r09s2">\n</head>',1)
    if 'sales-processes.js?' not in html:
        html=html.replace('</body>','  <script defer src="/studio/sales-processes.js?v=r09s2"></script>\n</body>',1)
    assert 'sales-processes.css?' in html and 'sales-processes.js?' in html
    # Previous Studio bundle and JSON may be fresh in the browser for four hours.
    # Find the actual entry from this composition (including an independently bumped office= query).
    module_ref=re.search(r'(<script\b[^<>]*\bdata-release="eways-r09"[^<>]*\bsrc=")([^"]+)(")',html)
    assert module_ref, 'Current Studio bundle is missing'
    request=urlsplit(unescape(module_ref.group(2)))
    query=dict(parse_qsl(request.query)); query['flows']=VERSION
    new_request=urlunsplit(request._replace(query=urlencode(query)))
    bundle=root/request.path.lstrip('/')
    bundle_src=bundle.read_text()
    old='"/studio/flows/graph.json"'
    replacement=f'"/studio/flows/graph.json?v={VERSION}"'
    if bundle_src.count(old)!=1 and bundle_src.count(replacement)!=1:
        raise ValueError('Studio bundle must contain exactly one current graph fetch')
    if old in bundle_src:bundle.write_text(bundle_src.replace(old,replacement,1))
    html=html[:module_ref.start(2)]+new_request.replace('&','&amp;')+html[module_ref.end(2):]
    htmlp.write_text(html)
    for file in ('sales-processes.css','sales-processes.js'):
        (htmlp.parent/file).write_bytes((HERE/file).read_bytes())
    return pack['models'][:3],sales
