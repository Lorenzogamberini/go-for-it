import { h } from '../ui/dom.js';
import { quiz } from '../ui/quiz.js';
import { grid, card } from '../ui/products.js';
import { ATHLETE, RULES } from '../data.js';
import { product } from '../cart.js';
import { track } from '../tracking.js';
import { earn } from '../loyalty.js';
import { oncePerDay } from '../state.js';

export default () => h('div', h('section.panel', h('h2', 'What athlete are you?'), quiz(ATHLETE.questions, (ans, again) => {
  const score = {}; Object.values(ans).forEach(v => { score[v] = (score[v] || 0) + 1; });
  const key = Object.entries(score).sort((a, b) => b[1] - a[1])[0][0], r = ATHLETE.results[key];
  track('quiz_complete', { quiz: 'athlete', result: key });
  if (oncePerDay('athlete')) earn(RULES.points.quiz, 'athlete_quiz');
  return [h('h3.result', r.name), h('div.grid', r.products.map(id => card(product(id), 'athlete_quiz', { params: { recommendation_source: 'athlete_quiz' } }))), h('div', h('button.chip', { onclick: again }, 'Try again'))];
})), grid('move-store', 'All sports'));
