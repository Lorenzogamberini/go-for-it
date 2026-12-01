// The tree in the atrium: one bauble per purchase. Other purchases of the day are simulated and grow with the clock; yours are real and named.
import { h, toast, $ } from '../ui/dom.js';
import { state, save, subscribe } from '../state.js';
import { track } from '../tracking.js';
import { TREE } from '../data.js';
import { warsawNow, theme } from '../context.js';
import { earn } from '../loyalty.js';

const curve = x => x < 8 ? 0.02 * x : x > 22 ? 1 : 0.16 + (x - 8) / 14 * 0.84;           // quiet night, busy afternoon
const mine = () => state.orders.filter(o => new Date(o.at).toDateString() === new Date().toDateString());
export const giftsToday = () => Math.floor(TREE.perDay * curve(warsawNow().h)) + mine().length;
export const treeLevel = n => TREE.levels.filter(l => n >= l).length;
const spot = i => { const row = Math.floor(Math.sqrt(i * 1.9)), y = 70 + (row % 9) * 33, half = 12 + (y - 60) * 0.36, k = ((i * 0.618) % 1) * 2 - 1; return [160 + k * half, y + (i % 3) * 5]; };
const COL = ['#c4202f', '#f2c14e', '#e8ebf2', '#2f7fd0', '#e0723a'];
export function treeSvg(n, own) {
  const shown = Math.min(54, Math.round(n / 4)), lv = treeLevel(n);
  return `<svg viewBox="0 0 320 420" role="img" aria-label="Christmas tree with ${n} gifts, ${own} of them yours"><path d="M146 372h28v36h-28z" fill="#6b4023"/><path d="M160 22L74 168h40L54 270h44L34 376h252l-64-106h44l-60-102h40z" fill="#14573f"/><path d="M160 22L74 168h40L54 270h44L34 376h126z" fill="#1d6b4c"/><path d="M96 150q64 34 126-4M76 250q84 40 168-4M52 350q108 44 214-4" fill="none" stroke="#f2c14e" stroke-width="3" opacity=".75"/>${Array.from({ length: 12 + lv * 8 }, (_, i) => { const [x, y] = spot(i * 2 + 3); return `<circle class="bulb" style="--i:${i}" cx="${x.toFixed(1)}" cy="${y}" r="2.6" fill="#fff3c4"/>`; }).join('')}${Array.from({ length: shown }, (_, i) => { const [x, y] = spot(i + 1); return `<circle cx="${x.toFixed(1)}" cy="${y}" r="6.4" fill="${COL[i % 5]}" stroke="rgba(0,0,0,.25)"/>`; }).join('')}${Array.from({ length: Math.min(own, 8) }, (_, i) => { const x = 104 + (i % 4) * 38, y = 300 - Math.floor(i / 4) * 80 + (i % 2) * 18; return `<g><circle cx="${x}" cy="${y}" r="15" fill="#ffb238" stroke="#fff" stroke-width="3"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="10" font-weight="800" fill="#2a1a00">You</text></g>`; }).join('')}<path class="star" d="M160 2l8 16 18 2-13 12 4 18-17-9-17 9 4-18-13-12 18-2z" fill="#ffd25f"/></svg>`;
}
export function treeSection() {
  if (!theme()) return null;
  const box = h('div.treeBox'), info = h('div.stack'); let seen = false;
  const el = h('section.treeWrap', box, info);
  const draw = () => {
    const n = giftsToday(), own = mine().length, lv = treeLevel(n), next = TREE.levels[lv];
    box.innerHTML = treeSvg(n, own); el.style.setProperty('--glow', lv);
    info.replaceChildren(h('h2', 'The tree we fill together'), h('p.price.xl', `${n} gifts bought at Go For It today`), h('p', own ? `${own} of them ${own === 1 ? 'is' : 'are'} yours: look for the golden ${own === 1 ? 'bauble' : 'baubles'}.` : 'Every purchase hangs a bauble. Yours will be golden.'),
      h('div.bar', { role: 'progressbar', 'aria-label': 'Next level', 'aria-valuemin': 0, 'aria-valuemax': next || n, 'aria-valuenow': n }, h('i', { style: { width: (next ? n / next * 100 : 100) + '%' } })),
      h('p.muted', next ? `${next - n} more for the next light: ${TREE.rewards[lv] === 'freeship' ? 'free delivery for everyone, for an hour' : `${TREE.points} points for everyone`}.` : 'Every light is on.'), h('p.muted.small', 'Demo: other visitors are simulated, your orders are real in this browser.'));
    if (!seen) { seen = true; track('community_tree_view', { gifts: n, level: lv }); }
    const key = new Date().toDateString() + ':' + lv;
    if (lv && state.treeKey !== key) {
      state.treeKey = key; const r = TREE.rewards[lv - 1];
      if (r === 'freeship') { state.treeFreeUntil = Date.now() + TREE.freeMinutes * 60000; toast('The tree lit up: free delivery for an hour', '🎄'); } else { earn(TREE.points, 'community_tree', true); toast(`The tree lit up: +${TREE.points} points`, '🎄'); }
      save(); track('community_milestone', { level: lv, gifts: n, reward: r });
    }
  };
  draw(); const t = setInterval(draw, 20000); let last = state.orders.length; const off = subscribe(() => { if (state.orders.length !== last) { last = state.orders.length; draw(); } });
  el.stop = () => { clearInterval(t); off(); };
  return el;
}
