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
      b.addEventListener('click', function () { st.size = o.v; [].forEach.call(sz.children, function (x) { x.classList.toggle('on', x === b); }); refresh(); });
      sz.appendChild(b);
    });
    $('shopBox').hidden = f !== 'shop';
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
