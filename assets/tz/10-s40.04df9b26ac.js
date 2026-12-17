
(function(){
var CFG={apiKey:"AIzaSyA1wvJ1f1tg63mo518fMj9_guFLsuJAv_E",authDomain:"poligon-nazorat.firebaseapp.com",projectId:"poligon-nazorat",storageBucket:"poligon-nazorat.firebasestorage.app",messagingSenderId:"26109046481",appId:"1:26109046481:web:21a603a54a0f5babfd5ff0"};
var B='https://www.gstatic.com/firebasejs/10.14.1/', $=function(i){return document.getElementById(i)};
function say(t,err){var b=$('fbBar');b.style.display='flex';b.className=err?'err':'';$('fbMsg').textContent=t;}
/* PGSYNC-START */
var CORE_SKIP={journal:1,gps:1,visits:1,staffPhoto:1};
function makeChunks(db,prev){
  var m=new Map(),core={};
  for(var k in db) if(!CORE_SKIP[k]&&k!=='__ids') core[k]=db[k];
  /* v6 TEZLIK: daftar kunlari matni keshlanadi; ochiq kun, oxirgi 3 kun va qatorlar soni o'zgargan kunlar qayta yoziladi.
     To'liq saqlash (har 10 daqiqada) hammasini qayta yozadi. */
  var JC=window.__pgJrStr&&window.__pgJrStr.ref===db.journal?window.__pgJrStr:(window.__pgJrStr={ref:db.journal,m:new Map()});
  var jcut=(function(){var dd=new Date(Date.now()-3*864e5);return dd.getFullYear()+'-'+String(dd.getMonth()+1).padStart(2,'0')+'-'+String(dd.getDate()).padStart(2,'0');})();
  var jcur=(typeof CUR!=='undefined'&&CUR)?CUR.date:'',jtouch=window.__pgJrTouched||(window.__pgJrTouched=new Set());
  var jfp=function(L){var h=L.length,i,r,pl,dx;for(i=0;i<L.length;i++){r=L[i];if(!r)continue;pl=r.plate==null?'':String(r.plate);dx=r.dxshId?String(r.dxshId):'';h=(h*31+pl.length*7+(pl.length?pl.charCodeAt(pl.length-1)+pl.charCodeAt(0)*3:0)+(+r.m3||0)*11+dx.length*13+(dx.length?dx.charCodeAt(dx.length-1):0)+(r.nv?17:0)+(r.dxU?19:0)+(r.time?String(r.time).length:0)+(r.driver?String(r.driver).length*5:0))%2147483647;}return h;};
  for(var d in (db.journal||{})){var jday=db.journal[d]||{},jsig='';for(var jk in jday)jsig+=jk+':'+jfp(jday[jk]||[])+',';
    var jc=JC.m.get(d);
    if(!prev||!jc||jc.sig!==jsig||jc.day!==jday||d>=jcut||d===jcur||jtouch.has(d)){jc={sig:jsig,day:jday,s:JSON.stringify(jday)};JC.m.set(d,jc);}
    m.set('journal/'+d,jc.s);}
  jtouch.clear(); for(var ph in (db.staffPhoto||{})) m.set('photos/'+ph,JSON.stringify(db.staffPhoto[ph]));
  if(prev){/*__FIX54__*/
    prev.forEach(function(v,k){if(k.indexOf('gps/')===0||k.indexOf('visits/')===0)m.set(k,v);});
    var GC=window.__pgGpsCnt||(window.__pgGpsCnt=new Map());
    var cnt=function(str,key){if(!str)return 0;var c=key?GC.get(key):null;if(c&&c.s===str)return c.n;var n=str.split('"plate"').length-1;if(key)GC.set(key,{s:str,n:n});return n;};
    var dd=new Date(Date.now()-3*864e5),cut=dd.getFullYear()+'-'+String(dd.getMonth()+1).padStart(2,'0')+'-'+String(dd.getDate()).padStart(2,'0');
    for(var g2 in (db.gps||{})){var a2=db.gps[g2]||[],k2='gps/'+g2,pv=m.get(k2);
      if(pv===undefined?a2.length>0:(g2>=cut||cnt(pv,k2)!==a2.length))m.set(k2,JSON.stringify(a2));}
    for(var s2 in (db.visits||{})){var arr2=db.visits[s2]||[],ks2=[],c2=0,pre='visits/'+s2+'__';
      m.forEach(function(v,k){if(k.indexOf(pre)===0){ks2.push(k);c2+=cnt(v,k);}});
      if(c2!==arr2.length||(!ks2.length&&arr2.length)){
        ks2.forEach(function(k){m.delete(k);});
        var part2=[],size2=0,i2=0;
        var flush2=function(){m.set('visits/'+s2+'__'+String(i2++).padStart(3,'0'),JSON.stringify(part2));part2=[];size2=0;};
        for(var j2=0;j2<arr2.length;j2++){var str2=JSON.stringify(arr2[j2]).length;if(size2+str2>300000&&part2.length)flush2();part2.push(arr2[j2]);size2+=str2;}
        if(part2.length||!arr2.length)flush2();
      }}
  }
  else{
    for(var g in (db.gps||{})) m.set('gps/'+g,JSON.stringify(db.gps[g]));
    for(var s in (db.visits||{})){
      var arr=db.visits[s]||[],part=[],size=0,i=0;
      var flush=function(){m.set('visits/'+s+'__'+String(i++).padStart(3,'0'),JSON.stringify(part));part=[];size=0;};
      for(var j=0;j<arr.length;j++){var str=JSON.stringify(arr[j]).length;if(size+str>300000&&part.length)flush();part.push(arr[j]);size+=str;}
      flush();
    }
  }
  core.__ids=[];m.forEach(function(v,k){core.__ids.push(k);});
  m.set('core/main',JSON.stringify(core));
  return m;
}
function buildDB(docs){
  var db={journal:{},gps:{},visits:{}},vis={};
  docs.forEach(function(txt,id){
    var p=id.split('/'),c=p[0],n=p[1],v=JSON.parse(txt);
    if(c==='core'){delete v.__ids;Object.assign(db,v);}
    else if(c==='journal') db.journal[n]=v;
    else if(c==='gps') db.gps[n]=v; else if(c==='photos'){db.staffPhoto=db.staffPhoto||{};db.staffPhoto[n]=v;}
    else if(c==='visits'){var dist=n.split('__')[0];(vis[dist]=vis[dist]||[]).push([n,v]);}
  });
  Object.keys(vis).forEach(function(dist){vis[dist].sort(function(a,b){return a[0]<b[0]?-1:1});db.visits[dist]=[].concat.apply([],vis[dist].map(function(x){return x[1]}));});
  return db;
}
/* PGSYNC-END */
/* LOAD-START */
var IDBN='pgsync_v1';
var __idb=null,__idbDead=false;
function idbOpen(){
  if(__idb) return __idb;
  if(__idbDead) return Promise.reject(new Error('IndexedDB band'));
  __idb=new Promise(function(res,rej){
    var done=false,tm=setTimeout(function(){ if(!done){ done=true;__idb=null;__idbDead=true;window.__pgIdbBlocked=true;rej(new Error('IndexedDB band (boshqa oynada eski versiya ochiq)')); } },3000);
    var r=indexedDB.open(IDBN,2);
    r.onupgradeneeded=function(){var d=r.result;if(!d.objectStoreNames.contains('docs'))d.createObjectStore('docs',{keyPath:'id'});if(!d.objectStoreNames.contains('bak'))d.createObjectStore('bak',{keyPath:'k'});};
    r.onsuccess=function(){
      var db=r.result; db.onversionchange=function(){try{db.close();}catch(e){} __idb=null;};
      if(done){ __idb=Promise.resolve(db);__idbDead=false;window.__pgIdbBlocked=false; return; }   /* kech bo'lsa ham oxiri ochildi */
      done=true;clearTimeout(tm);res(db);
    };
    r.onerror=function(){ if(!done){done=true;clearTimeout(tm);__idb=null;rej(r.error);} };
  });
  return __idb;
}
async function idbAll(){try{var db=await idbOpen();return await new Promise(function(res,rej){var out=new Map(),q=db.transaction('docs').objectStore('docs').openCursor();q.onsuccess=function(){var c=q.result;if(c){out.set(c.value.id,{d:c.value.d,t:c.value.t});c.continue();}else res(out);};q.onerror=function(){rej(q.error);};});}catch(e){return new Map();}}
async function idbApply(puts,dels){try{var db=await idbOpen();await new Promise(function(res,rej){var tx=db.transaction('docs','readwrite'),st=tx.objectStore('docs');puts.forEach(function(v,id){st.put({id:id,d:v.d,t:v.t});});dels.forEach(function(id){st.delete(id);});tx.oncomplete=res;tx.onerror=function(){rej(tx.error);};});}catch(e){}}
/* Faqat o'zgargan hujjatlarni oladi: avval shu qurilmadagi nusxa, keyin serverdan yangilari */
async function loadDocs(api,progress){
  var staffM=(window.__pgRole==='staff'),local=api.pre||await api.all(),cols=staffM?['core','gps','visits']:['core','journal','gps','visits','photos'],maxT=0;
  /* v8.15.1: xodimning yangi (keshsiz) qurilmasida «visits» (~40 MB Wialon tashriflari) birinchi yuklanishni 60 s ga to'xtatib qo'yardi.
     Endi xodimga avval faqat core + oxirgi GPS olinadi (GPS darhol ko'rinadi), tashriflar esa orqada bo'lakma-bo'lak yuklanadi (staffVisitsBg). */
  if(staffM){var hasV=false;local.forEach(function(v,id){if(id.indexOf('visits/')===0)hasV=true;});if(!hasV)cols=['core','gps'];}
  var dayAgo=function(n){var x=new Date(Date.now()-n*864e5);return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');};
  local.forEach(function(v){if(v.t>maxT)maxT=v.t;});
  var puts=new Map(),done=0,wmc={},sinceC={};
  var lcnt={};local.forEach(function(v,id){var k=id.split('/')[0];lcnt[k]=(lcnt[k]||0)+1;});
  cols.forEach(function(c){var w=+(localStorage.getItem('pgWm_'+c)||0);if(w>0&&!lcnt[c])w=0;wmc[c]=w;sinceC[c]=w>0?Math.max(0,w-43200000):((local.size&&(c==='gps'||c==='visits'))?Math.max(0,maxT-43200000):0);});
  var since=sinceC.journal;
  await Promise.all(cols.map(function(c){return api.fetchSince(c,sinceC[c],(staffM&&c==='gps')?{minId:dayAgo(lcnt.gps>0?3:31)}:undefined).then(function(list){var mx=0;list.forEach(function(x){puts.set(c+'/'+x.id,{d:x.d,t:x.t});if(x.t>mx)mx=x.t;});if(mx>wmc[c]){try{localStorage.setItem('pgWm_'+c,String(mx));}catch(e){}}done++;if(progress)progress(done,cols.length);});}));
  var arch=[],nowT=Date.now(),mt=0;
  puts.forEach(function(v,id){if(v.t>mt)mt=v.t;var lv=local.get(id);if(lv&&lv.d!==v.d&&(id.indexOf('journal/')===0||id.indexOf('photos/')===0||id==='core/main'))arch.push([id,lv.d,lv.t||0,nowT]);});
  if(arch.length)await bakPut(arch);
  puts.forEach(function(v,id){local.set(id,v);});
  var core=local.get('core/main'),dels=[],ids=null,hasIds=false;
  try{ids=core&&JSON.parse(core.d).__ids;}catch(e){}
  if(core&&Array.isArray(ids)){
    hasIds=true;
    /* TIKLASH: ro'yxatda bor, lekin shu qurilmada yo'q hujjatlar (masalan, kesh tozalangan) bulutdan to'liq olinadi */
    try{
      var miss={},mn=0;ids.forEach(function(id){if(!local.has(id)){miss[id.split('/')[0]]=1;mn++;}});
      var msig=mn+':'+Object.keys(miss).sort().join(',');
      if(mn&&!staffM&&localStorage.getItem('pgMissSig')!==msig){
        try{localStorage.setItem('pgMissSig',msig);}catch(e){}
        await Promise.all(Object.keys(miss).map(function(c){return api.fetchSince(c,0).then(function(list){var mx=0;list.forEach(function(x){var k=c+'/'+x.id;if(!local.has(k)){local.set(k,{d:x.d,t:x.t});puts.set(k,{d:x.d,t:x.t});}if(x.t>mx)mx=x.t;});if(mx>(wmc[c]||0)){try{localStorage.setItem('pgWm_'+c,String(mx));}catch(e){}}});}));
      }
    }catch(e){}
    var keep=new Set(ids);keep.add('core/main');
    local.forEach(function(v,id){if(!keep.has(id))dels.push(id);});
    var archD=[];dels.forEach(function(id){var lv=local.get(id);if(lv&&(id.indexOf('journal/')===0||id.indexOf('photos/')===0))archD.push([id,lv.d,lv.t||0,nowT]);});if(archD.length)await bakPut(archD);
    dels.forEach(function(id){local.delete(id);});
  }else if(local.size){
    var all=new Map();
    if(since===0){puts.forEach(function(v,id){all.set(id,v);});}
    else await Promise.all(cols.map(function(c){return api.fetchSince(c,0).then(function(list){list.forEach(function(x){all.set(c+'/'+x.id,{d:x.d,t:x.t});});});}));
    local.forEach(function(v,id){if(!all.has(id))dels.push(id);});
    dels.forEach(function(id){local.delete(id);});
    all.forEach(function(v,id){local.set(id,v);puts.set(id,v);});
  }
  await api.apply(puts,dels);
  var docs=new Map();local.forEach(function(v,id){docs.set(id,v.d);});
  var times=new Map();local.forEach(function(v,id){times.set(id,v.t);});
  return {docs:docs,fetched:puts.size,deleted:dels.length,hasIds:hasIds,times:times};
}
/* LOAD-END */
/*__FIX52__*/async function idbClear(){try{['core','journal','gps','visits','photos'].forEach(function(c){localStorage.removeItem('pgWm_'+c);});localStorage.removeItem('pgMissSig');}catch(e){}try{var db=await idbOpen();await new Promise(function(res){var tx=db.transaction('docs','readwrite');tx.objectStore('docs').clear();tx.oncomplete=res;tx.onerror=res;});}catch(e){}}


/* ===== XAVFSIZLIK: tiklash nuqtalari va ziddiyatsiz saqlash ===== */
async function bakPut(list){ try{ var db=await idbOpen(); await new Promise(function(res,rej){var tx=db.transaction('bak','readwrite'),st=tx.objectStore('bak');list.forEach(function(x){st.put({k:x[0]+'|'+x[2]+'|'+x[3],id:x[0],d:x[1],t:x[2],at:x[3]});});tx.oncomplete=res;tx.onerror=function(){rej(tx.error);};}); await bakPrune(); }catch(e){} }
async function bakAll(){ try{ var db=await idbOpen(); return await new Promise(function(res,rej){var out=[],q=db.transaction('bak').objectStore('bak').openCursor();q.onsuccess=function(){var c=q.result;if(c){out.push(c.value);c.continue();}else res(out);};q.onerror=function(){rej(q.error);};}); }catch(e){return [];} }
async function bakDel(k){ try{ var db=await idbOpen(); await new Promise(function(res){var tx=db.transaction('bak','readwrite');tx.objectStore('bak').delete(k);tx.oncomplete=res;tx.onerror=res;}); }catch(e){} }
async function bakPrune(){ var all=await bakAll(),by={},del=[]; all.forEach(function(x){(by[x.id]=by[x.id]||[]).push(x);}); Object.keys(by).forEach(function(id){by[id].sort(function(a,b){return b.at-a.at;});by[id].slice(8).forEach(function(x){del.push(x.k);});}); var rest=all.filter(function(x){return del.indexOf(x.k)<0;}).sort(function(x,y){return y.at-x.at;});rest.slice(400).forEach(function(x){del.push(x.k);}); if(del.length){var db=await idbOpen();await new Promise(function(res){var tx=db.transaction('bak','readwrite'),st=tx.objectStore('bak');del.forEach(function(k){st.delete(k);});tx.oncomplete=res;tx.onerror=res;});} }
window.__pgBakAll=bakAll; window.__pgBakDel=bakDel;

var fullNext=true,lastFull=0,A,F,fs,auth,last=new Map(),lastT=new Map(),ready=false,fromCloud=false,saving=false,again=false;
function hhmm(){var d=new Date();return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);}
function prog(x){var e=$('pgLoad');if(!x){if(e)e.remove();return;}if(!e){e=document.createElement('div');e.id='pgLoad';e.style.cssText='position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:100002;background:#0b1d17;color:var(--pm-fg,#fff);border:1px solid rgba(92,184,46,.55);border-radius:14px;padding:10px 18px;font:14px system-ui,sans-serif;box-shadow:0 10px 30px rgba(var(--pm-k,0,0,0),.5)';document.body.appendChild(e);}e.textContent=x;}
/* v8.15.2: Telegram kodi bilan kirgan egasini ham qoidalar rad etsa — qoidalardagi egasi ID (UID) noto'g'ri (masalan «EGASI_UID» so'zi qolib ketgan) */
function uidMismatchMsg(){if(window.__pgRole==='staff'||window.__pgTokMfa!==true)return '';return '🔒 Firebase himoya qoidalari sizni egasi deb tanimadi, garchi Telegram kodi bilan kirgan bo\'lsangiz ham. Sabab: qoidalardagi egasi ID (UID) noto\'g\'ri yoki u yerda «EGASI_UID» so\'zi qolib ketgan. Sizning ID: '+(window.__pgUid||'?')+'. Firebase → Firestore → Rules → «eski-qoidalar.txt» dagi qoidalarni qaytarib Publish qiling yoki zipdagi «firestore-qoidalar-TAYYOR.rules» ni qo\'ying.';}
async function start(){
  try{
    /*__STAFFGPS__*//*__STAFF2__*/
    try{ if(cur&&cur.getIdTokenResult){ var tr0=await cur.getIdTokenResult(); var rl0=(tr0.claims&&tr0.claims.role)||'owner'; window.__pgRole=rl0; window.__pgTokMfa=!!(tr0.claims&&tr0.claims.mfa===true); window.__pgUid=cur.uid||''; window.__pgWho={name:(tr0.claims&&tr0.claims.name)||'',phone:(tr0.claims&&tr0.claims.phone)||''}; document.body.classList.toggle('role-staff',rl0==='staff'); document.body.classList.toggle('role-owner',rl0!=='staff'); } }catch(e){}
    prog('⏳ Ma\'lumot yuklanmoqda…');
    var failed=false,timedOut=false,FS_TIMEOUT_MS=(window.__pgFsTimeout||60000);
    var api={all:idbAll,apply:idbApply,fetchSince:function(c,tt,o){
      var q=(o&&o.minId)?F.query(F.collection(fs,c),F.where(F.documentId(),'>=',o.minId)):(tt>0?F.query(F.collection(fs,c),F.where('t','>',tt)):F.collection(fs,c));
      var tmo=((o&&o.minId)||tt>0)?FS_TIMEOUT_MS:(window.__pgFsTimeoutFull||FS_TIMEOUT_MS*5); /* v8.15.1: to'liq (keshsiz) yuklashga 5 baravar ko'p vaqt */
      var wd=new Promise(function(_,rej){setTimeout(function(){rej(new Error('__TIMEOUT__'));},tmo);});
      return Promise.race([F.getDocs(q),wd]).then(function(s){var o=[];s.forEach(function(d){var x=d.data();o.push({id:d.id,d:x.d,t:+x.t||0});});return o;}).catch(function(e){failed=true;if(e&&e.message==='__TIMEOUT__')timedOut=true;if(e&&e.code==='permission-denied')window.__pgPermDenied=true;throw e;});}};
    var early=false,earlyFix=false;
    /* TEZLIK: avval shu qurilmadagi oxirgi nusxa DARHOL ko'rsatiladi, bulut o'zgarishlari orqadan olinadi */
    try{
      var loc0=await idbAll();
      if(loc0.size&&loc0.has('core/main')){
        var d0=new Map();loc0.forEach(function(v,id){d0.set(id,v.d);});
        DB=normalizeDB(buildDB(d0));
        try{earlyFix=!!(window.__pgDataFix&&window.__pgDataFix());}catch(e){}
        try{window.__pgClear&&window.__pgClear();}catch(e){}
        api.pre=loc0;early=true;fromCloud=false;ready=false;
        document.body.classList.add('pg-sync');
        renderAll();prog('');say('⏳ Bulutdan yangilanmoqda… (hozircha shu qurilmadagi oxirgi nusxa ko\'rsatilmoqda)');
        (function(){var t0b=Date.now(),tk=setInterval(function(){if(!document.body.classList.contains('pg-sync')){clearInterval(tk);return;}var sec=Math.round((Date.now()-t0b)/1000);say('⏳ Bulutdan yangilanmoqda… '+sec+' s'+(sec>20?' — bulut sekin javob bermoqda. 60 soniyadan keyin shu qurilmadagi nusxa bilan ko\'rish rejimiga o\'tiladi.':' (hozircha shu qurilmadagi oxirgi nusxa ko\'rsatilmoqda)'));},1000);})();
      }
    }catch(e){early=false;}
    var res;
    try{res=await loadDocs(api,function(n,m){prog('⏳ Ma\'lumot yuklanmoqda… ('+n+'/'+m+')');});}
    catch(e){
      if(!failed)throw e;
      var loc=await idbAll();
      if(!loc.size){ var why=String((e&&(e.code||e.message))||''),hint;
      if(/permission|insufficient|unauth/i.test(why)&&uidMismatchMsg())hint=uidMismatchMsg();
      else if(/permission|insufficient|unauth/i.test(why))hint='Bazaga kirish ruxsati yo\'q (Firestore qoidalari yoki xodim tokenidagi «role» belgisi). Egasiga xabar bering. Texnik sabab: '+why;
      else if(/resource-exhausted|quota/i.test(why))hint='Firebase kunlik bepul limiti tugagan (ertaga tiklanadi yoki Blaze tarifi kerak). Texnik sabab: '+why;
      else if(/__TIMEOUT__/.test(why))hint='Bulut juda sekin javob berdi. Internetni tekshirib, qayta urinib ko\'ring.';
      else if(/unavailable|network|offline|fetch/i.test(why))hint='Internet yo\'q yoki Firebase javob bermayapti. Texnik sabab: '+why;
      else hint='Bazadan o\'qib bo\'lmadi. Texnik sabab: '+(why||'noma\'lum');
      throw new Error(hint+' — bu qurilmada saqlangan nusxa ham yo\'q.'); }
      var dd=new Map();loc.forEach(function(v,id){dd.set(id,v.d);});res={docs:dd,fetched:0,deleted:0,hasIds:true,offline:true};
    }
    var docs=res.docs;last=new Map(docs);lastT=res.times||new Map();
    if(docs.has('core/main')&&early&&!res.fetched&&!res.deleted){
      fromCloud=true;window.__pgdbRestoredFrom='bulut';if(earlyFix)dirty();
      say('☁️ Yuklandi: '+Object.keys(DB.journal||{}).length+' kun daftar, '+Object.keys(DB.gps||{}).length+' kun GPS');
    }else if(docs.has('core/main')){
      prog('⏳ Ma\'lumot tayyorlanmoqda…');await new Promise(function(r){setTimeout(r,0);});
      DB=normalizeDB(buildDB(docs));window.__pgdbRestoredFrom='bulut';fromCloud=true;try{if(window.__pgDataFix&&window.__pgDataFix())dirty();}catch(e){}try{window.__pgClear&&window.__pgClear();}catch(e){}renderAll();
      say('☁️ Yuklandi: '+Object.keys(DB.journal||{}).length+' kun daftar, '+Object.keys(DB.gps||{}).length+' kun GPS');
    }else{say('Baza bo\'sh. «Fayl ochish» orqali JSON faylni yuklang — u bazaga ko\'chadi.');}
    ready=!res.offline;
    try{ if(localStorage.getItem('pgBakNote')){ localStorage.removeItem('pgBakNote'); setTimeout(function(){say('ℹ️ Sahifa yangilanayotgan paytda kiritilgan o\'zgarish tiklash nuqtasida saqlandi: Sozlamalar → 🛟 Ma\'lumot xavfsizligi → Tiklash nuqtalari.',true);},2500); } }catch(e){}
    if(window.__pgIdbBlocked){setTimeout(function(){say('ℹ️ Boshqa oynada saytning eski nusxasi ochiq. Hamma sayt oynalarini yopib, qayta oching — shunda tezroq ochiladi.',true);},1500);}
    if(res.offline){
      say((window.__pgPermDenied&&uidMismatchMsg())?uidMismatchMsg()+' Hozir faqat shu qurilmadagi oxirgi nusxa ko\'rinadi, saqlash o\'chirilgan.':window.__pgPermDenied?'🔒 Bulut ma\'lumot bermadi: bu kirish Telegram kodi bilan tasdiqlanmagan (himoya qoidalari). «Chiqish» ni bosib, qaytadan kiring: pochta, parol, keyin Telegram\'ga kelgan kod. Hozir faqat shu qurilmadagi oxirgi nusxa ko\'rinadi, saqlash o\'chirilgan.':timedOut?'📴 Bulut 60 soniya javob bermadi (Internet sekin yoki Firebase kunlik kvotasi tugagan bo\'lishi mumkin). Hozir faqat ko\'rish rejimi (oxirgi nusxa), saqlash o\'chirilgan.':'📴 Internet yo\'q — faqat ko\'rish rejimi (oxirgi nusxa). Internet kelgach sahifani yangilang.',true);
      try{var fm=$('fbMsg');if(fm&&!$('fbRetry')){var rb=document.createElement('button');rb.id='fbRetry';rb.className='btn sm';rb.textContent=window.__pgPermDenied?'🔑 Qaytadan kirish':'🔄 Qayta urinish';rb.style.marginLeft='10px';rb.onclick=async function(){if(window.__pgPermDenied){try{await window.__pgAuthApi.signOut();}catch(e){}}location.reload();};fm.parentNode.insertBefore(rb,fm.nextSibling);}}catch(e){}
    }
    if(ready){$('fbNow').style.display='inline-block';$('fbOut').style.display='inline-block';}
    if(ready&&docs.has('core/main')&&!res.hasIds){fullNext=true;CUR.unsaved=true;setTimeout(sync,1500);}
    try{setTimeout(function(){window.__pgPollResults&&window.__pgPollResults();},2500);}catch(e){} try{setTimeout(function(){window.__pgLoadReestr&&window.__pgLoadReestr();},3500);}catch(e){} try{setTimeout(function(){window.__pgBdayBoot&&window.__pgBdayBoot();},6500);}catch(e){}
    prog('');try{document.body.classList.remove('pg-sync');}catch(e){}
    if(ready&&window.__pgRole==='staff'){setTimeout(function(){staffVisitsBg();},1200);}
  }catch(e){prog('');try{document.body.classList.remove('pg-sync');}catch(x){}say('❌ Yuklab bo\'lmadi: '+(e.message||e)+' (saqlash o\'chirilgan)',true);alert('Ma\'lumot yuklanmadi: '+(e.message||e));}
}
/* v8.15.1: xodim uchun tashriflarni orqada, bo'lakma-bo'lak yuklash (har bo'lak alohida, shu qurilmaga darhol yoziladi — uzilsa keyingi safar davom etadi) */
var __svBusy=false;
async function staffVisitsBg(){
  if(__svBusy||window.__pgRole!=='staff'||!F||!fs)return;__svBusy=true;
  try{
    var local=await idbAll(),core=local.get('core/main'),ids=null,miss=[],hadV=false;
    try{ids=core&&JSON.parse(core.d).__ids;}catch(e){}
    local.forEach(function(v,id){if(id.indexOf('visits/')===0)hadV=true;});
    if(Array.isArray(ids)){ids.forEach(function(id){if(id.indexOf('visits/')===0&&!local.has(id))miss.push(id.slice(7));});}
    else if(!hadV){miss=null;}
    if(miss&&!miss.length){__svBusy=false;return;}
    var total=miss?miss.length:1,got=0,fail=0,mx=0,TMO=window.__pgFsTimeoutDoc||120000;
    var show=function(){say('⏳ Tashriflar ma\'lumoti orqada yuklanmoqda: '+got+'/'+total+'. GPS bo\'limi tayyor, kutish shart emas.');};
    var race=function(p,ms){return Promise.race([p,new Promise(function(_,rej){setTimeout(function(){rej(new Error('__TIMEOUT__'));},ms);})]);};
    show();
    if(miss===null){
      var s0=await race(F.getDocs(F.collection(fs,'visits')),Math.max(TMO,(window.__pgFsTimeoutFull||600000)));
      var pp=new Map();s0.forEach(function(d){var x=d.data(),t=+x.t||0;pp.set('visits/'+d.id,{d:x.d,t:t});if(t>mx)mx=t;});
      await idbApply(pp,[]);got=1;
    }else{
      var q=miss.slice();
      var one=async function(n){
        for(var a=0;a<3;a++){
          try{var sn=await race(F.getDoc(F.doc(fs,'visits',n)),TMO);
            if(sn.exists()){var x=sn.data(),t=+x.t||0;await idbApply(new Map([['visits/'+n,{d:x.d,t:t}]]),[]);if(t>mx)mx=t;}
            got++;show();return;
          }catch(e){if(e&&e.code==='permission-denied')break;}
        }
        fail++;
      };
      var wk=async function(){while(q.length){await one(q.shift());}};
      await Promise.all([wk(),wk(),wk()]);
    }
    if(!hadV&&!fail&&mx>0){try{localStorage.setItem('pgWm_visits',String(mx));}catch(e){}}
    var all=await idbAll(),vd=new Map();all.forEach(function(v,id){if(id.indexOf('visits/')===0)vd.set(id,v.d);});
    var b=buildDB(vd);DB.visits=b.visits;
    try{__mergedGpsCache=null;}catch(e){}
    try{window.__pgWialon&&window.__pgWialon.bustMerged&&window.__pgWialon.bustMerged();}catch(e){}
    try{__mgcMap.clear();}catch(e){}
    try{renderAll();}catch(e){}
    say(fail?('⚠️ Tashriflar: '+fail+' bo\'lak yuklanmadi (internet sekin). Sahifani keyinroq yangilasangiz, qolgani davom etadi.'):('☁️ Tashriflar yuklandi ('+total+' bo\'lak).'),!!fail);
  }catch(e){try{say('⚠️ Tashriflar yuklanmadi: '+(e.message||e)+'. Sahifani keyinroq yangilang, GPS ishlayveradi.',true);}catch(x){}}
  __svBusy=false;
}
window.__pgStaffVisits=staffVisitsBg;
window.__pgStart=start;window.__pgSetF=function(x,y){F=x;fs=y;};window.__pgMake=makeChunks;window.__pgBuild=buildDB;

function __same(a,b){return JSON.stringify(a)===JSON.stringify(b);}
function __cnt(a){var o={};(a||[]).forEach(function(x){var k=JSON.stringify(x);o[k]=(o[k]||0)+1;});return o;}
function __merge(b,l,s,hasB){
  if(l===undefined&&s===undefined) return undefined;
  if(l===undefined) return hasB?(__same(s,b)?undefined:s):s;
  if(s===undefined) return hasB?(__same(l,b)?undefined:l):l;
  if(hasB&&__same(l,b)) return s;
  if(hasB&&__same(s,b)) return l;
  if(__same(l,s)) return l;
  if(Array.isArray(l)&&Array.isArray(s)){
    var cb=hasB&&Array.isArray(b)?__cnt(b):null,cl=__cnt(l),cs=__cnt(s),res={},keys={};
    Object.keys(cl).concat(Object.keys(cs)).forEach(function(k){keys[k]=1;});
    Object.keys(keys).forEach(function(k){var v=cb?(cs[k]||0)+(cl[k]||0)-(cb[k]||0):Math.max(cs[k]||0,cl[k]||0);res[k]=Math.max(0,v);});
    var out=[];s.concat(l).forEach(function(it){var k=JSON.stringify(it);if(res[k]>0){out.push(it);res[k]--;}});
    return out;
  }
  if(l&&s&&typeof l==='object'&&typeof s==='object'&&!Array.isArray(l)&&!Array.isArray(s)){
    var o={},ks={};Object.keys(s).concat(Object.keys(l)).forEach(function(k){ks[k]=1;});
    Object.keys(ks).forEach(function(k){
      var hb=hasB&&b&&typeof b==='object'&&!Array.isArray(b)&&(k in b),m=__merge(hb?b[k]:undefined,l[k],s[k],hb);
      if(m!==undefined)o[k]=m;});
    return o;
  }
  return l;
}
function mergeText(base,loc,srv){
  var b=null,hb=false;try{if(base!==undefined){b=JSON.parse(base);hb=true;}}catch(e){}
  return JSON.stringify(__merge(b,JSON.parse(loc),JSON.parse(srv),hb));
}
window.__pgMergeText=mergeText;
async function checkConflicts(ops){
  var n=0,keep=[],i; window.__pgConfIds=[];
  for(i=0;i<ops.length;i+=8){
    await Promise.all(ops.slice(i,i+8).map(async function(o){
      var snap=await F.getDoc(F.doc(fs,o[1]));
      if(!snap.exists()) return;
      var sd=snap.data(),st=+sd.t||0,kt=lastT.get(o[1]);
      if(kt!==undefined&&st===kt) return;
      if(o[0]==='s'){var mine=o[2],mg=mergeText(last.get(o[1]),o[2],sd.d),same=false;try{same=(mg===JSON.stringify(JSON.parse(mine)));}catch(e){} o[2]=mg; if(!same){n++;window.__pgConfIds.push(o[1]);}}   /* bulutdagi o'zgarish bizda allaqachon bo'lsa (masalan ikki oyna bir xil server ma'lumotini qo'shgan) — ziddiyat emas, sahifa yangilanmaydi */
      else{o[0]='x';n++;keep.push(o[1]);window.__pgConfIds.push(o[1]+' (o\'chirish)');}
    }));
  }
  if(keep.length){ ops.forEach(function(o){ if(o[0]==='s'&&o[1]==='core/main'){try{var c=JSON.parse(o[2]);c.__ids=(c.__ids||[]).concat(keep.filter(function(k){return (c.__ids||[]).indexOf(k)<0;}));o[2]=JSON.stringify(c);}catch(e){}} }); }
  return {n:n,keep:keep};
}
window.__pgIsReady=function(){return !!(ready&&fromCloud);};
window.__pgCloudGet=async function(path){var s=await F.getDoc(F.doc(fs,path));return s.exists()?s.data():null;}; window.__pgFS=function(){return {F:F,fs:fs};};
window.__pgForcePush=function(id){last.delete(id);lastT.delete(id);CUR.unsaved=true;fullNext=true;sync();};
window.__pgBakPut=bakPut;
async function sync(){
  if(window.__pgRole==='staff')return;
  if(!ready||(!fromCloud&&!CUR.unsaved))return;
  if(saving){again=true;return;}
  saving=true;say('⏳ Saqlanmoqda…');
  try{
    /*__SHRINK_GUARD__*/
    try{
      var jn=Object.keys(DB.journal||{}).length,gn=Object.keys(DB.gps||{}).length,kn=JSON.parse(localStorage.getItem('pgKnown')||'{}');
      if(!window.__pgForceSave&&((kn.j>=20&&jn<kn.j*0.5)||(kn.g>=20&&gn<kn.g*0.5))){
        say('⚠️ Saqlash TO\'XTATILDI: dasturda ma\'lumot keskin kamaygan (daftar '+jn+' kun ← oldin '+(kn.j||0)+', GPS '+gn+' kun ← oldin '+(kn.g||0)+'). Bulutdagi to\'liq ma\'lumot himoyalandi. «🛟 Ma\'lumotni tiklash» ni bosing.',true);
        try{window.pmRecoverOpen&&window.pmRecoverOpen();}catch(e){}
        return;
      }
    }catch(e){}
    DB.meta=DB.meta||{};DB.meta.savedAt=new Date().toISOString();
    var full=fullNext||(Date.now()-lastFull>600000);var cur=makeChunks(DB,full?null:last),ops=[];if(full){fullNext=false;lastFull=Date.now();}
    cur.forEach(function(v,k){if(last.get(k)!==v)ops.push(['s',k,v]);});
    last.forEach(function(v,k){if(!cur.has(k)&&window.__pgRole!=='staff')ops.push(['d',k]);});
    say('⏳ Tekshirilmoqda…'); var cf=await checkConflicts(ops); ops=ops.filter(function(o){return o[0]!=='x';});
    var batch=F.writeBatch(fs),n=0,bytes=0,done=[],lp=new Map(),ld=[];
    var fin=0,commit=async function(){if(!n)return;var c=n;await batch.commit();done.forEach(function(f){f()});done=[];fin+=c;say('⏳ Saqlanmoqda… '+fin+'/'+ops.length+' — sahifani yopmang');batch=F.writeBatch(fs);n=0;bytes=0;};
    for(var i=0;i<ops.length;i++){var o=ops[i],ref=F.doc(fs,o[1]);
      if(o[0]==='s'){var tt=Date.now();batch.set(ref,{d:o[2],t:tt});lp.set(o[1],{d:o[2],t:tt});bytes+=o[2].length*2;(function(k,v,tv){done.push(function(){last.set(k,v);lastT.set(k,tv)})})(o[1],o[2],tt);}
      else{batch.delete(ref);ld.push(o[1]);(function(k){done.push(function(){last.delete(k);lastT.delete(k)})})(o[1]);}
      n++;if(n>=40||bytes>1.5e6)await commit();}
    await commit();await idbApply(lp,ld);CUR.unsaved=false;fromCloud=true;try{localStorage.setItem('pgKnown',JSON.stringify({j:Object.keys(DB.journal||{}).length,g:Object.keys(DB.gps||{}).length}));}catch(e){}try{AUTOSAVE_OK=true;updSaveHint();}catch(e){}
    say('☁️ Saqlandi '+hhmm()+' ('+ops.length+' yozuv)'); if(cf&&cf.n){ ready=false; again=false; CUR.unsaved=false; say('⚠️ Boshqa qurilmada ham o\'zgarish bor edi — hammasi BIRLASHTIRILDI, hech narsa yo\'qolmadi. Sahifa yangilanmoqda…',true); setTimeout(function(){ try{ var c2=makeChunks(DB,last),lst=[],nw=Date.now(); c2.forEach(function(v,k){ if(k.indexOf('journal/')===0&&cur.get(k)!==v) lst.push([k,v,nw,nw]); }); if(lst.length){ bakPut(lst); try{localStorage.setItem('pgBakNote',String(lst.length));}catch(e){} } }catch(e){} try{ (window.__pgReload||function(){location.reload();})(); }catch(e){} },(window.__pgReloadDelay||1500)); }
  }catch(e){say('❌ Saqlanmadi: '+(e.message||e),true);}
  finally{saving=false;if(again){again=false;sync();}}
}
window.__autosaveNow=function(){sync();};
/*__GMCLOUD__*/
window.__pgGm={
  get:async function(id){var s=await F.getDoc(F.doc(fs,'gpsmon',id));return s.exists()?s.data():null;},
  set:async function(id,data){var b=F.writeBatch(fs);b.set(F.doc(fs,'gpsmon',id),data,{merge:true});await b.commit();},
  range:async function(from,to){var q=F.query(F.collection(fs,'gpsmon'),F.where(F.documentId(),'>=',from),F.where(F.documentId(),'<=',to));var s=await F.getDocs(q),o={};s.forEach(function(d){o[d.id]=d.data();});return o;}
};
window.__pgFullNext=function(){fullNext=true;};
window.__pgStaffLoad=async function(from,to){
  try{var cs0=await F.getDocs(F.collection(fs,'core'));cs0.forEach(function(d0){try{var x0=d0.data(),v0=JSON.parse(x0.d);if(v0&&v0.meta){DB.meta=DB.meta||{};DB.meta.staffGpsOff=v0.meta.staffGpsOff;DB.meta.staffGpsMsg=v0.meta.staffGpsMsg;}}catch(e){}});}catch(e){}   /* v106: egasining «xodimga yopish» sozlamasi */
  try{if(window.__pgStaffGate)window.__pgStaffGate();}catch(e){}
  if(DB.meta&&DB.meta.staffGpsOff===true)return 0;
  var q=F.query(F.collection(fs,'gps'),F.where(F.documentId(),'>=',from),F.where(F.documentId(),'<=',to));
  var s=await F.getDocs(q),puts=new Map(),n=0;
  s.forEach(function(d){var x=d.data();puts.set('gps/'+d.id,{d:x.d,t:+x.t||0});try{DB.gps[d.id]=JSON.parse(x.d);n++;}catch(e){}});
  try{await idbApply(puts,[]);}catch(e){}
  try{__mergedGpsCache=null;}catch(e){}
  try{window.__pgWialon&&window.__pgWialon.bustMerged&&window.__pgWialon.bustMerged();}catch(e){}
  try{renderAll();}catch(e){}
  return n;
};
/*__RECOVER__*/
window.__pgRecoverScan=async function(){
  var cols=['journal','gps','visits','photos'],docs=new Map();
  for(var i=0;i<cols.length;i++){var s=await F.getDocs(F.collection(fs,cols[i]));(function(c){s.forEach(function(d){var x=d.data();docs.set(c+'/'+d.id,{d:x.d,t:+x.t||0});});})(cols[i]);}
  return docs;
};
window.__pgCloudCounts=async function(){
  if(!F||!F.getCountFromServer)return null;
  var o={};var cs=['journal','gps'];
  for(var i=0;i<cs.length;i++){var r=await F.getCountFromServer(F.collection(fs,cs[i]));o[cs[i]]=r.data().count;}
  return o;
};
window.__pgRecoverApply=async function(src){
  var cdb;
  if(src instanceof Map){var texts=new Map();src.forEach(function(v,id){texts.set(id,v.d);});cdb=buildDB(texts);}else cdb=src;
  try{var c0=makeChunks(DB,null),lst=[],nw=Date.now();c0.forEach(function(v,k){if(k.indexOf('journal/')===0)lst.push([k,v,nw,nw]);});if(lst.length)await bakPut(lst);}catch(e){}
  var st=window.pmMergeDB(DB,cdb);
  try{window.__pgDataFix&&window.__pgDataFix();}catch(e){}
  if(!ready){try{var ch=makeChunks(DB,null),puts=new Map(),tn=Date.now();ch.forEach(function(v,k){puts.set(k,{d:v,t:tn});});await idbApply(puts,[]);}catch(e){}}
  CUR.unsaved=true;fullNext=true;
  try{dirty();}catch(e){}
  try{renderAll();}catch(e){}
  if(ready){try{sync();}catch(e){}}
  return st;
};

var __snap=window.snap;if(typeof __snap==='function')window.snap=function(d,s){if(s!=='day')fullNext=true;return __snap.apply(this,arguments);};
window.updSaveHint=function(){var el=document.getElementById('autoHint');if(el)el.innerHTML='';};try{window.updSaveHint();}catch(e){}
window.addEventListener('beforeunload',function(e){if(saving||again||(ready&&CUR.unsaved)){e.preventDefault();e.returnValue='';}});
var cur=null,started=false;
function errText(ex){var c=(ex&&ex.code)||'';return c==='auth/network-request-failed'?"Internet yo'q yoki sekin":c==='auth/too-many-requests'?"Juda ko'p urinish. Biroz kutib qayta urinib ko'ring":"Pochta yoki parol noto'g'ri";}

/* v8.15: KIRISHDA IKKINCHI QADAM — pochta+paroldan keyin egasining Telegram'iga 6 xonali kod keladi.
   Kod to'g'ri bo'lsa bot «mfa» belgili kirish beradi; Firebase himoya qoidalari faqat shunday kirishga ma'lumot ochadi.
   Xodimlar (telefon + Telegram kodi bilan kirganlar) bu qadamdan o'tmaydi — ular allaqachon kod bilan kirgan. */
function mfaWk(){try{return String(localStorage.getItem('pgWorker')||localStorage.getItem('pgWorkerU')||'https://direksiyapoligonbot.rumaysoyim.workers.dev').trim().replace(/\/$/,'');}catch(e){return 'https://direksiyapoligonbot.rumaysoyim.workers.dev';}}
async function mfaGate(u){
  var c={};try{var tr=await u.getIdTokenResult();c=tr.claims||{};}catch(e){return true;}   /* internet yo'q: faqat shu qurilmadagi nusxani ko'rish rejimi */
  if(c.role==='staff'||c.mfa===true)return true;
  return await new Promise(function(done){mfaShow(u,done);});
}
function mfaShow(u,done){
  var old=$('pgMfa');if(old)old.remove();
  var w=document.createElement('div');w.id='pgMfa';
  w.style.cssText='position:fixed;inset:0;z-index:100006;background:rgba(3,12,8,.86);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:16px;font:15px system-ui,-apple-system,"Segoe UI",sans-serif';
  w.innerHTML='<div style="width:100%;max-width:380px;background:linear-gradient(180deg,#10261d,#0a1812);border:1px solid rgba(92,184,46,.5);border-radius:18px;padding:22px 20px;color:#e8f3ed;box-shadow:0 20px 60px rgba(0,0,0,.5)">'
   +'<div style="font-size:19px;font-weight:700;margin-bottom:6px">🔐 Ikkinchi qadam</div>'
   +'<div id="pgMfaTx" style="color:#b9d3c6;line-height:1.45;margin-bottom:14px">Telegram\'dagi botga 6 xonali kod yuborilmoqda…</div>'
   +'<input id="pgMfaIn" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="••••••" style="width:100%;box-sizing:border-box;font:600 26px/1 ui-monospace,monospace;letter-spacing:10px;text-align:center;padding:12px;border-radius:12px;border:1px solid rgba(92,184,46,.55);background:#06110c!important;color:#fff!important;-webkit-text-fill-color:#fff">'
   +'<div id="pgMfaErr" style="min-height:20px;color:#ff9b8a;margin:8px 0 4px;font-size:14px"></div>'
   +'<button id="pgMfaGo" type="button" style="width:100%;padding:12px;border:0;border-radius:12px;background:#5cb82e;color:#06110c;font-weight:700;font-size:16px;cursor:pointer">Kirish</button>'
   +'<div style="display:flex;justify-content:space-between;margin-top:12px;font-size:14px"><a href="#" id="pgMfaRe" style="color:#9fd98a">Kodni qayta yuborish</a><a href="#" id="pgMfaOut" style="color:#b9d3c6">Chiqish</a></div></div>';
  document.body.appendChild(w);
  var inp=$('pgMfaIn'),err=$('pgMfaErr'),tx=$('pgMfaTx'),go=$('pgMfaGo'),sid='',busy=false;
  inp.addEventListener('keydown',function(e){e.stopPropagation();if(e.key==='Enter')verify();});
  async function api(path,body){var tk=await u.getIdToken();var r=await fetch(mfaWk()+path,{method:'POST',headers:{Authorization:'Bearer '+tk,'Content-Type':'application/json'},body:JSON.stringify(body||{})});var j={};try{j=await r.json();}catch(e){}j.__st=r.status;return j;}
  async function ask(){
    err.textContent='';tx.textContent='Telegram\'dagi botga 6 xonali kod yuborilmoqda…';
    try{var j=await api('/auth/2fa/request');
      if(j.__st===404){w.remove();try{say('⚠️ Ikkinchi qadam hali ishlamayapti: Telegram bot yangilanmagan (v10.52). Yo\'riqnomadagi 1-qadamni bajaring.',true);}catch(e){}done(true);return;}   /* eski bot: dastur avvalgidek ochiladi */
      if(!j.ok){err.textContent=j.error||('Xato: '+j.__st);tx.textContent='Kod yuborilmadi.';if(j.__st>=500)skipLink();return;}
      sid=j.sid;tx.innerHTML='Telegram\'dagi botingizga <span style="color:#fff;font-weight:700">6 xonali kod</span> yuborildi. Kodni shu yerga yozing (5 daqiqa amal qiladi).';inp.focus();
    }catch(e){err.textContent='Bot bilan aloqa yo\'q: '+(e.message||e)+'. Internetni tekshirib, «Kodni qayta yuborish» ni bosing.';skipLink();}
  }
  /* bot ishlamay qolsa: kodsiz ochish. Bu xavfsiz — ma'lumotni Firebase himoya qoidalari beradi yoki bermaydi; qoidalar qo'yilgan bo'lsa kodsiz kirishga ma'lumot ko'rinmaydi. */
  function skipLink(){if($('pgMfaSkip'))return;var a=document.createElement('a');a.href='#';a.id='pgMfaSkip';a.textContent='Bot javob bermayapti — kodsiz ochish';a.style.cssText='display:block;margin-top:10px;font-size:13px;color:#f0b45a;text-align:center';a.onclick=function(e){e.preventDefault();w.remove();done(true);};w.firstChild.appendChild(a);}
  async function verify(){
    if(busy)return;var code=String(inp.value||'').replace(/\D/g,'');if(code.length!==6){err.textContent='Kod 6 ta raqamdan iborat.';return;}
    if(!sid){err.textContent='Avval kod oling.';return;}
    busy=true;go.disabled=true;err.textContent='';
    try{var j=await api('/auth/2fa/verify',{sid:sid,code:code});
      if(!j.ok){err.textContent=j.error||('Xato: '+j.__st);if(j.code==='expired'||j.code==='locked'){sid='';}inp.value='';inp.focus();return;}
      tx.textContent='✅ Kod to\'g\'ri. Dastur ochilmoqda…';
      await window.__pgAuthApi.signInCustom(j.token,localStorage.getItem('pgKeep')==='1');
      w.remove();done(true);   /* v8.15.1: UID o'zgarmagani uchun Firebase onAuthStateChanged ni qayta chaqirmaydi — dastur shu yerdan, yangi «mfa» kirish bilan ochiladi */
    }catch(e){err.textContent='Xato: '+(e.message||e);}
    finally{busy=false;go.disabled=false;}
  }
  go.onclick=verify;
  $('pgMfaRe').onclick=function(e){e.preventDefault();ask();};
  $('pgMfaOut').onclick=async function(e){e.preventDefault();try{await window.__pgAuthApi.signOut();}catch(x){}location.reload();};
  ask();
}
async function init(){
  var perr=$('lpPinErr');
  try{
    var imps=await Promise.all([import(B+'firebase-app.js'),import(B+'firebase-auth.js'),import(B+'firebase-firestore.js')]);var ap=imps[0],au=imps[1];F=imps[2];
    A=ap.initializeApp(CFG);auth=au.getAuth(A);window.__fbToken=function(){return auth.currentUser?auth.currentUser.getIdToken():Promise.reject(new Error('Kirilmagan'));};
    fs=F.getFirestore(A);
    if(localStorage.getItem('fbAuthV')!=='2'){try{await au.signOut(auth);}catch(e){}localStorage.setItem('fbAuthV','2');}
    $('fbEmail').value=localStorage.getItem('fbEmail')||'';
    ['fbEmail','fbPass'].forEach(function(id){$(id).addEventListener('keydown',function(e){e.stopPropagation();});});
    var enterBtn=$('lpEnter');
    if(enterBtn)enterBtn.addEventListener('click',function(){setTimeout(function(){var el=$('fbEmail').value?$('fbPass'):$('fbEmail');el&&el.focus();},60);});
    $('fbForm').addEventListener('submit',async function(e){
      e.preventDefault();perr.textContent='';$('fbGo').disabled=true;
      try{
        var em=$('fbEmail').value.trim();
        await au.setPersistence(auth,$('fbRem').checked?au.browserLocalPersistence:au.browserSessionPersistence);
        localStorage.setItem('fbEmail',em);localStorage.setItem('pgKeep',$('fbRem').checked?'1':'0');
        localStorage.setItem('pgAuthV','3'); await au.signInWithEmailAndPassword(auth,em,$('fbPass').value);
        $('fbPass').value='';$('lpPin').classList.remove('show');if(window.__lpEnter)window.__lpEnter();
      }catch(ex){perr.textContent=errText(ex);var card=$('lpPinCard');card.classList.remove('shake');void card.offsetWidth;card.classList.add('shake');}
      finally{$('fbGo').disabled=false;}
    });
    document.addEventListener('click',function(e){if(cur&&e.target&&e.target.closest&&e.target.closest('#lpEnter')){e.stopPropagation();e.preventDefault();if(window.__lpEnter)window.__lpEnter();}},true);
    $('fbNow').onclick=function(){CUR.unsaved=true;fullNext=true;sync();};
    $('fbOut').onclick=async function(){if(saving&&!confirm("Saqlash tugamagan. Baribir chiqasizmi?"))return;try{await (window.__pgBye?window.__pgBye():0);}catch(e){}try{await au.signOut(auth);}catch(e){}if(localStorage.getItem('pgKeep')!=='1')await idbClear();location.reload();};
    au.onAuthStateChanged(auth,function(u){ if(u&&localStorage.getItem('pgAuthV')!=='3'){ localStorage.setItem('pgAuthV','3'); try{au.signOut(auth);}catch(e){} return; } cur=u;try{window.__pgOnUser&&window.__pgOnUser(u);}catch(e){} if(u&&!started){mfaGate(u).then(function(ok){if(ok&&!started&&auth.currentUser){cur=auth.currentUser;started=true;start();}});}});
    window.__pgAuthApi={signInCustom:async function(tk,keep){await au.setPersistence(auth,keep?au.browserLocalPersistence:au.browserSessionPersistence);localStorage.setItem('pgAuthV','3');localStorage.setItem('pgKeep',keep?'1':'0');return au.signInWithCustomToken(auth,tk);},idToken:async function(){return auth.currentUser?auth.currentUser.getIdToken():null;},signOut:async function(){return au.signOut(auth);}};
  }catch(e){if(perr)perr.textContent="Internetga ulanib bo'lmadi: "+(e.message||e);}
}
init();
})();
