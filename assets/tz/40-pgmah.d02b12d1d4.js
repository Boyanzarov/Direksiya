
(function(){
var WKU=function(){try{return (localStorage.getItem('pgWorker')||'https://direksiyapoligonbot.rumaysoyim.workers.dev').replace(/\/$/,'');}catch(e){return '';}};
var E=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
var D=null,flt='all',q='',dsel='',open={},busy=false;
var css=document.createElement('style');css.textContent='#mhFab{position:fixed;left:12px;bottom:76px;z-index:900;background:#0b6b4f;color:#fff;border:0;border-radius:24px;padding:10px 14px;font:700 13px system-ui;box-shadow:0 4px 14px rgba(0,0,0,.3);display:none}@media(max-width:900px){#mhFab{display:block}}'
+'#mhBox{position:fixed;inset:0;z-index:5000;background:#f4f6f8;color:#14202b;overflow:auto;font:14px system-ui;display:none}#mhBox.on{display:block}'
+'#mhBox .mh-in{max-width:1100px;margin:0 auto;padding:14px}#mhBox h2{margin:0;font-size:19px}.mh-top{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:10px 0}.mh-top input,.mh-top select{padding:9px 10px;border:1px solid #c6cfd8;border-radius:9px;font:inherit;background:#fff}.mh-top input[type=text]{flex:1;min-width:150px}'
+'.mh-b{padding:9px 13px;border:0;border-radius:9px;background:#0b6b4f;color:#fff;font:700 13px system-ui;cursor:pointer}.mh-b.g{background:#e3e8ed;color:#14202b}.mh-b.on{background:#14202b;color:#fff}'
+'.mh-ch{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 10px}.mh-c{border:2px solid #d5dde4;background:#fff;border-radius:12px;padding:9px 13px;cursor:pointer;min-width:130px}.mh-c.on{border-color:#0b6b4f;background:#e6f4ee}.mh-c b{display:block;font-size:14px}.mh-c span{font-size:12px;color:#4a5b6a}.mh-c i{display:block;height:5px;border-radius:3px;background:#f2c7c2;margin-top:5px;overflow:hidden}.mh-c i u{display:block;height:100%;background:#2aa564}'
+'.mh-k{display:flex;gap:8px;flex-wrap:wrap;margin:8px 0}.mh-k div{background:#fff;border-radius:10px;padding:8px 14px;box-shadow:0 1px 3px rgba(0,0,0,.08)}.mh-k b{display:block;font-size:20px}'
+'.mh-d{background:#fff;border-radius:12px;margin:10px 0;box-shadow:0 1px 3px rgba(0,0,0,.08);overflow:hidden}.mh-dh{padding:12px 14px;font-weight:800;display:flex;justify-content:space-between;gap:8px;background:#eaf2ee}'
+'.mh-r{border-top:1px solid #edf0f3;padding:9px 14px;cursor:pointer}.mh-r .l{display:flex;justify-content:space-between;gap:8px;align-items:center}.mh-s{font-weight:800;white-space:nowrap}.mh-s.y{color:#0b7a3e}.mh-s.n{color:#c0261c}.mh-dx{font-size:12px;color:#51616f;margin-top:2px}'
+'.mh-r.no{background:#fff5f4}.mh-x{padding:8px 0 4px;font-size:13px;cursor:default}.mh-x table{border-collapse:collapse;width:100%;margin:4px 0}.mh-x td,.mh-x th{padding:4px 6px;border-bottom:1px solid #eef1f4;text-align:left}.mh-x svg{background:#eef3f0;border-radius:8px;margin-top:6px}.mh-live{color:#0b7a3e;font-weight:700}'
+'.mh-g{display:flex;gap:3px;margin:6px 0;flex-wrap:wrap}.mh-g div{width:34px;text-align:center;font-size:10px;border-radius:5px;padding:3px 0;background:#f1d1ce;color:#7a1d16}.mh-g div.v{background:#bfe8d0;color:#0b5a30}.mh-sm{display:inline-flex;gap:2px;margin-left:6px;vertical-align:middle}.mh-sm i{width:6px;height:12px;border-radius:2px;background:#f1c1bd}.mh-sm i.v{background:#2aa564}';
document.head.appendChild(css);
function fmt(s){s=Math.round(s);var h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?h+' soat '+m+' daq':(m?m+' daq':s+' s');}
function today(){return new Date(Date.now()+5*3600e3).toISOString().slice(0,10);}
async function api(p,opt){var t=await window.__fbToken();var r=await fetch(WKU()+p,Object.assign({headers:{Authorization:'Bearer '+t}},opt||{}));var j={};try{j=await r.json();}catch(e){}if(!r.ok||j.ok===false)throw new Error(j.error||('HTTP '+r.status));return j;}
function svg(m){var pts=m.p;if(!pts||pts.length<3)return '';var xs=pts.map(function(a){return a[0];}),ys=pts.map(function(a){return a[1];}),x0=Math.min.apply(0,xs),x1=Math.max.apply(0,xs),y0=Math.min.apply(0,ys),y1=Math.max.apply(0,ys),w=280,h=160,k=Math.min((w-16)/((x1-x0)||1e-6),(h-16)/((y1-y0)||1e-6));
 var d=pts.map(function(a,i){return (i?'L':'M')+(8+(a[0]-x0)*k).toFixed(1)+' '+(h-8-(a[1]-y0)*k).toFixed(1);}).join('')+'Z';
 return '<div><b>Geozona shakli</b></div><svg width="'+w+'" height="'+h+'"><path d="'+d+'" fill="'+(m.visited?'#7fd3a2':'#f2a29b')+'" fill-opacity=".6" stroke="'+(m.visited?'#0b7a3e':'#c0261c')+'" stroke-width="2"/></svg>';}
function mapLink(m){return m.c?' <a target="_blank" rel="noopener" href="https://www.google.com/maps?q='+m.c[1]+','+m.c[0]+'">📍 Xaritada</a>':'';}
function small(m){return '<span class="mh-sm">'+m.g.map(function(x){return '<i class="'+(x.v?'v':'')+'"></i>';}).join('')+'</span>';}
function vtab(vs){return '<table><tr><th>Mashina</th><th>DXSH</th><th>Kirdi</th><th>Chiqdi</th><th>Turdi</th></tr>'+vs.map(function(v){return '<tr><td><b>'+E(v.plate)+'</b></td><td>'+E(v.dxsh||'—')+'</td><td>'+v.tin+'</td><td>'+(v.live?'<span class="mh-live">hozir ichida</span>':v.tout)+'</td><td>'+fmt(v.sec)+'</td></tr>';}).join('')+'</table>';}
function render(){
 var box=document.getElementById('mhBody'),chips=document.getElementById('mhChips');if(!box||!D)return;
 var all=D.districts,tot=0,dn=0;all.forEach(function(d){tot+=d.total;dn+=d.done;});
 chips.innerHTML='<div class="mh-c'+(dsel?'':' on')+'" data-ds=""><b>🗺 Butun viloyat</b><span>'+dn+' / '+tot+' mahalla kirilgan</span><i><u style="width:'+(tot?Math.round(dn*100/tot):0)+'%"></u></i></div>'+all.map(function(d){return '<div class="mh-c'+(dsel===d.d?' on':'')+'" data-ds="'+E(d.d)+'"><b>'+E(d.d)+'</b><span>'+d.done+' / '+d.total+' kirilgan</span><i><u style="width:'+(d.total?Math.round(d.done*100/d.total):0)+'%"></u></i></div>';}).join('');
 var ds=all.filter(function(d){return !dsel||d.d===dsel;}),t2=0,d2=0;ds.forEach(function(d){t2+=d.total;d2+=d.done;});
 var h='<div class="mh-k"><div><b>'+t2+'</b>mahalla</div><div><b style="color:#0b7a3e">'+d2+'</b>kirilgan</div><div><b style="color:#c0261c">'+(t2-d2)+'</b>kirilmagan</div></div>';
 if(!D.hasToza)h+='<div class="mh-d" style="padding:12px;color:#a35a00">Toza Makon ro\'yxati hali ulanmagan: egasi «🔁 Toza Makon ro\'yxatini yangilash» tugmasini bossin (Cloudflare\'da TOZA_USER va TOZA_PASS kerak).</div>';
 if(D.histDays<3)h+='<div class="mh-d" style="padding:12px;color:#a35a00">Kunlar bo\'yicha grafik va to\'liq mahalla ro\'yxati uchun egasi «📥 Oxirgi 7 kunni yuklash» tugmasini bir marta bossin.</div>';
 if(!all.length)h+='<div class="mh-d" style="padding:14px">Hali ma\'lumot yo\'q. Egasi «🔄 Yangilash» va «📥 Oxirgi 7 kunni yuklash» tugmalarini bossin.</div>';
 ds.forEach(function(d){
  var rows=d.mh.filter(function(m){return (flt==='all'||(flt==='no'?!m.visited:m.visited))&&(!q||(m.n+' '+m.dx.join(' ')+' '+m.vis.map(function(v){return v.plate;}).join(' ')).toLowerCase().indexOf(q)>=0);});
  if(!rows.length)return;
  h+='<div class="mh-d"><div class="mh-dh"><span>'+E(d.d)+'</span><span>'+d.done+' / '+d.total+'</span></div>';
  rows.forEach(function(m){
   var id=d.d+'|'+m.n,o=open[id];
   h+='<div class="mh-r'+(m.visited?'':' no')+'" data-m="'+E(id)+'"><div class="l"><span><b>'+E(m.n)+'</b>'+small(m)+'</span>'+(m.visited?'<span class="mh-s y">✅ '+m.vis.length+' marta · '+fmt(m.total)+'</span>':'<span class="mh-s n">❌ kirilmadi</span>')+'</div>'+((m.veh&&m.veh.length?'<div class="mh-dx">🚛 '+E(m.veh.slice(0,4).map(function(v){return v.p;}).join(', '))+(m.dx.length?' · '+E(m.dx.join(', ')):'')+'</div>':(m.dx.length?'<div class="mh-dx">🏢 '+E(m.dx.join(', '))+'</div>':'')));
   if(o){h+='<div class="mh-x" onclick="event.stopPropagation()"><b>Oxirgi 7 kun (yashil — kirgan)</b><div class="mh-g">'+m.g.map(function(x){return '<div class="'+(x.v?'v':'')+'">'+x.d+'<br>'+x.w+'</div>';}).join('')+'</div>'
    +'<b>Bu mahallaga yuradigan texnikalar (oxirgi 7 kun)</b>'+(m.veh&&m.veh.length?'<table><tr><th>Mashina</th><th>Marta</th><th>Oxirgi kirish</th></tr>'+m.veh.map(function(v){return '<tr><td><b>'+E(v.p)+'</b></td><td>'+v.n+'</td><td>'+E(v.last)+'</td></tr>';}).join('')+'</table>':'<div>7 kun ichida birorta mashina kirmagan.</div>')+(m.fleet&&m.fleet.length?'<div style="margin:4px 0"><b>'+E(m.co)+' texnikalari ('+m.fleet.length+'):</b> '+E(m.fleet.join(', '))+'</div>':'')
    +'<b>Bugungi kirishlar</b>'+(m.vis.length?vtab(m.vis):'<div>Bu kuni birorta mashina kirmagan.</div>')
    +(m.hud.length?'<b>Ko\'chalar / hududlar ('+m.hud.filter(function(x){return x.visited;}).length+' / '+m.hud.length+' bugun kirilgan)</b><table><tr><th>Ko\'cha / hudud</th><th>Bugun</th><th>7 kunda</th></tr>'+m.hud.slice().sort(function(a,b){return (a.visited-b.visited)||a.n.localeCompare(b.n);}).map(function(x){return '<tr><td>'+E(x.n.replace(/\s*\(SUB-MFY\)/i,''))+'</td><td>'+(x.visited?'✅ '+x.vis.map(function(v){return v.tin;}).join(', ')+' · '+fmt(x.total):'❌ kirilmadi')+'</td><td>'+(x.d7?x.d7+' kun':'—')+'</td></tr>';}).join('')+'</table>':'<div style="margin:4px 0;color:#a35a00">Ko\'chalar ro\'yxati yo\'q: egasi «🗺 Wialon geozonalarini o\'qish» tugmasini bossin.</div>')
    +svg(m)+mapLink(m)+'</div>';}
   h+='</div>';
  });
  h+='</div>';
 });
 box.innerHTML=h;
}
async function load(){
 var b=document.getElementById('mhBody');b.innerHTML='<div class="mh-d" style="padding:14px">Yuklanmoqda…</div>';
 try{D=await api('/mah/day?date='+document.getElementById('mhDate').value);
  document.getElementById('mhAt').textContent=D.at?('Yangilangan: '+new Date(D.at).toLocaleTimeString('uz',{hour:'2-digit',minute:'2-digit'})):'Server hali ma\'lumot yig\'magan';
  render();}catch(e){b.innerHTML='<div class="mh-d" style="padding:14px;color:#c0261c">'+E(e.message)+'</div>';}
}
async function act(path,msg){if(busy)return;busy=true;var s=document.getElementById('mhMsg');s.style.color='#5a6b7a';s.textContent='⏳ '+msg;try{var r=await api(path,{});var t='✅ Tayyor';if(r.toza)t+=' · Toza Makon: '+r.toza.districts+' tuman, '+r.toza.mahalla+' mahalla';if(r.tozaErr)t+=' · ⚠ Toza Makon: '+r.tozaErr;if(r.hist!=null)t+=' · tarix: '+r.hist+' kirish';if(r.rows!=null)t+=' · bugun: '+r.rows+' kirish';if(r.tpl)t+=' · shablon: '+r.tpl;if(r.tried)t+=' · sinov: '+r.tried;if(r.sheets)t+=' · jadvallar: '+r.sheets;if(r.head)t+=' · sarlavha: '+r.head;if(r.sample1)t+=' · qatorlar: '+r.sample1;if(r.groups!=null)t+=' · DXSH guruhlari: '+r.groups;if(r.sample)t+=' · namuna: '+r.sample;if(r.zonesErr)t+=' · ⚠ geozona: '+r.zonesErr;s.style.color=(r.tozaErr||r.zonesErr)?'#a35a00':'#0b7a3e';s.textContent=t;}catch(e){s.style.color='#c0261c';s.textContent='❌ '+e.message;}busy=false;await load();}
async function hist(){if(busy)return;busy=true;var s=document.getElementById('mhMsg'),ok=0,bad=[];
 for(var i=7;i>=1;i--){var d=new Date(Date.now()+5*3600e3-i*86400e3).toISOString().slice(0,10);s.style.color='#5a6b7a';s.textContent='⏳ Tarix: '+(8-i)+'/7 ('+d+') olinmoqda… har kun ~1 daqiqagacha';
  try{var r=await api('/mah/run?day='+d,{});ok++;}catch(e){bad.push(d+': '+e.message);}}
 s.style.color=bad.length?'#a35a00':'#0b7a3e';s.textContent=(bad.length?'⚠ ':'✅ ')+'Tarix: '+ok+'/7 kun olindi'+(bad.length?' · '+bad.slice(0,2).join(' | '):'');busy=false;await load();}
function build(){
 var el=document.createElement('div');el.id='mhBox';
 el.innerHTML='<div class="mh-in"><div class="mh-top"><h2>🏘 Mahallalar — viloyat bo\'yicha</h2><span style="flex:1"></span><button class="mh-b g" id="mhX">✖ Yopish</button></div>'
 +'<div class="mh-top"><input type="date" id="mhDate"><input type="text" id="mhQ" placeholder="Mahalla, mashina yoki DXSH qidirish"></div><div class="mh-ch" id="mhChips"></div>'
 +'<div class="mh-top"><button class="mh-b on" data-f="all">Hammasi</button><button class="mh-b g" data-f="no">❌ Kirilmagan</button><button class="mh-b g" data-f="yes">✅ Kirilgan</button><span style="flex:1"></span><span id="mhAt" style="font-size:12px;color:#5a6b7a"></span></div>'
 +'<div class="mh-top"><button class="mh-b g" id="mhR">🔄 Yangilash</button><button class="mh-b g" id="mhH">📥 Oxirgi 7 kunni yuklash</button><button class="mh-b g" id="mhT">🔁 Toza Makon ro\'yxatini yangilash</button><button class="mh-b g" id="mhZ">🗺 Wialon geozonalarini o\'qish</button></div><div id="mhMsg" style="margin:6px 0;font-weight:700"></div><div id="mhBody"></div></div>';
 document.body.appendChild(el);document.getElementById('mhDate').value=today();
 document.getElementById('mhX').onclick=function(){el.classList.remove('on');};
 document.getElementById('mhDate').onchange=load;
 document.getElementById('mhQ').oninput=function(){q=this.value.trim().toLowerCase();render();};
 document.getElementById('mhR').onclick=function(){act('/mah/run','Wialon\'dan olinmoqda…');};
 document.getElementById('mhH').onclick=hist;
 document.getElementById('mhT').onclick=function(){act('/mah/run?toza=1','Toza Makon\'dan tuman va mahallalar olinmoqda…');};document.getElementById('mhZ').onclick=function(){act('/mah/run?zones=1','Geozonalar o\'qilmoqda…');};
 el.querySelectorAll('[data-f]').forEach(function(b){b.onclick=function(){flt=b.dataset.f;el.querySelectorAll('[data-f]').forEach(function(x){x.className='mh-b '+(x===b?'on':'g');});render();};});
 el.addEventListener('click',function(e){var c=e.target.closest('.mh-c'),r=e.target.closest('.mh-r');if(c){dsel=c.dataset.ds;render();return;}if(e.target.closest('a'))return;if(r){open[r.dataset.m]=!open[r.dataset.m];render();}});
}
function show(){var el=document.getElementById('mhBox');if(!el){build();el=document.getElementById('mhBox');}el.classList.add('on');load();}
function mount(){
 if(typeof window.__fbToken!=='function')return;var nav=document.querySelector('nav.tabs');
 ['sbMah','mhFab'].forEach(function(i){var x=document.getElementById(i);if(x&&x.parentNode)x.parentNode.removeChild(x);});
}
setInterval(mount,2500);mount();
})();
