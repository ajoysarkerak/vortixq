// About page animations (GSAP + ScrollTrigger), on top of the shared motion.js
(() => {
  if (!document.documentElement.classList.contains('motion') || !window.gsap) return;
  const reveal = (sel, from, stagger = 0, trigger) => {
    const els = gsap.utils.toArray(sel);
    if (!els.length) return;
    gsap.set(els, { autoAlpha: 0, ...from });
    ScrollTrigger.batch(els, { start: 'top 88%', once: true,
      onEnter: b => gsap.to(b, { autoAlpha: 1, x: 0, y: 0, scale: 1, filter: 'blur(0px)', duration: 1.1, ease: 'expo.out', stagger, clearProps: 'all' }) });
  };
  // Hero: on load (only on pages that have the About hero; other pages reuse this file)
  if (document.querySelector(".about-hero__media")) gsap.timeline({ delay: 0.15, defaults: { ease: 'expo.out' } })
    .from('.about-hero .crumbs', { y: 10, autoAlpha: 0, duration: 0.8 })
    .from('.about-hero__head > *', { y: 28, autoAlpha: 0, filter: 'blur(6px)', duration: 1.1, stagger: 0.1 }, 0.1)
    .from('.about-hero__media', { y: 60, scale: 0.96, autoAlpha: 0, duration: 1.4 }, 0.4);
  if (document.querySelector('.about-hero__media')) gsap.to('.about-hero__media img', { yPercent: 8, scale: 1.06, ease: 'none',
    scrollTrigger: { trigger: '.about-hero__media', start: 'top 60%', end: 'bottom top', scrub: true } });

  reveal('.section-head > *', { y: 24 }, 0.1);
  reveal('.stories .story', { y: 50 }, 0.12);
  reveal('.funfact__head > *', { y: 24 }, 0.1);
  reveal('.stat, .stat__sep', { y: 30 }, 0.08);
  reveal('.faq__head > *', { y: 24 }, 0.1);
  reveal('.faq-item', { y: 24 }, 0.08);
  reveal('.news__head > *', { y: 20 }, 0.1);
  reveal('.news-card', { y: 40 }, 0.12);

  // Stat numbers count up
  document.querySelectorAll('.stat__num').forEach(el => {
    const raw = el.textContent, m = raw.match(/[\d,.]+/), end = parseFloat(m[0].replace(/,/g, ''));
    const dec = (m[0].split('.')[1] || '').length, comma = m[0].includes(','), o = { n: 0 };
    const fmt = n => raw.replace(m[0], comma ? Math.round(n).toLocaleString('en-US') : n.toFixed(dec));
    el.textContent = fmt(0);
    ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true,
      onEnter: () => gsap.to(o, { n: end, duration: 1.6, ease: 'power3.out', onUpdate: () => { el.textContent = fmt(o.n); } }) });
  });
  // The circular separators turn slowly
  if (document.querySelector('.stat__sep img')) gsap.to('.stat__sep img', { rotate: 360, duration: 8, ease: 'none', repeat: -1 });
})();
