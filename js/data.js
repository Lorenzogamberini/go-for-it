// ============================================================================
//  ALL EDITABLE CONTENT LIVES HERE: thresholds, floors, shops, products, prices.
// ============================================================================

// ---------- 1. Business rules and targets ----------
export const RULES = {
  currency: 'EUR',
  freeDelivery: { A: 60, B: 40 },        // A/B test: free delivery threshold per variant (EUR)
  targets: { checkoutCompletion: 0.45, kFactor: 0.3 },
  pointsPerEuro: 1,
  points: { checkin: 20, sharePending: 5, referralReward: 150, burger: 10, stylist: 10 },
  referralCredit: 15,                    // "Give EUR 15, get EUR 15"
  levels: [                              // quarterly spend needed
    { id: 'Bronze', min: 0 }, { id: 'Silver', min: 150 }, { id: 'Gold', min: 375 },
  ],
  burgerCouponLayers: 8,                 // layers needed to unlock the shop coupon
  sessionTimeoutMin: 30,
};

export const COUPONS = {
  WELCOME10: { pct: 10, label: '10% off your first visit', public: true },
  STACK10:   { pct: 10, label: '10% off from your Mega Stack burger', public: false },
};

// Approximate Warsaw sunrise / sunset by month (hours, local time)
export const SUN = [[7.7,15.8],[7,16.7],[6,17.6],[5.9,19.5],[4.8,20.4],[4.3,21],[4.5,20.9],[5.3,20],[6.2,18.8],[7,17.6],[7,15.8],[7.6,15.4]];

// ---------- 2. How did you arrive? (traffic sources) ----------
export const ARRIVALS = [
  { id: 'train',     icon: '🚆', label: 'Train',         note: 'Warszawa Centralna', source: 'offline_station', medium: 'ooh',         campaign: 'centralna_posters' },
  { id: 'metro',     icon: '🚇', label: 'Metro',         note: 'Line M1',            source: 'offline_metro',   medium: 'ooh',         campaign: 'metro_screens' },
  { id: 'car',       icon: '🚗', label: 'Car',           note: 'Parking level',      source: 'direct',          medium: '(none)',      campaign: 'parking' },
  { id: 'tiktok',    icon: '🎵', label: 'TikTok ad',     note: 'Paid social',        source: 'tiktok',          medium: 'paid_social', campaign: 'bf_2026' },
  { id: 'instagram', icon: '📸', label: 'Instagram ad',  note: 'Paid social',        source: 'instagram',       medium: 'paid_social', campaign: 'bf_2026' },
  { id: 'google',    icon: '🔎', label: 'Google Search', note: 'Paid search',        source: 'google',          medium: 'cpc',         campaign: 'brand_search' },
  { id: 'chatgpt',   icon: '💬', label: 'ChatGPT ad',    note: 'Conversational',     source: 'chatgpt',         medium: 'paid_ai',     campaign: 'ai_discovery' },
  { id: 'friend',    icon: '💌', label: "Friend's link", note: 'Referral',           source: 'friend',          medium: 'referral',    campaign: 'give15_get15' },
];

// ---------- 3. Floors (top to bottom, as in the building) ----------
export const FLOORS = [
  { id: 'top',     no: 3,  sign: '3',  name: 'Top Floor', theme: 'Food & Entertainment', open: true },
  { id: 'level-2', no: 2,  sign: '2',  name: 'Level 2',   theme: 'Home, Tech & Culture', open: false },
  { id: 'level-1', no: 1,  sign: '1',  name: 'Level 1',   theme: 'Fashion & Beauty',     open: true },
  { id: 'level-0', no: 0,  sign: '0',  name: 'Level 0',   theme: 'Sport & Street',       open: true },
  { id: 'level-b1',no: -1, sign: '-1', name: 'Level -1',  theme: 'Arrival & Services',   open: false },
];

