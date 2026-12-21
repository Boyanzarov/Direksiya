/* v8.23: «🗺 Tozamakon» — reja (Toza Makon ish grafigi) va haqiqiy kirishlar (Toza Makon GPS) bo'yicha nazorat.
   Viloyat → tuman/shahar → DXSH → MFY → hudud → ko'cha. Istalgan kun (2025-yil yanvar o'rtasidan).
   Rahbar uchun xulosa, «Borilgan / Borilmagan» filtrlari, texnikalar (ishga chiqqan / chiqmagan),
   MFY xaritasi (chegara, hududlar yashil/qizil, mashina yo'li), ko'chalar (sinov: OpenStreetMap chiziqlari bilan),
   PDF grafikni ko'rish va yuklab olish, Excel, chop etish (PDF), tuman guruhiga Telegram.
   Maʼlumot faqat bot-server (worker) orqali olinadi: /tm/* — Toza Makon login-paroli serverda (TOZA_USER, TOZA_PASS). */
(function(){
'use strict';
if(window.__tmLoaded)return;window.__tmLoaded=1;
var VER='v8.23';
function $(i){return document.getElementById(i);}
function E(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function p2(n){return ('0'+n).slice(-2);}
function today(){return new Date(Date.now()+5*3600e3).toISOString().slice(0,10);}
function lastDay(){return shiftD(today(),-1);} /* Toza Makon hisobotlari kecha va undan oldingi kunlar uchun */
function shiftD(d,n){var x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10);}
var WD=['SUNDAY','MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY'],WDUZ=['yakshanba','dushanba','seshanba','chorshanba','payshanba','juma','shanba'];
function dowOf(d){return new Date(d+'T12:00:00Z').getUTCDay();}
function dmy(d){return d?d.slice(8,10)+'.'+d.slice(5,7)+'.'+d.slice(0,4):'';}
function pct(a,b){return b?Math.round(a*100/b):0;}
function hm(t){t=String(t||'');var m=t.match(/(\d{1,2}):(\d{2})/);return m?p2(m[1])+':'+m[2]:'';}
function dur(s){s=Math.round(+s||0);var h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?h+' soat '+m+' daq':(m?m+' daq':(s?s+' s':'—'));}
function WK(){try{var u=(window.DB&&DB.meta&&DB.meta.tgUrl)||localStorage.getItem('pgWorker')||'https://direksiyapoligonbot.rumaysoyim.workers.dev';return String(u).trim().replace(/\/$/,'');}catch(e){return 'https://direksiyapoligonbot.rumaysoyim.workers.dev';}}
function owner(){return !(window.__pgRole&&window.__pgRole!=='owner');}

/* ---------- kirill → lotin (ko'rsatish uchun) ---------- */
var CY={'а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','ё':'yo','ж':'j','з':'z','и':'i','й':'y','к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','х':'x','ц':'s','ч':'ch','ш':'sh','щ':'sh','ъ':'ʼ','ы':'i','ь':'','э':'e','ю':'yu','я':'ya','ў':'oʻ','қ':'q','ғ':'gʻ','ҳ':'h'};
function lat(s){s=String(s==null?'':s);if(!/[а-яёўқғҳ]/i.test(s))return s;
 return s.replace(/(^|[\s\-«"(])([еЕ])/g,function(m,a,c){return a+(c==='Е'?'Ye':'ye');})
  .replace(/[а-яёўқғҳ]/gi,function(c){var lo=c.toLowerCase(),r=CY[lo];if(r==null)return c;if(c===lo)return r;return r.charAt(0).toUpperCase()+r.slice(1);});}
function mfy(s){return lat(String(s||'').replace(/\s+/g,' ').trim()).replace(/\bМФЙ\b|\bMFY\b/gi,'MFY');}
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
 var plan=rows.length,done=rows.filter(function(r){return r.done;}).length;
 var pc=cl.filter(function(c){return c.plan.length;}),went=pc.filter(function(c){return c.went;}).length;
 var dx={};rows.forEach(function(r){var k=r.coName||'DXSH aniqlanmagan';var o=dx[k]=dx[k]||{name:k,plan:0,done:0,cars:{},went:0};o.plan++;if(r.done)o.done++;r.plan.forEach(function(c){o.cars[c.id]=c;});});
 Object.keys(dx).forEach(function(k){var o=dx[k],cs=Object.keys(o.cars).map(function(i){return o.cars[i];});o.nCars=cs.length;o.went=cs.filter(function(c){return c.went;}).length;});
 return {d:d,name:lat(d.name),rows:rows,cars:cl,plan:plan,done:done,miss:plan-done,pc:pc.length,went:went,nowent:pc.length-went,dx:Object.keys(dx).map(function(k){return dx[k];}).sort(function(a,b){return pct(a.done,a.plan)-pct(b.done,b.plan);}),extra:extra,detailed:Object.keys(V).length>0};}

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
'.tm-kpi{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;margin:14px 0}',
'.tm-k{background:#fff;border-radius:16px;padding:14px 16px;box-shadow:0 2px 10px rgba(19,33,45,.06);position:relative;overflow:hidden}.tm-k b{display:block;font-size:26px;font-weight:800;margin-top:2px}.tm-k span{font-size:12.5px;color:#5a6a78;font-weight:600}.tm-k i{position:absolute;right:12px;top:10px;font-style:normal;font-size:22px;opacity:.85}',
'.tm-k.ok b{color:#2e7d32}.tm-k.no b{color:#c62828}.tm-k.pc{background:linear-gradient(135deg,#13212d,#24394b);color:#fff}.tm-k.pc span{color:#b8c7d4}',
'.tm-ring{display:inline-block;width:46px;height:46px;border-radius:50%;position:absolute;right:12px;top:12px}',
'.tm-card{background:#fff;border-radius:16px;box-shadow:0 2px 10px rgba(19,33,45,.06);margin:12px 0;overflow:hidden}.tm-card h3{margin:0;padding:13px 16px;font-size:15px;display:flex;align-items:center;gap:8px;border-bottom:1px solid #edf1f4}.tm-card h3 .sp{flex:1}',
'.tm-t{width:100%;border-collapse:collapse;font-size:13.2px}.tm-t th{position:sticky;top:0;background:#f4f7f9;color:#4d5d6b;font-size:11.5px;text-transform:uppercase;letter-spacing:.3px;text-align:left;padding:9px 10px;border-bottom:1px solid #e3e9ee;white-space:nowrap}.tm-t td{padding:9px 10px;border-bottom:1px solid #eef2f5;vertical-align:top}.tm-t tr.cl{cursor:pointer}.tm-t tr.cl:hover td{background:#f7faf9}.tm-t td.n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}',
'.tm-bar2{height:8px;border-radius:6px;background:#f6d6d3;overflow:hidden;min-width:90px}.tm-bar2 u{display:block;height:100%;background:linear-gradient(90deg,#43a047,#2e7d32)}',
'.tm-pill{display:inline-block;border-radius:20px;padding:2px 9px;font-size:12px;font-weight:700;white-space:nowrap}.tm-pill.ok{background:#e3f4e6;color:#1f6b28}.tm-pill.no{background:#fde6e4;color:#b3261e}.tm-pill.w{background:#fff3d6;color:#8a5a00}.tm-pill.n{background:#eef1f4;color:#4d5d6b}',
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
 +'<div class="tm-bar"><div class="tm-seg" id="tmFlt"><button data-f="all" class="on">Hammasi</button><button data-f="no" class="r">❌ Borilmaganlar</button><button data-f="yes" class="g">✅ Borilganlar</button></div>'
 +'<input type="text" id="tmQ" placeholder="🔎 MFY, mashina raqami yoki DXSH"><span class="sp"></span>'
 +'<button class="tm-b" id="tmRef">🔄 Yangilash</button><button class="tm-b" id="tmXls">📊 Excel</button><button class="tm-b" id="tmPdf">🖨 PDF / chop etish</button><button class="tm-b p" id="tmTg">📣 Telegram</button><button class="tm-b" id="tmSet" title="Sozlamalar">⚙</button></div>'
 +'<div class="tm-msg" id="tmMsg"></div><div id="tmBody"></div></div>'
 +'<div class="tm-dr" id="tmDr"><div class="tm-drw" id="tmDrw"></div></div>';
 document.body.appendChild(el);
 $('tmDate').max=lastDay();$('tmDate').value=S.date;
 $('tmX').onclick=function(){el.classList.remove('on');place();};
 $('tmDate').onchange=function(){if(!this.value)return;if(this.value>lastDay()){this.value=lastDay();msg('Bugungi kun maʼlumoti Toza Makon\'da ertaga tayyor bo\'ladi — kecha tanlandi','err');}S.date=this.value;go();};
 $('tmPrev').onclick=function(){S.date=shiftD(S.date,-1);$('tmDate').value=S.date;go();};
 $('tmNext').onclick=function(){if(S.date>=lastDay())return;S.date=shiftD(S.date,1);$('tmDate').value=S.date;go();};
 $('tmDist').onchange=function(){var v=+this.value||null;S.did=v;S.view=v?'dist':'reg';S.dx='';go();};
 $('tmQ').oninput=function(){S.q=this.value.trim().toLowerCase();render();};
 $('tmFlt').onclick=function(e){var b=e.target.closest('button');if(!b)return;S.flt=b.dataset.f;[].forEach.call(this.children,function(x){x.classList.toggle('on',x===b);});render();};
 $('tmRef').onclick=function(){S.dist={};S.vis={};S.reg=null;CACHE={};go(true);};
 $('tmXls').onclick=excel;$('tmPdf').onclick=printDoc;$('tmTg').onclick=tgSend;$('tmSet').onclick=settings;
 $('tmBody').addEventListener('click',onBody);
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

async function go(force){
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
   M.extra.forEach(function(x){mids.push(x.id);});
   await loadVis(S.did,mids);msg('');
  }
 }catch(e){msg('❌ '+E(hint(e.message)),'err');}
 S.busy=false;render();}
function fillDist(){var s=$('tmDist');if(!s||s.options.length>1||!S.meta)return;(S.meta.districts||[]).slice().sort(function(a,b){return lat(a.name).localeCompare(lat(b.name));}).forEach(function(d){var o=document.createElement('option');o.value=d.id;o.textContent=lat(d.name);s.appendChild(o);});s.value=S.did||'';}
function renderSkeleton(){var b=$('tmBody');if(b&&!b.innerHTML)b.innerHTML='<div class="tm-card" style="padding:30px;text-align:center;color:#6a7a88">⏳ Yuklanmoqda…</div>';}

/* ---------- ko'rinishlar ---------- */
function ring(p){var c=p>=90?'#43a047':p>=70?'#f9a825':'#e53935';return '<span class="tm-ring" style="background:conic-gradient('+c+' '+p*3.6+'deg,rgba(255,255,255,.18) 0)"><span style="position:absolute;inset:6px;border-radius:50%;background:#1b2e3d;display:flex;align-items:center;justify-content:center;font:800 12px system-ui;color:#fff">'+p+'%</span></span>';}
function kpis(a){var sel=function(k){return (k==='plan'&&S.flt==='all'&&S.tab!=='car')||(k==='done'&&S.flt==='yes'&&S.tab!=='car')||(k==='miss'&&S.flt==='no'&&S.tab!=='car')||(k==='pc'&&S.tab==='car'&&S.flt==='all')||(k==='went'&&S.tab==='car'&&S.flt==='w')||(k==='nowent'&&S.tab==='car'&&S.flt==='nw')?' sel':'';};
 return '<div class="tm-kpi">'
 +'<div class="tm-k pc" data-k="plan" title="Hammasi"><span>Bajarilish (reja bo\'yicha)</span><b>'+pct(a.done,a.plan)+'%</b>'+ring(pct(a.done,a.plan))+'</div>'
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
 if(S.view==='reg')return renderReg(b);return renderDist(b);}
function regModels(){return (S.meta.districts||[]).map(function(d){var M=distModel(d.id);return M;}).filter(Boolean);}
function renderReg(b){
 var ms=regModels();var a={plan:0,done:0,miss:0,pc:0,went:0,nowent:0};ms.forEach(function(m){['plan','done','miss','pc','went','nowent'].forEach(function(k){a[k]+=m[k];});});
 ms.sort(function(x,y){return pct(x.done,x.plan)-pct(y.done,y.plan)||y.miss-x.miss;});
 var q=S.q;var list=ms.filter(function(m){if(q&&m.name.toLowerCase().indexOf(q)<0&&!m.dx.some(function(o){return lat(o.name).toLowerCase().indexOf(q)>=0;}))return false;if(S.flt==='no'||S.flt==='nw')return S.flt==='nw'?m.nowent>0:m.miss>0;if(S.flt==='yes'||S.flt==='w')return S.flt==='w'?m.went>0:m.done>0;return true;});
 var h=kpis(a)+'<div class="tm-card"><h3>📍 Tumanlar va shaharlar kesimida <span class="tm-mut">— eng past natija birinchi</span><span class="sp"></span><span class="tm-mut">Bosing — batafsil</span></h3><div style="overflow:auto"><table class="tm-t"><thead><tr><th>#</th><th>Tuman / shahar</th><th>DXSH</th><th class="n">Reja MFY</th><th class="n">Borildi</th><th class="n">Borilmadi</th><th style="min-width:140px">Bajarilish</th><th class="n">Texnika (reja)</th><th class="n">Ishga chiqdi</th><th class="n">Chiqmadi</th></tr></thead><tbody>';
 list.forEach(function(m,i){var p=pct(m.done,m.plan);h+='<tr class="cl" data-did="'+m.d.id+'"><td class="tm-mut">'+(i+1)+'</td><td><b>'+E(m.name)+'</b></td><td class="tm-mut">'+(m.plan?m.dx.map(function(o){return E(lat(o.name));}).join(', '):'<span class="tm-pill w">Toza Makon\'da bu kun uchun ish grafigi yo\'q</span>')+'</td><td class="n">'+m.plan+'</td><td class="n" style="color:#2e7d32;font-weight:700">'+m.done+'</td><td class="n" style="color:#c62828;font-weight:700">'+m.miss+'</td><td><div style="display:flex;gap:8px;align-items:center">'+bar(p)+'<b>'+p+'%</b></div></td><td class="n">'+m.pc+'</td><td class="n">'+m.went+'</td><td class="n" style="color:'+(m.nowent?'#c62828':'#4d5d6b')+';font-weight:700">'+m.nowent+'</td></tr>';});
 if(!list.length)h+='<tr><td colspan="10" style="text-align:center;padding:24px" class="tm-mut">Maʼlumot yo\'q</td></tr>';
 h+='</tbody></table></div></div>';
 var dxAll=[];ms.forEach(function(m){m.dx.forEach(function(o){dxAll.push({t:m.name,did:m.d.id,o:o});});});dxAll.sort(function(x,y){return pct(x.o.done,x.o.plan)-pct(y.o.done,y.o.plan);});
 h+='<div class="tm-card"><h3>🏢 DXSH (korxona) kesimida</h3><div style="overflow:auto"><table class="tm-t"><thead><tr><th>DXSH</th><th>Tuman</th><th class="n">Reja MFY</th><th class="n">Borildi</th><th class="n">Borilmadi</th><th style="min-width:140px">Bajarilish</th><th class="n">Texnika</th><th class="n">Ishga chiqdi</th></tr></thead><tbody>';
 dxAll.filter(function(x){return !q||lat(x.o.name).toLowerCase().indexOf(q)>=0||x.t.toLowerCase().indexOf(q)>=0;}).forEach(function(x){var p=pct(x.o.done,x.o.plan);h+='<tr class="cl" data-did="'+x.did+'" data-dx="'+E(x.o.name)+'"><td><b>'+E(lat(x.o.name))+'</b></td><td>'+E(x.t)+'</td><td class="n">'+x.o.plan+'</td><td class="n">'+x.o.done+'</td><td class="n" style="color:#c62828;font-weight:700">'+(x.o.plan-x.o.done)+'</td><td><div style="display:flex;gap:8px;align-items:center">'+bar(p)+'<b>'+p+'%</b></div></td><td class="n">'+x.o.nCars+'</td><td class="n">'+x.o.went+'</td></tr>';});
 h+='</tbody></table></div></div><div class="tm-mut" style="margin:6px 4px">Manba: Toza Makon (ish grafigi va GPS kirish-chiqish). «Borildi» — MFY chegarasiga shu kuni kamida bitta texnika kirgan. Tumanni bosing: qaysi texnika qaysi MFY ga borgani.</div>';
 b.innerHTML=h;}
function carCell(c){return '<span class="tm-car">'+E(c.plate)+'<small>'+E(rus(c))+'</small></span>';}
function filt(rows){var q=S.q;return rows.filter(function(r){if(S.dx&&r.coName!==S.dx)return false;if(S.flt==='no'&&r.done)return false;if(S.flt==='yes'&&!r.done)return false;if(!q)return true;return (mfy(r.name)+' '+r.name+' '+lat(r.coName)+' '+r.plan.map(function(c){return c.plate+' '+c.model;}).join(' ')).toLowerCase().indexOf(q)>=0;});}
function renderDist(b){
 var M=distModel(S.did);if(!M){b.innerHTML='';return;}
 var dxm=S.dx?M.dx.filter(function(o){return o.name===S.dx;}):null;
 var a=Object.assign({},M);a.oth=M.detailed?M.rows.filter(function(r){return r.done&&r.planHit===false&&(!S.dx||r.coName===S.dx);}).length:null;if(dxm&&dxm[0]){var o=dxm[0];var rs=M.rows.filter(function(r){return r.coName===S.dx;}),cs=Object.keys(o.cars).map(function(k){return o.cars[k];});a={plan:o.plan,done:o.done,miss:o.plan-o.done,pc:cs.length,went:o.went,nowent:cs.length-o.went,oth:a.oth};}
 var h=kpis(a)+'<div class="tm-dx">';
 M.dx.forEach(function(o){var p=pct(o.done,o.plan);h+='<div class="tm-dxc'+(S.dx===o.name?' on':'')+'" data-dxc="'+E(o.name)+'"><b>🏢 '+E(lat(o.name))+'</b><div class="row"><span>Reja <b>'+o.plan+'</b> · borildi <b style="color:#2e7d32">'+o.done+'</b> · borilmadi <b style="color:#c62828">'+(o.plan-o.done)+'</b></span><b>'+p+'%</b></div>'+bar(p)+'<div class="row"><span>🚛 '+o.nCars+' texnika · ishga chiqdi '+o.went+'</span></div></div>';});
 h+='</div><div class="tm-tabs"><button data-tab="mh" class="'+(S.tab==='mh'?'on':'')+'">🏘 Mahallalar ('+M.plan+')</button><button data-tab="car" class="'+(S.tab==='car'?'on':'')+'">🚛 Texnikalar ('+M.pc+')</button>'+(M.extra.length?'<button data-tab="ex" class="'+(S.tab==='ex'?'on':'')+'">⚠ Rejadan tashqari ('+M.extra.length+')</button>':'')+'</div>';
 if(S.tab==='car')h+=carTable(M);else if(S.tab==='ex')h+=extraTable(M);else h+=mhTable(M);
 b.innerHTML=h;}
var WDS={MONDAY:'Du',TUESDAY:'Se',WEDNESDAY:'Ch',THURSDAY:'Pa',FRIDAY:'Ju',SATURDAY:'Sh',SUNDAY:'Ya'},WORD=['MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY','SUNDAY'];
function daysCell(days){var td=WD[dowOf(S.date)];return '<span class="tm-days" title="Ish grafigidagi kunlar (yashil). To\'q — tanlangan kun">'+WORD.map(function(k){var on=days&&days.indexOf(k)>=0;return '<i class="'+(on?'on':'')+(k===td?' td':'')+'">'+WDS[k]+'</i>';}).join('')+'</span>';}
function mhTable(M){
 var rows=filt(M.rows).sort(function(x,y){return (x.done-y.done)||((x.planHit===false)-(y.planHit===false))||mfy(x.name).localeCompare(mfy(y.name));});
 var h='<div class="tm-card" style="border-top-left-radius:0"><div style="overflow:auto"><table class="tm-t"><thead><tr><th>#</th><th>MFY</th><th>Grafik kunlari</th><th>Rejadagi texnika (raqami, rusumi)</th><th>Holat</th><th>Kim kirdi</th><th class="n">Kirish → chiqish</th><th class="n tm-hide-m">Turdi</th><th></th></tr></thead><tbody>';
 rows.forEach(function(r,i){
  var mine='',oth=[];if(r.vis){var seen={};r.vis.forEach(function(v){if(seen[v[0]])return;seen[v[0]]=1;var c=car(v[1]);if(r.plan.some(function(x){return x.id===v[0];}))mine+='<div><b>'+E(c.plate)+'</b> <span class="tm-mut">'+E(c.model)+'</span></div>';else oth.push(c.plate);});}
  var who=mine+(oth.length?'<div class="tm-mut" title="'+E(oth.join(', '))+'">'+(mine?'+ ':'')+'boshqa: '+E(oth.slice(0,2).join(', '))+(oth.length>2?' va yana '+(oth.length-2)+' ta':'')+'</div>':'');if(!who&&r.cnt)who='<span class="tm-mut">'+r.cnt+' ta kirish</span>';
  var st=r.done?(r.planHit===false?'<span class="tm-pill w" title="MFY ga boshqa mashina kirgan, grafikdagi mashina esa kirmagan">⚠ Rejadagi kirmadi, boshqasi kirdi</span>':'<span class="tm-pill ok">✅ Borildi</span>'):'<span class="tm-pill no">❌ Borilmadi</span>';
  h+='<tr class="cl" data-mid="'+r.id+'"><td class="tm-mut">'+(i+1)+'</td><td><b>'+E(mfy(r.name))+'</b><div class="tm-mut">'+E(lat(r.coName))+'</div></td><td>'+daysCell(r.days)+'</td><td>'+r.plan.map(carCell).join('<br>')+'</td><td>'+st+'</td><td>'+(who||'<span class="tm-mut">—</span>')+'</td><td class="n">'+(r.first?hm(r.first)+' → '+hm(r.last):'—')+'</td><td class="n tm-hide-m">'+(r.dur?dur(r.dur):'—')+'</td><td><span class="tm-b" style="padding:5px 9px">🗺 Xarita</span></td></tr>';});
 if(!rows.length)h+='<tr><td colspan="9" style="text-align:center;padding:24px" class="tm-mut">Tanlangan filtr bo\'yicha MFY yo\'q</td></tr>';
 return h+'</tbody></table></div></div><div class="tm-mut" style="margin:6px 4px">«⚠ Rejadagi kirmadi, boshqasi kirdi» — MFY chegarasiga shu kuni kirgan mashinalar bor, lekin ish grafigida shu MFY ga biriktirilgan mashina kirmagan. «Boshqa» mashinalar ko\'pincha MFY ustidan o\'tib ketgan yoki boshqa MFY ga ketayotgan mashinalar bo\'ladi — aniq ko\'rish uchun MFY ni bosing (xarita, har mashina yo\'li va vaqti). «Grafik kunlari»: yashil — grafikdagi kunlar, to\'q — tanlangan kun.</div>';}
function carTable(M){
 var q=S.q;var cs=M.cars.filter(function(c){if(!c.plan.length)return false;if(S.dx&&c.coName!==S.dx)return false;if(S.flt==='no'&&c.went&&!c.miss.length)return false;if(S.flt==='yes'&&!c.went)return false;if(S.flt==='nw'&&c.went)return false;if(S.flt==='w'&&!c.went)return false;return !q||(c.plate+' '+c.model+' '+lat(c.coName)).toLowerCase().indexOf(q)>=0;}).sort(function(x,y){return (x.went-y.went)||(y.miss.length-x.miss.length)||x.plate.localeCompare(y.plate);});
 var nm={};M.rows.forEach(function(r){nm[r.id]=mfy(r.name);});
 var h='<div class="tm-card" style="border-top-left-radius:0"><div style="overflow:auto"><table class="tm-t"><thead><tr><th>#</th><th>Raqami</th><th>Rusumi</th><th>DXSH</th><th>Ishga chiqdimi</th><th class="n">Reja MFY</th><th class="n">Bordi</th><th>Bormagan MFY lari</th><th class="n">Birinchi → oxirgi</th><th class="n tm-hide-m">Yurgan km</th></tr></thead><tbody>';
 cs.forEach(function(c,i){h+='<tr><td class="tm-mut">'+(i+1)+'</td><td class="tm-car">'+E(c.plate)+'</td><td>'+E(rus(c))+'</td><td class="tm-mut">'+E(lat(c.coName))+'</td><td>'+(c.went?'<span class="tm-pill ok">🟢 Chiqdi</span>':'<span class="tm-pill no">🔴 Chiqmadi</span>')+'</td><td class="n">'+c.plan.length+'</td><td class="n" style="color:#2e7d32;font-weight:700">'+c.done.length+'</td><td>'+(c.miss.length?c.miss.map(function(m){return '<span class="tm-pill no" style="margin:1px">'+E(nm[m]||m)+'</span>';}).join(' '):'<span class="tm-mut">—</span>')+(c.extra.length?'<div class="tm-mut">+ rejadan tashqari: '+c.extra.length+' MFY</div>':'')+'</td><td class="n">'+(c.first?hm(c.first)+' → '+hm(c.last):'—')+'</td><td class="n tm-hide-m">'+(c.km?Math.round(c.km)+' km':'—')+'</td></tr>';});
 if(!cs.length)h+='<tr><td colspan="10" style="text-align:center;padding:24px" class="tm-mut">Tanlangan filtr bo\'yicha texnika yo\'q</td></tr>';
 return h+'</tbody></table></div></div><div class="tm-mut" style="margin:6px 4px">«Ishga chiqdimi» — Toza Makon «Ishga chiqqanlik» hisoboti va GPS kirishlari bo\'yicha. «Bormagan MFY» — grafikda shu kunga belgilangan, lekin shu mashina kirmagan MFY.</div>';}
function extraTable(M){var h='<div class="tm-card" style="border-top-left-radius:0"><table class="tm-t"><thead><tr><th>MFY</th><th class="n">Kirishlar</th><th>Kim</th></tr></thead><tbody>';var V=S.vis[S.date+'|'+S.did]||{};
 M.extra.forEach(function(x){var who={};(V[x.id]||[]).forEach(function(v){who[car(v[1]).plate]=1;});h+='<tr class="cl" data-mid="'+x.id+'" data-ex="1"><td><b>'+E(mfy(x.name))+'</b></td><td class="n">'+x.n+'</td><td>'+Object.keys(who).map(E).join(', ')+'</td></tr>';});
 return h+'</tbody></table></div><div class="tm-mut" style="margin:6px 4px">Shu kuni grafikda reja yo\'q, lekin GPS kirishni qayd etgan MFY lar (masalan, shanba-yakshanba).</div>';}
function onBody(e){
 var g=e.target.closest('[data-go]');if(g){if(g.dataset.go==='reg'){S.view='reg';S.did=null;S.dx='';$('tmDist').value='';go();}else{S.dx='';render();}return;}
 var kk=e.target.closest('[data-k]');if(kk){var k=kk.dataset.k;
  if(k==='plan'||k==='done'||k==='miss'){setFlt(k==='done'?'yes':k==='miss'?'no':'all');S.tab='mh';}
  else{setFlt(k==='went'?'w':k==='nowent'?'nw':'all');if(S.view==='reg'){var bad=null;if(k==='nowent'){var ms=regModels().sort(function(x,y){return y.nowent-x.nowent;});bad=ms[0]&&ms[0].nowent?ms[0].d.id:null;}if(!bad){render();return;}S.did=bad;S.view='dist';$('tmDist').value=bad;S.tab='car';go();return;}S.tab='car';}
  render();return;}
 var t=e.target.closest('[data-tab]');if(t){S.tab=t.dataset.tab;render();return;}
 var dc=e.target.closest('[data-dxc]');if(dc){S.dx=S.dx===dc.dataset.dxc?'':dc.dataset.dxc;render();return;}
 var dr=e.target.closest('tr[data-did]');if(dr){S.did=+dr.dataset.did;S.view='dist';S.dx=dr.dataset.dx||'';$('tmDist').value=S.did;go();return;}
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
 var M=distModel(S.did);if(!M)return;var r=M.rows.find(function(x){return x.id===mid;});var V=(S.vis[S.date+'|'+S.did]||{})[mid]||[];
 if(!r){var ex=M.extra.find(function(x){return x.id===mid;});r={id:mid,name:ex?ex.name:'MFY',plan:[],coName:'',file:'',done:V.length>0,vis:V,first:'',last:''};}
 var dr=$('tmDr'),w=$('tmDrw');dr.classList.add('on');
 w.innerHTML='<div class="tm-drh"><h2>🏘 '+E(mfy(r.name))+'</h2><span class="tm-mut" style="color:#b8c7d4">'+E(lat(M.name))+' · '+E(lat(r.coName))+' · '+dmy(S.date)+'</span><span class="sp"></span>'
 +(r.file?'<button class="tm-b" id="tmPdfV">📄 PDF grafik</button><button class="tm-b" id="tmPdfD">⬇ Yuklab olish</button>':'<span class="tm-mut" style="color:#b8c7d4">PDF grafik biriktirilmagan</span>')
 +'<button class="tm-b" id="tmDrX">✖</button></div>'
 +'<div style="padding:12px 18px 0;display:flex;gap:8px;flex-wrap:wrap">'+(r.done?'<span class="tm-pill ok">✅ Borildi · '+(r.vis?r.vis.length:r.cnt)+' ta kirish</span>':'<span class="tm-pill no">❌ Borilmadi</span>')+' <span class="tm-pill n">Reja: '+(r.plan.length?r.plan.map(function(c){return E(c.plate);}).join(', '):'yo\'q')+'</span></div>'
 +'<div class="tm-map" id="tmMap"></div><div class="tm-lg"><span><i style="background:#c62828"></i>MFY chegarasi</span><span><i style="background:#43a047"></i>Hudud — kirilgan</span><span><i style="background:#e53935;opacity:.55"></i>Hudud — kirilmagan</span><span><i style="background:#1565c0"></i>Mashina yo\'li (GPS, har mashina o\'z rangida)</span><span><i style="background:#2e7d32;border-radius:50%;width:10px"></i>kirdi</span><span><i style="background:#c62828;border-radius:50%;width:10px"></i>chiqdi</span><span><i style="background:#ff9800"></i>Ko\'cha — o\'tilgan (sinov)</span></div>'
 +'<div class="tm-grid2" style="margin-top:12px"><div class="tm-card" style="margin:0"><h3>🧭 Hududlar</h3><div id="tmHud" style="padding:10px 14px" class="tm-mut">⏳</div></div><div class="tm-card" style="margin:0"><h3>🚛 Texnikalar: reja va kirishlar</h3><div id="tmVis" style="overflow:auto"></div></div></div>'
 +'<div class="tm-card" style="margin:12px 16px"><h3>🛣 Ko\'chalar <span class="tm-mut">(sinov: Toza Makon ko\'chalari + OpenStreetMap chiziqlari + GPS yo\'li)</span><span class="sp"></span><div class="tm-seg" id="tmStF"><button data-f="all" class="on">Hammasi</button><button data-f="no" class="r">❌ O\'tilmagan</button><button data-f="yes" class="g">✅ O\'tilgan</button></div></h3><div id="tmSt" style="padding:10px 14px" class="tm-mut">⏳</div></div>';
 $('tmDrX').onclick=closeDr;
 if(r.file){$('tmPdfV').onclick=function(){pdfOpen(r.file,mfy(r.name),false);};$('tmPdfD').onclick=function(){pdfOpen(r.file,mfy(r.name),true);};}
 /* rejadagi barcha texnikalar + rejada yo'q, lekin kirganlar — har biri kirdi/kirmadi */
 var PAL=['#1565c0','#8e24aa','#00897b','#ef6c00','#3949ab','#c2185b','#00838f','#6d4c41'];
 var veh=[],vby={};function addV(id,num,planned,went){var o=vby[id];if(!o){var c=car(num);o=vby[id]={id:id,plate:c.plate,model:c.model,type:c.type,planned:false,went:went,vis:[],col:PAL[veh.length%PAL.length]};veh.push(o);}if(planned)o.planned=true;if(went!=null&&o.went==null)o.went=went;return o;}
 (r.plan||[]).forEach(function(c){addV(c.id,c.num,true,c.went);});
 (V||[]).slice().sort(function(a,b){return String(a[3]).localeCompare(String(b[3]));}).forEach(function(v){addV(v[0],v[1],false,true).vis.push(v);});
 S.veh=veh;
 var vh='<table class="tm-t"><thead><tr><th>Mashina</th><th>Holat</th><th class="n">Kirdi → chiqdi</th><th class="n">Turdi</th><th class="n">km</th><th>Yo\'li</th></tr></thead><tbody>';
 veh.forEach(function(o){var d=0,km=0;o.vis.forEach(function(v){d+=v[5]||0;km+=+v[6]||0;});
  var st=o.vis.length?(o.planned?'<span class="tm-pill ok">✅ Kirdi</span>':'<span class="tm-pill w">⚠ Rejada yo\'q, kirdi</span>'):'<span class="tm-pill no">❌ Kirmadi</span>'+(o.went===false?'<div class="tm-mut">ishga chiqmagan</div>':(o.went?'<div class="tm-mut">ishga chiqqan, bu MFY ga kirmagan</div>':''));
  vh+='<tr><td><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:'+o.col+';margin-right:6px"></span><span class="tm-car" style="display:inline-block;vertical-align:top">'+E(o.plate)+'<small>'+E(rus(o))+(o.planned?'':' · rejada yo\'q')+'</small></span></td><td>'+st+'</td><td class="n">'+(o.vis.length?o.vis.map(function(v){return hm(v[3])+' → '+hm(v[4]);}).join('<br>'):'—')+'</td><td class="n">'+(d?dur(d):'—')+'</td><td class="n">'+(km?km.toFixed(1):'—')+'</td><td>'+(o.vis.length?'<label style="cursor:pointer;white-space:nowrap"><input type="checkbox" data-trk="'+o.id+'" checked> ko\'rsat</label>':'')+'</td></tr>';});
 if(!veh.length)vh+='<tr><td colspan="6" class="tm-mut" style="padding:16px;text-align:center">Bu kun uchun reja ham, GPS kirish ham yo\'q</td></tr>';
 $('tmVis').innerHTML=vh+'</tbody></table>';
 $('tmVis').onchange=function(e){var x=e.target.closest('input[data-trk]');if(!x||!S.trkBy)return;var g=S.trkBy[x.dataset.trk];if(!g)return;if(x.checked)S.trkLayer.addLayer(g);else S.trkLayer.removeLayer(g);};
 try{
  await leaflet();
  var geo=await ck('geo'+mid,function(){return api('/tm/geo?mid='+mid);});
  var subs=await ck('sub'+S.did,function(){return api('/tm/sub?did='+S.did);});
  var mine=(subs.items||[]).filter(function(s){return s.m===mid;});
  var vv=(V||[]).slice(0,16);
  var tracks=await pool(vv,3,function(v){return v[7]?ck('tr'+v[7]+S.date+v[3],function(){return api('/tm/track?wid='+v[7]+'&from='+S.date+'T'+v[3]+'&to='+S.date+'T'+v[4]);}):Promise.resolve({p:[]});});
  var pts=[],trk=[];tracks.forEach(function(t,i){if(t&&t.p&&t.p.length){pts.push(t.p);var o=vby[vv[i][0]];trk.push({cid:vv[i][0],col:o?o.col:'#1565c0',p:t.p,tin:hm(vv[i][3]),plate:o?o.plate:''});}});
  drawMap(geo,mine,trk);
  var hh='';mine.forEach(function(s){var hits=0;pts.forEach(function(line){for(var i=0;i<line.length;i++){var p=line[i];if(inMulti([p[1],p[0]],s.c))hits++;if(i&&inMulti([(p[1]+line[i-1][1])/2,(p[0]+line[i-1][0])/2],s.c))hits++;}});var ok=hits>=3;s.ok=ok;hh+='<div style="display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-bottom:1px solid #eef2f5"><span><b>'+E(lat(s.n))+'</b><div class="tm-mut">Me\'yor: oyiga '+(s.t||'—')+' qatnov · kamida '+(s.st||'—')+' to\'xtash · '+(s.mv?(s.mv>=300?Math.round(s.mv/60):s.mv):'—')+' daq</div></span>'+(ok?'<span class="tm-pill ok">✅ Kirilgan</span>':'<span class="tm-pill no">❌ Kirilmagan</span>')+'</div>';});
  $('tmHud').innerHTML=hh||'<span class="tm-mut">Bu MFY hududlarga bo\'linmagan (Toza Makonda «Mahalla hududlari» yo\'q).</span>';
  if(S.map&&mine.length)S.hudLayer.eachLayer(function(l){var s=mine.find(function(x){return x.id===l.__sid;});if(s)l.setStyle({color:'#fff',weight:1.5,fillColor:s.ok?'#43a047':'#e53935',fillOpacity:s.ok?.45:.3});});
  streets(mid,geo,pts);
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
 var g={};lines.forEach(function(L){for(var i=1;i<L.length;i++){var a=L[i-1],b=L[i];if(distM(a,b)>400)continue;var x0=Math.floor(Math.min(a[0],b[0])/0.0004),x1=Math.floor(Math.max(a[0],b[0])/0.0004),y0=Math.floor(Math.min(a[1],b[1])/0.0003),y1=Math.floor(Math.max(a[1],b[1])/0.0003);for(var x=x0;x<=x1;x++)for(var y=y0;y<=y1;y++)(g[x+':'+y]=g[x+':'+y]||[]).push([a,b]);}if(L.length===1){var k=Math.floor(L[0][0]/0.0004)+':'+Math.floor(L[0][1]/0.0003);(g[k]=g[k]||[]).push([L[0],L[0]]);}});return g;}
function near(p,g){var cx=Math.floor(p[0]/0.0004),cy=Math.floor(p[1]/0.0003);for(var i=-1;i<=1;i++)for(var j=-1;j<=1;j++){var a=g[(cx+i)+':'+(cy+j)];if(a)for(var k=0;k<a.length;k++)if(segD(p,a[k][0],a[k][1])<25)return true;}return false;}
function cover(line,g){var n=0,h=0;for(var i=1;i<line.length;i++){var a=line[i-1],b=line[i],L=distM(a,b),k=Math.max(1,Math.round(L/20));for(var j=(i===1?0:1);j<=k;j++){var p=[a[0]+(b[0]-a[0])*j/k,a[1]+(b[1]-a[1])*j/k];n++;if(near(p,g))h++;}}return [n,h];}
function coverIn(line,g,mp){ /* faqat MFY ichidagi qism: [nuqtalar, o'tilgan nuqtalar], har nuqta ~20 m */
 var n=0,h=0;for(var i=1;i<line.length;i++){var a=line[i-1],b=line[i],k=Math.max(1,Math.round(distM(a,b)/20));for(var j=(i===1?0:1);j<=k;j++){var p=[a[0]+(b[0]-a[0])*j/k,a[1]+(b[1]-a[1])*j/k];if(mp&&!inMulti(p,mp))continue;n++;if(near(p,g))h++;}}return [n,h];}
async function streets(mid,geo,tracks){
 var box=$('tmSt');var st={items:[]};try{st=await ck('st'+mid,function(){return api('/tm/streets?mid='+mid);});}catch(e){st={items:[],err:e.message};}
 var names={};(st.items||[]).forEach(function(s){var k=stKey(s.n);if(!k)return;(names[k]=names[k]||{k:k,n:[],ids:[]}).n.push(s.n);names[k].ids.push(s.id);});
 var list=Object.keys(names).map(function(k){return names[k];});
 var mp=geo&&geo.c,ways=[];try{if(mp)ways=await osmWays(mp);}catch(e){ways=null;}
 var idx=grid(tracks.map(function(line){return line.map(function(p){return [p[1],p[0]];});}));
 /* 1) MFY ichidagi barcha yo'llar (nomli va nomsiz) — nom topilmasa ham ishonchli ko'rsatkich */
 var tot=[0,0];(ways||[]).forEach(function(w){var c=coverIn(w.g,idx,mp);w.cn=c[0];w.ch=c[1];w.hit=c[0]&&c[1]/c[0]>=0.3;tot[0]+=c[0];tot[1]+=c[1];});
 /* 2) Toza Makon ko'chalari nomi bo'yicha */
 list.forEach(function(s){s.ways=[];s.hit=false;s.m=0;s.sm=0;s.sh=0;(ways||[]).forEach(function(w){var wk=stKey(w.name);if(wk&&(wk===s.k||(wk.length>4&&s.k.length>4&&(wk.indexOf(s.k)===0||s.k.indexOf(wk)===0))))s.ways.push(w);});
  s.ways.forEach(function(w){s.sm+=w.cn;s.sh+=w.ch;s.m+=w.cn*20;});s.cov=s.sm?Math.round(s.sh*100/s.sm):0;s.hit=s.cov>=30;});
 S.streets=list;
 if(S.map&&S.stLayer){S.stLayer.clearLayers();(ways||[]).forEach(function(w){if(!w.cn)return;L.polyline(w.g.map(function(p){return [p[1],p[0]];}),{color:w.hit?'#ff9800':'#ffffff',weight:w.hit?4:(w.name?2.2:1.4),opacity:w.hit?.95:.75,dashArray:w.hit?null:'4 4'}).bindTooltip((w.name?lat(w.name):'nomsiz yo\'l')+(w.hit?' — o\'tilgan':' — o\'tilmagan')).addTo(S.stLayer);});if(S.trkLayer)S.trkLayer.eachLayer(function(l){if(l.bringToFront)l.bringToFront();});}
 var km=function(n){return (n*20/1000).toFixed(1).replace('.',',');};
 var head=ways===null?'<div class="tm-pill w" style="white-space:normal">OpenStreetMap xarita serveri hozir javob bermadi — ko\'chalarni aniqlab bo\'lmadi. Birozdan keyin MFY ni qayta oching.</div>'
  :(tot[0]?'<div style="margin-bottom:8px;font-size:14px">🛣 <b>MFY ichidagi barcha yo\'llar: '+km(tot[0])+' km</b>, mashina o\'tgani <b style="color:#2e7d32">'+km(tot[1])+' km</b> — <b>'+Math.round(tot[1]*100/tot[0])+'%</b></div>':'<div class="tm-mut">OpenStreetMap xaritasida bu MFY ichida yo\'l chizilmagan.</div>');
 var fl='all';var draw=function(){
  if(!list.length){box.innerHTML=head+'<div class="tm-mut" style="margin-top:6px">Toza Makon\'da bu MFY ga ko\'cha ro\'yxati biriktirilmagan.'+(st.err?' ('+E(st.err)+')':'')+'</div>';return;}
  var a=list.filter(function(s){return fl==='all'||(fl==='yes'?s.hit:(!s.hit));}).sort(function(x,y){return (x.hit-y.hit)||((!x.ways.length)-(!y.ways.length))||lat(x.n[0]).localeCompare(lat(y.n[0]));});
  var found=list.filter(function(s){return s.ways.length;}).length,hit=list.filter(function(s){return s.hit;}).length;
  var h=head+'<div style="margin:8px 0"><b>Toza Makon ko\'chalari: '+list.length+'</b> ta · xaritada nomi topildi <b>'+found+'</b> · o\'tilgan <b style="color:#2e7d32">'+hit+'</b> · o\'tilmagan <b style="color:#c62828">'+(found-hit)+'</b>'+(list.length-found?' · nomi topilmadi <b>'+(list.length-found)+'</b>':'')+'</div><table class="tm-t"><thead><tr><th>#</th><th>Ko\'cha (Toza Makon)</th><th>Xaritada</th><th>Holat</th></tr></thead><tbody>';
  a.forEach(function(s,i){h+='<tr><td class="tm-mut">'+(i+1)+'</td><td><b>'+E(lat(s.n[0]))+'</b>'+(s.n.length>1?'<div class="tm-mut">'+s.n.slice(1,4).map(function(x){return E(lat(x));}).join(', ')+'</div>':'')+'</td><td>'+(s.ways.length?'<span class="tm-pill n">'+Math.round(s.m)+' m</span>':'<span class="tm-pill w" title="Bu nom OpenStreetMap xaritasida yo\'q">nomi xaritada yo\'q</span>')+'</td><td>'+(s.hit?'<span class="tm-pill ok">✅ O\'tilgan · '+s.cov+'%</span>':(s.ways.length?'<span class="tm-pill no">❌ O\'tilmagan'+(s.cov?' · '+s.cov+'%':'')+'</span>':'<span class="tm-pill n">alohida aniqlab bo\'lmaydi</span>'))+'</td></tr>';});
  box.innerHTML=h+'</tbody></table><div class="tm-mut" style="margin-top:6px">Ko\'chalar OpenStreetMap xaritasi bo\'yicha tekshiriladi: ko\'cha uzunligining kamida 30% ida mashina GPS yo\'li 25 m ichida bo\'lsa «o\'tilgan». «Nomi xaritada yo\'q» — Toza Makon\'dagi ko\'cha nomi OpenStreetMap\'da yozilmagan (qishloq ko\'chalari ko\'pincha nomsiz); bunday MFY da yuqoridagi «barcha yo\'llar» ko\'rsatkichiga va xaritaga qarang: to\'q sariq — o\'tilgan yo\'l, oq uzuq chiziq — o\'tilmagan.</div>';};
 $('tmStF').onclick=function(e){var b=e.target.closest('button');if(!b)return;fl=b.dataset.f;[].forEach.call(this.children,function(x){x.classList.toggle('on',x===b);});draw();};draw();}
async function osmWays(mp){
 var xs=[],ys=[];mp.forEach(function(poly){poly[0].forEach(function(p){xs.push(p[0]);ys.push(p[1]);});});
 var pad=0.0015,bb=[Math.min.apply(null,ys)-pad,Math.min.apply(null,xs)-pad,Math.max.apply(null,ys)+pad,Math.max.apply(null,xs)+pad].map(function(v){return v.toFixed(5);}).join(',');
 if(DEMO())return window.__tmDemoOsm(bb);
 var q='[out:json][timeout:25];way["highway"~"^(primary|secondary|tertiary|unclassified|residential|living_street|service|track|road|primary_link|secondary_link|tertiary_link)$"]('+bb+');out geom;',els=null;
 /* OpenStreetMap: bir nechta Overpass serveri, hammasi band bo'lsa — OSM asosiy API (kichik hudud uchun) */
 var EP=['https://overpass-api.de/api/interpreter','https://overpass.kumi.systems/api/interpreter','https://overpass.private.coffee/api/interpreter'];
 for(var i=0;i<EP.length&&!els;i++){try{var ac=new AbortController(),tm=setTimeout(function(){ac.abort();},20000);var r=await fetch(EP[i],{method:'POST',signal:ac.signal,body:'data='+encodeURIComponent(q),headers:{'Content-Type':'application/x-www-form-urlencoded'}});clearTimeout(tm);if(r.ok){var j=JSON.parse(await r.text());els=(j.elements||[]).filter(function(w){return w.geometry&&w.tags;});}}catch(e){}}
 if(!els){var p=bb.split(',').map(Number);if((p[2]-p[0])*(p[3]-p[1])<0.004){var r2=await fetch('https://api.openstreetmap.org/api/0.6/map.json?bbox='+[p[1],p[0],p[3],p[2]].join(','));if(!r2.ok)throw new Error('OSM '+r2.status);var j2=await r2.json(),N={};j2.elements.forEach(function(e){if(e.type==='node')N[e.id]=e;});els=j2.elements.filter(function(e){return e.type==='way'&&e.tags&&/^(primary|secondary|tertiary|unclassified|residential|living_street|service|track|road)/.test(e.tags.highway||'');}).map(function(e){return {tags:e.tags,geometry:e.nodes.map(function(n){return N[n];}).filter(Boolean).map(function(n){return {lon:n.lon,lat:n.lat};})};});}else throw new Error('OSM band');}
 return els.map(function(w){var g=w.geometry.map(function(p){return [p.lon,p.lat];});var len=0;for(var i=1;i<g.length;i++)len+=distM(g[i-1],g[i]);var inside=g.some(function(p,i){return inMulti(p,mp)||(i>0&&inMulti([(p[0]+g[i-1][0])/2,(p[1]+g[i-1][1])/2],mp));});return {name:w.tags['name:uz']||w.tags.name||w.tags['name:ru']||'',g:g,len:len,inside:inside};}).filter(function(w){return w.inside;});}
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
 var a1=[['Tozamakon — kunlik nazorat',day],[],['Tuman / shahar','DXSH','Reja MFY','Borildi','Borilmadi','Bajarilish %','Texnika (reja)','Ishga chiqdi','Chiqmadi']];
 ms.forEach(function(m){m.dx.forEach(function(o){var cs=Object.keys(o.cars).length;a1.push([m.name,lat(o.name),o.plan,o.done,o.plan-o.done,pct(o.done,o.plan),cs,o.went,cs-o.went]);});});
 XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(a1),'Xulosa');
 var a2=[['Tuman','DXSH','MFY','Rejadagi texnika','Rusumi','Holat','Kim kirdi','Kirish','Chiqish']];
 ms.forEach(function(m){m.rows.forEach(function(r){var who=r.vis?Array.from(new Set(r.vis.map(function(v){return car(v[1]).plate;}))).join(', '):(r.cnt?r.cnt+' ta kirish':'');a2.push([m.name,lat(r.coName),mfy(r.name),r.plan.map(function(c){return c.plate;}).join(', '),r.plan.map(rus).join(', '),r.done?'Borildi':'Borilmadi',who,hm(r.first),hm(r.last)]);});});
 XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(a2),'Mahallalar');
 var a3=[['Tuman','DXSH','Raqami','Rusumi','Ishga chiqdi','Reja MFY','Bordi','Bormagan MFY','Birinchi','Oxirgi','km']];
 ms.forEach(function(m){var nm={};m.rows.forEach(function(r){nm[r.id]=mfy(r.name);});m.cars.filter(function(c){return c.plan.length;}).forEach(function(c){a3.push([m.name,lat(c.coName),c.plate,rus(c),c.went?'Ha':'Yo\'q',c.plan.length,c.done.length,c.miss.map(function(x){return nm[x]||x;}).join(', '),hm(c.first),hm(c.last),Math.round(c.km||0)]);});});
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
  +'<label style="display:block;margin:8px 0"><input type="checkbox" id="tmTgG" checked> Tuman guruhi'+(reg?'lari':'')+'ga — «🗺 Tozamakon» mavzusiga (batafsil jadval)</label>'
  +'<label style="display:block;margin:8px 0"><input type="checkbox" id="tmTgO" checked> Menga — bot chatiga (boshqa hisobotlar keladigan joy)'+(reg?': viloyat yakuni':': tuman jadvali')+'</label>'
  +'<div class="tm-mut" style="margin-top:8px">Bir kun uchun guruhga bir marta tushadi; qayta yuborilmaydi.</div><div id="tmTgR" style="margin-top:10px;font-weight:700"></div>',
  [['📣 Yuborish','p',async function(o,btn){
   var g=$('tmTgG').checked,ow=$('tmTgO').checked,out=$('tmTgR');if(!g&&!ow){out.textContent='Hech narsa tanlanmagan';return;}
   var ms0=reg?regModels():[distModel(S.did)].filter(Boolean),pl0=0,dn0=0,wn0=0;ms0.forEach(function(m){pl0+=m.plan;dn0+=m.done;wn0+=m.went;});if(pl0&&!dn0&&!wn0){out.textContent='⚠ Bu kun uchun kirishlar ham, ishga chiqqanlik ham 0 — maʼlumot hali tayyor emas. Yuborilmadi.';return;}
   btn.disabled=true;var dids=reg?(S.meta.districts||[]).map(function(d){return d.id;}):[S.did],ok=0,bad=[];
   for(var i=0;i<dids.length;i++){out.textContent='⏳ '+(i+1)+'/'+dids.length;try{var r=await api('/tm/tg',{method:'POST',body:{did:dids[i],date:S.date,grp:g,own:!reg&&ow}});if(r.sent)ok++;if(r.info)bad.push(r.info);}catch(e){bad.push(hint(e.message));}}
   var own='';if(reg&&ow){try{var s2=await api('/tm/sum',{method:'POST',body:{date:S.date}});own=s2.sent?' · viloyat yakuni sizga yuborildi':' · '+(s2.info||'');}catch(e){own=' · '+hint(e.message);}}
   out.innerHTML=(g?'Guruhlarga: '+ok+' ta':'')+E(own)+(bad.length?'<div class="tm-mut" style="font-weight:600;margin-top:6px">'+bad.map(E).join('<br>')+'</div>':'');btn.disabled=false;}]]);}
