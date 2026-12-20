// Read-only feed from ferfere.com homepage carousels (nopCommerce "Carousel/Loader" widget).
// No dependencies. Used by serve.mjs (live) and sync.mjs (refresh the snapshot).
// It only sends GET requests to public pages, the same ones the homepage loads in a browser.

export const ORIGIN = "https://ferfere.com";

// Carousel widgets the homepage requested on 2026-12-20 (seen in the browser's network log).
export const CAROUSELS = [
  { id: 1, zone: "home_page_top" },
  { id: 5, zone: "home_page_top" },
  { id: 17, zone: "home_page_top" },
  { id: 24, zone: "home_page_top" },
  { id: 35, zone: "home_page_top" },
  { id: 37, zone: "home_page_top" },
  { id: 38, zone: "home_page_top" },
  { id: 39, zone: "homepage_slider_after" },
];

const FA = "۰۱۲۳۴۵۶۷۸۹", AR = "٠١٢٣٤٥٦٧٨٩";
const digits = (s = "") =>
  s.replace(/[۰-۹]/g, (d) => FA.indexOf(d)).replace(/[٠-٩]/g, (d) => AR.indexOf(d)).replace(/[^\d]/g, "");
const strip = (s = "") =>
  s.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/\s+/g, " ").trim();

function pick(re, s) {
  const m = re.exec(s);
  return m ? m[1] : "";
}

export function parseCarousel(html) {
  const title =
    strip(pick(/class="[^"]*(?:carousel-title|title)[^"]*"[^>]*>([\s\S]*?)<\/(?:div|strong|h2|span)>/i, html)) || "";
  const chunks = html.split(/(?=<div[^>]+class="[^"]*product-item[^"]*"[^>]*data-productid=")/i).slice(1);
  const rows = [];
  for (const c of chunks) {
    const id = pick(/data-productid="(\d+)"/i, c);
    const titleA = pick(/<h3[^>]*product-title[^>]*>\s*<a([\s\S]*?<\/a>)/i, c);
    const href = pick(/href="([^"]+)"/i, titleA);
    const name = strip(pick(/>([\s\S]*?)<\/a>/i, titleA));
    const img = pick(/\/images\/thumbs\/([^"'\s,?]+)/i, c);
    const price = +digits(strip(pick(/class="[^"]*actual-price[^"]*"[^>]*>([\s\S]*?)<\/span>/i, c))) || 0;
    const old = +digits(strip(pick(/class="[^"]*old-price[^"]*"[^>]*>([\s\S]*?)<\/span>/i, c))) || 0;
    const off = +digits(strip(pick(/class="[^"]*discount-ribbon[^"]*"[^>]*>([\s\S]*?)<\/span>/i, c))) || 0;
    if (!id || !name) continue;
    const slug = decodeURIComponent(href.replace(/^.*\/product\//, "").split("?")[0]);
    rows.push([id, title, name, slug, decodeURIComponent(img), price, old, off]);
  }
  return { title, rows };
}

export async function fetchFeed({ timeoutMs = 15000 } = {}) {
  const out = [];
  const seen = new Set();
  for (const c of CAROUSELS) {
    const url = `${ORIGIN}/carousel/loader?Id=${c.id}&widgetZone=${c.zone}`;
    const ac = new AbortController();
    const t = setTimeout(() => ac.abort(), timeoutMs);
    try {
      const r = await fetch(url, { signal: ac.signal, headers: { "User-Agent": "ferfere-prototype-feed/1.0", "Accept-Language": "fa-IR" } });
      if (!r.ok) continue;
      const { rows } = parseCarousel(await r.text());
      for (const row of rows) if (!seen.has(row[0])) { seen.add(row[0]); out.push(row); }
    } catch {
      /* one carousel failing should not stop the rest */
    } finally {
      clearTimeout(t);
    }
  }
  return {
    source: ORIGIN + "/",
    capturedAt: new Date().toISOString(),
    imageBase: ORIGIN + "/images/thumbs/",
    productBase: ORIGIN + "/product/",
    rows: out,
  };
}
