import { h, toast, money } from '../ui/dom.js';
import { art } from '../ui/art.js';
import { grid, sizePicker } from '../ui/products.js';
import { DROP } from '../data.js';
import { product } from '../cart.js';
import { state, save } from '../state.js';
import { track } from '../tracking.js';

function drop() {
  const p = product(DROP.product), clock = h('div.countdown', { role: 'timer' }), size = sizePicker(p);
  const when = new Date(); when.setHours(DROP.hour, 0, 0, 0); when.setDate(when.getDate() + (DROP.weekday - when.getDay() + 7) % 7); if (when < new Date()) when.setDate(when.getDate() + 7);
  const tickNow = () => { const s = Math.max(0, Math.floor((when - Date.now()) / 1000)); clock.replaceChildren(...[[Math.floor(s / 86400), 'days'], [Math.floor(s / 3600) % 24, 'h'], [Math.floor(s / 60) % 60, 'min'], [s % 60, 's']].map(([v, l]) => h('span', h('b', String(v).padStart(2, '0')), l))); };
  const joined = () => state.raffles.includes(p.id);
  const btn = h('button.btn.big', { ev: 'raffle_join', onclick: () => { state.raffles.push(p.id); save(); track('raffle_join', { item_id: p.id, size: size.value }); toast('You are in the draw', '🎟️'); draw(); } });
  const draw = () => { btn.disabled = joined(); btn.textContent = joined() ? 'You are in the draw' : 'Join the draw'; };
  draw(); tickNow(); const t = setInterval(tickNow, 1000);
  const el = h('section.dropBox', h('div.dropArt', { html: art(p.art, p.colors, p.name) }), h('div.stack', h('h2', `Limited drop: ${DROP.title}`), h('p', `${money(p.price)}. The draw opens on Friday at ${DROP.hour}:00.`), clock, h('label', 'Your size ', size), btn));
  el.stop = () => clearInterval(t);
  return el;
}
export default () => { const d = drop(), el = h('div', d, grid('sole-club', 'On the wall')); el.stop = d.stop; return el; };
