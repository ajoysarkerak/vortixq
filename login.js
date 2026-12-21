// Welcome Back sign-in: show/hide password, remember-me email, client-side checks (no auth backend yet)
(() => {
  const form = document.querySelector('.login__form'), status = form.querySelector('.signin__status');
  const email = form.email, pass = form.password, eye = form.querySelector('.login__eye');
  const saved = localStorage.getItem('vq-remember-email') || sessionStorage.getItem('vq-register-email');
  if (saved) { email.value = saved; form.remember.checked = !!localStorage.getItem('vq-remember-email'); }
  eye.addEventListener('click', () => {
    const show = pass.type === 'password';
    pass.type = show ? 'text' : 'password';
    eye.setAttribute('aria-pressed', String(show));
    eye.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    eye.firstElementChild.src = `assets/signin/${show ? 'eye' : 'eye-off'}.svg`;
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const badEmail = !email.value.trim() || !email.checkValidity(), badPass = !pass.value;
    email.parentElement.classList.toggle('is-invalid', badEmail);
    pass.parentElement.classList.toggle('is-invalid', badPass);
    if (badEmail || badPass) { status.textContent = badEmail ? 'Please enter a valid email address.' : 'Please enter your password.'; (badEmail ? email : pass).focus(); return; }
    if (form.remember.checked) localStorage.setItem('vq-remember-email', email.value.trim()); else localStorage.removeItem('vq-remember-email');
    status.textContent = "Sign-in isn't connected yet, but your details look good.";
  });
  form.addEventListener('input', e => e.target.closest('.signin__input')?.classList.remove('is-invalid'));
  document.querySelectorAll('[data-provider]').forEach(b => b.addEventListener('click', () => { status.textContent = `${b.dataset.provider} sign-in isn't connected yet.`; }));

  if (!document.documentElement.classList.contains('motion') || !window.gsap) return;
  gsap.from('.signin__card', { y: 40, autoAlpha: 0, duration: 1.1, delay: 0.2, ease: 'expo.out', clearProps: 'transform,opacity,visibility' });
  gsap.from('.signin__head > *, .signin__field, .signin__continue, .signin__or, .signin__social button, .signin__legal', { y: 18, autoAlpha: 0, duration: 0.8, delay: 0.35, stagger: 0.05, ease: 'expo.out', clearProps: 'transform,opacity,visibility' });
})();
