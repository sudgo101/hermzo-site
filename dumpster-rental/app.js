/* Rentals marketplace on hermzo.com/rentals and /dumpster-rental (same code, the second starts on dumpsters). Server: hermzo-server/hermzo/dumpsters.js */
(function () {
  var API = (location.hostname === 'localhost' && window.DZ_API) || 'https://api.hermzo.com/hermzo';
  var $ = function (i) { return document.getElementById(i); }, qs = new URLSearchParams(location.search);
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var money = function (c) { return '$' + (c % 100 ? (c / 100).toFixed(2) : String(c / 100)).replace(/\B(?=(\d{3})+(?!\d))/, ','); };
  var day = function (s) { return new Date(s + 'T12:00:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'short', month: 'short', day: 'numeric' }); };
  var add = function (s, n) { return new Date(Date.parse(s + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10); };
  var nd = function (n) { return n + (n === 1 ? ' day' : ' days'); };
  var today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago' }).format(new Date());
  var safe = function (u) { return /^https:\/\//.test(u || '') || (location.hostname === 'localhost' && /^http/.test(u || '')) ? u : '#'; };
  function api(path, body) {
    return fetch(API + '/dumpsters' + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}).catch(function () { throw new Error('We couldn’t connect. Check your internet and try again.'); })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.error || 'Something went wrong. Please try again.'); return j; }); });
  }
  function say(el, t, ok) { el.textContent = t || ''; el.classList.toggle('ok', !!ok); }
  function form(f) { var b = {}; new FormData(f).forEach(function (v, k) { if (typeof v === 'string') b[k] = v.trim(); }); f.querySelectorAll('input[type=checkbox][name]').forEach(function (c) { if (c.name !== 'takes') b[c.name] = c.checked; }); return b; }
  // A photo from the phone, made smaller before sending
  function shrink(file) { return new Promise(function (ok, no) { var im = new Image(), u = URL.createObjectURL(file); im.onload = function () { var s = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * s); c.height = Math.round(im.naturalHeight * s); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', 0.82)); }; im.onerror = no; im.src = u; }); }
  var DEP = { due: 'Not taken yet', link: 'Waiting for the customer', held: 'Held', paid: 'Charged, refundable', released: 'Given back', waived: 'Skipped by the owner', claimed: 'Claim being reviewed', settled: 'Claim decided' };
  function claimHtml(c) { return '<div class="dz-row"><h3>Damage claim: ' + money(c.cents) + '</h3><p>' + esc(c.note) + '</p><div class="dz-prev">' + c.photos.map(function (p) { return '<a href="' + esc(safe(p)) + '" target="_blank" rel="noopener">' + photo(p, 'Photo of the damage') + '</a>'; }).join('') + '</div>' + (c.reply ? '<p><b>Customer’s side:</b> ' + esc(c.reply) + '</p>' : '') + (c.decided != null ? '<p><b>Decided:</b> ' + money(c.decided) + ' to the owner' + (c.decided < c.cents ? ', ' + money(c.cents - c.decided) + ' back to the customer' : '') + '.</p>' : '<p>Hermzo is reviewing this claim.</p>') + '</div>'; }
  function photo(u, alt) { return '<img src="' + esc(safe(u)) + '" alt="' + esc(alt) + '" loading="lazy" decoding="async">'; }

  // Opened inside the Hermzo app (?app=1): the app has its own header, so hide ours for this visit
  try { if (qs.get('app') === '1') sessionStorage.setItem('dzApp', '1'); if (sessionStorage.getItem('dzApp')) document.documentElement.classList.add('dz-app'); } catch (e) { if (qs.get('app') === '1') document.documentElement.classList.add('dz-app'); }
  var ROOT = document.querySelector('main').dataset.root || '/rentals/', ONLY = document.querySelector('main').dataset.only || '';
  var stars = function (r) { return r ? '★ ' + r.stars.toFixed(1) + ' (' + r.count + ')' : 'New'; };

  // ---------- search and book ----------
  if ($('dzSearch')) {
    var f = $('dzSearch'), grid = $('dzGrid'), last = null, map = null, pins = null, saved = {};
    try { saved = JSON.parse(localStorage.getItem('dzSaved') || '{}') || {}; } catch (e) { saved = {}; }
    f.from.min = add(today, 1); f.from.max = add(today, 180);
    ['near', 'from', 'days', 'kind'].forEach(function (k) { if (qs.get(k) && f[k]) f[k].value = qs.get(k); });
    var empty = function (where) {
      return '<div class="dz-empty"><h3>' + (where ? 'Nothing listed near ' + esc(where) + ' yet' : 'The first rentals are being listed now') + '</h3><p>Renting on Hermzo is brand new. Have ' + (ONLY ? 'a dumpster or dump trailer' : 'a dumpster, trailer, equipment or tools') + '? You can be the first one people see here. Have junk that needs to go now? A Hermzo crew can load and haul it.</p><div class="acts"><a class="btn" href="/rentals/list-yours/">List yours</a><a class="btn ghost" href="/book/?service=junk-removal">Book junk removal</a></div></div>';
    };
    var load = function () {
      var p = new URLSearchParams(); ['near', 'from', 'days', 'kind'].forEach(function (k) { if (f[k].value.trim()) p.set(k, f[k].value.trim()); }); if (ONLY && !p.get('kind')) p.set('kind', ONLY);
      say($('dzMsg'), ''); grid.setAttribute('aria-busy', 'true');
      api('?' + p).then(function (j) {
        last = j; paint();
      }).catch(function (e) { say($('dzMsg'), e.message); if (!grid.children.length) grid.innerHTML = empty(''); }).then(function () { grid.removeAttribute('aria-busy'); });
    };
    // What's on screen: the server's list for this place and these dates, narrowed by the buttons
    var pick = { size: '', kind: '', saved: false }, shown = function () {
      var r = last.listings.filter(function (l) { var s = pick.size; return (!pick.kind || l.kind === pick.kind) && (!s || l.waste && (s === 's' ? l.size_yd <= 12 : s === 'm' ? l.size_yd > 12 && l.size_yd <= 22 : l.size_yd > 22)) && (!pick.saved || saved[l.id]); }), by = $('dzSort').value;
      return r.sort(function (a, b) { return by === 'big' ? (b.size_yd || 0) - (a.size_yd || 0) : by === 'near' && a.miles != null ? a.miles - b.miles : by === 'top' ? ((b.rating || {}).stars || 0) - ((a.rating || {}).stars || 0) : a.quote.total_cents - b.quote.total_cents; });
    };
    var paint = function () {
      var r = shown(), any = last.listings.length > 0, w = f.near.value.trim();
      $('dzTitle').textContent = any ? r.length + (r.length === 1 ? ' rental' : ' rentals') + (w ? ' near ' + w : '') : w ? 'Rentals near ' + w : 'All rentals'; $('dzTools').hidden = $('dzMapBtn').hidden = !any;
      grid.innerHTML = r.length ? r.map(function (l) {
        return '<div class="dz-card" data-card="' + esc(l.id) + '"><button type="button" class="dz-item" data-l="' + esc(l.id) + '">' + photo(l.photos[0], l.title) + '<b>' + esc(l.title) + '</b><span class="dz-line"><span>' + esc(l.area) + (l.miles != null ? ' · ' + l.miles + ' mi away' : '') + '</span><span>' + stars(l.rating) + '</span></span><span>' + (l.waste ? l.size_yd + ' cubic yards · ' + l.tons_included + ' tons included' : esc(l.kind_label) + ' · delivered and picked up') + '</span><span class="p"><strong>' + money(l.quote.total_cents) + '</strong> for ' + nd(l.quote.days) + ', fee included</span></button>' +
          '<button type="button" class="dz-heart" data-h="' + esc(l.id) + '" aria-pressed="' + !!saved[l.id] + '" aria-label="Save ' + esc(l.title) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.7-9.6-9.2C.9 8.4 2.7 4.500 6.500 4.500c2.300 0 4 1.200 5.500 3.200 1.500-2 3.200-3.200 5.500-3.200 3.800 0 5.600 3.900 4.100 7.300C19.500 16.300 12 21 12 21z"/></svg></button></div>';
      }).join('') : any ? '<div class="dz-empty"><h3>' + (pick.saved ? 'Nothing saved here yet' : 'No rentals match those filters') + '</h3><p>' + (pick.saved ? 'Tap the heart on a rental to keep it here.' : 'Try another size, or clear the filters.') + '</p><div class="acts"><button type="button" class="btn small" id="dzClear">Show all rentals</button></div></div>' : empty(w);
      if ($('dzClear')) $('dzClear').onclick = function () { pick = { size: '', kind: '', saved: false }; marks(); paint(); };
      if (any && ($('dzList').classList.contains('map') || innerWidth > 1100)) drawMap(r);
      $('dzList').classList.toggle('has', any);
    };
    var marks = function () { document.querySelectorAll('#dzTools [data-size]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.size === pick.size)); }); document.querySelectorAll('#dzTools [data-kind]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.kind === pick.kind)); }); $('dzSaved').setAttribute('aria-pressed', String(pick.saved)); };
    $('dzTools').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.id === 'dzSaved') pick.saved = !pick.saved; else if (b.hasAttribute('data-kind')) pick.kind = b.dataset.kind; else pick.size = b.dataset.size; marks(); paint(); });
    $('dzSort').addEventListener('change', function () { paint(); });
    $('dzMapBtn').addEventListener('click', function () { var on = $('dzList').classList.toggle('map'); $('dzMapBtn').textContent = on ? 'Show list' : 'Show map'; if (on) { drawMap(shown()); $('dzList').scrollIntoView({ block: 'start' }); } });
    // The map loads only when it's needed. Pins show the area, not the address.
    var lib = null, needLib = function () { return lib || (lib = new Promise(function (ok, no) { var c = document.createElement('link'); c.rel = 'stylesheet'; c.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'; document.head.appendChild(c); var s = document.createElement('script'); s.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'; s.onload = ok; s.onerror = function () { lib = null; no(new Error('The map didn’t load.')); }; document.head.appendChild(s); })); };
    var drawMap = function (r) {
      needLib().then(function () {
        if (!map) { map = L.map('dzMap', { scrollWheelZoom: false }); L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}', { maxZoom: 13, attribution: 'Tiles © Esri' }).addTo(map); L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}', { maxZoom: 13 }).addTo(map); pins = L.layerGroup().addTo(map); }
        map.invalidateSize(); pins.clearLayers(); var used = {}, pts = [];
        r.forEach(function (l) {
          var k = l.near.lat + ',' + l.near.lng, n = used[k] = (used[k] || 0) + 1, at = [l.near.lat + (n - 1) * 0.012, l.near.lng + (n - 1) * 0.012]; pts.push(at); // same town: fan the pins out
          var m = L.marker(at, { title: l.title, alt: l.title, icon: L.divIcon({ className: 'dz-pin', html: '<span>' + money(l.quote.total_cents) + '</span>', iconSize: [70, 30] }) }).addTo(pins);
          m.on('click', function () { go(l.id); });
        });
        if (pts.length) map.fitBounds(pts, { padding: [50, 50], maxZoom: 11 }); else if (!map._loaded) map.setView([31, -97], 6);
      }).catch(function () { $('dzList').classList.remove('map'); });
    };
    var go = function (id) { history.pushState({}, '', '?l=' + id); open(id); };
    f.addEventListener('submit', function (e) { e.preventDefault(); load(); $('dzTitle').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    grid.addEventListener('click', function (e) { var hb = e.target.closest('[data-h]'), b = e.target.closest('[data-l]'); if (hb) { var id = hb.dataset.h; if (saved[id]) delete saved[id]; else saved[id] = 1; try { localStorage.setItem('dzSaved', JSON.stringify(saved)); } catch (er) {} hb.setAttribute('aria-pressed', String(!!saved[id])); if (pick.saved) paint(); } else if (b) go(b.dataset.l); });
    var view = function (one) { $('dzList').hidden = one; $('dzOne').hidden = !one; document.querySelectorAll('.dz-only').forEach(function (x) { x.hidden = one; }); };
    var back = function () { view(false); if (!last) load(); };
    window.addEventListener('popstate', function () { var l = new URLSearchParams(location.search).get('l'); if (l) open(l); else back(); });
    var open = function (id) {
      view(true); var box = $('dzOne'); box.innerHTML = '<p>Loading…</p>'; window.scrollTo(0, 0);
      api('/listing/' + encodeURIComponent(id)).then(function (j) {
        var l = j.listing, off = {}; j.unavailable.forEach(function (d) { off[d] = 1; });
        box.innerHTML = '<button type="button" class="dz-back" id="dzBack">← All rentals</button><h1>' + esc(l.title) + '</h1><p class="lead">' + esc(l.kind_label) + ' in ' + esc(l.area) + ', delivered up to ' + l.radius_mi + ' miles · ' + stars(l.rating) + '</p>' +
          '<div class="dz-shots' + (l.photos.length > 1 ? '' : ' one') + '">' + photo(l.photos[0], l.title) + (l.photos.length > 1 ? '<div>' + l.photos.slice(1, 4).map(function (p) { return photo(p, l.title); }).join('') + '</div>' : '') + '</div>' +
          '<div class="dz-two"><div><h2>What you get</h2><ul class="dz-facts">' + (l.waste ? '<li><span>Size</span><b>' + l.size_yd + ' cubic yards</b></li>' : '<li><span>What</span><b>' + esc(l.name) + '</b></li>') + '<li><span>Price</span><b>' + money(l.price_cents) + ' for ' + (l.days_included === 1 ? '1 day' : 'up to ' + l.days_included + ' days') + '</b></li><li><span>Extra days</span><b>' + (l.extra_day_cents ? money(l.extra_day_cents) + ' a day' : 'Free') + '</b></li>' + (l.waste ? '<li><span>Weight included</span><b>' + l.tons_included + ' tons</b></li><li><span>Extra weight</span><b>' + (l.extra_ton_cents ? money(l.extra_ton_cents) + ' a ton' : 'No charge') + '</b></li><li><span>Takes</span><b>' + l.takes.map(esc).join(', ') + '</b></li>' : '<li><span>Delivery and pickup</span><b>Included</b></li>' + (l.deposit_cents ? '<li><span>Refundable deposit</span><b>' + money(l.deposit_cents) + '</b></li>' : '')) + (l.done ? '<li><span>Rentals finished</span><b>' + l.done + '</b></li>' : '') + '</ul>' +
          (l.about ? '<h2>From the owner</h2><p style="white-space:pre-line">' + esc(l.about) + '</p>' : '') +
          (l.reviews.length ? '<h2>Reviews</h2>' + l.reviews.map(function (v) { return '<div class="dz-rev"><b>' + esc(v.name) + '</b> <span aria-label="' + v.stars + ' of 5 stars">' + '★★★★★'.slice(0, v.stars) + '</span><p>' + esc(v.text || 'No comment') + '</p></div>'; }).join('') : '') +
          (l.waste ? '<h2>What can’t go in</h2><p>No paint, chemicals, fuel, oil, batteries, propane tanks, asbestos, medical waste or anything flammable. Don’t fill it above the top edge, because it can’t be hauled that way.</p>' : '<h2>Before you use it</h2><p>Have the owner show you how it works. Follow the maker’s safety instructions and wear the right gear. Take photos when it arrives and before pickup. If you damage or lose it, you pay the owner for the repair or replacement.</p>') + '</div>' +
          '<form class="card dz-form" id="dzBook"><h2 style="margin:0">Ask for your dates</h2><input name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px"><div class="r2"><label>Drop-off<input type="date" name="from" required min="' + add(j.today, 1) + '" max="' + add(j.today, 180) + '"></label><label>Days<input type="number" name="days" min="1" max="60" required value="' + l.days_included + '"></label></div><ul class="dz-sum" id="dzSum"></ul><small id="dzDep"></small>' +
          '<label>Where should it go?<input name="address" required autocomplete="street-address" placeholder="Street, city and ZIP"></label><label>Spot (optional)<input name="spot" placeholder="Driveway, left side"></label><label>' + (l.waste ? 'What are you throwing away?' : 'What will you use it for?') + '<textarea name="what" required placeholder="' + (l.waste ? 'Example: old furniture and boxes from a garage' : 'Example: leveling a backyard, about one day') + '"></textarea></label><label>Your name<input name="name" required autocomplete="name"></label><div class="r2"><label>Email<input type="email" name="email" required autocomplete="email"></label><label>Phone<input type="tel" name="phone" required autocomplete="tel"></label></div>' +
          '<label class="ck"><input type="checkbox" name="agree" required><span>' + (l.waste ? 'I’ll follow the owner’s limits, get a street permit if my city needs one, and pay for extra days or weight.' : 'I’m 18 or older, I know how to use this safely, and I’ll pay for extra days, damage or loss.' + (l.deposit_cents ? ' Hermzo may save my card and hold or charge the deposit shown above.' : '')) + ' <a href="/rentals/#rules">Rental rules</a></span></label><button class="btn wide" type="submit">Ask the owner</button><p class="dz-msg" id="dzBMsg" role="status"></p><small>You pay only after the owner accepts.</small></form></div>';
        $('dzBack').onclick = function () { history.pushState({}, '', location.pathname); back(); };
        var bf = $('dzBook'), first = add(j.today, 1); while (off[first] && first < add(j.today, 89)) first = add(first, 1);
        bf.from.value = f.from.value && !off[f.from.value] ? f.from.value : first; if (f.days.value) bf.days.value = f.days.value;
        var sum = function () {
          var n = Math.round(Number(bf.days.value)), s = bf.from.value; if (!(n >= 1 && n <= 60) || !s) { $('dzSum').innerHTML = ''; return false; }
          var ex = Math.max(0, n - l.days_included), bad = false; for (var i = 0; i < n; i++) if (off[add(s, i)]) bad = true;
          $('dzSum').innerHTML = '<li><span>' + nd(n > l.days_included ? l.days_included : n) + '</span><span>' + money(l.price_cents) + '</span></li>' + (ex ? '<li><span>' + ex + (ex === 1 ? ' extra day' : ' extra days') + '</span><span>' + money(ex * l.extra_day_cents) + '</span></li>' : '') + '<li><span>Hermzo booking fee</span><span>$5</span></li><li><span>Total</span><span>' + money(l.price_cents + ex * l.extra_day_cents + 500) + '</span></li>'; $('dzDep').textContent = l.deposit_cents ? 'Plus a refundable ' + money(l.deposit_cents) + ' deposit, ' + (n <= 3 ? 'held on your card the day before drop-off and released' : 'charged the day before drop-off and refunded') + ' 24 hours after pickup if nothing is damaged.' : '';
          say($('dzBMsg'), bad ? 'It’s taken for some of those days. Try other dates.' : 'Pickup: ' + day(add(s, n - 1)), !bad); return !bad;
        };
        bf.from.oninput = bf.days.oninput = sum; sum();
        bf.addEventListener('submit', function (e) {
          e.preventDefault(); if (!sum()) return; var b = form(bf), btn = bf.querySelector('button'); btn.disabled = true; say($('dzBMsg'), 'Sending…', true);
          api('/listing/' + encodeURIComponent(l.id) + '/book', b).then(function (r) { if (r.url) location.href = safe(r.url); }).catch(function (e2) { say($('dzBMsg'), e2.message); btn.disabled = false; });
        });
      }).catch(function (e) { box.innerHTML = '<button type="button" class="dz-back" id="dzBack">← All rentals</button><h1>' + esc(e.message) + '</h1>'; $('dzBack').onclick = function () { history.pushState({}, '', location.pathname); back(); }; });
    };
    if (qs.get('l')) open(qs.get('l')); else load();
  }

  // ---------- list yours ----------
  if ($('dzListForm')) {
    var lf = $('dzListForm'), pics = [];
    lf.pics.addEventListener('change', function () { Promise.all([].slice.call(lf.pics.files, 0, 4).map(function (x) { return shrink(x).catch(function () { return null; }); })).then(function (r) { pics = r.filter(Boolean); $('dzPrev').innerHTML = pics.map(function (p, i) { return '<img alt="Photo ' + (i + 1) + '" src="' + p + '">'; }).join(''); say($('dzLMsg'), pics.length < r.length ? 'One of those photos didn’t work. Use a JPG or PNG.' : ''); }); });
    var earn = function () { var p = Number(lf.price.value); $('dzEarn').textContent = p >= 10 ? 'You get ' + money(Math.round(p * 100) - Math.round(p * 15)) + ' of a ' + money(Math.round(p * 100)) + ' rental. Hermzo keeps 15%.' : 'Hermzo keeps 15% of your price.'; };
    lf.price.addEventListener('input', earn); earn();
    // Waste boxes ask for yards and tons; everything else asks for a name. Hidden fields are switched off so they aren't required.
    var HINT = { haul: ['16-ft enclosed trailer', 'Utility, enclosed or flatbed'], equipment: ['Skid steer with bucket', 'Skid steer, mini excavator, lift, tractor'], tool: ['Pressure washer', 'Pressure washer, generator, tile saw'] };
    var swap = function () { var w = lf.kind.value === 'dumpster' || lf.kind.value === 'trailer', h = HINT[lf.kind.value]; lf.querySelectorAll('[data-w],[data-n]').forEach(function (x) { var on = x.hasAttribute('data-w') ? w : !w; x.hidden = !on; x.querySelectorAll('input').forEach(function (i) { i.disabled = !on; }); }); lf.price.min = w ? 50 : 10; if (!lf.dataset.days) lf.days_included.value = w ? 7 : 1; if (h) { lf.item.placeholder = h[0]; $('dzHint').textContent = h[1]; } };
    lf.days_included.addEventListener('input', function () { lf.dataset.days = '1'; }); lf.kind.addEventListener('change', swap); if (qs.get('kind')) lf.kind.value = qs.get('kind'); if (!lf.kind.value) lf.kind.selectedIndex = 0; swap();
    lf.addEventListener('submit', function (e) {
      e.preventDefault(); var b = form(lf), btn = lf.querySelector('button[type=submit]'); b.takes = [].map.call(lf.querySelectorAll('input[name=takes]:checked'), function (x) { return x.value; }); b.photos = pics;
      if (!pics.length) return say($('dzLMsg'), 'Add at least one photo of it.');
      btn.disabled = true; say($('dzLMsg'), 'Sending your listing…', true);
      api('/list', b).then(function () { lf.innerHTML = '<h2 style="margin:0">Your listing is in review</h2><p>We check every listing before it goes live, usually within one business day. We emailed you a private link to manage it, change prices, block dates and add your bank.</p><p>Didn’t get it? Check your spam folder or email support@hermzo.com.</p>'; lf.scrollIntoView({ block: 'center' }); }).catch(function (e2) { say($('dzLMsg'), e2.message); btn.disabled = false; });
    });
  }

  // ---------- owner's page ----------
  var ST = { asked: ['Needs your answer', ''], accepted: ['Waiting for payment', ''], booked: ['Paid', 'g'], dropped: ['Dropped off', 'g'], done: ['Finished', 'n'], declined: ['Declined', 'n'], expired: ['Closed', 'n'], cancelled: ['Cancelled', 'n'], pending: ['In review', ''], live: ['Live', 'g'], rejected: ['Needs a change', ''] };
  var chip = function (s, txt) { var x = ST[s] || [s, 'n']; return '<span class="dz-st ' + x[1] + '">' + esc(txt || x[0]) + '</span>'; };
  if ($('dzHost')) {
    var o = qs.get('o'), k = qs.get('k'), H = $('dzHost'), base = '/host/' + encodeURIComponent(o || '');
    var draw = function (j) {
      var w = j.owner, PAY = j.pay || { need: 25, done: 0 }, need = j.bookings.filter(function (b) { return b.status === 'asked'; }).length;
      H.innerHTML = '<h1>Hi ' + esc(w.name.split(' ')[0]) + '</h1><p class="lead">' + (need ? need + (need === 1 ? ' booking needs' : ' bookings need') + ' your answer.' : 'Your listings and bookings.') + '</p><p class="dz-msg" id="hMsg" role="status"></p>' +
        '<div class="dz-row"><h3>Your bank ' + (w.bank_ready ? chip('live', 'Ready') : chip('pending', 'Not ready')) + '</h3><p>' + (w.bank_ready ? '' : 'Add your bank so your pay goes out on time. Stripe handles it, and Hermzo never sees your bank number. ') + (PAY.daily ? 'You’re paid every day, for drop-offs at least 24 hours old.' : 'You’re paid every Friday, for drop-offs at least 24 hours old. After ' + PAY.need + ' drop-offs you’re paid every day. You’ve done ' + PAY.done + '.') + '</p>' + (w.bank_ready ? '' : '<div class="dz-acts"><button class="btn small" data-bank="go">' + (w.bank_started ? 'Finish bank setup' : 'Add your bank') + '</button>' + (w.bank_started ? '<button class="btn small ghost" data-bank="check">I finished, check again</button>' : '') + '</div>') + '</div>' +
        '<h2>Bookings</h2>' + (j.bookings.map(function (b) {
          var a = [], B = function (x, t, g) { a.push('<button class="btn small' + (g ? ' ghost' : '') + '" data-b="' + esc(b.id) + '" data-a="' + x + '">' + t + '</button>'); };
          if (b.status === 'asked') { B('accept', 'Accept'); B('decline', 'Decline', 1); } if (b.status === 'booked') B('dropped', 'Dropped off'); if (b.status === 'dropped') B('done', 'Picked up'); if (b.status === 'accepted' || b.status === 'booked') B('cancel', 'Cancel booking', 1); if (b.status === 'dropped' || b.status === 'done') B('extra', 'Add extra charge', 1); if (b.deposit && b.status === 'booked' && ['due', 'link'].indexOf(b.deposit.status) > -1) B('waive', 'Skip the deposit', 1); var canClaim = b.deposit && ['held', 'paid'].indexOf(b.deposit.status) > -1 && ['dropped', 'done'].indexOf(b.status) > -1;
          return '<div class="dz-row"><h3>' + esc(b.item) + ' ' + chip(b.status) + '</h3><p><b>' + day(b.from) + ' to ' + day(b.to) + '</b> · ' + nd(b.days) + ' · ' + b.miles + ' mi away · you get <b>' + money(b.owner_cents) + '</b>' + (b.paid_out ? ' (sent)' : b.on_hold ? ' (on hold while we check a problem)' : b.pay_on ? ' (pays ' + day(b.pay_on) + ')' : '') + '</p><p>' + esc(b.first_name) + ' · ' + esc(b.use) + ': ' + esc(b.what) + '</p>' +
            (b.customer ? '<p>' + esc(b.customer.name) + ' · <a href="tel:' + esc(b.customer.phone) + '">' + esc(b.customer.phone) + '</a><br>' + esc(b.customer.address) + (b.spot ? '<br>Spot: ' + esc(b.spot) : '') + '</p>' : b.status === 'accepted' || b.status === 'asked' ? '<p><small>You get the address and phone number when they pay.</small></p>' : '') +
            (b.deposit ? '<p>Deposit ' + money(b.deposit.cents) + ': ' + DEP[b.deposit.status] + '</p>' + (b.deposit.claim ? claimHtml(b.deposit.claim) : '') : '') + b.extras.map(function (x) { return '<p>Extra ' + money(x.cents) + ': ' + esc(x.note) + ' (' + (x.status === 'paid' ? 'paid' : 'not paid yet') + ')</p>'; }).join('') + (a.length ? '<div class="dz-acts">' + a.join('') + '</div>' : '') + (canClaim ? '<details><summary>Report damage and claim the deposit</summary><form class="dz-form" data-claim="' + esc(b.id) + '"><label>How much, up to ' + money(b.deposit.cents) + ' ($)<input name="amount" type="number" min="1" max="' + b.deposit.cents / 100 + '" step="0.01" required></label><label>What was damaged or missing?<textarea name="note" required maxlength="600"></textarea></label><label>Photos (up to 4)<input type="file" name="pics" accept="image/*" multiple required></label><button class="btn small">Send claim</button><small>The customer sees this and can answer. Hermzo decides. Claim within 24 hours of pickup.</small></form></details>' : '') + '</div>';
        }).join('') || '<p>No bookings yet. We’ll email you when someone asks for your dates.</p>') +
        '<h2>Your listings</h2>' + j.listings.map(function (l) {
          return '<div class="dz-row dz-l">' + photo(l.photos[0], l.title) + '<div><h3>' + esc(l.title) + ' ' + (l.paused ? chip('done', 'Paused') : chip(l.status)) + '</h3><p>' + money(l.price_cents) + ' for ' + nd(l.days_included) + ' · ' + l.count + ' available · up to ' + l.radius_mi + ' mi</p>' + (l.why && l.status === 'rejected' ? '<p>' + esc(l.why) + '</p>' : '') +
            '<div class="dz-acts"><button class="btn small ghost" data-l="' + esc(l.id) + '" data-a="' + (l.paused ? 'resume' : 'pause') + '">' + (l.paused ? 'Turn back on' : 'Pause') + '</button><button class="btn small ghost" data-l="' + esc(l.id) + '" data-a="remove">Remove</button></div>' +
            '<details><summary>Change prices</summary><form class="dz-form" data-f="prices" data-l="' + esc(l.id) + '"><div class="r3"><label>Price ($)<input name="price" type="number" step="0.01" value="' + l.price_cents / 100 + '"></label><label>Days included<input name="days_included" type="number" value="' + l.days_included + '"></label><label>Extra day ($)<input name="extra_day" type="number" step="0.01" value="' + l.extra_day_cents / 100 + '"></label>' + (l.waste ? '<label>Tons included<input name="tons_included" type="number" step="0.5" value="' + l.tons_included + '"></label><label>Extra ton ($)<input name="extra_ton" type="number" step="0.01" value="' + l.extra_ton_cents / 100 + '"></label>' : '<label>Deposit ($)<input name="deposit" type="number" min="0" max="2000" step="0.01" value="' + l.deposit_cents / 100 + '"></label>') + '<label>How many<input name="count" type="number" value="' + l.count + '"></label><label>Miles you deliver<input name="radius_mi" type="number" value="' + l.radius_mi + '"></label></div><button class="btn small">Save</button></form></details>' +
            '<details><summary>Block dates</summary>' + l.blocked.map(function (x) { return '<p>' + day(x.from) + ' to ' + day(x.to) + ' <button class="btn small ghost" data-l="' + esc(l.id) + '" data-a="unblock" data-from="' + esc(x.from) + '" data-to="' + esc(x.to) + '">Open again</button></p>'; }).join('') + '<form class="dz-form" data-f="block" data-l="' + esc(l.id) + '"><div class="r2"><label>First day<input type="date" name="from" required></label><label>Last day<input type="date" name="to" required></label></div><button class="btn small">Block</button></form></details></div></div>';
        }).join('') + '<p><a href="/rentals/list-yours/">List another one</a></p>';
    };
    var act = function (p) { return p.then(function (j) { draw(j); say($('hMsg'), 'Saved.', true); }).catch(function (e) { say($('hMsg'), e.message); $('hMsg').scrollIntoView({ block: 'center' }); }); };
    H.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-a],button[data-bank]'); if (!b) return;
      if (b.dataset.bank === 'go') { b.disabled = true; api(base + '/bank', { k: k }).then(function (r) { location.href = safe(r.url); }).catch(function (er) { say($('hMsg'), er.message); $('hMsg').scrollIntoView({ block: 'center' }); b.disabled = false; }); return; }
      if (b.dataset.bank === 'check') return act(api(base + '/bank/check', { k: k }));
      var body = { k: k, action: b.dataset.a };
      if (body.action === 'cancel' && !confirm('Cancel this booking? If the customer paid, they get a full refund.')) return;
      if (body.action === 'remove' && !confirm('Remove this listing?')) return;
      if (body.action === 'extra') { body.amount = prompt('How much is the extra charge, in dollars?'); if (!body.amount) return; body.note = prompt('What is it for? Example: 1.5 extra tons, dump ticket emailed. For damage, email the customer a photo first.'); if (!body.note) return; }
      if (b.dataset.from) { body.from = b.dataset.from; body.to = b.dataset.to; }
      b.disabled = true; act(api(base + (b.dataset.b ? '/booking/' + b.dataset.b : '/listing/' + b.dataset.l), body)).then(function () { b.disabled = false; });
    });
    H.addEventListener('submit', function (e) {
      var c = e.target.closest('form[data-claim]'); if (!c) return; e.preventDefault(); var btn = c.querySelector('button'), body = form(c); body.k = k; body.action = 'claim'; btn.disabled = true;
      Promise.all([].slice.call(c.pics.files, 0, 4).map(function (x) { return shrink(x).catch(function () { return null; }); })).then(function (r) { body.photos = r.filter(Boolean); return act(api(base + '/booking/' + c.dataset.claim, body)); }).then(function () { btn.disabled = false; });
    });
    H.addEventListener('submit', function (e) { var x = e.target.closest('form[data-f]'); if (!x) return; e.preventDefault(); var b = form(x); b.k = k; b.action = x.dataset.f; act(api(base + '/listing/' + x.dataset.l, b)); });
    (qs.get('bank') ? api(base + '/bank/check', { k: k }) : api(base + '?k=' + encodeURIComponent(k || ''))).then(draw).catch(function (e) { H.innerHTML = '<h1>' + esc(e.message) + '</h1><p>Lost your link? Email support@hermzo.com from the address you signed up with.</p>'; });
  }

  // ---------- customer's booking page ----------
  if ($('dzBooking')) {
    var bid = qs.get('b'), bk = qs.get('k'), X = $('dzBooking'), tries = 0;
    var T = { asked: ['We asked the owner', 'They have 24 hours to answer. We’ll email you. You haven’t been charged.'], accepted: ['Accepted. Pay to lock it in', ''], booked: ['You’re booked', 'The owner will call or text you about the drop-off time.'], dropped: ['It’s been dropped off', 'Not there, or something wrong? Tell us below within 24 hours.'], done: ['All done', 'Thanks for renting on Hermzo.'], declined: ['The owner couldn’t take your dates', 'You haven’t been charged.'], expired: ['This booking closed', 'It wasn’t answered or paid in time. You haven’t been charged.'], cancelled: ['Cancelled', ''] };
    var drawB = function (b) {
      var t = T[b.status] || [b.status, ''], waiting = qs.get('paid') && b.status === 'accepted';
      X.innerHTML = '<p class="eyebrow">Booking ' + esc(b.code) + '</p><h1>' + (waiting ? 'Checking your payment…' : t[0]) + '</h1><p class="lead">' + (waiting ? 'This usually takes a few seconds.' : b.refunded_cents ? 'We refunded ' + money(b.refunded_cents) + '. It can take 5–10 business days to show.' : t[1]) + '</p>' +
        (b.pay_url && !waiting ? '<div class="acts"><a class="btn" href="' + esc(safe(b.pay_url)) + '">Pay ' + money(b.total_cents) + '</a></div><p>Pay by ' + new Date(b.pay_by).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) + ' to keep your dates.</p>' : '') + b.extras.map(function (x) { return '<div class="dz-row"><h3>Extra charge: ' + money(x.cents) + '</h3><p>' + esc(x.note) + '</p>' + (x.pay_url ? '<a class="btn small" href="' + esc(safe(x.pay_url)) + '">Pay it</a> <small>Don’t agree? Email support@hermzo.com before you pay.</small>' : '<p>Paid</p>') + '</div>'; }).join('') +
        '<ul class="dz-facts"><li><span>Rental</span><b>' + esc(b.item) + '</b></li><li><span>Drop-off</span><b>' + day(b.from) + '</b></li><li><span>Pickup</span><b>' + day(b.to) + '</b></li><li><span>Where</span><b>' + esc(b.address) + '</b></li>' + (b.owner ? '<li><span>Owner</span><b>' + esc(b.owner.name) + '<br><a href="tel:' + esc(b.owner.phone) + '">' + esc(b.owner.phone) + '</a></b></li>' : '') + '<li><span>Total</span><b>' + money(b.total_cents) + '</b></li>' + (b.deposit ? '<li><span>Refundable deposit</span><b>' + money(b.deposit.cents) + '<br>' + (b.deposit.status === 'link' ? 'Needs you' : b.status === 'cancelled' ? 'Not kept' : DEP[b.deposit.status]) + '</b></li>' : '') + '</ul>' + (b.deposit && b.deposit.pay_url && b.status === 'booked' ? '<div class="dz-row"><h3>Your deposit needs you</h3><p>Your bank didn’t approve it automatically. The owner can’t drop off until it’s done.</p><a class="btn small" href="' + esc(safe(b.deposit.pay_url)) + '">Finish the deposit</a></div>' : '') + (b.deposit && b.deposit.claim ? claimHtml(b.deposit.claim) + (!b.deposit.claim.reply && b.deposit.claim.decided == null ? '<form class="dz-form" id="bClaim"><label>Your side<textarea name="text" required maxlength="800" placeholder="What happened? Mention photos you took."></textarea></label><button class="btn small">Send my answer</button></form>' : '') : '') + '<p class="dz-msg" id="bMsg" role="status"></p>' +
        (b.can_cancel ? '<div class="dz-acts"><button class="btn small ghost" id="bCancel">Cancel booking</button></div>' : '') + (['booked', 'dropped', 'done'].indexOf(b.status) > -1 ? (b.problem ? '<p>We got your report and we’re looking into it.</p>' : '<details><summary>Report a problem</summary><form class="dz-form" id="bProb"><label>What went wrong?<textarea name="text" required></textarea></label><button class="btn small">Send</button></form></details>') : '') + (['declined', 'expired', 'cancelled'].indexOf(b.status) > -1 ? '<div class="acts"><a class="btn" href="/rentals/">Find another one</a></div>' : '');
      if (b.can_review) X.insertAdjacentHTML('beforeend', '<form class="card dz-form" id="bRev" style="margin-top:22px"><fieldset><legend>How was it?</legend><div class="dz-stars">' + [1, 2, 3, 4, 5].map(function (n) { return '<label><input type="radio" name="stars" value="' + n + '" required><span>' + n + ' ★</span></label>'; }).join('') + '</div></fieldset><label>Anything to add? (optional)<textarea name="text" maxlength="600"></textarea></label><button class="btn small">Post review</button><small>Your first name shows with it.</small></form>');
      if (b.review) X.insertAdjacentHTML('beforeend', '<p>You gave it ' + b.review.stars + ' of 5 stars. Thank you!</p>');
      var send = function (p, body) { body.k = bk; api('/booking/' + encodeURIComponent(bid) + p, body).then(function (j) { drawB(j.booking); }).catch(function (e) { say($('bMsg'), e.message); }); };
      if ($('bCancel')) $('bCancel').onclick = function () { if (confirm('Cancel this booking?')) send('/cancel', {}); };
      if ($('bClaim')) $('bClaim').onsubmit = function (e) { e.preventDefault(); send('/claim-reply', form(e.target)); };
      if ($('bRev')) $('bRev').onsubmit = function (e) { e.preventDefault(); send('/review', form(e.target)); };
      if ($('bProb')) $('bProb').onsubmit = function (e) { e.preventDefault(); send('/problem', form(e.target)); };
      if (waiting && tries++ < 15) setTimeout(getB, 2000);
    };
    var getB = function () { api('/booking/' + encodeURIComponent(bid || '') + '?k=' + encodeURIComponent(bk || '')).then(function (j) { drawB(j.booking); }).catch(function (e) { X.innerHTML = '<h1>' + esc(e.message) + '</h1>'; }); };
    getB();
  }
})();
