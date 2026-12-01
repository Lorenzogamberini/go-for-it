import { h } from '../ui/dom.js';
import { roomPlanner } from '../ui/planner3d.js';
import { grid } from '../ui/products.js';
import { ROOM } from '../data.js';
export default () => { const room = roomPlanner({ shop: 'nest', type: 'room', title: 'Room planner', conf: ROOM, scale: { sofa: 38, rug: 44, lamp: 22, chair: 22, table: 20, plant: 18 } }), el = h('div', room, grid('nest', 'In the showroom')); el.stop = room.stop; return el; };
