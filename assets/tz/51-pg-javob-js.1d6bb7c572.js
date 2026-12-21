/* v8.17: «GPS TASDIQLAMAGAN QATNOVLAR» — JAVOB NAZORATI.
   1) Javob holati: yuborilgan maʼlumotnomadagi har bir noaniq qatnovga holat belgilanadi
      (Asosli tasdiqlandi + sababi / Daftardan o'chirildi / Javob berilmadi). DB.meta.tqAns
   2) Muddat eslatmasi: muddat o'tgach (dastur ochiq bo'lsa) bot chatiga tumanlar bo'yicha
      bajardi / qisman / bajarmadi xabari (/notify). Bir maʼlumotnoma uchun bir marta.
   3) Rahbar uchun bildirgi: javob berilmagan qatnovlar bo'yicha rasmiy hujjat (PNG / PDF / chop etish).
   4) Oylik hisobot: tanlangan tuman, oy — DXSH va mashina kesimida (PNG / PDF / chop etish).
   Daftardan haqiqatan o'chirilgan yozuvlar (hozirgi tahlilda ortiqcha kamaygan) avtomatik «o'chirildi» hisoblanadi. */
(function(){
function $(i){return document.getElementById(i);}
function T(){return window.__pgTq;}
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function save(){try{dirty();}catch(e){}}
function docs(){return DB.meta.tqDocs=DB.meta.tqDocs||{};}
function answers(){return DB.meta.tqAns=DB.meta.tqAns||{};}
function st(m){var e=$('tqStatus');if(e)e.textContent=m;}
function p2(n){return ('0'+n).slice(-2);}
function dt(ms){var d=new Date(ms);return {date:ddmm(isoLocal(d)),time:p2(d.getHours())+':'+p2(d.getMinutes())};}
function cleanDx(s){return String(s||'').replace(/\s*\([^)]*\)\s*$/,'');}
var OY=['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'];
function boss(){var m=DB.meta||{};return m.tqBoss||'<b style="color:#111">Andijon viloyat hududiy boshqarmasi</b><br>boshlig\'i A.Artikovga';}

/* eski yozuvlarni tozalash (120 kundan eski) */
function prune(){var D=docs(),A=answers(),lim=isoLocal(new Date(Date.now()-120*864e5)),ch=false;
  Object.keys(D).forEach(function(k){if(D[k].d<lim){delete D[k];delete A[k];ch=true;}});
  Object.keys(A).forEach(function(k){if(!D[k]&&k.split('|')[0]<lim){delete A[k];ch=true;}});if(ch)save();}

/* Bitta mashinaning holatlari: df0 — maʼlumotnomadagi noaniq soni, now — hozirgi ortiqcha (daftar tuzatilgan bo'lsa kamayadi) */
function plateStates(df0,now,arr){
  arr=arr||[];var out=[],mdel=0;
  for(var i=0;i<df0;i++){var a=arr[i]||{};out.push({s:a.s||'',w:a.w||'',au:false});if(a.s==='del')mdel++;}
  var auto=Math.max(0,df0-(now||0))-mdel;
  for(var j=df0-1;j>=0&&auto>0;j--){if(!out[j].s){out[j].s='del';out[j].au=true;auto--;}}
  return out;
}
function count(list){var c={n:0,ok:0,del:0,no:0};list.forEach(function(x){c.n++;if(x.s==='ok')c.ok++;else if(x.s==='del')c.del++;else c.no++;});return c;}
function stateOf(k){
  var D=docs()[k];if(!D)return null;
  var cur={};try{T().analyze(D.id,D.d).cars.forEach(function(c){cur[c.plate]=c.df;});}catch(e){}
  var A=answers()[k]||{},cars=[];
  D.cars.forEach(function(c){var ss=plateStates(c.df,cur[c.p]!=null?cur[c.p]:0,A[c.p]);cars.push({c:c,ss:ss,k:count(ss)});});
  var all=[];cars.forEach(function(x){all=all.concat(x.ss);});
  var c=count(all);c.status=c.no===0?'done':((c.ok+c.del)>0?'part':'none');
  return {k:k,D:D,cars:cars,c:c,past:Date.now()>D.dl};
}
var STL={done:'bajarildi',part:'qisman bajarildi',none:'bajarilmadi'};

/* ---------- RAHBAR UCHUN BILDIRGI ---------- */
function bildirgiHTML(S){
  var t=T(),D=S.D,now=new Date(),lb=D.lb||distName(D.id),SF="font-family:'Times New Roman',Times,'Liberation Serif','DejaVu Serif',serif;";
  var b='border:1px solid #1f2937;',td=b+'padding:7px 8px;vertical-align:middle;font-size:17px;color:#111;',th=b+'padding:8px 6px;font-size:15px;font-weight:700;text-align:center;background:#eef1f5;color:#111;line-height:1.25;';
  var B=function(x){return '<b style="color:#111">'+x+'</b>';};
  var sent=dt(D.at),dl=dt(D.dl),ref=(D.no?E(D.no)+'-son ':'')+'maʼlumotnoma';
  var rows='',n=0,tj=0,tg=0,tdf=0,tno=0;
  S.cars.forEach(function(x){if(!x.k.no)return;n++;tj+=x.c.j;tg+=x.c.g;tdf+=x.c.df;tno+=x.k.no;
    rows+='<tr><td style="'+td+'text-align:center">'+n+'</td><td style="'+td+'font-weight:700;white-space:nowrap">'+E(x.c.p)+'</td><td style="'+td+'font-size:16px">'+E(cleanDx(x.c.dx)||'—')+'</td>'
      +'<td style="'+td+'text-align:center">'+x.c.j+'</td><td style="'+td+'text-align:center">'+x.c.g+'</td><td style="'+td+'text-align:center">'+x.c.df+'</td>'
      +'<td style="'+td+'text-align:center;font-weight:700;color:#9b1c1c">'+x.k.no+'</td></tr>';});
  rows+='<tr><td colspan="3" style="'+td+'text-align:right;font-weight:700;background:#f6f7f9">JAMI:</td><td style="'+td+'text-align:center;font-weight:700;background:#f6f7f9">'+tj+'</td><td style="'+td+'text-align:center;font-weight:700;background:#f6f7f9">'+tg+'</td><td style="'+td+'text-align:center;font-weight:700;background:#f6f7f9">'+tdf+'</td><td style="'+td+'text-align:center;font-weight:700;color:#9b1c1c;background:#f6f7f9">'+tno+'</td></tr>';
  var res=S.c.status==='none'
    ?'Belgilangan muddatda '+B('topshiriq bajarilmadi, maʼlumot taqdim etilmadi')+' va topshiriq eʼtiborsiz qoldirildi. Javobsiz qolgan qatnovlar:'
    :'Belgilangan muddatda '+B('topshiriq to\'liq bajarilmadi')+': '+S.c.n+' ta qatnovdan '+B(S.c.no+' tasi')+' bo\'yicha maʼlumot taqdim etilmadi. Javobsiz qolgan qatnovlar:';
  return '<div style="width:1240px;box-sizing:border-box;background:#fff;padding:56px 78px 50px;'+SF+'color:#111;-webkit-font-smoothing:antialiased">'
   +t.head(lb,'',now,(document.querySelector('.letterhead img')||{}).src||'',boss(),D.bno)
   +'<div style="text-align:center;margin:30px 0 6px;font-size:26px;font-weight:700;letter-spacing:6px">BILDIRGI</div>'
   +'<div style="text-align:center;font-size:19px;font-weight:700;line-height:1.35;margin-bottom:20px">'+E(lb)+' chiqindi poligoni bosh mutaxassisi tomonidan<br>topshiriq bajarilmaganligi to\'g\'risida</div>'
   +'<div style="font-size:18.5px;line-height:1.6;text-align:justify;text-indent:48px">'+E(lb)+' chiqindi poligoni bosh mutaxassisiga '+B(sent.date+' yildagi '+ref)+' bilan '+ddmm(D.d)+' kungi kunlik hisob daftarida GPS monitoring tizimida tasdiqlanmagan '+B(S.cars.length+' ta texnikaning '+S.c.n+' ta qatnovi')+' bo\'yicha tekshiruv o\'tkazish, qatnov asosli bo\'lsa tasdiqlash, asossiz bo\'lsa kunlik hisob daftaridan o\'chirish va javobni '+B(dl.date+' yil soat '+dl.time+' gacha')+' taqdim etish topshirilgan edi.</div>'
   +'<div style="font-size:18.5px;line-height:1.6;text-align:justify;text-indent:48px;margin:6px 0 16px">'+res+'</div>'
   +'<table style="width:100%;border-collapse:collapse"><colgroup><col style="width:5%"><col style="width:16%"><col style="width:30%"><col style="width:11%"><col style="width:11%"><col style="width:13%"><col style="width:14%"></colgroup>'
   +'<thead><tr><th style="'+th+'">№</th><th style="'+th+'">Davlat raqami</th><th style="'+th+'">DXSH</th><th style="'+th+'">Daftar<br>bo\'yicha</th><th style="'+th+'">GPS<br>bo\'yicha</th><th style="'+th+'">Tasdiqlan-<br>magan</th><th style="'+th+'">Javob<br>berilmagan</th></tr></thead><tbody>'+rows+'</tbody></table>'
   +'<div style="font-size:18.5px;line-height:1.6;text-align:justify;text-indent:48px;margin-top:20px">Yuqoridagilarni inobatga olib, '+E(lb)+' chiqindi poligoni bosh mutaxassisiga nisbatan '+B('intizomiy chora ko\'rish')+' masalasini ko\'rib chiqishingizni so\'rayman.</div>'
   +'<div style="font-size:16px;margin-top:16px;color:#333"><i style="color:#333">Ilova: '+sent.date+' yildagi '+ref+' nusxasi.</i></div>'
   +'<div style="margin-top:34px;border-top:1px solid #9ca3af;padding-top:8px;font-size:13px;color:#555;display:flex;justify-content:space-between"><span>«Poligon nazorati» dasturida GPS monitoring maʼlumotlari asosida shakllantirildi.</span><span>'+ddmm(isoLocal(now))+' '+p2(now.getHours())+':'+p2(now.getMinutes())+'</span></div></div>';
}

/* ---------- OYLIK HISOBOT (DXSH va mashina kesimida) ---------- */
function monthData(id,ym){
  var y=+ym.slice(0,4),m=+ym.slice(5,7),days=new Date(y,m,0).getDate(),today=isoLocal(new Date()),acc={},last=0;
  var d0=CUR.date,s0=CUR.sDist;
  try{
    for(var d=1;d<=days;d++){
      var date=ym+'-'+p2(d);if(date>=today)break;
      CUR.date=date;CUR.sDist=id;
      var all=compareGlobal(mergedGpsForDay(date),id),now={},rowBy={};
      all.forEach(function(r){try{if(isExcludedPlate(r.plate))return;}catch(e){}
        rowBy[r.plate]=r;if(r.status==='warn'&&r.jCnt>r.gCnt)now[r.plate]=r.jCnt-r.gCnt;});
      var k=date+'|'+id,D=docs()[k],A=answers()[k]||{},seen={};
      var get=function(pl,dx){var a=acc[pl];if(!a){a=acc[pl]={plate:pl,dx:cleanDx(dx),j:0,g:0,df:0,ok:0,del:0,no:0,ns:0};}if(!a.dx&&dx)a.dx=cleanDx(dx);return a;};
      if(D){D.cars.forEach(function(c){var r=rowBy[c.p],a=get(c.p,c.dx);seen[c.p]=1;
        var cc=count(plateStates(c.df,now[c.p]||0,A[c.p]));a.df+=c.df;a.ok+=cc.ok;a.del+=cc.del;a.no+=cc.no;
        a.j+=r?r.jCnt:c.j;a.g+=r?r.gCnt:c.g;last=d;});}
      Object.keys(now).forEach(function(pl){if(seen[pl])return;var r=rowBy[pl],a=get(pl,r.dxshName||r.mchj);a.df+=now[pl];a.ns+=now[pl];a.j+=r.jCnt;a.g+=r.gCnt;last=d;});
    }
  }finally{CUR.date=d0;CUR.sDist=s0;}
  var cars=Object.keys(acc).map(function(k){return acc[k];}).filter(function(a){return a.df>0;});
  cars.sort(function(a,b){return (a.dx||'я').localeCompare(b.dx||'я')||b.df-a.df||a.plate.localeCompare(b.plate);});
  var nd=Math.min(days,Math.max(0,Math.round((Math.min(new Date(y,m-1,days),new Date(Date.now()-864e5))-new Date(y,m-1,1))/864e5)+1));
  return {id:id,label:distName(id),ym:ym,y:y,m:m,days:nd,cars:cars};
}
function monthHTML(M){
  var t=T(),now=new Date(),SF="font-family:'Times New Roman',Times,'Liberation Serif','DejaVu Serif',serif;";
  var bd='border:1px solid #1f2937;',td=bd+'padding:6px 7px;vertical-align:middle;font-size:16.5px;color:#111;',th=bd+'padding:8px 5px;font-size:14.5px;font-weight:700;text-align:center;background:#eef1f5;color:#111;line-height:1.25;';
  var B=function(x){return '<b style="color:#111">'+x+'</b>';};
  var NS=M.cars.some(function(a){return a.ns>0;}),F=['j','g','df','ok','del','no'].concat(NS?['ns']:[]),COL={df:'#9b1c1c',ok:'#166534',del:'#1e3a8a',no:'#9b1c1c',ns:'#92400e'};
  var pct=function(a){var base=a.df-a.ns;return base>0?Math.round((a.ok+a.del)/base*100)+'%':'—';};
  var num=function(v,k,bold,bg){return '<td style="'+td+'text-align:center'+(bold?';font-weight:700':'')+(bg?';background:'+bg:'')+(COL[k]&&v&&!bold?';font-weight:700;color:'+COL[k]:'')+'">'+v+'</td>';};
  var groups=[],gi={};M.cars.forEach(function(a){var k=a.dx||'DXSH ko\'rsatilmagan';if(!gi[k]){gi[k]={dx:k,cars:[]};groups.push(gi[k]);}gi[k].cars.push(a);});
  var T0={j:0,g:0,df:0,ok:0,del:0,no:0,ns:0},rows='',n=0,cs=F.length+3,top=[];
  groups.forEach(function(g){var S={j:0,g:0,df:0,ok:0,del:0,no:0,ns:0};
    rows+='<tr><td colspan="'+cs+'" style="'+bd+'padding:7px 10px;background:#f6f7f9;font-size:16.5px;font-weight:700">DXSH: '+E(g.dx)+' <span style="font-weight:400">— '+g.cars.length+' ta texnika</span></td></tr>';
    g.cars.forEach(function(a){n++;F.forEach(function(k){S[k]+=a[k];});
      rows+='<tr><td style="'+td+'text-align:center">'+n+'</td><td style="'+td+'font-weight:700;white-space:nowrap">'+E(a.plate)+'</td>';F.forEach(function(k){rows+=num(a[k],k);});rows+='<td style="'+td+'text-align:center;font-size:15.5px">'+pct(a)+'</td></tr>';});
    rows+='<tr><td colspan="2" style="'+td+'text-align:right;font-style:italic;background:#fbfbfc">DXSH bo\'yicha jami:</td>';F.forEach(function(k){rows+=num(S[k],k,true,'#fbfbfc');T0[k]+=S[k];});rows+='<td style="'+td+'text-align:center;font-weight:700;background:#fbfbfc">'+pct(S)+'</td></tr>';
    top.push({dx:g.dx,df:S.df});});
  rows+='<tr><td colspan="2" style="'+td+'text-align:right;font-weight:700;background:#eef1f5">TUMAN BO\'YICHA JAMI:</td>';F.forEach(function(k){rows+=num(T0[k],k,true,'#eef1f5');});rows+='<td style="'+td+'text-align:center;font-weight:700;background:#eef1f5">'+pct(T0)+'</td></tr>';
  var H={j:'Daftar<br>bo\'yicha',g:'GPS<br>bo\'yicha',df:'Tasdiqlan-<br>magan',ok:'Asosli<br>tasdiqlangan',del:'Daftardan<br>o\'chirilgan',no:'Javob<br>berilmagan',ns:'So\'rov<br>yuborilmagan'};
  var thead='<th style="'+th+'">№</th><th style="'+th+'">Davlat raqami</th>';F.forEach(function(k){thead+='<th style="'+th+'">'+H[k]+'</th>';});thead+='<th style="'+th+'">Javob berilgan<br>ulushi</th>';
  top.sort(function(a,b){return b.df-a.df;});
  var oy=OY[M.m-1],pr=M.y+' yil 1–'+M.days+' '+oy;
  var x1=top.length?('Eng ko\'p tasdiqlanmagan qatnov '+top.slice(0,2).map(function(t){return B('«'+E(t.dx)+'»')+' ('+t.df+' ta)';}).join(' va ')+' '+(top.length>1?'DXSHlarida':'DXSHida')+' qayd etildi.'):'';
  var body=M.cars.length
   ?('<div style="font-size:18.5px;line-height:1.55;text-align:justify;text-indent:48px;margin-bottom:16px">'+pr+' kunlari kunlik hisob daftari GPS monitoring tizimi maʼlumotlari bilan solishtirilganda, '+B(T0.df+' ta qatnov')+' GPS maʼlumotlarida tasdiqlanmadi. Ulardan '+B(T0.ok+' tasi asosli deb tasdiqlandi')+', '+B(T0.del+' tasi daftardan o\'chirildi')+', '+B(T0.no+' tasi bo\'yicha javob berilmadi')+(T0.ns?', '+B(T0.ns+' tasi bo\'yicha maʼlumotnoma yuborilmagan'):'')+':</div>'
     +'<table style="width:100%;border-collapse:collapse"><thead><tr>'+thead+'</tr></thead><tbody>'+rows+'</tbody></table>'
     +'<div style="font-size:14.5px;line-height:1.4;margin:8px 0 22px;color:#333"><i style="color:#333">Izoh: jadvalda oy davomida tasdiqlanmagan qatnovi bo\'lgan texnikalar ko\'rsatildi. «Asosli tasdiqlangan» — poligon bosh mutaxassisi sababini yozib tasdiqlagan qatnov (masalan, o\'sha kuni GPS ishlamagan, mashina kirgan). «Javob berilmagan» — maʼlumotnoma yuborilgan, lekin javob belgilanmagan qatnov.</i></div>'
     +'<div style="font-size:19px;font-weight:700;margin-bottom:8px">Xulosa:</div><table style="width:100%;border-collapse:collapse;font-size:18.5px;line-height:1.5">'
     +(x1?'<tr><td style="vertical-align:top;padding:0 10px 8px 0;font-weight:700;width:28px">1.</td><td style="padding:0 0 8px;text-align:justify">'+x1+'</td></tr>':'')
     +'<tr><td style="vertical-align:top;padding:0 10px 8px 0;font-weight:700;width:28px">'+(x1?2:1)+'.</td><td style="padding:0 0 8px;text-align:justify">Javob berilmagan '+B(T0.no+' ta qatnov')+' bo\'yicha poligon bosh mutaxassisi tomonidan maʼlumot taqdim etilmagan.</td></tr></table>')
   :'<div style="font-size:18.5px;line-height:1.55;text-align:justify;text-indent:48px;margin:10px 0 16px">'+pr+' kunlari kunlik hisob daftari GPS monitoring tizimi maʼlumotlari bilan solishtirilganda, GPS maʼlumotlarida tasdiqlanmagan qatnov aniqlanmadi.</div>';
  return '<div style="width:1240px;box-sizing:border-box;background:#fff;padding:56px 70px 50px;'+SF+'color:#111;-webkit-font-smoothing:antialiased">'
   +t.head(M.label,'',now,(document.querySelector('.letterhead img')||{}).src||'',boss())
   +'<div style="text-align:center;margin:30px 0 6px;font-size:26px;font-weight:700;letter-spacing:6px">MAʼLUMOTNOMA</div>'
   +'<div style="text-align:center;font-size:19px;font-weight:700;line-height:1.35;margin-bottom:20px">'+E(M.label)+' chiqindi poligonida '+M.y+' yil '+oy+' oyida GPS monitoring<br>tizimida tasdiqlanmagan qatnovlar to\'g\'risida (DXSH va texnika kesimida)</div>'
   +body
   +'<div style="margin-top:34px;border-top:1px solid #9ca3af;padding-top:8px;font-size:13px;color:#555;display:flex;justify-content:space-between"><span>«Poligon nazorati» dasturida GPS monitoring maʼlumotlari asosida shakllantirildi.</span><span>'+ddmm(isoLocal(now))+' '+p2(now.getHours())+':'+p2(now.getMinutes())+'</span></div></div>';
}

/* ---------- HUJJATNI KO'RSATISH: PNG / PDF / chop etish ---------- */
function css(){
  if($('tqjCss'))return;var c=document.createElement('style');c.id='tqjCss';
  c.textContent='.tqj-ov{position:fixed!important;inset:0!important;z-index:2147483000!important;background:rgba(2,6,23,.88)!important;overflow:auto!important;padding:0 16px 30px!important;margin:0!important;font-family:system-ui,"Segoe UI",Arial,sans-serif!important}'
   +'.tqj-ov .tqj-bar{position:sticky;top:0;z-index:2;display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 -16px 16px;padding:12px max(16px,calc(50% - 560px));background:rgba(2,6,23,.97)!important;border-bottom:1px solid #1e293b!important}'
   +'.tqj-ov .tqj-t{margin-right:auto;color:#e2e8f0!important;font-weight:800;font-size:15px}'
   +'.tqj-ov .tqj-b{border:0!important;border-radius:999px!important;padding:9px 16px!important;font-weight:800!important;font-size:14px!important;cursor:pointer;background:#fff!important;color:#0f172a!important}'
   +'.tqj-ov .tqj-b.p{background:#16a34a!important;color:#fff!important}.tqj-ov .tqj-b.r{background:#b91c1c!important;color:#fff!important}.tqj-ov .tqj-b:disabled{opacity:.5}'
   +'.tqj-ov .tqj-img{display:block;max-width:1240px;cursor:zoom-in;width:100%;margin:0 auto;background:#fff!important;border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.45)}'
   +'.tqj-ov .tqj-pan{max-width:1000px;margin:0 auto;background:#f8fafc!important;color:#0f172a!important;border-radius:14px;padding:18px!important;text-align:left}'
   +'.tqj-ov .tqj-pan *{color:inherit}.tqj-ov .tqj-sub{color:#475569!important;font-size:14px;margin:2px 0 12px}'
   +'.tqj-ov .tqj-car{background:#fff!important;border:1px solid #e2e8f0!important;border-radius:12px;padding:12px 14px!important;margin:0 0 10px}'
   +'.tqj-ov .tqj-pl{font-weight:800;font-size:17px;color:#0f172a!important}.tqj-ov .tqj-pl small{font-weight:600;color:#64748b!important;font-size:13.5px}'
   +'.tqj-ov .tqj-it{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:8px}.tqj-ov .tqj-n{font-weight:700;font-size:13.5px;min-width:92px;color:#334155!important}'
   +'.tqj-ov .tqj-c{border:1px solid #e2e8f0!important;border-radius:999px!important;padding:6px 11px!important;font-weight:700!important;font-size:13px!important;cursor:pointer;background:#f1f5f9!important;color:#64748b!important}'
   +'.tqj-ov .tqj-c.on.ok{background:#dcfce7!important;color:#166534!important;border-color:#86efac!important}.tqj-ov .tqj-c.on.del{background:#dbeafe!important;color:#1e3a8a!important;border-color:#93c5fd!important}.tqj-ov .tqj-c.on.no{background:#fee2e2!important;color:#9b1c1c!important;border-color:#fca5a5!important}'
   +'.tqj-ov .tqj-w{flex:1 1 260px;min-width:200px;border:1px solid #cbd5e1!important;border-radius:9px!important;padding:7px 10px!important;font-size:14px!important;background:#fff!important;color:#0f172a!important}'
   +'.tqj-ov .tqj-sum{margin:12px 0 0;padding:12px 14px;border-radius:12px;font-size:15px;background:#fff7ed!important;border:1px solid #fed7aa!important}.tqj-ov .tqj-sum.done{background:#f0fdf4!important;border-color:#bbf7d0!important}.tqj-ov .tqj-sum.none{background:#fef2f2!important;border-color:#fecaca!important}'
   +'.tqj-ov select,.tqj-ov input{color:#0f172a!important;background:#fff!important}.tqj-ov .tqj-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 12px}';
  document.head.appendChild(c);
}
function overlay(title,bar){css();var w=document.createElement('div');w.className='tqj-ov';w.id='tqjOv';
  w.innerHTML='<div class="tqj-bar"><span class="tqj-t">'+title+'</span>'+bar+'<button type="button" class="tqj-b" data-x="1">✕ Yopish</button></div><div class="tqj-body"></div>';
  var old=$('tqjOv');if(old)old.remove();document.body.appendChild(w);var ov=document.body.style.overflow;document.body.style.overflow='hidden';
  var esc=function(e){if(e.key==='Escape')close();};
  var close=function(){w.remove();document.body.style.overflow=ov;document.removeEventListener('keydown',esc);if(w._urls)w._urls.forEach(function(u){URL.revokeObjectURL(u);});};
  document.addEventListener('keydown',esc);w.querySelector('[data-x]').onclick=close;w._close=close;return w;}
function dl(blob,name){var u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},4000);}
function loadImg(blob){return new Promise(function(res,rej){var u=URL.createObjectURL(blob),im=new Image();im.onload=function(){res(im);};im.onerror=rej;im.src=u;});}
async function toPdf(blob,q){
  var im=await loadImg(blob),W=im.naturalWidth,H=im.naturalHeight,PH=Math.round(W*1.4142),pages=[];
  for(var y=0;y<H;y+=PH){var c=document.createElement('canvas');c.width=W;c.height=PH;var g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,W,PH);g.drawImage(im,0,y,W,Math.min(PH,H-y),0,0,W,Math.min(PH,H-y));
    var jb=await new Promise(function(r){c.toBlob(r,'image/jpeg',q||0.95);});pages.push({jpg:new Uint8Array(await jb.arrayBuffer()),w:W,h:PH,land:false});}
  return new Blob([window.__pgPdf(pages)],{type:'application/pdf'});
}
function printBlob(blob){var u=URL.createObjectURL(blob),f=document.createElement('iframe');f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';document.body.appendChild(f);
  var d=f.contentWindow.document;d.open();d.write('<html><head><style>@page{size:A4;margin:8mm}body{margin:0}img{width:100%;display:block}</style></head><body><img src="'+u+'"></body></html>');d.close();
  var im=d.querySelector('img');im.onload=function(){setTimeout(function(){try{f.contentWindow.focus();f.contentWindow.print();}catch(e){}setTimeout(function(){f.remove();URL.revokeObjectURL(u);},60000);},200);};}
