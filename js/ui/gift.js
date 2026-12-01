// "Your gift" badge: countdown of time-limited coupons, warnings and expiry
import { h, openLayerEl, closeLayer, money, toast } from './dom.js';
import { state, save, subscribe } from '../state.js';
import { track } from '../tracking.js';
import { SANTA } from '../data.js';
import { couponAllowed, dropCoupon, saving } from '../cart.js';

export const currentGift = () => Object.keys(state.dyn).filter(c => /^(SANTA|BACK)/.test(c) && couponAllowed(c)).sort((a, b) => a.startsWith('BACK') ? 1 : -1)[0] || null;
const left = c => Math.max(0, (state.dyn[c]?.until || 0) - Date.now());
export const clockText = ms => { const s = Math.ceil(ms / 1000); return s >= 3600 ? `${Math.floor(s / 3600)} h ${Math.floor(s % 3600 / 60)} min` : `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
export function giftTimer() { const c = currentGift(); return c ? h('span.giftClock', { 'data-code': c, role: 'timer' }, clockText(left(c))) : null; }
export const conditions = d => [d.ship ? 'Free delivery' : `${d.pct}% off`, d.min ? `on bags of ${money(d.min)} or more` : 'with no minimum', d.shops ? 'in selected shops' : ''].filter(Boolean).join(' ');
export function openGift() {
  const c = currentGift(); if (!c) return;
  const d = state.dyn[c], m = saving(c).missing;
  openLayerEl(h('div.stack', h('h2', 'Your gift'), h('p.price.xl', d.label), h('p', `${conditions(d)}. Code ${c}. It applies by itself in your bag and does not add up with other coupons.`),
    h('p', 'Time left: ', giftTimer()), state.cart.length && m > 0 ? h('p', `Spend ${money(m)} more to unlock it.`) : null,
    h('button.btn', { onclick: () => closeLayer() }, 'Keep shopping')), { label: 'Your gift' });
}
export function giftBadge() {
  const b = h('button.giftBadge', { onclick: openGift, hidden: true });
  const draw = () => { const c = currentGift(); b.hidden = !c; if (c) { const ms = left(c); b.replaceChildren(h('span', { 'aria-hidden': 'true' }, '🎁'), ' Your gift ', h('span.giftClock', { 'data-code': c }, clockText(ms))); b.setAttribute('aria-label', `Your gift: ${state.dyn[c].label}`); } };
  draw(); subscribe(draw);
  return b;
}
let timer = 0;
export function startGiftClock() {
  if (timer) return;
  timer = setInterval(() => {
    for (const c of Object.keys(state.dyn)) {
      const d = state.dyn[c]; if (!d.until) continue;
      const ms = left(c), soon = ms < SANTA.warnMinutes * 60000;
      if (ms <= 0) { track('coupon_expired', { coupon_code: c, origin: d.origin }); dropCoupon(c); if (d.label) toast(`Your gift has expired: ${d.label}`, '⌛'); continue; }
      document.querySelectorAll(`.giftClock[data-code="${c}"]`).forEach(x => { x.textContent = clockText(ms); x.classList.toggle('soon', soon); });
      if (soon && !d.warned) { d.warned = true; save(); track('coupon_expire_warning', { coupon_code: c, minutes_left: SANTA.warnMinutes }); toast('Your gift expires in a few minutes', '⏰'); }
    }
  }, 1000);
}
