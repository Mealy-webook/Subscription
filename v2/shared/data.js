/* Product facts shared by directions C–F (same numbers as v1 — copy around them may change). */
window.WBK = {
  plans: [
    {key: 'riyadh', name: 'Riyadh Season', tag: 'For Riyadh Season regulars', seal: '../assets/seal_riyadh.png',
     accent: '#3e6df0', price: 10, old: 15, extra: '+1', resell: '1.5x', early: null, deals: false, netflix: null},
    {key: 'gold', name: 'Gold', tag: 'For frequent fans', seal: '../assets/seal_gold.png',
     accent: '#e9a23b', price: 200, old: 252, extra: '+2', resell: '3x', early: '1h', deals: true, netflix: '10%'},
    {key: 'diamond', name: 'Diamond', tag: 'For fans who want it all', seal: '../assets/seal_diamond.png',
     accent: '#2ed3c3', price: 2000, old: 2500, extra: '+5', resell: '4x', early: '12h', deals: true, netflix: '10%'},
    {key: 'black', name: 'Black', tag: 'The ultimate experience', seal: '../assets/seal_black.png',
     accent: '#ff2c79', price: 10000, old: 15000, extra: '+10', resell: '5x', early: '48h', deals: true, netflix: '10%', top: true}
  ],
  // comparison rows: Basic (free), Riyadh, Gold, Diamond, Black
  compare: [
    ['Ticket allowance', ['5', '5', '7', '10', '20']],
    ['Extra tickets', ['—', '+1', '+2', '+5', '+10']],
    ['Resell up to', ['1.5x', '1.5x', '3x', '4x', '5x']],
    ['Early ticket access', ['—', '—', '1h', '12h', '48h']],
    ['Super Deals discounts', ['—', '—', '✓', '✓', '✓']],
    ['Netflix discount', ['—', '—', '10%', '10%', '10%']],
    ['Fast track', ['—', '—', '—', '✓', '✓']],
    ['Skip online queue', ['—', '—', '—', '✓', '✓']],
    ['Ticket upgrades', ['—', '—', '—', '✓', '✓']]
  ],
  perks: [
    {key: 'extra', title: 'Extra tickets', icon: '../assets/perk_ticket.png'},
    {key: 'early', title: 'Priority access', icon: '../assets/perk_rope.png'},
    {key: 'content', title: 'Exclusive content', icon: '../assets/perk_projector.png'},
    {key: 'resale', title: 'Resale earnings', icon: '../assets/perk_moneybag.png'}
  ],
  deals: [
    {brand: 'MBC', logo: '../assets/partner_mbc_logo.png', img: '../assets/shahid_vip.png',
     title: 'Why pick 1 when you can get all?', body: 'Shahid, Disney+ and OSN+ bundled — save up to 35%.', cta: 'Get the bundle'},
    {brand: 'Anghami', logo: '../assets/partner_anghami_logo.png', img: '../assets/anghami_free_music.png',
     title: 'Your first month, on us', body: 'Anghami Premium free for a month, then member pricing.', cta: 'Claim your free month'},
    {brand: 'Bolt', logo: '../assets/partner_bolt_logo.png', img: '../assets/bolt_drive.png',
     title: 'Ride your first month free', body: 'A month of Bolt rides covered, then ongoing member discounts.', cta: 'Unlock the deal'}
  ],
  reviews: [
    {quote: 'Priority booking gave me peace of mind during high-demand events.', name: 'Omar K.', plan: 'Gold member', init: 'OK'},
    {quote: 'I got my tickets before the general sale even opened.', name: 'Layla A.', plan: 'Diamond member', img: '../assets/avatar2.jpg'},
    {quote: 'The resale limits paid for my membership in one weekend.', name: 'Faisal T.', plan: 'Black member', img: '../assets/avatar3.jpg'}
  ],
  faq: [
    ['Can I try WBK+ for free?', 'Yes — every new member gets a 7-day free trial. Cancel before it ends and pay nothing.'],
    ['Which WBK+ plans are available?', 'Riyadh Season, Gold, Diamond and Black — pay monthly, or save 50% with annual billing.'],
    ['How do I cancel my subscription?', 'Any time, from your account settings. Benefits stay active until your billing period ends.'],
    ['What do Super Deals include?', 'Members-only discounts at partner restaurants, brands and venues — refreshed monthly.'],
    ['Which ticket types can I book?', 'Standard, Premium and member-only tickets — with early access on high-demand events.']
  ],
  brands: [1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => '../assets/brand' + i + '.png'),
  fmt: n => n.toLocaleString('en-US'),
  // v1 shows annual pricing by default; monthly billing doubles it ("save 50% annually")
  price: (p, annual) => p.price * (annual ? 1 : 2)
};
