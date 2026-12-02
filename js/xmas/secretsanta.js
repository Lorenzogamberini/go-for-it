// Secret Santa: the draw happens here, every person gets a link that only holds their own match
import { h, money, openLayerEl, toast, copyText, reduced } from '../ui/dom.js';
import { track } from '../tracking.js';
import { SECRET_SANTA as S, RULES } from '../data.js';
import { recordShare } from '../loyalty.js';
import { shareUrl } from './letter.js';
import { ideas, ideaCard } from './giftfinder.js';

// Everybody gives to somebody else: shuffle, then give to the next one in the circle
export function drawNames(names) { const a = [...names]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.map((n, i) => [n, a[(i + 1) % a.length]]); }
export function openSecretSanta() {
  let names = [...S.names], budget = S.budgets[1]; const d = new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10);
  const body = h('div.stack'), date = h('input', { type: 'date', value: d, min: new Date().toISOString().slice(0, 10), 'aria-label': 'Exchange date' }), inp = h('input', { maxlength: 20, placeholder: 'Add a name', 'aria-label': 'Add a name' });
  const add = () => { const n = inp.value.trim(); if (!n) return; if (names.some(x => x.toLowerCase() === n.toLowerCase())) return toast('That name is already there', '✋'); if (names.length >= S.max) return toast(`Up to ${S.max} people`, '✋'); names.push(n); inp.value = ''; draw(); inp.focus(); };
  function draw() {
    body.replaceChildren(h('form.row', { onsubmit: e => { e.preventDefault(); add(); } }, inp, h('button.btn.ghost', 'Add')), h('div.row', names.map(n => h('button.chip', { 'aria-label': `Remove ${n}`, onclick: () => { names = names.filter(x => x !== n); draw(); } }, `${n} ✕`))),
      h('b', 'Budget'), h('div.row', S.budgets.map(b => h('button.chip', { 'aria-pressed': String(b === budget), onclick: () => { budget = b; draw(); } }, money(b)))), h('label', 'Exchange on ', date),
      h('p.muted.small', 'Demo: the links hold the names, nothing is stored on a server.'), h('button.btn', { ev: 'secret_santa_draw', disabled: names.length < S.min, onclick: go }, names.length < S.min ? `At least ${S.min} people` : 'Draw the names'));
  }
  function go() {
    track('secret_santa_create', { group_size: names.length, budget, currency: RULES.currency });
    const pairs = drawNames(names), g = 'Secret Santa';
    body.replaceChildren(h('div.hatBox', { 'aria-hidden': 'true' }, h('span.hatBig', '🎩'), names.slice(0, 8).map((n, i) => h('i.slip', { style: { '--i': i } }, '✉️'))), h('p.center', { role: 'status' }, 'Shuffling the names…'));
    setTimeout(() => {
      track('secret_santa_draw', { group_size: names.length, budget });
      body.replaceChildren(h('p', 'Done. Send each person their own link: it only shows their match.'), h('ul.plain.ssPairs', pairs.map(([me, to]) => { const url = shareUrl('ss', { g, me, to, b: budget, d: date.value }); return h('li', h('b.grow', me), h('button.chip.mini', { ev: 'share', onclick: async () => { toast(await copyText(url) ? `Link for ${me} copied` : 'Copy is blocked here', '🔗'); recordShare('copy_link', 'secret_santa'); } }, 'Copy link'), h('button.chip.mini', { onclick: () => viewMatch({ g, me, to, b: budget, d: date.value }) }, 'Open as ' + me)); })), h('button.linkbtn', { onclick: draw }, 'Draw again'));
      body.querySelector('button')?.focus({ preventScroll: true });
    }, reduced() ? 50 : 2300);
  }
  draw();
  openLayerEl(h('div.stack', h('h2', 'Secret Santa'), body), { kind: 'modal.wide', label: 'Secret Santa' });
}
export function viewMatch(d, done) {
  if (!d || typeof d.me !== 'string' || typeof d.to !== 'string') { toast('This link cannot be read', '⚠️'); done?.(); return; }
  const b = Math.min(500, Math.max(5, +d.b || 20)), list = ideas({ recipient: 'friend', min: 0, max: b, interests: ['fashion', 'home', 'food', 'music'] }, 4), name = d.to.slice(0, 20), out = h('div.stack');
  out.replaceChildren(h('button.btn', { onclick: () => out.replaceChildren(h('p.price.xl', name), h('p', `Budget ${money(b)}${d.d ? `, exchange on ${String(d.d).slice(0, 10)}` : ''}. Keep it secret.`), h('h3', 'Ideas inside the budget'), ...list.map(p => ideaCard(p, 'Under the budget of the group.', 'secret_santa'))) }, 'Open the slip'));
  openLayerEl(h('div.stack', h('h2', `${d.me.slice(0, 20)}, you are the Secret Santa of…`), out), { kind: 'modal.wide', label: 'Secret Santa', onClose: () => done?.() });
}
