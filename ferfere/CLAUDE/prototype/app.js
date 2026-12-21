/* Ferfere homepage prototype — shared by index.html (main) and festival.html (Yalda + Christmas sale).
   Live data: GET /api/live (tools/serve.mjs, read-only proxy to ferfere.com). Fallback: window.FF_SNAPSHOT.
   No numbers are invented: every price, discount and "from" figure is computed from one of those two sources. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fa = (n) => Number(n).toLocaleString("fa-IR");
  /* motion: on by default. A visitor whose system asks for reduced motion gets a small switch to turn it off. */
  const sysReduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let pref = null;
  try { pref = localStorage.getItem("ffMotion"); } catch {}
  if (location.hash === "#motion") pref = "on";
  if (location.hash === "#still") pref = "off";
  const reduce = pref === "off";
  if (sysReduce && !reduce) {
    // drop every reduced-motion block so CSS animations run as designed
    for (const sh of document.styleSheets) {
      let rules; try { rules = sh.cssRules; } catch { continue; }
      for (let i = rules.length - 1; i >= 0; i--) if (rules[i].media && /prefers-reduced-motion/.test(rules[i].media.mediaText)) sh.deleteRule(i);
    }
  }
  if (reduce) document.documentElement.classList.add("still");
  let noteSeen = false;
  try { noteSeen = localStorage.getItem("ffMotionNote") === "1"; } catch {}
  if (sysReduce && (!noteSeen || reduce)) {
    const bar = document.createElement("div");
    bar.className = "motion-note";
    bar.setAttribute("role", "status");
    bar.innerHTML = reduce
      ? '<span>حرکت‌های صفحه خاموش است.</span><button type="button" data-motion="on">روشن کردن حرکت‌ها</button>'
      : '<span>سیستمت «کاهش حرکت» را خواسته؛ حرکت‌ها روشن است.</span><button type="button" data-motion="off">خاموش کن</button><button type="button" class="mn-x" aria-label="بستن">×</button>';
    bar.querySelector("[data-motion]").addEventListener("click", (e) => {
      const on = e.currentTarget.dataset.motion === "on";
      try { localStorage.setItem("ffMotion", on ? "on" : "off"); } catch {}
      history.replaceState(null, "", location.pathname + location.search);
      location.reload();
    });
    bar.querySelector(".mn-x")?.addEventListener("click", () => { try { localStorage.setItem("ffMotionNote", "1"); } catch {} bar.remove(); });
    document.body.appendChild(bar);
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  /* ---------- Tehran time ---------- */
  function tehran(date = new Date()) {
    const p = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Tehran", hour12: false, weekday: "short", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" }).formatToParts(date);
    const g = (t) => p.find((x) => x.type === t).value;
    return { wd: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(g("weekday")), y: +g("year"), mo: +g("month"), d: +g("day"), h: +g("hour") % 24, m: +g("minute") };
  }

  /* ---------- same-day delivery clock (rules from ferfere.com/posting-methods) ---------- */
  // Sat–Wed: orders before 16:00 arrive the same day. Thu: before 12:00. Fri: no delivery. Holidays: unknown here.
  const CUTOFF = { 6: 16, 0: 16, 1: 16, 2: 16, 3: 16, 4: 12, 5: null };
  const DAY = ["یکشنبه", "دوشنبه", "سه‌شنبه", "چهارشنبه", "پنجشنبه", "جمعه", "شنبه"];
  /* when an order placed now arrives. Ferfere's rule (Soroush, Dec 21): Tehran and Karaj the same day, at most 5 hours
     after the order; every other city in one day. The same-day window follows the site's cutoffs above. */
  let city = "thr";
  try { city = localStorage.getItem("ffCity") || "thr"; } catch {}
  const hm = (min) => `${fa(Math.floor(min / 60) % 24)}:${String(min % 60).padStart(2, "0").replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d])}`;
  function eta() {
    const t = tehran(), cut = CUTOFF[t.wd], now = t.h * 60 + t.m;
    if (city !== "thr") return { today: false, other: true, txt: "ارسال یک‌روزه" };
    if (cut !== null && now < cut * 60) return { today: true, txt: `تا ساعت ${hm(now + 300)} می‌رسد`, by: hm(now + 300), left: cut * 60 - now, cut };
    let d = (t.wd + 1) % 7;
    while (CUTOFF[d] === null) d = (d + 1) % 7;
    return { today: false, txt: (d === (t.wd + 1) % 7 ? "فردا" : DAY[d]) + " می‌رسد", day: DAY[d], next: d === (t.wd + 1) % 7 };
  }
  const tickEta = () => { const e = eta(); document.querySelectorAll("[data-eta]").forEach((el) => { el.textContent = e.txt; el.classList.toggle("today", e.today); }); document.dispatchEvent(new CustomEvent("ff:eta")); };
  const setCity = (c) => { city = c; try { localStorage.setItem("ffCity", c); } catch {} document.querySelectorAll("[data-city]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.city === c))); tickEta(); };
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-city]"); if (b) setCity(b.dataset.city); });
  document.querySelectorAll("[data-city]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.city === city)));
  setInterval(tickEta, 30000);
  function tickClock() {
    const el = $("#clock");
    if (!el) return;
    const t = tehran(), cut = CUTOFF[t.wd], now = t.h * 60 + t.m;
    if (cut !== null && now < cut * 60) {
      const left = cut * 60 - now, hh = Math.floor(left / 60), mm = left % 60;
      el.classList.remove("closed");
      el.innerHTML = `ارسال همان‌روز تهران و کرج: <b>${hh ? fa(hh) + " ساعت و " : ""}${fa(mm)} دقیقه</b> فرصت داری`;
    } else {
      let d = (t.wd + 1) % 7;
      while (CUTOFF[d] === null) d = (d + 1) % 7;
      el.classList.add("closed");
      el.textContent = `سفارش‌های الان ${DAY[d]} تحویل می‌شوند`;
    }
  }

  /* ---------- festival countdowns: Yalda night (30 Azar 1405 = 21 Dec 2026) and Christmas ---------- */
  const EVENTS = [
    { name: "شب یلدا", at: Date.UTC(2026, 11, 21, 13, 25) }, // ~16:55 Tehran, sunset
    { name: "کریسمس", at: Date.UTC(2026, 11, 24, 20, 30) },  // 25 Dec 00:00 Tehran
  ];
  function tickFestival() {
    const box = $("#fest-count");
    if (!box) return;
    const now = Date.now();
    const ev = EVENTS.find((e) => e.at > now);
    const note = $("#gift-note");
    if (!ev) { box.innerHTML = '<span class="cd-label">جشنواره در جریان است</span>'; return; }
    const s = Math.floor((ev.at - now) / 1000);
    const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
    const cell = (v, l) => `<span class="cd"><b>${fa(String(v).padStart(2, "0"))}</b><small>${l}</small></span>`;
    box.innerHTML = `<span class="cd-label">تا ${ev.name}</span>${d ? cell(d, "روز") : ""}${cell(h, "ساعت")}${cell(m, "دقیقه")}`;
    if (!note) return;
    if (ev.name === "شب یلدا") {
      const t = tehran(), cut = CUTOFF[t.wd], nowMin = t.h * 60 + t.m;
      const yaldaDay = t.mo === 12 && t.d === 21;
      note.textContent = yaldaDay && cut !== null && nowMin < cut * 60
        ? "هدیه‌ای که تا ساعت ۱۶ امروز سفارش بدهی، قبل از شب یلدا در تهران و کرج می‌رسد."
        : "سفارش‌های تهران و کرج تا ساعت ۱۶ دوشنبه ۳۰ آذر، قبل از شب یلدا می‌رسند.";
    } else {
      note.textContent = "سفارش‌های تهران و کرج تا ساعت ۱۶ هر روز کاری، همان روز می‌رسند.";
    }
  }
  tickClock(); tickFestival();
  setInterval(() => { tickClock(); tickFestival(); }, 20000);

  /* ---------- ticker: duplicate content for a seamless loop ---------- */
  const tr = $(".ticker-track");
  if (tr) tr.innerHTML += tr.innerHTML;

  /* ---------- pinwheels: spin with scroll; the hero one points at the promise you hover ---------- */
  const wheels = $$(".spin-me");
  let angle = 0, velocity = 0.35, last = scrollY, target = null;
  function spin() {
    const dy = scrollY - last; last = scrollY;
    if (target === null) {
      velocity += (0.35 + Math.min(Math.abs(dy), 80) * 0.12 - velocity) * 0.08;
      angle = (angle + velocity) % 360;
    } else {
      angle += (((target - angle + 540) % 360) - 180) * 0.12;
    }
    wheels.forEach((w, i) => (w.style.transform = `rotate(${i % 2 ? -angle * 1.4 : angle}deg)`));
    requestAnimationFrame(spin);
  }
  if (!reduce) requestAnimationFrame(spin);
  const hero = $("#wheel");
  $$(".promise").forEach((card) => {
    const i = +card.dataset.blade;
    const on = () => {
      target = -i * 90 + 45;
      hero?.classList.add("focus");
      hero?.querySelectorAll("path").forEach((p, k) => p.classList.toggle("on", k === i));
    };
    const off = () => { target = null; hero?.classList.remove("focus"); };
    card.addEventListener("pointerenter", on); card.addEventListener("pointerleave", off);
    card.addEventListener("focusin", on); card.addEventListener("focusout", off);
  });

  /* festival snow and pomegranate seeds live in motion.js */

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
    health: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/>',
    glass: '<rect x="6" y="2.5" width="12" height="19" rx="3"/><path d="m9 12 6-6M9 17l6-6"/>',
    pods: '<rect x="4" y="5" width="16" height="14" rx="6"/><path d="M4 11h16M12 14.5h.01"/>',
    laptop: '<rect x="5" y="4.5" width="14" height="10" rx="1.5"/><path d="M2.5 18.5h19"/>',
    home: '<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4Z"/>',
    gift: '<rect x="4" y="9" width="16" height="11" rx="1.5"/><path d="M3 9h18M12 9v11M12 9c-2-4-6-4-6-1.5S10 9 12 9Zm0 0c2-4 6-4 6-1.5S14 9 12 9Z"/>',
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
  if ($("#cats")) $("#cats").innerHTML = CATS.map(([name, ic, path]) =>
    `<li><a href="https://ferfere.com${path}"><span class="cat-ico"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[ic]}</svg></span>${name}</a></li>`).join("");

  function buildCatTiles(feed, groups) {
    const box = $("#cats");
    if (!box || !box.classList.contains("cat-tiles")) return;
    const SEC = { "گوشی موبایل": "گوشی موبایل", "هدفون و هندزفری": "هدفون بی سیم", "پاوربانک": "پاوربانک", "ساعت هوشمند": "ساعت هوشمند", "قاب گوشی": "قاب گوشی موبایل" };
    const big = [], small = [];
    CATS.forEach(([name, ic, path]) => {
      const rows = (groups[SEC[name]] || []).filter((r) => r[5] > 0);
      if (!rows.length) { small.push(`<li class="chip"><a href="https://ferfere.com${path}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[ic]}</svg>${name}</a></li>`); return; }
      const min = Math.min(...rows.map((r) => r[5]));
      const pick = [...rows].sort((a, b) => offPct(b) - offPct(a))[0];
      big.push(`<li class="tile"><a href="https://ferfere.com${path}"><span class="t-pic">${img(feed, pick)}</span><span class="t-name">${name}</span><span class="t-from">از <b>${fa(min)}</b> تومان</span></a></li>`);
    });
    box.innerHTML = big.join("") + small.join("");
  }

  /* ---------- main menu: the eleven sections of ferfere.com (data/menu.js) in a side panel ---------- */
  // Native <dialog>: focus trap, Esc and focus return come from the browser.
  function buildMenu() {
    const openers = $$("[data-menu-open]");
    if (!window.FF_MENU || !window.HTMLDialogElement) { $$("button[data-menu-open]").forEach((b) => (b.hidden = true)); return; }
    const SITE = "https://ferfere.com";
    const festival = document.documentElement.dataset.theme === "festival";
    const ico = (name) => `<span class="m-ico"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[name]}</svg></span>`;
    const picker = (s, i) => `
      <form class="m-pick" data-pick="${i}">
        <p>مدل گوشی‌ات را انتخاب کن</p>
        <label>برند<select data-brand>${s.models.map((b, k) => `<option value="${k}">${esc(b[0])}</option>`).join("")}</select></label>
        <label>سری<select data-series></select></label>
        <button class="btn primary" type="submit">دیدن کالاها</button>
      </form>`;
    const section = (s, i) => (s.subs || s.models) ? `
      <li><details name="ff-menu"><summary>${ico(s.icon)}<span>${esc(s.name)}</span></summary>
        <div class="m-body">${s.models ? picker(s, i) : `<ul class="m-subs">${s.subs.map(([t, p]) => `<li><a href="${esc(SITE + p)}">${esc(t)}</a></li>`).join("")}</ul>`}
          <a class="m-all" href="${esc(SITE + s.path)}">همهٔ کالاهای ${esc(s.name)}</a></div>
      </details></li>` : `
      <li><a class="m-row${s.featured ? " featured" : ""}" href="${esc(SITE + s.path)}">${ico(s.icon)}<span>${esc(s.name)}</span></a></li>`;

    const dlg = document.createElement("dialog");
    dlg.id = "menu";
    dlg.className = "menu";
    dlg.setAttribute("aria-labelledby", "menu-title");
    dlg.innerHTML = `
      <div class="m-head">
        <svg class="mark" viewBox="-110 -110 220 220" aria-hidden="true"><use href="#pinwheel"/></svg>
        <h2 id="menu-title">منوی فرفره</h2>
        <button type="button" class="m-close" aria-label="بستن منو" autofocus><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
      </div>
      <nav class="m-scroll" aria-label="منوی اصلی">
        <ul class="m-list">${window.FF_MENU.map(section).join("")}</ul>
        <ul class="m-links">
          <li><a href="${SITE}/login">ورود یا ثبت‌نام</a></li>
          <li><a href="${SITE}/order/history">پیگیری سفارش</a></li>
          <li><a href="${SITE}/posting-methods">روش‌های ارسال</a></li>
          <li><a href="${festival ? "index.html" : "festival.html"}">${festival ? "نسخهٔ اصلی" : "نسخهٔ جشنواره"}</a></li>
        </ul>
      </nav>
      <a class="m-call" href="tel:+98216424">پشتیبانی <b dir="ltr">021 6424</b></a>`;
    document.body.append(dlg);

    $$(".m-pick", dlg).forEach((f) => {
      const { models, path } = window.FF_MENU[+f.dataset.pick];
      const brand = $("[data-brand]", f), series = $("[data-series]", f);
      const fill = () => {
        const b = models[+brand.value];
        series.innerHTML = `<option value="${esc(b[1])}">همهٔ مدل‌ها</option>` + b[2].map(([t, p]) => `<option value="${esc(p)}">${esc(t)}</option>`).join("");
      };
      brand.addEventListener("change", fill); fill();
      f.addEventListener("submit", (e) => { e.preventDefault(); location.href = SITE + (series.value || path); });
    });

    const state = (on) => openers.forEach((b) => b.matches("button") && b.setAttribute("aria-expanded", String(on)));
    openers.forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); document.documentElement.style.setProperty("--sbw", innerWidth - document.documentElement.clientWidth + "px"); dlg.showModal(); state(true); }));
    $(".m-close", dlg).addEventListener("click", () => dlg.close());
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); }); // the backdrop
    dlg.addEventListener("close", () => state(false));
  }
  buildMenu();

  /* ---------- products ---------- */
  const SECTION_ICON = { "هدفون بی سیم": "buds", "گوشی موبایل": "phone", "پاوربانک": "bank", "ساعت هوشمند": "watch", "قاب گوشی موبایل": "case", "ابزار سلامت": "health" };
  const iconFor = (sec) => ICON[SECTION_ICON[sec] || "gift"];
  const offPct = (r) => (r[6] > r[5] ? r[7] || Math.round((1 - r[5] / r[6]) * 100) : 0);
  const img = (feed, r) => {
    const src = window.FF_IMG ? window.FF_IMG(r[4]) : (window.FF_IMG_BASE || feed.imageBase) + r[4];
    return src ? `<img src="${esc(src)}" alt="" loading="lazy" decoding="async" width="320" height="320" onerror="this.remove()">` : "";
  };
  const ph = (sec, stroke = "#16133F") => `<svg class="ph" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="1.4" aria-hidden="true">${iconFor(sec)}</svg>`;

  function card(r, feed) {
    const [id, sec, name, slug, , price, old] = r;
    const pct = offPct(r);
    return `<li><a class="card" href="${esc(feed.productBase + slug)}" data-id="${esc(id)}">
      <div class="pic">${pct ? `<span class="off">٪${fa(pct)}</span>` : ""}${ph(sec)}${img(feed, r)}</div>
      <div class="body">
        <h3>${esc(name)}</h3>
        <span class="fast${eta().today ? " today" : ""}" data-eta>${eta().txt}</span>
        <div class="price">
          ${old > price ? `<span class="was">${fa(old)}</span>` : ""}
          <span class="now">${fa(price)}<small>تومان</small></span>
          ${old > price ? `<span class="save">${fa(old - price)} تومان ارزان‌تر</span>` : ""}
        </div>
      </div></a></li>`;
  }
  const skeletons = (n) => Array.from({ length: n }, () => '<li class="skeleton" aria-hidden="true"></li>').join("");
  $$(".rail[data-fill]").forEach((u) => (u.innerHTML = skeletons(6)));

  /* ---------- showcase banners: built from real products of each section ---------- */
  const SHOWS = [
    { sec: "پاوربانک", title: "شارژ همراهت، همیشه پر.", text: "پاوربانک‌های ۱۰ تا ۵۰ هزار میلی‌آمپر، با پیک همان‌روز.", path: "/category/پاوربانک", tone: "s0" },
    { sec: "ساعت هوشمند", title: "ساعتی که پا به پایت می‌آید.", text: "از اپل‌واچ تا مچ‌بند شیائومی، این هفته در فرفره.", path: "/category/خرید-ساعت-و-مچ-بند-هوشمند", tone: "s2" },
    { sec: "هدفون بی سیم", title: "صدا، بدون سیم.", text: "ایرپاد، انکر، یوگرین و مدل‌های اقتصادی.", path: "/category/هدفون-هدست-هندزفری", tone: "s1" },
  ];
  function buildShowcase(feed, groups) {
    const box = $("#showcase");
    if (!box) return;
    const slides = SHOWS.filter((s) => groups[s.sec]?.length).map((s, i) => {
      const rows = groups[s.sec];
      const min = Math.min(...rows.map((r) => r[5]));
      const maxOff = Math.max(0, ...rows.map(offPct));
      const top = [...rows].sort((a, b) => offPct(b) - offPct(a)).slice(0, 3);
      return `<article class="slide ${s.tone}" aria-roledescription="اسلاید" aria-label="${esc(s.sec)}">
        <div class="slide-copy">
          <h3>${s.title}</h3>
          <p>${s.text}</p>
          <p class="slide-facts"><span>از <b>${fa(min)}</b> تومان</span>${maxOff ? `<span>تا <b>٪${fa(maxOff)}</b> تخفیف</span>` : ""}</p>
          <a class="btn light" href="https://ferfere.com${s.path}">دیدن همه</a>
        </div>
        <div class="slide-stage" aria-hidden="true">
          <svg class="slide-blade spin-me" viewBox="-110 -110 220 220"><use href="#pinwheel"/></svg>
          ${top.map((r, k) => `<figure class="float f${k}">${ph(s.sec)}${img(feed, r)}</figure>`).join("")}
        </div>
      </article>`;
    });
    box.innerHTML = `<div class="slides" tabindex="0" aria-label="ویترین، با فلش‌ها ورق بزن">${slides.join("")}</div>
      <div class="dots" role="tablist" aria-label="اسلایدهای ویترین">${slides.map((_, i) => `<button role="tab" aria-label="اسلاید ${fa(i + 1)}" data-i="${i}"></button>`).join("")}</div>`;
    const track = $(".slides", box), dots = $$(".dots button", box);
    let i = 0, timer;
    const mark = () => dots.forEach((d, k) => d.setAttribute("aria-selected", k === i));
    const go = (n, smooth = true) => {
      i = (n + slides.length) % slides.length;
      track.scrollTo({ left: -i * track.clientWidth, behavior: smooth && !reduce ? "smooth" : "auto" });
      mark();
    };
    const restart = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => go(i + 1), 6500); };
    dots.forEach((d) => d.addEventListener("click", () => { go(+d.dataset.i); restart(); }));
    track.addEventListener("scroll", () => {
      const n = Math.round(Math.abs(track.scrollLeft) / track.clientWidth);
      if (n !== i) { i = n; mark(); }
    }, { passive: true });
    track.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") { go(i + 1); restart(); }
      if (e.key === "ArrowRight") { go(i - 1); restart(); }
    });
    box.addEventListener("pointerenter", () => clearInterval(timer));
    box.addEventListener("pointerleave", restart);
    box.addEventListener("focusin", () => clearInterval(timer));
    go(0, false); restart();
    wheels.push(...$$(".spin-me", box));
  }

  /* ---------- festival: gift price bands and the Yalda fal ---------- */
  const BANDS = [
    { id: "b1", label: "هدیه زیر ۵ میلیون", test: (p) => p < 5e6 },
    { id: "b2", label: "۵ تا ۲۰ میلیون", test: (p) => p >= 5e6 && p < 2e7 },
    { id: "b3", label: "هدیهٔ ویژه، بالای ۲۰ میلیون", test: (p) => p >= 2e7 },
  ];
  function buildBands(feed, rows) {
    const tabs = $("#band-tabs"), rail = $("#band-rail");
    if (!tabs || !rail) return;
    const pick = (b) => {
      const list = rows.filter((r) => b.test(r[5])).sort((a, c) => offPct(c) - offPct(a)).slice(0, 12);
      rail.innerHTML = list.map((r) => card(r, feed)).join("") || '<li class="empty">کالایی در این بازه نیست.</li>';
      $$("button", tabs).forEach((t) => t.setAttribute("aria-selected", t.dataset.id === b.id));
    };
    tabs.innerHTML = BANDS.map((b) => `<button role="tab" data-id="${b.id}">${b.label} <small>${fa(rows.filter((r) => b.test(r[5])).length)} کالا</small></button>`).join("");
    $$("button", tabs).forEach((t) => t.addEventListener("click", () => pick(BANDS.find((b) => b.id === t.dataset.id))));
    pick(BANDS[0]);
  }
  // Couplets from the Divan of Hafez (public domain). The suggested gift is a real discounted product.
  const FAL = [
    ["یوسف گم‌گشته بازآید به کنعان غم مخور", "کلبهٔ احزان شود روزی گلستان غم مخور"],
    ["بیا تا گل برافشانیم و می در ساغر اندازیم", "فلک را سقف بشکافیم و طرحی نو دراندازیم"],
    ["الا یا ایها الساقی ادر کاسا و ناولها", "که عشق آسان نمود اول ولی افتاد مشکل‌ها"],
    ["صبا به لطف بگو آن غزال رعنا را", "که سر به کوه و بیابان تو داده‌ای ما را"],
    ["دوش دیدم که ملائک در میخانه زدند", "گل آدم بسرشتند و به پیمانه زدند"],
  ];
  function buildFal(feed, rows) {
    const btn = $("#fal-btn"), out = $("#fal-out");
    if (!btn || !out) return;
    const gifts = rows.filter((r) => offPct(r) > 0);
    btn.addEventListener("click", () => {
      const [a, b] = FAL[Math.floor(Math.random() * FAL.length)];
      const g = gifts[Math.floor(Math.random() * gifts.length)];
      out.hidden = false;
      out.classList.remove("open"); void out.offsetWidth; out.classList.add("open");
      out.innerHTML = `<blockquote><p>${a}</p><p>${b}</p><cite>حافظ</cite></blockquote>
        ${g ? `<a class="fal-gift" href="${esc(feed.productBase + g[3])}">
          <span class="fal-pic">${ph(g[1], "#160B24")}${img(feed, g)}</span>
          <span><small>هدیهٔ پیشنهادی فالت</small><b>${esc(g[2])}</b><em>${fa(g[5])} تومان، ٪${fa(offPct(g))} تخفیف</em></span></a>` : ""}`;
      btn.textContent = "یک فال دیگر";
    });
  }

  /* ---------- render ---------- */
  /* ---------- desktop category tabs + mega menu ---------- */
  const CAT_SECTION = { "گوشی موبایل": "گوشی موبایل", "هدفون و هندزفری": "هدفون بی سیم", "پاوربانک": "پاوربانک", "ساعت هوشمند": "ساعت هوشمند", "قاب گوشی": "قاب گوشی موبایل" };
  const BLADE = ["var(--sky-deep)", "var(--pom-deep)", "var(--blade-2)", "var(--blade-3)"];
  const catUrl = (path) => "https://ferfere.com" + path;
  const catNav = $("#catnav"), mega = $("#mega");
  const wide = window.matchMedia("(min-width: 900px)");
  let megaFeed = null, megaAt = -1, megaTimer = 0;
  if (catNav) {
    const dealsLabel = catNav.dataset.deals === "#gifts" ? "هدیه‌های جشنواره" : "تخفیف‌های امروز";
    catNav.innerHTML =
      CATS.map(([name, ic, path], i) => `<li><a href="${esc(catUrl(path))}" data-i="${i}" style="--c:${BLADE[i % 4]}" aria-expanded="false"><svg viewBox="0 0 24 24" aria-hidden="true">${ICON[ic]}</svg>${name}</a></li>`).join("") +
      `<li class="deal-li"><a class="deal" href="${esc(catNav.dataset.deals)}">${dealsLabel}</a></li>`;
  }
  const megaHTML = (i) => {
    const [name, ic, path] = CATS[i];
    const sec = CAT_SECTION[name];
    const rows = megaFeed && sec ? megaFeed.rows.filter((r) => r[1] === sec && r[5] > 0).sort((a, b) => offPct(b) - offPct(a)).slice(0, 6) : [];
    const icon = (c) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[c]}</svg>`;
    const list = `<ul class="mega-cats">${CATS.map(([n, c, p], k) =>
      `<li><a href="${esc(catUrl(p))}" data-m="${k}" style="--c:${BLADE[k % 4]}"${k === i ? ' aria-current="true"' : ""}>${icon(c)}${n}</a></li>`).join("")}</ul>`;
    const body = rows.length
      ? `<div class="mega-grid">${rows.map((r) => { const p = offPct(r); return `<a class="mega-item" style="--c:${BLADE[i % 4]}" href="${esc(megaFeed.productBase + r[3])}"><span class="pic">${img(megaFeed, r) || icon(ic)}</span><span class="mi-txt"><span class="nm">${esc(r[2])}</span><span class="mi-price"><b>${fa(r[5])}</b> تومان${p ? `<i>٪${fa(p)}</i>` : ""}</span></span></a>`; }).join("")}</div>`
      : `<div class="mega-empty">${icon(ic)}<p>همهٔ مدل‌های ${name} با قیمت عمده؛ تهران و کرج همان‌روز، بقیهٔ شهرها یک‌روزه.</p><a href="${esc(catUrl(path))}">دیدن ${name}</a></div>`;
    return list + `<div class="mega-body"><div class="mega-head"><h3>${rows.length ? "پرتخفیف‌ترین‌های " + name : name}</h3><a href="${esc(catUrl(path))}">همهٔ ${name}</a></div>${body}</div>`;
  };
  const openMega = (i) => {
    if (!mega || !wide.matches) return;
    clearTimeout(megaTimer);
    if (megaAt !== i) { mega.innerHTML = megaHTML(i); megaAt = i; }
    mega.hidden = false;
    catNav.querySelectorAll("a[data-i]").forEach((el) => el.setAttribute("aria-expanded", String(Number(el.dataset.i) === i)));
  };
  const closeMega = (now) => {
    clearTimeout(megaTimer);
    const go = () => { if (!mega) return; mega.hidden = true; megaAt = -1; catNav.querySelectorAll("[aria-expanded]").forEach((el) => el.setAttribute("aria-expanded", "false")); };
    now ? go() : (megaTimer = setTimeout(go, 220));
  };
  if (catNav && mega) {
    const navBox = catNav.parentElement;
    catNav.addEventListener("mouseover", (e) => { const a = e.target.closest("a[data-i]"); if (a) { clearTimeout(megaTimer); megaTimer = setTimeout(() => openMega(Number(a.dataset.i)), 110); } });
    catNav.addEventListener("focusin", (e) => { const a = e.target.closest("a[data-i]"); if (a) openMega(Number(a.dataset.i)); });
    mega.addEventListener("mouseover", (e) => { clearTimeout(megaTimer); const a = e.target.closest("a[data-m]"); if (a && Number(a.dataset.m) !== megaAt) openMega(Number(a.dataset.m)); });
    navBox.addEventListener("mouseleave", () => closeMega(false));
    navBox.addEventListener("focusout", (e) => { if (!navBox.contains(e.relatedTarget)) closeMega(true); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !mega.hidden) { const back = catNav.querySelector(`a[data-i="${megaAt}"]`); closeMega(true); back && back.focus({ preventScroll: true }); } });
    wide.addEventListener?.("change", () => closeMega(true));
  }

  function render(feed, mode) {
    megaFeed = feed;
    window.FF_FEED = { feed, mode };
    setTimeout(() => window.dispatchEvent(new CustomEvent("ff:feed", { detail: { feed, mode } })), 0);
    const rows = feed.rows.filter((r) => r[5] > 0);
    const when = new Date(feed.capturedAt).toLocaleString("fa-IR", { timeZone: "Asia/Tehran", dateStyle: "medium", timeStyle: "short" });
    $$(".data-state[data-live]").forEach((s) => {
      s.className = "data-state " + (mode === "live" ? "live" : "snap");
      s.textContent = mode === "live" ? `قیمت‌های زنده از فرفره، ${when}` : `قیمت‌های ثبت‌شده از فرفره، ${when}`;
    });

    const discounted = rows.filter((r) => r[6] > r[5]);
    const deals = [...discounted].sort((a, b) => offPct(b) - offPct(a)).slice(0, 12);
    $$(".rail[data-fill=deals]").forEach((u) => (u.innerHTML = deals.map((r) => card(r, feed)).join("")));
    const maxOff = Math.max(0, ...rows.map(offPct));
    $$("[data-max-off]").forEach((el) => (el.textContent = "٪" + fa(maxOff)));
    $$("[data-count]").forEach((el) => (el.textContent = fa(discounted.length)));

    const order = [], groups = {};
    rows.forEach((r) => { const s = r[1] || "پیشنهادها"; if (!groups[s]) { groups[s] = []; order.push(s); } groups[s].push(r); });
    buildShowcase(feed, groups);
    buildBands(feed, rows);
    buildFal(feed, rows);
    buildCatTiles(feed, groups);
    if ($("#rails")) $("#rails").innerHTML = order.map((s, i) => `
      <section class="rail-block" aria-labelledby="rail-${i}">
        <div class="rail-head"><h2 class="h-section" id="rail-${i}">${esc(s)}</h2></div>
        <ul class="rail">${groups[s].slice(0, 14).map((r) => card(r, feed)).join("")}</ul>
      </section>`).join("");

    // discount pulse: average discount per section, only from products that carry a real old price
    const bars = $("#bars");
    if (bars) {
      const stats = order.map((s) => {
        const d = groups[s].filter((r) => r[6] > r[5]).map((r) => (1 - r[5] / r[6]) * 100);
        return { s, avg: d.length ? d.reduce((a, b) => a + b, 0) / d.length : 0, n: d.length };
      }).filter((x) => x.n).sort((a, b) => b.avg - a.avg);
      const max = Math.max(...stats.map((x) => x.avg), 1);
      bars.innerHTML = stats.map((x) => `<div class="bar"><span>${esc(x.s)}</span>
        <span class="track"><span class="fill" style="width:${(x.avg / max) * 100}%"></span></span>
        <span class="val">٪${fa(x.avg.toFixed(1))}</span></div>`).join("") +
        `<p class="data-state">${fa(discounted.length)} کالای تخفیف‌دار از ${fa(rows.length)} کالای صفحهٔ اصلی</p>`;
      new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { bars.classList.add("in"); o.disconnect(); } }, { threshold: .3 }).observe(bars);
    }
  }

  /* one reveal, once, for blocks marked .reveal */
  if (!reduce && "IntersectionObserver" in window) {
    document.documentElement.classList.add("js-reveal");
    setTimeout(() => $$(".reveal").forEach((el) => el.classList.add("seen")), 4000); // never leave content hidden
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("seen"); io.unobserve(e.target); } }), { threshold: .12 });
    $$(".reveal").forEach((el) => io.observe(el));
  }

  async function load() {
    try {
      const ac = new AbortController();
      setTimeout(() => ac.abort(), 7000);
      // the live proxy runs only on the local server (tools/serve.mjs) and the Cloudflare Worker
      if (window.FF_STATIC) throw new Error("static host");
      const r = await fetch("/api/live", { signal: ac.signal });
      if (!r.ok) throw new Error(r.status);
      const feed = await r.json();
      if (!feed.rows || !feed.rows.length) throw new Error("empty");
      render(feed, "live");
    } catch {
      if (window.FF_SNAPSHOT) render(window.FF_SNAPSHOT, "snapshot");
      else $$(".data-state[data-live]").forEach((s) => (s.textContent = "قیمت‌ها خوانده نشد. صفحه را دوباره باز کن."));
    }
  }
  // shared helpers for page-specific scripts (main.js); render() announces each feed with ff:feed
  window.FF_API = { fa, esc, tehran, CUTOFF, DAY, eta, hm, getCity: () => city, offPct, ICON, iconFor, reduce, img: (feed, r) => img(feed, r), card: (r, feed) => card(r, feed) };
  load();
})();
