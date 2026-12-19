/* v8.18: «TASHRIFLAR HISOBOTI» — QAYTA KIRISHLAR KUNLAR KESIMIDA.
   Jami kirishlar / Hisobga olingan / Qayta kirishlar bloki yonida «📅 Qayta kirishlar: kunlar kesimida» tugmasi.
   Tanlangan oy (va sahifadagi tuman, DXSH, davlat raqami filtrlari) bo'yicha har bir mashina — kunlar ustunida
   necha marta qayta kirgani, mashina jami (kirish / qabul / qayta), kun jami va umumiy jami.
   Hisob «Tashriflar hisoboti» bilan BIR XIL: visitBuild (computeVisitCounts, r._reentry). Excel / PDF / chop etish. */
(function(){
function $(i){return document.getElementById(i);}
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function p2(n){return ('0'+n).slice(-2);}
var OY=['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'];
var ALL=false;

/* Oy bo'yicha hisob: sahifadagi filtrlar saqlanadi, faqat sana oralig'i vaqtincha oyga o'rnatiladi */
function compute(ym){
  var y=+ym.slice(0,4),m=+ym.slice(5,7),last=new Date(y,m,0).getDate(),from=ym+'-01',to=ym+'-'+p2(last);
  var fe=$('vrFrom'),te=$('vrTo'),f0=fe?fe.value:'',t0=te?te.value:'',distId=($('vrDist')&&$('vrDist').value)||'__all',D;
  try{if(fe)fe.value=from;if(te)te.value=to;D=visitBuild(distId);}finally{if(fe)fe.value=f0;if(te)te.value=t0;}
  var days=[];for(var d=1;d<=last;d++)days.push(ym+'-'+p2(d));
  var cars={},order=[],dayRe={},dayAll={},T={all:0,re:0},pl=[];D.dates.forEach(function(dt){(D.byDate[dt]||[]).forEach(function(r){pl.push(r.plate);});});
  var vg=(typeof vgKeyer==='function')?vgKeyer(pl):normPlate;
  D.dates.forEach(function(date){(D.byDate[date]||[]).forEach(function(r){
    var k=(distId==='__all'?(r._dist||'')+'|':'')+vg(r.plate),c=cars[k];
    if(!c){var mj=null;try{mj=mchjForVisit(r);}catch(e){}c=cars[k]={plate:r.plate,dist:r._dist,dx:mj&&mj.name?mj.name:(typeof mchjLabel==='function'?mchjLabel(r.plate,r.grouping):''),all:0,re:0,d:{},a:{}};order.push(k);}
    c.all++;c.a[date]=(c.a[date]||0)+1;dayAll[date]=(dayAll[date]||0)+1;T.all++;
    if(r._reentry){c.re++;c.d[date]=(c.d[date]||0)+1;dayRe[date]=(dayRe[date]||0)+1;T.re++;}
  });});
  var list=order.map(function(k){return cars[k];});
  list.sort(function(a,b){return b.re-a.re||String(a.dx).localeCompare(String(b.dx))||a.plate.localeCompare(b.plate);});
  var dxSel=$('vrMchj'),dxl=dxSel&&dxSel.value&&dxSel.value!=='__all'?(dxSel.options[dxSel.selectedIndex]||{}).text:'';
  var pl=(($('vrPlate')||{}).value||'').trim();
  return {ym:ym,y:y,m:m,days:days,cars:list,dayRe:dayRe,dayAll:dayAll,T:T,distId:distId,
    place:(distId==='__all'?'Barcha tumanlar':distName(distId))+(dxl?' · '+dxl:'')+(pl?' · '+pl:''),gap:visitGapMinutes()};
}
function dxSum(R){var m={},o=[];R.cars.forEach(function(c){var k=short(c.dx)||'—';var x=m[k];if(!x){x=m[k]={dx:k,n:0,nr:0,all:0,re:0};o.push(x);}x.n++;if(c.re)x.nr++;x.all+=c.all;x.re+=c.re;});o.sort(function(a,b){return b.re-a.re||b.all-a.all;});return o;}
function shown(R){return ALL?R.cars:R.cars.filter(function(c){return c.re>0;});}
function short(s){return String(s||'').replace(/\s*\([^)]*\)\s*$/,'');}

function css(){
  if($('qkCss'))return;var c=document.createElement('style');c.id='qkCss';
  c.textContent='#qkOv{position:fixed!important;inset:0!important;z-index:2147483000!important;background:rgba(2,6,23,.88)!important;overflow:auto!important;padding:0 14px 30px!important;margin:0!important;font-family:system-ui,"Segoe UI",Arial,sans-serif!important}'
   +'#qkOv .qk-bar{position:sticky;top:0;left:0;z-index:3;display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 -14px 14px;padding:10px 16px;background:rgba(2,6,23,.97)!important;border-bottom:1px solid #1e293b!important}'
   +'#qkOv .qk-t{margin-right:auto;color:#e2e8f0!important;font-weight:800;font-size:15px}'
   +'#qkOv .qk-b{border:0!important;border-radius:999px!important;padding:8px 15px!important;font-weight:800!important;font-size:13.5px!important;cursor:pointer;background:#fff!important;color:#0f172a!important}'
   +'#qkOv .qk-b.p{background:#16a34a!important;color:#fff!important}#qkOv .qk-b:disabled{opacity:.5}'
   +'#qkOv input[type=month]{padding:7px 9px!important;border-radius:9px!important;border:0!important;background:#fff!important;color:#0f172a!important;font-weight:700}'
   +'#qkOv label.qk-l{color:#e2e8f0!important;font-size:13.5px;display:flex;gap:6px;align-items:center}'
   +'#qkOv .qk-doc{background:#fff!important;color:#0f172a!important;border-radius:12px;padding:18px 18px 14px!important;display:inline-block;min-width:calc(100% - 36px);text-align:left}'
   +'#qkOv .qk-doc *{color:inherit}';
  document.head.appendChild(c);
}
/* hujjat HTML (ekran, rasm va PDF uchun bitta manba) */
function docHTML(R){
  var S=shown(R),b='border:1px solid #cbd5e1;',th=b+'padding:6px 4px;background:#0f3d30;color:#fff;font-weight:700;font-size:12px;text-align:center;white-space:nowrap;',td=b+'padding:5px 4px;font-size:12.5px;text-align:center;color:#0f172a;';
  var wk=function(d){var w=new Date(d+'T00:00:00').getDay();return w===0;};
  var h='<div style="font-family:Inter,\'Segoe UI\',Arial,sans-serif;color:#0f172a;background:#fff">'
   +'<div style="font-size:12.5px;font-weight:700;color:#255c4c;text-transform:uppercase;letter-spacing:.4px">Chiqindi poligonlarini boshqarish direksiyasi · Andijon viloyat hududiy boshqarmasi</div>'
   +'<div style="font-size:22px;font-weight:900;margin:4px 0 2px">↩️ Qayta kirishlar — kunlar kesimida</div>'
   +'<div style="font-size:14px;color:#475569;margin-bottom:10px">📍 '+E(R.place)+' · 📅 '+R.y+' yil '+OY[R.m-1]+' · qayta kirish oralig\'i: '+R.gap+' daqiqa</div>'
   +'<div style="display:flex;flex-wrap:wrap;gap:10px;margin:0 0 12px">'
   +kpi('🚛 Jami kirishlar',R.T.all,'#0f172a','#f1f5f9')+kpi('✅ Qabul qilingan (hisobga olingan)',R.T.all-R.T.re,'#166534','#f0fdf4')+kpi('↩️ Qayta kirishlar',R.T.re,'#b91c1c','#fef2f2')
   +kpi('🚚 Qayta kirgan mashinalar',R.cars.filter(function(c){return c.re>0;}).length,'#9a3412','#fff7ed')+'</div>';
  var X=dxSum(R);
  if(X.length>1){h+='<div style="font-size:14px;font-weight:800;margin:0 0 6px">🏢 DXSH bo\'yicha jami</div><table style="border-collapse:collapse;margin:0 0 14px;min-width:60%"><thead><tr><th style="'+th+'">№</th><th style="'+th+'text-align:left">DXSH</th><th style="'+th+'">Mashinalar</th><th style="'+th+'background:#334155">Jami kirish</th><th style="'+th+'background:#166534">Qabul</th><th style="'+th+'background:#b91c1c">Qayta kirish</th><th style="'+th+'">Qayta kirgan mashinalar</th></tr></thead><tbody>';
    X.forEach(function(x,i){h+='<tr style="background:'+(i%2?'#fff':'#f8fafc')+'"><td style="'+td+'">'+(i+1)+'</td><td style="'+td+'text-align:left;font-weight:700">'+E(x.dx)+'</td><td style="'+td+'">'+x.n+'</td><td style="'+td+'font-weight:700">'+x.all+'</td><td style="'+td+'font-weight:700;color:#166534">'+(x.all-x.re)+'</td><td style="'+td+'font-weight:900;color:#b91c1c">'+x.re+'</td><td style="'+td+'">'+x.nr+'</td></tr>';});
    h+='</tbody></table>';}
  h+='<table style="border-collapse:collapse;width:100%"><thead><tr><th style="'+th+'">№</th><th style="'+th+'text-align:left">Mashina</th><th style="'+th+'text-align:left">DXSH</th>';
  R.days.forEach(function(d){h+='<th style="'+th+(wk(d)?'background:#7c2d12;':'')+'min-width:24px">'+(+d.slice(8))+'</th>';});
  h+='<th style="'+th+'background:#334155">Jami<br>kirish</th><th style="'+th+'background:#166534">Qabul</th><th style="'+th+'background:#b91c1c">Qayta</th></tr></thead><tbody>';
  S.forEach(function(c,i){
    h+='<tr style="background:'+(i%2?'#fff':'#f8fafc')+'"><td style="'+td+'">'+(i+1)+'</td><td style="'+td+'text-align:left;font-weight:800;white-space:nowrap">'+E(c.plate)+'</td><td style="'+td+'text-align:left;font-size:11.5px;white-space:nowrap">'+E(short(c.dx)||'—')+'</td>';
    R.days.forEach(function(d){var v=c.d[d]||0,a=c.a[d]||0;h+='<td style="'+td+(v?'background:#fee2e2;color:#b91c1c;font-weight:900;':a?'color:#94a3b8;':'color:#e2e8f0;')+'" title="'+ddmm(d)+': '+a+' kirish, '+v+' qayta">'+(v?v:a?'·':'')+'</td>';});
    h+='<td style="'+td+'font-weight:700">'+c.all+'</td><td style="'+td+'font-weight:700;color:#166534">'+(c.all-c.re)+'</td><td style="'+td+'font-weight:900;color:#b91c1c">'+c.re+'</td></tr>';
  });
  if(!S.length)h+='<tr><td colspan="'+(R.days.length+6)+'" style="'+td+'padding:16px;color:#64748b">Bu oyda qayta kirish yo\'q.</td></tr>';
  var ft=b+'padding:6px 4px;font-size:12.5px;text-align:center;font-weight:800;background:#e2e8f0;color:#0f172a;';
  h+='</tbody><tfoot><tr><td colspan="3" style="'+ft+'text-align:right">Qayta kirish (kun jami):</td>';
  R.days.forEach(function(d){var v=R.dayRe[d]||0;h+='<td style="'+ft+(v?'color:#b91c1c;':'color:#94a3b8;')+'">'+(v||'')+'</td>';});
  h+='<td style="'+ft+'">'+R.T.all+'</td><td style="'+ft+'color:#166534">'+(R.T.all-R.T.re)+'</td><td style="'+ft+'color:#b91c1c">'+R.T.re+'</td></tr>';
  h+='<tr><td colspan="3" style="'+ft+'text-align:right;background:#f1f5f9;font-weight:600">Jami kirish (kun):</td>';
  R.days.forEach(function(d){var v=R.dayAll[d]||0;h+='<td style="'+ft+'background:#f1f5f9;font-weight:600;color:#475569">'+(v||'')+'</td>';});
  h+='<td colspan="3" style="'+ft+'background:#f1f5f9"></td></tr></tfoot></table>';
  h+='<div style="font-size:12px;color:#64748b;margin-top:8px">Qizil katak — o\'sha kuni qayta kirish soni; jigarrang sarlavha — yakshanba; «·» — kirgan, lekin qayta kirishi yo\'q. Qayta kirish — bir xil mashina shu tumanda '+R.gap+' daqiqa ichida yana kirgani; jami kirishga kiradi, qabulga kirmaydi. Hisob «Tashriflar hisoboti» bilan bir xil.'+(ALL?'':' Jadvalda faqat qayta kirgan mashinalar.')+'</div></div>';
  return h;
}
function kpi(l,v,c,bg){return '<div style="flex:1 1 170px;border-radius:12px;padding:10px 14px;background:'+bg+';border:1px solid #e2e8f0"><div style="font-size:12px;font-weight:700;color:#475569">'+l+'</div><div style="font-size:24px;font-weight:900;color:'+c+'">'+v+' ta</div></div>';}

function excel(R){
  if(!__libXlsx()){alert('Excel kutubxonasi yuklanmadi (internet kerak).');return;}
  var S=shown(R),a=[['Qayta kirishlar — kunlar kesimida',R.place],['Oy',R.y+' yil '+OY[R.m-1]],['Jami kirishlar',R.T.all],['Qabul qilingan',R.T.all-R.T.re],['Qayta kirishlar',R.T.re],[]];
  var hd=['№','Mashina','DXSH'];R.days.forEach(function(d){hd.push(ddmm(d).slice(0,5));});hd.push('Jami kirish','Qabul','Qayta');a.push(hd);
  S.forEach(function(c,i){var r=[i+1,c.plate,short(c.dx)];R.days.forEach(function(d){r.push(c.d[d]||'');});r.push(c.all,c.all-c.re,c.re);a.push(r);});
  var f=['','Qayta kirish (kun jami)',''];R.days.forEach(function(d){f.push(R.dayRe[d]||'');});f.push(R.T.all,R.T.all-R.T.re,R.T.re);a.push(f);
  var f2=['','Jami kirish (kun)',''];R.days.forEach(function(d){f2.push(R.dayAll[d]||'');});a.push(f2);
  var wb=XLSX.utils.book_new(),ws=XLSX.utils.aoa_to_sheet(a);ws['!cols']=[{wch:5},{wch:16},{wch:26}].concat(R.days.map(function(){return {wch:5};})).concat([{wch:10},{wch:8},{wch:8}]);
  XLSX.utils.book_append_sheet(wb,ws,'Qayta kirishlar');
  var x2=[['№','DXSH','Mashinalar','Jami kirish','Qabul','Qayta kirish','Qayta kirgan mashinalar']];dxSum(R).forEach(function(x,i){x2.push([i+1,x.dx,x.n,x.all,x.all-x.re,x.re,x.nr]);});x2.push(['','Jami',R.cars.length,R.T.all,R.T.all-R.T.re,R.T.re,R.cars.filter(function(c){return c.re>0;}).length]);
  var ws2=XLSX.utils.aoa_to_sheet(x2);ws2['!cols']=[{wch:5},{wch:30},{wch:11},{wch:11},{wch:9},{wch:12},{wch:14}];XLSX.utils.book_append_sheet(wb,ws2,'DXSH bo\'yicha');
  /* batafsil: har bir qayta kirish qatori */
  var b2=[['№','Sana','Mashina','DXSH','Kirish vaqti','Chiqish vaqti','Geozona']],n=0;
  var fe=$('vrFrom'),te=$('vrTo'),f0=fe?fe.value:'',t0=te?te.value:'',D;
  try{if(fe)fe.value=R.days[0];if(te)te.value=R.days[R.days.length-1];D=visitBuild(R.distId);}finally{if(fe)fe.value=f0;if(te)te.value=t0;}
  D.dates.forEach(function(date){(D.byDate[date]||[]).forEach(function(r){if(!r._reentry)return;var mj=null;try{mj=mchjForVisit(r);}catch(e){}b2.push([++n,ddmm(date),r.plate,short(mj&&mj.name||''),r.tin.time||'',r.toutStr||'',r.geozone||'']);});});
  XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(b2),'Batafsil');
  XLSX.writeFile(wb,'qayta_kirishlar_'+(R.distId||'all')+'_'+R.ym+'.xlsx');
}
async function shot(R){
  if(!__libH2C())throw new Error('Rasm kutubxonasi yuklanmadi');
  var host=document.createElement('div');host.style.cssText='position:fixed;left:-99999px;top:0;background:#fff;padding:24px;width:'+Math.max(1560,500+R.days.length*36)+'px';host.setAttribute('data-nocyr','1');
  var html=docHTML(R),L='new';try{L=window.__pgTq&&__pgTq.lang?__pgTq.lang():'new';}catch(e){}if(L==='cyr'&&window.__pgCyrHtmlAs)html=window.__pgCyrHtmlAs(html,'cyr');if(window.__pgCrisp)html=window.__pgCrisp(html);host.innerHTML=html;document.body.appendChild(host);
  var sc=Math.max(2,Math.min(3,Math.sqrt(16e6/(host.offsetWidth*(host.offsetHeight||900)))));try{return await html2canvas(host,{scale:sc,backgroundColor:'#ffffff',logging:false});}finally{host.remove();}
}
async function pdf(R){
  var c=await shot(R),W=c.width,H=c.height,PH=Math.round(W/1.4142),pages=[];/* tiniq PDF */
  for(var y=0;y<H;y+=PH){var k=document.createElement('canvas');k.width=W;k.height=PH;var g=k.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,W,PH);g.drawImage(c,0,y,W,Math.min(PH,H-y),0,0,W,Math.min(PH,H-y));
    var jb=await new Promise(function(r){k.toBlob(r,'image/jpeg',0.95);});pages.push({jpg:new Uint8Array(await jb.arrayBuffer()),w:W,h:PH,land:true});}
  var blob=new Blob([window.__pgPdf(pages)],{type:'application/pdf'}),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download='qayta_kirishlar_'+(R.distId||'all')+'_'+R.ym+'.pdf';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},4000);
}
async function printIt(R){
  var c=await shot(R),u=c.toDataURL('image/png'),f=document.createElement('iframe');f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';document.body.appendChild(f);
  var d=f.contentWindow.document;d.open();d.write('<html><head><style>@page{size:A4 landscape;margin:7mm}body{margin:0}img{width:100%;display:block}</style></head><body><img src="'+u+'"></body></html>');d.close();
  var im=d.querySelector('img');im.onload=function(){setTimeout(function(){try{f.contentWindow.focus();f.contentWindow.print();}catch(e){}setTimeout(function(){f.remove();},60000);},200);};
}
function defMonth(){var t=($('vrTo')&&$('vrTo').value)||(typeof CUR!=='undefined'&&CUR.date)||isoLocal(new Date());return t.slice(0,7);}
function open(ym){
  css();ym=ym||defMonth();var old=$('qkOv');if(old)old.remove();
  var w=document.createElement('div');w.id='qkOv';
  w.innerHTML='<div class="qk-bar"><span class="qk-t">↩️ Qayta kirishlar — kunlar kesimida</span>'
   +'<input type="month" id="qkMon" value="'+ym+'"><label class="qk-l"><input type="checkbox" id="qkAll"'+(ALL?' checked':'')+'> barcha mashinalar</label>'
   +'<button type="button" class="qk-b p" id="qkX1">📊 Excel</button><button type="button" class="qk-b" id="qkPdf">📄 PDF</button><button type="button" class="qk-b" id="qkPr">🖨 Chop etish</button><button type="button" class="qk-b" id="qkClose">✕ Yopish</button></div><div class="qk-doc" id="qkDoc"></div>';
  document.body.appendChild(w);var ov=document.body.style.overflow;document.body.style.overflow='hidden';
  var R=null;
  function draw(){$('qkDoc').innerHTML='<div style="padding:20px;color:#475569">⏳ Hisoblanmoqda…</div>';setTimeout(function(){try{R=compute($('qkMon').value||ym);$('qkDoc').innerHTML=docHTML(R);}catch(e){$('qkDoc').innerHTML='<div style="padding:20px;color:#b91c1c">Xato: '+E(e.message||e)+'</div>';}},20);}
  var esc=function(e){if(e.key==='Escape')close();};
  function close(){w.remove();document.body.style.overflow=ov;document.removeEventListener('keydown',esc);}
  document.addEventListener('keydown',esc);
  $('qkClose').onclick=close;$('qkMon').onchange=draw;$('qkAll').onchange=function(){ALL=this.checked;if(R)$('qkDoc').innerHTML=docHTML(R);};
  $('qkX1').onclick=function(){if(R)excel(R);};
  $('qkPdf').onclick=async function(){if(!R)return;this.disabled=true;try{await pdf(R);}catch(e){alert('PDF tayyorlanmadi: '+(e.message||e));}this.disabled=false;};
  $('qkPr').onclick=async function(){if(!R)return;try{await printIt(R);}catch(e){alert(e.message||e);}};
  draw();
}
window.__pgQayta={open:open,compute:compute,html:docHTML};
/* tugma: «Jami kirishlar / Hisobga olingan / Qayta kirishlar» bloki ostida */
function inject(){var s=document.querySelector('#visitResult .vr-machine-summary');if(!s||s.nextElementSibling&&s.nextElementSibling.id==='qkBtnRow')return;
  var r=document.createElement('div');r.id='qkBtnRow';r.style.cssText='margin:8px 0 4px;display:flex;gap:8px;flex-wrap:wrap;align-items:center';
  r.innerHTML='<button type="button" class="btn gold" id="qkBtn">📅 Qayta kirishlar: kunlar kesimida (oylik)</button><span class="hint" style="display:inline">qaysi mashina, qaysi kuni, necha marta qayta kirgani</span>';
  s.parentNode.insertBefore(r,s.nextSibling);$('qkBtn').onclick=function(){open();};}
var mo=null,t0=0,iv=setInterval(function(){var v=$('visitResult');if(v){clearInterval(iv);inject();mo=new MutationObserver(function(){inject();});mo.observe(v,{childList:true,subtree:false});}if(++t0>1200)clearInterval(iv);},500);
})();
