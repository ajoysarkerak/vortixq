// Contact page: client-side form check and confirmation (no backend is wired yet)
(() => {
  const form = document.querySelector('.contact__form'), status = form.querySelector('.contact__status');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const req = [form.name, form.email];
    req.forEach(i => i.classList.toggle('is-invalid', !i.value.trim() || (i.type === 'email' && !i.checkValidity())));
    const bad = req.find(i => i.classList.contains('is-invalid'));
    if (bad) { status.textContent = 'Please add your name and a valid email.'; bad.focus(); return; }
    status.textContent = `Thanks, ${form.name.value.trim().split(' ')[0]}! We'll get back to you soon.`;
    form.reset();
  });
  form.addEventListener('input', e => e.target.classList.remove('is-invalid'));

  if (!document.documentElement.classList.contains('motion') || !window.gsap) return;
  gsap.from('.pr-crumbs', { y: 10, autoAlpha: 0, duration: 0.8, delay: 0.15, ease: 'expo.out' });
  gsap.from('.contact__card', { y: 40, autoAlpha: 0, duration: 1.1, delay: 0.2, ease: 'expo.out', clearProps: 'transform,opacity,visibility' });
  gsap.from('.contact__intro > *, .field, .contact__subject, .contact__msg, .contact__submit', { y: 24, autoAlpha: 0, duration: 0.9, delay: 0.35, stagger: 0.06, ease: 'expo.out', clearProps: 'transform,opacity,visibility' });
  gsap.from('.contact__stat, .contact__mail', { scale: 0.85, autoAlpha: 0, duration: 0.9, delay: 0.8, stagger: 0.15, ease: 'back.out(1.6)', clearProps: 'transform,opacity,visibility' });
})();
