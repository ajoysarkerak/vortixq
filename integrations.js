// Integrations: live search over names and tags + staggered card entrance
(() => {
  const input = document.querySelector('.intg-search input');
  const cards = [...document.querySelectorAll('.intg-card')];
  const empty = document.querySelector('.intg__empty');
  input && input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase(); let shown = 0;
    cards.forEach(c => { const hit = !q || c.textContent.toLowerCase().includes(q); c.hidden = !hit; shown += hit; });
    empty.hidden = shown > 0;
  });
  if (!document.documentElement.classList.contains('motion') || !window.gsap) return;
  gsap.timeline({ delay: 0.15, defaults: { ease: 'expo.out' } })
    .from('.intg .crumbs', { y: 10, autoAlpha: 0, duration: 0.8 })
    .from('.intg__head > *', { y: 28, autoAlpha: 0, filter: 'blur(6px)', duration: 1.1, stagger: 0.12 }, 0.1);
  gsap.set(cards, { autoAlpha: 0 });
  ScrollTrigger.batch(cards, { start: 'top 90%', once: true,
    onEnter: b => gsap.fromTo(b, { y: 36, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, stagger: 0.08, ease: 'expo.out', clearProps: 'transform,opacity,visibility' }) });
})();
