// Small progressive enhancements. Every page works without JavaScript.
(() => {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Batik: every patterned band lines its pattern up with the page, so neighbouring bands of
  // the same colour carry one unbroken pattern instead of each starting it again at its top.
  const polas = [...document.querySelectorAll(".pola")];
  if (polas.length) {
    const alignPola = () => {
      for (const el of polas) {
        el.style.setProperty("--pola-y", `${-Math.round(el.getBoundingClientRect().top + window.scrollY)}px`);
      }
    };
    alignPola();
    if ("ResizeObserver" in window) new ResizeObserver(alignPola).observe(document.body);
    else addEventListener("resize", alignPola, { passive: true });
  }

  // Header: transparent over a hero, solid once the page scrolls or the menu opens.
  // Once the footer comes into view the bar slides up out of sight, since the footer
  // repeats the links; it slides back when the page scrolls up again.
  const header = document.querySelector("[data-header]");
  const footer = document.querySelector(".site-footer");
  const toggle = document.querySelector("[data-menu-toggle]");
  const panel = document.querySelector("[data-menu-panel]");
  const subs = [...document.querySelectorAll("[data-sub]")];
  let menuOpen = false;
  const updateHeader = () => {
    if (!header) return;
    const subOpen = subs.some((li) => li.classList.contains("is-open"));
    const atFooter = !!footer && window.scrollY > 24 && footer.getBoundingClientRect().top < window.innerHeight;
    header.classList.toggle("is-hidden", atFooter && !menuOpen && !subOpen);
    if (!header.classList.contains("is-overlay")) return;
    header.classList.toggle("is-solid", menuOpen || subOpen || window.scrollY > 24);
  };
  updateHeader();
  addEventListener("scroll", updateHeader, { passive: true });
  addEventListener("resize", updateHeader, { passive: true });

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
    // A link to a section of the page already open must not leave the menu covering it.
    panel.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });

    // Sub-pages in the menu: one section unfolds at a time.
    const groupToggles = [...panel.querySelectorAll("[data-menu-sub-toggle]")];
    groupToggles.forEach((btn) => btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") !== "true";
      groupToggles.forEach((other) => {
        const on = other === btn && open;
        other.setAttribute("aria-expanded", String(on));
        document.getElementById(other.getAttribute("aria-controls")).hidden = !on;
      });
    }));
  }

  // Navigation dropdowns: open on mouse hover or with the arrow button (keyboard, touch).
  // Over a hero the header turns solid while one is open.
  const setSub = (li, open) => {
    li.classList.toggle("is-open", open);
    li.querySelector("[data-sub-toggle]").setAttribute("aria-expanded", String(open));
  };
  const closeSubs = (except) => subs.forEach((li) => { if (li !== except) setSub(li, false); });
  subs.forEach((li) => {
    li.addEventListener("pointerenter", (e) => {
      if (e.pointerType !== "mouse") return;
      closeSubs(li);
      setSub(li, true);
      updateHeader();
    });
    li.addEventListener("pointerleave", (e) => {
      if (e.pointerType !== "mouse") return;
      setSub(li, false);
      updateHeader();
    });
    li.querySelector("[data-sub-toggle]").addEventListener("click", (e) => {
      // A mouse has already opened it by hovering; keyboard and touch toggle.
      const open = e.pointerType === "mouse" || !li.classList.contains("is-open");
      closeSubs(li);
      setSub(li, open);
      updateHeader();
    });
    li.addEventListener("focusout", (e) => {
      if (!li.contains(e.relatedTarget)) { setSub(li, false); updateHeader(); }
    });
    // Close once a page or section is chosen, also when it is on the page already open.
    li.querySelector(".sub-menu").addEventListener("click", (e) => {
      if (e.target.closest("a")) { setSub(li, false); updateHeader(); }
    });
  });
  if (subs.length) {
    document.addEventListener("click", (e) => {
      if (!e.target.closest("[data-sub]")) { closeSubs(); updateHeader(); }
    });
    addEventListener("keydown", (e) => {
      const open = subs.find((li) => li.classList.contains("is-open"));
      if (e.key === "Escape" && open) {
        setSub(open, false);
        updateHeader();
        open.querySelector("[data-sub-toggle]").focus();
      }
    });
  }

  // Hero video stored on the site: muted and looping behind the title, also for reduced motion
  // (the team asked); the round button pauses it, and it pauses while the hero is off screen.
  // It starts with the light file. After 10 s of playback without a stall, on a device and
  // connection that look strong enough, the sharper file (same frames) loads in a second video
  // underneath; once it can play through, it is put at the same moment and takes over.
  const vbtn = document.querySelector("[data-video-toggle]");
  const strong = () => {
    const c = navigator.connection || {}, mem = navigator.deviceMemory, cores = navigator.hardwareConcurrency;
    if (c.saveData || (c.effectiveType && c.effectiveType !== "4g") || (c.downlink && c.downlink < 2)) return false;
    return !(mem && mem < 2) && !(cores && cores < 4);
  };
  let video = document.querySelector("[data-hero-video]");
  if (video && vbtn) {
    const high = video.dataset.srcHigh;
    let want = true, seen = true, run = 0, last = -1, upgrading = false;
    const sync = () => {
      const paused = video.paused;
      vbtn.setAttribute("aria-pressed", String(paused));
      vbtn.setAttribute("aria-label", paused ? "Putar video" : "Jeda video");
    };
    const apply = () => {
      if (want && seen) { const p = video.play(); if (p) p.catch(sync); } else video.pause();
    };
    const bind = (v) => {
      v.addEventListener("play", sync);
      v.addEventListener("pause", sync);
      v.addEventListener("waiting", () => { run = 0; });
    };
    const upgrade = () => {
      upgrading = true;
      const hi = document.createElement("video");
      hi.className = video.className;
      hi.muted = true; hi.loop = true; hi.playsInline = true; hi.preload = "auto";
      hi.setAttribute("aria-hidden", "true");
      hi.style.opacity = "0";
      hi.src = high;
      video.after(hi);
      let target = -1;
      // Seek the sharp video a little ahead of the light one, then start it when the light one
      // reaches that moment, so the frames line up.
      const aim = () => {
        const d = video.duration || 0;
        if (video.paused || !d || video.currentTime > d - 2) { setTimeout(aim, 500); return; }
        target = video.currentTime + 0.6;
        hi.currentTime = target;
      };
      const take = () => {
        if (video.paused) { setTimeout(aim, 500); return; }
        if (video.currentTime < target - 0.02 && video.currentTime > target - 1.5) { requestAnimationFrame(take); return; }
        if (video.currentTime < target - 1.5 || video.currentTime > target + 0.2) { aim(); return; }
        const old = video;
        video = hi;
        bind(hi);
        const p = hi.play();
        if (p) p.catch(() => {});
        hi.style.opacity = "";
        old.pause();
        old.remove();
        sync();
      };
      hi.addEventListener("canplaythrough", aim, { once: true });
      hi.addEventListener("seeked", () => { if (target >= 0 && video !== hi) take(); });
      hi.addEventListener("error", () => hi.remove(), { once: true });
    };
    bind(video);
    setInterval(() => {
      if (video.paused || video.readyState < 3) { run = 0; return; }
      const t = video.currentTime;
      run = t !== last ? run + 0.5 : 0;
      last = t;
      if (high && !upgrading && run >= 10 && strong()) upgrade();
    }, 500);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        for (const e of entries) { seen = e.isIntersecting; apply(); }
      }, { threshold: 0.1 }).observe(video.parentElement);
    }
    vbtn.addEventListener("click", () => { want = video.paused; apply(); });
    apply();
    sync();
  }

  // Hero video from YouTube (youtube-nocookie.com): muted, looping and without controls behind the
  // title. The player script loads once the page has loaded (or after 2.5 s at the latest) so the
  // poster comes first. The poster stays until the video has run for 2.5 s and returns while it is
  // paused, buffering or off screen. YouTube's state messages do not always arrive, so the player is
  // also watched twice a second: a running clock counts as playing, and a video that has not
  // started is asked to play again. It plays by itself even for reduced motion, as the team asked;
  // the round button pauses it.
  // Quality: YouTube picks it from the player's size in screen pixels, so the player starts at
  // 640 x 360 (360p) and is scaled up with CSS to cover the hero. After 10 s of playback without a
  // stall, on a device and connection that look strong enough, it grows to 1280 x 720 on phones or
  // 1920 x 1080 on wider screens and YouTube can step up to HD. YouTube still lowers the quality
  // itself if the signal drops. The cover is 18% larger than the hero to cut off YouTube's title bar.
  const yt = document.querySelector("[data-hero-yt]");
  if (yt && vbtn) {
    const id = yt.dataset.heroYt;
    let player = null, want = true, seen = true, live = false, shown = false, hd = false, started = false;
    let last = -1, idle = 0, run = 0, stall = 0;
    const sync = () => {
      vbtn.setAttribute("aria-pressed", String(!live));
      vbtn.setAttribute("aria-label", live ? "Jeda video" : "Putar video");
    };
    const show = (on) => { live = on; yt.classList.toggle("is-on", on); sync(); };
    const fit = () => {
      const f = yt.querySelector("iframe");
      if (!f) return;
      const cover = Math.max(yt.clientWidth, yt.clientHeight * 16 / 9) * 1.18;
      const px = (hd ? (innerWidth < 768 ? 1280 : 1920) : 640) / (window.devicePixelRatio || 1);
      // YouTube asks for a player at least 200 px tall.
      const w = Math.min(cover, Math.max(px, 356));
      f.style.width = w + "px";
      f.style.height = w * 9 / 16 + "px";
      f.style.transform = "translate(-50%, -50%) scale(" + cover / w + ")";
    };
    const play = () => { player.mute(); player.playVideo(); idle = 0; };
    const apply = () => {
      if (!player || !player.playVideo) return;
      if (want && seen) play(); else { player.pauseVideo(); show(false); }
    };
    // dt is the time since the last check: 0.5 for the timer, 0 for a state message.
    const watch = (dt) => {
      if (!player || !player.getCurrentTime) return;
      const t = player.getCurrentTime() || 0, s = player.getPlayerState ? player.getPlayerState() : -1;
      const d = player.getDuration ? player.getDuration() || 0 : 0;
      if (s === 0) { player.seekTo(0, true); play(); return; }
      if (!want || !seen || s === 2) { run = 0; if (live) show(false); return; }
      if (!dt) return;
      const moving = t > 0 && Math.abs(t - last) > 0.05;
      last = t;
      if (moving) {
        // Loop by seeking just before the end, so YouTube never shows its end screen.
        if (d > 5 && t > d - 0.8) player.seekTo(0, true);
        idle = 0; stall = 0; run += dt;
        if (!live && run >= (shown ? 0.5 : 2.5)) { shown = true; show(true); }
        if (!hd && run >= 10 && strong()) { hd = true; fit(); }
        return;
      }
      run = 0;
      if (s === 3) { if (live && ++stall >= 2) show(false); return; }
      if (++idle >= 6) play();
    };
    const start = () => {
      if (started) return;
      started = true;
      const box = document.createElement("div");
      yt.appendChild(box);
      window.onYouTubeIframeAPIReady = () => {
        player = new window.YT.Player(box, {
          host: "https://www.youtube-nocookie.com",
          videoId: id,
          playerVars: { autoplay: 1, mute: 1, controls: 0, disablekb: 1, fs: 0, iv_load_policy: 3,
            loop: 1, playlist: id, playsinline: 1, rel: 0, origin: location.origin },
          events: {
            onReady: (e) => {
              const f = e.target.getIframe();
              f.tabIndex = -1;
              f.title = yt.dataset.heroYtTitle || "Video profil desa";
              fit();
              apply();
              setInterval(() => watch(0.5), 500);
            },
            onStateChange: () => watch(0),
          },
        });
        const f = yt.querySelector("iframe");
        if (f) f.tabIndex = -1;
        fit();
      };
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api";
      s.async = true;
      document.head.appendChild(s);
      window.addEventListener("resize", fit);
    };
    if (document.readyState === "complete") start();
    else { window.addEventListener("load", start, { once: true }); setTimeout(start, 2500); }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        for (const e of entries) { seen = e.isIntersecting; apply(); }
      }, { threshold: 0.1 }).observe(yt);
    }
    vbtn.addEventListener("click", () => { want = !live; apply(); });
    sync();
  }

  // Game band clip: plays only while on screen and never by itself for reduced motion;
  // the round button pauses or plays it, and a pause by the visitor sticks while scrolling.
  document.querySelectorAll("[data-loop-video]").forEach((clip) => {
    const btn = clip.parentElement.querySelector("[data-loop-toggle]");
    let held = reduceMotion;
    const sync = () => {
      if (!btn) return;
      btn.setAttribute("aria-pressed", String(clip.paused));
      btn.setAttribute("aria-label", clip.paused ? "Putar cuplikan permainan" : "Jeda cuplikan permainan");
    };
    const play = () => { const p = clip.play(); if (p && p.catch) p.catch(() => {}); };
    clip.addEventListener("play", sync);
    clip.addEventListener("pause", sync);
    if (btn) btn.addEventListener("click", () => { if (clip.paused) { held = false; play(); } else { held = true; clip.pause(); } });
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) => {
        for (const e of entries) {
          if (e.isIntersecting) { if (!held) play(); } else if (!clip.paused) clip.pause();
        }
      }, { threshold: 0.35 }).observe(clip);
    } else if (!held) play();
    sync();
  });

  // Village products: on hover (or keyboard focus, or a tap on the photo) the card lifts in
  // place above a dimmed page, shows its short description and rotates its photos.
  const productRow = document.querySelector("[data-products]");
  const dim = document.querySelector("[data-product-dim]");
  if (productRow && dim) {
    dim.hidden = false;
    let open = null, rotate = null, intent = null, pointer = "mouse";

    const showSlide = (card, n) => {
      card.dataset.slide = n;
      card.querySelectorAll(".product-slide").forEach((s, i) => {
        s.classList.toggle("is-active", i === n);
        if (i === n) s.removeAttribute("aria-hidden"); else s.setAttribute("aria-hidden", "true");
      });
      card.querySelectorAll(".product-dots i").forEach((d, i) => d.classList.toggle("is-active", i === n));
    };
    const close = () => {
      clearTimeout(intent);
      clearInterval(rotate);
      if (!open) return;
      const card = open;
      open = null;
      card.classList.remove("is-open");
      card.querySelector("[data-slides]").style.bottom = "";
      dim.classList.remove("is-visible");
      setTimeout(() => { if (open !== card) showSlide(card, 0); }, 400);
    };
    const show = (card) => {
      clearTimeout(intent);
      if (open === card) return;
      close();
      open = card;
      card.classList.add("is-open");
      dim.classList.add("is-visible");
      // The photos shrink to the space above the description instead of hiding under it.
      const info = card.querySelector("[data-product-info]");
      if (info) card.querySelector("[data-slides]").style.bottom = info.offsetHeight + "px";
      const count = card.querySelectorAll(".product-slide").length;
      if (count > 1 && !reduceMotion) {
        rotate = setInterval(() => showSlide(card, (Number(card.dataset.slide || 0) + 1) % count), 1600);
      }
    };

    productRow.querySelectorAll("[data-product]").forEach((card) => {
      card.addEventListener("pointerenter", (e) => {
        if (e.pointerType !== "mouse") return;
        clearTimeout(intent);
        intent = setTimeout(() => show(card), 120);
      });
      card.addEventListener("pointerleave", (e) => {
        if (e.pointerType !== "mouse") return;
        clearTimeout(intent);
        if (open === card) close();
      });
      card.addEventListener("focusin", () => show(card));
      card.addEventListener("focusout", (e) => { if (open === card && !card.contains(e.relatedTarget)) close(); });
      card.querySelector("[data-product-media]").addEventListener("click", () => {
        if (pointer === "mouse") return;
        if (open === card) close(); else show(card);
      });
    });
    addEventListener("pointerdown", (e) => { pointer = e.pointerType; }, { capture: true, passive: true });
    dim.addEventListener("click", close);
    addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  }

  // Documentation showcase: the selected photo becomes the section backdrop.
  // Advances every 5 s; stops while the pointer or focus is inside, when the tab is
  // hidden, and never starts for reduced motion.
  const showcase = document.querySelector("[data-showcase]");
  if (showcase) {
    const bgs = showcase.querySelectorAll("[data-bg]");
    const captions = showcase.querySelectorAll("[data-caption]");
    const roster = showcase.querySelector("[data-roster]");
    const items = showcase.querySelectorAll(".roster-item");
    const dots = showcase.querySelectorAll(".dot");
    const count = bgs.length;
    let current = 0, timer = null, hovering = false;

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
      if (!reduceMotion && !hovering && !document.hidden && count > 1) timer = setInterval(() => select(current + 1), 5000);
    };

    showcase.querySelectorAll("[data-select]").forEach((btn) =>
      btn.addEventListener("click", () => { select(Number(btn.dataset.select)); start(); }));
    showcase.querySelectorAll("[data-step]").forEach((btn) =>
      btn.addEventListener("click", () => { select(current + Number(btn.dataset.step)); start(); }));
    showcase.addEventListener("mouseenter", () => { hovering = true; stop(); });
    showcase.addEventListener("mouseleave", () => { hovering = false; start(); });
    showcase.addEventListener("focusin", () => { hovering = true; stop(); });
    showcase.addEventListener("focusout", (e) => { if (!showcase.contains(e.relatedTarget)) { hovering = false; start(); } });
    document.addEventListener("visibilitychange", start);
    select(0);
    start();
  }

  // Documentation gallery: one category at a time, nine items per page, and a lightbox
  // that steps through the open category. Without JavaScript every item is listed.
  const gallery = document.querySelector("[data-gallery]");
  if (gallery) {
    const PER_PAGE = 9;
    const tabs = [...gallery.querySelectorAll("[data-tab]")];
    const panes = [...gallery.querySelectorAll("[data-pane]")];
    const itemsOf = (pane) => [...pane.querySelectorAll(".gallery-item")];
    const nameOf = (pane) => pane.querySelector(".gallery-pane-title").textContent;

    const setPage = (pane, page, scroll) => {
      const items = itemsOf(pane);
      const pages = Math.max(1, Math.ceil(items.length / PER_PAGE));
      page = Math.min(Math.max(page, 0), pages - 1);
      items.forEach((li, i) => { li.hidden = Math.floor(i / PER_PAGE) !== page; });
      pane.querySelectorAll("[data-page]").forEach((b) => {
        if (Number(b.dataset.page) === page) b.setAttribute("aria-current", "page");
        else b.removeAttribute("aria-current");
      });
      if (scroll && gallery.getBoundingClientRect().top < 0) {
        gallery.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
      }
    };

    panes.forEach((pane) => {
      const pages = Math.ceil(itemsOf(pane).length / PER_PAGE);
      if (pages > 1) {
        const nav = document.createElement("nav");
        nav.className = "gallery-pager";
        nav.setAttribute("aria-label", "Halaman " + nameOf(pane));
        const ul = document.createElement("ul");
        ul.setAttribute("role", "list");
        for (let i = 0; i < pages; i++) {
          const li = document.createElement("li");
          const b = document.createElement("button");
          b.type = "button";
          b.dataset.page = i;
          b.textContent = i + 1;
          b.setAttribute("aria-label", "Halaman " + (i + 1));
          b.addEventListener("click", () => setPage(pane, i, true));
          li.append(b);
          ul.append(li);
        }
        nav.append(ul);
        pane.append(nav);
      }
      setPage(pane, 0, false);
    });

    const select = (slug, push) => {
      const pane = panes.find((p) => p.dataset.pane === slug) || panes[0];
      panes.forEach((p) => { p.hidden = p !== pane; });
      tabs.forEach((t) => {
        if (t.dataset.tab === pane.dataset.pane) t.setAttribute("aria-current", "true");
        else t.removeAttribute("aria-current");
      });
      if (push) history.replaceState(null, "", "#" + pane.dataset.pane);
    };
    tabs.forEach((t) => t.addEventListener("click", (e) => {
      e.preventDefault();
      select(t.dataset.tab, true);
    }));

    // The address may name a category (#pelatihan) or one item (#pelatihan-12), on load
    // and when a menu link changes it while this page is open.
    const fromHash = (scroll) => {
      const target = location.hash ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
      const pane = target && target.closest("[data-pane]");
      if (!pane && scroll) return;
      select(pane ? pane.dataset.pane : "", false);
      if (pane && target.classList.contains("gallery-item")) {
        setPage(pane, Math.floor(itemsOf(pane).indexOf(target) / PER_PAGE), false);
      }
      if (scroll) gallery.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    };
    fromHash(false);
    addEventListener("hashchange", () => fromHash(true));
    gallery.dataset.ready = "";

    const lb = document.querySelector("[data-lightbox]");
    if (lb && typeof lb.showModal === "function") {
      const $ = (sel) => lb.querySelector(sel);
      const media = $("[data-lb-media]"), link = $("[data-lb-link]");
      const arrows = lb.querySelectorAll("[data-lb-step]");
      let list = [], index = 0, pane = null;

      const render = () => {
        const a = list[index];
        const source = a.querySelector(".gallery-media");
        media.replaceChildren(...[...source.childNodes].map((n) => n.cloneNode(true)));
        media.querySelectorAll("img").forEach((img) => {
          img.removeAttribute("loading");
          // The grid shows a cropped thumbnail; the lightbox shows the whole photo.
          if (a.dataset.full) {
            img.src = a.dataset.full;
            img.removeAttribute("width");
            img.removeAttribute("height");
          }
        });
        media.classList.toggle("is-video", a.dataset.kind === "video");
        media.classList.toggle("is-photo", !!a.dataset.full);
        $("[data-lb-count]").textContent = index + 1 + " / " + list.length;
        $("[data-lb-cat]").textContent = nameOf(pane);
        $("[data-lb-title]").textContent = a.dataset.title;
        $("[data-lb-date]").textContent = a.dataset.date;
        link.hidden = !a.dataset.url;
        if (a.dataset.url) link.href = a.dataset.url;
        arrows.forEach((b) => { b.hidden = list.length < 2; });
        // Keep the grid on the page of the item shown, so closing lands on it.
        setPage(pane, Math.floor(index / PER_PAGE), false);
      };
      const step = (d) => { index = (index + d + list.length) % list.length; render(); };

      gallery.addEventListener("click", (e) => {
        const a = e.target.closest("[data-open]");
        if (!a || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        pane = a.closest("[data-pane]");
        list = [...pane.querySelectorAll("[data-open]")];
        index = list.indexOf(a);
        render();
        lb.showModal();
      });
      arrows.forEach((b) => b.addEventListener("click", () => step(Number(b.dataset.lbStep))));
      $("[data-lb-close]").addEventListener("click", () => lb.close());
      lb.addEventListener("click", (e) => {
        if (e.target === lb || e.target.classList.contains("lightbox-figure")) lb.close();
      });
      lb.addEventListener("keydown", (e) => {
        if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
        if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
      });
      lb.addEventListener("close", () => {
        media.replaceChildren();
        if (list[index]) list[index].focus();
      });
    }
  }

  // Store: search, sort and category filter. Without script every product stays
  // listed in its usual order. The choice is kept in the address (?cari=&kategori=&urut=)
  // so a filtered shelf can be shared or reloaded.
  const shop = document.querySelector("[data-shop]");
  const grid = shop && shop.querySelector("[data-shop-grid]");
  if (grid) {
    const fold = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const items = [...grid.querySelectorAll(".shop-item")];
    const text = new Map(items.map((it) => [it, fold(`${it.dataset.name} ${it.dataset.search}`)]));
    const order = new Map(items.map((it, i) => [it, i]));
    const q = shop.querySelector("[data-shop-q]");
    const sort = shop.querySelector("[data-shop-sort]");
    const filter = shop.querySelector("[data-shop-filter]");
    const chips = filter ? [...filter.querySelectorAll("[data-filter]")] : [];
    const count = shop.querySelector("[data-shop-count]");
    const empty = shop.querySelector("[data-shop-empty]");
    const sortOptions = [...sort.options].map((o) => o.value);
    let cat = "";

    const setCat = (c) => {
      cat = chips.some((b) => b.dataset.filter === c) ? c : "";
      chips.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === cat)));
    };
    const price = (it) => Number(it.dataset.price) || 0;
    const compare = (a, b) => {
      const by = sort.value;
      if (by === "harga-naik" || by === "harga-turun") {
        const pa = price(a), pb = price(b);
        if (!pa !== !pb) return pa ? -1 : 1; // "Tanya harga" goes last
        if (pa !== pb) return by === "harga-naik" ? pa - pb : pb - pa;
      }
      if (by === "nama") return a.dataset.name.localeCompare(b.dataset.name, "id");
      return order.get(a) - order.get(b);
    };
    const apply = () => {
      const words = fold(q.value).split(/\s+/).filter(Boolean);
      let shown = 0;
      items.forEach((it) => {
        const ok = (cat === "" || it.dataset.category === cat) && words.every((w) => text.get(it).includes(w));
        it.hidden = !ok;
        if (ok) shown++;
      });
      items.slice().sort(compare).forEach((it) => grid.append(it));
      count.textContent = shown === items.length ? `${items.length} produk` : `${shown} dari ${items.length} produk`;
      empty.hidden = shown > 0;
      shop.querySelector(".shop-sort").classList.toggle("is-set", sort.value !== "");
      const p = new URLSearchParams();
      if (q.value.trim()) p.set("cari", q.value.trim());
      if (cat) p.set("kategori", cat);
      if (sort.value) p.set("urut", sort.value);
      const qs = p.toString();
      history.replaceState(history.state, "", (qs ? `?${qs}` : location.pathname) + location.hash);
    };

    const start = new URLSearchParams(location.search);
    q.value = start.get("cari") || "";
    sort.value = sortOptions.includes(start.get("urut")) ? start.get("urut") : "";
    setCat(start.get("kategori") || "");
    shop.querySelectorAll("[data-shop-tools]").forEach((el) => { el.hidden = false; });

    q.addEventListener("input", apply);
    sort.addEventListener("change", apply);
    if (filter) filter.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-filter]");
      if (!btn) return;
      setCat(btn.dataset.filter);
      apply();
    });
    shop.querySelector("[data-shop-reset]").addEventListener("click", () => {
      q.value = "";
      sort.value = "";
      setCat("");
      apply();
      q.focus();
    });
    apply();
  }

  // Product page: thumbnails switch the large photo.
  const pd = document.querySelector("[data-pd-gallery]");
  if (pd) {
    const slides = pd.querySelectorAll("[data-pd-slide]");
    const thumbs = pd.querySelectorAll("[data-pd-thumb]");
    thumbs.forEach((t) => t.addEventListener("click", () => {
      const n = Number(t.dataset.pdThumb);
      slides.forEach((s, i) => { s.hidden = i !== n; });
      thumbs.forEach((b, i) => b.setAttribute("aria-pressed", String(i === n)));
    }));
  }
})();
