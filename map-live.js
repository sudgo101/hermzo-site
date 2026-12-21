/* Hermzo map: states and pins turn on when a city takes instant (ASAP) bookings.
   Live cities come from api.hermzo.com/hermzo/health (live_cities). Everything else stays a grey "request" pin. */
(function(){var maps=document.querySelectorAll('.hzmap');if(!maps.length||!window.fetch)return;
fetch('https://api.hermzo.com/hermzo/health').then(function(r){return r.json()}).then(function(h){
  var live=h&&h.live_cities||[];if(!live.length)return;
  var on={};live.forEach(function(c){on[c]=1});
  maps.forEach(function(m){var states={};
    m.querySelectorAll('.pin').forEach(function(p){var c=(p.getAttribute('href')||'').split('/')[1];
      if(on[c]){p.classList.add('live');var st=(p.getAttribute('aria-label')||'').slice(-2);states[st]=1;var s=p.querySelector('span');if(s&&s.textContent.indexOf('ASAP')<0)s.textContent+=' · Book ASAP'}});
    var k=m.parentNode.querySelector('.k-asap');if(k)k.hidden=false;
    var img=m.querySelector('.pan>img');if(!img)return;
    fetch(img.getAttribute('src')).then(function(r){return r.text()}).then(function(t){
      var d=document.createElement('div');d.innerHTML=t;var svg=d.querySelector('svg');if(!svg)return;
      svg.querySelectorAll('[data-st]').forEach(function(p){if(states[p.getAttribute('data-st')])p.setAttribute('fill',p.getAttribute('data-c'))});
      svg.setAttribute('role','img');svg.setAttribute('aria-label',img.alt);svg.removeAttribute('width');svg.removeAttribute('height');svg.setAttribute('preserveAspectRatio','none');
      img.replaceWith(svg)})})
}).catch(function(){})})();
