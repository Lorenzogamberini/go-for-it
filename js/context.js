// Real-world context: Warsaw time, weather (Open-Meteo, free and without key) and season.
// For demos: ?time=day  ?weather=rain|snow|clouds|fog|storm|clear  ?night=1|0  ?season=christmas|normal|newyear|sales|blackfriday|valentine  ?advent_day=N  ?nye=now
import { SUN, SEASONS, THEMES, NIGHT, WEATHER_CODES } from './data.js';
const q = new URLSearchParams(location.search);

export function warsawNow() {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Warsaw', hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'numeric', year: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
  const g = t => +parts.find(x => x.type === t).value;
  return { h: g('hour') + g('minute') / 60, label: `${String(g('hour')).padStart(2, '0')}:${String(g('minute')).padStart(2, '0')}`, month: g('month') - 1, day: g('day'), year: g('year') };
}
export const PHASES = ['dawn', 'day', 'dusk', 'night'];
export function dayPhase() {
  const forced = q.get('time');
  if (PHASES.includes(forced)) return forced;
  if (q.get('night') === '1') return 'night';
  const { h, month } = warsawNow(), [rise, set] = SUN[month];
  if (h < rise - 0.8 || h > set + 0.9) return 'night';
  if (h < rise + 0.8) return 'dawn';
  return h > set - 0.8 ? 'dusk' : 'day';
}
export function isNight(h = warsawNow().h) {
  if (q.has('night')) return q.get('night') === '1';
  return h >= NIGHT.from || h < NIGHT.to;
}
export function season(now = warsawNow()) {
  const asked = forcedSeason();
  if (asked) return SEASONS.find(s => s.id === (asked === 'christmas' ? 'xmas' : asked)) || null;
  const n = (now.month + 1) * 100 + now.day;
  return SEASONS.find(s => n >= s.from && n <= s.to) || null;
}

// ---------- seasonal theme (Christmas look, 1 December to 31 January) ----------
export function forcedSeason() {
  if (q.get('nye') === 'now') return 'newyear';
  const s = q.get('season'); if (s) return s === 'xmas' ? 'christmas' : s;
  return q.has('advent_day') || q.get('santa') === 'now' ? 'christmas' : null;
}
const inside = (n, { from, to }) => from <= to ? n >= from && n <= to : n >= from || n <= to;
// { id, label, phase } or null. Outside its dates the site goes back to normal by itself.
export function theme(now = warsawNow()) {
  const asked = forcedSeason(), t0 = THEMES[0], n = (now.month + 1) * 100 + now.day;
  if (asked) { const ph = { christmas: 'christmas', newyear: 'newyear', sales: 'wintersales', wintersales: 'wintersales' }[asked]; return ph ? { id: t0.id, label: t0.label, phase: ph } : null; }
  const t = THEMES.find(x => inside(n, x));
  return t ? { id: t.id, label: t.label, phase: t.phases.find(p => inside(n, p))?.id || t.id } : null;
}
export const festive = () => theme()?.id === 'christmas';
// Day of the Advent calendar, 1 to 24, or null outside 1-24 December. ?advent_day=N simulates a day.
export function adventDay(now = warsawNow()) {
  const f = +q.get('advent_day'); if (f >= 1 && f <= 24) return Math.floor(f);
  if (!festive() || theme().phase !== 'christmas') return null;
  if (now.month === 11) return now.day <= 24 ? now.day : null;
  return forcedSeason() ? 12 : null;                       // ?season=christmas in another month shows day 12
}
// Moment in real time of a Warsaw wall-clock date
export function warsawTime(y, mo, d, hh = 0, mi = 0) {
  const guess = Date.UTC(y, mo, d, hh, mi), p = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Warsaw', hourCycle: 'h23', hour: '2-digit', day: '2-digit', minute: '2-digit' }).formatToParts(new Date(guess)), g = t => +p.find(x => x.type === t).value;
  let off = (g('hour') * 60 + g('minute')) - (hh * 60 + mi); if (off < -720) off += 1440; if (off > 720) off -= 1440;
  return guess - off * 60000;
}

// ---------- weather ----------
let wx = { kind: 'clear', label: null, temp: null, live: false };
export const weather = () => wx;
export function kindOf(code) { return WEATHER_CODES.find(([codes]) => codes.includes(code)) || WEATHER_CODES[0]; }
const set = (code, temp, live) => { const [, kind, label] = kindOf(code); wx = { kind, label, temp, live }; document.documentElement.dataset.weather = kind; document.dispatchEvent(new CustomEvent('weather', { detail: wx })); };
export async function loadWeather() {
  const forced = q.get('weather'), f = WEATHER_CODES.find(w => w[1] === forced);
  if (f) return set(f[0][0], forced === 'snow' ? -2 : 9, false);
  const KEY = 'gfi_weather';
  try { const c = JSON.parse(localStorage.getItem(KEY)); if (c && Date.now() - c.at < 15 * 60000) return set(c.code, c.temp, true); } catch { /* no cache */ }
  try {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 6000);
    const r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=52.2297&longitude=21.0122&current=temperature_2m,weather_code&timezone=Europe%2FWarsaw', { signal: ctl.signal });
    clearTimeout(t);
    const { current } = await r.json(), code = current.weather_code, temp = Math.round(current.temperature_2m);
    try { localStorage.setItem(KEY, JSON.stringify({ code, temp, at: Date.now() })); } catch { /* storage blocked */ }
    set(code, temp, true);
  } catch { set(0, null, false); }                    // offline: clear sky, no temperature shown
}
export const skyText = () => [warsawNow().label, wx.temp != null && `${wx.temp}°`, (wx.live || wx.temp != null) && wx.label].filter(Boolean).join(', ');
