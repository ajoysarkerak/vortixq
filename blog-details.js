// Blog Details: Share button uses the native share sheet when available, else copies the link
(() => {
  const btn = document.querySelector('.bd__share');
  btn && btn.addEventListener('click', async () => {
    const data = { title: document.title, url: location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(location.href); const t = btn.firstChild.textContent; btn.firstChild.textContent = 'Link copied '; setTimeout(() => btn.firstChild.textContent = t, 1800); }
    } catch (e) { /* dismissed */ }
  });
  if (!document.documentElement.classList.contains('motion') || !window.gsap) return;
  gsap.from('.bd__hero', { y: 30, scale: 0.97, autoAlpha: 0, duration: 1.3, delay: 0.25, ease: 'expo.out' });
})();
