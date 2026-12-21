// Site-wide behaviour shared by every page: nav dropdowns, share links, pagination,
// per-service detail content and the footer newsletter form.
(() => {
  const html = document.documentElement;

  // ---- Header dropdowns (Services, Resource): hover on desktop, click/keyboard everywhere ----
  const drops = [...document.querySelectorAll('.nav__item')];
  const close = except => drops.forEach(d => { if (d !== except) { d.classList.remove('is-open'); d.querySelector('.nav__dropdown').setAttribute('aria-expanded', 'false'); } });
  drops.forEach(d => {
    const btn = d.querySelector('.nav__dropdown');
    const set = open => { d.classList.toggle('is-open', open); btn.setAttribute('aria-expanded', String(open)); };
    btn.addEventListener('click', () => { const open = !d.classList.contains('is-open'); close(d); set(open); });
    let t;
    d.addEventListener('mouseenter', () => { if (matchMedia('(hover: hover)').matches) { clearTimeout(t); close(d); set(true); } });
    d.addEventListener('mouseleave', () => { if (matchMedia('(hover: hover)').matches) t = setTimeout(() => set(false), 160); });
    d.addEventListener('focusout', e => { if (!d.contains(e.relatedTarget)) set(false); });
  });
  document.addEventListener('click', e => { if (!e.target.closest('.nav__item')) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') { const open = drops.find(d => d.classList.contains('is-open')); if (open) { close(); open.querySelector('.nav__dropdown').focus(); } } });

  // ---- Share buttons on articles ----
  const url = encodeURIComponent(location.href.split('#')[0]), title = encodeURIComponent(document.title);
  const share = { facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`, twitter: `https://twitter.com/intent/tweet?url=${url}&text=${title}`, linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${url}`, instagram: 'https://www.instagram.com/' };
  document.querySelectorAll('[data-share]').forEach(a => { a.href = share[a.dataset.share] || '#'; });

  // ---- Pagination on listing pages: switch page, scroll to the list, replay the card reveal ----
  document.querySelectorAll('.pager').forEach(pager => {
    const list = pager.closest('section, main').querySelector('.cs__grid') || pager.parentElement;
    pager.addEventListener('click', e => {
      const a = e.target.closest('a[data-page]'); if (!a) return;
      e.preventDefault();
      pager.querySelectorAll('a[data-page]').forEach(x => { x.classList.toggle('is-current', x === a); x.toggleAttribute('aria-current', x === a); if (x === a) x.setAttribute('aria-current', 'page'); });
      history.replaceState(null, '', `?page=${a.dataset.page}`);
      const top = list.getBoundingClientRect().top + scrollY - 120;
      scrollTo({ top, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      const cards = [...list.children].filter(c => c !== pager && !c.classList.contains('blog-search'));
      if (window.gsap && html.classList.contains('motion')) gsap.fromTo(cards, { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.06, ease: 'expo.out', clearProps: 'transform,opacity,visibility' });
    });
  });

  // ---- Service details: one template, content picked by ?service= ----
  const services = {
    'sales-automation': ['Sales Automation', 'Our Sales Automation service empowers businesses to streamline their sales processes, boost conversion rates, and scale effortlessly using intelligent automation tools and AI-powered systems. We eliminate manual tasks, optimize workflows, and enable your team to focus on closing deals rather than chasing leads.'],
    'lead-management': ['Lead Management', 'Our Lead Management service captures every enquiry in one place, scores it automatically and routes it to the right person in seconds. Your team always knows who to call next, and no promising lead slips through the cracks.'],
    'recruiting-systems': ['Recruiting Systems', 'Our Recruiting Systems service brings job posts, applicants and interviews into one shared workflow. AI screening shortlists the best candidates so your hiring team spends less time sorting and more time meeting great people.'],
    'customer-data-platform': ['Customer Data Platform', 'Our Customer Data Platform service unifies data from your website, apps and tools into a single customer profile. With clean, connected data you can personalise campaigns, forecast revenue and make faster decisions.'],
    'payroll-management': ['Payroll Management', 'Our Payroll Management service automates salary runs, tax calculations and payslips. Approvals take minutes instead of days, and every payment is accurate, on time and fully traceable.'],
  };
  if (document.querySelector('.sd__title')) {
    const key = new URLSearchParams(location.search).get('service') || 'sales-automation';
    const s = services[key] || services['sales-automation'];
    document.querySelector('.sd__title').textContent = `${s[0]} Service`;
    const intro = document.querySelector('.sd__title ~ p'); if (intro) intro.textContent = s[1];
    const crumb = document.querySelector('.crumbs [aria-current="page"]'); if (crumb) crumb.textContent = s[0];
    document.title = `${s[0]} – VortixQ`;
    document.querySelectorAll('.sd-services a').forEach(a => {
      const on = a.dataset.service === (services[key] ? key : 'sales-automation');
      a.classList.toggle('is-current', on);
      on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current');
    });
  }

  // ---- Footer newsletter: check the email, then confirm ----
  document.querySelectorAll('.footer__form').forEach(form => {
    const input = form.querySelector('input'), btn = form.querySelector('button');
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!input.value.trim() || !input.checkValidity()) { input.classList.add('is-invalid'); input.focus(); input.placeholder = 'Enter a valid email'; return; }
      input.classList.remove('is-invalid'); btn.textContent = 'Subscribed ✓'; btn.disabled = true; input.value = ''; input.placeholder = 'Thanks for subscribing!';
    });
    input.addEventListener('input', () => input.classList.remove('is-invalid'));
  });
})();
