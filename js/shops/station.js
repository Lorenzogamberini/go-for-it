import { h } from '../ui/dom.js';
import { state, save } from '../state.js';
import { DEPARTURES, ARRIVALS } from '../data.js';
import { track } from '../tracking.js';
import { warsawNow } from '../ui/roof.js';

export default () => {
  const a = state.attribution, how = ARRIVALS.find(x => x.source === a.source);
  const cinema = [...state.bookings, ...state.cart].some(b => b.shop === 'sky-cinema');
  const gate = h('div');
  const park = () => gate.replaceChildren(h('p', state.parkedAt ? `Parked since ${state.parkedAt}. ${cinema ? 'Your cinema ticket covers the first 4 hours.' : 'First hour free. Book a film upstairs for 4 free hours.'}` : 'Spaces are free on rows A to F.'),
    h('button.btn', { ev: 'experience_interact', onclick: () => { state.parkedAt = state.parkedAt ? null : warsawNow().label; save(); track('experience_interact', { feature: 'parking', action: state.parkedAt ? 'enter' : 'exit' }); park(); } }, state.parkedAt ? 'Leave the car park' : 'Take a parking ticket'));
  park();
  return h('div.twoCol',
    h('section.panel', h('h2', 'How you arrived'), h('p.price.xl', how ? `${how.icon} ${how.label}` : a.source), h('dl.facts', [['Source', a.source], ['Medium', a.medium], ['Campaign', a.campaign]].map(([k, v]) => h('div', h('dt', k), h('dd', v))))),
    h('section.panel.stack', h('h2', 'Car park'), h('p.tag.gold', '4 free hours with a cinema ticket'), gate),
    h('section.panel.board2', h('h2', 'Departures'), h('table', h('tbody', DEPARTURES.map(d => h('tr', d.map((x, i) => h(i ? 'td' : 'th', x)))))), h('p.small', 'Illustrative timetable.')));
};
