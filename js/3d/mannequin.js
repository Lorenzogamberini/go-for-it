// Jointed shop-window mannequins (women and men) and layered garments with procedural fabrics and springy hems. No external models.
import { sneaker } from './models.js';
const lerp = (a, b, t) => a + (b - a) * t;

// ---------- geometry: rings [y, halfWidth, halfDepth, z] joined by a smooth surface ----------
function smoothRings(rings, rows) {
  const out = [], n = rings.length - 1, cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  for (let i = 0; i <= rows; i++) { const u = i / rows * n, k = Math.min(n - 1, Math.floor(u)), t = u - k, r = j => rings[Math.max(0, Math.min(n, j))]; out.push([0, 1, 2, 3].map(c => cr(r(k - 1)[c] ?? 0, r(k)[c] ?? 0, r(k + 1)[c] ?? 0, r(k + 2)[c] ?? 0, t))); }
  return out;
}
export function ringMesh(T, rings, mat, { rows = 30, seg = 40, pow = 2.3, ripple = null, cap = true, uv = [4, 6], shape = null } = {}) {
  const R = smoothRings(rings, rows), pos = [], uvs = [], idx = [], up = rings.at(-1)[0] > rings[0][0], tri = (a, b, c) => up ? idx.push(a, b, c) : idx.push(a, c, b);   // faces always look outwards
  R.forEach(([y, w, d, z], i) => { for (let j = 0; j <= seg; j++) { const a = j / seg * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = ripple ? 1 + ripple(i / rows, a) : 1; pos.push(Math.sign(c) * Math.pow(Math.abs(c), 2 / pow) * Math.max(0.005, w) * k, y, Math.sign(s) * Math.pow(Math.abs(s), 2 / pow) * Math.max(0.005, d) * k + z); uvs.push(j / seg * uv[0], i / rows * uv[1]); } });
  for (let i = 0; i < rows; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; tri(a, b, a + 1); tri(b, b + 1, a + 1); }
  if (cap) for (const [row, flip] of [[0, true], [rows, false]]) { const c = pos.length / 3, [y, , , z] = R[row]; pos.push(0, y, z); uvs.push(0.5, 0.5); for (let j = 0; j < seg; j++) { const a = row * (seg + 1) + j; flip ? tri(c, a, a + 1) : tri(c, a + 1, a); } }
  if (shape) for (let i = 0; i < pos.length; i += 3) pos[i + 2] += shape(pos[i], pos[i + 1], pos[i + 2]);
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
  const N = g.attributes.normal; for (let i = 0; i <= rows; i++) { const a = i * (seg + 1), b = a + seg, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); }   // hide the seam
  const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.userData.grid = { rows, seg }; return m;
}
const ball = (T, r, mat, p = [0, 0, 0], s = [1, 1, 1]) => { const m = new T.Mesh(new T.SphereGeometry(r, 26, 18), mat); m.position.set(...p); m.scale.set(...s); m.castShadow = true; return m; };
const box = (T, w, h, d, mat, p) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat); m.position.set(...p); m.castShadow = true; return m; };
const rope = (T, pts, r, mat, seg = 50) => { const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), seg, r, 9), mat); m.castShadow = true; return m; };

// ---------- fabrics: bump textures drawn here ----------
const bumps = {};
function bump(T, kind) {
  if (bumps[kind]) return bumps[kind];
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, 128, 128); let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  if (kind === 'knit') for (let a = 0; a < 8; a++) for (let b = 0; b < 12; b++) { x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath(); x.moveTo(a * 16, b * 11); x.lineTo(a * 16 + 8, b * 11 + 8); x.lineTo(a * 16 + 16, b * 11); x.stroke(); x.strokeStyle = '#303030'; x.lineWidth = 2; x.beginPath(); x.moveTo(a * 16, b * 11 + 5); x.lineTo(a * 16 + 8, b * 11 + 13); x.lineTo(a * 16 + 16, b * 11 + 5); x.stroke(); }
  else if (kind === 'denim') for (let i = -128; i < 256; i += 4) { x.strokeStyle = i % 8 ? '#a8a8a8' : '#5c5c5c'; x.lineWidth = 2; x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 128, 128); x.stroke(); }
  else if (kind === 'wool') for (let i = 0; i < 1600; i++) { x.strokeStyle = r() < 0.5 ? '#b4b4b4' : '#4c4c4c'; x.lineWidth = 1; const a = r() * 128, b = r() * 128; x.beginPath(); x.moveTo(a, b); x.lineTo(a + r() * 8 - 4, b + r() * 8 - 4); x.stroke(); }
  else if (kind === 'leather') for (let i = 0; i < 420; i++) { x.fillStyle = r() < 0.5 ? '#999' : '#646464'; x.beginPath(); x.arc(r() * 128, r() * 128, 1 + r() * 3, 0, 7); x.fill(); }
  else if (kind === 'silk') for (let i = 0; i < 128; i += 2) { x.fillStyle = i % 4 ? '#848484' : '#7a7a7a'; x.fillRect(0, i, 128, 1); }
  else for (let i = 0; i < 128; i += 4) { x.fillStyle = '#929292'; x.fillRect(i, 0, 2, 128); x.fillStyle = 'rgba(70,70,70,.35)'; x.fillRect(0, i, 128, 2); }
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(2, 2); return (bumps[kind] = t);
}
const LOOK = { knit: [0.95, 2.2, 0.5], denim: [0.9, 1.2, 0.1], wool: [1, 1.4, 0.6], leather: [0.42, 0.7, 0], puffer: [0.38, 0.3, 0.2], silk: [0.28, 0.25, 0.5], cotton: [0.86, 0.7, 0.2] };
export function fabric(T, kind, color, map = null) {
  const [rough, b, sheen] = LOOK[kind] || LOOK.cotton;
  return new T.MeshPhysicalMaterial({ color: map ? '#ffffff' : color, map, roughness: rough, bumpMap: bump(T, kind), bumpScale: b, sheen, sheenRoughness: 0.6, sheenColor: new T.Color(color).lerp(new T.Color('#fff'), 0.4), side: T.DoubleSide });
}

