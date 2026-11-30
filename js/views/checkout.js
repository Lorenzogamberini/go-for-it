import { h, money, toast } from '../ui/dom.js';
import { state, save, subscribe } from '../state.js';
import { track } from '../tracking.js';
import { SHIPPING, PAYMENTS, RULES } from '../data.js';
import { gaCart, totals, needsShipping, placeOrder, threshold } from '../cart.js';
import { lineArt, totalRows, couponBox, freeBar } from '../ui/cartview.js';
import { rewardOrder, progress } from '../loyalty.js';
import { openShare } from '../ui/share.js';

export function checkout() {
  const root = h('div.wrap.checkout');
  let ship = null, pay = null, seen = null, placing = false;
  const signature = () => JSON.stringify([state.cart.map(l => [l.key, l.qty]), state.coupon, state.useCredit, state.credit]);
  // Runs on arrival and whenever the bag changes from the drawer
  function refresh() {
    if (placing || signature() === seen) return;
    seen = signature();
    if (!state.cart.length) return root.replaceChildren(h('h1', 'Checkout'), h('p', 'Your bag is empty.'), h('a.btn', { href: '#/atrium' }, 'Back to the atrium'));
    if (!needsShipping()) ship = null;
    if (!state.checkoutOpen) { state.checkoutOpen = true; save(); track('begin_checkout', gaCart()); presetShipping(); } // one per attempt
    else if (first) presetShipping();
    draw();
  }
  let first = true;
  const presetShipping = () => {
    ship = needsShipping() ? state.shipPref : null;
    if (ship) track('add_shipping_info', { ...gaCart(), shipping_tier: ship, shipping: totals(ship).shipping, origin: 'saved_preference' });
  };
  function draw() {
    if (!state.cart.length) return;
    const t = totals(ship), ready = (ship || !needsShipping()) && pay;
    const opt = (o, cur, ev, note, fn) => h('button.option', { role: 'radio', 'aria-checked': String(cur === o.id), ev, onclick: fn }, h('span.ico', { 'aria-hidden': 'true' }, o.icon), h('span.grow', h('b', o.label), note && h('small', note)));
    root.replaceChildren(h('h1', 'Checkout'), h('p.demoBanner', 'Demo: no real payment. Nothing is charged and no card details are asked for.'),
      h('div.checkGrid', h('div.stack',
        needsShipping() && h('section.panel', h('h2', 'Delivery'), h('div.options', { role: 'radiogroup', 'aria-label': 'Delivery' }, SHIPPING.map(s => opt(s, ship, 'add_shipping_info', `${s.note}. ${!s.price || t.free ? 'Free' : money(s.price)}`, () => {
          if (ship !== s.id) { ship = s.id; track('add_shipping_info', { ...gaCart(), shipping_tier: s.id, shipping: totals(ship).shipping, free_threshold: threshold() }); } draw(); })))),
        h('section.panel', h('h2', 'Payment'), h('div.options', { role: 'radiogroup', 'aria-label': 'Payment' }, PAYMENTS.map(p => opt(p, pay, 'add_payment_info', p.id === 'bnpl' ? `3 x ${money(t.total / 3)}, no interest` : 'Simulated', () => {
          if (pay !== p.id) { pay = p.id; track('add_payment_info', { ...gaCart(), payment_type: p.id }); } draw(); }))))),
      h('aside.panel.summary', h('h2', 'Summary'), freeBar(), h('ul.lines', state.cart.map(l => h('li', lineArt(l), h('div.grow', h('b', l.name), h('p.muted.small', [l.qty > 1 && `x${l.qty}`, l.option].filter(Boolean).join(', '))), h('span', money(l.price * l.qty))))),
        couponBox(draw), totalRows(t, true), h('p.muted.small', `You will earn ${Math.floor(t.goods * RULES.pointsPerEuro)} points.`),
        h('button.btn.big', { ev: 'purchase', disabled: !ready, onclick: () => {
          placing = true;
          const order = placeOrder(ship, pay), reward = rewardOrder(order);
          Object.assign(state.orders[0], reward); save();
          location.hash = '#/order/' + order.id;
        } }, ready ? `Complete purchase, ${money(t.total)}` : needsShipping() && !ship ? 'Choose a delivery' : 'Choose a payment'))));
  }
  refresh(); first = false;
  root.stop = subscribe(refresh);
  return root;
}

export function confirmation(id) {
  const o = state.orders.find(x => x.id === id);
  if (!o) return h('div.wrap.checkout', h('h1', 'Order not found'), h('a.btn', { href: '#/atrium' }, 'Back to the atrium'));
  const p = progress(), svc = o.lines.filter(l => l.type === 'service'), ship = SHIPPING.find(s => s.id === o.shipId);
  return h('div.wrap.checkout.confirm', h('section.panel.stack',
    h('h1', 'Done. It is yours.'), h('p', 'Order ', h('b', o.id), `, ${money(o.total)} (simulated)`, ship && `, ${ship.label.toLowerCase()}`, '.'),
    svc.length > 0 && h('p', 'Booked: ' + svc.map(s => `${s.name}, ${s.option}`).join('; ') + '.'),
    h('div.reward', h('p.price.xl', `+${o.pts || 0} points`), o.up && h('p.tag.gold', `You are now ${o.up}`),
      h('div.bar', h('i', { style: { width: p.pct + '%' } })), h('p.muted', p.next ? `${money(p.left)} more this quarter to reach ${p.next.id}.` : 'Gold level reached this quarter.')),
    h('h2', `Give €${RULES.referralCredit}, get €${RULES.referralCredit}`), h('p', 'Tell a friend what you found.'),
    h('div.row', h('button.btn', { ev: 'share', onclick: () => openShare('purchase', { title: 'Invite a friend' }) }, 'Invite a friend'), h('a.btn.ghost', { href: '#/atrium' }, 'Keep wandering'))));
}
