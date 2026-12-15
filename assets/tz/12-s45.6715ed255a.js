
(function(){
var MQ=window.matchMedia('(max-width:800px)');
var TILES=[['dash','🏠','Boshqaruv paneli','big','Umumiy ko\'rsatkichlar va grafiklar'],['daftar','📓','Kunlik daftar','','Qatnovlarni yozish'],['yangilik','📰','Sayt yangiliklari','','Yangilik va rasm qo\'shish'],['site','🌐','Asosiy sahifa (sayt)','','Fuqarolar ko\'radigan sayt'],['wialon','🛰','Wialon','','GPS avtomatik · yangilash'],['gps','🛰','GPS','','GPS ma\'lumotlari'],['solishtirish','⚖️','Solishtirish','','Daftar va GPS farqi'],['texnika','🚚','Texnikalar ro\'yxati','','DXSH va tuman bo\'yicha'],['hisobot','📊','Rahbar hisoboti','','Tuman va DXSH · PDF'],['mashinalar','🛠','Mashinalar','','Raqam, m³, biriktirish'],['maydon','🗺','Poligon maydoni','','Gektar va zichlik'],['oyliksvod','📅','Oylik svod','','Tuman kesimida'],['oylik','📊','Oyma-oy hisobot','','GPS, daftar va DXSH'],['lokatsiya','📍','Lokatsiyalar','','Tuman joylashuvi va yo\'l'],['xodim','👥','Xodimlar','','Ro\'yxat va tug\'ilgan kunlar'],['jamlanma','📋','Jamlanma','sm'],['tashrif','📈','Tashriflar','sm'],['sozlamalar','⚙️','Sozlamalar','sm'],['__save','☁️','Hozir saqlash','sm'],['__lang','🌐','Til: Lotin / Кирилл','sm']];
var cache={};
function $(i){return document.getElementById(i);}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function labelTables(){
  if(!MQ.matches)return;
  document.querySelectorAll('.panel table').forEach(function(tb){
    var hr=tb.querySelector('thead tr:last-child');if(!hr)return;
    var h=[].map.call(hr.children,function(c){return (c.textContent||'').trim();});
    tb.querySelectorAll('tbody tr').forEach(function(tr){[].forEach.call(tr.children,function(td,i){if(td.tagName==='TD'&&!td.hasAttribute('colspan')&&h[i]&&td.getAttribute('data-label')!==h[i])td.setAttribute('data-label',h[i]);});});
  });
}
var lt=null;function laterLabel(){clearTimeout(lt);lt=setTimeout(labelTables,120);}
function unwritten(date){
  if(cache[date])return cache[date];
  var d0=CUR.date,res={n:0,per:[]};
  try{CUR.date=date;var merged=mergedGpsForDay(date);
    (DB.districts||[]).forEach(function(d){
      if(d.active===false||/^andijon shahar/i.test(d.name))return;
      var all=compareGlobal(merged,d.id),c=0;
      all.forEach(function(r){if(r.status==='bad')c+=(r.missingTimes&&r.missingTimes.length)?r.missingTimes.length:1;});
      if(c){res.per.push([d.name.replace(/ tumani$| shahar$/i,''),c]);res.n+=c;}
    });
  }finally{CUR.date=d0;}
  return cache[date]=res;
}
window.__pgUnwritten=function(d){delete cache[d];return unwritten(d);};
function buildHome(){
  var h=$('mHome');if(!h)return;
  var tiles='<div class="mh-grid">'+TILES.map(function(t){return '<button class="mh-tile '+(t[3]||'')+'" data-go="'+t[0]+'"><i>'+t[1]+'</i>'+(t[4]?'<div class="mh-tx"><span>'+t[2]+'</span><em>'+t[4]+'</em></div>':'<span>'+t[2]+'</span>')+'</button>';}).join('')+'<button class="mh-tile sm out" id="mOut"><i>🚪</i><span>Chiqish</span></button></div>';
  h.innerHTML='<div class="mh-alert'+(localStorage.getItem('pgMhAlert')==='0'?'':' mh-col')+'" id="mAlert"><button type="button" class="mh-ah" id="mAh"><span class="mh-ai">⚠️</span><span class="mh-at"><b>Yozilmagan qatnovlar</b><small id="mSum">⏳ Hisoblanmoqda…</small></span><span class="mh-ac">⌄</span></button><div class="mh-ab"><div id="mDays" class="mh-scroll"></div></div></div>'+tiles;
  var dates=[];
  for(var k=1;k<=6&&dates.length<4;k++){var dt=isoLocal(new Date(Date.now()-k*86400000));if((DB.gps&&DB.gps[dt]&&DB.gps[dt].length)||(DB.journal&&DB.journal[dt]&&Object.keys(DB.journal[dt]).length))dates.push(dt);}
  var WD=['Yakshanba','Dushanba','Seshanba','Chorshanba','Payshanba','Juma','Shanba'];
  function dayCard(d,u){
    var per=u.per.slice().sort(function(a,b){return b[1]-a[1];}),sev=u.n>=50?'hi':(u.n>=20?'mid':'lo'),tags='';
    per.slice(0,3).forEach(function(p){var ill=/noqonuniy/i.test(p[0]);tags+='<i class="mh-tg'+(ill?' x':'')+'">'+(ill?'🚫 ':'')+esc(p[0].replace(/\s*\(noqonuniy\)/i,''))+' <b>'+p[1]+'</b></i>';});
    if(per.length>3)tags+='<i class="mh-tg m">+'+(per.length-3)+' tuman</i>';
    var wd=WD[new Date(d+'T00:00:00').getDay()]||'';
    return '<button class="mh-day '+sev+'" data-day="'+d+'"><span class="mh-dd"><b>'+ddmm(d).slice(0,5)+'</b><small>'+wd+'</small></span><span class="mh-n">'+u.n+'</span><span class="mh-bar"><i style="width:'+Math.min(100,Math.round(u.n*100/80))+'%"></i></span><span class="mh-tags">'+tags+'</span></button>';
  }
  var out='',tot=0,i=0;
  setTimeout(function step(){
    var box=$('mDays'),sm=$('mSum');if(!box)return;
    if(i>=dates.length){
      if(sm)sm.textContent=tot?(tot+' ta · oxirgi '+dates.length+' kun'):'✅ Yozilmagan qatnov yo\'q';
      box.innerHTML=out||'<div class="mh-ok">✅ Oxirgi kunlarda yozilmagan qatnov yo\'q.</div>';return;}
    var d=dates[i++];
    window.__pgUnwAsync(d,function(u){
      try{if(u.n){out+=dayCard(d,u);tot+=u.n;}}catch(e){}
      var bx=$('mDays'),s2=$('mSum');if(bx)bx.innerHTML=out;
      if(s2&&i<dates.length)s2.textContent='⏳ '+i+'/'+dates.length+'… '+(tot?tot+' ta':'');
      setTimeout(step,20);
    });
    return;
  },900);
}
function title(t){var el=$('mTitle');if(el)el.textContent=t||'Poligon nazorat';}
function openSec(t,label){
  var tab=document.querySelector('.tab[data-t="'+t+'"]');if(tab)tab.click();
  document.body.classList.remove('m-home');document.body.setAttribute('data-sec',t);title(label||(tab?tab.textContent.trim():''));window.scrollTo(0,0);laterLabel();
}
function goHome(){document.body.classList.add('m-home');document.body.removeAttribute('data-sec');title('Poligon nazorat');buildHome();window.scrollTo(0,0);}
function setup(){
  var nav=document.querySelector('nav.tabs');if(nav)nav.classList.add('m-tabs');
  $('mBack').onclick=goHome;
  var ft=document.querySelector('footer.rm-footer');if(ft)document.body.appendChild(ft);
  var lhd=document.querySelector('header.letterhead'),mn=document.querySelector('body > main');if(lhd&&$('mHead'))lhd.parentNode.insertBefore($('mHead'),lhd);if(mn&&$('mHome'))mn.parentNode.insertBefore($('mHome'),mn);
  var tbx=document.querySelector('.toolbar');if(tbx&&!$('mTbToggle')){var tg=document.createElement('button');tg.id='mTbToggle';tg.type='button';tg.className='btn';tg.textContent='⋯ Amallar (saqlash, Excel, PDF)';tg.onclick=function(){tbx.classList.toggle('tb-open');};tbx.appendChild(tg);}
  $('mCloud').onclick=function(){var b=$('fbNow');if(b)b.click();};
  $('mHome').addEventListener('click',function(e){
    var g=e.target.closest('[data-go]'),d=e.target.closest('[data-day]');
    if(g){var gk=g.getAttribute('data-go');if(gk==='__lang'){var fl=$('fbLang');if(fl)fl.click();}else if(gk==='__save'){var fnw=$('fbNow');if(fnw)fnw.click();}else openSec(gk,(g.querySelector('span')||g).textContent.trim());}
    else if(d){try{setCurDate(d.getAttribute('data-day'));}catch(x){}openSec('solishtirish','⚖️ Solishtirish');}
    else if(e.target.closest('#mOut')){var o=$('fbOut');if(o)o.click();}
  });
  var m=$('fbMsg');if(m)new MutationObserver(function(){$('mCloud').textContent=m.textContent.replace(/\s*\(.*?\)\s*$/,'')||'☁️';}).observe(m,{childList:true,characterData:true,subtree:true});
  var pr=document.querySelectorAll('.panel');pr.forEach(function(p){new MutationObserver(laterLabel).observe(p,{childList:true,subtree:true});});
  var d0=window.dirty;if(typeof d0==='function')window.dirty=function(){cache={};return d0.apply(this,arguments);};
  function apply(){if(MQ.matches){if(!document.body.classList.contains('m-init')){document.body.classList.add('m-init','m-home');buildHome();}laterLabel();}else{document.body.classList.remove('m-home');}}
  if(MQ.addEventListener)MQ.addEventListener('change',apply);else MQ.addListener(apply);
  apply();
  var ra=window.renderAll;if(typeof ra==='function')window.renderAll=function(){var r=ra.apply(this,arguments);laterLabel();try{if(document.body.classList.contains('m-home')){clearTimeout(window.__bhT);window.__bhT=setTimeout(buildHome,350);}}catch(e){}return r;};
}
window.addEventListener('load',function(){try{setup();}catch(e){console.error('mobil qatlam',e);}});
})();
