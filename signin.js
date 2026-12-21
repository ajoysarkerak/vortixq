// Sign In page: email check and placeholder messages (no auth backend is wired yet)
(() => {
  const form = document.querySelector('.signin__form'), input = form.email, box = input.parentElement, status = form.querySelector('.signin__status');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const ok = input.value.trim() && input.checkValidity();
    box.classList.toggle('is-invalid', !ok);
    if (ok) { sessionStorage.setItem('vq-register-email', input.value.trim()); location.href = 'login.html'; return; }
    status.textContent = 'Please enter a valid email address.';
    if (!ok) input.focus();
  });
  input.addEventListener('input', () => box.classList.remove('is-invalid'));
  document.querySelectorAll('[data-provider]').forEach(b => b.addEventListener('click', () => { status.textContent = `${b.dataset.provider} sign-in isn't connected yet.`; }));

  if (!document.documentElement.classList.contains('motion') || !window.gsap) return;
  gsap.from('.signin__card', { y: 40, autoAlpha: 0, duration: 1.1, delay: 0.2, ease: 'expo.out', clearProps: 'transform,opacity,visibility' });
  gsap.from('.signin__head > *, .signin__field, .signin__continue, .signin__or, .signin__social button, .signin__legal', { y: 18, autoAlpha: 0, duration: 0.8, delay: 0.35, stagger: 0.05, ease: 'expo.out', clearProps: 'transform,opacity,visibility' });
})();
