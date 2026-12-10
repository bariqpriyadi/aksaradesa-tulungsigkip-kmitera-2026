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

  // Horizontal scroller buttons.
  document.querySelectorAll("[data-scroll]").forEach((btn) => {
    const scroller = btn.closest("section")?.querySelector("[data-scroller]");
    if (!scroller) return;
    btn.addEventListener("click", () => {
      const item = scroller.querySelector("li");
      const step = item ? item.getBoundingClientRect().width + 16 : scroller.clientWidth * 0.8;
      scroller.scrollBy({ left: step * Number(btn.dataset.scroll), behavior: reduceMotion ? "auto" : "smooth" });
    });
  });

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
