/* Direction D — membership as an event pass. */
(function(){
  gsap.registerPlugin(ScrollTrigger);
  const {REDUCE, FINE} = FX, D = WBK, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  FX.initLenis();
  const riyal = '<img src="../assets/riyal.svg" alt="SAR" style="display:inline;width:.62em;height:.62em;vertical-align:.02em;margin-right:.08em" />';

  /* ---------- the pass ---------- */
  const seeded = s => () => (s = (s * 9301 + 49297) % 233280) / 233280;
  function barcode(seed){
    const r = seeded(seed);
    return Array.from({length: 46}, () => `<i style="width:${1 + Math.floor(r() * 4)}px"></i>`).join('');
  }
  const passNo = i => 'WBK+ ' + String(2026).padStart(4, '0') + ' ' + String(1000 + i * 2381 % 9000).slice(0, 4) + ' ' + String(7 + i * 13).padStart(4, '0');
  function passHTML(p, i){
    const li = (k, v) => `<li>${k} <b>${v || '—'}</b></li>`;
    return `<div class="faces">
      <div class="face front"><div class="holo"></div><div class="grain"></div>
        <div class="pf">
          <div class="r"><img class="logo" src="../assets/wbk_logo.png" alt="" /><span class="lab">MEMBER PASS</span></div>
          <div class="r" style="align-items:center"><img class="badge" src="../assets/plus_badge.svg" alt="" /><span class="chip"></span></div>
          <div class="r" style="align-items:flex-end">
            <div><div class="tier">${p.name}</div>
              <div class="meta"><span>PASS NO.<b>${passNo(i)}</b></span><span>VALID<b>12 / 27</b></span></div></div>
            <img class="seal" src="${p.seal}" alt="" />
          </div>
        </div></div>
      <div class="face back"><div class="grain"></div>
        <div class="pf"><div class="strip"></div>
          <ul>${li('EXTRA TICKETS', p.extra)}${li('RESELL UP TO', p.resell)}${li('EARLY ACCESS', p.early)}${li('NETFLIX', p.netflix)}</ul>
          <div class="barcode">${barcode(i + 3)}</div>
          <span class="tiny">TAP TO FLIP · WBK+ ${p.name.toUpperCase()} · NON-TRANSFERABLE</span>
        </div></div>
    </div>`;
  }
  function mountPass(el, p, i){
    el.style.setProperty('--tier', p.accent);
    el.innerHTML = passHTML(p, i);
  }
  // tilt + foil follow the pointer; click/Enter flips
  function livePass(el){
    if(FINE && !REDUCE){
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty('--ry', ((x - .5) * 22).toFixed(2) + 'deg');
        el.style.setProperty('--rx', ((.5 - y) * 18).toFixed(2) + 'deg');
        el.style.setProperty('--px', (x * 100).toFixed(1) + '%');
        el.style.setProperty('--py', (y * 100).toFixed(1) + '%');
      });
      el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
    }
    const flip = () => { el.classList.toggle('flipped'); };
    el.addEventListener('click', flip);
    el.addEventListener('keydown', e => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); flip(); } });
  }
  const BLACK = D.plans.length - 1;
  mountPass($('#heroPass'), D.plans[BLACK], BLACK);
  livePass($('#heroPass'));

  /* ---------- ticker ---------- */
  const tick = ['NOW BOARDING <b>WBK+</b>', 'EXTRA TICKETS <b>UP TO +10</b>', 'EARLY ACCESS <b>UP TO 48H</b>', 'RESALE <b>UP TO 5X</b>',
    'NETFLIX <b>10% OFF</b>', '7-DAY <b>FREE TRIAL</b>', 'FROM <b>SAR 10 / MO</b>', '<b>10,000+</b> MEMBERS'];
  const tk = tick.map(t => `<span>${t} ✦</span>`).join('');
  $('#ticker').innerHTML = tk + tk;

  /* ---------- perk stubs ---------- */
  const stubCopy = [
    ['+10', 'Extra tickets', 'Up to ten more than the standard limit.'],
    ['48H', 'Priority access', 'Book up to 48 hours before general sale.'],
    ['FREE', 'Exclusive content', 'Live streams for members only.'],
    ['5X', 'Resale earnings', 'Resell up to 5x the standard limit.']
  ];
  $('#stubs').innerHTML = D.perks.map((p, i) => `
    <article class="stub" tabindex="0" role="button" aria-label="${stubCopy[i][1]} — punch">
      <div class="top"><span>ADMIT · ${String(i + 1).padStart(2, '0')}</span><b>${stubCopy[i][0]}</b></div>
      <div class="body"><img src="${p.icon}" alt="" /><h3>${stubCopy[i][1]}</h3><p>${stubCopy[i][2]}</p></div>
      <span class="hole"></span>
    </article>`).join('');
  $$('.stub').forEach(s => {
    const punch = e => {
      const r = s.getBoundingClientRect(), hole = s.querySelector('.hole');
      const x = e && e.clientX ? e.clientX - r.left : r.width - 34, y = e && e.clientY ? e.clientY - r.top : 46;
      hole.style.left = (x - 13) + 'px'; hole.style.top = (y - 13) + 'px';
      s.classList.add('punched');
      gsap.fromTo(hole, {scale: 0}, {scale: 1, duration: .35, ease: 'back.out(3)'});
      gsap.fromTo(s, {rotation: -2}, {rotation: 0, duration: .8, ease: 'elastic.out(1,.4)'});
      FX.confetti(r.left + x, r.top + y, {count: 26, power: 6, colors: ['#ff2c79', '#ffffff', '#ffe000']});
    };
    s.addEventListener('click', punch);
    s.addEventListener('keydown', e => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); punch(); } });
  });

  /* ---------- deals: boarding passes ---------- */
  const codes = ['MBC', 'ANG', 'BLT'];
  $('#deals').innerHTML = D.deals.map((d, i) => `
    <article class="bp"><div class="m"><img src="${d.img}" alt="${d.brand}" /></div>
      <div class="t"><img src="${d.logo}" alt="${d.brand}" /><h3>${d.title}</h3><p>${d.body}</p></div>
      <div class="s"><span>FROM<b>WBK+</b></span><span>TO<b>${codes[i]}</b></span><a href="#">${d.cta.toUpperCase()} →</a></div></article>`).join('');

  /* ---------- tape + brand stamps ---------- */
  const t1 = Array(8).fill('<span>MEMBERS ONLY ✦ EXTRA DISCOUNTS ✦</span>').join('');
  const t2 = Array(8).fill('<span>REFRESHED MONTHLY ✦ PARTNER BRANDS ✦</span>').join('');
  $('#tape1').innerHTML = t1 + t1; $('#tape2').innerHTML = t2 + t2;
  const bs = D.brands.map(b => `<div><img src="${b}" alt="Partner brand" /></div>`).join('');
  $('#brands').innerHTML = bs + bs;

  /* ---------- tiers + printer ---------- */
  let annual = true, sel = BLACK;
  const priceTxt = p => D.fmt(D.price(p, annual));
  $('#tierRows').innerHTML = D.plans.map((p, i) => `
    <button class="trow${i === sel ? ' on' : ''}" role="radio" aria-checked="${i === sel}" data-i="${i}" style="--a:${p.accent}">
      <img src="${p.seal}" alt="" />
      <span><span class="n">${p.name}</span><span class="d">EXTRA ${p.extra} · RESELL ${p.resell}${p.early ? ' · EARLY ' + p.early : ''}</span></span>
      <span class="p">${riyal}<span class="v">${priceTxt(p)}</span><small>PER MONTH</small></span>
    </button>`).join('');
  const printPass = $('#printPass'), led = $('.led'), printBtn = $('#printBtn');
  mountPass(printPass, D.plans[sel], sel);
  livePass(printPass);
  function select(i){
    if(i === sel) return;
    sel = i;
    const p = D.plans[i];
    $$('.trow').forEach((r, k) => { r.classList.toggle('on', k === i); r.setAttribute('aria-checked', k === i); });
    printBtn.textContent = 'Get the ' + p.name + ' pass';
    if(REDUCE){ mountPass(printPass, p, i); return; }
    led.classList.add('busy');
    gsap.timeline()
      .to(printPass, {yPercent: -120, duration: .35, ease: 'power3.in'})
      .add(() => { printPass.classList.remove('flipped'); mountPass(printPass, p, i); })
      .fromTo(printPass, {yPercent: -120}, {yPercent: 0, duration: 1.15, ease: 'steps(14)'})
      .to(printPass, {rotation: gsap.utils.random(-2, 2), duration: .25, ease: 'power2.out'})
      .add(() => { led.classList.remove('busy'); FX.burstFrom(printPass, {count: 40, power: 7, colors: [p.accent, '#ffffff']}); });
  }
  $$('.trow').forEach(r => r.addEventListener('click', () => select(+r.dataset.i)));
  $$('.bill button').forEach(b => b.addEventListener('click', () => {
    const next = b.dataset.b === 'a';
    if(next === annual) return;
    annual = next;
    $$('.bill button').forEach(x => { const on = (x.dataset.b === 'a') === annual; x.classList.toggle('on', on); x.setAttribute('aria-selected', on); });
    $$('.trow').forEach((r, k) => {
      const v = r.querySelector('.v'), p = D.plans[k], o = {n: D.price(p, !annual)};
      gsap.to(o, {n: D.price(p, annual), duration: REDUCE ? 0 : .6, ease: 'power3.out', onUpdate: () => { v.textContent = D.fmt(Math.round(o.n)); }});
    });
  }));

  /* ---------- fine print, reviews, faq ---------- */
  const cols = ['BASIC', ...D.plans.map(p => p.name.toUpperCase())];
  $('#cmp').innerHTML = '<thead><tr><th>BENEFIT</th>' + cols.map(c => `<th>${c}</th>`).join('') + '</tr></thead><tbody>'
    + D.compare.map(([l, v]) => `<tr><td>${l.toUpperCase()}</td>${v.map(x => `<td class="${x === '✓' ? 'y' : ''}">${x}</td>`).join('')}</tr>`).join('') + '</tbody>';
  $('#reviews').innerHTML = D.reviews.map(r => `
    <figure class="rq"><span class="stars" aria-label="5 stars">★★★★★</span><q>${r.quote}</q>
      <figcaption class="who">${r.img ? `<img src="${r.img}" alt="" />` : `<span>${r.init}</span>`}<span style="all:unset"><b>${r.name}</b>${r.plan.toUpperCase()}</span></figcaption></figure>`).join('');
  $('#faq').innerHTML = D.faq.map(([q, a]) => `
    <div class="qa"><button aria-expanded="false">${q}<i aria-hidden="true">OPEN +</i></button><div class="a"><p>${a}</p></div></div>`).join('');
  $$('.qa').forEach(item => item.querySelector('button').addEventListener('click', () => {
    const open = !item.classList.contains('open');
    $$('.qa').forEach(o => { o.classList.remove('open'); o.querySelector('.a').style.height = '0px'; o.querySelector('i').textContent = 'OPEN +'; o.querySelector('button').setAttribute('aria-expanded', 'false'); });
    if(open){ item.classList.add('open'); item.querySelector('.a').style.height = item.querySelector('p').offsetHeight + 'px'; item.querySelector('i').textContent = 'CLOSE −'; item.querySelector('button').setAttribute('aria-expanded', 'true'); }
  }));

  /* ---------- CTA: issue a ticket number ---------- */
  $('#joinBtn').addEventListener('click', e => {
    const n = $('#joinNo'), o = {v: 1};
    gsap.to(o, {v: 10247, duration: REDUCE ? 0 : 1, ease: 'power2.out', onUpdate: () => { n.textContent = String(Math.round(o.v)).padStart(6, '0'); }});
    FX.burstFrom(e.currentTarget, {crowns: true, count: 140, power: 13});
  });

  if(REDUCE) return;

  /* ---------- motion ---------- */
  gsap.timeline({defaults: {ease: 'power4.out'}})
    .from('.bar', {y: -60, duration: .9}, .1)
    .from('.hero .kicker', {y: 16, opacity: 0, duration: .8}, .25)
    .from('.hero h1 .ln', {yPercent: 105, stagger: .1, duration: 1.1}, .3)
    .from('.hero .lead, .hero .row', {y: 24, opacity: 0, stagger: .08, duration: .9}, .75)
    .from('#heroPass', {y: 160, rotationX: 60, rotationZ: -12, opacity: 0, duration: 1.6, ease: 'expo.out'}, .4)
    .from('.ticker', {yPercent: 100, duration: .9}, 1);
  // the hero pass leans back as you scroll away
  gsap.to('.hero-pass', {yPercent: -18, rotation: -6, ease: 'none', scrollTrigger: {trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true}});

  $$('.sec-h').forEach(h => gsap.from(h.children, {y: 40, opacity: 0, stagger: .08, duration: 1, ease: 'power3.out',
    scrollTrigger: {trigger: h, start: 'top 85%', once: true}}));
  gsap.from('.stub', {y: 120, rotation: (i) => [-6, 4, -3, 5][i], opacity: 0, stagger: .1, duration: 1.1, ease: 'back.out(1.4)',
    clearProps: 'transform', scrollTrigger: {trigger: '#stubs', start: 'top 82%', once: true}});
  $$('.bp').forEach((b, i) => gsap.from(b, {xPercent: i % 2 ? 12 : -12, opacity: 0, duration: 1.1, ease: 'power3.out', clearProps: 'transform',
    scrollTrigger: {trigger: b, start: 'top 85%', once: true}}));
  gsap.from('.tape.t1', {xPercent: -30, ease: 'none', scrollTrigger: {trigger: '.tape-wrap', start: 'top bottom', end: 'bottom top', scrub: true}});
  gsap.from('.tape.t2', {xPercent: 30, ease: 'none', scrollTrigger: {trigger: '.tape-wrap', start: 'top bottom', end: 'bottom top', scrub: true}});
  gsap.from('.trow', {x: -60, opacity: 0, stagger: .08, duration: .9, ease: 'power3.out', clearProps: 'transform',
    scrollTrigger: {trigger: '#tierRows', start: 'top 82%', once: true}});
  gsap.from('#printPass', {yPercent: -120, duration: 1.3, ease: 'steps(14)', scrollTrigger: {trigger: '.printer', start: 'top 70%', once: true}});
  gsap.from('.fine tbody tr', {opacity: 0, x: -20, stagger: .05, duration: .6, scrollTrigger: {trigger: '.fine-wrap', start: 'top 85%', once: true}});
  gsap.from('.rq', {y: 80, opacity: 0, stagger: .12, duration: 1, ease: 'back.out(1.3)', clearProps: 'transform',
    scrollTrigger: {trigger: '#reviews', start: 'top 85%', once: true}});
  gsap.from('.big-ticket', {y: 120, rotation: -4, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: {trigger: '.join', start: 'top 80%', once: true}});
})();
