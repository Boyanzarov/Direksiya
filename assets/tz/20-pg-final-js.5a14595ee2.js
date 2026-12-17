
(function(){
/* 1) Telefon: sahifa yon tomonga surilib ketmasin */
try{
  if(matchMedia('(max-width:800px)').matches){
    var fix=function(){ if(window.scrollX>0)window.scrollTo(0,window.scrollY); var de=document.documentElement; if(de.scrollLeft)de.scrollLeft=0; if(document.body&&document.body.scrollLeft)document.body.scrollLeft=0; };
    addEventListener('scroll',fix,{passive:true});addEventListener('resize',fix);addEventListener('orientationchange',fix);setTimeout(fix,300);
  }
}catch(e){}
/* 2) Texnika ma'lumoti: turi, rusumi, m³ */
var VI={rev:-1,map:null};
function viIndex(){
  var rev=window.__dbRev||0; if(VI.map&&VI.rev===rev&&VI.n===Object.keys(DB.vehicles||{}).length) return VI.map;
  var m=new Map();
  Object.keys(DB.vehicles||{}).forEach(function(k){ var v=DB.vehicles[k]; var s=normPlateStrict(k); if(s&&!m.has(s)) m.set(s,v); var c=ckey(k)+'|'+(plateLetters(k)||''); if(!m.has(c)) m.set(c,v); });
  VI={rev:rev,map:m,n:Object.keys(DB.vehicles||{}).length}; return m;
}
window.__pgVeh=function(plate){
  try{ var m=viIndex(),ex=extractPlate(plate)||String(plate||''); var v=m.get(normPlateStrict(ex))||m.get(ckey(plate)+'|'+(plateLetters(plate)||''))||null; if(!v&&!plateLetters(plate)) v=m.get(ckey(plate)+'|'); return v; }catch(e){return null;}
};
window.__pgVehLine=function(plate,html){
  var v=window.__pgVeh(plate); if(!v) return '';
  var nm=((v.tur||'')+' '+(v.rusum||'')).trim(), c=+v.m3||0;
  if(!nm&&!c) return '';
  if(html) return (nm?esc(nm):'')+(c?(nm?' · ':'')+'<b>'+c+' m³</b>':'');
  return nm+(c?(nm?' · ':'')+c+' m³':'');
};
function decorate(root){
  try{
    root=root||document;
    root.querySelectorAll('#p-sol .plate-chip, #p-sol .plate, #p-mash .plate-chip').forEach(function(el){
      if(el.__vi||el.closest('.vinfo')) return; el.__vi=1;
      var txt=(el.textContent||'').replace(/[^0-9A-Za-zА-Яа-я ]/g,' ').replace(/\s+/g,' ').trim();
      var line=window.__pgVehLine(txt,true); if(!line) return;
      var host=el.closest('td')||el.parentElement; if(!host||host.querySelector('.vinfo')) return;
      var d=document.createElement('span'); d.className='vinfo'; d.innerHTML=line; host.appendChild(d);
    });
  }catch(e){}
}
window.__pgDecorate=decorate;
/* 3) Daftar ↔ GPS moslash tartibi (tuman bo'yicha) */
function matchCard(){
  var soz=document.getElementById('p-soz'); if(!soz||typeof DB==='undefined'||!DB.districts) return;
  var c=document.getElementById('matchCard');
  if(!c){ c=document.createElement('div'); c.id='matchCard'; c.className='card'; soz.insertBefore(c,soz.children[1]||null); }
  var mf=(DB.meta&&DB.meta.matchFirst)||{};
  var rows=DB.districts.filter(function(d){return d.active!==false;}).map(function(d){
    var on=!!mf[d.id];
    return '<label style="display:flex;align-items:center;gap:8px;justify-content:space-between;margin:6px 0"><span>'+esc(d.name)+'</span><select onchange="__pgMatchSet(\''+d.id+'\',this.value)"><option value="last"'+(on?'':' selected')+'>Oxirgi kirishlarga (standart)</option><option value="first"'+(on?' selected':'')+'>Birinchi kirishlarga</option></select></label>';
  }).join('');
  var sig=JSON.stringify(mf)+DB.districts.length; if(c.__sig===sig) return; c.__sig=sig;
  c.innerHTML='<h3>⚖️ Daftar ↔ GPS moslash tartibi</h3><div class="hint">Mashina bir kunda bir necha marta kirib, daftarga kamroq yozilgan bo\'lsa, qaysi qatnov «yozilmagan» deb ko\'rsatilishini shu yerda tanlang. <b>Oxirgi kirishlarga</b>: daftar GPSning oxirgi kirishlariga mos deb olinadi, yozilmagan deb <b>birinchi</b> kirishlar chiqadi. <b>Birinchi kirishlarga</b>: daftar birinchi kirishlarga mos deb olinadi, yozilmagan deb <b>keyingi</b> kirishlar chiqadi.</div>'+rows;
}
window.__pgMatchSet=function(id,v){
  DB.meta=DB.meta||{}; DB.meta.matchFirst=DB.meta.matchFirst||{};
  if(v==='first') DB.meta.matchFirst[id]=true; else delete DB.meta.matchFirst[id];
  dirty(); try{renderAll();}catch(e){}
};
var ra=window.renderAll;
if(typeof ra==='function'&&!ra.__pf){
  var w=function(){ var r=ra.apply(this,arguments); try{matchCard();}catch(e){} try{decorate();}catch(e){} return r; };
  w.__pf=1; window.renderAll=w;
}
/* tab almashganda ham */
document.addEventListener('click',function(e){ if(e.target&&e.target.closest&&e.target.closest('.tab,.mh-tile,button')) setTimeout(function(){try{decorate();}catch(x){}},350); },true);
})();

(function(){
var S={q:'',dist:'',dxsh:'',tur:'',mode:'dxsh',all:false},G={};
function E(s){return (window.esc?esc(s):String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}));}
function dName(id){ if(!id) return 'Viloyat (Direksiya)'; var d=(DB.districts||[]).find(function(x){return x.id===id;}); if(d) return d.name; if(id==='izboskan') return 'Izboskan tumani'; return id; }
function hue(s){var h=0;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))%360;return h;}
var REG=null;
function regSet(){ var ks=(DB.meta&&DB.meta.regKeys)||[]; if(REG&&REG.__n===ks.length) return REG; REG={__n:ks.length}; ks.forEach(function(k){REG[k]=1;}); return REG; }
function collect(){
  var by={},rg=regSet();
  Object.keys(DB.vehicles||{}).forEach(function(k){
    var v=DB.vehicles[k]; if(!v||v.alias) return;
    var id=ckey(k)+'|'+(plateLetters(k)||'');
    var c=by[id]; if(!c){by[id]={plate:k,v:v};return;}
    // bir xil mashina ikki xil yozilgan (qisqa va to'liq raqam): bitta qilib birlashtiramiz
    if(k.length>c.plate.length) c.plate=k;
    if((v.tur&&!c.v.tur)||(v.tur&&c.v.tur&&v.homeDist&&!c.v.homeDist)) c.v=v;
  });
  var rows=[];
  Object.keys(by).forEach(function(id){
    var c=by[id],v=c.v,reg=!!v.tur; if(!reg&&!S.all) return;
    var hd=v.homeDist||'',mj=null; if(v.dxshId){mj=(DB.mchj||[]).filter(function(x){return x.id===v.dxshId;})[0]||null;} if(!mj){try{mj=mchjForPlate(c.plate,hd||undefined);}catch(e){}}
    rows.push({plate:c.plate,tur:v.tur||'—',rus:v.rusum||'',m3:+v.m3||0,cat:v.cat||'',hd:hd,dist:dName(hd),mid:mj?mj.id:'',dx:mj?mj.name:'DXSH aniqlanmagan',old:reg&&((DB.meta&&DB.meta.regKeys)||[]).length>0&&!rg[id]&&!v.manual,man:!!v.manual});
  });
  return rows;
}
function opts(sel,list,cur,all){ var h='<option value="">'+all+'</option>'; list.forEach(function(x){h+='<option value="'+E(x[0])+'"'+(x[0]===cur?' selected':'')+'>'+E(x[1])+'</option>';}); sel.innerHTML=h; }
function skeleton(box){
  box.innerHTML='<div class="tx-head"><h2>🚚 Texnikalar ro\'yxati</h2><div class="tx-sub">Viloyat texnika reestri (01.09.2026 holati) — DXSH va tuman bo\'yicha</div></div>'
   +'<div class="tx-kpis" id="txK"></div>'
   +'<div class="tx-ctl"><input id="txQ" type="search" placeholder="🔍 Raqam, rusum yoki DXSH…" autocomplete="off"><select id="txD"></select><select id="txX"></select><select id="txT"></select></div>'
   +'<div class="tx-bar"><div class="tx-seg" id="txM"><button data-m="dxsh">DXSH + tuman</button><button data-m="dist">Tuman bo\'yicha</button><button data-m="tur">Turi bo\'yicha</button></div>'
   +'<label class="tx-all"><input type="checkbox" id="txAll"> GPS dan kelgan, reestrda yo\'q raqamlarni ham ko\'rsat</label>'
   +'<span class="tx-act"><button class="btn sm pm-owner-only" type="button" id="txAdd">➕ Yangi texnika qo\'shish</button><button class="btn ghost sm" type="button" id="txOp">Hammasini och</button><button class="btn ghost sm" type="button" id="txCl">Yop</button></span></div>'
   +'<div id="txL"></div>';
  var $=function(i){return box.querySelector('#'+i);};
  $('txQ').addEventListener('input',function(){S.q=this.value;update(true);});
  $('txD').onchange=function(){S.dist=this.value;update(true);};
  $('txX').onchange=function(){S.dxsh=this.value;update(true);};
  $('txT').onchange=function(){S.tur=this.value;update(true);};
  $('txAll').onchange=function(){S.all=this.checked;update(true);};
  $('txM').addEventListener('click',function(e){var b=e.target.closest('button[data-m]');if(!b)return;S.mode=b.dataset.m;update(true);});
  $('txOp').onclick=function(){box.querySelectorAll('details.tx-g').forEach(function(d){d.open=true;});};
  /*__TEXADD__*/
  if($('txAdd'))$('txAdd').onclick=function(){openForm(null);};
  box.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button.tx-ed');if(b&&window.__pgRole!=='staff')openForm(b.getAttribute('data-p'));});
  $('txCl').onclick=function(){box.querySelectorAll('details.tx-g').forEach(function(d){d.open=false;});};
  box.addEventListener('toggle',function(e){var d=e.target;if(d&&d.classList&&d.classList.contains('tx-g')&&d.open)fill(d);},true);
  box.__sk=1;
}

var TYPES=[['Мусоровоз','chiqindi',7],['Мультилифт','chiqindi',6],['Самосвал','chiqindi',4],['ассенизатор','assen',3],['Компактор','chiqindi',0],['погрузчик','poligon',0],['Бульдозер','poligon',0],['Экскаватор','poligon',0],['Тягач','chiqindi',0],['Тиркама','chiqindi',0]];
var LATM={'А':'A','В':'B','Е':'E','К':'K','М':'M','Н':'H','О':'O','Р':'P','С':'C','Т':'T','У':'Y','Х':'X','Ф':'F'};
function nk2(p){return String(p||'').toUpperCase().replace(/[А-ЯЁ]/g,function(c){return LATM[c]||c;}).replace(/[^0-9A-Z]/g,'');}
window.pmNk=nk2;
function fmtPlate(p){
  var s=String(p||'').toUpperCase().replace(/[А-ЯЁ]/g,function(c){return LATM[c]||c;}).replace(/[^0-9A-Z]/g,'');
  var m=s.match(/^(\d{2})(\d{3})([A-Z]{2,3})$/); if(m) return m[1]+' '+m[2]+' '+m[3];
  m=s.match(/^(\d{2})([A-Z]{2})(\d{3})$/); if(m) return m[1]+' '+m[2]+' '+m[3];
  return String(p||'').toUpperCase().replace(/\s+/g,' ').trim();
}
function slug(s){var x=String(s||'');try{if(typeof translitUz==='function')x=translitUz(x);}catch(e){}return x.toLowerCase().replace(/[^a-z0-9]+/g,'').slice(0,40)||'dxsh';}
function vKeys(plate){var n=nk2(plate);return Object.keys(DB.vehicles||{}).filter(function(k){return nk2(k)===n;});}
function mchjOf(plate){var n=nk2(plate),r=null;(DB.mchj||[]).forEach(function(m){(m.plates||[]).forEach(function(q){if(!r&&nk2(q)===n)r=m;});});return r;}
function afterChange(){
  try{__mchjIndex=null;}catch(e){}
  try{window.__dbRev=(window.__dbRev||0)+1;}catch(e){}
  try{dirty();}catch(e){}
  try{renderAll();}catch(e){}
  try{update(true);}catch(e){}
}
function openForm(plateKey){
  if(window.__pgRole==='staff')return;
  var old=document.getElementById('txForm');if(old)old.remove();
  var ks=plateKey?vKeys(plateKey):[], ex=ks.length?DB.vehicles[ks[0]]:null, exMj=plateKey?mchjOf(plateKey):null;
  var dl=(DB.districts||[]).filter(function(d){return d.active!==false;});
  var ov=(DB.meta&&DB.meta.m3Override)||{};
  var m=document.createElement('div');m.id='txForm';
  m.style.cssText='position:fixed;inset:0;z-index:2147483200;background:rgba(0,6,20,.62);display:grid;place-items:center;padding:14px;backdrop-filter:blur(3px)';
  var inp='width:100%;box-sizing:border-box;padding:10px 12px;border-radius:12px;border:1px solid rgba(var(--pm-w,14,62,84),.3);background:rgba(var(--pm-w,14,62,84),.06);color:var(--pm-t0,#10202a);font-size:15px';
  var lab='display:block;font-weight:700;font-size:13px;margin:10px 0 4px;color:var(--pm-t1,#47636d)';
  m.innerHTML='<div style="background:var(--pm-s1,#fff);color:var(--pm-t0,#10202a);border:1px solid rgba(var(--pm-w,14,62,84),.25);border-radius:22px;width:min(560px,96vw);max-height:92vh;overflow:auto;padding:18px 20px;box-shadow:0 30px 90px rgba(0,0,0,.5)">'
   +'<div style="display:flex;justify-content:space-between;align-items:center"><h3 style="margin:0">'+(plateKey?'✎ Texnikani tahrirlash':'➕ Yangi texnika qo\'shish')+'</h3><button type="button" class="btn ghost sm" id="txfX0">✕</button></div>'
   +'<div style="font-size:12.5px;color:var(--pm-t2,#5f7881);margin-top:4px">Kunlik daftardagidek: raqam, turi, m³, tuman va DXSH ni tanlang. Texnika tanlangan tumanga yoziladi va daftarda ham chiqadi (GPS shart emas). Siz kiritgan m³ doimiy qoladi.</div>'
   +'<label style="'+lab+'">Davlat raqami</label><input id="txfPl" style="'+inp+';text-transform:uppercase;letter-spacing:.06em" placeholder="60 123 ABA" value="'+E(plateKey||'')+'" '+(plateKey?'readonly':'')+'>'
   +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div><label style="'+lab+'">Turi</label><select id="txfTur" style="'+inp+'">'+TYPES.map(function(x){return '<option value="'+E(x[0])+'">'+E(x[0])+'</option>';}).join('')+'</select></div>'
   +'<div><label style="'+lab+'">Sig\'im (m³)</label><input id="txfM3" type="number" min="0" step="0.5" style="'+inp+'"></div></div>'
   +'<label style="'+lab+'">Rusumi (ixtiyoriy)</label><input id="txfRus" style="'+inp+'" placeholder="ISUZU NQR 71 PL" value="'+E((ex&&ex.rusum)||'')+'">'
   +'<label style="'+lab+'">Tuman (qaysi tumanga kirgan)</label><select id="txfD" style="'+inp+'"><option value="">Viloyat (Direksiya)</option>'+dl.map(function(d){return '<option value="'+E(d.id)+'">'+E(d.name)+'</option>';}).join('')+'</select>'
   +'<label style="'+lab+'">DXSH (tashkilot)</label><select id="txfX" style="'+inp+'"></select>'
   +'<div id="txfNewBox" style="display:none"><label style="'+lab+'">Yangi DXSH nomi</label><input id="txfNew" style="'+inp+'" placeholder="Masalan: Yangi Tozalik MCHJ"></div>'
   +'<div id="txfMsg" style="margin-top:10px;font-weight:700;font-size:13.5px"></div>'
   +'<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px"><button type="button" class="btn" id="txfSave">💾 Saqlash</button>'+((ex&&ex.manual)?'<button type="button" class="btn danger" id="txfDel">🗑 O\'chirish</button>':'')+'</div></div>';
  document.body.appendChild(m);
  var Q=function(i){return m.querySelector('#'+i);};
  function showNew(){Q('txfNewBox').style.display=Q('txfX').value==='__new'?'block':'none';}
  function fillDx(selDist,selId){
    var own=(DB.mchj||[]).filter(function(x){return (x.tumanId||'')===(selDist||'');}),oth=(DB.mchj||[]).filter(function(x){return (x.tumanId||'')!==(selDist||'');});
    var h='<option value="">— DXSH tanlang —</option>';
    if(own.length)h+='<optgroup label="Shu tumandagi DXSH">'+own.map(function(x){return '<option value="'+E(x.id)+'">'+E(x.name)+'</option>';}).join('')+'</optgroup>';
    h+='<optgroup label="Boshqa DXSH">'+oth.map(function(x){return '<option value="'+E(x.id)+'">'+E(x.name)+' ('+E(dName(x.tumanId||''))+')</option>';}).join('')+'</optgroup><option value="__new">➕ Yangi DXSH qo\'shish…</option>';
    Q('txfX').innerHTML=h;
    if(selId)Q('txfX').value=selId;else if(own.length===1)Q('txfX').value=own[0].id;
    showNew();
  }
  var curTur=(ex&&ex.tur)||'Мусоровоз';
  if(!TYPES.some(function(x){return x[0]===curTur;})){var o=document.createElement('option');o.value=curTur;o.textContent=curTur;Q('txfTur').appendChild(o);}
  Q('txfTur').value=curTur;
  Q('txfD').value=(ex&&ex.homeDist)||'';
  var ovm=plateKey?ov[nk2(plateKey)]:undefined;
  Q('txfM3').value=ex?((ovm!==undefined?ovm:(+ex.m3||0))):TYPES[0][2];
  fillDx(Q('txfD').value,exMj?exMj.id:'');
  Q('txfTur').onchange=function(){var tp=TYPES.filter(function(x){return x[0]===Q('txfTur').value;})[0];if(tp&&!plateKey)Q('txfM3').value=tp[2];};
  Q('txfD').onchange=function(){fillDx(Q('txfD').value,'');};
  Q('txfX').onchange=showNew;
  Q('txfX0').onclick=function(){m.remove();};
  function msg(x,bad){var e=Q('txfMsg');e.textContent=x;e.style.color=bad?'#d33d3d':'';}
  Q('txfSave').onclick=function(){
    var plate=fmtPlate(Q('txfPl').value);
    if(!plateKey&&!/\d/.test(plate)||plate.length<5){msg('Davlat raqamini to\'liq yozing (masalan 60 123 ABA).',true);return;}
    var tur=Q('txfTur').value,tp=TYPES.filter(function(x){return x[0]===tur;})[0],cat=tp?tp[1]:(ex&&ex.cat)||'chiqindi';
    var m3=+Q('txfM3').value; if(!isFinite(m3)||m3<0){msg('Sig\'im (m³) noto\'g\'ri.',true);return;}
    var dist=Q('txfD').value,dx=Q('txfX').value;
    if(dx==='__new'){var nm=Q('txfNew').value.trim();if(nm.length<3){msg('Yangi DXSH nomini yozing.',true);return;}
      var id=slug(nm)+'_'+(dist||'ozbalans'),n=0;while((DB.mchj||[]).some(function(x){return x.id===id;}))id=slug(nm)+'_'+(dist||'ozbalans')+(++n);
      DB.mchj=DB.mchj||[];DB.mchj.push({id:id,name:nm,tumanId:dist,poligon:'',plates:[]});dx=id;}
    var same=vKeys(plate);
    if(!plateKey&&same.length&&!confirm(plate+' raqami bazada allaqachon bor. Ma\'lumotlari yangilansinmi?'))return;
    try{snap('Texnika '+(plateKey?'tahrirlandi':'qo\'shildi')+': '+plate);}catch(e){}
    var rus=Q('txfRus').value.trim(),keys=same.length?same:[plate];
    keys.forEach(function(k){var v=DB.vehicles[k]||{driver:'',m3:m3};v.m3=m3;v.homeDist=dist;v.cat=cat;v.tur=tur;v.rusum=rus;if(!plateKey||(ex&&ex.manual))v.manual=true;if(plateKey&&ex&&!ex.manual)delete v.manual;if(dx)v.dxshId=dx;else delete v.dxshId;DB.vehicles[k]=v;});
    if(!plateKey||(ex&&ex.manual))keys.forEach(function(k){DB.vehicles[k].manual=true;});
    DB.masterList=DB.masterList||[];
    var ml=DB.masterList.filter(function(x){return nk2(x.plate)===nk2(plate);});
    if(ml.length)ml.forEach(function(x){x.m3=m3;x.name=(tur+' '+rus).trim();});else DB.masterList.push({name:(tur+' '+rus).trim(),plate:plate,m3:m3});
    DB.meta=DB.meta||{};DB.meta.m3Override=DB.meta.m3Override||{};DB.meta.m3Override[nk2(plate)]=m3;
    (DB.mchj||[]).forEach(function(mm){if(!Array.isArray(mm.plates))return;mm.plates=mm.plates.filter(function(q){return nk2(q)!==nk2(plate);});});
    if(dx){var tg=(DB.mchj||[]).filter(function(x){return x.id===dx;})[0];if(tg){tg.plates=tg.plates||[];tg.plates.push(plate);}}
    afterChange();m.remove();
    try{toastTx((plateKey?'✓ Saqlandi: ':'✓ Qo\'shildi: ')+plate+' — '+m3+' m³');}catch(e){}
  };
  if(Q('txfDel'))Q('txfDel').onclick=function(){
    if(!confirm(plateKey+' texnikasi ro\'yxatdan o\'chirilsinmi?'))return;
    try{snap('Texnika o\'chirildi: '+plateKey);}catch(e){}
    vKeys(plateKey).forEach(function(k){delete DB.vehicles[k];});
    DB.masterList=(DB.masterList||[]).filter(function(x){return nk2(x.plate)!==nk2(plateKey);});
    (DB.mchj||[]).forEach(function(mm){if(Array.isArray(mm.plates))mm.plates=mm.plates.filter(function(q){return nk2(q)!==nk2(plateKey);});});
    if(DB.meta&&DB.meta.m3Override)delete DB.meta.m3Override[nk2(plateKey)];
    afterChange();m.remove();
  };
}
function toastTx(x){var e=document.getElementById('txToast');if(!e){e=document.createElement('div');e.id='txToast';e.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:24px;z-index:2147483300;background:#10303d;color:#fff;border:1px solid rgba(94,234,212,.55);border-radius:999px;padding:10px 18px;font:700 13.5px system-ui,sans-serif;box-shadow:0 12px 34px rgba(0,0,20,.45)';document.body.appendChild(e);}e.textContent=x;e.style.display='block';clearTimeout(e.__t);e.__t=setTimeout(function(){e.style.display='none';},4000);}
function fill(d){
  var b=d.querySelector('.tx-b'); if(!b||b.__f) return; b.__f=1;
  var g=G[d.getAttribute('data-k')]; if(!g) return;
  b.innerHTML=g.rows.map(function(r,i){
    var x=S.mode==='dxsh'?(Object.keys(g.ds).length>1?'<span class="tx-c">'+E(r.dist)+'</span>':''):S.mode==='dist'?(Object.keys(g.xs).length>1?'<span class="tx-c tx-cd" style="--h:'+hue(r.dx)+'">'+E(r.dx)+'</span>':''):'<span class="tx-c">'+E(r.dist)+'</span><span class="tx-c tx-cd" style="--h:'+hue(r.dx)+'">'+E(r.dx)+'</span>';
    return '<div class="tx-row"><span class="tx-i">'+(i+1)+'</span><span class="tx-plate">'+E(r.plate)+'</span><span class="tx-v"><b>'+E(r.tur)+'</b>'+(r.rus?'<small>'+E(r.rus)+'</small>':'')+'</span><span class="tx-m">'+(r.m3?r.m3+' m³':'—')+' <button type="button" class="tx-ed pm-owner-only" data-p="'+E(r.plate)+'" title="Tahrirlash (m³, tuman, DXSH)" style="border:0;background:none;cursor:pointer;opacity:.8;font-size:14px;padding:0 4px;color:inherit">✎</button></span><span class="tx-x">'+x+(r.man?'<span class="tx-c tx-old">qo\'lda qo\'shilgan</span>':'')+(r.old?'<span class="tx-c tx-old">01.09 ro\'yxatida yo\'q</span>':'')+'</span></div>';
  }).join('');
}
function update(userAct){
  var box=document.getElementById('texBox'); if(!box||typeof DB==='undefined'||!DB.vehicles) return;
  if(!box.__sk) skeleton(box);
  var all=collect();
  var dl=[],dxl=[],tl=[],sd={},sx={},st={};
  all.forEach(function(r){ if(!sd[r.hd]){sd[r.hd]=1;dl.push([r.hd||'__none',r.dist]);} if(!sx[r.dx]){sx[r.dx]=1;dxl.push([r.dx,r.dx]);} if(!st[r.tur]){st[r.tur]=1;tl.push([r.tur,r.tur]);} });
  dl.sort(function(a,b){return a[1].localeCompare(b[1]);});dxl.sort(function(a,b){return a[1].localeCompare(b[1]);});tl.sort(function(a,b){return a[1].localeCompare(b[1]);});
  var q=S.q.trim().toLowerCase(),qn=q.replace(/\s+/g,'');
  var f=all.filter(function(r){
    if(S.dist&&(S.dist==='__none'?r.hd:r.hd!==S.dist)) return false;
    if(S.dxsh&&r.dx!==S.dxsh) return false;
    if(S.tur&&r.tur!==S.tur) return false;
    if(q){ var hay=(r.plate+' '+r.tur+' '+r.rus+' '+r.dx+' '+r.dist).toLowerCase(); if(hay.indexOf(q)<0&&hay.replace(/\s+/g,'').indexOf(qn)<0) return false; }
    return true;
  });
  var $=function(i){return box.querySelector('#'+i);};
  if(!userAct||true){ if(document.activeElement!==$('txD')) opts($('txD'),dl,S.dist,'Hamma tumanlar'); if(document.activeElement!==$('txX')) opts($('txX'),dxl,S.dxsh,'Hamma DXSH'); if(document.activeElement!==$('txT')) opts($('txT'),tl,S.tur,'Hamma turlar'); }
  $('txAll').checked=S.all; box.querySelectorAll('#txM button').forEach(function(b){b.classList.toggle('on',b.dataset.m===S.mode);});
  var waste=f.filter(function(r){return r.cat==='chiqindi';}),m3=0;waste.forEach(function(r){m3+=r.m3;});
  var nd={},nx={};f.forEach(function(r){if(r.hd)nd[r.hd]=1;nx[r.dx]=1;});
  $('txK').innerHTML=[[f.length,'Jami texnika'],[waste.length,'Chiqindi mashinalari'],[m3,'Umumiy sig\'im (m³)'],[Object.keys(nx).length,'DXSH'],[Object.keys(nd).length,'Tuman']].map(function(k){return '<div class="tx-k"><b>'+k[0]+'</b><span>'+k[1]+'</span></div>';}).join('');
  // guruhlash
  G={};var order=[];
  f.forEach(function(r){
    var k,t,sub;
    if(S.mode==='dxsh'){k='x|'+r.mid+'|'+r.dx;t=r.dx;}
    else if(S.mode==='dist'){k='d|'+r.hd;t=r.dist;}
    else{k='t|'+r.tur;t=r.tur;}
    if(!G[k]){G[k]={k:k,t:t,rows:[],ds:{},xs:{}};order.push(k);}
    var g=G[k];g.rows.push(r);g.ds[r.dist]=1;g.xs[r.dx]=1;
  });
  var di={};(DB.districts||[]).forEach(function(d,i){di[d.id]=i;});
  order.sort(function(a,b){var A=G[a],B=G[b];
    if(S.mode==='dist'){var ai=di[A.rows[0].hd],bi=di[B.rows[0].hd];ai=ai===undefined?999:ai;bi=bi===undefined?999:bi;return ai-bi||A.t.localeCompare(B.t);}
    if(S.mode==='tur') return B.rows.length-A.rows.length;
    return A.t.localeCompare(B.t)||Object.keys(A.ds)[0].localeCompare(Object.keys(B.ds)[0]);});
  var openAll=f.length<=40||q.length>0;
  var html=order.map(function(k){var g=G[k];g.rows.sort(function(a,b){return a.plate.localeCompare(b.plate);});
    var m=0;g.rows.forEach(function(r){if(r.cat==='chiqindi')m+=r.m3;});
    var chips=S.mode==='dxsh'?Object.keys(g.ds).map(function(x){return '<span class="tx-c">'+E(x)+'</span>';}).join(''):S.mode==='dist'?Object.keys(g.xs).map(function(x){return '<span class="tx-c tx-cd" style="--h:'+hue(x)+'">'+E(x)+'</span>';}).join(''):'';
    return '<details class="tx-g" data-k="'+E(k)+'"'+(openAll?' open':'')+'><summary><span class="tx-dot" style="--h:'+hue(g.t)+'"></span><span class="tx-t">'+E(g.t)+'</span><span class="tx-chips">'+chips+'</span><span class="tx-n"><b>'+g.rows.length+'</b> ta'+(m?' · '+m+' m³':'')+'</span></summary><div class="tx-b"></div></details>';}).join('');
  $('txL').innerHTML=html||'<div class="tx-empty">Hech narsa topilmadi.</div>';
  if(openAll) box.querySelectorAll('details.tx-g[open]').forEach(fill);
}
window.__pgTexRender=update;
})();

(function(){
function mark(){
  var n=document.getElementById('mBot'); if(!n) return;
  var home=document.body.classList.contains('m-home'),sec=document.body.getAttribute('data-sec')||'';
  var on=home?'home':(['daftar','wialon','solishtirish','texnika'].indexOf(sec)>=0?sec:'more');
  n.querySelectorAll('button').forEach(function(b){b.classList.toggle('on',b.dataset.b===on);});
}
function build(){
  if(document.getElementById('mBot')||!document.body) return;
  var n=document.createElement('nav'); n.id='mBot';
  n.innerHTML=[['home','🏠','Bosh'],['daftar','📓','Daftar'],['wialon','🛰','Wialon'],['solishtirish','⚖️','Solishtirish'],['texnika','🚚','Texnika'],['more','☰','Yana']].map(function(i){return '<button type="button" data-b="'+i[0]+'"><i>'+i[1]+'</i>'+i[2]+'</button>';}).join('');
  n.addEventListener('click',function(e){
    var b=e.target.closest('button[data-b]'); if(!b) return; var k=b.dataset.b;
    if(k==='home'||k==='more'){ var back=document.getElementById('mBack'); if(back) back.click(); try{window.scrollTo(0,0);}catch(x){} return; }
    var tile=document.querySelector('#mHome .mh-tile[data-go="'+k+'"]'); if(tile) tile.click();
  });
  document.body.appendChild(n);
  new MutationObserver(mark).observe(document.body,{attributes:true,attributeFilter:['class','data-sec']});
  mark();
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',build); else build();
})();

document.addEventListener('click',function(e){
  var h=e.target&&e.target.closest&&e.target.closest('#mAh'); if(!h) return;
  var a=document.getElementById('mAlert'); if(!a) return;
  a.classList.toggle('mh-col'); try{localStorage.setItem('pgMhAlert',a.classList.contains('mh-col')?'1':'0');}catch(x){}
},false);

/*CLEANUP-START*/
(function(){
function cleanup(){
  try{
    /* GPS geozona svertkasi: faylda qolib ketgan ESKI natija (23.08.2026) — tugma bosilganda yangisi yoziladi */
    var g=document.getElementById('geoResBox'); if(g&&!g.__c){ g.__c=1; if(/23\.08\.2026/.test(g.textContent||'')) g.innerHTML=''; }
    /* Reestr endi yangi ro'yxat bilan avtomatik qo'llanadi: eski «355 ta» tugmasi keraksiz */
    document.querySelectorAll('button[onclick*="loadViloyatReestr"]').forEach(function(b){b.parentNode&&b.parentNode.removeChild(b);});
    var h=document.querySelector('#dupCard .hint');
    if(h&&!h.__c){ h.__c=1; h.innerHTML='Bir xil (raqam + haydovchi + m³ + vaqt) qatorlar <b>GPS qatnovlaridan ko\'proq</b> yozilgan. Ehtimol bitta rasm daftarga qayta-qayta qo\'shilgan. «−1 ta o\'chirish» faqat bitta ortiqcha qatorni olib tashlaydi («Ortga qaytarish» bilan qaytadi). GPS qatnovi bilan teng sonli qatorlar bu yerda ko\'rsatilmaydi.'; }
  }catch(e){}
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',cleanup); else cleanup();
setTimeout(cleanup,500);
})();

/*CLEANUP-END*/

/*DEADLINE-START*/
(function(){
function ui(){
  try{
    var r=document.getElementById('tgRem'); if(!r||document.getElementById('tgDays')) return;
    var row=r.parentNode, d=document.createElement('div'); d.className='row'; d.style.cssText='gap:10px;align-items:center;margin:4px 0;flex-wrap:wrap';
    d.innerHTML='<label>Xabar yozuvi:</label><select id="tgLang" data-nocyr="1"><option value="new">Yangi lotin alifbosi (ö, ğ, ş, ç)</option><option value="cyr">Кирилл ёзуви</option></select><label>Xabar turi:</label><select id="tgTpl"><option value="ogoh">🔴 Qisqa ogohlantirish (muddat bugun, bildirgi)</option><option value="kecha">Batafsil: kechagi daftar — bugunning o\'zida bartaraf etish</option><option value="std">Oldingi ko\'rinish (muddat + bildirgi)</option></select><label>Yozish muddati (Telegram xabarida):</label><select id="tgDays"><option value="0">Bugunning o\'zida</option><option value="1">1 kun</option><option value="2">2 kun</option><option value="3">3 kun</option><option value="4">4 kun</option><option value="5">5 kun</option><option value="7">7 kun</option></select><span class="hint" style="margin:0">Xabardagi «Oxirgi muddat» bugundan shuncha kun keyingi sana bo\'ladi. Masalan: 15.12 daftari 16.12 da berilsa, «Bugunning o\'zida» = 16.12.</span>';
    row.parentNode.insertBefore(d,row.nextSibling);
    d.querySelector('#tgDays').onchange=function(){ DB.meta=DB.meta||{}; DB.meta.tgDays=+this.value; var tt=document.getElementById('tgTpl'); if(tt&&!DB.meta.tgTpl) DB.meta.tgTpl=tt.value; dirty(); };
    d.querySelector('#tgLang').onchange=function(){ DB.meta=DB.meta||{}; DB.meta.tgLang=this.value; dirty(); };
    d.querySelector('#tgTpl').onchange=function(){ DB.meta=DB.meta||{}; DB.meta.tgTpl=this.value; if(this.value==='kecha'&&DB.meta.tgDays==null){} dirty(); fill(); };
  }catch(e){}
}
function fill(){ if(typeof DB==='undefined'||!DB.meta) return; var tp=DB.meta.tgTpl||'ogoh', s=document.getElementById('tgDays'), t=document.getElementById('tgTpl'); if(t) t.value=tp; var lg=document.getElementById('tgLang'); if(lg) lg.value=DB.meta.tgLang==='cyr'?'cyr':'new'; if(s) s.value=String(DB.meta.tgTpl&&DB.meta.tgDays!=null?DB.meta.tgDays:(tp==='std'?3:0)); }
var ra=window.renderAll;
if(typeof ra==='function'&&!ra.__dl){ var w=function(){ var r=ra.apply(this,arguments); try{ui();fill();}catch(e){} return r; }; w.__dl=1; window.renderAll=w; }
})();

/*DEADLINE-END*/

/*NLDICT-START*/
(function(){
function nlCard(){
  var soz=document.getElementById('p-soz'); if(!soz||typeof DB==='undefined'||!DB.meta) return;
  var c=document.getElementById('nlCard'), d=DB.meta.nlDict||{};
  var txt=Object.keys(d).map(function(k){return k+' = '+d[k];}).join('\n');
  if(!c){
    c=document.createElement('div'); c.id='nlCard'; c.className='card'; soz.insertBefore(c,soz.children[2]||null);
    c.innerHTML='<h3>📖 Nomlar lug\'ati (kirill → yangi lotin)</h3><div class="hint">Kirill yozuvidagi nomlar (korxona, tuman, texnika turi) dastur ichida avtomatik yangi lotinga o\'giriladi. Biror nom noto\'g\'ri chiqsa, shu yerga <b>kirill = lotin</b> ko\'rinishida qo\'shing (har qatorga bittadan). Masalan: <code data-nocyr>Сайд = Said</code>. Bu faqat ko\'rinishga ta\'sir qiladi, ma\'lumotga tegmaydi.</div><textarea id="nlTxt" rows="5" style="width:100%;box-sizing:border-box" placeholder="Сайд = Said"></textarea><div style="margin-top:8px;display:flex;gap:10px;align-items:center;flex-wrap:wrap"><button class="btn" id="nlSave" type="button">💾 Lug\'atni saqlash</button><span class="hint" id="nlMsg" style="margin:0"></span></div>';
    c.querySelector('#nlSave').onclick=function(){
      var m={}; c.querySelector('#nlTxt').value.split(/\n+/).forEach(function(l){var i=l.indexOf('=');if(i<1)return;var k=l.slice(0,i).trim().toLowerCase(),v=l.slice(i+1).trim();if(k&&v)m[k]=v;});
      DB.meta.nlDict=m; dirty(); if(window.__pgNlSet)window.__pgNlSet(m);
      c.querySelector('#nlMsg').textContent='✅ Saqlandi ('+Object.keys(m).length+' ta nom)';
    };
  }
  var ta=c.querySelector('#nlTxt'); if(ta&&document.activeElement!==ta&&ta.__sig!==txt){ta.value=txt;ta.__sig=txt;}
}
function sync(){ try{ var s=JSON.stringify((DB.meta||{}).nlDict||{}); if(s!==window.__nlSig){window.__nlSig=s; if(window.__pgNlSet)window.__pgNlSet((DB.meta||{}).nlDict||{});} }catch(e){} }
var ra=window.renderAll;
if(typeof ra==='function'&&!ra.__nl){ var w=function(){ var r=ra.apply(this,arguments); try{sync();nlCard();}catch(e){} return r; }; w.__nl=1; window.renderAll=w; }
})();

/*NLDICT-END*/








/*OYLIK-START*/
(function(){
var MON=['Yanvar','Fevral','Mart','Aprel','May','Iyun','Iyul','Avgust','Sentabr','Oktabr','Noyabr','Dekabr'];
var S={ym:'',view:'dist',dist:'all',unit:'r',edG:false};
var AG=null,AGS='',ST=null;
function E(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function F(n){n=Math.round(+n||0);return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');}
function mName(ym){var a=ym.split('-');return MON[+a[1]-1]+' '+a[0];}
function MD(){DB.meta=DB.meta||{};DB.meta.mdata=DB.meta.mdata||{};return DB.meta.mdata;}
function mm(ym){var m=MD();return m[ym]||(m[ym]={d:{},x:{}});}
var dt=null;function dirtyLater(){clearTimeout(dt);dt=setTimeout(function(){try{dirty();}catch(e){}},500);}
function sig(){
  var ks=Object.keys(DB.gps||{}),n=0,i;for(i=0;i<ks.length;i++)n+=(DB.gps[ks[i]]||[]).length;
  var m3=0,vk=Object.keys(DB.vehicles||{});for(i=0;i<vk.length;i++)m3+=(+DB.vehicles[vk[i]].m3||0);
  var pl=0;(DB.mchj||[]).forEach(function(m){pl+=(m.plates||[]).length;});
  return ks.length+'|'+n+'|'+m3+'|'+pl+'|'+Object.keys(DB.journal||{}).length;
}
function agg(){
  var s=sig(); if(AG&&AGS===s) return AG; AGS=s;
  var m3of=svodM3Index(),dxc={},A={m:{}};
  function dxN(pl,d){var k=pl+'|'+d;if(dxc[k]!==undefined)return dxc[k];var mj=null;try{mj=mchjForPlate(pl,d);}catch(e){}return dxc[k]=(mj&&mj.name)?mj.name:'DXSH aniqlanmagan';}
  function M(ym){return A.m[ym]||(A.m[ym]={dist:{},dx:{},day:{},jr:{}});}
  Object.keys(DB.gps||{}).sort().forEach(function(date){
    var rows=mergedGpsForDay(date)||[]; if(!rows.length) return; var mo=M(date.slice(0,7)),day=mo.day[date]=mo.day[date]||{};
    rows.forEach(function(r){
      var d=distForGeo(r.geozone); if(!d) return; var m=m3of(r.plate)||0;
      var a=mo.dist[d]||(mo.dist[d]={g:0,gm:0}); a.g++; a.gm+=m;
      var nm=dxN(r.plate,d), x=mo.dx[nm]||(mo.dx[nm]={}), xd=x[d]||(x[d]={g:0,gm:0}); xd.g++; xd.gm+=m;
      var dd=day[nm]||(day[nm]={}), dy=dd[d]||(dd[d]={g:0,gm:0}); dy.g++; dy.gm+=m;
    });
  });
  Object.keys(DB.journal||{}).forEach(function(date){
    var jd=DB.journal[date],mo=M(date.slice(0,7));
    Object.keys(jd).forEach(function(d){var rows=jd[d]||[];if(!rows.length)return;var a=mo.jr[d]||(mo.jr[d]={r:0,m:0});rows.forEach(function(x){a.r++;a.m+=(+x.m3||0);});});
  });
  Object.keys(MD()).forEach(function(ym){M(ym);});
  AG=A; return A;
}
function eom(ym){var a=ym.split('-'),d=new Date(+a[0],+a[1],0).getDate();return ym+'-'+(d<10?'0'+d:d);}
function dr(kind,dist,dx,from,to){return kind+'|'+dist+'|'+(dx?encodeURIComponent(dx):'')+'|'+from+'|'+to;}
function months(){return Object.keys(agg().m).sort();}
function has(v){return v!==undefined&&v!==null&&v!=='';}
function val(ym,d){
  var A=agg().m[ym]||{dist:{},jr:{}},o=((MD()[ym]||{}).d||{})[d]||{},a=A.dist[d]||{g:0,gm:0},j=A.jr[d]||null;
  return {
    g:has(o.gr)?+o.gr:a.g, gm:has(o.gm)?+o.gm:a.gm,
    jr:has(o.jr)?+o.jr:(j?j.r:null), jm:has(o.jm)?+o.jm:(j?j.m:null),
    a:a, j:j, o:o
  };
}
function dxv(ym,nm,d){
  var A=agg().m[ym]||{dx:{}},a=((A.dx[nm]||{})[d])||{g:0,gm:0},o=((MD()[ym]||{}).x||{})[nm+'|'+d];
  return o?{g:+o.r||0,gm:+o.m||0,man:true}:{g:a.g,gm:a.gm,man:false};
}
function activeD(){return (DB.districts||[]).filter(function(d){return d.active!==false;});}
function dname(id){var d=(DB.districts||[]).find(function(x){return x.id===id;});return d?d.name:id;}
/* ---------- skelet ---------- */
function skeleton(box){
  box.innerHTML='<div class="ol-head"><h2>📊 Oyma-oy hisobot</h2><div class="ol-sub">GPS (texnika m³ bo\'yicha) va daftar — tuman va DXSH kesimida. Daftar raqamlarini o\'zingiz kiritasiz, ular avtomatik saqlanadi.</div></div>'
   +'<div class="ol-bar"><select id="olM"></select><input type="month" id="olAdd" title="Yangi oy"><button class="btn ghost sm" type="button" id="olAddB">➕ Oy qo\'shish</button>'
   +'<div class="tx-seg" id="olV"><button data-v="dist">Tuman kesimi</button><button data-v="dx">DXSH kesimi</button><button data-v="day">Kunma-kun</button><button data-v="trend">Oyma-oy</button></div>'
   +'<button class="btn ghost sm" type="button" id="olCsv">⬇ Excel (CSV)</button></div>'
   +'<div class="ol-opt" id="olO"></div><div id="olL"></div><div class="ol-note" id="olN"></div>';
  var $=function(i){return box.querySelector('#'+i);};
  $('olM').onchange=function(){S.ym=this.value;render();};
  $('olV').addEventListener('click',function(e){var b=e.target.closest('button[data-v]');if(!b)return;S.view=b.dataset.v;render();});
  $('olAddB').onclick=function(){var v=$('olAdd').value;if(!v)return;mm(v);S.ym=v;dirtyLater();AG=null;render();};
  $('olCsv').onclick=csv;
  box.addEventListener('input',function(e){var t=e.target;if(!t.classList||!t.classList.contains('ol-in'))return;onInput(t);});
  box.addEventListener('click',function(e){
    var ed=e.target.closest('.ol-ed'); if(ed){editDx(ed.closest('td[data-x]'));return;}
    var el=e.target.closest('[data-dr]'); if(!el||!window.__pgDrill) return; var p=el.dataset.dr.split('|');
    window.__pgDrill({kind:p[0],dist:p[1]||'all',dx:p[2]?decodeURIComponent(p[2]):null,from:p[3],to:p[4],title:'Oyma-oy hisobot'});
  });
  box.__sk=1;
}
function opts(){
  var o=document.getElementById('olO');if(!o)return;var h='';
  if(S.view==='dist'){h='<label><input type="checkbox" id="olEg"'+(S.edG?' checked':'')+'> GPS raqamlarini ham qo\'lda tuzatish</label><span>Katakcha bo\'sh qolsa — avtomatik qiymat olinadi (kulrang yozuv).</span>';}
  else if(S.view==='dx'){h='<label>Ko\'rsatish: <select id="olU"><option value="r"'+(S.unit==='r'?' selected':'')+'>Reys</option><option value="m"'+(S.unit==='m'?' selected':'')+'>m³</option></select></label><span>Raqamni bossangiz — batafsil (qaysi mashina, qaysi kun, GPS vaqti); ✎ belgisi bilan qo\'lda o\'zgartirasiz.</span>';}
  else{var ds=activeD();h='<label>Tuman: <select id="olD"><option value="all">🌐 Barcha tumanlar</option>'+ds.map(function(d){return '<option value="'+d.id+'"'+(S.dist===d.id?' selected':'')+'>'+E(d.name)+'</option>';}).join('')+'</select></label><label>Ko\'rsatish: <select id="olU"><option value="r"'+(S.unit==='r'?' selected':'')+'>Reys</option><option value="m"'+(S.unit==='m'?' selected':'')+'>m³</option></select></label>';}
  o.innerHTML=h;
  var g=o.querySelector('#olEg');if(g)g.onchange=function(){S.edG=this.checked;render();};
  var u=o.querySelector('#olU');if(u)u.onchange=function(){S.unit=this.value;render();};
  var d=o.querySelector('#olD');if(d)d.onchange=function(){S.dist=this.value;render();};
}
/* ---------- tuman kesimi ---------- */
function viewDist(){
  var ym=S.ym,ds=activeD(),rows=ds.map(function(d){return {d:d,v:val(ym,d.id)};});
  var some=rows.filter(function(r){return r.v.g||r.v.gm||r.v.jr!==null||has(r.v.o.jr)||has(r.v.o.jm);});
  if(some.length) rows=some;
  var h='<div class="ol-sc"><table class="data ol-t" id="olTd"><thead><tr><th>Tuman</th><th>GPS reys</th><th>GPS m³</th><th>Daftar reys</th><th>Daftar m³</th><th>Farq reys</th><th>Farq m³</th><th>Moslik</th><th>Yozilmagan</th><th>GPS tasdiqlamagan</th></tr></thead><tbody>';
  rows.forEach(function(r){
    var id=r.d.id,v=r.v,o=v.o,only=/^andijon shahar/i.test(r.d.name);
    function inp(k,auto,man){var a=(auto===null||auto===undefined)?'':Math.round(auto);return '<input type="number" step="any" class="ol-in'+(man?' man':'')+'" data-k="'+k+'" data-d="'+id+'" placeholder="'+a+'" value="'+(man?o[k]:'')+'">';}
    var gcell=S.edG?'<td>'+inp('gr',v.a.g,has(o.gr))+'</td><td>'+inp('gm',v.a.gm,has(o.gm))+'</td>':'<td'+(has(o.gr)?' class="ol-man"':'')+'>'+F(v.g)+'</td><td'+(has(o.gm)?' class="ol-man"':'')+'>'+F(v.gm)+'</td>';
    h+='<tr data-d="'+id+'"><td>'+E(r.d.name)+(only?' <small>faqat GPS</small>':'')+'</td>'+gcell
      +(only?'<td>—</td><td>—</td>':'<td>'+inp('jr',v.j?v.j.r:null,has(o.jr))+(v.j&&!has(o.jr)?'<small>daftardan</small>':'')+'</td><td>'+inp('jm',v.j?v.j.m:null,has(o.jm))+(v.j&&!has(o.jm)?'<small>daftardan</small>':'')+'</td>')
      +'<td data-c="dr"></td><td data-c="dm"></td><td data-c="pc"></td><td data-c="ms">⏳</td><td data-c="ex">⏳</td></tr>';
  });
  h+='<tr class="ol-tot" id="olTot"><td>JAMI</td><td data-t="g"></td><td data-t="gm"></td><td data-t="jr"></td><td data-t="jm"></td><td data-t="dr"></td><td data-t="dm"></td><td data-t="pc"></td><td data-t="ms"></td><td data-t="ex"></td></tr></tbody></table></div>';
  document.getElementById('olL').innerHTML=h;recalc();loadMiss();
  document.getElementById('olN').innerHTML='<b>Farq</b> = Daftar − GPS (manfiy — GPSda ko\'p, daftarga yozilmagan). <b>GPS m³</b> = har bir GPS reysi × shu mashinaning texnikalar ro\'yxatidagi m³ i. <b>Daftar</b> raqamlarini siz kiritasiz; kiritilmasa, kunlik daftardan avtomatik olinadi. <b>Moslik</b> = Daftar reys / GPS reys. <b>Yozilmagan</b> va <b>GPS tasdiqlamagan</b> raqamini bossangiz — aynan qaysi mashina, qaysi kun va GPS vaqti ko\'rinadi (faqat kunlik daftar yuritilgan oylar uchun).';
}
function monthHasJ(ym,d){var j=(agg().m[ym]||{jr:{}}).jr[d];return !!j&&j.r>0;}
function loadMiss(){
  var ym=S.ym;
  setTimeout(function(){
    if(S.ym!==ym||S.view!=='dist') return;
    var R; try{R=svodCompute(ym+'-01',eom(ym),'all');}catch(e){return;}
    var tm=0,te=0,any=false,f=ym+'-01',t=eom(ym);
    document.querySelectorAll('#olTd tbody tr[data-d]').forEach(function(tr){
      var id=tr.dataset.d,b=R.byDist[id]||{miss:0,extra:0},ms=tr.querySelector('[data-c="ms"]'),ex=tr.querySelector('[data-c="ex"]');
      if(!ms||!ex) return;
      if(!monthHasJ(ym,id)){ms.textContent='—';ex.textContent='—';return;}
      any=true;tm+=b.miss;te+=b.extra;
      ms.innerHTML=b.miss?'<span class="ol-lk bad" data-dr="'+dr('miss',id,'',f,t)+'" title="Qaysi mashina, qaysi kun, GPS vaqti">'+F(b.miss)+'</span>':'0';
      ex.innerHTML=b.extra?'<span class="ol-lk warn" data-dr="'+dr('extra',id,'',f,t)+'" title="Daftarda GPSdan ko\'p yozilgan">'+F(b.extra)+'</span>':'0';
    });
    var tt=document.getElementById('olTot'); if(tt){
      var a=tt.querySelector('[data-t="ms"]'),c=tt.querySelector('[data-t="ex"]');
      if(a)a.innerHTML=any?'<span class="ol-lk bad" data-dr="'+dr('miss','all','',f,t)+'">'+F(tm)+'</span>':'—';
      if(c)c.innerHTML=any?'<span class="ol-lk warn" data-dr="'+dr('extra','all','',f,t)+'">'+F(te)+'</span>':'—';
    }
  },60);
}
function sgn(n){return n>0?'+'+F(n):(n<0?'−'+F(-n):'0');}
function cls(n){return n>0?'ol-ng':(n<0?'ol-dn':'ol-ok');}
function recalc(){
  var tb=document.getElementById('olTd');if(!tb)return;var T={g:0,gm:0,jr:0,jm:0,hasJ:false,hasM:false,gj:0},ym=S.ym;
  tb.querySelectorAll('tbody tr[data-d]').forEach(function(tr){
    var v=val(ym,tr.dataset.d),only=tr.children[3]&&tr.children[3].textContent==='—'&&!tr.querySelector('input[data-k="jr"]');
    T.g+=v.g;T.gm+=v.gm;
    var dr=tr.querySelector('[data-c="dr"]'),dm=tr.querySelector('[data-c="dm"]'),pc=tr.querySelector('[data-c="pc"]');
    if(only||v.jr===null){dr.textContent='—';dm.textContent='—';pc.textContent='—';return;}
    T.jr+=v.jr;T.hasJ=true;T.gj+=v.g;
    var d1=v.jr-v.g;dr.textContent=sgn(d1);dr.className=cls(d1<0?-1:(d1>0?1:0));
    if(v.jm===null){dm.textContent='—';}else{T.jm+=v.jm;T.hasM=true;var d2=v.jm-v.gm;dm.textContent=sgn(d2);dm.className=cls(d2<0?-1:(d2>0?1:0));}
    pc.textContent=v.g?(Math.round(v.jr/v.g*1000)/10)+'%':'—';
  });
  var t=document.getElementById('olTot');if(!t)return;
  function set(k,x){var c=t.querySelector('[data-t="'+k+'"]');if(c)c.textContent=x;}
  set('g',F(T.g));set('gm',F(T.gm));set('jr',T.hasJ?F(T.jr):'—');set('jm',T.hasM?F(T.jm):'—');
  var dr=T.hasJ?T.jr-T.gj:null;set('dr',dr===null?'—':sgn(dr));set('dm',T.hasM?sgn(T.jm-T.gm):'—');set('pc',T.hasJ&&T.gj?(Math.round(T.jr/T.gj*1000)/10)+'%':'—');
}
function onInput(t){
  var ym=S.ym,d=t.dataset.d,k=t.dataset.k;if(!d||!k)return;
  var o=mm(ym).d[d]||(mm(ym).d[d]={});
  if(t.value===''){delete o[k];t.classList.remove('man');}else{o[k]=+t.value;t.classList.add('man');}
  if(!Object.keys(o).length)delete mm(ym).d[d];
  dirtyLater();recalc();
}
/* ---------- DXSH kesimi ---------- */
function viewDx(){
  var ym=S.ym,A=agg().m[ym]||{dx:{}},dxs=Object.keys(A.dx),mdx=(MD()[ym]||{}).x||{};
  Object.keys(mdx).forEach(function(k){var n=k.split('|')[0];if(dxs.indexOf(n)<0)dxs.push(n);});
  var dsSet={};dxs.forEach(function(n){Object.keys(A.dx[n]||{}).forEach(function(d){dsSet[d]=1;});});Object.keys(mdx).forEach(function(k){dsSet[k.split('|')[1]]=1;});
  var order=(DB.districts||[]).map(function(d){return d.id;}),ds=Object.keys(dsSet).sort(function(a,b){return order.indexOf(a)-order.indexOf(b);});
  var u=S.unit,tot={},rowT={};
  dxs.forEach(function(n){rowT[n]={g:0,gm:0};ds.forEach(function(d){var v=dxv(ym,n,d);rowT[n].g+=v.g;rowT[n].gm+=v.gm;var c=tot[d]||(tot[d]={g:0,gm:0});c.g+=v.g;c.gm+=v.gm;});});
  dxs.sort(function(a,b){return (u==='r'?rowT[b].g-rowT[a].g:rowT[b].gm-rowT[a].gm);});
  var h='<div class="ol-sc"><table class="data ol-t"><thead><tr><th>DXSH</th>'+ds.map(function(d){return '<th>'+E(dname(d).replace(/ tumani$/,''))+'</th>';}).join('')+'<th>JAMI</th></tr></thead><tbody>';
  function cell(g,gm){return u==='r'?F(g)+'<small>'+F(gm)+' m³</small>':F(gm)+'<small>'+F(g)+' reys</small>';}
  dxs.forEach(function(n){
    h+='<tr><td>'+E(n)+'</td>';
    ds.forEach(function(d){var v=dxv(ym,n,d);h+='<td class="ol-cell'+(v.man?' ol-man':'')+'" data-x="'+E(n)+'" data-dd="'+d+'">'+((v.g||v.gm)?'<span class="ol-lk" data-dr="all|'+d+'|'+encodeURIComponent(n)+'|'+ym+'-01|'+eom(ym)+'" title="Batafsil: qaysi mashina, qaysi kun">'+cell(v.g,v.gm)+'</span>':'<span style="opacity:.35">—</span>')+'<span class="ol-ed" title="Qo\'lda o\'zgartirish">✎</span></td>';});
    h+='<td><b>'+cell(rowT[n].g,rowT[n].gm)+'</b></td></tr>';
  });
  var gg=0,gm=0;ds.forEach(function(d){gg+=tot[d].g;gm+=tot[d].gm;});
  h+='<tr class="ol-tot"><td>JAMI</td>'+ds.map(function(d){return '<td>'+cell(tot[d].g,tot[d].gm)+'</td>';}).join('')+'<td>'+cell(gg,gm)+'</td></tr></tbody></table></div>';
  document.getElementById('olL').innerHTML=dxs.length?h:'<div class="tx-empty">Bu oy uchun GPS ma\'lumot yo\'q.</div>';
  document.getElementById('olN').innerHTML='Qaysi DXSH mashinalari qaysi tumanga <b>GPS bo\'yicha</b> kirgani ko\'rsatilgan. m³ — texnikalar ro\'yxatidagi sig\'imdan. Sariq chiziqli katakchalar qo\'lda o\'zgartirilgan. Raqamni bossangiz, o\'sha DXSH ning shu tumanga kirgan mashinalari kun va GPS vaqti bilan ochiladi.';
}
function editDx(c){
  var n=c.dataset.x,d=c.dataset.dd,ym=S.ym,cur=dxv(ym,n,d);
  var r=prompt(n+' — '+dname(d)+'\nReys va m³ ni vergul bilan yozing (masalan: 120, 840).\nBo\'sh qoldirsangiz — avtomatik qiymat qaytadi.',cur.g+', '+cur.gm);
  if(r===null)return;
  var x=mm(ym).x;
  if(!String(r).trim()){delete x[n+'|'+d];}
  else{var p=String(r).split(/[,;\s]+/).filter(Boolean).map(Number);if(p.length<1||p.some(isNaN)){alert('Raqam kiriting.');return;}x[n+'|'+d]={r:p[0],m:p.length>1?p[1]:cur.gm};}
  dirtyLater();render();
}
/* ---------- kunma-kun ---------- */
function viewDay(){
  var ym=S.ym,A=agg().m[ym]||{day:{}},y=+ym.slice(0,4),mo=+ym.slice(5,7),n=new Date(y,mo,0).getDate(),dists=S.dist;
  var names={};Object.keys(A.day||{}).forEach(function(dt){Object.keys(A.day[dt]).forEach(function(nm){var dd=A.day[dt][nm];Object.keys(dd).forEach(function(d){if(dists==='all'||dists===d)names[nm]=1;});});});
  var nl=Object.keys(names),u=S.unit,key=u==='r'?'g':'gm',rows=[],cum=0,tot={};
  var days=[];for(var i=1;i<=n;i++){days.push(ym+'-'+(i<10?'0'+i:i));}
  var h='<div class="ol-sc"><table class="data ol-t"><thead><tr><th>Sana</th>'+nl.map(function(x){return '<th>'+E(x)+'</th>';}).join('')+'<th>Kun jami</th><th>Oy bo\'yicha yig\'ilgan</th></tr></thead><tbody>';
  days.forEach(function(dt){
    var dd=(A.day||{})[dt]||{},sum=0,tds='';
    nl.forEach(function(nm){var v=0,x=dd[nm]||{};Object.keys(x).forEach(function(d){if(dists==='all'||dists===d)v+=x[d][key];});sum+=v;tot[nm]=(tot[nm]||0)+v;tds+='<td>'+(v?'<span class="ol-lk" data-dr="all|'+dists+'|'+encodeURIComponent(nm)+'|'+dt+'|'+dt+'">'+F(v)+'</span>':'<span style="opacity:.3">·</span>')+'</td>';});
    cum+=sum;h+='<tr><td>'+dt.slice(8)+'.'+dt.slice(5,7)+'</td>'+tds+'<td><b>'+(sum?F(sum):'—')+'</b></td><td>'+F(cum)+'</td></tr>';
  });
  h+='<tr class="ol-tot"><td>JAMI</td>'+nl.map(function(nm){return '<td>'+F(tot[nm]||0)+'</td>';}).join('')+'<td>'+F(cum)+'</td><td>'+F(cum)+'</td></tr></tbody></table></div>';
  document.getElementById('olL').innerHTML=nl.length?h:'<div class="tx-empty">Bu oy / tuman uchun GPS ma\'lumot yo\'q.</div>';
  document.getElementById('olN').innerHTML='Har bir kun uchun DXSH lar kesimida GPS bo\'yicha '+(u==='r'?'reys':'m³')+' ko\'rsatilgan. Oxirgi ustun — oy boshidan yig\'ilib borayotgan jami. Raqamni bossangiz — o\'sha kuni qaysi mashinalar kirgani (GPS vaqti bilan) ko\'rinadi.';
}
/* ---------- oyma-oy ---------- */
function sumD(ym,dist){
  var r={g:0,gm:0,jr:null,jm:null};
  activeD().forEach(function(d){if(dist!=='all'&&dist!==d.id)return;var v=val(ym,d.id);r.g+=v.g;r.gm+=v.gm;if(v.jr!==null){r.jr=(r.jr||0)+v.jr;}if(v.jm!==null){r.jm=(r.jm||0)+v.jm;}});
  return r;
}
function chg(a,b){if(!b)return '<span style="opacity:.4">—</span>';var p=(a-b)/b*100;var s=(p>0?'▲ +':(p<0?'▼ −':'■ '))+Math.abs(Math.round(p*10)/10)+'%';return '<span class="'+(p>0?'ol-up':(p<0?'ol-dn':''))+'">'+s+'</span>';}
function viewTrend(){
  var ms=months().filter(function(m){return agg().m[m].dist&&Object.keys(agg().m[m].dist).length||Object.keys(agg().m[m].jr).length||MD()[m];}),dist=S.dist,u=S.unit;
  var mx=1;var data=ms.map(function(m){var s=sumD(m,dist);mx=Math.max(mx,s.g);return {m:m,s:s};});
  var h='<div class="ol-sc"><table class="data ol-t"><thead><tr><th>Oy</th><th>GPS reys</th><th>O\'zgarish</th><th>GPS m³</th><th>O\'zgarish</th><th>Daftar reys</th><th>Daftar m³</th><th>Farq reys</th></tr></thead><tbody>';
  data.forEach(function(x,i){var p=i?data[i-1].s:null,s=x.s,d=s.jr===null?null:s.jr-s.g;
    h+='<tr><td><span class="ol-lk" data-dr="miss|'+dist+'||'+x.m+'-01|'+eom(x.m)+'" title="Shu oydagi yozilmagan qatnovlar">'+mName(x.m)+'</span></td><td>'+F(s.g)+'<span class="ol-bar2" style="width:'+Math.round(s.g/mx*70)+'px"></span></td><td>'+(p?chg(s.g,p.g):'—')+'</td><td>'+F(s.gm)+'</td><td>'+(p?chg(s.gm,p.gm):'—')+'</td><td>'+(s.jr===null?'—':F(s.jr))+'</td><td>'+(s.jm===null?'—':F(s.jm))+'</td><td class="'+(d===null?'':cls(d))+'">'+(d===null?'—':sgn(d))+'</td></tr>';});
  h+='</tbody></table></div>';
  // DXSH x oylar
  var dxn={};ms.forEach(function(m){var A=agg().m[m];Object.keys(A.dx).forEach(function(n){Object.keys(A.dx[n]).forEach(function(d){if(dist==='all'||dist===d)dxn[n]=1;});});});
  var nl=Object.keys(dxn),key=u==='r'?'g':'gm';
  h+='<h3 style="margin:18px 0 8px">DXSH lar oyma-oy ('+(u==='r'?'reys':'m³')+')</h3><div class="ol-sc"><table class="data ol-t"><thead><tr><th>DXSH</th>'+ms.map(function(m){return '<th>'+mName(m).replace(/ \d{4}$/,'')+' '+m.slice(2,4)+'</th>';}).join('')+'</tr></thead><tbody>';
  nl.forEach(function(n){h+='<tr><td>'+E(n)+'</td>'+ms.map(function(m){var v=0;var A=agg().m[m];Object.keys(A.dx[n]||{}).forEach(function(d){if(dist==='all'||dist===d)v+=dxv(m,n,d)[key];});return '<td>'+(v?F(v):'<span style="opacity:.3">·</span>')+'</td>';}).join('')+'</tr>';});
  h+='</tbody></table></div>';
  document.getElementById('olL').innerHTML=ms.length?h:'<div class="tx-empty">Ma\'lumot yo\'q.</div>';
  document.getElementById('olN').innerHTML='Har oy uchun GPS (texnika m³ i bo\'yicha) va daftar jami; <b>O\'zgarish</b> — oldingi oyga nisbatan o\'sish (▲) yoki kamayish (▼). Oy nomini bossangiz — shu oydagi yozilmagan qatnovlar (mashina, kun, GPS vaqti) ochiladi.';
}
/* ---------- umumiy ---------- */
function render(){
  var box=document.getElementById('olBox');if(!box||typeof DB==='undefined'||!DB.gps)return;
  if(!box.__sk)skeleton(box);
  var ms=months(),sel=box.querySelector('#olM');
  if(!S.ym||ms.indexOf(S.ym)<0){var g=ms.filter(function(m){return Object.keys(agg().m[m].dist).length;});S.ym=(g.length?g[g.length-1]:ms[ms.length-1])||'';}
  sel.innerHTML=ms.slice().reverse().map(function(m){return '<option value="'+m+'"'+(m===S.ym?' selected':'')+'>'+mName(m)+'</option>';}).join('');
  box.querySelectorAll('#olV button').forEach(function(b){b.classList.toggle('on',b.dataset.v===S.view);});
  opts();
  if(!S.ym){document.getElementById('olL').innerHTML='<div class="tx-empty">Ma\'lumot yo\'q.</div>';return;}
  ({dist:viewDist,dx:viewDx,day:viewDay,trend:viewTrend})[S.view]();
}
function csv(){
  var tbs=document.querySelectorAll('#olL table');if(!tbs.length)return;var out=[];
  tbs.forEach(function(tb,i){if(i)out.push('');tb.querySelectorAll('tr').forEach(function(tr){out.push([].map.call(tr.children,function(c){var inp=c.querySelector('input');var tx=inp?(inp.value||inp.placeholder):c.textContent;return '"'+String(tx).replace(/\s+/g,' ').trim().replace(/"/g,'""')+'"';}).join(';'));});});
  var blob=new Blob(['\uFEFF'+out.join('\r\n')],{type:'text/csv;charset=utf-8'}),a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download='oyma-oy-hisobot_'+S.view+'_'+S.ym+'.csv';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},500);
}
window.__pgOlRender=render;
})();

(function(){
var LEG={d1787197556826:'d1789972297678',andijonsh:'d1789972307931',asaka:'d1789972318760',buloqboshi:'d1789972327374',oltinkol:'d1789972335610',andijontn:'d1789972345484'};
var CFG={svodDist:{},annexDist:{},ymDist:{},drDist:{},uaDist:{},nVehDist:{inactive:true,extra:[['izboskan','Izboskan tumani']]}};
var ALL={all:'🌐 Barcha tumanlar','__all':'🌐 Barcha tumanlar'};
function sync(){
  try{
    if(typeof DB==='undefined'||!DB.districts||!DB.districts.length) return;
    var sig=DB.districts.map(function(d){return d.id+(d.active===false?'0':'1')+d.name;}).join('|');
    Object.keys(CFG).forEach(function(id){
      var s=document.getElementById(id); if(!s||s.__ds===sig) return;
      var cur=LEG[s.value]||s.value, cfg=CFG[id], h='', k;
      for(var i=0;i<s.options.length;i++){ var o=s.options[i]; if(o.value===''||ALL[o.value]) h+='<option value="'+o.value+'">'+(ALL[o.value]||o.textContent)+'</option>'; }
      DB.districts.filter(function(d){return cfg.inactive||d.active!==false;}).forEach(function(d){ h+='<option value="'+d.id+'">'+esc(d.name)+'</option>'; });
      (cfg.extra||[]).forEach(function(x){ h+='<option value="'+x[0]+'">'+x[1]+'</option>'; });
      s.innerHTML=h; var ok=false; for(k=0;k<s.options.length;k++) if(s.options[k].value===cur) ok=true;
      s.value=ok?cur:(s.options[0]?s.options[0].value:''); s.__ds=sig;
    });
  }catch(e){}
}
var ra=window.renderAll;
if(typeof ra==='function'&&!ra.__sd){ var w=function(){ sync(); return ra.apply(this,arguments); }; w.__sd=1; window.renderAll=w; }
})();

/*OYLIK-END*/
/*DRILL-START*/
(function(){
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function fd(d){var a=String(d).split('-');return a[2]+'.'+a[1]+'.'+a[0];}
var CACHE={rev:null,days:{}},dxc={},ST=null,run=0;
function dxN(pl,d){var k=pl+'|'+d;if(dxc[k]!==undefined)return dxc[k];var mj=null;try{mj=mchjForPlate(pl,d);}catch(e){}return dxc[k]=(mj&&mj.name)?mj.name:'DXSH aniqlanmagan';}
function dName(id){var d=(DB.districts||[]).find(function(x){return x.id===id;});return d?d.name:id;}
function dayItems(date){
  var rev=window.__dbRev||0; if(CACHE.rev!==rev){CACHE={rev:rev,days:{}};dxc={};}
  if(CACHE.days[date]) return CACHE.days[date];
  var out=[],rows=[];
  try{rows=compareDataForDate(date,'all',true)||[];}catch(e){rows=[];}
  var merged=mergedGpsForDay(date)||[],mf=(DB.meta&&DB.meta.matchFirst)||{};
  rows.forEach(function(r){
    if(!r.gCnt&&!r.jCnt) return;
    var ck=ckey(r.plate),L=plateLetters(r.plate)||'';
    var trips=merged.filter(function(m){return ckey(m.plate)===ck&&(plateLetters(m.plate)||'')===L&&distForGeo(m.geozone)===r.dist;}).map(function(m){return {tin:m.tin||'',tout:m.tout||'',geo:m.geozone||''};}).sort(function(a,b){return a.tin<b.tin?-1:(a.tin>b.tin?1:0);});
    var miss=Math.max(0,r.gCnt-r.jCnt),first=!!mf[r.dist],unw={};
    if(r.status==='bad'&&trips.length){ var idx=first?trips.map(function(_,i){return i;}).slice(Math.min(r.jCnt,trips.length)):trips.map(function(_,i){return i;}).slice(0,Math.max(0,trips.length-r.jCnt)); idx.forEach(function(i){unw[i]=1;}); }
    out.push({date:date,plate:r.plate,dist:r.dist,g:r.gCnt,j:r.jCnt,st:r.status,miss:miss,extra:Math.max(0,r.jCnt-r.gCnt),dx:dxN(r.plate,r.dist),trips:trips,unw:unw});
  });
  return CACHE.days[date]=out;
}
function vehLine(pl){try{return window.__pgVehLine?window.__pgVehLine(pl,false):'';}catch(e){return '';}}
function build(){
  var o=document.getElementById('pgDrill'); if(o) return o;
  o=document.createElement('div'); o.id='pgDrill';
  o.innerHTML='<div class="dr-box"><div class="dr-h"><div class="dr-ht"><b id="drT"></b><small id="drS"></small></div><button type="button" id="drX" aria-label="Yopish">✕</button></div><div class="dr-tabs" id="drTabs"><button data-k="miss">❌ Yozilmagan</button><button data-k="extra">➕ GPS tasdiqlamagan</button><button data-k="all">📋 Hammasi</button></div><div class="dr-b" id="drB"></div><div class="dr-f"><span id="drN"></span><button type="button" class="btn ghost sm" id="drCsv">⬇ Excel (CSV)</button></div></div>';
  document.body.appendChild(o);
  o.addEventListener('click',function(e){ if(e.target===o||e.target.id==='drX'){close();return;} var b=e.target.closest('#drTabs button');if(b){ST.tab=b.dataset.k;paint();} if(e.target.id==='drCsv')csv(); if(e.target.closest('.dr-more')){ST.lim+=200;paint();} });
  document.addEventListener('keydown',function(e){if(e.key==='Escape')close();});
  return o;
}
function close(){var o=document.getElementById('pgDrill');if(o)o.style.display='none';run++;}
function csv(){
  if(!ST) return; var rows=[['Sana','Tuman','Mashina','Turi','DXSH','GPS reys','Daftar reys','Holat','GPS vaqtlari (kirish-chiqish)']];
  filt().forEach(function(x){rows.push([fd(x.date),dName(x.dist),x.plate,vehLine(x.plate),x.dx,x.g,x.j,x.st==='bad'?'Yozilmagan '+x.miss:(x.st==='warn'?'GPS tasdiqlamagan '+x.extra:'Mos'),x.trips.map(function(t,i){return (x.unw[i]?'[YOZILMAGAN] ':'')+t.tin+'-'+t.tout;}).join(' | ')]);});
  var txt='\uFEFF'+rows.map(function(r){return r.map(function(c){return '"'+String(c).replace(/"/g,'""')+'"';}).join(';');}).join('\r\n');
  var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([txt],{type:'text/csv;charset=utf-8'}));a.download='batafsil_'+ST.from+'_'+ST.to+'.csv';document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},500);
}
function filt(){
  return ST.items.filter(function(x){
    if(ST.tab==='miss') return x.st==='bad'; if(ST.tab==='extra') return x.st==='warn'; return true;
  });
}
function paint(){
  var o=document.getElementById('pgDrill'),B=o.querySelector('#drB');
  o.querySelectorAll('#drTabs button').forEach(function(b){b.classList.toggle('on',b.dataset.k===ST.tab);});
  var nm=ST.items.filter(function(x){return x.st==='bad';}),ne=ST.items.filter(function(x){return x.st==='warn';});
  var cm=0,ce=0;nm.forEach(function(x){cm+=x.miss;});ne.forEach(function(x){ce+=x.extra;});
  o.querySelector('#drTabs [data-k="miss"]').textContent='❌ Yozilmagan ('+cm+')';
  o.querySelector('#drTabs [data-k="extra"]').textContent='➕ GPS tasdiqlamagan ('+ce+')';
  o.querySelector('#drTabs [data-k="all"]').textContent='📋 Hammasi ('+ST.items.length+')';
  var list=filt(),shown=list.slice(0,ST.lim),byD={},order=[];
  shown.forEach(function(x){if(!byD[x.date]){byD[x.date]=[];order.push(x.date);}byD[x.date].push(x);});
  order.sort().reverse();
  var h='';
  order.forEach(function(d){
    var arr=byD[d],m=0;arr.forEach(function(x){m+=ST.tab==='extra'?x.extra:(ST.tab==='miss'?x.miss:x.g);});
    h+='<div class="dr-d"><div class="dr-dh"><b>'+fd(d)+'</b><span>'+arr.length+' ta mashina · '+m+' ta '+(ST.tab==='extra'?'GPS tasdiqlamagan':(ST.tab==='miss'?'yozilmagan':'GPS reys'))+'</span></div>';
    arr.forEach(function(x){
      var vl=vehLine(x.plate),trips=x.trips.map(function(t,i){var u=x.unw[i];return '<div class="dr-t'+(u?' u':'')+'">'+(u?'❌':'✅')+' <b>'+E(t.tin)+'</b>'+(t.tout?'–'+E(t.tout):'')+(t.geo?'<small>'+E(t.geo)+'</small>':'')+'</div>';}).join('');
      var stt=x.st==='bad'?'<span class="dr-s bad">'+x.miss+' ta yozilmagan</span>':(x.st==='warn'?'<span class="dr-s warn">'+x.extra+' ta ortiqcha</span>':'<span class="dr-s ok">mos</span>');
      h+='<div class="dr-r"><div class="dr-m"><span class="dr-plate">'+E(x.plate)+'</span>'+(vl?'<small>'+E(vl)+'</small>':'')+'<small>'+E(x.dx)+' · '+E(dName(x.dist))+'</small></div><div class="dr-c"><span>GPS <b>'+x.g+'</b> · Daftar <b>'+x.j+'</b></span>'+stt+'</div><div class="dr-g">'+(trips||'<small>GPS vaqti yo\'q</small>')+'</div></div>';
    });
    h+='</div>';
  });
  if(list.length>shown.length) h+='<button type="button" class="btn dr-more">Yana ko\'rsatish ('+(list.length-shown.length)+' ta qoldi)</button>';
  B.innerHTML=h||'<div class="dr-e">'+(ST.busy?'⏳ Hisoblanmoqda…':'Bu bo\'limda hech narsa yo\'q.')+'</div>';
  o.querySelector('#drN').textContent=(ST.busy?'⏳ '+ST.done+'/'+ST.total+' kun hisoblandi · ':'')+ST.items.length+' ta mashina-kun';
}
window.__pgDrill=function(opt){
  var o=build(); var my=++run;
  var dates=svodDates(opt.from,opt.to).filter(function(d){return (DB.gps&&DB.gps[d]&&DB.gps[d].length)||(DB.journal&&DB.journal[d]&&Object.keys(DB.journal[d]).length);});
  ST={from:opt.from,to:opt.to,dist:opt.dist||'all',dx:opt.dx||null,tab:opt.kind==='extra'?'extra':(opt.kind==='all'?'all':'miss'),lim:200,items:[],busy:true,done:0,total:dates.length};
  var dn=ST.dist==='all'?'Barcha tumanlar':dName(ST.dist);
  o.querySelector('#drT').textContent=(opt.title||'Batafsil')+(ST.dx?' — '+ST.dx:'')+' · '+dn;
  o.querySelector('#drS').textContent=fd(opt.from)+(opt.from!==opt.to?' – '+fd(opt.to):'');
  o.style.display='flex'; paint();
  var i=0;
  (function step(){
    if(my!==run) return;
    var t0=performance.now();
    while(i<dates.length&&performance.now()-t0<40){
      dayItems(dates[i]).forEach(function(x){ if(ST.dist!=='all'&&x.dist!==ST.dist) return; if(ST.dx&&x.dx!==ST.dx) return; ST.items.push(x); });
      i++; ST.done=i;
    }
    if(i<dates.length){ if(i%6===0||i<4) paint(); setTimeout(step,0); } else { ST.busy=false; paint(); }
  })();
};
/* eski «Mashinalar bo'yicha batafsil» (Oylik svod) — endi kun va GPS vaqtlari bilan */
window.showSvodVehicleDetail=function(from,to,dist){ window.__pgDrill({from:from,to:to,dist:dist||'all',kind:'miss',title:'Oylik svod — batafsil'}); };
/* Boshqaruv paneli jadvali: «Yozilmagan» / «Ortiqcha» raqamini bosganda */
document.addEventListener('click',function(e){
  var td=e.target.closest&&e.target.closest('#dxGps td[data-label="Yozilmagan"],#dxGps td[data-label="GPS tasdiqlamagan"]'); if(!td) return;
  var tr=td.parentNode,nm=tr.getAttribute('data-d'); if(!nm||td.textContent.trim()==='—'||td.textContent.trim()==='0') return;
  var d=(DB.districts||[]).find(function(x){return x.name.replace(/ tumani$/,'')===nm||x.name===nm;}); if(!d) return;
  var sel=window.__dxSel?window.__dxSel():CUR.date,c=window.__dxLast||{},base=new Date(sel+'T12:00:00').getTime();
  var from=(c.from&&c.from>='2000')?c.from:isoLocal(new Date(base-61*864e5));
  window.__pgDrill({from:from,to:sel,dist:d.id,kind:td.getAttribute('data-label')==='Ortiqcha'?'extra':'miss',title:'Boshqaruv paneli'});
},false);
})();

/*DRILL-END*/



/*REESTR-START*/
(function(){
function WK(){try{return (localStorage.getItem('pgWorker')||'https://direksiyapoligonbot.rumaysoyim.workers.dev').replace(/\/$/,'');}catch(e){return '';}}
var busy=false;
/* Texnikalar reestri sahifa kodida EMAS: kirgandan keyin faqat administratorga, Worker orqali yuklanadi
   (faqat reestr versiyasi yangilanganda yoki birinchi marta) */
window.__pgLoadReestr=async function(){
  if(busy) return; busy=true;
  try{
    if(typeof DB==='undefined'||!DB.vehicles||window.__pgRole==='staff'||!window.__pgAuthApi) return;
    if(DB.meta&&DB.meta.reestrVer===REESTR_VER&&(DB.meta.regKeys||[]).length) return;
    var tk=await window.__pgAuthApi.idToken(); if(!tk) return;
    var r=await fetch(WK()+'/reestr',{headers:{Authorization:'Bearer '+tk}}); if(!r.ok) return;
    var j=await r.json(); if(!j||!j.ok||!Array.isArray(j.rows)||!j.rows.length) return;
    VILOYAT_REESTR=j.rows; GPS_QOSHIMCHA_REESTR=j.extra||[]; REESTR_MCHJ=j.mchj||{};
    var info=reestrApplyAll();
    VILOYAT_REESTR=[]; GPS_QOSHIMCHA_REESTR=[]; REESTR_MCHJ={};      /* qayta xotirada saqlanmaydi */
    dirty(); try{window.__pgClear&&window.__pgClear();}catch(e){}
    renderAll();
    console.log('[pgdb] reestr yuklandi va qo\'llandi',info);
  }catch(e){ console.warn('[pgdb] reestr yuklanmadi',e&&e.message); }
  finally{ busy=false; }
};
})();

/*REESTR-END*/





























/*PHONE-START*/
(function(){
var DEFW='https://direksiyapoligonbot.rumaysoyim.workers.dev';
function WK(){try{return (localStorage.getItem('pgWorker')||DEFW).replace(/\/$/,'');}catch(e){return DEFW;}}
function $(i){return document.getElementById(i);}
var sid='',tm=null,busy=false;
function api(path,opt){
  var ctl=new AbortController(),to=setTimeout(function(){ctl.abort();},15000);
  opt=opt||{};opt.signal=ctl.signal;opt.headers=Object.assign({'Content-Type':'application/json'},opt.headers||{});
  return fetch(WK()+path,opt).then(function(r){clearTimeout(to);return r.json().catch(function(){return {ok:false,error:'Server javobi noto\'g\'ri'};}).then(function(j){j.__s=r.status;return j;});}).catch(function(){clearTimeout(to);return {ok:false,error:'Server bilan aloqa yo\'q. Internetni tekshiring.'};});
}
function step(n){['plS1','plS2','plS3'].forEach(function(id,i){var e=$(id);if(e)e.hidden=(i+1!==n);});if(n!==3&&tm){clearTimeout(tm);tm=null;}}
function msg(t,kind){var e=$('plErr');if(!e)return;if(!t){e.hidden=true;e.textContent='';e.className='pl-err';return;}e.hidden=false;e.className='pl-err'+(kind==='alarm'?' pl-alarm':'');e.innerHTML=t;if(kind==='alarm'){var c=$('lpPinCard');if(c){c.classList.remove('shake');void c.offsetWidth;c.classList.add('shake');}}}
function digits(){var d=($('plPhone').value||'').replace(/\D/g,'');if(d.indexOf('998')===0&&d.length>9)d=d.slice(3);return d.slice(0,9);}
function fmt(){var d=digits(),o='';if(d.length>0)o=d.slice(0,2);if(d.length>2)o+=' '+d.slice(2,5);if(d.length>5)o+=' '+d.slice(5,7);if(d.length>7)o+=' '+d.slice(7,9);$('plPhone').value=o;}
function setBusy(b){busy=b;['plGo','plVer'].forEach(function(i){var e=$(i);if(e)e.disabled=b;});}
var ALARM_UNK='⛔ <b>Kechirasiz, sizni kirita olmayman.</b><br>Bu raqam tizimda ro\'yxatdan o\'tmagan. Bu — davlat muassasasining rasmiy ma\'lumotlar bazasi. <b>Ruxsatsiz kirishga urinish qayd etildi</b>: telefon raqamingiz, vaqt va qurilma ma\'lumotlari saqlandi va ma\'muriyatga yuborildi.';
var ALARM_DEN='⛔ <b>Kechirasiz, sizni kirita olmayman.</b><br>Bu — davlat muassasasining rasmiy ma\'lumotlar bazasi. Kirishga ruxsat berilmadi. <b>Ruxsatsiz kirishga urinish qayd etildi</b>: telefon raqamingiz, vaqt va qurilma ma\'lumotlari saqlandi va ma\'muriyatga yuborildi. Qayta urinmang.';
async function getCode(){
  if(busy)return;msg('');var d=digits();if(d.length!==9)return msg('Raqamni to\'liq kiriting (+998 dan keyin 9 ta raqam).');
  setBusy(true);var r=await api('/auth/request',{method:'POST',body:JSON.stringify({phone:'+998'+d})});setBusy(false);
  if(r.ok){sid=r.sid;step(2);$('plCode').value='';$('plCode').focus();msg('');return;}
  if(r.code==='unknown')return msg(ALARM_UNK,'alarm');
  msg(r.error||'Xato yuz berdi.');
}
async function verify(){
  if(busy)return;msg('');var c=($('plCode').value||'').replace(/\D/g,'');if(c.length!==6)return msg('6 xonali kodni kiriting.');
  setBusy(true);var r=await api('/auth/verify',{method:'POST',body:JSON.stringify({sid:sid,code:c})});setBusy(false);
  if(!r.ok){msg(r.error||'Xato yuz berdi.');if(r.code==='expired'||r.code==='locked'||r.code==='unknown'){sid='';step(1);}return;}
  step(3);startPoll(r.state==='approved');
}
function startPoll(immediate){
  var t0=Date.now();
  (async function tick(){
    if(!sid)return;
    var r=await api('/auth/status?sid='+sid);
    if(r.ok&&r.state==='approved'&&r.token)return signin(r.token);
    if(r.ok&&r.state==='denied'){sid='';step(1);return msg(r.reason==='tries'?'Juda ko\'p noto\'g\'ri urinish. Qaytadan kod oling.':(r.reason==='removed'?ALARM_UNK:ALARM_DEN),r.reason==='tries'?'':'alarm');}
    if(r.ok&&(r.state==='expired'||r.state==='used')){sid='';step(1);return msg('So\'rov muddati tugadi. Qaytadan urinib ko\'ring.');}
    if(Date.now()-t0>330000){sid='';step(1);return msg('Administrator javob bermadi. Keyinroq urinib ko\'ring.');}
    tm=setTimeout(tick,immediate?800:2000);
  })();
}
async function signin(token){
  try{
    if(!window.__pgAuthApi)throw new Error('Firebase yuklanmadi, sahifani yangilang');
    await window.__pgAuthApi.signInCustom(token,!!($('fbRem')&&$('fbRem').checked));
    sid='';$('lpPin').classList.remove('show');if(window.__lpEnter)window.__lpEnter();
  }catch(e){step(1);msg('Kirish amalga oshmadi: '+(e.message||e));}
}
function build(){
  var form=$('fbForm');if(!form||$('plWrap'))return;
  var w=document.createElement('div');w.id='plWrap';
  w.innerHTML='<div class="pl-or"><span>yoki</span></div><button type="button" class="pl-open" id="plOpen">📱 Telefon raqam bilan kirish (Telegram)</button>'
   +'<div id="plBox" hidden>'
   +'<div id="plS1"><div class="pl-lbl">Telefon raqamingiz</div><div class="pl-ph"><b>+998</b><input id="plPhone" class="lp-in" type="tel" inputmode="numeric" autocomplete="tel-national" placeholder="90 123 45 67" maxlength="13"></div><button type="button" id="plGo" class="lp-enter pl-btn">Kod olish</button><div class="pl-hint">Kod Telegram botimiz orqali sizga yuboriladi.</div></div>'
   +'<div id="plS2" hidden><div class="pl-lbl">Telegramingizga kelgan 6 xonali kodni kiriting</div><input id="plCode" class="lp-in pl-code" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="• • • • • •"><button type="button" id="plVer" class="lp-enter pl-btn">Tasdiqlash</button><button type="button" id="plBack" class="pl-link">← Raqamni o\'zgartirish</button></div>'
   +'<div id="plS3" hidden><div class="pl-wait"><i></i><span>Administratorga so\'rov yuborildi.<br><b>Ruxsat kutilmoqda…</b></span></div></div>'
   +'<div id="plErr" class="pl-err" hidden></div></div>';
  form.parentNode.insertBefore(w,$('lpPinErr')||null);
  $('plOpen').onclick=function(){var b=$('plBox');b.hidden=!b.hidden;if(!b.hidden){step(1);setTimeout(function(){$('plPhone').focus();},50);}};
  $('plPhone').addEventListener('input',function(){fmt();msg('');});
  $('plPhone').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();getCode();}});
  $('plCode').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();verify();}});
  $('plCode').addEventListener('input',function(){this.value=this.value.replace(/\D/g,'').slice(0,6);if(this.value.length===6)verify();});
  $('plGo').onclick=getCode;$('plVer').onclick=verify;$('plBack').onclick=function(){sid='';msg('');step(1);};
  var cancel=$('lpPinCancel');if(cancel)cancel.addEventListener('click',function(){sid='';if($('plBox'))$('plBox').hidden=true;msg('');step(1);});
}
window.__pgPhoneUI={ready:function(){return !!$('plWrap');},open:function(){var b=$('plBox');if(b)b.hidden=false;sid='';step(1);msg('');}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
setTimeout(build,300);
})();

(function(){
/* Rol: egasi (email yoki egasining raqami) — hamma narsa; xodim — o'chirish va bazani almashtirish yo'q */
var BLOCK=['aggDel','clearGpsDay','clearGpsDistrict','delMasterRow','delOneDup','delVehicle','gDel','jDel','jDelAt','maydonDel','openResetDialog','confirmResetDialog','visitDeleteDate','visitDeleteFiltered','staffDel','visitLoadPaste','visitExportExcel','gpsPaste','gpsRepSend','tgSendCurrent','tgSendAll','vrTgSend'];
var RX=new RegExp('(^|[^\\w$])('+BLOCK.join('|')+')\\s*\\(');
function staff(){return window.__pgRole==='staff';}
function deny(){try{alert('Sizda bu amalni bajarish huquqi yo\'q. O\'chirish va bazani almashtirish faqat administratorga ruxsat etilgan.');}catch(e){}}
document.addEventListener('click',function(e){
  if(!staff())return;
  var el=e.target&&e.target.closest?e.target.closest('button,a,label,[onclick]'):null;if(!el)return;
  if(el.id==='fbOut'||el.id==='mOut'||el.id==='fbNow')return;
  var oc=el.getAttribute('onclick')||'',isFile=(el.tagName==='LABEL'&&el.querySelector('#jsonFile'))||el.id==='jsonFile';
  if(RX.test(oc)||isFile||(el.classList&&el.classList.contains('danger'))){e.stopImmediatePropagation();e.preventDefault();deny();}
},true);
/* kod orqali chaqirilsa ham to'siladi */
BLOCK.forEach(function(n){var f=window[n];if(typeof f==='function'&&!f.__rg){var w=function(){if(staff()){deny();return;}return f.apply(this,arguments);};w.__rg=1;window[n]=w;}});
function apply(role){
  window.__pgRole=role;document.body.classList.toggle('role-staff',role==='staff');document.body.classList.toggle('role-owner',role!=='staff');
  if(role==='staff'){var tg=document.getElementById('tgMode');if(tg){var c=tg.closest('.card');if(c)c.style.display='none';}}
}
window.__pgOnUser=function(u){
  if(!u){window.__pgRole='';document.body.classList.remove('role-staff','role-owner');return;}
  u.getIdTokenResult().then(function(r){apply((r.claims&&r.claims.role)||'owner');checkMe();}).catch(function(){});
};
/* xodim ro'yxatdan o'chirilgan bo'lsa — qurilmadan chiqarib yuboriladi */
var WK=function(){try{return (localStorage.getItem('pgWorker')||'https://direksiyapoligonbot.rumaysoyim.workers.dev').replace(/\/$/,'');}catch(e){return '';}};
function checkMe(){
  if(!staff()||!window.__pgAuthApi)return;
  window.__pgAuthApi.idToken().then(function(tk){if(!tk)return;return fetch(WK()+'/auth/me',{headers:{Authorization:'Bearer '+tk}}).then(function(r){
    if(r.status===403){window.__pgAuthApi.signOut().then(function(){alert('Sizning ruxsatingiz administrator tomonidan bekor qilingan.');try{sessionStorage.setItem('pgRlWhy','Ruxsat bekor qilingan (administrator)');}catch(e){}location.reload();});}
  });}).catch(function(){});
}
setInterval(checkMe,300000);
document.addEventListener('visibilitychange',function(){if(!document.hidden)checkMe();});
})();

/*PHONE-END*/

/*LOGIN2-START*/
(function(){
function $(i){return document.getElementById(i);}
var SUB={n:'Kirish usulini tanlang',email:'Elektron pochta va parolni kiriting',phone:'Telefon raqamingizni kiriting'};
function set(m){
  var f=$('fbForm'),pw=$('plWrap'),ch=$('lgChoose'),bk=$('lgBack'),card=$('lpPinCard'),sub=card&&card.querySelector('p');
  if(!f||!ch) return;
  f.style.display=(m==='email')?'flex':'none';
  if(pw){ pw.style.display=(m==='phone')?'block':'none';
    if(m==='phone'){ var o=$('plOpen'); if(o)o.style.display='none'; var or=pw.querySelector('.pl-or'); if(or)or.style.display='none'; if(window.__pgPhoneUI&&window.__pgPhoneUI.open)window.__pgPhoneUI.open(); } }
  ch.style.display=m?'none':'flex'; bk.style.display=m?'inline-flex':'none';
  if(sub) sub.textContent=SUB[m||'n'];
  var er=$('lpPinErr'); if(er)er.textContent='';
  setTimeout(function(){ try{ if(m==='email'){ var e=$('fbEmail'); (e.value?$('fbPass'):e).focus(); } else if(m==='phone'&&$('plPhone')) $('plPhone').focus(); }catch(x){} },60);
}
function build(){
  var card=$('lpPinCard'),f=$('fbForm'); if(!card||!f||$('lgChoose')) return;
  var sub=card.querySelector('p');
  var ch=document.createElement('div'); ch.id='lgChoose';
  ch.innerHTML='<button type="button" class="lg-opt" data-m="email"><span class="lg-ic">✉️</span><span class="lg-tx"><b>Email va parol</b><small>Elektron pochta orqali kirish</small></span><span class="lg-ar">›</span></button>'
   +'<button type="button" class="lg-opt" data-m="phone"><span class="lg-ic">📱</span><span class="lg-tx"><b>Telefon raqam</b><small>Telegram botdan kelgan kod bilan</small></span><span class="lg-ar">›</span></button>';
  sub.parentNode.insertBefore(ch,sub.nextSibling);
  var bk=document.createElement('button'); bk.type='button'; bk.id='lgBack'; bk.className='lg-back'; bk.textContent='← Boshqa usul bilan kirish';
  ch.parentNode.insertBefore(bk,ch.nextSibling);
  ch.addEventListener('click',function(e){ var b=e.target.closest('.lg-opt'); if(b) set(b.dataset.m); });
  bk.addEventListener('click',function(){ set(null); });
  /* email: «rumaysoyim» yozilsa, o'zi @gmail.com qo'shiladi */
  var em=$('fbEmail'); em.type='text'; em.setAttribute('inputmode','email'); em.setAttribute('autocapitalize','off'); em.setAttribute('autocorrect','off'); em.spellcheck=false;
  function fix(){ var v=(em.value||'').trim(); if(v&&v.indexOf('@')<0&&/^[A-Za-z0-9._+-]+$/.test(v)) em.value=v+'@gmail.com'; else if(v!==em.value) em.value=v; }
  em.addEventListener('blur',fix); em.addEventListener('keydown',function(e){ if(e.key==='Tab'||e.key==='Enter') fix(); });
  $('fbPass').addEventListener('focus',fix); f.addEventListener('submit',fix,true);
  var pin=$('lpPin'); if(pin){ var was=pin.classList.contains('show'); new MutationObserver(function(){ var now=pin.classList.contains('show'); if(now&&!was) set(null); was=now; }).observe(pin,{attributes:true,attributeFilter:['class']}); }
  set(null);
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',function(){setTimeout(build,50);}); else setTimeout(build,50);
setTimeout(build,500);
window.__pgLogin2={set:set};
})();

/*LOGIN2-END*/

/*LOC-START*/
(function(){
function $(i){return document.getElementById(i);}
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function cv(h){try{return (window.__pgLang&&window.__pgLang()!=='lat'&&window.__pgCyrHtml)?window.__pgCyrHtml(h):h;}catch(e){return h;}}
function meta(){DB.meta=DB.meta||{};return DB.meta;}
function locs(){var m=meta();return m.locs||(m.locs={});}
function units(){
  var a=[{id:'viloyat',name:'Direksiya (viloyat markazi)'}];
  (DB.districts||[]).forEach(function(d){a.push({id:d.id,name:d.name,off:d.active===false});});
  (meta().extraDist||[]).forEach(function(d){a.push({id:d.id,name:d.name,extra:true});});
  return a;
}
function unitName(id){var u=units().find(function(x){return x.id===id;});return u?u.name:id;}
var L={
  pt:function(l){return 'https://yandex.com/maps/?pt='+l.lon+','+l.lat+'&z=16&l=map';},
  route:function(l){return 'https://yandex.com/maps/?rtext=~'+l.lat+','+l.lon+'&rtt=auto';},
  gdir:function(l){return 'https://www.google.com/maps/dir/?api=1&destination='+l.lat+','+l.lon;}
};
function fmt(n){return (+n).toFixed(6);}
function ddmmyy(ts){var d=new Date(ts);return ('0'+d.getDate()).slice(-2)+'.'+('0'+(d.getMonth()+1)).slice(-2)+'.'+d.getFullYear();}
/* Koordinatani matn, Yandex yoki Google havolasidan ajratib olish */
function parseLoc(s){
  s=String(s||'').trim(); if(!s) return null;
  var m,lat,lon;
  if((m=s.match(/[?&](?:ll|pt)=(-?\d+(?:\.\d+)?)(?:%2C|,)(-?\d+(?:\.\d+)?)/))){ lon=+m[1]; lat=+m[2]; }
  else if((m=s.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/))||(m=s.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/))||(m=s.match(/[?&](?:q|query|destination)=(-?\d+(?:\.\d+)?)(?:%2C|,)(-?\d+(?:\.\d+)?)/))){ lat=+m[1]; lon=+m[2]; }
  else { var nums=s.match(/-?\d+(?:\.\d+)?/g); if(!nums||nums.length<2) return null; lat=+nums[0]; lon=+nums[1]; if(!(lat>=30&&lat<=50&&lon>=50&&lon<=80)&&(lon>=30&&lon<=50&&lat>=50&&lat<=80)){var t=lat;lat=lon;lon=t;} }
  if(!isFinite(lat)||!isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180) return null;
  return {lat:lat,lon:lon};
}
/* ---------- sahifa ---------- */
function render(){
  var box=$('lcBox'); if(!box||typeof DB==='undefined'||!DB.meta) return;
  var us=units(),ls=locs(),n=us.filter(function(u){return ls[u.id];}).length,owner=window.__pgRole!=='staff';
  var h='<div class="lc-head"><div><h2>📍 Lokatsiyalar</h2><div class="lc-sub">Har bir tuman (poligon) joylashuvini belgilang — kerak bo\'lganda Telegram orqali yuboring, xarita yo\'l ko\'rsatadi.</div></div>'
   +'<button type="button" class="btn" id="lcAdd">➕ Tuman qo\'shish</button></div>'
   +'<div class="lc-stat"><b>'+n+'</b> / '+us.length+' ta joyda lokatsiya belgilangan<span class="lc-bar"><i style="width:'+Math.round(n*100/Math.max(1,us.length))+'%"></i></span></div><div class="lc-grid">';
  us.forEach(function(u){
    var l=ls[u.id];
    h+='<div class="lc-card'+(l?' has':'')+'" data-u="'+E(u.id)+'"><div class="lc-top"><div class="lc-name">'+E(u.name)+'</div>'+(l?'<span class="lc-b ok">✅ belgilangan</span>':'<span class="lc-b no">belgilanmagan</span>')+'</div>'
     +(l?'<div class="lc-co"><span>'+fmt(l.lat)+', '+fmt(l.lon)+'</span><small>'+(l.acc?'±'+Math.round(l.acc)+' m · ':'')+ddmmyy(l.at||Date.now())+(l.note?' · '+E(l.note):'')+'</small></div>':'<div class="lc-co empty">Joyga borib «Hozirgi joyimni belgilash» ni bosing.</div>')
     +'<div class="lc-act"><button type="button" class="lc-btn pri" data-a="here">📍 Hozirgi joyim</button><button type="button" class="lc-btn" data-a="manual">✏️ Qo\'lda</button>'
     +(l?'<a class="lc-btn" target="_blank" rel="noopener" href="'+L.pt(l)+'">🗺 Xarita</a><a class="lc-btn" target="_blank" rel="noopener" href="'+L.route(l)+'">🧭 Yo\'l</a>'+(owner?'<button type="button" class="lc-btn tg" data-a="tg">📨 Telegram</button>':'')+'<button type="button" class="lc-btn" data-a="copy">📋</button>':'')
     +((u.extra||l)&&owner?'<button type="button" class="lc-btn dng" data-a="'+(u.extra?'delu':'del')+'" title="'+(u.extra?'Tumanni o\'chirish':'Lokatsiyani o\'chirish')+'">🗑</button>':'')+'</div></div>';
  });
  h+='</div>';
  box.innerHTML=h;
}
function toast(t,bad){var e=$('lcToast');if(!e){e=document.createElement('div');e.id='lcToast';document.body.appendChild(e);}e.textContent=t;e.className=bad?'bad':'ok';e.style.display='block';clearTimeout(e.__t);e.__t=setTimeout(function(){e.style.display='none';},bad?6000:3200);}
function modal(html,onMount){
  var o=document.createElement('div');o.className='lc-ov';o.innerHTML='<div class="lc-md">'+html+'</div>';document.body.appendChild(o);
  o.addEventListener('click',function(e){if(e.target===o||e.target.closest('[data-x]'))o.remove();});
  if(onMount)onMount(o);return o;
}
function save(id,lat,lon,acc,note){
  locs()[id]={lat:+lat,lon:+lon,acc:acc?+acc:0,note:note||'',at:Date.now()};
  try{dirty();}catch(e){} render(); toast('✅ '+unitName(id)+' lokatsiyasi saqlandi');
}
function confirmSave(id,lat,lon,acc){
  var d=0.004,src='https://www.openstreetmap.org/export/embed.html?bbox='+(lon-d)+'%2C'+(lat-d)+'%2C'+(+lon+d)+'%2C'+(+lat+d)+'&layer=mapnik&marker='+lat+'%2C'+lon;
  modal('<h3>📍 '+E(unitName(id))+'</h3><div class="lc-sub">Aniqlangan joylashuv. To\'g\'ri bo\'lsa saqlang.</div>'
    +'<div class="lc-pv"><iframe loading="lazy" src="'+src+'"></iframe></div>'
    +'<div class="lc-co"><span>'+fmt(lat)+', '+fmt(lon)+'</span><small>aniqlik ±'+Math.round(acc||0)+' m</small></div>'
    +'<input id="lcNote" class="lc-in" placeholder="Izoh (ixtiyoriy): masalan, poligon kirish darvozasi" maxlength="80">'
    +'<div class="lc-ft"><button type="button" class="btn ghost" data-x>Bekor qilish</button><button type="button" class="btn" id="lcOk">💾 Saqlash</button></div>',
    function(o){o.querySelector('#lcOk').onclick=function(){save(id,lat,lon,acc,o.querySelector('#lcNote').value.trim());o.remove();};});
}
function here(id){
  if(!navigator.geolocation){toast('Brauzer joylashuvni qo\'llab-quvvatlamaydi',true);return;}
  toast('📡 Joylashuv aniqlanmoqda…');
  navigator.geolocation.getCurrentPosition(function(p){confirmSave(id,p.coords.latitude,p.coords.longitude,p.coords.accuracy);},function(e){
    toast(e&&e.code===1?'Joylashuvga ruxsat berilmadi. Brauzer manzil qatoridagi 🔒 belgisidan ruxsat bering.':'Joylashuvni aniqlab bo\'lmadi. Qo\'lda kiriting.',true);
  },{enableHighAccuracy:true,timeout:25000,maximumAge:0});
}
function manual(id){
  modal('<h3>✏️ '+E(unitName(id))+'</h3><div class="lc-sub">Koordinatani (masalan <code>40.812345, 72.234567</code>) yoki Yandex / Google xarita havolasini joylang.</div>'
    +'<input id="lcTxt" class="lc-in" placeholder="40.812345, 72.234567 yoki havola"><div class="lc-err" id="lcErr"></div>'
    +'<div class="lc-ft"><button type="button" class="btn ghost" data-x>Bekor qilish</button><button type="button" class="btn" id="lcNext">Davom etish</button></div>',
    function(o){var go=function(){var p=parseLoc(o.querySelector('#lcTxt').value);if(!p){o.querySelector('#lcErr').textContent='Koordinata topilmadi. Namuna: 40.812345, 72.234567';return;}o.remove();confirmSave(id,p.lat,p.lon,0);};o.querySelector('#lcNext').onclick=go;o.querySelector('#lcTxt').addEventListener('keydown',function(e){if(e.key==='Enter')go();});setTimeout(function(){o.querySelector('#lcTxt').focus();},50);});
}
function addUnit(){
  modal('<h3>➕ Tuman qo\'shish</h3><div class="lc-sub">Yangi tuman yoki obyekt nomini yozing. U shu ro\'yxatda va Xodimlar bo\'limida paydo bo\'ladi.</div>'
    +'<input id="lcName" class="lc-in" placeholder="Masalan: Izboskan tumani" maxlength="60"><div class="lc-err" id="lcErr"></div>'
    +'<div class="lc-ft"><button type="button" class="btn ghost" data-x>Bekor qilish</button><button type="button" class="btn" id="lcMk">Qo\'shish</button></div>',
    function(o){var go=function(){var nm=o.querySelector('#lcName').value.trim();if(nm.length<3){o.querySelector('#lcErr').textContent='Nomni to\'liq yozing.';return;}
      var ex=units().some(function(u){return u.name.toLowerCase()===nm.toLowerCase();});if(ex){o.querySelector('#lcErr').textContent='Bunday nom allaqachon bor.';return;}
      var m=meta();(m.extraDist=m.extraDist||[]).push({id:'x'+Date.now().toString(36),name:nm});try{dirty();}catch(e){}o.remove();render();toast('✅ «'+nm+'» qo\'shildi');};
      o.querySelector('#lcMk').onclick=go;o.querySelector('#lcName').addEventListener('keydown',function(e){if(e.key==='Enter')go();});setTimeout(function(){o.querySelector('#lcName').focus();},50);});
}
/* ---------- Telegram: zamonaviy kartochka + xaritadagi nuqta ---------- */
function qrUrl(text){try{var q=qrcode(0,'M');q.addData(text);q.make();return q.createDataURL(6,2);}catch(e){return '';}}
function cardHtml(u,l){
  var logo='';try{var im=document.querySelector('.letterhead img');logo=im?im.src:'';}catch(e){}
  var dt=ddmmyy(Date.now());
  return '<div style="width:720px;box-sizing:border-box;padding:34px;background:linear-gradient(135deg,#0b1d17 0%,#10301f 55%,var(--pm-s2,#0c1210) 100%);color:var(--pm-fg,#fff);font-family:Segoe UI,Roboto,Arial,sans-serif;border-radius:0">'
   +'<div style="display:flex;align-items:center;gap:14px">'+(logo?'<img src="'+logo+'" style="width:54px;height:60px;object-fit:contain">':'')+'<div style="font-size:13px;line-height:1.35;letter-spacing:.08em;text-transform:uppercase;color:var(--pm-t1,#a8c9b0)">“Chiqindi poligonlarini boshqarish direksiyasi” davlat muassasasi<br><span style="color:var(--pm-t1,#7fa38a)">Andijon viloyat hududiy boshqarmasi</span></div></div>'
   +'<div style="margin-top:26px;display:inline-block;padding:6px 14px;border-radius:999px;background:rgba(92,184,46,.18);color:var(--pm-hg,#9be07a);font-size:14px;font-weight:700;letter-spacing:.06em">📍 LOKATSIYA</div>'
   +'<div style="margin-top:12px;font-size:44px;line-height:1.1;font-weight:800;letter-spacing:-.01em">'+E(u.name)+'</div>'
   +(l.note?'<div style="margin-top:8px;font-size:18px;color:var(--pm-t0,#b9d3bf)">'+E(l.note)+'</div>':'')
   +'<div style="display:flex;gap:26px;align-items:center;margin-top:26px;padding:20px;border-radius:18px;background:rgba(var(--pm-w,255,255,255),.06);border:1px solid rgba(var(--pm-w,255,255,255),.12)">'
   +'<div style="background:#fff;border-radius:12px;padding:8px;line-height:0"><img src="'+qrUrl(L.route(l))+'" style="width:190px;height:190px"></div>'
   +'<div><div style="font-size:15px;color:var(--pm-t1,#9fc0a8);margin-bottom:6px">Skanerlang — xarita yo\'l ko\'rsatadi</div>'
   +'<div style="font-size:24px;font-weight:700;font-family:Consolas,monospace">'+fmt(l.lat)+'<br>'+fmt(l.lon)+'</div>'
   +'<div style="margin-top:14px;font-size:14px;color:var(--pm-t1,#8fb09a)">🧭 Yandex xarita<br>🗺 Google Maps</div></div></div>'
   +'<div style="margin-top:22px;font-size:13px;color:var(--pm-t1,#7fa38a);display:flex;justify-content:space-between"><span>Poligonlar kunlik nazorat tizimi</span><span>'+dt+'</span></div></div>';
}
function renderImg(html,w,sc,type){
  return new Promise(function(res,rej){
    try{__libH2C();}catch(e){}
    if(!window.html2canvas) return rej(new Error('Rasm kutubxonasi yuklanmadi'));
    var host=document.createElement('div');host.style.cssText='position:fixed;left:-99999px;top:0;width:'+w+'px';host.innerHTML=html;document.body.appendChild(host);
    var imgs=[].slice.call(host.querySelectorAll('img')),wait=Promise.all(imgs.map(function(im){return im.complete?1:new Promise(function(r){im.onload=im.onerror=r;});}));
    wait.then(function(){return html2canvas(host,{scale:sc||2,backgroundColor:type==='image/jpeg'?'#ffffff':null,useCORS:true,imageTimeout:0,logging:false});}).then(function(c){host.remove();c.toBlob(function(b){b?res({blob:b,w:c.width,h:c.height,canvas:c}):rej(new Error('Rasm yaratilmadi'));},type||'image/png',type==='image/jpeg'?0.9:undefined);}).catch(function(e){host.remove();rej(e);});
  });
}
window.__pgRenderImg=renderImg;
async function sendTg(id,btn){
  var u=units().find(function(x){return x.id===id;}),l=locs()[id]; if(!u||!l) return;
  if(!window.__tgPost||!window.__fbToken){toast('Tizimga qayta kiring',true);return;}
  var old=btn.textContent;btn.disabled=true;btn.textContent='⏳ …';
  try{
    var img=await renderImg(cv(cardHtml(u,l)),720,2); img.name='lokatsiya.png';
    var cap='📍 <b>'+E(u.name)+'</b> — lokatsiya\n\n🧭 <a href="'+L.route(l)+'">Yandex xarita — yo\'l ko\'rsatadi</a>\n🗺 <a href="'+L.gdir(l)+'">Google Maps — yo\'nalish</a>\n📌 <a href="'+L.pt(l)+'">Nuqtani xaritada ochish</a>\n\n<code>'+fmt(l.lat)+', '+fmt(l.lon)+'</code>';
    await window.__tgPost(img,cv(cap));
    var tok=await window.__fbToken(),url=((meta().tgUrl||'https://direksiyapoligonbot.rumaysoyim.workers.dev')+'').trim().replace(/\/$/,'');
    var r=await fetch(url+'/loc',{method:'POST',headers:{Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:JSON.stringify({lat:l.lat,lon:l.lon,title:cv(u.name+' — lokatsiya'),address:cv(l.note||'Andijon viloyati')})});
    var j={};try{j=await r.json();}catch(e){}
    if(!r.ok||!j.ok) throw new Error(j.error||('Server javobi: '+r.status+' (Worker yangilanganmi?)'));
    toast('📨 Telegramga yuborildi: '+u.name);
  }catch(e){toast('❌ Yuborilmadi: '+(e.message||e),true);}
  btn.disabled=false;btn.textContent=old;
}
document.addEventListener('click',function(e){
  var box=$('lcBox'); if(!box||!box.contains(e.target)) return;
  if(e.target.closest('#lcAdd')){addUnit();return;}
  var b=e.target.closest('button[data-a]'); if(!b) return;
  var card=b.closest('.lc-card'),id=card&&card.dataset.u,a=b.dataset.a;
  if(a==='here')here(id); else if(a==='manual')manual(id); else if(a==='tg')sendTg(id,b);
  else if(a==='copy'){var l=locs()[id];if(l&&navigator.clipboard)navigator.clipboard.writeText(fmt(l.lat)+', '+fmt(l.lon)+'\n'+L.route(l)).then(function(){toast('📋 Nusxalandi');});}
  else if(a==='del'){if(confirm('«'+unitName(id)+'» lokatsiyasi o\'chirilsinmi?')){delete locs()[id];try{dirty();}catch(x){}render();}}
  else if(a==='delu'){if(confirm('«'+unitName(id)+'» ro\'yxatdan o\'chirilsinmi? (Xodimlari ham ko\'rinmay qoladi)')){var m=meta();m.extraDist=(m.extraDist||[]).filter(function(x){return x.id!==id;});delete locs()[id];try{dirty();}catch(x){}render();}}
});
window.__pgLocRender=render; window.__pgParseLoc=parseLoc; window.__pgLocUnits=units;
})();

/*LOC-END*/

/*STAFF-START*/
(function(){
function $(i){return document.getElementById(i);}
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function cv(h){try{return (window.__pgLang&&window.__pgLang()!=='lat'&&window.__pgCyrHtml)?window.__pgCyrHtml(h):h;}catch(e){return h;}}
function meta(){DB.meta=DB.meta||{};return DB.meta;}
function S(){DB.staff=DB.staff||[];return DB.staff;}
function P(){DB.staffPhoto=DB.staffPhoto||{};return DB.staffPhoto;}
function units(){var a=[{id:'viloyat',name:'Direksiya (boshqaruv va mutaxassislar)'}];(DB.districts||[]).forEach(function(d){a.push({id:d.id,name:d.name});});(meta().extraDist||[]).forEach(function(d){a.push({id:d.id,name:d.name});});return a;}
function uname(id){var u=units().find(function(x){return x.id===id;});return u?u.name:'—';}
var ST={q:'',unit:'all',grp:'all',view:'cards'};
function pad(n){return ('0'+n).slice(-2);}
function ymd(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());}
function fd(s){return /^\d{4}-\d{2}-\d{2}$/.test(s||'')?s.slice(8)+'.'+s.slice(5,7)+'.'+s.slice(0,4):'';}
function today0(){var d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate());}
function bday(birth){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(birth||'')) return null;
  var t=today0(),y=+birth.slice(0,4),m=+birth.slice(5,7)-1,dd=+birth.slice(8,10);
  function mk(Y){var n=new Date(Y,m,dd);if(m===1&&dd===29&&n.getMonth()!==1)n=new Date(Y,1,28);return n;}
  var n=mk(t.getFullYear()); if(n<t) n=mk(t.getFullYear()+1);
  return {days:Math.round((n-t)/864e5),age:n.getFullYear()-y,date:n};
}
function parts(fio){var p=String(fio||'').trim().split(/\s+/);return {sur:p[0]||'',first:p[1]||'',mid:p.slice(2).join(' ')};}
function addrName(fio){var n=parts(fio);return ((n.first+' '+n.mid).trim())||fio;}
function shortName(fio){var n=parts(fio);return (n.first?n.first.charAt(0)+'. ':'')+n.sur;}
function initials(fio){var n=parts(fio);return ((n.sur.charAt(0)||'')+(n.first.charAt(0)||'')).toUpperCase();}
function head(){var h=meta().head||{};return {name:h.name||'Artiqov Abdufarrux Abdurahmonovich',title:h.title||'Boshqarma boshlig\'i',sig:h.sig||'A. Artikov'};}
/* Kirill yozuv avtomatik Lotinga (asosiy imlo) o'giriladi; ekranda yangi alifbo sifatida ko'rinadi */
var CYX={'сайд':'said','шахар':'shahar','шаҳар':'shahar','шахри':'shahri','шаҳри':'shahri','шахрихон':'shahrixon','мархамат':'marhamat','теч':'tech'};
var CYM={'а':'a','б':'b','в':'v','г':'g','д':'d','ж':'j','з':'z','и':'i','й':'y','к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','х':'x','ц':'ts','ч':'ch','ш':'sh','щ':'sh','ъ':"'",'ь':'','ы':'i','э':'e','ю':'yu','я':'ya','ё':'yo','ў':"o'",'қ':'q','ғ':"g'",'ҳ':'h','е':'e'};
function cyw(w){
  var lw=w.toLowerCase(),up=w.length>1&&w===w.toUpperCase(),cap=w.charAt(0)!==w.charAt(0).toLowerCase();
  if(CYX[lw]){var r=CYX[lw];return up?r.toUpperCase():(cap?r.charAt(0).toUpperCase()+r.slice(1):r);}
  var out='';
  for(var i=0;i<w.length;i++){var ch=w[i],lc=ch.toLowerCase(),m=CYM[lc];
    if(lc==='е'&&(i===0||/[аеёиоуэюяўaeiou]/i.test(w[i-1])))m='ye';
    if(m===undefined){out+=ch;continue;}
    out+= ch!==lc ? (up?m.toUpperCase():m.charAt(0).toUpperCase()+m.slice(1)) : m;}
  return out;
}
function lat(s){return String(s==null?'':s).replace(/[\u0400-\u04FF]+/g,cyw);}
window.__pgLatin=lat;
var GDEF=['Boshqaruv xodimlari','Mutaxassis xodimlar','Yordamchi xodimlar','Poligon bosh mutaxassislar','Texnik va xizmat ko\'rsatuvchi xodimlar'];
function groups(){var g=(meta().staffGroups&&meta().staffGroups.length?meta().staffGroups:GDEF).slice();S().forEach(function(x){if(x.grp&&g.indexOf(x.grp)<0)g.push(x.grp);});return g;}
function saveGroups(g){meta().staffGroups=g;try{dirty();}catch(e){}}
function latin(s){
  s=String(s||'');
  try{ if(window.__pgCy2Nl) s=s.split(/(\s+)/).map(function(w){return /[\u0400-\u04FF]/.test(w)?window.__pgCy2Nl(w):w;}).join(''); }catch(e){}
  return s.toLowerCase().replace(/ö/g,'o').replace(/ş/g,'sh').replace(/ç/g,'ch').replace(/ğ/g,'g').replace(/[ʻʼ’‘`´']/g,'');
}
function norm(s){return latin(s);}
function toast(t,bad){var e=$('sfToast');if(!e){e=document.createElement('div');e.id='sfToast';document.body.appendChild(e);}e.textContent=t;e.className=bad?'bad':'ok';e.style.display='block';clearTimeout(e.__t);e.__t=setTimeout(function(){e.style.display='none';},bad?6500:3500);}
function modal(html,cls,onMount){var o=document.createElement('div');o.className='sf-ov';o.innerHTML='<div class="sf-md '+(cls||'')+'">'+html+'</div>';document.body.appendChild(o);o.addEventListener('mousedown',function(e){if(e.target===o)o.__dn=1;else o.__dn=0;});o.addEventListener('click',function(e){if((e.target===o&&o.__dn)||e.target.closest('[data-x]'))o.remove();});if(onMount)onMount(o);return o;}
/* ---------- skelet va ro'yxat ---------- */
function skeleton(box){
  box.innerHTML='<div class="sf-head"><div><h2>👥 Xodimlar</h2><div class="sf-sub">Tuman va boshqarma xodimlari: rasmi, lavozimi, aloqa ma\'lumotlari va tug\'ilgan kuni. Hammasi avtomatik saqlanadi.</div></div>'
   +'<div class="sf-hb"><button type="button" class="btn" id="sfAdd">➕ Xodim qo\'shish</button><button type="button" class="btn ghost" id="sfPrint">🖨 Ro\'yxatni chop etish</button><button type="button" class="btn ghost" id="sfGrp">🗂 Shtat guruhlari</button><button type="button" class="btn ghost" id="sfSet">✍️ Tabrik imzosi</button></div></div>'
   +'<div id="sfBd"></div>'
   +'<div class="sf-tools"><input id="sfQ" class="sf-q" type="search" placeholder="🔎 Qidirish: F.I.Sh, lavozim, telefon, tuman…"><select id="sfG" class="sf-g"></select><div class="sf-seg" id="sfV"><button data-v="cards">Kartalar</button><button data-v="table">Jadval</button></div></div>'
   +'<div class="sf-chips" id="sfChips"></div><div id="sfList"></div>';
  $('sfQ').addEventListener('input',function(){ST.q=this.value;list();});
  $('sfV').addEventListener('click',function(e){var b=e.target.closest('button[data-v]');if(b){ST.view=b.dataset.v;list();}});
  $('sfChips').addEventListener('click',function(e){var b=e.target.closest('button[data-u]');if(b){ST.unit=b.dataset.u;list();}});
  $('sfAdd').onclick=function(){form(null);}; $('sfPrint').onclick=printList; $('sfSet').onclick=settings; $('sfGrp').onclick=grpModal; $('sfG').addEventListener('change',function(){ST.grp=this.value;list();});
  box.addEventListener('click',function(e){
    var b=e.target.closest('[data-a]'); if(!b) return; var c=b.closest('[data-id]'),id=c&&c.dataset.id,a=b.dataset.a;
    if(a==='edit')form(id); else if(a==='del')window.staffDel(id); else if(a==='card')sendCard(id,b); else if(a==='view')form(id);
  });
  box.__sk=1;
}
function render(){
  var box=$('sfBox'); if(!box||typeof DB==='undefined'||!DB.meta) return;
  if(window.__pgRole==='staff'){box.innerHTML='<div class="sf-lock">🔒 Xodimlar ro\'yxati faqat administrator uchun.</div>';box.__sk=0;return;}
  if(!box.__sk) skeleton(box);
  birthdays(); list();
}
function birthdays(){
  var el=$('sfBd'); if(!el) return; var all=S().map(function(x){return {x:x,b:bday(x.birth)};}).filter(function(r){return r.b;});
  var td=all.filter(function(r){return r.b.days===0;}),soon=all.filter(function(r){return r.b.days>0&&r.b.days<=30;}).sort(function(a,b){return a.b.days-b.b.days;}).slice(0,8);
  var h='';
  td.forEach(function(r){var ph=P()[r.x.id];
    h+='<div class="sf-today" data-id="'+E(r.x.id)+'"><div class="sf-tph" style="'+(ph?'background-image:url('+ph+')':'')+'">'+(ph?'':E(initials(r.x.fio)))+'</div><div class="sf-tx"><div class="sf-tt">🎉 Bugun tug\'ilgan kun!</div><div class="sf-tn">'+E(r.x.fio)+'</div><div class="sf-ts">'+E(r.x.pos||'')+' · '+r.b.age+' yoshga to\'ldi</div></div><button type="button" class="btn" data-a="card">📨 Tabrik yuborish</button></div>';});
  if(soon.length) h+='<div class="sf-soon"><div class="sf-sh">🎂 Yaqin tug\'ilgan kunlar</div><div class="sf-sl">'+soon.map(function(r){var ph=P()[r.x.id];return '<div class="sf-sc" data-id="'+E(r.x.id)+'" data-a="view"><div class="sf-sp" style="'+(ph?'background-image:url('+ph+')':'')+'">'+(ph?'':E(initials(r.x.fio)))+'</div><div><b>'+E(shortName(r.x.fio))+'</b><small>'+fd(ymd(r.b.date)).slice(0,5)+' · '+r.b.days+' kun qoldi</small></div></div>';}).join('')+'</div></div>';
  el.innerHTML=h;
}
function list(){
  var host=$('sfList'),chips=$('sfChips'); if(!host) return;
  var us=units(),all=S(),q=norm(ST.q).trim();
  var cnt={};all.forEach(function(x){cnt[x.unit]=(cnt[x.unit]||0)+1;});
  chips.innerHTML='<button type="button" data-u="all" class="'+(ST.unit==='all'?'on':'')+'">Hammasi <b>'+all.length+'</b></button>'+us.filter(function(u){return cnt[u.id]||ST.unit===u.id;}).map(function(u){return '<button type="button" data-u="'+E(u.id)+'" class="'+(ST.unit===u.id?'on':'')+'">'+E(u.name.replace(/ tumani$/,''))+' <b>'+(cnt[u.id]||0)+'</b></button>';}).join('');
  $('sfV').querySelectorAll('button').forEach(function(b){b.classList.toggle('on',b.dataset.v===ST.view);});
  var gs=$('sfG');if(gs){var gl=groups();gs.innerHTML='<option value="all">Barcha guruhlar</option>'+gl.map(function(g){return '<option value="'+E(g)+'"'+(ST.grp===g?' selected':'')+'>'+E(g)+'</option>';}).join('');gs.value=ST.grp;}
  var rows=all.filter(function(x){if(ST.unit!=='all'&&x.unit!==ST.unit)return false;if(ST.grp!=='all'&&x.grp!==ST.grp)return false;if(q&&norm(x.fio+' '+x.pos+' '+x.phone+' '+uname(x.unit)).indexOf(q)<0)return false;return true;});
  var order=us.map(function(u){return u.id;});
  var gord=groups();rows.sort(function(a,b){var d=order.indexOf(a.unit)-order.indexOf(b.unit);return d||(gord.indexOf(a.grp)-gord.indexOf(b.grp))||(+a.ord||0)-(+b.ord||0)||String(a.fio).localeCompare(String(b.fio));});
  if(!all.length){host.innerHTML='<div class="sf-empty"><div style="font-size:42px">👥</div><b>Hali xodim qo\'shilmagan</b><div>«➕ Xodim qo\'shish» tugmasi bilan birinchi xodimni kiriting.</div></div>';return;}
  if(!rows.length){host.innerHTML='<div class="sf-empty">Hech narsa topilmadi.</div>';return;}
  if(ST.view==='table'){host.innerHTML=tableHtml(rows,true);return;}
  host.innerHTML='<div class="sf-grid">'+rows.map(cardCell).join('')+'</div>';
}
function cardCell(x){
  var ph=P()[x.id],b=bday(x.birth),bt=b?(b.days===0?'🎉 Bugun tug\'ilgan kuni!':fd(x.birth).slice(0,5)+' · <b>'+b.days+' kun</b> qoldi'):'';
  return '<div class="sf-card'+(b&&b.days===0?' bd':'')+'" data-id="'+E(x.id)+'"><div class="sf-ph" style="'+(ph?'background-image:url('+ph+')':'')+'">'+(ph?'':E(initials(x.fio)))+'</div><div class="sf-in"><div class="sf-fio">'+E(x.fio)+'</div><div class="sf-pos">'+E(x.pos||'—')+'</div><div class="sf-un">'+E(uname(x.unit))+(x.grp?' · '+E(x.grp):'')+'</div>'
   +(x.phone?'<div class="sf-ln">📞 <a href="tel:'+E(String(x.phone).replace(/[^\d+]/g,''))+'">'+E(x.phone)+'</a></div>':'')+(x.addr?'<div class="sf-ln">🏠 '+E(x.addr)+'</div>':'')+(bt?'<div class="sf-ln">🎂 '+bt+'</div>':'')+'</div>'
   +'<div class="sf-ac"><button type="button" data-a="edit" title="Tahrirlash">✎</button><button type="button" data-a="card" title="Tabrik kartochkasini Telegramga yuborish">🎂</button><button type="button" data-a="del" title="O\'chirish">🗑</button></div></div>';
}
function cdown(b){return !b?'—':(b.days===0?'<b class="sf-cd0">Bugun 🎉</b>':'<b class="sf-cd">'+b.days+'</b> kun');}
function tableHtml(rows,interactive){
  var n=0,last=null,cols=interactive?10:8;
  var h='<div class="sf-tw"><table class="data sf-t"><thead><tr><th>№</th><th>F.I.Sh<br><small>tug\'ilgan sana va joyi</small></th><th>Lavozimi<br><small>tayinlangan vaqti</small></th><th>Foto</th><th>Ma\'lumoti va mutaxassisligi</th>'+(interactive?'<th>🎂 Tug\'ilgan kuniga<br><small>qolgan kun</small></th>':'')+'<th>JShShIR</th><th>Pasport seriyasi va raqami</th><th>Telefon raqami</th>'+(interactive?'<th></th>':'')+'</tr></thead><tbody>';
  rows.forEach(function(x){
    var key=x.unit+'|'+(x.grp||'');
    if(key!==last){last=key;h+='<tr class="sf-grp"><td colspan="'+cols+'">'+E(uname(x.unit))+(x.grp?' — '+E(x.grp):'')+'</td></tr>';}
    var ph=P()[x.id],b=bday(x.birth);n++;
    h+='<tr data-id="'+E(x.id)+'"><td>'+n+'.</td><td><b>'+E(x.fio)+'</b><br><small>'+fd(x.birth)+(x.bplace?'<br>'+E(x.bplace):'')+'</small></td><td>'+E(x.pos||'')+(x.dir?'<br><small>'+E(x.dir)+'</small>':'')+(x.posDate?'<br><small>'+fd(x.posDate)+'</small>':'')+'</td><td>'+(ph?'<img class="sf-timg" src="'+ph+'">':'')+'</td><td class="sf-edu">'+E(x.edu||'')+'</td>'+(interactive?'<td class="sf-cdc'+(b&&b.days===0?' today':'')+'">'+cdown(b)+(b?'<small>'+fd(x.birth).slice(0,5)+'</small>':'')+'</td>':'')+'<td class="mono">'+E(x.jshshir||'')+'</td><td class="mono">'+E(x.pass||'')+'</td><td>'+E(x.phone||'')+'</td>'+(interactive?'<td class="sf-tac"><button type="button" data-a="edit">✎</button><button type="button" data-a="card">🎂</button><button type="button" data-a="del">🗑</button></td>':'')+'</tr>';
  });
  return h+'</tbody></table></div>';
}
/* ---------- qo'shish / tahrirlash ---------- */
function resizePhoto(file){
  return new Promise(function(res,rej){
    var fr=new FileReader();fr.onerror=function(){rej(new Error('Rasm o\'qilmadi'));};
    fr.onload=function(){var im=new Image();im.onerror=function(){rej(new Error('Rasm formati noto\'g\'ri'));};im.onload=function(){
      var W=360,H=450,c=document.createElement('canvas');c.width=W;c.height=H;var g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,W,H);
      var r=Math.max(W/im.width,H/im.height),w=im.width*r,h=im.height*r;g.drawImage(im,(W-w)/2,(H-h)*0.3,w,h);res(c.toDataURL('image/jpeg',0.8));};im.src=fr.result;};
    fr.readAsDataURL(file);
  });
}
function form(id){
  var x=id?S().find(function(s){return s.id===id;}):null; x=x||{};
  var us=units(),pend={photo:undefined},gl=groups();
  var poss={};['Boshqarma boshlig\'i','Bosh mutaxassis','Poligon bosh mutaxassisi','Qorovul','Haydovchi','Texnik xodim'].forEach(function(p){poss[p]=1;});S().forEach(function(y){if(y.pos)poss[y.pos]=1;});
  var fld=function(k,l,t,ph,full,lst){return '<label class="sf-f'+(full?' full':'')+'"><span>'+l+'</span><input data-k="'+k+'" type="'+(t||'text')+'" value="'+E(x[k]||'')+'" placeholder="'+E(ph||'')+'"'+(lst?' list="'+lst+'"':'')+(!t||t==='text'?' data-t="1"':'')+'></label>';};
  modal('<h3>'+(id?'✎ Xodimni tahrirlash':'➕ Yangi xodim')+'</h3><div class="sf-hint">💡 Kirill yozuvda yozsangiz ham bo\'ladi: dastur avtomatik Lotin (yangi alifbo)ga o\'giradi.</div><div class="sf-fm"><div class="sf-phbox"><div class="sf-pv" id="sfPv" style="'+(P()[x.id]?'background-image:url('+P()[x.id]+')':'')+'">'+(P()[x.id]?'':'📷')+'</div><label class="btn ghost sf-up">Rasm tanlash<input type="file" id="sfFile" accept="image/*" hidden></label><button type="button" class="btn ghost" id="sfRm" style="'+(P()[x.id]?'':'display:none')+'">Rasmni olib tashlash</button></div>'
   +'<div class="sf-fg">'+fld('fio','F.I.Sh *','text','Familiya Ism Otasining ismi',true)
   +'<label class="sf-f"><span>Bo\'linma (tuman) *</span><select data-k="unit">'+us.map(function(u){return '<option value="'+E(u.id)+'"'+((x.unit||'viloyat')===u.id?' selected':'')+'>'+E(u.name)+'</option>';}).join('')+'</select></label>'
   +'<label class="sf-f"><span>Shtat guruhi</span><select data-k="grp"><option value="">— tanlanmagan —</option>'+gl.map(function(g){return '<option value="'+E(g)+'"'+(x.grp===g?' selected':'')+'>'+E(g)+'</option>';}).join('')+'<option value="__new">➕ Yangi guruh qo\'shish…</option></select><input id="sfNewG" data-t="1" placeholder="Yangi guruh nomi (Kirill yoki Lotin)" style="display:none"></label>'
   +fld('pos','Lavozimi *','text','Tanlang yoki o\'zingiz yozing',false,'sfPosL')+'<datalist id="sfPosL">'+Object.keys(poss).map(function(p){return '<option value="'+E(p)+'">';}).join('')+'</datalist>'+fld('dir','Yo\'nalishi (ixtiyoriy)','text','')
   +fld('birth','Tug\'ilgan sana','date')+fld('bplace','Tug\'ilgan joyi','text','Andijon viloyati, Andijon shahri')
   +fld('posDate','Lavozimga tayinlangan sana','date')+fld('phone','Telefon raqami','tel','+998 90 123 45 67')
   +fld('addr','Manzili','text','Yashash manzili',true)+fld('edu','Ma\'lumoti va mutaxassisligi','text','Oliy, 2015 y. …',true)
   +fld('jshshir','JShShIR (PINFL)','text','14 xonali raqam')+fld('pass','Pasport seriyasi va raqami','text','AD 1234567')
   +'</div></div><div class="sf-err" id="sfErr"></div><div class="sf-ft"><button type="button" class="btn ghost" data-x>Bekor qilish</button><button type="button" class="btn" id="sfSave">💾 Saqlash</button></div>','wide',function(o){
    var gsel=o.querySelector('select[data-k="grp"]'),ng=o.querySelector('#sfNewG');
    gsel.onchange=function(){ng.style.display=this.value==='__new'?'block':'none';if(this.value==='__new')ng.focus();};
    /* Kirill yozuv — chiqib ketganda avtomatik Lotinga */
    o.addEventListener('focusout',function(e){var i=e.target;if(i&&i.dataset&&i.dataset.t&&/[\u0400-\u04FF]/.test(i.value))i.value=lat(i.value);});
    o.querySelector('#sfFile').onchange=function(){var f=this.files&&this.files[0];if(!f)return;resizePhoto(f).then(function(u){pend.photo=u;var pv=o.querySelector('#sfPv');pv.style.backgroundImage='url('+u+')';pv.textContent='';o.querySelector('#sfRm').style.display='';}).catch(function(e){o.querySelector('#sfErr').textContent=e.message;});};
    o.querySelector('#sfRm').onclick=function(){pend.photo=null;var pv=o.querySelector('#sfPv');pv.style.backgroundImage='';pv.textContent='📷';this.style.display='none';};
    o.querySelector('#sfSave').onclick=function(){
      var v={};o.querySelectorAll('[data-k]').forEach(function(i){var val=String(i.value||'').trim();v[i.dataset.k]=i.dataset.t?lat(val):val;});
      if(v.grp==='__new'){var nn=lat(String(ng.value||'').trim());if(nn.length<3){o.querySelector('#sfErr').textContent='Yangi guruh nomini yozing.';return;}var g=groups();if(g.indexOf(nn)<0)g.push(nn);saveGroups(g);v.grp=nn;}
      if(v.fio.split(/\s+/).length<2){o.querySelector('#sfErr').textContent='F.I.Sh ni to\'liq yozing (kamida familiya va ism).';return;}
      if(!v.pos){o.querySelector('#sfErr').textContent='Lavozimini yozing.';return;}
      if(v.jshshir&&!/^\d{14}$/.test(v.jshshir.replace(/\s/g,''))){o.querySelector('#sfErr').textContent='JShShIR 14 ta raqamdan iborat bo\'lishi kerak.';return;}
      var rec=id?x:{id:'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),ord:S().length};
      Object.keys(v).forEach(function(k){rec[k]=v[k];}); rec.jshshir=(rec.jshshir||'').replace(/\s/g,'');
      if(!id)S().push(rec);
      if(pend.photo)P()[rec.id]=pend.photo; else if(pend.photo===null)delete P()[rec.id];
      try{dirty();}catch(e){} o.remove(); render(); toast('✅ '+rec.fio+' saqlandi'); setTimeout(function(){bdayBoot(true);},800);
    };
    setTimeout(function(){o.querySelector('[data-k="fio"]').focus();},60);
  });
}
function grpModal(){
  var g=groups(),cnt={};S().forEach(function(x){if(x.grp)cnt[x.grp]=(cnt[x.grp]||0)+1;});
  var paint=function(o){o.querySelector('#gmL').innerHTML=groups().map(function(n){var c=cnt[n]||0;return '<div class="sf-gr"><span>'+E(n)+' <small>'+c+' ta xodim</small></span>'+(c?'':'<button type="button" data-d="'+E(n)+'" title="O\'chirish">🗑</button>')+'</div>';}).join('');};
  modal('<h3>🗂 Shtat guruhlari</h3><div class="sf-sub">Yangi shtat (bo\'lim) kelsa, nomini shu yerga qo\'shing. Xodim qo\'shishda ro\'yxatdan tanlanadi. Xodimi bor guruhni o\'chirib bo\'lmaydi.</div><div id="gmL" class="sf-grl"></div>'
   +'<div class="sf-gadd"><input id="gmN" class="lc-in" placeholder="Yangi guruh nomi (Kirill yoki Lotin)" maxlength="80"><button type="button" class="btn" id="gmAdd">➕ Qo\'shish</button></div><div class="sf-err" id="gmE"></div><div class="sf-ft"><button type="button" class="btn ghost" data-x>Yopish</button></div>','',function(o){
    paint(o);
    var add=function(){var nm=lat(o.querySelector('#gmN').value.trim());if(nm.length<3){o.querySelector('#gmE').textContent='Nomni to\'liq yozing.';return;}var gl=groups();if(gl.indexOf(nm)>=0){o.querySelector('#gmE').textContent='Bunday guruh bor.';return;}gl.push(nm);saveGroups(gl);o.querySelector('#gmN').value='';o.querySelector('#gmE').textContent='';paint(o);list();};
    o.querySelector('#gmAdd').onclick=add;o.querySelector('#gmN').addEventListener('keydown',function(e){if(e.key==='Enter')add();});
    o.querySelector('#gmL').addEventListener('click',function(e){var b=e.target.closest('[data-d]');if(!b)return;var nm=b.dataset.d;saveGroups(groups().filter(function(x){return x!==nm;}));paint(o);list();});
    setTimeout(function(){o.querySelector('#gmN').focus();},60);
  });
}
window.staffDel=function(id){
  var x=S().find(function(s){return s.id===id;}); if(!x) return;
  if(!confirm('«'+x.fio+'» xodimlar ro\'yxatidan o\'chirilsinmi?')) return;
  DB.staff=S().filter(function(s){return s.id!==id;}); delete P()[id];
  try{dirty();}catch(e){} render(); toast('🗑 O\'chirildi: '+x.fio);
};
function settings(){
  var h=head();
  modal('<h3>✍️ Tabrik imzosi</h3><div class="sf-sub">Tabriknoma shu rahbar nomidan va tashkilot nomidan yoziladi.</div><div class="sf-fg">'
   +'<label class="sf-f full"><span>Rahbar F.I.Sh</span><input id="hdName" value="'+E(h.name)+'"></label><label class="sf-f full"><span>Lavozimi</span><input id="hdTitle" value="'+E(h.title)+'"></label>'
   +'<label class="sf-f full"><span>Imzo (tabriknomada shunday ko\'rinadi)</span><input id="hdSig" value="'+E(h.sig)+'" placeholder="A. Artikov"></label><label class="sf-f full"><span>Tabriknoma yozuvi</span><select id="hdLang"><option value="both">Ikkalasi: yangi lotin va kirill</option><option value="new">Faqat yangi lotin</option><option value="cyr">Faqat kirill</option></select></label><label class="sf-f full"><span>Ayollar kartasidagi gul</span><select id="hdFlower"><option value="auto">Avto (har xodimga har xil)</option><option value="1">🌷 Pushti-sariq</option><option value="2">🌷 Sariq</option><option value="3">🌷 Qizil</option></select></label></div>'
   +'<div class="sf-sub">Imzo aynan siz yozgandek chiqadi: <b>A. Artikov</b> kabi.</div><div class="sf-ft"><button type="button" class="btn ghost" data-x>Bekor qilish</button><button type="button" class="btn" id="hdOk">💾 Saqlash</button></div>','',function(o){
    o.querySelector('#hdLang').value=meta().cardLang||'both';o.querySelector('#hdFlower').value=meta().flower||'auto';
    o.querySelector('#hdOk').onclick=function(){meta().head={name:lat(o.querySelector('#hdName').value.trim())||h.name,title:lat(o.querySelector('#hdTitle').value.trim())||h.title,sig:lat(o.querySelector('#hdSig').value.trim())||h.sig};meta().cardLang=o.querySelector('#hdLang').value;meta().flower=o.querySelector('#hdFlower').value;try{dirty();}catch(e){}o.remove();toast('✅ Saqlandi');};
  });
}
/* ---------- tabriknoma: davlat tashkilotlari uchun rasmiy shablon ---------- */
var FLW=["data:image/webp;base64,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","data:image/webp;base64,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","data:image/webp;base64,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"],FLWR=[1.051,1.080,1.093];
var OPEN=["Tug'ilgan kuningiz bilan chin qalbimizdan tabriklaymiz!","Tavallud ayyomingiz muborak bo'lsin!","Sizni tug'ilgan kuningiz bilan yurakdan tabriklaymiz!"];
var THX={
 lead:["Rahbarlik mas'uliyatini sharaf bilan ko'tarib, jamoamizga doimo tayanch va ishonch bo'lib kelayotganingiz uchun minnatdormiz.","Sizning bilimingiz, tajribangiz va adolatli yondashuvingiz jamoamizning g'ururi va kuchidir.","Qat'iyatingiz va yuksak mas'uliyatingiz tufayli tashkilotimiz ulkan marralarni zabt etmoqda."],
 deputy:["Rahbariyatning ishonchli suyanchi sifatida vazifalarni sidqidildan bajarayotganingiz uchun chuqur minnatdormiz.","Mas'uliyatli va odil faoliyatingiz jamoamizdagi tartib hamda hamjihatlikka mustahkam asos bo'lmoqda.","Tashkilotchilik qobiliyatingiz va g'ayratingiz ishimiz samarasini yanada oshirmoqda."],
 chief:["Chuqur bilimingiz va boy tajribangiz tashkilotimiz yutuqlarining mustahkam poydevori bo'lib xizmat qilmoqda.","Murakkab vazifalarni puxta va o'z vaqtida hal etayotganingiz uchun sizga katta rahmat.","Kasbiy mahoratingiz yosh mutaxassislar uchun namuna ekanidan faxrlanamiz."],
 spec:["Halol mehnatingiz, mas'uliyatingiz va fidoyiligingiz bilan jamoamizga qo'shayotgan hissangiz uchun minnatdormiz.","Sizdek mehnatsevar va ishonchli hamkasbimiz borligidan faxrlanamiz.","Ishga puxta va vijdonan yondashishingiz jamoamiz uchun yaxshi namuna bo'lmoqda."],
 tech:["Texnik bilimingiz, aniqligingiz va puxtaligingiz tufayli ishlarimiz uzluksiz va sifatli kechmoqda.","Murakkab vaziyatlarda ham tez va to'g'ri qaror topa olishingiz uchun sizga chin dildan rahmat.","Mehnatga sadoqatingiz va kasbiy mahoratingiz hamkasblaringizning hurmatiga sazovor."],
 fin:["Hisob-kitobdagi aniqligingiz, halolligingiz va mas'uliyatingiz uchun chuqur minnatdormiz.","Moliyaviy intizomni mustahkam saqlab kelayotganingiz jamoamiz uchun katta ishonchdir.","Puxta va xolis ishingiz tashkilotimiz barqarorligining kafolatidir."],
 law:["Qonun ustuvorligini ta'minlashdagi mas'uliyatli va xolis faoliyatingiz uchun minnatdormiz.","Huquqiy bilimingiz va adolatparvarligingiz jamoamizga katta ishonch bag'ishlaydi.","Murakkab masalalarni qonun doirasida puxta hal etayotganingiz uchun sizga rahmat."],
 hr:["Jamoamizning shakllanishi va hamjihatligiga qo'shayotgan hissangiz uchun minnatdormiz.","Tartibli, adolatli va mehribon munosabatingiz xodimlarimizga ishonch beradi.","Hujjatlarni puxta yuritayotganingiz va hamkasblarga e'tiboringiz uchun sizga katta rahmat."],
 driver:["Mehnatga sadoqatingiz, ehtiyotkorligingiz va ishga o'z vaqtida kelishingiz uchun minnatdormiz.","Yo'llarda mas'uliyat bilan ishlayotganingiz va texnikaga e'tiboringiz uchun sizga katta rahmat.","Halol va sidqidildan mehnatingiz jamoamiz uchun ishonchli tayanchdir."],
 guard:["Tunu kun hushyorlik bilan vazifangizni sidqidildan bajarayotganingiz va obyekt xavfsizligi uchun mas'uliyat ko'tarayotganingiz uchun katta rahmat.","Sadoqatingiz va halol mehnatingiz jamoamizga xotirjamlik va ishonch bag'ishlaydi.","Postdagi intizomingiz va tezkorligingiz uchun chuqur minnatdormiz."],
 oper:["Diqqatingiz, sabr-toqatingiz va ma'lumotlarni aniq yuritishingiz ishimizning ravon ketishini ta'minlamoqda.","Zamonaviy texnologiyalarni o'zlashtirib, jamoamizga yordam berayotganingiz uchun minnatdormiz.","Tezkor va aniq faoliyatingiz tufayli har bir ma'lumot o'z vaqtida yetib bormoqda."],
 worker:["Halol va sidqidildan mehnatingiz tufayli poligonlarimiz toza va tartibli saqlanmoqda.","Qiyinchilikdan qochmay mehnat qilayotganingiz uchun sizga chin yurakdan rahmat.","Mehnatingiz jamoamizning kundalik yutuqlarida katta o'rin egallaydi."],
 clerk:["Ish yuritishdagi tartibingiz, aniqligingiz va e'tiboringiz uchun minnatdormiz.","Hujjatlarni o'z vaqtida va xatosiz yuritayotganingiz jamoamiz ishini ancha yengillashtirmoqda.","Mehribon muomalangiz va mas'uliyatingiz hamkasblaringizning hurmatini qozongan."],
 gen:["Jamoamizning ajralmas a'zosi sifatida qilayotgan mehnatingiz uchun chin qalbimizdan minnatdormiz.","Mehnatsevarligingiz va mas'uliyatingiz bilan jamoamizga katta hissa qo'shayotganingiz uchun rahmat.","Sizdek ishonchli hamkasbimiz borligidan faxrlanamiz."]
};
var WSH={
 m:["Sizga mustahkam sog'liq, oilaviy baxt va barcha ishlaringizda omad tilaymiz.","Uyingizda tinchlik va farovonlik, ishingizda barakali yutuqlar hamroh bo'lsin.","Umringiz uzoq, dasturxoningiz to'kin, orzu-niyatlaringiz ro'yobga chiqsin.","Doimo salomat va omon bo'ling, farzandlaringiz kamolini ko'rib, oilangiz davrasida baxtli yashang."],
 f:["Sizga mustahkam sog'liq, oilaviy baxt-saodat va barcha ishlaringizda omad tilaymiz.","Hayotingiz nurli, oilangiz tinch-totuv, qalbingiz ezgu orzularga boy bo'lsin.","Uyingizda mehr-oqibat va farovonlik hukmron bo'lsin, har kuningiz quvonchli o'tsin.","Doimo salomat va xushbaxt bo'ling, farzandlaringizning quvonchini ko'ring."]
};
function isFemale(x){return /qizi|қизи|кизи|kizi/i.test(String(x.fio||''))||x.sex==='f';}
function wishCat(pos){
  var p=String(pos||'').toLowerCase();
  if(/o'rinbosar|urinbosar|ўринбосар|уринбосар/.test(p)) return 'deputy';
  if(/bosh\s+(mutaxassis|muhandis|buxgalter|hisobchi|yurist|texnolog|inspektor)|бош\s+(мутахассис|муҳандис|бухгалтер)/.test(p)) return 'chief';
  if(/boshliq|boshlig|direktor|rahbar|mudir|бошлиқ|бошлиғ|директор|раҳбар|мудир/.test(p)) return 'lead';
  if(/buxgalter|hisobchi|iqtisodchi|moliya|бухгалтер|иқтисодчи|молия/.test(p)) return 'fin';
  if(/yurist|huquq|юрист|ҳуқуқ/.test(p)) return 'law';
  if(/kadr|кадр/.test(p)) return 'hr';
  if(/kotib|ish yurit|devonxona|arxiv|ta'minot|котиб|иш юрит/.test(p)) return 'clerk';
  if(/dispetcher|operator|dasturchi|axborot|kompyuter|диспетчер|оператор|дастурчи|ахборот/.test(p)) return 'oper';
  if(/haydovchi|shofyor|mashinist|traktorchi|ekskavator|buldozer|ҳайдовчи|шофёр|машинист|тракторчи/.test(p)) return 'driver';
  if(/qorovul|qo'riqchi|soqchi|navbatchi|xavfsizlik|қоровул|қўриқчи|посбон|навбатчи/.test(p)) return 'guard';
  if(/tozalovchi|farrosh|ishchi|bog'bon|mexanik|elektrik|chilangar|payvand|slesar|yuk tashuvchi|xizmat ko'rsat|тозаловчи|фаррош|ишчи|механик|электрик/.test(p)) return 'worker';
  if(/texnik|muhandis|texnolog|техник|муҳандис|технолог/.test(p)) return 'tech';
  if(/mutaxassis|inspektor|nazoratchi|ekolog|laborant|мутахассис|инспектор|назоратчи/.test(p)) return 'spec';
  return 'gen';
}
function hsh(s){var h=0;s=String(s);for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h;}
function wish(x){
  var cat=wishCat(x.pos),a=THX[cat]||THX.gen,w=WSH[isFemale(x)?'f':'m'],yr=new Date().getFullYear();
  return OPEN[hsh('o'+x.id+yr)%OPEN.length]+' '+a[hsh(x.id+yr)%a.length]+' '+w[hsh(yr+'w'+x.id)%w.length];
}
function svgUri(s){return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);}
function flowerG(tx,ty,sc){
  var cx=210,cy=330;
  var petal=function(a,len,wid,c1,c2,op){return '<g transform="rotate('+a+' '+cx+' '+cy+')"><path d="M'+cx+' '+cy+' C'+(cx-wid)+' '+(cy-len*.30)+' '+(cx-wid*.75)+' '+(cy-len*.82)+' '+cx+' '+(cy-len)+' C'+(cx+wid*.75)+' '+(cy-len*.82)+' '+(cx+wid)+' '+(cy-len*.30)+' '+cx+' '+cy+'Z" fill="url(#pt'+c1+')" fill-opacity="'+op+'" stroke="#c79a3a" stroke-opacity=".7" stroke-width="1.2"/><path d="M'+cx+' '+(cy-10)+' L'+cx+' '+(cy-len*.78)+'" stroke="#c79a3a" stroke-opacity=".35" stroke-width=".8"/></g>';};
  var leaf=function(a){return '<g transform="rotate('+a+' '+cx+' '+(cy+24)+')"><path d="M'+cx+' '+(cy+24)+' C'+(cx-38)+' '+(cy-30)+' '+(cx-28)+' '+(cy-120)+' '+cx+' '+(cy-168)+' C'+(cx+28)+' '+(cy-120)+' '+(cx+38)+' '+(cy-30)+' '+cx+' '+(cy+24)+'Z" fill="#0d3b2a" fill-opacity=".22" stroke="#0d3b2a" stroke-opacity=".4" stroke-width="1"/><path d="M'+cx+' '+(cy+14)+' L'+cx+' '+(cy-148)+'" stroke="#0d3b2a" stroke-opacity=".3" stroke-width=".9"/></g>';};
  var g='<g transform="translate('+tx+' '+ty+') scale('+sc+')">';
  [-64,64,-40,40].forEach(function(a){g+=leaf(a);});
  [-82,-58,-34,34,58,82].forEach(function(a){g+=petal(a,206,50,1,0,.62);});
  [-42,-21,0,21,42].forEach(function(a){g+=petal(a,168,42,2,0,.74);});
  [-19,0,19].forEach(function(a){g+=petal(a,118,32,3,0,.9);});
  return g+'<circle cx="'+cx+'" cy="'+(cy-8)+'" r="9" fill="#c79a3a" fill-opacity=".75"/></g>';
}
function backSvg(x,fem,hasPh,ph){
  var W=1123,H=794,SK=410,SB=330;   /* rasm paneli: tepada 410, pastda 330 — qiya chegara */
  var s='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+W+'" height="'+H+'" viewBox="0 0 '+W+' '+H+'">';
  s+='<defs>'
   +'<linearGradient id="gA" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b3a2a"/><stop offset="1" stop-color="#16774f"/></linearGradient>'
   +'<linearGradient id="gB" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#2b86c5"/><stop offset="1" stop-color="#4aa82b"/></linearGradient>'
   +'<linearGradient id="gC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fd13a"/><stop offset="1" stop-color="#2f9a46"/></linearGradient>'
   +'<linearGradient id="gP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b3a2a" stop-opacity="0"/><stop offset=".62" stop-color="#0b3a2a" stop-opacity="0"/><stop offset="1" stop-color="#0b3a2a" stop-opacity=".78"/></linearGradient>'
   +'<linearGradient id="gF" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#17603f"/><stop offset="1" stop-color="#082a1e"/></linearGradient>'
   +'<linearGradient id="pt1" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#f1c7bf"/><stop offset="1" stop-color="#e49f94"/></linearGradient>'
   +'<linearGradient id="pt2" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#f9dcd5"/><stop offset="1" stop-color="#eeb3a8"/></linearGradient>'
   +'<linearGradient id="pt3" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff0ea"/><stop offset="1" stop-color="#f6cfc6"/></linearGradient>'
   +'<clipPath id="pc"><polygon points="0,0 '+SK+',0 '+SB+','+H+' 0,'+H+'"/></clipPath></defs>';
  s+='<rect width="'+W+'" height="'+H+'" fill="#f8faf7"/>';
  /* o'ng yuqori va pastki burchak shakllari */
  s+='<polygon points="'+W+',0 '+W+',210 905,0" fill="url(#gA)"/><polygon points="'+W+',0 '+W+',108 1017,0" fill="url(#gB)" fill-opacity=".92"/>';
  s+='<polygon points="'+W+','+H+' '+W+','+(H-150)+' 985,'+H+'" fill="url(#gA)"/><polygon points="'+W+','+H+' '+W+','+(H-70)+' 1055,'+H+'" fill="url(#gC)"/>';
  /* rasm paneli */
  if(hasPh) s+='<image x="0" y="0" width="'+SK+'" height="'+H+'" preserveAspectRatio="xMidYMin slice" clip-path="url(#pc)" xlink:href="'+ph+'" href="'+ph+'"/>';
  else s+='<polygon points="0,0 '+SK+',0 '+SB+','+H+' 0,'+H+'" fill="url(#gF)"/>';
  s+='<polygon points="0,0 '+SK+',0 '+SB+','+H+' 0,'+H+'" fill="url(#gP)"/>';
  /* qiya chegarada ikki rangli lenta */
  s+='<polygon points="'+SK+',0 '+(SK+26)+',0 '+(SB+26)+','+H+' '+SB+','+H+'" fill="url(#gC)"/><polygon points="'+(SK+26)+',0 '+(SK+36)+',0 '+(SB+36)+','+H+' '+(SB+26)+','+H+'" fill="#1d3f6e"/>';
  s+='<rect x="0" y="0" width="'+W+'" height="6" fill="url(#gB)"/>';
  return s+'</svg>';
}
function prepPhoto(src){
  return new Promise(function(res){
    var im=new Image();
    im.onload=function(){
      try{
        var tw=820,th=1588,c=document.createElement('canvas');c.width=tw;c.height=th;
        var g=c.getContext('2d');g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
        var sr=im.width/im.height,tr=tw/th,sx=0,sy=0,sw=im.width,sh=im.height;
        if(sr>tr){sw=im.height*tr;sx=(im.width-sw)/2;}else{sh=im.width/tr;sy=0;}
        g.drawImage(im,sx,sy,sw,sh,0,0,tw,th);
        /* tiniqlashtirish (unsharp): markaz piksel kuchaytiriladi, qo'shnilar ayiriladi */
        var id=g.getImageData(0,0,tw,th),d=id.data,o=new Uint8ClampedArray(d.length),W4=tw*4,amt=0.7;
        o.set(d);
        for(var y=1;y<th-1;y++){for(var x=1;x<tw-1;x++){var i=(y*tw+x)*4;
          for(var k=0;k<3;k++){var c0=d[i+k],lap=4*c0-d[i+k-4]-d[i+k+4]-d[i+k-W4]-d[i+k+W4];var v=c0+lap*amt*0.5;
            /* yengil kontrast */ v=(v-128)*1.06+128+4;o[i+k]=v;}
        }}
        g.putImageData(new ImageData(o,tw,th),0,0);
        res(c.toDataURL('image/jpeg',0.94));
      }catch(e){res(src);}
    };
    im.onerror=function(){res(src);};
    im.src=src;
  });
}
function cardHtml(x){
  var logo='';try{var im=document.querySelector('.letterhead img');logo=im?im.src:'';}catch(e){}
  var ph=x._ph||P()[x.id],hd=head(),b=bday(x.birth),dt=fd(ymd(new Date())),fem=isFemale(x);
  var G='#0d3b2a',N='#1d3f6e',GD='#b8892b',INK='#12201a';
  var SANS="'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif";
  var SERIF="'Palatino Linotype','Book Antiqua',Palatino,Georgia,'Times New Roman',serif";
  var msg=wish(x),fs=fem?(msg.length>320?15.5:(msg.length>280?16.5:17.5)):(msg.length>330?19:(msg.length>270?20.5:22));
  var fi=(function(){var k=String(meta().flower||'auto');return /^[123]$/.test(k)?(+k-1):hsh('f'+x.id)%3;})();
  var nm=addrName(x.fio),nfs=Math.max(30,Math.min(46,Math.floor(560/(Math.max(8,nm.length)*0.56))));
  var h=[];
  h.push('<div style="width:1123px;height:794px;box-sizing:border-box;position:relative;overflow:hidden;background:#f8faf7;font-family:'+SANS+';color:'+INK+'">');
  h.push('<img src="'+svgUri(backSvg(x,fem,!!ph,ph))+'" style="position:absolute;left:0;top:0;width:1123px;height:794px">');
  if(!ph) h.push('<div style="position:absolute;left:0;top:0;width:340px;height:794px;color:var(--pm-t0,#e9f6ee);font:700 128px '+SERIF+';text-align:center;line-height:794px;letter-spacing:.04em">'+E(initials(x.fio))+'</div>');
  /* sana — rasm pastida */
  h.push('<div style="position:absolute;left:34px;bottom:36px;color:var(--pm-fg,#fff)"><div style="font:800 26px '+SANS+';letter-spacing:.04em">'+dt+'</div><div style="font:700 11.5px '+SANS+';letter-spacing:.28em;text-transform:uppercase;margin-top:6px;color:var(--pm-t0,#d9ecc2)">Andijon viloyati</div></div>');
  /* ayollar kartasida — haqiqiy gul (tiniq, shaffof fonli) */
  if(fem) h.push('<img src="'+FLW[fi]+'" style="position:absolute;left:800px;top:'+Math.round(650-300/FLWR[fi])+'px;width:300px;height:'+Math.round(300/FLWR[fi])+'px">');
  /* mazmun */
  h.push('<div style="position:absolute;left:470px;right:70px;top:34px;bottom:178px;display:flex;flex-direction:column">');
  h.push('<div style="display:flex;align-items:center;gap:14px;max-width:470px">'+(logo?'<img src="'+logo+'" style="width:46px;height:56px;object-fit:contain">':'')
    +'<div style="font:800 11.5px '+SANS+';color:'+G+';line-height:1.35;text-transform:uppercase;letter-spacing:.04em">“Chiqindi poligonlarini boshqarish direksiyasi” davlat muassasasi<div style="font:700 9.5px '+SANS+';color:'+N+';margin-top:3px;letter-spacing:.16em">Andijon viloyat hududiy boshqarmasi</div></div></div>');
  h.push('<div style="margin-top:46px;font:800 12.5px '+SANS+';letter-spacing:.34em;color:#2b86c5;text-transform:uppercase">Tug\'ilgan kun munosabati bilan</div>');
  h.push('<div style="margin-top:4px;font:800 66px '+SANS+';letter-spacing:.07em;color:'+G+';text-transform:uppercase;line-height:1.08">Tabriknoma</div>');
  h.push('<div style="display:flex;gap:6px;margin:10px 0 22px"><div style="width:110px;height:5px;background:linear-gradient(90deg,#2b86c5,#4aa82b)"></div><div style="width:26px;height:5px;background:'+GD+'"></div></div>');
  h.push('<div style="font:600 15px '+SANS+';color:var(--pm-t2,#5f7068);letter-spacing:.08em">Hurmatli</div>');
  h.push('<div style="font:800 '+nfs+'px '+SANS+';color:'+INK+';line-height:1.14;margin-top:2px;letter-spacing:.005em">'+E(nm)+'</div>');
  if(b&&!fem) h.push('<div style="margin-top:12px"><span style="display:inline-block;background:'+G+';color:var(--pm-fg,#fff);padding:3px 14px;font:700 12.5px '+SANS+';letter-spacing:.14em;text-transform:uppercase">'+b.age+' yosh</span></div>');
  h.push('<div style="font:italic 400 '+fs+'px '+SERIF+';line-height:1.6;color:#27382f;margin-top:22px;max-width:'+(fem?320:560)+'px">«'+E(msg)+'»</div>');
  h.push('</div>');
  /* pastki qator: chap chekkada — sana(rasmda), o'ng chekkada — imzo */
  h.push('<div style="position:absolute;left:470px;right:70px;bottom:44px;height:116px;border-top:1px solid #b5c1b9;display:flex;justify-content:'+(fem?'flex-start':'flex-end')+';align-items:flex-end">');
  h.push('<div style="width:350px;text-align:center"><div style="font:600 12.5px '+SANS+';color:var(--pm-t2,#4d5f55);line-height:1.4">'+E(hd.title)+' nomidan va butun jamoa nomidan</div>'
    +'<div style="margin:26px 20px 0;border-top:1.5px solid '+INK+';padding-top:8px;font:700 26px '+SERIF+';letter-spacing:.07em;color:'+INK+'">'+E(hd.sig)+'</div></div>');
  h.push('</div></div>');
  return h.join('');
}
function cvAs(h,mode){try{if(mode&&window.__pgCyrHtmlAs)return window.__pgCyrHtmlAs(h,mode);}catch(e){}return cv(h);}
function cardModes(){var l=meta().cardLang||'both';return l==='both'?['new','cyr']:[l==='cyr'?'cyr':'new'];}
function capHtml(x){var hd=head();return '🎂 <b>'+E(x.fio)+'</b> — bugun tug\'ilgan kuni!\n'+(x.pos?'💼 '+E(x.pos)+'\n':'')+'\n<i>'+E(hd.title)+' '+E(hd.sig)+' va butun jamoa nomidan chin qalbdan tabriklaymiz!</i>';}
async function renderCard(x,mode){mode=mode||'new';var src=P()[x.id];try{x._ph=src?await prepPhoto(src):null;}catch(e){x._ph=null;}var img;try{img=await window.__pgRenderImg(cvAs(cardHtml(x),mode),1123,2.6,'image/jpeg');}finally{delete x._ph;}img.name='tabriknoma'+(mode==='cyr'?'_kirill':'')+'.jpg';return img;}
window.__pgRenderCard=renderCard;
async function sendCard(id,btn){
  var x=S().find(function(s){return s.id===id;}); if(!x) return;
  if(!window.__tgPost||!window.__fbToken||!window.__pgRenderImg){toast('Tizimga qayta kiring',true);return;}
  var old=btn.textContent;btn.disabled=true;btn.textContent='⏳ …';
  try{var ms=cardModes();for(var mi=0;mi<ms.length;mi++){var img=await renderCard(x,ms[mi]);await window.__tgPost(img,mi===0?cv(capHtml(x)):cvAs('🔤 '+E(x.fio)+' — tabriknoma (kirill yozuvi)','cyr'));}toast('📨 Tabriknoma Telegramga yuborildi: '+x.fio);}
  catch(e){toast('❌ Yuborilmadi: '+(e.message||e),true);}
  btn.disabled=false;btn.textContent=old;
}
/* ---------- chop etish (rasmiy ro'yxat ko'rinishida) ---------- */
function printList(){
  var rows=S().slice(),order=units().map(function(u){return u.id;});
  var gord=groups();rows.sort(function(a,b){var d=order.indexOf(a.unit)-order.indexOf(b.unit);return d||(gord.indexOf(a.grp)-gord.indexOf(b.grp))||(+a.ord||0)-(+b.ord||0);});
  if(!rows.length){toast('Ro\'yxat bo\'sh',true);return;}
  var css='body{font-family:"Times New Roman",serif;margin:14mm 10mm;color:#000}h1{font-size:15px;text-align:center;margin:0 0 4px}.dt{text-align:right;color:#c00;font-style:italic;font-size:13px;margin-bottom:6px}table{border-collapse:collapse;width:100%;font-size:11.5px}th,td{border:1px solid var(--pm-s0,#000);padding:4px 5px;vertical-align:middle;text-align:center}th{font-weight:bold}.sf-grp td{font-weight:bold;font-size:13px;background:#f2f2f2}td.sf-edu{text-align:center}.sf-grp td{text-align:left}img{width:70px;height:88px;object-fit:cover}small{color:#222}@page{size:A4 landscape;margin:8mm}tr{page-break-inside:avoid}';
  var w=window.open('','_blank'); if(!w){toast('Chop etish oynasi ochilmadi (brauzer bloklagan)',true);return;}
  w.document.open();
  w.document.write('<!doctype html><html><head><meta charset="utf-8"><title>Xodimlar ro\'yxati</title><style>'+css+'</style></head><body><h1>“Chiqindi poligonlarini boshqarish direksiyasi” davlat muassasasi hududiy boshqarmasi xodimlarining<br>Ro\'yxati</h1><div class="dt">'+fd(ymd(new Date()))+' holatiga</div>'+tableHtml(rows,false)+'</body></html>');
  w.document.close(); setTimeout(function(){try{w.focus();w.print();}catch(e){}},700);
}
/* ---------- tug'ilgan kunlar: bugungi oyna va Worker'ga navbat ---------- */
function showToday(arr){
  var h='<h3>🎉 Bugun tug\'ilgan kun!</h3>'+arr.map(function(r){var ph=P()[r.x.id];return '<div class="sf-today pop" data-id="'+E(r.x.id)+'"><div class="sf-tph" style="'+(ph?'background-image:url('+ph+')':'')+'">'+(ph?'':E(initials(r.x.fio)))+'</div><div class="sf-tx"><div class="sf-tn">'+E(r.x.fio)+'</div><div class="sf-ts">'+E(r.x.pos||'')+' · '+r.b.age+' yoshga to\'ldi</div></div><button type="button" class="btn" data-a="card">📨 Tabrik yuborish</button></div>';}).join('')+'<div class="sf-ft"><button type="button" class="btn ghost" data-x>Keyinroq</button></div>';
  modal(h,'',function(o){o.addEventListener('click',function(e){var b=e.target.closest('[data-a="card"]');if(b){var c=b.closest('[data-id]');sendCard(c.dataset.id,b);}});});
}
async function queueBdays(){
  if(window.__pgRole==='staff'||!window.__fbToken||!window.__pgRenderImg) return;
  var list=S().map(function(x){var b=bday(x.birth);return b?{x:x,b:b}:null;}).filter(Boolean); if(!list.length) return;
  var done={};try{done=JSON.parse(localStorage.getItem('pgBdQ')||'{}');}catch(e){}
  var hs=head().name,items=[],keys=[];
  for(var i=0;i<list.length&&items.length<6;i++){
    var r=list[i]; if(r.b.days>7) continue; var date=ymd(r.b.date),sig=date+'|'+r.x.id+'|'+(r.x.fio||'')+'|'+(r.x.pos||'')+'|'+((P()[r.x.id]||'').length)+'|'+hs+'|v4|'+(meta().cardLang||'both')+'|'+(meta().flower||'auto');
    if(done[r.x.id+'@'+date]===sig) continue;
    try{var ms2=cardModes(),im1=await renderCard(r.x,ms2[0]),it={id:r.x.id,date:date,fio:cv(r.x.fio),caption:cv(capHtml(r.x)),card:im1.canvas.toDataURL('image/jpeg',0.86).split(',')[1]};if(ms2[1]){var im2=await renderCard(r.x,ms2[1]);it.card2=im2.canvas.toDataURL('image/jpeg',0.86).split(',')[1];it.caption2=cvAs('🔤 '+E(r.x.fio)+' — tabriknoma (kirill yozuvi)','cyr');}items.push(it);keys.push([r.x.id+'@'+date,sig]);}catch(e){}
  }
  var lsig=list.map(function(r){return r.x.id+r.x.birth+r.x.fio;}).join('|');
  if(!items.length&&localStorage.getItem('pgBdL')===lsig) return;
  try{
    var tok=await window.__fbToken(),url=((meta().tgUrl||'https://direksiyapoligonbot.rumaysoyim.workers.dev')+'').trim().replace(/\/$/,'');
    var r2=await fetch(url+'/bday',{method:'POST',headers:{Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:JSON.stringify({list:list.map(function(r){return {id:r.x.id,fio:cv(r.x.fio),pos:cv(r.x.pos||''),md:ymd(r.b.date).slice(5)};}),items:items})});
    var j={};try{j=await r2.json();}catch(e){}
    if(r2.ok&&j.ok){keys.forEach(function(k){done[k[0]]=k[1];});localStorage.setItem('pgBdQ',JSON.stringify(done));localStorage.setItem('pgBdL',lsig);}
  }catch(e){}
}
var booted=false;
function bdayBoot(force){
  try{
    if(window.__pgRole==='staff'||typeof DB==='undefined'||!S().length) return;
    var key='pgBdShown:'+ymd(new Date());
    var td=S().map(function(x){return {x:x,b:bday(x.birth)};}).filter(function(r){return r.b&&r.b.days===0;});
    if(!force&&td.length&&!localStorage.getItem(key)){localStorage.setItem(key,'1');showToday(td);}
    queueBdays();
  }catch(e){}
}
window.__pgBdayBoot=function(){ if(booted) return; booted=true; bdayBoot(false); };
window.__pgStaffRender=render; window.__pgBdayCard=cardHtml; window.__pgStaffUnits=units;
})();

/*STAFF-END*/

/*SAFE-START*/
(function(){
function $(i){return document.getElementById(i);}
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function dn(id){try{return distName(id);}catch(e){return id;}}
function fdt(ts){var d=new Date(ts);return ('0'+d.getDate()).slice(-2)+'.'+('0'+(d.getMonth()+1)).slice(-2)+'.'+d.getFullYear()+' '+('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);}
function fd(s){return /^\d{4}-\d{2}-\d{2}$/.test(s||'')?s.slice(8)+'.'+s.slice(5,7)+'.'+s.slice(0,4):s;}
function rk(r){return String((r&&r.plate)||'').replace(/\s+/g,' ').trim().toUpperCase()+'|'+((r&&r.driver)||'')+'|'+(+(r&&r.m3)||0)+'|'+((r&&r.time)||'');}
function counts(day){var o={};Object.keys(day||{}).forEach(function(k){o[k]=(day[k]||[]).length;});return o;}
function total(c){var n=0;Object.keys(c).forEach(function(k){n+=c[k];});return n;}
/* src dagi, joriy bazada YO'Q qatorlar (takrorlarni hisobga olib) */
function missing(date,src){
  var cur=(DB.journal&&DB.journal[date])||{},out={},n=0;
  Object.keys(src||{}).forEach(function(k){
    var have={};(cur[k]||[]).forEach(function(r){var q=rk(r);have[q]=(have[q]||0)+1;});
    var add=[];(src[k]||[]).forEach(function(r){var q=rk(r);if(have[q]>0)have[q]--;else add.push(r);});
    if(add.length){out[k]=add;n+=add.length;}
  });
  return {n:n,by:out};
}
function addMissing(date,src){
  var m=missing(date,src); if(!m.n) return 0;
  DB.journal=DB.journal||{};var day=DB.journal[date]||(DB.journal[date]={});
  Object.keys(m.by).forEach(function(k){day[k]=day[k]||[];m.by[k].forEach(function(r){day[k].push(JSON.parse(JSON.stringify(r)));});});
  try{dirty();}catch(e){} return m.n;
}
function toast(t,bad){var e=$('sxToast');if(!e){e=document.createElement('div');e.id='sxToast';document.body.appendChild(e);}e.textContent=t;e.className=bad?'bad':'ok';e.style.display='block';clearTimeout(e.__t);e.__t=setTimeout(function(){e.style.display='none';},bad?7000:4000);}
function tbl(rows){return '<table class="data sx-t"><thead><tr>'+rows[0].map(function(h){return '<th>'+h+'</th>';}).join('')+'</tr></thead><tbody>'+rows.slice(1).map(function(r){return '<tr>'+r.map(function(c){return '<td>'+c+'</td>';}).join('')+'</tr>';}).join('')+'</tbody></table>';}
function build(){
  var soz=$('p-soz'); if(!soz||$('sxCard')||typeof DB==='undefined'||!DB.meta) return;
  if(window.__pgRole==='staff') return;
  var c=document.createElement('div');c.id='sxCard';c.className='card';
  c.innerHTML='<h3>🛟 Ma\'lumot xavfsizligi va tiklash</h3>'
   +'<div class="hint">Saqlashda boshqa qurilmadagi o\'zgarishlar endi <b>ustidan yozilmaydi</b>, balki birlashtiriladi. Eski nusxalar esa «tiklash nuqtasi» sifatida shu qurilmada saqlanadi.</div>'
   +'<div class="sx-sec"><b>1. Bulut va shu qurilma solishtiruvi</b><div class="sx-row"><input type="date" id="sxDate"><button type="button" class="btn" id="sxCmp">🔍 Tekshirish</button></div><div id="sxCmpOut"></div></div>'
   +'<div class="sx-sec"><b>2. Tiklash nuqtalari</b> <span class="sx-s">(shu qurilmada saqlangan eski daftar nusxalari)</span><div class="sx-row"><button type="button" class="btn ghost" id="sxBak">🔄 Ro\'yxatni yangilash</button></div><div id="sxBakOut"></div></div>'
   +'<div class="sx-sec"><b>3. Zaxira fayldan birlashtirish</b> <span class="sx-s">(«Saqlash (fayl)» bilan olingan .json). Faqat YO\'Q yozuvlar qo\'shiladi, borlari o\'chmaydi.</span><div class="sx-row"><input type="file" id="sxFile" accept=".json,application/json"></div><div id="sxFileOut"></div></div>';
  soz.insertBefore(c,soz.children[1]||null);
  $('sxDate').value=(window.CUR&&CUR.date)||new Date().toISOString().slice(0,10);
  $('sxCmp').onclick=compare;$('sxBak').onclick=bakList;$('sxFile').onchange=fileMerge;
  c.addEventListener('click',function(e){
    var b=e.target.closest('[data-a]');if(!b)return;var a=b.dataset.a;
    if(a==='push'){ if(window.__pgForcePush){window.__pgForcePush('journal/'+b.dataset.d);toast('⏳ Birlashtirib bulutga yozilmoqda…');} }
    else if(a==='pull'){ try{['core','journal','gps','visits','photos'].forEach(function(c){localStorage.removeItem('pgWm_'+c);});}catch(x){} toast('⏳ Bulutdan to\'liq yangilanmoqda…'); setTimeout(function(){location.reload();},600); }
    else if(a==='bmerge'){ bakMerge(b.dataset.k); }
    else if(a==='bdel'){ if(confirm('Bu tiklash nuqtasi o\'chirilsinmi?')){window.__pgBakDel(b.dataset.k).then(bakList);} }
    else if(a==='fadd'){ fileApply(b.dataset.d); }
    else if(a==='fall'){ fileApply(null); }
  });
}
async function compare(){
  var d=$('sxDate').value,out=$('sxCmpOut'); if(!d) return; out.innerHTML='⏳ Tekshirilmoqda…';
  try{
    var loc=counts((DB.journal||{})[d]),cl=await window.__pgCloudGet('journal/'+d),cd=cl?JSON.parse(cl.d):null,cc=cd?counts(cd):{};
    var keys={};Object.keys(loc).concat(Object.keys(cc)).forEach(function(k){keys[k]=1;});
    var rows=[['Tuman','Shu qurilmada','Bulutda','']],lt=0,ct=0;
    Object.keys(keys).forEach(function(k){var a=loc[k]||0,b=cc[k]||0;lt+=a;ct+=b;rows.push([E(dn(k)),a,b,a===b?'✅':(a>b?'⬆ qurilmada ko\'p':'⬇ bulutda ko\'p')]);});
    rows.push(['<b>JAMI</b>','<b>'+lt+'</b>','<b>'+ct+'</b>',lt===ct?'✅ bir xil':'⚠️ farq bor']);
    var h=(cl?'<div class="sx-s">Bulutdagi oxirgi yozuv: '+fdt(+cl.t)+'</div>':'<div class="sx-s">Bulutda bu kun uchun hujjat yo\'q.</div>')+tbl(rows);
    if(lt!==ct||Object.keys(keys).some(function(k){return (loc[k]||0)!==(cc[k]||0);})){
      h+='<div class="sx-row">'+(lt>0?'<button type="button" class="btn" data-a="push" data-d="'+d+'">⬆ Birlashtirib bulutga yozish</button>':'')+'<button type="button" class="btn ghost" data-a="pull">⬇ Bulutdan to\'liq yangilash</button></div><div class="sx-s">«Birlashtirib yozish» ikkala tomondagi yozuvlarni qo\'shadi (hech biri o\'chmaydi).</div>';
    }
    out.innerHTML=h;
  }catch(e){out.innerHTML='<div class="sx-err">❌ '+E(e.message||e)+'</div>';}
}
var BAK={};
async function bakList(){
  var out=$('sxBakOut');out.innerHTML='⏳…';
  var all=(await window.__pgBakAll()).filter(function(x){return x.id.indexOf('journal/')===0;}).sort(function(a,b){return b.at-a.at;});
  if(!all.length){out.innerHTML='<div class="sx-s">Hozircha tiklash nuqtalari yo\'q. (Ular dastur yuklanganda shu qurilmadagi nusxa bulutdagidan farq qilsa, avtomatik saqlanadi.)</div>';return;}
  BAK={};var rows=[['Kun','Saqlangan vaqti','Jami','Tumanlar','']];
  all.forEach(function(x){BAK[x.k]=x;var c={};try{c=counts(JSON.parse(x.d));}catch(e){}
    var ds=x.id.slice(8),m=missing(ds,JSON.parse(x.d));
    rows.push([fd(ds),fdt(x.at),total(c),Object.keys(c).map(function(k){return E(dn(k))+' '+c[k];}).join(', '),(m.n?'<button type="button" class="btn sm" data-a="bmerge" data-k="'+E(x.k)+'">➕ '+m.n+' ta yo\'q qator — qo\'shish</button>':'<span class="sx-s">hammasi bor</span>')+' <button type="button" class="btn sm ghost" data-a="bdel" data-k="'+E(x.k)+'">🗑</button>']);});
  out.innerHTML=tbl(rows);
}
function bakMerge(k){
  var x=BAK[k];if(!x)return;var ds=x.id.slice(8),n=addMissing(ds,JSON.parse(x.d));
  toast(n?'✅ '+n+' ta yo\'qolgan qator '+fd(ds)+' ga qaytarildi. Avtomatik saqlanadi.':'Qo\'shiladigan qator yo\'q.');
  try{renderAll();}catch(e){} bakList();
}
var FILE=null;
function fileMerge(){
  var f=this.files&&this.files[0],out=$('sxFileOut');if(!f)return;out.innerHTML='⏳ Fayl o\'qilmoqda…';
  var fr=new FileReader();fr.onerror=function(){out.innerHTML='<div class="sx-err">Fayl o\'qilmadi.</div>';};
  fr.onload=function(){
    try{
      var o=JSON.parse(fr.result),jr=o.journal||(o.DB&&o.DB.journal)||(o.data&&o.data.journal);
      if(!jr||typeof jr!=='object') throw new Error('Bu faylda daftar (journal) topilmadi.');
      FILE=jr;var rows=[['Kun','Faylda','Qo\'shiladigan (yo\'q) qator','Tumanlar','']],tot=0;
      Object.keys(jr).sort().reverse().forEach(function(d){var m=missing(d,jr[d]);if(!m.n)return;tot+=m.n;
        rows.push([fd(d),total(counts(jr[d])),'<b>'+m.n+'</b>',Object.keys(m.by).map(function(k){return E(dn(k))+' '+m.by[k].length;}).join(', '),'<button type="button" class="btn sm" data-a="fadd" data-d="'+d+'">➕ Qo\'shish</button>']);});
      out.innerHTML=rows.length>1?'<div class="sx-s">Faylda <b>'+tot+'</b> ta qator joriy bazada yo\'q:</div>'+tbl(rows)+'<div class="sx-row"><button type="button" class="btn" data-a="fall">➕ Hammasini qo\'shish ('+tot+' ta)</button></div>':'<div class="sx-s">✅ Fayldagi hamma yozuv joriy bazada bor, qo\'shiladigan narsa yo\'q.</div>';
    }catch(e){out.innerHTML='<div class="sx-err">❌ '+E(e.message||e)+'</div>';}
  };
  fr.readAsText(f);
}
function fileApply(d){
  if(!FILE)return;var n=0,days=d?[d]:Object.keys(FILE);
  days.forEach(function(x){n+=addMissing(x,FILE[x]);});
  toast('✅ '+n+' ta qator qo\'shildi. Avtomatik saqlanadi.');try{renderAll();}catch(e){}
  var inp=$('sxFile');if(inp&&inp.onchange)inp.onchange.call(inp);
}
var ra=window.renderAll;
if(typeof ra==='function'&&!ra.__sx){var w=function(){var r=ra.apply(this,arguments);try{build();}catch(e){}return r;};w.__sx=1;window.renderAll=w;}
window.__pgSafe={missing:missing,addMissing:addMissing,counts:counts};
})();

/*SAFE-END*/





















/*LKB-START*/
(function(){
function init(){
  var pw=document.getElementById('fbPass'); if(!pw||pw.__kb) return false;
  pw.__kb=1;
  var mode='num';try{mode=localStorage.getItem('pgPassKb')||'num';}catch(e){}
  var b=document.createElement('button');b.type='button';b.id='fbPassKb';b.setAttribute('data-nocyr','1');
  function apply(){pw.setAttribute('inputmode',mode==='num'?'numeric':'text');b.textContent=mode==='num'?'ABC':'123';b.title=mode==='num'?'Harfli klaviaturaga o\'tish':'Raqamli klaviaturaga o\'tish';}
  b.onclick=function(e){e.preventDefault();mode=mode==='num'?'txt':'num';try{localStorage.setItem('pgPassKb',mode);}catch(x){}apply();pw.blur();setTimeout(function(){pw.focus();},80);};
  (pw.parentNode||document.body).appendChild(b);apply();return true;
}
var n=0,t=setInterval(function(){n++;if(init()||n>80)clearInterval(t);},300);
})();

/*LKB-END*/









































/*WL-START*/
(function(){
function $(i){return document.getElementById(i);}
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function WK(){try{return ((((typeof DB!=='undefined'&&DB.meta&&DB.meta.tgUrl))||localStorage.getItem('pgWorker')||'https://direksiyapoligonbot.rumaysoyim.workers.dev')+'').trim().replace(/\/$/,'');}catch(e){return 'https://direksiyapoligonbot.rumaysoyim.workers.dev';}}
async function wfetch(url,opts,ms){
  var ac=(typeof AbortController!=='undefined')?new AbortController():null,tm=null,timedOut=false;
  if(ac){opts=Object.assign({},opts,{signal:ac.signal});tm=setTimeout(function(){timedOut=true;try{ac.abort();}catch(e){}},ms||150000);WL.ctl=ac;}
  try{return await fetch(url,opts);}
  catch(e){
    if(e&&e.name==='AbortError'){
      if(!timedOut) throw new Error('To\'xtatildi');
      throw new Error('Wialon hisoboti juda uzoq davom etdi (vaqt tugadi). Kichikroq bo\'lakda qayta uriniladi.');
    }
    throw new Error('Aloqa uzildi: Worker javob bermadi (internet yoki server band). Qayta urinib ko\'ring.');
  }finally{ if(tm)clearTimeout(tm); if(ac&&WL.ctl===ac)WL.ctl=null; }
}
function fd(s){return /^\d{4}-\d{2}-\d{2}$/.test(s||'')?s.slice(8)+'.'+s.slice(5,7)+'.'+s.slice(0,4):s;}
/* Wialon o'zgartirishlari bulutga TO'LIQ yozilishi uchun: har dirty() oldidan to'liq saqlash so'raladi */
function dirty(){try{window.__pgFullNext&&window.__pgFullNext();}catch(e){}return window.dirty.apply(window,arguments);}
var WL={groups:[],sel:{},rows:null,stats:null};
function ymd(d){return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
function build(){
  var box=$('wlBox'); if(!box||$('wlCard')||typeof DB==='undefined'||!DB.meta) return;
  if(window.__pgRole==='staff') return;
  var c=document.createElement('div');c.id='wlCard';c.className='card';
  var y=new Date();y.setDate(y.getDate()-1);var yd=ymd(y);
  c.innerHTML='<h3>🛰 Wialon — GPS avtomatik</h3>'
   +'<div class="wl-row wl-dayrow"><span class="wl-s"><b>📅 Kun:</b></span><button type="button" class="btn ghost sm" id="wlDayPrev" title="Oldingi kun">◀</button><input type="date" id="wlDay"><button type="button" class="btn ghost sm" id="wlDayNext" title="Keyingi kun">▶</button><button type="button" class="btn ghost sm" id="wlDayToday">Bugun</button><button type="button" class="btn" id="wlDayGet" title="Faqat shu kunning GPS ini Wialon\'dan olib, Tashriflar va GPS bo\'limlariga qo\'shadi">⬇️ Shu kunni Wialon\'dan olish</button><button type="button" class="btn ghost" id="wlDayReset" title="Shu kunning GPS va Tashriflarini o\'chiradi va Wialon\'dan avtomatik qaytadan yozadi">🗑↻ Shu kunni o\'chirib, qayta olish</button></div><div id="wlDayNote" class="wl-s"></div>'
   +'<div id="wlKpi" class="wl-kpi"></div><div id="wlScope"></div><div id="wlKpiNote"></div>'
   +'<div class="wl-row"><button type="button" class="btn" id="wlNow">🔄 Hozir yangilash</button><button type="button" class="btn ghost" id="wlSend">📨 Holatni Telegramga</button><button type="button" class="btn ghost" id="wlRefRep" title="GPS va Tashriflar hisobotlarini bazadagi hozirgi holat bo\'yicha qayta chizish">🔃 Hisobotlarni yangilash</button><label class="wl-gi wl-au"><input type="checkbox" id="wlAuto"> <span>Avtomatik yangilash <i class="wl-s">(saytga kirganda va har 15 daqiqada)</i></span></label></div>'
   +'<div class="wl-s" id="wlAutoSt"></div>'
   +'<details class="wl-det" id="wlDRec"><summary>🆕 Oxirgi qo\'shilgan qatnovlar</summary><div id="wlRecent"></div></details>'
   +'<details class="wl-det" id="wlDUnk"><summary>❓ Tumani aniqlanmagan geozonalar</summary><div class="wl-s">Wialon\'dagi ba\'zi geozonalar tumanga biriktirilmagan: ularning qatnovlari tuman hisobi va Telegram hisobotiga kirmaydi. Tumanni tanlab biriktiring yoki poligon emas (garaj, ofis) bo\'lsa «Hisobga olinmasin» bosing.</div><div id="wlUnk"></div></details>'
   +'<details class="wl-det" id="wlDRep"><summary>📑 Boshqa hisobotlar — MFY (mahallalar) va safarlar</summary><div class="wl-s">Wialon\'dagi «МФЙлар хисоботи» (mahallalarga kirish-chiqish) va «Отчёт по поездкам» hisobotlari. Bazaga saqlanmaydi, faqat ko\'rsatiladi.</div><div class="wl-row"><select id="wlRepTpl"><option value="poligon">⛏ Полигон хисоботи (asosiy, Excel kabi)</option><option value="mfy">🏘 МФЙлар хисоботи — mahallalar</option><option value="trips">🚛 Отчёт по поездкам — safarlar</option></select><input type="date" id="wlRepDate" value="'+yd+'"><select id="wlRepGrp"><option value="">Tanlangan hamma guruh</option></select><button type="button" class="btn" id="wlRepGo">📑 Ko\'rish</button></div><div id="wlRepOut"></div></details>'
   +'<details class="wl-det" id="wlDMon"><summary>📆 Oylik ko\'rinish — kunlar bo\'yicha GPS, daftar va yozilmagan</summary><div class="wl-row"><select id="wlMonSel"></select><button type="button" class="btn ghost sm" id="wlMonGo">🔄 Hisoblash</button></div><div id="wlMonBody"></div></details>'
   +'<details class="wl-det" id="wlDArc"><summary>📚 Arxiv — yillar → oylar → kunlar (eski GPS ni Wialon\'dan olish, Excel)</summary><div class="wl-s" id="wlArcInfo"></div><div class="wl-row"><button type="button" class="btn ghost" id="wlArcProbe">🔎 Wialon\'da eng eski ma\'lumotni topish</button><span class="wl-s" id="wlArcProbeSt"></span><button type="button" class="btn" id="wlCleanBtn" title="Takror tashriflarni olib tashlaydi va GPS bilan Tashriflarni bir xil qiladi">🧹 Takrorlarni tozalash va GPS ↔ Tashrif tenglashtirish</button></div><div class="wl-row" id="wlArcYears"></div><div id="wlArcMonths"></div><div id="wlArcMonth"></div><div id="wlArcProg"></div></details>'
   +'<details class="wl-det" id="wlDDays"><summary>📅 Kunlar holati — bazada qaysi kunlarda GPS bor (oxirgi 30 kun)</summary><div id="wlCmp"></div><div id="wlDays"></div></details>'
   +'<details class="wl-det" id="wlDDay"><summary>📅 Kunni tekshirish (bazaga yozishdan oldin ko\'rish)</summary><div class="wl-row"><input type="date" id="wlDate" value="'+yd+'"><button type="button" class="btn" id="wlPrev">👁 Ko\'rib chiqish</button><span class="wl-s">Bazaga hali yozilmaydi</span></div><div id="wlPv"></div></details>'
   +'<details class="wl-det" id="wlDBack"><summary>⏪ Eski kunlarni to\'ldirish</summary><div class="wl-s">Dasturda GPS yo\'q kunlarni Wialon\'dan orqaga qarab oladi.</div><div class="wl-row"><button type="button" class="btn ghost" id="wlBack">⏪ 10 kunni to\'ldirish</button><span class="wl-s" id="wlBackSt"></span></div></details>'
   +'<details class="wl-det" id="wlDScan"><summary>🔍 Tanlanmagan guruhlar — mashinalar qolib ketmayaptimi?</summary><div id="wlUnsel" class="wl-sec"></div><div class="wl-s"><b>Kun bo\'yicha tekshirish:</b> tanlangan kunda ulardan qaysi birining poligonga qatnovi borligini ko\'rasiz.</div><div class="wl-row"><input type="date" id="wlScanDate" value="'+yd+'"><button type="button" class="btn" id="wlScan">🔍 Tekshirish</button></div><div id="wlScanOut"></div></details>'
   +'<details class="wl-det" id="wlDGr"><summary>⚙️ Ulanish va texnika guruhlari</summary><div class="wl-row"><button type="button" class="btn" id="wlTest">🔌 Ulanishni sinash</button><span class="wl-s" id="wlSt"></span></div><div id="wlOut"></div>'
   +'<div class="wl-sec" id="wlStep2"><b>Hisobotga kiradigan guruhlar</b> <span class="wl-s">(Wialon\'da «Object» qatoriga qo\'shadiganlaringiz)</span><div class="wl-row"><button type="button" class="btn ghost sm" id="wlAll">Hammasini belgilash</button><button type="button" class="btn ghost sm" id="wlNone">Tozalash</button><span class="wl-s" id="wlCnt"></span></div><div id="wlGr" class="wl-gl"></div></div></details>'
   +'<details class="wl-det" id="wlDNf"><summary>🔔 Xabarlar</summary><label class="wl-gi wl-au"><input type="checkbox" id="wlPillOn"> <span>Ekranda bildirishnoma (yangi qatnov qo\'shilganda)</span></label><label class="wl-gi wl-au"><input type="checkbox" id="wlTg"> <span>Telegramga xabar yuborish <i class="wl-s">(yangi qatnovlar va yozilmaganlar soni)</i></span></label><div class="wl-s">Xabar <b>faqat</b> shunda ketadi: avtomatik yangilash yoqilgan, sayt ochiq va yangilashda kamida <b>1 ta YANGI qatnov</b> topilgan bo\'lsa (15 daqiqada ko\'pi bilan 1 ta). «Hozir yangilash» tugmasi xabar yubormaydi.</div><div class="wl-row"><button type="button" class="btn ghost" id="wlTgTest">📨 Sinov xabarini yuborish</button><span class="wl-s" id="wlTgSt"></span></div></details>';
  box.appendChild(c);
  $('wlTest').onclick=function(){test(false);}; $('wlPrev').onclick=preview; $('wlNow').onclick=function(){autoRun(true,{back:0});}; $('wlBack').onclick=function(){autoRun(true,{back:10});}; $('wlAuto').onchange=function(){setAuto(this.checked);};
  $('wlScan').onclick=scanUnsel;
  $('wlSend').onclick=function(){sendStatus({manual:true});};
  (function(){var di=$('wlDay');di.value=curDay();di.max=tkToday();
    di.onchange=function(){setDay(di.value);};
    $('wlDayPrev').onclick=function(){setDay(tkPrev(curDay()));};
    $('wlDayNext').onclick=function(){var n=addDays(curDay(),1);setDay(n);};
    $('wlDayToday').onclick=function(){setDay(tkToday());};
    $('wlDayGet').onclick=function(){dayPull(curDay());};$('wlDayReset').onclick=function(){resetDay(curDay());};})();
  $('wlRefRep').onclick=function(){renderNow();try{if($('visitResult'))renderVisitReportFast();}catch(e){}paintKpi();paintRecent();paintDays();arcRefresh();pill('🔃 GPS va Tashriflar hisobotlari yangilandi','ok',4000);};
  $('wlRepGo').onclick=repView;
  var du=$('wlDUnk');if(du)du.addEventListener('toggle',function(){if(du.open)paintUnk();});
  var dr=$('wlDRep');if(dr)dr.addEventListener('toggle',function(){if(dr.open)fillRepGrp();});
  var da=$('wlDArc');if(da)da.addEventListener('toggle',function(){if(da.open)arcRefresh();});
  var dm=$('wlDMon');if(dm)dm.addEventListener('toggle',function(){if(dm.open){var ms=$('wlMonSel');if(!ms.options.length){monList().forEach(function(m){var o=document.createElement('option');o.value=m;o.textContent=monLabel(m);ms.appendChild(o);});}paintMonth();}});
  $('wlMonSel').onchange=paintMonth;$('wlMonGo').onclick=paintMonth;
  $('wlTgTest').onclick=async function(){var st=$('wlTgSt');st.textContent='⏳ yuborilmoqda…';var r=await notifyTg('📨 <b>Sinov xabari</b>\nPoligon nazorat → Wialon xabarlari ishlayapti ('+hm()+').');st.className=r.ok?'wl-ok':'wl-err';st.textContent=r.ok?'✅ Yuborildi — Telegramni tekshiring':('❌ '+r.error);};
  var ds=$('wlDScan');if(ds)ds.addEventListener('toggle',function(){if(ds.open)paintUnsel();});
  var dd=$('wlDDays');if(dd)dd.addEventListener('toggle',function(){if(dd.open)paintDays();});
  var tg=$('wlTg'),po=$('wlPillOn');tg.checked=!!DB.meta.wialonTg;po.checked=DB.meta.wialonPill!==false;
  tg.onchange=function(){DB.meta.wialonTg=this.checked;try{dirty();}catch(e){}};po.onchange=function(){DB.meta.wialonPill=this.checked;try{dirty();}catch(e){}};
  $('wlAll').onclick=function(){WL.groups.forEach(function(g){WL.sel[g.id]=true;});drawGroups();};
  $('wlNone').onclick=function(){WL.sel={};drawGroups();};
  c.addEventListener('change',function(e){var i=e.target;if(i&&i.dataset&&i.dataset.g){WL.sel[i.dataset.g]=i.checked;saveSel();cnt();}});
  (function(){var st={};try{st=JSON.parse(localStorage.getItem('pgWlOpen')||'{}')||{};}catch(e){}
    [].forEach.call(c.querySelectorAll('details.wl-det[id]'),function(d){
      if(st[d.id]&&d.id!=='wlDRec')d.open=true;
      d.addEventListener('toggle',function(){try{var o=JSON.parse(localStorage.getItem('pgWlOpen')||'{}')||{};if(d.open&&d.id!=='wlDRec')o[d.id]=1;else delete o[d.id];localStorage.setItem('pgWlOpen',JSON.stringify(o));}catch(e){}});
    });})();
  c.addEventListener('change',function(e){if(e.target&&e.target.id==='wlArcFile'&&e.target.files&&e.target.files[0]){cmpExcelFile(e.target.files[0]);e.target.value='';}});
  c.addEventListener('click',function(e){
    var hit=function(id){return e.target.closest&&e.target.closest('#'+id);};
    var cx=e.target.closest&&e.target.closest('[data-arccancel]');if(cx){cancelJob();return;}
    var xr=e.target.closest&&e.target.closest('[data-xlresume]');if(xr){xlsMonthWialon(xr.dataset.xlresume,true);return;}
    var xp=e.target.closest&&e.target.closest('[data-xlpart]');if(xp){xlsPartial(xp.dataset.xlpart);return;}
    var sb=e.target.closest&&e.target.closest('[data-scope]');if(sb){var inTop=!!sb.closest('#wlScope');setScope(sb.dataset.scope);if(inTop)gpsDayModal(curDay(),'veh');return;}
    var kp=e.target.closest&&e.target.closest('[data-kt]');if(kp){var kk2=kp.dataset.kt,td=curDay();
      if(kk2==='gps')gpsDayModal(td,'veh');else if(kk2==='vis')visDayModal(td);else if(kk2==='unw')monDrill(td);else if(kk2==='date')monDaysModal(td.slice(0,7),'raw');
      else if(kk2==='upd'){var dr0=$('wlDRec');if(dr0){dr0.open=true;dr0.scrollIntoView({behavior:'smooth',block:'start'});}}return;}
    var kt=e.target.closest&&e.target.closest('[data-ktile]');if(kt&&WL.arcM){var kk=kt.dataset.ktile;if(kk==='veh')monVehModal(WL.arcM);else if(kk==='days'){var tb=document.querySelector('#wlArcMonth .wl-tw');if(tb)tb.scrollIntoView({behavior:'smooth',block:'start'});}else monDaysModal(WL.arcM,kk);return;}
    var gd2=e.target.closest&&e.target.closest('[data-gday]');if(gd2){gpsDayModal(gd2.dataset.gday);return;}
    var mb=e.target.closest&&e.target.closest('[data-mfill],[data-mxl],[data-mxd]');
    if(mb){e.stopPropagation();
      if(mb.dataset.mfill){var fy=mb.dataset.mfill,fd2=(DB.meta.wialonFull||{});bulkRun(monthDays(fy).filter(function(d){return fd2[d]===undefined||!(DB.gps[d]||[]).length;}),{});}
      else if(mb.dataset.mxl)xlsMonthWialon(mb.dataset.mxl);
      else xlsMonthDb(mb.dataset.mxd);
      return;}
    if(hit('wlArcSync')&&WL.arcM)bulkRun(monthDays(WL.arcM),{sync:true});
    if(hit('wlArcXlW')&&WL.arcM)xlsMonthWialon(WL.arcM);
    if(hit('wlArcDxGo')&&WL.arcM){var dxs=$('wlArcDx');xlsMonthDxsh(WL.arcM,dxs&&dxs.value?+dxs.value:0);}
    if(hit('wlArcXlD')&&WL.arcM)xlsMonthDb(WL.arcM);
    if(hit('wlAdd'))addRows();
    var us=e.target.closest&&e.target.closest('[data-usave]'); if(us)saveUnk(us.dataset.usave,false);
    var ui=e.target.closest&&e.target.closest('[data-uign]'); if(ui)saveUnk(ui.dataset.uign,true);
    if(hit('wlOpenUnk')){var du=$('wlDUnk');if(du){du.open=true;paintUnk();du.scrollIntoView({behavior:'smooth',block:'start'});}}
    var dl=e.target.closest&&e.target.closest('[data-delday]'); if(dl)deleteDay(dl.dataset.delday,false);
    var rf=e.target.closest&&e.target.closest('[data-refday]'); if(rf)deleteDay(rf.dataset.refday,true);
    var cp=e.target.closest&&e.target.closest('[data-cmpday]'); if(cp){WL.cmpBox=cp.closest('#wlDArc')?$('wlArcCmp'):$('wlCmp');compareDay(cp.dataset.cmpday);}
    var eq=e.target.closest&&e.target.closest('[data-eqday]'); if(eq&&WL.cmp&&WL.cmp.date===eq.dataset.eqday){var rr=replaceDayRows(WL.cmp.date,WL.cmp.rows);if(rr)compareDay(WL.cmp.date);}
    var xd=e.target.closest&&e.target.closest('[data-xday]'); if(xd)dlExcel(xd.dataset.xday,1);
    var ay=e.target.closest&&e.target.closest('[data-arcy]'); if(ay){WL.arcY=+ay.dataset.arcy;WL.arcM=null;arcRefresh();}
    var am=e.target.closest&&e.target.closest('[data-arcm]'); if(am){WL.arcM=am.dataset.arcm;arcRefresh();}
    if(hit('wlArcDiag')&&WL.arcM)gpsVisDiag(WL.arcM);
    if(hit('wlCleanBtn'))cleanModal();
    if(hit('wlDiagDedup')&&WL.diagYm)dedupVisits(WL.diagYm);
    if(hit('wlDiagFix')&&WL.diagYm)bulkRun(monthDays(WL.diagYm),{replace:true});
    if(hit('wlXlfAdd'))xlfApply(false);
    if(hit('wlXlfEq'))xlfApply(true);
    if(hit('wlArcFill')&&WL.arcM)bulkRun(monthDays(WL.arcM).filter(function(d){return (DB.meta.wialonFull||{})[d]===undefined||!(DB.gps[d]||[]).length;}),{});
    if(hit('wlArcAll')&&WL.arcM)bulkRun(monthDays(WL.arcM),{replace:true});
    if(hit('wlArcXls')){var xf=($('wlArcXf')||{}).value,xn=+(($('wlArcXn')||{}).value||1);if(xf)dlExcel(xf,xn);}
    if(hit('wlArcProbe'))probeOldest();
    if(hit('wlCmpAdd'))cmpAddMissing();
    var md=e.target.closest&&e.target.closest('[data-mday]'); if(md)monDrill(md.dataset.mday);
    var rt=e.target.closest&&e.target.closest('[data-reptab]'); if(rt){WL.repTab=rt.dataset.reptab;repRender();}
    var gd=e.target.closest&&e.target.closest('[data-getday]'); if(gd){dayPull(gd.dataset.getday,true);}
    if(hit('wlFillGaps')){autoRun(true,{back:10});}
    var ag=e.target.closest&&e.target.closest('[data-addg]'); if(ag){WL.sel[ag.dataset.addg]=true;saveSel();drawGroups(true);ag.disabled=true;ag.textContent='✅ Qo\'shildi';setTimeout(paintUnsel,200);pill('✅ Guruh hisobotga qo\'shildi. Endi «Hozir yangilash» ni bosing.','ok',6000);}
  });
  autoPaint();paintKpi();paintRecent();paintDays();
  var gl=DB.meta.wialonGl;
  if(gl&&gl.length){WL.groups=gl;var sv=DB.meta.wialonGroups||[];WL.sel={};gl.forEach(function(g){WL.sel[g.id]=sv.indexOf(g.id)>=0;});drawGroups(true);}
  else if(typeof window.__fbToken==='function') test(true);
}
function saveSel(){try{DB.meta.wialonGroups=Object.keys(WL.sel).filter(function(k){return WL.sel[k];}).map(Number);dirty();}catch(e){}}
function cnt(){var n=Object.keys(WL.sel).filter(function(k){return WL.sel[k];}).length;var e=$('wlCnt');if(e)e.textContent=n+' ta tanlangan';}
function drawGroups(ns){
  var h=WL.groups.map(function(g){return '<label class="wl-gi"><input type="checkbox" data-g="'+g.id+'"'+(WL.sel[g.id]?' checked':'')+'> <span>'+E(g.name)+'</span>'+(g.units===null?'':' <i>'+g.units+'</i>')+'</label>';}).join('');
  $('wlGr').innerHTML=h||'<div class="wl-warn">Guruhlar ro\'yxati bo\'sh.</div>';cnt();if(!ns)saveSel();
}
async function test(silent){
  var out=$('wlOut'),st=$('wlSt'),b=$('wlTest');if(!out||!b||WL.testing)return;WL.testing=true;out.innerHTML='';st.textContent='⏳ Wialon\'ga ulanilmoqda…';b.disabled=true;
  try{
    var tok=await window.__fbToken();
    var r=await wfetch(WK()+'/wialon/test',{headers:{Authorization:'Bearer '+tok}},60000),j={};
    try{j=await r.json();}catch(e){}
    if(r.status===404) throw new Error('Worker hali yangilanmagan (yangi worker.js ni joylang)');
    if(!r.ok||!j.ok){ out.innerHTML='<div class="wl-err">❌ '+E(j.error||('Server javobi: '+r.status))+'</div>'+(j.hint?'<div class="wl-s">'+E(j.hint)+'</div>':''); st.textContent='';b.disabled=false;return; }
    var h='<div class="wl-ok">✅ Ulandi: <b>'+E(j.user)+'</b></div><div class="'+(j.tokenFlags===-1?'wl-warn':'wl-s')+'">Token huquqi: '+E(j.tokenRights)+'</div>';
    h+='<div class="wl-s">Texnikalar: <b>'+j.unitsTotal+'</b> · guruhlar: <b>'+j.groupsTotal+'</b> · shablon: '+(j.templates.length?'<b>topildi</b> ('+E(j.templates[0].name)+')':'<span class="wl-warn">TOPILMADI</span>')+'</div>';
    out.innerHTML=h;st.textContent='Tekshirildi: '+hm();
    WL.groups=j.groups||[];var saved=(DB.meta&&DB.meta.wialonGroups)||null;WL.sel={};
    WL.groups.forEach(function(g){WL.sel[g.id]=saved?saved.indexOf(g.id)>=0:/МЧЖ|MCHJ|MChJ|МЧЖ/i.test(g.name);});
    WL.plates={};WL.groups.forEach(function(g){WL.plates[g.id]=g.plates||[];});
    var gl2=WL.groups.map(function(g){return {id:g.id,name:g.name,units:g.units};});
    if(JSON.stringify(gl2)!==JSON.stringify(DB.meta.wialonGl||[])){DB.meta.wialonGl=gl2;try{dirty();}catch(e){}}
    $('wlStep2').style.display=j.templates.length?'block':'none';drawGroups(!!silent);
  }catch(e){ out.innerHTML='<div class="wl-err">❌ '+E(e.message||e)+'</div>'; st.textContent=''; }
  b.disabled=false;WL.testing=false;
}
/* Xuddi qo'lda qilgandek: faqat vaqti bor va geozonasi «-----» bo'lmagan qatorlar.
   Ustun nomi o'zbekcha (kirill/lotin), ruscha va inglizcha bo'lishi mumkin; topilmasa — ma'lumotning o'ziga qarab taniydi. */
var SYN={
  g:['группировка','grouping','гуруҳлаш','guruhlash','группа','транспортное средство','транспорт','машина','mashina','машина','vehicle','unit','объект','object','obyekt','объект'],
  vin:['время входа','время въезда','time in','entry time','enter','arrival','kirish vaqti','кириш вақти','kirish','кириш','вход','въезд','entry'],
  vout:['время выхода','время выезда','time out','exit time','departure','chiqish vaqti','чиқиш вақти','chiqish','чиқиш','выход','выезд','exit'],
  geo:['геозона','geofence','geozone','geozona','геозоны','гео','zone','зона'],
  dur:['длительн','продолжительн','duration','time spent','davomiyl','давомийл'],
  km:['пробег','mileage','distance','probeg','masofa','масофа','км','km']
};
function hdrLow(c){return String(c==null?'':c).toLowerCase().replace(/[\u00a0\r\n]+/g,' ').replace(/\s+/g,' ').trim();}
function findCol(low,keys,skip){
  /* 3 bosqich: aynan teng → shu so'z bilan boshlanadi → ichida bor (masalan «Geofence» «Duration in geofence» dan oldin topilsin) */
  for(var pass=0;pass<3;pass++){
    for(var k=0;k<keys.length;k++){
      for(var i=0;i<low.length;i++){
        if(skip&&skip.indexOf(i)>=0) continue; var h=low[i]; if(!h) continue;
        if(pass===0?h===keys[k]:(pass===1?h.indexOf(keys[k])===0:h.indexOf(keys[k])>=0)) return i;
      }
    }
  }
  return -1;
}
function cellStr(v){
  if(v instanceof Date&&!isNaN(v)){var p=function(n){return ('0'+n).slice(-2);};return v.getFullYear()+'-'+p(v.getMonth()+1)+'-'+p(v.getDate())+' '+p(v.getHours())+':'+p(v.getMinutes())+':'+p(v.getSeconds());}
  return v==null?'':String(v);
}
function detectHeader(rows){
  for(var i=0;i<Math.min(rows.length,25);i++){
    var low=(rows[i]||[]).map(hdrLow); if(!low.some(Boolean)) continue;
    var vin=findCol(low,SYN.vin); if(vin<0) continue;
    var vout=findCol(low,SYN.vout,[vin]),g=findCol(low,SYN.g,[vin,vout]);
    if(g<0) continue;
    var dur=findCol(low,SYN.dur,[vin,vout,g]),geo=findCol(low,SYN.geo,[vin,vout,g,dur]),km=findCol(low,SYN.km,[vin,vout,g,geo,dur]);
    return {hi:i,ci:{g:g,vin:vin,vout:vout,geo:geo,dur:dur,km:km},how:'sarlavha'};
  }
  return null;
}
/* Sarlavha tanilmasa: ustunlarni ma'lumot ko'rinishiga qarab topish */
function detectByContent(rows){
  var n=Math.min(rows.length,600),W=0,cols=[],r,c;
  for(r=0;r<n;r++) W=Math.max(W,(rows[r]||[]).length);
  for(c=0;c<W;c++) cols.push({c:c,ne:0,dt:0,plate:0,dur:0,km:0,txt:0,len:0});
  for(r=0;r<n;r++){var row=rows[r]||[];for(c=0;c<W;c++){var v=cellStr(row[c]).trim();if(!v||/^[-–—_\s]+$/.test(v))continue;var o=cols[c];o.ne++;
    var p=null;try{p=parseDT(v);}catch(e){}
    if(p&&p.time&&p.date)o.dt++;
    else if(/^\d{1,3}:\d{2}:\d{2}$/.test(v))o.dur++;
    else if(/\d[\d.,\s]*\s*(km|км)\b/i.test(v))o.km++;
    else{var pl=null;try{pl=extractPlate(v);}catch(e){}if(pl&&/\d/.test(pl)&&/[A-Za-zА-Яа-я]/.test(pl)&&v.length<80)o.plate++;if(v.length>8&&!/^\d+([.,]\d+)?$/.test(v)){o.txt++;o.len+=v.length;}}}}
  var dts=cols.filter(function(o){return o.dt>=3&&o.dt/Math.max(1,o.ne)>0.3;}).map(function(o){return o.c;}).sort(function(a,b){return a-b;});
  if(dts.length<1) return null;
  var g=-1,best=0;cols.forEach(function(o){if(dts.indexOf(o.c)>=0)return;if(o.plate>best){best=o.plate;g=o.c;}});
  if(g<0||best<3) return null;
  var geo=-1,bg=0;cols.forEach(function(o){if(o.c===g||dts.indexOf(o.c)>=0)return;if(o.txt>bg){bg=o.txt;geo=o.c;}});
  var dur=-1,bd=0;cols.forEach(function(o){if(o.dur>bd){bd=o.dur;dur=o.c;}});
  var km=-1,bk=0;cols.forEach(function(o){if(o.km>bk){bk=o.km;km=o.c;}});
  return {hi:-1,ci:{g:g,vin:dts[0],vout:dts.length>1?dts[1]:-1,geo:geo,dur:dur,km:km},how:'ma\'lumot ko\'rinishi'};
}
function parseSheet(rows,det,st){
  var out=[],ci=det.ci,seen={},seenCk={},ign=((typeof DB!=='undefined'&&DB.meta&&DB.meta.wialonIgnore)||{});
  st.lists=st.lists||{tex:[],noPlate:[],dup:[],clash:[]};st.dup=st.dup||0;st.ign=st.ign||0;st.clash=st.clash||0;
  for(var k=det.hi+1;k<rows.length;k++){
    var r=rows[k]; if(!r) continue; st.rows++;
    var tin=parseDT(cellStr(r[ci.vin])); if(!tin||!tin.time) continue; st.withTime++;
    var geo=ci.geo>-1?cellStr(r[ci.geo]).trim():'';
    if(!geo||/^[-–—_\s]+$/.test(geo)){st.parent++;continue;}
    if(ign[geoNorm(geo)]){st.ign++;continue;}
    var gr=cellStr(r[ci.g]).trim();
    if(POLIGON_TEXNIKA_RE.test(gr)){st.tex++;if(st.lists.tex.length<30)st.lists.tex.push(gr.slice(0,46)+' · '+tin.time);continue;}
    var plate=resolveFullPlate(extractPlate(gr),null,distForGeo(geo)||'');
    if(!plate||!/\d/.test(plate)){st.noPlate++;if(st.lists.noPlate.length<30)st.lists.noPlate.push(gr.slice(0,46)+' · '+tin.time);continue;}
    var toutRaw=ci.vout>-1?cellStr(r[ci.vout]):'',toutP=toutRaw?parseDT(toutRaw):null,tt=(toutP&&toutP.time)?toutP.time:'';
    var full=String(plate).replace(/\s+/g,'').toUpperCase(),sig=full+'|'+tin.time+'|'+tt+'|'+geo,sck=vkey(plate)+'|'+tin.time+'|'+geo;
    if(seen[sig]){st.dup++;if(st.lists.dup.length<30)st.lists.dup.push(plate+' · '+tin.time+' → '+(tt||'—')+' · '+geo.slice(0,36));}
    else if(seenCk[sck]&&seenCk[sck]!==full){st.clash++;if(st.lists.clash.length<30)st.lists.clash.push(plate+' va '+seenCk[sck]+' · '+tin.time+' (raqamlari bir xil, harfi boshqa)');}
    seen[sig]=1;if(!seenCk[sck])seenCk[sck]=full;
    out.push({plate:plate,tin:tin,tout:toutP,geozone:geo,_v:{plate:plate,grouping:gr||plate,tin:tin,toutStr:tt?tt:toutRaw.trim(),geozone:geo,duration:ci.dur>-1?cellStr(r[ci.dur]).trim():'',probeg:ci.km>-1?cellStr(r[ci.km]).trim():''}});
    st.kept++;
  }
  return out;
}
function parseXlsx(buf){
  if(typeof __libXlsx==='function'&&!__libXlsx()) throw new Error('Excel kutubxonasi yuklanmadi (internet kerak)');
  var wb=XLSX.read(buf,{type:'array',cellDates:true,nodim:true}),cand=[],diag=[];
  /* Wialon fayllarida «o'lcham» belgisi noto'g'ri bo'lishi mumkin: oraliqni haqiqiy kataklardan qayta hisoblaymiz */
  function fixRange(ws){var r0=1e9,c0=1e9,r1=-1,c1=-1,n=0,k;for(k in ws){if(k.charAt(0)==='!')continue;var a=XLSX.utils.decode_cell(k);if(!isFinite(a.r)||!isFinite(a.c))continue;n++;if(a.r<r0)r0=a.r;if(a.c<c0)c0=a.c;if(a.r>r1)r1=a.r;if(a.c>c1)c1=a.c;}
    if(r1>=0)ws['!ref']=XLSX.utils.encode_range({s:{r:r0,c:c0},e:{r:r1,c:c1}});return n;}
  wb.SheetNames.forEach(function(sn){
    var cells=fixRange(wb.Sheets[sn]);
    var rows=XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,raw:true,defval:''}),first='';
    for(var i=0;i<Math.min(rows.length,30)&&!first;i++){var cs=(rows[i]||[]).map(cellStr).filter(function(x){return x.trim();});if(cs.length>=3)first=cs.slice(0,8).map(function(x){return x.slice(0,16);}).join(' | ');}
    diag.push(sn+' ('+rows.length+' qator, '+cells+' katak'+(first?': '+first:'')+')');
    var det=detectHeader(rows)||detectByContent(rows); if(!det) return;
    var st={sheets:wb.SheetNames.length,rows:0,withTime:0,parent:0,tex:0,noPlate:0,kept:0,sheet:sn,how:det.how,hdr:true};
    var out=parseSheet(rows,det,st); cand.push({name:sn,out:out,st:st,poly:/полигон|poligon|polygon|полиго/i.test(sn)});
  });
  if(!cand.length){
    var small=wb.SheetNames.every(function(sn){return XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,defval:''}).length<=2;});
    if(small) return {rows:[],stats:{rows:0,withTime:0,parent:0,tex:0,noPlate:0,kept:0,sheet:'—',how:'bo\'sh hisobot',hdr:false,empty:true}};
  }
  if(!cand.length) throw new Error('Faylda kerakli ustunlar (guruh, kirish va chiqish vaqti, geozona) topilmadi. Wialon yuborgan varaqlar: '+diag.join(' ; '));
  var pick=cand.filter(function(x){return x.poly&&x.out.length;})[0]||cand.slice().sort(function(a,b){return b.out.length-a.out.length;})[0];
  if(!pick.out.length&&!pick.st.withTime){pick.st.empty=true;return {rows:[],stats:pick.st};}
  return {rows:pick.out,stats:pick.st};
}
async function preview(){
  var b=$('wlPrev'),pv=$('wlPv'),d=$('wlDate').value;
  var ids=Object.keys(WL.sel).filter(function(k){return WL.sel[k];});
  if(!d){pv.innerHTML='<div class="wl-err">Sanani tanlang.</div>';return;}
  if(!ids.length){pv.innerHTML='<div class="wl-err">Hech bo\'lmasa bitta texnika guruhini belgilang.</div>';return;}
  b.disabled=true;WL.rows=null;pv.innerHTML='<div class="wl-s">⏳ Wialon hisobotni tayyorlayapti… (bir necha soniyadan bir daqiqagacha)</div>';
  try{
    var tok=await window.__fbToken();
    var r=await wfetch(WK()+'/wialon/pull?date='+encodeURIComponent(d)+'&groups='+ids.join(','),{headers:{Authorization:'Bearer '+tok}});
    if(!r.ok){var j={};try{j=await r.json();}catch(e){} throw new Error((j.error||('Server javobi: '+r.status))+(j.hint?' — '+j.hint:''));}
    var wd='';try{wd=decodeURIComponent(r.headers.get('X-Wialon-Diag')||'');}catch(e){}
    var res;try{res=parseXlsx(await r.arrayBuffer());}catch(e){throw new Error(e.message+(wd?' | Wialon hisoboti: '+wd:''));}
    if(res.stats.empty){pv.innerHTML='<div class="wl-warn">'+fd(d)+' uchun Wialon hisobotida qatnov yo\'q (texnikalar poligonga kirmagan yoki Wialon bu kun ma\'lumotini saqlamagan).'+(wd?'<div class="wl-s">'+E(wd)+'</div>':'')+'</div>';b.disabled=false;return;}
    WL.rows=res.rows;WL.stats=res.stats;WL.date=d;WL.diag=wd;
    var by={},dist={},unm={},fresh=0,exist={};
    res.rows.forEach(function(x){
      var day=x.tin.date;by[day]=(by[day]||0)+1;
      var dd=distForGeo(x.geozone);if(dd)dist[dd]=(dist[dd]||0)+1;else unm[x.geozone]=(unm[x.geozone]||0)+1;
      if(!exist[day]){exist[day]=new Set(((DB.gps||{})[day]||[]).map(function(y){return [vkey(y.plate),y.tin||'',y.tout||'',y.geozone||''].join('|');}));}
      var sig=[vkey(x.plate),x.tin.time||'',x.tout?x.tout.time:'',x.geozone||''].join('|');if(!exist[day].has(sig))fresh++;
    });
    var vseen=new Set(),vfresh=0,vunas=0,vlist=[];try{Object.keys(DB.visits||{}).forEach(function(id){(DB.visits[id]||[]).forEach(function(q){vseen.add(visitDistKey(id,q));});});res.rows.forEach(function(x){var did=visitResolveDistrict(x._v);if(!did){vunas++;return;}var k=visitDistKey(did,x._v);if(!vseen.has(k)){vseen.add(k);vfresh++;vlist.push({r:x._v,did:did});}});}catch(e){}
    var s=res.stats,h='<div class="wl-ok">✅ '+fd(d)+' uchun hisobot olindi</div><div class="wl-s">Varaq: <b>'+E(s.sheet)+'</b> · ustunlar '+E(s.how)+' bo\'yicha topildi</div>'
     +'<table class="data wl-t"><tbody><tr><td>Faylda qatorlar</td><td>'+s.rows+'</td></tr><tr><td>Vaqti bor qatorlar</td><td>'+s.withTime+'</td></tr><tr><td>«-----» (umumiy) qatorlar — olib tashlandi</td><td>'+s.parent+'</td></tr>'+(s.tex?'<tr><td>Poligon texnikasi (qatnov emas) — o\'tkazildi</td><td>'+s.tex+'</td></tr>':'')+(s.noPlate?'<tr><td>Davlat raqami aniqlanmadi</td><td>'+s.noPlate+'</td></tr>':'')+'<tr><td><b>GPS qatnovlari</b></td><td><b>'+s.kept+'</b></td></tr><tr><td><b>GPS: shundan yangisi (bazada yo\'q)</b></td><td><b>'+fresh+'</b></td></tr><tr><td><b>Tashriflar: yangisi</b> (kirish, chiqish, davomiylik, masofa bilan)</td><td><b>'+vfresh+'</b></td></tr>'+(vunas?'<tr><td>Tashriflar: tumani aniqlanmagan</td><td>'+vunas+'</td></tr>':'')+'</tbody></table>';
    var L=s.lists||{},dupHtml='';
    if(s.dup||s.tex||s.noPlate||s.clash||s.ign){
      dupHtml='<details class="wl-det"><summary>❓ Excel bilan farq qayerda? (takror '+(s.dup||0)+', raqami bir xil '+(s.clash||0)+', texnika '+(s.tex||0)+', raqamsiz '+(s.noPlate||0)+(s.ign?', e\'tiborga olinmagan geozona '+s.ign:'')+')</summary><div class="wl-s">Faylda <b>'+s.kept+'</b> ta qator bor. Dasturda bir xil qatorlar bitta sanaladi, shuning uchun sizning Excel qatorlar soningiz bilan 1–2 ta farq chiqishi mumkin.</div>'
       +(L.dup&&L.dup.length?'<div class="wl-s"><b>Takror qatorlar</b> (bir xil mashina, kirish, chiqish, geozona — odatda mashina ikki guruhda bo\'lgani uchun ikki marta chiqqan):<br>'+L.dup.map(E).join('<br>')+'</div>':'')
       +(L.clash&&L.clash.length?'<div class="wl-s"><b>Raqamlari bir xil, harfi boshqa</b>:<br>'+L.clash.map(E).join('<br>')+'</div>':'')
       +(L.tex&&L.tex.length?'<div class="wl-s"><b>Poligon texnikasi</b> (traktor, buldozer…) — qatnov emas, o\'tkazildi:<br>'+L.tex.map(E).join('<br>')+'</div>':'')
       +(L.noPlate&&L.noPlate.length?'<div class="wl-s"><b>Davlat raqami aniqlanmadi</b>:<br>'+L.noPlate.map(E).join('<br>')+'</div>':'')
       +'</details>';
    }
    h+=dupHtml;
    h+='<div class="wl-s">Kunlar: '+Object.keys(by).sort().map(function(k){return fd(k)+' — '+by[k];}).join(', ')+'</div>';
    h+='<div class="wl-s">Tumanlar: '+(Object.keys(dist).map(function(k){return E(distName(k))+' '+dist[k];}).join(' · ')||'—')+'</div>';
    if(vlist.length){var vd={};vlist.forEach(function(o){var n=distName(o.did);vd[n]=(vd[n]||0)+1;});
      h+='<div class="wl-s">Yangi tashriflar tumanlar bo\'yicha: '+Object.keys(vd).map(function(k){return E(k)+' '+vd[k];}).join(' · ')+'</div>';
      h+='<details class="wl-det"><summary>🔎 Yangi tashriflar ro\'yxati ('+vlist.length+' ta) — qaysi mashinalar</summary><div class="wl-tw"><table class="data wl-t"><thead><tr><th>#</th><th>Mashina</th><th>Kirish</th><th>Chiqish</th><th>Davomiylik</th><th>Masofa</th><th>Tuman</th></tr></thead><tbody>'+vlist.slice(0,400).map(function(o,i){var r=o.r;return '<tr><td data-label="#">'+(i+1)+'</td><td data-label="Mashina">'+E(extractPlate(r.plate)||r.plate)+'</td><td data-label="Kirish">'+E(r.tin.time)+'</td><td data-label="Chiqish">'+E(r.toutStr||'')+'</td><td data-label="Davomiylik">'+E(r.duration||'')+'</td><td data-label="Masofa">'+E(r.probeg||'')+'</td><td data-label="Tuman">'+E(distName(o.did))+'</td></tr>';}).join('')+'</tbody></table></div>'+(vlist.length>400?'<div class="wl-s">Birinchi 400 tasi ko\'rsatildi.</div>':'')+'</details>';}
    if(Object.keys(unm).length)h+='<div class="wl-warn">Tumani aniqlanmagan geozonalar: '+Object.keys(unm).map(function(k){return E(k)+' ('+unm[k]+')';}).join(', ')+'</div>';
    h+='<div class="wl-row">'+((fresh||vfresh)?'<button type="button" class="btn" id="wlAdd">✅ Bazaga qo\'shish (GPS: '+fresh+', Tashrif: '+vfresh+')</button>':(s.kept?'<span class="wl-s">ℹ️ Bu kunning hamma qatnovi bazada allaqachon bor — qo\'shish shart emas.</span>':'<span class="wl-warn">Qo\'shiladigan qatnov yo\'q.</span>'))+'</div>';
    pv.innerHTML=h;
  }catch(e){pv.innerHTML='<div class="wl-err">❌ '+E(e.message||e)+'</div>';}
  b.disabled=false;
}
function addRows(){
  if(!WL.rows||!WL.rows.length) return;
  var n=WL.rows.length;
  var vr={added:0,unassigned:0};
  try{ gpsAddRows(WL.rows);
    var sel=$('vrDist'),old=sel?sel.value:null; if(sel) sel.value='__all';
    try{ vr=visitMergeIntoDB(WL.rows.map(function(x){return x._v;})); }finally{ if(sel&&old!==null) sel.value=old; }
    DB.meta.wialonLast={date:WL.date,at:Date.now(),n:n}; try{dirty();}catch(e){} }catch(e){ $('wlPv').innerHTML='<div class="wl-err">❌ '+E(e.message||e)+'</div>'; return; }
  $('wlPv').innerHTML='<div class="wl-ok">✅ Qo\'shildi: GPS '+n+' ta qatnov, Tashriflar '+vr.added+' ta'+(vr.unassigned?' (tumani aniqlanmagan: '+vr.unassigned+')':'')+'. «GPS» va «Tashriflar hisobot» bo\'limlarida ko\'ring. Takror yuklasangiz, ikki marta qo\'shilmaydi.</div>';WL.rows=null;
}

/* ====== Avtomatik yangilash: bugungi (va kecha) kunni Wialon'dan olib, mavjud yozuvlarni YANGILAB turadi ====== */
function tkToday(){return new Date(Date.now()+5*3600e3).toISOString().slice(0,10);}
function tkPrev(d){var p=d.split('-').map(Number);return new Date(Date.UTC(p[0],p[1]-1,p[2]-1)).toISOString().slice(0,10);}
function devId(){var v='';try{v=localStorage.getItem('pgDev')||'';if(!v){v='d'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);localStorage.setItem('pgDev',v);}}catch(e){v='dx';}return v;}
function isAutoDev(){var m=(typeof DB!=='undefined'&&DB.meta)||{};return !!m.wialonAuto;}
function isReady(){var up=$('fbNow');return (typeof DB!=='undefined')&&!!DB.meta&&!!up&&up.style.display!=='none'&&up.style.display!=='';}
function savedGroups(){var g=(DB.meta&&DB.meta.wialonGroups)||[];return g.filter(function(x){return +x>0;});}
async function fetchDay(d,ids,n){
  var tok=await window.__fbToken();
  var r=await wfetch(WK()+'/wialon/pull?date='+encodeURIComponent(d)+'&groups='+ids.join(',')+(n>1?'&days='+n:''),{headers:{Authorization:'Bearer '+tok}},n>1?175000:150000);
  if(!r.ok){var j={};try{j=await r.json();}catch(e){} throw new Error((j.error||('Server javobi: '+r.status))+(j.hint?' — '+j.hint:''));}
  var wd='';try{wd=decodeURIComponent(r.headers.get('X-Wialon-Diag')||'');}catch(e){}
  var buf=await r.arrayBuffer(),res;try{res=parseXlsx(buf);}catch(e){throw new Error(e.message+(wd?' | Wialon hisoboti: '+wd:''));}
  res.buf=buf;
  if(res.stats.empty&&wd&&/=\s*[1-9]\d*/.test(String(wd).split(';')[0])) throw new Error('Wialon qatorlar bor deb xabar berdi, lekin fayl bo\'sh keldi ('+wd+'). Keyinroq qayta urinib ko\'ring.');
  res.diag=wd;return res;
}
function upsertGps(rows,track){
  var addN=0,updN=0,idxs={},rec=[],now=Date.now(),y0=tkPrev(tkToday()),seenP={},vmap=null;
  rows.forEach(function(r){
    var d=r.tin.date,arr=(DB.gps[d]=DB.gps[d]||[]),ix=idxs[d];
    if(!ix){ix={};arr.forEach(function(x,i){var k0=gpsSig(x.plate,x.tin,x.geozone);if(ix[k0]===undefined)ix[k0]=i;});idxs[d]=ix;}
    var ck=vkey(r.plate),key=gpsSig(r.plate,r.tin.time,r.geozone),tout=r.tout?r.tout.time:'',i=ix[key];
    if(i!==undefined){ if(tout&&(arr[i].tout||'')!==tout){arr[i].tout=tout;updN++;} return; }
    arr.push({plate:r.plate,tin:r.tin.time,tout:tout,geozone:r.geozone||''});ix[key]=arr.length-1;addN++;
    if(track&&d>=y0) rec.push({at:now,plate:r.plate,date:d,tin:r.tin.time,tout:tout,geo:r.geozone||'',dist:distForGeo(r.geozone)||''});
    if(seenP[ck]) return; seenP[ck]=1;
    try{
      if(!vmap){vmap={};Object.keys(DB.vehicles||{}).forEach(function(k){vmap[vkey(k)]=k;});}
      var reg=lookupVehicleRegistry(r.plate),m3=reg&&reg.m3?reg.m3:7; regVehicle(r.plate,'',m3);
      var vk=(typeof vehKeyOf==='function'?vehKeyOf(r.plate):'')||r.plate;vmap[ck]=vk;
      var old=DB.vehicles[vk]||{};
      DB.vehicles[vk]=Object.assign({},old,{m3:m3,homeDist:old.homeDist||distForGeo(r.geozone)||'',cat:old.cat||'chiqindi',gpsOnly:!reg});
    }catch(e){}
  });
  if(addN||updN)bustMerged();
  if(rec.length){rec.sort(function(a,b){return (b.date+b.tin).localeCompare(a.date+a.tin);});var m0=DB.meta;m0.wialonRecent=rec.concat(m0.wialonRecent||[]).slice(0,60);}
  return {added:addN,updated:updN};
}
function normTime(s){var m=String(s||'').trim().match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?$/);return m?(('0'+m[1]).slice(-2)+':'+m[2]+':'+(m[3]||'00')):String(s||'').trim();}
function numOf(s){var x=parseFloat(String(s||'').replace(',','.').replace(/[^\d.\-]/g,''));return isNaN(x)?null:x;}
function sameVal(f,a,b){
  a=a==null?'':String(a).trim();b=String(b).trim();
  if(a===b) return true;
  if(f==='probeg'){var x=numOf(a),y=numOf(b);return x!=null&&y!=null&&Math.abs(x-y)<0.005;}
  if(f==='toutStr'||f==='duration') return normTime(a)===normTime(b);
  return false;
}
function renderNow(){try{invalidateVisitCache();}catch(e){}try{WL.vix=null;WL.vc=null;}catch(e){}bustMerged();try{renderAll();}catch(e){}}
function curDay(){var t=tkToday(),d=WL.day||((typeof CUR!=='undefined'&&CUR&&CUR.date)?CUR.date:t);return (/^\d{4}-\d{2}-\d{2}$/.test(d)&&d<=t)?d:t;}
function followDay(d){if(!/^\d{4}-\d{2}-\d{2}$/.test(d||''))return;var t=tkToday();if(d>t)d=t;WL.day=d;var i=$('wlDay');if(i){i.value=d;i.max=t;}try{paintKpi();paintRecent();}catch(e){}}
function setDay(d){
  var t=tkToday();if(!/^\d{4}-\d{2}-\d{2}$/.test(d||''))return;if(d>t)d=t;
  WL.day=d;var i=$('wlDay');if(i){i.value=d;i.max=t;}
  try{if(typeof setCurDate==='function'&&typeof CUR!=='undefined'&&CUR.date!==d)setCurDate(d);}catch(e){}
  paintKpi();paintRecent();
  var n=$('wlDayNote');if(n&&!WL.dayNoteFor)n.textContent='';
  if(WL.dayNoteFor&&WL.dayNoteFor!==d){WL.dayNoteFor=null;if(n)n.textContent='';}
}
function bustMerged(){try{__mergedGpsCache=null;}catch(e){}WL.mstat={};}
function vSig(){var g='';try{Object.keys(DB.visits||{}).forEach(function(k){g+=k+':'+((DB.visits[k]||[]).length)+'|';});}catch(e){}return g;}
function vCounts(){
  var sg=vSig();if(WL.vc&&WL.vc.sig===sg)return WL.vc.c;
  var c={},cc={},cid=null;try{cid=cityId();}catch(e){}
  try{Object.keys(DB.visits||{}).forEach(function(id){(DB.visits[id]||[]).forEach(function(q){var k=q&&q.tin&&q.tin.date;if(k){c[k]=(c[k]||0)+1;if(cid&&id===cid)cc[k]=(cc[k]||0)+1;}});});}catch(e){}
  WL.vc={sig:sg,c:c,cc:cc};return c;
}
function visRe(d){
  var sg=vSig()+'|'+(DB.meta.gpsMergeGap==null?15:DB.meta.gpsMergeGap)+'|'+(window.nmSig?window.nmSig():'');
  if(!WL.vre||WL.vre.sig!==sg)WL.vre={sig:sg,m:{}};
  if(WL.vre.m[d])return WL.vre.m[d];
  var cid=null;try{cid=cityId();}catch(e){}
  var rows=[];
  try{Object.keys(DB.visits||{}).forEach(function(id){(DB.visits[id]||[]).forEach(function(q){if(q&&q.tin&&q.tin.date===d){var e=(window.__visitEffDist?window.__visitEffDist(q,id):id)||id;rows.push(Object.assign({},q,{_dist:e}));}});});}catch(e){}
  var o={reA:0,reC:0,totA:rows.length,totC:0};
  try{computeVisitCounts(rows);}catch(e){}
  rows.forEach(function(r){var city=!!(cid&&r._dist===cid);if(city)o.totC++;if(r._reentry){o.reA++;if(city)o.reC++;}});
  WL.vre.m[d]=o;return o;
}
function eqTxt(raw,re){return '− '+nf(re)+' qayta kiriş = '+nf(raw-re)+' qatnov';}
function upsertVisits(vrows){
  DB.visits=DB.visits||{};var addN=0,updN=0,unas=0,ix,sg;
  var __ds={},__dl=[];vrows.forEach(function(r){var d=r&&r.tin&&r.tin.date;if(d&&!__ds[d]){__ds[d]=1;__dl.push(d);}});
  try{if(__dl.length)visitsClean({dates:__ds});}catch(e){}
  sg=vSig();
  if(WL.vix&&WL.vix.sig===sg) ix=WL.vix.ix;
  else{ix={};Object.keys(DB.visits).forEach(function(id){(DB.visits[id]||[]).forEach(function(q){if(q&&q.tin)ix[visitDistKey(id,q)]=q;});});}
  vrows.forEach(function(r){
    var did=visitResolveDistrict(r); if(!did){unas++;return;}
    var k=visitDistKey(did,r),q=ix[k];
    if(q){var ch=false;
      ['toutStr','duration','probeg'].forEach(function(f){var nv=r[f]==null?'':String(r[f]);if(nv&&!/^[-–—\s]+$/.test(nv)&&!sameVal(f,q[f],nv)){q[f]=r[f];ch=true;}});
      if(ch)updN++; return;}
    (DB.visits[did]=DB.visits[did]||[]).push(r);ix[k]=r;addN++;
  });
  WL.vix={sig:vSig(),ix:ix};
  try{if(__dl.length)reconcileDates(__dl,false);}catch(e){}
  if(addN||updN){try{invalidateVisitCache();}catch(e){}}
  return {added:addN,updated:updN,unassigned:unas};
}
function typing(){var a=document.activeElement;return !!a&&(/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)||a.isContentEditable);}
function renderSoon(n){ n=n||0; if(typing()&&n<6){setTimeout(function(){renderSoon(n+1);},20000);return;} try{renderAll();}catch(e){} }
function autoMsg(t,bad){var e=$('wlAutoSt');if(e){e.textContent=t;e.className=bad?'wl-err':'wl-s';}}
function autoPaint(){
  var c=$('wlAuto');if(!c||!DB.meta)return; var m=DB.meta;
  c.checked=!!m.wialonAuto;
  var l=m.wialonLast; var t=l&&l.at?('Oxirgi yangilanish: '+hms(l.at)+(l.txt?' — '+l.txt:'')):(m.wialonAuto?'':'Avtomatik yangilash o\'chiq — belgilang, shunda saytga kirganingizda o\'zi yangilanadi.');
  autoMsg(t,false);
}
function gapDays(limit){
  var m=DB.meta,full=m.wialonFull=m.wialonFull||{},d=tkPrev(tkPrev(tkToday())),empty=0,scanned=0,done=false,gaps=[],unver=[];
  while(scanned<220){
    var st=full[d],has=(DB.gps[d]||[]).length>0;
    if(st===undefined){ if(!has) gaps.push(d); else unver.push(d); } else if(st===0) empty++; else empty=0;
    if(empty>=14){done=true;break;}
    d=tkPrev(d);scanned++;
  }
  return {days:gaps.concat(unver).slice(0,limit),done:(!gaps.length&&!unver.length),gaps:gaps.length,unver:unver.length};
}
function backInfo(){
  var full=(DB.meta&&DB.meta.wialonFull)||{},ks=Object.keys(full).filter(function(k){return full[k]>0;}).sort();
  return ks.length?('Orqaga to\'ldirilgan: '+fd(ks[0])+' dan '+ks.length+' kun'):'';
}
function dayEndMs(d){return Date.parse(d+'T00:00:00+05:00')+86400000;}
function unsettled(d){var t=((DB.meta&&DB.meta.wialonPulled)||{})[d];return !t||t<dayEndMs(d)+6*3600e3;}
async function autoRun(manual,opts){
  opts=opts||{};
  if(WL.busy) return;
  if(window.__pgRole==='staff') return;
  if(!manual){ if(!isAutoDev()) return; if(document.hidden) return; var l0=DB.meta.wialonLast; if(l0&&l0.at&&Date.now()-l0.at<(opts.fresh||9)*60000) return; try{var la=+(localStorage.getItem('pgWlAutoAt')||0);if(Date.now()-la<(opts.fresh||9)*60000) return; localStorage.setItem('pgWlAutoAt',String(Date.now()));}catch(e){} }
  var ids=savedGroups(); if(!ids.length){autoMsg('Avval texnika guruhlarini belgilang («Ulanish va texnika guruhlari» bo\'limida).',true);return;}
  WL.busy=true;autoMsg('⏳ Wialon\'dan yangilanmoqda…',false);
  var tot={g:0,gu:0,v:0,vu:0,un:0},today=tkToday(),days=[today],m=DB.meta,mob=!!(window.matchMedia&&matchMedia('(max-width:800px)').matches);
  /* Kech kelgan ma'lumotni ushlash: o'tgan 3 kun (telefonda 1 kun) kun tugagach 6 soat o'tmaguncha qayta tekshiriladi */
  var pd=today,backN=mob?1:3;
  for(var q=1;q<=backN;q++){pd=tkPrev(pd);if(manual?(q<=(mob?1:2)):unsettled(pd))days.push(pd);}
  var bk=(opts.back!=null)?opts.back:((manual||mob)?0:2);
  var gp=bk>0?gapDays(bk):{days:[],done:false},allDays=days.concat(gp.days),perG={},perV={};
  try{
    m.wialonFull=m.wialonFull||{};m.wialonPulled=m.wialonPulled||{};
    for(var i=0;i<allDays.length;i++){
      if(allDays.length>1) autoMsg('⏳ '+fd(allDays[i])+' olinmoqda ('+(i+1)+'/'+allDays.length+')…',false);
      var res=await fetchDay(allDays[i],ids),a=upsertGps(res.rows,true),b=upsertVisits(res.rows.map(function(x){return x._v;}));
      tot.g+=a.added;tot.gu+=a.updated;tot.v+=b.added;tot.vu+=b.updated;tot.un+=b.unassigned;
      perG[allDays[i]]=a.added||0;perV[allDays[i]]=b.added||0;
      m.wialonPulled[allDays[i]]=Date.now();
      if(allDays[i]!==today) m.wialonFull[allDays[i]]=res.rows.length;
    }
    var gp2=bk>0?gapDays(1):null,bi=backInfo(),newToday=perG[today]||0,oldAdded=0;
    var prev=allDays.filter(function(d){return d!==today;}).map(function(d){oldAdded+=perG[d];return fd(d).slice(0,5)+(perG[d]||perV[d]?' (GPS +'+perG[d]+', Tashrif +'+perV[d]+')':' (yangilik yo\'q)');});
    var txt='Bugun: GPS +'+newToday+', Tashrif +'+(perV[today]||0)+(tot.un?', tumani aniqlanmagan '+tot.un:'')+(prev.length?' · oldingi kunlar: '+prev.join(', '):'')+(gp2&&gp2.done?' · eski kunlar to\'liq':'');
    m.wialonLast={at:Date.now(),date:today,txt:txt};
    WL.retried=false;
    paintKpi();paintRecent();paintDays();paintUnk();
    if(tot.g||tot.gu||tot.v||tot.vu||allDays.length){try{dirty();}catch(e){} if(tot.g||tot.gu||tot.v||tot.vu) renderSoon();}
    autoPaint();var bs=$('wlBackSt');if(bs)bs.textContent=(gp2?(gp2.done?'✅ Eski kunlarning hammasi to\'ldirilgan. ':'Hali to\'ldirilmagan kunlar: GPS yo\'q '+gp2.gaps+', tekshirilmagan '+gp2.unver+'. '):'')+bi;
    if(newToday>0) pill('🛰 Bugun +'+newToday+' yangi qatnov qo\'shildi ('+hhmm()+')'+(oldAdded?' · oldingi kunlarda +'+oldAdded:''),'ok',7000);
    else if(manual) pill('✅ Wialon bilan bir xil — bugun yangi qatnov yo\'q ('+hhmm()+')'+(oldAdded?' · oldingi kunlarda +'+oldAdded:''),'ok',5500);
    if(m.wialonTg&&(manual||newToday>0)) await sendStatus({manual:manual,newToday:newToday});
  }catch(e){
    var msg=String(e.message||e);autoMsg('❌ '+msg,true);if(manual)pill('❌ '+msg,'err',9000);
    if(!manual&&/Aloqa uzildi/.test(msg)&&!WL.retried){WL.retried=true;setTimeout(function(){autoRun(false,{fresh:0.01});},60000);autoMsg('❌ '+msg+' — 1 daqiqadan keyin qayta uriniladi.',true);}
  }
  WL.busy=false;
}
function setAuto(on){
  var m=DB.meta; if(!m) return;
  m.wialonAuto=!!on; delete m.wialonAutoDev;
  try{dirty();}catch(e){}
  armAuto(); autoPaint(); if(on) autoRun(true);
}
function armAuto(){
  if(WL.timer){clearInterval(WL.timer);WL.timer=null;}
  if(isAutoDev()){WL.timer=setInterval(function(){if(!document.hidden||true)autoRun(false);},15*60*1000);}
}
function bootAuto(){
  var n=0,t=setInterval(function(){
    n++; if(n>90){clearInterval(t);return;}
    if(!isReady()) return; clearInterval(t);
    if(isAutoDev()){armAuto();setTimeout(function(){autoRun(false,{fresh:4});},8000);}
    watchDate();
    try{document.addEventListener('visibilitychange',function(){if(!document.hidden&&isAutoDev())setTimeout(function(){autoRun(false);},3000);});}catch(e){}
  },2000);
}
/* ====== xabarlar: ekran pilyulkasi va Telegram ====== */
function ago(t){var sec=Math.max(0,Math.round((Date.now()-t)/1000));if(sec<60)return sec+' sek. oldin';var m=Math.floor(sec/60);return m<60?m+' daq. '+(sec%60)+' sek. oldin':Math.floor(m/60)+' soat '+(m%60)+' daq. oldin';}
function hms(t){var d=t?new Date(t):new Date();var z=function(n){return ('0'+n).slice(-2);};return z(d.getHours())+':'+z(d.getMinutes())+':'+z(d.getSeconds());}
function hm(t){var d=t?new Date(t):new Date();return ('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);}
function hhmm(){return hm();}
function pill(msg,kind,ms){
  if(document.body&&document.body.classList.contains('role-staff'))return;   /* v112: xodim Wialon xabarlarini (yangilanmoqda, +GPS…) umuman ko'rmaydi */   /* v105: xodimga Wialon xatosi ko'rsatilmaydi — oxirgi olingan GPS turadi */
  if(DB.meta&&DB.meta.wialonPill===false&&kind!=='err')return;
  var p=$('wlPill');
  if(!p){p=document.createElement('div');p.id='wlPill';p.setAttribute('data-nocyr','');p.onclick=function(){var t=document.querySelector('.tab[data-t="wialon"]');if(t)t.click();p.style.display='none';};document.body.appendChild(p);}
  p.className='wl-pill '+(kind||'');p.textContent=(window.__pgCyr?window.__pgCyr(msg):msg);p.style.display='block';clearTimeout(p._t);p._t=setTimeout(function(){p.style.display='none';},ms||6000);
}
async function notifyTg(text){
  try{var tok=await window.__fbToken();var cv=window.__pgCyrHtml||function(x){return x;};
    var rr=await wfetch(WK()+'/notify',{method:'POST',headers:{Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:JSON.stringify({text:cv(text)})},30000),jj={};try{jj=await rr.json();}catch(x){}
    if(rr.status===404) return {ok:false,error:'Worker hali yangilanmagan (yangi worker.js ni joylang)'};
    return {ok:!!jj.ok&&rr.ok,error:jj.error||(rr.ok?'':('Server javobi: '+rr.status))};
  }catch(e){return {ok:false,error:String(e.message||e)};}
}
function notifyRun(){}
function shortMchj(n){return String(n||'').replace(/\s+/g,' ').replace(/[«»"]/g,'').trim();}
function statusReport(date,newCnt){
  var merged=[];try{merged=mergedGpsForDay(date);}catch(e){}
  var cid=cityId(),per={},veh={},cityN=0,allN=merged.length,cityVeh={};
  merged.forEach(function(r){
    var did=distForGeo(r.geozone)||'_',city=!!(cid&&did===cid),pkk=pk(r.plate);
    if(city){cityN++;cityVeh[pkk]=1;}
    if(!inScope(city))return;
    var o=per[did]=per[did]||{trips:0,pl:{},dx:{}};o.trips++;o.pl[pkk]=1;veh[pkk]=1;
    var mj=null;try{mj=mchjForPlate(r.plate,did==='_'?null:did);}catch(e){}
    var dn=(mj&&mj.name)?mj.name:'DXSH aniqlanmadi',dd=o.dx[dn]=o.dx[dn]||{trips:0,pl:{}};dd.trips++;dd.pl[pkk]=1;
  });
  var tot=0;Object.keys(per).forEach(function(i){tot+=per[i].trips;});
  var ids=Object.keys(per).sort(function(a,b){return per[b].trips-per[a].trips;});
  var L=['🛰 <b>GPS holati — '+fd(date)+', soat '+hhmm()+' gacha</b>','<b>'+scopeName()+'</b>: <b>'+tot+'</b> qatnov · <b>'+Object.keys(veh).length+'</b> mashina'+(newCnt?'   🆕 +'+newCnt+' yangi':'')];
  if(scope()==='ours')L.push('🏙 Andijon shahar (alohida): '+cityN+' qatnov · '+Object.keys(cityVeh).length+' mashina → hammasi: <b>'+allN+'</b>');
  else if(scope()==='city')L.push('🌾 Bizning tumanlar: '+(allN-cityN)+' qatnov → hammasi: <b>'+allN+'</b>');
  else L.push('🌾 Bizning tumanlar: '+(allN-cityN)+' · 🏙 Andijon shahar: '+cityN);
  ids.forEach(function(id){
    var o=per[id];L.push('');L.push((id==='_'?'❓ <b>Tumani aniqlanmagan</b>':'📍 <b>'+E(distName(id))+'</b>')+' — '+o.trips+' qatnov, '+Object.keys(o.pl).length+' mashina');
    var dx=Object.keys(o.dx).sort(function(a,b){return o.dx[b].trips-o.dx[a].trips;});
    dx.slice(0,5).forEach(function(k){L.push('   • '+E(shortMchj(k))+' — '+o.dx[k].trips+' ('+Object.keys(o.dx[k].pl).length+' mash.)');});
    if(dx.length>5)L.push('   • … yana '+(dx.length-5)+' ta DXSH');
  });
  try{
    var y=tkPrev(date),u=window.__pgUnwritten?window.__pgUnwritten(y):null;
    if(u&&u.n){L.push('');L.push('✍️ <b>Kecha ('+fd(y).slice(0,5)+') daftarga yozilmagan: '+u.n+' qatnov</b>');
      u.per.slice().sort(function(a,b){return b[1]-a[1];}).slice(0,6).forEach(function(p){L.push('   • '+E(p[0])+' — '+p[1]);});}
  }catch(e){}
  var txt=L.join('\n');if(txt.length>3900)txt=txt.slice(0,3850)+'\n…';
  return txt;
}
async function sendStatus(opts){
  opts=opts||{};var r=await notifyTg(statusReport(tkToday(),opts.newToday||0));
  if(!r.ok) pill('❌ Telegramga xabar ketmadi: '+r.error,'err',9000);
  else if(opts.manual) pill('📨 Telegramga holat yuborildi','ok',4000);
  return r;
}
/* ====== holat paneli va oxirgi qo'shilganlar ====== */
function paintKpi(){
  var k=$('wlKpi'); if(!k||typeof DB==='undefined'||!DB.meta) return;
  var today=curDay(),isT=(today===tkToday()),l=DB.meta.wialonLast,un=null,ds=dayStat(today),VC=vCounts(),VCC=vCity();
  var vo={visA:VC[today]||0,visC:VCC[today]||0},n=scv(ds,'raw'),vis=scv(vo,'vis');
  var vq=visRe(today),reG=scv({reA:ds.rawA-ds.mgA,reC:ds.rawC-ds.mgC},'re'),reV=scv({reA:vq.reA,reC:vq.reC},'re');
  var eqS={ours:eqTxt(ds.rawA-ds.rawC,(ds.rawA-ds.mgA)-(ds.rawC-ds.mgC)),city:eqTxt(ds.rawC,ds.rawC-ds.mgC),all:eqTxt(ds.rawA,ds.rawA-ds.mgA)};
  var unk=0;try{unk=(DB.gps[today]||[]).filter(function(r){return r.geozone&&!distForGeo(r.geozone)&&!((DB.meta.wialonIgnore||{})[geoNorm(r.geozone)]);}).length;}catch(e){}
  try{if(window.__pgUnwritten)un=window.__pgUnwritten(today).n;}catch(e){}
  paintKpiNote(unk);
  var sc=$('wlScope');if(sc)sc.innerHTML=scopeBar({ours:ds.rawA-ds.rawC,city:ds.rawC,all:ds.rawA,eq:eqS},(isT?'Bugungi':fd(today))+' GPS qatnovlar soni — tanlov butun bo\'limga ta\'sir qiladi: <b>'+scopeName()+'</b>');
  k.innerHTML='<div class="wl-k click" data-kt="date" title="Shu oy kunma-kun"><b>'+fd(today).slice(0,5)+'</b><span>'+(isT?'bugun':'tanlangan kun')+'</span></div><div class="wl-k click" data-kt="gps" title="Bugungi mashinalar ro\'yxati"><b>'+n+'</b><span>GPS qatnov · '+(scope()==='all'?'hammasi':(scope()==='city'?'A.sh.':'A.sh.siz'))+'</span><i class="wl-eq">'+eqTxt(n,reG)+'</i></div><div class="wl-k click" data-kt="vis" title="Bugungi tashriflar ro\'yxati"><b>'+vis+'</b><span>tashrif'+(unk?' · +'+unk+' tumansiz':'')+'</span><i class="wl-eq">'+eqTxt(vis,reV)+'</i></div><div class="wl-k click'+(un?' bad':'')+'" data-kt="unw" title="Tuman va DXSH kesimida"><b>'+(un==null?'—':un)+'</b><span>yozilmagan</span></div><div class="wl-k click" data-kt="upd" title="Oxirgi qo\'shilgan qatnovlar"><b>'+(l&&l.at?hms(l.at):'—')+'</b><span>oxirgi yangilanish'+(l&&l.at?' · '+ago(l.at):'')+'</span></div>';
}
function paintKpiNote(unk){
  var n=$('wlKpiNote');if(!n)return;
  n.innerHTML=unk?'<div class="wl-warn" style="margin:0 0 10px">⚠️ Bugun '+unk+' ta qatnovning geozonasi tumanga biriktirilmagan (ko\'pincha garaj yoki boshqa joy) — ular «tashrif» va tuman hisobiga kirmayapti. <button type="button" class="btn ghost sm" id="wlOpenUnk">❓ Ko\'rish va to\'g\'rilash</button></div>':'';
}
function lookupGeo(x){var a=DB.gps[x.date]||[],k=vkey(x.plate);for(var i=0;i<a.length;i++){if(vkey(a[i].plate)===k&&a[i].tin===x.tin)return a[i].geozone||'';}return '';}
function paintRecent(){
  var b=$('wlRecent'); if(!b||typeof DB==='undefined'||!DB.meta) return;
  var day=curDay(),isT=(day===tkToday()),cid0=cityId(),sm=document.querySelector('#wlDRec>summary');
  var arr=(DB.gps[day]||[]),added={};
  (DB.meta.wialonRecent||[]).forEach(function(x){if(x.date===day)added[vkey(x.plate)+'|'+x.tin]=x.at;});
  var all=arr.map(function(r){var di=distForGeo(r.geozone)||'',city=!!(cid0&&di===cid0);return {r:r,di:di,city:city,at:added[vkey(r.plate)+'|'+(r.tin||'')]||0};}).filter(function(x){return inScope(x.city);});
  var fresh=all.filter(function(x){return x.at;}).sort(function(a,c){return c.at-a.at;}),rest=all.filter(function(x){return !x.at;}).sort(function(a,c){return (c.r.tin||'')<(a.r.tin||'')?-1:1;});
  var list=fresh.concat(rest),total=list.length,LIM=300;
  if(sm)sm.innerHTML='🆕 Oxirgi qo\'shilgan qatnovlar — '+fd(day)+(isT?' (bugun)':'')+' <span class="wl-s">· '+total+' ta</span>';
  if(!total){b.innerHTML='<div class="wl-s">'+fd(day)+' kuni GPS yozuvi yo\'q. «⬇️ Shu kunni Wialon\'dan olish» yoki «🔄 Hozir yangilash» ni bosing.</div>';return;}
  b.innerHTML='<div class="wl-s">Faqat <b>'+fd(day)+'</b> kuni · yangi qo\'shilganlari birinchi ('+fresh.length+' ta), keyin kirish vaqti bo\'yicha oxirgilari'+(total>LIM?' · birinchi '+LIM+' ta ko\'rsatildi':'')+'</div><div class="wl-tw" style="max-height:380px"><table class="data wl-t"><thead><tr><th>Qo\'shildi</th><th>Mashina</th><th>Tuman</th><th>Kirish</th><th>Chiqish</th></tr></thead><tbody>'
    +list.slice(0,LIM).map(function(x){var r=x.r;return '<tr><td data-label="Qo\'shildi">'+(x.at?E(hm(x.at)+' · '+ago(x.at)):'<span class="wl-s">—</span>')+'</td><td data-label="Mashina"><b>'+E(extractPlate(r.plate)||r.plate)+'</b></td><td data-label="Tuman"'+(x.city?' class="wl-city"':'')+'>'+(x.di?E(distName(x.di)):'❓ '+E(String(r.geozone||'—').slice(0,34)))+'</td><td data-label="Kirish">'+E(r.tin||'')+'</td><td data-label="Chiqish">'+E(r.tout||'—')+'</td></tr>';}).join('')+'</tbody></table></div>';
}
function onOpen(){if($('wlCard')&&(document.body.getAttribute('data-sec')==='wialon'||($('p-wialon')&&$('p-wialon').classList.contains('active')))){paintKpi();paintRecent();paintDays();paintUnk();autoPaint();if(!WL.groups.length&&!WL.testing&&typeof window.__fbToken==='function')test(true);}}
document.addEventListener('click',function(e){var t=e.target&&e.target.closest&&e.target.closest('[data-t="wialon"],[data-go="wialon"],#mBot [data-b="wialon"]');if(t){setTimeout(onOpen,200);setTimeout(onOpen,1200);}},true);
function paintUnk(){
  var o=$('wlUnk'); if(!o||typeof DB==='undefined'||!DB.meta) return;
  var ign=DB.meta.wialonIgnore||{},cnt={},d=tkToday(),days=[d,tkPrev(d),tkPrev(tkPrev(d))];
  days.forEach(function(dy){(DB.gps[dy]||[]).forEach(function(r){var g=r.geozone;if(!g)return;var n=geoNorm(g);if(ign[n]||distForGeo(g))return;var c=cnt[n]=cnt[n]||{name:g,n:0,plate:r.plate,tin:dy+' '+r.tin};c.n++;});});
  var keys=Object.keys(cnt).sort(function(a,b){return cnt[b].n-cnt[a].n;});
  o._list=keys.map(function(k){return {n:k,name:cnt[k].name};});
  if(!keys.length){o.innerHTML='<div class="wl-ok">✅ Oxirgi 3 kunda tumani aniqlanmagan geozona yo\'q.</div>';return;}
  var opts=(DB.districts||[]).filter(function(x){return x.active!==false;}).map(function(x){return '<option value="'+x.id+'">'+E(x.name)+'</option>';}).join('');
  o.innerHTML='<div class="wl-warn">⚠️ '+keys.length+' ta geozonaning tumani aniqlanmagan.</div>'+keys.map(function(k,i){var c=cnt[k];return '<div class="wl-unk"><div class="wl-un"><b>'+E(c.name)+'</b><span class="wl-s">'+c.n+' ta qatnov · masalan '+E(extractPlate(c.plate)||c.plate)+' · '+E(c.tin)+'</span></div><select id="wlUs'+i+'"><option value="">— tumanni tanlang —</option>'+opts+'</select><div class="wl-row"><button type="button" class="btn sm" data-usave="'+i+'">💾 Biriktirish</button><button type="button" class="btn ghost sm" data-uign="'+i+'">🚫 Hisobga olinmasin</button></div></div>';}).join('');
}
function saveUnk(i,ignore){
  var o=$('wlUnk'),it=o&&o._list&&o._list[+i]; if(!it) return;
  var m=DB.meta,today=tkToday();
  if(ignore){
    m.wialonIgnore=m.wialonIgnore||{};m.wialonIgnore[it.n]=1;
    var d0=today;for(var q=0;q<4;q++){if(DB.gps[d0])DB.gps[d0]=DB.gps[d0].filter(function(r){return geoNorm(r.geozone||'')!==it.n;});d0=tkPrev(d0);}
    try{dirty();}catch(e){}renderSoon();pill('🚫 «'+it.name.slice(0,30)+'» hisobga olinmaydi','ok',5000);
  }else{
    var v=($('wlUs'+i)||{}).value; if(!v){pill('Avval tumanni tanlang','err',3500);return;}
    m.geoMap=m.geoMap||{};m.geoMap[it.n]=v;try{clearGeoCache();}catch(e){}
    try{dirty();}catch(e){}pill('✅ Biriktirildi. Qatnovlar qayta olinmoqda…','ok',5000);
    WL.busy?0:dayPull(today,true);
  }
  paintUnk();paintKpi();
}
function fillRepGrp(){
  var s0=$('wlRepGrp');if(!s0)return;var sel=savedGroups().map(String),cur=s0.value;
  s0.innerHTML='<option value="">Tanlangan hamma guruh</option>'+WL.groups.filter(function(g){return sel.indexOf(String(g.id))>=0;}).map(function(g){return '<option value="'+g.id+'">'+E(g.name)+'</option>';}).join('');
  s0.value=cur;
}
async function fetchRaw(d,ids,tpl,n){
  var tok=await window.__fbToken();
  var r=await wfetch(WK()+'/wialon/pull?date='+encodeURIComponent(d)+'&groups='+ids.join(',')+(tpl?'&tpl='+encodeURIComponent(tpl):'')+(n>1?'&days='+n:''),{headers:{Authorization:'Bearer '+tok}},175000);
  if(!r.ok){var j={};try{j=await r.json();}catch(e){} throw new Error((j.error||('Server javobi: '+r.status))+(j.hint?' — '+j.hint:''));}
  var wd='';try{wd=decodeURIComponent(r.headers.get('X-Wialon-Diag')||'');}catch(e){}
  return {buf:await r.arrayBuffer(),diag:wd};
}
function secOf(t){var m=String(t||'').match(/(\d+):(\d{2})(?::(\d{2}))?/);return m?(+m[1])*3600+(+m[2])*60+(+(m[3]||0)):0;}
function fmtSec(x){var h=Math.floor(x/3600),m=Math.floor(x%3600/60);return h?h+' s '+m+' daq':m+' daq';}
function mfyBuild(sheets){
  var best=null;
  sheets.forEach(function(sh){
    var det=detectHeader(sh.rows)||detectByContent(sh.rows); if(!det||det.ci.geo<0) return;
    var ci=det.ci,out=[];
    for(var k=det.hi+1;k<sh.rows.length;k++){
      var r=sh.rows[k];if(!r)continue;
      var tin=parseDT(cellStr(r[ci.vin]));if(!tin||!tin.time)continue;
      var geo=cellStr(r[ci.geo]).trim();if(!geo||/^[-–—_\s]+$/.test(geo))continue;
      var gr=cellStr(r[ci.g]).trim(),to=ci.vout>-1?parseDT(cellStr(r[ci.vout])):null,du=ci.dur>-1?cellStr(r[ci.dur]).trim():'';
      var sec=secOf(du);if(!sec&&to&&to.time&&tin.date===to.date)sec=Math.max(0,secOf(to.time)-secOf(tin.time));
      out.push({plate:extractPlate(gr)||gr.slice(0,22),grp:(gr.match(/\(([^()]*)\)\s*$/)||[])[1]||'',geo:geo,date:tin.date,tin:tin.time,tout:(to&&to.time)||'',dur:du,sec:sec,km:ci.km>-1?cellStr(r[ci.km]).trim():''});
    }
    if(!best||out.length>best.rows.length)best={sheet:sh.n,rows:out};
  });
  return best;
}
function mfyHtml(mf){
  var q=(($('wlRepQ')||{}).value||'').toLowerCase().trim(),g=($('wlRepG2')||{}).value||'';
  var all=mf.rows,rows=all.filter(function(r){return (!g||r.grp===g)&&(!q||(r.plate+' '+r.geo).toLowerCase().indexOf(q)>=0);});
  rows.sort(function(a,b){return a.plate<b.plate?-1:a.plate>b.plate?1:(a.date+a.tin<b.date+b.tin?-1:1);});
  var groups={},pl={},mah={},tot=0;rows.forEach(function(r){pl[r.plate]=1;tot+=r.sec;var o=mah[r.geo]=mah[r.geo]||{n:0,pl:{},sec:0};o.n++;o.pl[r.plate]=1;o.sec+=r.sec;});
  all.forEach(function(r){if(r.grp)groups[r.grp]=1;});
  var h='<div class="wl-row"><input type="text" id="wlRepQ" placeholder="Mashina yoki mahalla bo\'yicha qidirish" value="'+E(q)+'"><select id="wlRepG2"><option value="">Barcha guruhlar</option>'+Object.keys(groups).sort().map(function(x){return '<option value="'+E(x)+'"'+(x===g?' selected':'')+'>'+E(x)+'</option>';}).join('')+'</select><button type="button" class="btn ghost sm" id="wlRepApply">Qo\'llash</button></div>';
  h+='<div class="wl-kpi">'+[[rows.length,'kirish'],[Object.keys(pl).length,'mashina'],[Object.keys(mah).length,'mahalla'],[fmtSec(tot),'jami vaqt']].map(function(x){return '<div class="wl-k"><b>'+x[0]+'</b><span>'+x[1]+'</span></div>';}).join('')+'</div>';
  var mk=Object.keys(mah).sort(function(a,b){return mah[b].n-mah[a].n;}).slice(0,25);
  h+='<div class="wl-s"><b>Mahalla bo\'yicha</b> (eng ko\'p kirilgan 25 tasi)</div><div class="wl-tw"><table class="data wl-t"><thead><tr><th>Mahalla</th><th>Kirish</th><th>Mashina</th><th>Jami vaqt</th></tr></thead><tbody>'+mk.map(function(k){var o=mah[k];return '<tr><td data-label="Mahalla"><b>'+E(k)+'</b></td><td data-label="Kirish">'+o.n+'</td><td data-label="Mashina">'+Object.keys(o.pl).length+'</td><td data-label="Jami vaqt">'+fmtSec(o.sec)+'</td></tr>';}).join('')+'</tbody></table></div>';
  h+='<div class="wl-s" style="margin-top:10px"><b>Mashinalar bo\'yicha: qaysi soatda qaysi mahallaga kirdi</b> ('+Math.min(rows.length,500)+' / '+rows.length+')</div><div class="wl-tw"><table class="data wl-t"><thead><tr><th>Mashina</th><th>Guruh</th><th>Mahalla</th><th>Kirish</th><th>Chiqish</th><th>Turdi</th><th>Masofa</th></tr></thead><tbody>'+rows.slice(0,500).map(function(r){return '<tr><td data-label="Mashina"><b>'+E(r.plate)+'</b></td><td data-label="Guruh">'+E(r.grp||'—')+'</td><td data-label="Mahalla">'+E(r.geo)+'</td><td data-label="Kirish">'+E(r.tin)+'</td><td data-label="Chiqish">'+E(r.tout||'—')+'</td><td data-label="Turdi">'+E(r.sec?fmtSec(r.sec):(r.dur||'—'))+'</td><td data-label="Masofa">'+E(r.km||'—')+'</td></tr>';}).join('')+'</tbody></table></div>';
  return h;
}
function rawHtml(sh){
  var rows=sh.rows.slice(0,300),w=Math.min(14,rows.reduce(function(a,r){return Math.max(a,(r||[]).length);},0));
  return '<div class="wl-s">«'+E(sh.n)+'»: '+sh.rows.length+' qator'+(sh.rows.length>300?' (birinchi 300 tasi ko\'rsatildi)':'')+'</div><div class="wl-scroll"><table class="wl-raw"><tbody>'+rows.map(function(r){var t='<tr>';for(var c=0;c<w;c++)t+='<td>'+E(cellStr((r||[])[c]))+'</td>';return t+'</tr>';}).join('')+'</tbody></table></div>';
}
function repRender(){
  var out=$('wlRepOut'),st=WL.rep; if(!out||!st) return;
  var tabs=[];if(st.mf)tabs.push(['mf','🏘 Mahallalar ('+st.mf.rows.length+')']);
  st.sheets.forEach(function(sh,i){tabs.push(['s'+i,E(sh.n)+' ('+sh.rows.length+')']);});
  var tab=WL.repTab&&tabs.some(function(t){return t[0]===WL.repTab;})?WL.repTab:tabs[0][0];WL.repTab=tab;
  var body=tab==='mf'?mfyHtml(st.mf):rawHtml(st.sheets[+tab.slice(1)]);
  var url='';try{url=URL.createObjectURL(new Blob([st.buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));}catch(e){}
  out.innerHTML='<div class="wl-ok">✅ '+fd(st.date)+' — '+E(st.title)+'</div>'+(st.diag?'<div class="wl-s">'+E(st.diag)+'</div>':'')+'<div class="wl-row">'+tabs.map(function(t){return '<button type="button" class="btn sm'+(t[0]===tab?'':' ghost')+'" data-reptab="'+t[0]+'">'+t[1]+'</button>';}).join('')+(url?'<a class="btn ghost sm" href="'+url+'" download="wialon_'+st.tpl+'_'+st.date+'.xlsx">⬇️ Excel</a>':'')+'</div><div id="wlRepBody">'+body+'</div>';
  var ap=$('wlRepApply');if(ap)ap.onclick=repRender;var qi=$('wlRepQ');if(qi)qi.onkeydown=function(e){if(e.key==='Enter')repRender();};
}
async function repView(){
  var out=$('wlRepOut'),tpl=$('wlRepTpl').value,d=$('wlRepDate').value,g=$('wlRepGrp').value,btn=$('wlRepGo');
  var ids=g?[g]:savedGroups();
  if(!d){out.innerHTML='<div class="wl-err">Sanani tanlang.</div>';return;}
  if(!ids.length){out.innerHTML='<div class="wl-err">Avval texnika guruhlarini belgilang.</div>';return;}
  btn.disabled=true;out.innerHTML='<div class="wl-s">⏳ Wialon hisobotni tayyorlayapti… (bir daqiqagacha)</div>';
  try{
    var raw=await fetchRaw(d,ids,tpl);
    if(typeof __libXlsx==='function'&&!__libXlsx()) throw new Error('Excel kutubxonasi yuklanmadi (internet kerak)');
    var wb=XLSX.read(raw.buf,{type:'array',cellDates:true,nodim:true});
    var sheets=wb.SheetNames.map(function(n){var ws=wb.Sheets[n];
      var r0=1e9,c0=1e9,r1=-1,c1=-1;for(var k in ws){if(k.charAt(0)==='!')continue;var a=XLSX.utils.decode_cell(k);if(isFinite(a.r)){if(a.r<r0)r0=a.r;if(a.r>r1)r1=a.r;if(a.c<c0)c0=a.c;if(a.c>c1)c1=a.c;}}
      if(r1>=0)ws['!ref']=XLSX.utils.encode_range({s:{r:r0,c:c0},e:{r:r1,c:c1}});
      return {n:n,rows:XLSX.utils.sheet_to_json(ws,{header:1,raw:true,defval:''})};});
    var mf=tpl==='mfy'?mfyBuild(sheets):null;if(mf&&!mf.rows.length)mf=null;
    WL.rep={tpl:tpl,date:d,buf:raw.buf,diag:raw.diag,sheets:sheets,mf:mf,title:tpl==='mfy'?'МФЙлар хисоботи (mahallalar)':(tpl==='poligon'?'Полигон хисоботи (Excel)':'Отчёт по поездкам (safarlar)')};
    WL.repTab=null;repRender();
  }catch(e){out.innerHTML='<div class="wl-err">❌ '+E(e.message||e)+'</div>';}
  btn.disabled=false;
}
function markVerified(d,n){
  var m=DB.meta;m.wialonFull=m.wialonFull||{};m.wialonPulled=m.wialonPulled||{};
  m.wialonFull[d]=n||0;m.wialonPulled[d]=Date.now();
  try{dirty();}catch(e){}
  try{paintDays();arcRefresh();}catch(e){}
}
function replaceDayRows(d,rows,noConfirm){
  if(!rows.length&&((DB.gps[d]||[]).length||(vCounts()[d]||0))){
    if(!noConfirm)pill('⚠️ '+fd(d)+': Wialon bu kun uchun qator bermadi — eski ma\'lumot O\'CHIRILMADI','err',8000);
    return {skipped:true,a:{added:0,updated:0},b:{added:0,updated:0,unassigned:0}};
  }
  if(!noConfirm){
    if(!confirm(fd(d)+': dasturdagi GPS va Tashriflar o\'chirilib, Wialon bo\'yicha qaytadan yoziladi (raqamlar tenglashadi).\nDavom etasizmi? («Ortga qaytariş» bilan qaytarish mumkin.)')) return false;
    try{snap('Wialon: '+fd(d)+' tenglashtirildi');}catch(e){}
  }
  delete DB.gps[d];bustMerged();
  Object.keys(DB.visits||{}).forEach(function(id){var a=DB.visits[id]||[],f=a.filter(function(q){return !(q&&q.tin&&q.tin.date===d);});if(f.length!==a.length)DB.visits[id]=f;});
  try{invalidateVisitCache();}catch(e){}
  var a=upsertGps(rows,false),b=upsertVisits(rows.map(function(x){return x._v;}));
  if(!noConfirm){markVerified(d,rows.length);try{renderAll();}catch(e){}paintKpi();pill('🔁 '+fd(d)+': GPS '+a.added+', Tashrif '+b.added+' — tenglashtirildi','ok',6000);}
  return {a:a,b:b};
}
function deleteDay(d,refetch){
  if(typeof DB==='undefined'||!/^\d{4}-\d{2}-\d{2}$/.test(d||'')) return;
  if(!confirm(fd(d)+' kuni uchun dasturdagi GPS va Tashriflar hisoboti O\'CHIRILSINMI?'+(refetch?'\nKeyin Wialon\'dan qaytadan olinadi.':'')+'\n(«Ortga qaytariş» tugmasi bilan qaytarish mumkin.)')) return;
  try{snap('Wialon: '+fd(d)+' GPS va tashriflar o\'chirildi');}catch(e){}
  delete DB.gps[d];
  bustMerged();
  Object.keys(DB.visits||{}).forEach(function(id){var a=DB.visits[id]||[],f=a.filter(function(q){return !(q&&q.tin&&q.tin.date===d);});if(f.length!==a.length)DB.visits[id]=f;});
  try{invalidateVisitCache();}catch(e){}
  var m=DB.meta;if(m.wialonFull)delete m.wialonFull[d];if(m.wialonPulled)delete m.wialonPulled[d];
  if(m.wialonRecent)m.wialonRecent=m.wialonRecent.filter(function(x){return x.date!==d;});
  try{dirty();}catch(e){} try{renderAll();}catch(e){}
  paintKpi();paintRecent();paintDays();
  if(refetch) dayPull(d,true); else pill('🗑 '+fd(d)+' o\'chirildi (Ortga qaytariş mumkin)','ok',6000);
}
async function compareDay(d){
  var box=WL.cmpBox||$('wlCmp'),ids=savedGroups();if(!box)return;
  if(!ids.length){box.innerHTML='<div class="wl-err">Avval texnika guruhlarini belgilang.</div>';return;}
  box.innerHTML='<div class="wl-s">⏳ '+fd(d)+' Wialon hisoboti olinmoqda va dastur bilan solishtirilmoqda…</div>';
  try{
    var res=await fetchDay(d,ids),st=res.stats,key=function(plate,tin,geo){return vkey(plate)+'|'+tin+'|'+(geo||'');};
    var inDb={},inFile={};
    (DB.gps[d]||[]).forEach(function(r){inDb[key(r.plate,r.tin||'',r.geozone)]=r;});
    res.rows.forEach(function(r){inFile[key(r.plate,r.tin.time,r.geozone)]=r;});
    var miss=[],extra=[];
    Object.keys(inFile).forEach(function(k){if(!inDb[k])miss.push(inFile[k]);});
    Object.keys(inDb).forEach(function(k){if(!inFile[k])extra.push(inDb[k]);});
    var vHave=0,vSeen={},vExp={},vNew=0,vExtra=0;
    try{Object.keys(DB.visits||{}).forEach(function(id){(DB.visits[id]||[]).forEach(function(q){if(q&&q.tin&&q.tin.date===d){vHave++;vSeen[visitDistKey(id,q)]=1;}});});
      res.rows.forEach(function(x){var did=visitResolveDistrict(x._v);if(did)vExp[visitDistKey(did,x._v)]=1;});
      Object.keys(vExp).forEach(function(k){if(!vSeen[k])vNew++;});Object.keys(vSeen).forEach(function(k){if(!vExp[k])vExtra++;});}catch(e){}
    WL.cmp={date:d,miss:miss,rows:res.rows,buf:res.buf};
    var L=st.lists||{},row=function(a,b){return '<tr><td data-label="">'+a+'</td><td data-label="">'+b+'</td></tr>';};
    var uniq=Object.keys(inFile).length,dbn=(DB.gps[d]||[]).length;
    var h='<div class="wl-ok">'+fd(d)+' — Wialon bilan solishtirish</div><table class="data wl-t"><tbody>'
      +row('Wialon faylida qatnov qatorlari (Excelda ko\'rinadigan)',st.kept)
      +row('shundan <b>takror</b> (bir xil mashina, vaqt va geozona ikki marta)',(st.dup||0)+((L.dup&&L.dup.length)?' — '+L.dup.slice(0,3).map(E).join('; '):''))
      +(st.clash?row('raqami bir xil, harfi boshqa mashinalar',st.clash):'')
      +(st.tex?row('poligon texnikasi (qatnov emas) — o\'tkazildi',st.tex):'')
      +(st.noPlate?row('davlat raqami aniqlanmadi',st.noPlate):'')
      +row('<b>Dasturga tushishi kerak</b> (takrorlarsiz)','<b>'+uniq+'</b>')
      +row('Dasturda hozir bor (GPS yozuvlari)','<b>'+dbn+'</b>')
      +row('<b>Dasturda YETISHMAYDI</b>','<b>'+miss.length+'</b>')
      +row('Dasturda bor, Wialon faylida yo\'q (qo\'lda yoki eski)',extra.length)
      +row('<b>Tashrif</b>: dasturda hozir bor · Wialon bo\'yicha bo\'lishi kerak',vHave+' · '+Object.keys(vExp).length)
      +row('Tashrif: yetishmaydi · ortiqcha (Wialon\'da yo\'q)',vNew+' · '+vExtra)+'</tbody></table>';
    if(miss.length) h+='<div class="wl-warn">Yetishmayotgan qatnovlar:</div><div class="wl-tw"><table class="data wl-t"><thead><tr><th>Mashina</th><th>Kirish</th><th>Chiqish</th><th>Geozona</th></tr></thead><tbody>'+miss.slice(0,60).map(function(r){return '<tr><td data-label="Mashina"><b>'+E(r.plate)+'</b></td><td data-label="Kirish">'+E(r.tin.time)+'</td><td data-label="Chiqish">'+E(r.tout?r.tout.time:'—')+'</td><td data-label="Geozona">'+E(String(r.geozone).slice(0,40))+'</td></tr>';}).join('')+'</tbody></table></div>';
    if(extra.length) h+='<details class="wl-det"><summary>Dasturda bor, faylda yo\'q ('+extra.length+')</summary><div class="wl-tw"><table class="data wl-t"><tbody>'+extra.slice(0,60).map(function(r){return '<tr><td data-label="Mashina"><b>'+E(r.plate)+'</b></td><td data-label="Kirish">'+E(r.tin||'')+'</td><td data-label="Geozona">'+E(String(r.geozone||'').slice(0,40))+'</td></tr>';}).join('')+'</tbody></table></div></details>';
    var L2=st.lists||{},no=[].concat((L2.dup||[]).map(function(x){return '🔁 takror: '+x;}),(L2.clash||[]).map(function(x){return '🔢 raqami bir xil: '+x;}),(L2.tex||[]).map(function(x){return '🚜 poligon texnikasi (qatnov emas): '+x;}),(L2.noPlate||[]).map(function(x){return '❓ davlat raqami aniqlanmadi: '+x;}));
    if(no.length)h+='<details class="wl-det" open><summary>🔎 Wialon Excel\'idagi qatorlar soni dasturdagidan nega ko\'p? — sanalmagan qatorlar ('+no.length+')</summary><div class="wl-s">Bular Wialon faylida bor, lekin dasturda <b>qo\'shimcha qatnov sifatida sanalmaydi</b>:<br>'+no.map(E).join('<br>')+'</div></details>';
    var url='';try{url=URL.createObjectURL(new Blob([res.buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));}catch(e){}
    var ok=!miss.length&&!vNew;
    if(!miss.length) markVerified(d,uniq);
    h+='<div class="wl-row">'+(miss.length?'<button type="button" class="btn" id="wlCmpAdd">➕ Yetishmaganini qo\'shish ('+miss.length+')</button>':'<span class="wl-ok">✅ GPS to\'liq. Kun «Wialon bilan tekshirilgan» deb belgilandi.</span>')+((miss.length||extra.length||vNew||vExtra)?'<button type="button" class="btn ghost" data-eqday="'+d+'">🔁 GPS va tashriflarni Wialon bo\'yicha tenglashtirish</button>':'<span class="wl-ok">'+(ok?'✅ Tashrif ham to\'liq.':'')+'</span>')+(url?'<a class="btn ghost" href="'+url+'" download="Wialon_Poligon_'+d+'.xlsx">⬇️ Wialon Excel faylini yuklab olish</a>':'')+'<button type="button" class="btn ghost" data-refday="'+d+'">♻️ O\'chirib qayta olish</button></div>';
    box.innerHTML=h;
  }catch(e){box.innerHTML='<div class="wl-err">❌ '+E(e.message||e)+'</div>';}
}
function cmpAddMissing(){
  var c=WL.cmp;if(!c||!c.miss.length)return;
  var a=upsertGps(c.miss,true),b=upsertVisits(c.miss.map(function(x){return x._v;}));
  try{dirty();}catch(e){} renderNow();paintKpi();paintRecent();paintDays();
  markVerified(c.date,c.rows?c.rows.length:0);
  pill('✅ '+fd(c.date)+': GPS +'+a.added+', Tashrif +'+b.added+' — kun tekshirilgan deb belgilandi','ok',6000);compareDay(c.date);
}
var UZMON=['Yanvar','Fevral','Mart','Aprel','May','Iyun','Iyul','Avgust','Sentabr','Oktabr','Noyabr','Dekabr'];
function monList(){
  var set={};Object.keys(DB.gps||{}).forEach(function(k){if((DB.gps[k]||[]).length)set[k.slice(0,7)]=1;});Object.keys(DB.journal||{}).forEach(function(k){set[k.slice(0,7)]=1;});set[tkToday().slice(0,7)]=1;
  return Object.keys(set).sort().reverse();
}
function monLabel(ym){return UZMON[+ym.slice(5,7)-1]+' '+ym.slice(0,4);}
function dayJ(d){var j=DB.journal[d]||{},n=0;Object.keys(j).forEach(function(k){n+=(j[k]||[]).length;});return n;}
function paintMonth(){
  var box=$('wlMonBody');if(!box||typeof DB==='undefined'||!DB.meta)return;
  var sel=$('wlMonSel'),ym=sel.value||monList()[0],y=+ym.slice(0,4),mo=+ym.slice(5,7),n=new Date(y,mo,0).getDate(),today=tkToday(),vc={},rows=[],tot={g:0,v:0,j:0,u:0};
  try{vc=vCounts();}catch(e){}
  var WD=['Yak','Dush','Sesh','Chor','Pay','Jum','Shan'];
  for(var i=1;i<=n;i++){
    var d=ym+'-'+('0'+i).slice(-2);if(d>today)break;
    var g=0,gc=0,ds0=null;try{ds0=dayStat(d);g=scv(ds0,'mg');gc=ds0.mgC;}catch(e){}
    var vcc=vCity(),v=scv({visA:vc[d]||0,visC:vcc[d]||0},'vis'),j=dayJ(d);tot.g+=g;tot.v+=v;tot.j+=j;
    rows.push({d:d,g:g,c:gc,v:v,j:j,wd:WD[new Date(y,mo-1,i).getDay()]});
  }
  WL.mon={ym:ym,rows:rows};
  box.innerHTML='<div class="wl-kpi">'+[[tot.g,'GPS qatnov'],[tot.v,'tashrif'],[tot.j,'daftarga yozilgan'],['<span id="wlMonU">…</span>','yozilmagan']].map(function(x){return '<div class="wl-k"><b>'+x[0]+'</b><span>'+x[1]+'</span></div>';}).join('')+'</div><div class="wl-s">Raqam yoki qatorni bossangiz — o\'sha kun tuman va DXSH kesimida ochiladi.</div><div class="wl-tw"><table class="data wl-t"><thead><tr><th>Kun</th><th>GPS</th><th>A.sh.</th><th>Tashrif</th><th>Daftar</th><th>Yozilmagan</th></tr></thead><tbody>'+rows.map(function(r){return '<tr data-mday="'+r.d+'" class="wl-mrow"><td data-label="Kun"><b>'+fd(r.d).slice(0,5)+'</b> <span class="wl-s">'+r.wd+'</span></td><td data-label="GPS" data-mday="'+r.d+'">'+r.g+'</td><td data-label="A.sh." data-mday="'+r.d+'" class="wl-city">'+(r.c||0)+'</td><td data-label="Tashrif" data-mday="'+r.d+'">'+r.v+'</td><td data-label="Daftar" data-mday="'+r.d+'">'+r.j+'</td><td data-label="Yozilmagan" data-mday="'+r.d+'" id="wlMu'+r.d+'">'+'…'+'</td></tr>';}).join('')+'</tbody></table></div>';
  var idx=0,ut=0;WL.monRun=(WL.monRun||0)+1;var run=WL.monRun;
  (function step(){
    if(run!==WL.monRun)return;
    if(idx>=rows.length){var e=$('wlMonU');if(e)e.textContent=ut;return;}
    var r=rows[idx++],u=0;try{u=window.__pgUnwritten?window.__pgUnwritten(r.d).n:0;}catch(e){}
    r.u=u;ut+=u;var c=$('wlMu'+r.d);if(c){c.textContent=u;if(u>0)c.parentNode.classList.add('wl-bad');}
    var e2=$('wlMonU');if(e2)e2.textContent=ut;
    setTimeout(step,15);
  })();
}
function dayBreakdown(d){
  var d0=CUR.date,out={dists:{},unk:{g:0,dx:{}}},today=tkToday();
  try{
    CUR.date=d;var merged=mergedGpsForDay(d),jr=DB.journal[d]||{};
    var dx=function(o,k){return o.dx[k]=o.dx[k]||{g:0,j:0,u:0,gm:0,jm:0,um:0};};
    var m3f=function(){return 0;};try{m3f=svodM3Index();}catch(e){}
    var nm=function(pl,did){var mj=null;try{mj=mchjForPlate(pl,did);}catch(e){}return (mj&&mj.name)?mj.name:'DXSH aniqlanmadi';};
    (DB.districts||[]).forEach(function(dist){
      if(dist.active===false)return;
      var o={name:dist.name,g:0,j:0,u:0,gm:0,jm:0,um:0,nk:0,dx:{}};
      merged.forEach(function(r){if(distForGeo(r.geozone)!==dist.id)return;var mm=+m3f(r.plate)||0;o.g++;o.gm+=mm;if(!mm)o.nk++;var x=dx(o,nm(r.plate,dist.id));x.g++;x.gm+=mm;});
      (jr[dist.id]||[]).forEach(function(e){var mm=(+e.m3||0)||(+m3f(e.plate)||0);o.j++;o.jm+=mm;var x=dx(o,nm(e.plate,dist.id));x.j++;x.jm+=mm;});
      if(!/^andijon shahar/i.test(dist.name)){try{compareGlobal(merged,dist.id).forEach(function(r){if(r.status==='bad'){var c=(r.missingTimes&&r.missingTimes.length)?r.missingTimes.length:1,mm=c*(+m3f(r.plate)||0);o.u+=c;o.um+=mm;var x=dx(o,r.dxshName||'DXSH aniqlanmadi');x.u+=c;x.um+=mm;}});}catch(e){}}
      if(o.g||o.j||o.u)out.dists[dist.id]=o;
    });
    merged.forEach(function(r){if(!distForGeo(r.geozone)){out.unk.g++;}});
  }finally{CUR.date=d0;}
  return out;
}
function monDrill(d){
  var b=dayBreakdown(d),ids=Object.keys(b.dists).sort(function(a,c){return b.dists[c].g-b.dists[a].g;}),T={g:0,j:0,u:0,gm:0,jm:0,um:0,nk:0};
  ids.forEach(function(i){['g','j','u','gm','jm','um','nk'].forEach(function(k){T[k]+=b.dists[i][k]||0;});});
  var M=function(n){return '<small class="wl-m3">'+nf(Math.round(n||0))+' m³</small>';};
  var m=$('wlModal');if(m)m.remove();
  m=document.createElement('div');m.id='wlModal';m.className='wl-modal';
  var h='<div class="wl-mbox"><div class="wl-mh"><b>'+fd(d)+' — tuman va DXSH kesimida</b><span><button type="button" class="btn ghost sm" data-gday2="'+d+'">👁 GPS ro\'yxati</button> <button type="button" class="btn ghost sm" id="wlMClose">✕ Yopish</button></span></div><div class="wl-s">Jami: GPS <b>'+T.g+'</b> qatnov / <b>'+nf(Math.round(T.gm))+' m³</b> · daftar <b>'+T.j+'</b> / <b>'+nf(Math.round(T.jm))+' m³</b> · yozilmagan <b>'+T.u+'</b> / <b>'+nf(Math.round(T.um))+' m³</b>'+(b.unk.g?' · ❓ tumansiz GPS '+b.unk.g:'')+(T.nk?' · ⚠️ hajmi noma\'lum: '+T.nk+' ta GPS qatnov':'')+'. Tumanni bossangiz DXSH lar ochiladi (m³ texnikalar ro\'yxatidan).</div><div class="wl-tw" style="max-height:60vh"><table class="data wl-t"><thead><tr><th>Tuman / DXSH</th><th>GPS</th><th>Daftar</th><th>Yozilmagan</th></tr></thead><tbody>';
  ids.forEach(function(i){var o=b.dists[i];
    h+='<tr class="wl-dr" data-dtog="'+i+'"><td data-label="Tuman"><b>▸ '+E(o.name)+'</b></td><td data-label="GPS">'+o.g+M(o.gm)+'</td><td data-label="Daftar">'+o.j+M(o.jm)+'</td><td data-label="Yozilmagan"'+(o.u?' class="wl-badc"':'')+'>'+o.u+M(o.um)+'</td></tr>';
    Object.keys(o.dx).sort(function(a,c){return o.dx[c].g-o.dx[a].g;}).forEach(function(k){var x=o.dx[k];h+='<tr class="wl-ds" data-dpar="'+i+'" style="display:none"><td data-label="DXSH">&nbsp;&nbsp;• '+E(shortMchj(k))+'</td><td data-label="GPS">'+x.g+M(x.gm)+'</td><td data-label="Daftar">'+x.j+M(x.jm)+'</td><td data-label="Yozilmagan">'+x.u+M(x.um)+'</td></tr>';});
    h+='<tr class="wl-ds wl-dsum" data-dpar="'+i+'" style="display:none"><td data-label="Jami">&nbsp;&nbsp;<b>Σ '+E(o.name)+' — jami</b></td><td data-label="GPS"><b>'+o.g+'</b>'+M(o.gm)+'</td><td data-label="Daftar"><b>'+o.j+'</b>'+M(o.jm)+'</td><td data-label="Yozilmagan"><b>'+o.u+'</b>'+M(o.um)+'</td></tr>';
  });
  h+='<tr class="wl-tot"><td data-label="Tuman"><b>Σ JAMI</b></td><td data-label="GPS"><b>'+T.g+'</b>'+M(T.gm)+'</td><td data-label="Daftar"><b>'+T.j+'</b>'+M(T.jm)+'</td><td data-label="Yozilmagan"><b>'+T.u+'</b>'+M(T.um)+'</td></tr>';
  h+='</tbody></table></div></div>';
  m.innerHTML=h;document.body.appendChild(m);
  m.addEventListener('click',function(e){
    if((e.target.closest&&e.target.closest('#wlMClose'))||e.target===m){m.remove();return;}
    var g2=e.target.closest&&e.target.closest('[data-gday2]');if(g2){gpsDayModal(g2.dataset.gday2);return;}
    var tr=e.target.closest&&e.target.closest('[data-dtog]');
    if(tr){var id=tr.dataset.dtog,open=tr.classList.toggle('wl-open');[].forEach.call(m.querySelectorAll('[data-dpar="'+id+'"]'),function(x){x.style.display=open?'':'none';});tr.firstChild.firstChild.textContent=(open?'▾ ':'▸ ')+(b.dists[id].name);}
  });
}
function nf(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');}
function fixWs(ws){var r0=1e9,c0=1e9,r1=-1,c1=-1,k;for(k in ws){if(k.charAt(0)==='!')continue;var a=XLSX.utils.decode_cell(k);if(!isFinite(a.r))continue;if(a.r<r0)r0=a.r;if(a.c<c0)c0=a.c;if(a.r>r1)r1=a.r;if(a.c>c1)c1=a.c;}if(r1>=0)ws['!ref']=XLSX.utils.encode_range({s:{r:r0,c:c0},e:{r:r1,c:c1}});return ws;}
function saveBook(wb,fname){
  var out=XLSX.write(wb,{bookType:'xlsx',type:'array'}),url=URL.createObjectURL(new Blob([out],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})),a=document.createElement('a');
  a.href=url;a.download=fname;document.body.appendChild(a);a.click();setTimeout(function(){a.remove();},1500);
}
function colW(rows,max){var w=[];rows.slice(0,200).forEach(function(r){(r||[]).forEach(function(c,i){var l=String(c==null?'':c).length;if(!w[i]||l>w[i])w[i]=l;});});return w.map(function(x){return {wch:Math.min(max||44,Math.max(8,x+2))};});}
function syncDay(d,rows){
  var inDb={},inFile={},key=function(p,t,g){return vkey(p)+'|'+t+'|'+(g||'');};
  (DB.gps[d]||[]).forEach(function(r){inDb[key(r.plate,r.tin||'',r.geozone)]=1;});
  rows.forEach(function(r){inFile[key(r.plate,r.tin.time,r.geozone)]=1;});
  var extra=0;Object.keys(inDb).forEach(function(k){if(!inFile[k])extra++;});
  var a=upsertGps(rows,false),b=upsertVisits(rows.map(function(x){return x._v;}));
  return {g:a.added,gu:a.updated,v:b.added,vu:b.updated,extra:extra};
}
var pk=function(p){return String(p||'').replace(/\s+/g,'').toUpperCase();};
function cityId(){var l=DB.districts||[];for(var i=0;i<l.length;i++){if(/^andijon\s*(shahar|sh\b)/i.test(String(l[i].name||'')))return l[i].id;}return null;}
function scope(){var k=DB.meta&&DB.meta.wialonScope;return (k==='all'||k==='city')?k:'ours';}
function scopeName(){var k=scope();return k==='all'?'Hammasi':(k==='city'?'Faqat Andijon shahar':'Andijon shahrisiz');}
function scv(o,b){var k=scope();if(b==='veh')return k==='all'?o.vehA:(k==='city'?o.vehC:o.vehO);var a=o[b+'A']||0,c=o[b+'C']||0;return k==='all'?a:(k==='city'?c:a-c);}
function inScope(isCity){var k=scope();return k==='all'||(k==='city'?isCity:!isCity);}
function setScope(k){DB.meta.wialonScope=k;try{dirty();}catch(e){}scopeRepaint();}
function scopeRepaint(){
  try{paintKpi();paintRecent();paintDays();}catch(e){}
  try{if($('wlDMon')&&$('wlDMon').open)paintMonth();}catch(e){}
  try{arcRefresh();}catch(e){}
  try{if($('wlModal')&&WL.mhead)renderModal();}catch(e){}
}
function scopeBar(t,label){
  var k=scope();
  return '<div class="wl-scope">'+[['ours','🌾 Bizning tumanlar','Andijon shahrisiz',t.ours],['city','🏙 Andijon shahar','alohida · hali o\'tmagan',t.city],['all','Σ Hammasi','shahar bilan',t.all]].map(function(x){return '<button type="button" class="wl-sc'+(k===x[0]?' on':'')+'" data-scope="'+x[0]+'"><span>'+x[1]+'</span><b>'+nf(x[3])+'</b><small>'+x[2]+'</small>'+(t.eq?'<i class="wl-eq">'+t.eq[x[0]]+'</i>':'')+'</button>';}).join('')+'</div>'+(label?'<div class="wl-s wl-sclab">'+label+'</div>':'');
}
function vCity(){vCounts();return WL.vc.cc||{};}
function dayStat(d){
  var arr=DB.gps[d]||[],cid=cityId(),o={d:d,rawA:arr.length,rawC:0,mgA:0,mgC:0,pA:{},pC:{},pO:{}};
  arr.forEach(function(r){var di=distForGeo(r.geozone),k=pk(r.plate);o.pA[k]=1;if(cid&&di===cid){o.rawC++;o.pC[k]=1;}else o.pO[k]=1;});
  if(arr.length){var mg=[];try{mg=mergedGpsForDay(d);}catch(e){mg=arr;}mg.forEach(function(r){o.mgA++;if(cid&&distForGeo(r.geozone)===cid)o.mgC++;});}
  o.vehA=Object.keys(o.pA).length;o.vehC=Object.keys(o.pC).length;o.vehO=Object.keys(o.pO).length;
  return o;
}
function monSig(ym){var n=0,v=0,full=DB.meta.wialonFull||{};monthDays(ym).forEach(function(x){n+=(DB.gps[x]||[]).length;if(full[x]!==undefined)v++;});return n+'|'+v+'|'+vSig()+'|'+(window.nmSig?window.nmSig():'')+'|'+(DB.meta.gpsMergeGap==null?15:DB.meta.gpsMergeGap)+'|'+cityId();}
function monthStat(ym){
  WL.mstat=WL.mstat||{};var sg=monSig(ym),c=WL.mstat[ym];if(c&&c.sig===sg)return c;
  var days=monthDays(ym),full=DB.meta.wialonFull||{},VC=vCounts(),VCC=vCity(),s={ym:ym,n:days.length,rawA:0,rawC:0,mgA:0,mgC:0,visA:0,visC:0,gpsDays:0,ver:0,daily:[],sig:sg},pA={},pC={},pO={};
  days.forEach(function(d){
    var x=dayStat(d);x.visA=VC[d]||0;x.visC=VCC[d]||0;
    if(x.rawA){s.gpsDays++;Object.keys(x.pA).forEach(function(k){pA[k]=1;});Object.keys(x.pC).forEach(function(k){pC[k]=1;});Object.keys(x.pO).forEach(function(k){pO[k]=1;});}
    delete x.pA;delete x.pC;delete x.pO;
    s.rawA+=x.rawA;s.rawC+=x.rawC;s.mgA+=x.mgA;s.mgC+=x.mgC;s.visA+=x.visA;s.visC+=x.visC;if(full[d]!==undefined)s.ver++;
    x.raw=x.rawA;x.mg=x.mgA;x.vis=x.visA;s.daily.push(x);
  });
  s.vehA=Object.keys(pA).length;s.vehC=Object.keys(pC).length;s.vehO=Object.keys(pO).length;
  s.raw=s.rawA;s.merged=s.mgA;s.re=s.rawA-s.mgA;s.veh=s.vehA;s.vis=s.visA;
  WL.mstat[ym]=s;return s;
}
function xlsMonthDb(ym){
  if(typeof __libXlsx==='function'&&!__libXlsx()){pill('Excel kutubxonasi yuklanmadi','err',5000);return;}
  var st=monthStat(ym),full=DB.meta.wialonFull||{},wb=XLSX.utils.book_new(),nmC={},sumJ=0,cid=cityId();
  var A=[['Sana','GPS xom — bizniki','GPS xom — Andijon sh.','GPS xom — hammasi','Qayta kirish (hammasi)','Qatnov — bizniki','Qatnov — Andijon sh.','Qatnov — hammasi','Tashrif — bizniki','Tashrif — Andijon sh.','Daftarga yozilgan','Wialon bilan tekshirilgan']];
  st.daily.forEach(function(x){var j=dayJ(x.d);sumJ+=j;A.push([fd(x.d),x.rawA-x.rawC,x.rawC,x.rawA,x.rawA-x.mgA,x.mgA-x.mgC,x.mgC,x.mgA,x.visA-x.visC,x.visC,j,full[x.d]!==undefined?'Ha':'Yo\'q']);});
  A.push(['JAMI',st.rawA-st.rawC,st.rawC,st.rawA,st.rawA-st.mgA,st.mgA-st.mgC,st.mgC,st.mgA,st.visA-st.visC,st.visC,sumJ,'']);
  var Q=[['Sana','Mashina','Tuman','DXSH','Kirish','Chiqish','Geozona','Qayta kirish (signal)']],X=[['Sana','Mashina','Tuman','Kirish','Chiqish','Geozona']],T={};
  st.daily.forEach(function(x){
    (DB.gps[x.d]||[]).forEach(function(r){var di=distForGeo(r.geozone);X.push([fd(x.d),r.plate,di?distName(di):'',r.tin||'',r.tout||'',r.geozone||'']);});
    var mg=[];try{mg=mergedGpsForDay(x.d);}catch(e){}
    mg.forEach(function(r){var di=distForGeo(r.geozone),k=r.plate+'|'+di,nm=nmC[k];if(nm===undefined){try{var mj=mchjForPlate(r.plate,di||null);nm=(mj&&mj.name)?shortMchj(mj.name):'DXSH aniqlanmadi';}catch(e){nm='DXSH aniqlanmadi';}nmC[k]=nm;}
      var dn=di?distName(di):'Tumani aniqlanmagan';Q.push([fd(x.d),r.plate,dn,nm,r.tin||'',r.tout||'',r.geozone||'',(r._n||1)-1]);
      var tk=dn+'|'+nm,o=T[tk]=T[tk]||{d:dn,m:nm,n:0,p:{},city:!!(cid&&di===cid)};o.n++;o.p[r.plate]=1;});
  });
  var Tt=[['Tuman','DXSH','Qatnov','Mashina']];Object.keys(T).map(function(k){return T[k];}).sort(function(a,b){return a.d<b.d?-1:a.d>b.d?1:b.n-a.n;}).forEach(function(o){Tt.push([o.d,o.m,o.n,Object.keys(o.p).length]);});
  [['Kunlar',A],['Qatnovlar',Q],['GPS xom',X],['Tuman-DXSH',Tt]].forEach(function(p){var ws=XLSX.utils.aoa_to_sheet(p[1]);ws['!cols']=colW(p[1]);XLSX.utils.book_append_sheet(wb,ws,p[0]);});
  saveBook(wb,'Poligon_GPS_'+ym+'_baza.xlsx');pill('📊 '+monLabel(ym)+' Excel (bazadan) yuklandi','ok',5000);
}
function mergeBook(acc,order,buf){
  var wb=XLSX.read(buf,{type:'array',cellDates:true,nodim:true});
  wb.SheetNames.forEach(function(n){
    var ws=fixWs(wb.Sheets[n]),rows=XLSX.utils.sheet_to_json(ws,{header:1,raw:true,defval:''});
    if(!acc[n]){acc[n]=rows;order.push(n);return;}
    if(/^(content|statistics)$/i.test(n))return;
    var h=0;for(;h<Math.min(rows.length,12);h++){var cs=(rows[h]||[]).filter(function(x){return String(x).trim()!=='';});if(cs.length>=3)break;}
    acc[n]=acc[n].concat(rows.slice(h+1));
  });
}
async function zBook(zip){
  var P=new DOMParser(),wbx=P.parseFromString(await zip.file('xl/workbook.xml').async('string'),'application/xml'),relx=P.parseFromString(await zip.file('xl/_rels/workbook.xml.rels').async('string'),'application/xml'),rel={},sst=null,sheets=[];
  [].forEach.call(relx.getElementsByTagName('Relationship'),function(r){var tg=r.getAttribute('Target'),pth=tg.charAt(0)==='/'?tg.slice(1):'xl/'+tg.replace(/^\.\//,'');rel[r.getAttribute('Id')]=pth;if(/sharedStrings$/.test(r.getAttribute('Type')))sst=pth;});
  [].forEach.call(wbx.getElementsByTagName('sheet'),function(sh){var rid=sh.getAttribute('r:id')||sh.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id');sheets.push({name:sh.getAttribute('name'),path:rel[rid]});});
  return {sheets:sheets,sst:sst};
}
function mkStyleMap(bdoc,cdoc,SER){
  var NS='http://schemas.openxmlformats.org/spreadsheetml/2006/main',q=function(doc,t){return doc.getElementsByTagName(t)[0];},bRoot=bdoc.documentElement;
  var bN=q(bdoc,'numFmts'),cN=q(cdoc,'numFmts'),nmap={},bCodes={},maxId=163;
  if(bN)[].forEach.call(bN.getElementsByTagName('numFmt'),function(n){bCodes[n.getAttribute('formatCode')]=+n.getAttribute('numFmtId');maxId=Math.max(maxId,+n.getAttribute('numFmtId'));});
  if(cN)[].forEach.call(cN.getElementsByTagName('numFmt'),function(n){var id=+n.getAttribute('numFmtId'),code=n.getAttribute('formatCode');
    if(bCodes[code]!==undefined){nmap[id]=bCodes[code];}
    else{var nid=++maxId;bCodes[code]=nid;nmap[id]=nid;if(!bN){bN=bdoc.createElementNS(NS,'numFmts');bRoot.insertBefore(bN,bRoot.firstChild);}var nn=bdoc.importNode(n,true);nn.setAttribute('numFmtId',String(nid));bN.appendChild(nn);}});
  if(bN)bN.setAttribute('count',String(bN.getElementsByTagName('numFmt').length));
  var gm=function(tag){var bp=q(bdoc,tag),cp=q(cdoc,tag),map={},idx={};if(!bp||!cp)return map;
    [].slice.call(bp.children).forEach(function(e,i){var k=SER.serializeToString(e);if(idx[k]===undefined)idx[k]=i;});
    [].slice.call(cp.children).forEach(function(e,i){var k=SER.serializeToString(e);if(idx[k]!==undefined){map[i]=idx[k];}else{bp.appendChild(bdoc.importNode(e,true));idx[k]=bp.children.length-1;map[i]=idx[k];}});
    bp.setAttribute('count',String(bp.children.length));return map;};
  var fm=gm('fonts'),fl=gm('fills'),bd=gm('borders'),bx=q(bdoc,'cellXfs'),cx=q(cdoc,'cellXfs'),xm={},xi={};
  if(!bx||!cx) throw new Error('Uslub jadvali topilmadi');
  [].slice.call(bx.children).forEach(function(e,i){var k=SER.serializeToString(e);if(xi[k]===undefined)xi[k]=i;});
  [].slice.call(cx.children).forEach(function(e,i){
    var nn=bdoc.importNode(e,true),mp=function(att,m){if(nn.hasAttribute(att)){var v=+nn.getAttribute(att);nn.setAttribute(att,String(m[v]!==undefined?m[v]:0));}};
    mp('fontId',fm);mp('fillId',fl);mp('borderId',bd);
    if(nn.hasAttribute('numFmtId')){var nf=+nn.getAttribute('numFmtId');if(nf>=164&&nmap[nf]!==undefined)nn.setAttribute('numFmtId',String(nmap[nf]));}
    nn.setAttribute('xfId','0');
    var k=SER.serializeToString(nn);if(xi[k]!==undefined){xm[i]=xi[k];}else{bx.appendChild(nn);xi[k]=bx.children.length-1;xm[i]=xi[k];}
  });
  bx.setAttribute('count',String(bx.children.length));
  return function(sid){return xm[sid]!==undefined?xm[sid]:0;};
}
async function xlsxMergeZip(bufs,meta){
  if(typeof __libJsZip==='function'&&!__libJsZip()) throw new Error('JSZip yuklanmadi');
  if(bufs.length===1) return bufs[0];
  var P=new DOMParser(),SER=new XMLSerializer(),HDR='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  /* brauzer serializatori ba'zan o'zi ham <?xml ...?> e'lonini qo'shadi — Excel bunga chidamaydi: oldingisini olib tashlaymiz va natijani qat'iy tekshiramiz */
  var xmlOut=function(doc,nm){var t=SER.serializeToString(doc).replace(/^\uFEFF/,'').replace(/^\s*<\?xml[^?]*\?>\s*/,''),out=HDR+t,chk=P.parseFromString(out,'application/xml');if(chk.getElementsByTagName('parsererror').length)throw new Error('XML tuzilishi xato: '+nm);return out;};
  var base=await JSZip.loadAsync(bufs[0]),bb=await zBook(base),baseStyles=await base.file('xl/styles.xml').async('string'),bStylesDoc=null,stylesChanged=false;
  var sstDoc=null,sstRoot=null,siMap={},siCount=0,added=0;
  if(bb.sst){sstDoc=P.parseFromString(await base.file(bb.sst).async('string'),'application/xml');sstRoot=sstDoc.documentElement;[].forEach.call(sstRoot.getElementsByTagName('si'),function(si,i){siMap[SER.serializeToString(si)]=i;siCount=i+1;});}
  var skip=/^(content|statistics|оглавление|содержание|статистика)$/i,data={};
  for(var i=0;i<bb.sheets.length;i++){var sh=bb.sheets[i];if(skip.test(sh.name)||!sh.path)continue;
    var doc=P.parseFromString(await base.file(sh.path).async('string'),'application/xml'),sd=doc.getElementsByTagName('sheetData')[0],rs=sd.getElementsByTagName('row');
    data[sh.name]={doc:doc,sd:sd,last:rs.length?+rs[rs.length-1].getAttribute('r'):0,path:sh.path};}
  for(var k=1;k<bufs.length;k++){
    var z=await JSZip.loadAsync(bufs[k]),zb=await zBook(z),st=await z.file('xl/styles.xml').async('string');
    var smap=null;
    if(st!==baseStyles){if(!bStylesDoc)bStylesDoc=P.parseFromString(baseStyles,'application/xml');smap=mkStyleMap(bStylesDoc,P.parseFromString(st,'application/xml'),SER);stylesChanged=true;}
    var chunkSi=[];if(zb.sst){var cd=P.parseFromString(await z.file(zb.sst).async('string'),'application/xml');chunkSi=[].slice.call(cd.getElementsByTagName('si'));}
    for(var j=0;j<zb.sheets.length;j++){
      var s2=zb.sheets[j],B=data[s2.name];if(!B||!s2.path)continue;
      var cdoc=P.parseFromString(await z.file(s2.path).async('string'),'application/xml'),rows2=[].slice.call(cdoc.getElementsByTagName('sheetData')[0].getElementsByTagName('row')),hdr=0;
      for(var q=0;q<rows2.length&&q<15;q++){var cnt=0;[].forEach.call(rows2[q].getElementsByTagName('c'),function(c){if(c.getElementsByTagName('v').length||c.getElementsByTagName('is').length)cnt++;});if(cnt>=3){hdr=+rows2[q].getAttribute('r');break;}}
      rows2.forEach(function(row){
        var r=+row.getAttribute('r');if(r<=hdr)return;
        var nr=B.last+(r-hdr),nn=B.doc.importNode(row,true);nn.setAttribute('r',String(nr));
        if(smap&&nn.hasAttribute('s'))nn.setAttribute('s',String(smap(+nn.getAttribute('s'))));
        [].forEach.call(nn.getElementsByTagName('c'),function(c){
          c.setAttribute('r',c.getAttribute('r').replace(/\d+$/,String(nr)));
          if(smap){var s0=c.hasAttribute('s')?+c.getAttribute('s'):0,s1=smap(s0);if(c.hasAttribute('s')||s1!==0)c.setAttribute('s',String(s1));}
          if(c.getElementsByTagName('f').length) throw new Error('Formulali kataklar bor');
          if(c.getAttribute('t')==='s'){
            var v=c.getElementsByTagName('v')[0],src=chunkSi[+v.textContent];if(!src||!sstRoot) throw new Error('Matn jadvali topilmadi');
            var key=SER.serializeToString(src),idx=siMap[key];
            if(idx===undefined){idx=siCount++;sstRoot.appendChild(sstDoc.importNode(src,true));siMap[key]=idx;}
            v.textContent=String(idx);added++;
          }
        });
        B.sd.appendChild(nn);
      });
      var lr=B.sd.getElementsByTagName('row');B.last=+lr[lr.length-1].getAttribute('r');
    }
  }
  Object.keys(data).forEach(function(n){var B=data[n],dm=B.doc.getElementsByTagName('dimension')[0];
    if(dm){var rf=dm.getAttribute('ref')||'A1',m=rf.match(/^([A-Z]+)\d+(?::([A-Z]+)\d+)?$/);if(m)dm.setAttribute('ref',m[1]+'1:'+(m[2]||m[1])+B.last);}
    base.file(B.path,xmlOut(B.doc,B.path));});
  if(meta){
    var stSh=bb.sheets.filter(function(x){return /^(statistics|статистика)$/i.test(x.name);})[0];
    if(stSh&&stSh.path){
      var NSM='http://schemas.openxmlformats.org/spreadsheetml/2006/main',sdoc=P.parseFromString(await base.file(stSh.path).async('string'),'application/xml'),sis=sstRoot?[].map.call(sstRoot.getElementsByTagName('si'),function(si){return si.textContent;}):[];
      var txt=function(c){var t=c.getAttribute('t'),v=c.getElementsByTagName('v')[0];if(t==='s')return v?(sis[+v.textContent]||''):'';if(t==='inlineStr')return c.textContent;return v?v.textContent:'';};
      var setT=function(c,text){while(c.firstChild)c.removeChild(c.firstChild);c.setAttribute('t','inlineStr');var is=sdoc.createElementNS(NSM,'is'),tt=sdoc.createElementNS(NSM,'t');tt.textContent=text;is.appendChild(tt);c.appendChild(is);};
      [].forEach.call(sdoc.getElementsByTagName('row'),function(row){
        var cs=row.getElementsByTagName('c');if(cs.length<2)return;var lab=txt(cs[0]),nv=null;
        if(/начал|begin|start/i.test(lab)&&meta.from)nv=meta.from+' 00:00:00';
        else if(/оконч|end|finish/i.test(lab)&&meta.to)nv=meta.to+' 23:59:59';
        else if(/групп|group/i.test(lab)&&meta.groups)nv=meta.groups;
        if(nv)setT(cs[1],nv);
      });
      base.file(stSh.path,xmlOut(sdoc,stSh.path));
    }
  }
  if(stylesChanged)base.file('xl/styles.xml',xmlOut(bStylesDoc,'styles.xml'));
  if(sstDoc){var rt=sstDoc.documentElement;rt.setAttribute('uniqueCount',String(siCount));rt.setAttribute('count',String((+rt.getAttribute('count')||siCount)+added));base.file(bb.sst,xmlOut(sstDoc,'sharedStrings.xml'));}
  return await base.generateAsync({type:'arraybuffer',compression:'DEFLATE',compressionOptions:{level:6}});
}
function saveBuf(buf,fname){
  var url=URL.createObjectURL(new Blob([buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})),a=document.createElement('a');
  a.href=url;a.download=fname;document.body.appendChild(a);a.click();setTimeout(function(){a.remove();},1500);
}
async function saveExcelParts(bufs,fname,meta){
  var out=null,why='';
  try{out=await xlsxMergeZip(bufs,meta);}catch(e){why=String((e&&e.message)||e);try{console.warn('Excel birlashtirish:',e);}catch(x){}}
  if(out){saveBuf(out,fname);return {mode:'asl'};}
  var X={acc:{},order:[]};bufs.forEach(function(b){mergeBook(X.acc,X.order,b);});xlsBuild(X,fname);
  return {mode:'oddiy',why:why};
}
function xlsBuild(X,fname){
  var wb=XLSX.utils.book_new();
  X.order.forEach(function(n){var ws=XLSX.utils.aoa_to_sheet(X.acc[n]);ws['!cols']=colW(X.acc[n],48);XLSX.utils.book_append_sheet(wb,ws,n.slice(0,31));});
  saveBook(wb,fname);
}
async function xlsPartial(ym){
  var X=WL.xl;if(!X||X.ym!==ym||!X.bufs.length){pill('Yuklab olinadigan qism yo\'q','err',4000);return;}
  var dk=Object.keys(X.done).sort(),n=dk.length,r=await saveExcelParts(X.bufs,'Wialon_Poligon_'+ym+'_qisman_'+n+'kun.xlsx',{from:dk[0],to:dk[dk.length-1],groups:'Tanlangan guruhlar ('+savedGroups().length+' ta)'});
  pill('⬇️ '+n+' kunlik qisman fayl yuklandi'+(r.mode==='asl'?' (Wialon asl ko\'rinishida)':' (oddiy ko\'rinishda)'),'ok',6000);
}
/* ====== DXSH bo'yicha oylik Wialon Excel: har bir guruh (DXSH) uchun asl Wialon hisoboti alohida fayl (hammasi bo'lsa — ZIP) ====== */
function dxFileName(n,used){var b=String(n||'Guruh').replace(/[\\\/:*?"<>|\r\n\t]+/g,' ').replace(/\s+/g,' ').trim().slice(0,80)||'Guruh',k=b,i=2;while(used[k.toLowerCase()]){k=b+' ('+i+')';i++;}used[k.toLowerCase()]=1;return k;}
async function xlsMonthDxsh(ym,onlyId){
  var ids=savedGroups(),pg=$('wlArcProg');
  if(!ids.length){pill('Avval texnika guruhlarini belgilang','err',4000);return;}
  if(WL.busy){pill('Boshqa yangilanish ketmoqda, biroz kuting','err',4500);return;}
  if(typeof __libXlsx==='function'&&!__libXlsx()){pill('Excel kutubxonasi yuklanmadi','err',5000);return;}
  if(!WL.groups||!WL.groups.length){try{await test(true);}catch(e){}}
  var nm={};(WL.groups||[]).forEach(function(g){nm[g.id]=g.name;});
  var list=onlyId?[onlyId]:ids,days=monthDays(ym);if(!days.length)return;
  WL.busy=true;WL.cancel=false;
  var files=[],empty=[],fail=[],used={},t0=Date.now();
  try{
    for(var gi=0;gi<list.length&&!WL.cancel;gi++){
      var gid=list[gi],gname=nm[gid]||('Guruh '+gid),bufs=[],rows=0,todo=days.slice(),err=null;
      if(pg)pg.innerHTML='<div class="wl-s">⏳ '+(gi+1)+' / '+list.length+' — <b>'+E(gname)+'</b> · '+monLabel(ym)+' olinmoqda…</div><div class="wl-bar"><i style="width:'+Math.round(gi*100/list.length)+'%"></i></div><div class="wl-row"><button type="button" class="btn ghost sm" id="wlCancelBtn">⏹ To\'xtatish</button></div>';
      try{
        while(todo.length&&!WL.cancel){
          var span=[todo[0]];while(span.length<31&&todo[span.length]===addDays(todo[0],span.length))span.push(todo[span.length]);
          var parts=await adaptiveFetch(span,function(d0,n){return fetchRaw(d0,[gid],'poligon',n);});
          parts.forEach(function(q){bufs.push(q.buf);try{rows+=(parseXlsx(q.buf).rows||[]).length;}catch(e){}});
          todo=todo.slice(span.length);
        }
      }catch(e){err=e;}
      if(WL.cancel)break;
      if(err){fail.push(gname+' — '+String((err&&err.message)||err).slice(0,80));continue;}
      if(!rows){empty.push(gname);continue;}
      var base=dxFileName(gname,used),meta={from:days[0],to:days[days.length-1],groups:gname},out=null;
      if(bufs.length===1)out=bufs[0];else{try{out=await xlsxMergeZip(bufs,meta);}catch(e){out=null;}}
      if(out)files.push({name:base+'.xlsx',data:out,rows:rows});
      else bufs.forEach(function(b,i){files.push({name:base+' (qism '+(i+1)+').xlsx',data:b,rows:rows});});
    }
  }catch(e){fail.push(String((e&&e.message)||e));}
  WL.busy=false;
  if(!files.length){if(pg)pg.innerHTML=(WL.cancel?'<div class="wl-s">⏹ To\'xtatildi.</div>':'<div class="wl-warn">Fayl yo\'q: '+(empty.length?'bu oyda '+empty.length+' ta guruhda qatnov topilmadi. ':'')+'</div>')+(fail.length?'<div class="wl-err">❌ '+fail.map(E).join('<br>')+'</div>':'');return;}
  try{
    if(files.length===1){var f0=files[0];saveBuf(f0.data,f0.name);}
    else{
      if(typeof __libJsZip==='function'&&!__libJsZip())throw new Error('JSZip yuklanmadi');
      var z=new JSZip();files.forEach(function(f){z.file(f.name,f.data);});
      var blob=await z.generateAsync({type:'blob',compression:'STORE'}),url=URL.createObjectURL(blob),a=document.createElement('a');
      a.href=url;a.download='Wialon_DXSH_'+ym+'.zip';document.body.appendChild(a);a.click();setTimeout(function(){a.remove();},1500);
    }
  }catch(e){if(pg)pg.innerHTML='<div class="wl-err">❌ Faylni yuklab bo\'lmadi: '+E(e.message||e)+'</div>';return;}
  if(pg)pg.innerHTML='<div class="wl-ok">✅ '+monLabel(ym)+': '+files.length+' ta fayl yuklandi'+(files.length>1?' (ZIP ichida, har bir DXSH alohida)':'')+' · '+Math.round((Date.now()-t0)/1000)+' soniya.</div>'
    +(empty.length?'<div class="wl-s">Qatnov topilmagan guruhlar ('+empty.length+'): '+empty.map(E).join('; ')+'</div>':'')+(fail.length?'<div class="wl-err">❌ Olinmadi ('+fail.length+'): '+fail.map(E).join('<br>')+'<br>Qayta urinib ko\'ring.</div>':'');
}
window.__pgDxsh=function(ym,id){return xlsMonthDxsh(ym,id);};window.__pgWL=WL;
async function xlsMonthWialon(ym,resume){
  var ids=savedGroups(),pg=$('wlArcProg');
  if(!ids.length){pill('Avval texnika guruhlarini belgilang','err',4000);return;}
  if(WL.busy){pill('Boshqa yangilanish ketmoqda, biroz kuting','err',4500);return;}
  if(typeof __libXlsx==='function'&&!__libXlsx()){pill('Excel kutubxonasi yuklanmadi','err',5000);return;}
  var days=monthDays(ym);if(!days.length)return;
  if(!resume||!WL.xl||WL.xl.ym!==ym)WL.xl={ym:ym,bufs:[],done:{}};
  var X=WL.xl,todo=days.filter(function(d){return !X.done[d];}),CHmax=3,okRun=0,err=null,t0=Date.now();
  WL.busy=true;WL.cancel=false;
  try{
    while(todo.length&&!WL.cancel){
      var first=todo[0],cap=Math.min(CHmax,WL.xlN||2,capNow()),span=[first];
      while(span.length<cap&&todo[span.length]===addDays(first,span.length))span.push(todo[span.length]);
      var dn=days.length-todo.length;
      if(pg)pg.innerHTML='<div class="wl-s">⏳ Excel uchun '+fd(first)+(span.length>1?' — '+fd(span[span.length-1]):'')+' olinmoqda ('+(dn+1)+'–'+(dn+span.length)+' / '+days.length+'). Wialon hisobotni tayyorlayapti, bir kunga ~0,5–2 daqiqa ketishi mumkin.</div><div class="wl-bar"><i style="width:'+Math.round(dn*100/days.length)+'%"></i></div><button type="button" class="btn ghost sm" data-arccancel>⏹ To\'xtatish</button>';
      WL.spanN=0;
      var parts=await adaptiveFetch(span,function(d0,n){return fetchRaw(d0,ids,'poligon',n);});
      parts.forEach(function(p){X.bufs.push(p.buf);});
      span.forEach(function(d){X.done[d]=1;});todo=todo.slice(span.length);
      if(parts.length>1){WL.xlN=Math.max(1,WL.spanN||1);okRun=0;}else{okRun++;if(okRun>=3&&(WL.xlN||2)<CHmax){WL.xlN=(WL.xlN||2)+1;okRun=0;}}
    }
  }catch(e){err=isCancelErr(e)?null:e;}
  WL.busy=false;
  var nd=Object.keys(X.done).length,btns='<div class="wl-row"><button type="button" class="btn" data-xlresume="'+ym+'">▶️ Davom ettirish</button>'+(nd?'<button type="button" class="btn ghost" data-xlpart="'+ym+'">⬇️ Hozirgisini yuklab olish ('+nd+' kun)</button>':'')+'</div>';
  if(err){if(pg)pg.innerHTML='<div class="wl-err">❌ '+E(err.message||err)+'<br>Olingan '+nd+' / '+days.length+' kun saqlab turilibdi.</div>'+btns;return;}
  if(WL.cancel||todo.length){if(pg)pg.innerHTML='<div class="wl-s">⏹ To\'xtatildi: '+nd+' / '+days.length+' kun olindi.</div>'+btns;return;}
  if(pg)pg.innerHTML='<div class="wl-s">⏳ '+X.bufs.length+' ta Wialon fayli bitta Excelga birlashtirilmoqda…</div>';
  var rr;try{var dk2=Object.keys(X.done).sort();rr=await saveExcelParts(X.bufs,'Wialon_Poligon_'+ym+'.xlsx',{from:dk2[0],to:dk2[dk2.length-1],groups:'Tanlangan guruhlar ('+ids.length+' ta)'});}catch(e2){if(pg)pg.innerHTML='<div class="wl-err">❌ Fayllarni birlashtirib bo\'lmadi: '+E(e2.message||e2)+'<br>Olingan '+nd+' / '+days.length+' kun saqlab turilibdi.</div>'+btns;return;}
  if(pg)pg.innerHTML='<div class="wl-ok">✅ '+monLabel(ym)+': Excel fayli tayyor va yuklab olindi ('+Math.round((Date.now()-t0)/1000)+' soniya). '+(rr.mode==='asl'?'Wialon\'ning asl ko\'rinishi (shrift, ranglar, guruhlash, varaqlar) saqlandi.':'⚠️ Asl ko\'rinishni saqlab bo\'lmadi ('+E(rr.why||'')+') — ma\'lumotlar to\'liq, lekin oddiy uslubda.')+'</div>';
  WL.xl=null;
}
var RETRY_RE=/HTTP\s*5\d\d|\b52\d\b|\b50[234]\b|Aloqa|uzoq|vaqt|timeout|Failed to fetch|noto'g'ri/i;
function sleepMs(ms){return new Promise(function(r){setTimeout(r,ms);});}
function cancelJob(){
  WL.cancel=true;try{if(WL.ctl)WL.ctl.abort();}catch(e){}
  var pg=$('wlArcProg');if(pg&&!/To'xtatilmoqda/.test(pg.innerHTML))pg.insertAdjacentHTML('afterbegin','<div class="wl-s">⏹ To\'xtatilmoqda…</div>');
  var st=$('wlArcProbeSt');if(st)st.textContent='⏹ To\'xtatilmoqda…';
}
function capNow(){return (WL.spanCap&&Date.now()-WL.spanCapAt<1800000)?WL.spanCap:99;}
function isCancelErr(e){return !!WL.cancel||/^To'xtatildi/.test(String((e&&e.message)||e));}
async function adaptiveFetch(days,fn){
  if(WL.cancel)throw new Error('To\'xtatildi');
  try{return [await fn(days[0],days.length)];}
  catch(e){
    var msg=String((e&&e.message)||e);
    if(isCancelErr(e))throw e;
    if(!RETRY_RE.test(msg))throw e;
    if(days.length>1){var h=Math.ceil(days.length/2);WL.spanN=h;WL.spanCap=h;WL.spanCapAt=Date.now();var a=await adaptiveFetch(days.slice(0,h),fn),b=await adaptiveFetch(days.slice(h),fn);return a.concat(b);}
    for(var k=1;k<=2;k++){
      await sleepMs((window.__pgRetryMs!=null?window.__pgRetryMs:4000)*k);if(WL.cancel)throw new Error('To\'xtatildi');
      try{return [await fn(days[0],1)];}catch(e2){if(isCancelErr(e2)||!RETRY_RE.test(String((e2&&e2.message)||e2)))throw e2;}
    }
    throw e;
  }
}
function addDays(d,n){var p=d.split('-').map(Number);return new Date(Date.UTC(p[0],p[1]-1,p[2]+n)).toISOString().slice(0,10);}
function monthDays(ym){var y=+ym.slice(0,4),m=+ym.slice(5,7),n=new Date(y,m,0).getDate(),out=[],t=tkToday();for(var i=1;i<=n;i++){var d=ym+'-'+('0'+i).slice(-2);if(d<=t)out.push(d);}return out;}
function dlExcel(d,n){
  var ids=savedGroups();if(!ids.length){pill('Avval texnika guruhlarini belgilang','err',4000);return;}
  pill('⏳ '+fd(d)+' Wialon Excel fayli tayyorlanmoqda…','',120000);
  var days0=[];for(var q0=0;q0<(n||1);q0++)days0.push(addDays(d,q0));
  adaptiveFetch(days0,function(d0,k){return fetchRaw(d0,ids,'poligon',k);}).then(function(parts){
    var raw=(parts.length===1)?parts[0]:{buf:null,parts:parts};
    var fname='Wialon_Poligon_'+d+(n>1?'_'+n+'kun':'')+'.xlsx';
    if(raw.buf){var url=URL.createObjectURL(new Blob([raw.buf],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})),a=document.createElement('a');a.href=url;a.download=fname;document.body.appendChild(a);a.click();setTimeout(function(){a.remove();},1500);}
    else{saveExcelParts(raw.parts.map(function(p){return p.buf;}),fname,{from:d,to:days0[days0.length-1],groups:'Tanlangan guruhlar ('+ids.length+' ta)'});}
    pill('⬇️ Excel yuklandi: '+fname,'ok',5000);
  }).catch(function(e){pill(isCancelErr(e)?'⏹ To\'xtatildi':'❌ '+(e.message||e),'err',9000);});
}
async function cmpExcelFile(file){
  var out=$('wlArcFileOut');if(!out||!file)return;
  WL.xlfFile=file;
  out.innerHTML='<div class="wl-s">⏳ «'+E(file.name)+'» o\'qilmoqda… (katta fayl bo\'lsa bir necha soniya)</div>';
  try{
    if(typeof __libXlsx==='function'&&!__libXlsx())throw new Error('Excel kutubxonasi yuklanmadi');
    var buf=await file.arrayBuffer(),res=parseXlsx(buf),by={},cid=cityId();
    res.rows.forEach(function(r){(by[r.tin.date]=by[r.tin.date]||[]).push(r);});
    var days=Object.keys(by).sort();if(!days.length)throw new Error('Faylda GPS qatnov qatorlari topilmadi («Полигон» varag\'i kerak)');
    WL.xlf={by:by,days:days};
    var key=function(p,t,g){return vkey(p)+'|'+t+'|'+(g||'');},T={fo:0,fc:0,dO:0,dc:0,miss:0,extra:0,dup:0},rh=[];
    days.forEach(function(d){
      var fr=by[d],fc=0,dbA=DB.gps[d]||[],dc=0,inDb={},inFile={},miss=0,extra=0;
      fr.forEach(function(r){if(cid&&distForGeo(r.geozone)===cid)fc++;inFile[key(r.plate,r.tin.time,r.geozone)]=1;});
      dbA.forEach(function(r){if(cid&&distForGeo(r.geozone)===cid)dc++;inDb[key(r.plate,r.tin||'',r.geozone)]=1;});
      Object.keys(inFile).forEach(function(k){if(!inDb[k])miss++;});Object.keys(inDb).forEach(function(k){if(!inFile[k])extra++;});
      var dupD=fr.length-Object.keys(inFile).length;T.dup+=dupD;
      T.fo+=fr.length-fc;T.fc+=fc;T.dO+=dbA.length-dc;T.dc+=dc;T.miss+=miss;T.extra+=extra;
      rh.push('<tr'+((miss||extra)?' class="wl-bad"':'')+'><td data-label="Sana">'+fd(d)+'</td><td data-label="Excelda">'+(fr.length-fc)+'</td><td data-label="Excelda A.sh." class="wl-city">'+fc+'</td><td data-label="Dasturda">'+(dbA.length-dc)+'</td><td data-label="Dasturda A.sh." class="wl-city">'+dc+'</td><td data-label="Takror">'+(dupD||'')+'</td><td data-label="Yetishmaydi">'+(miss||'')+'</td><td data-label="Ortiqcha">'+(extra||'')+'</td><td data-label="Holati">'+((!miss&&!extra)?(dupD?'✅ bir xil (Excelda '+dupD+' takror)':'✅ bir xil'):(miss&&!extra?'⚠️ dasturda kam':(extra&&!miss?'⚠️ dasturda ortiqcha':'⚠️ farq bor')))+'</td></tr>');
    });
    var st0=res.stats||{},geoRows=(st0.withTime||0)-(st0.parent||0)-(st0.ign||0),L0=st0.lists||{};
    var pr=' · jamlovchi «-----» qatorlar '+(st0.parent||0)+' ta (har bir mashinaning jami qatori) hisobga olinmadi';
    out.innerHTML='<div class="wl-ok">📂 '+E(file.name)+' — '+fd(days[0])+' … '+fd(days[days.length-1])+' ('+days.length+' kun)</div>'
      +'<div class="wl-kpi wl-kpi6">'+[[nf(T.fo+T.fc),'Excelda GPS qatorlari',''],[nf(T.dup),'shundan takror (bir xil qator ikki marta; dasturda bitta sanaladi)',T.dup?'minus':''],[nf(T.fo+T.fc-T.dup),'takrorsiz noyob qatorlar','ok'],[nf(T.dO+T.dc),'Dasturda (shu kunlarda)',''],[nf(T.miss),'dasturda yetishmaydi',T.miss?'minus':'ok'],[nf(T.extra),'dasturda ortiqcha','']].map(function(x){return '<div class="wl-k '+x[2]+'"><b>'+x[0]+'</b><span>'+x[1]+'</span></div>';}).join('')+'</div>'
      +'<div class="wl-s">Faylda geozonali qator: <b>'+nf(geoRows)+'</b>; shundan <b>'+nf((st0.tex||0)+(st0.noPlate||0))+'</b> tasi qatnov emas — poligon texnikasi (traktor, buldozer…) '+(st0.tex||0)+' ta, davlat raqami aniqlanmagan '+(st0.noPlate||0)+' ta — dasturga olinmaydi; qolgan <b>'+nf(st0.kept||0)+'</b> tasi GPS qatnov signali'+pr+'.</div>'
      +(((L0.tex&&L0.tex.length)||(L0.noPlate&&L0.noPlate.length)||(L0.dup&&L0.dup.length)||(L0.clash&&L0.clash.length))?'<details class="wl-det"><summary>Qaysi qatorlar alohida sanalmadi? (takror '+(st0.dup||0)+', texnika '+(st0.tex||0)+', raqamsiz '+(st0.noPlate||0)+')</summary><div class="wl-s">'+(L0.dup||[]).map(function(x){return '🔁 takror: '+x;}).concat((L0.clash||[]).map(function(x){return '🔢 raqami bir xil: '+x;}),(L0.tex||[]).map(function(x){return '🚜 texnika: '+x;}),(L0.noPlate||[]).map(function(x){return '❓ raqamsiz: '+x;})).slice(0,60).map(E).join('<br>')+'</div></details>':'')
      +'<div class="wl-row">'+(T.miss?'<button type="button" class="btn" id="wlXlfAdd">➕ Yetishmaganini qo\'shish ('+T.miss+')</button>':'<span class="wl-ok">✅ Dasturda Excel\'dagi hamma qator bor.</span>')+((T.miss||T.extra)?'<button type="button" class="btn ghost" id="wlXlfEq">🔁 Shu Excel bo\'yicha tenglashtirish (o\'chirib yozadi)</button>':'')+'</div>'
      +'<div class="wl-tw" style="max-height:420px"><table class="data wl-t"><thead><tr><th>Sana</th><th>Excelda</th><th>A.sh.</th><th>Dasturda</th><th>A.sh.</th><th>Takror</th><th>Yetishmaydi</th><th>Ortiqcha</th><th>Holati</th></tr></thead><tbody>'+rh.join('')+'</tbody></table></div>';
  }catch(e){out.innerHTML='<div class="wl-err">❌ '+E(e.message||e)+'</div>';}
}
function xlfApply(replace){
  var X=WL.xlf,m=DB.meta;if(!X)return;
  if(replace){if(!confirm('Fayldagi '+X.days.length+' kunning GPS va Tashriflari o\'chirilib, shu Excel bo\'yicha qaytadan yoziladi.\nDavom etasizmi? («Ortga qaytariş» nusxasi olinadi.)'))return;try{snap('Wialon Excel bo\'yicha tenglashtirildi');}catch(e){}}
  m.wialonFull=m.wialonFull||{};m.wialonPulled=m.wialonPulled||{};var g=0,v=0;
  X.days.forEach(function(d){var rows=X.by[d];
    if(replace){var rr=replaceDayRows(d,rows,true);g+=rr.a.added;v+=rr.b.added;}
    else{var a=upsertGps(rows,false),b=upsertVisits(rows.map(function(x){return x._v;}));g+=a.added;v+=b.added;}
    m.wialonFull[d]=rows.length;m.wialonPulled[d]=Date.now();});
  bustMerged();try{dirty();}catch(e){}renderNow();
  pill('✅ Excel bo\'yicha: GPS +'+g+', Tashrif +'+v+' ('+X.days.length+' kun tekshirilgan deb belgilandi)','ok',7000);
  paintKpi();paintDays();arcRefresh();if(WL.xlfFile)cmpExcelFile(WL.xlfFile);
}
function gpsVisDiag(ym){
  var out=$('wlArcDiagOut');if(!out)return;
  var days=monthDays(ym),cid=cityId(),gk=function(p,t,g){return vkey(p)+'|'+t+'|'+geoNorm(g||'');};
  var vByDay={};
  Object.keys(DB.visits||{}).forEach(function(id){(DB.visits[id]||[]).forEach(function(q){var d=q&&q.tin&&q.tin.date;if(d&&d.slice(0,7)===ym)(vByDay[d]=vByDay[d]||[]).push({q:q,id:id});});});
  var T={g:0,v:0,vu:0,dup:0,onlyV:0,onlyG:0,unas:0},rows=[],exV=[],exG=[],gapG=(DB.meta.gpsMergeGap!=null?DB.meta.gpsMergeGap:15),gapV='?';
  try{gapV=visitGapMinutes();}catch(e){}
  days.forEach(function(d){
    var g=DB.gps[d]||[],v=vByDay[d]||[],gset={},vset={},dup=0,onlyV=0,onlyG=0,unas=0;
    g.forEach(function(r){gset[gk(r.plate,r.tin||'',r.geozone)]=r;});
    v.forEach(function(x){var k=gk(x.q.plate,x.q.tin.time||'',x.q.geozone);if(vset[k])dup++;else vset[k]=x;});
    Object.keys(vset).forEach(function(k){if(!gset[k]){onlyV++;if(exV.length<12)exV.push(fd(d)+' · '+x2(vset[k].q));}});
    Object.keys(gset).forEach(function(k){if(!vset[k]){onlyG++;var r=gset[k];if(!distForGeo(r.geozone))unas++;if(exG.length<12)exG.push(fd(d)+' · '+r.plate+' '+(r.tin||'')+' · '+String(r.geozone||'').slice(0,34));}});
    T.g+=g.length;T.v+=v.length;T.vu+=Object.keys(vset).length;T.dup+=dup;T.onlyV+=onlyV;T.onlyG+=onlyG;T.unas+=unas;
    if(g.length||v.length)rows.push('<tr'+((dup||onlyV||onlyG||g.length!==v.length)?' class="wl-bad"':'')+'><td data-label="Sana">'+fd(d)+'</td><td data-label="GPS">'+g.length+'</td><td data-label="Tashrif">'+v.length+'</td><td data-label="Takror">'+(dup||'')+'</td><td data-label="Faqat tashrifda">'+(onlyV||'')+'</td><td data-label="Faqat GPSda">'+(onlyG||'')+'</td><td data-label="Tumansiz">'+(unas||'')+'</td></tr>');
  });
  function x2(q){return E(q.plate)+' '+E(q.tin.time||'')+' · '+E(String(q.geozone||'').slice(0,34));}
  var why=[];
  if(T.dup)why.push('🔁 <b>'+nf(T.dup)+'</b> ta tashrif <b>takrorlangan</b> (bir xil mashina, vaqt va geozona ikki marta yozilgan — odatda bir xil Excel ikki marta yuklanganda yoki mashina raqami ikki xil yozilganda).');
  if(T.onlyV)why.push('📥 <b>'+nf(T.onlyV)+'</b> ta tashrif <b>GPSda yo\'q</b> (eski qo\'lda yuklangan yoki boshqa vaqt/geozona bilan yozilgan; Wialon\'da bunday qator yo\'q).');
  if(T.onlyG)why.push('📤 <b>'+nf(T.onlyG)+'</b> ta GPS qatori <b>tashrifda yo\'q</b>'+(T.unas?' (shundan '+nf(T.unas)+' tasi tumani aniqlanmagan geozona)':'')+'.');
  if(!why.length)why.push('✅ GPS va Tashrif bir xil: farq yo\'q.');
  out.innerHTML='<div class="wl-ok">🔬 '+monLabel(ym)+' — GPS va Tashrif farqi</div><div class="wl-kpi wl-kpi6">'+[[nf(T.g),'GPS yozuvlari (xom, shahar bilan)',''],[nf(T.v),'Tashrif yozuvlari (shahar bilan)',T.v!==T.g?'minus':'ok'],[nf(T.dup),'takror tashriflar',T.dup?'minus':''],[nf(T.onlyV),'faqat tashrifda',T.onlyV?'minus':''],[nf(T.onlyG),'faqat GPSda',T.onlyG?'minus':''],[gapG+' / '+gapV,'qayta kirish oralig\'i (GPS / Tashrif, daq.)','']].map(function(x){return '<div class="wl-k '+x[2]+'"><b>'+x[0]+'</b><span>'+x[1]+'</span></div>';}).join('')+'</div>'
    +'<div class="wl-s">'+why.join('<br>')+'</div>'
    +'<div class="wl-s">ℹ️ <b>Qayta kirishlar</b> ikki bo\'limda <b>turli oraliq</b> bilan hisoblanadi: GPS bo\'limida '+gapG+' daqiqa, «Tashriflar hisoboti»da '+gapV+' daqiqa. Shuning uchun «hisobga olingan» sonlar ham farq qiladi.</div>'
    +'<div class="wl-row">'+(T.dup?'<button type="button" class="btn" id="wlDiagDedup">🧹 Takror tashriflarni olib tashlash ('+nf(T.dup)+')</button>':'')+((T.onlyV||T.onlyG)?'<button type="button" class="btn ghost" id="wlDiagFix">♻️ Oyni Wialon bo\'yicha tenglashtirish (GPS va Tashrif birdek bo\'ladi)</button>':'')+'</div>'
    +(exV.length?'<details class="wl-det"><summary>Faqat tashrifda bor — namunalar</summary><div class="wl-s">'+exV.join('<br>')+'</div></details>':'')
    +(exG.length?'<details class="wl-det"><summary>Faqat GPSda bor — namunalar</summary><div class="wl-s">'+exG.map(E).join('<br>')+'</div></details>':'')
    +'<div class="wl-tw" style="max-height:340px"><table class="data wl-t"><thead><tr><th>Sana</th><th>GPS</th><th>Tashrif</th><th>Takror</th><th>Faqat tashrifda</th><th>Faqat GPSda</th><th>Tumansiz</th></tr></thead><tbody>'+rows.join('')+'<tr class="wl-tot"><td data-label="Sana"><b>JAMI</b></td><td data-label="GPS"><b>'+nf(T.g)+'</b></td><td data-label="Tashrif"><b>'+nf(T.v)+'</b></td><td data-label="Takror"><b>'+nf(T.dup)+'</b></td><td data-label="Faqat tashrifda"><b>'+nf(T.onlyV)+'</b></td><td data-label="Faqat GPSda"><b>'+nf(T.onlyG)+'</b></td><td data-label="Tumansiz"><b>'+nf(T.unas)+'</b></td></tr></tbody></table></div>';
  WL.diagYm=ym;
}

/* ===== TASHRIF TAKRORLARI VA GPS↔TASHRIF TENGLASHTIRISH (tumandan mustaqil) ===== */
function vKey(q){return vkey(q.plate)+'|'+q.tin.date+'|'+q.tin.time;}
function vFill(into,from){['toutStr','duration','probeg','grouping'].forEach(function(f){var a=into[f],b=from[f];if((a==null||a===''||/^[-–—\s]+$/.test(String(a)))&&b!=null&&b!==''&&!/^[-–—\s]+$/.test(String(b)))into[f]=b;});}
function actIds(){var o={};try{activeDistricts().forEach(function(d){o[d.id]=1;});}catch(e){}return o;}
function visitsClean(o){
  o=o||{};var dates=o.dates||null,ym=o.ym||null,act=actIds();
  var inScope=function(d){if(!d)return false;if(dates&&!dates[d])return false;if(ym&&d.slice(0,7)!==ym)return false;return true;};
  var keep={},order=[],st={before:0,after:0,dup:0,moved:0,byMonth:{}};
  Object.keys(DB.visits||{}).forEach(function(id){(DB.visits[id]||[]).forEach(function(q){
    st.before++;
    if(!q||!q.tin||!inScope(q.tin.date)){order.push({id:id,q:q,fixed:true});return;}
    var k=vKey(q),rec=keep[k];
    if(!rec){var tg=null;try{tg=visitResolveDistrict(q);}catch(e){}
      rec={id:id,q:q,tg:tg,fixed:false};keep[k]=rec;order.push(rec);return;}
    st.dup++;var mo=q.tin.date.slice(0,7);st.byMonth[mo]=(st.byMonth[mo]||0)+1;
    if(!act[rec.id]&&act[id]){vFill(q,rec.q);rec.id=id;rec.q=q;}else vFill(rec.q,q);
  });});
  var nv={};
  order.forEach(function(r){
    var id=r.id;
    if(!r.fixed&&!act[id]&&r.tg&&r.tg!==id){id=r.tg;st.moved++;}
    (nv[id]=nv[id]||[]).push(r.q);st.after++;
  });
  if(!o.dry){DB.visits=nv;try{invalidateVisitCache();}catch(e){}try{bustMerged();}catch(e){}WL.vix=null;}
  return st;
}
function durStr(a,b){try{var f=function(x){var m=String(x||'').match(/(\d+):(\d+):?(\d+)?/);return m?(+m[1])*3600+(+m[2])*60+(+m[3]||0):null;};var x=f(a),y=f(b);if(x==null||y==null)return '';var s=y-x;if(s<0)s+=86400;return Math.floor(s/3600)+':'+('0'+Math.floor(s%3600/60)).slice(-2)+':'+('0'+s%60).slice(-2);}catch(e){return '';}}
function reconcileDates(dates,dry){
  var set={},st={addV:0,addG:0,unas:0};dates.forEach(function(d){set[d]=1;});
  var vBy={};Object.keys(DB.visits||{}).forEach(function(id){(DB.visits[id]||[]).forEach(function(q){if(q&&q.tin&&set[q.tin.date])(vBy[q.tin.date]=vBy[q.tin.date]||{})[vKey(q)]=q;});});
  dates.forEach(function(d){
    var g=DB.gps[d]||[],gk={},vk=vBy[d]||{};
    g.forEach(function(r){var k=vkey(r.plate)+'|'+d+'|'+(r.tin||'');gk[k]=1;
      if(!vk[k]){var v={plate:r.plate,grouping:'',tin:{date:d,time:r.tin||''},toutStr:r.tout||'',geozone:r.geozone||'',duration:durStr(r.tin,r.tout),probeg:''},did=null;
        try{did=visitResolveDistrict(v);}catch(e){}
        if(!did){st.unas++;return;}
        if(!dry)(DB.visits[did]=DB.visits[did]||[]).push(v);
        vk[k]=v;st.addV++;}});
    Object.keys(vk).forEach(function(k){var q=vk[k];if(gk[k])return;
      if(!dry){(DB.gps[d]=DB.gps[d]||[]).push({plate:q.plate,tin:q.tin.time||'',tout:q.toutStr||'',geozone:q.geozone||''});}
      st.addG++;});
  });
  if(!dry&&(st.addV||st.addG)){try{invalidateVisitCache();}catch(e){}try{bustMerged();}catch(e){}WL.vix=null;}
  return st;
}
function allDates(){var s={};Object.keys(DB.gps||{}).forEach(function(d){if((DB.gps[d]||[]).length)s[d]=1;});Object.keys(DB.visits||{}).forEach(function(id){(DB.visits[id]||[]).forEach(function(q){if(q&&q.tin&&q.tin.date)s[q.tin.date]=1;});});return Object.keys(s).sort();}
function cleanModal(){
  var old=$('wlCleanM');if(old)old.remove();
  var all=allDates(),c=visitsClean({dry:true}),r=reconcileDates(all,true);
  var mo=Object.keys(c.byMonth).sort().map(function(m){return monLabel(m)+': '+nf(c.byMonth[m]);}).join(' · ')||'—';
  var m=document.createElement('div');m.id='wlCleanM';m.className='wl-modal';
  m.innerHTML='<div class="wl-mbox"><div class="wl-mh"><b>🧹 Takrorlarni tozalash va GPS ↔ Tashrif tenglashtirish</b><button type="button" class="btn ghost sm" id="wlCleanX">✕ Yopish</button></div>'
   +'<div class="wl-s">Tashriflar hozir: <b>'+nf(c.before)+'</b> → tozalangandan keyin: <b>'+nf(c.after)+'</b></div>'
   +'<div class="wl-s">🔁 Takror tashriflar (bir xil mashina + sana + vaqt, tuman kodidan qat\'i nazar): <b>'+nf(c.dup)+'</b>'+(c.dup?'<br><small>Oylar bo\'yicha: '+mo+'</small>':'')+'</div>'
   +'<div class="wl-s">📦 Eski tuman kodidan yangisiga ko\'chiriladi: <b>'+nf(c.moved)+'</b></div>'
   +'<div class="wl-s">🔗 GPS da bor, tashrifda yo\'q: <b>'+nf(r.addV)+'</b> (tashrifga qo\'shiladi) · tashrifda bor, GPS da yo\'q: <b>'+nf(r.addG)+'</b> (GPS ga qo\'shiladi)'+(r.unas?'<br><small>'+nf(r.unas)+' ta GPS qatorining geozonasi tumanga bog\'lanmagan — ular tashrifga qo\'shilmaydi.</small>':'')+'</div>'
   +'<div class="wl-s">Hech narsa <b>o\'chib ketmaydi</b>, faqat bir xil qatorlarning bittasi qoladi. «Ortga qaytariş» tugmasi bilan qaytarish mumkin.</div>'
   +'<div class="wl-row"><button type="button" class="btn" id="wlCleanGo">✅ Tozalash va tenglashtirish</button></div><div id="wlCleanOut" class="wl-s"></div></div>';
  document.body.appendChild(m);
  $('wlCleanX').onclick=function(){m.remove();};
  $('wlCleanGo').onclick=function(){
    this.disabled=true;try{snap('Tashrif takrorlari tozalandi va GPS↔Tashrif tenglashtirildi');}catch(e){}
    var c2=visitsClean({}),r2=reconcileDates(allDates(),false);
    try{dirty();}catch(e){} try{renderNow();}catch(e){} try{arcRefresh();}catch(e){}
    $('wlCleanOut').innerHTML='✅ Tayyor: takror '+nf(c2.dup)+' ta olib tashlandi, '+nf(c2.moved)+' ta ko\'chirildi, tashrifga +'+nf(r2.addV)+', GPS ga +'+nf(r2.addG)+' qo\'shildi. Endi bulutga saqlanmoqda («Saqlandi» yozuvini kuting).';
    pill('🧹 Takror '+nf(c2.dup)+' · tashrif +'+nf(r2.addV)+' · GPS +'+nf(r2.addG),'ok',7000);
  };
}
function dedupVisits(ym){
  if(!confirm(monLabel(ym)+': bir xil (mashina + sana + vaqt) takror tashriflar tuman kodidan qat\'i nazar olib tashlanadi (bittasi qoladi) va GPS ↔ Tashrif tenglashtiriladi.\nDavom etasizmi? («Ortga qaytariş» bilan qaytarish mumkin.)'))return;
  try{snap('Tashrif takrorlari olib tashlandi: '+monLabel(ym));}catch(e){}
  var c=visitsClean({ym:ym}),r=reconcileDates(monthDays(ym),false);
  try{dirty();}catch(e){}renderNow();
  pill('🧹 '+c.dup+' ta takror olib tashlandi, '+c.moved+' ta ko\'chirildi, tashrif +'+r.addV+', GPS +'+r.addG,'ok',7000);paintKpi();arcRefresh();gpsVisDiag(ym);
}
function dbFirstGps(){var ks=Object.keys(DB.gps||{}).filter(function(k){return (DB.gps[k]||[]).length;}).sort();return ks.length?ks[0]:null;}
function arcInfo(){
  var el=$('wlArcInfo');if(!el)return;var f=dbFirstGps(),cnt=Object.keys(DB.gps||{}).filter(function(k){return (DB.gps[k]||[]).length;}).length,m=DB.meta,pr=m.wialonProbe||{},ks=Object.keys(pr).filter(function(k){return pr[k]>0;}).sort();
  el.innerHTML='Dasturda GPS: <b>'+(f?fd(f):'yo\'q')+'</b> dan beri, jami <b>'+cnt+'</b> kun. '+(ks.length?'Wialon\'da topilgan eng eski oy: <b>'+monLabel(ks[0])+'</b>. ':'Wialon\'da eng eski ma\'lumotni «🔎» tugmasi bilan topasiz. ')+'Yilni tanlang → oyni tanlang → kunlarni oling.';
}
function arcFillStats(){
  var q=[],t=tkToday(),y=WL.arcY;if(!y)return;
  for(var m=1;m<=12;m++){var ym=y+'-'+('0'+m).slice(-2);if(ym>t.slice(0,7))break;var c=WL.mstat&&WL.mstat[ym];if(!c||c.sig!==monSig(ym))q.push(ym);}
  WL.arcTok=(WL.arcTok||0)+1;var tok=WL.arcTok;
  (function step(){
    if(tok!==WL.arcTok||!q.length)return;
    var ym=q.shift(),s0=monthStat(ym),el=document.querySelector('[data-mst="'+ym+'"]');
    if(el)el.innerHTML=cardNums(s0.rawA,s0);
    setTimeout(step,25);
  })();
}
function cardNums(rawAll,st){
  if(!rawAll) return '<em>—</em><small>ma\'lumot yo\'q</small>';
  if(!st) return '<em>'+nf(rawAll)+'</em><small>GPS</small><small class="wl-dim">hisoblanmoqda…</small>';
  var r=scv(st,'raw'),m=scv(st,'mg');
  var dv=st.visA-st.rawA,bad=Math.abs(dv)>Math.max(2,st.rawA*0.01);
  return '<em>'+nf(r)+'</em><small>GPS</small><span class="wl-minus">− '+nf(r-m)+' qayta kirish</span><strong>= '+nf(m)+' qatnov</strong>'+((scope()==='ours'&&st.mgC)?'<span class="wl-city">🏙 Andijon sh. +'+nf(st.mgC)+'</span>':'')+'<span class="wl-vs'+(bad?' bad':'')+'" title="Tashriflar hisobotidagi yozuvlar (barcha tumanlar, shahar bilan) va xom GPS (shahar bilan) farqi">'+(bad?'⚠️ ':'✓ ')+'Tashrif '+nf(st.visA)+' / GPS '+nf(st.rawA)+(dv?' ('+(dv>0?'+':'')+nf(dv)+')':'')+'</span>';
}
function arcRefresh(){
  var y=$('wlArcYears');if(!y||typeof DB==='undefined'||!DB.meta)return;
  arcInfo();
  var cy=+tkToday().slice(0,4),yrs=[];for(var k=cy;k>=cy-3;k--)yrs.push(k);
  if(!WL.arcY)WL.arcY=cy;
  y.innerHTML=yrs.map(function(k){return '<button type="button" class="btn sm'+(k===WL.arcY?'':' ghost')+'" data-arcy="'+k+'">'+k+'</button>';}).join('');
  var mb=$('wlArcMonths'),full=DB.meta.wialonFull||{},t=tkToday(),h='';
  for(var m=1;m<=12;m++){
    var ym=WL.arcY+'-'+('0'+m).slice(-2);if(ym>t.slice(0,7))break;
    var ds=monthDays(ym),g=0,v=0,raw=0;ds.forEach(function(d){var n=(DB.gps[d]||[]).length;if(n){g++;raw+=n;}if(full[d]!==undefined)v++;});
    var c0=WL.mstat&&WL.mstat[ym],st=(c0&&c0.sig===monSig(ym))?c0:null,miss=ds.filter(function(d){return full[d]===undefined||!(DB.gps[d]||[]).length;}).length;
    h+='<div class="wl-mc'+(WL.arcM===ym?' on':'')+(raw?'':' empty')+'" data-arcm="'+ym+'"><b>'+UZMON[m-1]+'</b><div class="wl-mnum" data-mst="'+ym+'">'+cardNums(raw,st)+'</div><span>GPS bor: '+g+'/'+ds.length+' kun · ✅ '+v+'</span>'
      +'<div class="wl-mbtn">'+(miss?'<button type="button" data-mfill="'+ym+'" title="Yetishmagan kunlarni Wialon\'dan olish">'+(raw?'⬇️ '+miss+' kun':'➕ Oyni qo\'shish')+'</button>':'')+'<button type="button" data-mxl="'+ym+'" title="Wialon Excel (butun oy, asl fayl)">📄</button><button type="button" data-mxd="'+ym+'" title="Bazadan Excel (tez)">📊</button></div>'
      +'<i style="width:'+(ds.length?Math.round(g*100/ds.length):0)+'%"></i></div>';
  }
  mb.innerHTML='<div class="wl-mgrid">'+(h||'<div class="wl-s">Bu yilda hali kun yo\'q.</div>')+'</div>';
  arcFillStats();
  var md=$('wlArcMonth');
  if(!WL.arcM||WL.arcM.slice(0,4)!==String(WL.arcY)){md.innerHTML='';return;}
  var ym2=WL.arcM,days=monthDays(ym2),S=monthStat(ym2),SD={};S.daily.forEach(function(x){SD[x.d]=x;});
  var rows=days.map(function(d){var x=SD[d]||{rawA:0,rawC:0,visA:0,visC:0},n=scv(x,'raw'),st2=full[d],tt,cl='';
    if(d===t) tt='🔄 bugun';else if(st2>0) tt='✅ Wialon bilan tekshirilgan';else if(st2===0&&!x.rawA) tt='— Wialon\'da ma\'lumot yo\'q';else if(!x.rawA){tt='❌ GPS yo\'q — olinmagan';cl=' class="wl-bad"';}else tt='⚠️ tekshirilmagan';
    return '<tr'+cl+'><td data-label="Sana">'+fd(d)+'</td><td data-label="GPS" data-gday="'+d+'" class="wl-lnk">'+n+'</td><td data-label="A.sh." class="wl-city">'+x.rawC+'</td><td data-label="Tashrif">'+scv(x,'vis')+'</td><td data-label="Holati">'+tt+'</td><td data-label=""><div class="wl-ab"><button type="button" class="btn ghost sm" data-gday="'+d+'" title="Shu kun GPS ro\'yxati">👁</button><button type="button" class="btn ghost sm" data-cmpday="'+d+'" title="Wialon bilan solishtirish">🔍</button><button type="button" class="btn ghost sm" data-getday="'+d+'" title="Wialon\'dan olish">⬇️</button><button type="button" class="btn ghost sm" data-xday="'+d+'" title="Wialon Excel fayli (kun)">📄</button><button type="button" class="btn ghost sm" data-refday="'+d+'" title="O\'chirib qayta olish">♻️</button><button type="button" class="btn ghost sm" data-delday="'+d+'" title="O\'chirish">🗑</button></div></td></tr>';}).join('');
  var mx=Math.max.apply(null,S.daily.map(function(x){return scv(x,'mg');}).concat([1]));
  var bars='<div class="wl-bars">'+S.daily.map(function(x){var v2=scv(x,'mg');return '<div class="wl-bcol" data-gday="'+x.d+'" title="'+fd(x.d)+': '+v2+' qatnov ('+scopeName()+'), xom '+scv(x,'raw')+', Andijon sh. '+x.mgC+'"><i style="height:'+Math.max(2,Math.round(v2*100/mx))+'%"></i><span>'+x.d.slice(8)+'</span></div>';}).join('')+'</div>';
  var raw2=scv(S,'raw'),mg2=scv(S,'mg'),cn=function(a,c){return scope()==='all'?'':'<em class="wl-sub">hammasi: '+nf(a)+(c?' · A.sh.: '+nf(c):'')+'</em>';};
  var tiles=[['raw',nf(raw2),'jami GPS (xom)'+cn(S.rawA,S.rawC),''],['re','− '+nf(raw2-mg2),'qayta kirish','minus'],['mg','= '+nf(mg2),'hisobga olingan qatnov'+cn(S.mgA,S.mgC),'ok'],['veh',nf(scv(S,'veh')),'mashina',''],['vis',nf(scv(S,'vis')),'tashrif',''],['days',S.gpsDays+'/'+S.n,'GPS bor kun · ✅ '+S.ver,'']];
  md.innerHTML='<div class="wl-mhead"><b>'+monLabel(ym2)+'</b><span class="wl-s">Wialon\'dan olingan GPS</span></div>'
    +scopeBar({ours:S.mgA-S.mgC,city:S.mgC,all:S.mgA},'Hisobga olingan qatnovlar · '+monLabel(ym2)+' · tanlov: <b>'+scopeName()+'</b>')
    +'<div class="wl-kpi wl-kpi6">'+tiles.map(function(x){return '<div class="wl-k click '+x[3]+'" data-ktile="'+x[0]+'" title="Bosing — batafsil"><b>'+x[1]+'</b><span>'+x[2]+'</span></div>';}).join('')+'</div>'
    +'<div class="wl-s">Raqamni bossangiz kunma-kun ma\'lumot ochiladi. Qayta kirish — bir mashinaning bir geozonada qisqa tanaffus bilan qayta yozilgan signali; ular bitta qatnov hisoblanadi. Ustunni yoki sanani bossangiz o\'sha kun GPS ro\'yxati ochiladi.</div>'+bars
    +'<div class="wl-acts"><button type="button" class="btn" id="wlArcFill">⬇️ Yetishmagan kunlarni olish</button><button type="button" class="btn" id="wlArcSync">🔄 Oyni yangilash va tekshirish</button><button type="button" class="btn ghost" id="wlArcAll" title="Shu oy GPS va tashriflari o\'chirilib, Wialon bo\'yicha qaytadan yoziladi">♻️ Tenglashtirish (o\'chirib yozadi)</button></div>'
    +'<div class="wl-s">«Oyni yangilash» ma\'lumotni o\'chirmaydi: har kunni Wialon bilan solishtiradi, bir xil bo\'lsa tegmaydi, yetishmaganini qo\'shadi va natijani aytadi.</div>'
    +'<div class="wl-acts"><button type="button" class="btn ghost" id="wlArcXlW">📄 '+UZMON[+ym2.slice(5,7)-1]+' — Wialon Excel (butun oy)</button><button type="button" class="btn ghost" id="wlArcXlD">📊 '+UZMON[+ym2.slice(5,7)-1]+' — Excel (bazadan, tez)</button></div>'
    +'<div class="wl-row"><span class="wl-s">🏢 DXSH bo\'yicha (Wialon\'ning asl hisoboti, har biri alohida fayl):</span><select id="wlArcDx"><option value="">Hammasi — ZIP (har DXSH alohida)</option>'+savedGroups().map(function(g){var q=(WL.groups||[]).find(function(x){return x.id===g;});return '<option value="'+g+'">'+E(q?q.name:('Guruh '+g))+'</option>';}).join('')+'</select><button type="button" class="btn" id="wlArcDxGo">⬇️ '+UZMON[+ym2.slice(5,7)-1]+' — yuklab olish</button></div>'
    +'<div class="wl-row"><span class="wl-s">📄 Kunlik Excel:</span><input type="date" id="wlArcXf" value="'+ym2+'-01"><select id="wlArcXn"><option value="1">1 kun</option><option value="3">3 kun</option><option value="7">7 kun</option></select><button type="button" class="btn ghost" id="wlArcXls">⬇️ Yuklab olish</button></div>'
    +'<div class="wl-row"><button type="button" class="btn ghost" id="wlArcDiag">🔬 GPS va Tashrif farqi sababini topish</button></div><div id="wlArcDiagOut"></div>'
    +'<div class="wl-row"><span class="wl-s">📂 Wialon Excel faylini dasturdagi bilan solishtirish:</span><input type="file" id="wlArcFile" accept=".xlsx,.xls"></div><div id="wlArcFileOut"></div>'
    +'<div id="wlArcCmp"></div><div class="wl-tw" style="max-height:460px"><table class="data wl-t"><thead><tr><th>Sana</th><th>GPS</th><th>A.sh.</th><th>Tashrif</th><th>Holati</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div>';
}
function showModal(headFn,bodyFn){
  var m=$('wlModal');if(m)m.remove();
  m=document.createElement('div');m.id='wlModal';m.className='wl-modal';m.innerHTML='<div class="wl-mbox"><div id="wlMHead"></div><div id="wlMBody"></div></div>';
  document.body.appendChild(m);WL.mhead=headFn;WL.mbody=bodyFn;renderModal();
  m.addEventListener('click',function(e){
    if(e.target===m||(e.target.closest&&e.target.closest('#wlMClose'))){m.remove();WL.mhead=null;return;}
    var sb=e.target.closest&&e.target.closest('[data-scope]');if(sb){setScope(sb.dataset.scope);return;}
    var gv=e.target.closest&&e.target.closest('[data-gview]');if(gv){WL.gview=gv.dataset.gview;renderModal();return;}
    var gd=e.target.closest&&e.target.closest('[data-gday]');if(gd){gpsDayModal(gd.dataset.gday);return;}
    var dr=e.target.closest&&e.target.closest('[data-drill]');if(dr){monDrill(dr.dataset.drill);return;}
    var xl=e.target.closest&&e.target.closest('[data-gxl]');if(xl){gpsDayExcel(xl.dataset.gxl);return;}
    var bk=e.target.closest&&e.target.closest('[data-mback]');if(bk){monDaysModal(bk.dataset.mback,'raw');return;}
  });
  m.addEventListener('input',function(e){if(e.target.id==='wlGq'){WL.gq=e.target.value;renderModalBody();}});
  m.addEventListener('change',function(e){if(e.target.id==='wlGd'){WL.gd=e.target.value;renderModalBody();}});
}
function renderModal(){var h=$('wlMHead');if(h&&WL.mhead)h.innerHTML=WL.mhead();renderModalBody();}
function renderModalBody(){var b=$('wlMBody');if(b&&WL.mbody)b.innerHTML=WL.mbody();}
function monDaysModal(ym,focus){
  showModal(function(){
    var S=monthStat(ym);
    return '<div class="wl-mh"><b>'+monLabel(ym)+' — kunma-kun GPS</b><button type="button" class="btn ghost sm" id="wlMClose">✕ Yopish</button></div>'+scopeBar({ours:S.mgA-S.mgC,city:S.mgC,all:S.mgA},'Hisobga olingan qatnovlar · tanlov: <b>'+scopeName()+'</b>. Qatorni bossangiz o\'sha kun GPS ro\'yxati ochiladi.');
  },function(){
    var S=monthStat(ym),cl=function(k){return focus===k?' class="wl-focus"':'';},T={r:0,re:0,m:0,v:0,vi:0,c:0};
    var rows=S.daily.map(function(x){var r=scv(x,'raw'),mg=scv(x,'mg'),re=r-mg,ve=scv(x,'veh'),vi=scv(x,'vis');T.r+=r;T.re+=re;T.m+=mg;T.vi+=vi;T.c+=x.mgC;
      return '<tr class="wl-dr" data-gday="'+x.d+'"><td data-label="Sana"><b>'+fd(x.d)+'</b></td><td data-label="Xom GPS"'+cl('raw')+'>'+nf(r)+'</td><td data-label="Qayta kirish"'+cl('re')+'>'+(re?'− '+nf(re):'0')+'</td><td data-label="Qatnov"'+cl('mg')+'>'+nf(mg)+'</td><td data-label="Mashina">'+nf(ve)+'</td><td data-label="Tashrif"'+cl('vis')+'>'+nf(vi)+'</td><td data-label="A.sh." class="wl-city">'+nf(x.mgC)+'</td></tr>';}).join('');
    return '<div class="wl-tw" style="max-height:62vh"><table class="data wl-t"><thead><tr><th>Sana</th><th>Xom GPS</th><th>Qayta kirish</th><th>Qatnov</th><th>Mashina</th><th>Tashrif</th><th>A.sh. qatnov</th></tr></thead><tbody>'+rows+'<tr class="wl-tot"><td data-label="Sana"><b>JAMI</b></td><td data-label="Xom GPS"><b>'+nf(T.r)+'</b></td><td data-label="Qayta kirish"><b>− '+nf(T.re)+'</b></td><td data-label="Qatnov"><b>'+nf(T.m)+'</b></td><td data-label="Mashina"><b>'+nf(scv(S,'veh'))+'</b></td><td data-label="Tashrif"><b>'+nf(T.vi)+'</b></td><td data-label="A.sh." class="wl-city"><b>'+nf(T.c)+'</b></td></tr></tbody></table></div>';
  });
}
function dayCityCount(d){var a=DB.gps[d]||[],cid=cityId(),c=0;a.forEach(function(r){if(cid&&distForGeo(r.geozone)===cid)c++;});return c;}
function gpsDayModal(d,view){
  WL.gq='';WL.gd='';WL.gview=view||'trips';
  var build=function(){
    var merged=[];try{merged=mergedGpsForDay(d);}catch(e){}
    var cid=cityId(),list=merged.map(function(r){var di=distForGeo(r.geozone)||'',city=!!(cid&&di===cid),mj=null;try{mj=mchjForPlate(r.plate,di||null);}catch(e){}return {r:r,di:di,city:city,dx:(mj&&mj.name)?shortMchj(mj.name):'—'};}).filter(function(x){return inScope(x.city);});
    list.sort(function(a,b){return (a.r.tin||'')<(b.r.tin||'')?-1:1;});
    return list;
  };
  showModal(function(){
    var all=[];try{all=mergedGpsForDay(d);}catch(e){}
    var cid=cityId(),c=0;all.forEach(function(r){if(cid&&distForGeo(r.geozone)===cid)c++;});
    var list=build(),dsC={};list.forEach(function(x){dsC[x.di]=(dsC[x.di]||0)+1;});
    var opts='<option value="">Barcha tumanlar ('+list.length+')</option>'+Object.keys(dsC).sort(function(a,b){return dsC[b]-dsC[a];}).map(function(k){return '<option value="'+E(k)+'"'+(WL.gd===k?' selected':'')+'>'+E(k?distName(k):'Tumani aniqlanmagan')+' ('+dsC[k]+')</option>';}).join('');
    var vk={};list.forEach(function(x){vk[pk(x.r.plate)]=1;});
    return '<div class="wl-mh"><b>'+fd(d)+' — kun ro\'yxati</b><button type="button" class="btn ghost sm" id="wlMClose">✕ Yopish</button></div>'+scopeBar({ours:all.length-c,city:c,all:all.length},'Hisobga olingan qatnovlar · tanlov: <b>'+scopeName()+'</b> · '+Object.keys(vk).length+' ta mashina')
      +'<div class="wl-row"><span class="wl-seg"><button type="button" class="wl-sg'+(WL.gview==='veh'?' on':'')+'" data-gview="veh">🚛 Mashinalar</button><button type="button" class="wl-sg'+(WL.gview!=='veh'?' on':'')+'" data-gview="trips">📋 Qatnovlar</button></span><input type="text" id="wlGq" placeholder="Mashina yoki geozona bo\'yicha qidirish" value="'+E(WL.gq||'')+'"><select id="wlGd">'+opts+'</select><button type="button" class="btn ghost sm" data-drill="'+d+'">🏘 Tuman va DXSH kesimi</button><button type="button" class="btn ghost sm" data-gxl="'+d+'">📊 Excel</button></div>';
  },function(){
    var q=(WL.gq||'').toLowerCase().trim(),ds=WL.gd||'',L=build().filter(function(x){return (!ds||x.di===ds)&&(!q||(x.r.plate+' '+x.r.geozone).toLowerCase().indexOf(q)>=0);});
    if(WL.gview==='veh'){
      var agg={};L.forEach(function(x){var r=x.r,k=pk(r.plate),o=agg[k]=agg[k]||{plate:r.plate,n:0,re:0,first:r.tin||'',last:r.tout||r.tin||'',dx:x.dx,ds:{},sec:0,city:x.city};
        o.n++;o.re+=Math.max(0,(r._n||1)-1);if((r.tin||'')<o.first)o.first=r.tin||'';var e2=r.tout||r.tin||'';if(e2>o.last)o.last=e2;o.ds[x.di]=(o.ds[x.di]||0)+1;if(r.tout&&r.tin)o.sec+=Math.max(0,secOf(r.tout)-secOf(r.tin));});
      var V=Object.keys(agg).map(function(k){return agg[k];}).sort(function(a,b){return b.n-a.n;});
      var tn=0,tr=0;V.forEach(function(o){tn+=o.n;tr+=o.re;});
      return '<div class="wl-s">'+V.length+' ta mashina · '+tn+' ta qatnov'+(tr?' · qayta kirish '+tr+' ta (qatnovga qo\'shilgan)':'')+'</div><div class="wl-tw" style="max-height:56vh"><table class="data wl-t"><thead><tr><th>№</th><th>Mashina</th><th>DXSH</th><th>Tuman</th><th>Qatnov</th><th>Qayta kirish</th><th>Birinchi kirish</th><th>Oxirgi chiqish</th><th>Jami vaqt</th></tr></thead><tbody>'+V.slice(0,800).map(function(o,i){var top=Object.keys(o.ds).sort(function(a,b){return o.ds[b]-o.ds[a];})[0];return '<tr><td data-label="№">'+(i+1)+'</td><td data-label="Mashina"><b>'+E(o.plate)+'</b></td><td data-label="DXSH">'+E(o.dx)+'</td><td data-label="Tuman"'+(o.city?' class="wl-city"':'')+'>'+E(top?distName(top):'—')+'</td><td data-label="Qatnov"><b>'+o.n+'</b></td><td data-label="Qayta kirish">'+(o.re?'− '+o.re:'')+'</td><td data-label="Birinchi kirish">'+E(o.first||'—')+'</td><td data-label="Oxirgi chiqish">'+E(o.last||'—')+'</td><td data-label="Jami vaqt">'+(o.sec?fmtSec(o.sec):'—')+'</td></tr>';}).join('')+'</tbody></table></div>';
    }
    return '<div class="wl-s">'+L.length+' ta qatnov</div><div class="wl-tw" style="max-height:56vh"><table class="data wl-t"><thead><tr><th>№</th><th>Mashina</th><th>Tuman</th><th>DXSH</th><th>Kirish</th><th>Chiqish</th><th>Turdi</th><th>Qayta kirish</th></tr></thead><tbody>'+L.slice(0,800).map(function(x,i){var r=x.r,sec=(r.tout&&r.tin)?Math.max(0,secOf(r.tout)-secOf(r.tin)):0;return '<tr><td data-label="№">'+(i+1)+'</td><td data-label="Mashina"><b>'+E(r.plate)+'</b></td><td data-label="Tuman"'+(x.city?' class="wl-city"':'')+'>'+E(x.di?distName(x.di):'❓ '+String(r.geozone||'').slice(0,26))+'</td><td data-label="DXSH">'+E(x.dx)+'</td><td data-label="Kirish">'+E(r.tin||'')+'</td><td data-label="Chiqish">'+E(r.tout||'—')+'</td><td data-label="Turdi">'+(sec?fmtSec(sec):'—')+'</td><td data-label="Qayta kirish">'+((r._n||1)>1?'− '+((r._n||1)-1):'')+'</td></tr>';}).join('')+'</tbody></table></div>'+(L.length>800?'<div class="wl-s">Birinchi 800 tasi ko\'rsatildi — qidiruvdan foydalaning.</div>':'');
  });
}
function visDayModal(d){
  WL.gq='';WL.gd='';WL.gview='trips';
  var build=function(){
    var cid=cityId(),out=[];
    Object.keys(DB.visits||{}).forEach(function(id){var city=!!(cid&&id===cid);if(!inScope(city))return;(DB.visits[id]||[]).forEach(function(q){if(q&&q.tin&&q.tin.date===d)out.push({q:q,di:id,city:city,re:false});});});
    var cl=out.map(function(x){return Object.assign({},x.q,{_dist:x.di});});
    try{computeVisitCounts(cl);}catch(e){}
    out.forEach(function(x,i){x.re=!!cl[i]._reentry;var mj=null;try{mj=mchjForPlate(x.q.plate,x.di);}catch(e){}x.dx=(mj&&mj.name)?shortMchj(mj.name):'—';});
    out.sort(function(a,b){return (a.q.tin.time||'')<(b.q.tin.time||'')?-1:1;});return out;
  };
  showModal(function(){
    var VC=vCounts(),VCC=vCity(),a=VC[d]||0,c=VCC[d]||0,list=build(),dsC={},rc=0;
    list.forEach(function(x){dsC[x.di]=(dsC[x.di]||0)+1;if(x.re)rc++;});
    var opts='<option value="">Barcha tumanlar ('+list.length+')</option>'+Object.keys(dsC).sort(function(x,y){return dsC[y]-dsC[x];}).map(function(k){return '<option value="'+E(k)+'"'+(WL.gd===k?' selected':'')+'>'+E(distName(k))+' ('+dsC[k]+')</option>';}).join('');
    return '<div class="wl-mh"><b>'+fd(d)+' — tashriflar ro\'yxati</b><button type="button" class="btn ghost sm" id="wlMClose">✕ Yopish</button></div>'+scopeBar({ours:a-c,city:c,all:a},'Tashriflar soni · tanlov: <b>'+scopeName()+'</b> · shundan qayta kirish '+rc+' ta')
      +'<div class="wl-row"><input type="text" id="wlGq" placeholder="Mashina bo\'yicha qidirish" value="'+E(WL.gq||'')+'"><select id="wlGd">'+opts+'</select></div>';
  },function(){
    var q=(WL.gq||'').toLowerCase().trim(),ds=WL.gd||'',L=build().filter(function(x){return (!ds||x.di===ds)&&(!q||String(x.q.plate||'').toLowerCase().indexOf(q)>=0);});
    return '<div class="wl-s">'+L.length+' ta tashrif</div><div class="wl-tw" style="max-height:56vh"><table class="data wl-t"><thead><tr><th>№</th><th>Mashina</th><th>Tuman</th><th>DXSH</th><th>Kirish</th><th>Chiqish</th><th>Turdi</th><th>Masofa</th><th>Qayta kirish</th></tr></thead><tbody>'+L.slice(0,800).map(function(x,i){var v=x.q;return '<tr><td data-label="№">'+(i+1)+'</td><td data-label="Mashina"><b>'+E(v.plate)+'</b></td><td data-label="Tuman"'+(x.city?' class="wl-city"':'')+'>'+E(distName(x.di))+'</td><td data-label="DXSH">'+E(x.dx)+'</td><td data-label="Kirish">'+E(v.tin.time||'')+'</td><td data-label="Chiqish">'+E(v.toutStr||'—')+'</td><td data-label="Turdi">'+E(v.duration||'—')+'</td><td data-label="Masofa">'+E(v.probeg||'—')+'</td><td data-label="Qayta kirish">'+(x.re?'🔁':'')+'</td></tr>';}).join('')+'</tbody></table></div>'+(L.length>800?'<div class="wl-s">Birinchi 800 tasi ko\'rsatildi — qidiruvdan foydalaning.</div>':'');
  });
}
function gpsDayExcel(d){
  if(typeof __libXlsx==='function'&&!__libXlsx()){pill('Excel kutubxonasi yuklanmadi','err',5000);return;}
  var cid=cityId(),mg=[];try{mg=mergedGpsForDay(d);}catch(e){}
  var Q=[['№','Mashina','Tuman','DXSH','Kirish','Chiqish','Geozona','Qayta kirish (signal)','Andijon shahar']],n=0;
  mg.slice().sort(function(a,b){return (a.tin||'')<(b.tin||'')?-1:1;}).forEach(function(r){var di=distForGeo(r.geozone)||'',mj=null;try{mj=mchjForPlate(r.plate,di||null);}catch(e){}Q.push([++n,r.plate,di?distName(di):'',(mj&&mj.name)?shortMchj(mj.name):'',r.tin||'',r.tout||'',r.geozone||'',(r._n||1)-1,(cid&&di===cid)?'Ha':'']);});
  var wb=XLSX.utils.book_new(),ws=XLSX.utils.aoa_to_sheet(Q);ws['!cols']=colW(Q);XLSX.utils.book_append_sheet(wb,ws,'GPS');saveBook(wb,'Poligon_GPS_'+d+'_baza.xlsx');
}
function monVehModal(ym){
  WL.gq='';
  showModal(function(){
    var S=monthStat(ym);
    return '<div class="wl-mh"><b>'+monLabel(ym)+' — mashinalar</b><button type="button" class="btn ghost sm" id="wlMClose">✕ Yopish</button></div>'+scopeBar({ours:S.vehO,city:S.vehC,all:S.vehA},'Faol mashinalar soni · tanlov: <b>'+scopeName()+'</b>')+'<div class="wl-row"><input type="text" id="wlGq" placeholder="Mashina raqami bo\'yicha qidirish" value="'+E(WL.gq||'')+'"></div>';
  },function(){
    if(!WL.vcache||WL.vcache.ym!==ym||WL.vcache.sig!==monSig(ym)){
      var cid=cityId(),M={};
      monthDays(ym).forEach(function(d){var mg=[];try{mg=mergedGpsForDay(d);}catch(e){}mg.forEach(function(r){var di=distForGeo(r.geozone)||'',k=pk(r.plate),o=M[k]=M[k]||{plate:r.plate,n:0,nc:0,days:{},ds:{},dx:''};if(cid&&di===cid)o.nc++;o.n++;o.days[d]=1;if(di)o.ds[di]=(o.ds[di]||0)+1;if(!o.dx){try{var mj=mchjForPlate(r.plate,di||null);if(mj&&mj.name)o.dx=shortMchj(mj.name);}catch(e){}}});});
      WL.vcache={ym:ym,sig:monSig(ym),M:M};
    }
    var q=(WL.gq||'').toLowerCase().trim(),k0=scope(),L=Object.keys(WL.vcache.M).map(function(k){return WL.vcache.M[k];}).map(function(o){var cnt=k0==='all'?o.n:(k0==='city'?o.nc:o.n-o.nc);return {o:o,cnt:cnt};}).filter(function(x){return x.cnt>0&&(!q||x.o.plate.toLowerCase().indexOf(q)>=0);}).sort(function(a,b){return b.cnt-a.cnt;});
    return '<div class="wl-s">'+L.length+' ta mashina</div><div class="wl-tw" style="max-height:56vh"><table class="data wl-t"><thead><tr><th>№</th><th>Mashina</th><th>DXSH</th><th>Asosiy tuman</th><th>Qatnov</th><th>Faol kun</th></tr></thead><tbody>'+L.slice(0,500).map(function(x,i){var o=x.o,top=Object.keys(o.ds).sort(function(a,b){return o.ds[b]-o.ds[a];})[0];return '<tr><td data-label="№">'+(i+1)+'</td><td data-label="Mashina"><b>'+E(o.plate)+'</b></td><td data-label="DXSH">'+E(o.dx||'—')+'</td><td data-label="Tuman">'+E(top?distName(top):'—')+'</td><td data-label="Qatnov"><b>'+x.cnt+'</b></td><td data-label="Faol kun">'+Object.keys(o.days).length+'</td></tr>';}).join('')+'</tbody></table></div>';
  });
}
async function bulkRun(days,opt){
  opt=opt||{};var ids=savedGroups(),m=DB.meta,pg=$('wlArcProg');
  if(!ids.length){pill('Avval texnika guruhlarini belgilang','err',4000);return;}
  if(!days.length){pill('✅ Bu oyda olinadigan kun yo\'q','ok',4000);return;}
  if(WL.busy){pill('Boshqa yangilanish ketmoqda, biroz kuting','err',4500);return;}
  if(opt.replace){if(!confirm(days.length+' kunning GPS va Tashriflari o\'chirilib, Wialon bo\'yicha qaytadan yoziladi.\nBu uzoq davom etadi (har kun ~15–40 soniya). Davom etasizmi?\n(Boshida bir marta «Ortga qaytariş» nusxasi olinadi.)'))return;try{snap('Wialon: oy qayta yuklandi');}catch(e){}}
  WL.busy=true;WL.cancel=false;m.wialonFull=m.wialonFull||{};m.wialonPulled=m.wialonPulled||{};
  days=days.slice().sort();var CH=m.wialonChunk||3,chunks=[];
  for(var k=0;k<days.length;){var c=[days[k]];while(c.length<CH&&k+c.length<days.length&&days[k+c.length]===addDays(c[0],c.length))c.push(days[k+c.length]);chunks.push(c);k+=c.length;}
  var tot={g:0,v:0,same:0,chg:0,extra:0,skip:[]},done=0,t0=Date.now(),err=null;
  try{
    for(var ci=0;ci<chunks.length;ci++){
      if(WL.cancel)break;
      var c=chunks[ci],cp=capNow();
      if(c.length>cp){chunks.splice(ci+1,0,c.slice(cp));c=c.slice(0,cp);}
      if(pg)pg.innerHTML='<div class="wl-s">⏳ '+fd(c[0])+(c.length>1?' — '+fd(c[c.length-1]):'')+' olinmoqda ('+(done+1)+'–'+(done+c.length)+' / '+days.length+') · GPS +'+tot.g+', Tashrif +'+tot.v+'</div><div class="wl-bar"><i style="width:'+Math.round(done*100/days.length)+'%"></i></div><button type="button" class="btn ghost sm" data-arccancel>⏹ To\'xtatish</button>';
      var res={rows:[]},parts=await adaptiveFetch(c,function(d0,n){return fetchDay(d0,ids,n);});
      parts.forEach(function(p){res.rows=res.rows.concat(p.rows);});
      var by={};c.forEach(function(d){by[d]=[];});
      res.rows.forEach(function(r){var k2=r.tin.date;(by[k2]=by[k2]||[]).push(r);});
      Object.keys(by).forEach(function(d){
        var rows=by[d];
        if(opt.replace&&c.indexOf(d)>=0){var rr=replaceDayRows(d,rows,true);tot.g+=rr.a.added;tot.v+=rr.b.added;if(rr.skipped){tot.skip=(tot.skip||[]);tot.skip.push(d);return;}}
        else if(opt.sync&&c.indexOf(d)>=0){var sx=syncDay(d,rows);tot.g+=sx.g;tot.v+=sx.v;tot.extra+=sx.extra;if(sx.g||sx.v||sx.gu||sx.vu)tot.chg++;else tot.same++;}
        else{var a=upsertGps(rows,false),b=upsertVisits(rows.map(function(x){return x._v;}));tot.g+=a.added;tot.v+=b.added;}
        if(c.indexOf(d)>=0){m.wialonFull[d]=rows.length;m.wialonPulled[d]=Date.now();}
      });
      done+=c.length;try{dirty();}catch(e){}
      if(ci%2===1)arcRefresh();
    }
  }catch(e){err=isCancelErr(e)?null:e;}
  WL.busy=false;
  var el=Math.round((Date.now()-t0)/1000);
  if(pg)pg.innerHTML=err?'<div class="wl-err">❌ '+E(err.message||err)+' (olingani saqlandi, qayta bossangiz davom etadi)</div>':'<div class="wl-ok">'+(WL.cancel?'⏹ To\'xtatildi: ':'✅ Tayyor: ')+done+' / '+days.length+' kun · GPS +'+tot.g+', Tashrif +'+tot.v+' ('+el+' soniya)'+((tot.skip&&tot.skip.length)?'<br>⚠️ <b>'+tot.skip.length+'</b> kun uchun Wialon qator bermadi, shuning uchun ularning <b>eski ma\'lumoti o\'chirilmadi</b>: '+tot.skip.slice(0,12).map(function(x){return fd(x).slice(0,5);}).join(', ')+(tot.skip.length>12?' …':''):'')+(opt.sync?'<br>🔍 Tekshiruv natijasi: <b>'+tot.same+'</b> kun Wialon bilan <b>bir xil</b> edi, <b>'+tot.chg+'</b> kunda yangi qatnov yoki tashrif qo\'shildi'+(tot.extra?', dasturda Wialon\'da yo\'q <b>'+tot.extra+'</b> ta ortiqcha qator bor (kerak bo\'lsa «♻️ tenglashtirish»)':'')+'.':'')+'</div>';
  renderNow();arcRefresh();paintDays();paintKpi();paintRecent();
}
async function probeOldest(){
  var ids=savedGroups(),st=$('wlArcProbeSt'),m=DB.meta;
  if(!ids.length){if(st)st.textContent='Avval texnika guruhlarini belgilang.';return;}
  if(WL.busy){pill('Boshqa yangilanish ketmoqda, biroz kuting','err',4500);return;}
  WL.busy=true;WL.cancel=false;m.wialonProbe=m.wialonProbe||{};
  var t=tkToday(),y=+t.slice(0,4),mo=+t.slice(5,7),empty=0,found=null,n=0;
  try{
    for(var i=0;i<48&&empty<2&&!WL.cancel;i++){
      var ym=y+'-'+('0'+mo).slice(-2),d=ym+'-14',pr=m.wialonProbe[ym];
      if(pr===undefined){
        if(st)st.innerHTML='⏳ '+monLabel(ym)+' tekshirilmoqda… <button type="button" class="btn ghost sm" data-arccancel>⏹</button>';
        var parts=await adaptiveFetch([d,addDays(d,1),addDays(d,2)],function(d0,k){return fetchDay(d0,ids,k);});pr=0;parts.forEach(function(p){pr+=p.rows.length;});m.wialonProbe[ym]=pr;n++;
      }
      if(pr>0){found=ym;empty=0;}else empty++;
      mo--;if(mo<1){mo=12;y--;}
    }
  }catch(e){if(st&&!isCancelErr(e))st.textContent='❌ '+(e.message||e);else if(st)st.textContent='⏹ To\'xtatildi.';}
  WL.busy=false;try{dirty();}catch(e){}
  var ks=Object.keys(m.wialonProbe).filter(function(k){return m.wialonProbe[k]>0;}).sort();
  if(st&&ks.length)st.innerHTML='✅ Wialon\'da eng eski topilgan oy: <b>'+monLabel(ks[0])+'</b> ('+n+' ta so\'rov)';
  else if(st&&!st.textContent.match(/❌/))st.textContent='Ma\'lumot topilmadi.';
  arcInfo();
}
function paintDays(){
  var b=$('wlDays'); if(!b||typeof DB==='undefined'||!DB.meta) return;
  var today=tkToday(),full=DB.meta.wialonFull||{},ds=[],d=today,set={},vc={},gaps=0;
  for(var i=0;i<30;i++){ds.push(d);set[d]=1;vc[d]=0;d=tkPrev(d);}
  try{var VC=vCounts();ds.forEach(function(x){vc[x]=VC[x]||0;});}catch(e){}
  var rows=ds.map(function(x){
    var n=(DB.gps[x]||[]).length,st=full[x],t,cl='';
    if(x===today) t='🔄 bugun (yangilanib turadi)';
    else if(st>0) t='✅ Wialon bilan tekshirilgan';
    else if(st===0&&!n) t='— Wialon\'da ma\'lumot yo\'q';
    else if(n===0){t='❌ GPS yo\'q — olinmagan';gaps++;cl=' class="wl-bad"';}
    else t='⚠️ qo\'lda yuklangan, Wialon bilan tekshirilmagan';
    return '<tr'+cl+'><td data-label="Sana">'+fd(x)+'</td><td data-label="GPS">'+n+'</td><td data-label="Tashrif">'+vc[x]+'</td><td data-label="Holati">'+t+'</td><td data-label=""><div class="wl-ab"><button type="button" class="btn ghost sm" data-cmpday="'+x+'" title="Wialon bilan solishtirish">🔍</button><button type="button" class="btn ghost sm" data-getday="'+x+'" title="Wialon\'dan olish">⬇️</button><button type="button" class="btn ghost sm" data-xday="'+x+'" title="Wialon Excel faylini yuklab olish">📄</button><button type="button" class="btn ghost sm" data-refday="'+x+'" title="O\'chirib qayta olish">♻️</button><button type="button" class="btn ghost sm" data-delday="'+x+'" title="Shu kun GPS va tashriflarini o\'chirish">🗑</button></div></td></tr>';
  }).join('');
  b.innerHTML='<div class="wl-s">Bazadagi yozuvlarga qarab: GPS yo\'q kunlar <b>'+gaps+'</b> ta. <b>🔍</b> Wialon bilan solishtiradi (Excel bilan farqni aniq ko\'rsatadi), <b>⬇️</b> yuklaydi, <b>♻️</b> shu kunni o\'chirib qaytadan yuklaydi, <b>🗑</b> shu kun GPS va tashriflarini o\'chiradi (qaytarish mumkin).</div>'+(gaps?'<div class="wl-row"><button type="button" class="btn" id="wlFillGaps">❌ GPS yo\'q kunlarni to\'ldirish (10 kun)</button></div>':'')+'<div class="wl-tw"><table class="data wl-t"><thead><tr><th>Sana</th><th>GPS</th><th>Tashrif</th><th>Holati</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div>';
}
var REGION={'01':'Toshkent sh.','10':'Toshkent v.','20':'Sirdaryo','25':'Jizzax','30':'Samarqand','40':'Farg\'ona','50':'Namangan','60':'Andijon','70':'Qashqadaryo','75':'Surxondaryo','80':'Buxoro','85':'Navoiy','90':'Xorazm','95':'Qoraqalpog\'iston'};
function regOf(plates){
  var c={},n=0;plates.forEach(function(p){var m=/^(\d{2})\s/.exec(p);if(m){c[m[1]]=(c[m[1]]||0)+1;n++;}});
  var ks=Object.keys(c).sort(function(a,b){return c[b]-c[a];}),top=ks[0],tot=plates.length,s60=(c['60']||0)/Math.max(1,n),sT=((c['01']||0)+(c['10']||0))/Math.max(1,n);
  var kind;
  if(n<Math.max(1,tot*0.4)) kind='nom';
  else if(s60>=0.2) kind='and';
  else if(sT>=0.5) kind='tosh';
  else kind='boshqa';
  return {kind:kind,label:top?((REGION[top]||top)+' '+c[top]+'/'+tot):'raqamda hudud yo\'q'};
}
function paintUnsel(){
  var o=$('wlUnsel'); if(!o) return;
  if(!WL.groups.length){o.innerHTML='<div class="wl-s">Guruhlar ro\'yxati hali yuklanmagan. «Ulanish va texnika guruhlari» bo\'limida «Ulanishni sinash» ni bosing.</div>';return;}
  if(!WL.plates||!Object.keys(WL.plates).length){o.innerHTML='<div class="wl-s">⏳ Guruhlardagi mashinalar ro\'yxati olinmoqda…</div>';if(!WL.testing)test(true).then(function(){if(WL.plates&&Object.keys(WL.plates).length)paintUnsel();});return;}
  var sel=savedGroups().map(String),S={};
  WL.groups.forEach(function(g){if(sel.indexOf(String(g.id))>=0)(WL.plates[g.id]||[]).forEach(function(nm){var p=extractPlate(nm);if(p)S[vkey(p)]=1;});});
  var info=[],empty=0,noplate=0;
  WL.groups.forEach(function(g){
    if(sel.indexOf(String(g.id))>=0) return;
    if(!(g.units>0)){empty++;return;}
    var P=(WL.plates[g.id]||[]).map(function(nm){return extractPlate(nm);}).filter(Boolean);
    if(!P.length){noplate++;return;}
    var miss=P.filter(function(p){return !S[vkey(p)];});
    info.push({g:g,total:P.length,miss:miss,reg:regOf(P)});
  });
  var agg=info.filter(function(x){return !x.miss.length;}),sep=info.filter(function(x){return x.miss.length;});
  var rank={and:0,tosh:1,nom:2,boshqa:3};sep.sort(function(a,b){return rank[a.reg.kind]-rank[b.reg.kind]||b.miss.length-a.miss.length;});
  var oth=sep.filter(function(x){return x.reg.kind==='boshqa';}),rel=sep.filter(function(x){return x.reg.kind!=='boshqa';});
  var tag={and:'✅ Andijon raqamli',tosh:'❓ Toshkent raqamli',nom:'❓ raqami aniq emas',boshqa:'🌍 Boshqa viloyat'};
  var rowH=function(x,btn){return '<tr><td data-label="Guruh"><b>'+E(x.g.name)+'</b></td><td data-label="Hudud">'+tag[x.reg.kind]+'<div class="wl-s">'+E(x.reg.label)+'</div></td><td data-label="Mashina">'+x.total+'</td><td data-label="Dasturda yo\'q"><b>'+x.miss.length+'</b></td><td data-label="Raqamlar">'+E(x.miss.slice(0,3).join(', ')+(x.miss.length>3?' …':''))+'</td><td data-label="">'+(btn?'<button type="button" class="btn sm" data-addg="'+x.g.id+'">➕ Qo\'shish</button>':'')+'</td></tr>';};
  var h='<div class="wl-ok">Tanlanmagan guruhlar tahlili</div><div class="wl-s">🔁 <b>Yig\'ma (takror) guruhlar: '+agg.length+' ta</b> — barcha mashinalari tanlangan guruhlarda allaqachon bor (masalan «BIO TEX EKO», «AND-OBOD»). Qo\'shish shart emas, aks holda ikki marta sanalardi.<br>⚠️ <b>Alohida guruhlar: '+sep.length+' ta</b>, shundan <b>🌍 boshqa viloyat: '+oth.length+'</b>, qolgani (Andijon / Toshkent raqamli / noaniq): <b>'+rel.length+'</b>.<br>⚪ Bo\'sh guruhlar: '+empty+' ta'+(noplate?'; raqami aniqlanmaganlar: '+noplate+' ta':'')+'.</div>';
  if(rel.length) h+='<div class="wl-tw"><table class="data wl-t"><thead><tr><th>Guruh</th><th>Hudud</th><th>Mashina</th><th>Dasturda yo\'q</th><th>Raqamlar</th><th></th></tr></thead><tbody>'+rel.map(function(x){return rowH(x,true);}).join('')+'</tbody></table></div>';
  else h+='<div class="wl-ok">✅ Andijon yoki Toshkent raqamli, dasturda yo\'q guruh topilmadi.</div>';
  if(oth.length) h+='<details class="wl-det"><summary>🌍 Boshqa viloyat guruhlari ('+oth.length+' ta) — Andijon poligonlariga aloqasi yo\'q, qo\'shilmaydi</summary><div class="wl-s">Bular IMG Wialon\'idagi boshqa viloyatlar (Namangan, Navoiy, Toshkent va h.k.) korxonalarining mashinalari. Ularni saqlash bazani ortiqcha ma\'lumot bilan to\'ldirib, hisobotni buzadi. Agar biri Andijon poligoniga kirsa, pastdagi «Tekshirish» uni topadi va qo\'shish mumkin.</div><div class="wl-tw"><table class="data wl-t"><thead><tr><th>Guruh</th><th>Hudud</th><th>Mashina</th><th>Dasturda yo\'q</th><th>Raqamlar</th><th></th></tr></thead><tbody>'+oth.map(function(x){return rowH(x,false);}).join('')+'</tbody></table></div></details>';
  o.innerHTML=h;
}
/* ====== sanani tanlaganda o'zi tekshirish ====== */
async function dayPull(d){
  if(WL.busy){WL.pending=d;return;}
  var m=DB.meta,ids=savedGroups(); if(!ids.length) return;
  WL.busy=true;pill('⏳ '+fd(d)+' Wialon\'dan tekshirilmoqda…','',90000);
  try{
    var res=await fetchDay(d,ids),a=upsertGps(res.rows,true),b=upsertVisits(res.rows.map(function(x){return x._v;}));
    m.wialonPulled=m.wialonPulled||{};m.wialonPulled[d]=Date.now();
    try{var st1=res.stats||{},nG=(DB.gps[d]||[]).length,nV=vCounts()[d]||0;WL.dayNoteFor=d;var dn=$('wlDayNote');
      if(dn)dn.innerHTML='📥 <b>'+fd(d)+'</b>: Wialon <b>'+res.rows.length+'</b> ta qator berdi'+(st1.dup?' (shundan <b>'+st1.dup+'</b> ta takror — dasturda bitta sanaladi)':'')+((st1.tex||st1.noPlate)?', '+((st1.tex||0)+(st1.noPlate||0))+' ta poligon texnikasi/raqamsiz o\'tkazildi':'')+' → GPS +'+a.added+', Tashrif +'+b.added+'. Dasturda hozir: <b>'+nG+'</b> GPS, <b>'+nV+'</b> tashrif.'+(b.unassigned?' <span class="wl-err">⚠️ '+b.unassigned+' ta qatnov tumani aniqlanmagani uchun Tashriflarga tushmadi — pastdagi «❓ Tumani aniqlanmagan geozonalar» dan biriktiring.</span>':'');}catch(e){}
    if(d!==tkToday()){m.wialonFull=m.wialonFull||{};m.wialonFull[d]=res.rows.length;}
    if(a.added||a.updated||b.added||b.updated){try{dirty();}catch(e){} renderNow();pill('✅ '+fd(d)+': GPS +'+a.added+(a.updated?' (yangilandi '+a.updated+')':'')+', Tashrif +'+b.added,'ok',7000);}
    else{renderNow();pill('✅ '+fd(d)+': Wialon bilan bir xil, yangi qatnov yo\'q','ok',4500);}
    if(d===tkToday()){m.wialonLast={at:Date.now(),date:d,txt:'GPS +'+a.added+', Tashrif +'+b.added};}
    paintKpi();paintRecent();autoPaint();
  }catch(e){pill('❌ '+fd(d)+': '+(e.message||e),'err',9000);}
  WL.busy=false;
  if(WL.pending){var p=WL.pending;WL.pending=null;if(p!==d)dayPull(p);}
}
async function resetDay(d){
  if(window.__pgRole==='staff'||typeof DB==='undefined'||!/^\d{4}-\d{2}-\d{2}$/.test(d||'')) return;
  if(WL.busy){pill('⏳ Hozir Wialon yangilanyapti — bir ozdan keyin qayta bosing','err',4500);return;}
  var nG0=(DB.gps[d]||[]).length,nV0=(vCounts()[d]||0);
  if(!confirm(fd(d)+' kunini o\'chirib, Wialon\'dan QAYTADAN olamizmi?\n\nHozir dasturda: '+nG0+' GPS, '+nV0+' tashrif.\nIkkalasi ham o\'chiriladi va Wialon bo\'yicha avtomatik qayta yoziladi.\n(«Ortga qaytariş» tugmasi bilan qaytarish mumkin.)')) return;
  try{snap('Wialon: '+fd(d)+' o\'chirilib qayta olindi');}catch(e){}
  delete DB.gps[d];bustMerged();
  Object.keys(DB.visits||{}).forEach(function(id){var a=DB.visits[id]||[],f=a.filter(function(q){return !(q&&q.tin&&q.tin.date===d);});if(f.length!==a.length)DB.visits[id]=f;});
  try{invalidateVisitCache();}catch(e){}
  var m=DB.meta;if(m.wialonFull)delete m.wialonFull[d];if(m.wialonPulled)delete m.wialonPulled[d];if(m.feedAt)delete m.feedAt[d];
  if(m.wialonRecent)m.wialonRecent=m.wialonRecent.filter(function(x){return x.date!==d;});
  try{var fm=JSON.parse(localStorage.getItem('pgFeedAt')||'{}');delete fm[d];localStorage.setItem('pgFeedAt',JSON.stringify(fm));}catch(e){}
  try{dirty();}catch(e){} renderNow();paintKpi();paintRecent();paintDays();
  pill('🗑 '+fd(d)+' o\'chirildi — Wialon\'dan qaytadan olinmoqda…','ok',60000);
  try{await dayPull(d);}catch(e){}
  if(!(DB.gps[d]||[]).length&&window.__pgFeedSync){try{await window.__pgFeedSync(true);}catch(e){}}   /* to'g'ridan-to'g'ri olinmasa — server arxividan */
  var nG=(DB.gps[d]||[]).length,nV=(vCounts()[d]||0);
  try{dirty();}catch(e){} renderNow();paintKpi();paintRecent();paintDays();
  if(nG) pill('✅ '+fd(d)+' qayta olindi: '+nG+' GPS, '+nV+' tashrif','ok',9000);
  else pill('⚠️ '+fd(d)+': Wialon bu kun uchun ma\'lumot bermadi. «Ortga qaytariş» bilan eski holatni qaytarishingiz mumkin.','err',12000);
}
function maybeDayPull(d){
  var m=DB.meta; if(!m||!m.wialonAuto||window.__pgRole==='staff') return;
  var today=tkToday(); if(!/^\d{4}-\d{2}-\d{2}$/.test(d||'')||d>today) return;
  if(d!==today&&(m.wialonFull||{})[d]!==undefined) return;
  if(d===today){var l=m.wialonLast;if(l&&l.at&&Date.now()-l.at<3*60000)return;}
  dayPull(d);
}
function watchDate(){
  var last=(typeof CUR!=='undefined')?CUR.date:null;
  setInterval(function(){
    if(typeof CUR==='undefined'||typeof DB==='undefined'||!DB.meta||!isReady()) return;
    var d=CUR.date; if(d===last) return; last=d;
    clearTimeout(WL.dt);WL.dt=setTimeout(function(){maybeDayPull(d);},900);
  },1200);
  setInterval(function(){if($('wlCard')&&document.body.getAttribute('data-sec')==='wialon'){paintKpi();paintRecent();}},30000);
    try{new MutationObserver(onOpen).observe(document.body,{attributes:true,attributeFilter:['data-sec']});}catch(e){}
  try{var pw=$('p-wialon');if(pw)new MutationObserver(onOpen).observe(pw,{attributes:true,attributeFilter:['class']});}catch(e){}
}
/* ====== tanlanmagan guruhlarni tekshirish ====== */
async function scanUnsel(){
  var out=$('wlScanOut'),d=$('wlScanDate').value,btn=$('wlScan');
  if(!d){out.innerHTML='<div class="wl-err">Sanani tanlang.</div>';return;}
  btn.disabled=true;out.innerHTML='<div class="wl-s">⏳ Guruhlar ro\'yxati olinmoqda…</div>';
  try{
    if(!WL.plates||!Object.keys(WL.plates).length) await test(true);
    var sel=savedGroups().map(String),uns=WL.groups.filter(function(g){return sel.indexOf(String(g.id))<0&&g.units>0;});
    if(!uns.length){out.innerHTML='<div class="wl-s">Tanlanmagan guruh yo\'q.</div>';btn.disabled=false;return;}
    uns.sort(function(a,b){return b.units-a.units;});
    var take=uns.slice(0,60);
    out.innerHTML='<div class="wl-s">⏳ '+take.length+' ta guruh bo\'yicha '+fd(d)+' hisoboti olinmoqda… (bir daqiqagacha)</div>';
    var res=await fetchDay(d,take.map(function(g){return g.id;}));
    var pg={};take.forEach(function(g){(WL.plates[g.id]||[]).forEach(function(nm){var pl=extractPlate(nm);if(pl){var k=vkey(pl);(pg[k]=pg[k]||[]).push(g.id);}});});
    var have={};(DB.gps[d]||[]).forEach(function(x){have[vkey(x.plate)]=1;});
    var per={},anyRow=0;
    res.rows.forEach(function(r){if(!distForGeo(r.geozone))return;var k=vkey(r.plate),gs=pg[k]||[];if(gs.length)anyRow++;gs.forEach(function(gid){var o=per[gid]=per[gid]||{trips:0,plates:{},fresh:0};o.trips++;o.plates[r.plate]=1;if(!have[k])o.fresh++;});});
    var S2={};WL.groups.forEach(function(g){if(sel.indexOf(String(g.id))>=0)(WL.plates[g.id]||[]).forEach(function(nm){var p=extractPlate(nm);if(p)S2[vkey(p)]=1;});});
    var covered=function(gid){var P=(WL.plates[gid]||[]).map(function(nm){return extractPlate(nm);}).filter(Boolean);return P.length>0&&P.every(function(p){return S2[vkey(p)];});};
    var ids=Object.keys(per).filter(function(gid){return !covered(gid);}).sort(function(a,b){return per[b].trips-per[a].trips;});
    var h='<div class="wl-s">Tekshirildi: '+take.length+' ta tanlanmagan guruh, '+fd(d)+'.'+(uns.length>take.length?' (Eng yirik 60 tasi.)':'')+'</div>';
    if(!ids.length) h+='<div class="wl-ok">✅ Bu kuni tanlanmagan guruhlarning hech birida poligonga qatnov yo\'q. Hozircha ularni qo\'shish shart emas.</div>';
    else h+='<div class="wl-warn">⚠️ Quyidagi tanlanmagan guruhlarda qatnov bor. Ular dasturga tushmayapti:</div><div class="wl-tw"><table class="data wl-t"><thead><tr><th>Guruh</th><th>Mashina</th><th>Qatnov</th><th>Dasturda yo\'q</th><th></th></tr></thead><tbody>'+ids.map(function(gid){var g=take.filter(function(x){return String(x.id)===gid;})[0]||{name:gid,units:0},o=per[gid];return '<tr><td data-label="Guruh"><b>'+E(g.name)+'</b></td><td data-label="Mashina">'+Object.keys(o.plates).length+' ta ('+E(Object.keys(o.plates).slice(0,3).map(function(p){return extractPlate(p)||p;}).join(', '))+')</td><td data-label="Qatnov">'+o.trips+'</td><td data-label="Dasturda yo\'q">'+(o.fresh?'<b>'+o.fresh+'</b>':'0')+'</td><td data-label=""><button type="button" class="btn sm" data-addg="'+gid+'">➕ Qo\'shish</button></td></tr>';}).join('')+'</tbody></table></div><div class="wl-s">«Dasturda yo\'q» — shu qatnovlarning mashinasi tanlangan kunda dasturda hali ko\'rinmaydi. Qo\'shgandan keyin «🔄 Hozir yangilash» ni bosing.</div>';
    out.innerHTML=h;
  }catch(e){out.innerHTML='<div class="wl-err">❌ '+E(e.message||e)+'</div>';}
  btn.disabled=false;
}
/* Server arxivi (Worker har 15 daqiqada olib saqlagan kunlik XLSX): xuddi «Hozir yangilash» dagidek o'qiladi va qo'shiladi (takrorlar qo'shilmaydi) */
function ingest(buf,d,at){
  var res=parseXlsx(buf);
  var a=upsertGps(res.rows,true),b=upsertVisits(res.rows.map(function(x){return x._v;}));
  var m=DB.meta;m.wialonPulled=m.wialonPulled||{};m.wialonFull=m.wialonFull||{};
  m.wialonPulled[d]=at||Date.now();if(d!==tkToday())m.wialonFull[d]=res.rows.length;   /* server fayli vaqti: ikki oynada bir xil bo'ladi (ziddiyat bo'lmaydi) */
  /* «Oxirgi yangilanish» server Wialon'dan olgan vaqtni ko'rsatsin (39 daqiqa oldin qolib ketmasin) */
  if(d===tkToday()&&at){var l0=m.wialonLast;if(!l0||!l0.at||at>l0.at){m.wialonLast={at:at,date:d,txt:'Server arxividan: GPS +'+(a.added||0)+', Tashrif +'+(b.added||0)};}}
  var chg=a.added||a.updated||b.added||b.updated;
  if(window.__pgRole!=='staff'&&chg){try{dirty();}catch(e){}}                 /* yangilik bo'lmasa bazaga yozmaymiz */
  try{paintKpi();paintRecent();paintDays();paintUnk();}catch(e){}
  if(chg)renderSoon();
  return {rows:res.rows.length,gAdded:a.added||0,gUpd:a.updated||0,vAdded:b.added||0,vUpd:b.updated||0,unas:b.unassigned||0};
}
window.__pgWialon={ago:ago,hms:hms,ingest:ingest,savedGroups:savedGroups,visitsClean:visitsClean,reconcileDates:reconcileDates,cleanModal:cleanModal,touch:dirty,followDay:followDay,pill:pill,setDay:setDay,curDay:curDay,renderNow:renderNow,gpsVisDiag:gpsVisDiag,dedupVisits:dedupVisits,cmpExcelFile:cmpExcelFile,xlfApply:xlfApply,bustMerged:bustMerged,scopeRepaint:scopeRepaint,visDayModal:visDayModal,xlsxMergeZip:xlsxMergeZip,saveExcelParts:saveExcelParts,adaptiveFetch:adaptiveFetch,cancelJob:cancelJob,xlsPartial:xlsPartial,scope:scope,setScope:setScope,cityId:cityId,dayStat:dayStat,monDaysModal:monDaysModal,gpsDayModal:gpsDayModal,monVehModal:monVehModal,gpsDayExcel:gpsDayExcel,scv:scv,monthStat:monthStat,xlsMonthDb:xlsMonthDb,xlsMonthWialon:xlsMonthWialon,syncDay:syncDay,vCounts:vCounts,nf:nf,markVerified:markVerified,replaceDayRows:replaceDayRows,bulkRun:bulkRun,probeOldest:probeOldest,arcRefresh:arcRefresh,dlExcel:dlExcel,regOf:regOf,addDays:addDays,monthDays:monthDays,deleteDay:deleteDay,resetDay:resetDay,compareDay:compareDay,cmpAddMissing:cmpAddMissing,monDrill:monDrill,dayBreakdown:dayBreakdown,paintMonth:paintMonth,statusReport:statusReport,sendStatus:sendStatus,paintUnk:paintUnk,saveUnk:saveUnk,mfyBuild:mfyBuild,unsettled:unsettled,paintDays:paintDays,paintUnsel:paintUnsel,sameVal:sameVal,wfetch:wfetch,watchDate:watchDate,dayPull:dayPull,maybeDayPull:maybeDayPull,paintKpi:paintKpi,paintRecent:paintRecent,notifyRun:notifyRun,scanUnsel:scanUnsel,gapDays:gapDays,parseXlsx:parseXlsx,upsertGps:upsertGps,upsertVisits:upsertVisits,autoRun:autoRun,setAuto:setAuto,isAutoDev:isAutoDev,tkToday:tkToday,tkPrev:tkPrev};
bootAuto();
var ra=window.renderAll;
if(typeof ra==='function'&&!ra.__wl){var w=function(){var r=ra.apply(this,arguments);try{build();}catch(e){}return r;};w.__wl=1;window.renderAll=w;}
})();

/*WL-END*/
