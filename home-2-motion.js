// Home 2 motion: hero light beams, living prompt box, integrations network.
// Runs only with GSAP and when the visitor has not asked for reduced motion;
// without it the page simply shows the finished, still design.
(() => {
  if (!document.documentElement.classList.contains('motion') || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const TAU = Math.PI * 2;

  // ---------- Shared helpers ----------
  // Turn "x,y x,y ..." into a smooth curve that can be read by distance.
  const curve = str => {
    const p = str.split(' ').map(q => q.split(',').map(Number)), pts = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
      for (let k = 0; k < 8; k++) {
        const t = k / 8;
        pts.push([0, 1].map(n => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t)));
      }
    }
    pts.push(p[p.length - 1]);
    return measure(pts);
  };
  const measure = pts => {
    const at = [0];
    for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const size = at[at.length - 1];
    const point = d => {
      if (d <= 0) return pts[0];
      if (d >= size) return pts[pts.length - 1];
      let lo = 0, hi = at.length - 1;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (at[m] <= d) lo = m; else hi = m; }
      const t = (d - at[lo]) / (at[hi] - at[lo] || 1);
      return [pts[lo][0] + (pts[hi][0] - pts[lo][0]) * t, pts[lo][1] + (pts[hi][1] - pts[lo][1]) * t];
    };
    return { pts, size, point };
  };
  // A light with a tapering tail, its head at distance `head` along the curve.
  const comet = (c, path, head, tail, width, rgb, alpha, core) => {
    const steps = 18;
    c.lineCap = 'round';
    for (let i = 0; i < steps; i++) {
      const a = head - tail * (1 - i / steps), b = head - tail * (1 - (i + 1) / steps);
      if (b <= 0 || a >= path.size) continue;
      const t = (i + 1) / steps, p = path.point(a), q = path.point(b);
      c.strokeStyle = `rgba(${rgb},${alpha * t * t})`; c.lineWidth = width * (0.35 + 0.65 * t);
      c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke();
    }
    if (head > 0 && head < path.size) {
      const [x, y] = path.point(head), r = width * 5, g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(${core || rgb},${alpha})`); g.addColorStop(0.22, `rgba(${rgb},${alpha * 0.6})`); g.addColorStop(1, `rgba(${rgb},0)`);
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    }
  };
  // A canvas that fills its box, stays sharp, and rests while off screen.
  const stage = (box, draw, before, pad = 0) => {
    const cv = document.createElement('canvas'), c = cv.getContext('2d');
    cv.className = 'h2-stage'; cv.setAttribute('aria-hidden', 'true');
    if (pad) cv.style.cssText = `inset:${-pad}px;width:calc(100% + ${pad * 2}px);height:calc(100% + ${pad * 2}px)`;
    box.insertBefore(cv, before || null);
    let w = 0, h = 0, k = 1, raf = 0, last = 0, seen = false, time = 0;
    const frame = now => {
      raf = seen ? requestAnimationFrame(frame) : 0;
      const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now; time += dt;
      c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, w + pad * 2, h + pad * 2); c.translate(pad, pad);
      draw(c, w, h, time, dt);
    };
    new ResizeObserver(() => {
      w = box.clientWidth; h = box.clientHeight; k = Math.min(devicePixelRatio || 1, 2);
      cv.width = Math.round((w + pad * 2) * k); cv.height = Math.round((h + pad * 2) * k);
    }).observe(box);
    new IntersectionObserver(([e]) => {
      seen = e.isIntersecting; box.classList.toggle('is-resting', !seen);
      if (seen && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
    }).observe(box);
  };

  // ---------- 1. Hero light beams ----------
  // Traced from hero.jpg (measured on a 2576 x 1231 grid), so light runs exactly on the dashes.
  const beams = [
    '1030,5 1002,36 961,76 916,115 861,160 787,215 706,275 623,333 540,390 460,449 383,509 303,578 245,635',
    '1079,5 1039,54 977,121 911,183 839,247 768,309 698,370 633,430 577,485 529,539 483,595 437,659 407,707',
    '1125,9 1103,43 1065,94 1009,163 944,238 881,309 823,377 775,440 734,499 700,560 670,620 640,690 619,745',
    '1180,1 1150,58 1105,134 1061,204 1017,274 977,343 941,410 913,476 893,541 877,604 866,664 858,726 854,770',
    '1229,0 1206,59 1174,140 1143,217 1113,299 1092,373 1080,433 1076,488 1077,548 1081,611 1089,679 1102,760 1114,820',
    '1279,0 1267,67 1250,157 1238,234 1231,306 1230,373 1235,436 1246,497 1265,563 1288,631 1315,698 1347,767 1371,817',
    '1330,0 1329,58 1331,138 1336,216 1348,297 1368,376 1396,454 1433,527 1470,590 1508,649 1545,701 1583,751 1611,784',
    '1383,0 1391,52 1406,122 1425,189 1449,256 1480,325 1520,398 1567,468 1618,534 1671,595 1723,649 1774,699 1812,733',
    '1434,2 1452,50 1481,118 1515,185 1552,247 1594,308 1638,366 1685,420 1733,472 1782,518 1834,566 1888,611 1926,640'
  ].map(curve);
  const rays = [[625, 330, 930, 785, 490, 860], [945, 735, 830, 1107, 985, 780], [1433, 1545, 800, 1592, 1800, 830], [1755, 2020, 885, 1915, 2190, 950]];
  const hero = $('.h2-hero');
  if (hero) {
    const rnd = gsap.utils.random, mouse = { x: 0, y: 0, a: 0 }, intro = { v: 0 };
    const lights = beams.map((b, i) => ({ b, d: -140 - Math.abs(i - 4) * 70, v: rnd(330, 430) }))
      .concat(beams.map(b => ({ b, d: -rnd(1100, 2600), v: rnd(190, 300) })));
    const motes = Array.from({ length: 26 }, () => ({ i: Math.floor(rnd(0, 8)), m: Math.random(), u: Math.random(), v: rnd(0.035, 0.085), r: rnd(1.2, 2.8), p: rnd(0, TAU) }));
    gsap.to(intro, { v: 1, duration: 2.2, ease: 'power2.out' });
    if (matchMedia('(hover: hover)').matches) {
      hero.addEventListener('pointermove', e => {
        const r = hero.getBoundingClientRect();
        gsap.to(mouse, { x: e.clientX - r.left, y: e.clientY - r.top, a: 1, duration: 0.7, ease: 'power3.out', overwrite: true });
      });
      hero.addEventListener('pointerleave', () => gsap.to(mouse, { a: 0, duration: 0.8, overwrite: true }));
    }
    const line = (c, pts) => pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    stage(hero, (c, w, h, t, dt) => {
      // Same fit as "background: center / cover"
      const s = Math.max(w / 2576, h / 1231), ox = (w - 2576 * s) / 2, oy = (h - 1231 * s) / 2;
      c.translate(ox, oy); c.scale(s, s);
      c.globalCompositeOperation = 'lighter';

      // Silk: waves of violet light roll down each ribbon
      for (let i = 3; i < 8; i++) {
        const a = beams[i].pts, b = beams[i + 1].pts, g = c.createLinearGradient(0, 0, 0, 640);
        for (let n = 0; n <= 10; n++) {
          const y = n / 10, wave = Math.pow(0.5 + 0.5 * Math.sin(y * 7 - t * 1.15 + i * 1.3), 3);
          g.addColorStop(y, `rgba(${150 + i * 9},52,255,${(0.06 + 0.42 * wave) * Math.pow(1 - y, 1.5) * intro.v})`);
        }
        c.fillStyle = g; c.beginPath(); line(c, a);
        for (let n = b.length - 1; n >= 0; n--) c.lineTo(b[n][0], b[n][1]);
        c.closePath(); c.fill();
      }

      // Rays rising from the floor
      rays.forEach((r, i) => {
        const g = c.createLinearGradient(0, 1231, 0, Math.max(r[2], r[5]) + 10);
        g.addColorStop(0, `rgba(96,84,255,${(0.1 + 0.16 * (0.5 + 0.5 * Math.sin(t * 0.8 + i * 1.7))) * intro.v})`); g.addColorStop(1, 'rgba(96,84,255,0)');
        c.fillStyle = g; c.beginPath(); c.moveTo(r[0], 1231); c.lineTo(r[1], r[2]); c.lineTo(r[4], r[5]); c.lineTo(r[3], 1231); c.fill();
      });

      // Lines near the pointer wake up
      if (mouse.a > 0.01) {
        const x = (mouse.x - ox) / s, y = (mouse.y - oy) / s, g = c.createRadialGradient(x, y, 0, x, y, 420);
        g.addColorStop(0, `rgba(214,120,255,${0.75 * mouse.a})`); g.addColorStop(1, 'rgba(214,120,255,0)');
        c.strokeStyle = g; c.lineWidth = 2.4;
        beams.forEach(b => { c.beginPath(); line(c, b.pts); c.stroke(); });
      }

      // Dust carried by the light
      motes.forEach(m => {
        m.u += m.v * dt; if (m.u > 1) { m.u = 0; m.i = Math.floor(rnd(0, 8)); m.m = Math.random(); }
        const a = beams[m.i], b = beams[m.i + 1], p = a.point(m.u * a.size), q = b.point(m.u * b.size);
        c.fillStyle = `rgba(214,190,255,${Math.sin(m.u * Math.PI) * (0.45 + 0.35 * Math.sin(t * 2.2 + m.p)) * intro.v})`;
        c.beginPath(); c.arc(p[0] + (q[0] - p[0]) * m.m, p[1] + (q[1] - p[1]) * m.m, m.r, 0, TAU); c.fill();
      });

      // Comets on the dashed lines
      lights.forEach(l => {
        l.d += l.v * dt;
        if (l.d > l.b.size + 320) { l.d = -rnd(80, 1500); l.v = rnd(190, 400); }
        const fade = 1 - Math.max(0, Math.min(1, l.d / l.b.size)) ** 3;
        comet(c, l.b, l.d, 300, 4, '222,92,255', 0.95 * fade, '255,240,255');
      });
    }, hero.firstChild);
  }

  // ---------- 2. Prompt box ----------
  const prompt = $('.h2-prompt');
  if (prompt) {
    const text = $('textarea', prompt), stars = $('.h2-generate img', prompt), go = $('.h2-generate', prompt);
    const first = text.placeholder;
    const ideas = [first, 'Write a launch post for our new AI feature', 'Turn this week’s notes into a newsletter', 'Draft 5 ad headlines for busy founders'];
    prompt.classList.add('is-alive');
    gsap.timeline({ delay: 0.25 })
      .from(prompt, { y: 70, rotationX: -18, scale: 0.94, autoAlpha: 0, transformPerspective: 1100, transformOrigin: '50% 0%', duration: 1.3, ease: 'expo.out', clearProps: 'all' })
      .from($$('.h2-prompt__row > *', prompt), { scale: 0.5, autoAlpha: 0, duration: 0.7, ease: 'back.out(2)', stagger: 0.08, clearProps: 'all' }, 0.55)
      .from('.h2-logos', { y: 24, autoAlpha: 0, duration: 1, ease: 'expo.out', clearProps: 'all' }, 0.7);

    // Types example prompts until the visitor starts writing
    const wait = s => new Promise(r => gsap.delayedCall(s, r));
    const idle = () => document.activeElement !== text && !text.value;
    const quiet = async () => { while (!idle() || prompt.closest('.is-resting')) await wait(0.4); };
    text.addEventListener('focus', () => { text.placeholder = first; });
    const show = async str => {
      for (let n = 1; n <= str.length; n++) {
        if (!idle()) return false;
        text.placeholder = str.slice(0, n) + (n < str.length ? '|' : ''); await wait(str[n - 1] === ' ' ? 0.075 : gsap.utils.random(0.028, 0.065));
      }
      return true;
    };
    (async () => {
      await wait(3.4);
      for (let i = 1; ; i = (i + 1) % ideas.length) {
        await quiet();
        for (let s = text.placeholder; s.length > 1 && idle(); s = s.slice(0, -2)) { text.placeholder = s.slice(0, -2) + '|'; await wait(0.018); }
        if (await show(ideas[i])) {
          // Idea complete: the button answers with a spark
          gsap.fromTo(stars, { rotation: 0, scale: 1 }, { keyframes: [{ rotation: 90, scale: 1.45, duration: 0.35, ease: 'power2.out' }, { rotation: 180, scale: 1, duration: 0.6, ease: 'back.out(2.5)' }] });
          go.classList.remove('is-spark'); void go.offsetWidth; go.classList.add('is-spark');
        } else text.placeholder = first;
        await wait(2.8);
      }
    })();
  }

  // ---------- 3. Integrations network ----------
  // x, y: centre of each app on the 552 x 383 artwork; halo: its dashed ring; wire: the dashed line from the hub.
  const apps = {
    1: { x: 80.6, y: 319.5, halo: 53, rgb: '251,131,81', wire: '239.1,215.5 237.2,229.7 232.3,241.5 224.7,251.8 214.9,260 203.5,265.5 191,268.2 178.3,269 166,272.4 154.9,278.7 145.6,287.4 138.7,298.1 134.5,310.2 133.3,321.3' },
    2: { x: 492.6, y: 227.5, halo: 53, rgb: '126,87,240', wire: '335.6,227.1 336.6,216.2 340.5,204.4 347.1,193.9 356.2,185.4 367.1,179.5 379.1,176.3 391.6,176 404.1,178.7 415.6,184.2 425.3,192.4 432.9,202.7 437.8,214.5 439.7,228.7' },
    3: { x: 494.7, y: 98.6, halo: 53, rgb: '79,158,145', wire: '314.6,117.3 323.8,110.8 335.1,104.6 347,100 359.5,97 372.3,95.6 385.2,95.8 397.9,97.8 410.2,101.3 422,106.5 432.9,113.2 442.9,121.3 452.7,131.9' },
    4: { x: 384.1, y: 324.8, halo: 37.6, rgb: '0,122,255', wire: '263,245.3 274.4,246.1 287.1,248.8 299.1,253.6 310.3,260.2 320.4,268.4 329,278.1 336,289 341.2,300.9 344.5,313.5 345.8,328' },
    5: { x: 226.7, y: 324.8, halo: 37.6, rgb: '79,70,229', wire: '345.8,245.3 331.2,246.6 318.6,249.8 306.8,255.1 295.8,262.1 286.1,270.7 277.9,280.7 271.3,291.9 266.6,304 263.8,316.7 263,328' },
    6: { x: 220.9, y: 54.6, halo: 53, rgb: '255,121,23', wire: '272,160.3 270,146 265.1,134.3 257.6,124 247.8,115.8 236.3,110.2 219.1,107.4' },
    7: { x: 365.9, y: 45.7, halo: 37.6, rgb: '60,200,200', wire: '249.5,146.6 260.9,145.8 273.6,142.5 285.2,136.6 295.4,128.5 303.9,118.6 310.9,107.5 316.4,95.6 320.8,83.3 324.2,70.7 326.7,57.8 328.7,43.3' },
    8: { x: 143.5, y: 218.8, halo: 37.6, rgb: '60,180,235', wire: '' },
    9: { x: 56.4, y: 143.9, halo: 53, rgb: '249,115,22', wire: '236.2,149.3 223.7,142 211.7,137.1 199.2,133.8 186.3,132.2 173.3,132.3 160.5,134 148,137.4 136.1,142.4 124.9,148.9 114.6,156.9 105.5,166.1 98.6,175.1' }
  };
  const orbit = $('.h2-orbit');
  if (orbit) {
    const HUB = { x: 293.3, y: 193.1, r: 76.4 }, els = $$('.h2-node', orbit), hub = $('.h2-hub', orbit), mark = $('.logo__mark', orbit), lines = $('.h2-orbit__lines', orbit);
    const pulses = [], rings = [];
    // Each light leaves the hub, follows the wire, then circles the app's ring.
    const list = els.map(el => {
      const a = apps[el.dataset.node], wire = a.wire ? curve(a.wire).pts : [[a.x + a.halo, a.y - 6], [a.x + a.halo, a.y]];
      const n = wire.length, end = wire[n - 1], prev = wire[n - 2], start = Math.atan2(end[1] - a.y, end[0] - a.x);
      const turn = Math.sign((end[0] - a.x) * (end[1] - prev[1]) - (end[1] - a.y) * (end[0] - prev[0])) || 1;
      const loop = Array.from({ length: 44 }, (_, i) => { const g = start + turn * (i + 1) / 44 * 5.4; return [a.x + Math.cos(g) * a.halo, a.y + Math.sin(g) * a.halo]; });
      return { ...a, el, art: $('img', el), out: measure(wire.concat(loop)), back: a.wire && measure([...wire].reverse()), reach: measure(wire).size, r: a.halo * 0.76 };
    });
    const ring = (x, y, r, grow, rgb, power) => rings.push({ x, y, r, grow, rgb, power, t: 0 });
    const send = n => pulses.push({ n, path: n.out, d: 0, out: true });
    const land = n => {
      ring(n.x, n.y, n.r, 24, n.rgb, 0.55);
      gsap.fromTo(n.art, { scale: 1 }, { keyframes: [{ scale: 1.13, duration: 0.18, ease: 'power2.out' }, { scale: 1, duration: 0.9, ease: 'elastic.out(1,0.4)' }], overwrite: 'auto' });
    };
    let live = false, next = 0, turn = 0;
    const order = [9, 3, 1, 7, 2, 5, 6, 4, 8].map(id => list.find(n => n.el.dataset.node == id));

    stage(orbit, (c, w, h, t, dt) => {
      c.scale(w / 552, h / 383);
      if (live && t > next) { send(order[turn++ % order.length]); next = t + 0.85; }
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i]; r.t += dt / 1.3;
        if (r.t >= 1) { rings.splice(i, 1); continue; }
        const e = 1 - (1 - r.t) ** 3;
        c.strokeStyle = `rgba(${r.rgb},${r.power * (1 - r.t)})`; c.lineWidth = 2.4 * (1 - r.t) + 0.3;
        c.beginPath(); c.arc(r.x, r.y, r.r + r.grow * e, 0, TAU); c.stroke();
      }
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i], n = p.n, before = p.d; p.d += 150 * dt;
        if (p.out && before < n.reach && p.d >= n.reach) land(n);
        if (p.d > p.path.size + 60) {
          pulses.splice(i, 1);
          if (p.out && n.back) pulses.push({ n, path: n.back, d: 0, out: false });
          else if (!p.out) ring(HUB.x, HUB.y, HUB.r, 34, '12,44,218', 0.3);
          continue;
        }
        const fade = p.out ? 1 - Math.max(0, Math.min(1, (p.d - n.reach) / (p.path.size - n.reach))) ** 2 * 0.8 : 1;
        comet(c, p.path, p.d, 58, 2.6, p.out ? n.rgb : '12,44,218', fade);
      }
    }, els[0], 20);

    // Entrance: the hub lands, lines grow out of it, apps spring from the centre
    const tl = gsap.timeline({ scrollTrigger: { trigger: orbit, start: 'top 78%', once: true }, onComplete: () => { live = true; orbit.classList.add('is-live'); } });
    tl.from(hub, { scale: 0, duration: 1.1, ease: 'elastic.out(1,0.65)' })
      .from(mark, { scale: 0, rotation: -200, duration: 1.1, ease: 'back.out(1.5)', clearProps: 'all' }, 0.12)
      .fromTo(lines, { '--reveal': '16%' }, { '--reveal': '118%', duration: 1.7, ease: 'power2.inOut', clearProps: '--reveal' }, 0.3)
      .add(() => ring(HUB.x, HUB.y, HUB.r, 60, '12,44,218', 0.4), 0.35);
    list.forEach((n, i) => {
      const far = Math.hypot(n.x - HUB.x, n.y - HUB.y);
      tl.from(n.el, { x: () => (HUB.x - n.x) * orbit.clientWidth / 552 * 0.75, y: () => (HUB.y - n.y) * orbit.clientWidth / 552 * 0.75, scale: 0, rotation: i % 2 ? 50 : -50, autoAlpha: 0, duration: 1.15, ease: 'back.out(1.35)' }, 0.35 + far / 430)
        .add(() => ring(n.x, n.y, n.r, 26, n.rgb, 0.5), 1.05 + far / 430);
    });

    // Pointer: layers drift at different depths; touching an app sends it a light
    if (matchMedia('(hover: hover)').matches) {
      const layers = [...list.map((n, i) => [n.el, 3 + (i % 3) * 1.6]), [hub, 2], [mark, 5]]
        .map(([el, depth]) => ({ depth, x: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3' }), y: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3' }) }));
      const drift = (x, y) => live && layers.forEach(l => { l.x(x * l.depth); l.y(y * l.depth); });
      orbit.addEventListener('pointermove', e => { const r = orbit.getBoundingClientRect(); drift(((e.clientX - r.left) / r.width - 0.5) * 2, ((e.clientY - r.top) / r.height - 0.5) * 2); });
      orbit.addEventListener('pointerleave', () => drift(0, 0));
      list.forEach(n => n.el.addEventListener('pointerenter', () => { if (live && !pulses.some(p => p.n === n)) send(n); }));
    }
  }
})();
