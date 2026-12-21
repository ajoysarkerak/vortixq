// Integration Details: entrance + related-card stagger
(() => {
  if (!document.documentElement.classList.contains('motion') || !window.gsap) return;
  gsap.timeline({ delay: 0.15, defaults: { ease: 'expo.out' } })
    .from('.intd .crumbs', { y: 10, autoAlpha: 0, duration: 0.8 })
    .from('.intd__logo', { scale: 0.9, autoAlpha: 0, duration: 1.2 }, 0.1)
    .from('.intd__intro > *', { y: 24, autoAlpha: 0, duration: 1, stagger: 0.1 }, 0.2);
  gsap.from('.intd__body > *', { y: 20, autoAlpha: 0, duration: 0.9, stagger: 0.04, ease: 'expo.out', scrollTrigger: { trigger: '.intd__body', start: 'top 85%' } });
  gsap.from('.intd__related .intg-card, .intd__related-head', { y: 36, autoAlpha: 0, duration: 1, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: '.intd__related', start: 'top 85%' } });
})();
