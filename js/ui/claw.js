// Claw machine, paid with points (one free try a day)
import { h, toast } from './dom.js';
import { CLAW, RULES, COUPONS } from '../data.js';
import { state, save, oncePerDay } from '../state.js';
import { track } from '../tracking.js';
import { earn, winCoupon } from '../loyalty.js';

export function claw() {
  const W = 420, H = 400, cv = h('canvas.clawCanvas', { width: W, height: H, tabindex: '0', role: 'img', 'aria-label': 'Claw machine. Arrow keys move, space drops.' }), x = cv.getContext('2d');
  let on = false, phase = 'idle', cx = 70, cy = 46, dir = 0, raf = 0, last = 0, left = 0, grabbed = null, open = 1, dead = false, balls = [];
  const info = h('p.price.xl', { role: 'status' }, 'Grab a capsule'), row = h('div.row');
  const fill = () => { balls = Array.from({ length: 9 }, (_, i) => ({ ...CLAW.prizes[i % CLAW.prizes.length], x: 135 + (i % 5) * 60 + (i > 4 ? 28 : 0), y: i > 4 ? 318 : 358, r: 25 })).filter(b => b.x < W - 24); };
  const free = () => state.daily.claw !== new Date().toDateString();
  function start() {
    if (on) return; const gift = state.freeClaw > 0 && !free(); if (gift) { state.freeClaw--; save(); } const isFree = gift || oncePerDay('claw');
    if (!isFree) { if (state.points < CLAW.cost) return toast(`You need ${CLAW.cost} points`, '✨'); state.points -= CLAW.cost; save(); }
    on = true; phase = 'move'; cx = 70; cy = 46; open = 1; grabbed = null; left = CLAW.seconds; fill();
    track('game_played', { game: 'claw_machine', score: 0, cost: isFree ? 0 : CLAW.cost });
    last = 0; raf = requestAnimationFrame(loop); cv.focus({ preventScroll: true }); draw();
  }
  function drop() { if (on && phase === 'move') { phase = 'down'; dir = 0; draw(); } }
  function loop(t) {
    if (dead) return; const dt = Math.min(120, t - (last || t)) / 1000; last = t;
    if (phase === 'move') { left -= dt; cx = Math.max(50, Math.min(W - 40, cx + dir * 170 * dt)); info.textContent = `${Math.max(0, Math.ceil(left))} s to line it up`; if (left <= 0) drop(); }
    if (phase === 'down') { cy += 210 * dt; const hit = balls.find(b => Math.abs(b.x - cx) < b.r + 6 && cy + 34 > b.y - b.r + 10); if (hit || cy > 312) { phase = 'close'; const off = hit ? Math.abs(hit.x - cx) : 99; grabbed = hit && Math.random() < (off < 12 ? 0.85 : off < 22 ? 0.55 : 0.2) ? hit : null; if (grabbed) balls = balls.filter(b => b !== grabbed); } }
    if (phase === 'close') { open = Math.max(0, open - 2.4 * dt); if (!open) phase = 'up'; }
    if (phase === 'up') { cy -= 150 * dt; if (cy <= 46) { cy = 46; phase = 'carry'; } }
    if (phase === 'carry') { cx -= 160 * dt; if (cx <= 46) { cx = 46; phase = 'open'; } }
    if (phase === 'open') { open = Math.min(1, open + 3 * dt); if (grabbed) { grabbed.fall = (grabbed.fall || 0) + 420 * dt; } if (open >= 1 && (!grabbed || grabbed.fall > 260)) return finish(); }
    paint(); raf = requestAnimationFrame(loop);
  }
  function finish() {
    on = false; phase = 'idle'; const p = grabbed; grabbed = null; paint();
    if (!p) { info.textContent = 'So close. Try again?'; track('experience_interact', { feature: 'claw_machine', action: 'miss' }); }
    else if (p.kind === 'coupon' && !state.coupons.includes(p.coupon)) { info.textContent = `You won ${COUPONS[p.coupon].label}`; winCoupon(p.coupon, 'claw_machine'); }
    else { const pts = p.points || 30; info.textContent = `You won ${pts} points`; earn(pts, 'claw_machine'); }
    draw();
  }
  function paint() {
    x.clearRect(0, 0, W, H); const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2b1a5a'); g.addColorStop(1, '#5a2a7a'); x.fillStyle = g; x.beginPath(); x.roundRect(0, 0, W, H, 18); x.fill();
    x.fillStyle = 'rgba(255,255,255,.06)'; for (let i = 0; i < 6; i++) x.fillRect(i * 80 - 20, 0, 22, H);
    x.fillStyle = '#14102e'; x.fillRect(0, H - 130, 92, 130); x.fillStyle = '#ffd25f'; x.font = '700 15px system-ui'; x.textAlign = 'center'; x.fillText('PRIZES', 46, H - 58); x.fillStyle = '#ffd25f'; x.fillRect(92, H - 130, 5, 130);
    x.fillStyle = '#c9ced9'; x.fillRect(0, 18, W, 8);
    const ball = b => { x.fillStyle = b.color; x.beginPath(); x.arc(b.x, b.y, b.r, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.arc(b.x, b.y, b.r, Math.PI, 0); x.fill(); x.fillStyle = b.color; x.beginPath(); x.arc(b.x, b.y, b.r - 4, Math.PI, 0); x.fill(); x.fillStyle = '#fff'; x.font = '800 15px system-ui'; x.fillText(b.kind === 'coupon' ? '%' : b.points, b.x, b.y + 6); x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.ellipse(b.x - 8, b.y - 12, 5, 8, 0.5, 0, 7); x.fill(); };
    balls.forEach(ball);
    if (grabbed) ball({ ...grabbed, x: cx, y: cy + 44 + (grabbed.fall || 0) });
    x.strokeStyle = '#e8ebf2'; x.lineWidth = 4; x.beginPath(); x.moveTo(cx, 22); x.lineTo(cx, cy); x.stroke(); x.fillStyle = '#e8ebf2'; x.beginPath(); x.roundRect(cx - 18, cy - 6, 36, 18, 8); x.fill();
    x.lineWidth = 6; x.lineCap = 'round'; for (const s of [-1, 1]) { const sp = 14 + open * 18; x.beginPath(); x.moveTo(cx + s * 12, cy + 10); x.quadraticCurveTo(cx + s * (sp + 12), cy + 22, cx + s * sp, cy + 46); x.stroke(); }
  }
  const hold = (d, label) => { const b = h('button.btn.ghost', { 'aria-label': label, disabled: phase !== 'move' }, d < 0 ? '◀' : '▶'); const go = v => e => { e.preventDefault(); dir = v; }; b.addEventListener('pointerdown', e => { try { b.setPointerCapture(e.pointerId); } catch { /* ok */ } go(d)(e); }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => b.addEventListener(n, go(0))); return b; };
  cv.addEventListener('keydown', e => { if (!on) return; if (e.key === 'ArrowLeft') dir = -1; else if (e.key === 'ArrowRight') dir = 1; else if (e.key === ' ' || e.key === 'Enter') drop(); else return; e.preventDefault(); });
  cv.addEventListener('keyup', e => { if (e.key.startsWith('Arrow')) dir = 0; });
  cv.addEventListener('pointerdown', e => { if (phase === 'move') { const r = cv.getBoundingClientRect(); dir = (e.clientX - r.left) / r.width * W > cx ? 1 : -1; } }); cv.addEventListener('pointerup', () => { dir = 0; });
  const draw = () => row.replaceChildren(...(on ? [hold(-1, 'Move left'), h('button.btn', { ev: 'game_played', disabled: phase !== 'move', onclick: drop }, 'Drop'), hold(1, 'Move right')] : [h('button.btn', { ev: 'game_played', onclick: start }, free() ? 'Play for free' : `Play for ${CLAW.cost} points`)]));
  fill(); paint(); draw();
  const el = h('section', h('h2', 'Claw machine'), h('div.maker', cv, h('div.stack', info, h('p', 'Hold the arrows, then drop. One free try a day, then it costs points.'), row))); el.stop = () => { dead = true; cancelAnimationFrame(raf); };
  return el;
}
