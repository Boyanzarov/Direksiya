
(function(){
/* PDF-START */
function pdfFromJpegs(pages){
  var enc=new TextEncoder(),parts=[],len=0,offs=[];
  function add(x){var b=typeof x==='string'?enc.encode(x):x;parts.push(b);len+=b.length;}
  function obj(n,body){offs[n]=len;add(n+' 0 obj\n'+body+'\nendobj\n');}
  add('%PDF-1.4\n');
  var n=pages.length,kids=[];
  for(var i=0;i<n;i++)kids.push((3+i*3)+' 0 R');
  obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
  obj(2,'<< /Type /Pages /Kids ['+kids.join(' ')+'] /Count '+n+' >>');
  pages.forEach(function(p,i){
    var pg=3+i*3,ct=pg+1,im=pg+2,W=p.land?841.89:595.28,H=p.land?595.28:841.89;
    var cs='q '+W+' 0 0 '+H+' 0 0 cm /Im0 Do Q';
    obj(pg,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+W+' '+H+'] /Resources << /XObject << /Im0 '+im+' 0 R >> >> /Contents '+ct+' 0 R >>');
    obj(ct,'<< /Length '+cs.length+' >>\nstream\n'+cs+'\nendstream');
    offs[im]=len;add(im+' 0 obj\n<< /Type /XObject /Subtype /Image /Width '+p.w+' /Height '+p.h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+p.jpg.length+' >>\nstream\n');
    add(p.jpg);add('\nendstream\nendobj\n');
  });
  var xr=len,total=3+n*3;
  var x='xref\n0 '+total+'\n0000000000 65535 f \n';
  for(var k=1;k<total;k++)x+=('0000000000'+offs[k]).slice(-10)+' 00000 n \n';
  add(x+'trailer\n<< /Size '+total+' /Root 1 0 R >>\nstartxref\n'+xr+'\n%%EOF');
  var out=new Uint8Array(len),o=0;parts.forEach(function(b){out.set(b,o);o+=b.length;});
  return out;
}
/* PDF-END */
window.__pgPdf=pdfFromJpegs;
function E(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function $(i){return document.getElementById(i);}
function st(m){var e=$('tgStatus');if(e)e.textContent=m;}
var FONT="font-family:'Times New Roman',Times,'Liberation Serif',serif;color:#000;-webkit-font-smoothing:antialiased;";
function LH(sm){var lg=(document.querySelector('.letterhead img')||{}).src||'',w=sm?44:58,h=sm?49:64,f=sm?13.5:16;
  return '<div style="display:flex;align-items:center;gap:14px;border-bottom:2px solid #000;padding-bottom:10px;margin-bottom:'+(sm?10:14)+'px">'+(lg?'<img src="'+lg+'" style="width:'+w+'px;height:'+h+'px;object-fit:cover">':'')+'<div style="font-weight:700;font-size:'+f+'px;text-transform:uppercase;line-height:1.3;color:#000">"Chiqindi poligonlarini boshqarish direksiyasi" davlat muassasasi<br>Andijon viloyat hududiy boshqarmasi</div></div>';}
function ADDR(){return '<div style="margin-left:auto;width:62%;font-size:15px;font-weight:700;line-height:1.5;color:#000;text-align:left;margin-bottom:14px">«Chiqindi poligonlarini boshqarish direksiyasi» davlat muassasasi Andijon viloyat hududiy boshqarmasi boshlig\'i<br>A.Artikovga</div>';}
function TITLE(topic){return '<div style="text-align:center;margin:2px 0 '+(12-2*Z)+'px"><div style="font-size:'+(24-2*Z)+'px;font-weight:700;letter-spacing:4px;color:#000">BILDIRGI</div><div style="font-size:16px;margin-top:3px">Poligonlar bo\'yicha texnik R.Boynazarovdan</div>'+(topic?'<div style="font-size:14.5px;margin-top:2px"><i>'+topic+'</i></div>':'')+'</div>';}
var Z=0;
function TDf(){return 'border:1px solid #000;padding:'+(7-2*Z)+'px 10px;font-size:'+(15-Z)+'px;text-align:center';}
var TH='border:1px solid #000;background:#e9e9e9;color:#000;padding:6px 8px;font-weight:700;font-size:14px;text-align:center';
var TD='border:1px solid #000;padding:6px 8px;font-size:14px;text-align:center';
function P(t){return '<p style="margin:0 0 '+(12-3*Z)+'px;font-size:'+(17-Z)+'px;line-height:'+(1.5-0.05*Z).toFixed(2)+';text-align:justify;text-indent:34px">'+t+'</p>';}

/* ---- QR bilan elektron imzo: hujjat Worker'da ro'yxatga olinadi, QR tekshiruv sahifasiga olib boradi ---- */
function wurl(){return (((DB.meta||{}).tgUrl)||'https://direksiyapoligonbot.rumaysoyim.workers.dev').trim().replace(/\/$/,'');}
function qrSvg(text){
  var q=qrcode(0,'M');q.addData(text);q.make();
  var n=q.getModuleCount(),m=2,sz=n+2*m,d='';
  for(var r=0;r<n;r++)for(var c=0;c<n;c++)if(q.isDark(r,c))d+='M'+(c+m)+' '+(r+m)+'h1v1h-1z';
  var svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+sz+' '+sz+'" shape-rendering="crispEdges"><rect width="'+sz+'" height="'+sz+'" fill="#fff"/><path d="'+d+'" fill="#000"/></svg>';
  return 'data:image/svg+xml;base64,'+btoa(svg);
}
async function wfetch(path,opt){
  if(!window.__fbToken)throw new Error('Tizimga kirilmagan');
  var tok=await window.__fbToken();opt=opt||{};opt.headers=Object.assign({Authorization:'Bearer '+tok},opt.headers||{});
  var r=await fetch(wurl()+path,opt),j={};try{j=await r.json();}catch(e){}
  if(!j.ok)throw new Error(j.error||('Server javobi '+r.status));return j;
}
function nowStr(){var d=new Date(),p=function(n){return String(n).padStart(2,'0');};return p(d.getDate())+'.'+p(d.getMonth()+1)+'.'+d.getFullYear()+' '+p(d.getHours())+':'+p(d.getMinutes());}
async function qrSign(meta){
  try{
    meta.by='R.Boynazarov';meta.role="Poligonlar bo'yicha texnik";meta.issued=nowStr();
    var j=await wfetch('/doc/new',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(meta)});
    var u=wurl()+'/v/'+j.id;
    return {id:j.id,url:u,img:qrSvg(u),no:j.id.slice(0,5)+'-'+j.id.slice(5)};
  }catch(e){console.warn('QR yaratilmadi:',e.message||e);return {err:String(e.message||e)};}
}
async function qrUpload(qr,blob){
  if(!qr||!qr.id)return false;
  try{await wfetch('/doc/'+qr.id+'/pdf',{method:'PUT',headers:{'Content-Type':'application/pdf'},body:blob});return true;}
  catch(e){console.warn('PDF saqlanmadi:',e.message||e);return false;}
}
function uniq(list,f){var k={};list.forEach(function(s){Object.keys(s[f]||{}).forEach(function(x){k[x]=1;});});return Object.keys(k).length;}

function SIGN(date,qr){
  var has=qr&&qr.img;
  var mid=has?'<div style="text-align:center"><img src="'+qr.img+'" style="width:88px;height:88px;display:block;margin:0 auto"></div>':'';
  return '<div style="flex:0 0 auto;margin-top:6px"><div style="font-size:14px;margin-bottom:6px">Sana: '+date+'</div><div style="display:flex;justify-content:space-between;align-items:'+(has?'center':'flex-end')+';border-top:1.5px solid #000;padding-top:'+(has?'8':'10')+'px"><div style="font-size:17px">Poligonlar bo\'yicha texnik</div>'+mid+'<div style="font-size:19px;font-weight:700">R.Boynazarov</div></div></div>';
}
function PAGE(inner,sign){return '<div style="'+FONT+'width:794px;height:1123px;box-sizing:border-box;padding:44px 56px 26px;background:#fff;overflow:hidden;display:flex;flex-direction:column"><div class="in" style="flex:1 1 auto;min-height:0"><div class="cn">'+inner+'</div></div>'+(sign||'')+'</div>';}
function sum(a,f){var s=0;a.forEach(function(x){s+=f(x);});return s;}
function stats(id,date){
  var d0=CUR.date,s0=CUR.sDist;
  try{CUR.date=date;CUR.sDist=id;
    var mv=missingVisitsRows(),all=compareGlobal(mergedGpsForDay(date),id),gT=0,jT=0,gV=0,jV=0,gK={},jK={},bK={},over=[],none=[];
    all.forEach(function(r){
      if(r.status==='bad')bK[ckey(r.plate)+'|'+(plateLetters(r.plate)||'')]=1;
      gT+=r.gCnt||0;jT+=r.jCnt||0;var df=(r.jCnt||0)-(r.gCnt||0),pk=ckey(r.plate)+'|'+(plateLetters(r.plate)||'');if(r.gCnt>0){gV++;gK[pk]=1;}if(r.jCnt>0){jV++;jK[pk]=1;}
      if(df>0){
        if(!(r.gCnt>0)){var w='';try{w=window.__pgWhere?window.__pgWhere(r.plate,id):'';}catch(e){}none.push({plate:r.plate,mchj:r.dxshName||r.mchj||'',j:r.jCnt,w:w});}
        else over.push({plate:r.plate,mchj:r.dxshName||r.mchj||'',j:r.jCnt,g:r.gCnt,df:df});
      }
    });
    over.sort(function(a,b){return b.df-a.df;});none.sort(function(a,b){return b.j-a.j;});
    return {id:id,label:distName(id),rows:mv.rows,bad:mv.bad,veh:all.length,trips:sum(all,function(r){return r.gCnt||0;}),gT:gT,jT:jT,gV:gV,jV:jV,gK:gK,jK:jK,bK:bK,over:over,none:none,extraT:(function(){var t=0;over.forEach(function(x){t+=x.df;});none.forEach(function(x){t+=x.j;});return t;})()};
  }finally{CUR.date=d0;CUR.sDist=s0;}
}
var GR='#000',RD='#000',OR='#000';
function fdf(n){return (n>0?'+':n<0?'−':'')+Math.abs(n);}
function dfCell(df){return '<b>'+fdf(df)+'</b>';}
function tot(prob){var T={g:0,j:0,miss:0,mm:0,over:0,none:0};prob.forEach(function(s){T.g+=s.gT;T.j+=s.jT;T.miss+=s.rows.length;T.mm+=s.bad.length;T.over+=s.over.length;T.none+=s.none.length;});return T;}
function holat(s){
  if(s.rows.length&&/noqonuniy/i.test(s.label))return 'Xodim yo\'q (noqonuniy maydon): '+s.rows.length+' reys yozilmagan';
  if(s.rows.length)return 'Yozilmagan: '+s.rows.length+' reys ('+s.bad.length+' ta mashina)';
  if(s.over.length||s.none.length)return 'Barcha reys yozilgan; ortiqcha yozuv bor';
  return 'Mos';
}
function TDc(){return 'border:1px solid #000;padding:'+(5-Z)+'px 7px;font-size:'+(14-0.5*Z)+'px;text-align:center';}
var HS='font-size:13.5px;padding:5px 4px;line-height:1.2',H2='border:1px solid #000;background:#f4f4f4;color:#000;font-weight:700;font-size:13px;padding:3px 2px;text-align:center';
function sm(t){return '<br><span style="font-weight:400;font-size:11px">'+t+'</span>';}
function page1Missing(date,today,prob,nApp,qr){
  var T=tot(prob),uG=uniq(prob,'gK'),uJ=uniq(prob,'jK'),uB=uniq(prob,'bK'),df=T.j-T.g,many=prob.length>1;
  var td=TDc();
  var rows=prob.map(function(s,i){return '<tr><td style="'+td+'">'+(i+1)+'</td><td style="'+td+';text-align:left">'+E(s.label)+'</td><td style="'+td+'">'+s.gT+'</td><td style="'+td+'">'+s.gV+'</td><td style="'+td+'">'+s.jT+'</td><td style="'+td+'">'+s.jV+'</td><td style="'+td+'">'+dfCell(s.jT-s.gT)+'</td><td style="'+td+';text-align:left">'+holat(s)+'</td></tr>';}).join('');
  var th='<tr><th rowspan="2" style="'+TH+';'+HS+'">№</th><th rowspan="2" style="'+TH+';'+HS+';text-align:left">Tuman</th><th colspan="2" style="'+TH+';'+HS+'">GPS bo\'yicha</th><th colspan="2" style="'+TH+';'+HS+'">Kunlik daftar bo\'yicha</th><th rowspan="2" style="'+TH+';'+HS+'">Farq'+sm('(daftar − GPS)')+'</th><th rowspan="2" style="'+TH+';'+HS+';text-align:left">Izoh</th></tr><tr><th style="'+H2+'">Reys</th><th style="'+H2+'">Mashina</th><th style="'+H2+'">Reys</th><th style="'+H2+'">Mashina</th></tr>';
  var total=many?'<tr style="font-weight:700"><td style="'+td+'" colspan="2">Jami</td><td style="'+td+'">'+T.g+'</td><td style="'+td+'">'+uG+'</td><td style="'+td+'">'+T.j+'</td><td style="'+td+'">'+uJ+'</td><td style="'+td+'">'+dfCell(df)+'</td><td style="'+td+';text-align:left">Yozilmagan: '+T.miss+' reys ('+uB+' ta mashina)</td></tr>':'';
  return PAGE(LH()+ADDR()+TITLE('GPS va kunlik daftar solishtiruvi natijasi to\'g\'risida')
   +P('<b>'+date+'</b> kuni poligonlarga kirgan mashinalar GPS monitoring tizimi ma\'lumotlari bo\'yicha kunlik daftar bilan solishtirildi. Natijada GPS bo\'yicha jami <b>'+T.g+' reys</b> ('+uG+' ta mashina) qayd etilgani, kunlik daftarga esa <b>'+T.j+' reys</b> ('+uJ+' ta mashina) yozilgani, ya\'ni farq <b>'+fdf(df)+' reys</b> ('+(df<0?'daftarga kam yozilgan':df>0?'daftarga ko\'p yozilgan':'teng')+') ekanligi aniqlandi.')
   +'<table style="width:100%;border-collapse:collapse;margin:0 0 6px"><colgroup><col style="width:28px"><col style="width:132px"><col style="width:50px"><col style="width:62px"><col style="width:50px"><col style="width:62px"><col style="width:62px"><col></colgroup>'+th+rows+total+'</table>'
   +'<div style="font-size:12px;line-height:1.4;margin:0 0 '+(10-2*Z)+'px"><i>Izoh: «reys» — mashinaning poligonga bir marta kirib-chiqishi; «mashina» — shu kuni poligonga kirgan alohida mashinalar soni; «farq» = daftar reyslari − GPS reyslari (minus — daftarga kam yozilgan, plyus — GPS dan ko\'p yozilgan).</i></div>'
   +P('Batafsil jadval hamda har bir tuman bo\'yicha mashinalar ro\'yxati ilovada keltirilgan ('+nApp+' varaq). Tegishli tumanlar poligon bosh mutaxassislariga tafovutlarni bartaraf etish bo\'yicha topshiriq berildi; tartib buzilishi takrorlanmasligi uchun mas\'ul xodimlar yuzasidan kerakli choralar ko\'rilishini so\'rayman.'),SIGN(today,qr));
}
function wrapL(inner){return '<div style="'+FONT+'width:1123px;height:794px;box-sizing:border-box;padding:28px 40px;background:#fff;overflow:hidden"><div class="in">'+LH(true)+inner+'</div></div>';}
function fitL(build){var out;for(Z=0;Z<=3;Z++){out=build();if(fits(out,690,1123))break;}Z=0;return out;}
function pageSummary(date,prob){
  var T=tot(prob),uG=uniq(prob,'gK'),uJ=uniq(prob,'jK'),uB=uniq(prob,'bK'),df=T.j-T.g,many=prob.length>1;
  var td='border:1px solid #000;padding:'+(6-Z)+'px 8px;font-size:'+(14.5-0.5*Z)+'px;text-align:center';
  var tr=prob.map(function(s,i){return '<tr><td style="'+td+'">'+(i+1)+'</td><td style="'+td+';text-align:left">'+E(s.label)+'</td><td style="'+td+'">'+s.gT+'</td><td style="'+td+'">'+s.gV+'</td><td style="'+td+'">'+s.jT+'</td><td style="'+td+'">'+s.jV+'</td><td style="'+td+'">'+dfCell(s.jT-s.gT)+'</td><td style="'+td+'">'+s.rows.length+'</td><td style="'+td+'">'+s.bad.length+'</td><td style="'+td+'">'+s.over.length+'</td><td style="'+td+'">'+s.none.length+'</td></tr>';}).join('');
  var th='<tr><th rowspan="2" style="'+TH+';'+HS+'">№</th><th rowspan="2" style="'+TH+';'+HS+'">Tuman</th><th colspan="2" style="'+TH+';'+HS+'">GPS bo\'yicha</th><th colspan="2" style="'+TH+';'+HS+'">Kunlik daftar bo\'yicha</th><th rowspan="2" style="'+TH+';'+HS+'">Farq'+sm('daftar − GPS (reys)')+'</th><th colspan="2" style="'+TH+';'+HS+'">Daftarga yozilmagan'+sm('GPS da bor, daftarda yo\'q')+'</th><th rowspan="2" style="'+TH+';'+HS+'">Daftarga ko\'p yozilgan'+sm('GPS dan ortiq (mashina)')+'</th><th rowspan="2" style="'+TH+';'+HS+'">GPS da yo\'q'+sm('daftarda bor (mashina)')+'</th></tr><tr><th style="'+H2+'">Reys</th><th style="'+H2+'">Mashina</th><th style="'+H2+'">Reys</th><th style="'+H2+'">Mashina</th><th style="'+H2+'">Reys</th><th style="'+H2+'">Mashina</th></tr>';
  var total=many?'<tr style="font-weight:700"><td style="'+td+'" colspan="2">Jami</td><td style="'+td+'">'+T.g+'</td><td style="'+td+'">'+uG+'</td><td style="'+td+'">'+T.j+'</td><td style="'+td+'">'+uJ+'</td><td style="'+td+'">'+dfCell(df)+'</td><td style="'+td+'">'+T.miss+'</td><td style="'+td+'">'+uB+'</td><td style="'+td+'">'+T.over+'</td><td style="'+td+'">'+T.none+'</td></tr>':'';
  var lg='<div style="margin-top:12px;border:1px solid #000;padding:8px 12px;font-size:'+(13-0.5*Z)+'px;line-height:1.5">'
   +'<div><b>Reys</b> — mashinaning poligonga bir marta kirib-chiqishi. <b>Mashina</b> — shu kuni poligonga kirgan alohida mashinalar soni.</div>'
   +'<div><b>GPS bo\'yicha</b> — GPS monitoring tizimi qayd etgan (haqiqiy) ma\'lumot. <b>Kunlik daftar bo\'yicha</b> — poligon xodimi daftarga yozgan ma\'lumot (dasturning «Kunlik daftar» bo\'limidan olingan).</div>'
   +'<div><b>Farq</b> = daftar reyslari − GPS reyslari. Minus (−) — daftarga kam yozilgan; plyus (+) — GPS dan ko\'p yozilgan.</div>'
   +'<div><b>Daftarga yozilmagan</b> — GPS da bor, lekin daftarda yo\'q reyslar. <b>Daftarga ko\'p yozilgan</b> — mashina daftarda GPS dan ko\'p marta yozilgan. <b>GPS da yo\'q</b> — mashina daftarda bor, lekin shu kuni GPS da ko\'rinmagan.</div>'
   +(many?'<div>«Jami» qatorida bir mashina bir necha tumanga kirgan bo\'lsa, bir marta sanaladi.</div>':'')+'</div>';
  return wrapL('<div style="text-align:center;font-size:19px;font-weight:700;margin:0 0 10px">Ilova 1 — Tumanlar kesimida batafsil jadval · '+date+'</div><table style="width:100%;border-collapse:collapse">'+th+tr+total+'</table>'+lg);
}
function extraTxt(s){var p=[];if(s.over.length)p.push(s.over.length+' ta mashina daftarga ko\'p yozilgan');if(s.none.length)p.push(s.none.length+' ta mashina GPS da yo\'q');return p.join(', ');}
function page1Thanks(date,today,full,qr,nAll){
  var td=TDc(),anyX=false;
  var rows=full.map(function(s,i){var x=extraTxt(s);if(x)anyX=true;return '<tr><td style="'+td+'">'+(i+1)+'</td><td style="'+td+';text-align:left">'+E(s.label)+(x?' *':'')+'</td><td style="'+td+'">'+s.gT+'</td><td style="'+td+'">'+s.gV+'</td><td style="'+td+'">'+s.jT+'</td><td style="'+td+'">'+s.jV+'</td><td style="'+td+';text-align:left;font-size:'+(12.5-0.5*Z)+'px">'+(x||'to\'liq mos')+'</td></tr>';}).join('');
  var th='<tr><th rowspan="2" style="'+TH+';'+HS+'">№</th><th rowspan="2" style="'+TH+';'+HS+';text-align:left">Tuman</th><th colspan="2" style="'+TH+';'+HS+'">GPS bo\'yicha</th><th colspan="2" style="'+TH+';'+HS+'">Kunlik daftar bo\'yicha</th><th rowspan="2" style="'+TH+';'+HS+';text-align:left">Izoh</th></tr><tr><th style="'+H2+'">Reys</th><th style="'+H2+'">Mashina</th><th style="'+H2+'">Reys</th><th style="'+H2+'">Mashina</th></tr>';
  return PAGE(LH()+ADDR()+TITLE('Tuman bosh mutaxassislariga minnatdorchilik to\'g\'risida')
   +P('<b>'+date+'</b> kuni poligonlarga kirgan mashinalar GPS monitoring tizimi ma\'lumotlari bo\'yicha kunlik daftar bilan solishtirildi. Tekshirilgan '+(nAll||full.length)+' ta tumandan quyidagi '+full.length+' tasida GPS da qayd etilgan <b>barcha qatnovlar kunlik daftarga yozilgan</b>:')
   +'<table style="width:100%;border-collapse:collapse;margin:2px 0 8px"><colgroup><col style="width:28px"><col style="width:140px"><col style="width:52px"><col style="width:64px"><col style="width:52px"><col style="width:64px"><col></colgroup>'+th+rows+'</table>'
   +(anyX?'<div style="font-size:12.5px;line-height:1.4;margin:0 0 8px">* Bu tumanlarda daftarda GPS tasdiqlamagan ortiqcha yozuvlar ham bor (ular «qo\'shib yozilganlar» bildirgisida alohida keltirilgan).</div>':'')
   +'<div style="font-size:12px;line-height:1.4;margin:0 0 12px"><i>Izoh: «reys» — mashinaning poligonga bir marta kirib-chiqishi; «mashina» — shu kuni kirgan alohida mashinalar soni; «GPS» — GPS monitoring tizimi ma\'lumoti; «kunlik daftar» — poligon xodimi yozgan ma\'lumot.</i></div>'
   +P('Mazkur tumanlar poligon bosh mutaxassislarining mas\'uliyatli va intizomli ishi e\'tiboringizga havola etiladi. Shu munosabat bilan o\'z nomimdan ushbu tumanlar poligon bosh mutaxassislariga chuqur minnatdorchilik bildiraman va bundan keyin ham belgilangan tartibga doimiy amal qilishlarini tilayman.'),SIGN(today,qr));
}
function apRows(rows,from){return rows.map(function(r,i){var td=TD+';padding:4px 8px;font-size:14px';return '<tr><td style="'+td+'">'+(from+i+1)+'</td><td style="'+td+';font-weight:700;white-space:nowrap">'+E(r.plate)+(r.veh?'<div style="font-size:11px;font-weight:600;color:#3d5b52;white-space:normal">'+E(r.veh)+'</div>':'')+'</td><td style="'+td+'">'+E(r.mchj||'—')+'</td><td style="'+td+'">'+r.gCnt+'</td><td style="'+td+'">'+r.jCnt+'</td><td style="'+td+';white-space:nowrap">'+E(r.tin)+'</td><td style="'+td+';white-space:nowrap">'+E(r.tout)+'</td><td style="'+td+';white-space:nowrap">'+E(r.dur)+'</td></tr>';}).join('');}
var SECS={
  miss:{t:'Daftarga yozilmagan qatnovlar (GPS da bor, daftarda yo\'q)',h:['№','Davlat raqami','DXSH','Mashinaning GPS dagi reysi','Mashinaning daftardagi reysi','Poligonga kirish vaqti','Chiqish vaqti','Davomiyligi'],get:function(s){return s.rows;},row:function(r,i){return apRows([r],i);}},
  over:{t:'Daftarga ko\'p yozilgan mashinalar (daftar GPS dan ortiq)',h:['№','Davlat raqami','DXSH','Daftar reys','GPS reys','Ortiqcha'],get:function(s){return s.over;},row:function(r,i){var td=TD+';padding:4px 8px;font-size:14px';return '<tr><td style="'+td+'">'+(i+1)+'</td><td style="'+td+';font-weight:700;white-space:nowrap">'+E(r.plate)+'</td><td style="'+td+'">'+E(r.mchj||'—')+'</td><td style="'+td+'">'+r.j+'</td><td style="'+td+'">'+r.g+'</td><td style="'+td+';font-weight:700">+'+r.df+'</td></tr>';}},
  none:{t:'GPS da yo\'q mashinalar (daftarda bor, GPS da yo\'q)',h:['№','Davlat raqami','DXSH','Daftar reys','GPS reys','Izoh'],get:function(s){return s.none;},row:function(r,i){var td=TD+';padding:4px 8px;font-size:14px';return '<tr><td style="'+td+'">'+(i+1)+'</td><td style="'+td+';font-weight:700;white-space:nowrap">'+E(r.plate)+'</td><td style="'+td+'">'+E(r.mchj||'—')+'</td><td style="'+td+'">'+r.j+'</td><td style="'+td+'">0</td><td style="'+td+';font-size:12.5px;text-align:left">'+(r.w?'GPS boshqa joyda: '+E(r.w):'Shu kuni GPS da umuman yo\'q')+'</td></tr>';}}
};
function secHtml(q,date){
  var S=SECS[q.k],th=S.h.map(function(h){return '<th style="'+TH+';padding:5px 8px;font-size:13.5px">'+h+'</th>';}).join('');
  var rows=q.chunk.map(function(r,i){return S.row(r,q.from+i);}).join('');
  var foot=q.last?'<div style="margin:4px 0 0;font-size:13px">Jami: <b>'+q.total+'</b> ta</div>':'';
  return '<div style="margin:0 0 11px"><div style="display:flex;justify-content:space-between;align-items:center;border:1px solid #000;background:#efefef;padding:4px 10px;margin-bottom:4px;font-size:15px;font-weight:700"><span>'+S.t+(q.from?' <span style="font-weight:400">(davomi)</span>':'')+'</span><span style="font-size:12.5px;font-weight:400">'+date+'</span></div><table style="width:100%;border-collapse:collapse"><tr>'+th+'</tr>'+rows+'</table>'+foot+'</div>';
}

function pct(a,b){return b>0?Math.round(a/b*100)+'%':'—';}
function cutS(t,n){t=String(t);return t.length>n?t.slice(0,n-1)+'…':t;}
function byDxsh(items,fmt){
  var g={},order=[];
  items.forEach(function(x){var k=x.mchj||'DXSH aniqlanmagan';if(!g[k]){g[k]=[];order.push(k);}g[k].push(x);});
  return order.map(function(k){return '<div style="margin:0 0 2px"><b>'+E(cutS(k,48))+':</b> '+fmt(g[k])+'</div>';}).join('');
}
function fmtMiss(arr){var m={},o=[];arr.forEach(function(r){if(!m[r.plate]){m[r.plate]=0;o.push(r.plate);}m[r.plate]++;});return o.map(function(k){return E(k)+(m[k]>1?' ×'+m[k]:'');}).join(', ');}
function plateList(rows){return fmtMiss(rows);}
function shortName(l){return String(l).replace(/ (tumani|shahar)$/i,'');}
/* ===== 1) YOZILMAGANLAR bildirgisi ===== */
function kindOf(s){if(s.rows.length)return 'miss';if(s.gT>0)return 'ok';if(s.jT>0)return 'nogps';return 'none';}
function page1Unw(date,today,S,miss,nApp,qr,det){
  var T=tot(miss),uB=uniq(miss,'bK'),many=S.length>1,nq=false,td=TDc(),totG=0;
  S.forEach(function(s){totG+=s.gT;});
  var okN=S.filter(function(s){return kindOf(s)==='ok';}).length;
  var rows=S.map(function(s,i){
    var k=kindOf(s),q=/noqonuniy/i.test(s.label)&&k==='miss';if(q)nq=true;
    var g=k==='miss'?'':';color:#555',b=k==='miss'?';font-weight:700':'';
    var h=k==='miss'?(q?'Xodim yo\'q (noqonuniy maydon)':'Yozilmagan reys bor'):k==='ok'?'Hammasi yozilgan':k==='nogps'?'GPS da qayd yo\'q':'Qatnov bo\'lmagan';
    return '<tr><td style="'+td+g+'">'+(i+1)+'</td><td style="'+td+';text-align:left'+g+b+'">'+E(s.label)+(q?' *':'')+'</td><td style="'+td+g+'">'+s.gT+'</td><td style="'+td+g+b+'">'+s.rows.length+'</td><td style="'+td+g+b+'">'+s.bad.length+'</td><td style="'+td+g+'">'+(s.gT>0?pct(s.rows.length,s.gT):'—')+'</td><td style="'+td+';text-align:left'+g+b+'">'+h+'</td></tr>';}).join('');
  var th='<tr>'+['№','Tuman','GPS da qayd etilgan reys','Shundan daftarga yozilmagan reys','Yozilmagan reyslarni bajargan mashinalar soni','Yozilmagan ulushi','Holat'].map(function(h,i){return '<th style="'+TH+';'+HS+(i===1||i===6?';text-align:left':'')+'">'+h+'</th>';}).join('')+'</tr>';
  var total=many?'<tr style="font-weight:700"><td style="'+td+'" colspan="2">Jami</td><td style="'+td+'">'+totG+'</td><td style="'+td+'">'+T.miss+'</td><td style="'+td+'">'+uB+'</td><td style="'+td+'">'+pct(T.miss,totG)+'</td><td style="'+td+';text-align:left">'+miss.length+' ta tumanda yozilmagan reys bor</td></tr>':'';
  return PAGE(LH()+ADDR()+TITLE('Kunlik daftarga yozilmagan qatnovlar to\'g\'risida')
   +P('<b>'+date+'</b> kuni poligonlarga kirgan mashinalar GPS monitoring tizimi ma\'lumotlari bo\'yicha kunlik daftar bilan solishtirildi. Natijada tekshirilgan '+S.length+' ta tumandan '+miss.length+' tasida jami <b>'+T.miss+' ta qatnov</b> ('+uB+' ta mashina) GPS da qayd etilgani, lekin kunlik daftarga <b>yozilmagani</b> aniqlandi'+(okN?'; '+okN+' ta tumanda GPS dagi barcha qatnovlar daftarga yozilgan':'')+'.')
   +'<table style="width:100%;border-collapse:collapse;margin:0 0 6px"><colgroup><col style="width:28px"><col style="width:132px"><col style="width:74px"><col style="width:96px"><col style="width:106px"><col style="width:70px"><col></colgroup>'+th+rows+total+'</table>'
   +'<div style="font-size:12px;line-height:1.4;margin:0 0 '+(10-2*Z)+'px"><i>Izoh: «yozilmagan reys» — GPS tizimida qayd etilgan, lekin kunlik daftarga yozilmagan qatnov (mashinaning poligonga bir marta kirib-chiqishi); «mashina» — shu qatnovlarni bajargan alohida mashinalar soni.'+(nq?' * Noqonuniy maydon: mas\'ul xodim biriktirilmagan.':'')+'</i></div>'
   +P((det?'Yozilmagan qatnovlarni bajargan mashinalarning davlat raqamlari tumanlar va DXSH kesimida Ilova 1 da, har bir qatnov bo\'yicha poligonga kirish-chiqish vaqti keyingi ilovalarda keltirilgan ('+nApp+' varaq).':'Yozilmagan qatnovlarni bajargan mashinalarning davlat raqamlari tumanlar va DXSH kesimida ilovada keltirilgan.')+' Tegishli tumanlar poligon bosh mutaxassislariga topshiriq berildi; tartib buzilishi takrorlanmasligi uchun mas\'ul xodimlar yuzasidan kerakli choralar ko\'rilishini so\'rayman.'),SIGN(today,qr));
}
function pageListMiss(date,chunk,pn,pt){
  var td='border:1px solid #000;padding:5px 8px;font-size:14px;text-align:center';
  var tr=chunk.map(function(s,i){return '<tr><td style="'+td+'">'+(i+1)+'</td><td style="'+td+';text-align:left">'+E(s.label)+'</td><td style="'+td+';font-weight:700">'+s.rows.length+'</td><td style="'+td+';font-weight:700">'+s.bad.length+'</td><td style="'+td+';text-align:left;font-size:12.5px;line-height:1.4">'+byDxsh(s.rows,fmtMiss)+'</td></tr>';}).join('');
  var th='<tr>'+['№','Tuman','Yozilmagan reys','Mashina','Davlat raqamlari — DXSH bo\'yicha (× — shu mashinaning yozilmagan reyslari soni)'].map(function(h,i){return '<th style="'+TH+';font-size:13.5px'+(i===4?';text-align:left':'')+'">'+h+'</th>';}).join('')+'</tr>';
  return wrapL('<div style="text-align:center;font-size:19px;font-weight:700;margin:0 0 10px">Ilova — Daftarga yozilmagan qatnovlar: mashinalar ro\'yxati (tumanlar va DXSH kesimida) · '+date+(pt>1?' · '+pn+'/'+pt:'')+'</div><table style="width:100%;border-collapse:collapse"><colgroup><col style="width:34px"><col style="width:150px"><col style="width:84px"><col style="width:70px"><col></colgroup>'+th+tr+'</table>');
}
/* ===== 2) QO'SHIB (ORTIQCHA) YOZILGANLAR bildirgisi ===== */
function page1Extra(date,today,S,extra,nApp,qr,det){
  var T=tot(S),many=S.length>1,td=TDc(),sumX=0;S.forEach(function(s){sumX+=s.extraT;});
  var okN=S.filter(function(s){return !(s.over.length||s.none.length)&&(s.gT>0||s.jT>0);}).length;
  var rows=S.map(function(s,i){
    var x=!!(s.over.length||s.none.length),act=s.gT>0||s.jT>0;
    var g=x?'':';color:#555',b=x?';font-weight:700':'';
    var h=x?'Ortiqcha yozuv bor':act?'Ortiqcha yozuv yo\'q':'Qatnov bo\'lmagan';
    return '<tr><td style="'+td+g+'">'+(i+1)+'</td><td style="'+td+';text-align:left'+g+b+'">'+E(s.label)+'</td><td style="'+td+g+'">'+s.gT+'</td><td style="'+td+g+'">'+s.jT+'</td><td style="'+td+g+b+'">'+s.extraT+'</td><td style="'+td+g+b+'">'+s.over.length+'</td><td style="'+td+g+b+'">'+s.none.length+'</td><td style="'+td+';text-align:left'+g+b+'">'+h+'</td></tr>';}).join('');
  var th='<tr>'+['№','Tuman','GPS bo\'yicha reys','Kunlik daftar bo\'yicha reys','Daftarga ortiqcha yozilgan reys','Daftarga GPS dan ko\'p yozilgan mashina','GPS da ko\'rinmagan mashina (daftarda bor)','Holat'].map(function(h,i){return '<th style="'+TH+';'+HS+(i===1||i===7?';text-align:left':'')+'">'+h+'</th>';}).join('')+'</tr>';
  var total=many?'<tr style="font-weight:700"><td style="'+td+'" colspan="2">Jami</td><td style="'+td+'">'+T.g+'</td><td style="'+td+'">'+T.j+'</td><td style="'+td+'">'+sumX+'</td><td style="'+td+'">'+T.over+'</td><td style="'+td+'">'+T.none+'</td><td style="'+td+';text-align:left">'+extra.length+' ta tumanda ortiqcha yozuv bor</td></tr>':'';
  return PAGE(LH()+ADDR()+TITLE('Kunlik daftarga qo\'shib (ortiqcha) yozilgan qatnovlar to\'g\'risida')
   +P('<b>'+date+'</b> kuni poligonlarga kirgan mashinalar GPS monitoring tizimi ma\'lumotlari bo\'yicha kunlik daftar bilan solishtirildi. Natijada tekshirilgan '+S.length+' ta tumandan '+extra.length+' tasida kunlik daftarga GPS tizimi tasdiqlamagan <b>ortiqcha (qo\'shib) yozilgan</b> qatnovlar aniqlandi — jami <b>'+sumX+' reys</b>: <b>'+T.over+' ta</b> mashina daftarga GPS dan ko\'p marta yozilgan, <b>'+T.none+' ta</b> mashina daftarga yozilgan bo\'lsa-da, shu kuni GPS da kuzatilmagan'+(okN?'; '+okN+' ta tumanda ortiqcha yozuv yo\'q':'')+'.')
   +'<table style="width:100%;border-collapse:collapse;margin:0 0 6px"><colgroup><col style="width:28px"><col style="width:118px"><col style="width:58px"><col style="width:68px"><col style="width:78px"><col style="width:92px"><col style="width:100px"><col></colgroup>'+th+rows+total+'</table>'
   +'<div style="font-size:12px;line-height:1.4;margin:0 0 '+(10-2*Z)+'px"><i>Izoh: «ortiqcha yozilgan reys» — kunlik daftarda yozilgan, lekin GPS tizimi tasdiqlamagan qatnovlar soni (daftarga GPS dan ko\'p yozilgan mashinalarning ortiqcha reyslari va shu kuni GPS da ko\'rinmagan mashinalarning barcha reyslari). GPS da ko\'rinmaslik sababi uskuna nosozligi yoki daftardagi noto\'g\'ri yozuv bo\'lishi mumkin — tekshiruv talab etiladi.</i></div>'
   +P((det?'Daftarga ortiqcha yozilgan mashinalarning davlat raqamlari tumanlar va DXSH kesimida Ilova 1 da, batafsil ro\'yxatlar keyingi ilovalarda keltirilgan ('+nApp+' varaq).':'Daftarga ortiqcha yozilgan mashinalarning davlat raqamlari tumanlar va DXSH kesimida ilovada keltirilgan.')+' Aniqlangan holatlar yuzasidan tegishli tumanlar poligon bosh mutaxassislaridan tushuntirish olinishini hamda daftarga haqiqatga to\'g\'ri kelmaydigan yozuvlar kiritilmasligi choralari ko\'rilishini so\'rayman.'),SIGN(today,qr));
}
function pageListExtra(date,chunk,pn,pt){
  var td='border:1px solid #000;padding:5px 8px;font-size:14px;text-align:center';
  var fo=function(a){return a.map(function(x){return E(x.plate)+' (+'+x.df+')';}).join(', ');},fn=function(a){return a.map(function(x){return E(x.plate)+' ('+x.j+')';}).join(', ');};
  var tr=chunk.map(function(s,i){return '<tr><td style="'+td+'">'+(i+1)+'</td><td style="'+td+';text-align:left">'+E(s.label)+'</td><td style="'+td+';text-align:left;font-size:12.5px;line-height:1.4">'+(s.over.length?byDxsh(s.over,fo):'—')+'</td><td style="'+td+';text-align:left;font-size:12.5px;line-height:1.4">'+(s.none.length?byDxsh(s.none,fn):'—')+'</td></tr>';}).join('');
  var th='<tr>'+['№','Tuman','Daftarga GPS dan ko\'p yozilgan mashinalar (qavsda — ortiqcha reys soni)','GPS da ko\'rinmagan, lekin daftarda bor mashinalar (qavsda — daftardagi reys soni)'].map(function(h,i){return '<th style="'+TH+';font-size:13.5px'+(i>=2?';text-align:left':'')+'">'+h+'</th>';}).join('')+'</tr>';
  return wrapL('<div style="text-align:center;font-size:19px;font-weight:700;margin:0 0 10px">Ilova — Daftarga qo\'shib (ortiqcha) yozilgan mashinalar ro\'yxati (tumanlar va DXSH kesimida) · '+date+(pt>1?' · '+pn+'/'+pt:'')+'</div><table style="width:100%;border-collapse:collapse"><colgroup><col style="width:34px"><col style="width:150px"><col><col></colgroup>'+th+tr+'</table>');
}
function listPages(list,mk){
  var pages=[],cur=[];
  for(var i=0;i<list.length;i++){var trial=cur.concat([list[i]]);if(!cur.length||fits(mk(trial,1,1),690,1123))cur=trial;else{pages.push(cur);cur=[list[i]];}}
  if(cur.length)pages.push(cur);
  return pages.map(function(c,n){return mk(c,n+1,pages.length);});
}

var host=null;
function fits(html,lim,w){
  if(!host){host=document.createElement('div');host.style.cssText='position:fixed;left:-99999px;top:0;visibility:hidden';document.body.appendChild(host);}
  host.style.width=(w||1123)+'px';host.innerHTML=html;var el=host.querySelector('.cn')||host.querySelector('.in');return !el||el.offsetHeight===0||el.offsetHeight<=lim;
}
function fitP1(build){var out;for(Z=0;Z<=3;Z++){out=build();if(fits(out,828,794))break;}Z=0;return out;}
function apPage(s,parts,date,pn,pt,kinds){
  var body=parts.map(function(q){return secHtml(q,date);}).join('');
  var head=(kinds&&kinds[0]==='miss')
    ?'Ilova — '+E(s.label)+' · GPS da qayd etilgan: '+s.gT+' reys · Daftarga yozilmagan: '+s.rows.length+' reys ('+s.bad.length+' ta mashina) · '+pn+'/'+pt
    :'Ilova — '+E(s.label)+' · GPS bo\'yicha: '+s.gT+' reys · Kunlik daftar bo\'yicha: '+s.jT+' reys · Ortiqcha yozilgan: '+s.extraT+' reys · '+pn+'/'+pt;
  return '<div style="'+FONT+'width:1123px;height:794px;box-sizing:border-box;padding:28px 40px;background:#fff;overflow:hidden"><div class="in">'+LH(true)+'<div style="text-align:center;font-size:17px;font-weight:700;color:#000;margin:0 0 8px">'+head+'</div>'+body+'</div></div>';
}
function packAppendix(prob,date,kinds){
  var pages=[];kinds=kinds||['miss','over','none'];
  prob.forEach(function(s){
    var cur=[];
    kinds.forEach(function(k){
      var rows=SECS[k].get(s);if(!rows.length)return;
      var i=0;
      if(cur.length&&rows.length<=10){
        var whole=cur.concat([{k:k,from:0,chunk:rows,total:rows.length,last:true}]);
        if(!fits(apPage(s,whole,date,'0','0',kinds),690,1123)){pages.push({s:s,parts:cur});cur=[];}
      }
      while(i<rows.length){
        var last=cur[cur.length-1],trial,isLast=(i===rows.length-1);
        if(last&&last.k===k)trial=cur.slice(0,-1).concat([{k:k,from:last.from,chunk:last.chunk.concat([rows[i]]),total:rows.length,last:isLast}]);
        else trial=cur.concat([{k:k,from:i,chunk:[rows[i]],total:rows.length,last:isLast}]);
        if(!cur.length||fits(apPage(s,trial,date,'0','0',kinds),690,1123)){cur=trial;i++;}
        else{pages.push({s:s,parts:cur});cur=[];}
      }
    });
    if(cur.length)pages.push({s:s,parts:cur});
  });
  return pages.map(function(p,n){return apPage(p.s,p.parts,date,n+1,pages.length,kinds);});
}

function b64(x){var b=atob(x),u=new Uint8Array(b.length);for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u;}
function h2cShot(p){return new Promise(function(res,rej){
  if(!__libH2C()){rej(new Error('Rasm kutubxonasi yuklanmadi'));return;}
  var h=document.createElement('div');h.style.cssText='position:fixed;left:-99999px;top:0;background:#fff;width:'+p.w+'px;height:'+p.h+'px;overflow:hidden';h.innerHTML=p.html;document.body.appendChild(h);
  html2canvas(h,{scale:2,backgroundColor:'#ffffff',useCORS:true,imageTimeout:0,logging:false,width:p.w,height:p.h}).then(function(c){h.remove();res({jpg:b64(c.toDataURL('image/jpeg',0.9).split(',')[1]),w:c.width,h:c.height,land:p.w>p.h});}).catch(function(e){h.remove();rej(e);});
});}
/* TEZ USUL: brauzerning o'zi chizadi (SVG), xato bo'lsa — eski usul */
function svgShot(p,scale){return new Promise(function(res,rej){
  try{
    var host=document.createElement('div');host.innerHTML=p.html;
    var xml=new XMLSerializer().serializeToString(host.firstElementChild);
    var svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+p.w+'" height="'+p.h+'"><foreignObject x="0" y="0" width="'+p.w+'" height="'+p.h+'">'+xml+'</foreignObject></svg>';
    var img=new Image();
    img.onload=function(){try{var c=document.createElement('canvas');c.width=Math.round(p.w*scale);c.height=Math.round(p.h*scale);var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);
      res({jpg:b64(c.toDataURL('image/jpeg',0.9).split(',')[1]),w:c.width,h:c.height,land:p.w>p.h});}catch(e){rej(e);}};
    img.onerror=function(){rej(new Error('svg'));};
    img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  }catch(e){rej(e);}
});}
async function shot(p){try{return await svgShot(p,2.4);}catch(e){return await h2cShot(p);}}
async function makePdf(pages,label){
  var cyr=window.__pgLang&&window.__pgLang()!=='lat',out=[];
  for(var i=0;i<pages.length;i++){
    st('⏳ '+(label||'PDF')+': varaq '+(i+1)+'/'+pages.length+'…');
    await new Promise(function(r){setTimeout(r,0);});
    var h=fixB(pages[i].html);if(cyr)h=__pgCyrHtml(h);
    out.push(await shot({html:h,w:pages[i].w,h:pages[i].h}));
  }
  return new Blob([pdfFromJpegs(out)],{type:'application/pdf'});
}
function fixB(h){return h.replace(/<b>/g,'<span style="font-weight:700;color:#000">').replace(/<\/b>/g,'</span>');}
function iso2(s){return s.split('-').reverse().join('-');}
window.__pgMakePdf=makePdf;window.__pgB={LH:LH,PAGE:PAGE,SIGN:SIGN,TH:TH,TD:TDf,E:E,qrSign:qrSign,qrUpload:qrUpload};
var SEL={},DET=false;
function selList(){return (DB.districts||[]).filter(function(d){return d.active!==false;});}
function isOn(d){var v=SEL[d.id];return v===undefined?!/^andijon shahar/i.test(d.name):v;}
function renderSel(){
  var box=$('tgBildSel');if(!box)return;var l=selList();
  box.innerHTML='<span style="font-size:13px;font-weight:700;margin-right:4px">Bildirgi uchun tumanlar:</span>'+l.map(function(d){var on=isOn(d);return '<span class="chip'+(on?' active':'')+'" data-id="'+E(d.id)+'" style="cursor:pointer;font-size:12px;padding:4px 10px">'+(on?'✓ ':'')+E(d.name.replace(/ tumani$/i,''))+'</span>';}).join('')+'<span class="chip" data-all="1" style="cursor:pointer;font-size:12px;padding:4px 10px">Hammasi</span><span class="chip" data-none="1" style="cursor:pointer;font-size:12px;padding:4px 10px">Hech biri</span><label style="margin-left:14px;font-size:13px;cursor:pointer"><input type="checkbox" id="tgDetail'+(DET?'" checked':'"')+'> Batafsil ilovalar ham (har tuman uchun alohida varaq, vaqtlar bilan)</label>';
}
window.__pgBildSel=renderSel;
async function runBildirgi(mode,one){
  var date=($('tgDate')||{}).value||isoLocal(new Date(Date.now()-86400000)),D=ddmm(date),today=ddmm(isoLocal(new Date()));
  var list=selList().filter(function(d){return one?d.id===one:isOn(d);});
  if(!list.length){st(one?'Bu tuman uchun bildirgi tayyorlanmaydi (Andijon shahar kirmaydi).':'Bildirgi uchun tuman tanlanmagan — «Bildirgi uchun tumanlar» dan tanlang.');return;}
  var what=mode==='extra'?'qo\'shib yozilganlar':(mode==='miss'?'yozilmaganlar':'yozilmaganlar va qo\'shib yozilganlar');
  if(!confirm(D+' holati bo\'yicha '+(one?distName(one)+' uchun ':'')+what+' bildirgisi tayyorlanib, Telegramga yuboriladi ('+list.length+' ta tuman). Davom etamizmi?'))return;
  var btns=['tgBild','tgBildExtra','tgBildOne'].map(function(i){return $(i);});btns.forEach(function(x){if(x)x.disabled=true;});
  try{
    st('⏳ Ma\'lumotlar solishtirilmoqda…');
    var S=list.map(function(d){return stats(d.id,date);});
    if(!S.some(function(s){return s.gT>0||s.jT>0;})){st('Bu sana uchun GPS ma\'lumoti topilmadi — avval GPS ni kiriting.');return;}
    var miss=S.filter(function(s){return s.rows.length;}),extra=S.filter(function(s){return s.over.length||s.none.length;}),thanks=S.filter(function(s){return !s.rows.length&&s.gT>0;});
    var sent=[],notes=[],qrErr=null,totalPages=0,cyr=function(){return window.__pgLang&&window.__pgLang()!=='lat';};
    var link=function(qr){return qr&&qr.url?'\n\n🔐 <a href="'+qr.url+'">Hujjatni tekshirish (QR) · № '+qr.no+'</a>':'';};
    var sendDoc=async function(o){
      var qr=await qrSign(o.meta);if(qr.err)qrErr=qr.err;
      var pgs=o.pages(qr);totalPages+=pgs.length;var blob=await makePdf(pgs,o.title);
      if(qr.id){st('⏳ PDF tekshiruv sahifasiga saqlanmoqda…');if(!(await qrUpload(qr,blob)))qrErr='PDF saqlanmadi';}
      var cap=o.cap();if(cyr())cap=__pgCyrHtml(cap);cap+=link(qr);
      await window.__tgPost({blob:blob,name:'Bildirgi_'+iso2(date)+(one?'_'+one:'')+'_'+o.file+'.pdf',doc:true,w:0,h:0},cap);
      sent.push(o.label);
    };
    var names=function(l,f){return l.map(function(s){return E(shortName(s.label))+' '+f(s);}).join(' · ');};
    /* --- 1) YOZILMAGANLAR --- */
    if(mode==='miss'||mode==='both'){
      if(miss.length){
        st('⏳ «Yozilmaganlar» bildirgisi tayyorlanmoqda…');
        var T1=tot(miss),uB=uniq(miss,'bK'),uG1=uniq(miss,'gK');
        await sendDoc({title:'Yozilmaganlar',file:'yozilmagan',label:'yozilmaganlar ('+miss.length+' tuman)',
          meta:{kind:'bildirgi',title:'Rahbar uchun BILDIRGI — kunlik daftarga yozilmagan qatnovlar',date:D,
            cols:['Tuman','GPS reys','Yozilmagan reys','Yozilmagan mashina','Ulushi','Holat'],
            rows:S.map(function(s){var k=kindOf(s);return [s.label,s.gT,s.rows.length,s.bad.length,s.gT>0?pct(s.rows.length,s.gT):'—',k==='miss'?'Yozilmagan reys bor':k==='ok'?'Hammasi yozilgan':k==='nogps'?'GPS da qayd yo\'q':'Qatnov bo\'lmagan'];}),
            totals:[['GPS reys',T1.g],['Yozilmagan reys',T1.miss],['Yozilmagan mashina',uB],['Ulushi',pct(T1.miss,T1.g)]],
            note:'Ma\'lumotlar GPS monitoring tizimi va kunlik daftar bo\'yicha avtomatik hisoblangan.'},
          pages:function(qr){
            var lp=listPages(miss,function(c,pn,pt){return pageListMiss(D,c,pn,pt);}).map(function(h){return {html:h,w:1123,h:794};});
            var ap=DET?packAppendix(miss,D,['miss']).map(function(h){return {html:h,w:1123,h:794};}):[];
            return [{html:fitP1(function(){return page1Unw(D,today,S,miss,lp.length+ap.length,qr,DET);}),w:794,h:1123}].concat(lp).concat(ap);},
          cap:function(){return '<b>Assalomu alaykum!</b>\n\n📑 <b>Rahbar uchun bildirgi — daftarga YOZILMAGAN qatnovlar</b>\n🗓 <b>'+D+'</b> holati\n🔴 GPS da bor, daftarda yo\'q: <b>'+T1.miss+'</b> reys ('+uB+' ta mashina)\n📊 Shu tumanlarda GPS bo\'yicha jami: <b>'+T1.g+'</b> reys ('+uG1+' ta mashina)\n✅ Hammasi yozilgan: <b>'+S.filter(function(s){return kindOf(s)==='ok';}).length+'</b> ta tuman\n\n<i>Yozilmagan: '+names(miss,function(s){return s.rows.length;})+'</i>';}});
      }else notes.push('Yozilmagan reys yo\'q: GPS dagi hamma reys daftarga yozilgan.');
      if(thanks.length){
        st('⏳ Minnatdorchilik bildirgisi tayyorlanmoqda…');
        await sendDoc({title:'Minnatdorchilik',file:'minnatdorchilik',label:'minnatdorchilik ('+thanks.length+' tuman)',
          meta:{kind:'minnatdorchilik',title:'Minnatdorchilik BILDIRGISI — GPS dagi hamma reys daftarga yozilgan',date:D,
            cols:['Tuman','GPS reys','GPS mashina','Daftar reys','Daftar mashina'],
            rows:thanks.map(function(s){return [s.label,s.gT,s.gV,s.jT,s.jV];}),
            totals:[['Tumanlar',thanks.length],['GPS reys',thanks.reduce(function(a,s){return a+s.gT;},0)],['Daftar reys',thanks.reduce(function(a,s){return a+s.jT;},0)]],
            note:'GPS da qayd etilgan barcha qatnovlar kunlik daftarga yozilgan tumanlar.'},
          pages:function(qr){return [{html:fitP1(function(){return page1Thanks(D,today,thanks,qr,S.length);}),w:794,h:1123}];},
          cap:function(){return '<b>Assalomu alaykum!</b>\n\n📑 <b>Minnatdorchilik bildirgisi</b> — <b>'+D+'</b> holati\n✅ GPS dagi hamma reysni daftarga yozgan tumanlar: <b>'+thanks.length+'</b> ta\n\n<i>'+names(thanks,function(s){return '(GPS '+s.gT+' · daftar '+s.jT+' reys)';})+'</i>';}});
      }else if(miss.length)notes.push('Minnatdorchilik bildirgisi yo\'q: tanlangan tumanlarning hammasida daftarga yozilmagan reys bor.');
    }
    /* --- 2) QO'SHIB (ORTIQCHA) YOZILGANLAR --- */
    if(mode==='extra'||mode==='both'){
      if(extra.length){
        st('⏳ «Qo\'shib yozilganlar» bildirgisi tayyorlanmoqda…');
        var T2=tot(extra),sumX=0;extra.forEach(function(s){sumX+=s.extraT;});
        await sendDoc({title:'Qoshib yozilganlar',file:'qoshib_yozilgan',label:'qo\'shib yozilganlar ('+extra.length+' tuman)',
          meta:{kind:'bildirgi',title:'Rahbar uchun BILDIRGI — kunlik daftarga qo\'shib (ortiqcha) yozilgan qatnovlar',date:D,
            cols:['Tuman','GPS reys','Daftar reys','Ortiqcha yozilgan reys','GPS dan ko\'p yozilgan mashina','GPS da ko\'rinmagan mashina','Holat'],
            rows:S.map(function(s){var x=s.over.length||s.none.length;return [s.label,s.gT,s.jT,s.extraT,s.over.length,s.none.length,x?'Ortiqcha yozuv bor':(s.gT>0||s.jT>0)?'Ortiqcha yozuv yo\'q':'Qatnov bo\'lmagan'];}),
            totals:[['Ortiqcha yozilgan reys',sumX],['GPS dan ko\'p yozilgan mashina',T2.over],['GPS da ko\'rinmagan mashina',T2.none]],
            note:'Daftarda yozilgan, lekin GPS tizimi tasdiqlamagan qatnovlar.'},
          pages:function(qr){
            var lp=listPages(extra,function(c,pn,pt){return pageListExtra(D,c,pn,pt);}).map(function(h){return {html:h,w:1123,h:794};});
            var ap=DET?packAppendix(extra,D,['over','none']).map(function(h){return {html:h,w:1123,h:794};}):[];
            return [{html:fitP1(function(){return page1Extra(D,today,S,extra,lp.length+ap.length,qr,DET);}),w:794,h:1123}].concat(lp).concat(ap);},
          cap:function(){return '<b>Assalomu alaykum!</b>\n\n📑 <b>Rahbar uchun bildirgi — daftarga QO\'SHIB (ortiqcha) yozilganlar</b>\n🗓 <b>'+D+'</b> holati\n⚠️ Daftarga GPS dan ko\'p yozilgan: <b>'+T2.over+'</b> ta mashina\n🛰 Daftarda bor, GPS da ko\'rinmagan: <b>'+T2.none+'</b> ta mashina\n📝 Ortiqcha yozilgan reys: <b>'+sumX+'</b>\n\n<i>'+names(extra,function(s){return s.extraT;})+'</i>';}});
      }else notes.push('Qo\'shib (ortiqcha) yozilgan reys topilmadi.');
    }
    if(!sent.length)st('ℹ️ Hech narsa yuborilmadi. '+notes.join(' '));
    else st('✅ Telegramga yuborildi: '+sent.join(' + ')+' (jami '+totalPages+' varaq). '+notes.join(' ')+(qrErr?' ⚠️ QR/tekshiruv sahifasi to\'liq bo\'lmadi: '+qrErr+' (Cloudflare Worker v3 ni yangilang).':' 🔐 QR imzo qo\'shildi.'));
  }catch(e){st('❌ Bildirgi yuborilmadi: '+(e.message||e));}
  finally{btns.forEach(function(x){if(x)x.disabled=false;});}
}
window.tgSendBildirgi=function(a){return runBildirgi('miss',typeof a==='string'?a:null);};
window.tgSendExtra=function(){return runBildirgi('extra',null);};
window.tgSendOne=function(id){return runBildirgi('both',id);};

window.__pgDataFix=function(){
  var ch=false; try{ if(typeof reestrApplyAll==='function'&&VILOYAT_REESTR.length>0&&DB&&DB.vehicles&&(!DB.meta||DB.meta.reestrVer!==REESTR_VER)){ window.__reestrInfo=reestrApplyAll(); ch=true; } if(DB&&DB.meta&&DB.meta.matchFirst===undefined){ DB.meta.matchFirst={marhamat:true}; ch=true; } }catch(e){window.__reestrErr=String(e);} 
  try{
    if(DB.vehicles&&DB.vehicles['60 608 NBA']&&!DB.vehicles['608 NBA']){DB.vehicles['608 NBA']=Object.assign({},DB.vehicles['60 608 NBA'],{alias:true});ch=true;}
    var m=(DB.mchj||[]).find(function(x){return x.id==='biotexeko_andijontn';});
    if(m&&Array.isArray(m.plates)&&m.plates.indexOf('608 NBA')<0){m.plates.push('608 NBA');ch=true;}
    [['01 144 WKA','andobod_izboskan'],['60 560 YBA','andijontezkortozalik_jalaquduq']].forEach(function(x){
      var mm=(DB.mchj||[]).find(function(q){return q.id===x[1];});if(!mm)return;mm.plates=mm.plates||[];var np=normPlateStrict(x[0]);
      if(!mm.plates.some(function(q){return normPlateStrict(q)===np;})){mm.plates.push(x[0]);ch=true;}});
    if(ch){try{__mchjIndex=null;}catch(e){}window.__dbRev=(window.__dbRev||0)+1;}
    /* Jalaquduq 2 — Жалакудук туман нококуний чикинди майдони (oddiy Jalaquduq polygonidan alohida) */
    var ds=DB.districts||[];
    if(!ds.some(function(d){return d.id==='jalaquduq2';})){
      var k=ds.findIndex(function(d){return d.id==='jalaquduq';});
      ds.splice(k>=0?k+1:ds.length,0,{id:'jalaquduq2',name:'Jalaquduq 2 (noqonuniy)',active:true,geo:['жалакудук туман нококуний','жалакудук туман ноконуний','жалақудуқ туман нококуний','жалақудуқ туман ноконуний','jalaquduq noqonuniy','jalaquduq nokonuniy']});
      DB.districts=ds;ch=true;
    }
    try{if(typeof clearGeoCache==='function')clearGeoCache();}catch(e){}
    if(DB.visits&&DB.visits.jalaquduq&&typeof distForGeo==='function'){
      var keep=[],mv=[];DB.visits.jalaquduq.forEach(function(r){(distForGeo(r&&r.geozone)==='jalaquduq2'?mv:keep).push(r);});
      if(mv.length){DB.visits.jalaquduq=keep;DB.visits.jalaquduq2=(DB.visits.jalaquduq2||[]).concat(mv);ch=true;}
    }
  }catch(e){}
  return ch;
};
function ui(){
  var all=$('tgAll');if(!all||$('tgBild'))return;
  var b=document.createElement('button');b.className='btn danger';b.id='tgBild';b.textContent='📑 Rahbar uchun bildirgi — yozilmaganlar';b.title='Daftarga YOZILMAGAN qatnovlar: tumanlar kesimida reys va mashina soni, mashina raqamlari (+ minnatdorchilik bildirgisi)';b.onclick=function(){window.tgSendBildirgi();};
  all.parentNode.appendChild(b);
  var b3=document.createElement('button');b3.className='btn gold';b3.id='tgBildExtra';b3.textContent='📑 Rahbar uchun bildirgi — qo\'shib yozilganlar';b3.title='Daftarga GPS dan ORTIQCHA (qo\'shib) yozilgan yoki GPS da ko\'rinmagan mashinalar: tumanlar kesimida';b3.onclick=function(){window.tgSendExtra();};
  all.parentNode.appendChild(b3);
  var b2=document.createElement('button');b2.className='btn ghost';b2.id='tgBildOne';b2.textContent='📑 Shu tuman bildirgisi';b2.title='Yuqorida tanlangan bitta tuman uchun: yozilmaganlar va qo\'shib yozilganlar bildirgilari';
  b2.onclick=function(){var id=(typeof CUR!=='undefined')?CUR.sDist:null;if(!id||id==='all'){alert('Avval yuqoridagi «Tuman bo\'yicha filtr» dan bitta tumanni tanlang.');return;}window.tgSendOne(id);};
  all.parentNode.appendChild(b2);
  var box=document.createElement('div');box.id='tgBildSel';box.style.cssText='display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:10px;width:100%';
  box.onchange=function(e){if(e.target&&e.target.id==='tgDetail')DET=!!e.target.checked;};
  box.onclick=function(e){var c=e.target.closest&&e.target.closest('.chip');if(!c)return;
    if(c.getAttribute('data-all')){selList().forEach(function(d){SEL[d.id]=true;});}
    else if(c.getAttribute('data-none')){selList().forEach(function(d){SEL[d.id]=false;});}
    else{var id=c.getAttribute('data-id'),dd=selList().find(function(d){return d.id===id;});if(dd)SEL[id]=!isOn(dd);}
    renderSel();};
  all.parentNode.appendChild(box);renderSel();
}
window.addEventListener('load',function(){try{ui();}catch(e){}});
})();
