// The undulating glass roof: a triangulated mesh over a sky that follows Warsaw time.
import { SUN } from '../data.js';
import { reduced } from './dom.js';
const SKY = { dawn: ['#6d7fc0','#f0a38a','#ffdcae'], day: ['#5ea9e6','#a9d6f5','#eaf5fb'], dusk: ['#3f3f86','#c9648a','#ffb45c'], night: ['#090b22','#1b1c4e','#3a2d74'] };

export function warsawNow() {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Warsaw', hour: '2-digit', minute: '2-digit', month: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
  const g = t => +parts.find(x => x.type === t).value;
  return { h: g('hour') + g('minute') / 60, label: `${String(g('hour')).padStart(2, '0')}:${String(g('minute')).padStart(2, '0')}`, month: g('month') - 1 };
}
export function dayPhase() {
  const forced = new URLSearchParams(location.search).get('time');   // ?time=dawn|day|dusk|night for demos
  if (SKY[forced]) return forced;
  const { h, month } = warsawNow(), [rise, set] = SUN[month];
  if (h < rise - 0.8 || h > set + 0.9) return 'night';
  if (h < rise + 0.8) return 'dawn';
  return h > set - 0.8 ? 'dusk' : 'day';
}

export function mountRoof(canvas, { depth = 0.5 } = {}) {
  const ctx = canvas.getContext('2d'), phase = dayPhase(), sky = SKY[phase], night = phase === 'night';
  const stars = Array.from({ length: 70 }, () => [Math.random(), Math.random(), Math.random()]);
  let W, H, raf, last = 0, visible = true;
  const size = () => {
    const d = Math.min(devicePixelRatio || 1, 2);
    W = canvas.clientWidth; H = canvas.clientHeight;
    if (!W || !H) return;
    canvas.width = W * d; canvas.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); draw(performance.now());
  };
  function draw(t) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    sky.forEach((c, i) => g.addColorStop(i / 2, c));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (night) for (const [x, y, r] of stars) { ctx.fillStyle = `rgba(255,255,255,${0.25 + 0.5 * Math.abs(Math.sin(t / 1400 + r * 9))})`; ctx.fillRect(x * W, y * H * 0.7, 1 + r, 1 + r); }
    const z = 0.4 + 0.6 * Math.min(1, W / 1100), C = Math.max(8, Math.round(W / 62)), RW = 7, s = t / 5200;
    const pt = (c, r) => {
      const u = c / C, v = r / RW;
      const top = H * (0.10 + 0.07 * Math.sin(u * z * 5.2 + 0.6) + 0.045 * Math.sin(u * z * 11 + s));
      const bot = H * (depth + 0.07 * Math.sin(u * z * 4.1 + 2.2) + 0.03 * Math.sin(u * z * 9 - s));
      return [(u + 0.012 * Math.sin(v * 5 + u * 6)) * W * 1.04 - W * 0.02, top + (bot - top) * Math.pow(v, 0.86)];
    };
    ctx.lineWidth = 1;
    const edge = night ? 'rgba(255,205,120,.34)' : phase === 'day' ? 'rgba(255,255,255,.7)' : 'rgba(255,226,180,.55)';
    for (let r = 0; r < RW; r++) for (let c = 0; c < C; c++) {
      const a = pt(c, r), b = pt(c + 1, r), d = pt(c, r + 1), f = pt(c + 1, r + 1);
      const tris = (c + r) % 2 ? [[a, b, d], [b, f, d]] : [[a, b, f], [a, f, d]];
      tris.forEach((tri, k) => {
        const glint = Math.pow(Math.max(0, Math.sin(c * 0.5 + r * 0.8 + k * 0.7 - t / 1700)), 6);
        ctx.beginPath(); ctx.moveTo(...tri[0]); ctx.lineTo(...tri[1]); ctx.lineTo(...tri[2]); ctx.closePath();
        ctx.fillStyle = night ? `rgba(255,${190 + 30 * glint | 0},120,${0.03 + 0.2 * glint})` : `rgba(255,255,255,${0.09 + ((c * 7 + r * 3 + k) % 5) * 0.025 + 0.34 * glint})`;
        ctx.fill(); ctx.strokeStyle = edge; ctx.stroke();
      });
    }
  }
  const loop = t => { raf = requestAnimationFrame(loop); if (!visible || t - last < 40) return; last = t; if (W) draw(t); };
  const ro = new ResizeObserver(size); ro.observe(canvas);
  const io = new IntersectionObserver(([x]) => { visible = x.isIntersecting; }); io.observe(canvas);
  if (!reduced()) raf = requestAnimationFrame(loop);
  return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
}
