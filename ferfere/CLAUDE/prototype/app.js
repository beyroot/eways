/* Ferfere homepage prototype. Live data: GET /api/live (tools/serve.mjs, read-only proxy to ferfere.com).
   Fallback: window.FF_SNAPSHOT (data/snapshot.js). No numbers are invented: every price shown comes from one of those two. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const fa = (n) => Number(n).toLocaleString("fa-IR");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- same-day delivery clock (rules from ferfere.com/posting-methods) ---------- */
  // Sat–Wed: orders before 16:00 arrive the same day. Thu: before 12:00. Fri: no delivery.
  // Official holidays are not known to this prototype (see docs/deep-dive.md, open questions).
  const CUTOFF = { 6: 16, 0: 16, 1: 16, 2: 16, 3: 16, 4: 12, 5: null }; // JS getDay(): 0=Sun … 6=Sat
  const DAY = ["یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه", "شنبه"];
  function tehranNow() {
    const p = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Tehran", hour12: false, weekday: "short", hour: "numeric", minute: "numeric", second: "numeric" }).formatToParts(new Date());
    const get = (t) => p.find((x) => x.type === t).value;
    const wd = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
    return { wd, h: +get("hour") % 24, m: +get("minute"), s: +get("second") };
  }
  function tickClock() {
    const el = $("#clock");
    const t = tehranNow();
    const cut = CUTOFF[t.wd];
    const nowMin = t.h * 60 + t.m;
    if (cut !== null && nowMin < cut * 60) {
      const left = cut * 60 - nowMin;
      const hh = Math.floor(left / 60), mm = left % 60;
      el.classList.remove("closed");
      el.innerHTML = `ارسال همان‌روز تهران: <b>${hh ? fa(hh) + " ساعت و " : ""}${fa(mm)} دقیقه</b> فرصت داری`;
    } else {
      let d = (t.wd + 1) % 7;
      while (CUTOFF[d] === null) d = (d + 1) % 7;
      el.classList.add("closed");
      el.textContent = `سفارش‌های الان ${DAY[d]} تحویل می‌شوند`;
    }
  }
  tickClock();
  setInterval(tickClock, 20000);

  /* ---------- ticker: duplicate content for a seamless loop ---------- */
  const tr = $(".ticker-track");
  tr.innerHTML += tr.innerHTML;

  /* ---------- pinwheel: spins with scroll, points at the promise you hover ---------- */
  const wheel = $("#wheel");
  let angle = 0, velocity = 0.35, last = scrollY, target = null;
  function spin() {
    const dy = scrollY - last; last = scrollY;
    if (target === null) {
      velocity += (0.35 + Math.min(Math.abs(dy), 80) * 0.12 - velocity) * 0.08;
      angle = (angle + velocity) % 360;
    } else {
      const diff = ((target - angle + 540) % 360) - 180;
      angle += diff * 0.12;
    }
    wheel.style.transform = `rotate(${angle}deg)`;
    requestAnimationFrame(spin);
  }
  if (!reduce) requestAnimationFrame(spin);
  document.querySelectorAll(".promise").forEach((card) => {
    const i = +card.dataset.blade;
    const on = () => {
      target = -i * 90 + 45; // bring the blade to the top-right
      wheel.classList.add("focus");
      wheel.querySelectorAll("path").forEach((p, k) => p.classList.toggle("on", k === i));
    };
    const off = () => { target = null; wheel.classList.remove("focus"); };
    card.addEventListener("pointerenter", on); card.addEventListener("pointerleave", off);
    card.addEventListener("focusin", on); card.addEventListener("focusout", off);
  });

  /* ---------- categories (real category pages on ferfere.com) ---------- */
  const ICON = {
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
    buds: '<path d="M8 4a3 3 0 0 0-3 3v3a3 3 0 0 0 3 3V4Zm0 9v7m8-16a3 3 0 0 1 3 3v3a3 3 0 0 1-3 3V4Zm0 9v7"/>',
    cable: '<path d="M7 3v5m4-5v5M5 8h8v3a4 4 0 0 1-8 0V8Zm4 7v2a4 4 0 0 0 8 0V7"/>',
    router: '<rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 13 5 5m12 8 2-8M8 16.5h.01M12 16.5h.01"/>',
    case: '<rect x="6" y="2.5" width="12" height="19" rx="3"/><circle cx="10" cy="7" r="1.6"/>',
    watch: '<rect x="6" y="6" width="12" height="12" rx="3"/><path d="M9 6 10 2h4l1 4M9 18l1 4h4l1-4M12 9.5V12l1.5 1.5"/>',
    drive: '<rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="11" r="3.5"/><path d="M8 18h3"/>',
    mouse: '<rect x="6" y="3" width="12" height="18" rx="6"/><path d="M12 7v3"/>',
    bank: '<rect x="5" y="6" width="12" height="14" rx="2"/><path d="M17 11h2v4h-2M10 10l-2 4h4l-2 4"/>',
    speaker: '<rect x="6" y="2.5" width="12" height="19" rx="3"/><circle cx="12" cy="14" r="3.5"/><circle cx="12" cy="7" r="1.3"/>',
  };
  const CATS = [
    ["گوشی موبایل", "phone", "/category/گوشی-موبایل"],
    ["هدفون و هندزفری", "buds", "/category/هدفون-هدست-هندزفری"],
    ["پاوربانک", "bank", "/category/پاوربانک"],
    ["ساعت هوشمند", "watch", "/category/خرید-ساعت-و-مچ-بند-هوشمند"],
    ["قاب گوشی", "case", "/category/قاب-گوشی-موبایل"],
    ["کابل شارژ", "cable", "/category/کابل-شارژ"],
    ["هارد اکسترنال", "drive", "/category/هارد-دیسک-اکسترنال"],
    ["مودم و روتر", "router", "/category/مودم-روتر"],
    ["ماوس", "mouse", "/category/ماوس"],
    ["اسپیکر", "speaker", "/search?q=" + encodeURIComponent("اسپیکر")],
  ];
  $("#cats").innerHTML = CATS.map(([name, ic, path]) =>
    `<li><a href="https://ferfere.com${path}"><span class="cat-ico"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[ic]}</svg></span>${name}</a></li>`).join("");

  /* ---------- products ---------- */
  const SECTION_ICON = { "هدفون بی سیم": "buds", "گوشی موبایل": "phone", "پاوربانک": "bank", "ساعت هوشمند": "watch", "قاب گوشی موبایل": "case" };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  function card(r, feed) {
    const [id, sec, name, slug, img, price, old, off] = r;
    const showOld = old > price; // the source sometimes lists an "old" price below the current one; hide it then
    const pct = showOld ? off || Math.round((1 - price / old) * 100) : 0;
    const ph = `<svg class="ph" viewBox="0 0 24 24" fill="none" stroke="#16133F" stroke-width="1.4">${ICON[SECTION_ICON[sec] || "bank"]}</svg>`;
    return `<li><a class="card" href="${esc(feed.productBase + slug)}" data-id="${esc(id)}">
      <div class="pic">${pct ? `<span class="off">٪${fa(pct)}</span>` : ""}
        ${ph}<img src="${esc(feed.imageBase + img)}" alt="" loading="lazy" decoding="async" width="320" height="320" onerror="this.remove()">
      </div>
      <div class="body">
        <h3>${esc(name)}</h3>
        <span class="fast">پیک همان‌روز تهران</span>
        <div class="price">
          ${showOld ? `<span class="was">${fa(old)}</span>` : ""}
          <span class="now">${fa(price)}<small>تومان</small></span>
        </div>
      </div></a></li>`;
  }

  function skeletons(n) { return Array.from({ length: n }, () => '<li class="skeleton" aria-hidden="true"></li>').join(""); }
  $("#rail-deals").innerHTML = skeletons(6);

  function render(feed, mode) {
    const rows = feed.rows.filter((r) => r[5] > 0);
    const state = $("#data-state");
    const when = new Date(feed.capturedAt).toLocaleString("fa-IR", { timeZone: "Asia/Tehran", dateStyle: "medium", timeStyle: "short" });
    state.className = "data-state " + (mode === "live" ? "live" : "snap");
    state.textContent = mode === "live" ? `قیمت‌های زنده از فرفره، ${when}` : `قیمت‌های ثبت‌شده از فرفره، ${when}`;

    const deals = rows.filter((r) => r[6] > r[5]).sort((a, b) => (1 - a[5] / a[6]) < (1 - b[5] / b[6]) ? 1 : -1).slice(0, 12);
    $("#rail-deals").innerHTML = deals.map((r) => card(r, feed)).join("");

    const order = [], groups = {};
    rows.forEach((r) => { const s = r[1] || "پیشنهادها"; if (!groups[s]) { groups[s] = []; order.push(s); } groups[s].push(r); });
    $("#rails").innerHTML = order.map((s, i) => `
      <section class="rail-block" aria-labelledby="rail-${i}">
        <div class="rail-head"><h2 class="h-section" id="rail-${i}">${esc(s)}</h2></div>
        <ul class="rail">${groups[s].slice(0, 14).map((r) => card(r, feed)).join("")}</ul>
      </section>`).join("");

    // discount pulse: average discount per section, only from products that carry a real old price
    const stats = order.map((s) => {
      const d = groups[s].filter((r) => r[6] > r[5]).map((r) => (1 - r[5] / r[6]) * 100);
      return { s, avg: d.length ? d.reduce((a, b) => a + b, 0) / d.length : 0, n: d.length, total: groups[s].length };
    }).filter((x) => x.n).sort((a, b) => b.avg - a.avg);
    const max = Math.max(...stats.map((x) => x.avg), 1);
    const bars = $("#bars");
    bars.innerHTML = stats.map((x) => `<div class="bar"><span>${esc(x.s)}</span>
      <span class="track"><span class="fill" style="width:${(x.avg / max) * 100}%"></span></span>
      <span class="val">٪${fa(x.avg.toFixed(1))}</span></div>`).join("") +
      `<p class="data-state">${fa(stats.reduce((a, x) => a + x.n, 0))} کالای تخفیف‌دار از ${fa(rows.length)} کالای صفحهٔ اصلی</p>`;
    new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { bars.classList.add("in"); o.disconnect(); } }, { threshold: .3 }).observe(bars);
  }

  async function load() {
    try {
      const ac = new AbortController();
      setTimeout(() => ac.abort(), 7000);
      const r = await fetch("/api/live", { signal: ac.signal });
      if (!r.ok) throw new Error(r.status);
      const feed = await r.json();
      if (!feed.rows || !feed.rows.length) throw new Error("empty");
      render(feed, "live");
    } catch {
      if (window.FF_SNAPSHOT) render(window.FF_SNAPSHOT, "snapshot");
      else $("#data-state").textContent = "قیمت‌ها خوانده نشد. صفحه را دوباره باز کن.";
    }
  }
  load();
})();
