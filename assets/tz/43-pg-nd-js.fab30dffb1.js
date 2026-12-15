
(function(){
/* ===== YANGI DIZAYN (nd): almashtirish tugmasi, salomlashish, ko'rsatkich (gauge), sanoq animatsiyasi ===== */
var LS=localStorage,H=document.documentElement;
function on(){return LS.getItem('pgNd')!=='0';}
function skinFix(){
  try{var T=window.__pgTheme;if(!T||!T.skin)return;var s=T.skin();
    if(on()){if(s!=='v4'&&s!=='v3'){LS.setItem('pgNdPrev',s);T.setSkin(s==='aurora'?'v3':'v4');}}
    else{var p=LS.getItem('pgNdPrev');if(p&&p!==s){LS.removeItem('pgNdPrev');T.setSkin(p);}}
  }catch(e){}
}
function lbl(){return on()?'🕰 Eski dizayn':'✨ Yangi dizayn';}
function tab(k){var t=document.querySelector('.tab[data-t="'+k+'"]');if(matchMedia('(max-width:800px)').matches){var m=document.querySelector('.mh-tile[data-go="'+k+'"]');if(m){m.click();return;}}if(t)t.click();}
function setNd(v){LS.setItem('pgNd',v?'1':'0');H.classList.toggle('nd',v);skinFix();paintSw();try{if(document.getElementById('p-dash').classList.contains('active'))window.dxRender();}catch(e){}}
function paintSw(){['ndSw','ndSwM'].forEach(function(id){var b=document.getElementById(id);if(b){b.textContent=id==='ndSwM'?(on()?'🕰':'✨'):lbl();b.title=on()?'Eski dizaynga qaytish':'Yangi dizaynga o\'tish';}});}
function buttons(){
  try{
    var f=document.querySelector('nav.tabs .sb-foot');
    if(f&&!document.getElementById('ndSw')){var b=document.createElement('button');b.type='button';b.id='ndSw';b.className='btn ghost sm';b.style.cssText='width:100%;margin-top:6px';var site=document.getElementById('sbSite');f.insertBefore(b,site||null);b.onclick=function(){setNd(!on());};}
    var mh=document.getElementById('mHead');
    if(mh&&!document.getElementById('ndSwM')){var m=document.createElement('button');m.type='button';m.id='ndSwM';mh.insertBefore(m,document.getElementById('mCloud')||null);m.onclick=function(){setNd(!on());};}
    paintSw();
  }catch(e){}
}
function fmt(n,d){d=d||0;var s=(Math.round(n*Math.pow(10,d))/Math.pow(10,d)).toFixed(d);var p=s.split('.');p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,' ');return p.join(d?',':'');}
function greet(){var h=new Date().getHours();return h<5?'Xayrli tun':h<12?'Xayrli tong':h<18?'Xayrli kun':'Xayrli kech';}
var MN=['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'],WD=['yakshanba','dushanba','seshanba','chorshanba','payshanba','juma','shanba'];
function clock(){var c=document.getElementById('ndClock');if(!c)return;var d=new Date();c.firstChild.nodeValue=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');}
function widgets(){
  var box=document.getElementById('dxBox');if(!box||!on())return;
  var hero=box.querySelector('.dx-hero');if(!hero||box.querySelector('.nd-row'))return;
  var c=window.__dxLast||{},T=c.T||{},reg=+T.reg||0,act=+T.act||0,pct=reg?Math.min(100,Math.round(act/reg*100)):0;
  var d=new Date(),R=70,L=Math.PI*R;
  var row=document.createElement('div');row.className='nd-row';
  row.innerHTML='<div class="nd-greet"><small>'+WD[d.getDay()]+', '+d.getDate()+'-'+MN[d.getMonth()]+' '+d.getFullYear()+'</small><h3>'+greet()+'! 👋</h3><p>Andijon viloyati poligonlari kunlik nazorati. Bugungi ishni shu yerdan boshlang.</p>'
   +'<div class="nd-clock" id="ndClock">--:--<span>Andijon vaqti</span></div>'
   +'<div class="nd-q"><button type="button" data-k="daftar">📓 Kunlik daftar</button><button type="button" data-k="solishtirish">⚖️ Solishtirish</button><button type="button" data-k="gps">🛰 GPS</button><button type="button" data-k="hisobot">📊 Rahbar hisoboti</button></div></div>'
   +'<div class="nd-gauge"><svg viewBox="0 0 180 104" aria-hidden="true"><defs><linearGradient id="ndGg" x1="0" x2="1"><stop offset="0" stop-color="#1f4a96"/><stop offset=".6" stop-color="#c8a24a"/><stop offset="1" stop-color="#f5d77a"/></linearGradient></defs>'
   +'<path d="M20 94 A70 70 0 0 1 160 94" fill="none" stroke="var(--pm-s3)" stroke-width="16" stroke-linecap="round"/>'
   +'<path class="arc" d="M20 94 A70 70 0 0 1 160 94" fill="none" stroke="url(#ndGg)" stroke-width="16" stroke-linecap="round" stroke-dasharray="'+L.toFixed(1)+'" stroke-dashoffset="'+L.toFixed(1)+'"/>'
   +'<text x="90" y="82" text-anchor="middle" font-size="30" font-weight="800" fill="var(--pm-t0)"><tspan class="nd-pct">0</tspan>%</text></svg>'
   +'<div><b>Texnika faolligi</b><p>Tanlangan davrda ishlagan mashinalarning ro\'yxatdagi mashinalarga nisbati.</p><div class="nd-lg"><span><i style="background:#c8a24a"></i>Faol: <b style="display:inline">'+fmt(act)+'</b> ta</span><span><i style="background:var(--pm-s3)"></i>Ro\'yxatda: <b style="display:inline">'+fmt(reg)+'</b> ta</span></div></div></div>';
  hero.parentNode.insertBefore(row,hero.nextSibling);
  row.querySelectorAll('.nd-q button').forEach(function(b){b.onclick=function(){tab(b.getAttribute('data-k'));};});
  clock();
  var arc=row.querySelector('.arc'),pt=row.querySelector('.nd-pct');
  requestAnimationFrame(function(){requestAnimationFrame(function(){arc.style.strokeDashoffset=(L*(1-pct/100)).toFixed(1);});});
  count(pt,pct,0);
}
function count(el,v,dg){if(!el)return;var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;if(rm||!v){el.textContent=fmt(v,dg);return;}var t0=performance.now();(function tick(t){var k=Math.min(1,(t-t0)/1000),e=1-Math.pow(1-k,3);el.textContent=fmt(v*e,dg);if(k<1)requestAnimationFrame(tick);})(t0);}
function counts(){if(!on())return;document.querySelectorAll('#dxBox .dx-kpi .dx-count').forEach(function(el){count(el,+el.dataset.v||0,+el.dataset.d||0);});}
function wrap(){
  var f=window.dxRender;if(typeof f!=='function'||f.__nd)return;
  var w=function(){var r=f.apply(this,arguments);try{widgets();counts();}catch(e){}return r;};w.__nd=1;window.dxRender=w;
}
function init(){buttons();skinFix();wrap();try{if(document.getElementById('p-dash').classList.contains('active'))window.dxRender();}catch(e){}}
wrap();
if(document.readyState==='complete')setTimeout(init,50);else addEventListener('load',function(){setTimeout(init,50);});
setInterval(function(){buttons();wrap();clock();},2000);
})();
