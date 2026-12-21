/* Main version, v4: banner stage, flash sale, Apple tile and brand marquee.
   Every price, discount and photo comes from the same feed app.js renders (live proxy or snapshot). */
(() => {
  const A = window.FF_API;
  if (!A) return;
  const { fa, esc, tehran, CUTOFF, DAY, offPct, reduce } = A;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const pad = (n) => fa(String(n).padStart(2, "0"));
  const pinBadge = '<svg viewBox="-110 -110 220 220" aria-hidden="true"><use href="#pinwheel"/></svg>';

  /* ---------- same-day cutoff: one source for the slide clock and the flash-sale timer ---------- */
  function cutoffLeft() {
    const t = tehran(), cut = CUTOFF[t.wd];
    const now = new Date();
    const sec = t.h * 3600 + t.m * 60 + now.getSeconds();
    if (cut !== null && sec < cut * 3600) return { left: cut * 3600 - sec, cut };
    let d = (t.wd + 1) % 7;
    while (CUTOFF[d] === null) d = (d + 1) % 7;
    return { left: 0, next: DAY[d] };
  }
  const cells = (left, cls) => {
    const h = Math.floor(left / 3600), m = Math.floor((left % 3600) / 60), s = left % 60;
    const c = (v, l) => `<span class="${cls}"><b>${pad(v)}</b><small>${l}</small></span>`;
    return `${c(h, "ساعت")}${c(m, "دقیقه")}${c(s, "ثانیه")}`;
  };
  function tick() {
    const c = cutoffLeft();
    const sd = $("#sameday"), ft = $("#flash-timer");
    if (c.left > 0) {
      if (sd) sd.innerHTML = `<span class="sd-label">تا ساعت ${fa(c.cut)} سفارش بدهی، امروز می‌رسد:</span>${cells(c.left, "sd-cell")}`;
      if (ft) ft.innerHTML = `<span class="ft-label">تا پایان ارسال همان‌روز</span>${cells(c.left, "ft-cell")}`;
    } else {
      if (sd) sd.innerHTML = `<span class="sd-label">سفارش‌های الان ${c.next} در تهران تحویل می‌شوند.</span>`;
      if (ft) ft.innerHTML = `<span class="ft-label">سفارش‌های الان ${c.next} می‌رسند</span>`;
    }
  }
  tick();
  setInterval(tick, 1000);

  /* ---------- dial ticks (slide 4) ---------- */
  const ticks = $(".ticks");
  if (ticks) ticks.innerHTML = Array.from({ length: 60 }, (_, i) => {
    const a = (i * 6 * Math.PI) / 180, big = i % 5 === 0, r1 = big ? 78 : 84;
    return `<line${big ? ' class="big"' : ""} x1="${(Math.sin(a) * r1).toFixed(1)}" y1="${(-Math.cos(a) * r1).toFixed(1)}" x2="${(Math.sin(a) * 90).toFixed(1)}" y2="${(-Math.cos(a) * 90).toFixed(1)}"/>`;
  }).join("");

  /* ---------- banner stage: native scroller, autoplay, dots, pause ---------- */
  const stage = $("#stage"), track = $("#stage-track");
  if (stage && track) {
    const slides = $$(".sx", track), DUR = 7000;
    const dots = $(".st-dots", stage);
    stage.style.setProperty("--dur", DUR + "ms");
    dots.innerHTML = slides.map((s, i) => `<button type="button" class="st-dot" aria-label="بنر ${fa(i + 1)}"${i ? "" : ' aria-current="true"'}><i></i></button>`).join("");
    const dotEls = $$(".st-dot", dots);
    const rail = $(".stage-rail", track);
    const rtl = getComputedStyle(track).direction === "rtl" ? 1 : -1; // RTL: later slides sit to the left, so the rail moves right
    let at = 0, timer = 0, userPaused = reduce, hover = false, visible = true;
    if (reduce) { stage.classList.add("still"); $(".st-play", stage).setAttribute("aria-pressed", "true"); }
    const mark = (i) => {
      at = i;
      slides.forEach((s, k) => { s.classList.toggle("on", k === i); s.setAttribute("aria-hidden", String(k !== i)); s.inert = k !== i; });
      dotEls.forEach((d, k) => { d.removeAttribute("aria-current"); if (k === i) { void d.offsetWidth; d.setAttribute("aria-current", "true"); } });
    };
    const go = (i) => {
      i = (i + slides.length) % slides.length;
      rail.style.transform = `translateX(${rtl * i * 100}%)`;
      mark(i);
      schedule();
    };
    const running = () => !userPaused && !hover && visible && !document.hidden;
    function schedule() {
      clearTimeout(timer);
      stage.classList.toggle("paused", !running());
      if (running()) timer = setTimeout(() => go(at + 1), DUR);
    }
    let x0 = null;
    track.addEventListener("pointerdown", (e) => { x0 = e.clientX; });
    track.addEventListener("pointerup", (e) => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 50) go(at + (dx * rtl > 0 ? 1 : -1)); });
    dotEls.forEach((d, i) => d.addEventListener("click", () => go(i)));
    $(".st-prev", stage).addEventListener("click", () => go(at - 1));
    $(".st-next", stage).addEventListener("click", () => go(at + 1));
    $(".st-play", stage).addEventListener("click", (e) => {
      userPaused = !userPaused;
      e.currentTarget.setAttribute("aria-pressed", String(userPaused));
      e.currentTarget.setAttribute("aria-label", userPaused ? "پخش چرخش بنرها" : "توقف چرخش بنرها");
      stage.classList.toggle("still", userPaused);
      schedule();
    });
    stage.addEventListener("pointerenter", () => { hover = true; schedule(); });
    stage.addEventListener("pointerleave", () => { hover = false; schedule(); });
    stage.addEventListener("focusin", () => { hover = true; schedule(); });
    stage.addEventListener("focusout", (e) => { if (!stage.contains(e.relatedTarget)) { hover = false; schedule(); } });
    stage.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") { e.preventDefault(); go(at + (rtl > 0 ? 1 : -1)); }
      if (e.key === "ArrowRight") { e.preventDefault(); go(at + (rtl > 0 ? -1 : 1)); }
    });
    document.addEventListener("visibilitychange", schedule);
    if ("IntersectionObserver" in window) new IntersectionObserver((es) => { visible = es[0].isIntersecting; schedule(); }, { threshold: .35 }).observe(stage);
    mark(0);
    schedule();
  }

  /* ---------- feed-driven parts ---------- */
  const BRANDS = [["اپل", 0], ["سامسونگ", 1], ["شیائومی", 2], ["آنر", 3], ["انکر", 0], ["یوگرین", 1], ["یسیدو", 2], ["ریمکس", 3], ["هایلو", 0], ["اوی", 1], ["گرین لاین", 2], ["پرودو", 3], ["داریا", 0]];
  const BLADE = ["var(--blade-0)", "var(--blade-1)", "var(--blade-2)", "var(--blade-3)"];
  const mq = $(".marq-track");
  if (mq) { const one = BRANDS.map(([b, c]) => `<span style="--c:${BLADE[c]}">${b}</span>`).join(""); mq.innerHTML = one + one; }

  let feedNow = null, tab = "all";
  const photo = (r) => A.img(feedNow, r) || `<svg viewBox="0 0 24 24" fill="none" stroke="#5D5A7E" stroke-width="1.4" style="width:40%">${A.iconFor(r[1])}</svg>`;
  const link = (r) => esc(feedNow.productBase + r[3]);

  function plates(rows) {
    const bySec = {};
    rows.forEach((r) => (bySec[r[1]] ||= []).push(r));
    Object.values(bySec).forEach((g) => g.sort((a, b) => offPct(b) - offPct(a)));
    $$(".plate[data-sec]").forEach((p) => {
      const r = (bySec[p.dataset.sec] || [])[+p.dataset.k];
      if (!r) return;
      const o = offPct(r);
      p.innerHTML = `${photo(r)}${o ? `<span class="off">٪${fa(o)}</span>` : ""}<span class="tag">${fa(r[5])} تومان</span>`;
    });
    const apple = rows.filter((r) => /اپل|apple|iphone|airpods/i.test(r[2])).sort((a, b) => b[5] - a[5]);
    $$(".plate[data-brand]").forEach((p) => { const r = apple[+p.dataset.k]; if (r) p.innerHTML = photo(r); });
    $$("[data-sec-off]").forEach((el) => { const g = bySec[el.dataset.secOff] || []; const m = Math.max(0, ...g.map(offPct)); el.textContent = "٪" + fa(m); });
    $$("[data-sec-min]").forEach((el) => { const g = bySec[el.dataset.secMin] || []; if (g.length) el.textContent = fa(Math.min(...g.map((r) => r[5]))); });
  }

  function countUp(el, to) {
    if (reduce) { el.textContent = fa(to); return; }
    const t0 = performance.now(), from = Math.round(to * 1.35);
    const step = (t) => { const k = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - k, 3); el.textContent = fa(Math.round(from + (to - from) * e)); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  function flash(rows) {
    const deals = rows.filter((r) => r[6] > r[5]).sort((a, b) => offPct(b) - offPct(a));
    const secs = [...new Set(deals.map((r) => r[1]))];
    const tabs = $("#flash-tabs");
    if (tabs && !tabs.childElementCount) {
      tabs.innerHTML = [["all", "همه"], ...secs.map((s) => [s, s])].map(([v, l]) =>
        `<button type="button" role="tab" data-v="${esc(v)}" aria-selected="${v === tab}">${esc(l)}</button>`).join("");
      tabs.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; tab = b.dataset.v; $$("button", tabs).forEach((x) => x.setAttribute("aria-selected", String(x === b))); flash(rows); });
    }
    const list = tab === "all" ? deals : deals.filter((r) => r[1] === tab);
    const top = list[0], rest = list.slice(1, 7);
    const spot = $("#spot");
    if (spot && top) {
      const o = offPct(top), save = top[6] - top[5];
      spot.innerHTML = `<div class="spot-pic"><span class="spot-badge"><b>٪${fa(o)}<small>تخفیف</small></b></span>${photo(top)}</div>
        <h3>${esc(top[2])}</h3>
        <span class="was"><s>${fa(top[6])} تومان</s></span>
        <span class="now"><span data-up>${fa(top[5])}</span><small>تومان</small></span>
        <span class="save">${fa(save)} تومان کمتر از قیمت قبل</span>
        <a class="btn primary" href="${link(top)}">خرید در فرفره</a>`;
      countUp($("[data-up]", spot), top[5]);
    }
    const grid = $("#flash-grid");
    if (grid) grid.innerHTML = rest.map((r) => { const o = offPct(r); return `<li><a class="fcard" href="${link(r)}">
        <span class="fpic">${photo(r)}</span><span class="fname">${esc(r[2])}</span>
        <span class="fprice"><s>${fa(r[6])}</s><span>${fa(r[5])}<small>تومان</small></span></span>
        <span class="meter"><i><span style="width:${Math.min(100, o * 2)}%"></span></i>٪${fa(o)}</span></a></li>`; }).join("");
  }

  function onFeed(d) {
    feedNow = d.feed;
    const rows = d.feed.rows.filter((r) => r[5] > 0);
    plates(rows);
    flash(rows);
  }
  if (window.FF_FEED) onFeed(window.FF_FEED);
  addEventListener("ff:feed", (e) => onFeed(e.detail));
})();

