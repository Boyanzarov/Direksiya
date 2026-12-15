
(function(){
  /* ===== Direksiya texnikasi — GPS (gpsmonitor.uz, Wialon). Texnikalar bo'limida kunlik: ishladi/ishlamadi, motosoat (daqiqa), km, safarlar, joy ===== */
  var KEY='pgGm1',DEFW='https://direksiyapoligonbot.rumaysoyim.workers.dev';
  function isStaff(){return window.__pgRole==='staff';}
  function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function WK(){try{return (((typeof DB!=='undefined'&&DB.meta&&DB.meta.tgUrl)||localStorage.getItem('pgWorker')||DEFW)+'').trim().replace(/\/$/,'');}catch(e){return DEFW;}}
  function load(){try{var j=JSON.parse(localStorage.getItem(KEY)||'null');if(j&&j.d&&j.u)return j;}catch(e){}return {u:{},d:{}};}
  var GM=load(),UI={date:null,open:{},busy:false,msg:'',diag:'',cancel:false,week:false};
  function save(){try{var ks=Object.keys(GM.d).sort();while(ks.length>70){delete GM.d[ks.shift()];}localStorage.setItem(KEY,JSON.stringify(GM));}catch(e){}}
  function today(){try{return (typeof isoLocal==='function')?isoLocal(new Date()):new Date().toISOString().slice(0,10);}catch(e){return new Date().toISOString().slice(0,10);}}
  function curDate(){return UI.date||(typeof CUR!=='undefined'&&CUR.date)||today();}
  function ddmm(d){return String(d||'').split('-').reverse().join('.');}
  function addDays(d,n){var x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return x.toISOString().slice(0,10);}
  function thr(){var v=Number(DB&&DB.meta&&DB.meta.gmMinWork);return (isFinite(v)&&v>=1)?v:10;}
  function fmtMin(sec){sec=Math.round(sec||0);var m=Math.floor(sec/60),s=sec%60;return m+' daq'+(s?' '+s+' s':'');}
  function hms(sec){sec=Math.round(sec||0);var h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s=sec%60;return h+':'+('0'+m).slice(-2)+':'+('0'+s).slice(-2);}
  function soat(sec){return hms(sec)+' soat';}
  function moving(r){return !!(r&&((r.km||0)>=1||(r.trips||0)>0||((r.tripsList||[]).length>0)));}
  function km(v){return (Math.round((v||0)*100)/100).toString();}
  function hm(t){return String(t||'').slice(0,5);}
  /* "Ishladi" qoidasi: motosoat >= chegara (daqiqa) YOKI 1 km dan ko'p yurgan (motosoat datchigi yo'q texnika uchun) */
  function verdict(r){if(!r||!r.ok)return {k:'na'};var mm=(r.motoSec||0)/60;if(mm>=thr())return {k:'w',why:'motosoat'};if((r.km||0)>=1)return {k:'w',why:'yurgan'};return {k:'n'};}
  var TYPE_UZ={'Стоянка':'To\'xtab turish','Поездка':'Safar','Остановка':'Qisqa to\'xtash'};
  function typeUz(x){return TYPE_UZ[x]||x||'';}
  function descUz(x){return String(x||'').replace(/Пробег:?\s*/i,'Yurgan: ').replace(/\s*км/i,' km');}
  async function api(path,ms,opt){
    if(typeof window.__fbToken!=='function')throw new Error('Kirish tekshirilmayapti — sahifani yangilang');
    var tok=await window.__fbToken(),ac=(typeof AbortController!=='undefined')?new AbortController():null,tm=ac?setTimeout(function(){try{ac.abort();}catch(e){}},ms||90000):null;
    try{
      var hd={Authorization:'Bearer '+tok};if(opt&&opt.body)hd['Content-Type']='application/json';var r=await fetch(WK()+path,{method:(opt&&opt.method)||'GET',headers:hd,body:opt&&opt.body,signal:ac?ac.signal:undefined}),j={};try{j=await r.json();}catch(e){}
      if(r.status===401)throw new Error('Ruxsat yo\'q — qayta kiring');
      if(r.status===404){var e0=new Error('Cloudflare\'dagi Worker hali ESKI versiya (yangi GPS manzillari yo\'q)');e0.hint='worker404';throw e0;}
      if(!r.ok||j.ok===false){var e=new Error(j.error||('Server javobi: '+r.status));e.hint=j.hint||'';e.have=j.have||null;throw e;}
      return j;
    }catch(e){if(e&&e.name==='AbortError')throw new Error('Vaqt tugadi — Wialon javob bermadi');throw e;}
    finally{if(tm)clearTimeout(tm);}
  }
  function setMsg(x,bad){UI.msg=x||'';UI.bad=!!bad;var e=document.getElementById('gmMsg');if(e){e.textContent=UI.msg;e.style.color=bad?'#ff6b7a':'';}}
  function knownIds(){var s={};Object.keys(GM.u).forEach(function(k){s[k]=1;});var dd=GM.d[curDate()]||{};Object.keys(dd).forEach(function(k){s[k]=1;});return Object.keys(s);}
  /* ---- Wialon dan yangilash ---- */
  async function pullDay(date,quiet){
    var u=await api('/gpsmon/units',60000);
    GM.u={};(u.units||[]).forEach(function(x){GM.u[String(x.id)]=x.name;});   /* nomlar har safar Wialon dagidek yangilanadi */
    var ids=(u.units||[]).map(function(x){return x.id;}),res=GM.d[date]=GM.d[date]||{},done=0,bad=0;
    for(var i=0;i<ids.length;i+=4){
      if(UI.cancel)throw new Error('To\'xtatildi');
      var part=ids.slice(i,i+4);if(!quiet)setMsg('⏳ '+ddmm(date)+': '+Math.min(i+4,ids.length)+' / '+ids.length+' texnika…');
      var j=await api('/gpsmon/day?date='+encodeURIComponent(date)+'&units='+part.join(','),150000);
      (j.items||[]).forEach(function(it){var id=String(it.id);if(it.ok){if(it.name)GM.u[id]=it.name;it.name=GM.u[id]||it.name;it.at=Date.now();res[id]=it;done++;}else{bad++;res[id]={id:it.id,ok:false,error:it.error||'xato',name:GM.u[id],at:Date.now()};}});
      save();paint();
    }
    return {n:ids.length,done:done,bad:bad};
  }
  async function refresh(days){
    if(UI.busy)return;UI.busy=true;UI.cancel=false;paint();
    try{
      var d0=curDate(),list=[];for(var k=0;k<days;k++)list.push(addDays(d0,-k));
      var tot={done:0,bad:0,n:0};
      for(var q=0;q<list.length;q++){var r=await pullDay(list[q],days>1);tot.done+=r.done;tot.bad+=r.bad;tot.n=r.n;await cloudSave(list[q]);}
      if(/^❌/.test(UI.diag||'')){UI.diag='';}UI.guide=false;
      setMsg('✅ Yangilandi: '+(days>1?days+' kun · ':'')+tot.n+' texnika'+(tot.bad?' · ⚠️ '+tot.bad+' tasida xato':'')+' · '+new Date().toTimeString().slice(0,5));
    }catch(e){if(/HTTP 5\d\d/.test(e.message||'')){UI.diag='❌ '+(e.message||e)+OUT_TXT;}else if(tokenHelp(e.message)){UI.guide=true;UI.diag='❌ '+(e.message||e)+TOKEN_TXT;}setMsg('❌ '+(e.message||e)+((e.hint&&e.hint!=='worker404')?' — '+e.hint:'')+(e.hint==='worker404'?' → «🔌 Ulanishni tekshirish» ni bosing: qadamlar chiqadi.':'')+(tokenHelp(e.message)?' → TOKEN ESKIRGAN: pastdagi yo\'riqnomaga qarang.':''),true);}
    UI.busy=false;paint();
  }
  async function saveToken(){
    var el=document.getElementById('gmTok'),tk=el?String(el.value||'').trim():'';
    if(!tk){setMsg('Avval tokenni (72 belgi) yoki havola manzilini maydonga yopishtiring.',true);return;}
    setMsg('⏳ Token tekshirilmoqda…');
    try{
      var j=await api('/gpsmon/token',60000,{method:'POST',body:JSON.stringify({token:tk})});
      if(el)el.value='';UI.diag='';setMsg('✅ Token saqlandi ('+(j.user||'Wialon')+'). Endi «🔄 Yangilash» ni bosing.');
      await diag();
    }catch(e){if(e.hint==='worker404'){setMsg('❌ Bu usul uchun worker.js v4.12 kerak (hali eski). Pastdagi 3-qadamdan foydalaning yoki worker.js ni yangilang.',true);}else setMsg('❌ '+(e.message||e),true);}
  }
  async function diag(){
    UI.diag='⏳ gpsmonitor.uz ga ulanilmoqda…';paint();
    try{
      var j=await api('/gpsmon/test',60000);
      UI.diag='✅ Ulandi: '+j.host+' · foydalanuvchi: '+j.user+' · token: '+j.tokenRights+'\n📋 Texnikalar: '+(j.units||[]).length+' ta\n'+(j.units||[]).map(function(x){return '  • '+x.name;}).join('\n')+'\n📑 Shablon: '+(j.template?(j.template.name+' ('+j.template.resource+')'):'❌ topilmadi — '+(j.hint||'')+'\n   Mavjud shablonlar: '+(j.templateNames||[]).join(', '));
      GM.u={};(j.units||[]).forEach(function(x){GM.u[String(x.id)]=x.name;});save();
    }catch(e){if(e.hint==='worker404'){UI.diag='❌ '+e.message+'\n\nSabab: Cloudflare\'ga yangi worker.js (v4.10) hali joylanmagan.\nQiling:\n  1) dash.cloudflare.com → Workers & Pages → direksiyapoligonbot → Edit code\n  2) worker.js ni Bloknotda oching: Ctrl+A, Ctrl+C. Cloudflare oynasida eski kodni o\'chirib (Ctrl+A, Delete), Ctrl+V qiling\n  3) Deploy bosing (BOT_TOKEN, WIALON_TOKEN kabi eski o\'zgaruvchilar o\'zgarmaydi)\n  4) Keyin GPSMON_TOKEN (Secret) qo\'shing — pastdagi «📘 Birinchi marta ulash» bo\'limi\n  5) Sahifada Ctrl+F5 va yana «🔌 Ulanishni tekshirish»';paint();return;}UI.diag='❌ '+(e.message||e)+(e.hint?'\n💡 '+e.hint:'')+(tokenHelp(e.message)?(UI.guide=true,TOKEN_TXT):'')+((/GPSMON_TOKEN \(Secret\)|GPSMON_TOKEN \(Secret\)/.test(e.message||''))?'\n\nWorker YANGI (yaxshi), lekin GPSMON_TOKEN nomli o\'zgaruvchini ko\'rmayapti.'+(e.have&&e.have.length?'\nWorker\'da shu nomga o\'xshash o\'zgaruvchilar bor: '+e.have.join(', ')+'\n→ Nomi aynan GPSMON_TOKEN bo\'lishi kerak (katta harflar, bo\'sh joysiz).':'\nWorker\'da bunga o\'xshash o\'zgaruvchi umuman yo\'q.')+'\nTokenni FAQAT Cloudflare → Workers & Pages → direksiyapoligonbot → Settings → Variables and Secrets ga qo\'ying (Netlify/Firebase ga emas). Saqlagach Deploy bosilganini tekshiring.\nPastdagi «📘 Birinchi marta ulash» bo\'limiga qarang.':((/qisqa|GPSMON_TOKEN/.test(e.message||''))?'\n\nToken to\'liq nusxalanmagan. Pastdagi «📘 Birinchi marta ulash» bo\'limidagi 2-qadamga qarang.':''));}
    paint();
  }
  /* ---- Excel (Wialon «Отчёт по поездкам») dan o'qish: sinov va zaxira usul ---- */
  function parseXlsx(buf){
    if(typeof __libXlsx==='function'&&!__libXlsx())throw new Error('Excel kutubxonasi yuklanmadi (internet kerak)');
    var wb=XLSX.read(buf,{type:'array',cellDates:true,nodim:true});
    function fix(ws){var r0=1e9,c0=1e9,r1=-1,c1=-1,k;for(k in ws){if(k.charAt(0)==='!')continue;var a=XLSX.utils.decode_cell(k);if(!isFinite(a.r)||!isFinite(a.c))continue;if(a.r<r0)r0=a.r;if(a.r>r1)r1=a.r;if(a.c<c0)c0=a.c;if(a.c>c1)c1=a.c;}if(r1>=0)ws['!ref']=XLSX.utils.encode_range({s:{r:r0,c:c0},e:{r:r1,c:c1}});}
    function rows(re){var sn=wb.SheetNames.find(function(n){return re.test(n);});if(!sn)return [];var ws=wb.Sheets[sn];fix(ws);return XLSX.utils.sheet_to_json(ws,{header:1,raw:true,defval:''});}
    function txt(v){if(v instanceof Date){return ('0'+v.getHours()).slice(-2)+':'+('0'+v.getMinutes()).slice(-2)+':'+('0'+v.getSeconds()).slice(-2);}return v==null?'':String(v);}
    function sec(v,isTime){if(typeof v==='number'&&isTime&&v<1.5)return Math.round(v*86400);var s=txt(v).trim();if(!s||s==='-----')return 0;var d=0,m0=s.match(/(\d+)\s*(?:день|дн|дня|дней|kun)/i);if(m0)d=+m0[1];var m=s.match(/(\d+):(\d{1,2})(?::(\d{1,2}))?/);return m?d*86400+(+m[1])*3600+(+m[2])*60+(+(m[3]||0)):d*86400;}
    function num(v){var m=txt(v).replace(',','.').match(/-?\d+(?:\.\d+)?/);return m?+m[0]:0;}
    function tm(v){var m=txt(v).match(/(\d{1,2}):(\d{2})(?::(\d{2}))?/);return m?('0'+m[1]).slice(-2)+':'+m[2]+':'+(m[3]||'00'):'';}
    var st={};rows(/статистик|statistic/i).forEach(function(r){if(r[0]!=='')st[String(r[0]).toLowerCase()]=r[1];});
    function pick(re){var k=Object.keys(st).find(function(x){return re.test(x);});return k===undefined?undefined:st[k];}
    var nm=txt(pick(/^объект|^object|^unit/)).trim();if(!nm)throw new Error('Bu «Отчёт по поездкам» Excel faylga o\'xshamaydi (Статистика varag\'i yo\'q)');
    var ds=txt(pick(/начало интервала|interval start/)),dm=ds.match(/(\d{2})\.(\d{2})\.(\d{4})/)||null,iso=ds.match(/(\d{4})-(\d{2})-(\d{2})/);
    var date=dm?(dm[3]+'-'+dm[2]+'-'+dm[1]):(iso?(iso[1]+'-'+iso[2]+'-'+iso[3]):null);if(!date)throw new Error('Fayldan sana aniqlanmadi');
    var rec={ok:true,name:nm,motoSec:sec(pick(/моточас|engine hours/),true),km:num(pick(/^пробег|mileage/)),trips:Math.round(num(pick(/количество поездок|number of trips/))),maxSpeed:num(pick(/макс.*скорост|max.*speed/)),parkSec:sec(pick(/продолжительность стоянок/),true),parkCount:Math.round(num(pick(/количество стоянок/))),viol:Math.round(num(pick(/нарушен/))),tripsList:[],timeline:[],src:'excel',at:Date.now()};
    var tr=rows(/поездк|trips/i),th=tr[0]||[],ix=function(re){return th.findIndex(function(x){return re.test(String(x).toLowerCase());});},iS=ix(/начало/),iE=ix(/конец/),iK=ix(/пробег/),iD=ix(/длительн/),iA=ix(/ср.*скорост/),iM=ix(/макс.*скорост/);
    tr.slice(1).forEach(function(r){var g=txt(r[1]);if(!g||/итого|total/i.test(g)||/^\d{2}\.\d{2}\.\d{4}$/.test(g.trim())||/^\d{4}-\d{2}-\d{2}$/.test(g.trim()))return;var s=tm(r[iS]);if(!s)return;rec.tripsList.push({start:s,end:tm(r[iE]),km:num(r[iK]),durSec:sec(r[iD],true),avg:num(r[iA]),max:num(r[iM])});});
    var ch=rows(/хронолог|timeline/i),hh=ch[0]||[],jx=function(re){return hh.findIndex(function(x){return re.test(String(x).toLowerCase());});},jT=jx(/^тип|type/),jS=jx(/^начало/),jSP=jx(/нач.*положен/),jE=jx(/^конец/),jEP=jx(/конеч.*положен/),jD=jx(/длительн/),jX=jx(/описан/);
    ch.slice(1).forEach(function(r){var ty=txt(r[jT]).trim();if(!ty||ty==='-----')return;rec.timeline.push({type:ty,start:tm(r[jS]),from:txt(r[jSP]),end:tm(r[jE]),to:txt(r[jEP]),durSec:sec(r[jD],true),desc:txt(r[jX])==='-----'?'':txt(r[jX])});});
    if(rec.tripsList.length){rec.first=rec.tripsList.map(function(x){return x.start;}).sort()[0];rec.last=rec.tripsList.map(function(x){return x.end;}).sort().slice(-1)[0];}
    return {date:date,rec:rec};
  }
  function importXlsx(buf,fname){
    var r=parseXlsx(buf),id=null;Object.keys(GM.u).forEach(function(k){if(GM.u[k]===r.rec.name)id=k;});
    if(!id)id='x:'+r.rec.name;r.rec.id=id;if(id.indexOf('x:')===0)GM.u[id]=r.rec.name;
    (GM.d[r.date]=GM.d[r.date]||{})[id]=r.rec;save();UI.date=r.date;setMsg('✅ Excel o\'qildi: '+r.rec.name+' · '+ddmm(r.date));paint();cloudSave(r.date).then(function(){paint();});return r;
  }
  /* ---- Telegram ---- */
  async function sendTg(){
    var date=curDate(),dd=GM.d[date]||{},rows=Object.keys(dd).map(function(k){return {id:k,r:dd[k]};}),w=[],n=[],na=[];
    rows.forEach(function(x){var v=verdict(x.r),nm=(x.r.name||GM.u[x.id]||x.id);if(v.k==='w')w.push({nm:nm,r:x.r});else if(v.k==='n')n.push(nm);else na.push(nm);});
    if(!rows.length){setMsg('Avval «🔄 Yangilash» ni bosing — yuboriladigan ma\'lumot yo\'q.',true);return;}
    w.sort(function(a,b){return (b.r.motoSec||0)-(a.r.motoSec||0);});
    var T='📡 <b>Direksiya texnikasi — '+ddmm(date)+'</b>\n✅ Ishladi: <b>'+w.length+'</b> · 🔴 Ishlamadi: <b>'+n.length+'</b>'+(na.length?' · ⚠️ ma\'lumot yo\'q: '+na.length:'')+'\n';
    if(w.length)T+='\n'+w.map(function(x){var r=x.r,mv=moving(r);return '✅ <b>'+E(x.nm)+'</b>\n    🕒 motosoat <b>'+soat(r.motoSec)+'</b>'+(verdict(r).why==='yurgan'?' (masofa bo\'yicha)':'')+(mv?' · 🛣 '+km(r.km)+' km · '+(r.trips||0)+' safar'+(r.first?' · '+hm(r.first)+'–'+hm(r.last):''):' · joyida ishladi (harakatsiz)');}).join('\n');
    if(n.length)T+='\n\n🔴 <b>Ishlamadi:</b> '+n.map(E).join(', ');
    try{var tok=await window.__fbToken(),cv=window.__pgCyrHtml||function(x){return x;};
      var r=await fetch(WK()+'/notify',{method:'POST',headers:{Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:JSON.stringify({text:cv(T)})}),j={};try{j=await r.json();}catch(e){}
      setMsg(j.ok&&r.ok?'✅ Telegramga yuborildi':'❌ '+(j.error||('Server javobi: '+r.status)),!(j.ok&&r.ok));
    }catch(e){setMsg('❌ '+(e.message||e),true);}
  }
  /* ---- safarlar (kun tartibidan tiklash), joy tafsilotlari ---- */
  function mins(t){var m=String(t||'').match(/(\d{1,2}):(\d{2})/);return m?(+m[1])*60+(+m[2]):null;}
  function fmtHM(sec){sec=Math.round(sec||0);var h=Math.floor(sec/3600),m=Math.floor(sec%3600/60);return (h?h+' soat ':'')+m+' daq';}
  function kmOf(d){var m=String(d||'').replace(',','.').match(/(\d+(?:\.\d+)?)/);return m?+m[0]:0;}
  function codeLike(p){return /^\d?[A-Za-z]\s?-?\d{2,3}$/.test(String(p==null?'':p).trim());}
  function placeTxt(p){p=String(p==null?'':p).trim();if(!p||p==='-----')return '—';return codeLike(p)?(p+' (avtoyo\'l)'):p;}
  function short(s,n){s=String(s==null?'':s);return s.length>n?s.slice(0,n-1)+'…':s;}
  var WD=['Yakshanba','Dushanba','Seshanba','Chorshanba','Payshanba','Juma','Shanba'];
  function wday(d){try{return WD[new Date(d+'T12:00:00').getDay()];}catch(e){return '';}}
  function isTrip(x){return /поездк|trip/i.test((x&&x.type)||'');}
  function isStop(x){return /стоянк|parking/i.test((x&&x.type)||'');}
  function isShort(x){return /остановк|stop/i.test((x&&x.type)||'')&&!isStop(x);}
  function stopsOf(r){return ((r&&r.timeline)||[]).filter(isStop);}
  /* Wialon ba'zan kunlik umumiy qatorni «safar» deb beradi — haqiqiy safarlar kun tartibida (Хронология) bor */
  function tripsOf(r){
    var tl=((r&&r.timeline)||[]).filter(isTrip).map(function(x){return {start:x.start,end:x.end,km:kmOf(x.desc),durSec:x.durSec,from:x.from,to:x.to,fromXY:x.fromXY,toXY:x.toXY};});
    var tr=(r&&r.tripsList)||[];
    if(tl.length&&(tr.length!==(r.trips||0)||tr.length<tl.length)){tl.forEach(function(x){x.avg=x.durSec>0?Math.round(x.km/(x.durSec/3600)*10)/10:0;});return tl;}
    return tr.map(function(x){var m=tl.filter(function(y){return y.start===x.start;})[0];return m?Object.assign({},x,{from:m.from,to:m.to,fromXY:m.fromXY,toXY:m.toXY}):x;});
  }
  function lastPlace(r){
    var tl=(r&&r.timeline)||[];if(!tl.length)return null;
    var l=tl[tl.length-1],cur=l.to||l.from||'',xy=l.toXY||l.fromXY||null,detail='',at='';
    if(!cur||codeLike(cur)){for(var i=tl.length-1;i>=0;i--){var p=tl[i].to||tl[i].from;if(p&&p!=='-----'&&!codeLike(p)){detail=p;at=tl[i].end||tl[i].start;if(!cur)cur=p;break;}}}
    return {place:cur,xy:xy,detail:(detail&&detail!==cur)?detail:'',at:at,time:l.end||l.start};
  }
  function mapLink(xy){return xy?('https://www.google.com/maps?q='+xy[0]+','+xy[1]):'';}
  function placeCell(r){
    var lp=lastPlace(r);if(!lp||!lp.place)return '—';
    var h='<b>'+E(short(placeTxt(lp.place),34))+'</b>';
    if(lp.detail)h+='<br><small style="opacity:.75">so\'nggi manzil: '+E(short(lp.detail,40))+'</small>';
    if(lp.xy)h+='<br><a href="'+mapLink(lp.xy)+'" target="_blank" rel="noopener" onclick="event.stopPropagation()" style="font-size:11px">📍 xarita</a>';
    return h;
  }
  function tokenHelp(m){return /xatosi 8|INVALID_AUTH_TOKEN|TOKEN_USER_NOT_FOUND/i.test(m||'');}
  var OUT_TXT='\n\n🌐 Bu token xatosi EMAS: gpsmonitor.uz serveri vaqtincha javob bermayapti (HTTP 5xx / 530). Tokenni almashtirish shart emas.\nBir ozdan keyin «Yangilash» ni bosing — server tiklangach o\'zi ishlaydi. «hst-api.wialon.com … TOKEN_USER_NOT_FOUND» qatori esa zaxira manzil bo\'lib, token gpsmonitor.uz uchun bo\'lgani sababli u har doim shunday javob beradi.';
  var TOKEN_TXT='\n\n🔑 Token eskirgan yoki bekor qilingan (gpsmonitor.uz da parol almashtirilsa, eski token o\'chadi).\nYangi token oling: pastdagi «📘 Birinchi marta ulash» bo\'limining 1–2-qadami.\nSo\'ng Cloudflare → Workers & Pages → direksiyapoligonbot → Settings → Variables and Secrets → GPSMON_TOKEN → Edit → yangi 72 belgini qo\'ying → Deploy. Keyin Ctrl+F5.';
  /* ---- bulutga saqlash (Firestore: gpsmon/{sana}) — Wialon ma'lumotlaridek, har yangilashda avtomatik ---- */
  var CL={st:'',loaded:{},busy:false};
  function gmApi(){return window.__pgGm||null;}
  function clean(o){return JSON.parse(JSON.stringify(o));}
  function trimRec(r){var c=clean(r);if(c.timeline&&c.timeline.length>150)c.timeline=c.timeline.slice(0,150);if(c.tripsList&&c.tripsList.length>100)c.tripsList=c.tripsList.slice(0,100);return c;}
  function hhmm(){return new Date().toTimeString().slice(0,5);}
  async function cloudSave(date){
    var g=gmApi();if(!g){CL.st='⚠️ Bulut hali tayyor emas — ma\'lumot faqat shu kompyuterda';return false;}
    try{
      var u={},dd=GM.d[date]||{};Object.keys(dd).forEach(function(k){u[k]=trimRec(dd[k]);});
      await g.set(date,{date:date,units:u,at:Date.now()});
      var nm={};Object.keys(GM.u).forEach(function(k){nm[k]=GM.u[k];});
      await g.set('_names',{names:nm,at:Date.now()});
      CL.loaded[date]=1;CL.st='☁️ Bulutga saqlandi · '+ddmm(date)+' · '+hhmm();return true;
    }catch(e){CL.st='⚠️ Bulutga saqlanmadi: '+(e.message||e)+' (ma\'lumot shu kompyuterda qoldi)';return false;}
  }
  async function cloudLoad(dates){
    var g=gmApi();if(!g)return false;
    try{
      var r={},lo=dates[0],hi=dates[dates.length-1];
      if(lo===hi){var d1=await g.get(lo);if(d1)r[lo]=d1;}else r=await g.range(lo,hi);
      Object.keys(r).forEach(function(date){var cu=(r[date]&&r[date].units)||{},loc=(GM.d[date]=GM.d[date]||{});Object.keys(cu).forEach(function(id){var c=cu[id],l=loc[id];if(!l||(c.at||0)>=(l.at||0))loc[id]=c;});});
      var nm=await g.get('_names');if(nm&&nm.names)Object.keys(nm.names).forEach(function(k){if(!GM.u[k])GM.u[k]=nm.names[k];});
      dates.forEach(function(d){CL.loaded[d]=1;});save();
      if(!CL.st)CL.st='☁️ Buluttan yuklandi · '+hhmm();return true;
    }catch(e){CL.st='⚠️ Buluttan o\'qib bo\'lmadi: '+(e.message||e);return false;}
  }
  function ensureLoaded(){
    if(!gmApi()||CL.busy)return;var d=curDate(),need=[];
    if(!CL.loaded[d])need.push(d);
    if(UI.week){for(var i=1;i<7;i++){var x=addDays(d,-i);if(!CL.loaded[x])need.push(x);}}
    if(!need.length)return;need.sort();CL.busy=true;
    cloudLoad(need).then(function(){need.forEach(function(x){CL.loaded[x]=1;});}).catch(function(){}).then(function(){CL.busy=false;paint();});
  }
  /* ---- A4 hisobot (PDF): umumiy xulosa + har bir texnika uchun alohida varaq ---- */
  var NOWF=function(){var d=new Date(),z=function(n){return ('0'+n).slice(-2);};return z(d.getDate())+'.'+z(d.getMonth()+1)+'.'+d.getFullYear()+' '+z(d.getHours())+':'+z(d.getMinutes());};
  var FNT="font-family:'Segoe UI',Arial,Helvetica,sans-serif;color:#0f172a;";
  function wrapPg(inner,i,n){return '<div style="'+FNT+'width:794px;height:1123px;box-sizing:border-box;padding:28px 40px 18px;background:#fff;display:flex;flex-direction:column;overflow:hidden">'+inner+'<div style="margin-top:auto;display:flex;justify-content:space-between;gap:12px;border-top:1px solid #cbd5e1;padding-top:6px;font-size:9.5px;color:#64748b"><span>Manba: gpsmonitor.uz (Wialon GPS). «Ishladi» — motosoat '+thr()+' daqiqadan kam emas yoki 1 km dan ko\'p yurgan. Yaratildi: '+NOWF()+'</span><span style="white-space:nowrap">'+i+' / '+n+'</span></div></div>';}
  function tile(l,b,s,c){return '<div style="flex:1;min-width:0;border:1.5px solid '+(c||'#cbd5e1')+';border-radius:12px;padding:8px 12px;background:#fff"><div style="font-size:9.5px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:#64748b">'+l+'</div><div style="font-size:21px;font-weight:800;line-height:1.15;margin-top:3px">'+b+'</div><div style="font-size:10.5px;color:#475569;margin-top:2px;min-height:12px">'+(s||'')+'</div></div>';}
  function bar24(r){
    var seg='';((r&&r.timeline)||[]).forEach(function(x){var a=mins(x.start),b=mins(x.end);if(a==null)return;if(b==null||b<a)b=1440;var c=isTrip(x)?'#16a34a':(isShort(x)?'#f59e0b':'#cbd5e1');seg+='<div style="position:absolute;left:'+(a/1440*100)+'%;width:'+Math.max(0.3,(b-a)/1440*100)+'%;top:0;bottom:0;background:'+c+'"></div>';});
    var tk='';for(var h=0;h<=24;h+=3)tk+='<div style="position:absolute;left:'+(h/24*100)+'%;top:1px;transform:translateX(-50%);font-size:9px;color:#64748b">'+('0'+h).slice(-2)+':00</div>';
    return '<div style="position:relative;height:18px;background:#e2e8f0;border-radius:5px;overflow:hidden">'+seg+'</div><div style="position:relative;height:14px">'+tk+'</div>';
  }
  function narr(x,date){
    var r=x.r,v=x.v,name=x.name,mo=r.motoSec||0,tr=tripsOf(r),stops=stopsOf(r),P=[],ok=v.k==='w';
    P.push(['Umumiy xulosa',E(name)+' '+E(ddmm(date))+' ('+wday(date)+') kuni <b>'+(ok?'ishladi':'ishlamadi')+'</b>. Dvigatel (motosoat) jami <b>'+E(soat(mo))+'</b> ('+E(fmtMin(mo))+') ishladi'+(ok&&!moving(r)?' (texnika joyida turib ishladi, harakatsiz — baholash motosoat bo\'yicha)':'')+(ok?(v.why==='yurgan'?'; motosoat ma\'lumoti bo\'lmagani uchun yurgan masofa ('+km(r.km)+' km) bo\'yicha baholandi.':', bu belgilangan chegaradan ('+thr()+' daqiqa) kam emas.'):', bu belgilangan chegaradan ('+thr()+' daqiqa) kam va 1 km dan ko\'p yurilmagan.')]);
    if(tr.length){
      var tk=tr.reduce(function(s,y){return s+(y.km||0);},0),lg=tr.slice().sort(function(a,b){return (b.km||0)-(a.km||0);})[0],sp=(r.first&&r.last)?fmtHM(Math.max(0,(mins(r.last)||0)-(mins(r.first)||0))*60):'';
      P.push(['Safarlar va harakat','Kun davomida <b>'+tr.length+' ta safar</b> bajarildi, jami <b>'+km(r.km||tk)+' km</b>. Birinchi harakat <b>'+E(hm(r.first||tr[0].start))+'</b> da boshlandi, oxirgisi <b>'+E(hm(r.last||tr[tr.length-1].end))+'</b> da tugadi'+(sp?' (harakat oralig\'i '+E(sp)+')':'')+'. Eng uzun safar: '+E(hm(lg.start))+'–'+E(hm(lg.end))+', '+km(lg.km)+' km'+((lg.from||lg.to)?' ('+E(short(placeTxt(lg.from),40))+' → '+E(short(placeTxt(lg.to),40))+')':'')+'.']);
    }else P.push(['Safarlar va harakat','Kun davomida safar (harakat) qayd etilmadi'+(mo>0?'; dvigatel joyida ishlagan bo\'lishi mumkin.':'.')]);
    var ts=tr.reduce(function(s,y){return s+(y.durSec||0);},0),avg=ts>0?Math.round((r.km||0)/(ts/3600)*10)/10:0;
    P.push(['Tezlik','Eng katta tezlik <b>'+km(r.maxSpeed)+' km/soat</b>'+(avg?', safarlardagi o\'rtacha tezlik '+km(avg)+' km/soat':'')+'. GPS tizimi qayd etgan qoidabuzarliklar soni: <b>'+(r.viol||0)+'</b>.']);
    var ls=stops.slice().sort(function(a,b){return (b.durSec||0)-(a.durSec||0);})[0],sn=((r.timeline)||[]).filter(isShort).length;
    P.push(['To\'xtab turish','Jami <b>'+E(fmtHM(r.parkSec))+'</b> to\'xtab turdi ('+(r.parkCount||stops.length)+' marta)'+(ls?'. Eng uzun to\'xtash: '+E(fmtHM(ls.durSec))+' ('+E(hm(ls.start))+'–'+E(hm(ls.end))+'), joyi: '+E(short(placeTxt(ls.from||ls.to),60))+'.':'.')+(sn?' Safar paytida '+sn+' ta qisqa to\'xtash qayd etilgan.':'')]);
    var lp=lastPlace(r);
    if(!tr.length&&stops.length===1){P[P.length-1][1]+=' Texnika kun davomida harakatlanmagan (0 safar): bitta joyda turib ishlagan, shu sababli GPS bitta uzun to\'xtash qayd etgan.';}
    P.push(['Oxirgi joy',lp&&lp.place?'Kun oxirida ('+E(hm(lp.time))+') texnika <b>'+E(short(placeTxt(lp.place),60))+'</b> da qayd etildi.'+(lp.detail?' Eng oxirgi aniq manzil: '+E(short(lp.detail,70))+(lp.at?' ('+E(hm(lp.at))+')':'')+'.':'')+(lp.xy?' Koordinata: '+lp.xy[0]+', '+lp.xy[1]+'.':''):'Joylashuv ma\'lumoti yo\'q.']);
    return P;
  }
  var TH2='border:1px solid #cbd5e1;background:#eef2f7;padding:4px 5px;font-weight:700;text-align:center;font-size:10.5px',TD2='border:1px solid #cbd5e1;padding:4px 6px;text-align:center;vertical-align:middle;font-size:11px';
  function unitPage(x,date){
    var r=x.r||{},v=x.v,ok=!!(x.r&&x.r.ok),col=v.k==='w'?'#16a34a':(v.k==='n'?'#dc2626':'#d97706'),txt=v.k==='w'?'ISHLADI':(v.k==='n'?'ISHLAMADI':'MA\'LUMOT YO\'Q');
    var h=window.__pgB.LH(true);
    h+='<div style="display:flex;align-items:center;justify-content:space-between;gap:14px;margin:4px 0 12px"><div style="min-width:0"><div style="font-size:10.5px;font-weight:800;letter-spacing:.16em;color:#0e7c6b">TEXNIKA KUNLIK FAOLIYAT HISOBOTI</div><div style="font-size:27px;font-weight:800;line-height:1.15;margin-top:2px">'+E(x.name)+'</div><div style="font-size:13px;color:#475569;margin-top:2px">'+E(ddmm(date))+' · '+wday(date)+'</div></div><div style="flex:none;border:3px solid '+col+';color:'+col+';border-radius:14px;padding:9px 18px;font-weight:900;font-size:19px;letter-spacing:.04em">'+txt+'</div></div>';
    if(!ok)return h+'<div style="border:1.5px dashed #d97706;border-radius:12px;padding:16px;font-size:14px;color:#92400e;background:#fffbeb">Bu kun uchun GPS ma\'lumoti olinmagan'+(r&&r.error?': '+E(r.error):'')+'. Dasturda «🔄 Yangilash» ni bosing.</div>';
    var tr=tripsOf(r),mo=r.motoSec||0,tk=tr.reduce(function(s,y){return s+(y.km||0);},0),ts=tr.reduce(function(s,y){return s+(y.durSec||0);},0),avg=ts>0?Math.round((r.km||tk)/(ts/3600)*10)/10:0,sp=(r.first&&r.last)?fmtHM(Math.max(0,(mins(r.last)||0)-(mins(r.first)||0))*60):'';
    h+='<div style="display:flex;gap:10px;margin-bottom:10px">'+tile('Motosoat (dvigatel)',E(soat(mo)),E(fmtMin(mo)),'#0e7c6b')+tile('Safarlar',(r.trips||tr.length)+' ta',km(r.km||tk)+' km jami','#2563eb')+tile('Harakat oralig\'i',r.first?E(hm(r.first))+' → '+E(hm(r.last)):'—',sp?E(sp)+' davomida':'harakat bo\'lmagan','#7c3aed')+'</div>';
    h+='<div style="display:flex;gap:10px;margin-bottom:10px">'+tile('Eng katta tezlik',km(r.maxSpeed)+' km/soat',avg?'safarlarda o\'rtacha '+km(avg)+' km/soat':'—','#ea580c')+tile('To\'xtab turgan vaqt',E(fmtHM(r.parkSec)),(r.parkCount||0)+' marta to\'xtab turdi','#64748b')+tile('Qoidabuzarlik',String(r.viol||0),'GPS tizimi qayd etgan','#dc2626')+'</div>';
    var lp=lastPlace(r);
    h+='<div style="border:1.5px solid #cbd5e1;border-radius:12px;padding:9px 14px;margin-bottom:10px;background:#f8fafc"><div style="font-size:9.5px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:#64748b">Oxirgi joy</div>'+(lp&&lp.place?'<div style="font-size:15px;font-weight:800;margin-top:3px">'+E(short(placeTxt(lp.place),70))+'</div><div style="font-size:11px;color:#475569;margin-top:2px">'+(lp.time?'Qayd etilgan vaqt: '+E(hm(lp.time))+'. ':'')+(lp.detail?'Eng oxirgi aniq manzil: '+E(short(lp.detail,70))+(lp.at?' ('+E(hm(lp.at))+')':'')+'. ':'')+(lp.xy?'Koordinata: '+lp.xy[0]+', '+lp.xy[1]+'.':'')+'</div>':'<div style="font-size:13px;margin-top:3px;color:#64748b">Joylashuv ma\'lumoti yo\'q</div>')+'</div>';
    h+='<div style="margin-bottom:10px"><div style="font-size:10.5px;font-weight:800;letter-spacing:.08em;color:#334155;margin-bottom:4px">KUN JADVALI (24 SOAT)</div>'+bar24(r)+'<div style="display:flex;gap:14px;font-size:9.5px;color:#475569;margin-top:2px"><span><i style="display:inline-block;width:9px;height:9px;background:#16a34a;border-radius:2px;margin-right:4px"></i>safar</span><span><i style="display:inline-block;width:9px;height:9px;background:#f59e0b;border-radius:2px;margin-right:4px"></i>qisqa to\'xtash</span><span><i style="display:inline-block;width:9px;height:9px;background:#cbd5e1;border-radius:2px;margin-right:4px"></i>to\'xtab turish</span></div></div>';
    h+='<div style="margin-bottom:8px"><div style="font-size:10.5px;font-weight:800;letter-spacing:.08em;color:#334155;margin-bottom:4px">TAHLIL (GPS ma\'lumotlari asosida)</div>'+narr(x,date).map(function(q){return '<div style="font-size:12.5px;line-height:1.55;margin-bottom:5px"><span style="font-weight:800;color:#0e7c6b">'+q[0]+':</span> '+q[1]+'</div>';}).join('')+'</div>';
    if(tr.length){
      var rows=tr.slice(0,8).map(function(y,i){return '<tr><td style="'+TD2+'">'+(i+1)+'</td><td style="'+TD2+'">'+E(hm(y.start))+'</td><td style="'+TD2+'">'+E(hm(y.end))+'</td><td style="'+TD2+'">'+E(fmtMin(y.durSec))+'</td><td style="'+TD2+'">'+km(y.km)+' km</td><td style="'+TD2+';text-align:left">'+E(short(placeTxt(y.from),32))+' → '+E(short(placeTxt(y.to),32))+'</td></tr>';}).join('');
      h+='<div style="font-size:10.5px;font-weight:800;letter-spacing:.08em;color:#334155;margin-bottom:3px">SAFARLAR JADVALI</div><table style="width:100%;border-collapse:collapse;table-layout:fixed"><colgroup><col style="width:26px"><col style="width:58px"><col style="width:58px"><col style="width:78px"><col style="width:62px"><col></colgroup><thead><tr><th style="'+TH2+'">№</th><th style="'+TH2+'">Boshlanishi</th><th style="'+TH2+'">Tugashi</th><th style="'+TH2+'">Davomiyligi</th><th style="'+TH2+'">Masofa</th><th style="'+TH2+'">Qayerdan → qayerga</th></tr></thead><tbody>'+rows+'</tbody></table>'+(tr.length>8?'<div style="font-size:10px;color:#64748b;margin-top:3px">… yana '+(tr.length-8)+' ta safar (dasturda to\'liq ro\'yxat)</div>':'');
    }
    var sq=stopsOf(r).slice().sort(function(a,b){return (b.durSec||0)-(a.durSec||0);}).slice(0,5);
    if(sq.length){h+='<div style="font-size:10.5px;font-weight:800;letter-spacing:.08em;color:#334155;margin:10px 0 3px">ENG UZUN TO\'XTASHLAR</div><table style="width:100%;border-collapse:collapse;table-layout:fixed"><colgroup><col style="width:26px"><col style="width:110px"><col style="width:96px"><col></colgroup><thead><tr><th style="'+TH2+'">№</th><th style="'+TH2+'">Vaqt</th><th style="'+TH2+'">Davomiyligi</th><th style="'+TH2+'">Joy</th></tr></thead><tbody>'+sq.map(function(y,i){return '<tr><td style="'+TD2+'">'+(i+1)+'</td><td style="'+TD2+'">'+E(hm(y.start))+' – '+E(hm(y.end))+'</td><td style="'+TD2+'">'+E(fmtHM(y.durSec))+'</td><td style="'+TD2+';text-align:left">'+E(short(placeTxt(y.from||y.to),60))+'</td></tr>';}).join('')+'</tbody></table>'+(!tr.length&&sq.length<=1?'<div style="font-size:10.5px;color:#475569;margin-top:4px;line-height:1.45">Eslatma: texnika kun davomida harakatlanmagan (0 safar), shuning uchun GPS faqat bitta uzun to\'xtashni qayd etgan. Texnika shu joyda turib ishlagan bo\'lishi mumkin — buni motosoat ko\'rsatadi.</div>':'');}
    return h;
  }
  function summaryPage(list,date){
    var A=aggList(list),h=window.__pgB.LH(true);
    h+='<div style="margin:4px 0 12px"><div style="font-size:10.5px;font-weight:800;letter-spacing:.16em;color:#0e7c6b">DIREKSIYA TEXNIKASI · GPS MONITORING</div><div style="font-size:26px;font-weight:800;line-height:1.15;margin-top:2px">UMUMIY XULOSA</div><div style="font-size:13px;color:#475569;margin-top:2px">'+E(ddmm(date))+' · '+wday(date)+'</div></div>';
    h+='<div style="display:flex;gap:10px;margin-bottom:12px">'+tile('Jami texnika',String(list.length),'GPS ga ulangan','#64748b')+tile('Ishladi',String(A.w),'','#16a34a')+tile('Ishlamadi',String(A.n),A.na?A.na+' ta ma\'lumotsiz':'','#dc2626')+tile('Jami motosoat',E(soat(A.mo)),Math.floor(A.mo/60)+' daq','#0e7c6b')+tile('Jami masofa',km(A.km)+' km','safarlarda','#2563eb')+'</div>';
    var rows=list.map(function(x,i){var r=x.r||{},ok=r.ok,c=x.v.k==='w'?'#16a34a':(x.v.k==='n'?'#dc2626':'#d97706'),lp=ok?lastPlace(r):null;return '<tr><td style="'+TD2+'">'+(i+1)+'</td><td style="'+TD2+';text-align:left;font-weight:700">'+E(short(x.name,30))+'</td><td style="'+TD2+';font-weight:800;color:'+c+'">'+(x.v.k==='w'?'ISHLADI':x.v.k==='n'?'ISHLAMADI':'MA\'LUMOT YO\'Q')+'</td><td style="'+TD2+'">'+(ok?E(soat(r.motoSec)):'—')+'</td><td style="'+TD2+'">'+(ok?(r.trips||0)+' ta · '+km(r.km)+' km':'—')+'</td><td style="'+TD2+'">'+(ok&&r.first?E(hm(r.first))+' → '+E(hm(r.last)):'—')+'</td><td style="'+TD2+';text-align:left">'+(lp&&lp.place?E(short(placeTxt(lp.place),30)):'—')+'</td></tr>';}).join('');
    h+='<table style="width:100%;border-collapse:collapse;table-layout:fixed"><colgroup><col style="width:26px"><col style="width:160px"><col style="width:78px"><col style="width:82px"><col style="width:88px"><col style="width:84px"><col></colgroup><thead><tr><th style="'+TH2+'">№</th><th style="'+TH2+'">Texnika</th><th style="'+TH2+'">Holat</th><th style="'+TH2+'">Motosoat</th><th style="'+TH2+'">Safar · km</th><th style="'+TH2+'">Harakat</th><th style="'+TH2+'">Oxirgi joy</th></tr></thead><tbody>'+rows+'</tbody></table>';
    h+='<div style="font-size:10.5px;color:#475569;margin-top:8px;line-height:1.5">Har bir texnika uchun keyingi varaqlarda: motosoat, safarlar, birinchi → oxirgi harakat, eng katta tezlik, to\'xtab turgan vaqt, oxirgi joy va kun jadvali (24 soat) batafsil yoritilgan.</div>';
    return h;
  }
  function aggList(list){var A={w:0,n:0,na:0,mo:0,km:0};list.forEach(function(x){if(x.v.k==='w')A.w++;else if(x.v.k==='n')A.n++;else A.na++;if(x.r&&x.r.ok){A.mo+=x.r.motoSec||0;A.km+=x.r.km||0;}});return A;}
  async function sendPdf(ids){
    if(UI.busy||UI.sending)return;
    var date=curDate(),o={w:0,n:1,na:2},all=unitRows(date).filter(function(x){return x.r;});
    all.sort(function(a,b){return (o[a.v.k]-o[b.v.k])||((b.r&&b.r.motoSec||0)-(a.r&&a.r.motoSec||0))||String(a.name).localeCompare(String(b.name));});
    var list=ids?all.filter(function(x){return ids.indexOf(String(x.id))>=0;}):all;
    if(!list.length){setMsg('Avval «🔄 Yangilash» ni bosing — hisobot uchun ma\'lumot yo\'q.',true);return;}
    if(!window.__pgB||!window.__pgMakePdf||!window.__tgPost){setMsg('Bildirgi moduli yuklanmagan — sahifani yangilang (Ctrl+F5).',true);return;}
    UI.sending=true;paint();
    try{
      var pages=[],n=list.length+(ids?0:1),i=0;
      if(!ids)pages.push({w:794,h:1123,html:wrapPg(summaryPage(list,date),++i,n)});
      list.forEach(function(x){pages.push({w:794,h:1123,html:wrapPg(unitPage(x,date),++i,n)});});
      setMsg('⏳ A4 PDF tayyorlanmoqda ('+pages.length+' varaq)…');
      var blob=await window.__pgMakePdf(pages,'GPS texnika'),A=aggList(list),cap,fname;
      if(ids&&list.length===1){var x=list[0],vv=x.v.k==='w'?'✅ Ishladi':(x.v.k==='n'?'🔴 Ishlamadi':'⚠️ Ma\'lumot yo\'q');cap='<b>📡 '+E(x.name)+'</b> — '+E(ddmm(date))+'\n'+vv+(x.r&&x.r.ok?'\n🕒 Motosoat: <b>'+E(soat(x.r.motoSec))+'</b>'+(moving(x.r)?' · 🛣 '+km(x.r.km)+' km · '+(x.r.trips||0)+' safar':' · joyida ishladi (harakatsiz)'):'')+'\n📄 A4 hisobot (PDF)';fname='Texnika_'+(String(x.name).replace(/[^A-Za-z0-9]+/g,'')||x.id)+'_'+date+'.pdf';}
      else{cap='<b>📡 Direksiya texnikasi — '+E(ddmm(date))+'</b>\n✅ Ishladi: <b>'+A.w+'</b> · 🔴 Ishlamadi: <b>'+A.n+'</b>'+(A.na?' · ⚠️ ma\'lumot yo\'q: '+A.na:'')+'\n🕒 Jami motosoat: <b>'+soat(A.mo)+'</b> · 🛣 <b>'+km(A.km)+' km</b>\n📄 A4 PDF: umumiy xulosa va har bir texnika uchun alohida varaq';fname='Texnika_GPS_'+date+'.pdf';}
      try{
        await window.__tgPost({blob:blob,name:fname,doc:true,w:0,h:0},cap);
        setMsg('✅ Telegramga yuborildi ('+pages.length+' varaqli A4 PDF)');
      }catch(e1){
        if(pages.length<=6)throw e1;
        /* Katta fayl Telegramga o'tmasa — 6 varaqdan qismlarga bo'lib yuboramiz */
        var K=6,parts=[],okN=0,errs=[];for(var s0=0;s0<pages.length;s0+=K)parts.push(pages.slice(s0,s0+K));
        for(var pi=0;pi<parts.length;pi++){
          setMsg('⏳ Katta fayl o\'tmadi ('+(e1.message||e1)+') — qismlarga bo\'lib yuborilmoqda: '+(pi+1)+' / '+parts.length+'…');
          try{
            var b2=await window.__pgMakePdf(parts[pi],'GPS texnika '+(pi+1)+'/'+parts.length);
            await window.__tgPost({blob:b2,name:fname.replace(/\.pdf$/,'_'+(pi+1)+'-qism.pdf'),doc:true,w:0,h:0},(pi===0?cap+'\n📎 Fayl katta bo\'lgani uchun '+parts.length+' qismga bo\'lib yuborildi.':'📎 '+E(ddmm(date))+' — '+(pi+1)+' / '+parts.length+'-qism'));
            okN++;
          }catch(e2){errs.push((pi+1)+'-qism: '+(e2.message||e2));}
        }
        if(!okN)throw new Error(errs.join(' | '));
        setMsg(okN===parts.length?'✅ Telegramga yuborildi ('+parts.length+' qismga bo\'lib, jami '+pages.length+' varaq)':'⚠️ '+okN+' / '+parts.length+' qism yuborildi. Yuborilmadi: '+errs.join(' | '),okN!==parts.length);
      }
    }catch(e){setMsg('❌ Yuborilmadi: '+(e.message||e),true);}
    UI.sending=false;paint();
  }
  /* ---- ko'rinish ---- */
  var CSS='#gmCard .gm-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:9px;margin:10px 0}#gmCard .gm-k div{border:1px solid rgba(var(--pm-w,150,185,255),.22);border-radius:14px;padding:8px 10px;text-align:center}#gmCard .gm-k b{display:block;font-size:22px;line-height:1.15}#gmCard .gm-k span{font-size:11.5px;font-weight:700;opacity:.8}'
   +'#gmCard .gm-k .g{border-color:rgba(52,211,153,.65)}#gmCard .gm-k .r{border-color:rgba(255,107,122,.7)}#gmCard .gm-k .y{border-color:rgba(241,178,74,.7)}'
   +'#gmCard table.gm-t{width:100%;border-collapse:collapse}#gmCard .gm-t th,#gmCard .gm-t td{padding:7px 8px;border-bottom:1px solid rgba(var(--pm-w,150,185,255),.13);text-align:center;font-size:13px;vertical-align:middle}#gmCard .gm-t th{font-size:11px;text-transform:uppercase;letter-spacing:.05em;opacity:.8}#gmCard .gm-t td:first-child,#gmCard .gm-t th:first-child{text-align:left}'
   +'#gmCard .gm-t tr.gm-r{cursor:pointer}#gmCard .gm-t tr.gm-r:hover td{background:rgba(var(--pm-w,150,185,255),.07)}#gmCard .gm-det td{text-align:left;background:rgba(var(--pm-w,150,185,255),.05)}#gmCard .gm-det table{width:100%;border-collapse:collapse}#gmCard .gm-det th,#gmCard .gm-det td{font-size:12px;padding:4px 7px;text-align:left;border-bottom:1px dashed rgba(var(--pm-w,150,185,255),.18)}'
   +'#gmCard .gm-ok{color:#34d399;font-weight:800}#gmCard .gm-no{color:#ff6b7a;font-weight:800}#gmCard .gm-na{color:#f1b24a;font-weight:800}#gmCard .gm-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}#gmCard .gm-wrap{overflow-x:auto}#gmCard pre{white-space:pre-wrap;font-size:12px;margin:8px 0;padding:8px 10px;border:1px solid rgba(var(--pm-w,150,185,255),.2);border-radius:12px}'
   +'#gmCard input[type=date],#gmCard input[type=number]{padding:6px 9px;border-radius:10px;border:1px solid rgba(var(--pm-w,150,185,255),.3);background:transparent;color:inherit;font:inherit}';
  var st=document.createElement('style');st.id='pm-gpsmon-css';st.textContent=CSS;document.head.appendChild(st);
  function unitRows(date){
    var dd=GM.d[date]||{},ids={};Object.keys(GM.u).forEach(function(k){ids[k]=1;});Object.keys(dd).forEach(function(k){ids[k]=1;});
    return Object.keys(ids).map(function(id){var r=dd[id]||null;return {id:id,name:(r&&r.name)||GM.u[id]||id,r:r,v:r?verdict(r):{k:'na'}};});
  }
  function detailHtml(r,id){
    if(!r||!r.ok)return '<div class="gm-na">'+E((r&&r.error)||'Ma\'lumot olinmagan')+'</div>';
    var tr=tripsOf(r),lp=lastPlace(r),h='<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:14px">';
    h+='<div><b>🚜 Safarlar ('+tr.length+' ta)</b><table><thead><tr><th>Boshlanishi</th><th>Tugashi</th><th>Masofa</th><th>Davomiyligi</th><th>Qayerdan → qayerga</th></tr></thead><tbody>'+(tr.map(function(x){return '<tr><td>'+E(hm(x.start))+'</td><td>'+E(hm(x.end))+'</td><td>'+km(x.km)+' km</td><td>'+fmtMin(x.durSec)+'</td><td>'+((x.from||x.to)?E(short(placeTxt(x.from),36))+' → '+E(short(placeTxt(x.to),36)):'—')+'</td></tr>';}).join('')||'<tr><td colspan="5">Safar bo\'lmagan</td></tr>')+'</tbody></table></div>';
    h+='<div><b>🕒 Kun tartibi (qayerda nima qildi)</b><table><thead><tr><th>Turi</th><th>Vaqt</th><th>Joy</th><th>Davomiyligi</th></tr></thead><tbody>'+((r.timeline||[]).map(function(x){return '<tr><td>'+E(typeUz(x.type))+'</td><td>'+E(hm(x.start))+'–'+E(hm(x.end))+'</td><td>'+E(x.from)+(x.to&&x.to!==x.from?' → '+E(x.to):'')+(x.desc?' <small>('+E(descUz(x.desc))+')</small>':'')+'</td><td>'+fmtMin(x.durSec)+'</td></tr>';}).join('')||'<tr><td colspan="4">Ma\'lumot yo\'q</td></tr>')+'</tbody></table></div></div>';
    h+='<div style="margin-top:8px;font-size:12.5px"><b>📍 Oxirgi joy:</b> '+(lp&&lp.place?E(placeTxt(lp.place))+(lp.detail?' · so\'nggi aniq manzil: '+E(lp.detail):'')+(lp.xy?' · <a href="'+mapLink(lp.xy)+'" target="_blank" rel="noopener">xaritada ochish</a>':''):'ma\'lumot yo\'q')+'</div>';
    h+='<div style="margin-top:6px;font-size:12px;opacity:.85">To\'xtab turgan: <b>'+fmtMin(r.parkSec)+'</b> ('+(r.parkCount||0)+' marta) · Qoidabuzarlik: <b>'+(r.viol||0)+'</b> · Motosoat: <b>'+hms(r.motoSec)+'</b>'+(r.warn?' · ⚠️ '+E(r.warn):'')+(r.src==='excel'?' · 📥 Excel dan':'')+'</div>';
    h+='<div style="margin-top:8px"><button class="btn sm gm-one" type="button" data-id="'+E(id)+'">📨 Shu texnikani Telegramga (A4 PDF)</button></div>';
    return h;
  }
  function weekHtml(){
    var days=[],d0=curDate();for(var i=6;i>=0;i--)days.push(addDays(d0,-i));
    var ids={};Object.keys(GM.u).forEach(function(k){ids[k]=1;});days.forEach(function(d){Object.keys(GM.d[d]||{}).forEach(function(k){ids[k]=1;});});
    var rows=Object.keys(ids).map(function(id){return '<tr><td>'+E((GM.d[d0]&&GM.d[d0][id]&&GM.d[d0][id].name)||GM.u[id]||id)+'</td>'+days.map(function(d){var r=(GM.d[d]||{})[id],v=verdict(r);return '<td title="'+(r&&r.ok?('Motosoat '+hms(r.motoSec)+' · '+km(r.km)+' km'):'ma\'lumot yo\'q')+'">'+(v.k==='w'?'<span class="gm-ok">✅ '+Math.floor((r.motoSec||0)/60)+'</span>':v.k==='n'?'<span class="gm-no">🔴</span>':'<span style="opacity:.4">—</span>')+'</td>';}).join('')+'</tr>';}).join('');
    return '<div class="gm-wrap"><table class="gm-t"><thead><tr><th>Texnika</th>'+days.map(function(d){return '<th>'+ddmm(d).slice(0,5)+'</th>';}).join('')+'</tr></thead><tbody>'+rows+'</tbody></table></div><div class="hint">✅ yonidagi son — motosoat (daqiqa). 🔴 — ishlamagan. «—» — shu kun hali yangilanmagan.</div>';
  }
  function paint(){
    try{
      if(isStaff()||typeof DB==='undefined')return;
      var box=document.getElementById('texBox'),pan=document.getElementById('p-texnika');if(!box||!pan)return;
      var card=document.getElementById('gmCard');
      if(!card){card=document.createElement('div');card.id='gmCard';card.className='card';card.style.marginBottom='14px';pan.insertBefore(card,box);}
      var date=curDate(),rows=unitRows(date),cnt={w:0,n:0,na:0},mo=0,kmS=0;
      rows.forEach(function(x){cnt[x.v.k==='w'?'w':(x.v.k==='n'?'n':'na')]++;if(x.r&&x.r.ok){mo+=x.r.motoSec||0;kmS+=x.r.km||0;}});
      rows.sort(function(a,b){var o={w:0,n:1,na:2};return (o[a.v.k]-o[b.v.k])||((b.r&&b.r.motoSec||0)-(a.r&&a.r.motoSec||0))||String(a.name).localeCompare(String(b.name));});
      var body=rows.map(function(x){
        var r=x.r,v=x.v,op=UI.open[x.id];
        var stt=v.k==='w'?'<span class="gm-ok">✅ Ishladi</span>'+(v.why==='yurgan'?'<br><small style="opacity:.75">masofa bo\'yicha (motosoat yo\'q)</small>':''):v.k==='n'?'<span class="gm-no">🔴 Ishlamadi</span>':'<span class="gm-na">⚠️ '+(r&&!r.ok?'Xato':'Ma\'lumot yo\'q')+'</span>';
        var tds=(r&&r.ok)?('<td><b>'+Math.floor((r.motoSec||0)/60)+' daq</b>'+((r.motoSec||0)%60?' <small>'+((r.motoSec||0)%60)+' s</small>':'')+'<br><small style="opacity:.7">'+hms(r.motoSec)+'</small></td><td>'+(r.trips||0)+' ta · '+km(r.km)+' km</td><td>'+(r.first?E(hm(r.first))+' → '+E(hm(r.last)):'—')+'</td><td>'+km(r.maxSpeed)+' km/soat</td><td>'+Math.floor((r.parkSec||0)/60)+' daq</td><td>'+placeCell(r)+'</td>'):'<td colspan="6" style="opacity:.7">'+E(r&&!r.ok?r.error:'Hali yangilanmagan')+'</td>';
        return '<tr class="gm-r" data-gm="'+E(x.id)+'"><td><b>'+E(x.name)+'</b></td><td>'+stt+'</td>'+tds+'<td>'+(op?'▼':'▶')+'</td></tr>'+(op?'<tr class="gm-det"><td colspan="9">'+detailHtml(r,x.id)+'</td></tr>':'');
      }).join('');
      var diagBox=UI.diag?'<pre>'+E(UI.diag)+'</pre>':'';
      card.innerHTML='<h3 style="margin:0 0 4px">📡 Direksiya texnikasi — GPS <small style="font-weight:600;opacity:.7">(gpsmonitor.uz)</small></h3>'
       +'<div class="hint">Har kun: texnika <b>ishladimi</b>, necha daqiqa (<b>motosoat</b>), necha km, qachon va qayerda. «Ishladi» — motosoat '+thr()+' daqiqadan kam emas (yoki 1 km dan ko\'p yurgan).</div>'
       +'<div class="gm-bar"><button class="btn sm" type="button" id="gmPrev">◀</button><input type="date" id="gmDate" value="'+E(date)+'"><button class="btn sm" type="button" id="gmNext">▶</button><button class="btn sm" type="button" id="gmToday">Bugun</button>'
       +'<button class="btn" type="button" id="gmRef"'+(UI.busy?' disabled':'')+'>'+(UI.busy?'⏳ Yangilanmoqda…':'🔄 Yangilash')+'</button>'+(UI.busy?'<button class="btn sm danger" type="button" id="gmStop">⏹ To\'xtatish</button>':'<button class="btn sm" type="button" id="gmRef7">🗓 Oxirgi 7 kun</button>')
       +'<button class="btn sm" type="button" id="gmPdf"'+(UI.sending?' disabled':'')+'>'+(UI.sending?'⏳ Tayyorlanmoqda…':'📨 Telegramga (A4 PDF)')+'</button><button class="btn sm" type="button" id="gmTg">📝 Matn</button><button class="btn sm" type="button" id="gmXl">📥 Excel</button><input type="file" id="gmFile" accept=".xlsx" style="display:none"><button class="btn sm" type="button" id="gmDg">🔌 Ulanishni tekshirish</button></div>'
       +'<div id="gmMsg" class="hint" style="font-weight:700;min-height:18px">'+E(UI.msg)+'</div><div class="hint" id="gmCl" style="font-size:12px">'+E(CL.st||'☁️ Ma\'lumot «Yangilash» dan keyin avtomatik bulutga saqlanadi')+'</div>'+diagBox
       +'<div class="gm-k"><div><b>'+rows.length+'</b><span>jami texnika</span></div><div class="g"><b>'+cnt.w+'</b><span>✅ ishladi</span></div><div class="r"><b>'+cnt.n+'</b><span>🔴 ishlamadi</span></div><div class="y"><b>'+cnt.na+'</b><span>⚠️ ma\'lumot yo\'q</span></div><div><b>'+Math.floor(mo/60)+'</b><span>jami motosoat (daq)</span></div><div><b>'+km(kmS)+'</b><span>jami yurgan (km)</span></div></div>'
       +'<div class="gm-wrap"><table class="gm-t"><thead><tr><th>Texnika</th><th>Holat</th><th>Motosoat</th><th>Safarlar (soni · km)</th><th>Birinchi → oxirgi harakat</th><th>Eng katta tezlik</th><th>To\'xtab turgan</th><th>Oxirgi joy</th><th></th></tr></thead><tbody>'+(body||'<tr><td colspan="9" style="opacity:.7;padding:14px">Hali ma\'lumot yo\'q. «🔄 Yangilash» ni bosing.</td></tr>')+'</tbody></table></div>'
       +'<details style="margin-top:8px"'+(UI.week?' open':'')+' id="gmWk"><summary style="cursor:pointer;font-weight:800">🗓 Oxirgi 7 kun (yangilangan kunlar bo\'yicha)</summary>'+weekHtml()+'</details>'
       +'<details style="margin-top:8px"'+((!Object.keys(GM.u).length||UI.guide)?' open':'')+'><summary style="cursor:pointer;font-weight:800">📘 Birinchi marta ulash — token olish (login-parol bilan)</summary><div style="margin:8px 0;padding:9px 12px;border:1.5px solid rgba(52,211,153,.6);border-radius:12px"><b>⚡ Tez usul — Cloudflare\'ga kirmasdan:</b> havoladan olingan <b>72 belgili tokenni</b> (yoki butun manzilni) shu yerga yopishtiring. Token Wialon\'da tekshiriladi va Worker\'da saqlanadi (sahifada yoki bazada saqlanmaydi).<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><input type="password" id="gmTok" autocomplete="off" placeholder="access_token= dan keyingi 72 belgi" style="flex:1;min-width:260px;padding:7px 10px;border-radius:10px;border:1px solid rgba(var(--pm-w,150,185,255),.3);background:transparent;color:inherit"><button class="btn sm" type="button" id="gmTokSave">🔑 Tekshirib saqlash</button></div><div class="hint" style="margin-top:4px">Bu usul uchun worker.js v4.12 joylangan bo\'lishi kerak. Bo\'lmasa pastdagi 3-qadamdan foydalaning.</div></div><ol style="margin:8px 0 0 18px;line-height:1.7;font-size:13px">'
       +'<li>Shu havolani bosing (yangi oynada ochiladi): <a href="https://gpsmonitor.uz/login.html?client_id=PoligonNazorat&access_type=256&activation_time=0&duration=0&flags=0x1&redirect_uri=https://gpsmonitor.uz/post_token.html" target="_blank" rel="noopener"><b>gpsmonitor.uz — token olish</b></a>. Ochilgan oynada gpsmonitor.uz dagi <b>login va parolingizni</b> (Poligon_Andijan) yozing. Parolni <b>faqat shu oynaga</b> yozasiz, dasturga yoki chatga emas.</li>'
       +'<li>Kirgach bo\'sh sahifa ochiladi. <b>Manzil qatorida</b> <code>access_token=</code> dan keyin <b>72 belgili uzun qator</b> turadi (<code>&amp;user_name=</code> gacha). Faqat shu qatorni nusxalang.</li>'
       +'<li>Cloudflare → <b>Workers &amp; Pages</b> → shu worker → <b>Settings → Variables and Secrets → Add</b>: <b>Type: Secret</b>, <b>Name: GPSMON_TOKEN</b>, <b>Value:</b> nusxalangan 72 belgi → <b>Deploy</b> (worker.js v4.10 joylangan bo\'lishi kerak).</li>'
       +'<li>Sahifani <b>Ctrl+F5</b> qiling va <b>«🔌 Ulanishni tekshirish»</b> ni bosing. Foydalanuvchi, 16 ta texnika va «Отчёт по поездкам» shabloni chiqsa — <b>«🔄 Yangilash»</b>.</li>'
       +'<li>Havola ochilmasa (404): platforma Wialon Hosting\'da bo\'lishi mumkin — shu qadamni <a href="https://hosting.wialon.com/login.html?client_id=PoligonNazorat&access_type=256&activation_time=0&duration=0&flags=0x1&redirect_uri=https://hosting.wialon.com/post_token.html" target="_blank" rel="noopener">hosting.wialon.com</a> havolasi bilan qiling.</li></ol></details>'
       
       +'<div style="margin-top:8px;font-size:12.5px">Ishladi chegarasi: <input type="number" id="gmThr" min="1" step="1" value="'+thr()+'" style="width:70px"> daqiqa (motosoat)</div>';
      var $=function(i){return card.querySelector('#'+i);};
      $('gmDate').onchange=function(){UI.date=this.value||today();paint();};
      $('gmPrev').onclick=function(){UI.date=addDays(curDate(),-1);paint();};$('gmNext').onclick=function(){UI.date=addDays(curDate(),1);paint();};$('gmToday').onclick=function(){UI.date=today();paint();};
      $('gmRef').onclick=function(){refresh(1);};if($('gmRef7'))$('gmRef7').onclick=function(){UI.week=true;refresh(7);};if($('gmStop'))$('gmStop').onclick=function(){UI.cancel=true;};
      $('gmPdf').onclick=function(){sendPdf(null);};card.querySelectorAll('.gm-one').forEach(function(b){b.onclick=function(e){e.stopPropagation();sendPdf([b.getAttribute('data-id')]);};});$('gmTg').onclick=sendTg;$('gmDg').onclick=diag;if($('gmTokSave'))$('gmTokSave').onclick=saveToken;$('gmXl').onclick=function(){$('gmFile').click();};
      $('gmWk').ontoggle=function(){UI.week=this.open;};
      $('gmFile').onchange=function(){var f=this.files&&this.files[0];if(!f)return;var rd=new FileReader();rd.onload=function(){try{importXlsx(rd.result,f.name);}catch(e){setMsg('❌ '+(e.message||e),true);}};rd.readAsArrayBuffer(f);this.value='';};
      $('gmThr').onchange=function(){var v=Math.max(1,Math.round(Number(this.value)||10));DB.meta.gmMinWork=v;try{dirty();}catch(e){}paint();};
      card.querySelectorAll('tr.gm-r').forEach(function(tr){tr.onclick=function(){var id=tr.getAttribute('data-gm');UI.open[id]=!UI.open[id];paint();};});
      ensureLoaded();
    }catch(e){try{console.warn('gpsmon',e);}catch(x){}}
  }
  window.pmGm={reset:function(){GM={u:{},d:{}};CL.loaded={};CL.busy=false;try{localStorage.removeItem(KEY);}catch(e){}},cloudSave:cloudSave,sendPdf:sendPdf,tripsOf:tripsOf,lastPlace:lastPlace,placeCell:placeCell,unitPage:unitPage,summaryPage:summaryPage,paint:paint,refresh:refresh,diag:diag,importXlsx:importXlsx,parseXlsx:parseXlsx,state:function(){return GM;},ui:UI,verdict:verdict,sendTg:sendTg};
  setInterval(function(){try{var pan=document.getElementById('p-texnika');if(pan&&pan.offsetParent!==null&&!isStaff()){if(!document.getElementById('gmCard'))paint();else ensureLoaded();}}catch(e){}},1500);
  document.addEventListener('click',function(e){var t=e.target&&e.target.closest&&e.target.closest('.tab[data-t="texnika"]');if(t)setTimeout(paint,150);});
})();
