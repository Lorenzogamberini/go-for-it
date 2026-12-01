// Santa: one surprise per session, with an A/B test on rewards, a holdout group, a margin guardrail and an expiry test
import { h, openLayerEl, closeLayer, toast, reduced, money } from '../ui/dom.js';
import { state, save } from '../state.js';
import { track, context, sessionData, setSession, marginRate } from '../tracking.js';
import { festive, warsawNow, warsawTime } from '../context.js';
import { SANTA, MARGIN } from '../data.js';
import { grantCoupon, dropCoupon } from '../cart.js';
import { requestPopup, inCheckout } from '../ui/popups.js';
import { conditions, clockText } from '../ui/gift.js';
import { takeScreen, freeScreen } from './effects.js';
import { sfx } from '../audio.js';

const pick = a => a[Math.floor(Math.random() * a.length)];
const DEER = '<g fill="none" stroke="#6b4023" stroke-width="5" stroke-linecap="round"><path d="M18 60q-8 10-6 20M30 62q2 10-4 18M52 60q10 8 8 20M44 62q0 10 6 18"/></g><path d="M10 56q4-16 26-14l20-2q10-22 18-22l8 6-6 8q-6 22-18 26-30 10-48-2z" fill="#8a5a34"/><path d="M74 18q-6-10-2-16M74 10l8-6M70 16q-12-6-12-14M62 8l-8-2" stroke="#6b4023" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="86" cy="24" r="4"/><path d="M56 40q4 12-2 18" stroke="#c4202f" stroke-width="5" fill="none"/>';
const SANTA_MAN = '<path d="M14 92q-4-46 30-46t30 46z" fill="#c4202f"/><path d="M38 48h12v44H38z" fill="#fff"/><rect x="12" y="78" width="64" height="9" fill="#2a1a12"/><rect x="38" y="76" width="13" height="13" rx="2" fill="#f2c14e"/><circle cx="44" cy="34" r="17" fill="#f0c3a0"/><path d="M26 36q2 30 18 30t18-30q-8 8-18 8t-18-8z" fill="#fff"/><path d="M32 41q6-5 12 0 6-5 12 0-6 6-12 3-6 3-12-3z" fill="#f4f4f4"/><circle cx="38" cy="31" r="2.2"/><circle cx="50" cy="31" r="2.2"/><circle cx="44" cy="36" r="3.4" fill="#d98a72"/><path d="M26 24q4-24 26-20 14 4 16 18-8-6-14-3l8 5z" fill="#c4202f"/><rect x="23" y="20" width="42" height="8" rx="4" fill="#fff"/><circle cx="69" cy="23" r="6" fill="#fff"/><path d="M68 56q16-6 20-22" stroke="#c4202f" stroke-width="11" stroke-linecap="round" fill="none"/><circle cx="89" cy="31" r="7" fill="#1d6b48"/>';
const SLEIGH = `<svg viewBox="0 0 420 130" aria-hidden="true"><g transform="translate(318 30)"><g class="trot">${DEER}</g></g><g transform="translate(222 34)"><g class="trot b">${DEER}</g></g><path d="M168 92q30-20 74-14M168 92q70-30 160-26" stroke="#f2c14e" stroke-width="2.5" fill="none"/><g transform="translate(74 4)">${SANTA_MAN}</g><path d="M30 70q-18 2-18 20 4 20 34 20h96q28 0 34-34-16 8-30-2H60q-14 0-30-4z" fill="#a3182b"/><path d="M30 70q60 14 118 2" stroke="#f2c14e" stroke-width="5" fill="none"/><path d="M16 124h150q20 0 22-18M50 110v14M130 110v14" stroke="#d9b24a" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="52" cy="56" r="20" fill="#7a4a24"/><path d="M42 40q10-10 20 0" stroke="#f2c14e" stroke-width="4" fill="none"/></svg>`;
const BOX = '<svg viewBox="0 0 200 170" aria-hidden="true"><g class="rays" stroke="#f2c14e" stroke-width="5" stroke-linecap="round"><path d="M100 60V10M70 66L44 24M130 66l26-42M48 84L12 66M152 84l36-18"/></g><rect x="40" y="86" width="120" height="78" rx="8" fill="#1d6b48"/><rect x="90" y="86" width="20" height="78" fill="#f2c14e"/><g class="lid"><rect x="32" y="66" width="136" height="28" rx="7" fill="#248057"/><rect x="90" y="66" width="20" height="28" fill="#f2c14e"/><path d="M100 66q-34-4-34-24 18-14 34 24 16-38 34-24 0 20-34 24z" fill="#c4202f"/></g></svg>';

function drawReward() {
  let list = SANTA.variants.filter(v => !v.spin || state.daily.wheel !== new Date().toDateString());
  const m = marginRate();
  if (m != null && m < MARGIN.guardrail && state.autoGuardrail) {
    list = list.filter(v => !SANTA.guardrailDrops.includes(v.id));
    if (!sessionData().guard) { setSession({ guard: true }); track('guardrail_triggered', { margin_pct: +(m * 100).toFixed(1), removed: SANTA.guardrailDrops.join(',') }); }
  }
  let r = Math.random() * list.reduce((s, v) => s + v.weight, 0), v = list[0];
  for (const x of list) { if ((r -= x.weight) <= 0) { v = x; break; } }
  const pct = v.pct || (v.min ? pick(SANTA.pcts) : 0), expiry = pick(SANTA.expiryTest);
  const type = v.spin ? 'extra_spin' : v.ship ? 'free_shipping' : 'percent';
  return { id: v.id, type, pct, min: v.min || 0, expiry, code: v.spin ? null : v.ship ? 'SANTA-SHIP' : `SANTA-${pct}-${v.min || 0}`, label: v.spin ? 'One more spin of the Lucky Wheel' : v.ship ? 'Free delivery' : `${pct}% off${v.min ? ` from ${money(v.min)}` : ''}` };
}
export const expiryTime = e => { if (e === '30min') return Date.now() + SANTA.minutes * 60000; const n = warsawNow(); return warsawTime(n.year, n.month, n.day + 1); };

