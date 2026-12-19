import json, unittest
from pathlib import Path
from xml.etree import ElementTree
SITE = Path(__file__).resolve().parents[1] / "site"

class PublicSiteTest(unittest.TestCase):
    def test_sales_and_warehouse_model_ids(self):
        catalog=json.loads((SITE/"studio/flows/graph.json").read_text())
        ids={m["id"] for m in catalog["models"]}
        self.assertEqual(ids, {"intake", "fulfillment", "replenishment", "sales-order", "sales-payment", "sales-news", "sales-call", "sales-claim", "sales-refund"})
        for slug in sorted(ids):
            ElementTree.parse(SITE/"studio/flows"/(slug+".bpmn"))

    def test_release_boundaries(self):
        allowed={"internal/docs/warehouse-02.pdf","internal/docs/warehouse-510.pdf"}
        self.assertEqual({p.relative_to(SITE).as_posix() for p in SITE.rglob("*.pdf")},allowed)
        self.assertTrue((SITE/"operations/index.html").exists())
        self.assertTrue((SITE/"assets/sales-floor510.js").exists())

    def test_network_route_if_installed(self):
        if not (SITE/"network/index.html").is_file():
            self.skipTest("Network feature not part of this release")
        self.assertIn("/network/",(SITE/"index.html").read_text())
        self.assertIn("/network/",(SITE/"studio/index.html").read_text())
if __name__=="__main__":
    unittest.main()
