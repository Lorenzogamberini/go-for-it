// Snowball fight: 60 seconds, snowballs with a real arc, moving targets and snowmen
import { h, openLayerEl, toast, reduced } from '../ui/dom.js';
import { SNOWBALL as S } from '../data.js';
import { state, save, oncePerDay } from '../state.js';
import { track } from '../tracking.js';
import { earn } from '../loyalty.js';
import { sfx } from '../audio.js';
import { takeScreen, freeScreen } from './effects.js';

const W = 720, H = 440;
export function openSnowball() {
  const cv = h('canvas.snowCanvas', { width: W, height: H, tabindex: '0', role: 'img', 'aria-label': 'Snowball fight. Arrow keys aim, space throws.' }), x = cv.getContext('2d');
  const info = h('p.price.xl', { role: 'status' }, 'Sixty seconds, as many hits as you can'), row = h('div.row'), board = h('ol.board');
  let on = false, dead = false, raf = 0, last = 0, left = 0, score = 0, balls = [], targets = [], bits = [], aim = { x: W / 2, y: 180 }, next = 0, started = false, combo = 0;
  const spawn = () => { const kind = Math.random() < 0.3 ? 'man' : Math.random() < 0.25 ? 'gold' : 'disc', dir = Math.random() < 0.5 ? 1 : -1; targets.push({ kind, x: dir > 0 ? -40 : W + 40, y: kind === 'man' ? 300 : 90 + Math.random() * 130, v: dir * (kind === 'gold' ? 190 : 60 + Math.random() * 90), t: Math.random() * 6, r: kind === 'man' ? 34 : kind === 'gold' ? 19 : 25 }); };
  function start() { on = true; started = true; left = S.seconds; score = combo = 0; balls = []; targets = []; bits = []; next = 0; last = 0; takeScreen('snowball'); track('game_start', { game: 'snowball', mode: 'free', seed: 0 }); draw(); cv.focus({ preventScroll: true }); }
  function throwAt(tx, ty) { if (!on || balls.length > 5) return; const T = 0.55, sx = W / 2, sy = H - 14, g = 900; balls.push({ x: sx, y: sy, vx: (tx - sx) / T, vy: (ty - sy - 0.5 * g * T * T) / T, g, t: 0, T }); sfx([[0, 300, 0.08, 'triangle', 0.1]]); }
  function end() { on = false; freeScreen('snowball'); track('game_played', { game: 'snowball', score }); if (score > state.snowBest) { state.snowBest = score; save(); } if (score >= 5 && oncePerDay('snowball')) earn(S.points, 'snowball'); info.textContent = `${score} points`; draw(); rank(); }
  function paint(dt, t) {
    const sky = x.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#1d2a5c'); sky.addColorStop(1, '#8fb4e0'); x.fillStyle = sky; x.fillRect(0, 0, W, H);
    x.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 40; i++) { x.beginPath(); x.arc((i * 89 + Math.sin(t + i) * 8) % W, (i * 53 + t * 26) % H, 1.6, 0, 7); x.fill(); }
    x.fillStyle = '#14573f'; for (let i = 0; i < 7; i++) { const bx = 40 + i * 110; x.beginPath(); x.moveTo(bx, 130 + (i % 3) * 22); x.lineTo(bx + 52, 320); x.lineTo(bx - 52, 320); x.fill(); }
    x.fillStyle = '#eef4ff'; x.beginPath(); x.moveTo(0, 320); x.quadraticCurveTo(W / 2, 286, W, 320); x.lineTo(W, H); x.lineTo(0, H); x.fill();
    for (const o of targets) {
      o.x += o.v * dt; o.t += dt; const y = o.y + (o.kind === 'man' ? Math.abs(Math.sin(o.t * 4)) * -14 : Math.sin(o.t * 2.4) * 22); o.py = y;
      if (o.kind === 'man') { x.fillStyle = '#fff'; x.strokeStyle = '#c3d3ea'; x.lineWidth = 2; for (const [dy, r] of [[22, 30], [-16, 21]]) { x.beginPath(); x.arc(o.x, y + dy, r, 0, 7); x.fill(); x.stroke(); } x.fillStyle = '#1a1a22'; x.fillRect(o.x - 18, y - 42, 36, 6); x.fillRect(o.x - 12, y - 62, 24, 22); x.beginPath(); x.arc(o.x - 7, y - 20, 2.6, 0, 7); x.arc(o.x + 7, y - 20, 2.6, 0, 7); x.fill(); x.fillStyle = '#f08a2e'; x.beginPath(); x.moveTo(o.x, y - 15); x.lineTo(o.x + 15, y - 11); x.lineTo(o.x, y - 9); x.fill(); x.fillStyle = '#c4202f'; x.fillRect(o.x - 18, y + 0, 36, 7); }
      else for (let k = 3; k > 0; k--) { x.fillStyle = o.kind === 'gold' ? (k % 2 ? '#f2c14e' : '#fff6d8') : k % 2 ? '#c4202f' : '#fff'; x.beginPath(); x.arc(o.x, y, o.r * k / 3, 0, 7); x.fill(); }
    }
    targets = targets.filter(o => o.x > -70 && o.x < W + 70 && !o.hit);
    for (const b of balls) { b.t += dt; b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; const s = 15 - Math.min(9, b.t / b.T * 8); x.fillStyle = 'rgba(0,0,0,.14)'; x.beginPath(); x.ellipse(b.x, Math.max(b.y + 30, 330), s, s * 0.3, 0, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(b.x, b.y, s, 0, 7); x.fill(); x.fillStyle = '#d7e4f7'; x.beginPath(); x.arc(b.x + s * 0.3, b.y + s * 0.3, s * 0.5, 0, 7); x.fill();
      if (b.t > b.T * 0.72) { const o = targets.find(q => Math.hypot(q.x - b.x, (q.py ?? q.y) - b.y) < q.r + 9); if (o) { o.hit = b.hit = true; combo++; const pts = (o.kind === 'gold' ? 5 : o.kind === 'man' ? 2 : 1) + (combo >= 3 ? 1 : 0); score += pts; sfx([[0, 520 + pts * 90, 0.14, 'sine', 0.18]]); for (let i = 0; i < (reduced() ? 4 : 14); i++) bits.push({ x: b.x, y: b.y, vx: Math.random() * 260 - 130, vy: Math.random() * -220, l: 0.7 }); bits.push({ x: b.x, y: b.y - 20, vx: 0, vy: -50, l: 0.9, s: '+' + pts }); info.textContent = `${score} points, ${Math.ceil(left)} s`; } } if (b.t > b.T * 1.5 && !b.hit) { b.hit = true; combo = 0; } }
    balls = balls.filter(b => !b.hit && b.y < H + 30);
    bits = bits.filter(p => { p.l -= dt; p.vy += p.s ? 0 : 500 * dt; p.x += p.vx * dt; p.y += p.vy * dt; x.globalAlpha = Math.max(0, p.l); if (p.s) { x.fillStyle = '#ffd25f'; x.font = '800 26px system-ui'; x.textAlign = 'center'; x.fillText(p.s, p.x, p.y); } else { x.fillStyle = '#fff'; x.beginPath(); x.arc(p.x, p.y, 3.4, 0, 7); x.fill(); } x.globalAlpha = 1; return p.l > 0; });
    x.strokeStyle = 'rgba(255,255,255,.9)'; x.lineWidth = 2.5; x.beginPath(); x.arc(aim.x, aim.y, 15, 0, 7); x.moveTo(aim.x - 22, aim.y); x.lineTo(aim.x + 22, aim.y); x.moveTo(aim.x, aim.y - 22); x.lineTo(aim.x, aim.y + 22); x.stroke();
    x.fillStyle = '#c4202f'; x.beginPath(); x.roundRect(W / 2 - 24, H - 30, 48, 40, 16); x.fill(); x.fillStyle = '#fff'; x.fillRect(W / 2 - 26, H - 12, 52, 14);
  }
  function loop() { if (dead) return; raf = requestAnimationFrame(loop); const t = performance.now(), dt = Math.min(0.06, (t - (last || t)) / 1000); last = t; if (on) { left -= dt; next -= dt; if (next <= 0) { spawn(); next = 0.5 + Math.random() * 0.6; } info.textContent = `${score} points, ${Math.max(0, Math.ceil(left))} s`; if (left <= 0) end(); } paint(dt, t / 1000); }
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
  cv.addEventListener('pointermove', e => { [aim.x, aim.y] = pos(e); }); cv.addEventListener('pointerdown', e => { e.preventDefault(); [aim.x, aim.y] = pos(e); throwAt(aim.x, aim.y); cv.focus({ preventScroll: true }); });
  cv.addEventListener('keydown', e => { const k = { ArrowLeft: [-26, 0], ArrowRight: [26, 0], ArrowUp: [0, -22], ArrowDown: [0, 22] }[e.key]; if (k) { aim.x = Math.max(20, Math.min(W - 20, aim.x + k[0])); aim.y = Math.max(30, Math.min(340, aim.y + k[1])); e.preventDefault(); } else if (e.key === ' ') { e.preventDefault(); throwAt(aim.x, aim.y); } });
  const draw = () => row.replaceChildren(on ? h('button.btn', { ev: 'game_played', onclick: () => throwAt(aim.x, aim.y) }, 'Throw') : h('button.btn', { ev: 'game_start', onclick: start }, started ? 'Play again' : 'Start'));
  const rank = () => board.replaceChildren(...[...S.leaderboard, ...(state.snowBest ? [{ name: 'You', score: state.snowBest, me: true }] : [])].sort((a, b) => b.score - a.score).map(r => h('li' + (r.me ? '.me' : ''), h('span.grow', r.name), h('b', String(r.score)))));
  draw(); rank(); raf = requestAnimationFrame(loop);
  openLayerEl(h('div.stack', h('h2', 'Snowball fight'), info, cv, h('p', 'Tap where you want to throw, or aim with the arrow keys and press space. Gold targets are worth five, snowmen two.'), row, h('h3', 'High scores'), board), { kind: 'modal.wide', label: 'Snowball fight', onClose: () => { dead = true; cancelAnimationFrame(raf); freeScreen('snowball'); if (on) { on = false; track('game_played', { game: 'snowball', score }); } } });
}
