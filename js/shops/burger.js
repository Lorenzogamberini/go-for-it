// Mega Stack: burger builder with physics. Without Matter.js it falls back to a plain stack.
import { h, money, toast } from '../ui/dom.js';
import { layerArt } from '../ui/art.js';
import { grid } from '../ui/products.js';
import { BURGER, RULES } from '../data.js';
import { state, save, oncePerDay } from '../state.js';
import { track } from '../tracking.js';
import { addLine } from '../cart.js';
import { earn, winCoupon } from '../loyalty.js';
import { draggable } from '../ui/drag.js';
import { season } from '../context.js';
import { physicsStack } from '../ui/physics.js';
import { frameCanvas, openPoster, svgImage } from '../ui/poster.js';

const [TOP, TOP_PX] = season()?.id === 'valentine' ? ['bunHeart', 68] : ['bunTop', 60];
const ING = Object.fromEntries(BURGER.ingredients.map(i => [i.id, i]));
const inner = (id, px) => layerArt(id, px).replace(/^<svg[^>]*>|<\/svg>$/g, '');
export default function burger() {
  let layers = [], done = false, busy = false, fallen = false, phys = null, dead = false;
  const tower = h('div.tower'), stage = h('div.stage', { role: 'group', 'aria-label': 'Burger tower' }), readout = h('div.readout'), actions = h('div.row'), board = h('ol.board');
  const cm = () => +(3.5 + layers.reduce((s, l) => s + ING[l.id].cm, 0) + (done ? 3 : 0)).toFixed(1);
  const price = () => +(BURGER.base + layers.reduce((s, l) => s + ING[l.id].price, 0)).toFixed(2);
  const base = () => phys?.add(layerArt('bunBottom', 34), { w: 190, dw: 220, h: 34, drop: 0, chamfer: 8 });

  physicsStack(tower, { plateW: 240, room: () => (stage.clientHeight || 380) - 60, onFall: n => {
    if (dead) return; fallen = true; done = false; busy = false;
    track('experience_interact', { feature: 'burger_builder', action: 'collapse', layers: layers.length, height: cm() });
    toast(`It fell at ${layers.length} layers`, '💥'); draw();
  } }).then(p => { if (dead) return p.stop(); phys = p; tower.classList.add('physics'); tower.replaceChildren(); base(); layers.forEach(l => drop(l)); draw(); }).catch(e => console.info('Physics not available, using the plain stack:', e.message));
  const drop = l => phys?.add(layerArt(l.id, ING[l.id].px), { w: 198, dw: 220, h: ING[l.id].px, dx: l.dx });

  function add(id, dx = Math.random() * 14 - 7) {
    if (done || fallen || busy) return;
    if (layers.length >= BURGER.maxLayers) return toast('That is as tall as the kitchen allows', '🏗️');
    const l = { id, dx: Math.max(-115, Math.min(115, dx)) };
    layers.push(l); drop(l);
    if (layers.length === 1) track('experience_interact', { feature: 'burger_builder', action: 'start' });
    draw(true);
  }
  function finish() {
    if (phys) { busy = true; phys.add(layerArt(TOP, TOP_PX), { w: 190, dw: 220, h: TOP_PX, dx: layers.at(-1).dx * 0.5, chamfer: 22 }); draw(); setTimeout(() => { if (!dead && !fallen && busy) built(); }, 1700); }
    else built();
  }
  function built() {
    busy = false; done = true; draw(true);
    const height = cm();
    track('item_built', { item_type: 'burger', layers: layers.length, height, value: price(), currency: RULES.currency });
    if (height > state.bestBurger) { state.bestBurger = height; save(); }
    if (oncePerDay('burger')) earn(RULES.points.burger, 'burger_built');
    if (layers.length >= RULES.burgerCouponLayers && !state.coupons.includes('STACK10') && oncePerDay('stack10')) winCoupon('STACK10', 'burger_builder');
    draw();
  }
  function reset() { layers = []; done = fallen = busy = false; if (phys) { phys.clear(); base(); } draw(); }
  async function poster() {
    const parts = [['bunBottom', 34, 0], ...layers.map(l => [l.id, ING[l.id].px, l.dx * 0.5]), [TOP, TOP_PX, 0]], H = parts.reduce((s, p) => s + p[1] - 1, 0) + 30;
    let y = H - 6; const g = parts.map(([id, px, dx]) => { y -= px - 1; return `<g transform="translate(${40 + dx} ${y})">${inner(id, px)}</g>`; }).join('');
    const img = await svgImage(`<svg viewBox="0 0 300 ${H}">${g}</svg>`, 900, H * 3);
    openPoster(frameCanvas({ title: `My ${cm()} cm burger`, sub: `${layers.length} layers from Mega Stack. Beat it.`, theme: 'party', draw: (x, r) => {
      x.fillStyle = '#fff1d6'; x.fillRect(r.x, r.y, r.w, r.h); x.fillStyle = '#f2d5d2'; for (let i = 0; i < 24; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) x.fillRect(r.x + i * 40, r.y + r.h - 160 + j * 40, 40, 40);
      const k = Math.min(0.9 * r.w / img.width, 0.9 * r.h / img.height); x.drawImage(img, r.x + (r.w - img.width * k) / 2, r.y + r.h - 50 - img.height * k, img.width * k, img.height * k);
    } }), { contentType: 'burger', title: 'Your burger', name: 'go-for-it-burger.png' });
  }
  function draw(pop) {
    if (!phys) {                                          // plain stack
      let y = 0;
      const parts = [['bunBottom', 34, 0], ...layers.map(l => [l.id, ING[l.id].px, l.dx * 0.4]), ...(done ? [[TOP, TOP_PX, 0]] : [])];
      tower.replaceChildren(...parts.map(([id, px, dx], i) => { const el = h('div.layer' + (pop && i === parts.length - 1 ? '.pop' : ''), { style: { bottom: y + 'px', '--dx': dx + 'px', 'z-index': i }, html: layerArt(id, px) }); y += px - 1; return el; }));
      tower.style.setProperty('--fit', Math.min(1, ((stage.clientHeight || 380) - 40) / (y + 30)));
      tower.style.setProperty('--sway', done ? '0deg' : Math.min(4, layers.length * 0.16) + 'deg');
    }
    const left = RULES.burgerCouponLayers - layers.length;
    readout.replaceChildren(h('span.big', `${cm()} cm`), h('span', `${layers.length} ${layers.length === 1 ? 'layer' : 'layers'}`), h('span', money(price())),
      h('span.muted', { role: 'status' }, fallen ? 'It fell. Try a straighter one.' : busy ? 'Hold your breath…' : left > 0 ? `${left} more ${left === 1 ? 'layer' : 'layers'} for 10% off` : '10% coupon reached'));
    actions.replaceChildren(...(fallen ? [h('button.btn', { onclick: reset }, 'Start again')] : done ? [
      h('button.btn', { ev: 'add_to_cart', onclick: () => { addLine({ id: 'burger_custom', custom: true, type: 'food', shop: 'mega-stack', name: `My ${cm()} cm burger`, price: price(), art: 'burger', colors: [], option: layers.length + ' layers' }); toast('Your burger is in the bag', '🍔'); } }, `Order it, ${money(price())}`),
      h('button.btn.ghost', { ev: 'share', onclick: poster }, 'Share image'),
      h('button.btn.ghost', { onclick: reset }, 'Build another'),
    ] : [
      h('button.btn', { ev: 'item_built', disabled: !layers.length || busy, onclick: finish }, 'Put the top bun on'),
      h('button.btn.ghost', { disabled: !layers.length || busy, onclick: () => { layers.pop(); phys?.pop(); draw(); } }, 'Undo'),
      h('button.btn.ghost', { disabled: !layers.length || busy, onclick: reset }, 'Clear'),
    ]));
    const rows = [...BURGER.leaderboard, ...(state.bestBurger ? [{ name: 'You', cm: state.bestBurger, me: true }] : [])].sort((a, b) => b.cm - a.cm);
    board.replaceChildren(...rows.map(r => h('li' + (r.me ? '.me' : ''), h('span.grow', r.name), h('b', r.cm + ' cm'))));
    palette.querySelectorAll('button').forEach(b => { b.disabled = done || fallen || busy; });
  }
  const palette = h('div.palette', BURGER.ingredients.map(i => draggable(h('button.ing', { ev: 'experience_interact', title: `Add ${i.name}`, onclick: () => add(i.id) }, h('span.ingArt', { html: layerArt(i.id, i.px) }), h('span', i.name), h('small', '+' + money(i.price))),
    { ghost: layerArt(i.id, i.px), target: () => stage, onDrop: e => { const r = stage.getBoundingClientRect(); add(i.id, (e.clientX - r.left - r.width / 2) * 0.5); } })));
  stage.append(tower, h('div.plate'));
  draw(); requestAnimationFrame(() => draw());
  const el = h('div', h('section.builder', h('div.builderMain', stage, readout, actions), h('div', h('h2', 'Drag or tap to stack'), palette, h('h2', 'Tallest of the week'), board)), grid('mega-stack', 'On the side'));
  el.stop = () => { dead = true; phys?.stop(); };
  return el;
}
