
(function(){
  /* ===== Dizayn tanlash: Yorug' (Davlat klassik) · Qorong'i (Rasmiy premium) · Nazorat markazi · Aurora ===== */
  var LS=localStorage;
  var SK={
    v4:{n:'☀️ Yorug\' · Eko yashil',d:'Yengil, do\'stona, yumaloq shakllar, yashil gamma',theme:'light',meta:'#e9f7ef',sw:['#e9f7ef','#ffffff','#1fae7a','#f2b24a']},
    v3:{n:'🌙 Qorong\'i · Nazorat markazi',d:'Qorong\'i grafit, zich ma\'lumot, jonli holat',theme:'dark',meta:'#0b0f17',sw:['#0b0f17','#121a28','#22d3ee','#fbbf24']},
    v1:{n:'☀️ Yorug\' · Davlat klassik',d:'Oq-ko\'k, MyGov uslubida: eng sodda va rasmiy',theme:'light',meta:'#f2f5fa',sw:['#f2f5fa','#ffffff','#1f5fbf','#19a974']},
    v5:{n:'🌙 Qorong\'i · Rasmiy premium',d:'To\'q ko\'k va oltin, hokimiyat uslubida',theme:'light',meta:'#0a1f44',sw:['#f6f3ea','#0a1f44','#c8a24a','#ffffff']},
    aurora:{n:'✨ Aurora',d:'Qorong\'i-yashil shisha, jonli sfera',theme:'dark',meta:'#02090b',sw:['#02090b','#0e3a37','#2ee6d6','#9b7bff']}
  };
  function cur(){var s=LS.getItem('pgSkin');return SK[s]?s:'v4';}
  var IC={
   home:'<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
   book:'<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3z"/><path d="M5 17a3 3 0 013-3h11"/>',
   sat:'<circle cx="12" cy="12" r="2.6"/><path d="M6 12a6 6 0 016-6M18 12a6 6 0 01-6 6M2.5 12A9.5 9.5 0 0112 2.5M21.5 12a9.5 9.5 0 01-9.5 9.5"/>',
   scale:'<path d="M12 3v18M6 21h12M5 7h14"/><path d="M7 7l-3 7a3 3 0 006 0zM17 7l-3 7a3 3 0 006 0z"/>',
   truck:'<path d="M2 6h11v10H2zM13 9h4l3 3v4h-7"/><circle cx="6" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
   chart:'<path d="M4 20V4M4 20h16"/><path d="M8 16v-5M12 16V8M16 16v-8"/>',
   menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',
   doc:'<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
   gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
   out:'<path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9"/>',
   pin:'<path d="M12 21s7-6 7-12a7 7 0 10-14 0c0 6 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
   map:'<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
   users:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-5.5 7-5.5s7 2 7 5.5M16 5a3.5 3.5 0 010 7M18 15c2.5.5 4 2 4 5"/>',
   cal:'<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
   cloud:'<path d="M7 18a4 4 0 010-8 5 5 0 019.6-1A4.5 4.5 0 0117 18z"/>',
   globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
   more:'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>'
  };
  var TILE={dash:'home',daftar:'book',wialon:'sat',gps:'sat',solishtirish:'scale',texnika:'truck',hisobot:'chart',tashrif:'doc',mashinalar:'truck',maydon:'map',oyliksvod:'cal',oylik:'chart',lokatsiya:'pin',xodim:'users',jamlanma:'doc',sozlamalar:'gear',__save:'cloud',__lang:'globe',mOut:'out',more:'more'};
  var BOT={home:'home',daftar:'book',wialon:'sat',solishtirish:'scale',texnika:'truck',more:'menu'};
  function svg(n,s){return '<svg class="pm-svg" width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+IC[n]+'</svg>';}
  function icons(){
    try{
      if(cur()==='aurora')return;
      [].forEach.call(document.querySelectorAll('#mHome .mh-tile'),function(tl){
        var key=tl.getAttribute('data-go')||tl.id||(tl.classList.contains('pm-moretile')?'more':'');if(!TILE[key])return;
        var i=tl.querySelector('i');if(!i||i.getAttribute('data-svg')===key)return;
        if(!i.getAttribute('data-emoji'))i.setAttribute('data-emoji',i.textContent.trim());
        i.innerHTML=svg(TILE[key],22);i.setAttribute('data-svg',key);
      });
      [].forEach.call(document.querySelectorAll('#mBot button[data-b]'),function(b){
        var key=b.getAttribute('data-b');if(!BOT[key])return;var i=b.querySelector('i');if(!i||i.getAttribute('data-svg')===key)return;
        if(!i.getAttribute('data-emoji'))i.setAttribute('data-emoji',i.textContent.trim());
        i.innerHTML=svg(BOT[key],24);i.setAttribute('data-svg',key);
      });
    }catch(e){}
  }
  function headBtn(){
    try{
      var mh=document.getElementById('mHead');if(!mh||document.getElementById('pmThemeHead'))return;
      var b=document.createElement('button');b.type='button';b.id='pmThemeHead';b.className='pmThemeBtn';b.innerHTML='<span class="pm-ic">🌙</span><span class="pm-tx"></span>';
      var cloud=document.getElementById('mCloud');mh.insertBefore(b,cloud||null);
    }catch(e){}
  }
  function paint(){
    try{
      headBtn();
      var v1=!(cur()==='v3'||cur()==='aurora');
      [].forEach.call(document.querySelectorAll('.pmThemeBtn'),function(b){
        var ic=b.querySelector('.pm-ic'),tx=b.querySelector('.pm-tx'),want=v1?'🌙':'☀️';
        if(ic&&ic.textContent!==want)ic.textContent=want;
        if(tx){var ct=(tx.textContent||'').trim(),isQ=/^[QҚ]/i.test(ct);if(!ct||isQ!==v1)tx.textContent=v1?'Qorong\'i rejim':'Yorug\' rejim';}
        var ti=v1?'Qorong\'i dizaynga o\'tish':'Yorug\' dizaynga o\'tish';if(b.title!==ti&&b.getAttribute('data-ti')!==ti){b.title=ti;b.setAttribute('data-ti',ti);}
      });
    }catch(e){}
  }
  function apply(s){
    if(!SK[s])s='v4';
    try{LS.setItem('pgSkin',s);LS.setItem('pgTheme',SK[s].theme);}catch(e){}
    var h=document.documentElement;h.setAttribute('data-skin',s);h.setAttribute('data-theme',SK[s].theme);
    try{var m=document.querySelector('meta[name=theme-color]');if(m)m.content=SK[s].meta;}catch(e){}
    try{if(window.__pgAurora){window.__pgAurora.apply();window.__pgAurora.reset();window.__pgAurora.mount();}}catch(e){}
    paint();icons();cardPaint();
    try{window.dispatchEvent(new Event('resize'));}catch(e){}
  }
  function toggle(){apply((cur()==='v3'||cur()==='aurora')?'v4':'v3');}
  document.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('.pmThemeBtn');if(!b)return;e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();toggle();},true);
  var API={toggle:toggle,cur:function(){return SK[cur()].theme;},apply:function(t){apply(t==='light'?'v4':(t==='dark'?'v3':t));},skin:cur,setSkin:apply};
  function claim(){if(!window.__pgTheme||window.__pgTheme.setSkin!==apply)window.__pgTheme=API;}
  claim();window.addEventListener('load',function(){claim();setTimeout(claim,300);setTimeout(claim,1500);});
  /* ---- Sozlamalar → Dizayn kartasi ---- */
  function cardPaint(){var c=document.getElementById('pmSkinCard');if(!c)return;[].forEach.call(c.querySelectorAll('.sk-opt'),function(o){o.classList.toggle('on',o.getAttribute('data-k')===cur());});var lt=c.querySelector('#pmSkLiteRow');if(lt)lt.style.display=cur()==='aurora'?'':'none';}
  function card(){
    try{
      var sp=document.getElementById('p-soz');if(!sp||document.getElementById('pmSkinCard'))return;
      var d=document.createElement('div');d.id='pmSkinCard';d.className='card';
      function opt(k){var s=SK[k];return '<div class="sk-opt" data-k="'+k+'"><div class="sk-sw">'+s.sw.map(function(c){return '<i style="background:'+c+'"></i>';}).join('')+'</div><b>'+s.n+'</b><small>'+s.d+'</small></div>';}
      d.innerHTML='<h3 style="margin:0 0 6px">🎨 Dizayn (ko\'rinish)</h3><div class="hint" style="margin-bottom:10px">Tepadagi ☀️/🌙 tugmasi <b>Yorug\' (Eko yashil)</b> va <b>Qorong\'i (Nazorat markazi)</b> o\'rtasida almashtiradi. Tanlov faqat shu qurilma uchun saqlanadi.</div><div class="sk-grid">'+opt('v4')+opt('v3')+'</div>'
        +'<details style="margin-top:12px"><summary style="cursor:pointer;font-weight:700">Boshqa dizaynlar (3 ta)</summary><div class="sk-grid" style="margin-top:10px">'+opt('v1')+opt('v5')+opt('aurora')+'</div></details>'
        +'<label id="pmSkLiteRow" style="display:none;gap:8px;align-items:center;font-weight:700;margin-top:10px"><input type="checkbox" id="pmSkLite"> Yengil rejim (sekin telefon uchun: animatsiya va xiralashtirish o\'chadi)</label>';
      sp.insertBefore(d,sp.firstChild);
      [].forEach.call(d.querySelectorAll('.sk-opt'),function(o){o.onclick=function(){apply(o.getAttribute('data-k'));};});
      var lt=d.querySelector('#pmSkLite');if(lt){var l=LS.getItem('pgLite');lt.checked=l==='1'||(l===null&&!!window.__pgAuroraLite);lt.onchange=function(){LS.setItem('pgLite',lt.checked?'1':'0');try{window.__pgAurora.apply();}catch(e){}};}
      cardPaint();
    }catch(e){}
  }
  setInterval(function(){claim();paint();icons();card();},1000);
  try{new MutationObserver(function(ms){var hit=ms.some(function(m){var n=m.target&&(m.target.nodeType===1?m.target:m.target.parentElement);return n&&n.closest&&n.closest('.pmThemeBtn');});if(hit)paint();}).observe(document.body,{subtree:true,childList:true,characterData:true});}catch(e){}
  apply(cur());
})();
