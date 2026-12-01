// Real-world context: Warsaw time, weather (Open-Meteo, free and without key) and season.
// For demos: ?time=day  ?weather=rain|snow|clouds|fog|storm|clear  ?night=1|0  ?season=xmas|blackfriday|sales|valentine|none
import { SUN, SEASONS, NIGHT, WEATHER_CODES } from './data.js';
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
  if (q.has('season')) return SEASONS.find(s => s.id === q.get('season')) || null;
  const n = (now.month + 1) * 100 + now.day;
  return SEASONS.find(s => n >= s.from && n <= s.to) || null;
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
