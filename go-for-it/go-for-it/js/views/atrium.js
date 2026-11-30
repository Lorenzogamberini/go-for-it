import { h } from '../ui/dom.js';
import { mountRoof, warsawNow } from '../ui/roof.js';
import { building } from './building.js';
import { HIGHLIGHTS, SHOPS } from '../data.js';
import { track } from '../tracking.js';
import { art } from '../ui/art.js';

let promoted = false;
export function atrium() {
  const canvas = h('canvas', { 'aria-hidden': 'true' });
  if (!promoted) { promoted = true; HIGHLIGHTS.forEach((p, i) => track('view_promotion', { promotion_name: p.shop, creative_slot: 'atrium_' + (i + 1) })); }
  const el = h('div.atrium', h('section.hero', canvas, h('div.heroText', h('h1', 'Go For It'), h('p', 'The mall under the glass roof. Pick a floor, or just wander.'), h('p.clock', `Warsaw, ${warsawNow().label}`)),
      h('div.heroBuilding', building())),
    h('section.wrap', h('h2', 'Start here'), h('div.highlights', HIGHLIGHTS.map((p, i) => { const s = SHOPS.find(x => x.id === p.shop);
      return h('article.highlight', { style: { '--shop': s.color } }, h('div.highArt', s.window.map(k => h('span', { html: art(k, tone(s.color)) }))), h('h3', p.title), h('p', p.text),
        h('button.btn', { ev: 'select_promotion', onclick: () => { track('select_promotion', { promotion_name: p.shop, creative_slot: 'atrium_' + (i + 1) }); location.hash = `#/${s.floor}/${s.id}`; } }, p.cta)); }))));
  const stop = mountRoof(canvas, { depth: 0.46 });
  return { el, stop };
}
export const tone = c => [`color-mix(in srgb, ${c} 55%, white)`, c, `color-mix(in srgb, ${c} 60%, black)`];
