// Procedural models. Nothing is downloaded: every shape is built here from simple geometry.
const clampU = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, x) => { const t = clampU((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const std = (T, color, o = {}) => new T.MeshStandardMaterial({ color, roughness: 0.62, metalness: 0, ...o });

// Surface made of half rings along x. `bands` limits it to parts of the ring (0 = ground on one side, 1 = other side)
function loft(T, { x0, x1, u0 = 0, u1 = 1, width, height, base, nu = 64, nv = 26, grow = 0, power = 0.7, bands = [[0, 1]] }) {
  const pos = [], idx = [];
  for (const [b0, b1] of bands) {
    const start = pos.length / 3;
    for (let i = 0; i <= nu; i++) {
      const u = u0 + (u1 - u0) * (1 - Math.cos(Math.PI * i / nu)) / 2, w = width(u) + grow, H = height(u) + grow;
      for (let j = 0; j <= nv; j++) {
        const v = Math.PI * (b0 + (b1 - b0) * j / nv), c = Math.cos(v), s = Math.max(0, Math.sin(v));
        pos.push(x0 + (x1 - x0) * u + (u < 0.02 ? -grow : u > 0.98 ? grow : 0), base + H * Math.pow(s, power), w * Math.sign(c) * Math.pow(Math.abs(c), 0.8));
      }
    }
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = start + i * (nv + 1) + j, b = a + nv + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const tube = (T, pts, r, m, seg = 40, closed = false) => new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), closed), seg, r, 10, closed), m);

// ---------- sneaker: returns { group, parts } where parts are the paintable materials ----------
export function sneaker(T, { high = false } = {}) {
  const two = { side: T.DoubleSide };
  const parts = { upper: std(T, '#f4f1ea', two), toe: std(T, '#ffffff', two), sole: std(T, '#ffffff', { roughness: 0.8 }), laces: std(T, '#ffffff', { roughness: 0.9 }), logo: std(T, '#e4572e', { roughness: 0.4 }), lining: std(T, '#25252d', { roughness: 1 }) };
  const g = new T.Group(), X0 = -1.5, X1 = 1.5, base = 0.24, H = high ? 1.38 : 0.9, EDGE = high ? 0.36 : 0.34;
  const xOf = u => X0 + (X1 - X0) * u;
  // rounded ends, wider at the ball of the foot
  const width = u => { const body = 0.37 + 0.15 * smooth(0.28, 0.7, u); const heel = u < 0.13 ? Math.sqrt(Math.max(0, 1 - (1 - u / 0.13) ** 2)) : 1; const toe = u > 0.74 ? Math.sqrt(Math.max(0, 1 - ((u - 0.74) / 0.26) ** 2)) : 1; return body * heel * toe; };
  const instep = u => 0.58 - 0.24 * smooth(0.5, 0.82, u);
  const height = u => { const drop = smooth(EDGE - 0.05, EDGE + (high ? 0.2 : 0.16), u); const h = (H + 0.04 * Math.cos(u * 9)) * (1 - drop) + instep(u) * drop; return h * (u > 0.86 ? Math.sqrt(Math.max(0.02, 1 - ((u - 0.86) / 0.155) ** 2)) : 1); };
  const common = { x0: X0, x1: X1, width, height, base };
  g.add(new T.Mesh(loft(T, common), parts.upper));
  g.add(new T.Mesh(loft(T, { ...common, u0: 0.76, grow: 0.012, nu: 30 }), parts.toe));                                          // toe box
  g.add(new T.Mesh(loft(T, { ...common, u1: 0.2, grow: 0.014, nu: 30, bands: [[0, 0.17], [0.83, 1]] }), parts.toe));           // heel counter
  g.add(new T.Mesh(loft(T, { ...common, u0: EDGE + 0.07, u1: 0.7, grow: 0.012, nu: 30, bands: [[0.25, 0.4], [0.6, 0.75]] }), parts.toe)); // eyestay
  // padded collar around a dark opening
  const cx = xOf(high ? 0.185 : 0.18), rx = 0.43, rz = 0.27, topY = base + H;
  const lip = a => [cx + rx * Math.cos(a), topY - 0.03 - 0.07 * Math.sin(a) ** 2 + (Math.cos(a) < 0 ? 0.07 * Math.cos(a) ** 2 : 0.02), rz * Math.sin(a)];
  g.add(tube(T, Array.from({ length: 28 }, (_, i) => lip(i / 28 * Math.PI * 2)), 0.075, parts.upper, 90, true));
  const hole = new T.Mesh(new T.SphereGeometry(1, 32, 14), parts.lining); hole.scale.set(rx * 0.93, 0.05, rz * 0.9); hole.position.set(cx, topY + 0.005, 0); g.add(hole);
  // tongue and laces on the instep
  const ty = u => base + height(u);
  const tongue = new T.Mesh(new T.CapsuleGeometry(0.15, 0.22, 6, 18), parts.toe); tongue.scale.set(0.3, 1, 1.05); tongue.position.set(cx + rx + 0.03, topY + 0.06, 0); tongue.rotation.z = 0.28; g.add(tongue);
  const lu = Array.from({ length: 5 }, (_, i) => EDGE + (high ? 0.07 : 0.09) + i * (high ? 0.06 : 0.055));
  const on = (u, v, side) => { const a = Math.PI * v; return [xOf(u), base + (height(u) + 0.02) * Math.pow(Math.sin(a), 0.7), side * (width(u) + 0.02) * Math.pow(Math.cos(a), 0.8)]; };
  for (const u of lu) { const a = on(u, 0.33, 1), b = on(u, 0.33, -1), t = ty(u) + 0.035; g.add(tube(T, [a, [xOf(u), t, 0.12], [xOf(u), t, -0.12], b], 0.033, parts.laces, 24)); for (const e of [a, b]) { const k = new T.Mesh(new T.SphereGeometry(0.036, 10, 8), parts.lining); k.position.set(...e); g.add(k); } }
  for (const s of [1, -1]) { const x = xOf(lu[0]) - 0.02, y = ty(lu[0]) + 0.06; g.add(tube(T, [[x, y, 0.02 * s], [x - 0.03, y + 0.14, 0.17 * s], [x + 0.08, y + 0.02, 0.26 * s], [x + 0.02, y, 0.04 * s]], 0.024, parts.laces, 30), tube(T, [[x, y, 0.03 * s], [x + 0.1, y - 0.04, 0.2 * s], [x + 0.17, y - 0.2, 0.31 * s]], 0.024, parts.laces, 20)); }
  // sole: rounded outline with bevel, plus a thin accent line
  const outline = m => { const s = new T.Shape(), n = 70, p = []; for (let i = 0; i <= n; i++) { const u = (1 - Math.cos(Math.PI * i / n)) / 2; p.push([xOf(u) + (u - 0.5) * 2 * m * 0.9, width(u) + (u > 0.001 && u < 0.999 ? m : 0)]); } const q = p.slice(1, -1).reverse().map(([x, z]) => [x, -z]); [...p, ...q].forEach(([x, z], i) => i ? s.lineTo(x, z) : s.moveTo(x, z)); s.closePath(); return s; };
  const slab = (m, depth, y, mat) => { const k = new T.Mesh(new T.ExtrudeGeometry(outline(m), { depth, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.04, bevelSegments: 4 }), mat); k.rotation.x = -Math.PI / 2; k.position.y = y; g.add(k); };
  slab(0.035, 0.2, 0.04, parts.sole); slab(0.046, 0.015, 0.12, parts.logo);
  // logos, one group per design, on both sides
  const logos = { stripe: new T.Group(), bolt: new T.Group(), dots: new T.Group() };
  for (const s of [1, -1]) {
    logos.stripe.add(tube(T, [on(0.2, 0.26, s), on(0.32, 0.16, s), on(0.46, 0.12, s), on(0.6, 0.15, s)], 0.034, parts.logo, 40), tube(T, [on(0.22, 0.2, s), on(0.33, 0.11, s), on(0.46, 0.07, s), on(0.57, 0.09, s)], 0.026, parts.logo, 40));
    logos.bolt.add(tube(T, [on(0.24, 0.24, s), on(0.33, 0.14, s)], 0.04, parts.logo, 12), tube(T, [on(0.33, 0.14, s), on(0.36, 0.2, s)], 0.04, parts.logo, 8), tube(T, [on(0.36, 0.2, s), on(0.52, 0.07, s)], 0.04, parts.logo, 16));
    for (const u of [0.26, 0.35, 0.44, 0.53]) { const d = new T.Mesh(new T.SphereGeometry(0.06, 16, 12), parts.logo); d.position.set(...on(u, 0.13, s)); logos.dots.add(d); }
  }
  Object.values(logos).forEach(l => g.add(l));
  const setLogo = k => Object.entries(logos).forEach(([n, l]) => { l.visible = n === k; });
  setLogo('stripe');
  return { group: g, parts, setLogo };
}

// ---------- mannequin with dressable slots ----------
const cap = (T, r, len, m) => new T.Mesh(new T.CapsuleGeometry(r, len, 8, 20), m);
function limb(T, a, b, r, m) { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), c = cap(T, r, d.length(), m); c.position.copy(A).add(B).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); return c; }
function lathe(T, pts, m, depth = 0.62) { const me = new T.Mesh(new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), 36), m); me.scale.z = depth; return me; }
const ARM = s => [[0.40 * s, 1.42, 0], [0.56 * s, 0.98, 0.03], [0.6 * s, 0.55, 0.14]];
const LEG = s => [[0.17 * s, 0.28, 0], [0.2 * s, -0.55, 0.01], [0.2 * s, -1.36, -0.02]];
const TORSO = [[0.0, 0.2], [0.33, 0.22], [0.35, 0.4], [0.28, 0.72], [0.3, 0.95], [0.38, 1.2], [0.39, 1.38], [0.26, 1.5], [0.1, 1.56], [0, 1.57]];
export function mannequin(T) {
  const skin = std(T, '#d9c9b6', { roughness: 0.5 }), g = new T.Group(), slots = {};
  const head = new T.Mesh(new T.SphereGeometry(0.235, 28, 22), skin); head.scale.set(0.9, 1.18, 1); head.position.y = 1.98; g.add(head);
  g.add(limb(T, [0, 1.5, 0], [0, 1.78, 0], 0.095, skin), lathe(T, TORSO, skin));
  for (const s of [1, -1]) { const [a, b, c] = ARM(s), [d, e, f] = LEG(s); g.add(limb(T, a, b, 0.1, skin), limb(T, b, c, 0.085, skin), limb(T, d, e, 0.15, skin), limb(T, e, f, 0.105, skin)); const hand = new T.Mesh(new T.SphereGeometry(0.1, 16, 12), skin); hand.scale.set(0.7, 1.2, 0.8); hand.position.set(c[0], c[1] - 0.1, c[2]); g.add(hand); const foot = new T.Mesh(new T.SphereGeometry(0.15, 16, 12), skin); foot.scale.set(0.75, 0.5, 1.5); foot.position.set(f[0], -1.5, 0.08); g.add(foot); }
  for (const k of ['top', 'bottom', 'shoes', 'accessory']) { slots[k] = new T.Group(); g.add(slots[k]); }
  const clear = k => { slots[k].children.slice().forEach(c => { c.traverse(x => { x.geometry?.dispose?.(); x.material?.dispose?.(); }); slots[k].remove(c); }); };
  return { group: g, slots, clear, wear: (slot, p, ease = 0) => { clear(slot); if (p) slots[slot].add(garment(T, p, ease)); } };
}
function garment(T, p, ease) {
  const [c1, c2 = c1, c3 = '#fff'] = p.colors, m = std(T, c1, { roughness: 0.9, side: T.DoubleSide }), m2 = std(T, c2, { roughness: 0.85, side: T.DoubleSide }), m3 = std(T, c3, { roughness: 0.8 }), g = new T.Group(), e = 0.035 + ease * 0.03;
  const shell = (from, to, extra = 0) => TORSO.filter(([, y]) => y >= from && y <= to).map(([r, y]) => [Math.max(0.12, r + e + extra), y]);
  if (p.slot === 'top') {
    const long = p.art !== 'tee', outer = p.art === 'jacket', extra = outer ? 0.045 : p.art === 'hoodie' ? 0.03 : 0;
    g.add(lathe(T, [[0.36 + e + extra, outer ? -0.02 : 0.14], ...shell(0.4, 1.5, extra)], m, 0.68));
    for (const s of [1, -1]) { const [a, b, c] = ARM(s); if (long) g.add(limb(T, a, b, 0.13 + e * 0.6 + extra, m), limb(T, b, [c[0], c[1] + 0.06, c[2]], 0.115 + e * 0.5 + extra, m)); else { const k = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0]; g.add(limb(T, a, k, 0.145 + e * 0.7, m)); } }
    const collar = new T.Mesh(new T.TorusGeometry(0.17, 0.045, 12, 32), m2); collar.rotation.x = Math.PI / 2; collar.scale.set(1, 0.85, 1); collar.position.set(0, 1.53, 0); g.add(collar);
    if (p.art === 'hoodie') { const hood = new T.Mesh(new T.SphereGeometry(0.27, 22, 14), m2); hood.scale.set(1, 0.72, 0.7); hood.position.set(0, 1.56, -0.2); const pocket = new T.Mesh(new T.BoxGeometry(0.4, 0.22, 0.06), m2); pocket.position.set(0, 0.5, 0.27 + e); g.add(hood, pocket); }
    if (p.art === 'shirt' || outer) { const placket = new T.Mesh(new T.BoxGeometry(outer ? 0.16 : 0.07, outer ? 0.75 : 1.1, 0.03), outer ? std(T, '#f4f1ea') : m2); placket.position.set(0, outer ? 1.08 : 0.86, 0.285 + e + extra); placket.rotation.x = -0.05; g.add(placket); for (let i = 0; i < (outer ? 2 : 5); i++) { const b = new T.Mesh(new T.SphereGeometry(0.02, 10, 8), std(T, '#f7f3e8')); b.position.set(outer ? 0.12 : 0, (outer ? 0.62 : 1.28) - i * 0.2, 0.31 + e + extra); g.add(b); } }
    if (outer) for (const s of [1, -1]) { const lap = new T.Mesh(new T.BoxGeometry(0.13, 0.5, 0.04), m2); lap.position.set(0.13 * s, 1.24, 0.29 + e); lap.rotation.z = 0.28 * s; g.add(lap); }
  }
  if (p.slot === 'bottom') {
    const belt = [[0.33 + e, 0.5], [0.36 + e, 0.36], [0.38 + e, 0.2], [0.36 + e, 0.06], [0.2, -0.04]];
    if (p.art === 'skirt') g.add(lathe(T, [[0.31 + e, 0.5], [0.4 + e, 0.25], [0.52 + e, -0.2], [0.6 + e, -0.55]], m, 0.74), lathe(T, [[0.315 + e, 0.52], [0.33 + e, 0.44]], m2, 0.7));
    else { g.add(lathe(T, belt, m, 0.68), lathe(T, [[0.335 + e, 0.52], [0.345 + e, 0.44]], m2, 0.7)); for (const s of [1, -1]) { const [a, b, c] = LEG(s); g.add(limb(T, a, b, 0.185 + e * 0.8, m), limb(T, b, [c[0], c[1] + 0.05, c[2]], 0.15 + e * 0.9, m)); } }
  }
  if (p.slot === 'shoes') for (const s of [1, -1]) {
    if (p.art === 'boot') { g.add(limb(T, [0.2 * s, -1.42, -0.02], [0.2 * s, -1.12, -0.02], 0.145, m)); const t = new T.Mesh(new T.SphereGeometry(0.17, 18, 14), m); t.scale.set(0.8, 0.6, 1.5); t.position.set(0.2 * s, -1.5, 0.1); const so = new T.Mesh(new T.BoxGeometry(0.26, 0.07, 0.5), m2); so.position.set(0.2 * s, -1.6, 0.07); g.add(t, so); }
    else { const k = sneaker(T); k.parts.upper.color.set(c1); k.parts.sole.color.set(c2); k.parts.logo.color.set(c3); k.group.scale.setScalar(0.195); k.group.rotation.y = -Math.PI / 2; k.group.position.set(0.2 * s, -1.64, 0.05); g.add(k.group); }
  }
  if (p.slot === 'accessory') {
    if (p.art === 'bag') { const b = new T.Mesh(new T.BoxGeometry(0.4, 0.36, 0.14), m); b.position.set(-0.62, 0.1, 0.18); const fl = new T.Mesh(new T.BoxGeometry(0.41, 0.15, 0.16), m2); fl.position.set(-0.62, 0.21, 0.18); g.add(b, fl, tube(T, [[-0.72, 0.28, 0.16], [-0.5, 1.0, 0.36], [0.1, 1.54, 0.22], [0.36, 1.5, -0.02], [0.1, 1.2, -0.34], [-0.4, 0.6, -0.36], [-0.56, 0.28, 0.1]], 0.022, m2, 60)); }
    if (p.art === 'cap') { const d = new T.Mesh(new T.SphereGeometry(0.265, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), m); d.scale.set(0.92, 0.95, 1.03); d.position.y = 2.06; const v = new T.Mesh(new T.CylinderGeometry(0.22, 0.22, 0.03, 28, 1, false, -Math.PI / 2, Math.PI), m2); v.scale.set(0.95, 1, 1.15); v.position.set(0, 2.07, 0.2); g.add(d, v); }
    if (p.art === 'shades') { for (const s of [1, -1]) { const l = new T.Mesh(new T.CylinderGeometry(0.085, 0.075, 0.03, 24), std(T, c2, { roughness: 0.15, metalness: 0.4 })); l.rotation.x = Math.PI / 2; l.scale.set(1, 1, 0.8); l.position.set(0.1 * s, 2.0, 0.235); g.add(l, limb(T, [0.19 * s, 2.02, 0.2], [0.215 * s, 2.0, -0.06], 0.014, m)); } g.add(limb(T, [-0.18, 2.03, 0.23], [0.18, 2.03, 0.23], 0.014, m)); }
    if (p.art === 'belt') { g.add(lathe(T, [[0.395, 0.5], [0.395, 0.4]], m, 0.74)); const b = new T.Mesh(new T.TorusGeometry(0.06, 0.016, 8, 4), std(T, c2, { metalness: 0.9, roughness: 0.25 })); b.rotation.z = Math.PI / 4; b.position.set(0, 0.45, 0.31); g.add(b); }
  }
  return g;
}