// ---------- 4. Shops (status: open | soon). `view` names the file in js/shops ----------
export const SHOPS = [
  // Level 0
  { id: 'sole-club',  floor: 'level-0', name: 'Sole Club',     kind: 'Sneaker store',     color: '#e4572e', status: 'open', view: 'sneakers', genre: 'Hip-hop', pitch: 'Street classics, court shoes and runners.', window: ['sneaker','hightop','runner'] },
  { id: 'forge-gym',  floor: 'level-0', name: 'Forge Gym 24/7',kind: 'Gym & classes',     color: '#2f9e6e', status: 'open', view: 'gym',      genre: 'Workout', pitch: 'Book a trainer, a mat or a class. Pay once, show up.', window: ['dumbbell','mat','bottle'] },
  { id: 'move-store', floor: 'level-0', name: 'Move Store',    kind: 'Sports',            color: '#2374ab', status: 'soon' },
  { id: 'fade',       floor: 'level-0', name: 'Fade Barbers',  kind: 'Barber',            color: '#7a5230', status: 'soon' },
  // Level 1
  { id: 'thread',     floor: 'level-1', name: 'Thread',        kind: 'Fashion',           color: '#7b4bc4', status: 'open', view: 'thread',   genre: 'House', pitch: 'Build a full look, or let the AI Stylist do it.', window: ['tee','jacket','trousers'] },
  { id: 'glam-studio',floor: 'level-1', name: 'Glam Studio',   kind: 'Make-up artists',   color: '#c9417f', status: 'open', view: 'glam',     genre: 'Chill pop', pitch: 'Sit down, look up, walk out ready.', window: ['lipstick','brush','mirror'] },
  { id: 'second-life',floor: 'level-1', name: 'Second Life',   kind: 'Vintage',           color: '#6b8f3c', status: 'soon' },
  { id: 'glow-lab',   floor: 'level-1', name: 'Glow Lab',      kind: 'Beauty',            color: '#e07a9b', status: 'soon' },
  { id: 'scent',      floor: 'level-1', name: 'Scent Studio',  kind: 'Perfume',           color: '#5c7fb8', status: 'soon' },
  { id: 'lustre',     floor: 'level-1', name: 'Lustre',        kind: 'Jewellery',         color: '#b8912f', status: 'soon' },
  // Top floor
  { id: 'mega-stack', floor: 'top',     name: 'Mega Stack',    kind: 'Burger builder',    color: '#d62f3c', status: 'open', view: 'burger',   genre: "'50s diner", pitch: 'Stack it as high as you dare. Then eat it.', window: ['burger','fries','shake'] },
  { id: 'napoli',     floor: 'top',     name: 'Napoli Express',kind: 'Pizza',             color: '#2f8f4e', status: 'soon' },
  { id: 'boba',       floor: 'top',     name: 'Boba Bar',      kind: 'Bubble tea',        color: '#a0629f', status: 'soon' },
  { id: 'cone',       floor: 'top',     name: 'Cone Tower',    kind: 'Ice cream',         color: '#e58fb0', status: 'soon' },
  { id: 'sky-cinema', floor: 'top',     name: 'Sky Cinema',    kind: 'Cinema',            color: '#31407f', status: 'soon' },
  // Level 2 and -1 open in phase 2
  { id: 'nest',       floor: 'level-2', name: 'Nest',          kind: 'Furniture',         color: '#b5763a', status: 'soon' },
  { id: 'volt',       floor: 'level-2', name: 'Volt',          kind: 'Electronics',       color: '#3d5afe', status: 'soon' },
  { id: 'groove',     floor: 'level-2', name: 'Groove Records',kind: 'Music',             color: '#8f2d56', status: 'soon' },
  { id: 'page-bean',  floor: 'level-2', name: 'Page & Bean',   kind: 'Books & coffee',    color: '#6d4c41', status: 'soon' },
  { id: 'arcade',     floor: 'level-2', name: 'Pixel Arcade',  kind: 'Games',             color: '#00a0a0', status: 'soon' },
  { id: 'station',    floor: 'level-b1',name: 'Parking & Station', kind: 'Arrival',       color: '#546e7a', status: 'soon' },
  { id: 'parcel',     floor: 'level-b1',name: 'Parcel Point',  kind: 'Click & collect',   color: '#f2a900', status: 'soon' },
  { id: 'vita',       floor: 'level-b1',name: 'Vita+',         kind: 'Pharmacy',          color: '#2aa876', status: 'soon' },
];

