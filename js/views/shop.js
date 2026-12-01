import { h } from '../ui/dom.js';
import { art } from '../ui/art.js';
import { FLOORS, DECOR } from '../data.js';
import { festive, theme } from '../context.js';
import { tone } from './atrium.js';
// Shop code is loaded only when the visitor walks in: `view` in data.js is the file name

export async function shopView(s) {
  const f = FLOORS.find(x => x.id === s.floor);
  const body = (await import(`../shops/${s.view}.js`)).default(s);
  const el = h('div.shopView', { style: { '--shop': s.color } },
    h('header.shopHead', h('div.wrap.shopHeadIn', h('div', h('a.back', { href: `#/${f.id}` }, `← ${f.name}`), h('h1', s.name), h('p', s.pitch), festive() && DECOR[s.id] && theme().phase === 'newyear' && ['thread', 'glow-lab'].includes(s.id) ? h('p.decor', '🎆 ', s.id === 'thread' ? 'Party outfits for New Year: satin dress, suit, pumps' : "New Year's Eve Glitter is in the mirror") : festive() && DECOR[s.id] && h('p.decor', h('span', { 'aria-hidden': 'true' }, DECOR[s.id][0]), ' ', DECOR[s.id][1])), h('div.shopProps', { 'aria-hidden': 'true' }, s.window.map(k => h('span', { html: art(k, tone(s.color)) }))))),
    h('div.wrap.shopBody', body));
  el.stop = body.stop;                        // optional clean-up (timers)
  return el;
}
