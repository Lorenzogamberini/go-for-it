// Booking calendar shared by every service shop
import { h, money, toast } from './dom.js';
import { SERVICES } from '../data.js';
import { state } from '../state.js';
import { track } from '../tracking.js';
import { addLine } from '../cart.js';
import { warsawNow } from './roof.js';

const hash = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function booking(shop, artFor) {
  let svc = null, day = null, time = null;
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); return d; });
  const list = SERVICES.filter(s => s.shop === shop), root = h('section.booking');
  const keyOf = t => `${svc.id}|${iso(day)}|${t}`;
  const isFull = t => hash(keyOf(t)) % 10 < 3 || (iso(day) === iso(new Date()) && +t.slice(0, 2) <= warsawNow().h);
  const isMine = t => [...state.cart, ...state.bookings].some(x => x.slotKey === keyOf(t));
  const view = () => track('service_slot_viewed', { service_id: svc.id, service_name: svc.name, date: iso(day) });
  const book = () => {
    const look = artFor(svc), label = `${day.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}, ${time}`;
    track('book_service', { service_id: svc.id, service_name: svc.name, date: iso(day), time, currency: 'EUR', value: svc.price });
    addLine({ id: svc.id, type: 'service', shop, name: svc.name, price: svc.price, option: [look.note, label].filter(Boolean).join(', '), slotKey: keyOf(time), ...look });
    toast(`${svc.name} held for ${label}. Pay at checkout.`, '📅');
    time = null; draw();
  };
  function draw() {
    root.replaceChildren(h('h2', 'Book a session'),
      h('div.services', list.map(s => h('button.service', { 'aria-pressed': String(svc === s), ev: 'service_slot_viewed', onclick: () => { svc = s; day ||= days[1]; time = null; view(); draw(); } },
        h('span.serviceName', s.name), h('span.muted', s.desc), h('span.serviceMeta', `${s.min} min`, h('b', money(s.price)))))),
      svc && h('div.calendar',
        h('div.days', { role: 'group', 'aria-label': 'Day' }, days.map(d => h('button.day', { 'aria-pressed': String(iso(d) === iso(day)), onclick: () => { day = d; time = null; view(); draw(); } },
          h('span', d.toLocaleDateString('en-GB', { weekday: 'short' })), h('b', String(d.getDate()))))),
        h('div.slots', { role: 'group', 'aria-label': 'Time' }, svc.times.map(t => { const mine = isMine(t), off = mine || isFull(t);
          return h('button.slot', { disabled: off, 'aria-pressed': String(time === t), onclick: () => { time = t; draw(); } }, t, off && h('small', mine ? 'Yours' : 'Full')); })),
        h('button.btn.big', { ev: 'book_service', disabled: !time, onclick: book }, time ? `Book ${svc.name} at ${time}, ${money(svc.price)}` : 'Choose a time')));
  }
  draw();
  return root;
}