// ---------- 5. Products ----------
const SHOE = ['38','39','40','41','42','43','44','45'];
const WEAR = ['XS','S','M','L','XL'];
const p = (id, shop, name, price, art, colors, extra = {}) => ({ id, shop, name, price, art, colors, ...extra });

export const PRODUCTS = [
  // Sole Club                                            colors: [main, second, accent]
  p('sc1','sole-club','Centralna Low',      89,  'sneaker', ['#f4f1ea','#ffffff','#e4572e'], { sizes: SHOE, desc: 'Everyday leather low-top with a clean white sole.' }),
  p('sc2','sole-club','Vistula Runner',     119, 'runner',  ['#4f86c6','#f2f5f9','#ffb238'], { sizes: SHOE, desc: 'Light mesh runner with a rockered foam sole.' }),
  p('sc3','sole-club','Praga High',         109, 'hightop', ['#24262d','#f5f0e6','#e4572e'], { sizes: SHOE, desc: 'Canvas high-top with a padded collar.' }),
  p('sc4','sole-club','Skyline Court',      99,  'sneaker', ['#ffffff','#e9e4d8','#2f9e6e'], { sizes: SHOE, desc: 'Retro tennis shape in full-grain leather.' }),
  p('sc5','sole-club','Night Tram',         139, 'runner',  ['#2a2350','#7b4bc4','#4de1d2'], { sizes: SHOE, desc: 'Reflective runner for late finishes.' }),
  p('sc6','sole-club','Amber Mid',          129, 'hightop', ['#d9962f','#fff4dc','#5a3517'], { sizes: SHOE, desc: 'Suede mid-top in Baltic amber.' }),
  p('sc7','sole-club','Rooftop Slip',       59,  'sneaker', ['#8fb8a8','#ffffff','#2c4a42'], { sizes: SHOE, desc: 'Easy slip-on in washed canvas.' }),
  p('sc8','sole-club','Club Socks, 3 pack', 14,  'socks',   ['#ffffff','#e4572e','#2374ab'], { sizes: ['S','M','L'], desc: 'Cushioned crew socks.' }),
  // Thread: slot / style / occasion / tone are read by the AI Stylist
  p('t1','thread','Boxy Cotton Tee',   25, 'tee',     ['#f7f5f0','#d9d4c8'], { sizes: WEAR, slot: 'top', style: ['casual','street'], occ: ['class','date','trip'], tone: 'light', desc: 'Heavy cotton, boxy cut.' }),
  p('t2','thread','Ink Rib Top',       32, 'tee',     ['#23242b','#3d3f4a'], { sizes: WEAR, slot: 'top', style: ['minimal','smart'], occ: ['date','party','work'], tone: 'dark', desc: 'Fine rib, close fit.' }),
  p('t3','thread','Campus Hoodie',     49, 'hoodie',  ['#7b4bc4','#5f36a3'], { sizes: WEAR, slot: 'top', style: ['street','casual'], occ: ['class','trip'], tone: 'bold', desc: 'Brushed fleece, double hood.' }),
  p('t4','thread','Poplin Shirt',      45, 'shirt',   ['#dfe9f5','#b9cde6'], { sizes: WEAR, slot: 'top', style: ['smart','minimal'], occ: ['work','date'], tone: 'light', desc: 'Crisp cotton poplin.' }),
  p('t5','thread','Satin Night Shirt', 59, 'shirt',   ['#a8324e','#7f2039'], { sizes: WEAR, slot: 'top', style: ['smart','street'], occ: ['party','date'], tone: 'bold', desc: 'Fluid satin with a camp collar.' }),
  p('t6','thread','Oat Knit',          55, 'hoodie',  ['#d8c3a0','#b89d74'], { sizes: WEAR, slot: 'top', style: ['minimal','casual'], occ: ['class','work','trip'], tone: 'earth', desc: 'Soft merino-blend knit.' }),
  p('t7','thread','Trail Overshirt',   69, 'jacket',  ['#6b7f4d','#4e5f36'], { sizes: WEAR, slot: 'top', style: ['casual','street'], occ: ['trip','class'], tone: 'earth', desc: 'Four pockets, ready for rain.' }),
  p('t8','thread','Sharp Blazer',      95, 'jacket',  ['#2b3047','#1d2133'], { sizes: WEAR, slot: 'top', style: ['smart','minimal'], occ: ['work','party'], tone: 'dark', desc: 'Relaxed single-breasted blazer.' }),
  p('t9','thread','Straight Jeans',    49, 'trousers',['#5b7fa8','#3f5f86'], { sizes: WEAR, slot: 'bottom', style: ['casual','street','minimal'], occ: ['class','date','trip'], tone: 'bold', desc: 'Mid-blue rigid denim.' }),
  p('t10','thread','Wide Black Trousers',55,'trousers',['#26272e','#3a3c45'],{ sizes: WEAR, slot: 'bottom', style: ['smart','minimal'], occ: ['work','party','date'], tone: 'dark', desc: 'Pleated wide leg.' }),
  p('t11','thread','Sand Chinos',      42, 'trousers',['#d2b98c','#b09566'], { sizes: WEAR, slot: 'bottom', style: ['smart','casual'], occ: ['work','class','trip'], tone: 'earth', desc: 'Tapered cotton twill.' }),
  p('t12','thread','Cargo Pants',      58, 'trousers',['#5d6b4a','#454f36'], { sizes: WEAR, slot: 'bottom', style: ['street','casual'], occ: ['trip','class','party'], tone: 'earth', desc: 'Utility pockets, cuffed hem.' }),
  p('t13','thread','Pleated Skirt',    39, 'skirt',   ['#efe9df','#cfc5b4'], { sizes: WEAR, slot: 'bottom', style: ['minimal','smart'], occ: ['date','party','class'], tone: 'light', desc: 'Knee-length, soft pleats.' }),
  p('t14','thread','Canvas Trainers',  45, 'sneaker', ['#fbfaf6','#ffffff','#7b4bc4'], { sizes: SHOE, slot: 'shoes', style: ['casual','minimal'], occ: ['class','date','trip'], tone: 'light', desc: 'Simple canvas trainers.' }),
  p('t15','thread','Chunky Trainers',  72, 'runner',  ['#3a3c45','#d9d9df','#c94f7c'], { sizes: SHOE, slot: 'shoes', style: ['street'], occ: ['class','party','trip'], tone: 'bold', desc: 'Big sole, big mood.' }),
  p('t16','thread','Leather Boots',    89, 'boot',    ['#4a2f20','#2d1b11'], { sizes: SHOE, slot: 'shoes', style: ['smart','casual'], occ: ['work','date','trip'], tone: 'earth', desc: 'Chelsea boots with a lugged sole.' }),
  p('t17','thread','Night Boots',      85, 'boot',    ['#1f2027','#0f1014'], { sizes: SHOE, slot: 'shoes', style: ['smart','minimal','street'], occ: ['party','work','date'], tone: 'dark', desc: 'Sleek black ankle boots.' }),
  p('t18','thread','Mini Crossbody',   35, 'bag',     ['#c9417f','#9c2c60'], { slot: 'accessory', style: ['street','smart'], occ: ['party','date'], tone: 'bold', desc: 'Phone, keys, lip balm.' }),
  p('t19','thread','Canvas Tote',      19, 'bag',     ['#eee3cb','#c9b78f'], { slot: 'accessory', style: ['casual','minimal'], occ: ['class','work','trip'], tone: 'light', desc: 'Fits a laptop and a lunch.' }),
  p('t20','thread','Six-Panel Cap',    22, 'cap',     ['#6b7f4d','#4e5f36'], { slot: 'accessory', style: ['street','casual'], occ: ['trip','class'], tone: 'earth', desc: 'Washed cotton cap.' }),
  p('t21','thread','City Shades',      29, 'shades',  ['#23242b','#4a4d5c'], { slot: 'accessory', style: ['minimal','street','smart'], occ: ['trip','date','party'], tone: 'dark', desc: 'Slim acetate frames.' }),
  p('t22','thread','Leather Belt',     27, 'belt',    ['#4a2f20','#d9b25f'], { slot: 'accessory', style: ['smart','minimal'], occ: ['work','date'], tone: 'earth', desc: 'Full-grain leather, brass buckle.' }),
  // Forge Gym
  p('g1','forge-gym','Steel Bottle',  22, 'bottle',  ['#2f9e6e','#1f6d4c'], { desc: 'Keeps cold for 24 hours.' }),
  p('g2','forge-gym','Grip Mat',      39, 'mat',     ['#4b6cb7','#2f4780'], { desc: '5 mm non-slip mat.' }),
  p('g3','forge-gym','Hex Dumbbells', 49, 'dumbbell',['#31343c','#9aa0ad'], { desc: 'Pair, 2 x 5 kg.' }),
  // Glam Studio
  p('gl1','glam-studio','Velvet Lipstick', 18, 'lipstick',['#b8264f','#e7c27a'], { desc: 'Matte, eight-hour wear.' }),
  p('gl2','glam-studio','Pro Brush Set',   34, 'brush',   ['#c9417f','#3b2a2f'], { desc: 'Five essentials in a roll.' }),
  p('gl3','glam-studio','Pocket Mirror',   12, 'mirror',  ['#e3b7c8','#a8577a'], { desc: 'Folds flat, stays bright.' }),
  // Mega Stack sides
  p('m1','mega-stack','Double-Cooked Fries', 4.5, 'fries', ['#d62f3c','#f2b632'], { food: true, desc: 'Crisp outside, fluffy inside.' }),
  p('m2','mega-stack','Vanilla Shake',       5.5, 'shake', ['#f7e6c8','#d62f3c'], { food: true, desc: 'Thick enough to hold the straw.' }),
];

