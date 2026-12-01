// Main Stage: simulated live shopping plus the events calendar
import { h, money, toast } from '../ui/dom.js';
import { art } from '../ui/art.js';
import { rsvp } from '../ui/rsvp.js';
import { EVENTS_CAL, LIVE } from '../data.js';
import { track } from '../tracking.js';
import { product, addLine } from '../cart.js';
import { play, unlock } from '../audio.js';

const host = '<svg viewBox="0 0 200 200" aria-hidden="true"><path d="M30 200q8-58 70-60 62 2 70 60z" fill="#b0368c"/><path d="M86 116h28v32q-14 10-28 0z" fill="#d9a47c"/><path d="M54 150q-10-122 46-124 56 2 46 124l-16-8q6-48-8-76-22 12-44 0-14 28-8 76z" fill="#3a2216"/><path d="M64 78q0-42 36-42t36 42q0 48-36 54-36-6-36-54z" fill="#e8b892"/><path d="M62 80q6-40 38-44 32 4 38 44-14-22-38-24-24 2-38 24z" fill="#3a2216"/><g class="blink"><circle cx="86" cy="84" r="4.5" fill="#23201e"/><circle cx="114" cy="84" r="4.5" fill="#23201e"/></g><ellipse class="talk" cx="100" cy="110" rx="11" ry="6" fill="#8c2f3a"/><path d="M150 138l16-44" stroke="#23242b" stroke-width="9" stroke-linecap="round"/><circle cx="168" cy="88" r="13" fill="#4a4d5c"/></svg>';
function live() {
  let t = -1, timer = 0, viewers = 0;
  const box = h('div.live'), chat = h('div.liveChat', { 'aria-live': 'off' }), pop = h('div.livePop'), line = h('p.liveLine', { role: 'status' }), count = h('span.liveCount'), shelf = h('div.liveShelf');
  const price = p => +(p.price * (1 - LIVE.pct / 100)).toFixed(2);
  const buy = p => { addLine({ id: p.id, custom: true, type: 'product', shop: p.shop, name: p.name, price: price(p), art: p.art, colors: p.colors, option: [p.sizes?.[Math.floor((p.sizes.length - 1) / 2)], 'live price'].filter(Boolean).join(', ') }, { source_feature: 'live_shopping', event_id: LIVE.id }); toast(`${p.name} is in your bag`, '🛍️'); };
  const item = p => h('button.liveItem', { ev: 'add_to_cart', onclick: () => buy(p) }, h('span', { html: art(p.art, p.colors) }), h('span.grow', h('b', p.name), h('small', h('s', money(p.price)), ' ', money(price(p)))), h('b', 'Add'));
  function start() { unlock(); play('kpop'); t = 0; viewers = 128; shelf.replaceChildren(); chat.replaceChildren(); track('live_view', { event_id: LIVE.id, event_name: LIVE.title }); clearInterval(timer); timer = setInterval(tick, 1000); draw(); step(); }
  function step() {
    const s = LIVE.script.find(x => x[0] === t);
    if (s) { line.textContent = s[1]; const p = s[2] && product(s[2]); if (p) { pop.replaceChildren(item(p)); shelf.append(item(p)); } }
    if (t % 5 === 2) { const [n, m] = LIVE.chat[Math.floor(t / 5) % LIVE.chat.length]; chat.append(h('p', h('b', n + ' '), m)); while (chat.children.length > 5) chat.firstChild.remove(); }
    viewers += Math.round(Math.random() * 14 - 4); count.textContent = `LIVE, ${viewers} watching (simulated)`;
  }
  function tick() { if (!box.isConnected) return clearInterval(timer); t++; if (t > LIVE.length) { clearInterval(timer); t = -2; track('experience_interact', { feature: 'live_shopping', action: 'watched_to_end' }); draw(); return; } step(); }
  function draw() {
    if (t < 0) return box.replaceChildren(h('div.liveStage', h('div.host', { html: host }), h('div.liveIntro', h('h2', t === -2 ? 'That was the live' : LIVE.title), h('p', t === -2 ? 'Missed something? Watch it again.' : `${LIVE.host}, ${LIVE.pct}% off everything on stage.`), h('button.btn', { ev: 'live_view', onclick: start }, t === -2 ? 'Watch again' : 'Join the live'))));
    box.replaceChildren(h('div.liveStage.on', count, h('div.host', { html: host }), chat, pop, line), shelf);
  }
  draw(); box.stop = () => clearInterval(timer);
  return box;
}
export default () => { const l = live(), el = h('div', h('section', l), h('section', h('h2', 'Coming up'), h('div.stack', EVENTS_CAL.map(e => h('div.stack.tight', rsvp(e), h('div', h('button.linkbtn', { ev: 'experience_interact', onclick: () => { unlock(); play(e.music); track('experience_interact', { feature: 'music', action: 'event_preview', event_id: e.id }); } }, 'Hear a preview'))))))); el.stop = l.stop; return el; };
