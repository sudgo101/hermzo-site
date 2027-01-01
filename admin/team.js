// admin/team.js — Jan 1, 2027 (owner: business partner runs operations).
//   • Jobs → Coverage (owner and partner): paid jobs with no driver, drivers online with no job, and crews on jobs to check on
//   • Settings → Team (owner only): add a partner, make a new code, turn them off
// What a partner may do is enforced by the server (hermzo-server/hermzo/team.js). Hiding buttons here is only for looks.
// Uses window.HZA from admin/index.html.
(function () {
  var A = window.HZA; if (!A) return;
  var $ = function (s) { return document.getElementById(s); }, esc = A.esc;
  var VEH = { car: 'Car', pickup_trailer: 'Pickup', cargo_van: 'Cargo van', box_truck: 'Box truck' };
  var NEED = ['searching', 'unassigned'], GOING = ['to_pickup', 'at_pickup', 'picked_up', 'to_dropoff'];
  var css = document.createElement('style');
  css.textContent = '.cv{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:14px;margin-top:14px;align-items:start}.cv h3{display:flex;justify-content:space-between;gap:8px}.cv-i{border-top:1px solid var(--line);padding:11px 0}.cv-i p{margin:4px 0 8px}.cv-bad{color:var(--red);font-weight:600}.cv-ok{color:var(--sub);padding:10px 0}' +
    // partner view: only the tabs and buttons they can use
    'body.role-ops #gtabs .gtab:not([data-g=jobs]):not([data-g=drivers]):not([data-g=customers]):not([data-g=ai]){display:none!important}' +
    'body.role-ops #tabs .tab:not([data-v=coverage]):not([data-v=map]):not([data-v=live]):not([data-v=jobs]):not([data-v=drivers]):not([data-v=support]):not([data-v=problems]):not([data-v=chat]){display:none!important}' +
    'body.role-ops .pcard.y,body.role-ops .pcard.l,body.role-ops #kpis .kpi:last-child,body.role-ops #chToggle,body.role-ops #v-drivers details,body.role-ops #dWait,body.role-ops #v-problems [data-pid],body.role-ops #v-problems [data-key],' +
    'body.role-ops #asgPay,body.role-ops #meBtn,body.role-ops #aiBtn,body.role-ops #exBtn,body.role-ops #nsBtn,body.role-ops #doneBtn,body.role-ops #rideBtn,body.role-ops #cxBtn,body.role-ops [data-veh],body.role-ops [data-dq],body.role-ops #dTable :is(th,td):is(:nth-child(5),:nth-child(6),:nth-child(7)),body.role-ops [data-vbody],body.role-ops .own{display:none!important}';
  document.head.appendChild(css);

  // ── Coverage ──
  (function () {
    var tabs = $('tabs'), first = tabs.querySelector('[data-gp=jobs]'), b = document.createElement('button');
    b.className = 'tab hidden'; b.dataset.gp = 'jobs'; b.dataset.v = 'coverage'; b.innerHTML = 'Coverage<span class="badge hidden" id="bCov"></span>'; tabs.insertBefore(b, first.nextSibling); // after Live, so the owner's Jobs still opens on Live
    var s = document.createElement('section'); s.className = 'view hidden'; s.id = 'v-coverage';
    s.innerHTML = '<div class="wrap wide"><h2>Coverage</h2><p class="sub" style="margin:4px 0 0">Every paid job should have a driver, and every driver online should have a job.</p><div id="cvBox"><div class="empty">Loading…</div></div></div>';
    $('v-home').parentNode.appendChild(s);
  })();
  function mi(d, j) { if (d.last_lat == null || j.pickup_lat == null) return null; var r = Math.PI / 180, x = Math.sin((j.pickup_lat - d.last_lat) * r / 2), y = Math.sin((j.pickup_lng - d.last_lng) * r / 2); return 7917.5 * Math.asin(Math.sqrt(x * x + Math.cos(d.last_lat * r) * Math.cos(j.pickup_lat * r) * y * y)); }
  function near(list, f) { return list.map(function (x) { return { x: x, mi: f(x) }; }).filter(function (o) { return o.mi != null; }).sort(function (a, b) { return a.mi - b.mi; })[0]; }
  function call(p, label) { return p ? '<a class="btn sm" href="tel:' + esc(p) + '">' + label + '</a>' : ''; }
  function openJob(j, label, pri) { return '<button class="btn sm' + (pri ? ' pri' : '') + '" data-oj="' + esc(j.id) + '">' + label + '</button>'; }
  function at(j) { return j.speed === 'scheduled' && j.scheduled_for ? A.fmt(j.scheduled_for) : 'Now'; }
  // What to check on for a job that has a driver. Empty = looks fine.
  function checks(j, d) {
    var out = [], now = Date.now(), going = GOING.indexOf(j.status) > -1;
    if (j.status === 'assigned') { var due = new Date(j.speed === 'scheduled' ? j.scheduled_for : j.assigned_at || j.updated_at).getTime() + (j.speed === 'scheduled' ? 0 : 20 * 60e3); if (due < now) out.push('Hasn’t started yet'); }
    if (going && (!d || !d.last_seen_at || now - new Date(d.last_seen_at).getTime() > 5 * 60e3)) out.push('No GPS' + (d && d.last_seen_at ? ' since ' + A.ago(d.last_seen_at) : ''));
    return out;
  }
  function paint(lv) {
    var drivers = lv.drivers || [], jobs = lv.jobs || [];
    var open = jobs.filter(function (j) { return NEED.indexOf(j.status) > -1; }).sort(function (a, b) { return new Date(a.scheduled_for || a.created_at) - new Date(b.scheduled_for || b.created_at); });
    var free = drivers.filter(function (d) { return d.online && !d.busy; });
    var on = jobs.filter(function (j) { return j.driver_id; }).map(function (j) { var d = drivers.filter(function (x) { return x.user_id === j.driver_id; })[0]; return { j: j, d: d, bad: checks(j, d) }; }).sort(function (a, b) { return b.bad.length - a.bad.length; });
    var badge = $('bCov'), n = open.length + on.filter(function (o) { return o.bad.length; }).length; badge.textContent = n; badge.classList.toggle('hidden', !n);
    if ($('v-coverage').classList.contains('hidden')) return;
    var col = function (title, list, none) { return '<div class="card"><h3><span>' + title + '</span><span>' + list.length + '</span></h3>' + (list.join('') || '<div class="cv-ok">✓ ' + none + '</div>') + '</div>'; };
    $('cvBox').innerHTML = '<div class="cv">' +
      col('Jobs with no driver', open.map(function (j) {
        var c = near(free, function (d) { return mi(d, j); });
        return '<div class="cv-i"><b>HZ-' + esc(j.code) + '</b> · ' + esc(at(j)) + '<p class="small sub">' + esc(j.pickup_address || '') + '<br>' + esc(VEH[j.vehicle_type] || '') + (j.crew_size > 1 ? ' · ' + j.crew_size + ' people' : '') + (c ? ' · nearest free: ' + esc(c.x.full_name) + ', ' + c.mi.toFixed(1) + ' mi' + (c.x.vehicle ? ' (' + esc(VEH[c.x.vehicle.type] || '') + ')' : '') : ' · nobody free online') + '</p>' + openJob(j, 'Assign a driver', true) + '</div>';
      }), 'Every paid job has a driver.') +
      col('Drivers online with no job', free.map(function (d) {
        var c = near(open, function (j) { return mi(d, j); });
        return '<div class="cv-i"><b>' + esc(d.full_name) + '</b><p class="small sub">' + esc((d.city || '').replace(/-/g, ' ')) + (d.vehicle ? ' · ' + esc(VEH[d.vehicle.type] || '') : '') + ' · seen ' + A.ago(d.last_seen_at) + (c ? '<br>Closest open job: HZ-' + esc(c.x.code) + ', ' + c.mi.toFixed(1) + ' mi' : '') + '</p><div class="row">' + (c ? openJob(c.x, 'Open HZ-' + esc(c.x.code)) : '') + call(d.phone, 'Call') + '</div></div>';
      }), 'Nobody online is waiting for a job.') +
      col('Drivers on jobs', on.map(function (o) {
        var j = o.j, name = j.driver_name || (o.d && o.d.full_name) || 'Driver';
        return '<div class="cv-i"><b>' + esc(name) + '</b> · HZ-' + esc(j.code) + '<p class="small sub">' + esc(A.status(j.status)) + ' · ' + esc(at(j)) + (o.d && o.d.last_seen_at ? ' · seen ' + A.ago(o.d.last_seen_at) : '') + (o.bad.length ? '<br><span class="cv-bad">Check on them: ' + esc(o.bad.join(', ')) + '</span>' : '') + '</p><div class="row">' + openJob(j, 'Open job') + call(o.d && o.d.phone, 'Call driver') + call(j.customer_phone, 'Call customer') + '</div></div>';
      }), 'No jobs in progress.') + '</div>';
  }
  function load() { return A.api('/admin/live').then(paint); }
  setTimeout(function () { load().catch(function () {}); }, 1800);
  setInterval(function () { if (!document.hidden) load().catch(function () {}); }, 15000);

  // ── Settings → Team (owner) ──
  var card = document.createElement('div'); card.className = 'card'; card.style.gridColumn = '1/-1';
  card.innerHTML = '<h3>Team</h3><p class="sub small">Operations can see jobs, drivers and live locations, put drivers on paid jobs, change times, and answer customers and drivers. They can’t refund, cancel, take payments, change pay, approve drivers, or open Money and Settings.</p><div id="tmList" style="margin:10px 0"></div><div class="row" style="flex-wrap:wrap"><input class="input" id="tmName" placeholder="Partner’s name" aria-label="Partner’s name" maxlength="40" style="max-width:240px"><button class="btn pri" id="tmAdd">Add to operations</button></div><div id="tmCode"></div>';
  $('v-settings').querySelector('.grid2').insertBefore(card, $('v-settings').querySelector('.grid2').firstChild);
  function loadTeam() {
    A.api('/admin/team').then(function (r) {
      $('tmList').innerHTML = r.members.map(function (m) { return '<div class="drv-row" style="cursor:default;flex-wrap:wrap"><div style="flex:1;min-width:140px"><b>' + esc(m.name) + '</b> <span class="dim">Operations · ' + (m.active ? 'on' : 'off') + '</span></div><button class="btn sm" data-tmc="' + esc(m.id) + '">' + (m.active ? 'New code' : 'Turn on') + '</button>' + (m.active ? '<button class="btn sm bad" data-tmo="' + esc(m.id) + '">Turn off</button>' : '') + '</div>'; }).join('') || '<p class="dim small">Just you so far.</p>';
    }).catch(A.fail);
  }
  function showCode(r) {
    $('tmCode').innerHTML = '<div class="need" style="margin-top:12px"><b>' + esc(r.member.name) + '’s access code</b><div class="mono" id="tmVal" style="margin:8px 0;word-break:break-all">' + esc(r.code) + '</div><button class="btn sm" id="tmCopy">Copy</button><p class="small" style="margin:8px 0 0">Send it to them privately. They go to hermzo.com/admin and paste it in. You won’t see it again, but you can make a new one.</p></div>';
    $('tmCopy').onclick = function () { navigator.clipboard.writeText(r.code).then(function () { A.toast('Code copied'); }).catch(function () { A.toast('Press and hold the code to copy it', true); }); };
    loadTeam();
  }
  $('tmAdd').addEventListener('click', function () {
    var name = $('tmName').value.trim(), b = this; if (!name) { A.toast('Type their name', true); return; }
    b.disabled = true; A.api('/admin/team', { name: name }).then(function (r) { $('tmName').value = ''; showCode(r); }).catch(A.fail).finally(function () { b.disabled = false; });
  });
  $('tmList').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.tmc && confirm('Make a new access code? Any old one stops working.')) A.api('/admin/team/' + b.dataset.tmc + '/code', {}).then(showCode).catch(A.fail);
    if (b.dataset.tmo && confirm('Turn off their access? They’re locked out right away.')) A.api('/admin/team/' + b.dataset.tmo + '/off', {}).then(function () { $('tmCode').innerHTML = ''; A.toast('Access is off'); loadTeam(); }).catch(A.fail);
  });

  var O = window.HZOPS || (window.HZOPS = {}), was = O.show, wasPulse = O.pulse;
  O.show = function (v) { if (was) was(v); if (v === 'coverage') load().catch(A.fail); if (v === 'settings') loadTeam(); else $('tmCode').innerHTML = ''; };
  O.pulse = function (c) { if (wasPulse) wasPulse(c); if (c.jobs || c.drivers) load().catch(function () {}); };
  if (location.hash === '#coverage') setTimeout(function () { A.show('coverage'); }, 300);
})();
