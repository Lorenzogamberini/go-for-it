// Heavy free libraries, loaded only when a visitor opens an experience that needs them
const CDN = 'https://cdn.jsdelivr.net/npm/';
const cache = {};
const withTimeout = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('Library timeout')), ms))]);
const once = (k, url) => (cache[k] ||= withTimeout(import(url), 12000).catch(e => { delete cache[k]; throw e; }));
export const loadThree = () => once('three', CDN + 'three@0.170.0/build/three.module.min.js');
export const loadMatter = () => once('matter', CDN + 'matter-js@0.20.0/+esm').then(m => m.default || m);
// ?no3d=1 forces the 2D fallback (useful on slow devices and for testing)
let webgl;
export function can3D() {
  if (new URLSearchParams(location.search).has('no3d')) return false;
  if (webgl !== undefined) return webgl;                 // test once: every probe would hold one of the few contexts a phone allows
  try { const c = document.createElement('canvas'), gl = c.getContext('webgl2') || c.getContext('webgl'); gl?.getExtension('WEBGL_lose_context')?.loseContext(); return (webgl = !!gl); } catch { return (webgl = false); }
}
