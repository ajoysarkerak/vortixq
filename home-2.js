// Home 2 interactions: prompt box, logo marquee, story slider, pricing toggle, FAQ, newsletter.
(() => {
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- Logo marquee: repeat the set so it loops without a gap on wide screens ----
  const logos = $('.h2-logos__track'), set = [...logos.children];
  for (let k = 0; k < 3; k++) set.forEach(l => { const c = l.cloneNode(true); c.setAttribute('aria-hidden', 'true'); logos.append(c); });

  // ---- Prompt box ----
  const prompt = $('.h2-prompt'), text = $('textarea', prompt);
  prompt.addEventListener('submit', e => {
    e.preventDefault();
    if (!text.value.trim()) { text.focus(); return; }
    location.href = 'signin.html'; // point this at your own generator
  });
  $('[data-web]').addEventListener('click', e => { const b = e.currentTarget; b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); });
  $('input[type="file"]', prompt).addEventListener('change', e => {
    const f = e.target.files[0], l = e.target.parentElement;
    l.classList.toggle('has-file', !!f); l.title = f ? f.name : 'Attach a file';
  });
  const mic = $('[data-mic]'), Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Speech) { mic.disabled = true; mic.title = 'Voice input is not available in this browser'; }
  else {
    let rec;
    mic.addEventListener('click', () => {
      if (rec) { rec.stop(); return; }
      rec = new Speech();
      mic.setAttribute('aria-pressed', 'true');
      rec.onresult = e => { text.value = `${text.value} ${e.results[0][0].transcript}`.trim(); };
      rec.onend = () => { rec = null; mic.setAttribute('aria-pressed', 'false'); };
      rec.start();
    });
  }

  // ---- Stories: swipe, arrow keys or dots; starts on the second one ----
  const track = $('.h2-quotes__track'), cards = [...track.children], dots = $('.h2-dots');
  const centre = c => c.offsetLeft - track.offsetLeft - (track.clientWidth - c.offsetWidth) / 2;
  let now = 1;
  cards.forEach((c, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.setAttribute('aria-label', `Story ${i + 1}`);
    b.addEventListener('click', () => go(i));
    dots.append(b);
  });
  const mark = i => { now = i; [...dots.children].forEach((d, k) => d.setAttribute('aria-current', k === i)); };
  const go = (i, smooth = !calm) => track.scrollTo({ left: centre(cards[i]), behavior: smooth ? 'smooth' : 'auto' });
  track.addEventListener('scroll', () => {
    const d = cards.map(c => Math.abs(centre(c) - track.scrollLeft));
    mark(d.indexOf(Math.min(...d)));
  }, { passive: true });
  track.addEventListener('keydown', e => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (step) { e.preventDefault(); go(Math.max(0, Math.min(cards.length - 1, now + step))); }
  });
  mark(now); go(now, false);
  addEventListener('resize', () => go(now, false));

  // ---- Pricing: yearly takes 20% off ----
  const billing = $('.h2-billing button');
  billing.addEventListener('click', () => {
    const yearly = billing.getAttribute('aria-checked') !== 'true';
    billing.setAttribute('aria-checked', yearly);
    $$('[data-monthly]').forEach(p => { p.textContent = `$${Math.round(p.dataset.monthly * (yearly ? 0.8 : 1))}`; });
  });

  // ---- FAQ: one answer open at a time ----
  const faqs = $$('.h2-qa');
  faqs.forEach(q => $('button', q).addEventListener('click', () => {
    const open = !q.classList.contains('is-open');
    faqs.forEach(f => { const on = f === q && open; f.classList.toggle('is-open', on); $('button', f).setAttribute('aria-expanded', on); });
  }));

  // ---- Newsletter: check the email, then confirm (connect your own service here) ----
  const news = $('.h2-news'), mail = $('input', news), field = $('.h2-news__field'), send = $('button', news);
  news.addEventListener('submit', e => {
    e.preventDefault();
    if (!mail.value.trim() || !mail.checkValidity()) { field.classList.add('is-invalid'); mail.placeholder = 'Enter a valid email'; mail.focus(); return; }
    mail.value = ''; mail.placeholder = 'Thanks for subscribing!'; send.textContent = 'Subscribed ✓'; send.disabled = true;
  });
  mail.addEventListener('input', () => field.classList.remove('is-invalid'));
})();
