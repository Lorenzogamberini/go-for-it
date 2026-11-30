// 2D drag and drop planner (room and balcony). Also the fallback of the 3D planner in phase 3.
import { h, money, toast } from './dom.js';
import { art } from './art.js';
import { product, addLine } from '../cart.js';
import { track } from '../tracking.js';
import { bundle } from './products.js';
import { oncePerDay } from '../state.js';
import { earn } from '../loyalty.js';
import { RULES } from '../data.js';

export function planner({ shop, type, title, conf, scale = {} }) {
  let placed = [], active = null;
  const scene = h('div.scene.' + type, { role: 'group', 'aria-label': title }), side = h('div.sceneSide'), total = h('div.readout'), actions = h('div.row');
  const place = it => { it.el.style.left = it.x + '%'; it.el.style.top = it.y + '%'; it.el.style.zIndex = it.p.art === 'rug' ? 1 : Math.round(it.y * 10); };
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  function add(id) {
    if (placed.length >= 14) return toast('That is a full room', '📦');
    const p = product(id), it = { p, x: 22 + (placed.length * 23) % 62, y: p.art === 'rug' ? 94 : p.art === 'lights' ? 34 : 70 + (placed.length * 11) % 26 };
    it.el = h('button.item', { 'aria-label': `${p.name}. Drag, or use arrow keys. Delete removes it.`, style: { '--w': (scale[p.art] || 20) + '%' }, html: art(p.art, p.colors) });
    it.el.addEventListener('pointerdown', e => { e.preventDefault(); it.el.focus(); active = it; it.el.setPointerCapture(e.pointerId); it.el.classList.add('drag'); });
    it.el.addEventListener('pointermove', e => { if (active !== it) return; const r = scene.getBoundingClientRect(); it.x = clamp((e.clientX - r.left) / r.width * 100, 4, 96); it.y = clamp((e.clientY - r.top) / r.height * 100 + 8, 24, 98); place(it); });
    const end = () => { active = null; it.el.classList.remove('drag'); };
    it.el.addEventListener('pointerup', end); it.el.addEventListener('pointercancel', end);
    it.el.addEventListener('dblclick', () => remove(it));
    it.el.addEventListener('keydown', e => { const m = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] }[e.key]; if (m) { e.preventDefault(); it.x = clamp(it.x + m[0], 4, 96); it.y = clamp(it.y + m[1], 24, 98); place(it); } if (e.key === 'Delete' || e.key === 'Backspace') remove(it); });
    placed.push(it); scene.append(it.el); place(it); draw();
    if (placed.length === 1) track('experience_interact', { feature: type + '_planner', action: 'start' });
  }
  function remove(it) { it.el.remove(); placed = placed.filter(x => x !== it); draw(); }
  function draw() {
    const sum = placed.reduce((a, x) => a + x.p.price, 0), net = sum * (1 - conf.discountPct / 100);
    total.replaceChildren(h('span.big', money(net)), h('span.muted', placed.length ? `${placed.length} ${placed.length === 1 ? 'piece' : 'pieces'}, ${conf.discountPct}% off as a set` : 'Tap a piece to place it, then drag it around.'));
    actions.replaceChildren(h('button.btn', { ev: 'room_designed', disabled: !placed.length, onclick: () => {
      track('room_designed', { type, items: placed.map(x => x.p.id).join(','), value: +net.toFixed(2), currency: RULES.currency });
      addLine(bundle(shop, type + '_' + placed.map(x => x.p.id).join('-'), `My ${type}`, placed.map(x => x.p), conf.discountPct), { source_feature: type + '_planner' });
      if (oncePerDay('plan_' + type)) earn(RULES.points.build, type + '_designed');
      toast(`Your ${type} is in the bag`, '🛍️');
    } }, `Add ${type} to bag`), h('button.btn.ghost', { disabled: !placed.length, onclick: () => remove(placed.at(-1)) }, 'Undo'), h('button.btn.ghost', { disabled: !placed.length, onclick: () => [...placed].forEach(remove) }, 'Clear'));
  }
  side.append(...conf.items.map(id => { const p = product(id); return h('button.ing', { onclick: () => add(id) }, h('span.ingArt.tall', { html: art(p.art, p.colors) }), h('span', p.name), h('small', money(p.price))); }));
  draw();
  return h('section', h('h2', title), h('div.planner', h('div.stack', scene, total, actions), side));
}
