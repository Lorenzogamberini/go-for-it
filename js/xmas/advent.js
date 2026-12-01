// Advent calendar: only today's door opens
import { h, openLayerEl, closeLayer, toast, money } from '../ui/dom.js';
import { art } from '../ui/art.js';
import { state, save } from '../state.js';
import { track } from '../tracking.js';
import { ADVENT, SHOPS } from '../data.js';
import { adventDay, warsawNow } from '../context.js';
import { earn } from '../loyalty.js';
import { product, addProduct, grantCoupon } from '../cart.js';

const book = () => { const y = warsawNow().year; if (state.advent?.year !== y) { state.advent = { year: y, opened: [], missed: [], bonus: [] }; save(); } return state.advent; };
export const adventState = () => adventDay() ? (book().opened.includes(adventDay()) ? 'done' : 'open') : null;
export function streak(d = adventDay()) { const o = book().opened; let n = 0; for (let k = d; o.includes(k); k--) n++; return n; }
const shopOf = id => SHOPS.find(s => s.id === id), go = s => { closeLayer(); location.hash = `#/${s.floor}/${s.id}`; };

function give(d) {
  const r = ADVENT.doors[d - 1];
  if (r.type === 'points') { earn(r.points, 'advent', true); return [`+${r.points} points`, 'Already on your club card.']; }
  if (r.type === 'coupon') { const s = shopOf(r.shop), code = `ADVENT${d}`; grantCoupon(code, { pct: r.pct, shops: [r.shop], label: `${r.pct}% off at ${s.name}`, origin: 'advent', until: Date.now() + 7 * 86400000 }); return [`${r.pct}% off at ${s.name}`, `Code ${code}, valid for seven days.`, h('button.btn', { onclick: () => go(s) }, `Go to ${s.name}`)]; }
  if (r.type === 'flash') { const s = shopOf(r.shop), code = `FLASH${d}`; grantCoupon(code, { pct: r.pct, shops: [r.shop], label: `${r.pct}% off at ${s.name} for one hour`, origin: 'advent', until: Date.now() + 3600000 }); return [`Flash: ${r.pct}% off at ${s.name}`, `One hour only. Code ${code} applies by itself.`, h('button.btn', { onclick: () => go(s) }, `Run to ${s.name}`)]; }
  if (r.type === 'game') { if (r.game === 'claw') { state.freeClaw++; save(); const s = shopOf('arcade'); return ['A free claw machine try', 'It is waiting at Pixel Arcade.', h('button.btn', { onclick: () => go(s) }, 'Play now')]; } const s = shopOf('cone'); earn(10, 'advent', true); return ['Ice cream challenge', 'Ten points to warm up. Five perfect scoops in a row win a coupon.', h('button.btn', { onclick: () => go(s) }, 'Play now')]; }
  const p = product(r.product); return [`A first look: ${p.name}`, p.desc, h('div.thumb.big', { html: art(p.art, p.colors, p.name) }), h('button.btn', { ev: 'add_to_cart', onclick: () => { addProduct(p, p.sizes?.[0], { source_feature: 'advent' }); toast(`${p.name} is in your bag`, '🛍️'); } }, `Add it, ${money(p.price)}`)];
}
export function openAdvent() {
  const today = adventDay(); if (!today) return;
  const b = book(), out = h('div.adventOut.stack', { role: 'status' });
  const missed = Array.from({ length: today - 1 }, (_, i) => i + 1).filter(d => !b.opened.includes(d) && !b.missed.includes(d));
  if (missed.length) { b.missed.push(...missed); save(); track('advent_missed', { days: missed.length, last_day: missed.at(-1) }); }
  const grid = h('div.advent');
  const draw = () => {
    const s = streak() || streak(today - 1);
    grid.replaceChildren(...ADVENT.doors.map((r, i) => { const d = i + 1, open = b.opened.includes(d), state2 = open ? 'open' : d === today ? 'today' : d < today ? 'missed' : 'future';
      return h('button.door.' + state2, { ev: 'advent_open', disabled: state2 !== 'today', 'aria-label': `Day ${d}, ${{ open: 'opened', today: 'open it today', missed: 'missed', future: 'not yet' }[state2]}`, onclick: () => openDoor(d) }, h('b', String(d)), h('span', { 'aria-hidden': 'true' }, open ? r.icon : state2 === 'missed' ? 'Missed' : '❄')); }));
    head.textContent = s > 0 ? `${s} ${s === 1 ? 'day' : 'days'} in a row. Bonus at 7 and 14.` : 'One door a day. Open seven in a row for a bonus.';
  };
  function openDoor(d) {
    if (b.opened.includes(d)) return;
    b.opened.push(d); save();
    const [title, text, ...extra] = give(d), n = streak(d);
    track('advent_open', { day: d, reward_type: ADVENT.doors[d - 1].type });
    track('advent_streak', { days: n });
    const bonus = ADVENT.streaks[n];
    if (bonus && !b.bonus.includes(n)) { b.bonus.push(n); save(); earn(bonus, 'advent_streak', true); toast(`${n} days in a row: +${bonus} points`, '🔥'); }
    out.replaceChildren(h('p.price.xl', `${ADVENT.doors[d - 1].icon} ${title}`), h('p', text), ...extra);
    draw(); out.scrollIntoView({ block: 'nearest' }); out.querySelector('button')?.focus({ preventScroll: true });
  }
  const head = h('p.muted'); draw();
  openLayerEl(h('div.stack', h('h2', 'Advent calendar'), head, grid, out), { kind: 'modal.wide', label: 'Advent calendar' });
}