// ---------- jewellery ----------
export function textTexture(T, text, { w = 1024, h = 128, bg = null, fg = 'rgba(60,40,10,.9)', font = 'italic 600 72px Georgia, serif', repeat = 1 } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  if (bg) { x.fillStyle = bg; x.fillRect(0, 0, w, h); }
  x.fillStyle = fg; x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle';
  for (let i = 0; i < repeat; i++) x.fillText(text, w * (i + 0.5) / repeat, h / 2, w / repeat * 0.94);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function jewel(T, kind, color, text) {
  const metal = std(T, color, { metalness: 1, roughness: 0.22 }), g = new T.Group();
  const overlay = (geo, o) => { const m = new T.Mesh(geo, new T.MeshBasicMaterial({ map: textTexture(T, text, o), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); g.add(m); return m; };
  if (kind === 'ring') {
    const p = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2; p.push(new T.Vector2(1 + 0.1 * Math.cos(a), 0.3 * Math.sin(a))); }
    g.add(new T.Mesh(new T.LatheGeometry(p, 96), metal));
    if (text) overlay(new T.CylinderGeometry(1.106, 1.106, 0.4, 96, 1, true), { w: 2048, h: 128, repeat: 2, font: 'italic 600 92px Georgia, serif' }).rotation.y = Math.PI / 2;
    g.rotation.x = 0.35;
  }
  if (kind === 'watch') {
    const leather = std(T, '#3a2a22', { roughness: 0.8 });
    const c = new T.Mesh(new T.CylinderGeometry(0.85, 0.85, 0.3, 64), metal), bez = new T.Mesh(new T.TorusGeometry(0.8, 0.07, 14, 64), metal), dial = new T.Mesh(new T.CircleGeometry(0.75, 48), std(T, '#f8f4ea', { roughness: 0.5 }));
    c.rotation.x = Math.PI / 2; bez.position.z = 0.15; dial.position.z = 0.156; g.add(c, bez, dial);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, t = new T.Mesh(new T.BoxGeometry(0.03, i % 3 ? 0.08 : 0.14, 0.02), std(T, '#23242b')); t.position.set(Math.sin(a) * 0.63, Math.cos(a) * 0.63, 0.165); t.rotation.z = -a; g.add(t); }
    for (const [l, a, w] of [[0.36, 0.9, 0.045], [0.55, -0.5, 0.03]]) { const n = new T.Mesh(new T.BoxGeometry(w, l, 0.02), std(T, '#23242b')); n.position.set(Math.sin(a) * l / 2, Math.cos(a) * l / 2, 0.18); n.rotation.z = -a; g.add(n); }
    for (const s of [1, -1]) { const st = new T.Mesh(new T.BoxGeometry(0.62, 1.0, 0.12), leather); st.position.set(0, 1.2 * s, -0.1); st.rotation.x = 0.16 * s; g.add(st); }
    if (text) { const b = overlay(new T.CircleGeometry(0.72, 40), { w: 512, h: 512, font: 'italic 600 64px Georgia, serif' }); b.position.z = -0.156; b.rotation.y = Math.PI; const d = overlay(new T.PlaneGeometry(0.8, 0.16), { w: 512, h: 100, font: 'italic 600 46px Georgia, serif', fg: 'rgba(40,40,50,.85)' }); d.position.set(0, -0.32, 0.17); }
  }
  if (kind === 'pendant') {
    const d = new T.Mesh(new T.CylinderGeometry(0.75, 0.75, 0.1, 64), metal), r = new T.Mesh(new T.TorusGeometry(0.74, 0.055, 14, 64), metal), bail = new T.Mesh(new T.TorusGeometry(0.13, 0.035, 12, 32), metal);
    d.rotation.x = Math.PI / 2; bail.position.y = 0.88; bail.rotation.y = Math.PI / 2; g.add(d, r, bail, tube(T, [[0, 0.98, 0], [0.3, 1.5, -0.06], [0.75, 2.3, -0.2]], 0.026, metal), tube(T, [[0, 0.98, 0], [-0.3, 1.5, -0.06], [-0.75, 2.3, -0.2]], 0.026, metal));
    if (text) for (const s of [1, -1]) { const t = overlay(new T.CircleGeometry(0.66, 40), { w: 512, h: 512, font: 'italic 600 96px Georgia, serif' }); t.position.z = 0.056 * s; if (s < 0) t.rotation.y = Math.PI; }
    g.position.y = -0.4;
  }
  return g;
}

// ---------- electronics ----------
export function gadget(T, kind, [a, b = '#23242b']) {
  const A = std(T, a, { roughness: 0.35, metalness: 0.2 }), B = std(T, b, { roughness: 0.5 }), g = new T.Group();
  if (kind === 'headphones') { const band = new T.Mesh(new T.TorusGeometry(1, 0.075, 14, 60, Math.PI), B); band.position.y = 0.15; g.add(band); for (const s of [1, -1]) { const cup = new T.Mesh(new T.CylinderGeometry(0.42, 0.46, 0.28, 40), A), pad = new T.Mesh(new T.TorusGeometry(0.34, 0.13, 14, 40), B); cup.rotation.z = Math.PI / 2; cup.position.set(1.06 * s, 0, 0); cup.scale.set(1.2, 1, 1); pad.rotation.y = Math.PI / 2; pad.position.set(0.86 * s, 0, 0); pad.scale.y = 1.2; g.add(cup, pad); } }
  if (kind === 'phone') { const s = new T.Shape(), w = 0.62, hh = 1.3, r = 0.16; s.moveTo(-w + r, -hh); s.lineTo(w - r, -hh); s.quadraticCurveTo(w, -hh, w, -hh + r); s.lineTo(w, hh - r); s.quadraticCurveTo(w, hh, w - r, hh); s.lineTo(-w + r, hh); s.quadraticCurveTo(-w, hh, -w, hh - r); s.lineTo(-w, -hh + r); s.quadraticCurveTo(-w, -hh, -w + r, -hh); const body = new T.Mesh(new T.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4 }), A); body.position.z = -0.05; const scr = new T.Mesh(new T.PlaneGeometry(1.14, 2.48), new T.MeshBasicMaterial({ map: textTexture(T, '10:24', { w: 512, h: 1024, bg: b, fg: '#fff', font: '700 120px system-ui' }) })); scr.position.z = 0.085; g.add(body, scr); for (let i = 0; i < 2; i++) { const l = new T.Mesh(new T.CylinderGeometry(0.13, 0.13, 0.06, 28), std(T, '#111', { roughness: 0.1, metalness: 0.5 })); l.rotation.x = Math.PI / 2; l.position.set(0.34, 1 - i * 0.36, -0.1); g.add(l); } }
  if (kind === 'speaker') { const body = cap(T, 0.55, 1.3, A); body.rotation.z = Math.PI / 2; g.add(body); for (const s of [1, -1]) { const c = new T.Mesh(new T.CylinderGeometry(0.4, 0.4, 0.05, 36), B); c.rotation.x = Math.PI / 2; c.position.set(0.5 * s, 0, 0.52); const d = new T.Mesh(new T.SphereGeometry(0.16, 20, 12), A); d.scale.z = 0.5; d.position.set(0.5 * s, 0, 0.55); g.add(c, d); } }
  return g;
}

