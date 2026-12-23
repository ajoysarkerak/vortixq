// Home 3 interactions: one FAQ answer open at a time, stats count up, hero entrance.
(() => {
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  const faqs = $$('.h2-qa');
  faqs.forEach(q => q.querySelector('button').addEventListener('click', () => {
    const open = !q.classList.contains('is-open');
    faqs.forEach(f => { const on = f === q && open; f.classList.toggle('is-open', on); f.querySelector('button').setAttribute('aria-expanded', on); });
  }));

  if (!document.documentElement.classList.contains('motion')) return;
  addEventListener('DOMContentLoaded', () => {
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    const t = gsap.timeline({ delay: 0.15, defaults: { ease: 'expo.out', duration: 1.1 } });
    t.from('.h3-hero__copy > *', { y: 30, autoAlpha: 0, stagger: 0.1, clearProps: 'transform,opacity,visibility' })
      .from('.h3-art__circle', { scale: 0.7, autoAlpha: 0 }, 0.15)
      .from('.h3-art__lower, .h3-art__phone', { y: 90, autoAlpha: 0, duration: 1.4 }, 0.35)
      .from('.h3-art .h3-float', { scale: 0.8, autoAlpha: 0, stagger: 0.18, ease: 'back.out(1.6)' }, 0.8);

    $$('.h3-stat strong').forEach(el => {
      const raw = el.textContent, num = raw.match(/[\d,.]+/)[0], end = +num.replace(/,/g, ''), dec = num.includes('.') ? 1 : 0, o = { n: 0 };
      const show = () => { el.textContent = raw.replace(num, num.includes(',') ? Math.round(o.n).toLocaleString('en-US') : o.n.toFixed(dec)); };
      show();
      gsap.to(o, { n: end, duration: 1.6, ease: 'power3.out', onUpdate: show, scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
    });
    gsap.from('.h3-node', { scale: 0, autoAlpha: 0, duration: 0.8, ease: 'back.out(1.8)', stagger: 0.06, scrollTrigger: { trigger: '.h3-map', start: 'top 75%', once: true } });
  });
})();
