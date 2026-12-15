
(function(){
  var LS=localStorage,SS=sessionStorage;
  function isStaff(){return window.__pgRole==='staff';}
  function z2(n){return ('0'+n).slice(-2);}
  /* ===== Qayta yuklanish jurnali: sahifa nega yangilanganini yozib boradi (Sozlamalar → «🔁 Qayta yuklanishlar») ===== */
  (function(){
    try{
      var nav=((performance.getEntriesByType&&performance.getEntriesByType('navigation')[0])||{}).type||'',why=SS.getItem('pgRlWhy')||'';SS.removeItem('pgRlWhy');
      var wd=!!document.wasDiscarded,log=[];try{log=JSON.parse(LS.getItem('pgRlLog')||'[]');}catch(e){}
      if(!why){
        if(wd)why='Brauzer bu oynani xotirani tejash uchun o\'chirib qo\'ygan edi (Chrome «Memory Saver» / «Sleeping tabs») — qaytganda qayta yuklandi';
        else if(nav==='reload')why='Sahifa yangilandi (F5 yoki brauzer/kompyuter o\'zi; sabab dasturda qayd etilmagan)';
        else if(nav==='back_forward')why='Orqaga/oldinga tugmasi';
        else why='Sahifa yangi ochildi';
      }
      log.unshift({t:Date.now(),why:why,nav:nav,b:window.__PG_BUILD||''});if(log.length>30)log.length=30;
      LS.setItem('pgRlLog',JSON.stringify(log));
    }catch(e){}
  })();
  /* ===== 0) Kirish ekrani: «KIRISH» bosilgach shu oynada (F5 da) qayta so'ralmaydi ===== */
  (function(){
    var ov=document.getElementById('lockOverlay');if(!ov)return;
    function opened(){return ov.classList.contains('lock-open')||ov.style.display==='none';}
    function mark(){if(opened()){try{SS.setItem('pgEntered','1');}catch(e){}}}
    try{new MutationObserver(mark).observe(ov,{attributes:true,attributeFilter:['class','style']});}catch(e){}
    if(SS.getItem('pgEntered')==='1'&&!opened()){
      var tries=0,iv=setInterval(function(){tries++;try{if(typeof window.__lpEnter==='function'){clearInterval(iv);window.__lpEnter();}else if(tries>60){clearInterval(iv);ov.classList.add('lock-open');ov.style.display='none';}}catch(e){clearInterval(iv);}},50);
    }
  })();

  /* ===== Telefon: DXSH ro'yxati yopiq, «Amallar» qisqa, GPS asboblar tugmasi ===== */
  (function(){
    var mob=false;try{mob=matchMedia('(max-width:800px)').matches;}catch(e){}
    if(mob&&window.__gdxOpen===undefined)window.__gdxOpen=false;
    function fix(){
      try{
        var tg=document.getElementById('mTbToggle');if(tg&&tg.textContent.length>12)tg.textContent='⋯ Amallar';
        var pg=document.getElementById('p-gps');
        if(pg&&!isStaff()&&!document.getElementById('pmGpsTools')){
          var b=document.createElement('button');b.id='pmGpsTools';b.type='button';b.className='btn ghost';var T0='🛠 Qo\'shimcha asboblar: GPS yuklash, tozalash';b.textContent=T0;
          b.onclick=function(){pg.classList.toggle('pm-tools');var on=pg.classList.contains('pm-tools');b.textContent=on?'▲ Asboblarni yopish':T0;if(on)setTimeout(function(){var c=pg.querySelector(':scope > .card:nth-child(1)');if(c)c.scrollIntoView({behavior:'smooth',block:'start'});},60);};
          pg.appendChild(b);
        }
      }catch(e){}
    }
    setInterval(fix,1500);
  })();
  /* ===== Ilova (PWA): ?go= yorliqlari, xizmat oqimi, «Telefonga o'rnatish» kartasi ===== */
  (function(){
    try{var q=new URLSearchParams(location.search).get('go');if(q&&/^[a-z]+$/.test(q)){SS.setItem('pgTab',q);try{history.replaceState(null,'',location.pathname);}catch(e){}}}catch(e){}
    try{if('serviceWorker' in navigator&&location.protocol==='https:'){window.addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){});});}}catch(e){}
    var deferred=null;
    function standalone(){try{return matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;}catch(e){return false;}}
    var isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent||'');
    window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;paint();});
    window.addEventListener('appinstalled',function(){deferred=null;try{LS.setItem('pgInstalled','1');}catch(e){}var c=document.getElementById('pmInstall');if(c)c.remove();});
    function paint(){
      try{
        var h=document.getElementById('mHome');if(!h||standalone()||LS.getItem('pgInstalled')==='1'||LS.getItem('pgInstHide')==='1')return;
        if(!matchMedia('(max-width:800px)').matches)return;
        var c=document.getElementById('pmInstall');
        if(!c){c=document.createElement('div');c.id='pmInstall';c.style.cssText='margin:10px 0;padding:12px 14px;border-radius:16px;border:1px solid rgba(80,200,170,.55);background:linear-gradient(135deg,rgba(25,211,193,.14),rgba(77,141,255,.12));display:flex;gap:10px;align-items:center';
          c.innerHTML='<div style="font-size:30px">📲</div><div style="flex:1;min-width:0"><div style="font-weight:800;font-size:15px">Ilovani telefonga o\'rnating</div><div id="pmInstTxt" style="font-size:12.5px;opacity:.8;margin-top:2px"></div></div><button type="button" class="btn" id="pmInstGo" style="flex:0 0 auto">O\'rnatish</button><button type="button" class="btn ghost sm" id="pmInstX" style="flex:0 0 auto" title="Yashirish">✕</button>';
          var first=h.querySelector('.mh-grid');if(first)h.insertBefore(c,first);else h.appendChild(c);
          c.querySelector('#pmInstX').onclick=function(){try{LS.setItem('pgInstHide','1');}catch(e){}c.remove();};
          c.querySelector('#pmInstGo').onclick=function(){
            if(deferred){deferred.prompt();deferred.userChoice&&deferred.userChoice.then(function(){deferred=null;});}
            else{var tx=c.querySelector('#pmInstTxt');tx.style.opacity='1';tx.innerHTML=isIOS?'Safari: pastdagi <b>Ulashish ⬆️</b> tugmasi → <b>«Bosh ekranga qo\'shish»</b>.':'Chrome: yuqoridagi <b>⋮</b> menyusi → <b>«Ilovani o\'rnatish»</b> (yoki «Bosh ekranga qo\'shish»).';}
          };
        }
        c.querySelector('#pmInstTxt').textContent=deferred?'Bosh ekranda ikonka paydo bo\'ladi, to\'liq ekranda ochiladi.':(isIOS?'Safari orqali bosh ekranga qo\'shing.':'Bosh ekranda ikonka paydo bo\'ladi, to\'liq ekranda ochiladi.');
      }catch(e){}
    }
    setInterval(paint,2000);
  })();
  /* ===== Telefon: tuman tugmalari o'rniga bitta «📍 Tuman» tugmasi; bosilsa hamma tumanlar katta tugmalarda ochiladi ===== */
  (function(){
    function isChip(x){return /(^|\s)chip(\s|$)/.test(x.className||'');}
    function txt(el){return (el.innerText||'').replace(/\s+/g,' ').trim();}
    function parts(ch){var nm=[].filter.call(ch.childNodes,function(n){return n.nodeType===3;}).map(function(n){return n.textContent;}).join('').replace(/\s+/g,' ').trim(),c=ch.querySelector('.cnt'),s=ch.querySelector('.gsub');return {nm:nm||txt(ch),c:c?c.textContent.trim():'',s:s?s.textContent.trim():'',t:s?(s.getAttribute('data-lat-title')||s.getAttribute('title')||''):''};}
    function label(ch){var q=parts(ch);return q.nm+(q.c?'  ·  '+q.c:'');}
    function closeSheet(){var o=document.getElementById('pmSheet');if(o)o.remove();}
    function openSheet(c){
      closeSheet();
      var chips=[].filter.call(c.children,isChip);if(!chips.length)return;
      var card=c.closest('.card')||document.body,cs=getComputedStyle(card),bs=getComputedStyle(document.body);
      var bg=cs.backgroundColor&&cs.backgroundColor!=='rgba(0, 0, 0, 0)'?cs.backgroundColor:'#0e1a38';
      var o=document.createElement('div');o.id='pmSheet';
      o.innerHTML='<div class="pm-sh-bg"></div><div class="pm-sh"><div class="pm-sh-h"><b>📍 Tumanni tanlang</b><button type="button" class="pm-sh-x">✕</button></div><div class="pm-sh-g"></div></div>';
      var sh=o.querySelector('.pm-sh');sh.style.background='linear-gradient(0deg,'+bg+','+bg+')';sh.style.backgroundColor=(bg.indexOf('rgba')===0?'#0e1a38':bg);sh.style.color=bs.color;
      var g=o.querySelector('.pm-sh-g');
      chips.forEach(function(ch){
        var b=document.createElement('button');b.type='button';b.className='pm-sh-i'+(/(^|\s)active(\s|$)/.test(ch.className)?' on':'');
        var q=parts(ch),n1=document.createElement('span');n1.className='pm-nm';n1.textContent=q.nm;b.appendChild(n1);
        if(q.c){var r=document.createElement('span');r.className='pm-rw';var cc=document.createElement('b');cc.className='pm-ct';cc.textContent=q.c;r.appendChild(cc);var lb=document.createElement('span');lb.className='pm-lb';lb.textContent='qatnov';r.appendChild(lb);if(q.s){var s2=document.createElement('span');s2.className='pm-sb';s2.textContent=q.s;if(q.t)s2.title=q.t;r.appendChild(s2);}b.appendChild(r);}
        b.onclick=function(){closeSheet();setTimeout(function(){try{ch.click();}catch(e){}},40);};g.appendChild(b);
      });
      o.querySelector('.pm-sh-bg').onclick=closeSheet;o.querySelector('.pm-sh-x').onclick=closeSheet;
      document.body.appendChild(o);
      var on=g.querySelector('.on');if(on)setTimeout(function(){try{on.scrollIntoView({block:'center'});}catch(e){}},30);
    }
    function scan(){
      try{
        if(!matchMedia('(max-width:800px)').matches)return;
        document.querySelectorAll('.chips').forEach(function(c){
          var chips=[].filter.call(c.children,isChip);
          var host=(c.previousElementSibling&&c.previousElementSibling.classList&&c.previousElementSibling.classList.contains('pm-pick-wrap'))?c.previousElementSibling:null;
          if(chips.length<6){if(host){host.remove();c.classList.remove('pm-chips-hidden');}return;}
          if(!host){
            host=document.createElement('div');host.className='pm-pick-wrap';
            host.innerHTML='<button type="button" class="pm-pick"><span class="pm-pick-l">📍 Tuman:</span><span class="pm-pick-v"></span><span class="pm-pick-c">▾</span></button>';
            c.parentNode.insertBefore(host,c);host.firstChild.onclick=function(){openSheet(c);};
          }
          c.classList.add('pm-chips-hidden');
          var act=chips.filter(function(x){return /(^|\s)active(\s|$)/.test(x.className);})[0]||chips[0];
          var v=host.querySelector('.pm-pick-v'),s=label(act);if(v.textContent!==s)v.textContent=s;
        });
      }catch(e){}
    }
    setInterval(scan,600);
  })();
  /* ===== 1) F5 bosilganda shu bo'limda qolish ===== */
  var userClicked=false;
  document.addEventListener('click',function(e){
    if(!e.isTrusted)return;                          /* dastur o'zi bosgan (dasturiy) bosishlar hisobga olinmaydi — faqat sizning bosishingiz */
    if(e.target&&e.target.closest&&e.target.closest('#mBack')){userClicked=true;SS.removeItem('pgTab');return;}   /* telefonda «← Boş ekran» */
    var el=e.target&&e.target.closest&&e.target.closest('[data-go],.tab[data-t],#mBot [data-b]');if(!el)return;
    var k=el.getAttribute('data-go')||el.getAttribute('data-t')||el.getAttribute('data-b');userClicked=true;
    if(!k||k.indexOf('__')===0||k==='more'||k==='menu')return;
    if(k==='home'||k==='dash'){SS.removeItem('pgTab');return;}
    SS.setItem('pgTab',k);
  },true);
  function restoreTab(){
    var k=SS.getItem('pgTab');if(!k)return false;
    var el=document.querySelector('.mh-tile[data-go="'+k+'"]')||document.querySelector('.tab[data-t="'+k+'"]');
    if(el){el.click();return true;}return false;
  }
  var rt=0,rI=setInterval(function(){rt++;
    try{
      if(userClicked||rt>240){clearInterval(rI);return;}
      var fb=document.getElementById('fbNow');
      if(typeof DB!=='undefined'&&DB.vehicles&&Object.keys(DB.vehicles).length&&fb&&fb.style.display&&fb.style.display!=='none'){clearInterval(rI);restoreTab();}
    }catch(e){}
  },500);
  /* ===== 2) telefonda: mashina raqami — avval RAQAMLAR klaviaturasi («ABC» tugmasi bilan harflarga o'tiladi) ===== */
  var COARSE=false;try{COARSE=matchMedia('(pointer:coarse)').matches||matchMedia('(max-width:800px)').matches;}catch(e){}
  function numFirst(id){
    var e=document.getElementById(id);if(!e||e.__nf)return;e.__nf=1;
    e.setAttribute('inputmode','numeric');e.setAttribute('autocomplete','off');e.setAttribute('autocapitalize','characters');e.setAttribute('autocorrect','off');e.setAttribute('spellcheck','false');
    if(!COARSE)return;
    var b=document.createElement('button');b.type='button';b.className='btn sm';b.textContent='ABC';b.title='Harflar klaviaturasi / raqamlar';b.style.cssText='margin-left:6px;min-width:56px';
    b.onclick=function(ev){ev.preventDefault();var num=e.getAttribute('inputmode')==='numeric';e.setAttribute('inputmode',num?'text':'numeric');b.textContent=num?'123':'ABC';e.blur();setTimeout(function(){e.focus();},60);};
    e.insertAdjacentElement('afterend',b);
  }
  setInterval(function(){try{['qPlate','vrPlate','vrVehiclePlate','nPlate'].forEach(numFirst);var m=document.getElementById('qM3');if(m&&!m.__nf){m.__nf=1;m.setAttribute('inputmode','decimal');}}catch(e){}},1200);
  var st=document.createElement('style');st.id='pm-ux-css';
  st.textContent='@media (pointer:coarse){.panel button,.panel .btn,.panel select,.panel input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=file]){min-height:40px}}'
   +'body[data-pmlock] > *:not(#pmLock){visibility:hidden!important}'
   +'#pmLock{position:fixed;inset:0;z-index:2147483600;display:flex;align-items:center;justify-content:center;background:linear-gradient(160deg,#050a1c,#0b1a3a 60%,#07201f);color:#e9f1ff;font-family:system-ui,Segoe UI,Arial,sans-serif;padding:20px;visibility:visible!important}'
   +'#pmLock .bx{width:min(380px,94vw);text-align:center;border:1px solid rgba(120,170,255,.3);border-radius:22px;padding:26px 22px;background:rgba(14,26,56,.85);box-shadow:0 20px 60px rgba(0,0,0,.5)}'
   +'#pmLock .ic{font-size:46px;line-height:1}#pmLock h2{margin:10px 0 4px;font-size:20px}#pmLock p{margin:0 0 14px;font-size:13px;opacity:.8}'
   +'#pmLock input{width:100%;box-sizing:border-box;font-size:26px;letter-spacing:.4em;text-align:center;padding:12px;border-radius:14px;border:1px solid rgba(120,170,255,.45);background:#0a1530;color:#fff}'
   +'#pmLock .row{display:flex;gap:10px;margin-top:12px}#pmLock button{flex:1;padding:13px;border-radius:14px;border:0;font-weight:800;font-size:15px;cursor:pointer}'
   +'#pmLock .ok{background:linear-gradient(90deg,#19d3c1,#4d8dff);color:#04122a}#pmLock .out{background:rgba(255,90,100,.18);color:#ffb3ba;border:1px solid rgba(255,120,130,.5)}#pmLock .msg{min-height:20px;margin-top:10px;font-weight:700;font-size:13px;color:#ff9aa4}';
  document.head.appendChild(st);
  /* ===== 3) Ekran qulfi (xavfsizlik): belgilangan vaqt hech narsa bosilmasa PIN so'raydi ===== */
  var locked=false,fails=0,lastW=0,MAXF=5;
  function cfg(){return {on:LS.getItem('pgLockOn')==='1',h:LS.getItem('pgLockH')||'',s:LS.getItem('pgLockS')||'',min:Math.max(1,+LS.getItem('pgLockMin')||10)};}
  function sha256(str){
    if(window.crypto&&crypto.subtle){return crypto.subtle.digest('SHA-256',new TextEncoder().encode(str)).then(function(d){return Array.from(new Uint8Array(d)).map(function(x){return ('0'+x.toString(16)).slice(-2);}).join('');});}
    /* zaxira: crypto.subtle yo'q bo'lsa (oddiy http) */
    var h=2166136261>>>0,i;for(i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return Promise.resolve('f'+h.toString(16));
  }
  function hashPin(pin,salt){return sha256(salt+'|'+pin+'|pgLock');}
  function touch(){var n=Date.now();if(n-lastW>4000){lastW=n;try{LS.setItem('pgLastAct',String(n));}catch(e){}}}
  ['mousemove','mousedown','keydown','touchstart','scroll','wheel','click'].forEach(function(ev){document.addEventListener(ev,function(){if(!locked)touch();},{passive:true,capture:true});});
  function logout(){
    try{SS.removeItem('pgLocked');SS.setItem('pgRlWhy','Ekran qulfi: chiqish (PIN noto\'g\'ri yoki «Chiqish» bosildi)');}catch(e){}
    unlockUi();
    try{var b=document.getElementById('fbOut');if(b){var oc=window.confirm;window.confirm=function(){return true;};b.click();window.confirm=oc;}}catch(e){}
    setTimeout(function(){try{location.reload();}catch(e){}},6000);
  }
  function unlockUi(){locked=false;document.body.removeAttribute('data-pmlock');var o=document.getElementById('pmLock');if(o)o.remove();}
  function lock(){
    var c=cfg();if(locked||!c.on||!c.h)return;locked=true;fails=0;try{SS.setItem('pgLocked','1');}catch(e){}
    var o=document.createElement('div');o.id='pmLock';
    o.innerHTML='<div class="bx"><div class="ic">🔒</div><h2>Ekran qulflangan</h2><p>Davom etish uchun PIN-kodni kiriting. Bu — xavfsizlik uchun, uzoq vaqt hech narsa bosilmadi.</p><input id="pmLkIn" type="password" inputmode="numeric" autocomplete="off" maxlength="8" placeholder="••••"><div class="msg" id="pmLkMsg"></div><div class="row"><button class="ok" id="pmLkGo" type="button">Ochish</button><button class="out" id="pmLkOut" type="button">Chiqish</button></div></div>';
    document.body.appendChild(o);document.body.setAttribute('data-pmlock','1');
    var inp=o.querySelector('#pmLkIn'),msg=o.querySelector('#pmLkMsg');
    async function go(){
      var pin=String(inp.value||'').trim();if(!pin)return;var c2=cfg(),h=await hashPin(pin,c2.s);
      if(h===c2.h){unlockUi();fails=0;try{SS.removeItem('pgLocked');}catch(e){}try{LS.setItem('pgLastAct',String(Date.now()));}catch(e){}return;}
      fails++;inp.value='';
      if(fails>=MAXF){msg.textContent='PIN '+MAXF+' marta noto\'g\'ri — tizimdan chiqarilmoqda…';logout();}
      else msg.textContent='PIN noto\'g\'ri. Qolgan urinishlar: '+(MAXF-fails);
    }
    o.querySelector('#pmLkGo').onclick=go;o.querySelector('#pmLkOut').onclick=logout;
    inp.addEventListener('keydown',function(e){if(e.key==='Enter')go();});
    setTimeout(function(){try{inp.focus();}catch(e){}},80);
  }
  window.__pgLockNow=lock;
  function check(){
    var c=cfg();if(!c.on||!c.h||locked)return;
    var last=+LS.getItem('pgLastAct')||0;
    if(!last){touch();return;}
    if(Date.now()-last>c.min*60000)lock();
  }
  setInterval(check,5000);document.addEventListener('visibilitychange',function(){if(!document.hidden)check();});
  /* sahifa ochilganda (F5 ham): qulflangan bo'lsa yoki uzoq vaqt o'tgan bo'lsa — qulf; F5 qulfni aylanib o'tolmaydi */
  (function(){var c=cfg();if(!c.on||!c.h)return;var last=+LS.getItem('pgLastAct')||0;
    if(SS.getItem('pgLocked')==='1'||(last&&Date.now()-last>c.min*60000)){var t=0,iv=setInterval(function(){t++;if(document.body){clearInterval(iv);lock();}if(t>40)clearInterval(iv);},50);}else touch();
  })();
  /* Sozlamalar → qulf kartasi */
  function card(){
    if(isStaff())return;var sp=document.getElementById('p-soz');if(!sp||document.getElementById('pmLockCard'))return;
    var d=document.createElement('div');d.id='pmLockCard';d.className='card';
    d.innerHTML='<h3 style="margin:0 0 6px">🔒 Ekran qulfi (xavfsizlik)</h3><div class="hint" style="margin-bottom:8px">Saytda belgilangan vaqt davomida hech narsa bosilmasa, ekran qulflanadi va <b>PIN-kod</b> so\'raydi. PIN <b>5 marta</b> noto\'g\'ri kiritilsa yoki «Chiqish» bosilsa, tizimdan chiqiladi (kirish oynasiga qaytadi). Qulf paytida sayt ochiq turadi, ma\'lumot o\'zi yangilanib turadi. <b>Bu sozlama faqat shu qurilma uchun</b> (kompyuter va telefonda alohida o\'rnatiladi).</div>'
     +'<label style="display:inline-flex;gap:8px;align-items:center;font-weight:700"><input type="checkbox" id="pmLkOn"> Qulf yoqilgan</label> &nbsp; Qulflash vaqti: <select id="pmLkMin"><option value="1">1 daqiqa</option><option value="3">3 daqiqa</option><option value="5">5 daqiqa</option><option value="10">10 daqiqa</option><option value="15">15 daqiqa</option><option value="30">30 daqiqa</option><option value="60">60 daqiqa</option></select>'
     +'<div style="margin-top:10px;display:flex;flex-wrap:wrap;gap:8px;align-items:center">Yangi PIN (4–8 raqam): <input type="password" id="pmLkP1" inputmode="numeric" maxlength="8" style="width:120px" autocomplete="new-password"> Takrorlang: <input type="password" id="pmLkP2" inputmode="numeric" maxlength="8" style="width:120px" autocomplete="new-password"> <button class="btn" type="button" id="pmLkSave">💾 Saqlash</button> <button class="btn ghost" type="button" id="pmLkNow">🔒 Hozir qulflash</button></div><div id="pmLkSt" class="hint" style="margin-top:8px;font-weight:700"></div>';
    sp.insertBefore(d,sp.firstChild);
    var c=cfg();d.querySelector('#pmLkOn').checked=c.on&&!!c.h;d.querySelector('#pmLkMin').value=String(c.min);
    function say(x,bad){var s=d.querySelector('#pmLkSt');s.textContent=x;s.style.color=bad?'#ff6b7a':'';}
    say(c.on&&c.h?'Hozir: qulf YOQILGAN ('+c.min+' daqiqa).':'Hozir: qulf o\'chiq.');
    d.querySelector('#pmLkOn').onchange=function(){var cur=cfg(),on=this.checked;if(!on){LS.setItem('pgLockOn','0');say('✅ Qulf o\'chirildi (darrov kuchga kirdi).');return;}if(cur.h){LS.setItem('pgLockOn','1');LS.setItem('pgLastAct',String(Date.now()));say('✅ Qulf yoqildi: '+cur.min+' daqiqa hech narsa bosilmasa PIN so\'raladi.');}else{say('Qulfni yoqish uchun avval PIN kiriting va «Saqlash» ni bosing.',true);}};
  d.querySelector('#pmLkMin').onchange=function(){var m=this.value;LS.setItem('pgLockMin',m);var cur=cfg();if(cur.on&&cur.h)say('✅ Qulflash vaqti saqlandi: '+m+' daqiqa.');else say('Qulflash vaqti: '+m+' daqiqa (qulf hozir o\'chiq).');};
  d.querySelector('#pmLkSave').onclick=async function(){
      var on=d.querySelector('#pmLkOn').checked,min=d.querySelector('#pmLkMin').value,p1=d.querySelector('#pmLkP1').value.trim(),p2=d.querySelector('#pmLkP2').value.trim(),cur=cfg();
      if(on&&!p1&&!cur.h){say('Qulfni yoqish uchun avval PIN o\'rnating.',true);return;}
      if(p1){if(!/^\d{4,8}$/.test(p1)){say('PIN faqat 4–8 ta raqamdan iborat bo\'lsin.',true);return;}if(p1!==p2){say('Ikkala PIN bir xil emas.',true);return;}
        var salt=String(Math.random()).slice(2)+String(Date.now());LS.setItem('pgLockS',salt);LS.setItem('pgLockH',await hashPin(p1,salt));}
      LS.setItem('pgLockOn',on?'1':'0');LS.setItem('pgLockMin',min);LS.setItem('pgLastAct',String(Date.now()));
      d.querySelector('#pmLkP1').value='';d.querySelector('#pmLkP2').value='';
      say(on?('✅ Saqlandi. Qulf yoqilgan: '+min+' daqiqa hech narsa bosilmasa PIN so\'raladi.'):'✅ Saqlandi. Qulf o\'chirildi.');
    };
    d.querySelector('#pmLkNow').onclick=function(){var c3=cfg();if(!c3.on||!c3.h){say('Avval qulfni yoqib, PIN o\'rnating.',true);return;}lock();};
  }
  function rlCard(){
    if(isStaff())return;var sp=document.getElementById('p-soz');if(!sp||document.getElementById('pmRlCard'))return;
    var d=document.createElement('div');d.id='pmRlCard';d.className='card';
    var log=[];try{log=JSON.parse(LS.getItem('pgRlLog')||'[]');}catch(e){}
    var f=function(ts){var x=new Date(ts);return z2(x.getDate())+'.'+z2(x.getMonth()+1)+' '+z2(x.getHours())+':'+z2(x.getMinutes())+':'+z2(x.getSeconds());};
    d.innerHTML='<h3 style="margin:0 0 6px">🔁 Sahifa qayta yuklanishlari (so\'nggi 30 ta) <span style="font-weight:500;font-size:12px;opacity:.7">· joriy versiya: '+String(window.__PG_BUILD||'')+'</span></h3><div class="hint" style="margin-bottom:8px">Dastur o\'zi yangilanib ketsa, sababi shu yerda yoziladi. Faqat shu qurilma uchun.</div>'
     +'<div style="max-height:260px;overflow:auto"><table style="width:100%;border-collapse:collapse;font-size:13px"><tbody>'+(log.length?log.slice(0,30).map(function(x){return '<tr><td style="padding:4px 8px;white-space:nowrap;opacity:.8;vertical-align:top">'+f(x.t)+'</td><td style="padding:4px 8px">'+String(x.why).replace(/[<>&]/g,'')+(x.b?' <span style="opacity:.5">(v.'+String(x.b).split('.').pop()+')</span>':'')+'</td></tr>';}).join(''):'<tr><td style="padding:8px;opacity:.7">Hali yozuv yo\'q.</td></tr>')+'</tbody></table></div>'
     +'<button class="btn ghost sm" type="button" id="pmRlClr" style="margin-top:8px">🧹 Jurnalni tozalash</button>';
    var lc=document.getElementById('pmLockCard');if(lc&&lc.nextSibling)sp.insertBefore(d,lc.nextSibling);else sp.insertBefore(d,sp.firstChild);
    d.querySelector('#pmRlClr').onclick=function(){LS.removeItem('pgRlLog');d.remove();};
  }
  setInterval(function(){try{card();rlCard();}catch(e){}},2500);
  /* ===== 4) «oxirgi yangilanish» soati soniyama-soniya ===== */
  setInterval(function(){
    try{
      var pan=document.getElementById('p-wialon');if(!pan||!pan.offsetParent)return;
      if(window.__pgFeedPaint)window.__pgFeedPaint();
      var l=DB.meta&&DB.meta.wialonLast,w=window.__pgWialon;
      if(l&&l.at&&w&&w.hms&&w.ago){var tl=pan.querySelector('[data-kt="upd"]');if(tl){var b=tl.querySelector('b'),sp=tl.querySelector('span');if(b)b.textContent=w.hms(l.at);if(sp)sp.textContent='oxirgi yangilanish · '+w.ago(l.at);}}
    }catch(e){}
  },1000);
  window.__pgUx={restoreTab:restoreTab,lock:lock,state:function(){return {locked:locked,fails:fails};},cfg:cfg,hashPin:hashPin};
})();
