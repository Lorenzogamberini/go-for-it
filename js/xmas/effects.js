// Light full-screen effects: snow, sparkles, fireworks. Only one at a time; slow devices get less; reduced motion gets none.
import { h, reduced } from '../ui/dom.js';
import { state } from '../state.js';
import { theme } from '../context.js';

export const slow = () => (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 2;
const small = () => innerWidth < 760;
let holder = null;                                  // who owns the full screen now
export const takeScreen = who => { if (holder && holder !== who) return false; holder = who; return true; };
export const freeScreen = who => { if (holder === who) holder = null; };

// ---------- snow ----------
let cv = null, x = null, raf = 0, flakes = [], last = 0, avg = 20;
const wanted = () => !!theme() && state.snow && !reduced();
export function snow() {
  document.documentElement.dataset.snow = wanted() ? 'on' : 'off';
  if (!wanted()) { cancelAnimationFrame(raf); cv?.remove(); cv = null; return; }
  if (cv) return;
  cv = h('canvas.snow', { 'aria-hidden': 'true' }); x = cv.getContext('2d'); document.body.append(cv);
  size(); last = 0; raf = requestAnimationFrame(loop);
}
function size() {
  if (!cv) return; cv.width = innerWidth; cv.height = innerHeight;
  const n = Math.min(small() ? 30 : 85, Math.round(innerWidth / 15)) * (slow() ? 0.5 : 1);
  flakes = Array.from({ length: Math.round(n) }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, r: 1 + Math.random() * 2.4, v: 18 + Math.random() * 34, a: Math.random() * 7 }));
}
addEventListener('resize', size);
function loop(t) {
  if (!cv) return; raf = requestAnimationFrame(loop);
  if (t - last < 32) return;
  const dt = Math.min(0.1, (t - last) / 1000); avg = avg * 0.95 + (t - last) * 0.05; last = t;
  x.clearRect(0, 0, cv.width, cv.height);
  if (holder) return;                               // another effect is on stage
  if (avg > 70 && flakes.length > 16) flakes.length = Math.ceil(flakes.length * 0.7), avg = 40;   // adapt to slow devices
  x.fillStyle = 'rgba(255,255,255,.85)'; x.strokeStyle = 'rgba(90,120,170,.28)'; x.lineWidth = 0.6;
  for (const f of flakes) { f.y += f.v * dt; f.a += dt; if (f.y > cv.height + 4) { f.y = -4; f.x = Math.random() * cv.width; } const px = f.x + Math.sin(f.a) * 12; x.beginPath(); x.arc(px, f.y, f.r, 0, 7); x.fill(); x.stroke(); }
}

// ---------- sparkles behind the pointer (desktop only) ----------
let lastSpark = 0, sparkOn = false;
export function sparkles() {
  if (sparkOn || !matchMedia('(pointer:fine)').matches) return; sparkOn = true;
  addEventListener('pointermove', e => {
    if (!wanted() || e.pointerType !== 'mouse' || performance.now() - lastSpark < 55 || document.querySelectorAll('.spark').length > 12) return;
    lastSpark = performance.now();
    const s = h('i.spark', { 'aria-hidden': 'true', style: { left: e.clientX + 'px', top: e.clientY + 'px' } }); document.body.append(s); setTimeout(() => s.remove(), 700);
  }, { passive: true });
}

// ---------- fireworks ----------
export function fireworks(seconds = 9) {
  if (reduced() || !takeScreen('fireworks')) return () => {};
  const c = h('canvas.fireworks', { 'aria-hidden': 'true' }), g = c.getContext('2d'); document.body.append(c);
  c.width = innerWidth; c.height = innerHeight;
  const COL = ['#ffd25f', '#ff5d8f', '#4de1d2', '#ffffff', '#ff8d3a', '#9db4ff'], few = small() || slow();
  let parts = [], rockets = [], end = 0, prev = 0, next = 0, id = 0, over = false;
  const stop = () => { if (over) return; over = true; cancelAnimationFrame(id); c.remove(); freeScreen('fireworks'); };
  const burst = (bx, by) => { const col = COL[Math.random() * COL.length | 0], n = few ? 26 : 54; for (let i = 0; i < n; i++) { const a = i / n * 6.283, v = 60 + Math.random() * 130; parts.push({ x: bx, y: by, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, col }); } };
  const frame = t => {
    if (over) return; id = requestAnimationFrame(frame);
    if (!end) { end = t + seconds * 1000; prev = t; }
    const dt = Math.min(0.05, (t - prev) / 1000); prev = t;
    if (t < end - 1800 && t > next) { next = t + 420 + Math.random() * 500; rockets.push({ x: innerWidth * (0.15 + Math.random() * 0.7), y: innerHeight * 0.75, top: innerHeight * (0.12 + Math.random() * 0.25) }); }
    g.clearRect(0, 0, c.width, c.height);
    rockets = rockets.filter(r => { r.y -= 520 * dt; g.fillStyle = '#ffe9b0'; g.fillRect(r.x - 1, r.y, 2, 12); if (r.y < r.top) { burst(r.x, r.y); return false; } return true; });
    parts = parts.filter(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 70 * dt; p.vx *= 0.985; p.life -= dt * 0.62; if (p.life <= 0) return false; g.globalAlpha = p.life; g.fillStyle = p.col; g.fillRect(p.x - 1.5, p.y - 1.5, 3, 3); return true; });
    g.globalAlpha = 1;
    if (t > end && !parts.length) stop();
  };
  id = requestAnimationFrame(frame);
  return stop;
}
