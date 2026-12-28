/* Direction C — page content + the scroll timeline that drives the 3D scene.
   The scene (c-scene.js) reads window.SCENE every frame. */
(function(){
  gsap.registerPlugin(ScrollTrigger);
  const {REDUCE} = FX, D = WBK, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const lenis = FX.initLenis();

  /* scene state: x/y in fractions of the view, s = scale, flip = extra Y turn, ring = seal orbit 0..1 */
  const SCENE = window.SCENE = {x: .2, y: .02, s: 1, flip: 0, ring: 0, hl: -1, spin: 0, intro: REDUCE ? 1 : 0};

  /* ---------- content ---------- */
  $('#dealGrid').innerHTML = D.deals.map(d => `
    <article class="deal"><div class="m"><img src="${d.img}" alt="${d.brand}" /></div>
      <div class="t"><img src="${d.logo}" alt="${d.brand}" /><h3>${d.title}</h3><p>${d.body}</p>
      <a href="#">${d.cta} <span>→</span></a></div></article>`).join('');
  const tiles = D.brands.map(b => `<div><img src="${b}" alt="Partner brand" /></div>`).join('');
  $('#brandRow').innerHTML = tiles + `<div style="display:contents" aria-hidden="true">${tiles}</div>`;

  let annual = true;
  const riyal = '<img src="../assets/riyal.svg" alt="SAR" />';
  const row = (l, v) => `<li class="${v ? '' : 'off'}"><span>${l}</span><b>${v || '—'}</b></li>`;
  $('#planGrid').innerHTML = D.plans.map((p, i) => `
    <article class="plan${p.top ? ' top' : ''}" style="--a:${p.accent}" data-i="${i}">
      ${p.top ? '<span class="flag">Most value</span>' : ''}
      <span class="nm">${p.name}</span><span class="tg">${p.tag}</span>
      <div class="pr">${riyal}<b data-p="${p.price}">${D.fmt(p.price)}</b><span>/ month</span></div>
      <ul>${row('Extra tickets', p.extra)}${row('Resell up to', p.resell)}${row('Early access', p.early)}${row('Netflix discount', p.netflix)}</ul>
      <a class="pill-btn${p.top ? ' pink' : ''}" href="#cta">Get ${p.name}</a>
    </article>`).join('');
  const cols = ['Basic', ...D.plans.map(p => p.name)];
  $('#cmp').innerHTML = '<thead><tr><th>Benefit</th>' + cols.map(c => `<th>${c}</th>`).join('') + '</tr></thead><tbody>'
    + D.compare.map(([l, v]) => `<tr><td>${l}</td>${v.map(x => `<td class="${x === '✓' ? 'y' : ''}">${x}</td>`).join('')}</tr>`).join('') + '</tbody>';
  $('#revGrid').innerHTML = D.reviews.map(r => `
    <figure class="rcard"><div class="stars" aria-label="5 stars">★★★★★</div><q>${r.quote}</q>
      <figcaption class="who">${r.img ? `<img src="${r.img}" alt="" />` : `<span>${r.init}</span>`}<div><b>${r.name}</b><i>${r.plan}</i></div></figcaption></figure>`).join('');
  $('#faqList').innerHTML = D.faq.map(([q, a]) => `
    <div class="qa"><button aria-expanded="false">${q}<i aria-hidden="true">+</i></button><div class="a"><p>${a}</p></div></div>`).join('');

  /* ---------- FAQ: one open at a time ---------- */
  $$('.qa').forEach(item => item.querySelector('button').addEventListener('click', () => {
    const open = !item.classList.contains('open');
    $$('.qa').forEach(o => { o.classList.remove('open'); o.querySelector('.a').style.height = '0px'; o.querySelector('button').setAttribute('aria-expanded', 'false'); });
    if(open){
      item.classList.add('open');
      item.querySelector('.a').style.height = item.querySelector('p').offsetHeight + 'px';
      item.querySelector('button').setAttribute('aria-expanded', 'true');
    }
  }));

  /* ---------- billing toggle: prices roll ---------- */
  $$('#bill button').forEach(b => b.addEventListener('click', () => {
    const next = b.dataset.b === 'a';
    if(next === annual) return;
    annual = next;
    $('#bill').classList.toggle('annual', annual);
    $$('#bill button').forEach(x => { const on = (x.dataset.b === 'a') === annual; x.classList.toggle('on', on); x.setAttribute('aria-selected', on); });
    $$('#planGrid .pr b').forEach(el => {
      const p = +el.dataset.p, to = annual ? p : p * 2, o = {v: annual ? p * 2 : p};
      gsap.to(o, {v: to, duration: REDUCE ? 0 : .7, ease: 'power3.out', onUpdate: () => { el.textContent = D.fmt(Math.round(o.v)); }});
    });
    if(annual) FX.burstFrom(b, {count: 40, power: 7});
    SCENE.spin += annual ? 6 : -6; // the badge celebrates
  }));

  /* plan hover lights its seal in the orbit */
  $$('.plan').forEach(p => {
    p.addEventListener('pointerenter', () => { SCENE.hl = +p.dataset.i; });
    p.addEventListener('pointerleave', () => { SCENE.hl = -1; });
  });
  $('#ctaBtn').addEventListener('click', e => { FX.burstFrom(e.currentTarget, {crowns: true, count: 150, power: 14}); SCENE.spin += 10; });

  /* phones: fade the 3D scene behind body copy after the hero */
  ScrollTrigger.create({trigger: '.hero', start: 'bottom 70%', onToggle: st => document.body.classList.toggle('deep', st.isActive || st.progress >= 1), end: 'max'});

  /* ---------- section dots ---------- */
  const dots = $$('.dots a');
  dots.forEach(d => {
    const t = $(d.getAttribute('href'));
    t && ScrollTrigger.create({trigger: t, start: 'top 55%', end: 'bottom 55%',
      onToggle: s => s.isActive && dots.forEach(x => x.classList.toggle('on', x === d))});
  });

  if(REDUCE){ ScrollTrigger.refresh(); return; }

  /* ---------- text: masked word rise ---------- */
  $$('[data-split]').forEach(el => {
    const ws = FX.splitWords(el, 'ws');
    if(el.closest('.hero')) gsap.from(ws, {yPercent: 110, stagger: .06, duration: 1.2, ease: 'power4.out', delay: .4});
    else gsap.from(ws, {yPercent: 110, stagger: .05, duration: 1, ease: 'power4.out', scrollTrigger: {trigger: el, start: 'top 85%', once: true}});
  });
  gsap.from('.hero .meta > *', {y: 24, opacity: 0, stagger: .08, duration: 1, delay: .9, ease: 'power3.out'});
  gsap.to(SCENE, {intro: 1, duration: 2.4, ease: 'power3.out', delay: .1});
  gsap.from('.topbar', {y: -30, opacity: 0, duration: 1, delay: .6, ease: 'power3.out'});

  /* reveals */
  [['.perks li', '.perks ol'], ['.deal', '#dealGrid'], ['.plan', '#planGrid'], ['.rcard', '#revGrid'], ['.qa', '#faqList']].forEach(([items, trig]) =>
    gsap.from(items, {y: 50, opacity: 0, stagger: .1, duration: 1, ease: 'power3.out', clearProps: 'transform',
      scrollTrigger: {trigger: trig, start: 'top 82%', once: true}}));
  gsap.from('.cmp .wrap', {y: 60, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: {trigger: '.cmp', start: 'top 85%', once: true}});

  /* ---------- scene poses, mapped onto scroll position ---------- */
  const POSES = {
    hero:  {x: .2,   y: .02,  s: 1,    flip: 0,           ring: 0},
    perks: {x: .26,  y: 0,    s: .8,   flip: Math.PI,     ring: 0},
    deals: {x: -.3,  y: .16,  s: .5,   flip: Math.PI * 2, ring: 0},
    plans: {x: 0,    y: .06,  s: .34,  flip: Math.PI * 2, ring: 1},
    rev:   {x: .36,  y: .3,   s: .34,  flip: Math.PI * 3, ring: .25},
    faq:   {x: -.3,  y: -.24, s: .42,  flip: Math.PI * 3, ring: 0},
    cta:   {x: 0,    y: .29,  s: .5,   flip: Math.PI * 4, ring: 0}
  };
  let tl = null;
  function build(){
    tl && tl.scrollTrigger && tl.scrollTrigger.kill();
    tl && tl.kill();
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    tl = gsap.timeline({paused: true});
    Object.assign(SCENE, POSES.hero);
    let at = 0;
    $$('[data-pose]').forEach(sec => {
      const pose = POSES[sec.dataset.pose];
      if(sec.dataset.pose === 'hero') return;
      const top = sec.getBoundingClientRect().top + scrollY;
      const start = Math.max(at, top - innerHeight), end = Math.min(max, Math.max(start + 1, top - innerHeight * .15));
      tl.to(SCENE, Object.assign({duration: end - start, ease: 'power1.inOut'}, pose), start);
      at = end;
    });
    tl.set({}, {}, max);
    ScrollTrigger.create({start: 0, end: max, scrub: 1.2, animation: tl});
  }
  addEventListener('load', () => { build(); ScrollTrigger.refresh(); });
  let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(build, 250); });
  if(document.readyState === 'complete') build();
})();
