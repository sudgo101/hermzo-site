/* Hermzo help button — loaded on every page by night.js (and directly on /book and /track).
   Dec 29, 2026 (owner: "theres no 24/7 chat but you can submit a request how sudgo does it"): a "Get help" button that
   opens a short request form, like Sudgo. Requests go to api.hermzo.com/hermzo/support/request and show up in
   admin > Customers > Support; a person answers by email.
   Also remembers how the visitor first arrived (utm tags, ad click ids, referring site, landing page) for 30 days, so the
   booking page can send it with a booking (admin > Growth > "Where bookings came from"). */
(function () {
  if (window.__hzChat || /^\/admin/.test(location.pathname)) return;
  window.__hzChat = 1;
  var API = 'https://api.hermzo.com/hermzo';
  var LS = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

  // ── first-touch source (30 days) ──
  try {
    var q = new URLSearchParams(location.search), now = Date.now(), old = JSON.parse(LS.get('hzSrc') || 'null');
    var click = q.get('gclid') ? 'gclid' : q.get('fbclid') ? 'fbclid' : q.get('msclkid') ? 'msclkid' : q.get('ttclid') ? 'ttclid' : '';
    var ref = document.referrer && !/^https?:\/\/([^/]*\.)?hermzo\.com/i.test(document.referrer) ? document.referrer : '';
    var fresh = q.get('utm_source') || click || ref;
    if (!old || now - (old.t || 0) > 30 * 864e5 || (fresh && !old.utm_source && !old.click && !old.ref)) {
      if (!old || fresh || now - (old.t || 0) > 30 * 864e5) LS.set('hzSrc', JSON.stringify({ utm_source: q.get('utm_source') || '', utm_medium: q.get('utm_medium') || '', utm_campaign: q.get('utm_campaign') || '', click: click, ref: ref.slice(0, 200), landing: location.pathname.slice(0, 200), at: new Date().toISOString(), t: now }));
    }
  } catch (e) {}
  window.hzSource = function () { try { return JSON.parse(LS.get('hzSrc') || 'null'); } catch (e) { return null; } };

  var css = '' +
    '#hzc-b{position:fixed;right:18px;bottom:18px;z-index:60;display:flex;align-items:center;gap:8px;background:#F97316;color:#fff;border:0;border-radius:999px;padding:13px 18px 13px 15px;font:700 15px/1 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;box-shadow:0 10px 30px rgba(15,27,61,.35);cursor:pointer}' +
    '#hzc-b:hover{background:#EA580C}#hzc-b svg{width:20px;height:20px}' +
    '#hzc-p{position:fixed;right:18px;bottom:18px;z-index:61;width:380px;max-width:calc(100vw - 24px);max-height:calc(100vh - 36px);background:#fff;color:#0F172A;border-radius:18px;box-shadow:0 18px 50px rgba(15,27,61,.35);display:none;flex-direction:column;overflow:hidden;font:15px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}' +
    '#hzc-p.on{display:flex}' +
    '#hzc-h{background:#0F1B3D;color:#fff;padding:14px 14px 14px 16px;display:flex;align-items:center;gap:11px}' +
    '#hzc-h img{width:38px;height:38px;border-radius:10px;background:#fff}#hzc-h b{display:block;font-size:16px}#hzc-h small{color:#CBD5E1;font-size:12.5px}' +
    '#hzc-x{margin-left:auto;background:rgba(255,255,255,.12);border:0;color:#fff;width:34px;height:34px;border-radius:10px;font-size:20px;cursor:pointer}' +
    '#hzc-body{overflow-y:auto;padding:14px 16px 16px}' +
    '#hzc-body p{margin:0 0 10px}#hzc-body .links{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px}' +
    '#hzc-body .links a{border:1px solid #FDBA74;background:#FFF7ED;color:#9A3412;border-radius:999px;padding:6px 11px;font-size:13px;font-weight:600;text-decoration:none}' +
    '#hzc-f label{display:block;font-size:13px;font-weight:600;color:#334155;margin:0 0 10px}' +
    '#hzc-f input,#hzc-f select,#hzc-f textarea{display:block;width:100%;box-sizing:border-box;margin-top:4px;background:#fff;color:#0F172A;border:1px solid #CBD5E1;border-radius:10px;padding:9px 11px;font:15px/1.35 system-ui,sans-serif;outline:none}' +
    '#hzc-f input:focus,#hzc-f select:focus,#hzc-f textarea:focus{border-color:#F97316;box-shadow:0 0 0 3px rgba(249,115,22,.18)}' +
    '#hzc-f .two{display:grid;grid-template-columns:1fr 1fr;gap:8px}' +
    '#hzc-go{width:100%;background:#F97316;color:#fff;border:0;border-radius:12px;padding:12px;font-weight:700;font-size:15px;cursor:pointer}#hzc-go:disabled{opacity:.6}' +
    '#hzc-e{color:#B91C1C;font-size:13px;margin:6px 0 0;min-height:1em}' +
    '#hzc-ok{display:none;text-align:center;padding:10px 4px}#hzc-ok b{display:block;font-size:18px;margin:6px 0}#hzc-ok .id{font:700 16px ui-monospace,monospace;background:#F1F5F9;border-radius:8px;padding:6px 10px;display:inline-block;margin:6px 0}' +
    '#hzc-fine{font-size:12px;color:#64748B;margin:10px 0 0;text-align:center}' +
    '@media (max-width:560px){#hzc-p{right:0;bottom:0;width:100vw;max-width:100vw;height:100%;max-height:100%;border-radius:0}#hzc-b{right:12px;bottom:12px;padding:12px 15px}#hzc-b .lbl{display:none}' +
    'body.hzc-sticky #hzc-b{bottom:84px}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var codeFromPage = '';
  var helpSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9.5"/><path d="M9.2 9.2a2.9 2.9 0 0 1 5.6 1c0 1.9-2.8 2.4-2.8 4"/><circle cx="12" cy="17.4" r=".6" fill="currentColor"/></svg>';
  var btn = document.createElement('button');
  btn.id = 'hzc-b'; btn.type = 'button'; btn.setAttribute('aria-label', 'Get help from Hermzo');
  btn.innerHTML = helpSvg + '<span class="lbl">Get help</span>';
  var p = document.createElement('div');
  p.id = 'hzc-p'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Hermzo help');
  p.innerHTML = '<div id="hzc-h"><img src="/img/hermzo-logo.png" alt=""><div><b>Hermzo help</b><small>Send us a request · we answer by email</small></div><button id="hzc-x" type="button" aria-label="Close">×</button></div>' +
    '<div id="hzc-body">' +
      '<div id="hzc-form"><p>Tell us what you need and a person from the Hermzo team will email you back, usually within a few hours (8 AM–8 PM Central).</p>' +
      '<div class="links"><a href="/book/">See my price</a><a href="/support/">Help Center</a><a href="/support/#track">Track a booking</a></div>' +
      '<form id="hzc-f" novalidate><input type="text" name="website" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">' +
        '<div class="two"><label>Name<input id="hzc-n" autocomplete="name" required></label><label>Phone (optional)<input id="hzc-ph" type="tel" autocomplete="tel"></label></div>' +
        '<label>Email<input id="hzc-em" type="email" autocomplete="email" required></label>' +
        '<div class="two"><label>Topic<select id="hzc-tp"><option value="booking">Question about booking</option><option value="change">Change or cancel a booking</option><option value="problem">Problem with a job</option><option value="billing">Billing or refund</option><option value="driver">Driving for Hermzo</option><option value="business">Business account</option><option value="other">Something else</option></select></label>' +
        '<label>Booking code (optional)<input id="hzc-cd" placeholder="HZ-XXXXXX" autocomplete="off"></label></div>' +
        '<label>How can we help?<textarea id="hzc-t" rows="4" required></textarea></label>' +
        '<button id="hzc-go" type="submit">Send request</button><p id="hzc-e" role="alert"></p></form>' +
      '<p id="hzc-fine">In danger or an emergency? Call 911.</p></div>' +
      '<div id="hzc-ok"><div style="font-size:34px">✅</div><b>We got your request</b><div class="id" id="hzc-id"></div><p>We’ll email you back, usually within a few hours between 8 AM and 8 PM Central. Check your inbox (and spam) for a reply from support@hermzo.com.</p><button id="hzc-again" type="button" style="background:none;border:0;color:#F97316;font-weight:700;cursor:pointer">Send another request</button></div>' +
    '</div>';
  function mount() {
    document.body.appendChild(btn); document.body.appendChild(p);
    var sb = document.querySelector('.sticky-book,.btm,.mbar'); if (sb) document.body.classList.add('hzc-sticky');
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  var $ = function (id) { return document.getElementById(id); };

  function openPanel() {
    p.classList.add('on'); btn.style.display = 'none';
    var saved = {}; try { saved = JSON.parse(LS.get('hzHelpMe') || '{}') || {}; } catch (e) {}
    if (!$('hzc-n').value && saved.n) $('hzc-n').value = saved.n;
    if (!$('hzc-em').value && saved.e) $('hzc-em').value = saved.e;
    if (!$('hzc-ph').value && saved.p) $('hzc-ph').value = saved.p;
    var code = codeFromPage || (document.getElementById('code') && /^\/track/.test(location.pathname) ? document.getElementById('code').textContent : '');
    var m = String(code || '').match(/HZ-?[A-Z0-9]{6}/i); if (!$('hzc-cd').value && m) $('hzc-cd').value = m[0].toUpperCase();
    setTimeout(function () { ($('hzc-n').value ? $('hzc-t') : $('hzc-n')).focus(); }, 50);
  }
  function closePanel() { p.classList.remove('on'); btn.style.display = ''; }
  btn.addEventListener('click', openPanel);
  document.addEventListener('click', function (e) { if (e.target.closest('#hzc-x')) closePanel(); if (e.target.closest('#hzc-again')) { $('hzc-ok').style.display = 'none'; $('hzc-form').style.display = ''; $('hzc-t').value = ''; } if (e.target.closest('[data-hz-help]')) { e.preventDefault(); openPanel(); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && p.classList.contains('on')) closePanel(); });
  window.hzHelp = openPanel; // other pages can open it (old "chat" links)

  document.addEventListener('submit', function (e) {
    if (e.target.id !== 'hzc-f') return;
    e.preventDefault();
    var b = { name: $('hzc-n').value.trim(), email: $('hzc-em').value.trim(), phone: $('hzc-ph').value.trim(), topic: $('hzc-tp').value, code: $('hzc-cd').value.trim(),
      message: $('hzc-t').value.trim(), page: location.pathname, website: e.target.website.value };
    var err = !b.name ? 'Enter your name.' : !/^\S+@\S+\.\S+$/.test(b.email) ? 'Enter your email so we can answer you.' : b.message.length < 5 ? 'Tell us how we can help.' : '';
    $('hzc-e').textContent = err; if (err) return;
    LS.set('hzHelpMe', JSON.stringify({ n: b.name, e: b.email, p: b.phone }));
    $('hzc-go').disabled = true; $('hzc-go').textContent = 'Sending…';
    fetch(API + '/support/request', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j._ok = r.ok; return j; }); })
      .catch(function () { return { _ok: false, error: 'Couldn’t reach Hermzo. Check your connection, or email support@hermzo.com.' }; })
      .then(function (j) {
        $('hzc-go').disabled = false; $('hzc-go').textContent = 'Send request';
        if (!j._ok) { $('hzc-e').textContent = j.error || 'Something went wrong. Email support@hermzo.com.'; return; }
        $('hzc-id').textContent = 'Request ' + esc(j.id || '');
        $('hzc-form').style.display = 'none'; $('hzc-ok').style.display = 'block';
      });
  });
})();
