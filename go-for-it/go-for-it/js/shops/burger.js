// Mega Stack: burger builder (phase 1 version, physics arrives in phase 3)
import { h, money, toast } from '../ui/dom.js';
import { layerArt } from '../ui/art.js';
import { grid } from '../ui/products.js';
import { BURGER, RULES, COUPONS } from '../data.js';
import { state, save, oncePerDay } from '../state.js';
import { track } from '../tracking.js';
import { addLine } from '../cart.js';
import { earn } from '../loyalty.js';
import { openShare } from '../ui/share.js';

const ING = Object.fromEntries(BURGER.ingredients.map(i => [i.id, i]));
export default function burger() {
  let layers = [], done = false;
  const tower = h('div.tower'), stage = h('div.stage', { 'aria-label': 'Burger tower' }), readout = h('div.readout'), actions = h('div.row'), board = h('ol.board');
  const cm = () => +(3.5 + layers.reduce((s, l) => s + ING[l.id].cm, 0) + (done ? 3 : 0)).toFixed(1);
  const price = () => +(BURGER.base + layers.reduce((s, l) => s + ING[l.id].price, 0)).toFixed(2);

  function add(id, dx = 0) {
    if (done) return;
    if (layers.length >= BURGER.maxLayers) return toast('That is as tall as the kitchen allows', '🏗️');
    layers.push({ id, dx: Math.max(-26, Math.min(26, dx)) });
    if (layers.length === 1) track('experience_interact', { feature: 'burger_builder', action: 'start' });
    draw(true);
  }
  function finish() {
    done = true; draw(true);
    const height = cm();
    track('item_built', { item_type: 'burger', layers: layers.length, height, value: price(), currency: RULES.currency });
    if (height > state.bestBurger) { state.bestBurger = height; save(); }
    if (oncePerDay('burger')) earn(RULES.points.burger, 'burger_built');
    if (layers.length >= RULES.burgerCouponLayers) {
      if (!state.coupons.includes('STACK10') && oncePerDay('stack10')) {
        state.coupons.push('STACK10'); save();
        track('coupon_won', { coupon: 'STACK10', origin: 'burger_builder' });
        toast(`Coupon unlocked: STACK10, ${COUPONS.STACK10.label}`, '🏷️');
      }
    }
    draw();
  }
  function draw(pop) {
    let y = 0;
    const parts = [['bunBottom', 34, 0], ...layers.map(l => [l.id, ING[l.id].px, l.dx]), ...(done ? [['bunTop', 60, layers.at(-1)?.dx / 2 || 0]] : [])];
    tower.replaceChildren(...parts.map(([id, px, dx], i) => {
      const el = h('div.layer' + (pop && i === parts.length - 1 ? '.pop' : ''), { style: { bottom: y + 'px', '--dx': dx + 'px', 'z-index': i }, html: layerArt(id, px) });
      y += px - 1; return el;
    }));
    const room = (stage.clientHeight || 380) - 40;
    tower.style.setProperty('--fit', Math.min(1, room / (y + 30)));
    tower.style.setProperty('--sway', done ? '0deg' : Math.min(4, layers.length * 0.16) + 'deg');
    readout.replaceChildren(h('span.big', `${cm()} cm`), h('span', `${layers.length} ${layers.length === 1 ? 'layer' : 'layers'}`), h('span', money(price())),
      h('span.muted', layers.length < RULES.burgerCouponLayers ? `${RULES.burgerCouponLayers - layers.length} more layers for 10% off` : '10% coupon reached'));
    actions.replaceChildren(...(done ? [
      h('button.btn', { ev: 'add_to_cart', onclick: () => {
        addLine({ id: 'burger_custom', custom: true, type: 'food', shop: 'mega-stack', name: `My ${cm()} cm burger`, price: price(), art: 'burger', colors: [], option: layers.length + ' layers' });
        toast('Your burger is in the bag', '🍔');
      } }, `Order it, ${money(price())}`),
      h('button.btn.ghost', { ev: 'share', onclick: () => openShare('burger', { title: `Share your ${cm()} cm burger`, text: `I built a ${cm()} cm burger at Go For It. Beat it.` }) }, 'Share'),
      h('button.btn.ghost', { onclick: () => { layers = []; done = false; draw(); } }, 'Build another'),
    ] : [
      h('button.btn', { ev: 'item_built', disabled: !layers.length, onclick: finish }, 'Put the top bun on'),
      h('button.btn.ghost', { disabled: !layers.length, onclick: () => { layers.pop(); draw(); } }, 'Undo'),
      h('button.btn.ghost', { disabled: !layers.length, onclick: () => { layers = []; draw(); } }, 'Clear'),
    ]));
    const rows = [...BURGER.leaderboard, ...(state.bestBurger ? [{ name: 'You', cm: state.bestBurger, me: true }] : [])].sort((a, b) => b.cm - a.cm);
    board.replaceChildren(...rows.map(r => h('li' + (r.me ? '.me' : ''), h('span.grow', r.name), h('b', r.cm + ' cm'))));
    palette.querySelectorAll('button').forEach(b => { b.disabled = done; });
  }

  // Drag (mouse or finger) or simply tap / press Enter
  const chip = i => {
    let start = null, ghost = null, dragged = false;
    const b = h('button.ing', { ev: 'experience_interact', title: `Add ${i.name}`, onclick: () => { if (dragged) { dragged = false; return; } add(i.id); } },
      h('span.ingArt', { html: layerArt(i.id, i.px) }), h('span', i.name), h('small', '+' + money(i.price)));
    b.addEventListener('pointerdown', e => { if (b.disabled) return; start = [e.clientX, e.clientY]; dragged = false; b.setPointerCapture(e.pointerId); });
    b.addEventListener('pointermove', e => {
      if (!start) return;
      if (!ghost && Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 8) { ghost = h('div.ghost', { html: layerArt(i.id, i.px) }); document.body.append(ghost); }
      if (ghost) { ghost.style.transform = `translate(${e.clientX - 90}px,${e.clientY - 14}px)`; stage.classList.toggle('over', over(e)); }
    });
    const end = e => {
      if (ghost) { dragged = true; setTimeout(() => { dragged = false; }, 50); if (e.type === 'pointerup' && over(e)) { const r = stage.getBoundingClientRect(); add(i.id, (e.clientX - r.left - r.width / 2) * 0.35); } }
      ghost?.remove(); ghost = start = null; stage.classList.remove('over');
    };
    b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
    return b;
  };
  const over = e => { const r = stage.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; };
  const palette = h('div.palette', BURGER.ingredients.map(chip));
  stage.append(tower, h('div.plate'));
  draw(); requestAnimationFrame(() => draw());
  return h('div', h('section.builder', h('div.builderMain', stage, readout, actions), h('div', h('h2', 'Drag or tap to stack'), palette, h('h2', 'Tallest of the week'), board)), grid('mega-stack', 'On the side'));
}
