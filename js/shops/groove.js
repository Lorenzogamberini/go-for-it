import { h, toast, copyText } from '../ui/dom.js';
import { grid } from '../ui/products.js';
import { TRACKS, MUSIC } from '../data.js';
import { state, save } from '../state.js';
import { track } from '../tracking.js';
import { play, unlock } from '../audio.js';
import { recordShare, refLink } from '../loyalty.js';

export default () => {
  let on = null; const list = h('ol.tracks'), mine = h('div.stack');
  const draw = () => {
    list.replaceChildren(...TRACKS.map(t => h('li' + (on === t.id ? '.on' : ''), h('button.playbtn', { ev: 'experience_interact', 'aria-label': `${on === t.id ? 'Stop' : 'Play'} ${t.title}`, onclick: () => {
      unlock(); on = on === t.id ? null : t.id; play(on ? t.genre : 'indie');
      track('experience_interact', { feature: 'music', action: on ? 'play' : 'stop', track: t.title, genre: t.genre });
      if (on && state.muted) toast('Music is off. Turn it on in the header.', '🔇');
      draw();
    } }, on === t.id ? '■' : '▶'), h('span.grow', h('b', t.title), h('small', MUSIC[t.genre].name)), on === t.id && h('span.eq', { 'aria-hidden': 'true' }, h('i'), h('i'), h('i')),
      h('button.chip.mini', { ev: 'playlist_add', disabled: state.playlist.includes(t.id), onclick: () => { state.playlist.push(t.id); save(); track('playlist_add', { track: t.title, genre: t.genre }); draw(); } }, state.playlist.includes(t.id) ? 'Added' : 'Add'))));
    const ts = state.playlist.map(id => TRACKS.find(t => t.id === id)).filter(Boolean);
    mine.replaceChildren(h('h2', 'Mall playlist'), ts.length ? h('ol.tracks', ts.map(t => h('li', h('span.grow', h('b', t.title)), h('button.linkbtn', { onclick: () => { state.playlist = state.playlist.filter(x => x !== t.id); save(); draw(); } }, 'Remove')))) : h('p', 'Add tracks and they play on for everyone.'), h('p.muted.small', 'Also on it: Giulia added Brass on the Vistula (demo friend).'),
      h('button.btn', { ev: 'playlist_shared', disabled: !ts.length, onclick: async () => {
        const url = refLink(), ok = await copyText(url);
        track('playlist_shared', { tracks: ts.length, method: 'copy_link' }); recordShare('copy_link', 'playlist');
        if (!ok) toast('Copying is blocked here. Use the link in your Club.', '🔗');
      } }, 'Share the playlist'));
  };
  draw();
  return h('div', h('div.twoCol', h('section', h('h2', 'Listening booth'), list), h('section.panel', mine)), grid('groove', 'On vinyl'));
};
