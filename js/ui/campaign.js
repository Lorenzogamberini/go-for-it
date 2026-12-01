// PM Mode: "Christmas campaign" tiles
import { h } from './dom.js';
import { MARGIN } from '../data.js';
const pct = v => v == null ? '–' : (v * 100).toFixed(v < 0.1 && v > -0.1 ? 1 : 0) + '%', eur = v => v == null ? '–' : '€' + v.toFixed(2);
const table = (heads, rows) => h('table', h('thead', h('tr', heads.map(x => h('th', x)))), h('tbody', rows.map(r => h('tr', r.cls ? { class: r.cls } : {}, r.cells.map((c, i) => i ? h('td', String(c)) : h('th', c))))));
const wide = (title, ...kids) => h('div.wideTile', { tabindex: '0', role: 'group', 'aria-label': title }, h('b', title), ...kids);
const tip = t => h('small', t);
export function campaign(k) {
  const n = e => k.counts[e] || 0, s = k.santa, rate = (a, b) => b ? a / b : null, low = k.margin != null && k.margin < MARGIN.guardrail;
  const users = Math.max(1, k.newUsers), invites = n('letter_created') + n('secret_santa_create') + n('challenge_send');
  return [
    h('div.wideTile.head', h('b', 'Christmas campaign')),
    h('div.kpi' + (k.margin == null ? '' : low ? '.ko' : '.ok'), h('span', 'Contribution margin'), h('b', pct(k.margin)), h('small', low ? `✗ under the ${MARGIN.guardrail * 100}% guardrail` : `guardrail ${MARGIN.guardrail * 100}%, ${eur(k.marginValue)}`)),
    h('div.kpi', h('span', 'Discounts given'), h('b', eur(k.discounts)), h('small', `Santa ${eur(k.santaDiscounts)}`)),
    h('div.kpi', h('span', 'Santa seen'), h('b', String(n('santa_appear'))), h('small', `claim rate ${pct(rate(n('santa_gift_claim'), n('santa_appear')))}`)),
    h('div.kpi', h('span', 'Orders with Santa'), h('b', String(k.santaOrders)), h('small', `${n('coupon_expired')} coupons expired`)),
    wide('Santa rewards (santa_reward_test)', table(['Variant', 'Seen', 'Claim', 'Checkouts', 'Orders', 'Completion', 'AOV', 'Discount', 'Net revenue', 'Net / seen'], s.variants.sort((a, b) => (b.net / (b.appear || 1)) - (a.net / (a.appear || 1))).map(v => ({ cls: v.id === s.bestNet ? 'best' : '', cells: [v.id + (v.id === s.bestNet ? ' ★' : ''), v.appear, pct(v.claimRate), v.begin, v.purchases, pct(v.completion), eur(v.aov), eur(v.discount), eur(v.net), eur(v.appear ? v.net / v.appear : null)] }))), tip('★ is the best net revenue per visitor who saw Santa, not the best conversion. Net revenue is already after discounts.')),
    wide('Expiry test: 30 minutes against end of day', table(['Expiry', 'Seen', 'Claim', 'Orders', 'Completion', 'Net revenue'], s.expiry.map(v => ({ cells: [v.id, v.appear, pct(v.claimRate), v.purchases, pct(v.completion), eur(v.net)] })))),
    wide('Holdout: does Santa create new purchases?', table(['Group', 'Visits', 'Conversion', 'Revenue / visit', 'Discount / visit'], [['holdout', s.holdout], ['exposed', s.exposed]].filter(x => x[1]).map(([id, g]) => ({ cells: [id, g.n, pct(g.conv), eur(g.rev), eur(g.disc)] }))), s.inc ? h('small', `Incremental lift ${s.inc.lift == null ? '–' : (s.inc.lift >= 0 ? '+' : '') + pct(s.inc.lift)}, incremental revenue per € of discount ${s.inc.perEuro == null ? '–' : s.inc.perEuro.toFixed(2)}.`) : tip('Needs visits in both groups: press Simulate.'), tip('Measures whether Santa creates new purchases or just discounts purchases that would have happened anyway. Small holdouts are noisy: use x1000.')),
    h('div.kpi', h('span', 'Advent doors'), h('b', String(n('advent_open'))), h('small', `${n('advent_missed')} broken streaks`)),
    h('div.kpi', h('span', 'Gift cards'), h('b', String(n('gift_card_purchase'))), h('small', `${n('gift_card_redeem')} redeemed, ${k.newByCard || 0} new customers`)),
    h('div.kpi', h('span', 'Letters, Secret Santa'), h('b', `${n('letter_created')} / ${n('secret_santa_create')}`), h('small', `${n('letter_gift_purchase')} gifts bought`)),
    h('div.kpi', h('span', 'Christmas K'), h('b', k.xmasK == null ? '–' : k.xmasK.toFixed(2)), h('small', `${invites} invites, ${(invites / users).toFixed(2)} per user`)),
    h('div.kpi', h('span', 'Bags recovered'), h('b', `${k.recovered || 0}`), h('small', `${n('cart_abandon')} abandoned, ${n('cart_recovery_click')} clicks`)),
    h('div.kpi', h('span', 'Gift wraps'), h('b', String(n('add_gift_wrap'))), h('small', `${n('gift_finder_complete')} Gift Finder runs`)),
    h('div.kpi', h('span', 'Games'), h('b', String(n('game_played'))), h('small', `${n('challenge_accept')} challenges accepted`)),
    h('div.kpi', h('span', 'Tree lights'), h('b', String(n('community_milestone'))), h('small', `${n('community_tree_view')} views`)),
  ];
}
