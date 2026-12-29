// admin/ops2.js — Dec 29, 2026 (owner: "make hermzo admin look like sudgo admin and all the features", "see who's online at
// all times", "no 24/7 chat but you can submit a request how sudgo does it").
// Adds Sudgo's admin features that Hermzo didn't have:
//   • Who's online: a pill in the header on every tab (drivers online now / free / on a job) → list incl. last 7 days
//   • Jobs → Map: full-screen map with filters (drivers, jobs, done today, busy zones, city, auto-fit) + online lists
//   • Customers → Support: inbox of help requests (website "Get help" form) and driver messages; reply by email/push
//   • Money → Promos: promo codes, customer referrals, Hermzo credit
//   • Money → Growth: "Where bookings came from" (paid bookings by channel)
// Uses window.HZA from admin/index.html. Server: hermzo-server/hermzo/{support,promos,sources}.js and /admin/live.
(function () {
  var A = window.HZA; if (!A) return;
  var $ = function (s) { return document.getElementById(s); };
  var esc = A.esc, money = A.money;
  var ago = function (iso) { if (!iso) return 'never'; var m = (Date.now() - new Date(iso).getTime()) / 60000; return m < 1 ? 'just now' : m < 60 ? Math.round(m) + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago'; };
  var when = function (iso) { try { return new Date(iso).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); } catch (e) { return ''; } };
  var VEH = { car: 'Car', pickup_trailer: 'Pickup', cargo_van: 'Cargo van', box_truck: 'Box truck' };

  // ── styles ──
  var css = document.createElement('style');
  css.textContent = [
    '.o2-split{display:grid;grid-template-columns:minmax(0,1fr) 380px;gap:14px;height:calc(100vh - 150px);min-height:520px}',
    '#omap2{height:100%;border-radius:16px;border:1px solid var(--line);overflow:hidden}',
    '.o2-side{overflow:auto;display:flex;flex-direction:column;gap:12px}',
    '.o2-bar{font:500 .8rem var(--mono);color:var(--sub);margin-bottom:10px}.o2-bar b{color:var(--txt)}',
    '.o2-wr{display:flex;justify-content:space-between;gap:8px;padding:7px 4px;border-bottom:1px solid var(--line);cursor:pointer;align-items:center}.o2-wr:hover{background:var(--hov)}',
    '.o2-wr .dot{margin-right:7px}',
    '.o2-h5{font:600 .7rem var(--mono);letter-spacing:1.2px;color:var(--dim);margin:10px 0 4px;text-transform:uppercase}',
    '.o2-chk{display:flex;gap:12px;flex-wrap:wrap;font-size:.86rem}.o2-chk label{display:flex;gap:6px;align-items:center;cursor:pointer}',
    '.o2-pin{width:14px;height:14px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 2px rgba(0,0,0,.35),0 4px 12px rgba(0,0,0,.5)}',
    '.o2-zone{border-radius:50%;background:rgba(255,77,106,.18);border:1.5px dashed rgba(255,77,106,.8)}',
    '.sp-wrap{display:grid;grid-template-columns:360px minmax(0,1fr);gap:14px;min-height:560px}',
    '.sp-list{overflow:auto;max-height:calc(100vh - 220px)}',
    '.sp-item{padding:11px 12px;border:1px solid var(--line);border-radius:12px;margin-bottom:8px;cursor:pointer;background:var(--card)}.sp-item:hover{border-color:var(--line2)}',
    '.sp-item.on{border-color:var(--or);box-shadow:0 0 0 1px rgba(249,115,22,.35)}.sp-item.un b.nm::after{content:" ●";color:var(--or)}',
    '.sp-msgs{display:flex;flex-direction:column;gap:10px;max-height:calc(100vh - 430px);min-height:200px;overflow:auto;padding:4px}',
    '.sp-m{max-width:80%;padding:10px 12px;border-radius:14px;white-space:pre-wrap;word-wrap:break-word;border:1px solid var(--line)}',
    '.sp-m.user{align-self:flex-start;background:var(--card2)}.sp-m.team{align-self:flex-end;background:rgba(249,115,22,.14);border-color:rgba(249,115,22,.45)}',
    '.sp-meta{font-size:.74rem;color:var(--dim);margin-top:4px}',
    '.pr-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:14px}',
    '.o2-tbl{width:100%;border-collapse:collapse;font-size:.88rem}.o2-tbl th,.o2-tbl td{text-align:left;padding:8px 6px;border-bottom:1px solid var(--line);vertical-align:top}',
    '.src-row{display:grid;grid-template-columns:170px minmax(0,1fr) 110px;gap:10px;align-items:center;margin:7px 0;font-size:.88rem}',
    '.src-bar{height:10px;border-radius:6px;background:linear-gradient(90deg,#F97316,#FB923C);box-shadow:0 0 12px rgba(249,115,22,.4)}',
    '#onlinePill{cursor:pointer}',
    '#prExp{background:var(--card2);color:var(--txt);border:1px solid var(--line2);border-radius:10px;padding:9px 12px;min-height:40px;width:100%;color-scheme:dark}',
    '[data-theme=light] #prExp{color-scheme:light}',
    '@media(max-width:1000px){.o2-split,.sp-wrap{grid-template-columns:1fr;height:auto}#omap2{height:60vh}.sp-msgs{max-height:none}}',
  ].join('\n');
  document.head.appendChild(css);

  // ── tabs + sections ──
  function addTab(gp, v, label, afterV, badgeId) {
    var tabs = $('tabs'); if (!tabs || tabs.querySelector('[data-v="' + v + '"]')) return;
    var b = document.createElement('button'); b.className = 'tab hidden'; b.dataset.gp = gp; b.dataset.v = v;
    b.innerHTML = label + (badgeId ? '<span class="badge hidden" id="' + badgeId + '"></span>' : '');
    var ref = afterV ? [].slice.call(tabs.querySelectorAll('[data-gp="' + gp + '"]')).pop() : null;
    if (ref && ref.nextSibling) tabs.insertBefore(b, ref.nextSibling); else tabs.appendChild(b);
  }
  function addSection(v, html) {
    if ($('v-' + v)) return;
    var home = $('v-home'); if (!home) return;
    var sec = document.createElement('section'); sec.className = 'view hidden'; sec.id = 'v-' + v; sec.innerHTML = html;
    home.parentNode.appendChild(sec);
  }
  addTab('jobs', 'map', 'Map', true);
  addTab('customers', 'support', 'Support', true, 'bSup');
  addTab('money', 'promos', 'Promos', true);
  addTab('ai', 'askai', '💬 Ask AI', true);

  addSection('map', '<div class="wrap" style="max-width:none">' +
    '<div class="row" style="justify-content:space-between;margin-bottom:10px"><h2>Map</h2><div class="row">' +
    '<select class="input" id="omCity" style="width:auto"><option value="">All cities</option></select>' +
    '<div class="o2-chk"><label><input type="checkbox" id="omDrv" checked> Drivers</label><label><input type="checkbox" id="omJobs" checked> Jobs</label><label><input type="checkbox" id="omDone" checked> Done today</label><label><input type="checkbox" id="omZones" checked> Busy zones</label><label><input type="checkbox" id="omFit" checked> Auto-fit</label></div></div></div>' +
    '<div class="o2-bar" id="omCounts">Loading…</div>' +
    '<div class="o2-split"><div id="omap2"></div><div class="o2-side"><div class="card"><div id="omWho"></div></div>' +
    '<div class="card small"><b>Legend</b><div class="sub" style="margin-top:6px;line-height:1.9">' +
    '<span class="dot" style="background:#22E58A"></span> free · <span class="dot" style="background:#3D7BFF"></span> on a job · <span class="dot" style="background:#64748B"></span> offline (last seen)<br>' +
    'Paid jobs: <span class="dot" style="background:#FFB020"></span> needs a driver · <span class="dot" style="background:#22D3EE"></span> in progress · <span class="dot" style="background:#A3A3A3"></span> done today<br>' +
    '<span class="dot" style="background:#FF4D6A"></span> busy zone: 2+ paid jobs close together waiting for a driver. Unpaid requests aren’t shown.</div></div></div></div></div>');

  addSection('support', '<div class="wrap" style="max-width:1400px">' +
    '<div class="row" style="justify-content:space-between"><div><h2>Support inbox</h2><p class="sub" style="margin:4px 0 0">Requests Hermzo AI hands to the team (when they leave an email), help requests and driver messages. Your reply goes to them by email (drivers also get a push). Live chats are under Hermzo AI → AI chat.</p></div>' +
    '<div class="seg" id="spSeg"><button data-s="open" class="on">Open</button><button data-s="waiting">Waiting on them</button><button data-s="closed">Closed</button><button data-s="all">All</button></div></div>' +
    '<div class="sp-wrap" style="margin-top:14px"><div><input class="input" id="spQ" type="search" placeholder="Search name, email, HZ code, S- number…" style="margin-bottom:10px"><div class="sp-list" id="spList"></div></div>' +
    '<div class="card" id="spPane"><p class="dim">Pick a request.</p></div></div></div>');

  addSection('promos', '<div class="wrap">' +
    '<h2>Promos &amp; referrals</h2><p class="sub" style="margin:4px 0 14px">Promo codes come off the price at checkout (one use per customer). Every customer gets a referral code on their tracking page after a finished job: their friend gets money off a first booking, and they get Hermzo credit when the friend’s job is done. Discounts never go below what the crew is paid plus card fees.</p>' +
    '<div class="stats" id="prStats"></div>' +
    '<div class="pr-grid">' +
    '<div class="card"><h3>New promo code</h3><div class="fgrid" style="margin-top:10px">' +
      '<label class="f">Code<input id="prCode" type="text" placeholder="SPRING20" style="text-transform:uppercase"></label>' +
      '<label class="f">Discount<div class="row" style="flex-wrap:nowrap"><input id="prVal" type="number" min="1" step="1" placeholder="20"><select id="prKind" style="width:auto"><option value="amount">$ off</option><option value="percent">% off</option></select></div></label>' +
      '<label class="f">Max uses (blank = unlimited)<input id="prMax" type="number" min="1"></label>' +
      '<label class="f">Expires (optional)<input id="prExp" type="date"></label>' +
      '<label class="f">Max $ off (for % codes)<input id="prCap" type="number" min="1"></label>' +
      '<label class="f">Label customers see<input id="prLabel" type="text" placeholder="Spring special: $20 off"></label></div>' +
      '<label class="row small" style="margin:10px 0"><input type="checkbox" id="prFirst" style="width:auto;min-height:0"> First booking only</label>' +
      '<button class="btn pri" id="prSave">Save code</button></div>' +
    '<div class="card"><h3>Referrals</h3><div class="fgrid" style="margin-top:10px">' +
      '<label class="f">Friend gets ($ off first booking)<input id="rfFriend" type="number" min="0"></label>' +
      '<label class="f">Customer earns ($ credit)<input id="rfCredit" type="number" min="0"></label></div>' +
      '<label class="row small" style="margin:10px 0"><input type="checkbox" id="rfOn" style="width:auto;min-height:0"> Referrals on</label>' +
      '<button class="btn" id="rfSave">Save</button><p class="small sub" id="rfStats" style="margin-top:10px"></p>' +
      '<h3 style="margin-top:18px">Give a customer credit</h3><div class="fgrid" style="margin-top:10px">' +
      '<label class="f">Customer email<input id="crEmail" type="email"></label><label class="f">Amount ($, negative to remove)<input id="crAmt" type="number" step="1"></label></div>' +
      '<label class="f" style="margin-top:8px">Note<input id="crNote" type="text" placeholder="Sorry for the late crew"></label>' +
      '<button class="btn" id="crSave" style="margin-top:10px">Save credit</button></div></div>' +
    '<div class="card" style="margin-top:14px"><h3>Codes</h3><div style="overflow:auto"><table class="o2-tbl" id="prCodes"></table></div></div>' +
    '<div class="pr-grid" style="margin-top:14px"><div class="card"><h3>Credit balances</h3><div id="prCredits" style="margin-top:8px"></div></div>' +
    '<div class="card"><h3>Recent uses</h3><div id="prUses" style="margin-top:8px"></div></div></div></div>');

  addSection('askai', '<div class="wrap" style="max-width:980px">' +
    '<div class="row" style="justify-content:space-between"><div><h2>Ask Hermzo AI</h2><p class="sub" style="margin:4px 0 0">Run operations by talking: “what needs me today?”, “who can take HZ-…?”, “send HZ-… a pay link for $180”, “move it to Friday morning”. It looks things up on its own; anything that changes a job, money or messages a customer comes back as a button you click.</p></div><button class="btn sm" id="aiClear">New chat</button></div>' +
    '<div class="card" style="margin-top:14px"><div id="aiMsgs" class="sp-msgs" style="max-height:calc(100vh - 360px);min-height:260px"></div>' +
    '<div class="row" style="margin-top:10px;flex-wrap:nowrap"><textarea id="aiQ" rows="2" placeholder="Ask anything about jobs, drivers, money…" style="flex:1"></textarea><button class="btn pri" id="aiSend">Ask</button></div>' +
    '<div class="row small" style="margin-top:8px;gap:6px" id="aiChips"></div></div></div>');
  // ── who's online (header pill, every tab) ──
  var live = null;
  (function () {
    var hr = document.querySelector('.hdr-r'); if (!hr || $('onlinePill')) return;
    var pill = document.createElement('button'); pill.className = 'pill'; pill.id = 'onlinePill'; pill.title = 'Who’s online';
    pill.innerHTML = '<span class="dot g"></span><span id="onlineTxt">— online</span>';
    hr.insertBefore(pill, hr.firstChild.nextSibling || hr.firstChild);
    pill.addEventListener('click', function () {
      A.openDrawer('<div class="row" style="justify-content:space-between"><h2>Who’s online</h2><button class="btn sm" data-close>Close</button></div><div id="whoDrawer" style="margin-top:10px"></div><p style="margin-top:12px"><button class="btn sm" id="whoMap">Open the map</button></p>');
      paintWho($('whoDrawer'), '');
      $('whoMap').onclick = function () { A.closeDrawer(); A.show('map'); };
    });
  })();
  function drvState(d) { return !d.online ? 'off' : d.busy ? 'busy' : 'free'; }
  var STC = { free: '#22E58A', busy: '#3D7BFF', off: '#64748B' }, STL = { free: 'free', busy: 'on a job', off: 'offline' };
  function inCity(d, city) { return !city || d.city === city; }
  function paintWho(box, city) {
    if (!box) return;
    if (!live) { box.innerHTML = '<p class="dim">Loading…</p>'; return; }
    var drv = (live.drivers || []).filter(function (d) { return inCity(d, city); });
    var on = drv.filter(function (d) { return d.online; }).sort(function (a, b) { return (a.busy - b.busy) || String(a.full_name).localeCompare(b.full_name); });
    var was = drv.filter(function (d) { return !d.online && d.last_seen_at && Date.now() - new Date(d.last_seen_at).getTime() < 7 * 864e5; })
      .sort(function (a, b) { return new Date(b.last_seen_at) - new Date(a.last_seen_at); });
    var row = function (d) { var s = drvState(d); return '<div class="o2-wr" data-drv="' + esc(d.user_id) + '"><span><span class="dot" style="background:' + STC[s] + '"></span>' + esc(d.full_name || 'Driver') + (d.city ? ' <span class="dim small">' + esc(d.city) + '</span>' : '') + (d.vehicle ? ' <span class="dim small">· ' + esc(VEH[d.vehicle.type] || d.vehicle.type) + '</span>' : '') + '</span><span class="small ' + (d.online ? '' : 'dim') + '">' + (d.online ? STL[s] : 'last on ' + ago(d.last_seen_at)) + '</span></div>'; };
    box.innerHTML = '<div class="o2-h5">Online now · ' + on.length + '</div>' + (on.map(row).join('') || '<div class="dim small">Nobody right now</div>') +
      '<div class="o2-h5">Was online · last 7 days · ' + was.length + '</div>' + (was.map(row).join('') || '<div class="dim small">No one yet</div>');
    box.onclick = function (e) { var r = e.target.closest('[data-drv]'); if (!r) return; var d = (live.drivers || []).find(function (x) { return x.user_id === r.dataset.drv; }); if (om && d && d.last_lat != null && !$('v-map').classList.contains('hidden')) om.setView([d.last_lat, d.last_lng], Math.max(om.getZoom(), 12)); A.openDriver(r.dataset.drv); };
  }
  function loadLive() {
    return A.api('/admin/live').then(function (j) {
      live = j;
      var on = (j.drivers || []).filter(function (d) { return d.online; }), free = on.filter(function (d) { return !d.busy; }).length;
      var t = $('onlineTxt'); if (t) t.textContent = on.length + ' online · ' + free + ' free';
      if (view === 'map') paintMap();
      var wd = $('whoDrawer'); if (wd) paintWho(wd, '');
    }).catch(function () {});
  }
  setInterval(function () { if (!document.hidden) loadLive(); }, 30000);
  setTimeout(loadLive, 1500);

  // ── Map ──
  var om = null, omLayers = null, omFitted = false, view = '';
  function initMap() {
    if (om || typeof L === 'undefined') return;
    om = L.map('omap2', { zoomControl: true, preferCanvas: false }).setView([31.0, -97.5], 6);
    var dark = A.theme() !== 'light';
    var T = function (n) { return 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_' + n + '/MapServer/tile/{z}/{y}/{x}'; };
    L.tileLayer(T(dark ? 'Dark_Gray_Base' : 'Light_Gray_Base'), { maxZoom: 20, maxNativeZoom: 16, attribution: 'Tiles © Esri' }).addTo(om);
    L.tileLayer(T(dark ? 'Dark_Gray_Reference' : 'Light_Gray_Reference'), { maxZoom: 20, maxNativeZoom: 16, pane: 'overlayPane', opacity: .9 }).addTo(om);
    omLayers = L.layerGroup().addTo(om);
    ['omCity', 'omDrv', 'omJobs', 'omDone', 'omZones', 'omFit'].forEach(function (id) { $(id).addEventListener('change', function () { omFitted = false; paintMap(); }); });
  }
  var pin = function (color, size) { return L.divIcon({ className: '', html: '<div class="o2-pin" style="background:' + color + ';width:' + (size || 14) + 'px;height:' + (size || 14) + 'px"></div>', iconSize: [size || 14, size || 14], iconAnchor: [(size || 14) / 2, (size || 14) / 2] }); };
  function jobColor(s) { return ['searching', 'unassigned'].includes(s) ? '#FFB020' : ['requested', 'pending_payment'].includes(s) ? '#F97316' : '#22D3EE'; }
  function paintMap() {
    if (!om || !live) return;
    if (om._popup && om.hasLayer(om._popup)) return; // a popup is open: don't close it under the mouse
    var city = $('omCity').value;
    var sel = $('omCity');
    if (sel.options.length < 2) {
      var cs = {}; (live.drivers || []).concat(live.jobs || []).forEach(function (x) { if (x.city) cs[x.city] = 1; });
      Object.keys(cs).sort().forEach(function (c) { var o = document.createElement('option'); o.value = c; o.textContent = c.replace(/-/g, ' ').replace(/\b\w/g, function (m) { return m.toUpperCase(); }); sel.appendChild(o); });
    }
    omLayers.clearLayers(); var pts = [];
    var drv = (live.drivers || []).filter(function (d) { return inCity(d, city) && d.last_lat != null && (d.online || (d.last_seen_at && Date.now() - new Date(d.last_seen_at).getTime() < 7 * 864e5)); });
    var allJobs = (live.jobs || []).filter(function (j) { return inCity(j, city); });
    // Dec 29 (owner, like Sudgo): unpaid requests don't go on the map, only paid jobs (need a driver / in progress)
    var jobs = allJobs.filter(function (j) { return j.pickup_lat != null && !(['requested', 'pending_payment'].indexOf(j.status) > -1 && !j.paid_at); });
    var done = (live.done_today || []).filter(function (j) { return inCity(j, city) && (j.dropoff_lat != null || j.pickup_lat != null); });
    if ($('omDrv').checked) drv.forEach(function (d) {
      var s = drvState(d), ll = [d.last_lat, d.last_lng]; pts.push(ll);
      L.marker(ll, { icon: pin(STC[s], d.online ? 16 : 12), zIndexOffset: d.online ? 500 : 0 }).bindPopup('<b>' + esc(d.full_name || 'Driver') + '</b><br>' + (d.online ? STL[s] : 'last on ' + ago(d.last_seen_at)) + (d.vehicle ? '<br>' + esc(VEH[d.vehicle.type] || '') : '') + '<br><a href="#" data-od="' + esc(d.user_id) + '">Open driver</a>').addTo(omLayers);
    });
    if ($('omJobs').checked) jobs.forEach(function (j) {
      var ll = [j.pickup_lat, j.pickup_lng]; pts.push(ll);
      L.marker(ll, { icon: pin(jobColor(j.status), 13) }).bindPopup('<b>HZ-' + esc(j.code) + '</b> · ' + esc(A.status(j.status)) + '<br>' + esc(j.pickup_address || '') + (j.driver_name ? '<br>Driver: ' + esc(j.driver_name) : '') + '<br>' + money(j.total_cents || 0) + '<br><a href="#" data-oj="' + esc(j.id) + '">Open job</a>').addTo(omLayers);
    });
    if ($('omDone').checked) done.forEach(function (j) {
      var ll = j.dropoff_lat != null ? [j.dropoff_lat, j.dropoff_lng] : [j.pickup_lat, j.pickup_lng]; pts.push(ll);
      L.marker(ll, { icon: pin('#A3A3A3', 10), opacity: .8 }).bindPopup('<b>HZ-' + esc(j.code) + '</b> · done ' + ago(j.delivered_at) + '<br><a href="#" data-oj="' + esc(j.id) + '">Open job</a>').addTo(omLayers);
    });
    // busy zones: 2+ jobs waiting for a driver within ~5 miles of each other
    var zones = [];
    if ($('omZones').checked) {
      var waiting = jobs.filter(function (j) { return ['searching', 'unassigned'].includes(j.status); });
      var used = {};
      waiting.forEach(function (a, i) {
        if (used[i]) return; var grp = [a]; used[i] = 1;
        waiting.forEach(function (b, k) { if (!used[k] && Math.abs(a.pickup_lat - b.pickup_lat) < 0.07 && Math.abs(a.pickup_lng - b.pickup_lng) < 0.08) { grp.push(b); used[k] = 1; } });
        if (grp.length >= 2) {
          var lat = grp.reduce(function (s, x) { return s + x.pickup_lat; }, 0) / grp.length, lng = grp.reduce(function (s, x) { return s + x.pickup_lng; }, 0) / grp.length;
          zones.push(grp); L.circle([lat, lng], { radius: 6000, color: '#FF4D6A', weight: 1.5, dashArray: '6 6', fillColor: '#FF4D6A', fillOpacity: .15 }).bindTooltip(grp.length + ' jobs waiting here').addTo(omLayers);
        }
      });
    }
    var on = (live.drivers || []).filter(function (d) { return d.online && inCity(d, city); });
    $('omCounts').innerHTML = '<b>' + on.length + '</b> online · <b>' + on.filter(function (d) { return !d.busy; }).length + '</b> free · <b>' + on.filter(function (d) { return d.busy; }).length + '</b> on jobs · <b style="color:#FFB020">' +
      jobs.filter(function (j) { return ['searching', 'unassigned'].includes(j.status); }).length + '</b> need a driver · <b>' + allJobs.filter(function (j) { return ['requested', 'pending_payment'].includes(j.status) && !j.paid_at; }).length + '</b> unpaid requests (not on map) · <b>' + done.length + '</b> done today' +
      (zones.length ? ' · <b style="color:#FF4D6A">' + zones.length + '</b> busy zone' + (zones.length > 1 ? 's' : '') : '') + ' <span class="dim">· updates every 30 s</span>';
    paintWho($('omWho'), city);
    if ($('omFit').checked && pts.length && !omFitted) { om.fitBounds(pts, { padding: [40, 40], maxZoom: 12 }); omFitted = true; }
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-oj]'); if (a) { e.preventDefault(); A.openJob(a.dataset.oj); return; }
    var d = e.target.closest('[data-od]'); if (d) { e.preventDefault(); A.openDriver(d.dataset.od); }
  });
  setInterval(function () { if (view === 'map' && !document.hidden) loadLive(); }, 30000);

  // ── Support inbox ──
  var sp = { status: 'open', list: [], cur: null };
  function loadSupport() {
    A.api('/admin/support?status=' + sp.status).then(function (j) {
      sp.list = j.threads || [];
      var b = $('bSup'); if (b) { var n = (j.counts || {}).unread || 0; b.textContent = n; b.classList.toggle('hidden', !n); }
      paintSpList();
    }).catch(A.fail);
  }
  function paintSpList() {
    var q = ($('spQ').value || '').trim().toLowerCase();
    var list = sp.list.filter(function (t) { return !q || [t.id, t.name, t.email, t.phone, t.hz, t.last.body].join(' ').toLowerCase().indexOf(q.replace(/^hz-/, '')) >= 0; });
    $('spList').innerHTML = list.map(function (t) {
      return '<div class="sp-item' + (t.unread ? ' un' : '') + (sp.cur === t.id ? ' on' : '') + '" data-sp="' + esc(t.id) + '"><div class="row" style="justify-content:space-between"><b class="nm">' + esc(t.name || 'Someone') + '</b><span class="dim small">' + ago(t.at) + '</span></div>' +
        '<div class="small sub">' + esc(t.id) + ' · ' + (t.kind === 'driver' ? '🚚 Driver' : esc(t.topic_label || '')) + (t.hz ? ' · HZ-' + esc(t.hz) : '') + '</div>' +
        '<div class="small" style="margin-top:4px;color:var(--sub)">' + (t.last.from === 'team' ? '↩ ' : '') + esc(t.last.body) + '</div></div>';
    }).join('') || '<div class="empty">Nothing here.</div>';
  }
  function openThread(id) {
    sp.cur = id; paintSpList();
    $('spPane').innerHTML = '<p class="dim">Loading…</p>';
    A.api('/admin/support/' + encodeURIComponent(id)).then(function (j) {
      var t = j.thread;
      $('spPane').innerHTML = '<div class="row" style="justify-content:space-between;align-items:flex-start"><div><h3>' + esc(t.name || 'Someone') + ' <span class="dim small">' + esc(t.id) + '</span></h3>' +
        '<div class="small sub" style="margin-top:4px">' + (t.kind === 'driver' ? '🚚 Driver · ' : '') + esc(t.topic_label || '') + (t.email ? ' · <a href="mailto:' + esc(t.email) + '">' + esc(t.email) + '</a>' : '') + (t.phone ? ' · <a href="tel:' + esc(t.phone) + '">' + esc(t.phone) + '</a>' : '') +
        (t.delivery_id ? ' · <a href="#" data-oj="' + esc(t.delivery_id) + '">HZ-' + esc(t.hz) + '</a>' : t.hz ? ' · HZ-' + esc(t.hz) + ' (not found)' : '') + (t.page ? ' · from ' + esc(t.page) : '') + '</div></div>' +
        '<select class="input" id="spStatus" style="width:auto"><option value="open">Open</option><option value="waiting">Waiting on them</option><option value="closed">Closed</option></select></div>' +
        '<div class="sp-msgs" id="spMsgs" style="margin:14px 0">' + t.msgs.map(function (m) { return '<div class="sp-m ' + (m.from === 'team' ? 'team' : 'user') + '">' + esc(m.body) + '<div class="sp-meta">' + (m.from === 'team' ? esc(m.by || 'Hermzo') : esc(t.name || 'Them')) + (m.logged_by ? ' (pasted by ' + esc(m.logged_by) + ')' : '') + ' · ' + when(m.at) + '</div></div>'; }).join('') + '</div>' +
        '<textarea id="spReply" rows="4" placeholder="Write your reply… it goes to them by email' + (t.kind === 'driver' ? ' and as a push in the driver app' : '') + '."></textarea>' +
        '<div class="row" style="margin-top:8px"><button class="btn pri" id="spSend">Send reply</button><button class="btn" id="spSendClose">Send &amp; close</button><button class="btn sm" id="spLog" title="They answered by email? Paste it here to keep the thread complete.">Paste their email answer</button></div>';
      $('spStatus').value = t.status;
      var m = $('spMsgs'); m.scrollTop = m.scrollHeight;
      $('spStatus').onchange = function () { A.api('/admin/support/' + encodeURIComponent(id) + '/status', { status: this.value }).then(function () { A.toast('Saved'); loadSupport(); }).catch(A.fail); };
      var send = function (close) { var body = $('spReply').value.trim(); if (!body) { A.toast('Write a reply', true); return; } $('spSend').disabled = $('spSendClose').disabled = true;
        A.api('/admin/support/' + encodeURIComponent(id) + '/reply', { body: body, close: close }).then(function (r) { A.toast(r.sent && (r.sent.email || r.sent.push) ? 'Reply sent' + (r.sent.email ? ' by email' : '') + (r.sent.push ? ' + push' : '') : 'Saved, but nothing could be sent (no email on file?)', !(r.sent && (r.sent.email || r.sent.push))); openThread(id); loadSupport(); }).catch(A.fail); };
      $('spSend').onclick = function () { send(false); };
      $('spSendClose').onclick = function () { send(true); };
      $('spLog').onclick = function () { var body = $('spReply').value.trim(); if (!body) { A.toast('Paste their answer in the box first', true); return; } A.api('/admin/support/' + encodeURIComponent(id) + '/note', { body: body }).then(function () { openThread(id); }).catch(A.fail); };
      loadSupport();
    }).catch(A.fail);
  }
  $('spSeg').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; [].forEach.call(this.children, function (x) { x.classList.toggle('on', x === b); }); sp.status = b.dataset.s; loadSupport(); });
  $('spQ').addEventListener('input', paintSpList);
  $('spList').addEventListener('click', function (e) { var r = e.target.closest('[data-sp]'); if (r) openThread(r.dataset.sp); });
  setInterval(function () { if (!document.hidden) A.api('/admin/support?status=open').then(function (j) { var b = $('bSup'); if (b) { var n = (j.counts || {}).unread || 0; b.textContent = n; b.classList.toggle('hidden', !n); } if (view === 'support' && !$('spReply')) { sp.list = sp.status === 'open' ? j.threads : sp.list; paintSpList(); } }).catch(function () {}); }, 30000);
  setTimeout(function () { A.api('/admin/support?status=open').then(function (j) { var b = $('bSup'); if (b) { var n = (j.counts || {}).unread || 0; b.textContent = n; b.classList.toggle('hidden', !n); } }).catch(function () {}); }, 2500);

  // ── Promos ──
  function loadPromos() {
    A.api('/admin/promos').then(function (j) {
      var s = j.settings || {}, t = j.totals || {}, r = j.referrals || {};
      $('prStats').innerHTML = [['Codes', (j.codes || []).length], ['Bookings with a discount', t.bookings || 0], ['Promo discounts', money(t.promo_cents || 0)], ['Credit used', money(t.credit_cents || 0)]]
        .map(function (x) { return '<div class="stat"><div class="n">' + x[1] + '</div><div class="l">' + x[0] + '</div></div>'; }).join('');
      $('rfFriend').value = Math.round((s.friend_cents || 0) / 100); $('rfCredit').value = Math.round((s.credit_cents || 0) / 100); $('rfOn').checked = !!s.on;
      $('rfStats').textContent = (r.codes_shared || 0) + ' customer codes shared · ' + (r.friends || 0) + ' friends booked · ' + (r.paid || 0) + ' credits earned (' + money(r.credit_given_cents || 0) + ')';
      $('prCodes').innerHTML = '<tr><th>Code</th><th>Discount</th><th>Uses</th><th>Expires</th><th>Rules</th><th>Given</th><th></th></tr>' + ((j.codes || []).map(function (c) {
        return '<tr><td><b class="mono">' + esc(c.code) + '</b>' + (c.label ? '<div class="small dim">' + esc(c.label) + '</div>' : '') + '</td><td>' + (c.kind === 'percent' ? c.value + '%' + (c.max_off_cents ? ' (max ' + money(c.max_off_cents) + ')' : '') : money(c.value)) + '</td>' +
          '<td>' + (c.uses || 0) + (c.max_uses ? ' / ' + c.max_uses : '') + '</td><td>' + (c.expires || '—') + '</td><td class="small">' + (c.first_only ? 'First booking only' : 'Anyone, once') + '</td><td>' + money(c.discount_cents || 0) + '</td>' +
          '<td><button class="btn sm ' + (c.active === false ? 'good' : 'warn') + '" data-pa="' + esc(c.code) + '" data-on="' + (c.active === false ? '1' : '') + '">' + (c.active === false ? 'Turn on' : 'Pause') + '</button></td></tr>';
      }).join('') || '<tr><td colspan="7" class="dim">No codes yet.</td></tr>');
      $('prCredits').innerHTML = (j.credits || []).map(function (c) { return '<div class="o2-wr" style="cursor:default"><span>' + esc(c.email) + '<div class="small dim">' + esc((c.log[0] || {}).note || '') + '</div></span><b>' + money(c.cents) + '</b></div>'; }).join('') || '<div class="empty">No credit balances.</div>';
      $('prUses').innerHTML = (j.uses || []).slice(0, 40).map(function (u) { return '<div class="o2-wr" data-oj="' + esc(u.delivery_id) + '"><span><b>HZ-' + esc(u.hz) + '</b> <span class="small dim">' + esc(u.email || '') + '</span><div class="small sub">' + [u.code ? esc(u.code) + (u.ref_by ? ' (referral)' : '') + ' −' + money(u.promo_cents || 0) : '', u.credit_cents ? 'credit −' + money(u.credit_cents) : ''].filter(Boolean).join(' · ') + '</div></span><span class="small ' + (u.status === 'released' ? 'dim' : '') + '">' + esc(u.status) + '</span></div>'; }).join('') || '<div class="empty">No discounts used yet.</div>';
    }).catch(A.fail);
  }
  $('prSave').addEventListener('click', function () {
    A.api('/admin/promos', { code: $('prCode').value, kind: $('prKind').value, value: $('prVal').value, max_uses: $('prMax').value, expires: $('prExp').value, max_off: $('prCap').value, label: $('prLabel').value, first_only: $('prFirst').checked })
      .then(function (r) { A.toast('Saved ' + r.code); ['prCode', 'prVal', 'prMax', 'prExp', 'prCap', 'prLabel'].forEach(function (id) { $(id).value = ''; }); $('prFirst').checked = false; loadPromos(); }).catch(A.fail);
  });
  $('rfSave').addEventListener('click', function () { A.api('/admin/promos/settings', { on: $('rfOn').checked, friend: $('rfFriend').value, credit: $('rfCredit').value }).then(function () { A.toast('Saved'); loadPromos(); }).catch(A.fail); });
  $('crSave').addEventListener('click', function () { A.api('/admin/credits', { email: $('crEmail').value, amount: $('crAmt').value, note: $('crNote').value }).then(function (r) { A.toast('Balance now ' + money(r.cents)); $('crAmt').value = ''; $('crNote').value = ''; loadPromos(); }).catch(A.fail); });
  $('prCodes').addEventListener('click', function (e) { var b = e.target.closest('[data-pa]'); if (!b) return; A.api('/admin/promos/' + encodeURIComponent(b.dataset.pa) + '/active', { active: !!b.dataset.on }).then(loadPromos).catch(A.fail); });

  // ── Growth: where bookings came from ──
  function loadSources() {
    var sec = $('v-overview'); if (!sec) return;
    var box = $('srcCard');
    if (!box) { box = document.createElement('div'); box.className = 'card'; box.id = 'srcCard'; box.style.marginTop = '14px'; (sec.querySelector('.wrap') || sec).appendChild(box); }
    var on = document.querySelector('#ovSeg button.on'), days = on ? Number(on.dataset.r) || 7 : 7;
    box.innerHTML = '<h3>Where bookings came from <span class="dim small" style="font-weight:400">· paid only · last ' + (days === 1 ? 'day' : days + ' days') + '</span></h3><p class="dim small">Loading…</p>';
    A.api('/admin/sources?days=' + days).then(function (j) {
      var max = Math.max.apply(null, (j.channels || []).map(function (c) { return c.bookings; }).concat([1]));
      box.innerHTML = '<h3>Where bookings came from <span class="dim small" style="font-weight:400">· paid only · last ' + (days === 1 ? 'day' : days + ' days') + ' · ' + j.total + ' bookings, ' + j.tracked + ' with a source</span></h3>' +
        ((j.channels || []).map(function (c) { return '<div class="src-row"><span>' + esc(c.channel) + '</span><div><div class="src-bar" style="width:' + Math.max(3, Math.round(c.bookings / max * 100)) + '%"></div></div><span class="mono small">' + c.bookings + ' · ' + money(c.gross_cents) + '</span></div>'; }).join('') || '<div class="empty" style="margin-top:10px">No paid bookings in this range yet.</div>') +
        ((j.top_landing || []).length ? '<div class="o2-h5" style="margin-top:14px">Pages they landed on first</div>' + j.top_landing.map(function (l) { return '<div class="small">' + (/^\/(?!\/)[\w\-\/.]*$/.test(l.path) ? '<a href="https://hermzo.com' + esc(l.path) + '" target="_blank" rel="noopener">' + esc(l.path) + '</a>' : esc(l.path)) + ' · ' + l.bookings + '</div>'; }).join('') : '') +
        '<p class="small dim" style="margin-top:10px">Bookings made before Dec 29, 2026 have no source and count as Direct.</p>';
    }).catch(function (e) { box.innerHTML = '<h3>Where bookings came from</h3><p class="dim small">' + esc(e.message) + '</p>'; });
  }
  document.addEventListener('click', function (e) { if (e.target.closest('#ovSeg button')) setTimeout(loadSources, 50); });

  // ── Ask AI (owner assistant) ──
  var ai = { msgs: [], busy: false };
  try { ai.msgs = JSON.parse(sessionStorage.getItem('hzAskAi') || '[]'); } catch (e) {}
  var CHIPS = ['What needs me right now?', 'Requests waiting on a price', 'Paid jobs with no driver', 'Today’s numbers', 'Open support requests'];
  function paintAi() {
    var box = $('aiMsgs'); if (!box) return;
    box.innerHTML = (ai.msgs.length ? '' : '<p class="dim">Ask me anything about Hermzo’s jobs, drivers and money.</p>') + ai.msgs.map(function (m, i) {
      var acts = (m.actions || []).map(function (a, k) { return '<div style="margin-top:8px"><button class="btn sm ' + (a.done ? 'good' : a.danger ? 'warn' : 'pri') + '" data-act="' + i + ':' + k + '"' + (a.done ? ' disabled' : '') + '>' + (a.done ? '✓ ' : '') + esc(a.label) + '</button>' + (a.preview ? '<div class="small sub" style="margin-top:4px;white-space:pre-wrap">' + esc(a.preview) + '</div>' : '') + '</div>'; }).join('');
      return '<div class="sp-m ' + (m.role === 'user' ? 'team' : 'user') + '">' + esc(m.content) + acts + '</div>';
    }).join('') + (ai.busy ? '<div class="sp-m user dim">Thinking…</div>' : '');
    box.scrollTop = box.scrollHeight;
    try { sessionStorage.setItem('hzAskAi', JSON.stringify(ai.msgs.slice(-30))); } catch (e) {}
    $('aiChips').innerHTML = CHIPS.map(function (c) { return '<button class="btn sm" data-chip="' + esc(c) + '">' + esc(c) + '</button>'; }).join('');
  }
  function askAi(q) {
    if (!q || ai.busy) return;
    ai.msgs.push({ role: 'user', content: q }); ai.busy = true; paintAi();
    A.api('/admin/ai/ask', { messages: ai.msgs.map(function (m) { return { role: m.role, content: m.content }; }) }).then(function (r) {
      ai.msgs.push({ role: 'assistant', content: r.reply, actions: r.actions || [] });
    }).catch(function (e) { ai.msgs.push({ role: 'assistant', content: '⚠️ ' + e.message }); }).finally(function () { ai.busy = false; paintAi(); });
  }
  $('aiSend').addEventListener('click', function () { var q = $('aiQ').value.trim(); $('aiQ').value = ''; askAi(q); });
  $('aiQ').addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('aiSend').click(); } });
  $('aiClear').addEventListener('click', function () { ai.msgs = []; paintAi(); });
  $('aiChips').addEventListener('click', function (e) { var b = e.target.closest('[data-chip]'); if (b) askAi(b.dataset.chip); });
  $('aiMsgs').addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    var ij = b.dataset.act.split(':'), m = ai.msgs[+ij[0]], a = m && m.actions && m.actions[+ij[1]]; if (!a || a.done) return;
    if (!confirm(a.label + '?')) return;
    b.disabled = true;
    A.api(a.path, a.body || {}).then(function (r) { a.done = true; A.toast('Done: ' + a.label); ai.msgs.push({ role: 'assistant', content: '✓ Done: ' + a.label + (r && r.url ? '\n' + r.url : '') }); paintAi(); })
      .catch(function (err) { b.disabled = false; A.fail(err); });
  });

  window.HZOPS = {
    pulse: function (c) { if ((c.jobs || c.drivers) && (view === 'map')) loadLive(); if (c.jobs && view === 'support') loadSupport(); },
    show: function (v) {
      view = v;
      if (v === 'map') { initMap(); setTimeout(function () { om && om.invalidateSize(); }, 60); omFitted = false; loadLive(); }
      if (v === 'support') loadSupport();
      if (v === 'promos') loadPromos();
      if (v === 'askai') paintAi();
      if (v === 'overview') loadSources();
    },
  };
  // the page may already be on one of these (from the URL hash) before this file loaded
  var h = (location.hash || '').slice(1); if (['map', 'support', 'promos', 'askai'].indexOf(h) >= 0) setTimeout(function () { A.show(h); }, 300);
})();