/* same-day band: Tehran and Karaj the same day (at most 5 hours), other cities in one day */
(() => {
  const A = window.FF_API, band = document.querySelector(".eta-band");
  if (!A || !band) return;
  const { fa, tehran, CUTOFF, eta } = A;
  const q = (s) => band.querySelector(s);
  const tick = () => {
    const t = tehran(), e = eta(), now = t.h * 60 + t.m;
    band.classList.toggle("open", e.today);
    band.classList.toggle("other", !!e.other);
    if (e.other) {
      q("[data-eta-kicker]").textContent = "شهرهای دیگر: ارسال یک‌روزه";
      q("[data-eta-head]").textContent = "سفارشت یک‌روزه به شهرت می‌رسد.";
      q("[data-eta-sub]").textContent = "فرفره به همهٔ شهرهای کشور یک‌روزه ارسال می‌کند.";
      q("[data-eta-cut]").textContent = "ثبت و بسته‌بندی";
      q("[data-eta-day]").textContent = "یک روز بعد";
      q('[data-step="2"] b').textContent = "ارسال به شهرت";
      q('[data-step="2"] span').textContent = "از انبار تهران";
      band.style.setProperty("--p", ".5");
      return;
    }
    q("[data-eta-kicker]").textContent = "تهران و کرج: همان‌روز، حداکثر ۵ ساعته";
    q('[data-step="2"] b').textContent = "پیک فرفره";
    if (e.today) {
      const hh = Math.floor(e.left / 60), mm = e.left % 60;
      q("[data-eta-head]").textContent = `${hh ? fa(hh) + " ساعت" : ""}${hh && mm ? " و " : ""}${mm || !hh ? fa(mm) + " دقیقه" : ""} تا مهلت ارسال امروز`;
      q("[data-eta-sub]").textContent = `اگر الان سفارش بدهی، حداکثر تا ساعت ${e.by} در تهران یا کرج دستت است.`;
      q("[data-eta-cut]").textContent = `ساعت ${fa(e.cut)}`;
      q("[data-eta-day]").textContent = `تا ساعت ${e.by}`;
      band.style.setProperty("--p", Math.min(1, now / (e.cut * 60)).toFixed(4));
    } else {
      q("[data-eta-head]").textContent = `سفارش الان، ${e.next ? "فردا" : e.day} به دستت می‌رسد.`;
      q("[data-eta-sub]").textContent = "مهلت ارسال امروز تمام شده؛ سفارش‌های الان در اولین روز کاری بعد، حداکثر ۵ ساعت بعد از شروع ارسال می‌رسند.";
      q("[data-eta-cut]").textContent = CUTOFF[t.wd] === null ? "جمعه ارسال نداریم" : "تمام شد";
      q("[data-eta-day]").textContent = e.next ? "فردا" : e.day;
      band.style.setProperty("--p", "1");
    }
  };
  tick(); setInterval(tick, 30000);
  document.addEventListener("ff:eta", tick);
})();
