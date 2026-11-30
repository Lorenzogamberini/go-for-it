import { h } from '../ui/dom.js';
import { art } from '../ui/art.js';
import { FLOORS } from '../data.js';
import { tone } from './atrium.js';
// Shop code is loaded only when the visitor walks in
const LOAD = { sneakers: () => import('../shops/sneakers.js'), thread: () => import('../shops/thread.js'), gym: () => import('../shops/gym.js'), glam: () => import('../shops/glam.js'), burger: () => import('../shops/burger.js') };

export async function shopView(s) {
  const f = FLOORS.find(x => x.id === s.floor);
  const body = (await LOAD[s.view]()).default(s);
  return h('div.shopView', { style: { '--shop': s.color } },
    h('header.shopHead', h('div.wrap.shopHeadIn', h('div', h('a.back', { href: `#/${f.id}` }, `← ${f.name}`), h('h1', s.name), h('p', s.pitch)), h('div.shopProps', { 'aria-hidden': 'true' }, s.window.map(k => h('span', { html: art(k, tone(s.color)) }))))),
    h('div.wrap.shopBody', body));
}
