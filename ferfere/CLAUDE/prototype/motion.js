/* Ferfere motion layer, shared by both pages. Techniques adapted from Meng To's MIT design-skills library:
   staggered-word-reveal, gradient-border-flashlight, falling-leaves (as snow and pomegranate seeds), animation-systems.
   Rules: transform and opacity only, work pauses offscreen and in hidden tabs, everything is readable with motion off. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = () => !!(window.FF_API && window.FF_API.reduce);

  /* ---------- 1. word reveal: split by Persian words so letters stay joined ---------- */
  function splitWords(el, base = 0) {
    if (el.dataset.words) return;
    el.dataset.words = "1";
    let i = base;
    const walk = (node) => {
      for (const child of [...node.childNodes]) {
        if (child.nodeType === 3) {
          const parts = child.textContent.split(/(\s+)/);
          if (parts.length < 2 && !child.textContent.trim()) continue;
          const frag = document.createDocumentFragment();
          for (const p of parts) {
            if (!p) continue;
            if (!p.trim()) { frag.appendChild(document.createTextNode(p)); continue; }
            const w = document.createElement("span");
            w.className = "w"; w.style.setProperty("--i", i++); w.textContent = p;
            frag.appendChild(w);
          }
          child.replaceWith(frag);
        } else if (child.nodeType === 1) {
          if (child.children.length || child.matches("em,b,a,strong")) { child.classList.add("w"); child.style.setProperty("--i", i++); }
          else walk(child);
        }
      }
    };
    walk(el);
    return i;
  }
  // banner and hero titles: words follow the slide's own "on" state
  $$(".sx-title").forEach((t) => { let n = 0; $$(":scope > span", t).forEach((line) => { n = splitWords(line, n) || n; }); t.classList.add("words"); });
  // section headings: once, when they enter the view
  const heads = $$(".h-section, #flash-title, .banner h2, .banner h3, #support-title, .fest-title, [data-word-reveal]").filter((h) => !h.closest(".sx"));
  heads.forEach((h) => { splitWords(h); h.classList.add("words"); });
  if (!reduce() && "IntersectionObserver" in window) {
    document.documentElement.classList.add("js-words");
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .2, rootMargin: "0px 0px -8% 0px" });
    heads.forEach((h) => io.observe(h));
    setTimeout(() => heads.forEach((h) => h.classList.add("in")), 6000); // never leave a heading hidden
    // headings built later (product rails) get the same treatment
    const rails = $("#rails");
    if (rails) new MutationObserver(() => $$(".h-section:not([data-words])", rails).forEach((h) => { splitWords(h); h.classList.add("words"); io.observe(h); })).observe(rails, { childList: true });
  }

  /* ---------- 2. flashlight: one pointer lights nearby card surfaces and rims (desktop only) ---------- */
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches && !matchMedia("(forced-colors: active)").matches;
  if (fine && !reduce()) {
    document.documentElement.classList.add("has-flash");
    const SEL = ".fcard, .card, .plate, .band-card";
    const R = 240;
    let px = -1e4, py = -1e4, raf = 0;
    const visible = new Set();
    const vio = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? visible.add(e.target) : (visible.delete(e.target), e.target.classList.remove("lit")))));
    const track = () => $$(SEL).forEach((c) => { if (!c.dataset.flash) { c.dataset.flash = "1"; vio.observe(c); } });
    track();
    new MutationObserver(() => { clearTimeout(track.t); track.t = setTimeout(track, 120); }).observe(document.body, { childList: true, subtree: true });
    const paint = () => {
      raf = 0;
      const cards = [...visible], rects = cards.map((c) => c.getBoundingClientRect()); // read all, then write
      cards.forEach((c, k) => {
        const r = rects[k], x = px - r.left, y = py - r.top;
        const dx = Math.max(0, -x, x - r.width), dy = Math.max(0, -y, y - r.height);
        const lit = Math.hypot(dx, dy) < R;
        c.classList.toggle("lit", lit);
        if (lit) { c.style.setProperty("--fx", x + "px"); c.style.setProperty("--fy", y + "px"); }
      });
    };
    const ask = () => { if (!raf) raf = requestAnimationFrame(paint); };
    addEventListener("pointermove", (e) => { if (e.pointerType !== "mouse") return; px = e.clientX; py = e.clientY; ask(); }, { passive: true });
    addEventListener("scroll", ask, { passive: true });
    const clear = () => { px = py = -1e4; ask(); };
    document.addEventListener("pointerleave", clear); addEventListener("blur", clear);
  }

  /* ---------- 3. product rails: arrow buttons on desktop, edge fades show there is more ---------- */
  function railArrows(block) {
    const rail = $(".rail", block), head = $(".rail-head", block);
    if (!rail || !head || $(".rail-nav", head)) return;
    const nav = document.createElement("div");
    nav.className = "rail-nav";
    nav.innerHTML = '<button type="button" class="rn prev" aria-label="کالاهای قبلی"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></button><button type="button" class="rn next" aria-label="کالاهای بعدی"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg></button>';
    head.appendChild(nav);
    const step = () => Math.max(rail.clientWidth * .8, 200);
    // RTL: scrollLeft is 0 at the start (right edge) and negative toward the end
    $(".prev", nav).addEventListener("click", () => rail.scrollBy({ left: step(), behavior: reduce() ? "auto" : "smooth" }));
    $(".next", nav).addEventListener("click", () => rail.scrollBy({ left: -step(), behavior: reduce() ? "auto" : "smooth" }));
    const sync = () => {
      const max = rail.scrollWidth - rail.clientWidth, s = Math.abs(rail.scrollLeft);
      $(".prev", nav).disabled = s < 4; $(".next", nav).disabled = s > max - 4;
      block.classList.toggle("at-start", s < 4); block.classList.toggle("at-end", s > max - 4);
    };
    rail.addEventListener("scroll", sync, { passive: true }); addEventListener("resize", sync); sync();
  }
  const railHost = $("#rails");
  if (railHost) {
    const all = () => $$(".rail-block", railHost).forEach(railArrows);
    all(); new MutationObserver(all).observe(railHost, { childList: true });
  }

  /* ---------- 4. loops pause when offscreen or the tab is hidden ---------- */
  const loops = $$(".ticker, .brands, .stage, .flash, .fest-hero, .hero");
  if ("IntersectionObserver" in window) {
    const lio = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("offscreen", !e.isIntersecting)));
    loops.forEach((l) => lio.observe(l));
  }
  document.addEventListener("visibilitychange", () => document.documentElement.classList.toggle("tab-hidden", document.hidden));

  /* ---------- 5. festival sky: snow and pomegranate seeds that tumble as they fall ---------- */
  const sky = $("#snow");
  if (sky) {
    const ctx = sky.getContext("2d");
    let W = 0, H = 0, dpr = 1, parts = [], last = 0, running = false, onscreen = true;
    const rand = (a, b) => a + Math.random() * (b - a);
    const SEEDS = ["#C8173F", "#A90F33", "#E0284F", "#B3123A"]; // pomegranate arils, deep to bright
    const spawn = (top) => {
      const seed = Math.random() < .22, layer = Math.random();
      const s = layer < .35 ? rand(.35, .55) : layer < .9 ? rand(.6, .9) : rand(1.05, 1.5);
      return {
        seed, s, x: rand(0, W), y: top ? rand(-H * .2, -10) : rand(0, H),
        fall: (seed ? rand(26, 40) : rand(14, 30)) * s * dpr, spin: rand(0, 6.28), vs: rand(.9, 2.4) * (Math.random() < .5 ? -1 : 1),
        roll: rand(0, 6.28), vr: rand(-.5, .5), slip: rand(10, 22) * dpr, a: layer < .35 ? rand(.25, .4) : rand(.55, .85),
        c: SEEDS[(Math.random() * SEEDS.length) | 0],
      };
    };
    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      const w = sky.offsetWidth, h = sky.offsetHeight;
      if (!w || !h) return;
      W = sky.width = Math.round(w * dpr); H = sky.height = Math.round(h * dpr);
      const k = Math.min(1.3, Math.max(.5, Math.sqrt((w * h) / (1440 * 900))));
      const n = Math.round((innerWidth < 700 ? 34 : 56) * k);
      parts = Array.from({ length: n }, () => spawn(false));
    };
    const draw = (p) => {
      const r = (p.seed ? 3.6 : 2.4) * p.s * dpr, face = Math.cos(p.spin);
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.roll); ctx.scale(Math.max(.12, Math.abs(face)), 1);
      ctx.globalAlpha = p.a;
      if (p.seed) {
        // an aril: a rounded teardrop with a small highlight; the back face is duller
        ctx.fillStyle = face < 0 ? "#8E1030" : p.c;
        ctx.beginPath(); ctx.moveTo(0, -r * 1.35); ctx.bezierCurveTo(r * 1.1, -r * .6, r * 1.05, r, 0, r); ctx.bezierCurveTo(-r * 1.05, r, -r * 1.1, -r * .6, 0, -r * 1.35); ctx.fill();
        if (face > 0) { ctx.fillStyle = "rgba(255,235,240,.55)"; ctx.beginPath(); ctx.ellipse(-r * .3, -r * .25, r * .22, r * .35, -.5, 0, 6.283); ctx.fill(); }
      } else {
        ctx.fillStyle = face < 0 ? "rgba(225,220,240,.9)" : "#FFF7F0";
        ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.283); ctx.fill();
      }
      ctx.restore();
    };
    const frame = (t) => {
      if (!running) return;
      const dt = Math.min((t - (last || t)) / 1000, 1 / 30); last = t;
      ctx.clearRect(0, 0, W, H);
      for (const p of parts) {
        p.spin += p.vs * dt; p.roll += p.vr * dt;
        p.y += p.fall * dt; p.x += Math.sin(p.spin) * p.slip * dt; // slip follows the tumble
        if (p.y > H + 12) Object.assign(p, spawn(true));
        if (p.x < -12) p.x += W + 24; else if (p.x > W + 12) p.x -= W + 24;
        draw(p);
      }
      requestAnimationFrame(frame);
    };
    const start = () => { if (running || reduce() || !onscreen || document.hidden) return; running = true; last = 0; requestAnimationFrame(frame); };
    const stop = () => { running = false; };
    new ResizeObserver(() => { size(); if (reduce()) { ctx.clearRect(0, 0, W, H); parts.forEach(draw); } }).observe(sky);
    size();
    if (reduce()) parts.forEach(draw); // one still frame, not an empty sky
    else {
      new IntersectionObserver((es) => { onscreen = es[0].isIntersecting; onscreen ? start() : stop(); }).observe(sky);
      document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
      start();
    }
  }
})();
