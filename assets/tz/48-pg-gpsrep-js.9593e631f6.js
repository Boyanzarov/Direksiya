/* v8.14: GPS va daftar hisobotlari («GPS» bo'limi tepasida).
   1) Oylik GPS qatnovlari: tuman, DXSH va mashina kesimida, kunma-kun (har kuni GPSda nechta, daftarda nechta, farqi),
      kerak bo'lsa poligonga kirgan vaqtlari bilan. Excel va PDF.
   2) GPS to'xtagan mashinalar (oldin GPS bor edi, tanlangan davrda yo'q).
   3) Mashinalar ro'yxati va Wialon (GPS) solishtiruvi: dasturda bor — Wialonda yo'q va aksincha.
   4) DXSH reytingi: GPS va daftar farqi bo'yicha.
   5) G'alati qatnovlar: tunda kirish va qisqa vaqt ichida qayta kirish (chegaralar «Sozlamalar»da).
   6) Kunlik hisobot Telegramga: hozir yuborish va kechki avtomatik hisobot uchun ma'lumot (Worker v10.51 kerak).
   7) Daftar bo'limida: Wialonda (GPSda) hech qachon uchramagan raqam haqida ogohlantirish va o'xshash raqam taklifi.
      Raqam o'zi almashtirilmaydi: foydalanuvchi tasdiqlasa, «Raqam almashtirish» ro'yxatiga qo'shiladi.
   Hisob mavjud funksiyalardan olinadi (svodDxCompute, compareDataForDate, mergedGpsForDay) — boshqa bo'limlardagi
   raqamlar bilan bir xil chiqadi. Hech narsa avtomatik o'chirilmaydi yoki o'zgartirilmaydi. */
