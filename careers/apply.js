(function () {
  'use strict';
  var API = (window.HERMZO_API || 'https://api.hermzo.com') + '/hermzo';
  var f = document.getElementById('apply'); if (!f) return;
  var done = document.querySelector('.apply-done'), err = f.querySelector('.err'), btn = f.querySelector('button[type=submit]');
  var q = new URLSearchParams(location.search), src = (q.get('utm_source') || '').slice(0, 80);
  if (!src && document.referrer) { try { var h = new URL(document.referrer).hostname; if (h !== location.hostname) src = h; } catch (e) {} }
  ['role', 'city'].forEach(function (k) { var el = f.elements[k], v = q.get(k); if (v && el.tagName === 'SELECT' && Array.prototype.some.call(el.options, function (o) { return o.value === v; })) el.value = v; });
  function bad(msg, name) { err.textContent = msg; if (name && f.elements[name]) f.elements[name].focus(); }
  f.addEventListener('submit', function (e) {
    e.preventDefault(); err.textContent = '';
    var v = function (n) { return f.elements[n].value.trim(); }, on = function (n) { return f.elements[n].checked; };
    if (!v('role')) return bad('Pick the job you want.', 'role');
    if (!v('city')) return bad('Pick your city.', 'city');
    if (!v('full_name')) return bad('Enter your name.', 'full_name');
    if (v('phone').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '').length !== 10) return bad('Enter a 10-digit mobile number.', 'phone');
    if (!/^\S+@\S+\.\S+$/.test(v('email'))) return bad('Check your email address.', 'email');
    if (!v('vehicle')) return bad('Pick your vehicle.', 'vehicle');
    if (!on('adult')) return bad('You must be 18 or older to apply.', 'adult');
    btn.disabled = true; btn.textContent = 'Sending…';
    fetch(API + '/careers/apply', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
      role: v('role'), city: v('city'), full_name: v('full_name'), phone: v('phone'), email: v('email'), vehicle: v('vehicle'),
      availability: v('availability'), experience: v('experience'), has_license: on('has_license'), has_insurance: on('has_insurance'),
      adult: on('adult'), sms_ok: on('sms_ok'), website: v('website'), source: src }) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.error || 'Couldn’t send your application. Try again, or email support@hermzo.com.'); return j; }); })
      .then(function (j) {
        if (j.already) done.querySelector('h2').textContent = 'You already applied';
        done.querySelector('p').textContent = j.already ? 'We have your first application for this job under this number. You don’t need to send it again.' : 'Thanks. We’ll contact you about next steps and before your city opens.';
        f.hidden = true; done.hidden = false; done.focus();
      })
      .catch(function (x) { bad(x instanceof TypeError ? 'Couldn’t connect. Check your internet and try again.' : x.message); btn.disabled = false; btn.textContent = 'Send application'; });
  });
})();
