// Thread: 3D mannequin, fitting room and Outfit Battle. Falls back to a 2D flat lay.
import { h, money, toast } from './dom.js';
import { art } from './art.js';
import { bundle } from './products.js';
import { draggable } from './drag.js';
import { frameCanvas, openPoster, svgImage, loadImg } from './poster.js';
import { PRODUCTS, STYLIST, RULES, FITTING, FRIENDS } from '../data.js';
import { product, addLine } from '../cart.js';
import { state, save, oncePerDay } from '../state.js';
import { track } from '../tracking.js';
import { earn, recordShare } from '../loyalty.js';
import { stage3d, floor, shadows } from '../3d/stage.js';
import { mannequin } from '../3d/models.js';

export const SLOTS = [['top', 'Tops'], ['bottom', 'Bottoms'], ['shoes', 'Shoes'], ['accessory', 'Extras']];
const WEAR = ['XS', 'S', 'M', 'L', 'XL'];
export const flatlay = items => h('div.flatlay', items.map(p => h('div', { style: { '--tint': p.colors[0] }, html: art(p.art, p.colors, p.name) })));
export async function outfitPoster(items, title, snap) {
  const img = snap ? await loadImg(snap) : null, arts = img ? [] : await Promise.all(items.map(p => svgImage(art(p.art, p.colors))));
  openPoster(frameCanvas({ title, sub: items.map(p => p.name).join(' + '), draw: (x, r) => {
    const g = x.createLinearGradient(0, r.y, 0, r.y + r.h); g.addColorStop(0, '#fff'); g.addColorStop(1, '#e3ddf2'); x.fillStyle = g; x.fillRect(r.x, r.y, r.w, r.h);
    if (img) { const k = Math.min(r.w / img.width, r.h / img.height); x.drawImage(img, r.x + (r.w - img.width * k) / 2, r.y + (r.h - img.height * k) / 2, img.width * k, img.height * k); }
    else arts.forEach((a, i) => x.drawImage(a, r.x + 20 + (i % 2) * r.w / 2, r.y + 40 + Math.floor(i / 2) * r.h / 2, r.w / 2 - 40, (r.w / 2 - 40) * 0.8));
  } }), { contentType: 'outfit', title: 'Your look', name: 'go-for-it-look.png' });
}

