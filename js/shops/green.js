import { h } from '../ui/dom.js';
import { planner } from '../ui/planner.js';
import { booking } from '../ui/booking.js';
import { grid } from '../ui/products.js';
import { BALCONY } from '../data.js';
export default () => h('div', planner({ shop: 'green', type: 'balcony', title: 'Balcony planner', conf: BALCONY, scale: { lights: 40, chair: 24, plant: 20, pot: 16 } }), booking('green', () => ({ art: 'plant', colors: ['#3f8f4f', '#c8693f'] })), grid('green', 'On the bench'));
