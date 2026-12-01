/**
 * Renders the whole page from window.SITE (data.js) and wires up the
 * interactions: navigation, scroll-driven effects (sideways projects, text
 * written as you scroll, drifting titles), cursor effects (ring, card tilt, magnetic
 * buttons, chrome sheen), scrambled titles, reveal on scroll, the clock,
 * the copy button and the gallery lightbox.
 *
 * You should not need to edit this file to change content.
 */
(() => {
  "use strict";

  const S = window.SITE;
  if (!S) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const fullName = [S.firstName, S.lastName].filter(Boolean).join(" ");
  const initials = [S.firstName, S.lastName].filter(Boolean).map((w) => w[0]).join("").toUpperCase();
  const STAR = "✦";

  /* ---------------------------------------------------------------- helpers */

  // h("a", { class: "x", href: "#" }, "text", childNode, [more])
  const h = (tag, attrs, ...kids) => {
    const el = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs || {})) {
      if (value == null || value === false) continue;
      if (key === "class") el.className = value;
      else el.setAttribute(key, value === true ? "" : value);
    }
    const add = (kid) => {
      if (kid == null || kid === false || kid === "") return;
      if (Array.isArray(kid)) kid.forEach(add);
      else el.append(kid.nodeType ? kid : String(kid));
    };
    kids.forEach(add);
    return el;
  };

  const has = (list) => Array.isArray(list) && list.length > 0;
  const pad = (n) => String(n).padStart(2, "0");
  const prettyUrl = (url) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
  const ext = (url, ...kids) => h("a", { href: url, rel: "noopener noreferrer" }, kids);
  const list = (cls, items) => h("ul", { class: cls }, items.map((item, i) => h("li", { style: `--i:${i}` }, item)));

  // Text that is "written" as you scroll: every character is its own span,
  // lit up one by one by the scroll engine. Screen readers get the plain text.
  const written = (tag, cls, text) =>
    h(tag, { class: cls },
      h("span", { class: "visually-hidden" }, text),
      h("span", { "aria-hidden": "true" }, text.split(/(\s+)/).map((token) =>
        /^\s+$/.test(token) ? " " : h("span", { class: "w" }, [...token].map((c) => h("span", { class: "c" }, c))))));
  const star = () => h("span", { class: "star", "aria-hidden": "true" }, STAR);

  const allLinks = [
    ...(S.links || []).map((l) => ({ name: l.name, url: l.url, label: l.label || prettyUrl(l.url) })),
    ...(S.email ? [{ name: "email", url: `mailto:${S.email}`, label: S.email, copy: S.email }] : []),
  ];

  /* ------------------------------------------------------------------- hero */

  const hero = () =>
    h("section", { class: "hero", id: "top", "aria-labelledby": "hero-name", "data-window": "top" },
      h("div", { class: "container hero__inner" },
        h("p", { class: "eyebrow hero__rise" },
          h("span", { class: "pulse", "aria-hidden": "true" }),
          S.status || "Portfolio", h("span", { class: "eyebrow__sep", "aria-hidden": "true" }, "//"),
          String(new Date().getFullYear())),
        h("h1", { class: "hero__name hero__rise", id: "hero-name" },
          h("span", { class: "chrome" }, S.firstName), " ",
          h("span", { class: "chrome hero__last" }, S.lastName)),
        has(S.headline) && h("p", { class: "hero__headline hero__rise" },
          S.headline.map((part, i) => [i > 0 && star(), h("span", null, part)])),
        S.intro && h("p", { class: "hero__intro hero__rise" }, S.intro),
        has(allLinks) && h("ul", { class: "hero__links hero__rise" }, allLinks.map((l) =>
          h("li", null, h("a", { class: "btn", href: l.url, rel: "me noopener noreferrer", "data-magnet": true },
            h("span", null, l.name), h("span", { class: "btn__arrow", "aria-hidden": "true" }, "↗")))))),
      h("p", { class: "hero__scroll", "aria-hidden": "true" }, "Scroll", h("span", { class: "hero__scroll-line" })));

  // A slow band of words between the hero and the first section.
  const marquee = () => {
    const words = [...(S.headline || []), ...(S.skills || []).flatMap((row) => row.items)].slice(0, 14);
    if (!words.length) return null;
    const run = () => h("span", { class: "marquee__run" }, words.map((w) => [h("span", null, w), star()]));
    return h("div", { class: "marquee", "aria-hidden": "true" }, h("div", { class: "marquee__track" }, run(), run()));
  };

  /* --------------------------------------------------------------- sections */

  const sectionShell = (tag, id, index, title, body, mod, intro) =>
    h(tag, {
      class: tag === "section" ? `section section--${mod}` : null,
      id: tag === "section" ? id : null,
      "aria-labelledby": `${id}-title`,
      "data-window": id,
    },
      h("span", { class: "section__ghost", "aria-hidden": "true", "data-drift": index % 2 ? 1 : -1 }, title),
      h("div", { class: "container section__grid" },
        h("header", { class: "section__head" },
          h("p", { class: "section__index", "aria-hidden": "true", "data-reveal": true },
            h("span", { class: "chrome" }, pad(index)), h("span", { class: "section__rule" }), star()),
          h("h2", { class: "section__title", id: `${id}-title`, "data-scramble": true }, title),
          intro && h("p", { class: "section__intro" }, intro)),
        h("div", { class: "section__body" }, body)));

  const period = (item) =>
    h("p", { class: "entry__period" },
      [item.start, item.end].filter(Boolean).join(" – "),
      item.current && h("span", { class: "state" }, h("span", { class: "pulse", "aria-hidden": "true" }), "current"));

  const about = () =>
    h("div", { class: "prose", "data-write": true }, S.about.map((p) => written("p", null, p)));

  const education = () => S.education.map((e) =>
    h("article", { class: "entry", "data-reveal": true },
      period(e),
      h("h3", { class: "entry__title" }, e.title),
      e.org && h("p", { class: "entry__org" }, e.org),
      has(e.list) && h("div", { class: "entry__extra" },
        e.listLabel && h("h4", { class: "entry__label" }, e.listLabel),
        list("chips", e.list))));

  const experience = () =>
    h("ol", { class: "timeline" }, S.experience.map((e) =>
      h("li", { class: `timeline__item${e.current ? " timeline__item--current" : ""}`, "data-reveal": true },
        period(e),
        h("h3", { class: "entry__title" }, e.title),
        e.org && h("p", { class: "entry__org" }, e.org),
        has(e.bullets) && list("bullets", e.bullets))));

  const projectMeta = (p) => [
    (has(p.team) || has(p.stack)) && h("dl", { class: "project__meta" },
      has(p.team) && h("div", null, h("dt", null, "Team"),
        h("dd", null, p.team.map((m, i) => [i > 0 && ", ", m.url ? ext(m.url, m.name) : m.name]))),
      has(p.stack) && h("div", null, h("dt", null, "Stack"), h("dd", null, list("chips", p.stack)))),
    p.repo && h("p", { class: "project__repo" },
      ext(p.repo, h("span", { class: "visually-hidden" }, "Source code: "), prettyUrl(p.repo), " ↗")),
  ];

  // The outer element fades in on scroll; the inner card tilts under the cursor.
  const projectCard = (p, n, tag = "div") =>
    h(tag, { class: `project-wrap${p.featured ? " project-wrap--featured" : ""}`, "data-reveal": true },
      h("article", { class: `project panel${p.featured ? " project--featured" : ""}`, "data-tilt": true },
        h("p", { class: "project__num", "aria-hidden": "true" }, `P.${pad(n)}`),
        p.award && h("p", { class: "award" }, star(), p.award),
        h("h3", { class: `project__name${p.featured ? " chrome" : ""}` }, p.name),
        p.context && h("p", { class: "project__context" }, p.context),
        p.summary && h("p", { class: "project__summary" }, p.summary),
        has(p.highlights) && h("dl", { class: "project__highlights" },
          p.highlights.map((x) => h("div", null, h("dt", null, x.title), h("dd", null, x.text)))),
        h("div", { class: "project__foot" }, projectMeta(p))));

  const projects = () => {
    const featured = S.projects.filter((p) => p.featured);
    const rest = S.projects.filter((p) => !p.featured);
    return h("div", { class: "projects" },
      featured.map((p, i) => projectCard(p, i + 1)),
      has(rest) && h("ul", { class: "project-grid" },
        rest.map((p, i) => projectCard(p, featured.length + i + 1, "li"))));
  };

  // Shown under the cards while the section scrolls sideways.
  const projectsMeta = () =>
    h("p", { class: "projects__meta", "aria-hidden": "true" },
      h("span", { "data-projects-count": true }, `01 / ${pad(S.projects.length)}`),
      h("span", { class: "projects__bar" }, h("span", { "data-projects-fill": true })),
      h("span", null, "Keep scrolling →"));

  const gallery = () => [
    h("ul", { class: "gallery", "data-gallery": true }, S.photos.map((photo, i) =>
      h("li", { class: "photo", "data-reveal": true },
        h("figure", null,
          h("a", { class: "photo__link", href: photo.src, "data-photo": i },
            h("span", { class: "visually-hidden" }, "Open photo: "),
            h("img", { src: photo.thumb || photo.src, alt: photo.alt || "", loading: "lazy", decoding: "async" })),
          photo.caption && h("figcaption", null, photo.caption))))),
    h("p", { class: "gallery__rights" }, `© ${fullName}. All rights reserved.`),
  ];

  const skills = () =>
    h("dl", { class: "skills", "data-reveal": true }, S.skills.map((row) =>
      h("div", { class: "skills__row" }, h("dt", null, row.label), h("dd", null, list("chips", row.items)))));

  const certifications = () => S.certifications.map((c) =>
    h("article", { class: "entry", "data-reveal": true },
      c.status && h("p", { class: "entry__period" }, c.status),
      h("h3", { class: "entry__title" }, c.title),
      c.org && h("p", { class: "entry__org" }, c.org)));

  const contact = () => [
    h("div", { class: "contact__card panel", "data-reveal": true, "data-glare": true },
      S.contactNote && h("div", { "data-write": true }, written("p", "contact__note", S.contactNote)),
      h("dl", { class: "contact__list" }, allLinks.map((l) =>
        h("div", { class: "contact__row" },
          h("dt", null, l.name),
          h("dd", null,
            h("a", { href: l.url, rel: "me noopener noreferrer" }, l.label),
            l.copy && navigator.clipboard &&
              h("button", { class: "copy", type: "button", "data-copy": l.copy }, "copy")))))),
    h("p", { class: "contact__colophon" },
      `© ${new Date().getFullYear()} ${fullName}. Built with plain HTML, CSS and JavaScript. No trackers, no cookies.`),
    h("p", { class: "visually-hidden", role: "status", "data-copy-status": true }),
  ];

  // id, nav label, title, builder, layout, intro, "is there anything to show?"
  const SECTIONS = [
    ["about", "About", "About", about, "split", null, has(S.about)],
    ["education", "Education", "Education", education, "split", null, has(S.education)],
    ["experience", "Experience", "Experience", experience, "split", null, has(S.experience)],
    ["projects", "Projects", "Projects", () => [projects(), projectsMeta()], "wide", null, has(S.projects)],
    ["gallery", S.galleryTitle || "Gallery", S.galleryTitle || "Gallery", gallery, "wide", S.galleryIntro, has(S.photos)],
    ["skills", "Skills", "Skills", skills, "split", null, has(S.skills)],
    ["certifications", "Certs", "Certifications", certifications, "split", null, has(S.certifications)],
  ].filter((s) => s[6]);

  /* ----------------------------------------------------------------- render */

  const html = document.documentElement;
  html.classList.add("js");
  if (fullName.trim()) {
    document.title = `${fullName}${has(S.headline) ? ` — ${S.headline.join(" | ")}` : ""}`;
  }
  if (S.description) {
    document.querySelector('meta[name="description"]')?.setAttribute("content", S.description);
  }

  const main = document.getElementById("main");
  main.append(...[hero(), marquee(), ...SECTIONS.map(([id, , title, build, mod, intro], i) =>
    sectionShell("section", id, i + 1, title, build(), mod, intro))].filter(Boolean));

  const footer = document.querySelector("[data-contact]");
  footer.setAttribute("data-window", "contact");
  footer.setAttribute("aria-labelledby", "contact-title");
  footer.append(...sectionShell("div", "contact", SECTIONS.length + 1, "Contact", contact(), "split").children);

  // The sections did not exist when the browser first looked for the #hash.
  if (location.hash.length > 1) {
    document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ behavior: "instant" });
  }

  /* -------------------------------------------------------------- navigation */

  const windows = [["top", "Home"], ...SECTIONS.map((s) => [s[0], s[1]]), ["contact", "Contact"]];
  const nav = document.querySelector("[data-nav]");
  const pill = h("span", { class: "nav__pill", "aria-hidden": "true" });
  const menu = h("ol", { class: "nav__list", id: "nav-list" }, pill, windows.map(([id, label]) =>
    h("li", null, h("a", { href: `#${id}`, "data-window-link": id }, label))));
  const toggle = h("button", {
    class: "nav__toggle", type: "button", "aria-expanded": "false", "aria-controls": "nav-list",
  }, "Menu");

  nav.append(
    h("a", { class: "nav__mark", href: "#top", "aria-label": `${fullName}, back to top`, "data-magnet": true },
      h("span", { class: "chrome" }, initials || STAR)),
    h("nav", { class: "nav__menu", "aria-label": "Sections" }, menu),
    toggle);

  const setOpen = (open) => {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = open ? "Close" : "Menu";
  };
  toggle.addEventListener("click", () => setOpen(!nav.classList.contains("is-open")));
  menu.addEventListener("click", (e) => { if (e.target.closest("a")) setOpen(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setOpen(false); });

  // Corner readouts.
  const hud = document.querySelector("[data-hud]");
  const coords = h("span", { class: "hud__coords" }, "X 0000  Y 0000");
  const where = h("span", null, "");
  const clock = h("span", null, S.clock?.city || "");
  hud.append(h("p", { class: "hud__left" }, star(), coords), h("p", { class: "hud__right" }, where, star(), clock));

  // Highlight the link whose section crosses the middle of the screen, and
  // slide the liquid pill under it.
  const links = [...menu.querySelectorAll("[data-window-link]")];
  const movePill = () => {
    const active = menu.querySelector("[aria-current]");
    if (!active) return;
    pill.style.width = `${active.offsetWidth}px`;
    pill.style.transform = `translateX(${active.offsetLeft}px)`;
  };
  const setActive = (id) => {
    if (html.dataset.window === id) return;
    html.dataset.window = id;
    const index = windows.findIndex((w) => w[0] === id);
    for (const link of links) {
      if (link.dataset.windowLink === id) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
    where.textContent = `${pad(index)} / ${pad(windows.length - 1)}  ${windows[index]?.[1] ?? ""}`;
    movePill();
    document.dispatchEvent(new CustomEvent("window:change", { detail: { id, index } }));
  };
  setActive("top");
  const spy = new IntersectionObserver((entries) => {
    for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.dataset.window);
  }, { rootMargin: "-45% 0px -54% 0px" });
  document.querySelectorAll("[data-window]").forEach((el) => spy.observe(el));
  window.addEventListener("resize", movePill);
  document.fonts?.ready.then(movePill);

  /* ------------------------------------------------------------------ clock */

  if (S.clock?.tz) {
    try {
      const fmt = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: S.clock.tz });
      const tick = () => { clock.textContent = `${fmt.format(new Date())} ${S.clock.city || ""}`.trim(); };
      tick();
      setInterval(tick, 15000);
    } catch { /* unknown time zone: keep the city name */ }
  }

  /* ---------------------------------------------------------- scroll effects */

  const progress = document.querySelector("[data-progress]");
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const max = html.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    nav.classList.toggle("is-stuck", window.scrollY > 24);
  };
  window.addEventListener("scroll", () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  // Section titles resolve out of noise the first time they appear.
  const GLYPHS = "01<>/\\[]{}=+*#%&";
  const scramble = (el) => {
    const text = el.textContent;
    const started = performance.now();
    const duration = 500 + text.length * 35;
    const frame = (now) => {
      const done = Math.min(1, (now - started) / duration);
      const settled = Math.floor(done * text.length);
      el.textContent = text.slice(0, settled) + [...text.slice(settled)]
        .map((c) => (c === " " ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join("");
      if (done < 1) requestAnimationFrame(frame);
      else el.textContent = text;
    };
    requestAnimationFrame(frame);
  };

  const reveals = document.querySelectorAll("[data-reveal], [data-scramble]");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("is-in"));
  } else {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-in");
        if (entry.target.hasAttribute("data-scramble")) scramble(entry.target);
        io.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px -8% 0px" });
    reveals.forEach((el) => io.observe(el));
  }

  /* ----------------------------------------------------------- scroll engine */

  // Everything below is tied to the scroll position rather than to time:
  // scroll back up and it plays in reverse. One loop reads the positions and
  // every effect eases towards its target, which is what makes it feel fluid.
  const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
  const writers = [...document.querySelectorAll("[data-write]")].map((el) => ({
    el, chars: [...el.querySelectorAll(".c")], p: 0, shown: 0,
  }));

  if (reduceMotion) {
    writers.forEach((w) => w.chars.forEach((c) => c.classList.add("is-lit")));
  } else {
    html.classList.add("fx");
    const ease = (obj, target, k = 0.14) => { obj.p += (target - obj.p) * k; return obj.p; };

    // -- Projects: pinned in place while the cards travel sideways.
    const pinned = document.getElementById("projects");
    const track = pinned?.querySelector(".projects");
    const fill = pinned?.querySelector("[data-projects-fill]");
    const count = pinned?.querySelector("[data-projects-count]");
    const cards = track ? track.querySelectorAll(".project-wrap").length : 0;
    const roomy = window.matchMedia("(min-width: 64rem) and (min-height: 44rem)");
    const pin = { p: 0, distance: 0 };
    const layoutPin = () => {
      if (!track) return;
      pinned.classList.toggle("is-pinned", roomy.matches);
      pinned.style.height = "";
      track.style.transform = "";
      pin.distance = 0;
      if (!roomy.matches) return;
      pin.distance = Math.max(0, track.offsetWidth - track.parentElement.clientWidth);
      if (pin.distance < 40) { pinned.classList.remove("is-pinned"); pin.distance = 0; return; }
      pinned.style.height = `${window.innerHeight + pin.distance}px`; // 1px down = 1px sideways
    };
    layoutPin();
    window.addEventListener("resize", layoutPin);
    document.fonts?.ready.then(layoutPin);

    // -- Other moving parts.
    const heroInner = main.querySelector(".hero__inner");
    const heroLines = main.querySelectorAll(".hero__name .chrome");
    const heroHint = main.querySelector(".hero__scroll");
    const hero = { p: 0 };
    const ghosts = [...document.querySelectorAll(".section__ghost")].map((el) => ({ el, p: 0.5, dir: Number(el.dataset.drift) }));
    const timelines = [...document.querySelectorAll(".timeline")].map((el) => ({ el, p: 0 }));
    const band = main.querySelector(".marquee");
    const bandTrack = band?.querySelector(".marquee__track");
    const run = { x: 0, dir: 1, v: 0 };
    band?.classList.add("is-driven");

    let lastY = window.scrollY;
    const loop = () => {
      const vh = window.innerHeight;
      const y = window.scrollY;
      run.v += (y - lastY - run.v) * 0.2; // smoothed scroll speed, px per frame
      lastY = y;

      // Hero drifts back, fades and splits sideways as you leave it.
      if (y < vh * 1.2 || hero.p > 0.001) {
        const p = ease(hero, clamp(y / vh));
        heroInner.style.transform = `translate3d(0, ${p * 140}px, 0) scale(${1 - p * 0.08})`;
        heroInner.style.opacity = String(clamp(1 - p * 1.4));
        heroInner.style.filter = p > 0.01 ? `blur(${(p * 10).toFixed(2)}px)` : "";
        heroLines.forEach((line, i) => { line.style.transform = `translate3d(${(i ? 1 : -1) * p * 14}vw, 0, 0)`; });
        heroHint.style.opacity = String(clamp(1 - p * 5));
      }

      // The band of words runs with the scroll: faster, slanted, and reversed when you go back up.
      if (bandTrack) {
        if (Math.abs(run.v) > 0.3) run.dir = Math.sign(run.v);
        const half = bandTrack.scrollWidth / 2;
        run.x -= 0.7 * run.dir + run.v * 0.9;
        if (half > 0) run.x = ((run.x % half) - half) % half;
        bandTrack.style.transform = `translate3d(${run.x.toFixed(1)}px, 0, 0) skewX(${clamp(-run.v * 0.5, -14, 14).toFixed(2)}deg)`;
      }

      // Text is written character by character.
      for (const w of writers) {
        const r = w.el.getBoundingClientRect();
        if (r.bottom < -vh || r.top > vh * 2) continue;
        // At the very bottom of the page there is no scroll left to finish the line with.
        const atEnd = y >= html.scrollHeight - vh - 2 && r.top < vh;
        const p = ease(w, atEnd ? 1 : clamp((vh * 0.86 - r.top) / (r.height + vh * 0.32)), 0.18);
        const n = Math.round(p * w.chars.length);
        if (n === w.shown) continue;
        for (let i = Math.min(n, w.shown); i < Math.max(n, w.shown); i++) w.chars[i].classList.toggle("is-lit", i < n);
        w.chars[w.shown - 1]?.classList.remove("is-caret");
        if (n > 0 && n < w.chars.length) w.chars[n - 1].classList.add("is-caret");
        w.shown = n;
      }

      // Giant outlined titles slide across behind their sections.
      for (const g of ghosts) {
        const r = g.el.parentElement.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) continue;
        const p = ease(g, clamp((vh - r.top) / (vh + r.height)));
        g.el.style.transform = `translate3d(${((0.5 - p) * 46 * g.dir).toFixed(2)}vw, 0, 0)`;
      }

      // The timeline's line is drawn as you go down it.
      for (const t of timelines) {
        const r = t.el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > vh) continue;
        t.el.style.setProperty("--draw", ease(t, clamp((vh * 0.75 - r.top) / r.height)).toFixed(4));
      }

      // Projects travel sideways while the section is pinned.
      if (pin.distance) {
        const r = pinned.getBoundingClientRect();
        const p = ease(pin, clamp(-r.top / pin.distance), 0.12);
        track.style.transform = `translate3d(${(-p * pin.distance).toFixed(1)}px, 0, 0) skewX(${clamp(-run.v * 0.12, -4, 4).toFixed(2)}deg)`;
        fill.style.transform = `scaleX(${p.toFixed(4)})`;
        count.textContent = `${pad(Math.round(p * (cards - 1)) + 1)} / ${pad(cards)}`;
      }

      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* ---------------------------------------------------------- cursor effects */

  if (finePointer && !reduceMotion) {
    const ring = h("div", { class: "cursor", "aria-hidden": "true" });
    document.body.append(ring);

    const mouse = { x: innerWidth / 2, y: innerHeight / 2 };
    const pos = { ...mouse };
    let magnet = null;
    let seen = false;

    window.addEventListener("pointermove", (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      if (!seen) { seen = true; Object.assign(pos, mouse); ring.classList.add("is-on"); }

      // Tilt the card under the pointer and move its glare.
      const card = e.target.closest?.("[data-tilt], [data-glare]");
      if (card) {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        card.style.setProperty("--gx", `${x * 100}%`);
        card.style.setProperty("--gy", `${y * 100}%`);
        if (card.hasAttribute("data-tilt")) {
          const max = card.classList.contains("project--featured") ? 2.5 : 6;
          card.style.setProperty("--ry", `${(x - 0.5) * max}deg`);
          card.style.setProperty("--rx", `${(0.5 - y) * max}deg`);
        }
      }

      // Buttons lean towards the pointer.
      const next = e.target.closest?.("[data-magnet]") || null;
      if (magnet && magnet !== next) magnet.style.transform = "";
      magnet = next;
      if (magnet) {
        const r = magnet.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        magnet.style.transform = `translate(${dx * 0.28}px, ${dy * 0.38}px)`;
      }

      ring.classList.toggle("is-link", Boolean(e.target.closest?.("a, button")));
    }, { passive: true });

    document.addEventListener("pointerout", (e) => {
      const card = e.target.closest?.("[data-tilt]");
      if (card && !card.contains(e.relatedTarget)) {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      }
      if (!e.relatedTarget) ring.classList.remove("is-on");
    });
    document.addEventListener("pointerover", () => { if (seen) ring.classList.add("is-on"); });
    window.addEventListener("pointerdown", () => ring.classList.add("is-down"));
    window.addEventListener("pointerup", () => ring.classList.remove("is-down"));

    const loop = () => {
      // The ring lags behind and stretches along its direction of travel.
      const dx = mouse.x - pos.x;
      const dy = mouse.y - pos.y;
      pos.x += dx * 0.11;
      pos.y += dy * 0.11;
      const stretch = Math.min(0.22, Math.hypot(dx, dy) / 420);
      ring.style.transform =
        `translate(${pos.x}px, ${pos.y}px) rotate(${Math.atan2(dy, dx)}rad) scale(${1 + stretch}, ${1 - stretch * 0.6})`;

      // Shared by every chrome gradient on the page.
      html.style.setProperty("--mx", (pos.x / innerWidth).toFixed(4));
      html.style.setProperty("--my", (pos.y / innerHeight).toFixed(4));
      coords.textContent = `X ${String(Math.round(mouse.x)).padStart(4, "0")}  Y ${String(Math.round(mouse.y)).padStart(4, "0")}`;
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  } else {
    coords.remove();
  }

  /* ------------------------------------------------------------ copy button */

  const status = document.querySelector("[data-copy-status]");
  document.addEventListener("click", async (e) => {
    const button = e.target.closest("[data-copy]");
    if (!button) return;
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
      button.textContent = "copied";
      status.textContent = "Copied to clipboard";
      setTimeout(() => { button.textContent = "copy"; status.textContent = ""; }, 1800);
    } catch { /* clipboard blocked: the address is still selectable */ }
  });

  /* --------------------------------------------------------------- lightbox */

  if (has(S.photos) && "HTMLDialogElement" in window) {
    const image = h("img", { class: "lightbox__image", alt: "" });
    const caption = h("figcaption", { class: "lightbox__caption" });
    const index = h("span", null, "1");
    const button = (label) => h("button", { class: "lightbox__button", type: "button" }, label);
    const prev = button("← prev");
    const next = button("next →");
    const close = button("close");
    const dialog = h("dialog", { class: "lightbox", "aria-label": "Photo viewer" },
      h("div", { class: "lightbox__bar" },
        h("p", { class: "lightbox__count", "aria-live": "polite" }, index, ` / ${S.photos.length}`), close),
      h("figure", { class: "lightbox__figure" }, image, caption),
      h("div", { class: "lightbox__nav" }, prev, next));
    document.body.append(dialog);

    let current = 0;
    const show = (i) => {
      current = (i + S.photos.length) % S.photos.length;
      const photo = S.photos[current];
      image.src = photo.src;
      image.alt = photo.alt || "";
      caption.textContent = photo.caption || "";
      index.textContent = String(current + 1);
    };
    document.querySelector("[data-gallery]").addEventListener("click", (e) => {
      const link = e.target.closest("[data-photo]");
      if (!link) return;
      e.preventDefault();
      show(Number(link.dataset.photo));
      dialog.showModal();
    });
    prev.addEventListener("click", () => show(current - 1));
    next.addEventListener("click", () => show(current + 1));
    close.addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") show(current - 1);
      if (e.key === "ArrowRight") show(current + 1);
    });
  }
})();