// ---------- 6. Bookable services ----------
export const SERVICES = [
  { id: 'sv1', shop: 'forge-gym', name: 'Personal Training', price: 45, min: 60, desc: 'One-to-one session with a coach.', times: ['07:00','08:30','12:00','17:00','18:30','20:00'] },
  { id: 'sv2', shop: 'forge-gym', name: 'Reformer Pilates',  price: 28, min: 50, desc: 'Small group, six machines.',       times: ['08:00','10:00','13:00','17:30','19:00'] },
  { id: 'sv3', shop: 'forge-gym', name: 'HIIT Group Class',  price: 15, min: 45, desc: 'Loud, fast, over in 45 minutes.',  times: ['07:30','12:30','18:00','19:30'] },
  { id: 'sv4', shop: 'glam-studio', name: 'Party Look',        price: 55, min: 60,  desc: 'Glow skin and a statement eye or lip.', times: ['10:00','12:00','14:00','16:00','18:00','19:30'] },
  { id: 'sv5', shop: 'glam-studio', name: 'Wedding Guest',     price: 79, min: 75,  desc: 'Soft, photo-proof, all-day wear.',     times: ['08:00','09:30','11:00','13:00'] },
  { id: 'sv6', shop: 'glam-studio', name: 'Photoshoot',        price: 95, min: 90,  desc: 'Camera-ready make-up with touch-up kit.', times: ['09:00','11:30','14:30','17:00'] },
];

