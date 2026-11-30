// "Vibe check" at the first entrance: personalises the atrium
import { h, openLayerEl, closeLayer } from './dom.js';
import { quiz } from './quiz.js';
import { state, save } from '../state.js';
import { track } from '../tracking.js';
import { VIBE, RULES } from '../data.js';
import { earn } from '../loyalty.js';

export function vibeShops() {
  const v = state.vibe; if (!v) return null;
  return [...new Set([...VIBE.shops[v.interest], ...VIBE.shops[v.company], ...VIBE.shops[v.budget]])].slice(0, 4);
}
export function openVibe(onDone) {
  openLayerEl(h('div.stack', h('h2', 'Vibe check'), h('p.muted', 'Three taps and the atrium rearranges itself for you.'),
    quiz(VIBE.questions, ans => {
      const first = !state.onboarded;
      state.vibe = ans; state.onboarded = true; save();
      track('onboarding_complete', ans);
      if (first) earn(RULES.points.onboarding, 'onboarding');
      setTimeout(() => { closeLayer(); onDone(); }, 0);
      return null;
    }, { ev: 'onboarding_complete' }),
    h('button.linkbtn', { onclick: () => { state.onboarded = true; save(); closeLayer(); } }, 'Skip')), { label: 'Vibe check', onClose: () => { state.onboarded = true; save(); } });
}
