// Cone Tower: precision game. A scoop swings, you release it: perfect, good or miss. Matter.js moves what falls; without it a simple gravity does.
import { h, toast, reduced, money } from './dom.js';
import { CONE_TOWER as C, RULES } from '../data.js';
import { state, save, oncePerDay } from '../state.js';
import { track } from '../tracking.js';
import { festive } from '../context.js';
import { earn, winCoupon, recordShare } from '../loyalty.js';
import { addLine, grantCoupon } from '../cart.js';
import { loadMatter } from '../3d/lib.js';
import { sfx } from '../audio.js';
import { copyText } from './dom.js';
import { frameCanvas, openPoster } from './poster.js';
import { pack, unpack, shareUrl } from '../xmas/letter.js';

const W = 420, H = 540, R = 42, STEP = 50, RIM = 438, CX = W / 2;
export const judge = off => { const a = Math.abs(off) / (R * 2); return a <= C.perfect ? 'perfect' : a <= C.good ? 'good' : 'miss'; };
const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const weekNo = () => { const d = new Date(), j = new Date(d.getFullYear(), 0, 1); return d.getFullYear() + '-' + Math.ceil(((d - j) / 86400000 + j.getDay() + 1) / 7); };
const flavours = () => C.flavours.filter(f => !f.season || festive());

// ---------- one drawing per flavour: grain, pieces, drips, gloss ----------
const cache = {};
export function scoopImage(f) {
  if (cache[f.id]) return cache[f.id];
  const s = 2, c = document.createElement('canvas'); c.width = c.height = 120 * s; const g = c.getContext('2d'), r = rng([...f.id].reduce((a, x) => a * 31 + x.charCodeAt(0), 7)); g.scale(s, s); g.translate(60, 58);
  const shape = () => { g.beginPath(); for (let i = 0; i <= 40; i++) { const a = Math.PI + i / 40 * Math.PI, k = R + Math.sin(i * 1.7) * 1.3; g.lineTo(Math.cos(a) * k, Math.sin(a) * k); } const n = 7; for (let i = 0; i < n; i++) { const x1 = R - (i + 1) * 2 * R / n, xm = R - (i + 0.5) * 2 * R / n, d = 15 + (i % 3) * 5 + (i % 2) * 3; g.quadraticCurveTo(xm, d + 12, x1, 12 + (i % 2) * 2); } g.closePath(); };
  g.save(); g.shadowColor = 'rgba(20,10,40,.32)'; g.shadowBlur = 9; g.shadowOffsetY = 5; shape(); g.fillStyle = f.color; g.fill(); g.restore();
  g.save(); shape(); g.clip();
  const sh = g.createRadialGradient(-14, -20, 6, 0, 0, 62); sh.addColorStop(0, 'rgba(255,255,255,.42)'); sh.addColorStop(0.45, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(40,10,30,.34)'); g.fillStyle = sh; g.fillRect(-60, -60, 120, 120);
  for (let i = 0; i < 260; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.2)' : 'rgba(60,20,30,.11)'; g.beginPath(); g.arc(r() * 92 - 46, r() * 78 - 46, 0.5 + r() * 1.5, 0, 7); g.fill(); }
  for (let i = 0; i < 6; i++) { g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 34 + i * 2, 30 + i * 8, Math.PI * 1.18, Math.PI * 1.82); g.stroke(); }
  for (let i = 0; i < (f.n || 0); i++) { const x = r() * 74 - 37, y = r() * 56 - 38; g.fillStyle = f.bit; g.save(); g.translate(x, y); g.rotate(r() * 3); if (f.kind === 'dot') { g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); } else if (f.kind === 'chunk') { g.beginPath(); g.ellipse(0, 0, 4.4, 3.2, 0, 0, 7); g.fill(); } else g.fillRect(-4, -1.1, 8, 2.2); g.restore(); }
  g.restore();
  g.fillStyle = 'rgba(255,255,255,.62)'; g.beginPath(); g.ellipse(-17, -25, 11, 5, -0.6, 0, 7); g.fill();
  return (cache[f.id] = c);
}
export function drawCone(g, x, y, wob = 0) {
  g.save(); g.translate(x, y); g.rotate(wob); const gr = g.createLinearGradient(-48, 0, 48, 0); gr.addColorStop(0, '#b97a35'); gr.addColorStop(0.4, '#e6ac62'); gr.addColorStop(1, '#a96a2a');
  g.beginPath(); g.moveTo(-46, 6); g.lineTo(46, 6); g.lineTo(5, 118); g.quadraticCurveTo(0, 124, -5, 118); g.closePath(); g.fillStyle = gr; g.fill(); g.save(); g.clip(); g.strokeStyle = 'rgba(120,66,20,.55)'; g.lineWidth = 2.4; for (let i = -7; i < 8; i++) { g.beginPath(); g.moveTo(i * 15 - 60, 0); g.lineTo(i * 15 + 22, 124); g.moveTo(i * 15 + 60, 0); g.lineTo(i * 15 - 22, 124); g.stroke(); } g.restore();
  g.fillStyle = '#eab56c'; g.beginPath(); g.roundRect(-52, -6, 104, 17, 8); g.fill(); g.strokeStyle = 'rgba(120,66,20,.4)'; g.lineWidth = 1.5; g.stroke(); g.restore();
}
function drawToppings(g, x, y, tops) {
  if (tops.includes('sauce')) { g.fillStyle = '#3d2314'; g.beginPath(); g.moveTo(x - 34, y - 8); g.quadraticCurveTo(x, y - 66, x + 34, y - 8); for (let i = 0; i < 5; i++) g.quadraticCurveTo(x + 34 - i * 13.6 - 4, y + 8 + (i % 2) * 14, x + 34 - (i + 1) * 13.6, y - 8); g.fill(); }
  if (tops.includes('sprinkles')) for (let i = 0; i < 26; i++) { g.save(); g.translate(x - 30 + (i * 23) % 60, y - 30 + (i * 11) % 34); g.rotate(i * 1.3); g.fillStyle = ['#ff5d8f', '#ffd25f', '#4de1d2', '#fff'][i % 4]; g.fillRect(-4, -1.4, 8, 2.8); g.restore(); }
  if (tops.includes('wafer')) { g.save(); g.translate(x + 24, y - 38); g.rotate(0.4); g.fillStyle = '#d99a4e'; g.beginPath(); g.roundRect(-7, -34, 14, 62, 5); g.fill(); g.fillStyle = '#7a4a24'; for (let i = 0; i < 5; i++) g.fillRect(-7, -28 + i * 12, 14, 3); g.restore(); }
  if (tops.includes('cherry')) { g.strokeStyle = '#3f6b2f'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x - 6, y - 50); g.quadraticCurveTo(x, y - 72, x + 10, y - 76); g.stroke(); g.fillStyle = '#c3152b'; g.beginPath(); g.arc(x - 6, y - 46, 11, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(x - 10, y - 50, 3, 0, 7); g.fill(); }
}

