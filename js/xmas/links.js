// Links that open something: ?letter= ?ss= ?giftcard= ?challenge=
import { requestPopup } from '../ui/popups.js';
import { redeem, readCode } from '../ui/giftcards.js';
import { h, money, openLayerEl, closeLayer } from '../ui/dom.js';
const q = new URLSearchParams(location.search);
export const linkSource = () => q.has('ss') ? 'secret_santa' : q.has('letter') ? 'santa_letter' : q.has('challenge') ? 'ice_cream_challenge' : 'link';
export function startLinks() {
  if (q.has('letter')) requestPopup({ id: 'letter', priority: 4, urgent: true, show: async done => { const m = await import('./letter.js'); m.viewLetter(m.unpack(q.get('letter')), done); } });
  if (q.has('ss')) requestPopup({ id: 'ss', priority: 4, urgent: true, show: async done => { const [m, l] = await Promise.all([import('./secretsanta.js'), import('./letter.js')]); m.viewMatch(l.unpack(q.get('ss')), done); } });
  const code = q.get('giftcard'), v = readCode(code);
  if (v) requestPopup({ id: 'giftcard', priority: 4, urgent: true, show: done => openLayerEl(h('div.stack', h('h2', 'A gift card for you'), h('p.price.xl', money(v)), h('p', 'It becomes your balance and pays at checkout.'), h('button.btn', { ev: 'gift_card_redeem', onclick: () => { redeem(code); closeLayer(); } }, 'Redeem it')), { label: 'Gift card', onClose: done }) });
  if (q.has('challenge') && !location.hash.includes('cone')) setTimeout(() => { location.hash = '#/top/cone'; }, 600);
}
