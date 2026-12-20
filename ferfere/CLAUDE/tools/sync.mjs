// Refresh prototype/data/snapshot.js from ferfere.com (read-only). Run from ferfere/CLAUDE: node tools/sync.mjs
import { writeFile } from "node:fs/promises";
import { fetchFeed } from "./ferfere-feed.mjs";

const feed = await fetchFeed();
if (!feed.rows.length) {
  console.error("No products read from ferfere.com; snapshot left unchanged.");
  process.exit(1);
}
const body = `/* Snapshot of ferfere.com homepage carousels, written by tools/sync.mjs at ${feed.capturedAt}. */\nwindow.FF_SNAPSHOT = ${JSON.stringify(feed, null, 1)};\n`;
await writeFile(new URL("../prototype/data/snapshot.js", import.meta.url), body);
console.log(`Saved ${feed.rows.length} products.`);