const duel = (() => { const q = new URLSearchParams(location.search).get('challenge'), d = q && unpack(q); return d && Number.isFinite(d.s) && Number.isFinite(d.p) ? { seed: d.s >>> 0, score: Math.max(0, Math.min(99999, Math.round(d.p))), name: String(d.n || 'Your friend').slice(0, 20) } : null; })();

export function coneTower() {
  const cv = h('canvas.coneCanvas', { width: W * 2, height: H * 2, tabindex: '0', role: 'img', 'aria-label': 'Ice cream tower. Press space to release the scoop.' }), g = cv.getContext('2d'); g.scale(2, 2);
  const info = h('p.price.xl', { role: 'status' }, 'Stack the scoops'), lives = h('p.lives'), row = h('div.row'), board = h('ol.board'), extra = h('div.stack');
  let M = null, eng = null, dead = false, raf = 0, last = 0, on = false, over = false, r = Math.random, seed = 0, mode = 'free', stack = [], loose = [], splats = [], drops = [], texts = [], next = null, t0 = 0, fall = null, life = 3, score = 0, combo = 0, perfects = 0, run5 = 0, cam = 0, wob = 0, wobV = 0, started = 0, tops = [], collapsed = false;
  loadMatter().then(m => { if (dead) return; M = m; eng = m.Engine.create(); eng.gravity.y = 1.5; }).catch(() => { M = null; });
  const lean = () => stack.length ? stack.reduce((s, b) => s + b.x, 0) / stack.length : 0;
  const tilt = t => stack.length ? lean() * 0.0011 * Math.min(8, stack.length) / 3 + (reduced() ? 0 : Math.sin(t / 900) * Math.min(0.02, 0.0022 * stack.length + Math.abs(lean()) * 0.0005)) + wob : wob;
  const at = (i, t) => { const a = tilt(t) * (i + 1) / Math.max(1, stack.length), y = RIM - 20 - i * STEP; return [CX + stack[i].x + Math.sin(a) * (RIM - y), y]; };
  const topPos = t => stack.length ? at(stack.length - 1, t) : [CX + Math.sin(wob) * 10, RIM + STEP - 20];
  const speed = () => Math.max(C.periodMin, C.period * Math.pow(C.faster, stack.length));
  const swing = t => CX + Math.sin((t - t0) / speed() * Math.PI * 2 - Math.PI / 2) * C.swing;
  const pickNext = t => { const f = flavours(); next = f[Math.floor(r() * f.length)]; t0 = t; };
  function start(m = 'free') {
    mode = m; seed = m === 'duel' ? duel.seed : Math.floor(Math.random() * 2 ** 31); r = rng(seed); on = true; over = collapsed = false; stack = []; loose = []; splats = []; drops = []; texts = []; fall = null; life = C.lives; score = combo = perfects = run5 = 0; cam = wob = wobV = 0; tops = []; started = performance.now();
    if (eng) { M.Composite.clear(eng.world, false); M.Composite.add(eng.world, M.Bodies.rectangle(CX, H + 40, 900, 60, { isStatic: true, friction: 1 })); }
    track('game_start', { game: 'cone_tower', mode, seed }); if (m === 'duel') track('challenge_accept', { game: 'cone_tower', rival_score: duel.score });
    pickNext(performance.now()); draw(); cv.focus({ preventScroll: true });
  }
  function release() {
    if (!on || fall || over) return;
    const t = performance.now(); fall = { x: swing(t), y: topPos(t)[1] - 150 + 0, v: 0, f: next }; fall.y = Math.min(fall.y, RIM - 20 - stack.length * STEP - 120); next = null;
  }
  function land(t) {
    const [tx, ty] = topPos(t), off = fall.x - tx, res = judge(off), pct = +(off / (R * 2) * 100).toFixed(1), f = fall.f;
    track('scoop_drop', { result: res, offset_pct: pct, stack_height: stack.length, flavor: f.id });
    if (res === 'miss') { throwAway({ x: fall.x, y: ty - 30, f, vx: Math.sign(off) * 2.4 }); fall = null; life--; combo = run5 = 0; say('Slipped!', fall, tx, ty - 60, '#ff8089'); sfx([[0, 180, 0.3, 'triangle', 0.2], [0.12, 120, 0.4, 'triangle', 0.2]]); if (life <= 0) return end(); pickNext(t); return draw(); }
    const px = res === 'perfect' ? (stack.at(-1)?.x ?? 0) : (stack.at(-1)?.x ?? 0) + off;
    stack.push({ x: px, f, sq: 1, res }); wobV += (res === 'perfect' ? 0.0004 : off * 0.00006);
    if (res === 'perfect') { combo++; run5++; perfects++; score += 100 * combo; say(combo > 1 ? `PERFECT! x${combo}` : 'PERFECT!', null, tx, ty - 70, '#ffd25f'); sfx([[0, 660 + combo * 70, 0.16, 'sine', 0.2], [0.08, 990 + combo * 70, 0.3, 'sine', 0.2]]); }
    else { combo = run5 = 0; score += 40; say('Good', null, tx, ty - 66, '#ffffff'); sfx([[0, 420, 0.16, 'triangle', 0.18]]); }
    if (run5 === C.streak) { run5 = 0; if (oncePerDay('scoop5')) { grantCoupon('SCOOP' + C.streakPct, { pct: C.streakPct, shops: C.foodShops, label: `${C.streakPct}% off at the Food Court`, origin: 'cone_tower' }); track('coupon_won', { coupon: 'SCOOP' + C.streakPct, origin: 'cone_tower' }); toast(`Five perfect in a row: ${C.streakPct}% off at the Food Court`, '🏷️'); } else earn(10, 'cone_streak'); }
    fall = null;
    if (Math.abs(lean()) > C.baseHalf || Math.abs(stack.at(-1).x) > C.baseHalf * 2.1) return collapse(t);
    pickNext(t); draw();
  }
  const say = (s, _, x, y, c) => texts.push({ s, x, y, c, life: 1 });
  function throwAway(o) {
    const b = { f: o.f, x: o.x, y: o.y, vx: o.vx, vy: -1, a: 0, va: o.vx * 0.02, body: null };
    if (eng) { b.body = M.Bodies.circle(o.x, o.y, R * 0.86, { restitution: 0.18, friction: 0.9, density: 0.004, frictionAir: 0.008 }); M.Body.setVelocity(b.body, { x: o.vx, y: -1 }); M.Body.setAngularVelocity(b.body, b.va); M.Composite.add(eng.world, b.body); }
    loose.push(b);
  }
  function collapse(t) {
    collapsed = true; track('tower_collapse', { scoops: stack.length, lean: +lean().toFixed(1) }); sfx([[0, 220, 0.5, 'sawtooth', 0.12], [0.2, 140, 0.6, 'triangle', 0.2]]);
    stack.forEach((b, i) => { const [x, y] = at(i, t); throwAway({ x, y, f: b.f, vx: Math.sign(lean() || 1) * (1 + i * 0.5) }); });
    const n = stack.length; stack = []; end(n);
  }
  function end(n = stack.length) {
    if (over) return; on = false; over = true; next = null; lastN = n;
    if (collapsed) info.textContent = `It fell at ${n} ${n === 1 ? 'scoop' : 'scoops'}, ${score} points`; else info.textContent = `${n} ${n === 1 ? 'scoop' : 'scoops'}, ${score} points`;
    track('item_built', { item_type: 'ice_cream', scoops: n, layers: n, perfect_count: perfects, score }); track('game_played', { game: 'cone_tower', score });
    if (n > state.coneBest) state.coneBest = n;
    if (state.coneWeek?.week !== weekNo()) state.coneWeek = { week: weekNo(), score: 0, n: 0 };
    if (score > state.coneWeek.score) state.coneWeek = { week: weekNo(), score, n }; save();
    if (n >= 3 && oncePerDay('cone')) earn(RULES.points.build, 'cone_tower');
    if (mode === 'duel') { const won = score > duel.score; track('challenge_result', { winner: won ? 'you' : score === duel.score ? 'draw' : 'friend', scores: `${score}-${duel.score}` }); if (won) { if (oncePerDay('duel')) { grantCoupon('DUEL' + C.duelPct, { pct: C.duelPct, shops: C.foodShops, label: `${C.duelPct}% off at the Food Court`, origin: 'ice_cream_challenge' }); track('coupon_won', { coupon: 'DUEL' + C.duelPct, origin: 'ice_cream_challenge' }); } toast(`You beat ${duel.name}`, '🏆'); } else earn(C.duelPoints, 'ice_cream_challenge'); }
    draw(); rank();
  }
  let lastN = 0;
  // ---------- drawing ----------
  function paint(t, dt) {
    g.clearRect(0, 0, W, H); const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#ffd9e8'); bg.addColorStop(1, '#fff4f6'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,255,255,.7)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc((i * 97) % W, (i * 61 + t / 60) % H, 3 + i % 3, 0, 7); g.fill(); }
    const want = Math.max(0, (stack.length * STEP) - 190); cam += (want - cam) * Math.min(1, dt * 4);
    g.save(); g.translate(0, cam);
    g.fillStyle = '#f2c4d3'; g.fillRect(0, H - 16, W, 400);
    splats.forEach(s => { g.globalAlpha = 0.95; g.fillStyle = s.c; g.beginPath(); const k = Math.min(1, s.t * 6); for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283, q = (34 + (i * 37 % 17)) * k; g.lineTo(s.x + Math.cos(a) * q, H - 10 + Math.sin(a) * q * 0.22); } g.closePath(); g.fill(); s.t += dt; }); g.globalAlpha = 1;
    drawCone(g, CX, RIM, wob * 3);
    // melting: drips run down the cone as time passes
    if (on && stack.length && Math.random() < dt * Math.min(2.2, (t - started) / 22000)) drops.push({ x: CX - 34 + Math.random() * 68, y: RIM - 2, c: stack[0].f.color, v: 8 + Math.random() * 12, len: 4 });
    drops = drops.filter(d => { d.y += d.v * dt; d.len = Math.min(22, d.len + dt * 6); d.x += (CX - d.x) * dt * 0.12; g.strokeStyle = d.c; g.lineCap = 'round'; g.lineWidth = 6; g.beginPath(); g.moveTo(d.x, d.y - d.len); g.lineTo(d.x, d.y); g.stroke(); return d.y < RIM + 92; });
    stack.forEach((b, i) => { const [x, y] = at(i, t); b.sq = Math.max(0, b.sq - dt * 3.2); const k = Math.sin(b.sq * 9) * b.sq * 0.2 + b.sq * 0.12; blob(b.f, x, y, tilt(t) * (i + 1) / stack.length, 1 + k, 1 - k); });
    if (over && !collapsed && stack.length) { const [x, y] = at(stack.length - 1, t); drawToppings(g, x, y, tops); }
    loose.forEach(b => { if (b.gone) return; if (b.body) { b.x = b.body.position.x; b.y = b.body.position.y; b.a = b.body.angle; } else { b.vy += 22 * dt; b.x += b.vx * 60 * dt; b.y += b.vy * 60 * dt * 0.5; b.a += b.va; if (b.y > H - 40 && b.vy > 0) b.vy *= -0.25; } blob(b.f, b.x, b.y, b.a, 1, 1); if (b.y > H - 56) { b.ground = (b.ground || 0) + dt; if (b.ground > 0.28) { b.gone = true; if (b.body) M.Composite.remove(eng.world, b.body); splats.push({ x: b.x, c: b.f.color, t: 0 }); sfx([[0, 90, 0.18, 'triangle', 0.22]]); } } });
    if (fall) blob(fall.f, fall.x, fall.y, 0, 0.95, 1.06);
    if (next) { const x = swing(t), y = RIM - 20 - stack.length * STEP - 150; g.strokeStyle = 'rgba(60,20,60,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(CX, y - 210); g.lineTo(x, y - 34); g.stroke(); g.fillStyle = '#9aa0ad'; g.beginPath(); g.roundRect(x - 12, y - 48, 24, 16, 6); g.fill(); blob(next, x, y, (x - CX) * -0.0016, 1, 1); cv.dataset.offset = (x - topPos(t)[0]).toFixed(1); }
    texts = texts.filter(q => { q.life -= dt * 0.9; q.y -= dt * 40; g.globalAlpha = Math.max(0, q.life); g.font = '800 30px "Bricolage Grotesque Variable",system-ui'; g.textAlign = 'center'; g.lineWidth = 6; g.strokeStyle = 'rgba(40,10,40,.75)'; g.strokeText(q.s, Math.max(90, Math.min(W - 90, q.x)), q.y); g.fillStyle = q.c; g.fillText(q.s, Math.max(90, Math.min(W - 90, q.x)), q.y); g.globalAlpha = 1; return q.life > 0; });
    g.restore();
    g.fillStyle = '#3a1830'; g.font = '800 20px "Bricolage Grotesque Variable",system-ui'; g.textAlign = 'left'; g.fillText(`${score}`, 16, 30); g.textAlign = 'right'; g.fillText(`${stack.length} 🍨`, W - 14, 30);
  }
  function blob(f, x, y, a, sx, sy) { g.save(); g.translate(x, y); g.rotate(a); g.scale(sx, sy); g.drawImage(scoopImage(f), -60, -58, 120, 120); g.restore(); }
  function loop(t) {
    if (dead) return; raf = requestAnimationFrame(loop); if (!cv.isConnected) return;
    const box = cv.getBoundingClientRect(); if (box.bottom < 0 || box.top > innerHeight) { last = t; if (!on) return; }
    t = performance.now(); let dt = Math.min(0.1, (t - (last || t)) / 1000); last = t;
    wobV += -wob * 26 * dt; wobV *= 1 - Math.min(0.9, dt * 2.4); wob += wobV * dt * 14;
    if (fall) { for (let s = 0; s < 4 && fall; s++) { fall.v += 1900 * dt / 4; fall.y += fall.v * dt / 4; if (fall.y >= topPos(t)[1] - STEP) land(t); } }
    if (eng && loose.length) for (let l = dt * 1000; l > 0; l -= 1000 / 60) M.Engine.update(eng, 16.66);
    paint(t, dt);
  }
  // ---------- controls ----------
  async function poster() {
    const n = Math.max(1, Math.min(8, lastN)), c = document.createElement('canvas'); c.width = 600; c.height = 640; const q = c.getContext('2d'), keep = stack.length ? stack : Array.from({ length: n }, (_, i) => ({ f: flavours()[i % flavours().length], x: 0 }));
    const k = Math.min(1.2, 460 / (n * STEP + 190)); q.translate(300, 600 - 122 * k); q.scale(k, k); drawCone(q, 0, 0); keep.slice(0, n).forEach((b, i) => q.drawImage(scoopImage(b.f), b.x - 60, -20 - i * STEP - 58, 120, 120)); drawToppings(q, keep[Math.min(n, keep.length) - 1].x, -20 - (n - 1) * STEP, tops);
    openPoster(frameCanvas({ title: `${lastN} scoops, ${score} points`, sub: `${perfects} perfect at Cone Tower`, theme: 'day', draw: (x, b) => { x.fillStyle = '#ffe3ee'; x.fillRect(b.x, b.y, b.w, b.h); x.drawImage(c, b.x + (b.w - 760) / 2, b.y + 10, 760, 810); } }), { contentType: 'ice_cream', title: 'Your tower', name: 'go-for-it-cone.png' });
  }
  const orderPrice = () => +(1.5 + Math.min(6, Math.max(1, lastN)) * 1.5 + tops.length * 0.5).toFixed(2);
  function sendDuel() {
    const url = shareUrl('challenge', { s: seed, p: score, n: 'Your friend' });
    track('challenge_send', { game: 'cone_tower', score });
    extra.replaceChildren(h('p', 'Same flavours, same speed. The winner gets a Food Court coupon, the other one gets points.'), h('input.link', { readonly: true, value: url, 'aria-label': 'Challenge link', onfocus: e => e.target.select() }), h('div.row', h('button.chip', { ev: 'share', onclick: async () => { toast(await copyText(url) ? 'Link copied' : 'Select the link and copy it', '🔗'); recordShare('copy_link', 'ice_cream_challenge'); } }, 'Copy link'), h('button.chip', { ev: 'share', onclick: () => { recordShare('demo_friend', 'ice_cream_challenge'); toast('Sent to Tomek (demo friend)', '💬'); } }, 'Send to Tomek (demo)')));
  }
  function draw() {
    lives.textContent = on ? `${'❤'.repeat(life)}${'♡'.repeat(C.lives - life)}${combo > 1 ? `  combo x${combo}` : ''}` : '';
    if (on) { info.textContent = `${stack.length} ${stack.length === 1 ? 'scoop' : 'scoops'}`; extra.replaceChildren(); row.replaceChildren(h('button.btn', { ev: 'scoop_drop', onclick: release }, 'Release'), h('button.btn.ghost', { disabled: !stack.length, ev: 'item_built', onclick: () => end() }, 'I am done')); return; }
    row.replaceChildren(...[duel && h('button.btn', { ev: 'challenge_accept', onclick: () => start('duel') }, over && mode === 'duel' ? 'Rematch' : `Accept ${duel.name}'s challenge: ${duel.score}`), h('button.btn' + (duel ? '.ghost' : ''), { ev: 'game_start', onclick: () => start() }, over ? 'Play again' : 'Start')].filter(Boolean));
    if (over && lastN > 0) extra.replaceChildren(
      ...(collapsed ? [] : [h('div.row', C.toppings.map(([id, l]) => h('button.chip.mini', { 'aria-pressed': String(tops.includes(id)), onclick: () => { tops = tops.includes(id) ? tops.filter(x => x !== id) : [...tops, id]; draw(); } }, l)))]),
      h('div.row', h('button.btn', { ev: 'add_to_cart', onclick: () => { addLine({ id: 'cone_tower', custom: true, type: 'food', shop: 'cone', name: `Tower cone, ${Math.min(6, lastN)} scoops`, price: orderPrice(), art: 'cone', colors: ['#f191a9', '#fbeec4'], option: tops.map(x => C.toppings.find(y => y[0] === x)[1]).join(', ') }); toast('Your cone is in the bag', '🍨'); } }, `Order this cone, ${money(orderPrice())}`), h('button.btn.ghost', { ev: 'share', onclick: poster }, 'Share image'), h('button.btn.ghost', { ev: 'challenge_send', onclick: sendDuel }, 'Challenge a friend')));
  }
  function rank() { const w = state.coneWeek?.week === weekNo() ? state.coneWeek : null; board.replaceChildren(...[...C.leaderboard, ...(w?.score ? [{ name: 'You', score: w.score, me: true }] : [])].sort((a, b) => b.score - a.score).map(x => h('li' + (x.me ? '.me' : ''), h('span.grow', x.name), h('b', String(x.score))))); }
  cv.addEventListener('pointerdown', e => { e.preventDefault(); cv.focus({ preventScroll: true }); release(); });
  cv.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (on) release(); } });
  draw(); rank(); raf = requestAnimationFrame(loop);
  const el = h('section', h('h2', 'Tower challenge'), h('div.maker', cv, h('div.stack', info, lives, h('p', 'Tap, press space or Release when the scoop is over the cone. The centre is perfect, a little off leans the tower, too far falls.'), row, extra, h('h3', 'Best of the week'), board)));
  el.stop = () => { dead = true; on = false; cancelAnimationFrame(raf); if (eng) M.Engine.clear(eng); };
  return el;
}
