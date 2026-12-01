// Boot and hash router: #/atrium, #/level-1, #/level-1/thread, #/checkout, #/order/ID
import { h, $, reduced, closeLayer, toast, money } from './ui/dom.js';
import { FLOORS, SHOPS, RULES } from './data.js';
import { state, save } from './state.js';
import { context, track, sessionActive, endSession } from './tracking.js';
import { dayPhase, isNight, season, theme, weather, loadWeather } from './context.js';
import { startFestive } from './xmas/festive.js';
import { startSanta } from './xmas/santa.js';
import { startPopups } from './ui/popups.js';
import { startLinks, linkSource } from './xmas/links.js';
import { startRecovery } from './xmas/recovery.js';
import { header } from './ui/header.js';
import { applyPM } from './ui/pm.js';
import { entrance } from './views/entrance.js';
import { atrium } from './views/atrium.js';
import { floorView } from './views/floor.js';
import { shopView } from './views/shop.js';
import { checkout, confirmation } from './views/checkout.js';
import { product, addProduct } from './cart.js';
import { checkDrops } from './ui/wishlist.js';
import { openVibe } from './ui/onboarding.js';
import { stamp } from './loyalty.js';
import { play, unlock } from './audio.js';
import { startFriends } from './friends.js';
import { cookieBanner } from './analytics.js';

const light = () => { document.documentElement.dataset.time = dayPhase(); document.documentElement.dataset.night = isNight() ? '1' : '0'; document.documentElement.dataset.season = theme()?.phase || 'normal'; };
light(); setInterval(light, 60000);
loadWeather(); setInterval(loadWeather, 15 * 60000);
const view = $('#view');
let stop = null, token = 0, keepFocus = false;

const signOf = id => FLOORS.find(f => f.id === id)?.sign ?? 'G';
function elevator(from, to) {
  if (reduced()) return Promise.resolve();
  const down = (FLOORS.find(f => f.id === to)?.no ?? 0.5) < (FLOORS.find(f => f.id === from)?.no ?? 0.5);
  const num = h('b', signOf(from));
  const el = h('div.elevator', { 'aria-hidden': 'true' }, h('i.door'), h('i.door.right'), h('div.dial', h('span', down ? '▼' : '▲'), num));
  document.body.append(el);
  setTimeout(() => { num.textContent = signOf(to); }, 420);
  setTimeout(() => el.classList.add('open'), 720);
  setTimeout(() => el.remove(), 1150);
  return new Promise(r => setTimeout(r, 380));        // swap the page while the doors are shut
}

async function route() {
  const my = ++token, [a = 'atrium', b] = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  closeLayer();
  const floor = FLOORS.find(f => f.id === a && f.open), shop = floor && SHOPS.find(s => s.id === b && s.floor === a && s.status === 'open');
  const to = floor ? floor.id : ['checkout', 'order'].includes(a) ? context.floor : 'atrium';
  const from = context.floor;
  let wait = null;
  if (to !== from && from !== 'entrance') { track('floor_change', { from_floor: from, to_floor: to }); wait = elevator(from, to); }
  context.floor = to; context.shop = shop ? shop.id : '(none)';
  if (wait) await wait;
  if (my !== token) return;
  stop?.(); stop = null;
  let el;
  try {
    if (shop) { el = await shopView(shop); if (my !== token) return el.stop?.(); stop = el.stop || null; }   // left before it loaded: clean up, keep the new page's stop
    else if (floor) el = floorView(floor);
    else if (a === 'checkout') { el = checkout(); stop = el.stop; }
    else if (a === 'order') el = confirmation(b);
    else { const r = atrium(); el = r.el; stop = r.stop; }
  } catch (err) {
    console.error(err);
    el = h('div.wrap', h('h1', 'This shop did not open'), h('p', 'Check the connection and try again.'), h('button.btn', { onclick: route }, 'Try again'));
  }
  if (my !== token) return;
  view.replaceChildren(el);
  view.classList.remove('in'); void view.offsetWidth; view.classList.add('in');
  scrollTo(0, 0);
  play(shop?.music || floor?.music || (a === 'checkout' || a === 'order' ? 'calm' : (theme() ? 'xmas' : season()?.music) || (['rain', 'storm'].includes(weather().kind) ? 'rainroof' : 'atrium')));
  if (shop) stamp(shop.id);
  const title = shop?.name || floor?.name || { checkout: 'Checkout', order: 'Order' }[a] || 'Atrium';
  document.title = `${title} | Go For It`;
  $('#where').textContent = title;
  view.setAttribute('aria-label', title);
  if (!keepFocus) view.focus({ preventScroll: true });   // keyboard and screen reader users follow the page change
  keepFocus = false;
}

// Friend's link: claim the credit and, if shared, the same cart
function inviteBar() {
  if (!state.invitedBy || state.inviteClaimed) return;
  const bar = h('div.invite', h('span.grow', `A friend gave you €${RULES.referralCredit}.`), h('button.btn', { ev: 'referral_signup', onclick: () => {
    state.inviteClaimed = true; state.credit += RULES.referralCredit; save();
    track('referral_signup', { ref_code: state.invitedBy, reward: RULES.referralCredit, role: 'invitee', signup_source: linkSource() });
    toast(`${money(RULES.referralCredit)} credit added`, '🎁'); bar.remove(); sharedCart();
  } }, 'Join and claim it'), h('button.linkbtn', { onclick: () => bar.remove() }, 'Not now'));
  document.body.append(bar);
}
function sharedCart() {
  const raw = new URLSearchParams(location.search).get('cart'); if (!raw) return;
  const items = raw.split('.').slice(0, 20).map(x => { const [id, n] = x.split('x'); return [product(id), Math.min(9, Math.max(1, +n || 1))]; }).filter(x => x[0]);
  if (!items.length) return;
  const bar = h('div.invite', h('span.grow', `Your friend shared ${items.length} ${items.length > 1 ? 'items' : 'item'} with you.`), h('button.btn', { ev: 'add_to_cart', onclick: () => {
    items.forEach(([p, n]) => { for (let i = 0; i < n; i++) addProduct(p, p.sizes?.[Math.floor((p.sizes.length - 1) / 2)], { source_feature: 'shared_cart' }); });
    toast('Shared bag added', '🛍️'); bar.remove();
  } }, 'Add to my bag'), h('button.linkbtn', { onclick: () => bar.remove() }, 'Not now'));
  document.body.append(bar);
}

function start(returning) {
  $('#app').hidden = false;
  if (!$('header.top')) { const [head, bottom, info] = header(); $('#app').prepend(head); $('#app').append(bottom, info); }
  addEventListener('hashchange', route);
  route();
  applyPM();
  if (returning === true) toast(`Welcome back, +${RULES.points.checkin} points`, '👋');
  inviteBar();
  startFriends();
  cookieBanner();
  startPopups(); startFestive(); startSanta(); startLinks(); startRecovery();
  checkDrops(); setInterval(checkDrops, 5000);
  if (!state.onboarded && returning !== undefined) setTimeout(() => { if (!state.onboarded && context.floor === 'atrium') openVibe(route); }, 900);
}
const newLink = new URLSearchParams(location.search).get('ref');
if (newLink && newLink !== state.refCode && !state.invitedBy) endSession();   // an invite always shows the entrance
if (sessionActive()) { keepFocus = true; start(undefined); }
else { $('#app').hidden = true; document.body.append(entrance(r => { unlock(); start(r); })); }
