// Thread dressing room: women's and men's mannequins, layered clothes, poses, size advisor, Outfit Battle. Falls back to a 2D flat lay.
import { h, money, toast } from './dom.js';
import { art } from './art.js';
import { bundle } from './products.js';
import { draggable } from './drag.js';
import { frameCanvas, openPoster, svgImage, loadImg } from './poster.js';
import { PRODUCTS, STYLIST, RULES, FITTING, FRIENDS, PART_OF, GENDER_OF, PARTS, HUES, POSES, SIZES } from '../data.js';
import { product, addLine } from '../cart.js';
import { state, save, oncePerDay } from '../state.js';
import { track } from '../tracking.js';
import { earn, recordShare } from '../loyalty.js';
import { stage3d, floor } from '../3d/stage.js';
import { mannequin2 } from '../3d/mannequin.js';
import { sweaterProduct, openSweater, useThree } from './sweater.js';
import { openRunway } from './runway.js';

const WEAR = ['XS', 'S', 'M', 'L', 'XL'];
export const partOf = p => p.part || PART_OF[p.art];
export const genderOf = p => p.gender || GENDER_OF[p.id] || 'u';
export const wardrobe = g => PRODUCTS.filter(p => p.shop === 'thread' && partOf(p) && ['u', g].includes(genderOf(p)));
export const find = id => id === 'my_sweater' ? sweaterProduct() : product(id);
export const flatlay = items => h('div.flatlay', items.map(p => h('div', { style: { '--tint': p.colors[0] }, html: art(p.art, p.colors, p.name) })));
export async function outfitPoster(items, title, snap) {
  const img = snap ? await loadImg(snap) : null, arts = img ? [] : await Promise.all(items.map(p => svgImage(art(p.art, p.colors))));
  openPoster(frameCanvas({ title, sub: items.map(p => p.name).join(' + '), draw: (x, r) => {
    const g = x.createLinearGradient(0, r.y, 0, r.y + r.h); g.addColorStop(0, '#fff'); g.addColorStop(1, '#e3ddf2'); x.fillStyle = g; x.fillRect(r.x, r.y, r.w, r.h);
    if (img) { const k = Math.min(r.w / img.width, r.h / img.height); x.drawImage(img, r.x + (r.w - img.width * k) / 2, r.y + (r.h - img.height * k) / 2, img.width * k, img.height * k); }
    else arts.forEach((a, i) => x.drawImage(a, r.x + 20 + (i % 2) * r.w / 2, r.y + 40 + Math.floor(i / 2) * r.h / 2, r.w / 2 - 40, (r.w / 2 - 40) * 0.8));
  } }), { contentType: 'outfit', title: 'Your look', name: 'go-for-it-look.png' });
}
// Size advice: a simple rule on height, weight, build and preferred fit (demo)
export function adviseSize({ height, weight, build, fit }, gender) {
  const bmi = weight / Math.pow(height / 100, 2), base = 0.45 + (bmi - (gender === 'm' ? 18.2 : 17.6)) / 2.9 + (height - (gender === 'm' ? 178 : 166)) / 22;
  return WEAR[Math.max(0, Math.min(4, Math.round(base + (SIZES.builds.find(b => b[0] === build)?.[2] || 0) + (SIZES.fits.find(f => f[0] === fit)?.[2] || 0))))];
}
const bodyShape = b => b ? { girth: Math.max(0.9, Math.min(1.28, 1 + (b.weight / Math.pow(b.height / 100, 2) - 21.5) * 0.022)), tall: Math.max(0.93, Math.min(1.07, 1 + (b.height - 172) / 400)) } : { girth: 1, tall: 1 };

