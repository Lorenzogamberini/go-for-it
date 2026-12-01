// ============================================================================
//  ALL EDITABLE CONTENT LIVES HERE: thresholds, floors, shops, products, prices.
// ============================================================================

// ---------- 1. Business rules and targets ----------
export const RULES = {
  currency: 'EUR',
  freeDelivery: { A: 60, B: 40 },        // A/B test: free delivery threshold per variant (EUR)
  targets: { checkoutCompletion: 0.45, kFactor: 0.3 },
  pointsPerEuro: 1,
  points: { checkin: 20, sharePending: 5, referralReward: 150, burger: 10, stylist: 10, build: 10, quiz: 15, challenge: 50, listing: 15, stamp: 5, game: 10, onboarding: 10, vote: 5, photo: 10, makeup: 10 },
  referralCredit: 15,                    // "Give EUR 15, get EUR 15"
  levels: [                              // quarterly spend needed
    { id: 'Bronze', min: 0 }, { id: 'Silver', min: 150 }, { id: 'Gold', min: 375 },
  ],
  burgerCouponLayers: 8,                 // layers needed to unlock the shop coupon
  sessionTimeoutMin: 30,
  passport: { stamps: 5, floors: 3, coupon: 'PASSPORT15' },
  priceDrop: { afterSec: 60, pct: 15 },  // simulated price drop for price alerts
};

export const COUPONS = {
  WELCOME10: { pct: 10, label: '10% off your first visit', public: true },
  PASSPORT15:{ pct: 15, label: '15% off, passport complete', public: false },
  WHEEL5:    { pct: 5,  label: '5% off from the Lucky Wheel', public: false },
  WHEEL15:   { pct: 15, label: '15% off from the Lucky Wheel', public: false },
  FREESHIP:  { pct: 0, ship: true, label: 'Free delivery on your next order', public: false },
  CLAW10:    { pct: 10, label: '10% off from the claw machine', public: false },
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
  { id: 'top',     no: 3,  sign: '3',  name: 'Top Floor', theme: 'Food & Entertainment', open: true, music: 'summer' },
  { id: 'level-2', no: 2,  sign: '2',  name: 'Level 2',   theme: 'Home, Tech & Culture', open: true, music: 'lofi' },
  { id: 'level-1', no: 1,  sign: '1',  name: 'Level 1',   theme: 'Fashion & Beauty',     open: true, music: 'chill' },
  { id: 'level-0', no: 0,  sign: '0',  name: 'Level 0',   theme: 'Sport & Street',       open: true, music: 'electro' },
  { id: 'level-b1',no: -1, sign: '-1', name: 'Level -1',  theme: 'Arrival & Services',   open: true, music: 'station' },
];