(function(){
'use strict';
var $=function(i){return document.getElementById(i);};
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function N(v){v=Math.round(+v||0);var s=String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g,' ');return (v<0?'−':'')+s;}
function S(v){v=Math.round(+v||0);return v>0?'+'+N(v):(v===0?'0':N(v));}
function fd(x){try{return fmtD(x);}catch(e){return x;}}
function dn(id){try{return distName(id);}catch(e){return id;}}
function dnS(id){return String(dn(id)||'').replace(/ tumani$/i,'');}
function ok(){return typeof DB!=='undefined'&&DB&&DB.meta&&DB.gps&&DB.journal&&typeof svodDates==='function'&&typeof ckey==='function';}
function acts(){return (DB.districts||[]).filter(function(d){return d.active!==false;});}
function tday(){return isoLocal(new Date());}
function addD(iso,n){var d=new Date(+iso.slice(0,4),+iso.slice(5,7)-1,+iso.slice(8,10));d.setDate(d.getDate()+n);return isoLocal(d);}
function lastOfMonth(iso){return isoLocal(new Date(+iso.slice(0,4),+iso.slice(5,7),0));}
function cv(s){try{return window.__pgCyr?window.__pgCyr(s):s;}catch(e){return s;}}
function cvH(h){try{return window.__pgCyrHtml?window.__pgCyrHtml(h):h;}catch(e){return h;}}
function hm(t){return String(t||'').slice(0,5);}
function tm(t){try{var m=toMin(t);return m==null?null:m;}catch(e){var x=String(t||'').match(/^(\d{1,2}):(\d{2})/);return x?(+x[1])*60+(+x[2]):null;}}
function plateKeyN(p){try{return normPlate(p);}catch(e){return String(p||'');}}
function dxOf(date,dist,plate){try{var r=window.__pgRowDx?window.__pgRowDx(date,dist,plate):null;if(r&&r.m)return r.m.name||'';}catch(e){}
  try{var m=mchjForPlate(plate,dist);return m&&m.name?m.name:'';}catch(e){return '';}}
function NODX(){return 'DXSH belgilanmagan';}
function ONE(s){return String(s||'').replace(/\s+/g,' ').trim();}

/* ================= holat ================= */
var LS='pgGrSt';
function loadSt(){try{return JSON.parse(localStorage.getItem(LS)||'{}')||{};}catch(e){return {};}}
var P=loadSt();
var ST={from:'',to:'',off:P.off||[],times:P.times!==false,dxOff:{},plOff:{},q:'',view:'',data:null,key:''};
function saveSt(){try{localStorage.setItem(LS,JSON.stringify({off:ST.off,times:ST.times}));}catch(e){}}
function selD(){return acts().map(function(d){return d.id;}).filter(function(id){return ST.off.indexOf(id)<0;});}
function initRange(){if(ST.from)return;var t=tday();ST.from=t.slice(0,8)+'01';ST.to=t;}
function okRange(){return /^\d{4}-\d{2}-\d{2}$/.test(ST.from)&&/^\d{4}-\d{2}-\d{2}$/.test(ST.to)&&ST.from<=ST.to;}
function perTxt(){var f=ST.from,t=ST.to;if(f===t)return fd(f);var MON=['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'];
  if(f.slice(8)==='01'&&t===lastOfMonth(f))return f.slice(0,4)+' yil '+MON[+f.slice(5,7)-1]+' oyi ('+fd(f)+' – '+fd(t)+')';return fd(f)+' – '+fd(t);}
function distLine(){var a=acts(),s=selD();if(s.length===a.length)return 'Barcha tumanlar';return s.length?s.map(dnS).join(', '):'tuman tanlanmagan';}

/* ================= GPS kirish vaqtlari (kun bo'yicha indeks) ================= */
var TC={k:-1,v:{}};
function dayIdx(date){var rv=window.__dbRev||0;if(TC.k!==rv){TC.k=rv;TC.v={};}if(TC.v[date])return TC.v[date];
  var rows=[];try{rows=mergedGpsForDay(date)||[];}catch(e){rows=[];}
  var K=vgKeyer(rows.map(function(r){return r&&r.plate;})),M={};
  rows.forEach(function(r){if(!r||!r.plate)return;var d=null;try{d=distForGeo(r.geozone);}catch(e){}if(!d)return;var k=d+'|'+K(r.plate);(M[k]=M[k]||[]).push(r);});
  Object.keys(M).forEach(function(k){M[k].sort(function(x,y){return (tm(x.tin)||0)-(tm(y.tin)||0);});});
  var o={M:M,K:K};TC.v[date]=o;return o;}
function gRows(date,dist,plate){var o=dayIdx(date);return o.M[dist+'|'+o.K(plate)]||[];}
function gTimes(date,dist,plate){return gRows(date,dist,plate).map(function(r){return hm(r.tin)+(r.tout?'–'+hm(r.tout):'');});}

/* ================= 1) asosiy hisob ================= */
function compute(){
  var ids=selD(),key=(window.__dbRev||0)+'|'+ST.from+'|'+ST.to+'|'+ids.join(',');
  if(ST.data&&ST.key===key)return ST.data;
  var G={};try{G=window.svodDxCompute(ST.from,ST.to,'all')||{};}catch(e){console.warn('gpsrep',e);G={};}
  var items=[];
  ids.forEach(function(id){var D=G[id]||{};Object.keys(D).forEach(function(nm){var x=D[nm];Object.keys(x.det||{}).forEach(function(pk){var d=x.det[pk],g=0,j=0,miss=0,ext=0,days=0;
    Object.keys(d.dates||{}).forEach(function(dt){var q=d.dates[dt];g+=q.g||0;j+=q.j||0;if((q.g||0)>(q.j||0))miss+=q.g-q.j;else ext+=(q.j||0)-(q.g||0);if(q.g||q.j)days++;});
    items.push({dist:id,dn:dnS(id),dx:nm||NODX(),plate:d.plate,pk:pk,dates:d.dates||{},g:g,j:j,miss:miss,ext:ext,days:days,key:id+'|'+(nm||'')+'|'+pk});});});});
  items.sort(function(a,b){return a.dn.localeCompare(b.dn)||a.dx.localeCompare(b.dx)||a.plate.localeCompare(b.plate);});
  ST.data=items;ST.key=key;return items;}
function dxK(it){return it.dist+'|'+it.dx;}
function picked(items){return items.filter(function(it){return !ST.dxOff[dxK(it)]&&!ST.plOff[it.key];});}
function aggr(items){var D={},ord=[];items.forEach(function(it){var d=D[it.dist];if(!d){d=D[it.dist]={id:it.dist,dn:it.dn,g:0,j:0,miss:0,ext:0,n:0,dx:{},dxo:[]};ord.push(it.dist);}
  var x=d.dx[it.dx];if(!x){x=d.dx[it.dx]={name:it.dx,g:0,j:0,miss:0,ext:0,n:0,it:[]};d.dxo.push(it.dx);}
  [d,x].forEach(function(o){o.g+=it.g;o.j+=it.j;o.miss+=it.miss;o.ext+=it.ext;o.n++;});x.it.push(it);});
  var T={g:0,j:0,miss:0,ext:0,n:0};ord.forEach(function(id){var d=D[id];T.g+=d.g;T.j+=d.j;T.miss+=d.miss;T.ext+=d.ext;T.n+=d.n;});
  return {D:D,ord:ord,T:T};}

/* ================= 2) GPS to'xtagan mashinalar ================= */
function stopped(){
  var ids=selD(),pre=addD(ST.from,-60),preTo=addD(ST.from,-1),all=[],pd=svodDates(pre,preTo),cd=svodDates(ST.from,ST.to);
  pd.concat(cd).forEach(function(d){(DB.gps[d]||[]).forEach(function(r){if(r&&r.plate)all.push(r.plate);});});
  var K=vgKeyer(all),A={},inP={};
  pd.forEach(function(d){(DB.gps[d]||[]).forEach(function(r){if(!r||!r.plate)return;var k=K(r.plate);if(!k)return;var dz=null;try{dz=distForGeo(r.geozone);}catch(e){}
    var x=A[k]||(A[k]={k:k,plate:r.plate,last:d,dist:dz,n:0});x.n++;if(d>=x.last){x.last=d;if(dz)x.dist=dz;}if(String(r.plate).length>String(x.plate).length)x.plate=r.plate;});});
  cd.forEach(function(d){(DB.gps[d]||[]).forEach(function(r){if(r&&r.plate)inP[K(r.plate)]=1;});});
  var J={};cd.forEach(function(d){var day=DB.journal[d]||{};Object.keys(day).forEach(function(dist){(day[dist]||[]).forEach(function(r){if(!r||!r.plate)return;var k=K(r.plate);if(!A[k])return;J[k]=(J[k]||0)+1;});});});
  return Object.keys(A).filter(function(k){var x=A[k];return !inP[k]&&x.dist&&ids.indexOf(x.dist)>=0;}).map(function(k){var x=A[k];
    return {plate:ONE(x.plate),dist:x.dist,dn:dnS(x.dist),dx:dxOf(x.last,x.dist,x.plate)||'—',last:x.last,n:x.n,j:J[k]||0};})
    .sort(function(a,b){return b.j-a.j||(b.last<a.last?-1:b.last>a.last?1:0)||a.plate.localeCompare(b.plate);});}

/* ================= 3) Mashinalar ro'yxati va Wialon ================= */
function wialonCmp(){
  var ids=selD(),allIds=acts().length===ids.length,from=addD(ST.to,-89),days=svodDates(from,ST.to),prog=[],all=[];
  Object.keys(DB.vehicles||{}).forEach(function(p){var v=DB.vehicles[p]||{};prog.push({plate:p,dist:v.homeDist||v.dist||'',dx:''});});
  (DB.mchj||[]).forEach(function(m){if(!m)return;(m.plates||[]).forEach(function(p){if(p)prog.push({plate:p,dist:m.tumanId||'',dx:m.name||''});});});
  prog=prog.filter(function(x){try{return !!ckey(x.plate);}catch(e){return false;}});
  prog.forEach(function(x){all.push(x.plate);});
  days.forEach(function(d){(DB.gps[d]||[]).forEach(function(r){if(r&&r.plate)all.push(r.plate);});});
  var K=vgKeyer(all),W={},PG={};
  days.forEach(function(d){(DB.gps[d]||[]).forEach(function(r){if(!r||!r.plate)return;var k=K(r.plate);if(!k)return;var dz=null;try{dz=distForGeo(r.geozone);}catch(e){}
    var x=W[k]||(W[k]={plate:r.plate,n:0,last:d,dc:{}});x.n++;if(d>x.last)x.last=d;if(dz)x.dc[dz]=(x.dc[dz]||0)+1;if(String(r.plate).length>String(x.plate).length)x.plate=r.plate;});});
  prog.forEach(function(x){var k=K(x.plate);var o=PG[k]||(PG[k]={plate:x.plate,dist:'',dx:''});if(x.dist&&!o.dist)o.dist=x.dist;if(x.dx&&!o.dx)o.dx=x.dx;if(String(x.plate).length>String(o.plate).length)o.plate=x.plate;});
  var JC={};days.forEach(function(d){var day=DB.journal[d]||{};Object.keys(day).forEach(function(dist){(day[dist]||[]).forEach(function(r){if(r&&r.plate){var k=K(r.plate);JC[k]=(JC[k]||0)+1;}});});});
  var inDist=function(id){return id?ids.indexOf(id)>=0:allIds;};
  var noW=Object.keys(PG).filter(function(k){return !W[k]&&inDist(PG[k].dist);}).map(function(k){var o=PG[k];return {plate:ONE(o.plate),dist:o.dist,dn:o.dist?dnS(o.dist):'—',dx:o.dx||'—',j:JC[k]||0};})
    .sort(function(a,b){return b.j-a.j||a.dn.localeCompare(b.dn)||a.plate.localeCompare(b.plate);});
  var noP=Object.keys(W).filter(function(k){if(PG[k])return false;var x=W[k],best='',bn=0;Object.keys(x.dc).forEach(function(d){if(x.dc[d]>bn){bn=x.dc[d];best=d;}});x.dist=best;return inDist(best);})
    .map(function(k){var x=W[k];return {plate:ONE(x.plate),dist:x.dist,dn:x.dist?dnS(x.dist):'—',n:x.n,last:x.last,j:JC[k]||0};})
    .sort(function(a,b){return b.n-a.n||a.plate.localeCompare(b.plate);});
  return {noW:noW,noP:noP,from:from,to:ST.to};}

/* ================= 4) DXSH reytingi ================= */
function ranking(){var A=aggr(picked(compute())),L=[];
  A.ord.forEach(function(id){var d=A.D[id];d.dxo.forEach(function(nm){var x=d.dx[nm];L.push({dist:id,dn:d.dn,name:nm,n:x.n,g:x.g,j:x.j,miss:x.miss,ext:x.ext,mis:x.miss+x.ext,pct:x.g?Math.round((x.miss+x.ext)*1000/x.g)/10:(x.j?100:0)});});});
  L.sort(function(a,b){return b.mis-a.mis||b.pct-a.pct||a.name.localeCompare(b.name);});return L;}

/* ================= 5) G'alati qatnovlar ================= */
function oddCfg(){var o=DB.meta.grOdd||{};var nf=/^\d{1,2}:\d{2}$/.test(o.nf||'')?o.nf:'22:00',nt=/^\d{1,2}:\d{2}$/.test(o.nt||'')?o.nt:'05:00',rep=+o.rep;if(!(rep>0))rep=40;return {nf:nf,nt:nt,rep:rep};}
function oddTrips(){var c=oddCfg(),nf=tm(c.nf),nt=tm(c.nt),ids=selD(),out=[];
  var isN=function(m){if(m==null)return false;return nf>nt?(m>=nf||m<nt):(m>=nf&&m<nt);};
  svodDates(ST.from,ST.to).forEach(function(date){if(!(DB.gps[date]||[]).length)return;var o=dayIdx(date);
    Object.keys(o.M).forEach(function(k){var dist=k.split('|')[0];if(ids.indexOf(dist)<0)return;var L=o.M[k],prevEnd=null;
      L.forEach(function(r){var m=tm(r.tin),why=[];if(isN(m))why.push('tunda kirgan');
        if(prevEnd!=null&&m!=null&&m>=prevEnd&&m-prevEnd<c.rep)why.push('qayta kirish: '+(m-prevEnd)+' daqiqadan keyin');
        var e=tm(r.tout);prevEnd=e!=null?e:m;
        if(why.length){var dx=dxOf(date,dist,r.plate)||NODX();if(ST.dxOff[dist+'|'+dx])return;out.push({date:date,dist:dist,dn:dnS(dist),dx:dx,plate:ONE(r.plate),tin:hm(r.tin),tout:hm(r.tout),geo:ONE(r.geozone),why:why.join('; ')});}});});});
  return out;}

/* ================= 6) kunlik Telegram hisoboti ================= */
function dailyMsgs(date,stamp){
  var rows=[];try{rows=compareDataForDate(date,'all',true)||[];}catch(e){rows=[];}
  var ids=acts().map(function(d){return d.id;}),T={g:0,j:0},BD={},diff=[];
  rows.forEach(function(r){if(ids.indexOf(r.dist)<0)return;var b=BD[r.dist]||(BD[r.dist]={g:0,j:0,nd:0});b.g+=r.gCnt||0;b.j+=r.jCnt||0;T.g+=r.gCnt||0;T.j+=r.jCnt||0;
    if((r.gCnt||0)!==(r.jCnt||0))b.nd++;
    if((r.gCnt||0)!==(r.jCnt||0))diff.push({plate:ONE(r.plate),dist:r.dist,dx:dxOf(date,r.dist,r.plate),g:r.gCnt||0,j:r.jCnt||0});});
  diff.sort(function(a,b){return Math.abs(b.g-b.j)-Math.abs(a.g-a.j)||a.plate.localeCompare(b.plate);});
  var h='📊 <b>Kunlik hisobot: '+fd(date)+'</b>\nGPSda <b>'+T.g+'</b> qatnov, daftarda <b>'+T.j+'</b> qatnov, farq (daftar − GPS): <b>'+S(T.j-T.g)+'</b>.'+(stamp?'\n<i>Ma\'lumot holati: '+stamp+'</i>':'')+'\n';
  var dl=Object.keys(BD).sort(function(a,b){return dnS(a).localeCompare(dnS(b));});
  if(dl.length)h+='\n<b>Tumanlar:</b>\n'+dl.map(function(id){var b=BD[id];return '• '+E(dnS(id))+': GPS '+b.g+', daftar '+b.j+(b.j!==b.g?' ('+S(b.j-b.g)+')':'')+(b.nd?', farq bor: '+b.nd+' ta mashina':' ✅');}).join('\n')+'\n';
  else h+='\nBu kun uchun GPS va daftar ma\'lumoti yo\'q.\n';
  var out=[];
  if(!diff.length){h+=dl.length?'\n✅ Barcha mashinalarda GPS va daftar teng.':'';out.push(h);return out;}
  h+='\n<b>Farq bor mashinalar: '+diff.length+' ta</b>\n';
  diff.forEach(function(x){var line='• '+E(x.plate)+' ('+E(dnS(x.dist))+(x.dx?' · '+E(x.dx):'')+'): GPS '+x.g+', daftar '+x.j+'\n';
    if((h+line).length>3300){out.push(h);h='📊 <b>Kunlik hisobot: '+fd(date)+' (davomi)</b>\n';}h+=line;});
  out.push(h);return out.slice(0,6);}
function WK(){try{return (((DB.meta&&DB.meta.tgUrl)||localStorage.getItem('pgWorker')||'https://direksiyapoligonbot.rumaysoyim.workers.dev')+'').trim().replace(/\/$/,'');}catch(e){return 'https://direksiyapoligonbot.rumaysoyim.workers.dev';}}
function tgCfg(){var o=DB.meta.grTg||{};var h=+o.hour;if(!(h>=0&&h<=23))h=21;return {on:o.on!==false,hour:h};}
function nowHM(){var d=new Date();return fd(isoLocal(d))+' '+('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);}
async function sendNow(date){
  var msgs=dailyMsgs(date,nowHM()).map(function(m){return cvH(m);}),tok=await window.__fbToken();
  for(var i=0;i<msgs.length;i++){var r=await fetch(WK()+'/notify',{method:'POST',headers:{Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:JSON.stringify({text:msgs[i]})}),j={};try{j=await r.json();}catch(e){}
    if(!(r.ok&&j.ok))throw new Error((j.error||('Server javobi: '+r.status))+(i?' ('+i+' ta xabar yuborildi)':''));await new Promise(function(z){setTimeout(z,450);});}
  return msgs.length;}
/* Kechki avtomatik hisobot: dastur ochiq turganda bugungi hisob Worker'ga yuboriladi (o'zgarganda, ko'pi bilan 20 daqiqada bir).
   Worker belgilangan soatda Telegramga yozadi. Worker hali yangilanmagan bo'lsa (404) — shu oynada boshqa urinilmaydi. */
var PUSH={no:false,busy:false};
function pushSig(s){var h=0;for(var i=0;i<s.length;i++){h=(h*31+s.charCodeAt(i))|0;}return String(h);}
async function pushTick(force){
  if(PUSH.no||PUSH.busy||!ok()||typeof window.__fbToken!=='function')return;
  if(!Object.keys(DB.gps).length&&!Object.keys(DB.journal).length)return;
  var c=tgCfg(),date=tday(),body0=dailyMsgs(date,'').map(function(m){return cvH(m);}),sig=pushSig(JSON.stringify([date,body0,c]));
  var last={};try{last=JSON.parse(localStorage.getItem('pgGrPush')||'{}')||{};}catch(e){}
  if(!force&&last.sig===sig)return;if(!force&&last.t&&Date.now()-last.t<20*60000&&last.sig!==undefined&&last.date===date)return;
  PUSH.busy=true;
  try{var tok=await window.__fbToken(),msgs=dailyMsgs(date,nowHM()).map(function(m){return cvH(m);});
    var r=await fetch(WK()+'/gr/push',{method:'POST',headers:{Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:JSON.stringify({date:date,msgs:msgs,on:c.on,hour:c.hour})});
    if(r.status===404||r.status===401||r.status===403){PUSH.no=true;}else if(r.ok){try{localStorage.setItem('pgGrPush',JSON.stringify({sig:sig,t:Date.now(),date:date}));}catch(e){}}
  }catch(e){}
  PUSH.busy=false;}
window.__pgGrPush=pushTick;window.__pgGrDaily=dailyMsgs;

/* ================= Excel ================= */
function sheetName(s){return cv(s).replace(/[\[\]:*?\/\\]/g,' ').slice(0,31);}
function aoaC(a,plateCols){return a.map(function(r){return r.map(function(v,i){return typeof v==='string'&&(!plateCols||plateCols.indexOf(i)<0)?cv(v):v;});});}
function addSheet(wb,name,a,plateCols,widths){var ws=XLSX.utils.aoa_to_sheet(aoaC(a,plateCols));if(widths)ws['!cols']=widths.map(function(w){return {wch:w};});XLSX.utils.book_append_sheet(wb,ws,sheetName(name));}
function xlsOk(){try{if(typeof __libXlsx==='function'&&__libXlsx())return true;}catch(e){}return !!window.XLSX;}
function head2(title){return [[title],['Davr',perTxt()],['Tumanlar',distLine()],[]];}
function mainExcel(){
  var it=picked(compute()),A=aggr(it),ds=svodDates(ST.from,ST.to),wb=XLSX.utils.book_new();
  var a=head2('GPS va daftar qatnovlari — tuman va DXSH kesimida');a.push(['№','Tuman','DXSH','Mashina','GPS qatnov','Daftar qatnov','Farq (daftar − GPS)','GPSda bor, daftarda yo\'q','Daftarda bor, GPSda yo\'q']);
  var n=0;A.ord.forEach(function(id){var d=A.D[id];d.dxo.forEach(function(nm){var x=d.dx[nm];a.push([++n,d.dn,nm,x.n,x.g,x.j,x.j-x.g,x.miss,x.ext]);});a.push(['',d.dn+' — jami','',d.n,d.g,d.j,d.j-d.g,d.miss,d.ext]);});
  a.push(['','JAMI','',A.T.n,A.T.g,A.T.j,A.T.j-A.T.g,A.T.miss,A.T.ext]);addSheet(wb,'Jami (DXSH)',a,null,[5,18,28,9,11,12,16,20,20]);
  var b=head2('Mashinalar kesimida');b.push(['№','Davlat raqami','Tuman','DXSH','GPS qatnov','Daftar qatnov','Farq (daftar − GPS)','GPSda bor, daftarda yo\'q','Daftarda bor, GPSda yo\'q','Faol kunlar']);
  it.forEach(function(x,i){b.push([i+1,x.plate,x.dn,x.dx,x.g,x.j,x.j-x.g,x.miss,x.ext,x.days]);});b.push(['','JAMI','','',A.T.g,A.T.j,A.T.j-A.T.g,A.T.miss,A.T.ext,'']);addSheet(wb,'Mashinalar',b,[1],[5,14,16,26,11,12,16,20,20,10]);
  var c=head2('Kunma-kun: har kuni GPSda va daftarda nechta qatnov');var hc=['Sana','Davlat raqami','Tuman','DXSH','GPS qatnov','Daftar qatnov','Farq (daftar − GPS)'];if(ST.times)hc.push('GPS: poligonga kirish–chiqish vaqtlari');c.push(hc);
  it.forEach(function(x){ds.forEach(function(d){var q=x.dates[d];if(!q||(!q.g&&!q.j))return;var r=[fd(d),x.plate,x.dn,x.dx,q.g||0,q.j||0,(q.j||0)-(q.g||0)];if(ST.times)r.push(gTimes(d,x.dist,x.plate).join(', '));c.push(r);});});
  addSheet(wb,'Kunma-kun',c,[1],[11,14,16,26,11,12,16,44]);
  var m=head2('Jadval: mashina × kun (har mashina uchun 2 qator: GPS va daftar)');m.push(['Davlat raqami','Tuman','DXSH',''].concat(ds.map(function(d){return d.slice(8)+'.'+d.slice(5,7);})).concat(['Jami']));
  it.forEach(function(x){var rg=[x.plate,x.dn,x.dx,'GPS'],rj=['','','','Daftar'];ds.forEach(function(d){var q=x.dates[d]||{};rg.push(q.g||0);rj.push(q.j||0);});rg.push(x.g);rj.push(x.j);m.push(rg,rj);});
  addSheet(wb,'Jadval',m,[0],[14,14,24,8].concat(ds.map(function(){return 6;})).concat([7]));
  if(ST.times){var t=head2('GPS qatnovlari (har bir kirish alohida)');t.push(['Sana','Davlat raqami','Tuman','DXSH','Kirish','Chiqish','Geozona']);
    it.forEach(function(x){ds.forEach(function(d){var q=x.dates[d];if(!q||!q.g)return;gRows(d,x.dist,x.plate).forEach(function(r){t.push([fd(d),x.plate,x.dn,x.dx,hm(r.tin),hm(r.tout),ONE(r.geozone)]);});});});
    addSheet(wb,'GPS qatnovlari',t,[1],[11,14,16,26,8,8,40]);}
  XLSX.writeFile(wb,'GPS_daftar_'+ST.from+'_'+ST.to+'.xlsx');return it.length;}
function simpleExcel(title,cols,rows,name,plateCols,widths){var wb=XLSX.utils.book_new(),a=head2(title);a.push(cols);rows.forEach(function(r){a.push(r);});addSheet(wb,name,a,plateCols,widths);XLSX.writeFile(wb,name.replace(/[^A-Za-z0-9]+/g,'_')+'_'+ST.from+'_'+ST.to+'.xlsx');}

/* ================= PDF (varaqlarga o'lchab bo'linadi) ================= */
var TS='border:1px solid #000;padding:3px 6px;font-size:12.5px;line-height:1.2;vertical-align:middle;';
var THS=TS+'background:#e9e9e9;font-weight:700;text-align:center;';
function td(v,al,ex){return '<td style="'+TS+'text-align:'+(al||'center')+';'+(ex||'')+'">'+v+'</td>';}
async function pdfFlow(title,sub,sections,fname,label){
  var B=window.__pgB;if(!B||!window.__pgMakePdf)throw new Error('PDF moduli yuklanmagan');
  var sign=B.SIGN(fd(tday()),null),host=document.createElement('div');host.style.cssText='position:fixed;left:-99999px;top:0;width:794px;height:1123px;visibility:hidden;pointer-events:none';document.body.appendChild(host);
  var pages=[],cn,inn;
  function newPage(first){host.innerHTML=B.PAGE('',sign);cn=host.querySelector('.cn');inn=host.querySelector('.in');
    if(first)cn.innerHTML=B.LH()+'<div style="text-align:center;margin:4px 0 10px"><div style="font-size:19px;font-weight:700;text-transform:uppercase">'+E(title)+'</div><div style="font-size:14px;font-weight:700;margin-top:3px">'+E(sub)+'</div><div style="font-size:12.5px;margin-top:2px">Tumanlar: '+E(distLine())+'</div></div>';}
  function fits(){return cn.scrollHeight<=inn.clientHeight+1;}
  function close(){pages.push(cn.innerHTML);}
  newPage(true);
  sections.forEach(function(sec){
    var head=function(cont){var w=document.createElement('div');w.innerHTML='<div style="font-size:14px;font-weight:700;margin:10px 0 4px">'+E(sec.title)+(cont?' (davomi)':'')+'</div>'+(sec.note&&!cont?'<div style="font-size:11.5px;margin:-2px 0 4px">'+E(sec.note)+'</div>':'')+'<table style="width:100%;border-collapse:collapse"><thead><tr>'+sec.cols.map(function(c){return '<th style="'+THS+'">'+E(c)+'</th>';}).join('')+'</tr></thead><tbody></tbody></table>';
      var nodes=[].slice.call(w.childNodes);nodes.forEach(function(n){cn.appendChild(n);});return {nodes:nodes,tb:cn.querySelector('table:last-of-type tbody')||cn.lastChild.querySelector('tbody')};};
    var h=head(false);
    if(!fits()||(sec.rows.length&&(function(){var t=document.createElement('tbody');t.innerHTML=sec.rows[0];var tr=t.firstChild;h.tb.appendChild(tr);var f=fits();tr.remove();return !f;})())){h.nodes.forEach(function(n){n.remove();});close();newPage(false);h=head(false);}
    if(!sec.rows.length){var w=document.createElement('tbody');w.innerHTML='<tr><td colspan="'+sec.cols.length+'" style="'+TS+'text-align:center">Ma\'lumot yo\'q</td></tr>';h.tb.appendChild(w.firstChild);return;}
    sec.rows.forEach(function(rh){var t=document.createElement('tbody');t.innerHTML=rh;var tr=t.firstChild;h.tb.appendChild(tr);
      if(!fits()){tr.remove();close();newPage(false);h=head(true);h.tb.appendChild(tr);}});
  });
  close();host.remove();
  var tot=pages.length,P=pages.map(function(inner,i){var last=i===tot-1;
    var foot='<div style="font-size:11px;text-align:right;margin-top:4px">Varaq '+(i+1)+' / '+tot+'</div>';
    return {html:B.PAGE(inner+(last?'':''),last?sign+foot:foot),w:794,h:1123};});
  var blob=await window.__pgMakePdf(P,label||'PDF');window.__pgGrLast={pages:P,name:fname};
  var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=fname;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},4000);
  return P.length;}
function trow(cells,ex){return '<tr'+(ex?' style="'+ex+'"':'')+'>'+cells.join('')+'</tr>';}
var BOLD='font-weight:700;background:#f1f1f1;',GRP='font-weight:700;background:#e8eef6;';
function mainPdf(){
  var it=picked(compute()),A=aggr(it),ds=svodDates(ST.from,ST.to);
  var s1=[];A.ord.forEach(function(id){var d=A.D[id];s1.push(trow([td(E(d.dn),'left','font-weight:700'),td(''),td(N(d.n)),td(N(d.g)),td(N(d.j)),td(S(d.j-d.g)),td(N(d.miss)),td(N(d.ext))],GRP));
    d.dxo.forEach(function(nm){var x=d.dx[nm];s1.push(trow([td(''),td(E(nm),'left'),td(N(x.n)),td(N(x.g)),td(N(x.j)),td(S(x.j-x.g)),td(N(x.miss)),td(N(x.ext))]));});});
  if(A.ord.length)s1.push(trow([td('JAMI','left'),td(''),td(N(A.T.n)),td(N(A.T.g)),td(N(A.T.j)),td(S(A.T.j-A.T.g)),td(N(A.T.miss)),td(N(A.T.ext))],BOLD));
  var s2=it.map(function(x,i){return trow([td(i+1),td('<b>'+E(x.plate)+'</b>','left','white-space:nowrap'),td(E(x.dn+' · '+x.dx),'left'),td(N(x.g)),td(N(x.j)),td(S(x.j-x.g))]);});
  var s3=[];it.forEach(function(x){s3.push(trow([td(E(x.plate)+' · '+E(x.dn)+' · '+E(x.dx)+' — GPS '+N(x.g)+', daftar '+N(x.j)+', farq '+S(x.j-x.g),'left','font-weight:700" colspan="'+(ST.times?5:4))],GRP));
    ds.forEach(function(d){var q=x.dates[d];if(!q||(!q.g&&!q.j))return;var c=[td(fd(d)),td(N(q.g||0)),td(N(q.j||0)),td(S((q.j||0)-(q.g||0)),'center',(q.j||0)!==(q.g||0)?'font-weight:700':'')];
      if(ST.times)c.push(td(E(gTimes(d,x.dist,x.plate).join(', ')||'—'),'left','font-size:11px'));s3.push(trow(c));});});
  var c3=['Sana','GPS','Daftar','Farq'];if(ST.times)c3.push('GPS: poligonga kirish–chiqish vaqtlari');
  var secs=[{title:'1. Tuman va DXSH kesimida',note:'Farq = daftar − GPS. «GPSda bor, daftarda yo\'q» va «daftarda bor, GPSda yo\'q» kunma-kun hisoblangan.',cols:['Tuman','DXSH','Mashina','GPS','Daftar','Farq','GPSda bor, daftarda yo\'q','Daftarda bor, GPSda yo\'q'],rows:s1},
    {title:'2. Mashinalar kesimida',cols:['№','Davlat raqami','Tuman · DXSH','GPS','Daftar','Farq'],rows:s2},
    {title:'3. Kunma-kun (faqat qatnov bo\'lgan kunlar)',cols:c3,rows:s3}];
  return pdfFlow('GPS va daftar qatnovlari',perTxt(),secs,'GPS_daftar_'+ST.from+'_'+ST.to+'.pdf','GPS hisoboti');}

/* ================= UI ================= */
var CSS='#grCard .gr-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0}#grCard .gr-chip{border:1px solid rgba(127,127,127,.45);border-radius:999px;padding:4px 10px;font-size:12.5px;cursor:pointer;background:transparent;color:inherit}'+
 '#grCard .gr-chip.on{background:rgba(46,160,90,.18);border-color:rgba(46,160,90,.8);font-weight:600}#grCard input[type=date]{width:auto}#grCard .gr-out{margin-top:10px;overflow:auto}'+
 '#grCard table.gr-t{border-collapse:collapse;width:100%;font-size:13px}#grCard table.gr-t th,#grCard table.gr-t td{border:1px solid rgba(127,127,127,.35);padding:4px 6px;text-align:center}#grCard table.gr-t td.l{text-align:left}'+
 '#grCard tr.gr-d td{font-weight:700;background:rgba(80,130,200,.12)}#grCard tr.gr-tot td{font-weight:700;background:rgba(127,127,127,.12)}#grCard .gr-neg{color:#c0392b;font-weight:600}#grCard .gr-pos{color:#a06a00;font-weight:600}'+
 '#grCard .gr-list{max-height:260px;overflow:auto;border:1px solid rgba(127,127,127,.3);border-radius:8px;padding:4px 8px}#grCard .gr-list label{display:flex;gap:6px;align-items:center;font-size:13px;padding:2px 0;cursor:pointer}#grCard .gr-list input{width:auto;height:auto;margin:0}'+
 '#grCard .gr-msg{font-size:13px;margin-top:6px}#grCard .gr-tools{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}#grCard details summary{cursor:pointer;font-weight:600}'+
 '#grWarn{margin:8px 0;padding:10px 12px;border-radius:10px;border:1px solid rgba(214,150,0,.6);background:rgba(214,150,0,.10);font-size:13.5px}#grWarn button{margin-left:6px;padding:3px 10px;font-size:12.5px}#grWarn .gw-r{padding:3px 0;border-bottom:1px dashed rgba(127,127,127,.25)}';
function css(){if($('grCss'))return;var s=document.createElement('style');s.id='grCss';s.textContent=CSS;document.head.appendChild(s);}
function msg(t,bad){var m=$('grMsg');if(m){m.textContent=t;m.style.color=bad?'#c0392b':'';}}
function card(){var sec=$('p-gps');if(!sec)return null;var c=$('grCard');if(c)return c;css();initRange();
  c=document.createElement('div');c.className='card';c.id='grCard';
  var first=sec.querySelector('.card');if(first&&first.nextSibling)sec.insertBefore(c,first.nextSibling);else sec.appendChild(c);
  c.addEventListener('click',onClick);c.addEventListener('change',onChange);c.addEventListener('input',function(ev){if(ev.target.id==='grQ'){ST.q=ev.target.value;paintList();}});
  render();return c;}
function render(){var c=$('grCard');if(!c)return;initRange();
  var ds=acts(),sel=selD();
  c.innerHTML='<h3>📊 GPS va daftar hisobotlari</h3>'+
   '<div style="font-size:13px;opacity:.85">Har kuni GPSda nechta, daftarda nechta qatnov va farqi: tuman, DXSH va mashina kesimida. Excel va PDF.</div>'+
   '<div class="gr-row"><b>Davr:</b><input type="date" id="grFrom" value="'+E(ST.from)+'"> – <input type="date" id="grTo" value="'+E(ST.to)+'">'+
   '<button class="btn" data-gr="m0">Shu oy</button><button class="btn" data-gr="m1">O\'tgan oy</button></div>'+
   '<div class="gr-row"><b>Tumanlar:</b>'+ds.map(function(d){return '<button class="gr-chip'+(sel.indexOf(d.id)>=0?' on':'')+'" data-grd="'+E(d.id)+'">'+E(String(d.name).replace(/ tumani$/i,''))+'</button>';}).join('')+
   '<button class="gr-chip" data-gr="dall">Barchasi</button><button class="gr-chip" data-gr="dnone">Hech biri</button></div>'+
   '<div class="gr-row"><button class="btn primary" data-gr="calc">Hisoblash</button>'+
   '<label style="display:flex;gap:6px;align-items:center;font-size:13px"><input type="checkbox" id="grTimes" style="width:auto;height:auto;margin:0"'+(ST.times?' checked':'')+'> Poligonga kirish vaqtlari bilan</label></div>'+
   '<div id="grSel"></div><div class="gr-msg" id="grMsg"></div>'+
   '<div class="gr-tools"><button class="btn" data-gr="stop">📴 GPS to\'xtagan mashinalar</button><button class="btn" data-gr="wcmp">🔄 Mashinalar ro\'yxati va Wialon</button>'+
   '<button class="btn" data-gr="rank">🏆 DXSH reytingi</button><button class="btn" data-gr="odd">🌙 G\'alati qatnovlar</button><button class="btn" data-gr="tg">📨 Bugungi hisobot (Telegram, shaxsiy)</button></div>'+
   '<div class="gr-out" id="grOut"></div>';
  if(ST.view==='main')paintMain();else if(ST.view)paintTool(ST.view);}
function setView(v){ST.view=v;var o=$('grOut');if(o)o.innerHTML='';var s=$('grSel');if(s)s.innerHTML='';}
function paintMain(){var s=$('grSel'),o=$('grOut');if(!s||!o)return;if(!okRange()){msg('Davr noto\'g\'ri: boshlanish sanasi tugash sanasidan keyin bo\'lmasin.',true);return;}
  if(!selD().length){msg('Tuman tanlanmagan.',true);s.innerHTML='';o.innerHTML='';return;}
  var all=compute(),dxs={},dxo=[];all.forEach(function(it){var k=dxK(it);if(!dxs[k]){dxs[k]={k:k,name:it.dx,dn:it.dn,n:0};dxo.push(k);}dxs[k].n++;});
  s.innerHTML='<div class="gr-row"><b>DXSH:</b>'+(dxo.length?dxo.map(function(k){var x=dxs[k];return '<button class="gr-chip'+(ST.dxOff[k]?'':' on')+'" data-grx="'+E(k)+'" title="'+E(x.dn)+'">'+E(x.name)+(selD().length>1?' <span style="opacity:.6">('+E(x.dn)+')</span>':'')+'</button>';}).join('')+
    '<button class="gr-chip" data-gr="xall">Barchasi</button><button class="gr-chip" data-gr="xnone">Hech biri</button>':'<span style="opacity:.7">bu davrda ma\'lumot yo\'q</span>')+'</div>'+
    '<div class="gr-row"><b>Mashinalar:</b><input id="grQ" placeholder="Raqam yoki DXSH bo\'yicha qidirish" value="'+E(ST.q)+'" style="max-width:260px"><button class="gr-chip" data-gr="pall">Hammasini belgilash</button><button class="gr-chip" data-gr="pnone">Belgini olib tashlash</button></div>'+
    '<div class="gr-list" id="grList"></div>'+
    '<div class="gr-row"><button class="btn primary" data-gr="xls">📥 Excel</button><button class="btn primary" data-gr="pdf">📄 PDF</button><span id="grSum" style="font-size:13px"></span></div>';
  paintList();paintSum();}
function visItems(){var q=String(ST.q||'').trim().toLowerCase(),qk=q.replace(/\s+/g,'');return compute().filter(function(it){if(ST.dxOff[dxK(it)])return false;if(!q)return true;return it.plate.toLowerCase().replace(/\s+/g,'').indexOf(qk)>=0||it.dx.toLowerCase().indexOf(q)>=0||it.dn.toLowerCase().indexOf(q)>=0;});}
function paintList(){var b=$('grList');if(!b)return;var L=visItems();
  b.innerHTML=L.length?L.slice(0,400).map(function(it){var d=it.j-it.g;return '<label><input type="checkbox" data-grp="'+E(it.key)+'"'+(ST.plOff[it.key]?'':' checked')+'><b style="white-space:nowrap">'+E(it.plate)+'</b> <span style="opacity:.75">'+E(it.dn+' · '+it.dx)+'</span> <span style="margin-left:auto;white-space:nowrap">GPS '+it.g+' · daftar '+it.j+' · <span class="'+(d<0?'gr-neg':d>0?'gr-pos':'')+'">'+S(d)+'</span></span></label>';}).join('')+(L.length>400?'<div style="font-size:12px;opacity:.7">… yana '+(L.length-400)+' ta (qidiruvdan foydalaning)</div>':''):'<span style="font-size:13px;opacity:.7">Mashina topilmadi</span>';}
function paintSum(){var o=$('grOut'),sm=$('grSum');if(!o)return;var it=picked(compute()),A=aggr(it);
  if(sm)sm.innerHTML='Tanlandi: <b>'+it.length+'</b> ta mashina · GPS <b>'+N(A.T.g)+'</b> · daftar <b>'+N(A.T.j)+'</b> · farq <b>'+S(A.T.j-A.T.g)+'</b>';
  var h='<table class="gr-t"><tr><th>Tuman / DXSH</th><th>Mashina</th><th>GPS</th><th>Daftar</th><th>Farq (daftar − GPS)</th><th>GPSda bor, daftarda yo\'q</th><th>Daftarda bor, GPSda yo\'q</th></tr>';
  A.ord.forEach(function(id){var d=A.D[id];h+='<tr class="gr-d"><td class="l">'+E(d.dn)+'</td><td>'+d.n+'</td><td>'+N(d.g)+'</td><td>'+N(d.j)+'</td><td>'+S(d.j-d.g)+'</td><td>'+N(d.miss)+'</td><td>'+N(d.ext)+'</td></tr>';
    d.dxo.forEach(function(nm){var x=d.dx[nm];h+='<tr><td class="l">&nbsp;&nbsp;'+E(nm)+'</td><td>'+x.n+'</td><td>'+N(x.g)+'</td><td>'+N(x.j)+'</td><td class="'+(x.j<x.g?'gr-neg':x.j>x.g?'gr-pos':'')+'">'+S(x.j-x.g)+'</td><td>'+N(x.miss)+'</td><td>'+N(x.ext)+'</td></tr>';});});
  if(A.ord.length)h+='<tr class="gr-tot"><td class="l">JAMI</td><td>'+A.T.n+'</td><td>'+N(A.T.g)+'</td><td>'+N(A.T.j)+'</td><td>'+S(A.T.j-A.T.g)+'</td><td>'+N(A.T.miss)+'</td><td>'+N(A.T.ext)+'</td></tr>';
  o.innerHTML=h+'</table>'+(it.length?'<details style="margin-top:8px"><summary>Kunma-kun (birinchi '+Math.min(it.length,30)+' ta mashina)</summary>'+dayHtml(it.slice(0,30))+'</details>':'');}
function dayHtml(it){var ds=svodDates(ST.from,ST.to),h='<table class="gr-t"><tr><th>Sana</th><th>GPS</th><th>Daftar</th><th>Farq</th>'+(ST.times?'<th>Kirish vaqtlari</th>':'')+'</tr>';
  it.forEach(function(x){h+='<tr class="gr-d"><td class="l" colspan="'+(ST.times?5:4)+'">'+E(x.plate)+' · '+E(x.dn)+' · '+E(x.dx)+' — GPS '+x.g+', daftar '+x.j+'</td></tr>';
    ds.forEach(function(d){var q=x.dates[d];if(!q||(!q.g&&!q.j))return;var df=(q.j||0)-(q.g||0);h+='<tr><td>'+fd(d)+'</td><td>'+(q.g||0)+'</td><td>'+(q.j||0)+'</td><td class="'+(df<0?'gr-neg':df>0?'gr-pos':'')+'">'+S(df)+'</td>'+(ST.times?'<td class="l" style="font-size:12px">'+E(gTimes(d,x.dist,x.plate).join(', ')||'—')+'</td>':'')+'</tr>';});});
  return h+'</table>';}

var TOOLS={
  stop:{title:'GPS to\'xtagan mashinalar',note:function(){return 'Oldingi 60 kunda ('+fd(addD(ST.from,-60))+' – '+fd(addD(ST.from,-1))+') GPSda qatnovi bor edi, tanlangan davrda bitta ham GPS qatnovi yo\'q. Daftar ustuni — shu davrda daftarga yozilgan qatnovlar.';},
    cols:['№','Davlat raqami','Tuman','DXSH','Oxirgi GPS','GPS (oldingi 60 kun)','Daftar (davrda)'],
    rows:function(){return stopped().map(function(x,i){return [i+1,x.plate,x.dn,x.dx,fd(x.last),x.n,x.j];});},pc:[1],w:[5,14,16,26,12,14,14]},
  rank:{title:'DXSH reytingi: GPS va daftar farqi',note:function(){return 'Eng ko\'p farq qilgan DXSH tepada. Jami farq = GPSda bor, daftarda yo\'q + daftarda bor, GPSda yo\'q (kunma-kun). Foiz GPS qatnoviga nisbatan.';},
    cols:['№','DXSH','Tuman','Mashina','GPS','Daftar','GPSda bor, daftarda yo\'q','Daftarda bor, GPSda yo\'q','Jami farq','Farq, %'],
    rows:function(){return ranking().map(function(x,i){return [i+1,x.name,x.dn,x.n,x.g,x.j,x.miss,x.ext,x.mis,String(x.pct).replace('.',',')];});},pc:null,w:[5,28,16,9,9,9,20,20,10,9]},
  odd:{title:'G\'alati qatnovlar',note:function(){var c=oddCfg();return 'Tunda kirish: '+c.nf+' dan '+c.nt+' gacha. Qayta kirish: oldingi chiqishdan keyin '+c.rep+' daqiqadan kam vaqtda shu tumanga yana kirgan. Chegaralarni «Sozlamalar» bo\'limida o\'zgartirish mumkin.';},
    cols:['№','Sana','Davlat raqami','Tuman','DXSH','Kirish','Chiqish','Sabab','Geozona'],
    rows:function(){return oddTrips().map(function(x,i){return [i+1,fd(x.date),x.plate,x.dn,x.dx,x.tin,x.tout,x.why,x.geo];});},pc:[2],w:[5,11,14,16,24,8,8,32,36]}
};
function paintTool(v){var o=$('grOut');if(!o)return;
  if(v==='wcmp'){paintW();return;}
  if(v==='tg'){paintTg();return;}
  var T=TOOLS[v];if(!T)return;var R=T.rows();
  o.innerHTML='<h4 style="margin:6px 0">'+E(T.title)+' — '+E(perTxt())+'</h4><div style="font-size:12.5px;opacity:.85;margin-bottom:6px">'+E(T.note())+'</div>'+
    '<div class="gr-row"><button class="btn primary" data-gr="txls">📥 Excel</button><button class="btn primary" data-gr="tpdf">📄 PDF</button><span style="font-size:13px">Jami: <b>'+R.length+'</b></span></div>'+
    tableHtml(T.cols,R.slice(0,500))+(R.length>500?'<div style="font-size:12px;opacity:.7">Ekranda birinchi 500 ta; to\'liq ro\'yxat Excel va PDF da.</div>':'');}
function tableHtml(cols,rows){return '<table class="gr-t"><tr>'+cols.map(function(c){return '<th>'+E(c)+'</th>';}).join('')+'</tr>'+(rows.length?rows.map(function(r){return '<tr>'+r.map(function(v,i){return '<td'+(typeof v==='string'&&i>0&&v.length>12?' class="l"':'')+'>'+E(v)+'</td>';}).join('')+'</tr>';}).join(''):'<tr><td colspan="'+cols.length+'">Topilmadi</td></tr>')+'</table>';}
function toolPdf(v){var T=TOOLS[v],R=T.rows();
  var rows=R.map(function(r){return trow(r.map(function(x,i){return td(E(typeof x==='number'&&i>0&&T.cols[i]!=='Farq, %'?N(x):x),typeof x==='string'&&x.length>12?'left':'center',i===T.pc?'':'');}));});
  return pdfFlow(T.title,perTxt(),[{title:T.title,note:T.note(),cols:T.cols,rows:rows}],T.title.replace(/[^A-Za-z0-9]+/g,'_').replace(/_+$/,'')+'_'+ST.from+'_'+ST.to+'.pdf',T.title);}
function wData(){return wialonCmp();}
var WC={noW:{title:'Dasturda bor, Wialonda (GPSda) yo\'q',cols:['№','Davlat raqami','Tuman','DXSH','Daftar (90 kun)'],rows:function(W){return W.noW.map(function(x,i){return [i+1,x.plate,x.dn,x.dx,x.j];});}},
  noP:{title:'Wialonda (GPSda) bor, dasturdagi ro\'yxatda yo\'q',cols:['№','Davlat raqami','Tuman (GPS bo\'yicha)','GPS qatnov (90 kun)','Oxirgi GPS','Daftar (90 kun)'],rows:function(W){return W.noP.map(function(x,i){return [i+1,x.plate,x.dn,x.n,fd(x.last),x.j];});}}};
function paintW(){var o=$('grOut');if(!o)return;var W=wData();
  o.innerHTML='<h4 style="margin:6px 0">Mashinalar ro\'yxati va Wialon — '+fd(W.from)+' – '+fd(W.to)+'</h4><div style="font-size:12.5px;opacity:.85;margin-bottom:6px">Dastur ro\'yxati: «Mashinalar» va DXSH ro\'yxatlaridagi raqamlar. Wialon: tanlangan davr oxiridan oldingi 90 kundagi GPS qatnovlari. Raqamlar harfi bilan solishtiriladi, «Raqam almashtirish» ro\'yxati hisobga olinadi.</div>'+
    '<div class="gr-row"><button class="btn primary" data-gr="wxls">📥 Excel</button><button class="btn primary" data-gr="wpdf">📄 PDF</button></div>'+
    '<h4 style="margin:8px 0 4px">'+E(WC.noW.title)+': '+W.noW.length+' ta</h4>'+tableHtml(WC.noW.cols,WC.noW.rows(W).slice(0,300))+
    '<h4 style="margin:12px 0 4px">'+E(WC.noP.title)+': '+W.noP.length+' ta</h4>'+tableHtml(WC.noP.cols,WC.noP.rows(W).slice(0,300));}
function wExcel(){var W=wData(),wb=XLSX.utils.book_new();['noW','noP'].forEach(function(k){var a=[[WC[k].title],['Davr',fd(W.from)+' – '+fd(W.to)],['Tumanlar',distLine()],[],WC[k].cols].concat(WC[k].rows(W));addSheet(wb,k==='noW'?'Wialonda yo\'q':'Ro\'yxatda yo\'q',a,[1],[5,14,18,24,14,14]);});
  XLSX.writeFile(wb,'Mashinalar_Wialon_'+W.from+'_'+W.to+'.xlsx');}
function wPdf(){var W=wData(),secs=['noW','noP'].map(function(k){return {title:WC[k].title+': '+WC[k].rows(W).length+' ta',cols:WC[k].cols,rows:WC[k].rows(W).map(function(r){return trow(r.map(function(x){return td(E(x),typeof x==='string'&&x.length>12?'left':'center');}));})};});
  return pdfFlow('Mashinalar ro\'yxati va Wialon',fd(W.from)+' – '+fd(W.to),secs,'Mashinalar_Wialon_'+W.from+'_'+W.to+'.pdf','Wialon solishtiruvi');}
function paintTg(){var o=$('grOut');if(!o)return;var d=tday(),m=dailyMsgs(d,nowHM()),c=tgCfg();
  o.innerHTML='<h4 style="margin:6px 0">Bugungi hisobot ('+fd(d)+')</h4><div style="font-size:12.5px;opacity:.85;margin-bottom:6px">Kechki avtomatik hisobot: '+(c.on?'yoqilgan, har kuni soat '+('0'+c.hour).slice(-2)+':00 da':'o\'chirilgan')+' («Sozlamalar»da o\'zgartiriladi). Hisobot faqat sizning bot bilan shaxsiy chatingizga boradi, guruhlarga yuborilmaydi. Avtomatik hisobot uchun Worker v10.51 joylangan bo\'lishi kerak.</div>'+
   '<div class="gr-row"><button class="btn primary" data-gr="tgsend">📨 Hozir shaxsiy chatimga yuborish</button></div>'+
   m.map(function(x){return '<div style="white-space:pre-wrap;border:1px solid rgba(127,127,127,.3);border-radius:8px;padding:8px;margin:6px 0;font-size:13px">'+x.replace(/<(?!\/?(b|i)>)/g,'&lt;')+'</div>';}).join('');}

function onClick(ev){var b=ev.target.closest('button');if(!b||!$('grCard').contains(b))return;
  var a=b.dataset.gr,dd=b.dataset.grd,dx=b.dataset.grx;
  if(dd!=null){var i=ST.off.indexOf(dd);if(i>=0)ST.off.splice(i,1);else ST.off.push(dd);saveSt();ST.data=null;b.classList.toggle('on');if(ST.view)refresh();return;}
  if(dx!=null){if(ST.dxOff[dx])delete ST.dxOff[dx];else ST.dxOff[dx]=1;b.classList.toggle('on');paintList();paintSum();return;}
  if(!a)return;
  if(a==='m0'||a==='m1'){var t=tday(),f=t.slice(0,8)+'01';if(a==='m1'){f=addD(f,-1).slice(0,8)+'01';ST.from=f;ST.to=lastOfMonth(f);}else{ST.from=f;ST.to=t;}ST.data=null;render();if(ST.view)refresh();return;}
  if(a==='dall'){ST.off=[];saveSt();ST.data=null;render();return;}
  if(a==='dnone'){ST.off=acts().map(function(d){return d.id;});saveSt();ST.data=null;render();return;}
  if(a==='calc'){run('main');return;}
  if(a==='xall'||a==='xnone'){compute().forEach(function(it){if(a==='xall')delete ST.dxOff[dxK(it)];else ST.dxOff[dxK(it)]=1;});paintMain();return;}
  if(a==='pall'||a==='pnone'){visItems().forEach(function(it){if(a==='pall')delete ST.plOff[it.key];else ST.plOff[it.key]=1;});paintList();paintSum();return;}
  if(a==='xls'){if(!xlsOk()){msg('Excel kutubxonasi yuklanmadi (internet kerak).',true);return;}var n=picked(compute()).length;if(!n){msg('Mashina tanlanmagan.',true);return;}mainExcel();msg('✅ Excel tayyor: '+n+' ta mashina.');return;}
  if(a==='pdf'){var k=picked(compute()).length;if(!k){msg('Mashina tanlanmagan.',true);return;}busy(b,function(){return mainPdf().then(function(p){msg('✅ PDF tayyor: '+k+' ta mashina, '+p+' varaq.');});});return;}
  if(a==='stop'||a==='rank'||a==='odd'||a==='wcmp'||a==='tg'){run(a);return;}
  if(a==='txls'){if(!xlsOk()){msg('Excel kutubxonasi yuklanmadi (internet kerak).',true);return;}var T=TOOLS[ST.view];simpleExcel(T.title,T.cols,T.rows(),T.title,T.pc,T.w);msg('✅ Excel tayyor.');return;}
  if(a==='tpdf'){busy(b,function(){return toolPdf(ST.view).then(function(p){msg('✅ PDF tayyor: '+p+' varaq.');});});return;}
  if(a==='wxls'){if(!xlsOk()){msg('Excel kutubxonasi yuklanmadi (internet kerak).',true);return;}wExcel();msg('✅ Excel tayyor.');return;}
  if(a==='wpdf'){busy(b,function(){return wPdf().then(function(p){msg('✅ PDF tayyor: '+p+' varaq.');});});return;}
  if(a==='tgsend'){busy(b,function(){msg('⏳ Telegramga yuborilmoqda…');return sendNow(tday()).then(function(n){msg('✅ Shaxsiy chatingizga yuborildi ('+n+' ta xabar).');});});return;}
}
function busy(b,fn){if(b.disabled)return;b.disabled=true;msg('⏳ Tayyorlanmoqda…');Promise.resolve().then(fn).catch(function(e){msg('❌ '+(e&&e.message||e),true);}).then(function(){b.disabled=false;});}
function run(v){if(!okRange()){msg('Davr noto\'g\'ri: boshlanish sanasi tugash sanasidan keyin bo\'lmasin.',true);return;}if(!selD().length&&v!=='tg'){msg('Tuman tanlanmagan.',true);return;}
  setView(v);msg('⏳ Hisoblanmoqda…');setTimeout(function(){try{if(v==='main')paintMain();else paintTool(v);msg('');}catch(e){console.error(e);msg('❌ '+(e&&e.message||e),true);}},20);}
function refresh(){run(ST.view);}
function onChange(ev){var t=ev.target;
  if(t.id==='grFrom'||t.id==='grTo'){ST[t.id==='grFrom'?'from':'to']=t.value;ST.data=null;if(ST.view&&okRange())refresh();return;}
  if(t.id==='grTimes'){ST.times=t.checked;saveSt();if(ST.view==='main')paintSum();return;}
  if(t.dataset.grp!=null){if(t.checked)delete ST.plOff[t.dataset.grp];else ST.plOff[t.dataset.grp]=1;paintSum();}}

/* ================= Sozlamalar ================= */
function sozCard(){var sec=$('p-soz');if(!sec||$('grSoz'))return;var host=sec.querySelector('.grid2')||sec;
  var c=document.createElement('div');c.className='card';c.id='grSoz';host.appendChild(c);
  c.addEventListener('change',function(ev){var t=ev.target,o=DB.meta.grOdd||(DB.meta.grOdd={}),g=DB.meta.grTg||(DB.meta.grTg={on:true,hour:21});
    if(t.id==='grNf'&&/^\d{1,2}:\d{2}$/.test(t.value))o.nf=t.value;else if(t.id==='grNt'&&/^\d{1,2}:\d{2}$/.test(t.value))o.nt=t.value;else if(t.id==='grRep'){var v=Math.round(+t.value);if(v>0&&v<=600)o.rep=v;}
    else if(t.id==='grTgOn')g.on=t.checked;else if(t.id==='grTgH'){var h=+t.value;if(h>=0&&h<=23)g.hour=h;}else return;
    try{dirty();}catch(e){}paintSoz();setTimeout(function(){pushTick(true);},500);});
  paintSoz();}
function paintSoz(){var c=$('grSoz');if(!c||!ok())return;var o=oddCfg(),g=tgCfg();
  c.innerHTML='<h3>🌙 G\'alati qatnovlar va kechki hisobot</h3>'+
   '<div class="row"><label style="width:180px">Tun boshlanishi:</label><input type="time" id="grNf" value="'+E(o.nf.length===4?'0'+o.nf:o.nf)+'" style="width:130px"></div>'+
   '<div class="row"><label style="width:180px">Tun tugashi:</label><input type="time" id="grNt" value="'+E(o.nt.length===4?'0'+o.nt:o.nt)+'" style="width:130px"></div>'+
   '<div class="row"><label style="width:180px">Qayta kirish (daqiqa):</label><input type="number" id="grRep" min="1" max="600" value="'+o.rep+'" style="width:130px"></div>'+
   '<div style="font-size:12.5px;opacity:.8;margin:2px 0 8px">Oldingi chiqishdan keyin shu daqiqadan kam vaqtda yana kirgan qatnov belgilanadi. GPS birlashtirish oralig\'idan katta bo\'lsin.</div>'+
   '<div class="row"><label style="width:180px">Kechki Telegram hisobot:</label><label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="grTgOn" style="width:auto;height:auto;margin:0"'+(g.on?' checked':'')+'> yoqilgan</label></div>'+
   '<div class="row"><label style="width:180px">Yuborish soati:</label><select id="grTgH" style="width:130px">'+Array.from({length:24},function(_,h){return '<option value="'+h+'"'+(h===g.hour?' selected':'')+'>'+('0'+h).slice(-2)+':00</option>';}).join('')+'</select></div>'+
   '<div style="font-size:12.5px;opacity:.8">Bot har kuni shu soatda bugungi GPS va daftar farqini faqat sizning bot bilan shaxsiy chatingizga yozadi, guruhlarga yuborilmaydi. Buning uchun Worker v10.51 joylangan bo\'lishi va dastur kun davomida kamida bir marta ochilishi kerak.</div>';}

/* ================= 7) Daftar: Wialonda yo'q raqam ogohlantirishi ================= */
var GX={s:'',all:null,byC:null};
function gpsIdx(){var n=0,k;for(k in DB.gps)n+=(DB.gps[k]||[]).length;var s=n+'|'+Object.keys(DB.gps).length+'|'+JSON.stringify(DB.meta.plateAlias||[]).length;if(GX.s===s)return GX;
  var all=new Set(),byC={};
  for(k in DB.gps)(DB.gps[k]||[]).forEach(function(r){if(!r||!r.plate)return;var c=ckey(r.plate);if(!c)return;var l=plateLetters(r.plate);if(!l)return;all.add(c+'|'+l);
    var o=(byC[c]=byC[c]||{}),x=o[l]||(o[l]={plate:r.plate,n:0,last:k,dc:{}});x.n++;if(k>x.last)x.last=k;if(String(r.plate).length>String(x.plate).length)x.plate=r.plate;var dz=null;try{dz=distForGeo(r.geozone);}catch(e){}if(dz)x.dc[dz]=(x.dc[dz]||0)+1;});
  GX={s:s,all:all,byC:byC};return GX;}
function aliasFrom(){var S={};(DB.meta.plateAlias||[]).forEach(function(a){try{S[ckey(a.from)+'|'+plateLetters(a.from)]=1;}catch(e){}});return S;}
var DIG={};
function warnList(date,dist){var X=gpsIdx();if(!X.all.size)return [];var day=DB.journal[date]||{},seen={},out=[],AF=aliasFrom();
  Object.keys(day).forEach(function(dk){if(dist&&dk!==dist)return;(day[dk]||[]).forEach(function(r){if(!r||!r.plate)return;var c=ckey(r.plate),l=plateLetters(r.plate);if(!c||!l)return;var k=c+'|'+l;
    if(X.all.has(k)||seen[k]||AF[k]||DIG[k])return;seen[k]=1;
    var o=X.byC[c]||{},cand=Object.keys(o).map(function(L){var x=o[L];return {plate:ONE(x.plate),n:x.n,last:x.last,here:x.dc[dk]||0,dc:x.dc};}).sort(function(a,b){return b.here-a.here||b.n-a.n;});
    out.push({plate:ONE(r.plate),dist:dk,k:k,cand:cand.slice(0,3)});});});
  return out;}
function warnBox(){var p=$('p-daftar');if(!p)return null;var w=$('grWarn');if(w)return w;var anchor=$('jMsg');if(!anchor)return null;css();
  w=document.createElement('div');w.id='grWarn';w.style.display='none';anchor.parentNode.insertBefore(w,anchor.nextSibling);
  w.addEventListener('click',function(ev){var b=ev.target.closest('button');if(!b)return;
    if(b.dataset.gwHide!=null){DIG[b.dataset.gwHide]=1;WS='';warnTick();return;}
    if(b.dataset.gwFrom){var f=b.dataset.gwFrom,t=b.dataset.gwTo;
      if(!window.confirm(cv('«'+f+'» raqamini «'+t+'» bilan bir mashina deb belgilaysizmi?\n\nTasdiqlasangiz, «Raqam almashtirish» ro\'yxatiga qo\'shiladi va daftardagi «'+f+'» yozuvlari «'+t+'» bo\'ladi. Keyin ro\'yxatdan o\'chirsangiz, yangi yuklanganlarga qo\'llanmaydi.')))return;
      var L=DB.meta.plateAlias||(DB.meta.plateAlias=[]);if(!L.some(function(a){return ckey(a.from)===ckey(f)&&plateLetters(a.from)===plateLetters(f);}))L.push({from:f,to:t});
      try{window.__pgPlateAlias&&window.__pgPlateAlias(true);}catch(e){}try{dirty();}catch(e){}WS='';warnTick();}});
  return w;}
var WS='';
function warnTick(){var p=$('p-daftar');if(!p||!ok())return;var w=warnBox();if(!w)return;
  var date=(typeof CUR!=='undefined'&&CUR.date)||tday(),dist=(typeof CUR!=='undefined'&&CUR.dDist)||'';
  var jn=0,day=DB.journal[date]||{};Object.keys(day).forEach(function(k){jn+=(day[k]||[]).length;});
  var gn=0;for(var k in DB.gps)gn+=(DB.gps[k]||[]).length;
  var s=date+'|'+dist+'|'+jn+'|'+gn+'|'+JSON.stringify(DB.meta.plateAlias||[]).length+'|'+Object.keys(DIG).length;if(s===WS)return;WS=s;
  var L=warnList(date,dist);if(!L.length){w.style.display='none';w.innerHTML='';return;}
  w.style.display='';
  w.innerHTML='<b>⚠️ Wialonda (GPSda) hech qachon uchramagan raqam'+(L.length>1?'lar':'')+': '+L.length+' ta</b><div style="font-size:12.5px;opacity:.85;margin:2px 0 6px">Raqam o\'zi almashtirilmaydi. Bir mashina ekanini bilsangiz, «Bir mashina» tugmasini bosing — juftlik «Raqam almashtirish» ro\'yxatiga qo\'shiladi.</div>'+
   L.slice(0,25).map(function(x){var c=x.cand;
     return '<div class="gw-r"><b>'+E(x.plate)+'</b> <span style="opacity:.75">('+E(dnS(x.dist))+')</span> — '+(c.length?'Wialonda shu raqamli: '+c.map(function(q,i){return '<b>'+E(q.plate)+'</b> <span style="opacity:.75">('+q.n+' qatnov, oxirgisi '+fd(q.last)+(q.here?', shu tumanda':'')+')</span>'+(i===0?'<button class="btn" data-gw-from="'+E(x.plate)+'" data-gw-to="'+E(q.plate)+'">Bir mashina</button>':'');}).join('; '):'shu raqamli mashina Wialonda yo\'q (GPS qurilmasi yo\'q yoki raqam xato yozilgan)')+
       ' <button class="btn" data-gw-hide="'+E(x.k)+'" title="Shu oynada boshqa ko\'rsatilmasin">Yashirish</button></div>';}).join('')+(L.length>25?'<div>… yana '+(L.length-25)+' ta</div>':'');}

/* ================= ishga tushirish ================= */
setInterval(function(){try{if(!ok())return;card();sozCard();var sz=$('grSoz');if(sz&&!sz.dataset.on&&DB.meta){sz.dataset.on='1';paintSoz();}warnTick();}catch(e){console.warn('gpsrep',e);}},1500);
setInterval(function(){try{pushTick(false);}catch(e){}},60000);
setTimeout(function(){try{pushTick(false);}catch(e){}},15000);
window.__pgGr={state:ST,compute:compute,picked:picked,aggr:aggr,stopped:stopped,wialon:wialonCmp,ranking:ranking,odd:oddTrips,daily:dailyMsgs,warn:warnList,mainPdf:mainPdf,toolPdf:toolPdf,wPdf:wPdf,run:run,gTimes:gTimes};
})();