export function dressingRoom(suggest) {
  let g = state.mannequin === 'm' ? 'm' : 'w', tab = 'top', doll = null, TT = null, root3 = null, rewarded = false, pose = 'stand', spin = false, finish = 'white', last = 0, rec = null;
  const look = () => state.looks[g];                              // part -> { id, color, size }
  const worn = () => PARTS.map(([k]) => [k, look()[k]]).filter(x => x[1]).map(([k, w]) => [k, find(w.id), w]).filter(x => x[1]);
  const items = () => worn().map(x => x[1]);
  const flat = h('div.flatSlots'), rack = h('div.rack'), info = h('div.stack'), tabs = h('div.row'), top = h('div.row'), on = h('div.row.wornRow'), bin = h('p.takeOff', h('span', { 'aria-hidden': 'true' }, '🧺'), ' Drop here to take off'), tools = h('div.row');
  const ease = w => WEAR.indexOf(w?.size || FITTING.avatar) - WEAR.indexOf(FITTING.avatar);
  const put = (k, w) => { const p = find(w.id); if (p) doll?.wear(k, p, ease(w), w.color || null, p.map || null); };
  function makeDoll() {
    if (!TT) return; if (doll) root3.remove(doll.group);
    doll = mannequin2(TT, { gender: g, finish, ...bodyShape(state.body) }); doll.setPose(pose); root3.add(doll.group); worn().forEach(([k, , w]) => put(k, w)); st.redraw();
  }
  const st = stage3d({ label: 'Mannequin', camera: [0, 0.5, 8.8], target: [0, 0.16, 0], fov: 30, minAspect: 0.62, spin: false, height: 'clamp(420px,68vh,620px)', limitX: 0.15, fallback: () => flat, envIntensity: 0.75,
    onRotate: () => track('experience_interact', { feature: 'mannequin_3d', action: 'rotate' }),
    build: (T, root, api) => {
      TT = T; useThree(T); root3 = root; root.rotation.y = -0.35; root.add(floor(T, -1.695, 12, 0.34));
      const rim = new T.DirectionalLight('#cfe0ff', 1.6); rim.position.set(-4, 4, -5); api.scene.add(rim);
      const base = new T.Mesh(new T.CylinderGeometry(0.95, 1, 0.07, 64), new T.MeshPhysicalMaterial({ color: '#f5f2ec', roughness: 0.12, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.06 })); base.position.y = -1.735; base.receiveShadow = true; root.add(base);
      makeDoll();
    } });
  st.frame = t => { if (!doll) return false; const dt = Math.min(0.05, (t - (last || t)) / 1000); last = t; return doll.update(t / 1000, dt); };
  const total = () => +(items().reduce((a, p) => a + p.price, 0) * (items().length >= 4 ? 1 - STYLIST.bundleDiscountPct / 100 : 1)).toFixed(2);
  function wear(p, color, quiet) {
    const k = partOf(p), L = look();
    if (L[k]?.id === p.id && !color && !quiet) return takeOff(k, 'rack');
    if (k === 'dress') ['top', 'bottom'].forEach(x => { delete L[x]; doll?.drop(x); });
    if (['top', 'bottom'].includes(k) && L.dress) { delete L.dress; doll?.drop('dress'); }
    L[k] = { id: p.id, color: color || L[k]?.id === p.id && L[k].color || null, size: p.sizes?.includes('M') ? rec || L[k]?.size || FITTING.avatar : null };
    save(); put(k, L[k]); if (['dress', 'bottom'].includes(k) && L.outer) put('outer', L.outer); if (k === 'outer' && L.neck) put('neck', L.neck);
    if (!quiet) track('try_on', { item_id: p.id, layer: k, size: L[k].size || 'one', gender: g });
    draw();
    if (items().length >= 4 && !rewarded) { rewarded = true; track('outfit_created', { method: 'mannequin', gender: g, value: total(), total_value: total(), currency: RULES.currency, items: items().map(x => x.id).join(',') }); if (oncePerDay('mannequin')) earn(RULES.points.build, 'outfit_created'); toast('A complete outfit', '🪞'); }
  }
  function takeOff(k, how) { if (how && look()[k]) track('experience_interact', { feature: 'mannequin_3d', action: 'take_off', method: how, item_id: look()[k].id }); delete look()[k]; save(); doll?.drop(k); st.redraw(); draw(); }
  function dressAll(list, source) { const L = look(); Object.keys(L).forEach(k => { delete L[k]; doll?.drop(k); }); list.forEach(p => wear(p, null, true)); track('outfit_created', { method: source, gender: g, value: total(), total_value: total(), currency: RULES.currency, items: list.map(p => p.id).join(',') }); el.querySelector('.maker').scrollIntoView({ block: 'nearest' }); }
  const pickGender = x => { if (g === x) return; g = x; state.mannequin = x; save(); rewarded = false; track('mannequin_select', { gender: x === 'w' ? 'women' : 'men' }); if (!list(tab).length) tab = 'top'; makeDoll(); draw(); onGender.forEach(f => f(g)); };
  const onGender = new Set(), list = k => [...(k === 'top' && state.sweater ? [sweaterProduct()] : []), ...wardrobe(g).filter(p => partOf(p) === k)];
  function draw() {
    top.replaceChildren(...[['w', 'Women'], ['m', 'Men']].map(([x, l]) => h('button.chip', { ev: 'mannequin_select', 'aria-pressed': String(g === x), onclick: () => pickGender(x) }, l)), ...POSES.map(([id, l]) => h('button.chip.mini', { ev: 'mannequin_pose', 'aria-pressed': String(pose === id), onclick: () => { pose = id; doll?.setPose(id); st.redraw(); track('mannequin_pose', { pose: id }); draw(); } }, l)));
    tools.replaceChildren(h('button.chip.mini', { 'aria-pressed': String(spin), onclick: () => { spin = !spin; st.setAuto(spin); draw(); } }, 'Turntable'), h('button.chip.mini', { 'aria-label': 'Zoom in', onclick: () => st.zoom?.(1.2) }, '＋'), h('button.chip.mini', { 'aria-label': 'Zoom out', onclick: () => st.zoom?.(1 / 1.2) }, '－'), h('button.chip.mini', { onclick: () => { finish = finish === 'white' ? 'wood' : 'white'; makeDoll(); draw(); } }, finish === 'white' ? 'Wooden mannequin' : 'White mannequin'), h('button.chip.mini', { ev: 'runway_view', onclick: () => openRunway() }, 'Couple runway'), h('button.chip.mini', { ev: 'customize_product', onclick: () => openSweater(() => { const p = sweaterProduct(); delete look().top; wear(p, null, true); track('try_on', { item_id: p.id, layer: 'top', gender: g }); }) }, 'Design an ugly sweater'));
    tabs.replaceChildren(...PARTS.filter(([k]) => list(k).length).map(([k, l]) => h('button.chip.mini', { 'aria-pressed': String(tab === k), onclick: () => { tab = k; draw(); } }, l)));
    rack.replaceChildren(...list(tab).map(p => draggable(h('button.hanger', { ev: 'try_on', 'aria-pressed': String(look()[tab]?.id === p.id), onclick: () => wear(p) }, h('span', { html: art(p.art, p.colors) }), h('b', p.name), h('small', money(p.price))), { ghost: art(p.art, p.colors), target: () => st.el, onDrop: () => { if (look()[partOf(p)]?.id !== p.id) wear(p); } })));
    flat.replaceChildren(...PARTS.slice(0, 6).map(([k, l]) => { const w = look()[k], p = w && find(w.id); return h('div.flatSlot', p ? h('span', { html: art(p.art, [w.color || p.colors[0], ...p.colors.slice(1)], p.name) }) : h('span.muted', l)); }));
    const all = worn(), w = look()[tab], p = w && find(w.id);
    on.replaceChildren(...(all.length ? [h('small.muted', 'Press a name to take it off, or drag it to the basket:'), ...all.map(([k, q]) => draggable(h('button.chip.mini', { ev: 'experience_interact', 'aria-label': `Take off ${q.name}`, onclick: () => takeOff(k, 'tap') }, q.name, ' ✕'), { ghost: art(q.art, q.colors), target: () => [bin, rack], onStart: (x, y) => { const r = bin.getBoundingClientRect(); bin.classList.toggle('float', r.top < 130 || r.bottom > innerHeight - 110); bin.classList.toggle('up', y > innerHeight * 0.66); }, onDrop: () => takeOff(k, 'drag') }))] : [])); bin.hidden = !all.length;
    info.replaceChildren(
      p ? h('div.fit', h('b', p.name), h('div.row', h('small', 'Colour'), [p.colors[0], ...HUES.filter(c => c.toLowerCase() !== p.colors[0].toLowerCase())].map((c, i) => h('button.swatch', { 'aria-label': i ? `Colour ${i}` : 'Original colour', 'aria-pressed': String((w.color || p.colors[0]) === c), style: { background: c }, onclick: () => wear(p, c) }))),
        p.sizes?.includes('M') && h('div.row', h('small', 'Size'), WEAR.map(s => h('button.chip.mini', { ev: 'select_size', 'aria-pressed': String(w.size === s), onclick: () => { w.size = s; save(); put(tab, w); track('select_size', { size: s, recommended: rec || 'none', item_id: p.id }); draw(); } }, s, rec === s ? ' ★' : ''))), p.sizes?.includes('M') && h('p.muted.small', `${FITTING.note[ease(w)]} on this mannequin.`), p.fabric && h('p.muted.small', `Fabric: ${p.fabric}.`)) : '',
      advisor(),
      h('p', all.length ? items().map(x => x.name).join(' + ') : 'Drag a piece onto the mannequin, or tap it.'),
      h('p.price.xl', money(total()), items().length >= 4 && h('span.tag', `Outfit -${STYLIST.bundleDiscountPct}%`)),
      h('div.row', h('button.btn', { ev: 'add_to_cart', disabled: items().length < 2, onclick: () => { addLine(lookBundle(g), { source_feature: 'mannequin', gender: g }); toast('Your outfit is in the bag', '🛍️'); } }, 'Add outfit to cart'), h('button.btn.ghost', { ev: 'share', disabled: !all.length, onclick: () => outfitPoster(items(), 'My look', st.root ? st.snapshot() : null) }, 'Share image'),
        h('button.btn.ghost', { disabled: !all.length, onclick: () => { Object.keys(look()).forEach(k => { delete look()[k]; doll?.drop(k); }); save(); st.redraw(); rewarded = false; draw(); } }, 'Undress')));
    battle.update(items());
  }
  const typical = x => ({ height: x === 'm' ? 180 : 168, weight: x === 'm' ? 76 : 60 });
  const B0 = state.body ? { ...state.body } : { ...typical(g), build: 'medium', fit: 'regular' };
  onGender.add(x => { if (!state.body) Object.assign(B0, typical(x)); rec = null; draw(); });
  const out = h('p', { role: 'status' });
  function advisor() {
    const num = (k, min, max, l) => h('label', l + ' ', h('input', { type: 'number', min, max, value: B0[k], 'aria-label': l, onchange: e => { B0[k] = Math.max(min, Math.min(max, +e.target.value || B0[k])); e.target.value = B0[k]; } }));
    const set = (k, opts, l) => h('div.row', h('small', l), opts.map(([id, t]) => h('button.chip.mini', { 'aria-pressed': String(B0[k] === id), onclick: e => { B0[k] = id; e.currentTarget.parentNode.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); } }, t)));
    const d = h('details.redeem', { open: advOpen }, h('summary', rec ? `Size advisor: ${rec}` : 'Size advisor'), h('div.stack', num('height', ...SIZES.heights, 'Height in cm'), num('weight', ...SIZES.weights, 'Weight in kg'), set('build', SIZES.builds, 'Build'), set('fit', SIZES.fits, 'Fit'), h('button.chip', { ev: 'size_recommendation', onclick: () => { state.body = { ...B0 }; rec = adviseSize(B0, g); Object.values(look()).forEach(w => { if (w.size) w.size = rec; }); save(); track('size_recommendation', { recommended_size: rec, category: 'all', gender: g }); makeDoll(); out.textContent = `Take size ${rec}. The mannequin now has your proportions. Fewer returns: 9 customers in 10 keep the recommended size (demo figure).`; draw(); } }, 'Recommend my size'), out));
    d.addEventListener('toggle', () => { advOpen = d.open; }); return d;
  }
  let advOpen = false;
  const battle = outfitBattle(suggest, () => g);
  const el = h('section', h('h2', 'Dressing room'), top, h('div.maker', h('div.stack', st.el, h('div.worn', on, h('div.takeBox', bin)), tools), h('div.stack', tabs, rack, info)), battle.el);
  draw();
  el.stop = () => { st.stop(); battle.stop(); };
  el.dressAll = dressAll; el.gender = () => g; el.onGender = f => onGender.add(f);
  return el;
}
// The outfit of one mannequin as a bundle for the bag
export function lookBundle(g, name = 'My outfit') {
  const L = state.looks[g], list = PARTS.map(([k]) => L[k] && find(L[k].id)).filter(Boolean), b = bundle('thread', `outfit_${g}_` + list.map(p => p.id).join('-'), name, list, list.length >= 4 ? STYLIST.bundleDiscountPct : 0);
  b.option = PARTS.map(([k]) => L[k]?.size && `${k} ${L[k].size}`).filter(Boolean).join(', '); return b;
}

