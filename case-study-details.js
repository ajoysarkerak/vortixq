// Case Study Details: hero entrance (other parts animate via about.js / service-details.js)
(() => {
  if (!document.documentElement.classList.contains('motion') || !window.gsap) return;
  gsap.from('.csd__hero', { y: 30, scale: 0.97, autoAlpha: 0, duration: 1.3, delay: 0.25, ease: 'expo.out' });
})();
