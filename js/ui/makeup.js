// Make-up mirror: MediaPipe Face Landmarker on the webcam after consent, illustrated face otherwise
import { h, money, toast } from './dom.js';
import { MAKEUP as M, RULES } from '../data.js';
import { product, addLine } from '../cart.js';
import { track } from '../tracking.js';
import { earn } from '../loyalty.js';
import { oncePerDay } from '../state.js';
import { frameCanvas, openPoster, svgImage } from './poster.js';

const CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14', MODEL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
const LIPS_OUT = [61, 146, 91, 181, 84, 17, 314, 405, 321, 375, 291, 409, 270, 269, 267, 0, 37, 39, 40, 185], LIPS_IN = [78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308, 415, 310, 311, 312, 13, 82, 81, 80, 191];
const LID_R = [33, 246, 161, 160, 159, 158, 157, 173, 133], LID_L = [263, 466, 388, 387, 386, 385, 384, 398, 362];
let vision = null;
async function landmarker() {
  if (vision) return vision;
  const timeout = new Promise((_, no) => setTimeout(() => no(new Error('Face model timeout')), 25000));
  vision = await Promise.race([timeout, (async () => {
    const { FaceLandmarker, FilesetResolver } = await import(CDN + '/vision_bundle.mjs'), files = await FilesetResolver.forVisionTasks(CDN + '/wasm');
    const make = delegate => FaceLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: MODEL, delegate }, runningMode: 'VIDEO', numFaces: 1 });
    return make('GPU').catch(() => make('CPU'));
  })()]);
  return vision;
}
// Draws the current look on landmarks given in pixels. Also used by the tests.
export function paintFace(x, P, look) {
  const at = i => P[i], path = ids => { ids.forEach((i, k) => k ? x.lineTo(...at(i)) : x.moveTo(...at(i))); x.closePath(); };
  const faceW = Math.hypot(at(454)[0] - at(234)[0], at(454)[1] - at(234)[1]);
  if (look.blush) for (const i of [205, 425]) { const [cx, cy] = at(i), r = faceW * 0.15, g = x.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, look.blush + '88'); g.addColorStop(1, look.blush + '00'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); }
  if (look.lips) { x.save(); x.globalCompositeOperation = 'multiply'; x.globalAlpha = 0.72; x.fillStyle = look.lips; x.beginPath(); path(LIPS_OUT); path(LIPS_IN); x.fill('evenodd'); x.restore(); x.save(); x.globalAlpha = 0.18; x.fillStyle = look.lips; x.beginPath(); path(LIPS_OUT); path(LIPS_IN); x.fill('evenodd'); x.restore(); }
  if (look.liner) for (const [ids, outer, brow] of [[LID_R, 33, 46], [LID_L, 263, 276]]) {
    x.strokeStyle = 'rgba(18,14,20,.9)'; x.lineCap = x.lineJoin = 'round';
    for (let k = 0; k < ids.length - 1; k++) { x.lineWidth = faceW * 0.017 * (1 - k / ids.length * 0.75); x.beginPath(); x.moveTo(...at(ids[k])); x.lineTo(...at(ids[k + 1])); x.stroke(); }
    if (look.liner === 2) { const [ox, oy] = at(outer), [bx, by] = at(brow); x.lineWidth = faceW * 0.013; x.beginPath(); x.moveTo(ox, oy); x.lineTo(ox + (bx - ox) * 0.55, oy + (by - oy) * 0.4); x.stroke(); }
  }
}
const face = l => `<svg viewBox="0 0 200 200" role="img" aria-label="Illustrated face with your look"><rect width="200" height="200" fill="#f3dfe6"/><path d="M36 200q-6-160 64-164 70 4 64 164z" fill="#4a2d1c"/><path d="M84 138h32v40q-16 12-32 0z" fill="#d9a47c"/><path d="M40 200q8-34 60-36 52 2 60 36z" fill="#c95c82"/><path d="M58 88q0-50 42-50t42 50q0 62-42 68-42-6-42-68z" fill="#e8b892"/><path d="M56 92q4-48 44-54 40 6 44 54-12-28-42-38-34 8-46 38z" fill="#4a2d1c"/>${l.blush ? `<circle cx="72" cy="114" r="14" fill="${l.blush}" opacity=".5"/><circle cx="128" cy="114" r="14" fill="${l.blush}" opacity=".5"/>` : ''}<path d="M70 84q10-7 20-1M110 83q10-6 20 1" fill="none" stroke="#4a2d1c" stroke-width="3.5" stroke-linecap="round"/>${[80, 120].map(c => `<ellipse cx="${c}" cy="97" rx="10" ry="6.5" fill="#fff"/><circle cx="${c}" cy="97" r="5" fill="#4a2d1c"/><circle cx="${c + 1.5}" cy="95" r="1.6" fill="#fff"/>`).join('')}${l.liner ? `<path d="M69 98q10-13 22-2M131 98q-10-13-22-2" fill="none" stroke="#16121a" stroke-width="3.4" stroke-linecap="round"/>` : ''}${l.liner === 2 ? '<path d="M69 98l-9-8M131 98l9-8" stroke="#16121a" stroke-width="3.2" stroke-linecap="round"/>' : ''}<path d="M100 100l-5 17q5 4 10 0" fill="none" stroke="#c98f68" stroke-width="2.6" stroke-linecap="round"/><path d="M84 131q8-7 16-2 8-5 16 2-7 11-16 11t-16-11z" fill="${l.lips || '#c98a7c'}"/><path d="M86 132q14 5 28 0" fill="none" stroke="rgba(60,10,20,.5)" stroke-width="1.6"/></svg>`;

