// 3D room planner: drag furniture on the floor. If 3D is missing the 2D planner takes its place.
import { h, money, toast } from './dom.js';
import { art } from './art.js';
import { product, addLine } from '../cart.js';
import { track } from '../tracking.js';
import { bundle } from './products.js';
import { oncePerDay } from '../state.js';
import { earn } from '../loyalty.js';
import { RULES } from '../data.js';
import { stage3d } from '../3d/stage.js';
import { furniture } from '../3d/models.js';
import { can3D } from '../3d/lib.js';
import { planner } from './planner.js';

export function roomPlanner(opts) {
  const { shop, conf, title } = opts, host = h('div');
  if (!can3D()) { host.append(planner(opts)); host.stop = () => {}; return host; }
  let placed = [], sel = null, drag = null, T, ring;
  const W = 2.5, D = 2.1, total = h('div.readout'), actions = h('div.row'), side = h('div.sceneSide');
  const st = stage3d({ label: title, camera: [3.6, 3.5, 5.4], target: [0, 0.5, -0.2], fov: 38, rotate: false, spin: false, height: 'clamp(300px,54vh,500px)',
    fallback: () => { host.replaceChildren(planner(opts)); return h('span'); },
    build: (three, root, api) => {
      T = three; const mat = (c, r = 0.95) => new T.MeshStandardMaterial({ color: c, roughness: r });
      const add = (g, m, p, rot) => { const k = new T.Mesh(g, m); k.position.set(...p); if (rot) k.rotation.set(...rot); k.receiveShadow = true; root.add(k); return k; };
      add(new T.BoxGeometry(W * 2, 0.1, D * 2), mat('#c79a6b'), [0, -0.05, 0]);
      for (let i = -4; i <= 4; i++) add(new T.BoxGeometry(W * 2, 0.002, 0.012), mat('#a9794b'), [0, 0.001, i * 0.46]);
      add(new T.BoxGeometry(W * 2, 2.5, 0.1), mat('#eee3d2'), [0, 1.25, -D - 0.05]); add(new T.BoxGeometry(0.1, 2.5, D * 2 + 0.1), mat('#e2d5c1'), [-W - 0.05, 1.25, -0.05]);
      add(new T.BoxGeometry(1.5, 1.2, 0.04), new T.MeshBasicMaterial({ color: '#bfe0f7' }), [0.6, 1.45, -D + 0.01]); for (const [w, hh, x, y] of [[1.6, 0.06, 0.6, 2.06], [1.6, 0.06, 0.6, 0.84], [0.06, 1.26, -0.17, 1.45], [0.06, 1.26, 1.37, 1.45], [0.04, 1.2, 0.6, 1.45]]) add(new T.BoxGeometry(w, hh, 0.07), mat('#ffffff'), [x, y, -D + 0.03]);
      ring = new T.Mesh(new T.RingGeometry(0.5, 0.56, 48), new T.MeshBasicMaterial({ color: '#ffb238' })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; ring.visible = false; root.add(ring);
      bind(api);
    } });
  function bind(api) {
    const ray = new T.Raycaster(), plane = new T.Plane(new T.Vector3(0, 1, 0), 0), v = new T.Vector2(), hit = new T.Vector3(), c = api.canvas;
    c.classList.add('grab');
    const aim = e => { const r = c.getBoundingClientRect(); v.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(v, api.camera); };
    c.addEventListener('pointerdown', e => {
      aim(e); const hits = ray.intersectObjects(placed.map(p => p.mesh), true); let o = hits[0]?.object; while (o && !placed.some(p => p.mesh === o)) o = o.parent;
      sel = placed.find(p => p.mesh === o) || null; if (sel && ray.ray.intersectPlane(plane, hit)) { drag = { dx: sel.mesh.position.x - hit.x, dz: sel.mesh.position.z - hit.z }; c.setPointerCapture(e.pointerId); }
      mark();
    });
    c.addEventListener('pointermove', e => { if (!drag || !sel) return; aim(e); if (ray.ray.intersectPlane(plane, hit)) move(hit.x + drag.dx, hit.z + drag.dz); });
    const up = () => { drag = null; }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    c.addEventListener('keydown', e => { if (!sel) return; const k = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, -0.15], ArrowDown: [0, 0.15] }[e.key]; if (k) { e.preventDefault(); move(sel.mesh.position.x + k[0], sel.mesh.position.z + k[1]); } if (e.key === 'r') turn(); if (e.key === 'Delete' || e.key === 'Backspace') remove(sel); });
  }
  const lim = (v, m) => Math.max(-m, Math.min(m, v));
  const reach = { sofa: 1.05, rug: 0.98, chair: 0.48 };
  function move(x, z) { const r = reach[sel.p.art] || 0.36; sel.mesh.position.set(lim(x, W - r), 0, lim(z, D - Math.min(r, 0.95))); mark(); }
  function mark() { if (ring) { ring.visible = !!sel; if (sel) { ring.position.x = sel.mesh.position.x; ring.position.z = sel.mesh.position.z; ring.scale.setScalar(sel.p.art === 'sofa' || sel.p.art === 'rug' ? 2 : 1); } } st.redraw(); draw(); }
  function turn() { if (sel) { sel.mesh.rotation.y += Math.PI / 4; st.redraw(); } }
  function remove(x) { st.root.remove(x.mesh); placed = placed.filter(p => p !== x); if (sel === x) sel = null; mark(); }
  const SPOT = { rug: [0.2, 0.3], sofa: [0.3, -1.45], lamp: [-1.9, -1.5], plant: [1.95, -1.55], table: [0.3, 0.1], chair: [-1.6, 0.3] };
  function add(id) {
    if (!T) return; if (placed.length >= 14) return toast('That is a full room', '📦');
    const p = product(id), mesh = furniture(T, p), [x, z] = SPOT[p.art] || [0, 0], n = placed.filter(q => q.p === p).length;
    mesh.position.set(lim(x + n * 0.5, W - (reach[p.art] || 0.36)), 0, lim(z + n * 0.3, D - 0.45)); if (p.art === 'chair') mesh.rotation.y = Math.PI / 3;
    st.root.add(mesh); sel = { p, mesh }; placed.push(sel);
    if (placed.length === 1) track('experience_interact', { feature: 'room_planner', action: 'start', mode: '3d' });
    mark();
  }
  function draw() {
    const net = placed.reduce((a, x) => a + x.p.price, 0) * (1 - conf.discountPct / 100);
    total.replaceChildren(h('span.big', money(net)), h('span.muted', placed.length ? `${placed.length} ${placed.length === 1 ? 'piece' : 'pieces'}, ${conf.discountPct}% off as a set` : 'Tap a piece to place it, then drag it around.'));
    actions.replaceChildren(h('button.btn', { ev: 'room_designed', disabled: !placed.length, onclick: () => {
      track('room_designed', { type: 'room', mode: '3d', items: placed.map(x => x.p.id).join(','), value: +net.toFixed(2), currency: RULES.currency });
      addLine(bundle(shop, 'room_' + placed.map(x => x.p.id).join('-'), 'My room', placed.map(x => x.p), conf.discountPct), { source_feature: 'room_planner' });
      if (oncePerDay('plan_room')) earn(RULES.points.build, 'room_designed');
      toast('Your room is in the bag', '🛍️');
    } }, 'Add room to bag'), h('button.btn.ghost', { disabled: !sel, onclick: turn }, 'Turn'), h('button.btn.ghost', { disabled: !sel, onclick: () => remove(sel) }, 'Remove'), h('button.btn.ghost', { disabled: !placed.length, onclick: () => [...placed].forEach(remove) }, 'Clear'));
  }
  side.append(...conf.items.map(id => { const p = product(id); return h('button.ing', { ev: 'experience_interact', onclick: () => add(id) }, h('span.ingArt.tall', { html: art(p.art, p.colors) }), h('span', p.name), h('small', money(p.price))); }));
  draw();
  host.append(h('section', h('h2', title), h('div.planner', h('div.stack', st.el, total, actions), side)));
  host.stop = st.stop;
  return host;
}
