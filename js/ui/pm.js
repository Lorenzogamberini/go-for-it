// PM Tracking Mode: badges (CSS driven), event log and live KPIs
import { h, $, toast } from './dom.js';
import { state, save, store, newVisitor } from '../state.js';
import { STAGES, EVENTS, kpis, getLog, onTrack, clearLog, clearSimulated, endSession } from '../tracking.js';
import { RULES, SIM, ARRIVALS } from '../data.js';
import { simulate } from '../simulator.js';
import { trackingPlanCsv } from '../tracking-plan.js';
import { configured } from '../analytics.js';
import { theme } from '../context.js';
import { MARGIN } from '../data.js';
import { triggerSanta } from '../xmas/santa.js';
import { emailPreview } from '../xmas/recovery.js';
import { campaign } from './campaign.js';

let panel, filter = 'All', mini = false, tab = 'kpi', scope = 'all', running = false, off;
const pct = v => v == null ? '–' : Math.round(v * 100) + '%';
export function togglePM() { state.pm = !state.pm; save(); applyPM(); }
export function applyPM() {
  document.body.classList.toggle('pm', state.pm);
  if (state.pm && !panel) { panel = build(); document.body.append(panel); }
  else if (!state.pm && panel) { off?.(); panel.remove(); panel = null; document.body.style.removeProperty('--pm-h'); }
  size();
}
function size() { if (panel) document.body.style.setProperty('--pm-h', mini ? '46px' : innerWidth < 760 ? '42vh' : innerWidth < 1500 ? '350px' : '320px'); }
addEventListener('resize', size);

