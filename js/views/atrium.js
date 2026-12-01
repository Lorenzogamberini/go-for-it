import { h } from '../ui/dom.js';
import { mountRoof } from '../ui/roof.js';
import { skyText, season } from '../context.js';
import { weatherWindow, nightDeals, seasonal } from './seasonal.js';
import { building } from './building.js';
import { HIGHLIGHTS, SHOPS } from '../data.js';
import { track } from '../tracking.js';
import { art } from '../ui/art.js';
import { stalls } from '../xmas/stalls.js';
import { treeSection } from '../xmas/tree.js';
import { vibeShops, openVibe } from '../ui/onboarding.js';

let promoted = false;
export function atrium() {
  const canvas = h('canvas', { 'aria-hidden': 'true' });
  if (!promoted) { promoted = true; HIGHLIGHTS.forEach((p, i) => track('view_promotion', { promotion_name: p.shop, creative_slot: 'atrium_' + (i + 1) })); }
  const tree = treeSection(), ww = weatherWindow(), clock = h('p.clock');
  const tell = () => { clock.textContent = `Warsaw, ${skyText()}`; };
  tell(); document.addEventListener('weather', tell); const tick = setInterval(tell, 30000);
  const el = h('div.atrium' + (season()?.theme ? '.s-' + season().theme : ''), h('section.hero', canvas, h('div.heroText', h('h1', 'Go For It'), h('p', 'The mall under the glass roof. Pick a floor, or just wander.'), clock),
      h('div.heroBuilding', building())),
    h('section.wrap', tree, stalls(), seasonal(), ww, nightDeals(), forYou(), h('h2', 'Start here'), h('div.highlights', HIGHLIGHTS.map((p, i) => { const s = SHOPS.find(x => x.id === p.shop);
      return h('article.highlight', { style: { '--shop': s.color } }, h('div.highArt', s.window.map(k => h('span', { html: art(k, tone(s.color)) }))), h('h3', p.title), h('p', p.text),
        h('button.btn', { ev: 'select_promotion', onclick: () => { track('select_promotion', { promotion_name: p.shop, creative_slot: 'atrium_' + (i + 1) }); location.hash = `#/${s.floor}/${s.id}`; } }, p.cta)); }))));
  const stop = mountRoof(canvas, { depth: 0.46 });
  return { el, stop: () => { stop(); ww.stop(); tree?.stop(); clearInterval(tick); document.removeEventListener('weather', tell); } };
}
function forYou() {
  const ids = vibeShops();
  return h('div.foryou', h('h2', ids ? 'For you today' : 'Not sure where to go?'),
    ids ? h('div.row', ids.map(id => { const s = SHOPS.find(x => x.id === id); return h('a.chip.shopchip', { href: `#/${s.floor}/${s.id}`, ev: 'floor_change', style: { '--shop': s.color } }, h('span', { html: art(s.window[0], tone(s.color)) }), s.name); })) : h('p', 'Answer three quick questions and the atrium will suggest shops.'),
    h('button.linkbtn', { ev: 'onboarding_complete', onclick: () => openVibe(() => dispatchEvent(new HashChangeEvent('hashchange'))) }, ids ? 'Change my answers' : 'Take the vibe check'));
}
export const tone = c => [`color-mix(in srgb, ${c} 55%, white)`, c, `color-mix(in srgb, ${c} 60%, black)`];