// ---------- furniture, real proportions in metres ----------
export function furniture(T, p) {
  const [a, b = a] = p.colors, A = std(T, a, { roughness: 0.95 }), B = std(T, b, { roughness: 0.85 }), dark = std(T, '#3a2a1c'), g = new T.Group();
  const box = (w, hh, d, x, y, z, m) => { const k = new T.Mesh(new T.BoxGeometry(w, hh, d), m); k.position.set(x, y, z); g.add(k); return k; };
  const cyl = (r1, r2, hh, x, y, z, m) => { const k = new T.Mesh(new T.CylinderGeometry(r1, r2, hh, 28), m); k.position.set(x, y, z); g.add(k); return k; };
  switch (p.art) {
    case 'sofa': box(2.0, 0.28, 0.85, 0, 0.28, 0, B); box(2.0, 0.55, 0.22, 0, 0.6, -0.34, A); for (const s of [1, -1]) { box(0.22, 0.5, 0.85, 0.95 * s, 0.4, 0, B); box(0.82, 0.16, 0.66, 0.43 * s, 0.48, 0.06, A); for (const z of [0.35, -0.35]) cyl(0.03, 0.02, 0.14, 0.9 * s, 0.07, z, dark); } break;
    case 'chair': box(0.75, 0.22, 0.75, 0, 0.36, 0, B); { const k = box(0.75, 0.85, 0.18, 0, 0.82, -0.32, A); k.rotation.x = -0.14; } for (const s of [1, -1]) { box(0.12, 0.34, 0.7, 0.38 * s, 0.52, 0, A); for (const z of [0.3, -0.3]) cyl(0.025, 0.02, 0.26, 0.3 * s, 0.13, z, dark); } break;
    case 'lamp': cyl(0.2, 0.22, 0.04, 0, 0.02, 0, B); cyl(0.02, 0.02, 1.5, 0, 0.77, 0, B); { const k = new T.Mesh(new T.CylinderGeometry(0.16, 0.28, 0.32, 32, 1, true), std(T, a, { side: T.DoubleSide, emissive: a, emissiveIntensity: 0.55 })); k.position.y = 1.58; g.add(k); const l = new T.PointLight('#ffdca0', 2.2, 3.4, 1.6); l.position.y = 1.5; g.add(l); } break;
    case 'rug': { const k = box(1.9, 0.02, 1.3, 0, 0.01, 0, A); k.receiveShadow = true; for (let i = -1; i < 2; i++) box(1.7, 0.024, 0.07, 0, 0.011, i * 0.36, B); } break;
    case 'table': cyl(0.36, 0.36, 0.05, 0, 0.5, 0, A); for (let i = 0; i < 3; i++) { const t = i * 2.094, k = cyl(0.025, 0.02, 0.5, 0.22 * Math.cos(t), 0.25, 0.22 * Math.sin(t), B); k.rotation.z = -0.16 * Math.cos(t); k.rotation.x = 0.16 * Math.sin(t); } break;
    default: cyl(0.2, 0.15, 0.32, 0, 0.16, 0, B); for (let i = 0; i < 9; i++) { const t = i * 2.4, k = new T.Mesh(new T.SphereGeometry(0.2, 14, 10), A); k.scale.set(0.5, 1.5, 0.2); k.position.set(0.16 * Math.cos(t), 0.55 + (i % 3) * 0.14, 0.16 * Math.sin(t)); k.rotation.set(0.5 * Math.sin(t), -t, -0.5 * Math.cos(t)); g.add(k); }
  }
  g.traverse(x => { if (x.isMesh && p.art !== 'rug') { x.castShadow = true; x.receiveShadow = true; } });
  return g;
}
