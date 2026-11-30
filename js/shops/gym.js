import { h } from '../ui/dom.js';
import { booking } from '../ui/booking.js';
import { grid } from '../ui/products.js';
const look = { sv1: ['dumbbell', ['#31343c', '#9aa0ad']], sv2: ['mat', ['#4b6cb7', '#2f4780']], sv3: ['bottle', ['#e4572e', '#8f2f16']] };
export default () => h('div', booking('forge-gym', s => ({ art: look[s.id]?.[0] || 'dumbbell', colors: look[s.id]?.[1] || [] })), grid('forge-gym', 'Gear'));
