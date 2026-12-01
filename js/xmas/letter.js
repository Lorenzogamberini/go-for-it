// Letter to Santa: a wishlist inside a link. No server: the link carries the letter, "already taken" lives in this browser.
import { h, money, openLayerEl, closeLayer, toast, copyText } from '../ui/dom.js';
import { art } from '../ui/art.js';
import { state, save, uid } from '../state.js';
import { track } from '../tracking.js';
import { PRODUCTS, RULES } from '../data.js';
import { product, addLine, gaItems } from '../cart.js';
import { refLink, recordShare } from '../loyalty.js';

export const pack = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const unpack = s => { try { return JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))))); } catch { return null; } };
export const shareUrl = (key, data) => { const u = new URL(refLink()); u.searchParams.set('utm_campaign', key === 'letter' ? 'santa_letter' : key === 'ss' ? 'secret_santa' : 'ice_cream_challenge'); u.searchParams.set(key, pack(data)); return u.toString(); };
const letter = () => (state.letter ||= { key: uid(5), name: '', note: '', items: [] });
export function saveToLetter(p) { const l = letter(); if (!l.items.includes(p.id)) { if (l.items.length >= 8) return toast('Eight wishes fit in one letter', '✋'); l.items.push(p.id); save(); } toast(`${p.name} is in your letter`, '✉️'); }
const paper = (l, { taken = [], buy } = {}) => h('div.letterPaper', h('p.letterHi', 'Dear Santa,'), h('p', l.note || 'this year I would love:'), h('ul', l.items.map(product).filter(Boolean).map(p => h('li', h('span.thumb', { html: art(p.art, p.colors) }), h('span.grow', p.name, h('small', ' ' + money(p.price))), buy ? (taken.includes(p.id) ? h('span.tag', 'Already taken') : h('button.chip.mini', { ev: 'add_to_cart', onclick: () => buy(p) }, 'Buy this gift')) : null))), h('p.letterBye', `Yours, ${l.name || 'me'}`), h('div.seal', { 'aria-hidden': 'true' }, 'G'));
export function openLetter() {
  const l = letter(), body = h('div.stack');
  const name = h('input', { maxlength: 24, value: l.name, placeholder: 'Your name', 'aria-label': 'Your name', oninput: e => { l.name = e.target.value; save(); } }), note = h('input', { maxlength: 90, value: l.note, placeholder: 'this year I would love:', 'aria-label': 'Opening line', oninput: e => { l.note = e.target.value; save(); } });
  const draw = () => body.replaceChildren(h('div.twoCol', h('div.stack', h('label', 'Name ', name), h('label', 'First line ', note), h('p.muted.small', 'Add wishes from here, from the Gift Finder, or from your wishlist.'),
    h('div.row', [...new Set([...state.wishlist.map(w => w.id), 'wx2', 'n2', 'vo1', 'gw8', 'b2', 'l3'])].map(product).filter(Boolean).slice(0, 10).map(p => h('button.chip.mini', { 'aria-pressed': String(l.items.includes(p.id)), onclick: () => { if (l.items.includes(p.id)) l.items = l.items.filter(x => x !== p.id); else if (l.items.length < 8) l.items.push(p.id); save(); draw(); } }, p.name)))),
    h('div', paper(l))), h('button.btn', { ev: 'letter_created', disabled: !l.items.length, onclick: seal }, 'Seal the letter'));
  function seal() {
    const items = l.items.map(product).filter(Boolean), value = +items.reduce((s, p) => s + p.price, 0).toFixed(2), url = shareUrl('letter', { k: l.key, n: l.name, m: l.note, i: l.items });
    track('letter_created', { items: items.length, value, currency: RULES.currency });
    const el = paper(l); el.classList.add('sealed');
    body.replaceChildren(el, h('p', 'Sealed. Share the link: whoever opens it can buy a gift and mark it as taken. Points stay pending until they join or buy.'), h('input.link', { readonly: true, value: url, 'aria-label': 'Letter link', onfocus: e => e.target.select() }),
      h('div.row', h('button.btn', { ev: 'share', onclick: async () => { toast(await copyText(url) ? 'Link copied' : 'Select the link and copy it', '🔗'); recordShare('copy_link', 'santa_letter'); } }, 'Copy link'), h('button.btn.ghost', { ev: 'share', onclick: () => { recordShare('demo_friend', 'santa_letter'); toast('Sent to Giulia (demo friend)', '💬'); } }, 'Send to Giulia (demo)'), h('button.btn.ghost', { onclick: () => { closeLayer(); viewLetter({ k: l.key, n: l.name, m: l.note, i: l.items }); } }, 'See it as a friend'), h('button.linkbtn', { onclick: draw }, 'Edit')));
  }
  draw();
  openLayerEl(h('div.stack', h('h2', 'Letter to Santa'), body), { kind: 'modal.wide', label: 'Letter to Santa' });
}
const valid = d => d && typeof d.k === 'string' && Array.isArray(d.i) ? { key: String(d.k).slice(0, 8), name: String(d.n || '').slice(0, 24), note: String(d.m || '').slice(0, 90), items: d.i.filter(x => PRODUCTS.some(p => p.id === x)).slice(0, 8) } : null;
export function viewLetter(d, done) {
  const l = valid(d); if (!l) { toast('This letter cannot be read', '⚠️'); done?.(); return; }
  track('letter_view', { items: l.items.length });
  const body = h('div.stack');
  const draw = () => body.replaceChildren(paper(l, { taken: state.letterTaken[l.key] || [], buy: p => { addLine({ id: p.id, name: p.name, shop: p.shop, price: p.price, art: p.art, colors: p.colors, type: p.food ? 'food' : 'product', option: `gift for ${l.name || 'a friend'}`, letter: l.key }, { source_feature: 'santa_letter' }); toast('In your bag. It is marked as taken when you order.', '🎁'); } }));
  draw();
  openLayerEl(h('div.stack', h('h2', `A letter from ${l.name || 'a friend'}`), body), { kind: 'modal', label: 'Letter', onClose: () => done?.() });
}
document.addEventListener('order:placed', ev => { for (const l of ev.detail.lines.filter(x => x.letter)) { const t = (state.letterTaken[l.letter] ||= []); if (!t.includes(l.id)) t.push(l.id); save(); track('letter_gift_purchase', { value: l.price, currency: RULES.currency, items: gaItems([l]) }); } });