export function dressingRoom(suggest) {
  const worn = {}, sizes = {};
  for (const [k, id] of Object.entries(state.outfit || {})) { const p = product(id); if (p?.slot === k) worn[k] = p; }
  let tab = 'top', doll = null, rewarded = false;
  const flat = h('div.flatSlots'), rack = h('div.rack'), info = h('div.stack'), tabs = h('div.row');
  const st = stage3d({ label: 'Mannequin', camera: [0, 0.55, 8.6], target: [0, 0.18, 0], fov: 30, minAspect: 0.6, height: 'clamp(380px,62vh,560px)', limitX: 0.15, fallback: () => flat,
    onRotate: () => track('experience_interact', { feature: 'mannequin_3d', action: 'rotate' }),
    build: (T, root) => { root.rotation.y = -0.35; root.add(floor(T, -1.64)); doll = mannequin(T); root.add(doll.group); Object.entries(worn).forEach(([k, p]) => doll.wear(k, p, ease(k))); shadows(doll.group); const base = new T.Mesh(new T.CylinderGeometry(0.75, 0.8, 0.06, 48), new T.MeshStandardMaterial({ color: '#fff', roughness: 0.6 })); base.position.y = -1.68; base.receiveShadow = true; root.add(base); } });
  const ease = k => WEAR.indexOf(sizes[k] || FITTING.avatar) - WEAR.indexOf(FITTING.avatar);
  const items = () => SLOTS.map(([k]) => worn[k]).filter(Boolean);
  function wear(p) {
    worn[p.slot] = worn[p.slot] === p ? undefined : p; if (!worn[p.slot]) delete worn[p.slot];
    state.outfit = Object.fromEntries(Object.entries(worn).map(([k, x]) => [k, x.id])); save();
    if (worn[p.slot]) track('try_on', { item_id: p.id, size: p.sizes ? sizes[p.slot] || FITTING.avatar : 'one', slot: p.slot });
    dress(p.slot); draw();
    if (items().length === 4 && !rewarded) { rewarded = true; track('outfit_created', { method: 'mannequin', value: total(), currency: RULES.currency, items: items().map(x => x.id).join(',') }); if (oncePerDay('mannequin')) earn(RULES.points.build, 'outfit_created'); toast('A complete outfit', '🪞'); }
  }
  function dress(k) { if (doll) { doll.wear(k, worn[k], ease(k)); shadows(doll.slots[k]); st.redraw(); } }
  const total = () => +(items().reduce((a, p) => a + p.price, 0) * (items().length === 4 ? 1 - STYLIST.bundleDiscountPct / 100 : 1)).toFixed(2);
  function setSize(k, s) { sizes[k] = s; track('try_on', { item_id: worn[k].id, size: s, slot: k }); dress(k); draw(); }
  function draw() {
    tabs.replaceChildren(...SLOTS.map(([k, l]) => h('button.chip', { 'aria-pressed': String(tab === k), onclick: () => { tab = k; draw(); } }, l)));
    rack.replaceChildren(...PRODUCTS.filter(p => p.shop === 'thread' && p.slot === tab).map(p => draggable(h('button.hanger', { ev: 'try_on', 'aria-pressed': String(worn[tab] === p), onclick: () => wear(p) }, h('span', { html: art(p.art, p.colors) }), h('b', p.name), h('small', money(p.price))), { ghost: art(p.art, p.colors), target: () => st.el, onDrop: () => { if (worn[p.slot] !== p) wear(p); } })));
    flat.replaceChildren(...SLOTS.map(([k, l]) => h('div.flatSlot', worn[k] ? h('span', { html: art(worn[k].art, worn[k].colors, worn[k].name) }) : h('span.muted', l))));
    const w = worn[tab], list = items();
    info.replaceChildren(
      w && ['top', 'bottom'].includes(tab) ? h('div.fit', h('b', `Fitting room: ${w.name}`), h('div.row', WEAR.map(s => h('button.chip.mini', { ev: 'try_on', 'aria-pressed': String((sizes[tab] || FITTING.avatar) === s), onclick: () => setSize(tab, s) }, s))), h('p.muted.small', `${FITTING.note[ease(tab)]} on this avatar (size ${FITTING.avatar}).`)) : '',
      h('p', list.length ? list.map(p => p.name).join(' + ') : 'Drag a piece onto the mannequin, or tap it.'),
      h('p.price.xl', money(total()), list.length === 4 && h('span.tag', `Outfit -${STYLIST.bundleDiscountPct}%`)),
      h('div.row', h('button.btn', { ev: 'add_to_cart', disabled: list.length < 2, onclick: () => {
        const b = bundle('thread', 'outfit_' + list.map(p => p.id).join('-'), 'My outfit', list, list.length === 4 ? STYLIST.bundleDiscountPct : 0);
        b.option = ['top', 'bottom'].filter(k => worn[k]).map(k => `${k} ${sizes[k] || FITTING.avatar}`).join(', ');
        addLine(b, { source_feature: 'mannequin' }); toast('Your outfit is in the bag', '🛍️');
      } }, 'Add outfit'), h('button.btn.ghost', { ev: 'share', disabled: !list.length, onclick: () => outfitPoster(items(), 'My look', st.root ? st.snapshot() : null) }, 'Share image'),
      h('button.btn.ghost', { disabled: !list.length, onclick: () => { Object.keys(worn).forEach(k => { delete worn[k]; dress(k); }); state.outfit = {}; save(); rewarded = false; draw(); } }, 'Undress')));
    battle.update(list);
  }
  const battle = outfitBattle(suggest, () => st);
  draw();
  const el = h('section', h('h2', 'Dressing room'), h('div.maker', st.el, h('div.stack', tabs, rack, info)), battle.el);
  el.stop = () => { st.stop(); battle.stop(); };
  return el;
}

function outfitBattle(suggest) {
  const el = h('div.battle.panel'); let mine = [], rival = null, votes = null, timer = null, myVote = null;
  const stop = () => clearInterval(timer);
  const all = STYLIST.questions.map(q => q.options.map(o => o[0])), rnd = a => a[Math.floor(Math.random() * a.length)];
  function enter() {
    const r = suggest({ occ: rnd(all[0]), style: rnd(all[1]), budget: '999', tone: rnd(all[3]) });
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
  return { el, stop, update: list => { mine = list; draw(); } };
}
