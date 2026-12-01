// Entrance screen: arrival selector (traffic source) + "Enter the mall"
import { h } from '../ui/dom.js';
import { mountRoof, warsawNow, dayPhase } from '../ui/roof.js';
import { weather } from '../context.js';
import { ARRIVALS } from '../data.js';
import { state, save } from '../state.js';
import { track, startSession } from '../tracking.js';
import { earn } from '../loyalty.js';
import { RULES } from '../data.js';

const q = new URLSearchParams(location.search);
const utm = q.get('utm_source') && { source: q.get('utm_source'), medium: q.get('utm_medium') || '(not set)', campaign: q.get('utm_campaign') || '(not set)' };

export function entrance(onEnter) {
  const ref = q.get('ref');
  let pick = ref ? 'friend' : utm ? ARRIVALS.find(a => a.source === utm.source)?.id || 'utm' : null;
  const canvas = h('canvas', { 'aria-hidden': 'true' });
  const greet = { dawn: 'Good morning', day: 'Good afternoon', dusk: 'Good evening', night: 'Good evening' }[dayPhase()];
  const enter = h('button.btn.big.enter', { ev: 'mall_enter', onclick: go }, 'Enter the mall');
  const clock = h('p.clock'), tell = () => { const w = weather(); clock.textContent = `${greet}. It is ${warsawNow().label} in Warsaw${w.temp != null ? `, ${w.temp}° and ${w.label}` : ''}.`; };
  tell(); document.addEventListener('weather', tell);
  const hint = h('p.hint', { role: 'status' });
  const opts = h('div.arrivals', { role: 'radiogroup', 'aria-label': 'How did you arrive?' }, ARRIVALS.map(a =>
    h('button.arrival', { role: 'radio', 'data-id': a.id, ev: 'session_start', onclick: () => { pick = a.id; sync(); } }, h('span.ico', { 'aria-hidden': 'true' }, a.icon), h('b', a.label), h('small', a.note))));
  function sync() {
    const all = [...opts.querySelectorAll('button')], at = Math.max(0, all.findIndex(b => b.dataset.id === pick));
    all.forEach((b, i) => { b.setAttribute('aria-checked', String(b.dataset.id === pick)); b.tabIndex = i === at ? 0 : -1; });
    enter.disabled = !pick;
    hint.textContent = pick ? (pick === 'utm' ? `Arriving from ${utm.source}` : '') : 'Choose how you arrived to open the doors.';
  }
  opts.addEventListener('keydown', ev => {                // radio group: arrow keys move the choice
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key]; if (!d) return;
    ev.preventDefault();
    const all = [...opts.querySelectorAll('button')], b = all[(all.indexOf(document.activeElement) + d + all.length) % all.length];
    b.focus(); b.click();
  });
  function go() {
    const a = ARRIVALS.find(x => x.id === pick);
    state.attribution = utm && (pick === 'utm' || a?.source === utm.source || pick === 'friend') ? utm : { source: a.source, medium: a.medium, campaign: a.campaign };
    const own = ref === state.refCode;
    if (ref && !own && !state.invitedBy) state.invitedBy = ref;
    state.visits++; save();
    startSession();
    if (state.visits === 1) track('first_visit', { arrival: pick });
    track('session_start', { arrival: pick, visit_number: state.visits });
    if (ref && !own) track('referral_click', { ref_code: ref });
    track('mall_enter', { arrival: pick });
    if (state.visits > 1) { track('loyalty_checkin', { points: RULES.points.checkin, visit_number: state.visits }); earn(RULES.points.checkin, 'checkin', true); }
    stop(); document.removeEventListener('weather', tell); root.classList.add('leaving');
    setTimeout(() => root.remove(), 650);
    onEnter(state.visits > 1);
  }
  const root = h('div.entrance', canvas, h('main.gate',
    clock,
    h('h1', 'Go For It'), h('p.lead', 'The mall under the glass roof'),
    h('h2', 'How did you arrive?'), opts, enter, hint,
    h('p.fine', 'Student prototype, University of Warsaw. Inspired by the architecture of Złote Tarasy, not affiliated with it.')));
  sync();
  const stop = mountRoof(canvas, { depth: 0.62 });
  return root;
}
