import { h, toast, money } from '../ui/dom.js';
import { art } from '../ui/art.js';
import { grid, sizePicker } from '../ui/products.js';
import { DROP, CUSTOM_SHOE as C } from '../data.js';
import { product, addLine } from '../cart.js';
import { state, save, oncePerDay } from '../state.js';
import { track } from '../tracking.js';
import { earn } from '../loyalty.js';
import { RULES } from '../data.js';
import { stage3d, floor, shadows } from '../3d/stage.js';
import { sneaker } from '../3d/models.js';
import { frameCanvas, openPoster, loadImg, svgImage } from '../ui/poster.js';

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

function customizer() {
  const pick = { shape: 'low', logoKind: 'stripe', ...Object.fromEntries(C.parts.map(p => [p.key, p.colors[0][0]])), ...state.shoe };
  const col = key => { const p = C.parts.find(x => x.key === key); return p.colors.find(c => c[0] === pick[key]) || p.colors[0]; };
  const price = () => C.base + (C.shapes.find(s => s[0] === pick.shape)?.[2] || 0) + C.parts.reduce((s, p) => s + col(p.key)[2], 0);
  const flatArt = () => art(pick.shape === 'high' ? 'hightop' : 'sneaker', [col('upper')[1], col('sole')[1], col('logo')[1]], 'Your sneaker');
  let shoe = null, shape = null; const flat = h('div.pic.large', h('span'));
  const st = stage3d({ label: 'Your custom sneaker', camera: [0, 1.7, 5.4], target: [0, 0.16, 0], fallback: () => flat,
    onRotate: () => track('experience_interact', { feature: 'sneaker_3d', action: 'rotate' }),
    build: (T, root) => { root.rotation.y = -0.5; root.add(floor(T, -0.46)); paint(); } });
  function paint() {
    flat.firstChild.innerHTML = flatArt();
    if (!st.root) return;
    if (!shoe || shape !== pick.shape) { if (shoe) st.root.remove(shoe.group); shoe = sneaker(st.T, { high: pick.shape === 'high' }); shadows(shoe.group); shoe.group.position.y = -0.45; st.root.add(shoe.group); shape = pick.shape; }
    for (const p of C.parts) shoe.parts[p.key].color.set(col(p.key)[1]);
    shoe.setLogo(pick.logoKind); st.redraw();
  }
  const panel = h('div.stack'), total = h('p.price.xl'), size = sizePicker(product('sc1'));
  const set = (key, v) => { pick[key] = v; state.shoe = { ...pick }; save(); track('customize_product', { item_id: C.id, option: key, choice: v, value: price(), currency: RULES.currency }); draw(); };
  function draw() {
    total.textContent = money(price());
    panel.replaceChildren(h('div.row', C.shapes.map(([id, l, x]) => h('button.chip', { ev: 'customize_product', 'aria-pressed': String(pick.shape === id), onclick: () => set('shape', id) }, l + (x ? ` +${money(x)}` : ''))), C.logos.map(([id, l]) => h('button.chip', { 'aria-pressed': String(pick.logoKind === id), onclick: () => set('logoKind', id) }, l))),
      ...C.parts.map(p => h('div.swatchRow', h('span', p.name), h('div.row', p.colors.map(([n, hex, x]) => h('button.swatch', { 'aria-pressed': String(pick[p.key] === n), 'aria-label': `${p.name} ${n}${x ? `, plus ${money(x)}` : ''}`, title: n + (x ? ` +${money(x)}` : ''), style: { background: hex }, onclick: () => set(p.key, n) }))))));
    paint();
  }
  draw();
  const image = async () => { const img = st.root ? await loadImg(st.snapshot()) : await svgImage(flatArt()); openPoster(frameCanvas({ title: 'My Sole Club pair', sub: `${pick.upper}, ${pick.sole} sole, ${pick.laces} laces`, draw: (x, r) => { x.fillStyle = '#eef1f8'; x.fillRect(r.x, r.y, r.w, r.h); const k = Math.min(r.w / img.width, r.h / img.height); x.drawImage(img, r.x + (r.w - img.width * k) / 2, r.y + (r.h - img.height * k) / 2, img.width * k, img.height * k); } }), { contentType: 'sneaker', title: 'Your pair', name: 'go-for-it-sneaker.png' }); };
  const el = h('section', h('h2', 'Design your pair'), h('div.maker', h('div.stack', st.el), h('div.stack', panel, h('div.row', total, size), h('div.row', h('button.btn', { ev: 'add_to_cart', onclick: () => {
    addLine({ id: C.id, custom: true, type: 'product', shop: 'sole-club', name: C.name, price: price(), art: pick.shape === 'high' ? 'hightop' : 'sneaker', colors: [col('upper')[1], col('sole')[1], col('logo')[1]], option: [size.value, pick.shape, pick.upper, pick.sole + ' sole', pick.logoKind].join(', ') }, { source_feature: 'sneaker_customizer' });
    if (oncePerDay('shoe')) earn(RULES.points.build, 'sneaker_customized');
    toast('Your pair is in the bag', '👟');
  } }, 'Add my pair'), h('button.btn.ghost', { ev: 'share', onclick: image }, 'Share my pair')))));
  el.stop = st.stop;
  return el;
}
export default () => { const c = customizer(), d = drop(), el = h('div', c, d, grid('sole-club', 'On the wall')); el.stop = () => { c.stop(); d.stop(); }; return el; };
