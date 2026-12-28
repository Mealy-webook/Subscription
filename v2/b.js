/* Direction B — editorial choreography. Runs after b-core.js (v1's component
   script), so plans, compare rows, tiles, stars and the craft layer exist. */
(function(){
  gsap.registerPlugin(ScrollTrigger);
  const {REDUCE, FINE, SHOT} = FX;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const lenis = FX.initLenis();
  const mm = gsap.matchMedia();

  FX.lightRays($('.bh-rays'), {raysSpeed: 1.1, lightSpread: .95, rayLength: 1.4, mouseInfluence: .18});
  FX.lightRays($('.bc-rays'), {raysSpeed: .9, lightSpread: .8, rayLength: 1.2, mouseInfluence: .1});

  /* ---------- hero headline split into chars ---------- */
  $$('.bh-line').forEach(l => {
    l.innerHTML = [...l.textContent.trim()].map(c => '<span class="ch">' + c + '</span>').join('');
  });
  const chars = $$('.bh-line .ch'), badge = $('.bh-badge img');

  let intro = null;
  if(!REDUCE){
    intro = gsap.timeline({paused: true, defaults: {ease: 'power4.out'}})
      .from('.bh-rays', {opacity: 0, duration: 2.4, ease: 'power2.out'}, 0)
      .from('.l1 .ch', {yPercent: 115, rotation: 8, stagger: .045, duration: 1.15}, .05)
      .from('.l2 .ch', {yPercent: 115, rotation: 8, stagger: .045, duration: 1.15}, .3)
      .from('.l3 .ch', {yPercent: 115, rotation: 8, stagger: .035, duration: 1.15}, .45)
      .from(badge, {scale: 0, rotation: -200, duration: 1.4, ease: 'back.out(1.6)'}, .5)
      .from('.bh-foot > *', {y: 30, opacity: 0, stagger: .1, duration: 1}, .95)
      .from('.bh-scroll', {opacity: 0, duration: .8}, 1.4);
  }

  /* ---------- preloader ---------- */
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
    tl.from('.pre-word span', {yPercent: 110, stagger: .08, duration: .9, ease: 'power4.out'}, 0)
      .to(n, {v: 100, duration: 1.6, ease: 'power2.inOut', onUpdate: () => { out.textContent = Math.round(n.v); }}, 0)
      .add(() => {
        if(document.readyState !== 'complete'){ tl.pause(); addEventListener('load', () => tl.resume(), {once: true}); }
      }, 1.6)
      .to('.pre-word .pink', {rotation: 360, scale: 1.3, duration: .55, ease: 'back.in(1.5)'}, 1.65)
      .to('.pre-word span', {yPercent: -110, stagger: .05, duration: .6, ease: 'power3.in'}, 2.05)
      .to(pre, {clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'power4.inOut'}, 2.35)
      .add(() => intro.play(), 2.55)
      .add(done);
  }

  if(REDUCE){ // reduced motion: static layouts, instant switching, no choreography
    deals(false);
    const qs = $$('.br-quote'), ps = $$('.br-person');
    ps.forEach((p, i) => p.addEventListener('click', () => {
      qs.forEach((q, k) => q.classList.toggle('on', k === i));
      ps.forEach((x, k) => { x.classList.toggle('on', k === i); x.setAttribute('aria-selected', k === i); });
    }));
    return;
  }

  /* ---------- hero: badge tilt + celebrate; headline splits apart on scroll ---------- */
  if(FINE){
    const rx = gsap.quickTo(badge, 'rotationX', {duration: .8, ease: 'power3'});
    const ry = gsap.quickTo(badge, 'rotationY', {duration: .8, ease: 'power3'});
    $('.bh').addEventListener('pointermove', e => {
      ry((e.clientX / innerWidth - .5) * 40); rx((e.clientY / innerHeight - .5) * -30);
    });
    // letters lift away from the pointer
    chars.forEach(c => {
      c.addEventListener('pointerenter', () => gsap.to(c, {yPercent: -12, duration: .35, ease: 'power3.out', overwrite: 'auto'}));
      c.addEventListener('pointerleave', () => gsap.to(c, {yPercent: 0, duration: .9, ease: 'elastic.out(1,.35)', overwrite: 'auto'}));
    });
  }
  let spinning = false;
  badge.addEventListener('click', () => {
    FX.burstFrom(badge, {crowns: true, count: 130, power: 13, spread: Math.PI * 1.5});
    if(spinning) return;
    spinning = true;
    gsap.timeline({onComplete: () => { spinning = false; }})
      .to(badge, {scale: 1.3, duration: .18, ease: 'power2.out'})
      .to(badge, {rotation: '+=360', scale: 1, duration: 1, ease: 'back.out(1.4)'});
  });

  mm.add('(min-width: 901px)', () => {
    gsap.timeline({scrollTrigger: {trigger: '.bh', start: 'top top', end: '+=70%', scrub: .6, pin: true}})
      .to('.l1', {xPercent: -18, opacity: .1, ease: 'none'}, 0)
      .to('.l3', {xPercent: 18, opacity: .1, ease: 'none'}, 0)
      .to('.l2', {opacity: 0, ease: 'none'}, 0)
      .to('.bh-badge', {scale: 2.4, ease: 'none'}, 0)
      .to('.bh-badge', {opacity: 0, ease: 'none', duration: .35}, .65)
      .to('.bh-foot, .bh-scroll', {y: 60, opacity: 0, ease: 'none', duration: .5}, 0)
      .to('.bh-rays', {opacity: .2, ease: 'none'}, 0);
  });

  /* ---------- perks: horizontal chapter (desktop); stacked cards (mobile) ---------- */
  $$('.bp-panel').forEach(p => p.style.setProperty('--pa', p.dataset.accent));
  mm.add('(min-width: 901px)', () => {
    const track = $('.bp-track');
    const dist = () => track.scrollWidth - innerWidth;
    const move = gsap.to(track, {x: () => -dist(), ease: 'none',
      scrollTrigger: {trigger: '.bp', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1,
        invalidateOnRefresh: true,
        onUpdate: s => gsap.set('.bp-progress span', {scaleX: s.progress})}});
    $$('.bp-panel').forEach(p => {
      gsap.from(p.querySelector('img'), {rotation: -30, scale: .5, yPercent: 30, ease: 'none',
        scrollTrigger: {trigger: p, containerAnimation: move, start: 'left right', end: 'center center', scrub: true}});
      gsap.from(p.querySelectorAll('h3, p'), {x: 120, opacity: 0, stagger: .05, ease: 'none',
        scrollTrigger: {trigger: p, containerAnimation: move, start: 'left 95%', end: 'left 45%', scrub: true}});
    });
  });
  mm.add('(max-width: 900px)', () => {
    $$('.bp-panel').forEach(p => gsap.from(p, {y: 60, opacity: 0, duration: 1, ease: 'power3.out',
      scrollTrigger: {trigger: p, start: 'top 88%', once: true}}));
  });

  /* ---------- deals: sticky frame swaps as each block takes the stage ---------- */
  deals(true);
  function deals(animated){
    const items = $$('.bd-item'), imgs = $$('.bd-media > img'), dots = $$('.bd-dots i');
    let cur = 0;
    const show = i => {
      if(i === cur) return;
      const dir = i > cur ? 1 : -1, prev = imgs[cur], next = imgs[i];
      items.forEach((it, k) => it.classList.toggle('on', k === i));
      dots.forEach((d, k) => d.classList.toggle('on', k === i));
      if(animated){
        gsap.killTweensOf([prev, next]);
        gsap.set(next, {zIndex: 2}); gsap.set(prev, {zIndex: 1});
        gsap.fromTo(next, {clipPath: dir > 0 ? 'inset(100% 0 0 0)' : 'inset(0 0 100% 0)', scale: 1.2},
          {clipPath: 'inset(0% 0 0% 0)', scale: 1, duration: 1.05, ease: 'power4.inOut'});
        gsap.to(prev, {scale: .92, duration: 1.05, ease: 'power4.inOut'});
      } else {
        prev.style.clipPath = 'inset(100% 0 0 0)'; next.style.clipPath = 'inset(0 0 0 0)';
      }
      prev.classList.remove('on'); next.classList.add('on');
      cur = i;
    };
    items[0].classList.add('on');
    items.forEach((it, i) => ScrollTrigger.create({trigger: it, start: 'top center', end: 'bottom center',
      onToggle: s => { if(s.isActive) show(i); }}));
  }

  /* ---------- extra discounts: headline rows slide against each other ---------- */
  gsap.fromTo('.bx-row:not(.outline)', {xPercent: 4}, {xPercent: -22, ease: 'none',
    scrollTrigger: {trigger: '.bx', start: 'top bottom', end: 'bottom top', scrub: .5}});
  gsap.fromTo('.bx-row.outline', {xPercent: -26}, {xPercent: 0, ease: 'none',
    scrollTrigger: {trigger: '.bx', start: 'top bottom', end: 'bottom top', scrub: .5}});

  /* ---------- marquees react to scroll velocity ---------- */
  const tracks = $$('.marquee-track'), rows = $$('.tile-row');
  let vel = 0;
  gsap.ticker.add(() => {
    vel += (gsap.utils.clamp(-60, 60, FX.velocity || 0) - vel) * .12;
    const rate = +(1 + Math.min(4, Math.abs(vel) * .09)).toFixed(2);
    tracks.forEach(t => t.getAnimations().forEach(a => { if(a.playbackRate !== rate) a.playbackRate = rate; }));
    rows.forEach((r, i) => { r.style.transform = 'skewX(' + (vel * (i ? -.11 : .11)).toFixed(2) + 'deg)'; });
  });
  $$('.tile').forEach(t => t.dataset.cursor = 'view');

  /* ---------- plans dealt in; toggle back to annual celebrates ---------- */
  const plans = $$('#plansGrid .plan');
  plans.forEach((p, i) => { p.dataset.accent = PLANS[i].accent; });
  const pst = {trigger: '#plansGrid', start: 'top 84%', once: true};
  gsap.from(plans, {y: 110, rotationX: -34, opacity: 0, transformOrigin: '50% 0%', stagger: .12, duration: 1.15,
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

  /* ---------- compare: rows fade in, checkmarks pop ---------- */
  const crow = $$('#compareTable tbody tr');
  gsap.set(crow, {opacity: 0});
  gsap.set('#compareTable tbody td:not(.rowlbl) svg', {scale: 0});
  ScrollTrigger.batch(crow, {start: 'top 92%', once: true, onEnter: b => b.forEach((r, i) => {
    gsap.to(r, {opacity: 1, duration: .6, delay: i * .07, clearProps: 'opacity'});
    gsap.to(r.querySelectorAll('td:not(.rowlbl) svg'), {scale: 1, stagger: .06, duration: .55, delay: i * .07 + .15, ease: 'back.out(3)'});
  })});
  const narrow = matchMedia('(max-width:1000px)');
  const lp = () => $('.compare').toggleAttribute('data-lenis-prevent', narrow.matches);
  lp(); narrow.addEventListener('change', lp);

  /* ---------- reviews: 0K+ → 10K+, then one voice at a time ---------- */
  const big = $('.laurel-mid .big'), c = {v: 0};
  big.textContent = '0K+';
  const lst = {trigger: '.laurel-box', start: 'top 86%', once: true};
  gsap.to(c, {v: 10, duration: 1.8, ease: 'power2.out', scrollTrigger: lst, onUpdate: () => { big.textContent = Math.round(c.v) + 'K+'; }});
  const [lL, lR] = $$('.laurel-box img');
  gsap.set(lR, {scaleX: -1});
  gsap.from(lL, {rotation: -45, scale: .4, opacity: 0, transformOrigin: '50% 100%', duration: 1.4, ease: 'elastic.out(1,.55)', scrollTrigger: lst});
  gsap.from(lR, {rotation: 45, scale: .4, opacity: 0, transformOrigin: '50% 100%', duration: 1.4, ease: 'elastic.out(1,.55)', scrollTrigger: lst});

  const quotes = $$('.br-quote'), people = $$('.br-person'), HOLD = 6.5;
  quotes.forEach(q => {
    const bq = q.querySelector('blockquote');
    bq.setAttribute('aria-label', bq.textContent.trim());
    bq.innerHTML = bq.textContent.trim().split(/\s+/).map(w => '<span class="wd" aria-hidden="true"><span class="wdi">' + w + '</span></span>').join(' ');
  });
  let qi = 0, bar = null, paused = false, started = false;
  function showQuote(i){
    const prev = quotes[qi], next = quotes[i];
    if(prev !== next){
      gsap.to(prev.querySelectorAll('.wdi'), {yPercent: -110, stagger: .015, duration: .45, ease: 'power3.in',
        onComplete: () => prev.classList.remove('on')});
    }
    next.classList.add('on');
    gsap.fromTo(next.querySelectorAll('.wdi'), {yPercent: 110}, {yPercent: 0, stagger: .035, duration: .9,
      delay: prev !== next ? .4 : 0, ease: 'power4.out'});
    gsap.fromTo(next.querySelectorAll('.stars svg'), {scale: 0, rotation: -40}, {scale: 1, rotation: 0, stagger: .06,
      duration: .5, delay: prev !== next ? .5 : .1, ease: 'back.out(2.5)'});
    people.forEach((p, k) => { p.classList.toggle('on', k === i); p.setAttribute('aria-selected', k === i); });
    $$('.br-person em s').forEach(s => gsap.set(s, {scaleX: 0}));
    qi = i;
    bar && bar.kill();
    bar = gsap.to(people[i].querySelector('em s'), {scaleX: 1, duration: HOLD, ease: 'none',
      onComplete: () => showQuote((qi + 1) % quotes.length)});
    if(paused) bar.pause();
  }
  quotes.forEach((q, k) => { if(k) gsap.set(q.querySelectorAll('.wdi'), {yPercent: 110}); });
  people.forEach((p, i) => p.addEventListener('click', () => showQuote(i)));
  const stage = $('.br-stage');
  [stage, $('.br-people')].forEach(el => {
    el.addEventListener('pointerenter', () => { paused = true; bar && bar.pause(); });
    el.addEventListener('pointerleave', () => { paused = false; bar && bar.resume(); });
  });
  ScrollTrigger.create({trigger: stage, start: 'top 80%', once: true, onEnter: () => { if(!started){ started = true; showQuote(0); } }});

  /* ---------- FAQ cascade ---------- */
  gsap.from('.faq-item', {y: 26, opacity: 0, stagger: .08, duration: .8, ease: 'power3.out',
    scrollTrigger: {trigger: '.faq', start: 'top 74%', once: true}});

  /* ---------- CTA poster: lines grow in from the distance ---------- */
  const bcl = $$('.bc-line');
  gsap.timeline({scrollTrigger: {trigger: '.bc', start: 'top 85%', end: 'center 55%', scrub: .8}})
    .from(bcl, {yPercent: 70, scale: .55, opacity: 0, stagger: .15, ease: 'power2.out'});
  gsap.from('.bc-sub, .bc-btn', {y: 30, opacity: 0, stagger: .1, duration: .9, ease: 'power3.out',
    scrollTrigger: {trigger: '.bc-sub', start: 'top 92%', once: true}});
  $('.bc-btn').addEventListener('click', e => FX.burstFrom(e.currentTarget, {crowns: true, count: 150, power: 14}));

  /* ---------- footer revealed from behind the page ---------- */
  const foot = $('footer');
  const curtain = () => document.body.classList.toggle('curtain', foot.offsetHeight < innerHeight * .85);
  curtain(); addEventListener('resize', curtain);
  gsap.from('footer .wrap', {y: 70, scale: .96, opacity: .15, ease: 'none',
    scrollTrigger: {trigger: '.b-main', start: 'bottom bottom', invalidateOnRefresh: true,
      end: () => 'bottom ' + Math.max(0, innerHeight - foot.offsetHeight) + 'px', scrub: true}});

  FX.cursor(false);
  addEventListener('load', () => ScrollTrigger.refresh());
  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
