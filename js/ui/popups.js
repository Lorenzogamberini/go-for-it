// One pop-up at a time. Recovery > Santa > everything else, at least 20 seconds apart, never over a bag, a window or the checkout.
import { $ } from './dom.js';
import { context } from '../tracking.js';
const GAP = 20000;
let queue = [], open = null, last = 0, started = false;
export const busyLayer = () => !!document.querySelector('.modal,.drawer,.entrance');
export const inCheckout = () => /^#\/(checkout|order)/.test(location.hash) || !!document.querySelector('.drawer[aria-label="Your bag"]');
// show(done) must call done() when the pop-up has gone
export function requestPopup(p) { if (!queue.some(x => x.id === p.id) && open?.id !== p.id) queue.push({ priority: 1, ...p }); }
export const popupOpen = () => !!open;
function tick() {
  if (open || !queue.length || document.hidden || busyLayer() || inCheckout() || context.floor === 'entrance') return;
  const ready = queue.filter(p => p.urgent || (Date.now() - last > GAP && (!p.ready || p.ready()))).sort((a, b) => b.priority - a.priority)[0];
  if (!ready) return;
  queue = queue.filter(p => p !== ready); open = ready;
  document.body.classList.add('popping');               // the cookie banner steps aside and comes back
  let closed = false;
  const done = () => { if (closed) return; closed = true; open = null; last = Date.now(); document.body.classList.remove('popping'); };
  try { ready.show(done); } catch (e) { console.error(e); done(); }
}
export function startPopups() { if (started) return; started = true; setInterval(tick, 500); }
