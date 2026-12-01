// Shareable images: a framed PNG made in the browser, shared with the system sheet or downloaded
import { h, openLayerEl, toast } from './dom.js';
import { recordShare, refLink } from '../loyalty.js';

export function svgImage(svg, w = 800, hh = 640) {
  const s = svg.replace(/<svg([^>]*)>/, (m, at) => `<svg xmlns="http://www.w3.org/2000/svg" ${at.replace(/\s(width|height|style)="[^"]*"/g, '')} width="${w}" height="${hh}">`);
  return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('svg')); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); });
}
export const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const THEMES = { night: ['#14163a', '#3a2d74', '#ffb238'], day: ['#5ea9e6', '#eaf5fb', '#14163a'], party: ['#7b1fa2', '#ff5d8f', '#ffe066'], festive: ['#0b3d2e', '#b3202c', '#ffe3a6'] };
export function frameCanvas({ title, sub = '', theme = 'night', draw }) {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350;
  const x = c.getContext('2d'), [a, b, ink] = THEMES[theme] || THEMES.night, g = x.createLinearGradient(0, 0, 0, 1350);
  g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, 1080, 1350);
  x.strokeStyle = ink; x.globalAlpha = 0.4; x.lineWidth = 2;                      // glass roof mesh
  const P = (i, r) => [i * 98 - 50 + 12 * Math.sin(r * 2 + i), 20 + r * 46 + 34 * Math.sin(i * 0.7 + 0.5) + 14 * Math.sin(i * 1.9 + r)];
  for (let r = 0; r < 3; r++) for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(...P(i, r)); x.lineTo(...P(i + 1, r)); x.lineTo(...P(i + (r % 2), r + 1)); x.closePath(); x.stroke(); }
  x.globalAlpha = 1; x.fillStyle = '#fff'; x.beginPath(); x.roundRect(70, 190, 940, 860, 46); x.fill();
  x.save(); x.beginPath(); x.roundRect(86, 206, 908, 828, 34); x.clip(); draw(x, { x: 86, y: 206, w: 908, h: 828 }); x.restore();
  const light = theme === 'day'; x.fillStyle = light ? '#14163a' : '#fff'; x.textAlign = 'center';
  x.font = '800 76px "Bricolage Grotesque Variable", system-ui, sans-serif'; x.fillText(title, 540, 1152, 960);
  x.font = '500 38px "Figtree Variable", system-ui, sans-serif'; x.fillText(sub, 540, 1212, 960);
  x.fillStyle = light ? '#14163a' : ink; x.font = '800 44px "Bricolage Grotesque Variable", system-ui, sans-serif'; x.fillText('Go For It', 540, 1300);
  return c;
}
export function openPoster(canvas, { contentType, title = 'Your image', name = 'go-for-it.png' }) {
  canvas.toBlob(blob => {
    if (!blob) return toast('The image could not be created', '⚠️');
    const url = URL.createObjectURL(blob), file = new File([blob], name, { type: 'image/png' });
    const download = () => { const a = h('a', { href: url, download: name }); document.body.append(a); a.click(); a.remove(); recordShare('download', contentType); };
    openLayerEl(h('div.stack.poster', h('h2', title), h('img', { src: url, alt: title }),
      h('div.row', navigator.canShare?.({ files: [file] }) && h('button.btn', { ev: 'share', onclick: async () => { try { await navigator.share({ files: [file], title: 'Go For It', text: 'Made at Go For It', url: refLink() }); recordShare('web_share', contentType); } catch { /* closed by the user */ } } }, 'Share…'),
        h('button.btn', { ev: 'share', onclick: download }, 'Download'), h('button.btn.ghost', { ev: 'share', onclick: () => { recordShare('demo_friend', contentType); toast('Sent to Ana (demo friend)', '💬'); } }, 'Send to Ana (demo)')),
      h('p.muted.small', 'The image is made on your device and is not uploaded.')), { label: title, onClose: () => setTimeout(() => URL.revokeObjectURL(url), 2000) });
  }, 'image/png');
}
