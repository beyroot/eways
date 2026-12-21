// Cloudflare Worker for the Ferfere prototype: serves prototype/ as static assets
// and answers GET /api/live with ferfere.com homepage products (read-only, cached 5 minutes).
import { fetchFeed } from "../tools/ferfere-feed.mjs";

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === "/api/live") {
      const cache = caches.default;
      const key = new Request(url.origin + "/api/live");
      const hit = await cache.match(key);
      if (hit) return hit;
      const feed = await fetchFeed({ timeoutMs: 8000 });
      if (!feed.rows.length) return Response.json({ error: "ferfere.com did not answer" }, { status: 502 });
      const res = Response.json(feed, { headers: { "cache-control": "public, max-age=300" } });
      ctx.waitUntil(cache.put(key, res.clone()));
      return res;
    }
    if (url.pathname === "/yalda" || url.pathname === "/christmas") {
      return Response.redirect(url.origin + "/festival", 302);
    }
    return env.ASSETS.fetch(request);
  },
};
