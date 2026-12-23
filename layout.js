// Responsive layout helpers (no animation here — see motion.js).
//
// 1. Fit: some pieces of the design are fixed-size artwork with absolutely
//    positioned layers (the purple band, feature card, testimonial card,
//    service cards, integrations grid). Instead of reflowing them, we scale
//    each one uniformly to the space it has, using the CSS `scale` property so
//    GSAP is free to animate `transform` on the same elements.
// 2. Mobile menu toggle.
(() => {
  const fits = [
    // [selector, design width, design height, options]
    ['.showcase__canvas',    1440, 620, { band: true }],
    ['.features__visual',    612,  492],
    ['.svc-card',            560,  383],
    ['.integrations__grid',  1201, 637],
    ['.h3-art',              496,  500],
    ['.h3-photo',            510,  449],
  ];

  const items = [];
  for (const [sel, w, h, opts = {}] of fits) {
    document.querySelectorAll(sel).forEach(el => {
      const box = document.createElement('div');
      box.className = 'fit-box' + (opts.band ? ' fit-box--band' : '');
      el.parentNode.insertBefore(box, el);
      box.appendChild(el);
      el.style.transformOrigin = '0 0';
      items.push({ el, box, w, h, opts });
    });
  }

  function fit() {
    for (const { el, box, w, h, opts } of items) {
      const avail = box.parentElement.clientWidth -
        parseFloat(getComputedStyle(box.parentElement).paddingLeft || 0) -
        parseFloat(getComputedStyle(box.parentElement).paddingRight || 0);

      if (opts.band) {
        // Full-bleed band: never narrower than needed to keep the dashboard
        // (690px wide, centred at x=963) filling ~92% of a small screen.
        const W = box.clientWidth;
        const s = W >= w ? W / w : Math.min(1, Math.max(W / w, (W * 0.92) / 690)); // fills wide screens too
        let x = (W - w * s) / 2;
        if (w * s > W) x = Math.min(0, Math.max(W - w * s, W / 2 - 963 * s));
        el.style.scale = s;
        el.style.translate = `${x}px 0`;
        box.style.height = `${h * s}px`;
        continue;
      }

      const r = avail / w, s = r >= 0.99 ? 1 : r;  // ignore sub-pixel shortfalls
      el.style.zoom = s === 1 ? '' : s;   // zoom, not scale: GSAP never clears it
      box.style.width = `${w * s}px`;
      box.style.height = `${h * s}px`;
    }
    document.dispatchEvent(new Event('layout:fit'));
  }

  let raf;
  addEventListener('resize', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); });
  fit();
  document.fonts?.ready.then(fit);

  // ---- Logo marquee: duplicate the set so it can loop seamlessly ----
  const track = document.querySelector(".logos__track");
  if (track) {
    const set = [...track.children];
    for (let k = 0; k < 2; k++) set.forEach(c => { const d = c.cloneNode(true); d.setAttribute("aria-hidden", "true"); track.appendChild(d); });
  }

  // ---- Mobile menu ----

  const toggle = document.querySelector('.nav__toggle');
  const menu = document.getElementById('mobile-menu');
  const setOpen = open => {
    toggle.setAttribute('aria-expanded', open);
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.documentElement.classList.toggle('menu-open', open);
    if (open) menu.hidden = false;
    menu.classList.toggle('is-open', open);
    document.dispatchEvent(new CustomEvent('menu:toggle', { detail: { open } }));
    if (!open) setTimeout(() => { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 350);
  };
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('is-open')) { setOpen(false); toggle.focus(); } });
  matchMedia('(min-width: 1261px)').addEventListener('change', e => { if (e.matches) setOpen(false); });
})();

// ---- Team accordion: click a card to open it, the rest fold ----
(() => {
  const row = document.querySelector('.personas__row');
  if (!row) return;
  const cards = [...row.querySelectorAll('.persona')];
  const open = card => cards.forEach(c => {
    c.classList.toggle('is-open', c === card);
    c.setAttribute('aria-expanded', c === card);
  });
  cards.forEach(c => {
    c.tabIndex = 0;
    c.setAttribute('role', 'button');
    c.setAttribute('aria-expanded', c.classList.contains('is-open'));
    c.addEventListener('click', () => open(c));
    c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(c); } });
  });
  // Scale the 1200px-wide row down on smaller screens
  const fit = () => {
    const avail = row.parentElement.clientWidth -
      parseFloat(getComputedStyle(row.parentElement).paddingLeft) * 2;
    row.style.setProperty('--pz', Math.min(1, avail / 1200).toFixed(4));
    row.style.setProperty('--tz', Math.min(1, avail / 588).toFixed(4));
  };
  addEventListener('resize', fit); fit();
})();
