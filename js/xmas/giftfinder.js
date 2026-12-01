// Gift Finder: rules on the catalogue, no API
import { h, money, openLayerEl, toast } from '../ui/dom.js';
import { art } from '../ui/art.js';
import { state, save } from '../state.js';
import { track } from '../tracking.js';
import { PRODUCTS, GIFT_FINDER as G } from '../data.js';
import { addProduct, shopName, gaItems, gaCart } from '../cart.js';

export function ideas({ recipient, age, min = 0, max = 9999, interests = [] }, n = 5) {
  const want = interests.flatMap(i => G.interests.find(x => x[0] === i)?.[2] || []), likes = G.likes[recipient] || [], avoid = [...(G.avoid[recipient] || []), ...(age === '0-12' ? G.avoid.child : [])];
  const score = p => (want.includes(p.shop) ? 5 : 0) + (likes.includes(p.shop) ? 2 : 0) + (/gift|christmas/.test(p.tags || '') ? 2 : 0) + (age === '60+' && ['nest', 'green', 'page-bean', 'groove'].includes(p.shop) ? 1 : 0) + (age === '13-19' && ['arcade', 'sole-club', 'thread'].includes(p.shop) ? 1 : 0) - Math.abs(p.price - (min + Math.min(max, min + 60)) / 2) / 90;
  const pool = PRODUCTS.filter(p => p.price >= min && p.price <= max && !avoid.includes(p.shop) && (!p.food || interests.includes('food'))).map(p => ({ p, s: score(p) })).sort((a, b) => b.s - a.s);
  const out = []; for (let cap = 2; out.length < n && cap < 6; cap++) for (const { p } of pool) { if (out.length >= n) break; if (!out.includes(p) && out.filter(x => x.shop === p.shop).length < cap) out.push(p); }
  return out;
}
const label = (list, id) => list.find(x => x[0] === id)?.[1] || '';
export function reason(p, a) {
  const i = a.interests.find(k => G.interests.find(x => x[0] === k)[2].includes(p.shop));
  return i ? `Because you said ${label(G.interests, i).toLowerCase()}, and it fits the budget.` : (G.likes[a.recipient] || []).includes(p.shop) ? `A safe choice for ${label(G.recipients, a.recipient).toLowerCase()}.` : 'A small surprise inside the budget.';
}
export function ideaCard(p, text, source, extra = {}) {
  return h('article.idea', h('div.thumb.big', { html: art(p.art, p.colors, p.name) }), h('div.grow', h('b', p.name), h('p.muted.small', `${shopName(p.shop)}, ${money(p.price)}`), h('p.small', text),
    h('div.row', h('button.chip', { ev: 'add_to_cart', onclick: () => { track('select_item', { recommendation_source: source, item_list_id: source, items: gaItems([{ ...p, qty: 1 }]) }); addProduct(p, p.sizes?.[Math.floor((p.sizes.length - 1) / 2)], { source_feature: source, ...extra }); toast(`${p.name} is in your bag`, '🛍️'); } }, 'Add to cart'),
      h('button.chip', { ev: 'add_gift_wrap', onclick: () => { addProduct(p, p.sizes?.[Math.floor((p.sizes.length - 1) / 2)], { source_feature: source, ...extra }); const k = state.cart.find(l => l.id === p.id)?.key; state.wrap.mode = state.wrap.mode === 'order' ? 'order' : 'items'; if (k && !state.wrap.keys.includes(k)) state.wrap.keys.push(k); save(); track('add_gift_wrap', { style: state.wrap.style, items: 1, ...gaCart() }); toast(`${p.name}, gift wrapped`, '🎀'); } }, 'Add with gift wrap'),
      h('button.chip', { ev: 'letter_created', onclick: async () => { const m = await import('./letter.js'); m.saveToLetter(p); } }, 'Save to letter'))));
}
export function openGiftFinder() {
  const a = { recipient: null, age: null, budget: null, interests: [] }, body = h('div.stack');
  track('gift_finder_start', {});
  const steps = [['recipient', 'Who is it for?', G.recipients], ['age', 'How old are they?', G.ages], ['budget', 'What is the budget?', G.budgets]];
  const step = i => {
    if (i < steps.length) { const [k, q, list] = steps[i]; body.replaceChildren(h('div.quizBar', { role: 'img', 'aria-label': `Question ${i + 1} of 4` }, [0, 1, 2, 3].map(x => h('i' + (x <= i ? '.on' : '')))), h('h3', q), h('div.row', list.map(o => h('button.chip', { onclick: () => { a[k] = o[0]; step(i + 1); } }, o[1])))); }
    else if (i === 3) { const go = h('button.btn', { ev: 'gift_finder_complete', onclick: () => step(4) }, 'Show me five ideas'); const row = h('div.row'); const draw = () => { row.replaceChildren(...G.interests.map(([id, l]) => h('button.chip', { 'aria-pressed': String(a.interests.includes(id)), onclick: () => { a.interests = a.interests.includes(id) ? a.interests.filter(x => x !== id) : [...a.interests, id]; draw(); } }, l))); go.disabled = !a.interests.length; }; draw(); body.replaceChildren(h('div.quizBar', { role: 'img', 'aria-label': 'Question 4 of 4' }, [0, 1, 2, 3].map(() => h('i.on'))), h('h3', 'What do they like?'), row, go); }
    else { const b = G.budgets.find(x => x[0] === a.budget), list = ideas({ ...a, min: b[2], max: b[3] }); track('gift_finder_complete', { recipient: a.recipient, age: a.age, budget: a.budget, interests: a.interests.join(',') }); body.replaceChildren(h('h3', `${list.length} ideas for ${label(G.recipients, a.recipient).toLowerCase()}`), ...(list.length ? list.map(p => ideaCard(p, reason(p, a), 'gift_finder')) : [h('p', 'Nothing in that budget for those interests. Try another budget.')]), h('button.linkbtn', { onclick: () => { a.interests = []; step(0); } }, 'Start again')); }
    body.querySelector('button')?.focus({ preventScroll: true });
  };
  openLayerEl(h('div.stack', h('h2', 'Gift Finder'), body), { kind: 'modal.wide', label: 'Gift Finder' });
  step(0);
}
