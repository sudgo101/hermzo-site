/* Business account request form on hermzo.com/business/* -> POST api.hermzo.com/hermzo/business/lead */
(function () {
  var f = document.getElementById('bizForm'); if (!f) return;
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var b = {}; new FormData(f).forEach(function (v, k) { b[k] = String(v).trim(); }); b.page = location.pathname;
    var btn = f.querySelector('button'), msg = document.getElementById('bizMsg');
    btn.disabled = true; msg.textContent = 'Sending…';
    fetch('https://api.hermzo.com/hermzo/business/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || 'Could not send'); }); })
      .then(function () { f.reset(); msg.textContent = "Thanks! We'll email you within one business day."; })
      .catch(function (err) { msg.textContent = err.message + ' You can also email support@hermzo.com.'; })
      .then(function () { btn.disabled = false; });
  });
})();
