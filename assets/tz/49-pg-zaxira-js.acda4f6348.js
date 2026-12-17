/* v8.15 — 🗄 HAR KUNGI AVTOMATIK ZAXIRA va ISTALGAN KUNNI TIKLASH + 🔐 KIRISH HIMOYASI kartasi
   • Dastur har kuni birinchi to'liq yuklanganidan ~1,5 daqiqa keyin butun bazaning siqilgan nusxasini oladi (.json.gz):
       – shu kompyuterda (brauzer xotirasi, oxirgi 7 kun);
       – Telegram'dagi egasining SHAXSIY chatiga (bot orqali, ovozsiz). Guruhlarga hech narsa ketmaydi.
     Kechqurun (18:00 dan keyin) shu kuni ma'lumot o'zgargan bo'lsa — yana bitta «kechki» nusxa. Kuniga ko'pi bilan 2 ta.
   • Tiklash: Sozlamalar → «🗄 Zaxira nusxalar»: bitta kun (daftar / GPS), faqat yo'qolganlarini qo'shish yoki butunlay shu nusxaga qaytarish.
     Har qanday tiklashdan oldin hozirgi holatning ham nusxasi olinadi — tiklashni ham orqaga qaytarish mumkin.
   • Faqat egasi uchun ishlaydi. Xodimlarda bu modul hech narsa qilmaydi. */