// ---------- 4. Shops (status: open | soon). `view` = file in js/shops, `music` = key of MUSIC ----------
const shop = (id, floor, name, kind, color, view, music, pitch, window) => ({ id, floor, name, kind, color, status: 'open', view, music, pitch, window });
const soon = (id, floor, name, kind, color) => ({ id, floor, name, kind, color, status: 'soon' });
export const SHOPS = [
  // Level -1
  shop('station','level-b1','Parking & Station','Arrival','#546e7a','station','station','See how you got here, and how to get home.',['train','car','ticket']),
  shop('parcel','level-b1','Parcel Point','Click & collect','#c98500','parcel','calm','Choose how your bag travels and follow it.',['parcel','parcel','bag']),
  shop('vita','level-b1','Vita+','Pharmacy','#2aa876','vita','pharmacy','Sport supplements and everyday skincare.',['jar','bottle','cream']),
  shop('wheel','level-b1','Lucky Wheel','One free spin a day','#d1493f','wheel','carnival','One spin a day. Everyone wins something.',['wheel','ticket','plush']),
  soon('keyfix','level-b1','Key & Heel','Repairs','#6d6875'), soon('bloom','level-b1','Bloom Stop','Flowers','#b56576'),
  // Level 0
  shop('sole-club','level-0','Sole Club','Sneaker store','#e4572e','sneakers','hiphop','Street classics, court shoes and runners.',['sneaker','hightop','runner']),
  shop('move-store','level-0','Move Store','Sports','#2374ab','move','electro','Find your sport, then find your kit.',['ball','racket','runner']),
  shop('forge-gym','level-0','Forge Gym 24/7','Gym & classes','#2f9e6e','gym','workout','Book a trainer, a mat or a class. Pay once, show up.',['dumbbell','mat','bottle']),
  shop('fade','level-0','Fade Barbers','Barber','#7a5230','fade','soul','Pick a cut, pick a chair.',['scissors','comb','jar']),
  soon('wheelhouse','level-0','Wheelhouse','Skate & bikes','#3d5a80'), soon('summit','level-0','Summit Supply','Outdoor','#588157'),
  // Level 1
  shop('thread','level-1','Thread','Fashion','#7b4bc4','thread','house','Build a full look, or let the AI Stylist do it.',['tee','jacket','trousers']),
  shop('second-life','level-1','Second Life','Vintage','#6b8f3c','secondlife','indie','Good clothes deserve another round.',['jacket','cap','bag']),
  shop('glow-lab','level-1','Glow Lab','Beauty','#c95c82','glow','chill','Try a look in the mirror, then build a routine.',['cream','lipstick','mirror']),
  shop('scent','level-1','Scent Studio','Perfume','#5c7fb8','scent','calm','Choose a mood and smell it.',['perfume','perfume','perfume']),
  shop('lustre','level-1','Lustre','Jewellery','#a8821f','lustre','jazz','Rings, watches and pendants with your words on them.',['ring','watch','pendant']),
  shop('glam-studio','level-1','Glam Studio','Make-up artists','#c9417f','glam','chill','Sit down, look up, walk out ready.',['lipstick','brush','mirror']),
  soon('kith','level-1','Little Orbit','Kids','#f4a261'), soon('tailor','level-1','Needle & Co','Tailor','#457b9d'),
  // Level 2
  shop('nest','level-2','Nest','Furniture','#b5763a','nest','acoustic','Put a room together before you carry anything.',['sofa','lamp','plant']),
  shop('green','level-2','Green Corner','Garden & balcony','#3f8f4f','green','nature','Plan the balcony. We can look after it.',['plant','pot','lights']),
  shop('volt','level-2','Volt','Electronics','#3d5afe','volt','synthwave','Compare up to three, side by side.',['headphones','phone','speaker']),
  shop('groove','level-2','Groove Records','Music','#8f2d56','groove','indie','Listen first. Then build the mall playlist.',['vinyl','headphones','vinyl']),
  shop('page-bean','level-2','Page & Bean','Books & coffee','#6d4c41','books','lofirain','Read the first page. Stay for the second cup.',['book','cup','book']),
  shop('arcade','level-2','Pixel Arcade','Games','#00858a','arcade','eightbit','Fast hands win points.',['gamepad','plush','ticket']),
  soon('frame','level-2','Frame Room','Gallery','#7209b7'), soon('hobby','level-2','Tiny Parts','Model kits','#bc6c25'),
  // Top floor
  shop('mega-stack','top','Mega Stack','Burger builder','#d62f3c','burger','diner','Stack it as high as you dare. Then eat it.',['burger','fries','shake']),
  shop('napoli','top','Napoli Express','Pizza','#2f8f4e','pizza','mandolin','Your dough, your toppings, ninety seconds in the oven.',['pizza','pizza','pizza']),
  shop('boba','top','Boba Bar','Bubble tea','#a0629f','mixer','kpop','Tea, milk, pearls. Layer it your way.',['boba','boba','boba']),
  shop('cone','top','Cone Tower','Ice cream','#d4658f','mixer','summer','How many scoops is too many?',['cone','cone','cone']),
  shop('spice','top','Spice Route','Street food','#c8641b','mixer','mideast','Choose the sauce. Respect the thermometer.',['wrap','fries','wrap']),
  shop('grind','top','Daily Grind','Coffee','#7b4a2d','mixer','jazz','Pick the bean and the milk.',['cup','cup','cup']),
  shop('sky-cinema','top','Sky Cinema','Cinema','#31407f','cinema','epic','Choose your seat under the glass.',['ticket','popcorn','ticket']),
  shop('stage','top','Main Stage','Events','#b0368c','stage','party','See what is on, save your place.',['mic','lights','ticket']),
  shop('photo','top','Photo Spot','Photobooth','#0096c7','photo','summer','Under the glass roof, with or without a camera.',['camera','camera','camera']),
  soon('crepe','top','Crêpe Lane','Sweet & savoury','#e09f3e'), soon('wok','top','Night Wok','Noodles','#9d0208'),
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
  // Weather and season
  p('wx1','thread','Storm Umbrella', 24, 'umbrella', ['#2374ab','#14163a'], { tags: 'rain weather', desc: 'Opens in one press, survives Marszałkowska.' }),
  p('wx2','thread','Wool Scarf', 29, 'scarf', ['#c2401c','#f2c14e'], { tags: 'winter warm snow', desc: 'Long enough for two.' }),
  p('wx3','thread','Pom Beanie', 22, 'beanie', ['#7b4bc4','#ffffff'], { tags: 'winter warm hat snow', desc: 'Ribbed wool, big pom.' }),
  p('wx4','grind','Hot Chocolate', 4.5, 'cup', ['#5a3018','#fff'], { food: true, tags: 'drink warm winter cocoa', desc: 'Dark, thick, a little salt.' }),
  p('xm1','stage','Gingerbread Heart', 6, 'gingerbread', ['#a8642f','#fff'], { food: true, tags: 'christmas gift sweet', desc: 'Iced by hand.' }),
  p('xm2','stage','Glass Bauble', 14, 'bauble', ['#b3202c','#e7c27a'], { tags: 'christmas decoration gift', desc: 'Mouth-blown, one of each.' }),
  p('xm3','stage','Spiced Apple Punch', 5, 'cup', ['#c8531f','#fff'], { food: true, tags: 'christmas drink warm', desc: 'Alcohol free, full of cloves.' }),
  p('xm4','stage','Beeswax Candle', 12, 'candle', ['#f2d08a','#b3202c'], { tags: 'christmas gift', desc: 'Smells like a chapel and a kitchen.' }),
  p('vd1','stage','Rose Box', 25, 'rosebox', ['#c9214f','#f7d3dd'], { tags: 'valentine gift flowers', desc: 'Twelve preserved roses.' }),
  // Vita+
  p('v1','vita','Whey Vanilla 1 kg', 32, 'jar', ['#2aa876','#e9f7f1'], { tags: 'protein supplement sport gym', desc: '24 g protein per serving.' }),
  p('v2','vita','Magnesium Night', 14, 'jar', ['#5c7fb8','#eaf0fa'], { tags: 'supplement sleep recovery', desc: 'For the evening after leg day.' }),
  p('v3','vita','Daily Cream SPF 30', 19, 'cream', ['#f3d9a8','#2aa876'], { tags: 'skincare sun face', desc: 'Light, no white cast.' }),
  p('v4','vita','Hydration Tabs', 9, 'jar', ['#ff8d3a','#fff0df'], { tags: 'electrolytes running sport drink', desc: 'Twenty tablets, citrus.' }),
  // Move Store
  p('mv1','move-store','Match Ball', 29, 'ball', ['#ffffff','#2374ab'], { tags: 'football soccer team', desc: 'Stitched, size 5.' }),
  p('mv2','move-store','Court Racket', 79, 'racket', ['#e4572e','#f7f4ec'], { tags: 'tennis padel racket', desc: 'Light frame, forgiving head.' }),
  p('mv3','move-store','Pace Runner', 89, 'runner', ['#2374ab','#f4f7fa','#ffb238'], { sizes: SHOE, tags: 'running shoes jogging', desc: 'Daily trainer for easy miles.' }),
  p('mv4','move-store','Flow Mat', 35, 'mat', ['#8fb8a8','#4f7d6c'], { tags: 'yoga pilates stretching', desc: '6 mm, grippy both sides.' }),
  p('mv5','move-store','Iron Pair 8 kg', 59, 'dumbbell', ['#31343c','#9aa0ad'], { tags: 'weights strength gym', desc: 'Two hex dumbbells.' }),
  p('mv6','move-store','Trail Cap', 19, 'cap', ['#588157','#3a5a40'], { tags: 'running outdoor hat', desc: 'Dries fast, folds flat.' }),
  p('mv7','move-store','Dry Tee', 24, 'tee', ['#2374ab','#174f78'], { sizes: WEAR, tags: 'running gym training shirt', desc: 'Moves sweat, not attention.' }),
  // Fade
  p('f1','fade','Matte Clay', 16, 'jar', ['#7a5230','#e7c27a'], { tags: 'hair styling', desc: 'Strong hold, no shine.' }),
  p('f2','fade','Pocket Comb', 8, 'comb', ['#3a2a1c','#7a5230'], { tags: 'hair', desc: 'Cut from one sheet.' }),
  // Second Life
  p('s1','second-life','90s Track Jacket', 38, 'jacket', ['#2a7f9e','#f2b632'], { sizes: ['M','L'], tags: 'vintage sustainable', desc: 'One of a kind, very good condition.' }),
  p('s2','second-life','Washed Cap', 12, 'cap', ['#8f5d5d','#6a3f3f'], { tags: 'vintage hat', desc: 'Softened by ten summers.' }),
  p('s3','second-life','Leather Satchel', 45, 'bag', ['#8a5a2f','#5a3517'], { tags: 'vintage bag', desc: 'Repaired strap, great patina.' }),
  p('s4','second-life','Faded Denim', 29, 'trousers', ['#7d9cc0','#5b7fa8'], { sizes: ['S','M','L'], tags: 'vintage jeans', desc: 'Broken in, never broken.' }),
  // Glow Lab: step / skin are read by the routine builder
  p('gw1','glow-lab','Cloud Cleanser', 15, 'bottle', ['#cfe6f5','#5c7fb8'], { step: 'cleanse', skin: ['dry','sensitive','normal'], desc: 'Milky, no tight feeling.' }),
  p('gw2','glow-lab','Clear Gel Wash', 14, 'bottle', ['#b9e3c6','#2f8f4e'], { step: 'cleanse', skin: ['oily','combo'], desc: 'Salicylic, gentle daily.' }),
  p('gw3','glow-lab','Dew Serum', 26, 'perfume', ['#f7c6d6','#c95c82'], { step: 'treat', goal: ['glow','hydration'], desc: 'Vitamin C and niacinamide.' }),
  p('gw4','glow-lab','Calm Serum', 28, 'perfume', ['#d9d2f0','#7b4bc4'], { step: 'treat', goal: ['calm','spots'], desc: 'Azelaic acid and panthenol.' }),
  p('gw5','glow-lab','Barrier Cream', 22, 'cream', ['#fbe3cf','#c95c82'], { step: 'night', skin: ['dry','sensitive','normal'], desc: 'Ceramides for the night.' }),
  p('gw6','glow-lab','Air Gel Cream', 20, 'cream', ['#d7f0ee','#00858a'], { step: 'night', skin: ['oily','combo'], desc: 'Weightless moisture.' }),
  p('gw7','glow-lab','Sun Veil SPF 50', 18, 'bottle', ['#ffe3a3','#ff8d3a'], { step: 'protect', skin: ['any'], desc: 'The step that matters most.' }),
  p('gw8','glow-lab','Satin Lip Tint', 13, 'lipstick', ['#c95c82','#e7c27a'], { tags: 'makeup lips', desc: 'Sheer, buildable.' }),
  // Scent Studio
  ...[['Fresh','Citrus Rail','#f2d94e'],['Fresh','Wet Garden','#7cc48a'],['Fresh','Cold Linen','#a9d6f5'],['Romantic','Rose Letter','#e07a9b'],['Romantic','Peach Skin','#f4b08a'],['Romantic','Velvet Iris','#9a7fd0'],['Night Out','Amber Neon','#d9852f'],['Night Out','Black Cherry','#7a1f3d'],['Night Out','Smoke & Vinyl','#4a4660'],['Calm','Warm Cedar','#a5764a'],['Calm','White Tea','#dfe6d2'],['Calm','Sleepy Lavender','#a89bd6']].map(([mood, name, c], i) => p('pf' + (i + 1), 'scent', name, 48 + (i % 3) * 9, 'perfume', [c, '#2a2440'], { mood, tags: 'perfume fragrance ' + mood, desc: mood + ', 50 ml eau de parfum.' })),
  // Lustre
  p('l1','lustre','Plain Band Ring', 59, 'ring', ['#e7c27a','#fff'], { engrave: 14, tags: 'jewellery gift', desc: 'Engrave up to 14 letters.' }),
  p('l2','lustre','Atrium Watch', 129, 'watch', ['#e7c27a','#23242b'], { engrave: 18, tags: 'watch gift', desc: 'Sapphire glass, leather strap.' }),
  p('l3','lustre','Disc Pendant', 45, 'pendant', ['#e7c27a','#fff'], { engrave: 10, tags: 'necklace gift', desc: 'A small disc for a short word.' }),
  // Nest
  p('n1','nest','Cloud Sofa', 399, 'sofa', ['#c9a27a','#a37b52'], { tags: 'living room couch', desc: 'Three seats, washable cover.' }),
  p('n2','nest','Arc Lamp', 79, 'lamp', ['#f2c14e','#3a3c45'], { tags: 'light', desc: 'Warm light over your shoulder.' }),
  p('n3','nest','Wave Rug', 99, 'rug', ['#d9c7a8','#b5763a'], { tags: 'carpet', desc: 'Wool, 160 x 230.' }),
  p('n4','nest','Oak Side Table', 69, 'table', ['#b5763a','#8a5526'], { tags: 'wood', desc: 'Solid oak, three legs.' }),
  p('n5','nest','Rubber Plant', 29, 'plant', ['#3f8f4f','#b5763a'], { tags: 'green', desc: 'Very hard to kill.' }),
  p('n6','nest','Reading Chair', 159, 'chair', ['#7d9c8a','#4d6b5a'], { tags: 'armchair', desc: 'Deep seat, high back.' }),
  // Green Corner
  p('gr1','green','Terracotta Pot', 14, 'pot', ['#c8693f','#964a28'], { tags: 'garden', desc: '24 cm, with saucer.' }),
  p('gr2','green','Lavender', 9, 'plant', ['#8a7fc0','#c8693f'], { tags: 'garden flower', desc: 'Full sun, little water.' }),
  p('gr3','green','Balcony Tomato', 7, 'plant', ['#d8392b','#3f8f4f'], { tags: 'garden vegetable', desc: 'Compact and generous.' }),
  p('gr4','green','String Lights', 24, 'lights', ['#ffd25f','#3a3c45'], { tags: 'balcony decoration', desc: '10 m, solar.' }),
  p('gr5','green','Folding Chair', 49, 'chair', ['#3f8f4f','#2b6537'], { tags: 'balcony', desc: 'Folds to 6 cm.' }),
  // Volt: specs feed the comparison table
  p('vo1','volt','Halo Headphones', 149, 'headphones', ['#3d5afe','#23242b'], { group: 'Headphones', tags: 'audio music', specs: { Battery: '40 h', Weight: '250 g', 'Noise cancelling': 'Yes', Warranty: '2 years' }, desc: 'Quiet when you want it.' }),
  p('vo2','volt','Pebble Buds', 79, 'headphones', ['#f4f1ea','#9aa0ad'], { group: 'Headphones', tags: 'audio music earbuds', specs: { Battery: '24 h', Weight: '48 g', 'Noise cancelling': 'No', Warranty: '2 years' }, desc: 'Small case, long day.' }),
  p('vo3','volt','Studio Cans', 219, 'headphones', ['#23242b','#e4572e'], { group: 'Headphones', tags: 'audio music', specs: { Battery: '60 h', Weight: '290 g', 'Noise cancelling': 'Adaptive', Warranty: '3 years' }, desc: 'Flat sound, deep pads.' }),
  p('vo4','volt','Lumen Phone', 499, 'phone', ['#2a2350','#7b4bc4'], { group: 'Phones', tags: 'mobile smartphone', specs: { Battery: '30 h', Weight: '172 g', Screen: '6.2 in', Warranty: '2 years' }, desc: 'A great camera in a small body.' }),
  p('vo5','volt','Lumen Max', 699, 'phone', ['#12805c','#a5e8cf'], { group: 'Phones', tags: 'mobile smartphone', specs: { Battery: '41 h', Weight: '211 g', Screen: '6.8 in', Warranty: '2 years' }, desc: 'More screen, more battery.' }),
  p('vo6','volt','Brick Speaker', 89, 'speaker', ['#e4572e','#23242b'], { group: 'Speakers', tags: 'audio music bluetooth', specs: { Battery: '20 h', Weight: '640 g', Waterproof: 'Yes', Warranty: '2 years' }, desc: 'Loud for its size.' }),
  // Groove Records
  p('gv1','groove','Glasshouse Nights LP', 27, 'vinyl', ['#8f2d56','#f2c14e'], { tags: 'record album synthwave', desc: 'Synthwave, 180 g.' }),
  p('gv2','groove','Slow Tram LP', 24, 'vinyl', ['#2a7f9e','#f7f5f0'], { tags: 'record album lofi', desc: 'Lo-fi, recorded on tape.' }),
  p('gv3','groove','Vistula Brass LP', 26, 'vinyl', ['#b8912f','#23242b'], { tags: 'record album jazz', desc: 'Jazz quintet, live.' }),
  // Page & Bean
  p('b1','page-bean','The Escalator Keeper', 15, 'book', ['#31407f','#f2c14e'], { tags: 'novel fiction', desc: 'A quiet novel about moving stairs.' }),
  p('b2','page-bean','Rain, Third Edition', 13, 'book', ['#5c7fb8','#eaf0fa'], { tags: 'novel fiction', desc: 'Short stories for wet afternoons.' }),
  p('b3','page-bean','How to Leave a Party', 17, 'book', ['#c9417f','#fff0f6'], { tags: 'essays humour', desc: 'Essays for the socially tired.' }),
  p('b4','page-bean','Filter Coffee', 3.5, 'cup', ['#7b4a2d','#fff'], { food: true, tags: 'drink coffee', desc: 'Refills while you read.' }),
  // Pixel Arcade
  p('a1','arcade','Retro Pad', 35, 'gamepad', ['#00858a','#e4572e'], { tags: 'gaming controller', desc: 'Works with everything.' }),
  p('a2','arcade','Blob Plush', 18, 'plush', ['#f4a261','#e76f51'], { tags: 'toy gift', desc: 'Soft, round, slightly worried.' }),
  // Food court
  p('np1','napoli','Margherita', 8.5, 'pizza', ['#f7d774','#d8392b'], { food: true, tags: 'eat food lunch dinner pizza', desc: 'Tomato, mozzarella, basil.' }),
  p('bb1','boba','Brown Sugar Classic', 5.5, 'boba', ['#d9b48a','#3a2a1c'], { food: true, tags: 'drink tea bubble', desc: 'Warm pearls, cold milk.' }),
  p('ct1','cone','Two-Scoop Cone', 4.5, 'cone', ['#f7c6d6','#b9e3c6'], { food: true, tags: 'eat dessert ice cream', desc: 'Any two flavours.' }),
  p('sp1','spice','House Wrap', 7.5, 'wrap', ['#e8c98f','#6fb544'], { food: true, tags: 'eat food lunch kebab', desc: 'Chicken or falafel.' }),
  p('dg1','grind','Flat White', 4, 'cup', ['#7b4a2d','#fff'], { food: true, tags: 'drink coffee', desc: 'Double shot, silky milk.' }),
  p('kc1','sky-cinema','Popcorn Bucket', 5, 'popcorn', ['#d62f3c','#f7e6a8'], { food: true, tags: 'cinema snack', desc: 'Salted, sweet or both.' }),
];

