// Persistent user state. Every localStorage access is wrapped in try/catch.
const KEY = 'gfi_state_v1';
export const store = {
  get(k, fallback = null) { try { const v = localStorage.getItem(k); return v == null ? fallback : JSON.parse(v); } catch { return fallback; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage blocked: stay in memory */ } },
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
  };
}
export const state = Object.assign(fresh(), store.get(KEY, {}));

const listeners = new Set();
export const subscribe = fn => { listeners.add(fn); return () => listeners.delete(fn); };
export function save() { store.set(KEY, state); listeners.forEach(fn => fn(state)); }
// New anonymous visitor on the same device: KPI counters survive, user data does not.
export function newVisitor() { store.set(KEY, { ...fresh(), pm: state.pm }); store.set('gfi_session', null); }
// True the first time it is called for a key on a given day (used to cap repeat rewards).
export function oncePerDay(key) {
  const today = new Date().toDateString();
  if (state.daily[key] === today) return false;
  state.daily[key] = today; save(); return true;
}
save();
