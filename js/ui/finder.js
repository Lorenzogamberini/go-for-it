// Global search window and Info Point chat
import { h, money, openLayerEl, closeLayer } from './dom.js';
import { art } from './art.js';
import { track } from '../tracking.js';
import { SHOPS, FLOORS } from '../data.js';
import { search, concierge } from '../search.js';
import { openProduct } from './products.js';
import { tone } from '../views/atrium.js';

const goto = s => { closeLayer(); location.hash = `#/${s.floor}/${s.id}`; };
const shopOf = id => SHOPS.find(s => s.id === id);
function row(r, list, onShop) {
  if (r.kind === 'shop') { const s = r.item; return h('button.hit', { type: 'button', ev: 'concierge_navigate', disabled: s.status !== 'open', onclick: () => onShop(s) }, h('span.thumb', { html: s.window ? art(s.window[0], tone(s.color)) : '' }), h('span.grow', h('b', s.name), h('small', `${s.kind}, ${FLOORS.find(f => f.id === s.floor).name}${s.status === 'open' ? '' : ', coming soon'}`))); }
  if (r.kind === 'service') { const s = shopOf(r.item.shop); return h('button.hit', { type: 'button', ev: 'select_item', onclick: () => { track('select_item', { item_list_id: list, item_id: r.item.id }); onShop(s, true); } }, h('span.thumb', { html: art('ticket', tone(s.color)) }), h('span.grow', h('b', r.item.name), h('small', `Book at ${s.name}`)), h('b', money(r.item.price))); }
  const p = r.item;
  return h('button.hit', { type: 'button', ev: 'select_item', onclick: () => { track('select_item', { item_list_id: list, item_id: p.id }); openProduct(p); } }, h('span.thumb', { html: art(p.art, p.colors) }), h('span.grow', h('b', p.name), h('small', shopOf(p.shop).name)), h('b', money(p.price)));
}
export function openSearch() {
  const list = h('div.hits'), status = h('p.muted.small', { role: 'status' }); let timer, last = '';
  const run = log => {
    const q = input.value.trim(), res = q.length > 1 ? search(q) : [];
    list.replaceChildren(...res.map(r => row(r, 'search', goto)));
    status.textContent = q.length < 2 ? 'Products, services and shops.' : res.length ? `${res.length} ${res.length === 1 ? 'result' : 'results'}` : 'Nothing found. Try a simpler word, or ask the Info Point.';
    if (log && q.length > 1 && q !== last) { last = q; track('search', { search_term: q }); track('view_search_results', { search_term: q, results: res.length }); }
  };
  const input = h('input.searchIn', { type: 'search', placeholder: 'Search the mall', 'aria-label': 'Search the mall', ev: 'search', oninput: () => { run(false); clearTimeout(timer); timer = setTimeout(() => run(true), 900); } });
  openLayerEl(h('form.stack', { onsubmit: e => { e.preventDefault(); clearTimeout(timer); run(true); } }, h('h2', 'Search'), input, status, list), { label: 'Search', onClose: () => clearTimeout(timer) });
  run(false); input.focus();
}
export function openInfo() {
  const log = h('div.chatlog.info', { role: 'log', 'aria-live': 'polite' });
  const say = (t, me) => { log.append(h('p.bubble' + (me ? '.me' : ''), t)); };
  const visit = s => { track('concierge_navigate', { shop: s.id }); goto(s); };
  const ask = q => {
    say(q, true);
    const a = concierge(q);
    track('concierge_query', { query: q, intent: a.intent, results: a.results.length });
    say(a.answer);
    if (a.results.length) log.append(h('div.hits', a.results.map(r => row(r, 'info_point', visit))));
    if (a.shop) log.append(h('button.chip', { ev: 'concierge_navigate', onclick: () => visit(a.shop) }, `Take me to ${a.shop.name}`));
    log.lastChild.scrollIntoView({ block: 'nearest' });
  };
  const input = h('input', { placeholder: 'Ask for anything', 'aria-label': 'Ask the Info Point', maxlength: 120 });
  say('Hello, this is the Info Point. What are you looking for?');
  openLayerEl(h('div.stack', h('h2', 'Info Point'), log, h('div.row', ['Where can I eat?', 'Running shoes under 100', 'A gift under 50', 'When do you close?'].map(t => h('button.chip', { ev: 'concierge_query', onclick: () => ask(t) }, t))),
    h('form.row.nowrap', { onsubmit: e => { e.preventDefault(); const q = input.value.trim(); if (!q) return; input.value = ''; ask(q); } }, input, h('button.btn', { ev: 'concierge_query' }, 'Ask'))), { kind: 'drawer', label: 'Info Point' });
}