function show(delay, done) {
  const r = drawReward(); let claimed = false, closed = false;
  setSession({ santaDone: true, santaVariant: r.id, santaExpiry: r.expiry });
  track('santa_appear', { delay_seconds: delay, page: location.hash || '#/atrium', floor: context.floor, forced: !!sessionData().santaForced });
  sfx([0, 0.16, 0.32, 0.48].map((t, i) => [t, [1568, 1760, 1568, 2093][i], 0.2, 'sine', 0.12]).concat([[0.9, 196, 0.22, 'triangle', 0.3], [1.2, 185, 0.22, 'triangle', 0.3], [1.5, 165, 0.4, 'triangle', 0.3]]));
  const gift = () => {
    freeScreen('santa');
    const out = h('div.santaOut', { role: 'status' }, h('p.muted', 'He is opening it…'));
    const actions = h('div.row');
    openLayerEl(h('div.stack.santaCard', h('p.hoho', 'Ho ho ho!'), h('h2', 'A present for you'), h('div.santaScene', h('div.santaMan', { html: `<svg viewBox="0 0 100 96" aria-hidden="true">${SANTA_MAN}</svg>` }), h('div.giftBox', { html: BOX })), out, actions), { kind: 'modal.santaModal', label: 'A present from Santa', onClose: () => { if (closed) return; closed = true; if (!claimed) track('santa_dismiss', { reward_type: r.type }); done(); } });
    setTimeout(() => {
      if (closed) return;
      document.querySelector('.giftBox')?.classList.add('open'); sfx([[0, 784, 0.15, 'triangle', 0.15], [0.12, 988, 0.15, 'triangle', 0.15], [0.24, 1319, 0.4, 'triangle', 0.18]]);
      track('santa_gift_reveal', { reward_type: r.type, discount_pct: r.pct, min_spend: r.min });
      const life = r.expiry === '30min' ? `It lasts ${SANTA.minutes} minutes from the moment you claim it.` : 'It lasts until midnight, Warsaw time.';
      out.replaceChildren(h('p.price.xl', r.label), h('p', r.type === 'extra_spin' ? 'Spin once today, then spin again. Find the wheel on Level -1.' : `${conditions({ pct: r.pct, ship: r.type === 'free_shipping', min: r.min })}. ${life} It applies by itself in your bag and does not add up with other coupons.`));
      actions.replaceChildren(h('button.btn', { ev: 'santa_gift_claim', onclick: () => {
        claimed = true; track('santa_gift_claim', { reward_type: r.type, coupon_code: r.code, discount_pct: r.pct, min_spend: r.min });
        if (r.type === 'extra_spin') { state.extraSpins++; save(); toast('One more spin is waiting at the Lucky Wheel', '🎡'); }
        else { Object.keys(state.dyn).filter(c => c.startsWith('SANTA')).forEach(dropCoupon); grantCoupon(r.code, { pct: r.pct, ship: r.type === 'free_shipping', min: r.min, until: expiryTime(r.expiry), label: r.label, origin: 'santa' }); toast(`${r.label}. Your gift is in the bar at the top`, '🎁'); }
        closeLayer();
      } }, 'Claim my gift'), h('button.btn.ghost', { ev: 'santa_dismiss', onclick: () => closeLayer() }, 'No thanks'));
      actions.querySelector('button').focus({ preventScroll: true });
    }, reduced() ? 100 : 1300);
  };
  if (reduced() || !takeScreen('santa')) return gift();
  const ride = h('div.sleigh', { 'aria-hidden': 'true', html: SLEIGH }); document.body.append(ride);
  setTimeout(() => { ride.remove(); gift(); }, 4200);
}

let asked = false, started = false;
function ask(delay, urgent) { if (asked) return; asked = true; requestPopup({ id: 'santa', priority: 2, urgent, show: done => show(delay, () => { asked = false; done(); }) }); }
// PM Mode button and ?santa=now: shows him at once, marked as forced so it stays out of the lift
export function triggerSanta() { setSession({ santaForced: true }); ask(0, true); }
export function startSanta() {
  if (started || !festive()) return; started = true;
  if (new URLSearchParams(location.search).get('santa') === 'now' && !sessionData().santaDone) setTimeout(triggerSanta, 2500);
  const s = sessionData(); if (!s.santaAt) setSession({ santaAt: Math.round(SANTA.delay[0] + Math.random() * (SANTA.delay[1] - SANTA.delay[0])), santaClock: 0 });
  let quiet = 0;
  setInterval(() => {
    const d = sessionData();
    if (document.visibilityState !== 'visible' || d.santaDone || state.santaGroup === 'holdout' || context.floor === 'entrance') return;
    if (!d.santaAt) setSession({ santaAt: Math.round(SANTA.delay[0] + Math.random() * (SANTA.delay[1] - SANTA.delay[0])), santaClock: 0 });
    if (inCheckout()) quiet = Date.now() + SANTA.retry * 1000;
    d.santaClock = (d.santaClock || 0) + 1; if (d.santaClock % 10 === 0) setSession({});
    if (d.santaClock >= d.santaAt && Date.now() > quiet) ask(d.santaClock);
  }, 1000);
}
