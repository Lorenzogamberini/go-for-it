import { h } from '../ui/dom.js';
import { booking } from '../ui/booking.js';
import { grid } from '../ui/products.js';
import { CUTS } from '../data.js';
import { track } from '../tracking.js';

const HAIR = {
  buzz: '<path d="M58 78q0-48 42-48t42 48q-6-22-14-28-28-12-56 0-8 6-14 28z" opacity=".75"/>',
  fade: '<path d="M62 62q2-38 40-38 36 0 38 34-10-12-20-12-30 2-58 16z"/><path d="M58 88l4-26 6-2-2 26zM142 88l-4-26-6-2 2 26z" opacity=".4"/>',
  crop: '<path d="M56 80q-4-56 44-56t44 56l-8-16-10 4-8-8-9 8-9-8-10 8-9-8-9 6-8-4z"/>',
  curls: '<g><circle cx="64" cy="58" r="17"/><circle cx="84" cy="38" r="18"/><circle cx="110" cy="34" r="18"/><circle cx="132" cy="50" r="17"/><circle cx="142" cy="72" r="13"/><circle cx="58" cy="76" r="12"/><circle cx="100" cy="50" r="17"/></g>',
  part: '<path d="M56 82q-4-40 22-54 44-16 62 18 6 14 4 36-6-22-18-30-30 4-50-12-12 14-20 42z"/>',
};
const face = (id, c) => `<svg viewBox="0 0 200 160" role="img" aria-label="${id} haircut"><path d="M60 160q4-22 40-24 36 2 40 24z" fill="#7a5230"/><path d="M88 118h24v26q-12 8-24 0z" fill="#d9a47c"/><path d="M60 72q0-40 40-40t40 40q0 54-40 60-40-6-40-60z" fill="#e8b892"/><circle cx="84" cy="84" r="4" fill="#23242b"/><circle cx="116" cy="84" r="4" fill="#23242b"/><path d="M88 108q12 9 24 0" fill="none" stroke="#a5563f" stroke-width="4" stroke-linecap="round"/><g fill="${c}">${HAIR[id]}</g></svg>`;
const COL = [['Black', '#23201e'], ['Brown', '#5a3517'], ['Copper', '#b5532a'], ['Blond', '#d9b25f']];
export default () => {
  let cut = CUTS[0], col = COL[1];
  const big = h('div.cutBig'), name = h('p.price.xl'), cuts = h('div.cuts'), cols = h('div.row');
  const pick = what => { track('experience_interact', { feature: 'cut_menu', action: what, cut: cut[0], colour: col[0] }); draw(); };
  const draw = () => {
    big.innerHTML = face(cut[0], col[1]); name.textContent = cut[1];
    cuts.replaceChildren(...CUTS.map(c => h('button.cut', { ev: 'experience_interact', 'aria-pressed': String(c === cut), onclick: () => { cut = c; pick('cut'); } }, h('span', { html: face(c[0], col[1]) }), c[1])));
    cols.replaceChildren(...COL.map(c => h('button.chip', { 'aria-pressed': String(c === col), onclick: () => { col = c; pick('colour'); } }, h('i.dot', { style: { background: c[1] } }), c[0])));
  };
  draw();
  return h('div', h('section', h('h2', 'Cut menu'), h('div.cutMenu', h('div', big, name), h('div.stack', cuts, cols))), booking('fade', () => ({ art: 'scissors', colors: ['#7a5230', '#9aa0ad'], note: cut[1] })), grid('fade', 'Take it home'));
};
