// Services page: hero entrance + card reveals (GSAP)
(() => {
  if (!document.documentElement.classList.contains('motion') || !window.gsap) return;
  gsap.timeline({ delay: 0.15, defaults: { ease: 'expo.out' } })
    .from('.shero .crumbs', { y: 10, autoAlpha: 0, duration: 0.8 })
    .from('.shero__title', { y: 30, autoAlpha: 0, filter: 'blur(6px)', duration: 1.2 }, 0.1);
})();
