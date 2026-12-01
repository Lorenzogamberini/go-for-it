// Menu of everything about presents
import { h, openLayerEl, closeLayer } from '../ui/dom.js';
import { openGiftCards } from '../ui/giftcards.js';
const item = (icon, title, text, ev, fn) => h('button.giftItem', { ev, onclick: () => { closeLayer(); fn(); } }, h('span.ico', { 'aria-hidden': 'true' }, icon), h('span', h('b', title), h('small', text)));
export function openGifts() {
  openLayerEl(h('div.stack', h('h2', 'Presents'), h('div.giftMenu',
    item('🔎', 'Gift Finder', 'Five ideas in five taps', 'gift_finder_start', () => import('./giftfinder.js').then(m => m.openGiftFinder())),
    item('✉️', 'Letter to Santa', 'Write it, seal it, share it', null, () => import('./letter.js').then(m => m.openLetter())),
    item('🎩', 'Secret Santa', 'Draw names with your group', null, () => import('./secretsanta.js').then(m => m.openSecretSanta())),
    item('💳', 'Gift cards', 'From €10, with your message', null, openGiftCards),
    item('⛄', 'Snowball fight', 'Sixty seconds in the atrium', 'game_played', () => import('./snowball.js').then(m => m.openSnowball())))), { label: 'Presents' });
}
