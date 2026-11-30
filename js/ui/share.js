// Share sheet used by cart, burger and outfits
import { h, openLayerEl, copyText, toast, money } from './dom.js';
import { state } from '../state.js';
import { RULES } from '../data.js';
import { refLink, recordShare, simulateFriend } from '../loyalty.js';

export function openShare(contentType, { title = 'Share with a friend', text = 'Come hang out at Go For It', withCart = false, preview } = {}) {
  const url = refLink(withCart);
  const input = h('input.link', { readonly: true, value: url, 'aria-label': 'Your personal link', onfocus: e => e.target.select() });
  const friendBtn = h('button.btn.ghost', { ev: 'referral_signup', onclick: () => { simulateFriend(); draw(); } }, 'Demo: simulate friend joining');
  const status = h('p.muted.small');
  const draw = () => { status.textContent = `${state.invites} shared, ${state.joins} joined, ${state.pendingPoints} points pending, ${money(state.credit)} credit.`; };
  draw();
  const done = m => { recordShare(m, contentType); draw(); };
  openLayerEl(h('div.stack',
    h('h2', title), preview,
    h('p', `Your friend gets €${RULES.referralCredit}. You get €${RULES.referralCredit} and ${RULES.points.referralReward} points when they join from your link.`),
    input,
    h('div.row',
      h('button.btn', { ev: 'share', onclick: async () => { const ok = await copyText(url); if (!ok) input.select(); toast(ok ? 'Link copied' : 'Select the link and copy it', '🔗'); done('copy_link'); } }, 'Copy link'),
      navigator.share && h('button.btn', { ev: 'share', onclick: async () => { try { await navigator.share({ title: 'Go For It', text, url }); done('web_share'); } catch { /* user closed the sheet */ } } }, 'Share…'),
      h('button.btn', { ev: 'share', onclick: () => { toast('Sent to Giulia (demo friend)', '💬'); done('demo_friend'); } }, 'Send to Giulia (demo)')),
    h('hr'), friendBtn, status), { label: title });
}
