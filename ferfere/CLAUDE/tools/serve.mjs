// Local preview server for the Ferfere prototype with a live, read-only product feed.
// Run from ferfere/CLAUDE:   node tools/serve.mjs      then open http://localhost:5173
// GET /api/live returns ferfere.com homepage products as JSON (cached 5 minutes).
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { fetchFeed } from "./ferfere-feed.mjs";

const root = resolve(fileURLToPath(new URL("../prototype/", import.meta.url)));
const port = +(process.env.PORT || 5173);
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png", ".webp": "image/webp" };

let cache = null, cachedAt = 0;

createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname === "/api/live") {
    try {
      if (!cache || Date.now() - cachedAt > 5 * 60 * 1000) {
        const feed = await fetchFeed();
        if (feed.rows.length) { cache = feed; cachedAt = Date.now(); }
      }
      if (!cache) throw new Error("empty feed");
      res.writeHead(200, { "content-type": TYPES[".json"], "cache-control": "no-store" });
      return res.end(JSON.stringify(cache));
    } catch (e) {
      res.writeHead(502, { "content-type": TYPES[".json"] });
      return res.end(JSON.stringify({ error: String(e) }));
    }
  }
  let path = normalize(decodeURIComponent(url.pathname)).replace(/^([/\\])+/, "");
  if (!path || path.endsWith("/")) path += "index.html";
  if (!extname(path)) path += ".html"; // /festival -> festival.html, same as the Cloudflare deploy
  const file = join(root, path);
  if (!file.startsWith(root)) { res.writeHead(403); return res.end(); }
  try {
    if (!(await stat(file)).isFile()) throw 0;
    res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" });
    res.end(await readFile(file));
  } catch {
    res.writeHead(404); res.end("not found");
  }
}).listen(port, () => console.log(`Ferfere prototype: http://localhost:${port}  (live feed: /api/live)`));
