import { h, money, toast } from '../ui/dom.js';
import { grid } from '../ui/products.js';
import { FILMS, CINEMA as C } from '../data.js';
import { state } from '../state.js';
import { addLine } from '../cart.js';
import { track } from '../tracking.js';

const hash = s => { let a = [...s].reduce((x, c) => Math.imul(x ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261); a = Math.imul(a ^ a >>> 15, 2246822507); return (a ^ a >>> 13) >>> 0; };
const poster = f => `<svg viewBox="0 0 160 220" aria-hidden="true"><rect width="160" height="220" fill="${f.colors[0]}"/>${{ fm1: `<circle cx="116" cy="52" r="24" fill="${f.colors[1]}"/><path d="M0 170l160-44v94H0z" fill="rgba(255,255,255,.12)"/><rect x="26" y="120" width="76" height="42" rx="10" fill="${f.colors[1]}"/><path d="M34 128h16v14H34zM56 128h16v14H56zM78 128h16v14H78z" fill="${f.colors[0]}"/>`, fm2: `<circle cx="80" cy="100" r="44" fill="none" stroke="${f.colors[1]}" stroke-width="3"/><circle cx="80" cy="100" r="20" fill="${f.colors[1]}"/><circle cx="122" cy="88" r="7" fill="#fff"/><circle cx="40" cy="116" r="7" fill="#fff"/>`, fm3: `<path d="M50 150q-8-50 24-60 4-26 26-22 18 4 14 24l14 8-14 6q4 40-24 46z" fill="${f.colors[1]}"/><circle cx="104" cy="82" r="4" fill="#23242b"/><path d="M78 64h44l-4-18H84z" fill="#3a2a1c"/>` }[f.id]}<rect y="176" width="160" height="44" fill="rgba(0,0,0,.35)"/></svg>`;
export default () => {
  let film = FILMS[0], time = null, seats = new Set(), dinner = false;
  const films = h('div.films'), panel = h('div.panel.stack');
  const day = new Date(); day.setDate(day.getDate() + 1);
  const date = day.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const key = s => `cinema|${film.id}|${date}|${time}|${s}`;
  const mine = s => [...state.cart, ...state.bookings].some(x => x.seats?.includes(key(s)) || x.slotKey?.includes(key(s)));
  const taken = s => hash(key(s)) % 100 < 28;
  function book() {
    const list = [...seats].sort(), label = `${film.title}, ${date} ${time}, seats ${list.join(' ')}`, tickets = list.length * C.seatPrice, price = tickets + (dinner ? list.length * C.dinner.price : 0);
    track('book_service', { service_id: film.id, service_name: film.title, date, time, seats: list.length, bundle: dinner, currency: 'EUR', value: price });
    addLine({ id: film.id, type: 'service', shop: 'sky-cinema', name: dinner ? 'Movie + Dinner' : 'Cinema tickets', price, option: label, slotKey: list.map(key).join(';'), art: 'ticket', colors: film.colors,
      ...(dinner ? { pieces: [{ id: film.id, name: `${list.length} x ticket`, price: tickets, art: 'ticket', colors: film.colors }, { id: 'dinner', name: `${list.length} x dinner`, price: list.length * C.dinner.price, art: 'burger', colors: [] }] } : {}) }, dinner ? { bundle_id: 'movie_dinner' } : {});
    toast('Seats held. 4 hours of parking included.', '🎬'); seats = new Set(); draw();
  }
  function draw() {
    films.replaceChildren(...FILMS.map(f => h('button.film', { ev: 'experience_interact', 'aria-pressed': String(f === film), onclick: () => { film = f; time = null; seats = new Set(); track('experience_interact', { feature: 'trailer', action: 'view', film: f.title }); draw(); } }, h('span', { html: poster(f) }), h('b', f.title), h('small', f.kind), h('small', f.line))));
    panel.replaceChildren(h('h2', film.title), h('div.row', film.times.map(t => h('button.chip', { ev: 'service_slot_viewed', 'aria-pressed': String(t === time), onclick: () => { time = t; seats = new Set(); track('service_slot_viewed', { service_id: film.id, service_name: film.title, date, time: t }); draw(); } }, `${date}, ${t}`))),
      ...(time ? [h('div.screen', 'Screen'), h('div.seats', { role: 'group', 'aria-label': 'Seats', style: { '--cols': C.cols } }, Array.from({ length: C.rows * C.cols }, (_, i) => { const s = 'ABCDEFGH'[Math.floor(i / C.cols)] + (i % C.cols + 1), off = taken(s) || mine(s); return h('button.seat', { disabled: off, 'aria-label': `Seat ${s}${off ? ', taken' : ''}`, 'aria-pressed': String(seats.has(s)), onclick: () => { if (seats.has(s)) seats.delete(s); else if (seats.size >= C.maxSeats) return toast(`Up to ${C.maxSeats} seats`, '🎟️'); else seats.add(s); const y = scrollY; draw(); scrollTo(0, y); panel.querySelector(`[data-s="${s}"]`)?.focus({ preventScroll: true }); }, 'data-s': s }); })),
        h('label.check', h('input', { type: 'checkbox', checked: dinner, onchange: e => { dinner = e.target.checked; draw(); } }), `Movie + Dinner: ${C.dinner.name}, +${money(C.dinner.price)} each`),
        h('button.btn.big', { ev: 'book_service', disabled: !seats.size, onclick: book }, seats.size ? `Book ${[...seats].sort().join(' ')}, ${money(seats.size * (C.seatPrice + (dinner ? C.dinner.price : 0)))}` : 'Choose your seats')] : [h('p', 'Choose a showtime to see the seats.')]));
  }
  draw();
  return h('div', h('section', h('h2', 'Now showing'), films), panel, grid('sky-cinema', 'Snack bar'));
};