export function makeupMirror() {
  const pick = { lips: 2, blush: 1, liner: 1 }, look = () => ({ lips: M.lips[pick.lips][1], blush: M.blush[pick.blush][1], liner: M.liner[pick.liner][1] });
  let mode = 'illustration', stream = null, raf = 0, dead = false, busy = false, seen = false, lastT = -1;
  const video = h('video', { playsinline: true, muted: true, autoplay: true, 'aria-hidden': 'true' }); video.muted = true;
  const cv = h('canvas', { width: 640, height: 480, role: 'img', 'aria-label': 'Mirror' }), x = cv.getContext('2d');
  const view = h('div.mirror'), status = h('p.muted.small', { role: 'status' }), panel = h('div.stack');
  const off = () => { cancelAnimationFrame(raf); stream?.getTracks().forEach(t => t.stop()); stream = null; video.srcObject = null; };
  async function start() {
    if (busy) return; busy = true; draw(); status.textContent = 'Asking for the camera…';
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('No camera');
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 960 } }, audio: false });
      if (dead) return s.getTracks().forEach(t => t.stop());
      stream = s; video.srcObject = s; await video.play?.().catch(() => {}); status.textContent = 'Loading the face model, about 4 MB…';
      await landmarker(); if (dead) return off();
      mode = 'camera'; busy = false; seen = false; draw(); status.textContent = 'Look at the camera. Nothing is recorded or sent.'; loop();
      track('virtual_tryon', { mode, ...names() }); reward();
    } catch (e) { off(); mode = 'illustration'; busy = false; draw(); status.textContent = 'The camera mirror is not available, so here is an illustrated one.'; track('experience_interact', { feature: 'makeup_mirror', action: 'camera_unavailable' }); }
  }
  function loop() {
    if (dead || mode !== 'camera') return; raf = requestAnimationFrame(loop);
    if (!video.videoWidth || video.currentTime === lastT) return; lastT = video.currentTime;
    if (cv.width !== video.videoWidth) { cv.width = video.videoWidth; cv.height = video.videoHeight; }
    x.drawImage(video, 0, 0, cv.width, cv.height);
    let r; try { r = vision.detectForVideo(video, performance.now()); } catch { return; }
    const f = r?.faceLandmarks?.[0];
    if (f) { if (!seen) { seen = true; status.textContent = 'Found you.'; } paintFace(x, f.map(p => [p.x * cv.width, p.y * cv.height]), look()); }
  }
  const names = () => ({ lips: M.lips[pick.lips][0], blush: M.blush[pick.blush][0], liner: M.liner[pick.liner][0] });
  const reward = () => { if (oncePerDay('makeup')) earn(RULES.points.makeup, 'virtual_tryon'); };
  function choose(k, i) { pick[k] = i; track('virtual_tryon', { mode, ...names() }); reward(); draw(); }
  async function photo() {
    const img = mode === 'camera' ? cv : await svgImage(face(look()), 900, 900);
    openPoster(frameCanvas({ title: 'My Glow Lab look', sub: Object.values(names()).filter(n => n !== 'None').join(', ') || 'Bare and brilliant', theme: 'party', draw: (g, r) => { const w = img.width, hh = img.height, s = Math.max(r.w / w, r.h / hh); g.save(); g.translate(r.x + r.w / 2, r.y + r.h / 2); if (mode === 'camera') g.scale(-1, 1); g.drawImage(img, -w * s / 2, -hh * s / 2, w * s, hh * s); g.restore(); } }), { contentType: 'makeup', title: 'Your look', name: 'go-for-it-makeup.png' });
  }
  const sw = (k, list, label) => h('div.swatchRow', h('span', label), h('div.row', list.map(([n, c], i) => c && typeof c === 'string' ? h('button.swatch', { ev: 'virtual_tryon', 'aria-label': `${label} ${n}`, title: n, 'aria-pressed': String(pick[k] === i), style: { background: c }, onclick: () => choose(k, i) }) : h('button.chip.mini', { ev: 'virtual_tryon', 'aria-pressed': String(pick[k] === i), onclick: () => choose(k, i) }, n))));
  function draw() {
    view.replaceChildren(mode === 'camera' ? cv : h('div', { html: face(look()) }));
    view.classList.toggle('cam', mode === 'camera');
    const p = product(M.product);
    panel.replaceChildren(
      mode === 'camera' ? h('div', h('button.btn.ghost', { onclick: () => { off(); mode = 'illustration'; status.textContent = 'Camera off.'; draw(); } }, 'Turn the camera off')) : h('div.fit', h('b', 'Try it on your own face'), h('p.small', 'The camera starts only if you press the button. Your face is processed in this browser: no picture is saved or sent.'), h('div', h('button.btn', { ev: 'virtual_tryon', disabled: busy, onclick: start }, busy ? 'Starting…' : 'I agree, turn the camera on'))),
      status, sw('lips', M.lips, 'Lips'), sw('blush', M.blush, 'Blush'), sw('liner', M.liner, 'Liner'),
      h('div.row', h('button.btn', { ev: 'add_to_cart', disabled: !look().lips, onclick: () => { addLine({ id: p.id, name: p.name, shop: p.shop, price: p.price, art: p.art, colors: [look().lips, '#e7c27a'], option: names().lips, type: 'product' }, { source_feature: 'makeup_mirror' }); toast(`${p.name} is in your bag`, '💄'); } }, look().lips ? `Add ${names().lips} lip tint, ${money(p.price)}` : 'Choose a lip colour'), h('button.btn.ghost', { ev: 'experience_interact', onclick: () => { track('experience_interact', { feature: 'makeup_mirror', action: 'photo' }); photo(); } }, 'Take a photo')));
  }
  draw();
  const el = h('section', h('h2', 'Make-up mirror'), h('div.maker', view, panel)); el.stop = () => { dead = true; off(); };
  return el;
}
