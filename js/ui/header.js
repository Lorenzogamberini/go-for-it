import { h, $, money, openLayerEl, closeLayer } from './dom.js';
import { state, save, subscribe } from '../state.js';
import { count, shopName } from '../cart.js';
import { progress, passport } from '../loyalty.js';
import { friendShop } from '../friends.js';
import { openWishlist } from './wishlist.js';
import { openSearch, openInfo } from './finder.js';
import { toggleMute, onMusic, nowPlaying } from '../audio.js';
import { openCart } from './cartview.js';
import { openShare } from './share.js';
import { openGiftCards } from './giftcards.js';
import { building } from '../views/building.js';
import { RULES, SHOPS, FRIENDS } from '../data.js';
import { couponInfo, couponAllowed } from '../cart.js';
import { togglePM } from './pm.js';

export function openMap() { openLayerEl(h('div.stack', h('h2', 'Mall map'), building({ map: true, onGo: closeLayer })), { kind: 'modal.wide', label: 'Mall map' }); }
export function openClub() {
  const p = progress();
  openLayerEl(h('div.stack', h('h2', 'Your club'),
    h('div.clubTop', h('div', h('p.price.xl', String(state.points)), h('p.muted', 'points')), h('div', h('p.price.xl', p.cur.id), h('p.muted', 'level')), h('div', h('p.price.xl', money(state.credit)), h('p.muted', 'credit'))),
    h('div', h('div.bar.ticks', h('i', { style: { width: p.pct + '%' } }), RULES.levels.slice(1).map(l => h('span.tick', { style: { left: l.min / p.goal * 100 + '%' } }, l.id))), h('p.muted.small', { style: { 'margin-top': '26px' } }, `${money(p.spend)} spent this quarter. ${p.next ? `${money(p.left)} to ${p.next.id}.` : 'You are Gold.'}`)),
    passportBox(),
    h('div', h('h3', 'Friends in the mall (demo)'), h('ul.friends', FRIENDS.map(f => { const s = friendShop(f.id); return h('li', h('i.face', { style: { background: f.color } }, f.name[0]), h('span.grow', h('b', f.name), h('small', `at ${s.name}`)), h('a.chip.mini', { href: `#/${s.floor}/${s.id}`, onclick: () => setTimeout(closeLayer, 0) }, 'Join')); }))),
    state.coupons.length > 0 && h('div', h('h3', 'Coupons'), h('ul.plain', state.coupons.filter(couponAllowed).map(c => h('li', h('b', c), ` ${couponInfo(c)?.label || ''}`)))),
    state.pendingPoints > 0 && h('p', `${state.pendingPoints} points pending until a friend joins.`),
    h('button.btn.ghost', { onclick: openGiftCards }, state.giftBalance > 0 ? `Gift cards, balance ${money(state.giftBalance)}` : 'Gift cards'),
    h('button.btn', { ev: 'share', onclick: () => openShare('invite', { title: `Give €${RULES.referralCredit}, get €${RULES.referralCredit}` }) }, 'Invite a friend'),
    state.bookings.length > 0 && h('div', h('h3', 'Bookings'), h('ul.plain', state.bookings.map(b => h('li', h('b', b.name), ` ${b.option}, ${shopName(b.shop)}`)))),
    state.orders.length > 0 && h('div', h('h3', 'Orders'), h('ul.plain', state.orders.slice(0, 5).map(o => h('li', h('b', o.id), ` ${money(o.total)}`))))), { kind: 'drawer', label: 'Your club' });
}
function passportBox() {
  const p = passport(), n = RULES.passport.stamps;
  return h('div.passport', h('h3', `Mall Passport ${p.season}`), h('div.stamps', Array.from({ length: Math.max(n, p.stamps.length) }, (_, i) => { const s = SHOPS.find(x => x.id === p.stamps[i]); return h('span.stamp' + (s ? '.on' : ''), s ? { style: { '--shop': s.color } } : {}, s ? s.name : String(i + 1)); })),
    h('p.muted.small', p.done ? `Complete. ${RULES.passport.coupon} is yours.` : `${Math.max(0, n - p.stamps.length)} more ${n - p.stamps.length === 1 ? 'stamp' : 'stamps'}, at least ${RULES.passport.floors} floors (${p.floors} so far).`));
}
const icon = (d, label, ev, fn, cls = '') => h('button.iconbtn' + cls, { 'aria-label': label, title: label, ev, onclick: fn }, h('span.navico', { html: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>` }));
const bag = () => h('button.navbtn.bag', { ev: 'view_cart', 'aria-label': 'Open your bag', onclick: openCart }, h('span.navico', { html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l1 13H4zM8 8a4 4 0 018 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>' }), h('span.navlabel', 'Bag'), h('span.count', { hidden: true }));
const mapBtn = () => h('button.navbtn', { ev: 'floor_change', 'aria-label': 'Map', onclick: openMap }, h('span.navico', { html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>' }), h('span.navlabel', 'Map'));

export function header() {
  const music = icon('M9 18V6l11-2v12M9 18a3 3 0 11-6 0 3 3 0 016 0zM20 16a3 3 0 11-6 0 3 3 0 016 0z', 'Music', 'music_toggle', toggleMute, '.music');
  onMusic(() => sync());
  const club = h('button.club', { ev: 'earn_points', 'aria-label': 'Your club, points and level', onclick: openClub });
  const pm = h('button.pmToggle', { role: 'switch', 'aria-checked': String(state.pm), onclick: togglePM }, h('span', 'PM Mode'), h('i'));
  const head = h('header.top', h('button.skip', { onclick: () => { const v = $('#view'); v.scrollIntoView(); v.focus({ preventScroll: true }); } }, 'Skip to content'), h('a.logo', { href: '#/atrium' }, 'Go For It'), h('p.where', { id: 'where' }), h('div.topNav', icon('M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l5 5', 'Search', 'search', openSearch), icon('M12 20S3 14 3 8.5A4.5 4.5 0 0112 7a4.5 4.5 0 019 1.5C21 14 12 20 12 20z', 'Wishlist', 'add_to_wishlist', openWishlist), music, mapBtn(), club, pm, bag()));
  const info = h('button.infoPoint', { ev: 'concierge_query', onclick: openInfo }, h('b', 'i'), h('span', 'Info Point'));
  const bottom = h('nav.bottomNav', { 'aria-label': 'Main' }, h('a.navbtn', { href: '#/atrium' }, h('span.navico', { html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11q4-7 9-5t9 1v13H3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>' }), h('span.navlabel', 'Atrium')), mapBtn(),
    h('button.navbtn', { onclick: openClub }, h('span.navico', { html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3.1 1.2-6.2L3 9.6l6.3-.8z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>' }), h('span.navlabel', 'Club')), bag());
  const sync = () => {
    const p = progress();
    club.replaceChildren(h('span.lv.' + p.cur.id.toLowerCase(), p.cur.id), h('span.bar', h('i', { style: { width: p.pct + '%' } })), h('span', `${state.points} pts`));
    const n = count();
    [head, bottom].forEach(r => { const c = $('.count', r); c.textContent = n; c.hidden = !n; });
    pm.setAttribute('aria-checked', String(state.pm));
    music.classList.toggle('off', state.muted);
    const label = state.muted ? 'Music off' : `Music on: ${nowPlaying().name}`;
    music.setAttribute('aria-label', label); music.title = label; music.setAttribute('aria-pressed', String(!state.muted));
  };
  subscribe(sync); sync();
  document.addEventListener('cart:bump', () => [head, bottom].forEach(r => { const b = $('.bag', r); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }));
  return [head, bottom, info];
}
export { save };
