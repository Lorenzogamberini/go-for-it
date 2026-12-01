// Couple runway: both mannequins walk together, each with their own outfit
import { h, money, openLayerEl, toast, reduced } from './dom.js';
import { state } from '../state.js';
import { track } from '../tracking.js';
import { PARTS } from '../data.js';
import { product, addLine } from '../cart.js';
import { stage3d, floor } from '../3d/stage.js';
import { mannequin2 } from '../3d/mannequin.js';
import { play } from '../audio.js';
import { find, lookBundle, outfitPoster, flatlay } from './outfit.js';
import { useThree } from './sweater.js';

const DEMO = { w: ['w3', 'w13', 'w14'], m: ['mn2', 'mn4', 'mn5', 'mn11'] };
function ensure(g) { const L = state.looks[g]; if (Object.keys(L).length >= 2) return; DEMO[g].map(product).filter(Boolean).forEach(p => { L[p.part] = { id: p.id, color: null, size: p.sizes?.includes('M') ? 'M' : null }; }); }
const items = g => PARTS.map(([k]) => state.looks[g][k] && find(state.looks[g][k].id)).filter(Boolean);
export function openRunway() {
  ['w', 'm'].forEach(ensure);
  track('runway_view', { mode: 'couple', women: items('w').length, men: items('m').length });
  let dolls = [], flashes = [], last = 0, t0 = 0;
  const st = stage3d({ label: 'Couple runway', camera: [0, 0.9, 9.4], target: [0, 0.1, 0], fov: 32, rotate: false, spin: false, minAspect: 0.9, height: 'clamp(320px,56vh,520px)', fallback: () => h('div.twoCol', flatlay(items('w')), flatlay(items('m'))),
    build: (T, root, api) => {
      useThree(T); api.scene.background = new T.Color('#12132e'); api.scene.fog = new T.Fog('#12132e', 9, 20); root.add(floor(T, -1.69, 30, 0.4));
      const walk = new T.Mesh(new T.BoxGeometry(3.6, 0.1, 26), new T.MeshPhysicalMaterial({ color: '#e9e6f2', roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.08 })); walk.position.set(0, -1.75, -6); walk.receiveShadow = true; root.add(walk);
      for (const s of [1, -1]) for (let i = 0; i < 9; i++) { const l = new T.Mesh(new T.SphereGeometry(0.06, 12, 10), new T.MeshBasicMaterial({ color: '#ffd25f' })); l.position.set(1.75 * s, -1.66, 2 - i * 2); root.add(l); }
      for (let i = 0; i < 4; i++) { const p = new T.PointLight('#ffffff', 0, 9, 1.4); p.position.set((i % 2 ? 1 : -1) * 3.2, 0.2, 2.5 - i); api.scene.add(p); flashes.push({ p, next: 400 + i * 500 }); }
      dolls = ['w', 'm'].map((g, i) => { const d = mannequin2(T, { gender: g }); d.setPose('walk'); const holder = new T.Group(); holder.position.x = i ? 0.78 : -0.78; holder.add(d.group); root.add(holder); PARTS.forEach(([k]) => { const w = state.looks[g][k], p = w && find(w.id); if (p) d.wear(k, p, 0, w.color, p.map || null); }); return { d, holder }; });
    } });
  st.frame = t => {
    if (!dolls.length) return false; if (!t0) t0 = t; const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t;
    const u = ((t - t0) / 1000 % 11) / 11, z = u < 0.62 ? -7 + u / 0.62 * 8.6 : 1.6 - (u - 0.62) / 0.38 * 8.6, back = u >= 0.62;
    dolls.forEach(({ d, holder }, i) => { holder.position.z = z - i * 0.25; holder.rotation.y += ((back ? Math.PI : 0) - holder.rotation.y) * Math.min(1, dt * 5); d.update(t / 1000 + i * 0.3, dt); });
    if (!reduced()) flashes.forEach(f => { if (t > f.next) { f.p.intensity = 26; f.next = t + 500 + Math.random() * 1600; } f.p.intensity *= 0.82; });
    return true;
  };
  const price = () => lookBundle('w').price + lookBundle('m').price;
  play('nightout');
  openLayerEl(h('div.stack', h('h2', 'Couple runway'), st.el, h('p', `${items('w').map(p => p.name).join(' + ')}. ${items('m').map(p => p.name).join(' + ')}.`), h('div.row',
    h('button.btn', { ev: 'add_to_cart', onclick: () => { const w = lookBundle('w'), m = lookBundle('m'); addLine({ id: 'couple_look', type: 'bundle', shop: 'thread', name: 'Couple look', price: +(w.price + m.price).toFixed(2), pieces: [...w.pieces, ...m.pieces], option: 'women and men' }, { source_feature: 'couple_runway' }); toast('Both outfits are in the bag', '💞'); } }, `Add both outfits to cart, ${money(price())}`),
    h('button.btn.ghost', { ev: 'share', onclick: () => outfitPoster([...items('w'), ...items('m')], 'Our look', st.root ? st.snapshot() : null) }, 'Share our look'))), { kind: 'modal.wide', label: 'Couple runway', onClose: () => { st.stop(); play('house'); } });
}
