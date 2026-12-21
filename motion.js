// Motion layer, powered by GSAP + ScrollTrigger.
// - Header gains a shadow once you scroll (always on).
// - Everything else runs only when <html> has .motion (no reduced-motion
//   preference). Without JS or GSAP the page is simply static and visible.
(() => {
  const header = document.querySelector('.site-header');
  const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 60);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const root = document.documentElement;
  if (!root.classList.contains('motion')) return;
  if (!window.gsap || !window.ScrollTrigger) { root.classList.remove('motion'); return; }

  gsap.registerPlugin(ScrollTrigger);
  gsap.config({ nullTargetWarn: false }); // shared scripts target sections that only some pages have
  gsap.defaults({ ease: 'expo.out', duration: 1 });
  const $ = (s, c = document) => [...c.querySelectorAll(s)];

  // ---------- 1. On load: header + hero ----------
  const title = document.querySelector('.hero__title') || document.createElement('h1');
  title.innerHTML = title.textContent.trim().split(/\s+/)
    .map(w => `<span class="word-wrap"><span class="word">${w}</span></span>`).join(' ');

  const intro = gsap.timeline({ delay: 0.1 });
  intro
    .from('.site-header .promo, .site-header .nav', { y: -16, autoAlpha: 0, duration: 0.8, stagger: 0.08 })
    .set(title, { visibility: 'visible' }, 0.2)
    .from('.hero__title .word', { yPercent: 110, filter: 'blur(6px)', duration: 1.1, stagger: 0.06 }, 0.2)
    .from('.hero__aside > *', { y: 24, autoAlpha: 0, stagger: 0.1 }, 0.5)
    .fromTo('.hero__asterisk', { rotate: -180, scale: 0.3, autoAlpha: 0 },
      { rotate: 0, scale: 1, autoAlpha: 1, duration: 1.2 }, 0.7)
    .from('.showcase__photo--main', { autoAlpha: 0, duration: 1.6 }, 0.3)
    .from('.showcase__screen', { y: 80, scale: 0.96, autoAlpha: 0, duration: 1.4 }, 0.55)
    .from('.logos', { autoAlpha: 0, duration: 1 }, 0.8)
    .add(() => gsap.to('.hero__asterisk', { rotate: 360, duration: 24, ease: 'none', repeat: -1 }));

  // ---------- 2. Scroll reveals ----------
  // [selector, from-vars, stagger]
  const reveals = [
    ['.features__intro > *',          { y: 28 }, 0.1],
    ['.feature',                      { y: 28 }, 0.12],
    ['.features__visual',             { y: 40, scale: 0.96 }],
    ['.persona',                      { y: 40 }, 0.1],
    ['.testimonial',                  { y: 40, scale: 0.97 }],
    ['.integrations__cta > *',        { y: 18, filter: 'blur(8px)' }, 0.1],
    ['.service__head > *',            { y: 28 }, 0.1],
    ['.svc-col',                      { y: 40 }, 0.15],
    ['.svc-item--card',               { y: 30 }, 0.1],
    ['.testimonials__frame',          { y: 40 }],
    ['.pricing__heading > *',         { y: 28 }, 0.1],
    ['.billing',                      { y: 20 }],
    ['.pricing__plans > *',           { x: -30 }, 0.12],
    ['.plan-features',                { x: 30 }],
    ['.cta-banner',                   { y: 40, scale: 0.97 }],
    ['.footer__col, .footer__connect',{ y: 24 }, 0.08],
    ['.footer__wordmark',             { y: 20, filter: 'blur(10px)' }],
  ];
  for (const [sel, from, stagger] of reveals) {
    const els = $(sel);
    if (!els.length) continue;
    gsap.set(els, { autoAlpha: 0, ...from });
    ScrollTrigger.batch(els, {
      start: 'top 88%',
      once: true,
      onEnter: batch => gsap.to(batch, {
        autoAlpha: 1, x: 0, y: 0, scale: 1, filter: 'blur(0px)',
        duration: 1.1, stagger: stagger || 0,
        clearProps: 'transform,filter,opacity,visibility', // hand back to CSS
      }),
    });
  }

  // Integration tiles pop in, rippling out from the centre
  const tiles = $('.integrations .t');
  if (tiles.length) {
    const grid = document.querySelector('.integrations__grid');
    const g = grid.getBoundingClientRect();
    const cx = g.left + g.width / 2, cy = g.top + g.height / 2;
    const dist = el => { const r = el.getBoundingClientRect(); return Math.hypot(r.left + r.width / 2 - cx, r.top + r.height / 2 - cy); };
    const max = Math.max(...tiles.map(dist)) || 1;
    gsap.set(tiles, { autoAlpha: 0, scale: 0.8 });
    ScrollTrigger.create({
      trigger: grid, start: 'top 80%', once: true,
      onEnter: () => tiles.forEach(t => gsap.to(t, {
        autoAlpha: 1, scale: 1, duration: 0.9, ease: 'back.out(1.6)',
        delay: (dist(t) / max) * 0.6,
        clearProps: 'transform',
        onComplete: () => t.classList.add('gs-done'), // starts the gentle bob (CSS)
      })),
    });
  }

  // ---------- Features: one step at a time, screen follows ----------
  const fSec = document.querySelector(".features") || document.createElement("section");
  const fItems = $(".feature");
  const shots = $(".feature-shot");
  let fActive = -1;
  const setFeature = i => {
    if (i === fActive) return;
    fActive = i;
    fItems.forEach((f, k) => f.classList.toggle("is-active", k === i));
    shots.forEach((s, k) => s.classList.toggle("is-active", k === i % shots.length));
  };
  fSec.classList.add("is-stepped");
  setFeature(0);
  fItems.forEach((f, i) => f.addEventListener("click", () => setFeature(i)));
  // Whichever feature crosses the middle of the screen is active; on desktop
  // the image beside the list is sticky (CSS), so you watch it change.
  fItems.forEach((f, i) => ScrollTrigger.create({
    trigger: f, start: "top 55%", end: "bottom 55%",
    onToggle: s => s.isActive && setFeature(i),
  }));

  // ---------- 3. Subtle parallax (scrubbed) ----------
  const mm = gsap.matchMedia();
  mm.add('(min-width: 769px)', () => {
    gsap.to('.showcase__screen', { yPercent: -8, ease: 'none',
      scrollTrigger: { trigger: '.showcase', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.fromTo('.features__stripes', { yPercent: 6 }, { yPercent: -6, ease: 'none',
      scrollTrigger: { trigger: '.features', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo('.cta-video', { y: 30 }, { y: -30, ease: 'none',
      scrollTrigger: { trigger: '.cta-banner', start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  // ---------- 4. Numbers count up ----------
  $('.tm-card__stat strong, .plan__amount').forEach(el => {
    const raw = el.textContent, m = raw.match(/[\d,]+/);
    if (!m) return;
    const end = +m[0].replace(/,/g, ''), o = { n: 0 };
    el.textContent = raw.replace(m[0], '0');
    ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true,
      onEnter: () => gsap.to(o, { n: end, duration: 1.4, ease: 'power3.out',
        onUpdate: () => { el.textContent = raw.replace(m[0], Math.round(o.n).toLocaleString('en-US')); } }) });
  });

  // ---------- 5. Mobile menu ----------
  document.addEventListener('menu:toggle', e => {
    if (!e.detail.open) return;
    gsap.fromTo('.mobile-menu__links li, .mobile-menu__actions', { y: 16, autoAlpha: 0 },
      { y: 0, autoAlpha: 1, duration: 0.6, stagger: 0.05, delay: 0.05 });
  });

  // Layout changes (fonts, responsive scaling) move trigger points
  document.addEventListener('layout:fit', () => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
})();
