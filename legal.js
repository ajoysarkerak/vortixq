// Legal pages: highlight the section in view in the side contents list
(() => {
  const links = [...document.querySelectorAll('.legal__toc a')];
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) links.forEach(a => a.classList.toggle('is-active', a.hash === '#' + e.target.id)); }), { rootMargin: '-30% 0px -60% 0px' });
  document.querySelectorAll('.legal__article section').forEach(s => io.observe(s));
})();
