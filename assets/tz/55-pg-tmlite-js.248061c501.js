/* v8.27: Tozamakon — YENGIL YUKLOVCHI (≈15 KB). Katta modul (≈200 KB) dastur ochilganda yuklanmaydi:
   faqat «🗺 Tozamakon» bosilganda, qidiruvdan tanlanganda yoki havola (?tmroute / ?tmoy) bilan kirilganda.
   Shu fayl: menyu tugmasi, bosh sahifadagi «Kechagi holat» paneli (keshdan darhol, keyin yangilanadi),
   umumiy qidiruv qatori (MFY, tuman, mashina, hisob raqami, bo'lim), telefonda pastki menyuni sozlash,
   Tozamakon oynalari uchun qorong'i rejim. */
(function(){
'use strict';
if(window.__tmLite)return;window.__tmLite=1;
var FULL='/assets/tz/56-pg-tozamakon-js.33a0d4076e.js';
function $(i){return document.getElementById(i);}
function E(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function LS(k,v){try{if(v===undefined){var x=localStorage.getItem(k);return x?JSON.parse(x):null;}if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,JSON.stringify(v));}catch(e){return null;}}
function WK(){try{var u=(typeof DB!=='undefined'&&DB&&DB.meta&&DB.meta.tgUrl)||localStorage.getItem('pgWorker')||'https://direksiyapoligonbot.rumaysoyim.workers.dev';return String(u).trim().replace(/\/$/,'');}catch(e){return 'https://direksiyapoligonbot.rumaysoyim.workers.dev';}}
async function api(p){if(typeof window.__tmDemoApi==='function')return window.__tmDemoApi(p);var t=await window.__fbToken();var r=await fetch(WK()+p,{headers:{Authorization:'Bearer '+t}});var j={};try{j=await r.json();}catch(e){}if(!r.ok||j.ok===false){var er=new Error(j.error||('HTTP '+r.status));er.st=r.status;throw er;}return j;}
var CY={'а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','ё':'yo','ж':'j','з':'z','и':'i','й':'y','к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','х':'x','ц':'s','ч':'ch','ш':'sh','щ':'sh','ъ':'','ы':'i','ь':'','э':'e','ю':'yu','я':'ya','ў':'o','қ':'q','ғ':'g','ҳ':'h'};
function lat(s){s=String(s==null?'':s);if(!/[а-яёўқғҳ]/i.test(s))return s;return s.replace(/[а-яёўқғҳ]/gi,function(c){var lo=c.toLowerCase(),r=CY[lo];if(r==null)return c;return c===lo?r:r.charAt(0).toUpperCase()+r.slice(1);});}
function nrm(s){return lat(String(s||'')).toLowerCase().replace(/[öôóò]/g,'o').replace(/[üûú]/g,'u').replace(/ş/g,'sh').replace(/ç/g,'ch').replace(/ğ/g,'g').replace(/[ʻʼ'`’‘´]/g,'').replace(/\b(mfy|mahallasi|mahalla|mfi|tumani|tuman|shahri|shahar)\b/g,' ').replace(/kh/g,'x').replace(/h/g,'x').replace(/q/g,'k').replace(/[^a-z0-9]+/g,' ').replace(/([a-z])\1+/g,'$1').replace(/\s+/g,' ').trim();}
function mfy(s){return lat(String(s||'').replace(/\s+/g,' ').trim()).replace(/\bМФЙ\b|\bMFY\b/gi,'MFY');}
function dmy(d){return d?d.slice(8,10)+'.'+d.slice(5,7)+'.'+d.slice(0,4):'';}

/* ---------- katta modulni yuklash ---------- */
var loading=null;
function full(){if(window.__tmOpen)return Promise.resolve();if(loading)return loading;
 loading=new Promise(function(ok,no){var s=document.createElement('script');s.src=FULL;s.id='pg-tozamakon-js';s.onload=function(){window.__tmOpen?ok():setTimeout(ok,50);};s.onerror=function(){loading=null;no(new Error('Tozamakon yuklanmadi — internetni tekshiring'));};document.head.appendChild(s);});return loading;}
function toast(t){var x=$('tmLT');if(!t){if(x)x.remove();return;}if(!x){x=document.createElement('div');x.id='tmLT';document.body.appendChild(x);}x.textContent=t;}
function run(fn){try{localStorage.setItem('tmUsed','1');}catch(e){}if(window.__tmOpen){fn();return;}toast('⏳ Tozamakon ochilmoqda…');full().then(function(){toast('');fn();}).catch(function(e){toast('⚠ '+e.message);setTimeout(function(){toast('');},4000);});}
function openTm(){run(function(){window.__tmOpen();});}
window.__tmLiteOpen=openTm;
if(/[?#&](tmroute|tmoy)=/.test(String(location.search)+String(location.hash)))full().catch(function(){});   /* bot havolasi — darhol */
window.addEventListener('hashchange',function(){if(/[?#&](tmroute|tmoy)=/.test(location.hash))full().catch(function(){});});

/* ---------- uslub (yorug' + qorong'i) ---------- */
var css='#tmLT{position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:6000;background:#0b5d45;color:#fff;padding:9px 16px;border-radius:20px;font:700 13px system-ui;box-shadow:0 6px 20px rgba(0,0,0,.25)}'
+'.tmS{position:relative;margin:10px 12px 4px;z-index:40}.tmS input{width:100%!important;box-sizing:border-box;border:1px solid #cfdbe4!important;border-radius:14px!important;padding:12px 14px 12px 40px!important;text-align:left!important;font:600 15px system-ui,sans-serif!important;-webkit-text-fill-color:#13212d;background:#fff url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2718%27 height=%2718%27 fill=%27none%27 stroke=%27%236b7c8a%27 stroke-width=%272.2%27%3E%3Ccircle cx=%278%27 cy=%278%27 r=%276%27/%3E%3Cpath d=%27m13 13 4 4%27/%3E%3C/svg%3E") 13px 50%/18px no-repeat!important;color:#13212d!important;box-shadow:0 2px 10px rgba(19,33,45,.06);outline:0}.tmS input:focus{border-color:#0b5d45;box-shadow:0 0 0 3px rgba(11,93,69,.15)}'
+'.tmS-i{position:absolute;left:13px;top:50%;transform:translateY(-50%);font-size:15px;opacity:.65;pointer-events:none;z-index:1}.tmS input::placeholder{text-align:left!important;color:#7b8b98!important;-webkit-text-fill-color:#7b8b98!important;opacity:1}.tmS-r{position:absolute;left:0;right:0;top:calc(100% + 4px);background:#fff;border:1px solid #dbe4ea;border-radius:14px;box-shadow:0 14px 40px rgba(19,33,45,.18);max-height:60vh;overflow:auto;display:none}.tmS-r.on{display:block}.tmS-r a{display:flex;gap:10px;align-items:center;padding:11px 14px;color:#13212d!important;-webkit-text-fill-color:#13212d;text-decoration:none;border-top:1px solid #f0f3f6;cursor:pointer;font:600 14px system-ui}.tmS-r a:first-child{border-top:0}.tmS-r a:hover,.tmS-r a.k{background:#eef6f2}.tmS-r a small{margin-left:auto;color:#6b7c8a;font-weight:500;font-size:12px;text-align:right}.tmS-r .e{padding:12px 14px;color:#6b7c8a;font:500 13px system-ui}'
+'.tmS.d{margin:0 0 0 auto;flex:0 1 360px;min-width:240px}.tmS.d input{padding-top:9px!important;padding-bottom:9px!important;font-size:14px!important}#tmGSD{display:none}@media(min-width:901px){#tmGSD{display:block}#tmGSM{display:none}}'
+'.tmH{margin:10px 12px;background:#fff;border:1px solid #e1e9ef;border-radius:20px;padding:14px;box-shadow:0 6px 22px rgba(19,33,45,.07);color:#13212d;font-family:system-ui,sans-serif}.tmH.d{margin:0 0 16px}'
+'.tmH-h{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:10px}.tmH-h b{font-size:15px;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tmH-h .n{color:#8a5a00;font-size:12px;width:100%}.tmH-h button{margin-left:auto;border:0;background:#0b5d45;color:#fff;border-radius:12px;padding:8px 14px;font:700 13px system-ui;cursor:pointer}'
+'.tmH-g{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}@media(max-width:900px){.tmH-g{grid-template-columns:1fr 1fr}.tmH-g .big{grid-column:1/-1}}'
+'.tmH-c{border-radius:16px;padding:12px 14px;background:#f4f7f9;cursor:pointer;min-width:0}.tmH-c small{display:block;font:700 12.5px system-ui;color:#5d6d7a;margin-bottom:4px}'
+'.tmH-c.big{display:flex;align-items:center;gap:14px}.tmH-c.big,.tmH-c.big *{color:#fff!important;-webkit-text-fill-color:#fff!important}.tmH-c.big small{opacity:.85}.tmH-c.big>b{font:800 46px/1 system-ui;letter-spacing:-.02em}.tmH-c.big span{font:600 13px/1.35 system-ui}'
+'.tmH-c.g{background:linear-gradient(135deg,#1f9d55,#0b6b3c)}.tmH-c.y{background:linear-gradient(135deg,#e2a400,#b97800)}.tmH-c.r{background:linear-gradient(135deg,#e5484d,#b42318)}'
+'.tmH-c ol{margin:0;padding:0;list-style:none}.tmH-c li{display:flex;justify-content:space-between;gap:8px;padding:4px 0;font:600 13.5px system-ui;border-top:1px dashed #dde5eb}.tmH-c li:first-child{border-top:0}.tmH-c li span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tmH-c li b{font-weight:800}'
+'.tmH-m{display:flex;align-items:baseline;gap:6px;font:600 13px system-ui;padding:2px 0}.tmH-m b{font:800 24px/1.1 system-ui;min-width:34px}'
+'.tmc-g{color:#14803c!important;-webkit-text-fill-color:#14803c}.tmc-y{color:#a36a00!important;-webkit-text-fill-color:#a36a00}.tmc-r{color:#c62828!important;-webkit-text-fill-color:#c62828}.tmH,.tmH-c:not(.big) span,.tmH-m{-webkit-text-fill-color:currentColor}.tmH .sk{color:#6b7c8a;font:500 13px system-ui;padding:6px 2px}'
+'.tmB{position:fixed;inset:0;z-index:5700;background:rgba(10,20,28,.5);display:flex;align-items:flex-end;justify-content:center}.tmB>div{background:#fff;color:#13212d;width:min(520px,100%);border-radius:20px 20px 0 0;padding:16px 16px 22px;max-height:80vh;overflow:auto;font:14px system-ui}.tmB h3{margin:0 0 4px;font-size:17px}.tmB label{display:flex;gap:10px;align-items:center;padding:9px 4px;border-top:1px solid #eef2f5;font-weight:600}.tmB .f{display:flex;gap:8px;justify-content:flex-end;margin-top:12px}.tmB button{border:0;border-radius:12px;padding:10px 16px;font:700 14px system-ui;background:#eef2f5;color:#13212d}.tmB button.p{background:#0b5d45;color:#fff}'
+'.tmBe{display:block;margin:14px auto 4px;border:1px dashed #b9c8d3;background:transparent;color:#47606f;border-radius:12px;padding:9px 14px;font:600 13px system-ui}'
/* qorong'i rejim (dasturdagi 🌙 tugmasi: html[data-theme=dark]) */
+'html[data-theme=dark] .tmS input{background-color:#132238!important;border-color:#2a3d57!important;color:#e6eef8!important;-webkit-text-fill-color:#e6eef8}html[data-theme=dark] .tmS-r{background:#132238;border-color:#2a3d57}html[data-theme=dark] .tmS-r a{color:#e6eef8!important;-webkit-text-fill-color:#e6eef8;border-color:#1d2f47}html[data-theme=dark] .tmS-r a:hover,html[data-theme=dark] .tmS-r a.k{background:#1b3150}'
+'html[data-theme=dark] .tmH{background:#0f1b2e;border-color:#22344d;color:#e6eef8;box-shadow:none}html[data-theme=dark] .tmH-c:not(.big){background:#17263d}html[data-theme=dark] .tmH-c small{color:#9fb2c6}html[data-theme=dark] .tmH-c li{border-color:#2a3d57}html[data-theme=dark] .tmc-g{color:#4ade80!important;-webkit-text-fill-color:#4ade80}html[data-theme=dark] .tmc-y{color:#fbbf24!important;-webkit-text-fill-color:#fbbf24}html[data-theme=dark] .tmc-r{color:#f87171!important;-webkit-text-fill-color:#f87171}'
+'html[data-theme=dark] .tmB>div{background:#132238;color:#e6eef8}html[data-theme=dark] .tmB label{border-color:#22344d}html[data-theme=dark] .tmB button{background:#1d2f47;color:#e6eef8}html[data-theme=dark] .tmB button.p{background:#16a36b}'
/* Tozamakon oynasi qorong'i rejimda: ranglar teskari (xarita, rasm, grafik o'z rangida qoladi) */
+'html[data-theme=dark] #tmBox>.tm-in,html[data-theme=dark] #tmDr>.tm-drw,html[data-theme=dark] body>.tm-ov{filter:invert(.9) hue-rotate(180deg)}html[data-theme=dark] #tmBox{background:#0d1626!important}html[data-theme=dark] #tmBox .tm-hd,html[data-theme=dark] #tmDr .tm-drh{filter:invert(1) hue-rotate(180deg)}html[data-theme=dark] #tmBox img,html[data-theme=dark] #tmBox canvas,html[data-theme=dark] #tmBox .leaflet-container,html[data-theme=dark] body>.tm-ov img,html[data-theme=dark] body>.tm-ov .leaflet-container{filter:invert(1) hue-rotate(180deg)}';
function style(){if($('tmLiteCss'))return;var s=document.createElement('style');s.id='tmLiteCss';s.textContent=css;(document.head||document.documentElement).appendChild(s);}
style();

/* ---------- menyu tugmasi (avvalgidek) ---------- */
function mount(){
 var nav=document.querySelector('nav.tabs');if(!nav)return;var b=$('tmNav');
 if(!b){b=document.createElement('div');b.className='tab tm-nav';b.id='tmNav';b.innerHTML='🗺 Tozamakon';b.title='Toza Makon: reja va GPS bo\'yicha MFY / ko\'cha nazorati';b.onclick=function(e){e.stopPropagation();e.preventDefault();openTm();};}
 var box=nav.querySelector('.pm-main'),more=nav.querySelector('details.pm-more');
 if(box){if(b.parentNode!==box)box.appendChild(b);}else if(!b.parentNode){if(more)nav.insertBefore(b,more);else nav.appendChild(b);}}
function fab(){
 var g=document.querySelector('#mHome .mh-grid'),t=$('tmTile'),f=$('tmFab');
 if(g){if(f)f.remove();if(!t){t=document.createElement('button');t.className='mh-tile';t.id='tmTile';t.type='button';t.innerHTML='<i>🗺</i><span>Tozamakon</span>';t.onclick=function(e){e.stopPropagation();openTm();};var out=g.querySelector('.mh-tile.sm');g.insertBefore(t,out||null);}return;}
 if(f||!window.matchMedia('(max-width:800px)').matches)return;f=document.createElement('button');f.id='tmFab';f.textContent='🗺 Tozamakon';f.style.cssText='position:fixed;right:12px;bottom:76px;z-index:900;background:#0b5d45;color:#fff;border:0;border-radius:24px;padding:10px 14px;font:700 13px system-ui;box-shadow:0 4px 14px rgba(0,0,0,.25)';f.onclick=openTm;document.body.appendChild(f);}

/* ---------- umumiy qidiruv qatori ---------- */
var META=LS('tmMetaL'),metaBusy=false;
async function meta(){if(META&&Date.now()-META.at<7*86400e3)return META;if(metaBusy||typeof window.__fbToken!=='function'&&typeof window.__tmDemoApi!=='function')return META;metaBusy=true;
 try{var j=await api('/tm/meta');META={at:Date.now(),d:(j.districts||[]).map(function(d){return [d.id,lat(d.name),(d.mh||[]).map(function(m){return [m[0],mfy(m[1])];})];})};LS('tmMetaL',META);}catch(e){}metaBusy=false;return META;}
function secs(){var out=[],seen={};[].forEach.call(document.querySelectorAll('nav.tabs .tab[data-t]'),function(t){var n=(t.innerText||'').replace(/\s+/g,' ').trim();if(n&&!seen[n]){seen[n]=1;out.push([n,t]);}});
 [].forEach.call(document.querySelectorAll('#mHome .mh-tile[data-go]'),function(t){var n=((t.querySelector('span')||t).innerText||'').replace(/\s+/g,' ').trim();if(n&&!seen[n]){seen[n]=1;out.push([n,t]);}});return out;}
function results(q){
 var raw=q.trim(),out=[];if(!raw)return out;var dg=raw.replace(/[\s-]/g,''),n=nrm(raw);
 if(/^\d{6,16}$/.test(dg))out.push({i:'🧾',t:'Abonent: '+dg,s:'hisob raqami yoki Toza Makon ID',f:function(){run(function(){window.__tmAbQ(dg);});}});
 var plate=/\d{2}\s?[a-z]?\s?\d{3}\s?[a-z]{1,3}|\d{2}\s?[a-z]{2}\s?\d{3}|^\d{3}\s?[a-z]{2,3}$/i.test(raw);
 if(plate)out.push({i:'🚛',t:'Mashina: '+raw.toUpperCase(),s:'Tozamakon — kecha qayerga kirdi',f:function(){run(function(){window.__tmSearch(raw);});}});
 if(n.length>=2&&META){var D=[],M=[];META.d.forEach(function(d){var dn=nrm(d[1]);if(dn.indexOf(n)===0||(' '+dn).indexOf(' '+n)>=0)D.push(d);
   d[2].forEach(function(m){var mn=nrm(m[1]);var sc=mn===n?4:mn.indexOf(n)===0?3:(' '+mn).indexOf(' '+n)>=0?2:mn.indexOf(n)>=0?1:0;if(sc)M.push([sc,d,m]);});});
  D.slice(0,3).forEach(function(d){out.push({i:'📍',t:d[1],s:'tuman / shahar — kechagi holat',f:function(){run(function(){window.__tmGo(d[0],0);});}});});
  M.sort(function(a,b){return b[0]-a[0]||a[2][1].localeCompare(b[2][1]);}).slice(0,8).forEach(function(x){out.push({i:'🏘',t:x[2][1],s:x[1][1],f:function(){run(function(){window.__tmGo(x[1][0],x[2][0]);});}});});}
 if(n.length>=3)secs().filter(function(s){return nrm(s[0]).indexOf(n)>=0;}).slice(0,3).forEach(function(s){out.push({i:'📂',t:s[0],s:'dastur bo\'limi',f:function(){s[1].click();}});});
 if(!/^\d{6,16}$/.test(dg)&&n.length>=2)out.push({i:'🔎',t:'Tozamakon\'da qidirish: «'+raw+'»',s:'MFY, DXSH, mashina',f:function(){run(function(){window.__tmSearch(raw);});}});
 return out;}
function searchBox(id,cls){var w=document.createElement('div');w.className='tmS'+(cls?' '+cls:'');w.id=id;w.innerHTML='<span class="tmS-i">🔎</span><input type="search" autocomplete="off" enterkeyhint="search" placeholder="MFY, mashina yoki hisob raqami…"><div class="tmS-r"></div>';
 var inp=w.querySelector('input'),box=w.querySelector('.tmS-r'),R=[],k=0,tm=0;
 var draw=function(){R=results(inp.value);k=0;if(!inp.value.trim()){box.classList.remove('on');return;}
  box.innerHTML=R.length?R.map(function(r,i){return '<a data-i="'+i+'"'+(i===0?' class="k"':'')+'><span>'+r.i+'</span><span>'+E(r.t)+'</span><small>'+E(r.s)+'</small></a>';}).join(''):'<div class="e">'+(META?'Topilmadi. MFY nomining bir qismini, mashina raqamini yoki hisob raqamini yozing.':'⏳ Ro\'yxat yuklanmoqda…')+'</div>';box.classList.add('on');};
 var pick=function(i){var r=R[i];if(!r)return;box.classList.remove('on');inp.blur();r.f();};
 inp.addEventListener('focus',function(){if(!META)meta().then(function(){if(inp.value)draw();});});
 inp.addEventListener('input',function(){clearTimeout(tm);tm=setTimeout(draw,90);});
 inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();pick(k);}else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();k=(k+(e.key==='ArrowDown'?1:R.length-1))%Math.max(1,R.length);[].forEach.call(box.children,function(a,i){a.classList.toggle('k',i===k);});}else if(e.key==='Escape'){box.classList.remove('on');}});
 box.addEventListener('mousedown',function(e){var a=e.target.closest('a[data-i]');if(a){e.preventDefault();pick(+a.dataset.i);}});
 inp.addEventListener('blur',function(){setTimeout(function(){box.classList.remove('on');},150);});
 return w;}
function mountSearch(){var h=$('mHome');if(h&&!$('tmGSM')){h.insertBefore(searchBox('tmGSM',''),h.firstChild);}
 var tb=document.querySelector('body>.toolbar')||document.querySelector('.toolbar');if(tb&&!$('tmGSD')){tb.appendChild(searchBox('tmGSD','d'));}}

/* ---------- bosh sahifa: kechagi holat (katta rangli kartalar) ---------- */
var HOME=LS('tmHome'),hBusy=false,hOff=false;try{hOff=sessionStorage.getItem('tmHomeOff')==='1';}catch(e){}
var cl=function(p){return p>=85?'g':p>=65?'y':'r';};
function homeHtml(){
 if(!HOME||!HOME.lines||!HOME.lines.length)return '<div class="tmH-h"><b>🗺 Tozamakon · kechagi holat</b><button data-tmo>Ochish ›</button></div><div class="sk">⏳ Toza Makon\'dan kechagi kun natijasi olinmoqda'+(HOME&&HOME.total?' ('+((HOME.lines||[]).length)+' / '+HOME.total+' tuman)':'')+'…</div>';
 var P=0,B=0,no=0,ok=0,pt=0;HOME.lines.forEach(function(l){P+=l[2];B+=l[3];no+=l[5];ok+=l[7];pt+=l[8];});var pc=P?Math.round(B*100/P):0;
 var W=HOME.lines.filter(function(l){return l[2]>0;}).map(function(l){return [l,Math.round(l[3]*100/l[2])];}).sort(function(a,b){return a[1]-b[1]||b[0][2]-a[0][2];}).slice(0,3);
 var d=new Date(HOME.date+'T12:00:00Z'),wd=['yakshanba','dushanba','seshanba','chorshanba','payshanba','juma','shanba'][d.getUTCDay()];
 return '<div class="tmH-h"><b>🗺 Tozamakon · '+dmy(HOME.date).slice(0,5)+', '+wd+'</b><button data-tmo>Ochish ›</button>'+(HOME.note?'<span class="n">⏳ '+E(HOME.note)+'</span>':'')+(HOME.done?'':'<span class="n">⏳ '+HOME.lines.length+' / '+HOME.total+' tuman hisoblandi…</span>')+'</div>'
  +'<div class="tmH-g"><div class="tmH-c big '+(P?cl(pc):'g')+'" data-tmo><b>'+(P?pc+'%':'—')+'</b><span><small>Viloyat bo\'yicha</small>'+(P?'Grafik bo\'yicha '+P+' MFY dan<br><b style="font:800 15px system-ui">'+B+'</b> tasiga kirildi':'Bu kun grafikda reja yo\'q')+'</span></div>'
  +'<div class="tmH-c"><small>⚠ Eng past 3 tuman</small><ol>'+(W.length?W.map(function(x){return '<li data-tmd="'+x[0][0]+'"><span>'+E(lat(x[0][1]))+'</span><b class="tmc-'+cl(x[1])+'">'+x[1]+'%</b></li>';}).join(''):'<li><span>Reja yo\'q</span></li>')+'</ol></div>'
  +'<div class="tmH-c" data-tmo><small>🚛 Mashinalar</small><div class="tmH-m"><b class="tmc-r">'+no+'</b>ishga chiqmadi</div><div class="tmH-m"><b class="tmc-y">'+pt+'</b>chiqdi, MFY qoldi</div><div class="tmH-m"><b class="tmc-g">'+ok+'</b>joyida</div></div></div>';}
function homeDraw(){[$('tmHomeM'),$('tmHomeD')].forEach(function(x){if(x)x.innerHTML=homeHtml();});}
function homeClick(e){var d=e.target.closest('[data-tmd]');if(d){run(function(){window.__tmGo(+d.dataset.tmd,0);});return;}if(e.target.closest('[data-tmo]'))openTm();}
function mountHome(){if(hOff)return;
 var h=$('mHome');if(h&&!$('tmHomeM')){var x=document.createElement('div');x.className='tmH';x.id='tmHomeM';x.onclick=homeClick;var st=h.querySelector('.ts-strip')||$('pmHeroM');if(st&&st.nextSibling)h.insertBefore(x,st.nextSibling);else h.appendChild(x);x.innerHTML=homeHtml();}
 var dx=$('dxBox');if(dx&&!$('tmHomeD')){var y=document.createElement('div');y.className='tmH d';y.id='tmHomeD';y.onclick=homeClick;dx.insertBefore(y,dx.firstChild);y.innerHTML=homeHtml();}}
function loggedIn(){if(typeof window.__tmDemoApi==='function')return true;if(typeof window.__fbToken!=='function')return false;var lo=$('lockOverlay');return !lo||getComputedStyle(lo).display==='none';}
async function homeRefresh(){
 if(hOff||hBusy||!loggedIn())return;var stale=!HOME||!HOME.done||Date.now()-(HOME.at||0)>20*60e3;if(!stale)return;hBusy=true;
 try{for(var i=0;i<8;i++){var j=await api('/tm/home');HOME={at:Date.now(),date:j.date,note:j.note,done:j.done,total:j.total,lines:j.lines};LS('tmHome',HOME);homeDraw();if(j.done)break;await new Promise(function(r){setTimeout(r,800);});}}
 catch(e){if(e.st===401||e.st===403){hOff=true;try{sessionStorage.setItem('tmHomeOff','1');}catch(x){}[$('tmHomeM'),$('tmHomeD')].forEach(function(x){if(x)x.remove();});}}
 hBusy=false;}

/* ---------- telefonda pastki menyu: 4 bo'limni o'zingiz tanlaysiz ---------- */
var BOT=LS('pgBot4');
function tiles(){var o=[['tozamakon','🗺','Tozamakon']];[].forEach.call(document.querySelectorAll('#mHome .mh-tile[data-go]'),function(t){var k=t.getAttribute('data-go'),i=t.querySelector('i'),s=t.querySelector('span');if(!k||k.indexOf('__')===0||o.some(function(x){return x[0]===k;}))return;var SH={daftar:'Daftar',wialon:'Wialon',solishtirish:'Solishtirish',texnika:'Texnika'},nm=((s||t).innerText||k).replace(/\s+/g,' ').trim();o.push([k,(i&&(i.getAttribute('data-emoji')||i.textContent.trim()))||'•',SH[k]||nm,SH[k]||nm.split(' ')[0].slice(0,12)]);});return o;}
function botApply(){var n=$('mBot');if(!n||!BOT||BOT.length!==4)return;var bs=[].filter.call(n.querySelectorAll('button[data-b]'),function(b){return b.dataset.b!=='home'&&b.dataset.b!=='more';});if(bs.length!==4)return;
 var T=tiles();BOT.forEach(function(k,i){var b=bs[i];if(b.dataset.b===k&&b.dataset.tm===k)return;var t=T.find(function(x){return x[0]===k;});if(!t)return;b.dataset.b=k;b.dataset.tm=k;b.innerHTML='<i>'+E(t[1])+'</i>'+E(t[3]||t[2]);});}
function botEdit(){var T=tiles(),cur=BOT||[].map.call(($('mBot')||document).querySelectorAll('button[data-b]'),function(b){return b.dataset.b;}).filter(function(k){return k!=='home'&&k!=='more';});
 var w=document.createElement('div');w.className='tmB';w.innerHTML='<div><h3>✏️ Pastki menyu</h3><div style="color:#6b7c8a;font-size:13px">Eng ko\'p ishlatadigan <b>4 ta</b> bo\'limni belgilang (🏠 Bosh va ☰ Yana doim turadi).</div>'
  +T.map(function(t){return '<label><input type="checkbox" value="'+E(t[0])+'"'+(cur.indexOf(t[0])>=0?' checked':'')+'> '+E(t[1])+' '+E(t[2])+'</label>';}).join('')+'<div class="f"><button data-x>Bekor</button><button data-r>Asliga qaytarish</button><button class="p" data-s>Saqlash</button></div></div>';
 var cb=function(){return [].filter.call(w.querySelectorAll('input'),function(x){return x.checked;});};
 w.addEventListener('change',function(e){var c=cb();if(c.length>4)e.target.checked=false;});
 w.addEventListener('click',function(e){if(e.target===w||e.target.closest('[data-x]')){w.remove();return;}
  if(e.target.closest('[data-r]')){BOT=null;LS('pgBot4',null);w.remove();location.reload();return;}
  if(e.target.closest('[data-s]')){var c=cb().map(function(x){return x.value;});if(c.length!==4){alert('Aynan 4 ta bo\'lim tanlang');return;}BOT=c;LS('pgBot4',c);w.remove();botApply();}});
 document.body.appendChild(w);}
function mountBot(){var n=$('mBot');if(!n)return;botApply();
 if(!n.__tm){n.__tm=1;n.addEventListener('click',function(e){var b=e.target.closest('button[data-b="tozamakon"]');if(b){e.stopPropagation();e.preventDefault();openTm();}},true);
  var lt=0;n.addEventListener('touchstart',function(){lt=setTimeout(function(){lt=0;botEdit();},650);},{passive:true});['touchend','touchmove','touchcancel'].forEach(function(ev){n.addEventListener(ev,function(){if(lt){clearTimeout(lt);lt=0;}},{passive:true});});
  n.addEventListener('contextmenu',function(e){e.preventDefault();botEdit();});}
 var g=document.querySelector('#mHome .mh-grid');if(g&&!$('tmBotE')){var x=document.createElement('button');x.id='tmBotE';x.type='button';x.className='tmBe';x.textContent='✏️ Pastki menyuni sozlash';x.onclick=botEdit;g.parentNode.insertBefore(x,g.nextSibling);}}

/* ---------- ishga tushirish ---------- */
function tick(){[mount,fab,mountSearch,mountHome,mountBot].forEach(function(f){try{f();}catch(e){if(window.__tmDbg)console.log('tmlite',f.name,e);}});try{homeRefresh();}catch(e){}}
function idle(){tick();if(!window.__tmOpen&&localStorage.getItem('tmUsed')==='1'&&(navigator.connection?!navigator.connection.saveData:true)){var l=document.createElement('link');l.rel='prefetch';l.href=FULL;l.as='script';document.head.appendChild(l);}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',tick);else tick();
setInterval(tick,2500);
window.addEventListener('load',function(){setTimeout(idle,6000);});
})();
