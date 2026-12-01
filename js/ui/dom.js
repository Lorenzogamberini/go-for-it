// Tiny DOM helper. `ev` marks an element for the PM Mode badges.
import { stageOf } from '../tracking.js';
export function h(spec, props = {}, ...kids) {
  const [tag, ...cls] = spec.split('.');
  const el = document.createElement(tag || 'div');
  if (cls.length) el.className = cls.join(' ');
  if (props && (props.nodeType || typeof props !== 'object' || Array.isArray(props))) { kids.unshift(props); props = {}; }
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'ev') { el.dataset.ev = v; el.dataset.stage = stageOf(v); el.dataset.badge = `[${stageOf(v)}] ${v}`; }
    else if (k === 'html') el.innerHTML = v;           // only used with our own generated SVG
    else if (k === 'style' && typeof v === 'object') for (const [p, x] of Object.entries(v)) el.style.setProperty(p, x);
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className += ' ' + v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat(9).filter(x => x != null && x !== false));
  return el;
}
export const $ = (s, root = document) => root.querySelector(s);
export const money = n => '€' + (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, '');
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- toast ----------
export function toast(msg, icon = '') {
  const t = h('div.toast', { role: 'status' }, icon && h('span', icon), h('span', msg));
  const box = $('#toasts');
  while (box.children.length > 1) box.firstChild.remove();   // never more than two
  box.append(t);
  setTimeout(() => t.classList.add('out'), 3200);
  setTimeout(() => t.remove(), 3600);
}

// ---------- modal / drawer (non-native so the PM log stays visible above the page) ----------
let openLayer = null;
const behind = on => document.querySelectorAll('#app, .cookie, .invite').forEach(x => { x.inert = on; });
export function closeLayer(reason = 'code') {
  if (!openLayer) return;
  const { el, back, opener, onClose } = openLayer;
  openLayer = null;
  el.remove(); back.remove();
  behind(false);
  document.body.classList.remove('locked');
  opener?.focus?.({ preventScroll: true });
  onClose?.(reason);
}
export function openLayerEl(content, { kind = 'modal', label = '', onClose } = {}) {
  closeLayer();
  const opener = document.activeElement;
  const back = h('div.backdrop', { onclick: () => closeLayer('user') });
  const el = h(`div.${kind}`, { role: 'dialog', 'aria-modal': 'true', 'aria-label': label, tabindex: '-1' },
    h('button.x', { 'aria-label': 'Close', onclick: () => closeLayer('user') }, '✕'), content);
  document.body.append(back, el);
  behind(true);
  document.body.classList.add('locked');
  openLayer = { el, back, opener, onClose };
  el.focus({ preventScroll: true });
  return el;
}
document.addEventListener('keydown', ev => { if (ev.key === 'Escape') closeLayer('user'); });
export async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch { return false; }
}

// Keyboard users keep their place when a component redraws itself after a press
document.addEventListener('click', ev => {
  const b = ev.detail === 0 && ev.isTrusted && ev.target.closest?.('button');
  if (!b) return;
  const key = x => x.getAttribute('aria-label') || x.textContent.trim(), name = key(b);
  const all = () => [...document.querySelectorAll('#view button, .modal button, .drawer button')], index = all().indexOf(b), hash = location.hash;
  setTimeout(() => {
    if (index < 0 || document.activeElement !== document.body || location.hash !== hash) return;
    const now = all().filter(x => !x.disabled);
    (now.find(x => key(x) === name) || all().slice(index).find(x => !x.disabled))?.focus({ preventScroll: true });
  }, 0);
}, true);
