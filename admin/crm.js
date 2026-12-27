// admin/crm.js — Dec 27, 2026 (owner: "can we make a better crm like sudgo").
// Customers (stages, tags, a full customer file), To-do, Problems queue and the automatic-message switches.
// Uses the helpers admin/index.html puts on window.HZA. Server: hermzo-server/hermzo/crm.js (/hermzo/admin/crm/*).
(function () {
  var A = window.HZA; if (!A) return;
  var $ = function (s) { return document.getElementById(s); };
  var esc = A.esc, money = A.money, fmt = A.fmt;
  var since = function (iso) { if (!iso) return ''; var m = (Date.now() - new Date(iso).getTime()) / 60000; return m < 60 ? Math.max(1, Math.round(m)) + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago'; };
  var STAGE = { problem: ['Problem', 'var(--red)'], active: ['Booked now', 'var(--blue)'], repeat: ['Repeat', 'var(--green)'], customer: ['Customer', 'var(--green)'], lead: ['Lead', 'var(--amber)'], lost: ['Cancelled', 'var(--dim)'], lapsed: ['Lapsed', 'var(--dim)'] };
  var stageChip = function (s) { var x = STAGE[s] || [s, 'var(--sub)']; return '<span class="chip" style="color:' + x[1] + ';border-color:' + x[1] + '">' + esc(x[0]) + '</span>'; };
  var tagChip = function (t) { return '<span class="chip" style="color:' + (t === 'Do not book' ? 'var(--red)' : 'var(--or2)') + '">' + esc(t) + '</span>'; };
  var first = function (n) { return String(n || '').trim().split(/\s+/)[0] || ''; };

  // Ready-made messages. {first} {code} {amount} are filled in from the customer and the job you pick.
  var TEMPLATES = [
    { id: 'refund_photo', name: 'Refunded: please rebook with a photo', subject: 'Your Hermzo refund for HZ-{code}',
      text: 'Hi {first}, we’re sorry for the trouble with your booking HZ-{code}. We’ve refunded your full payment of {amount} to the card you paid with. Refunds usually show up in 5–10 business days, depending on your bank. When you’re ready, please book again at hermzo.com/book and add a photo of your items. The photo lets us size the truck and crew right, so the price you see is the price you pay. Thank you for your patience!' },
    { id: 'need_photo', name: 'Please send a photo', subject: 'A quick photo for HZ-{code}',
      text: 'Hi {first}, thanks for booking Hermzo (HZ-{code}). Could you reply with a photo of the items? It helps us send the right truck and crew and keep your price exact.' },
    { id: 'delay', name: 'Sorry for the delay', subject: 'About your Hermzo booking HZ-{code}',
      text: 'Hi {first}, we’re sorry your booking HZ-{code} is taking longer than it should. We’re working on it now and will email you as soon as your crew is confirmed. If the time no longer works, reply and we’ll change it or cancel with a full refund.' },
    { id: 'thanks', name: 'Thanks for booking', subject: 'Thank you from Hermzo',
      text: 'Hi {first}, thank you for booking Hermzo (HZ-{code})! If anything wasn’t right, just reply to this email. Next time you need a hand, you can book at hermzo.com/book.' },
    { id: 'winback', name: 'Cancelled: can we help?', subject: 'Can we still help? (HZ-{code})',
      text: 'Hi {first}, we saw your booking HZ-{code} was cancelled. If there’s anything we can do better, like a different time or a better price for a smaller load, just reply. You can book again anytime at hermzo.com/book.' },
    { id: 'price', name: 'Your price is ready', subject: 'Your Hermzo price for HZ-{code}',
      text: 'Hi {first}, your price for HZ-{code} is {amount}. Reply with any questions, or book it from the link in your email.' },
  ];
  var fill = function (t, c, j) { return String(t).replace(/\{first\}/g, first(c.name) || 'there').replace(/\{code\}/g, j ? j.code : '').replace(/\{amount\}/g, j ? money(j.total_cents) : ''); };

  // ── Customers ──
  var cust = { list: [], tags: [], f: 'all' };
  function loadCustomers() {
    A.api('/admin/crm/customers').then(function (j) { cust.list = j.customers || []; cust.tags = j.tags || []; paintCustomers(); }).catch(A.fail);
  }
  function paintCustomers() {
    var q = ($('cQ').value || '').trim().toLowerCase(), qd = q.replace(/\D/g, '');
    var counts = { all: cust.list.length, flagged: 0 }; cust.list.forEach(function (c) { counts[c.stage] = (counts[c.stage] || 0) + 1; if (c.flagged) counts.flagged++; });
    var segs = [['all', 'All'], ['problem', 'Problem'], ['active', 'Booked now'], ['lead', 'Leads'], ['customer', 'Customers'], ['repeat', 'Repeat'], ['lost', 'Cancelled'], ['lapsed', 'Lapsed'], ['flagged', 'Flagged']]
      .filter(function (s) { return s[0] === 'all' || counts[s[0]]; });
    var rows = cust.list.filter(function (c) {
      if (cust.f === 'flagged' ? !c.flagged : cust.f !== 'all' && c.stage !== cust.f) return false;
      if (!q) return true;
      var hay = [c.name, c.company, c.email, c.city, 'hz-' + c.last_code, (c.tags || []).join(' ')].join(' ').toLowerCase();
      return hay.indexOf(q) > -1 || (qd.length >= 3 && String(c.phone || '').replace(/\D/g, '').indexOf(qd) > -1);
    });
    var spent = cust.list.reduce(function (a, c) { return a + (c.spent_cents || 0); }, 0), repeat = cust.list.filter(function (c) { return c.delivered >= 2; }).length;
    $('crmCust').innerHTML =
      '<div class="row" style="gap:10px;flex-wrap:wrap;margin-bottom:12px"><span class="pill">' + cust.list.length + ' customers</span><span class="pill">' + repeat + ' repeat</span><span class="pill">' + money(spent) + ' from finished jobs</span>' + (counts.problem ? '<span class="pill" style="color:var(--red)">' + counts.problem + ' with a problem</span>' : '') + '</div>' +
      '<div class="seg" id="crmSeg" style="margin-bottom:12px">' + segs.map(function (s) { return '<button data-f="' + s[0] + '" class="' + (cust.f === s[0] ? 'on' : '') + '">' + s[1] + ' <span class="dim">' + (counts[s[0]] || 0) + '</span></button>'; }).join('') + '</div>' +
      '<div class="tscroll"><table class="t"><thead><tr><th>Customer</th><th>Stage</th><th>Phone</th><th>Jobs</th><th>Spent</th><th>Last booking</th></tr></thead><tbody>' +
      (rows.length ? rows.slice(0, 500).map(function (c) {
        return '<tr class="click" data-key="' + esc(c.key) + '"><td><b>' + esc(c.name || 'No name') + '</b>' + (c.flagged ? ' <span title="' + esc(c.flag_note) + '">🚩</span>' : '') + (c.notes_count ? ' <span class="dim small">📝' + c.notes_count + '</span>' : '') +
          '<div class="small dim">' + esc([c.company, c.email].filter(Boolean).join(' · ')) + '</div>' + ((c.tags || []).length ? '<div style="margin-top:3px;display:flex;gap:4px;flex-wrap:wrap">' + c.tags.map(tagChip).join('') + '</div>' : '') + '</td>' +
          '<td>' + stageChip(c.stage) + '</td><td>' + esc(A.phone(c.phone)) + '</td><td>' + c.jobs + (c.delivered ? ' <span class="dim small">(' + c.delivered + ' done)</span>' : '') + '</td><td class="mono">' + money(c.spent_cents) + '</td>' +
          '<td>' + since(c.last_at) + '<div class="small dim"><span class="mono">HZ-' + esc(c.last_code) + '</span> · ' + esc(A.status(c.last_status)) + (c.city ? ' · ' + esc(c.city) : '') + '</div></td></tr>';
      }).join('') : '<tr><td colspan="6"><div class="empty">No customers match.</div></td></tr>') + '</tbody></table></div>';
  }
  $('cQ').addEventListener('input', function () { if (cust.list.length) paintCustomers(); });
  $('crmCust').addEventListener('click', function (e) {
    var s = e.target.closest('[data-f]'); if (s) { cust.f = s.dataset.f; paintCustomers(); return; }
    var r = e.target.closest('[data-key]'); if (r) openFile(r.dataset.key);
  });

  // ── Customer file (drawer) ──
  var file = null;
  function openFile(key) {
    A.openDrawer('<p class="dim">Loading…</p>');
    A.api('/admin/crm/customer/' + encodeURIComponent(key)).then(function (j) { file = j; paintFile(); }).catch(function (e) { A.closeDrawer(); A.fail(e); });
  }
  function paintFile() {
    var c = file.customer, jobs = file.jobs || [];
    var tel = String(c.phone || '').replace(/\D/g, '').slice(-10);
    var h = '<div class="row" style="justify-content:space-between;align-items:flex-start;gap:10px"><div><h2 style="margin:0">' + esc(c.name || 'Customer') + (c.flagged ? ' 🚩' : '') + '</h2>' +
      '<div class="small dim">' + esc([c.company, c.city].filter(Boolean).join(' · ')) + ' · customer since ' + esc(fmt(c.first_at)) + '</div></div><button class="btn sm" data-x="close">Close</button></div>' +
      '<div class="row" style="gap:8px;flex-wrap:wrap;margin:10px 0">' + stageChip(c.stage) +
      (tel ? '<a class="btn sm" href="tel:+1' + tel + '">📞 ' + esc(A.phone(c.phone)) + '</a>' : '') +
      (c.email ? '<a class="btn sm" href="mailto:' + esc(c.email) + '">✉️ ' + esc(c.email) + '</a>' : '') + (c.unsubscribed ? '<span class="chip">Unsubscribed from reminders</span>' : '') + '</div>' +
      '<div class="pcards" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:12px">' +
        [['Bookings', c.jobs], ['Finished', c.delivered], ['Paid', money(c.paid_cents)], ['Refunded', money(c.refunded_cents)]].map(function (x) { return '<div class="card" style="padding:10px"><div class="small dim">' + x[0] + '</div><b style="font-size:1.15rem">' + x[1] + '</b></div>'; }).join('') + '</div>' +
      (c.flagged ? '<div class="card" style="border-color:var(--red);margin-bottom:10px">🚩 <b>Flagged:</b> ' + esc(c.flag_note || 'no note') + ' <span class="dim small">(no automatic emails)</span></div>' : '') +
      // tags + flag
      '<h3 style="margin:14px 0 6px">Tags</h3><div style="display:flex;gap:6px;flex-wrap:wrap">' + file.tags.map(function (t) { var on = (c.tags || []).indexOf(t) > -1; return '<button class="btn sm" data-tag="' + esc(t) + '" style="' + (on ? 'background:rgba(249,115,22,.2);border-color:var(--or)' : '') + '">' + (on ? '✓ ' : '') + esc(t) + '</button>'; }).join('') +
      '<button class="btn sm" data-x="flag" style="margin-left:auto">' + (c.flagged ? 'Remove flag' : '🚩 Flag customer') + '</button></div>' +
      // message
      '<h3 style="margin:16px 0 6px">Message ' + esc(first(c.name) || 'them') + '</h3>' +
      '<div class="row" style="gap:8px;flex-wrap:wrap"><select id="crmTpl" style="flex:1;min-width:180px"><option value="">Pick a ready-made message…</option>' + TEMPLATES.map(function (t) { return '<option value="' + t.id + '">' + esc(t.name) + '</option>'; }).join('') + '</select>' +
      '<select id="crmJob" style="flex:1;min-width:160px">' + jobs.map(function (j) { return '<option value="' + esc(j.id) + '">HZ-' + esc(j.code) + ' · ' + esc(j.service_name) + ' · ' + money(j.total_cents) + '</option>'; }).join('') + '</select></div>' +
      '<input id="crmSubj" type="text" placeholder="Subject (email)" style="margin-top:8px">' +
      '<textarea id="crmMsg" rows="5" placeholder="Write a message…" style="margin-top:8px"></textarea>' +
      '<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px"><button class="btn pri sm" data-x="send">' + (c.email ? 'Send by email' : 'Send by text') + '</button>' +
      (tel ? '<button class="btn sm" data-x="sms">Text from my phone</button>' : '') + '<button class="btn sm" data-x="copy">Copy</button></div>' +
      // notes
      '<h3 style="margin:16px 0 6px">Notes <span class="dim small">(only you see these)</span></h3>' +
      '<div class="row" style="gap:8px"><input id="crmNote" type="text" placeholder="Add a note, like “prefers mornings” or “gate code 1234”"><button class="btn sm" data-x="note">Add</button></div>' +
      '<ul class="timeline" style="margin-top:8px">' + (c.notes || []).slice().reverse().map(function (n) { return '<li>' + esc(n.text) + '<time style="display:block">' + esc(fmt(n.at)) + ' · ' + esc(n.by || '') + '</time></li>'; }).join('') + '</ul>' +
      // bookings
      '<h3 style="margin:16px 0 6px">Bookings</h3>' + jobs.map(function (j) {
        var left = (j.total_cents || 0) - (j.refunded_cents || 0);
        return '<div class="card" style="padding:10px;margin-bottom:8px"><div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap"><div><a href="#" data-job="' + esc(j.id) + '" class="mono"><b>HZ-' + esc(j.code) + '</b></a> · ' + esc(j.service_name) + ' · ' + esc(A.status(j.status)) +
          '<div class="small dim">' + esc(fmt(j.scheduled_for || j.created_at)) + (j.city ? ' · ' + esc(j.city) : '') + (j.item_description ? ' · ' + esc(String(j.item_description).slice(0, 90)) : '') + '</div>' +
          (j.rating ? '<div class="small">' + '★★★★★'.slice(0, j.rating.stars) + '<span class="dim">' + '★★★★★'.slice(j.rating.stars) + '</span> ' + esc(j.rating.comment || '') + '</div>' : '') +
          (j.problem ? '<div class="small" style="color:' + (j.problem_state === 'open' ? 'var(--red)' : 'var(--sub)') + '">⚠️ Problem' + (j.problem_state === 'open' ? ' (open)' : ' → ' + esc(j.problem_state)) + ': ' + esc(j.problem.message || '') + '</div>' : '') + '</div>' +
          '<div style="text-align:right"><b class="mono">' + money(j.total_cents) + '</b><div class="small dim">' + (j.paid_at ? 'paid' : 'not paid') + (j.refunded_cents ? ' · refunded ' + money(j.refunded_cents) : '') + '</div>' +
          (j.paid_at && j.paid_by_stripe && left > 0 ? '<button class="btn sm" data-refund="' + esc(j.id) + '" data-left="' + left + '" style="margin-top:6px">Refund…</button>' : '') + '</div></div></div>';
      }).join('') +
      // timeline
      '<h3 style="margin:16px 0 6px">History</h3><ul class="timeline">' + (file.timeline || []).map(function (t) {
        var ic = { message: '✉️', money: '💵', rating: '⭐', problem: '⚠️', status: '•', note: '📝' }[t.type] || '•';
        return '<li>' + ic + ' <span class="mono dim">HZ-' + esc(t.code) + '</span> ' + esc(t.text) + '<time style="display:block">' + esc(fmt(t.at)) + '</time></li>';
      }).join('') + '</ul>';
    $('panel').innerHTML = h;
  }
  function curJob() { var id = $('crmJob') && $('crmJob').value; return (file.jobs || []).filter(function (j) { return j.id === id; })[0] || file.jobs[0]; }
  $('panel').addEventListener('click', function (e) {
    if (!file || !$('crmMsg')) return; // the drawer is showing something else (a job)
    var c = file.customer, b;
    if ((b = e.target.closest('[data-job]'))) { e.preventDefault(); file = null; A.openJob(b.dataset.job); return; }
    if ((b = e.target.closest('[data-tag]'))) {
      var t = b.dataset.tag, tags = (c.tags || []).slice(), i = tags.indexOf(t); if (i > -1) tags.splice(i, 1); else tags.push(t);
      A.api('/admin/crm/customer/' + encodeURIComponent(c.key) + '/tags', { tags: tags }).then(function (j) { c.tags = j.tags; paintFile(); cust.list.forEach(function (x) { if (x.key === c.key) x.tags = j.tags; }); }).catch(A.fail); return;
    }
    if ((b = e.target.closest('[data-refund]'))) {
      var id = b.dataset.refund, left = Number(b.dataset.left), j = (file.jobs || []).filter(function (x) { return x.id === id; })[0];
      var amt = prompt('Refund how much for HZ-' + j.code + '? Up to ' + money(left) + '. Leave as is for the full amount.', (left / 100).toFixed(2));
      if (amt == null) return;
      var cents = Math.round(Number(String(amt).replace(/[$,]/g, '')) * 100);
      if (!(cents > 0 && cents <= left)) { A.toast('Enter an amount up to ' + money(left), true); return; }
      if (!confirm('Refund ' + money(cents) + ' to the customer’s card for HZ-' + j.code + '? This can’t be undone.')) return;
      var why = prompt('Reason (only you see it):', 'Rebook with a photo for the right price') || '';
      A.api('/admin/deliveries/' + encodeURIComponent(id) + '/refund', cents === (j.total_cents || 0) ? { reason: why } : { cents: cents, reason: why }).then(function (r) {
        A.toast('Refunded ' + money(r.amount_cents));
        openFile(c.key);
        setTimeout(function () { if ($('crmTpl')) { $('crmTpl').value = 'refund_photo'; $('crmJob').value = id; useTpl(); $('crmMsg').value = $('crmMsg').value.replace(money(j.total_cents), money(r.amount_cents)); } }, 900);
      }).catch(A.fail); return;
    }
    var x = (e.target.closest('[data-x]') || {}).dataset; if (!x || !x.x) return;
    if (x.x === 'close') { A.closeDrawer(); file = null; return; }
    if (x.x === 'flag') {
      var note = c.flagged ? '' : prompt('Why flag ' + (c.name || 'this customer') + '? (only you see it)', 'Do not contact');
      if (!c.flagged && note == null) return;
      A.api('/admin/crm/customer/' + encodeURIComponent(c.key) + '/flag', { flagged: !c.flagged, note: note }).then(function () { openFile(c.key); loadCustomers(); }).catch(A.fail); return;
    }
    if (x.x === 'note') {
      var text = $('crmNote').value.trim(); if (!text) return;
      A.api('/admin/crm/customer/' + encodeURIComponent(c.key) + '/note', { text: text }).then(function (j) { c.notes = j.notes; paintFile(); }).catch(A.fail); return;
    }
    var msg = ($('crmMsg').value || '').trim();
    if (x.x === 'copy') { if (navigator.clipboard) navigator.clipboard.writeText(msg).then(function () { A.toast('Copied'); }); return; }
    if (x.x === 'sms') { if (!msg) return A.toast('Write a message first', true); location.href = 'sms:+1' + String(c.phone || '').replace(/\D/g, '').slice(-10) + '?&body=' + encodeURIComponent(msg); return; }
    if (x.x === 'send') {
      if (!msg) return A.toast('Write a message first', true);
      if (!confirm('Send this to ' + (c.name || 'the customer') + (c.email ? ' at ' + c.email : '') + '?')) return;
      A.api('/admin/crm/customer/' + encodeURIComponent(c.key) + '/message', { message: msg, subject: $('crmSubj').value.trim(), delivery_id: $('crmJob').value }).then(function (r) {
        A.toast(r.ok ? 'Sent by ' + r.how : 'Saved, but the ' + r.how + ' didn’t go out (is ' + (r.how === 'email' ? 'email' : 'texting') + ' set up?)', !r.ok); openFile(c.key);
      }).catch(A.fail);
    }
  });
  function useTpl() {
    var t = TEMPLATES.filter(function (x) { return x.id === $('crmTpl').value; })[0]; if (!t) return;
    var j = curJob(); $('crmMsg').value = fill(t.text, file.customer, j); $('crmSubj').value = fill(t.subject, file.customer, j);
  }
  $('panel').addEventListener('change', function (e) { if (!file || !$('crmTpl')) return; if (e.target.id === 'crmTpl' || (e.target.id === 'crmJob' && $('crmTpl').value)) useTpl(); });

  // ── To-do ──
  var TODO_IC = { problem: '⚠️', rating: '⭐', price: '💬', unpaid: '💳', winback: '↩️', thanks: '🙏' };
  function loadTodo() {
    A.api('/admin/crm/todo').then(function (j) {
      var items = j.items || []; badge('bTodo', items.filter(function (i) { return i.urgency <= 3; }).length);
      $('crmTodo').innerHTML = items.length ? items.map(function (i) {
        return '<div class="card" style="padding:12px;margin-bottom:8px;display:flex;gap:12px;align-items:flex-start"><div style="font-size:1.3rem">' + (TODO_IC[i.kind] || '•') + '</div><div style="flex:1;min-width:0"><b>' + esc(i.title) + '</b> · ' + esc(i.name || 'Customer') + ' <span class="mono dim small">HZ-' + esc(i.code) + '</span>' +
          '<div class="small dim">' + esc(i.detail || '') + (i.city ? ' · ' + esc(i.city) : '') + ' · ' + since(i.at) + '</div></div>' +
          '<div class="row" style="gap:6px;flex-wrap:wrap;justify-content:flex-end">' + (i.kind === 'problem' ? '<button class="btn sm pri" data-go="problems">Decide</button>' : '') +
          '<button class="btn sm" data-key="' + esc(i.key) + '">Customer</button><button class="btn sm" data-job="' + esc(i.delivery_id) + '">Job</button><button class="btn sm" data-done="' + esc(i.id) + '" title="Hide this item">Done</button></div></div>';
      }).join('') : '<div class="empty">Nothing needs you right now. 🎉</div>';
    }).catch(A.fail);
  }
  $('tdRefresh').addEventListener('click', loadTodo);
  $('crmTodo').addEventListener('click', function (e) {
    var b;
    if ((b = e.target.closest('[data-go]'))) return A.show(b.dataset.go);
    if ((b = e.target.closest('[data-key]'))) return openFile(b.dataset.key);
    if ((b = e.target.closest('[data-job]'))) { file = null; return A.openJob(b.dataset.job); }
    if ((b = e.target.closest('[data-done]'))) { b.disabled = true; A.api('/admin/crm/todo/done', { id: b.dataset.done }).then(loadTodo).catch(A.fail); }
  });

  // ── Problems ──
  var prState = 'open', probs = { problems: [], decisions: {}, wants: {} };
  function loadProblems() {
    A.api('/admin/crm/problems' + (prState === 'all' ? '?status=all' : '')).then(function (j) { probs = j; if (prState === 'open') badge('bProb', (j.problems || []).length); paintProblems(); }).catch(A.fail);
  }
  function paintProblems() {
    var list = probs.problems || [];
    $('crmProblems').innerHTML = list.length ? list.map(function (p) {
      var open = p.state === 'open', canRefund = p.paid && p.paid_by_stripe;
      return '<div class="card" style="padding:14px;margin-bottom:10px' + (open ? ';border-color:var(--red)' : '') + '"><div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap"><div><b>' + esc(p.name || 'Customer') + '</b> · <a href="#" data-job="' + esc(p.delivery_id) + '" class="mono">HZ-' + esc(p.code) + '</a> · ' + esc(p.service_name) + ' · ' + money(p.total_cents) + (p.paid ? '' : ' <span class="dim">(not paid)</span>') +
        '<div class="small dim">' + esc([A.phone(p.phone), p.email, p.city].filter(Boolean).join(' · ')) + ' · reported ' + since(p.reported_at) + '</div></div>' +
        '<div class="row" style="gap:6px"><button class="btn sm" data-key="' + esc(p.key) + '">Customer file</button></div></div>' +
        '<blockquote style="margin:10px 0;padding:8px 12px;border-left:3px solid var(--or);background:var(--card2);border-radius:6px">' + esc(p.report.message || '') + '<div class="small dim" style="margin-top:4px">Wants: ' + esc(probs.wants[p.report.want] || 'not said') + '</div></blockquote>' +
        (open ? '<div class="row" style="gap:8px;flex-wrap:wrap" data-pid="' + esc(p.delivery_id) + '"><select data-f="decision" style="max-width:220px">' +
          (canRefund ? '<option value="refund">Full refund (' + money(p.total_cents) + ')</option><option value="partial">Partial refund…</option>' : '') +
          '<option value="redo">Redo: they book again, we fix it</option><option value="decline">Decline</option></select>' +
          '<input data-f="amount" type="number" min="1" step="0.01" placeholder="Refund $" style="max-width:120px;display:none">' +
          '<textarea data-f="message" rows="2" placeholder="Add a personal line to the customer (optional)" style="flex-basis:100%"></textarea>' +
          '<button class="btn pri sm" data-decide="1">Decide &amp; email customer</button>' + (canRefund ? '' : '<span class="small dim">Not paid through Stripe, so refunds aren’t available here.</span>') + '</div>'
          : '<div class="small">Decided: <b>' + esc(probs.decisions[p.state] || p.state) + '</b>' + (p.decision && p.decision.amount_cents ? ' · ' + money(p.decision.amount_cents) + ' refunded' : '') + (p.decision ? ' · ' + esc(fmt(p.decision.at)) + (p.decision.message ? ' · “' + esc(p.decision.message) + '”' : '') : '') + '</div>') + '</div>';
    }).join('') : '<div class="empty">' + (prState === 'open' ? 'No open problems. 🎉' : 'No problems reported yet.') + '</div>';
  }
  $('prSeg').addEventListener('click', function (e) { var b = e.target.closest('[data-s]'); if (!b) return; prState = b.dataset.s; Array.prototype.forEach.call($('prSeg').children, function (x) { x.classList.toggle('on', x === b); }); loadProblems(); });
  $('crmProblems').addEventListener('change', function (e) { if (e.target.dataset.f === 'decision') { var w = e.target.closest('[data-pid]'); w.querySelector('[data-f="amount"]').style.display = e.target.value === 'partial' ? '' : 'none'; } });
  $('crmProblems').addEventListener('click', function (e) {
    var b;
    if ((b = e.target.closest('[data-job]'))) { e.preventDefault(); file = null; return A.openJob(b.dataset.job); }
    if ((b = e.target.closest('[data-key]'))) return openFile(b.dataset.key);
    if (!(b = e.target.closest('[data-decide]'))) return;
    var w = b.closest('[data-pid]'), id = w.dataset.pid, p = probs.problems.filter(function (x) { return x.delivery_id === id; })[0];
    var decision = w.querySelector('[data-f="decision"]').value, message = w.querySelector('[data-f="message"]').value.trim();
    var body = { decision: decision, message: message };
    if (decision === 'partial') { body.amount_cents = Math.round(Number(w.querySelector('[data-f="amount"]').value) * 100); if (!(body.amount_cents > 0 && body.amount_cents <= p.total_cents)) return A.toast('Enter a refund up to ' + money(p.total_cents), true); }
    var what = { refund: 'refund ' + money(p.total_cents), partial: 'refund ' + money(body.amount_cents), redo: 'offer a redo', decline: 'decline' }[decision];
    if (!confirm('HZ-' + p.code + ': ' + what + ' and email ' + (p.name || 'the customer') + '?' + (decision === 'refund' || decision === 'partial' ? ' The refund can’t be undone.' : ''))) return;
    b.disabled = true;
    A.api('/admin/crm/problems/' + encodeURIComponent(id) + '/decide', body).then(function (r) { A.toast('Done' + (r.amount_cents ? ': refunded ' + money(r.amount_cents) : '') + (r.told_customer === false ? ' (email didn’t go out)' : '')); loadProblems(); }).catch(function (err) { b.disabled = false; A.fail(err); });
  });

  // ── Settings: automatic messages ──
  function loadAuto() {
    Promise.all([A.api('/admin/crm/auto'), A.api('/admin/crm/auto/preview').catch(function () { return { due: [] }; })]).then(function (r) {
      var a = r[0], due = r[1].due || [];
      var sw = function (k, title, desc) { return '<label class="row" style="gap:10px;align-items:flex-start;margin:10px 0;cursor:pointer"><input type="checkbox" data-auto="' + k + '"' + (a.on[k] ? ' checked' : '') + ' style="width:18px;min-height:18px;margin-top:3px"><span><b>' + title + '</b><br><span class="small dim">' + desc + '</span></span></label>'; };
      var n = function (t) { return due.filter(function (d) { return d.type === t; }).length; };
      $('crmAuto').innerHTML = '<h3>Automatic customer messages</h3><p class="sub small">Like Sudgo: one message at the right moment, email only (texts aren’t set up yet), 10 AM–7 PM Central, never to flagged or unsubscribed customers. Off until you switch them on.' + (a.email_on ? '' : ' <b style="color:var(--amber)">Email sending isn’t set up on the server (RESEND_API_KEY), so nothing will go out yet.</b>') + '</p>' +
        sw('review', '“How did it go?” after a finished job', 'About 90 minutes after the job, once per customer ever. Links to the stars and “Report a problem” on their tracking page. Skipped if they already rated it or reported a problem. Due now: ' + n('review') + '.') +
        sw('rebook', '“Need a hand again?” about a month later', 'When their last finished job is 28–60 days old and nothing is booked since. Once per job, with an unsubscribe link. Due now: ' + n('rebook') + '.') +
        '<label class="row" style="gap:10px;margin:10px 0;opacity:.8"><input type="checkbox" disabled' + (a.paylink_reminders ? ' checked' : '') + ' style="width:18px;min-height:18px"><span><b>Pay-link reminder</b> <span class="small dim">(already running: one fresh pay link when an unpaid one runs out. Change in Railway with HERMZO_PAYLINK_REMINDERS.)</span></span></label>' +
        '<p class="small dim">Sent in the last 7 days: ' + a.sent_7d + ' · Unsubscribed: ' + a.unsubscribed + '</p>';
    }).catch(A.fail);
  }
  $('crmAuto').addEventListener('change', function (e) {
    var k = e.target.dataset.auto; if (!k) return;
    var on = e.target.checked;
    if (on && !confirm('Turn on automatic ' + (k === 'review' ? '“How did it go?”' : '“Need a hand again?”') + ' emails to customers?')) { e.target.checked = false; return; }
    var body = {}; body[k] = on;
    A.api('/admin/crm/auto', body).then(function () { A.toast(on ? 'Turned on' : 'Turned off'); loadAuto(); }).catch(A.fail);
  });

  function badge(id, n) { var el = $(id); if (!el) return; el.textContent = n; el.classList.toggle('hidden', !n); }
  function counts() {
    A.api('/admin/crm/problems').then(function (j) { badge('bProb', (j.problems || []).length); }).catch(function () {});
    A.api('/admin/crm/todo').then(function (j) { badge('bTodo', (j.items || []).filter(function (i) { return i.urgency <= 3; }).length); }).catch(function () {});
  }
  window.HZCRM = {
    show: function (v) {
      if (v === 'customers') loadCustomers();
      if (v === 'todo') loadTodo();
      if (v === 'problems') loadProblems();
      if (v === 'settings') loadAuto();
    },
    openCustomer: openFile,
  };
  setTimeout(counts, 3000); setInterval(function () { if (!document.hidden) counts(); }, 120000);
})();
