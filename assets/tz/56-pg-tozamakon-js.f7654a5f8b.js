/* v8.24: davr hisoboti (tuman → MFY → ko'cha, istalgan oraliq), «Oxirgi marta qachon kirdi», «Barcha MFY», DXSH mashinalari,
   xavf xaritasi (7 kun), poligon bilan solishtirish, abonentlar (Toza Makon Excel'idan, faqat shu kompyuterda), aqlli qidiruv, qo'llanma.
   v8.23: «🗺 Tozamakon» — reja (Toza Makon ish grafigi) va haqiqiy kirishlar (Toza Makon GPS) bo'yicha nazorat.
   Viloyat → tuman/shahar → DXSH → MFY → hudud → ko'cha. Istalgan kun (2025-yil yanvar o'rtasidan).
   Rahbar uchun xulosa, «Borilgan / Borilmagan» filtrlari, texnikalar (ishga chiqqan / chiqmagan),
   MFY xaritasi (chegara, hududlar yashil/qizil, mashina yo'li), ko'chalar (sinov: OpenStreetMap chiziqlari bilan),
   PDF grafikni ko'rish va yuklab olish, Excel, chop etish (PDF), tuman guruhiga Telegram.
   Maʼlumot faqat bot-server (worker) orqali olinadi: /tm/* — Toza Makon login-paroli serverda (TOZA_USER, TOZA_PASS). */
(function(){
'use strict';
if(window.__tmLoaded)return;window.__tmLoaded=1;
var VER='v8.35';
function $(i){return document.getElementById(i);}
function E(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function p2(n){return ('0'+n).slice(-2);}
function today(){return new Date(Date.now()+5*3600e3).toISOString().slice(0,10);}
function lastDay(){return shiftD(today(),-1);} /* Toza Makon hisobotlari kecha va undan oldingi kunlar uchun */
function shiftD(d,n){var x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10);}
var WD=['SUNDAY','MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY'],WDUZ=['yakshanba','dushanba','seshanba','chorshanba','payshanba','juma','shanba'];
function dowOf(d){return new Date(d+'T12:00:00Z').getUTCDay();}
function nextPlan(did,mid){ /* v8.28: borilmagan MFY — grafik bo'yicha keyingi kirish kuni */
 var D=S.dist[S.date+'|'+did],pl=D&&D.plan&&D.plan[mid];if(!pl)return '';
 for(var k=1;k<=7;k++){var x=shiftD(S.date,k),ps=pl[WD[dowOf(x)]]||[];if(ps.length)return '<div class="tm-mut" style="font-size:12px;margin-top:4px;white-space:nowrap">📅 keyingi grafik: <b>'+dmy(x)+' ('+WDUZ[dowOf(x)]+')</b>'+(x===today()?' — <b>bugun</b>':'')+'</div>';}
 return '<div class="tm-mut" style="font-size:12px;margin-top:4px">📅 grafikda keyingi kun yo\'q</div>';}
function dmy(d){return d?d.slice(8,10)+'.'+d.slice(5,7)+'.'+d.slice(0,4):'';}
function pct(a,b){return b?Math.round(a*100/b):0;}
function hm(t){t=String(t||'');var m=t.match(/(\d{1,2}):(\d{2})/);return m?p2(m[1])+':'+m[2]:'';}
function dur(s){s=Math.round(+s||0);var h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?h+' soat '+m+' daq':(m?m+' daq':(s?s+' s':'—'));}
function WK(){try{var u=(typeof DB!=='undefined'&&DB&&DB.meta&&DB.meta.tgUrl)||localStorage.getItem('pgWorker')||'https://direksiyapoligonbot.rumaysoyim.workers.dev';return String(u).trim().replace(/\/$/,'');}catch(e){return 'https://direksiyapoligonbot.rumaysoyim.workers.dev';}}
function owner(){return !(window.__pgRole&&window.__pgRole!=='owner');}

/* ---------- kirill → lotin (ko'rsatish uchun) ---------- */
var CY={'а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','ё':'yo','ж':'j','з':'z','и':'i','й':'y','к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','х':'x','ц':'s','ч':'ch','ш':'sh','щ':'sh','ъ':'ʼ','ы':'i','ь':'','э':'e','ю':'yu','я':'ya','ў':'oʻ','қ':'q','ғ':'gʻ','ҳ':'h'};
function lat(s){s=String(s==null?'':s);if(!/[а-яёўқғҳ]/i.test(s))return s;
 return s.replace(/(^|[\s\-«"(])([еЕ])/g,function(m,a,c){return a+(c==='Е'?'Ye':'ye');})
  .replace(/[а-яёўқғҳ]/gi,function(c){var lo=c.toLowerCase(),r=CY[lo];if(r==null)return c;if(c===lo)return r;return r.charAt(0).toUpperCase()+r.slice(1);});}
function mfy(s){return lat(String(s||'').replace(/\s+/g,' ').trim()).replace(/\bМФЙ\b|\bMFY\b/gi,'MFY');}
/* qidiruv uchun: lotin/kirill, o'/ö/ğ/ş/ç, h/x, q/k, «MFY/mahalla» so'zlari, takror harflar — hammasi bir xil ko'rinishga */
function fold(s){s=lat(String(s==null?'':s)).toLowerCase();return s.replace(/[öôóò]/g,'o').replace(/[üûú]/g,'u').replace(/ş/g,'sh').replace(/ç/g,'ch').replace(/ğ/g,'g').replace(/ı/g,'i').replace(/[ʻʼ'`’‘´]/g,'');}
function nrm(s){return fold(s).replace(/\b(mfy|mahallasi|mahalla|maxallasi|maxalla|mfi|mfyi|fuqarolar yigini|qishlogi|qishloq)\b/g,' ').replace(/kh/g,'x').replace(/h/g,'x').replace(/q/g,'k').replace(/[^a-z0-9]+/g,' ').replace(/([a-z])\1+/g,'$1').replace(/\s+/g,' ').trim();}
function lev(a,b){if(a===b)return 0;var m=a.length,n=b.length;if(!m)return n;if(!n)return m;var v=[];for(var j=0;j<=n;j++)v[j]=j;for(var i=1;i<=m;i++){var pr=v[0];v[0]=i;for(var j2=1;j2<=n;j2++){var t=v[j2];v[j2]=Math.min(v[j2]+1,v[j2-1]+1,pr+(a[i-1]===b[j2-1]?0:1));pr=t;}}return v[n];}
function fz(hay,q){ /* 3 — aniq bo'lak, 2 — har so'z o'xshash (1–2 harf xato), 0 — yo'q */
 if(!q)return 1;if(!hay)return 0;if(hay.indexOf(q)>=0)return 3;var th=hay.split(' '),tq=q.split(' ');
 return tq.every(function(t){return th.some(function(h){if(h.indexOf(t)>=0)return true;if(t.length<4)return false;var k=t.length>=7?2:1;return lev(t,h.slice(0,t.length))<=k||lev(t,h)<=k;});})?2:0;}
/* «Андижон шахар 60 759 OBA (мусоровоз) - ISUZU» → {plate:'60 759 OBA', type:'musorovoz', model:'ISUZU', key:'60759OBA'} */
var LK={'А':'A','В':'B','С':'C','Е':'E','Н':'H','К':'K','М':'M','О':'O','Р':'P','Т':'T','Х':'X','У':'Y'};
function car(s){s=String(s||'').replace(/\s+/g,' ').trim();
 var model=(s.match(/\)\s*-\s*(.+)$/)||s.match(/\s-\s+(.+)$/)||[])[1]||'',type=(s.match(/\(([^)]*)\)/)||[])[1]||'';
 var body=(model?s.slice(0,s.lastIndexOf(model)):s).replace(/\([^)]*\)/g,' ').replace(/-\s*$/,' ');
 var pm=body.replace(/[АВСЕНКМОРТХУ]/g,function(c){return LK[c]||c;}).match(/(\d{2})\s*([A-Z]{1,2}\s*)?(\d{3})\s*([A-Z]{2,3})|(\d{2})\s*([A-Z])\s*(\d{3})\s*([A-Z]{2})|(\d{2})\s*([A-Z]{2})\s*(\d{3})\s*([A-Z])?/);
 var plate=pm?pm[0].replace(/\s+/g,' ').replace(/^(\d{2})(\S)/,'$1 $2').trim():body.replace(/^[^\d]*/,'').trim();
 plate=plate.replace(/(\d{2}) ?(\d{3}) ?([A-Z]{3})/,'$1 $2 $3');
 return {plate:plate||s,type:lat(type.trim()).toLowerCase(),model:lat(model.trim()),key:(plate||s).replace(/[^0-9A-Z]/gi,'').toUpperCase(),raw:s};}
function rus(c){return (c.model||'')+(c.type?' ('+c.type+')':'');}

/* ---------- server ---------- */
var DEMO=function(){return typeof window.__tmDemoApi==='function';};
async function api(path,opt){
 if(DEMO())return window.__tmDemoApi(path,opt);
 var t=await window.__fbToken();opt=opt||{};
 var r=await fetch(WK()+path,{method:opt.method||'GET',headers:Object.assign({Authorization:'Bearer '+t},opt.body?{'Content-Type':'application/json'}:{}),body:opt.body?JSON.stringify(opt.body):undefined});
 var j;try{j=await r.json();}catch(e){throw new Error('Server javobi noto\'g\'ri (HTTP '+r.status+')');}
 if(!r.ok||j.ok===false)throw new Error(j.error||('HTTP '+r.status));return j;}
async function apiBlob(path){if(DEMO())return window.__tmDemoBlob(path);var t=await window.__fbToken();var r=await fetch(WK()+path,{headers:{Authorization:'Bearer '+t}});if(!r.ok){var m='HTTP '+r.status;try{m=(await r.json()).error||m;}catch(e){}throw new Error(m);}return r.blob();}
function lib(id){return new Promise(function(ok,no){var key={xlsx:'XLSX',h2c:'html2canvas',jspdf:'jspdf'}[id];if(window[key])return ok();var tag=document.getElementById('lib-'+(id==='h2c'?'html2canvas':id));var src=tag&&tag.getAttribute('data-src');if(!src){src={xlsx:'/lib/xlsx.0aa150e4.js',h2c:'/lib/html2canvas-1.4.1.b987dc0c.js',jspdf:'/lib/jspdf-2.5.1.e53ce4fa.js'}[id];}var s=document.createElement('script');s.src=src;s.onload=function(){ok();};s.onerror=function(){no(new Error('Kutubxona yuklanmadi: '+id));};document.head.appendChild(s);});}
var LEAF_JS='/lib/leaflet-1.9.4.35b48eb9.js',LEAF_CSS='/lib/leaflet-1.9.4.c02c12fe.css';
function leaflet(){return new Promise(function(ok,no){if(window.L&&L.map)return ok();var c=document.createElement('link');c.rel='stylesheet';c.href=window.__tmLeafCss||LEAF_CSS;document.head.appendChild(c);var s=document.createElement('script');s.src=window.__tmLeafJs||LEAF_JS;s.onload=function(){ok();};s.onerror=function(){no(new Error('Xarita kutubxonasi yuklanmadi'));};document.head.appendChild(s);});}
async function pool(items,n,fn){var i=0,out=[];async function w(){while(i<items.length){var k=i++;try{out[k]=await fn(items[k],k);}catch(e){out[k]={__err:e};}}}var ws=[];for(var j=0;j<Math.min(n,items.length);j++)ws.push(w());await Promise.all(ws);return out;}

/* ---------- holat ---------- */
var S={date:window.__tmDemoDate||lastDay(),view:'reg',did:null,dx:'',flt:'all',q:'',tab:'mh',meta:null,reg:null,dist:{},vis:{},busy:false,mfy:null};
var CACHE={};
function ck(k,f){if(CACHE[k])return CACHE[k];var p=f();CACHE[k]=p;p.catch(function(){delete CACHE[k];});return p;}

/* ---------- maʼlumot yig'ish ---------- */
async function loadMeta(force){if(S.meta&&!force)return S.meta;var j=await api('/tm/meta'+(force?'?fresh=1':''));S.meta=j;return j;}
async function loadDist(did){ /* reja + MFY bo'yicha kirishlar soni + texnikalar ishga chiqqanligi (1 ta so'rov) */
 var k=S.date+'|'+did;if(S.dist[k])return S.dist[k];var j=await api('/tm/dist?did='+did+'&date='+S.date);S.dist[k]=j;return j;}
async function loadVis(did,mids){ /* MFY ichidagi har bir kirish (qaysi mashina, qachon) — 25 tadan bo'lib */
 var k=S.date+'|'+did;var have=S.vis[k]=S.vis[k]||{};var need=mids.filter(function(m){return !have[m];});
 var ch=[];for(var i=0;i<need.length;i+=25)ch.push(need.slice(i,i+25));
 var res=await pool(ch,3,function(c){return api('/tm/vis?did='+did+'&date='+S.date+'&mids='+c.join(','));});
 var err=null;res.forEach(function(r,i){if(r&&r.__err){err=r.__err;return;}Object.keys(r.v||{}).forEach(function(m){have[m]=r.v[m];});ch[i].forEach(function(m){if(!have[m])have[m]=[];});});
 if(err&&!Object.keys(have).length)throw err;return have;}

/* tuman bo'yicha hisob: reja (kun) × kirishlar */
function distModel(did){
 var M=S.meta,d=(M.districts||[]).find(function(x){return x.id===did;});var D=S.dist[S.date+'|'+did];if(!d||!D)return null;
 var V=S.vis[S.date+'|'+did]||{};var dw=WD[dowOf(S.date)];
 var coName={};(d.companies||[]).forEach(function(c){coName[c.id]=c.name;});
 var mhs=(d.mh||[]).map(function(a){return {id:a[0],name:a[1],co:a[2],coName:a[3]||coName[a[2]]||'',file:a[4]||''};});
 var byId={};mhs.forEach(function(m){byId[m.id]=m;});
 var rows=[],cars={};
 function carOf(id,num,coId){var c=cars[id];if(!c){var p=car(num);c=cars[id]={id:id,num:num,plate:p.plate,model:p.model,type:p.type,key:p.key,co:coId,coName:coName[coId]||'',plan:[],done:[],miss:[],went:null,km:0,first:'',last:'',vis:0,extra:[]};}return c;}
 Object.keys(D.plan||{}).forEach(function(mid){var pl=(D.plan[mid]||{})[dw]||[];if(!pl.length)return;var m=byId[mid]||{id:+mid,name:(D.pname||{})[mid]||('MFY #'+mid),co:pl[0][2],coName:coName[pl[0][2]]||''};
  var vs=V[mid]||null,cnt=(D.mv||{})[mid]||0;
  var r={id:+mid,name:m.name,co:m.co,coName:m.coName,file:m.file||((D.files||{})[mid]||''),plan:pl.map(function(p){return carOf(p[0],p[1],p[2]||m.co);}),days:WD.filter(function(k){return ((D.plan[mid]||{})[k]||[]).length;}),cnt:cnt,vis:vs,done:cnt>0,planHit:null,first:'',last:'',dur:0};
  if(vs){var ids={};vs.forEach(function(v){ids[v[0]]=1;r.dur+=v[5]||0;if(!r.first||v[3]<r.first)r.first=v[3];if(v[4]>r.last)r.last=v[4];});r.planHit=r.plan.some(function(c){return ids[c.id];});r.done=vs.length>0;r.cnt=vs.length;}
  r.plan.forEach(function(c){c.plan.push(r.id);if(vs){if(vs.some(function(v){return v[0]===c.id;}))c.done.push(r.id);else c.miss.push(r.id);}});
  rows.push(r);});
 (D.cars||[]).forEach(function(a){var c=cars[a[0]]||(a[3]>0?carOf(a[0],a[1],a[2]):null);if(!c)return;c.went=a[3]>0;c.km=a[4]||0;c.wid=a[5];});
 Object.keys(V).forEach(function(mid){(V[mid]||[]).forEach(function(v){var c=cars[v[0]];if(!c){if(!byId[mid])return;c=carOf(v[0],v[1],v[2]);}c.vis++;if(!c.first||v[3]<c.first)c.first=v[3];if(v[4]>c.last)c.last=v[4];if(c.plan.indexOf(+mid)<0&&c.extra.indexOf(+mid)<0)c.extra.push(+mid);if(c.went==null)c.went=true;});});
 var cl=Object.keys(cars).map(function(k){return cars[k];});
 cl.forEach(function(c){if(c.went==null)c.went=c.vis>0;});
 var extra=[];Object.keys(V).forEach(function(mid){if(rows.some(function(r){return r.id===+mid;}))return;if((V[mid]||[]).length)extra.push({id:+mid,name:(byId[mid]||{}).name||('MFY #'+mid),n:V[mid].length});});
 var allIds={};mhs.forEach(function(m){allIds[m.id]=1;});Object.keys(D.plan||{}).forEach(function(k){allIds[k]=1;});Object.keys(D.mv||{}).forEach(function(k){allIds[k]=1;});
 var all=Object.keys(allIds).map(function(k){var id=+k,m=byId[id]||{id:id,name:(D.pname||{})[id]||('MFY #'+id),co:0,coName:''},P=(D.plan||{})[id]||{};
  var days=WORD.filter(function(x){return (P[x]||[]).length;}),cs={};days.forEach(function(x){P[x].forEach(function(p){var c=cs[p[0]]=cs[p[0]]||{id:p[0],num:p[1],co:p[2],days:[]};c.days.push(x);});});
  var co=m.co||(days.length?P[days[0]][0][2]:0);return {id:id,name:m.name,co:co,coName:m.coName||coName[co]||'',days:days,cars:Object.keys(cs).map(function(i){var c=cs[i],pp=car(c.num);c.plate=pp.plate;c.model=pp.model;c.type=pp.type;return c;}),today:(P[dw]||[]).length>0,cnt:(D.mv||{})[id]||0,vis:V[id]||null,file:m.file||((D.files||{})[id]||'')};});
 var plan=rows.length,done=rows.filter(function(r){return r.done;}).length;
 var pc=cl.filter(function(c){return c.plan.length;}),went=pc.filter(function(c){return c.went;}).length;
 var dx={};rows.forEach(function(r){var k=r.coName||'DXSH aniqlanmagan';var o=dx[k]=dx[k]||{name:k,plan:0,done:0,cars:{},went:0};o.plan++;if(r.done)o.done++;r.plan.forEach(function(c){o.cars[c.id]=c;});});
 Object.keys(dx).forEach(function(k){var o=dx[k],cs=Object.keys(o.cars).map(function(i){return o.cars[i];});o.nCars=cs.length;o.went=cs.filter(function(c){return c.went;}).length;});
 return {d:d,name:lat(d.name),rows:rows,all:all,D:D,cars:cl,plan:plan,done:done,miss:plan-done,pc:pc.length,went:went,nowent:pc.length-went,dx:Object.keys(dx).map(function(k){return dx[k];}).sort(function(a,b){return pct(a.done,a.plan)-pct(b.done,b.plan);}),extra:extra,detailed:Object.keys(V).length>0};}

/* ---------- ko'rinish: uslub ---------- */
var css=document.createElement('style');css.textContent=[
'#tmBox{position:fixed;inset:0;z-index:5200;background:linear-gradient(160deg,#eef4f1 0%,#f6f8fb 45%,#eef1f7 100%);color:#13212d;overflow:auto;font:14px/1.45 "Segoe UI",system-ui,sans-serif;display:none}#tmBox.on{display:block}',
'#tmBox *{box-sizing:border-box}.tm-in{max-width:1280px;margin:0 auto;padding:16px 18px 60px}',
'.tm-hd{display:flex;align-items:center;gap:12px;flex-wrap:wrap;background:linear-gradient(120deg,#0b5d45,#0f7a58 55%,#1b8f6a);color:#fff;border-radius:18px;padding:16px 20px;box-shadow:0 10px 30px rgba(11,93,69,.25)}',
'.tm-hd h1{margin:0;font-size:21px;font-weight:800;letter-spacing:.2px}.tm-hd .sub{font-size:12.5px;opacity:.85}.tm-hd .sp{flex:1}',
'.tm-hd input[type=date],.tm-hd select{border:0;border-radius:10px;padding:9px 11px;font:600 13.5px inherit;background:rgba(255,255,255,.95);color:#13212d}',
'.tm-b{border:0;border-radius:10px;padding:9px 13px;font:700 13px "Segoe UI",system-ui;cursor:pointer;background:#fff;color:#0b5d45;display:inline-flex;align-items:center;gap:6px;box-shadow:0 1px 2px rgba(0,0,0,.08);white-space:nowrap}',
'.tm-b:hover{filter:brightness(.97)}.tm-b.p{background:#0b5d45;color:#fff}.tm-b.r{background:#c62828;color:#fff}.tm-b.g{background:#2e7d32;color:#fff}.tm-b.ghost{background:rgba(255,255,255,.16);color:#fff;box-shadow:none}.tm-b[disabled]{opacity:.55;cursor:default}',
'.tm-bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:14px 0 6px}.tm-bar .sp{flex:1}.tm-bar input[type=text]{flex:1;min-width:180px;max-width:360px;border:1px solid #d2dbe3;border-radius:10px;padding:9px 12px;font:inherit;background:#fff}',
'.tm-seg{display:inline-flex;background:#fff;border-radius:11px;padding:3px;box-shadow:0 1px 3px rgba(0,0,0,.07)}.tm-seg button{border:0;background:none;border-radius:9px;padding:7px 12px;font:700 12.5px inherit;color:#40505e;cursor:pointer}.tm-seg button.on{background:#13212d;color:#fff}.tm-seg button.on.r{background:#c62828}.tm-seg button.on.g{background:#2e7d32}',
'.tm-crumb{font-size:13px;color:#4d5d6b;margin:12px 2px 0}.tm-crumb a{color:#0b5d45;font-weight:700;cursor:pointer;text-decoration:none}',
'.tm-kpi{display:grid;grid-template-columns:repeat(auto-fit,minmax(138px,1fr));gap:10px;margin:14px 0}',
'.tm-k{background:#fff;border-radius:16px;padding:14px 16px;box-shadow:0 2px 10px rgba(19,33,45,.06);position:relative;overflow:hidden}.tm-k b{display:block;font-size:26px;font-weight:800;margin-top:2px}.tm-k span{font-size:12.5px;color:#5a6a78;font-weight:600}.tm-k i{position:absolute;right:12px;top:10px;font-style:normal;font-size:22px;opacity:.85}',
'.tm-k.ok b{color:#2e7d32}.tm-k.no b{color:#c62828}.tm-k.pc{background:linear-gradient(135deg,#13212d,#24394b);color:#fff}.tm-k.pc span{color:#b8c7d4}',
'.tm-ring{display:inline-block;width:46px;height:46px;border-radius:50%;position:absolute;right:12px;top:12px}',
'.tm-card{background:#fff;border-radius:16px;box-shadow:0 2px 10px rgba(19,33,45,.06);margin:12px 0;overflow:hidden}.tm-card h3{margin:0;padding:13px 16px;font-size:15px;display:flex;align-items:center;gap:8px;border-bottom:1px solid #edf1f4}.tm-card h3 .sp{flex:1}',
'.tm-t{width:100%;border-collapse:collapse;font-size:13.2px}.tm-t th{position:sticky;top:0;background:#f4f7f9;color:#4d5d6b;font-size:11.5px;text-transform:uppercase;letter-spacing:.3px;text-align:left;padding:9px 10px;border-bottom:1px solid #e3e9ee;white-space:nowrap}.tm-t td{padding:9px 10px;border-bottom:1px solid #eef2f5;vertical-align:top}.tm-t tr.cl{cursor:pointer}.tm-t tr.cl:hover td{background:#f7faf9}.tm-t td.n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}',
'.tm-bar2{height:8px;border-radius:6px;background:#f6d6d3;overflow:hidden;min-width:90px}.tm-bar2 u{display:block;height:100%;background:linear-gradient(90deg,#43a047,#2e7d32)}',
'.tm-mk{cursor:pointer}.tm-mk:hover{filter:brightness(.92);outline:2px solid rgba(0,0,0,.12)}.tm-pill{display:inline-block;border-radius:20px;padding:2px 9px;font-size:12px;font-weight:700;white-space:nowrap}.tm-pill.ok{background:#e3f4e6;color:#1f6b28}.tm-pill.no{background:#fde6e4;color:#b3261e}.tm-pill.w{background:#fff3d6;color:#8a5a00}.tm-pill.n{background:#eef1f4;color:#4d5d6b}',
'.tm-car{font-weight:700;white-space:nowrap}.tm-car small{display:block;font-weight:600;color:#6a7a88;font-size:11.5px}.tm-mut{color:#6a7a88;font-size:12px}',
'.tm-tabs{display:flex;gap:6px;margin:14px 0 0}.tm-tabs button{border:0;background:#e2e9ef;border-radius:11px 11px 0 0;padding:10px 16px;font:700 13px inherit;color:#40505e;cursor:pointer}.tm-tabs button.on{background:#fff;color:#0b5d45}',
'.tm-dx{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:10px;margin:12px 0}.tm-dxc{background:#fff;border-radius:14px;padding:12px 14px;box-shadow:0 2px 8px rgba(19,33,45,.06);cursor:pointer;border:2px solid transparent}.tm-dxc.on{border-color:#0b5d45}.tm-dxc>b{display:block;font-size:14px}.tm-dxc .row{display:flex;justify-content:space-between;gap:8px;align-items:center;font-size:12.5px;color:#4d5d6b;margin-top:4px}',
'.tm-msg{margin:10px 0;padding:10px 14px;border-radius:12px;background:#fff;font-weight:600;display:none}.tm-msg.on{display:block}.tm-msg.err{background:#fde6e4;color:#8e1c15}.tm-msg.ok{background:#e3f4e6;color:#1f6b28}',
'.tm-demo{background:repeating-linear-gradient(45deg,#fff3d6,#fff3d6 10px,#ffe7a8 10px,#ffe7a8 20px);color:#6b4500;font-weight:800;text-align:center;border-radius:12px;padding:7px;margin:10px 0}',
'.tm-dr{position:fixed;inset:0;z-index:5300;background:rgba(10,20,28,.45);display:none}.tm-dr.on{display:block}.tm-drw{position:absolute;right:0;top:0;bottom:0;width:min(1100px,100%);background:#f6f8fb;overflow:auto;box-shadow:-10px 0 40px rgba(0,0,0,.25)}',
'.tm-drh{position:sticky;top:0;z-index:2;display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:#13212d;color:#fff;padding:14px 18px}.tm-drh h2{margin:0;font-size:18px}.tm-drh .sp{flex:1}',
'.tm-map{height:440px;border-radius:14px;margin:12px 16px;box-shadow:0 2px 10px rgba(0,0,0,.08);background:#dfe7e3}',
'.tm-lg{display:flex;gap:14px;flex-wrap:wrap;font-size:12.5px;color:#40505e;margin:0 18px}.tm-lg i{display:inline-block;width:14px;height:10px;border-radius:3px;margin-right:5px;vertical-align:middle}',
'.tm-grid2{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:0 16px}@media(max-width:900px){.tm-grid2{grid-template-columns:1fr}.tm-map{height:320px}}',
'.tm-nav{display:flex!important;align-items:center;gap:6px}',
'.leaflet-tooltip.tm-hl{background:rgba(255,255,255,.88);border:0;box-shadow:0 1px 4px rgba(0,0,0,.3);font:700 11.5px system-ui;color:#13212d;padding:2px 6px}.leaflet-tooltip.tm-hl:before{display:none}',
'#tmBox .tm-hd,#tmBox .tm-hd h1,#tmBox .tm-hd .sub{color:#fff!important;-webkit-text-fill-color:#fff!important}#tmBox .tm-hd h1{text-shadow:0 1px 2px rgba(0,0,0,.25)}',
'#tmBox .tm-k.pc,#tmBox .tm-k.pc b{color:#fff!important;-webkit-text-fill-color:#fff!important}#tmBox .tm-k.pc span{color:#c9d6e2!important;-webkit-text-fill-color:#c9d6e2!important}#tmBox .tm-k.pc .tm-ring span{color:#fff!important;-webkit-text-fill-color:#fff!important}',
'.tm-drh,.tm-drh h2,.tm-drh .tm-mut{color:#fff!important;-webkit-text-fill-color:#fff!important}.tm-drh .tm-mut{opacity:.75}',
'#tmBox .tm-b,.tm-ov .tm-b{color:#0b5d45!important;-webkit-text-fill-color:#0b5d45!important;background:#fff!important}#tmBox .tm-b.p,.tm-ov .tm-b.p{background:#0b5d45!important;color:#fff!important;-webkit-text-fill-color:#fff!important}#tmBox .tm-b.r{background:#c62828!important;color:#fff!important;-webkit-text-fill-color:#fff!important}#tmBox .tm-b.g{background:#2e7d32!important;color:#fff!important;-webkit-text-fill-color:#fff!important}#tmBox .tm-b.ghost{background:rgba(255,255,255,.18)!important;color:#fff!important;-webkit-text-fill-color:#fff!important}',
'#tmBox input,#tmBox select,.tm-ov input,.tm-ov select{color:#13212d!important;-webkit-text-fill-color:#13212d!important;background:#fff!important;border:1px solid #d2dbe3}#tmBox select option{color:#13212d;background:#fff}#tmBox .tm-hd input,#tmBox .tm-hd select{border:0}',
'#tmBox .tm-seg button{color:#40505e!important;-webkit-text-fill-color:#40505e!important}#tmBox .tm-seg button.on{color:#fff!important;-webkit-text-fill-color:#fff!important}#tmBox .tm-tabs button{color:#40505e!important;-webkit-text-fill-color:#40505e!important}#tmBox .tm-tabs button.on{color:#0b5d45!important;-webkit-text-fill-color:#0b5d45!important}',
'#tmBox .tm-k{cursor:pointer;transition:transform .12s,box-shadow .12s}#tmBox .tm-k:hover{transform:translateY(-2px);box-shadow:0 6px 18px rgba(19,33,45,.12)}#tmBox .tm-k.sel{outline:3px solid #0b5d45;outline-offset:-3px}',
'.tm-days{display:inline-flex;gap:2px}.tm-days i{font-style:normal;font-size:10.5px;font-weight:700;width:20px;text-align:center;border-radius:5px;padding:1px 0;background:#eef1f4;color:#9aa7b2}.tm-days i.on{background:#d7eee0;color:#1f6b28}.tm-days i.on.td{background:#0b5d45;color:#fff}.tm-days i.td{outline:1px solid #0b5d45}',
'.tm-ov{position:fixed;inset:0;z-index:5600;background:rgba(10,20,28,.5);display:flex;align-items:center;justify-content:center}.tm-mdl{width:min(560px,94vw);max-height:88vh;overflow:auto;background:#fff!important;color:#13212d!important;border-radius:16px;box-shadow:0 20px 60px rgba(0,0,0,.35);font:14px/1.45 "Segoe UI",system-ui,sans-serif}.tm-mdl *{color:inherit}.tm-mdl .tm-mh{background:#13212d!important;color:#fff!important;-webkit-text-fill-color:#fff!important;padding:14px 18px;font:800 16px system-ui;border-radius:16px 16px 0 0}.tm-mdl .tm-mb{padding:16px 18px;background:#fff!important}.tm-mdl label{display:flex!important;gap:8px;align-items:flex-start;margin:8px 0;color:#13212d!important}.tm-mdl .tm-mf{display:flex;gap:8px;justify-content:flex-end;padding:0 18px 16px;background:#fff!important}',
'.tm-vw button{padding:8px 14px;font-size:13px}.tm-sr{border:2px solid #0b5d45}',
'.tm-cells{display:inline-flex;gap:2px;flex-wrap:nowrap}.tm-cells i{width:10px;height:16px;border-radius:3px;background:#e7ecf0;display:inline-block}.tm-cells i.g{background:#43a047}.tm-cells i.r{background:#e53935}.tm-cells i.b{background:#5c8fd6}',
'.tm-perf{padding:12px 14px}.tm-pf{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}.tm-pf label{display:flex;flex-direction:column;gap:4px;font-size:12px;font-weight:700;color:#4d5d6b}.tm-pf select,.tm-pf input{border:1px solid #d2dbe3;border-radius:10px;padding:8px 10px;font:600 13.5px inherit;width:100%}.tm-pf2{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px}.tm-pf2 .sp{flex:1}',
'.tm-last{display:flex;gap:16px;align-items:center;padding:16px 18px}.tm-lb{font-size:40px}.tm-lv{font-size:24px;font-weight:800;color:#0b5d45}.tm-lv span{font-size:15px;color:#4d5d6b;font-weight:600}',
'.tm-sec{border-top:1px solid #eef2f5;padding-top:12px;margin-top:12px}.tm-mdl select,.tm-mdl input[type=time],.tm-mdl input:not([type]){border:1px solid #d2dbe3;border-radius:8px;padding:5px 8px}.tm-help p{margin:0 0 10px;line-height:1.55}',
'#tmBox .tm-vw button.on{background:#0b5d45!important}',
'.tm-who{margin:2px 0;display:flex;gap:6px;align-items:flex-start;flex-wrap:wrap}.tm-who .tm-tms{max-width:420px}#tmBox .tm-k.w b{color:#8a5a00}',
'.tm-vis{overflow-x:auto}.tm-vis th.n{text-align:left}.tm-vis .tm-t{min-width:640px}.tm-vis td.n{text-align:left;white-space:normal}.tm-tms{display:flex;flex-wrap:wrap;gap:4px;max-width:360px}.tm-tms i{font-style:normal;background:#eef4f1;border-radius:6px;padding:1px 6px;font-size:12px;white-space:nowrap}.tm-tms i.x{display:none}.tm-tms.all i.x{display:inline}.tm-more{cursor:pointer;color:#0b5d45;font-size:12px;padding:1px 6px;border:1px solid #cfe3d8;border-radius:6px}',
'@media(max-width:700px){.tm-vis .tm-t{min-width:0}.tm-vis thead{display:none}.tm-vis tr{display:block;border-bottom:1px solid #e3e9ee;padding:6px 0}.tm-vis td{display:inline-block;border:0;padding:3px 8px;vertical-align:middle}.tm-vis td:first-child{display:block}.tm-vis td[data-l]::before{content:attr(data-l) ": ";color:#6a7a88;font-size:11.5px}}',
'#tmBox .tm-k>span{display:block;padding-right:30px}#tmBox .tm-k.pc>span{padding-right:52px}',
'@media(max-width:700px){.tm-hd{padding:12px}.tm-hd .sub{display:none}.tm-hd input[type=date],.tm-hd select{padding:7px 8px;font-size:13px}.tm-bar{gap:6px}.tm-bar .tm-b{padding:7px 9px;font-size:12px}.tm-kpi{grid-template-columns:repeat(2,1fr);gap:8px}.tm-k{padding:10px 12px}.tm-k b{font-size:21px}.tm-tabs{overflow-x:auto;flex-wrap:nowrap}.tm-tabs button{white-space:nowrap;padding:8px 11px;font-size:12px}.tm-drh{padding:10px 12px}.tm-drh h2{font-size:15px}.tm-map{margin:8px;height:300px}.tm-dx{grid-template-columns:1fr}.tm-last{flex-direction:column;align-items:flex-start}}',
'@media(max-width:700px){.tm-in{padding:10px}.tm-hd h1{font-size:17px}.tm-t{font-size:12.3px}.tm-t th,.tm-t td{padding:7px 6px}.tm-hide-m{display:none}}'
].join('');document.head.appendChild(css);

/* ---------- qobiq ---------- */
function build(){
 var el=document.createElement('div');el.id='tmBox';
 el.innerHTML='<div class="tm-in">'
 +'<div class="tm-hd"><div><h1>🗺 Tozamakon — kunlik nazorat</h1><div class="sub">Reja (ish grafigi) va GPS bo\'yicha haqiqiy kirishlar · tuman → DXSH → MFY → hudud → ko\'cha</div></div><span class="sp"></span>'
 +'<button class="tm-b ghost" id="tmPrev" title="Oldingi kun">◀</button><input type="date" id="tmDate" min="2025-01-10"><button class="tm-b ghost" id="tmNext" title="Keyingi kun">▶</button>'
 +'<select id="tmDist"><option value="">Butun viloyat</option></select><button class="tm-b" id="tmX">✖ Yopish</button></div>'
 +'<div id="tmDemo"></div><div class="tm-crumb" id="tmCrumb"></div>'
 +'<div class="tm-bar"><div class="tm-seg tm-vw" id="tmVw"><button data-v="day" class="on">📊 Kunlik</button><button data-v="per">📅 Davr hisoboti</button><button data-v="ab">👥 Abonentlar</button></div><button class="tm-b" id="tmHelp" title="Qanday ishlatiladi">❓ Qo\'llanma</button></div>'
 +'<div class="tm-bar"><div class="tm-seg" id="tmFlt"><button data-f="all" class="on">Hammasi</button><button data-f="no" class="r">❌ Borilmaganlar</button><button data-f="yes" class="g">✅ Borilganlar</button></div>'
 +'<input type="text" id="tmQ" placeholder="🔎 Qidirish: MFY, mashina raqami, DXSH — butun viloyat bo\'yicha"><span class="sp"></span>'
 +'<button class="tm-b" id="tmRef">🔄 Yangilash</button><button class="tm-b" id="tmXls">📊 Excel</button><button class="tm-b" id="tmPdf">🖨 PDF / chop etish</button><button class="tm-b p" id="tmTg">📣 Telegram</button><button class="tm-b" id="tmSet" title="Sozlamalar">⚙</button></div>'
 +'<div class="tm-msg" id="tmMsg"></div><div id="tmBody"></div></div>'
 +'<div class="tm-dr" id="tmDr"><div class="tm-drw" id="tmDrw"></div></div>';
 document.body.appendChild(el);
 $('tmDate').max=lastDay();$('tmDate').value=S.date;
 $('tmX').onclick=function(){el.classList.remove('on');place();};
 $('tmDate').onchange=function(){if(!this.value)return;if(this.value>lastDay()){this.value=lastDay();msg('Bugungi kun maʼlumoti Toza Makon\'da ertaga tayyor bo\'ladi — kecha tanlandi','err');}S.date=this.value;go();};
 $('tmPrev').onclick=function(){S.date=shiftD(S.date,-1);$('tmDate').value=S.date;go();};
 $('tmNext').onclick=function(){if(S.date>=lastDay())return;S.date=shiftD(S.date,1);$('tmDate').value=S.date;go();};
 $('tmDist').onchange=function(){var v=+this.value||null;S.did=v;if(S.view==='per'){S.per.did=v||S.per.did;S.per.mid=0;S.per.st='';S.per.res=null;render();return;}if(S.view==='ab'){render();return;}S.view=v?'dist':'reg';S.dx='';go();};
 $('tmQ').oninput=function(){S.q=this.value.trim();clearTimeout(S.qt);S.qt=setTimeout(render,180);};
 $('tmFlt').onclick=function(e){var b=e.target.closest('button');if(!b)return;S.flt=b.dataset.f;[].forEach.call(this.children,function(x){x.classList.toggle('on',x===b);});render();};
 $('tmRef').onclick=function(){S.dist={};S.vis={};S.reg=null;CACHE={};go(true);};
 $('tmXls').onclick=function(){S.view==='per'?perExcel():S.view==='ab'?abExcel():excel();};$('tmPdf').onclick=function(){S.view==='per'?perPrint():S.view==='ab'?msg('Abonentlar ro\'yxati chop etilmaydi (shaxsiy maʼlumot). Excel — faqat MFY bo\'yicha sonlar.','err'):printDoc();};$('tmTg').onclick=tgSend;$('tmSet').onclick=settings;
 $('tmHelp').onclick=help;
 $('tmVw').onclick=function(e){var b=e.target.closest('button');if(!b)return;setView(b.dataset.v);};
 $('tmBody').addEventListener('click',onBody);$('tmCrumb').addEventListener('click',onBody);
 $('tmDr').addEventListener('click',function(e){if(e.target.id==='tmDr')closeDr();});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'){if($('tmDr').classList.contains('on'))closeDr();}});
}
function msg(t,kind){var m=$('tmMsg');if(!m)return;if(!t){m.className='tm-msg';m.innerHTML='';return;}m.className='tm-msg on '+(kind||'');m.innerHTML=t;}
function place(){ /* chap menyu ko'rinib tursin: bo'lim menyuning o'ng tomonida ochiladi */
 var el=$('tmBox');if(!el)return;var nav=document.querySelector('nav.tabs'),L=0;
 try{if(nav&&getComputedStyle(nav).display!=='none'&&window.innerWidth>900){var r=nav.getBoundingClientRect();if(r.width>40&&r.right<window.innerWidth*0.45)L=Math.round(r.right+10);}}catch(e){}
 el.style.left=L+'px';var d=$('tmDr');if(d)d.style.left=L+'px';var n=$('tmNav');if(n)n.classList.toggle('active',el.classList.contains('on'));}
window.addEventListener('resize',function(){var el=$('tmBox');if(el&&el.classList.contains('on'))place();});
document.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('nav.tabs .tab, #mHome [data-go]');if(!t||t.id==='tmNav'||t.id==='tmTile')return;var el=$('tmBox');if(el&&el.classList.contains('on')){el.classList.remove('on');place();}},true);
function open(){var el=$('tmBox');if(!el){build();el=$('tmBox');}el.classList.add('on');place();$('tmDemo').innerHTML=DEMO()?'<div class="tm-demo">⚠ SINOV MAʼLUMOTI — namuna uchun to\'qilgan raqamlar, haqiqiy holat emas</div>':'';go();}
window.__tmOpen=open;
/* v8.27: umumiy qidiruv qatori va bosh sahifa paneli uchun (55-pg-tmlite) */
function vwOn(v){var w=$('tmVw');if(w)[].forEach.call(w.children,function(x){x.classList.toggle('on',x.dataset.v===v);});}
window.__tmSearch=function(q){open();vwOn('day');S.view='reg';S.did=null;S.dx='';var d=$('tmDist');if(d)d.value='';S.q=String(q||'').trim();var i=$('tmQ');if(i)i.value=S.q;go();};
window.__tmGo=function(did,mid){open();vwOn('day');S.q='';var i=$('tmQ');if(i)i.value='';S.did=+did;S.view='dist';S.dx='';S.tab='all';setFlt('all');var d=$('tmDist');if(d)d.value=did;S.pendingMid=+mid||0;go();};
window.__tmAbQ=function(q){open();S.ab=S.ab||{t:'',m:'',k:'',q:''};S.ab.q=String(q||'');vwOn('ab');S.view='ab';msg('');go();};

async function go(force){
 if(S.view==='per'||S.view==='ab'){try{await loadMeta(force);fillDist();}catch(e){msg('❌ '+E(hint(e.message)),'err');}render();return;}
 if(S.busy)return;S.busy=true;msg('⏳ Toza Makon\'dan olinmoqda…');renderSkeleton();
 try{
  await loadMeta(force);fillDist();
  if(S.view==='reg'){
   var ds=S.meta.districts||[];var res=await pool(ds,4,function(d){return loadDist(d.id);});
   var bad=res.map(function(r,i){return r&&r.__err?lat(ds[i].name)+': '+r.__err.message:'';}).filter(Boolean);
   msg(bad.length?'⚠ Ba\'zi tumanlar olinmadi: '+E(bad.slice(0,3).join(' · ')):'',bad.length?'err':'');
  }else{
   await loadDist(S.did);var M=distModel(S.did);msg('⏳ Har bir MFY ga kim kirgani olinmoqda… ('+M.rows.length+' MFY)');
   var mids=M.rows.map(function(r){return r.id;});
   Object.keys(M.D.mv||{}).forEach(function(k){if(mids.indexOf(+k)<0)mids.push(+k);}); /* kirilgan barcha MFY (DXSH mashinalari va rejadan tashqari uchun) */
   await loadVis(S.did,mids);msg('');
  }
 }catch(e){msg('❌ '+E(hint(e.message)),'err');}
 S.busy=false;render();
 if(S.pendingMid&&S.view==='dist'){var pm=S.pendingMid;S.pendingMid=0;openMfy(pm);}}
function fillDist(){var s=$('tmDist');if(!s||s.options.length>1||!S.meta)return;(S.meta.districts||[]).slice().sort(function(a,b){return lat(a.name).localeCompare(lat(b.name));}).forEach(function(d){var o=document.createElement('option');o.value=d.id;o.textContent=lat(d.name);s.appendChild(o);});s.value=S.did||'';}
function renderSkeleton(){var b=$('tmBody');if(b&&!b.innerHTML)b.innerHTML='<div class="tm-card" style="padding:30px;text-align:center;color:#6a7a88">⏳ Yuklanmoqda…</div>';}

/* ---------- ko'rinishlar ---------- */
function ring(p){var c=p>=90?'#43a047':p>=70?'#f9a825':'#e53935';return '<span class="tm-ring" style="background:conic-gradient('+c+' '+p*3.6+'deg,rgba(255,255,255,.18) 0)"><span style="position:absolute;inset:6px;border-radius:50%;background:#1b2e3d;display:flex;align-items:center;justify-content:center;font:800 12px system-ui;color:#fff">'+p+'%</span></span>';}
function kpis(a){var sel=function(k){return (k==='plan'&&S.flt==='all'&&S.tab==='mh')||(k==='done'&&S.flt==='yes'&&S.tab==='mh')||(k==='miss'&&S.flt==='no'&&S.tab==='mh')||(k==='pc'&&S.tab==='car'&&S.flt==='all')||(k==='went'&&S.tab==='car'&&S.flt==='w')||(k==='nowent'&&S.tab==='car'&&S.flt==='nw')?' sel':'';};
 return '<div class="tm-kpi">'
 +'<div class="tm-k pc" data-k="plan" title="Hammasi"><span>Bajarilish (reja bo\'yicha)</span><b>'+pct(a.done,a.plan)+'%</b>'+ring(pct(a.done,a.plan))+'</div>'
 +(a.all!=null?'<div class="tm-k'+(S.tab==='all'&&S.view==='dist'?' sel':'')+'" data-k="all" title="Tumandagi barcha MFY (grafik kunlari bilan)"><i>🏘</i><span>Jami MFY</span><b>'+a.all+'</b><div class="tm-mut" style="margin-top:2px">shu kun rejada: '+a.plan+'</div></div>':'')
 +'<div class="tm-k'+sel('plan')+'" data-k="plan" title="Hammasini ko\'rsatish"><i>📋</i><span>Rejadagi MFY</span><b>'+a.plan+'</b></div>'
 +'<div class="tm-k ok'+sel('done')+'" data-k="done" title="Borilganlarni ko\'rsatish"><i>✅</i><span>Borilgan</span><b>'+a.done+'</b>'+(a.oth!=null&&a.oth>0?'<div class="tm-mut" style="margin-top:2px">shundan ⚠ '+a.oth+' ta — rejadagi kirmagan</div>':'')+'</div>'
 +'<div class="tm-k no'+sel('miss')+'" data-k="miss" title="Borilmaganlarni ko\'rsatish"><i>❌</i><span>Borilmagan</span><b>'+a.miss+'</b></div>'
 +'<div class="tm-k'+sel('pc')+'" data-k="pc" title="Texnikalar ro\'yxati"><i>🚛</i><span>Rejadagi texnika</span><b>'+a.pc+'</b></div>'
 +'<div class="tm-k ok'+sel('went')+'" data-k="went" title="Ishga chiqqan texnikalar"><i>🟢</i><span>Ishga chiqqan</span><b>'+a.went+'</b></div>'
 +'<div class="tm-k no'+sel('nowent')+'" data-k="nowent" title="Ishga chiqmagan texnikalar"><i>🔴</i><span>Ishga chiqmagan</span><b>'+a.nowent+'</b></div></div>';}
function setFlt(f){S.flt=f;var m={all:'all',yes:'yes',no:'no',w:'yes',nw:'no'}[f]||'all';[].forEach.call($('tmFlt').children,function(x){x.classList.toggle('on',x.dataset.f===m);});}
function bar(p){return '<div class="tm-bar2"><u style="width:'+Math.max(0,Math.min(100,p))+'%"></u></div>';}
function crumb(){var c='<a data-go="reg">🌐 Andijon viloyati</a>';if(S.view!=='reg'){var d=(S.meta.districts||[]).find(function(x){return x.id===S.did;});c+=' › <a data-go="dist">'+E(lat(d?d.name:''))+'</a>';if(S.dx)c+=' › <b>'+E(lat(S.dx))+'</b>';}return c+' · <span class="tm-mut">'+dmy(S.date)+', '+WDUZ[dowOf(S.date)]+'</span>';}
function render(){
 var b=$('tmBody');if(!b||!S.meta)return;$('tmCrumb').innerHTML=crumb();
 var day=S.view==='reg'||S.view==='dist';['tmFlt','tmRef','tmTg'].forEach(function(i){var x=$(i);if(x)x.style.display=(day||(i==='tmFlt'&&S.view==='per'))?'':'none';});$('tmQ').style.display=day?'':'none';
 if(S.view==='per')return renderPer(b);if(S.view==='ab')return renderAb(b);
 if(S.view==='reg')renderReg(b);else renderDist(b);
 if(S.q&&nrm(S.q).length>=2)b.insertAdjacentHTML('afterbegin',searchCard());}
function regModels(){return (S.meta.districts||[]).map(function(d){var M=distModel(d.id);return M;}).filter(Boolean);}
function renderReg(b){
 var ms=regModels();var a={plan:0,done:0,miss:0,pc:0,went:0,nowent:0,all:0};ms.forEach(function(m){['plan','done','miss','pc','went','nowent'].forEach(function(k){a[k]+=m[k];});a.all+=m.all.length;});
 ms.sort(function(x,y){return pct(x.done,x.plan)-pct(y.done,y.plan)||y.miss-x.miss;});
 var q=nrm(S.q);var list=ms.filter(function(m){if(S.flt==='no'||S.flt==='nw')return S.flt==='nw'?m.nowent>0:m.miss>0;if(S.flt==='yes'||S.flt==='w')return S.flt==='w'?m.went>0:m.done>0;return true;});
 var h=kpis(a)+'<div class="tm-card"><h3>📍 Tumanlar va shaharlar kesimida <span class="tm-mut">— eng past natija birinchi</span><span class="sp"></span><span class="tm-mut">Bosing — batafsil</span></h3><div style="overflow:auto"><table class="tm-t"><thead><tr><th>#</th><th>Tuman / shahar</th><th>DXSH</th><th class="n">Jami MFY</th><th class="n">Reja MFY</th><th class="n">Borildi</th><th class="n">Borilmadi</th><th style="min-width:140px">Bajarilish</th><th class="n">Texnika (reja)</th><th class="n">Ishga chiqdi</th><th class="n">Chiqmadi</th></tr></thead><tbody>';
 list.forEach(function(m,i){var p=pct(m.done,m.plan);h+='<tr class="cl" data-did="'+m.d.id+'"><td class="tm-mut">'+(i+1)+'</td><td><b>'+E(m.name)+'</b></td><td class="tm-mut">'+(m.plan?m.dx.map(function(o){return E(lat(o.name));}).join(', '):'<span class="tm-pill w">Toza Makon\'da bu kun uchun ish grafigi yo\'q</span>')+'</td><td class="n">'+m.all.length+'</td><td class="n">'+m.plan+'</td><td class="n" style="color:#2e7d32;font-weight:700">'+m.done+'</td><td class="n" style="color:#c62828;font-weight:700">'+m.miss+'</td><td><div style="display:flex;gap:8px;align-items:center">'+bar(p)+'<b>'+p+'%</b></div></td><td class="n">'+m.pc+'</td><td class="n">'+m.went+'</td><td class="n" style="color:'+(m.nowent?'#c62828':'#4d5d6b')+';font-weight:700">'+m.nowent+'</td></tr>';});
 if(!list.length)h+='<tr><td colspan="11" style="text-align:center;padding:24px" class="tm-mut">Maʼlumot yo\'q</td></tr>';
 h+='</tbody></table></div></div>';
 var dxAll=[];ms.forEach(function(m){m.dx.forEach(function(o){dxAll.push({t:m.name,did:m.d.id,o:o});});});dxAll.sort(function(x,y){return pct(x.o.done,x.o.plan)-pct(y.o.done,y.o.plan);});
 h+='<div class="tm-card"><h3>🏢 DXSH (korxona) kesimida</h3><div style="overflow:auto"><table class="tm-t"><thead><tr><th>DXSH</th><th>Tuman</th><th class="n">Reja MFY</th><th class="n">Borildi</th><th class="n">Borilmadi</th><th style="min-width:140px">Bajarilish</th><th class="n">Texnika</th><th class="n">Ishga chiqdi</th></tr></thead><tbody>';
 dxAll.filter(function(x){return !q||fz(nrm(x.o.name),q)||fz(nrm(x.t),q);}).forEach(function(x){var p=pct(x.o.done,x.o.plan);h+='<tr class="cl" data-did="'+x.did+'" data-dx="'+E(x.o.name)+'"><td><b>'+E(lat(x.o.name))+'</b></td><td>'+E(x.t)+'</td><td class="n">'+x.o.plan+'</td><td class="n">'+x.o.done+'</td><td class="n" style="color:#c62828;font-weight:700">'+(x.o.plan-x.o.done)+'</td><td><div style="display:flex;gap:8px;align-items:center">'+bar(p)+'<b>'+p+'%</b></div></td><td class="n">'+x.o.nCars+'</td><td class="n">'+x.o.went+'</td></tr>';});
 h+='</tbody></table></div></div><div class="tm-mut" style="margin:6px 4px">Manba: Toza Makon (ish grafigi va GPS kirish-chiqish). «Borildi» — MFY chegarasiga shu kuni kamida bitta texnika kirgan. Tumanni bosing: qaysi texnika qaysi MFY ga borgani.</div>';
 b.innerHTML=h;}
function carCell(c){return '<span class="tm-car">'+E(c.plate)+'<small>'+E(rus(c))+'</small></span>';}
function filt(rows){var q=S.q;return rows.filter(function(r){if(S.dx&&r.coName!==S.dx)return false;if(S.flt==='no'&&r.done)return false;if(S.flt==='yes'&&!r.done)return false;if(!q)return true;return fz(nrm(mfy(r.name)+' '+lat(r.coName)+' '+r.plan.map(function(c){return c.plate+' '+c.plate.replace(/\s/g,'')+' '+c.model;}).join(' ')),nrm(q))>0;});}
function renderDist(b){
 var M=distModel(S.did);if(!M){b.innerHTML='';return;}
 var dxm=S.dx?M.dx.filter(function(o){return o.name===S.dx;}):null;
 var a=Object.assign({},M);a.all=M.all.length;a.oth=M.detailed?M.rows.filter(function(r){return r.done&&r.planHit===false&&(!S.dx||r.coName===S.dx);}).length:null;if(dxm&&dxm[0]){var o=dxm[0];var rs=M.rows.filter(function(r){return r.coName===S.dx;}),cs=Object.keys(o.cars).map(function(k){return o.cars[k];});a={plan:o.plan,done:o.done,miss:o.plan-o.done,pc:cs.length,went:o.went,nowent:cs.length-o.went,oth:a.oth,all:M.all.filter(function(r){return r.coName===S.dx;}).length};}
 var h=kpis(a)+'<div class="tm-dx">';
 M.dx.forEach(function(o){var p=pct(o.done,o.plan);h+='<div class="tm-dxc'+(S.dx===o.name?' on':'')+'" data-dxc="'+E(o.name)+'"><b>🏢 '+E(lat(o.name))+'</b><div class="row"><span>Reja <b>'+o.plan+'</b> · borildi <b style="color:#2e7d32">'+o.done+'</b> · borilmadi <b style="color:#c62828">'+(o.plan-o.done)+'</b></span><b>'+p+'%</b></div>'+bar(p)+'<div class="row"><span>🚛 '+o.nCars+' texnika · ishga chiqdi '+o.went+'</span></div></div>';});
 var tb=function(k,t){return '<button data-tab="'+k+'" class="'+(S.tab===k?'on':'')+'">'+t+'</button>';};
 h+='</div><div class="tm-tabs">'+tb('mh','📋 Shu kun rejasi ('+M.plan+')')+tb('all','🏘 Barcha MFY ('+M.all.length+')')+tb('car','🚛 Texnikalar ('+M.pc+')')+tb('dxm','🏢 DXSH mashinalari')+tb('risk','🔥 Xavf (7 kun)')+(M.extra.length?tb('ex','➕ Rejadan tashqari ('+M.extra.length+')'):'')+'</div>';
 if(S.tab==='car')h+=carTable(M);else if(S.tab==='ex')h+=extraTable(M);else if(S.tab==='all')h+=allTable(M);else if(S.tab==='dxm')h+=dxmTable(M);else if(S.tab==='risk')h+=riskTable(M);else h+=mhTable(M);
 b.innerHTML=h;}
var WDS={MONDAY:'Du',TUESDAY:'Se',WEDNESDAY:'Ch',THURSDAY:'Pa',FRIDAY:'Ju',SATURDAY:'Sh',SUNDAY:'Ya'},WORD=['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY'];
function daysCell(days){var td=WD[dowOf(S.date)];return '<span class="tm-days" title="Ish grafigidagi kunlar (yashil). To\'q — tanlangan kun">'+WORD.map(function(k){var on=days&&days.indexOf(k)>=0;return '<i class="'+(on?'on':'')+(k===td?' td':'')+'">'+WDS[k]+'</i>';}).join('')+'</span>';}
function mhTable(M){
 var rows=filt(M.rows).sort(function(x,y){return (x.done-y.done)||((x.planHit===false)-(y.planHit===false))||mfy(x.name).localeCompare(mfy(y.name));});
 var h='<div class="tm-card" style="border-top-left-radius:0"><div style="overflow:auto"><table class="tm-t"><thead><tr><th>#</th><th>MFY</th><th>Grafik kunlari</th><th>Rejadagi texnika (raqami, rusumi)</th><th>Holat</th><th>Kim kirdi</th><th class="n">Kirish → chiqish</th><th class="n tm-hide-m">Turdi</th><th></th></tr></thead><tbody>';
 rows.forEach(function(r,i){
  var mine='',oth=[];if(r.vis){var seen={};r.vis.forEach(function(v){if(seen[v[0]])return;seen[v[0]]=1;var c=car(v[1]);if(r.plan.some(function(x){return x.id===v[0];}))mine+='<div><b>'+E(c.plate)+'</b> <span class="tm-mut">'+E(c.model)+'</span></div>';else oth.push(c.plate);});}
  var who=mine+(oth.length?'<div class="tm-mut" title="'+E(oth.join(', '))+'">'+(mine?'+ ':'')+'boshqa: '+E(oth.slice(0,2).join(', '))+(oth.length>2?' va yana '+(oth.length-2)+' ta':'')+'</div>':'');if(!who&&r.cnt)who='<span class="tm-mut">'+r.cnt+' ta kirish</span>';
  var st=r.done?(r.planHit===false?'<span class="tm-pill w" title="MFY ga boshqa mashina kirgan, grafikdagi mashina esa kirmagan">⚠ Rejadagi kirmadi, boshqasi kirdi</span>':'<span class="tm-pill ok">✅ Borildi</span>'):'<span class="tm-pill no">❌ Borilmadi</span>'+nextPlan(S.did,r.id);
  h+='<tr class="cl" data-mid="'+r.id+'"><td class="tm-mut">'+(i+1)+'</td><td><b>'+E(mfy(r.name))+'</b><div class="tm-mut">'+E(lat(r.coName))+'</div></td><td>'+daysCell(r.days)+'</td><td>'+r.plan.map(carCell).join('<br>')+'</td><td>'+st+'</td><td>'+(who||'<span class="tm-mut">—</span>')+'</td><td class="n">'+(r.first?hm(r.first)+' → '+hm(r.last):'—')+'</td><td class="n tm-hide-m">'+(r.dur?dur(r.dur):'—')+'</td><td><span class="tm-b" style="padding:5px 9px">🗺 Xarita</span></td></tr>';});
 if(!rows.length)h+='<tr><td colspan="9" style="text-align:center;padding:24px" class="tm-mut">Tanlangan filtr bo\'yicha MFY yo\'q</td></tr>';
 return h+'</tbody></table></div></div><div class="tm-mut" style="margin:6px 4px">«⚠ Rejadagi kirmadi, boshqasi kirdi» — MFY chegarasiga shu kuni kirgan mashinalar bor, lekin ish grafigida shu MFY ga biriktirilgan mashina kirmagan. «Boshqa» mashinalar ko\'pincha MFY ustidan o\'tib ketgan yoki boshqa MFY ga ketayotgan mashinalar bo\'ladi — aniq ko\'rish uchun MFY ni bosing (xarita, har mashina yo\'li va vaqti). «Grafik kunlari»: yashil — grafikdagi kunlar, to\'q — tanlangan kun.</div>';}
function cst(c,M){ /* v8.26: texnika holati — ok: chiqdi va rejadagi MFY lariga kirdi · part: chiqdi, MFY qolib ketdi · no: chiqmadi */
 if(!c.went)return 'no';var ms=c.miss;if(!c.done.length&&!c.miss.length&&M){var rd={};M.rows.forEach(function(r){rd[r.id]=r.done;});ms=c.plan.filter(function(id){return !rd[id];});}return ms.length?'part':'ok';}
var CST={ok:['ok','✅ Chiqdi va bordi'],part:['w','🟡 Chiqdi, MFY qolib ketdi'],no:['no','🔴 Chiqmadi']};
function carTable(M){
 var q=S.q;var cs=M.cars.filter(function(c){if(!c.plan.length)return false;if(S.dx&&c.coName!==S.dx)return false;if(S.flt==='no'&&c.went&&!c.miss.length)return false;if(S.flt==='yes'&&!c.went)return false;if(S.flt==='nw'&&c.went)return false;if(S.flt==='w'&&!c.went)return false;return !q||fz(nrm(c.plate+' '+c.plate.replace(/\s/g,'')+' '+c.model+' '+lat(c.coName)),nrm(q))>0;}).sort(function(x,y){return (x.went-y.went)||(y.miss.length-x.miss.length)||x.plate.localeCompare(y.plate);});
 var nm={};M.rows.forEach(function(r){nm[r.id]=mfy(r.name);});
 var h='<div class="tm-card" style="border-top-left-radius:0"><div style="overflow:auto"><table class="tm-t"><thead><tr><th>#</th><th>Raqami</th><th>Rusumi</th><th>DXSH</th><th>Ishga chiqdimi</th><th class="n">Reja MFY</th><th class="n">Bordi</th><th>Bormagan MFY lari</th><th class="n">Birinchi → oxirgi</th><th class="n tm-hide-m">Yurgan km</th><th title="Dasturdagi kunlik daftar va GPS poligon yozuvlari">Poligon (daftar / GPS)</th></tr></thead><tbody>';
 cs.forEach(function(c,i){h+='<tr><td class="tm-mut">'+(i+1)+'</td><td class="tm-car">'+E(c.plate)+'</td><td>'+E(rus(c))+'</td><td class="tm-mut">'+E(lat(c.coName))+'</td><td>'+(function(){var x=CST[cst(c,M)];return '<span class="tm-pill '+x[0]+'">'+x[1]+'</span>';})()+'</td><td class="n">'+c.plan.length+'</td><td class="n" style="color:#2e7d32;font-weight:700">'+c.done.length+'</td><td>'+(c.miss.length?c.miss.map(function(m){return '<span class="tm-pill no tm-mk" data-mfy="'+m+'" title="Bosing: MFY ochiladi — ko\'chalar, mashinalar, xarita" style="margin:1px">'+E(nm[m]||m)+' ›</span>';}).join(' '):'<span class="tm-mut">—</span>')+(c.extra.length?'<div class="tm-mut">+ rejadan tashqari: '+c.extra.length+' MFY</div>':'')+'</td><td class="n">'+(c.first?hm(c.first)+' → '+hm(c.last):'—')+'</td><td class="n tm-hide-m">'+(c.km?Math.round(c.km)+' km':'—')+'</td><td>'+polCell(c)+'</td></tr>';});
 if(!cs.length)h+='<tr><td colspan="11" style="text-align:center;padding:24px" class="tm-mut">Tanlangan filtr bo\'yicha texnika yo\'q</td></tr>';
 return h+'</tbody></table></div></div><div class="tm-mut" style="margin:6px 4px">«Ishga chiqdimi» — Toza Makon «Ishga chiqqanlik» hisoboti va GPS kirishlari bo\'yicha. «Bormagan MFY» — grafikda shu kunga belgilangan, lekin shu mashina kirmagan MFY. «Poligon» — shu dasturdagi kunlik daftar va GPS (poligon) yozuvlari: MFY lardan chiqindi olgan, lekin poligonga yozuvi yo\'q mashina ⚠ bilan belgilanadi.</div>';}
function extraTable(M){var h='<div class="tm-card" style="border-top-left-radius:0"><table class="tm-t"><thead><tr><th>MFY</th><th class="n">Kirishlar</th><th>Kim</th></tr></thead><tbody>';var V=S.vis[S.date+'|'+S.did]||{};
 M.extra.forEach(function(x){var who={};(V[x.id]||[]).forEach(function(v){who[car(v[1]).plate]=1;});h+='<tr class="cl" data-mid="'+x.id+'" data-ex="1"><td><b>'+E(mfy(x.name))+'</b></td><td class="n">'+x.n+'</td><td>'+Object.keys(who).map(E).join(', ')+'</td></tr>';});
 return h+'</tbody></table></div><div class="tm-mut" style="margin:6px 4px">Shu kuni grafikda reja yo\'q, lekin GPS kirishni qayd etgan MFY lar (masalan, shanba-yakshanba).</div>';}
function onBody(e){
 if(S.view==='ab'&&abClick(e))return;
 var ab=e.target.closest('[data-ab]');if(ab){var w=ab.dataset.ab;if(w==='root'){S.ab.t='';S.ab.m='';S.ab.k='';}else if(w==='t'){S.ab.m='';S.ab.k='';}else S.ab.k='';renderAb($('tmBody'));return;}
 var qx=e.target.closest('[data-qx]');if(qx){S.q='';$('tmQ').value='';render();return;}
 var g=e.target.closest('[data-go]');if(g){[].forEach.call($('tmVw').children,function(x){x.classList.toggle('on',x.dataset.v==='day');});if(g.dataset.go==='reg'){S.view='reg';S.did=null;S.dx='';$('tmDist').value='';go();}else{S.view='dist';S.dx='';render();}return;}
 var so=e.target.closest('[data-smid]');if(so){var sd=+so.dataset.sdid,sm=+so.dataset.smid;S.q='';$('tmQ').value='';if(S.view==='dist'&&S.did===sd){S.tab='all';setFlt('all');render();if(sm)openMfy(sm);return;}S.did=sd;S.view='dist';S.dx='';S.tab='all';setFlt('all');$('tmDist').value=sd;S.pendingMid=sm||0;go();return;}
 var rk=e.target.closest('[data-riskmap]');if(rk){riskMap();return;}
 var kk=e.target.closest('[data-k]');if(kk){var k=kk.dataset.k;
  if(k==='all'){setFlt('all');if(S.view==='dist'){S.tab='all';render();}return;}
  if(k==='plan'||k==='done'||k==='miss'){setFlt(k==='done'?'yes':k==='miss'?'no':'all');S.tab='mh';}
  else{setFlt(k==='went'?'w':k==='nowent'?'nw':'all');if(S.view==='reg'){var bad=null;if(k==='nowent'){var ms=regModels().sort(function(x,y){return y.nowent-x.nowent;});bad=ms[0]&&ms[0].nowent?ms[0].d.id:null;}if(!bad){render();return;}S.did=bad;S.view='dist';$('tmDist').value=bad;S.tab='car';go();return;}S.tab='car';}
  render();return;}
 var t=e.target.closest('[data-tab]');if(t){S.tab=t.dataset.tab;setFlt('all');render();return;} /* v8.24: varaq almashsa karta filtri tozalanadi */
 var dc=e.target.closest('[data-dxc]');if(dc){S.dx=S.dx===dc.dataset.dxc?'':dc.dataset.dxc;render();return;}
 var dr=e.target.closest('tr[data-did]');if(dr){S.did=+dr.dataset.did;S.view='dist';S.dx=dr.dataset.dx||'';$('tmDist').value=S.did;go();return;}
 var mk=e.target.closest('[data-mfy]');if(mk){openMfy(+mk.dataset.mfy);return;}   /* v8.31: jadvaldagi har MFY belgisi — MFY oynasi */
 var mr=e.target.closest('tr[data-mid]');if(mr){openMfy(+mr.dataset.mid);return;}}

/* ---------- MFY: xarita, hududlar, ko'chalar ---------- */
function closeDr(){$('tmDr').classList.remove('on');if(S.map){try{S.map.remove();}catch(e){}S.map=null;}}
function pip(pt,ring){var x=pt[0],y=pt[1],inside=false;for(var i=0,j=ring.length-1;i<ring.length;j=i++){var xi=ring[i][0],yi=ring[i][1],xj=ring[j][0],yj=ring[j][1];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/((yj-yi)||1e-12)+xi))inside=!inside;}return inside;}
function inMulti(pt,mp){return (mp||[]).some(function(poly){return poly&&poly[0]&&pip(pt,poly[0])&&!poly.slice(1).some(function(h){return pip(pt,h);});});}
function distM(a,b){var R=6371000,dLat=(b[1]-a[1])*Math.PI/180,dLon=(b[0]-a[0])*Math.PI/180,la=a[1]*Math.PI/180,lb=b[1]*Math.PI/180;var h=Math.sin(dLat/2)*Math.sin(dLat/2)+Math.cos(la)*Math.cos(lb)*Math.sin(dLon/2)*Math.sin(dLon/2);return 2*R*Math.asin(Math.sqrt(h));}
function segD(p,a,b){var k=Math.cos(p[1]*Math.PI/180)*111320,m=110540;var ax=(a[0]-p[0])*k,ay=(a[1]-p[1])*m,bx=(b[0]-p[0])*k,by=(b[1]-p[1])*m;var dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy,t=L?Math.max(0,Math.min(1,-(ax*dx+ay*dy)/L)):0;var x=ax+t*dx,y=ay+t*dy;return Math.sqrt(x*x+y*y);}
function normSt(s){s=lat(String(s||'')).toLowerCase().replace(/[ʻʼ'`’‘]/g,'').replace(/\b(kocha|kochasi|kucha|kuchasi|ko'cha|ko'chasi|tor kochasi|tor|berk|shox|shoh|shokh|street|ulitsa|ulica|prospekti?|prospekt|mavzesi|massivi|mkrn|mikrorayon|mfy|maxalla|mahalla)\b/g,' ').replace(/\d+-?/g,' ').replace(/[^a-z]+/g,' ').replace(/\s+/g,' ').trim();return s;}
function stKey(s){var w=normSt(s).split(' ').filter(function(x){return x.length>2;});w.sort(function(a,b){return b.length-a.length;});return w[0]||normSt(s);}
async function openMfy(mid){
 var M=distModel(S.did);if(!M)return;var r=M.rows.find(function(x){return x.id===mid;}),A=M.all.find(function(x){return x.id===mid;});var V=(S.vis[S.date+'|'+S.did]||{})[mid];
 if(!V&&A&&A.cnt>0){try{await loadVis(S.did,[mid]);}catch(e){}V=(S.vis[S.date+'|'+S.did]||{})[mid];}V=V||[];
 if(!r){r={id:mid,name:A?A.name:'MFY',plan:[],sched:A?A.cars:[],days:A?A.days:[],coName:A?A.coName:'',file:A?A.file:'',done:V.length>0,vis:V,first:'',last:''};}
 S.curMid=mid;await abLoad(M.name);S.mfyAb=abReady()?abRowsOf(M.name,r.name):null;var abs=S.mfyAb?abStat(M.name,r.name):null;
 var dr=$('tmDr'),w=$('tmDrw');dr.classList.add('on');
 w.innerHTML='<div class="tm-drh"><h2>🏘 '+E(mfy(r.name))+'</h2><span class="tm-mut" style="color:#b8c7d4">'+E(lat(M.name))+' · '+E(lat(r.coName))+' · '+dmy(S.date)+'</span><span class="sp"></span>'
 +(r.file?'<button class="tm-b" id="tmPdfV">📄 PDF grafik</button><button class="tm-b" id="tmPdfD">⬇ Yuklab olish</button>':'<span class="tm-mut" style="color:#b8c7d4">PDF grafik biriktirilmagan</span>')
 +'<button class="tm-b" id="tmLast">🕓 Oxirgi marta qachon kirdi</button><button class="tm-b" id="tmToPer">📅 Davr hisoboti</button><button class="tm-b" id="tmDrX">✖</button></div>'
 +'<div style="padding:12px 18px 0;display:flex;gap:8px;flex-wrap:wrap">'+(r.done?'<span class="tm-pill ok">✅ Borildi · '+(r.vis?r.vis.length:r.cnt)+' ta kirish</span>':'<span class="tm-pill no">❌ Borilmadi</span>')+' <span class="tm-pill n">Reja: '+(r.plan.length?r.plan.map(function(c){return E(c.plate);}).join(', '):'bu kun yo\'q')+'</span> <span class="tm-pill n" style="background:#fff">Grafik: '+daysCell(A?A.days:(r.days||[]))+'</span>'+(abs?' <span class="tm-pill n">👥 '+abs.n+' abonent · qarzdor '+abs.qp+'% ('+som(abs.qs)+' so\'m)</span>':'')+'<span id="tmLastR"></span></div>'
 +'<div class="tm-map" id="tmMap"></div><div class="tm-lg"><span><i style="background:#c62828"></i>MFY chegarasi</span><span><i style="background:#43a047"></i>Hudud — kirilgan</span><span><i style="background:#e53935;opacity:.55"></i>Hudud — kirilmagan</span><span><i style="background:#1565c0"></i>Mashina yo\'li (GPS, har mashina o\'z rangida)</span><span><i style="background:#2e7d32;border-radius:50%;width:10px"></i>kirdi</span><span><i style="background:#c62828;border-radius:50%;width:10px"></i>chiqdi</span><span><i style="background:#ff9800"></i>Ko\'cha — o\'tilgan (sinov)</span></div>'
 +'<div class="tm-card" style="margin:12px 16px"><h3>🚛 Texnikalar: reja va kirishlar</h3><div id="tmVis" class="tm-vis"></div></div><div class="tm-card" style="margin:12px 16px"><h3>🧭 Hududlar</h3><div id="tmHud" style="padding:10px 14px" class="tm-mut">⏳</div></div>'
 +'<div class="tm-card" style="margin:12px 16px"><h3>🛣 Ko\'chalar <span class="tm-mut">(sinov: Toza Makon ko\'chalari + OpenStreetMap chiziqlari + GPS yo\'li)</span><span class="sp"></span><div class="tm-seg" id="tmStF"><button data-f="all" class="on">Hammasi</button><button data-f="no" class="r">❌ O\'tilmagan</button><button data-f="yes" class="g">✅ O\'tilgan</button></div></h3><div id="tmSt" style="padding:10px 14px" class="tm-mut">⏳</div></div>';
 $('tmDrX').onclick=closeDr;
 $('tmToPer').onclick=function(){closeDr();S.per={did:S.did,mid:mid,st:'',from:shiftD(lastDay(),-29),to:lastDay(),res:null,out:''};setView('per');setTimeout(runPer,50);};
 $('tmLast').onclick=async function(){var b=this;b.disabled=true;b.textContent='⏳…';try{var to=lastDay(),j=await ck('mv'+mid+'l'+to,function(){return api('/tm/mvis?did='+S.did+'&mid='+mid+'&from='+shiftD(to,-119)+'&to='+to);});var v=(j.v||[])[(j.v||[]).length-1];
  $('tmLastR').innerHTML=v?' <span class="tm-pill ok">🕓 Oxirgi kirish: '+dmy(v[0])+' ('+WDUZ[dowOf(v[0])]+') '+hm(v[4])+'–'+hm(v[5])+' · '+E(car(v[2]).plate)+'</span>':' <span class="tm-pill no">120 kunda kirish yo\'q</span>';}catch(e){$('tmLastR').innerHTML=' <span class="tm-pill no">❌ '+E(e.message)+'</span>';}b.disabled=false;b.textContent='🕓 Oxirgi marta qachon kirdi';};
 if(r.file){$('tmPdfV').onclick=function(){pdfOpen(r.file,mfy(r.name),false);};$('tmPdfD').onclick=function(){pdfOpen(r.file,mfy(r.name),true);};}
 /* rejadagi barcha texnikalar + rejada yo'q, lekin kirganlar — har biri kirdi/kirmadi */
 var PAL=['#1565c0','#8e24aa','#00897b','#ef6c00','#3949ab','#c2185b','#00838f','#6d4c41'];
 var veh=[],vby={};function addV(id,num,planned,went){var o=vby[id];if(!o){var c=car(num);o=vby[id]={id:id,plate:c.plate,model:c.model,type:c.type,planned:false,went:went,vis:[],col:PAL[veh.length%PAL.length]};veh.push(o);}if(planned)o.planned=true;if(went!=null&&o.went==null)o.went=went;return o;}
 (r.plan||[]).forEach(function(c){addV(c.id,c.num,true,c.went);});
 (r.sched||[]).forEach(function(c){var o=addV(c.id,c.num,true,null);o.oday=c.days;});
 (V||[]).slice().sort(function(a,b){return String(a[3]).localeCompare(String(b[3]));}).forEach(function(v){addV(v[0],v[1],false,true).vis.push(v);});
 S.veh=veh;
 var vh='<table class="tm-t"><thead><tr><th>Mashina</th><th>Holat</th><th class="n">Kirdi → chiqdi</th><th class="n">Turdi</th><th class="n">km</th><th>Yo\'li</th></tr></thead><tbody>';
 veh.forEach(function(o){var d=0,km=0;o.vis.forEach(function(v){d+=v[5]||0;km+=+v[6]||0;});
  var st=o.oday&&!o.vis.length?'<span class="tm-mut">bu kun grafikda yo\'q ('+o.oday.map(function(k){return WDS[k];}).join(', ')+')</span>':o.vis.length?(o.planned?'<span class="tm-pill ok">✅ Kirdi</span>':'<span class="tm-pill w">⚠ Rejada yo\'q, kirdi</span>'):'<span class="tm-pill no">❌ Kirmadi</span>'+(o.went===false?'<div class="tm-mut">ishga chiqmagan</div>':(o.went?'<div class="tm-mut">ishga chiqqan, bu MFY ga kirmagan</div>':''));
  vh+='<tr><td><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:'+o.col+';margin-right:6px"></span><span class="tm-car" style="display:inline-block;vertical-align:top">'+E(o.plate)+'<small>'+E(rus(o))+(o.planned?'':' · rejada yo\'q')+'</small></span></td><td>'+st+'</td><td class="n">'+(o.vis.length?'<span class="tm-tms">'+o.vis.map(function(v,i){return '<i'+(i>=4?' class="x"':'')+'>'+hm(v[3])+'–'+hm(v[4])+'</i>';}).join('')+(o.vis.length>4?'<b class="tm-more" data-more="1">+'+(o.vis.length-4)+' ta</b>':'')+'</span>':'—')+'</td><td class="n" data-l="turdi">'+(d?dur(d):'—')+'</td><td class="n" data-l="km">'+(km?km.toFixed(1):'—')+'</td><td>'+(o.vis.length?'<label style="cursor:pointer;white-space:nowrap"><input type="checkbox" data-trk="'+o.id+'" checked> ko\'rsat</label>':'')+'</td></tr>';});
 if(!veh.length)vh+='<tr><td colspan="6" class="tm-mut" style="padding:16px;text-align:center">Bu kun uchun reja ham, GPS kirish ham yo\'q</td></tr>';
 $('tmVis').innerHTML=vh+'</tbody></table>';
 $('tmVis').onclick=function(e){var m=e.target.closest('[data-more]');if(!m)return;var w=m.parentNode;w.classList.toggle('all');m.textContent=w.classList.contains('all')?'yashirish':'+'+w.querySelectorAll('i.x').length+' ta';};
 $('tmVis').onchange=function(e){var x=e.target.closest('input[data-trk]');if(!x||!S.trkBy)return;var g=S.trkBy[x.dataset.trk];if(!g)return;if(x.checked)S.trkLayer.addLayer(g);else S.trkLayer.removeLayer(g);};
 try{
  await leaflet();
  var geo=await ck('geo'+mid,function(){return api('/tm/geo?mid='+mid);});
  var subs=await ck('sub'+S.did,function(){return api('/tm/sub?did='+S.did);});
  var mine=(subs.items||[]).filter(function(s){return s.m===mid;});
  var vv=(V||[]).slice(0,16);
  var tracks=await pool(vv,3,function(v){return v[7]?ck('tr'+v[7]+S.date+v[3],function(){return api('/tm/track?wid='+v[7]+'&from='+S.date+'T'+v[3]+'&to='+S.date+'T'+v[4]);}):Promise.resolve({p:[]});});
  var pts=[],trk=[];tracks.forEach(function(t,i){if(t&&t.p&&t.p.length){pts.push(t.p);var o=vby[vv[i][0]];trk.push({cid:vv[i][0],col:o?o.col:'#1565c0',p:t.p,tin:hm(vv[i][3]),plate:o?o.plate:''});}});
  var trNote='';tracks.forEach(function(t){if(t&&t.note&&!trNote)trNote=t.note;});S.trDiag={nv:vv.length,nw:vv.filter(function(v){return v[7];}).length,nt:pts.length,np:pts.reduce(function(a,l){return a+l.length;},0),f:pts.length?pts[0][0]:null,note:trNote,geo:geo&&geo.c};
  var noTrk=vv.length>0&&!pts.length;
  drawMap(geo,mine,trk);
  var hh='';mine.forEach(function(s){var hits=0;pts.forEach(function(line){for(var i=0;i<line.length;i++){var p=line[i];if(inMulti([p[1],p[0]],s.c))hits++;if(i&&inMulti([(p[1]+line[i-1][1])/2,(p[0]+line[i-1][0])/2],s.c))hits++;}});var ok=hits>=3;s.ok=ok;hh+='<div style="display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px solid #eef2f5"><span><b>'+E(lat(s.n))+'</b><div class="tm-mut">Me\'yor: oyiga '+(s.t||'—')+' qatnov · kamida '+(s.st||'—')+' to\'xtash · '+(s.mv?(s.mv>=300?Math.round(s.mv/60):s.mv):'—')+' daq</div></span>'+(ok?'<span class="tm-pill ok">✅ Kirilgan</span>':noTrk?'<span class="tm-pill w" title="'+E(trNote||'GPS izi olinmadi')+'">❔ tekshirilmadi (GPS izi yo\'q)</span>':'<span class="tm-pill no">❌ Kirilmagan</span>')+'</div>';});
  $('tmHud').innerHTML=hh||'<span class="tm-mut">Bu MFY hududlarga bo\'linmagan (Toza Makonda «Mahalla hududlari» yo\'q).</span>';
  if(S.map&&mine.length)S.hudLayer.eachLayer(function(l){var s=mine.find(function(x){return x.id===l.__sid;});if(s)l.setStyle({color:'#fff',weight:1.5,fillColor:s.ok?'#43a047':noTrk?'#9e9e9e':'#e53935',fillOpacity:s.ok?.45:.3});});
  streets(mid,geo,pts,noTrk?{n:vv.length,note:trNote}:null);
 }catch(e){console.error('tmMfy',e&&e.stack);$('tmHud').innerHTML='<span style="color:#c62828">❌ '+E(e.message)+'</span>';$('tmSt').innerHTML='';}
}
function drawMap(geo,subs,tracks){
 if(S.map){try{S.map.remove();}catch(e){}}
 var map=S.map=L.map('tmMap',{zoomControl:true,attributionControl:true}).setView([40.78,72.34],13);
 var sat=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'Esri'}),osm=L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'});
 var lbl=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,opacity:.85}),plc=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',{maxZoom:19});
 if(!DEMO()||window.__tmDemoTiles){sat.addTo(map);lbl.addTo(map);plc.addTo(map);L.control.layers({'Sun\'iy yo\'ldosh':sat,'Xarita':osm},{'Ko\'chalar va nomlar':lbl,'Joy nomlari':plc}).addTo(map);}
 var ll=function(mp){return (mp||[]).map(function(poly){return poly.map(function(rg){return rg.map(function(p){return [p[1],p[0]];});});});};
 var b=null;
 S.hudLayer=L.layerGroup().addTo(map);
 subs.forEach(function(s){var lyr=L.polygon(ll(s.c),{color:'#fff',weight:1.5,fillColor:'#9e9e9e',fillOpacity:.3});lyr.__sid=s.id;lyr.bindTooltip(lat(s.n),{permanent:subs.length<=8,direction:'center',className:'tm-hl'});S.hudLayer.addLayer(lyr);});
 if(geo&&geo.c){var g=L.polygon(ll(geo.c),{color:'#c62828',weight:3,fill:false}).addTo(map);b=g.getBounds();}
 S.trkLayer=L.layerGroup().addTo(map);
 S.trkBy={};
 tracks.forEach(function(t){var line=t.p;var g=S.trkBy[t.cid]=S.trkBy[t.cid]||L.layerGroup().addTo(S.trkLayer);
  L.polyline(line.map(function(p){return [p[0],p[1]];}),{color:'#fff',weight:7,opacity:.55}).addTo(g);
  var pl=L.polyline(line.map(function(p){return [p[0],p[1]];}),{color:t.col,weight:4,opacity:.95}).bindTooltip(t.plate+' · '+t.tin,{sticky:true}).addTo(g);if(!b)b=pl.getBounds();else b.extend(pl.getBounds());
  L.circleMarker([line[0][0],line[0][1]],{radius:6,color:'#fff',fillColor:'#2e7d32',fillOpacity:1,weight:2}).bindTooltip('Kirish '+t.tin).addTo(g);
  var e=line[line.length-1];L.circleMarker([e[0],e[1]],{radius:6,color:'#fff',fillColor:'#c62828',fillOpacity:1,weight:2}).addTo(g);});
 S.stLayer=L.layerGroup().addTo(map);
 if(b)map.fitBounds(b,{padding:[20,20]});else map.setView([40.78,72.34],13);
 setTimeout(function(){map.invalidateSize();},200);}
/* ko'cha qamrovi: ko'cha chizig'i har 20 m da nuqtalanadi, 25 m ichida GPS nuqtasi bor bo'laklar ulushi */
function grid(lines){ /* GPS yo'li bo'laklari (nuqtalar orasidagi chiziq) katakchalarga — siyrak nuqtada ham to'g'ri */
 var g={};lines.forEach(function(L){for(var i=1;i<L.length;i++){var a=L[i-1],b=L[i];if(distM(a,b)>1500)continue;var x0=Math.floor(Math.min(a[0],b[0])/0.0004),x1=Math.floor(Math.max(a[0],b[0])/0.0004),y0=Math.floor(Math.min(a[1],b[1])/0.0003),y1=Math.floor(Math.max(a[1],b[1])/0.0003);for(var x=x0;x<=x1;x++)for(var y=y0;y<=y1;y++)(g[x+':'+y]=g[x+':'+y]||[]).push([a,b]);}if(L.length===1){var k=Math.floor(L[0][0]/0.0004)+':'+Math.floor(L[0][1]/0.0003);(g[k]=g[k]||[]).push([L[0],L[0]]);}});return g;}
function near(p,g){var cx=Math.floor(p[0]/0.0004),cy=Math.floor(p[1]/0.0003);for(var i=-1;i<=1;i++)for(var j=-1;j<=1;j++){var a=g[(cx+i)+':'+(cy+j)];if(a)for(var k=0;k<a.length;k++)if(segD(p,a[k][0],a[k][1])<25)return true;}return false;}
function cover(line,g){var n=0,h=0;for(var i=1;i<line.length;i++){var a=line[i-1],b=line[i],L=distM(a,b),k=Math.max(1,Math.round(L/20));for(var j=(i===1?0:1);j<=k;j++){var p=[a[0]+(b[0]-a[0])*j/k,a[1]+(b[1]-a[1])*j/k];n++;if(near(p,g))h++;}}return [n,h];}
function coverIn(line,g,mp){ /* faqat MFY ichidagi qism: [nuqtalar, o'tilgan nuqtalar], har nuqta ~20 m */
 var n=0,h=0;for(var i=1;i<line.length;i++){var a=line[i-1],b=line[i],k=Math.max(1,Math.round(distM(a,b)/20));for(var j=(i===1?0:1);j<=k;j++){var p=[a[0]+(b[0]-a[0])*j/k,a[1]+(b[1]-a[1])*j/k];if(mp&&!inMulti(p,mp))continue;n++;if(near(p,g))h++;}}return [n,h];}
function stBotCell(s){var b=s.bot;if(!b)return s.ways.length?'<span class="tm-b" data-stl="'+E(s.k)+'" style="padding:4px 8px" title="Oxirgi 60 kunda mashina shu ko\'chadan qachon o\'tgan">🕓 Oxirgi</span>':'';
 if(!b.map||!s.ways.length)return '<span class="tm-mut">—</span>';if(s.hit&&!b.ok)return '<span class="tm-pill ok">✅ shu kuni</span>';if(b.ok)return '<span class="tm-pill ok">'+E(b.ok[0])+(b.ok[1]?' · '+E(b.ok[1]):'')+'</span>';
 if(b.st==='⚪'||b.st==='❔')return '<span class="tm-pill w" title="'+E(b.er||b.gps||'')+'">❔ tekshirilmadi (GPS izi yo\'q)'+(b.last?' · oxirgi '+dmy(b.last[0]):'')+'</span>';if(b.last)return '<span class="tm-pill w">🕓 '+dmy(b.last[0])+' '+E(b.last[1])+(b.last[2]?' · '+E(b.last[2]):'')+'</span>';return '<span class="tm-pill no">'+(b.partial?'oxirgi o\'tgan kun hali topilmadi ('+b.chk+' kun tekshirildi)':'30 kunda o\'tilmagan')+'</span>';}
async function stBotLoad(did,mid,date,list,done){try{var j=await ck('stl'+mid+date,function(){return api('/tm/stl?did='+did+'&mid='+mid+'&date='+date);});var M={};(j.s||[]).forEach(function(x){(x.n||[]).forEach(function(nn){var tk=stTok(nn),k=tk.length?tk.slice().sort().join(' '):nrm(nn);M[k]=x;});});
 list.plan=j.plan||null;list.forEach(function(s){var x=M[s.k];if(x)s.bot={map:x.map,st:x.st,gps:j.gps,er:j.er,ok:x.ok,last:x.last,partial:j.partial,chk:j.chk};});done();}catch(e){/* bot eski yoki xato — tugma qoladi */}}
async function streets(mid,geo,tracks,NT){
 var box=$('tmSt');var st={items:[]};try{st=await ck('st'+mid,function(){return api('/tm/streets?mid='+mid);});}catch(e){st={items:[],err:e.message};}
 var names={};(st.items||[]).forEach(function(s){var raw=String(s.n||'').replace(/\s+/g,' ').trim();if(!raw)return;var tk=stTok(raw),k=tk.length?tk.slice().sort().join(' '):nrm(raw);if(!k)return;(names[k]=names[k]||{k:k,n:[],ids:[]}).n.push(raw);names[k].ids.push(s.id);});
 var list=Object.keys(names).map(function(k){return names[k];});
 var mp=geo&&geo.c,ways=[];try{if(mp)ways=await osmWays(mp);}catch(e){ways=null;}
 var idx=grid(tracks.map(function(line){return line.map(function(p){return [p[1],p[0]];});}));
 /* 1) MFY ichidagi barcha yo'llar (nomli va nomsiz) — nom topilmasa ham ishonchli ko'rsatkich */
 var tot=[0,0];(ways||[]).forEach(function(w){var c=coverIn(w.g,idx,mp);w.cn=c[0];w.ch=c[1];w.hit=c[0]&&(c[1]/c[0]>=0.25||c[1]>=8);tot[0]+=c[0];tot[1]+=c[1];var f=cover(w.g,idx);w.an=f[0];w.ah=f[1];});
 /* 2) Toza Makon ko'chalari nomi bo'yicha */
 var used={};list.forEach(function(s){s.hit=false;s.m=0;s.sm=0;s.sh=0;s.ways=[];s.n.forEach(function(nn){matchStreet(nn,ways).forEach(function(w){if(s.ways.indexOf(w)<0)s.ways.push(w);});});
  s.ways.forEach(function(w){used[w.names.join('|')]=1;s.sm+=w.an;s.sh+=w.ah;s.m+=w.len;});s.cov=s.sm?Math.round(s.sh*100/s.sm):0;s.hit=s.cov>=25||s.sh>=8;
  var ar=abReady()&&S.mfyAb?S.mfyAb.filter(function(r){return stMatch(r[AF.ko2],s.n)||nrm(r[AF.ko2])===nrm(s.n[0]);}):null;s.ab=ar?ar.length:null;});
 /* xaritada nomi bor, lekin Toza Makon ro'yxatida yo'q ko'chalar */
 var other={};(ways||[]).forEach(function(w){if(!w.name||used[w.names.join('|')]||!w.cn)return;var k=stTok(w.name).sort().join(' ')||w.name;var o=other[k]=other[k]||{n:lat(w.name),cn:0,ch:0};o.cn+=w.cn;o.ch+=w.ch;});
 S.streets=list;
 if(S.map&&S.stLayer){S.stLayer.clearLayers();(ways||[]).forEach(function(w){if(!w.cn)return;L.polyline(w.g.map(function(p){return [p[1],p[0]];}),{color:w.hit?'#ff9800':'#ffffff',weight:w.hit?4:(w.name?2.2:1.4),opacity:w.hit?.95:.75,dashArray:w.hit?null:'4 4'}).bindTooltip((w.name?lat(w.name):'nomsiz yo\'l')+(w.hit?' — o\'tilgan':' — o\'tilmagan')).addTo(S.stLayer);});if(S.trkLayer)S.trkLayer.eachLayer(function(l){if(l.bringToFront)l.bringToFront();});}
 var km=function(n){return (n*20/1000).toFixed(1).replace('.',',');};
 var head=ways===null?'<div class="tm-pill w" style="white-space:normal">OpenStreetMap xarita serveri hozir javob bermadi — ko\'chalarni aniqlab bo\'lmadi. Birozdan keyin MFY ni qayta oching.</div>'
  :(tot[0]?'<div style="margin-bottom:8px;font-size:14px">🛣 <b>MFY ichidagi barcha yo\'llar: '+km(tot[0])+' km</b>, mashina o\'tgani <b style="color:#2e7d32">'+km(tot[1])+' km</b> — <b>'+Math.round(tot[1]*100/tot[0])+'%</b></div>':'<div class="tm-mut">OpenStreetMap xaritasida bu MFY ichida yo\'l chizilmagan.</div>');
 if(NT&&ways!==null)head='<div class="tm-pill w" style="white-space:normal;display:block;padding:8px 10px;margin-bottom:6px">✅ <b>MFY ga kirilgan ('+NT.n+' marta) — ko\'chalar hali tekshirilmadi.</b><br>❔ Sabab: '+E(NT.note||'Toza Makon GPS izini bermadi')+'</div>';
 var fl='all';var draw=function(){
  if(!list.length){box.innerHTML=head+'<div class="tm-mut" style="margin-top:6px">Toza Makon\'da bu MFY ga ko\'cha ro\'yxati biriktirilmagan.'+(st.err?' ('+E(st.err)+')':'')+'</div>';return;}
  var a=list.filter(function(s){return fl==='all'||(fl==='yes'?s.hit:(!s.hit));}).sort(function(x,y){return (x.hit-y.hit)||((!x.ways.length)-(!y.ways.length))||lat(x.n[0]).localeCompare(lat(y.n[0]));});
  var found=list.filter(function(s){return s.ways.length;}).length,hit=list.filter(function(s){return s.hit;}).length;
  var h=head+'<div style="margin:8px 0"><b>Toza Makon ko\'chalari: '+list.length+'</b> ta · xaritada nomi topildi <b>'+found+'</b> '+(NT?' · ❔ tekshirilmadi <b>'+found+'</b>':' · o\'tilgan <b style="color:#2e7d32">'+hit+'</b> · o\'tilmagan <b style="color:#c62828">'+(found-hit)+'</b>')+(list.length-found?' · nomi topilmadi <b>'+(list.length-found)+'</b>':'')+'</div>'+(list.plan?'<div style="margin:-2px 0 8px">📋 Grafik bo\'yicha: <b>'+E(list.plan.length?list.plan.join(', '):'bu kun grafikda yo\'q')+'</b> <span class="tm-mut">· ✅ grafikdagi mashina · 🔁 rejadan tashqari · ➕ grafikda bu kun yo\'q</span></div>':'')+'<table class="tm-t"><thead><tr><th>#</th><th>Ko\'cha (Toza Makon)</th><th>Xaritada</th><th>Holat</th>'+(S.mfyAb?'<th class="n">Abonent</th>':'')+'<th>Oxirgi o\'tgan <span class="tm-mut" style="font-weight:400">(bot)</span></th></tr></thead><tbody>';
  a.forEach(function(s,i){h+='<tr><td class="tm-mut">'+(i+1)+'</td><td><b>'+E(lat(s.n[0]))+'</b>'+(s.n.length>1?'<div class="tm-mut">'+s.n.slice(1,4).map(function(x){return E(lat(x));}).join(', ')+'</div>':'')+'</td><td>'+(s.ways.length?'<span class="tm-pill n">'+Math.round(s.m)+' m</span>':'<span class="tm-pill w" title="Bu nom OpenStreetMap xaritasida yo\'q">nomi xaritada yo\'q</span>')+'</td><td>'+(s.hit?'<span class="tm-pill ok">✅ O\'tilgan · '+s.cov+'%</span>':(s.ways.length?(NT?'<span class="tm-pill w">❔ tekshirilmadi</span>':'<span class="tm-pill no">❌ O\'tilmagan'+(s.cov?' · '+s.cov+'%':'')+'</span>'):'<span class="tm-pill n">alohida aniqlab bo\'lmaydi</span>'))+'</td>'+(S.mfyAb?'<td class="n">'+(s.ab||'—')+'</td>':'')+'<td>'+stBotCell(s)+'</td></tr>';});
  var ok2=Object.keys(other).map(function(k){return other[k];});if(ok2.length)h+='<tr><td colspan="6" style="background:#f4f7f9;font-weight:700">Xaritada bor, Toza Makon ro\'yxatida boshqacha yozilgan ko\'chalar ('+ok2.length+')</td></tr>'+ok2.sort(function(x,y){return x.n.localeCompare(y.n);}).map(function(o){var c=o.cn?Math.round(o.ch*100/o.cn):0;return '<tr><td class="tm-mut">·</td><td>'+E(o.n)+'</td><td><span class="tm-pill n">'+Math.round(o.cn*20)+' m</span></td><td>'+(c>=25||o.ch>=8?'<span class="tm-pill ok">✅ O\'tilgan · '+c+'%</span>':NT?'<span class="tm-pill w">❔ tekshirilmadi</span>':'<span class="tm-pill no">❌ O\'tilmagan'+(c?' · '+c+'%':'')+'</span>')+'</td><td colspan="2"></td></tr>';}).join('');
  box.innerHTML=h+'</tbody></table><div class="tm-mut" style="margin-top:6px">Ko\'chalar OpenStreetMap xaritasi bo\'yicha tekshiriladi: ko\'cha uzunligining kamida 25% ida mashina GPS yo\'li 25 m ichida bo\'lsa «o\'tilgan». «Nomi xaritada yo\'q» — Toza Makon\'dagi ko\'cha nomi OpenStreetMap\'da yozilmagan (qishloq ko\'chalari ko\'pincha nomsiz); bunday MFY da yuqoridagi «barcha yo\'llar» ko\'rsatkichiga va xaritaga qarang: to\'q sariq — o\'tilgan yo\'l, oq uzuq chiziq — o\'tilmagan.</div>';};
 /* v8.34: 🔧 Tekshiruv — GPS izi va ko'chalar hisobi (rasmga olib yuborish uchun) */
 (function(){var ob=document.getElementById('tmDiagW');if(ob)ob.remove();var bx=document.createElement('div');bx.id='tmDiagW';bx.style.margin='8px 0';bx.innerHTML='<button class="tm-b" id="tmDiagB" style="padding:5px 10px">🔧 Tekshiruv</button><pre id="tmDiag" style="display:none;white-space:pre-wrap;background:#f4f7f9;border:1px solid #d2dbe3;border-radius:8px;padding:8px;font-size:12px;margin-top:6px"></pre>';box.parentNode.insertBefore(bx,box.nextSibling);
  $('tmDiagB').onclick=function(){var D=S.trDiag||{},o=[],all=[];tracks.forEach(function(l){all=all.concat(l);});
   o.push('Dastur '+VER+' · MFY '+mid+' · '+S.date);
   o.push('Kirishlar: '+(D.nv||0)+' · GPS qurilma raqami borlari: '+(D.nw||0)+' · izi olingan: '+(D.nt||0)+' · nuqtalar: '+all.length);
   if(D.note)o.push('Toza Makon javobi: '+D.note);
   if(all.length){var f=all[0];o.push('1-nuqta: lat '+f[0]+', lon '+f[1]+(f[2]?' · vaqt '+new Date(f[2]*1000).toISOString().slice(11,19)+' UTC':''));
    var inn=0;all.forEach(function(p){if(D.geo&&inMulti([p[1],p[0]],D.geo))inn++;});o.push('MFY chegarasi ichidagi nuqtalar: '+inn+' / '+all.length+(inn?'':'  ← iz MFY dan tashqarida yoki lat/lon almashgan'));
    var best=1e9,bn='';(ways||[]).forEach(function(w){for(var i=0;i<all.length;i+=Math.max(1,Math.floor(all.length/300))){var p=[all[i][1],all[i][0]];for(var j=1;j<w.g.length;j++){var d=segD(p,w.g[j-1],w.g[j]);if(d<best){best=d;bn=w.name||'nomsiz yo\'l';}}}});
    o.push('Eng yaqin ko\'chagacha masofa: '+(best<1e9?Math.round(best)+' m ('+lat(bn)+')':'xaritada yo\'l yo\'q'));}
   else o.push('GPS izi yo\'q — ko\'chalar tekshirilmadi'+(D.nv?' (MFY ga kirilgan)':''));
   o.push('Xaritadagi yo\'llar: '+((ways||[]).length)+' ta · Toza Makon ko\'chalari: '+list.length+' · xaritada nomi topildi: '+list.filter(function(x){return x.ways.length;}).length);
   var pre=$('tmDiag');pre.textContent=o.join('\n');pre.style.display='block';};})();
 $('tmStF').onclick=function(e){var b=e.target.closest('button');if(!b)return;fl=b.dataset.f;[].forEach.call(this.children,function(x){x.classList.toggle('on',x===b);});draw();};draw();
 /* v8.29: har ko'cha — oxirgi o'tgan kun va mashina (bot bilan bir xil hisob, /tm/stl); bot eski bo'lsa — «🕓 Oxirgi» tugmasi qoladi */
 if(S.date<=lastDay()&&list.length){var sd=S.date,did0=S.did;stBotLoad(did0,mid,sd,list,function(){if(S.date===sd&&$('tmSt')===box)draw();});}
 box.onclick=async function(e){var x=e.target.closest('[data-stl]');if(!x)return;var s=list.find(function(y){return y.k===x.dataset.stl;});if(!s)return;x.textContent='⏳';
  try{var to=lastDay(),j=await ck('mv'+mid+'s'+to,function(){return api('/tm/mvis?did='+S.did+'&mid='+mid+'&from='+shiftD(to,-59)+'&to='+to);});var r=await lastStreet(j.v||[],s.ways,function(n,v){x.textContent='⏳ '+dmy(v[0]);});
   x.outerHTML=r.v?'<span class="tm-pill ok" title="'+E(car(r.v[2]).plate)+'">🕓 '+dmy(r.v[0])+' '+hm(r.v[4])+'</span>':'<span class="tm-pill no">60 kunda o\'tilmagan</span>';}catch(err){x.textContent='❌';x.title=err.message;}};}
async function osmWays(mp){
 var xs=[],ys=[];mp.forEach(function(poly){poly[0].forEach(function(p){xs.push(p[0]);ys.push(p[1]);});});
 var pad=0.0015,bb=[Math.min.apply(null,ys)-pad,Math.min.apply(null,xs)-pad,Math.max.apply(null,ys)+pad,Math.max.apply(null,xs)+pad].map(function(v){return v.toFixed(5);}).join(',');
 if(DEMO())return Promise.resolve(window.__tmDemoOsm(bb)).then(function(a){a.forEach(function(w){w.names=w.names||(w.name?[w.name]:[]);});return a;});
 var q='[out:json][timeout:25];way["highway"~"^(primary|secondary|tertiary|unclassified|residential|living_street|service|track|road|primary_link|secondary_link|tertiary_link)$"]('+bb+');out geom;',els=null;
 /* OpenStreetMap: bir nechta Overpass serveri, hammasi band bo'lsa — OSM asosiy API (kichik hudud uchun) */
 try{els=(await ovpQuery(q,null,25000)).filter(function(w){return w.geometry&&w.tags;});}catch(e){els=null;}   /* v8.35: umumiy so'rov — xato sahifani o'qiydi, serverlar navbat bilan */
 if(!els){var p=bb.split(',').map(Number);if((p[2]-p[0])*(p[3]-p[1])<0.004){var r2=await fetch('https://api.openstreetmap.org/api/0.6/map.json?bbox='+[p[1],p[0],p[3],p[2]].join(','));if(!r2.ok)throw new Error('OSM '+r2.status);var j2=await r2.json(),N={};j2.elements.forEach(function(e){if(e.type==='node')N[e.id]=e;});els=j2.elements.filter(function(e){return e.type==='way'&&e.tags&&/^(primary|secondary|tertiary|unclassified|residential|living_street|service|track|road)/.test(e.tags.highway||'');}).map(function(e){return {tags:e.tags,geometry:e.nodes.map(function(n){return N[n];}).filter(Boolean).map(function(n){return {lon:n.lon,lat:n.lat};})};});}else throw new Error('OSM band');}
 var NK=['name:uz','name:uz-Latn','name','name:uz-Cyrl','name:ru','alt_name','old_name','official_name','short_name','name:en','loc_name'];
 return els.map(function(w){var g=w.geometry.map(function(p){return [p.lon,p.lat];});var len=0;for(var i=1;i<g.length;i++)len+=distM(g[i-1],g[i]);var inside=g.some(function(p,i){return inMulti(p,mp)||(i>0&&inMulti([(p[0]+g[i-1][0])/2,(p[1]+g[i-1][1])/2],mp));})||g.some(function(p){return nearRing(p,mp,35);});
  var names=[];NK.forEach(function(k){var v=w.tags[k];if(v)String(v).split(';').forEach(function(x){x=x.trim();if(x&&names.indexOf(x)<0)names.push(x);});});
  return {name:names[0]||'',names:names,g:g,len:len,inside:inside};}).filter(function(w){return w.inside;});}
function nearRing(p,mp,m){for(var a=0;a<(mp||[]).length;a++){var rg=(mp[a]||[])[0]||[];for(var i=1;i<rg.length;i++)if(segD(p,rg[i-1],rg[i])<m)return true;}return false;}
async function pdfOpen(file,name,dl){
 try{msg('⏳ PDF olinmoqda…');var bl=await apiBlob('/tm/pdf?file='+encodeURIComponent(file));var u=URL.createObjectURL(new Blob([bl],{type:'application/pdf'}));
  if(dl){var a=document.createElement('a');a.href=u;a.download=(name||'grafik').replace(/[\\\/:*?"<>|]+/g,' ')+' — grafik.pdf';document.body.appendChild(a);a.click();a.remove();}
  else{var w=window.open(u,'_blank');if(!w){var a2=document.createElement('a');a2.href=u;a2.target='_blank';document.body.appendChild(a2);a2.click();a2.remove();}}
  setTimeout(function(){URL.revokeObjectURL(u);},120000);msg('');}catch(e){msg('❌ PDF: '+E(e.message),'err');}}

/* ---------- Excel ---------- */
async function excel(){
 try{await lib('xlsx');}catch(e){msg('❌ '+E(e.message),'err');return;}
 var wb=XLSX.utils.book_new();var day=dmy(S.date)+' ('+WDUZ[dowOf(S.date)]+')';
 var ms=S.view==='reg'?regModels():[distModel(S.did)].filter(Boolean);
 var a1=[['Tozamakon — kunlik nazorat',day],[],['Tuman / shahar','DXSH','Reja MFY','Borildi','Borilmadi','Bajarilish %','Texnika (reja)','Ishga chiqdi','Chiqdi va MFY lariga kirdi','Chiqdi, lekin MFY qolib ketdi','Chiqmadi']];
 ms.forEach(function(m){m.dx.forEach(function(o){var L=Object.keys(o.cars).map(function(i){return o.cars[i];}),n=function(k){return L.filter(function(c){return cst(c,m)===k;}).length;};a1.push([m.name,lat(o.name),o.plan,o.done,o.plan-o.done,pct(o.done,o.plan),L.length,o.went,n('ok'),n('part'),n('no')]);});});
 XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(a1),'Xulosa');
 var a2=[['Tuman','DXSH','MFY','Rejadagi texnika','Rusumi','Holat','Kim kirdi','Kirish','Chiqish']];
 ms.forEach(function(m){m.rows.forEach(function(r){var who=r.vis?Array.from(new Set(r.vis.map(function(v){return car(v[1]).plate;}))).join(', '):(r.cnt?r.cnt+' ta kirish':'');a2.push([m.name,lat(r.coName),mfy(r.name),r.plan.map(function(c){return c.plate;}).join(', '),r.plan.map(rus).join(', '),r.done?'Borildi':'Borilmadi',who,hm(r.first),hm(r.last)]);});});
 XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(a2),'Mahallalar');
 var a3=[['Tuman','DXSH','Raqami','Rusumi','Holat','Ishga chiqdi','Reja MFY','Bordi','Bormagan MFY','Birinchi','Oxirgi','km']];
 ms.forEach(function(m){var nm={};m.rows.forEach(function(r){nm[r.id]=mfy(r.name);});m.cars.filter(function(c){return c.plan.length;}).forEach(function(c){a3.push([m.name,lat(c.coName),c.plate,rus(c),CST[cst(c,m)][1].slice(2),c.went?'Ha':'Yo\'q',c.plan.length,c.done.length,c.miss.map(function(x){return nm[x]||x;}).join(', '),hm(c.first),hm(c.last),Math.round(c.km||0)]);});});
 XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(a3),'Texnikalar');
 XLSX.writeFile(wb,'Tozamakon '+(S.view==='reg'?'viloyat':ms[0]?ms[0].name:'')+' '+S.date+'.xlsx');}

/* ---------- chop etish / PDF (rahbar uchun maʼlumotnoma) ---------- */
function printDoc(){
 var ms=S.view==='reg'?regModels():[distModel(S.did)].filter(Boolean);if(!ms.length){msg('Avval maʼlumot yuklang','err');return;}
 var a={plan:0,done:0,pc:0,went:0};ms.forEach(function(m){a.plan+=m.plan;a.done+=m.done;a.pc+=m.pc;a.went+=m.went;});
 var title=S.view==='reg'?'Andijon viloyati':ms[0].name;
 var st='@page{size:A4;margin:14mm 12mm}body{font:11pt "Times New Roman",serif;color:#000}h1{font-size:14pt;text-align:center;margin:0 0 4px}h2{font-size:12pt;margin:14px 0 6px}.c{text-align:center}.m{color:#333;font-size:10pt}table{width:100%;border-collapse:collapse;margin:4px 0 10px;font-size:10pt}td,th{border:1px solid #444;padding:3px 5px;vertical-align:top}th{background:#eee}.n{text-align:right}.k{display:flex;gap:8px;margin:8px 0}.k div{flex:1;border:1px solid #444;padding:6px;text-align:center}.k b{display:block;font-size:15pt}.sig{margin-top:26px;display:flex;justify-content:space-between}';
 var h='<h1>MAʼLUMOTNOMA</h1><div class="c">'+E(title)+' bo\'yicha '+dmy(S.date)+' ('+WDUZ[dowOf(S.date)]+') kuni chiqindi olib chiqish ish grafigining GPS orqali bajarilishi</div><div class="c m">Manba: «Toza Makon» tizimi — ish grafigi va GPS kirish-chiqish maʼlumotlari</div>';
 h+='<div class="k"><div>Rejadagi MFY<b>'+a.plan+'</b></div><div>Borilgan<b>'+a.done+'</b></div><div>Borilmagan<b>'+(a.plan-a.done)+'</b></div><div>Bajarilish<b>'+pct(a.done,a.plan)+'%</b></div><div>Texnika (reja)<b>'+a.pc+'</b></div><div>Ishga chiqmagan<b>'+(a.pc-a.went)+'</b></div></div>';
 if(S.view==='reg'){h+='<h2>1. Tumanlar va DXSH lar kesimida</h2><table><tr><th>№</th><th>Tuman / shahar</th><th>DXSH</th><th>Reja</th><th>Borildi</th><th>Borilmadi</th><th>%</th><th>Texnika</th><th>Chiqmadi</th></tr>';var i=0;ms.slice().sort(function(x,y){return pct(x.done,x.plan)-pct(y.done,y.plan);}).forEach(function(m){m.dx.forEach(function(o){var cs=Object.keys(o.cars).length;h+='<tr><td class="n">'+(++i)+'</td><td>'+E(m.name)+'</td><td>'+E(lat(o.name))+'</td><td class="n">'+o.plan+'</td><td class="n">'+o.done+'</td><td class="n">'+(o.plan-o.done)+'</td><td class="n">'+pct(o.done,o.plan)+'%</td><td class="n">'+cs+'</td><td class="n">'+(cs-o.went)+'</td></tr>';});});h+='</table>';}
 var k=S.view==='reg'?2:1;
 ms.forEach(function(m){var miss=m.rows.filter(function(r){return !r.done;});if(!miss.length&&S.view==='reg')return;h+='<h2>'+(k++)+'. '+E(m.name)+': borilmagan MFY lar ('+miss.length+')</h2>';if(!miss.length){h+='<div class="m">Grafik bo\'yicha barcha MFY larga borilgan.</div>';return;}h+='<table><tr><th>№</th><th>MFY</th><th>DXSH</th><th>Rejadagi texnika (raqami, rusumi)</th></tr>';miss.forEach(function(r,i){h+='<tr><td class="n">'+(i+1)+'</td><td>'+E(mfy(r.name))+'</td><td>'+E(lat(r.coName))+'</td><td>'+r.plan.map(function(c){return E(c.plate+' — '+rus(c));}).join('<br>')+'</td></tr>';});h+='</table>';});
 ms.forEach(function(m){var no=m.cars.filter(function(c){return c.plan.length&&!c.went;});if(!no.length)return;h+='<h2>'+(k++)+'. '+E(m.name)+': ishga chiqmagan texnikalar ('+no.length+')</h2><table><tr><th>№</th><th>Raqami</th><th>Rusumi</th><th>DXSH</th><th>Rejadagi MFY soni</th></tr>';no.forEach(function(c,i){h+='<tr><td class="n">'+(i+1)+'</td><td>'+E(c.plate)+'</td><td>'+E(rus(c))+'</td><td>'+E(lat(c.coName))+'</td><td class="n">'+c.plan.length+'</td></tr>';});h+='</table>';});
 h+='<div class="sig"><span>Tayyorladi: ______________________</span><span>Imzo: ____________</span></div>';if(DEMO())h='<div class="c" style="color:#b00;font-weight:bold;border:2px solid #b00;padding:4px;margin-bottom:8px">SINOV MAʼLUMOTI — namuna uchun to\'qilgan raqamlar</div>'+h;
 var f=document.createElement('iframe');f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';document.body.appendChild(f);
 var d=f.contentWindow.document;d.open();d.write('<!doctype html><html><head><meta charset="utf-8"><title>Tozamakon '+E(title)+' '+S.date+'</title><style>'+st+'</style></head><body>'+h+'</body></html>');d.close();
 setTimeout(function(){try{f.contentWindow.focus();f.contentWindow.print();}catch(e){}setTimeout(function(){f.remove();},60000);},400);}

/* ---------- Telegram ---------- */
function modal(title,body,btns){ /* oyna: btns=[[matn,klass,fn]] — oq fon majburiy (sayt mavzusi shaffof qilmasin) */
 var o=document.createElement('div');o.className='tm-ov';o.innerHTML='<div class="tm-mdl"><div class="tm-mh">'+title+'</div><div class="tm-mb">'+body+'</div><div class="tm-mf"></div></div>';
 var f=o.querySelector('.tm-mf');(btns||[]).concat([['Yopish','',function(){o.remove();}]]).forEach(function(b){var x=document.createElement('button');x.className='tm-b '+(b[1]||'');x.style.border='1px solid #d2dbe3';x.textContent=b[0];x.onclick=function(){b[2](o,x);};f.appendChild(x);});
 o.addEventListener('click',function(e){if(e.target===o)o.remove();});document.body.appendChild(o);return o;}
function hint(m){return /login|parol|TOZA_|kirib bo'lmadi|ruxsat berilmadi/i.test(m)?m+' — ⚙ → «Ulanishni tekshirish»':m;}
function tgSend(){
 if(!owner()){msg('Telegramga faqat administrator yuboradi','err');return;}
 var reg=S.view==='reg',nm=reg?'Barcha 16 tuman / shahar':((distModel(S.did)||{}).name||'');
 modal('📣 Telegramga yuborish — '+dmy(S.date),'<div style="margin-bottom:10px"><b>'+E(nm)+'</b></div>'
  +'<label style="display:block;margin:8px 0"><input type="checkbox" id="tmTgG" checked> Tozamakon guruhiga — '+(reg?'har tuman o\'z mavzusiga':'shu tuman mavzusiga')+' (batafsil jadval)</label>'
  +'<label style="display:block;margin:8px 0"><input type="checkbox" id="tmTgO" checked> Menga — bot chatiga (boshqa hisobotlar keladigan joy)'+(reg?': viloyat yakuni':': tuman jadvali')+'</label>'
  +'<div class="tm-mut" style="margin-top:8px">Bir kun uchun guruhga bir marta tushadi; qayta yuborilmaydi.</div><div id="tmTgR" style="margin-top:10px;font-weight:700"></div>',
  [['📣 Yuborish','p',async function(o,btn){
   var g=$('tmTgG').checked,ow=$('tmTgO').checked,out=$('tmTgR');if(!g&&!ow){out.textContent='Hech narsa tanlanmagan';return;}
   var ms0=reg?regModels():[distModel(S.did)].filter(Boolean),pl0=0,dn0=0,wn0=0;ms0.forEach(function(m){pl0+=m.plan;dn0+=m.done;wn0+=m.went;});if(pl0&&!dn0&&!wn0){out.textContent='⚠ Bu kun uchun kirishlar ham, ishga chiqqanlik ham 0 — maʼlumot hali tayyor emas. Yuborilmadi.';return;}
   btn.disabled=true;var dids=reg?(S.meta.districts||[]).map(function(d){return d.id;}):[S.did],ok=0,bad=[];
   for(var i=0;i<dids.length;i++){out.textContent='⏳ '+(i+1)+'/'+dids.length;try{var r=await api('/tm/tg',{method:'POST',body:{did:dids[i],date:S.date,grp:g,own:!reg&&ow}});if(r.sent)ok++;if(r.info)bad.push(r.info);}catch(e){bad.push(hint(e.message));}}
   var own='';if(reg&&ow){try{var s2=await api('/tm/sum',{method:'POST',body:{date:S.date}});own=s2.sent?' · viloyat yakuni sizga yuborildi':' · '+(s2.info||'');}catch(e){own=' · '+hint(e.message);}}
   out.innerHTML=(g?'Guruhlarga: '+ok+' ta':'')+E(own)+(bad.length?'<div class="tm-mut" style="font-weight:600;margin-top:6px">'+bad.map(E).join('<br>')+'</div>':'');btn.disabled=false;}]]);}
/* ---------- v8.24: qidiruv (butun viloyat, filtrlarsiz) ---------- */
function searchCard(){
 var q=nrm(S.q),out=[],cars=[];
 (S.meta.districts||[]).forEach(function(d){var tn=lat(d.name),cn={};(d.companies||[]).forEach(function(c){cn[c.id]=c.name;});
  (d.mh||[]).forEach(function(m){var sc=fz(nrm(m[1]),q);if(!sc&&fz(nrm(m[3]||cn[m[2]]||''),q)>=3)sc=1;if(sc)out.push({sc:sc,did:d.id,mid:m[0],t:tn,n:mfy(m[1]),dx:lat(m[3]||cn[m[2]]||'')});});
  var D=S.dist[S.date+'|'+d.id];if(D){var seen={};(D.cars||[]).forEach(function(a){var c=car(a[1]);if(seen[a[0]])return;seen[a[0]]=1;if(fz(nrm(c.plate+' '+c.plate.replace(/\s/g,'')+' '+c.model),q))cars.push({did:d.id,t:tn,c:c,went:a[3]>0,co:cn[a[2]]||''});});
   Object.keys(D.plan||{}).forEach(function(mid){Object.keys(D.plan[mid]).forEach(function(k){D.plan[mid][k].forEach(function(p){if(seen[p[0]])return;var c=car(p[1]);if(fz(nrm(c.plate+' '+c.plate.replace(/\s/g,'')+' '+c.model),q)){seen[p[0]]=1;cars.push({did:d.id,t:tn,c:c,went:null,co:cn[p[2]]||''});}});});});}});
 out.sort(function(a,b){return b.sc-a.sc||a.n.localeCompare(b.n);});
 var h='<div class="tm-card tm-sr"><h3>🔎 Qidiruv: «'+E(S.q)+'» <span class="tm-mut">— butun viloyat, filtrlarsiz</span><span class="sp"></span><span class="tm-b" data-qx="1" style="padding:5px 10px">✖ Tozalash</span></h3>';
 if(!out.length&&!cars.length)return h+'<div style="padding:14px" class="tm-mut">Hech narsa topilmadi. Nomning bir qismini yozing (masalan «yuksal»), harf xatolari va o\'/ö, sh/ş, h/x farqi hisobga olinadi.</div></div>';
 h+='<div style="overflow:auto;max-height:420px"><table class="tm-t"><thead><tr><th>#</th><th>MFY / mashina</th><th>Tuman / shahar</th><th>DXSH</th><th></th></tr></thead><tbody>';
 out.slice(0,60).forEach(function(x,i){h+='<tr class="cl" data-smid="'+x.mid+'" data-sdid="'+x.did+'"><td class="tm-mut">'+(i+1)+'</td><td><b>🏘 '+E(x.n)+'</b>'+(x.sc<3?' <span class="tm-mut">(o\'xshash)</span>':'')+'</td><td>'+E(x.t)+'</td><td class="tm-mut">'+E(x.dx)+'</td><td><span class="tm-b" style="padding:5px 9px">Ochish ›</span></td></tr>';});
 cars.slice(0,30).forEach(function(x){h+='<tr class="cl" data-smid="0" data-sdid="'+x.did+'"><td class="tm-mut">🚛</td><td><span class="tm-car">'+E(x.c.plate)+'<small>'+E(rus(x.c))+'</small></span></td><td>'+E(x.t)+'</td><td class="tm-mut">'+E(lat(x.co))+'</td><td>'+(x.went==null?'':x.went?'<span class="tm-pill ok">🟢 ishga chiqqan</span>':'<span class="tm-pill no">🔴 chiqmagan</span>')+'</td></tr>';});
 return h+'</tbody></table></div>'+(out.length>60?'<div class="tm-mut" style="padding:6px 14px">Yana '+(out.length-60)+' ta — so\'zni aniqroq yozing.</div>':'')+'</div>';}

/* ---------- v8.24: tumandagi barcha MFY ---------- */
function allTable(M){
 var q=nrm(S.q),rows=M.all.filter(function(r){if(S.dx&&r.coName!==S.dx)return false;if(S.flt==='yes'&&!r.cnt)return false;if(S.flt==='no'&&!(r.today&&!r.cnt))return false;return !q||fz(nrm(r.name+' '+r.coName+' '+r.cars.map(function(c){return c.plate+' '+c.plate.replace(/\s/g,'');}).join(' ')),q)>0;})
  .sort(function(a,b){return mfy(a.name).localeCompare(mfy(b.name));});
 var ab=abReady()&&AB.cur===abT(M.name);if(abReady()&&!ab&&abFile(abT(M.name))&&!S.abL){S.abL=1;abLoad(M.name).then(function(){S.abL=0;render();});}var noG=M.all.filter(function(r){return !r.days.length;}).length;
 var h='<div class="tm-card" style="border-top-left-radius:0"><div style="padding:10px 14px" class="tm-mut">Tumandagi barcha <b>'+M.all.length+'</b> MFY (Toza Makon ro\'yxati): ish grafigi kunlari, biriktirilgan DXSH va mashinalar, tanlangan kun holati.'+(noG?' <span class="tm-pill w">⚠ '+noG+' ta MFY ga grafik kiritilmagan</span>':'')+'</div><div style="overflow:auto"><table class="tm-t"><thead><tr><th>#</th><th>MFY</th><th>Grafik kunlari</th><th>Mashinalar (grafik bo\'yicha)</th><th>'+dmy(S.date)+'</th>'+(ab?'<th class="n">Abonent</th><th class="n">Qarzdor</th>':'')+'<th></th></tr></thead><tbody>';
 rows.forEach(function(r,i){var st=r.today?(r.cnt?'<span class="tm-pill ok">✅ Rejada, borildi</span>':'<span class="tm-pill no">❌ Rejada, borilmadi</span>'):(r.cnt?'<span class="tm-pill n" style="background:#e3edfb;color:#1d4f91">➕ Rejadan tashqari kirdi</span>':(r.days.length?'<span class="tm-mut">bu kun reja yo\'q</span>':'<span class="tm-pill w">grafik yo\'q</span>'));
  var cs=r.cars.map(function(c){return '<div><b>'+E(c.plate)+'</b> <span class="tm-mut">'+E(c.model)+' · '+c.days.map(function(k){return WDS[k];}).join(', ')+'</span></div>';}).join('');
  var a=ab?abStat(M.name,r.name):null;
  h+='<tr class="cl" data-mid="'+r.id+'"><td class="tm-mut">'+(i+1)+'</td><td><b>'+E(mfy(r.name))+'</b><div class="tm-mut">'+E(lat(r.coName))+'</div></td><td>'+daysCell(r.days)+'</td><td>'+(cs||'<span class="tm-mut">—</span>')+'</td><td>'+st+(r.cnt?' <span class="tm-mut">'+r.cnt+' kirish</span>':'')+'</td>'+(ab?'<td class="n">'+(a?a.n:'—')+'</td><td class="n">'+(a?'<b style="color:'+(a.qp>=50?'#c62828':a.qp>=25?'#8a5a00':'#2e7d32')+'">'+a.qp+'%</b>':'—')+'</td>':'')+'<td><span class="tm-b" style="padding:5px 9px">🗺</span></td></tr>';});
 if(!rows.length)h+='<tr><td colspan="8" style="text-align:center;padding:24px" class="tm-mut">Tanlangan filtr bo\'yicha MFY yo\'q</td></tr>';
 return h+'</tbody></table></div></div><div class="tm-mut" style="margin:6px 4px">Filtr: «Borilganlar» — shu kuni kirish bo\'lgan MFY lar; «Borilmaganlar» — shu kuni rejada bo\'lib, kirilmagan MFY lar.'+(ab?' Abonent va qarzdorlik — siz yuklagan Toza Makon Excel faylidan.':'')+'</div>';}

/* ---------- v8.24: DXSH mashinalari — kim qaysi MFY ga biriktirilgan, bugun qayerga kirdi ---------- */
function dxmTable(M){
 var V=S.vis[S.date+'|'+S.did]||{},nm={};M.all.forEach(function(r){nm[r.id]=mfy(r.name);});
 var by={},cn={};(M.d.companies||[]).forEach(function(c){cn[c.id]=c.name;});
 function get(id,num,co){var k=cn[co]||'DXSH aniqlanmagan',g=by[k]=by[k]||{name:k,cars:{}};var c=g.cars[id];if(!c){var p=car(num);c=g.cars[id]={id:id,plate:p.plate,model:p.model,type:p.type,days:{},went:null,km:0,vis:{},ex:{}};}return c;}
 Object.keys(M.D.plan||{}).forEach(function(mid){var P=M.D.plan[mid];Object.keys(P).forEach(function(k){P[k].forEach(function(p){var c=get(p[0],p[1],p[2]);(c.days[k]=c.days[k]||[]).push(+mid);});});});
 (M.D.cars||[]).forEach(function(a){var c=get(a[0],a[1],a[2]);c.went=a[3]>0;c.km=a[4]||0;});
 var dw=WD[dowOf(S.date)];
 Object.keys(V).forEach(function(mid){(V[mid]||[]).forEach(function(v){var c=null;Object.keys(by).forEach(function(k){if(by[k].cars[v[0]])c=by[k].cars[v[0]];});if(!c)c=get(v[0],v[1],v[2]);c.vis[mid]=(c.vis[mid]||0)+1;if(c.went==null)c.went=true;});});
 var q=nrm(S.q),gs=Object.keys(by).map(function(k){return by[k];}).filter(function(g){return !S.dx||g.name===S.dx;}).sort(function(a,b){return lat(a.name).localeCompare(lat(b.name));});
 var h='';
 gs.forEach(function(g){var cs=Object.keys(g.cars).map(function(i){return g.cars[i];}).filter(function(c){if(S.flt==='no'&&c.went!==false)return false;if(S.flt==='yes'&&!c.went)return false;return !q||fz(nrm(c.plate+' '+c.plate.replace(/\s/g,'')+' '+c.model),q);}).sort(function(a,b){return a.plate.localeCompare(b.plate);});
  if(!cs.length)return;
  h+='<div class="tm-card"><h3>🏢 '+E(lat(g.name))+' <span class="tm-mut">— '+cs.length+' ta mashina</span></h3><div style="overflow:auto"><table class="tm-t"><thead><tr><th>Mashina</th><th>Grafik: kunlar bo\'yicha MFY soni</th><th>'+dmy(S.date)+': reja</th><th>Kirgan MFY lar</th><th>Ishga</th><th class="n">km</th><th>Poligon</th></tr></thead><tbody>';
  cs.forEach(function(c){var plan=(c.days[dw]||[]),vm=Object.keys(c.vis).map(Number),miss=plan.filter(function(m){return vm.indexOf(m)<0;}),ext=vm.filter(function(m){return plan.indexOf(m)<0;});
   var grid='<span class="tm-days">'+WORD.map(function(k){var n=(c.days[k]||[]).length;return '<i class="'+(n?'on':'')+(k===dw?' td':'')+'" title="'+E(WDUZ[WD.indexOf(k)]+': '+(c.days[k]||[]).map(function(m){return nm[m]||m;}).join(', '))+'">'+(n||WDS[k])+'</i>';}).join('')+'</span>';
   h+='<tr><td><span class="tm-car">'+E(c.plate)+'<small>'+E(rus(c))+'</small></span></td><td>'+grid+'</td><td>'+(plan.length?plan.length+' MFY'+(miss.length?'<div class="tm-mut" style="color:#c62828">bormagan: '+miss.map(function(m){return '<span class="tm-mk" data-mfy="'+m+'" style="text-decoration:underline">'+E(nm[m]||m)+'</span>';}).join(', ')+'</div>':' <span class="tm-pill ok">hammasiga bordi</span>'):'<span class="tm-mut">reja yo\'q</span>')+'</td><td>'+(vm.length?vm.filter(function(m){return plan.indexOf(m)>=0;}).map(function(m){return '<span class="tm-pill ok tm-mk" data-mfy="'+m+'" style="margin:1px">'+E(nm[m]||m)+' ›</span>';}).join(' ')+(ext.length?' '+ext.map(function(m){return '<span class="tm-pill n tm-mk" data-mfy="'+m+'" style="margin:1px;background:#e3edfb;color:#1d4f91" title="Rejada yo\'q — bosing: MFY ochiladi">➕ '+E(nm[m]||('MFY #'+m))+' ›</span>';}).join(' '):''):'<span class="tm-mut">—</span>')+'</td><td>'+(c.went==null?'<span class="tm-mut">—</span>':c.went?'<span class="tm-pill ok">🟢</span>':'<span class="tm-pill no">🔴 chiqmagan</span>')+'</td><td class="n">'+(c.km?Math.round(c.km):'—')+'</td><td>'+polCell({plate:c.plate,went:c.went,vis:vm.length})+'</td></tr>';});
  h+='</tbody></table></div></div>';});
 return (h||'<div class="tm-card" style="padding:24px;text-align:center;color:#6a7a88">Mashina topilmadi</div>')+'<div class="tm-mut" style="margin:6px 4px">«Grafik» ustunida har kun nechta MFY ga biriktirilgani (sichqonchani olib boring — MFY nomlari). To\'q katak — tanlangan kun. ➕ — rejada yo\'q, lekin kirgan MFY.</div>';}

/* ---------- v8.24: poligon — shu dasturdagi kunlik daftar va GPS yozuvlari ---------- */
function polOf(plate,date){
 try{if(typeof DB==='undefined'||!DB)return null;var vk=typeof vkey==='function'?vkey:function(p){return String(p||'').replace(/[^0-9A-Z]/gi,'').toUpperCase();};var key=vk(plate);if(!key)return null;
  var eq=function(p){try{return vk(p)===key;}catch(e){return false;}},j=0,g=0,v=0,has=false;
  var J=(DB.journal||{})[date];if(J){has=true;Object.keys(J).forEach(function(d){(J[d]||[]).forEach(function(r){if(r&&eq(r.plate))j++;});});}
  var G=(DB.gps||{})[date];if(G&&G.length){has=true;G.forEach(function(r){if(r&&eq(r.plate))g++;});}
  Object.keys(DB.visits||{}).forEach(function(d){(DB.visits[d]||[]).forEach(function(r){if(r&&r.tin&&r.tin.date===date){has=true;if(eq(r.plate))v++;}});});
  return has?{j:j,g:Math.max(g,v)}:{none:1};}catch(e){return null;}}
function polCell(c){var p=polOf(c.plate,S.date);if(!p)return '<span class="tm-mut">—</span>';if(p.none)return '<span class="tm-mut" title="Dasturda bu kun uchun kunlik daftar va GPS fayli yo\'q">maʼlumot yo\'q</span>';
 var t=p.j+' / '+p.g;if(!p.j&&!p.g)return (c.went&&(c.vis||c.done&&c.done.length))?'<span class="tm-pill w" title="MFY larga kirgan, lekin poligonga yozuvi yo\'q">⚠ 0 / 0</span>':'<span class="tm-mut">0 / 0</span>';
 return '<span class="tm-pill ok" title="Kunlik daftar / GPS poligon">'+t+'</span>';}

/* ---------- v8.24: xavf — oxirgi 7 kunda eng ko'p borilmagan MFY lar ---------- */
function rangeChunks(from,to,n){var out=[],a=from;while(a<=to){var b=shiftD(a,n-1);if(b>to)b=to;out.push([a,b]);a=shiftD(b,1);}return out;}
function dayList(from,to){var o=[];for(var d=from;d<=to&&o.length<400;d=shiftD(d,1))o.push(d);return o;}
async function loadRange(did,from,to,cb){ /* /tm/range bo'laklab (31 kundan), natija birlashtiriladi */
 var ch=rangeChunks(from,to,31),R={plan:{},pname:{},files:{},mv:{},hist:{},err:[]};
 for(var i=0;i<ch.length;i++){if(cb)cb(i+1,ch.length);var k='rg'+did+ch[i][0]+ch[i][1];var j=await ck(k,function(){return api('/tm/range?did='+did+'&from='+ch[i][0]+'&to='+ch[i][1]);});
  R.plan=j.plan||R.plan;R.pname=j.pname||R.pname;R.files=j.files||R.files;Object.assign(R.mv,j.mv||{});Object.assign(R.hist,j.hist||{});R.err=R.err.concat(j.err||[]);}
 return R;}
function planned(R,mid,day){if(R.hist[day])return R.hist[day].indexOf(+mid)>=0;return (((R.plan||{})[mid]||{})[WD[dowOf(day)]]||[]).length>0;}
function riskCalc(R,days,ids){var o={};ids.forEach(function(mid){var x={pl:0,ok:0,miss:0,ex:0,last:''};days.forEach(function(d){var p=planned(R,mid,d),e=((R.mv[d]||{})[mid]||0)>0;if(p){x.pl++;if(e)x.ok++;else x.miss++;}else if(e)x.ex++;if(e)x.last=d;});o[mid]=x;});return o;}
function riskTable(M){
 var to=S.date,from=shiftD(to,-6),k=S.did+'|'+to;var R=(S.risk||{})[k];
 if(!R){S.risk=S.risk||{};if(!S.riskBusy){S.riskBusy=1;loadRange(S.did,from<'2025-01-10'?'2025-01-10':from,to).then(function(r){S.risk[k]=r;}).catch(function(e){S.risk[k]={err:e.message};}).then(function(){S.riskBusy=0;if(S.tab==='risk')render();});}
  return '<div class="tm-card" style="padding:30px;text-align:center;color:#6a7a88">⏳ '+dmy(from)+' — '+dmy(to)+' kunlari olinmoqda…</div>';}
 if(R.err&&!R.mv)return '<div class="tm-card" style="padding:20px;color:#c62828">❌ '+E(R.err)+'</div>';
 var days=dayList(from,to),ids=M.all.map(function(r){return r.id;}),X=riskCalc(R,days,ids),nm={},co={};M.all.forEach(function(r){nm[r.id]=r;});
 var rows=ids.filter(function(id){return X[id].pl;}).filter(function(id){return !S.dx||nm[id].coName===S.dx;}).sort(function(a,b){return X[b].miss-X[a].miss||pct(X[a].ok,X[a].pl)-pct(X[b].ok,X[b].pl);});
 if(S.flt==='no')rows=rows.filter(function(id){return X[id].miss;});if(S.flt==='yes')rows=rows.filter(function(id){return !X[id].miss;});
 var red=rows.filter(function(id){return X[id].miss>=2;}).length,org=rows.filter(function(id){return X[id].miss===1;}).length;
 var h='<div class="tm-card" style="border-top-left-radius:0"><h3>🔥 Xavf: '+dmy(from)+' — '+dmy(to)+' <span class="tm-mut">— grafik bo\'yicha borilmagan kunlar soni</span><span class="sp"></span><span class="tm-b p" data-riskmap="1">🗺 Xaritada ko\'rsatish</span></h3>'
  +'<div style="padding:8px 14px;display:flex;gap:8px;flex-wrap:wrap"><span class="tm-pill no">🔴 2 va ko\'p marta: '+red+'</span><span class="tm-pill w">🟠 1 marta: '+org+'</span><span class="tm-pill ok">🟢 hammasiga borilgan: '+(rows.length-red-org)+'</span></div><div id="tmRiskMap"></div>'
  +'<div style="overflow:auto"><table class="tm-t"><thead><tr><th>#</th><th>MFY</th><th>Kunlar</th><th class="n">Rejada</th><th class="n">Borildi</th><th class="n">Borilmadi</th><th class="n">%</th><th>Oxirgi kirish</th></tr></thead><tbody>';
 rows.forEach(function(id,i){var x=X[id],r=nm[id],cells=days.map(function(d){var p=planned(R,id,d),e=((R.mv[d]||{})[id]||0)>0;return '<i class="'+(p?(e?'g':'r'):(e?'b':''))+'" title="'+dmy(d)+(p?(e?' — borildi':' — borilmadi'):(e?' — rejadan tashqari kirdi':' — reja yo\'q'))+'"></i>';}).join('');
  h+='<tr class="cl" data-mid="'+id+'"><td class="tm-mut">'+(i+1)+'</td><td><b>'+(x.miss>=2?'🔴 ':x.miss?'🟠 ':'🟢 ')+E(mfy(r.name))+'</b><div class="tm-mut">'+E(lat(r.coName))+'</div></td><td><span class="tm-cells">'+cells+'</span></td><td class="n">'+x.pl+'</td><td class="n" style="color:#2e7d32;font-weight:700">'+x.ok+'</td><td class="n" style="color:#c62828;font-weight:700">'+x.miss+'</td><td class="n"><b>'+pct(x.ok,x.pl)+'%</b></td><td>'+(x.last?dmy(x.last):'<span class="tm-mut">7 kunda yo\'q</span>')+'</td></tr>';});
 if(!rows.length)h+='<tr><td colspan="8" style="text-align:center;padding:24px" class="tm-mut">Bu davrda grafik bo\'yicha reja yo\'q</td></tr>';
 return h+'</tbody></table></div></div><div class="tm-mut" style="margin:6px 4px">Katakchalar: yashil — rejada, borildi; qizil — rejada, borilmadi; ko\'k — rejadan tashqari kirildi; kulrang — reja yo\'q. '+(Object.keys(R.hist||{}).length?'Reja — bot saqlagan kunlik tarixdan, qolgan kunlar uchun hozirgi grafik.':'Reja — Toza Makon\'dagi hozirgi ish grafigi (o\'tgan kunlarda grafik boshqacha bo\'lgan bo\'lishi mumkin).')+'</div>';}
async function riskMap(){
 var box=$('tmRiskMap');if(!box)return;var M=distModel(S.did),to=S.date,from=shiftD(to,-6),R=(S.risk||{})[S.did+'|'+to];if(!M||!R||!R.mv)return;
 var days=dayList(from,to),ids=M.all.map(function(r){return r.id;}),X=riskCalc(R,days,ids),use=ids.filter(function(id){return X[id].pl||X[id].ex;});
 box.innerHTML='<div class="tm-map" id="tmRM" style="height:460px"></div><div class="tm-lg" style="margin-bottom:8px"><span><i style="background:#e53935"></i>2+ marta borilmagan</span><span><i style="background:#fb8c00"></i>1 marta</span><span><i style="background:#43a047"></i>hammasiga borilgan</span><span><i style="background:#9e9e9e"></i>rejada yo\'q</span><span class="tm-mut" id="tmRMs"></span></div>';
 try{await leaflet();}catch(e){box.innerHTML='❌ '+E(e.message);return;}
 if(S.rmap){try{S.rmap.remove();}catch(e){}}
 var map=S.rmap=L.map('tmRM').setView([40.78,72.34],11);
 if(!DEMO()||window.__tmDemoTiles){L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'Esri'}).addTo(map);L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',{maxZoom:19}).addTo(map);}
 var b=null,nm={};M.all.forEach(function(r){nm[r.id]=r;});var ch=[];for(var i=0;i<use.length;i+=25)ch.push(use.slice(i,i+25));var got=0;
 await pool(ch,2,async function(c){var j=await ck('geos'+c.join(','),function(){return api('/tm/geos?ids='+c.join(','));});Object.keys(j.g||{}).forEach(function(id){var x=X[id],col=x.pl?(x.miss>=2?'#e53935':x.miss?'#fb8c00':'#43a047'):'#9e9e9e';
   var lyr=L.polygon((j.g[id]||[]).map(function(poly){return poly.map(function(rg){return rg.map(function(p){return [p[1],p[0]];});});}),{color:'#fff',weight:1,fillColor:col,fillOpacity:.55}).addTo(map);
   lyr.bindTooltip(mfy(nm[id].name)+' — rejada '+x.pl+', borilmadi '+x.miss,{sticky:true});lyr.on('click',function(){openMfy(+id);});b=b?b.extend(lyr.getBounds()):lyr.getBounds();got++;});
  var s=$('tmRMs');if(s)s.textContent=got+' / '+use.length+' MFY chizildi';if(b)map.fitBounds(b,{padding:[10,10]});});
 setTimeout(function(){map.invalidateSize();if(b)map.fitBounds(b,{padding:[10,10]});},200);}

/* ---------- ko'rinish almashtirish, qo'llanma ---------- */
function setView(v){[].forEach.call($('tmVw').children,function(x){x.classList.toggle('on',x.dataset.v===v);});
 if(v==='day'){S.view=S.did?'dist':'reg';go();return;}
 S.view=v;if(v==='per'){S.per=S.per||{did:S.did||((S.meta&&S.meta.districts[0])||{}).id,mid:0,st:'',from:lastDay().slice(0,8)+'01',to:lastDay(),res:null};if(S.per.from>S.per.to)S.per.from=shiftD(S.per.to,-29);}
 msg('');go();}
function help(){modal('❓ Tozamakon — qanday ishlatiladi',
 '<div class="tm-help"><p><b>1. Kunlik nazorat (📊 Kunlik)</b><br>Sana tanlanadi (Toza Makon maʼlumoti kechagi kungacha tayyor). Viloyat jadvalida tuman bosilsa — shu tuman ochiladi. Raqamli kartalar tugma: «Borilgan», «Borilmagan», «Ishga chiqmagan» bosilsa — ro\'yxat shunga qarab saralanadi. Varaq (Mahallalar, Texnikalar…) almashtirilsa filtr tozalanadi.</p>'
 +'<p><b>2. Varaqlar</b><br>📋 <b>Shu kun rejasi</b> — grafikda shu kunga belgilangan MFY lar. 🏘 <b>Barcha MFY</b> — tumandagi hamma MFY, grafik kunlari va mashinalari. 🚛 <b>Texnikalar</b> — ishga chiqqan/chiqmagan, bormagan MFY lari, poligon (daftar / GPS). 🏢 <b>DXSH mashinalari</b> — har DXSH ning har mashinasi qaysi kuni nechta MFY ga biriktirilgan va shu kuni qayerga kirgani. 🔥 <b>Xavf (7 kun)</b> — oxirgi haftada eng ko\'p borilmagan MFY lar, «🗺 Xaritada ko\'rsatish» — qizil/sariq/yashil xarita.</p>'
 +'<p><b>3. MFY oynasi</b> (MFY qatorini bosing): xarita (sun\'iy yo\'ldosh), MFY chegarasi, hududlar, har mashinaning yo\'li, ko\'chalar ro\'yxati — o\'tilgan/o\'tilmagan. «🕓 Oxirgi marta qachon kirdi» — MFY yoki ko\'cha bo\'yicha. «📅 Davr hisoboti» — shu MFY uchun oylik hisobot.</p>'
 +'<p><b>4. Qidiruv</b> — yuqoridagi 🔎 maydoniga MFY nomi, mashina raqami yoki DXSH yozing. Butun viloyat bo\'yicha, filtrlarga qaramay qidiradi; harf xatolari, o\'/ö, sh/ş, h/x, kirill/lotin farqi hisobga olinadi. Natijadagi «Ochish» — shu MFY oynasi.</p>'
 +'<p><b>5. 📅 Davr hisoboti</b> — tuman/shahar → MFY → ko\'cha va oraliq (masalan 1–30 noyabr) tanlanadi, «📊 Hisobotni tuzish». Har kun uchun: grafikda bormidi, kim kirdi, soat nechada; jami foiz. Ko\'cha tanlansa — har kirilgan kuni shu ko\'chadan o\'tilganmi. «🕓 Oxirgi marta qachon kirdi» — oxirgi kirish kuni, vaqti va mashinasi. Excel va PDF yuqoridagi tugmalarda.</p>'
 +'<p><b>6. 👥 Abonentlar</b> — Toza Makon\'dan yuklab olingan abonentlar Excel faylini «📥 Excel yuklash» bilan qo\'shing. Fayl faqat shu kompyuterda saqlanadi, serverga yuborilmaydi. JSHSHIR, pasport, telefon va tug\'ilgan sana olinmaydi. Tuman → MFY → ko\'cha → uy, qidiruv: F.I.Sh, uy raqami yoki hisob raqami. «🔗 Toza Makon» — hisob raqamini nusxalab, Toza Makon saytini ochadi (o\'zingiz kirgan bo\'lsangiz login so\'ralmaydi).</p>'
 +'<p><b>8. 🔎 Guruhda so\'rov</b> — Tozamakon guruhidagi tuman mavzusiga MFY nomi, ko\'cha nomi yoki abonent hisob raqamini yozing: bot shu mavzuda oxirgi kirish (sana, vaqt, mashina) va oxirgi 30 kun natijasini yozadi. Guruhda hisob raqami yozilsa — faqat tuman, MFY, ko\'cha va oxirgi kirish. <b>To\'liq karta</b> (F.I.Sh, uy, jon boshi, qarzdorlik/haqdorlik) — faqat bot bilan shaxsiy chatda, sizga va ⚙ da qo\'shgan xodimlarga. Avval 👥 Abonentlar → «📤 Botga yuklash».</p>'
 +'<p><b>7. Telegram</b> — 📣 tugmasi: Tozamakon guruhidagi tuman mavzusiga. ⚙ → <b>🔕 Faqat so\'rov bo\'yicha</b> (standart yoqilgan): bot o\'zi hech narsa yubormaydi — hisobot faqat siz tugma bosganda keladi; Cloudflare bepul limiti tejaladi. Telegram botda <b>/tozamakon</b> — menyu: kechagi yakun, mashinalar yo\'li, borilmagan MFY lar, oylik/davr hisoboti (tuman yoki bitta MFY, shu oy / o\'tgan oylar), viloyat yakuni, haftalik reyting, uy kuzatuvi. Har hisobot ostida «📣 … mavzusiga yuborish».</p>'
 +'<p><b>9. 📅 Oylik hisobot — ikki ustun</b>: «Grafik bo\'yicha kirishi kerak edi» (ish grafigidagi mashina va kunlari) va «Aslida kirdi» (GPS bo\'yicha kirgan mashinalar, necha marta). «❌ Qolib ketgan MFY lar» — eng yomoni birinchi, kirilmagan sanalar bilan. MFY tanlab, «Ko\'cha» da <b>🛣 Barcha ko\'chalar</b> — har ko\'chadan necha kun o\'tilgan. Excel, PDF, guruhga.</p>'
 +'<p><b>10. 🏠 Uy kuzatuvi</b> — hisob raqami bo\'yicha (⚙ → 5, abonent qatoridagi «👁», botda /kuzat 108…): har kuni ertalab bot shaxsiy chatga yozadi — mashina ko\'changizdan/MFY dan o\'tdimi, grafik kunida kelmadimi. Toza Makon kechagi kunni ertalab beradi.</p></div>',[]);}

/* ---------- v8.24: 📅 DAVR HISOBOTI — tuman → MFY → ko'cha, istalgan oraliq ---------- */
function distOf(did){return (S.meta.districts||[]).find(function(x){return x.id===+did;});}
function renderPer(b){
 var P=S.per,d=distOf(P.did);$('tmCrumb').innerHTML='<a data-go="reg">🌐 Andijon viloyati</a> › <b>📅 Davr hisoboti</b>';
 var ms=d?(d.mh||[]).slice().sort(function(a,c){return mfy(a[1]).localeCompare(mfy(c[1]));}):[];
 var h='<div class="tm-card tm-perf"><div class="tm-pf">'
 +'<label>Tuman / shahar<select id="tmPd">'+(S.meta.districts||[]).slice().sort(function(a,c){return lat(a.name).localeCompare(lat(c.name));}).map(function(x){return '<option value="'+x.id+'"'+(x.id===+P.did?' selected':'')+'>'+E(lat(x.name))+'</option>';}).join('')+'</select></label>'
 +'<label>MFY<input id="tmPmq" list="tmPml" placeholder="— barcha MFY —" value="'+E(P.mid?mfy((ms.find(function(m){return m[0]===P.mid;})||[0,''])[1]):'')+'"><datalist id="tmPml">'+ms.map(function(m){return '<option value="'+E(mfy(m[1]))+'">';}).join('')+'</datalist></label>'
 +'<label>Ko\'cha<select id="tmPs"'+(P.mid?'':' disabled')+'><option value="">— butun MFY —</option><option value="*"'+(P.sa?' selected':'')+'>🛣 Barcha ko\'chalar (har biri alohida)</option>'+(P.sts||[]).map(function(s){return '<option'+(s===P.st?' selected':'')+'>'+E(s)+'</option>';}).join('')+'</select></label>'
 +'<label>Dan<input type="date" id="tmPf" min="2025-01-10" max="'+lastDay()+'" value="'+P.from+'"></label><label>Gacha<input type="date" id="tmPt" min="2025-01-10" max="'+lastDay()+'" value="'+P.to+'"></label></div>'
 +'<div class="tm-pf2"><span class="tm-mut">Tez:</span><button class="tm-b" data-pq="7">7 kun</button><button class="tm-b" data-pq="30">30 kun</button><button class="tm-b" data-pq="m0">Shu oy</button><button class="tm-b" data-pq="m1">O\'tgan oy</button><span class="sp"></span><button class="tm-b" id="tmPl">🕓 Oxirgi marta qachon kirdi</button><button class="tm-b" id="tmPtg" title="Tozamakon guruhidagi tuman mavzusiga">📣 Guruhga yuborish</button><button class="tm-b" id="tmOyP" title="Tanlangan davr bo\'yicha butun viloyat — rahbariyat uchun chiroyli PDF maʼlumotnoma">📄 Oy yakuni (viloyat PDF)</button><button class="tm-b p" id="tmPr">📊 Hisobotni tuzish</button></div></div>'
 +'<div id="tmPo">'+(P.out||'<div class="tm-card" style="padding:22px;color:#4d5d6b">Tuman/shahar, kerak bo\'lsa MFY va ko\'chani, keyin oraliqni tanlang va «📊 Hisobotni tuzish» ni bosing.<br><br>• Faqat tuman tanlansa — har MFY bo\'yicha har kun: rejada bormidi, kirildimi (katakchalar), jami foiz.<br>• MFY tanlansa — har kun: grafikdagi mashina, kim kirdi, soat nechada.<br>• Ko\'cha tanlansa — har kirilgan kuni mashina shu ko\'chadan o\'tganmi (xaritada topilgan ko\'chalar uchun).<br>Toza Makon\'da GPS kirishlari 10.01.2025 dan bor.</div>')+'</div>';
 b.innerHTML=h;
 $('tmPd').onchange=function(){P.did=+this.value;P.mid=0;P.st='';P.sa=false;P.sts=[];P.out='';P.res=null;$('tmDist').value=P.did;render();};
 $('tmPmq').onchange=function(){var v=nrm(this.value),m=v?ms.find(function(x){return nrm(x[1])===v;})||ms.find(function(x){return fz(nrm(x[1]),v)===3;}):null;P.mid=m?m[0]:0;P.st='';P.sa=false;P.sts=[];P.res=null;P.out='';if(m){this.value=mfy(m[1]);loadSts();}render();};
 $('tmPs').onchange=function(){P.sa=this.value==='*';P.st=P.sa?'':this.value;};
 $('tmPf').onchange=function(){P.from=this.value;};$('tmPt').onchange=function(){P.to=this.value>lastDay()?lastDay():this.value;};
 [].forEach.call(b.querySelectorAll('[data-pq]'),function(x){x.onclick=function(){var q=x.dataset.pq,t=lastDay();if(q==='7'){P.to=t;P.from=shiftD(t,-6);}else if(q==='30'){P.to=t;P.from=shiftD(t,-29);}else if(q==='m0'){P.to=t;P.from=t.slice(0,8)+'01';}else{var f=shiftD(t.slice(0,8)+'01',-1);P.from=f.slice(0,8)+'01';P.to=f;}render();};});
 $('tmPr').onclick=runPer;$('tmPl').onclick=perLast;$('tmPtg').onclick=perTg;$('tmOyP').onclick=function(){if(!P.from||!P.to||P.from>P.to){msg('Oraliqni tanlang','err');return;}oyPdf(P.from,P.to>lastDay()?lastDay():P.to);};
 $('tmPo').onclick=function(e){var x=e.target.closest('[data-pmap]');if(x){perDayMap(x.dataset.pmap);return;}var m=e.target.closest('[data-more]');if(m){var w=m.parentNode;w.classList.toggle('all');m.textContent=w.classList.contains('all')?'yashirish':'+'+w.querySelectorAll('i.x').length+' ta';}};
 if(P.res&&P.res.t==='m')setTimeout(perMap,30);
 if(P.mid&&!P.sts)loadSts();}
async function loadSts(){var P=S.per;try{var j=await ck('st'+P.mid,function(){return api('/tm/streets?mid='+P.mid);});var seen={},o=[];(j.items||[]).forEach(function(s){var n=lat(String(s.n||'').replace(/\s+/g,' ').trim());var k=nrm(n);if(!k||seen[k])return;seen[k]=1;o.push(n);});P.sts=o.sort();if(S.view==='per'&&$('tmPs')){var v=P.st;$('tmPs').innerHTML='<option value="">— butun MFY —</option><option value="*"'+(P.sa?' selected':'')+'>🛣 Barcha ko\'chalar (har biri alohida)</option>'+o.map(function(s){return '<option'+(s===v?' selected':'')+'>'+E(s)+'</option>';}).join('');$('tmPs').disabled=false;}}catch(e){P.sts=[];}}
function perOut(h){S.per.out=h;var o=$('tmPo');if(o)o.innerHTML=h;}
function perChk(){var P=S.per;if(!P.did){msg('Tuman tanlang','err');return false;}if(!P.from||!P.to||P.from>P.to){msg('Oraliq noto\'g\'ri','err');return false;}if(P.to>lastDay())P.to=lastDay();if(P.from<'2025-01-10')P.from='2025-01-10';
 var n=dayList(P.from,P.to).length;if(!P.mid&&n>93){msg('Butun tuman uchun 3 oydan ko\'p bo\'lmasin (MFY tanlasangiz — 1 yilgacha)','err');return false;}if(n>366){msg('1 yildan ko\'p bo\'lmasin','err');return false;}msg('');return true;}
async function runPer(){
 var P=S.per;if(!perChk())return;var btn=$('tmPr');if(btn)btn.disabled=true;
 try{if(!P.mid)await perTuman();else await perMfy();}catch(e){perOut('<div class="tm-card" style="padding:18px;color:#c62828">❌ '+E(hint(e.message))+'</div>');}
 if($('tmPr'))$('tmPr').disabled=false;}
function perKpi(a){return '<div class="tm-kpi">'+a.map(function(x){return '<div class="tm-k'+(x[2]?' '+x[2]:'')+'"><span>'+x[0]+'</span><b>'+x[1]+'</b>'+(x[3]?'<div class="tm-mut" style="margin-top:2px">'+x[3]+'</div>':'')+'</div>';}).join('')+'</div>';}
function moPlan(mo){if(!mo)return '<span class="tm-mut">—</span>';var k=Object.keys(mo.pcar||{});return k.length?k.map(function(p){return '<div><b>'+E(p)+'</b> <span class="tm-mut">'+E(mo.pcar[p].join(', '))+'</span></div>';}).join(''):'<span class="tm-mut">grafikda yo\'q</span>';}
function moAct(mo){if(!mo)return '<span class="tm-mut">—</span>';var a=mo.acar||{},k=Object.keys(a).sort(function(x,y){return a[y]-a[x];});return k.length?k.map(function(p){var own=!!(mo.pcar||{})[p];return '<div><b style="color:'+(own?'#1f6b28':'#8a5a00')+'">'+E(p)+'</b> <span class="tm-mut">×'+a[p]+(own?'':' · rejada yo\'q')+'</span></div>';}).join(''):'<span class="tm-pill no">hech kim kirmadi</span>';}
function moTxt(mo,w){if(!mo)return '';if(w==='p')return Object.keys(mo.pcar||{}).map(function(p){return p+' ('+mo.pcar[p].join(', ')+')';}).join('; ');var a=mo.acar||{};return Object.keys(a).sort(function(x,y){return a[y]-a[x];}).map(function(p){return p+' ×'+a[p];}).join(', ');}
async function perTuman(){
 var P=S.per,d=distOf(P.did);perOut('<div class="tm-card" style="padding:22px">⏳ '+E(lat(d.name))+': '+dmy(P.from)+' — '+dmy(P.to)+' olinmoqda…</div>');
 var R=await loadRange(P.did,P.from,P.to,function(i,n){perOut('<div class="tm-card" style="padding:22px">⏳ Olinmoqda… '+i+'/'+n+'</div>');});
 var days=dayList(P.from,P.to),nm={},cn={};(d.companies||[]).forEach(function(c){cn[c.id]=c.name;});(d.mh||[]).forEach(function(m){nm[m[0]]={n:mfy(m[1]),co:lat(m[3]||cn[m[2]]||'')};});
 var ids={};Object.keys(nm).forEach(function(k){ids[k]=1;});Object.keys(R.plan||{}).forEach(function(k){ids[k]=1;});
 var X=riskCalc(R,days,Object.keys(ids)),rows=Object.keys(ids).filter(function(id){return X[id].pl||X[id].ex;}).map(function(id){return {id:+id,n:(nm[id]||{}).n||mfy((R.pname||{})[id]||('MFY #'+id)),co:(nm[id]||{}).co||'',x:X[id]};});
 rows.sort(function(a,b){return pct(a.x.ok,a.x.pl)-pct(b.x.ok,b.x.pl)||b.x.miss-a.x.miss||a.n.localeCompare(b.n);});
 var T={pl:0,ok:0,miss:0,ex:0};rows.forEach(function(r){T.pl+=r.x.pl;T.ok+=r.x.ok;T.miss+=r.x.miss;T.ex+=r.x.ex;});
 var never=rows.filter(function(r){return r.x.pl&&!r.x.ok;}).length;
 /* v8.26: har MFY — grafik bo'yicha kirishi kerak bo'lgan mashina va aslida kirgan mashinalar (bot hisoblaydi, katta tuman 2–3 so'rovda) */
 var MO=null;if(days.length<=93){try{var mk='mo'+P.did+P.from+P.to;MO=CACHE[mk]||null;for(var k=0;k<12&&!MO;k++){var jm=await api('/tm/month?did='+P.did+'&from='+P.from+'&to='+P.to);if(jm.done){MO={};(jm.L||[]).forEach(function(x){MO[x.mid]=x;});CACHE[mk]=MO;break;}perOut('<div class="tm-card" style="padding:22px">⏳ Mashinalar bo\'yicha: '+jm.n+' / '+jm.total+' MFY olindi…</div>');}}catch(e){MO=null;}}
 rows.forEach(function(r){r.mo=MO?MO[r.id]||null:null;r.md=days.filter(function(dd){return planned(R,r.id,dd)&&!(((R.mv[dd]||{})[r.id]||0)>0);});});
 if(MO){T.own=0;T.oth=0;rows.forEach(function(r){if(r.mo){T.own+=r.mo.own;T.oth+=r.mo.oth;}});}
 P.res={t:'t',d:d,days:days,rows:rows,T:T,R:R,mo:!!MO};
 var hd=Object.keys(R.hist||{}).length;
 var h=perKpi([['Bajarilish',pct(T.ok,T.pl)+'%','pc'],['Grafik bo\'yicha kirish kerak edi',T.pl,'',rows.length+' MFY × kun'],['Kirildi',T.ok,'ok'],['Kirilmadi',T.miss,'no'],['Butun davr davomida kirilmagan MFY',never,never?'no':'ok'],['Rejadan tashqari kirish',T.ex,'']].concat(MO?[['Rejadagi mashinaning o\'zi kirdi',T.own,'ok',pct(T.own,T.pl)+'%'],['Faqat boshqa mashina kirdi',T.oth,T.oth?'w':'','rejadagisi kelmagan']]:[]));
 var bad=rows.filter(function(r){return r.x.miss;});
 if(bad.length)h+='<div class="tm-card"><h3>❌ Qolib ketgan MFY lar — '+bad.length+' ta <span class="tm-mut">· eng yomoni birinchi · «kerak edi» — ish grafigidagi mashina, «aslida» — GPS bo\'yicha kirgan mashina</span></h3><div style="overflow:auto"><table class="tm-t"><thead><tr><th>#</th><th>MFY</th><th class="n">Kirilmadi</th><th>Grafik bo\'yicha kirishi kerak edi</th><th>Aslida kirdi</th><th>Kirilmagan sanalar</th></tr></thead><tbody>'
  +bad.slice(0,80).map(function(r,i){return '<tr class="cl" data-pmid="'+r.id+'"'+(r.x.ok?'':' style="background:#fff7f6"')+'><td class="tm-mut">'+(i+1)+'</td><td><b>'+E(r.n)+'</b><div class="tm-mut">'+E(r.co)+'</div></td><td class="n"><b style="color:#c62828">'+r.x.miss+'</b> / '+r.x.pl+'</td><td>'+moPlan(r.mo)+'</td><td>'+moAct(r.mo)+'</td><td class="tm-mut" style="max-width:280px">'+r.md.map(function(x){return x.slice(8,10)+'.'+x.slice(5,7);}).join(', ')+'</td></tr>';}).join('')+'</tbody></table></div>'+(bad.length>80?'<div class="tm-mut" style="padding:6px 14px">…qolgani pastdagi jadvalda va Excel faylda</div>':'')+'</div>';
 var grid=days.length<=62;
 h+='<div class="tm-card"><h3>🏘 '+E(lat(d.name))+': '+dmy(P.from)+' — '+dmy(P.to)+' <span class="tm-mut">('+days.length+' kun) · eng past natija birinchi · MFY ni bosing — kunma-kun</span></h3><div style="overflow:auto"><table class="tm-t"><thead><tr><th>#</th><th>MFY</th>'+(MO?'<th>Kerak edi (grafik)</th><th>Aslida kirdi</th>':'')+(grid?'<th>Kunlar</th>':'')+'<th class="n">Rejada</th><th class="n">Borildi</th><th class="n">Borilmadi</th><th class="n">%</th><th class="n">Rejadan tashqari</th><th>Oxirgi kirish</th></tr></thead><tbody>';
 var fl=S.flt;rows.filter(function(r){return fl==='no'?r.x.miss>0:fl==='yes'?!r.x.miss:true;}).forEach(function(r,i){
  h+='<tr class="cl" data-pmid="'+r.id+'"><td class="tm-mut">'+(i+1)+'</td><td><b>'+E(r.n)+'</b><div class="tm-mut">'+E(r.co)+'</div></td>'+(MO?'<td>'+moPlan(r.mo)+'</td><td>'+moAct(r.mo)+'</td>':'')+(grid?'<td><span class="tm-cells">'+days.map(function(dd){var p=planned(R,r.id,dd),e=((R.mv[dd]||{})[r.id]||0)>0;return '<i class="'+(p?(e?'g':'r'):(e?'b':''))+'" title="'+dmy(dd)+(p?(e?' — borildi':' — borilmadi'):(e?' — rejadan tashqari':''))+'"></i>';}).join('')+'</span></td>':'')+'<td class="n">'+r.x.pl+'</td><td class="n" style="color:#2e7d32;font-weight:700">'+r.x.ok+'</td><td class="n" style="color:#c62828;font-weight:700">'+r.x.miss+'</td><td class="n"><b>'+pct(r.x.ok,r.x.pl)+'%</b></td><td class="n">'+(r.x.ex||'—')+'</td><td>'+(r.x.last?dmy(r.x.last):'<span class="tm-pill no">davrda yo\'q</span>')+'</td></tr>';});
 h+='</tbody></table></div></div><div class="tm-mut" style="margin:6px 4px">Katakchalar: yashil — rejada, borildi; qizil — rejada, borilmadi; ko\'k — rejadan tashqari kirildi; kulrang — reja yo\'q. '+(hd?'Reja: '+hd+' kun uchun bot saqlagan tarixdan, qolganlari — hozirgi grafik.':'Reja — Toza Makon\'dagi hozirgi ish grafigi (o\'tgan kunlarda grafik boshqacha bo\'lgan bo\'lishi mumkin).')+(R.err&&R.err.length?' ⚠ Olinmagan kunlar: '+R.err.map(dmy).join(', '):'')+'</div>';
 perOut(h);
 [].forEach.call(document.querySelectorAll('#tmPo [data-pmid]'),function(tr){tr.onclick=function(){P.mid=+tr.dataset.pmid;P.st='';P.sa=false;P.sts=null;render();runPer();};});}
async function perMfy(){
 var P=S.per,d=distOf(P.did),m=(d.mh||[]).find(function(x){return x[0]===P.mid;})||[P.mid,'MFY #'+P.mid];
 perOut('<div class="tm-card" style="padding:22px">⏳ '+E(mfy(m[1]))+': kirishlar olinmoqda…</div>');
 var ch=rangeChunks(P.from,P.to,186),V=[],plan={},hist={};
 for(var i=0;i<ch.length;i++){var c=ch[i];var j=await ck('mv'+P.mid+c[0]+c[1],function(){return api('/tm/mvis?did='+P.did+'&mid='+P.mid+'&from='+c[0]+'&to='+c[1]);});V=V.concat(j.v||[]);plan=j.plan||plan;Object.assign(hist,j.hist||{});}
 var days=dayList(P.from,P.to),by={};V.forEach(function(v){(by[v[0]]=by[v[0]]||[]).push(v);});
 var rows=days.map(function(dd){var dw=WD[dowOf(dd)],pc=(plan[dw]||[]),p=hist[dd]!=null?!!hist[dd]:pc.length>0,vs=by[dd]||[];
  var own=vs.some(function(v){return pc.some(function(x){return x[0]===v[1];});});return {d:dd,p:p,pc:pc,v:vs,own:own||(p&&vs.length&&!pc.length)};});
 /* v8.24.2: «Borildi» ikkiga bo'linadi — rejadagi mashinaning o'zi kirgan kunlar va faqat boshqa mashina kirgan kunlar */
 var T={pl:0,ok:0,own:0,oth:0,miss:0,ex:0};rows.forEach(function(r){if(r.p){T.pl++;if(r.v.length){T.ok++;if(r.own)T.own++;else T.oth++;}else T.miss++;}else if(r.v.length)T.ex++;});
 var last=V.length?V[V.length-1]:null;
 /* davr bo'yicha mashinalar */
 var PAL=['#1565c0','#8e24aa','#00897b','#ef6c00','#3949ab','#c2185b','#00838f','#6d4c41','#2e7d32','#5d4037'],pids={};Object.keys(plan).forEach(function(k){(plan[k]||[]).forEach(function(x){pids[x[0]]=1;});});
 var cars={},cl=[];V.forEach(function(v){var o=cars[v[1]];if(!o){var cc=car(v[2]);o=cars[v[1]]={id:v[1],plate:cc.plate,model:cc.model,type:cc.type,planned:!!pids[v[1]],days:{},n:0,col:''};cl.push(o);}o.days[v[0]]=1;o.n++;});
 Object.keys(pids).forEach(function(id){if(!cars[id]){var x=null;Object.keys(plan).forEach(function(k){(plan[k]||[]).forEach(function(y){if(String(y[0])===String(id))x=y;});});if(x){var cc=car(x[1]);cars[id]={id:+id,plate:cc.plate,model:cc.model,type:cc.type,planned:true,days:{},n:0};cl.push(cars[id]);}}});
 cl.sort(function(a,b){return (b.planned-a.planned)||Object.keys(b.days).length-Object.keys(a.days).length;});cl.forEach(function(o,i){o.col=PAL[i%PAL.length];});
 P.res={t:'m',d:d,m:m,rows:rows,T:T,last:last,V:V,cars:cl};
 var h=perKpi([['MFY ga kirildi',pct(T.ok,T.pl)+'%','pc',T.ok+' / '+T.pl+' kun (har qanday mashina)'],['Rejadagi mashinaning o\'zi kirdi',T.own,'ok',pct(T.own,T.pl)+'% kunda'],['Faqat boshqa mashina kirdi',T.oth,T.oth?'w':'',T.oth?'rejadagi mashina kelmagan':''],['Borilmadi',T.miss,'no'],['Rejadan tashqari kirgan kunlar',T.ex,''],['Oxirgi kirish',last?dmy(last[0]):'—','',last?hm(last[4])+' · '+E(car(last[2]).plate):'davrda yo\'q']]);
 h+='<div class="tm-card"><h3>🗺 Davr xaritasi <span class="tm-mut">— MFY chegarasi va shu davrda kirgan mashinalar</span><span class="sp"></span><span class="tm-b p" id="tmPmT">🛰 Barcha yo\'llarni chizish</span></h3><div class="tm-map" id="tmPmap" style="height:380px"></div>'
  +'<div style="padding:4px 16px 12px;display:flex;flex-wrap:wrap;gap:6px" id="tmPcars">'+cl.map(function(o){var n=Object.keys(o.days).length;return '<label class="tm-pill n" style="background:#fff;border:1px solid #d2dbe3;cursor:pointer"><input type="checkbox" data-pcar="'+o.id+'" checked style="margin:0 4px 0 0"><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:'+o.col+';margin-right:5px"></i><b>'+E(o.plate)+'</b>&nbsp;'+(o.planned?'<span style="color:#1f6b28">rejadagi</span>':'<span style="color:#8a5a00">rejada yo\'q</span>')+' · '+n+' kun</label>';}).join('')+'</div><div id="tmPmS" class="tm-mut" style="padding:0 16px 10px"></div></div>';
 h+='<div class="tm-card"><h3>🏘 '+E(mfy(m[1]))+' <span class="tm-mut">— '+E(lat(d.name))+', '+dmy(P.from)+' — '+dmy(P.to)+'</span><span class="sp"></span><span class="tm-mut">Grafik: '+daysCell(WORD.filter(function(k){return (plan[k]||[]).length;}))+'</span></h3>'
  +(P.st?'<div id="tmPst" style="padding:8px 14px" class="tm-mut">⏳ «'+E(P.st)+'» ko\'chasi tekshirilmoqda…</div>':'')
  +'<div class="tm-vis"><table class="tm-t"><thead><tr><th>Sana</th><th>Kun</th><th>Grafik (reja)</th><th>Kim kirdi (kirdi–chiqdi)</th><th>Holat</th>'+(P.st?'<th>Ko\'cha</th>':'')+'<th></th></tr></thead><tbody>';
 var fl=S.flt;rows.filter(function(r){if(!r.p&&!r.v.length)return fl==='all'&&!P.compact;if(fl==='no')return r.p&&!r.v.length;if(fl==='yes')return r.v.length>0;return true;}).forEach(function(r){
  var pcs=r.pc.map(function(x){return car(x[1]).plate;}),who={},ord=[];r.v.forEach(function(v){var c=car(v[2]);if(!who[c.plate]){who[c.plate]={t:[],own:r.pc.some(function(x){return x[0]===v[1];})};ord.push(c.plate);}who[c.plate].t.push(hm(v[4])+'–'+hm(v[5]));});
  ord.sort(function(a,b){return who[b].own-who[a].own;});
  var whoH=ord.map(function(k){var w=who[k];return '<div class="tm-who"><b'+(w.own?' style="color:#1f6b28"':'')+'>'+E(k)+'</b> <span class="tm-tms">'+w.t.map(function(t,i){return '<i'+(i>=3?' class="x"':'')+'>'+t+'</i>';}).join('')+(w.t.length>3?'<b class="tm-more" data-more="1">+'+(w.t.length-3)+' ta</b>':'')+'</span></div>';}).join('');
  var st=r.p?(r.v.length?(r.own?'<span class="tm-pill ok">✅ Rejadagi mashina kirdi</span>':'<span class="tm-pill w">⚠ Faqat boshqa mashina kirdi</span>'):'<span class="tm-pill no">❌ Borilmadi</span>'):(r.v.length?'<span class="tm-pill n" style="background:#e3edfb;color:#1d4f91">➕ Rejadan tashqari</span>':'<span class="tm-mut">reja yo\'q</span>');
  h+='<tr data-pd="'+r.d+'"'+(r.p&&!r.v.length?' style="background:#fff7f6"':'')+'><td><b>'+dmy(r.d)+'</b></td><td class="tm-mut">'+WDUZ[dowOf(r.d)]+'</td><td>'+(r.p?(pcs.length?E(pcs.join(', ')):'rejada'):'<span class="tm-mut">—</span>')+'</td><td>'+(whoH||'<span class="tm-mut">—</span>')+'</td><td>'+st+'</td>'+(P.st?'<td class="tm-stc">'+(r.v.length?'⏳':'<span class="tm-mut">—</span>')+'</td>':'')+'<td>'+(r.v.length?'<span class="tm-b" data-pmap="'+r.d+'" style="padding:5px 9px" title="Shu kungi xarita: mashinalar yo\'li">🗺 Xarita</span>':'')+'</td></tr>';});
 h+='</tbody></table></div></div><div class="tm-mut" style="margin:6px 4px">«Rejadagi mashina kirdi» — grafikda shu MFY ga biriktirilgan mashinaning o\'zi kirgan. «Faqat boshqa mashina kirdi» — MFY ga boshqa mashina kirgan (ko\'pincha ustidan o\'tib ketgan), rejadagisi kelmagan: «🗺 Xarita» bilan tekshiring. '+(Object.keys(hist).length?'Reja: bot saqlagan kunlik tarix ('+Object.keys(hist).length+' kun), qolganlari — hozirgi grafik.':'Reja — Toza Makon\'dagi hozirgi ish grafigi (o\'tgan kunlarda boshqacha bo\'lgan bo\'lishi mumkin).')+'</div>';
 if(P.sa)h+='<div class="tm-card" id="tmPsa" style="padding:14px 16px">⏳ Barcha ko\'chalar tekshirilmoqda…</div>';
 perOut(h);perMap();
 if(P.st)await perStreet(rows);
 if(P.sa)await perStreetsAll(rows);}
/* v8.26: MFY dagi BARCHA ko'chalar — davrda har kirilgan kuni qaysi ko'chadan o'tilgan (OpenStreetMap chizig'i + GPS izi) */
async function perStreetsAll(rows){
 var P=S.per,box=function(h){var b=$('tmPsa');if(b)b.innerHTML=h;};
 var geo=null,ways=null;try{geo=await ck('geo'+P.mid,function(){return api('/tm/geo?mid='+P.mid);});if(geo&&geo.c)ways=await osmWays(geo.c);}catch(e){ways=null;}
 if(!ways){box('⚠ Xarita (OpenStreetMap) hozir olinmadi — ko\'chalar bo\'yicha tekshirib bo\'lmadi. Birozdan keyin qayta tuzing.');return;}
 if(!P.sts||!P.sts.length)await loadSts();
 var list=(P.sts||[]).map(function(n){var w=matchStreet(n,ways),len=0;w.forEach(function(x){len+=x.len;});return {n:n,ways:w,len:len,days:0,pass:0,last:'',miss:[]};});
 var ent=rows.filter(function(r){return r.v.length;}).slice(-40);
 for(var i=0;i<ent.length;i++){var r=ent[i];box('⏳ Barcha ko\'chalar: '+(i+1)+' / '+ent.length+' kirilgan kun tekshirilmoqda ('+dmy(r.d)+')…');
  var lines=[];await pool(r.v.slice(0,4).filter(function(v){return v[8];}),3,async function(v){var t=await ck('tr'+v[8]+v[0]+v[4],function(){return api('/tm/track?wid='+v[8]+'&from='+v[0]+'T'+v[4]+'&to='+v[0]+'T'+(v[5]&&v[5]>v[4]?v[5]:'23:59:59'));});if(t&&t.p&&t.p.length)lines.push(t.p.map(function(p){return [p[1],p[0]];}));});
  if(!lines.length)continue;var g=grid(lines);
  list.forEach(function(st){if(!st.ways.length)return;var a=0,b=0;st.ways.forEach(function(w){var c=cover(w.g,g);a+=c[0];b+=c[1];});st.days++;if(a&&(b/a>=0.25||b>=8)){st.pass++;if(r.d>st.last)st.last=r.d;}else st.miss.push(r.d);});}
 var fnd=list.filter(function(x){return x.ways.length;}).sort(function(a,b){return pct(a.pass,a.days)-pct(b.pass,b.days)||b.len-a.len;}),nf=list.filter(function(x){return !x.ways.length;});
 P.res.sa={list:fnd,nf:nf.map(function(x){return x.n;}),n:ent.length};
 var never=fnd.filter(function(x){return x.days&&!x.pass;});
 var h='<h3 style="margin:0 0 8px">🛣 '+E(mfy(P.res.m[1]))+': barcha ko\'chalar <span class="tm-mut">— '+ent.length+' ta kirilgan kun bo\'yicha (davrdagi oxirgi 40 tagacha) · eng kam o\'tilgani birinchi</span></h3>'
  +perKpi([['Ko\'chalar (Toza Makon)',list.length,''],['Xaritada topildi',fnd.length,''],['Davrda umuman o\'tilmagan',never.length,never.length?'no':'ok'],['Nomi xaritada yo\'q',nf.length,nf.length?'w':'']])
  +'<div style="overflow:auto"><table class="tm-t"><thead><tr><th>#</th><th>Ko\'cha</th><th class="n">Uzunligi</th><th class="n">O\'tilgan kun</th><th class="n">%</th><th>Oxirgi marta o\'tilgan</th><th>O\'tilmagan kunlar</th></tr></thead><tbody>'
  +fnd.map(function(x,i){var p=pct(x.pass,x.days);return '<tr'+(x.days&&!x.pass?' style="background:#fff7f6"':'')+'><td class="tm-mut">'+(i+1)+'</td><td><b>'+E(x.n)+'</b></td><td class="n">'+Math.round(x.len)+' m</td><td class="n"><b>'+x.pass+'</b> / '+x.days+'</td><td class="n"><b style="color:'+(p>=80?'#2e7d32':p>=50?'#8a5a00':'#c62828')+'">'+p+'%</b></td><td>'+(x.last?dmy(x.last):'<span class="tm-pill no">o\'tilmagan</span>')+'</td><td class="tm-mut" style="max-width:260px">'+x.miss.slice(-12).map(function(d){return d.slice(8,10)+'.'+d.slice(5,7);}).join(', ')+'</td></tr>';}).join('')+'</tbody></table></div>'
  +(nf.length?'<div class="tm-mut" style="margin-top:8px">Nomi OpenStreetMap xaritasida topilmagan ko\'chalar ('+nf.length+'): '+nf.map(function(x){return E(x.n);}).join(', ')+' — ular uchun MFY bo\'yicha natijaga qarang.</div>':'')
  +'<div class="tm-mut" style="margin-top:6px">Qoida: ko\'cha uzunligining kamida 25% ida mashinaning GPS yo\'li 25 m ichida bo\'lsa — o\'sha kuni «o\'tilgan».</div>';
 box(h);S.per.out=$('tmPo').innerHTML;}
/* davr xaritasi: chegara darhol; «Barcha yo'llarni chizish» — har kirishning GPS yo'li (60 tagacha, eng so'nggilari) */
async function perMap(){
 var P=S.per,R=P.res;if(!R||R.t!=='m'||!$('tmPmap'))return;
 try{await leaflet();}catch(e){$('tmPmap').innerHTML='❌ '+E(e.message);return;}
 if(S.pmap){try{S.pmap.remove();}catch(e){}}$('tmPmap').innerHTML='';$('tmPmap').className='tm-map';var map=S.pmap=L.map('tmPmap').setView([40.78,72.34],13);
 if(!DEMO()||window.__tmDemoTiles){L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'Esri'}).addTo(map);L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,opacity:.85}).addTo(map);}
 var b=null;try{var geo=await ck('geo'+P.mid,function(){return api('/tm/geo?mid='+P.mid);});if(geo&&geo.c){var g=L.polygon(geo.c.map(function(poly){return poly.map(function(rg){return rg.map(function(p){return [p[1],p[0]];});});}),{color:'#c62828',weight:3,fill:false}).addTo(map);b=g.getBounds();map.fitBounds(b,{padding:[20,20]});}}catch(e){}
 setTimeout(function(){map.invalidateSize();if(b)map.fitBounds(b,{padding:[20,20]});},200);
 var by={};S.pTrk={};(R.cars||[]).forEach(function(o){by[o.id]=o;S.pTrk[o.id]=L.layerGroup().addTo(map);});
 $('tmPcars').onchange=function(e){var x=e.target.closest('[data-pcar]');if(!x)return;var l=S.pTrk[x.dataset.pcar];if(!l)return;if(x.checked)l.addTo(map);else map.removeLayer(l);};
 var bt=$('tmPmT');if(!bt)return;bt.onclick=async function(){bt.style.pointerEvents='none';var vs=R.V.filter(function(v){return v[8];}).slice(-60),n=0;
  await pool(vs,3,async function(v){var t=await ck('tr'+v[8]+v[0]+v[4],function(){return api('/tm/track?wid='+v[8]+'&from='+v[0]+'T'+v[4]+'&to='+v[0]+'T'+(v[5]&&v[5]>v[4]?v[5]:'23:59:59'));});n++;bt.textContent='⏳ '+n+'/'+vs.length;
   if(t&&t.p&&t.p.length&&S.pTrk[v[1]]){var o=by[v[1]];L.polyline(t.p.map(function(p){return [p[0],p[1]];}),{color:o?o.col:'#1565c0',weight:3,opacity:.8}).bindTooltip((o?o.plate:'')+' · '+dmy(v[0])+' '+hm(v[4])).addTo(S.pTrk[v[1]]);}});
  bt.textContent='✅ '+vs.length+' ta kirish yo\'li chizildi';$('tmPmS').textContent=R.V.length>60?'Oxirgi 60 ta kirish chizildi (jami '+R.V.length+').':'';};}
/* bitta kunning MFY oynasi (xarita, mashinalar yo'li) — kunlik bo'limdagi bilan bir xil */
async function perDayMap(day){
 var P=S.per;msg('⏳ '+dmy(day)+' kuni olinmoqda…');
 try{S.date=day;$('tmDate').value=day;S.did=P.did;$('tmDist').value=P.did;await loadMeta();await loadDist(P.did);await loadVis(P.did,[P.mid]);msg('');await openMfy(P.mid);}catch(e){msg('❌ '+E(hint(e.message)),'err');}}
async function streetWays(mid,stName){ /* ko'cha nomi → xaritadagi chiziqlar (OpenStreetMap) */
 var geo=await ck('geo'+mid,function(){return api('/tm/geo?mid='+mid);});if(!geo||!geo.c)return {err:'MFY chegarasi yo\'q'};
 var ways=await osmWays(geo.c);var m=matchStreet(stName,ways);return {ways:m,all:ways,geo:geo};}
async function perStreet(rows){
 var P=S.per,box=$('tmPst');var W;try{W=await streetWays(P.mid,P.st);}catch(e){W={err:e.message};}
 if(W.err||!W.ways.length){var t=W.err?'❌ Xarita olinmadi: '+E(W.err):'⚠ «'+E(P.st)+'» ko\'chasi OpenStreetMap xaritasida topilmadi — ko\'cha bo\'yicha aniqlab bo\'lmaydi. Yuqoridagi MFY bo\'yicha natija to\'g\'ri.';if(box)box.innerHTML=t;P.res.stErr=t;[].forEach.call(document.querySelectorAll('#tmPo .tm-stc'),function(td){td.innerHTML='<span class="tm-mut">—</span>';});return;}
 var len=0;W.ways.forEach(function(w){len+=w.len;});
 var hit=0,tot=0,list=rows.filter(function(r){return r.v.length;}).slice(-40),RES={};
 for(var i=list.length-1;i>=0;i--){var r=list[i];if(box)box.innerHTML='⏳ «'+E(P.st)+'» ('+Math.round(len)+' m): '+(list.length-i)+'/'+list.length+' kun tekshirilmoqda…';
  var lines=[];await pool(r.v.slice(0,4).filter(function(v){return v[8];}),3,async function(v){var t=await ck('tr'+v[8]+v[0]+v[4],function(){return api('/tm/track?wid='+v[8]+'&from='+v[0]+'T'+v[4]+'&to='+v[0]+'T'+(v[5]&&v[5]>v[4]?v[5]:'23:59:59'));});if(t&&t.p&&t.p.length)lines.push(t.p.map(function(p){return [p[1],p[0]];}));});
  var g=grid(lines),n=0,h2=0;W.ways.forEach(function(w){var c=cover(w.g,g);n+=c[0];h2+=c[1];});var cov=n?Math.round(h2*100/n):0;RES[r.d]=cov;tot++;if(cov>=30)hit++;
  var td=document.querySelector('#tmPo tr[data-pd="'+r.d+'"] .tm-stc');if(td)td.innerHTML=cov>=30?'<span class="tm-pill ok">✅ o\'tildi · '+cov+'%</span>':'<span class="tm-pill no">❌ o\'tilmadi'+(cov?' · '+cov+'%':'')+'</span>';}
 P.res.st={name:P.st,res:RES,len:len};
 var t='🛣 <b>«'+E(P.st)+'»</b> (xaritada '+Math.round(len)+' m): kirilgan '+tot+' kundan <b style="color:#2e7d32">'+hit+'</b> kunida ko\'chadan o\'tilgan, <b style="color:#c62828">'+(tot-hit)+'</b> kunida o\'tilmagan.'+(rows.filter(function(r){return r.v.length;}).length>40?' (oxirgi 40 kirilgan kun tekshirildi)':'')+' <span class="tm-mut">Qoida: ko\'cha uzunligining kamida 30% ida GPS yo\'li 25 m ichida.</span>';
 if(box)box.innerHTML=t;P.res.stTxt=t;S.per.out=$('tmPo').innerHTML;}
async function perLast(){
 var P=S.per;if(!P.did){msg('Tuman tanlang','err');return;}var to=lastDay();
 if(!P.mid){ /* tuman: oxirgi 31 kun ichida har MFY ga oxirgi kirish */
  perOut('<div class="tm-card" style="padding:22px">⏳ Oxirgi 31 kun olinmoqda…</div>');var from=shiftD(to,-30),d=distOf(P.did);
  try{var R=await loadRange(P.did,from,to);}catch(e){perOut('<div class="tm-card" style="padding:18px;color:#c62828">❌ '+E(hint(e.message))+'</div>');return;}
  var days=dayList(from,to),X=riskCalc(R,days,(d.mh||[]).map(function(m){return m[0];}));
  var rows=(d.mh||[]).map(function(m){return {n:mfy(m[1]),id:m[0],last:X[m[0]].last};}).sort(function(a,b){return (a.last||'0').localeCompare(b.last||'0')||a.n.localeCompare(b.n);});
  P.res={t:'l',d:d,rows:rows,from:from,to:to};
  var h='<div class="tm-card"><h3>🕓 '+E(lat(d.name))+': har MFY ga oxirgi marta qachon kirilgan <span class="tm-mut">(oxirgi 31 kun) — eng uzoq kirilmagani birinchi</span></h3><div style="overflow:auto"><table class="tm-t"><thead><tr><th>#</th><th>MFY</th><th>Oxirgi kirish</th><th class="n">Necha kun oldin</th></tr></thead><tbody>';
  rows.forEach(function(r,i){var ago=r.last?Math.round((new Date(to)-new Date(r.last))/864e5)+1:null;h+='<tr class="cl" data-pmid="'+r.id+'"><td class="tm-mut">'+(i+1)+'</td><td><b>'+E(r.n)+'</b></td><td>'+(r.last?dmy(r.last)+' ('+WDUZ[dowOf(r.last)]+')':'<span class="tm-pill no">31 kunda kirilmagan</span>')+'</td><td class="n" style="font-weight:700;color:'+(ago==null||ago>7?'#c62828':ago>3?'#8a5a00':'#2e7d32')+'">'+(ago==null?'31+':ago)+'</td></tr>';});
  perOut(h+'</tbody></table></div></div>');[].forEach.call(document.querySelectorAll('#tmPo [data-pmid]'),function(tr){tr.onclick=function(){P.mid=+tr.dataset.pmid;P.st='';P.sa=false;P.sts=null;render();perLast();};});return;}
 var m=(distOf(P.did).mh||[]).find(function(x){return x[0]===P.mid;})||[P.mid,''];
 perOut('<div class="tm-card" style="padding:22px">⏳ Oxirgi 120 kun kirishlari olinmoqda…</div>');
 try{var j=await ck('mv'+P.mid+'l'+to,function(){return api('/tm/mvis?did='+P.did+'&mid='+P.mid+'&from='+shiftD(to,-119)+'&to='+to);});}catch(e){perOut('<div class="tm-card" style="padding:18px;color:#c62828">❌ '+E(hint(e.message))+'</div>');return;}
 var V=j.v||[];
 if(!P.st){var v=V[V.length-1];perOut(lastBox(mfy(m[1]),v,to,V.length));P.res={t:'L',m:m,v:v};return;}
 var W;try{W=await streetWays(P.mid,P.st);}catch(e){W={err:e.message};}
 if(W.err||!W.ways.length){perOut(lastBox(mfy(m[1]),V[V.length-1],to,V.length)+'<div class="tm-card" style="padding:14px">⚠ «'+E(P.st)+'» ko\'chasi xaritada topilmadi — faqat MFY bo\'yicha oxirgi kirish ko\'rsatildi.</div>');return;}
 var r=await lastStreet(V,W.ways,function(n,v){perOut('<div class="tm-card" style="padding:22px">⏳ «'+E(P.st)+'»: '+dmy(v[0])+' kuni tekshirilmoqda ('+n+')…</div>');});
 perOut(r.v?lastBox(mfy(m[1])+', «'+P.st+'»',r.v,to,null,'ko\'chadan o\'tilgan ('+r.cov+'%)'):'<div class="tm-card" style="padding:18px"><b>«'+E(P.st)+'»</b>: oxirgi '+r.checked+' ta kirishda mashina bu ko\'chadan o\'tmagan (oxirgi 120 kun).'+(V.length?' MFY ga oxirgi kirish: '+dmy(V[V.length-1][0])+'.':'')+'</div>');}
function lastBox(t,v,to,n,extra){if(!v)return '<div class="tm-card" style="padding:18px"><b>'+E(t)+'</b>: oxirgi 120 kun ichida kirish yo\'q.</div>';var c=car(v[2]),ago=Math.round((new Date(to)-new Date(v[0]))/864e5)+1;
 return '<div class="tm-card tm-last"><div class="tm-lb">🕓</div><div><div class="tm-mut">'+E(t)+' — oxirgi marta</div><div class="tm-lv">'+dmy(v[0])+' <span>('+WDUZ[dowOf(v[0])]+'), '+hm(v[4])+' – '+hm(v[5])+'</span></div><div><b>'+E(c.plate)+'</b> '+E(rus(c))+(extra?' · <b style="color:#2e7d32">'+E(extra)+'</b>':'')+' · <b>'+ago+'</b> kun oldin'+(n?' · 120 kunda jami '+n+' ta kirish':'')+'</div></div></div>';}
async function lastStreet(V,ways,cb){ /* eng so'nggi kirishdan orqaga: qaysi kuni ko'chadan o'tilgan */
 var vs=V.slice().reverse().filter(function(v){return v[8];}),n=0;
 for(var i=0;i<vs.length&&n<25;i++){var v=vs[i];n++;if(cb)cb(n,v);
  var t=await ck('tr'+v[8]+v[0]+v[4],function(){return api('/tm/track?wid='+v[8]+'&from='+v[0]+'T'+v[4]+'&to='+v[0]+'T'+(v[5]&&v[5]>v[4]?v[5]:'23:59:59'));});
  if(!t||!t.p||!t.p.length)continue;var g=grid([t.p.map(function(p){return [p[1],p[0]];})]),a=0,b=0;ways.forEach(function(w){var c=cover(w.g,g);a+=c[0];b+=c[1];});
  if(a&&(b/a>=0.25||b>=8))return {v:v,cov:Math.round(b*100/a),checked:n};}
 return {v:null,checked:n};}
async function perExcel(asB64){
 var P=S.per,R=P.res;if(!R){msg('Avval hisobotni tuzing','err');return;}try{await lib('xlsx');}catch(e){msg('❌ '+E(e.message),'err');return;}
 var wb=XLSX.utils.book_new(),nm='Tozamakon davr';
 if(R.t==='t'){var a=[['Tozamakon — davr hisoboti',lat(R.d.name),dmy(P.from)+' — '+dmy(P.to)],[],['MFY','DXSH','Grafik bo\'yicha kirishi kerak edi','Aslida kirdi (mashina × marta)','Rejada (kun)','Kirildi','Kirilmadi','Bajarilish %','Rejadagi mashinaning o\'zi (kun)','Boshqa mashina (kun)','Kirilmagan sanalar','Rejadan tashqari','Oxirgi kirish'].concat(R.days.map(dmy))];
  R.rows.forEach(function(r){a.push([r.n,r.co,moTxt(r.mo,'p'),moTxt(r.mo,'a'),r.x.pl,r.x.ok,r.x.miss,pct(r.x.ok,r.x.pl),r.mo?r.mo.own:'',r.mo?r.mo.oth:'',(r.md||[]).map(dmy).join(', '),r.x.ex,r.x.last?dmy(r.x.last):''].concat(R.days.map(function(dd){var p=planned(R.R,r.id,dd),e=((R.R.mv[dd]||{})[r.id]||0)>0;return p?(e?'+':'—'):(e?'tashqari':'');})));});
  a.push([]);a.push(['JAMI','','','',R.T.pl,R.T.ok,R.T.miss,pct(R.T.ok,R.T.pl),R.T.own==null?'':R.T.own,R.T.oth==null?'':R.T.oth,'',R.T.ex]);var ws=XLSX.utils.aoa_to_sheet(a);ws['!cols']=[{wch:26},{wch:22},{wch:30},{wch:30},{wch:9},{wch:8},{wch:9},{wch:9},{wch:12},{wch:11},{wch:40},{wch:10},{wch:12}];XLSX.utils.book_append_sheet(wb,ws,'Hisobot');nm+=' '+lat(R.d.name);}
 else if(R.t==='m'){var b=[['Tozamakon — davr hisoboti',lat(R.d.name)+', '+mfy(R.m[1]),dmy(P.from)+' — '+dmy(P.to)],[],['Sana','Kun','Grafikda','Rejadagi mashina','Kim kirdi','Kirish','Chiqish','Davomiyligi (daq)','km','Holat'].concat(R.st?['Ko\'cha: '+R.st.name]:[])];
  R.rows.forEach(function(r){var pcs=r.pc.map(function(x){return car(x[1]).plate;}).join(', '),st=r.p?(r.v.length?(r.own?'Rejadagi mashina kirdi':'Faqat boshqa mashina kirdi'):'Borilmadi'):(r.v.length?'Rejadan tashqari':'');var sc=R.st?[R.st.res[r.d]==null?'':(R.st.res[r.d]>=30?'o\'tildi '+R.st.res[r.d]+'%':'o\'tilmadi '+R.st.res[r.d]+'%')]:[];
   if(!r.v.length)b.push([dmy(r.d),WDUZ[dowOf(r.d)],r.p?'ha':'',pcs,'','','','','',st].concat(sc));else r.v.forEach(function(v,i){var c=car(v[2]);b.push([i?'':dmy(r.d),i?'':WDUZ[dowOf(r.d)],i?'':(r.p?'ha':''),i?'':pcs,c.plate+' '+rus(c),hm(v[4]),hm(v[5]),Math.round(v[6]/60),v[7],i?'':st].concat(i?[]:sc));});});
  b.push([]);b.push(['JAMI: grafik bo\'yicha',R.T.pl,'rejadagi mashina kirdi',R.T.own,'faqat boshqa mashina',R.T.oth,'borildi (jami)',R.T.ok,'borilmadi',R.T.miss,'bajarilish %',pct(R.T.ok,R.T.pl),'rejadan tashqari',R.T.ex]);
  XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(b),'Kunma-kun');nm+=' '+mfy(R.m[1]);
  if(R.sa){var sa=[['Barcha ko\'chalar',mfy(R.m[1]),dmy(P.from)+' — '+dmy(P.to)],[],['Ko\'cha','Uzunligi (m)','O\'tilgan kun','Kirilgan kun','%','Oxirgi marta o\'tilgan','O\'tilmagan kunlar']];R.sa.list.forEach(function(x){sa.push([x.n,Math.round(x.len),x.pass,x.days,pct(x.pass,x.days),x.last?dmy(x.last):'',x.miss.map(dmy).join(', ')]);});if(R.sa.nf.length){sa.push([]);sa.push(['Nomi xaritada topilmagan: '+R.sa.nf.join(', ')]);}XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(sa),'Ko\'chalar');}}
 else if(R.t==='l'){var c2=[['Oxirgi kirish',lat(R.d.name),dmy(R.from)+' — '+dmy(R.to)],[],['MFY','Oxirgi kirish']];R.rows.forEach(function(r){c2.push([r.n,r.last?dmy(r.last):'31 kunda yo\'q']);});XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(c2),'Oxirgi kirish');}
 else{msg('Bu natija uchun Excel yo\'q','err');return;}
 if(asB64)return {name:(nm+' '+P.from+'_'+P.to).replace(/[\\\/:*?"<>|]+/g,' ')+'.xlsx',b64:XLSX.write(wb,{type:'base64',bookType:'xlsx'})};
 XLSX.writeFile(wb,(nm+' '+P.from+'_'+P.to).replace(/[\\\/:*?"<>|]+/g,' ')+'.xlsx');}
function perPrint(){
 var P=S.per,R=P.res;if(!R||(R.t!=='t'&&R.t!=='m')){msg('Avval hisobotni tuzing','err');return;}
 var st='@page{size:A4;margin:14mm 12mm}body{font:11pt "Times New Roman",serif;color:#000}h1{font-size:14pt;text-align:center;margin:0 0 4px}h2{font-size:12pt;margin:14px 0 6px}.c{text-align:center}.m{color:#333;font-size:10pt}table{width:100%;border-collapse:collapse;margin:4px 0 10px;font-size:9.5pt}td,th{border:1px solid #444;padding:2px 4px;vertical-align:top}th{background:#eee}.n{text-align:right}.k{display:flex;gap:8px;margin:8px 0}.k div{flex:1;border:1px solid #444;padding:6px;text-align:center}.k b{display:block;font-size:15pt}.sig{margin-top:26px;display:flex;justify-content:space-between}.r{background:#fde4e1}';
 var T=R.T,t=R.t==='t'?lat(R.d.name):lat(R.d.name)+', '+mfy(R.m[1]);
 var h='<h1>MAʼLUMOTNOMA</h1><div class="c">'+E(t)+' bo\'yicha '+dmy(P.from)+' — '+dmy(P.to)+' davrida chiqindi olib chiqish ish grafigining GPS orqali bajarilishi'+(R.st?', «'+E(R.st.name)+'» ko\'chasi bilan':'')+'</div><div class="c m">Manba: «Toza Makon» tizimi — ish grafigi va GPS kirish-chiqish maʼlumotlari</div>';
 h+='<div class="k"><div>Grafik bo\'yicha<b>'+T.pl+'</b></div><div>Borildi<b>'+T.ok+'</b></div>'+(T.own!=null?'<div>shundan rejadagi mashina<b>'+T.own+'</b></div><div>faqat boshqa mashina<b>'+T.oth+'</b></div>':'')+'<div>Borilmadi<b>'+T.miss+'</b></div><div>Bajarilish<b>'+pct(T.ok,T.pl)+'%</b></div><div>Rejadan tashqari<b>'+T.ex+'</b></div></div>';
 if(R.t==='t'){h+='<table><tr><th>№</th><th>MFY</th><th>DXSH</th>'+(R.mo?'<th>Grafik bo\'yicha kirishi kerak edi</th><th>Aslida kirdi</th>':'')+'<th>Rejada</th><th>Borildi</th><th>Borilmadi</th><th>%</th><th>Oxirgi kirish</th></tr>';R.rows.forEach(function(r,i){h+='<tr'+(r.x.miss?' class="r"':'')+'><td class="n">'+(i+1)+'</td><td>'+E(r.n)+'</td><td>'+E(r.co)+'</td>'+(R.mo?'<td>'+E(moTxt(r.mo,'p'))+'</td><td>'+E(moTxt(r.mo,'a'))+'</td>':'')+'<td class="n">'+r.x.pl+'</td><td class="n">'+r.x.ok+'</td><td class="n">'+r.x.miss+'</td><td class="n">'+pct(r.x.ok,r.x.pl)+'%</td><td>'+(r.x.last?dmy(r.x.last):'—')+'</td></tr>';});h+='</table>';}
 else{if(R.stTxt)h+='<div class="m">'+R.stTxt.replace(/<[^>]+>/g,'')+'</div>';h+='<table><tr><th>Sana</th><th>Kun</th><th>Rejadagi mashina</th><th>Kim kirdi (vaqt)</th><th>Holat</th>'+(R.st?'<th>Ko\'cha</th>':'')+'</tr>';R.rows.filter(function(r){return r.p||r.v.length;}).forEach(function(r){var who=r.v.map(function(v){return car(v[2]).plate+' '+hm(v[4])+'–'+hm(v[5]);}).join('; ');h+='<tr'+(r.p&&!r.v.length?' class="r"':'')+'><td>'+dmy(r.d)+'</td><td>'+WDUZ[dowOf(r.d)]+'</td><td>'+E(r.pc.map(function(x){return car(x[1]).plate;}).join(', '))+'</td><td>'+E(who||'—')+'</td><td>'+(r.p?(r.v.length?(r.own?'rejadagi mashina kirdi':'faqat boshqa mashina'):'BORILMADI'):'rejadan tashqari')+'</td>'+(R.st?'<td>'+(R.st.res[r.d]==null?'—':R.st.res[r.d]>=30?'o\'tildi':'o\'tilmadi')+'</td>':'')+'</tr>';});h+='</table>';}
 h+='<div class="sig"><span>Tayyorladi: ______________________</span><span>Imzo: ____________</span></div>';if(DEMO())h='<div class="c" style="color:#b00;font-weight:bold;border:2px solid #b00;padding:4px;margin-bottom:8px">SINOV MAʼLUMOTI — namuna uchun to\'qilgan raqamlar</div>'+h;
 printHtml('Tozamakon davr '+t,st,h);}
function perTgText(){var P=S.per,R=P.res,T=R.T,n=dayList(P.from,P.to).length,es=function(x){return E(x);};
 var h='📅 <b>TOZAMAKON — DAVR HISOBOTI</b>\n📍 <b>'+es(lat(R.d.name).toUpperCase())+'</b>'+(R.t==='m'?'\n🏘 <b>'+es(mfy(R.m[1]))+'</b>':'')+(R.st?'\n🛣 <b>'+es(R.st.name)+'</b>':'')+'\n🗓 <b>'+dmy(P.from)+' — '+dmy(P.to)+'</b> ('+n+' kun)\n\n';
 h+='📋 Grafik bo\'yicha: <b>'+T.pl+'</b> · ✅ borildi <b>'+T.ok+'</b> · ❌ borilmadi <b>'+T.miss+'</b> · <b>'+pct(T.ok,T.pl)+'%</b>'+(T.ex?'\n➕ Rejadan tashqari kirish: '+T.ex:'')+'\n'+(R.t==='t'&&T.own!=null?'🚛 Rejadagi mashinaning o\'zi: <b>'+T.own+'</b> · faqat boshqa mashina: <b>'+T.oth+'</b>\n':'');
 if(R.t==='t'){var nev=R.rows.filter(function(r){return r.x.pl&&!r.x.ok;}),bad=R.rows.filter(function(r){return r.x.miss;}),full=R.rows.filter(function(r){return r.x.pl&&!r.x.miss;}).length;
  if(nev.length)h+='\n🔴 <b>Butun davr davomida borilmagan ('+nev.length+')</b>\n'+nev.slice(0,30).map(function(r,i){return (i+1)+'. '+es(r.n)+' — rejada '+r.x.pl+' kun'+(r.mo?'\n   📋 kerak edi: '+es(moTxt(r.mo,'p')||'—')+'\n   🚛 aslida: '+es(moTxt(r.mo,'a')||'hech kim kirmadi'):'');}).join('\n')+(nev.length>30?'\n…':'')+'\n';
  var part=bad.filter(function(r){return r.x.ok;});if(part.length)h+='\n🟠 <b>Qisman bajarilgan ('+part.length+')</b>\n'+part.slice(0,30).map(function(r,i){return (i+1)+'. '+es(r.n)+' — '+pct(r.x.ok,r.x.pl)+'% ('+r.x.ok+'/'+r.x.pl+')'+(r.x.last?', oxirgi: '+dmy(r.x.last):'')+(r.mo?'\n   📋 kerak edi: '+es(moTxt(r.mo,'p')||'—')+'\n   🚛 aslida: '+es(moTxt(r.mo,'a')||'—'):'')+(r.md&&r.md.length?'\n   ❌ kirilmagan: '+r.md.slice(0,10).map(function(x){return x.slice(8,10)+'.'+x.slice(5,7);}).join(', ')+(r.md.length>10?' …':''):'');}).join('\n')+(part.length>30?'\n…':'')+'\n';
  h+='\n✅ To\'liq bajarilgan: <b>'+full+'</b> MFY\n';}
 else{h+='🚛 Rejadagi mashinaning o\'zi kirdi: <b>'+T.own+'</b> kun ('+pct(T.own,T.pl)+'%) · faqat boshqa mashina: <b>'+T.oth+'</b> kun\n';var miss=R.rows.filter(function(r){return r.p&&!r.v.length;});if(miss.length)h+='\n❌ <b>Borilmagan kunlar ('+miss.length+')</b>: '+miss.map(function(r){return dmy(r.d).slice(0,5);}).join(', ')+'\n';
  if(R.last||R.V&&R.V.length){var v=R.V[R.V.length-1];h+='🕓 Oxirgi kirish: <b>'+dmy(v[0])+'</b> '+hm(v[4])+' — '+es(car(v[2]).plate)+'\n';}
  if(R.sa){var nv=R.sa.list.filter(function(x){return x.days&&!x.pass;}),lw=R.sa.list.filter(function(x){return x.pass&&pct(x.pass,x.days)<80;});h+='\n🛣 <b>Ko\'chalar</b> ('+R.sa.list.length+' ta xaritada, '+R.sa.n+' kirilgan kun bo\'yicha)\n'+(nv.length?'❌ Umuman o\'tilmagan: '+nv.map(function(x){return es(x.n);}).join(', ')+'\n':'')+(lw.length?'🟡 Kam o\'tilgan: '+lw.slice(0,20).map(function(x){return es(x.n)+' '+x.pass+'/'+x.days;}).join(', ')+'\n':'')+(!nv.length&&!lw.length?'✅ Barcha ko\'chalardan muntazam o\'tilgan\n':'');}
  if(R.stTxt)h+='\n'+R.stTxt.replace(/<span class="tm-mut">.*?<\/span>/,'').replace(/<b[^>]*>/g,'<b>').replace(/<(?!\/?b>)[^>]+>/g,'')+'\n';}
 return h+'\n<i>Manba: Toza Makon — ish grafigi va GPS kirish-chiqish. Batafsil — ilovadagi Excel faylda.</i>';}
async function perTg(){
 if(!owner()){msg('Telegramga faqat administrator yuboradi','err');return;}var P=S.per;if(!P.res||(P.res.t!=='t'&&P.res.t!=='m')){msg('Avval «📊 Hisobotni tuzish» ni bosing','err');return;}
 var t=perTgText();
 modal('📣 Davr hisobotini guruhga yuborish','<div class="tm-mut" style="margin-bottom:8px">Tozamakon guruhidagi <b>'+E(lat(P.res.d.name))+'</b> mavzusiga yuboriladi.</div><div style="white-space:pre-wrap;background:#f4f7f9;border-radius:10px;padding:10px;max-height:300px;overflow:auto;font-size:13px">'+t+'</div><label style="display:block;margin:10px 0"><input type="checkbox" id="tmPtx" checked> Excel faylni ham ilova qilish</label><div id="tmPtr" style="font-weight:700"></div>',
  [['📣 Yuborish','p',async function(o,btn){btn.disabled=true;$('tmPtr').textContent='⏳ yuborilmoqda…';try{var f=$('tmPtx').checked?await perExcel(true):null;var r=await api('/tm/psend',{method:'POST',body:{did:P.res.d.id,text:t,file:f}});$('tmPtr').textContent=r.sent?'✅ Yuborildi':'⚠ '+(r.info||'yuborilmadi');}catch(e){$('tmPtr').textContent='❌ '+hint(e.message);}btn.disabled=false;}]]);}
function printHtml(title,st,h){var f=document.createElement('iframe');f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';document.body.appendChild(f);
 var d=f.contentWindow.document;d.open();d.write('<!doctype html><html><head><meta charset="utf-8"><title>'+E(title)+'</title><style>'+st+'</style></head><body>'+h+'</body></html>');d.close();
 setTimeout(function(){try{f.contentWindow.focus();f.contentWindow.print();}catch(e){}setTimeout(function(){f.remove();},60000);},400);}

/* ---------- v8.24: 👥 ABONENTLAR — Toza Makon Excel'idan, faqat shu kompyuterda (IndexedDB), serverga yuborilmaydi ----------
   Olinmaydi: JSHSHIR (PINFL), pasport, tug'ilgan sana, telefonlar, kadastr, elektr hisob raqami. */
var AB=null; /* v8.28: {files:[{k,t,name,at,n,m,q,qs,ya}], cur:<tuman kaliti>, rows:[...faqat tanlangan tuman]} — IndexedDB: 'abI' (ro'yxat) + 'ab:<k>' (har tuman alohida) */
var AF={id:0,fio:1,hr:2,tum:3,ko:4,mah:5,ko2:6,uy:7,kv:8,ya:9,qz:10,hq:11,lpd:12,lps:13,vil:14};
function idb(){return new Promise(function(ok,no){var r=indexedDB.open('tmAbon',1);r.onupgradeneeded=function(){r.result.createObjectStore('kv');};r.onsuccess=function(){ok(r.result);};r.onerror=function(){no(r.error);};});}
async function idbDo(mode,fn){var db=await idb();return new Promise(function(ok,no){var t=db.transaction('kv',mode),st=t.objectStore('kv'),rq=fn(st);t.oncomplete=function(){ok(rq&&rq.result);};t.onerror=function(){no(t.error);};});}
async function abLoad(tum){
 if(!AB){AB={files:[],rows:[],cur:null,byM:{}};try{var I=await idbDo('readonly',function(s){return s.get('abI');});if(I&&I.files){AB.files=I.files;await abMigK();}else{var old=await idbDo('readonly',function(s){return s.get('ab');});if(old&&old.rows&&old.rows.length)await abSave(old.rows,old.name,old.at,true);}}catch(e){}}
 if(tum){var k=abT(tum);if(!abFile(k)){var k2=abKey(k,(AB.files||[]).map(function(f){return f.k;}));if(k2)k=k2;}if(AB.cur!==k&&abFile(k)){var o=null;try{o=await idbDo('readonly',function(s){return s.get('ab:'+k);});}catch(e){}AB.rows=(o&&o.rows)||[];AB.cur=k;abIndex();}}
 return AB;}
async function abMigK(){ /* v8.29: nomlar moslashtirilgan — eski kalit bilan saqlangan tumanni yangi kalitga ko'chirish */
 var ch=0;for(var i=0;i<AB.files.length;i++){var f=AB.files[i],nk=abT(f.t);if(nk===f.k||AB.files.some(function(x){return x.k===nk;}))continue;
  try{var o=await idbDo('readonly',function(s){return s.get('ab:'+f.k);});if(o)await idbDo('readwrite',function(s){return s.put(o,'ab:'+nk);});var ok2=f.k;await idbDo('readwrite',function(s){return s.delete('ab:'+ok2);});f.k=nk;ch=1;}catch(e){}}
 if(ch){try{await idbDo('readwrite',function(s){return s.put({files:AB.files},'abI');});}catch(e){}}}
function abFile(k){return AB&&(AB.files||[]).find(function(f){return f.k===k;});}
async function abRowsK(k){if(AB.cur===k)return AB.rows;var o=null;try{o=await idbDo('readonly',function(s){return s.get('ab:'+k);});}catch(e){}return (o&&o.rows)||[];}
async function abSave(rows,name,at,migr){ /* tuman bo'yicha ajratib saqlaydi: shu tumanning eski fayli almashadi, boshqalari qoladi */
 var g={},disp={};rows.forEach(function(r){var k=abT(r[AF.tum])||'?';(g[k]=g[k]||[]).push(r);var t=r[AF.tum]||'';(disp[k]=disp[k]||{})[t]=(disp[k][t]||0)+1;});
 var ks=Object.keys(g);for(var i=0;i<ks.length;i++){var k=ks[i],R=g[k],ms={},q=0,qs=0,ya=0;var hn=0,hs=0;R.forEach(function(r){ms[nrm(r[AF.mah])]=1;ya+=+r[AF.ya]||0;if(+r[AF.qz]>0){q++;qs+=+r[AF.qz];}else if(+r[AF.hq]>0){hn++;hs+=+r[AF.hq];}});
  var t=Object.keys(disp[k]).sort(function(a,b){return disp[k][b]-disp[k][a];})[0]||k;
  await idbDo('readwrite',function(s){return s.put({rows:R},'ab:'+k);});
  AB.files=(AB.files||[]).filter(function(f){return f.k!==k;}).concat([{k:k,t:t,name:name,at:at||Date.now(),n:R.length,m:Object.keys(ms).length,q:q,qs:Math.round(qs),ya:ya,hn:hn,hs:Math.round(hs)}]);
  if(AB.cur===k){AB.rows=R;abIndex();}}
 AB.files.sort(function(a,b){return lat(a.t).localeCompare(lat(b.t));});
 await idbDo('readwrite',function(s){return s.put({files:AB.files},'abI');});if(migr){try{await idbDo('readwrite',function(s){return s.delete('ab');});}catch(e){}}
 return ks;}
function abReady(){return !!(AB&&AB.files&&AB.files.length);}
var AB_AL={jalolkodok:'jalakodok',jalolkudok:'jalakodok',jalalkodok:'jalakodok',xonobod:'xonobod!'}; /* v8.29: Excel nomi ≠ Toza Makon nomi (Jalolkuduk = Jalaquduq tumani, «Xonobod tumani» = Xonobod shahri) */
function abT(t){var n=nrm(t),k=n.split(' ')[0].replace(/u/g,'o')+(/sxax/.test(n)?'!':'');return AB_AL[k]||k;} /* «Олтинкул» = «Oltinkoʻl» */
function abKey(k,keys){ /* v8.29: aniq topilmasa — o'xshashi (bitta bo'lsa): shahar/tuman belgisisiz yoki 1–2 harf farq */
 if(keys.indexOf(k)>=0)return k;var b=k.replace('!',''),c=keys.filter(function(x){return x.replace('!','')===b;});if(c.length===1)return c[0];
 c=keys.filter(function(x){return x.slice(-1)===k.slice(-1)||k.slice(-1)!=='!'&&x.slice(-1)!=='!';}).filter(function(x){return b.length>=5&&lev(b,x.replace('!',''))<=2;});return c.length===1?c[0]:'';}
function abIndex(){AB.byM={};(AB.rows||[]).forEach(function(r){var k=abT(r[AF.tum])+'|'+nrm(r[AF.mah]);(AB.byM[k]=AB.byM[k]||[]).push(r);});}
function abKeyM(tuman,m){return abT(tuman)+'|'+nrm(m);}
function abRowsOf(tuman,m){if(!abReady()||AB.cur!==abT(tuman))return null;var a=AB.byM[abKeyM(tuman,m)];if(a)return a;var t=abT(tuman),q=nrm(m),best=null;Object.keys(AB.byM).forEach(function(k){var p=k.split('|');if(p[0]!==t)return;if(fz(p[1],q)>=2||fz(q,p[1])>=2)best=best||AB.byM[k];});return best;}
function abStat(tuman,m){var a=abRowsOf(tuman,m);if(!a)return null;var q=a.filter(function(r){return +r[AF.qz]>0;});var s=0;q.forEach(function(r){s+=+r[AF.qz]||0;});var y=0;a.forEach(function(r){y+=+r[AF.ya]||0;});return {n:a.length,ya:y,q:q.length,qp:pct(q.length,a.length),qs:s};}
function som(n){n=Math.round(+n||0);return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');}
function hk(s){return fold(s).replace(/kh/g,'x').replace(/h/g,'x').replace(/q/g,'k').replace(/[^a-z0-9]+/g,' ').trim();}
async function abImport(file){
 try{await lib('xlsx');}catch(e){msg('❌ '+E(e.message),'err');return;}
 msg('⏳ «'+E(file.name)+'» o\'qilmoqda…');
 try{var wb=XLSX.read(await file.arrayBuffer(),{type:'array'}),ws=wb.Sheets[wb.SheetNames[0]],A=XLSX.utils.sheet_to_json(ws,{header:1,raw:true,defval:''});
  var hi=-1;for(var i=0;i<Math.min(15,A.length);i++){if(A[i].some(function(c){return /^f i sx$|^fio$|^f i o$/.test(hk(c));})){hi=i;break;}}
  if(hi<0)throw new Error('Sarlavha topilmadi (F.I.Sh ustuni bo\'lishi kerak). Toza Makon\'dan yuklangan abonentlar Excel faylini tanlang.');
  var H=A[hi].map(hk),d0=hi+1;
  /* v8.28: ikki qatorli sarlavha («Сальдо охири» ostida «қарздорлик | ҳақдорлик») — birlashtiriladi */
  var R2=A[hi+1]||[];if(R2.some(function(c){return /karzdor|xakdor|pereplat|dolg|summa|sana|soni/.test(hk(c));})&&!R2.some(function(c){return /^\d{9,14}$/.test(String(c).replace(/\s/g,''));})){var par='';H=A[hi].map(function(c,j){var a=hk(c);if(a)par=a;else a=par;var b=hk(R2[j]);return (b?a+' '+b:a).trim();});d0=hi+2;}
  var col=function(re,not){var L=Array.isArray(re)?re:[re];for(var q=0;q<L.length;q++){for(var j=0;j<H.length;j++){if(L[q].test(H[j])&&!(not&&not.test(H[j])))return j;}}return -1;};
  var C=[col(/^id$/),col(/^f i sx$|^fio$|^f i o$/),col(/xisob rakam/,/elektr/),col(/^tuman/),col(/korxona/),col(/^maxal/),col(/^kocx?a|^kucx?a/),col(/^uy$|^uy rakami/),col(/^kv$/),col(/yasxovcxilar soni/,/iiv/),col([/saldo oxiri\s*karzdor/,/oxiri.*karzdor/,/karzdorlik/,/dolg|zadolz/],/boslan|bosxi|nacal|kirim|xisoblan/),col([/saldo oxiri\s*xakdor/,/oxiri.*xakdor/,/xakdorlik|xak dorlik/,/pereplat|ortikcxa tolov|avans/],/boslan|bosxi|nacal|kirim|xisoblan/),col(/oxirgi tolov sanasi/),col(/oxirgi tolov summasi/),col(/^viloyat/)];
  if(C[1]<0||C[5]<0)throw new Error('F.I.Sh yoki Mahalla ustuni topilmadi');
  var numv=function(v){if(typeof v==='number')return v;var t=String(v==null?'':v).replace(/[\s\u00a0']/g,'');if(/,\d{1,2}$/.test(t))t=t.replace(/\./g,'').replace(',','.');else t=t.replace(/,/g,'');return +t||0;};
  var rows=[];for(var k=d0;k<A.length;k++){var r=A[k];if(!r||!String(r[C[1]]||'').trim())continue;var row=C.map(function(j,ix){var v=j<0?'':r[j];if(ix===AF.qz||ix===AF.hq||ix===AF.ya||ix===AF.lps)return numv(v);if(ix===AF.lpd&&typeof v==='number'){var d=new Date(Math.round((v-25569)*864e5));return d.toISOString().slice(0,10);}return String(v==null?'':v).replace(/\s+/g,' ').trim();});
   if(row[AF.qz]<0){row[AF.hq]=(+row[AF.hq]||0)+(-row[AF.qz]);row[AF.qz]=0;}if(row[AF.hq]<0)row[AF.hq]=-row[AF.hq];   /* haqdorlik ustunida manfiy yozilgan bo'lsa ham — haqdorlik; qarzdorlik ustunida manfiy — haqdorlik */
   rows.push(row);}
  if(!rows.length)throw new Error('Faylda abonent topilmadi');
  var nHq=rows.filter(function(r){return r[AF.hq]>0;}).length,nQz=rows.filter(function(r){return r[AF.qz]>0;}).length,colInfo=' Ustunlar: qarzdorlik '+(C[AF.qz]>=0?'✓ ('+som(nQz)+' ta)':'<b style="color:#c62828">topilmadi</b>')+', haqdorlik '+(C[AF.hq]>=0?'✓ ('+som(nHq)+' ta)':'<b style="color:#c62828">topilmadi</b> — fayl sarlavhasini menga yuboring')+'.';
  await abLoad();var had=(AB.files||[]).map(function(f){return f.k;});var ks=await abSave(rows,file.name,Date.now());var rep=ks.some(function(k){return had.indexOf(k)>=0;});S.ab=S.ab||{t:'',m:'',k:'',q:''};S.ab.t=ks.length===1?ks[0]:'';S.ab.m='';S.ab.k='';S.ab.q='';
  var tot=AB.files.reduce(function(a,f){return a+f.n;},0);
  msg('✅ '+ks.map(function(k){var f=abFile(k);return E(lat(f.t))+': '+som(f.n)+' ta';}).join(', ')+' saqlandi'+(rep?' (shu tumanning avvalgi fayli almashtirildi':' (yangi tuman qo\'shildi')+', boshqa tumanlar o\'zgarmadi). Jami: <b>'+AB.files.length+'</b> tuman/shahar, <b>'+som(tot)+'</b> ta abonent — faqat shu kompyuterda. JSHSHIR, pasport, telefon va tug\'ilgan sana olinmadi.'+colInfo,'ok');render();
 }catch(e){msg('❌ '+E(e.message),'err');}}
async function abClear(){if(!confirm('BARCHA tumanlarning abonentlari shu kompyuterdan o\'chirilsinmi?'))return;await abLoad();var ks=(AB.files||[]).map(function(f){return f.k;});try{for(var i=0;i<ks.length;i++){await idbDo('readwrite',function(s){return s.delete('ab:'+ks[i]);});}await idbDo('readwrite',function(s){return s.delete('abI');});await idbDo('readwrite',function(s){return s.delete('ab');});}catch(e){}AB={files:[],rows:[],cur:null,byM:{}};S.ab={t:'',m:'',k:'',q:''};msg('🗑 Hammasi o\'chirildi','ok');render();}
async function abDel(k){var f=abFile(k);if(!f||!confirm(lat(f.t)+' abonentlari ('+som(f.n)+' ta) shu kompyuterdan o\'chirilsinmi? Boshqa tumanlar qoladi.'))return;try{await idbDo('readwrite',function(s){return s.delete('ab:'+k);});}catch(e){}AB.files=AB.files.filter(function(x){return x.k!==k;});if(AB.cur===k){AB.cur=null;AB.rows=[];abIndex();}try{await idbDo('readwrite',function(s){return s.put({files:AB.files},'abI');});}catch(e){}if(S.ab.t===k){S.ab.t='';S.ab.m='';S.ab.k='';}msg('🗑 '+E(lat(f.t))+' o\'chirildi','ok');render();}
function tmOpenSite(hr){var t=String(hr||'');if(t&&navigator.clipboard)navigator.clipboard.writeText(t).catch(function(){});window.open('https://tozamakon.eco/','_blank','noopener');if(t)msg('📋 Hisob raqami '+E(t)+' nusxalandi — Toza Makon\'da qidiruvga qo\'ying (Ctrl+V).','ok');}
async function renderAb(b){
 await abLoad();S.ab=S.ab||{t:'',m:'',k:'',q:''};var A=S.ab;if(A.t&&!abFile(A.t)){var kk=abT(A.t);A.t=abFile(kk)?kk:'';}var AF0=A.t?abFile(A.t):null;if(AF0)await abLoad(AF0.t);
 $('tmCrumb').innerHTML='<a data-go="reg">🌐 Andijon viloyati</a> › <a data-ab="root">👥 Abonentlar</a>'+(AF0?' › <a data-ab="t">'+E(lat(AF0.t))+'</a>':'')+(A.m?' › <a data-ab="m">'+E(mfy(A.m))+'</a>':'')+(A.k?' › <b>'+E(lat(A.k))+'</b>':'');
 var h='<div class="tm-card"><h3>👥 Abonentlar <span class="tm-mut">'+(abReady()?'— '+som(AB.files.reduce(function(a,f){return a+f.n;},0))+' ta · '+AB.files.length+' tuman/shahar':'')+'</span><span class="sp"></span>'
  +'<label class="tm-b p" style="cursor:pointer">📥 Excel yuklash<input type="file" id="tmAbF" accept=".xlsx,.xls" style="display:none"></label><span class="tm-b" data-tmsite="">➕ Fuqaro qo\'shish (Toza Makon)</span>'+(abReady()&&owner()?'<span class="tm-b" id="tmAbB" title="Telegram guruhida hisob raqami bo\'yicha so\'rov uchun">📤 Botga yuklash</span>':'')+(owner()?'<span class="tm-b" id="tmStB" title="Botda ko\'chalar bo\'yicha kirdi/kirmadi uchun — ko\'cha chiziqlari (xarita)">🛣 Ko\'chalarni botga yuklash</span>':'')+(abReady()?'<span class="tm-b" id="tmAbX">🗑 Hammasini o\'chirish</span>':'')+'</h3>';
 if(!abReady()){b.innerHTML=h+'<div style="padding:16px 18px;line-height:1.7"><b>Qanday qo\'shiladi:</b><br>1. Toza Makon saytida abonentlar ro\'yxatini Excel qilib yuklab oling (siz yuborgan «Абонентлар» fayli kabi).<br>2. Shu yerda «📥 Excel yuklash» ni bosib, faylni tanlang.<br><br>🔒 Fayl faqat <b>shu kompyuterdagi brauzerda</b> saqlanadi — serverga, Telegramga yoki boshqa xodimlarga yuborilmaydi. <b>JSHSHIR, pasport, tug\'ilgan sana va telefon raqamlari olinmaydi.</b><br>«➕ Fuqaro qo\'shish» va JSHSHIR bo\'yicha qidiruv — Toza Makon\'ning o\'zida (tugma saytni ochadi).</div></div>';abBind(b);return;}
 h+='<div class="tm-bar" style="margin:0;padding:10px 14px"><input type="text" id="tmAbQ" placeholder="🔎 F.I.Sh, uy raqami yoki hisob raqami" value="'+E(A.q)+'" style="max-width:420px"><select id="tmAbT"><option value="">— barcha tumanlar ('+AB.files.length+') —</option>'+AB.files.map(function(f){return '<option'+(f.k===A.t?' selected':'')+' value="'+E(f.k)+'">'+E(lat(f.t))+' — '+som(f.n)+'</option>';}).join('')+'</select><span class="tm-mut">Har tuman/shahar Excel\'ini alohida yuklang — qo\'shilib boradi; shu tumanning yangi fayli faqat o\'shani almashtiradi.</span></div></div>';
 if(!A.t){await abAllView(b,h,A);return;}
 var q=nrm(A.q),rows=AB.rows.filter(function(r){return (!A.m||r[AF.mah]===A.m)&&(!A.k||r[AF.ko2]===A.k);});
 if(q){var qd=A.q.replace(/\D/g,'');rows=rows.filter(function(r){return fz(nrm(r[AF.fio]),q)>=2||(qd.length>=3&&(String(r[AF.hr]).indexOf(qd)>=0||String(r[AF.id]||'')===qd))||nrm(r[AF.uy])===q;});h+=abHouses(rows.slice(0,300),rows.length);b.innerHTML=h;abBind(b);return;}
 if(!A.m){var g={};rows.forEach(function(r){var k=r[AF.tum]+'\u0001'+r[AF.mah];var o=g[k]=g[k]||{t:r[AF.tum],m:r[AF.mah],n:0,ya:0,q:0,qs:0,h:0,hs:0,ko:r[AF.ko]};o.n++;o.ya+=+r[AF.ya]||0;if(+r[AF.qz]>0){o.q++;o.qs+=+r[AF.qz];}else if(+r[AF.hq]>0){o.h++;o.hs+=+r[AF.hq];}});
  var L=Object.keys(g).map(function(k){return g[k];}).sort(function(a,c){return pct(c.q,c.n)-pct(a.q,a.n)||a.m.localeCompare(c.m);});var T={n:0,q:0,qs:0,h:0,hs:0};L.forEach(function(o){T.n+=o.n;T.q+=o.q;T.qs+=o.qs;T.h+=o.h;T.hs+=o.hs;});
  h+=perKpi([['Abonentlar',som(T.n),''],['MFY',L.length,''],['Qarzdor abonent',som(T.q),'no',pct(T.q,T.n)+'%'],['Qarzdorlik jami',som(T.qs)+' so\'m','no'],['Haqdor abonent',som(T.h),'ok',som(T.hs)+' so\'m oldindan to\'langan']]);
  h+='<div class="tm-card"><h3>🏘 MFY lar bo\'yicha <span class="tm-mut">— qarzdorlik ulushi yuqorisi birinchi · bosing — ko\'chalar</span></h3><div style="overflow:auto"><table class="tm-t"><thead><tr><th>#</th><th>MFY</th><th>Tuman</th><th class="n">Abonent</th><th class="n">Yashovchi</th><th class="n">Qarzdor</th><th style="min-width:120px">Qarzdorlik %</th><th class="n">Qarz (so\'m)</th></tr></thead><tbody>';
  L.forEach(function(o,i){var p=pct(o.q,o.n);h+='<tr class="cl" data-abm="'+E(o.m)+'" data-abt="'+E(A.t)+'"><td class="tm-mut">'+(i+1)+'</td><td><b>'+E(mfy(o.m))+'</b><div class="tm-mut">'+E(lat(o.ko))+'</div></td><td>'+E(lat(o.t))+'</td><td class="n">'+o.n+'</td><td class="n">'+o.ya+'</td><td class="n">'+o.q+'</td><td><div style="display:flex;gap:8px;align-items:center"><div class="tm-bar2" style="background:#e3f4e6"><u style="width:'+p+'%;background:linear-gradient(90deg,#ef5350,#c62828)"></u></div><b>'+p+'%</b></div></td><td class="n">'+som(o.qs)+'</td></tr>';});
  b.innerHTML=h+'</tbody></table></div></div>';abBind(b);return;}
 if(!A.k){h+=debtCard(rows);var g2={};rows.forEach(function(r){var k=r[AF.ko2]||'—';var o=g2[k]=g2[k]||{k:k,n:0,q:0,qs:0,u:{}};o.n++;o.u[r[AF.uy]]=1;if(+r[AF.qz]>0){o.q++;o.qs+=+r[AF.qz];}});
  h+='<div class="tm-card"><h3>🛣 '+E(mfy(A.m))+': ko\'chalar <span class="tm-mut">— bosing: uylar</span></h3><div style="overflow:auto"><table class="tm-t"><thead><tr><th>#</th><th>Ko\'cha</th><th class="n">Uy</th><th class="n">Abonent</th><th class="n">Qarzdor</th><th class="n">%</th><th class="n">Qarz (so\'m)</th></tr></thead><tbody>';
  Object.keys(g2).sort().forEach(function(k,i){var o=g2[k];h+='<tr class="cl" data-abk="'+E(k)+'"><td class="tm-mut">'+(i+1)+'</td><td><b>'+E(lat(k))+'</b></td><td class="n">'+Object.keys(o.u).length+'</td><td class="n">'+o.n+'</td><td class="n">'+o.q+'</td><td class="n"><b>'+pct(o.q,o.n)+'%</b></td><td class="n">'+som(o.qs)+'</td></tr>';});
  b.innerHTML=h+'</tbody></table></div></div>';abBind(b);return;}
 h+=debtCard(rows);h+=abHouses(rows.sort(function(a,c){return (parseInt(a[AF.uy])||0)-(parseInt(c[AF.uy])||0)||String(a[AF.kv]).localeCompare(String(c[AF.kv]));}),rows.length);b.innerHTML=h;abBind(b);}
async function abAllView(b,h,A){ /* v8.28: barcha tumanlar — har tuman alohida qator; qidiruv hisob raqami / ID bo'yicha hammasidan */
 var qd=String(A.q||'').replace(/\D/g,'');
 if(A.q&&qd.length>=6){var out=[];for(var i=0;i<AB.files.length;i++){var R=await abRowsK(AB.files[i].k);R.forEach(function(r){if(String(r[AF.hr]).indexOf(qd)>=0||String(r[AF.id]||'')===qd)out.push(r);});if(out.length>=300)break;}
  h+=out.length?abHouses(out.slice(0,300),out.length):'<div class="tm-card" style="padding:14px" class="tm-mut">«'+E(A.q)+'» — hisob raqami yoki ID yuklangan tumanlarda topilmadi.</div>';b.innerHTML=h;abBind(b);return;}
 if(A.q){h+='<div class="tm-card" style="padding:14px">🔎 Ism, uy yoki ko\'cha bo\'yicha qidirish uchun avval tepadan <b>tuman yoki shaharni tanlang</b>. Hisob raqami yoki ID (6+ raqam) — barcha tumanlardan qidiriladi.</div>';}
 var T={n:0,q:0,qs:0,m:0,h:0,hs:0};AB.files.forEach(function(f){T.n+=f.n;T.q+=f.q;T.qs+=f.qs;T.m+=f.m;T.h+=f.hn||0;T.hs+=f.hs||0;});
 h+=perKpi([['Abonentlar',som(T.n),''],['Tuman/shahar',AB.files.length,''],['Qarzdor abonent',som(T.q),'no',pct(T.q,T.n)+'%'],['Qarzdorlik jami',som(T.qs)+' so\'m','no'],['Haqdor abonent',som(T.h),'ok',som(T.hs)+' so\'m oldindan to\'langan']]);
 h+='<div class="tm-card"><h3>🗂 Yuklangan tumanlar va shaharlar <span class="tm-mut">— bosing: o\'sha tuman · 🗑 — faqat shu tumanni o\'chirish</span></h3><div style="overflow:auto"><table class="tm-t"><thead><tr><th>#</th><th>Tuman / shahar</th><th class="n">Abonent</th><th class="n">MFY</th><th class="n">Qarzdor</th><th class="n">%</th><th class="n">Qarz (so\'m)</th><th class="n">Haqdor</th><th>Fayl</th><th>Yuklangan</th><th></th></tr></thead><tbody>';
 AB.files.slice().sort(function(a,c){return pct(c.q,c.n)-pct(a.q,a.n);}).forEach(function(f,i){var p=pct(f.q,f.n);h+='<tr class="cl" data-abtk="'+E(f.k)+'"><td class="tm-mut">'+(i+1)+'</td><td><b>'+E(lat(f.t))+'</b></td><td class="n">'+som(f.n)+'</td><td class="n">'+f.m+'</td><td class="n">'+som(f.q)+'</td><td class="n"><b style="color:'+(p>=50?'#c62828':p>=25?'#8a5a00':'#2e7d32')+'">'+p+'%</b></td><td class="n">'+som(f.qs)+'</td><td class="n" style="color:#2e7d32">'+(f.hn!=null?som(f.hn)+'<div class="tm-mut">'+som(f.hs)+' so\'m</div>':'—')+'</td><td class="tm-mut">'+E(f.name||'')+'</td><td class="tm-mut">'+new Date(f.at).toLocaleDateString('ru-RU')+'</td><td><span class="tm-b" data-abdel="'+E(f.k)+'" style="padding:4px 9px" title="Faqat shu tumanni o\'chirish">🗑</span></td></tr>';});
 b.innerHTML=h+'</tbody></table></div><div class="tm-mut" style="padding:8px 14px">Hali yuklanmagan tumanlar: Toza Makon\'dan o\'sha tumanning abonentlar Excel\'ini yuklab olib, «📥 Excel yuklash» bilan qo\'shing.</div></div>';abBind(b);}
function debtCard(rows){ /* v8.27: eng katta qarzdorlar (shu MFY/ko'cha) + Excel */
 var q=rows.filter(function(r){return +r[AF.qz]>0;}).sort(function(a,b){return (+b[AF.qz])-(+a[AF.qz]);});if(!q.length)return '';var sum=0;q.forEach(function(r){sum+=+r[AF.qz];});S.debtRows=q;
 return '<div class="tm-card"><h3>💰 Eng katta qarzdorlar <span class="tm-mut">— '+q.length+' ta qarzdor · jami '+som(sum)+' so\'m</span><span class="sp"></span><span class="tm-b p" id="tmDebtX">📥 Qarzdorlar (Excel)</span></h3><div style="overflow:auto"><table class="tm-t"><thead><tr><th>#</th><th>F.I.Sh</th><th>Hisob raqami</th><th>Ko\'cha, uy</th><th class="n">Jon boshi</th><th class="n">Qarz (so\'m)</th><th>Oxirgi to\'lov</th></tr></thead><tbody>'
  +q.slice(0,10).map(function(r,i){return '<tr><td class="tm-mut">'+(i+1)+'</td><td><b>'+E(lat(r[AF.fio]))+'</b></td><td class="tm-mut">'+E(r[AF.hr])+'</td><td>'+E(lat(r[AF.ko2]))+(r[AF.uy]?', '+E(r[AF.uy])+'-uy':'')+'</td><td class="n">'+E(r[AF.ya])+'</td><td class="n" style="color:#c62828;font-weight:700">'+som(r[AF.qz])+'</td><td class="tm-mut">'+(r[AF.lpd]?E(dmy(String(r[AF.lpd]).slice(0,10))):'—')+'</td></tr>';}).join('')+'</tbody></table></div>'+(q.length>10?'<div class="tm-mut" style="padding:6px 14px">… qolgan '+(q.length-10)+' tasi — Excel faylda</div>':'')+'</div>';}
function debtExcel(){var q=S.debtRows||[];if(!q.length)return;lib('xlsx').then(function(){var a=[['№','F.I.Sh','Hisob raqami','ID','Tuman','MFY','Ko\'cha','Uy','Kv','Jon boshi','Qarzdorlik (so\'m)','Oxirgi to\'lov','Summasi']];
 q.forEach(function(r,i){a.push([i+1,lat(r[AF.fio]),String(r[AF.hr]),String(r[AF.id]||''),lat(r[AF.tum]),mfy(r[AF.mah]),lat(r[AF.ko2]),r[AF.uy],r[AF.kv],+r[AF.ya]||'',+r[AF.qz],r[AF.lpd]?dmy(String(r[AF.lpd]).slice(0,10)):'',+r[AF.lps]||'']);});
 var ws=XLSX.utils.aoa_to_sheet(a);ws['!cols']=[{wch:5},{wch:30},{wch:15},{wch:11},{wch:18},{wch:20},{wch:20},{wch:6},{wch:6},{wch:9},{wch:15},{wch:12},{wch:10}];var wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Qarzdorlar');
 XLSX.writeFile(wb,('Qarzdorlar '+mfy(S.ab.m||'')+(S.ab.k?' '+lat(S.ab.k):'')).replace(/[\\\/:*?"<>|]+/g,' ')+'.xlsx');}).catch(function(e){msg('❌ '+E(e.message),'err');});}
function abHouses(rows,total){var h='<div class="tm-card"><h3>🏠 Uylar va abonentlar <span class="tm-mut">— '+total+' ta'+(total>rows.length?' (birinchi '+rows.length+')':'')+'</span></h3><div style="overflow:auto"><table class="tm-t"><thead><tr><th>Uy</th><th>Kv</th><th>F.I.Sh</th><th>Hisob raqami</th><th>MFY / ko\'cha</th><th class="n">Yashovchi</th><th class="n">Qarz</th><th>Oxirgi to\'lov</th><th></th></tr></thead><tbody>';
 rows.forEach(function(r){h+='<tr><td><b>'+E(r[AF.uy])+'</b></td><td>'+E(r[AF.kv])+'</td><td>'+E(lat(r[AF.fio]))+'</td><td class="tm-mut">'+E(r[AF.hr])+'</td><td class="tm-mut">'+E(mfy(r[AF.mah]))+'<br>'+E(lat(r[AF.ko2]))+'</td><td class="n">'+E(r[AF.ya])+'</td><td class="n" style="color:'+(+r[AF.qz]>0?'#c62828':'#2e7d32')+';font-weight:700">'+(+r[AF.qz]>0?som(r[AF.qz]):+r[AF.hq]>0?'+'+som(r[AF.hq])+'<div style="font-size:11px;font-weight:600">haqdorlik</div>':'0')+'</td><td class="tm-mut">'+(r[AF.lpd]?E(dmy(String(r[AF.lpd]).slice(0,10)))+(r[AF.lps]?' · '+som(r[AF.lps]):''):'—')+'</td><td style="white-space:nowrap"><span class="tm-b" data-tmsite="'+E(r[AF.hr])+'" style="padding:4px 8px" title="Hisob raqamini nusxalab, Toza Makon\'ni ochadi">🔗 Toza Makon</span>'+(owner()?' <span class="tm-b" data-tmwatch="'+E(r[AF.hr])+'" data-wt="'+E(r[AF.tum])+'" data-wm="'+E(r[AF.mah])+'" data-wk="'+E(r[AF.ko2])+'" style="padding:4px 8px" title="Uy kuzatuvi: har kuni ertalab mashina shu ko\'chaga kelganini botda xabar qiladi">👁 Kuzatish</span>':'')+'</td></tr>';});
 return h+'</tbody></table></div></div><div class="tm-mut" style="margin:6px 4px">🔗 «Toza Makon» — hisob raqamini nusxalaydi va Toza Makon saytini yangi oynada ochadi. Bu brauzerda Toza Makon\'ga kirgan bo\'lsangiz — login so\'ralmaydi, aks holda Toza Makon o\'z loginini so\'raydi (bot logini brauzerga berilmaydi).</div>';}
function abBind(b){var dx=$('tmDebtX');if(dx)dx.onclick=debtExcel;var f=$('tmAbF');if(f)f.onchange=function(){if(this.files[0])abImport(this.files[0]);};var x=$('tmAbX');if(x)x.onclick=abClear;var bb=$('tmAbB');if(bb)bb.onclick=abToBot;var sb=$('tmStB');if(sb)sb.onclick=stToBot;
 var q=$('tmAbQ');if(q)q.oninput=function(){var v=this.value;clearTimeout(S.abt);S.abt=setTimeout(function(){S.ab.q=v;renderAb($('tmBody')).then(function(){var z=$('tmAbQ');if(z){z.focus();z.setSelectionRange(v.length,v.length);}});},250);};
 var t=$('tmAbT');if(t)t.onchange=function(){S.ab.t=this.value;S.ab.m='';S.ab.k='';renderAb($('tmBody'));};}
function abClick(e){var x=e.target.closest('[data-tmsite]');if(x){tmOpenSite(x.dataset.tmsite);return true;}
 var dl=e.target.closest('[data-abdel]');if(dl){e.stopPropagation();abDel(dl.dataset.abdel);return true;}
 var tk=e.target.closest('[data-abtk]');if(tk){S.ab.t=tk.dataset.abtk;S.ab.m='';S.ab.k='';S.ab.q='';renderAb($('tmBody'));return true;}
 var w=e.target.closest('[data-tmwatch]');if(w){abWatch(w.dataset.tmwatch,w.dataset.wt,w.dataset.wm,w.dataset.wk);return true;}
 var m=e.target.closest('[data-abm]');if(m){S.ab.m=m.dataset.abm;S.ab.t=m.dataset.abt;S.ab.k='';renderAb($('tmBody'));return true;}
 var k=e.target.closest('[data-abk]');if(k){S.ab.k=k.dataset.abk;renderAb($('tmBody'));return true;}return false;}
/* v8.25: botga faqat «hisob raqami → MFY, ko'cha» yuboriladi (guruhdagi so'rov uchun). Ism va boshqa maʼlumot yuborilmaydi. */
/* v8.29: botga yuklash — HAMMA hisob shu yerda (kompyuterda), bot faqat tayyor matnni saqlaydi (Cloudflare bepul tarifida bot 10 ms dan ortiq ishlasa so'rov uziladi — «Failed to fetch» shundan edi).
   Bo'laklar ketma-ket; har biri 3 martagacha qayta yuboriladi, o'tmasa — kichikroq bo'lib; xato bo'lsa aniq matn. */
function abCmp(a,b){return (a.length-b.length)||(a<b?-1:a>b?1:0);}
function abBuild(R){
 var cl=function(x,n){return String(x==null?'':x).replace(/[\t\r\n]+/g,' ').replace(/\s+/g,' ').trim().slice(0,n);},nm=function(x){var v=Math.round((Number(String(x==null?'':x).replace(/\s/g,'').replace(',','.'))||0)*100)/100;return v;};
 var m=[],s=[],mi={},si={},sm={},seen={},L=[],I=[],Q=[],MC={},nh=0,sh=0,sum=0;
 R.forEach(function(r){var hr=String(r[AF.hr]||'').replace(/\D/g,'');if(hr.length<6||hr.length>16||seen[hr])return;seen[hr]=1;var mn=cl(r[AF.mah],80),sn=cl(r[AF.ko2],80);
  if(mi[mn]==null){mi[mn]=m.length;m.push(mn);}if(si[sn]==null){si[sn]=s.length;s.push(sn);}var a=mi[mn],b=si[sn];
  var qz=nm(r[AF.qz]),hq=Math.abs(nm(r[AF.hq]));if(qz<0){hq+=-qz;qz=0;}var aid=String(r[AF.id]||'').replace(/\D/g,'').slice(0,16),ya=nm(r[AF.ya]),lpd=cl(r[AF.lpd],10);
  L.push([hr,[hr,a,b,cl(r[AF.fio],80),cl(r[AF.uy],12),cl(r[AF.kv],8),ya,qz,hq,lpd,nm(r[AF.lps]),cl(r[AF.vil],40),aid?'#'+aid:''].join('\t')]);
  if(aid)I.push([aid,aid+'\t'+hr]);MC[a]=(MC[a]||0)+1;if(hq>0){nh++;sh+=hq;}
  if(qz>0){Q.push([a,hr,cl(r[AF.fio],80),cl(r[AF.uy],12),cl(r[AF.kv],8),qz,b,ya,lpd]);sum+=qz;}
  var l=sm[b]=sm[b]||[];if(l.indexOf(a)<0)l.push(a);});
 L.sort(function(x,y){return abCmp(x[0],y[0]);});I.sort(function(x,y){return abCmp(x[0],y[0]);});Q.sort(function(x,y){return x[0]-y[0]||y[5]-x[5];});
 var qm={};Object.keys(MC).forEach(function(k){qm[k]=[MC[k],0,0];});Q.forEach(function(x){var o=qm[x[0]]=qm[x[0]]||[0,0,0];o[1]++;o[2]+=x[5];});Object.keys(qm).forEach(function(k){qm[k][2]=Math.round(qm[k][2]);});
 var top=Q.slice().sort(function(x,y){return y[5]-x[5];}).slice(0,300).map(function(x){return x.join('\t');});
 return {n:L.length,L:L,I:I,Q:Q.map(function(x){return [x[0],x.join('\t')];}),H:{v:2,m:m,s:s,sm:sm,q:{n:L.length,nq:Q.length,sum:Math.round(sum),m:qm,top:top,nh:nh,sh:Math.round(sh)}},nq:Q.length,nh:nh};}
function abChunks(A,lim){var out=[],cur=[],sz=0;A.forEach(function(x){if(cur.length&&sz+x[1].length>lim){out.push(cur);cur=[];sz=0;}cur.push(x);sz+=x[1].length+1;});if(cur.length)out.push(cur);return out;}
async function abRaw(q,body,path){ /* matn yuborish, 3 marta urinish */
 var t=await window.__fbToken(),last='';
 for(var i=0;i<3;i++){try{var r=await fetch(WK()+(path||'/tm/abraw')+'?'+q,{method:'POST',headers:{Authorization:'Bearer '+t,'Content-Type':'text/plain;charset=utf-8'},body:body});var j=null;try{j=await r.json();}catch(e){}
   if(r.ok&&j&&j.ok)return j;last=(j&&j.error)||('HTTP '+r.status);if(r.status===401||r.status===403||(j&&j.error&&r.status<500))break;}
  catch(e){last='aloqa uzildi ('+(e.message||e)+')';}
  await new Promise(function(ok){setTimeout(ok,1500*(i+1)*(i+1));});}
 throw new Error(last);}
async function abSend(did,kind,g,parts,lim,show){ /* bo'laklar: o'tmasa — ikkiga bo'lib qayta; qaytadi: [[birinchi,oxirgi]...] */
 var Q=parts.slice(),rng=[],n=0;
 while(Q.length){var p=Q.shift(),body=p.map(function(x){return x[1];}).join('\n');show(n+1);
  try{await abRaw('did='+did+'&k='+kind+'&g='+g+'&n='+n,body);}catch(e){if(p.length>200&&!/Ruxsat|egasi|noto/.test(e.message)){var h=Math.ceil(p.length/2);Q.unshift(p.slice(0,h),p.slice(h));continue;}throw e;}
  rng.push([p[0][0],p[p.length-1][0]]);n++;}
 return rng;}
async function abBotVer(){var r;try{var t=await window.__fbToken();r=await fetch(WK()+'/tm/ver',{headers:{Authorization:'Bearer '+t}});}catch(e){throw new Error('Botga ulanib bo\'lmadi — internetni tekshiring va qayta bosing');}var j=null;try{j=await r.json();}catch(e){}if(r.status===401)throw new Error('Ruxsat yo\'q — dasturga qayta kiring');return j&&j.abraw?j:null;}
async function abToBot(){ /* v8.29: tuman bo'yicha; boshqa tumanlarga tegmaydi */
 if(!owner()||!abReady())return;try{await loadMeta();}catch(e){msg('❌ '+E(hint(e.message)),'err');return;}
 var dm={};(S.meta.districts||[]).forEach(function(d){dm[abT(d.name)]=d;});var dk=Object.keys(dm),dOf=function(k){var x=abKey(k,dk);return x?dm[x]:null;};
 var F=(S.ab&&S.ab.t?AB.files.filter(function(f){return f.k===S.ab.t;}):AB.files.slice()),ok=F.filter(function(f){return dOf(f.k);}),miss=F.filter(function(f){return !dOf(f.k);});
 if(!ok.length){msg('Tumanlar Toza Makon ro\'yxati bilan mos kelmadi: '+E(miss.map(function(f){return lat(f.t);}).join(', ')),'err');return;}
 modal('📤 Abonentlarni botga yuklash','<div>Botga yuboriladi: <b>hisob raqami, Toza Makon ID, F.I.Sh, viloyat, tuman, MFY, ko\'cha, uy, xonadon, jon boshi, qarzdorlik/haqdorlik, oxirgi to\'lov</b>. Pasport, JSHSHIR, telefon, tug\'ilgan sana <b>yuborilmaydi</b>.<br><br>• Har tuman botda <b>alohida</b> saqlanadi: shu yerda yuklangan tuman botdagi faqat o\'sha tumanni yangilaydi, <b>boshqa tumanlar o\'chmaydi</b>.<br>• <b>Guruhda</b> hisob raqami yozilsa — faqat tuman, MFY, ko\'cha va oxirgi kirish (ism, uy, qarz chiqmaydi).<br>• <b>Shaxsiy chatda</b> — faqat siz va ⚙ dagi xodimlar: to\'liq karta va qarzdorlar.<br>• Hisob-kitob shu kompyuterda qilinadi, botga tayyor matn bo\'laklab boradi — katta tuman ham o\'tadi.</div><div style="margin:10px 0">'+(S.ab&&S.ab.t?'<b>Faqat tanlangan tuman:</b><br>':'<b>Barcha yuklangan tumanlar:</b><br>')+ok.map(function(f){var d=dOf(f.k);return '• '+E(lat(f.t))+(nrm(d.name)!==nrm(f.t)?' → <b>'+E(lat(d.name))+'</b>':'')+': <b>'+som(f.n)+'</b> ta';}).join('<br>')+(miss.length?'<div class="tm-mut">Toza Makon ro\'yxatida topilmagan (yuklanmaydi): '+E(miss.map(function(f){return lat(f.t);}).join(', '))+'</div>':'')+'</div><div id="tmAbR" style="font-weight:700"></div>',
  [['📤 Yuklash','p',async function(o,btn){btn.disabled=true;var out=[],el=$('tmAbR');
   try{var V=await abBotVer();if(!V){el.innerHTML='❌ Botingiz eski: yangi botni (worker_v10.72) Cloudflare\'ga joylang, keyin qayta bosing.';btn.disabled=false;return;}}catch(e){el.textContent='❌ '+e.message;btn.disabled=false;return;}
   for(var k=0;k<ok.length;k++){var f=ok[k],d=dOf(f.k),nm=lat(f.t),g=Date.now().toString(36);
    try{var B=abBuild(await abRowsK(f.k));if(!B.n)throw new Error('yaroqli hisob raqami yo\'q');
     var sh=function(lb,tot){return function(i){el.textContent='⏳ '+nm+' ('+(k+1)+'/'+ok.length+'): '+lb+' '+i+'/'+tot;};};
     var px=abChunks(B.L,250000),pi=abChunks(B.I,250000),pq=abChunks(B.Q,250000);
     var P=await abSend(d.id,'x',g,px,250000,sh('abonentlar',px.length));
     var I=pi.length?await abSend(d.id,'i',g,pi,250000,sh('ID',pi.length)):[];
     var QP=pq.length?await abSend(d.id,'q',g,pq,250000,sh('qarzdorlar',pq.length)):[];
     el.textContent='⏳ '+nm+': yakunlanmoqda…';await abRaw('did='+d.id+'&k=h&g='+g+'&n=0',JSON.stringify(B.H));
     var r=await abRaw('did='+d.id+'&k=fin&g='+g+'&n=0',JSON.stringify({n:B.n,P:P,I:I,QP:QP,nq:B.nq,nh:B.nh}));
     out.push('✅ '+(r.name||d.name)+': '+som(r.n)+' ta abonent');}
    catch(e){out.push('❌ '+nm+': '+abErr(e.message));}
    el.innerHTML=out.map(E).join('<br>');}
   btn.disabled=false;}]]);}

/* ---------- v8.31: ko'cha chiziqlarini botga yuklash ----------
   Cloudflare'dagi bot OpenStreetMap xaritasiga ulana olmaydi, shuning uchun ko'cha chiziqlarini dastur (brauzer) oladi:
   tuman bo'yicha MFY chegaralari va ko'cha nomlari — Toza Makon'dan (bot orqali), chiziqlar — OpenStreetMap'dan (bitta so'rov),
   har MFY uchun har ko'cha 20 m da nuqtalar (bot bilan bir xil qoida) — botga bo'laklab. Bot keyin faqat o'qiydi. */
function stGeoOf(mp,names,ways){ /* → {ok,S:[{n:[nomlar],p:[lat,lon…]×1e5,len}]} */
 var G={};(names||[]).forEach(function(s){var raw=String(s.n||'').replace(/\s+/g,' ').trim();if(!raw)return;var tk=stTok(raw),k=tk.length?tk.slice().sort().join(' '):nrm(raw);if(!k)return;(G[k]=G[k]||{k:k,n:[]}).n.push(raw);});
 var L=Object.keys(G).map(function(k){return G[k];}).sort(function(a,b){return lat(a.n[0]).localeCompare(lat(b.n[0]));});
 var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;mp.forEach(function(poly){(poly[0]||[]).forEach(function(p){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);});});
 var pad=0.0015,W=ways.filter(function(w){return w.bb[2]>=x0-pad&&w.bb[0]<=x1+pad&&w.bb[3]>=y0-pad&&w.bb[1]<=y1+pad;});
 var inZ=function(p){return p[0]>=x0-0.0006&&p[0]<=x1+0.0006&&p[1]>=y0-0.0006&&p[1]<=y1+0.0006&&(inMulti(p,mp)||nearRing(p,mp,35));};
 return {ok:1,S:L.map(function(s){var ws=W.filter(function(w){return s.n.some(function(nn){return stMatch(nn,w.names);});}),pts=[];
  ws.forEach(function(w){for(var i=1;i<w.g.length;i++){var a=w.g[i-1],b=w.g[i],k=Math.max(1,Math.round(distM(a,b)/20));for(var j=(i===1?0:1);j<=k;j++){var p=[a[0]+(b[0]-a[0])*j/k,a[1]+(b[1]-a[1])*j/k];if(!inZ(p))continue;pts.push(Math.round(p[1]*1e5),Math.round(p[0]*1e5));}}});
  return {n:s.n.slice(0,4),p:pts.length>=4?pts:[],len:pts.length>=4?pts.length/2*20:0};})};}
/* v8.35: OpenStreetMap (Overpass) — xato sahifani o'qib, aniq sabab; serverlar navbat bilan; band bo'lsa kutib o'zi qayta urinadi;
   tuman kichik kataklarga bo'linib so'raladi (faqat MFY bor joylar), olingan kataklar kompyuterda 7 kun saqlanadi — qayta bosilsa faqat qolgani olinadi */
var OVP_EP=['https://overpass-api.de/api/interpreter','https://overpass.kumi.systems/api/interpreter','https://overpass.private.coffee/api/interpreter','https://maps.mail.ru/osm/tools/overpass/api/interpreter'],OVP_I=0,OVP_LAST=0;
function ovpSleep(ms){return new Promise(function(ok){setTimeout(ok,ms);});}
function ovpWhy(st,txt){var m=txt.match(/<remark>\s*([\s\S]*?)\s*<\/remark>/i)||txt.match(/<strong[^>]*>\s*Error\s*<\/strong>\s*:?\s*([\s\S]*?)<\/p>/i)||txt.match(/<title>([\s\S]*?)<\/title>/i);
 var t=(m?m[1]:txt).replace(/<[^>]+>/g,' ').replace(/&quot;/g,'"').replace(/\s+/g,' ').trim().slice(0,140);
 var busy=st===429||st===503||st===502||/rate_limited|too many|slot|server load|dispatcher/i.test(t),big=!busy&&(st===504||/timed out|timeout|out of memory|memory/i.test(t));
 return {t:(st?'HTTP '+st:'')+(t?' — '+t:''),kind:big?'big':busy?'busy':'err'};}
async function ovpQuery(q,show,tmo){
 var errs=[],wait=0;
 var R=show?3:1;
 for(var round=0;round<R;round++){
  for(var k=0;k<OVP_EP.length;k++){var i=(OVP_I+k)%OVP_EP.length,ep=OVP_EP[i],host=ep.split('/')[2];
   var gap=1200-(Date.now()-OVP_LAST);if(gap>0)await ovpSleep(gap);OVP_LAST=Date.now();
   try{var ac=new AbortController(),tm=setTimeout(function(){ac.abort();},tmo||70000);var r=await fetch(ep,{method:'POST',signal:ac.signal,body:'data='+encodeURIComponent(q),headers:{'Content-Type':'application/x-www-form-urlencoded'}});var txt=await r.text();clearTimeout(tm);
    var c=txt.replace(/^\s+/,'').charAt(0);
    if(r.ok&&c==='{'){var j=JSON.parse(txt);if(j.remark&&/error|timed out|memory/i.test(j.remark)){var w0=ovpWhy(0,'<remark>'+j.remark+'</remark>');if(w0.kind==='big'){var e0=new Error(w0.t);e0.big=1;throw e0;}errs.push(host+': '+w0.t);continue;}OVP_I=i;return j.elements||[];}
    var w=ovpWhy(r.status,txt);if(w.kind==='big'){var e1=new Error(w.t);e1.big=1;throw e1;}
    if(w.kind==='busy'){var ra=Number(r.headers.get('Retry-After'))||0;wait=Math.max(wait,ra);}errs.push(host+': '+w.t);
   }catch(e){if(e.big)throw e;errs.push(host+': '+(e.name==='AbortError'?'javob kutish vaqti tugadi':(e.message||String(e))));}
  }
  if(round<R-1){var sec=Math.min(120,Math.max(wait,30*(round+1)));for(var t=sec;t>0;t--){if(show)show('xarita serverlari band — '+t+' soniyadan keyin o\'zi qayta urinadi');await ovpSleep(1000);}}
 }
 var why=[];errs.forEach(function(x){var r=x.replace(/^[^:]+:\s*/,'').slice(0,90);if(why.indexOf(r)<0)why.push(r);});var rl=errs.some(function(x){return /rate_limited|too many|429/i.test(x);});
 throw new Error('OpenStreetMap xarita serverlari javob bermadi'+(rl?' — ular hozir so\'rovlar chegarasida (rate_limited), 10–15 daqiqadan keyin':'')+' ('+why.slice(0,2).join('; ')+')');}
async function stOsmTile(bb,show,depth){ /* bb: [lat0,lon0,lat1,lon1] */
 var key='osm2:'+bb.map(function(v){return v.toFixed(3);}).join(',');
 try{var c=await idbDo('readonly',function(s){return s.get(key);});if(c&&c.at&&Date.now()-c.at<7*864e5)return c.els;}catch(e){}
 var q='[out:json][timeout:60][maxsize:268435456];way["highway"]["name"]('+bb.map(function(v){return v.toFixed(5);}).join(',')+');out geom;',els;
 try{els=await ovpQuery(q,show);}
 catch(e){if(!e.big||(depth||0)>=2)throw e;var mla=(bb[0]+bb[2])/2,mlo=(bb[1]+bb[3])/2,out=[];   /* juda katta — 4 bo'lakka */
  for(var a of [[bb[0],bb[1],mla,mlo],[bb[0],mlo,mla,bb[3]],[mla,bb[1],bb[2],mlo],[mla,mlo,bb[2],bb[3]]])out=out.concat(await stOsmTile(a,show,(depth||0)+1));
  try{await idbDo('readwrite',function(s){return s.put({at:Date.now(),els:out},key);});}catch(e){}return out;}
 els=(els||[]).filter(function(w){return w.geometry&&w.tags;}).map(function(w){var tg={};Object.keys(w.tags).forEach(function(k){if(/^(name|alt_name|old_name|official_name|short_name|loc_name)/.test(k))tg[k]=w.tags[k];});return {id:w.id,tags:tg,geometry:w.geometry.map(function(p){return {lat:p.lat,lon:p.lon};})};});
 try{await idbDo('readwrite',function(s){return s.put({at:Date.now(),els:els},key);});}catch(e){}
 return els;}
async function stOsmArea(boxes,show){ /* boxes: MFY lar chegara to'rtburchaklari [lat0,lon0,lat1,lon1]; → nomli yo'llar */
 if(DEMO()&&window.__tmDemoOsm){var B=[1e9,1e9,-1e9,-1e9];boxes.forEach(function(b){B[0]=Math.min(B[0],b[0]);B[1]=Math.min(B[1],b[1]);B[2]=Math.max(B[2],b[2]);B[3]=Math.max(B[3],b[3]);});
  return Promise.resolve(window.__tmDemoOsm(B.join(','))).then(function(a){return a.map(function(w){return {tags:w.tags||{name:w.name},geometry:w.geometry||w.g.map(function(p){return {lon:p[0],lat:p[1]};})};});});}
 var TA=0.04,TO=0.05,T={};boxes.forEach(function(b){for(var x=Math.floor((b[0]-0.002)/TA);x<=Math.floor((b[2]+0.002)/TA);x++)for(var y=Math.floor((b[1]-0.002)/TO);y<=Math.floor((b[3]+0.002)/TO);y++)T[x+':'+y]=[x,y];});
 var keys=Object.keys(T),seen={},all=[];
 for(var i=0;i<keys.length;i++){var x=T[keys[i]][0],y=T[keys[i]][1];if(show)show('OpenStreetMap xaritasi '+(i+1)+'/'+keys.length+' bo\'lak');
  var els=await stOsmTile([x*TA,y*TO,(x+1)*TA,(y+1)*TO],function(t){if(show)show('OpenStreetMap '+(i+1)+'/'+keys.length+': '+t);});
  els.forEach(function(w){var k=w.id||JSON.stringify(w.geometry[0]);if(!seen[k]){seen[k]=1;all.push(w);}});}
 return all;}
function stWays(els){var NK=['name:uz','name:uz-Latn','name','name:uz-Cyrl','name:ru','alt_name','old_name','official_name','short_name','name:en','loc_name'];
 return els.map(function(w){var names=[];NK.forEach(function(k){var v=w.tags[k];if(v)String(v).split(';').forEach(function(x){x=x.trim();if(x&&names.indexOf(x)<0)names.push(x);});});var g=w.geometry.map(function(p){return [p.lon,p.lat];}),bb=[1e9,1e9,-1e9,-1e9];g.forEach(function(p){bb[0]=Math.min(bb[0],p[0]);bb[1]=Math.min(bb[1],p[1]);bb[2]=Math.max(bb[2],p[0]);bb[3]=Math.max(bb[3],p[1]);});return {names:names,g:g,bb:bb};}).filter(function(w){return w.names.length&&w.g.length>1;});}
async function stDistToBot(d,show){ /* bitta tuman: → {mfy, st, f} */
 var mh=(d.mh||[]).map(function(m){return m[0];}),geo={},nm={};if(!mh.length)throw new Error('MFY ro\'yxati yo\'q');
 for(var i=0;i<mh.length;i+=25){var ch=mh.slice(i,i+25);show('MFY chegaralari '+Math.min(mh.length,i+25)+'/'+mh.length);var j=await ck('geos'+ch.join(','),function(){return api('/tm/geos?ids='+ch.join(','));});Object.keys(j.g||{}).forEach(function(id){geo[id]=j.g[id];});}
 var n=0;await pool(mh,4,async function(mid){var j=await ck('st'+mid,function(){return api('/tm/streets?mid='+mid);});nm[mid]=j.items||[];n++;if(n%5===0)show('ko\'cha nomlari '+n+'/'+mh.length);});
 var bb=[1e9,1e9,-1e9,-1e9];Object.keys(geo).forEach(function(id){(geo[id]||[]).forEach(function(poly){(poly[0]||[]).forEach(function(p){bb[0]=Math.min(bb[0],p[1]);bb[1]=Math.min(bb[1],p[0]);bb[2]=Math.max(bb[2],p[1]);bb[3]=Math.max(bb[3],p[0]);});});});
 if(bb[0]>bb[2])throw new Error('MFY chegaralari Toza Makon\'da yo\'q');
 var boxes=[];Object.keys(geo).forEach(function(id){var b=[1e9,1e9,-1e9,-1e9];(geo[id]||[]).forEach(function(poly){(poly[0]||[]).forEach(function(p){b[0]=Math.min(b[0],p[1]);b[1]=Math.min(b[1],p[0]);b[2]=Math.max(b[2],p[1]);b[3]=Math.max(b[3],p[0]);});});if(b[0]<=b[2])boxes.push(b);});
 var W=stWays(await stOsmArea(boxes,show));
 var lines=[],st=0,f=0,nx=[];mh.forEach(function(mid,k){if(!geo[mid]||!(geo[mid]||[]).length)return;var G=stGeoOf(geo[mid],nm[mid],W);G.S.forEach(function(x,i){st++;if(x.p.length)f++;var tk=[];x.n.forEach(function(nn){stTok(nn).forEach(function(t){if(tk.indexOf(t)<0)tk.push(t);});});if(tk.length)nx.push(mid+'\t'+i+'\t'+tk.join(' ')+'\t'+lat(x.n[0]).replace(/[\t\r\n]+/g,' '));});lines.push([mid,mid+'\t'+JSON.stringify(G)]);if(k%10===0)show('ko\'chalar moslanmoqda '+(k+1)+'/'+mh.length);});
 if(!lines.length)throw new Error('hech bir MFY uchun chegara yo\'q');
 var parts=abChunks(lines,250000),g=Date.now().toString(36),M={};
 for(var p=0;p<parts.length;p++){show('botga yuborilmoqda '+(p+1)+'/'+parts.length);await abRaw('did='+d.id+'&k=p&g='+g+'&n='+p,parts[p].map(function(x){return x[1];}).join('\n'),'/tm/stgeo');parts[p].forEach(function(x){M[x[0]]=p;});}
 var r=await abRaw('did='+d.id+'&k=fin&g='+g+'&n=0',JSON.stringify({m:M,parts:parts.length,st:st,f:f,nx:nx.join('\n')}),'/tm/stgeo');return {mfy:r.mfy,st:st,f:f};}
async function stToBot(){
 if(!owner())return;try{await loadMeta();}catch(e){msg('❌ '+E(hint(e.message)),'err');return;}
 var ds=(S.meta.districts||[]).slice().sort(function(a,b){return lat(a.name).localeCompare(lat(b.name));}),info={};
 try{var t=await window.__fbToken(),r=await fetch(WK()+'/tm/stinfo',{headers:{Authorization:'Bearer '+t}});var j=await r.json();info=(j&&j.d)||{};}catch(e){}
 modal('🛣 Ko\'chalarni botga yuklash','<div>Botda ko\'chalar bo\'yicha «kirdi / kirmadi» uchun har MFY ko\'chalarining chizig\'i kerak. Bot (Cloudflare) xarita serveriga ulana olmaydi, shuning uchun ularni <b>shu kompyuter</b> oladi: MFY chegaralari va ko\'cha nomlari — Toza Makon\'dan, chiziqlar — OpenStreetMap\'dan. Bir tuman 1–3 daqiqa. Oyda bir marta yangilash yetarli.</div>'
  +'<div style="margin:10px 0"><select id="tmStD" class="tm-in" style="min-width:260px"><option value="">— barcha tumanlar ('+ds.length+') —</option>'+ds.map(function(d){var x=info[d.id];return '<option value="'+d.id+'">'+E(lat(d.name))+(x?' — botda bor ('+x.n+' MFY, '+new Date(x.at).toLocaleDateString('ru-RU')+')':'')+'</option>';}).join('')+'</select>'+(Object.keys(info).length?'<label style="display:block;margin-top:6px"><input type="checkbox" id="tmStSkip" checked> Barcha tumanlarda: botda bor tumanlarni o\'tkazib yuborish (faqat qolganlari)</label>':'')+'</div><div id="tmStR" style="font-weight:700;white-space:pre-line"></div>',
  [['🛣 Yuklash','p',async function(o,btn){btn.disabled=true;var el=$('tmStR'),v=$('tmStD').value,sk=!v&&$('tmStSkip')&&$('tmStSkip').checked,L=v?ds.filter(function(d){return String(d.id)===v;}):ds.filter(function(d){return !(sk&&info[d.id]);}),out=[];if(sk&&L.length<ds.length)out.push('ℹ️ Botda bor '+(ds.length-L.length)+' ta tuman o\'tkazib yuborildi');
   try{var V=await abBotVer();if(!V||!V.stgeo){el.textContent='❌ Botingiz eski: yangi botni (worker_v10.72) Cloudflare\'ga joylang, keyin qayta bosing.';btn.disabled=false;return;}}catch(e){el.textContent='❌ '+e.message;btn.disabled=false;return;}
   for(var k=0;k<L.length;k++){var d=L[k],nm=lat(d.name);try{var r=await stDistToBot(d,function(t){el.textContent=out.join('\n')+(out.length?'\n':'')+'⏳ '+nm+' ('+(k+1)+'/'+L.length+'): '+t;});out.push('✅ '+nm+': '+r.mfy+' MFY, '+r.st+' ko\'cha (xaritada topildi '+r.f+')');}
    catch(e){out.push('❌ '+nm+': '+(/^(OpenStreetMap|MFY|hech bir)/.test(e.message)?e.message+' — keyinroq qayta bosing: olingan bo\'laklar kompyuterda saqlangan, faqat qolgani so\'raladi':abErr(e.message)));}
    if(k<L.length-1)await ovpSleep(3000);el.textContent=out.join('\n');}
   btn.disabled=false;}]]);}
function abErr(m){m=String(m||'');if(/aloqa uzildi|fetch|network/i.test(m))return 'bot javob bermadi (3 marta urinildi). Internetni tekshiring va «Yuklash» ni qayta bosing — yuklangan qismi saqlanmaydi, boshidan boradi.';if(/Ruxsat|401/.test(m))return 'ruxsat yo\'q — dasturga qayta kiring';if(/403|egasi/.test(m))return 'faqat egasi yuklay oladi';if(/404/.test(m))return 'botingiz eski — yangi botni (worker_v10.72) joylang';return m;}
function abExcel(){if(!abReady()){msg('Abonentlar yuklanmagan','err');return;}if(!S.ab||!S.ab.t){lib('xlsx').then(function(){var a=[['Abonentlar — tumanlar bo\'yicha (shaxsiy maʼlumotsiz)'],[],['Tuman / shahar','Abonent','MFY','Yashovchi','Qarzdor','Qarzdorlik %','Qarz (so\'m)','Fayl','Yuklangan']];AB.files.forEach(function(f){a.push([lat(f.t),f.n,f.m,f.ya,f.q,pct(f.q,f.n),f.qs,f.name||'',new Date(f.at).toLocaleDateString('ru-RU')]);});var wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(a),'Tumanlar');XLSX.writeFile(wb,'Abonentlar tumanlar bo\'yicha.xlsx');}).catch(function(e){msg('❌ '+E(e.message),'err');});return;}lib('xlsx').then(function(){var g={};AB.rows.forEach(function(r){var k=r[AF.tum]+'\u0001'+r[AF.mah];var o=g[k]=g[k]||[lat(r[AF.tum]),mfy(r[AF.mah]),0,0,0,0];o[2]++;o[3]+=+r[AF.ya]||0;if(+r[AF.qz]>0){o[4]++;o[5]+=+r[AF.qz];}});
 var a=[['Abonentlar — MFY bo\'yicha (shaxsiy maʼlumotsiz)'],[],['Tuman','MFY','Abonent','Yashovchi','Qarzdor','Qarzdorlik %','Qarz (so\'m)']];Object.keys(g).sort().forEach(function(k){var o=g[k];a.push([o[0],o[1],o[2],o[3],o[4],pct(o[4],o[2]),Math.round(o[5])]);});
 var wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(a),'MFY');XLSX.writeFile(wb,'Abonentlar MFY bo\'yicha.xlsx');}).catch(function(e){msg('❌ '+E(e.message),'err');});}

/* ---------- v8.24: ko'cha nomlarini aqlliroq moslash ----------
   «A.NAVOIY SHOX KUCHA», «B.NAKSHBANDIY», «Ş.RAŞIDOV» ↔ «Navoiy ko'chasi», «Bahouddin Naqshband ko'chasi», «улица Рашидова»:
   bosh harflar (A., B., Sh.), ko'cha/tor/berk/shoh/ulitsa so'zlari, raqamlar olib tashlanadi; kirill/lotin, o'/u, h/x, q/k bir xil; 1–2 harf xatoga yo'l qo'yiladi. */
var ST_W=/^(kucx?a|kucx?asi|kocx?a|kocx?asi|ko|tor|torkucx?a|berk|berkkucx?a|sxox|sxo|sxosse|sxossesi|stret|str|ulitsa|ulitsasi|ulica|ul|pereulok|per|proezd|proyezd|tupik|prospekti|prospekt|pr|mavzesi|mavze|masivi|masiv|mkr|mkrn|mikrorayon|mfy|maxala|maxalasi|yoli|yol|guzari|guzar|boyi|ark|kanal|tumani|sxaxri|kv|kvartal|bulvar|bulvari|maydoni|tor|kuca|ulitsy|imeni|nomli|nomidagi)$/;
function stTok(s){var t=fold(s).replace(/\b[a-z]{1,2}\s*\./g,' ').replace(/[0-9]+\s*-?\s*(chi|nchi|son|tor|berk|uy|yo'l)?/g,' ').replace(/kh/g,'x').replace(/h/g,'x').replace(/q/g,'k').replace(/w/g,'v').replace(/ts/g,'s').replace(/[^a-z]+/g,' ').replace(/([a-z])\1+/g,'$1');
 return t.split(' ').filter(function(w){return w.length>=3&&!ST_W.test(w);}).map(function(w){return w.replace(/o/g,'u').replace(/iy$|yi$|ii$/,'i').replace(/(ova|ov|eva|ev|a)$/,'').replace(/(uv|ev)$/,'');}).filter(function(w){return w.length>=3;});}
function tokEq(a,b){if(a===b)return true;var n=Math.min(a.length,b.length);if(n>=5&&(a.indexOf(b)===0||b.indexOf(a)===0))return true;var k=n>=8?2:n>=5?1:0;return k>0&&lev(a,b)<=k;}
function stMatch(tmName,osmNames){var A=stTok(tmName);if(!A.length)return false;var main=A.slice().sort(function(x,y){return y.length-x.length;})[0];
 return osmNames.some(function(n){var B=stTok(n);if(!B.length)return false;if(!B.some(function(b){return tokEq(main,b);}))return false;
  /* ikkinchi so'z ham bo'lsa (masalan «Amir Temur»), u ham mos kelsin yoki OSM da bo'lmasin */
  return A.every(function(a){return a===main||a.length<4||B.some(function(b){return tokEq(a,b);})||B.length===1;});});}
function matchStreet(name,ways){return (ways||[]).filter(function(w){return w.names&&w.names.length&&stMatch(name,w.names);});}

/* ---------- v8.24: mashinaning bir kunlik yo'li (Telegramdagi «🗺 Xarita» havolasi: #tmroute=tuman,sana,mashina) ---------- */
async function openRoute(did,date,cid){
 open();if(date>lastDay())date=lastDay();S.date=date;$('tmDate').value=date;S.did=did;S.view='dist';S.dx='';S.tab='car';$('tmDist').value=did;
 [].forEach.call($('tmVw').children,function(x){x.classList.toggle('on',x.dataset.v==='day');});
 await go();var M=distModel(did);if(!M)return;var V=S.vis[date+'|'+did]||{},st=[],nm={};M.all.forEach(function(r){nm[r.id]=r;});
 Object.keys(V).forEach(function(mid){(V[mid]||[]).forEach(function(v){if(v[0]===cid)st.push({mid:+mid,v:v});});});st.sort(function(a,b){return String(a.v[3]).localeCompare(String(b.v[3]));});
 var c=st.length?car(st[0].v[1]):(M.cars.find(function(x){return x.id===cid;})||{plate:'#'+cid,model:''});
 var dr=$('tmDr'),w=$('tmDrw');dr.classList.add('on');
 w.innerHTML='<div class="tm-drh"><h2>🚛 '+E(c.plate)+'</h2><span class="tm-mut">'+E(rus(c))+' · '+E(M.name)+' · '+dmy(date)+' ('+WDUZ[dowOf(date)]+')</span><span class="sp"></span><button class="tm-b" id="tmDrX">✖</button></div>'
  +'<div class="tm-map" id="tmMap"></div><div class="tm-lg"><span><i style="background:#1565c0"></i>Mashina yo\'li (GPS)</span><span><i style="background:#43a047;opacity:.6"></i>Kirilgan MFY (raqami — tartibi)</span></div>'
  +'<div class="tm-card" style="margin:12px 16px"><h3>🧭 Kirgan MFY lari tartib bilan <span class="tm-mut">— '+st.length+' ta</span></h3><div style="overflow:auto"><table class="tm-t"><thead><tr><th>#</th><th>MFY</th><th class="n">Kirdi → chiqdi</th><th class="n">Turdi</th><th>Grafikda</th></tr></thead><tbody>'
  +st.map(function(x,i){var r=nm[x.mid],pl=r&&r.today&&r.cars.some(function(q){return q.id===cid&&q.days.indexOf(WD[dowOf(date)])>=0;});return '<tr class="cl" data-mid="'+x.mid+'"><td><b>'+(i+1)+'</b></td><td><b>'+E(mfy(r?r.name:'MFY #'+x.mid))+'</b></td><td class="n">'+hm(x.v[3])+' → '+hm(x.v[4])+'</td><td class="n">'+dur(x.v[5])+'</td><td>'+(pl?'<span class="tm-pill ok">rejada</span>':'<span class="tm-pill n">rejada yo\'q</span>')+'</td></tr>';}).join('')
  +(st.length?'':'<tr><td colspan="5" class="tm-mut" style="padding:16px;text-align:center">Bu kuni MFY larga kirish qayd etilmagan</td></tr>')+'</tbody></table></div></div>';
 $('tmDrX').onclick=closeDr;$('tmDrw').onclick=function(e){var tr=e.target.closest('tr[data-mid]');if(tr){openMfy(+tr.dataset.mid);}};
 try{await leaflet();if(S.map){try{S.map.remove();}catch(e){}}var map=S.map=L.map('tmMap').setView([40.78,72.34],12);
  if(!DEMO()||window.__tmDemoTiles){L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'Esri'}).addTo(map);L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,opacity:.85}).addTo(map);}
  var b=null,ids=[];st.forEach(function(x){if(ids.indexOf(x.mid)<0)ids.push(x.mid);});
  for(var i=0;i<ids.length;i+=25){var ch=ids.slice(i,i+25),j=await ck('geos'+ch.join(','),function(){return api('/tm/geos?ids='+ch.join(','));});Object.keys(j.g||{}).forEach(function(id){var n=[];st.forEach(function(x,k){if(x.mid===+id)n.push(k+1);});var lyr=L.polygon((j.g[id]||[]).map(function(poly){return poly.map(function(rg){return rg.map(function(p){return [p[1],p[0]];});});}),{color:'#fff',weight:1.2,fillColor:'#43a047',fillOpacity:.35}).addTo(map);lyr.bindTooltip(n.join(', ')+'. '+mfy(nm[id]?nm[id].name:''),{permanent:ids.length<=25,direction:'center',className:'tm-hl'});b=b?b.extend(lyr.getBounds()):lyr.getBounds();});}
  var wid=st.length?st[0].v[7]:0;if(wid){var f=st[0].v[3],t=st[st.length-1].v[4]||'23:59:59';var tr=await ck('tr'+wid+date+f+t,function(){return api('/tm/track?wid='+wid+'&from='+date+'T'+f+'&to='+date+'T'+(t>f?t:'23:59:59'));});
   if(tr&&tr.p&&tr.p.length){var ll=tr.p.map(function(p){return [p[0],p[1]];});L.polyline(ll,{color:'#fff',weight:7,opacity:.55}).addTo(map);var pl=L.polyline(ll,{color:'#1565c0',weight:4}).addTo(map);b=b?b.extend(pl.getBounds()):pl.getBounds();
    L.circleMarker(ll[0],{radius:7,color:'#fff',fillColor:'#2e7d32',fillOpacity:1,weight:2}).bindTooltip('Boshlanishi '+hm(f)).addTo(map);L.circleMarker(ll[ll.length-1],{radius:7,color:'#fff',fillColor:'#c62828',fillOpacity:1,weight:2}).bindTooltip('Oxiri '+hm(t)).addTo(map);}}
  if(b)map.fitBounds(b,{padding:[20,20]});setTimeout(function(){map.invalidateSize();if(b)map.fitBounds(b,{padding:[20,20]});},200);
 }catch(e){$('tmMap').innerHTML='<div style="padding:20px;color:#c62828">❌ '+E(e.message)+'</div>';}}
var RT_RE=/tmroute=(\d+),(\d{4}-\d{2}-\d{2}),(\d+)/;
function rtCapture(){try{var m=(String(location.search)+String(location.hash)).match(RT_RE);if(m){sessionStorage.setItem('tmRoute',m[0]);var u=location.pathname+location.search.replace(/[?&]tmroute=[^&#]*/,'').replace(/^&/,'?')+(String(location.hash).indexOf('tmroute=')>=0?'':location.hash);history.replaceState(null,'',u);}}catch(e){}}
rtCapture();
/* v8.27: «📄 Oy yakuni» — butun viloyat bo'yicha rahbariyat uchun PDF maʼlumotnoma (botdagi havola ?tmoy=dan,gacha bilan ham ochiladi) */
var OY_RE=/tmoy=(\d{4}-\d{2}-\d{2}),(\d{4}-\d{2}-\d{2})/;
(function(){try{var m=(String(location.search)+String(location.hash)).match(OY_RE);if(m){sessionStorage.setItem('tmOy',m[0]);history.replaceState(null,'',location.pathname+location.search.replace(/[?&]tmoy=[^&#]*/,'').replace(/^&/,'?'));}}catch(e){}})();
function oyHash(){var v='';try{v=sessionStorage.getItem('tmOy')||'';}catch(e){}var m=v.match(OY_RE);if(!m)return;
 var nav=document.querySelector('nav.tabs');if(typeof window.__fbToken!=='function'||!nav||!(nav.getBoundingClientRect().width>0))return;
 try{sessionStorage.removeItem('tmOy');}catch(e){}open();setTimeout(function(){setView('per');S.per.from=m[1];S.per.to=m[2]>lastDay()?lastDay():m[2];render();oyPdf(S.per.from,S.per.to);},900);}
async function oyPdf(from,to){
 try{await loadMeta();}catch(e){msg('❌ '+E(hint(e.message)),'err');return;}
 var days=dayList(from,to);if(days.length>62){msg('Oy yakuni uchun 2 oydan ko\'p bo\'lmasin','err');return;}
 var ds=(S.meta.districts||[]).slice(),res=[],n=0,bad=[];var box=function(t){perOut('<div class="tm-card" style="padding:22px">'+t+'</div>');};
 box('⏳ Viloyat maʼlumotnomasi ('+dmy(from)+' — '+dmy(to)+'): 0 / '+ds.length+' tuman…');
 await pool(ds,3,async function(d){try{var R=await loadRange(d.id,from,to);var ids={};(d.mh||[]).forEach(function(m){ids[m[0]]=1;});Object.keys(R.plan||{}).forEach(function(k){ids[k]=1;});
   var X=riskCalc(R,days,Object.keys(ids)),nm={};(d.mh||[]).forEach(function(m){nm[m[0]]=mfy(m[1]);});var T={pl:0,ok:0,miss:0,ex:0,never:0,n:0},W=[];
   Object.keys(X).forEach(function(id){var x=X[id];if(!x.pl&&!x.ex)return;T.n++;T.pl+=x.pl;T.ok+=x.ok;T.miss+=x.miss;T.ex+=x.ex;if(x.pl&&!x.ok)T.never++;if(x.miss)W.push({n:nm[id]||mfy((R.pname||{})[id]||('MFY #'+id)),pl:x.pl,ok:x.ok,miss:x.miss});});
   W.sort(function(a,b){return pct(a.ok,a.pl)-pct(b.ok,b.pl)||b.miss-a.miss;});res.push({d:d,T:T,W:W});}catch(e){bad.push(lat(d.name));}
  n++;box('⏳ Viloyat maʼlumotnomasi: '+n+' / '+ds.length+' tuman…');});
 res.sort(function(a,b){return pct(a.T.ok,a.T.pl)-pct(b.T.ok,b.T.pl);});
 var A={pl:0,ok:0,miss:0,ex:0,never:0,n:0};res.forEach(function(r){Object.keys(A).forEach(function(k){A[k]+=r.T[k];});});
 var oy=(from.slice(0,7)===to.slice(0,7)&&from.slice(8)==='01')?['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'][+from.slice(5,7)-1]+' '+from.slice(0,4)+'-yil':dmy(from)+' — '+dmy(to);
 var col=function(p){return p>=95?'#2e7d32':p>=80?'#f9a825':'#c62828';};
 var st='@page{size:A4;margin:12mm 12mm}body{font:10.5pt "Segoe UI",Arial,sans-serif;color:#13212d;margin:0}.hd{background:linear-gradient(120deg,#0b5d45,#14806a);color:#fff;border-radius:12px;padding:14px 18px;margin-bottom:12px}.hd h1{margin:0;font-size:17pt}.hd div{opacity:.9;margin-top:3px}.k{display:flex;gap:8px;margin:10px 0}.k div{flex:1;border:1px solid #d2dbe3;border-radius:10px;padding:8px;text-align:center}.k b{display:block;font-size:17pt;margin-top:2px}.k span{font-size:9pt;color:#6a7a88}h2{font-size:12.5pt;color:#0b5d45;border-bottom:2px solid #0b5d45;padding-bottom:2px;margin:14px 0 6px;page-break-after:avoid}table{width:100%;border-collapse:collapse;font-size:9.5pt}td,th{border:1px solid #d2dbe3;padding:3px 5px;vertical-align:top}th{background:#eef2f5;text-align:left}.n{text-align:right}.bar{height:9px;background:#eef2f5;border-radius:5px;overflow:hidden;min-width:90px}.bar u{display:block;height:100%}.g{display:grid;grid-template-columns:1fr 1fr;gap:8px 14px}.box{border:1px solid #d2dbe3;border-radius:10px;padding:6px 9px;page-break-inside:avoid}.box b{color:#0b5d45}.mut{color:#6a7a88;font-size:9pt}.sig{margin-top:22px;display:flex;justify-content:space-between}';
 var h='<div class="hd"><h1>MAʼLUMOTNOMA — Andijon viloyati</h1><div>'+E(oy)+' davomida chiqindi olib chiqish ish grafigining GPS orqali bajarilishi · '+dmy(from)+' — '+dmy(to)+' ('+days.length+' kun)</div></div>';
 h+='<div class="k"><div><span>Grafik bo\'yicha kirish kerak edi</span><b>'+A.pl+'</b><span>MFY × kun</span></div><div><span>Kirildi</span><b style="color:#2e7d32">'+A.ok+'</b></div><div><span>Kirilmadi</span><b style="color:#c62828">'+A.miss+'</b></div><div><span>Bajarilish</span><b style="color:'+col(pct(A.ok,A.pl))+'">'+pct(A.ok,A.pl)+'%</b></div><div><span>Davr davomida umuman kirilmagan MFY</span><b style="color:#c62828">'+A.never+'</b></div><div><span>Rejadan tashqari kirish</span><b>'+A.ex+'</b></div></div>';
 h+='<h2>Tumanlar va shaharlar — eng past natija birinchi</h2><table><tr><th>№</th><th>Tuman / shahar</th><th class="n">MFY</th><th class="n">Reja</th><th class="n">Kirildi</th><th class="n">Kirilmadi</th><th>Bajarilish</th><th class="n">Umuman kirilmagan MFY</th></tr>'
  +res.map(function(r,i){var p=pct(r.T.ok,r.T.pl);return '<tr><td class="n">'+(i+1)+'</td><td><b>'+E(lat(r.d.name))+'</b></td><td class="n">'+r.T.n+'</td><td class="n">'+r.T.pl+'</td><td class="n">'+r.T.ok+'</td><td class="n">'+r.T.miss+'</td><td><div style="display:flex;gap:6px;align-items:center"><div class="bar"><u style="width:'+p+'%;background:'+col(p)+'"></u></div><b style="color:'+col(p)+'">'+p+'%</b></div></td><td class="n">'+(r.T.never||'—')+'</td></tr>';}).join('')+'</table>';
 h+='<h2>Har tuman bo\'yicha eng ko\'p qolib ketgan MFY lar</h2><div class="g">'+res.filter(function(r){return r.W.length;}).map(function(r){return '<div class="box"><b>'+E(lat(r.d.name))+'</b> <span class="mut">— '+pct(r.T.ok,r.T.pl)+'%, kirilmadi '+r.T.miss+'</span><br>'+r.W.slice(0,6).map(function(w,i){return (i+1)+'. '+E(w.n)+' — <b style="color:'+col(pct(w.ok,w.pl))+'">'+w.ok+'/'+w.pl+'</b>';}).join('<br>')+(r.W.length>6?'<br><span class="mut">… yana '+(r.W.length-6)+' ta</span>':'')+'</div>';}).join('')+'</div>';
 if(bad.length)h+='<p class="mut">⚠ Maʼlumot olinmagan: '+E(bad.join(', '))+'</p>';
 h+='<p class="mut">Manba: «Toza Makon» tizimi — ish grafigi (MFY ga biriktirilgan mashina va kunlar) va GPS kirish-chiqish maʼlumotlari. «Kirildi» — grafik kunida MFY chegarasiga kamida bitta mashina kirgan. Tayyorlandi: '+dmy(today())+'.</p><div class="sig"><span>Tayyorladi: ______________________</span><span>Imzo: ____________</span></div>';
 if(DEMO())h='<div style="color:#b00;font-weight:bold;border:2px solid #b00;padding:4px;margin-bottom:8px;text-align:center">SINOV MAʼLUMOTI — namuna uchun to\'qilgan raqamlar</div>'+h;
 S.oyHtml=[ 'Tozamakon oy yakuni '+oy,st,h];
 perOut('<div class="tm-card" style="padding:14px 18px"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><b>📄 Viloyat maʼlumotnomasi tayyor — '+E(oy)+'</b><span class="sp" style="flex:1"></span><button class="tm-b p" id="tmOyPr">🖨 PDF / chop etish</button></div><div class="tm-mut" style="margin-top:4px">Chop etish oynasida «PDF sifatida saqlash» ni tanlang.</div></div><div class="tm-card" style="padding:16px;background:#fff">'+h.replace(/class="hd"/,'class="hd" style="background:linear-gradient(120deg,#0b5d45,#14806a);color:#fff;border-radius:12px;padding:14px 18px"')+'</div><style>#tmPo .k{display:flex;gap:8px}#tmPo .k div{flex:1;border:1px solid #d2dbe3;border-radius:10px;padding:8px;text-align:center}#tmPo .k b{display:block;font-size:20px}#tmPo .bar{height:9px;background:#eef2f5;border-radius:5px;overflow:hidden;min-width:90px}#tmPo .bar u{display:block;height:100%}#tmPo .g{display:grid;grid-template-columns:1fr 1fr;gap:8px 14px}#tmPo .box{border:1px solid #d2dbe3;border-radius:10px;padding:6px 9px}#tmPo .hd h1{margin:0;font-size:20px;color:#fff}</style>');
 $('tmOyPr').onclick=function(){printHtml.apply(null,S.oyHtml);};printHtml.apply(null,S.oyHtml);}
function routeHash(){rtCapture();oyHash();var v='';try{v=sessionStorage.getItem('tmRoute')||'';}catch(e){}var m=v.match(RT_RE);if(!m)return;
 var nav=document.querySelector('nav.tabs');if(typeof window.__fbToken!=='function'||!nav||!(nav.getBoundingClientRect().width>0))return; /* hali tizimga kirilmagan — keyinroq */
 try{sessionStorage.removeItem('tmRoute');}catch(e){}openRoute(+m[1],m[2],+m[3]);}
window.addEventListener('hashchange',routeHash);

/* ---------- ⚙ sozlamalar (v8.24) ---------- */
async function watchUi(){ /* v8.26: uy kuzatuvi ro'yxati (⚙) */
 var box=$('tmWL');if(!box)return;var draw=async function(){try{var j=await api('/tm/watch');var L=j.list||[];
  box.innerHTML=L.length?'<table class="tm-t"><tbody>'+L.map(function(w){return '<tr><td>'+(w.on?'🔔':'🔕')+' <b>'+E(w.hr)+'</b><div class="tm-mut">'+E(w.mn)+(w.st?', '+E(w.st):'')+(w.uy?', '+E(w.uy)+'-uy':'')+' · '+(w.geo?'ko\'cha chizig\'i bor':'MFY bo\'yicha')+'</div></td><td style="white-space:nowrap"><span class="tm-b" data-won="'+E(w.hr)+'|'+E(w.chat)+'|'+(w.on?0:1)+'">'+(w.on?'🔕 To\'xtatish':'🔔 Yoqish')+'</span> <span class="tm-b" data-wdel="'+E(w.hr)+'|'+E(w.chat)+'">🗑</span></td></tr>';}).join('')+'</tbody></table>':'Ro\'yxat bo\'sh.';}catch(e){box.textContent='❌ '+hint(e.message);}};
 box.onclick=async function(e){var a=e.target.closest('[data-won]'),d=e.target.closest('[data-wdel]');if(!a&&!d)return;var x=(a||d).dataset[a?'won':'wdel'].split('|');try{await api('/tm/watch',{method:'POST',body:a?{op:'on',hr:x[0],chat:x[1],on:x[2]==='1'}:{op:'del',hr:x[0],chat:x[1]}});}catch(err){msg('❌ '+E(hint(err.message)),'err');}draw();};
 $('tmWA').onclick=async function(){var hr=$('tmWH').value.replace(/\D/g,'');if(hr.length<6){box.textContent='Hisob raqamini kiriting';return;}this.disabled=true;try{var r=await api('/tm/watch',{method:'POST',body:{op:'add',hr:hr}});msg(r.ok?'✅ '+E(r.info.split('\n')[0]):'⚠ '+E(r.info),r.ok?'':'err');if(r.ok)$('tmWH').value='';}catch(e){msg('❌ '+E(hint(e.message)),'err');}this.disabled=false;draw();};
 draw();}
async function abWatch(hr,tum,mah,ko){ /* v8.26: abonent uyini kuzatuvga — ko'cha chizig'i xaritadan (OpenStreetMap) */
 if(!owner()){msg('Faqat administrator','err');return;}msg('⏳ '+E(hr)+': ko\'cha xaritadan izlanmoqda…');
 var geo=null,info='';try{await loadMeta();var d=(S.meta.districts||[]).find(function(x){return abT(x.name)===abT(tum);});var m=d?(d.mh||[]).find(function(x){return nrm(x[1])===nrm(mah);})||(d.mh||[]).find(function(x){return fz(nrm(x[1]),nrm(mah))>=2;}):null;
  if(m&&ko){var W=await streetWays(m[0],ko);if(W&&W.ways&&W.ways.length)geo=W.ways.map(function(w){return w.g.map(function(p){return [p[1],p[0]];});});}}catch(e){info=' (xarita olinmadi)';}
 try{var r=await api('/tm/watch',{method:'POST',body:{op:'add',hr:String(hr),geo:geo}});msg(r.ok?'✅ '+E(r.info.split('\n')[0])+(geo?' Ko\'cha chizig\'i xaritadan olindi — GPS izi bo\'yicha tekshiriladi.':' Ko\'cha xaritada topilmadi'+info+' — MFY bo\'yicha.'):'⚠ '+E(r.info),r.ok?'':'err');}catch(e){msg('❌ '+E(hint(e.message)),'err');}}
async function settings(){
 if(!owner()){msg('Sozlamalar faqat administrator uchun','err');return;}
 var c,gs=[];try{var j=await api('/tm/cfg');c=j.cfg||{};gs=j.groups||[];}catch(e){msg('❌ '+E(hint(e.message)),'err');return;}
 var ck2=function(id,v,t){return '<label style="margin:7px 0"><input type="checkbox" id="'+id+'"'+(v?' checked':'')+'><span>'+t+'</span></label>';};
 modal('⚙ Tozamakon sozlamalari','<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><button class="tm-b p" id="tmTst">🔌 Ulanishni tekshirish</button><span id="tmTstR" class="tm-mut"></span></div><div id="tmTstL" style="margin:8px 0 14px"></div>'
  +'<div class="tm-sec" style="border-top:0;margin-top:0;padding-top:0"><b>📌 Tozamakon guruhi</b> — barcha xabarlar shu guruhga, har tuman/shahar o\'z mavzusida'
  +'<label style="display:block;margin:6px 0"><select id="tmGc" style="width:100%"><option value="">— guruhni tanlang —</option>'+gs.map(function(g){return '<option value="'+E(g.id)+'"'+(String(g.id)===String(c.tgChat)?' selected':'')+'>'+E(g.title)+'</option>';}).join('')+'</select></label>'
  +'<div class="tm-mut">Yangi guruh: «Mavzular» (Topics) yoqilgan bo\'lsin → botni qo\'shib, <b>admin</b> qiling va «Mavzularni boshqarish» huquqini bering → guruhda <b>/ulash</b> yozing → shu oynani qayta oching va guruhni tanlab saqlang → «📂 Mavzularni ochish». Mavzularni o\'zingiz ochgan bo\'lsangiz (tuman nomi bilan), har birining ichida bir marta /ulash yozing — bot ularni nomidan taniydi.</div>'
  +'<div style="margin-top:6px"><button class="tm-b" id="tmTop">📂 Mavzularni ochish / tekshirish</button> <span id="tmTopR" class="tm-mut"></span></div></div>'
  +'<div class="tm-sec" style="background:#f4f7f9;border-radius:12px;padding:10px 12px"><b>🔕 Ish rejimi</b>'+ck2('tmMan',c.manual!==false,'<b>Faqat so\'rov bo\'yicha</b> (tavsiya) — bot o\'zi hech narsa yubormaydi; hisobot faqat siz tugma bosganda: shu dasturda yoki Telegram botda <b>/tozamakon</b> menyusida')
  +'<div class="tm-mut">Yoqilganda quyidagi 1–3 bandlar ishlamaydi (avtomatik yuborish yo\'q). Cloudflare bepul limiti tejaladi: bot faqat siz so\'raganda Toza Makon\'ga murojaat qiladi. Tunda kechagi kun tarixi baribir yig\'iladi (xabarsiz). Yagona avtomatik xabar — siz qo\'shgan <b>uy kuzatuvi</b> (5-band).</div></div>'
  +'<div class="tm-sec"><b>1. Har kuni avtomatik kunlik yakun (kechagi kun)</b>'
  +'<label style="display:block;margin:8px 0"><input type="checkbox" id="tmCOn"'+(c.on?' checked':'')+'> Yoqilgan — vaqti (Andijon vaqti): <input type="time" id="tmCT" value="'+p2(c.h==null?1:c.h)+':'+p2(c.m||0)+'" step="300"></label>'
  +'<div style="margin-left:22px">'+ck2('tmCG',c.grp!==false,'Tozamakon guruhiga — har tuman o\'z mavzusiga (MFY va mashinalar bilan)')+ck2('tmCO',c.own!==false,'menga — bot chatiga: viloyat yakuni')+'</div>'
  +'<div class="tm-mut">Tumanlar 5 daqiqada bittadan yuboriladi (16 tuman ~1,5 soat), oxirida viloyat yakuni.</div></div>'
  +'<div class="tm-sec"><b>2. 🚛 Mashinalar yo\'li — har kuni ertalab (kechagi kun)</b><div class="tm-mut" style="margin:4px 0">Tozamakon guruhidagi har tuman mavzusiga bitta xabar: har mashina qaysi MFY ga soat nechada kirib-chiqqani va «🗺 Xarita» havolasi.</div>'
  +ck2('tmRt',c.rt,'Yoqilgan')
  +'<label style="display:block;margin:6px 0">Boshlash vaqti (Andijon vaqti): <select id="tmRtH">'+[4,5,6,7,8,9].map(function(h){return '<option value="'+h+'"'+((c.rtH||6)===h?' selected':'')+'>'+p2(h)+':00</option>';}).join('')+'</select></label>'
  +'<label style="display:block;margin:6px 0">«Xarita» havolasi uchun dastur manzili: <input id="tmSite" value="'+E(c.site||'https://direksiya.netlify.app/tizim')+'" style="width:100%"></label>'
  +'<div class="tm-mut">Tumanlar 5 daqiqada bittadan (katta tuman 2–3 marta) — hammasi taxminan 1,5–2 soatda yuboriladi.</div>'
  +'<div style="margin-top:6px"><button class="tm-b" id="tmRtT">🧪 Bitta tumanni hozir yuborib ko\'rish</button> <span id="tmRtR" class="tm-mut"></span></div></div>'
  +'<div class="tm-sec"><b>3. Ogohlantirish va haftalik xulosa</b>'
  +'<label style="display:block;margin:8px 0">⚠️ <b>Kecha grafikda bo\'lib kirilmagan MFY lar</b> — har kuni ertalab (Toza Makon kechagi kunni to\'ldirgach, taxminan 03:00–06:30): <select id="tmMD">'+[['off','yuborilmasin'],['own','menga (bitta umumiy xabar)'],['grp','Tozamakon guruhidagi tuman mavzulariga'],['both','menga va guruhga']].map(function(o){return '<option value="'+o[0]+'"'+((c.missDest||'own')===o[0]?' selected':'')+'>'+o[1]+'</option>';}).join('')+'</select></label>'
  +'<label style="display:block;margin:8px 0">🏆 <b>Haftalik xulosa</b> (dushanba 08:00 dan: qaysi tuman orqada qolgani + DXSH reytingi) — qayerga: <select id="tmWD">'+[['own','menga'],['grp','Tozamakon guruhiga (umumiy qism)'],['both','menga va guruhga']].map(function(o){return '<option value="'+o[0]+'"'+((c.weekDest||'own')===o[0]?' selected':'')+'>'+o[1]+'</option>';}).join('')+'</select></label>'+ck2('tmAO',c.alertOwn!==false,'Grafik bo\'yicha <b>2 kun ketma-ket borilmagan</b> MFY lar — menga (bot chatiga), har kuni ertalab')+ck2('tmAG',c.alertGrp,'… shuningdek Tozamakon guruhidagi tuman mavzusiga')+ck2('tmWk',c.week!==false,'Har <b>dushanba</b> ertalab — o\'tgan hafta <b>DXSH reytingi</b> menga (bot chatiga)')+'</div>'
  +'<div class="tm-sec"><b>4. 🔎 Guruhda so\'rov</b>'+ck2('tmLk',c.lookup!==false,'Tozamakon guruhidagi tuman mavzusiga <b>MFY yoki ko\'cha nomi</b>, <b>abonent hisob raqami</b> yozilsa — bot o\'sha mavzuda oxirgi kirishni aytadi')+'<div class="tm-mut">Oddiy suhbatga javob bermaydi. Majburan so\'rash: boshiga «?» qo\'ying (masalan «?Navbahor»). Hisob raqami va ko\'chalar uchun: 👥 Abonentlar → «📤 Botga yuklash». Guruhda hisob raqami → faqat tuman, MFY, ko\'cha, oxirgi kirish.</div>'
  +'<div style="margin:10px 0 4px"><b>👤 Abonentning to\'liq kartasi (bot bilan shaxsiy chatda)</b> — sizdan tashqari ko\'ra oladiganlar, Telegram ID (vergul bilan):</div><input id="tmAbU" value="'+E((c.abUsers||[]).join(', '))+'" placeholder="masalan 123456789, 987654321" style="width:100%">'
  +'<div class="tm-mut">Xodim o\'z ID sini bilishi uchun botga shaxsiy chatda <b>/id</b> deb yozadi. Ro\'yxatda bo\'lmaganlarga bot javob bermaydi. Karta: F.I.Sh, manzil, uy, jon boshi, qarzdorlik/haqdorlik, oxirgi to\'lov va MFY ga oxirgi kirish.</div></div>'
  +ck2('tmAbI',c.abPng===true,'Kartani <b>rasm</b> ko\'rinishida yuborish. <span class="tm-mut">Standart — matn: Cloudflare bepul tarifida rasm chizish vaqt chegarasidan oshib, javob kelmay qolishi mumkin (faqat pullik tarifda yoqing).</span>')+'</div>'
  +'<div class="tm-sec"><b>5. 🏠 Uy kuzatuvi</b> — hisob raqami bo\'yicha: har kuni <b>ertalab</b> kechagi kun uchun bot sizga yozadi — mashina ko\'chaga (yoki MFY ga) kirdimi, grafik kunida kelmadimi. Toza Makon kechagi kunni ertalab beradi, shuning uchun xabar ertasi kuni keladi.'
  +'<div style="display:flex;gap:6px;margin:8px 0"><input id="tmWH" placeholder="Hisob raqami, masalan 108200000000" style="flex:1"><button class="tm-b p" id="tmWA">➕ Qo\'shish</button></div><div id="tmWL" class="tm-mut">⏳</div>'
  +'<div class="tm-mut">Ko\'cha bo\'yicha aniq (GPS izi ko\'chadan o\'tganmi) — 👥 Abonentlar → MFY → ko\'cha → uy qatoridagi «👁» tugmasi bilan qo\'shing (ko\'cha chizig\'i xaritadan olinadi). Bu yerdan yoki botda <b>/kuzat 108…</b> bilan qo\'shilsa — MFY bo\'yicha. Hisob raqami avval «📤 Botga yuklash» qilingan bo\'lishi kerak.</div></div>'
  +'<div id="tmCR" style="margin-top:10px;font-weight:700"></div>',
  [['💾 Saqlash','p',async function(o,btn){var t=($('tmCT').value||'01:00').split(':');btn.disabled=true;
   try{var r=await api('/tm/cfg',{method:'POST',body:{on:$('tmCOn').checked,h:+t[0],m:+t[1],grp:$('tmCG').checked,own:$('tmCO').checked,rt:$('tmRt').checked,tgChat:$('tmGc').value,rtH:+$('tmRtH').value,site:$('tmSite').value.trim(),alertOwn:$('tmAO').checked,lookup:$('tmLk').checked,abUsers:$('tmAbU').value,alertGrp:$('tmAG').checked,week:$('tmWk').checked,manual:$('tmMan').checked,abPng:$('tmAbI').checked,missDest:$('tmMD').value,weekDest:$('tmWD').value}});
    $('tmCR').textContent='✅ Saqlandi'+(r.cfg.manual?' · 🔕 faqat so\'rov bo\'yicha':'')+(r.cfg.on&&!r.cfg.manual?' · kunlik yakun har kuni '+p2(r.cfg.h)+':'+p2(r.cfg.m):'')+(r.cfg.tgChat?'':' · ⚠ Tozamakon guruhi tanlanmagan')+(r.cfg.rt?' · mashinalar yo\'li '+p2(r.cfg.rtH)+':00 dan':'');}catch(e){$('tmCR').textContent='❌ '+hint(e.message);}btn.disabled=false;}]]);
 $('tmRtT').onclick=async function(){var b=this,did=S.did||((S.meta&&S.meta.districts[0])||{}).id;if(!$('tmGc').value){$('tmRtR').textContent='Avval Tozamakon guruhini tanlab, saqlang';return;}b.disabled=true;$('tmRtR').textContent='⏳ '+(distOf(did)?lat(distOf(did).name):'')+', '+dmy(S.date)+'…';
  try{for(var k=0;k<6;k++){var r=await api('/tm/rt',{method:'POST',body:{did:did,date:S.date}});if(r.sent||!/qayta bosing/.test(r.info||'')){$('tmRtR').textContent=r.sent?'✅ Yuborildi':'⚠ '+(r.info||'yuborilmadi');break;}$('tmRtR').textContent='⏳ '+r.info.replace(/ — qayta bosing, davom etadi/,'');}}catch(e){$('tmRtR').textContent='❌ '+hint(e.message);}b.disabled=false;};
 watchUi();
 var dim=function(){var on=$('tmMan').checked;[].forEach.call(document.querySelectorAll('.tm-mdl .tm-sec'),function(x){if(/^\s*[123]\. /.test(x.innerText))x.style.opacity=on?'.45':'';});};$('tmMan').onchange=dim;dim();
 $('tmTop').onclick=async function(){var b=this;b.disabled=true;$('tmTopR').textContent='⏳…';try{var r=await api('/tm/topics',{method:'POST',body:{}});var ok=(r.list||[]).filter(function(x){return x.ok;}).length,bad=(r.list||[]).filter(function(x){return !x.ok;});$('tmTopR').innerHTML='<b style="color:'+(bad.length?'#c62828':'#2e7d32')+'">'+(bad.length?'⚠ ':'✅ ')+ok+' ta mavzu tayyor</b>'+(bad.length?' · '+E(bad[0].name+': '+bad[0].err):'');}catch(e){$('tmTopR').textContent='❌ '+hint(e.message);}b.disabled=false;};
 $('tmTst').onclick=async function(){var b=this;b.disabled=true;$('tmTstR').textContent='⏳ tekshirilmoqda…';$('tmTstL').innerHTML='';
  try{var r=await api('/tm/test');$('tmTstR').innerHTML='<b style="color:#2e7d32">✅ Toza Makon ulangan</b> · '+r.districts+' tuman · '+r.ms+' ms';
   $('tmTstL').innerHTML='<div class="tm-mut" style="margin:4px 0">Tozamakon guruhi: '+(r.chat?'<b>'+E(r.chatTitle||r.chat)+'</b>':'<b style="color:#c62828">tanlanmagan</b>')+'</div><table class="tm-t"><thead><tr><th>Tuman / shahar</th><th>Guruhdagi mavzusi</th></tr></thead><tbody>'+(r.groups||[]).map(function(g){return '<tr><td>'+E(g.name)+'</td><td>'+(g.grp?'✅ '+E(g.grp):'<span class="tm-mut">hali yo\'q (birinchi xabarda ochiladi)</span>')+'</td></tr>';}).join('')+'</tbody></table>';}
  catch(e){$('tmTstR').innerHTML='<b style="color:#c62828">❌ '+E(hint(e.message))+'</b>';}b.disabled=false;};}

/* ---------- menyuga tugma ---------- */
function mount(){
 var nav=document.querySelector('nav.tabs');if(!nav)return;var b=document.getElementById('tmNav');
 if(!b){b=document.createElement('div');b.className='tab tm-nav';b.id='tmNav';b.innerHTML='🗺 Tozamakon';b.title='Toza Makon: reja va GPS bo\'yicha MFY / ko\'cha nazorati';b.onclick=function(e){e.stopPropagation();e.preventDefault();open();};}
 var box=nav.querySelector('.pm-main'),more=nav.querySelector('details.pm-more');
 if(box){if(b.parentNode!==box)box.appendChild(b);}else if(!b.parentNode){if(more)nav.insertBefore(b,more);else nav.appendChild(b);}}
function fab(){ /* telefon: bosh sahifa plitkasi (bo'lmasa — suzuvchi tugma) */
 var g=document.querySelector('#mHome .mh-grid'),t=document.getElementById('tmTile'),f=document.getElementById('tmFab');
 if(g){if(f)f.remove();if(!t){t=document.createElement('button');t.className='mh-tile';t.id='tmTile';t.type='button';t.innerHTML='<i>🗺</i><span>Tozamakon</span>';t.onclick=function(e){e.stopPropagation();open();};var out=g.querySelector('.mh-tile.sm');g.insertBefore(t,out||null);}return;}
 if(f||!window.matchMedia('(max-width:800px)').matches)return;f=document.createElement('button');f.id='tmFab';f.textContent='🗺 Tozamakon';f.style.cssText='position:fixed;right:12px;bottom:76px;z-index:900;background:#0b5d45;color:#fff;border:0;border-radius:24px;padding:10px 14px;font:700 13px system-ui;box-shadow:0 4px 14px rgba(0,0,0,.3)';f.onclick=open;document.body.appendChild(f);}
setInterval(function(){try{mount();fab();routeHash();}catch(e){}},2500);try{mount();fab();}catch(e){}
})();
