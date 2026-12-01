// Make-up mirror: MediaPipe Face Landmarker on the webcam after consent, illustrated face otherwise. One painter for both.
import { h, money, toast, reduced } from './dom.js';
import { MAKEUP as M, RULES } from '../data.js';
import { product, addLine, addProduct } from '../cart.js';
import { bundle } from './products.js';
import { quiz } from './quiz.js';
import { track } from '../tracking.js';
import { theme } from '../context.js';
import { earn } from '../loyalty.js';
import { oncePerDay } from '../state.js';
import { frameCanvas, openPoster } from './poster.js';
import { paintFace, facePoints, drawFace, drawFringe, drawTool } from './facepaint.js';

const CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14', MODEL = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';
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
// nearest foundation shades to a colour, in a perceptual space
const lab = ([r, g, b]) => { const f = v => { v /= 255; return v > 0.04045 ? Math.pow((v + 0.055) / 1.055, 2.4) : v / 12.92; }, R = f(r), G = f(g), B = f(b), c = t => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116, X = c((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047), Y = c(0.2126 * R + 0.7152 * G + 0.0722 * B), Z = c((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883); return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)]; };
const hex = h2 => [1, 3, 5].map(i => parseInt(h2.slice(i, i + 2), 16));
export function nearest(rgb, n = 3) { const a = lab(rgb); return M.items.foundation.shades.map((s, i) => ({ i, d: Math.hypot(...lab(hex(s[1])).map((v, k) => v - a[k])) })).sort((p, q) => p.d - q.d).slice(0, n).map(x => x.i); }
export function quizShades({ depth, under, sun }) { const base = Math.min(11, +depth + Math.min(2, +sun)); return M.items.foundation.shades.map((s, i) => ({ i, d: Math.abs(i - base) + (s[2] === under ? 0 : 1.4) })).sort((p, q) => p.d - q.d).slice(0, 3).map(x => x.i); }

