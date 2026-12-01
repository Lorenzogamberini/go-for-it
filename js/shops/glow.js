import { h, money, toast } from '../ui/dom.js';
import { art } from '../ui/art.js';
import { quiz } from '../ui/quiz.js';
import { grid, bundle } from '../ui/products.js';
import { PRODUCTS, ROUTINE, RULES } from '../data.js';
import { addLine } from '../cart.js';
import { track } from '../tracking.js';
import { earn } from '../loyalty.js';
import { oncePerDay } from '../state.js';
import { makeupMirror } from '../ui/makeup.js';
import { nailMirror } from '../ui/nails.js';

function routine(a) {
  const find = (step, f) => PRODUCTS.find(p => p.shop === 'glow-lab' && p.step === step && f(p));
  const cleanse = find('cleanse', p => p.skin.includes(a.skin)), treat = find('treat', p => p.goal.includes(a.goal)), night = find('night', p => p.skin.includes(a.skin)), sun = find('protect', () => true);
  const day = [cleanse, a.time === 'full' && treat, sun].filter(Boolean), eve = [cleanse, treat, night];
  return { day, eve, all: [...new Set([...day, ...eve])] };
}
const steps = (title, items) => h('div.panel', h('h3', title), h('ol.routine', items.map(p => h('li', h('span.thumb', { html: art(p.art, p.colors) }), h('span.grow', h('b', p.name), h('small', p.desc)), h('span', money(p.price))))));
export default () => { const mirror = makeupMirror(), nails = nailMirror(), el = h('div', mirror, nails, h('section.panel', h('h2', 'Routine builder'), quiz(ROUTINE.questions, (ans, again) => {
  const r = routine(ans), b = bundle('glow-lab', 'routine_' + r.all.map(p => p.id).join('-'), 'My skin routine', r.all, ROUTINE.discountPct);
  track('quiz_complete', { quiz: 'skin_routine', result: ans.skin + '_' + ans.goal });
  if (oncePerDay('routine')) earn(RULES.points.quiz, 'routine_quiz');
  return [h('div.twoCol', steps('Morning', r.day), steps('Evening', r.eve)), h('div.row', h('button.btn', { ev: 'add_to_cart', onclick: () => { addLine(b, { source_feature: 'routine_builder' }); toast('Your routine is in the bag', '🛍️'); } }, `Add the routine, ${money(b.price)}`), h('button.chip', { onclick: again }, 'Start again'))];
})), grid('glow-lab', 'On the counter')); el.stop = () => { mirror.stop(); nails.stop(); }; return el; };
