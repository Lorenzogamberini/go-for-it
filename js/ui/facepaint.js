// Draws make-up on face landmarks given in pixels (MediaPipe numbering). The same code paints the webcam and the illustrated face.
import { MAKEUP as M } from '../data.js';
export const OVAL = [10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109];
export const LIPS_OUT = [61,146,91,181,84,17,314,405,321,375,291,409,270,269,267,0,37,39,40,185], LIPS_IN = [78,95,88,178,87,14,317,402,318,324,308,415,310,311,312,13,82,81,80,191];
export const EYES = [ // outer → inner; `out` is the outward direction on the screen
  { up: [33,246,161,160,159,158,157,173,133], low: [33,7,163,144,145,153,154,155,133], crease: [226,247,30,29,27,28,56,190,133], brow: [70,63,105,66,107], browLow: [46,53,52,65,55], iris: 468, ring: 469, tail: 46 },
  { up: [263,466,388,387,386,385,384,398,362], low: [263,249,390,373,374,380,381,382,362], crease: [446,467,260,259,257,258,286,414,362], brow: [300,293,334,296,336], browLow: [276,283,282,295,285], iris: 473, ring: 474, tail: 276 } ];
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
const shade = (type, pick) => M.items[type].shades[pick[0]];

export function paintFace(x, P, look, t = 0) {
  const at = i => P[i], trace = (ids, close = true) => { ids.forEach((i, k) => k ? x.lineTo(...at(i)) : x.moveTo(...at(i))); if (close) x.closePath(); };
  const fw = Math.hypot(at(454)[0] - at(234)[0], at(454)[1] - at(234)[1]), eyeHole = () => EYES.forEach(e => { const l = [...e.up, ...[...e.low].reverse()]; trace(l); });
  const soft = (cx, cy, rx, ry, c, a, rot = 0) => { x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(1, ry / rx); const g = x.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, rgba(c, a)); g.addColorStop(0.55, rgba(c, a * 0.5)); g.addColorStop(1, rgba(c, 0)); x.fillStyle = g; x.beginPath(); x.arc(0, 0, rx, 0, 7); x.fill(); x.restore(); };
  const roll = Math.atan2(at(263)[1] - at(33)[1], at(263)[0] - at(33)[0]);
  if (look.primer) { x.save(); x.beginPath(); trace(OVAL); eyeHole(); x.globalAlpha = 0.1; x.fillStyle = '#fff3ea'; x.fill('evenodd'); x.restore(); }
  if (look.foundation) {
    const [, c] = shade('foundation', look.foundation), cov = (look.coverage ?? 0.5) * 0.72, blend = look.blend ?? 0;
    x.save(); x.beginPath(); trace(OVAL); eyeHole(); trace(LIPS_OUT); x.clip('evenodd');
    const ys = OVAL.map(i => at(i)[1]), top = Math.min(...ys), bot = Math.max(...ys), hh = bot - top;
    x.fillStyle = rgba(c, cov * blend); x.fillRect(0, top - 10, 9999, hh + 20);                // even layer, grows while blending
    if (blend < 1) for (let k = 0; k < 7; k++) { const y = top + hh * (0.1 + k * 0.13); x.fillStyle = rgba(c, Math.min(0.95, cov * 1.35) * (1 - blend)); x.save(); x.translate(at(1)[0], y); x.rotate(roll + (k % 2 ? 0.16 : -0.14)); const len = fw * (0.4 - Math.abs(k - 3) * 0.04); x.beginPath(); x.roundRect(-len, -hh * 0.032, len * 2, hh * 0.064, hh * 0.03); x.fill(); x.restore(); }
    if (look.foundation[1] === 'luminous' && blend > 0.2) { x.globalCompositeOperation = 'screen'; soft(...at(10).map((v, i) => i ? v + hh * 0.12 : v), fw * 0.22, fw * 0.09, '#fff2dc', 0.24 * blend, roll); soft(...at(205), fw * 0.14, fw * 0.1, '#fff2dc', 0.2 * blend); soft(...at(425), fw * 0.14, fw * 0.1, '#fff2dc', 0.2 * blend); }
    x.restore();
  }
  if (look.concealer) { const c = shade('concealer', look.concealer)[1]; for (const [u, v] of look.spots || []) { const px = at(234)[0] + (at(454)[0] - at(234)[0]) * u - 0, py = at(10)[1] + (at(152)[1] - at(10)[1]) * v; soft(px, py, fw * 0.055, fw * 0.045, c, 0.85); } if (!(look.spots || []).length) for (const e of EYES) { const a = at(e.low[2]), b = at(e.low[6]); soft((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + fw * 0.045, fw * 0.11, fw * 0.035, c, 0.55, roll); } }
  if (look.powder) { x.save(); x.beginPath(); trace(OVAL); eyeHole(); trace(LIPS_OUT); x.globalAlpha = 0.1; x.fillStyle = '#f4e2cf'; x.fill('evenodd'); x.restore(); }
  if (look.bronzer) { const c = shade('bronzer', look.bronzer)[1]; x.save(); x.globalCompositeOperation = 'multiply'; for (const [i, s] of [[123, 1], [352, -1]]) soft(...at(i), fw * 0.17, fw * 0.06, c, 0.5, roll + s * -0.6); soft(...at(172), fw * 0.1, fw * 0.05, c, 0.3); soft(...at(397), fw * 0.1, fw * 0.05, c, 0.3); x.restore(); }
  if (look.blush) { const c = shade('blush', look.blush)[1]; for (const i of [205, 425]) soft(...at(i), fw * 0.15, fw * 0.12, c, 0.5); }
  if (look.highlighter) { const c = shade('highlighter', look.highlighter)[1], g = 0.5 + 0.2 * Math.sin(t / 500 + at(1)[0] / 30); x.save(); x.globalCompositeOperation = 'screen'; for (const [i, s] of [[116, 1], [345, -1]]) soft(...at(i), fw * 0.11, fw * 0.035, c, g, roll + s * -0.5); soft(...at(6), fw * 0.03, fw * 0.11, c, g * 0.8); soft(at(0)[0], at(0)[1] - fw * 0.02, fw * 0.035, fw * 0.018, c, g * 0.8); x.restore(); }
  if (look.brows) {
    const [, c] = shade('brows', look.brows), kind = look.brows[1]; x.lineCap = 'round';
    for (const e of EYES) for (let k = 0; k < 22; k++) { const u = k / 21 * (e.brow.length - 1), a = Math.floor(u), f = u - a, A = e.brow, B = e.browLow, mix = (L) => { const p = at(L[a]), q = at(L[Math.min(a + 1, L.length - 1)]); return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; }, hi = mix(A), lo = mix(B), lift = kind === 'arched' ? Math.sin(k / 21 * Math.PI) * fw * 0.018 : 0; x.strokeStyle = rgba(c, kind === 'bold' ? 0.85 : 0.6); x.lineWidth = fw * (kind === 'bold' ? 0.016 : 0.01); x.beginPath(); x.moveTo(lo[0], lo[1] - lift * 0.6); x.quadraticCurveTo((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2 - lift, hi[0] + (at(e.tail)[0] - lo[0]) * 0.06, hi[1] - lift); x.stroke(); }
  }
  if (look.shadow) {
    const [, c, fin] = shade('shadow', look.shadow);
    EYES.forEach((e, n) => {
      const lid = [...e.up, ...[...e.crease].reverse()], mid = at(e.up[4]), cr = at(e.crease[4]);
      x.save(); x.beginPath(); trace(lid); x.clip(); x.fillStyle = rgba(c, fin === 'matte' ? 0.62 : 0.7); x.fillRect(0, 0, 9999, 9999);
      if (fin !== 'matte') { x.globalCompositeOperation = 'screen'; soft((mid[0] + cr[0]) / 2, (mid[1] + cr[1]) / 2, fw * 0.06, fw * 0.03, '#ffffff', fin === 'satin' ? 0.4 : 0.3); }
      x.restore(); soft((mid[0] + cr[0]) / 2, (mid[1] + cr[1]) / 2 - fw * 0.012, fw * 0.12, fw * 0.055, c, 0.38, roll);    // soft edge
      if (fin === 'glitter') for (let k = 0; k < 34; k++) { const u = (k * 0.618 + n * 0.3) % 1, v = (k * 0.414) % 1, i = Math.min(e.up.length - 2, Math.floor(u * (e.up.length - 1))), f = u * (e.up.length - 1) - i, a = at(e.up[i]), b = at(e.up[i + 1]), ca = at(e.crease[i]), cb = at(e.crease[i + 1]), lo = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], hi = [ca[0] + (cb[0] - ca[0]) * f, ca[1] + (cb[1] - ca[1]) * f], tw = Math.max(0, Math.sin(t / 260 + k * 2.1 + at(1)[0] * 0.12)); x.fillStyle = `rgba(255,255,255,${0.15 + tw * 0.85})`; const px = lo[0] + (hi[0] - lo[0]) * v * 1.15, py = lo[1] + (hi[1] - lo[1]) * v * 1.15, s = fw * (0.003 + tw * 0.005); x.beginPath(); x.moveTo(px, py - s * 2); x.lineTo(px + s * 0.6, py); x.lineTo(px, py + s * 2); x.lineTo(px - s * 0.6, py); x.closePath(); x.moveTo(px - s * 2, py); x.lineTo(px, py + s * 0.6); x.lineTo(px + s * 2, py); x.lineTo(px, py - s * 0.6); x.fill(); }
    });
  }
  if (look.lenses) { const c = shade('lenses', look.lenses)[1]; for (const e of EYES) { const [cx, cy] = at(e.iris), r = Math.max(2, [0, 1, 2, 3].reduce((s, k) => s + Math.hypot(at(e.ring + k)[0] - cx, at(e.ring + k)[1] - cy), 0) / 4); x.save(); x.beginPath(); trace([...e.up, ...[...e.low].reverse()]); x.clip(); const g = x.createRadialGradient(cx, cy, r * 0.3, cx, cy, r); g.addColorStop(0, rgba(c, 0.2)); g.addColorStop(0.6, rgba(c, 0.78)); g.addColorStop(1, rgba(c, 0.55)); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.strokeStyle = 'rgba(20,20,30,.55)'; x.lineWidth = r * 0.1; x.stroke(); x.fillStyle = 'rgba(12,10,16,.92)'; x.beginPath(); x.arc(cx, cy, r * 0.38, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.arc(cx + r * 0.3, cy - r * 0.3, r * 0.16, 0, 7); x.fill(); x.restore(); } }
  x.lineCap = x.lineJoin = 'round';
  if (look.liner) { const [, c] = shade('liner', look.liner), kind = look.liner[1]; for (const e of EYES) { x.strokeStyle = rgba(c, 0.94); for (let k = 0; k < e.up.length - 1; k++) { x.lineWidth = fw * 0.018 * (1 - k / e.up.length * 0.75); x.beginPath(); x.moveTo(...at(e.up[k])); x.lineTo(...at(e.up[k + 1])); x.stroke(); } const [ox, oy] = at(e.up[0]), [bx, by] = at(e.tail); if (kind !== 'classic') { x.lineWidth = fw * 0.014; x.beginPath(); x.moveTo(ox, oy); x.lineTo(ox + (bx - ox) * 0.55, oy + (by - oy) * 0.42); x.stroke(); } if (kind === 'graphic') { x.lineWidth = fw * 0.009; x.beginPath(); trace(e.crease.slice(1, 7), false); x.stroke(); } } }
  if (look.kohl) { const c = shade('kohl', look.kohl)[1]; x.strokeStyle = rgba(c, 0.7); x.lineWidth = fw * 0.011; for (const e of EYES) { x.beginPath(); trace(e.low, false); x.stroke(); } }
  if (look.mascara || look.lashes || look.curler) {
    const m = look.mascara, f = look.lashes, curl = look.curler ? (look.curler[1] === 'heated' ? 1.6 : 1.25) : 0.75, len = fw * (0.034 + (m ? ({ volume: 0.016, lengthening: 0.034, waterproof: 0.02 }[m[1]] || 0.016) : 0) + (f ? (f[1] === 'dramatic' ? 0.045 : 0.018) : 0)), wide = fw * (0.0035 + (m ? ({ volume: 0.005, lengthening: 0.0015, waterproof: 0.003 }[m[1]] || 0.003) : 0) + (f ? 0.002 : 0)), c = m ? shade('mascara', m)[1] : f ? '#15111a' : '#3a2a20', n = f ? 24 : 16;
    EYES.forEach(e => { const cx = e.up.reduce((s, i) => s + at(i)[0], 0) / 9, dir = Math.sign(at(e.up[0])[0] - at(e.up[8])[0]); x.strokeStyle = rgba(c, 0.92); for (let k = 0; k < n; k++) { const u = k / (n - 1) * 8, i = Math.min(7, Math.floor(u)), q = u - i, a = at(e.up[i]), b = at(e.up[i + 1]), px = a[0] + (b[0] - a[0]) * q, py = a[1] + (b[1] - a[1]) * q, out = (px - cx) / fw * 3.2 + dir * 0.12, L = len * (1 - Math.abs(u / 8 - 0.38) * 0.5); x.lineWidth = wide; x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + out * L * 0.35, py - L * 0.35, px + out * L * 1.1, py - L * 0.72 * curl); x.stroke(); } });
  }
  if (look.lips || look.gloss || look.balm) {
    const c = look.lips ? shade('lips', look.lips)[1] : look.gloss ? shade('gloss', look.gloss)[1] : shade('balm', look.balm)[1], a = look.lips ? 0.72 : look.gloss ? 0.4 : 0.22;
    x.save(); x.globalCompositeOperation = 'multiply'; x.globalAlpha = a; x.fillStyle = c; x.beginPath(); trace(LIPS_OUT); trace(LIPS_IN); x.fill('evenodd'); x.restore();
    x.save(); x.globalAlpha = a * 0.28; x.fillStyle = c; x.beginPath(); trace(LIPS_OUT); trace(LIPS_IN); x.fill('evenodd'); x.restore();
    if (look.gloss || look.balm) { x.save(); x.beginPath(); trace(LIPS_OUT); trace(LIPS_IN); x.clip('evenodd'); x.globalCompositeOperation = 'screen'; const k = look.gloss ? 0.75 : 0.3; soft(at(17)[0] - fw * 0.02, at(17)[1] - fw * 0.022, fw * 0.07, fw * 0.016, look.gloss && look.gloss[0] === 2 ? '#ffe2a8' : '#ffffff', k); soft(at(37)[0], at(37)[1] + fw * 0.012, fw * 0.03, fw * 0.01, '#ffffff', k * 0.8); x.restore(); }
  }
  if (look.liplin) { x.strokeStyle = rgba(shade('liplin', look.liplin)[1], 0.75); x.lineWidth = fw * 0.009; x.beginPath(); trace(LIPS_OUT); x.stroke(); }
}

