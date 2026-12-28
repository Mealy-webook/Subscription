/* Direction F — bento + scrollytelling phone. */
(function(){
  gsap.registerPlugin(ScrollTrigger);
  const {REDUCE, FINE} = FX, D = WBK, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  FX.initLenis();

  /* ---------- content ---------- */
  const tiles = D.brands.map(b => `<div><img src="${b}" alt="Partner brand" /></div>`).join('');
  $('#mq').innerHTML = tiles + `<div style="display:contents" aria-hidden="true">${tiles}</div>`;
  $('#seals').innerHTML = D.plans.map(p => `<a class="seal-i" href="#plans" style="--a:${p.accent}"><img src="${p.seal}" alt="" /><span><b>${p.name}</b><span>SAR ${D.fmt(p.price)} / month</span></span></a>`).join('');
  $('#qs').innerHTML = D.reviews.map((r, i) => `<q class="${i ? '' : 'on'}">${r.quote}</q>`).join('');
  $('#qd').innerHTML = D.reviews.map((r, i) => `<button class="${i ? '' : 'on'}" aria-label="Review ${i + 1}"></button>`).join('') + `<span id="qwho">${D.reviews[0].name} · ${D.reviews[0].plan}</span>`;

  let annual = true;
  const riyal = '<img src="../assets/riyal.svg" alt="SAR" />';
  const li = (k, v) => `<li class="${v ? '' : 'off'}"><span>${k}</span><b>${v || '—'}</b></li>`;
  $('#pgrid').innerHTML = D.plans.map(p => `
    <article class="pc${p.top ? ' top' : ''}" style="--a:${p.accent}">
      ${p.top ? '<span class="flag">Most value</span>' : ''}
      <img class="s" src="${p.seal}" alt="" /><span class="nm">${p.name}</span><span class="tg">${p.tag}</span>
      <div class="pr">${riyal}<b data-p="${p.price}">${D.fmt(p.price)}</b><span>/ month</span></div>
      <ul>${li('Extra tickets', p.extra)}${li('Resell up to', p.resell)}${li('Early access', p.early)}${li('Netflix discount', p.netflix)}</ul>
      <a class="btn" href="#">Choose ${p.name}</a>
    </article>`).join('');
  const cols = ['Basic', ...D.plans.map(p => p.name)];
  $('#cmp').innerHTML = '<thead><tr><th>Benefit</th>' + cols.map(c => `<th>${c}</th>`).join('') + '</tr></thead><tbody>'
    + D.compare.map(([l, v]) => `<tr><td>${l}</td>${v.map(x => `<td class="${x === '✓' ? 'y' : ''}">${x}</td>`).join('')}</tr>`).join('') + '</tbody>';
  $('#faqList').innerHTML = D.faq.map(([q, a]) => `
    <div class="qa"><button aria-expanded="false">${q}<i aria-hidden="true">+</i></button><div class="a"><p>${a}</p></div></div>`).join('');

  $$('.qa').forEach(item => item.querySelector('button').addEventListener('click', () => {
    const open = !item.classList.contains('open');
    $$('.qa').forEach(o => { o.classList.remove('open'); o.querySelector('.a').style.height = '0px'; o.querySelector('button').setAttribute('aria-expanded', 'false'); });
    if(open){ item.classList.add('open'); item.querySelector('.a').style.height = item.querySelector('p').offsetHeight + 'px'; item.querySelector('button').setAttribute('aria-expanded', 'true'); }
  }));
  $$('.seg button').forEach(b => b.addEventListener('click', () => {
    const next = b.dataset.b === 'a';
    if(next === annual) return;
    annual = next;
    $('.seg').classList.toggle('annual', annual);
    $$('.seg button').forEach(x => { const on = (x.dataset.b === 'a') === annual; x.classList.toggle('on', on); x.setAttribute('aria-selected', on); });
    $$('.pc .pr b').forEach(v => {
      const p = +v.dataset.p, o = {n: annual ? p * 2 : p};
      gsap.to(o, {n: annual ? p : p * 2, duration: REDUCE ? 0 : .6, ease: 'power3.out', onUpdate: () => { v.textContent = D.fmt(Math.round(o.n)); }});
    });
    if(annual) FX.burstFrom(b, {count: 36, power: 7});
  }));

  /* ---------- review rotator ---------- */
  let qi = 0, qTimer = null;
  const showQ = i => {
    qi = i;
    $$('#qs q').forEach((q, k) => q.classList.toggle('on', k === i));
    $$('#qd button').forEach((b, k) => b.classList.toggle('on', k === i));
    $('#qwho').textContent = D.reviews[i].name + ' · ' + D.reviews[i].plan;
  };
  $$('#qd button').forEach((b, i) => b.addEventListener('click', () => { showQ(i); restartQ(); }));
  const restartQ = () => { clearInterval(qTimer); if(!REDUCE) qTimer = setInterval(() => showQ((qi + 1) % D.reviews.length), 5000); };
  restartQ();

  /* ---------- journey: five phone screens ---------- */
  const screens = $$('.journey .scr'), steps = $$('.stp');
  let cur = -1, clock = null;
  const tw = [];
  const kill = () => { tw.splice(0).forEach(t => t.kill()); clearInterval(clock); };
  const run = {
    0(){ // countdown to general sale
      let s = 47 * 3600 + 59 * 60 + 58;
      const paint = () => { $('#cH').textContent = String(Math.floor(s / 3600)).padStart(2, '0'); $('#cM').textContent = String(Math.floor(s / 60) % 60).padStart(2, '0'); $('#cS').textContent = String(s % 60).padStart(2, '0'); };
      paint(); if(!REDUCE) clock = setInterval(() => { s--; paint(); }, 1000);
    },
    1(){ // extra tickets fill the limit
      const o = {q: 4};
      tw.push(gsap.to(o, {q: 14, duration: REDUCE ? 0 : 2.2, delay: .4, ease: 'steps(10)', onUpdate: () => {
        const q = Math.round(o.q); $('#qty').textContent = q; $('#limTxt').textContent = q + ' of 20'; $('#limBar').style.width = (q / 20 * 100) + '%';
      }}));
    },
    2(){ // queue skipped
      const o = {p: 4812};
      $('#qNote').textContent = '⚡ Skip online queue — Diamond & Black';
      tw.push(gsap.to(o, {p: 0, duration: REDUCE ? 0 : 1.8, delay: .5, ease: 'expo.in', onUpdate: () => {
        $('#qpos').textContent = D.fmt(Math.round(o.p)); $('#qBar').style.width = (100 - o.p / 4812 * 100) + '%';
      }, onComplete: () => { $('#qpos').textContent = "You're in"; $('#qNote').textContent = '✓ Queue skipped — choose your seats'; }}));
    },
    3(){ // resale multiplier climbs, sparkline draws
      const o = {r: 1}, path = $('#sparkPath'), len = path.getTotalLength();
      path.style.strokeDasharray = len;
      tw.push(gsap.fromTo(path, {strokeDashoffset: len}, {strokeDashoffset: 0, duration: REDUCE ? 0 : 1.6, ease: 'power2.inOut'}));
      tw.push(gsap.to(o, {r: 5, duration: REDUCE ? 0 : 1.6, ease: 'power2.inOut', onUpdate: () => { $('#rx').textContent = o.r.toFixed(1); }}));
    },
    4(){ // deals tick on
      tw.push(gsap.fromTo('.s4 .dl', {x: 30, opacity: 0}, {x: 0, opacity: 1, stagger: .15, duration: .6, ease: 'back.out(1.6)'}));
      tw.push(gsap.fromTo('.s4 .dl i', {scale: 0}, {scale: 1, stagger: .15, delay: .35, duration: .5, ease: 'back.out(3)'}));
    }
  };
  function setStep(i){
    if(i === cur) return;
    cur = i; kill();
    screens.forEach((s, k) => s.classList.toggle('on', k === i));
    steps.forEach((s, k) => s.classList.toggle('on', k === i));
    run[i]();
  }
  steps.forEach((s, i) => ScrollTrigger.create({trigger: s, start: 'top 60%', end: 'bottom 60%',
    onToggle: st => { if(st.isActive) setStep(i); }}));
  setStep(0);

  /* ---------- bento: spotlight + members counter ---------- */
  if(FINE) $$('.tile').forEach(t => t.addEventListener('pointermove', e => {
    const r = t.getBoundingClientRect();
    t.style.setProperty('--mx', (e.clientX - r.left) + 'px'); t.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }));
  const mem = {v: REDUCE ? 10 : 0};
  $('#memN').textContent = mem.v;
  $('#ctaBtn').addEventListener('click', e => FX.burstFrom(e.currentTarget, {crowns: true, count: 150, power: 14}));

  if(REDUCE) return;

  /* ---------- motion ---------- */
  gsap.timeline({defaults: {ease: 'power4.out'}})
    .from('.hd', {y: -40, opacity: 0, duration: 1}, .1)
    .from('.hcopy > *', {y: 34, opacity: 0, stagger: .08, duration: 1.1}, .2)
    .from('.hphone .phone', {y: 120, rotation: 8, opacity: 0, duration: 1.4, ease: 'expo.out'}, .35)
    .from('.float', {scale: .5, opacity: 0, stagger: .15, duration: .8, ease: 'back.out(2)'}, 1);
  gsap.to('.f1', {y: -14, duration: 2.6, yoyo: true, repeat: -1, ease: 'sine.inOut'});
  gsap.to('.f2', {y: 12, duration: 3, yoyo: true, repeat: -1, ease: 'sine.inOut'});
  if(FINE){
    const ry = gsap.quickTo('.hphone .phone', 'rotationY', {duration: .8, ease: 'power3'}), rx = gsap.quickTo('.hphone .phone', 'rotationX', {duration: .8, ease: 'power3'});
    gsap.set('.hphone', {perspective: 1000});
    $('.hero').addEventListener('pointermove', e => { ry((e.clientX / innerWidth - .5) * 16); rx((e.clientY / innerHeight - .5) * -12); });
  }
  $$('.jh').forEach(h => gsap.from(h.children, {y: 34, opacity: 0, stagger: .08, duration: 1, ease: 'power3.out', scrollTrigger: {trigger: h, start: 'top 85%', once: true}}));
  gsap.from('.tile', {y: 60, opacity: 0, scale: .96, stagger: {each: .06, from: 'start'}, duration: 1, ease: 'power3.out', clearProps: 'transform,opacity',
    scrollTrigger: {trigger: '.bento', start: 'top 80%', once: true}});
  gsap.to(mem, {v: 10, duration: 1.8, ease: 'power2.out', scrollTrigger: {trigger: '.t-members', start: 'top 85%', once: true},
    onUpdate: () => { $('#memN').textContent = Math.round(mem.v); }});
  gsap.from('.pc', {y: 70, opacity: 0, stagger: .1, duration: 1.1, ease: 'power3.out', clearProps: 'transform,opacity', scrollTrigger: {trigger: '#pgrid', start: 'top 82%', once: true}});
  gsap.from('.qa', {y: 30, opacity: 0, stagger: .06, duration: .8, ease: 'power3.out', scrollTrigger: {trigger: '#faqList', start: 'top 85%', once: true}});
  gsap.from('.ctabox', {y: 80, scale: .94, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: {trigger: '.cta', start: 'top 80%', once: true}});
  gsap.to('.ctabox .cb', {rotation: 360, ease: 'none', scrollTrigger: {trigger: '.cta', start: 'top bottom', end: 'bottom top', scrub: true}});
})();
