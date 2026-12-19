"""BPMN 2.0 XML + interchange geometry. All models are descriptive."""
from xml.etree import ElementTree as ET
from .processes import flows, compensation, Step

ns = dict(bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL",
          bpmndi="http://www.omg.org/spec/BPMN/20100524/DI",
          dc="http://www.omg.org/spec/DD/20100524/DC",
          di="http://www.omg.org/spec/DD/20100524/DI")
for key, url in ns.items():
    ET.register_namespace(key, url)

def tag(name, prefix='bpmn'):
    return '{'+ns[prefix]+'}'+name

def add(parent, name_, prefix='bpmn', **values):
    return ET.SubElement(parent,tag(name_,prefix),{k:str(v) for k,v in values.items()})

def export(key):
    flow=flows[key]
    root=ET.Element(tag('definitions'),id='Defs_'+key,targetNamespace='urn:eways:sales:'+key)
    p=add(root,'process',id='Process_'+key,name=flow.title,isExecutable='false')
    add(p,'documentation').text=flow.intro+' مدل توصیفی بر پایهٔ شرح واحد فروش. '+flow.open_issue
    lanes=add(p,'laneSet',id='Lanes')
    diagram=add(root,'BPMNDiagram','bpmndi',id='Diagram')
    plane=add(diagram,'BPMNPlane','bpmndi',id='Plane',bpmnElement=p.get('id'))
    def bounds(parent,x,y,w,h):
        add(parent,'Bounds','dc',x=x,y=y,width=w,height=h)
    def shape(ref,x,y,w,h,**more):
        sh=add(plane,'BPMNShape','bpmndi',id='DI_'+ref,bpmnElement=ref,**more)
        bounds(sh,x,y,w,h)
        return sh
    def edge(ref,points,label=None):
        e=add(plane,'BPMNEdge','bpmndi',id='DI_'+ref,bpmnElement=ref)
        for x,y in points:
            add(e,'waypoint','di',x=x,y=y)
        if label:bounds(add(e,'BPMNLabel','bpmndi'),*label)
    all_steps=list(flow.steps)+[s for _,branch in flow.branches for s in branch]
    roles=list(dict.fromkeys(s.role for s in all_steps))
    payment=key=='payment'
    height=460 if payment else 300 if flow.branches else 184
    length=len(flow.steps)+max([len(path) for _,path in flow.branches] or [0])
    width=250*length+300+(1030 if payment else 0)
    if payment:roles.insert(2,'سامانهٔ سفارش')
    tracks={}
    for i,role in enumerate(roles):
        ref='Lane_'+str(i)
        lane=add(lanes,'lane',id=ref,name=role)
        shape(ref,30,30+i*height,width,height,isHorizontal='true')
        tracks[role]=(lane,30+i*height+88)
    nodes={}
    links=[]
    def node(step,col,track=0):
        ref='N'+str(len(nodes))
        lane,top=tracks[step.role]
        add(lane,'flowNodeRef').text=ref
        kind='task' if step.kind=='gap' else step.kind
        n=add(p,kind,id=ref)
        if step.title:n.set('name',step.title)
        if step.note:add(n,'documentation').text=step.note
        x=230+250*col
        y=top+track*142
        w,h=(170,80) if kind in ('task','serviceTask') else (48,48) if kind=='exclusiveGateway' else (36,36)
        if kind=='startEvent':x=106
        if kind=='endEvent':x-=100
        sh=shape(ref,x-w//2,y-h//2,w,h)
        if kind=='exclusiveGateway':
            n.set('gatewayDirection','Diverging')
            sh.set('isMarkerVisible','true')
            bounds(add(sh,'BPMNLabel','bpmndi'),x-108,y-83,216,55)
        nodes[ref]=(n,x,y,w//2)
        return ref
    def chain(steps,track=0,prior=None,startcol=0,desc='',finish=True):
        if not prior:
            prior=node(Step(steps[0].role,'',desc,'startEvent'),0,track)
            desc=''
        for i,step in enumerate(steps):
            nxt=node(step,startcol+i,track)
            links.append((prior,nxt,desc if not i else ''))
            prior=nxt
        if finish:
            end=node(Step(steps[-1].role,'','پایان بخش گزارش‌شده','endEvent'),startcol+len(steps),track)
            links.append((prior,end,''))
        return prior
    fork=None
    if flow.steps:fork=chain(flow.steps,finish=not flow.branches)
    branch_tails=[]
    for i,(desc,steps) in enumerate(flow.branches):
        # Place the upward return to staff on the upper track.
        track=1-i if key=='claim' else i
        branch_tails.append(chain(steps,track,fork,len(flow.steps),desc,not payment))
    if payment:
        role=flow.steps[-1].role
        join=node(Step(role,'','','exclusiveGateway'),length,1)
        nodes[join][0].set('gatewayDirection','Converging')
        for tail in branch_tails:
            links.append((tail,join,''))
        check=node(Step(role,'پرداخت موفق سفارش معتبر ثبت شد؟','نتیجهٔ تماس جایگزین پرداخت نیست.','exclusiveGateway'),length+1,1)
        links.append((join,check,''))
        chain((Step('سامانهٔ سفارش','ارجاع خودکار به انبار','ادامه در مسیر سفارش معتبر بدون تأیید دستی فروش.','serviceTask'),),0,check,length+2,'بله')
        chain((Step(role,'نتیجه هنوز قطعی نیست','وضعیت نهایی پیگیری و ثبت آن در CRM مشخص نیست.'),),1,check,length+2,'خیر')

    for i,(a,b,desc) in enumerate(links):
        ref='F'+str(i)
        src,x,y,hw=nodes[a]
        dst,u,v,tw=nodes[b]
        add(src,'outgoing').text=ref
        add(dst,'incoming').text=ref
        line=add(p,'sequenceFlow',id=ref,sourceRef=a,targetRef=b)
        label=None
        if desc:
            line.set('name',desc)
            label=(x+28,v-58,135,54)
            if payment and a!=fork and desc=='بله':label=(x+6,y+46,55,34)
            points=[(x,y+24),(x,v),(u-tw,v)] if v!=y else [(x+hw,y),(u-tw,v)]
            if payment and a!=fork and desc=='بله':
                points=[(x,y+24),(x,v),(u-tw,v)]
            if key=='refund' and desc=='اعتبار ریالی پنل':
                points=[(x+24,y),(x+55,y),(x+55,v),(u-tw,v)]
                label=(x+58,v-56,104,52)
            if payment and a==fork and v>y:
                bend=x+int((v-y)/142)*32
                points=[(x,y+24),(x,y+48),(bend,y+48),(bend,v),(u-tw,v)]
                label=(bend+3,v-50,92,45)
        elif payment and b==join and y!=v:
            points=[(x+hw,y),(u,y),(u,v+24 if y>v else v-24)]
        else:
            mid=(x+hw+u-tw)//2 + (18 if v>y else -18)
            points=[(x+hw,y)]
            if y!=v:points.extend([(mid,y),(mid,v)])
            points.append((u-tw,v))
        edge(ref,points,label)
    if key=='claim':
        # Optional compensation has no confirmed timing or approval gate.
        owner=next(k for k,(n,*_) in nodes.items() if n.get('name')=='اطلاع به مشتری و هماهنگی با انبار')
        n,x,y,_=nodes[owner]
        annotation=add(p,'textAnnotation',id='Option')
        add(annotation,'text').text=compensation
        add(p,'association',id='NoteLink',sourceRef=owner,targetRef='Option')
        shape('Option',x-140,y-184,330,105)
        edge('NoteLink',[(x,y-40),(x,y-79)])
    ET.indent(root)
    return ET.tostring(root,encoding='utf-8',xml_declaration=True)

