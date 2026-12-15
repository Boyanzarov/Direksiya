
(function(){
  /* ===== Rahbar hisoboti: poligonlarga kirgan qatnovlar (tuman kesimi / DXSH kesimi), m³ bilan, A4 PDF + Telegram + QR ===== */
  var RP={date:null,open:{},idx:{},model:null,busy:false,msg:''};
  function isStaff(){return window.__pgRole==='staff';}
  function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function z2(n){return ('0'+n).slice(-2);}
  function ddmm(d){return String(d||'').split('-').reverse().join('.');}
  function nfm(v){v=Math.round((+v||0)*10)/10;return String(v);}
  function curDate(){return RP.date||(typeof CUR!=='undefined'&&CUR.date)||isoLocal(new Date());}
  function WKu(){try{return (((DB.meta&&DB.meta.tgUrl)||localStorage.getItem('pgWorker')||'https://direksiyapoligonbot.rumaysoyim.workers.dev')+'').trim().replace(/\/$/,'');}catch(e){return 'https://direksiyapoligonbot.rumaysoyim.workers.dev';}}
  function tmS(s){var m=String(s||'').match(/(\d+):(\d{2})(?::(\d{2}))?/);return m?(+m[1])*3600+(+m[2])*60+(+(m[3]||0)):null;}
  function durHMS(a,b){var x=tmS(a),y=tmS(b);if(x==null||y==null)return '';var d=y-x;if(d<0)d+=86400;return Math.floor(d/3600)+':'+z2(Math.floor(d%3600/60))+':'+z2(d%60);}
  function hm(t){return String(t||'').slice(0,5);}
  /* ---- mashina → m³ (aniq raqam, reestr, so'ng oxirgi 3 raqam + harflar; DXSH ro'yxati bilan aniqlashtiriladi) ---- */
  function m3Index(){
    var ov=(DB.meta&&DB.meta.m3Override)||{},byFull=new Map(),bySL=new Map();
    Object.keys(DB.vehicles||{}).forEach(function(k){var v=DB.vehicles[k]||{},np=normPlate(k),m=(ov[np]!==undefined&&isFinite(+ov[np]))?+ov[np]:(+v.m3||0),o={m3:m,cat:v.cat||'',plate:k};
      byFull.set(np,o);var L=plateLetters(k);if(L&&/\d/.test(k)){var key=ser3(k)+'|'+L,a=bySL.get(key);if(!a){a=[];bySL.set(key,a);}a.push(o);}});
    return {byFull:byFull,bySL:bySL,ov:ov};
  }
  function resolveVeh(ix,plate,dx){
    var np=normPlate(plate),h=ix.byFull.get(np);if(h&&h.m3>0)return h;
    try{var rg=lookupVehicleRegistry(plate);if(rg&&+rg.m3>0)return {m3:+rg.m3,cat:rg.cat||'chiqindi',plate:rg.plate||plate};}catch(e){}
    var L=plateLetters(plate);
    if(L){var arr=(ix.bySL.get(ser3(plate)+'|'+L)||[]).filter(function(x){return x.m3>0;});
      if(arr.length===1)return arr[0];
      if(arr.length>1&&dx&&dx.plates){var inD=arr.filter(function(x){return dx.plates.some(function(q){return normPlate(q)===normPlate(x.plate);});});if(inD.length===1)return inD[0];}}
    return h||null;
  }
  /* ---- asosiy hisob: GPS bo'limi bilan AYNAN bir xil manba va qoida (Wialon geozona kirishlari) ---- */
  function nname(s){return String(s||'').toLowerCase().replace(/[^a-z0-9\u0400-\u04ff]+/g,'');}
  function gapMin(){return (DB.meta&&DB.meta.gpsMergeGap!=null&&DB.meta.gpsMergeGap>=0)?DB.meta.gpsMergeGap:15;}
  function build(date){
    var merged=mergedGpsForDay(date),ix=m3Index(),D={},tot={q:0,m3:0},vSet={},dxSet={},reent=0,excl=0,unas=0,unk={},unkQ=0,gpsAll=0;
    merged.forEach(function(r){
      var did=distForGeo(r.geozone);                                   /* tuman — Wialon geozonasi bo'yicha */
      if(!did){var ig=false;try{ig=!!((DB.meta.wialonIgnore||{})[geoNorm(r.geozone)]);}catch(e){}if(r.geozone&&!ig)unas++;return;}
      if(!pmScopeOK(did))return;
      gpsAll++;
      var mj=null;try{mj=mchjForPlate(r.plate,did);}catch(e){}
      var veh=resolveVeh(ix,r.plate,mj);
      var d=D[did]||(D[did]={id:did,name:distName(did),q:0,m3:0,excl:0,veh:{},dx:{}});
      if(veh&&veh.cat&&veh.cat!=='chiqindi'){excl++;d.excl++;(d.exclL=d.exclL||[]).push((extractPlate(r.plate)||r.plate)+' ('+(veh.cat==='assen'?'assenizator':(veh.cat==='poligon'?'poligon texnikasi':veh.cat))+') '+(r.tin||'').slice(0,5));return;}    /* assenizator va poligon texnikasi qatnov emas */
      reent+=Math.max(0,(r._n||1)-1);
      var m3=veh?(+veh.m3||0):0,plate=(veh&&veh.plate&&/[A-Za-z]/.test(veh.plate)&&veh.m3>0)?veh.plate:(extractPlate(r.plate)||r.plate),pk=normPlate(plate);
      if(!(m3>0)){unk[plate]=(unk[plate]||0)+1;unkQ++;}
      var dn=(mj&&mj.name)?mj.name:'DXSH aniqlanmadi',xk=nname(dn)||'?';          /* bir xil nomli DXSH lar BITTA kompaniya sifatida birlashtiriladi */
      var fr=!!(mj&&mj.tumanId&&mj.tumanId!==did);
      var x=d.dx[xk]||(d.dx[xk]={id:xk,name:dn,foreign:fr,q:0,m3:0,veh:{}});if(!fr)x.foreign=false;
      var v=x.veh[pk]||(x.veh[pk]={plate:plate,m3e:m3,q:0,m3:0,trips:[]});
      v.q++;v.m3+=m3;v.trips.push({i:r.tin||'',o:r.tout||'',d:durHMS(r.tin,r.tout),m3:m3,n:r._n||1});
      x.q++;x.m3+=m3;d.q++;d.m3+=m3;tot.q++;tot.m3+=m3;d.veh[pk]=1;vSet[pk]=1;dxSet[xk]=1;
    });
    var dists=Object.keys(D).map(function(k){var d=D[k];d.vehN=Object.keys(d.veh).length;d.dx=Object.keys(d.dx).map(function(a){var x=d.dx[a];x.vehN=Object.keys(x.veh).length;x.label=x.name;x.veh=Object.keys(x.veh).map(function(b){var v=x.veh[b];v.trips.sort(function(p,q){return p.i<q.i?-1:1;});return v;}).sort(function(p,q){return (q.q-p.q)||String(p.plate).localeCompare(q.plate);});return x;}).sort(function(p,q){return (q.q-p.q)||(q.m3-p.m3);});return d;}).filter(function(d){return d.q>0;}).sort(function(p,q){return (q.q-p.q)||(q.m3-p.m3);});
    return {date:date,dists:dists,tot:{q:tot.q,m3:tot.m3,veh:Object.keys(vSet).length,dx:Object.keys(dxSet).length},reent:reent,excl:excl,unas:unas,gpsAll:gpsAll,unk:Object.keys(unk).map(function(k){return {plate:k,q:unk[k]};}).sort(function(a,b){return b.q-a.q;}),unkQ:unkQ,gap:gapMin()};
  }
  /* ---------- ekran ---------- */
  var CSS='#rpBox .rp-bar0{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}#rpBox .rp-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:10px 0}#rpBox .rp-k div{border:1px solid rgba(var(--pm-w,150,185,255),.25);border-radius:14px;padding:9px 12px;text-align:center}#rpBox .rp-k b{display:block;font-size:24px;line-height:1.15}#rpBox .rp-k span{font-size:11.5px;font-weight:700;opacity:.8}'
   +'#rpBox details.rp-d,#rpBox details.rp-x,#rpBox details.rp-v{border:1px solid rgba(var(--pm-w,150,185,255),.2);border-radius:14px;margin:7px 0;background:rgba(var(--pm-w,150,185,255),.035)}#rpBox details.rp-x{margin:6px 0 6px 14px}#rpBox details.rp-v{margin:4px 0 4px 10px;border-radius:10px}'
   +'#rpBox summary{cursor:pointer;display:flex;align-items:center;gap:12px;padding:9px 12px;font-weight:700;list-style:none}#rpBox summary::-webkit-details-marker{display:none}#rpBox summary:before{content:"▸";opacity:.7;width:12px}#rpBox details[open]>summary:before{content:"▾"}'
   +'#rpBox .rp-n{flex:1;min-width:0}#rpBox .rp-q,#rpBox .rp-m{white-space:nowrap;min-width:88px;text-align:right}#rpBox .rp-q b,#rpBox .rp-m b{font-size:16px}#rpBox .rp-bar{width:120px;height:8px;border-radius:6px;background:rgba(var(--pm-w,150,185,255),.15);overflow:hidden;flex:none}#rpBox .rp-bar i{display:block;height:100%;background:linear-gradient(90deg,#19d3c1,#4d8dff)}'
   +'#rpBox .rp-body{padding:2px 12px 10px}#rpBox table.rp-t{width:100%;border-collapse:collapse;font-size:13px}#rpBox .rp-t th,#rpBox .rp-t td{padding:5px 8px;border-bottom:1px solid rgba(var(--pm-w,150,185,255),.13);text-align:center}#rpBox .rp-t th{font-size:11px;text-transform:uppercase;opacity:.75}#rpBox .rp-t td:first-child,#rpBox .rp-t th:first-child{text-align:left}'
   +'#rpBox .rp-tool{display:flex;flex-wrap:wrap;gap:8px;margin:2px 0 8px}#rpBox .rp-foreign{font-size:11px;font-weight:700;padding:1px 8px;border-radius:999px;border:1px solid rgba(241,178,74,.7);color:#f1b24a}'
   +'@media (max-width:800px){#rpBox .rp-bar{display:none}#rpBox summary{gap:8px;padding:8px}}';
  var st=document.createElement('style');st.id='pm-report-css';st.textContent=CSS;document.head.appendChild(st);
  function setMsg(x,bad){RP.msg=x||'';var e=document.getElementById('rpMsg');if(e){e.textContent=RP.msg;e.style.color=bad?'#ff6b7a':'';}}
  function tripsHtml(v){return '<table class="rp-t"><thead><tr><th>№</th><th>Kirdi</th><th>Chiqdi</th><th>Davomiyligi</th><th>m³</th></tr></thead><tbody>'+v.trips.map(function(x,i){return '<tr><td>'+(i+1)+'</td><td>'+E(x.i)+'</td><td>'+E(x.o||'—')+'</td><td>'+E(x.d||'—')+'</td><td>'+nfm(x.m3)+'</td></tr>';}).join('')+'</tbody></table>';}
  function vehHtml(k,v){var key=k+':'+v.plate;return '<details class="rp-v" data-k="'+E(key)+'" '+(RP.open[key]?'open':'')+'><summary><span class="rp-n"><b>'+E(v.plate)+'</b> <small style="opacity:.7">· '+nfm(v.m3e)+' m³</small></span><span class="rp-q"><b>'+v.q+'</b> qatnov</span><span class="rp-m"><b>'+nfm(v.m3)+'</b> m³</span></summary><div class="rp-body" data-lazy="v:'+E(key)+'">'+(RP.open[key]?tripsHtml(v):'')+'</div></details>';}
  function dxBody(d,x){var k='x:'+d.id+':'+x.id;return x.veh.map(function(v){RP.idx['v:'+k+':'+v.plate]=v;return vehHtml(k,v);}).join('');}
  function dxHtml(d,x){var key='x:'+d.id+':'+x.id;RP.idx['x:'+key]={d:d,x:x};return '<details class="rp-x" data-k="'+E(key)+'" '+(RP.open[key]?'open':'')+'><summary><span class="rp-n">🏢 '+E(x.label)+(x.foreign?' <span class="rp-foreign">boshqa tuman DXSH</span>':'')+' <small style="opacity:.65">· '+x.vehN+' mashina</small></span><span class="rp-q"><b>'+x.q+'</b> qatnov</span><span class="rp-m"><b>'+nfm(x.m3)+'</b> m³</span></summary><div class="rp-body" data-lazy="x:'+E(key)+'">'+(RP.open[key]?dxBody(d,x):'')+'</div></details>';}
  function distBody(d){return (d.excl?'<div class="hint" style="margin:2px 0 8px">ℹ️ GPS da shu tuman uchun yana <b>'+d.excl+' ta</b> kirish bor, lekin ular qatnov emas (hisobga kirmagan): '+E((d.exclL||[]).join('; '))+'</div>':'')+'<div class="rp-tool"><button class="btn sm" type="button" data-act="tgd" data-id="'+E(d.id)+'">📨 Telegram (matn)</button><button class="btn sm" type="button" data-act="pdfd" data-id="'+E(d.id)+'">📄 PDF → Telegram (shu tuman)</button></div>'+d.dx.map(function(x){return dxHtml(d,x);}).join('');}
  function distHtml(d,mx){var key='d:'+d.id;RP.idx['d:'+d.id]=d;var pct=mx?Math.max(3,Math.round(d.q/mx*100)):0;return '<details class="rp-d" data-k="'+E(key)+'" '+(RP.open[key]?'open':'')+'><summary><span class="rp-n">📍 '+E(d.name)+' <small style="opacity:.65">· '+d.dx.length+' DXSH · '+d.vehN+' mashina'+(d.excl?' · +'+d.excl+' texnika (qatnov emas)':'')+'</small></span><span class="rp-q"><b>'+d.q+'</b> qatnov</span><span class="rp-m"><b>'+nfm(d.m3)+'</b> m³</span><span class="rp-bar"><i style="width:'+pct+'%"></i></span></summary><div class="rp-body" data-lazy="d:'+E(d.id)+'">'+(RP.open[key]?distBody(d):'')+'</div></details>';}
  function render(){
    try{
      if(isStaff())return;var box=document.getElementById('rpBox');if(!box||typeof DB==='undefined')return;
      var date=curDate(),M=build(date);RP.model=M;RP.idx={};var mx=M.dists.length?M.dists[0].q:0;
      var h='<div class="card"><h3 style="margin:0 0 4px">📊 Rahbar hisoboti — poligonlarga kirgan qatnovlar</h3><div class="hint">Tuman bo\'yicha va DXSH bo\'yicha qatnov va m³. Tumanni bossangiz DXSH lar, DXSH ni bossangiz mashinalar, mashinani bossangiz har bir qatnov (kirdi, chiqdi, davomiyligi, m³) ochiladi. Raqamlar GPS bo\'limi bilan bir xil: Wialon geozona kirishlari (tuman — geozona bo\'yicha), qayta kirishlar ('+gapMin()+' daq. ichida) hisobga olinmagan, bir nomli DXSH lar bitta kompaniya.</div>'
       +'<div class="rp-bar0"><button class="btn sm" type="button" id="rpPrev">◀</button><input type="date" id="rpDate" value="'+E(date)+'"><button class="btn sm" type="button" id="rpNext">▶</button><button class="btn sm" type="button" id="rpToday">Bugun</button><span id="rpScope"></span></div>'
       +'<div class="rp-bar0"><button class="btn" type="button" id="rpPdf1"'+(RP.busy?' disabled':'')+'>📄 Tuman kesimi — PDF → Telegram</button><button class="btn" type="button" id="rpPdf2"'+(RP.busy?' disabled':'')+'>📄 DXSH kesimi — PDF → Telegram</button><button class="btn" type="button" id="rpTg"'+(RP.busy?' disabled':'')+'>📨 Telegram matni (hamma tuman)</button></div><div id="rpMsg" class="hint" style="font-weight:700;min-height:18px">'+E(RP.msg)+'</div>'
       +'<div class="rp-k"><div><b>'+M.tot.q+'</b><span>jami qatnov</span></div><div><b>'+nfm(M.tot.m3)+'</b><span>jami m³</span></div><div><b>'+M.tot.veh+'</b><span>mashina</span></div><div><b>'+M.tot.dx+'</b><span>DXSH</span></div><div><b>'+M.reent+'</b><span>qayta kirish (hisobga olinmagan)</span></div></div><div class="hint" style="margin:4px 0">GPS bo\'limidagi jami: <b>'+(M.gpsAll)+'</b> qatnov = bu hisobotdagi <b>'+M.tot.q+'</b>'+(M.excl?' + assenizator/poligon texnikasi <b>'+M.excl+'</b> (qatnov hisobiga kirmaydi)':'')+'.</div>';
      if(M.unas)h+='<div class="hint" style="padding:6px 10px;border:1px solid rgba(96,165,250,.55);border-radius:10px">ℹ️ GPS da <b>'+M.unas+' ta</b> qatorning geozonasi tumanga biriktirilmagan, ular hisobga kirmagan (GPS bo\'limi → «Tumani aniqlanmagan geozonalar»).</div>';
      if(M.unkQ)h+='<div class="hint" style="padding:6px 10px;border:1px solid rgba(241,178,74,.6);border-radius:10px">⚠️ <b>'+M.unkQ+' ta qatnov</b> mashinasining m³ i aniqlanmagan ('+M.unk.slice(0,6).map(function(u){return E(u.plate)+' ×'+u.q;}).join(', ')+(M.unk.length>6?', …':'')+'). Texnikalar bo\'limida shu mashinalarga m³ kiriting — hisobotdagi m³ to\'g\'rilanadi.</div>';
      h+='</div>'+(M.dists.length?M.dists.map(function(d){return distHtml(d,mx);}).join(''):'<div class="card hint" style="text-align:center;padding:22px">'+E(ddmm(date))+' kuni uchun poligonlarga kirgan qatnov topilmadi. Wialon bo\'limida shu kunni yangilang.</div>');
      if(M.dists.length)h+='<div class="card" style="font-weight:800;display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px"><span>JAMI</span><span>'+M.tot.q+' qatnov · '+nfm(M.tot.m3)+' m³ · '+M.tot.veh+' mashina</span></div>';
      box.innerHTML=h;
      try{var sc=document.getElementById('rpScope');if(sc&&typeof pmScopeBar==='function')sc.innerHTML=pmScopeBar();}catch(e){}
      var $=function(i){return document.getElementById(i);};
      $('rpDate').onchange=function(){RP.date=this.value||curDate();render();};$('rpPrev').onclick=function(){RP.date=__isoShift(curDate(),-1);render();};$('rpNext').onclick=function(){RP.date=__isoShift(curDate(),1);render();};$('rpToday').onclick=function(){RP.date=isoLocal(new Date());render();};
      $('rpPdf1').onclick=function(){sendPdf('tuman');};$('rpPdf2').onclick=function(){sendPdf('dxsh');};$('rpTg').onclick=function(){sendText(null);};
    }catch(e){try{console.warn('rp',e);}catch(x){}}
  }
  document.addEventListener('toggle',function(e){
    var d=e.target;if(!d||!d.matches||!d.closest||!d.closest('#rpBox'))return;var k=d.getAttribute('data-k');if(!k)return;RP.open[k]=d.open;
    if(!d.open)return;var body=d.querySelector(':scope > .rp-body');if(!body||body.innerHTML.trim())return;var lz=body.getAttribute('data-lazy')||'';
    if(lz.indexOf('d:')===0){var dd=RP.idx['d:'+lz.slice(2)];if(dd)body.innerHTML=distBody(dd);}
    else if(lz.indexOf('x:')===0){var o=RP.idx['x:'+lz.slice(2)];if(o)body.innerHTML=dxBody(o.d,o.x);}
    else if(lz.indexOf('v:')===0){var v=RP.idx['v:'+lz.slice(2)];if(v)body.innerHTML=tripsHtml(v);}
  },true);
  document.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('#rpBox button[data-act]');if(!b)return;var id=b.getAttribute('data-id'),a=b.getAttribute('data-act');if(a==='tgd')sendText(id);else if(a==='pdfd')sendPdf('dist',id);});
  /* ---------- Telegram matni ---------- */
  function sentence(d){return '📍 <b>'+E(d.name)+'</b> chiqindi poligoniga <b>'+d.q+' qatnov</b> tashrif buyurdi — <b>'+nfm(d.m3)+' m³</b> chiqindi olib kirildi.';}
  function textsFor(M,dist){
    var out=[],head='📊 <b>'+E(ddmm(M.date))+' holatiga</b>\n«Çiqindi poligonlarini boşqariş direksiyasi» davlat muassasasi\nAndijon viloyat hududiy boshqarmasi\nPoligonlar bo\'yicha Texnik R.Boynazarov dan hisobot (00:00–23:59)';
    var list=dist?M.dists.filter(function(d){return d.id===dist;}):M.dists;
    if(!dist)out.push(head);else out.push(head);
    list.forEach(function(d){
      var cur=sentence(d)+'\n',pushed=false;
      d.dx.forEach(function(x){
        var lines=['🏢 <b>'+E(x.label)+'</b> — '+x.q+' qatnov · '+nfm(x.m3)+' m³'+(x.foreign?' (boshqa tuman DXSH)':'')].concat(x.veh.map(function(v){return '   '+E(v.plate)+' — '+v.q+' qatnov · '+nfm(v.m3)+' m³ ('+nfm(v.m3e)+' m³/reys)';}));
        var blk='<blockquote expandable>'+lines.join('\n')+'</blockquote>';
        if(blk.length>3300){blk='<blockquote expandable>'+lines.slice(0,28).join('\n')+'\n… yana '+(lines.length-28)+' ta mashina (dasturda to\'liq)</blockquote>';}
        if((cur+blk).length>3300){out.push(cur);cur=sentence(d)+' (davomi)\n';}
        cur+=blk+'\n';
      });
      out.push(cur);
    });
    if(!dist){out.push('🧮 <b>JAMI '+E(ddmm(M.date))+' bo\'yicha</b>\n'+M.dists.map(function(d){return '• '+E(d.name)+': '+d.q+' qatnov · '+nfm(d.m3)+' m³';}).join('\n')+'\n\n<b>Jami: '+M.tot.q+' qatnov, '+nfm(M.tot.m3)+' m³</b> ('+M.tot.veh+' mashina, '+M.tot.dx+' DXSH)\nQayta kirishlar ('+M.gap+' daq. ichida) hisobga olinmagan: '+M.reent+' ta.'+(M.unkQ?'\n⚠️ m³ aniqlanmagan: '+M.unkQ+' qatnov.':''));}
    return out;
  }
  async function sendText(dist){
    if(RP.busy)return;var M=build(curDate());if(!M.dists.length){setMsg('Bu kun uchun ma\'lumot yo\'q — avval Wialon\'dan yangilang.',true);return;}
    RP.busy=true;var msgs=textsFor(M,dist||null),cv=window.__pgCyrHtml||function(x){return x;};
    try{
      var tok=await window.__fbToken();
      for(var i=0;i<msgs.length;i++){
        setMsg('⏳ Telegramga yuborilmoqda: '+(i+1)+' / '+msgs.length+'…');
        var r=await fetch(WKu()+'/notify',{method:'POST',headers:{Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:JSON.stringify({text:cv(msgs[i])})}),j={};try{j=await r.json();}catch(e){}
        if(!(j.ok&&r.ok))throw new Error((j.error||('Server javobi: '+r.status))+(i?' ('+i+' ta xabar yuborildi)':''));
        await new Promise(function(res){setTimeout(res,450);});
      }
      setMsg('✅ Telegramga yuborildi ('+msgs.length+' ta xabar)');
    }catch(e){setMsg('❌ '+(e.message||e),true);}
    RP.busy=false;
  }
  /* ---------- A4 PDF ---------- */
  var FNT="font-family:'Segoe UI',Arial,Helvetica,sans-serif;color:#0f172a;";
  function nowS(){var d=new Date();return z2(d.getDate())+'.'+z2(d.getMonth()+1)+'.'+d.getFullYear()+' '+z2(d.getHours())+':'+z2(d.getMinutes());}
  function tile(l,b,s,c){return '<div style="flex:1;min-width:0;border:1.5px solid '+(c||'#cbd5e1')+';border-radius:12px;padding:8px 12px;background:#fff"><div style="font-size:9.5px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:#64748b">'+l+'</div><div style="font-size:23px;font-weight:800;line-height:1.15;margin-top:3px">'+b+'</div><div style="font-size:10.5px;color:#475569;margin-top:2px;min-height:12px">'+(s||'')+'</div></div>';}
  function pageWrap(inner,i,n){return '<div style="'+FNT+'width:794px;height:1123px;box-sizing:border-box;padding:28px 40px 18px;background:#fff;display:flex;flex-direction:column;overflow:hidden">'+inner+'<div style="margin-top:auto;display:flex;justify-content:space-between;gap:12px;border-top:1px solid #cbd5e1;padding-top:6px;font-size:9.5px;color:#64748b"><span>Manba: Wialon GPS (Poligon nazorat tizimi). Qayta kirishlar ('+(RP.model?RP.model.gap:15)+' daq. ichida) hisobga olinmagan. Yaratildi: '+nowS()+'</span><span style="white-space:nowrap">'+i+' / '+n+'</span></div></div>';}
  function titleBlock(kick,title,M){return '<div style="margin:4px 0 12px"><div style="font-size:10.5px;font-weight:800;letter-spacing:.16em;color:#0e7c6b">'+E(kick)+'</div><div style="font-size:25px;font-weight:800;line-height:1.15;margin-top:2px">'+E(title)+'</div><div style="font-size:13px;color:#475569;margin-top:3px"><b>'+E(ddmm(M.date))+'</b> holatiga · 00:00–23:59 · Poligonlar bo\'yicha Texnik R.Boynazarov dan hisobot</div></div>';}
  function kpiRow(M){return '<div style="display:flex;gap:10px;margin-bottom:12px">'+tile('Jami qatnov',String(M.tot.q),'poligonlarga kirgan','#2563eb')+tile('Jami chiqindi',nfm(M.tot.m3)+' m³','olib kirilgan','#0e7c6b')+tile('Mashina',String(M.tot.veh),'noyob texnika','#7c3aed')+tile('DXSH',String(M.tot.dx),'tashkilot','#ea580c')+'</div>';}
  function qrBlock(qr){
    var img=(qr&&qr.img)?'<img src="'+qr.img+'" style="width:92px;height:92px;display:block">':'<div style="width:92px;height:92px;border:1px dashed #94a3b8;font-size:9px;color:#64748b;display:flex;align-items:center;justify-content:center;text-align:center">QR yaratilmadi</div>';
    return '<div style="display:flex;justify-content:space-between;align-items:center;gap:16px;margin-top:10px;border-top:1.5px solid #0f172a;padding-top:10px"><div style="font-size:11px;color:#475569;line-height:1.5;max-width:360px">Sana: <b>'+E(RP.model?ddmm(RP.model.date):'')+'</b><br>Elektron imzo (QR). Hujjat haqiqiyligini tekshirish uchun telefon kamerasi bilan skanerlang.'+((qr&&qr.no)?'<br>Hujjat №: <b>'+E(qr.no)+'</b>':'')+'</div><div style="text-align:center"><div style="font-size:12.5px;font-weight:800">Poligonlar bo\'yicha Texnik</div><div style="font-size:17px;font-weight:900">R.Boynazarov</div></div>'+img+'</div>';
  }
  async function makeQr(kind,title,M,cols,rows){
    var lt=window.__pgCyrHtmlAs||function(x){return x;};
    function side(mode){var f=function(s){return lt(s,mode);};return {h:f('Hujjat tasdiqlandi'),title:f(title),sub:f('Chiqindi poligonlarini boshqarish direksiyasi · Andijon viloyat hududiy boshqarmasi'),noLab:f('Hujjat №'),meta:[[f('Hisobot sanasi'),ddmm(M.date)+' (00:00–23:59)'],[f('Chiqarilgan'),nowS()],[f('Imzolagan'),f('Poligonlar bo\'yicha texnik')+' '+f('R.Boynazarov')]],totals:[[f('Jami qatnov'),String(M.tot.q)],[f('Jami m³'),nfm(M.tot.m3)],[f('Mashina'),String(M.tot.veh)],[f('DXSH'),String(M.tot.dx)]],cols:cols.map(f),rows:rows.map(function(r){return [f(r[0])].concat(r.slice(1).map(String));}),note:f('Raqamlar «Poligon nazorat» tizimidagi Wialon GPS ma\'lumotlaridan hisoblangan; qayta kirishlar hisobga olinmagan.')};}
    var meta={kind:kind,title:title,date:ddmm(M.date),pw:true,L:{lat:side('new'),cyr:side('cyr')}};
    try{return await window.__pgB.qrSign(meta);}catch(e){return {err:String(e.message||e)};}
  }
  function pageTuman(M,qr){
    var mx=M.dists.length?M.dists[0].q:1,n=M.dists.length,rowH=n>16?22:(n>12?26:30);
    var rows=M.dists.map(function(d,i){var pct=Math.max(2,Math.round(d.q/mx*100));return '<tr style="height:'+rowH+'px"><td style="'+TD+'">'+(i+1)+'</td><td style="'+TD+';text-align:left;font-weight:700">'+E(d.name)+'</td><td style="'+TD+';font-weight:800">'+d.q+'</td><td style="'+TD+';font-weight:800;color:#0e7c6b">'+nfm(d.m3)+'</td><td style="'+TD+'">'+d.vehN+'</td><td style="'+TD+';text-align:left"><div style="height:9px;background:#e2e8f0;border-radius:5px;overflow:hidden"><div style="height:100%;width:'+pct+'%;background:linear-gradient(90deg,#19d3c1,#2563eb)"></div></div></td></tr>';}).join('');
    var h=window.__pgB.LH(true)+titleBlock('POLIGONLAR KUNLIK NAZORATI · TUMAN KESIMI','Poligonlarga kirgan qatnovlar',M)+kpiRow(M);
    h+='<table style="width:100%;border-collapse:collapse;table-layout:fixed"><colgroup><col style="width:30px"><col style="width:230px"><col style="width:80px"><col style="width:92px"><col style="width:76px"><col></colgroup><thead><tr><th style="'+TH+'">№</th><th style="'+TH+'">Tuman (chiqindi poligoni)</th><th style="'+TH+'">Qatnov</th><th style="'+TH+'">m³</th><th style="'+TH+'">Mashina</th><th style="'+TH+'">Ulushi</th></tr></thead><tbody>'+rows+'<tr style="height:34px"><td style="'+TD+';background:#0f172a;color:#fff;font-weight:800" colspan="2">JAMI</td><td style="'+TD+';background:#0f172a;color:#fff;font-size:14px;font-weight:800">'+M.tot.q+'</td><td style="'+TD+';background:#0f172a;color:#fff;font-size:14px;font-weight:800">'+nfm(M.tot.m3)+'</td><td style="'+TD+';background:#0f172a;color:#fff;font-weight:800">'+M.tot.veh+'</td><td style="'+TD+';background:#0f172a"></td></tr></tbody></table>';
    h+='<div style="font-size:10.5px;color:#475569;margin-top:8px;line-height:1.55">m³ — har bir qatnov uchun mashinaning rasmiy sig\'imi bo\'yicha hisoblangan. Manba: Wialon GPS (geozona bo\'yicha). Qayta kirishlar ('+M.gap+' daq.) hisobga olinmagan: <b>'+M.reent+' ta</b>.'+(M.excl?' Assenizator/poligon texnikasi qatnovi emas: '+M.excl+' ta.':'')+(M.unkQ?' <b style="color:#b45309">m³ aniqlanmagan: '+M.unkQ+' qatnov.</b>':'')+'</div>';
    return h+'<div style="flex:1"></div>'+qrBlock(qr);
  }
  var TH='border:1px solid #cbd5e1;background:#eef2f7;padding:5px 6px;font-weight:700;text-align:center;font-size:10.5px',TD='border:1px solid #cbd5e1;padding:3px 7px;text-align:center;vertical-align:middle;font-size:11.5px';
  function dxshChunks(M){
    var blocks=M.dists.map(function(d){return {d:d,l:1+d.dx.length+0.4};}),pages=[],cur=[],used=0;
    function cap(){return pages.length===0?74:104;}
    blocks.forEach(function(b){if(used+b.l>cap()&&cur.length){pages.push(cur);cur=[];used=0;}cur.push(b);used+=b.l;});
    if(cur.length)pages.push(cur);return pages;
  }
  function pageDxsh(M,qr,blocks,pi,isLast){
    var first=(pi===0),tl=blocks.reduce(function(s,b){return s+b.d.dx.length+1;},0),avail=first?540:900;
    var ovh=Math.ceil(blocks.length/2)*11,per=Math.max(13,Math.min(22,Math.floor((avail-ovh)/Math.max(1,Math.ceil(tl/2))))),fs=Math.max(8,per-7.5);
    var colA=[],colB=[],la=0,half=tl/2;blocks.forEach(function(b){var n=b.d.dx.length+1;if(la<half){colA.push(b);la+=n;}else{colB.push(b);}});
    function col(bl){return bl.map(function(b){var d=b.d;return '<div style="margin-bottom:8px;border:1px solid #cbd5e1;border-radius:9px;overflow:hidden"><div style="display:flex;justify-content:space-between;background:#0f172a;color:#fff;padding:3px 9px;font-weight:800;font-size:'+(fs+1.5)+'px;line-height:'+per+'px"><span>📍 '+E(d.name)+'</span><span>'+d.q+' · '+nfm(d.m3)+' m³</span></div>'+d.dx.map(function(x,i){return '<div style="display:flex;justify-content:space-between;gap:8px;padding:0 9px;font-size:'+fs+'px;line-height:'+per+'px;'+(i%2?'background:#f8fafc;':'')+'border-top:1px solid #eef2f7"><span style="min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">'+E(x.label)+(x.foreign?' *':'')+'</span><span style="white-space:nowrap;font-weight:700">'+x.q+' · <span style="color:#0e7c6b">'+nfm(x.m3)+' m³</span></span></div>';}).join('')+'</div>';}).join('');}
    var h=first?(window.__pgB.LH(true)+titleBlock('POLIGONLAR KUNLIK NAZORATI · DXSH KESIMI','Poligonlarga kirgan DXSH lar',M)+kpiRow(M)):'<div style="font-size:12px;margin:0 0 8px"><b>DXSH kesimi</b> — davomi ('+E(ddmm(M.date))+')</div>';
    h+='<div style="display:flex;gap:12px;align-items:flex-start"><div style="flex:1;min-width:0">'+col(colA)+'</div><div style="flex:1;min-width:0">'+col(colB)+'</div></div>';
    if(isLast){
      h+='<div style="display:flex;justify-content:space-between;background:#0f172a;color:#fff;border-radius:10px;padding:7px 14px;margin-top:6px;font-weight:800;font-size:14px"><span>JAMI</span><span>'+M.tot.q+' qatnov · '+nfm(M.tot.m3)+' m³ · '+M.tot.dx+' DXSH · '+M.tot.veh+' mashina</span></div>';
      h+='<div style="font-size:10px;color:#475569;margin-top:5px">Har qatorda: DXSH — qatnov · m³. * — boshqa tumanning DXSH i shu tuman poligoniga olib kirgan. Qayta kirishlar hisobga olinmagan: <b>'+M.reent+' ta</b>.'+(M.unkQ?' <b style="color:#b45309">m³ aniqlanmagan: '+M.unkQ+' qatnov.</b>':'')+'</div>';
      h+='<div style="flex:1"></div>'+qrBlock(qr);
    }
    return h;
  }
  function pagesDist(M,d,qr){
    var pages=[],cur=[],used=0;
    function LN(){return pages.length===0?42:52;}
    function flush(){if(cur.length){pages.push(cur);cur=[];used=0;}}
    d.dx.forEach(function(x){
      var need=2+x.veh.length;if(used+need>LN()&&cur.length)flush();
      var vs=x.veh.slice(),first=true;
      while(vs.length){var room=LN()-used-2;if(room<3){flush();room=LN()-2;}var take=vs.splice(0,Math.max(3,room));cur.push({x:x,veh:take,cont:!first});used+=2+take.length;first=false;if(vs.length)flush();}
    });flush();return pages;
  }
  function pageDistHtml(M,d,chunks,qr,isLast,pi){
    var h=(pi===0?window.__pgB.LH(true)+titleBlock('POLIGON · '+d.name.toUpperCase(),d.name+' — DXSH va mashinalar',M)+'<div style="display:flex;gap:10px;margin-bottom:10px">'+tile('Qatnov',String(d.q),'poligonga kirgan','#2563eb')+tile('Chiqindi',nfm(d.m3)+' m³','olib kirilgan','#0e7c6b')+tile('Mashina',String(d.vehN),'noyob texnika','#7c3aed')+tile('DXSH',String(d.dx.length),'tashkilot','#ea580c')+'</div>':'<div style="font-size:12px;margin:0 0 6px"><b>'+E(d.name)+'</b> — davomi ('+E(ddmm(M.date))+')</div>');
    chunks.forEach(function(c){var x=c.x;
      h+='<div style="margin-bottom:8px;border:1px solid #cbd5e1;border-radius:9px;overflow:hidden"><div style="display:flex;justify-content:space-between;background:#0f172a;color:#fff;padding:4px 10px;font-weight:800;font-size:12px"><span>🏢 '+E(x.label)+(x.foreign?' <span style="font-weight:600;opacity:.85">(boshqa tuman DXSH)</span>':'')+(c.cont?' — davomi':'')+'</span><span>'+x.q+' qatnov · '+nfm(x.m3)+' m³</span></div><table style="width:100%;border-collapse:collapse;table-layout:fixed"><colgroup><col><col style="width:80px"><col style="width:80px"><col style="width:90px"></col></colgroup><thead><tr><th style="'+TH+';text-align:left">Davlat raqami</th><th style="'+TH+'">m³ / reys</th><th style="'+TH+'">Qatnov</th><th style="'+TH+'">Jami m³</th></tr></thead><tbody>'+c.veh.map(function(v){return '<tr style="height:19px"><td style="'+TD+';text-align:left;font-weight:700;padding:1px 7px">'+E(v.plate)+'</td><td style="'+TD+';padding:1px 7px">'+nfm(v.m3e)+'</td><td style="'+TD+';padding:1px 7px;font-weight:800">'+v.q+'</td><td style="'+TD+';padding:1px 7px;color:#0e7c6b;font-weight:800">'+nfm(v.m3)+'</td></tr>';}).join('')+'</tbody></table></div>';});
    if(isLast)h+='<div style="display:flex;justify-content:space-between;background:#0f172a;color:#fff;border-radius:10px;padding:7px 14px;font-weight:800;font-size:13.5px"><span>JAMI — '+E(d.name)+'</span><span>'+d.q+' qatnov · '+nfm(d.m3)+' m³</span></div><div style="flex:1"></div>'+qrBlock(qr);
    return h;
  }
  async function sendPdf(kind,distId){
    if(RP.busy)return;var M=build(curDate());RP.model=M;
    if(!M.dists.length){setMsg('Bu kun uchun ma\'lumot yo\'q — avval Wialon\'dan yangilang.',true);return;}
    if(!window.__pgB||!window.__pgMakePdf||!window.__tgPost){setMsg('Bildirgi moduli yuklanmagan — sahifani yangilang (Ctrl+F5).',true);return;}
    RP.busy=true;
    try{
      setMsg('⏳ PDF tayyorlanmoqda…');var pages=[],title,cap,fname,qr;
      if(kind==='tuman'){
        title='Poligonlarga kirgan qatnovlar — tuman kesimi';qr=await makeQr('rahbar-tuman',title,M,['Tuman','Qatnov','m³'],M.dists.map(function(d){return [d.name,d.q,nfm(d.m3)];}));
        pages.push({w:794,h:1123,html:pageWrap(pageTuman(M,qr),1,1)});
        cap='<b>📄 Poligonlarga kirgan qatnovlar — tuman kesimi</b>\n'+E(ddmm(M.date))+' holatiga · jami <b>'+M.tot.q+' qatnov</b> · <b>'+nfm(M.tot.m3)+' m³</b>';fname='Tuman_kesimi_'+M.date+'.pdf';
      }else if(kind==='dxsh'){
        title='Poligonlarga kirgan DXSH lar — DXSH kesimi';var rr=[];M.dists.forEach(function(d){d.dx.forEach(function(x){rr.push([d.name+' — '+x.label,x.q,nfm(x.m3)]);});});
        qr=await makeQr('rahbar-dxsh',title,M,['Tuman — DXSH','Qatnov','m³'],rr.slice(0,60));
        var dch=dxshChunks(M);dch.forEach(function(bl,i){pages.push({w:794,h:1123,html:pageWrap(pageDxsh(M,qr,bl,i,i===dch.length-1),i+1,dch.length)});});
        cap='<b>📄 Poligonlarga kirgan DXSH lar — DXSH kesimi</b>\n'+E(ddmm(M.date))+' holatiga · jami <b>'+M.tot.q+' qatnov</b> · <b>'+nfm(M.tot.m3)+' m³</b> · '+M.tot.dx+' DXSH';fname='DXSH_kesimi_'+M.date+'.pdf';
      }else{
        var d=M.dists.filter(function(z){return z.id===distId;})[0];if(!d)throw new Error('Tuman topilmadi');
        title=d.name+' — DXSH va mashinalar';qr=await makeQr('rahbar-tuman1',title,M,['DXSH','Qatnov','m³'],d.dx.map(function(x){return [x.label,x.q,nfm(x.m3)];}));
        var chunks=pagesDist(M,d,qr);chunks.forEach(function(c,i){pages.push({w:794,h:1123,html:pageWrap(pageDistHtml(M,d,c,qr,i===chunks.length-1,i),i+1,chunks.length)});});
        cap='<b>📄 '+E(d.name)+' — DXSH va mashinalar</b>\n'+E(ddmm(M.date))+' holatiga · <b>'+d.q+' qatnov</b> · <b>'+nfm(d.m3)+' m³</b>';fname='Poligon_'+String(d.id).replace(/[^A-Za-z0-9]+/g,'')+'_'+M.date+'.pdf';
      }
      setMsg('⏳ A4 PDF yasalmoqda ('+pages.length+' varaq)…');
      var blob=await window.__pgMakePdf(pages,'Rahbar hisoboti');
      await window.__tgPost({blob:blob,name:fname,doc:true,w:0,h:0},cap);
      setMsg('✅ Telegramga yuborildi: '+fname+(qr&&qr.err?' (QR yaratilmadi: '+qr.err+')':''),!!(qr&&qr.err));
    }catch(e){setMsg('❌ '+(e.message||e),true);}
    RP.busy=false;
  }
  window.__pgRpRender=render;
  window.__pgRp={build:build,render:render,textsFor:textsFor,sendPdf:sendPdf,sendText:sendText,state:RP,pageTuman:pageTuman,pageDxsh:pageDxsh,dxshChunks:dxshChunks,pagesDist:pagesDist,pageDistHtml:pageDistHtml,pageWrap:pageWrap};
})();
