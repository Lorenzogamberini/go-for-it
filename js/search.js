// Shared search and Info Point understanding. Pure rules on the catalogue, no API.
import { PRODUCTS, SERVICES, SHOPS, FLOORS, SYNONYMS, FAQ } from './data.js';
const STOP = new Set('a an the for to of in on at is are i we me my want need find looking look some any where can do you have what which with and or please buy get show under below less than over max up euro euros eur how near there it that'.split(' '));
const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const shopOf = id => SHOPS.find(s => s.id === id);
const floorOf = id => FLOORS.find(f => f.id === id)?.name;

export function parse(q) {
  const t = norm(q), m = t.match(/(?:under|below|less than|max|up to|<)\s*(?:€|eur)?\s*(\d+)/) || t.match(/(?:€)\s*(\d+)/) || t.match(/(\d+)\s*(?:€|eur|euro)/);
  return { text: t, max: m ? +m[1] : null, words: t.replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/).filter(w => w.length > 1 && !STOP.has(w) && !/^\d+$/.test(w)) };
}
const stem = w => w.length > 4 ? w.replace(/(ings?|es|s)$/, '') : w;
function scoreText(fields, words) {
  let total = 0, hits = 0;
  for (const w of words) {
    const alts = [w, stem(w), ...(SYNONYMS[w] || [])];
    let best = 0;
    for (const [text, weight] of fields) { const tokens = text.split(/[\s,&/-]+/); alts.forEach((a, i) => { const base = i < 2 ? 1 : 0.6; if (tokens.includes(a)) best = Math.max(best, weight * base); else if (a.length > 2 && tokens.some(k => k.startsWith(a))) best = Math.max(best, weight * base * 0.8); }); }
    if (best) hits++;
    total += best;
  }
  return hits ? total * (hits / words.length) : 0;
}
export function search(q, limit = 12) {
  const { words, max } = parse(q);
  if (!words.length && max == null) return [];
  const out = [], push = (kind, item, score, price) => { if (score > 0 && (max == null || price == null || price <= max)) out.push({ kind, item, score, price }); };
  for (const s of SHOPS) push('shop', s, words.length ? scoreText([[norm(s.name), 5], [norm(s.kind), 3], [norm(s.pitch || ''), 1]], words) * (s.status === 'open' ? 1 : 0.4) : 0, max == null ? null : Infinity);
  for (const p of PRODUCTS) push('product', p, words.length ? scoreText([[norm(p.name), 4], [norm([p.art, p.tags, p.group, p.mood, ...(p.style || [])].filter(Boolean).join(' ')), 3], [norm(shopOf(p.shop).kind), 2], [norm(p.desc), 1]], words) : 1, p.price);
  for (const v of SERVICES) push('service', v, words.length ? scoreText([[norm(v.name), 4], [norm(shopOf(v.shop).kind), 2], [norm(v.desc), 1]], words) : 0, v.price);
  return out.sort((a, b) => b.score - a.score || (a.price ?? 0) - (b.price ?? 0)).slice(0, limit);
}
export function concierge(q) {
  const { words, text, max } = parse(q), raw = text.replace(/[^a-z0-9\s-]/g, ' ').split(/\s+/);
  const named = SHOPS.find(s => s.status === 'open' && text.includes(norm(s.name)));
  if (named) return { intent: 'find_shop', answer: `${named.name} is on ${floorOf(named.floor)}. ${named.pitch}`, shop: named, results: [] };
  const faq = FAQ.find(f => f.words.some(w => raw.includes(w)));
  if (faq && max == null) {
    const s = faq.shop && shopOf(faq.shop);
    return { intent: faq.intent, answer: faq.answer, shop: s, results: faq.intent === 'food' ? PRODUCTS.filter(p => p.food && !['page-bean', 'sky-cinema'].includes(p.shop)).slice(0, 4).map(item => ({ kind: 'product', item })) : [] };
  }
  const results = search(q, 4), prods = results.filter(r => r.kind !== 'shop'), top = results[0];
  if (!top) return { intent: 'unknown', answer: max != null ? `I found nothing like that under €${max}. Try a higher budget or another word.` : 'I did not catch that. Try "running shoes under 100", "a gift" or "where can I eat?".', shop: null, results: [] };
  const s = top.kind === 'shop' ? top.item : shopOf(top.item.shop);
  return { intent: 'find_product', answer: `${prods.length ? `Best matches${max != null ? ` under €${max}` : ''}` : s.name}, starting with ${s.name} on ${floorOf(s.floor)}.`, shop: s, results: prods };
}
