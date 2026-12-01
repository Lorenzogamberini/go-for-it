// Atrium sections that depend on the real world: season, weather window, Night Deals
import { h, money, toast } from '../ui/dom.js';
import { art } from '../ui/art.js';
import { SHOPS, WEATHER_PROMOS, NIGHT } from '../data.js';
import { season, weather, isNight } from '../context.js';
import { product, addProduct } from '../cart.js';
import { track } from '../tracking.js';
import { select } from '../ui/products.js';
import { PRODUCTS } from '../data.js';

const seen = new Set();
const promo = (name, slot) => { if (seen.has(name)) return; seen.add(name); track('view_promotion', { promotion_name: name, creative_slot: slot }); };
const goShop = (name, id) => { const s = SHOPS.find(x => x.id === id); track('select_promotion', { promotion_name: name, creative_slot: 'atrium' }); location.hash = `#/${s.floor}/${s.id}`; };
const add = (p, name) => { addProduct(p, p.sizes?.[Math.floor((p.sizes.length - 1) / 2)], { promotion_name: name }); toast(`${p.name} is in your bag`, '🛍️'); };
const mini = (p, name) => h('div.promoItem', h('button.miniPic', { ev: 'select_item', 'aria-label': `View ${p.name}`, style: { '--tint': p.colors[0] }, onclick: () => select(p, name, { promotion_name: name }) }, h('span', { html: art(p.art, p.colors) })), h('b', p.name), h('span', p.was && h('s.muted', money(p.was) + ' '), money(p.price)), h('button.chip.mini', { ev: 'add_to_cart', onclick: () => add(p, name) }, 'Add'));

export function weatherWindow() {
  const el = h('section.weatherWin');
  const draw = () => {
    const w = weather(), key = w.temp != null && w.temp <= 0 && ['clear', 'clouds'].includes(w.kind) ? 'cold' : w.kind, P = WEATHER_PROMOS[key], name = 'weather_' + key;
    promo(name, 'weather_window');
    el.dataset.kind = key;
    el.replaceChildren(h('div', h('h2', P.title), h('p', P.text), h('button.btn', { ev: 'select_promotion', onclick: () => goShop(name, P.shop) }, P.cta), w.live && h('a.credit', { href: 'https://open-meteo.com/', target: '_blank', rel: 'noopener' }, 'Weather data by Open-Meteo.com')), h('div.promoItems', P.items.map(product).filter(Boolean).map(p => mini(p, name))));
  };
  draw(); document.addEventListener('weather', draw);
  el.stop = () => document.removeEventListener('weather', draw);
  return el;
}
export function nightDeals() {
  if (!isNight()) return null;
  promo('night_deals', 'night_window');
  return h('section.night', h('h2', 'Night Deals'), h('p', `The lights are low until ${NIGHT.to}:00. These are ${NIGHT.pct}% off while the mall sleeps.`), h('div.promoItems.wide', NIGHT.items.map(product).filter(Boolean).map(p => mini(p, 'night_deals'))));
}
export function seasonal() {
  const s = season(); if (!s) return null;
  promo('season_' + s.id, 'atrium_season');
  if (s.market) return h('section.market.' + s.theme, h('h2', s.title), h('p', s.text), h('div.huts', s.market.map(product).filter(Boolean).map((p, i) => h('div.hut', { style: { '--i': i } }, h('div.hutRoof', { 'aria-hidden': 'true' }), h('div.hutIn', mini(p, 'season_' + s.id))))));
  const list = PRODUCTS.filter(p => p.offer === s.sale.label).slice(0, 8);
  return h('section.market.' + s.theme, h('h2', s.title), h('p', `${s.text} ${s.sale.pct}% off ${list.length ? 'and already applied to the prices' : ''}.`), h('div.promoItems.wide', list.map(p => mini(p, 'season_' + s.id))));
}
