// Vibe Engine: every genre is synthesised live with Web Audio. No recordings.
import { MUSIC } from './data.js';
import { state, save } from './state.js';
import { track } from './tracking.js';
import { festive } from './context.js';

let ctx = null, master = null, noise = null, current = null, wanted = 'atrium';
const LEVEL = 0.3;                                    // quiet by default
const listeners = new Set();
export const onMusic = fn => listeners.add(fn);
export const nowPlaying = () => MUSIC[wanted];

function boot() {
  if (ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  try {
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = state.muted ? 0 : LEVEL;
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp).connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  } catch { ctx = null; return false; }
  return true;
}
// Browsers only allow sound after a user gesture: call from a click handler
export function unlock() { if (!boot()) return; ctx.resume?.().catch(() => {}); if (!current) start(wanted); }
const wake = ['pointerdown', 'click', 'keydown'];       // iOS accepts a tap (click), not a pointerdown: keep trying until it runs
const tryWake = () => { unlock(); if (!ctx || ctx.state === 'running') return off(); ctx.addEventListener('statechange', () => { if (ctx.state === 'running') off(); }); };
const off = () => wake.forEach(n => removeEventListener(n, tryWake));
wake.forEach(n => addEventListener(n, tryWake));
document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });

export function play(key) {
  if (!MUSIC[key]) key = 'atrium';
  wanted = key; listeners.forEach(fn => fn(MUSIC[key]));
  if (ctx && current?.key !== key) start(key);
}
export function toggleMute() {
  state.muted = !state.muted; save();
  if (master) master.gain.setTargetAtTime(state.muted ? 0 : LEVEL, ctx.currentTime, 0.08);
  if (!state.muted) unlock();
  track('music_toggle', { state: state.muted ? 'off' : 'on' });
}

