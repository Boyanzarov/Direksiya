
(function(){
  /* GPS ↔ Tashriflar: bitta ma'lumot. Wialon'dan kelgan GPS qatorlari Tashriflarda ham chiqadi, takrorlar bir marta sanaladi. */
  var RC={},UNAS={};
  function isoD(d){var x=new Date(d+'T12:00:00');return x;}
  function shift(d,n){var x=isoD(d);x.setDate(x.getDate()+n);return (typeof isoLocal==='function')?isoLocal(x):x.toISOString().slice(0,10);}
  function vcount(from,to){var vc={};Object.keys(DB.visits||{}).forEach(function(id){(DB.visits[id]||[]).forEach(function(q){var k=q&&q.tin&&q.tin.date;if(k&&k>=from&&k<=to)vc[k]=(vc[k]||0)+1;});});return vc;}
  window.__pmVrSync=function(){
    try{
      if(window.__pgRole==='staff'||typeof DB==='undefined')return;
      var w=window.__pgWialon;if(!w||!w.reconcileDates||!w.visitsClean)return;
      var r=visitDateRange(),from=r.from,to=r.to;
      if(!from&&!to){to=CUR.date;from=shift(to,-13);}          /* «Barcha sanalar»: faqat oxirgi 14 kun avtomatik tekshiriladi */
      if(!to)to=CUR.date; if(!from)from=shift(to,-62);
      var dates=[];for(var d=from;d<=to&&dates.length<64;d=shift(d,1)){if((DB.gps[d]||[]).length)dates.push(d);}
      if(!dates.length)return;
      var vc=vcount(from,to);
      var todo=dates.filter(function(x){return RC[x]!==((DB.gps[x]||[]).length+'|'+(vc[x]||0));});
      if(!todo.length)return;
      var set={};todo.forEach(function(x){set[x]=1;});
      try{w.visitsClean({dates:set});}catch(e){}              /* avval takrorlar bir qatorga keltiriladi */
      var st=w.reconcileDates(todo,false);                    /* so'ng GPS ↔ Tashrif birlashtiriladi (o'chirmasdan) */
      var vc2=vcount(from,to);todo.forEach(function(x){RC[x]=((DB.gps[x]||[]).length+'|'+(vc2[x]||0));});
      /* tumani aniqlanmagan geozonali GPS qatorlari Tashrifga o'tolmaydi — sababini ko'rsatamiz */
      todo.forEach(function(x){var un=[];(DB.gps[x]||[]).forEach(function(g){var did=null;try{did=visitResolveDistrict({plate:g.plate,grouping:'',tin:{date:x,time:g.tin||''},toutStr:g.tout||'',geozone:g.geozone||''});}catch(e){}if(!did)un.push(g.geozone||'(geozonasiz)');});UNAS[x]={n:un.length,geo:un.filter(function(v,i,a){return a.indexOf(v)===i;}).slice(0,3)};});
      if(st&&(st.addV||st.addG)){
        try{dirty();}catch(e){}try{invalidateVisitCache();}catch(e){}
        window.__pmVrNote='🔄 GPS ↔ Tashriflar tenglashtirildi: +'+st.addV+' tashrif, +'+st.addG+' GPS qatori ('+todo.map(function(x){return x.slice(8)+'.'+x.slice(5,7);}).slice(0,6).join(', ')+')';
      }
    }catch(e){try{console.warn('vrSync',e);}catch(x){}}
  };
  window.vrPlateDeb=function(){clearTimeout(window.__vrPT);window.__vrPT=setTimeout(function(){renderVisitReport();},160);};
  window.vrShowDay=function(){var d=CUR.date;var f=document.getElementById('vrFrom'),t=document.getElementById('vrTo');if(f)f.value=d;if(t)t.value=d;renderVisitReport();};
  function banner(){
    try{
      var box=document.getElementById('visitResult');if(!box||!document.getElementById('vrFrom'))return;
      var old=document.getElementById('vrBanner');if(old)old.remove();
      var f=document.getElementById('vrFrom').value,t=document.getElementById('vrTo').value,h='';
      if(window.__pmVrNote){h+='<div style="margin:6px 0;padding:6px 10px;border-radius:10px;border:1px solid rgba(52,211,153,.5);font-size:12.5px">'+window.__pmVrNote+'</div>';window.__pmVrNote='';}
      if((f||t)&&CUR&&CUR.date&&((f&&CUR.date<f)||(t&&CUR.date>t))){
        var dm=function(x){return x?x.split('-').reverse().join('.'):'…';};
        h+='<div style="margin:6px 0;padding:8px 12px;border-radius:10px;border:1px solid rgba(241,178,74,.7);font-size:13px">⚠️ Tanlangan kun (<b>'+dm(CUR.date)+'</b>) Tashriflardagi sana oralig\'iga ('+dm(f)+' — '+dm(t)+') kirmagan, shu sabab bu kun ko\'rinmayapti. <button class="btn sm" type="button" onclick="vrShowDay()">📅 Shu kunni ko\'rsatish</button> <button class="btn ghost sm" type="button" onclick="vrQuickRange(\'all\')">🌐 Barcha sanalar</button></div>';
      }
      var un=0,ug=[];Object.keys(UNAS).forEach(function(x){if((!f||x>=f)&&(!t||x<=t)&&UNAS[x].n){un+=UNAS[x].n;UNAS[x].geo.forEach(function(g){if(ug.indexOf(g)<0)ug.push(g);});}});
      if(un)h+='<div style="margin:6px 0;padding:6px 10px;border-radius:10px;border:1px solid rgba(96,165,250,.55);font-size:12.5px">ℹ️ GPS da <b>'+un+' ta</b> qatorning tumani aniqlanmagan (geozona: '+ug.slice(0,3).join('; ')+'), shu sabab ular Tashriflarda ko\'rsatilmaydi. GPS bo\'limidagi «Tumani aniqlanmagan geozonalar» dan tumanni belgilasangiz, ular ikkalasida ham chiqadi.</div>';
      if(!h)return;var d=document.createElement('div');d.id='vrBanner';d.innerHTML=h;box.parentNode.insertBefore(d,box);
    }catch(e){}
  }
  function wrap(){var f=window.renderVisitReport;if(typeof f==='function'&&!f.__vw){var w=function(){var r=f.apply(this,arguments);banner();return r;};w.__vw=1;window.renderVisitReport=w;}}
  wrap();setInterval(wrap,2000);
})();
