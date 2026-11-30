import { h, money, toast } from '../ui/dom.js';
import { art } from '../ui/art.js';
import { grid } from '../ui/products.js';
import { SECONDHAND as S, RULES } from '../data.js';
import { state, save, oncePerDay } from '../state.js';
import { track } from '../tracking.js';
import { earn } from '../loyalty.js';

export default () => {
  let cat = S.categories[0][0], color = '#6b8f3c';
  const pic = h('div.pic.large'), list = h('div.grid'), facts = h('div.clubTop');
  const cond = h('select', S.conditions.map(c => h('option', c))), price = h('input', { type: 'number', min: 1, max: 300, value: 20, required: true }), mode = h('select', h('option', { value: 'sell' }, 'Sell it'), h('option', { value: 'swap' }, 'Swap for points'));
  const catSel = h('select', { onchange: e => { cat = e.target.value; draw(); } }, S.categories.map(([v, l]) => h('option', { value: v }, l)));
  const colIn = h('input', { type: 'color', value: color, oninput: e => { color = e.target.value; draw(); } });
  const cols = c => [c, `color-mix(in srgb, ${c} 70%, black)`, '#fff'];
  const draw = () => {
    pic.style.setProperty('--tint', color); pic.innerHTML = `<span>${art(cat, cols(color))}</span>`;
    list.replaceChildren(...state.listings.map(l => h('article.card', h('div.pic', { style: { '--tint': l.color }, html: art(l.cat, cols(l.color)) }), h('div.cardbody', h('h3', l.label), h('p.price', l.mode === 'swap' ? `${l.price * S.pointsPerEuro} points` : money(l.price)), h('p.muted.small', `${l.cond}. Listed by you.`)))));
    const n = state.listings.length;
    facts.replaceChildren(...[[String(n), n === 1 ? 'item given another round' : 'items given another round'], [(n * S.litresSaved).toLocaleString('en-GB'), 'litres of water saved, estimate'], [String(state.listings.filter(l => l.mode === 'swap').length), 'swapped for points']].map(([a, b]) => h('div', h('p.price.xl', a), h('p.muted.small', b))));
  };
  draw();
  const form = h('form.stack', { onsubmit: e => {
    e.preventDefault();
    const l = { cat, label: S.categories.find(c => c[0] === cat)[1], color, cond: cond.value, price: Math.max(1, Math.min(300, +price.value || 1)), mode: mode.value };
    state.listings.unshift(l); save();
    track('listing_created', { category: cat, condition: l.cond, price: l.price, mode: l.mode });
    if (oncePerDay('listing')) earn(RULES.points.listing + (l.mode === 'swap' ? l.price * S.pointsPerEuro : 0), 'second_life');
    else toast('Listed', '♻️');
    draw();
  } }, h('div.formGrid', h('label', 'What is it', catSel), h('label', 'Colour', colIn), h('label', 'Condition', cond), h('label', 'Price in €', price), h('label', 'How', mode)), h('button.btn', { ev: 'listing_created' }, 'List my item'));
  return h('div', h('section', h('h2', 'Pass something on'), h('div.product.start', pic, form)), h('section', h('h2', 'What your wardrobe has done'), facts, list), grid('second-life', 'Found this week'));
};
