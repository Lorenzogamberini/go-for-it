// Daily Grind: draw your own latte art with a finger or the mouse
import { h, money, toast } from './dom.js';
import { product, addProduct } from '../cart.js';
import { track } from '../tracking.js';
import { frameCanvas, openPoster } from './poster.js';
export function latte() {
  const S = 420, cv = h('canvas.pizzaCanvas', { width: S, height: S, role: 'img', 'aria-label': 'Coffee cup. Draw foam on it.' }), x = cv.getContext('2d'); let held = false, last = null, strokes = 0, width = 20;
  const p = product('dg1');
  function cup() { x.clearRect(0, 0, S, S); x.beginPath(); x.arc(S / 2, S / 2, 200, 0, 7); x.fillStyle = '#fff'; x.fill(); x.strokeStyle = 'rgba(20,20,40,.18)'; x.lineWidth = 3; x.stroke(); const g = x.createRadialGradient(S / 2, S / 2, 20, S / 2, S / 2, 170); g.addColorStop(0, '#9a6335'); g.addColorStop(0.85, '#7b4a2d'); g.addColorStop(1, '#4e2c18'); x.beginPath(); x.arc(S / 2, S / 2, 170, 0, 7); x.fillStyle = g; x.fill(); strokes = 0; upd(); }
  const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * S, (e.clientY - r.top) / r.height * S]; };
  function line(a, b) { x.save(); x.beginPath(); x.arc(S / 2, S / 2, 166, 0, 7); x.clip(); x.lineCap = 'round'; x.strokeStyle = 'rgba(255,246,228,.9)'; x.shadowColor = 'rgba(255,240,215,.8)'; x.shadowBlur = 8; x.lineWidth = width; x.beginPath(); x.moveTo(...a); x.lineTo(...b); x.stroke(); x.restore(); }
  cv.addEventListener('pointerdown', e => { held = true; last = at(e); cv.setPointerCapture(e.pointerId); line(last, [last[0] + 0.1, last[1]]); if (!strokes++) track('experience_interact', { feature: 'latte_art', action: 'draw' }); upd(); });
  cv.addEventListener('pointermove', e => { if (!held) return; const q = at(e); line(last, q); last = q; });
  const up = () => { held = false; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  // Same result without a pointer: a heart drawn with the chosen spout
  function heart() {
    const pt = t => [S / 2 + 7 * 16 * Math.sin(t) ** 3, S / 2 - 8 - 7 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))];
    for (let i = 0; i < 80; i++) line(pt(i / 80 * 6.2832), pt((i + 1) / 80 * 6.2832));
    strokes++; track('experience_interact', { feature: 'latte_art', action: 'heart' }); upd();
  }
  const share = h('button.btn.ghost', { ev: 'share', onclick: () => openPoster(frameCanvas({ title: 'Poured by me', sub: 'Latte art at Daily Grind', theme: 'day', draw: (g, r) => { g.fillStyle = '#e6d3bd'; g.fillRect(r.x, r.y, r.w, r.h); g.drawImage(cv, r.x + 64, r.y + 24, 780, 780); } }), { contentType: 'latte_art', title: 'Your latte art', name: 'go-for-it-latte.png' }) }, 'Share image');
  const order = h('button.btn', { ev: 'add_to_cart', onclick: () => { addProduct(p, 'with my latte art', { source_feature: 'latte_art' }); toast('Your coffee is in the bag', '☕'); } }, `Order it, ${money(p.price)}`);
  const upd = () => { share.disabled = order.disabled = !strokes; };
  cup();
  return h('section', h('h2', 'Pour your own latte art'), h('div.maker', h('div.pizzaStage', cv), h('div.stack', h('p', 'Draw on the coffee with the mouse or your finger, or let the barista pour a heart.'), h('label', 'Spout', h('input', { type: 'range', min: 6, max: 46, value: 20, oninput: e => { width = +e.target.value; } })), h('div.row', order, share, h('button.btn.ghost', { ev: 'experience_interact', onclick: heart }, 'Pour a heart for me'), h('button.btn.ghost', { onclick: cup }, 'Fresh cup')))));
}
