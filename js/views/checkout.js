import { h, money } from '../ui/dom.js';
import { state, save, subscribe } from '../state.js';
import { track } from '../tracking.js';
import { SHIPPING, PAYMENTS, RULES, FRIENDS } from '../data.js';
import { gaCart, totals, needsShipping, placeOrder, threshold } from '../cart.js';
import { lineArt, totalRows, couponBox, freeBar } from '../ui/cartview.js';
import { rewardOrder, progress, pointsFor } from '../loyalty.js';
import { openShare } from '../ui/share.js';
import { wrapBox } from '../ui/giftcards.js';

export function checkout() {
  const root = h('div.wrap.checkout');
  let ship = null, pay = null, split = false, seen = null, placing = false;
  const signature = () => JSON.stringify([state.cart.map(l => [l.key, l.qty]), state.coupon, totals(ship).coupon, state.useCredit, state.credit, state.giftBalance, state.wrap, state.group]);
  // Runs on arrival and whenever the bag changes from the drawer
  function refresh() {
    if (placing || signature() === seen) return;
    seen = signature();
    if (!state.cart.length) return root.replaceChildren(h('h1', 'Checkout'), h('p', 'Your bag is empty.'), h('a.btn', { href: '#/atrium' }, 'Back to the atrium'));
    if (!needsShipping()) ship = null;
    if (!state.group.length) split = false;
    if (!state.checkoutOpen) { state.checkoutOpen = true; save(); track('begin_checkout', gaCart()); presetShipping(); } // one per attempt
    else if (first) presetShipping();
    draw();
  }
  let first = true;
  const presetShipping = () => {
    ship = needsShipping() ? state.shipPref : null;
    if (ship) track('add_shipping_info', { ...gaCart(), shipping_tier: ship, shipping: totals(ship).shipping, origin: 'saved_preference' });
  };
  function pointsText(t, n) {
    const pts = pointsFor({ ...t, lines: state.cart }, n), cards = state.cart.some(l => l.type === 'giftcard');
    return [n > 1 && `Your share is ${money(t.total / n)}.`, (pts > 0 || !cards) && `You will earn ${pts} ${pts === 1 ? 'point' : 'points'}.`, cards && 'Gift cards give points when their balance is used, not when they are bought.'].filter(Boolean).join(' ');
  }
  function draw() {
    if (!state.cart.length) return;
    const n = split ? state.group.length + 1 : 1, t = totals(ship), ready = (ship || !needsShipping()) && pay;
    const opt = (o, cur, ev, note, fn) => h('button.option', { role: 'radio', 'aria-checked': String(cur === o.id), ev, onclick: fn }, h('span.ico', { 'aria-hidden': 'true' }, o.icon), h('span.grow', h('b', o.label), note && h('small', note)));
    root.replaceChildren(h('h1', 'Checkout'), h('p.demoBanner', 'Demo: no real payment. Nothing is charged and no card details are asked for.'),
      h('div.checkGrid', h('div.stack',
        needsShipping() && h('section.panel', h('h2', 'Delivery'), h('div.options', { role: 'radiogroup', 'aria-label': 'Delivery' }, SHIPPING.map(s => opt(s, ship, 'add_shipping_info', `${s.note}. ${!s.price || t.free ? 'Free' : money(s.price)}`, () => {
          if (ship !== s.id) { ship = s.id; track('add_shipping_info', { ...gaCart(), shipping_tier: s.id, shipping: totals(ship).shipping, free_threshold: threshold() }); } draw(); })))),
        h('section.panel', h('h2', 'Payment'), h('div.options', { role: 'radiogroup', 'aria-label': 'Payment' }, PAYMENTS.map(p => opt(p, pay, 'add_payment_info', p.id === 'bnpl' ? `3 x ${money(t.total / n / 3)}, no interest` : 'Simulated', () => {
          if (pay !== p.id) { pay = p.id; track('add_payment_info', { ...gaCart(), payment_type: p.id }); } draw(); })))),
        state.group.length > 0 && h('section.panel', h('h2', 'Group bag'), h('p', `You and ${state.group.map(id => FRIENDS.find(f => f.id === id)?.name).join(', ')} (demo friends).`), h('div.options', { role: 'radiogroup', 'aria-label': 'Split payment' }, opt({ id: 'no', icon: '🙋', label: 'I pay everything' }, split ? 'yes' : 'no', 'split_payment_select', money(t.total), () => { split = false; draw(); }), opt({ id: 'yes', icon: '🤝', label: `Split in ${state.group.length + 1}` }, split ? 'yes' : 'no', 'split_payment_select', `${money(t.total / (state.group.length + 1))} each`, () => { if (!split) { split = true; track('split_payment_select', { members: state.group.length + 1, share: +(t.total / (state.group.length + 1)).toFixed(2), value: t.total }); } draw(); })))),
      h('aside.panel.summary', h('h2', 'Summary'), freeBar(), h('ul.lines', state.cart.map(l => h('li', lineArt(l), h('div.grow', h('b', l.name), h('p.muted.small', [l.qty > 1 && `x${l.qty}`, l.option].filter(Boolean).join(', '))), h('span', money(l.price * l.qty))))),
        wrapBox(draw) || '', couponBox(draw), totalRows(t, true), h('p.muted.small', pointsText(t, n)),
        h('button.btn.big', { ev: 'purchase', disabled: !ready, onclick: () => {
          placing = true;
          const order = placeOrder(ship, pay, n), reward = rewardOrder(order);
          Object.assign(state.orders[0], reward); save();
          location.hash = '#/order/' + order.id;
        } }, ready ? `Complete purchase, ${money(t.total / n)}` : needsShipping() && !ship ? 'Choose a delivery' : 'Choose a payment'))));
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
    h('h1', 'Done. It is yours.'), h('p', 'Order ', h('b', o.id), `, ${o.split > 1 ? `${money(o.total / o.split)}, your share of ${money(o.total)}` : money(o.total)} (simulated)`, ship && `, ${ship.label.toLowerCase()}`, '.'),
    svc.length > 0 && h('p', 'Booked: ' + svc.map(s => `${s.name}, ${s.option}`).join('; ') + '.'),
    h('div.reward', h('p.price.xl', `+${o.pts || 0} ${o.pts === 1 ? 'point' : 'points'}`), o.lines.some(l => l.type === 'giftcard') && h('p.muted', 'Gift cards give points when their balance is used.'), o.up && h('p.tag.gold', `You are now ${o.up}`),
      h('div.bar', h('i', { style: { width: p.pct + '%' } })), h('p.muted', p.next ? `${money(p.left)} more this quarter to reach ${p.next.id}.` : 'Gold level reached this quarter.')),
    h('h2', `Give €${RULES.referralCredit}, get €${RULES.referralCredit}`), h('p', 'Tell a friend what you found.'),
    h('div.row', h('button.btn', { ev: 'share', onclick: () => openShare('purchase', { title: 'Invite a friend' }) }, 'Invite a friend'), h('a.btn.ghost', { href: '#/atrium' }, 'Keep wandering'))));
}
