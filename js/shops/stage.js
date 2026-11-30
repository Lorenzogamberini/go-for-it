import { h } from '../ui/dom.js';
import { rsvp } from '../ui/rsvp.js';
import { EVENTS_CAL } from '../data.js';
import { track } from '../tracking.js';
import { play, unlock } from '../audio.js';
export default () => h('div', h('section.stageBox', { 'aria-hidden': 'true' }, h('i.beam'), h('i.beam.b'), h('i.beam.c'), h('span', 'Main Stage')), h('section', h('h2', 'Coming up'), h('div.stack', EVENTS_CAL.map(e => h('div.stack.tight', rsvp(e), h('div', h('button.linkbtn', { ev: 'experience_interact', onclick: () => { unlock(); play(e.music); track('experience_interact', { feature: 'music', action: 'event_preview', event_id: e.id }); } }, 'Hear a preview')))))));