// Short sound effects: [delay, frequency, seconds, wave, volume]. Silent when muted or before the first tap
export function sfx(list) { if (!ctx || state.muted || ctx.state !== 'running') return; for (const [d, f, s, type, v] of list) note(master, ctx.currentTime + d, f, s, type, v * 2, 6000); }
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
const rng = seed => { let a = [...seed].reduce((x, c) => (x * 31 + c.charCodeAt(0)) >>> 0, 9); return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

function start(key) {
  const g = MUSIC[key], t0 = ctx.currentTime, out = ctx.createGain();
  out.gain.setValueAtTime(0.0001, t0); out.gain.linearRampToValueAtTime(g.vol, t0 + 1.4);   // crossfade in
  out.connect(master);
  if (current) { const old = current; old.out.gain.cancelScheduledValues(t0); old.out.gain.setTargetAtTime(0, t0, 0.4); clearInterval(old.timer); setTimeout(() => { old.nodes.forEach(n => { try { n.stop(); } catch { /* ended */ } }); old.out.disconnect(); }, 2200); }
  const scene = { key, out, nodes: [], timer: 0 }; current = scene;
  if (g.amb) ambience(scene, g.amb);

  const r = rng(key), six = 60 / g.bpm / 4, penta = [0, 2, 4, 7, 9, 12];
  const minor = g.chords[0][1] === 3 || g.chords[0][1] === 1, scale = minor ? [0, 3, 5, 7, 10, 12] : penta;
  const lead = Array.from({ length: 64 }, () => r() < g.density ? scale[Math.floor(r() * scale.length)] : null);
  let step = 0, next = t0 + 0.1;
  scene.timer = setInterval(() => {
    while (next < ctx.currentTime + 0.2) {
      if (next < ctx.currentTime - 0.3) next = ctx.currentTime + 0.05;       // after a pause, do not replay the backlog
      tick(step, next); step = (step + 1) % 64; next += six;
    }
  }, 60);
  // Melodies: each tune becomes a list of steps (two steps per eighth); tunes follow one another
  const tunes = g.tunes?.map(T => { const out2 = []; for (const [p, len] of T) { out2.push([p, len * 2]); for (let k = 1; k < len * 2; k++) out2.push(null); } return out2; });
  let tu = 0, ts = 0; const bells = g.bells || (festive() && g.vol > 0.3);
  function tick(n, t) {
    if (tunes) { const ev = tunes[tu][ts]; if (ev && ev[0] != null) { const f = hz(g.root + 27 + ev[0]); note(out, t, f, six * ev[1] * 0.95, g.lead, 0.13, 3600); note(out, t, f * 2, six * ev[1] * 0.5, 'sine', 0.035, 6000); if (ts % 8 === 0) note(out, t, hz(g.root + 3), six * 7, 'triangle', 0.07, 900, 0.05); } if (++ts >= tunes[tu].length) { ts = 0; tu = (tu + 1) % tunes.length; } }
    if (bells && n % 4 === 0) { hiss(out, t, 9800, 0.035, 0.05, 'highpass'); if (n % 16 === 8) hiss(out, t + six, 9800, 0.03, 0.035, 'highpass'); }
    const s = n % 16, ch = g.chords[Math.floor(n / 16) % g.chords.length];
    if (g.k[s] === 'x') kick(out, t);
    if (g.s[s] === 'x') hiss(out, t, 1800, 0.16, 0.32, 'bandpass');
    if (g.h[s] === 'x') hiss(out, t, 8000, 0.04, 0.14, 'highpass');
    if (g.bass) {
      if (g.walk ? s % 4 === 0 : g.drive ? s % 2 === 0 : s === 0 || s === 6 || s === 10) note(out, t, hz(g.root - 12 + (g.walk ? ch[(s / 4) % ch.length] : ch[0]) + (ch[0] < 0 ? 12 : 0)), g.walk ? six * 3 : six * 1.7, g.bass, 0.3, 420);
    }
    if (g.pad && s === 0) ch.forEach(x => note(out, t, hz(g.root + 12 + x), six * 16, 'triangle', 0.075, 900, 0.5));
    if (g.pluck && s % 4 === 2) ch.forEach((x, i) => note(out, t + i * 0.018, hz(g.root + 12 + x), 0.4, 'triangle', 0.1, 2400));
    if (g.lead && lead[n] != null) { const f = hz(g.root + 24 + lead[n]); if (g.tremolo) for (let i = 0; i < 3; i++) note(out, t + i * six / 3, f, six / 3, g.lead, 0.09, 3000); else note(out, t, f, six * 2, g.lead, g.lead === 'sine' ? 0.16 : 0.07, 2600); }
  }
}
function note(out, t, f, dur, type, vol, cut, attack = 0.008) {
  const o = ctx.createOscillator(), a = ctx.createGain(), l = ctx.createBiquadFilter();
  o.type = type; o.frequency.value = f; l.type = 'lowpass'; l.frequency.value = cut;
  a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(vol, t + attack); a.gain.exponentialRampToValueAtTime(0.0008, t + Math.max(dur, attack + 0.05));
  o.connect(l).connect(a).connect(out); o.start(t); o.stop(t + dur + 0.1);
}
function kick(out, t) {
  const o = ctx.createOscillator(), a = ctx.createGain();
  o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
  a.gain.setValueAtTime(0.7, t); a.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
  o.connect(a).connect(out); o.start(t); o.stop(t + 0.25);
}
function hiss(out, t, freq, dur, vol, type) {
  const b = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createGain();
  b.buffer = noise; f.type = type; f.frequency.value = freq;
  a.gain.setValueAtTime(vol, t); a.gain.exponentialRampToValueAtTime(0.001, t + dur);
  b.connect(f).connect(a).connect(out); b.start(t, Math.random()); b.stop(t + dur + 0.02);
}
function ambience(scene, kind) {
  const loop = (type, freq, vol, wobble) => {
    const b = ctx.createBufferSource(), f = ctx.createBiquadFilter(), a = ctx.createGain();
    b.buffer = noise; b.loop = true; f.type = type; f.frequency.value = freq; a.gain.value = vol;
    b.connect(f).connect(a).connect(scene.out); b.start(); scene.nodes.push(b);
    if (wobble) { const o = ctx.createOscillator(), og = ctx.createGain(); o.frequency.value = wobble; og.gain.value = vol * 0.4; o.connect(og).connect(a.gain); o.start(); scene.nodes.push(o); }
  };
  const every = (ms, fn) => { const go = () => { if (current !== scene) return; if (ctx.state === 'running') fn(ctx.currentTime + 0.05); setTimeout(go, ms * (0.5 + Math.random())); }; setTimeout(go, ms * 0.4); };
  if (kind === 'crowd' || kind === 'station') {
    loop('bandpass', 420, 0.16, 0.23); loop('lowpass', 180, 0.2, 0.11);
    every(900, t => { for (let i = 0; i < 4; i++) hiss(scene.out, t + i * 0.46, 1100, 0.04, 0.06, 'bandpass'); });  // footsteps
  }
  if (kind === 'station') every(14000, t => [76, 72, 67].forEach((m, i) => note(scene.out, t + i * 0.45, hz(m), 1.4, 'sine', 0.4, 3000)));  // chime
  if (kind === 'rain') { loop('highpass', 2200, 0.1, 0.3); loop('lowpass', 500, 0.12); }
  if (kind === 'birds') { loop('lowpass', 350, 0.08, 0.15); every(1500, t => { const f = 2400 + Math.random() * 1600; for (let i = 0; i < 3; i++) note(scene.out, t + i * 0.11, f + i * 220, 0.1, 'sine', 0.14, 9000); }); }
}
