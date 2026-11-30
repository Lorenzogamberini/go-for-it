// One builder for pizza, bubble tea, ice cream, wraps and coffee. Options come from MIXERS in data.js.
import { h, money, toast } from '../ui/dom.js';
import { grid } from '../ui/products.js';
import { MIXERS, RULES } from '../data.js';
import { addLine } from '../cart.js';
import { track } from '../tracking.js';
import { earn } from '../loyalty.js';
import { oncePerDay } from '../state.js';
import { openShare } from '../ui/share.js';

const DRAW = {
  pizza: (c, done) => { const s = c.sauce[0], at = (i, k) => { const a = i * 2.4 + k, r = 18 + ((i * 37 + k * 11) % 46); return [110 + r * Math.cos(a), 110 + r * Math.sin(a)]; };
    return `<circle cx="110" cy="110" r="96" fill="${done ? '#c98538' : '#efd9a8'}"/><circle cx="110" cy="110" r="80" fill="${s?.color || '#f6e6c4'}"/>` + c.top.map((t, k) => Array.from({ length: 8 }, (_, i) => { const [x, y] = at(i, k); return t.id === 'basil' || t.id === 'rocket' ? `<ellipse cx="${x}" cy="${y}" rx="10" ry="5" fill="${t.color}" transform="rotate(${i * 47} ${x} ${y})"/>` : t.id === 'olive' ? `<circle cx="${x}" cy="${y}" r="5" fill="none" stroke="${t.color}" stroke-width="4"/>` : `<circle cx="${x}" cy="${y}" r="${t.id === 'mozz' ? 13 : 8}" fill="${t.color}" opacity=".94"/>`; }).join('')).join('') + (done ? '<circle cx="110" cy="110" r="96" fill="none" stroke="#7a4517" stroke-width="5" opacity=".5"/>' : ''); },
  boba: c => { const t = c.tea[0], m = c.milk[0]; return `<path d="M136 46L154 4" stroke="#14163a" stroke-width="10" stroke-linecap="round"/><path d="M56 50h108l-14 156H70z" fill="#fff" opacity=".7"/>` + (t ? `<path d="M60 86h100l-10 118H70z" fill="${t.color}"/>` : '') + (m && m.id !== 'none' ? `<path d="M58 66h104l-4 40q-24 22-48 4t-50 6z" fill="${m.color}" opacity=".9"/>` : '') + c.pearl.map((p, k) => Array.from({ length: 7 }, (_, i) => `<circle cx="${80 + i * 10}" cy="${192 - k * 18 - (i % 2) * 7}" r="7" fill="${p.color}" stroke="rgba(255,255,255,.5)"/>`).join('')).join('') + '<path d="M56 50h108l-14 156H70z" fill="none" stroke="rgba(20,20,40,.35)" stroke-width="3"/><rect x="48" y="38" width="124" height="14" rx="6" fill="#fff" stroke="rgba(20,20,40,.35)" stroke-width="2"/>'; },
  cone: c => { const n = c.scoop.length, step = Math.min(30, 100 / Math.max(1, n)), r = n > 4 ? 24 : 30; return '<path d="M76 140h68l-34 76z" fill="#d99a4e"/><path d="M84 156l40 24M136 156l-40 24" stroke="#a86f2d" stroke-width="3"/>' + c.scoop.map((s, i) => `<circle cx="${110 + (i % 2 ? 4 : -4)}" cy="${128 - i * step}" r="${r}" fill="${s.color}" stroke="rgba(20,20,40,.18)" stroke-width="2"/>`).join('') + (n ? c.extra.map(x => { const y = 128 - (n - 1) * step - r; return x.id === 'sauce' ? `<path d="M84 ${y + 22}q26-40 52 0l-6 12-8-8-8 14-8-14-10 8z" fill="${x.color}"/>` : Array.from({ length: 12 }, (_, i) => `<rect x="${88 + (i * 17) % 44}" y="${y + 8 + (i * 7) % 24}" width="7" height="3" rx="1.5" fill="${['#ff5d8f', '#ffd25f', '#4de1d2'][i % 3]}" transform="rotate(${i * 40} ${92 + (i * 17) % 44} ${y + 10 + (i * 7) % 24})"/>`).join(''); }).join('') : ''); },
  wrap: c => `<path d="M56 60q54-44 108 0l-22 140q-32 20-64 0z" fill="#e8c98f"/>` + (c.fill[0] ? `<path d="M62 62q12-30 34-16t34-8 28 24q-48 26-96 0z" fill="${c.fill[0].color}"/>` : '') + c.salad.map((s, i) => `<circle cx="${84 + i * 26}" cy="${52 + (i % 2) * 8}" r="12" fill="${s.color}"/>`).join('') + c.sauce.map((s, i) => `<path d="M72 ${70 + i * 8}q18 14 36 0t40 0" fill="none" stroke="${s.color}" stroke-width="5" stroke-linecap="round"/>`).join('') + '<path d="M64 112l92-8-14 96q-32 20-64 0z" fill="#fff"/><path d="M70 130l80-8M74 150l72-8" stroke="#c8641b" stroke-width="5"/>',
  coffee: c => { const m = c.milk[0], a = c.art[0], milky = m && m.id !== 'none'; const A = { heart: '<path d="M110 142q-40-26-22-46 12-10 22 6 10-16 22-6 18 20-22 46z"/>', leaf: '<path d="M110 150V84M110 136q-24-4-30-18M110 136q24-4 30-18M110 118q-20-4-26-16M110 118q20-4 26-16M110 100q-14-2-18-12M110 100q14-2 18-12" fill="none" stroke="#fff8ea" stroke-width="7" stroke-linecap="round"/>', star: '<path d="M110 78l10 24 26 2-20 17 6 25-22-13-22 13 6-25-20-17 26-2z"/>' }; return `<circle cx="110" cy="114" r="92" fill="#fff" stroke="rgba(20,20,40,.2)" stroke-width="3"/><path d="M196 92q26 8 14 34l-22 12" fill="none" stroke="#e8e2da" stroke-width="14"/><circle cx="110" cy="114" r="76" fill="${c.bean[0]?.color || '#eee'}"/>` + (milky ? `<circle cx="110" cy="114" r="68" fill="${m.color}" opacity=".28"/>` : '') + (a && milky ? `<g fill="#fff8ea">${A[a.id]}</g>` : ''); },
};
export default function mixer(shop) {
  const M = MIXERS[shop.id]; let done = false, started = false;
  const pick = Object.fromEntries(M.groups.map(g => [g.key, []]));
  const pic = h('div.mixPic'), opts = h('div.stack'), readout = h('div.readout'), actions = h('div.row');
  const all = () => Object.values(pick).flat();
  const price = () => +(M.base + all().reduce((s, o) => s + o.price, 0)).toFixed(2), heat = () => Math.min(10, all().reduce((s, o) => s + (o.heat || 0), 0));
  const choose = (g, o) => {
    if (done) return;
    const l = pick[g.key], i = l.indexOf(o);
    if (g.repeat) { if (l.length >= g.max) return toast(`${g.max} is the limit`, '🏗️'); l.push(o); }
    else if (i >= 0) l.splice(i, 1);
    else { if (g.max === 1) l.length = 0; if (l.length >= g.max) return toast(`Up to ${g.max} here`, '✋'); l.push(o); }
    if (!started) { started = true; track('experience_interact', { feature: M.type + '_builder', action: 'start' }); }
    draw();
  };
  const reset = () => { done = false; Object.values(pick).forEach(l => { l.length = 0; }); draw(); };
  function finish() {
    done = true; draw();
    track('item_built', { item_type: M.type, layers: all().length, choices: all().map(o => o.id).join(','), value: price(), currency: RULES.currency, ...(M.type === 'wrap' ? { heat: heat() } : {}) });
    if (oncePerDay('mix_' + M.type)) earn(RULES.points.build, M.type + '_built');
  }
  function draw() {
    pic.classList.toggle('done', done);
    pic.innerHTML = `<svg viewBox="0 0 220 220" role="img" aria-label="Your ${M.noun}">${DRAW[M.type](pick, done)}</svg>`;
    opts.replaceChildren(...M.groups.map(g => h('fieldset.mixGroup', { disabled: done }, h('legend', g.name), h('div.row', g.options.map(o => { const n = pick[g.key].filter(x => x === o).length; return h('button.chip', { 'aria-pressed': String(n > 0), onclick: () => choose(g, o) }, o.color !== 'transparent' && h('i.dot', { style: { background: o.color } }), o.name, o.price > 0 && h('small', ' +' + money(o.price)), g.repeat && n > 0 && h('small', ` x${n}`)); }), g.repeat && pick[g.key].length > 0 && h('button.linkbtn', { onclick: () => { pick[g.key].pop(); draw(); } }, 'Undo')))),
      M.type === 'wrap' ? h('div.heat', h('b', ['Mild', 'Warm', 'Hot', 'Very hot', 'Sign the waiver'][Math.min(4, Math.ceil(heat() / 2.5))]), h('div.bar', { role: 'meter', 'aria-label': 'Heat', 'aria-valuemin': 0, 'aria-valuemax': 10, 'aria-valuenow': heat() }, h('i', { style: { width: heat() * 10 + '%', background: 'linear-gradient(90deg,#6fb544,#f2b632,#d0432a)' } }))) : '');
    readout.replaceChildren(h('span.big', money(price())), h('span.muted', done ? `Your ${M.noun} is ready.` : all().map(o => o.name).join(', ') || 'Start choosing.'));
    const ready = pick[M.groups[0].key].length > 0;
    actions.replaceChildren(...(done ? [h('button.btn', { ev: 'add_to_cart', onclick: () => { addLine({ id: M.type + '_custom', custom: true, type: 'food', shop: shop.id, name: `My ${M.noun}`, price: price(), art: shop.window[0], colors: [all()[0].color, all().at(-1).color === 'transparent' ? '#fff' : all().at(-1).color], option: all().map(o => o.name).join(', ') }); toast(`Your ${M.noun} is in the bag`, '😋'); } }, `Order it, ${money(price())}`), h('button.btn.ghost', { ev: 'share', onclick: () => openShare(M.type, { title: `Share your ${M.noun}`, text: `I made a ${M.noun} at Go For It.` }) }, 'Share'), h('button.btn.ghost', { onclick: reset }, 'Make another')]
      : [h('button.btn', { ev: 'item_built', disabled: !ready, onclick: finish }, M.done), h('button.btn.ghost', { disabled: !all().length, onclick: reset }, 'Clear')]));
  }
  draw();
  return h('div', h('section.mix', h('div.stack', pic, readout, actions), opts), grid(shop.id, 'Ready to go'));
}
