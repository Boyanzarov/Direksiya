
(function(){
  var LS=localStorage;
  function isStaff(){return window.__pgRole==='staff';}
  var MAIN_DEF=['dash','yangilik','wialon','gps','daftar','solishtirish','hisobot','tashrif','texnika'];
  function mainKeys(){try{var a=JSON.parse(LS.getItem('pgMenuMain')||'null');if(Array.isArray(a)&&a.length){if(a.indexOf('yangilik')<0)a.push('yangilik');return a;}}catch(e){}return MAIN_DEF.slice();}
  /* ---------- kompyuter: chap menyu ---------- */
  function arrange(){
    try{
      var nav=document.querySelector('nav.tabs');if(!nav)return;
      var main=mainKeys(),foot=nav.querySelector('.sb-foot');
      var box=nav.querySelector('.pm-main');
      if(!box){box=document.createElement('div');box.className='pm-main';var lb=document.createElement('div');lb.className='pm-lbl';lb.textContent='ASOSIY';box.appendChild(lb);nav.insertBefore(box,foot||null);}
      var more=nav.querySelector('details.pm-more');
      if(!more){more=document.createElement('details');more.className='pm-more';more.innerHTML='<summary><span>⋯ Boshqa bo\'limlar</span><em></em></summary><div class="pm-moreb"></div>';nav.insertBefore(more,foot||null);more.addEventListener('toggle',function(){try{LS.setItem('pgMoreOpen',more.open?'1':'0');}catch(e){}});}
      var mb=more.querySelector('.pm-moreb');
      main.forEach(function(k){var t=nav.querySelector('.tab[data-t="'+k+'"]');if(t)box.appendChild(t);});
      [].slice.call(nav.querySelectorAll('.tab[data-t]')).forEach(function(t){var k=t.getAttribute('data-t');if(main.indexOf(k)<0&&t.parentNode!==mb)mb.appendChild(t);});
      var cnt=[].filter.call(mb.querySelectorAll('.tab'),function(t){return getComputedStyle(t).display!=='none';}).length;
      more.style.display=(cnt&&!isStaff())?'':'none';more.querySelector('em').textContent=cnt;
      if(mb.querySelector('.tab.active'))more.open=true;else if(LS.getItem('pgMoreOpen')==='1'&&!more.hasAttribute('data-init')){more.open=true;}
      more.setAttribute('data-init','1');
    }catch(e){}
  }
  /* ---------- kompyuter: yo'l (← Bosh sahifa / bo'lim) ---------- */
  function crumb(){
    try{
      var m=document.querySelector('body > main')||document.querySelector('main');if(!m)return;
      var c=document.getElementById('pmCrumb');
      if(!c){c=document.createElement('div');c.id='pmCrumb';c.innerHTML='<button type="button">← Bosh sahifa</button><span class="sep">/</span><b></b>';m.insertBefore(c,m.firstChild);c.querySelector('button').onclick=function(){var d=document.querySelector('nav.tabs .tab[data-t="dash"]');if(d)d.click();};}
      var a=document.querySelector('nav.tabs .tab.active');
      if(!a||a.getAttribute('data-t')==='dash'){c.classList.remove('on');return;}
      var tx=(a.textContent||'').replace(/\s+/g,' ').trim();if(c.querySelector('b').textContent!==tx)c.querySelector('b').textContent=tx;c.classList.add('on');
    }catch(e){}
  }
  /* ---------- telefon: bosh sahifa plitkalari ---------- */
  function sheetClose(){var o=document.getElementById('pmSheet');if(o)o.remove();}
  function tilesArrange(){
    try{
      var g=document.querySelector('#mHome .mh-grid');if(!g)return;var main=mainKeys();
      var tiles=[].slice.call(g.querySelectorAll('.mh-tile'));var rare=[];
      tiles.forEach(function(t){var k=t.getAttribute('data-go');if(!k||k.indexOf('__')===0||t.id==='mOut'||t.classList.contains('pm-moretile'))return;if(main.indexOf(k)<0){t.classList.add('pm-rare');rare.push(t);}else t.classList.remove('pm-rare');});
      var mt=g.querySelector('.pm-moretile');
      if(!rare.length||isStaff()){if(mt)mt.style.display='none';return;}
      if(!mt){mt=document.createElement('button');mt.type='button';mt.className='mh-tile pm-moretile';mt.innerHTML='<i>⋯</i><div class="mh-tx"><span>Boshqa bo\'limlar</span><em></em></div>';
        var first=tiles.filter(function(t){var k=t.getAttribute('data-go');return k&&k.indexOf('__')===0;})[0]||g.querySelector('#mOut');g.insertBefore(mt,first||null);
        mt.onclick=function(){openMore();};}
      mt.style.display='';mt.querySelector('em').textContent=rare.length+' ta kamroq ishlatiladigan bo\'lim';
    }catch(e){}
  }
  function openMore(){
    sheetClose();var g=document.querySelector('#mHome .mh-grid');if(!g)return;
    var rare=[].slice.call(g.querySelectorAll('.mh-tile.pm-rare'));if(!rare.length)return;
    var o=document.createElement('div');o.id='pmSheet';
    o.innerHTML='<div class="pm-sh-bg"></div><div class="pm-sh"><div class="pm-sh-h"><b>⋯ Boshqa bo\'limlar</b><button type="button" class="pm-sh-x">✕</button></div><div class="pm-sh-l"></div></div>';
    var cs=getComputedStyle(document.querySelector('#mHome .ts-strip')||document.body),sh=o.querySelector('.pm-sh');sh.style.backgroundColor='#0e1a38';sh.style.color=getComputedStyle(document.body).color;
    var l=o.querySelector('.pm-sh-l');
    rare.forEach(function(t){
      var ie=t.querySelector('i'),ic=(ie&&(ie.getAttribute('data-emoji')||ie.textContent))||'▫️',tt=(t.querySelector('.mh-tx span')||{}).textContent||'',sub=(t.querySelector('.mh-tx em')||{}).textContent||'';
      if(!tt){var raw=(t.textContent||'').replace(/\s+/g,' ').trim(),mm=raw.match(/^((?:\p{Extended_Pictographic}|\uFE0F|\u200D)+)\s*(.*)$/u);if(mm){ic=mm[1];tt=mm[2]||mm[1];}else tt=raw;}
      var b=document.createElement('button');b.type='button';b.className='pm-sh-r';
      var i=document.createElement('span');i.className='ic';i.textContent=ic;var w=document.createElement('span');var bb=document.createElement('b');bb.textContent=tt;w.appendChild(bb);if(sub){var sm=document.createElement('small');sm.textContent=sub;w.appendChild(sm);}
      b.appendChild(i);b.appendChild(w);b.onclick=function(){sheetClose();setTimeout(function(){t.click();},40);};l.appendChild(b);
    });
    o.querySelector('.pm-sh-bg').onclick=sheetClose;o.querySelector('.pm-sh-x').onclick=sheetClose;document.body.appendChild(o);
  }
  /* ---------- Sozlamalar → Menyu kartasi ---------- */
  function card(){
    try{
      if(isStaff())return;var sp=document.getElementById('p-soz');if(!sp||document.getElementById('pmMenuCard'))return;
      var nav=document.querySelector('nav.tabs');if(!nav)return;
      var items=[].slice.call(nav.querySelectorAll('.tab[data-t]')).filter(function(t){return getComputedStyle(t).display!=='none';}).map(function(t){return {k:t.getAttribute('data-t'),n:(t.innerText||'').replace(/\s+/g,' ').trim()};});
      var d=document.createElement('div');d.id='pmMenuCard';d.className='card';
      var main=mainKeys();
      d.innerHTML='<h3 style="margin:0 0 6px">🧭 Menyu: asosiy va boshqa bo\'limlar</h3><div class="hint" style="margin-bottom:8px">Belgilanganlar <b>«Asosiy»</b> da (har doim ko\'rinadi), belgilanmaganlar <b>«Boshqa bo\'limlar»</b> ichida (kamdan kam kerak bo\'lganlar). Kompyuterdagi chap menyuga va telefon bosh sahifasiga ta\'sir qiladi. Faqat shu qurilma uchun.</div>'
       +'<div id="pmMenuL" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:6px">'+items.map(function(x){return '<label style="display:flex;gap:8px;align-items:center;padding:6px 8px;border-radius:10px;border:1px solid rgba(120,232,216,.18)"><input type="checkbox" data-k="'+x.k+'"'+(main.indexOf(x.k)>=0?' checked':'')+'> '+x.n.replace(/[<>&]/g,'')+'</label>';}).join('')+'</div>'
       +'<div style="margin-top:10px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn" type="button" id="pmMenuSave">💾 Saqlash</button><button class="btn ghost" type="button" id="pmMenuReset">↩️ Standart</button></div><div id="pmMenuSt" class="hint" style="margin-top:8px;font-weight:700"></div>';
      sp.insertBefore(d,sp.firstChild);
      d.querySelector('#pmMenuSave').onclick=function(){var ks=[].map.call(d.querySelectorAll('input[data-k]:checked'),function(i){return i.getAttribute('data-k');});if(!ks.length){d.querySelector('#pmMenuSt').textContent='Kamida bitta bo\'lim «Asosiy» bo\'lsin.';return;}LS.setItem('pgMenuMain',JSON.stringify(ks));arrange();tilesArrange();d.querySelector('#pmMenuSt').textContent='✅ Saqlandi ('+ks.length+' ta asosiy bo\'lim).';};
      d.querySelector('#pmMenuReset').onclick=function(){LS.removeItem('pgMenuMain');arrange();tilesArrange();d.remove();};
    }catch(e){}
  }
  setInterval(function(){arrange();crumb();tilesArrange();card();},1200);
  window.__pgMenu={arrange:arrange,tilesArrange:tilesArrange,mainKeys:mainKeys,openMore:openMore};
})();
