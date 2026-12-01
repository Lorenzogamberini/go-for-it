// "Order within X days to get it before Christmas", then gift cards and pick up until the 24th
import { h, closeLayer } from './dom.js';
import { theme, warsawNow, warsawTime, forcedSeason } from '../context.js';
import { DEADLINE } from '../data.js';
import { track } from '../tracking.js';
import { openGiftCards } from './giftcards.js';

const seen = new Set(), NAME = 'christmas_delivery_deadline';
function phase() {
  if (theme()?.phase !== 'christmas') return null;
  const n = warsawNow(), y = n.year;
  if (n.month !== 11 && !forcedSeason()) return null;
  const end = warsawTime(y, 11, DEADLINE.day, DEADLINE.hour, DEADLINE.minute), last = warsawTime(y, 11, DEADLINE.pickupDay, 18, 0), now = Date.now();
  if (now < end) return { kind: 'order', ms: end - now };
  return now < last || (forcedSeason() && n.month !== 11) ? { kind: 'late' } : null;
}
export function deadlineText() {
  const p = phase(); if (!p) return null;
  if (p.kind === 'late') return `Too late for delivery? Get a gift card, or pick up in store until ${DEADLINE.pickupDay} Dec`;
  const d = Math.floor(p.ms / 86400000), hh = Math.floor(p.ms % 86400000 / 3600000), m = Math.floor(p.ms % 3600000 / 60000);
  return d ? `Order within ${d} ${d === 1 ? 'day' : 'days'} ${hh} ${hh === 1 ? 'hour' : 'hours'} to get it before Christmas` : `Order within ${hh} h ${m} min to get it before Christmas`;
}
export function deadlineClick() { track('select_promotion', { promotion_name: theme()?.phase === 'newyear' ? 'new_year' : NAME, creative_slot: 'header' }); if (theme()?.phase === 'newyear') { location.hash = '#/level-1/glow-lab'; return; } if (phase()?.kind === 'late') openGiftCards(); else import('../xmas/giftfinder.js').then(m => m.openGiftFinder()); }
export function deadlineBanner(slot) {
  const t = deadlineText(); if (!t) return null;
  if (!seen.has(slot)) { seen.add(slot); track('view_promotion', { promotion_name: NAME, creative_slot: slot }); }
  return h('p.deadline', '🎄 ', t, phase()?.kind === 'late' ? [' ', h('button.linkbtn', { ev: 'select_promotion', onclick: () => { closeLayer(); deadlineClick(); } }, 'See gift cards')] : null);
}
