// Nail polish try-on: MediaPipe Hand Landmarker after consent, illustrated hand otherwise
import { h, money, toast } from './dom.js';
import { NAILS as N } from '../data.js';
import { product, addProduct } from '../cart.js';
import { track } from '../tracking.js';

const CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14', MODEL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
let hands = null;
async function model() {
  if (hands) return hands;
  const late = new Promise((_, no) => setTimeout(() => no(new Error('Hand model timeout')), 25000));
  hands = await Promise.race([late, (async () => { const { HandLandmarker, FilesetResolver } = await import(CDN + '/vision_bundle.mjs'), files = await FilesetResolver.forVisionTasks(CDN + '/wasm'), make = delegate => HandLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: MODEL, delegate }, runningMode: 'VIDEO', numHands: 2 }); return make('GPU').catch(() => make('CPU')); })()]);
  return hands;
}
// Nail of every finger: between the last joint and the tip
export function paintNails(x, P, shade, t = 0) {
  const [, c, fin] = shade;
  [[3, 4], [7, 8], [11, 12], [15, 16], [19, 20]].forEach(([a, b], n) => {
    const A = P[a], B = P[b], len = Math.hypot(B[0] - A[0], B[1] - A[1]), L = len * 0.62, w = len * (n ? 0.27 : 0.3);
    x.save(); x.translate(A[0] + (B[0] - A[0]) * 0.82, A[1] + (B[1] - A[1]) * 0.82); x.rotate(Math.atan2(B[1] - A[1], B[0] - A[0]) + Math.PI / 2);
    const nail = () => { x.beginPath(); x.moveTo(-w, L * 0.4); x.quadraticCurveTo(-w * 1.12, -L * 0.3, -w * 0.55, -L * 0.56); x.quadraticCurveTo(0, -L * 0.72, w * 0.55, -L * 0.56); x.quadraticCurveTo(w * 1.12, -L * 0.3, w, L * 0.4); x.quadraticCurveTo(0, L * 0.62, -w, L * 0.4); x.closePath(); };
    nail(); x.fillStyle = c; x.globalAlpha = 0.92; x.fill(); x.globalAlpha = 1; x.save(); nail(); x.clip();
    if (fin === 'french') { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(0, -L * 0.62, w * 1.3, L * 0.3, 0, 0, 7); x.fill(); }
    if (fin === 'redgold') { x.strokeStyle = '#f2c14e'; x.lineWidth = L * 0.1; x.beginPath(); x.moveTo(-w, L * 0.15); x.lineTo(w, -L * 0.35); x.stroke(); }
    if (fin === 'snow') { x.strokeStyle = '#fff'; x.lineWidth = Math.max(1, L * 0.06); for (let k = 0; k < 3; k++) { const q = k * Math.PI / 3; x.beginPath(); x.moveTo(Math.cos(q) * w * 0.6, Math.sin(q) * w * 0.6); x.lineTo(-Math.cos(q) * w * 0.6, -Math.sin(q) * w * 0.6); x.stroke(); } }
    if (['glitter', 'redgold'].includes(fin)) for (let k = 0; k < 16; k++) { x.fillStyle = `rgba(255,255,255,${Math.max(0, Math.sin(t / 240 + k * 2 + n))})`; x.fillRect(((k * 0.618) % 1 * 2 - 1) * w, ((k * 0.414) % 1 - 0.55) * L, 1.8, 1.8); }
    if (fin !== 'matte') { x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.ellipse(-w * 0.4, -L * 0.12, w * 0.16, L * 0.32, 0.1, 0, 7); x.fill(); }
    x.restore(); x.restore();
  });
}
const W = 560, H = 520;
export function handPoints() { const P = []; [[3, 4, 120, 300, 76, 232], [7, 8, 204, 152, 190, 76], [11, 12, 280, 126, 280, 44], [15, 16, 354, 146, 366, 70], [19, 20, 424, 206, 448, 142]].forEach(([a, b, x1, y1, x2, y2]) => { P[a] = [x1, y1]; P[b] = [x2, y2]; }); return P; }
function drawHand(x, P) {
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#f6e2ea'); g.addColorStop(1, '#dfc9dc'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.strokeStyle = '#e3b48e'; x.lineCap = 'round'; const bases = { 3: [196, 400], 7: [222, 330], 11: [280, 320], 15: [336, 328], 19: [386, 356] };
  x.fillStyle = '#e3b48e'; x.beginPath(); x.roundRect(186, 300, 214, 240, 70); x.fill();
  for (const [a, b, w] of [[3, 4, 62], [7, 8, 56], [11, 12, 58], [15, 16, 54], [19, 20, 46]]) { x.lineWidth = w; x.beginPath(); x.moveTo(...bases[a]); x.lineTo(...P[a]); x.lineTo(...P[b]); x.stroke(); }
  x.strokeStyle = 'rgba(150,95,65,.35)'; x.lineWidth = 3; for (const a of [7, 11, 15, 19]) { const [px, py] = P[a]; x.beginPath(); x.moveTo(px - 14, py + 8); x.quadraticCurveTo(px, py + 14, px + 14, py + 8); x.stroke(); }
}
export function nailMirror() {
  let i = 0, mode = 'illustration', stream = null, dead = false, raf = 0, busy = false, lastT = -1, found = [];
  const video = h('video', { playsinline: true, muted: true, autoplay: true }); video.muted = true;
  const cv = h('canvas', { width: W, height: H, role: 'img', 'aria-label': 'Hand with nail polish' }), x = cv.getContext('2d'), view = h('div.mirror.mirror2', cv), panel = h('div.stack'), status = h('p.muted.small', { role: 'status' });
  const off = () => { stream?.getTracks().forEach(t => t.stop()); stream = null; video.srcObject = null; };
  async function start() {
    if (busy) return; busy = true; draw(); status.textContent = 'Asking for the camera…';
    try { if (!navigator.mediaDevices?.getUserMedia) throw 0; const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 960 } }, audio: false }); if (dead) return s.getTracks().forEach(t => t.stop()); stream = s; video.srcObject = s; await video.play?.().catch(() => {}); status.textContent = 'Loading the hand model, about 8 MB…'; await model(); if (dead) return off(); mode = 'camera'; status.textContent = 'Show your hand, nails towards the camera. Nothing is recorded or sent.'; }
    catch { off(); mode = 'illustration'; status.textContent = 'The camera is not available, so here is an illustrated hand.'; track('experience_interact', { feature: 'nail_mirror', action: 'camera_unavailable' }); }
    busy = false; draw();
  }
  function loop() {
    if (dead) return; raf = requestAnimationFrame(loop); if (!cv.isConnected) return; const b = cv.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) return; const t = performance.now();
    if (mode === 'camera') { if (!video.videoWidth) return; if (cv.width !== video.videoWidth) { cv.width = video.videoWidth; cv.height = video.videoHeight; } x.drawImage(video, 0, 0); if (video.currentTime !== lastT) { lastT = video.currentTime; try { found = (hands.detectForVideo(video, t).landmarks || []).map(l => l.map(p => [p.x * cv.width, p.y * cv.height])); } catch { found = []; } } found.forEach(p => paintNails(x, p, N.shades[i], t)); }
    else { if (cv.width !== W) { cv.width = W; cv.height = H; } const P = handPoints(); drawHand(x, P); paintNails(x, P, N.shades[i], t); }
  }
  function draw() {
    const [n, , fin] = N.shades[i], p = product(N.product);
    panel.replaceChildren(mode === 'camera' ? h('button.btn.ghost', { onclick: () => { off(); mode = 'illustration'; status.textContent = 'Camera off.'; draw(); } }, 'Turn the camera off') : h('div.fit', h('b', 'Try it on your own hand'), h('p.small', 'The camera starts only if you press the button. Your hand is processed in this browser: no picture is saved or sent.'), h('div', h('button.btn', { ev: 'virtual_tryon', disabled: busy, onclick: start }, busy ? 'Starting…' : 'I agree, turn the camera on'))), status,
      h('div.row', N.shades.map(([s, c, f], k) => h('button.swatch' + (f === 'glitter' ? '.glit' : ''), { ev: 'virtual_tryon', title: s, 'aria-label': `Nail polish ${s}, ${f}`, 'aria-pressed': String(k === i), style: { background: f === 'french' ? 'linear-gradient(#fff 35%,#f6ded6 35%)' : f === 'redgold' ? 'linear-gradient(135deg,#a3182b 55%,#f2c14e 55%)' : c }, onclick: () => { i = k; track('virtual_tryon', { mode, product_type: 'nail_polish', shade: s, finish: f }); draw(); } }))), h('p', `${n}, ${fin}`),
      h('button.btn', { ev: 'add_to_cart', onclick: () => { addProduct(p, n, { source_feature: 'nail_mirror' }); toast(`${n} is in your bag`, '💅'); } }, `Add ${n}, ${money(p.price)}`));
  }
  draw(); raf = requestAnimationFrame(loop);
  const el = h('section', h('h2', 'Nail bar'), h('div.maker', view, panel)); el.stop = () => { dead = true; cancelAnimationFrame(raf); off(); };
  return el;
}