/* v8.22.6: chop etish — rasm emas, haqiqiy matn (vektor): har qanday kattalikda tiniq; «PDF sifatida saqlash» ham vektor bo'ladi */
function printHtml(html,title){var f=document.createElement('iframe');f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';document.body.appendChild(f);
  var d=f.contentWindow.document;d.open();d.write('<html><head><meta charset="utf-8"><title>'+E(title||'')+'</title><style>@page{size:A4;margin:9mm}html,body{margin:0;background:#fff}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}.pg{width:1240px;zoom:0.58}tr,td,th{page-break-inside:avoid;break-inside:avoid}</style></head><body><div class="pg">'+html+'</div></body></html>');d.close();
  var go=function(){setTimeout(function(){try{f.contentWindow.focus();f.contentWindow.print();}catch(e){}setTimeout(function(){f.remove();},60000);},250);};
  try{if(d.fonts&&d.fonts.ready)d.fonts.ready.then(go);else go();}catch(e){go();}}
async function showDoc(title,html,name,send){
  st('⏳ Hujjat tayyorlanmoqda…');
  if(window.__pgCyrHtmlAs)html=window.__pgCyrHtmlAs(html,T().lang());
  var SH=!!(send&&send.sharp),img=await T().tgImg(html,1240,SH?'x3':'hi'),u=URL.createObjectURL(img.blob);
  var w=overlay(E(title),'<button type="button" class="tqj-b p" data-a="png">⬇ PNG</button><button type="button" class="tqj-b" data-a="pdf">📄 PDF</button><button type="button" class="tqj-b" data-a="print">🖨 Chop etish</button>'+(send?'<button type="button" class="tqj-b p" data-a="tg">📨 Xodimlarga yuborish (Telegram)</button>':''));
  w._urls=[u];w.querySelector('.tqj-body').innerHTML='<img class="tqj-img" src="'+u+'">';try{window.__pgZoomable(w.querySelector('.tqj-img'));w.querySelector('.tqj-body').style.overflowX='auto';}catch(e){}
  w.querySelector('[data-a=png]').onclick=function(){dl(img.blob,name+'.png');};
  w.querySelector('[data-a=pdf]').onclick=async function(){this.disabled=true;try{dl(await toPdf(img.blob,SH?1:0),name+'.pdf');}catch(e){alert('PDF tayyorlanmadi: '+(e.message||e));}this.disabled=false;};
  w.querySelector('[data-a=print]').onclick=function(){if(SH)printHtml(html,name);else printBlob(img.blob);};
  if(send){var tb=w.querySelector('[data-a=tg]');if(send.btn)tb.textContent=send.btn;tb.onclick=async function(){if(!confirm(send.ask||'Javob natijasi xodimlar Telegram guruhiga yuborilsinmi?'))return;tb.disabled=true;tb.textContent='⏳ Yuborilmoqda…';
    try{if(send.parts){for(var pi=0;pi<send.parts.length;pi++){var q=send.parts[pi],qh=q.html;if(window.__pgCyrHtmlAs)qh=window.__pgCyrHtmlAs(qh,T().lang());if(pi)await new Promise(function(z){setTimeout(z,1500);});
        window.__tgRoute=q.route;tb.textContent='⏳ Yuborilmoqda… '+(pi+1)+'/'+send.parts.length;await T().postDoc(qh,1240,q.name+'.png',q.cap,send.c2);}window.__tgRoute=null;}
      else{window.__tgRoute=send.route||null;await T().postDoc(html,1240,name+'.png',send.cap,send.c2,false,SH);window.__tgRoute=null;}tb.textContent='✅ Yuborildi';st(send.okMsg||'✅ Javob natijasi Telegramga yuborildi.');}catch(e){tb.disabled=false;tb.textContent=send.btn||'📨 Xodimlarga yuborish (Telegram)';alert('Yuborilmadi: '+(e.message||e));}};}
  st('');return w;
}
window.__pgTqShowDoc=showDoc;window.__pgTqBoss=function(){return boss();};   /* v8.22: daftar topshirilmagan bildirgisi uchun */
window.__pgTqBild=function(k){var S=stateOf(k);if(!S)return;if(!S.c.no){alert('Bu maʼlumotnoma bo\'yicha barcha qatnovlarga javob berilgan — bildirgi kerak emas.');return;}if(!S.D.bno&&T().noTake){S.D.bno=T().noTake();save();}
  return showDoc('📝 Rahbar uchun bildirgi — '+(S.D.lb||distName(S.D.id)),bildirgiHTML(S),'bildirgi_'+S.D.id+'_'+S.D.d);};


