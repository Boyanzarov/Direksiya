/* v8.38 (30.12.2026): tuzatish — bo'lim bo'sh ochilardi (panel yashirin kirish sahifasining <main> iga tushib qolgan edi),
   menyudagi «Telegram» tugmasi o'rnidan sakrab yurardi (menyu tartiblovchisi bilan talashardi). Endi doim Wialon'dan keyin turadi. */
/* v8.37 (30.12.2026): «📲 Telegram» — chap menyuda alohida bo'lim.
   Wialon bo'limidagi «Telegram xabarnomalari» paneli (hamma sozlamalari, tugmalari bilan) shu bo'limga ko'chiriladi;
   tepada: asosiy xabarnomalarni bir bosishda yoqish/o'chirish va har oluvchini (xodim, guruh) alohida yoqish/o'chirish.
   Faqat egasi ko'radi (xodimga ko'rinmaydi). Bot v11.03 kerak (oluvchini o'chirish — chatOff). */
(function(){
'use strict';
if(window.__pgTgPage)return;window.__pgTgPage=1;
function $(i){return document.getElementById(i);}
function E(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function appMain(){var w=$('p-wialon')||$('p-dash')||document.querySelector('section.panel');return (w&&w.parentNode)||document.querySelector('body > main:not(.lp-hero)')||null;}
function isStaff(){return window.__pgRole==='staff'||document.body.classList.contains('role-staff');}
function WK(){try{return String((typeof DB!=='undefined'&&DB&&DB.meta&&DB.meta.tgUrl)||localStorage.getItem('pgWorker')||'https://direksiyapoligonbot.rumaysoyim.workers.dev').trim().replace(/\/$/,'');}catch(e){return 'https://direksiyapoligonbot.rumaysoyim.workers.dev';}}
async function call(method,body){var t=await window.__fbToken(),r=await fetch(WK()+'/nt/cfg',{method:method,headers:Object.assign({Authorization:'Bearer '+t},body?{'Content-Type':'application/json'}:{}),body:body?JSON.stringify(body):undefined});var j={};try{j=await r.json();}catch(e){}if(!r.ok||j.ok===false)throw new Error(j.error||('HTTP '+r.status));return j;}
var css=document.createElement('style');css.id='pg-tg-css';css.textContent=
'#tgNav{cursor:pointer}'+
'#p-telegram .tg-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:12px;margin-bottom:12px}'+
'#p-telegram .tg-card{background:rgba(255,255,255,.88);border:1px solid rgba(110,125,150,.22);border-radius:14px;padding:14px 16px}'+
'#p-telegram .tg-card h4{margin:0 0 10px;font-size:14px}'+
'#p-telegram .tg-row{display:flex;align-items:flex-start;gap:10px;padding:7px 0;border-bottom:1px dashed rgba(110,125,150,.18)}'+
'#p-telegram .tg-row:last-child{border-bottom:0}'+
'#p-telegram .tg-row small{display:block;opacity:.65;font-weight:400;margin-top:1px;line-height:1.35}'+
'#p-telegram .tg-row .tg-grow{flex:1;min-width:0}'+
'#p-telegram input[type=checkbox].tg-sw{appearance:none;-webkit-appearance:none;flex:none;width:40px;height:23px;border-radius:99px;background:#c5ccd8;position:relative;cursor:pointer;transition:background .2s;margin:1px 0 0}'+
'#p-telegram input[type=checkbox].tg-sw::after{content:"";position:absolute;top:3px;left:3px;width:17px;height:17px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:left .2s}'+
'#p-telegram input[type=checkbox].tg-sw:checked{background:#1f9d55}'+
'#p-telegram input[type=checkbox].tg-sw:checked::after{left:20px}'+
'#p-telegram .tg-in{width:100%;box-sizing:border-box;padding:7px 9px;border:1px solid rgba(110,125,150,.35);border-radius:9px;font-size:13px;background:#fff}'+
'#p-telegram .tg-btn{padding:7px 13px;border-radius:9px;border:1px solid rgba(110,125,150,.35);background:#fff;cursor:pointer;font-size:12.5px;font-weight:600}'+
'#p-telegram .tg-st{font-size:12.5px;margin-top:6px;opacity:.85;white-space:pre-wrap}'+
'#p-telegram .tg-id{font:12px ui-monospace,monospace;opacity:.7}'+
'#p-telegram .tg-off{opacity:.55}'+
'#p-telegram #wlNt{margin-top:4px}';
document.head.appendChild(css);
var CFG=null,busy=false,loading=false,lastTry=0,T0=Date.now();
/* ---------- menyu va bo'lim ---------- */
/* menyu tartiblovchisi (32-pm-menu) har 1,2 s da asosiy tugmalarni qayta teradi — tugmani shu zahoti (ekranga chizilishidan oldin) Wialon'dan keyinga qaytaramiz */
function place(nb){
  var nav=document.querySelector('nav.tabs'),b=nb||$('tgNav');if(!nav||!b)return;
  var box=nav.querySelector('.pm-main'),w=nav.querySelector('.tab[data-t="wialon"]');
  if(w&&w.parentNode&&(w.parentNode===box||(!box&&w.parentNode===nav))){if(w.nextElementSibling!==b)w.insertAdjacentElement('afterend',b);}
  else if(box){if(b.parentNode!==box||b.nextElementSibling)box.appendChild(b);}
  else if(b.parentNode!==nav)nav.appendChild(b);
}
var OBS=null,OBSN=null;
function watch(nav){if(OBS&&OBSN===nav)return;try{if(OBS)OBS.disconnect();OBSN=nav;OBS=new MutationObserver(function(){place();});OBS.observe(nav,{childList:true,subtree:true});}catch(e){}}
function mount(){
  var nav=document.querySelector('nav.tabs');if(!nav)return;
  var b=$('tgNav');
  if(isStaff()){if(b)b.style.display='none';var t=$('tmTgTile');if(t)t.style.display='none';return;}
  if(!b){b=document.createElement('div');b.className='tab';b.id='tgNav';b.innerHTML='📲 Telegram';b.title='Telegram xabarnomalari: nima, kimga boradi — yoqish / o\'chirish';b.addEventListener('click',function(e){e.stopPropagation();e.preventDefault();open();});}
  place(b);watch(nav);
  var g=document.querySelector('#mHome .mh-grid');if(g&&!$('tmTgTile')){var tl=document.createElement('button');tl.className='mh-tile';tl.id='tmTgTile';tl.type='button';tl.innerHTML='<i>📲</i><span>Telegram</span>';tl.onclick=function(e){e.stopPropagation();open();};var out=g.querySelector('.mh-tile.sm');g.insertBefore(tl,out||null);}
  var main=appMain();if(!main)return;var p0=$('p-telegram');if(p0&&p0.parentNode!==main)main.appendChild(p0);
  if(!$('p-telegram')){var p=document.createElement('section');p.className='panel';p.id='p-telegram';
    p.innerHTML='<div class="card" style="margin-bottom:12px"><h3 style="margin:0 0 4px">📲 Telegram xabarnomalari</h3><div class="hint">Bot qaysi xabarlarni yuborishi va kimga borishi. Har tugma darhol saqlanadi. Yoqilgan paytgacha bo\'lgan qatnovlar yuborilmaydi, faqat yangilari.</div></div>'+
    '<div class="tg-grid"><section class="tg-card"><h4>🔔 Xabarnomalar</h4><div id="tgMain">⏳ Yuklanmoqda…</div></section>'+
    '<section class="tg-card"><h4>👥 Kimga boradi (xodimlar va guruhlar)</h4><div id="tgWho">⏳ Yuklanmoqda…</div>'+
    '<div style="display:flex;gap:6px;margin-top:10px;flex-wrap:wrap"><input class="tg-in" id="tgNewId" placeholder="ID yoki -100…/mavzu" style="flex:1;min-width:140px"><input class="tg-in" id="tgNewNm" placeholder="Ismi (masalan: Ali, dispetcher)" style="flex:1;min-width:140px"><button class="tg-btn" type="button" id="tgAdd">➕ Qo\'shish</button></div>'+
    '<small style="opacity:.6;display:block;margin-top:6px">Xodim shaxsan olishi uchun avval botga /start bosadi. O\'chirilgan oluvchi ro\'yxatda qoladi — keyin bir bosishda yana yoqasiz.</small><div class="tg-st" id="tgSt"></div></section></div>'+
    '<div id="tgFull"><div class="hint">⏳ Batafsil sozlamalar yuklanmoqda (Wialon bo\'limi tayyor bo\'lgach)…</div></div>';
    main.appendChild(p);
    $('tgAdd').onclick=addWho;}
  adopt();
}
function open(){show();setTimeout(show,40);load();}
function show(){
  mount();var p=$('p-telegram');if(!p)return;
  document.querySelectorAll('nav.tabs .tab').forEach(function(x){x.classList.remove('active');});
  document.querySelectorAll('.panel').forEach(function(x){x.classList.remove('active');});
  var b=$('tgNav');if(b)b.classList.add('active');p.classList.add('active');
  try{document.body.setAttribute('data-sec','telegram');}catch(e){}
  try{window.scrollTo(0,0);}catch(e){}
}
window.__pgTgOpen=open;
/* ---------- Wialon'dagi to'liq panelni shu yerga ko'chirish ---------- */
function adopt(){
  var full=$('tgFull'),d=$('wlNt');if(!full||!d)return;
  if(d.parentNode!==full){full.innerHTML='';full.appendChild(d);d.open=true;var s=d.querySelector('summary');if(s&&!s.__tg){s.__tg=1;s.insertAdjacentHTML('beforeend',' <small style="opacity:.6;font-weight:400">— batafsil sozlamalar</small>');}}
  var mx=$('wlNtGrpHide')||document.querySelector('#wlNt .ntx-grid');void mx;
}
/* ---------- asosiy tugmalar: Wialon panelidagi asl tugmalarga ulangan ---------- */
var MAIN=[
  ['wlNtOn','🗑 Poligon kirdi-chiqdi','Mashina poligonga kirdi / chiqdi (Wialon va pulito.uz GPS)'],
  ['wlNtSum','🌙 Kun yakuni','00:00 dan keyin o\'tgan kunning umumiy yakuni'],
  ['wlNtTumG','🏘 Tuman guruhlariga','Har tumanning o\'z guruhiga (kirdi-chiqdi va yakun)'],
  ['wlNtGm','🚜 Texnikalar (yondi / o\'chdi, yurdi / to\'xtadi)','GPS Monitor texnikalari xabarlari'],
  ['!wlNtSkip','👤 Mening shaxsiy chatimga ham','O\'chirilsa — faqat guruh va xodimlarga boradi']
];
function rMain(){
  var box=$('tgMain');if(!box)return;
  if(!$('wlNtOn')){if(!box.__hint)box.innerHTML='<div class="hint">⏳ Sozlamalar Wialon bo\'limi bilan birga yuklanadi…</div>';return;}
  if(!box.__built){box.__built=1;box.innerHTML=MAIN.map(function(m){var id=m[0].replace('!','');return '<label class="tg-row"><input type="checkbox" class="tg-sw" data-src="'+m[0]+'"><span class="tg-grow"><b>'+E(m[1])+'</b><small>'+E(m[2])+'</small></span></label>';}).join('');
    box.querySelectorAll('input[data-src]').forEach(function(cb){cb.onchange=function(){var k=cb.dataset.src,inv=k[0]==='!',o=$(k.replace('!',''));if(!o)return;o.checked=inv?!cb.checked:cb.checked;o.dispatchEvent(new Event('change'));};});}
  box.querySelectorAll('input[data-src]').forEach(function(cb){var k=cb.dataset.src,inv=k[0]==='!',o=$(k.replace('!',''));if(o&&document.activeElement!==cb)cb.checked=inv?!o.checked:o.checked;});
}
/* ---------- oluvchilar ---------- */
function chats(){var i=$('wlNtChats');return String((i&&i.value)||'').match(/-?\d{5,16}(?:\/\d{1,10})?/g)||[];}
function rWho(){
  var box=$('tgWho');if(!box||!CFG)return;var L=chats(),off=CFG.chatOff||[],nm=CFG.chatName||{};
  if(!L.length){box.innerHTML='<div class="hint">Hozircha qo\'shimcha oluvchi yo\'q — xabar faqat sizning shaxsiy chatingizga boradi.</div>';return;}
  box.innerHTML=L.map(function(c,i){var on=off.indexOf(c)<0,q=c.split('/'),kind=/^-/.test(q[0])?(q[1]?'Guruh · mavzu '+q[1]:'Guruh'):'Shaxs';return '<div class="tg-row'+(on?'':' tg-off')+'"><input type="checkbox" class="tg-sw" data-c="'+E(c)+'"'+(on?' checked':'')+' title="Yoqish / o\'chirish"><span class="tg-grow"><input class="tg-in" data-n="'+E(c)+'" value="'+E(nm[c]||'')+'" placeholder="Ismi (ixtiyoriy)" style="padding:4px 7px;margin-bottom:3px"><span class="tg-id">'+E(kind)+' · '+E(q[0])+'</span></span><button class="tg-btn" type="button" data-del="'+i+'" title="Ro\'yxatdan olib tashlash" style="padding:4px 9px">✕</button></div>';}).join('');
  box.querySelectorAll('input[data-c]').forEach(function(cb){cb.onchange=function(){var c=cb.dataset.c,o=(CFG.chatOff||[]).filter(function(x){return x!==c;});if(!cb.checked)o.push(c);CFG.chatOff=o;save(cb.checked?'✅ Yoqildi — endi xabarlar boradi':'⏸ O\'chirildi — xabar bormaydi (ro\'yxatda qoldi)');};});
  box.querySelectorAll('input[data-n]').forEach(function(inp){inp.onchange=function(){CFG.chatName=CFG.chatName||{};CFG.chatName[inp.dataset.n]=inp.value.trim();save('✅ Ism saqlandi');};});
  box.querySelectorAll('button[data-del]').forEach(function(b){b.onclick=function(){var L2=chats(),c=L2[+b.dataset.del];if(!c||!confirm('«'+((CFG.chatName||{})[c]||c)+'» ro\'yxatdan olib tashlansinmi?'))return;L2.splice(+b.dataset.del,1);setChats(L2);save('🗑 Olib tashlandi');};});
}
function setChats(L){var i=$('wlNtChats');if(i)i.value=L.join(', ');}
function addWho(){var id=String(($('tgNewId')||{}).value||'').trim(),nm=String(($('tgNewNm')||{}).value||'').trim(),m=id.match(/-?\d{5,16}(?:\/\d{1,10})?/);
  if(!m){status('⚠️ ID ni yozing: shaxs uchun raqam (masalan 123456789), guruh uchun -100… (mavzu bo\'lsa -100…/mavzu)');return;}
  var L=chats();if(L.indexOf(m[0])<0)L.push(m[0]);setChats(L);if(nm){CFG.chatName=CFG.chatName||{};CFG.chatName[m[0]]=nm;}
  $('tgNewId').value='';$('tgNewNm').value='';save('✅ Qo\'shildi');}
function status(t){var s=$('tgSt');if(s)s.textContent=t||'';}
function body(){var g=function(i){return $(i);};if(!g('wlNtOn'))return null;
  return {on:g('wlNtOn').checked,sum:g('wlNtSum').checked,tumOff:!g('wlNtTumG').checked,chats:g('wlNtChats').value,skipOwner:g('wlNtSkip').checked,gm:g('wlNtGm').checked,gmChat:g('wlNtGmChat').value,script:g('wlNtScript').value,gmScript:g('wlNtGmScript').value,mode:g('wlNtMode').value,chatOff:CFG.chatOff||[],chatName:CFG.chatName||{}};}
function save(msg){var b=body();if(!b){status('⚠️ Sozlamalar hali yuklanmadi — biroz kuting');return;}if(busy)return;busy=true;status('⏳ Saqlanmoqda…');
  call('POST',b).then(function(j){CFG=j.cfg||CFG;if(!Array.isArray(CFG.chatOff)){status('⚠️ Saqlandi, lekin botda eski versiya (v11.03 dan oldingi) — oluvchini o\'chirish ishlamaydi. Botni yangilang.');}else status(msg||'✅ Saqlandi');rWho();})
  .catch(function(e){status('❌ '+(e.message||e));}).then(function(){busy=false;});}
function load(){if(typeof window.__fbToken!=='function'||loading)return;loading=true;lastTry=Date.now();call('GET').then(function(j){CFG=j.cfg||{};CFG.chatOff=CFG.chatOff||[];CFG.chatName=CFG.chatName||{};rWho();}).catch(function(e){var w=$('tgWho');if(w)w.innerHTML='<div class="hint">⚠️ Botdan holatni o\'qib bo\'lmadi: '+E(e.message||e)+'</div>';}).then(function(){loading=false;});}
setInterval(function(){try{mount();rMain();if(CFG&&$('tgWho')&&!$('tgWho').querySelector('input:focus')){var L=chats().join(',');if(L!==rWho.__l){rWho.__l=L;rWho();}}if(!CFG&&$('wlNtOn')&&$('p-telegram')&&Date.now()-lastTry>30000)load();if(!$('wlNtOn')&&Date.now()-T0>12000){var bx=$('tgMain');if(bx&&!bx.__hint){bx.__hint=1;bx.innerHTML='<div class="hint">⏳ Sozlamalar Wialon bo\'limi bilan birga yuklanadi. Chiqmasa — bir marta «🛰 Wialon» bo\'limini ochib, qaytib keling.</div>';}}}catch(e){}},1500);
})();
