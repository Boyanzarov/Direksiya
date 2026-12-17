
(function(){
  function isStaff(){return window.__pgRole==='staff';}
  function who(){var w=window.__pgWho||{};var n=new Date(),p=function(x){return String(x).padStart(2,'0');};return (w.name||'Xodim')+' · '+(w.phone||'')+' · '+p(n.getDate())+'.'+p(n.getMonth()+1)+'.'+n.getFullYear()+' '+p(n.getHours())+':'+p(n.getMinutes());}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function wmUrl(txt,op){var svg='<svg xmlns="http://www.w3.org/2000/svg" width="380" height="190"><text x="20" y="110" transform="rotate(-24 190 95)" font-family="Arial,sans-serif" font-size="15" font-weight="700" fill="rgba(110,110,110,'+op+')">'+esc(txt)+'</text></svg>';return 'url("data:image/svg+xml;utf8,'+encodeURIComponent(svg)+'")';}
  function wmDiv(){return '';}
  /* --- suv belgisi ekranda (kim ko'rayotgani) --- */
  function wmScreen(){var e=document.getElementById('pgWm');if(e)e.remove();}
  setInterval(function(){try{wmScreen();}catch(x){}},20000);setTimeout(wmScreen,1500);setTimeout(wmScreen,5000);
  /* --- nusxa olish, kontekst menyu, tanlash, chop etish, ekran rasmi — to'siqlar (to'liq himoya emas!) --- */
  function stop(e){if(isStaff()){e.preventDefault();e.stopPropagation();return false;}}
  ['contextmenu','copy','cut','dragstart','selectstart'].forEach(function(ev){document.addEventListener(ev,function(e){if(!isStaff())return;var t=e.target;if(ev==='selectstart'&&t&&t.closest&&t.closest('input,textarea'))return;return stop(e);},true);});
  document.addEventListener('keydown',function(e){
    if(!isStaff())return;var k=String(e.key||'').toLowerCase(),c=e.ctrlKey||e.metaKey;
    var inInput=e.target&&e.target.closest&&e.target.closest('input,textarea');
    if(k==='printscreen'||k==='snapshot'){try{navigator.clipboard&&navigator.clipboard.writeText('');}catch(x){}document.body.classList.add('pg-blur');setTimeout(function(){document.body.classList.remove('pg-blur');},2500);return stop(e);}
    if(c&&['s','p','u','x'].indexOf(k)>=0)return stop(e);
    if(c&&k==='c'&&!inInput)return stop(e);
    if(c&&k==='a'&&!inInput)return stop(e);
    if(c&&e.shiftKey&&['i','j','c','s'].indexOf(k)>=0)return stop(e);
    if(k==='f12')return stop(e);
    if(e.metaKey&&e.shiftKey&&k==='s')return stop(e);
  },true);
  document.addEventListener('keyup',function(e){if(isStaff()&&String(e.key).toLowerCase()==='printscreen'){try{navigator.clipboard&&navigator.clipboard.writeText('');}catch(x){}}},true);
  /* oyna fokusni yo'qotsa (ekran qirqish dasturlari, boshqa oynaga o'tish) — kontent xiralashadi */
  function blurOn(){if(isStaff())document.body.classList.add('pg-blur');}
  function blurOff(){document.body.classList.remove('pg-blur');}
  window.addEventListener('blur',blurOn);window.addEventListener('focus',blurOff);
  document.addEventListener('visibilitychange',function(){if(document.hidden)blurOn();else blurOff();});
  window.addEventListener('beforeprint',function(){if(isStaff()&&!document.getElementById('__vrDirectPrint'))document.body.classList.add('pg-blur');});
  window.addEventListener('afterprint',blurOff);
  /* xodim chop etgan hisobotlarda suv belgisi (kim chop etgani) */
  function wrapPrint(){var f=window.visitPrintInner;if(typeof f==='function'&&!f.__w){var w=function(){var h=f.apply(this,arguments);return isStaff()?(wmDiv()+h):h;};w.__w=1;window.visitPrintInner=w;}}
  setInterval(wrapPrint,1500);wrapPrint();
  /* --- GPS ro'yxatini PDF (brauzer "PDF sifatida saqlash") --- */
  function printHtml(html){var f=document.createElement('iframe');f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';document.body.appendChild(f);var d=f.contentWindow.document;d.open();d.write(html);d.close();document.body.classList.remove('pg-blur');setTimeout(function(){try{f.contentWindow.focus();f.contentWindow.print();}catch(e){}setTimeout(function(){f.remove();},120000);},450);}
  window.gpsPrintPdf=function(){
    var L=window.__gpsLast;if(!L||!L.rows||!L.rows.length){alert('Chop etish uchun GPS qatorlari yo\'q (avval kunni tanlang).');return;}
    var sc=L.scope==='ours'?'Andijon shahrisiz':(L.scope==='city'?'faqat Andijon shahar':'shahar bilan');
    var rows=L.rows.map(function(r,i){return '<tr><td>'+(i+1)+'</td><td><b>'+esc(r.plate)+'</b></td><td>'+esc(r.dx||'—')+'</td><td>'+esc(r.tin)+'</td><td>'+esc(r.tout||'—')+'</td><td>'+esc(r.geozone)+'</td><td>'+esc(r.tuman||'—')+'</td></tr>';}).join('');
    var html='<!doctype html><html><head><meta charset="utf-8"><title>GPS '+esc(L.date)+'</title><style>@page{size:A4 landscape;margin:9mm}*{box-sizing:border-box}body{font:11.5px Arial,Helvetica,sans-serif;color:#000;margin:0}h2{margin:0 0 4px;font-size:17px}.s{margin:0 0 8px;font-size:12px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #000;padding:3px 5px;text-align:left}th{background:#e9e9e9}tr{page-break-inside:avoid}thead{display:table-header-group}</style></head><body>'+(isStaff()?wmDiv():'')
      +'<h2>GPS qatnovlari — '+esc(L.date)+'</h2><div class="s">Chiqindi poligonlarini boshqarish direksiyasi · Andijon viloyat hududiy boshqarmasi · <b>'+esc(sc)+'</b>'+(L.q?' · qidiruv: «'+esc(L.q)+'»':'')+'<br>Jami GPS: <b>'+L.raw+'</b> · qayta kirish: <b>'+L.re+'</b> · hisobga olingan qatnov: <b>'+L.mg+'</b> · ro\'yxatda: <b>'+L.rows.length+'</b> (oxirgi kirgan birinchi)</div>'
      +'<table><thead><tr><th>№</th><th>Mashina</th><th>DXSH (tashkilot)</th><th>Kirish</th><th>Chiqish</th><th>Geozona</th><th>Tuman</th></tr></thead><tbody>'+rows+'</tbody></table></body></html>';
    printHtml(html);
  };
  /* --- TASHRIFLAR HISOBOTINI TELEGRAMGA YUBORISH (PDF, jadvaldagidek) — faqat egasi --- */
  window.vrTgSend=async function(mode){
    var st=document.getElementById('vrTgSt');function say(x,bad){if(st){st.textContent=x;st.style.color=bad?'#d33d3d':'';}}
    if(isStaff())return;
    if(!window.__pgB||!window.__pgMakePdf||!window.__tgPost){say('Bildirgi moduli yuklanmagan — sahifani yangilang.',true);return;}
    try{
      var distId=(document.getElementById('vrDist')||{}).value||'__all',plate=((document.getElementById('vrPlate')||{}).value||'').trim();
      if(mode==='plate'&&!plate){say('Avval «Mashina raqami bo\'yicha filtr» maydoniga raqamni yozing, «Hisobot yaratish» ni bosing.',true);return;}
      var D=visitBuildCached(distId),list=visitScreenRows(D),all=list.length;
      var isRe=function(r){return r._reentry||r._cnt===0;};
      var rows=list.filter(function(r){return !isRe(r);}),reRows=list.filter(isRe),re=reRows.length;
      if(!rows.length){say('Hisobotda qator yo\'q — avval «Hisobot yaratish» ni bosing.',true);return;}
      if(rows.length>500&&!confirm('Jadvalda '+rows.length+' ta qator bor (taxminan '+Math.ceil(rows.length/20)+' varaq PDF). Baribir yuborilsinmi?'))return;
      say('⏳ PDF tayyorlanmoqda…');
      var B=window.__pgB,E=B.E,dr=(D.dates[0]&&D.dates[D.dates.length-1])?(ddmm(D.dates[0])+(D.dates.length>1?' – '+ddmm(D.dates[D.dates.length-1]):'')):'';
      var uni=[...new Set(rows.map(function(r){return r._dist;}).filter(Boolean))];
      var where=(distId!=='__all')?distName(distId):(uni.length===1?distName(uni[0]):('Barcha tumanlar'+(pmScopeKey()!=='all'?' ('+pmScopeLabel()+')':'')));
      var sub=where+(plate?' · mashina: '+plate:'')+(D.dates.length?' · '+dr:'');
      var gap=visitGapMinutes(),nm=[];try{noMergeSet().forEach(function(x){nm.push(distName(x));});}catch(e){}
      /* matn tozalash: "( musorovoz )" → "(musorovoz)"; qavs ichi bir butun (qator oxirida yolg'iz ")" qolmasin) */
      function lbl(g){g=String(g==null?'':g).replace(/\s+/g,' ').replace(/\(\s+/g,'(').replace(/\s+\)/g,')').trim();var m=g.match(/^(.*?)\s*(\([^)]*\))\s*$/);return m?(E(m[1])+' <span style="white-space:nowrap">'+E(m[2])+'</span>'):E(g);}
      function dt2(date,time){return time?(E(ddmm(date))+'<br>'+E(time)):'—';}
      var FONT='font-family:Arial,Helvetica,sans-serif;';
      var TH='border:1px solid #000;background:#e9e9e9;padding:5px 4px;font-weight:700;font-size:11.5px;text-align:center;vertical-align:middle',TD='border:1px solid #000;padding:3px 5px;font-size:11px;text-align:center;vertical-align:middle',TDL='border:1px solid #000;padding:3px 6px;font-size:11px;text-align:center;vertical-align:middle;font-weight:700';
      var PER=19,nData=Math.ceil(rows.length/PER);
      /* ---- qayta kirishlar: har biri uchun asos (oldingi kirishdan oraliq) ---- */
      function tm(s){var m=String(s||'').match(/(\d+):(\d+):?(\d+)?/);return m?(+m[1])*60+(+m[2])+(+m[3]||0)/60:null;}
      var byGrp={};list.forEach(function(r){var k=(r._dist||'')+'|'+vkey(r.plate)+'|'+(r._reportDate||'');(byGrp[k]=byGrp[k]||[]).push(r);});
      var reInfo=[];
      Object.keys(byGrp).forEach(function(k){var g=byGrp[k].slice().sort(function(a,b){return (tm(a.tin.time)||0)-(tm(b.tin.time)||0);}),maxOut=null,base=null;
        g.forEach(function(r){var tin=tm(r.tin.time),tout=tm(r.toutStr);if(tout==null||(tin!=null&&tout<tin))tout=tin;
          if(isRe(r)){var gapv=(tin!=null&&maxOut!=null)?Math.max(0,tin-maxOut):null;reInfo.push({r:r,base:base,gap:gapv});}
          else{base=r;}
          if(tout!=null&&(maxOut==null||tout>maxOut))maxOut=tout;});});
      reInfo.sort(function(a,b){var pa=ckey(a.r.plate),pb=ckey(b.r.plate);return pa<pb?-1:pa>pb?1:(a.r._reportDate+a.r.tin.time).localeCompare(b.r._reportDate+b.r.tin.time);});
      var RP1=10,RPN=15,nRe=re?(1+Math.max(0,Math.ceil((re-RP1)/RPN))):1,nTot=nData+nRe,pages=[];
      var COLS='<colgroup><col style="width:38px"><col style="width:238px"><col style="width:185px"><col style="width:112px"><col style="width:112px"><col style="width:52px"><col style="width:82px"><col style="width:170px"><col style="width:70px"></colgroup>';
      function foot(n){return '<div style="margin-top:auto;font-size:11px;color:#444;text-align:right">'+n+' / '+nTot+'</div>';}
      function wrap(inner){return '<div style="'+FONT+'width:1123px;height:794px;box-sizing:border-box;padding:24px 32px 18px;background:#fff;overflow:hidden;display:flex;flex-direction:column;color:#000">'+inner+'</div>';}
      for(var pg=0;pg<nData;pg++){
        var chunk=rows.slice(pg*PER,(pg+1)*PER),tr=chunk.map(function(r,i){var g=reportGrouping(r);return '<tr><td style="'+TD+'">'+(pg*PER+i+1)+'</td><td style="'+TDL+'">'+lbl(g)+'</td><td style="'+TD+'">'+E(mchjLabel(r.plate,r.grouping))+'</td><td style="'+TD+'">'+dt2(r._reportDate,r.tin.time)+'</td><td style="'+TD+'">'+(r.toutStr?dt2(r._reportDate,r.toutStr):'—')+'</td><td style="'+TD+'">'+(r._cnt!=null?r._cnt:1)+'</td><td style="'+TD+'">'+E(durOf(r)||'—')+'</td><td style="'+TD+'">'+E(r.geozone||'—')+'</td><td style="'+TD+'">'+E(r.probeg||'—')+'</td></tr>';}).join('');
        var head=pg===0?(B.LH(true)+'<div style="text-align:center;margin:0 0 8px"><div style="font-size:19px;font-weight:700;letter-spacing:1px;color:#000">GPS TASHRIFLAR HISOBOTI</div><div style="font-size:13px;margin-top:3px"><b>'+E(sub)+'</b></div><div style="font-size:12px;margin-top:2px">Jami kirishlar: <b>'+all+'</b> · hisobga olingan: <b>'+rows.length+'</b> · qayta kirishlar: <b>'+re+'</b> '+(re?'(hisobga olinmagan — alohida ro\'yxat: '+nTot+'-varaqda)':'(aniqlanmadi — oxirgi varaqdagi izohga qarang)')+'</div></div>'):('<div style="font-size:12px;margin:0 0 6px;color:#222"><b>GPS TASHRIFLAR HISOBOTI</b> — '+E(sub)+'</div>');
        pages.push({w:1123,h:794,html:wrap(head+'<table style="width:100%;border-collapse:collapse;table-layout:fixed">'+COLS+'<thead><tr><th style="'+TH+'">№</th><th style="'+TH+'">Mashina / guruhlash</th><th style="'+TH+'">DXSH</th><th style="'+TH+'">Kirish vaqti</th><th style="'+TH+'">Chiqish vaqti</th><th style="'+TH+'">Tashrif</th><th style="'+TH+'">Davomiyligi</th><th style="'+TH+'">Geozona</th><th style="'+TH+'">Masofa</th></tr></thead><tbody>'+tr+'</tbody></table>'+foot(pg+1))});
      }
      /* ---- QAYTA KIRISHLAR varag'i(lari): asos va izoh ---- */
      var rule='<b>Asos (qoida):</b> bir mashina <b>bir tumanda</b>, oldingi kirishi tugagandan keyin <b>'+gap+' daqiqa ichida</b> yana kirsa, bu <b>qayta kirish</b> hisoblanadi va qatnov sifatida <b>hisobga olinmaydi</b> (oldingi kirish bilan bitta qatnov deb qaraladi). Oraliq dasturning «GPS birlashtirish oralig\'i» sozlamasida belgilanadi. Ma\'lumot manbai: Wialon GPS (poligon geozonasiga kirish yozuvlari).';
      var check='<b>Tekshiruv:</b> jami kirishlar <b>'+all+'</b> = hisobga olingan <b>'+rows.length+'</b> + qayta kirishlar <b>'+re+'</b> '+((all===rows.length+re)?'✔ (hisob to\'g\'ri)':'⚠');
      var bx='border:1px solid #888;background:#f6f6f6;border-radius:6px;padding:8px 12px;font-size:11.5px;line-height:1.5;margin:6px 0 8px';
      var RTH=TH,RT=TD;
      function reRow(x,i0){var r=x.r,b=x.base;return '<tr><td style="'+RT+'">'+i0+'</td><td style="'+TDL+'">'+lbl(reportGrouping(r))+'</td><td style="'+RT+'">'+E(mchjLabel(r.plate,r.grouping))+'</td><td style="'+RT+'">'+(b?(E(ddmm(b._reportDate))+'<br>'+E(b.tin.time)+' – '+E(b.toutStr||'—')):'—')+'</td><td style="'+RT+'">'+E(ddmm(r._reportDate))+'<br><b>'+E(r.tin.time)+'</b> – '+E(r.toutStr||'—')+'</td><td style="'+RT+'">'+(x.gap==null?'—':(Math.round(x.gap*10)/10)+' daq.')+'</td><td style="'+RT+';text-align:left">'+(x.gap!=null?('Oldingi kirish tugaganidan <b>'+(Math.round(x.gap*10)/10)+' daqiqa</b> o\'tib qayta kirgan (≤ '+gap+' daq.) — hisobga olinmadi.'):'Oldingi kirish bilan bir qatnov (qayta kirish) — hisobga olinmadi.')+'</td></tr>';}
      var RCOLS='<colgroup><col style="width:38px"><col style="width:215px"><col style="width:165px"><col style="width:150px"><col style="width:150px"><col style="width:70px"><col style="width:271px"></colgroup>';
      var RHEAD='<thead><tr><th style="'+RTH+'">№</th><th style="'+RTH+'">Mashina / guruhlash</th><th style="'+RTH+'">DXSH</th><th style="'+RTH+'">Oldingi kirish (hisobga olingan)</th><th style="'+RTH+'">Qayta kirish</th><th style="'+RTH+'">Oraliq</th><th style="'+RTH+'">Izoh (nimaga hisobga olinmadi)</th></tr></thead>';
      if(!re){
        pages.push({w:1123,h:794,html:wrap('<div style="text-align:center;margin:0 0 8px"><div style="font-size:19px;font-weight:700;letter-spacing:1px">QAYTA KIRISHLAR</div><div style="font-size:13px;margin-top:3px"><b>'+E(sub)+'</b></div></div><div style="'+bx+'font-size:13px"><b>Qayta kirish aniqlanmadi.</b> '+((distId!=='__all'&&(function(){try{return noMergeSet().has(distId);}catch(e){return false;}})())?'Bu tumanda qayta kirish <b>hisoblanmaydi</b> (dastur sozlamasi), shuning uchun hamma kirish alohida qatnov sifatida hisobga olingan.':'Hisobotdagi hamma kirishlar tekshirildi: bir mashina bir tumanda '+gap+' daqiqa oralig\'ida qayta kirgan holat topilmadi, shuning uchun hamma kirish hisobga olingan.')+'</div><div style="'+bx+'">'+rule+'</div><div style="'+bx+'">'+check+'</div>'+foot(nTot))});
      }else{
        var idx=0;
        for(var rp=0;rp<nRe;rp++){
          var per=rp===0?RP1:RPN,part=reInfo.slice(idx,idx+per),start=idx;idx+=per;
          var body=part.map(function(x,i){return reRow(x,start+i+1);}).join('');
          var hd=rp===0?('<div style="text-align:center;margin:0 0 4px"><div style="font-size:19px;font-weight:700;letter-spacing:1px">QAYTA KIRISHLAR RO\'YXATI — hisobga olinmagan</div><div style="font-size:13px;margin-top:3px"><b>'+E(sub)+'</b> · jami <b>'+re+'</b> ta</div></div><div style="'+bx+'">'+rule+'<br>'+check+'</div>'):('<div style="font-size:12px;margin:0 0 6px;color:#222"><b>QAYTA KIRISHLAR RO\'YXATI</b> — '+E(sub)+' (davomi)</div>');
          pages.push({w:1123,h:794,html:wrap(hd+'<table style="width:100%;border-collapse:collapse;table-layout:fixed">'+RCOLS+RHEAD+'<tbody>'+body+'</tbody></table>'+foot(nData+rp+1))});
        }
      }
      var blob=await window.__pgMakePdf(pages,'Tashriflar');
      var cap='<b>📈 GPS tashriflar hisoboti</b>\n📍 '+E(sub)+'\n🚛 Jami kirishlar: <b>'+all+'</b> · hisobga olingan: <b>'+rows.length+'</b> · qayta kirishlar: <b>'+re+'</b>'+(re?' (alohida ro\'yxatda, asos bilan)':' (aniqlanmadi)')+'\n🧮 '+all+' = '+rows.length+' + '+re+(all===rows.length+re?' ✔':' ⚠')+(plate?'\n🔎 Tanlangan mashina: <b>'+E(plate)+'</b>':'\n🔎 Umumiy (hozirgi jadval filtri bo\'yicha)');
      var nmf='Tashriflar_'+(plate?plate.replace(/\W+/g,'')+'_':'umumiy_')+(D.dates[0]||'')+(D.dates.length>1?'_'+D.dates[D.dates.length-1]:'')+'.pdf';
      await window.__tgPost({blob:blob,name:nmf,doc:true,w:0,h:0},cap);
      say('✅ Telegramga yuborildi ('+rows.length+' qator + '+re+' qayta kirish, '+nTot+' varaq).');
      window.__vrTgLast={pages:pages,rows:rows.length,re:re};
    }catch(e){say('❌ Yuborilmadi: '+(e.message||e),true);}
  };
})();