/* ---------- v8.18.6: XODIMLARGA JAVOB NATIJASI (poligon bosh mutaxassisiga) ----------
   Har bir qatnov bo'yicha «Javob holati» oynasida AYNAN belgilangan natija va yozilgan sabab asosida. */
var JL={ok:'Asosli tasdiqlandi',del:'Daftardan o\'chirildi',no:'Javob berilmadi'};
function javobHTML(S){
  var t=T(),D=S.D,now=new Date(),lb=D.lb||distName(D.id),SF="font-family:'Times New Roman',Times,'Liberation Serif','DejaVu Serif',serif;";
  var b='border:1px solid #1f2937;',td=b+'padding:7px 8px;vertical-align:middle;font-size:17px;color:#111;',th=b+'padding:8px 6px;font-size:15px;font-weight:700;text-align:center;background:#eef1f5;color:#111;line-height:1.25;';
  var B=function(x){return '<b style="color:#111">'+x+'</b>';},C={ok:'#166534',del:'#1e3a8a',no:'#9b1c1c'};
  var sent=dt(D.at),ref=(D.no?E(D.no)+'-son ':'')+'maʼlumotnoma',rows='',n=0,c=S.c;
  S.cars.forEach(function(x){x.ss.forEach(function(q,i){n++;var st=q.s==='ok'||q.s==='del'?q.s:'no';
    var why=q.w?E(q.w):(st==='ok'?'Texnika poligonga haqiqatan kirgani tasdiqlandi':st==='del'?'Yozuv kunlik hisob daftaridan o\'chirilgan':'—');
    rows+='<tr><td style="'+td+'text-align:center">'+n+'</td><td style="'+td+'font-weight:700;white-space:nowrap">'+E(x.c.p)+'</td><td style="'+td+'font-size:16px">'+E(cleanDx(x.c.dx)||'—')+'</td>'
      +'<td style="'+td+'text-align:center">'+(i+1)+'-qatnov</td><td style="'+td+'font-weight:700;color:'+C[st]+'">'+JL[st]+'</td><td style="'+td+'font-size:16px">'+why+'</td></tr>';});});
  var li=function(k,x){return '<tr><td style="vertical-align:top;padding:0 10px 8px 0;font-weight:700;width:28px">'+k+'.</td><td style="padding:0 0 8px;text-align:justify">'+x+'</td></tr>';},L='',k=0;
  if(c.ok)L+=li(++k,'Asosli deb topilgan '+B(c.ok+' ta qatnov tasdiqlandi')+' va hisobga olindi (sabablari jadvalda keltirilgan).');
  if(c.del)L+=li(++k,B(c.del+' ta qatnov')+' kunlik hisob daftaridan '+B('o\'chirildi')+'.');
  if(c.no)L+=li(++k,B(c.no+' ta qatnov')+' bo\'yicha '+B('javob berilmadi')+'. Ushbu qatnovlar bo\'yicha rahbar nomiga '+B('bildirgi kiritiladi')+'.');
  else L+=li(++k,'Topshiriq '+B('to\'liq bajarildi')+'.');
  return '<div style="width:1240px;box-sizing:border-box;background:#fff;padding:56px 78px 50px;'+SF+'color:#111;-webkit-font-smoothing:antialiased">'
   +t.head(lb,'',now,(document.querySelector('.letterhead img')||{}).src||'',null,D.jno)
   +'<div style="text-align:center;margin:30px 0 6px;font-size:26px;font-weight:700;letter-spacing:6px">MAʼLUMOTNOMA</div>'
   +'<div style="text-align:center;font-size:19px;font-weight:700;line-height:1.35;margin-bottom:20px;color:#b91c1c">GPS monitoring tizimida tasdiqlanmagan qatnovlar bo\'yicha<br>taqdim etilgan javob natijalari to\'g\'risida</div>'
   +'<div style="font-size:18.5px;line-height:1.6;text-align:justify;text-indent:48px">Sizga '+B(sent.date+' yildagi '+ref)+' bilan yuborilgan '+ddmm(D.d)+' kungi kunlik hisob daftarida GPS monitoring tizimida tasdiqlanmagan '+B(S.cars.length+' ta texnikaning '+c.n+' ta qatnovi')+' bo\'yicha siz tomoningizdan taqdim etilgan maʼlumotlarga asosan quyidagilar qayd etildi:</div>'
   +'<table style="width:100%;border-collapse:collapse;margin-top:16px"><colgroup><col style="width:5%"><col style="width:14%"><col style="width:19%"><col style="width:10%"><col style="width:23%"><col style="width:29%"></colgroup>'
   +'<thead><tr><th style="'+th+'">№</th><th style="'+th+'">Davlat raqami</th><th style="'+th+'">DXSH</th><th style="'+th+'">Qatnov</th><th style="'+th+'">Natija</th><th style="'+th+'">Sabab (asos)</th></tr></thead><tbody>'+rows
   +'<tr><td colspan="4" style="'+td+'text-align:right;font-weight:700;background:#f6f7f9">JAMI: '+c.n+' ta qatnov</td><td colspan="2" style="'+td+'background:#f6f7f9;font-weight:700">tasdiqlandi — '+c.ok+(c.del?', o\'chirildi — '+c.del:'')+(c.no?', javob berilmadi — '+c.no:'')+'</td></tr></tbody></table>'
   +'<div style="font-size:19px;font-weight:700;margin:22px 0 10px">Natija:</div>'
   +'<table style="width:100%;border-collapse:collapse;font-size:18.5px;line-height:1.5">'+L+'</table>'
   +'<div style="margin-top:34px;border-top:1px solid #9ca3af;padding-top:8px;font-size:13px;color:#555;display:flex;justify-content:space-between"><span>Maʼlumotnoma «Poligon nazorati» dasturida «Javob holati» bo\'yicha shakllantirildi.</span><span>'+ddmm(isoLocal(now))+' '+p2(now.getHours())+':'+p2(now.getMinutes())+'</span></div></div>';
}
function javobCap(S){var D=S.D,c=S.c,HR='━━━━━━━━━━━━━━━━━━';
  return '📋 <b>JAVOB NATIJASI</b>\n'+HR+'\n📍 <b>'+E(D.lb||distName(D.id))+'</b>\n📅 Daftar: <b>'+ddmm(D.d)+'</b>'+(D.no?' · Maʼlumotnoma № '+E(D.no):'')+'\n\n'
   +(c.ok?'✅ Asosli tasdiqlandi: <b>'+c.ok+' ta</b>\n':'')+(c.del?'🗑 Daftardan o\'chirildi: <b>'+c.del+' ta</b>\n':'')+(c.no?'⏳ Javob berilmadi: <b>'+c.no+' ta</b>\n':'')
   +HR+'\n'+(c.no?'⚠️ Javob berilmagan qatnovlar bo\'yicha rahbar nomiga <b>bildirgi kiritiladi</b>.':'✅ Topshiriq <b>to\'liq bajarildi</b>.');}
