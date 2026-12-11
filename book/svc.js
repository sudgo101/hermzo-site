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
    delivery: ['furniture-delivery', 'delivery-haul-away', 'furniture-assembly', 'store-pickup-delivery', 'marketplace-pickup', 'furniture-movers', 'gym-equipment-movers', 'building-materials-delivery', 'returns-pickup', 'gift-delivery', 'luggage-delivery', 'bike-delivery', 'seller-delivery', 'event-rental-delivery', 'retail-store-delivery', 'business-delivery'],
    shop: ['shop-for-me', 'grocery-delivery', 'costco-delivery', 'pharmacy-delivery', 'pet-supply-delivery', 'water-delivery', 'moving-supplies-delivery', 'storm-prep-delivery', 'senior-errands', 'airbnb-restocking'],
    move: ['small-moves', 'move-out-package', 'storage-unit-movers', 'senior-movers', 'college-movers', 'piano-movers', 'office-movers', 'home-staging-movers', 'moving-labor', 'heavy-lifting', 'packing-help'],
    junk: ['junk-removal', 'couch-removal', 'mattress-disposal', 'appliance-removal', 'furniture-removal', 'electronics-disposal', 'trash-pickup', 'christmas-tree-removal', 'heavy-item-removal', 'fixture-removal', 'outdoor-removal', 'scrap-metal-pickup', 'pallet-pickup', 'garage-cleanout', 'estate-cleanout', 'yard-waste-removal', 'storm-debris-removal', 'carpet-removal', 'box-haul-away', 'construction-debris-removal', 'property-cleanouts', 'donation-pickup'],
  };
  var SHORT = {
    'furniture-delivery': 'Furniture & appliances', 'store-pickup-delivery': 'Store pickup', 'marketplace-pickup': 'Marketplace pickup', 'furniture-movers': 'Move one item',
    'building-materials-delivery': 'Building materials', 'returns-pickup': 'Returns', 'business-delivery': 'Courier', 'shop-for-me': 'Any store', 'grocery-delivery': 'Groceries',
    'costco-delivery': "Costco & Sam's", 'small-moves': 'Apartment move', 'storage-unit-movers': 'Storage unit', 'office-movers': 'Office move', 'moving-labor': 'Movers only',
    'packing-help': 'Packing help', 'junk-removal': 'Junk removal', 'couch-removal': 'Couch', 'mattress-disposal': 'Mattress', 'appliance-removal': 'Appliance',
    'furniture-removal': 'Furniture', 'electronics-disposal': 'TVs & electronics', 'garage-cleanout': 'Garage cleanout', 'estate-cleanout': 'Estate cleanout',
    'yard-waste-removal': 'Yard waste', 'construction-debris-removal': 'Construction debris', 'property-cleanouts': 'Property cleanout', 'donation-pickup': 'Donation pickup',
    'furniture-assembly': 'Assembly only', 'delivery-haul-away': 'Deliver + take old one', 'gym-equipment-movers': 'Gym equipment', 'seller-delivery': "I'm the seller",
    'retail-store-delivery': 'For my store', 'event-rental-delivery': 'Event rentals', 'airbnb-restocking': 'Airbnb restock', 'college-movers': 'College / dorm',
    'home-staging-movers': 'Home staging', 'heavy-lifting': 'Move it inside my home', 'christmas-tree-removal': 'Christmas tree', 'heavy-item-removal': 'Hot tub, piano, safe',
    'outdoor-removal': 'Trampoline, playset, shed', 'box-haul-away': 'Cardboard boxes', 'carpet-removal': 'Carpet', 'storm-debris-removal': 'Storm debris',
    'gift-delivery': 'Gifts & flowers', 'trash-pickup': 'Trash bags', 'senior-movers': 'Senior / downsizing', 'senior-errands': 'Errands for seniors',
    'move-out-package': 'Move-out package', 'luggage-delivery': 'Luggage', 'bike-delivery': 'Bikes & e-bikes', 'pet-supply-delivery': 'Pet supplies',
    'water-delivery': 'Bottled water', 'storm-prep-delivery': 'Storm prep', 'moving-supplies-delivery': 'Moving boxes & supplies',
    'pharmacy-delivery': 'Pharmacy (OTC)', 'fixture-removal': 'Water heater, toilet, tub', 'piano-movers': 'Piano move', 'scrap-metal-pickup': 'Scrap metal', 'pallet-pickup': 'Pallets',
  };
  // Same lists as the server's hermzo/services.js; replaced by GET /services when it answers.
  var CAT = {
    sizes: {
      delivery: [{ v: 'small_item', t: 'Small item or a few boxes' }, { v: 'one_large', t: '1 large item (couch, dresser, TV)' }, { v: 'few_large', t: '2–3 large items' }, { v: 'room', t: 'A room of furniture' }],
      move: [{ v: 'few', t: 'A few items' }, { v: 'studio', t: 'Studio or dorm' }, { v: 'one_bed', t: '1 bedroom' }, { v: 'two_bed', t: '2 bedrooms' }, { v: 'storage_small', t: 'Storage unit 5x10' }, { v: 'storage_med', t: 'Storage unit 10x10' }, { v: 'storage_large', t: 'Storage unit 10x20' }, { v: 'office', t: 'Small office (up to 5 desks)' }],
      labor: [1, 2, 3, 4, 5, 6].map(function (h) { return { v: h + 'h', t: h + ' hour' + (h > 1 ? 's' : '') }; }),
      junk: [{ v: 'min', t: '1–2 items (minimum)' }, { v: 'quarter', t: '1/4 truck' }, { v: 'half', t: '1/2 truck' }, { v: 'three_q', t: '3/4 truck' }, { v: 'full', t: 'Full truck' }, { v: 'two_full', t: 'More than a truck (2 loads)' }],
    },
    addons: { haul_away: { label: 'Haul away the old one', cents: 5900, max: 3, desc: 'We take your old item away' }, assembly: { label: 'Basic assembly', cents: 4900, max: 5, desc: 'Beds, tables, desks' },
      boxes: { label: 'Take the empty boxes', cents: 2900, max: 1, desc: 'Boxes and packing paper hauled away after' },
      protection: { label: 'Damage protection', cents: 1499, max: 1, desc: 'We repair or pay up to $1,000 if our crew damages your things or home' },
      priority: { label: 'Priority dispatch', cents: 2500, max: 1, desc: 'Your job goes out first, with extra pay for the crew' } },
    services: {},
  };
  [['furniture-delivery', 'delivery', 'one_large', ['haul_away', 'assembly']], ['store-pickup-delivery', 'delivery', 'one_large', ['haul_away', 'assembly']], ['marketplace-pickup', 'delivery', 'one_large', ['assembly']],
   ['furniture-movers', 'delivery', 'one_large', ['assembly']], ['building-materials-delivery', 'delivery', 'one_large'], ['returns-pickup', 'delivery', 'small_item'], ['business-delivery', 'delivery', 'small_item'],
   ['shop-for-me', 'shop'], ['grocery-delivery', 'shop'], ['costco-delivery', 'shop'],
   ['small-moves', 'move', 'studio'], ['storage-unit-movers', 'move', 'storage_small'], ['office-movers', 'move', 'office'], ['moving-labor', 'labor', '2h'], ['packing-help', 'labor', '2h'],
   ['junk-removal', 'junk', 'min'], ['couch-removal', 'junk', 'min'], ['mattress-disposal', 'junk', 'min'], ['appliance-removal', 'junk', 'min'], ['furniture-removal', 'junk', 'min'], ['electronics-disposal', 'junk', 'min'],
   ['garage-cleanout', 'junk', 'quarter'], ['estate-cleanout', 'junk', 'half'], ['yard-waste-removal', 'junk', 'min'], ['construction-debris-removal', 'junk', 'quarter'], ['property-cleanouts', 'junk', 'quarter'], ['donation-pickup', 'junk', 'min'],
   ['delivery-haul-away', 'delivery', 'one_large', ['haul_away', 'assembly']], ['gym-equipment-movers', 'delivery', 'one_large', ['assembly']], ['seller-delivery', 'delivery', 'one_large'],
   ['retail-store-delivery', 'delivery', 'one_large', ['haul_away', 'assembly']], ['event-rental-delivery', 'delivery', 'room'], ['airbnb-restocking', 'shop'],
   ['gift-delivery', 'delivery', 'small_item'], ['luggage-delivery', 'delivery', 'small_item'], ['bike-delivery', 'delivery', 'one_large'], ['move-out-package', 'move', 'one_bed'],
   ['pet-supply-delivery', 'shop'], ['water-delivery', 'shop'], ['storm-prep-delivery', 'shop'], ['moving-supplies-delivery', 'shop'], ['senior-movers', 'move', 'one_bed'], ['senior-errands', 'shop'], ['pharmacy-delivery', 'shop'],
   ['college-movers', 'move', 'studio'], ['home-staging-movers', 'move', 'one_bed'], ['heavy-lifting', 'labor', '1h'], ['carpet-removal', 'junk', 'quarter'], ['storm-debris-removal', 'junk', 'half'],
  ].forEach(function (r) { CAT.services[r[0]] = { family: r[1], size: r[2] || null, addons: (r[3] || []).concat(r[1] === 'shop' ? [] : (r[1] === 'move' ? ['boxes'] : []).concat(['protection', 'priority'])) }; });
  // flat-priced services (their size lists arrive from the server)
  [['furniture-assembly', 'task', 'a_med', [{ v: 'a_small', t: '1 small item' }, { v: 'a_med', t: '1 medium item' }, { v: 'a_large', t: '1 large item' }, { v: 'a_few', t: '2–3 items' }, { v: 'a_many', t: '4–6 items' }]],
   ['christmas-tree-removal', 'junk', 't_one', [{ v: 't_one', t: 'Real Christmas tree' }, { v: 't_plus', t: 'Tree + boxes and packaging' }]],
   ['heavy-item-removal', 'junk', 'h_gym', [{ v: 'h_gym', t: 'Treadmill or gym machine' }, { v: 'h_safe', t: 'Safe (up to 500 lb)' }, { v: 'h_piano', t: 'Upright piano' }, { v: 'h_tub', t: 'Hot tub (we cut it up)' }]],
   ['outdoor-removal', 'junk', 'o_tramp', [{ v: 'o_tramp', t: 'Trampoline' }, { v: 'o_play', t: 'Swing set or playset' }, { v: 'o_pool', t: 'Above-ground pool' }, { v: 'o_shed', t: 'Small shed (up to 8x10)' }]],
   ['box-haul-away', 'junk', 'b_20', [{ v: 'b_20', t: 'Up to 20 boxes' }, { v: 'b_50', t: 'Up to 50 boxes' }, { v: 'b_load', t: 'A truckload' }]],
   ['trash-pickup', 'junk', 'g_5', [{ v: 'g_5', t: 'Up to 5 trash bags' }, { v: 'g_15', t: 'Up to 15 trash bags' }, { v: 'g_30', t: 'Up to 30 bags' }]],
   ['fixture-removal', 'junk', 'f_heater', [{ v: 'f_toilet', t: 'Toilet or sink' }, { v: 'f_heater', t: 'Water heater' }, { v: 'f_tub', t: 'Bathtub (already removed)' }, { v: 'f_bath', t: 'Bathroom remodel debris' }]],
   ['scrap-metal-pickup', 'junk', 's_small', [{ v: 's_small', t: 'Small pile' }, { v: 's_half', t: 'Half a truck' }, { v: 's_full', t: 'Full truck' }]],
   ['pallet-pickup', 'junk', 'p_10', [{ v: 'p_10', t: 'Up to 10 pallets' }, { v: 'p_25', t: 'Up to 25 pallets' }]],
   ['piano-movers', 'move', 'pm_ground', [{ v: 'pm_ground', t: 'Upright piano, ground floor' }, { v: 'pm_stairs', t: 'Upright piano with stairs' }]],
  ].forEach(function (r) { CAT.services[r[0]] = { family: r[1], size: r[2], sizes: r[3], addons: ['protection', 'priority'] }; });

  fetch(API + '/services').then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
    if (!j || !j.services) return;
    CAT.sizes = j.sizes; CAT.addons = j.addons;
    j.services.forEach(function (s) { CAT.services[s.slug] = { family: s.family, size: s.size, addons: s.addons, sizes: s.sizes, defaults: s.defaults || {}, asap_fee: s.asap_fee }; });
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
    var f = st.svc ? CAT.services[st.svc].family : '';
    var fill = FILL[st.size];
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
    $('truckSub').textContent = trips > 1 ? trips + ' full loads in a 16 ft box truck' : 'Fills about ' + pct + '% of the ' + name.toLowerCase().replace('16 ft ', '');
    imgs[0].alt = imgs[1].alt = name + ' loaded: ' + fill[1];
  }

  // ---- Shop for Me store picker: stores with live local stock online, by area ----
  var STORES = [{"name": "H-E-B", "cat": "Groceries", "url": "https://www.heb.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Central Market", "cat": "Groceries", "url": "https://www.centralmarket.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Kroger", "cat": "Groceries", "url": "https://www.kroger.com", "metros": ["houston", "dfw"], "how": "site", "note": "No Kroger stores in Austin", "alcohol": false}, {"name": "Walmart", "cat": "Everything", "url": "https://www.walmart.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Target", "cat": "Everything", "url": "https://www.target.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Whole Foods Market", "cat": "Groceries", "url": "https://www.wholefoodsmarket.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "Orders through Amazon", "alcohol": false}, {"name": "Tom Thumb", "cat": "Groceries", "url": "https://www.tomthumb.com", "metros": ["dfw"], "how": "site", "note": "", "alcohol": false}, {"name": "Randalls", "cat": "Groceries", "url": "https://www.randalls.com", "metros": ["houston", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Sprouts Farmers Market", "cat": "Groceries", "url": "https://shop.sprouts.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Aldi", "cat": "Groceries", "url": "https://www.aldi.us", "metros": ["houston", "dfw", "austin"], "how": "instacart", "note": "", "alcohol": false}, {"name": "Fiesta Mart", "cat": "Groceries", "url": "https://www.fiestamart.com", "metros": ["houston", "dfw", "austin"], "how": "instacart", "note": "", "alcohol": false}, {"name": "99 Ranch Market", "cat": "Groceries", "url": "https://www.99ranch.com", "metros": ["houston", "dfw", "austin"], "how": "instacart", "note": "Asian groceries", "alcohol": false}, {"name": "Sam's Club", "cat": "Warehouse club", "url": "https://www.samsclub.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "Membership needed", "alcohol": false}, {"name": "Costco", "cat": "Warehouse club", "url": "https://www.costco.com", "metros": ["houston", "dfw", "austin"], "how": "app", "note": "Stock search is in the Costco app; membership needed", "alcohol": false}, {"name": "The Home Depot", "cat": "Home & hardware", "url": "https://www.homedepot.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "Shows quantity and aisle", "alcohol": false}, {"name": "Lowe's", "cat": "Home & hardware", "url": "https://www.lowes.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "Shows quantity and aisle", "alcohol": false}, {"name": "Ace Hardware", "cat": "Home & hardware", "url": "https://www.acehardware.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Harbor Freight", "cat": "Home & hardware", "url": "https://www.harborfreight.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Tractor Supply", "cat": "Home & hardware", "url": "https://www.tractorsupply.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Floor & Decor", "cat": "Home & hardware", "url": "https://www.flooranddecor.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Sherwin-Williams", "cat": "Home & hardware", "url": "https://www.sherwin-williams.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "IKEA", "cat": "Furniture & home", "url": "https://www.ikea.com/us/en/", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "Houston, Frisco, Grand Prairie, Round Rock + small stores", "alcohol": false}, {"name": "At Home", "cat": "Furniture & home", "url": "https://www.athome.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Rooms To Go", "cat": "Furniture & home", "url": "https://www.roomstogo.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Ashley", "cat": "Furniture & home", "url": "https://www.ashleyfurniture.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Mattress Firm", "cat": "Furniture & home", "url": "https://www.mattressfirm.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "The Container Store", "cat": "Furniture & home", "url": "https://www.containerstore.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Best Buy", "cat": "Electronics", "url": "https://www.bestbuy.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Micro Center", "cat": "Electronics", "url": "https://www.microcenter.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "Houston, Dallas and Austin stores", "alcohol": false}, {"name": "Apple Store", "cat": "Electronics", "url": "https://www.apple.com/shop", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "GameStop", "cat": "Electronics", "url": "https://www.gamestop.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "CVS", "cat": "Pharmacy & health", "url": "https://www.cvs.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "Over-the-counter items only", "alcohol": false}, {"name": "Walgreens", "cat": "Pharmacy & health", "url": "https://www.walgreens.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "Over-the-counter items only", "alcohol": false}, {"name": "PetSmart", "cat": "Pets", "url": "https://www.petsmart.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Petco", "cat": "Pets", "url": "https://www.petco.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Academy Sports + Outdoors", "cat": "Sports & outdoors", "url": "https://www.academy.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Dick's Sporting Goods", "cat": "Sports & outdoors", "url": "https://www.dickssportinggoods.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Bass Pro Shops", "cat": "Sports & outdoors", "url": "https://www.basspro.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Ulta Beauty", "cat": "Beauty", "url": "https://www.ulta.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Sephora", "cat": "Beauty", "url": "https://www.sephora.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Kohl's", "cat": "Clothes & department", "url": "https://www.kohls.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Macy's", "cat": "Clothes & department", "url": "https://www.macys.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "JCPenney", "cat": "Clothes & department", "url": "https://www.jcpenney.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Dillard's", "cat": "Clothes & department", "url": "https://www.dillards.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Nordstrom", "cat": "Clothes & department", "url": "https://www.nordstrom.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Office Depot OfficeMax", "cat": "Office & school", "url": "https://www.officedepot.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Staples", "cat": "Office & school", "url": "https://www.staples.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Barnes & Noble", "cat": "Office & school", "url": "https://www.barnesandnoble.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Michaels", "cat": "Crafts & party", "url": "https://www.michaels.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "AutoZone", "cat": "Auto parts", "url": "https://www.autozone.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "O'Reilly Auto Parts", "cat": "Auto parts", "url": "https://www.oreillyauto.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Advance Auto Parts", "cat": "Auto parts", "url": "https://shop.advanceautoparts.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Spec's", "cat": "Wine & spirits", "url": "https://specsonline.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "21+ — needs an alcohol delivery permit first", "alcohol": true}, {"name": "Total Wine & More", "cat": "Wine & spirits", "url": "https://www.totalwine.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "21+ — needs an alcohol delivery permit first", "alcohol": true}, {"name": "Dollar General", "cat": "Everything", "url": "https://www.dollargeneral.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "Store pickup and delivery in the DG app", "alcohol": false}, {"name": "Trader Joe's", "cat": "Groceries", "url": "https://www.traderjoes.com", "metros": ["houston", "dfw", "austin"], "how": "prices", "note": "", "alcohol": false}, {"name": "H Mart", "cat": "Groceries", "url": "https://www.hmart.com", "metros": ["houston", "dfw", "austin"], "how": "prices", "note": "Asian groceries", "alcohol": false}, {"name": "Dollar Tree", "cat": "Everything", "url": "https://www.dollartree.com", "metros": ["houston", "dfw", "austin"], "how": "prices", "note": "", "alcohol": false}, {"name": "Five Below", "cat": "Everything", "url": "https://www.fivebelow.com", "metros": ["houston", "dfw", "austin"], "how": "prices", "note": "", "alcohol": false}, {"name": "Hobby Lobby", "cat": "Crafts & party", "url": "https://www.hobbylobby.com", "metros": ["houston", "dfw", "austin"], "how": "prices", "note": "", "alcohol": false}, {"name": "TJ Maxx", "cat": "Clothes & department", "url": "https://tjmaxx.tjx.com", "metros": ["houston", "dfw", "austin"], "how": "prices", "note": "Online items differ from what's in stores", "alcohol": false}, {"name": "Marshalls", "cat": "Clothes & department", "url": "https://www.marshalls.com", "metros": ["houston", "dfw", "austin"], "how": "prices", "note": "Online items differ from what's in stores", "alcohol": false}, {"name": "Half Price Books", "cat": "Office & school", "url": "https://www.hpb.com", "metros": ["houston", "dfw", "austin"], "how": "prices", "note": "", "alcohol": false}, {"name": "Grainger", "cat": "Construction & tools", "url": "https://www.grainger.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "Shows branch stock", "alcohol": false}, {"name": "Fastenal", "cat": "Construction & tools", "url": "https://www.fastenal.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "White Cap", "cat": "Construction & tools", "url": "https://www.whitecap.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "Contractor supply", "alcohol": false}, {"name": "Northern Tool + Equipment", "cat": "Construction & tools", "url": "https://www.northerntool.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "The Tile Shop", "cat": "Construction & tools", "url": "https://www.tileshop.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "NAPA Auto Parts", "cat": "Auto parts", "url": "https://www.napaonline.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Discount Tire", "cat": "Auto parts", "url": "https://www.discounttire.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "Tires in stock at each store", "alcohol": false}, {"name": "Batteries Plus", "cat": "Auto parts", "url": "https://www.batteriesplus.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Nebraska Furniture Mart", "cat": "Furniture & home", "url": "https://www.nfm.com", "metros": ["dfw"], "how": "site", "note": "The Colony (Dallas–Fort Worth)", "alcohol": false}, {"name": "Star Furniture", "cat": "Furniture & home", "url": "https://www.starfurniture.com", "metros": ["houston", "austin"], "how": "prices", "note": "", "alcohol": false}, {"name": "Gallery Furniture", "cat": "Furniture & home", "url": "https://www.galleryfurniture.com", "metros": ["houston"], "how": "prices", "note": "Houston only", "alcohol": false}, {"name": "Pottery Barn", "cat": "Furniture & home", "url": "https://www.potterybarn.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Crate & Barrel", "cat": "Furniture & home", "url": "https://www.crateandbarrel.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Williams Sonoma", "cat": "Furniture & home", "url": "https://www.williams-sonoma.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Sur La Table", "cat": "Furniture & home", "url": "https://www.surlatable.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Old Navy", "cat": "Clothes & department", "url": "https://oldnavy.gap.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Gap", "cat": "Clothes & department", "url": "https://www.gap.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Nike", "cat": "Clothes & department", "url": "https://www.nike.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Foot Locker", "cat": "Clothes & department", "url": "https://www.footlocker.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "H&M", "cat": "Clothes & department", "url": "https://www2.hm.com/en_us", "metros": ["houston", "dfw", "austin"], "how": "prices", "note": "", "alcohol": false}, {"name": "Pet Supplies Plus", "cat": "Pets", "url": "https://www.petsuppliesplus.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Leslie's Pool Supplies", "cat": "Pool & garden", "url": "https://lesliespool.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "Guitar Center", "cat": "Music", "url": "https://www.guitarcenter.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "", "alcohol": false}, {"name": "7-Eleven", "cat": "Everything", "url": "https://www.7-eleven.com", "metros": ["houston", "dfw", "austin"], "how": "site", "note": "Orders through the 7NOW app", "alcohol": false}, {"name": "Meal Proz", "cat": "Meal prep", "url": "https://www.google.com/maps/search/Meal+Proz", "metros": ["austin"], "how": "menu", "note": "Austin area (4 Central Texas shops)", "alcohol": false}, {"name": "Icon Meals", "cat": "Meal prep", "url": "https://iconmeals.com", "metros": ["dfw"], "how": "menu", "note": "Dallas-based", "alcohol": false}, {"name": "Whataburger", "cat": "Restaurants", "url": "https://whataburger.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Chick-fil-A", "cat": "Restaurants", "url": "https://www.chick-fil-a.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "Closed Sundays", "alcohol": false}, {"name": "McDonald's", "cat": "Restaurants", "url": "https://www.mcdonalds.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Raising Cane's", "cat": "Restaurants", "url": "https://www.raisingcanes.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Wingstop", "cat": "Restaurants", "url": "https://www.wingstop.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Chipotle", "cat": "Restaurants", "url": "https://www.chipotle.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Taco Bell", "cat": "Restaurants", "url": "https://www.tacobell.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Wendy's", "cat": "Restaurants", "url": "https://order.wendys.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Burger King", "cat": "Restaurants", "url": "https://www.bk.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Popeyes", "cat": "Restaurants", "url": "https://www.popeyes.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Church's Texas Chicken", "cat": "Restaurants", "url": "https://www.churchs.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Panda Express", "cat": "Restaurants", "url": "https://www.pandaexpress.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Jack in the Box", "cat": "Restaurants", "url": "https://www.jackinthebox.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Sonic", "cat": "Restaurants", "url": "https://www.sonicdrivein.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "In-N-Out Burger", "cat": "Restaurants", "url": "https://www.in-n-out.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Five Guys", "cat": "Restaurants", "url": "https://www.fiveguys.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Shake Shack", "cat": "Restaurants", "url": "https://shakeshack.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Subway", "cat": "Restaurants", "url": "https://www.subway.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Jersey Mike's", "cat": "Restaurants", "url": "https://www.jerseymikes.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Firehouse Subs", "cat": "Restaurants", "url": "https://www.firehousesubs.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Jason's Deli", "cat": "Restaurants", "url": "https://www.jasonsdeli.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Panera Bread", "cat": "Restaurants", "url": "https://www.panerabread.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "CAVA", "cat": "Restaurants", "url": "https://cava.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Sweetgreen", "cat": "Restaurants", "url": "https://www.sweetgreen.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Torchy's Tacos", "cat": "Restaurants", "url": "https://torchystacos.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Velvet Taco", "cat": "Restaurants", "url": "https://www.velvettaco.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Freebirds World Burrito", "cat": "Restaurants", "url": "https://freebirds.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Taco Cabana", "cat": "Restaurants", "url": "https://www.tacocabana.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "P. Terry's", "cat": "Restaurants", "url": "https://pterrys.com", "metros": ["houston", "austin"], "how": "menu", "note": "Austin and Houston only", "alcohol": false}, {"name": "Pluckers Wing Bar", "cat": "Restaurants", "url": "https://www.pluckers.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Pappasito's Cantina", "cat": "Restaurants", "url": "https://www.pappasitos.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Pappadeaux Seafood Kitchen", "cat": "Restaurants", "url": "https://www.pappadeaux.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Olive Garden", "cat": "Restaurants", "url": "https://www.olivegarden.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Chili's", "cat": "Restaurants", "url": "https://www.chilis.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Texas Roadhouse", "cat": "Restaurants", "url": "https://www.texasroadhouse.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Buffalo Wild Wings", "cat": "Restaurants", "url": "https://www.buffalowildwings.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "IHOP", "cat": "Restaurants", "url": "https://www.ihop.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Domino's", "cat": "Restaurants", "url": "https://www.dominos.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Pizza Hut", "cat": "Restaurants", "url": "https://www.pizzahut.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Papa Johns", "cat": "Restaurants", "url": "https://www.papajohns.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Starbucks", "cat": "Restaurants", "url": "https://www.starbucks.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Dunkin'", "cat": "Restaurants", "url": "https://www.dunkindonuts.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Shipley Do-Nuts", "cat": "Restaurants", "url": "https://www.shipleydonuts.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}, {"name": "Krispy Kreme", "cat": "Restaurants", "url": "https://www.krispykreme.com", "metros": ["houston", "dfw", "austin"], "how": "menu", "note": "", "alcohol": false}];
  var SHOW_ALCOHOL = false; // turn on once Hermzo holds a Texas alcohol delivery permit
  var SVC_CATS = { 'grocery-delivery': ['Groceries', 'Warehouse club', 'Everything'], 'costco-delivery': ['Warehouse club'], 'pharmacy-delivery': ['Pharmacy & health', 'Everything'],
    'pet-supply-delivery': ['Pets', 'Everything'], 'moving-supplies-delivery': ['Home & hardware', 'Everything', 'Office & school'], 'water-delivery': ['Groceries', 'Warehouse club', 'Everything'],
    'storm-prep-delivery': ['Home & hardware', 'Everything', 'Groceries'], 'airbnb-restocking': ['Everything', 'Groceries', 'Warehouse club', 'Furniture & home'] };
  var shop = { area: null, cat: 'All', pick: null };
  try { shop.area = localStorage.getItem('hz_area'); } catch (e) {}
  (function () { var c = (new URLSearchParams(location.search).get('city') || '').toLowerCase();
    if (/houston|katy|sugar|woodlands|pearland|spring|cypress/.test(c)) shop.area = 'houston';
    else if (/dallas|dfw|fort|plano|frisco|arlington|irving|mckinney|denton/.test(c)) shop.area = 'dfw';
    else if (/austin|round|cedar|georgetown|pflugerville|leander|san-marcos/.test(c)) shop.area = 'austin'; })();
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
    [].forEach.call($('areaPick').children, function (b) { b.classList.toggle('on', b.dataset.a === shop.area); });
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
    loadPlaces(shop.area);
    list.filter(function (x) { return (shop.cat === 'All' || x.cat === shop.cat) && (!q || x.name.toLowerCase().indexOf(q) >= 0); }).forEach(function (x) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'store' + (shop.pick === x.name ? ' on' : '');
      b.innerHTML = '<b></b><small></small>'; b.firstChild.textContent = x.name; b.lastChild.textContent = x.cat + ' · ' + ({ prices: 'Prices online', menu: 'Menu online' }[x.how] || 'Stock online');
      b.onclick = function () {
        shop.pick = x.name; var cur = $('store').value.trim();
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
            shop.pick = x.name; $('store').value = x.name + (x.towns.length === 1 ? ', ' + x.towns[0] : '');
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
  function wireStores() {
    if (!$('areaPick') || wireStores.done) return; wireStores.done = true;
    [].forEach.call($('areaPick').children, function (b) { b.onclick = function () { shop.area = b.dataset.a; try { localStorage.setItem('hz_area', shop.area); } catch (e) {} drawStores(); }; });
    $('storeFind').addEventListener('input', drawStores);
  }

  var st = { group: null, svc: null, size: null, speed: 'asap', stairs: 0, heavy: 0, addons: {}, quote: null };
  var fam = function () { return st.svc ? CAT.services[st.svc].family : null; };

  // ---- step 1: group and service ---------------------------------------
  function pickGroup(g) {
    st.group = g;
    [].forEach.call($('fams').children, function (b) { b.classList.toggle('on', b.dataset.fam === g); });
    var box = $('svcs'); box.innerHTML = ''; box.hidden = false;
    GROUPS[g].forEach(function (k) {
      var b = el('button', 'chip', SHORT[k]); b.type = 'button'; b.dataset.svc = k;
      b.addEventListener('click', function () { pickService(k); });
      box.appendChild(b);
    });
    pickService(GROUPS[g][0]);
  }
  $('fams').addEventListener('click', function (e) { var b = e.target.closest('[data-fam]'); if (b) pickGroup(b.dataset.fam); });

  function pickService(k, keepSize) {
    var s = CAT.services[k]; if (!s) return;
    st.svc = k;
    [].forEach.call($('svcs').children, function (b) { b.classList.toggle('on', b.dataset.svc === k); });
    var f = s.family;
    var list = s.sizes || CAT.sizes[f] || [];
    if (!keepSize || !list.some(function (x) { return x.v === st.size; })) st.size = s.size;
    if (!keepSize) { st.addons = {}; Object.keys(s.defaults || {}).forEach(function (a) { st.addons[a] = s.defaults[a]; }); }
    ['stepSize', 'stepWhere', 'stepWhen', 'stepYou'].forEach(function (id) { $(id).hidden = false; });
    // size choices
    var sz = $('sizes'); sz.innerHTML = ''; sz.hidden = f === 'shop';
    $('sizeTitle').textContent = s.sizes ? (f === 'task' ? 'What are we assembling?' : f === 'move' ? 'What are we moving?' : 'What has to go?') : { delivery: 'How big is it?', move: 'How big is the move?', labor: 'How long do you need 2 movers?', junk: 'How much junk?', shop: 'Your order' }[f];
    list.forEach(function (o) {
      var b = el('button', 'chip' + (o.v === st.size ? ' on' : ''), o.t + (o.cents ? ' · ' + money(o.cents) : '')); b.type = 'button';
      b.addEventListener('click', function () { st.size = o.v; [].forEach.call(sz.children, function (x) { x.classList.toggle('on', x === b); }); drawTruck(); refresh(); });
      sz.appendChild(b);
    });
    drawTruck();
    $('shopBox').hidden = f !== 'shop';
    if (f === 'shop') { wireStores(); drawStores(); }
    $('junkBox').hidden = f !== 'junk' || !!s.sizes;
    // add-ons (delivery only)
    var ab = $('addBox'); ab.innerHTML = ''; ab.hidden = !s.addons.length;
    Object.keys(st.addons).forEach(function (a) { if (s.addons.indexOf(a) < 0) delete st.addons[a]; });
    s.addons.forEach(function (a) {
      var A = CAT.addons[a]; var row = el('div', 'cnt');
      var txt = el('div'); txt.appendChild(el('b', null, A.label)); txt.appendChild(el('small', null, money(A.cents) + (A.max > 1 ? ' each' : '') + ' · ' + (A.desc || '')));
      var stp = el('div', 'stepper'); stp.dataset.k = a; stp.dataset.max = A.max;
      var m = el('button', null, '−'), o = el('output', null, String(st.addons[a] || 0)), p = el('button', null, '+'); m.type = p.type = 'button';
      stp.appendChild(m); stp.appendChild(o); stp.appendChild(p); row.appendChild(txt); row.appendChild(stp); ab.appendChild(row);
    });
    // addresses
    var one = f === 'junk' || f === 'labor' || f === 'task';
    $('dropoffL').hidden = one;
    $('pickupT').textContent = one ? '📍 Address' : f === 'shop' ? '🏬 Store address' : '📍 Pickup address';
    $('dropoffT').textContent = f === 'shop' ? '🏠 Deliver to' : '🏁 Drop-off address';
    $('asapNote').textContent = f === 'junk' && s.asap_fee !== false && k !== 'christmas-tree-removal' && k !== 'box-haul-away' ? 'Closest crew today · +15%' : 'Closest crew, no surge pricing';
    $('itemsT').textContent = { task: 'What are we assembling? (brand, item, how many boxes)', delivery: 'What are we picking up?', move: 'What are we moving? (big items, boxes, stairs, elevator)', labor: 'What do the movers need to do?', junk: 'What has to go?', shop: 'Your shopping list' }[f];
    $('items').placeholder = { task: 'e.g. IKEA MALM dresser and a queen bed frame, still in the boxes', delivery: 'e.g. 1 gray sectional from the seller, 2nd floor', move: 'e.g. queen bed, couch, 20 boxes, 2nd floor with elevator', labor: 'e.g. load a 15 ft U-Haul at my apartment', junk: 'e.g. old couch, mattress, 10 bags of clothes in the garage', shop: 'e.g. 2 gallons milk, 1 dozen eggs, paper towels (Bounty)…' }[f];
    $('fine').textContent = f === 'shop' ? 'Shop for Me is charged after shopping: shelf prices from the receipt plus the fees shown. We text you to confirm first.' : 'Secure card checkout. Crews keep 75% of every job, plus 100% of tips.';
    $('sSvc').textContent = SHORT[k];
    refresh();
  }

  // steppers (stairs, heavy, add-ons)
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.stepper button'); if (!b) return;
    var s = b.parentNode, k = s.dataset.k, out = s.querySelector('output');
    var max = +s.dataset.max || 6, n = Math.max(0, Math.min(max, (+out.value || +out.textContent || 0) + (b.textContent === '+' ? 1 : -1)));
    out.textContent = n;
    if (k === 'stairs' || k === 'heavy') st[k] = n; else st.addons[k] = n;
    refresh();
  });

  // ---- when -------------------------------------------------------------
  $('speeds').addEventListener('click', function (e) {
    var b = e.target.closest('[data-speed]'); if (!b) return;
    st.speed = b.dataset.speed;
    [].forEach.call($('speeds').children, function (x) { x.classList.toggle('on', x === b); });
    $('whenWrap').hidden = st.speed !== 'scheduled';
    $('sWhen').textContent = st.speed === 'asap' ? '⚡ ASAP' : '📅 Scheduled';
    refresh();
  });
  $('when').addEventListener('change', refresh);

  // ---- quote ------------------------------------------------------------
  function body() {
    var f = fam();
    return {
      service: st.svc, size: st.size, speed: st.speed,
      scheduled_for: st.speed === 'scheduled' && $('when').value ? new Date($('when').value).toISOString() : null,
      pickup_address: $('pickup').value.trim(), dropoff_address: (f === 'junk' || f === 'labor' || f === 'task') ? '' : $('dropoff').value.trim(),
      stairs: st.stairs, heavy: st.heavy, addons: st.addons,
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
    var need = !b.service || b.pickup_address.length < 6 || (!(f === 'junk' || f === 'labor' || f === 'task') && b.dropoff_address.length < 6) || (st.speed === 'scheduled' && !b.scheduled_for);
    if (need) { st.quote = null; paint(null, null); return; }
    var my = ++seq;
    $('card').classList.add('loading');
    post('/quote', b).then(function (j) {
      if (my !== seq) return;
      $('card').classList.remove('loading');
      if (!j._ok || !j.quote || !j.quote.service) { st.quote = null; paint(null, j.error || 'Something went wrong. Try again.'); return; }
      st.quote = j; paint(j, null);
    });
  }
  ['pickup', 'dropoff', 'itemTotal'].forEach(function (id) { $(id).addEventListener('input', refreshSoon); $(id).addEventListener('change', refresh); });

  function paint(j, err) {
    $('err').textContent = err || '';
    $('bookBtn').disabled = !j;
    $('lines').innerHTML = '';
    if (!j) {
      $('total').textContent = '—'; $('sVeh').textContent = '—';
      var f = fam();
      $('pnote').textContent = err ? '' : !st.svc ? 'Pick a service to see your price.' : (f === 'junk' || f === 'labor' || f === 'task') ? 'Enter the address to see your price.' : 'Enter both addresses to see your price.';
      $('bookBtn').textContent = 'Book now';
      return;
    }
    var q = j.quote;
    $('total').textContent = money(q.total_cents);
    $('pnote').textContent = '📍 ' + j.city_name + (q.miles ? ' · ' + q.miles + ' mi' : '') + (q.pay_later ? ' · fees only, items at shelf price' : '');
    $('sVeh').textContent = q.vehicle_label;
    q.lines.forEach(function (l) { var li = el('li'); li.appendChild(el('span', null, l.label)); li.appendChild(el('span', null, money(l.cents))); $('lines').appendChild(li); });
    $('bookBtn').textContent = q.pay_later ? 'Send my order' : 'Book & pay ' + money(q.total_cents);
  }

  // ---- book -------------------------------------------------------------
  $('bookBtn').addEventListener('click', function () {
    var b = body();
    var notes = $('notes').value.trim(), store = $('store').value.trim();
    Object.assign(b, {
      item_description: $('items').value.trim(), customer_name: $('name').value.trim(), customer_phone: $('phone').value.trim(),
      customer_email: $('email').value.trim(), pickup_notes: [store && fam() === 'shop' ? 'Store: ' + store : '', notes].filter(Boolean).join(' · '),
      agree: $('agree').checked, website: $('website').value,
    });
    var err = !b.item_description ? 'Tell us what you need in step 5.' : !b.customer_name ? 'Enter your name.' : b.customer_phone.replace(/\D/g, '').length < 10 ? 'Enter a 10-digit mobile number.' : !b.agree ? 'Please agree to the Terms.' : '';
    if (err) { $('err').textContent = err; return; }
    $('err').textContent = ''; $('bookBtn').disabled = true; $('bookBtn').textContent = 'Booking…';
    post('/book', b).then(function (j) {
      $('bookBtn').disabled = false; paint(st.quote, null);
      if (!j._ok) { $('err').textContent = j.error || 'Something went wrong.'; return; }
      if (j.checkout_url) { location.href = j.checkout_url; return; }
      $('done').hidden = false; $('bookBtn').hidden = true;
      $('doneText').textContent = 'Request HZ-' + j.code + ' is in. We’ll text you shortly to confirm.';
      $('trackLink').href = j.track_url;
      $('done').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });

  // ---- deep links: /book/?service=junk-removal&city=houston (old ?cat= links go to the business page)
  var qs = new URLSearchParams(location.search);
  if (qs.get('cat')) { location.replace('/book/business/' + location.search); return; }
  var want = qs.get('service');
  var store = qs.get('store');
  if (store) { $('store').value = store; if (!want) want = 'shop-for-me'; $('notes').value = $('notes').value || ('Store: ' + store); }
  if (want === 'small-move') want = 'small-moves';
  if (want && CAT.services[want]) {
    var g = Object.keys(GROUPS).filter(function (x) { return GROUPS[x].indexOf(want) >= 0; })[0];
    pickGroup(g); pickService(want);
  }
})();
