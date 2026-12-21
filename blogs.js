// All Blogs page: stagger posts in as they scroll into view; filter by the search box
(() => {
  const input = document.querySelector('.blog-search input');
  const posts = [...document.querySelectorAll('.post')];
  input && input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    posts.forEach(p => { p.hidden = q && !p.textContent.toLowerCase().includes(q); });
  });
  if (!document.documentElement.classList.contains('motion') || !window.gsap) return;
  posts.forEach(p => gsap.from(p.children, { y: 30, autoAlpha: 0, duration: 1.1, stagger: 0.12, ease: 'expo.out',
    scrollTrigger: { trigger: p, start: 'top 88%', once: true } }));
  gsap.from('.pager > *', { y: 16, autoAlpha: 0, duration: 0.8, stagger: 0.05, ease: 'back.out(2)',
    scrollTrigger: { trigger: '.pager', start: 'top 92%', once: true } });
})();
