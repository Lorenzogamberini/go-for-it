// Persistent user state. Every localStorage access is wrapped in try/catch.
import { SANTA } from './data.js';
const KEY = 'gfi_state_v1';
let frozen = false;                                   // after a reset nothing may be written until the page reloads
export const store = {
  freeze() { frozen = true; },
  get(k, fallback = null) { try { const v = localStorage.getItem(k); return v == null ? fallback : JSON.parse(v); } catch { return fallback; } },
  set(k, v) { if (frozen) return; try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage blocked: stay in memory */ } },
  wipe() { try { Object.keys(localStorage).filter(k => k.startsWith('gfi_')).forEach(k => localStorage.removeItem(k)); } catch { /* ignore */ } },
};
export const uid = (n = 8) => Array.from({ length: n }, () => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[Math.floor(Math.random() * 32)]).join('');
export const quarter = (d = new Date()) => `${d.getFullYear()}-Q${Math.floor(d.getMonth() / 3) + 1}`;

function fresh() {
  return {
    clientId: 'c_' + uid(10), refCode: 'GFI-' + uid(5), variant: Math.random() < 0.5 ? 'A' : 'B',
    visits: 0, attribution: { source: '(direct)', medium: '(none)', campaign: '(not set)' },
    cart: [], coupon: null, useCredit: true, coupons: [], credit: 0,
    points: 0, pendingPoints: 0, spend: {}, orders: [], bookings: [], waitlist: [],
    invites: 0, joins: 0, invitedBy: null, inviteClaimed: false, inviteFirstOrder: false,
    checkoutOpen: false, bestBurger: 0, daily: {}, pm: false,
    muted: false, vibe: null, onboarded: false, wishlist: [], drops: {}, passport: { season: '', stamps: [], done: false },
    listings: [], playlist: [], rsvps: [], raffles: [], challenge: null, shipPref: null, gameBest: 0, compare: [], parkedAt: null,
    dyn: {}, noAuto: [], santaGroup: Math.random() < SANTA.holdout ? 'holdout' : 'exposed', santa: null, extraSpins: 0, autoGuardrail: true, snow: true, fx: true,
    advent: null, freeClaw: 0, letter: null, letterTaken: {}, treeKey: '', snowBest: 0,
    coneWeek: null,
    looks: { w: {}, m: {} }, mannequin: 'w', body: null, sweater: null,
    wrap: { mode: null, keys: [], style: 'snow', note: '' }, giftBalance: 0, giftCards: [], redeemed: [], treeFreeUntil: 0, recovering: false, left: null,
    group: [], memoryBest: 0, coneBest: 0, outfit: {}, shoe: {}, consent: null,
  };
}
// Keep only stored values with the expected shape, so damaged storage can never break the site
function load() {
  const base = fresh(), saved = store.get(KEY, {}) || {};
  for (const k of Object.keys(base)) {
    const v = saved[k], d = base[k];
    if (v === undefined) continue;
    if (d !== null && (v === null || typeof v !== typeof d || Array.isArray(v) !== Array.isArray(d))) continue;
    base[k] = v;
  }
  return base;
}
export const state = load();

const listeners = new Set();
export const subscribe = fn => { listeners.add(fn); return () => listeners.delete(fn); };
export function save() { store.set(KEY, state); listeners.forEach(fn => fn(state)); }
// New anonymous visitor on the same device: KPI counters survive, user data does not.
export function newVisitor() { store.set(KEY, { ...fresh(), pm: state.pm, muted: state.muted }); store.set('gfi_session', null); }
// True the first time it is called for a key on a given day (used to cap repeat rewards).
export function oncePerDay(key) {
  const today = new Date().toDateString();
  if (state.daily[key] === today) return false;
  state.daily[key] = today; save(); return true;
}
save();
