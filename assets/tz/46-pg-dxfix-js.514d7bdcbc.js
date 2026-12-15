
(function(){
'use strict';
if(window.__pgDxFix) return;
/* ===== Kunlik daftar → «Qatnov qo'shish»: raqam yozilishi bilan DXSH va m³ texnikalar ro'yxatidan
   o'zi qo'yiladi; ro'yxatda yo'q (begona) mashina uchun tanlov bo'sh qoladi. Shuningdek, shu kundagi
   DXSHi ro'yxatdagidan farq qiladigan qatorlarni ko'rsatib, bir tugma bilan tuzatish. ===== */
function $(id){return document.getElementById(id);}
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
var T=0;
function hint(html,cls){var i=$('qVehicleInfo');if(!i)return;i.className='msg '+(cls||'info')+' show';i.innerHTML=html;}
function onPlate(){
  var inp=$('qPlate'),sel=$('qDxsh'),m3=$('qM3');if(!inp||!sel)return;
  var raw=String(inp.value||'').trim();
  if(!raw){if(sel.dataset.touched!=='1')sel.value='';if(m3)m3.placeholder='m³ (begona mashina uchun)';return;}
  if(raw.replace(/\D/g,'').length<3)return;
  var rec=null;try{rec=quickVehicleLookup(raw);}catch(e){}
  if(rec&&rec.ambiguous){if(sel.dataset.touched!=='1')sel.value='';hint('🔎 «'+E(raw)+'» bo\'yicha '+rec.candidates.length+' ta mashina bor — Enter bosing, ro\'yxatdan tanlaysiz.','info');return;}
  if(rec){
    var mj=null;try{mj=__pgListDxsh(rec[0],rec[1],true);}catch(e){}
    var mine=sel.dataset.touched==='1'&&sel.value; /* v5: siz tanlagan DXSH ustiga yozilmaydi */
    if(mine){var to=(DB.mchj||[]).find(function(m){return m.id===sel.value;});
      if(mj&&mj.id!==sel.value){hint('📋 Ro\'yxatda: <b>'+E(rec[0])+'</b> · 🏢 '+E(mj.name)+' — siz <b>'+E(to?to.name:sel.value)+'</b> ni tanladingiz. Sizniki yoziladi, ro\'yxatni ham o\'zgartirish so\'raladi.','warn');return;}}
    else if(mj){sel.value=mj.id;sel.dataset.touched='';}
    else sel.value='';
    if(m3)m3.placeholder=(+rec[2]||0)?(rec[2]+' m³ (ro\'yxatdan)'):'m³ ko\'rsatilmagan';
    var dn='';try{dn=distName(rec[1]);}catch(e){}
    hint('📋 Ro\'yxatda: <b>'+E(rec[0])+'</b>'+(dn&&dn!=='—'?' · '+E(dn):'')+' · '+(mj?'🏢 <b>'+E(mj.name)+'</b>':'<span style="color:var(--bad,#c0392b)">DXSH biriktirilmagan — tanlasangiz ro\'yxatga yoziladi</span>')+' · '+(+rec[2]||0)+' m³','ok');
  }else{
    if(sel.dataset.touched!=='1')sel.value='';
    if(m3)m3.placeholder='m³ (begona mashina uchun)';
    hint('🆕 <b>'+E(raw)+'</b> texnikalar ro\'yxatida yo\'q. DXSH va m³ ni tanlang — qatnov qo\'shilganda mashina ro\'yxatga o\'zi qo\'shiladi (keyin «🚚 Texnikalar ro\'yxati»da o\'zgartirasiz).','warn');
  }
}
function bind(){
  var inp=$('qPlate');if(inp&&!inp.__pgDx){inp.__pgDx=1;inp.addEventListener('input',function(){clearTimeout(T);T=setTimeout(onPlate,220);});}
  var sel=$('qDxsh');if(sel&&!sel.__pgDx){sel.__pgDx=1;sel.addEventListener('change',function(){sel.dataset.touched=sel.value?'1':'';clearTimeout(T);T=setTimeout(onPlate,60);});}
}
/* ---- shu kundagi DXSHi ro'yxatdan farq qiladigan qatorlar ---- */
function mismatches(){
  var out=[];if(typeof CUR==='undefined'||!DB.journal)return out;
  var day=DB.journal[CUR.date]||{};
  Object.keys(day).forEach(function(d){
    if(CUR.dDist!=='__all'&&d!==CUR.dDist)return;
    (day[d]||[]).forEach(function(r,i){
      if(!r||!r.dxshId||r.dxU)return;
      var mj=null;try{mj=__pgListDxsh(r.plate,d,false);}catch(e){}
      if(mj&&mj.id!==r.dxshId){var cur=(DB.mchj||[]).find(function(m){return m.id===r.dxshId;});
        if(cur&&cur.name===mj.name&&(cur.tumanId||'')===(mj.tumanId||''))return;
        out.push({d:d,i:i,r:r,from:cur?cur.name:r.dxshId,to:mj});}
    });
  });
  return out;
}
var PS='';
function paint(){
  var card=$('quickEntryCard');if(!card)return;
  var ps=(window.__dbRev||0)+'|'+CUR.date+'|'+CUR.dDist;if(ps===PS&&(!$('pgDxMis')||$('pgDxMis').isConnected))return;PS=ps;   /* v6: o'zgarish bo'lmasa qayta tekshirilmaydi */
  var box=$('pgDxMis');
  var L=mismatches();
  if(!L.length){if(box)box.remove();return;}
  if(!box){box=document.createElement('div');box.id='pgDxMis';box.setAttribute('data-pmseg','daftar');card.insertAdjacentElement('afterend',box);}
  var sig=L.map(function(x){return x.d+x.i+x.to.id;}).join('|');if(box.dataset.sig===sig)return;box.dataset.sig=sig;
  box.className='msg err show';box.style.cssText='margin:12px 0;border-radius:12px';
  box.innerHTML='⚠️ <b>'+L.length+' ta qatorda DXSH texnikalar ro\'yxatidagidan farq qiladi</b> (shu kun):<div style="margin:6px 0;line-height:1.7">'+L.slice(0,12).map(function(x){return '<span style="display:inline-block;margin-right:12px"><b>'+E(x.r.plate)+'</b>: '+E(x.from)+' → <b>'+E(x.to.name)+'</b></span>';}).join('')+(L.length>12?' …':'')+'</div><button type="button" class="btn sm" id="pgDxFixBtn">🔧 Ro\'yxat bo\'yicha tuzatish</button> <span class="hint" style="display:inline">Ctrl+Z / «Ortga qaytarish» bilan qaytarsa bo\'ladi.</span>';
  $('pgDxFixBtn').onclick=function(){
    var L2=mismatches();if(!L2.length)return;
    try{snap('DXSH ro\'yxat bo\'yicha tuzatildi','day');}catch(e){}
    L2.forEach(function(x){x.r.dxshId=x.to.id;});
    try{window.__dbRev=(window.__dbRev||0)+1;}catch(e){}
    try{dirty();}catch(e){}try{renderAll();}catch(e){}
    try{toast('jMsg','✅ '+L2.length+' ta qatorda DXSH texnikalar ro\'yxati bo\'yicha tuzatildi.','ok');}catch(e){}
    box.remove();
  };
}
/* ro'yxatga daftardan qo'shilgan qisqa/begona raqam («389») keyingi safar aniq topilsin */
function wrapLookup(){
  var f=window.quickVehicleLookup;if(typeof f!=='function'||f.__pgDx)return;
  var w=function(raw){var r=f.apply(this,arguments);if(r)return r;
    try{var ns=function(x){return normPlateStrict(extractPlate(x)||String(x||'').trim());},n=ns(raw);if(!n)return r;
      var k=Object.keys(DB.vehicles||{}).find(function(q){return ns(q)===n;});
      if(k){var v=DB.vehicles[k]||{};if(v.alias)return r;return [k,v.homeDist||'',+v.m3||0,v.cat||'chiqindi',v.tur||'',v.rusum||''];}}catch(e){}
    return r;};
  w.__pgDx=1;try{window.quickVehicleLookup=w;}catch(e){}
}

/* ---- v5: daftar jadvalidagi DXSH katagini bosib shu qatorning DXSHini o'zgartirish ---- */
function dxOpts(cur){var h='<option value="">— DXSH tanlang —</option>';(DB.mchj||[]).forEach(function(m){if(!m||!m.id)return;var t='';try{t=m.tumanId?' — '+distName(m.tumanId):'';}catch(e){}h+='<option value="'+E(m.id)+'"'+(m.id===cur?' selected':'')+'>🏢 '+E(m.name||m.id)+E(t)+'</option>';});return h;}
function cellClick(ev){
  var td=ev.target&&ev.target.closest&&ev.target.closest('td.pg-dxc');if(!td||ev.target.closest('select'))return;
  if(typeof CUR==='undefined'||CUR.dDist==='__all'){try{toast('jMsg','DXSHni o\'zgartirish uchun aniq tumanni tanlang.','err');}catch(e){}return;}
  ev.preventDefault();ev.stopPropagation();
  var i=+td.getAttribute('data-i'),list=jList(CUR.dDist),r=list&&list[i];if(!r)return;
  td.innerHTML='<select class="pg-dxsel" style="max-width:240px">'+dxOpts(r.dxshId||'')+'</select>';
  var s=td.querySelector('select');s.focus();
  var done=false;
  s.onchange=function(){if(done)return;done=true;var id=s.value;if(!id){daftarUpdateRow(i);return;}
    var mj=null;try{mj=__pgListDxsh(r.plate,CUR.dDist,false);}catch(e){}
    var to=(DB.mchj||[]).find(function(m){return m.id===id;});
    try{snap('DXSH o\'zgartirildi ('+r.plate+')','day');}catch(e){}
    r.dxshId=id;delete r.dxU;
    if(!mj){window.__pgRelinkDxsh(r.plate,id);}
    else if(mj.id!==id){if(window.__pgAskRelist(r.plate,mj.name||mj.id,(to&&to.name)||id))window.__pgRelinkDxsh(r.plate,id);else r.dxU=1;}
    try{dirty();}catch(e){}try{renderAll();}catch(e){try{daftarUpdateRow(i);}catch(x){}}
    try{toast('jMsg','✅ '+r.plate+' — 🏢 '+((to&&to.name)||id),'ok');}catch(e){}
  };
  s.onblur=function(){setTimeout(function(){if(!done){done=true;try{daftarUpdateRow(i);}catch(e){}}},150);};
}
/* ---- v5: Texnikalar ro'yxati — daftardan qo'shilgan mashinalar (ko'rish, DXSHni o'zgartirish, o'chirish) ---- */
function fromDaftar(){
  var out=[];Object.keys(DB.vehicles||{}).forEach(function(k){var v=DB.vehicles[k];if(!v||v.alias)return;
    if(v.fromDaftar||(v.manual&&!/[A-Za-zА-Яа-яЁё]{2,}/.test(k)))out.push({k:k,v:v});});
  return out.sort(function(a,b){return String(b.v.fromDaftar||'').localeCompare(String(a.v.fromDaftar||''))||a.k.localeCompare(b.k);});
}
function dxOf(k,v){var m=null;try{m=__pgListDxsh(k,v.homeDist||'',false);}catch(e){}return m;}
function nkk(x){try{return normPlateStrict(extractPlate(x)||String(x||'').trim());}catch(e){return String(x||'').replace(/\s+/g,'').toUpperCase();}}
function texPanel(){
  var pan=$('p-texnika');if(!pan)return;var box=$('pgDfList');
  var L=fromDaftar();
  if(!box){box=document.createElement('div');box.id='pgDfList';box.className='card';box.style.margin='0 0 14px';pan.insertBefore(box,pan.firstChild);}
  var sig=L.map(function(x){var m=dxOf(x.k,x.v);return x.k+(m?m.id:'')+x.v.m3+x.v.homeDist;}).join('|')+'#'+(box.dataset.open||'');
  if(box.dataset.sig===sig)return;box.dataset.sig=sig;
  var open=box.dataset.open==='1';
  var head='<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><h3 style="margin:0">📋 Daftardan qo\'shilgan mashinalar <span class="hint" style="display:inline">('+L.length+' ta)</span></h3><button type="button" class="btn sm ghost" id="pgDfTg">'+(open?'Yopish':'Ko\'rish')+'</button></div><div class="hint" style="margin-top:4px">Kunlik daftarda begona/qisqa raqam bilan kiritilib, ro\'yxatga o\'zi qo\'shilgan mashinalar. Noto\'g\'ri qo\'shilganini shu yerda o\'zgartiring yoki o\'chiring (daftardagi qatnovlarga tegilmaydi).</div>';
  var body='';
  if(open){
    if(!L.length)body='<div style="padding:8px 0">Hozircha yo\'q.</div>';
    else body='<div style="overflow-x:auto;margin-top:8px"><table style="width:100%"><thead><tr><th>Raqam</th><th>Tuman</th><th>DXSH</th><th>m³</th><th>Qo\'shilgan</th><th></th></tr></thead><tbody>'+L.map(function(x,i){var m=dxOf(x.k,x.v),dn='';try{dn=distName(x.v.homeDist);}catch(e){}
      return '<tr><td><b>'+E(x.k)+'</b></td><td>'+E(dn&&dn!=='—'?dn:'—')+'</td><td><select data-df="'+i+'" style="max-width:230px">'+dxOpts(m?m.id:'')+'</select></td><td>'+(+x.v.m3||0)+'</td><td>'+E(x.v.fromDaftar||'—')+'</td><td><button type="button" class="btn danger sm" data-dfdel="'+i+'">🗑 O\'chirish</button></td></tr>';}).join('')+'</tbody></table></div>';
  }
  box.innerHTML=head+body;
  $('pgDfTg').onclick=function(){box.dataset.open=open?'':'1';box.dataset.sig='';texPanel();};
  box.querySelectorAll('select[data-df]').forEach(function(s){s.onchange=function(){var x=L[+s.getAttribute('data-df')];if(!x)return;
    try{snap('DXSH o\'zgartirildi: '+x.k);}catch(e){}window.__pgRelinkDxsh(x.k,s.value);try{dirty();}catch(e){}try{renderAll();}catch(e){}box.dataset.sig='';texPanel();};});
  box.querySelectorAll('button[data-dfdel]').forEach(function(b){b.onclick=function(){var x=L[+b.getAttribute('data-dfdel')];if(!x)return;
    if(!confirm('«'+x.k+'» ro\'yxatdan o\'chirilsinmi? (Daftardagi qatnovlar qoladi)'))return;
    try{snap('Texnika o\'chirildi: '+x.k);}catch(e){}
    var n=nkk(x.k);
    Object.keys(DB.vehicles||{}).forEach(function(k){if(nkk(k)===n)delete DB.vehicles[k];});
    DB.masterList=(DB.masterList||[]).filter(function(q){return nkk(q.plate)!==n;});
    (DB.mchj||[]).forEach(function(m){if(Array.isArray(m.plates))m.plates=m.plates.filter(function(q){return nkk(q)!==n;});});
    try{if(DB.meta&&DB.meta.m3Override&&window.pmNk)delete DB.meta.m3Override[window.pmNk(x.k)];}catch(e){}
    try{__mchjIndex=null;}catch(e){}try{window.__dbRev=(window.__dbRev||0)+1;}catch(e){}
    try{dirty();}catch(e){}try{renderAll();}catch(e){}box.dataset.sig='';texPanel();};});
}
document.addEventListener('click',function(ev){try{var t=ev.target;if(t&&t.closest&&t.closest('#journalTbl td.pg-dxc')&&!t.closest('.dx-unk'))cellClick(ev);}catch(e){}},true);
window.__pgDfPanel=texPanel;
wrapLookup();
window.__pgDxFix={paint:paint,onPlate:onPlate,mismatches:mismatches};
setInterval(function(){try{wrapLookup();bind();var p=$('p-daftar');if(p&&p.classList.contains('active'))paint();var tx=$('p-texnika');if(tx&&tx.classList.contains('active'))texPanel();}catch(e){}},1200);
bind();
})();
/* v6: dastur ochilgach bo'sh paytda qidiruv indekslari oldindan tayyorlanadi — birinchi qatnov qo'shish ham tez bo'ladi */
(function(){function warm(){try{if(typeof buildOwnershipIndex==='function')buildOwnershipIndex();if(typeof allDatesGpsCkeyIndex==='function')allDatesGpsCkeyIndex();if(typeof buildMchjIndex==='function'&&typeof __mchjIndex!=='undefined'&&!__mchjIndex)__mchjIndex=buildMchjIndex();}catch(e){}}
 var ric=window.requestIdleCallback||function(f){return setTimeout(f,200);};
 setTimeout(function(){ric(warm,{timeout:4000});},2500);setTimeout(function(){ric(warm,{timeout:4000});},9000);})();
