// New Year: countdown from 28 December, fireworks at midnight and in the first week of January. ?nye=now shows it at once.
import { theme, warsawNow, warsawTime } from '../context.js';
import { fireworks } from './effects.js';
import { track, context } from '../tracking.js';
import { toast } from '../ui/dom.js';
import { sfx } from '../audio.js';

const forced = new URLSearchParams(location.search).get('nye') === 'now', t0 = Date.now();
const target = () => { if (forced) return t0 + 15000; const n = warsawNow(); return n.month === 11 ? warsawTime(n.year + 1, 0, 1) : warsawTime(n.year, 0, 1); };
export function newYearText() {
  if (theme()?.phase !== 'newyear') return null;
  const ms = target() - Date.now(), s = Math.floor(ms / 1000);
  if (ms <= 0) return 'Happy New Year! Party looks are at Glow Lab and Thread';
  return `New Year in ${s >= 86400 ? Math.floor(s / 86400) + ' d ' : ''}${s >= 3600 ? Math.floor(s % 86400 / 3600) + ' h ' : ''}${Math.floor(s % 3600 / 60)} min ${s % 60} s`;
}
let shown = false, rung = false;
function celebrate() { fireworks(9); [0, 0.25, 0.5, 0.9].forEach((d, i) => sfx([[d, [523, 659, 784, 1047][i], 0.5, 'triangle', 0.16]])); toast('Happy New Year!', '🎆'); }
export function startNewYear() {
  if (theme()?.phase !== 'newyear') return;
  track('view_promotion', { promotion_name: 'new_year', creative_slot: 'header' });
  setInterval(() => {
    const ms = target() - Date.now();
    if (ms <= 0 && ms > -4000 && !rung) { rung = true; shown = true; celebrate(); }
    else if (ms <= 0 && !shown && context.floor === 'atrium' && !document.querySelector('.modal,.drawer')) { shown = true; celebrate(); }
  }, 1000);
}
