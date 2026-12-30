
(function(){
  /* Server arxivi → dastur: Worker har 15 daqiqada Wialon'dan kunlik hisobotni olib saqlaydi; dastur ochiq bo'lsa (egasi ham, xodim ham) shuni o'zi o'qib GPS va Tashriflarga qo'shadi. */
  var FK='pgFeedAt',busy=false,last=0,cfgSig='',cfgAt=0;
  function every(){var m=+localStorage.getItem('pgFeedMin');return (m>=2&&m<=60?m:5)*60000;}
  function gate(){try{if(window.__pgBusy&&window.__pgBusy(45000)){window.__pgFeedGate='busy';return false;}if(window.__pgDev&&window.__pgDev.known&&window.__pgDev.known()&&!window.__pgDev.isLeader()){window.__pgFeedGate='other';return false;}}catch(e){}window.__pgFeedGate='';return true;}
  function isStaff(){return window.__pgRole==='staff';}
  function WK(){try{return (((DB.meta&&DB.meta.tgUrl)||localStorage.getItem('pgWorker')||'https://direksiyapoligonbot.rumaysoyim.workers.dev')+'').trim().replace(/\/$/,'');}catch(e){return 'https://direksiyapoligonbot.rumaysoyim.workers.dev';}}
  function W(){return window.__pgWialon;}
  function ready(){var w=W(),up=document.getElementById('fbNow');return !!(w&&w.ingest&&typeof DB!=='undefined'&&DB.meta&&typeof window.__fbToken==='function'&&up&&up.style.display&&up.style.display!=='none');}
  function lmap(){try{return JSON.parse(localStorage.getItem(FK)||'{}');}catch(e){return {};}}
  function getAt(d){var a=0;try{if(!isStaff()&&DB.meta.feedAt&&DB.meta.feedAt[d])a=DB.meta.feedAt[d];}catch(e){}return Math.max(a,lmap()[d]||0);}
  function setAt(d,at){if(!isStaff()){DB.meta.feedAt=DB.meta.feedAt||{};DB.meta.feedAt[d]=at;}var m=lmap();m[d]=at;try{localStorage.setItem(FK,JSON.stringify(m));}catch(e){}}
  async function api(path,raw){
    var t=await window.__fbToken(),r=await fetch(WK()+path,{headers:{Authorization:'Bearer '+t}});
    if(!r.ok){var j={};try{j=await r.json();}catch(e){}throw new Error(j.error||('Server javobi: '+r.status));}
    return raw?r:await r.json();
  }
  function dxMap(){
    var o={};
    try{
      var all=Object.keys(DB.vehicles||{}),seen={};
      (DB.mchj||[]).concat(typeof DEF_MCHJ!=='undefined'?DEF_MCHJ:[]).forEach(function(m){(m.plates||[]).forEach(function(p){all.push(p);});});
      all.forEach(function(p){if(seen[p])return;seen[p]=1;try{var m=mchjForPlate(p);if(!m)return;var d=(String(normPlate(p)).match(/\d+/g)||[]).join(''),l=plateLetters(p);if(d.length<3||l.length!==3)return;var k=d.slice(-3)+'|'+l;if(!o[k]){var tn='';try{var LG={asaka:'Asaka tumani',andijontn:'Andijon tumani',oltinkol:"Oltinko'l tumani",andijonsh:'Andijon shahar'},dd=(DB.districts||[]).find(function(x){return x.id===m.tumanId;});tn=dd?dd.name:(LG[m.tumanId]||'');}catch(e){}o[k]=translitUz(m.name||'')+(tn?' ('+tn+')':'');}}catch(e){}});
    }catch(e){}
    return o;
  }
  function distCfg(){var o={d:[],gm:{}};try{(DB.districts||[]).forEach(function(x){var lc=((DB.meta&&DB.meta.locs)||{})[x.id],lo=(lc&&isFinite(+lc.lat)&&isFinite(+lc.lon)&&+lc.lat)?{lat:+lc.lat,lon:+lc.lon}:null;o.d.push({id:x.id,name:x.name,geo:x.geo||[],loc:lo});/* v8.36: Lokatsiyalar — bot poligon hududi uchun */});var m=(DB.meta&&DB.meta.geoMap)||{};Object.keys(m).slice(0,4000).forEach(function(k){o.gm[k]=m[k];});}catch(e){}return o;}
  window.__ntDistCfg=distCfg;
  function mergeCfg(){
    var gap=(DB.meta&&DB.meta.gpsMergeGap!=null&&DB.meta.gpsMergeGap>=0)?DB.meta.gpsMergeGap:15,kw=[];
    try{var nm=(DB.meta&&DB.meta.noMergeDists!==undefined)?DB.meta.noMergeDists:['jalaquduq'];(Array.isArray(nm)?nm:[]).forEach(function(id){var d=(DB.districts||[]).find(function(x){return x.id===id;});if(d)(d.geo||[]).forEach(function(g){g=String(g||'').toLowerCase().trim();if(g&&kw.indexOf(g)<0)kw.push(g);});});}catch(e){}
    return {gap:gap,kw:kw};
  }
  window.__ntMergeCfg=mergeCfg;
  window.__ntRows=function(){ // Telegram yakuni uchun: sayt o'zi hisoblagan «hisobga olingan» qatnovlar (mergedGpsForDay) — raqamlar aynan bir xil bo'lishi uchun
    try{
      var tt=new Date(Date.now()+5*3600e3).toISOString().slice(0,10),de=document.getElementById('wlDay'),d=(de&&/^\d{4}-\d{2}-\d{2}$/.test(de.value)&&de.value<=tt)?de.value:tt,cid=null,mg=mergedGpsForDay(d)||[];
      (DB.districts||[]).some(function(x){if(/^andijon\s*(shahar|sh\b)/i.test(String(x.name||''))){cid=x.id;return true;}return false;});
      return {date:d,rows:mg.map(function(r){return [String(r.plate||''),String(r.geozone||''),String(r.tin||''),String(r.tout||''),(cid&&distForGeo(r.geozone)===cid)?1:0,(function(){var di=distForGeo(r.geozone);return di?String(distName(di)||''):'';})(),(function(){var di=distForGeo(r.geozone);return di?String(di):'';})()];})};
    }catch(e){return null;}
  };
  async function sendCfg(){
    if(isStaff())return;var ids=(W().savedGroups&&W().savedGroups())||[];if(!ids.length)return;
    var dx=dxMap(),dxs=JSON.stringify(dx),hh=0;for(var q=0;q<dxs.length;q++){hh=(hh*31+dxs.charCodeAt(q))|0;}
    var mg=mergeCfg(),ds=distCfg(),dss=JSON.stringify(ds),h2=0;for(var q2=0;q2<dss.length;q2++){h2=(h2*31+dss.charCodeAt(q2))|0;}
    var sig=ids.join(',')+'|'+dxs.length+':'+hh+'|'+mg.gap+':'+mg.kw.join(';')+'|'+dss.length+':'+h2;if(sig===cfgSig&&Date.now()-cfgAt<6*3600e3)return;
    var t=await window.__fbToken(),r=await fetch(WK()+'/srv/cfg',{method:'POST',headers:{Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify({groups:ids,dx:dx,merge:mg,dist:ds})}),j={};try{j=await r.json();}catch(e){}
    if(j.ok){cfgSig=sig;cfgAt=Date.now();}
  }
  function paintSt(){
    try{
      var f=window.__pgFeedLast,pan=document.getElementById('p-wialon');if(!pan||!f)return;var el=document.getElementById('wlFeedSt');
      if(!el){var row=pan.querySelector('.wl-row');if(!row)return;el=document.createElement('div');el.id='wlFeedSt';el.className='hint';el.style.cssText='margin:6px 0;font-size:12.5px';row.parentNode.insertBefore(el,row.nextSibling);}
      if(!document.getElementById('wlFeedTog')){var lb=document.createElement('label');lb.id='wlFeedTog';lb.style.cssText='display:inline-flex;gap:6px;align-items:center;font-size:12.5px;margin:0 0 6px;cursor:pointer';lb.innerHTML='<input type="checkbox" id="wlFeedOn"> Serverdan yangi ma\'lumotni avtomatik o\'qish — har <select id="wlFeedEvery" style="padding:2px 6px"><option value="2">2</option><option value="5">5</option><option value="10">10</option><option value="15">15</option><option value="30">30</option></select> daqiqada (siz yozayotganda va boshqa qurilma faol bo\'lsa to\'xtaydi)';el.insertAdjacentElement('afterend',lb);var cb=lb.querySelector('input');cb.checked=localStorage.getItem('pgFeedOff')!=='1';var se=lb.querySelector('#wlFeedEvery');if(se){se.value=String(every()/60000);se.onclick=function(e){e.stopPropagation();};se.onchange=function(){localStorage.setItem('pgFeedMin',se.value);};}cb.onchange=function(){if(cb.checked){localStorage.removeItem('pgFeedOff');window.__pgFeedLast=null;try{window.__pgFeedSync(true);}catch(e){}}else{localStorage.setItem('pgFeedOff','1');window.__pgFeedLast={at:Date.now(),off:true};}paintSt();};}
      var hh=function(ts){var d=new Date(ts),z=function(n){return ('0'+n).slice(-2);};return z(d.getHours())+':'+z(d.getMinutes())+':'+z(d.getSeconds());};
      var ago=function(ts){var s=Math.max(0,Math.round((Date.now()-ts)/1000));return s<60?s+' sek. oldin':Math.floor(s/60)+' daq. '+(s%60)+' sek. oldin';};
      if(f.off){el.innerHTML='🛰 Server arxivini avtomatik o\'qish <b>O\'CHIRILGAN</b> (katakchani belgilasangiz, yana yoqiladi).';return;}
      el.innerHTML=f.err?('🛰 Server arxivi: ❌ '+String(f.err).replace(/[<>&]/g,'')):('🛰 Server arxivi: Wialon\'dan oxirgi olingan '+(f.status&&f.status.at?hh(f.status.at)+' ('+ago(f.status.at)+')':'—')+(f.status&&f.status.ok===false?' (⚠️ oxirgi urinish xato: '+f.status.fails+' marta)':'')+' · dastur tekshirdi '+hh(f.at)+(f.groups?'':' · ⚠️ guruhlar serverga yuborilmagan')+(window.__pgFeedGate==='busy'?' · ⏸ siz ishlayotganingiz uchun avtomatik o\'qish to\'xtab turibdi':'')+(window.__pgFeedGate==='other'?' · ⏸ hozir boshqa qurilma (yoki oyna) yangilab turibdi':''));
    }catch(e){}
  }
  async function pass(){
    var j=await api('/feed/index'),ds=Object.keys(j.dates||{}).sort(),tot={g:0,v:0,days:0};
    for(var i=0;i<ds.length;i++){
      var d=ds[i],at=(j.dates[d]||{}).at||0;if(getAt(d)>=at)continue;
      var r=await api('/feed/day?date='+encodeURIComponent(d),true),buf=await r.arrayBuffer(),res=W().ingest(buf,d,at);
      setAt(d,at);tot.days++;tot.g+=res.gAdded;tot.v+=res.vAdded;
    }
    return {j:j,tot:tot};
  }
  var refreshedAt=0;
  async function refreshNow(j){
    /* Server ma'lumoti 10 daqiqadan eski bo'lsa — serverdan Wialon'dan yangisini olishni so'raymiz (KV tejash: avval 3 daqiqa edi) */
    var age=Date.now()-(((j||{}).status||{}).at||0);
    if(age<10*60000||Date.now()-refreshedAt<10*60000)return false;
    refreshedAt=Date.now();
    try{W().pill('⏳ Wialon\'dan eng yangi ma\'lumot olinmoqda…','ok',60000);}catch(e){}
    var t=await window.__fbToken(),r=await fetch(WK()+'/feed/refresh',{method:'POST',headers:{Authorization:'Bearer '+t}}),x={};try{x=await r.json();}catch(e){}
    if(!r.ok||x.ok===false)throw new Error(x.error||('Server javobi: '+r.status));
    return true;
  }
  async function sync(manual,open){
    if(busy)return;if(!ready())return;
    if(localStorage.getItem('pgFeedOff')==='1'){window.__pgFeedLast={at:Date.now(),off:true};paintSt();return;}
    busy=true;var tot={g:0,v:0,days:0},j=null;
    try{
      await sendCfg().catch(function(){});
      var p1=await pass();j=p1.j;tot=p1.tot;
      try{var l0=DB.meta.wialonLast;if(j.status&&j.status.ok&&j.status.at&&(!l0||!l0.at||j.status.at>l0.at)){DB.meta.wialonLast={at:j.status.at,date:(l0&&l0.date)||'',txt:(l0&&l0.txt)||'Server arxividan'};}}catch(e){}   /* «oxirgi yangilanish» = serverning Wialon'dan olgan haqiqiy vaqti (xotirada, bazaga yozilmaydi) */
      paintSt();
      if(open||manual){                                /* dastur ochilganda / F5 da: avval borini ko'rsatdik, endi eng yangisini so'raymiz */
        var did=await refreshNow(j).catch(function(e){window.__pgFeedLast={at:Date.now(),status:j.status,groups:j.groups,tot:tot,err:'Yangilash so\'rovi: '+(e.message||e)};return false;});
        if(did){var p2=await pass();j=p2.j;tot.g+=p2.tot.g;tot.v+=p2.tot.v;tot.days+=p2.tot.days;}
      }
      if(!window.__pgFeedLast||!window.__pgFeedLast.err||did)window.__pgFeedLast={at:Date.now(),status:j.status,groups:j.groups,tot:tot};
      if(tot.g||tot.v){try{W().pill('🛰 Wialon\'dan eng yangi: GPS +'+tot.g+', Tashrif +'+tot.v+' ('+tot.days+' kun)','ok',6000);}catch(e){}}
      else if(manual||open){try{W().pill('✅ Eng yangi ma\'lumot — yangilik yo\'q','ok',3500);}catch(e){}}
    }catch(e){window.__pgFeedLast={at:Date.now(),err:String(e.message||e)};if(manual||open){try{W().pill('❌ '+(e.message||e),'err',7000);}catch(x){}}}
    busy=false;last=Date.now();paintSt();
  }
  window.__pgFeedSync=function(manual){return sync(manual,false);};
  window.__pgFeedPaint=paintSt;
  window.__pgFeedGateCheck=gate;
  /* ochilganda/F5: tayyor bo'lishi bilan eng yangi ma'lumotni olamiz */
  var tries=0,openT=setInterval(function(){tries++;if(ready()){clearInterval(openT);sync(false,true);}else if(tries>180)clearInterval(openT);},1000);
  /* ochiq turganda har 2 daqiqada tekshiramiz */
  setInterval(function(){try{if(last&&Date.now()-last>every()){if(gate())sync(false,false);else paintSt();}}catch(e){}},15000);      /* oyna fonda bo'lsa ham tekshiriladi (kompyuter ochiq qolsa ma'lumot o'zi yangilanib turadi) */
  /* boshqa oynadan qaytganda: uzoq turgan bo'lsa — eng yangisini so'raymiz */
  var hiddenAt=0;document.addEventListener('visibilitychange',function(){if(document.hidden){hiddenAt=Date.now();return;}if(last&&Date.now()-hiddenAt>5*60000)setTimeout(function(){if(gate())sync(false,true);},900);else if(last&&Date.now()-last>every())setTimeout(function(){if(gate())sync(false,false);},900);});
  document.addEventListener('click',function(e){var t=e.target&&e.target.closest&&e.target.closest('.tab[data-t="wialon"]');if(t)setTimeout(paintSt,200);});
})();
