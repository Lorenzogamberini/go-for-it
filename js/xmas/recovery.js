// Abandoned bag: noticed when the visitor comes back, with a small incentive and a preview of the e-mail
import { h, money, openLayerEl, closeLayer, toast } from '../ui/dom.js';
import { art } from '../ui/art.js';
import { state, save } from '../state.js';
import { track } from '../tracking.js';
import { RECOVERY as R } from '../data.js';
import { gaCart, count, grantCoupon, product, addProduct } from '../cart.js';
import { requestPopup } from '../ui/popups.js';
import { openCart } from '../ui/cartview.js';

const forced = new URLSearchParams(location.search).get('cart_recovery') === 'now';
const leave = () => { state.left = state.cart.length ? { at: Date.now() } : null; save(); };
const list = () => h('ul.lines', state.cart.slice(0, 4).map(l => h('li', h('span.thumb', { html: art(l.pieces ? l.pieces[0].art : l.art, l.pieces ? l.pieces[0].colors : l.colors) }), h('span.grow', l.name), h('b', money(l.price * l.qty)))));
function ask() {
  const n = count();
  track('cart_abandon', { items: n, value: gaCart().value, currency: 'EUR', minutes_away: state.left ? Math.round((Date.now() - state.left.at) / 60000) : 0, forced });
  state.left = null; save();
  requestPopup({ id: 'recovery', priority: 3, urgent: forced, ready: () => count() > 0, show: done => {
    track('cart_recovery_view', { items: n, value: gaCart().value });
    openLayerEl(h('div.stack', h('h2', 'Welcome back'), h('p', `You left ${n} ${n === 1 ? 'item' : 'items'} in your cart, here ${n === 1 ? 'it is' : 'they are'} with ${R.pct}% off for the next hour.`), list(), h('div.row', h('button.btn', { ev: 'cart_recovery_click', onclick: () => { track('cart_recovery_click', { items: n, value: gaCart().value }); state.recovering = true; grantCoupon('BACK' + R.pct, { pct: R.pct, until: Date.now() + R.minutes * 60000, label: `${R.pct}% off your bag`, origin: 'cart_recovery' }); closeLayer(); setTimeout(openCart, 60); } }, `Take ${R.pct}% off`), h('button.btn.ghost', { onclick: () => closeLayer() }, 'Not now'))), { label: 'Welcome back', onClose: () => done() });
  } });
}
let started = false;
export function startRecovery() {
  if (started) return; started = true;
  const away = () => state.cart.length && state.left && Date.now() - state.left.at >= R.afterMin * 60000;
  if (forced) { if (!state.cart.length) R.demoItems.map(product).forEach(p => addProduct(p, p.sizes?.[3], { source_feature: 'recovery_demo' })); ask(); }
  else if (away()) ask();
  else state.left = null;
  addEventListener('pagehide', leave);
  document.addEventListener('visibilitychange', () => { if (document.hidden) leave(); else { if (away()) ask(); else state.left = null; } });
}
export function emailPreview() {
  openLayerEl(h('div.stack', h('h2', 'Recovery e-mail (preview)'), h('p.muted.small', 'Nothing is sent: this is what the visitor would receive one hour after leaving.'), h('div.mail', h('p.mailHead', h('b', 'Go For It'), h('span', 'Your bag is still warm')), h('p', 'Hi, you left something under the glass roof.'), state.cart.length ? list() : h('p.muted', 'The bag is empty now, so the e-mail would not be sent.'), h('p', h('b', `${R.pct}% off`), ` if you come back within ${R.minutes} minutes.`), h('span.btn', 'Back to my bag'), h('p.small.muted', 'You receive this because you started a bag. Unsubscribe at any time.'))), { label: 'Recovery e-mail' });
}
