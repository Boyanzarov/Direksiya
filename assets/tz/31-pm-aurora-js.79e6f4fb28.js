
(function(){
  /* ===== Bosh sahifadagi «Bugungi holat» bloki (har dizaynga mos) ===== */
  var LS=localStorage;
  function skin(){var s=LS.getItem('pgSkin');return ['v4','v3','v1','v5','aurora'].indexOf(s)<0?'v4':s;}
  function liteOn(){var l=LS.getItem('pgLite');if(l==='1')return true;if(l==='0')return false;try{return !!((navigator.deviceMemory&&navigator.deviceMemory<=3)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4));}catch(e){return false;}}
  function apply(){try{var a=skin()==='aurora';document.body.classList.toggle('aurora',a);document.body.classList.toggle('aurora-lite',a&&liteOn());}catch(e){}}
  apply();document.addEventListener('DOMContentLoaded',apply);
  function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function z2(n){return ('0'+n).slice(-2);}
  function hms(ts){var d=new Date(ts);return z2(d.getHours())+':'+z2(d.getMinutes())+':'+z2(d.getSeconds());}
  function ago(ts){var s=Math.max(0,Math.round((Date.now()-ts)/1000));return s<60?s+' sek. oldin':Math.floor(s/60)+' daq. oldin';}
  function ddmm(d){return String(d||'').split('-').reverse().join('.');}
  function hourly(M){var h=new Array(24).fill(0);M.dists.forEach(function(d){d.dx.forEach(function(x){x.veh.forEach(function(v){v.trips.forEach(function(tr){var hh=parseInt(String(tr.i||'').slice(0,2),10);if(hh>=0&&hh<24)h[hh]++;});});});});return h;}
  /* ---- grafiklar ---- */
  function area(v,c,fill){var mx=Math.max.apply(null,v.concat([1])),W=330,H=64,pts=v.map(function(x,i){return [i*(W/(v.length-1)),H-5-(x/mx)*(H-12)];});var d='M'+pts.map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1);}).join(' L');return '<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" style="width:100%;height:'+H+'px;display:block"><path d="'+d+' L'+W+','+H+' L0,'+H+' Z" fill="'+fill+'"/><path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>';}
  function bars(v,c1,c2){var mx=Math.max.apply(null,v.concat([1])),W=330,H=64,g=4,bw=(W-g*(v.length-1))/v.length,id='bg'+c1.replace(/\W/g,'');return '<svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" style="width:100%;height:'+H+'px;display:block"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+c1+'"/><stop offset="1" stop-color="'+c2+'"/></linearGradient></defs>'+v.map(function(x,i){var bh=Math.max(2,x/mx*(H-4));return '<rect x="'+(i*(bw+g)).toFixed(1)+'" y="'+(H-bh).toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+bh.toFixed(1)+'" rx="3" fill="url(#'+id+')"/>';}).join('')+'</svg>';}
  function orb(h,date){
    var mx=Math.max.apply(null,h.concat([1])),N=48,cx=170,cy=170,r0=84,out='',nowIdx=-1;
    try{var nd=new Date();if(date===isoLocal(nd))nowIdx=Math.floor((nd.getHours()+nd.getMinutes()/60)*2);}catch(e){}
    for(var i=0;i<N;i++){var hi=Math.floor(i/2),f=(i%2)*0.5,a=(h[hi]*(1-f)+h[(hi+1)%24]*f)/mx,len=7+Math.pow(a,0.75)*46,ang=(i*360/N-90)*Math.PI/180;
      out+='<line x1="'+(cx+Math.cos(ang)*r0).toFixed(1)+'" y1="'+(cy+Math.sin(ang)*r0).toFixed(1)+'" x2="'+(cx+Math.cos(ang)*(r0+len)).toFixed(1)+'" y2="'+(cy+Math.sin(ang)*(r0+len)).toFixed(1)+'" stroke="'+(i===nowIdx?'#ffd98a':'url(#pmhG)')+'" stroke-width="'+(i===nowIdx?4.4:3.2)+'" stroke-linecap="round" opacity="'+(0.55+0.45*a).toFixed(2)+'"/>';}
    var ticks='';[0,6,12,18].forEach(function(hh){var ang=(hh*15-90)*Math.PI/180;ticks+='<text x="'+(cx+Math.cos(ang)*(r0+66)).toFixed(1)+'" y="'+(cy+Math.sin(ang)*(r0+66)+4).toFixed(1)+'" text-anchor="middle" font-size="11" fill="rgba(190,245,238,.65)" font-family="Segoe UI,Arial,sans-serif">'+z2(hh)+'</text>';});
    return '<svg viewBox="0 0 340 340" aria-hidden="true"><defs><linearGradient id="pmhG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2ee6d6"/><stop offset="1" stop-color="#9b7bff"/></linearGradient><radialGradient id="pmhS" cx="36%" cy="30%" r="75%"><stop offset="0" stop-color="#e4d6ff"/><stop offset=".38" stop-color="#9a7cf2"/><stop offset="1" stop-color="#34248a"/></radialGradient><radialGradient id="pmhH" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="rgba(120,232,216,.45)"/><stop offset="1" stop-color="rgba(120,232,216,0)"/></radialGradient></defs><circle cx="170" cy="170" r="160" fill="none" stroke="rgba(120,232,216,.18)" stroke-width="1"/><g class="pmh-sp"><circle cx="170" cy="170" r="148" fill="none" stroke="rgba(160,140,255,.38)" stroke-width="1.2" stroke-dasharray="2 9"/><circle cx="318" cy="170" r="3.4" fill="#cdbbff"/></g><circle class="pmh-pl" cx="170" cy="170" r="96" fill="url(#pmhH)"/>'+out+'<circle cx="170" cy="170" r="68" fill="url(#pmhS)"/><circle cx="170" cy="170" r="68" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="1"/><ellipse cx="146" cy="142" rx="22" ry="12" fill="rgba(255,255,255,.28)" transform="rotate(-28 146 142)"/>'+ticks+'</svg>';
  }
  var SIG={};
  function fill(el){
    if(!el||!el.offsetParent)return;
    var sk=skin(),date=(typeof CUR!=='undefined'&&CUR.date)||isoLocal(new Date()),lastW=(DB.meta&&DB.meta.wialonLast&&DB.meta.wialonLast.at)||0;
    var sig=sk+'|'+date+'|'+((DB.gps&&DB.gps[date])||[]).length+'|'+lastW+'|'+(typeof pmScopeKey==='function'?pmScopeKey():'');
    if(SIG[el.id]===sig&&el.firstChild){var s0=el.querySelector('.pmh-time');if(s0&&lastW)s0.textContent=hms(lastW)+' · '+ago(lastW);return;}
    SIG[el.id]=sig;
    var M;try{M=window.__pgRp.build(date);}catch(e){return;}
    var h=hourly(M),mx=M.dists.length?M.dists[0].q:1,top=M.dists.slice(0,5),fresh=lastW&&(Date.now()-lastW)<20*60000;
    var m3=Math.round(M.tot.m3*10)/10;
    var live='<div class="h2s"><span><i class="dot'+(fresh?'':' off')+'"></i>Wialon: <span class="pmh-time">'+(lastW?hms(lastW)+' · '+ago(lastW):'hali olinmagan')+'</span></span><span class="h2b"><button type="button" data-g="hisobot">📊 Rahbar hisoboti</button><button type="button" data-g="gps">🛰 GPS</button></span></div>';
    var dist='<div class="h2d">'+(top.length?top.map(function(d){return '<div title="'+E(d.name)+'"><span>'+E(d.name.replace(/ tumani$/,''))+'</span><i><u style="width:'+Math.max(4,Math.round(d.q/mx*100))+'%"></u></i><em>'+d.q+'</em></div>';}).join(''):'<div class="none">Bu kunda poligonlarga kirish topilmadi.</div>')+'</div>';
    if(sk==='aurora'){
      el.className='pmh';
      el.innerHTML='<div class="pmh-o">'+orb(h,date)+'<div class="pmh-n"><b>'+M.tot.q+'</b><span>qatnov</span></div></div><div class="pmh-r"><div class="pmh-t">Poligonlar kunlik nazorati</div><div class="pmh-h">'+E(ddmm(date))+' · poligonlarga kirgan qatnovlar</div><div class="pmh-k"><div><b>'+m3+'</b><span>m³ chiqindi</span></div><div><b>'+M.tot.veh+'</b><span>mashina</span></div><div><b>'+M.tot.dx+'</b><span>DXSH</span></div><div><b>'+M.reent+'</b><span>qayta kirish</span></div></div><div class="pmh-d">'+(top.length?top.map(function(d){return '<div title="'+E(d.name)+'"><span>'+E(d.name.replace(/ tumani$/,''))+'</span><i><u style="width:'+Math.max(4,Math.round(d.q/mx*100))+'%"></u></i><em>'+d.q+'</em></div>';}).join(''):'<div style="opacity:.75">Bu kunda poligonlarga kirish topilmadi.</div>')+'</div>'+live.replace('class="h2s"','class="pmh-s"').replace(/class="h2b"/,'')+'</div>';
    }else if(sk==='v3'){
      el.className='pmh pmh2 h2-v3';
      var heat=M.dists.slice(0,8).map(function(d){var a=d.q/mx;return '<div style="background:rgba(34,211,238,'+(0.08+a*0.55).toFixed(2)+')"><b>'+d.q+'</b>'+E(d.name.replace(/ tumani$/,''))+'</div>';}).join('');
      el.innerHTML='<div class="h3k">'+[['Qatnov',M.tot.q],['m³',m3],['Mashina',M.tot.veh],['Qayta kirish',M.reent]].map(function(x){return '<div><small>'+x[0]+'</small><b>'+x[1]+'</b></div>';}).join('')+'</div><div class="h2cap">Soatlar bo\'yicha faollik · '+E(ddmm(date))+'</div><div class="h2ch">'+area(h,'#22d3ee','rgba(34,211,238,.14)')+'</div><div class="h2cap">Tumanlar (qatnov)</div><div class="h3h">'+heat+'</div>'+live;
    }else if(sk==='v4'){
      el.className='pmh pmh2 h2-v4';
      var mxd=1;try{Object.keys(DB.gps||{}).forEach(function(k){var n=(DB.gps[k]||[]).length;if(n>mxd)mxd=n;});}catch(e){}
      var pct=Math.max(0.04,Math.min(1,((DB.gps&&DB.gps[date])||[]).length/mxd));
      var RC=2*Math.PI*45,ringSvg='<svg width="112" height="112" viewBox="0 0 112 112" aria-hidden="true"><circle cx="56" cy="56" r="45" fill="none" stroke="rgba(255,255,255,.25)" stroke-width="12"/><circle cx="56" cy="56" r="45" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" stroke-dasharray="'+(RC*pct).toFixed(1)+' '+RC.toFixed(1)+'" transform="rotate(-90 56 56)"/></svg>';
      var wb=bars(h,'rgba(255,255,255,.95)','rgba(255,255,255,.55)');
      el.innerHTML='<div class="h4"><div class="h4r">'+ringSvg+'<div class="h4n"><b>'+M.tot.q+'</b><span>qatnov</span></div></div><div class="h4m"><small>Bugun · '+E(ddmm(date))+'</small><b>'+m3+' m³</b><span>'+M.tot.veh+' mashina · '+M.tot.dx+' DXSH</span><span class="h4p"><i class="dot'+(fresh?'':' off')+'"></i><span class="pmh-time">'+(lastW?hms(lastW)+' · '+ago(lastW):'Wialon: hali olinmagan')+'</span></span></div><div class="h4c"><small>Soatlar bo\'yicha qatnov</small>'+wb+'<div class="h4d">'+(top.slice(0,3).map(function(d){return '<div><span>'+E(d.name.replace(/ tumani$/,''))+'</span><i><u style="width:'+Math.max(5,Math.round(d.q/mx*100))+'%"></u></i><em>'+d.q+'</em></div>';}).join(''))+'</div></div></div><div class="h4b"><button type="button" data-g="hisobot">📊 Rahbar hisoboti</button><button type="button" data-g="gps">🛰 GPS</button></div>';
    }else{
      el.className='pmh pmh2 h2-'+sk;
      var chart=sk==='v5'?bars(h,'#14336d','#0a1f44'):area(h,'#1f5fbf','rgba(31,95,191,.12)');
      el.innerHTML='<div class="h2m"><div class="h2t"><div><small>'+(sk==='v5'?'BUGUNGI HOLAT':'Bugungi qatnovlar')+' · '+E(ddmm(date))+'</small><b class="big">'+M.tot.q+'</b></div><div class="r"><small>Chiqindi</small><b>'+m3+' m³</b></div><div class="r"><small>Mashina</small><b>'+M.tot.veh+'</b></div></div><div class="h2ch">'+chart+'</div>'+live+'</div>'+dist;
    }
    el.querySelectorAll('button[data-g]').forEach(function(b){b.onclick=function(){var k=b.getAttribute('data-g'),m=matchMedia('(max-width:800px)').matches,t=m?document.querySelector('.mh-tile[data-go="'+k+'"]'):document.querySelector('.tab[data-t="'+k+'"]');if(t)t.click();};});
  }
  function mount(){
    try{
      if(typeof DB==='undefined')return;
      var pd=document.getElementById('p-dash'),mh=document.getElementById('mHome');
      if(pd&&!document.getElementById('pmHeroD')){var a=document.createElement('div');a.id='pmHeroD';a.className='pmh';pd.insertBefore(a,pd.firstChild);}
      if(mh&&!document.getElementById('pmHeroM')){var b=document.createElement('div');b.id='pmHeroM';b.className='pmh';mh.insertBefore(b,mh.firstChild);}
      fill(document.getElementById('pmHeroD'));fill(document.getElementById('pmHeroM'));
    }catch(e){}
  }
  setInterval(mount,700);setInterval(function(){try{fill(document.getElementById('pmHeroD'));fill(document.getElementById('pmHeroM'));}catch(e){}},1000);
  window.__pgAurora={apply:apply,fill:fill,mount:mount,reset:function(){SIG={};}};
})();
