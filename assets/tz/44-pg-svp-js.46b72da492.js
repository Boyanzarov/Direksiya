
/* v6: Oylik svod — chop etish / PDF (bitta to'liq A4), barcha tumanlar, DXSH kesimi.
   Hisobot alohida yashirin ramkada (iframe) o'z uslubi bilan tuziladi, shuning uchun sayt dizayni
   chop etishga aralashmaydi (avval 2 ta bo'sh varaq chiqardi). */
(function(){
'use strict';
var $=function(i){return document.getElementById(i);};
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function L(h){try{return window.__pgCyrHtml?window.__pgCyrHtml(h):h;}catch(e){return h;}}
function N(v){v=+v||0;var r=Math.round(v*10)/10,neg=r<0,a=Math.abs(r),i=Math.floor(a),d=Math.round((a-i)*10);
  var s=String(i).replace(/\B(?=(\d{3})+(?!\d))/g,' ');return (neg?'−':'')+s+(d?','+d:'');}
function S(v){v=+v||0;return v>0?'+'+N(v):(v===0?'0':N(v));}
function fd(x){try{return fmtD(x);}catch(e){return x;}}
function dn(id){try{return distName(id);}catch(e){return id;}}
var MON=['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'];
function period(from,to){
  if(from===to)return fd(from)+' (1 kun)';
  var last=isoLocal(new Date(+from.slice(0,4),+from.slice(5,7),0));
  if(from.slice(8)==='01'&&to===last)return from.slice(0,4)+' yil '+MON[+from.slice(5,7)-1]+' oyi ('+fd(from)+' – '+fd(to)+')';
  return fd(from)+' – '+fd(to);
}
function logo(){var i=document.querySelector('.letterhead img')||document.querySelector('.rep-head img[src^="data:"]')||document.querySelector('#lockLogo');return i&&i.src?i.src:'';}
function range(){return window.svodRange?window.svodRange():{from:$('svodFrom').value,to:$('svodTo').value,fix:''};}
function curDist(){return ($('svodDist')&&$('svodDist').value)||'all';}
function actDists(){return (DB.districts||[]).filter(function(d){return d.active!==false;});}
/* Barcha tumanlar chop etishi uchun tuman tanlovi (belgilanmaganlari chiqmaydi) */
function offIds(){try{return JSON.parse(localStorage.getItem('pgSvodOff')||'[]')||[];}catch(e){return [];}}
function selIds(){var off=offIds();return actDists().map(function(d){return d.id;}).filter(function(id){return off.indexOf(id)<0;});}
function selLine(){var all=actDists(),s=selIds();if(s.length===all.length)return '';
  var off=all.filter(function(d){return s.indexOf(d.id)<0;}).map(function(d){return d.name;});
  var t=s.length<=off.length||s.length<=3?'Tanlangan tumanlar: '+s.map(dn).join(', '):'Barcha tumanlar, quyidagilardan tashqari: '+off.join(', ');
  return '<div class="per" style="margin-top:-2mm;font-weight:400">'+E(t)+'</div>';}
function selName(){var a=actDists().length,s=selIds();return s.length===a?'Barcha tumanlar':(s.length===1?dn(s[0]):'Tanlangan tumanlar');}
function filtR(R){var ids=selIds(),bd={},t={g:0,gM3:0,j:0,jM3:0,miss:0,missM3:0,extra:0},pl=new Set();
  ids.forEach(function(id){var b=R.byDist[id];if(!b)return;bd[id]=b;for(var k in t)t[k]+=b[k]||0;if(b.missPl)b.missPl.forEach(function(x){pl.add(x);});});
  t.diff=t.extra-t.miss;return {days:R.days,tot:t,byDist:bd,missPl:pl};}
function filtX(X){var ids=selIds(),o={};ids.forEach(function(id){if(X[id])o[id]=X[id];});return o;}
function dxRows(X,c){var n=0;Object.keys(X).forEach(function(id){var k=Object.keys(X[id]).filter(function(m){var x=X[id][m];return c?(x[c[0]]||x[c[1]]):1;}).length;if(k)n+=k+2;});return n+2;}


var CSS='@page{size:A4 portrait;margin:11mm 10mm 10mm 12mm}'+
'*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}'+
'html,body{margin:0;padding:0;background:#fff;color:#000}'+
'body{font-family:"Times New Roman",Times,serif;font-size:11pt}'+
'.page{width:188mm;margin:0 auto;break-after:page;page-break-after:always}.page:last-child{break-after:auto;page-break-after:auto}'+
'.hd{display:flex;align-items:center;gap:4mm;border-bottom:1.6pt solid #1f5a2b;padding-bottom:2.5mm}'+
'.hd img{width:19mm;height:auto;image-rendering:auto;flex:none}'+
'.org{font-weight:700;font-size:11.5pt;line-height:1.3;text-transform:uppercase}.org small{display:block;font-size:10pt;font-weight:700}'+
'h1{font-size:14pt;text-align:center;margin:4mm 0 1mm;text-transform:uppercase;letter-spacing:.2px}'+
'.per{text-align:center;font-size:11.5pt;font-weight:700;margin-bottom:3mm}'+
'.sub{font-size:10.5pt;font-weight:700;margin:3.5mm 0 1.2mm}'+
'table{width:100%;border-collapse:collapse;margin:0 0 1mm}'+
'th,td{border:.6pt solid #000;padding:var(--pd,1.3mm) 1.6mm;font-size:var(--fs,9.5pt);line-height:1.15;vertical-align:middle}'+
'th{background:#e4eee5;font-weight:700;text-align:center}'+
'td.n{text-align:right;white-space:nowrap}td.c{text-align:center}'+
'thead{display:table-header-group}tr{break-inside:avoid;page-break-inside:avoid}tr.tot td{font-weight:700;background:#f3efe2}tr.grp td{font-weight:700;background:#eef3f8}tr.st td{font-weight:700;background:#f7f7f7}'+
'.kp td{text-align:center}.kp b{display:block;font-size:12.5pt}.kp span{font-size:8.5pt}'+
'.neg{color:#b23a2a}.pos{color:#8a5a00}'+
'.note{font-size:8.5pt;color:#333;margin-top:1.5mm}'+
'.sign{display:flex;align-items:center;justify-content:center;gap:9mm;margin-top:7mm;font-weight:700;font-size:11pt}'+
'.sign .q{min-width:32mm;text-align:center}.sign .q img{width:22mm;height:22mm;display:block;margin:0 auto}'+
'.stamp{font-size:8pt;color:#555;text-align:right;margin-top:3mm}';

function head(title,from,to){
  var lg=logo();
  return '<div class="hd">'+(lg?'<img src="'+lg+'" alt="">':'')+'<div class="org">"Chiqindi poligonlarini boshqarish direksiyasi" davlat muassasasi<small>Andijon viloyati hududiy boshqarmasi</small></div></div>'+
    '<h1>'+E(title)+'</h1><div class="per">'+E(period(from,to))+'</div>';
}
function sign(){return '<div class="sign"><span>Poligonlar bo\'yicha texnik</span><span class="q">_______________</span><span>R.Boynazarov</span></div>';}
function stamp(){var d=new Date();return '<div class="stamp">Chop etildi: '+fd(isoLocal(d))+' '+('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)+' · «Poligon nazorat» tizimi</div>';}
function cls(v){return v<0?' neg':(v>0?' pos':'');}
function kpis(T,R){
  var nb=R&&R.missPl?R.missPl.size:0;
  return '<table class="kp"><tr>'+
    '<td><span>GPS reys</span><b>'+N(T.g)+'</b></td><td><span>GPS m³</span><b>'+N(T.gM3)+'</b></td>'+
    '<td><span>Daftar reys</span><b>'+N(T.j)+'</b></td><td><span>Daftar m³</span><b>'+N(T.jM3)+'</b></td>'+
    '<td><span>Yozilmagan reys</span><b class="neg">'+N(T.miss)+'</b></td><td><span>Yozilmagan m³</span><b class="neg">'+N(T.missM3)+'</b></td>'+
    '<td><span>Yozilmagan mashina (turli)</span><b class="neg">'+N(nb)+'</b></td>'+
    '</tr></table>';
}
function dayTable(R){
  var h='<table><tr><th>№</th><th>Sana</th><th>GPS reys</th><th>GPS m³</th><th>Daftar reys</th><th>Daftar m³</th><th>Yozilmagan reys</th><th>Yozilmagan m³</th><th>Yozilmagan mashina</th><th>GPS tasdiqlamagan reys</th></tr>';
  R.days.forEach(function(d,i){
    h+='<tr><td class="c">'+(i+1)+'</td><td class="c">'+fd(d.date)+'</td><td class="n">'+N(d.g)+'</td><td class="n">'+N(d.gM3)+'</td><td class="n">'+N(d.j)+'</td><td class="n">'+N(d.jM3)+'</td><td class="n'+(d.miss?' neg':'')+'">'+N(d.miss)+'</td><td class="n'+(d.miss?' neg':'')+'">'+N(d.missM3)+'</td><td class="n">'+N(d.badM)+'</td><td class="n">'+N(d.extra)+'</td></tr>';});
  var T=R.tot;
  h+='<tr class="tot"><td></td><td>JAMI</td><td class="n">'+N(T.g)+'</td><td class="n">'+N(T.gM3)+'</td><td class="n">'+N(T.j)+'</td><td class="n">'+N(T.jM3)+'</td><td class="n neg">'+N(T.miss)+'</td><td class="n neg">'+N(T.missM3)+'</td><td class="n">'+N(R.missPl?R.missPl.size:0)+'*</td><td class="n">'+N(T.extra)+'</td></tr>';
  return h+'</table><div class="note">* JAMI qatoridagi «Yozilmagan mashina» — davr ichida kamida bir marta yozilmagan turli mashinalar soni (har kuni qayta sanalmaydi). «GPS tasdiqlamagan reys» — daftarda bor, lekin GPS tasdiqlamagan reyslar.</div>';
}
function distTable(R,all){
  var ids=all?selIds():Object.keys(R.byDist);
  if(!all)Object.keys(R.byDist).forEach(function(id){if(ids.indexOf(id)<0)ids.push(id);});
  ids.sort(function(a,b){return dn(a).localeCompare(dn(b));});
  var h='<table><tr><th>№</th><th>Tuman</th><th>GPS reys</th><th>GPS m³</th><th>Daftar reys</th><th>Daftar m³</th><th>Yozilmagan reys</th><th>Yozilmagan m³</th><th>GPS tasdiqlamagan reys</th><th>Daftar − GPS</th></tr>';
  var t={g:0,gM3:0,j:0,jM3:0,miss:0,missM3:0,extra:0};
  ids.forEach(function(id,i){var b=R.byDist[id]||{g:0,gM3:0,j:0,jM3:0,miss:0,missM3:0,extra:0},df=b.extra-b.miss;
    for(var k in t)t[k]+=b[k]||0;
    h+='<tr><td class="c">'+(i+1)+'</td><td>'+E(dn(id))+'</td><td class="n">'+N(b.g)+'</td><td class="n">'+N(b.gM3)+'</td><td class="n">'+N(b.j)+'</td><td class="n">'+N(b.jM3)+'</td><td class="n">'+N(b.miss)+'</td><td class="n">'+N(b.missM3)+'</td><td class="n">'+N(b.extra)+'</td><td class="n'+cls(df)+'">'+S(df)+'</td></tr>';});
  if(ids.length>1)h+='<tr class="tot"><td></td><td>JAMI</td><td class="n">'+N(t.g)+'</td><td class="n">'+N(t.gM3)+'</td><td class="n">'+N(t.j)+'</td><td class="n">'+N(t.jM3)+'</td><td class="n">'+N(t.miss)+'</td><td class="n">'+N(t.missM3)+'</td><td class="n">'+N(t.extra)+'</td><td class="n'+cls(t.extra-t.miss)+'">'+S(t.extra-t.miss)+'</td></tr>';
  return h+'</table>';
}


/* v7.4: DXSH — avval daftar QATORIDA tanlangan DXSH (kunlik daftar ekranidagi bilan bir xil),
   bo'lmasa texnikalar ro'yxatidan. Avval chop etish faqat ro'yxatga qarardi (Fiorenzo xatosi). */
var JX={k:-1,v:{}};
function jIdx(date,dist){var rv=window.__dbRev||0;if(JX.k!==rv){JX.k=rv;JX.v={};}var kk=date+'|'+dist;if(JX.v[kk])return JX.v[kk];
  var M={};(((DB.journal[date]||{})[dist])||[]).forEach(function(r){if(!r)return;var c='';try{c=ckey(r.plate);}catch(e){}if(!c)return;(M[c]=M[c]||[]).push(r);});return JX.v[kk]=M;}
function jRowsFor(date,dist,plate){var c='';try{c=ckey(plate);}catch(e){}if(!c)return [];var A=jIdx(date,dist)[c]||[],l='';try{l=plateLetters(plate);}catch(e){}
  if(!l)return A;return A.filter(function(r){var x='';try{x=plateLetters(r.plate);}catch(e){}return !x||x===l;});}
function mchjById(id){return (DB.mchj||[]).find(function(m){return m.id===id;})||null;}
function rowDx(date,dist,plate){var cnt={},best='',bn=0;jRowsFor(date,dist,plate).forEach(function(r){if(r.dxshId){cnt[r.dxshId]=(cnt[r.dxshId]||0)+1;if(cnt[r.dxshId]>bn){bn=cnt[r.dxshId];best=r.dxshId;}}});
  var m=best?mchjById(best):null;if(m)return {m:m,src:'row'};
  try{m=mchjForPlate(plate,dist);}catch(e){m=null;}return {m:m,src:m?'list':''};}
window.__pgRowDx=rowDx;
/* DXSH kesimi: har bir solishtirish qatori (mashina+tuman) o'z DXSHsiga qo'shiladi */
var DXC={k:'',v:null};
function dxCompute(from,to,dist){
  var key=(window.__dbRev||0)+'|'+from+'|'+to+'|'+dist;if(DXC.k===key)return DXC.v;
  var m3of=svodM3Index(),G={};
  svodDates(from,to).forEach(function(date){
    var jd=DB.journal[date],hasJ=!!jd&&Object.keys(jd).some(function(k){return (jd[k]||[]).length;});
    if(!hasJ&&!(DB.gps[date]||[]).length)return;
    compareDataForDate(date,dist,true).forEach(function(r){
      var rd=rowDx(date,r.dist,r.plate),mm=rd.m,nm=mm&&mm.name?mm.name:'';
      var D=G[r.dist]||(G[r.dist]={});var x=D[nm]||(D[nm]={name:nm,ids:{},tum:{},pl:{},pG:{},pJ:{},det:{},g:0,gM3:0,j:0,jM3:0,miss:0,missM3:0,extra:0});
      var pk=normPlate(r.plate);if(mm){x.ids[mm.id]=1;if(mm.tumanId)x.tum[mm.tumanId]=1;}
      x.pl[pk]=1;if(r.gCnt)x.pG[pk]=1;if(r.jCnt)x.pJ[pk]=1;x.g+=r.gCnt;x.gM3+=r.gCnt*m3of(r.plate);x.j+=r.jCnt;x.jM3+=r.jM3;
      var dt=x.det[pk]||(x.det[pk]={plate:r.plate,src:{},dates:{},g:0,j:0});dt.src[rd.src||'none']=1;dt.g+=r.gCnt;dt.j+=r.jCnt;dt.dates[date]={g:r.gCnt,j:r.jCnt,jM3:r.jM3};
      if(r.status==='bad'){x.miss+=r.gCnt-r.jCnt;x.missM3+=(r.gCnt-r.jCnt)*m3of(r.plate);}else if(r.status==='warn')x.extra+=r.jCnt-r.gCnt;
    });
  });
  DXC.k=key;DXC.v=G;return G;
}
window.svodDxCompute=dxCompute;
function dxTable(G){
  var h='<table><thead><tr><th>№</th><th>DXSH nomi</th><th>Mashina</th><th>GPS reys</th><th>GPS m³</th><th>Daftar reys</th><th>Daftar m³</th><th>Yozilmagan reys</th><th>Yozilmagan m³</th></tr></thead>';
  var T={n:0,g:0,gM3:0,j:0,jM3:0,miss:0,missM3:0,extra:0},ids=Object.keys(G).sort(function(a,b){return dn(a).localeCompare(dn(b));}),many=ids.length>1;
  var row=function(c1,c2,x,cl){var df=x.extra-x.miss;return '<tr'+(cl?' class="'+cl+'"':'')+'><td class="c">'+c1+'</td><td>'+c2+'</td><td class="n">'+N(x.n)+'</td><td class="n">'+N(x.g)+'</td><td class="n">'+N(x.gM3)+'</td><td class="n">'+N(x.j)+'</td><td class="n">'+N(x.jM3)+'</td><td class="n'+(x.miss?' neg':'')+'">'+N(x.miss)+'</td><td class="n'+(x.miss?' neg':'')+'">'+N(x.missM3)+'</td></tr>';};
  ids.forEach(function(id){
    var D=G[id],list=Object.keys(D).map(function(k){var x=D[k];x.n=Object.keys(x.pl).length;return x;})
      .sort(function(a,b){return (!a.name)-(!b.name)||b.g-a.g||b.j-a.j||a.name.localeCompare(b.name);});
    var st={n:0,g:0,gM3:0,j:0,jM3:0,miss:0,missM3:0,extra:0};
    if(many)h+='<tr class="grp"><td colspan="9">'+E(dn(id))+'</td></tr>';
    list.forEach(function(x,i){for(var k in st)st[k]+=x[k]||0;h+=row(i+1,x.name?E(x.name):'<i>DXSH aniqlanmagan</i>',x);});
    if(many)h+=row('',E(dn(id))+' bo\'yicha',st,'st');
    for(var k in T)T[k]+=st[k];
  });
  if(!ids.length)h+='<tr><td colspan="9" class="c">Bu davrda ma\'lumot yo\'q</td></tr>';
  else h+=row('','JAMI',T,'tot');
  return h+'</table>';
}

/* Ramkada chop etish: har bir varaq A4 ga sig'guncha kichraytiriladi */
var PAGE_H=1030; // ≈ 277 mm (A4 balandligi − chetlar), 96 dpi
function doPrint(title,pages,meta){
  var go=function(qr){
    var old=$('pgSvpFrame');if(old)old.remove();
    var f=document.createElement('iframe');f.id='pgSvpFrame';f.setAttribute('aria-hidden','true');f.title='print';
    f.style.cssText='position:fixed;left:-12000px;top:0;width:794px;height:1123px;border:0;opacity:0;pointer-events:none';
    document.body.appendChild(f);
    var body=pages.map(function(p){var f=/^<!--flow-->/.test(p);return '<div class="page"'+(f?' data-flow="1"':'')+'>'+p+'</div>';}).join('');
    body=L(body);
    if(qr)body=body.replace(/<span class="q">_+<\/span>/g,'<span class="q">'+qr+'</span>');
    var d=f.contentDocument;d.open();
    d.write('<!doctype html><html lang="uz"><head><meta charset="utf-8"><title>'+E(title)+'</title><style>'+CSS+'</style></head><body>'+body+'</body></html>');
    d.close();
    var w=f.contentWindow,done=false;
    var fire=function(){if(done)return;done=true;
      /* varaqqa sig'dirish: avval katak ichki chegarasi va yozuv kichrayadi (kenglik to'liq qoladi), oxirida masshtab */
      var LV=[[11,2.2],[10.5,1.9],[10,1.6],[9.5,1.3],[9,1],[8.5,.8],[8,.6],[7.6,.45],[7.2,.3],[6.8,.2]];
      try{[].forEach.call(d.querySelectorAll('.page'),function(pg){pg.style.zoom='';
        var fl=pg.getAttribute('data-flow')==='1',ok=false;for(var i=0;i<LV.length;i++){pg.style.setProperty('--fs',LV[i][0]+'pt');pg.style.setProperty('--pd',LV[i][1]+'mm');if(pg.scrollHeight<=PAGE_H){ok=true;break;}}
        if(fl&&!ok){var hh=pg.scrollHeight;if(PAGE_H/hh>=.85){pg.style.zoom=String(Math.floor(PAGE_H/hh*1000)/1000);return;}pg.style.setProperty('--fs','8.5pt');pg.style.setProperty('--pd','.8mm');return;}
        var h=pg.scrollHeight;if(h>PAGE_H)pg.style.zoom=String(Math.max(.5,Math.floor(PAGE_H/h*1000)/1000));});}catch(e){}
      if(window.__pgSvpHold){window.__pgSvpDoc=d.documentElement.outerHTML;return;}
      var rm=function(){try{f.remove();}catch(e){}};
      try{w.addEventListener('afterprint',function(){setTimeout(rm,400);});}catch(e){}
      setTimeout(function(){try{w.focus();w.print();}catch(e){rm();try{printBlockedMsg();}catch(_){}}},60);
    };
    var imgs=[].slice.call(d.images),left=imgs.length;
    if(!left)fire();else{imgs.forEach(function(im){if(im.complete)--left;else{im.onload=im.onerror=function(){if(--left<=0)fire();};}});if(left<=0)fire();setTimeout(fire,2500);}
    window.__pgSvpLast={title:title,html:body};
  };
  var q=window.__pgQrGet;
  if(typeof q==='function'&&meta){
    try{toast('topMsg','🖨 Hisobot tayyorlanmoqda…','info');}catch(e){}
    q(meta).then(function(g){go(g&&g.mid?g.mid:'');},function(){go('');});
  }else go('');
}
function meta(title,from,to,cols,rows){return {kind:'hisobot',title:String(title).slice(0,140),date:from===to?fd(from):fd(from)+' – '+fd(to),note:'Chop etilgan hisobot — «Poligon nazorat» tizimidan.',cols:cols,rows:rows};}
function rowsOf(html){try{var t=document.createElement('table');t.innerHTML=html.replace(/^<table>|<\/table>$/g,'');var r=[].slice.call(t.rows);var c=[].map.call(r[0].cells,function(x){return x.textContent.trim();});return {cols:c,rows:r.slice(1,81).filter(function(x){return x.cells.length===c.length;}).map(function(x){return [].map.call(x.cells,function(y){return y.textContent.trim();});})};}catch(e){return {};}}

function allPages(p1,xt,title,from,to,src,rows){
  var dxh='<div class="sub">DXSH kesimida (davr jami)</div>'+xt;
  if(rows<=44)return [p1+dxh+sign()+stamp()];
  return [p1+'<div class="note">DXSH kesimi — keyingi varaqda.</div>'+sign()+stamp(),'<!--flow-->'+head(title+' — DXSH kesimida',from,to)+(src?'<div class="per" style="margin-top:-2mm">Manba: '+src+'</div>':'')+selLine()+xt+sign()+stamp()];
}
/* 1) Tanlangan tuman — bitta A4 */
function printOne(){
  var RG=range(),from=RG.from,to=RG.to,dist=curDist(),R=svodCompute(from,to,dist);
  var nm=dist==='all'?'Barcha tumanlar':dn(dist),title=nm+' — '+(from===to?'kunlik':'oylik')+' svod hisoboti';
  if(dist==='all'){R=filtR(R);nm=selName();title=nm+' — '+(from===to?'kunlik':'oylik')+' svod hisoboti';
    var X=filtX(dxCompute(from,to,'all')),d1=distTable(R,true),p1=head(title,from,to)+selLine()+kpis(R.tot,R)+'<div class="sub">Tumanlar bo\'yicha (davr jami)</div>'+d1,xt=dxTable(X);
    var x0=rowsOf(d1),pgs=allPages(p1,xt,title,from,to,'',selIds().length+2+dxRows(X));doPrint(title,pgs,meta(title,from,to,x0.cols,x0.rows));return;}
  var dt,p=head(title,from,to)+kpis(R.tot,R);
  if(false){}
  else{dt=dayTable(R);p+='<div class="sub">Kunlar bo\'yicha</div>'+dt;
  if(Object.keys(R.byDist).length>1)p+='<div class="sub">Tumanlar bo\'yicha</div>'+distTable(R,false);
  else p+='<div class="sub">DXSH kesimida ('+E(nm)+')</div>'+dxTable(dxCompute(from,to,dist));}
  p+=sign()+stamp();
  var x=rowsOf(dt);doPrint(title,[p],meta(title,from,to,x.cols,x.rows));
}
/* 2) Barcha tumanlar — bitta varaqda umumiy jadval */
function printDistAll(){
  var RG=range(),from=RG.from,to=RG.to,R=filtR(svodCompute(from,to,'all')),title=selName()+' kesimida svod hisoboti';
  var dt=distTable(R,true),p=head(title,from,to)+selLine()+kpis(R.tot,R)+'<div class="sub">Tumanlar bo\'yicha</div>'+dt+
    '<div class="note">Daftar − GPS: manfiy — GPSda bor-u daftarga yozilmagan reyslar, musbat — daftarda bor-u GPS tasdiqlamagan reyslar.</div>'+sign()+stamp();
  var x=rowsOf(dt);doPrint(title,[p],meta(title,from,to,x.cols,x.rows));
}
/* 3) Har tuman alohida A4 */
function printEach(){
  var RG=range(),from=RG.from,to=RG.to,pages=[];
  actDists().filter(function(d){return selIds().indexOf(d.id)>=0;}).forEach(function(d){
    var R=svodCompute(from,to,d.id),title=d.name+' — '+(from===to?'kunlik':'oylik')+' svod hisoboti';
    pages.push(head(title,from,to)+kpis(R.tot,R)+'<div class="sub">Kunlar bo\'yicha</div>'+dayTable(R)+sign()+stamp());
  });
  doPrint('Oylik svod — har tuman alohida',pages,meta('Oylik svod hisoboti — barcha tumanlar (har biri alohida varaq)',from,to));
}
/* 4) DXSH kesimida */
function printDx(){
  var RG=range(),from=RG.from,to=RG.to,dist=curDist(),G=dxCompute(from,to,dist);if(dist==='all')G=filtX(G);
  var nm=dist==='all'?selName():dn(dist),title=nm+' — DXSH kesimida svod hisoboti';
  var dt=dxTable(G),p=(dist==='all'&&dxRows(G)>44?'<!--flow-->':'')+head(title,from,to)+(dist==='all'?selLine():'')+dt+'<div class="note">Mashina — davr ichida GPS yoki daftarda uchragan mashinalar soni. DXSH mashinaning biriktirilgan DXSHsi bo\'yicha olinadi.</div>'+sign()+stamp();
  var x=rowsOf(dt);doPrint(title,[p],meta(title,from,to,x.cols,x.rows));
}

/* ---- Solishtirish: tanlangan kun va tuman — bitta A4 ---- */
function solData(date,dist){
  var m3of=svodM3Index(),rows=compareDataForDate(date,dist,true),T={g:0,gM3:0,j:0,jM3:0,u:0,uM3:0,n:0,nb:0},DX={},bad=[],sur=[];
  rows.forEach(function(r){
    var m3=m3of(r.plate),rd=rowDx(date,r.dist,r.plate);
    var nm=rd.m&&rd.m.name?rd.m.name:'',u=r.status==='bad'?Math.max(0,r.gCnt-r.jCnt):0;
    var x=DX[nm]||(DX[nm]={name:nm,n:0,nb:0,g:0,gM3:0,j:0,jM3:0,u:0,uM3:0});
    x.n++;x.g+=r.gCnt;x.gM3+=r.gCnt*m3;x.j+=r.jCnt;x.jM3+=r.jM3;x.u+=u;x.uM3+=u*m3;if(u)x.nb++;
    T.n++;T.g+=r.gCnt;T.gM3+=r.gCnt*m3;T.j+=r.jCnt;T.jM3+=r.jM3;T.u+=u;T.uM3+=u*m3;if(u)T.nb++;
    if(u)bad.push({plate:r.plate,dist:r.dist,dx:nm,g:r.gCnt,j:r.jCnt,u:u,m3:m3,uM3:u*m3,full:r.jCnt===0});
    if(r.status==='warn'&&r.gCnt===0)sur.push({plate:r.plate,dx:nm,j:r.jCnt,jM3:r.jM3});
  });
  var dxs=Object.keys(DX).map(function(k){return DX[k];}).sort(function(a,b){return (!a.name)-(!b.name)||b.u-a.u||b.g-a.g||a.name.localeCompare(b.name);});
  var ord={};dxs.forEach(function(x,i){ord[x.name]=i;});
  bad.sort(function(a,b){return ord[a.dx]-ord[b.dx]||b.u-a.u||a.plate.localeCompare(b.plate);});
  return {T:T,dxs:dxs,bad:bad,sur:sur};
}
window.__pgSolData=solData;
function solPage(date,dist){
  var D=solData(date,dist),T=D.T,nm=dist==='all'?'Barcha tumanlar':dn(dist),title=nm+' — GPS va daftar solishtirish hisoboti';
  var dxn=function(n){return n?E(n):'<i>DXSH aniqlanmagan</i>';};
  var p=head(title,date,date)+
    '<table class="kp"><tr><td><span>GPS reys</span><b>'+N(T.g)+'</b></td><td><span>GPS m³</span><b>'+N(T.gM3)+'</b></td><td><span>Daftar reys</span><b>'+N(T.j)+'</b></td><td><span>Daftar m³</span><b>'+N(T.jM3)+'</b></td>'+
    '<td><span>Yozilmagan reys</span><b class="neg">'+N(T.u)+'</b></td><td><span>Yozilmagan m³</span><b class="neg">'+N(T.uM3)+'</b></td><td><span>Yozilmagan mashina</span><b class="neg">'+N(T.nb)+'</b></td></tr></table>';
  p+='<div class="sub">DXSH kesimida</div><table><tr><th>№</th><th>DXSH nomi</th><th>Mashina</th><th>GPS reys</th><th>GPS m³</th><th>Daftar reys</th><th>Daftar m³</th><th>Yozilmagan reys</th><th>Yozilmagan m³</th></tr>';
  D.dxs.forEach(function(x,i){p+='<tr><td class="c">'+(i+1)+'</td><td>'+dxn(x.name)+'</td><td class="n">'+N(x.n)+'</td><td class="n">'+N(x.g)+'</td><td class="n">'+N(x.gM3)+'</td><td class="n">'+N(x.j)+'</td><td class="n">'+N(x.jM3)+'</td><td class="n'+(x.u?' neg':'')+'">'+N(x.u)+'</td><td class="n'+(x.u?' neg':'')+'">'+N(x.uM3)+'</td></tr>';});
  if(!D.dxs.length)p+='<tr><td colspan="9" class="c">Bu kunda maʼlumot yoʻq</td></tr>';
  else p+='<tr class="tot"><td></td><td>JAMI</td><td class="n">'+N(T.n)+'</td><td class="n">'+N(T.g)+'</td><td class="n">'+N(T.gM3)+'</td><td class="n">'+N(T.j)+'</td><td class="n">'+N(T.jM3)+'</td><td class="n">'+N(T.u)+'</td><td class="n">'+N(T.uM3)+'</td></tr>';
  p+='</table>';
  p+='<div class="sub">GPSda bor, daftarga yozilmagan mashinalar ('+N(D.bad.length)+' ta)</div>';
  if(D.bad.length){
    p+='<table><tr><th>№</th><th>Davlat raqami</th><th>DXSH</th>'+(dist==='all'?'<th>Tuman</th>':'')+'<th>GPS reys</th><th>Daftar reys</th><th>Yozilmagan reys</th><th>1 reys m³</th><th>Yozilmagan m³</th></tr>';
    D.bad.forEach(function(b,i){p+='<tr><td class="c">'+(i+1)+'</td><td><b>'+E(b.plate)+'</b>'+(b.full?' <span class="neg">· daftarda yoʻq</span>':'')+'</td><td>'+dxn(b.dx)+'</td>'+(dist==='all'?'<td>'+E(dn(b.dist))+'</td>':'')+'<td class="n">'+N(b.g)+'</td><td class="n">'+N(b.j)+'</td><td class="n neg">'+N(b.u)+'</td><td class="n">'+(b.m3?N(b.m3):'—')+'</td><td class="n neg">'+N(b.uM3)+'</td></tr>';});
    p+='</table>';
  }else p+='<div class="note">✅ Barcha GPS qatnovlari daftarga yozilgan.</div>';
  if(D.sur.length){p+='<div class="sub">Daftarda bor, GPSda yoʻq mashinalar ('+N(D.sur.length)+' ta)</div><table><tr><th>№</th><th>Davlat raqami</th><th>DXSH</th><th>Daftar reys</th><th>Daftar m³</th></tr>';
    D.sur.forEach(function(b,i){p+='<tr><td class="c">'+(i+1)+'</td><td>'+E(b.plate)+'</td><td>'+dxn(b.dx)+'</td><td class="n">'+N(b.j)+'</td><td class="n">'+N(b.jM3)+'</td></tr>';});p+='</table>';}
  p+='<div class="note">m³ — texnikalar roʻyxatidagi hajm boʻyicha. «1 reys m³» boʻsh boʻlsa, mashina hajmi roʻyxatda yoʻq.</div>'+sign()+stamp();
  return {p:p,title:title};
}
function printSol(){
  var date=(typeof CUR!=='undefined'&&CUR.date)||isoLocal(new Date()),dist=(typeof CUR!=='undefined'&&CUR.sDist)||'all',pages=[],t;
  if(dist==='all'){actDists().filter(function(d){return !/^andijon shahar/i.test(d.name);}).forEach(function(d){var x=solPage(date,d.id);if(x)pages.push(x.p);});t='Solishtirish — barcha tumanlar (har biri alohida A4)';}
  else{var x=solPage(date,dist);pages.push(x.p);t=x.title;}
  doPrint(t,pages,meta(t,date,date));
}
window.printSolishtirish=printSol;

/* ---- Oylik svod: 2 xil ko'rinish — 1) Daftar bo'yicha, 2) GPS bo'yicha (real holat) ---- */
function printView(kind){
  var G=kind==='gps',RG=range(),from=RG.from,to=RG.to,dist=curDist(),R=svodCompute(from,to,dist),X=dxCompute(from,to,dist);
  if(dist==='all'){R=filtR(R);X=filtX(X);}
  var nm=dist==='all'?selName():dn(dist),src=G?'GPS bo\'yicha (real holat)':'Kunlik daftar bo\'yicha';
  var title=nm+' — '+(from===to?'kunlik':'oylik')+' svod hisoboti';
  var c=G?['g','gM3','pG']:['j','jM3','pJ'],cn=G?['GPS reys','GPS m³']:['Daftar reys','Daftar m³'];
  var veh={};Object.keys(X).forEach(function(id){Object.keys(X[id]).forEach(function(k){Object.keys(X[id][k][c[2]]).forEach(function(pp){veh[pp]=1;});});});
  var T=R.tot,p=head(title,from,to)+'<div class="per" style="margin-top:-2mm">Manba: '+src+'</div>'+(dist==='all'?selLine():'')+
    '<table class="kp"><tr><td><span>'+cn[0]+'</span><b>'+N(T[c[0]])+'</b></td><td><span>'+cn[1]+'</span><b>'+N(T[c[1]])+'</b></td><td><span>Mashina</span><b>'+N(Object.keys(veh).length)+'</b></td>'+(dist==='all'?'':'<td><span>Kunlar</span><b>'+N(R.days.filter(function(d){return d[c[0]];}).length)+' / '+R.days.length+'</b></td>')+'</tr></table>';
  var dt='<table><tr><th>№</th><th>Sana</th><th>'+cn[0]+'</th><th>'+cn[1]+'</th></tr>';
  R.days.forEach(function(d,i){dt+='<tr><td class="c">'+(i+1)+'</td><td class="c">'+fd(d.date)+'</td><td class="n">'+N(d[c[0]])+'</td><td class="n">'+N(d[c[1]])+'</td></tr>';});
  dt+='<tr class="tot"><td></td><td>JAMI</td><td class="n">'+N(T[c[0]])+'</td><td class="n">'+N(T[c[1]])+'</td></tr></table>';
  var ids=Object.keys(X).sort(function(a,b){return dn(a).localeCompare(dn(b));}),many=ids.length>1;
  var xt='<table><thead><tr><th>№</th><th>DXSH nomi</th><th>Mashina</th><th>'+cn[0]+'</th><th>'+cn[1]+'</th></tr></thead>',TT={n:0,a:0,b:0};
  ids.forEach(function(id){var D=X[id],st={n:0,a:0,b:0};
    var list=Object.keys(D).map(function(k){return D[k];}).filter(function(x){return x[c[0]]||x[c[1]];}).sort(function(a,b){return (!a.name)-(!b.name)||b[c[0]]-a[c[0]]||a.name.localeCompare(b.name);});
    if(!list.length)return;
    if(many)xt+='<tr class="grp"><td colspan="5">'+E(dn(id))+'</td></tr>';
    list.forEach(function(x,i){var n=Object.keys(x[c[2]]).length;st.n+=n;st.a+=x[c[0]];st.b+=x[c[1]];
      xt+='<tr><td class="c">'+(i+1)+'</td><td>'+(x.name?E(x.name):'<i>DXSH aniqlanmagan</i>')+'</td><td class="n">'+N(n)+'</td><td class="n">'+N(x[c[0]])+'</td><td class="n">'+N(x[c[1]])+'</td></tr>';});
    if(many)xt+='<tr class="st"><td></td><td>'+E(dn(id))+' bo\'yicha</td><td class="n">'+N(st.n)+'</td><td class="n">'+N(st.a)+'</td><td class="n">'+N(st.b)+'</td></tr>';
    TT.n+=st.n;TT.a+=st.a;TT.b+=st.b;});
  xt+='<tr class="tot"><td></td><td>JAMI</td><td class="n">'+N(TT.n)+'</td><td class="n">'+N(TT.a)+'</td><td class="n">'+N(TT.b)+'</td></tr></table>';
  var pages=[];
  if(dist==='all'){
    var di='<table><tr><th>№</th><th>Tuman</th><th>'+cn[0]+'</th><th>'+cn[1]+'</th></tr>',dl=selIds();dl.sort(function(a,b){return dn(a).localeCompare(dn(b));});
    dl.forEach(function(id,i){var b=R.byDist[id]||{};di+='<tr><td class="c">'+(i+1)+'</td><td>'+E(dn(id))+'</td><td class="n">'+N(b[c[0]])+'</td><td class="n">'+N(b[c[1]])+'</td></tr>';});
    di+='<tr class="tot"><td></td><td>JAMI</td><td class="n">'+N(T[c[0]])+'</td><td class="n">'+N(T[c[1]])+'</td></tr></table>';
    pages=allPages(p+'<div class="sub">Tumanlar bo\'yicha (davr jami)</div>'+di,xt,title,from,to,src,dl.length+2+dxRows(X,c));dt=di;
  }else{
    pages.push(p+'<div class="sub">Kunlar bo\'yicha</div>'+dt+'<div class="sub">DXSH kesimida ('+E(nm)+')</div>'+xt+sign()+stamp());
  }
  var x=rowsOf(dt);doPrint(title+' — '+src,pages,meta(title+' — '+src,from,to,x.cols,x.rows));
}
window.printSvodDaftar=function(){printView('daftar');};window.printSvodGps=function(){printView('gps');};
window.printOylikSvod=printOne;window.printSvodDistAll=printDistAll;window.printSvodAll=printEach;window.printSvodDx=printDx;
window.__pgSvp={sol:printSol,solPage:solPage,one:printOne,distAll:printDistAll,each:printEach,dx:printDx,dx2:dxCompute};

/* ---- v7.4: 🔎 DXSH tekshiruvi — qaysi tumanga qaysi DXSH qo'shilgan, mashina va sanalari bilan.
   Noto'g'ri qo'shilganini shu yerning o'zida boshqa DXSHga o'tkazish, boshqa tumanga ko'chirish
   yoki daftar qatorini o'chirish mumkin (har biri tasdiqlanadi, Ctrl+Z bilan qaytadi). ---- */
var DK={open:{},only:false};
function dkDists(){var c=curDist();return c==='all'?selIds():[c];}
function dkVeh(plate){var V=DB.vehicles||{};if(V[plate])return V[plate];var n='';try{n=normPlateStrict(plate);}catch(e){}var k=Object.keys(V).find(function(q){try{return normPlateStrict(q)===n;}catch(e){return false;}});return k?V[k]:null;}
function dkFlags(dist,x){var f=[];
  if(!x.name){f.push(['DXSH aniqlanmagan','b']);return f;}
  var tm=Object.keys(x.tum),other=tm.length>0&&tm.indexOf(dist)<0,tn=tm.map(dn).join(', ');
  if(other&&!x.j)f.push(['Daftarda yo\'q, faqat GPS · DXSH: '+tn,'b']);
  else if(other&&!x.g)f.push(['GPS yo\'q, faqat daftar · DXSH: '+tn,'b']);
  else{
    if(other)f.push(['Bir necha tumanda ishlaydi · asosiy: '+tn,'i']);
    if(!x.g&&x.j)f.push(['GPS yo\'q, faqat daftar','w']);else if(x.g&&!x.j)f.push(['Daftarda yo\'q, faqat GPS','w']);
    var st=0;Object.keys(x.det).forEach(function(pk){var d=x.det[pk],v=dkVeh(d.plate);if(!d.j&&v&&v.homeDist&&v.homeDist!==dist)st++;});
    if(st&&x.j)f.push([st+' ta mashina boshqa tumandan, daftarda yo\'q','w']);
  }
  return f;}
function dkData(){var r=range(),G=dxCompute(r.from,r.to,curDist()==='all'?'all':curDist()),out=[];
  dkDists().forEach(function(id){var D=G[id];if(!D)return;Object.keys(D).forEach(function(k){var x=D[k],fl=dkFlags(id,x);out.push({dist:id,x:x,fl:fl,bad:fl.some(function(f){return f[1]==='b';}),sus:fl.some(function(f){return f[1]!=='i';})});});});
  out.sort(function(a,b){return dn(a.dist).localeCompare(dn(b.dist))||(b.bad-a.bad)||(b.sus-a.sus)||a.x.name.localeCompare(b.x.name);});
  return {r:r,list:out};}
function dkOpts(dist,cur){var A=(DB.mchj||[]).slice().sort(function(a,b){return ((b.tumanId===dist)-(a.tumanId===dist))||String(a.name).localeCompare(String(b.name));});
  return '<option value="">— DXSH tanlang —</option>'+A.map(function(m){return '<option value="'+E(m.id)+'"'+(m.id===cur?' selected':'')+'>'+E(m.name)+(m.tumanId?' ('+E(dn(m.tumanId))+')':'')+'</option>';}).join('');}
function dkDistOpts(dist){return '<option value="">— tuman —</option>'+actDists().filter(function(d){return d.id!==dist;}).map(function(d){return '<option value="'+E(d.id)+'">'+E(d.name)+'</option>';}).join('');}
function dkBody(){var D=dkData(),L0=D.list,sh=DK.only?L0.filter(function(o){return o.sus;}):L0,nS=L0.filter(function(o){return o.sus;}).length,nB=L0.filter(function(o){return o.bad;}).length;
  var h='<div class="dk-top"><b>'+E(period(D.r.from,D.r.to))+'</b> · '+E(dkDists().length===1?dn(dkDists()[0]):dkDists().length+' ta tuman')+
    '<label class="dk-chk"><input type="checkbox" id="dkOnly"'+(DK.only?' checked':'')+'> Faqat shubhalilar ('+nS+')</label></div>'+
    '<div class="dk-hint">Qatorni bosing — mashinalar va sanalar ochiladi, u yerda o\'tkazish, ko\'chirish va o\'chirish tugmalari bor. <span class="dk-b">Qizil</span> — xato bo\'lishi ehtimoli katta (DXSH aniqlanmagan yoki boshqa tuman DXSHsi bu tumanda faqat GPSda yoki faqat daftarda), <span class="dk-w">sariq</span> — tekshirib ko\'ring, <span class="dk-i">kulrang</span> — ma\'lumot uchun (DXSH bir necha tumanda ishlaydi, bu normal). Hozir: '+nB+' ta qizil, '+(nS-nB)+' ta sariq.</div>';
  if(!sh.length)h+='<div class="dk-empty">'+(DK.only?'Shubhali DXSH topilmadi ✅':'Bu davrda ma\'lumot yo\'q')+'</div>';
  else{
  h+='<table class="dk-t"><thead><tr><th>Tuman</th><th>DXSH</th><th>Mashina</th><th>GPS reys</th><th>Daftar reys</th><th>Belgi</th></tr></thead><tbody>';
  sh.forEach(function(o){var x=o.x,key=o.dist+'|'+x.name,op=!!DK.open[key];
    h+='<tr class="dk-r'+(o.bad?' dk-rb':o.sus?' dk-rw':'')+'" data-dk="'+E(key)+'"><td>'+E(dn(o.dist))+'</td><td><b>'+(op?'▾ ':'▸ ')+(x.name?E(x.name):'<i>DXSH aniqlanmagan</i>')+'</b></td><td class="n">'+Object.keys(x.pl).length+'</td><td class="n">'+N(x.g)+'</td><td class="n">'+N(x.j)+'</td><td>'+
      o.fl.map(function(f){return '<span class="dk-'+f[1]+'">'+E(f[0])+'</span>';}).join(' ')+'</td></tr>';
    if(op)h+='<tr class="dk-x"><td colspan="6">'+dkPlates(o.dist,x)+'</td></tr>';});
  h+='</tbody></table>';}
  var IL=ignList();if(IL.length)h+='<div class="dk-ign"><b>🚫 «Bu tumanga tegishli emas» deb belgilanganlar</b> (yangi GPS kelsa ham shu tumanda hisoblanmaydi):'+
    IL.map(function(e,i){return '<div>'+E(e.p)+' — '+E(dn(e.d))+' <button type="button" class="btn ghost sm" data-unign="'+i+'">↩ Belgini olib tashlash</button></div>';}).join('')+'</div>';
  return h;}
function dkPlates(dist,x){var h='';
  Object.keys(x.det).sort().forEach(function(pk){var d=x.det[pk],ds=Object.keys(d.dates).sort(),cur=Object.keys(x.ids)[0]||'',base=dist+'|'+x.name+'|'+pk,v=dkVeh(d.plate);
    var src=d.src.row?'daftar qatorida tanlangan':(d.src.list?'texnikalar ro\'yxatidan':'aniqlanmagan');
    var chip=(v&&v.homeDist&&v.homeDist!==dist)?' <span class="'+(d.j?'dk-i':'dk-b')+'">Ro\'yxatda: '+E(dn(v.homeDist))+'</span>':'';
    h+='<div class="dk-p"><div class="dk-ph"><b>🚛 '+E(d.plate)+'</b>'+chip+' <span class="dk-s">GPS '+N(d.g)+' reys · daftar '+N(d.j)+' reys · DXSH manbasi: '+E(src)+'</span></div>'+
      '<div class="dk-act">DXSHni o\'zgartirish: <select data-dxsel="'+E(base)+'">'+dkOpts(dist,cur)+'</select> <button type="button" class="btn sm" data-dxset="'+E(base)+'">✔ O\'tkazish</button></div>'+
      (d.g?'<div class="dk-act dk-gact"><button type="button" class="btn ghost sm dk-del" data-gdelall="'+E(base)+'">🗑 Davrdagi barcha GPSni o\'chirish ('+N(d.g)+' reys)</button> <button type="button" class="btn ghost sm dk-del" data-gnot="'+E(base)+'">🚫 Bu tumanga tegishli emas</button></div>':'')+
      '<table class="dk-d"><tr><th>Sana</th><th>GPS reys</th><th>Daftar reys</th><th>Daftar m³</th><th>Amal</th></tr>'+
      ds.map(function(dt){var w=d.dates[dt],ref=E(base+'|'+dt);return '<tr><td>'+E(fd(dt))+'</td><td class="n">'+N(w.g)+'</td><td class="n">'+N(w.j)+'</td><td class="n">'+N(w.jM3)+'</td><td>'+
        (w.g?'<button type="button" class="btn ghost sm dk-del" data-gdel="'+ref+'">🗑 GPSni o\'chirish</button> ':'')+
        (w.j?'<select data-mvsel="'+ref+'">'+dkDistOpts(dist)+'</select> <button type="button" class="btn ghost sm" data-mv="'+ref+'">↪ Daftarni ko\'chirish</button> <button type="button" class="btn ghost sm dk-del" data-del="'+ref+'">🗑 Daftarni o\'chirish</button>':'')+'</td></tr>';}).join('')+'</table></div>';});
  return h;}
/* GPS: shu tumandagi (geozona bo'yicha) shu mashinaning xom GPS yozuvlari */
function gRowsFor(date,dist,plate){var c='',l='';try{c=ckey(plate);l=plateLetters(plate);}catch(e){}if(!c)return [];
  return (DB.gps[date]||[]).filter(function(r){var k='';try{k=ckey(r.plate);}catch(e){}if(k!==c)return false;if(distForGeo(r.geozone)!==dist)return false;var x='';try{x=plateLetters(r.plate);}catch(e){}return !l||!x||x===l;});}
function gDrop(date,rows){if(!rows.length)return;var S=new Set(rows);DB.gps[date]=(DB.gps[date]||[]).filter(function(r){return !S.has(r);});}
function dkGDel(ref){var a=ref.split('|'),dist=a[0],name=a[1],dt=a[a.length-1],pk=a.slice(2,-1).join('|'),F=dkFind(dist,name,pk);if(!F)return;
  var rows=gRowsFor(dt,dist,F.d.plate);if(!rows.length){alert('Bu kunda GPS yozuvi topilmadi.');return;}
  if(!confirm('«'+F.d.plate+'» — '+dn(dist)+', '+fd(dt)+'\nGPSdan '+rows.length+' ta yozuv o\'chiriladi (shu tumandagi geozonalar).\n\nO\'chiraymi? (Ctrl+Z bilan qaytarish mumkin)'))return;
  try{snap('DXSH tekshiruvi: '+F.d.plate+' '+dt+' GPS o\'chirildi');}catch(e){}
  gDrop(dt,rows);dkAfter('🗑 '+F.d.plate+' — '+fd(dt)+': '+rows.length+' ta GPS yozuvi o\'chirildi');}
function dkGAll(ref,mark){var a=ref.split('|'),dist=a[0],name=a[1],pk=a.slice(2).join('|'),F=dkFind(dist,name,pk);if(!F)return;
  var per={},n=0;Object.keys(F.d.dates).forEach(function(dt){var r=gRowsFor(dt,dist,F.d.plate);if(r.length){per[dt]=r;n+=r.length;}});
  var msg='«'+F.d.plate+'» — '+dn(dist)+'\n'+(n?'Tanlangan davrdagi '+n+' ta GPS yozuvi o\'chiriladi.':'Davrda GPS yozuvi yo\'q.');
  if(mark)msg+='\nBundan keyin ham yangi kelgan GPSda bu mashina '+dn(dist)+' hisobotlariga qo\'shilmaydi (belgini shu oynada olib tashlash mumkin).';
  if(!confirm(msg+'\n\nDavom etaymi? (Ctrl+Z bilan qaytarish mumkin)'))return;
  try{snap('DXSH tekshiruvi: '+F.d.plate+' GPS '+(mark?'tegishli emas':'o\'chirildi'));}catch(e){}
  Object.keys(per).forEach(function(dt){gDrop(dt,per[dt]);});
  if(mark){var k='',l='';try{k=ckey(F.d.plate);l=plateLetters(F.d.plate);}catch(e){}var IL=ignList();
    if(!IL.some(function(e){return e.d===dist&&e.k===k&&e.l===l;}))IL.push({d:dist,k:k,l:l,p:F.d.plate});PS='';}
  dkAfter((mark?'🚫 ':'🗑 ')+F.d.plate+' — '+dn(dist)+': '+n+' ta GPS yozuvi o\'chirildi'+(mark?', keyin ham hisoblanmaydi':''));}
/* «Bu tumanga tegishli emas» ro'yxati — keyin Wialon yoki boshqa qurilmadan kelgan GPS ham shu tumandan olib tashlanadi */
function ignList(){var m=DB.meta||(DB.meta={});if(!Array.isArray(m.pgGpsNot))m.pgGpsNot=[];return m.pgGpsNot;}
var PS='';
function gSig(){var g=DB.gps||{},ks=Object.keys(g),t=0;for(var i=0;i<ks.length;i++)t+=(g[ks[i]]||[]).length;return ks.length+':'+t;}
function purgeIgn(){var IL=DB&&DB.meta&&DB.meta.pgGpsNot;if(!IL||!IL.length)return 0;var sg=gSig();if(sg===PS)return 0;
  var M={};IL.forEach(function(e){(M[e.k]=M[e.k]||[]).push(e);});var n=0;
  Object.keys(DB.gps||{}).forEach(function(dt){var A=DB.gps[dt];if(!A||!A.length)return;
    var B=A.filter(function(r){var k='';try{k=ckey(r.plate);}catch(e){}var es=M[k];if(!es)return true;var dz=distForGeo(r.geozone),x='';try{x=plateLetters(r.plate);}catch(e){}
      return !es.some(function(e){return e.d===dz&&(!e.l||!x||x===e.l);});});
    if(B.length!==A.length){n+=A.length-B.length;DB.gps[dt]=B;}});
  PS=gSig();if(n){try{dirty();}catch(e){}try{renderAll();}catch(e){}}return n;}
window.__pgPurgeIgn=purgeIgn;
setInterval(function(){try{purgeIgn();}catch(e){}},5000);
function dkFind(dist,name,pk){var r=range(),G=dxCompute(r.from,r.to,curDist()==='all'?'all':curDist()),x=G[dist]&&G[dist][name];return x&&x.det[pk]?{x:x,d:x.det[pk]}:null;}
function dkAfter(msg){try{dirty();}catch(e){}try{renderOylikSvod();}catch(e){}dkRender();try{toast('topMsg',msg,'ok');}catch(e){}}
function dkSet(ref){var a=ref.split('|'),dist=a[0],name=a[1],pk=a.slice(2).join('|'),F=dkFind(dist,name,pk);if(!F)return;
  var s=document.querySelector('#pgDxk select[data-dxsel="'+window.CSS.escape(ref)+'"]'),id=s&&s.value;if(!id){alert('Avval yangi DXSHni tanlang.');return;}
  var to=mchjById(id),dates=Object.keys(F.d.dates),rows=[];dates.forEach(function(dt){jRowsFor(dt,dist,F.d.plate).forEach(function(r){rows.push(r);});});
  var lm=null;try{lm=__pgListDxsh(F.d.plate,dist,false);}catch(e){}
  if(!confirm('«'+F.d.plate+'» — '+dn(dist)+'\n'+(rows.length?rows.length+' ta daftar qatori':'Daftarda qatori yo\'q (faqat GPS)')+' «'+(name||'DXSH aniqlanmagan')+'» dan «'+to.name+'» ga o\'tkaziladi.\n\nDavom etaymi?'))return;
  var relink=!rows.length||!lm||lm.id===id?true:confirm('Texnikalar ro\'yxatida bu mashina «'+lm.name+'» DXSHida turibdi.\n\nOK — ro\'yxatda ham «'+to.name+'» ga o\'tkazaman (keyingi safar o\'zi shu chiqadi)\nBekor — faqat shu daftar qatorlari uchun');
  try{snap('DXSH tekshiruvi: '+F.d.plate+' → '+to.name);}catch(e){}
  rows.forEach(function(r){r.dxshId=id;if(relink||(lm&&lm.id===id))delete r.dxU;else r.dxU=1;});
  if(relink&&!(lm&&lm.id===id))try{window.__pgRelinkDxsh(F.d.plate,id);}catch(e){}
  dkAfter('✅ '+F.d.plate+' — 🏢 '+to.name+(rows.length?' ('+rows.length+' ta qator)':''));}
function dkRows(ref){var a=ref.split('|'),dist=a[0],name=a[1],dt=a[a.length-1],pk=a.slice(2,-1).join('|'),F=dkFind(dist,name,pk);if(!F)return null;
  return {dist:dist,dt:dt,plate:F.d.plate,rows:jRowsFor(dt,dist,F.d.plate)};}
function dkDel(ref){var o=dkRows(ref);if(!o||!o.rows.length)return;
  if(!confirm('«'+o.plate+'» — '+dn(o.dist)+', '+fd(o.dt)+'\nKunlik daftardan '+o.rows.length+' ta qatnov qatori o\'chiriladi.\n\nO\'chiraymi? (Ctrl+Z bilan qaytarish mumkin)'))return;
  try{snap('DXSH tekshiruvi: '+o.plate+' '+o.dt+' o\'chirildi');}catch(e){}
  var J=DB.journal[o.dt]||{};J[o.dist]=(J[o.dist]||[]).filter(function(r){return o.rows.indexOf(r)<0;});
  dkAfter('🗑 '+o.plate+' — '+fd(o.dt)+': '+o.rows.length+' ta qator o\'chirildi');}
function dkMove(ref){var o=dkRows(ref);if(!o||!o.rows.length)return;
  var s=document.querySelector('#pgDxk select[data-mvsel="'+window.CSS.escape(ref)+'"]'),nd=s&&s.value;if(!nd){alert('Avval qaysi tumanga ko\'chirishni tanlang.');return;}
  if(!confirm('«'+o.plate+'» — '+fd(o.dt)+'\n'+o.rows.length+' ta daftar qatori ko\'chiriladi:\n'+dn(o.dist)+' → '+dn(nd)+'.\n\nDavom etaymi?'))return;
  try{snap('DXSH tekshiruvi: '+o.plate+' '+o.dt+' → '+dn(nd));}catch(e){}
  var J=DB.journal[o.dt]||(DB.journal[o.dt]={});J[o.dist]=(J[o.dist]||[]).filter(function(r){return o.rows.indexOf(r)<0;});(J[nd]=J[nd]||[]).push.apply(J[nd],o.rows);
  dkAfter('↪ '+o.plate+' — '+fd(o.dt)+': '+dn(nd)+' ga ko\'chirildi');}
var DKCSS='#pgDxk{position:fixed;inset:0;background:rgba(10,20,30,.55);z-index:99990;display:flex;align-items:flex-start;justify-content:center;padding:3vh 2vw;overflow:auto}'+
 '#pgDxk .dk-box{background:var(--card,#fff);color:var(--ink,#16202a);border-radius:14px;max-width:1100px;width:100%;padding:16px 18px;box-shadow:0 20px 60px rgba(0,0,0,.35)}'+
 '#pgDxk .dk-h{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:6px}#pgDxk .dk-h h3{margin:0;font-size:18px}'+
 '#pgDxk .dk-top{display:flex;flex-wrap:wrap;gap:6px 16px;align-items:center;margin:4px 0}#pgDxk .dk-chk{display:inline-flex;gap:6px;align-items:center;cursor:pointer;font-weight:600}'+
 '#pgDxk .dk-hint,#pgDxk .dk-s{font-size:12.5px;opacity:.8}#pgDxk .dk-hint{margin:4px 0 10px}#pgDxk .dk-empty{padding:20px;text-align:center}'+
 '#pgDxk table{border-collapse:collapse;width:100%;font-size:13.5px}#pgDxk th,#pgDxk td{border:1px solid rgba(127,127,127,.3);padding:5px 7px;text-align:left;vertical-align:top}#pgDxk th{background:rgba(127,127,127,.12)}'+
 '#pgDxk td.n{text-align:right;white-space:nowrap}#pgDxk .dk-r{cursor:pointer}#pgDxk .dk-r:hover{background:rgba(80,140,220,.1)}#pgDxk .dk-rb{background:rgba(220,50,50,.08)}#pgDxk .dk-rw{background:rgba(230,170,20,.08)}'+
 '#pgDxk .dk-b,#pgDxk .dk-w{display:inline-block;border-radius:8px;padding:1px 7px;margin:1px 0;font-size:12px;font-weight:600}#pgDxk .dk-b{background:#fde2e2;color:#a31616}#pgDxk .dk-w{background:#fff1cc;color:#7a5600}#pgDxk .dk-i{display:inline-block;border-radius:8px;padding:1px 7px;margin:1px 0;font-size:12px;font-weight:600;background:#e8edf2;color:#3a4a5a}'+
 '#pgDxk .dk-del{color:#b42318 !important;border:1px solid #e3a3a3 !important}#pgDxk .dk-gact .dk-del{font-weight:700}#pgDxk .dk-ign{margin-top:12px;padding:8px 10px;border:1px dashed rgba(127,127,127,.5);border-radius:10px;font-size:13px}#pgDxk .dk-ign div{margin-top:4px}'+
 '#pgDxk .dk-x>td{background:rgba(127,127,127,.06);padding:8px}#pgDxk .dk-p{border:1px solid rgba(127,127,127,.3);border-radius:10px;padding:8px;margin:6px 0;background:var(--card,#fff)}'+
 '#pgDxk .dk-act{margin:6px 0;display:flex;flex-wrap:wrap;gap:6px;align-items:center}#pgDxk select{max-width:280px;padding:3px 6px}#pgDxk .dk-d{font-size:12.5px;margin-top:4px}#pgDxk .dk-del{color:#b42318}';
function dkRender(){var b=$('pgDxkBody');if(b)b.innerHTML=L(dkBody());}
function openDxk(){var m=$('pgDxk');if(m)m.remove();
  if(!$('pgDxkCss')){var st=document.createElement('style');st.id='pgDxkCss';st.textContent=DKCSS;document.head.appendChild(st);}
  m=document.createElement('div');m.id='pgDxk';m.className='no-print';
  m.innerHTML='<div class="dk-box"><div class="dk-h"><h3>'+L('🔎 DXSH tekshiruvi — qaysi tumanga qaysi DXSH qo\'shilgan')+'</h3><button type="button" class="btn ghost sm" data-dkclose="1">'+L('✕ Yopish')+'</button></div><div id="pgDxkBody"></div></div>';
  document.body.appendChild(m);dkRender();
  m.addEventListener('click',function(e){var t=e.target;if(t===m||(t.closest&&t.closest('[data-dkclose]'))){m.remove();return;}
    var b=t.closest&&t.closest('button');
    if(b&&b.dataset.dxset){dkSet(b.dataset.dxset);return;}if(b&&b.dataset.gdel){dkGDel(b.dataset.gdel);return;}if(b&&b.dataset.gdelall){dkGAll(b.dataset.gdelall,false);return;}if(b&&b.dataset.gnot){dkGAll(b.dataset.gnot,true);return;}if(b&&b.dataset.unign){var IL=ignList(),i=+b.dataset.unign,e=IL[i];if(e&&confirm('«'+e.p+'» uchun «'+dn(e.d)+'ga tegishli emas» belgisi olib tashlansinmi?\nO\'chirilgan GPS yozuvlari o\'zi qaytmaydi (Ctrl+Z yoki Wialondan qayta olish bilan qaytadi).')){try{snap('Belgi olib tashlandi: '+e.p);}catch(x){}IL.splice(i,1);dkAfter('↩ '+e.p+' — belgi olib tashlandi');}return;}if(b&&b.dataset.del){dkDel(b.dataset.del);return;}if(b&&b.dataset.mv){dkMove(b.dataset.mv);return;}
    if(t.closest&&t.closest('select,input,label'))return;
    var r=t.closest&&t.closest('tr[data-dk]');if(r){var k=r.getAttribute('data-dk');DK.open[k]=!DK.open[k];dkRender();}});
  m.addEventListener('change',function(e){if(e.target.id==='dkOnly'){DK.only=e.target.checked;dkRender();}});
  document.addEventListener('keydown',function esc(e){if(e.key==='Escape'&&$('pgDxk')){$('pgDxk').remove();document.removeEventListener('keydown',esc);}});
}
window.openDxshCheck=openDxk;

/* tugmalar */
function btn(id,txt,fn,after){var b=$(id);if(!b){b=document.createElement('button');b.id=id;b.type='button';b.className='btn';b.textContent=txt;after.insertAdjacentElement('afterend',b);}b.onclick=fn;return b;}
function hook(){
  var sc0=$('solChips');if(sc0&&!$('solPrintBtn')){var sb=document.createElement('button');sb.id='solPrintBtn';sb.type='button';sb.className='btn gold';sb.style.marginTop='10px';sb.textContent='🖨 Chop etish / PDF (tanlangan kun va tuman)';sb.onclick=printSol;sc0.insertAdjacentElement('afterend',sb);}
  var p=$('p-oyliksvod');if(!p)return;
  var main=p.querySelector('button[onclick="printOylikSvod()"]');if(!main)return;
  var v1=btn('svodV1Btn','🖨 1) Daftar bo\'yicha',window.printSvodDaftar,main);v1.className='btn gold';
  var v2=btn('svodV2Btn','🖨 2) GPS bo\'yicha (real holat)',window.printSvodGps,v1);v2.className='btn gold';
  var a=btn('svodDistAllBtn','🖨 Barcha tumanlar (bitta varaq)',printDistAll,v2);
  var e=$('svodAllBtn');if(e){e.onclick=printEach;}else e=btn('svodAllBtn','🖨 Hamma tumanlar (har biri alohida A4)',printEach,a);
  var dx=btn('svodDxBtn','🖨 DXSH kesimida',printDx,e);
  var ck=btn('svodDxkBtn','🔎 DXSH tekshiruvi',openDxk,dx);ck.title='Qaysi tumanga qaysi DXSH qo\'shilganini ko\'rish va noto\'g\'risini tuzatish';
  var sc=$('solChips');if(sc&&!$('solPrintBtn')){var sb=document.createElement('button');sb.id='solPrintBtn';sb.type='button';sb.className='btn gold';sb.style.marginTop='10px';sb.textContent='🖨 Chop etish / PDF (tanlangan kun va tuman)';sb.onclick=printSol;sc.insertAdjacentElement('afterend',sb);}
  ['svodFrom','svodTo'].forEach(function(id){var i=$(id);if(i&&!i.__svpB){i.__svpB=1;i.addEventListener('blur',function(){if(!i.value){var r=range();i.value=id==='svodFrom'?r.from:r.to;try{renderOylikSvod();}catch(_){}}});}});
}
function picker(){
  var p=$('p-oyliksvod'),row=p&&p.querySelector('.row.no-print');if(!row)return;
  var box=$('svodPick');
  if(!box){box=document.createElement('div');box.id='svodPick';box.className='card no-print';box.style.cssText='padding:10px 14px;margin:8px 0';row.insertAdjacentElement('afterend',box);
    box.addEventListener('change',function(e){var t=e.target;if(!t||!t.dataset.id)return;var off=offIds().filter(function(x){return x!==t.dataset.id;});if(!t.checked)off.push(t.dataset.id);localStorage.setItem('pgSvodOff',JSON.stringify(off));cnt();});
    box.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button[data-a]');if(!b)return;var a=b.getAttribute('data-a');
      localStorage.setItem('pgSvodOff',JSON.stringify(a==='none'?actDists().map(function(d){return d.id;}):[]));draw();});}
  function cnt(){var c=box.querySelector('.cnt');if(c)c.textContent=selIds().length+' / '+actDists().length+' ta tuman tanlangan';}
  function draw(){var off=offIds();
    box.innerHTML='<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px"><b>🖨 Chop etishga kiradigan tumanlar:</b><button type="button" class="btn ghost sm" data-a="all">Hammasi</button><button type="button" class="btn ghost sm" data-a="none">Hech biri</button><span class="hint cnt" style="display:inline"></span></div><div style="display:flex;flex-wrap:wrap;gap:6px 16px;margin-top:8px">'+
      actDists().map(function(d){return '<label style="display:inline-flex;gap:6px;align-items:center;cursor:pointer;white-space:nowrap"><input type="checkbox" data-id="'+E(d.id)+'"'+(off.indexOf(d.id)<0?' checked':'')+'>'+E(d.name)+'</label>';}).join('')+'</div>';cnt();}
  var sig=actDists().map(function(d){return d.id;}).join(',');if(box.__sig!==sig){box.__sig=sig;draw();}
  box.style.display=curDist()==='all'?'':'none';
}
window.addEventListener('change',function(e){if(e.target&&e.target.id==='svodDist')picker();},true);
document.addEventListener('click',function(e){var t=e.target&&e.target.closest&&e.target.closest('.tab[data-t="oyliksvod"]');if(t)setTimeout(function(){try{picker();}catch(x){}},0);},true);
setInterval(function(){try{if($('p-oyliksvod')&&$('p-oyliksvod').classList.contains('active'))picker();}catch(e){}},1500);
hook();document.addEventListener('DOMContentLoaded',hook);window.addEventListener('load',function(){hook();setTimeout(hook,1500);});
var tries=0,iv=setInterval(function(){hook();if(++tries>20||$('svodDxkBtn')&&$('solPrintBtn')&&$('svodAllBtn')&&$('svodAllBtn').onclick===printEach)clearInterval(iv);},1000);
})();
/* v8 TEZLIK: Excel kutubxonasini eksport tugmasi bor bo'limlar ochilganda fonda (asinxron, alohida oqimda kompilyatsiya) yuklab qo'yish —
   «Excel» bosilganda kutish bo'lmaydi. Kutubxona keshda bo'lgani uchun qo'shimcha trafik yo'q. */
(function(){
  var want={oyliksvod:1,tahlil:1,jamlanma:1,davrhisobot:1,oylik:1,hisobot:1,gps:1,solishtirish:1,cross:1,mashinalar:1,texnika:1},busy=0;
  function pre(){if(window.XLSX||busy)return;var e=document.getElementById('lib-xlsx'),u=e&&e.getAttribute('data-src');if(!u)return;busy=1;
    var go=function(){if(window.XLSX)return;var s=document.createElement('script');s.src=u;s.async=true;s.onerror=function(){busy=0;};document.head.appendChild(s);};
    if(window.requestIdleCallback)requestIdleCallback(go,{timeout:2500});else setTimeout(go,800);}
  document.addEventListener('click',function(e){var t=e.target&&e.target.closest&&e.target.closest('.tab[data-t]');if(t&&want[t.dataset.t])pre();},true);
  var st=document.createElement('style');st.id='pg-v8-perf-css';
  st.textContent='#tahlilPrintCard{content-visibility:auto;contain-intrinsic-size:auto 3000px}@media print{#tahlilPrintCard{content-visibility:visible}}';
  document.head.appendChild(st);
})();
