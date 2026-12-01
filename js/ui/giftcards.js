// Gift cards (bought, sent, redeemed: all simulated and kept in the browser) and paid gift wrap
import { h, money, openLayerEl, closeLayer, toast, copyText } from './dom.js';
import { state, save, uid } from '../state.js';
import { track } from '../tracking.js';
import { GIFT_CARDS as G, WRAPS, RULES } from '../data.js';
import { addLine, DIGITAL, wrapCount } from '../cart.js';
import { festive } from '../context.js';

// The code carries its own value and a checksum, so it can be redeemed in another browser without a server
const sum = s => { let a = 7; for (const c of s) a = (a * 33 + c.charCodeAt(0)) % 9973; return a.toString(36).toUpperCase().padStart(3, '0'); };
export function makeCode(value) { const b = `GC${Math.round(value)}-${uid(6)}`; return `${b}-${sum(b)}`; }
export function readCode(code) { const m = /^GC(\d{1,3})-([A-Z0-9]{6})-([A-Z0-9]{3})$/.exec((code || '').trim().toUpperCase()); return m && sum(`GC${m[1]}-${m[2]}`) === m[3] && +m[1] >= G.min && +m[1] <= G.max ? +m[1] : null; }
export const designs = () => G.designs.filter(d => !d.season || festive());
export const cardFace = (d, value, to) => h('div.giftCard', { style: { '--a': d.colors[0], '--b': d.colors[1] } }, h('span.gcIcon', { 'aria-hidden': 'true' }, d.icon), h('b', 'Go For It'), h('span.gcVal', money(value)), h('small', to ? `For ${to}` : 'Gift card'));

export function openGiftCards() {
  const list = designs(); let design = list[0], value = 50;
  const prev = h('div.gcWrap'), to = h('input', { maxlength: 30, placeholder: 'Name', 'aria-label': 'Recipient name' }), msg = h('input', { maxlength: 90, placeholder: 'A few words', 'aria-label': 'Message' });
  const free = h('input', { type: 'number', min: G.min, max: G.max, step: 1, placeholder: `${G.min} to ${G.max}`, 'aria-label': 'Other amount in euro' });
  const today = new Date().toISOString().slice(0, 10), date = h('input', { type: 'date', min: today, value: today, 'aria-label': 'Send on' });
  const amounts = h('div.row'), ds = h('div.row'), buy = h('button.btn', { ev: 'add_to_cart' });
  const draw = () => {
    prev.replaceChildren(cardFace(design, value, to.value));
    amounts.replaceChildren(...G.amounts.map(a => h('button.chip', { 'aria-pressed': String(value === a && !free.value), onclick: () => { free.value = ''; value = a; draw(); } }, money(a))), free);
    ds.replaceChildren(...list.map(d => h('button.chip', { 'aria-pressed': String(d === design), onclick: () => { design = d; draw(); } }, d.icon, ' ', d.name)));
    buy.textContent = `Add a ${money(value)} gift card`;
  };
  free.addEventListener('input', () => { const v = Math.round(+free.value); if (v >= G.min && v <= G.max) { value = v; buy.disabled = false; prev.replaceChildren(cardFace(design, value, to.value)); buy.textContent = `Add a ${money(value)} gift card`; } else buy.disabled = true; });
  to.addEventListener('input', () => prev.replaceChildren(cardFace(design, value, to.value)));
  buy.addEventListener('click', () => { addLine({ id: 'gift_card', custom: true, type: 'giftcard', shop: 'parcel', name: 'Gift card', price: value, art: 'giftcard', colors: design.colors, option: [design.name, to.value && `for ${to.value}`, `sent on ${date.value}`].filter(Boolean).join(', '), gc: { design: design.id, to: to.value.trim(), msg: msg.value.trim(), date: date.value } }, { source_feature: 'gift_card' }); toast('The gift card is in your bag', '🎁'); closeLayer(); });
  const sent = state.giftCards.length ? h('div', h('h3', 'Your gift cards'), h('ul.plain', state.giftCards.map(c => h('li', h('b', money(c.value)), ` ${c.to ? 'for ' + c.to : ''} `, h('code', c.code), ' ', h('button.linkbtn', { onclick: async () => toast(await copyText(cardLink(c.code)) ? 'Link copied' : c.code, '🔗') }, 'Copy link'))))) : null;
  draw();
  openLayerEl(h('div.stack', h('h2', 'Gift cards'), h('div.twoCol', prev, h('div.stack', h('b', 'Amount'), amounts, h('b', 'Design'), ds)), h('label', 'To ', to), h('label', 'Message ', msg), h('label', 'Send on ', date), h('p.muted.small', 'Demo: nothing is charged and no message is really sent. The code and its link appear here after checkout.'), buy, sent), { kind: 'modal.wide', label: 'Gift cards' });
}
export const cardLink = code => { const u = new URL(location.origin + location.pathname); u.searchParams.set('giftcard', code); return u.toString(); };
// After an order: every gift card line becomes a card with its own code
document.addEventListener('order:placed', ev => {
  for (const l of ev.detail.lines.filter(x => x.type === 'giftcard')) for (let i = 0; i < l.qty; i++) {
    const code = makeCode(l.price), c = { code, value: l.price, ...l.gc, at: Date.now() };
    state.giftCards.unshift(c); save();
    track('gift_card_purchase', { value: l.price, currency: RULES.currency, design: l.gc?.design });
    track('gift_card_send', { value: l.price, design: l.gc?.design, send_date: l.gc?.date, simulated_delivery: true });
    toast(`Gift card ready: ${code}`, '🎁');
  }
});
export function redeem(code) {
  const c = (code || '').trim().toUpperCase(), v = readCode(c);
  if (!v) { toast('That gift card code is not valid', '⚠️'); return false; }
  if (state.redeemed.includes(c)) { toast('This gift card was already redeemed', '⚠️'); return false; }
  const isNew = state.orders.length === 0 && !state.giftCards.some(x => x.code === c);
  state.redeemed.push(c); state.giftBalance = +(state.giftBalance + v).toFixed(2); save();
  track('gift_card_redeem', { value: v, new_customer: isNew });
  toast(`${money(v)} added to your gift card balance`, '🎉');
  return true;
}
export function redeemBox(redraw) {
  const i = h('input', { placeholder: 'GC50-XXXXXX-XXX', 'aria-label': 'Gift card code' });
  return h('details.redeem', h('summary', state.giftBalance > 0 ? `Gift card balance: ${money(state.giftBalance)}` : 'Redeem a gift card'), h('form.row', { onsubmit: e => { e.preventDefault(); if (redeem(i.value)) redraw?.(); } }, i, h('button.btn.ghost', { ev: 'gift_card_redeem' }, 'Redeem')));
}