function build() {
  const kp = h('div.kpis', { tabindex: '0', role: 'region', 'aria-label': 'KPIs' }), list = h('ul.log', { tabindex: '0', 'aria-label': 'Event log' });
  const filters = h('div.filters', { role: 'group', 'aria-label': 'Filter by stage' }, ['All', ...STAGES].map(s => h('button.filter', { 'data-stage': s, 'aria-pressed': String(filter === s), onclick: () => { filter = s; filters.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.stage === s))); fill(); } }, s)));
  const row = p => {
    const { event, aarrr_stage, timestamp, ...rest } = p;
    return h('li', h('details', h('summary', h('time', new Date(timestamp).toLocaleTimeString('en-GB')), h('span.pill', { 'data-stage': aarrr_stage }, aarrr_stage), h('b', event), p.simulated && h('span.simTag', 'sim'),
      h('span.peek', (EVENTS[event]?.params || '').split(', ').filter(k => k in rest && typeof rest[k] !== 'object').map(k => `${k}: ${rest[k]}`).join('  ')),
      ), h('pre', JSON.stringify(rest, null, 2))));
  };
  const show = p => filter === 'All' || p.aarrr_stage === filter;
  const fill = () => list.replaceChildren(...getLog().filter(show).slice(-120).reverse().map(row));
  const tile = (label, val, note, cls = '') => h('div.kpi' + (cls && '.' + cls), h('span', label), h('b', String(val)), note && h('small', note));
  const drawK = () => {
    const k = kpis(scope), T = RULES.targets, ab = k.ab;
    const g = (v, t) => v == null ? '' : v >= t ? 'ok' : 'ko';
    kp.replaceChildren(
      tile('Checkout completion', pct(k.completion), `${k.completion == null ? 'target' : k.completion >= T.checkoutCompletion ? '✓ above' : '✗ below'} 45%`, g(k.completion, T.checkoutCompletion)),
      tile('K = i × c', k.k == null ? '–' : k.k.toFixed(2), `${k.k == null ? 'target' : k.k >= T.kFactor ? '✓ above' : '✗ below'} 0.3`, g(k.k, T.kFactor)),
      tile('Activation rate', pct(k.activation)), tile('AOV', k.aov == null ? '–' : '€' + k.aov.toFixed(2)),
      tile('Sessions', k.sessions, `${k.newUsers} new, ${k.returning} returning`), tile('add_to_cart', k.addToCart), tile('begin_checkout', k.beginCheckout), tile('purchase', k.purchases, '€' + k.revenue.toFixed(2)),
      tile('Invites', k.invites, `i = ${k.i.toFixed(2)} per user`), tile('Referral joins', k.conversions, `c = ${pct(k.c)}`), tile('Points issued', k.points), tile('Your variant', state.variant, `free from €${RULES.freeDelivery[state.variant]}`),
      h('div.wideTile', { tabindex: '0', role: 'group', 'aria-label': 'A/B test' }, h('b', 'A/B test, free delivery'), h('table', h('thead', h('tr', ['Variant', 'Sessions', 'Checkouts', 'Orders', 'Completion', 'AOV'].map(x => h('th', x)))), h('tbody', ['A', 'B'].map(v => { const c = ab[v]; return h('tr', h('th', `${v} (€${RULES.freeDelivery[v]})`), [c.sessions, c.begin, c.purchases, pct(c.begin ? c.purchases / c.begin : null), c.purchases ? '€' + (c.revenue / c.purchases).toFixed(2) : '–'].map(x => h('td', String(x)))); }))),
        h('small', !ab.enough ? 'Needs at least 20 checkouts per variant.' : `B against A: ${ab.lift == null ? '–' : (ab.lift >= 0 ? '+' : '') + Math.round(ab.lift * 100) + '%'} completion, z = ${ab.z.toFixed(2)}, ${ab.significant ? 'significant at 95%' : 'not significant at 95%'}.`)),
      h('div.wideTile', { tabindex: '0', role: 'group', 'aria-label': 'Channels' }, h('b', 'Channels'), h('table', h('thead', h('tr', ['Source', 'Sessions', 'Orders', 'Conversion', 'Revenue'].map(x => h('th', x)))), h('tbody', Object.entries(k.channels).filter(([, c]) => c.sessions).sort((p, q) => q[1].sessions - p[1].sessions).map(([id, c]) => h('tr', h('th', ARRIVALS.find(r => r.source === id)?.label || id), [c.sessions, c.purchases, pct(c.purchases / c.sessions), '€' + c.revenue.toFixed(0)].map(x => h('td', String(x)))))))),
      ...campaign(k),
      h('div.wideTile', h('b', 'Analytics'), h('small', `Consent: ${state.consent || 'not chosen yet'}. GA4 and Clarity: ${configured() ? 'configured' : 'no ID in config.js, simulated only'}. Theme: ${theme() ? theme().phase : 'normal'}. Santa group: ${state.santaGroup}.`)));
  };
  const exportJson = () => {
    const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify({ kpis: kpis(), events: getLog() }, null, 2)], { type: 'application/json' })), download: 'go-for-it-events.json' });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); toast('Event log exported', '⬇️');
  };
  const restart = () => { store.freeze(); history.replaceState(null, '', location.pathname); location.reload(); };
  const arm = (label, fn) => { let armed = 0; const b = h('button.filter', { onclick: () => { if (armed) return fn(); armed = 1; b.textContent = 'Sure? Click again'; setTimeout(() => { armed = 0; b.textContent = label; }, 2500); } }, label); return b; };
  const miniBtn = h('button.filter', { 'aria-label': 'Collapse or expand panel', onclick: () => { mini = !mini; el.classList.toggle('mini', mini); miniBtn.textContent = mini ? '▲' : '▼'; size(); } }, mini ? '▲' : '▼');
  const tabs = h('div.pmTabs', [['kpi', 'KPIs'], ['log', 'Events']].map(([id, l]) => h('button.filter', { 'aria-pressed': String(tab === id), onclick: e => { tab = id; el.dataset.tab = id; tabs.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); } }, l)));
  const scopes = h('div.filters', { role: 'group', 'aria-label': 'Traffic' }, [['all', 'All traffic'], ['real', 'Real'], ['simulated', 'Simulated']].map(([id, l]) => h('button.filter', { 'aria-pressed': String(scope === id), onclick: e => { scope = id; scopes.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); drawK(); } }, l)));
  const simButton = (count, label) => { const b = h('button.filter.hot', { disabled: running, onclick: async () => { if (running) return; running = true; simAll.forEach(x => { x.disabled = true; }); await simulate(count, (d, n) => { b.textContent = `Simulating ${d}/${n}`; }); running = false; simAll.forEach(x => { x.disabled = false; }); b.textContent = label; toast(`${count} simulated visitors added`, '📈'); } }, label); return b; };
  const simAll = [simButton(SIM.visitors, `Simulate ${SIM.visitors} visitors`), simButton(SIM.visitors * 10, `x${SIM.visitors * 10}`)];
  const save2 = (text, name, type) => { const a = h('a', { href: URL.createObjectURL(new Blob([text], { type })), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
  const el = h('section.pmPanel' + (mini ? '.mini' : ''), { 'aria-label': 'PM Tracking Mode', 'data-tab': tab },
    h('div.pmBar', h('b', 'PM Mode'), tabs, simAll, scopes, filters, h('span.grow'), h('button.filter', { onclick: exportJson }, 'Export JSON'), h('button.filter', { onclick: () => { save2(trackingPlanCsv(EVENTS), 'tracking-plan.csv', 'text/csv'); toast('Tracking plan exported', '⬇️'); } }, 'Tracking plan'), h('button.filter', { onclick: clearLog }, 'Clear log'), h('button.filter', { onclick: clearSimulated }, 'Clear simulated'),
      h('button.filter', { title: 'Switch this visitor to the other variant', onclick: () => { state.variant = state.variant === 'A' ? 'B' : 'A'; save(); drawK(); toast(`Variant ${state.variant}: free delivery from €${RULES.freeDelivery[state.variant]}`, '🔀'); } }, 'Switch A/B'),
      theme() && h('button.filter.hot', { title: 'Shows Santa now, outside the holdout measurement', onclick: triggerSanta }, 'Trigger Santa'), h('button.filter', { title: `Removes the deepest rewards when the margin falls under ${MARGIN.guardrail * 100}%`, 'aria-pressed': String(state.autoGuardrail), onclick: e => { state.autoGuardrail = !state.autoGuardrail; save(); e.currentTarget.setAttribute('aria-pressed', String(state.autoGuardrail)); } }, 'Auto-guardrail'), h('button.filter', { onclick: emailPreview }, 'Recovery e-mail'),
      h('button.filter', { title: 'Same visitor, new visit', onclick: () => { endSession(); restart(); } }, 'New session'), h('button.filter', { title: 'New anonymous visitor, KPIs are kept', onclick: () => { newVisitor(); restart(); } }, 'New visitor'),
      arm('Reset demo', () => { store.wipe(); restart(); }), miniBtn),
    h('div.pmBody', kp, list));
  fill(); drawK();
  off = onTrack(p => { if (!p) return fill(), drawK(); if (show(p)) { const r = row(p); r.classList.add('new'); list.prepend(r); while (list.children.length > 120) list.lastChild.remove(); } drawK(); });
  return el;
}
