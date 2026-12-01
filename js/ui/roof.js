// The undulating glass roof: a triangulated mesh over a sky that follows Warsaw time.
import { dayPhase, warsawNow, weather, festive } from '../context.js';
export { dayPhase, warsawNow };
import { reduced } from './dom.js';
const SKY = { dawn: ['#6d7fc0','#f0a38a','#ffdcae'], day: ['#5ea9e6','#a9d6f5','#eaf5fb'], dusk: ['#3f3f86','#c9648a','#ffb45c'], night: ['#090b22','#1b1c4e','#3a2d74'] };

export function mountRoof(canvas, { depth = 0.5 } = {}) {
  const ctx = canvas.getContext('2d'), phase = dayPhase(), sky = SKY[phase], night = phase === 'night';
  const stars = Array.from({ length: 70 }, () => [Math.random(), Math.random(), Math.random()]);
  const drops = Array.from({ length: 120 }, () => [Math.random(), Math.random(), Math.random()]);
  const born = performance.now();
  let W, H, raf, last = 0;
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
    const kind = weather().kind, grey = { clouds: 0.22, rain: 0.42, storm: 0.6, snow: 0.3, fog: 0.5 }[kind] || 0;
    if (grey) { ctx.fillStyle = night ? `rgba(14,16,32,${grey})` : `rgba(96,106,126,${grey})`; ctx.fillRect(0, 0, W, H); for (let i = 0; i < 7; i++) { const cx = ((i * 0.19 + t / 90000 * (1 + i % 3)) % 1.3 - 0.15) * W, cy = H * (0.06 + 0.05 * (i % 3)); ctx.fillStyle = night ? 'rgba(60,64,92,.28)' : 'rgba(255,255,255,.2)'; ctx.beginPath(); ctx.ellipse(cx, cy, 150, 34, 0, 0, 7); ctx.ellipse(cx + 90, cy + 12, 110, 28, 0, 0, 7); ctx.fill(); } }
    if (night && !grey) for (const [x, y, r] of stars) { ctx.fillStyle = `rgba(255,255,255,${0.25 + 0.5 * Math.abs(Math.sin(t / 1400 + r * 9))})`; ctx.fillRect(x * W, y * H * 0.7, 1 + r, 1 + r); }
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
      if (festive()) { const w = Math.min(13, 3 + (t - born) / 5000); ctx.lineWidth = w; ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = night ? 'rgba(226,234,255,.82)' : 'rgba(255,255,255,.95)'; ctx.beginPath(); for (let c = 0; c <= C; c++) { const [px, py] = pt(c, 0); c ? ctx.lineTo(px, py - w / 2) : ctx.moveTo(px, py - w / 2); } ctx.stroke(); }
      fall(t, kind);
  }
  function fall(t, kind) {
    if (kind === 'rain' || kind === 'storm') {
      ctx.strokeStyle = 'rgba(214,232,255,.6)'; ctx.lineWidth = 1.3; ctx.beginPath();
      for (const [x, y, r] of drops) { const py = ((y + t / (700 + r * 500)) % 1) * H, px = ((x + py / H * 0.06) % 1) * W; ctx.moveTo(px, py); ctx.lineTo(px + 3, py + 16 + r * 16); }
      ctx.stroke();
      for (const [x, y, r] of drops.slice(0, 46)) { const py = H * (0.12 + 0.4 * ((y + t / (26000 + r * 30000)) % 1)); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.beginPath(); ctx.ellipse(x * W, py, 2.2 + r, 3.4 + r * 2, 0, 0, 7); ctx.fill(); }
      if (kind === 'storm' && Math.sin(t / 900) > 0.985) { ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.fillRect(0, 0, W, H); }
    }
    if (kind === 'snow' && document.documentElement.dataset.snow !== 'on') { ctx.fillStyle = 'rgba(255,255,255,.92)'; for (const [x, y, r] of drops) { const py = ((y + t / (7000 + r * 6000)) % 1) * H, px = x * W + 16 * Math.sin(t / 1300 + r * 9); ctx.beginPath(); ctx.arc(px, py, 1.4 + r * 2.2, 0, 7); ctx.fill(); } }
    if (kind === 'fog') { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(230,234,242,0)'); g.addColorStop(0.5, 'rgba(230,234,242,.35)'); g.addColorStop(1, 'rgba(230,234,242,.1)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  }
  const loop = t => { raf = requestAnimationFrame(loop); if (t - last < 40) return; const b = canvas.getBoundingClientRect(); if (!b.height || b.bottom < 0 || b.top > innerHeight) return; last = t; if (W) draw(t); };
  const ro = new ResizeObserver(size); ro.observe(canvas);
  const refresh = () => { if (W) draw(performance.now()); }; document.addEventListener('weather', refresh);
  if (!reduced()) raf = requestAnimationFrame(loop);
  return () => { cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener('weather', refresh); };
}
