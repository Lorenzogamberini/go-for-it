// Photo Spot: webcam only after explicit consent, everything stays on the device. Avatar as fallback.
import { h, toast } from '../ui/dom.js';
import { track } from '../tracking.js';
import { frameCanvas, openPoster, svgImage } from '../ui/poster.js';
import { earn } from '../loyalty.js';
import { oncePerDay } from '../state.js';
import { RULES } from '../data.js';

const THEMES = [['night', 'Glass roof night'], ['day', 'Sunny atrium'], ['party', 'DJ night'], ['festive', 'Festive']];
const SKIN = ['#f3cfae', '#e0aa7e', '#b87a4f', '#7c4a2d'], HAIR = [['short', 'Short'], ['long', 'Long'], ['bun', 'Bun'], ['curls', 'Curls']], HCOL = ['#23201e', '#6b4023', '#b5532a', '#d9b25f', '#7b4bc4'], WEAR = ['#e4572e', '#2374ab', '#2f9e6e', '#7b4bc4', '#14163a'], EXTRA = [['none', 'Nothing'], ['shades', 'Shades'], ['hat', 'Party hat']];
const HAIRS = { short: c => `<path d="M62 84q-4-52 38-54 44 2 38 54-6-26-18-30-20 10-40 0-12 6-18 30z" fill="${c}"/>`, long: c => `<path d="M54 150q-8-118 46-120 54 2 46 120l-20-6q6-50-6-80-20 12-40 0-12 30-6 80z" fill="${c}"/>`, bun: c => `<circle cx="100" cy="22" r="17" fill="${c}"/><path d="M62 82q-2-50 38-50t38 50q-8-26-38-28-30 2-38 28z" fill="${c}"/>`, curls: c => [[66, 62], [78, 42], [100, 34], [122, 42], [134, 62], [60, 82], [140, 82], [92, 48], [110, 48]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="15" fill="${c}"/>`).join('') };
const avatar = a => `<svg viewBox="0 0 200 200">${a.hair === 'long' ? HAIRS.long(a.hcol) : ''}<path d="M34 200q6-50 66-52 60 2 66 52z" fill="${a.wear}"/><path d="M86 122h28v34q-14 10-28 0z" fill="${a.skin}" style="filter:brightness(.92)"/><path d="M62 82q0-44 38-44t38 44q0 52-38 56-38-4-38-56z" fill="${a.skin}"/><circle cx="85" cy="88" r="5" fill="#23201e"/><circle cx="115" cy="88" r="5" fill="#23201e"/><path d="M84 108q16 15 32 0" fill="none" stroke="#8c3b34" stroke-width="5" stroke-linecap="round"/><circle cx="74" cy="102" r="7" fill="#f08a7a" opacity=".45"/><circle cx="126" cy="102" r="7" fill="#f08a7a" opacity=".45"/>${a.hair === 'long' ? `<path d="M62 78q4-44 38-46 34 2 38 46-14-24-38-26-24 2-38 26z" fill="${a.hcol}"/>` : HAIRS[a.hair](a.hcol)}${a.extra === 'shades' ? '<path d="M62 84h76M70 80h26q2 22-13 22T70 80zM104 80h26q2 22-13 22t-13-22z" fill="#16161c" stroke="#16161c" stroke-width="4"/>' : a.extra === 'hat' ? '<path d="M72 44L104-14l26 54z" fill="#ff5d8f"/><circle cx="104" cy="-12" r="8" fill="#ffe066"/>' : ''}</svg>`;

export default () => {
  let mode = 'avatar', theme = 'night', stream = null, dead = false, counting = false;
  const a = { skin: SKIN[1], hair: 'short', hcol: HCOL[1], wear: WEAR[3], extra: 'none' };
  const video = h('video', { autoplay: true, playsinline: true, muted: true, 'aria-label': 'Camera preview' }); video.muted = true;
  const view = h('div.photoView'), panel = h('div.stack'), count = h('div.snapCount', { role: 'status' });
  const off = () => { stream?.getTracks().forEach(t => t.stop()); stream = null; video.srcObject = null; };
  async function camera() {
    if (!navigator.mediaDevices?.getUserMedia) { toast('No camera here, the avatar is ready', '🙂'); return; }
    try { const s = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 } }, audio: false }); if (dead) return s.getTracks().forEach(t => t.stop()); stream = s; video.srcObject = s; mode = 'camera'; track('experience_interact', { feature: 'photobooth', action: 'camera_on' }); }
    catch { mode = 'avatar'; toast('Camera not available, the avatar is ready', '🙂'); track('experience_interact', { feature: 'photobooth', action: 'camera_declined' }); }
    draw();
  }
  async function shoot() {
    if (counting) return; counting = true;
    for (const n of ['3', '2', '1']) { count.textContent = n; await new Promise(r => setTimeout(r, 650)); if (dead) return; }
    count.textContent = ''; counting = false; view.classList.add('flash'); setTimeout(() => view.classList.remove('flash'), 350);
    const img = mode === 'camera' && video.videoWidth ? null : await svgImage(avatar(a), 800, 800);
    const c = frameCanvas({ theme, title: 'Under the glass roof', sub: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), draw: (g, r) => {
      if (img) { const k = g.createLinearGradient(0, r.y, 0, r.y + r.h); k.addColorStop(0, '#cfe4f7'); k.addColorStop(1, '#f7e7d2'); g.fillStyle = k; g.fillRect(r.x, r.y, r.w, r.h); g.drawImage(img, r.x + 54, r.y + 30, 800, 800); }
      else { const s = Math.max(r.w / video.videoWidth, r.h / video.videoHeight), w = video.videoWidth * s, hh = video.videoHeight * s; g.save(); g.translate(r.x + r.w / 2, 0); g.scale(-1, 1); g.drawImage(video, -w / 2, r.y + (r.h - hh) / 2, w, hh); g.restore(); }
    } });
    track('experience_interact', { feature: 'photobooth', action: 'photo', mode, frame: theme });
    if (oncePerDay('photo')) earn(RULES.points.photo, 'photo_spot');
    openPoster(c, { contentType: 'photo', title: 'Your photo', name: 'go-for-it-photo.png' });
  }
  const sw = (key, list) => h('div.row', list.map(c => h('button.swatch', { 'aria-label': `${key} ${c}`, 'aria-pressed': String(a[key] === c), style: { background: c }, onclick: () => { a[key] = c; draw(); } })));
  const ch = (key, list) => h('div.row', list.map(([v, l]) => h('button.chip.mini', { 'aria-pressed': String(a[key] === v), onclick: () => { a[key] = v; draw(); } }, l)));
  function draw() {
    view.dataset.theme = theme;
    view.replaceChildren(mode === 'camera' ? video : h('div.avatar', { html: avatar(a) }), count);
    panel.replaceChildren(
      mode === 'camera' ? h('div.stack', h('p', 'The camera is on. Nothing is recorded or sent.'), h('div', h('button.btn.ghost', { onclick: () => { off(); mode = 'avatar'; draw(); } }, 'Turn the camera off'))) : h('div.stack', h('div.fit', h('b', 'Want to use your camera?'), h('p.small', 'It starts only if you press the button. The picture stays on this device: nothing is saved or uploaded.'), h('div', h('button.btn', { ev: 'experience_interact', onclick: camera }, 'I agree, turn the camera on'))), h('h2.sub', 'Or use an avatar'), sw('skin', SKIN), ch('hair', HAIR), sw('hcol', HCOL), sw('wear', WEAR), ch('extra', EXTRA)),
      h('h2.sub', 'Frame'), h('div.row', THEMES.map(([v, l]) => h('button.chip', { 'aria-pressed': String(theme === v), onclick: () => { theme = v; draw(); } }, l))),
      h('button.btn.big', { ev: 'experience_interact', onclick: shoot }, 'Take the photo'));
  }
  draw();
  const el = h('div', h('section.maker', view, panel)); el.stop = () => { dead = true; off(); };
  return el;
};
