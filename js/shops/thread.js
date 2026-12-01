// Thread: AI Stylist. Rule-based scoring on the catalogue, no external API.
import { h, money, toast } from '../ui/dom.js';
import { art } from '../ui/art.js';
import { grid, sizePicker } from '../ui/products.js';
import { PRODUCTS, STYLIST, RULES } from '../data.js';
import { track } from '../tracking.js';
import { addLine } from '../cart.js';
import { earn } from '../loyalty.js';
import { oncePerDay } from '../state.js';
import { dressingRoom, outfitPoster, genderOf } from '../ui/outfit.js';

const SLOTS = ['top', 'bottom', 'shoes', 'accessory'];
export function suggest(ans, n = 3, gender = null) {
  const w = STYLIST.weights, max = +ans.budget, rate = 1 - STYLIST.bundleDiscountPct / 100;
  const score = p => (p.occ.includes(ans.occ) ? w.occ : 0) + (p.style.includes(ans.style) ? w.style : 0) + (ans.tone !== 'any' && p.tone === ans.tone ? w.tone : 0);
  let sets = [[]];
  for (const s of SLOTS) sets = sets.flatMap(set => PRODUCTS.filter(p => p.shop === 'thread' && p.slot === s && (!gender || ['u', gender].includes(genderOf(p)))).map(p => [...set, p]));
  const ranked = sets.map(items => ({ items, price: items.reduce((a, p) => a + p.price, 0) }))
    .filter(o => o.price * rate <= max)
    .map(o => ({ ...o, score: o.items.reduce((a, p) => a + score(p), 0) + (4 - new Set(o.items.map(p => p.tone)).size) * w.sameTone }))
    .sort((a, b) => b.score - a.score || a.price - b.price);
  const out = [];                                      // keep looks different: max one shared piece, then relax
  for (let shared = 1; shared < 4 && out.length < n; shared++)
    for (const o of ranked) { if (out.length >= n) break; if (out.every(x => o !== x && o.items.filter(p => x.items.includes(p)).length <= shared)) out.push(o); }
  return out;
}

function look(o, i, room) {
  const pcs = o.items.map(p => ({ p, size: sizePicker(p) }));
  const price = +(o.price * (1 - STYLIST.bundleDiscountPct / 100)).toFixed(2);
  return h('article.look',
    h('div.flatlay', o.items.map(p => h('div', { style: { '--tint': p.colors[0] }, html: art(p.art, p.colors, p.name) }))),
    h('div.cardbody', h('h3', `Look ${i + 1}`),
      h('ul.pieces', pcs.map(({ p, size }) => h('li', h('span.grow', p.name), size, h('span', money(p.price))))),
      h('p.price', h('s.muted', money(o.price)), ' ', money(price), h('span.tag', `Bundle -${STYLIST.bundleDiscountPct}%`)),
      h('div.row', h('button.btn.grow', { ev: 'add_to_cart', onclick: () => {
        // piece prices carry the bundle discount, the last piece absorbs rounding
        const pieces = pcs.map(({ p, size }) => ({ id: p.id, name: p.name + (size ? ` (${size.value})` : ''), art: p.art, colors: p.colors, price: +(p.price * (1 - STYLIST.bundleDiscountPct / 100)).toFixed(2) }));
        pieces.at(-1).price = +(price - pieces.slice(0, -1).reduce((a, x) => a + x.price, 0)).toFixed(2);
        addLine({ id: 'outfit_' + o.items.map(p => p.id).join('-'), type: 'bundle', shop: 'thread', name: `Stylist look ${i + 1}`, price, pieces }, { source_feature: 'ai_stylist' });
        toast('The whole look is in your bag', '🛍️');
      } }, 'Add the look'),
      h('button.btn.ghost', { ev: 'outfit_created', onclick: () => room().dressAll(o.items, 'ai_stylist') }, 'Dress the mannequin'),
      h('button.btn.ghost', { ev: 'share', onclick: () => outfitPoster(o.items, `Stylist look ${i + 1}`) }, 'Share'))));
}

function stylist(room) {
  const ans = {}, log = h('div.chatlog', { role: 'log', 'aria-live': 'polite' }), opts = h('div.row.chatopts'), looks = h('div.looks');
  const say = (t, me) => log.append(h('p.bubble' + (me ? '.me' : ''), t));
  function ask(i) {
    const q = STYLIST.questions[i];
    if (!q) return finish();
    say(q.ask);
    opts.replaceChildren(...q.options.map(([v, label]) => h('button.chip', { ev: 'experience_interact', onclick: () => {
      ans[q.key] = v; say(label, true);
      track('experience_interact', { feature: 'ai_stylist', action: 'answer', question: q.key, answer: v });
      ask(i + 1);
      opts.querySelector('button')?.focus({ preventScroll: true });
    } }, label)));
    log.scrollTop = log.scrollHeight;
  }
  function finish() {
    const r = suggest(ans, 3, room().gender());
    say(r.length ? `Here are ${r.length} looks from the rails. All pieces are in stock.` : 'Nothing fits that budget, so try a higher one.');
    if (r.length) {
      track('outfit_created', { method: 'ai_stylist', occasion: ans.occ, style: ans.style, budget: ans.budget, tone: ans.tone, value: +(r[0].price * (1 - STYLIST.bundleDiscountPct / 100)).toFixed(2), currency: RULES.currency });
      if (oncePerDay('stylist')) earn(RULES.points.stylist, 'ai_stylist');
    }
    opts.replaceChildren(h('button.chip', { onclick: start }, 'Start again'));
    looks.replaceChildren(...r.map((o, i) => look(o, i, room)));
    log.scrollTop = log.scrollHeight;
  }
  function start() { log.replaceChildren(); looks.replaceChildren(); ask(0); }
  start();
  return h('section', h('h2', 'AI Stylist'), h('div.chat', log, opts), looks);
}
export default () => { const room = dressingRoom(suggest), el = h('div', stylist(() => room), room, grid('thread', 'On the rails')); el.stop = room.stop; return el; };
