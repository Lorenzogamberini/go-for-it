// Pixel Arcade: claw machine and two minigames
import { h } from '../ui/dom.js';
import { grid } from '../ui/products.js';
import { ARCADE, RULES } from '../data.js';
import { state, save, oncePerDay } from '../state.js';
import { track } from '../tracking.js';
import { earn } from '../loyalty.js';
import { claw } from '../ui/claw.js';
import { memory } from '../ui/memory.js';

export default () => {
  let score = 0, left = 0, lit = -1, timer = null;
  const info = h('p.price.xl', { role: 'status' }, 'Catch the light'), board = h('ol.board'), startBtn = h('button.btn', { ev: 'game_played', onclick: start }, 'Start');
  const pads = Array.from({ length: 9 }, (_, i) => h('button.pad', { 'aria-label': `Pad ${i + 1}`, onpointerdown: () => hit(i), onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(i); } } }));
  const light = () => { let n; do n = Math.floor(Math.random() * 9); while (n === lit); lit = n; pads.forEach((p, i) => p.classList.toggle('lit', i === lit)); };
  const show = () => { info.textContent = `${score} caught, ${left} s left`; };
  function hit(i) { if (!timer || i !== lit) return; score++; light(); show(); }
  function start() { stop(); score = 0; left = ARCADE.seconds; startBtn.disabled = true; light(); show(); timer = setInterval(() => { left--; left > 0 ? show() : end(); }, 1000); }
  function stop() { clearInterval(timer); timer = null; lit = -1; pads.forEach(p => p.classList.remove('lit')); }
  function end() {
    stop(); startBtn.disabled = false; startBtn.textContent = 'Play again'; info.textContent = `${score} caught`;
    track('game_played', { game: 'catch_the_light', score });
    if (score > state.gameBest) { state.gameBest = score; save(); }
    if (score > 0 && oncePerDay('arcade')) earn(RULES.points.game, 'arcade');
    rank();
  }
  function rank() { board.replaceChildren(...[...ARCADE.leaderboard, ...(state.gameBest ? [{ name: 'You', score: state.gameBest, me: true }] : [])].sort((a, b) => b.score - a.score).map(r => h('li' + (r.me ? '.me' : ''), h('span.grow', r.name), h('b', String(r.score))))); }
  rank();
  const cl = claw(), me = memory();
  const el = h('div', cl, h('section.twoCol', h('div.stack', h('h2', 'Catch the light'), info, h('div.pads', pads), h('div', startBtn)), h('div', h('h2', 'High scores'), board)), me, grid('arcade', 'Prize counter'));
  el.stop = () => { stop(); cl.stop(); me.stop(); };
  return el;
};
