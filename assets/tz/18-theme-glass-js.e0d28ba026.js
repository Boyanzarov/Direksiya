
var VEH=(function(){
  function R(x,y,w,h,r,f,o){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(r||0)+'" fill="'+f+'"'+(o?' '+o:'')+'/>';}
  function P(d,f,o){return '<path d="'+d+'" fill="'+f+'"'+(o?' '+o:'')+'/>';}
  function wheel(cx,cy,r){var s='<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="url(#gTire)"/><circle cx="'+cx+'" cy="'+cy+'" r="'+(r*.84)+'" fill="none" stroke="#000" stroke-opacity=".6" stroke-width="'+(r*.17)+'" stroke-dasharray="'+(r*.3)+' '+(r*.2)+'"/><circle cx="'+cx+'" cy="'+cy+'" r="'+(r*.56)+'" fill="url(#gRim)" stroke="#69767c" stroke-width="1.2"/><circle cx="'+cx+'" cy="'+cy+'" r="'+(r*.2)+'" fill="#47525a"/>';
    for(var a=0;a<360;a+=72)s+='<circle cx="'+(cx+Math.cos(a*Math.PI/180)*r*.36).toFixed(1)+'" cy="'+(cy+Math.sin(a*Math.PI/180)*r*.36).toFixed(1)+'" r="'+(r*.06)+'" fill="#323d43"/>';
    return s+'<path d="M'+(cx-r*.8)+' '+(cy-r*.35)+' A'+r*.85+' '+r*.85+' 0 0 1 '+(cx+r*.2)+' '+(cy-r*.82)+'" stroke="#fff" stroke-opacity=".18" stroke-width="2" fill="none"/>';}
  var SH='<ellipse cx="122" cy="101" rx="108" ry="5.5" fill="#000" opacity=".4"/>';
  function guard(cx,cy,r){return '<path d="M'+(cx-r-4)+' '+(cy+2)+' A'+(r+4)+' '+(r+4)+' 0 0 1 '+(cx+r+4)+' '+(cy+2)+' L'+(cx+r+4)+' '+(cy-4)+' A'+(r+8)+' '+(r+8)+' 0 0 0 '+(cx-r-4)+' '+(cy-4)+'Z" fill="#26322e"/>';}
  /* kabina (oldinga qaragan): x — chap chekka, tg — rang gradienti */
  function cab(x,g,top){var t=top||18;
    return P('M'+x+' 82V'+(t+12)+'Q'+x+' '+t+' '+(x+10)+' '+t+'H'+(x+40)+'Q'+(x+47)+' '+t+' '+(x+51)+' '+(t+7)+'L'+(x+58)+' '+(t+30)+'Q'+(x+61)+' '+(t+36)+' '+(x+61)+' '+(t+44)+'V82Z','url(#'+g+')','stroke="#0006" stroke-width=".8"')
     +P('M'+(x+9)+' '+(t+9)+'H'+(x+38)+'Q'+(x+43)+' '+(t+9)+' '+(x+46)+' '+(t+15)+'L'+(x+52)+' '+(t+30)+'H'+(x+9)+'Z','url(#gGlass)','stroke="#1b3a4d" stroke-width="1"')
     +P('M'+(x+13)+' '+(t+11)+'L'+(x+22)+' '+(t+11)+'L'+(x+14)+' '+(t+28)+'L'+(x+13)+' '+(t+28)+'Z','#fff','opacity=".28"')
     +'<path d="M'+(x+26)+' '+(t+33)+'V78" stroke="#0006" stroke-width="1.2"/>'+R(x+30,t+38,8,2.4,1,'#d9e2e5')
     +R(x+58,t+26,7,4,1.5,'#222c30')+R(x+55,t+46,7,9,2.5,'#fffbd0','stroke="#c9c28a" stroke-width=".8"')+R(x+56,t+44,6,2,1,'#ffb300')
     +R(x+54,74,11,8,2,'url(#gSteel)')+R(x+49,82,17,3,1,'#2a3532')+R(x+8,t+2,34,3,1.5,'#fff','opacity=".16"');}
  function rail(x1,x2){return R(x1,76,x2-x1,7,2,'url(#gDark)')+R(x1+30,80,26,9,3,'url(#gSteel)','stroke="#5d6a70" stroke-width=".8"');}
  var v={};
  v.musorovoz=['Musorovoz',SH+rail(4,200)+P('M6 76V38Q6 24 20 24H112Q134 24 134 42V76Z','url(#gGreen)','stroke="#0006" stroke-width=".9"')+P('M10 28Q10 24 22 24H112Q130 24 130 38','none','stroke="#fff" stroke-opacity=".3" stroke-width="2.4"')+R(6,30,16,46,5,'#2f7d1f')+R(8,56,12,14,2,'#e5484d')+R(8,36,12,4,1,'#ffb300')+'<path d="M30 40H122M30 52H122M30 64H122" stroke="#1f5a10" stroke-opacity=".7" stroke-width="2"/>'+R(52,30,60,8,3,'#2f7d1f')+R(60,16,40,10,4,'#3f9d1f','stroke="#0006" stroke-width=".8"')+cab(136,'gBlue')+guard(52,80,15)+guard(86,80,15)+guard(178,80,15)+wheel(52,80,15)+wheel(86,80,15)+wheel(178,80,15)];
  v.multilift=['Multilift',SH+rail(4,200)+R(8,24,124,50,3,'url(#gPurple)','stroke="#0006" stroke-width=".9"')+'<path d="M26 24V74M44 24V74M62 24V74M80 24V74M98 24V74M116 24V74" stroke="#2b2270" stroke-width="3.2"/>'+R(8,24,124,5,2,'#a89aff','opacity=".5"')+P('M8 70L-2 90','none','stroke="#ffb300" stroke-width="6" stroke-linecap="round"')+R(124,50,10,12,2,'#ffb300')+cab(136,'gGreen')+guard(52,80,15)+guard(86,80,15)+guard(178,80,15)+wheel(52,80,15)+wheel(86,80,15)+wheel(178,80,15)];
  v.samosval=['Samosval',SH+rail(4,200)+P('M8 74L26 22L134 40V74Z','url(#gYellow)','stroke="#0006" stroke-width=".9"')+'<path d="M44 30L46 74M70 34L72 74M96 38L98 74M118 40V74" stroke="#a36d00" stroke-width="3"/>'+P('M26 22L134 40','none','stroke="#fff" stroke-opacity=".4" stroke-width="3"')+'<path d="M112 80L92 46" stroke="url(#gSteel)" stroke-width="6" stroke-linecap="round"/><path d="M112 80L92 46" stroke="#fff" stroke-opacity=".35" stroke-width="1.6" stroke-linecap="round"/>'+cab(136,'gBlue')+guard(52,80,15)+guard(86,80,15)+guard(178,80,15)+wheel(52,80,15)+wheel(86,80,15)+wheel(178,80,15)];
  v.howo=['Howo tyagach',SH+R(4,28,134,52,3,'url(#gBlue)','stroke="#0006" stroke-width=".9"')+'<path d="M24 28V80M44 28V80M64 28V80M84 28V80M104 28V80M122 28V80" stroke="#154d78" stroke-width="3"/>'+R(4,28,134,5,2,'#9bd6ff','opacity=".5"')+R(8,76,128,6,2,'url(#gDark)')+R(138,66,26,14,2,'url(#gDark)')+R(146,60,16,8,2,'url(#gSteel)')+R(150,74,76,8,2,'url(#gDark)')+'<g transform="translate(112 0)">'+cab(66,'gGreen',14)+'</g>'+R(176,20,16,5,2,'#cfd8dc')+guard(30,81,14)+guard(52,81,14)+guard(74,81,14)+guard(170,81,15)+guard(212,81,15)+wheel(30,81,14)+wheel(52,81,14)+wheel(74,81,14)+wheel(170,81,15)+wheel(212,81,15)];
  v.pogruzchik=['Pogruzchik',SH+P('M100 60H206V84H100Z','url(#gYellow)','stroke="#0006" stroke-width=".9"')+R(150,52,52,10,3,'#c98a00')+'<path d="M160 66H198M160 72H198M160 78H198" stroke="#8a5d00" stroke-width="2"/>'+R(98,16,58,50,6,'url(#gYellow)','stroke="#0006" stroke-width=".9"')+P('M104 24H148V58H104Z','url(#gGlass)','stroke="#1b3a4d" stroke-width="1"')+P('M108 27L122 27L110 54L108 54Z','#fff','opacity=".28"')+R(100,10,56,7,3,'#c98a00')+R(190,44,8,18,2,'#33423d')+'<path d="M96 56L52 40" stroke="#c98a00" stroke-width="13" stroke-linecap="round"/><path d="M96 56L52 40" stroke="#ffd45c" stroke-width="7" stroke-linecap="round"/><path d="M104 74L66 56" stroke="url(#gSteel)" stroke-width="5" stroke-linecap="round"/>'+P('M6 30H52L46 70Q44 78 36 78H12Q6 78 6 70Z','url(#gSteel)','stroke="#4b565b" stroke-width="1.2"')+P('M6 30H52L50 38H8Z','#fff','opacity=".35"')+R(4,70,50,5,2,'#6d7a80')+guard(76,76,22)+guard(168,76,22)+wheel(76,76,22)+wheel(168,76,22)];
  v.buldozer=['Buldozer',SH+R(58,60,160,38,19,'url(#gDark)','stroke="#0008" stroke-width="1"')+'<circle cx="78" cy="79" r="11" fill="url(#gRim)" stroke="#555" stroke-width="1.2"/><circle cx="110" cy="86" r="6" fill="#8d999e"/><circle cx="136" cy="86" r="6" fill="#8d999e"/><circle cx="162" cy="86" r="6" fill="#8d999e"/><circle cx="198" cy="79" r="11" fill="url(#gRim)" stroke="#555" stroke-width="1.2"/>'+'<path d="M72 63H206" stroke="#fff" stroke-opacity=".18" stroke-width="2"/>'+R(80,38,118,28,6,'url(#gYellow)','stroke="#0006" stroke-width=".9"')+R(118,12,62,32,5,'url(#gYellow)','stroke="#0006" stroke-width=".9"')+P('M124 18H174V40H124Z','url(#gGlass)','stroke="#1b3a4d" stroke-width="1"')+P('M128 20L142 20L130 38L128 38Z','#fff','opacity=".28"')+R(118,8,62,6,3,'#c98a00')+R(94,22,6,22,2,'#4b565b')+R(92,18,10,5,2,'#6d7a80')+R(196,52,24,10,3,'#c98a00')+P('M20 28L34 28L36 94L16 96Z','url(#gSteel)','stroke="#4b565b" stroke-width="1.3"')+P('M20 28L34 28L34 36L20 36Z','#fff','opacity=".4"')+'<path d="M34 54L84 56M34 76L84 74" stroke="#c98a00" stroke-width="8" stroke-linecap="round"/>'];
  v.ekskavator=['Ekskavator',SH+R(46,62,170,36,18,'url(#gDark)','stroke="#0008" stroke-width="1"')+'<circle cx="64" cy="80" r="11" fill="url(#gRim)" stroke="#555" stroke-width="1.2"/><circle cx="100" cy="86" r="6" fill="#8d999e"/><circle cx="130" cy="86" r="6" fill="#8d999e"/><circle cx="160" cy="86" r="6" fill="#8d999e"/><circle cx="198" cy="80" r="11" fill="url(#gRim)" stroke="#555" stroke-width="1.2"/>'+R(72,40,128,26,7,'url(#gYellow)','stroke="#0006" stroke-width=".9"')+R(176,34,36,32,8,'#c98a00','stroke="#0006" stroke-width=".9"')+R(124,12,60,32,5,'url(#gYellow)','stroke="#0006" stroke-width=".9"')+P('M130 18H178V40H130Z','url(#gGlass)','stroke="#1b3a4d" stroke-width="1"')+P('M134 20L148 20L136 38L134 38Z','#fff','opacity=".28"')+R(124,8,62,6,3,'#c98a00')+'<path d="M104 46L62 12L22 50" stroke="#0007" stroke-width="15" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M104 46L62 12L22 50" stroke="#ffb300" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M104 46L62 12L22 50" stroke="#fff" stroke-opacity=".35" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M100 56L76 22" stroke="url(#gSteel)" stroke-width="5" stroke-linecap="round"/><path d="M66 24L36 28" stroke="url(#gSteel)" stroke-width="4.5" stroke-linecap="round"/>'+P('M8 44H30L26 70Q24 78 16 78H8Q2 78 2 70Z','url(#gSteel)','stroke="#4b565b" stroke-width="1.2"')+P('M8 44H30L29 50H8Z','#fff','opacity=".4"')];
  v.yuk=['Yuk mashinasi',SH+rail(4,200)+R(6,66,128,10,2,'url(#gSteel)','stroke="#4b565b" stroke-width="1"')+R(12,28,52,38,3,'#b8791a','stroke="#0006" stroke-width=".9"')+'<path d="M12 40H64M12 52H64M30 28V66M46 28V66" stroke="#7d5010" stroke-width="2"/>'+R(70,40,58,26,3,'url(#gPurple)','stroke="#0006" stroke-width=".9"')+'<path d="M82 40V66M96 40V66M110 40V66" stroke="#2b2270" stroke-width="2.4"/>'+R(6,60,128,4,1,'#0003')+cab(136,'gGreen')+guard(52,80,15)+guard(86,80,15)+guard(178,80,15)+wheel(52,80,15)+wheel(86,80,15)+wheel(178,80,15)];
  return v;
})();
function vehSvg(k,cls){var d=VEH[k];return '<svg class="'+(cls||'')+'" viewBox="-6 6 262 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+d[0]+'">'+d[1]+'</svg>';}
(function(){if(document.getElementById('vehDefs'))return;
  function g(id,a,b){return '<linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+a+'"/><stop offset=".55" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>';}
  var h='<svg id="vehDefs" width="0" height="0" style="position:absolute;pointer-events:none" aria-hidden="true"><defs>'+g('gGreen','#7ed84a','#2c7a1c')+g('gBlue','#56b0ee','#1b5d91')+g('gYellow','#ffd95e','#c98a00')+g('gPurple','#8d7bff','#35298a')+g('gSteel','#eef2f3','#8a979c')+g('gDark','#51615b','#1c2723')+g('gTire','#34393b','#0a0c0d')+g('gRim','#f4f6f7','#8b979c')
   +'<linearGradient id="gGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d6f1ff"/><stop offset=".5" stop-color="#6fb1d4"/><stop offset="1" stop-color="#2d5f7d"/></linearGradient></defs></svg>';
  document.body.insertAdjacentHTML('beforeend',h);})();

(function(){
var $=function(i){return document.getElementById(i);};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
var PAL=['#3f9a2a','#3b7ea8','#8a7fd0','#c9a24a','#d4685f','#3b8f86','#a87bb8','#d98a4a','#7fb35a','#5fb3c0'];
var period=localStorage.getItem('dxPeriod')||'month';
function fmt(n,d){d=d||0;var s=(Math.round(n*Math.pow(10,d))/Math.pow(10,d)).toFixed(d);var p=s.split('.');p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,' ');return p.join(d?',':'');}
var ROAD=['musorovoz','samosval','howo','pogruzchik','multilift','buldozer','ekskavator','yuk'],DUR=[21,27,34,41,24,47,53,30];
function road(n){var h='';ROAD.slice(0,n||8).forEach(function(k,i){h+='<div class="dx-v'+(i%2?' back':'')+'" style="animation-duration:'+DUR[i]+'s;animation-delay:-'+(i*DUR[i]/ROAD.length*1.0+i*1.7).toFixed(1)+'s">'+vehSvg(k)+'</div>';});return '<div class="dx-road">'+h+'</div>';}
window.__pgRoad=road;
function calc(){
  var sel=window.__dxSel(),to=sel,base=new Date(sel+'T12:00:00').getTime(),from;
  if(period==='today')from=sel;else if(period==='7')from=isoLocal(new Date(base-6*864e5));else if(period==='month')from=sel.slice(0,8)+'01';else from='0000-00-00';
  var ds=(DB.districts||[]).filter(function(d){return d.active!==false;}),per={},daily={},dtrips={},act={};
  ds.forEach(function(d){per[d.id]={id:d.id,name:d.name.replace(/ tumani$/,''),trips:0,m3:0,reg:0,plates:{},ga:+(DB.maydon||{})[d.id]||0};});
  var J=DB.journal||{};
  Object.keys(J).forEach(function(dt){Object.keys(J[dt]||{}).forEach(function(id){var P=per[id];if(!P)return;(J[dt][id]||[]).forEach(function(r){var m=+r.m3||0;daily[dt]=(daily[dt]||0)+m;dtrips[dt]=(dtrips[dt]||0)+1;if(dt<from||dt>to)return;P.trips++;P.m3+=m;if(r.plate){var k=String(r.plate).replace(/\s/g,'');P.plates[k]=1;act[k]=1;}});});});
  var V=DB.vehicles||{},types={};
  Object.keys(V).forEach(function(k){if(V[k].alias)return;var h=V[k].homeDist;if(per[h])per[h].reg++;var t=String(V[k].tur||'').toLowerCase();var key=/мусор|musor/.test(t)?'musorovoz':/мульти|multi/.test(t)?'multilift':/самосв|samosv/.test(t)?'samosval':/компакт|kompakt/.test(t)?'kompaktor':/погруз|pogruz/.test(t)?'pogruzchik':/бульд|buld/.test(t)?'buldozer':/экскав|ekskav/.test(t)?'ekskavator':/howo|хово/.test(t)?'howo':/тягач|tyagach/.test(t)?'howo':'';if(key)types[key]=(types[key]||0)+1;});
  var rows=Object.keys(per).map(function(k){var P=per[k];P.act=Object.keys(P.plates).length;return P;}).sort(function(a,b){return b.m3-a.m3;});
  var days=[];for(var i=13;i>=0;i--){var dt=isoLocal(new Date(base-i*864e5));days.push({dt:dt,m3:daily[dt]||0,tr:dtrips[dt]||0});}
  var T={m3:0,trips:0,ga:0};rows.forEach(function(P){T.m3+=P.m3;T.trips+=P.trips;T.ga+=P.ga;});
  T.act=Object.keys(act).length;T.reg=Object.keys(V).filter(function(k){return !V[k].alias;}).length;
  return {rows:rows,days:days,T:T,types:types,from:from};
}
function spark(vals,color){var w=100,h=40,mx=Math.max.apply(null,vals.concat([1])),pts=vals.map(function(v,i){return (i/(vals.length-1)*w).toFixed(1)+','+(h-3-(v/mx)*(h-8)).toFixed(1);});
  return '<svg class="sp" viewBox="0 0 100 40" preserveAspectRatio="none"><defs><linearGradient id="spg'+color.slice(1)+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+color+'" stop-opacity=".45"/><stop offset="1" stop-color="'+color+'" stop-opacity="0"/></linearGradient></defs><polygon points="0,'+h+' '+pts.join(' ')+' '+w+','+h+'" fill="url(#spg'+color.slice(1)+')"/><polyline pathLength="1" points="'+pts.join(' ')+'" fill="none" stroke="'+color+'" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/></svg>';}
function barChart(days){
  var W=640,H=230,pl=34,pb=26,pt=14,bw=(W-pl-8)/days.length,mx=Math.max.apply(null,days.map(function(d){return d.m3;}).concat([10])),g='';
  var step=Math.pow(10,Math.floor(Math.log10(mx)));var top=Math.ceil(mx/step)*step;
  for(var i=0;i<=4;i++){var y=pt+(H-pt-pb)*(1-i/4);g+='<line x1="'+pl+'" x2="'+(W-4)+'" y1="'+y+'" y2="'+y+'" stroke="rgba(255,255,255,.08)"/><text x="'+(pl-6)+'" y="'+(y+4)+'" fill="#7f978c" font-size="10.5" text-anchor="end">'+fmt(top*i/4)+'</text>';}
  days.forEach(function(d,i){var h=(H-pt-pb)*d.m3/top,x=pl+i*bw+bw*.17,y=H-pb-h;
    g+='<rect class="b" x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+(bw*.66).toFixed(1)+'" height="'+Math.max(h,1.5).toFixed(1)+'" rx="5" fill="url(#dxbg)" style="animation-delay:'+(i*.04).toFixed(2)+'s"><title>'+ddmm(d.dt)+': '+fmt(d.m3)+' m³, '+d.tr+' qatnov</title></rect>';
    if(d.m3>0)g+='<text x="'+(x+bw*.33).toFixed(1)+'" y="'+(y-5).toFixed(1)+'" fill="#cfe8c6" font-size="9.5" text-anchor="middle">'+fmt(d.m3)+'</text>';
    g+='<text x="'+(x+bw*.33).toFixed(1)+'" y="'+(H-8)+'" fill="#7f978c" font-size="10" text-anchor="middle">'+d.dt.slice(8)+'.'+d.dt.slice(5,7)+'</text>';});
  return '<svg class="dx-bars" viewBox="0 0 '+W+' '+H+'" style="width:100%;height:auto"><defs><linearGradient id="dxbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b6e65a"/><stop offset="1" stop-color="#2f7d1f"/></linearGradient></defs>'+g+'</svg>';
}
function donut(rows,total){
  var R=70,C=2*Math.PI*R,off=0,seg='',top=rows.filter(function(r){return r.m3>0;}).slice(0,8);
  top.forEach(function(r,i){var f=total?r.m3/total:0,len=f*C;seg+='<circle class="dx-slice" data-d="'+esc(r.name)+'" data-tip="'+esc(r.name)+': '+fmt(r.m3)+' m³ ('+(total?Math.round(r.m3/total*100):0)+'%)" cx="100" cy="100" r="'+R+'" fill="none" stroke="'+PAL[i%PAL.length]+'" stroke-width="26" stroke-dasharray="'+Math.max(len-2,0).toFixed(2)+' '+C.toFixed(2)+'" stroke-dashoffset="'+(-off).toFixed(2)+'" transform="rotate(-90 100 100)"><title>'+esc(r.name)+': '+fmt(r.m3)+' m³</title></circle>';off+=len;});
  var leg=top.map(function(r,i){return '<div data-d="'+esc(r.name)+'" data-tip="'+esc(r.name)+': '+fmt(r.m3)+' m³"><i style="background:'+PAL[i%PAL.length]+'"></i>'+esc(r.name)+'<b>'+(total?Math.round(r.m3/total*100):0)+'%</b></div>';}).join('');
  return '<div style="display:grid;grid-template-columns:200px 1fr;gap:14px;align-items:center"><svg viewBox="0 0 200 200" style="width:100%;max-width:200px"><circle cx="100" cy="100" r="'+R+'" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="26"/>'+seg+'<text x="100" y="98" text-anchor="middle" fill="#fff" font-size="26" font-weight="800">'+fmt(total)+'</text><text x="100" y="118" text-anchor="middle" fill="#9fb8ad" font-size="12">m³ jami</text></svg><div class="dx-leg">'+leg+'</div></div>';
}
var DAYC={},gBusy=false;
window.__dxClear=function(){DAYC={};};
function dayList(from,to){var a=[],t=new Date(from+'T12:00:00').getTime(),e=new Date(to+'T12:00:00').getTime();for(;t<=e&&a.length<62;t+=864e5)a.push(isoLocal(new Date(t)));return a;}
function pump(list){if(gBusy)return;gBusy=true;(function step(){var d=list.shift();if(!d){gBusy=false;window.dxGps();return;}
  try{DAYC[d]=svodCompute(d,d,'all').byDist||{};}catch(e){DAYC[d]={};}
  var n=$('dxGpsNote');if(n)n.textContent='⏳ '+list.length+' kun qoldi';setTimeout(step,12);})();}
window.dxGps=function(){
  var box=$('dxGps'),c=window.__dxLast;if(!box||!c)return;
  var sel=window.__dxSel(),base=new Date(sel+'T12:00:00').getTime(),from=c.from<'2000'?isoLocal(new Date(base-61*864e5)):c.from;
  var days=dayList(from,sel),miss=days.filter(function(x){return !DAYC[x];});
  if(miss.length){pump(miss);return;}
  var A={};days.forEach(function(x){var m=DAYC[x];Object.keys(m).forEach(function(id){var y=m[id],z=A[id]||(A[id]={g:0,j:0,miss:0,extra:0});z.g+=y.g||0;z.j+=y.j||0;z.miss+=y.miss||0;z.extra+=y.extra||0;});});
  var rows=(DB.districts||[]).filter(function(d){return d.active!==false;}).map(function(d){var x=A[d.id]||{g:0,j:0,miss:0,extra:0};return {name:d.name.replace(/ tumani$/,''),g:x.g,j:x.j,miss:x.miss,extra:x.extra,only:/^andijon shahar/i.test(d.name)};}).filter(function(r){return r.g||r.j;}).sort(function(a,b){return b.g-a.g;});
  var tg=0,tj=0,tm=0,te=0;rows.forEach(function(r){tg+=r.g;tj+=r.j;tm+=r.miss;if(!r.only)te+=r.extra;});
  var mx=Math.max.apply(null,rows.map(function(r){return Math.max(r.g,r.j);}).concat([1]));
  var note=$('dxGpsNote');if(note)note.textContent=ddmm(from)+' – '+ddmm(sel)+' · '+days.length+' kun'+(period==='all'?' (oxirgi 62 kun)':'');
  var k=$('dxKpiGps');if(k)k.textContent='GPS: '+fmt(tg)+' ta · farq '+(tj-tg>0?'+':'')+fmt(tj-tg);
  var tr=rows.map(function(r){var diff=r.j-r.g,pc=r.only?null:(r.g?Math.max(0,Math.round((r.g-r.miss)/r.g*100)):100);
    return '<tr data-d="'+esc(r.name)+'" data-tip="'+esc(r.name)+' — GPS '+fmt(r.g)+' · daftar '+fmt(r.j)+' · farq '+(diff>0?'+':'')+fmt(diff)+'"><td data-label="Tuman"><b>'+esc(r.name)+'</b>'+(r.only?' <small style="color:var(--pm-t1,#9fb8ad)">(faqat GPS)</small>':'')+'</td><td data-label="GPS reys">'+fmt(r.g)+'</td><td data-label="Daftar reys">'+fmt(r.j)+'</td>'
     +'<td data-label="Farq" style="font-weight:800;color:'+(r.only?'#9fb8ad':diff<0?'#ff8a80':diff>0?'#ffd180':'#9fd88a')+'">'+(diff>0?'+':'')+fmt(diff)+'</td>'
     +'<td data-label="Taqqoslash"><div class="dx-2b"><i style="background:#2b8ac6;width:'+(r.g/mx*100).toFixed(1)+'%"></i><i style="background:#5cb82e;width:'+(r.j/mx*100).toFixed(1)+'%"></i></div></td>'
     +'<td data-label="Moslik">'+(pc==null?'—':pc+'%')+'</td><td data-label="Yozilmagan" style="color:var(--pm-hr,#ff8a80)" title="GPSda bor, daftarga kam yozilgan qatnovlar (har bir mashina va kun bo\'yicha)">'+(r.only?'—':fmt(r.miss))+'</td><td data-label="GPS tasdiqlamagan" style="color:var(--pm-hy,#ffd180)" title="Daftarda GPSdan ko\'p yozilgan qatnovlar">'+(r.only?'—':fmt(r.extra))+'</td></tr>';}).join('');
  box.innerHTML='<div style="display:flex;gap:16px;font-size:12px;color:var(--pm-t1,#9fb8ad);margin:0 0 6px"><span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:#2b8ac6;margin-right:6px"></i>GPS reys</span><span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:#5cb82e;margin-right:6px"></i>Daftar reys</span></div><div style="overflow-x:auto"><table class="dx-t"><thead><tr><th>Tuman</th><th>GPS reys</th><th>Daftar reys</th><th>Farq</th><th>Taqqoslash</th><th>Moslik</th><th>Yozilmagan</th><th>GPS tasdiqlamagan</th></tr></thead><tbody>'+tr+'<tr class="tot"><td>JAMI</td><td>'+fmt(tg)+'</td><td>'+fmt(tj)+'</td><td>'+(tj-tg>0?'+':'')+fmt(tj-tg)+'</td><td></td><td>'+(tg?Math.max(0,Math.round((tg-tm)/tg*100)):100)+'%</td><td>'+fmt(tm)+'</td><td>'+fmt(te)+'</td></tr></tbody></table></div><div class="dx-note" style="font-size:12px;color:var(--pm-t1,#93a29a);margin-top:8px;line-height:1.5"><b>Farq</b> = Daftar − GPS (umumiy). <b>Yozilmagan</b> — har bir mashina va kun bo\'yicha GPSda bor-u daftarga kam yozilgan qatnovlar yig\'indisi. <b>GPS tasdiqlamagan</b> — daftarda GPSdan ko\'p yozilganlar. Shuning uchun <b>Farq = GPS tasdiqlamagan − Yozilmagan</b>: GPS tasdiqlamagan yozuvlar boshqa mashinaning yozilmagan qatnovini qoplagandek ko\'rinadi, lekin aslida u hali yozilmagan. <b>Moslik</b> = GPS qatnovlarining necha foizi daftarga yozilgan.</div>';
  box.querySelectorAll('tbody tr').forEach(function(tr,i){tr.style.animationDelay=(i*40)+'ms';});
};
function bindHl(box){
  if(box.__hl)return;box.__hl=1;
  var tip=document.createElement('div');tip.id='dxTip';tip.style.display='none';document.body.appendChild(tip);
  function place(x,y){tip.style.left=Math.max(6,Math.min(x+14,innerWidth-tip.offsetWidth-8))+'px';tip.style.top=Math.max(6,Math.min(y+14,innerHeight-tip.offsetHeight-8))+'px';}
  function clear(){box.classList.remove('dx-on');box.querySelectorAll('.dx-hl').forEach(function(e){e.classList.remove('dx-hl');});tip.style.display='none';}
  function on(t,x,y){var nm=t.getAttribute('data-d');box.classList.add('dx-on');
    box.querySelectorAll('[data-d]').forEach(function(e){e.classList.toggle('dx-hl',e.getAttribute('data-d')===nm);});
    tip.textContent=t.getAttribute('data-tip')||nm;tip.style.display='block';place(x,y);}
  box.addEventListener('mouseover',function(e){var t=e.target.closest&&e.target.closest('[data-d]');if(t)on(t,e.clientX,e.clientY);});
  box.addEventListener('mousemove',function(e){if(tip.style.display==='block')place(e.clientX,e.clientY);});
  box.addEventListener('mouseout',function(e){var r=e.relatedTarget;if(!r||!r.closest||!r.closest('[data-d]'))clear();});
  box.addEventListener('click',function(e){var t=e.target.closest&&e.target.closest('[data-d]');if(t)on(t,e.clientX,e.clientY);else clear();});
}
var PER_LBL={today:'Tanlangan kun','7':'7 kun',month:'Shu oy',all:'Hammasi'};
window.__dxSel=function(){return (typeof CUR!=='undefined'&&CUR.date)||isoLocal(new Date());};
window.dxSet=function(p){period=p;localStorage.setItem('dxPeriod',p);dxRender();};
window.dxRender=function(){
  var box=$('dxBox');if(!box||typeof DB==='undefined')return;
  var c=calc(),T=c.T,maxM=Math.max.apply(null,c.rows.map(function(r){return r.m3;}).concat([1]));
  var chips=['today','7','month','all'].map(function(k){return '<button class="dx-chip'+(k===period?' on':'')+'" onclick="dxSet(\''+k+'\')">'+PER_LBL[k]+'</button>';}).join('');
  var avg=T.trips?T.m3/T.trips:0,dens=T.ga?T.m3/T.ga:0;
  var h='<div class="dx-hero"><h2>Boshqaruv paneli</h2><p>Tanlangan sana: <b>'+ddmm(window.__dxSel())+'</b> · Andijon viloyati poligonlari · davr: <b>'+PER_LBL[period]+'</b></p><div class="dx-chips">'+chips+'</div>'+'</div>';
  h+='<div id="dxLegacy"></div>';
  h+='<div class="dx-kpis">'
   +'<div class="dx-kpi"><div class="l"><i>🚛</i>Faol mashinalar</div><div class="v"><span class="dx-count" data-v="'+T.act+'">0</span><small>ta</small></div><div class="s">ro\'yxatda: '+fmt(T.reg)+' ta mashina</div></div>'
   +'<div class="dx-kpi"><div class="l"><i>📦</i>Jami hajm</div><div class="v"><span class="dx-count" data-v="'+Math.round(T.m3)+'">0</span><small>m³</small></div><div class="s">o\'rtacha '+fmt(avg,1)+' m³ / qatnov</div>'+spark(c.days.map(function(d){return d.m3;}),'#5cb82e')+'</div>'
   +'<div class="dx-kpi"><div class="l"><i>🔁</i>Qatnovlar (daftar)</div><div class="v"><span class="dx-count" data-v="'+T.trips+'">0</span><small>ta</small></div><div class="s" id="dxKpiGps">GPS: hisoblanmoqda…</div>'+spark(c.days.map(function(d){return d.tr;}),'#2b8ac6')+'</div>'
   +'<div class="dx-kpi"><div class="l"><i>🗺</i>Poligon maydoni</div><div class="v"><span class="dx-count" data-v="'+T.ga+'" data-d="1">0</span><small>ga</small></div><div class="s">'+(dens?fmt(dens,1)+' m³ / ga zichlik':'maydon kiritilmagan')+'</div></div></div>';
  h+='<div class="dx-grid"><div class="dx-card"><h3>Kunlar bo\'yicha hajm (m³)<span>oxirgi 14 kun</span></h3>'+barChart(c.days)+'</div><div class="dx-card"><h3>Tumanlar ulushi<span>'+PER_LBL[period]+'</span></h3>'+donut(c.rows,T.m3)+'</div></div>';
  h+='<div class="dx-card" style="margin-bottom:16px"><h3>GPS va daftar solishtiruvi<span id="dxGpsNote"></span></h3><div id="dxGps"><div style="color:var(--pm-t1,#9fb8ad);padding:6px 2px">⏳ GPS ma\'lumoti hisoblanmoqda…</div></div></div>';
  var tr=c.rows.map(function(r,i){return '<tr data-d="'+esc(r.name)+'" data-tip="'+esc(r.name)+' — '+r.trips+' qatnov · '+fmt(r.m3)+' m³'+(r.ga?' · '+fmt(r.ga,1)+' ga':'')+'"><td data-label="Tuman"><span class="dx-dot" style="background:'+PAL[i%PAL.length]+'"></span><b>'+esc(r.name)+'</b></td><td data-label="Mashina (faol / ro\'yxat)">'+r.act+' / '+r.reg+'</td><td data-label="Qatnov">'+r.trips+'</td><td data-label="Hajm, m³"><b>'+fmt(r.m3)+'</b></td><td data-label="Ulush"><div class="dx-bar"><i style="width:'+(r.m3/maxM*100).toFixed(1)+'%"></i></div></td><td data-label="Maydon, ga">'+(r.ga?fmt(r.ga,1):'—')+'</td><td data-label="m³ / ga">'+(r.ga&&r.m3?fmt(r.m3/r.ga,0):'—')+'</td></tr>';}).join('');
  h+='<div class="dx-card" style="margin-bottom:16px"><h3>Tumanlar kesimida analitika<span>'+PER_LBL[period]+' · daftar bo\'yicha</span></h3><div style="overflow-x:auto"><table class="dx-t"><thead><tr><th>Tuman</th><th>Mashina (faol / ro\'yxat)</th><th>Qatnov</th><th>Hajm, m³</th><th>Ulush</th><th>Maydon, ga</th><th>m³ / ga</th></tr></thead><tbody>'+tr+'<tr class="tot"><td>JAMI</td><td>'+T.act+' / '+T.reg+'</td><td>'+T.trips+'</td><td>'+fmt(T.m3)+'</td><td></td><td>'+fmt(T.ga,1)+'</td><td>'+(T.ga?fmt(T.m3/T.ga,0):'—')+'</td></tr></tbody></table></div></div>';
  var names={musorovoz:'Musorovoz',multilift:'Multilift',samosval:'Samosval',howo:'Howo tyagach',pogruzchik:'Pogruzchik',buldozer:'Buldozer',ekskavator:'Ekskavator',yuk:'Yuk mashinasi'};
  var tp=Object.keys(names).map(function(k){var n=c.types[k];return '<div class="dx-type">'+vehSvg(k)+'<b>'+names[k]+'</b><small>'+(n?n+' ta ro\'yxatda':'ro\'yxatda yo\'q')+'</small></div>';}).join('');
  h+='<div class="dx-card"><h3>Texnika turlari<span>ro\'yxatdagi mashinalar'+(c.types.kompaktor?' · kompaktor: '+c.types.kompaktor+' ta':'')+'</span></h3><div class="dx-types">'+tp+'</div></div>';
  box.innerHTML=h;try{window.__pgLegacyBanner&&window.__pgLegacyBanner();}catch(e){}bindHl(box);box.querySelectorAll('table.dx-t tbody tr').forEach(function(tr,i){tr.style.animationDelay=(i*40)+'ms';});window.__dxLast=c;setTimeout(function(){window.dxGps&&window.dxGps();},30);
  var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  box.querySelectorAll('.dx-count').forEach(function(el){var v=+el.dataset.v,d=+el.dataset.d||0,t0=performance.now();el.textContent=fmt(v,d);return;
    (function tick(t){var k=Math.min(1,(t-t0)/900),e=1-Math.pow(1-k,3);el.textContent=fmt(v*e,d);if(k<1)requestAnimationFrame(tick);})(t0);});
};
var ra=window.renderAll;if(typeof ra==='function')window.renderAll=function(){var r=ra.apply(this,arguments);try{if($('p-dash')&&$('p-dash').classList.contains('active')&&!window.__dxBusy)dxRender();}catch(e){}return r;};
/* kirish sahifasida ham mashinalar harakatlanadi */
function landing(){return;var lo=$('lockOverlay');if(!lo||lo.querySelector('.lp-road'))return;var d=document.createElement('div');d.className='lp-road';d.innerHTML=road(8).replace('class="dx-road"','class="dx-road" style="height:96px;border:0"');lo.appendChild(d);}
/* yon menyu: brend + yangi bosh bo'lim */
function side(){
  var nav=document.querySelector('nav.tabs');if(!nav)return;
  if(!nav.querySelector('.sb-brand')){var lg=(document.querySelector('.letterhead img')||{}).src||'';var b=document.createElement('div');b.className='sb-brand';b.innerHTML=(lg?'<img src="'+lg+'" alt="">':'')+'<div><b>POLIGON NAZORAT</b><small>Andijon viloyati</small></div>';nav.insertBefore(b,nav.firstChild);}
}
window.__pgSfx={del:function(){},horn:function(){},ok:function(){},tick:function(){},bye:function(){}};
function init(){
  side();landing();
  var tab=document.querySelector('.tab[data-t="dash"]');if(tab){tab.addEventListener('click',function(){setTimeout(dxRender,0);});if(!window.__dashOpened){window.__dashOpened=1;tab.click();}}
}
window.addEventListener('load',function(){try{init();}catch(e){console.error('dizayn',e);}});
})();

(function(){
var $=function(i){return document.getElementById(i);};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function sel(){return window.__dxSel?window.__dxSel():isoLocal(new Date());}
function fmt(n){return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,' ');}
/* ---- yozilmagan reyslar (kun bo'yicha, kesh bilan) ---- */
/* ---- TEZLATISH: tashriflar bo'yicha qidiruvni bir marta indekslash (natija o'zgarmaydi) ---- */
(function(){
  var fD=window.visitsGroupingForGroupKeyDate,fK=window.visitsGroupingForGroupKey;
  if(typeof fD!=='function')return;
  window.__origVisitsGrouping=fD;
  var idx=null,sig='',memoK=new Map();
  function sg(){var n=0,v=DB.visits||{};for(var k in v)n+=(v[k]||[]).length;return n+'|'+Object.keys(v).length;}
  function build(){idx=new Map();var v=DB.visits||{};Object.keys(v).forEach(function(distId){(v[distId]||[]).forEach(function(r){
    if(!r||!r.tin||!r.tin.date)return;var p=extractPlate(r.plate)||r.plate,a=idx.get(r.tin.date);if(!a){a=[];idx.set(r.tin.date,a);}
    a.push({d:distId,r:r,p:p,c:ckey(p),l:plateLetters(p)});});});}
  function chk(){var s=sg();if(s!==sig||!idx){sig=s;memoK.clear();build();}}
  window.__visitsOfDate=function(d){chk();return idx.get(d)||[];};
  window.visitsGroupingForGroupKeyDate=function(groupKey,date,distFilter){
    if(!groupKey)return null;chk();
    var parts=String(groupKey).split('|'),core=parts[0],wl=(parts.length>1&&parts[1]!=='?')?parts[1]:null,a=idx.get(date)||[];
    for(var i=0;i<a.length;i++){var e=a[i];if(distFilter&&distFilter!=='all'&&e.d!==distFilter)continue;if(e.c===core&&(!wl||e.l===wl))return e.r.grouping||e.r.plate;}
    return window.visitsGroupingForGroupKey(groupKey);
  };
  if(typeof fK==='function')window.visitsGroupingForGroupKey=function(k){chk();if(memoK.has(k))return memoK.get(k);var v=fK.apply(this,arguments);memoK.set(k,v);return v;};
})();
/* ---- Tashriflar: tashrifni haqiqiy POLIGON (GPS jadvali bo'yicha) tumaniga bog'lash ---- */
var VE={sig:'',idx:null,memo:new WeakMap(),ready:false};
function veSig(){var g=DB.gps||{},ks=Object.keys(g),last=ks.length?ks[ks.length-1]:'';return ks.length+'|'+last+'|'+(last?(g[last]||[]).length:0)+'|'+(window.__dbRev||0);}
function veSec(t){var m=String(t||'').match(/(\d{1,2}):(\d{2})(?::(\d{2}))?/);return m?(+m[1]*3600+ +m[2]*60+(+m[3]||0)):null;}
function veBuild(){VE.idx=new Map();VE.memo=new WeakMap();}
/* v8 TEZLIK: indeks faqat so'ralgan kun uchun (avval har o'zgarishda butun yil GPSi qayta indekslanardi) */
function veDay(date){var A=(DB.gps||{})[date]||[],e=VE.idx.get(date);if(e&&e.a===A&&e.n===A.length)return e.m;
  var m=new Map();A.forEach(function(r){var d=distForGeo(r.geozone);if(!d)return;var s=veSec(r.tin);if(s==null)return;
    var k=ckey(r.plate),a=m.get(k);if(!a){a=[];m.set(k,a);}a.push({s:s,l:plateLetters(r.plate)||'',d:d});});
  if(VE.idx.size>500)VE.idx.clear();VE.idx.set(date,{a:A,n:A.length,m:m});return m;}
/* Imzo (veSig) har bir tashrif uchun emas, hisoblash boshida BIR marta tekshiriladi */
window.__veBegin=function(){try{var sg=veSig();if(sg!==VE.sig||!VE.idx){VE.sig=sg;veBuild();}VE.ready=true;}catch(e){VE.ready=false;}};
window.__visitEffDist=function(rec,storeKey){
  try{
    if(!VE.ready||!VE.idx)window.__veBegin();
    var m=VE.memo.get(rec);if(m!==undefined)return m||storeKey;
    var res=null;
    if(rec&&rec.tin&&rec.tin.date){
      var p=extractPlate(rec.plate)||rec.plate,a=veDay(rec.tin.date).get(ckey(p));
      if(a){var s=veSec(rec.tin.time),lt=plateLetters(p)||'',best=null,bd=1e9;
        a.forEach(function(x){if(lt&&x.l&&x.l!==lt)return;var df=Math.abs(x.s-s);if(df<bd){bd=df;best=x;}});
        if(best&&bd<=600)res=best.d;}
    }
    VE.memo.set(rec,res||false);return res||storeKey;
  }catch(e){return storeKey;}
};
var UC={};
window.__pgUnw=function(date){
  if(UC[date])return UC[date];
  var d0=CUR.date,res={n:0,m:0,per:[]};
  try{CUR.date=date;var merged=mergedGpsForDay(date);
    (DB.districts||[]).forEach(function(d){
      if(d.active===false||/^andijon shahar/i.test(d.name))return;
      var all=compareGlobal(merged,d.id),c=0,m=0;
      all.forEach(function(r){if(r.status==='bad'){c+=(r.missingTimes&&r.missingTimes.length)?r.missingTimes.length:1;m++;}});
      if(c){res.per.push([d.name.replace(/ (tumani|shahar)$/i,''),c,m]);res.n+=c;res.m+=m;}
    });
  }finally{CUR.date=d0;}
  res.per.sort(function(a,b){return b[1]-a[1];});
  return UC[date]=res;
};
/* tumanma-tuman bo'lib hisoblaydi — dastur qotmaydi */
window.__pgUnwAsync=function(date,cb){
  if(UC[date]){cb(UC[date]);return;}
  var ds=(DB.districts||[]).filter(function(d){return d.active!==false&&!/^andijon shahar/i.test(d.name);}),res={n:0,m:0,per:[]},i=0,merged=null;
  (function step(){
    if(merged===null){try{merged=mergedGpsForDay(date);}catch(e){merged=[];}}
    if(i>=ds.length){res.per.sort(function(a,b){return b[1]-a[1];});UC[date]=res;cb(res);return;}
    var d=ds[i++],keep=CUR.date;
    try{CUR.date=date;var all=compareGlobal(merged,d.id),c=0,m=0;all.forEach(function(r){if(r.status==='bad'){c+=(r.missingTimes&&r.missingTimes.length)?r.missingTimes.length:1;m++;}});
      if(c){res.per.push([d.name.replace(/ (tumani|shahar)$/i,''),c,m]);res.n+=c;res.m+=m;}}catch(e){}finally{CUR.date=keep;}
    setTimeout(step,0);
  })();
};
var unwT=null;
function scheduleUnw(delay){clearTimeout(unwT);unwT=setTimeout(function(){var run=function(){try{window.__pgUnwAsync(sel(),function(){ticker();});}catch(e){}};if(window.requestIdleCallback)requestIdleCallback(run,{timeout:4000});else run();},delay||800);}
var _d=window.dirty;if(typeof _d==='function')window.dirty=function(){try{delete UC[CUR.date];if($('topStats'))scheduleUnw(15000);}catch(e){}return _d.apply(this,arguments);};
window.__pgClear=function(){UC={};if(window.__dxClear)window.__dxClear();};
function dayStats(date){
  var J=(DB.journal||{})[date]||{},ds=(DB.districts||[]).filter(function(d){return d.active!==false;}),t=0,m=0,pl={};
  ds.forEach(function(d){(J[d.id]||[]).forEach(function(r){t++;m+=+r.m3||0;if(r.plate)pl[String(r.plate).replace(/\s/g,'')]=1;});});
  return {t:t,m:m,v:Object.keys(pl).length};
}
/* ---- yuqori o'ng burchakdagi jonli raqamlar ---- */
function chips(date,un){
  var s=dayStats(date);
  return [['🔁',s.t,'qatnov (daftar)'],['📦',Math.round(s.m),'m³ hajm'],['🚛',s.v,'faol mashina'],['⚠️',un==null?'…':un,'yozilmagan reys']];
}
function chipHtml(c){return '<div class="ts"><i>'+c[0]+'</i><div><b class="tsv" data-v="'+c[1]+'">'+(c[1]==='…'?'…':fmt(c[1]))+'</b><small>'+c[2]+'</small></div></div>';}
function animateTo(el,v){el.textContent=fmt(v);return;var from=+String(el.textContent).replace(/\s/g,'')||0;if(from===v){el.textContent=fmt(v);return;}var t0=performance.now();el.classList.add('pulse');
  (function tick(t){var k=Math.min(1,(t-t0)/800),e=1-Math.pow(1-k,3);el.textContent=fmt(from+(v-from)*e);if(k<1)requestAnimationFrame(tick);else setTimeout(function(){el.classList.remove('pulse');},400);})(t0);}
var tsT=null;
function ticker(){
  if(typeof DB==='undefined'||!DB.journal)return;
  var date=sel(),el=$('topStats');
  if(!el){el=document.createElement('div');el.id='topStats';(document.querySelector('header.letterhead')||document.body).appendChild(el);}
  var un=(UC[date]||{}).n;
  var c=chips(date,un);
  if(!el.querySelector('.ts')){el.innerHTML='<div class="ts-live">jonli · '+ddmm(date)+'</div>'+c.map(chipHtml).join('');}
  else{var live=el.querySelector('.ts-live');if(live)live.textContent='jonli · '+ddmm(date);el.querySelectorAll('.tsv').forEach(function(b,i){var v=c[i][1];if(v==='…'){b.textContent='…';return;}animateTo(b,+v);});}
  var strip=document.querySelector('#mHome .ts-strip');
  if(strip){strip.innerHTML=c.map(chipHtml).join('');}
  if(un==null)scheduleUnw(900);
}
function mobileStrip(){var h=$('mHome');if(!h||h.querySelector('.ts-strip'))return;var s=document.createElement('div');s.className='ts-strip';h.insertBefore(s,h.firstChild);ticker();}
/* ---- yon menyu pastki qismi ---- */
function paintLang(){var b=$('sbLang');if(b)b.textContent=localStorage.getItem('pgLang')==='cyr'?'🌐 Lotin':'🌐 Кирилл';}
function sideFoot(){
  var nav=document.querySelector('nav.tabs');if(!nav||nav.querySelector('.sb-foot'))return;
  var f=document.createElement('div');f.className='sb-foot';
  f.innerHTML='<div class="sb-st" id="sbSt"></div><div class="sb-btns"><button id="sbSave" type="button">💾 Saqlash</button><button id="sbLang" type="button" data-nocyr="1"></button><button id="sbOut" type="button">🚪 Chiqish</button></div><a id="sbSite" href="/" style="display:block;margin-top:8px;text-align:center;padding:8px;border-radius:10px;background:rgba(255,255,255,.1);color:inherit;font:700 12.5px system-ui;text-decoration:none">🌐 Asosiy sahifa (sayt)</a>';
  nav.appendChild(f);
  $('sbSave').onclick=function(){var b=$('fbNow');if(b)b.click();};
  $('sbLang').onclick=function(){var b=$('fbLang');if(b)b.click();setTimeout(paintLang,60);};
  $('sbOut').onclick=function(){var b=$('fbOut');if(b)b.click();};
  $('sbSite').addEventListener('click',function(){window.__pgLeave=true;},true);
  var m=$('fbMsg');function sync(){$('sbSt').textContent=((m&&m.textContent)||'').replace(/\s*\(.*?\)\s*$/,'');}
  if(m)new MutationObserver(sync).observe(m,{childList:true,characterData:true,subtree:true});sync();paintLang();
}
/* ---- Netlify belgisi yashirilmaydi (8.2): pastki menyu belgidan yuqoriga surilgan ---- */
function killBadge(){return;
  Array.prototype.forEach.call(document.body.children,function(e){
    if(!e||e.__bk)return;var tn=e.tagName;
    if(tn==='SCRIPT'||tn==='STYLE'||tn==='MAIN'||tn==='NAV'||tn==='HEADER'||tn==='FOOTER'||tn==='CANVAS')return;
    var small=e.childElementCount<6,txt=small?(e.textContent||'').trim():'',sh=e.shadowRoot?(e.shadowRoot.textContent||''):'';
    var isB=/netlify/i.test(e.id||'')||/netlify/i.test(String(e.className||''))||(small&&/Powered by Netlify/i.test(txt)&&txt.length<80)||/Netlify/i.test(sh)||(small&&/netlify/i.test((e.outerHTML||'').slice(0,600)));
    if(isB){e.style.setProperty('display','none','important');e.__bk=1;}
  });
}
window.__pgSfx=window.__pgSfx||{};window.__pgWelcome=function(){};window.__pgBye=function(){return Promise.resolve();};
/* ---- Tashriflar: davomiylik bo'sh bo'lsa kirish/chiqish vaqtidan hisoblanadi ---- */
window.durOf=function(r){
  if(r&&r.duration)return r.duration;
  try{var tin=r.tin&&r.tin.time,m=String(r.toutStr||'').trim().match(/(\d{1,2}):(\d{2}):(\d{2})\s*$/);if(!tin||!m)return '';
    var a=tin.split(':').map(Number),s=(+m[1]*3600+ +m[2]*60+ +m[3])-(a[0]*3600+a[1]*60+(a[2]||0));if(s<0)s+=86400;
    return Math.floor(s/3600)+':'+('0'+Math.floor(s%3600/60)).slice(-2)+':'+('0'+(s%60)).slice(-2);}catch(e){return '';}
};
/* ---- Oylik svod: har tuman alohida A4 ---- */
window.printSvodAll=async function(){
  var sl=$('svodDist');if(!sl)return;var orig=sl.value,html='';
  (DB.districts||[]).filter(function(d){return d.active!==false&&!/^andijon shahar/i.test(d.name);}).forEach(function(d){
    sl.value=d.id;try{renderOylikSvod();}catch(e){}var a=$('svodPrintArea');if(a)html+='<div class="svod-pg">'+a.outerHTML+'</div>';});
  sl.value=orig;try{renderOylikSvod();}catch(e){}
  var box=document.createElement('div');box.id='svodAllPrint';box.innerHTML=html;document.body.appendChild(box);
  var g=await qrGet({kind:'hisobot',title:'Oylik svod hisoboti — barcha tumanlar (har biri alohida varaq)',date:(($('svodFrom')||{}).value&&($('svodTo')||{}).value)?ddmm($('svodFrom').value)+' – '+ddmm($('svodTo').value):ddmm(isoLocal(new Date())),note:'Chop etilgan hisobot — har tuman alohida varaqda.'});
  if(g)qrInject(box,g.mid);
  document.body.classList.add('print-svod-all');
  var done=function(){document.body.classList.remove('print-svod-all');box.remove();window.removeEventListener('afterprint',done);};
  window.addEventListener('afterprint',done);setTimeout(function(){try{window.print();}catch(e){done();}},150);
};
/* ---- Mashinalar: DXSH ni ham biriktirish ---- */
function vehMchj(){
  var m3=$('nM3');if(!m3||$('nVehMchj'))return;
  var s=document.createElement('select');s.id='nVehMchj';s.style.cssText='min-width:230px';s.title='Mashina qaysi DXSH (korxona)ga tegishli';
  s.innerHTML='<option value="">— DXSH (korxona) tanlang —</option>'+(DB.mchj||[]).map(function(m){return '<option value="'+esc(m.id)+'">'+esc(m.name)+(m.tumanId?' — '+esc(distName(m.tumanId)):'')+'</option>';}).join('');
  m3.insertAdjacentElement('afterend',s);
  var dsel=$('nVehDist');if(dsel)dsel.addEventListener('change',function(){var c=(DB.mchj||[]).filter(function(m){return m.tumanId===dsel.value;});if(c.length===1)s.value=c[0].id;});
}
var _av=window.addVehicle;
if(typeof _av==='function')window.addVehicle=function(){
  var before=Object.keys(DB.vehicles||{}),mj=($('nVehMchj')||{}).value;
  var r=_av.apply(this,arguments);
  try{var added=Object.keys(DB.vehicles||{}).filter(function(k){return before.indexOf(k)<0;});
    if(mj&&added.length){var m=(DB.mchj||[]).find(function(x){return x.id===mj;});
      if(m){m.plates=m.plates||[];added.forEach(function(k){if(m.plates.indexOf(k)<0)m.plates.push(k);});try{__mchjIndex=null;}catch(e){}window.__dbRev=(window.__dbRev||0)+1;dirty();try{renderAll();}catch(e){}}}
  }catch(e){}
  return r;
};
function svodBtn(){
  var b=document.querySelector('#p-oyliksvod button[onclick="printOylikSvod()"]');if(!b||$('svodAllBtn'))return;
  var n=document.createElement('button');n.id='svodAllBtn';n.className='btn';n.type='button';n.textContent='🖨 Hamma tumanlar (har biri alohida A4)';n.onclick=window.printSvodAll;b.insertAdjacentElement('afterend',n);
}
/* chop etishda sahifani to'ldirish: qatorlar soniga qarab yozuv o'lchamini tanlaydi */
window.__pfApply=function(){document.querySelectorAll('#svodPrintArea,#reportArea').forEach(function(a){
  a.classList.remove('pf');a.style.removeProperty('--pfh');a.style.removeProperty('--pff');
  var n=a.querySelectorAll('tr').length;if(n>75)return;
  var budget=a.querySelector('.rep-sign img,.svod-sign img')?492:560;var h=Math.max(9,Math.min(24,Math.floor(budget/n))),f=Math.max(6.8,Math.min(11,h-4));
  a.style.setProperty('--pfh',h+'px');a.style.setProperty('--pff',f+'px');a.classList.add('pf');});};
window.addEventListener('beforeprint',window.__pfApply);
var hidFx=[];
window.addEventListener('beforeprint',function(){hidFx=[];Array.prototype.forEach.call(document.body.children,function(e){if(e.tagName==='SCRIPT'||e.tagName==='STYLE')return;var cs=getComputedStyle(e);if(cs.position==='fixed'&&cs.display!=='none'){hidFx.push([e,e.style.display]);e.style.setProperty('display','none','important');}});});
window.addEventListener('afterprint',function(){hidFx.forEach(function(x){x[0].style.removeProperty('display');if(x[1])x[0].style.display=x[1];});hidFx=[];});
/* ---- Ro'yxatlarda Jalaquduq 2 (qo'lda yozilgan tanlov ro'yxatlari) ---- */
function fixDistSelects(){
  if(!(DB.districts||[]).some(function(d){return d.id==='jalaquduq2';}))return;
  document.querySelectorAll('select').forEach(function(s){
    var jo=null,has=false;for(var i=0;i<s.options.length;i++){if(s.options[i].value==='jalaquduq')jo=s.options[i];if(s.options[i].value==='jalaquduq2')has=true;}
    if(jo&&!has){var o=document.createElement('option');o.value='jalaquduq2';o.textContent='Jalaquduq 2 (noqonuniy)';jo.parentNode.insertBefore(o,jo.nextSibling);}
  });
}
/* ---- GPS hisobot (tuman kesimida): xom signal, birlashtirilgan reys, qayta kirishlar ---- */
function gpsRepData(from,to){
  var per={};(DB.districts||[]).filter(function(d){return d.active!==false;}).forEach(function(d){per[d.id]={name:d.name,raw:0,pl:{},dy:{},trips:0};});
  var allPl={};svodDates(from,to).forEach(function(date){(DB.gps[date]||[]).forEach(function(r){var P=per[distForGeo(r.geozone)];if(!P)return;P.raw++;P.pl[normPlate(r.plate)]=1;allPl[normPlate(r.plate)]=1;P.dy[date]=1;});});
  var R=svodCompute(from,to,'all');Object.keys(R.byDist||{}).forEach(function(id){if(per[id])per[id].trips=R.byDist[id].g||0;});
  var rows=Object.keys(per).map(function(id){var P=per[id];return {name:P.name,raw:P.raw,trips:P.trips,re:Math.max(0,P.raw-P.trips),veh:Object.keys(P.pl).length,days:Object.keys(P.dy).length};}).filter(function(x){return x.raw||x.trips;}).sort(function(a,b){return b.raw-a.raw;});
  var T={raw:0,trips:0,re:0,veh:Object.keys(allPl).length};rows.forEach(function(x){T.raw+=x.raw;T.trips+=x.trips;T.re+=x.re;});
  return {rows:rows,T:T};
}
function gpsRepTable(d){
  var tr=d.rows.map(function(x,i){return '<tr><td>'+(i+1)+'</td><td style="text-align:left">'+esc(x.name)+'</td><td>'+fmt(x.raw)+'</td><td><b>'+fmt(x.trips)+'</b></td><td>'+fmt(x.re)+'</td><td>'+fmt(x.veh)+'</td><td>'+x.days+'</td></tr>';}).join('');
  return '<table class="official"><thead><tr><th>№</th><th>Tuman (poligon)</th><th>GPS signal (xom)</th><th>Reys (birlashtirilgan)</th><th>Qayta kirishlar</th><th>Mashina</th><th>Kun</th></tr></thead><tbody>'+tr+'<tr><td colspan="2"><b>Jami</b></td><td><b>'+fmt(d.T.raw)+'</b></td><td><b>'+fmt(d.T.trips)+'</b></td><td><b>'+fmt(d.T.re)+'</b></td><td><b>'+fmt(d.T.veh)+'</b></td><td></td></tr></tbody></table>';
}
function gpsRepRange(){var f=($('svodFrom')||{}).value,t=($('svodTo')||{}).value;if(!f||!t){var d=sel();f=d.slice(0,8)+'01';t=d;}return [f,t];}
window.gpsRepShow=function(){
  var card=$('gpsRepCard');if(!card)return;
  var r=gpsRepRange(),d=gpsRepData(r[0],r[1]);
  card.style.display='block';
  card.innerHTML='<h3 style="margin:0 0 8px">📡 GPS hisobot — tuman kesimida <small style="opacity:.7">'+ddmm(r[0])+' – '+ddmm(r[1])+'</small></h3>'
   +'<div class="msg info" style="margin-bottom:8px">«GPS signal» — tizim yozgan xom kirishlar; «Reys» — bir mashinaning ketma-ket yaqin signallari birlashtirilgan haqiqiy qatnovlar; «Qayta kirishlar» — birlashtirilgan (qayta qayd etilgan) signallar.</div>'
   +'<div style="overflow-x:auto">'+gpsRepTable(d)+'</div>'
   +'<div class="row" style="margin-top:10px;gap:8px"><button class="btn gold" type="button" onclick="gpsRepPrint()">🖨 Chop etish</button><button class="btn" type="button" id="gpsRepTg" onclick="gpsRepSend()" style="border:2px solid #229ed9">📨 GPS bildirgi → Telegram (PDF)</button><span id="gpsRepSt" class="hint"></span></div>';
};
window.gpsRepPrint=async function(){
  var r=gpsRepRange(),d=gpsRepData(r[0],r[1]);
  var head=(document.querySelector('#svodHeader .rep-head')||{}).outerHTML||'';
  var box=document.createElement('div');box.id='svodAllPrint';
  box.innerHTML='<div class="svod-pg"><div class="card">'+head+'<div class="rep-title">GPS MONITORING HISOBOTI (tuman kesimida)<br>'+ddmm(r[0])+' – '+ddmm(r[1])+'</div>'+gpsRepTable(d)+'<div class="rep-sign"><span>Poligonlar bo\'yicha texnik</span><span>_______________</span><span>R.Boynazarov</span></div></div></div>';
  document.body.appendChild(box);
  var g=await qrGet({kind:'gps',title:'GPS monitoring hisoboti (tuman kesimida)',date:ddmm(r[0])+' – '+ddmm(r[1]),cols:['Tuman','GPS signal','Reys','Qayta kirish','Mashina','Kun'],rows:d.rows.map(function(x){return [x.name,x.raw,x.trips,x.re,x.veh,x.days];}),totals:[['GPS signal',d.T.raw],['Reys',d.T.trips],['Qayta kirish',d.T.re],['Mashina (noyob)',d.T.veh]],note:'Chop etilgan hisobot.'});
  if(g)qrInject(box,g.mid);
  document.body.classList.add('print-svod-all');
  var done=function(){document.body.classList.remove('print-svod-all');box.remove();window.removeEventListener('afterprint',done);};
  window.addEventListener('afterprint',done);setTimeout(function(){try{window.print();}catch(e){done();}},150);
};
window.gpsRepSend=async function(){
  var st=$('gpsRepSt'),b=$('gpsRepTg');if(!window.__pgB||!window.__tgPost){if(st)st.textContent='Bildirgi moduli yuklanmagan.';return;}
  if(b)b.disabled=true;
  try{
    var r=gpsRepRange(),d=gpsRepData(r[0],r[1]),B=window.__pgB,today=ddmm(isoLocal(new Date()));
    if(st)st.textContent='⏳ PDF tayyorlanmoqda…';
    var tr=d.rows.map(function(x,i){return '<tr><td style="'+B.TD()+'">'+(i+1)+'</td><td style="'+B.TD()+';text-align:left;font-weight:700">'+B.E(x.name)+'</td><td style="'+B.TD()+'">'+fmt(x.raw)+'</td><td style="'+B.TD()+';font-weight:700">'+fmt(x.trips)+'</td><td style="'+B.TD()+'">'+fmt(x.re)+'</td><td style="'+B.TD()+'">'+x.veh+'</td><td style="'+B.TD()+'">'+x.days+'</td></tr>';}).join('');
    var th=['№','Tuman (poligon)','GPS signal (xom)','Reys (birlashtirilgan)','Qayta kirishlar','Mashina','Kun'].map(function(h){return '<th style="'+B.TH+'">'+h+'</th>';}).join('');
    var qr=await B.qrSign({kind:'gps',title:'GPS monitoring hisoboti (tuman kesimida)',date:ddmm(r[0])+' – '+ddmm(r[1]),cols:['Tuman','GPS signal','Reys','Qayta kirish','Mashina','Kun'],rows:d.rows.map(function(x){return [x.name,x.raw,x.trips,x.re,x.veh,x.days];}),totals:[['GPS signal',d.T.raw],['Reys',d.T.trips],['Qayta kirish',d.T.re],['Mashina (noyob)',d.T.veh]],note:'Ma\'lumotlar GPS monitoring tizimidan avtomatik hisoblangan.'});
    var tot='<tr><td style="'+B.TD()+';background:#eeeeee" colspan="2"><b>Jami</b></td><td style="'+B.TD()+';background:#eeeeee"><b>'+fmt(d.T.raw)+'</b></td><td style="'+B.TD()+';background:#eeeeee"><b>'+fmt(d.T.trips)+'</b></td><td style="'+B.TD()+';background:#eeeeee"><b>'+fmt(d.T.re)+'</b></td><td style="'+B.TD()+';background:#eeeeee"><b>'+fmt(d.T.veh)+'</b></td><td style="'+B.TD()+';background:#eeeeee"></td></tr>';
    var html=B.PAGE(B.LH()+'<div style="text-align:center;margin:6px 0 20px"><div style="font-size:24px;font-weight:700;letter-spacing:3px;color:#000">GPS MONITORING HISOBOTI</div><div style="font-size:16px;font-weight:400;margin-top:5px">Poligonlar bo\'yicha texnik R.Boynazarovdan</div><div style="font-size:16px;margin-top:6px"><b>'+ddmm(r[0])+' – '+ddmm(r[1])+'</b> davri, tuman kesimida</div></div><table style="width:100%;border-collapse:collapse;margin:4px 0 16px"><tr>'+th+'</tr>'+tr+tot+'</table><p style="margin:0;font-size:14px;line-height:1.55;color:#222"><b>GPS signal</b> — tizim yozgan xom kirishlar. <b>Reys</b> — bir mashinaning ketma-ket yaqin signallari birlashtirilgan haqiqiy qatnovlar. <b>Qayta kirishlar</b> — birlashtirilgan, qayta qayd etilgan signallar.</p>',B.SIGN(today,qr));
    var blob=await window.__pgMakePdf([{html:html,w:794,h:1123}],'GPS hisobot');
    if(qr&&qr.id)await B.qrUpload(qr,blob);
    var cap='<b>Assalomu alaykum!</b>\n\n📡 <b>GPS monitoring hisoboti</b> — tuman kesimida\n🗓 <b>'+ddmm(r[0])+' – '+ddmm(r[1])+'</b>\n📍 GPS signal: <b>'+fmt(d.T.raw)+'</b> · reys: <b>'+fmt(d.T.trips)+'</b> · qayta kirish: <b>'+fmt(d.T.re)+'</b> · mashina: <b>'+fmt(d.T.veh)+'</b>'+(qr&&qr.url?'\n\n🔐 <a href="'+qr.url+'">Hujjatni tekshirish (QR) · № '+qr.no+'</a>':'');
    await window.__tgPost({blob:blob,name:'GPS_hisobot_'+r[0]+'_'+r[1]+'.pdf',doc:true,w:0,h:0},cap);
    if(st)st.textContent='✅ Telegramga yuborildi.'+(qr&&qr.err?' ⚠️ QR yaratilmadi: '+qr.err+' (Worker v3 ni yangilang).':' 🔐 QR imzo qo\'shildi.');
  }catch(e){if(st)st.textContent='❌ Yuborilmadi: '+(e.message||e);}
  finally{if(b)b.disabled=false;}
};
function gpsRepBtn(){
  var b=document.querySelector('#p-oyliksvod button[onclick="printOylikSvod()"]');if(!b||$('gpsRepBtn'))return;
  var n=document.createElement('button');n.id='gpsRepBtn';n.className='btn blue';n.type='button';n.textContent='📡 GPS hisobot (tuman kesimida)';n.onclick=window.gpsRepShow;
  var all=$('svodAllBtn')||b;all.insertAdjacentElement('afterend',n);
  var c=document.createElement('div');c.id='gpsRepCard';c.className='card';c.style.display='none';c.style.marginTop='12px';
  var info=document.querySelector('#p-oyliksvod .msg.info');if(info)info.insertAdjacentElement('afterend',c);
}
/* ---- ESKI TUMAN IDLARINI YANGISIGA O'TKAZISH ---- */
var LEG_RULES=[['andijonsh',/^andijon shahar/i],['d1787197556826',/^xonobod shahar/i],['asaka',/^asaka/i],['buloqboshi',/^buloqboshi/i],['andijontn',/^andijon tumani/i],['oltinkol',/^oltinko/i]];
function legacyPlan(){
  var ds=DB.districts||[],ids={};ds.forEach(function(d){ids[d.id]=1;});var plan=[];
  LEG_RULES.forEach(function(r){
    var L=r[0];if(ids[L])return;
    var T=ds.find(function(d){return d.id!==L&&r[1].test(d.name);});if(!T)return;
    var vis=(DB.visits&&DB.visits[L]||[]).length,jr=0,veh=0,mj=0;
    Object.keys(DB.journal||{}).forEach(function(dt){var a=(DB.journal[dt]||{})[L];if(a)jr+=a.length;});
    Object.keys(DB.vehicles||{}).forEach(function(k){if(DB.vehicles[k].homeDist===L)veh++;});
    (DB.mchj||[]).forEach(function(m){if(m.tumanId===L)mj++;});
    if(vis||jr||veh||mj)plan.push({L:L,T:T.id,name:T.name,vis:vis,jr:jr,veh:veh,mj:mj});
  });
  return plan;
}
function legacyApply(plan){
  plan.forEach(function(p){
    if(DB.visits&&DB.visits[p.L]){DB.visits[p.T]=DB.visits[p.L].concat(DB.visits[p.T]||[]);delete DB.visits[p.L];}
    Object.keys(DB.journal||{}).forEach(function(dt){var day=DB.journal[dt];if(day&&day[p.L]){day[p.T]=(day[p.T]||[]).concat(day[p.L]);delete day[p.L];}});
    Object.keys(DB.vehicles||{}).forEach(function(k){if(DB.vehicles[k].homeDist===p.L)DB.vehicles[k].homeDist=p.T;});
    (DB.mchj||[]).forEach(function(m){if(m.tumanId===p.L)m.tumanId=p.T;});
  });
  try{__mchjIndex=null;}catch(e){}window.__dbRev=(window.__dbRev||0)+1;
  try{clearGeoCache();}catch(e){}try{invalidateVisitCache();}catch(e){}try{window.__pgClear&&window.__pgClear();}catch(e){}
  dirty();try{renderAll();}catch(e){}
}
function legacyBackup(){
  var a=document.createElement('a'),blob=new Blob([JSON.stringify(DB)],{type:'application/json'});
  a.href=URL.createObjectURL(blob);a.download='poligon_nazorat_zaxira_'+isoLocal(new Date())+'.json';document.body.appendChild(a);a.click();setTimeout(function(){a.remove();URL.revokeObjectURL(a.href);},1500);
}
window.__pgLegacyPlan=legacyPlan;
window.__pgLegacyFix=function(){
  var plan=legacyPlan();if(!plan.length){alert('Eski tuman identifikatorlari topilmadi — hammasi to\'g\'ri.');return;}
  var tx=plan.map(function(p){return '• '+p.name+': '+fmt(p.vis)+' tashrif, '+p.jr+' daftar yozuvi, '+p.veh+' mashina, '+p.mj+' DXSH';}).join('\n');
  if(!confirm('Eski identifikatorlar yangi tumanlarga o\'tkaziladi:\n\n'+tx+'\n\nAvval zaxira nusxa yuklab olinadi. Davom etamizmi?'))return;
  legacyBackup();legacyApply(plan);
  var st=$('legacySt');if(st)st.textContent='✅ O\'tkazildi. Saqlash avtomatik bajariladi.';
  legacyBanner();
};
function legDetail(p){var a=[];if(p.vis)a.push(fmt(p.vis)+' tashrif');if(p.jr)a.push(p.jr+' daftar yozuvi');if(p.veh)a.push(p.veh+' mashina');if(p.mj)a.push(p.mj+' DXSH');return a.join(', ')||'—';}
/* Xavfsiz qism: mashina biriktirilgan tuman va DXSH tumani (reestrdan yuklaganda eski kod qaytadan paydo bo'ladi) — o'zi to'g'rilanadi.
   Tashrif va daftar yozuvlari esa faqat «To'g'rilash» tugmasi bilan (zaxira nusxadan keyin) o'tkaziladi. */
function legacySafe(){
  try{
    if(typeof DB==='undefined'||!DB.districts)return;
    var rev=window.__dbRev||0;if(window.__legRev===rev)return;window.__legRev=rev;
    var plan=legacyPlan(),n=0;if(!plan.length)return;
    plan.forEach(function(p){
      Object.keys(DB.vehicles||{}).forEach(function(k){if(DB.vehicles[k].homeDist===p.L){DB.vehicles[k].homeDist=p.T;n++;}});
      (DB.mchj||[]).forEach(function(m){if(m.tumanId===p.L){m.tumanId=p.T;n++;}});
    });
    if(n){try{__mchjIndex=null;}catch(e){}dirty();window.__legRev=window.__dbRev;}
  }catch(e){}
}
function legacyBanner(){
  legacySafe();
  var box=$('dxLegacy');var plan=legacyPlan();
  if(box){box.innerHTML=plan.length?'<div style="margin:0 0 14px;padding:12px 16px;border-radius:16px;background:rgba(255,170,0,.12);border:1px solid rgba(255,170,0,.5);display:flex;gap:12px;align-items:center;flex-wrap:wrap"><span style="font-size:20px">⚠️</span><span style="flex:1;min-width:220px;font-size:14px;line-height:1.45"><b>Ba\'zi yozuvlar eski tuman kodi bilan saqlangan</b> ('+plan.map(function(p){return p.name+': '+legDetail(p);}).join('; ')+'). Ular yangi tumanga ulanmagani uchun ayrim hisobotlarda to\'liq ko\'rinmasligi mumkin. «To\'g\'rilash» tugmasi hammasini yangi tumanga o\'tkazadi (avval zaxira nusxa yuklab olinadi).</span><button class="btn gold" type="button" onclick="__pgLegacyFix()">🛠 To\'g\'rilash</button></div>':'';}
  var c=$('legacyCard');if(c){c.querySelector('.lg-body').innerHTML=plan.length?plan.map(function(p){return '<div>• <b>'+esc(p.name)+'</b>: '+fmt(p.vis)+' tashrif · '+p.jr+' daftar yozuvi · '+p.veh+' mashina · '+p.mj+' DXSH</div>';}).join(''):'✅ Eski identifikatorlar yo\'q — hammasi to\'g\'ri.';}
}
window.__pgLegacyBanner=legacyBanner;
function legacyCard(){
  var soz=$('p-soz');if(!soz||$('legacyCard'))return;
  var c=document.createElement('div');c.id='legacyCard';c.className='card';
  c.innerHTML='<h3>🛠 Ma\'lumotni tekshirish va tuzatish</h3><div class="hint">Tumanlar qayta yaratilganda ba\'zi eski yozuvlar (tashriflar, daftar, mashinalar) eski identifikator ostida qolib ketishi mumkin va ular hisobotlarga kirmaydi. Quyida topilganlari:</div><div class="lg-body" style="margin:8px 0;font-size:14px;line-height:1.7"></div><div class="row" style="gap:8px"><button class="btn gold" type="button" onclick="__pgLegacyFix()">🛠 Yangi tumanlarga o\'tkazish (zaxira nusxa bilan)</button><button class="btn ghost" type="button" onclick="__pgLegacyBanner()">🔄 Qayta tekshirish</button><span id="legacySt" class="hint"></span></div>';
  soz.insertBefore(c,soz.firstChild);legacyBanner();
}
/* ---- Solishtirish: aniq holatlar, GPS qayerda bo'lgani, tuman xulosasi, GPS dan daftarni to'ldirish ---- */
var SX={key:'',map:null};
function solMap(){
  var k=CUR.date+'|'+(window.__dbRev||0)+'|'+((DB.gps||{})[CUR.date]||[]).length;
  if(SX.key===k&&SX.map)return SX.map;
  var m={};
  try{mergedGpsForDay(CUR.date).forEach(function(g){var id=distForGeo(g.geozone)||'?',ck=ckey(g.plate),lt=plateLetters(g.plate)||'';
    (m[ck]=m[ck]||[]).push({lt:lt,d:id});});}catch(e){}
  SX.key=k;SX.map=m;return m;
}
function whereGps(plate,dist){
  var m=solMap(),ck=ckey(plate),lt=plateLetters(plate)||'',out={};
  (m[ck]||[]).forEach(function(x){if(lt&&x.lt&&x.lt!==lt)return;if(x.d===dist)return;out[x.d]=(out[x.d]||0)+1;});
  return out;
}
window.__pgHint=function(r,diff){
  try{
    if(!(diff>0))return '';
    var w=whereGps(r.plate,r.dist),ks=Object.keys(w);
    if(ks.length)return '<div style="font-size:11.5px;margin-top:4px;color:var(--pm-hy,#ffd180)">🛰 GPS boshqa joyda: '+ks.map(function(k){return '<b>'+esc(distName(k)||'tuman aniqlanmagan')+'</b> — '+w[k]+' ta';}).join(', ')+'</div>';
    if(r.gCnt===0)return '<div style="font-size:11.5px;margin-top:4px;color:var(--pm-hr,#ff8a80)">🛰 Shu kuni mashina GPSda umuman yo\'q</div>';
  }catch(e){}
  return '';
};
window.__pgSolSummary=function(rows){
  try{
    var box=$('solSum'),tbl=$('solTbl');if(!tbl)return;
    if(!box){box=document.createElement('div');box.id='solSum';tbl.parentNode.insertBefore(box,tbl);}
    var per={};
    rows.forEach(function(r){var P=per[r.dist]||(per[r.dist]={j:0,g:0,over:[],none:[],miss:0});P.j+=r.jCnt;P.g+=r.gCnt;
      var d=r.jCnt-r.gCnt;if(d>0){if(r.gCnt===0)P.none.push([r.plate,r.jCnt]);else P.over.push([r.plate,d]);}if(d<0)P.miss+=-d;});
    var list=Object.keys(per).filter(function(id){var P=per[id];return P.j!==P.g;});
    if(!list.length){box.innerHTML='<div class="msg ok" style="display:block;margin:0 0 10px">✅ Tanlangan kunda daftar va GPS reyslari bir xil.</div>';return;}
    var top=function(a){a.sort(function(x,y){return y[1]-x[1];});return a.slice(0,5).map(function(x){return '<b>'+esc(x[0])+'</b> ('+x[1]+')';}).join(', ')+(a.length>5?' va yana '+(a.length-5)+' ta':'');};
    box.innerHTML=list.map(function(id){var P=per[id],d=P.j-P.g;
      return '<div style="margin:0 0 8px;padding:10px 14px;border-radius:14px;background:rgba(255,170,0,.1);border:1px solid rgba(255,170,0,.4);font-size:13.5px;line-height:1.5"><b>📍 '+esc(distName(id))+'</b> — GPS: <b>'+P.g+'</b> · Daftar: <b>'+P.j+'</b> · Farq: <b style="color:'+(d>0?'#ffd180':'#ff8a80')+'">'+(d>0?'+':'')+d+'</b>'
       +(P.over.length?'<div>⚠️ Ko\'p yozilgan (GPS dan ortiq): '+top(P.over)+'</div>':'')
       +(P.none.length?'<div>🔴 GPS umuman yo\'q: '+top(P.none)+'</div>':'')
       +(P.miss?'<div>📝 GPSda bor, daftarga yozilmagan: <b>'+P.miss+'</b> reys</div>':'')+'</div>';}).join('');
  }catch(e){}
};
window.__pgFillFromGps=function(){
  var id=CUR.sDist;if(!id||id==='all'){alert('Avval yuqoridan tumanni tanlang.');return;}
  var mv=missingVisitsRows();
  if(!mv.rows.length){alert('Bu tuman va kun uchun GPS bo\'yicha yozilmagan qatnov yo\'q.');return;}
  var pl={};mv.rows.forEach(function(r){pl[r.plate]=(pl[r.plate]||0)+1;});var ks=Object.keys(pl);
  if(!confirm(distName(id)+' — '+ddmm(CUR.date)+'\nGPS bo\'yicha yozilmagan '+mv.rows.length+' ta qatnov ('+ks.length+' ta mashina) kunlik daftarga qo\'shilsinmi?\n\n'+ks.slice(0,12).map(function(k){return k+(pl[k]>1?' ×'+pl[k]:'');}).join(', ')+(ks.length>12?' …':'')+'\n\nBekor qilish uchun «Ortga qaytarish» ishlaydi.'))return;
  try{snap('GPS bo\'yicha daftarni to\'ldirish: '+distName(id)+' '+CUR.date,'day');}catch(e){}
  DB.journal[CUR.date]=DB.journal[CUR.date]||{};var arr=DB.journal[CUR.date][id]=DB.journal[CUR.date][id]||[];
  mv.rows.forEach(function(r){var v=(DB.vehicles||{})[r.plate]||{},mj=null;try{mj=mchjForPlate(r.plate,id);}catch(e){}
    arr.push({plate:r.plate,driver:v.driver||'',m3:+v.m3||7,time:String(r.tin||'').slice(0,5),dxshId:(mj&&mj.id)?mj.id:''});});
  dirty();try{renderAll();}catch(e){}
};
window.__pgWhere=function(plate,dist){var w=whereGps(plate,dist),ks=Object.keys(w);return ks.map(function(k){return (distName(k)||'tuman aniqlanmagan')+' — '+w[k]+' ta';}).join(', ');};
function solFillBtn(){
  var pdf=document.querySelector('#p-sol button[onclick*="printMissingVisitsReport"]');if(!pdf||document.getElementById('solFillBtn'))return;
  var b=document.createElement('button');b.id='solFillBtn';b.className='btn gold';b.type='button';b.textContent='📝 GPS bo\'yicha daftarni to\'ldirish (shu tuman, shu kun)';b.title='Xodimi yo\'q tumanlar (masalan noqonuniy maydon) uchun: GPS dagi yozilmagan qatnovlar daftarga qo\'shiladi';b.onclick=window.__pgFillFromGps;
  pdf.insertAdjacentElement('afterend',b);
}

/* ---- tugmalar: tushunarli nomlar ---- */
function btnLabels(){
  var M=[[/Saqlash \(fayl\)/,'💾 Zaxira nusxa (JSON)','Ma\'lumotlarni JSON fayl qilib kompyuterga yuklab oladi (zaxira). Asosiy saqlash — bulutda, avtomatik.'],
         [/Saqlash \(dastur\+ma'lumot\)/,'🗂 Dastur nusxasi (HTML)','Dasturni ma\'lumotlari bilan bitta HTML fayl qilib yuklab oladi (zaxira).'],
         [/Faylni ochish/,'📂 Fayldan yuklash (JSON)','Oldin saqlangan JSON zaxira faylidan ma\'lumotni yuklaydi.'],
         [/Ortga qaytarish/,'↩️ Ortga qaytarish','Oxirgi o\'zgarishni bekor qiladi.'],
         [/PDF hisobot/,'🖨 PDF hisobot','Tanlangan bo\'lim hisobotini chop etadi / PDF qiladi.']];
  document.querySelectorAll('.toolbar .btn').forEach(function(b){
    if(b.getAttribute('data-r'))return;var t=(b.textContent||'').trim();
    for(var i=0;i<M.length;i++){if(M[i][0].test(t)){b.textContent=M[i][1];b.title=M[i][2];b.setAttribute('data-r','1');break;}}
  });
}
/* ---- kirish oynasi: logotip + parolni ko'rsatish ---- */
function autoLogin(){ /* AUTOLOGIN-OFF: kirish faqat «Kirish» tugmasi bosilganda */ }
function loginPolish(){
  autoLogin();
  var card=document.getElementById('lpPinCard');if(!card||card.querySelector('.lp-ico'))return;
  var lg=(document.querySelector('.letterhead img')||document.querySelector('.lp-nav img')||{}).src||'';
  if(lg){var d=document.createElement('div');d.className='lp-ico';d.innerHTML='<img src="'+lg+'" alt="">';card.insertBefore(d,card.firstChild);}
  var pw=document.getElementById('fbPass');if(pw&&!pw.parentNode.classList.contains('lp-pass-wrap')){
    var w=document.createElement('div');w.className='lp-pass-wrap';pw.parentNode.insertBefore(w,pw);w.appendChild(pw);
    var e=document.createElement('button');e.type='button';e.className='lp-eye';e.setAttribute('data-nocyr','1');e.title='Parolni ko\'rsatish';e.textContent='👁';
    e.onclick=function(){var s=pw.type==='password';pw.type=s?'text':'password';e.textContent=s?'🙈':'👁';};w.appendChild(e);}
}
/* ---- Chop etiladigan hisobotlarda QR imzo ---- */
function qrMidHtml(qr){return '<img src="'+qr.img+'" alt="QR" style="width:78px;height:78px;display:block;margin:0 auto">';}
var QRS={orig:[]};
function qrInject(root,mid){
  (root||document).querySelectorAll('.rep-sign,.svod-sign').forEach(function(sg){
    var sp=sg.children[1];if(!sp||sp.getAttribute('data-qr'))return;
    if(!/^[_\s]+$/.test(sp.textContent))return;
    sp.setAttribute('data-qr',sp.innerHTML);sp.innerHTML=mid;QRS.orig.push(sp);
  });
}
function qrRestore(){QRS.orig.forEach(function(sp){if(sp.parentNode&&sp.getAttribute('data-qr')!=null){sp.innerHTML=sp.getAttribute('data-qr');sp.removeAttribute('data-qr');}});QRS.orig=[];window.__qrMid=null;}
window.__pgQrGet=function(m){return qrGet(m);};
async function qrGet(meta){
  try{var B=window.__pgB;if(!B||!B.qrSign)return null;
    var qr=await Promise.race([B.qrSign(meta),new Promise(function(r){setTimeout(function(){r(null);},7000);})]);
    return qr&&qr.id?{qr:qr,mid:qrMidHtml(qr)}:null;
  }catch(e){return null;}
}
function areaMeta(area,fallbackTitle){
  var title=((area&&area.querySelector('.rep-title'))||{}).innerText||fallbackTitle;title=String(title||fallbackTitle).replace(/\s+/g,' ').trim().slice(0,140);
  var dm=title.match(/\d{2}\.\d{2}\.\d{4}(\s*[–-]\s*\d{2}\.\d{2}\.\d{4})?/);
  var meta={kind:'hisobot',title:title,date:dm?dm[0]:ddmm(isoLocal(new Date())),note:'Chop etilgan hisobot — «Poligon nazorat» tizimidan.'};
  try{
    var best=null;(area?area.querySelectorAll('table.official'):[]).forEach(function(t){var n=t.rows.length;if(n>=3&&n<=82&&(!best||n>best.rows.length))best=t;});
    if(best){var hr=best.rows[0],cols=[].map.call(hr.cells,function(c){return c.innerText.replace(/\s+/g,' ').trim();});
      if(cols.length>=2&&cols.length<=12&&[].every.call(hr.cells,function(c){return c.tagName==='TH';})){
        meta.cols=cols;meta.rows=[].slice.call(best.rows,1).filter(function(r){return r.cells.length===cols.length;}).slice(0,80).map(function(r){return [].map.call(r.cells,function(c){return c.innerText.replace(/\s+/g,' ').trim();});});}}
  }catch(e){}
  return meta;
}
async function qrPrintPrep(areaId,key,fallbackTitle){
  var area=document.getElementById(areaId)||document.getElementById('p-'+key);
  var g=await qrGet(areaMeta(area,fallbackTitle));
  if(!g)return false;
  window.__qrMid=g.mid;qrInject(document,g.mid);
  window.addEventListener('afterprint',function once(){window.removeEventListener('afterprint',once);qrRestore();});
  setTimeout(qrRestore,180000);
  return true;
}
function qrWrapPrints(){
  var o=window.__printActivePanel;
  if(typeof o==='function'&&!o.__qr){
    var w=function(tabKey,panelId,areaId,cls){var self=this,a=arguments;
      qrPrintPrep(areaId,tabKey,tabKey==='oyliksvod'?'Oylik svod hisoboti':'Jamlanma (MA\'LUMOT)').then(function(){o.apply(self,a);},function(){o.apply(self,a);});};
    w.__qr=1;window.__printActivePanel=w;}
  var t=window.printTahlilPDF;
  if(typeof t==='function'&&!t.__qr){
    var w2=function(){var self=this,a=arguments;qrPrintPrep('tahlilPrintWrap','tahlil','Tahlil hisoboti').then(function(){t.apply(self,a);},function(){t.apply(self,a);});};
    w2.__qr=1;window.printTahlilPDF=w2;}
}
/* ---- DXSH aniqlanmagan mashinalarni biriktirish (bosib tanlash + takliflar) ---- */
function dxMatch(a,b){return normPlateStrict(a)===normPlateStrict(b)||(ckey(a)===ckey(b)&&(!plateLetters(a)||!plateLetters(b)||plateLetters(a)===plateLetters(b)));}
function dxHomeDist(plate){
  var v=DB.vehicles||{};if(v[plate]&&v[plate].homeDist)return v[plate].homeDist;
  var hd='';Object.keys(v).some(function(k){if(v[k]&&v[k].homeDist&&dxMatch(k,plate)){hd=v[k].homeDist;return true;}return false;});
  return hd;
}
function dxEvidence(plate){
  var cnt={},tot=0,byId={},sug=[];
  (DB.mchj||[]).forEach(function(m){if(m&&m.id)byId[m.id]=m;});
  Object.keys(DB.journal||{}).forEach(function(d){var day=DB.journal[d]||{};Object.keys(day).forEach(function(dist){(day[dist]||[]).forEach(function(r){if(r&&r.dxshId&&byId[r.dxshId]&&dxMatch(r.plate,plate)){cnt[r.dxshId]=(cnt[r.dxshId]||0)+1;tot++;}});});});
  var top=Object.keys(cnt).sort(function(a,b){return cnt[b]-cnt[a];})[0];
  if(top&&cnt[top]>=3){var sh=cnt[top]/tot;sug.push({id:top,conf:(sh>=0.7&&cnt[top]>=5)?'high':'low',why:'daftarda '+cnt[top]+'/'+tot+' marta shu DXSH tanlangan'});}
  var hd=dxHomeDist(plate);
  if(hd){var inD=(DB.mchj||[]).filter(function(m){return m&&m.tumanId===hd;}),ks={};inD.forEach(function(m){ks[__mchjCompanyKey(m)]=1;});
    if(inD.length&&Object.keys(ks).length===1&&!sug.some(function(x){return __mchjCompanyKey(byId[x.id])===__mchjCompanyKey(inD[0]);}))sug.push({id:inD[0].id,conf:'low',why:distName(hd)+' dagi yagona DXSH'});}
  sug.sort(function(a,b){return (b.conf==='high')-(a.conf==='high');});
  return {sug:sug,hd:hd,tot:tot};
}
function dxAssign(plate,id){
  var m=(DB.mchj||[]).find(function(q){return q.id===id;});if(!m)return false;
  m.plates=m.plates||[];var np=normPlateStrict(plate);
  if(!m.plates.some(function(p){return normPlateStrict(p)===np;}))m.plates.push(plate);
  try{__mchjIndex=null;}catch(e){}window.__dbRev=(window.__dbRev||0)+1;
  dirty();try{renderAll();}catch(e){}
  try{dxCardFill();}catch(e){}
  return true;
}
function dxName(m){return translitUz(m.name||m.id)+(m.tumanId?' — '+distName(m.tumanId):'');}
function dxModal(plate){
  var old=document.getElementById('dxModal');if(old)old.remove();
  var ev=dxEvidence(plate),all=(DB.mchj||[]).filter(function(m){return m&&m.id;});
  var opts=all.map(function(m){return '<option value="'+esc(m.id)+'">'+esc(dxName(m))+'</option>';}).join('');
  var sg=ev.sug.map(function(x){var m=all.find(function(q){return q.id===x.id;});if(!m)return '';return '<button class="btn '+(x.conf==='high'?'':'ghost')+' sm" type="button" data-id="'+esc(x.id)+'" style="display:block;margin:0 0 6px;white-space:normal;text-align:left;height:auto">✔ '+esc(dxName(m))+' <small style="opacity:.85">('+(x.conf==='high'?'ishonchli':'taxminiy')+': '+esc(x.why)+')</small></button>';}).join('');
  var el=document.createElement('div');el.id='dxModal';el.style.cssText='position:fixed;inset:0;z-index:100010;background:rgba(var(--pm-k,0,0,0),.65);display:flex;align-items:center;justify-content:center;padding:16px';
  el.innerHTML='<div style="background:#0f1f19;border:1px solid rgba(92,184,46,.5);border-radius:18px;padding:20px 22px;max-width:540px;width:100%;color:var(--pm-fg,#fff);box-shadow:0 20px 60px rgba(var(--pm-k,0,0,0),.6)">'
    +'<h3 style="margin:0 0 4px">🏢 DXSH biriktirish</h3><div style="margin:0 0 12px;font-size:16px"><b>'+esc(plate)+'</b>'+(ev.hd?' · <span style="opacity:.8">'+esc(distName(ev.hd))+'</span>':'')+'</div>'
    +(sg?'<div style="margin:0 0 12px"><div class="hint" style="margin-bottom:5px">Takliflar (bir marta bosing):</div>'+sg+'</div>':'<div class="hint" style="margin:0 0 12px">Dastur bu mashina uchun taklif topa olmadi — ro\'yxatdan tanlang.</div>')
    +'<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><select id="dxSel" style="flex:1;min-width:210px;padding:9px;border-radius:10px"><option value="">— DXSH tanlang —</option>'+opts+'</select><button class="btn gold" id="dxOk" type="button">Biriktirish</button><button class="btn ghost" id="dxNo" type="button">Bekor qilish</button></div>'
    +'<div class="hint" style="margin-top:10px">Mashina tanlangan DXSH ro\'yxatiga qo\'shiladi va barcha hisobotlarda shu DXSH ko\'rinadi.</div></div>';
  document.body.appendChild(el);
  el.addEventListener('click',function(e){if(e.target===el){el.remove();return;}var b=e.target.closest&&e.target.closest('button[data-id]');if(b){dxAssign(plate,b.getAttribute('data-id'));el.remove();}});
  el.querySelector('#dxNo').onclick=function(){el.remove();};
  el.querySelector('#dxOk').onclick=function(){var v=el.querySelector('#dxSel').value;if(!v){alert('Avval DXSH ni tanlang.');return;}dxAssign(plate,v);el.remove();};
}
window.__pgDxEvidence=dxEvidence;window.__pgDxPick=function(el){dxModal((el&&el.getAttribute('data-pl'))||'');};
function dxUnresolved(){
  var seen={},out=[],gd=Object.keys(DB.gps||{}).sort().slice(-45),jd=Object.keys(DB.journal||{}).sort().slice(-45);
  var add=function(pl,date){
    if(!pl)return;var p=(typeof extractPlate==='function'&&extractPlate(pl))||String(pl).trim();if(!p||!plateLetters(p))return; /* faqat harfli raqamlar: «465» kabi qisqa kodlar alohida mashina emas */
    var k=ckey(p)+'|'+(plateLetters(p)||'');var o=seen[k];
    if(!o){var res=null;try{res=mchjForPlate(p);}catch(e){}o=seen[k]={plate:p,n:0,last:'',ok:!!res};out.push(o);}
    if(!o.ok){o.n++;if(date>o.last)o.last=date;}
  };
  gd.forEach(function(d){(DB.gps[d]||[]).forEach(function(r){add(r.plate,d);});});
  jd.forEach(function(d){var day=DB.journal[d]||{};Object.keys(day).forEach(function(id){(day[id]||[]).forEach(function(r){add(r.plate,d);});});});
  return out.filter(function(o){return !o.ok&&o.n>0;}).sort(function(a,b){return b.n-a.n;});
}
function dxCardFill(){
  var c=document.getElementById('dxCard');if(!c)return;
  var list=dxUnresolved(),body=c.querySelector('.dx-body'),hi=0;
  if(!list.length){body.innerHTML='<div style="padding:6px 0">✅ Oxirgi 45 kunda DXSH si aniqlanmagan mashina yo\'q.</div>';return;}
  var rows=list.slice(0,40).map(function(o){var ev=dxEvidence(o.plate),s=ev.sug[0];if(s&&s.conf==='high')hi++;
    var m=s&&(DB.mchj||[]).find(function(q){return q.id===s.id;});
    return '<tr><td><b>'+esc(o.plate)+'</b></td><td style="text-align:center">'+o.n+'</td><td>'+(ev.hd?esc(distName(ev.hd)):'—')+'</td><td style="font-size:12.5px">'+(m?esc(dxName(m))+' <small style="opacity:.8">('+(s.conf==='high'?'ishonchli':'taxminiy')+')</small>':'<span style="opacity:.7">taklif yo\'q</span>')+'</td><td><button class="btn sm ghost" type="button" data-pl="'+esc(o.plate)+'" onclick="__pgDxPick(this)">Biriktirish…</button></td></tr>';}).join('');
  body.innerHTML='<div style="margin:0 0 8px">DXSH aniqlanmagan mashinalar: <b>'+list.length+' ta</b> (oxirgi 45 kun).</div><div style="overflow-x:auto"><table style="width:100%"><thead><tr><th>Mashina</th><th>Qayd soni</th><th>Tuman</th><th>Taklif</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div>'
    +(hi?'<div style="margin-top:10px"><button class="btn gold" type="button" onclick="__pgDxApplyHigh()">✅ Ishonchli takliflarni qo\'llash ('+hi+' ta)</button></div>':'');
}
window.__pgDxApplyHigh=function(){
  var n=0;dxUnresolved().forEach(function(o){var s=dxEvidence(o.plate).sug[0];if(s&&s.conf==='high'){var m=(DB.mchj||[]).find(function(q){return q.id===s.id;});if(m){m.plates=m.plates||[];var np=normPlateStrict(o.plate);if(!m.plates.some(function(p){return normPlateStrict(p)===np;})){m.plates.push(o.plate);n++;}}}});
  if(n){try{__mchjIndex=null;}catch(e){}window.__dbRev=(window.__dbRev||0)+1;dirty();try{renderAll();}catch(e){}}
  dxCardFill();alert(n+' ta mashina DXSH ga biriktirildi.');
};
function dxCard(){
  var soz=document.getElementById('p-soz');if(!soz||document.getElementById('dxCard'))return;
  var c=document.createElement('div');c.id='dxCard';c.className='card';
  c.innerHTML='<h3>🏢 DXSH aniqlanmagan mashinalar</h3><div class="hint">Hisobotlarda «DXSH aniqlanmadi» chiqqan mashinalar shu yerda. «Biriktirish…» ni bosib DXSH ni tanlang — mashina shu DXSH ro\'yxatiga qo\'shiladi. Jadvallardagi «DXSH aniqlanmadi» belgisini bossangiz ham xuddi shu oyna ochiladi.</div><div class="dx-body" style="margin:8px 0"></div><div class="row"><button class="btn ghost" type="button" onclick="dxCardFill()">🔄 Yangilash</button></div>';
  var lg=document.getElementById('legacyCard');if(lg&&lg.nextSibling)soz.insertBefore(c,lg.nextSibling);else soz.insertBefore(c,soz.firstChild);
  window.dxCardFill=dxCardFill;dxCardFill();
}
/* ===== TEZLIK ===== */
/* 1) Sana maydoni: oraliq yillar (0002, 0020, 0202) va ketma-ket hodisalar og'ir hisoblashni boshlamasin */
(function(){
  var ok=function(v){return /^\d{4}-\d{2}-\d{2}$/.test(v)&&+v.slice(0,4)>=2000&&+v.slice(0,4)<=2100;};
  var tm=new WeakMap();
  function h(e){
    var t=e.target;if(!t||t.type!=='date'||e.__pgRe)return;
    if(!t.value)return;
    if(!ok(t.value)){e.stopImmediatePropagation();return;}
    if(!e.isTrusted)return;
    e.stopImmediatePropagation();
    var k=e.type,m=tm.get(t)||{};clearTimeout(m[k]);
    m[k]=setTimeout(function(){var ev=new Event(k,{bubbles:true});ev.__pgRe=true;t.dispatchEvent(ev);},200);tm.set(t,m);
  }
  document.addEventListener('change',h,true);document.addEventListener('input',h,true);
})();
/* 2) Katta jadvallar: avval kerakli qismi chiziladi, qolgani «Yana» tugmasi bilan (sahifa bir zumda ochiladi) */
var LIMIDS=['solTbl','badTbl','globalBadTbl','kamTbl','gpsTbl','tahlilDayTbl','crossVehTbl','crossGpsOnlyTbl','crossJrnOnlyTbl'],LIMN=60;
function limDet(r){return r.cells.length===1&&(+r.cells[0].colSpan||1)>=3;}
function limRows(t){
  if(!t||t.__lim)return;
  var rows=[].slice.call(t.rows);if(rows.length<LIMN+25)return;
  t.__lim=1;
  try{
    var groups=[],cur=null;
    for(var i=1;i<rows.length;i++){var r=rows[i];if(r.classList.contains('pg-more'))continue;
      if(!limDet(r)||!cur){cur=[r];groups.push(cur);}else cur.push(r);}
    if(groups.length<=LIMN+15)return;
    for(var g=LIMN;g<groups.length;g++)groups[g].forEach(function(x){x.classList.add('pg-hide');});
    var cols=0;rows.forEach(function(x){if(x.cells.length>cols)cols=x.cells.length;});
    var tr=document.createElement('tr');tr.className='pg-more';
    tr.innerHTML='<td colspan="'+Math.max(cols,2)+'" style="text-align:center;padding:12px"><span class="pg-cnt" style="margin-right:12px">Ko\'rsatilmoqda '+LIMN+' / '+groups.length+'</span><button class="btn sm" type="button" onclick="__pgMore(this,120)">⬇ Yana 120 ta</button> <button class="btn sm ghost" type="button" onclick="__pgMore(this,100000)">Hammasini ko\'rsatish</button></td>';
    (t.tBodies[0]||t).appendChild(tr);
  }finally{setTimeout(function(){t.__lim=0;},0);}
}
window.__pgMore=function(btn,n){
  var tr=btn.closest('tr.pg-more'),t=btn.closest('table');if(!t)return;
  var hid=[].slice.call(t.querySelectorAll('tr.pg-hide')),shown=0;
  for(var i=0;i<hid.length;i++){var r=hid[i];if(!limDet(r)){if(shown>=n)break;shown++;}r.classList.remove('pg-hide');}
  var left=t.querySelectorAll('tr.pg-hide').length;
  if(!left){if(tr)tr.remove();}
  else{var tot=t.rows.length-1-1,c=tr&&tr.querySelector('.pg-cnt');if(c)c.textContent='Yana '+left+' ta qator yashirin';}
};
function limInit(){
  LIMIDS.forEach(function(id){var el=document.getElementById(id);if(!el||el.__lo)return;el.__lo=1;
    new MutationObserver(function(){limRows(el);}).observe(el,{childList:true});limRows(el);});
}
window.addEventListener('beforeprint',function(){document.querySelectorAll('tr.pg-hide').forEach(function(r){r.classList.remove('pg-hide');});document.querySelectorAll('tr.pg-more').forEach(function(r){r.remove();});});
/* 3) Ko'rinmayotgan bo'limlardagi katta jadvallar tozalanadi (sahifadagi elementlar soni kamayadi, hamma narsa tezlashadi) */
function clearHidden(){
  ['vehTbl'].concat(LIMIDS).forEach(function(id){var t=document.getElementById(id);if(!t||!t.firstChild)return;var pn=t.closest('.panel');if(pn&&!pn.classList.contains('active'))t.innerHTML='';});
}
function init(){
  sideFoot();killBadge();vehMchj();svodBtn();gpsRepBtn();fixDistSelects();legacyCard();btnLabels();loginPolish();qrWrapPrints();dxCard();limInit();
  (function(){var a=document.getElementById('dalaAmbient');if(a)a.remove();
    /* har bir bo'limga o'tishda ko'rinmayotgan bo'limlarning katta jadvallari tozalanadi */
    var rtf=window.renderTabFast;if(typeof rtf==='function'&&!rtf.__cl){var w=function(){var r=rtf.apply(this,arguments);try{clearHidden();}catch(e){}return r;};w.__cl=1;window.renderTabFast=w;}})();
  mobileStrip();
  new MutationObserver(function(){clearTimeout(window.__kb);window.__kb=setTimeout(killBadge,200);}).observe(document.body,{childList:true});
  var n=0,iv=setInterval(function(){killBadge();if(++n>12)clearInterval(iv);},1000);
  var mh=$('mHome');if(mh)new MutationObserver(function(){mobileStrip();}).observe(mh,{childList:true});
  var ra=window.renderAll;if(typeof ra==='function')window.renderAll=function(){var r=ra.apply(this,arguments);try{vehMchj();fixDistSelects();gpsRepBtn();legacyCard();solFillBtn();btnLabels();ticker();if(window.__pgBildSel)window.__pgBildSel();dxCard();limInit();clearHidden();legacySafe();}catch(e){}return r;};
  ticker();
}
window.addEventListener('load',function(){try{init();}catch(e){console.error('ux2',e);}});
})();

