// Drag an element onto a target (or one of several) with mouse or finger. A plain tap or Enter still fires its click.
import { h } from './dom.js';
export function draggable(el, { ghost, target, onDrop, onStart }) {
  let start = null, g = null, dragged = false;
  const spots = () => [target()].flat();
  const inside = (t, e) => { const r = t.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom; };
  // Follow the pointer on the whole document: a fast drag leaves the element before its first move event
  const move = e => {
    if (!start || e.pointerId !== start[2]) return;
    if (!g && Math.hypot(e.clientX - start[0], e.clientY - start[1]) > 10) { g = h('div.ghost', { html: ghost }); document.body.append(g); onStart?.(start[0], start[1]); spots().forEach(t => t.classList.add('wait')); }
    if (g) { e.preventDefault(); g.style.transform = `translate(${e.clientX - 60}px,${e.clientY - 60}px)`; spots().forEach(t => t.classList.toggle('over', inside(t, e))); }
  };
  const end = e => {
    if (!start || e.pointerId !== start[2]) return;
    if (g) { dragged = true; setTimeout(() => { dragged = false; }, 60); const hit = e.type === 'pointerup' && spots().some(t => inside(t, e)); spots().forEach(t => t.classList.remove('over', 'wait')); if (hit) onDrop(e); }
    g?.remove(); g = start = null;
    ['pointermove', 'pointerup', 'pointercancel'].forEach(n => document.removeEventListener(n, n === 'pointermove' ? move : end));
  };
  el.addEventListener('pointerdown', e => {
    if (el.disabled || (e.pointerType === 'mouse' && e.button)) return;
    start = [e.clientX, e.clientY, e.pointerId]; dragged = false;
    document.addEventListener('pointermove', move, { passive: false }); document.addEventListener('pointerup', end); document.addEventListener('pointercancel', end);
  });
  el.addEventListener('dragstart', e => e.preventDefault());
  el.addEventListener('click', e => { if (dragged) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  return el;
}
