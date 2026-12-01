// Optional, free analytics. Nothing is loaded unless an ID is set in config.js AND the visitor accepts.
import * as cfg from './config.js';
import { state, save } from './state.js';
import { setSender } from './tracking.js';
import { h, toast } from './ui/dom.js';

let loaded = false;
const script = src => document.head.append(Object.assign(document.createElement('script'), { async: true, src }));
export const configured = (c = cfg) => !!(c.GA4_MEASUREMENT_ID || c.CLARITY_PROJECT_ID);
export function startAnalytics(c = cfg) {
  if (loaded || state.consent !== 'granted' || !configured(c)) return false;
  loaded = true;
  if (c.GA4_MEASUREMENT_ID) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
    window.gtag('js', new Date());
    window.gtag('config', c.GA4_MEASUREMENT_ID, { debug_mode: !!c.GA4_DEBUG_MODE, anonymize_ip: true });
    script('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(c.GA4_MEASUREMENT_ID));
  }
  if (c.CLARITY_PROJECT_ID) {
    window.clarity = window.clarity || function () { (window.clarity.q = window.clarity.q || []).push(arguments); };
    script('https://www.clarity.ms/tag/' + encodeURIComponent(c.CLARITY_PROJECT_ID));
  }
  setSender((name, p) => {
    const { event, client_id, session_id, timestamp, source, medium, campaign, ...rest } = p;   // reserved names are renamed
    window.gtag?.('event', name, { ...rest, entry_source: source, entry_medium: medium, entry_campaign: campaign, ...(c.GA4_DEBUG_MODE ? { debug_mode: true } : {}) });
    window.clarity?.('event', name);
    if (name === 'session_start') window.clarity?.('set', 'experiment_variant', p.experiment_variant);
  });
  return true;
}
export function stopAnalytics() { setSender(null); }
export function cookieBanner() {
  if (state.consent) return startAnalytics();
  const choose = v => { state.consent = v; save(); bar.remove(); if (v === 'granted') startAnalytics(); else stopAnalytics(); toast(v === 'granted' ? (configured() ? 'Analytics on' : 'Thanks. No analytics is set up here.') : 'Only essential storage is used', '🍪'); };
  const bar = h('div.cookie', { role: 'region', 'aria-label': 'Cookie choice' }, h('p', h('b', 'Cookies. '), configured() ? 'We keep your bag on this device. With your permission we also measure visits with Google Analytics and Microsoft Clarity.' : 'We keep your bag on this device. Optional analytics is off in this prototype.'), h('div.row', h('button.btn.ghost', { onclick: () => choose('denied') }, 'Decline'), h('button.btn.ghost', { onclick: () => choose('granted') }, 'Accept')));
  document.body.append(bar);
}
