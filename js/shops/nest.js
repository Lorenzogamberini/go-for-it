import { h } from '../ui/dom.js';
import { planner } from '../ui/planner.js';
import { grid } from '../ui/products.js';
import { ROOM } from '../data.js';
export default () => h('div', planner({ shop: 'nest', type: 'room', title: 'Room planner', conf: ROOM, scale: { sofa: 38, rug: 44, lamp: 22, chair: 22, table: 20, plant: 18 } }), grid('nest', 'In the showroom'));
