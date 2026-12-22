from pathlib import Path
from xml.etree import ElementTree as ET
import json, unittest, runpy

root=Path(__file__).resolve().parents[1]
models=root/'site/procurement'

class Procurement(unittest.TestCase):
    def test_catalog_and_artifacts(self):
        module=runpy.run_path(str(root/'source/buying.py'))
        data=json.loads((models/'index.json').read_text())
        self.assertEqual(len(data['models']),10)
        self.assertEqual({r for m in data['models'] for r in m['rooms']},set('mobile accessories glass b2c marketing corporate'.split()))
        self.assertEqual(len(list(models.glob('*.bpmn'))),10)
        for filename,raw in module['render']():
            self.assertEqual(raw,(models/filename).read_bytes(),filename)
        for m in data['models']:
            p=ET.parse(models/(m['id']+'.bpmn')).find('{*}process')
            self.assertEqual(p.get('isExecutable'),'false')
            self.assertIn(data['status'],p.get('name'))
            lane_refs=[n.text for n in p.findall('.//{*}flowNodeRef')]
            self.assertCountEqual(lane_refs,['start','define','verify','gate','accept','done','hold','pending'])
            edges={(e.get('sourceRef'),e.get('targetRef')) for e in p.findall('{*}sequenceFlow')}
            for outcome,end in [('accept','done'),('hold','pending')]:
                path=['start','define','verify','gate',outcome,end]
                self.assertTrue(set(zip(path,path[1:]))<=edges)
            self.assertEqual(len(edges),7)
            self.assertEqual([p.find("./*[@id='%s']"%k).get('name') for k in ['define','verify','gate','accept','hold']],[s.split('|')[0] for s in m['steps']])
