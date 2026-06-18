/* =========================================================
   Raju Dommata — Portfolio interactivity
   Vanilla JS, no dependencies. Honors prefers-reduced-motion.
   ========================================================= */
(function () {
  "use strict";

  /* =======================================================
     CONFIG — paste your Google Apps Script Web App URL here.
     (See google-apps-script.gs + README for the 4 setup steps.)
     While this is empty, the contact form falls back to opening
     the visitor's email app so no message is ever lost.
     ======================================================= */
  const SHEET_ENDPOINT = "https://script.google.com/macros/s/AKfycbwksFZAfvRm34uYhJdhz46BxnK-dKi_yjmKXQtYt_kzNuwVouhJx1JytlOnu9euVWc/exec";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));

  /* ---------- Year ---------- */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* ---------- Theme ---------- */
  const root = document.documentElement;
  const themeToggle = $("#themeToggle");
  const saved = (() => { try { return localStorage.getItem("rd-theme"); } catch (e) { return null; } })();
  const prefersLight = window.matchMedia("(prefers-color-scheme: light)").matches;
  root.setAttribute("data-theme", saved || (prefersLight ? "light" : "dark"));

  themeToggle && themeToggle.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("rd-theme", next); } catch (e) {}
  });

  /* ---------- Nav: scrolled state, burger, scroll-spy ---------- */
  const nav = $("#nav");
  const navLinks = $("#navLinks");
  const burger = $("#navBurger");

  const onScrollNav = () => {
    if (nav) nav.classList.toggle("scrolled", window.scrollY > 24);
  };
  onScrollNav();

  burger && burger.addEventListener("click", () => {
    const open = navLinks.classList.toggle("open");
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  });
  // close mobile menu on link click
  $$(".nav__link", navLinks).forEach((a) =>
    a.addEventListener("click", () => {
      navLinks.classList.remove("open");
      burger && burger.setAttribute("aria-expanded", "false");
    })
  );

  // Scroll-spy active link
  const sections = $$("main section[id]");
  const linkFor = (id) => $('.nav__link[href="#' + id + '"]');
  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            $$(".nav__link").forEach((l) => l.classList.remove("active"));
            const link = linkFor(e.target.id);
            link && link.classList.add("active");
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    sections.forEach((s) => spy.observe(s));
  }

  /* ---------- Scroll progress bar ---------- */
  const progress = $("#scrollProgress");
  let lastPct = 0;
  const updateProgress = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    const pct = max > 0 ? (h.scrollTop / max) * 100 : 0;
    lastPct = pct; // shared with updateSpine() — no extra scroll/layout reads
    if (progress) progress.style.width = pct + "%";
  };

  /* ---------- Background scroll spine ---------- */
  const spine = $("#spine");
  const spineFill = $("#spineFill");
  const spineOrb = $("#spineOrb");
  const spineTicks = $$(".spine__tick");
  const updateSpine = (pct) => {
    if (!spineFill) return;
    const frac = pct / 100;
    spineFill.style.transform = "scaleY(" + frac.toFixed(4) + ")";
    const vh = document.documentElement.clientHeight;
    spineOrb.style.transform = "translateY(" + (frac * vh).toFixed(2) + "px)";
    spine.classList.toggle("is-active", pct > 1.5);
    for (let i = 0; i < spineTicks.length; i++) {
      const at = parseFloat(spineTicks[i].style.getPropertyValue("--at"));
      spineTicks[i].classList.toggle("is-lit", pct >= at);
    }
  };

  /* ---------- Floating pill + back to top ---------- */
  const floatPill = $("#floatPill");
  const toTop = $("#toTop");
  const heroEl = $("#hero");
  const toggleFloaters = () => {
    const past = window.scrollY > (heroEl ? heroEl.offsetHeight * 0.7 : 500);
    floatPill && floatPill.classList.toggle("show", past);
    toTop && toTop.classList.toggle("show", past);
  };
  toTop && toTop.addEventListener("click", () =>
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" })
  );

  /* ---------- Combined scroll handler (rAF throttled) ---------- */
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      onScrollNav();
      updateProgress();
      updateSpine(lastPct);
      toggleFloaters();
      updateTimeline();
      ticking = false;
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });

  /* ---------- Hero load reveal ---------- */
  window.addEventListener("load", () => {
    heroEl && heroEl.classList.add("ready");
  });
  // fallback in case load already fired
  if (document.readyState === "complete") heroEl && heroEl.classList.add("ready");

  // Position the spine correctly on first paint (refresh mid-page / deep links)
  updateProgress();
  updateSpine(lastPct);

  /* ---------- Scroll reveal + underline + stats trigger ---------- */
  const reveals = $$("[data-reveal]");
  const underlines = $$(".underline");

  if ("IntersectionObserver" in window) {
    const revObs = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            obs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    reveals.forEach((el) => revObs.observe(el));

    const ulObs = new IntersectionObserver(
      (entries, obs) => entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); obs.unobserve(e.target); } }),
      { threshold: 0.6 }
    );
    underlines.forEach((el) => ulObs.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("in"));
    underlines.forEach((el) => el.classList.add("in"));
  }

  /* ---------- Count-up stats ---------- */
  const stats = $$(".stat__num");
  const easeOutExpo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

  const runCount = (el) => {
    const target = parseFloat(el.dataset.target) || 0;
    const suffix = el.dataset.suffix || "";
    if (reduceMotion) { el.textContent = target + suffix; el.classList.add("done"); return; }
    const duration = 1500;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min((now - start) / duration, 1);
      el.textContent = Math.round(easeOutExpo(p) * target) + suffix;
      if (p < 1) requestAnimationFrame(step);
      else el.classList.add("done");
    };
    requestAnimationFrame(step);
  };

  if ("IntersectionObserver" in window && stats.length) {
    const statObs = new IntersectionObserver(
      (entries, obs) => entries.forEach((e) => { if (e.isIntersecting) { runCount(e.target); obs.unobserve(e.target); } }),
      { threshold: 0.5 }
    );
    stats.forEach((s) => statObs.observe(s));
  } else {
    stats.forEach((s) => { s.textContent = (s.dataset.target || "0") + (s.dataset.suffix || ""); });
  }

  /* ---------- Scroll-linked timeline fill ---------- */
  const timeline = $("#timeline");
  const timelineFill = $("#timelineFill");
  function updateTimeline() {
    if (!timeline || !timelineFill) return;
    const rect = timeline.getBoundingClientRect();
    const vh = window.innerHeight;
    const total = rect.height + vh * 0.5;
    const seen = Math.min(Math.max(vh * 0.8 - rect.top, 0), total);
    const pct = total > 0 ? Math.min((seen / total) * 100, 100) : 0;
    timelineFill.style.height = pct + "%";
  }

  /* ---------- Magnetic buttons ---------- */
  if (!reduceMotion && window.matchMedia("(pointer: fine)").matches) {
    $$(".magnetic").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const r = btn.getBoundingClientRect();
        const mx = e.clientX - r.left - r.width / 2;
        const my = e.clientY - r.top - r.height / 2;
        btn.style.transform = "translate(" + mx * 0.18 + "px," + my * 0.28 + "px)";
      });
      btn.addEventListener("mouseleave", () => { btn.style.transform = ""; });
    });
  }

  /* ---------- Skills filter (FLIP) ---------- */
  const filterBtns = $$(".filter__btn");
  const skillsWrap = $("#skills");
  const skillEls = $$(".skill", skillsWrap);

  const applyFilter = (cat) => {
    // FLIP: record first positions
    const first = new Map();
    skillEls.forEach((el) => first.set(el, el.getBoundingClientRect()));

    skillEls.forEach((el) => {
      const match = cat === "all" || el.dataset.category === cat;
      el.classList.toggle("dim", !match);
    });

    if (reduceMotion) return;
    // FLIP: invert + play (skills don't change layout here, but dim transition is enough;
    // animate subtle pop on matching items)
    requestAnimationFrame(() => {
      skillEls.forEach((el) => {
        const last = el.getBoundingClientRect();
        const f = first.get(el);
        const dx = f.left - last.left;
        const dy = f.top - last.top;
        if (dx || dy) {
          el.style.transition = "none";
          el.style.transform = "translate(" + dx + "px," + dy + "px)";
          requestAnimationFrame(() => {
            el.style.transition = "";
            el.style.transform = "";
          });
        }
      });
    });
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => { b.classList.remove("is-active"); b.setAttribute("aria-selected", "false"); });
      btn.classList.add("is-active");
      btn.setAttribute("aria-selected", "true");
      applyFilter(btn.dataset.filter);
    });
  });

  /* ---------- Contact form: send to Google Sheet (mailto fallback) ---------- */
  const form = $("#contactForm");
  const success = $("#formSuccess");

  const setError = (id, msg) => {
    const field = $("#" + id).closest(".field");
    const err = $('[data-error-for="' + id + '"]');
    field.classList.toggle("invalid", !!msg);
    if (err) err.textContent = msg || "";
  };
  const showStatus = (msg, isError) => {
    if (!success) return;
    success.hidden = false;
    success.textContent = msg;
    success.style.color = isError ? "#e06a5a" : "";
  };
  const openMailto = (name, email, phone, message) => {
    const subject = encodeURIComponent("Portfolio enquiry from " + name);
    const body = encodeURIComponent(message + "\n\n— " + name + "\n" + email + "\n" + phone);
    window.location.href = "mailto:dommataraju532@gmail.com?subject=" + subject + "&body=" + body;
  };

  form && form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const nameEl = $("#cf-name"), emailEl = $("#cf-email"), phoneEl = $("#cf-phone"), msgEl = $("#cf-message");
    const hp = form.querySelector('input[name="company"]');
    const submitBtn = form.querySelector('button[type="submit"]');
    let ok = true;

    if (!nameEl.value.trim()) { setError("cf-name", "Please enter your name."); ok = false; } else setError("cf-name", "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value.trim())) { setError("cf-email", "Please enter a valid email."); ok = false; } else setError("cf-email", "");
    var phoneDigits = phoneEl.value.replace(/\D/g, "");
    if (phoneDigits.length < 7 || phoneDigits.length > 15) { setError("cf-phone", "Please enter a valid mobile number."); ok = false; } else setError("cf-phone", "");
    if (msgEl.value.trim().length < 10) { setError("cf-message", "Please write at least 10 characters."); ok = false; } else setError("cf-message", "");
    if (!ok) return;

    // Honeypot: silently accept (and drop) obvious bot submissions
    if (hp && hp.value) { showStatus("Thanks — your message has been sent."); form.reset(); return; }

    const name = nameEl.value.trim(), email = emailEl.value.trim(), phone = phoneEl.value.trim(), message = msgEl.value.trim();

    // No endpoint configured yet → open email client so nothing is lost
    if (!SHEET_ENDPOINT) {
      openMailto(name, email, phone, message);
      showStatus("Opening your email app so your message reaches Raju…");
      form.reset();
      return;
    }

    const original = submitBtn ? submitBtn.textContent : "";
    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "Sending…"; }
    try {
      // x-www-form-urlencoded + no-cors = a "simple request": no CORS preflight,
      // which Google Apps Script handles reliably. Response is opaque; resolution = delivered.
      const data = new URLSearchParams({ name: name, email: email, phone: phone, message: message });
      await fetch(SHEET_ENDPOINT, { method: "POST", mode: "no-cors", body: data });
      showStatus("Thanks, " + name.split(" ")[0] + " — your message has been recorded. Raju will be in touch soon.");
      form.reset();
    } catch (err) {
      // True network failure → don't lose the message, fall back to email
      openMailto(name, email, phone, message);
      showStatus("Couldn't reach the server — opening your email app instead.", true);
    } finally {
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = original; }
    }
  });

  /* ---------- Ticker: duplicate items for a seamless -50% loop ---------- */
  const tickerTrack = $(".ticker__track");
  if (tickerTrack && !reduceMotion) {
    tickerTrack.innerHTML += tickerTrack.innerHTML;
  }

  /* ---------- Download résumé (print to PDF) ---------- */
  $$("[data-download-resume]").forEach((btn) => {
    btn.addEventListener("click", () => window.print());
  });

  /* ---------- Gallery: graceful fallback + lightbox ---------- */
  const figs = $$(".g-fig");
  const gallerySection = $("#gallery");
  const checkGalleryEmpty = () => {
    if (gallerySection && figs.length && figs.every((f) => f.style.display === "none")) {
      gallerySection.style.display = "none";
    }
  };
  const lightbox = $("#lightbox");
  const lightboxImg = $("#lightboxImg");
  const lightboxCap = $("#lightboxCap");
  const lightboxClose = $("#lightboxClose");
  let lastFocused = null;

  const openLightbox = (fig) => {
    if (!lightbox) return;
    const img = fig.querySelector("img");
    const title = fig.querySelector(".g-cap__title");
    lastFocused = document.activeElement;
    lightboxImg.src = fig.getAttribute("data-full") || (img ? img.src : "");
    lightboxImg.alt = img ? img.alt : "";
    lightboxCap.textContent = title ? title.textContent : "";
    lightbox.classList.add("open");
    document.body.style.overflow = "hidden";
    lightboxClose && lightboxClose.focus();
  };
  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    document.body.style.overflow = "";
    lightboxImg.src = "";
    lastFocused && lastFocused.focus && lastFocused.focus();
  };

  figs.forEach((fig) => {
    const img = fig.querySelector("img");
    // Hide a figure whose image is missing/broken; hide the whole section if none load
    img && img.addEventListener("error", () => { fig.style.display = "none"; checkGalleryEmpty(); });
    fig.addEventListener("click", () => openLightbox(fig));
    fig.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightbox(fig); }
    });
  });
  lightboxClose && lightboxClose.addEventListener("click", closeLightbox);
  lightbox && lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener("keydown", (e) => {
    if (!lightbox || !lightbox.classList.contains("open")) return;
    if (e.key === "Escape") { closeLightbox(); return; }
    // Focus trap: the close button is the only focusable control, so keep focus on it
    if (e.key === "Tab") { e.preventDefault(); lightboxClose && lightboxClose.focus(); }
  });

})();
