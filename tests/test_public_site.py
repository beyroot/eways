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
    def test_catalog_public_links(self):
        catalog = json.loads((SITE/"eways/catalog.json").read_text(encoding="utf-8"))
        self.assertEqual(catalog["source"], "https://panel.eways.co/")
        self.assertTrue(catalog["products"])
        for product in catalog["products"]:
            self.assertEqual(product["path"], f"/Store/Detail/0/{product['id']}")
    def test_studio_catalog_public_links(self):
        catalog = json.loads((SITE/"studio/catalog.json").read_text(encoding="utf-8"))
        self.assertEqual(catalog["source"], "https://panel.eways.co/")
        self.assertTrue(catalog["products"])
        for product in catalog["products"]:
            self.assertEqual(product["path"], f"/Store/Detail/0/{product['id']}")
    def test_studio_catalog_renderer_uses_public_host(self):
        script = next((SITE / "assets").glob("map-*.js")).read_text(encoding="utf-8")
        self.assertIn('https://panel.eways.co', script)
        self.assertNotIn('https://org.eways.co', script)

if __name__=="__main__":
    unittest.main()
