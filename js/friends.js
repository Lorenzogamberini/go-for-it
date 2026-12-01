// Demo friends: simulated, they only exist in this browser and are always labelled as demo
import { FRIENDS, FRIEND_RULES as R, SHOPS } from './data.js';
import { h, toast } from './ui/dom.js';
const where = {}, open = SHOPS.filter(s => s.status === 'open');
const pick = a => a[Math.floor(Math.random() * a.length)];
export const friendShop = id => open.find(s => s.id === where[id]);
export const friend = id => FRIENDS.find(f => f.id === id);
FRIENDS.forEach(f => { where[f.id] = pick(f.likes); });
export function paintFriends() {
  document.querySelectorAll('[data-shop] .friendDots').forEach(d => d.replaceChildren());
  for (const f of FRIENDS) document.querySelectorAll(`[data-shop="${where[f.id]}"] .friendDots`).forEach(d => d.append(h('i', { style: { background: f.color }, title: `${f.name} (demo friend)` }, f.name[0])));
}
let started = false, lastMsg = Date.now();
export function startFriends() {
  if (started) return; started = true;
  setInterval(() => {
    if (document.hidden) return;
    const f = pick(FRIENDS); where[f.id] = Math.random() < 0.7 ? pick(f.likes) : pick(open).id; paintFriends(); document.dispatchEvent(new CustomEvent('friends:move'));
    if (Date.now() - lastMsg > R.messageSec * 1000 && !document.querySelector('.modal,.drawer')) { lastMsg = Date.now(); toast(pick(R.lines).replace('{n}', f.name).replace('{s}', friendShop(f.id).name) + ' (demo)', '🧍'); }
  }, R.moveSec * 1000);
  document.addEventListener('cart:bump', () => { if (Date.now() - lastMsg < 25000 || Math.random() < 0.5) return; lastMsg = Date.now(); const f = pick(FRIENDS); setTimeout(() => toast(`${f.name} liked what you added (demo)`, '❤️'), 1800); });
}