// ---------- 6. Bookable services ----------
export const SERVICES = [
  { id: 'sv1', shop: 'forge-gym', name: 'Personal Training', price: 45, min: 60, desc: 'One-to-one session with a coach.', times: ['07:00','08:30','12:00','17:00','18:30','20:00'] },
  { id: 'sv2', shop: 'forge-gym', name: 'Reformer Pilates',  price: 28, min: 50, desc: 'Small group, six machines.',       times: ['08:00','10:00','13:00','17:30','19:00'] },
  { id: 'sv3', shop: 'forge-gym', name: 'HIIT Group Class',  price: 15, min: 45, desc: 'Loud, fast, over in 45 minutes.',  times: ['07:30','12:30','18:00','19:30'] },
  { id: 'sv4', shop: 'glam-studio', name: 'Party Look',        price: 55, min: 60,  desc: 'Glow skin and a statement eye or lip.', times: ['10:00','12:00','14:00','16:00','18:00','19:30'] },
  { id: 'sv5', shop: 'glam-studio', name: 'Wedding Guest',     price: 79, min: 75,  desc: 'Soft, photo-proof, all-day wear.',     times: ['08:00','09:30','11:00','13:00'] },
  { id: 'sv6', shop: 'glam-studio', name: 'Photoshoot',        price: 95, min: 90,  desc: 'Camera-ready make-up with touch-up kit.', times: ['09:00','11:30','14:30','17:00'] },
  { id: 'sv7', shop: 'fade', name: 'Haircut', price: 25, min: 40, desc: 'Wash, cut and style.', times: ['10:00','11:00','12:30','15:00','17:00','18:30'] },
  { id: 'sv8', shop: 'fade', name: 'Cut & Beard', price: 38, min: 60, desc: 'Haircut, beard shape, hot towel.', times: ['10:30','13:00','16:00','18:00'] },
  { id: 'sv9', shop: 'green', name: 'Balcony Care Visit', price: 35, min: 60, desc: 'Watering, pruning and feeding at home.', times: ['09:00','11:00','14:00','16:00'] },
  { id: 'sv10', shop: 'green', name: 'Spring Set-up', price: 89, min: 150, desc: 'Soil, plants and pots installed.', times: ['09:00','13:00'] },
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

// ---------- 11. Cross-selling ("Complete the look" / "Frequently bought together") ----------
export const CROSS = {
  'sole-club': ['sc8','t9','mv6'], thread: ['t19','t21','l3'], 'forge-gym': ['v1','mv7','v4'], vita: ['g1','g2','gw7'], 'move-store': ['v4','g1','sc8'], fade: ['f1','f2','pf10'],
  'second-life': ['t19','s2','s3'], 'glow-lab': ['gw7','gl3','gw8'], scent: ['l3','gl1','gw3'], lustre: ['pf4','t18','l3'], 'glam-studio': ['gl2','gw8','gw3'],
  nest: ['n5','n2','gr4'], green: ['gr1','gr4','n5'], volt: ['vo6','gv1','a1'], groove: ['vo1','vo6','gv3'], 'page-bean': ['b4','n6','b2'], arcade: ['a2','vo2','kc1'],
  'mega-stack': ['m1','m2','kc1'], napoli: ['bb1','ct1','m1'], boba: ['ct1','b2','a2'], cone: ['dg1','kc1','bb1'], spice: ['m1','bb1','ct1'], grind: ['b1','ct1','b3'], 'sky-cinema': ['kc1','m2','m1'], stage: ['xm2','wx4','gr4'],
};

// ---------- 12. Onboarding "Vibe check" ----------
export const VIBE = {
  questions: [
    { key: 'interest', ask: 'What are you here for?', options: [['style','Style'],['sport','Sport'],['food','Food'],['home','Home & tech'],['fun','Just hanging out']] },
    { key: 'company',  ask: 'Who are you with?',      options: [['solo','Just me'],['couple','My partner'],['friends','Friends'],['family','Family']] },
    { key: 'budget',   ask: 'What is the budget?',    options: [['low','Under €50'],['mid','€50 to €150'],['high','€150 and up']] },
  ],
  shops: {
    style: ['thread','glow-lab','lustre','second-life'], sport: ['move-store','forge-gym','sole-club'], food: ['mega-stack','boba','napoli'],
    home: ['nest','volt','green'], fun: ['arcade','groove','sky-cinema'],
    solo: ['page-bean','forge-gym'], couple: ['sky-cinema','scent'], friends: ['mega-stack','arcade'], family: ['cone','wheel'],
    low: ['second-life','wheel'], mid: ['thread','groove'], high: ['lustre','volt'],
  },
};

// ---------- 13. Level -1 ----------
export const WHEEL = [ // weight = relative probability
  { label: '+20 points', points: 20, weight: 3, color: '#ffb238' }, { label: '5% off', coupon: 'WHEEL5', weight: 3, color: '#2374ab' },
  { label: '+50 points', points: 50, weight: 2, color: '#d1493f' }, { label: 'Free delivery', coupon: 'FREESHIP', weight: 2, color: '#2aa876' },
  { label: '+10 points', points: 10, weight: 3, color: '#7b4bc4' }, { label: '15% off', coupon: 'WHEEL15', weight: 1, color: '#c9417f' },
];
export const DEPARTURES = [['Gdańsk Główny','3','+12 min'],['Kraków Główny','1','+18 min'],['Poznań Główny','4','+25 min'],['Łódź Fabryczna','2','+31 min']];

// ---------- 14. Level 0 ----------
export const DROP = { product: 'sc5', title: 'Night Tram, 100 pairs', weekday: 5, hour: 18 };  // every Friday at 18:00
export const ATHLETE = {
  questions: [
    { key: 'when', ask: 'When do you move?', options: [['run','Sunrise'],['team','After class'],['zen','Whenever it is quiet'],['power','Late at night']] },
    { key: 'with', ask: 'With whom?', options: [['team','My team'],['run','Headphones'],['zen','Nobody'],['power','A spotter']] },
    { key: 'why',  ask: 'Why do you do it?', options: [['zen','To slow down'],['power','To get stronger'],['run','To clear my head'],['team','To win']] },
    { key: 'where',ask: 'Where?', options: [['run','By the river'],['power','In the gym'],['team','On a court'],['zen','On the floor']] },
    { key: 'after',ask: 'And after?', options: [['power','Protein'],['zen','Tea'],['team','Pizza together'],['run','A long shower']] },
  ],
  results: { run: { name: 'The River Runner', products: ['mv3','v4','mv6'] }, team: { name: 'The Team Spark', products: ['mv1','mv2','mv7'] }, zen: { name: 'The Quiet Mover', products: ['mv4','v2','g1'] }, power: { name: 'The Night Lifter', products: ['mv5','v1','mv7'] } },
};
export const STEPS = { goal: 10000, seconds: 20 };   // simulated walk
export const CUTS = [['buzz','Buzz'],['fade','Low fade'],['crop','Textured crop'],['curls','Loose curls'],['part','Side part']];

// ---------- 15. Level 1 ----------
export const ROUTINE = {
  questions: [
    { key: 'skin', ask: 'How does your skin feel by noon?', options: [['dry','Tight'],['oily','Shiny'],['combo','Shiny in the middle'],['normal','Fine'],['sensitive','Easily red']] },
    { key: 'goal', ask: 'What do you want most?', options: [['glow','Glow'],['hydration','Hydration'],['calm','Less redness'],['spots','Fewer spots']] },
    { key: 'sun',  ask: 'How much sun do you get?', options: [['low','Mostly indoors'],['high','Outside a lot']] },
    { key: 'time', ask: 'How long is your routine?', options: [['short','Two minutes'],['full','I enjoy it']] },
  ], discountPct: 10,
};
export const MOODS = { Fresh: 'fresh', Romantic: 'romantic', 'Night Out': 'nightout', Calm: 'calm' };  // mood -> MUSIC key
export const ENGRAVING = { fee: 8, metals: [['Gold','#e7c27a'],['Silver','#cfd5df'],['Rose','#e3a995']] };
export const SECONDHAND = { categories: [['tee','T-shirt'],['jacket','Jacket'],['trousers','Trousers'],['bag','Bag'],['cap','Cap'],['boot','Shoes']], conditions: ['Like new','Very good','Good','Well loved'], litresSaved: 2700, pointsPerEuro: 2 };

// ---------- 16. Level 2 ----------
export const ROOM = { items: ['n1','n2','n3','n4','n5','n6'], discountPct: 5 };
export const BALCONY = { items: ['gr1','gr2','gr3','gr4','gr5'], discountPct: 5 };
export const TRACKS = [ // generated live, no recordings
  ['Glass Elevator','synthwave'],['Platform Nine','hiphop'],['Slow Tram','lofi'],['Brass on the Vistula','jazz'],['Neon Pierogi','kpop'],['Sunday Parking','indie'],['Coin Slot','eightbit'],['Late Checkout','house'],
].map(([title, genre], i) => ({ id: 'tr' + (i + 1), title, genre }));
export const FIRST_PAGES = {
  b1: 'Every morning, before the doors opened, Ida rode the escalator once in each direction. Up, to check that the day was still there. Down, to check that she was. In thirty years it had stopped only twice, and both times she had been the one to notice the silence.',
  b2: 'The umbrella had belonged to three people before it belonged to Marek, and it remembered all of them. It opened slowly for the first, loudly for the second. For Marek it opened only indoors, which he took, at the start, for a joke.',
  b3: 'There are four honest ways to leave a party, and I have used none of them. I have left through kitchens. I have left by taking the bins out. Once, in Wrocław, I left by being asked to fetch ice and buying a house.',
};
export const ARCADE = { seconds: 15, leaderboard: [{ name: 'Ana (demo)', score: 26 }, { name: 'Tomek (demo)', score: 21 }, { name: 'Giulia (demo)', score: 15 }] };

// ---------- 17. Food builders (mixer.js): groups of options, `max` picks per group ----------
const o = (id, name, price, color) => ({ id, name, price, color });
export const MIXERS = {
  napoli: { type: 'pizza', noun: 'pizza', base: 6, done: 'Into the oven', groups: [
    { key: 'sauce', name: 'Sauce', max: 1, options: [o('tomato','Tomato',0,'#d8392b'), o('white','White',0,'#f6ecd2'), o('pesto','Pesto',1,'#7fa650')] },
    { key: 'top', name: 'Toppings', max: 6, options: [o('mozz','Mozzarella',1,'#fff8e6'), o('basil','Basil',0.3,'#3f8f4f'), o('salami','Spicy salami',1.5,'#a82a22'), o('mush','Mushrooms',0.8,'#c9b394'), o('olive','Olives',0.7,'#3a3a3a'), o('pepper','Peppers',0.8,'#f2b632'), o('ham','Ham',1.4,'#f1a7a0'), o('rocket','Rocket',0.6,'#6fb544')] } ] },
  boba: { type: 'boba', noun: 'bubble tea', base: 3.5, done: 'Seal the cup', groups: [
    { key: 'tea', name: 'Tea', max: 1, options: [o('black','Black tea',0,'#a8642f'), o('matcha','Matcha',0.5,'#8fb95a'), o('taro','Taro',0.5,'#b79ad6'), o('mango','Mango',0.5,'#f7b13c'), o('berry','Berry',0.5,'#d2527f')] },
    { key: 'milk', name: 'Milk', max: 1, options: [o('none','No milk',0,'transparent'), o('whole','Whole',0.4,'#fff6e6'), o('oat','Oat',0.6,'#f0dfc0'), o('coco','Coconut',0.6,'#ffffff')] },
    { key: 'pearl', name: 'Pearls', max: 2, options: [o('brown','Brown sugar',0.7,'#2b1a10'), o('popping','Popping mango',0.8,'#ff9a2e'), o('lychee','Lychee jelly',0.8,'#f7dfe6')] } ] },
  cone: { type: 'cone', noun: 'cone', base: 1.5, done: 'Hand it over', groups: [
    { key: 'scoop', name: 'Scoops, stacked in order', max: 6, repeat: true, options: [o('vanilla','Vanilla',1.5,'#fbeec4'), o('straw','Strawberry',1.5,'#f191a9'), o('choco','Chocolate',1.5,'#6b3f25'), o('pist','Pistachio',1.8,'#a9c88a'), o('lemon','Lemon',1.5,'#f7e36b'), o('blue','Blueberry',1.8,'#7d7fc9')] },
    { key: 'extra', name: 'Extras', max: 2, options: [o('sprinkle','Sprinkles',0.4,'#ff5d8f'), o('sauce','Hot chocolate',0.6,'#3d2314')] } ] },
  spice: { type: 'wrap', noun: 'wrap', base: 6.5, done: 'Wrap it', groups: [
    { key: 'fill', name: 'Filling', max: 1, options: [o('chicken','Chicken',0,'#c98a4b'), o('falafel','Falafel',0,'#8a6b2e'), o('halloumi','Halloumi',1,'#f4e2a6')] },
    { key: 'sauce', name: 'Sauces', max: 4, options: [{ ...o('garlic','Garlic yoghurt',0.3,'#fff'), heat: 0 }, { ...o('harissa','Harissa',0.4,'#d0432a'), heat: 2 }, { ...o('green','Green chilli',0.4,'#6fb544'), heat: 3 }, { ...o('lava','House lava',0.6,'#8b0f0f'), heat: 5 }] },
    { key: 'salad', name: 'Salad', max: 3, options: [o('lettuce','Lettuce',0,'#7cc15a'), o('tomato','Tomato',0,'#d8392b'), o('onion','Red onion',0,'#8f4a8c')] } ] },
  grind: { type: 'coffee', noun: 'coffee', base: 3, done: 'Pour it', groups: [
    { key: 'bean', name: 'Bean', max: 1, options: [o('eth','Ethiopia, floral',0,'#8a5a34'), o('bra','Brazil, nutty',0,'#6b4023'), o('sum','Sumatra, dark',0.3,'#3f2413')] },
    { key: 'milk', name: 'Milk', max: 1, options: [o('none','Black',0,'transparent'), o('whole','Whole',0.5,'#fff3de'), o('oat','Oat',0.7,'#f0dfc0')] },
    { key: 'art', name: 'Latte art', max: 1, options: [o('heart','Heart',0,'#fff'), o('leaf','Leaf',0,'#fff'), o('star','Star',0,'#fff')] } ] },
};

// ---------- 18. Cinema and events ----------
export const FILMS = [
  { id: 'fm1', title: 'The Last Tram Home', kind: 'Drama, 104 min', colors: ['#1b1c4e','#ffb238'], times: ['16:30','19:15','21:45'], line: 'A driver, a suitcase, one night.' },
  { id: 'fm2', title: 'Orbit of Two', kind: 'Sci-fi, 128 min', colors: ['#0b3954','#ff6663'], times: ['17:00','20:00'], line: 'Space is big. Their cabin is not.' },
  { id: 'fm3', title: 'Pigeon Detective', kind: 'Family comedy, 92 min', colors: ['#588157','#f7d774'], times: ['14:00','16:00','18:00'], line: 'He works for crumbs.' },
];
export const CINEMA = { seatPrice: 9, rows: 6, cols: 10, maxSeats: 6, dinner: { price: 8, name: 'Dinner upgrade (burger, fries, shake)' } };
export const EVENTS_CAL = [ // inDays = days from today
  { id: 'ev1', title: 'DJ set under the glass', inDays: 1, time: '20:00', place: 'Main Stage', music: 'house' },
  { id: 'ev2', title: 'Second Life fashion show', inDays: 3, time: '18:30', place: 'Main Stage', music: 'indie' },
  { id: 'ev3', title: 'Live shopping: winter looks', inDays: 5, time: '19:00', place: 'Main Stage', music: 'kpop' },
];
export const BOOK_CLUB = { id: 'bookclub', title: 'Book club: The Escalator Keeper', inDays: 12, time: '18:00', place: 'Page & Bean' };

// ---------- 19. Vibe Engine. Patterns are 16 steps; chords are semitones from the root ----------
const M = (name, bpm, o) => ({ name, bpm, vol: 0.5, k: '', s: '', h: '', chords: [[0,3,7],[5,8,12],[3,7,10],[-2,2,5]], bass: 'triangle', lead: null, density: 0, root: 45, amb: null, ...o });
const MAJ = [[0,4,7],[9,12,16],[5,9,12],[7,11,14]], JZ = [[2,5,9,12],[7,11,14,17],[0,4,7,11],[9,12,16,19]], FOUR = 'x...x...x...x...', BACK = '....x.......x...', OFF = '..x...x...x...x.', EIGHT = 'x.x.x.x.x.x.x.x.';
export const MUSIC = {
  atrium:   M('Atrium ambience', 72, { amb: 'crowd', pad: true, chords: MAJ, vol: 0.4, bass: null, lead: 'sine', density: 0.12 }),
  station:  M('Station hall', 70, { amb: 'station', pad: true, bass: null, vol: 0.4 }),
  pharmacy: M('Almost silence', 60, { lead: 'sine', density: 0.06, chords: MAJ, bass: null, vol: 0.25 }),
  carnival: M('Funfair', 150, { chords: MAJ, k: 'x.....x.....x...', s: '..x.x...x.x...x.', lead: 'square', density: 0.5, vol: 0.4 }),
  hiphop:   M('Hip-hop', 86, { k: 'x......x..x.....', s: BACK, h: 'x.x.x.xxx.x.x.xx', bass: 'sine', lead: 'triangle', density: 0.18, root: 41 }),
  electro:  M('Electronic', 124, { k: FOUR, s: BACK, h: OFF, bass: 'sawtooth', lead: 'sawtooth', density: 0.22 }),
  workout:  M('Workout', 138, { k: FOUR, s: BACK, h: EIGHT, bass: 'sawtooth', drive: true, lead: 'square', density: 0.2, vol: 0.75, root: 40 }),
  soul:     M('Soul', 92, { k: 'x.....x.x.......', s: BACK, h: EIGHT, chords: JZ, pad: true, bass: 'triangle' }),
  house:    M('House', 120, { k: FOUR, s: BACK, h: OFF, bass: 'triangle', pad: true, lead: 'triangle', density: 0.16 }),
  indie:    M('Indie', 104, { k: 'x...x.x.x...x.x.', s: BACK, h: EIGHT, chords: MAJ, pluck: true }),
  chill:    M('Chill pop', 96, { k: 'x.......x.x.....', s: BACK, h: OFF, chords: MAJ, pad: true, lead: 'sine', density: 0.18 }),
  fresh:    M('Fresh', 108, { chords: MAJ, pluck: true, lead: 'sine', density: 0.25, amb: 'birds' }),
  romantic: M('Romantic', 70, { chords: JZ, pad: true, lead: 'sine', density: 0.2 }),
  nightout: M('Night out', 122, { k: FOUR, s: BACK, h: OFF, bass: 'sawtooth', pad: true }),
  calm:     M('Calm', 60, { chords: MAJ, pad: true, bass: null, lead: 'sine', density: 0.08, vol: 0.4 }),
  jazz:     M('Jazz', 112, { h: 'x...x.x.x...x.x.', k: 'x.......x.......', chords: JZ, walk: true, pluck: true, lead: 'triangle', density: 0.22 }),
  acoustic: M('Acoustic', 88, { chords: MAJ, pluck: true, vol: 0.45 }),
  nature:   M('Garden', 60, { amb: 'birds', bass: null, pad: true, chords: MAJ, vol: 0.4 }),
  synthwave:M('Synthwave', 104, { k: FOUR, s: BACK, h: EIGHT, bass: 'sawtooth', drive: true, pad: true, lead: 'square', density: 0.16 }),
  lofi:     M('Lo-fi', 76, { k: 'x......x..x.....', s: BACK, h: EIGHT, chords: JZ, pad: true }),
  lofirain: M('Lo-fi and rain', 74, { k: 'x......x..x.....', s: BACK, chords: JZ, pad: true, amb: 'rain', vol: 0.35 }),
  eightbit: M('8-bit', 140, { k: FOUR, s: BACK, chords: MAJ, bass: 'square', lead: 'square', density: 0.55, vol: 0.35 }),
  diner:    M("'50s diner", 150, { k: FOUR, s: BACK, h: 'x..xx..xx..xx..x', chords: [[0,4,7],[0,4,7],[5,9,12],[7,11,14]], walk: true, pluck: true }),
  mandolin: M('Mandolin', 116, { chords: MAJ, pluck: true, lead: 'triangle', density: 0.6, tremolo: true, bass: 'triangle' }),
  kpop:     M('K-pop beat', 126, { k: 'x...x...x...x.x.', s: BACK, h: EIGHT, chords: MAJ, pad: true, bass: 'sawtooth', lead: 'square', density: 0.3 }),
  summer:   M('Summer pop', 110, { k: FOUR, s: BACK, h: OFF, chords: MAJ, pluck: true, lead: 'sine', density: 0.25 }),
  mideast:  M('Spice road', 100, { k: 'x..x....x.......', s: '......x...x...x.', h: EIGHT, chords: [[0,1,7],[0,4,7],[1,5,8],[0,4,7]], lead: 'sawtooth', density: 0.35 }),
  epic:     M('Score', 80, { k: 'x...............', chords: [[0,3,7],[-4,0,3],[3,7,10],[-2,2,5]], pad: true, bass: 'sawtooth' }),
  xmas:     M('Winter market', 96, { chords: MAJ, h: 'x...x...x...x...', pluck: true, lead: 'sine', density: 0.32, bass: 'triangle', amb: 'crowd', vol: 0.45 }),
  rainroof: M('Rain on the glass', 68, { amb: 'rain', pad: true, chords: MAJ, bass: null, lead: 'sine', density: 0.1, vol: 0.5 }),
  party:    M('Stage party', 128, { k: FOUR, s: BACK, h: OFF, bass: 'sawtooth', pad: true, lead: 'sawtooth', density: 0.25, vol: 0.6 }),
};

// ---------- 20. Search and Info Point vocabulary ----------
export const SYNONYMS = {
  shoes: ['sneaker','runner','boot','trainers','hightop'], shoe: ['sneaker','runner','boot','trainers'], sneakers: ['sneaker','runner','hightop'], running: ['runner','run','pace'], pants: ['trousers','jeans','chinos'],
  eat: ['food','pizza','burger','wrap','street'], hungry: ['food','pizza','burger','wrap'], lunch: ['food','pizza','burger'], dinner: ['food','pizza','burger'], drink: ['coffee','tea','shake'], coffee: ['cup','coffee','filter'],
  gift: ['jewellery','plush','perfume','book'], present: ['jewellery','plush','perfume'], movie: ['cinema'], film: ['cinema'], gym: ['gym','training','weights'], haircut: ['barber','haircut'], hair: ['barber','haircut','hair'],
  makeup: ['make-up','lipstick','lips'], skin: ['skincare','serum','cream'], couch: ['sofa'], plant: ['plant','garden'], music: ['records','vinyl','headphones'], phone: ['smartphone'], clothes: ['fashion','vintage'], tshirt: ['tee'], games: ['arcade','gaming'],
};
export const FAQ = [
  { intent: 'hours',   words: ['open','close','hours','closing'],  answer: 'The shops are open 9:00 to 22:00, Warsaw time. Forge Gym never closes.', shop: null },
  { intent: 'parking', words: ['parking','park','car','garage'],   answer: 'Parking is on Level -1. You get 4 free hours with a cinema ticket.', shop: 'station' },
  { intent: 'train',   words: ['train','station','metro'],         answer: 'The station exit is on Level -1.', shop: 'station' },
  { intent: 'delivery',words: ['delivery','parcel','pickup','collect','locker','order'], answer: 'Choose home delivery, parcel locker or pick up, and follow your order at Parcel Point.', shop: 'parcel' },
  { intent: 'sell',    words: ['sell','swap','secondhand','used'], answer: 'You can list clothes for points at Second Life.', shop: 'second-life' },
  { intent: 'coupon',  words: ['coupon','discount','deal','win'],  answer: 'Try one free spin at the Lucky Wheel, or use WELCOME10 at checkout.', shop: 'wheel' },
  { intent: 'food',    words: ['eat','food','hungry','lunch','dinner'], answer: 'The food court is on the top floor. Popular today:', shop: 'mega-stack' },
];

// ---------- 21. 3D customizers ----------
export const CUSTOM_SHOE = {
  base: 109, id: 'sc_custom', name: 'My Sole Club',
  shapes: [['low','Low',0],['high','High-top',12]],
  parts: [ // key, label, colours [name, hex, extra price]
    { key: 'upper', name: 'Upper', colors: [['Sky','#5c9bd6',0],['Bone','#efe8da',0],['Ink','#23242b',0],['Amber','#d9962f',0],['Forest','#2f6b4f',0],['Rose','#d9788f',0]] },
    { key: 'toe', name: 'Panels', colors: [['White','#ffffff',0],['Black','#1b1c22',0],['Sand','#d8c3a0',0],['Violet','#7b4bc4',4],['Red','#c8372d',4]] },
    { key: 'sole', name: 'Sole', colors: [['White','#f7f7f4',0],['Gum','#b5763a',5],['Black','#202126',0],['Mint','#8fe0c6',5],['Coral','#ff7a5c',5]] },
    { key: 'laces', name: 'Laces', colors: [['White','#ffffff',0],['Black','#202126',0],['Neon','#d7ff3e',3],['Orange','#ff8d3a',3]] },
    { key: 'logo', name: 'Logo', colors: [['Red','#e4572e',0],['Navy','#1f2358',0],['Green','#2f9e6e',0],['Gold','#e7b84a',6]] },
  ],
  logos: [['stripe','Stripes'],['bolt','Bolt'],['dots','Dots']],
};
export const FITTING = { avatar: 'M', note: { '-2': 'Very tight', '-1': 'Snug', 0: 'True to size', 1: 'Relaxed', 2: 'Oversized' } };

// ---------- 22. Friends (simulated, always labelled as demo) ----------
export const FRIENDS = [
  { id: 'giulia', name: 'Giulia', color: '#c2401c', likes: ['thread','glow-lab','scent','lustre','boba'] },
  { id: 'tomek',  name: 'Tomek',  color: '#2374ab', likes: ['sole-club','forge-gym','mega-stack','arcade','volt'] },
  { id: 'ana',    name: 'Ana',    color: '#1f7a52', likes: ['page-bean','groove','green','second-life','sky-cinema'] },
];
export const FRIEND_RULES = { moveSec: 14, messageSec: 50, lines: ['{n} is at {s}', '{n} just left {s} smiling', '{n} says: meet me at {s}?'] };

// ---------- 23. Games ----------
export const CLAW = { cost: 20, seconds: 20, prizes: [ { kind: 'coupon', coupon: 'CLAW10', color: '#ff5d8f', label: '10% off' }, { kind: 'points', points: 30, color: '#ffd25f', label: '30 points' }, { kind: 'points', points: 15, color: '#4de1d2', label: '15 points' }, { kind: 'points', points: 15, color: '#7b4bc4', label: '15 points' }, { kind: 'points', points: 50, color: '#ff8d3a', label: '50 points' } ] };
export const MEMORY = { icons: ['sneaker','burger','vinyl','perfume','cup','plant'], leaderboard: [{ name: 'Giulia (demo)', score: 9 }, { name: 'Ana (demo)', score: 12 }, { name: 'Tomek (demo)', score: 15 }] };
export const CONE_TOWER = { leaderboard: [{ name: 'Ana (demo)', score: 9 }, { name: 'Giulia (demo)', score: 7 }, { name: 'Tomek (demo)', score: 4 }], colors: ['#fbeec4','#f191a9','#6b3f25','#a9c88a','#f7e36b','#7d7fc9'] };

// ---------- 24. Live shopping (simulated) ----------
export const LIVE = {
  id: 'live_winter', title: 'Winter looks, live', host: 'Maja (demo host)', pct: 10,
  script: [ // seconds, line, product
    [0, 'Hello everyone, welcome under the glass roof!', null], [4, 'First up, a blazer that forgives everything.', 't8'], [12, 'Now touch this knit. You cannot, but imagine.', 't6'], [20, 'These boots have seen rain and won.', 't17'], [28, 'A little colour for the dark months.', 't18'], [36, 'And socks. Never underestimate socks.', 'sc8'], [44, 'Thank you for watching. Prices stay until the curtain falls.', null],
  ],
  chat: [['Giulia','need that blazer'],['Tomek','do the boots run big?'],['Ana','the knit!!'],['Giulia','sold'],['Ana','who is the DJ tonight?'],['Tomek','ok those socks though']], length: 50,
};

// ---------- 25. Weather (WMO codes used by Open-Meteo) ----------
export const WEATHER_CODES = [
  [[0, 1], 'clear', 'clear sky'], [[2, 3], 'clouds', 'cloudy'], [[45, 48], 'fog', 'fog'],
  [[61, 51, 53, 55, 56, 57, 63, 65, 66, 67, 80, 81, 82], 'rain', 'rain'], [[73, 71, 75, 77, 85, 86], 'snow', 'snow'], [[95, 96, 99], 'storm', 'storm'],
];
export const WEATHER_PROMOS = {
  rain:   { title: 'It is raining on the glass', text: 'Stay in: a film, a book, or an umbrella for the way home.', items: ['wx1','wx4','b2'], shop: 'sky-cinema', cta: 'Choose a film' },
  storm:  { title: 'Listen to that roof', text: 'Nobody is going anywhere. Good day for games.', items: ['wx1','wx4','a1'], shop: 'arcade', cta: 'Play something' },
  snow:   { title: 'Snow on the roof', text: 'Hot chocolate first, then something warm to wear.', items: ['wx4','wx2','wx3'], shop: 'grind', cta: 'Warm up' },
  fog:    { title: 'You cannot see Warsaw today', text: 'You can still see us. Come for the coffee.', items: ['wx4','n2','wx2'], shop: 'page-bean', cta: 'Read by the window' },
  clouds: { title: 'Grey outside, not in here', text: 'A little colour for a flat sky.', items: ['t18','gw8','wx3'], shop: 'scent', cta: 'Change the mood' },
  clear:  { title: 'Clear sky over the roof', text: 'Good light for a photo under the glass.', items: ['t21','gw7','mv3'], shop: 'photo', cta: 'Take a photo' },
  cold:   { title: 'Below zero outside', text: 'Clear sky, cold hands. Layers and something hot.', items: ['wx2','wx3','wx4'], shop: 'grind', cta: 'Warm up' },
};

// ---------- 26. Night Mode (Warsaw time, 22:00 to 06:00) ----------
export const NIGHT = { from: 22, to: 6, pct: 12, items: ['vo1','pf7','pf9','t5','gv1','m1','n2','l3'] };

// ---------- 27. Seasons. from / to = month * 100 + day. `sale` lowers prices, `market` fills the atrium huts ----------
export const SEASONS = [
  { id: 'xmas', from: 1201, to: 1226, title: 'Winter market in the atrium', text: 'Wooden huts, warm lights, small presents.', music: 'xmas', theme: 'xmas', market: ['xm1','xm2','xm3','xm4','wx3','wx4'] },
  { id: 'sales', from: 102, to: 131, title: 'January sales', text: 'The winter rails are going.', theme: 'sale', sale: { pct: 25, label: 'January sale', shops: ['thread','sole-club','move-store'] } },
  { id: 'valentine', from: 207, to: 214, title: 'Two under one roof', text: 'Mega Stack bakes heart buns until the 14th.', theme: 'love', market: ['vd1','pf4','l3','pf5'] },
  { id: 'blackfriday', from: 1120, to: 1130, title: 'Black Friday week', text: 'Electronics, beauty and sneakers, marked down until Monday.', theme: 'dark', sale: { pct: 30, label: 'Black Friday', shops: ['volt','glow-lab','sole-club'] } },
];

// ---------- 28. Make-up mirror ----------
export const MAKEUP = {
  lips:  [['None', null], ['Rose', '#c95c82'], ['Red', '#b3122f'], ['Berry', '#7a1f4a'], ['Coral', '#ec6a50'], ['Nude', '#b5786a']],
  blush: [['None', null], ['Peach', '#f2916b'], ['Pink', '#ec6f95'], ['Plum', '#a94a78']],
  liner: [['None', 0], ['Classic', 1], ['Wing', 2]],
  product: 'gw8',
};

// ---------- 29. Traffic simulator (PM Mode). Probabilities are per visitor ----------
export const SIM = {
  visitors: 100, returning: 0.28,
  channels: [ // arrival id, share of traffic, conversion multiplier
    ['tiktok', 0.24, 0.75], ['instagram', 0.2, 0.9], ['google', 0.2, 1.35], ['chatgpt', 0.08, 1.2], ['friend', 0.1, 1.6], ['train', 0.08, 0.8], ['metro', 0.06, 0.8], ['car', 0.04, 1.1],
  ],
  activate: 0.66, viewItem: 0.84, addToCart: 0.54, beginCheckout: 0.68,
  purchase: { A: 0.42, B: 0.53 },                    // checkout completion by free delivery variant
  share: 0.24, friendJoins: 0.36, bookService: 0.1, coupon: 0.15, exitSurvey: 0.4,
  basket: [1, 1, 1, 2, 2, 3],                        // number of items, picked at random
  reasons: ['price', 'delivery_cost', 'browsing', 'come_back'],
};
