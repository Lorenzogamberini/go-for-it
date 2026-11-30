import { h, toast } from '../ui/dom.js';
import { art } from '../ui/art.js';
import { SHOPS } from '../data.js';
import { state, save } from '../state.js';
import { track } from '../tracking.js';
import { tone } from './atrium.js';

export function floorView(f) {
  const shops = SHOPS.filter(s => s.floor === f.id);
  return h('div.floorView.wrap', h('header.floorHead', h('span.bigNo', { 'aria-hidden': 'true' }, f.sign), h('div', h('h1', f.name), h('p', f.theme))),
    h('div.promenade', shops.map(s => s.status === 'open' ? openFront(s) : shutFront(s))));
}
const openFront = s => h('button.front', { style: { '--shop': s.color }, 'aria-label': `Enter ${s.name}, ${s.kind}`, onclick: () => { location.hash = `#/${s.floor}/${s.id}`; } },
  h('span.sign', s.name), h('span.glass', s.window.map(k => h('span.prop', { html: art(k, tone(s.color)) }))),
  h('span.sill', h('span', h('b', s.kind), h('span.muted', s.pitch)), h('span.go', 'Enter')));
function shutFront(s) {
  const joined = () => state.waitlist.includes(s.id);
  const btn = h('button.btn.ghost', { ev: 'waitlist_join', disabled: joined(), onclick: () => {
    state.waitlist.push(s.id); save(); track('waitlist_join', { shop_name: s.name });
    toast(`We will tell you when ${s.name} opens`, '🔔'); btn.disabled = true; btn.textContent = 'You are on the list';
  } }, joined() ? 'You are on the list' : 'Notify me when it opens');
  return h('div.front.shutFront', { style: { '--shop': s.color } }, h('span.sign', s.name), h('span.shutter', h('span', 'Coming soon')), h('span.sill', h('span', h('b', s.kind)), btn));
}
