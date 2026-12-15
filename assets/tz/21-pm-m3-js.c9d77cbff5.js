
(function(){
  var DEFW='https://direksiyapoligonbot.rumaysoyim.workers.dev';
  function WK(){try{return (localStorage.getItem('pgWorker')||DEFW).replace(/\/$/,'');}catch(e){return DEFW;}}
  function isStaff(){return window.__pgRole==='staff';}
  var LAT={'А':'A','В':'B','Е':'E','К':'K','М':'M','Н':'H','О':'O','Р':'P','С':'C','Т':'T','У':'Y','Х':'X','Ф':'F'};
  function nk(p){return String(p||'').toUpperCase().replace(/[А-ЯЁ]/g,function(c){return LAT[c]||c;}).replace(/[^0-9A-Z]/g,'');}
  function esc(s){return String(s==null?'':s).replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c];});}
  var REG=null;
  async function loadReg(){
    if(window.__pgM3Registry){return window.__pgM3Registry;}   // sinov uchun
    if(!window.__pgAuthApi)throw new Error('Tizimga kirilmagan');
    var tk=await window.__pgAuthApi.idToken();if(!tk)throw new Error('Kirish tokeni yo\'q');
    var r=await fetch(WK()+'/reestr',{headers:{Authorization:'Bearer '+tk}});
    if(!r.ok)throw new Error('Reestr olinmadi (Worker: '+r.status+')');
    var j=await r.json();if(!j||!j.ok||!Array.isArray(j.rows)||!j.rows.length)throw new Error('Reestr bo\'sh');
    return j.rows;
  }
  function mapOf(rows){var m={};rows.forEach(function(r){m[nk(r[0])]=+r[2]||0;});
    var ov=(DB.meta&&DB.meta.m3Override)||{};Object.keys(ov).forEach(function(k){var v=+ov[k];if(isFinite(v))m[k]=v;});   /* egasi o'zi belgilagan m³ — rasmiy ro'yxatdan ustun */
    return m;}
  window.pmM3Audit=function(rows){
    var M=mapOf(rows),A={veh:[],rows:0,sum:0,byPair:{},sample:[],mast:0};
    Object.keys(DB.vehicles||{}).forEach(function(k){var e=M[nk(k)];if(e===undefined)return;var cur=+((DB.vehicles[k]||{}).m3)||0;if(cur!==e)A.veh.push({key:k,cur:cur,exp:e});});
    Object.keys(DB.journal||{}).forEach(function(d){var byd=DB.journal[d]||{};Object.keys(byd).forEach(function(dist){(byd[dist]||[]).forEach(function(r){
      if(!r||!r.plate)return;var e=M[nk(r.plate)];if(!e)return;var cur=+r.m3||0;if(!cur||cur===e)return;
      A.rows++;A.sum+=cur-e;var pk=cur+'→'+e;A.byPair[pk]=(A.byPair[pk]||0)+1;if(A.sample.length<8)A.sample.push({d:d,dist:dist,plate:r.plate,cur:cur,exp:e});});});});
    (DB.masterList||[]).forEach(function(x){var e=M[nk(x.plate)];if(e!==undefined&&(+x.m3||0)!==e)A.mast++;});
    return A;
  };
  window.pmM3Apply=function(rows){
    var M=mapOf(rows),st={veh:0,rows:0,mast:0,sum:0};
    try{snap('Mashina sig\'imi (m³) rasmiy ro\'yxat bo\'yicha to\'g\'rilandi');}catch(e){}
    Object.keys(DB.vehicles||{}).forEach(function(k){var e=M[nk(k)];if(e===undefined)return;var v=DB.vehicles[k];if((+v.m3||0)!==e){v.m3=e;st.veh++;}});
    Object.keys(DB.journal||{}).forEach(function(d){var byd=DB.journal[d]||{};Object.keys(byd).forEach(function(dist){(byd[dist]||[]).forEach(function(r){
      if(!r||!r.plate)return;var e=M[nk(r.plate)];if(!e)return;var cur=+r.m3||0;if(!cur||cur===e)return;st.sum+=cur-e;r.m3=e;st.rows++;});});});
    (DB.masterList||[]).forEach(function(x){var e=M[nk(x.plate)];if(e!==undefined&&(+x.m3||0)!==e){x.m3=e;st.mast++;}});
    try{window.__dbRev=(window.__dbRev||0)+1;}catch(e){}
    try{dirty();}catch(e){}try{renderAll();}catch(e){}
    return st;
  };
  window.pmM3Open=async function(){
    var box=document.getElementById('pmM3Out');if(!box)return;
    box.innerHTML='⏳ Rasmiy reestr Worker\'dan olinmoqda…';
    try{
      REG=await loadReg();var A=window.pmM3Audit(REG);
      var pairs=Object.keys(A.byPair).sort(function(a,b){return A.byPair[b]-A.byPair[a];}).map(function(k){return k.replace('→',' → ')+' m³: <b>'+A.byPair[k]+'</b> qator';}).join(' · ')||'—';
      var vt=A.veh.slice(0,40).map(function(x){return '<tr><td>'+esc(x.key)+'</td><td class="num">'+x.cur+'</td><td class="num"><b>'+x.exp+'</b></td></tr>';}).join('');
      box.innerHTML='<div style="line-height:1.6">Rasmiy ro\'yxatga mos <b>emas</b>: <b>'+A.veh.length+' ta mashina</b> (standart m³), <b>'+A.rows+' ta daftar qatori</b> (jami m³ farqi: <b>'+A.sum+' m³</b>), ro\'yxat (masterList): '+A.mast+' ta.<br><small>Daftar qatorlari: '+pairs+'. m³=0 bo\'lgan qatorlar va poligon texnikasi (m³ yo\'q) o\'zgarmaydi.</small></div>'
        +(A.veh.length?'<div style="max-height:260px;overflow:auto;margin:8px 0"><table class="data" style="width:100%"><thead><tr><th>Mashina</th><th>Hozir m³</th><th>To\'g\'ri m³</th></tr></thead><tbody>'+vt+'</tbody></table>'+(A.veh.length>40?'<div class="hint">… va yana '+(A.veh.length-40)+' ta</div>':'')+'</div>':'')
        +((A.veh.length||A.rows)?'<button class="btn" id="pmM3Go">✅ Hammasini rasmiy ro\'yxat bo\'yicha tuzatish</button> <span class="hint" style="display:inline">«Ortga qaytariş» bilan qaytarish mumkin</span>':'<b>✅ Hammasi rasmiy ro\'yxatga mos.</b>');
      var go=document.getElementById('pmM3Go');
      if(go)go.onclick=function(){go.disabled=true;var s=window.pmM3Apply(REG);box.innerHTML='✅ Tuzatildi: <b>'+s.veh+' ta mashina</b>, <b>'+s.rows+' ta daftar qatori</b> (jami '+s.sum+' m³ kamaydi/o\'zgardi), ro\'yxat: '+s.mast+' ta. Bulutga saqlanmoqda — «Saqlandi» yozuvini kuting.';};
    }catch(e){box.innerHTML='<span style="color:#d33d3d">❌ '+esc(e.message||e)+'</span>';}
  };

  /* Har kirishda (bir marta): mashinalar ro'yxati va texnikalar ro'yxati sig'imi rasmiy reestr (va egasi belgilagan m³) bo'yicha avtomatik tuzatiladi */
  var autoDone=false;
  window.pmM3AutoFix=async function(){
    if(autoDone||isStaff()||typeof DB==='undefined'||!DB.vehicles)return;autoDone=true;
    try{
      var rows=await loadReg(),M=mapOf(rows),nv=0,nm=0;
      Object.keys(DB.vehicles||{}).forEach(function(k){var e=M[nk(k)];if(e===undefined)return;var v=DB.vehicles[k];if((+v.m3||0)!==e){v.m3=e;nv++;}});
      (DB.masterList||[]).forEach(function(x){var e=M[nk(x.plate)];if(e!==undefined&&(+x.m3||0)!==e){x.m3=e;nm++;}});
      if(nv||nm){try{window.__dbRev=(window.__dbRev||0)+1;}catch(e){}try{dirty();}catch(e){}try{renderAll();}catch(e){}
        var A=window.pmM3Audit(rows);
        var e2=document.createElement('div');e2.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:24px;z-index:2147483300;max-width:92vw;background:#10303d;color:#fff;border:1px solid rgba(94,234,212,.55);border-radius:18px;padding:10px 18px;font:700 13.5px system-ui,sans-serif;box-shadow:0 12px 34px rgba(0,0,20,.45);text-align:center;cursor:pointer';
        e2.textContent='📏 '+nv+' ta mashina sig\'imi (m³) rasmiy ro\'yxat bo\'yicha tuzatildi.'+(A.rows?' Daftarda '+A.rows+' qatorda m³ farq bor — Sozlamalar → 📏':'');e2.onclick=function(){e2.remove();};document.body.appendChild(e2);setTimeout(function(){e2.remove();},9000);}
    }catch(e){}
  };
  setInterval(function(){try{var fb=document.getElementById('fbNow');if(!autoDone&&fb&&fb.style.display&&fb.style.display!=='none'&&window.__pgAuthApi&&!window.__pgM3Registry)window.pmM3AutoFix();}catch(e){}},4000);
  function ensure(){
    if(isStaff())return;var sp=document.getElementById('p-soz');
    if(sp&&!document.getElementById('pmM3Card')){var d=document.createElement('div');d.id='pmM3Card';d.className='card';d.innerHTML='<h3 style="margin:0 0 6px">📏 Mashina sig\'imi (m³) — rasmiy ro\'yxat bo\'yicha</h3><div class="hint" style="margin-bottom:8px">Texnikalar reestri (01.09.2026 holati) bilan solishtiradi: noto\'g\'ri standart m³ (masalan, <b>60 482 FBA — 6 m³</b>, 7 emas) va shu sabab noto\'g\'ri yozilgan daftar qatorlarini topadi va tuzatadi.</div><button class="btn" onclick="pmM3Open()">🔎 Tekshirish</button><div id="pmM3Out" style="margin-top:10px"></div>';sp.insertBefore(d,sp.firstChild);}
  }
  setInterval(function(){try{ensure();}catch(e){}},3000);
})();