window.__pgTqJavob=function(k){var S=stateOf(k);if(!S)return;if(!S.D.jno&&T().noTake){S.D.jno=T().noTake();save();}
  var L=T().lang(),cap=javobCap(S),c2='📎 Aniq nusxa (fayl): ochib kattalashtiring yoki chop eting.';if(window.__pgCyrHtmlAs){cap=window.__pgCyrHtmlAs(cap,L);c2=window.__pgCyrHtmlAs(c2,L);}
  var name='javob_natijasi_'+S.D.id+'_'+S.D.d;
  var send={cap:cap,c2:c2,route:{dist:S.D.id,dx:''}};
  /* v8.19: tuman guruhi DXSH mavzulari bilan — javob natijasi har DXSH uchun alohida, o'z mavzusiga (General ga tushmaydi) */
  if(window.__pgTgGrpOn&&window.__pgTgGrpOn(S.D.id)){var by={},ord=[];S.cars.forEach(function(x){var d=cleanDx(x.c.dx);if(!by[d]){by[d]=[];ord.push(d);}by[d].push(x);});
    send.parts=ord.map(function(d,i){var all=[];by[d].forEach(function(x){all=all.concat(x.ss);});var cc=count(all);cc.status=cc.no===0?'done':((cc.ok+cc.del)>0?'part':'none');
      var D2=Object.assign({},S.D,{jno:S.D.jno?(ord.length>1?S.D.jno+'/'+(i+1):S.D.jno):S.D.jno}),S2={k:S.k,D:D2,cars:by[d],c:cc,past:S.past},cp=(d?'🏢 <b>'+E(d)+'</b>\n':'')+javobCap(S2);
      if(window.__pgCyrHtmlAs)cp=window.__pgCyrHtmlAs(cp,L);
      return {route:{dist:S.D.id,dx:d},html:javobHTML(S2),cap:cp,name:name+(d?'_'+String(d).replace(/[^\w\u0400-\u04FF]+/g,'_').slice(0,30):'')};});}
  return showDoc('📨 Xodimlarga javob natijasi — '+(S.D.lb||distName(S.D.id)),javobHTML(S),name,send);};

