// Features page hero entrance (GSAP)
(() => {
  if (!document.documentElement.classList.contains('motion') || !window.gsap) return;
  const plain = document.querySelector('.fhero--plain'); // on Services it sits mid-page: play on scroll
  gsap.timeline({ delay: plain ? 0 : 0.15, defaults: { ease: 'expo.out' }, scrollTrigger: plain ? { trigger: plain, start: 'top 75%', once: true } : undefined })
    .from('.fhero .crumbs', { y: 10, autoAlpha: 0, duration: 0.8 })
    .from('.fhero__copy > *', { y: 30, autoAlpha: 0, filter: 'blur(6px)', duration: 1.1, stagger: 0.1 }, 0.1)
    .from('.fhero__img', { scale: 0.92, autoAlpha: 0, duration: 1.4 }, 0.3)
    .from('.fhero__card', { y: -30, x: -20, autoAlpha: 0, duration: 1.1 }, 0.7)
    .from('.fhero__how', { y: 20, autoAlpha: 0, duration: 1 }, 0.85);
  // floating card bobs gently; image drifts on scroll
  gsap.to('.fhero__card', { y: -8, duration: 3, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.8 });
  gsap.to('.fhero__img img', { yPercent: 6, scale: 1.05, ease: 'none',
    scrollTrigger: { trigger: '.fhero', start: 'top top', end: 'bottom top', scrub: true } });
  // count the 1.2m up
  const n = document.querySelector('.fhero__stat-num'), o = { v: 0 }; if (!n) return;
  gsap.to(o, { v: 1.2, duration: 1.6, delay: 0.9, ease: 'power3.out', onUpdate: () => { n.textContent = o.v.toFixed(1) + 'm'; } });
})();
