(() => {
  const get = (id) => document.getElementById(id),
    panel = get("destinations"),
    toggle = get("browse"),
    nav = toggle.parentNode;
  function show(open) {
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
  }
  toggle.onclick = () => show(panel.hidden);
  nav.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !panel.hidden) {
      show(false);
      toggle.focus();
    }
  });
  for (const type of ["click", "focusin"])
    document.addEventListener(type, (e) => {
      if (!nav.contains(e.target)) show(false);
    });
  document.querySelector(".skiplink").addEventListener("click", (event) => {
    event.preventDefault();
    const main = get("main");
    main.tabIndex = -1;
    main.focus();
  });
  function sync() {
    if(get("actual-scan")){get("where").textContent="اسکن راهرو"; return;}
    const current = get("scene")
      ? "motion"
      : document.querySelector("#main > section:not([hidden])")?.id || "map";
    document.querySelectorAll(".quick a").forEach((entry, i) => {
      if (current === ["map", "motion", "process"][i])
        entry.setAttribute("aria-current", "page");
      else entry.removeAttribute("aria-current");
    });
    const link = panel.querySelector('[data-page="' + current + '"]');
    if (link) {
      panel
        .querySelectorAll("[aria-current]")
        .forEach((el) => el.removeAttribute("aria-current"));
      link.setAttribute("aria-current", "page");
      get("where").textContent = link.textContent;
    }
  }
  panel.addEventListener("click", (e) => {
    if (!e.target.closest("a") || e.ctrlKey || e.metaKey || e.shiftKey) return;
    show(false);
    sync();
    const m = get("main");
    m.tabIndex = -1;
    m.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  });
  addEventListener("hashchange", sync);
  addEventListener("load", sync);
  sync();
})();

