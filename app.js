(() => {
  const WA = "6281999885826";
  let lang = "en";
  let activeSpot = "baby-padang";

  // Scroll progress fallback when CSS scroll-driven animations aren't supported
  const bar = document.getElementById("scrollProgress");
  if (bar && !CSS.supports("animation-timeline", "scroll(root)")) {
    const sync = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0})`;
    };
    window.addEventListener("scroll", sync, { passive: true });
    sync();
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const masks = document.querySelectorAll(".line-mask");
  const hasGSAP = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  const hasLenis = typeof window.Lenis !== "undefined";
  const splits = [];
  let lenis = null;

  if (!reducedMotion && hasLenis) {
    lenis = new window.Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true
    });
    if (hasGSAP) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      lenis.on("scroll", window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => lenis.raf(time * 1000));
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener("click", (e) => {
        const id = a.getAttribute("href");
        const target = id && id.length > 1 ? document.querySelector(id) : null;
        if (target) { e.preventDefault(); lenis.scrollTo(target, { offset: -74 }); }
      });
    });
  }

  // Bespoke Bukit surf-journal GSAP choreography
  if (!reducedMotion && hasGSAP) {
    const plugins = [window.ScrollTrigger];
    if (window.SplitText) plugins.push(window.SplitText);
    window.gsap.registerPlugin(...plugins);
    masks.forEach((m) => m.classList.add("is-visible"));

    const tl = window.gsap.timeline({ defaults: { ease: "power3.out" } });
    tl.from(".coord-bar", { y: 12, opacity: 0, duration: 0.45, clearProps: "transform,opacity" }, 0.05);

    const h1Span = document.querySelector(".hero h1 > span");
    if (h1Span && window.SplitText) {
      const sp = window.SplitText.create(h1Span, { type: "words", mask: "words" });
      splits.push(sp);
      tl.from(sp.words, { yPercent: 110, duration: 0.75, stagger: 0.038, ease: "power4.out", clearProps: "transform" }, 0.14);
    } else if (h1Span) {
      tl.from(h1Span, { yPercent: 105, duration: 0.75, clearProps: "transform" }, 0.14);
    }

    tl.from(".hero-lead", { y: 16, opacity: 0, duration: 0.5, clearProps: "transform,opacity" }, 0.38)
      .from(".hero-actions > *", { y: 14, opacity: 0, duration: 0.45, stagger: 0.08, clearProps: "transform,opacity" }, 0.46)
      .from(".ledger-cell", { y: 14, opacity: 0, duration: 0.45, stagger: 0.06, clearProps: "transform,opacity" }, 0.52)
      .from(".plate-frame", { y: 24, opacity: 0, duration: 0.85, clearProps: "transform,opacity" }, 0.2);

    document.querySelectorAll("section:not(.hero) .line-mask > span").forEach((span) => {
      window.gsap.from(span, {
        yPercent: 105, duration: 0.72, ease: "power3.out", clearProps: "transform",
        scrollTrigger: { trigger: span.closest(".line-mask"), start: "top 88%", once: true }
      });
    });

    window.gsap.from(".spot-tab", {
      y: 18, opacity: 0, duration: 0.5, stagger: 0.08, ease: "power2.out", clearProps: "transform,opacity",
      scrollTrigger: { trigger: ".spot-tabs", start: "top 88%", once: true }
    });

    window.gsap.from(".j-card", {
      y: 26, opacity: 0, duration: 0.7, stagger: 0.12, ease: "power2.out", clearProps: "transform,opacity",
      scrollTrigger: { trigger: ".journal-photos", start: "top 85%", once: true }
    });
  } else if ("IntersectionObserver" in window && !reducedMotion) {
    document.documentElement.classList.add("js-ready");
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
      });
    }, { threshold: 0.05 });
    masks.forEach((m) => io.observe(m));
    setTimeout(() => masks.forEach((m) => m.classList.add("is-visible")), 1300);
  } else {
    masks.forEach((m) => m.classList.add("is-visible"));
  }

  // Mobile nav
  const burger = document.getElementById("burger");
  const mobileNav = document.getElementById("mobileNav");
  burger?.addEventListener("click", () => {
    const open = mobileNav.classList.toggle("open");
    burger.setAttribute("aria-expanded", String(open));
    mobileNav.setAttribute("aria-hidden", String(!open));
  });
  mobileNav?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => {
    mobileNav.classList.remove("open");
    burger?.setAttribute("aria-expanded", "false");
    mobileNav.setAttribute("aria-hidden", "true");
  }));

  // Interactive Bukit Spot & Level Selector
  const dict = window.SITE_I18N || {};
  const spotTabs = document.querySelectorAll(".spot-tab");
  const spotStage = document.getElementById("spotStage");
  const spotImg = document.getElementById("spotImg");
  const spotBadge = document.getElementById("spotBadge");
  const spotKicker = document.getElementById("spotKicker");
  const spotTitle = document.getElementById("spotTitle");
  const spotDesc = document.getElementById("spotDesc");
  const spotTide = document.getElementById("spotTide");
  const spotSwell = document.getElementById("spotSwell");
  const spotGear = document.getElementById("spotGear");
  const spotBullets = document.getElementById("spotBullets");
  const spotBookBtn = document.getElementById("spotBookBtn");
  const bSpot = document.getElementById("bSpot");

  const renderSpot = (key, animate = false) => {
    const pack = dict[lang]?.spots?.[key] || dict.en?.spots?.[key];
    if (!pack) return;
    activeSpot = key;

    spotTabs.forEach((btn) => {
      const on = btn.dataset.spot === key;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-selected", String(on));
    });

    if (spotImg) { spotImg.src = pack.img; spotImg.alt = pack.alt; }
    if (spotBadge) spotBadge.textContent = pack.badge;
    if (spotKicker) spotKicker.textContent = pack.kicker;
    if (spotTitle) spotTitle.textContent = pack.title;
    if (spotDesc) spotDesc.textContent = pack.desc;
    if (spotTide) spotTide.textContent = pack.tide;
    if (spotSwell) spotSwell.textContent = pack.swell;
    if (spotGear) spotGear.textContent = pack.gear;
    if (spotBullets) {
      spotBullets.innerHTML = "";
      pack.bullets.forEach((text) => {
        const li = document.createElement("li");
        li.textContent = text;
        spotBullets.appendChild(li);
      });
    }
    if (spotBookBtn) spotBookBtn.dataset.selectVal = pack.selectVal;

    if (animate && !reducedMotion && hasGSAP && spotStage) {
      window.gsap.fromTo(spotStage, { opacity: 0.72, y: 10 }, { opacity: 1, y: 0, duration: 0.36, ease: "power2.out", clearProps: "transform,opacity" });
    }
  };

  spotTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.dataset.spot && btn.dataset.spot !== activeSpot) {
        renderSpot(btn.dataset.spot, true);
      }
    });
  });

  spotBookBtn?.addEventListener("click", () => {
    const val = spotBookBtn.dataset.selectVal;
    if (bSpot && val) bSpot.value = val;
    const bookEl = document.getElementById("book");
    if (lenis && bookEl) lenis.scrollTo(bookEl, { offset: -74 });
    else bookEl?.scrollIntoView({ behavior: "smooth" });
  });

  // Default booking date (+2 days)
  const bDate = document.getElementById("bDate");
  if (bDate) {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    bDate.min = new Date().toISOString().split("T")[0];
    bDate.value = d.toISOString().split("T")[0];
  }

  // WhatsApp Tide-Window Form
  document.getElementById("tideForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const spot = bSpot?.value || "Baby Padang — Beginner Lesson";
    const win = document.getElementById("bWindow")?.value || "Coach Picks Best Tide";
    const dt = bDate?.value || "";
    const surfers = document.getElementById("bSurfers")?.value || "2";
    const name = document.getElementById("bName")?.value.trim();
    const photo = document.getElementById("bPhoto")?.checked;
    const pickup = document.getElementById("bPickup")?.checked;
    const t = dict[lang] || dict.en || {};
    const lines = t._wa ? t._wa(name, spot, win, dt, surfers, photo, pickup) : [
      "Hi Uluwatu Surf School Bali,",
      name ? `My name is ${name}. I'd like to check tide windows for a surf session:` : "I'd like to check tide windows for a surf session:",
      `Spot & Level: ${spot}`, `Tide window: ${win}`,
      dt ? `Preferred date: ${dt}` : null, `Surfers: ${surfers}`,
      photo ? "Interested in adding surf photo / video analysis." : null,
      pickup ? "Also asking about pickup in Pecatu / Uluwatu / Bingin." : null,
      "What time is cleanest and what is the rate? Thanks!"
    ];
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(lines.filter(Boolean).join("\n"))}`, "_blank", "noopener");
  });

  // 10-Language Switcher with SplitText revert + Arabic RTL + localStorage
  const langSelect = document.getElementById("langSelect");
  const langCode = document.getElementById("langCode");
  const applyLang = (next, persist = true) => {
    if (!next || !dict[next]) return;
    splits.forEach((s) => { try { s.revert(); } catch {} });
    lang = next;
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    if (langSelect && langSelect.value !== lang) langSelect.value = lang;
    if (langCode) langCode.textContent = lang.toUpperCase();
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.dataset.i18n;
      if (typeof dict[lang][k] === "string") el.textContent = dict[lang][k];
    });
    renderSpot(activeSpot, false);
    if (persist) { try { localStorage.setItem("bws_lang", lang); } catch {} }
  };

  langSelect?.addEventListener("change", () => applyLang(langSelect.value, true));
  try {
    const saved = localStorage.getItem("bws_lang");
    if (saved && dict[saved] && saved !== "en") applyLang(saved, false);
    else renderSpot(activeSpot, false);
  } catch {
    renderSpot(activeSpot, false);
  }
})();
