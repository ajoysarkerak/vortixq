// Password-reset flow: forgot (email + code), change password, success. No auth backend yet; email is passed between steps in sessionStorage.
(() => {
  const page = document.querySelector('.signin-page').classList;
  const status = document.querySelector('.signin__status');
  const say = t => { if (status) status.textContent = t; };
  const mask = e => e.replace(/^(.{1,6})[^@]*@/, '$1*@');

  // show / hide password buttons
  document.querySelectorAll('.login__eye').forEach(eye => eye.addEventListener('click', () => {
    const input = eye.parentElement.querySelector('input'), show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    eye.setAttribute('aria-pressed', String(show));
    eye.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    eye.firstElementChild.src = `assets/signin/${show ? 'eye' : 'eye-off'}.svg`;
  }));
  document.addEventListener('input', e => e.target.closest('.signin__input, .fp__boxes')?.classList.remove('is-invalid'));

  if (page.contains('auth-forgot')) {
    const form = document.querySelector('.fp__form'), email = form.email, send = form.querySelector('.fp__send');
    const boxes = [...form.querySelectorAll('.fp__boxes input')], timer = form.querySelector('.fp__timer'), again = form.querySelector('.fp__again');
    const saved = sessionStorage.getItem('vq-register-email') || localStorage.getItem('vq-remember-email');
    if (saved) email.value = saved;
    let left = 30, tick;
    const run = () => {
      clearInterval(tick); left = 30; timer.hidden = false; again.hidden = true; timer.querySelector('b').textContent = '30s';
      tick = setInterval(() => { left--; timer.querySelector('b').textContent = `${left}s`; if (left <= 0) { clearInterval(tick); timer.hidden = true; again.hidden = false; } }, 1000);
    };
    const validEmail = () => { const ok = email.value.trim() && email.checkValidity(); email.parentElement.classList.toggle('is-invalid', !ok); return ok; };
    send.addEventListener('click', () => {
      if (!validEmail()) { say('Please enter a valid email address.'); email.focus(); return; }
      sessionStorage.setItem('vq-register-email', email.value.trim());
      say(`Code sent to ${mask(email.value.trim())}. (Demo: any 6 digits work.)`);
      run(); boxes[0].focus();
    });
    again.addEventListener('click', () => send.click());
    boxes.forEach((b, i) => {
      b.addEventListener('input', () => { b.value = b.value.replace(/\D/g, '').slice(-1); if (b.value && boxes[i + 1]) boxes[i + 1].focus(); });
      b.addEventListener('keydown', e => { if (e.key === 'Backspace' && !b.value && boxes[i - 1]) boxes[i - 1].focus(); });
      b.addEventListener('paste', e => { const d = (e.clipboardData.getData('text').match(/\d/g) || []).slice(0, 6); if (!d.length) return; e.preventDefault(); d.forEach((n, k) => boxes[k] && (boxes[k].value = n)); boxes[Math.min(d.length, 5)].focus(); });
    });
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!validEmail()) { say('Please enter a valid email address.'); email.focus(); return; }
      if (boxes.some(b => !b.value)) { boxes[0].parentElement.classList.add('is-invalid'); say('Please enter the 6-digit code.'); boxes.find(b => !b.value).focus(); return; }
      sessionStorage.setItem('vq-register-email', email.value.trim());
      location.href = 'reset-password.html';
    });
  }

  if (page.contains('auth-reset')) {
    const form = document.querySelector('.rp__form'), a = form['new-password'], b = form['confirm-password'], agree = form.agree;
    agree.addEventListener('change', () => agree.closest('label').classList.remove('is-invalid'));
    form.addEventListener('submit', e => {
      e.preventDefault();
      const short = a.value.length < 8, diff = a.value !== b.value;
      a.parentElement.classList.toggle('is-invalid', short);
      b.parentElement.classList.toggle('is-invalid', !short && diff);
      agree.closest('label').classList.toggle('is-invalid', !agree.checked);
      if (short) { say('Use at least 8 characters.'); a.focus(); return; }
      if (diff) { say('The two passwords don’t match.'); b.focus(); return; }
      if (!agree.checked) { say('Please agree to the Terms & Conditions.'); return; }
      location.href = 'password-changed.html';
    });
  }

  if (page.contains('auth-done')) {
    const e = sessionStorage.getItem('vq-register-email');
    if (e) document.querySelector('.done__mail').textContent = mask(e);
  }

  if (!document.documentElement.classList.contains('motion') || !window.gsap) return;
  gsap.from('.signin__card', { y: 40, autoAlpha: 0, duration: 1.1, delay: 0.2, ease: 'expo.out', clearProps: 'transform,opacity,visibility' });
  gsap.from('.signin__head > *, .signin__field, .fp__send, .fp__code > *, .rp__agree, .signin__continue, .done__back', { y: 18, autoAlpha: 0, duration: 0.8, delay: 0.35, stagger: 0.05, ease: 'expo.out', clearProps: 'transform,opacity,visibility' });
  gsap.from('.done__art', { scale: 0.6, rotate: -8, autoAlpha: 0, duration: 1, delay: 0.4, ease: 'back.out(1.8)', clearProps: 'transform,opacity,visibility' });
})();
