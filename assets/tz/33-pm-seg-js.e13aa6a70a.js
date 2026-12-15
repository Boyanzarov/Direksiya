
(function(){
  /* ===== Bo'lim yorliqlari: uzun sahifalar bir necha tushunarli qismga bo'linadi (bir vaqtda bittasi ko'rinadi) ===== */
  var LS=localStorage;
  function kidsOf(el){return [].slice.call((el&&el.children)||[]);}
  function tag(el,keys){if(el)el.setAttribute('data-pmseg',keys);}
  function tagIds(root,map){Object.keys(map).forEach(function(id){tag(root.querySelector('#'+id),map[id]);});}
  function chk(el,re){return el&&re.test((el.innerText||el.textContent||''));}
  var CFG={
    'p-wialon':{def:'bugun',segs:[['bugun','🟢 Bugun'],['tarix','📚 Tarix'],['sozlama','⚙️ Ulanish']],
      tag:function(p){tagIds(p,{wlDRec:'bugun',wlDUnk:'bugun',wlDNf:'bugun',wlDMon:'tarix',wlDArc:'tarix',wlDDays:'tarix',wlDDay:'tarix',wlDBack:'tarix',wlDRep:'tarix',wlDGr:'sozlama',wlDScan:'sozlama'});}},
    'p-gps':{def:'list',segs:[['list','📋 Ro\'yxat'],['dxsh','🏢 DXSH'],['month','📆 Oylik'],['tools','🛠 Asboblar']],
      tag:function(p){var k=kidsOf(p);tag(k[0],'tools');tag(p.querySelector('#geoUnmapCard'),'tools');
        tagIds(p,{gpsMonthBox:'month',gpsDxsh:'dxsh',gpsDistMsg:'tools',gpsKpi:'list',gpsChips:'list',gpsTools:'list',gpsCards:'list'});
        var tb=p.querySelector('#gpsTbl');if(tb&&tb.parentElement)tag(tb.parentElement,'list');
        var bt=p.querySelector('#clearGpsDistrictBtn');if(bt&&bt.parentElement)tag(bt.parentElement,'tools');
        var gt=document.getElementById('pmGpsTools');if(gt)gt.style.display='none';}},
    'p-sol':{def:'xulosa',segs:[['xulosa','📊 Xulosa'],['yozilmagan','🔴 Yozilmagan'],['tasdiq','⚠️ Tasdiqsiz'],['tg','📨 Telegram']],
      tag:function(p){var k=kidsOf(p);tag(k[1],'xulosa');tag(p.querySelector('#solKpi'),'xulosa');tag(k[5],'xulosa');tag(p.querySelector('#globalBadCard'),'yozilmagan');tag(k[7],'yozilmagan');tag(k[6],'tasdiq');tag(p.querySelector('#tgCard'),'tg');}},
    'p-daftar':{def:'daftar',segs:[['daftar','📓 Daftar'],['hisob','📊 Hisob'],['usul','📥 Usullar']],
      tag:function(p){var k=kidsOf(p);tag(p.querySelector('#daftarChips'),'daftar hisob');tag(p.querySelector('#daftarDayNotice'),'daftar');tag(p.querySelector('#jMsg'),'daftar hisob usul');
        tag(p.querySelector('#aiDrop'),'usul');tag(p.querySelector('#aiImg'),'usul');tag(p.querySelector('#quickEntryCard'),'daftar');tag(p.querySelector('#dupCard'),'daftar');tag(p.querySelector('#dfSum'),'hisob');
        k.forEach(function(e){if(e.tagName==='DETAILS'&&/aşqa usul|oşqa usul|Boshqa usul|Bo.qa usul/i.test(e.innerText||''))tag(e,'usul');});
        var jr=k.filter(function(e){return e.classList&&e.classList.contains('card')&&/Kunlik daftar —/.test(e.innerText||'');})[0];tag(jr,'daftar');
        var sv=k.filter(function(e){return e.classList&&e.classList.contains('card')&&/svertka/i.test(e.innerText||'');})[0];tag(sv,'hisob');}},
    'p-tashrif':{def:'hisobot',segs:[['hisobot','📈 Hisobot'],['kirit','📥 Kiritish'],['mashina','🚛 Mashina'],['tozala','🗑 Tozalash']],
      tag:function(p){var c=kidsOf(p)[0];if(!c)return;var k=kidsOf(c);
        if(k.length>=11){tag(k[1],'hisobot');tag(k[2],'hisobot');tag(k[3],'hisobot kirit');tag(k[4],'hisobot');tag(k[5],'hisobot');tag(k[6],'hisobot');tag(k[7],'kirit');tag(k[8],'tozala');tag(k[9],'mashina');tag(k[10],'tozala');}
        tag(p.querySelector('#vrCard'),'hisobot');}}
  };
  /* yashirish qoidalari */
  var rules='#pmSeg{display:none}';
  Object.keys(CFG).forEach(function(pid){CFG[pid].segs.forEach(function(s){rules+='#'+pid+'[data-pmseg-on="'+s[0]+'"] [data-pmseg]:not([data-pmseg~="'+s[0]+'"]){display:none!important}';});});
  rules+='#pmSeg.on{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;margin:0 0 14px;padding:5px;border-radius:18px;background:rgba(0,10,12,.45);border:1px solid rgba(120,232,216,.2);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}'
    +'#pmSeg::-webkit-scrollbar{display:none}'
    +'#pmSeg button{flex:1 1 auto;white-space:nowrap;padding:11px 16px;border-radius:13px;border:1px solid transparent;background:transparent;color:inherit;font:inherit;font-weight:700;font-size:14px;cursor:pointer;min-height:44px;transition:background .18s,border-color .18s}'
    +'#pmSeg button:hover{background:rgba(120,232,216,.08)}'
    +'#pmSeg button.act{background:linear-gradient(135deg,rgba(46,230,214,.30),rgba(150,120,255,.26));border-color:rgba(120,232,216,.5);box-shadow:0 6px 20px rgba(30,200,185,.18)}'
    +'@media (min-width:801px){#pmSeg.on{position:sticky;top:6px;z-index:20}}'
    +'@media (max-width:800px){#pmSeg.on{margin:6px 8px 10px;padding:4px}#pmSeg button{padding:10px 8px;font-size:13px;flex:1 1 auto}}';
  var st=document.createElement('style');st.id='pm-seg-css';st.textContent=rules;document.head.appendChild(st);
  function bar(){
    var m=document.querySelector('body > main')||document.querySelector('main');if(!m)return null;
    var b=document.getElementById('pmSeg');
    if(!b){b=document.createElement('div');b.id='pmSeg';var cr=document.getElementById('pmCrumb');m.insertBefore(b,cr?cr.nextSibling:m.firstChild);}
    return b;
  }
  function tick(){
    try{
      var b=bar();if(!b)return;
      var act=[].filter.call(document.querySelectorAll('.panel'),function(x){return getComputedStyle(x).display!=='none'&&x.getBoundingClientRect().height>20;})[0];
      var cfg=act&&CFG[act.id];
      if(!cfg){b.classList.remove('on');b.removeAttribute('data-for');return;}
      var cur=LS.getItem('pgSeg_'+act.id)||cfg.def;if(!cfg.segs.some(function(s){return s[0]===cur;}))cur=cfg.def;
      cfg.tag(act);
      if(b.getAttribute('data-for')!==act.id){
        b.innerHTML='';cfg.segs.forEach(function(s){var x=document.createElement('button');x.type='button';x.setAttribute('data-k',s[0]);x.textContent=s[1];
          x.onclick=function(){LS.setItem('pgSeg_'+act.id,s[0]);act.setAttribute('data-pmseg-on',s[0]);mark(b,s[0]);var d=act.querySelector('[data-pmseg~="'+s[0]+'"] details, details[data-pmseg~="'+s[0]+'"]');if(s[0]==='usul'||s[0]==='dxsh'){act.querySelectorAll('details[data-pmseg~="'+s[0]+'"], [data-pmseg~="'+s[0]+'"] details').forEach(function(e){e.open=true;});}try{window.scrollTo({top:0,behavior:'smooth'});}catch(e){}};
          b.appendChild(x);});
        b.setAttribute('data-for',act.id);
      }
      b.classList.add('on');
      if(act.getAttribute('data-pmseg-on')!==cur)act.setAttribute('data-pmseg-on',cur);
      mark(b,cur);
    }catch(e){}
  }
  function mark(b,k){[].forEach.call(b.querySelectorAll('button'),function(x){x.classList.toggle('act',x.getAttribute('data-k')===k);});}
  setInterval(tick,500);
  window.__pgSeg={tick:tick,CFG:CFG};
})();