async function settings(){
 if(!owner()){msg('Sozlamalar faqat administrator uchun','err');return;}
 var c;try{c=(await api('/tm/cfg')).cfg||{};}catch(e){msg('❌ '+E(hint(e.message)),'err');return;}
 modal('⚙ Tozamakon sozlamalari','<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><button class="tm-b p" id="tmTst">🔌 Ulanishni tekshirish</button><span id="tmTstR" class="tm-mut"></span></div><div id="tmTstL" style="margin:8px 0 14px"></div>'
  +'<div style="border-top:1px solid #eef2f5;padding-top:12px"><b>Har kuni avtomatik (kechagi kun)</b>'
  +'<label style="display:block;margin:8px 0"><input type="checkbox" id="tmCOn"'+(c.on?' checked':'')+'> Yoqilgan — vaqti (Toshkent): <input type="time" id="tmCT" value="'+p2(c.h==null?1:c.h)+':'+p2(c.m||0)+'" step="300"></label>'
  +'<label style="display:block;margin:6px 0 6px 22px"><input type="checkbox" id="tmCG"'+(c.grp!==false?' checked':'')+'> tuman guruhlariga («🗺 Tozamakon» mavzusi)</label>'
  +'<label style="display:block;margin:6px 0 6px 22px"><input type="checkbox" id="tmCO"'+(c.own!==false?' checked':'')+'> menga — bot chatiga: viloyat yakuni</label>'
  +'<div class="tm-mut">Tumanlar 5 daqiqada bittadan yuboriladi (16 tuman ~1,5 soat), oxirida viloyat yakuni. Ulanishda xato bo\'lsa, bot sizga kuniga bir marta xabar beradi.</div></div><div id="tmCR" style="margin-top:10px;font-weight:700"></div>',
  [['💾 Saqlash','p',async function(o,btn){var t=($('tmCT').value||'01:00').split(':');btn.disabled=true;try{var r=await api('/tm/cfg',{method:'POST',body:{on:$('tmCOn').checked,h:+t[0],m:+t[1],grp:$('tmCG').checked,own:$('tmCO').checked}});$('tmCR').textContent=r.cfg.on?'✅ Saqlandi: har kuni '+p2(r.cfg.h)+':'+p2(r.cfg.m):'✅ Saqlandi: avtomatik yuborish o\'chiq';}catch(e){$('tmCR').textContent='❌ '+hint(e.message);}btn.disabled=false;}]]);
 $('tmTst').onclick=async function(){var b=this;b.disabled=true;$('tmTstR').textContent='⏳ tekshirilmoqda…';$('tmTstL').innerHTML='';
  try{var r=await api('/tm/test');$('tmTstR').innerHTML='<b style="color:#2e7d32">✅ Toza Makon ulangan</b> · '+r.districts+' tuman · '+r.ms+' ms';
   $('tmTstL').innerHTML='<table class="tm-t"><thead><tr><th>Tuman / shahar</th><th>Telegram guruhi</th></tr></thead><tbody>'+(r.groups||[]).map(function(g){return '<tr><td>'+E(g.name)+'</td><td>'+(g.grp?'✅ '+E(g.grp):'<span class="tm-mut">ulanmagan</span>')+'</td></tr>';}).join('')+'</tbody></table>';}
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
setInterval(function(){try{mount();fab();}catch(e){}},2500);try{mount();fab();}catch(e){}
})();
