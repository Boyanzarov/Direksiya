/* v8.13: Bitta mashina — boshqa davlat raqami (raqam almashtirish).
   Masalan daftarga «01 399 VWA» deb yozilgan mashina Wialonda «01 399 YMA». Ro'yxatdagi har bir juftlik bo'yicha
   daftar, GPS va tashrif yozuvlaridagi eski raqam avtomatik to'g'ri raqamga almashtiriladi: mavjud yozuvlarda ham,
   keyin yangi kiritilgan yoki qayta yuklangan daftar/GPS da ham. Harfi boshqa mashinalar boshqacha qo'shilmaydi
   (v8.11 qoidasi): faqat shu ro'yxatda turgan aniq raqamlar almashadi.
   Ro'yxat: «Mashinalar» bo'limi tepasida. */
(function(){
'use strict';
var $=function(i){return document.getElementById(i);};
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function ok(){return typeof DB!=='undefined'&&DB&&DB.meta&&typeof ckey==='function'&&typeof plateLetters==='function';}
function fmt(p){var x='';try{x=extractPlate(p);}catch(e){}return String(x||p||'').toUpperCase().replace(/\s+/g,' ').trim();}
function list(){var m=DB.meta;if(!Array.isArray(m.plateAlias))m.plateAlias=[];
  if(!m.plateAliasSeed1){m.plateAliasSeed1=1;
    if(!m.plateAlias.some(function(a){return ckey(a.from)==='399'&&plateLetters(a.from)==='VWA';}))m.plateAlias.push({from:'01 399 VWA',to:'01 399 YMA'});
    SEEDED=true;}
  return m.plateAlias;}
var SEEDED=false,SIG='';
/* qoida: raqam (ckey) va harflar aynan mos bo'lsa — almashtiriladi; harfsiz qisqa yozuvlarga («399») tegilmaydi */
function index(){var M={};list().forEach(function(a){var c=ckey(a.from),l=plateLetters(a.from);if(!c||!l||!a.to)return;M[c+'|'+l]=a.to;});return M;}
function target(M,p){if(!p)return '';var c=ckey(p);if(!c)return '';var l=plateLetters(p);if(!l)return '';var t=M[c+'|'+l];if(!t)return '';
  return fmt(t)===fmt(p)?'':t;}
function sig(){var n=0,k,d,g=DB.gps||{},j=DB.journal||{},v=DB.visits||{},mc=Object.keys(DB.vehicles||{}).length*1000;(DB.mchj||[]).forEach(function(m){mc+=(m&&m.plates?m.plates.length:0);});
  for(k in g)n+=(g[k]||[]).length;var s='g'+n;n=0;
  for(k in j){d=j[k]||{};for(var q in d)n+=(d[q]||[]).length;}s+='j'+n;n=0;
  for(k in v)n+=(v[k]||[]).length;s+='v'+n;
  return s+'m'+mc+'|'+JSON.stringify(DB.meta.plateAlias||[]);}
function fix(r,M){if(!r||typeof r!=='object'||!r.plate)return 0;var t=target(M,r.plate);if(!t)return 0;if(r.plate0==null)r.plate0=r.plate;r.plate=t;return 1;}
function apply(force){
  if(!ok())return 0;if(!Object.keys(DB.journal||{}).length&&!Object.keys(DB.gps||{}).length)return 0; /* ma'lumot hali yuklanmagan */
  list();var s=sig();if(!force&&s===SIG&&!SEEDED)return 0;
  var M=index(),n=0,jn=0,touched=window.__pgJrTouched||(window.__pgJrTouched=new Set());
  if(Object.keys(M).length){
    var J=DB.journal||{};Object.keys(J).forEach(function(d){var day=J[d]||{},c=0;Object.keys(day).forEach(function(k){(day[k]||[]).forEach(function(r){c+=fix(r,M);});});if(c){touched.add(d);jn+=c;n+=c;}});
    var G=DB.gps||{};Object.keys(G).forEach(function(d){(G[d]||[]).forEach(function(r){n+=fix(r,M);});});
    var V=DB.visits||{};Object.keys(V).forEach(function(d){var a=V[d];if(Array.isArray(a))a.forEach(function(r){n+=fix(r,M);});});
    /* Mashinalar ro'yxati: to'g'ri raqam hali yo'q bo'lsa, eski raqamdagi ma'lumot (m³, tuman, haydovchi) unga ko'chiriladi */
    var VH=DB.vehicles||{};Object.keys(VH).forEach(function(p){var t=target(M,p);if(!t)return;
      var has=Object.keys(VH).some(function(q){return ckey(q)===ckey(t)&&plateLetters(q)===plateLetters(t);});
      if(!has){var o={};for(var k in VH[p])o[k]=VH[p][k];VH[t]=o;n++;}});
    /* DXSH (korxona) ro'yxatida eski raqam turgan bo'lsa — to'g'ri raqam ham shu DXSHga qo'shiladi (DXSH yo'qolmasin) */
    (DB.mchj||[]).forEach(function(m){if(!m||!Array.isArray(m.plates))return;var add=[];
      m.plates.forEach(function(p){var t=target(M,p);if(t&&!m.plates.some(function(q){return ckey(q)===ckey(t)&&plateLetters(q)===plateLetters(t);})&&add.indexOf(t)<0)add.push(t);});
      if(add.length){add.forEach(function(t){m.plates.push(t);});n+=add.length;try{__mchjIndex=null;}catch(e){}}});
  }
  var wasSeed=SEEDED;SEEDED=false;
  if(n){try{__mergedGpsCache=null;}catch(e){}try{dirty();}catch(e){}try{renderAll();}catch(e){}}
  SIG=sig();
  if(n)try{console.info('[v8.13] raqam almashtirildi: '+n+' ta yozuv (daftar '+jn+')');}catch(e){}
  return n;}
window.__pgPlateAlias=apply;
window.__pgPlateAliasOf=function(p){if(!ok())return p;return target(index(),p)||p;};
setInterval(function(){try{apply(false);}catch(e){}},3000);

/* ---- «Mashinalar» bo'limidagi ro'yxat ---- */
function card(){var sec=$('p-mash');if(!sec)return null;var c=$('pgAliasCard');if(c)return c;
  c=document.createElement('div');c.className='card';c.id='pgAliasCard';
  sec.insertBefore(c,sec.firstChild);
  c.addEventListener('click',function(ev){var b=ev.target.closest('button');if(!b)return;
    if(b.dataset.aliasAdd!=null){add();return;}
    if(b.dataset.aliasDel!=null){del(+b.dataset.aliasDel);}});
  return c;}
function render(){if(!ok())return;var c=card();if(!c)return;var L=list();
  var rows=L.map(function(a,i){return '<tr><td data-label="Daftardagi raqam"><b>'+E(a.from)+'</b></td><td data-label="To\'g\'ri raqam (Wialon)"><b>'+E(a.to)+'</b></td><td data-label=""><button type="button" class="btn ghost sm" data-alias-del="'+i+'">✕ Olib tashlash</button></td></tr>';}).join('');
  c.innerHTML='<h3>🔁 Bitta mashina — boshqa raqam <span class="hint" style="display:inline">(daftarda boshqa raqam bilan yozilgan mashina: shu ro\'yxat bo\'yicha daftar, GPS va hisobotlarda to\'g\'ri raqamga almashtiriladi, qayta yuklaganda ham)</span></h3>'
   +'<div class="row"><input type="text" id="pgAliasFrom" placeholder="Daftardagi raqam (masalan 01 399 VWA)" style="width:240px"> → '
   +'<input type="text" id="pgAliasTo" placeholder="To\'g\'ri raqam (masalan 01 399 YMA)" style="width:240px"> '
   +'<button type="button" class="btn sm" data-alias-add>＋ Qo\'shish</button></div>'
   +(rows?'<table class="tbl"><thead><tr><th>Daftardagi raqam</th><th>To\'g\'ri raqam (Wialon)</th><th></th></tr></thead><tbody>'+rows+'</tbody></table>':'<div class="hint">Ro\'yxat bo\'sh.</div>')
   +'<div class="hint" id="pgAliasMsg"></div>';c.dataset.n=String(L.length);}
function msg(t,bad){var m=$('pgAliasMsg');if(m){m.textContent=t;m.style.color=bad?'#c0392b':'';}}
function add(){var f=fmt($('pgAliasFrom').value),t=fmt($('pgAliasTo').value);
  if(!plateLetters(f)||!plateLetters(t)){msg('Ikkala raqamni ham harflari bilan to\'liq yozing (masalan 01 399 VWA).',true);return;}
  if(ckey(f)===ckey(t)&&plateLetters(f)===plateLetters(t)){msg('Ikkala raqam bir xil.',true);return;}
  var L=list(),cf=ckey(f),lf=plateLetters(f);
  if(L.some(function(a){return ckey(a.to)===cf&&plateLetters(a.to)===lf;})){msg('Bu raqam ro\'yxatda to\'g\'ri raqam sifatida turibdi.',true);return;}
  var ex=L.filter(function(a){return ckey(a.from)===cf&&plateLetters(a.from)===lf;})[0];
  if(ex)ex.to=t;else L.push({from:f,to:t});
  try{snap('Raqam almashtirish: '+f+' → '+t);}catch(e){}
  var n=apply(true);try{dirty();}catch(e){}render();msg('✅ '+f+' → '+t+(n?' · '+n+' ta yozuv almashtirildi':''));}
function del(i){var L=list(),a=L[i];if(!a)return;L.splice(i,1);try{dirty();}catch(e){}render();
  msg('Olib tashlandi: '+a.from+' → '+a.to+'. Avval almashtirilgan yozuvlar o\'z holicha qoladi.');}
function tick(){var sec=$('p-mash');if(!sec||!ok())return;var c=$('pgAliasCard');if(!c||c.dataset.n!==String(list().length))render();}
setInterval(function(){try{tick();}catch(e){}},1500);
})();
