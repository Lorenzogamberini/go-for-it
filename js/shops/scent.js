import { h } from '../ui/dom.js';
import { grid } from '../ui/products.js';
import { PRODUCTS, MOODS } from '../data.js';
import { track } from '../tracking.js';
import { play } from '../audio.js';
const TINT = { Fresh: ['#c9ecd2', '#f7f3b5'], Romantic: ['#f7c6d6', '#f7dcc6'], 'Night Out': ['#3b2358', '#8a3a1f'], Calm: ['#dfe6d2', '#d9d2f0'] };
export default () => {
  const out = h('div.slotgrid'), air = h('div.air', h('p', 'Choose a mood. The room changes with it.')), row = h('div.row');
  const pick = m => {
    track('experience_interact', { feature: 'scent_mood', action: m }); play(MOODS[m]);
    air.style.background = `linear-gradient(120deg, ${TINT[m].join(',')})`; air.style.color = m === 'Night Out' ? '#fff' : '#23202e'; air.replaceChildren(h('p.price.xl', m));
    row.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.textContent === m)));
    out.replaceChildren(grid('scent', `Three for ${m.toLowerCase()}`, { list: PRODUCTS.filter(p => p.mood === m) }));
  };
  row.append(...Object.keys(MOODS).map(m => h('button.chip', { ev: 'experience_interact', 'aria-pressed': 'false', onclick: () => pick(m) }, m)));
  out.append(grid('scent', 'All perfumes'));
  return h('div', h('section.stack', h('h2', 'Scent by mood'), row, air), out);
};
