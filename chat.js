/* Hermzo AI chat bubble (24/7; owner Dec 29: "keep 24/7 chat bot") — loaded on every page by night.js (and directly on /book and /track).
   Talks to api.hermzo.com/hermzo/chat/*. Conversations show up in admin > AI chat.
   Also remembers how the visitor first arrived (utm tags, ad click ids, referrer, landing page) for 30 days, so the booking
   page can send it with a booking (admin > Growth > "Where bookings came from"). */
(function () {
  if (window.__hzChat || /^\/admin/.test(location.pathname)) return;
  window.__hzChat = 1;
  var API = 'https://api.hermzo.com/hermzo';
  var LS = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var g = LS.get('hzChatG');
  if (!/^[a-f0-9]{32}$/.test(g || '')) {
    var a = new Uint8Array(16); (window.crypto || window.msCrypto).getRandomValues(a);
    g = Array.prototype.map.call(a, function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    LS.set('hzChatG', g);
  }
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
    '#hzc-b{position:fixed;right:18px;bottom:18px;z-index:60;display:flex;align-items:center;gap:8px;background:#F97316;color:#fff;border:0;border-radius:999px;padding:13px 18px 13px 15px;font:700 15px/1 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;box-shadow:0 8px 24px rgba(15,27,61,.28);cursor:pointer}' +
    '#hzc-b:hover{background:#EA580C}#hzc-b svg{width:20px;height:20px}#hzc-b .dot{width:9px;height:9px;border-radius:50%;background:#22C55E;box-shadow:0 0 0 2px #fff}' +
    '#hzc-b .n{background:#0F1B3D;border-radius:999px;font-size:11px;padding:3px 6px;margin-left:2px}' +
    '#hzc-p{position:fixed;right:18px;bottom:18px;z-index:61;width:370px;max-width:calc(100vw - 24px);height:560px;max-height:calc(100vh - 36px);background:#fff;border-radius:18px;box-shadow:0 18px 50px rgba(15,27,61,.32);display:none;flex-direction:column;overflow:hidden;font:15px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#0F172A}' +
    '#hzc-p.on{display:flex}' +
    '#hzc-h{background:#0F1B3D;color:#fff;padding:14px 14px 14px 16px;display:flex;align-items:center;gap:11px}' +
    '#hzc-h img{width:38px;height:38px;border-radius:10px;background:#fff}#hzc-h b{display:block;font-size:16px}#hzc-h small{color:#CBD5E1;font-size:12.5px;display:flex;align-items:center;gap:6px}' +
    '#hzc-h small i{width:7px;height:7px;border-radius:50%;background:#22C55E;display:inline-block}' +
    '#hzc-x{margin-left:auto;background:rgba(255,255,255,.12);border:0;color:#fff;width:34px;height:34px;border-radius:10px;font-size:20px;cursor:pointer}' +
    '#hzc-m{flex:1;overflow-y:auto;padding:14px 12px;background:#F8FAFC;display:flex;flex-direction:column;gap:8px}' +
    '.hzc-r{max-width:84%;padding:9px 12px;border-radius:14px;white-space:pre-wrap;word-wrap:break-word}' +
    '.hzc-r a{color:inherit;text-decoration:underline}' +
    '.hzc-me{align-self:flex-end;background:#F97316;color:#fff;border-bottom-right-radius:5px}' +
    '.hzc-ai,.hzc-team{align-self:flex-start;background:#fff;border:1px solid #E2E8F0;border-bottom-left-radius:5px}' +
    '.hzc-team{border-color:#FDBA74}.hzc-who{font-size:11.5px;color:#64748B;margin:2px 4px -4px}' +
    '.hzc-ty{align-self:flex-start;background:#fff;border:1px solid #E2E8F0;border-radius:14px;padding:10px 14px;display:none}.hzc-ty span{display:inline-block;width:7px;height:7px;margin:0 2px;border-radius:50%;background:#94A3B8;animation:hzcb 1s infinite}' +
    '.hzc-ty span:nth-child(2){animation-delay:.15s}.hzc-ty span:nth-child(3){animation-delay:.3s}@keyframes hzcb{0%,60%,100%{opacity:.3}30%{opacity:1}}' +
    '#hzc-q{display:flex;flex-wrap:wrap;gap:6px;padding:0 12px 10px;background:#F8FAFC}#hzc-q button{border:1px solid #FDBA74;background:#FFF7ED;color:#9A3412;border-radius:999px;padding:7px 11px;font:600 13px system-ui,sans-serif;cursor:pointer}' +
    '#hzc-f{display:flex;gap:8px;padding:10px;border-top:1px solid #E2E8F0;background:#fff}' +
    '#hzc-t{flex:1;resize:none;background:#fff;color:#0F172A;border:1px solid #CBD5E1;border-radius:12px;padding:10px 12px;font:15px/1.35 system-ui,sans-serif;max-height:110px;outline:none}#hzc-t:focus{border-color:#F97316}' +
    '#hzc-s{background:#F97316;color:#fff;border:0;border-radius:12px;width:46px;font-size:18px;cursor:pointer}#hzc-s:disabled{opacity:.5}' +
    '#hzc-e{color:#B91C1C;font-size:13px;padding:0 12px 6px;display:none}' +
    '#hzc-fine{font-size:11px;color:#94A3B8;text-align:center;padding:0 10px 8px;background:#fff}' +
    '@media (max-width:560px){#hzc-p{right:0;bottom:0;width:100vw;max-width:100vw;height:100%;max-height:100%;border-radius:0}#hzc-b{right:12px;bottom:12px;padding:12px 15px}#hzc-b .lbl{display:none}' +
    'body.hzc-sticky #hzc-b{bottom:84px}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var chatSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>';
  var btn = document.createElement('button');
  btn.id = 'hzc-b'; btn.type = 'button'; btn.setAttribute('aria-label', 'Ask Hermzo AI');
  btn.innerHTML = chatSvg + '<span class="lbl">Ask Hermzo AI</span><span class="dot"></span>';
  var p = document.createElement('div');
  p.id = 'hzc-p'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Hermzo chat');
  p.innerHTML = '<div id="hzc-h"><img src="/img/hermzo-logo.png" alt=""><div><b>Hermzo AI</b><small><i></i><span id="hzc-sub">Answers 24/7 · real prices in seconds</span></small></div><button id="hzc-x" type="button" aria-label="Close chat">×</button></div>' +
    '<div id="hzc-m" aria-live="polite"></div>' +
    '<div id="hzc-q"><button type="button">Get a price</button><button type="button">Track my request</button><button type="button">Junk removal</button><button type="button">Move a couch</button><button type="button">Drive for Hermzo</button></div>' +
    '<div id="hzc-e"></div>' +
    '<form id="hzc-f"><input type="text" name="website" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true"><textarea id="hzc-t" rows="1" placeholder="Ask about a pickup, move or junk…" aria-label="Message"></textarea><button id="hzc-s" type="submit" aria-label="Send">➤</button></form>' +
    '<div id="hzc-fine">Hermzo AI. A person from the Hermzo team can jump in anytime.</div>';
  function mount() {
    document.body.appendChild(btn); document.body.appendChild(p);
    var sb = document.querySelector('.sticky-book,.btm,.mbar'); if (sb) document.body.classList.add('hzc-sticky');
  }
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);

  var $ = function (id) { return document.getElementById(id); };
  var msgs = [], last = 0, open = false, timer = null, waiting = false, unseen = 0, loaded = false;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var linkify = function (s) { return esc(s).replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)])/g, '<a href="$1" target="_blank" rel="noopener">$1</a>').replace(/(^|\s)(hermzo\.com\/[^\s<]*[^\s<.,;:!?)])/g, '$1<a href="https://$2">$2</a>'); };
  var GREETING = "Hi! I'm Hermzo AI. I can price a pickup, delivery, small move or junk removal, check on a request, or answer questions. What do you need moved?";

  function render() {
    var m = $('hzc-m'); if (!m) return;
    var html = '<div class="hzc-r hzc-ai">' + esc(GREETING) + '</div>';
    var prev = '';
    msgs.forEach(function (x) {
      var cls = x.from === 'me' ? 'hzc-me' : x.from === 'team' ? 'hzc-team' : 'hzc-ai';
      if (x.from === 'team' && prev !== 'team') html += '<div class="hzc-who">Hermzo team</div>';
      html += '<div class="hzc-r ' + cls + '">' + linkify(x.text) + '</div>'; prev = x.from;
    });
    html += '<div class="hzc-ty" id="hzc-ty"><span></span><span></span><span></span></div>';
    m.innerHTML = html;
    $('hzc-q').style.display = msgs.length ? 'none' : 'flex';
    showTyping(waiting);
    m.scrollTop = m.scrollHeight;
  }
  function showTyping(on) { var t = $('hzc-ty'); if (t) t.style.display = on ? 'block' : 'none'; if (on) { var m = $('hzc-m'); m.scrollTop = m.scrollHeight; } }
  function badge() {
    var n = btn.querySelector('.n');
    if (unseen && !open) { if (!n) { n = document.createElement('span'); n.className = 'n'; btn.appendChild(n); } n.textContent = unseen; }
    else if (n) n.remove();
  }

  function poll() {
    clearTimeout(timer);
    fetch(API + '/chat/thread?g=' + g + '&since=' + last).then(function (r) { return r.json(); }).then(function (d) {
      var add = (d && d.messages) || [];
      if (add.length) {
        add.forEach(function (x) { msgs.push(x); last = Math.max(last, x.at); if (x.from !== 'me' && !open) unseen++; });
        if (add[add.length - 1].from !== 'me') waiting = false;
        render(); badge();
      }
      if (d && d.ai === false) $('hzc-sub').textContent = 'The Hermzo team · we reply fast';
      if (d && typeof d.typing === 'boolean') { if (d.typing) waiting = true; showTyping(waiting); }
      loaded = true;
    }).catch(function () {}).then(function () {
      var wait = open ? (waiting ? 1500 : 4000) : (msgs.length ? 20000 : 0);
      if (wait) timer = setTimeout(poll, wait);
    });
  }

  function send(text) {
    text = String(text || '').trim(); if (!text) return;
    var e = $('hzc-e'); e.style.display = 'none';
    $('hzc-s').disabled = true;
    msgs.push({ from: 'me', text: text, at: 0 }); waiting = true; render();
    fetch(API + '/chat/message', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ g: g, body: text, page: location.pathname, website: p.querySelector('[name=website]').value }) })
      .then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || 'Could not send'); return d; }); })
      .then(function () {
        LS.set('hzChatHas', '1');
        msgs = msgs.filter(function (x) { return x.at !== 0; });
        poll();
      })
      .catch(function (err) {
        msgs = msgs.filter(function (x) { return x.at !== 0; }); waiting = false; render();
        e.textContent = err.message || 'Could not send. Check your connection.'; e.style.display = 'block';
        $('hzc-t').value = text;
      })
      .then(function () { $('hzc-s').disabled = false; });
  }

  function setOpen(on) {
    open = on; p.classList.toggle('on', on); btn.style.display = on ? 'none' : 'flex';
    LS.set('hzChatOpen', on ? '1' : '0');
    if (on) { unseen = 0; badge(); render(); poll(); setTimeout(function () { var t = $('hzc-t'); if (t && window.innerWidth > 560) t.focus(); }, 50); }
  }
  btn.addEventListener('click', function () { setOpen(true); });
  document.addEventListener('click', function (e) {
    if (e.target.id === 'hzc-x') setOpen(false);
    var q = e.target.closest && e.target.closest('#hzc-q button'); if (q) send(q.textContent);
    var o = e.target.closest && e.target.closest('[data-open-chat]'); if (o) { e.preventDefault(); setOpen(true); }
  });
  document.addEventListener('submit', function (e) { if (e.target.id !== 'hzc-f') return; e.preventDefault(); var t = $('hzc-t'); var v = t.value; t.value = ''; t.style.height = ''; send(v); });
  document.addEventListener('keydown', function (e) {
    if (e.target.id === 'hzc-t' && e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); var t = e.target; var v = t.value; t.value = ''; t.style.height = ''; send(v); }
    if (e.key === 'Escape' && open) setOpen(false);
  });
  document.addEventListener('input', function (e) { if (e.target.id === 'hzc-t') { e.target.style.height = 'auto'; e.target.style.height = Math.min(110, e.target.scrollHeight) + 'px'; } });
  window.hermzoChat = { open: function () { setOpen(true); } };

  // returning visitors with a chat: load it (and reopen if it was open)
  if (LS.get('hzChatOpen') === '1' && window.innerWidth > 560) setTimeout(function () { setOpen(true); }, 300);
  else if (LS.get('hzChatHas') === '1') setTimeout(poll, 1500);
})();
