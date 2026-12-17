
(function(){
'use strict';
if(window.__pgTot) return;
/* ===== JAMI QATNOV VA m³ — daftar, GPS, DXSH, Solishtirish, Oylik svod =====
   m³ texnikalar ro'yxatidan (Texnikalar ro'yxati / Mashinalar) olinadi. Ro'yxatda hajmi
   yo'q mashinalar ham sanaladi, lekin «hajmi noma'lum» deb alohida ko'rsatiladi.
   Hisob-kitob «📅 Oylik svod» va «⚖️ Solishtirish» bilan BIR XIL manbadan (compareDataForDate). */
function $(id){return document.getElementById(id);}
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function nf(n){n=Math.round((+n||0)*10)/10;var p=String(Math.abs(n)).split('.');p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,' ');return (n<0?'−':'')+p.join(',');}
function segOff(pid,key){var p=$(pid);if(!p)return false;var on=p.getAttribute('data-pmseg-on');if(!on){try{on=localStorage.getItem('pgSeg_'+pid);}catch(e){}}if(!on)on=({'p-gps':'list','p-daftar':'daftar','p-sol':'xulosa'})[pid]||'';return !!on&&on!==key;}
var RV={r:null,t:0,v:''};
function rev(){var r=window.__dbRev||0,n=Date.now();if(RV.r===r&&n-RV.t<800)return RV.v;RV.r=r;RV.t=n;RV.v=r+'|'+((DB.meta&&DB.meta.gpsMergeGap)!=null?DB.meta.gpsMergeGap:15)+'|'+Object.keys(DB.vehicles||{}).length+'|'+((DB.masterList||[]).length);return RV.v;} /* v6: har qatorda qayta sanalmaydi */
var M3={k:null,f:null};
function m3of(p){
  var k=rev();
  if(M3.k!==k||!M3.f){M3.k=k;try{M3.f=svodM3Index();}catch(e){M3.f=function(){return 0;};}}
  return +M3.f(p)||0;
}
function dxName(plate,dist,dxshId){
  if(dxshId){var mj=(DB.mchj||[]).find(function(m){return m.id===dxshId;});if(mj&&mj.name)return mj.name;}
  try{var m=mchjForPlate(plate,dist||null);if(m&&m.name)return m.name;}catch(e){}
  return "DXSH aniqlanmadi";
}
function dn(id){if(!id||id==='_')return "❓ Tumani aniqlanmagan";try{return distName(id);}catch(e){return id;}}
function unkLine(set,n){
  var a=Array.from(set||[]);if(!a.length)return '';
  return '<span class="pgt-unk" title="'+E(a.join(', '))+'">⚠️ hajmi noma\'lum: '+n+' ta qatnov ('+a.length+' ta mashina: '+E(a.slice(0,6).join(', '))+(a.length>6?' …':'')+')</span>';
}

/* v8.11: mashina kaliti — raqami bir xil, HARFLARI boshqa mashinalar (60 485 FBA / 60 485 UAA) hech qachon birlashmaydi.
   Harfsiz yozuv ("485") faqat shu raqam ostida bitta harf varianti bo'lsa o'shanga qo'shiladi, aks holda alohida ("485|?"). */
function vKeyer(plates){var L={};try{L=buildLettersByCkey(plates||[]);}catch(e){}
  return function(p){var k='';try{k=vehicleGroupKey(p,L);}catch(e){}if(!k){try{k=ckey(p)+'|'+(plateLetters(p)||'');}catch(e){k=String(p||'');}}return k;};}
var VKD={k:'',v:{}};
function dayKeyer(date,dist,extra){
  var ck=(window.__dbRev||0)+'|'+date;if(VKD.k!==ck){VKD={k:ck,v:{}};}
  var kk=dist+'|'+(extra||[]).join(',');if(VKD.v[kk])return VKD.v[kk];
  var pl=(((DB.journal[date]||{})[dist])||[]).map(function(r){return r.plate;});
  try{(mergedGpsForDay(date)||[]).forEach(function(r){if(distForGeo(r.geozone)===dist)pl.push(r.plate);});}catch(e){}
  return VKD.v[kk]=vKeyer(pl.concat(extra||[]));
}
/* ---------- 1) KUNLIK DAFTAR: jadval tagida JAMI ---------- */
function daftarFoot(){
  var tb=$('journalTbl');if(!tb||typeof CUR==='undefined')return;
  var old=tb.querySelector('tfoot.pg-tot');if(old)old.remove();
  var all=CUR.dDist==='__all',items=[];
  try{
    if(all)Object.keys(jDay()||{}).forEach(function(d){(jDay()[d]||[]).forEach(function(r){items.push({r:r,d:d});});});
    else (jList(CUR.dDist)||[]).forEach(function(r){items.push({r:r,d:CUR.dDist});});
  }catch(e){return;}
  if(!items.length){var bx=$('pgDfDx');if(bx)bx.innerHTML='';return;}
  var wM=0,lM=0,unk=new Set(),nk=0,veh=new Set(),dx={};
  items.forEach(function(x){
    var w=+x.r.m3||0,l=m3of(x.r.plate);wM+=w;lM+=(l||w);
    if(!l){unk.add(x.r.plate);nk++;}
    var vk=dayKeyer(CUR.date,x.d)(x.r.plate);veh.add(x.d+'#'+vk);
    var k=dxName(x.r.plate,x.d,x.r.dxshId),o=dx[k]=dx[k]||{n:0,m:0,v:new Set()};
    o.n++;o.m+=w;o.v.add(x.d+'#'+vk);
  });
  var nCol=all?8:6,before=all?4:3,after=nCol-before-1;
  var diff=Math.round((lM-wM)*10)/10;
  var h='<tfoot class="pg-tot"><tr class="pgt-row"><td colspan="'+before+'"><b>Σ JAMI: '+nf(items.length)+' ta qatnov</b> · '+veh.size+' ta mashina</td>'
    +'<td class="num"><b>'+nf(wM)+' m³</b></td>'
    +'<td colspan="'+after+'" class="pgt-note">'+(diff?'texnikalar ro\'yxati bo\'yicha: <b>'+nf(lM)+' m³</b>':(nk?'':'✅ texnikalar ro\'yxatidagi hajm bilan mos'))+(nk?(diff?' · ':'')+unkLine(unk,nk):'')+'</td></tr>';
  var keys=Object.keys(dx).sort(function(a,b){return dx[b].n-dx[a].n;});
  h+='<tr class="pgt-row2"><td colspan="'+nCol+'"><span class="pgt-lbl">🏢 DXSH kesimida:</span> '+keys.map(function(k){var o=dx[k];return '<span class="pgt-chip"><b>'+E(k)+'</b> '+o.n+' qatnov · '+nf(o.m)+' m³ · '+o.v.size+' mashina</span>';}).join(' ')+'</td></tr></tfoot>';
  tb.insertAdjacentHTML('beforeend',h);
  try{dfDxCard(items,all);}catch(e){try{console.warn('dfDxCard',e);}catch(_){}}
}
/* v8.8: tuman ichida DXSH kesimidagi jami — daftar jadvali TEPASIDA (kiritilgan zahoti yangilanadi) */
var DFDX_OPEN={},DFDX_LAST=null;
function dfDxGps(date,dist,cache){
  if(cache[dist])return cache[dist];var m={},rows=[];
  try{rows=compareDataForDate(date,dist,true)||[];}catch(e){}
  var K=dayKeyer(date,dist,rows.map(function(r){return r.plate;}));
  rows.forEach(function(r){var k=K(r.plate),o=m[k]=m[k]||{g:0,j:0,plate:r.plate};o.g+=(+r.gCnt||0);o.j+=(+r.jCnt||0);});
  m.__K=K;return cache[dist]=m;
}
function dfDxVeh(o,all){
  var date=CUR.date,cache={},gm=dfDxGps(date,o.d,cache),K=gm.__K,L=[],seen={},pv={};
  Object.keys(o.pv).forEach(function(pk){var v=o.pv[pk];v.rows.forEach(function(r){var k=K(r.plate),q=pv[k]=pv[k]||{plate:'',n:0,m:0};if(!q.plate||(/[A-Z]/i.test(r.plate)&&String(r.plate).length>String(q.plate).length))q.plate=r.plate;q.n++;q.m+=(+r.m3||0);});});
  Object.keys(pv).forEach(function(pk){var v=pv[pk],x=gm[pk],g=x?x.g:0;
    seen[pk]=1;L.push({plate:(x&&/[A-Z]/i.test(x.plate)&&!/[A-Z]/i.test(v.plate))?x.plate:v.plate,n:v.n,m:v.m,g:g,gps:!!x});});
  Object.keys(gm).forEach(function(pk){if(pk==='__K')return;var x=gm[pk];if(seen[pk]||!(x.g>0)||x.j>0)return;
    if(dxName(x.plate,o.d,'')!==o.nm)return;L.push({plate:x.plate,n:0,m:0,g:x.g,gps:true});});
  L.sort(function(a,b){return (b.n-b.g)-(a.n-a.g)||b.n-a.n||String(a.plate).localeCompare(String(b.plate));});
  return L;
}
function dfDxSub(o,all){
  var L=dfDxVeh(o,all),gc='display:grid;grid-template-columns:minmax(76px,1fr) 38px 40px 34px minmax(64px,auto);gap:4px;align-items:center;padding:4px 4px;border-bottom:1px dashed rgba(127,127,127,.2);font-size:12.5px',r='text-align:right;white-space:nowrap';
  var add=0,miss=0;
  var rows=L.map(function(v){var d=v.n-v.g,st,c;
    if(v.n===0){st='yozilmagan';c='#c0392b';miss+=v.g;}
    else if(!v.gps||v.g===0){st='GPS yo\'q';c='#c0392b';add+=v.n;}
    else if(d>0){st='GPS dan +'+d+' ortiq';c='#b9770e';add+=d;}
    else if(d<0){st='daftarda kam −'+(-d);c='#c0392b';miss+=-d;}
    else{st='✓ mos';c='#1e8449';}
    return '<div style="'+gc+'"><b style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+E(v.plate)+'</b><b style="'+r+'">'+nf(v.n)+'</b><span style="'+r+'">'+nf(v.m)+'</span><span style="'+r+'">'+(v.gps?nf(v.g):'—')+'</span><span style="text-align:right;font-weight:600;font-size:12px;line-height:1.2;color:'+c+'">'+st+'</span></div>';}).join('');
  return '<div style="margin:2px 0 8px 6px;padding:4px 6px;border-left:3px solid rgba(52,152,219,.55);background:rgba(127,127,127,.06);border-radius:4px">'
   +'<div style="'+gc+';font-weight:700;opacity:.75;font-size:11.5px"><span>Raqam</span><span style="'+r+'">Daftar</span><span style="'+r+'">m³</span><span style="'+r+'">GPS</span><span style="text-align:right">Holat</span></div>'+rows
   +'<div style="font-size:11.5px;opacity:.8;padding:4px 2px 0">'+L.length+' ta mashina'+(add?' · GPS tasdiqlamagan: <b>'+nf(add)+'</b> reys':'')+(miss?' · daftarga yozilmagan: <b>'+nf(miss)+'</b> reys':'')+'</div></div>';
}
function dfDxCard(items,all){
  DFDX_LAST=[items,all];
  var tb=$('journalTbl'),wrap=tb&&tb.parentElement;if(!wrap)return;
  var box=$('pgDfDx');if(!box){box=document.createElement('div');box.id='pgDfDx';box.style.cssText='margin:0 0 10px';wrap.parentNode.insertBefore(box,wrap);
    box.addEventListener('click',function(ev){var t=ev.target.closest&&ev.target.closest('[data-dfdx]');if(!t)return;var k=t.getAttribute('data-dfdx');if(DFDX_OPEN[k])delete DFDX_OPEN[k];else DFDX_OPEN[k]=1;if(DFDX_LAST)dfDxCard(DFDX_LAST[0],DFDX_LAST[1]);});
    box.addEventListener('keydown',function(ev){if(ev.key!=='Enter'&&ev.key!==' ')return;var t=ev.target.closest&&ev.target.closest('[data-dfdx]');if(!t)return;ev.preventDefault();t.click();});}
  if(!items.length){box.innerHTML='';return;}
  var dk=(CUR.date||'')+'|'+(all?'__all':CUR.dDist);if(DFDX_OPEN.__dk!==dk){DFDX_OPEN={__dk:dk};}
  var g={},T={n:0,m:0,v:new Set()};
  items.forEach(function(x){var nm=dxName(x.r.plate,x.d,x.r.dxshId),k=(all?x.d:'')+'|'+nm,o=g[k]=g[k]||{k:x.d+'|'+nm,d:x.d,nm:nm,n:0,m:0,v:new Set(),pv:{}},w=+x.r.m3||0,pk=dayKeyer(CUR.date,x.d)(x.r.plate);
    o.n++;o.m+=w;o.v.add(pk);T.n++;T.m+=w;T.v.add(x.d+'#'+pk);var pv=o.pv[pk]=o.pv[pk]||{plate:x.r.plate,n:0,m:0,rows:[]};pv.n++;pv.m+=w;pv.rows.push(x.r);});
  var L=Object.keys(g).map(function(k){return g[k];}).sort(function(a,b){return (all?dn(a.d).localeCompare(dn(b.d)):0)||(a.nm==='DXSH aniqlanmadi')-(b.nm==='DXSH aniqlanmadi')||b.n-a.n||a.nm.localeCompare(b.nm);});
  var open=true;try{open=localStorage.getItem('pgDfDxOff')!=='1';}catch(e){}
  var gc='display:grid;grid-template-columns:24px minmax(0,1fr) 54px 56px 58px;gap:6px;align-items:center;padding:5px 4px;border-bottom:1px solid rgba(127,127,127,.18);font-size:13px',r='text-align:right;white-space:nowrap';
  var rows=L.map(function(o,i){var op=!!DFDX_OPEN[o.k];return '<div data-dfdx="'+E(o.k)+'" role="button" tabindex="0" aria-expanded="'+op+'" title="Mashinalarni ko\'rish" style="'+gc+';cursor:pointer'+(op?';background:rgba(52,152,219,.10)':'')+'"><span style="opacity:.6;text-align:center">'+(i+1)+'</span><span style="min-width:0;overflow-wrap:anywhere"><span style="display:inline-block;width:14px;opacity:.7">'+(op?'▾':'▸')+'</span><b'+(o.nm==='DXSH aniqlanmadi'?' style="color:#c0392b"':' style="color:var(--accent,#2471a3);text-decoration:underline dotted;text-underline-offset:3px"')+'>'+E(o.nm)+'</b>'+(all?'<br><small style="opacity:.75;margin-left:14px">'+E(dn(o.d))+'</small>':'')+'</span><span style="'+r+'">'+o.v.size+'</span><b style="'+r+'">'+nf(o.n)+'</b><span style="'+r+'">'+nf(o.m)+'</span></div>'+(op?dfDxSub(o,all):'');}).join('');
  var dname=all?'barcha tumanlar':dn(CUR.dDist),dd=(CUR.date||'').split('-').reverse().join('.');
  box.innerHTML='<details class="card" '+(open?'open':'')+' style="padding:10px 12px;margin:0"><summary style="cursor:pointer;font-weight:700;font-size:14px">🏢 DXSH kesimida — '+E(dname)+' · '+E(dd)+' <span style="font-weight:400;font-size:12.5px;opacity:.8">('+L.length+' ta DXSH · '+nf(T.n)+' qatnov · '+nf(T.m)+' m³)</span></summary>'
   +'<div style="margin-top:8px"><div style="font-size:11.5px;opacity:.7;margin:0 0 4px">DXSH nomiga bosing — shu kuni uning mashinalari (daftar, m³, GPS) ochiladi.</div><div style="'+gc+';font-weight:700;opacity:.8;font-size:12px"><span style="text-align:center">№</span><span>DXSH</span><span style="'+r+'">Mashina</span><span style="'+r+'">Qatnov</span><span style="'+r+'">m³</span></div>'+rows
   +'<div style="'+gc+';font-weight:700;border-bottom:0"><span></span><span>Jami</span><span style="'+r+'">'+T.v.size+'</span><span style="'+r+'">'+nf(T.n)+'</span><span style="'+r+'">'+nf(T.m)+'</span></div></div></details>';
  var dt=box.firstChild;dt.addEventListener('toggle',function(){try{localStorage.setItem('pgDfDxOff',dt.open?'0':'1');}catch(e){}});
}

/* ---------- umumiy: kun/davr bo'yicha GPS · daftar · yozilmagan ---------- */
var AG=new Map();
function z(){return {g:0,gm:0,j:0,jm:0,u:0,um:0,x:0,nk:0};}
function agg(from,to,dist){
  dist=dist||'all';
  var key=rev()+'|'+from+'|'+to+'|'+dist;
  if(AG.has(key))return AG.get(key);
  var R={from:from,to:to,dist:dist,by:{},T:z(),unk:new Set(),days:0,ugpsN:0};
  var dates=[];try{dates=svodDates(from,to);}catch(e){}
  dates.forEach(function(date){
    var jd=DB.journal&&DB.journal[date],hasJ=!!jd&&Object.keys(jd).some(function(k){return (jd[k]||[]).length;});
    var hasG=((DB.gps&&DB.gps[date])||[]).length;
    if(!hasJ&&!hasG)return;
    R.days++;
    var rows=[];try{rows=compareDataForDate(date,dist,true)||[];}catch(e){rows=[];}
    rows.forEach(function(r){
      var m=m3of(r.plate),b=R.by[r.dist]||(R.by[r.dist]=z());
      [b,R.T].forEach(function(o){
        o.g+=r.gCnt;o.gm+=r.gCnt*m;o.j+=r.jCnt;o.jm+=(+r.jM3||0);
        if(r.status==='bad'){o.u+=r.gCnt-r.jCnt;o.um+=(r.gCnt-r.jCnt)*m;}
        else if(r.status==='warn'){o.x+=r.jCnt-r.gCnt;}
        if(!m&&r.gCnt)o.nk+=r.gCnt;
      });
      if(!m&&r.gCnt)R.unk.add(r.plate);
    });
    if(dist==='all'){try{mergedGpsForDay(date).forEach(function(r){if(!distForGeo(r.geozone))R.ugpsN++;});}catch(e){}}
  });
  if(AG.size>12)AG.delete(AG.keys().next().value);
  AG.set(key,R);
  return R;
}
function aggTable(R,opt){
  opt=opt||{};
  var ids=Object.keys(R.by).filter(function(k){var o=R.by[k];return o.g||o.j;}).sort(function(a,b){return dn(a).localeCompare(dn(b));});
  var cid=null;try{cid=pmCityId();}catch(e){}
  var scoped=!!opt.scope,inSc=function(id){try{return scoped?pmScopeOK(id):true;}catch(e){return true;}};
  var T=z();
  var h='<div class="pgt-tw"><table class="data pgt-t"><thead><tr><th>Tuman</th><th>GPS qatnov</th><th>GPS m³</th><th>Daftar qatnov</th><th>Daftar m³</th><th class="pgt-bad">Yozilmagan qatnov</th><th class="pgt-bad">Yozilmagan m³</th><th>GPS tasdiqlamagan (daftarda ko\'p)</th></tr></thead><tbody>';
  ids.forEach(function(id){
    var o=R.by[id],ok=inSc(id);
    if(ok)Object.keys(T).forEach(function(k){T[k]+=o[k];});
    h+='<tr'+(ok?'':' class="pgt-dim" title="Umumiy songa kirmaydi (hisob: '+E(opt.scopeLabel||'')+')"')+(opt.hl&&opt.hl===id?' class="pgt-hl"':'')+'><td data-label="Tuman"><b>'+E(dn(id))+'</b>'+(cid&&id===cid&&!ok?' <small>(alohida)</small>':'')+'</td><td data-label="GPS qatnov" class="num">'+nf(o.g)+'</td><td data-label="GPS m³" class="num">'+nf(o.gm)+'</td><td data-label="Daftar qatnov" class="num">'+nf(o.j)+'</td><td data-label="Daftar m³" class="num">'+nf(o.jm)+'</td><td data-label="Yozilmagan qatnov" class="num pgt-bad"><b>'+nf(o.u)+'</b></td><td data-label="Yozilmagan m³" class="num pgt-bad"><b>'+nf(o.um)+'</b></td><td data-label="GPS tasdiqlamagan" class="num">'+nf(o.x)+'</td></tr>';
  });
  if(!ids.length)h+='<tr><td colspan="8" style="text-align:center;opacity:.7;padding:14px">Bu davrda ma\'lumot yo\'q</td></tr>';
  h+='</tbody><tfoot><tr class="pgt-row"><td data-label="Tuman"><b>Σ JAMI'+(scoped&&opt.scopeLabel?' ('+E(opt.scopeLabel)+')':'')+'</b></td><td data-label="GPS qatnov" class="num"><b>'+nf(T.g)+'</b></td><td data-label="GPS m³" class="num"><b>'+nf(T.gm)+'</b></td><td data-label="Daftar qatnov" class="num"><b>'+nf(T.j)+'</b></td><td data-label="Daftar m³" class="num"><b>'+nf(T.jm)+'</b></td><td data-label="Yozilmagan qatnov" class="num pgt-bad"><b>'+nf(T.u)+'</b></td><td data-label="Yozilmagan m³" class="num pgt-bad"><b>'+nf(T.um)+'</b></td><td data-label="GPS tasdiqlamagan" class="num"><b>'+nf(T.x)+'</b></td></tr></tfoot></table></div>';
  return {html:h,T:T};
}
function kpis(T){
  var pct=T.g?Math.round(Math.min(T.j,T.g-T.u)*100/T.g):100;
  return '<div class="pgt-k">'
    +'<div class="pgt-kc"><span>🛰 GPS</span><b>'+nf(T.g)+'</b><small>qatnov · '+nf(T.gm)+' m³</small></div>'
    +'<div class="pgt-kc"><span>📓 Daftar</span><b>'+nf(T.j)+'</b><small>qatnov · '+nf(T.jm)+' m³</small></div>'
    +'<div class="pgt-kc pgt-kbad"><span>🔴 Yozilmagan</span><b>'+nf(T.u)+'</b><small>qatnov · '+nf(T.um)+' m³</small></div>'
    +'<div class="pgt-kc pgt-kok"><span>✅ Moslik</span><b>'+pct+'%</b><small>GPS qatnovlari daftarda</small></div></div>';
}
function card(id,seg,title,body){
  var c=$(id);
  if(!c){c=document.createElement('div');c.id=id;c.className='card pgt-card';if(seg)c.setAttribute('data-pmseg',seg);}
  c.innerHTML='<h3 class="pgt-h">'+title+'</h3>'+body;
  return c;
}
function monthOf(d){d=String(d||'');return d.slice(0,7);}
function monthRange(ym){var y=+ym.slice(0,4),m=+ym.slice(5,7);var last=new Date(y,m,0).getDate();return [ym+'-01',ym+'-'+('0'+last).slice(-2)];}
function mLabel(ym){try{return monthLabel(ym);}catch(e){return ym;}}
function fD(d){try{return fmtD(d);}catch(e){return d;}}

/* ---------- 2) GPS: ro'yxat tagida jami + tuman/DXSH kesimi ---------- */
function gpsPick(){
  var sc='ours';try{sc=pmScopeKey();}catch(e){}
  var cid=null;try{cid=pmCityId();}catch(e){}
  var inSc=function(d){if(sc==='all')return true;var city=!!(cid&&d===cid);return sc==='city'?city:!city;};
  return function(r){var d=distForGeo(r.geozone);return CUR.gDist==='all'?inSc(d||null):(CUR.gDist==='none'?!d:d===CUR.gDist);};
}
function gpsTotals(){
  var p=$('p-gps'),tb=$('gpsTbl');if(!p||!tb||typeof CUR==='undefined')return;
  var mg=[];try{mg=mergedGpsForDay(CUR.date)||[];}catch(e){}
  var pick=gpsPick(),vis=mg.filter(pick);
  var selDx=CUR.gDxsh||'',dxOf=function(r){var d=distForGeo(r.geozone);try{return mchjForPlate(r.plate,d)||null;}catch(e){return null;}};
  if(selDx)vis=vis.filter(function(r){var m=dxOf(r);return (m?m.id:'_none')===selDx;});
  var byD={},byX={},T={n:0,m:0,nk:0,v:new Set()},unk=new Set(),VK=vKeyer(vis.map(function(r){return r.plate;}));
  vis.forEach(function(r){
    var d=distForGeo(r.geozone)||'_',m=m3of(r.plate),x=dxOf(r),xk=x?x.id:'_none';
    var a=byD[d]=byD[d]||{n:0,m:0,nk:0,v:new Set()},b=byX[xk]=byX[xk]||{n:0,m:0,nk:0,v:new Set(),name:x?x.name:'DXSH aniqlanmadi',t:x&&x.tumanId?dn(x.tumanId):''};
    [a,b,T].forEach(function(o){o.n++;o.m+=m;o.v.add(VK(r.plate));if(!m)o.nk++;});
    if(!m)unk.add(r.plate);
  });
  var selName=CUR.gDist==='all'?(function(){try{return 'Hammasi ('+pmScopeLabel()+')';}catch(e){return 'Hammasi';}})():(CUR.gDist==='none'?'Tumani aniqlanmagan':dn(CUR.gDist));
  var head='<div class="pgt-sum"><div class="pgt-big"><b>'+nf(T.n)+'</b><span>ta qatnov</span></div><div class="pgt-big"><b>'+nf(T.m)+'</b><span>m³ (texnikalar ro\'yxati bo\'yicha)</span></div><div class="pgt-big"><b>'+T.v.size+'</b><span>ta mashina</span></div></div>'
    +(T.nk?'<div class="pgt-note">'+unkLine(unk,T.nk)+'</div>':'')
    +'<div class="hint" style="margin:6px 0">'+E(CUR.date)+' · tanlov: <b>'+E(selName)+'</b>'+(selDx?' · DXSH filtri bor':'')+' · qayta kirishlar birlashtirilgan (hisobga olingan qatnovlar)</div>';
  var rowsD=Object.keys(byD).sort(function(a,b){return byD[b].n-byD[a].n;});
  var rowsX=Object.keys(byX).sort(function(a,b){return byX[b].n-byX[a].n;});
  var tD='',tX='';
  if(rowsD.length>1||CUR.gDist==='all'){
    tD='<div class="pgt-sub">🏘 Tuman kesimida</div><div class="pgt-tw"><table class="data pgt-t"><thead><tr><th>Tuman</th><th>Qatnov</th><th>m³</th><th>Mashina</th></tr></thead><tbody>'
      +rowsD.map(function(k){var o=byD[k];return '<tr><td data-label="Tuman"><b>'+E(dn(k))+'</b></td><td data-label="Qatnov" class="num">'+nf(o.n)+'</td><td data-label="m³" class="num">'+nf(o.m)+(o.nk?' <small class="pgt-unk" title="hajmi noma\'lum qatnovlar">+'+o.nk+' ?</small>':'')+'</td><td data-label="Mashina" class="num">'+o.v.size+'</td></tr>';}).join('')
      +'</tbody><tfoot><tr class="pgt-row"><td><b>Σ JAMI</b></td><td class="num"><b>'+nf(T.n)+'</b></td><td class="num"><b>'+nf(T.m)+'</b></td><td class="num"><b>'+T.v.size+'</b></td></tr></tfoot></table></div>';
  }
  tX='<div class="pgt-tw"><table class="data pgt-t"><thead><tr><th>DXSH (tashkilot)</th><th>Tuman</th><th>Qatnov</th><th>m³</th><th>Mashina</th></tr></thead><tbody>'
    +rowsX.map(function(k){var o=byX[k];return '<tr><td data-label="DXSH"><b>'+(k==='_none'?'<span class="stat s-warn">DXSH aniqlanmadi</span>':E(o.name))+'</b></td><td data-label="Tuman">'+E(o.t)+'</td><td data-label="Qatnov" class="num">'+nf(o.n)+'</td><td data-label="m³" class="num">'+nf(o.m)+(o.nk?' <small class="pgt-unk" title="hajmi noma\'lum qatnovlar">+'+o.nk+' ?</small>':'')+'</td><td data-label="Mashina" class="num">'+o.v.size+'</td></tr>';}).join('')
    +'</tbody><tfoot><tr class="pgt-row"><td colspan="2"><b>Σ JAMI</b></td><td class="num"><b>'+nf(T.n)+'</b></td><td class="num"><b>'+nf(T.m)+'</b></td><td class="num"><b>'+T.v.size+'</b></td></tr></tfoot></table></div>';
  var host=tb.parentElement;
  var c1=card('pgtGpsList','list','📦 Jami — GPS qatnovlari va hajm',head+(tD||'<div class="pgt-sub">🏢 DXSH kesimida</div>'+tX));
  if(c1.parentElement!==host.parentElement||c1.previousElementSibling!==host)host.insertAdjacentElement('afterend',c1);
  var dxBox=$('gpsDxsh');
  if(dxBox){
    var c2=card('pgtGpsDx','dxsh','🏢 DXSH kesimida jami — qatnov va m³',head+tX);
    if(c2.previousElementSibling!==dxBox)dxBox.insertAdjacentElement('afterend',c2);
  }
}

/* ---------- 3) GPS → Oylik: oy bo'yicha GPS/daftar/yozilmagan ---------- */
function gpsMonthTotals(){
  var box=$('gpsMonthBox');if(!box||typeof CUR==='undefined')return;
  if(segOff('p-gps','month')){box.dataset.pgtStale='1';return;}   /* v6: «Oylik» bo'limi yopiq — ochilganda hisoblanadi */
  box.dataset.pgtStale='';
  var ym=CUR.gMonth||monthOf(CUR.date);if(!/^\d{4}-\d{2}$/.test(ym))return;
  var rg=monthRange(ym),R=agg(rg[0],rg[1],'all'),sl='';try{sl=pmScopeLabel();}catch(e){}
  var t=aggTable(R,{scope:true,scopeLabel:sl});
  var c=card('pgtGpsMon','month','📆 '+E(mLabel(ym))+' — jami qatnov va m³ (GPS · daftar · yozilmagan)',kpis(t.T)+(t.T.nk?'<div class="pgt-note">'+unkLine(R.unk,t.T.nk)+'</div>':'')+t.html+'<div class="hint">'+R.days+' kun ma\'lumot · hisob «📅 Oylik svod» va «⚖️ Solishtirish» bilan bir xil. GPS m³ va yozilmagan m³ — texnikalar ro\'yxatidagi hajm bo\'yicha; daftar m³ — daftarga yozilgan hajm.</div>');
  if(c.previousElementSibling!==box)box.insertAdjacentElement('afterend',c);
}

/* ---------- 4) SOLISHTIRISH: umumiy blok (kun yoki oy) ---------- */
function solTotals(){
  var k=$('solKpi');if(!k||typeof CUR==='undefined')return;
  var mode=window.__pgTotSol||'day',ym=monthOf(CUR.date);
  var from=CUR.date,to=CUR.date;if(mode==='month'){var rg=monthRange(ym);from=rg[0];to=rg[1];}
  var R=agg(from,to,'all'),t=aggTable(R,{hl:CUR.sDist!=='all'?CUR.sDist:''});
  var sel=(CUR.sDist&&CUR.sDist!=='all'&&R.by[CUR.sDist])?R.by[CUR.sDist]:null;
  var sw='<div class="pgt-sw"><button type="button" class="btn sm '+(mode==='day'?'':'ghost')+'" onclick="window.__pgTotSol=\'day\';window.__pgTot.sol()">📅 Tanlangan kun ('+E(fD(CUR.date))+')</button> <button type="button" class="btn sm '+(mode==='month'?'':'ghost')+'" onclick="window.__pgTotSol=\'month\';window.__pgTot.sol()">📆 Shu oy ('+E(mLabel(ym))+')</button></div>';
  var body=sw+(sel?'<div class="pgt-sub">'+E(dn(CUR.sDist))+'</div>'+kpis(sel)+'<div class="pgt-sub">Barcha tumanlar</div>':'')+kpis(t.T)+(t.T.nk?'<div class="pgt-note">'+unkLine(R.unk,t.T.nk)+'</div>':'')+(R.ugpsN?'<div class="pgt-note">❓ tumani aniqlanmagan GPS: '+R.ugpsN+' ta (jadvalga kirmagan)</div>':'')+t.html
    +'<div class="hint">Yozilmagan = GPSda bor-u daftarga yozilmagan qatnovlar (har bir mashina bo\'yicha). Yozilmagan m³ va GPS m³ texnikalar ro\'yxatidagi hajm bilan hisoblanadi.</div>';
  var c=card('pgtSol','xulosa','⚖️ Umumiy solishtirish — GPS · daftar · yozilmagan (qatnov va m³)',body);
  if(c.previousElementSibling!==k)k.insertAdjacentElement('afterend',c);
}

/* ---------- 5) OYLIK SVOD: kunlar jadvaliga JAMI + oylik yozilmagan blok ---------- */
function svodTotals(){
  var dt=$('svodDayTbl'),area=$('svodPrintArea');if(!dt||!area)return;
  var R=window.__svodLast||null;try{if(!R&&typeof __svodLast!=='undefined')R=__svodLast;}catch(e){}
  try{R=__svodLast;}catch(e){}
  var RG=window.svodRange?window.svodRange():{from:$("svodFrom")&&$("svodFrom").value,to:$("svodTo")&&$("svodTo").value},from=RG.from,to=RG.to,dist=($('svodDist')&&$('svodDist').value)||'all';
  if(!from||!to||from>to)return;
  var A=agg(from,to,dist);
  var old=dt.querySelector('tr.pgt-row');if(old)old.remove();
  if(R&&R.tot&&R.days&&R.days.length){
    var T=R.tot,bm=0,wm=0;R.days.forEach(function(d){bm+=d.badM;wm+=d.warnM;});
    var sg=function(n){return n>0?'+'+n:String(n);};
    var tr=document.createElement('tr');tr.className='total pgt-row';
    tr.innerHTML='<td></td><td><b>JAMI</b></td><td class="num"><b>'+T.g+'</b></td><td class="num"><b>'+T.gM3+'</b></td><td class="num"><b>'+T.j+'</b></td><td class="num"><b>'+T.jM3+'</b></td><td class="num"><b>'+(T.diff===0?'0':sg(T.diff))+'</b></td><td class="num"><b>'+bm+'</b></td><td class="num"><b>'+wm+'</b></td>';
    (dt.tBodies[0]||dt).appendChild(tr);
  }
  var t=aggTable(A,{});
  var chk='';
  if(R&&R.tot){
    var same=R.tot.g===A.T.g&&R.tot.j===A.T.j&&Math.round(R.tot.jM3)===Math.round(A.T.jm)&&R.tot.miss===A.T.u;
    chk='<div class="pgt-note no-print">'+(same?'✅ Tekshirildi: jami kunlar yig\'indisi bilan mos (GPS '+nf(A.T.g)+' · daftar '+nf(A.T.j)+' · yozilmagan '+nf(A.T.u)+')':'⚠️ Kunlar yig\'indisi bilan farq bor — ma\'lumotni qayta yuklab ko\'ring')+'</div>';
  }
  var dn0=dist==='all'?'Barcha tumanlar':dn(dist);
  var c=card('pgtSvod','','🔴 Davr bo\'yicha jami: yozilmagan qatnovlar va m³ — '+E(dn0)+' · '+E(fD(from))+' – '+E(fD(to)),kpis(t.T)+(t.T.nk?'<div class="pgt-note">'+unkLine(A.unk,t.T.nk)+'</div>':'')+t.html+chk);
  var dw=$('svodDistTbl');var anchor=dw&&dw.parentElement?dw.parentElement:null;
  if(anchor&&c.previousElementSibling!==anchor)anchor.insertAdjacentElement('afterend',c);
}

/* ---------- ulash ---------- */
function wrap(name,after){
  var f=window[name];if(typeof f!=='function'||f.__pgTot)return false;
  var w=function(){var r=f.apply(this,arguments);try{after();}catch(e){try{console.warn('pgTot',name,e);}catch(_){}}return r;};
  w.__pgTot=1;w.__orig=f;
  try{window[name]=w;}catch(e){return false;}
  return true;
}
function hook(){
  wrap('renderDaftar',daftarFoot);wrap('daftarChipCounts',daftarFoot);
  wrap('renderGps',function(){gpsTotals();});wrap('renderGpsMonth',gpsMonthTotals);
  wrap('renderSol',solTotals);wrap('renderOylikSvod',svodTotals);
}
function visible(id){var e=$(id);return !!(e&&e.classList.contains('active'));}
function refresh(){
  try{if(visible('p-daftar')){var tb=$('journalTbl');if(tb&&tb.rows.length>1&&!tb.querySelector('tfoot.pg-tot'))daftarFoot();}}catch(e){}
  try{if(visible('p-gps')&&!$('pgtGpsList'))gpsTotals();}catch(e){}
  try{var gmb=$('gpsMonthBox');if(visible('p-gps')&&gmb&&gmb.innerHTML&&!segOff('p-gps','month')&&(!$('pgtGpsMon')||gmb.dataset.pgtStale==='1'))gpsMonthTotals();}catch(e){}
  try{if(visible('p-sol')&&!$('pgtSol'))solTotals();}catch(e){}
  try{if(visible('p-oyliksvod')&&$('svodDayTbl')&&$('svodDayTbl').rows.length>1&&!$('pgtSvod'))svodTotals();}catch(e){}
}
window.__pgTot={agg:agg,m3of:m3of,daftar:daftarFoot,gps:gpsTotals,gpsMonth:gpsMonthTotals,sol:solTotals,svod:svodTotals};
hook();setInterval(function(){hook();refresh();},1500);
document.addEventListener('click',function(){setTimeout(function(){try{var g=$('gpsMonthBox');if(g&&g.dataset.pgtStale==='1'&&!segOff('p-gps','month'))gpsMonthTotals();}catch(e){}},80);},true);
})();
