/* Shared delight toolkit for the v2 directions: smooth scroll, confetti + crowns,
   custom cursor, magnetic buttons, scroll velocity, and a fast-forward hook used
   by the headless screenshot harness (#shot). Requires gsap + ScrollTrigger. */
(function(){
  const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const SHOT = /shot/.test(location.hash);
  const FX = window.FX = {REDUCE, FINE, SHOT, velocity: 0, lenis: null};

  /* ---------- smooth scroll (Lenis) wired into ScrollTrigger ---------- */
  FX.initLenis = function(){
    gsap.ticker.lagSmoothing(0);
    if(REDUCE || SHOT || !window.Lenis) return null;
    const lenis = new Lenis({lerp: .1, smoothWheel: true});
    lenis.on('scroll', e => { ScrollTrigger.update(); FX.velocity = e.velocity; });
    gsap.ticker.add(t => lenis.raf(t * 1000));
    FX.lenis = lenis;
    // in-page anchors glide with Lenis (pages must not add their own scrollIntoView handlers)
    document.addEventListener('click', e => {
      const a = e.target.closest('a[href^="#"]');
      if(!a) return;
      const id = a.getAttribute('href');
      if(id.length < 2) return;
      const t = document.querySelector(id);
      if(!t) return;
      e.preventDefault();
      lenis.scrollTo(t, {offset: -70, duration: 1.4});
    });
    return lenis;
  };

  /* scroll velocity without Lenis (reduced motion / shot mode): px per frame, decays */
  let lastY = scrollY;
  addEventListener('scroll', () => {
    if(FX.lenis) return;
    FX.velocity = scrollY - lastY; lastY = scrollY;
  }, {passive: true});
  gsap.ticker.add(() => { if(!FX.lenis) FX.velocity *= .9; });

  /* ---------- confetti + crowns (one shared canvas, idles when empty) ---------- */
  const COLORS = ['#ff2c79', '#ffe000', '#2ed3c3', '#3e6df0', '#ffffff', '#e9a23b'];
  let cv = null, ctx = null, parts = [], running = false, dpr = 1;
  function ensureCanvas(){
    if(cv) return;
    cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:900';
    document.body.appendChild(cv);
    ctx = cv.getContext('2d');
    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
    };
    size(); addEventListener('resize', size);
  }
  function crownPath(c, s){
    c.beginPath();
    c.moveTo(-s, s * .55); c.lineTo(-s, -s * .35); c.lineTo(-s * .5, s * .05);
    c.lineTo(0, -s * .7); c.lineTo(s * .5, s * .05); c.lineTo(s, -s * .35);
    c.lineTo(s, s * .55); c.closePath();
  }
  function loop(){
    running = true;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter(p => p.life > 0 && p.y < innerHeight + 60);
    for(const p of parts){
      p.vx *= .985; p.vy = p.vy * .985 + p.g;
      p.x += p.vx; p.y += p.vy; p.r += p.vr; p.life -= p.decay;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 1.6));
      ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.fillStyle = p.c;
      if(p.crown){ crownPath(ctx, p.w); ctx.fill(); }
      else { ctx.scale(1, Math.cos(p.r * 2)); ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); }
      ctx.restore();
    }
    if(parts.length) requestAnimationFrame(loop);
    else { running = false; ctx.clearRect(0, 0, innerWidth, innerHeight); }
  }
  FX.confetti = function(x, y, o = {}){
    if(REDUCE) return;
    ensureCanvas();
    const n = o.count || 90, spread = o.spread ?? Math.PI * 1.15, base = o.angle ?? -Math.PI / 2;
    for(let i = 0; i < n; i++){
      const a = base + (Math.random() - .5) * spread;
      const v = (o.power || 10) * (.4 + Math.random() * .8);
      const crown = !!o.crowns && Math.random() < .3;
      parts.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: .24 + Math.random() * .12,
        w: crown ? 7 + Math.random() * 5 : 5 + Math.random() * 6, h: 4 + Math.random() * 7,
        r: Math.random() * 6.28, vr: (Math.random() - .5) * .32,
        c: crown ? (Math.random() < .5 ? '#ff2c79' : '#ffe000') : (o.colors || COLORS)[i % (o.colors || COLORS).length],
        crown, life: 1, decay: .0055 + Math.random() * .006
      });
    }
    if(!running) loop();
  };
  FX.burstFrom = function(el, o = {}){
    const r = el.getBoundingClientRect();
    FX.confetti(r.left + r.width / 2, r.top + r.height / 2, o);
  };
  FX.crownRain = function(){
    if(REDUCE) return;
    ensureCanvas();
    for(let i = 0; i < 70; i++){
      parts.push({
        x: Math.random() * innerWidth, y: -20 - Math.random() * innerHeight * .6,
        vx: (Math.random() - .5) * 1.4, vy: 1 + Math.random() * 2.5, g: .06,
        w: 8 + Math.random() * 9, h: 0, r: (Math.random() - .5) * .8, vr: (Math.random() - .5) * .05,
        c: ['#ff2c79', '#ffe000', '#2ed3c3', '#3e6df0'][i % 4], crown: true, life: 1.6, decay: .004
      });
    }
    if(!running) loop();
  };
  // easter egg: type "wbk" anywhere to make it rain crowns
  let typed = '';
  addEventListener('keydown', e => {
    if(e.target.closest && e.target.closest('input,textarea')) return;
    typed = (typed + (e.key || '').toLowerCase()).slice(-3);
    if(typed === 'wbk') FX.crownRain();
  });

  /* ---------- cursor: dot + lagging ring; tints to [data-accent], grows on links, ↗ on media ---------- */
  FX.cursor = function(create){
    if(!FINE || REDUCE) return;
    let dot = document.querySelector('.cur-dot'), ring = document.querySelector('.cur-ring');
    if(create && !ring){
      document.body.classList.add('cc');
      dot = document.createElement('div'); dot.className = 'cur-dot';
      ring = document.createElement('div'); ring.className = 'cur-ring';
      document.body.append(dot, ring);
      let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
      addEventListener('pointermove', e => {
        mx = e.clientX; my = e.clientY;
        if(!document.body.classList.contains('cc-live')){ rx = mx; ry = my; document.body.classList.add('cc-live'); }
        dot.style.left = mx + 'px'; dot.style.top = my + 'px';
      }, {passive: true});
      gsap.ticker.add(() => {
        rx += (mx - rx) * .16; ry += (my - ry) * .16;
        ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
      });
      document.addEventListener('pointerover', e => {
        document.body.classList.toggle('cc-hover', !!e.target.closest('a,button'));
      }, {passive: true});
    }
    if(!ring) return;
    const arrow = document.createElement('span');
    arrow.className = 'cur-arrow';
    arrow.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M7 17 17 7M8 7h9v9"/></svg>';
    ring.appendChild(arrow);
    document.addEventListener('pointerover', e => {
      const acc = e.target.closest('[data-accent]');
      ring.style.setProperty('--ca', acc ? acc.dataset.accent : 'rgba(255,255,255,.7)');
      document.body.classList.toggle('cc-accent', !!acc);
      document.body.classList.toggle('cc-view', !!e.target.closest('[data-cursor="view"]'));
    }, {passive: true});
  };

  /* ---------- magnetic elements (gsap.quickTo, springs back on leave) ---------- */
  FX.magnetic = function(els, k = .3){
    if(!FINE || REDUCE) return;
    gsap.utils.toArray(els).forEach(el => {
      const qx = gsap.quickTo(el, 'x', {duration: .5, ease: 'power3'});
      const qy = gsap.quickTo(el, 'y', {duration: .5, ease: 'power3'});
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        qx((e.clientX - (r.left + r.width / 2)) * k);
        qy((e.clientY - (r.top + r.height / 2)) * k);
      });
      el.addEventListener('pointerleave', () => {
        gsap.to(el, {x: 0, y: 0, duration: .9, ease: 'elastic.out(1,.4)'});
      });
    });
  };

  /* ---------- split text into masked words/chars ---------- */
  FX.splitWords = function(el, cls = 'w'){
    if(el.dataset.split) return [...el.querySelectorAll('.' + cls + 'i')];
    el.dataset.split = '1';
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = el.textContent.trim().split(/\s+/).map(w =>
      '<span class="' + cls + '" aria-hidden="true"><span class="' + cls + 'i">' + w + '</span></span>'
    ).join(' ');
    return [...el.querySelectorAll('.' + cls + 'i')];
  };

  /* ---------- harness hook: finish running time-based tweens (scrubs untouched) ---------- */
  const scrubbed = t => { for(let p = t; p; p = p.parent){ if(p.scrollTrigger && p.scrollTrigger.vars.scrub) return true; } return false; };
  const pausedUp = t => { for(let p = t; p; p = p.parent){ if(p.paused && p.paused()) return true; } return false; };
  FX.settle = function(){
    // top level only: completing a whole tween/timeline finishes its staggers and children together
    gsap.globalTimeline.getChildren(false, true, true).forEach(t => {
      if(scrubbed(t) || pausedUp(t)) return;          // scroll-driven or not yet triggered
      if(t.repeat && t.repeat() === -1) return;       // idle loops
      if(t.progress() < 1) t.progress(1);
    });
    ScrollTrigger.update();
  };
})();
