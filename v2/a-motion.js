/* Direction A — motion layer. Runs after v1's inline script, so plans, compare
   rows, marquee tiles, review duplicates and split titles already exist. */
(function(){
  gsap.registerPlugin(ScrollTrigger);
  const {REDUCE, FINE, SHOT} = FX;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const lenis = FX.initLenis();

  /* ---------- 1. hero intro, created paused so its start states hide the hero now ---------- */
  const H = {
    stack: $('.hero-stack'), wrap: $('.hero-logo-wrap'), logo: $('.hero-logo'),
    pill: $('.members-pill'), avs: $$('.members-pill .avs img'), h1: $('.hero h1'),
    sub: $('.hero-sub'), ctas: $('.hero-ctas'), rays: $('.hero-rays'), mark: $('.hero-mark')
  };
  let intro = null;
  if(!REDUCE){
    intro = gsap.timeline({paused: true, defaults: {ease: 'power4.out'}})
      .from(H.rays, {opacity: 0, duration: 2.2, ease: 'power2.out'}, 0)
      .from(H.logo, {scale: 0, rotation: -35, y: 40, duration: 1.4, ease: 'back.out(1.7)'}, .1)
      .from(H.pill, {y: 24, opacity: 0, duration: .9}, .35)
      .from(H.avs, {x: -14, opacity: 0, stagger: .08, duration: .6}, .5)
      .fromTo(H.h1, {letterSpacing: '.3em', opacity: 0, filter: 'blur(14px)', y: 30},
                    {letterSpacing: '.01em', opacity: 1, filter: 'blur(0px)', y: 0, duration: 1.6, clearProps: 'filter'}, .45)
      .from(H.sub, {y: 20, opacity: 0, duration: 1}, .85)
      .from(H.ctas, {y: 20, opacity: 0, scale: .9, duration: 1, ease: 'back.out(1.8)'}, 1)
      .from(H.mark, {opacity: 0, duration: 1.2}, 1.1);
  }

  /* ---------- 2. preloader: badge + 0→100 count, then wipes up into the hero ---------- */
  const pre = $('.pre');
  const done = () => {
    pre && pre.remove();
    document.documentElement.classList.remove('is-loading');
    lenis && lenis.start();
    ScrollTrigger.refresh();
  };
  if(!pre || REDUCE || SHOT){ done(); intro && intro.progress(1); }
  else {
    document.documentElement.classList.add('is-loading');
    lenis && lenis.stop();
    const n = {v: 0}, out = pre.querySelector('.pre-count span');
    const tl = gsap.timeline();
    tl.from('.pre-badge', {scale: 0, rotation: -120, duration: 1, ease: 'back.out(1.8)'}, 0)
      .to(n, {v: 100, duration: 1.7, ease: 'power2.inOut', onUpdate: () => { out.textContent = Math.round(n.v); }}, 0)
      .to('.pre-bar', {scaleX: 1, duration: 1.7, ease: 'power2.inOut'}, 0)
      .add(() => { // hold at 100 until images and fonts are in
        if(document.readyState !== 'complete'){ tl.pause(); addEventListener('load', () => tl.resume(), {once: true}); }
      }, 1.7)
      .to('.pre-badge', {rotation: 360, scale: 1.15, duration: .6, ease: 'back.in(1.6)'}, 1.75)
      .to(pre, {clipPath: 'inset(0 0 100% 0)', duration: 1.05, ease: 'power4.inOut'}, 2.2)
      .to('.pre-count', {yPercent: -60, opacity: 0, duration: .6, ease: 'power3.in'}, 2.2)
      .add(() => intro.play(), 2.45)
      .add(done);
  }

  if(REDUCE) return; // everything below is motion

  /* ---------- 3. hero: logo follows the pointer, spins + bursts on click, scroll-out ---------- */
  if(FINE){
    const rx = gsap.quickTo(H.logo, 'rotationX', {duration: .8, ease: 'power3'});
    const ry = gsap.quickTo(H.logo, 'rotationY', {duration: .8, ease: 'power3'});
    $('.hero').addEventListener('pointermove', e => {
      ry((e.clientX / innerWidth - .5) * 34);
      rx((e.clientY / innerHeight - .5) * -26);
    });
  }
  let spinning = false;
  H.logo.addEventListener('click', () => {
    FX.burstFrom(H.logo, {crowns: true, count: 120, power: 12, spread: Math.PI * 1.4});
    if(spinning) return;
    spinning = true;
    gsap.timeline({onComplete: () => { spinning = false; }})
      .to(H.logo, {scale: 1.25, duration: .18, ease: 'power2.out'})
      .to(H.logo, {rotation: '+=360', scale: 1, duration: 1, ease: 'back.out(1.4)'});
  });
  gsap.timeline({scrollTrigger: {trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true}})
    .to(H.stack, {yPercent: -16, opacity: 0, ease: 'none'}, 0)
    .to(H.wrap, {scale: .7, ease: 'none'}, 0)
    .fromTo(H.rays, {opacity: 1}, {opacity: .15, ease: 'none', immediateRender: false}, 0);

  /* ---------- 4. perks: icons pop in, out of phase ---------- */
  gsap.set('.perk img', {scale: 0, rotation: -25});
  ScrollTrigger.batch('.perk img', {start: 'top 90%', once: true,
    onEnter: b => gsap.to(b, {scale: 1, rotation: 0, stagger: .12, duration: .95, delay: .15, ease: 'back.out(2.1)'})});

  /* ---------- 5. deals: copy rises in, image unmasks (transforms cleared for hover zoom) ---------- */
  $$('.deal').forEach(d => {
    const st = {trigger: d, start: 'top 78%', once: true};
    gsap.from(d.querySelectorAll('.deal-copy > *'), {y: 34, opacity: 0, stagger: .09, duration: .9, ease: 'power3.out', scrollTrigger: st});
    gsap.fromTo(d.querySelector('.deal-media img'),
      {clipPath: 'inset(14% 14% 14% 14% round 24px)', scale: 1.22},
      {clipPath: 'inset(0% 0% 0% 0% round 24px)', scale: 1, duration: 1.4, ease: 'power3.out',
       clearProps: 'transform,clipPath', scrollTrigger: st});
    d.querySelector('.deal-media').dataset.cursor = 'view';
  });

  /* ---------- 6. marquees speed up and skew with scroll velocity ---------- */
  const tracks = $$('.marquee-track, .review-track'), rows = $$('.tile-row');
  let vel = 0;
  gsap.ticker.add(() => {
    vel += (gsap.utils.clamp(-60, 60, FX.velocity || 0) - vel) * .12;
    const rate = +(1 + Math.min(4, Math.abs(vel) * .09)).toFixed(2);
    tracks.forEach(t => t.getAnimations().forEach(a => { if(a.playbackRate !== rate) a.playbackRate = rate; }));
    rows.forEach((r, i) => { r.style.transform = 'skewX(' + (vel * (i ? -.11 : .11)).toFixed(2) + 'deg)'; });
  });
  $$('.tile').forEach(t => t.dataset.cursor = 'view');

  /* ---------- 7. plans: dealt in like cards, seals spin on; toggle celebrates savings ---------- */
  const plans = $$('#plansGrid .plan');
  plans.forEach((p, i) => { p.dataset.accent = PLANS[i].accent; });
  const pst = {trigger: '#plansGrid', start: 'top 84%', once: true};
  gsap.from(plans, {y: 100, rotationX: -32, opacity: 0, transformOrigin: '50% 0%', stagger: .12, duration: 1.15,
    ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: pst});
  gsap.from('#plansGrid .seal', {scale: 0, rotation: -200, stagger: .12, duration: 1.1, delay: .35, ease: 'back.out(1.8)', scrollTrigger: pst});
  let wasMonthly = false;
  $('#btnMonthly').addEventListener('click', () => { wasMonthly = true; });
  $('#btnAnnually').addEventListener('click', () => {
    if(!wasMonthly) return;
    wasMonthly = false;
    const chip = $('.toggle .save');
    chip.classList.remove('bump'); void chip.offsetWidth; chip.classList.add('bump');
    FX.burstFrom(chip, {count: 34, power: 7, spread: Math.PI * 1.7});
  });

  /* ---------- 8. compare: rows fade in, checkmarks pop across each row ---------- */
  const crow = $$('#compareTable tbody tr');
  gsap.set(crow, {opacity: 0});
  gsap.set('#compareTable tbody td:not(.rowlbl) svg', {scale: 0});
  ScrollTrigger.batch(crow, {start: 'top 92%', once: true, onEnter: b => b.forEach((r, i) => {
    gsap.to(r, {opacity: 1, duration: .6, delay: i * .07, clearProps: 'opacity'});
    gsap.to(r.querySelectorAll('td:not(.rowlbl) svg'), {scale: 1, stagger: .06, duration: .55, delay: i * .07 + .15, ease: 'back.out(3)'});
  })});
  const narrow = matchMedia('(max-width:1000px)');
  const lp = () => $('.compare').toggleAttribute('data-lenis-prevent', narrow.matches); // its own scroller there
  lp(); narrow.addEventListener('change', lp);

  /* ---------- 9. reviews: 0K+ → 10K+, laurels spring up ---------- */
  const big = $('.laurel-mid .big'), c = {v: 0};
  big.textContent = '0K+';
  const lst = {trigger: '.laurel-box', start: 'top 86%', once: true};
  gsap.to(c, {v: 10, duration: 1.8, ease: 'power2.out', scrollTrigger: lst,
    onUpdate: () => { big.textContent = Math.round(c.v) + 'K+'; }});
  const [lL, lR] = $$('.laurel-box img');
  gsap.set(lR, {scaleX: -1});
  gsap.from(lL, {rotation: -45, scale: .4, opacity: 0, transformOrigin: '50% 100%', duration: 1.4, ease: 'elastic.out(1,.55)', scrollTrigger: lst});
  gsap.from(lR, {rotation: 45, scale: .4, opacity: 0, transformOrigin: '50% 100%', duration: 1.4, ease: 'elastic.out(1,.55)', scrollTrigger: lst});

  /* ---------- 10. FAQ items cascade in ---------- */
  gsap.from('.faq-item', {y: 26, opacity: 0, stagger: .08, duration: .8, ease: 'power3.out',
    scrollTrigger: {trigger: '.faq', start: 'top 74%', once: true}});

  /* ---------- 11. CTA: outline fills pink on scroll; joining throws crowns ---------- */
  gsap.to('.cta h2 .pink', {backgroundPosition: '0% 0', ease: 'none',
    scrollTrigger: {trigger: '.cta', start: 'top 78%', end: 'center 45%', scrub: true}});
  $('.cta .btn-brand').addEventListener('click', e => FX.burstFrom(e.currentTarget, {crowns: true, count: 150, power: 14}));

  /* ---------- 12. footer revealed from behind the page, settling into place ---------- */
  const foot = $('footer');
  const curtain = () => document.body.classList.toggle('curtain', foot.offsetHeight < innerHeight * .85);
  curtain(); addEventListener('resize', curtain);
  gsap.from('footer .wrap', {y: 70, scale: .96, opacity: .15, ease: 'none',
    scrollTrigger: {trigger: '.a-main', start: 'bottom bottom', invalidateOnRefresh: true,
      end: () => 'bottom ' + Math.max(0, innerHeight - foot.offsetHeight) + 'px', scrub: true}});

  /* ---------- 13. cursor: tints to the plan's accent, ↗ disc over media ---------- */
  FX.cursor(false);

  addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