// ---------- 7. AI Stylist (rule based, no API) ----------
export const STYLIST = {
  questions: [
    { key: 'occ',    ask: 'Hi, I am your stylist. What are you dressing for?', options: [['class','Campus day'],['date','A date'],['party','Night out'],['work','Work or internship'],['trip','Weekend trip']] },
    { key: 'style',  ask: 'And which style feels most like you?',             options: [['casual','Casual'],['street','Street'],['minimal','Minimal'],['smart','Smart']] },
    { key: 'budget', ask: 'What is the budget for the whole outfit?',          options: [['130','Up to €130'],['180','Up to €180'],['250','Up to €250'],['999','No limit']] },
    { key: 'tone',   ask: 'Last one: which colours?',                          options: [['light','Light'],['dark','Dark'],['earth','Earthy'],['bold','Bold'],['any','Surprise me']] },
  ],
  weights: { occ: 3, style: 3, tone: 2, sameTone: 0.5 },
  bundleDiscountPct: 5,
};

// ---------- 8. Mega Stack burger builder ----------
export const BURGER = {
  base: 4.9,                 // buns + service
  maxLayers: 26,
  ingredients: [             // cm = real-life height, px = drawn height
    { id: 'patty',   name: 'Beef patty',  price: 2.5, cm: 2.2, px: 30 },
    { id: 'veggie',  name: 'Veggie patty',price: 2.2, cm: 2.0, px: 28 },
    { id: 'cheese',  name: 'Cheese',      price: 0.8, cm: 0.5, px: 10 },
    { id: 'bacon',   name: 'Bacon',       price: 1.2, cm: 0.7, px: 13 },
    { id: 'egg',     name: 'Fried egg',   price: 1.0, cm: 0.9, px: 15 },
    { id: 'lettuce', name: 'Lettuce',     price: 0.4, cm: 0.8, px: 14 },
    { id: 'tomato',  name: 'Tomato',      price: 0.5, cm: 0.9, px: 14 },
    { id: 'onion',   name: 'Red onion',   price: 0.3, cm: 0.6, px: 10 },
    { id: 'pickle',  name: 'Pickles',     price: 0.4, cm: 0.5, px: 10 },
    { id: 'ketchup', name: 'Ketchup',     price: 0.2, cm: 0.2, px: 6 },
    { id: 'mustard', name: 'Mustard',     price: 0.2, cm: 0.2, px: 6 },
    { id: 'bun',     name: 'Middle bun',  price: 0.7, cm: 1.4, px: 20 },
  ],
  // Demo leaderboard: simulated players
  leaderboard: [ { name: 'Tomek (demo)', cm: 27.4 }, { name: 'Giulia (demo)', cm: 21.8 }, { name: 'Ana (demo)', cm: 16.5 } ],
};

