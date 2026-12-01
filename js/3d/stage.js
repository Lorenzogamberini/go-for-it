// Small 3D stage: studio light, drag to rotate (mouse, finger, arrow keys), renders only when needed
import { h, reduced } from '../ui/dom.js';
import { loadThree, can3D } from './lib.js';

export function stage3d({ label, build, camera = [0, 1.2, 6], target = [0, 0, 0], fov = 35, rotate = true, spin = true, limitX = 0.5, height = 'clamp(300px,50vh,460px)', fallback, onRotate, envIntensity = 0.6, minAspect = 1.35 }) {
  const canvas = h('canvas', { tabindex: '0', role: 'img', 'aria-label': `${label}. Drag or use the arrow keys to turn it.` });
  const wrap = h('div.stage3d', { style: { height } }, h('p.loading', 'Loading 3D…'), canvas);
  let T, renderer, scene, cam, root, raf = 0, dead = false, dirty = true, auto = spin && !reduced(), drag = null, vel = 0, ro;
  const api = { el: wrap, canvas, get T() { return T; }, get root() { return root; }, get scene() { return scene; }, get camera() { return cam; }, get renderer() { return renderer; }, redraw: () => { dirty = true; }, setAuto: v => { auto = v && !reduced(); }, stop, ready: null, frame: null, snapshot: () => { renderer.render(scene, cam); return canvas.toDataURL('image/png'); } };
  const fail = e => { if (dead) return; if (e) console.info('3D not available, using 2D:', e.message || e); stop(); wrap.classList.add('flat'); wrap.style.height = 'auto'; wrap.replaceChildren(...[fallback?.() || h('p', 'The 3D view is not available on this device.')].flat()); };

  api.ready = (async () => {
    if (!can3D()) { await null; fail(); return false; }
    try { T = await loadThree(); } catch (e) { fail(e); return false; }
    if (dead) return false;
    try {
      renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: false });
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
      renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
      scene = new T.Scene(); cam = new T.PerspectiveCamera(fov, 1, 0.1, 60);
      cam.position.set(...camera); cam.lookAt(...target);
      scene.environment = studio(T, renderer); scene.environmentIntensity = envIntensity;
      const key = new T.DirectionalLight(0xffffff, 1.7); key.position.set(3, 5, 4); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 5; key.shadow.bias = -0.0005;
      Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 });
      scene.add(key, new T.HemisphereLight(0xffffff, 0xc9b8a0, 0.35));
      root = new T.Group(); scene.add(root);
      await build(T, root, api);
    } catch (e) { fail(e); return false; }
    if (dead) return false;
    wrap.querySelector('.loading')?.remove();
    wrap.classList.add('on');
    ro = new ResizeObserver(size); ro.observe(wrap); size();
    if (rotate) bind();
    loop(performance.now());
    return true;
  })();

  function size() { const w = wrap.clientWidth, hh = wrap.clientHeight; if (!w || !hh) return; renderer.setSize(w, hh, false); cam.aspect = w / hh; cam.zoom = Math.min(1, cam.aspect / minAspect) * zoom;   // keep wide objects inside narrow screens
    cam.updateProjectionMatrix(); dirty = true; }
  let zoom = 1;
  function zoomBy(k) { zoom = Math.max(1, Math.min(2.4, zoom * k)); size(); }
  api.zoom = zoomBy;
  function loop(t) {
    if (dead) return; raf = requestAnimationFrame(loop);
    const box = wrap.getBoundingClientRect();              // skip frames while off screen
    if (!box.height || box.bottom < 0 || box.top > innerHeight) return;
    if (auto && !drag) { root.rotation.y += api.spin ?? 0.004; dirty = true; }
    if (Math.abs(vel) > 0.0005 && !drag) { root.rotation.y += vel; vel *= 0.93; dirty = true; }
    if (api.frame?.(t)) dirty = true;
    if (dirty) { dirty = false; renderer.render(scene, cam); }
  }
  function bind() {
    canvas.addEventListener('pointerdown', e => { drag = [e.clientX, e.clientY]; vel = 0; auto = false; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', e => {
      if (!drag) return;
      const dx = e.clientX - drag[0], dy = e.clientY - drag[1]; drag = [e.clientX, e.clientY];
      root.rotation.y += dx * 0.01; vel = Math.max(-0.05, Math.min(0.05, dx * 0.01)); root.rotation.x = Math.max(-limitX, Math.min(limitX, root.rotation.x + dy * 0.006)); dirty = true;
    });
    const up = () => { if (drag) onRotate?.(); drag = null; };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('wheel', e => { if (!e.ctrlKey && Math.abs(e.deltaY) < 1) return; if (document.activeElement !== canvas && !e.ctrlKey) return; e.preventDefault(); zoomBy(e.deltaY > 0 ? 0.95 : 1.05); }, { passive: false });
    canvas.addEventListener('keydown', e => { const k = { ArrowLeft: -0.2, ArrowRight: 0.2 }[e.key]; if (k) { e.preventDefault(); auto = false; root.rotation.y += k; dirty = true; } });
  }
  function stop() {
    dead = true; cancelAnimationFrame(raf); ro?.disconnect();
    scene?.traverse(o => { o.geometry?.dispose?.(); [o.material].flat().forEach(m => { m?.map?.dispose?.(); m?.dispose?.(); }); });
    scene?.environment?.dispose?.(); renderer?.dispose(); renderer?.forceContextLoss?.();
  }
  return api;
}
// Neutral light-box reflections, generated instead of loading an HDR file
function studio(T, renderer) {
  const s = new T.Scene(), g = new T.BoxGeometry(), add = (c, p, k, i = 1) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(...p); m.scale.set(...k); s.add(m); };
  add('#8f95a8', [0, 0, 0], [20, 20, 20]); add('#ffffff', [0, 9, 0], [9, 0.2, 9], 5); add('#fff3d8', [-9, 2, 2], [0.2, 6, 6], 4); add('#dfe8ff', [9, 2, 3], [0.2, 6, 6], 3); add('#3a3c4a', [0, -9, 0], [20, 0.2, 20]);
  const gen = new T.PMREMGenerator(renderer), tex = gen.fromScene(s, 0.04).texture; gen.dispose(); g.dispose();
  return tex;
}
// Soft floor shadow used under most objects
export function floor(T, y = 0, size = 12, opacity = 0.28) {
  const m = new T.Mesh(new T.PlaneGeometry(size, size), new T.ShadowMaterial({ opacity })); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; return m;
}
export const shadows = o => { o.traverse(x => { if (x.isMesh) { x.castShadow = true; x.receiveShadow = true; } }); return o; };