(function(){
'use strict';
if(window.__pgZx)return;
var $=function(i){return document.getElementById(i);};
var DEF_WK='https://direksiyapoligonbot.rumaysoyim.workers.dev',KEEP_DAYS=7,MAX_TG=49*1024*1024;
function WK(){try{var u=(((typeof DB!=='undefined'&&DB&&DB.meta&&DB.meta.tgUrl)||localStorage.getItem('pgWorker')||DEF_WK)+'').trim().replace(/\/$/,'');try{if(u!==DEF_WK)localStorage.setItem('pgWorkerU',u);}catch(e){}return u;}catch(e){return DEF_WK;}}
function E(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function owner(){return window.__pgRole==='owner';}
function loaded(){return typeof DB!=='undefined'&&DB&&DB.meta&&DB.journal&&DB.gps&&typeof window.__pgIsReady==='function'&&window.__pgIsReady();}
function z2(n){return ('0'+n).slice(-2);}
function today(){var d=new Date();return d.getFullYear()+'-'+z2(d.getMonth()+1)+'-'+z2(d.getDate());}
function hm(t){var d=t?new Date(t):new Date();return z2(d.getHours())+':'+z2(d.getMinutes());}
function ddmm(iso){return String(iso||'').split('-').reverse().join('.');}
function mb(n){return n<1048576?(Math.max(1,Math.round(n/1024))+' KB'):((n/1048576).toFixed(1).replace('.',',')+' MB');}
function rowsOf(J){var n=0;Object.keys(J||{}).forEach(function(d){var day=J[d]||{};Object.keys(day).forEach(function(k){n+=(day[k]||[]).length;});});return n;}
function cnt(db){return {j:Object.keys(db.journal||{}).length,g:Object.keys(db.gps||{}).length,rows:rowsOf(db.journal)};}
function say(t,bad){try{var e=$('zxMsg');if(e){e.textContent=t;e.style.color=bad?'#ff9b8a':'';}}catch(x){}}
function toast(t,bad){try{if(typeof window.toast==='function'){window.toast('topMsg',t,bad?'err':'ok');return;}}catch(e){}say(t,bad);}
async function token(){if(typeof window.__fbToken!=='function')throw new Error('Kirilmagan');return window.__fbToken();}

/* ---------- siqish / ochish ---------- */
async function gz(str){
  if(typeof CompressionStream==='undefined')throw new Error('Brauzer siqishni bilmaydi (Chrome/Edge ning yangi versiyasini oching)');
  return await new Response(new Blob([str]).stream().pipeThrough(new CompressionStream('gzip'))).blob();
}
async function blobText(b){
  var head=new Uint8Array(await b.slice(0,2).arrayBuffer());
  if(head[0]===0x1f&&head[1]===0x8b){
    if(typeof DecompressionStream==='undefined')throw new Error('Brauzer .gz faylni ocha olmaydi');
    return await new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).text();
  }
  return await b.text();
}
function parseDb(text){
  var d;
  if(/^\s*</.test(text.slice(0,200))){var m=text.match(/<script[^>]*id=["']pgdb-embed["'][^>]*>([\s\S]*?)<\/script>/i);if(!m)throw new Error('Faylda dastur ma\'lumoti topilmadi');d=JSON.parse(m[1]);}
  else d=JSON.parse(text);
  if(!d||typeof d!=='object'||(!d.journal&&!d.gps))throw new Error('Bu fayl dastur zaxirasi emas (daftar ham, GPS ham yo\'q)');
  d.journal=d.journal||{};d.gps=d.gps||{};return d;
}

/* ---------- shu kompyuterdagi nusxalar (IndexedDB «pgZaxira») ---------- */
var __idb=null;
function idb(){
  if(__idb)return __idb;
  __idb=new Promise(function(res,rej){var r=indexedDB.open('pgZaxira',1);r.onupgradeneeded=function(){var d=r.result;if(!d.objectStoreNames.contains('b'))d.createObjectStore('b',{keyPath:'k'});};r.onsuccess=function(){res(r.result);};r.onerror=function(){__idb=null;rej(r.error);};});
  return __idb;
}
async function lPut(rec){var d=await idb();await new Promise(function(res,rej){var tx=d.transaction('b','readwrite');tx.objectStore('b').put(rec);tx.oncomplete=res;tx.onerror=function(){rej(tx.error);};});}
async function lAll(withBlob){var d=await idb();return await new Promise(function(res,rej){var out=[],q=d.transaction('b').objectStore('b').openCursor();q.onsuccess=function(){var c=q.result;if(c){var v=c.value;out.push(withBlob?v:{k:v.k,day:v.day,at:v.at,size:v.size,j:v.j,g:v.g,rows:v.rows,kind:v.kind,tg:v.tg});c.continue();}else res(out);};q.onerror=function(){rej(q.error);};});}
async function lGet(k){var d=await idb();return await new Promise(function(res,rej){var q=d.transaction('b').objectStore('b').get(k);q.onsuccess=function(){res(q.result||null);};q.onerror=function(){rej(q.error);};});}
async function lDel(k){var d=await idb();await new Promise(function(res,rej){var tx=d.transaction('b','readwrite');tx.objectStore('b').delete(k);tx.oncomplete=res;tx.onerror=function(){rej(tx.error);};});}
async function lPrune(){
  var all=await lAll(false),days={};all.forEach(function(r){days[r.day]=1;});
  var keep=Object.keys(days).sort().reverse().slice(0,KEEP_DAYS);
  for(var i=0;i<all.length;i++)if(keep.indexOf(all[i].day)<0)await lDel(all[i].k);
  /* bitta kunda 4 tadan ortiq bo'lsa (masalan ko'p tiklash), eng eskilari o'chadi */
  var by={};(await lAll(false)).forEach(function(r){(by[r.day]=by[r.day]||[]).push(r);});
  for(var d in by){var a=by[d].sort(function(x,y){return y.at-x.at;});for(var j=4;j<a.length;j++)await lDel(a[j].k);}
}

/* ---------- Telegram (bot orqali, egasining shaxsiy chati) ---------- */
async function tgList(){
  var r=await fetch(WK()+'/bak/list',{headers:{Authorization:'Bearer '+(await token())}});
  if(r.status===404)throw new Error('Telegram bot hali yangilanmagan (v10.52 kerak)');
  var j={};try{j=await r.json();}catch(e){}
  if(!r.ok||!j.ok)throw new Error(j.error||('Server javobi: '+r.status));
  return j.list||[];
}
async function tgSend(rec,blob){
  if(blob.size>MAX_TG)throw new Error('Fayl '+mb(blob.size)+' — Telegram 50 MB dan kattasini qabul qilmaydi. Nusxa faqat shu kompyuterda saqlandi.');
  var fd=new FormData();fd.append('file',blob,'zaxira.json.gz');fd.append('day',rec.day);fd.append('hm',hm(rec.at));fd.append('j',String(rec.j));fd.append('g',String(rec.g));fd.append('rows',String(rec.rows));fd.append('kind',rec.kind);
  var r=await fetch(WK()+'/bak/put',{method:'POST',headers:{Authorization:'Bearer '+(await token())},body:fd});
  if(r.status===404)throw new Error('Telegram bot hali yangilanmagan (v10.52 kerak) — nusxa faqat shu kompyuterda');
  var j={};try{j=await r.json();}catch(e){}
  if(!r.ok||!j.ok)throw new Error(j.error||('Server javobi: '+r.status));
  return j.rec;
}
async function tgGet(id){
  var r=await fetch(WK()+'/bak/get?id='+encodeURIComponent(id),{headers:{Authorization:'Bearer '+(await token())}});
  if(!r.ok){var j={};try{j=await r.json();}catch(e){}throw new Error(j.error||('Server javobi: '+r.status));}
  return await r.blob();
}

/* ---------- zaxira olish ---------- */
var BUSY=false;
async function makeBackup(kind,opt){
  opt=opt||{};
  if(BUSY&&!opt.force)return null;BUSY=true;
  try{
    var t0=Date.now(),c=cnt(DB),json=JSON.stringify(DB),blob=await gz(json);json=null;
    var rec={k:today()+'_'+Date.now(),day:today(),at:Date.now(),size:blob.size,j:c.j,g:c.g,rows:c.rows,kind:kind,tg:false,blob:blob};
    try{await lPut(rec);await lPrune();}catch(e){console.warn('zaxira idb',e);}
    var st={day:rec.day,at:rec.at,size:rec.size,kind:kind,ms:Date.now()-t0,ok:true,tg:false,err:''};
    if(opt.send!==false){
      try{
        var skip=false;
        if(kind==='kunlik'){try{var l=await tgList();skip=l.some(function(x){return x&&x.day===rec.day&&x.kind==='kunlik';});}catch(e){}}
        if(!skip){await tgSend(rec,blob);rec.tg=true;try{await lPut(rec);}catch(e){}st.tg=true;}
        else st.tgSkip=true;
      }catch(e){st.err=String(e.message||e);}
    }
    try{localStorage.setItem('pgZxLast',JSON.stringify(st));}catch(e){}
    try{paintList();}catch(e){}
    return rec;
  }finally{BUSY=false;}
}

/* ---------- avtomatik jadval ---------- */
var readySince=0,revAtDaily=null;
function autoTick(){
  if(!owner()||!loaded()){readySince=0;return;}
  if(!readySince){readySince=Date.now();return;}
  if(Date.now()-readySince<90000||BUSY)return;
  var d=today(),s={};try{s=JSON.parse(localStorage.getItem('pgZxAuto')||'{}')||{};}catch(e){}
  var lock=+(localStorage.getItem('pgZxLock')||0);if(Date.now()-lock<300000)return;   /* boshqa oynada ham ochiq bo'lsa bir marta */
  var run=null;
  if(s.day!==d)run='kunlik';
  else if(!s.eve&&new Date().getHours()>=18&&s.rev!==undefined&&(window.__dbRev||0)!==s.rev)run='kechki';
  if(!run)return;
  try{localStorage.setItem('pgZxLock',String(Date.now()));}catch(e){}
  makeBackup(run).then(function(rec){
    if(!rec)return;
    var n={day:d,rev:window.__dbRev||0,eve:run==='kechki'?1:(s.day===d?s.eve:0)};
    try{localStorage.setItem('pgZxAuto',JSON.stringify(n));localStorage.removeItem('pgZxLock');}catch(e){}
  }).catch(function(e){console.warn('zaxira',e);try{localStorage.removeItem('pgZxLock');localStorage.setItem('pgZxLast',JSON.stringify({day:d,at:Date.now(),ok:false,err:String(e.message||e)}));}catch(x){}});
}

/* ---------- tiklash ---------- */
function clone(o){return JSON.parse(JSON.stringify(o));}
function bust(){try{__mergedGpsCache=null;}catch(e){}try{window.__pgWialon&&window.__pgWialon.bustMerged&&window.__pgWialon.bustMerged();}catch(e){}try{__mgcMap.clear();}catch(e){}}
function saveAll(force){
  try{if(force)window.__pgForceSave=true;}catch(e){}
  try{window.__pgFullNext&&window.__pgFullNext();}catch(e){}
  try{CUR.unsaved=true;dirty();}catch(e){}
  bust();try{renderAll();}catch(e){}
  try{window.__autosaveNow&&window.__autosaveNow();}catch(e){}
  if(force){var t0=Date.now(),iv=setInterval(function(){try{if(!CUR.unsaved||Date.now()-t0>600000){clearInterval(iv);window.__pgForceSave=false;}}catch(e){clearInterval(iv);}},2000);}
}
function dayInfo(db,d){
  var day=(db.journal||{})[d]||null,by={},n=0;
  if(day)Object.keys(day).forEach(function(k){var c=(day[k]||[]).length;if(c){by[k]=c;n+=c;}});
  return {j:!!day,jr:n,by:by,g:!!(db.gps||{})[d],gr:((db.gps||{})[d]||[]).length};
}
function distName(id){try{var x=(DB.districts||[]).find(function(d){return d.id===id;});return x?x.name:id;}catch(e){return id;}}
async function before(label){
  say('⏳ Avval hozirgi holatning nusxasi olinmoqda…');
  var r=await makeBackup('tiklashdan oldin',{force:true});
  if(!r)throw new Error('Hozirgi holatning nusxasini olib bo\'lmadi — tiklash to\'xtatildi');
  return r;
}
async function restoreDay(b,d,what){
  var bi=dayInfo(b,d);
  if((what!=='gps'&&!bi.j)&&(what!=='jr'&&!bi.g))throw new Error('Bu nusxada '+ddmm(d)+' kuni uchun ma\'lumot yo\'q');
  await before();
  var done=[];
  if(what!=='gps'&&bi.j){DB.journal[d]=clone(b.journal[d]);try{(window.__pgJrTouched||(window.__pgJrTouched=new Set())).add(d);}catch(e){}done.push('daftar '+bi.jr+' qator');}
  if(what!=='jr'&&bi.g){DB.gps[d]=clone(b.gps[d]);done.push('GPS '+bi.gr+' qatnov');}
  saveAll(false);
  return done.join(', ');
}
async function restoreMerge(b){
  if(typeof window.__pgRecoverApply!=='function')throw new Error('Tiklash funksiyasi topilmadi');
  await before();
  var st=await window.__pgRecoverApply(clone(b));bust();
  return st;
}
async function restoreFull(b){
  await before();
  var nd=normalizeDB(clone(b));
  DB=nd;
  try{window.__pgDataFix&&window.__pgDataFix();}catch(e){}
  saveAll(true);
}

/* ---------- UI: Sozlamalar → 🗄 Zaxira nusxalar ---------- */
var CUR_B=null;   /* ochilgan nusxa: {db,label} */
function card(){
  var soz=$('p-soz');if(!soz||$('zxCard')||!owner())return;
  var c=document.createElement('div');c.id='zxCard';c.className='card';
  c.innerHTML='<h3>🗄 Zaxira nusxalar (har kuni avtomatik)</h3>'
   +'<div class="hint">Dastur har kuni birinchi ochilganda butun bazaning siqilgan nusxasini oladi: <b>shu kompyuterda</b> (oxirgi 7 kun) va <b>Telegram\'dagi shaxsiy chatingizda</b> (bot orqali, ovozsiz). Guruhlarga yuborilmaydi. Kechqurun ma\'lumot o\'zgargan bo\'lsa — yana bitta nusxa. Bepul.</div>'
   +'<div id="zxLast" class="hint" style="margin-top:6px"></div>'
   +'<div class="sx-row" style="display:flex;flex-wrap:wrap;gap:8px;margin:8px 0"><button type="button" class="btn" data-zx="now">📥 Hozir zaxira olish</button><button type="button" class="btn ghost" data-zx="list">🔄 Ro\'yxatni yangilash</button><label class="btn ghost" style="cursor:pointer">📂 Fayldan tiklash<input type="file" id="zxFile" accept=".gz,.json,application/gzip,application/json" style="display:none"></label></div>'
   +'<div id="zxMsg" class="hint"></div><div id="zxList" style="overflow:auto"></div><div id="zxOpen"></div>';
  var sx=$('sxCard');if(sx&&sx.parentNode===soz)soz.insertBefore(c,sx.nextSibling);else soz.insertBefore(c,soz.children[1]||null);
  c.addEventListener('click',onClick);
  $('zxFile').onchange=function(){var f=this.files&&this.files[0];this.value='';if(f)openBlob(f,'Fayl: '+f.name);};
  paintLast();paintList();
}
function paintLast(){
  var e=$('zxLast');if(!e)return;var s=null;try{s=JSON.parse(localStorage.getItem('pgZxLast')||'null');}catch(x){}
  if(!s){e.innerHTML='Hali nusxa olinmagan. Dastur to\'liq yuklangach 1,5 daqiqada o\'zi oladi.';return;}
  e.innerHTML=s.ok===false?('⚠️ Oxirgi urinish '+ddmm(s.day)+' '+hm(s.at)+': '+E(s.err)):
    ('✅ Oxirgi nusxa: <b>'+ddmm(s.day)+' '+hm(s.at)+'</b> · '+mb(s.size||0)+' · '+(s.tg?'Telegram\'ga yuborildi':(s.tgSkip?'bugungi nusxa Telegram\'da bor (boshqa kompyuterdan)':'faqat shu kompyuterda'))+(s.err?'<br>⚠️ '+E(s.err):''));
}
async function paintList(){
  var box=$('zxList');if(!box)return;paintLast();
  var loc=[],tg=[],tgErr='';
  try{loc=await lAll(false);}catch(e){}
  try{tg=await tgList();}catch(e){tgErr=String(e.message||e);}
  var rows=[];
  loc.forEach(function(r){rows.push({src:'loc',k:r.k,day:r.day,at:r.at,size:r.size,j:r.j,g:r.g,rows:r.rows,kind:r.kind,tg:r.tg});});
  tg.forEach(function(r){if(!r)return;var dup=loc.some(function(l){return l.tg&&l.day===r.day&&Math.abs(l.at-r.at)<180000;});rows.push({src:'tg',k:r.id,day:r.day,at:r.at,size:r.size,j:r.j,g:r.g,rows:r.rows,kind:r.kind,dup:dup});});
  rows=rows.filter(function(r){return !r.dup;});   /* shu kompyuterdagi nusxaning Telegram'dagi o'zi alohida ko'rsatilmaydi */
  rows.sort(function(a,b){return b.at-a.at;});
  var h='<table class="data sx-t" style="width:100%"><thead><tr><th>Sana, vaqt</th><th>Turi</th><th>Daftar</th><th>GPS</th><th>Hajm</th><th>Qayerda</th><th></th></tr></thead><tbody>';
  if(!rows.length)h+='<tr><td colspan="7">Hozircha nusxa yo\'q.</td></tr>';
  rows.slice(0,60).forEach(function(r){
    h+='<tr><td>'+ddmm(r.day)+' '+hm(r.at)+'</td><td>'+E(r.kind||'')+'</td><td>'+(r.j||0)+' kun · '+(r.rows||0)+' qator</td><td>'+(r.g||0)+' kun</td><td>'+mb(r.size||0)+'</td><td>'+(r.src==='loc'?('💻 shu kompyuter'+(r.tg?' + ✈️':'')):'✈️ Telegram')+'</td>'
      +'<td><button type="button" class="btn sm" data-zx="open" data-src="'+r.src+'" data-k="'+E(r.k)+'" data-l="'+E(ddmm(r.day)+' '+hm(r.at))+'">Ochish</button></td></tr>';
  });
  h+='</tbody></table>';
  if(tgErr)h+='<div class="hint" style="color:#f0b45a">✈️ Telegram ro\'yxati olinmadi: '+E(tgErr)+'</div>';
  box.innerHTML=h;
}
async function openBlob(blob,label){
  var o=$('zxOpen');o.innerHTML='<div class="hint">⏳ Nusxa ochilmoqda…</div>';
  try{var db=parseDb(await blobText(blob));CUR_B={db:db,label:label};paintOpen();}
  catch(e){o.innerHTML='<div class="hint" style="color:#ff9b8a">❌ '+E(e.message||e)+'</div>';}
}
function paintOpen(){
  var o=$('zxOpen');if(!o||!CUR_B)return;var b=CUR_B.db,cb=cnt(b),cn=cnt(DB);
  var days=Object.keys(b.journal).concat(Object.keys(b.gps)).sort(),last=days[days.length-1]||today();
  o.innerHTML='<div class="sx-sec" style="margin-top:10px;padding:12px;border:1px solid rgba(92,184,46,.35);border-radius:12px">'
   +'<b>Ochilgan nusxa: '+E(CUR_B.label)+'</b>'
   +'<table class="data sx-t" style="margin:8px 0"><thead><tr><th></th><th>Nusxada</th><th>Hozir dasturda</th></tr></thead><tbody>'
   +'<tr><td>Daftar kunlari</td><td>'+cb.j+'</td><td>'+cn.j+'</td></tr><tr><td>Daftar qatorlari</td><td>'+cb.rows+'</td><td>'+cn.rows+'</td></tr><tr><td>GPS kunlari</td><td>'+cb.g+'</td><td>'+cn.g+'</td></tr></tbody></table>'
   +'<div style="margin-top:8px"><b>1. Bitta kunni tiklash</b> <span class="hint">(boshqa kunlar o\'zgarmaydi)</span></div>'
   +'<div class="sx-row" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0"><input type="date" id="zxDay" value="'+E((window.CUR&&CUR.date)||last)+'"><select id="zxWhat"><option value="both">Daftar va GPS</option><option value="jr">Faqat daftar</option><option value="gps">Faqat GPS</option></select><button type="button" class="btn ghost" data-zx="dprev">🔍 Solishtirish</button><button type="button" class="btn" data-zx="day">♻️ Shu kunni tiklash</button></div><div id="zxDayOut"></div>'
   +'<div style="margin-top:10px"><b>2. Yo\'qolganlarini qo\'shish</b> <span class="hint">(nusxadagi, lekin hozir yo\'q yozuvlar qo\'shiladi; hech narsa o\'chmaydi)</span></div>'
   +'<div class="sx-row" style="margin:6px 0"><button type="button" class="btn" data-zx="merge">➕ Yo\'qolganlarini qo\'shish</button></div>'
   +'<div style="margin-top:10px"><b>3. Butunlay shu nusxaga qaytarish</b> <span class="hint">(nusxadan keyin kiritilgan hamma narsa olib tashlanadi; oldin hozirgi holat ham nusxalanadi)</span></div>'
   +'<div class="sx-row" style="margin:6px 0"><button type="button" class="btn danger" data-zx="full" style="background:#b4412f;color:#fff">⚠️ Butunlay qaytarish</button> <button type="button" class="btn ghost" data-zx="close">Yopish</button></div></div>';
  dayPrev();
}
function dayPrev(){
  var out=$('zxDayOut');if(!out||!CUR_B)return;var d=$('zxDay').value;if(!d){out.innerHTML='';return;}
  var a=dayInfo(CUR_B.db,d),n=dayInfo(DB,d),ks={};Object.keys(a.by).concat(Object.keys(n.by)).forEach(function(k){ks[k]=1;});
  var h='<table class="data sx-t"><thead><tr><th>'+ddmm(d)+'</th><th>Nusxada</th><th>Hozir</th></tr></thead><tbody>';
  Object.keys(ks).forEach(function(k){var x=a.by[k]||0,y=n.by[k]||0;h+='<tr><td>Daftar: '+E(distName(k))+'</td><td>'+x+'</td><td>'+y+(x!==y?' ⚠️':'')+'</td></tr>';});
  h+='<tr><td><b>Daftar jami</b></td><td><b>'+a.jr+'</b></td><td><b>'+n.jr+'</b></td></tr><tr><td><b>GPS qatnovlari</b></td><td><b>'+a.gr+'</b></td><td><b>'+n.gr+'</b></td></tr></tbody></table>';
  if(!a.j&&!a.g)h+='<div class="hint">Bu nusxada shu kun yo\'q.</div>';
  out.innerHTML=h;
}
async function onClick(e){
  var b=e.target.closest('[data-zx]');if(!b)return;var a=b.dataset.zx;
  try{
    if(a==='now'){say('⏳ Zaxira olinmoqda…');var r=await makeBackup('qo\'lda',{force:true});say(r?('✅ Zaxira olindi: '+mb(r.size)+(r.tg?', Telegram\'ga yuborildi.':'. ')):'');paintLast();if(r&&!r.tg){var s=JSON.parse(localStorage.getItem('pgZxLast')||'{}');if(s.err)say('✅ Shu kompyuterda saqlandi. ⚠️ '+s.err,true);}}
    else if(a==='list'){say('');await paintList();}
    else if(a==='open'){say('');var src=b.dataset.src,k=b.dataset.k,lab=b.dataset.l;
      if(src==='loc'){var rec=await lGet(k);if(!rec)throw new Error('Nusxa topilmadi');await openBlob(rec.blob,lab+' (shu kompyuter)');}
      else{$('zxOpen').innerHTML='<div class="hint">⏳ Telegram\'dan olinmoqda…</div>';await openBlob(await tgGet(k),lab+' (Telegram)');}
      try{$('zxOpen').scrollIntoView({behavior:'smooth',block:'nearest'});}catch(x){}}
    else if(a==='close'){CUR_B=null;$('zxOpen').innerHTML='';}
    else if(a==='dprev'){dayPrev();}
    else if(a==='day'){var d=$('zxDay').value,w=$('zxWhat').value;if(!d)return;dayPrev();
      var A=dayInfo(CUR_B.db,d),N=dayInfo(DB,d);
      var msg=ddmm(d)+' kuni nusxadagidek qilinsinmi?\n\n'+(w!=='gps'?('Daftar: hozir '+N.jr+' qator → '+A.jr+' qator\n'):'')+(w!=='jr'?('GPS: hozir '+N.gr+' qatnov → '+A.gr+' qatnov\n'):'')+'\nBoshqa kunlar o\'zgarmaydi. Oldin hozirgi holatning nusxasi olinadi.';
      if(!confirm(msg))return;b.disabled=true;var res=await restoreDay(CUR_B.db,d,w);b.disabled=false;dayPrev();say('✅ '+ddmm(d)+' tiklandi: '+res+'. Bulutga saqlanmoqda…');toast('✅ '+ddmm(d)+' tiklandi: '+res);}
    else if(a==='merge'){if(!confirm('Nusxadagi, lekin hozir dasturda yo\'q yozuvlar qo\'shilsinmi?\nHech narsa o\'chmaydi. Oldin hozirgi holatning nusxasi olinadi.'))return;b.disabled=true;var st=await restoreMerge(CUR_B.db);b.disabled=false;say('✅ Qo\'shildi'+(st&&typeof st==='object'?(': '+Object.keys(st).map(function(k){return k+' '+st[k];}).join(', ')):'')+'. Bulutga saqlanmoqda…');paintOpen();}
    else if(a==='full'){var cb=cnt(CUR_B.db),cn=cnt(DB);
      var q=prompt('DIQQAT: butun baza shu nusxaga qaytariladi.\n\nHozir: daftar '+cn.j+' kun ('+cn.rows+' qator), GPS '+cn.g+' kun\nNusxa: daftar '+cb.j+' kun ('+cb.rows+' qator), GPS '+cb.g+' kun\n\nNusxadan keyin kiritilgan yozuvlar olib tashlanadi (oldin hozirgi holat ham nusxalanadi).\nDavom etish uchun TIKLASH deb yozing:');
      if(String(q||'').trim().toUpperCase()!=='TIKLASH')return;b.disabled=true;await restoreFull(CUR_B.db);b.disabled=false;say('✅ Baza nusxaga qaytarildi. Bulutga saqlanmoqda — sahifani yopmang.');paintOpen();}
  }catch(err){say('❌ '+(err.message||err),true);try{b.disabled=false;}catch(x){}}
}

/* ---------- UI: Sozlamalar → 🔐 Kirish himoyasi ---------- */
function rulesText(uid){
  return "rules_version = '2';\n// Direksiya dasturi — Firestore himoya qoidalari (v8.15)\nservice cloud.firestore {\n  match /databases/{database}/documents {\n\n"
   +"    // Egasi: faqat pochta + parol VA Telegram kodi bilan kirganda (bot bergan «mfa» belgisi).\n    function egasi() {\n      return request.auth != null\n        && request.auth.uid == '"+uid+"'\n        && request.auth.token.get('mfa', false) == true;\n    }\n\n"
   +"    // Xodim: telefon raqami + Telegram kodi bilan kirgan (bot bergan «staff» belgisi). Faqat O'QIYDI.\n    function xodim() {\n      return request.auth != null\n        && request.auth.token.get('role', '') == 'staff';\n    }\n\n"
   +"    // Xodim ko'radigan joylar: sozlamalar (core), GPS qatnovlari (gps), tashriflar (visits).\n"
   +"    match /core/{id}   { allow read: if egasi() || xodim();  allow write: if egasi(); }\n"
   +"    match /gps/{id}    { allow read: if egasi() || xodim();  allow write: if egasi(); }\n"
   +"    match /visits/{id} { allow read: if egasi() || xodim();  allow write: if egasi(); }\n\n"
   +"    // Qolgan hammasi (daftar, rasmlar, texnika holati, qurilmalar va boshqalar) — faqat egasi.\n"
   +"    match /{document=**} { allow read, write: if egasi(); }\n  }\n}\n";
}
var SEC={uid:'',mfa:null};
function secCard(){
  var soz=$('p-soz');if(!soz||$('zxSec')||!owner())return;
  var c=document.createElement('div');c.id='zxSec';c.className='card';
  var z=$('zxCard');if(z&&z.parentNode===soz)soz.insertBefore(c,z.nextSibling);else soz.appendChild(c);
  c.addEventListener('click',async function(e){var b=e.target.closest('[data-zs]');if(!b)return;
    var txt=b.dataset.zs==='uid'?SEC.uid:rulesText(SEC.uid);
    try{await navigator.clipboard.writeText(txt);b.textContent='✅ Nusxalandi';}catch(x){var ta=$('zxRules');if(ta){ta.style.display='block';ta.value=txt;ta.select();}b.textContent='Matn pastda — belgilab nusxalang';}
    setTimeout(function(){secPaint();},2500);});
  secPaint();
}
function secPaint(){
  var c=$('zxSec');if(!c)return;
  try{var A=window.__pgFS&&window.__pgFS();}catch(e){}
  var h='<h3>🔐 Kirish himoyasi</h3>';
  h+='<div class="hint">Kirish: '+(SEC.mfa===true?'✅ <b>pochta + parol + Telegram kodi</b> (ikki qadam)':SEC.mfa===false?'⚠️ <b>faqat parol</b> — Telegram bot hali yangilanmagan bo\'lishi mumkin':'…')+'</div>';
  if(SEC.uid)h+='<div class="hint" style="margin-top:6px">Firebase himoya qoidalari uchun ID raqamingiz (UID): <code style="user-select:all">'+E(SEC.uid)+'</code></div>'
    +'<div class="sx-row" style="display:flex;flex-wrap:wrap;gap:8px;margin:8px 0"><button type="button" class="btn ghost" data-zs="uid">📋 ID ni nusxalash</button><button type="button" class="btn" data-zs="rules">📋 Himoya qoidalarini nusxalash</button></div>'
    +'<div class="hint">Qoidalar ID raqamingiz bilan tayyor. Ularni Firebase\'ga qo\'yish tartibi zipdagi «HIMOYA-YORIQNOMA.txt» da. Qoidalarni faqat Telegram kodi bilan kirish ishlayotganini ko\'rgandan keyin qo\'ying.</div>'
    +'<textarea id="zxRules" readonly style="display:none;width:100%;height:220px;margin-top:8px;font:12px ui-monospace,monospace"></textarea>';
  c.innerHTML=h;
}
async function secLoad(){
  try{var tk=await token();var p=JSON.parse(decodeURIComponent(escape(atob(tk.split('.')[1].replace(/-/g,'+').replace(/_/g,'/')))));SEC.uid=p.user_id||p.sub||'';SEC.mfa=p.mfa===true;}catch(e){}
  secPaint();
}

/* ---------- ishga tushirish ---------- */
setInterval(function(){
  try{
    if(!owner()||typeof DB==='undefined'||!DB||!DB.meta)return;
    if(!$('zxCard')){card();}
    if(!$('zxSec')){secCard();secLoad();}
  }catch(e){console.warn('zaxira ui',e);}
},1500);
setInterval(function(){try{autoTick();}catch(e){console.warn('zaxira',e);}},30000);
setTimeout(function(){try{autoTick();}catch(e){}},5000);
window.__pgZx={make:makeBackup,list:lAll,tgGet:tgGet,get:lGet,tgList:tgList,open:openBlob,restoreDay:restoreDay,restoreMerge:restoreMerge,restoreFull:restoreFull,parse:parseDb,text:blobText,rules:rulesText,tick:autoTick,cnt:cnt};
})();
