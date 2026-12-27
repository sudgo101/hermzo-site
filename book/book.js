// book.js — hermzo.com/book: Sudgo-style booking with a live price.
(function () {
  var API = (window.HERMZO_API || 'https://api.hermzo.com') + '/hermzo';
  var $ = function (id) { return document.getElementById(id); };
  var money = function (c) { var d = c % 100 === 0 ? 0 : 2; return '$' + (c / 100).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); };
  var VEH_EMOJI = { car: '🚗', cargo_van: '🚐', pickup_trailer: '🛻', box_truck: '🚚' };
  var SPEED_TXT = { asap: '⚡ ASAP', same_day: '🔥 Same day', scheduled: '📅 Scheduled' };
  $('yr').textContent = new Date().getFullYear();

  var st = { cat: null, ans: {}, speed: 'same_day', addons: { liftgate: false, pallet_jack: false, round_trip: false, signature: false }, stops: 0, quote: null };

  // ---- questions per category ------------------------------------------
  // each question: { id, label, type: 'choice'|'number'|'text'|'toggle', options:[{v, t, s}], ... }
  var CATS = {
    documents: { q: [
      { id: 'count', label: 'How much is it?', type: 'choice', options: [{ v: '1 envelope', t: '✉️ 1 envelope' }, { v: 'A few envelopes', t: '📨 A few envelopes' }, { v: '1–3 boxes', t: '🗃️ 1–3 boxes' }], def: '1 envelope' },
      { id: 'signature', label: 'Signature at drop-off?', type: 'toggle', addon: 'signature', t: '✍️ Yes, hand it to a person and get a signature' },
    ], size: function () { return { load_size: 'small' }; } },
    parts: { q: [
      { id: 'size', label: 'How big is the load?', type: 'choice', options: [{ v: 'small', t: '🚗 Fits in a car', s: 'up to ~300 lbs' }, { v: 'medium', t: '🚐 Fills a van', s: 'up to 3,000 lbs' }], def: 'small' },
      { id: 'weight', label: 'About how heavy? (lbs, optional)', type: 'number', ph: 'e.g. 120' },
    ], size: function (a) { return { load_size: a.size || 'small', weight_lbs: +a.weight || 0 }; } },
    store: { q: [
      { id: 'order', label: 'Order or pickup number (optional)', type: 'text', ph: 'e.g. Home Depot #W123456' },
      { id: 'size', label: 'How big is the order?', type: 'choice', options: [{ v: 'small', t: '🛍️ A few bags or boxes' }, { v: 'medium', t: '🛒 A cart or van load' }, { v: 'large', t: '🚚 Truck load' }], def: 'small' },
    ], size: function (a) { return { load_size: a.size || 'small' }; } },
    equipment: { q: [
      { id: 'size', label: 'What will it fit in?', type: 'choice', options: [{ v: 'medium', t: '🚐 A cargo van', s: 'up to 3,000 lbs' }, { v: 'large', t: '🚚 A box truck', s: 'up to 10,000 lbs' }], def: 'medium' },
      { id: 'heaviest', label: 'Heaviest single item (lbs)', type: 'number', ph: 'e.g. 250' },
      { id: 'pallets', label: 'On pallets? How many (0 if none)', type: 'number', ph: '0', def: '0' },
    ], size: function (a) { return { load_size: a.size || 'medium', weight_lbs: +a.heaviest || 0, pallets: +a.pallets || 0 }; } },
    materials: { q: [
      { id: 'length', label: 'Longest piece?', type: 'choice', options: [{ v: 'medium', t: '📏 Under 8 ft', s: 'cargo van' }, { v: 'long', t: '🛻 8–20 ft', s: 'hotshot (pickup + trailer)' }], def: 'long' },
      { id: 'weight', label: 'Total weight (lbs, optional)', type: 'number', ph: 'e.g. 1,500' },
    ], size: function (a) { return { load_size: a.length || 'long', weight_lbs: +String(a.weight || '').replace(/\D/g, '') || 0 }; } },
    pallets: { q: [
      { id: 'pallets', label: 'How many pallets?', type: 'number', ph: '1', def: '1', min: 1, max: 26 },
      { id: 'weight', label: 'Total weight (lbs, optional)', type: 'number', ph: 'e.g. 2,800' },
      { id: 'dock', label: 'Dock or forklift at drop-off?', type: 'choice', options: [{ v: 'Yes', t: '🏭 Yes, dock or forklift' }, { v: 'No', t: '🚫 No, ground level', s: 'we’ll add a liftgate / pallet jack' }], def: 'Yes' },
    ], size: function (a) { var n = Math.max(1, +a.pallets || 1); return { load_size: n <= 2 ? 'medium' : 'large', pallets: n, weight_lbs: +String(a.weight || '').replace(/\D/g, '') || 0 }; } },
  };
  var LABELS = { count: 'Size', order: 'Order #', size: 'Load', weight: 'Weight', heaviest: 'Heaviest item', pallets: 'Pallets', length: 'Longest piece', dock: 'Dock at drop-off' };

  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }

  function renderQs() {
    var box = $('qs'); box.innerHTML = ''; box.hidden = !st.cat;
    if (!st.cat) return;
    CATS[st.cat].q.forEach(function (q) {
      var wrap = el('div', 'q'); wrap.appendChild(el('p', 'ql', q.label));
      if (q.type === 'choice') {
        var row = el('div', 'chips');
        if (st.ans[q.id] == null && q.def) st.ans[q.id] = q.def;
        q.options.forEach(function (o) {
          var b = el('button', 'chip' + (st.ans[q.id] === o.v ? ' on' : '')); b.type = 'button';
          b.appendChild(el('b', null, o.t)); if (o.s) b.appendChild(el('small', null, o.s));
          b.addEventListener('click', function () {
            st.ans[q.id] = o.v;
            if (q.id === 'dock') { setAddon('liftgate', o.v === 'No'); setAddon('pallet_jack', o.v === 'No'); }
            renderQs(); refresh();
          });
          row.appendChild(b);
        });
        wrap.appendChild(row);
      } else if (q.type === 'toggle') {
        var t = el('button', 'chip wide' + (st.addons[q.addon] ? ' on' : '')); t.type = 'button'; t.appendChild(el('b', null, q.t));
        t.addEventListener('click', function () { setAddon(q.addon, !st.addons[q.addon]); renderQs(); refresh(); });
        wrap.appendChild(t);
      } else {
        var i = el('input'); i.type = q.type === 'number' ? 'number' : 'text'; i.placeholder = q.ph || ''; if (q.min != null) i.min = q.min; if (q.max != null) i.max = q.max;
        if (q.type === 'number') i.inputMode = 'numeric';
        if (st.ans[q.id] == null && q.def != null) st.ans[q.id] = q.def;
        i.value = st.ans[q.id] || '';
        i.addEventListener('input', function () { st.ans[q.id] = i.value.trim(); refreshSoon(); });
        wrap.appendChild(i);
      }
      box.appendChild(wrap);
    });
  }

  $('cats').addEventListener('click', function (e) {
    var b = e.target.closest('[data-cat]'); if (!b) return;
    if (st.cat !== b.getAttribute('data-cat')) { st.cat = b.getAttribute('data-cat'); st.ans = {}; }
    [].forEach.call($('cats').children, function (x) { x.classList.toggle('on', x === b); });
    if (st.cat === 'documents' && !st.addons.signature) setAddon('signature', true);
    renderQs(); refresh();
  });

  // ---- stops ------------------------------------------------------------
  $('addStop').addEventListener('click', function () {
    if (st.stops >= 3) return;
    st.stops++;
    var w = el('label', 'stop'); w.textContent = '➕ Stop ' + st.stops;
    var i = el('input'); i.placeholder = 'Street, city, ZIP'; i.className = 'stopin';
    var x = el('button', 'x', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'Remove stop');
    x.addEventListener('click', function () { w.remove(); st.stops--; renumber(); refresh(); });
    w.appendChild(i); w.appendChild(x); $('stops').appendChild(w);
    renumber(); i.focus(); refresh();
  });
  function renumber() {
    [].forEach.call($('stops').children, function (w, k) { w.firstChild.nodeValue = '➕ Stop ' + (k + 1); });
    $('addStop').hidden = st.stops >= 3;
  }

  // ---- when ---------------------------------------------------------------
  var t = new Date(); t.setDate(t.getDate() + 1); t.setHours(9, 0, 0, 0);
  $('when').value = new Date(t.getTime() - t.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  function setSpeed(s) {
    st.speed = s;
    [].forEach.call($('speeds').children, function (x) { x.classList.toggle('on', x.getAttribute('data-speed') === s); });
    $('whenWrap').hidden = s !== 'scheduled';
    $('sWhen').textContent = SPEED_TXT[s];
  }
  // Dec 22 (owner): ASAP shows but can't be picked until it's launched in that city.
  var asapLive = false;
  function paintAsap(city) {
    var b = document.querySelector('#speeds [data-speed="asap"]'); if (!b) return;
    b.disabled = !asapLive; b.classList.toggle('soon', !asapLive);
    b.querySelector('small').textContent = asapLive ? 'Driver in 1–3 hrs' : city ? 'Coming soon to ' + city.split(',')[0] : 'Coming soon to your city';
    if (!asapLive && st.speed === 'asap') setSpeed('same_day');
  }
  $('speeds').addEventListener('click', function (e) { var b = e.target.closest('[data-speed]'); if (!b || b.disabled) return; setSpeed(b.getAttribute('data-speed')); refresh(); });
  $('when').addEventListener('change', refresh);
  setSpeed(st.speed); paintAsap();

  // ---- add-ons ------------------------------------------------------------
  function setAddon(k, on) {
    st.addons[k] = on;
    var b = $('addons').querySelector('[data-ad="' + k + '"]'); if (b) b.classList.toggle('on', on);
  }
  $('addons').addEventListener('click', function (e) {
    var b = e.target.closest('[data-ad]'); if (!b || b.classList.contains('off')) return;
    var k = b.getAttribute('data-ad'); setAddon(k, !st.addons[k]); renderQs(); refresh();
  });
  function addonAvailability(v) {
    var allow = { liftgate: v === 'box_truck', pallet_jack: v === 'cargo_van' || v === 'box_truck' };
    Object.keys(allow).forEach(function (k) {
      var b = $('addons').querySelector('[data-ad="' + k + '"]');
      var ok = !v || allow[k];
      b.classList.toggle('off', !ok);
      b.querySelector('small').textContent = ok ? b.querySelector('small').getAttribute('data-note').split('.')[0] : (k === 'liftgate' ? 'Box truck loads only' : 'Van or box truck loads only');
    });
  }

  // ---- quote ----------------------------------------------------------------
  function body() {
    var c = st.cat ? CATS[st.cat].size(st.ans) : {};
    var det = {};
    Object.keys(st.ans).forEach(function (k) { if (st.ans[k] !== '' && st.ans[k] != null) det[LABELS[k] || k] = String(st.ans[k]); });
    var stops = [].map.call(document.querySelectorAll('.stopin'), function (i) { return i.value.trim(); }).filter(Boolean);
    return {
      pickup_address: $('pickup').value.trim(), dropoff_address: $('dropoff').value.trim(),
      load_size: c.load_size || null, pallets: c.pallets || 0, weight_lbs: c.weight_lbs || 0,
      speed: st.speed, scheduled_for: st.speed === 'scheduled' && $('when').value ? new Date($('when').value).toISOString() : null,
      category: st.cat, details: det, extra_stop_addresses: stops,
      addons: { liftgate: st.addons.liftgate, pallet_jack: st.addons.pallet_jack, round_trip: st.addons.round_trip, signature: st.addons.signature, extra_stops: st.stops },
      helpers: 0, stairs_flights: 0,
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
    var b = body();
    if (!b.load_size || b.pickup_address.length < 6 || b.dropoff_address.length < 6) {
      st.quote = null; paint(null, null); return;
    }
    var my = ++seq;
    $('card').classList.add('loading');
    post('/quote', b).then(function (j) {
      if (my !== seq) return;
      $('card').classList.remove('loading');
      if (!j._ok) { st.quote = null; paint(null, j.error || 'Something went wrong.'); return; }
      st.quote = j; paint(j, null);
    });
  }
  ['pickup', 'dropoff'].forEach(function (id) { $(id).addEventListener('input', refreshSoon); $(id).addEventListener('change', refresh); });
  $('stops').addEventListener('input', refreshSoon);

  function paint(j, err) {
    $('err').textContent = err || '';
    $('bookBtn').disabled = !j;
    if (!j) {
      $('total').textContent = '—'; $('sVeh').textContent = '—'; $('sRoute').textContent = '—';
      $('lines').innerHTML = ''; $('opts').innerHTML = '';
      $('pnote').textContent = err ? '' : 'Pick what you’re sending and enter both addresses.';
      addonAvailability(null);
      return;
    }
    var q = j.quote;
    $('total').textContent = money(q.total_cents);
    $('pnote').textContent = j.long_haul ? '🛣️ Long distance: one driver takes it straight there' + (j.transit_days > 1 ? ', about ' + j.transit_days + ' days' : '') + '.' : '📍 ' + j.city_name;
    $('sVeh').textContent = (q.crew_size > 1 ? q.crew_size + ' pros' : '1 pro') + (j.needs_liftgate ? ' + liftgate' : ''); // Dec 27: no vehicle shown
    $('sRoute').textContent = q.miles + ' mi' + (st.stops ? ' + ' + st.stops + ' stop' + (st.stops > 1 ? 's' : '') : '');
    $('lines').innerHTML = '';
    q.lines.forEach(function (l) { var li = el('li'); li.appendChild(el('span', null, l.label)); li.appendChild(el('span', null, l.cents ? money(l.cents) : 'Free')); $('lines').appendChild(li); });
    $('opts').innerHTML = '';
    asapLive = !!j.asap_live; paintAsap(j.city_name);
    j.options.filter(function (o) { return o.speed !== 'asap' || asapLive; }).forEach(function (o) {
      var b = el('button', 'opt' + (o.speed === st.speed ? ' on' : '')); b.type = 'button';
      b.appendChild(el('b', null, SPEED_TXT[o.speed].split(' ')[0] + ' ' + o.label)); b.appendChild(el('span', null, money(o.total_cents)));
      b.addEventListener('click', function () { setSpeed(o.speed); if (o.speed === 'scheduled') { $('when').focus(); } refresh(); });
      $('opts').appendChild(b);
    });
    addonAvailability(q.vehicle_type);
    // keep the toggles honest: the server drops add-ons that don't fit this vehicle
    ['liftgate', 'pallet_jack'].forEach(function (k) { if (st.addons[k] && !q.addons[k]) setAddon(k, false); });
  }

  // ---- book -----------------------------------------------------------------
  $('bookBtn').addEventListener('click', function () {
    var b = body();
    Object.assign(b, {
      item_description: $('items').value.trim(), customer_name: $('name').value.trim(), customer_phone: $('phone').value.trim(),
      customer_email: $('email').value.trim(), company: $('company').value.trim(),
      pickup_contact: $('pcontact').value.trim(), pickup_notes: $('pnotes').value.trim(),
      dropoff_contact: $('dcontact').value.trim(), dropoff_notes: $('dnotes').value.trim(),
      agree: $('agree').checked, sms_ok: $('smsOk').checked, website: $('website').value,
    });
    var err = !b.item_description ? 'Tell us what we’re picking up (step 5).' : !b.customer_name ? 'Enter your name.' : b.customer_phone.replace(/\D/g, '').length < 10 ? 'Enter a 10-digit mobile number.' : !/^\S+@\S+\.\S+$/.test(b.customer_email) ? 'Enter your email. Your price, pay link and updates go there.' : !b.agree ? 'Please agree to the Terms.' : '';
    if (err) { $('err').textContent = err; return; }
    $('err').textContent = ''; $('bookBtn').disabled = true; $('bookBtn').textContent = 'Booking…';
    post('/book', b).then(function (j) {
      $('bookBtn').disabled = false; $('bookBtn').textContent = 'Book delivery';
      if (!j._ok) { $('err').textContent = j.error || 'Something went wrong.'; return; }
      if (j.checkout_url) { location.href = j.checkout_url; return; }
      $('done').hidden = false; $('bookBtn').hidden = true;
      $('doneText').textContent = 'Request HZ-' + j.code + ' is in. We’ll text you shortly to confirm and take payment.';
      $('trackLink').href = j.track_url;
      $('done').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });

  // book button label shows the price
  var obs = new MutationObserver(function () { if (!$('bookBtn').disabled && st.quote) $('bookBtn').textContent = 'Book & pay ' + money(st.quote.quote.total_cents); else if (!st.quote) $('bookBtn').textContent = 'Book delivery'; });
  obs.observe($('total'), { childList: true });

  // ?cat=pallets deep links from the homepage
  var m = /[?&]cat=(\w+)/.exec(location.search);
  if (m && CATS[m[1]]) { var tb = $('cats').querySelector('[data-cat="' + m[1] + '"]'); if (tb) tb.click(); }
})();
