// Pricing page: plan-card billing tabs (shared with home) + compare-table billing switch with price swap
(() => {
  document.querySelectorAll('.billing__tab').forEach((tab, _, tabs) => {
    tab.addEventListener('click', () => tabs.forEach(t => t.setAttribute('aria-checked', t === tab)));
  });
  const table = document.querySelector('.cmp__table');
  const btns = document.querySelectorAll('.cmp__switch button');
  btns.forEach(b => b.addEventListener('click', () => {
    const mode = b.dataset.bill;
    btns.forEach(x => x.setAttribute('aria-checked', String(x === b)));
    table.classList.toggle('is-monthly', mode === 'monthly');
    table.querySelectorAll('[data-monthly]').forEach(el => {
      const next = el.dataset[mode === 'monthly' ? 'monthly' : 'annual'];
      if (window.gsap && document.documentElement.classList.contains('motion')) {
        gsap.to(el, { y: -8, autoAlpha: 0, duration: 0.18, onComplete: () => { el.textContent = next; gsap.fromTo(el, { y: 8 }, { y: 0, autoAlpha: 1, duration: 0.3, ease: 'expo.out' }); } });
      } else el.textContent = next;
    });
  }));

  if (!document.documentElement.classList.contains('motion') || !window.gsap) return;
  gsap.from('.pr-crumbs', { y: 10, autoAlpha: 0, duration: 0.8, delay: 0.15, ease: 'expo.out' });
  gsap.from('.cmp__title, .cmp__billing > *, .cmp-plan', { y: 30, autoAlpha: 0, duration: 1, stagger: 0.08, ease: 'expo.out', clearProps: 'transform,opacity,visibility', scrollTrigger: { trigger: '.cmp', start: 'top 80%' } });
  gsap.utils.toArray('.cmp__table tbody').forEach(tb => gsap.from(tb.querySelectorAll('tr'), { y: 16, autoAlpha: 0, duration: 0.7, stagger: 0.05, ease: 'expo.out', clearProps: 'transform,opacity,visibility', scrollTrigger: { trigger: tb, start: 'top 88%' } }));
})();