// ---------- 9. Checkout ----------
export const SHIPPING = [
  { id: 'home',   icon: '🏠', label: 'Home delivery',  note: '1-2 days, Demo Street 1, Warsaw', price: 4.9 },
  { id: 'locker', icon: '📦', label: 'Parcel locker',  note: 'BoxPoint, next day',              price: 2.9 },
  { id: 'pickup', icon: '🏬', label: 'Pick up in store', note: 'Parcel Point, Level -1',        price: 0 },
];
export const PAYMENTS = [
  { id: 'card',   icon: '💳', label: 'Card' },
  { id: 'blik',   icon: '📱', label: 'BLIK' },
  { id: 'wallet', icon: '👛', label: 'Digital wallet' },
  { id: 'bnpl',   icon: '🗓️', label: 'Pay in 3' },
];

// ---------- 10. Atrium highlights ----------
export const HIGHLIGHTS = [
  { shop: 'thread',     title: 'Get dressed in four taps',  text: 'The AI Stylist builds three outfits for your plans and budget.', cta: 'Meet the stylist' },
  { shop: 'mega-stack', title: 'Beat a 27.4 cm burger',     text: 'Stack eight layers or more and unlock 10% off in the shops.',   cta: 'Start stacking' },
  { shop: 'forge-gym',  title: 'Train with us this week',   text: 'Personal training, Pilates and group classes with live slots.', cta: 'See free slots' },
];