export function makeupMirror() {
  const W = 640, H = 720, look = { coverage: 0.55, blend: 0, spots: [] };
  Object.entries(M.defaults).forEach(([k, v]) => { look[k] = v; });
  let mode = 'illustration', stream = null, raf = 0, dead = false, busy = false, seen = false, lastT = -1, tab = 'base', type = 'foundation', split = 0, splitSeen = false, tool = null, P = facePoints(W, H), rawSkin = null, tut = -1, applied = null;
  const video = h('video', { playsinline: true, muted: true, autoplay: true, 'aria-hidden': 'true' }); video.muted = true;
  const cv = h('canvas', { width: W, height: H, role: 'img', 'aria-label': 'Mirror with your make-up' }), x = cv.getContext('2d', { willReadFrequently: true });
  const view = h('div.mirror.mirror2', cv), status = h('p.muted.small', { role: 'status' }), panel = h('div.stack'), under = h('div.stack');
  const off = () => { stream?.getTracks().forEach(t => t.stop()); stream = null; video.srcObject = null; };
  const reward = () => { if (oncePerDay('makeup')) earn(RULES.points.makeup, 'virtual_tryon'); };
  async function start() {
    if (busy) return; busy = true; draw(); status.textContent = 'Asking for the camera…';
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('No camera');
      const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 960 } }, audio: false });
      if (dead) return s.getTracks().forEach(t => t.stop());
      stream = s; video.srcObject = s; await video.play?.().catch(() => {}); status.textContent = 'Loading the face model, about 4 MB…';
      await landmarker(); if (dead) return off();
      mode = 'camera'; busy = false; seen = false; draw(); status.textContent = 'Look at the camera. Nothing is recorded or sent.';
      track('virtual_tryon', { mode, product_type: 'mirror', shade: '', finish: '' }); reward();
    } catch { off(); mode = 'illustration'; busy = false; draw(); status.textContent = 'The camera mirror is not available, so here is an illustrated one.'; track('experience_interact', { feature: 'makeup_mirror', action: 'camera_unavailable' }); }
  }
  function frame(t) {
    let pts = null;
    if (mode === 'camera') {
      if (!video.videoWidth) return;
      if (cv.width !== video.videoWidth) { cv.width = video.videoWidth; cv.height = video.videoHeight; }
      x.drawImage(video, 0, 0, cv.width, cv.height);
      if (video.currentTime !== lastT) { lastT = video.currentTime; try { const f = vision.detectForVideo(video, performance.now())?.faceLandmarks?.[0]; P = f ? f.map(p => [p.x * cv.width, p.y * cv.height]) : null; } catch { P = null; } }
      if (P && !seen) { seen = true; status.textContent = 'Found you.'; }
      pts = P;
    } else { if (cv.width !== W) { cv.width = W; cv.height = H; } if (!P || P.length < 400) P = facePoints(W, H); drawFace(x, W, H, P); pts = P; }
    if (!pts) return;
    if (mode === 'camera') sample(pts);
    x.save(); if (split > 0) { x.beginPath(); if (mode === 'camera') x.rect(0, 0, cv.width * (1 - split), cv.height); else x.rect(cv.width * split, 0, cv.width, cv.height); x.clip(); }
    paintFace(x, pts, look, t); if (mode !== 'camera') drawFringe(x, W, H); x.restore();
    if (split > 0) { const sx = mode === 'camera' ? cv.width * (1 - split) : cv.width * split; x.fillStyle = '#fff'; x.fillRect(sx - 2, 0, 4, cv.height); }
    if (tool) { const k = (t - tool.t0) / 1200; if (k >= 1) tool = null; else drawTool(x, pts, tool.kind, k); }
  }
  function loop(t) { if (dead) return; raf = requestAnimationFrame(loop); if (!cv.isConnected) return; const b = cv.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) return; frame(performance.now()); }
  // colour of the bare skin, read locally from three small areas; nothing is kept
  function sample(pts) { try { const get = i => { const [a, b] = pts[i], d = x.getImageData(Math.max(0, a - 4), Math.max(0, b - 4), 9, 9).data; let r = 0, g = 0, l = 0; for (let k = 0; k < d.length; k += 4) { r += d[k]; g += d[k + 1]; l += d[k + 2]; } const n = d.length / 4; return [r / n, g / n, l / n]; }; const s = [get(205), get(425), get(151) || get(10)]; rawSkin = [0, 1, 2].map(k => s.reduce((a, v) => a + v[k], 0) / 3); } catch { rawSkin = null; } }
  const finish = (k, i) => M.items[k].finishes?.[0] && look[k]?.[1] ? look[k][1] : M.items[k].finishes?.[0];
  function set(k, i, fin) {
    const it = M.items[k], same = look[k] && look[k][0] === i && !fin;
    if (same && !['blender', 'spray'].includes(k)) delete look[k];
    else look[k] = [i, fin || finish(k, i)];
    if (k === 'foundation' && look.foundation && !same) look.blend = look.blender ? 1 : 0;
    if (k === 'blender') { if (!look.foundation) toast('Put some foundation on first', '🧽'); else { look.blend = 0; blendIn(); } }
    if (k === 'lips') delete look.balm; if (k === 'balm') { delete look.lips; delete look.gloss; }
    applied = null;
    tool = reduced() ? null : { kind: k, t0: performance.now() };
    const s = it.shades[i]; track('virtual_tryon', { mode, product_type: k, shade: s[0], finish: look[k]?.[1] || s[2] || '' }); reward(); draw();
  }
  function blendIn() { const go = () => { if (dead) return; look.blend = Math.min(1, look.blend + 0.06); if (look.blend < 1) setTimeout(go, 50); }; if (reduced()) look.blend = 1; else go(); }
  function applyLook(id) {
    const L = M.looks[id]; for (const k of Object.keys(M.items)) delete look[k];
    Object.entries(L.set).forEach(([k, v]) => { look[k] = v.length > 1 ? [...v] : [v[0], M.items[k].finishes?.[0]]; }); look.blend = L.set.blender ? 1 : 0; look.spots = []; applied = id;
    tool = reduced() ? null : { kind: 'spray', t0: performance.now() }; track('look_applied', { look_name: id, items: Object.keys(L.set).length }); reward(); draw();
  }
  const worn = () => M.order.concat('balm').filter(k => look[k] && M.items[k]);
  const buyable = () => [...new Map(worn().map(k => [M.items[k].product, k])).entries()].map(([id, k]) => [product(id), k]).filter(q => q[0]);
  const shadeOf = k => { const s = M.items[k].shades[look[k][0]]; return [s[0], look[k][1]].filter(Boolean).join(', '); };
  function addLook() {
    const list = buyable(); if (!list.length) return;
    const b = bundle('glow-lab', 'look_' + (applied || 'mine') + '_' + list.map(q => q[0].id).join('-'), applied ? `${M.looks[applied].name} look` : 'My full look', list.map(q => q[0]), M.bundlePct);
    b.option = list.map(q => shadeOf(q[1])).join('; ').slice(0, 120); addLine(b, { source_feature: 'makeup_mirror', look_name: applied || 'custom' }); toast('The full look is in your bag', '💄');
  }
  async function photo() {
    const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; c.getContext('2d').drawImage(cv, 0, 0);
    openPoster(frameCanvas({ title: applied ? M.looks[applied].name : 'My Glow Lab look', sub: worn().slice(0, 5).map(k => M.items[k].name).join(', ') || 'Bare and brilliant', theme: 'party', draw: (g, r) => { const s = Math.max(r.w / c.width, r.h / c.height); g.save(); g.translate(r.x + r.w / 2, r.y + r.h / 2); if (mode === 'camera') g.scale(-1, 1); g.drawImage(c, -c.width * s / 2, -c.height * s / 2, c.width * s, c.height * s); g.restore(); } }), { contentType: 'makeup', title: 'Your look', name: 'go-for-it-makeup.png' });
  }
  const result = h('div.row');
  function offerShades(list, method) { track('shade_match', { method, shades: list.map(i => M.items.foundation.shades[i][0]).join(',') }); result.replaceChildren(h('b', 'Closest to you: '), ...list.map(i => h('button.chip', { ev: 'virtual_tryon', onclick: () => { type = 'foundation'; tab = 'base'; set('foundation', i); } }, h('i.dot', { style: { background: M.items.foundation.shades[i][1] } }), M.items.foundation.shades[i][0]))); }
  function finder() {
    return h('details.redeem', h('summary', 'Shade finder'), h('p.small', 'With the camera on, the colour of your skin is read here and forgotten at once. Without it, three questions do the job.'),
      h('div.row', h('button.chip', { ev: 'shade_match', disabled: mode !== 'camera', onclick: () => { if (!rawSkin) return toast('Look at the camera in good light', '💡'); offerShades(nearest(rawSkin), 'camera'); } }, mode === 'camera' ? 'Match with the camera' : 'Camera is off')),
      quiz(M.shadeQuiz, (a, again) => { offerShades(quizShades(a), 'quiz'); return [h('p', 'Three shades are waiting below.'), h('button.linkbtn', { onclick: again }, 'Start again')]; }, { ev: 'shade_match' }), result);
  }
  const find = finder();
  function draw() {
    view.classList.toggle('cam', mode === 'camera');
    const T = M.tabs.find(q => q[0] === tab), it = M.items[type], cur = look[type], p = product(it.product);
    panel.replaceChildren(
      mode === 'camera' ? h('div', h('button.btn.ghost', { onclick: () => { off(); mode = 'illustration'; P = null; status.textContent = 'Camera off.'; draw(); } }, 'Turn the camera off')) : h('div.fit', h('b', 'Try it on your own face'), h('p.small', 'The camera starts only if you press the button. Your face is processed in this browser: no picture is saved or sent.'), h('div', h('button.btn', { ev: 'virtual_tryon', disabled: busy, onclick: start }, busy ? 'Starting…' : 'I agree, turn the camera on'))),
      status,
      h('div.row', Object.entries(M.looks).sort((a, b) => theme()?.phase === 'newyear' ? (b[0] === 'nye_glitter') - (a[0] === 'nye_glitter') : 0).map(([id, L]) => h('button.chip', { ev: 'look_applied', 'aria-pressed': String(applied === id), onclick: () => applyLook(id) }, L.name))),
      h('div.row', { role: 'group', 'aria-label': 'Part of the face' }, M.tabs.map(([id, l, list]) => h('button.chip.mini', { 'aria-pressed': String(tab === id), onclick: () => { tab = id; type = list[0]; draw(); } }, l))),
      h('div.row', T[2].map(k => h('button.chip.mini', { 'aria-pressed': String(type === k), onclick: () => { type = k; draw(); } }, M.items[k].name, look[k] ? ' ✓' : ''))),
      h('div.fit', h('b', it.name), h('p.small', it.tip),
        h('div.row', it.shades.map(([n, c, fin], i) => h('button.swatch' + (fin === 'glitter' ? '.glit' : fin === 'satin' ? '.sat' : ''), { ev: 'virtual_tryon', title: n, 'aria-label': `${it.name} ${n}${fin ? ', ' + fin : ''}`, 'aria-pressed': String(cur?.[0] === i), style: { background: c }, onclick: () => set(type, i) }))),
        cur && h('p.small', it.shades[cur[0]].filter((v, i) => i !== 1 && v).join(', ')),
        it.finishes && h('div.row', it.finishes.map(f => h('button.chip.mini', { 'aria-pressed': String(cur?.[1] === f), onclick: () => set(type, cur?.[0] ?? 0, f) }, f))),
        it.coverage && h('label', 'Coverage ', h('input', { type: 'range', min: 0.2, max: 1, step: 0.05, value: look.coverage, oninput: e => { look.coverage = +e.target.value; } })),
        type === 'foundation' && look.foundation && look.blend < 1 && h('p.small', 'It is in stripes: press the Beauty blender to melt the edges.'),
        type === 'concealer' && h('div.row', h('span.small', 'Tap the mirror to place it.'), h('button.linkbtn', { onclick: () => { look.spots = []; draw(); } }, 'Clear points')),
        h('button.chip', { ev: 'add_to_cart', disabled: !cur, onclick: () => { addProduct(p, shadeOf(type), { source_feature: 'makeup_mirror' }); toast(`${p.name} is in your bag`, '🛍️'); } }, cur ? `Add ${p.name}, ${money(p.price)}` : 'Choose a shade')),
      find);
    const list = buyable(), full = +(list.reduce((s, q) => s + q[0].price, 0) * (1 - M.bundlePct / 100)).toFixed(2);
    under.replaceChildren(h('label', 'Before and after ', h('input', { type: 'range', min: 0, max: 1, step: 0.01, value: split, 'aria-label': 'Before and after', oninput: e => { split = +e.target.value; if (!splitSeen && split > 0) { splitSeen = true; track('before_after_view', {}); } } })),
      h('div.row', h('button.btn', { ev: 'add_to_cart', disabled: list.length < 2, onclick: addLook }, list.length < 2 ? 'Wear two products or more' : `Add full look to cart, ${money(full)}`), h('button.btn.ghost', { onclick: () => { for (const k of Object.keys(M.items)) delete look[k]; look.spots = []; look.blend = 0; applied = null; draw(); } }, 'Remove all'), h('button.btn.ghost', { ev: 'experience_interact', onclick: () => { track('experience_interact', { feature: 'makeup_mirror', action: 'photo' }); photo(); } }, 'Take a photo')),
      tutorial());
  }
  function tutorial() {
    if (tut < 0) return h('button.chip', { ev: 'experience_interact', onclick: () => { tut = 0; step(); track('experience_interact', { feature: 'makeup_mirror', action: 'tutorial' }); } }, 'Show me the right order');
    const k = M.order[tut]; return h('div.fit', { role: 'status' }, h('b', `Step ${tut + 1} of ${M.order.length}: ${M.items[k].name}`), h('p.small', M.items[k].tip), h('div.row', tut > 0 && h('button.chip.mini', { onclick: () => { tut--; step(); } }, 'Back'), h('button.chip.mini', { onclick: () => { tut = tut + 1 < M.order.length ? tut + 1 : -1; tut < 0 ? draw() : step(); } }, tut + 1 < M.order.length ? 'Next step' : 'Done'), h('button.linkbtn', { onclick: () => { tut = -1; draw(); } }, 'Close')));
  }
  function step() { type = M.order[tut]; tab = M.tabs.find(q => q[2].includes(type))[0]; draw(); }
  cv.addEventListener('pointerdown', e => {
    if (type !== 'concealer' || !P) return; const r = cv.getBoundingClientRect(); let px = (e.clientX - r.left) / r.width * cv.width; const py = (e.clientY - r.top) / r.height * cv.height; if (mode === 'camera') px = cv.width - px;
    const u = (px - P[234][0]) / (P[454][0] - P[234][0]), v = (py - P[10][1]) / (P[152][1] - P[10][1]); if (u < 0 || u > 1 || v < 0 || v > 1) return;
    look.spots = [...look.spots, [u, v]].slice(-8); if (!look.concealer) set('concealer', 0); else track('virtual_tryon', { mode, product_type: 'concealer', shade: shadeOf('concealer'), finish: 'spot' });
  });
  draw(); raf = requestAnimationFrame(loop);
  const el = h('section', h('h2', 'Make-up mirror'), h('div.maker', h('div.stack', view, under), panel));
  el.stop = () => { dead = true; cancelAnimationFrame(raf); off(); };
  return el;
}
