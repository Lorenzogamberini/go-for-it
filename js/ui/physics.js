// A physical stack of drawn layers (Matter.js). x = 0 is the centre, y = 0 the plate, up is negative.
import { h, reduced } from './dom.js';
import { loadMatter } from '../3d/lib.js';

export async function physicsStack(tower, { plateW, plateY = 0, sway = 0.006, maxSway = 0.15, floorY = 70, room, onFall }) {
  const M = await loadMatter(), engine = M.Engine.create({ positionIterations: 12, velocityIterations: 10 });
  engine.gravity.y = 1;
  const plate = M.Bodies.rectangle(0, plateY + 20, plateW, 40, { isStatic: true, friction: 1 });
  M.Composite.add(engine.world, plate);
  let items = [], raf = 0, last = 0, fallen = false, dead = false, fit = 1, boost = 1;
  const api = {
    get count() { return items.length; }, get fallen() { return fallen; },
    topY: () => items.reduce((m, i) => Math.min(m, i.body.bounds.min.y), 0),
    add(svg, { w, h: hh, dw = w, dx = 0, drop = 70, chamfer = 4, ox = 0 }) {
      const bh = Math.max(9, hh - 1), y = api.topY() - drop - bh / 2;
      const body = M.Bodies.rectangle(dx, y, w, bh, { friction: 0.95, frictionStatic: 3, restitution: 0, density: 0.0012, slop: 0.02, chamfer: { radius: Math.min(chamfer, bh / 2 - 1) } });
      const el = h('div.layer.phys', { style: { width: dw + 'px', 'z-index': items.length + 1 }, html: svg });
      items.push({ body, el, dw, hh, ox }); tower.append(el); M.Composite.add(engine.world, body);
      return body;
    },
    pop() { const i = items.pop(); if (i) { M.Composite.remove(engine.world, i.body); i.el.remove(); } },
    clear() { while (items.length) api.pop(); fallen = false; },
    shake(v) { boost = v; },
    settled: () => items.every(i => i.body.speed < 0.5),
    stop() { dead = true; cancelAnimationFrame(raf); M.Engine.clear(engine); },
  };
  function loop(t) {
    if (dead) return; raf = requestAnimationFrame(loop);
    if (!tower.isConnected) return;
    const dt = Math.min(600, t - (last || t)); last = t;      // slow devices catch up instead of playing in slow motion
    const tilt = reduced() ? 0 : Math.sin(t / 620) * Math.min(maxSway, items.length * sway) * boost;
    engine.gravity.x = tilt;
    for (let left = dt; left > 0; left -= 1000 / 60) M.Engine.update(engine, 1000 / 60);
    const rest = items.reduce((m, i) => i.body.speed < 1.2 ? Math.min(m, i.body.bounds.min.y) : m, 0);
    const need = -rest + 100, target = Math.min(1, (room() - 20) / need); fit += (target - fit) * Math.min(1, dt / 140);
    tower.style.transform = `scale(${fit.toFixed(4)}) rotate(${(tilt * 14).toFixed(3)}deg)`;
    for (const i of items) {
      i.el.style.transform = `translate(${(i.body.position.x - i.dw / 2 + i.ox).toFixed(2)}px,${(i.body.position.y - i.hh / 2).toFixed(2)}px) rotate(${i.body.angle.toFixed(4)}rad)`;
      if (!fallen && i.body.position.y > floorY) { fallen = true; onFall?.(items.length); }
    }
  }
  raf = requestAnimationFrame(loop);
  return api;
}
