import { h, toast, reduced } from '../ui/dom.js';
import { WHEEL } from '../data.js';
import { state, save, oncePerDay } from '../state.js';
import { track } from '../tracking.js';
import { earn, winCoupon } from '../loyalty.js';

export default () => {
  const n = WHEEL.length, a = 360 / n, rad = d => d * Math.PI / 180;
  const pt = (d, r) => [100 + r * Math.sin(rad(d)), 100 - r * Math.cos(rad(d))].map(x => x.toFixed(2)).join(' ');
  const disc = h('div.disc', { html: `<svg viewBox="0 0 200 200" role="img" aria-label="Prize wheel">${WHEEL.map((w, i) => `<path d="M100 100L${pt(i * a, 96)}A96 96 0 0 1 ${pt((i + 1) * a, 96)}z" fill="${w.color}" stroke="#fff" stroke-width="2"/><text x="100" y="30" transform="rotate(${(i + 0.5) * a} 100 100)" text-anchor="middle" font-size="10.5" font-weight="700" fill="#fff" stroke="rgba(0,0,0,.45)" stroke-width="2" paint-order="stroke">${w.label}</text>`).join('')}<circle cx="100" cy="100" r="15" fill="#fff"/></svg>` });
  const out = h('p.price.xl', { role: 'status' });
  const used = () => state.daily.wheel === new Date().toDateString(), spent = () => used() && !state.extraSpins;
  const btn = h('button.btn.big', { ev: 'spin_wheel', onclick: () => {
    if (!oncePerDay('wheel')) { if (!state.extraSpins) return; state.extraSpins--; save(); }
    let r = Math.random() * WHEEL.reduce((s, w) => s + w.weight, 0), i = 0;
    while ((r -= WHEEL[i].weight) > 0 && i < n - 1) i++;
    const w = WHEEL[i]; btn.disabled = true;
    disc.style.transform = `rotate(${360 * 5 - (i + 0.5) * a}deg)`;
    track('spin_wheel', { prize: w.label });
    setTimeout(() => { out.textContent = `You won ${w.label}`; if (w.coupon) winCoupon(w.coupon, 'lucky_wheel'); else earn(w.points, 'lucky_wheel'); draw(); }, reduced() ? 100 : 3800);
  } });
  const draw = () => { btn.disabled = spent(); btn.textContent = spent() ? 'Come back tomorrow' : used() ? `Spin again, a gift from Santa` : 'Spin the wheel'; };
  draw();
  return h('div', h('section.wheelBox', h('div.wheelWrap', h('i.pin'), disc), out, btn));
};
