// Cone Tower challenge: the scoop swings, tap to drop it, keep the tower standing
import { h, toast } from './dom.js';
import { CONE_TOWER as C, RULES } from '../data.js';
import { state, save, oncePerDay } from '../state.js';
import { track } from '../tracking.js';
import { earn } from '../loyalty.js';
import { physicsStack } from './physics.js';
import { frameCanvas, openPoster, svgImage } from './poster.js';

const scoop = c => `<svg viewBox="0 0 84 46" style="height:46px;overflow:visible" aria-hidden="true"><path d="M2 34Q0 2 42 1t40 33q2 10-8 9t-12-4-11 5-12-5-12 5-11-5-12 4-10-9z" fill="${c}" stroke="rgba(20,20,40,.22)" stroke-width="1.6"/><path d="M18 16q8-9 20-9" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/></svg>`;
export function coneTower() {
  let phys = null, on = false, n = 0, raf = 0, x = 0, next = null, dead = false, colors = [], locked = false;
  const tower = h('div.tower'), swing = h('div.swing'), stage = h('div.stage.coneStage', { role: 'group', 'aria-label': 'Cone tower' }, tower, swing, h('div.coneBase', { html: '<svg viewBox="0 0 110 100" aria-hidden="true"><path d="M8 4h94L55 98z" fill="#d99a4e"/><path d="M22 18l50 44M88 18L38 62M14 6l54 60M96 6L42 66" stroke="#a86f2d" stroke-width="3"/><rect x="2" y="0" width="106" height="14" rx="7" fill="#e8b36b"/></svg>' }));
  const info = h('p.price.xl', { role: 'status' }, 'Stack the scoops'), board = h('ol.board'), row = h('div.row');
  const ready = physicsStack(tower, { plateW: 92, sway: 0.012, maxSway: 0.12, floorY: 120, room: () => (stage.clientHeight || 420) - 190, onFall: () => end() }).then(p => { if (dead) p.stop(); else phys = p; }).catch(() => { stage.replaceChildren(h('p.center', 'This challenge needs a connection to load its physics. The cone builder below still works.')); row.replaceChildren(); });
  const pickNext = () => { next = C.colors[Math.floor(Math.random() * C.colors.length)]; swing.innerHTML = scoop(next); };
  function loop(t) { if (!on || dead) return; raf = requestAnimationFrame(loop); x = Math.sin(t / Math.max(330, 760 - n * 34)) * Math.min(120, stage.clientWidth / 2 - 60); swing.style.transform = `translateX(${x}px)`; }
  function start() { if (!phys) return; phys.clear(); n = 0; colors = []; locked = false; on = true; pickNext(); swing.hidden = false; info.textContent = '0 scoops'; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); track('experience_interact', { feature: 'cone_tower', action: 'start' }); draw(); }
  function dropIt() {
    if (!on || locked || !phys) return; locked = true;
    const body = phys.add(scoop(next), { w: 72, dw: 84, h: 46, dx: x * 0.62, drop: 120, chamfer: 14 }); colors.push(next); swing.hidden = true;
    setTimeout(() => { if (!on || dead) return; if (body.position.y < -8) n++; info.textContent = `${n} ${n === 1 ? 'scoop' : 'scoops'}`; locked = false; pickNext(); swing.hidden = false; }, 950);
  }
  function end() {
    if (!on) return; on = false; swing.hidden = true; cancelAnimationFrame(raf);
    info.textContent = `It fell after ${n} ${n === 1 ? 'scoop' : 'scoops'}`;
    track('item_built', { item_type: 'ice_cream_tower', layers: n }); track('game_played', { game: 'cone_tower', score: n });
    if (n > state.coneBest) { state.coneBest = n; save(); }
    if (n >= 3 && oncePerDay('cone')) earn(RULES.points.build, 'cone_tower');
    draw(); rank();
  }
  async function poster() {
    const k = Math.max(1, Math.min(state.coneBest || n, 12)), cs = Array.from({ length: k }, (_, i) => colors[i] || C.colors[i % 6]), H = 110 + k * 36;
    const img = await svgImage(`<svg viewBox="0 0 160 ${H}"><path d="M33 ${H - 100}h94L80 ${H - 4}z" fill="#d99a4e"/>${cs.map((c, i) => `<g transform="translate(${38 + (i % 2 ? 4 : -4)} ${H - 142 - i * 36})">${scoop(c).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`).join('')}</svg>`, 480, H * 3);
    openPoster(frameCanvas({ title: `${k} scoops high`, sub: 'Cone Tower challenge', theme: 'day', draw: (c, r) => { c.fillStyle = '#ffe3ee'; c.fillRect(r.x, r.y, r.w, r.h); const s = Math.min(0.92 * r.w / img.width, 0.92 * r.h / img.height); c.drawImage(img, r.x + (r.w - img.width * s) / 2, r.y + r.h - 30 - img.height * s, img.width * s, img.height * s); } }), { contentType: 'ice_cream', title: 'Your tower', name: 'go-for-it-cone.png' });
  }
  function draw() { row.replaceChildren(...(on ? [h('button.btn', { ev: 'experience_interact', onclick: dropIt }, 'Drop')] : [h('button.btn', { ev: 'game_played', onclick: () => ready.then(start) }, n ? 'Try again' : 'Start'), n > 0 && h('button.btn.ghost', { ev: 'share', onclick: poster }, 'Share image')].filter(Boolean))); }
  function rank() { board.replaceChildren(...[...C.leaderboard, ...(state.coneBest ? [{ name: 'You', score: state.coneBest, me: true }] : [])].sort((a, b) => b.score - a.score).map(r => h('li' + (r.me ? '.me' : ''), h('span.grow', r.name), h('b', String(r.score))))); }
  stage.addEventListener('pointerdown', dropIt); swing.hidden = true; draw(); rank();
  const el = h('section', h('h2', 'Tower challenge'), h('div.maker', h('div.stack', stage), h('div.stack', info, h('p', 'Tap the stage or press Drop when the scoop is over the cone. It speeds up.'), row, h('h3', 'High scores'), board)));
  el.stop = () => { dead = true; on = false; cancelAnimationFrame(raf); phys?.stop(); };
  return el;
}
