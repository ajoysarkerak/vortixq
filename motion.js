// Motion layer: tags elements for scroll reveals, splits the hero headline
// into words, counts up stats, and adds the header scroll shadow.
// Does nothing beyond the header shadow if the visitor prefers reduced motion.
(() => {
  const header = document.querySelector('.site-header');
  const onScroll = () => header.classList.toggle('is-scrolled', scrollY > 60);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (!document.documentElement.classList.contains('motion')) return;

  // 1. Hero headline → words
  const title = document.querySelector('.hero__title');
  title.innerHTML = title.textContent.trim().split(/\s+/)
    .map((w, i) => `<span class="word" style="--w:${i}">${w}</span>`).join(' ');

  // 2. What reveals, and how. [selector, style, stagger children?]
  const groups = [
    ['.hero__aside > *',               'up',    true,  4],
    ['.logos__cell',                   'fade',  true,  6],
    ['.features__intro > *',           'up',    true],
    ['.feature',                       'up',    true],
    ['.features__visual',              'scale'],
    ['.persona',                       'up',    true],
    ['.integrations .t',               'pop',   true],
    ['.integrations__cta > *',         'blur',  true],
    ['.service__head > *',             'up',    true],
    ['.svc-col',                       'up',    true],
    ['.svc-item--card',                'up',    true],
    ['.testimonials__frame',           'up'],   // not scaled: the carousel measures its width
    ['.pricing__heading > *',          'up',    true],
    ['.billing',                       'up'],
    ['.pricing__plans > *',            'left',  true],
    ['.plan-features',                 'right'],
    ['.cta-banner',                    'scale'],
    ['.footer__col, .footer__connect', 'up',    true],
    ['.footer__wordmark',              'blur'],
  ];

  const targets = [];
  for (const [sel, style, stagger, offset = 0] of groups) {
    document.querySelectorAll(sel).forEach((el, i) => {
      el.dataset.reveal = style;
      if (stagger) el.style.setProperty('--i', offset + (sel === '.integrations .t' ? scatter(el) : i % 6));
      targets.push(el);
    });
  }

  // Integration tiles ripple out from the centre heading
  function scatter(el) {
    const grid = el.closest('.integrations__grid').getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const dx = (r.left + r.width / 2 - (grid.left + grid.width / 2)) / 110;
    const dy = (r.top + r.height / 2 - (grid.top + grid.height / 2)) / 110;
    return Math.round(Math.hypot(dx, dy) * 0.9);
  }

  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  targets.forEach(el => io.observe(el));

  // Safety net: if a jump (anchor link, fast scroll) skips past an element,
  // reveal anything already above the bottom of the viewport.
  let pending = false;
  addEventListener('scroll', () => {
    if (pending) return;
    pending = true;
    setTimeout(() => {
      pending = false;
      for (const el of targets) {
        if (!el.classList.contains('is-in') && el.getBoundingClientRect().top < innerHeight) {
          el.classList.add('is-in');
          io.unobserve(el);
        }
      }
    }, 150);
  }, { passive: true });

  // 3. Stat numbers count up when they appear ("2,000", "35%", "100%", "$16"...)
  const countUp = el => {
    const raw = el.textContent;
    const m = raw.match(/[\d,]+/);
    if (!m) return;
    const end = +m[0].replace(/,/g, '');
    const fmt = n => raw.replace(m[0], Math.round(n).toLocaleString('en-US'));
    const t0 = performance.now(), dur = 1200;
    const tick = now => {
      const p = Math.min(1, (now - t0) / dur);
      el.textContent = fmt(end * (1 - Math.pow(1 - p, 4)));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  const statIO = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      countUp(e.target);
      statIO.unobserve(e.target);
    }
  }, { threshold: 0.6 });
  document.querySelectorAll('.tm-card__stat strong, .plan__amount').forEach(el => statIO.observe(el));
})();
