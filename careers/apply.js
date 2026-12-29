(function () {
  'use strict';
  var API = (window.HERMZO_API || 'https://api.hermzo.com') + '/hermzo';
  var f = document.getElementById('apply'); if (!f) return;
  var done = document.querySelector('.apply-done'), err = f.querySelector('.err'), btn = f.querySelector('button[type=submit]');
  var q = new URLSearchParams(location.search), src = (q.get('utm_source') || '').slice(0, 80);
  if (!src && document.referrer) { try { var h = new URL(document.referrer).hostname; if (h !== location.hostname) src = h; } catch (e) {} }
  ['role', 'city'].forEach(function (k) { var el = f.elements[k], v = q.get(k); if (v && el.tagName === 'SELECT' && Array.prototype.some.call(el.options, function (o) { return o.value === v; })) el.value = v; });
  var veh = f.dataset.veh ? JSON.parse(f.dataset.veh) : null, all = veh ? Array.prototype.slice.call(f.elements.vehicle.options) : [];
  function sync() {
    if (!veh) return;
    var role = f.elements.role.value, vs = f.elements.vehicle, keep = vs.value;
    vs.textContent = ''; all.forEach(function (o) { if (!o.value || !role || veh[role].indexOf(o.value) > -1) vs.appendChild(o); });
    vs.value = Array.prototype.some.call(vs.options, function (o) { return o.value === keep; }) ? keep : '';
    f.querySelectorAll('[data-for]').forEach(function (d) { d.hidden = d.dataset.for.split(' ').indexOf(role) < 0; });
  }
  if (veh) { f.elements.role.addEventListener('change', sync); sync(); }
  // Dec 29, 2026: people can pick more than one kind of work (same kinds as Hermzo Driver → Jobs I take).
  var KINDS = [['delivery', 'Deliveries', 'furniture, store pickups, Marketplace'], ['move', 'Moving help', 'loading, unloading, small moves'], ['junk', 'Junk removal', 'load it up and haul it away'], ['home', 'Home help', 'TV mounting, furniture assembly']];
  var FITS = { 'truck-owner': ['move', 'junk'], 'moving-crew-lead': ['move'], 'moving-helper': ['move', 'junk'], packer: ['move'], 'furniture-assembler': ['home'] };
  var kinds = document.createElement('fieldset'), touched = false;
  kinds.className = 'kinds';
  kinds.innerHTML = '<legend>What work do you want?</legend><p class="small" style="margin:0">Pick all that fit.</p>' + KINDS.map(function (k) { return '<label class="agree"><input type="checkbox" name="work" value="' + k[0] + '"><span><b>' + k[1] + '</b>: ' + k[2] + '</span></label>'; }).join('') + '<p class="small">You can add or drop kinds any time in the app.</p>';
  f.querySelectorAll('.step-h')[1].insertAdjacentElement('beforebegin', kinds);
  var boxes = Array.prototype.slice.call(kinds.querySelectorAll('input'));
  function preset() { if (touched) return; var r = f.elements.role.value, on = r ? FITS[r] || ['delivery'] : []; boxes.forEach(function (b) { b.checked = on.indexOf(b.value) > -1; }); }
  kinds.addEventListener('change', function () { touched = true; }); f.elements.role.addEventListener('change', preset); preset();
  var asked = function (n) { var el = f.elements[n]; return !!el && !el.closest('[hidden]'); };
  function bad(msg, name) { err.textContent = msg; if (name && f.elements[name]) f.elements[name].focus(); }
  f.addEventListener('submit', function (e) {
    e.preventDefault(); err.textContent = '';
    var v = function (n) { return f.elements[n].value.trim(); }, on = function (n) { return f.elements[n].checked; };
    if (!v('role')) return bad('Pick the job you want.', 'role');
    if (!v('city')) return bad('Pick your city.', 'city');
    if (!v('full_name')) return bad('Enter your name.', 'full_name');
    if (v('phone').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '').length !== 10) return bad('Enter a 10-digit mobile number.', 'phone');
    if (!/^\S+@\S+\.\S+$/.test(v('email'))) return bad('Check your email address.', 'email');
    if (!/^\d{5}$/.test(v('zip'))) return bad('Enter your 5-digit ZIP code.', 'zip');
    if (!v('vehicle')) return bad('Pick your vehicle.', 'vehicle');
    if (asked('vehicle_model') && !v('vehicle_model')) return bad('Enter your vehicle’s year, make and model.', 'vehicle_model');
    if (asked('insurance') && !v('insurance')) return bad('Pick your insurance. “Not yet” is fine.', 'insurance');
    if (asked('trailer') && !v('trailer')) return bad('Tell us your trailer type and length.', 'trailer');
    if (asked('truck_length') && !v('truck_length')) return bad('Pick your box length.', 'truck_length');
    if (['moving-helper', 'packer'].indexOf(v('role')) < 0 && !on('has_license')) return bad('This job needs a valid driver’s license. Without one, apply as a moving helper.', 'has_license');
    if (!on('background_ok')) return bad('A background check is required before your first job.', 'background_ok');
    if (!on('adult')) return bad('You must be 18 or older to apply.', 'adult');
    var work = boxes.filter(function (b) { return b.checked; }).map(function (b) { return b.value; });
    if (!work.length) { err.textContent = 'Pick at least one kind of work you want.'; boxes[0].focus(); return; }
    btn.disabled = true; btn.textContent = 'Sending…';
    var data = {
      role: v('role'), work: work, city: v('city'), full_name: v('full_name'), phone: v('phone'), email: v('email'), vehicle: v('vehicle'),
      availability: v('availability'), experience: v('experience'), has_license: on('has_license'),
      adult: on('adult'), sms_ok: on('sms_ok'), website: v('website'), source: src };
    ['zip', 'vehicle_model', 'insurance', 'trailer', 'truck_length', 'hours', 'start', 'experience_years'].forEach(function (n) { if (asked(n) && v(n)) data[n] = v(n); });
    ['blankets', 'tie_downs', 'liftgate', 'pallet_jack', 'under_26k', 'can_lift', 'ride', 'tools', 'smartphone', 'background_ok'].forEach(function (n) { if (asked(n)) data[n] = on(n); });
    data.has_insurance = !!data.insurance && data.insurance !== 'none';
    fetch(API + '/careers/apply', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.error || 'Couldn’t send your application. Try again, or email support@hermzo.com.'); return j; }); })
      .then(function (j) {
        if (j.already) done.querySelector('h2').textContent = 'You already applied';
        done.querySelector('.msg').textContent = j.already ? 'We have your first application for this job under this number. You don’t need to send it again.' : 'Thanks. We’ll contact you about next steps and before your city opens.';
        if (!j.already && j.missing && j.missing.length) {
          var ulist = done.querySelector('.needs ul');
          j.missing.forEach(function (m) { var li = document.createElement('li'); li.textContent = m.charAt(0).toUpperCase() + m.slice(1); ulist.appendChild(li); });
          done.querySelector('.needs').hidden = false;
        }
        if (j.docs) { location.href = '/careers/documents/#' + j.docs; return; }
        f.hidden = true; done.hidden = false; done.focus();
      })
      .catch(function (x) { bad(x instanceof TypeError ? 'Couldn’t connect. Check your internet and try again.' : x.message); btn.disabled = false; btn.textContent = 'Continue to photos'; });
  });
})();
