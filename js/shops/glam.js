import { h } from '../ui/dom.js';
import { booking } from '../ui/booking.js';
import { grid } from '../ui/products.js';
export default () => h('div', booking('glam-studio', () => ({ art: 'brush', colors: ['#c9417f', '#3b2a2f'] })), grid('glam-studio', 'Take it home'));
