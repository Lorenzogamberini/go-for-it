import { h, toast } from './dom.js';
import { state, save } from '../state.js';
import { track } from '../tracking.js';
export function rsvp(ev) {
  const d = new Date(); d.setDate(d.getDate() + ev.inDays);
  const on = () => state.rsvps.includes(ev.id);
  const btn = h('button.btn', { ev: 'event_rsvp', onclick: () => { state.rsvps.push(ev.id); save(); track('event_rsvp', { event_id: ev.id, event_name: ev.title }); toast('Your place is saved', '📅'); draw(); } });
  const draw = () => { btn.disabled = on(); btn.textContent = on() ? 'You are going' : 'Save my place'; };
  draw();
  return h('article.event', h('div.date', h('b', String(d.getDate())), d.toLocaleDateString('en-GB', { month: 'short' })), h('div.grow', h('h3', ev.title), h('p.muted', `${d.toLocaleDateString('en-GB', { weekday: 'long' })}, ${ev.time}, ${ev.place}`)), btn);
}