// ---------- bodies ----------
const BODY = {
  w: { torso: [[-0.08,.13,.12,0],[0.0,.33,.23,-.02],[0.14,.385,.27,-.03],[0.3,.365,.245,-.02],[0.46,.295,.2,0],[0.6,.262,.183,.005],[0.76,.285,.195,.01],[0.92,.318,.232,.035],[1.05,.33,.262,.055],[1.17,.33,.228,.025],[1.3,.338,.182,0],[1.41,.315,.155,-.012],[1.49,.19,.125,-.015],[1.56,.105,.1,-.01],[1.74,.092,.092,0]], sx: 0.338, sy: 1.37, arm: 0.088, leg: 0.178, knee: 0.112, hip: 0.18, head: 0.94, neck: 0.09 },
  m: { torso: [[-0.08,.13,.12,0],[0.0,.325,.225,-.005],[0.14,.345,.24,-.01],[0.32,.34,.228,0],[0.5,.328,.218,.005],[0.68,.345,.226,.01],[0.86,.385,.246,.018],[1.04,.425,.268,.03],[1.2,.445,.25,.015],[1.34,.44,.21,0],[1.45,.375,.172,-.012],[1.53,.215,.14,-.015],[1.6,.128,.12,-.01],[1.76,.112,.112,0]], sx: 0.436, sy: 1.4, arm: 0.108, leg: 0.185, knee: 0.122, hip: 0.185, head: 1, neck: 0.11 },
};
const g1 = (v, w) => Math.exp(-(v * v) / (w * w)), mid = (y, a, b) => { const t = (y - a) / (b - a); return t <= 0 || t >= 1 ? 0 : Math.pow(Math.sin(t * Math.PI), 0.7); };
const HEAD = [[-0.03,.02,.03,.05],[-0.01,.062,.075,.048],[0.04,.1,.125,.04],[0.12,.139,.17,.026],[0.23,.17,.198,.01],[0.33,.18,.205,-.002],[0.42,.174,.198,-.012],[0.5,.132,.152,-.018],[0.545,.068,.082,-.02],[0.562,.006,.008,-.02]];
// Nose, eyes, lips and chin of a shop-window head, as soft relief
const face = (x, y) => 0.034 * g1(x, 0.026) * (y > 0.185 ? g1(y - 0.185, 0.085) : g1(y - 0.185, 0.022)) - 0.02 * g1(Math.abs(x) - 0.068, 0.038) * g1(y - 0.283, 0.036) + 0.009 * g1(x, 0.042) * (g1(y - 0.126, 0.012) + g1(y - 0.102, 0.013)) + 0.012 * g1(x, 0.05) * g1(y - 0.04, 0.03);
const UP = 0.62, LOW = 0.56, TH = 0.8, SH = 0.78;
export function mannequin2(T, { gender = 'w', girth = 1, tall = 1, finish = 'white' } = {}) {
  const B = BODY[gender], mat = new T.MeshPhysicalMaterial({ color: finish === 'wood' ? '#cfa674' : '#ece7df', roughness: finish === 'wood' ? 0.6 : 0.5, clearcoat: 0.25, clearcoatRoughness: 0.5 }), G = () => new T.Group();
  const root = G(), pelvis = G(), chest = G(), head = G(), j = { pelvis, chest, head, shoulder: [], elbow: [], hip: [], knee: [], wrist: [] };
  root.add(pelvis); pelvis.add(chest); root.scale.set(1, tall, 1);
  const wide = rings => rings.map(([y, w, d, z]) => [y, w * girth, d * girth, z]);
  // The skin stays inside the rings the clothes are cut on, so every garment still fits
  const torso = wide(B.torso), skin = [[-0.15, 0.03, 0.04, 0], [-0.08, 0.16, 0.14, -0.005], ...torso.slice(1, -1).map(([y, w, d, z]) => [y, w * (y < 0.1 ? 0.93 : y < 0.2 ? 0.945 : y < 0.35 ? 0.975 : 1), y < 0.1 ? d * 0.88 : y < 0.2 ? d * 0.97 : d, z]), [1.76, B.neck * 0.98, B.neck, 0], [1.86, B.neck * 0.86, B.neck * 0.88, 0]];
  chest.add(ringMesh(T, skin, mat, { rows: 90, seg: 72, shape: (x, y, z) => body(x / girth, y, z) }));
  head.position.set(0, 1.74, 0); chest.add(head); const hs = B.head;
  head.add(ringMesh(T, HEAD.map(r => r.map((v, i) => i ? v * hs : v)), mat, { pow: 2, rows: 72, seg: 96, shape: (x, y, z) => z > 0 ? face(x / hs, y) : 0 }));
  for (const s of [1, -1]) head.add(ball(T, 0.045, mat, [0.17 * hs * s, 0.24, -0.015], [0.4, 1, 0.65]));
  const limbs = { arm: [], leg: [] };
  function body(x, y, z) {
    const q = Math.abs(x);
    if (z < 0) return 0.022 * g1(x, 0.05) * mid(y, 0.35, 1.36) + 0.035 * g1(x, 0.03) * g1(y - 0.04, 0.11);                                  // spine
    if (gender === 'w') return -z * 0.2 * (1 - Math.min(1, 1.12 * g1(q - 0.15, 0.13) * g1(y - 1.06, 0.17))) * g1(y - 1.065, 0.22) - 0.008 * g1(x, 0.03) * mid(y, 0.5, 0.9);
    return -z * 0.14 * (1 - Math.min(1, 1.15 * g1(q - 0.17, 0.14) * g1(y - 1.13, 0.13))) * g1(y - 1.1, 0.21) - 0.012 * g1(x, 0.028) * mid(y, 0.42, 0.95);
  }
  for (const s of [1, -1]) {
    const sh = G(), el = G(), wr = G(), hp = G(), kn = G();
    sh.position.set(B.sx * girth * s, B.sy, -0.01); chest.add(sh); el.position.y = -UP; sh.add(el); wr.position.y = -LOW; el.add(wr);
    const a = B.arm * (0.6 + 0.4 * girth), bridge = ball(T, 1, mat, [(B.sx * girth - 0.1) * s, B.sy - 0.012, -0.012], [0.15, 0.072, a * 1.06]);
    bridge.rotation.z = -0.22 * s; chest.add(bridge);                                                                                        // from the neck to the shoulder
    const part = (k, o, ...ms) => ms.forEach(m => { o.add(m); limbs[k].push(m); });
    part('arm', sh, ringMesh(T, [[0.062,.003,.003,0],[0.056,a*.42,a*.45,0],[0.03,a*.85,a*.9,0],[-0.04,a*1.1,a*1.14,0],[-0.14,a*1.1,a*1.13,0],[-0.27,a*1.0,a*1.04,.004],[-0.46,a*.84,a*.86,0],[-UP+.06,a*.79,a*.79,0],[-UP,a*.78,a*.78,0]], mat, { pow: 2, rows: 44, seg: 36, cap: false }));
    part('arm', el, ball(T, a * 0.785, mat), ringMesh(T, [[0,a*.78,a*.78,0],[-0.05,a*.79,a*.79,0],[-0.16,a*.83,a*.8,0],[-0.36,a*.62,a*.58,0],[-LOW+.06,a*.5,a*.42,0],[-LOW,a*.48,a*.38,0],[-LOW-.04,a*.5,a*.36,0]], mat, { pow: 2, rows: 36, seg: 32, cap: false }));
    wr.add(ringMesh(T, [[0.03,a*.46,a*.36,0],[-0.03,.047,.031,0],[-0.08,.058,.029,0],[-0.14,.06,.025,.004],[-0.17,.056,.02,.006],[-0.186,.03,.01,.007],[-0.19,.004,.003,.007]], mat, { pow: 2.6, rows: 26, seg: 28, cap: false }));
    [[-0.042, 0.1, 0.0125], [-0.0145, 0.122, 0.0135], [0.0145, 0.117, 0.0135], [0.0425, 0.094, 0.0125]].forEach(([x, len, r]) => { const f = new T.Mesh(new T.CapsuleGeometry(r, len, 6, 14), mat); f.position.set(x, -0.178 - len / 2, 0.011); f.rotation.x = -0.1; f.rotation.z = x * 1.4; f.castShadow = true; wr.add(f); });
    wr.add(rope(T, [[-0.04 * s, -0.05, 0.012], [-0.074 * s, -0.11, 0.03], [-0.078 * s, -0.165, 0.036]], 0.0155, mat, 16), ball(T, 0.0155, mat, [-0.078 * s, -0.165, 0.036]));
    hp.position.set(B.hip * girth * s, 0.0, 0); pelvis.add(hp); kn.position.y = -TH; hp.add(kn); const l = B.leg * (0.5 + 0.5 * girth), k = B.knee * (0.7 + 0.3 * girth);
    part('leg', hp, ringMesh(T, [[0.22,l*.6,l*.72,-.02],[0.1,l*.97,l*1.0,-.012],[-0.05,l*1.02,l*1.08,0],[-0.3,l*.94,l,0],[-0.6,k*1.12,k*1.16,.008],[-TH+.06,k*1.01,k*1.03,.008],[-TH,k,k*1.02,.006]], mat, { pow: 2.1, rows: 48, seg: 44, cap: false }));
    part('leg', kn, ball(T, k, mat, [0, 0, 0.004], [1, 1, 1.02]), ringMesh(T, [[0,k,k*1.02,.006],[-0.06,k*.985,k*1.0,.0],[-0.17,k*1.05,k*1.1,-.022],[-0.32,k*.97,k*1.0,-.024],[-0.56,k*.63,k*.67,-.004],[-SH+.02,k*.55,k*.62,0],[-SH-.03,k*.56,k*.66,0]], mat, { pow: 2, rows: 44, seg: 40, cap: false }));
    kn.add(ringMesh(T, [[-SH+.07,k*.4,k*.45,0],[-SH+.01,k*.57,k*.68,.004],[-SH-.03,.07,.105,.026],[-SH-.065,.08,.165,.075],[-SH-.088,.084,.195,.1],[-SH-.105,.074,.188,.1]], mat, { pow: 2.3, rows: 34, seg: 40 }));
    j.shoulder.push(sh); j.elbow.push(el); j.wrist.push(wr); j.hip.push(hp); j.knee.push(kn);
  }
  // ---------- clothes ----------
  const worn = {}, flows = [], cuts = {}; let pose = 'stand', entering = [], stale = false;
  // Limbs fully inside a garment are hidden once it is on, so the skin never shows through the cloth
  const LONG = ['shirt', 'blouse', 'sweater', 'ugly', 'pjtop', 'hoodie', 'blazer', 'bomber', 'coat', 'puffer', 'knitdress'], LEGS = ['straight', 'jeans', 'chino', 'cargo', 'wide', 'leggings', 'pjbottom'];
  const cover = hide => { const on = Object.keys(worn).map(k => cuts[k]), set = (list, c) => list.forEach(m => { m.visible = c ? m.visible && !hide : true; }); set(limbs.arm, on.some(c => LONG.includes(c))); set(limbs.leg, on.some(c => LEGS.includes(c))); stale = !hide; };
  const grow = (y0, y1, e) => torso.filter(r => r[0] >= y0 && r[0] <= y1).map(([y, w, d, z]) => [y, w + e, d + e, z]);
  const at = y => { const i = Math.max(1, torso.findIndex(r => r[0] >= y)), [a, b] = [torso[i - 1], torso[i]], t = (y - a[0]) / (b[0] - a[0]); return [1, 2, 3].map(c => lerp(a[c], b[c], t)); };
  const band = (y0, y1, e, mm) => ringMesh(T, [y0, (y0 + y1) / 2, y1].map(y => { const [w, d, z] = at(y); return [y, w + e, d + e, z]; }), mm, { rows: 4, cap: false });
  // A flat piece (pocket, placket, zip) laid on the curve of the chest, `e` in front of the skin
  const patch = (w, hh, cy, e, mm) => { const g = new T.PlaneGeometry(w, hh, 10, 24), A = g.attributes.position; for (let i = 0; i < A.count; i++) { const y = A.getY(i) + cy, [tw, td, tz] = at(y); A.setXYZ(i, A.getX(i), y, (td + e) * Math.pow(1 - Math.pow(Math.min(1, Math.abs(A.getX(i)) / (tw + e)), 2.3), 1 / 2.3) + tz); } g.computeVertexNormals(); const m = new T.Mesh(g, mm); m.castShadow = m.receiveShadow = true; return m; };
  const flow = (mesh, from = 0, strength = 1) => { mesh.userData.base = mesh.geometry.attributes.position.array.slice(); flows.push({ mesh, from, strength, part: null }); return mesh; };
  const strip = part => { (worn[part] || []).forEach(o => { o.parent?.remove(o); o.traverse?.(m => { m.geometry?.dispose(); m.material?.dispose?.(); }); }); for (let i = flows.length - 1; i >= 0; i--) if (flows[i].part === part) flows.splice(i, 1); delete worn[part]; };
  function wear(part, p, ease = 0, color = null, map = null) {
    strip(part); if (!p) return cover(false);
    const list = [], put = (joint, ...ms) => ms.forEach(m => { joint.add(m); list.push(m); }), before = flows.length;
    cuts[part] = build(put, p, ease, color, map); worn[part] = list; flows.slice(before).forEach(f => { f.part = part; });
    list.forEach(m => entering.push({ m, t: 0, y: m.position.y })); cover(false);
  }
  const drop = part => { strip(part); cover(false); };
  const skirted = () => !!(worn.dress || worn.bottom?.some(m => flows.some(f => f.mesh === m)));
  function build(put, p, ease, color, map) {
    const cut = p.cut || { tee: 'tee', hoodie: 'hoodie', shirt: 'shirt', jacket: 'blazer', trousers: 'straight', skirt: 'midi', boot: 'boot', sneaker: 'sneaker', runner: 'sneaker', hightop: 'sneaker', bag: 'bag', cap: 'cap', shades: 'shades', belt: 'belt', scarf: 'scarf', beanie: 'beanie' }[p.art] || 'tee';
    const c1 = color || p.colors[0], c2 = p.colors[1] || c1, kind = p.fabric || { hoodie: 'cotton', jeans: 'denim', straight: /jean/i.test(p.name) ? 'denim' : 'cotton', boot: 'leather', belt: 'leather', bag: 'leather' }[cut] || 'cotton', m = fabric(T, kind, c1, null), m1 = map ? fabric(T, kind, c1, map) : m, m2 = fabric(T, kind, c2), e = ease * 0.022, dark = new T.MeshStandardMaterial({ color: c2, roughness: 0.5 });
    const fold = (u, a) => 0.012 * Math.sin(a * 5 + u * 9) * u, sleeves = (r, len, mm = m, e2 = 0.03, cuff = null) => j.shoulder.forEach((sh, i) => {
      const a = B.arm * (0.6 + 0.4 * girth) + e2 + e * 0.6; put(sh, ball(T, a * 1.1, mm), ringMesh(T, [[0.04,a*1.06,a*1.06,0],[-0.25,a*r,a*r,0],[len < 1 ? -UP * len : -UP - 0.03,a*r*.92,a*r*.92,0]], mm, { pow: 2, rows: 14, seg: 22, cap: false, ripple: fold }));
      if (len >= 1) { put(j.elbow[i], ball(T, a * r * 0.94, mm), ringMesh(T, [[0.03,a*r*.93,a*r*.93,0],[-0.25,a*r*.84,a*r*.84,0],[-LOW+.02,a*.66*r,a*.64*r,0]], mm, { pow: 2, rows: 14, seg: 22, cap: false, ripple: fold })); if (cuff) put(j.elbow[i], ringMesh(T, [[-LOW+.1,a*.7*r,a*.68*r,0],[-LOW+.01,a*.69*r,a*.67*r,0]], cuff, { rows: 2, seg: 22, cap: false })); } });
    const shell = (y0, e2, hem, mm = m1, opt = {}) => { const g = grow(y0 + 0.05, 1.47, e2 + e); return ringMesh(T, [...(hem ? [[y0, g[0][1] + hem, g[0][2] + hem, g[0][3]]] : [[y0, g[0][1], g[0][2], g[0][3]]]), ...g, [1.52, 0.15 + e2 * 0.6, 0.13 + e2 * 0.6, -0.012]], mm, { rows: 40, seg: 48, cap: false, uv: map ? [1, 1] : [4, 6], ...opt }); };
    const collar = (r, t, mm) => { const k = new T.Mesh(new T.TorusGeometry(r, t, 12, 36), mm); k.rotation.x = Math.PI / 2; k.scale.set(1, 0.9, 1); k.position.set(0, 1.535, -0.012); k.castShadow = true; return k; };
    const front = d => { const g = torso.find(r => r[0] >= 1.03); return g[2] + g[3] + d + e; };
    const buttons = (n, y, step, x = 0, d = 0.05) => { for (let i = 0; i < n; i++) { const [, bd, bz] = at(y - i * step); put(chest, ball(T, 0.017, dark, [x, y - i * step, bd + bz + d + e])); } };
    switch (cut) {
      case 'tee': case 'top': put(chest, shell(0.2, 0.046, 0), collar(0.15, 0.018, m2)); if (cut === 'tee') sleeves(1.18, 0.55); break;
      case 'polo': put(chest, shell(0.18, 0.048, 0), collar(0.16, 0.035, m2)); sleeves(1.14, 0.55); buttons(3, 1.42, 0.09); break;
      case 'shirt': case 'blouse': put(chest, shell(0.12, 0.05, cut === 'blouse' ? 0.03 : 0.01, m1, { ripple: fold }), collar(0.16, 0.034, m2), patch(0.05, 1.12, 0.87, 0.062 + e, m2)); sleeves(cut === 'blouse' ? 1.35 : 1.14, 1, m, 0.03, m2); buttons(5, 1.34, 0.2, 0, 0.052); break;
      case 'sweater': case 'ugly': case 'pjtop': put(chest, shell(0.14, 0.055, -0.015), collar(0.155, 0.036, m2), ringMesh(T, [[0.12, torso[3][1] + 0.045 + e, torso[3][2] + 0.045 + e, -.02],[0.22, torso[3][1] + 0.05 + e, torso[3][2] + 0.05 + e, -.02]], m2, { rows: 3, cap: false })); sleeves(1.22, 1, m, 0.045, m2); break;
      case 'hoodie': put(chest, shell(0.14, 0.06, -0.01), ringMesh(T, [[1.4,.2,.15,-.07],[1.52,.25,.2,-.1],[1.62,.23,.18,-.14],[1.7,.12,.1,-.16]], m2, { rows: 16, cap: true }), patch(0.36, 0.2, 0.48, 0.074 + e, m2)); sleeves(1.25, 1, m, 0.05, m2); break;
      case 'blazer': case 'bomber': { const bl = cut === 'blazer'; put(chest, shell(bl ? 0.02 : 0.22, 0.07, bl ? 0.03 : -0.03, m, { ripple: fold }), patch(bl ? 0.17 : 0.03, bl ? 0.6 : 1.16, bl ? 1.16 : 0.85, (bl ? 0.092 : 0.08) + e, bl ? fabric(T, 'cotton', '#f4f1ea') : dark)); sleeves(1.2, 1, m, 0.062, bl ? null : m2); if (bl) { for (const s of [1, -1]) { const k = box(T, 0.12, 0.6, 0.03, m2, [0.13 * s, 1.14, front(0.078)]); k.rotation.z = 0.2 * s; k.rotation.x = -0.05; put(chest, k); } buttons(2, 0.74, 0.17, 0.04, 0.085); } else put(chest, collar(0.17, 0.045, m2), ringMesh(T, [[0.18, torso[3][1] + 0.05 + e, torso[3][2] + 0.05 + e, 0],[0.3, torso[3][1] + 0.066 + e, torso[3][2] + 0.066 + e, 0]], m2, { rows: 3, cap: false })); break; }
      case 'coat': { const b = grow(0.14, 1.47, 0.088 + e), xf = skirted() ? 0.17 : 0; put(chest, ringMesh(T, [...b, [1.52, 0.2, 0.18, -0.012]], m, { rows: 36, cap: false })); put(pelvis, flow(ringMesh(T, [[-0.8, b[0][1] + 0.17 + xf, b[0][2] + 0.17 + xf, 0],[-0.4, b[0][1] + 0.11 + xf * 0.7, b[0][2] + 0.11 + xf * 0.7, 0],[0.16, b[0][1], b[0][2], b[0][3]]], m, { rows: 26, cap: false, ripple: (u, a) => (1 - u) * 0.035 * Math.sin(a * 7) }), 0, 1)); sleeves(1.25, 1, m, 0.075, m2); for (const s of [1, -1]) { const k = box(T, 0.15, 0.42, 0.04, m2, [0.14 * s, 1.26, front(0.095)]); k.rotation.z = 0.3 * s; put(chest, k); } buttons(3, 0.9, 0.2, 0.09, 0.1); break; }
      case 'puffer': put(chest, ringMesh(T, [...grow(0.14, 1.47, 0.12 + e), [1.54, 0.2, 0.18, -0.012]], m, { rows: 72, cap: false, ripple: u => 0.075 * Math.abs(Math.sin(u * Math.PI * 7)) - 0.03 }), collar(0.18, 0.06, m), box(T, 0.03, 1.2, 0.02, dark, [0, 0.82, front(0.17)])); j.shoulder.forEach((sh, i) => { const a = B.arm + 0.1; put(sh, ball(T, a * 1.1, m), ringMesh(T, [[0.04,a,a,0],[-UP-.03,a*1.05,a*1.05,0]], m, { pow: 2, rows: 36, seg: 22, cap: false, ripple: u => 0.1 * Math.abs(Math.sin(u * Math.PI * 4)) - 0.05 })); put(j.elbow[i], ball(T, a, m), ringMesh(T, [[0.03,a*1.04,a*1.04,0],[-LOW+.02,a*.8,a*.8,0]], m, { pow: 2, rows: 36, seg: 22, cap: false, ripple: u => 0.1 * Math.abs(Math.sin(u * Math.PI * 4)) - 0.05 })); }); break;
      case 'straight': case 'jeans': case 'chino': case 'cargo': case 'wide': case 'leggings': case 'pjbottom': {
        const w = { leggings: 0.012, wide: 0.07, pjbottom: 0.06, cargo: 0.055 }[cut] ?? 0.034, b = grow(-0.02, 0.52, 0.018 + e + w * 0.35), l = B.leg * (0.5 + 0.5 * girth) + w + e * 0.8, k = B.knee * (0.7 + 0.3 * girth) + w + e * 0.8, hem = { leggings: 0.066, wide: 0.27, pjbottom: 0.17, straight: 0.145, jeans: 0.14, chino: 0.12, cargo: 0.15 }[cut] + e * 0.6;
        put(pelvis, ringMesh(T, [[-0.12, 0.12, 0.12, 0], ...b], m1, { rows: 24, cap: false }), band(0.44, 0.535, Math.min(0.04, 0.026 + w * 0.35) + e, m2));
        j.hip.forEach((hp, i) => { put(hp, ringMesh(T, [[0.14,l*.86,l*.9,-.02],[-0.06,l*1.02,l*1.08,0],[-0.4,lerp(l, k, 0.5) * (cut === 'wide' ? 1.12 : 1),lerp(l, k, 0.5) * (cut === 'wide' ? 1.12 : 1),0],[-TH-.02,k * (cut === 'wide' ? 1.3 : 1.06),k * (cut === 'wide' ? 1.3 : 1.06),.01]], m1, { pow: 2.1, rows: 22, seg: 28, cap: false, ripple: cut === 'leggings' ? null : fold })); put(j.knee[i], ball(T, k * (cut === 'wide' ? 1.2 : 1.02), m1, [0, 0, 0.01])); const low = ringMesh(T, [[0.03,k * (cut === 'wide' ? 1.3 : 1.05),k * (cut === 'wide' ? 1.3 : 1.05),.01],[-0.4,lerp(k, hem, 0.55),lerp(k, hem, 0.55),0],[-SH+.02,hem,hem,.01]], m1, { pow: 2.1, rows: 22, seg: 28, cap: false, ripple: cut === 'leggings' ? null : fold }); put(j.knee[i], cut === 'wide' || cut === 'pjbottom' ? flow(low, 0, 0.5) : low); if (cut === 'cargo') put(hp, box(T, 0.06, 0.22, 0.18, m2, [(i ? -1 : 1) * (l * 1.0), -0.5, 0])); }); break; }
      case 'mini': case 'midi': case 'dress': case 'knitdress': {
        const top = cut === 'dress' || cut === 'knitdress', hem = cut === 'mini' ? -0.42 : cut === 'knitdress' ? -0.6 : cut === 'dress' ? -0.72 : -0.86, fl = cut === 'mini' ? 0.13 : cut === 'knitdress' ? 0.05 : cut === 'dress' ? 0.27 : 0.2, b = grow(0.28, top ? 0.64 : 0.54, 0.026 + e), hipR = torso[2];
        if (top) { put(chest, ringMesh(T, [...grow(0.44, cut === 'dress' ? 1.2 : 1.47, 0.024 + e), ...(cut === 'dress' ? [] : [[1.52, .15, .13, -.012]])], m1, { rows: 34, cap: false })); if (cut === 'dress') for (const s of [1, -1]) put(chest, rope(T, [[0.17 * s, 1.18, torso[9][2] + 0.04], [0.2 * s, 1.4, 0.13], [0.18 * s, 1.44, -0.06], [0.16 * s, 1.18, -torso[9][2] + 0.02]], 0.014, m2, 24)); else sleeves(1.16, 1, m, 0.035, m2); }
        put(pelvis, flow(ringMesh(T, [[hem, hipR[1] + fl, hipR[2] + fl, 0],[hem * 0.5, hipR[1] + 0.05 + fl * 0.5, hipR[2] + 0.05 + fl * 0.5, -.01],[0.14, hipR[1] + 0.035 + e, hipR[2] + 0.04 + e, hipR[3]], ...b], m1, { rows: 34, seg: 64, cap: false, ripple: cut === 'knitdress' ? null : (u, a) => (1 - u) * (cut === 'midi' ? 0.045 : 0.05) * Math.sin(a * (cut === 'midi' ? 18 : 9)) }), 0, 1.2)); if (!top) put(pelvis, band(0.46, 0.545, 0.034 + e, m2)); break; }
      case 'boot': case 'tallboot': case 'ankle': j.knee.forEach(kn => { const h = cut === 'tallboot' ? -0.16 : -0.5, k = B.knee; put(kn, ringMesh(T, [[-SH-.04,.1,.13,.03],[-SH+.06,.1,.11,.0],[-0.52,k*.82,k*.86,0],[h,k * (cut === 'tallboot' ? 1.2 : 0.95),k * (cut === 'tallboot' ? 1.26 : 1),-.02]], m, { rows: 20, cap: false }), ringMesh(T, [[-SH+.02,.09,.12,.0],[-SH-.04,.098,.19,.08],[-SH-.1,.1,.22,.1]], m, { rows: 12 }), box(T, 0.19, 0.035, 0.46, m2, [0, -SH - 0.115, 0.09])); }); break;
      case 'heel': j.knee.forEach(kn => put(kn, ringMesh(T, [[-SH-.01,.085,.12,.02],[-SH-.06,.09,.2,.1],[-SH-.1,.085,.21,.12]], m, { rows: 12, cap: true }), ringMesh(T, [[-SH-.06,.03,.03,-.08],[-SH-.135,.012,.012,-.09]], m2, { rows: 6, seg: 14 }))); break;
      case 'loafer': j.knee.forEach(kn => put(kn, ringMesh(T, [[-SH+.0,.085,.11,.0],[-SH-.05,.098,.2,.09],[-SH-.11,.1,.23,.11]], m, { rows: 12 }), box(T, 0.15, 0.03, 0.06, m2, [0, -SH + 0.0, 0.15]), box(T, 0.19, 0.025, 0.45, dark, [0, -SH - 0.12, 0.1]))); break;
      case 'sneaker': j.knee.forEach(kn => { const k = sneaker(T); k.parts.upper.color.set(c1); k.parts.sole.color.set(c2); k.parts.logo.color.set(p.colors[2] || c2); k.group.scale.setScalar(0.195); k.group.rotation.y = -Math.PI / 2; k.group.position.set(0, -SH - 0.13, 0.06); put(kn, k.group); }); break;
      case 'beanie': put(head, ringMesh(T, [[0.3,.2,.225,0],[0.4,.2,.22,-.01],[0.52,.15,.17,-.015],[0.6,.04,.05,-.015],[0.61,.004,.004,-.015]], m, { pow: 2, rows: 24, cap: false }), ringMesh(T, [[0.285,.188,.213,0],[0.3,.198,.222,0],[0.36,.205,.23,0],[0.38,.196,.22,0]], m2, { pow: 2, rows: 8, cap: false }), ball(T, 0.075, m2, [0, 0.64, -0.015])); break;
      case 'cap': put(head, ringMesh(T, [[0.33,.19,.215,0],[0.44,.175,.2,-.01],[0.54,.1,.12,-.015],[0.58,.01,.01,-.015]], m, { pow: 2, rows: 16 })); { const v = ringMesh(T, [[0.325,.16,.2,.17],[0.345,.16,.2,.17]], m2, { rows: 2, pow: 2.6 }); put(head, v); } break;
      case 'shades': for (const s of [1, -1]) { const l = new T.Mesh(new T.CylinderGeometry(0.06, 0.055, 0.02, 24), new T.MeshPhysicalMaterial({ color: c2, roughness: 0.08, metalness: 0.4, clearcoat: 1 })); l.rotation.x = Math.PI / 2; l.position.set(0.075 * s, 0.27, 0.19); put(head, l, rope(T, [[0.13 * s, 0.28, 0.17], [0.175 * s, 0.27, 0.05], [0.17 * s, 0.24, -0.08]], 0.01, m, 14)); } put(head, rope(T, [[-0.03, 0.28, 0.2], [0.03, 0.28, 0.2]], 0.01, m, 4)); break;
      case 'scarf': put(chest, collar(0.185, 0.075, m)); { const oz = worn.outer ? 0.13 : 0, a = flow(ringMesh(T, [[0.72,.085,.022,.36 + oz],[1.2,.08,.03,.33 + oz],[1.5,.06,.04,.2 + oz * 0.4]], m, { rows: 20, seg: 20, pow: 4, cap: true }), 0, 1.6); a.position.x = 0.1; put(chest, a); for (let i = 0; i < 5; i++) put(chest, box(T, 0.018, 0.07, 0.012, m2, [0.04 + i * 0.03, 0.69, 0.36 + oz])); } break;
      case 'gloves': j.wrist.forEach(w => put(w, ringMesh(T, [[0.07,.062,.058,0],[-0.05,.07,.042,0],[-0.16,.076,.04,.004],[-0.27,.06,.032,.012],[-0.325,.02,.016,.016]], m, { rows: 16, seg: 20 }))); break;
      case 'bag': { const b = box(T, 0.36, 0.28, 0.12, m, [0.62, 0.02, 0.1]), f = box(T, 0.37, 0.13, 0.14, m2, [0.62, 0.1, 0.1]); put(chest, b, f, rope(T, [[0.5, 0.14, 0.1], [0.3, 0.8, 0.33], [-0.1, 1.42, 0.2], [-0.24, 1.46, -0.03], [-0.05, 1.25, -0.3], [0.4, 0.7, -0.3], [0.74, 0.14, 0.06]], 0.018, m2)); break; }
      case 'tote': put(j.wrist[0], box(T, 0.1, 0.4, 0.36, m, [0.02, -0.56, 0]), rope(T, [[0.02, -0.36, 0.1], [0, -0.18, 0.04], [0, -0.18, -0.04], [0.02, -0.36, -0.1]], 0.014, m2, 20)); break;
      case 'backpack': put(chest, ringMesh(T, [[0.5,.24,.12,-.42],[0.6,.29,.16,-.42],[1.1,.28,.15,-.4],[1.3,.2,.1,-.36]], m, { rows: 20, pow: 3.4 }), box(T, 0.36, 0.26, 0.08, m2, [0, 0.72, -0.58])); for (const s of [1, -1]) put(chest, rope(T, [[0.2 * s, 1.3, -0.32], [0.25 * s, 1.5, -0.06], [0.24 * s, 1.36, 0.2], [0.27 * s, 1.0, 0.26], [0.36 * s, 0.7, 0], [0.24 * s, 0.62, -0.34]], 0.024, m2)); break;
      case 'belt': { const b = grow(0.4, 0.54, 0.06 + e); put(pelvis, ringMesh(T, [[0.42, b[0][1], b[0][2], b[0][3]],[0.5, b[0][1] - 0.02, b[0][2] - 0.02, b[0][3]]], m, { rows: 3, cap: false })); const k = new T.Mesh(new T.TorusGeometry(0.05, 0.014, 8, 4), new T.MeshStandardMaterial({ color: c2, metalness: 0.9, roughness: 0.25 })); k.rotation.z = Math.PI / 4; k.position.set(0, 0.46, b[0][2] + 0.02); put(pelvis, k); break; }
    }
    if (p.pompoms) p.pompoms.forEach(([x, y, c]) => put(chest, ball(T, 0.05, fabric(T, 'wool', c), [x, y, front(0.07) - Math.abs(x) * 0.25 - Math.max(0, 1 - y) * 0.06])));
    if (p.leds) p.leds.forEach(([x, y, c], i) => { const b = ball(T, 0.022, new T.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1 }), [x, y, front(0.065) - Math.abs(x) * 0.25 - Math.max(0, 1 - y) * 0.06]); b.userData.led = i; put(chest, b); });
    return cut;
  }
  // ---------- pose and movement ----------
  const S = { x: 0, vx: 0, z: 0, vz: 0, last: 0 };
  const rot = (o, x = 0, y = 0, z = 0) => o.rotation.set(x, y, z);
  function setPose(p) { pose = p; }
  function update(t, dt) {
    const w = t * 5.2, walk = pose === 'walk', k = walk ? Math.sin(w) : 0, c = walk ? Math.cos(w) : 0;
    root.position.y = walk ? Math.abs(Math.cos(w)) * 0.035 - 0.02 : 0;
    rot(pelvis, 0, walk ? k * 0.12 : 0, pose === 'hip' ? 0.06 : walk ? c * 0.03 : 0); rot(chest, 0, walk ? -k * 0.2 : 0, pose === 'hip' ? -0.08 : 0); rot(head, 0, walk ? k * 0.08 : pose === 'hip' ? 0.2 : 0.05, 0);
    [0, 1].forEach(i => {
      const s = i ? -1 : 1, ph = walk ? (i ? -k : k) : 0;
      rot(j.hip[i], walk ? ph * 0.42 : 0, 0, pose === 'hip' ? (i ? -0.1 : 0.03) : s * 0.02); rot(j.knee[i], walk ? Math.max(0, (i ? -c : c)) * 0.62 : pose === 'hip' && i ? 0.12 : 0);
      if (pose === 'hip' && i === 0) { rot(j.shoulder[i], 0.18, 0, 0.78); rot(j.elbow[i], -0.15, 0, -1.72); } else { rot(j.shoulder[i], walk ? -ph * 0.42 : 0.04, 0, s * (gender === 'm' ? 0.2 : 0.17)); rot(j.elbow[i], walk ? -0.35 - Math.max(0, -ph) * 0.2 : -0.16, 0, 0); }
    });
    // springy hems: a damped spring pulled by turning and walking
    const turn = root.parent ? root.parent.rotation.y : 0, vel = dt ? (turn - S.last) / dt : 0; S.last = turn;
    const fx = -vel * 0.06, fz = walk ? Math.sin(w * 2) * 0.05 : 0;
    S.vx += ((fx - S.x) * 60 - S.vx * 6) * dt; S.x += S.vx * dt; S.vz += ((fz - S.z) * 60 - S.vz * 6) * dt; S.z += S.vz * dt; S.x = Math.max(-0.25, Math.min(0.25, S.x)); S.z = Math.max(-0.2, Math.min(0.2, S.z));
    const moving = walk || Math.abs(S.x) + Math.abs(S.vx) + Math.abs(S.z) > 0.004;
    if (moving) for (const f of flows) { const { rows, seg } = f.mesh.userData.grid, base = f.mesh.userData.base, A = f.mesh.geometry.attributes.position, a = A.array; for (let i = 0; i <= rows; i++) { const q = 1 - i / rows, pull = q * q * f.strength; for (let n = 0; n <= seg; n++) { const o = (i * (seg + 1) + n) * 3, ang = n / seg * 6.283, wave = Math.sin(ang * 3 + t * 6) * 0.02 * (Math.abs(S.x) * 8 + (walk ? 0.8 : 0)); a[o] = base[o] + (S.x * Math.sin(ang) + S.x * 0.3 + Math.cos(ang) * wave) * pull; a[o + 2] = base[o + 2] + (S.z + S.x * Math.cos(ang) * -0.6 + Math.sin(ang) * wave) * pull + (walk ? Math.sin(w) * Math.cos(ang) * 0.12 * pull : 0); } } A.needsUpdate = true; f.mesh.geometry.computeVertexNormals(); }
    entering = entering.filter(x => { x.t = Math.min(1, x.t + dt * 2.8); const q = 1 - Math.pow(1 - x.t, 3); x.m.position.y = x.y + (1 - q) * 0.5; return x.t < 1 && x.m.parent; });
    const settle = stale && !entering.length; if (settle) cover(true);
    let led = false; chest.traverse(o => { if (o.userData.led != null) { led = true; o.material.emissiveIntensity = 0.3 + 1.4 * Math.max(0, Math.sin(t * 4 + o.userData.led * 1.7)); } });
    return moving || led || settle || entering.length > 0;
  }
  return { group: root, wear, drop, setPose, update, get pose() { return pose; }, worn };
}
