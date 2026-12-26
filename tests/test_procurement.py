from pathlib import Path
from xml.etree import ElementTree as ET
import json, unittest, runpy

root=Path(__file__).resolve().parents[1]
models=root/'site/procurement'

class Procurement(unittest.TestCase):
    def test_catalog_and_artifacts(self):
        module=runpy.run_path(str(root/'source/buying.py'))
        data=json.loads((models/'index.json').read_text())
        self.assertEqual(len(data['models']),11)
        self.assertEqual({r for m in data['models'] for r in m['rooms']},set('mobile accessories glass b2c marketing corporate'.split()))
        self.assertEqual(len(list(models.glob('*.bpmn'))),11)
        for filename,raw in module['render']():
            self.assertEqual(raw,(models/filename).read_bytes(),filename)
        for m in data['models']:
            p=ET.parse(models/(m['id']+'.bpmn')).find('{*}process')
            self.assertEqual(p.get('isExecutable'),'false')
            self.assertIn(m['status'],p.get('name'))
            self.assertEqual(bool(m.get('evidence')), m['id'] in ('buy-demand','buy-quote','buy-stagnant'))
            self.assertEqual(m['ends'],[p.find("./*[@id='%s']"%k).get('name') for k in ['done','pending']])
            lane_refs=[n.text for n in p.findall('.//{*}flowNodeRef')]
            self.assertCountEqual(lane_refs,['start','define','verify','gate','accept','done','hold','pending'])
            edges={(e.get('sourceRef'),e.get('targetRef')) for e in p.findall('{*}sequenceFlow')}
            for outcome,end in [('accept','done'),('hold','pending')]:
                path=['start','define','verify','gate',outcome,end]
                self.assertTrue(set(zip(path,path[1:]))<=edges)
            self.assertEqual(len(edges),7)
            self.assertEqual([p.find("./*[@id='%s']"%k).get('name') for k in ['define','verify','gate','accept','hold']],[s.split('|')[0] for s in m['steps']])

    def test_public_network(self):
        graph=json.loads((root/'site/network/graph.json').read_text())
        roles={n['id'] for n in graph['nodes']}
        self.assertEqual(len(roles),len(graph['nodes']))
        edges={(e['from'],e['to']):e['type'] for e in graph['edges']}
        self.assertTrue(all(a in roles and b in roles for a,b in edges))
        self.assertEqual(edges['sales','buy-demand'],'if')
        self.assertEqual(edges['buy-stagnant','auction'],'if')
        self.assertEqual(edges['buy-demand','buy-quote'],'if')
        self.assertEqual(edges['buy-quote','intake'],'if')
        for key in ['company','individual']:self.assertEqual(edges[key,'buy-quote'],'info')
        files={p.stem for p in (root/'site/studio/flows').glob('*.bpmn')}
        files.update(m['id'] for m in json.loads((models/'index.json').read_text())['models'] if m.get('evidence'))
        self.assertEqual(files,{n['id'] for n in graph['nodes'] if n.get('title')})
