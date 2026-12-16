(function(){document.querySelectorAll('.hzmap').forEach(function(m){var v=m.querySelector('.view'),p=m.querySelector('.pan'),z=1,x=0,y=0,d=null,moved=false;
function go(){var w=v.clientWidth,h=v.clientHeight;z=Math.max(1,Math.min(9,z));x=Math.min(0,Math.max(w-w*z,x));y=Math.min(0,Math.max(h-h*z,y));p.style.transform='translate('+x+'px,'+y+'px) scale('+z+')';m.style.setProperty('--z',z);m.classList.toggle('zoomed',z>1.9);m.classList.toggle('deep',z>4.5)}
function at(nz,fx,fy){var w=v.clientWidth,h=v.clientHeight;z=nz;x=w/2-fx*w*nz;y=h/2-fy*h*nz;go()}
function by(k){var w=v.clientWidth,h=v.clientHeight;at(Math.max(1,Math.min(9,z*k)),(w/2-x)/(w*z),(h/2-y)/(h*z))}
m.querySelector('.ctl').addEventListener('click',function(e){var a=e.target.dataset.a;if(a=='in')by(1.6);if(a=='out')by(1/1.6);if(a=='tx')at(3.1,.45,.8);if(a=='all'){z=1;x=y=0;go()}});
v.addEventListener('pointerdown',function(e){if(z>1){d=[e.clientX-x,e.clientY-y,e.clientX,e.clientY];moved=false}});
window.addEventListener('pointermove',function(e){if(!d)return;if(Math.abs(e.clientX-d[2])+Math.abs(e.clientY-d[3])>5){moved=true;m.classList.add('drag')}x=e.clientX-d[0];y=e.clientY-d[1];go()});
['pointerup','pointercancel'].forEach(function(n){window.addEventListener(n,function(){d=null;m.classList.remove('drag')})});
v.addEventListener('click',function(e){if(moved){e.preventDefault();moved=false}},true);v.addEventListener('dragstart',function(e){e.preventDefault()});window.addEventListener('resize',go)})})();