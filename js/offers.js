// Seasonal sales and Night Deals. Prices change once at start, so every page shows the same price.
import { PRODUCTS, NIGHT } from './data.js';
import { season, isNight } from './context.js';
export const offers = [];
const s = season();
if (s?.sale) offers.push({ id: s.id, label: s.sale.label, pct: s.sale.pct, has: p => (s.sale.items || []).includes(p.id) || (s.sale.shops || []).includes(p.shop) });
if (isNight()) offers.push({ id: 'night_deals', label: 'Night deal', pct: NIGHT.pct, has: p => NIGHT.items.includes(p.id) });
for (const p of PRODUCTS) {
  const best = offers.filter(o => o.has(p)).sort((a, b) => b.pct - a.pct)[0];
  if (best) { p.was = p.price; p.price = +(p.price * (1 - best.pct / 100)).toFixed(2); p.offer = best.label; }
}
