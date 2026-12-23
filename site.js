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
  // The Home previews open in the middle of the page, wherever the Home button sits.
  const homes = document.querySelector('.nav__menu--homes');
  if (homes) {
    const centre = () => { const item = homes.parentElement.getBoundingClientRect(); homes.style.left = `${(html.clientWidth - homes.offsetWidth) / 2 - item.left}px`; };
    centre();
    ['pointerenter', 'click', 'focusin'].forEach(type => homes.parentElement.addEventListener(type, centre));
    addEventListener('resize', centre);
    addEventListener('load', centre);
  }

  document.addEventListener('click', e => { if (!e.target.closest('.nav__item')) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') { const open = drops.find(d => d.classList.contains('is-open')); if (open) { close(); open.querySelector('.nav__dropdown').focus(); } } });

  // ---- Play buttons: the product video opens in a pop-up and stops when it closes ----
  const players = '.cta-video, .fhero__how, .h3-play';
  let box;
  const openVideo = () => {
    if (!box) {
      box = document.createElement('dialog');
      box.className = 'video-box';
      box.setAttribute('aria-label', 'Product video');
      box.innerHTML = '<button type="button" class="video-box__close" aria-label="Close video">&times;</button><video controls playsinline preload="none"></video>';
      document.body.append(box);
      // a click on the dark surround or the cross closes it; Escape is built in
      box.addEventListener('click', e => { if (e.target === box || e.target.closest('.video-box__close')) box.close(); });
      box.addEventListener('close', () => { box.querySelector('video').pause(); html.style.overflow = ''; });
    }
    const video = box.querySelector('video');
    if (!video.getAttribute('src')) video.src = 'assets/video/product-demo.mp4';
    video.currentTime = 0;
    html.style.overflow = 'hidden';
    box.showModal();
    video.play().catch(() => {}); // if the browser blocks it, the controls are there
  };
  document.addEventListener('click', e => { if (e.target.closest(players)) { e.preventDefault(); openVideo(); } });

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
    'ai-automation': ['AI Automation', 'Our AI Automation service hands repetitive work to intelligent agents. They move data between your tools, handle routine approvals and flag anything that needs a person, so your team can spend its time on work that matters.'],
    'data-analysis': ['Data Analysis', 'Our Data Analysis service turns scattered numbers into clear answers. Connect your tools, watch live dashboards and let AI point out trends worth your attention, so your team can decide with confidence.'],
    'knowledge-base-tools': ['Knowledge Base Tools', 'Our Knowledge Base Tools service puts your guides, policies and answers in one searchable place. An AI assistant finds the right page in seconds, so your team and customers can help themselves.'],
    'api-platforms': ['API Platforms', 'Our API Platforms service connects the tools you already use. Clear, well-documented APIs move data between your systems in real time, so your team can build new workflows without copying information by hand.'],
    // Product suite on Home 2
    'billing-automation': ['Billing Automation', 'Our Billing Automation service puts custom deals on auto-pilot. AI reads the agreed terms, builds the billing schedule and sends each invoice on time, so your team spends less time on spreadsheets and more time with customers.'],
    'cpq': ['CPQ', 'Our CPQ service helps your team configure, price and quote in minutes. Approved products, discounts and terms are built in, so every sales quote is accurate, on brand and ready to win the deal.'],
    'revenue-recognition': ['Revenue Recognition', 'Our Revenue Recognition service supports ASC 606 workflows with help from AI. Contracts are matched to performance obligations and schedules, giving your finance team clear records to review at the end of each month.'],
    'contract-intake': ['Contract Intake', 'Our Contract Intake service processes contracts in real time with AI. Key dates, prices and terms are pulled out of each document and organised for review, so nothing important stays hidden in a file.'],
    'agents': ['Agents', 'Our Agents service hands the receivables busywork to AI. Agents send reminders, answer common payment questions and flag the accounts that need a person, so your team can focus on the conversations that matter.'],
    'reporting': ['Reporting', 'Our Reporting service turns live events into clear dashboards. Connect your data through simple APIs and see revenue, usage and customer activity in one place, without waiting for a monthly export.'],
    'invoicing': ['Invoicing', 'Our Invoicing service creates professional invoices in seconds. Choose a customer, confirm the details and send. Payment status is tracked for you, so you always know what is paid and what is due.'],
    'usage-metering': ['Usage Metering', 'Our Usage Metering service records product usage in real time through simple APIs. AI helps spot unusual patterns, and accurate totals flow into billing so customers pay for exactly what they use.'],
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
