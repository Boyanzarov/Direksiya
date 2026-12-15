(function(){
  if(window.__dalaTheme) return; window.__dalaTheme=1;
  var reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var COLORS=['#5cb82e','#a7d94a','#86d94f','#15846e','#ffb829','#2a8fd6','#6e54e1'];
  function mk(id,parent,first){var c=document.getElementById(id);if(!c){c=document.createElement('canvas');c.id=id;first?parent.insertBefore(c,parent.firstChild):parent.appendChild(c);}return c;}
  function fit(c){var d=Math.min(window.devicePixelRatio||1,2);c.width=c.clientWidth*d;c.height=c.clientHeight*d;c.getContext('2d').setTransform(d,0,0,d,0,0);return{w:c.clientWidth,h:c.clientHeight};}
  function tri(g,x,y,r,rot){g.beginPath();for(var i=0;i<3;i++){var a=rot+i*2.0944;i?g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r):g.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r);}g.closePath();g.stroke();}
  function leaf(g,x,y,r,rot){g.save();g.translate(x,y);g.rotate(rot);g.beginPath();g.moveTo(0,-r);g.quadraticCurveTo(r*.85,0,0,r);g.quadraticCurveTo(-r*.85,0,0,-r);g.moveTo(0,-r);g.lineTo(0,r);g.stroke();g.restore();}
  var ov=document.getElementById('lockOverlay');
  function isOpen(){return !ov||ov.classList.contains('lock-open')||ov.style.display==='none';}
  /* neon yozuv */
  function neon(el){var t=el.getAttribute('data-t')||el.textContent;el.setAttribute('data-t',t);el.innerHTML=Array.from(t).map(function(c,i){return '<span style="--i:'+i+'">'+c+'</span>';}).join('');}
  
  /* logo: kirish ekrani uchun bir xil rasm */
  var src=(document.getElementById('lockLogo')||{}).src||(document.querySelector('.letterhead img')||{}).src;
  document.querySelectorAll('.lp-logo,.lp-brand img').forEach(function(i){if(src)i.src=src;});
  /* sahifa pastidagi yonuvchi imzo: ko'ringanda yonadi */
  var ft=document.querySelector('.rm-footer');
  if(ft){if('IntersectionObserver' in window){new IntersectionObserver(function(es){es.forEach(function(e){ft.classList.toggle('rm-on',e.isIntersecting);});},{threshold:.2}).observe(ft);}else ft.classList.add('rm-on');}
  var lf=document.querySelector('.lp-foot'); if(lf) lf.classList.add('rm-on');
  /* statik fon (animatsiyasiz) */
  function drawAmbient(){var c=mk('dalaAmbient',document.body,true),s=fit(c),g=c.getContext('2d');g.lineWidth=1;
    var n=Math.min(60,Math.round(s.w*s.h/30000));for(var i=0;i<n;i++){g.globalAlpha=.1+Math.random()*.3;g.strokeStyle=COLORS[i%5];var x=Math.random()*s.w,y=Math.random()*s.h,r=3+Math.random()*7,t=Math.random()*6.28;(i%3?tri:leaf)(g,x,y,r,t);}}
  /* kirish ekrani: ko'tarilib turuvchi barglar va uchburchaklar */
  var cv,P=[],S,raf=0,mx=0,my=0;
  function initLp(){cv=document.getElementById('lpCanvas');if(!cv)return;S=fit(cv);P=[];var n=Math.min(70,Math.round(S.w*S.h/24000));
    for(var i=0;i<n;i++)P.push({x:Math.random()*S.w,y:Math.random()*S.h,r:4+Math.random()*9,vy:.12+Math.random()*.38,sw:8+Math.random()*26,ph:Math.random()*6.28,rot:Math.random()*6.28,vr:(Math.random()-.5)*.012,c:COLORS[(Math.random()*COLORS.length)|0],a:.25+Math.random()*.55,leaf:Math.random()<.5});}
  function frame(t){
    if(isOpen()){raf=0;return;}
    var g=cv.getContext('2d');g.clearRect(0,0,S.w,S.h);g.lineWidth=1.2;
    for(var i=0;i<P.length;i++){var p=P[i];if(!reduce){p.y-=p.vy;p.rot+=p.vr;if(p.y<-20){p.y=S.h+20;p.x=Math.random()*S.w;}}
      var x=p.x+Math.sin(t/1700+p.ph)*p.sw+mx*p.r*2,y=p.y+my*p.r*2;g.globalAlpha=p.a;g.strokeStyle=p.c;(p.leaf?leaf:tri)(g,x,y,p.r,p.rot);}
    g.globalAlpha=1;raf=requestAnimationFrame(frame);
  }
  var stage=null,tick=0;
 /* KIRISH */
  var entering=false;
  function enter(){if(entering||!ov)return;entering=true;
    (function(){ov.classList.add('lock-open');ov.style.display='none';ov.classList.remove('lp-exit');entering=false;if(raf){cancelAnimationFrame(raf);raf=0;}
      try{window.scrollTo(0,0);}catch(e){}})();}
  
  window.__lpEnter=enter;var PIN='',pinBox=document.getElementById('lpPin'),pinCard=document.getElementById('lpPinCard'),pinErr=document.getElementById('lpPinErr'),pins=Array.prototype.slice.call(document.querySelectorAll('#lpPinRow input'));
  function openPin(){if(!pinBox)return;pinBox.classList.add('show');pins.forEach(function(i){i.value='';});pinErr.textContent='';setTimeout(function(){pins[0]&&pins[0].focus();},30);}
  function closePin(){if(pinBox)pinBox.classList.remove('show');}
  function checkPin(){var v=pins.map(function(i){return i.value;}).join('');if(v.length<4)return;
    if(v===PIN){closePin();enter();}
    else{pinErr.textContent="PIN-kod noto'g'ri. Qayta urinib ko'ring.";pinCard.classList.remove('shake');void pinCard.offsetWidth;pinCard.classList.add('shake');pins.forEach(function(i){i.value='';});pins[0].focus();}}
  pins.forEach(function(inp,idx){
    inp.addEventListener('input',function(){inp.value=inp.value.replace(/\D/g,'').slice(-1);if(inp.value&&idx<3)pins[idx+1].focus();checkPin();});
    inp.addEventListener('keydown',function(e){if(e.key==='Backspace'&&!inp.value&&idx>0){pins[idx-1].focus();pins[idx-1].value='';}if(e.key==='Escape')closePin();e.stopPropagation();});
    inp.addEventListener('paste',function(e){var t=((e.clipboardData||window.clipboardData).getData('text')||'').replace(/\D/g,'').slice(0,4);if(!t)return;e.preventDefault();pins.forEach(function(x,k){x.value=t[k]||'';});checkPin();});});
  var btn=document.getElementById('lpEnter');if(btn)btn.addEventListener('click',openPin);
  var cb=document.getElementById('lpPinCancel');if(cb)cb.addEventListener('click',closePin);
  if(pinBox)pinBox.addEventListener('mousedown',function(e){if(e.target===pinBox)closePin();});
  document.addEventListener('keydown',function(e){if(!isOpen()&&(e.key==='Enter')&&!entering&&!(pinBox&&pinBox.classList.contains('show'))){e.preventDefault();openPin();}});
  function boot(){}
  
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();
