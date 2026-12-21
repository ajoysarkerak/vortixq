// Service Details page: entrance + reveals (GSAP)
(() => {
  if (!document.documentElement.classList.contains('motion') || !window.gsap) return;
  gsap.timeline({ delay: 0.15, defaults: { ease: 'expo.out' } })
    .from('.sd .crumbs', { y: 10, autoAlpha: 0, duration: 0.8 })
    .from('.sd__hero-img', { y: 30, scale: 0.97, autoAlpha: 0, duration: 1.3 }, 0.1)
    .from('.sd__side > *', { x: 30, autoAlpha: 0, duration: 1.1, stagger: 0.12 }, 0.25)
    .from('.sd-banner__person', { y: 40, autoAlpha: 0, duration: 1.2 }, 0.8)
    .from('.sd-banner__quality, .sd-banner__clients', { scale: 0.6, autoAlpha: 0, duration: 0.9, stagger: 0.12, ease: 'back.out(2)' }, 1.1);
  gsap.to('.sd-banner__home', { y: -8, rotate: -24, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  gsap.to('.sd-banner__puzzle', { y: 8, rotate: 52, duration: 3.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  gsap.utils.toArray('.sd__article > *:not(.sd__hero-img):not(.bd__hero)').forEach(el => gsap.from(el, { y: 24, autoAlpha: 0, duration: 1, ease: 'expo.out',
    scrollTrigger: { trigger: el, start: 'top 90%', once: true } }));
  gsap.from('.offer__band > *:not(.offer__pattern)', { y: 30, autoAlpha: 0, duration: 1.1, stagger: 0.15, ease: 'expo.out',
    scrollTrigger: { trigger: '.offer__band', start: 'top 80%', once: true } });
})();
