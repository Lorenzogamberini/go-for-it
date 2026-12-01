// Small step-by-step quiz used by onboarding, Move Store and Glow Lab
import { h } from './dom.js';
export function quiz(questions, onDone, { ev = 'quiz_complete' } = {}) {
  const root = h('div.quiz'), ans = {};
  const ask = i => {
    const q = questions[i];
    if (!q) return root.replaceChildren(...[onDone(ans, () => ask(0), root)].flat().filter(Boolean));
    root.replaceChildren(h('div.quizBar', { role: 'img', 'aria-label': `Question ${i + 1} of ${questions.length}` }, questions.map((_, k) => h('i' + (k <= i ? '.on' : '')))), h('h3', q.ask),
      h('div.row', q.options.map(([v, label]) => h('button.chip', { ev, onclick: () => { ans[q.key] = v; ask(i + 1); root.querySelector('button')?.focus({ preventScroll: true }); } }, label))));
  };
  ask(0);
  return root;
}
