// The seasonal look: bar under the header, snow, lights, logo hat, small surprises. Everything goes away outside the dates of the theme.
import { h, $, reduced } from '../ui/dom.js';
import { state, save } from '../state.js';
import { track, sessionData, setSession, context } from '../tracking.js';
import { theme, adventDay } from '../context.js';
import { snow, sparkles } from './effects.js';
import { giftBadge, startGiftClock } from '../ui/gift.js';
import { deadlineText, deadlineClick } from '../ui/deadline.js';
import { openAdvent, adventState } from './advent.js';
import { openGifts } from './gifts.js';
import { newYearText, startNewYear } from './newyear.js';
import { sfx } from '../audio.js';

const HAT = '<svg viewBox="0 0 40 30" aria-hidden="true"><path d="M5 24Q10 2 27 5q9 2 9 12-6-6-11-3 4 4 4 10z" fill="#c4202f"/><rect x="2" y="21" width="30" height="7" rx="3.5" fill="#fff"/><circle cx="36" cy="18" r="4" fill="#fff"/></svg>';
export function startFestive() {
  startGiftClock();
  const t = theme();
  const bar = h('div.festive', { role: 'region', 'aria-label': t ? t.label : 'Your gift' });
  if (!t) { const b = giftBadge(); bar.append(b); if (!$('.festive')) $('header.top')?.after(bar); const show = () => { bar.hidden = b.hidden; }; show(); setInterval(show, 1500); return; }
  if ($('.festive')) return;
  if (!sessionData().themeSeen) { setSession({ themeSeen: true }); track('season_theme_view', { season: t.phase, phase: t.phase }); }
  $('.logo')?.append(h('span.hat', { html: HAT }));
  const snowBtn = h('button.fchip.ico', { ev: 'snow_toggle', title: 'Snow and sparkles', 'aria-label': 'Snow and sparkles', 'aria-pressed': String(state.snow), onclick: () => { state.snow = !state.snow; save(); track('snow_toggle', { state: state.snow ? 'on' : 'off' }); snowBtn.setAttribute('aria-pressed', String(state.snow)); snow(); } }, '❄');
  const dead = h('button.fchip.grow', { ev: 'select_promotion', onclick: () => deadlineClick() });
  const adv = adventDay() ? h('button.fchip', { ev: 'advent_open', onclick: openAdvent }) : null;
  const tell = () => { const n = newYearText(), d = n || deadlineText(); dead.hidden = !d; dead.textContent = d || ''; if (adv) adv.replaceChildren('📅 Advent', adventState() === 'open' ? h('i.dotNew', { 'aria-label': 'today is waiting' }) : ''); };
  bar.append(dead, giftBadge(), adv || '', h('button.fchip', { onclick: openGifts }, '🎀 Gifts'), snowBtn);
  tell(); setInterval(tell, 1000);
  $('header.top').after(bar);
  snow(); sparkles(); startNewYear();
  document.addEventListener('cart:bump', () => {
    sfx([[0, 1568, 0.25, 'sine', 0.12], [0.09, 2093, 0.35, 'sine', 0.1]]);
    const b = [...document.querySelectorAll('.bag')].find(x => x.offsetParent); if (!b || reduced()) return;
    const r = b.getBoundingClientRect(), p = h('span.giftpop', { 'aria-hidden': 'true', style: { left: r.left + r.width / 2 + 'px', top: r.top + r.height / 2 + 'px' } }, h('b', '🎁'), h('i', '✨'), h('i', '✨'), h('i', '✨')); document.body.append(p); setTimeout(() => p.remove(), 1000);
  });
}
