// Napoli Express: stretch the dough, scatter the toppings, bake and take it out in time
import { h, money, toast, reduced } from '../ui/dom.js';
import { grid } from '../ui/products.js';
import { MIXERS, RULES } from '../data.js';
import { addLine } from '../cart.js';
import { track } from '../tracking.js';
import { earn } from '../loyalty.js';
import { oncePerDay } from '../state.js';
import { frameCanvas, openPoster } from '../ui/poster.js';

const P = MIXERS.napoli, SIZE = 460, C0 = SIZE / 2, FULL = 196, N = 60, BAKE = 7;
const OPT = Object.fromEntries(P.groups.flatMap(g => g.options.map(o => [o.id, { ...o, sauce: g.key === 'sauce' }])));
export default function pizza() {
  const cv = h('canvas.pizzaCanvas', { width: SIZE, height: SIZE, tabindex: '0', role: 'img', 'aria-label': 'Your pizza. Drag to work on it.' }), x = cv.getContext('2d');
  let step = 'stretch', rad, pieces, cur, bake, raf = 0, t0 = 0, warned = {}, held = false, lastP = null, started, dead = false;
  const title = h('h2.sub'), help = h('p', { role: 'status' }), opts = h('div.row'), readout = h('div.readout'), actions = h('div.row'), bar = h('i');
  const reset = () => { step = 'stretch'; rad = Array.from({ length: N }, (_, i) => 86 + 5 * Math.sin(i * 1.3)); pieces = []; warned = {}; cur = 'tomato'; bake = 0; started = false; cancelAnimationFrame(raf); ui(); paint(); };
  const size = () => rad.reduce((a, b) => a + b, 0) / N / FULL;
  const used = () => [...new Set(pieces.map(p => p.id))].map(id => OPT[id]);
  const price = () => +(P.base + used().reduce((s, o) => s + o.price, 0)).toFixed(2);
  const doneness = () => bake < 0.45 ? 'Pale' : bake < 0.82 ? 'Golden' : 'Charred';
  const at = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * SIZE - C0, (e.clientY - r.top) / r.height * SIZE - C0]; };
  const edge = a => rad[((Math.round(a / (Math.PI * 2) * N) % N) + N) % N];
  function begin() { if (!started) { started = true; track('experience_interact', { feature: 'pizza_builder', action: 'start' }); } }
  function stretch(px, py) {
    const a = Math.atan2(py, px), d = Math.hypot(px, py); if (d < 30) return;
    for (let i = 0; i < N; i++) { let da = Math.abs(i / N * Math.PI * 2 - ((a + Math.PI * 2) % (Math.PI * 2))); da = Math.min(da, Math.PI * 2 - da); const k = Math.exp(-da * da * 5); if (d + 12 > rad[i]) rad[i] += (Math.min(FULL, d + 14) - rad[i]) * k * 0.4; rad[i] += (FULL - rad[i]) * k * 0.012; }
  }
  function scatter(px, py) {
    if (pieces.filter(p => p.id === cur).length >= 60) { if (!warned[cur]) { warned[cur] = true; toast(`That is plenty of ${OPT[cur].name.toLowerCase()}`, '🍕'); } return; }
    const a = Math.atan2(py, px), d = Math.hypot(px, py); if (d > edge(a) - (OPT[cur].sauce ? 30 : 22)) return;
    pieces.push({ id: cur, x: px + Math.random() * 10 - 5, y: py + Math.random() * 10 - 5, r: Math.random() * 6.28, s: 0.85 + Math.random() * 0.4 });
  }
  function auto() { begin(); if (step === 'stretch') rad = rad.map(() => FULL - 4 + Math.random() * 4); else for (let i = 0; i < (OPT[cur].sauce ? 46 : 14); i++) { const a = i * 2.39996, r = 4 + (FULL - 38) * Math.sqrt((i + 0.5) / (OPT[cur].sauce ? 46 : 14)); scatter(r * Math.cos(a), r * Math.sin(a)); } check(); paint(); ui(); }
  function check() { if (step === 'stretch' && size() > 0.93) { step = 'top'; toast('Perfect dough', '👌'); ui(); } }
  cv.addEventListener('pointerdown', e => { if (!['stretch', 'top'].includes(step)) return; held = true; cv.setPointerCapture(e.pointerId); begin(); work(e, true); });
  cv.addEventListener('pointermove', e => { if (held) work(e); });
  const up = () => { if (held) { held = false; lastP = null; ui(); } }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  function work(e, first) { const [px, py] = at(e); if (step === 'stretch') { stretch(px, py); check(); } else if (first || !lastP || Math.hypot(px - lastP[0], py - lastP[1]) > (OPT[cur].sauce ? 12 : 30)) { scatter(px, py); lastP = [px, py]; } bar.style.width = Math.min(100, size() / 0.93 * 100) + '%'; paint(); }
  function mix(c, d, k) { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = p(c), B = p(d); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * k)).join()})`; }
  function paint(g = x, b = bake) {
    g.clearRect(0, 0, SIZE, SIZE); g.save(); g.translate(C0, C0);
    if (step === 'bake') { const k = g.createRadialGradient(0, 0, 60, 0, 0, 240); k.addColorStop(0, '#ff9a3c'); k.addColorStop(1, '#5b1608'); g.fillStyle = k; g.fillRect(-C0, -C0, SIZE, SIZE); }
    const path = f => { g.beginPath(); for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, r = rad[i % N] * f; i ? g.lineTo(r * Math.cos(a), r * Math.sin(a)) : g.moveTo(r * Math.cos(a), r * Math.sin(a)); } g.closePath(); };
    g.shadowColor = 'rgba(40,20,0,.35)'; g.shadowBlur = 16; g.shadowOffsetY = 8; path(1); g.fillStyle = mix('#f4e2b8', b > 0.8 ? '#5a3314' : '#c9853a', Math.min(1, b * 1.15)); g.fill(); g.shadowColor = 'transparent';
    path(0.86); g.fillStyle = mix('#f9edcf', '#e0a85c', Math.min(1, b)); g.fill();
    for (const layer of [true, false]) for (const p of pieces) { const o = OPT[p.id]; if (!!o.sauce !== layer) continue; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.scale(p.s, p.s); g.fillStyle = o.color; draw(g, p.id, b); g.restore(); }
    if (b > 0.3) for (let i = 0; i < 26; i++) { const a = i * 2.4, r = FULL * (0.5 + 0.48 * ((i * 37 % 100) / 100)); g.fillStyle = `rgba(60,25,5,${Math.min(0.6, (b - 0.3) * (i % 3 + 1) * 0.35)})`; g.beginPath(); g.arc(r * Math.cos(a), r * Math.sin(a), 4 + i % 5, 0, 7); g.fill(); }
    g.restore();
  }
  function draw(g, id, b) {
    g.beginPath();
    if (OPT[id].sauce) { g.globalAlpha = 0.8; g.ellipse(0, 0, 30, 26, 0, 0, 7); g.fill(); }
    else if (id === 'mozz') { g.globalAlpha = 0.95; g.ellipse(0, 0, 15 + b * 9, 12 + b * 8, 0, 0, 7); g.fill(); g.fillStyle = `rgba(214,140,50,${b * 0.45})`; g.beginPath(); g.arc(3, -2, 5, 0, 7); g.fill(); }
    else if (id === 'basil' || id === 'rocket') { g.ellipse(0, 0, 16, 7, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.moveTo(-14, 0); g.lineTo(14, 0); g.stroke(); }
    else if (id === 'olive') { g.arc(0, 0, 8, 0, 7); g.fill(); g.fillStyle = '#d8b45a'; g.beginPath(); g.arc(0, 0, 3.4, 0, 7); g.fill(); }
    else if (id === 'salami') { g.arc(0, 0, 16, 0, 7); g.fill(); g.fillStyle = 'rgba(255,220,200,.55)'; for (const [a, c] of [[-5, -4], [4, 5], [6, -6], [-6, 6]]) { g.beginPath(); g.arc(a, c, 2.2, 0, 7); g.fill(); } }
    else if (id === 'mush') { g.arc(0, -2, 10, Math.PI, 0); g.lineTo(4, 0); g.lineTo(4, 9); g.lineTo(-4, 9); g.lineTo(-4, 0); g.fill(); }
    else if (id === 'pepper') { g.lineWidth = 5; g.strokeStyle = OPT[id].color; g.arc(0, 0, 11, 0, 4.2); g.stroke(); }
    else { g.roundRect(-12, -8, 24, 16, 5); g.fill(); }
  }
  function oven() {
    step = 'bake'; t0 = performance.now(); ui();
    const loop = t => { if (dead || step !== 'bake') return; bake = Math.min(1, (t - t0) / 1000 / BAKE); bar.style.width = bake * 100 + '%'; help.textContent = doneness(); paint(); if (bake >= 1) return takeOut(); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    if (reduced()) { bake = 0.6; takeOut(); }
  }
  function takeOut() { cancelAnimationFrame(raf); step = 'done'; paint(); track('item_built', { item_type: 'pizza', layers: pieces.length, choices: used().map(o => o.id).join(','), doneness: doneness().toLowerCase(), value: price(), currency: RULES.currency }); if (oncePerDay('mix_pizza')) earn(RULES.points.build, 'pizza_built'); ui(); }
  function poster() { const c = document.createElement('canvas'); c.width = c.height = SIZE; paint(c.getContext('2d')); openPoster(frameCanvas({ title: `${doneness()} and mine`, sub: used().map(o => o.name).join(', ') || 'Plain and proud', theme: 'festive', draw: (g, r) => { g.fillStyle = '#e9d5b2'; g.fillRect(r.x, r.y, r.w, r.h); g.drawImage(c, r.x + 44, r.y + 4, 820, 820); } }), { contentType: 'pizza', title: 'Your pizza', name: 'go-for-it-pizza.png' }); }
  function ui() {
    const T = { stretch: ['Stretch the dough', 'Drag outwards from the centre until it is wide and thin.'], top: ['Scatter the toppings', 'Choose one, then drag it over the pizza.'], bake: ['In the oven', 'Pale'], done: [`${doneness()} and ready`, doneness() === 'Golden' ? 'Exactly right.' : doneness() === 'Pale' ? 'A little early, still delicious.' : 'You like it smoky.'] }[step];
    title.textContent = T[0]; help.textContent = T[1]; bar.style.width = step === 'stretch' ? Math.min(100, size() / 0.93 * 100) + '%' : step === 'bake' ? bake * 100 + '%' : '100%';
    opts.replaceChildren(...(step === 'top' ? P.groups.flatMap(g => g.options).map(o => h('button.chip', { 'aria-pressed': String(cur === o.id), onclick: () => { cur = o.id; ui(); } }, h('i.dot', { style: { background: o.color } }), o.name, o.price > 0 && h('small', ' +' + money(o.price)))) : []));
    readout.replaceChildren(h('span.big', money(price())), h('span.muted', used().map(o => o.name).join(', ')));
    actions.replaceChildren(...({ stretch: [h('button.btn.ghost', { ev: 'experience_interact', onclick: auto }, 'Stretch it for me')],
      top: [h('button.btn', { ev: 'item_built', disabled: !pieces.length, onclick: oven }, P.done), h('button.btn.ghost', { onclick: auto }, `Scatter ${OPT[cur].name.toLowerCase()} for me`), h('button.btn.ghost', { onclick: reset }, 'Start over')],
      bake: [h('button.btn', { ev: 'item_built', onclick: takeOut }, 'Take it out')],
      done: [h('button.btn', { ev: 'add_to_cart', onclick: () => { addLine({ id: 'pizza_custom', custom: true, type: 'food', shop: 'napoli', name: 'My pizza', price: price(), art: 'pizza', colors: ['#f7d774', used().find(o => o.sauce)?.color || '#d8392b'], option: [doneness(), ...used().map(o => o.name)].join(', ') }); toast('Your pizza is in the bag', '🍕'); } }, `Order it, ${money(price())}`), h('button.btn.ghost', { ev: 'share', onclick: poster }, 'Share image'), h('button.btn.ghost', { onclick: reset }, 'Make another')] })[step]);
  }
  reset();
  const el = h('div', h('section.maker', h('div.pizzaStage', cv), h('div.stack', title, help, h('div.bar', bar), opts, readout, actions)), grid('napoli', 'Ready to go'));
  el.stop = () => { dead = true; cancelAnimationFrame(raf); };
  return el;
}
