import { h } from '../ui/dom.js';
import { booking } from '../ui/booking.js';
import { grid } from '../ui/products.js';
import { STEPS, RULES } from '../data.js';
import { state, save, oncePerDay } from '../state.js';
import { track } from '../tracking.js';
import { earn } from '../loyalty.js';

const look = { sv1: ['dumbbell', ['#31343c', '#9aa0ad']], sv2: ['mat', ['#4b6cb7', '#2f4780']], sv3: ['bottle', ['#e4572e', '#8f2f16']] };
function steps() {
  const fill = h('i'), label = h('p.price.xl'), btn = h('button.btn', { ev: 'challenge_join', onclick: () => { state.challenge = { start: Date.now(), done: false }; save(); track('challenge_join', { challenge: 'steps_10000' }); draw(); } });
  const draw = () => {
    const c = state.challenge, n = c ? Math.min(STEPS.goal, Math.round((Date.now() - c.start) / 1000 / STEPS.seconds * STEPS.goal)) : 0;
    label.textContent = `${n.toLocaleString('en-GB')} / ${STEPS.goal.toLocaleString('en-GB')} steps`; fill.style.width = n / STEPS.goal * 100 + '%';
    btn.disabled = !!c && !c.done; btn.textContent = !c ? 'Join the challenge' : c.done ? 'Walk again' : 'Walking…';
    if (c && !c.done && n >= STEPS.goal) { c.done = true; save(); track('challenge_complete', { challenge: 'steps_10000' }); if (oncePerDay('steps')) earn(RULES.points.challenge, 'steps_challenge'); draw(); }
  };
  draw(); const t = setInterval(draw, 400);
  const el = h('section.panel.stack', h('h2', '10,000 steps'), h('p', `Finish for ${RULES.points.challenge} points. The walk is simulated and takes ${STEPS.seconds} seconds.`), label, h('div.bar', fill), h('div', btn));
  el.stop = () => clearInterval(t);
  return el;
}
export default () => { const c = steps(), el = h('div', booking('forge-gym', s => ({ art: look[s.id]?.[0] || 'dumbbell', colors: look[s.id]?.[1] || [] })), c, grid('forge-gym', 'Gear')); el.stop = c.stop; return el; };