/* ---------- JAVOB HOLATI PANELI ---------- */
function list(){var D=docs();return Object.keys(D).sort(function(a,b){return D[a].d!==D[b].d?(D[a].d<D[b].d?1:-1):(D[b].at-D[a].at);});}
function panel(k0){
  prune();var ks=list();
  if(!ks.length){st('Hali «GPS tasdiqlamagan qatnovlar» maʼlumotnomasi yuborilmagan (v8.17 dan boshlab yuborilganlari shu yerda chiqadi).');return;}
  var pick=k0&&docs()[k0]?k0:null;if(!pick){var want=T().rDate()+'|'+CUR.sDist;pick=docs()[want]?want:ks[0];}
  var w=overlay('📋 Javob holati: GPS tasdiqlamagan qatnovlar','<button type="button" class="tqj-b p" data-a="jav">📨 Xodimlarga javob natijasi</button><button type="button" class="tqj-b r" data-a="bild">📝 Rahbar uchun bildirgi</button>');
  var body=w.querySelector('.tqj-body');
  function opt(k){var D=docs()[k],S=stateOf(k);return '<option value="'+E(k)+'"'+(k===pick?' selected':'')+'>'+ddmm(D.d)+' · '+E(D.lb||distName(D.id))+' · '+S.c.n+' ta · '+(S.past?STL[S.c.status]:'muddat '+dt(D.dl).date+' '+dt(D.dl).time)+'</option>';}
  function draw(){
    var S=stateOf(pick),D=S.D,A=answers()[pick]=answers()[pick]||{},h='';
    h+='<div class="tqj-row"><select id="tqjSel" style="flex:1 1 380px;padding:8px;border-radius:9px;border:1px solid #cbd5e1">'+ks.map(opt).join('')+'</select>'
      +(D.no?'<span style="font-weight:700;font-size:14px;white-space:nowrap">Maʼlumotnoma № '+E(D.no)+'</span>':'')+'</div>';
    h+='<div style="font-size:20px;font-weight:800">'+E(D.lb||distName(D.id))+' — '+ddmm(D.d)+' kungi daftar</div>'
      +'<div class="tqj-sub">Maʼlumotnoma '+dt(D.at).date+' da yuborilgan · javob muddati '+dt(D.dl).date+' soat '+dt(D.dl).time+(S.past?' (o\'tgan)':'')+'. Daftardan o\'chirilgan yozuvlar avtomatik «o\'chirildi» deb belgilanadi.</div>';
    S.cars.forEach(function(x){
      h+='<div class="tqj-car"><div class="tqj-pl">'+E(x.c.p)+' <small>· '+E(cleanDx(x.c.dx)||'DXSH ko\'rsatilmagan')+' · daftar '+x.c.j+', GPS '+x.c.g+'</small></div>';
      x.ss.forEach(function(s,i){var on=function(v){return s.s===v?' on '+v:' '+v;};
        h+='<div class="tqj-it" data-p="'+E(x.c.p)+'" data-i="'+i+'"><span class="tqj-n">'+(i+1)+'-noaniq'+(s.au?' (avto)':'')+'</span>'
          +'<button type="button" class="tqj-c'+on('ok')+'" data-s="ok">✅ Asosli tasdiqlandi</button>'
          +'<button type="button" class="tqj-c'+on('del')+'" data-s="del">🗑 Daftardan o\'chirildi</button>'
          +'<button type="button" class="tqj-c'+on('no')+'" data-s="no">⏳ Javob berilmadi</button>'
          +'<input class="tqj-w" placeholder="Sababi (asosli bo\'lsa yozing): masalan, o\'sha kuni GPS ishlamagan, mashina kirgan" value="'+E(s.w)+'"></div>';});
      h+='</div>';});
    var c=S.c,cls=c.status;
    h+='<div class="tqj-sum '+cls+'"><b>Holat: '+(S.past||c.no===0?STL[c.status]:'javob kutilmoqda')+'</b> — '+c.n+' tadan '+c.ok+' asosli, '+c.del+' o\'chirildi, '+c.no+' javobsiz</div>';
    body.innerHTML='<div class="tqj-pan">'+h+'</div>';
    $('tqjSel').onchange=function(){pick=this.value;draw();};
    body.querySelectorAll('.tqj-it').forEach(function(it){var p=it.getAttribute('data-p'),i=+it.getAttribute('data-i');
      var arr=function(){var a=A[p]=A[p]||[];while(a.length<=i)a.push(null);a[i]=a[i]||{s:'',w:''};return a;};
      it.querySelectorAll('.tqj-c').forEach(function(b){b.onclick=function(){var a=arr(),v=b.getAttribute('data-s');a[i].s=(a[i].s===v?'':v);a[i].at=Date.now();save();draw();};});
      it.querySelector('.tqj-w').onchange=function(){var a=arr();a[i].w=this.value.slice(0,300);if(a[i].w&&!a[i].s)a[i].s='ok';save();draw();};});
  }
  draw();
  w.querySelector('[data-a=bild]').onclick=function(){window.__pgTqBild(pick);};w.querySelector('[data-a=jav]').onclick=function(){window.__pgTqJavob(pick);};
}
window.__pgTqPanel=panel;

