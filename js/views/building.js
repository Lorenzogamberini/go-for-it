// The mall in cross-section. Used in the atrium and in the map.
import { h } from '../ui/dom.js';
import { FLOORS, SHOPS } from '../data.js';
import { context } from '../tracking.js';
import { paintFriends } from '../friends.js';
import { vibeShops } from '../ui/onboarding.js';

export function building({ onGo, map = false } = {}) {
  const picks = vibeShops() || [];
  const here = id => context.shop === id;
  setTimeout(paintFriends, 0);
  return h('div.building' + (map ? '.map' : ''), FLOORS.map(f => h('div.storey' + (f.open ? '' : '.closed') + (context.floor === f.id ? '.current' : ''),
    h('button.floorSign', { ev: 'floor_change', disabled: !f.open, 'aria-label': `Go to ${f.name}, ${f.theme}`, onclick: () => { location.hash = `#/${f.id}`; onGo?.(); } },
      h('b', f.sign), h('span', f.theme), !f.open && h('small', 'Opening next'),
      context.floor === f.id && context.shop === '(none)' && h('i.here', 'You are here')),
    h('div.units', SHOPS.filter(s => s.floor === f.id).map(s => s.status === 'open'
      ? h('button.unit' + (picks.includes(s.id) ? '.pick' : ''), { 'data-shop': s.id,  style: { '--shop': s.color }, ev: 'floor_change', onclick: () => { location.hash = `#/${s.floor}/${s.id}`; onGo?.(); } }, h('span.lamp'), picks.includes(s.id) && h('i.forYou', 'For you'), h('b', s.name), h('small', s.kind), h('span.friendDots', { 'aria-hidden': 'true' }), here(s.id) && h('i.here', 'You are here'))
      : h('div.unit.shut', { style: { '--shop': s.color } }, h('b', s.name), h('small', s.kind)))))));
}