// ---------- an illustrated face that has the same landmarks ----------
export function facePoints(W, H) {
  const P = [], cx = W / 2, cy = H * 0.52, rx = W * 0.235, ry = H * 0.36, set = (i, a, b) => { P[i] = [a, b]; };
  OVAL.forEach((i, k) => { const a = -Math.PI / 2 + k / OVAL.length * Math.PI * 2, jaw = Math.sin(a) > 0 ? 1 - Math.sin(a) * 0.16 : 1; set(i, cx + Math.cos(a) * rx * jaw, cy + Math.sin(a) * ry); });
  EYES.forEach((e, n) => {
    const s = n ? 1 : -1, ex = cx + s * rx * 0.44, ey = cy - ry * 0.1, w = rx * 0.27, hh = ry * 0.062, line = (ids, f) => ids.forEach((i, k) => { const u = k / (ids.length - 1); set(i, ex + s * w * (1 - 2 * u), f(u)); });
    line(e.low, u => ey + Math.sin(u * Math.PI) * hh * 0.85 - (1 - u) * hh * 0.25); line(e.up, u => ey - Math.sin(u * Math.PI) * hh * 1.35 - (1 - u) * hh * 0.25); line(e.crease, u => ey - Math.sin(u * Math.PI) * hh * 2.5 - (1 - u) * hh * 0.7);
    set(e.crease[8], ex - s * w, ey); line(e.brow, u => ey - ry * 0.235 - Math.sin(u * Math.PI * 0.9) * ry * 0.04); line(e.browLow, u => ey - ry * 0.195 - Math.sin(u * Math.PI * 0.9) * ry * 0.03);
    set(e.iris, ex, ey - hh * 0.25); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; set(e.ring + k, ex + Math.cos(a) * hh * 1.15, ey - hh * 0.25 + Math.sin(a) * hh * 1.15); }
    set(n ? 425 : 205, cx + s * rx * 0.52, cy + ry * 0.24); set(n ? 345 : 116, cx + s * rx * 0.66, cy + ry * 0.08); set(n ? 352 : 123, cx + s * rx * 0.68, cy + ry * 0.25); set(n ? 397 : 172, P[n ? 397 : 172][0], P[n ? 397 : 172][1]);
  });
  // 46 / 276 are the outer end of the lower brow line: keep them
  const ly = cy + ry * 0.55, lw = rx * 0.36, lip = (ids, w, up, lo) => ids.forEach((i, k) => { const half = ids.length / 2; if (k <= half) { const u = k / half; set(i, cx - w + 2 * w * u, ly + Math.sin(u * Math.PI) * lo); } else { const u = (k - half) / half; set(i, cx + w - 2 * w * u, ly - Math.sin(u * Math.PI) * up * (1 - 0.22 * Math.exp(-Math.pow((u - 0.5) / 0.09, 2)))); } });
  lip(LIPS_OUT, lw, ry * 0.07, ry * 0.095); lip(LIPS_IN, lw * 0.82, ry * 0.006, ry * 0.008);
  set(1, cx, cy + ry * 0.24); set(6, cx, cy - ry * 0.02); set(10, cx, cy - ry);
  return P;
}
export function drawFringe(x, W, H) {
  const cx = W / 2;
  x.fillStyle = '#3d2617'; x.beginPath(); x.moveTo(cx - W * 0.25, H * 0.42); x.quadraticCurveTo(cx - W * 0.2, H * 0.12, cx + W * 0.02, H * 0.13); x.quadraticCurveTo(cx + W * 0.22, H * 0.14, cx + W * 0.25, H * 0.42); x.quadraticCurveTo(cx + W * 0.2, H * 0.26, cx + W * 0.06, H * 0.22); x.quadraticCurveTo(cx - W * 0.15, H * 0.24, cx - W * 0.25, H * 0.42); x.fill();
}
export function drawFace(x, W, H, P) {
  const cx = W / 2, at = i => P[i], tr = ids => { ids.forEach((i, k) => k ? x.lineTo(...at(i)) : x.moveTo(...at(i))); x.closePath(); };
  const bg = x.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#f6e2ea'); bg.addColorStop(1, '#e3cfe0'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
  x.fillStyle = '#3d2617'; x.beginPath(); x.ellipse(cx, H * 0.5, W * 0.315, H * 0.45, 0, 0, 7); x.fill(); x.fillRect(cx - W * 0.315, H * 0.5, W * 0.63, H * 0.5);
  x.fillStyle = '#d3a27c'; x.beginPath(); x.roundRect(cx - W * 0.085, H * 0.78, W * 0.17, H * 0.22, 20); x.fill(); x.fillStyle = '#8f1722'; x.beginPath(); x.ellipse(cx, H * 1.06, W * 0.33, H * 0.15, 0, 0, 7); x.fill();
  const sk = x.createRadialGradient(cx - W * 0.05, H * 0.4, 20, cx, H * 0.52, W * 0.33); sk.addColorStop(0, '#efc6a4'); sk.addColorStop(1, '#d8a781'); x.fillStyle = sk; x.beginPath(); tr(OVAL); x.fill();
  drawFringe(x, W, H);
  for (const e of EYES) { x.save(); x.fillStyle = '#fff'; x.beginPath(); tr([...e.up, ...[...e.low].reverse()]); x.fill(); x.clip(); const [a, b] = at(e.iris), r = Math.abs(at(e.ring)[0] - a); x.fillStyle = '#5b3a1f'; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); x.fillStyle = '#16100c'; x.beginPath(); x.arc(a, b, r * 0.42, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(a + r * 0.3, b - r * 0.3, r * 0.18, 0, 7); x.fill(); x.restore(); x.strokeStyle = 'rgba(70,40,25,.7)'; x.lineWidth = 2.4; x.beginPath(); e.up.forEach((i, k) => k ? x.lineTo(...at(i)) : x.moveTo(...at(i))); x.stroke(); x.strokeStyle = 'rgba(120,75,50,.35)'; x.lineWidth = 2; x.beginPath(); e.crease.slice(1, 8).forEach((i, k) => k ? x.lineTo(...at(i)) : x.moveTo(...at(i))); x.stroke(); x.strokeStyle = '#5c4029'; x.lineWidth = H * 0.014; x.lineCap = 'round'; x.beginPath(); e.brow.forEach((i, k) => { const q = [(at(i)[0] + at(e.browLow[k])[0]) / 2, (at(i)[1] + at(e.browLow[k])[1]) / 2]; k ? x.lineTo(...q) : x.moveTo(...q); }); x.globalAlpha = 0.55; x.stroke(); x.globalAlpha = 1; }
  x.strokeStyle = 'rgba(150,95,65,.6)'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx - 3, H * 0.5); x.quadraticCurveTo(cx - W * 0.03, H * 0.6, cx - W * 0.032, H * 0.615); x.quadraticCurveTo(cx, H * 0.638, cx + W * 0.032, H * 0.615); x.stroke();
  x.fillStyle = '#c98a7c'; x.beginPath(); tr(LIPS_OUT); x.fill(); x.strokeStyle = 'rgba(90,30,30,.5)'; x.lineWidth = 2; x.beginPath(); tr(LIPS_IN); x.stroke();
}
// ---------- tools passing over the face, for about a second ----------
export function drawTool(x, P, kind, k) {
  const at = i => P[i], fw = Math.hypot(at(454)[0] - at(234)[0], at(454)[1] - at(234)[1]), e = EYES[0], mid = at(e.up[4]), b = Math.sin(k * Math.PI * 6);
  x.save(); x.globalAlpha = Math.min(1, (1 - k) * 4);
  if (kind === 'mascara') { const i = Math.min(7, Math.floor(k * 8)), q = at(e.up[i]); x.translate(q[0], q[1] - fw * 0.02 + b * fw * 0.012); x.rotate(-0.35); x.fillStyle = '#15111a'; x.beginPath(); x.roundRect(-fw * 0.12, -fw * 0.013, fw * 0.15, fw * 0.026, 5); x.fill(); x.strokeStyle = '#15111a'; x.lineWidth = 2; for (let j = 0; j < 12; j++) { x.beginPath(); x.moveTo(-fw * 0.115 + j * fw * 0.012, -fw * 0.028); x.lineTo(-fw * 0.115 + j * fw * 0.012, fw * 0.028); x.stroke(); } x.fillStyle = '#e7c27a'; x.beginPath(); x.roundRect(-fw * 0.42, -fw * 0.02, fw * 0.3, fw * 0.04, 8); x.fill(); }
  else if (kind === 'shadow' || kind === 'blush' || kind === 'bronzer' || kind === 'highlighter' || kind === 'powder') { const q = kind === 'shadow' ? mid : kind === 'powder' ? at(10) : at(205); x.translate(q[0] + b * fw * 0.02, q[1] - fw * 0.02 + Math.abs(b) * fw * 0.02); x.rotate(0.7); x.fillStyle = '#5c3a24'; x.beginPath(); x.ellipse(0, 0, fw * 0.03, fw * 0.045, 0, 0, 7); x.fill(); x.fillStyle = '#c9a24a'; x.fillRect(-fw * 0.02, -fw * 0.08, fw * 0.04, fw * 0.045); x.fillStyle = '#2a2148'; x.beginPath(); x.roundRect(-fw * 0.015, -fw * 0.32, fw * 0.03, fw * 0.24, 6); x.fill(); x.rotate(-0.7); for (let j = 0; j < 12; j++) { const a = j * 2.4 + k * 5; x.fillStyle = `rgba(255,235,220,${0.6 * (1 - k)})`; x.beginPath(); x.arc(Math.cos(a) * fw * (0.04 + k * 0.1), Math.sin(a) * fw * 0.05 - k * fw * 0.07, 2, 0, 7); x.fill(); } }
  else if (kind === 'curler') { const open = Math.max(0, Math.cos(k * Math.PI * 3)) * fw * 0.04; x.translate(mid[0], mid[1]); x.strokeStyle = '#c3cad6'; x.lineWidth = fw * 0.016; x.beginPath(); x.arc(0, fw * 0.02 - open, fw * 0.1, Math.PI * 1.15, Math.PI * 1.85); x.stroke(); x.beginPath(); x.arc(0, fw * 0.035 + open, fw * 0.1, Math.PI * 1.15, Math.PI * 1.85); x.stroke(); x.beginPath(); x.moveTo(-fw * 0.09, 0); x.lineTo(-fw * 0.2, fw * 0.2); x.moveTo(-fw * 0.06, fw * 0.02); x.lineTo(-fw * 0.14, fw * 0.22); x.stroke(); }
  else if (kind === 'blender') { const spots = [205, 425, 10, 152, 1], q = at(spots[Math.min(4, Math.floor(k * 5))]), press = Math.abs(b); x.translate(q[0], q[1] - fw * 0.05 - press * fw * 0.05); x.scale(1 + (1 - press) * 0.14, 1 - (1 - press) * 0.14); x.fillStyle = '#ff7eb0'; x.beginPath(); x.ellipse(0, 0, fw * 0.07, fw * 0.085, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.ellipse(-fw * 0.02, -fw * 0.03, fw * 0.02, fw * 0.03, 0, 0, 7); x.fill(); }
  else if (kind === 'spray') { for (let j = 0; j < 60; j++) { const a = j * 1.7; x.fillStyle = `rgba(225,242,255,${0.75 * (1 - k)})`; x.beginPath(); x.arc(at(1)[0] + Math.cos(a) * fw * (0.1 + (j % 9) / 9 * 0.6), at(1)[1] + Math.sin(a) * fw * (0.1 + (j % 7) / 7 * 0.6) + k * 40, 2.2, 0, 7); x.fill(); } }
  x.restore();
}
