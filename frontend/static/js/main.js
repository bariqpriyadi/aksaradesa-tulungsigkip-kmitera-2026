// Small progressive enhancements. Every page works without JavaScript.
(() => {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Header: transparent over a hero, solid once the page scrolls or the menu opens.
  const header = document.querySelector("[data-header]");
  const toggle = document.querySelector("[data-menu-toggle]");
  const panel = document.querySelector("[data-menu-panel]");
  let menuOpen = false;
  const updateHeader = () => {
    if (!header || !header.classList.contains("is-overlay")) return;
    header.classList.toggle("is-solid", menuOpen || window.scrollY > 24);
  };
  updateHeader();
  addEventListener("scroll", updateHeader, { passive: true });

  const setMenu = (open) => {
    menuOpen = open;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.querySelector(".menu-toggle-label").textContent = open ? "Tutup" : "Menu";
    panel.hidden = !open;
    document.body.classList.toggle("menu-open", open);
    updateHeader();
  };
  if (toggle && panel) {
    toggle.addEventListener("click", () => setMenu(!menuOpen));
    addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menuOpen) { setMenu(false); toggle.focus(); }
    });
    matchMedia("(min-width: 64em)").addEventListener("change", (e) => { if (e.matches && menuOpen) setMenu(false); });
  }

  // Hero video: muted autoplay with a pause button; paused for reduced motion.
  const video = document.querySelector("[data-hero-video]");
  const vbtn = document.querySelector("[data-video-toggle]");
  if (video && vbtn) {
    const sync = () => {
      const paused = video.paused;
      vbtn.setAttribute("aria-pressed", String(paused));
      vbtn.setAttribute("aria-label", paused ? "Putar video" : "Jeda video");
    };
    video.addEventListener("play", sync);
    video.addEventListener("pause", sync);
    if (reduceMotion) { video.removeAttribute("autoplay"); video.pause(); }
    vbtn.addEventListener("click", () => (video.paused ? video.play() : video.pause()));
    sync();
  }

  // Documentation showcase: the selected photo becomes the section backdrop.
  // Advances every 5 s; stops on hover or focus, when the tab is hidden, when paused,
  // and never starts for reduced motion.
  const showcase = document.querySelector("[data-showcase]");
  if (showcase) {
    const bgs = showcase.querySelectorAll("[data-bg]");
    const captions = showcase.querySelectorAll("[data-caption]");
    const roster = showcase.querySelector("[data-roster]");
    const items = showcase.querySelectorAll(".roster-item");
    const dots = showcase.querySelectorAll(".dot");
    const toggleBtn = showcase.querySelector("[data-showcase-toggle]");
    const count = bgs.length;
    let current = 0, timer = null, paused = reduceMotion, hovering = false;

    const select = (i) => {
      current = (i + count) % count;
      bgs.forEach((el, n) => el.classList.toggle("is-active", n === current));
      captions.forEach((el, n) => { el.hidden = n !== current; });
      items.forEach((el, n) => {
        el.classList.toggle("is-active", n === current);
        el.setAttribute("aria-pressed", String(n === current));
      });
      dots.forEach((el, n) => {
        el.classList.toggle("is-active", n === current);
        if (n === current) el.setAttribute("aria-current", "true"); else el.removeAttribute("aria-current");
      });
      // Keep the active thumbnail in view without scrolling the page.
      const item = items[current];
      if (roster && item) {
        const left = item.offsetLeft - roster.offsetLeft;
        if (left < roster.scrollLeft || left + item.offsetWidth > roster.scrollLeft + roster.clientWidth) {
          roster.scrollTo({ left: left - 8, behavior: reduceMotion ? "auto" : "smooth" });
        }
      }
    };
    const stop = () => { clearInterval(timer); timer = null; };
    const start = () => {
      stop();
      if (!paused && !hovering && !document.hidden && count > 1) timer = setInterval(() => select(current + 1), 5000);
    };
    const syncToggle = () => {
      toggleBtn.setAttribute("aria-pressed", String(paused));
      toggleBtn.setAttribute("aria-label", paused ? "Putar otomatis" : "Jeda putar otomatis");
    };

    showcase.querySelectorAll("[data-select]").forEach((btn) =>
      btn.addEventListener("click", () => { select(Number(btn.dataset.select)); start(); }));
    if (toggleBtn) {
      toggleBtn.hidden = count < 2;
      toggleBtn.addEventListener("click", () => { paused = !paused; syncToggle(); start(); });
      syncToggle();
    }
    showcase.addEventListener("mouseenter", () => { hovering = true; stop(); });
    showcase.addEventListener("mouseleave", () => { hovering = false; start(); });
    showcase.addEventListener("focusin", () => { hovering = true; stop(); });
    showcase.addEventListener("focusout", (e) => { if (!showcase.contains(e.relatedTarget)) { hovering = false; start(); } });
    document.addEventListener("visibilitychange", start);
    select(0);
    start();
  }

  // Documentation chips: show one category at a time.
  const chips = document.querySelectorAll("[data-chip]");
  const groups = document.querySelectorAll("[data-group]");
  if (chips.length && groups.length) {
    const show = (slug, push) => {
      if (![...chips].some((c) => c.dataset.chip === slug)) slug = "semua";
      chips.forEach((c) => c.setAttribute("aria-current", String(c.dataset.chip === slug)));
      groups.forEach((g) => { g.hidden = slug !== "semua" && g.dataset.group !== slug; });
      if (push) history.replaceState(null, "", slug === "semua" ? location.pathname : "#" + slug);
    };
    chips.forEach((c) => c.addEventListener("click", (e) => {
      e.preventDefault();
      show(c.dataset.chip, true);
    }));
    show(location.hash.slice(1) || "semua", false);
  }
})();
