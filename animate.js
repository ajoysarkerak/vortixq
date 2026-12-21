// Site-wide animation layer. Runs after each page's own scripts and animates only
// what nothing else has touched yet (GSAP marks every element it animates with
// el._gsap), so no element is ever driven by two animations at once.
(() => {
  const root = document.documentElement;
  if (!root.classList.contains('motion') || !window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  // Scroll progress bar along the top of the window
  const bar = document.createElement('div');
  bar.className = 'scroll-progress'; bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  gsap.to(bar, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });

  const run = () => {
    const touched = el => {
      for (let n = el; n && n !== document.body; n = n.parentElement) if (n._gsap) return true;
      for (const d of el.querySelectorAll('*')) if (d._gsap) return true;
      return false;
    };
    const unsafe = el => {
      if (el.closest('header, footer, .mobile-menu, .nav__menu, .fit-box, [aria-hidden="true"], .scroll-progress')) return true;
      const cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.position === 'fixed' || cs.position === 'sticky' || cs.position === 'absolute') return true;
      if (cs.transform !== 'none' || (cs.translate && cs.translate !== 'none') || (cs.rotate && cs.rotate !== 'none') || (cs.scale && cs.scale !== 'none')) return true;
      if (cs.visibility === 'hidden' || +cs.opacity === 0) return true;
      const r = el.getBoundingClientRect();
      return r.width < 8 || r.height < 8;
    };
    const pick = sel => {
      const chosen = [];
      document.querySelectorAll(sel).forEach(el => {
        if (chosen.some(c => c.contains(el) || el.contains(c))) return;
        if (unsafe(el) || touched(el)) return;
        chosen.push(el);
      });
      return chosen;
    };

    // Gentle parallax on big hero/article images (desktop only)
    gsap.matchMedia().add('(min-width: 900px)', () => {
      document.querySelectorAll('main :is(.sd__hero-img, .about-hero__media, .bd__hero, .contact__media, .intd__hero) img').forEach(img => {
        if (getComputedStyle(img).transform !== 'none' || img._gsapParallax) return;
        img._gsapParallax = true;
        gsap.fromTo(img, { yPercent: -4, scale: 1.08 }, { yPercent: 4, scale: 1.08, ease: 'none',
          scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
    });

    // 1. Cards and repeated items: rise in with a short stagger per row
    const cards = pick('main :is(.story, .intg-card, .news-card, .post, .member, .partner, .lead, .sd-card, .svc-item, .svc-card, .stat, .faq-item, .plan, .cmp-plan, .tm-card, .chip, .legal__article section, .legal__toc, .post-card, article)');
    // 2. Headings, intro text and buttons in section heads
    const text = pick('main :is(h1, h2, .crumbs, [class*="__lead"], [class*="__sub"], [class*="__intro"], [class*="head"] > p, .btn, [class*="__btn"], [class*="__cta"])');
    // 3. Large standalone images
    const imgs = pick('main :is(img, picture, video)').filter(el => el.getBoundingClientRect().width >= 260);
    // 4. Anything else block-level left in a section, one level down
    const rest = pick('main section > :not(script):not(style), main > div > :not(script):not(style)')
      .filter(el => !cards.some(c => el.contains(c)) && !text.some(t => el.contains(t)) && !imgs.some(i => el.contains(i)));

    const batch = (els, from, to, stagger = 0.08) => {
      if (!els.length) return;
      gsap.set(els, { autoAlpha: 0, ...from });
      ScrollTrigger.batch(els, { start: 'top 90%', once: true,
        onEnter: b => gsap.to(b, { autoAlpha: 1, duration: 1, ease: 'expo.out', stagger, ...to, clearProps: 'transform,opacity,visibility,filter,clipPath' }) });
    };
    batch(cards, { y: 36 }, { y: 0 }, 0.09);
    batch(text, { y: 22, filter: 'blur(6px)' }, { y: 0, filter: 'blur(0px)' }, 0.07);
    batch(imgs, { clipPath: 'inset(8% 8% 8% 8% round 16px)', scale: 1.04 }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', scale: 1, duration: 1.3 }, 0.1);
    batch(rest, { y: 28 }, { y: 0 }, 0.08);

    ScrollTrigger.refresh();
  };
  // Page scripts sit before this file, so their animations are registered by now
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', () => requestAnimationFrame(run), { once: true });
  else requestAnimationFrame(run);
  addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
})();
