// Cart drawer
import { h, openLayerEl, closeLayer, money, toast } from './dom.js';
import { art } from './art.js';
import { state, save, subscribe } from '../state.js';
import { track } from '../tracking.js';
import { COUPONS, FRIENDS } from '../data.js';
import { totals, gaCart, removeLine, addOne, shopName, couponAllowed, needsShipping, threshold } from '../cart.js';
import { openShare } from './share.js';

// Asked once per session, only when the bag is closed with something in it
let surveyed = false;
function exitSurvey() {
  if (surveyed || !state.cart.length) return;
  surveyed = true;
  openLayerEl(h('div.stack', h('h2', 'What stopped you?'), h('p.muted', 'One tap helps us. Your bag stays as it is.'),
    h('div.row', [['price', 'Price'], ['delivery_cost', 'Delivery cost'], ['browsing', 'Just browsing'], ['come_back', 'Will come back']].map(([id, label]) =>
      h('button.chip', { ev: 'exit_survey_submit', onclick: () => { track('exit_survey_submit', { reason: id, value: gaCart().value, currency: 'EUR' }); closeLayer(); toast('Thank you', '🙏'); } }, label)))), { label: 'What stopped you?' });
}
export const lineArt = l => l.pieces
  ? h('div.thumb.multi', l.pieces.slice(0, 4).map(x => h('span', { html: art(x.art, x.colors) })))
  : h('div.thumb', { html: art(l.art, l.colors) });

export function freeBar() {
  const t = totals();
  if (!needsShipping()) return null;
  const pct = Math.min(100, (1 - t.missing / threshold()) * 100);
  return h('div.freebar', h('p', t.free ? 'Free delivery unlocked 🎉' : h('span', 'Add ', h('b', money(t.missing)), ' for free delivery')),
    h('div.bar', { role: 'progressbar', 'aria-valuenow': Math.round(pct), 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-label': 'Free delivery progress' }, h('i', { style: { width: pct + '%' } })));
}
export function couponBox(redraw) {
  const inp = h('input', { placeholder: 'Coupon code', 'aria-label': 'Coupon code', value: state.coupon || '' });
  const apply = code => {
    const c = code.trim().toUpperCase();
    if (!c) state.coupon = null;
    else if (couponAllowed(c)) { state.coupon = c; toast(COUPONS[c].label, '🏷️'); }
    else toast('That code is not valid', '⚠️');
    save(); redraw();
  };
  return h('div.coupon',
    h('form.row', { onsubmit: e => { e.preventDefault(); apply(inp.value); } }, inp, h('button.btn.ghost', 'Apply')),
    h('div.row', ['WELCOME10', ...state.coupons].filter(c => c !== state.coupon).map(c => h('button.chip', { type: 'button', onclick: () => apply(c) }, `Use ${c}`)),
      state.coupon && h('button.chip', { type: 'button', onclick: () => apply('') }, `Remove ${state.coupon}`)),
    state.credit > 0 && h('label.check', h('input', { type: 'checkbox', checked: state.useCredit, onchange: e => { state.useCredit = e.target.checked; save(); redraw(); } }), ` Use my ${money(state.credit)} referral credit`));
}
export function totalRows(t, showShip) {
  const r = (a, b, c) => h('div.trow' + (c ? '.' + c : ''), h('span', a), h('span', b));
  return h('div.totals', r('Subtotal', money(t.sub)), t.discount > 0 && r(`Coupon ${state.coupon}`, '-' + money(t.discount)),
    showShip && needsShipping() && r('Delivery', t.shipping ? money(t.shipping) : t.free || t.shipId ? 'Free' : 'Not chosen yet'), t.credit > 0 && r('Referral credit', '-' + money(t.credit)), r('Total', money(t.total), 'big'));
}

function groupBox(redraw) {
  const on = state.group.length > 0;
  return h('div.group', h('b', on ? 'Group bag' : 'Shop together'), h('p.small', on ? `You and ${state.group.map(id => FRIENDS.find(f => f.id === id)?.name).join(', ')} (demo). Split the payment at checkout.` : 'Add demo friends to this bag and split the payment.'),
    h('div.row', FRIENDS.map(f => h('button.chip.mini', { ev: 'group_cart_create', 'aria-pressed': String(state.group.includes(f.id)), onclick: () => {
      const had = state.group.length; state.group = state.group.includes(f.id) ? state.group.filter(x => x !== f.id) : [...state.group, f.id]; save();
      if (!had) track('group_cart_create', { members: state.group.length + 1, ...gaCart() });
      redraw();
    } }, h('i.dot', { style: { background: f.color } }), f.name))));
}
export function openCart() {
  track('view_cart', gaCart());
  const body = h('div.cartbody');
  const draw = () => {
    body.replaceChildren(h('h2', 'Your bag'), ...(state.cart.length ? [
      freeBar() || '',
      h('ul.lines', state.cart.map(l => h('li', lineArt(l),
        h('div.grow', h('b', l.name), h('p.muted.small', [shopName(l.shop), l.option].filter(Boolean).join(', ')),
          l.pieces && h('p.muted.small', l.pieces.map(x => x.name).join(' + ')),
          h('div.qty',
            h('button', { 'aria-label': `Remove one ${l.name}`, ev: 'remove_from_cart', onclick: () => removeLine(l.key, 1) }, '−'),
            h('span', String(l.qty)),
            l.type !== 'service' && h('button', { 'aria-label': `Add one ${l.name}`, onclick: () => addOne(l.key) }, '+'),
            h('button.linkbtn', { onclick: () => removeLine(l.key) }, 'Remove'))),
        h('b', money(l.price * l.qty))))),
      couponBox(draw), groupBox(draw), totalRows(totals()),
      h('button.btn.big', { ev: 'begin_checkout', onclick: () => { closeLayer(); location.hash = '#/checkout'; } }, 'Go to checkout'),
      h('button.btn.ghost.big', { ev: 'share', onclick: () => openShare('cart', { title: 'Share cart & vibe with a friend', withCart: true, text: 'Look what I found at Go For It' }) }, 'Share cart & vibe with a friend'),
    ] : [h('div.empty', h('p', 'Nothing in your bag yet.'), h('button.btn', { onclick: () => { closeLayer(); location.hash = '#/level-1/thread'; } }, 'Let the stylist help'))]));
  };
  draw();
  const off = subscribe(draw);
  openLayerEl(body, { kind: 'drawer', label: 'Your bag', onClose: reason => { off(); if (reason === 'user') exitSurvey(); } });
}
