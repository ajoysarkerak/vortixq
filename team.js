// Team page: leadership cards flip to bio on toggle; carousel dots; GSAP reveals
(() => {
  const track = document.querySelector('.leads');
  const cards = [...document.querySelectorAll('.lead')];
  cards.forEach(card => {
    const btn = card.querySelector('.lead__toggle');
    btn.addEventListener('click', () => {
      const open = !card.classList.contains('is-open');
      cards.forEach(c => { c.classList.remove('is-open'); c.querySelector('.lead__toggle').setAttribute('aria-expanded', 'false'); });
      if (open) { card.classList.add('is-open'); btn.setAttribute('aria-expanded', 'true'); }
    });
  });

  // dots: one per "page" of visible cards
  const dotsEl = document.querySelector('.leads__dots');
  let dots = [];
  const step = () => cards[1].offsetLeft - cards[0].offsetLeft;
  const pages = () => Math.max(1, Math.ceil((track.scrollWidth - track.clientWidth) / step()) + 1);
  const build = () => {
    const n = Math.min(pages(), 6);
    dotsEl.innerHTML = '';
    dots = Array.from({ length: n }, (_, i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-label', `Slide ${i + 1}`);
      b.addEventListener('click', () => track.scrollTo({ left: Math.min(i * step(), track.scrollWidth - track.clientWidth), behavior: 'smooth' }));
      dotsEl.appendChild(b); return b;
    });
    dotsEl.hidden = n < 2;
    sync();
  };
  const sync = () => {
    const max = track.scrollWidth - track.clientWidth;
    const i = track.scrollLeft >= max - 4 ? dots.length - 1 : Math.round(track.scrollLeft / step());
    dots.forEach((d, j) => d.setAttribute('aria-selected', String(j === i)));
  };
  track.addEventListener('scroll', () => requestAnimationFrame(sync), { passive: true });
  addEventListener('resize', build);
  build();

  if (!document.documentElement.classList.contains('motion') || !window.gsap) return;
  gsap.timeline({ delay: 0.15, defaults: { ease: 'expo.out' } })
    .from('.team .crumbs', { y: 10, autoAlpha: 0, duration: 0.8 })
    .from('.team__title:not(.team__title--sub)', { y: 28, autoAlpha: 0, filter: 'blur(6px)', duration: 1.1 }, 0.1)
    .from(cards, { y: 50, autoAlpha: 0, duration: 1.1, stagger: 0.1, clearProps: 'transform,opacity,visibility' }, 0.25)
    .from('.leads__dots', { autoAlpha: 0, duration: 0.6 }, 0.7);
  const rev = (sel, trig, opts = {}) => gsap.from(sel, Object.assign({ y: 36, autoAlpha: 0, duration: 1, stagger: 0.07, ease: 'expo.out', clearProps: 'transform,opacity,visibility', scrollTrigger: { trigger: trig, start: 'top 85%' } }, opts));
  rev('.others', '.others', { y: 40, stagger: 0 });
  rev('.member', '.others__grid', { stagger: 0.06 });
  rev('.team__title--sub', '.team__title--sub');
  rev('.partner', '.partners');
})();
