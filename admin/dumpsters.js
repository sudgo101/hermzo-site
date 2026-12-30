// admin/dumpsters.js — Dec 29, 2026. Jobs → Dumpsters: approve listings, see bookings, hold or release owner pay, refund.
// Uses window.HZA from admin/index.html. Server: hermzo-server/hermzo/dumpsters.js (/hermzo/admin/dumpsters).
(function () {
  var A = window.HZA; if (!A) return;
  var $ = function (s) { return document.getElementById(s); }, esc = A.esc, money = A.money;
  var tabs = $('tabs'), home = $('v-home'); if (!tabs || !home || $('v-dumpsters')) return;
  var b = document.createElement('button'); b.className = 'tab hidden'; b.dataset.gp = 'jobs'; b.dataset.v = 'dumpsters'; b.innerHTML = 'Rentals<span class="badge hidden" id="bDz"></span>';
  var ref = [].slice.call(tabs.querySelectorAll('[data-gp="jobs"]')).pop(); tabs.insertBefore(b, ref ? ref.nextSibling : null);
  var sec = document.createElement('section'); sec.className = 'view hidden'; sec.id = 'v-dumpsters';
  sec.innerHTML = '<div class="wrap"><h2>Rentals</h2><p class="sub" style="margin:4px 0 14px">Owners list dumpsters, trailers, equipment and tools. Before you approve one, check the photos and ask for proof of insurance. Nothing shows on hermzo.com until you approve it. Hermzo keeps 15% plus the $5 fee. Owners are paid every Friday until 25 drop-offs, then every day.</p><div id="dzaL"></div><h2 style="margin-top:26px">Bookings</h2><div id="dzaB"></div></div>';
  home.parentNode.appendChild(sec);
  var ST = { asked: 'Waiting on owner', accepted: 'Waiting for payment', booked: 'Paid', dropped: 'Dropped off', done: 'Finished', declined: 'Declined', expired: 'Closed, no answer or payment', cancelled: 'Cancelled', pending: 'Needs approval', live: 'Live', rejected: 'Sent back' };
  var chip = function (s) { return '<span class="chip">' + esc(ST[s] || s) + '</span>'; };
  var who = function (o) { return esc(o.name || '') + (o.company ? ' (' + esc(o.company) + ')' : '') + ' · ' + esc(A.phone(o.phone)) + ' · ' + esc(o.email || '') + (o.bank_ready ? '' : ' · <span class="dim">no bank yet</span>'); };
  function load() {
    A.api('/admin/dumpsters').then(function (j) {
      var need = j.listings.filter(function (l) { return l.status === 'pending'; }).length + j.bookings.filter(function (x) { return (x.problem && !x.payout_id) || (x.deposit && x.deposit.claim && x.deposit.claim.decided == null); }).length;
      $('bDz').textContent = need; $('bDz').classList.toggle('hidden', !need);
      j.listings.sort(function (a, c) { return (a.status === 'pending' ? 0 : 1) - (c.status === 'pending' ? 0 : 1); });
      $('dzaL').innerHTML = j.listings.map(function (l) {
        return '<div class="box"><div class="row" style="justify-content:space-between"><h3>' + esc(l.title) + ' ' + chip(l.status) + (l.paused ? ' <span class="chip">Paused by owner</span>' : '') + '</h3><div class="row">' + (l.status !== 'live' ? '<button class="btn good" data-dl="' + esc(l.id) + '" data-a="approve">Approve</button>' : '') + (l.status !== 'rejected' ? '<button class="btn bad" data-dl="' + esc(l.id) + '" data-a="reject">' + (l.status === 'live' ? 'Take down…' : 'Send back…') + '</button>' : '') + '</div></div>' +
          '<div class="photos">' + l.photos.map(function (p) { return '<a href="' + esc(p) + '" target="_blank" rel="noopener"><img src="' + esc(p) + '" alt="Listing photo" loading="lazy"></a>'; }).join('') + '</div>' +
          '<p>' + esc(l.name) + ' (' + esc(l.kind_label.toLowerCase()) + ') · ' + l.count + ' of them · ' + esc(l.area) + ' · delivers ' + l.radius_mi + ' mi<br><b>' + money(l.price_cents) + '</b> for ' + l.days_included + ' days, ' + money(l.extra_day_cents) + ' per extra day' + (l.waste ? ' · ' + l.tons_included + ' tons, ' + money(l.extra_ton_cents) + ' per extra ton<br>Takes: ' + l.takes.map(esc).join(', ') : ' · deposit ' + (l.deposit_cents ? money(l.deposit_cents) : 'none')) + '</p>' + (l.about ? '<p class="sub">' + esc(l.about) + '</p>' : '') + '<p class="small">' + who(l.owner) + '</p></div>';
      }).join('') || '<p class="dim">No listings yet. Share hermzo.com/rentals/list-yours/ with owners.</p>';
      $('dzaB').innerHTML = j.bookings.map(function (x) {
        var paid = !!x.payment_intent, left = x.total_cents - (x.refunded_cents || 0), B = function (a, t, c) { return '<button class="btn sm ' + (c || '') + '" data-db="' + esc(x.id) + '" data-a="' + a + '">' + t + '</button>'; };
        return '<div class="box"><h3><span class="mono">' + esc(x.code) + '</span> ' + esc(x.item) + ' ' + chip(x.status) + '</h3>' + (x.problem ? '<div class="need"><b>On hold:</b> ' + esc(x.problem.text) + '</div>' : '') + '<p>' + esc(x.from) + ' to ' + esc(x.to) + ' · customer pays <b>' + money(x.total_cents) + '</b> · owner gets ' + money(x.owner_cents) + (x.payout_id ? ' (sent)' : '') + (x.refunded_cents ? ' · refunded ' + money(x.refunded_cents) : '') + '</p><p class="small">Customer: ' + esc(x.name) + ' · ' + esc(A.phone(x.phone)) + ' · ' + esc(x.email) + '<br>' + esc(x.address) + '<br>' + esc(x.use || 'Throwing away') + ': ' + esc(x.what) + '<br>Owner: ' + who(x.owner) + '</p>' +
          (x.deposit ? '<p class="small">Deposit ' + money(x.deposit.cents) + ' (' + (x.deposit.mode === 'hold' ? 'hold' : 'charged') + '): ' + esc(x.deposit.status) + '</p>' + (x.deposit.claim ? '<div class="need"><b>Damage claim ' + money(x.deposit.claim.cents) + ':</b> ' + esc(x.deposit.claim.note) + '<br><b>Customer:</b> ' + esc(x.deposit.claim.reply || 'no answer yet') + (x.deposit.claim.decided != null ? '<br><b>Decided:</b> ' + money(x.deposit.claim.decided) + ' to the owner' : '') + '</div><div class="photos">' + x.deposit.claim.photos.map(function (p) { return '<a href="' + esc(p) + '" target="_blank" rel="noopener"><img src="' + esc(p) + '" alt="Damage photo" loading="lazy"></a>'; }).join('') + '</div>' : '') : '') +
          (x.extras || []).map(function (e) { return '<p class="small">Extra ' + money(e.cents) + ': ' + esc(e.note) + ' (' + esc(e.status) + ')</p>'; }).join('') + '<div class="row">' + (paid && !x.payout_id && left > 0 ? (x.problem ? B('release', 'Release owner pay', 'good') : B('hold', 'Hold owner pay')) : '') + (paid && left > 0 ? B('refund', 'Refund…', 'bad') : '') + (x.review ? B('review', x.review.hidden ? 'Show review' : 'Hide review') : '') + (x.deposit && x.deposit.claim && x.deposit.claim.decided == null ? B('claim', 'Decide claim…', 'good') : '') + '</div>' + (x.review ? '<p class="small">Review: ' + x.review.stars + ' of 5' + (x.review.text ? ', “' + esc(x.review.text) + '”' : '') + (x.review.hidden ? ' (hidden)' : '') + '</p>' : '') +
          '<details class="small"><summary>History</summary>' + x.log.map(function (g) { return '<div>' + A.fmt(g.at) + ' · ' + esc(g.text) + '</div>'; }).join('') + '</details></div>';
      }).join('') || '<p class="dim">No bookings yet.</p>';
    }).catch(A.fail);
  }
  sec.addEventListener('click', function (e) {
    var t = e.target.closest('button[data-a]'); if (!t) return;
    var a = t.dataset.a, body = { action: a };
    if (a === 'reject') { body.why = prompt('What should the owner fix? They get this by email.'); if (!body.why) return; }
    if (a === 'claim') { body.amount = prompt('How much goes to the owner, in dollars? Enter 0 to give it all back to the customer.'); if (body.amount === null || body.amount === '') return; body.why = prompt('Why? Both of them get this by email.', '') || ''; if (!confirm('Give the owner $' + body.amount + ' and the rest back to the customer? This can’t be undone.')) return; }
    if (a === 'refund') { body.amount = prompt('Refund how much, in dollars? Leave empty for everything that’s left.', ''); if (body.amount === null) return; body.why = prompt('Why? (kept in the history)', '') || ''; if (!confirm('Refund ' + (body.amount ? '$' + body.amount : 'everything') + '?')) return; }
    t.disabled = true;
    A.api(t.dataset.dl ? '/admin/dumpsters/listing/' + t.dataset.dl : '/admin/dumpsters/booking/' + t.dataset.db, body).then(function (r) { A.toast(a === 'refund' && r.owner_already_paid ? 'Refunded. The owner was already paid, so settle that with them.' : 'Done'); load(); }).catch(function (er) { t.disabled = false; A.fail(er); });
  });
  var O = window.HZOPS || (window.HZOPS = {}), was = O.show;
  O.show = function (v) { if (was) was(v); if (v === 'dumpsters') load(); };
  if (location.hash === '#dumpsters') setTimeout(function () { A.show('dumpsters'); }, 300);
})();
