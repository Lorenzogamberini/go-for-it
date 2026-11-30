import { h, $, money, openLayerEl, closeLayer } from './dom.js';
import { state, save, subscribe } from '../state.js';
import { count, shopName } from '../cart.js';
import { progress } from '../loyalty.js';
import { openCart } from './cartview.js';
import { openShare } from './share.js';
import { building } from '../views/building.js';
import { RULES } from '../data.js';
import { togglePM } from './pm.js';

export function openMap() { openLayerEl(h('div.stack', h('h2', 'Mall map'), building({ map: true, onGo: closeLayer })), { kind: 'modal.wide', label: 'Mall map' }); }
export function openClub() {
  const p = progress();
  openLayerEl(h('div.stack', h('h2', 'Your club'),
    h('div.clubTop', h('div', h('p.price.xl', String(state.points)), h('p.muted', 'points')), h('div', h('p.price.xl', p.cur.id), h('p.muted', 'level')), h('div', h('p.price.xl', money(state.credit)), h('p.muted', 'credit'))),
    h('div', h('div.bar.ticks', h('i', { style: { width: p.pct + '%' } }), RULES.levels.slice(1).map(l => h('span.tick', { style: { left: l.min / p.goal * 100 + '%' } }, l.id))), h('p.muted.small', { style: { 'margin-top': '26px' } }, `${money(p.spend)} spent this quarter. ${p.next ? `${money(p.left)} to ${p.next.id}.` : 'You are Gold.'}`)),
    state.pendingPoints > 0 && h('p', `${state.pendingPoints} points pending until a friend joins.`),
    h('button.btn', { ev: 'share', onclick: () => openShare('invite', { title: `Give €${RULES.referralCredit}, get €${RULES.referralCredit}` }) }, 'Invite a friend'),
    state.bookings.length > 0 && h('div', h('h3', 'Bookings'), h('ul.plain', state.bookings.map(b => h('li', h('b', b.name), ` ${b.option}, ${shopName(b.shop)}`)))),
    state.orders.length > 0 && h('div', h('h3', 'Orders'), h('ul.plain', state.orders.slice(0, 5).map(o => h('li', h('b', o.id), ` ${money(o.total)}`))))), { kind: 'drawer', label: 'Your club' });
}
const bag = () => h('button.navbtn.bag', { ev: 'view_cart', 'aria-label': 'Open your bag', onclick: openCart }, h('span.navico', { html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l1 13H4zM8 8a4 4 0 018 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>' }), h('span.navlabel', 'Bag'), h('span.count', { hidden: true }));
const mapBtn = () => h('button.navbtn', { ev: 'floor_change', onclick: openMap }, h('span.navico', { html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2zM9 4v14M15 6v14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>' }), h('span.navlabel', 'Map'));

export function header() {
  const club = h('button.club', { ev: 'earn_points', 'aria-label': 'Your club, points and level', onclick: openClub });
  const pm = h('button.pmToggle', { role: 'switch', 'aria-checked': String(state.pm), onclick: togglePM }, h('span', 'PM Mode'), h('i'));
  const head = h('header.top', h('a.logo', { href: '#/atrium' }, 'Go For It'), h('p.where', { id: 'where' }), h('div.topNav', mapBtn(), club, pm, bag()));
  const bottom = h('nav.bottomNav', { 'aria-label': 'Main' }, h('a.navbtn', { href: '#/atrium' }, h('span.navico', { html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11q4-7 9-5t9 1v13H3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>' }), h('span.navlabel', 'Atrium')), mapBtn(),
    h('button.navbtn', { onclick: openClub }, h('span.navico', { html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3.1 1.2-6.2L3 9.6l6.3-.8z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>' }), h('span.navlabel', 'Club')), bag());
  const sync = () => {
    const p = progress();
    club.replaceChildren(h('span.lv.' + p.cur.id.toLowerCase(), p.cur.id), h('span.bar', h('i', { style: { width: p.pct + '%' } })), h('span', `${state.points} pts`));
    const n = count();
    [head, bottom].forEach(r => { const c = $('.count', r); c.textContent = n; c.hidden = !n; });
    pm.setAttribute('aria-checked', String(state.pm));
  };
  subscribe(sync); sync();
  document.addEventListener('cart:bump', () => [head, bottom].forEach(r => { const b = $('.bag', r); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }));
  return [head, bottom];
}
export { save };