function outfitBattle(suggest, gender) {
  const el = h('div.battle.panel'); let mine = [], rival = null, votes = null, timer = null, myVote = null;
  const stop = () => clearInterval(timer);
  const all = STYLIST.questions.map(q => q.options.map(o => o[0])), rnd = a => a[Math.floor(Math.random() * a.length)];
  function enter() {
    const r = suggest({ occ: rnd(all[0]), style: rnd(all[1]), budget: '999', tone: rnd(all[3]) }, 3, gender());
    rival = { by: rnd(FRIENDS), items: rnd(r).items }; votes = { me: 0, rival: 0, log: [] }; myVote = null;
    recordShare('outfit_battle', 'outfit');
    const voters = ['Giulia', 'Tomek', 'Ana', 'Kuba', 'Zofia', 'Marta', 'Leo'].filter(n => n !== rival.by.name);
    stop(); timer = setInterval(() => { const n = voters.shift(); if (!n || !el.isConnected) return stop(); const side = Math.random() < 0.55 ? 'me' : 'rival'; votes[side]++; votes.log.unshift(`${n} chose ${side === 'me' ? 'your look' : `${rival.by.name}'s look`}`); draw(); }, 1300);
    draw();
  }
  function vote(side) { if (myVote) return; myVote = side; votes[side]++; track('vote', { choice: side === 'me' ? 'own_outfit' : 'rival_outfit', battle: 'outfit' }); if (oncePerDay('vote')) earn(RULES.points.vote, 'outfit_vote'); draw(); }
  function draw() {
    if (!rival) return el.replaceChildren(h('h2', 'Outfit Battle'), h('p', 'Put your look up against a friend (demo) and let the mall vote.'), h('button.btn', { ev: 'share', disabled: mine.length < 3, onclick: enter }, mine.length < 3 ? 'Dress at least three pieces first' : 'Publish my look'));
    const sum = votes.me + votes.rival || 1, side = (k, label, its) => h('div.fighter', h('b', label), flatlay(its), h('div.bar', h('i', { style: { width: votes[k] / sum * 100 + '%' } })), h('span', `${votes[k]} ${votes[k] === 1 ? 'vote' : 'votes'}`), h('button.chip', { ev: 'vote', disabled: !!myVote, onclick: () => vote(k) }, myVote === k ? 'Your vote' : 'Vote'));
    el.replaceChildren(h('h2', 'Outfit Battle'), h('div.fighters', side('me', 'Your look', rival.mine || (rival.mine = [...mine])), side('rival', `${rival.by.name}'s look (demo)`, rival.items)), h('p.muted.small', { role: 'status' }, votes.log[0] || 'Votes are coming in (simulated).'), h('button.chip', { disabled: mine.length < 3, onclick: enter }, 'New battle'));
  }
  draw();
  return { el, stop, update: l => { mine = l; draw(); } };
}