/* ---------- MUDDAT ESLATMASI (bot chatiga, /notify) ---------- */
var busy=false,lastTry=0;
function reminderText(list){
  var g={done:[],part:[],none:[]};
  list.forEach(function(S){var lb=E(S.D.lb||distName(S.D.id))+' ('+ddmm(S.D.d)+')',c=S.c;
    g[c.status].push('• '+lb+' — '+(c.status==='done'?c.n+'/'+c.n+' ('+c.ok+' asosli, '+c.del+' o\'chirildi)':c.status==='part'?c.n+' tadan '+c.no+' tasiga javob yo\'q':c.n+' ta qatnov, javob berilmadi'));});
  var dls={};list.forEach(function(S){var x=dt(S.D.dl);dls[x.date+' soat '+x.time]=1;});
  var HR='━━━━━━━━━━━━━━━━━━',t='⏰ <b>MUDDAT TUGADI</b>\n<b>GPS tasdiqlamagan qatnovlar — javoblar holati</b>\n'+HR+'\n⏳ Muddat: <b>'+Object.keys(dls).join(', ')+'</b>\n';
  if(g.done.length)t+='\n✅ <b>Bajardi:</b>\n'+g.done.join('\n')+'\n';
  if(g.part.length)t+='\n🟡 <b>Qisman bajardi:</b>\n'+g.part.join('\n')+'\n';
  if(g.none.length)t+='\n🔴 <b>Bajarmadi (eʼtiborsiz qoldirdi):</b>\n'+g.none.join('\n')+'\n';
  if(g.part.length||g.none.length)t+=HR+'\n📝 Bildirgi: dasturda Solishtirish → Telegram → «📋 Javob holati» → «Rahbar uchun bildirgi».';
  return t;
}
async function remindTick(force){
  try{
    if(typeof DB==='undefined'||!DB.meta||!DB.meta.tqDocs)return;
    if(window.__pgRole&&window.__pgRole!=='owner')return;
    if(!window.__fbToken||busy)return;
    var now=Date.now(),D=docs(),due=Object.keys(D).filter(function(k){var x=D[k];return x.dl<=now&&!x.rem&&!x.srv&&now-x.dl<4*864e5;});
    if(!due.length)return;if(!force&&now-lastTry<10*60e3)return;
    busy=true;lastTry=now;
    var L=due.map(stateOf).filter(Boolean),text=reminderText(L);
    if(window.__pgCyrHtmlAs)text=window.__pgCyrHtmlAs(text,T().lang());
    var url=((DB.meta||{}).tgUrl||'https://direksiyapoligonbot.rumaysoyim.workers.dev').trim().replace(/\/$/,''),tok=await window.__fbToken();
    var r=await fetch(url+'/notify',{method:'POST',headers:{Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:JSON.stringify({text:text.slice(0,3500)})}),j={};try{j=await r.json();}catch(e){}
    if(r.ok&&j.ok){due.forEach(function(k){D[k].rem=now;});save();}
  }catch(e){}finally{busy=false;}
}
window.__pgTqRemind=remindTick;window.__pgTqReminderText=function(ks){return reminderText(ks.map(stateOf).filter(Boolean));};

/* ---------- UI ---------- */
function monthDefault(){var d=new Date();if(d.getDate()<=3)d.setMonth(d.getMonth()-1);return d.getFullYear()+'-'+p2(d.getMonth()+1);}
function ui(){
  var box=$('tqBox');if(!box||$('tqjRow'))return;
  var row=document.createElement('div');row.id='tqjRow';row.className='row';row.style.cssText='gap:10px;align-items:center;margin:8px 0;flex-wrap:wrap;border-top:1px dashed #fdba74;padding-top:8px';
  row.innerHTML='<button class="btn ghost" id="tqjPan">📋 Javob holati</button>'
   +'<label>Oy:</label><input type="month" id="tqjMon" style="width:150px"><button class="btn ghost" id="tqjMonB">📊 Oylik hisobot (tanlangan tuman, DXSH kesimi)</button>'
   +'<span class="hint" style="display:inline">Muddat o\'tgach bot chatiga «bajardi / qisman / bajarmadi» eslatmasi boradi (dastur ochiq bo\'lsa).</span>';
  var stEl=$('tqStatus');box.insertBefore(row,stEl||null);
  $('tqjMon').value=monthDefault();
  $('tqjPan').onclick=function(){panel();};
  $('tqjMonB').onclick=async function(){
    var id=CUR.sDist,ym=$('tqjMon').value;if(!id||id==='all'){st('Avval yuqoridagi «Tuman bo\'yicha filtr» dan tumanni tanlang.');return;}
    if(!/^\d{4}-\d{2}$/.test(ym)){st('Oyni tanlang.');return;}
    var b=this;b.disabled=true;st('⏳ Oylik hisobot hisoblanmoqda…');
    try{await new Promise(function(r){setTimeout(r,30);});var M=monthData(id,ym);await showDoc('📊 Oylik hisobot — '+distName(id)+', '+OY[M.m-1]+' '+M.y,monthHTML(M),'oylik_gps_tasdiqlamagan_'+id+'_'+ym);}
    catch(e){st('❌ Hisobot tayyorlanmadi: '+(e.message||e));}finally{b.disabled=false;}
  };
}
var tries=0,iv=setInterval(function(){try{if(window.__pgTq&&$('tqBox')){ui();if($('tqjRow'))clearInterval(iv);}}catch(e){}if(++tries>600)clearInterval(iv);},500);
setTimeout(function(){remindTick(true);},25000);setInterval(function(){remindTick(false);},60000);
window.__pgTqJ={state:stateOf,bild:bildirgiHTML,javob:javobHTML,javobCap:javobCap,month:monthData,monthHtml:monthHTML,panel:panel,remind:remindTick,plateStates:plateStates};
})();