// ---------- gift wrap ----------
export const parcelArt = w => `<svg viewBox="0 0 120 100" aria-hidden="true"><rect x="22" y="34" width="76" height="60" rx="6" fill="${w.colors[0]}"/>${w.id === 'snow' ? '<g stroke="#fff" stroke-width="2" opacity=".8"><path d="M36 50h10M41 45v10M76 78h10M81 73v10M34 82h8M38 78v8M82 48h8M86 44v8"/></g>' : w.id === 'tartan' ? `<path d="M22 50h76M22 74h76M42 34v60M78 34v60" stroke="${w.colors[1]}" stroke-width="2" opacity=".6"/>` : '<g fill="#1d6b48"><path d="M34 84l6-14 6 14zM76 58l6-14 6 14z"/></g>'}<rect class="rib v" x="54" y="34" width="12" height="60" fill="${w.colors[1]}"/><rect class="rib" x="22" y="58" width="76" height="12" fill="${w.colors[1]}"/><g class="bow" fill="${w.colors[1]}" stroke="rgba(0,0,0,.2)"><path d="M60 36q-30-2-30-20 16-10 30 20z"/><path d="M60 36q30-2 30-20-16-10-30 20z"/></g></svg>`;
export function wrapBox(redraw) {
  const goods = state.cart.filter(l => !DIGITAL.includes(l.type)), W = state.wrap;
  if (!goods.length) return null;
  const style = WRAPS.find(w => w.id === W.style) || WRAPS[0];
  const set = o => { const before = wrapCount(); Object.assign(W, o); save(); const n = wrapCount(); if (n > before) track('add_gift_wrap', { style: W.style, items: n, value: +(n * RULES.giftWrap).toFixed(2), mode: W.mode }); redraw(); };
  return h('div.wrapBox', h('div.row', h('b.grow', `Gift wrap, +${money(RULES.giftWrap)}`), W.mode && h('div.parcelMini', { html: parcelArt(style) })),
    h('div.row', [[null, 'No wrap'], ['order', 'Whole order'], ['items', 'Choose items']].map(([m, l]) => h('button.chip.mini', { ev: 'add_gift_wrap', 'aria-pressed': String(W.mode === m), onclick: () => set({ mode: m, keys: m === 'items' && !W.keys.length ? [goods[0].key] : W.keys }) }, l))),
    W.mode === 'items' && h('div.row', goods.map(l => h('button.chip.mini', { 'aria-pressed': String(W.keys.includes(l.key)), onclick: () => set({ keys: W.keys.includes(l.key) ? W.keys.filter(k => k !== l.key) : [...W.keys, l.key] }) }, l.name))),
    W.mode && h('div.row', WRAPS.map(w => h('button.chip.mini', { 'aria-pressed': String(w.id === W.style), onclick: () => set({ style: w.id }) }, h('i.dot', { style: { background: w.colors[0] } }), w.name))),
    W.mode && h('input', { maxlength: 80, placeholder: 'Message on the tag', 'aria-label': 'Message on the gift tag', value: W.note, onchange: e => { W.note = e.target.value; save(); } }));
}
