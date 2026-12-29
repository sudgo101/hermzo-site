// svc.js — hermzo.com/book: delivery, Shop for Me, moving and junk removal with a live price.
// Prices always come from the Hermzo server (POST /hermzo/quote with a "service").
(function () {
  var API = (window.HERMZO_API || 'https://api.hermzo.com') + '/hermzo';
  var $ = function (id) { return document.getElementById(id); };
  var money = function (c) { var neg = c < 0; c = Math.abs(c); var d = c % 100 === 0 ? 0 : 2; return (neg ? '−$' : '$') + (c / 100).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); };
  var el = function (t, cls, txt) { var e = document.createElement(t); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  $('yr').textContent = new Date().getFullYear();

  // The booking page groups services into the four things Hermzo does.
  var GROUPS = {
    delivery: ['furniture-delivery', 'single-item-movers', 'delivery-haul-away', 'store-pickup-delivery', 'marketplace-pickup', 'furniture-movers', 'gym-equipment-movers', 'building-materials-delivery', 'returns-pickup', 'gift-delivery', 'luggage-delivery', 'bike-delivery', 'seller-delivery', 'event-rental-delivery', 'retail-store-delivery', 'business-delivery', 'auto-parts-delivery', 'construction-supply-delivery', 'medical-courier', 'dry-cleaning-delivery'],
    shop: ['shop-for-me', 'grocery-delivery', 'costco-delivery', 'pharmacy-delivery', 'pet-supply-delivery', 'water-delivery', 'moving-supplies-delivery', 'storm-prep-delivery', 'senior-errands', 'airbnb-restocking'],
    move: ['small-moves', 'move-out-package', 'storage-unit-movers', 'senior-movers', 'college-movers', 'piano-movers', 'office-movers', 'home-staging-movers', 'moving-labor', 'same-day-movers', 'heavy-lifting', 'packing-help', 'patio-furniture-moving'],
    home: ['tv-mounting', 'furniture-assembly', 'picture-hanging', 'curtain-blind-installation', 'smart-home-installation', 'washer-dryer-hookup', 'gym-equipment-assembly', 'outdoor-assembly', 'home-organizing', 'ikea-assembly', 'crib-assembly', 'office-furniture-assembly', 'grill-assembly', 'shelf-mirror-mounting', 'window-ac-installation'],
    roadside: ['jump-start', 'gas-delivery', 'flat-tire-change', 'car-battery-replacement'], // Dec 26, 2026: Austin area only, ASAP
    junk: ['junk-removal', 'bulk-trash-pickup', 'couch-removal', 'mattress-disposal', 'appliance-removal', 'furniture-removal', 'electronics-disposal', 'trash-pickup', 'recurring-pickup', 'christmas-tree-removal', 'heavy-item-removal', 'fixture-removal', 'outdoor-removal', 'scrap-metal-pickup', 'pallet-pickup', 'garage-cleanout', 'estate-cleanout', 'yard-waste-removal', 'storm-debris-removal', 'carpet-removal', 'box-haul-away', 'construction-debris-removal', 'property-cleanouts', 'donation-pickup', 'hot-tub-removal', 'piano-removal', 'shed-removal', 'tire-disposal'],
  };
  // Sudgo-style service tiles: emoji + one short line under the name
  var SUB = {
    'furniture-delivery': ['🛋️', 'Couch, dresser, fridge'], 'single-item-movers': ['📦', 'One big thing, across town'], 'delivery-haul-away': ['🔄', 'New one in, old one out'],
    'store-pickup-delivery': ['🏬', 'Already paid? We grab it'], 'marketplace-pickup': ['🤝', 'From the seller to you'], 'furniture-movers': ['🪑', 'Room to room or house to house'],
    'gym-equipment-movers': ['🏋️', 'Treadmills, racks, weights'], 'building-materials-delivery': ['🪵', 'Lumber, drywall, tile'], 'returns-pickup': ['↩️', 'Back to the store'],
    'gift-delivery': ['🎁', 'Gifts, flowers, surprises'], 'luggage-delivery': ['🧳', 'Airport, hotel, home'], 'bike-delivery': ['🚲', 'Bikes and e-bikes'],
    'seller-delivery': ['🏷️', 'Deliver what you sold'], 'event-rental-delivery': ['🎪', 'Tables, chairs, decor'], 'retail-store-delivery': ['🏪', 'Deliveries for your shop'],
    'business-delivery': ['📨', 'Packages and paperwork'], 'auto-parts-delivery': ['🔩', 'Parts to the shop'], 'construction-supply-delivery': ['🚧', 'Supplies to the job site'], 'medical-courier': ['🩺', 'Labs, records, supplies'],
    'shop-for-me': ['🛒', 'We buy it and bring it'], 'grocery-delivery': ['🥦', 'Your list, any store'], 'costco-delivery': ['📦', 'Bulk runs'], 'pharmacy-delivery': ['💊', 'Over-the-counter'],
    'pet-supply-delivery': ['🐾', 'Food, litter, toys'], 'water-delivery': ['💧', 'Cases and jugs'], 'moving-supplies-delivery': ['📦', 'Boxes, tape, wrap'], 'storm-prep-delivery': ['🌀', 'Water, batteries, plywood'],
    'senior-errands': ['🧓', 'Shopping and pickups'], 'airbnb-restocking': ['🏡', 'Restock between guests'],
    'small-moves': ['🏠', 'Studio to 4 bedrooms'], 'move-out-package': ['🚪', 'Move + haul away leftovers'], 'storage-unit-movers': ['🔐', 'In or out of storage'], 'senior-movers': ['🧓', 'Downsizing, done gently'],
    'college-movers': ['🎓', 'Dorms and first apartments'], 'piano-movers': ['🎹', 'Uprights and baby grands'], 'office-movers': ['🏢', 'Desks, files, equipment'], 'home-staging-movers': ['🛏️', 'Stage or de-stage a home'],
    'moving-labor': ['💪', 'You have the truck, we lift'], 'same-day-movers': ['⚡', 'Moving today'], 'heavy-lifting': ['🏋️', 'Move it inside your home'], 'packing-help': ['📦', 'We pack, you relax'],
    'tv-mounting': ['📺', 'Any size, any wall'], 'furniture-assembly': ['🔧', 'Beds, desks, dressers'], 'picture-hanging': ['🖼️', 'Art, mirrors, shelves'], 'curtain-blind-installation': ['🪟', 'Rods, blinds, shades'],
    'smart-home-installation': ['🔔', 'Doorbells, locks, cameras'], 'washer-dryer-hookup': ['🧺', 'Electric hookups'], 'gym-equipment-assembly': ['🏋️', 'Home gym setup'], 'outdoor-assembly': ['🔥', 'Grills, patio, playsets'], 'home-organizing': ['🗂️', 'Garages and closets'],
    'junk-removal': ['🗑️', 'Anything, dump fees in'], 'bulk-trash-pickup': ['🛻', 'Bulky items and piles'], 'couch-removal': ['🛋️', 'Couches and sectionals'], 'mattress-disposal': ['🛏️', 'Mattresses and box springs'],
    'appliance-removal': ['🧊', 'Fridges, washers, stoves'], 'furniture-removal': ['🪑', 'Any furniture'], 'electronics-disposal': ['📺', 'TVs, computers, cables'], 'trash-pickup': ['🛍️', 'Bags of trash'],
    'recurring-pickup': ['🔁', 'Every week or month'], 'christmas-tree-removal': ['🎄', 'Real trees, gone'], 'heavy-item-removal': ['⚖️', 'Hot tubs, pianos, safes'], 'fixture-removal': ['🚽', 'Water heaters, toilets, tubs'],
    'outdoor-removal': ['🛝', 'Trampolines, playsets, sheds'], 'scrap-metal-pickup': ['🔩', 'Metal and old appliances'], 'pallet-pickup': ['🪵', 'Wood pallets'], 'garage-cleanout': ['🚗', 'Whole garage or part'],
    'estate-cleanout': ['🏚️', 'Whole house, done kindly'], 'yard-waste-removal': ['🌿', 'Branches, brush, debris'], 'storm-debris-removal': ['🌪️', 'After the storm'], 'carpet-removal': ['🧶', 'Old carpet and pad'],
    'box-haul-away': ['📦', 'Cardboard after a move'], 'construction-debris-removal': ['🧱', 'Drywall, wood, tile'], 'property-cleanouts': ['🏘️', 'Rentals and flips'], 'donation-pickup': ['💝', 'To a donation center'],
  };
  var ADD_EM = { haul_away: '♻️', assembly: '🔧', tv_mount: '📺', hang: '🖼️', curtains: '🪟', smart: '🔔', washer: '🧺', gym_setup: '🏋️', grill: '🔥', packing: '📦', unpack: '📤', organize: '🗂️', junk_haul: '🗑️', boxes: '📦', protection: '🛡️', priority: '⚡' };
  var SHORT = {
    'furniture-delivery': 'Furniture & appliances', 'store-pickup-delivery': 'Store pickup', 'marketplace-pickup': 'Marketplace pickup', 'furniture-movers': 'Move one item',
    'building-materials-delivery': 'Building materials', 'returns-pickup': 'Returns', 'business-delivery': 'Courier', 'auto-parts-delivery': 'Auto parts', 'construction-supply-delivery': 'Construction supply', 'medical-courier': 'Medical courier', 'shop-for-me': 'Any store', 'grocery-delivery': 'Groceries',
    'costco-delivery': "Costco & Sam's", 'small-moves': 'Apartment move', 'storage-unit-movers': 'Storage unit', 'office-movers': 'Office move', 'moving-labor': 'Movers only',
    'packing-help': 'Packing help', 'junk-removal': 'Junk removal', 'couch-removal': 'Couch', 'mattress-disposal': 'Mattress', 'appliance-removal': 'Appliance',
    'furniture-removal': 'Furniture', 'electronics-disposal': 'TVs & electronics', 'garage-cleanout': 'Garage cleanout', 'estate-cleanout': 'Estate cleanout',
    'yard-waste-removal': 'Yard waste', 'construction-debris-removal': 'Construction debris', 'property-cleanouts': 'Property cleanout', 'donation-pickup': 'Donation pickup',
    'furniture-assembly': 'Assembly only', 'delivery-haul-away': 'Deliver + take old one', 'gym-equipment-movers': 'Gym equipment', 'seller-delivery': "I'm the seller",
    'retail-store-delivery': 'For my store', 'event-rental-delivery': 'Event rentals', 'airbnb-restocking': 'Airbnb restock', 'college-movers': 'College / dorm',
    'home-staging-movers': 'Home staging', 'heavy-lifting': 'Move it inside my home', 'christmas-tree-removal': 'Christmas tree', 'heavy-item-removal': 'Hot tub, piano, safe',
    'outdoor-removal': 'Trampoline, playset, shed', 'box-haul-away': 'Cardboard boxes', 'carpet-removal': 'Carpet', 'storm-debris-removal': 'Storm debris',
    'gift-delivery': 'Gifts & flowers', 'trash-pickup': 'Trash bags', 'recurring-pickup': 'Recurring pickup', 'senior-movers': 'Senior / downsizing', 'senior-errands': 'Errands for seniors',
    'move-out-package': 'Move-out package', 'luggage-delivery': 'Luggage', 'bike-delivery': 'Bikes & e-bikes', 'pet-supply-delivery': 'Pet supplies',
    'water-delivery': 'Bottled water', 'storm-prep-delivery': 'Storm prep', 'moving-supplies-delivery': 'Moving boxes & supplies',
    'pharmacy-delivery': 'Pharmacy (OTC)', 'fixture-removal': 'Water heater, toilet, tub', 'piano-movers': 'Piano move', 'scrap-metal-pickup': 'Scrap metal', 'pallet-pickup': 'Pallets',
    'tv-mounting': 'TV mounting', 'picture-hanging': 'Pictures & mirrors', 'curtain-blind-installation': 'Curtains & blinds',
    'smart-home-installation': 'Doorbell & smart lock', 'washer-dryer-hookup': 'Washer & dryer hookup', 'gym-equipment-assembly': 'Gym equipment setup', 'outdoor-assembly': 'Grill, patio & playset', 'home-organizing': 'Garage & closet organizing', 'same-day-movers': 'Same-day movers', 'single-item-movers': 'Move one item', 'bulk-trash-pickup': 'Bulky items & bulk trash',
  };
  // Same lists as the server's hermzo/services.js; replaced by GET /services when it answers.
  var CAT = {
    sizes: {
      delivery: [{ v: 'small_item', t: 'Small item or a few boxes' }, { v: 'one_large', t: '1 large item (couch, dresser, TV)' }, { v: 'few_large', t: '2–3 large items' }, { v: 'room', t: 'A room of furniture' }],
      move: [{ v: 'few', t: 'A few items' }, { v: 'studio', t: 'Studio or dorm' }, { v: 'one_bed', t: '1 bedroom' }, { v: 'two_bed', t: '2 bedrooms' }, { v: 'storage_small', t: 'Storage unit 5x10' }, { v: 'storage_med', t: 'Storage unit 10x10' }, { v: 'storage_large', t: 'Storage unit 10x20' }, { v: 'office', t: 'Small office (up to 5 desks)' }],
      labor: [{ v: 'few', t: 'A few heavy items' }, { v: 'studio', t: 'Studio or dorm' }, { v: 'one_bed', t: '1 bedroom' }, { v: 'two_bed', t: '2 bedrooms' }, { v: 'three_bed', t: '3 bedrooms' }, { v: 'four_bed', t: '4+ bedrooms' }, { v: 'storage', t: 'Storage unit or PODS' }],
      junk: [{ v: 'one_small', t: '1–4 small items (chair, small table)' }, { v: 'min', t: '1–2 items (minimum)' }, { v: 'quarter', t: '1/4 truck' }, { v: 'half', t: '1/2 truck' }, { v: 'three_q', t: '3/4 truck' }, { v: 'full', t: 'Full truck' }, { v: 'two_full', t: 'More than a truck (2 loads)' }],
    },
    addons: { haul_away: { label: 'Haul away the old one', cents: 5900, max: 3, desc: 'We take your old item away' }, assembly: { label: 'Basic assembly', cents: 4900, max: 5, desc: 'Beds, tables, desks' },
      boxes: { label: 'Take the empty boxes', cents: 2900, max: 1, desc: 'Boxes and packing paper hauled away after' },
      priority: { label: 'Priority dispatch', cents: 2500, max: 1, desc: 'Your job goes out first, with extra pay for the crew' } },
    services: {},
  };
  [['furniture-delivery', 'delivery', 'one_large', ['haul_away', 'assembly']], ['store-pickup-delivery', 'delivery', 'one_large', ['haul_away', 'assembly']], ['marketplace-pickup', 'delivery', 'one_large', ['assembly']],
   ['furniture-movers', 'delivery', 'one_large', ['assembly']], ['building-materials-delivery', 'delivery', 'one_large'], ['returns-pickup', 'delivery', 'small_item'], ['business-delivery', 'delivery', 'small_item'],
   ['shop-for-me', 'shop'], ['grocery-delivery', 'shop'], ['costco-delivery', 'shop'],
   ['small-moves', 'move', 'studio'], ['storage-unit-movers', 'move', 'storage_small'], ['office-movers', 'move', 'office'], ['moving-labor', 'labor', 'one_bed'], ['packing-help', 'labor', 'one_bed'],
   ['junk-removal', 'junk', 'min'], ['couch-removal', 'junk', 'min'], ['mattress-disposal', 'junk', 'min'], ['appliance-removal', 'junk', 'min'], ['furniture-removal', 'junk', 'min'], ['electronics-disposal', 'junk', 'min'],
   ['garage-cleanout', 'junk', 'quarter'], ['estate-cleanout', 'junk', 'half'], ['yard-waste-removal', 'junk', 'min'], ['construction-debris-removal', 'junk', 'quarter'], ['property-cleanouts', 'junk', 'quarter'], ['donation-pickup', 'junk', 'min'],
   ['delivery-haul-away', 'delivery', 'one_large', ['haul_away', 'assembly']], ['gym-equipment-movers', 'delivery', 'one_large', ['assembly']], ['seller-delivery', 'delivery', 'one_large'],
   ['retail-store-delivery', 'delivery', 'one_large', ['haul_away', 'assembly']], ['event-rental-delivery', 'delivery', 'room'], ['airbnb-restocking', 'shop'],
   ['gift-delivery', 'delivery', 'small_item'], ['luggage-delivery', 'delivery', 'small_item'], ['bike-delivery', 'delivery', 'one_large'], ['move-out-package', 'move', 'one_bed'],
   ['pet-supply-delivery', 'shop'], ['water-delivery', 'shop'], ['storm-prep-delivery', 'shop'], ['moving-supplies-delivery', 'shop'], ['senior-movers', 'move', 'one_bed'], ['senior-errands', 'shop'], ['pharmacy-delivery', 'shop'],
   ['college-movers', 'move', 'studio'], ['home-staging-movers', 'move', 'one_bed'], ['same-day-movers', 'labor', 'one_bed'], ['single-item-movers', 'delivery', 'one_large', ['assembly']], ['bulk-trash-pickup', 'junk', 'min'], ['heavy-lifting', 'labor', 'few'], ['carpet-removal', 'junk', 'quarter'], ['storm-debris-removal', 'junk', 'half'],
  ].forEach(function (r) { CAT.services[r[0]] = { family: r[1], size: r[2] || null, addons: (r[3] || []).concat(r[1] === 'shop' ? [] : (r[1] === 'move' ? ['boxes'] : []).concat(['priority'])) }; });
  // flat-priced services (their size lists arrive from the server)
  [['furniture-assembly', 'task', 'a_med', [{ v: 'a_small', t: '1 small item' }, { v: 'a_med', t: '1 medium item' }, { v: 'a_large', t: '1 large item' }, { v: 'a_few', t: '2–3 items' }, { v: 'a_many', t: '4–6 items' }]],
   ['christmas-tree-removal', 'junk', 't_one', [{ v: 't_one', t: 'Real Christmas tree' }, { v: 't_plus', t: 'Tree + boxes and packaging' }]],
   ['heavy-item-removal', 'junk', 'h_gym', [{ v: 'h_gym', t: 'Treadmill or gym machine' }, { v: 'h_safe', t: 'Safe (up to 500 lb)' }, { v: 'h_piano', t: 'Upright piano' }, { v: 'h_tub', t: 'Hot tub (we cut it up)' }]],
   ['outdoor-removal', 'junk', 'o_tramp', [{ v: 'o_tramp', t: 'Trampoline' }, { v: 'o_play', t: 'Swing set or playset' }, { v: 'o_pool', t: 'Above-ground pool' }, { v: 'o_shed', t: 'Small shed (up to 8x10)' }]],
   ['box-haul-away', 'junk', 'b_20', [{ v: 'b_20', t: 'Up to 20 boxes' }, { v: 'b_50', t: 'Up to 50 boxes' }, { v: 'b_load', t: 'A truckload' }]],
   ['recurring-pickup', 'junk', 'r_5', [{ v: 'r_5', t: 'Up to 5 bags or boxes' }, { v: 'r_15', t: 'Up to 15 bags or boxes' }, { v: 'r_bulk', t: 'Bags + 1–2 bulky items' }]],
   ['trash-pickup', 'junk', 'g_5', [{ v: 'g_5', t: 'Up to 5 trash bags' }, { v: 'g_15', t: 'Up to 15 trash bags' }, { v: 'g_30', t: 'Up to 30 bags' }]],
   ['fixture-removal', 'junk', 'f_heater', [{ v: 'f_toilet', t: 'Toilet or sink' }, { v: 'f_heater', t: 'Water heater' }, { v: 'f_tub', t: 'Bathtub (already removed)' }, { v: 'f_bath', t: 'Bathroom remodel debris' }]],
   ['scrap-metal-pickup', 'junk', 's_small', [{ v: 's_small', t: 'Small pile' }, { v: 's_half', t: 'Half a truck' }, { v: 's_full', t: 'Full truck' }]],
   ['pallet-pickup', 'junk', 'p_10', [{ v: 'p_10', t: 'Up to 10 pallets' }, { v: 'p_25', t: 'Up to 25 pallets' }]],
   ['tv-mounting', 'task', 'tv_one', [{ v: 'tv_one', t: '1 TV up to 65"' }, { v: 'tv_big', t: '1 TV over 65"' }, { v: 'tv_two', t: '2 TVs' }, { v: 'tv_three', t: '3 TVs' }]],
   ['picture-hanging', 'task', 'h_5', [{ v: 'h_5', t: 'Up to 5 pieces' }, { v: 'h_10', t: 'Up to 10 pieces' }, { v: 'h_heavy', t: '1 heavy mirror (50+ lb)' }]],
   ['curtain-blind-installation', 'task', 'w_3', [{ v: 'w_3', t: '1–3 windows' }, { v: 'w_8', t: '4–8 windows' }, { v: 'w_15', t: '9–15 windows' }]],
   ['smart-home-installation', 'task', 'sm_1', [{ v: 'sm_1', t: '1 device' }, { v: 'sm_3', t: '2–3 devices' }, { v: 'sm_6', t: '4–6 devices' }]],
   ['washer-dryer-hookup', 'task', 'hk_pair', [{ v: 'hk_pair', t: 'Washer + electric dryer' }, { v: 'hk_one', t: 'Just one' }]],
   ['gym-equipment-assembly', 'task', 'gy_med', [{ v: 'gy_small', t: 'Bench, rack or rower' }, { v: 'gy_med', t: 'Treadmill, bike or elliptical' }, { v: 'gy_large', t: 'Home gym / cable machine' }]],
   ['outdoor-assembly', 'task', 'ob_grill', [{ v: 'ob_grill', t: 'Grill' }, { v: 'ob_patio', t: 'Patio set' }, { v: 'ob_tramp', t: 'Trampoline' }, { v: 'ob_play', t: 'Playset or swing set' }]],
   ['jump-start', 'task', 'rs_jump', [{ v: 'rs_jump', t: 'Jump start' }]], ['flat-tire-change', 'task', 'rs_tire', [{ v: 'rs_tire', t: 'Put your spare on' }]], ['car-battery-replacement', 'task', 'rs_battery', [{ v: 'rs_battery', t: 'Battery pickup + install' }]],
   ['window-ac-installation', 'task', 'ac_1', [{ v: 'ac_1', t: '1 window unit' }, { v: 'ac_3', t: '2–3 window units' }, { v: 'ac_heavy', t: '1 large unit (80+ lb)' }]],
   ['shelf-mirror-mounting', 'task', 'h_5', [{ v: 'h_5', t: 'Up to 5 pieces' }, { v: 'h_10', t: 'Up to 10 pieces' }, { v: 'h_heavy', t: '1 heavy mirror (50+ lb)' }]],
   ['grill-assembly', 'task', 'ob_grill', [{ v: 'ob_grill', t: 'Grill' }, { v: 'ob_patio', t: 'Patio set' }]], ['gas-delivery', 'task', 'rs_gas', [{ v: 'rs_gas', t: 'Up to 2 gallons of regular' }]],
   ['home-organizing', 'task', 'or_closet', [{ v: 'or_closet', t: 'Closet or pantry' }, { v: 'or_room', t: 'A room or kitchen' }, { v: 'or_garage', t: 'Garage' }]],
   ['piano-movers', 'move', 'pm_ground', [{ v: 'pm_ground', t: 'Upright piano, ground floor' }, { v: 'pm_stairs', t: 'Upright piano with stairs' }]],
  ].forEach(function (r) { CAT.services[r[0]] = { family: r[1], size: r[2], sizes: r[3], addons: ['priority'] }; });

  fetch(API + '/services').then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
    if (!j || !j.services) return;
    CAT.tx = j.tx_paused || [];
    CAT.shop = !!j.shop; document.querySelector('[data-fam="shop"]').hidden = !j.shop; // Shop for Me is paused until HERMZO_SHOP=1
    if (!j.shop && st.svc && GROUPS.shop.indexOf(st.svc) >= 0) { pickGroup('delivery'); pickService('store-pickup-delivery'); }
    CAT.sizes = j.sizes; CAT.addons = j.addons; INV = j.inventory || null; AI = !!j.ai_photos; AISIZE = !!j.ai_size; if (j.max_stops) MAX_STOPS = j.max_stops; if (j.stop_cents) STOP_CENTS = j.stop_cents;
    j.services.forEach(function (s) { CAT.services[s.slug] = { family: s.family, size: s.size, addons: s.addons, sizes: s.sizes, defaults: s.defaults || {}, asap_fee: s.asap_fee }; });
    // a deep link to a service only the server knows about: open it now that the list is here
    try { var dl = new URLSearchParams(location.search).get('service'); if (dl && !st.svc && CAT.services[dl]) { var dg = Object.keys(GROUPS).filter(function (x) { return GROUPS[x].indexOf(dl) >= 0; })[0]; if (dg) { pickGroup(dg); pickService(dl); } } } catch (e) {}
    if (st.svc) pickService(st.svc, true);
  }).catch(function () {});

  // ---- real vehicle picture for junk removal and moves ----------------------------------
  // Each size shows the vehicle Hermzo sends (pickup, cargo van or 16 ft box truck) and how full it gets.
  var FILL = {"min": [0.3, "1\u20132 items", "pickup"], "quarter": [0.9, "About 1/4 of a box truck", "pickup"], "half": [0.5, "About half the truck", "box_truck"], "three_q": [0.75, "About 3/4 of the truck", "box_truck"], "full": [1, "A full truck", "box_truck"], "two_full": [1, "Two full truckloads", "box_truck", 2], "three_full": [1, "Whole-house cleanout", "box_truck", 3], "four_full": [1, "Estate cleanout", "box_truck", 4], "few": [0.6, "A few items", "cargo_van"], "studio": [0.45, "Studio or dorm", "box_truck"], "one_bed": [0.65, "1 bedroom", "box_truck"], "two_bed": [0.95, "2 bedrooms", "box_truck"], "three_bed": [1, "3 bedrooms", "box_truck", 2], "four_bed": [1, "4+ bedrooms / whole house", "box_truck", 3], "storage_small": [0.35, "Storage unit 5\u00d710", "box_truck"], "storage_med": [0.55, "Storage unit 10\u00d710", "box_truck"], "storage_large": [0.85, "Storage unit 10\u00d720", "box_truck"], "office": [0.7, "Small office", "box_truck"], "g_5": [0.25, "Up to 5 trash bags", "pickup"], "g_15": [0.6, "Up to 15 trash bags", "pickup"], "g_30": [1, "Up to 30 bags", "pickup"], "s_small": [0.8, "Small pile of metal", "pickup"], "s_half": [0.5, "Half a truck of metal", "box_truck"], "s_full": [1, "Full truck of metal", "box_truck"], "b_20": [0.45, "Up to 20 boxes", "pickup"], "b_50": [1, "Up to 50 boxes", "pickup"], "b_load": [1, "A truckload of boxes", "box_truck"], "p_10": [0.8, "Up to 10 pallets", "pickup"], "p_25": [0.6, "Up to 25 pallets", "box_truck"], "f_bath": [0.3, "Bathroom remodel debris", "box_truck"]};
  var VEHICLE_NAME = {"box_truck": "16 ft box truck", "cargo_van": "High-roof cargo van", "pickup": "Full-size pickup truck"};
  // Photo-real 3D renders (looking down into the truck) for each vehicle, load type and fill level.
  var SHOTS = { box_move: [0, 35, 45, 55, 65, 70, 85, 95, 100], box_junk: [0, 30, 50, 60, 75, 100], van_move: [0, 60], pickup_junk: [0, 25, 30, 45, 60, 80, 90, 100] };
  var VKEY = { box_truck: 'box', cargo_van: 'van', pickup: 'pickup' };
  function shotUrl(vehicle, family, frac) {
    var v = VKEY[vehicle], key = v + '_' + family;
    if (!SHOTS[key]) key = v + '_' + (family === 'move' ? 'junk' : 'move');
    var want = Math.round(frac * 100), best = SHOTS[key][1];
    SHOTS[key].forEach(function (l) { if (l && Math.abs(l - want) < Math.abs(best - want)) best = l; });
    return '/img/trucks/' + key + '_' + ('00' + best).slice(-3) + '.webp';
  }
  function drawTruck() {
    var box = $('truckBox'); if (!box) return;
    if (st.svc && aiSized() && !st.sized) { box.hidden = true; return; } // AI sizing: no truck picture until we know the size
    var f = st.svc ? CAT.services[st.svc].family : '';
    var e = st.quote && st.quote.quote.estimate, veh = e && st.quote.quote.vehicle_type;
    var fill = hasItems() && e ? [e.fill, f === 'move' ? e.count + ' items' : 'About ' + Math.round(e.fill * 100) + '% of a box truck', veh === 'pickup_trailer' ? 'pickup' : veh, e.trips] : FILL[st.size];
    if (hasItems() && !e) return;
    if (!fill || !(f === 'junk' || f === 'move')) { box.hidden = true; return; }
    if (!box.firstChild) box.innerHTML = '<div class="tk-type"></div><div class="tk-photo"><img alt="" class="tk-a"><img alt="" class="tk-b"><span class="tk-trips" hidden></span></div><p id="truckLabel"></p><small id="truckSub"></small>';
    box.hidden = false;
    var trips = fill[3] || 1, pct = Math.round(fill[0] * 100), name = VEHICLE_NAME[fill[2]];
    var url = shotUrl(fill[2], f, fill[0]);
    var imgs = box.querySelectorAll('.tk-photo img'), front = box.querySelector('.tk-photo img.on'), back = imgs[0] === front ? imgs[1] : imgs[0];
    if (!front || front.getAttribute('src') !== url) {
      back.onload = function () { back.classList.add('on'); if (front) front.classList.remove('on'); };
      back.src = url;
    }
    var tb = box.querySelector('.tk-trips'); tb.hidden = trips < 2; tb.textContent = '×' + trips + ' trips';
    box.querySelector('.tk-type').textContent = 'Your truck: ' + name;
    $('truckLabel').textContent = fill[1];
    $('truckSub').textContent = hasItems() && f === 'junk' ? (trips > 1 ? trips + ' loads' : 'You pay for the space it takes') : trips > 1 ? trips + ' loads in a 16 ft box truck' : 'Fills about ' + pct + '% of the ' + name.toLowerCase().replace('16 ft ', '');
    imgs[0].alt = imgs[1].alt = name + ' loaded: ' + fill[1];
  }

  // ---- Shop for Me store picker: stores with live local stock online, by area ----
  var STORES = [{"name": "H-E-B", "cat": "Groceries", "url": "https://www.heb.com", "metros": ["austin", "san-antonio", "beaumont", "bryan-college-station", "corpus-christi", "dfw", "houston", "killeen-temple", "lubbock", "rio-grande-valley", "tyler", "waco"], "how": "site", "note": "", "alcohol": false}, {"name": "Central Market", "cat": "Groceries", "url": "https://www.centralmarket.com", "metros": ["austin", "san-antonio", "dfw", "houston", "killeen-temple"], "how": "site", "note": "", "alcohol": false}, {"name": "Kroger", "cat": "Groceries", "url": "https://www.kroger.com", "metros": ["beaumont", "bryan-college-station", "columbus", "detroit", "dfw", "houston", "indianapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "raleigh", "st-louis", "tyler"], "how": "site", "note": "No Kroger stores in Austin", "alcohol": false}, {"name": "Walmart", "cat": "Everything", "url": "https://www.walmart.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "site", "note": "", "alcohol": false}, {"name": "Target", "cat": "Everything", "url": "https://www.target.com", "metros": ["austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "site", "note": "", "alcohol": false}, {"name": "Whole Foods Market", "cat": "Groceries", "url": "https://www.wholefoodsmarket.com", "metros": ["austin", "san-antonio", "charlotte", "columbus", "detroit", "dfw", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "orlando", "raleigh", "st-louis", "tampa"], "how": "site", "note": "Orders through Amazon", "alcohol": false}, {"name": "Tom Thumb", "cat": "Groceries", "url": "https://www.tomthumb.com", "metros": ["dfw"], "how": "site", "note": "", "alcohol": false}, {"name": "Randalls", "cat": "Groceries", "url": "https://www.randalls.com", "metros": ["austin", "san-antonio", "bryan-college-station", "houston", "killeen-temple"], "how": "site", "note": "", "alcohol": false}, {"name": "Sprouts Farmers Market", "cat": "Groceries", "url": "https://shop.sprouts.com", "metros": ["austin", "san-antonio", "bryan-college-station", "charlotte", "dfw", "el-paso", "houston", "jacksonville", "kansas-city", "killeen-temple", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "oklahoma-city", "orlando", "raleigh", "tampa"], "how": "site", "note": "", "alcohol": false}, {"name": "Aldi", "cat": "Groceries", "url": "https://www.aldi.us", "metros": ["austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "detroit", "dfw", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "st-louis", "tampa", "tyler", "waco"], "how": "instacart", "note": "", "alcohol": false}, {"name": "Fiesta Mart", "cat": "Groceries", "url": "https://www.fiestamart.com", "metros": ["austin", "san-antonio", "bryan-college-station", "dfw", "houston", "killeen-temple"], "how": "instacart", "note": "", "alcohol": false}, {"name": "99 Ranch Market", "cat": "Groceries", "url": "https://www.99ranch.com", "metros": ["austin", "san-antonio", "dfw", "houston"], "how": "instacart", "note": "Asian groceries", "alcohol": false}, {"name": "Sam's Club", "cat": "Warehouse club", "url": "https://www.samsclub.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "site", "note": "Membership needed", "alcohol": false}, {"name": "Costco", "cat": "Warehouse club", "url": "https://www.costco.com", "metros": ["austin", "san-antonio", "columbus", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "st-louis", "tampa"], "how": "app", "note": "Stock search is in the Costco app; membership needed", "alcohol": false}, {"name": "The Home Depot", "cat": "Home & hardware", "url": "https://www.homedepot.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "site", "note": "Shows quantity and aisle", "alcohol": false}, {"name": "Lowe's", "cat": "Home & hardware", "url": "https://www.lowes.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "site", "note": "Shows quantity and aisle", "alcohol": false}, {"name": "Ace Hardware", "cat": "Home & hardware", "url": "https://www.acehardware.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "st-louis", "tampa", "tyler", "waco"], "how": "site", "note": "", "alcohol": false}, {"name": "Harbor Freight", "cat": "Home & hardware", "url": "https://www.harborfreight.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "site", "note": "", "alcohol": false}, {"name": "Tractor Supply", "cat": "Home & hardware", "url": "https://www.tractorsupply.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "site", "note": "", "alcohol": false}, {"name": "Floor & Decor", "cat": "Home & hardware", "url": "https://www.flooranddecor.com", "metros": ["austin", "san-antonio", "bryan-college-station", "charlotte", "columbus", "detroit", "dfw", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "orlando", "st-louis", "tampa"], "how": "site", "note": "", "alcohol": false}, {"name": "Sherwin-Williams", "cat": "Home & hardware", "url": "https://www.sherwin-williams.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "site", "note": "", "alcohol": false}, {"name": "IKEA", "cat": "Furniture & home", "url": "https://www.ikea.com/us/en/", "metros": ["austin", "san-antonio", "columbus", "detroit", "dfw", "houston", "indianapolis", "jacksonville", "killeen-temple"], "how": "site", "note": "Houston, Frisco, Grand Prairie, Round Rock + small stores", "alcohol": false}, {"name": "At Home", "cat": "Furniture & home", "url": "https://www.athome.com", "metros": ["austin", "san-antonio", "bryan-college-station", "charlotte", "columbus", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "st-louis", "tampa"], "how": "site", "note": "", "alcohol": false}, {"name": "Rooms To Go", "cat": "Furniture & home", "url": "https://www.roomstogo.com", "metros": ["austin", "san-antonio", "bryan-college-station", "charlotte", "corpus-christi", "dfw", "houston", "jacksonville", "killeen-temple", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "orlando", "raleigh", "rio-grande-valley", "tampa", "waco"], "how": "site", "note": "", "alcohol": false}, {"name": "Ashley", "cat": "Furniture & home", "url": "https://www.ashleyfurniture.com", "metros": ["austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "site", "note": "", "alcohol": false}, {"name": "Mattress Firm", "cat": "Furniture & home", "url": "https://www.mattressfirm.com", "metros": ["austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "site", "note": "", "alcohol": false}, {"name": "The Container Store", "cat": "Furniture & home", "url": "https://www.containerstore.com", "metros": ["austin", "san-antonio", "detroit", "dfw", "houston"], "how": "site", "note": "", "alcohol": false}, {"name": "Best Buy", "cat": "Electronics", "url": "https://www.bestbuy.com", "metros": ["austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "site", "note": "", "alcohol": false}, {"name": "Micro Center", "cat": "Electronics", "url": "https://www.microcenter.com", "metros": ["austin", "san-antonio", "columbus", "dfw", "houston"], "how": "site", "note": "Houston, Dallas and Austin stores", "alcohol": false}, {"name": "Apple Store", "cat": "Electronics", "url": "https://www.apple.com/shop", "metros": ["austin", "san-antonio", "dfw", "houston"], "how": "site", "note": "", "alcohol": false}, {"name": "GameStop", "cat": "Electronics", "url": "https://www.gamestop.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "site", "note": "", "alcohol": false}, {"name": "CVS", "cat": "Pharmacy & health", "url": "https://www.cvs.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "site", "note": "Over-the-counter items only", "alcohol": false}, {"name": "Walgreens", "cat": "Pharmacy & health", "url": "https://www.walgreens.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "site", "note": "Over-the-counter items only", "alcohol": false}, {"name": "PetSmart", "cat": "Pets", "url": "https://www.petsmart.com", "metros": ["austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "site", "note": "", "alcohol": false}, {"name": "Petco", "cat": "Pets", "url": "https://www.petco.com", "metros": ["austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "site", "note": "", "alcohol": false}, {"name": "Academy Sports + Outdoors", "cat": "Sports & outdoors", "url": "https://www.academy.com", "metros": ["austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "site", "note": "", "alcohol": false}, {"name": "Dick's Sporting Goods", "cat": "Sports & outdoors", "url": "https://www.dickssportinggoods.com", "metros": ["austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "site", "note": "", "alcohol": false}, {"name": "Bass Pro Shops", "cat": "Sports & outdoors", "url": "https://www.basspro.com", "metros": ["austin", "san-antonio", "detroit", "dfw", "houston", "kansas-city", "orlando", "st-louis"], "how": "site", "note": "", "alcohol": false}, {"name": "Ulta Beauty", "cat": "Beauty", "url": "https://www.ulta.com", "metros": ["austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "site", "note": "", "alcohol": false}, {"name": "Sephora", "cat": "Beauty", "url": "https://www.sephora.com", "metros": ["austin", "san-antonio", "bryan-college-station", "charlotte", "columbus", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "waco"], "how": "site", "note": "", "alcohol": false}, {"name": "Kohl's", "cat": "Clothes & department", "url": "https://www.kohls.com", "metros": ["austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "site", "note": "", "alcohol": false}, {"name": "Macy's", "cat": "Clothes & department", "url": "https://www.macys.com", "metros": ["austin", "san-antonio", "beaumont", "charlotte", "columbus", "detroit", "dfw", "houston", "indianapolis", "kansas-city", "killeen-temple", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "orlando", "raleigh", "st-louis", "tampa"], "how": "site", "note": "", "alcohol": false}, {"name": "JCPenney", "cat": "Clothes & department", "url": "https://www.jcpenney.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "site", "note": "", "alcohol": false}, {"name": "Dillard's", "cat": "Clothes & department", "url": "https://www.dillards.com", "metros": ["austin", "san-antonio", "beaumont", "charlotte", "dfw", "el-paso", "houston", "jacksonville", "kansas-city", "killeen-temple", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "site", "note": "", "alcohol": false}, {"name": "Nordstrom", "cat": "Clothes & department", "url": "https://www.nordstrom.com", "metros": ["austin", "san-antonio", "bryan-college-station", "charlotte", "columbus", "detroit", "dfw", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "orlando", "raleigh", "st-louis", "tampa"], "how": "site", "note": "", "alcohol": false}, {"name": "Office Depot OfficeMax", "cat": "Office & school", "url": "https://www.officedepot.com", "metros": ["austin", "san-antonio", "dfw", "houston"], "how": "site", "note": "", "alcohol": false}, {"name": "Staples", "cat": "Office & school", "url": "https://www.staples.com", "metros": ["austin", "san-antonio", "charlotte", "columbus", "detroit", "dfw", "houston", "indianapolis", "jacksonville", "kansas-city", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "oklahoma-city", "orlando", "raleigh", "tampa"], "how": "site", "note": "", "alcohol": false}, {"name": "Barnes & Noble", "cat": "Office & school", "url": "https://www.barnesandnoble.com", "metros": ["austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "waco"], "how": "site", "note": "", "alcohol": false}, {"name": "Michaels", "cat": "Crafts & party", "url": "https://www.michaels.com", "metros": ["austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "site", "note": "", "alcohol": false}, {"name": "AutoZone", "cat": "Auto parts", "url": "https://www.autozone.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "site", "note": "", "alcohol": false}, {"name": "O'Reilly Auto Parts", "cat": "Auto parts", "url": "https://www.oreillyauto.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "site", "note": "", "alcohol": false}, {"name": "Advance Auto Parts", "cat": "Auto parts", "url": "https://shop.advanceautoparts.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "site", "note": "", "alcohol": false}, {"name": "Spec's", "cat": "Wine & spirits", "url": "https://specsonline.com", "metros": ["austin", "san-antonio", "beaumont", "bryan-college-station", "corpus-christi", "dfw", "el-paso", "houston", "killeen-temple", "lubbock", "rio-grande-valley", "tyler", "waco"], "how": "site", "note": "21+ — needs an alcohol delivery permit first", "alcohol": true}, {"name": "Total Wine & More", "cat": "Wine & spirits", "url": "https://www.totalwine.com", "metros": ["austin", "san-antonio", "bryan-college-station", "charlotte", "detroit", "dfw", "houston", "indianapolis", "kansas-city", "killeen-temple", "minneapolis", "new-orleans", "orlando", "raleigh", "st-louis", "tampa"], "how": "site", "note": "21+ — needs an alcohol delivery permit first", "alcohol": true}, {"name": "Dollar General", "cat": "Everything", "url": "https://www.dollargeneral.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "site", "note": "Store pickup and delivery in the DG app", "alcohol": false}, {"name": "Trader Joe's", "cat": "Groceries", "url": "https://www.traderjoes.com", "metros": ["austin", "san-antonio", "charlotte", "columbus", "detroit", "dfw", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "st-louis", "tampa"], "how": "prices", "note": "", "alcohol": false}, {"name": "H Mart", "cat": "Groceries", "url": "https://www.hmart.com", "metros": ["austin", "san-antonio", "dfw", "houston"], "how": "prices", "note": "Asian groceries", "alcohol": false}, {"name": "Dollar Tree", "cat": "Everything", "url": "https://www.dollartree.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "prices", "note": "", "alcohol": false}, {"name": "Five Below", "cat": "Everything", "url": "https://www.fivebelow.com", "metros": ["austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "prices", "note": "", "alcohol": false}, {"name": "Hobby Lobby", "cat": "Crafts & party", "url": "https://www.hobbylobby.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "prices", "note": "", "alcohol": false}, {"name": "TJ Maxx", "cat": "Clothes & department", "url": "https://tjmaxx.tjx.com", "metros": ["austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "prices", "note": "Online items differ from what's in stores", "alcohol": false}, {"name": "Marshalls", "cat": "Clothes & department", "url": "https://www.marshalls.com", "metros": ["austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "prices", "note": "Online items differ from what's in stores", "alcohol": false}, {"name": "Half Price Books", "cat": "Office & school", "url": "https://www.hpb.com", "metros": ["austin", "san-antonio", "columbus", "dfw", "houston", "indianapolis", "kansas-city", "killeen-temple", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "st-louis"], "how": "prices", "note": "", "alcohol": false}, {"name": "Grainger", "cat": "Construction & tools", "url": "https://www.grainger.com", "metros": ["austin", "san-antonio", "detroit", "dfw", "houston", "kansas-city", "tampa"], "how": "site", "note": "Shows branch stock", "alcohol": false}, {"name": "Fastenal", "cat": "Construction & tools", "url": "https://www.fastenal.com", "metros": ["austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "detroit", "dfw", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "site", "note": "", "alcohol": false}, {"name": "White Cap", "cat": "Construction & tools", "url": "https://www.whitecap.com", "metros": ["austin", "san-antonio", "beaumont", "charlotte", "detroit", "dfw", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "orlando", "raleigh", "st-louis", "tampa"], "how": "site", "note": "Contractor supply", "alcohol": false}, {"name": "Northern Tool + Equipment", "cat": "Construction & tools", "url": "https://www.northerntool.com", "metros": ["austin", "san-antonio", "bryan-college-station", "charlotte", "dfw", "houston", "indianapolis", "kansas-city", "killeen-temple", "minneapolis", "orlando", "raleigh", "st-louis", "tampa", "waco"], "how": "site", "note": "", "alcohol": false}, {"name": "The Tile Shop", "cat": "Construction & tools", "url": "https://www.tileshop.com", "metros": ["austin", "san-antonio", "charlotte", "detroit", "dfw", "houston", "indianapolis", "kansas-city", "killeen-temple", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "orlando", "raleigh", "st-louis", "tampa"], "how": "site", "note": "", "alcohol": false}, {"name": "NAPA Auto Parts", "cat": "Auto parts", "url": "https://www.napaonline.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "site", "note": "", "alcohol": false}, {"name": "Discount Tire", "cat": "Auto parts", "url": "https://www.discounttire.com", "metros": ["austin", "san-antonio", "charlotte", "columbus", "detroit", "dfw", "houston", "indianapolis", "jacksonville", "orlando", "st-louis"], "how": "site", "note": "Tires in stock at each store", "alcohol": false}, {"name": "Batteries Plus", "cat": "Auto parts", "url": "https://www.batteriesplus.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "site", "note": "", "alcohol": false}, {"name": "Nebraska Furniture Mart", "cat": "Furniture & home", "url": "https://www.nfm.com", "metros": ["dfw"], "how": "site", "note": "The Colony (Dallas–Fort Worth)", "alcohol": false}, {"name": "Star Furniture", "cat": "Furniture & home", "url": "https://www.starfurniture.com", "metros": ["austin", "san-antonio", "bryan-college-station", "houston", "killeen-temple"], "how": "prices", "note": "", "alcohol": false}, {"name": "Gallery Furniture", "cat": "Furniture & home", "url": "https://www.galleryfurniture.com", "metros": ["houston"], "how": "prices", "note": "Houston only", "alcohol": false}, {"name": "Pottery Barn", "cat": "Furniture & home", "url": "https://www.potterybarn.com", "metros": ["austin", "san-antonio", "charlotte", "columbus", "detroit", "dfw", "houston", "kansas-city", "killeen-temple", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "oklahoma-city", "orlando", "raleigh", "tampa"], "how": "site", "note": "", "alcohol": false}, {"name": "Crate & Barrel", "cat": "Furniture & home", "url": "https://www.crateandbarrel.com", "metros": ["austin", "san-antonio", "charlotte", "detroit", "dfw", "houston", "killeen-temple", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "st-louis", "tampa"], "how": "site", "note": "", "alcohol": false}, {"name": "Williams Sonoma", "cat": "Furniture & home", "url": "https://www.williams-sonoma.com", "metros": ["austin", "san-antonio", "charlotte", "columbus", "detroit", "dfw", "houston", "kansas-city", "killeen-temple", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "oklahoma-city", "orlando", "raleigh", "tampa"], "how": "site", "note": "", "alcohol": false}, {"name": "Sur La Table", "cat": "Furniture & home", "url": "https://www.surlatable.com", "metros": ["austin", "san-antonio", "charlotte", "dfw", "houston"], "how": "site", "note": "", "alcohol": false}, {"name": "Old Navy", "cat": "Clothes & department", "url": "https://oldnavy.gap.com", "metros": ["austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "site", "note": "", "alcohol": false}, {"name": "Gap", "cat": "Clothes & department", "url": "https://www.gap.com", "metros": ["austin", "san-antonio", "dfw", "houston"], "how": "site", "note": "", "alcohol": false}, {"name": "Nike", "cat": "Clothes & department", "url": "https://www.nike.com", "metros": ["austin", "san-antonio", "bryan-college-station", "charlotte", "columbus", "detroit", "dfw", "houston", "indianapolis", "killeen-temple", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "waco"], "how": "site", "note": "", "alcohol": false}, {"name": "Foot Locker", "cat": "Clothes & department", "url": "https://www.footlocker.com", "metros": ["austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa"], "how": "site", "note": "", "alcohol": false}, {"name": "H&M", "cat": "Clothes & department", "url": "https://www2.hm.com/en_us", "metros": ["austin", "san-antonio", "charlotte", "columbus", "detroit", "dfw", "el-paso", "houston", "indianapolis", "kansas-city", "killeen-temple", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "prices", "note": "", "alcohol": false}, {"name": "Pet Supplies Plus", "cat": "Pets", "url": "https://www.petsuppliesplus.com", "metros": ["austin", "san-antonio", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "oklahoma-city", "orlando", "raleigh", "st-louis", "tampa", "waco"], "how": "site", "note": "", "alcohol": false}, {"name": "Leslie's Pool Supplies", "cat": "Pool & garden", "url": "https://lesliespool.com", "metros": ["austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "corpus-christi", "dfw", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "rio-grande-valley", "st-louis", "tampa", "waco"], "how": "site", "note": "", "alcohol": false}, {"name": "Guitar Center", "cat": "Music", "url": "https://www.guitarcenter.com", "metros": ["austin", "san-antonio", "bryan-college-station", "charlotte", "columbus", "detroit", "dfw", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "waco"], "how": "site", "note": "", "alcohol": false}, {"name": "7-Eleven", "cat": "Everything", "url": "https://www.7-eleven.com", "metros": ["austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "site", "note": "Orders through the 7NOW app", "alcohol": false}, {"name": "Meal Proz", "cat": "Meal prep", "url": "https://www.google.com/maps/search/Meal+Proz", "metros": ["austin"], "how": "menu", "note": "Austin area (4 Central Texas shops)", "alcohol": false}, {"name": "Icon Meals", "cat": "Meal prep", "url": "https://iconmeals.com", "metros": ["dfw"], "how": "menu", "note": "Dallas-based", "alcohol": false}, {"name": "Whataburger", "cat": "Restaurants", "url": "https://whataburger.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "corpus-christi", "dfw", "el-paso", "houston", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "oklahoma-city", "raleigh", "rio-grande-valley", "tampa", "tyler", "waco"], "how": "menu", "note": "", "alcohol": false}, {"name": "Chick-fil-A", "cat": "Restaurants", "url": "https://www.chick-fil-a.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "menu", "note": "Closed Sundays", "alcohol": false}, {"name": "McDonald's", "cat": "Restaurants", "url": "https://www.mcdonalds.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "menu", "note": "", "alcohol": false}, {"name": "Raising Cane's", "cat": "Restaurants", "url": "https://www.raisingcanes.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "menu", "note": "", "alcohol": false}, {"name": "Wingstop", "cat": "Restaurants", "url": "https://www.wingstop.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "menu", "note": "", "alcohol": false}, {"name": "Chipotle", "cat": "Restaurants", "url": "https://www.chipotle.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "menu", "note": "", "alcohol": false}, {"name": "Taco Bell", "cat": "Restaurants", "url": "https://www.tacobell.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "menu", "note": "", "alcohol": false}, {"name": "Wendy's", "cat": "Restaurants", "url": "https://order.wendys.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "menu", "note": "", "alcohol": false}, {"name": "Burger King", "cat": "Restaurants", "url": "https://www.bk.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "menu", "note": "", "alcohol": false}, {"name": "Popeyes", "cat": "Restaurants", "url": "https://www.popeyes.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "menu", "note": "", "alcohol": false}, {"name": "Church's Texas Chicken", "cat": "Restaurants", "url": "https://www.churchs.com", "metros": ["austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "new-orleans", "oklahoma-city", "orlando", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "menu", "note": "", "alcohol": false}, {"name": "Panda Express", "cat": "Restaurants", "url": "https://www.pandaexpress.com", "metros": ["austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "menu", "note": "", "alcohol": false}, {"name": "Jack in the Box", "cat": "Restaurants", "url": "https://www.jackinthebox.com", "metros": ["austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "corpus-christi", "dfw", "el-paso", "houston", "indianapolis", "kansas-city", "killeen-temple", "lubbock", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "rio-grande-valley", "st-louis", "tyler", "waco"], "how": "menu", "note": "", "alcohol": false}, {"name": "Sonic", "cat": "Restaurants", "url": "https://www.sonicdrivein.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "menu", "note": "", "alcohol": false}, {"name": "In-N-Out Burger", "cat": "Restaurants", "url": "https://www.in-n-out.com", "metros": ["austin", "san-antonio", "bryan-college-station", "dfw", "houston", "killeen-temple", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "waco"], "how": "menu", "note": "", "alcohol": false}, {"name": "Five Guys", "cat": "Restaurants", "url": "https://www.fiveguys.com", "metros": ["austin", "san-antonio", "bryan-college-station", "charlotte", "columbus", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "st-louis", "tampa", "waco"], "how": "menu", "note": "", "alcohol": false}, {"name": "Shake Shack", "cat": "Restaurants", "url": "https://shakeshack.com", "metros": ["austin", "san-antonio", "charlotte", "columbus", "detroit", "dfw", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "orlando", "raleigh", "st-louis", "tampa"], "how": "menu", "note": "", "alcohol": false}, {"name": "Subway", "cat": "Restaurants", "url": "https://www.subway.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "menu", "note": "", "alcohol": false}, {"name": "Jersey Mike's", "cat": "Restaurants", "url": "https://www.jerseymikes.com", "metros": ["austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "menu", "note": "", "alcohol": false}, {"name": "Firehouse Subs", "cat": "Restaurants", "url": "https://www.firehousesubs.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "menu", "note": "", "alcohol": false}, {"name": "Jason's Deli", "cat": "Restaurants", "url": "https://www.jasonsdeli.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "dfw", "el-paso", "houston", "indianapolis", "kansas-city", "killeen-temple", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "menu", "note": "", "alcohol": false}, {"name": "Panera Bread", "cat": "Restaurants", "url": "https://www.panerabread.com", "metros": ["austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "menu", "note": "", "alcohol": false}, {"name": "CAVA", "cat": "Restaurants", "url": "https://cava.com", "metros": ["austin", "san-antonio", "bryan-college-station", "charlotte", "columbus", "detroit", "dfw", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa"], "how": "menu", "note": "", "alcohol": false}, {"name": "Sweetgreen", "cat": "Restaurants", "url": "https://www.sweetgreen.com", "metros": ["austin", "san-antonio", "bryan-college-station", "charlotte", "detroit", "dfw", "houston", "indianapolis", "killeen-temple", "minneapolis", "tampa"], "how": "menu", "note": "", "alcohol": false}, {"name": "Torchy's Tacos", "cat": "Restaurants", "url": "https://torchystacos.com", "metros": ["austin", "san-antonio", "bryan-college-station", "columbus", "dfw", "houston", "indianapolis", "kansas-city", "killeen-temple", "lubbock", "oklahoma-city", "orlando", "raleigh"], "how": "menu", "note": "", "alcohol": false}, {"name": "Velvet Taco", "cat": "Restaurants", "url": "https://www.velvettaco.com", "metros": ["austin", "san-antonio", "bryan-college-station", "charlotte", "dfw", "houston", "killeen-temple", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "oklahoma-city"], "how": "menu", "note": "", "alcohol": false}, {"name": "Freebirds World Burrito", "cat": "Restaurants", "url": "https://freebirds.com", "metros": ["austin", "san-antonio", "bryan-college-station", "dfw", "houston", "killeen-temple", "waco"], "how": "menu", "note": "", "alcohol": false}, {"name": "Taco Cabana", "cat": "Restaurants", "url": "https://www.tacocabana.com", "metros": ["austin", "san-antonio", "bryan-college-station", "dfw", "el-paso", "houston", "killeen-temple", "waco"], "how": "menu", "note": "", "alcohol": false}, {"name": "P. Terry's", "cat": "Restaurants", "url": "https://pterrys.com", "metros": ["austin", "san-antonio", "bryan-college-station", "houston", "killeen-temple"], "how": "menu", "note": "Austin and Houston only", "alcohol": false}, {"name": "Pluckers Wing Bar", "cat": "Restaurants", "url": "https://www.pluckers.com", "metros": ["austin", "san-antonio", "bryan-college-station", "dfw", "houston", "killeen-temple"], "how": "menu", "note": "", "alcohol": false}, {"name": "Pappasito's Cantina", "cat": "Restaurants", "url": "https://www.pappasitos.com", "metros": ["austin", "san-antonio", "dfw", "houston"], "how": "menu", "note": "", "alcohol": false}, {"name": "Pappadeaux Seafood Kitchen", "cat": "Restaurants", "url": "https://www.pappadeaux.com", "metros": ["austin", "san-antonio", "dfw", "houston", "killeen-temple"], "how": "menu", "note": "", "alcohol": false}, {"name": "Olive Garden", "cat": "Restaurants", "url": "https://www.olivegarden.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "menu", "note": "", "alcohol": false}, {"name": "Chili's", "cat": "Restaurants", "url": "https://www.chilis.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "menu", "note": "", "alcohol": false}, {"name": "Texas Roadhouse", "cat": "Restaurants", "url": "https://www.texasroadhouse.com", "metros": ["austin", "san-antonio", "charlotte", "dfw", "houston", "minneapolis", "orlando"], "how": "menu", "note": "", "alcohol": false}, {"name": "Buffalo Wild Wings", "cat": "Restaurants", "url": "https://www.buffalowildwings.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "menu", "note": "", "alcohol": false}, {"name": "IHOP", "cat": "Restaurants", "url": "https://www.ihop.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "menu", "note": "", "alcohol": false}, {"name": "Domino's", "cat": "Restaurants", "url": "https://www.dominos.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "menu", "note": "", "alcohol": false}, {"name": "Pizza Hut", "cat": "Restaurants", "url": "https://www.pizzahut.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "menu", "note": "", "alcohol": false}, {"name": "Papa Johns", "cat": "Restaurants", "url": "https://www.papajohns.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "menu", "note": "", "alcohol": false}, {"name": "Starbucks", "cat": "Restaurants", "url": "https://www.starbucks.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "menu", "note": "", "alcohol": false}, {"name": "Dunkin'", "cat": "Restaurants", "url": "https://www.dunkindonuts.com", "metros": ["amarillo", "austin", "san-antonio", "beaumont", "bryan-college-station", "charlotte", "columbus", "corpus-christi", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "lubbock", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "new-orleans", "oklahoma-city", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler", "waco"], "how": "menu", "note": "", "alcohol": false}, {"name": "Shipley Do-Nuts", "cat": "Restaurants", "url": "https://www.shipleydonuts.com", "metros": ["austin", "san-antonio", "beaumont", "bryan-college-station", "corpus-christi", "dfw", "houston", "killeen-temple", "lubbock", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "oklahoma-city", "orlando", "rio-grande-valley", "tyler", "waco"], "how": "menu", "note": "", "alcohol": false}, {"name": "Krispy Kreme", "cat": "Restaurants", "url": "https://www.krispykreme.com", "metros": ["austin", "san-antonio", "charlotte", "columbus", "detroit", "dfw", "el-paso", "houston", "indianapolis", "jacksonville", "kansas-city", "killeen-temple", "minneapolis", "nashville", "des-moines", "huntsville", "chattanooga", "baton-rouge", "little-rock", "albuquerque", "reno", "knoxville", "birmingham", "memphis", "omaha", "wichita", "colorado-springs", "boise", "tucson", "cincinnati", "tulsa", "louisville", "miami", "las-vegas", "orlando", "raleigh", "rio-grande-valley", "st-louis", "tampa", "tyler"], "how": "menu", "note": "", "alcohol": false}];
  var AREAS = [{"v": "houston", "t": "Houston", "st": "TX", "lat": 29.76, "lng": -95.37}, {"v": "dfw", "t": "Dallas–Fort Worth", "st": "TX", "lat": 32.82, "lng": -96.95}, {"v": "austin", "t": "Austin", "st": "TX", "lat": 30.27, "lng": -97.74}, {"v": "san-antonio", "t": "San Antonio", "st": "TX", "lat": 29.4241, "lng": -98.4936}, {"v": "el-paso", "t": "El Paso", "st": "TX", "lat": 31.7619, "lng": -106.485}, {"v": "corpus-christi", "t": "Corpus Christi", "st": "TX", "lat": 27.8006, "lng": -97.3964}, {"v": "rio-grande-valley", "t": "McAllen & the Rio Grande Valley", "st": "TX", "lat": 26.2034, "lng": -98.23}, {"v": "lubbock", "t": "Lubbock", "st": "TX", "lat": 33.5779, "lng": -101.8552}, {"v": "killeen-temple", "t": "Killeen–Temple", "st": "TX", "lat": 31.1171, "lng": -97.7278}, {"v": "waco", "t": "Waco", "st": "TX", "lat": 31.5493, "lng": -97.1467}, {"v": "bryan-college-station", "t": "Bryan–College Station", "st": "TX", "lat": 30.628, "lng": -96.3344}, {"v": "beaumont", "t": "Beaumont–Port Arthur", "st": "TX", "lat": 30.0802, "lng": -94.1266}, {"v": "tyler", "t": "Tyler–Longview", "st": "TX", "lat": 32.3513, "lng": -95.3011}, {"v": "amarillo", "t": "Amarillo", "st": "TX", "lat": 35.222, "lng": -101.8313}, {"v": "nashville", "t": "Nashville", "st": "TN", "lat": 36.1627, "lng": -86.7816}, {"v": "des-moines", "t": "Des Moines", "st": "IA", "lat": 41.5868, "lng": -93.625}, {"v": "huntsville", "t": "Huntsville", "st": "AL", "lat": 34.7304, "lng": -86.5861}, {"v": "chattanooga", "t": "Chattanooga", "st": "TN", "lat": 35.0456, "lng": -85.3097}, {"v": "baton-rouge", "t": "Baton Rouge", "st": "LA", "lat": 30.4515, "lng": -91.1871}, {"v": "little-rock", "t": "Little Rock", "st": "AR", "lat": 34.7465, "lng": -92.2896}, {"v": "albuquerque", "t": "Albuquerque", "st": "NM", "lat": 35.0844, "lng": -106.6504}, {"v": "reno", "t": "Reno", "st": "NV", "lat": 39.5296, "lng": -119.8138}, {"v": "knoxville", "t": "Knoxville", "st": "TN", "lat": 35.9606, "lng": -83.9207}, {"v": "birmingham", "t": "Birmingham", "st": "AL", "lat": 33.5186, "lng": -86.8104}, {"v": "memphis", "t": "Memphis", "st": "TN", "lat": 35.1495, "lng": -90.049}, {"v": "omaha", "t": "Omaha", "st": "NE", "lat": 41.2565, "lng": -95.9345}, {"v": "wichita", "t": "Wichita", "st": "KS", "lat": 37.6872, "lng": -97.3301}, {"v": "colorado-springs", "t": "Colorado Springs", "st": "CO", "lat": 38.8339, "lng": -104.8214}, {"v": "boise", "t": "Boise", "st": "ID", "lat": 43.615, "lng": -116.2023}, {"v": "tucson", "t": "Tucson", "st": "AZ", "lat": 32.2226, "lng": -110.9747}, {"v": "cincinnati", "t": "Cincinnati", "st": "OH", "lat": 39.1031, "lng": -84.512}, {"v": "tulsa", "t": "Tulsa", "st": "OK", "lat": 36.154, "lng": -95.9928}, {"v": "louisville", "t": "Louisville", "st": "KY", "lat": 38.2527, "lng": -85.7585}, {"v": "miami", "t": "Miami", "st": "FL", "lat": 25.7617, "lng": -80.1918}, {"v": "las-vegas", "t": "Las Vegas", "st": "NV", "lat": 36.1699, "lng": -115.1398}, {"v": "charlotte", "t": "Charlotte", "st": "NC", "lat": 35.2271, "lng": -80.8431}, {"v": "raleigh", "t": "Raleigh–Durham", "st": "NC", "lat": 35.7796, "lng": -78.6382}, {"v": "orlando", "t": "Orlando", "st": "FL", "lat": 28.5383, "lng": -81.3792}, {"v": "tampa", "t": "Tampa Bay", "st": "FL", "lat": 27.9506, "lng": -82.4572}, {"v": "jacksonville", "t": "Jacksonville", "st": "FL", "lat": 30.3322, "lng": -81.6557}, {"v": "kansas-city", "t": "Kansas City", "st": "MO", "lat": 39.0997, "lng": -94.5786}, {"v": "st-louis", "t": "St. Louis", "st": "MO", "lat": 38.627, "lng": -90.1994}, {"v": "indianapolis", "t": "Indianapolis", "st": "IN", "lat": 39.7684, "lng": -86.1581}, {"v": "columbus", "t": "Columbus", "st": "OH", "lat": 39.9612, "lng": -82.9988}, {"v": "detroit", "t": "Detroit", "st": "MI", "lat": 42.3314, "lng": -83.0458}, {"v": "minneapolis", "t": "Minneapolis–St. Paul", "st": "MN", "lat": 44.9778, "lng": -93.265}, {"v": "oklahoma-city", "t": "Oklahoma City", "st": "OK", "lat": 35.4676, "lng": -97.5164}, {"v": "new-orleans", "t": "New Orleans", "st": "LA", "lat": 29.9511, "lng": -90.0715}];
  var SHOW_ALCOHOL = false; // turn on once Hermzo holds a Texas alcohol delivery permit
  var SVC_CATS = { 'grocery-delivery': ['Groceries', 'Warehouse club', 'Everything'], 'costco-delivery': ['Warehouse club'], 'pharmacy-delivery': ['Pharmacy & health', 'Everything'],
    'pet-supply-delivery': ['Pets', 'Everything'], 'moving-supplies-delivery': ['Home & hardware', 'Everything', 'Office & school'], 'water-delivery': ['Groceries', 'Warehouse club', 'Everything'],
    'storm-prep-delivery': ['Home & hardware', 'Everything', 'Groceries'], 'airbnb-restocking': ['Everything', 'Groceries', 'Warehouse club', 'Furniture & home'] };
  var shop = { area: null, cat: 'All', pick: null };
  try { shop.area = localStorage.getItem('hz_area'); } catch (e) {}
  (function () { var c = (new URLSearchParams(location.search).get('city') || '').toLowerCase();
    if (!c) return;
    if (c === 'dallas') c = 'dfw';
    var hit = AREAS.filter(function (a) { return a.v === c; })[0];
    if (hit) { shop.area = hit.v; return; }
    if (/houston|katy|sugar|woodlands|pearland|spring|cypress/.test(c)) shop.area = 'houston';
    else if (/fort|plano|frisco|arlington|irving|mckinney|denton/.test(c)) shop.area = 'dfw';
    else if (/round|cedar|georgetown|pflugerville|leander|san-marcos/.test(c)) shop.area = 'austin'; })();
  var PLACES = {}; // area -> local places with prices online (loaded when the area is picked)
  function loadPlaces(a) {
    if (!a || PLACES[a]) return;
    PLACES[a] = 'loading';
    fetch('/data/places-' + a + '.json').then(function (r) { return r.json(); }).then(function (list) { PLACES[a] = list; drawStores(); }).catch(function () { PLACES[a] = null; });
  }
  function localMatches(q) {
    var list = PLACES[shop.area]; if (!list || list === 'loading') return [];
    var chainNames = {}; STORES.forEach(function (x) { chainNames[x.name.toLowerCase()] = 1; });
    var allowed = SVC_CATS[st.svc], groups = {}, order = [];
    list.forEach(function (p) {
      if (p.ch || (p.a && !SHOW_ALCOHOL)) return;
      if (allowed && allowed.indexOf(p.c) < 0) return;
      if (shop.cat !== 'All' && p.c !== shop.cat) return;
      if (q && p.n.toLowerCase().indexOf(q) < 0) return;
      var k = p.n.toLowerCase(); if (chainNames[k]) return;
      if (!groups[k]) { groups[k] = { name: p.n, cat: p.c, url: p.u, towns: [], count: 0 }; order.push(k); }
      groups[k].count++; if (p.t && groups[k].towns.indexOf(p.t) < 0) groups[k].towns.push(p.t);
    });
    return order.slice(0, 40).map(function (k) { return groups[k]; });
  }
  function shopStores() {
    var allowed = SVC_CATS[st.svc];
    return STORES.filter(function (x) { return (!shop.area || x.metros.indexOf(shop.area) >= 0) && (SHOW_ALCOHOL || !x.alcohol) && (!allowed || allowed.indexOf(x.cat) >= 0); });
  }
  function drawStores() {
    var box = $('storeList'); if (!box) return;
    if ($('areaSel')) $('areaSel').value = shop.area || '';
    var list = shopStores(), cats = ['All'];
    list.forEach(function (x) { if (cats.indexOf(x.cat) < 0) cats.push(x.cat); });
    var pl = PLACES[shop.area]; if (pl && pl !== 'loading') { var allowed2 = SVC_CATS[st.svc]; pl.forEach(function (p) { if (!p.ch && (!p.a || SHOW_ALCOHOL) && (!allowed2 || allowed2.indexOf(p.c) >= 0) && cats.indexOf(p.c) < 0) cats.push(p.c); }); }
    if (cats.indexOf(shop.cat) < 0) shop.cat = 'All';
    $('storeCats').innerHTML = ''; $('storeCats').hidden = cats.length < 3;
    cats.forEach(function (c) { var b = document.createElement('button'); b.type = 'button'; b.className = 'chip' + (c === shop.cat ? ' on' : ''); b.textContent = c;
      b.onclick = function () { shop.cat = c; drawStores(); }; $('storeCats').appendChild(b); });
    var q = ($('storeFind').value || '').trim().toLowerCase();
    box.innerHTML = '';
    if (!shop.area) { box.innerHTML = '<p class="hint">Pick your area to see the stores near you.</p>'; return; }
    loadPlaces(shop.area); loadShops(shop.area);
    (SHOPS[shop.area] || []).filter(function (x) { return !q || x.name.toLowerCase().indexOf(q) >= 0; }).forEach(function (x) { var b = el('button', 'store' + (shop.pick === x.name ? ' on' : '')); b.type = 'button'; b.appendChild(el('b', null, x.name)); b.appendChild(el('small', null, 'Pick items and see prices')); b.onclick = function () { openShop(x); }; box.appendChild(b); });
    list.filter(function (x) { return (shop.cat === 'All' || x.cat === shop.cat) && (!q || x.name.toLowerCase().indexOf(q) >= 0); }).forEach(function (x) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'store' + (shop.pick === x.name ? ' on' : '');
      b.innerHTML = '<b></b><small></small>'; b.firstChild.textContent = x.name; b.lastChild.textContent = x.cat + ' · ' + ({ prices: 'Prices online', menu: 'Menu online' }[x.how] || 'Stock online');
      b.onclick = function () {
        closeShop(); shop.pick = x.name; var cur = $('store').value.trim();
        if (!cur || STORES.some(function (y) { return cur.indexOf(y.name) === 0; })) $('store').value = x.name;
        var l = $('storeLink'); l.hidden = false;
        l.innerHTML = (x.how === 'menu' ? 'See the menu and prices on ' : x.how === 'prices' ? 'See prices on ' : 'See what\u2019s in stock at your nearest store on ') + '<a target="_blank" rel="noopener"></a>, then list your ' + (x.how === 'menu' ? 'order' : 'items') + ' in the notes.' + (x.how === 'prices' ? ' Your driver confirms what\u2019s on the shelf and texts you if something\u2019s out.' : '') + ' <span></span>';
        l.querySelector('a').href = x.url; l.querySelector('a').textContent = x.name; l.querySelector('span').textContent = x.note || '';
        drawStores();
      };
      box.appendChild(b);
    });
    if (q.length >= 2 || shop.cat !== 'All') {
      var loc = localMatches(q);
      if (loc.length) {
        var h = document.createElement('p'); h.className = 'hint stores-h'; h.textContent = 'Local stores & restaurants with prices online'; box.appendChild(h);
        loc.forEach(function (x) {
          var b = document.createElement('button'); b.type = 'button'; b.className = 'store' + (shop.pick === x.name ? ' on' : '');
          b.innerHTML = '<b></b><small></small>'; b.firstChild.textContent = x.name;
          b.lastChild.textContent = x.cat + ' \u00b7 ' + (x.count > 1 ? x.count + ' locations' : (x.towns[0] || 'Prices online'));
          b.onclick = function () {
            closeShop(); shop.pick = x.name; $('store').value = x.name + (x.towns.length === 1 ? ', ' + x.towns[0] : '');
            var l = $('storeLink'); l.hidden = false;
            l.innerHTML = 'See prices on <a target="_blank" rel="noopener"></a>, then list your items in the notes. Your driver confirms what\u2019s there and texts you if something\u2019s out.';
            l.querySelector('a').href = x.url; l.querySelector('a').textContent = x.name + '\u2019s website';
            drawStores();
          };
          box.appendChild(b);
        });
      }
    } else if (shop.area && PLACES[shop.area] && PLACES[shop.area] !== 'loading') {
      var more = document.createElement('p'); more.className = 'hint stores-h'; more.textContent = 'Search or pick a category to see thousands of local stores and restaurants near you.'; box.appendChild(more);
    }
    if (!box.firstChild) box.innerHTML = '<p class="hint">No match. Type any store below and we\u2019ll shop it.</p>';
  }
  // Partner stores: their own items and prices. The list and total fill in as the customer taps.
  var SHOPS = {}, cart = null, WANT_SHOP = new URLSearchParams(location.search).get('shop'); // ?shop=<id>: open that store's items
  function loadShops(a) {
    if (!a || SHOPS[a]) return; SHOPS[a] = [];
    fetch(API + '/shops?city=' + (a === 'dfw' ? 'dallas' : a)).then(function (r) { return r.json(); }).then(function (j) { SHOPS[a] = j.shops || []; if (SHOPS[a].length) drawStores(); if (WANT_SHOP) { var ws = SHOPS[a].filter(function (x) { return x.id === WANT_SHOP; })[0]; if (ws) { WANT_SHOP = null; openShop(ws); } } }).catch(function () { SHOPS[a] = null; });
  }
  function closeShop() { if (!cart) return; cart = null; $('shopItems').hidden = true; $('items').value = ''; $('items').readOnly = $('itemTotal').readOnly = false; }
  function openShop(s) {
    closeShop(); var box = $('shopItems'); box.hidden = false; box.textContent = 'Loading items…'; shop.pick = s.name; drawStores();
    $('store').value = s.name + ', ' + s.address; $('storeLink').hidden = true; if (!$('pickup').value.trim()) $('pickup').value = s.address;
    fetch(API + '/shops/' + s.id).then(function (r) { return r.json(); }).then(function (j) {
      if (shop.pick !== s.name) return; if (!j.items) throw 0;
      cart = { items: j.items, n: {}, name: s.name }; box.textContent = '';
      var f = el('input'); f.type = 'search'; f.placeholder = 'Search ' + s.name; f.setAttribute('aria-label', 'Search items at ' + s.name); f.oninput = function () { paintShop(f.value); };
      box.appendChild(f); box.appendChild(el('div', 'shelf')); if (j.credit) { var c = el('p', 'hint', 'Some item names come from '); var a = el('a', null, 'Open Food Facts'); a.href = 'https://world.openfoodfacts.org'; a.rel = 'noopener'; c.appendChild(a); c.appendChild(document.createTextNode(' (ODbL).')); box.appendChild(c); }
      $('items').readOnly = $('itemTotal').readOnly = true; paintShop('');
    }).catch(function () { box.textContent = 'We couldn’t load that store. Write your list below instead.'; });
  }
  function paintShop(q) {
    var g = $('shopItems').querySelector('.shelf'); q = q.trim().toLowerCase(); g.textContent = '';
    cart.items.filter(function (i) { return !q || (i.name + ' ' + (i.category || '')).toLowerCase().indexOf(q) >= 0; }).slice(0, 120).forEach(function (i) {
      var n = cart.n[i.id] || 0, d = el('div', 'good' + (n ? ' on' : '')), t = el('div');
      if (i.photo_url) { var m = el('img'); m.src = i.photo_url; m.alt = ''; m.loading = 'lazy'; d.appendChild(m); }
      t.appendChild(el('b', null, i.name)); t.appendChild(el('small', null, [money(i.price_cents), i.options].filter(Boolean).join(', ')));
      if (i.url) { var lk = el('a', 'see', 'See photo on their site ↗'); lk.href = i.url; lk.target = '_blank'; lk.rel = 'noopener nofollow'; lk.style.cssText = 'display:block;font-size:.8rem;color:#F97316;margin-top:2px'; t.appendChild(lk); }
      d.appendChild(t);
      d.appendChild(row(i.name, n, function (x) { cart.n[i.id] = Math.max(0, Math.min(50, x)); paintShop(q); sumCart(); refreshSoon(); }).lastChild); g.appendChild(d);
    });
    if (!g.firstChild) g.appendChild(el('p', 'hint', 'Nothing here matches. Add it in the crew notes and your driver will look for it.'));
  }
  function sumCart() {
    var c = 0, l = []; cart.items.forEach(function (i) { var n = cart.n[i.id]; if (n) { c += n * i.price_cents; l.push(n + ' × ' + i.name + (i.options ? ' (' + i.options + ')' : '') + ' ' + money(i.price_cents)); } });
    $('items').value = l.join('\n').slice(0, 590); $('itemTotal').value = (c / 100).toFixed(2);
  }
  function wireStores() {
    if (!$('areaPick') || wireStores.done) return; wireStores.done = true;
    var setArea = function (a) { shop.area = a || null; try { localStorage.setItem('hz_area', shop.area || ''); } catch (e) {} drawStores(); };
    $('areaSel').addEventListener('change', function () { setArea(this.value); });
    $('areaNear').onclick = function () {
      var btn = this; if (!navigator.geolocation) return; btn.textContent = 'Finding you…';
      navigator.geolocation.getCurrentPosition(function (p) {
        var best = null, d = Infinity;
        AREAS.forEach(function (a) { var k = Math.pow(a.lat - p.coords.latitude, 2) + Math.pow((a.lng - p.coords.longitude) * Math.cos(a.lat * Math.PI / 180), 2); if (k < d) { d = k; best = a; } });
        btn.textContent = '📍 Near me'; if (best) setArea(best.v);
      }, function () { btn.textContent = '📍 Near me'; }, { timeout: 10000, maximumAge: 600000 });
    };
    $('storeFind').addEventListener('input', drawStores);
  }

  var st = { group: null, svc: null, size: null, speed: 'scheduled', stairs: 0, heavy: 0, addons: {}, quote: null,
    items: {}, other: [], photos: [], paths: [], stops: [], win: null, access: { from: { how: 'ground', flights: 1 }, to: { how: 'ground', flights: 1 } } };
  var INV = null, AI = false, AISIZE = false, MAX_STOPS = 4, STOP_CENTS = 1000;
  // AI sizing (Dec 22): the customer only picks the service and says what they need; the AI picks the size.
  var ROADSIDE = { 'jump-start': 1, 'gas-delivery': 1, 'flat-tire-change': 1, 'car-battery-replacement': 1 }; // one fixed price each, no AI sizing
  SUB['jump-start'] = ['🔋', 'Dead battery? We bring a jump pack']; SUB['gas-delivery'] = ['⛽', '2 gallons of regular, to your car'];
  SHORT['jump-start'] = 'Jump start'; SHORT['gas-delivery'] = 'Gas delivery';
  // Dec 28, 2026: new services
  SUB['flat-tire-change'] = ['🛞', 'We put your spare on']; SUB['car-battery-replacement'] = ['🔧', 'We pick up your battery and put it in'];
  SUB['ikea-assembly'] = ['🧰', 'IKEA beds, dressers, PAX']; SUB['crib-assembly'] = ['🍼', 'Cribs, changing tables, gear']; SUB['office-furniture-assembly'] = ['🪑', 'Desks and office chairs'];
  SUB['grill-assembly'] = ['🔥', 'Gas and charcoal grills']; SUB['shelf-mirror-mounting'] = ['🪞', 'Shelves and mirrors, level']; SUB['window-ac-installation'] = ['❄️', 'Window units in or out'];
  SUB['hot-tub-removal'] = ['♨️', 'We cut it up and haul it']; SUB['piano-removal'] = ['🎹', 'Upright pianos hauled away']; SUB['shed-removal'] = ['🛖', 'Sheds up to 8x10'];
  SUB['tire-disposal'] = ['🛞', 'Old tires picked up']; SUB['dry-cleaning-delivery'] = ['👔', 'Drop-off and pickup']; SUB['patio-furniture-moving'] = ['⛱️', 'Patio sets in or out of storage'];
  SHORT['flat-tire-change'] = 'Flat tire'; SHORT['car-battery-replacement'] = 'Car battery'; SHORT['window-ac-installation'] = 'Window AC'; SHORT['shelf-mirror-mounting'] = 'Shelves & mirrors';
  function aiSized() { var f = fam(); return AISIZE && !!f && f !== 'shop' && !ROADSIDE[st.svc]; }
  function hasItems() { return usesItems() && (Object.keys(st.items).length > 0 || st.other.length > 0); }
  function usesItems() { var s = st.svc && CAT.services[st.svc]; return !AISIZE && !!(INV && s && !s.sizes && (s.family === 'junk' || s.family === 'move')); }
  var fam = function () { return st.svc ? CAT.services[st.svc].family : null; };

  // ---- step 1: group and service ---------------------------------------
  function pickGroup(g) {
    st.group = g;
    [].forEach.call($('fams').children, function (b) { b.classList.toggle('on', b.dataset.fam === g); });
    var box = $('svcs'); box.innerHTML = ''; box.hidden = false;
    GROUPS[g].forEach(function (k) {
      var sub = SUB[k] || ['', ''], b = el('button', 'tile svc'); b.type = 'button'; b.dataset.svc = k;
      b.appendChild(el('span', 'em', sub[0])); b.appendChild(el('b', null, SHORT[k])); b.appendChild(el('small', null, sub[1]));
      b.addEventListener('click', function () { pickService(k); });
      b.setAttribute('aria-pressed', 'false');
      if (GROUPS[g].indexOf(k) > 5) b.hidden = true;
      box.appendChild(b);
    });
    if (GROUPS[g].length > 6) { var more = el('button', 'tile svc more'); more.appendChild(el('span', 'em', '➕')); more.appendChild(el('b', null, (GROUPS[g].length - 6) + ' more')); more.appendChild(el('small', null, 'See every service')); more.type = 'button'; more.onclick = function () { [].forEach.call(box.children, function (x) { x.hidden = false; }); more.remove(); }; box.appendChild(more); }
    pickService(GROUPS[g][0]);
  }
  $('fams').addEventListener('click', function (e) { var b = e.target.closest('[data-fam]'); if (b) pickGroup(b.dataset.fam); });

  function pickService(k, keepSize) {
    var s = CAT.services[k]; if (!s) return;
    if (st.svc !== k) { st.sized = null; st.sizeTok = null; }
    st.svc = k;
    [].forEach.call($('svcs').children, function (b) { b.classList.toggle('on', b.dataset.svc === k); b.setAttribute('aria-pressed', b.dataset.svc === k); });
    var f = s.family;
    var list = s.sizes || CAT.sizes[f] || [];
    if (!keepSize || !list.some(function (x) { return x.v === st.size; })) st.size = s.size;
    if (st.fam !== f) { st.items = {}; st.other = []; st.fam = f; st.openList = false; msg(''); if (st.photos.length) { st.photos = []; st.paths = []; } }
    if (!keepSize) { st.addons = {}; Object.keys(s.defaults || {}).forEach(function (a) { st.addons[a] = s.defaults[a]; }); }
    ['stepSize', 'stepWhere', 'stepWhen', 'stepYou'].forEach(function (id) { $(id).hidden = false; });
    $('txNote').hidden = (CAT.tx || []).indexOf(k) < 0;
    // size choices
    var sz = $('sizes'); sz.innerHTML = ''; sz.hidden = f === 'shop';
    $('sizeTitle').textContent = s.sizes ? (f === 'task' ? ({ 'tv-mounting': 'How many TVs?', 'picture-hanging': 'How many pieces?', 'curtain-blind-installation': 'How many windows?', 'smart-home-installation': 'How many devices?', 'washer-dryer-hookup': 'What are we hooking up?', 'home-organizing': 'What are we organizing?', 'jump-start': 'Roadside help', 'gas-delivery': 'Roadside help', 'flat-tire-change': 'Roadside help', 'car-battery-replacement': 'Roadside help', 'window-ac-installation': 'How many units?', 'shelf-mirror-mounting': 'How many pieces?', 'grill-assembly': 'What are we assembling?' }[st.svc] || 'What are we assembling?') : f === 'move' ? 'What are we moving?' : 'What has to go?') : { delivery: 'How big is it?', move: 'How big is the move?', labor: 'How big is the job?', junk: 'How much junk?', shop: 'Your order' }[f];
    list.forEach(function (o) {
      var b = el('button', 'chip' + (o.v === st.size ? ' on' : ''), o.t + (o.cents ? ' · ' + money(o.cents) : '')); b.type = 'button';
      b.addEventListener('click', function () { st.size = o.v; photoText(); if (usesItems()) { st.items = {}; st.other = []; drawItems(); } [].forEach.call(sz.children, function (x) { x.classList.toggle('on', x === b); }); drawTruck(); refresh(); });
      sz.appendChild(b);
    });
    // recurring pickup: how often
    var rb = $('repeatBox'); if (!rb) { rb = el('div', 'chips'); rb.id = 'repeatBox'; sz.parentNode.insertBefore(rb, sz.nextSibling); }
    rb.innerHTML = ''; rb.hidden = st.svc !== 'recurring-pickup';
    if (!rb.hidden) {
      if (!st.repeat) st.repeat = 'weekly';
      rb.appendChild(el('p', 'muted small', 'How often? Price is per pickup.'));
      [['weekly', 'Every week'], ['biweekly', 'Every 2 weeks'], ['monthly', 'Every month']].forEach(function (o) {
        var c = el('button', 'chip' + (st.repeat === o[0] ? ' on' : ''), o[1]); c.type = 'button'; c.setAttribute('aria-pressed', st.repeat === o[0]);
        c.onclick = function () { st.repeat = o[0]; [].forEach.call(rb.querySelectorAll('.chip'), function (x) { x.classList.toggle('on', x === c); x.setAttribute('aria-pressed', x === c); }); refresh(); };
        rb.appendChild(c);
      });
    }
    var ui = usesItems();
    if (f !== 'shop') closeShop();
    var dl = f === 'delivery';
    $('estBox').hidden = !ui && !dl; $('sizesT').hidden = !(ui || dl) || f === 'move'; sz.hidden = f === 'shop' || (ui && f === 'move');
    ['picked', 'addItems', 'catBox', 'presetBox', 'preSum'].forEach(function (id) { if (dl) $(id).hidden = true; });
    $('stepSize').classList.toggle('dl', dl);
    if (dl) { $('sizeTitle').textContent = 'What are we delivering?'; $('sizesT').textContent = 'How much is there?'; }
    if (!dl) { $('dlvTop').hidden = $('dlvAi').hidden = $('dlvManual').hidden = true; }
    if (ui) {
      $('sizeTitle').textContent = f === 'move' ? 'What are we moving?' : f === 'delivery' ? 'What are we delivering?' : 'What has to go?';
      $('sizesT').textContent = 'Or pick how much of the truck you need';
      $('dropT').textContent = AI ? 'Add photos, get your price' : 'Add photos';
      $('dropS').textContent = AI ? 'Up to 4. We list what we see and you check it.' : 'Up to 4, so the crew knows what to expect.';
      $('presetBox').hidden = f !== 'move'; drawPresets(); drawItems();
      if (f === 'move' && !hasItems()) usePreset({ studio: 'studio', one_bed: 'one_bed' }[s.size] || 'studio', true);
    }
    ['accFrom', 'accTo'].forEach(function (id) { $(id).hidden = f !== 'move' && f !== 'delivery' && !(f === 'labor' && id === 'accFrom'); drawAccess($(id)); });
    if (dl) { dlvView(); drawDlv(); } else $('dlvBox').hidden = true;
    $('addStop').hidden = ['junk', 'move', 'delivery'].indexOf(f) < 0; if ($('addStop').hidden) st.stops = []; drawStops();
    drawTruck();
    $('shopBox').hidden = f !== 'shop';
    if (f === 'shop') { wireStores(); drawStores(); }
    $('junkBox').hidden = f !== 'junk' || !!s.sizes;
    // add-ons (delivery only)
    var ab = $('addBox'); ab.innerHTML = ''; $('extra').hidden = !s.addons.length; $('exN').textContent = s.addons.map(function (a) { return CAT.addons[a].label.toLowerCase(); }).join(', ');
    Object.keys(st.addons).forEach(function (a) { if (s.addons.indexOf(a) < 0) delete st.addons[a]; });
    // Sudgo-style add-on cards: one-time extras toggle on tap, the rest get a small − / + counter.
    s.addons.forEach(function (a, i) {
      var A = CAT.addons[a], n = st.addons[a] || 0, row = el('div', 'ad' + (n ? ' on' : '') + (i >= 6 ? ' more' : ''));
      var txt = el('div', 'ad-t'); txt.appendChild(el('b', null, (ADD_EM[a] ? ADD_EM[a] + ' ' : '') + A.label)); txt.appendChild(el('small', null, '+' + money(A.cents) + (A.max > 1 ? ' each' : '') + ' · ' + (A.desc || '')));
      row.appendChild(txt);
      if (A.max === 1) {
        var t = el('button', 'ad-tg', n ? '✓' : '→'); t.type = 'button'; t.setAttribute('aria-pressed', !!n); t.setAttribute('aria-label', (n ? 'Remove ' : 'Add ') + A.label);
        row.classList.add('tg'); row.onclick = function () { st.addons[a] = st.addons[a] ? 0 : 1; row.classList.toggle('on', !!st.addons[a]); t.textContent = st.addons[a] ? '✓' : '→'; t.setAttribute('aria-pressed', !!st.addons[a]); refresh(); };
        row.appendChild(t);
      } else {
        var stp = el('div', 'stepper sm'); stp.dataset.k = a; stp.dataset.max = A.max;
        var m = el('button', null, '−'), o = el('output', null, String(n)), p = el('button', null, '+'); m.type = p.type = 'button';
        stp.appendChild(m); stp.appendChild(o); stp.appendChild(p); row.appendChild(stp);
      }
      ab.appendChild(row);
    });
    if (s.addons.length > 6) { var mo = el('button', 'add-stop ad-all', 'Show all ' + s.addons.length + ' add-ons'); mo.type = 'button'; mo.onclick = function () { ab.classList.add('all'); mo.remove(); }; ab.appendChild(mo); }
    ab.classList.remove('all');
    // addresses
    var one = f === 'junk' || f === 'labor' || f === 'task';
    $('dropoffL').hidden = one;
    $('pickupT').textContent = one ? '📍 Address' : f === 'shop' ? '🏬 Store address' : '📍 Pickup address';
    $('dropoffT').textContent = f === 'shop' ? '🏠 Deliver to' : '🏁 Drop-off address';
    paintAsap(st.quote && !st.quote.preview && st.quote.asap_live, st.quote && st.quote.city_name);
    $('mbar').hidden = false;
    $('itemsT').textContent = { task: 'What are we assembling? (brand, item, how many boxes)', delivery: 'What are we picking up?', move: 'What are we moving? (big items, boxes, stairs, elevator)', labor: 'What do the movers need to do?', junk: 'What has to go?', shop: 'Your shopping list' }[f];
    if (usesItems() || f === 'delivery') $('itemsT').textContent = 'Anything else we should know? (optional)';
    $('items').placeholder = { task: 'e.g. IKEA MALM dresser and a queen bed frame, still in the boxes', delivery: 'e.g. it’s in the garage, the seller’s name is Mike, it comes apart', move: 'e.g. queen bed, couch, 20 boxes, 2nd floor with elevator', labor: 'e.g. load a 15 ft U-Haul at my apartment', junk: 'e.g. old couch, mattress, 10 bags of clothes in the garage', shop: 'e.g. 2 gallons milk, 1 dozen eggs, paper towels (Bounty)…' }[f];
    fineText();
    sizeView();
    $('sSvc').textContent = SHORT[k];
    refresh();
  }

  // steppers (stairs, heavy, add-ons)
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.stepper button'); if (!b || b.parentNode.dataset.own) return;
    var card = b.closest('.ad'); if (card) setTimeout(function () { card.classList.toggle('on', +b.parentNode.querySelector('output').textContent > 0); });
    var s = b.parentNode, k = s.dataset.k, out = s.querySelector('output');
    var max = +s.dataset.max || 6, n = Math.max(0, Math.min(max, (+out.value || +out.textContent || 0) + (b.textContent === '+' ? 1 : -1)));
    out.textContent = n;
    if (k === 'stairs' || k === 'heavy') st[k] = n; else st.addons[k] = n;
    refresh();
  });

  // ---- when -------------------------------------------------------------
  $('speeds').addEventListener('click', function (e) {
    var b = e.target.closest('[data-speed]'); if (!b || b.disabled) return;
    st.speed = b.dataset.speed; st.part = b.dataset.part || null;
    if (st.part) { var pw = PARTS[st.part]; if (pw.indexOf(st.win) < 0) st.win = pw[0]; }
    [].forEach.call($('speeds').children, function (x) { x.classList.toggle('on', x === b); });
    $('whenWrap').hidden = st.speed !== 'scheduled';
    if (st.speed === 'scheduled' && !$('day').value) { var t = new Date(Date.now() + 864e5); $('day').value = ymd(t); }
    drawWins(); refresh();
  });
  function ymd(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  var WINS = [8, 10, 12, 14, 16, 18];
  var PARTS = { morning: [8, 10], afternoon: [12, 14], evening: [16, 18] };
  var hr = function (x) { return (x % 12 || 12) + (x < 12 ? ' AM' : ' PM'); };
  function winStart(w) { var d = $('day').value; return d && w != null ? new Date(d + 'T' + ('0' + w).slice(-2) + ':00:00') : null; }
  function drawWins() {
    var box = $('wins'); box.innerHTML = '';
    $('day').min = ymd(new Date()); $('day').max = ymd(new Date(Date.now() + 59 * 864e5));
    WINS.filter(function (w) { return !st.part || PARTS[st.part].indexOf(w) >= 0; }).forEach(function (w) {
      var ok = winStart(w) && winStart(w).getTime() > Date.now() + 2.1 * 36e5;
      if (!ok && st.win === w) st.win = null;
      var b = el('button', 'chip' + (st.win === w ? ' on' : ''), hr(w) + ' to ' + hr(w + 2)); b.type = 'button'; b.disabled = !ok; b.setAttribute('aria-pressed', st.win === w);
      b.onclick = function () { st.win = w; drawWins(); refresh(); }; box.appendChild(b);
    });
    $('sWhen').textContent = st.speed === 'asap' ? 'First open time' : winLabel() || 'Pick a window';
  }
  function winLabel() { var d = winStart(st.win); return d ? d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) + ', ' + hr(st.win) + ' to ' + hr(st.win + 2) : ''; }
  (function () { $('day').value = ymd(new Date(Date.now() + 864e5)); st.win = 10; st.part = 'morning'; drawWins(); })(); // starts on tomorrow, 10 to 12
  $('day').addEventListener('change', function () { drawWins(); refresh(); });

  // ---- photos and items (junk removal and moves) ------------------------
  function msg(t, warn) { $('estMsg').textContent = t || ''; $('estMsg').classList.toggle('warn', !!warn); }
  var byKey = function (k) { return INV.items.filter(function (i) { return i.k === k; })[0]; };
  function setItem(k, n) { if (n > 0) st.items[k] = Math.min(200, n); else delete st.items[k]; drawItems(); refreshSoon(); }
  function row(name, n, set) {
    var r = el('div', 'pi'); r.appendChild(el('span', null, name));
    var s = el('div', 'stepper'); s.dataset.own = 1;
    [['−', n - 1, 'Remove one '], [null], ['+', n + 1, 'Add one ']].forEach(function (x) {
      if (x[0] === null) { s.appendChild(el('output', null, String(n))); return; }
      var b = el('button', null, x[0]); b.type = 'button'; b.setAttribute('aria-label', x[2] + name); b.onclick = function () { set(x[1]); }; s.appendChild(b);
    });
    r.appendChild(s); return r;
  }
  function drawItems() {
    if (!usesItems()) return;
    var box = $('picked'); box.innerHTML = '';
    var list = INV.items.filter(function (i) { return st.items[i.k]; });
    var sum = fam() === 'move' && st.preset && !st.other.length && !st.openList; $('preSum').hidden = !sum; box.hidden = sum; $('addItems').hidden = sum;
    if (sum) $('preSum').firstElementChild.textContent = 'A typical ' + INV.presets[st.preset].t.toLowerCase() + ': ' + list.map(function (i) { var n = st.items[i.k], w = i.n.toLowerCase().replace('tv', 'TV'); return n === 1 ? w : n + ' ' + (i.k === 'box' ? 'boxes' : i.k === 'bookcase' ? 'bookcases' : w.replace(' or side', '') + 's'); }).join(', ') + '.';
    INV.items.forEach(function (i) { if (st.items[i.k]) box.appendChild(row(i.n, st.items[i.k], function (n) { setItem(i.k, n); })); });
    st.other.forEach(function (o) { box.appendChild(row(o.name, o.qty, function (n) { if (n > 0) o.qty = n; else st.other.splice(st.other.indexOf(o), 1); drawItems(); refreshSoon(); })); });
    var q = $('itemFind').value.trim().toLowerCase(), g = $('itemGrid'); g.innerHTML = '';
    INV.items.forEach(function (i) {
      if ((i.only && i.only !== fam()) || (q && i.n.toLowerCase().indexOf(q) < 0)) return;
      var n = st.items[i.k] || 0, b = el('button', n ? 'on' : '', i.n); b.type = 'button'; b.appendChild(el('i', null, n ? '×' + n : '+')); b.onclick = function () { setItem(i.k, n + (i.k === 'box' || i.k === 'bag' ? 5 : 1)); }; g.appendChild(b);
    });
    if (!g.firstChild && q) { var a = el('button', null, 'Add “' + $('itemFind').value.trim() + '”'); a.type = 'button'; a.onclick = function () { st.other.push({ name: $('itemFind').value.trim().slice(0, 60), cf: 15, qty: 1 }); $('itemFind').value = ''; drawItems(); refreshSoon(); }; g.appendChild(a); }
    if (hasItems()) [].forEach.call($('sizes').children, function (x) { x.classList.remove('on'); });
    else if (fam() === 'junk') { var l = CAT.sizes.junk; [].forEach.call($('sizes').children, function (x, n) { x.classList.toggle('on', l[n] && l[n].v === st.size); }); }
    drawTruck();
  }
  $('itemFind').addEventListener('input', drawItems);
  $('preSum').lastElementChild.onclick = function () { st.openList = true; drawItems(); };
  $('addItems').onclick = function () { var c = $('catBox'); c.hidden = !c.hidden; this.setAttribute('aria-expanded', !c.hidden); this.textContent = c.hidden ? '+ Add items' : 'Done adding'; if (!c.hidden) $('itemFind').focus({ preventScroll: true }); };
  function drawPresets() {
    var b = $('presets'); b.innerHTML = '';
    Object.keys(INV.presets).forEach(function (k) { var c = el('button', 'chip' + (st.preset === k ? ' on' : ''), INV.presets[k].t); c.type = 'button'; c.setAttribute('aria-pressed', st.preset === k); c.onclick = function () { usePreset(k); }; b.appendChild(c); });
  }
  function usePreset(k, quiet) { st.preset = k; st.items = Object.assign({}, INV.presets[k].items); st.other = []; drawPresets(); drawItems(); if (!quiet) refresh(); }

  function shrink(file) {
    return new Promise(function (ok, no) {
      var u = URL.createObjectURL(file), im = new Image();
      im.onerror = function () { URL.revokeObjectURL(u); no(); };
      im.onload = function () { var s = Math.min(1, 1400 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * s); c.height = Math.round(im.naturalHeight * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', .8)); };
      im.src = u;
    });
  }
  function drawThumbs() {
    var t = $('thumbs'); t.innerHTML = '';
    st.photos.forEach(function (p, i) { var d = el('div'), im = el('img'), x = el('button', null, '×'); im.src = p; im.alt = 'Your photo ' + (i + 1); x.type = 'button'; x.setAttribute('aria-label', 'Remove photo ' + (i + 1)); x.onclick = function () { st.photos.splice(i, 1); drawThumbs(); if (st.photos.length) sendPhotos(); else { st.paths = []; msg(''); if (fam() === 'delivery') { st.ai = null; st.aiOk = false; dlvView(); } } }; d.appendChild(im); d.appendChild(x); t.appendChild(d); });
  }
  function addFiles(list) {
    var room = 4 - st.photos.length, f = [].slice.call(list, 0, room);
    if (!f.length) { if (list.length) msg('You can add up to 4 photos. Remove one first.', true); return; }
    Promise.all(f.map(function (x) { return shrink(x).catch(function () { return null; }); })).then(function (r) {
      var good = r.filter(Boolean); st.photos = st.photos.concat(good); drawThumbs();
      if (good.length) sendPhotos(); else msg('We couldn’t open that photo. Try a JPG or PNG.', true);
    });
  }
  var pseq = 0;
  function sendPhotos() {
    var my = ++pseq, f = fam(), dl = f === 'delivery'; $('drop').classList.add('busy'); msg(AI ? (dl ? 'Looking at your photo…' : 'Looking at your photos…') : 'Saving your photos…');
    var sized = aiSized();
    post('/estimate', { kind: f === 'move' || f === 'delivery' ? f : 'junk', photos: st.photos, ai: sized ? false : undefined }).then(function (j) {
      if (my !== pseq || f !== fam()) return;
      $('drop').classList.remove('busy');
      if (sized) { if (!j._ok) { msg(j.error || 'We couldn’t save that photo. Try another.', true); return; } st.paths = j.photo_paths || []; msg(st.sized ? '' : 'Photo added. Tap “Get my price” when you’re ready.'); if (st.sized) { st.sizeStale = true; paintSized(); } return; }
      if (!j._ok) { msg(j.error || 'We couldn’t read those photos. Pick your items below instead.', true); return; }
      st.paths = j.photo_paths || [];
      if (dl) { useAi(j); return; }
      if (!j.ai) { msg('Photos saved for the crew. Now tap what’s in them to see your price.'); if ($('catBox').hidden) $('addItems').click(); return; }
      if (!j.usable) { msg('We couldn’t tell what to take from that. Try a wider photo, or add items below.', true); return; }
      st.items = j.items; st.other = j.other || []; st.preset = null; drawPresets(); drawItems(); refresh();
      var n = Object.keys(j.items).reduce(function (a, k) { return a + j.items[k]; }, 0) + st.other.reduce(function (a, o) { return a + o.qty; }, 0);
      msg((j.not_allowed && j.not_allowed.length ? 'We can’t take: ' + j.not_allowed.join(', ') + '. ' : '') + 'We found ' + n + ' thing' + (n === 1 ? '' : 's') + '. Check the list and fix anything we missed.' + (j.confidence === 'low' ? ' Part of the pile is hard to see, so another angle will help.' : ''), j.confidence === 'low' || (j.not_allowed || []).length > 0);
    });
  }
  $('files').addEventListener('change', function () { addFiles(this.files); this.value = ''; });
  ['dragover', 'dragleave', 'drop'].forEach(function (n) { $('drop').addEventListener(n, function (e) { e.preventDefault(); this.classList.toggle('over', n === 'dragover'); if (n === 'drop') addFiles(e.dataTransfer.files); }); });

  // ---- stops and access --------------------------------------------------
  st.stopNotes = []; st.stopItems = [];
  // Everything they need, listed by address, so one truck is sized for the whole trip
  function stopText() {
    var t = $('szText').value.trim(), real = st.stops.map(function (x, i) { return [x.trim(), (st.stopItems[i] || '').trim()]; }).filter(function (p) { return p[0].length > 5; });
    return real.some(function (p) { return p[1]; }) ? ['Stop 1: ' + t].concat(real.map(function (p, i) { return 'Stop ' + (i + 2) + ': ' + (p[1] || 'not said'); })).join('\n') : t;
  }
  function stopStale() { if (st.sized && !st.sizeStale) { st.sizeStale = true; paintSized(); } }
  function drawStops() {
    var box = $('stops'), f = fam(); box.innerHTML = '';
    st.stops.forEach(function (v, i) {
      var d = el('div', 'stop'), l = el('label', null, (f === 'junk' ? 'Pickup ' : 'Stop ') + (i + 2)), n = el('input'), x = el('button', 'x', '×');
      n.placeholder = 'Street, city, ZIP'; n.value = v; n.autocomplete = 'off'; n.oninput = function () { st.stops[i] = n.value; refreshSoon(); }; n.onchange = refresh;
      x.type = 'button'; x.setAttribute('aria-label', 'Remove stop ' + (i + 2)); x.onclick = function () { st.stops.splice(i, 1); st.stopNotes.splice(i, 1); if ((st.stopItems.splice(i, 1)[0] || '').trim()) stopStale(); drawStops(); refresh(); };
      var w = el('input'); w.placeholder = f === 'junk' ? 'What’s here? e.g. a couch, 3 boxes' : 'What do we pick up or drop off here?'; w.maxLength = 160; w.value = st.stopItems[i] || ''; w.style.marginTop = '8px'; w.setAttribute('aria-label', 'Items at stop ' + (i + 2)); w.oninput = function () { st.stopItems[i] = w.value; stopStale(); };
      var m = el('input'); m.placeholder = 'Unit, stairs, gate code (optional)'; m.maxLength = 70; m.value = st.stopNotes[i] || ''; m.style.marginTop = '8px'; m.setAttribute('aria-label', 'Notes for stop ' + (i + 2)); m.oninput = function () { st.stopNotes[i] = m.value; };
      l.appendChild(n); l.appendChild(w); l.appendChild(m); d.appendChild(l); d.appendChild(x); box.appendChild(d); if (typeof addrSuggest === 'function') addrSuggest(n);
    });
    $('addStop').textContent = f === 'junk' ? '+ Add another pickup address · from ' + money(STOP_CENTS) : '+ Add a stop';
    if (['junk', 'move', 'delivery'].indexOf(f) >= 0) $('addStop').hidden = st.stops.length >= MAX_STOPS;
  }
  $('addStop').onclick = function () { st.stops.push(''); drawStops(); var a = $('stops').querySelectorAll('.stop'); a[a.length - 1].querySelector('input').focus(); };
  // Deliveries: heaviest piece and longest side decide the vehicle (car only fits under 50 lb and under 4 ft).
  var LB = [[40, 'Under 50 lb'], [120, '50–150 lb'], [200, '150–250 lb'], [300, 'Over 250 lb']];
  var LEN = [[36, 'Under 4 ft'], [66, '4–6 ft'], [90, '6–8 ft'], [110, 'Over 8 ft']];
  // Deliveries are photo first: the AI fills in what it is, the weight and the length, and the customer confirms.
  // No photo, no AI, or a fix: the 4 questions show (st.dlvMode = 'manual').
  var LBMAX = [50, 150, 250, 1e9], LENMAX = [48, 72, 96, 1e9];
  var bucket = function (v, max) { for (var i = 0; i < max.length; i++) if (v <= max[i]) return i; return max.length - 1; };
  function dlvView() {
    var man = st.dlvMode === 'manual', ai = !!(st.ai && !man);
    $('dlvTop').hidden = !man; $('sizesT').hidden = !man; $('sizes').hidden = !man; $('dlvBox').hidden = !man;
    $('dlvAi').hidden = !ai; $('dlvManual').hidden = man || ai;
    photoText();
  }
  function useAi(j) {
    if (!j.ai || !j.usable) {
      st.ai = null; st.dlvMode = 'manual'; dlvView(); drawDlv();
      msg(!j.ai ? 'Photo saved for your driver. Answer these 4 quick questions so we send the right vehicle.' : 'We couldn’t tell what that is. Answer these 4 quick questions, or try a clearer photo.', !!j.ai);
      return;
    }
    st.ai = j; st.aiOk = false;
    $('dlvWhat').value = (j.count > 1 && !/^\d/.test(j.what) ? j.count + ' × ' : '') + j.what + (j.fragile ? ' (fragile)' : '');
    st.size = j.size; st.lb = j.heaviest_lb; st.len = j.longest_in;
    [].forEach.call($('sizes').children, function (x, i) { var l = CAT.services[st.svc].sizes || CAT.sizes.delivery; x.classList.toggle('on', l[i] && l[i].v === st.size); });
    drawDlv(); drawAi();
    msg((j.not_allowed && j.not_allowed.length ? 'We can’t carry: ' + j.not_allowed.join(', ') + '. ' : '') + (j.confidence === 'low' ? 'Photos can’t show weight, so check it. Tap “Fix something” if it’s off.' : ''), j.confidence === 'low' || (j.not_allowed || []).length > 0);
    dlvView(); refresh();
  }
  function drawAi() {
    var j = st.ai; if (!j) return;
    var ft = st.len >= 24 ? Math.round(st.len / 12 * 10) / 10 + ' ft' : st.len + '"';
    $('aiWhat').textContent = $('dlvWhat').value;
    $('aiFacts').textContent = 'About ' + st.lb + ' lb · about ' + ft + ' long' + '';
    $('aiOk').textContent = st.aiOk ? '✓ Confirmed' : 'Looks right'; $('aiOk').classList.toggle('on', !!st.aiOk);
  }
  $('aiOk').onclick = function () { st.aiOk = true; drawAi(); };
  $('aiFix').onclick = function () { st.dlvMode = 'manual'; dlvView(); drawDlv(); $('dlvWhat').focus(); };
  $('dlvManual').onclick = function () { st.dlvMode = 'manual'; dlvView(); drawDlv(); };
  function needPhoto() { return fam() === 'delivery' && (st.size !== 'small_item' || st.lb > 50 || st.len > 48); }
  function photoText() {
    if (fam() !== 'delivery') return;
    if (st.dlvMode !== 'manual' && !st.ai) { $('dropT').textContent = AI ? 'Snap a photo of it' : 'Add a photo of it'; $('dropS').textContent = AI ? 'We fill in what it is, the size and your price. Up to 4 photos.' : 'Your driver sees the size and condition before they come.'; return; }
    var need = needPhoto();
    $('dropT').textContent = st.ai ? 'Photos' : need ? 'Add a photo of it' : 'Add a photo (optional)';
    $('dropS').textContent = st.ai ? 'Add another angle if you like.' : need ? 'Needed for big items. Your driver sees the size and condition before they come.' : 'Shows your driver exactly what they’re picking up.';
  }
  function drawDlv() {
    [['dlvLb', LB, 'lb'], ['dlvLen', LEN, 'len']].forEach(function (x) {
      var box = $(x[0]); box.innerHTML = '';
      var max = x[2] === 'lb' ? LBMAX : LENMAX;
      x[1].forEach(function (o, i) { var on = !!st[x[2]] && bucket(st[x[2]], max) === i, b = el('button', 'chip' + (on ? ' on' : ''), o[1]); b.type = 'button'; b.setAttribute('aria-pressed', on); b.onclick = function () { st[x[2]] = o[0]; drawDlv(); drawAi(); refresh(); }; box.appendChild(b); });
    });
    photoText();
  }
  function drawAccess(box) {
    var a = st.access[box.dataset.end]; box.innerHTML = '';
    [['ground', 'Ground floor'], ['elevator', 'Elevator'], ['stairs', 'Stairs']].forEach(function (o) { var b = el('button', 'chip' + (a.how === o[0] ? ' on' : ''), o[1]); b.type = 'button'; b.setAttribute('aria-pressed', a.how === o[0]); b.onclick = function () { a.how = o[0]; drawAccess(box); refresh(); }; box.appendChild(b); });
    if (a.how === 'stairs') { var s = row('flights', a.flights, function (n) { a.flights = Math.max(1, Math.min(6, n)); drawAccess(box); refresh(); }).lastChild; s.appendChild(el('small', null, a.flights === 1 ? 'flight' : 'flights')); box.appendChild(s); }
  }


  // ---- AI sizing ----------------------------------------------------------
  var SZ_PH = { delivery: 'e.g. a 3-seat couch and 2 boxes, 2nd floor, it comes apart', move: 'e.g. 1 bedroom: queen bed, couch, dresser, about 20 boxes, 2nd floor', labor: 'e.g. load a 15 ft U-Haul: 1 bedroom apartment, ground floor', junk: 'e.g. old couch, a mattress and about 10 bags in the garage', task: 'e.g. mount a 65" and a 75" TV on drywall' };
  function sizeView() {
    var on = aiSized(), f = fam();
    $('szBox').hidden = $('szGo').hidden = !on;
    if (!on) { $('szCard').hidden = true; return; }
    $('sizeTitle').textContent = 'Tell us about the job';
    $('szText').placeholder = SZ_PH[f] || 'Tell us what you need';
    // no size picking: the AI does it
    ['sizes', 'sizesT', 'dlvTop', 'dlvAi', 'dlvManual', 'dlvBox', 'picked', 'addItems', 'catBox', 'presetBox', 'preSum'].forEach(function (id) { if ($(id)) $(id).hidden = true; });
    $('estBox').hidden = false;
    $('dropT').textContent = 'Add photos (best price)'; $('dropS').textContent = 'Up to 4. The more we can see, the more exact your price.';
    $('itemsT').textContent = 'Anything else we should know? (optional)';
    paintSized();
  }
  function paintSized() {
    var r = st.sized, go = $('szGo');
    go.classList.toggle('stale', !!(r && st.sizeStale));
    go.textContent = !r ? 'Get my price' : st.sizeStale ? 'Check again with what you added' : 'Check again';
    go.hidden = !aiSized() || !!(r && !st.sizeStale);
    $('szCard').hidden = !r;
    if (!r) return;
    $('szWhat').textContent = r.summary || 'We sized your job.';
    var facts = [r.size_label];
    if (r.heaviest_lb) facts.push('about ' + r.heaviest_lb + ' lb');
    $('szFacts').textContent = facts.filter(Boolean).join(' · ');
    var ask = r.question || (r.wants_photo ? 'A photo would make this price more exact.' : '');
    $('szAsk').hidden = !ask; $('szAsk').textContent = ask ? '👉 ' + ask : '';
    var warn = [r.wrong_service ? 'This sounds like ' + r.wrong_service + '. You can pick that service in step 1.' : '', r.not_allowed && r.not_allowed.length ? 'We can’t take: ' + r.not_allowed.join(', ') + '.' : ''].filter(Boolean).join(' ');
    $('szWarn').hidden = !warn; $('szWarn').textContent = warn;
  }
  var szSeq = 0;
  function sizeUp() {
    var text = $('szText').value.trim();
    if (!text && !st.paths.length) { msg(st.photos.length ? 'Your photos are still saving. Try again in a second.' : 'Tell us what you need, or add a photo.', true); $('szText').focus(); return; }
    var my = ++szSeq, go = $('szGo'); go.disabled = true; go.hidden = false; msg('');
    // Dec 25: show progress while the AI reads the job (about 10 seconds), so it doesn't look stuck
    var steps = ['Reading what you wrote…'].concat(st.paths.length ? ['Looking at your photos…'] : [], ['Listing the items…', 'Picking the right crew…', 'Working out your price…', 'Almost there…']);
    var k = 0, t0 = Date.now(); go.classList.add('working'); go.textContent = steps[0]; go.style.setProperty('--p', '4%');
    var tick = setInterval(function () { var pc = Math.min(94, Math.round(100 * (1 - Math.exp(-(Date.now() - t0) / 5000)))); go.style.setProperty('--p', pc + '%'); var n = Math.min(steps.length - 1, Math.floor((Date.now() - t0) / 2200)); if (n !== k) { k = n; go.textContent = steps[k]; } }, 200);
    var done = function () { clearInterval(tick); go.classList.remove('working'); go.style.removeProperty('--p'); };
    post('/size-up', { service: st.svc, text: stopText(), photo_paths: st.paths, access: st.access }).then(function (j) {
      if (my !== szSeq) return; done(); go.disabled = false;
      if (!j._ok || !j.token) { msg(j.error && j.error !== 'off' ? j.error : 'We couldn’t check that right now. Try again in a minute.', true); paintSized(); return; }
      st.sized = j; st.sizeTok = j.token; st.sizeStale = false; st.size = j.size;
      if (fam() === 'delivery') { st.lb = j.heaviest_lb; st.len = j.longest_in; }
      paintSized(); drawTruck(); refresh();
    });
  }
  $('szGo').onclick = sizeUp;
  $('szFix').onclick = function () { st.sizeStale = true; paintSized(); $('szText').focus(); };
  $('szText').addEventListener('input', function () { if (st.sized && !st.sizeStale) { st.sizeStale = true; paintSized(); } });

  // ---- quote ------------------------------------------------------------
  function body() {
    var f = fam();
    return {
      service: st.svc, size: st.size, speed: st.speed, size_token: aiSized() ? st.sizeTok || undefined : undefined,
      scheduled_for: st.speed === 'scheduled' && winStart(st.win) ? winStart(st.win).toISOString() : null, window_label: st.speed === 'scheduled' ? winLabel() : '',
      items: usesItems() ? st.items : undefined, other: usesItems() ? st.other : undefined, photo_paths: usesItems() || f === 'delivery' || aiSized() ? st.paths : undefined,
      stop_addresses: st.stops.map(function (x) { return x.trim(); }).filter(function (x) { return x.length > 5; }), stop_notes: st.stops.map(function (x, i) { return [x.trim(), [(st.stopItems[i] || '').trim(), (st.stopNotes[i] || '').trim()].filter(Boolean).join('. ')]; }).filter(function (p) { return p[0].length > 5; }).map(function (p) { return p[1]; }), access: f === 'move' || f === 'delivery' || f === 'labor' ? st.access : undefined, weight_lbs: f === 'delivery' ? st.lb || 0 : undefined, longest_in: f === 'delivery' ? st.len || 0 : undefined,
      pickup_address: $('pickup').value.trim(), dropoff_address: (f === 'junk' || f === 'labor' || f === 'task') ? '' : $('dropoff').value.trim(),
      stairs: st.stairs, heavy: st.heavy, addons: st.addons, repeat: st.svc === 'recurring-pickup' ? st.repeat || 'weekly' : undefined,
      item_total_cents: Math.round((+$('itemTotal').value || 0) * 100),
    };
  }
  function post(path, b) {
    return fetch(API + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j._ok = r.ok; return j; }); })
      .catch(function () { return { _ok: false, error: 'Couldn’t reach Hermzo. Check your connection and try again.' }; });
  }
  var timer = null, seq = 0;
  function refreshSoon() { clearTimeout(timer); timer = setTimeout(refresh, 450); }
  function refresh() {
    var b = body(), f = fam();
    if (!b.service) { st.quote = null; paint(null, null); return; }
    var one = f === 'junk' || f === 'labor' || f === 'task';
    if (b.pickup_address.length < 6 || (!one && b.dropoff_address.length < 6)) { b.pickup_address = ''; b.dropoff_address = ''; }
    if (st.speed === 'scheduled' && !b.scheduled_for) b.speed_hold = 1;
    if (b.speed_hold) { b.pickup_address = ''; b.dropoff_address = ''; }
    var my = ++seq;
    $('card').classList.add('loading');
    post('/quote', b).then(function (j) {
      if (my !== seq) return;
      $('card').classList.remove('loading');
      if (j.need_size) { st.quote = null; paint(null, null); $('pnote').textContent = 'Tell us about the job in step 2 and tap “Get my price”.'; return; }
      if (!j._ok || !j.quote || !j.quote.service) { st.quote = null; paint(null, j.error || 'Something went wrong. Try again.'); return; }
      st.quote = j; paint(j, null); drawTruck(); if (aiSized()) paintSized();
    });
  }
  ['pickup', 'dropoff', 'itemTotal'].forEach(function (id) { $(id).addEventListener('input', refreshSoon); $(id).addEventListener('change', refresh); });

  // Address suggestions while they type (like Sudgo and Uber). Server: GET /hermzo/places (Geoapify or Census + OpenStreetMap).
  // Only suggestions that match the typed house number and street start are shown, so a half-typed address never
  // offers a different street.
  function addrSuggest(inp) {
    if (!inp || inp._ac) return; inp._ac = true; inp.setAttribute('autocomplete', 'off');
    var box = document.createElement('div'); box.className = 'ac-list'; box.hidden = true; box.setAttribute('role', 'listbox');
    inp.insertAdjacentElement('afterend', box);
    var t = null, seq = 0, items = [], on = -1;
    var norm = function (x) { return String(x || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(); };
    function close() { box.hidden = true; on = -1; }
    function pick(p) { inp.value = p.address; close(); inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); }
    function draw() {
      box.innerHTML = '';
      items.forEach(function (p, i) { var b = document.createElement('button'); b.type = 'button'; b.className = 'ac-item' + (i === on ? ' on' : ''); b.setAttribute('role', 'option');
        b.innerHTML = '<b></b><span></span>'; b.firstChild.textContent = p.main; b.lastChild.textContent = p.sub || '';
        b.addEventListener('mousedown', function (e) { e.preventDefault(); pick(p); }); box.appendChild(b); });
      box.style.left = inp.offsetLeft + 'px'; box.style.right = 'auto'; box.style.width = inp.offsetWidth + 'px';
      box.hidden = !items.length;
    }
    inp.addEventListener('input', function (e) {
      if (!e.isTrusted) return; clearTimeout(t); var q = inp.value.trim();
      if (q.length < 5) { close(); return; }
      t = setTimeout(function () {
        var my = ++seq, typed = norm(q).split(' ');
        fetch(API + '/places?q=' + encodeURIComponent(q)).then(function (r) { return r.json(); }).then(function (j) {
          if (my !== seq) return;
          items = (j.places || []).filter(function (p) { var m = norm(p.address);
            return typed.slice(0, 2).every(function (w) { return !w || m.split(' ').some(function (x) { return x.indexOf(w) === 0; }); }); }).slice(0, 5);
          on = -1; draw();
        }).catch(close);
      }, 250);
    });
    inp.addEventListener('keydown', function (e) {
      if (box.hidden) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); on = (on + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length; draw(); }
      else if (e.key === 'Enter' && on >= 0) { e.preventDefault(); pick(items[on]); }
      else if (e.key === 'Escape') close();
    });
    inp.addEventListener('blur', function () { setTimeout(close, 150); });
  }
  addrSuggest($('pickup')); addrSuggest($('dropoff'));

  // Request-only until drivers and the apps are live: the server says so in every quote.
  var REQ_ONLY = true;
  var INCLUDED = {
    delivery: ['Loading, the drive and unloading', 'Blankets and straps for your items', 'Photos at pickup and drop-off', 'Live tracking the whole way'],
    move: ['Truck, crew, blankets and dollies', 'Loading, the drive and unloading', 'Furniture placed in the right rooms', 'Live tracking and text updates'],
    labor: ['Movers with dollies and straps', 'Loading or unloading your truck', 'Furniture placed where you want it'],
    junk: ['Loading from anywhere on your property', 'Dump and recycling fees', 'Donating what’s still good', 'A quick sweep-up after'],
    task: ['A pro with their own tools', 'Hardware for normal installs', 'Cleanup and packaging hauled off'],
    shop: ['Shopping your list', 'Delivery to your door', 'Receipt photo, shelf prices'],
  };
  // Dec 22 (owner): ASAP shows but can't be picked until it's launched in that city for that vehicle.
  function paintAsap(live, city) {
    var b = document.querySelector('#speeds [data-speed="asap"]'); if (!b) return;
    b.disabled = !live; b.classList.toggle('soon', !live);
    $('asapNote').textContent = live ? 'First open time' : city ? 'Coming soon to ' + String(city).split(',')[0] : 'Coming soon to your city';
    if (!live && st.speed === 'asap') { var m = document.querySelector('#speeds [data-part="morning"]'); if (m) m.click(); }
  }
  function fineText() {
    var inc = INCLUDED[fam()] || [];
    $('incl').hidden = !inc.length; $('inclL').innerHTML = ''; inc.forEach(function (t) { $('inclL').appendChild(el('li', null, '✓ ' + t)); });
    var f = fam();
    $('fine').textContent = f === 'shop' ? 'Shop for Me is charged after shopping: shelf prices from the receipt plus the fees shown. We text you to confirm first.'
      : REQ_ONLY ? 'No charge now. Send your request and we’ll text or email you to confirm the time and final price before anything is booked.'
      : 'Secure card checkout. Crews see their pay before every job, plus 100% of tips.';
  }
  function paint(j, err) {
    $('err').textContent = err || '';
    $('bookBtn').disabled = !j || !!j.preview;
    $('mTotal').textContent = j ? money(j.quote.total_cents) : '—'; $('mBtn').textContent = j && !j.preview ? (REQ_ONLY ? 'Send request' : 'Book now') : 'Continue';
    $('lines').innerHTML = '';
    if (!j) {
      $('total').textContent = '—'; $('sVeh').textContent = '—';
      var f = fam();
      $('pnote').textContent = err ? '' : !st.svc ? 'Pick a service to see your price.' : (f === 'junk' || f === 'labor' || f === 'task') ? 'Getting your price…' : 'Getting your price…';
      $('bookBtn').textContent = REQ_ONLY ? 'Send request' : 'Book now';
      return;
    }
    var q = j.quote;
    $('total').textContent = money(q.total_cents);
    var e = q.estimate, late = st.speed === 'scheduled' && !winStart(st.win), fm = fam(), far = fm === 'move' || fm === 'delivery' || fm === 'shop';
    if (j.preview) $('pnote').textContent = late ? 'Pick an arrival window.' : far ? 'Plus miles. Add both addresses for the full price.' : 'Add the address to send your request.';
    else if (e && e.low_cents) $('pnote').textContent = j.city_name + ' · ' + q.miles + ' mi · most jobs like this land between ' + money(Math.round(e.low_cents / 500) * 500) + ' and ' + money(Math.round(e.high_cents / 500) * 500);
    else $('pnote').textContent = j.city_name + (q.miles ? ' · ' + q.miles + ' mi' : '') + (q.pay_later ? ' · fees only, items at shelf price' : '');
    $('sVeh').textContent = (q.crew_size > 1 ? q.crew_size + ' pros' : (q.crew_size === 1 ? '1 pro' : 'Matched to your job')); // Dec 27 (owner): don't show the vehicle; the price is for the job
    paintAsap(j.preview ? null : !!j.asap_live, j.city_name);
    $('sSizeR').hidden = !(aiSized() && st.sized); if (st.sized) $('sSize').textContent = st.sized.size_label;
    q.lines.forEach(function (l) { var li = el('li'); li.appendChild(el('span', null, l.label)); li.appendChild(el('span', null, l.cents ? money(l.cents) : '')); $('lines').appendChild(li); });
    $('mNote').textContent = j.preview && far ? 'Before miles' : 'Your price';
    if (j.request_only !== undefined) REQ_ONLY = !!j.request_only;
    $('bookBtn').textContent = q.pay_later ? 'Send my order' : REQ_ONLY ? 'Send request · est. ' + money(q.total_cents) : 'Book & pay ' + money(q.total_cents);
    fineText();
    if (fam() === 'delivery' && !aiSized()) drawAi();
  }

  // ---- book -------------------------------------------------------------
  // Dec 29, 2026: promo / referral code. Checked here for a preview; the server works the discount out again at booking.
  (function () {
    var open = $('promoOpen'), row = $('promoRow'), msg = $('promoMsg'), inp = $('promo');
    if (!open || !row) return;
    try { var pc = new URLSearchParams(location.search).get('promo') || new URLSearchParams(location.search).get('ref'); if (pc) { inp.value = pc.toUpperCase().slice(0, 20); row.hidden = false; row.style.display = 'flex'; open.hidden = true; msg.textContent = 'Code added. It comes off at checkout.'; } } catch (e) {}
    open.addEventListener('click', function () { row.hidden = false; row.style.display = 'flex'; open.hidden = true; inp.focus(); });
    $('promoApply').addEventListener('click', function () {
      var code = inp.value.trim(); if (!code) { msg.textContent = 'Enter your code.'; return; }
      var q = st.quote && st.quote.quote;
      msg.style.color = ''; msg.textContent = 'Checking…';
      post('/promo/check', { code: code, email: $('email').value.trim(), phone: $('phone').value.trim(), total_cents: q ? q.total_cents : 0, driver_pay_cents: q ? q.driver_pay_cents : 0, second_pay_cents: q ? q.second_pay_cents : 0 }).then(function (j) {
        if (!j._ok) { msg.style.color = '#F43F5E'; msg.textContent = j.error || 'That code didn’t work.'; return; }
        msg.style.color = '#16a34a';
        msg.textContent = '✓ ' + j.label + (j.off_cents ? ' · −$' + (j.off_cents / 100).toFixed(2) + ' (new total $' + (j.total_after_cents / 100).toFixed(2) + ')' : ' · comes off at checkout');
      });
    });
  })();
  $('bookBtn').addEventListener('click', function () {
    var b = body();
    var notes = $('notes').value.trim(), store = $('store').value.trim();
    Object.assign(b, {
      item_description: (aiSized() ? [stopText(), $('items').value.trim()] : [fam() === 'delivery' ? $('dlvWhat').value.trim() : '', $('items').value.trim()]).filter(Boolean).join('\n'), customer_name: $('name').value.trim(), customer_phone: $('phone').value.trim(),
      customer_email: $('email').value.trim(), pickup_notes: [store && fam() === 'shop' ? 'Store: ' + store : '', notes].filter(Boolean).join(' · '),
      agree: $('agree').checked, sms_ok: $('smsOk').checked, website: $('website').value,
      promo_code: ($('promo') && $('promo').value.trim()) || undefined, // Dec 29: promo / referral code
      source_info: window.hzSource ? window.hzSource() || undefined : undefined, // Dec 29: where they first came from (chat.js)
      ai_guess: fam() === 'delivery' && st.ai ? { what: st.ai.what, heaviest_lb: st.ai.heaviest_lb, longest_in: st.ai.longest_in, size: st.ai.size, confidence: st.ai.confidence, changed: st.dlvMode === 'manual' } : undefined,
    });
    var err = aiSized() ? (!st.sizeTok ? 'Tell us about the job and tap “Get my price” (step 2).' : st.sizeStale ? 'You changed what you need. Tap “Check again” in step 2 so your price matches.' : '') : '';
    if (!err && aiSized()) err = !b.customer_name ? 'Enter your name.' : b.customer_phone.replace(/\D/g, '').length < 10 ? 'Enter a 10-digit mobile number.' : !/^\S+@\S+\.\S+$/.test(b.customer_email) ? 'Enter your email. Your price, pay link and updates go there.' : !b.agree ? 'Please agree to the Terms.' : '';
    else if (!err) err = fam() === 'delivery' && !$('dlvWhat').value.trim() && !st.photos.length ? 'Snap a photo of what we’re delivering, or answer the 4 questions (step 2).' : fam() === 'delivery' && st.ai && st.dlvMode !== 'manual' && !st.aiOk ? 'Check what we read from your photo and tap “Looks right” (step 2).' : fam() === 'delivery' && !$('dlvWhat').value.trim() ? 'Tell us what we’re delivering (step 2).' : fam() === 'delivery' && (!st.lb || !st.len) ? 'Pick how heavy and how long the biggest item is (step 2), so we send the right vehicle.' : needPhoto() && !st.paths.length ? (st.photos.length ? 'Your photo is still uploading. Try again in a second.' : 'Add a photo of the item (step 2). We need one for big items.') : !b.item_description && !hasItems() ? 'Tell us what you need in step 5.' : !b.customer_name ? 'Enter your name.' : b.customer_phone.replace(/\D/g, '').length < 10 ? 'Enter a 10-digit mobile number.' : !/^\S+@\S+\.\S+$/.test(b.customer_email) ? 'Enter your email. Your price, pay link and updates go there.' : !b.agree ? 'Please agree to the Terms.' : '';
    if (err) { $('err').textContent = err; $('card').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    $('err').textContent = ''; $('bookBtn').disabled = true; $('bookBtn').textContent = REQ_ONLY ? 'Sending…' : 'Booking…';
    post('/book', b).then(function (j) {
      $('bookBtn').disabled = false; paint(st.quote, null);
      if (!j._ok) { $('err').textContent = j.error || 'Something went wrong.'; return; }
      if (j.checkout_url) { location.href = j.checkout_url; return; }
      $('done').hidden = false; $('bookBtn').hidden = true; $('mbar').hidden = true;
      $('doneText').textContent = 'Request HZ-' + j.code + ' is in. No charge yet — we’ll text or email you to confirm a time.';
      $('trackLink').href = j.track_url;
      $('done').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });

  // Phone bar: goes to the next thing that's missing, then sends.
  $('mBtn').addEventListener('click', function () {
    var one = ['junk', 'labor', 'task'].indexOf(fam()) >= 0;
    var miss = $('pickup').value.trim().length < 6 ? 'stepWhere' : !one && $('dropoff').value.trim().length < 6 ? 'stepWhere' : st.speed === 'scheduled' && !winStart(st.win) ? 'stepWhen' : !$('name').value.trim() || $('phone').value.replace(/\D/g, '').length < 10 || !$('agree').checked ? 'stepYou' : null;
    if (aiSized() && (!st.sizeTok || st.sizeStale)) miss = 'stepSize';
    else if (fam() === 'delivery' && (!$('dlvWhat').value.trim() || !st.lb || !st.len || (needPhoto() && !st.paths.length) || (st.ai && st.dlvMode !== 'manual' && !st.aiOk))) miss = 'stepSize';
    if (!st.looked && $('stepSize').getBoundingClientRect().top > innerHeight * .5) { st.looked = 1; miss = 'stepSize'; }
    if (miss) { var s = $(miss), top = s.getBoundingClientRect().top; if (Math.abs(top - 80) < 12) { var e = [].filter.call(s.querySelectorAll('input:not(.hp)'), function (x) { return x.type === 'checkbox' ? !x.checked : !x.value && x.offsetParent; })[0]; if (e) e.focus(); } else window.scrollTo({ top: top + scrollY - 80, behavior: 'smooth' }); return; }
    $('bookBtn').click();
  });

  // ---- deep links: /book/?service=junk-removal&city=houston (old ?cat= links go to the business page)
  var qs = new URLSearchParams(location.search);
  if (qs.get('cat')) { location.replace('/book/business/' + location.search); return; }
  var want = qs.get('service');
  var store = qs.get('store');
  if (store) { $('store').value = store; if (!want) want = 'store-pickup-delivery'; $('notes').value = $('notes').value || ('Store: ' + store); }
  // Shop for Me links open it right away; if the server says it's off here, the services answer moves them to store pickup.
  if (want === 'small-move') want = 'small-moves';
  // Texas links to a paused move open loading help instead.
  var tx = AREAS.some(function (a) { return a.st === 'TX' && a.v === shop.area; });
  fetch(API + '/services').then(function (r) { return r.json(); }).then(function (j) { if (tx && qs.get('city') && st.svc === want && (j.tx_paused || []).indexOf(want) >= 0) { pickGroup('move'); pickService('moving-labor'); } }).catch(function () {});
  // Dec 29: Hermzo AI booking links can carry the addresses (?from=&to=)
  try { if (qs.get('from') && $('pickup') && !$('pickup').value) $('pickup').value = qs.get('from').slice(0, 200); if (qs.get('to') && $('dropoff') && !$('dropoff').value) $('dropoff').value = qs.get('to').slice(0, 200); } catch (e) {}
  var wg = qs.get('group'); if (!want && wg && GROUPS[wg]) pickGroup(wg);
  if (want && CAT.services[want]) {
    var g = Object.keys(GROUPS).filter(function (x) { return GROUPS[x].indexOf(want) >= 0; })[0];
    pickGroup(g); pickService(want);
    var wz = qs.get('size'); if (wz && (CAT.services[want].sizes || []).some(function (x) { return x.v === wz; })) { st.size = wz; pickService(want, true); }
  }
})();
