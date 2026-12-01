// Ugly sweater designer: pattern on a canvas, worn in 3D on the mannequin, with pompoms and blinking lights
import { h, money, openLayerEl, closeLayer, toast } from './dom.js';
import { SWEATER as S, RULES } from '../data.js';
import { state, save, oncePerDay } from '../state.js';
import { addLine } from '../cart.js';
import { track } from '../tracking.js';
import { earn } from '../loyalty.js';
import { frameCanvas, openPoster } from './poster.js';

const def = () => ({ base: S.bases[0], pattern: 'deer', text: 'HO HO HO', pom: true, led: true });
const PX = { deer: ['..1...1..', '.1.1.1.1.', '..1...1..', '...111...', '..11111..', '..1.1.1..', '..11111..', '...131...', '...111...'], ginger: ['...111...', '..11111..', '..1.1.1..', '..11111..', '.1.111.1.', '1111111111'.slice(0, 9), '...111...', '..11.11..', '..1...1..'], pixel: ['.1.....1.', '..1...1..', '.1111111.', '11.111.11', '111111111', '1.11111.1', '1.1...1.1', '...1.1...', '.........'] };
const light = c => parseInt(c.slice(1), 16) > 0xc0c0c0 ? '#8f1722' : '#f7f2e6';
export function drawSweater(x, W, H, d, shape = true) {
  x.fillStyle = d.base; x.fillRect(0, 0, W, H); const ink = light(d.base), s = W / 64;
  x.globalAlpha = 0.13; for (let r = 0; r < H / (s * 1.4); r++) for (let c = 0; c < 64; c++) { x.strokeStyle = r % 2 ? '#000' : '#fff'; x.lineWidth = s * 0.3; x.beginPath(); x.moveTo(c * s, r * s * 1.4); x.lineTo(c * s + s / 2, r * s * 1.4 + s * 0.7); x.lineTo(c * s + s, r * s * 1.4); x.stroke(); } x.globalAlpha = 1;
  const cell = (cx, cy, k, col) => { x.fillStyle = col; x.fillRect(cx * s, cy * s, k * s + 0.5, k * s + 0.5); }, gold = '#f2c14e';
  for (let c = 0; c < 64; c += 4) { cell(c, 6, 2, ink); cell(c + 2, 8, 2, gold); cell(c, 10, 2, ink); cell(c, 54, 2, ink); cell(c + 2, 56, 2, gold); cell(c, 58, 2, ink); }
  const figs = { deer: 1, ginger: 1, pixel: 1 }[d.pattern], step = 16;
  for (let n = 0; n < 4; n++) {
    const ox = n * step + 3;
    if (figs) PX[d.pattern].forEach((row, y) => [...row].forEach((v, q) => { if (v !== '.') cell(ox + q * 1.1, 17 + y * 1.6, 1.1, v === '3' ? '#e0303f' : d.pattern === 'ginger' ? '#c98a4b' : ink); }));
    else if (d.pattern === 'trees') { for (let y = 0; y < 8; y++) { const w = 1 + (y % 4) * 2 + Math.floor(y / 4); x.fillStyle = d.base === '#14573f' ? '#9fd8b4' : '#1d6b4c'; x.fillRect((ox + 5 - w / 2) * s, (16 + y * 1.8) * s, w * s, 1.9 * s); } cell(ox + 4.4, 30.4, 1.4, '#7a4a24'); cell(ox + 4.4, 14, 1.4, gold); }
    else { x.strokeStyle = ink; x.lineWidth = s * 0.9; x.lineCap = 'round'; for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3; x.beginPath(); x.moveTo((ox + 5 + Math.cos(a) * 5) * s, (24 + Math.sin(a) * 5) * s); x.lineTo((ox + 5 - Math.cos(a) * 5) * s, (24 - Math.sin(a) * 5) * s); x.stroke(); } }
  }
  if (d.text) { x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'middle'; const put = cx => { x.font = `800 ${7 * s}px "Bricolage Grotesque Variable",system-ui`; x.fillText(d.text.toUpperCase(), cx * s, 44 * s, 18 * s); }; put(16); put(48); }
}
export function sweaterProduct() {
  const d = state.sweater || def(); let map = null;
  const p = { id: 'my_sweater', shop: 'thread', name: 'My ugly sweater', price: S.price, art: 'sweater', colors: [d.base, light(d.base)], sizes: ['XS', 'S', 'M', 'L', 'XL'], part: 'top', cut: 'ugly', fabric: 'knit', gender: 'u', desc: 'Designed by you.' };
  Object.defineProperty(p, 'map', { get() { if (map) return map; return (map = texture(d)); } });
  if (d.pom) p.pompoms = [[-0.16, 1.2, '#f2c14e'], [0.16, 1.2, '#f2c14e'], [0, 0.62, '#e0303f']];
  if (d.led) p.leds = [[-0.22, 0.98, '#ff4d5e'], [-0.1, 1.06, '#4de1d2'], [0.03, 0.96, '#ffd25f'], [0.14, 1.05, '#ff4d5e'], [0.24, 0.95, '#6aa8ff'], [-0.16, 0.5, '#ffd25f'], [0.16, 0.48, '#4de1d2']];
  return p;
}
let THREE = null; export const useThree = T => { THREE = T; };
function texture(d) { if (!THREE) return null; const c = document.createElement('canvas'); c.width = c.height = 1024; drawSweater(c.getContext('2d'), 1024, 1024, d); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.x = -1; t.anisotropy = 4; return t; }
export function openSweater(onWear) {
  const d = state.sweater || (state.sweater = def()), cv = h('canvas', { width: 480, height: 480, role: 'img', 'aria-label': 'Your sweater pattern' }), x = cv.getContext('2d'), box = h('div.stack');
  const txt = h('input', { maxlength: 12, value: d.text, placeholder: 'Your words', 'aria-label': 'Text on the sweater', oninput: e => { d.text = e.target.value; change('text', d.text); } });
  let t = 0; const change = (o, v) => { save(); clearTimeout(t); t = setTimeout(() => track('customize_product', { product_type: 'ugly_sweater', item_id: 'my_sweater', option: o, value: String(v) }), 250); draw(); };
  function draw() {
    x.save(); x.clearRect(0, 0, 480, 480); const P = new Path2D('M170 40L110 62 30 270l70 30 40-90v230h200V210l40 90 70-30-80-208-60-22q-70 52-140 0z'); x.save(); x.clip(P); drawSweater(x, 480, 480, d); x.restore(); x.lineWidth = 5; x.strokeStyle = 'rgba(0,0,0,.35)'; x.stroke(P);
    if (d.pom) [[200, 120, '#f2c14e'], [280, 120, '#f2c14e'], [240, 400, '#e0303f']].forEach(([a, b, c]) => { x.fillStyle = c; x.beginPath(); x.arc(a, b, 16, 0, 7); x.fill(); }); if (d.led) ['#ff4d5e', '#4de1d2', '#ffd25f', '#6aa8ff'].forEach((c, i) => { x.fillStyle = c; x.shadowColor = c; x.shadowBlur = 16; x.beginPath(); x.arc(170 + i * 46, 190 + (i % 2) * 12, 7, 0, 7); x.fill(); x.shadowBlur = 0; }); x.restore();
    box.replaceChildren(h('div.row', S.bases.map((c, i) => h('button.swatch', { ev: 'customize_product', 'aria-label': `Base colour ${i + 1}`, 'aria-pressed': String(d.base === c), style: { background: c }, onclick: () => { d.base = c; change('base', c); } }))), h('div.row', S.patterns.map(([id, l]) => h('button.chip.mini', { ev: 'customize_product', 'aria-pressed': String(d.pattern === id), onclick: () => { d.pattern = id; change('pattern', id); } }, l))), h('label', 'Text ', txt), h('div.row', h('button.chip.mini', { 'aria-pressed': String(d.pom), onclick: () => { d.pom = !d.pom; change('pompoms', d.pom); } }, 'Pompoms'), h('button.chip.mini', { 'aria-pressed': String(d.led), onclick: () => { d.led = !d.led; change('lights', d.led); } }, 'Blinking lights')),
      h('div.row', h('button.btn', { ev: 'item_built', onclick: () => { track('item_built', { item_type: 'ugly_sweater', layers: 1, pattern: d.pattern, value: S.price, currency: RULES.currency }); if (oncePerDay('sweater')) earn(RULES.points.build, 'ugly_sweater'); closeLayer(); onWear?.(); } }, 'Wear it on the mannequin'), h('button.btn.ghost', { ev: 'add_to_cart', onclick: () => { addLine({ id: 'my_sweater', custom: true, type: 'product', shop: 'thread', name: 'My ugly sweater', price: S.price, art: 'sweater', colors: [d.base, light(d.base)], option: `${d.pattern}, "${d.text}"` }); toast('Your sweater is in the bag', '🧶'); } }, `Add it, ${money(S.price)}`), h('button.btn.ghost', { ev: 'share', onclick: () => { const c = document.createElement('canvas'); c.width = c.height = 480; c.getContext('2d').drawImage(cv, 0, 0); openPoster(frameCanvas({ title: 'Proudly ugly', sub: 'Designed at Thread', theme: 'festive', draw: (g, r) => { g.fillStyle = '#f3e9d8'; g.fillRect(r.x, r.y, r.w, r.h); g.drawImage(c, r.x + 54, r.y + 14, 800, 800); } }), { contentType: 'ugly_sweater', title: 'Your sweater', name: 'go-for-it-sweater.png' }); } }, 'Share image')));
  }
  draw();
  openLayerEl(h('div.stack', h('h2', 'Ugly sweater designer'), h('div.twoCol', h('div.swPrev', cv), box)), { kind: 'modal.wide', label: 'Ugly sweater designer' });
}
