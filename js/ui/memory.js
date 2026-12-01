// Pairs: find the six pairs in as few moves as possible
import { h } from './dom.js';
import { art } from './art.js';
import { MEMORY, RULES } from '../data.js';
import { state, save, oncePerDay } from '../state.js';
import { track } from '../tracking.js';
import { earn } from '../loyalty.js';
const COL = ['#e4572e', '#d62f3c', '#8f2d56', '#5c7fb8', '#7b4a2d', '#2f9e6e'];
export function memory() {
  let cards = [], open = [], moves = 0, timer = 0;
  const gridEl = h('div.pairs'), info = h('p.price.xl', { role: 'status' }), board = h('ol.board');
  function start() { clearTimeout(timer); cards = [...MEMORY.icons, ...MEMORY.icons].map((k, i) => ({ k, i, up: false, done: false })).sort(() => Math.random() - 0.5); open = []; moves = 0; draw(); }
  function flip(c) {
    if (c.up || c.done || open.length === 2) return;
    c.up = true; open.push(c);
    if (open.length === 2) {
      moves++;
      if (open[0].k === open[1].k) { open.forEach(o => { o.done = true; }); open = []; if (cards.every(o => o.done)) win(); }
      else timer = setTimeout(() => { open.forEach(o => { o.up = false; }); open = []; draw(); }, 800);
    }
    draw();
  }
  function win() { track('game_played', { game: 'pairs', score: moves }); if (!state.memoryBest || moves < state.memoryBest) { state.memoryBest = moves; save(); } if (oncePerDay('memory')) earn(RULES.points.game, 'pairs'); }
  function draw() {
    const won = cards.every(c => c.done);
    info.textContent = won ? `Done in ${moves} moves` : `${moves} ${moves === 1 ? 'move' : 'moves'}`;
    gridEl.replaceChildren(...cards.map((c, n) => h('button.pair' + (c.up || c.done ? '.up' : ''), { 'aria-label': `Card ${n + 1}${c.up || c.done ? ', ' + c.k : ''}`, onclick: () => flip(c) }, c.up || c.done ? h('span', { html: art(c.k, [`color-mix(in srgb, ${COL[MEMORY.icons.indexOf(c.k)]} 60%, white)`, COL[MEMORY.icons.indexOf(c.k)], '#fff']) }) : '?')));
    board.replaceChildren(...[...MEMORY.leaderboard, ...(state.memoryBest ? [{ name: 'You', score: state.memoryBest, me: true }] : [])].sort((a, b) => a.score - b.score).map(r => h('li' + (r.me ? '.me' : ''), h('span.grow', r.name), h('b', `${r.score} moves`))));
  }
  start();
  const el = h('section', h('h2', 'Pairs'), h('div.maker', gridEl, h('div.stack', info, h('div', h('button.btn', { ev: 'game_played', onclick: start }, 'New deal')), h('h3', 'Fewest moves'), board))); el.stop = () => clearTimeout(timer);
  return el;
}
