/* v8.16: XODIMLAR UCHUN «GPS TASDIQLAMAGAN QATNOVLAR» — daftarda yozilgan, lekin GPS ko'rmagan reyslar.
   «Yozilmagan qatnovlar» xabarining teskarisi: tuman → DXSH → mashina kesimida rasm + Telegram xabari.
   Har bir mashina: daftar / GPS / ortiqcha; GPS ko'rgan qatnovlar kirgan-chiqqan soati bilan, ortiqchasi «noaniq».
   Rasm: tuman bo'yicha bitta yoki har bir DXSH uchun alohida (DB.meta.tqSplit).
   Hisob soni «Solishtirish» bo'limidagi bilan bir xil (compareGlobal: daftar > GPS bo'lgan mashinalar). */
(function(){
function $(i){return document.getElementById(i);}
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function st(m){var e=$('tqStatus')||$('tgStatus');if(e)e.textContent=m;}
function tm(s){var m=String(s||'').match(/(\d{1,2})[:.](\d{2})/);return m?(+m[1]*60+ +m[2]):null;}
/* v8.18.2: poligonda bo'lgan vaqt (kirdi → chiqdi). Qayta kirishlar mergedGpsForDay da bitta qatnovga birlashgan. */
function durMin(a,b){var p=function(x){var m=String(x||'').match(/(\d{1,2})[:.](\d{2})(?:[:.](\d{2}))?/);return m?(+m[1]*60+ +m[2]+(+m[3]||0)/60):null;};var x=p(a),y=p(b);if(x==null||y==null)return null;var d=y-x;if(d<0)d+=1440;return Math.round(d);}
function durTxt(a,b){var d=durMin(a,b);if(d==null)return '';var h=Math.floor(d/60),m=d%60;return h?(h+' soat'+(m?' '+m+' daq':'')):(m?m+' daq':'1 daqiqadan kam');}
function tripLine(i,a,b,n){var d=durTxt(a,b);return '<div style="white-space:nowrap">'+(i+1)+') '+E(hh(a)||'—')+' – '+E(hh(b)||'—')+(d?' <span style="font-size:.9em">('+d+')</span>':'')+'</div>';}
function gpsNote(R,has){var g=(typeof visitGapMinutes==='function')?visitGapMinutes():15,nm=false;try{nm=noMergeSet().has(R.id);}catch(e){}
  return nm?'':' Qavs ichida — mashina poligonda bo\'lgan vaqt (kirishdan chiqishgacha).';}
function hh(s){var m=String(s||'').match(/(\d{1,2})[:.](\d{2})/);return m?(('0'+m[1]).slice(-2)+':'+m[2]):'';}
function dlCfg(){var m=(typeof DB!=='undefined'&&DB.meta)||{};var t=String(m.tqDlTime||'18:00');if(!/^\d{1,2}:\d{2}$/.test(t))t='18:00';var d=+(m.tqDlDay||0);if(!(d>=0&&d<=7))d=0;return {t:t,d:d};}
function sendMode(){var m=(typeof DB!=='undefined'&&DB.meta)||{};return m.tqSendMode==='doc'||m.tqSendMode==='photo'?m.tqSendMode:'both';}
/* v8.18.1: rasmiy hujjat Telegram'ga: «rasm» (chatning o'zida ko'rinadi) + «aniq fayl» (PNG, 3x — kattalashtirib o'qish va chop etish uchun).
   Telegram rasmni siqib yuboradi, shuning uchun aniq nusxa alohida fayl sifatida ketadi. */
async function postDoc(html,w,name,cap,cap2,plain,sharp){
  var M=sendMode();
  if(M!=='doc'){var p=await tgImg(plain?html:crisp(html),w,2);p.doc=false;p.name=name;await window.__tgPost(p,cap);}
  if(M!=='photo'){if(M==='both')await new Promise(function(z){setTimeout(z,1200);});var d=await tgImg(html,w,plain?'hiz':(sharp?'x3':'hi'));d.doc=true;d.name=name;await window.__tgPost(d,M==='both'?(cap2||'📎 Aniq nusxa (fayl): ochib kattalashtiring yoki chop eting.'):cap);}
}
/* ko'rib chiqishda rasm ustiga bosilsa — haqiqiy kattalikda (tiniq), yana bosilsa — sahifaga sig'adigan */
function zoomable(im){if(!im||im._zm)return;im._zm=1;im.title='Kattalashtirish uchun bosing';im.addEventListener('click',function(){var z=im.getAttribute('data-z')==='1';
  if(z){im.removeAttribute('data-z');im.style.width='';im.style.maxWidth='';im.style.cursor='zoom-in';}
  else{im.setAttribute('data-z','1');var nw=im.naturalWidth/(window.devicePixelRatio||1);im.style.width=Math.max(nw,1600)+'px';im.style.maxWidth='none';im.style.cursor='zoom-out';}});}
window.__pgZoomable=zoomable;
function design(){var m=(typeof DB!=='undefined'&&DB.meta)||{};return m.tqDesign==='zamonaviy'?'zamonaviy':'rasmiy';}
function dlMs(){var c=dlCfg(),d=new Date(Date.now()+c.d*864e5),a=c.t.split(':');d.setHours(+a[0],+a[1],0,0);return d.getTime();}
function dlText(){var c=dlCfg(),day=isoLocal(new Date(Date.now()+c.d*864e5));return {date:ddmm(day),time:c.t,rel:c.d===0?'bugun':c.d===1?'ertaga':c.d+' kundan keyin'};}

/* ---------- TAHLIL ----------
   Daftarda aniq kirish vaqti yozilmaydi, shuning uchun vaqt bo'yicha juftlanmaydi:
   GPS ko'rgan qatnovlar soati bilan «mos» deb ko'rsatiladi, ortiqcha daftar yozuvlari «noaniq». */
function analyze(id,date){
  var d0=CUR.date,s0=CUR.sDist;
  try{
    CUR.date=date;CUR.sDist=id;
    var merged=mergedGpsForDay(date),all=compareGlobal(merged,id);
    var inD=merged.filter(function(r){return distForGeo(r.geozone)===id;});
    var cars=[];
    all.forEach(function(r){
      if(r.status!=='warn'||!(r.jCnt>r.gCnt))return;
      try{if(isExcludedPlate(r.plate))return;}catch(e){}
      var df=r.jCnt-r.gCnt;
      var G=inD.filter(function(g){return samePlate(g.plate,r.plate);}).map(function(g){return {tin:hh(g.tin),tout:hh(g.tout),a:tm(g.tin),n:g._n||1};}).sort(function(a,b){return (a.a==null?1e4:a.a)-(b.a==null?1e4:b.a);});
      var trips=[];G.forEach(function(g){trips.push({ok:true,t:g.tin,t2:g.tout,n:g.n});});
      for(var i=0;i<df;i++)trips.push({ok:false});
      var vl='';try{vl=window.__pgVehLine?window.__pgVehLine(r.plate,false):'';}catch(e){}
      cars.push({plate:r.plate,veh:vl,dx:r.dxshName||r.mchj||'',j:r.jCnt,g:r.gCnt,df:df,trips:trips});
    });
    cars.sort(function(a,b){return (a.dx||'я').localeCompare(b.dx||'я')||b.df-a.df||a.plate.localeCompare(b.plate);});
    var tot=0;cars.forEach(function(c){tot+=c.df;});
    return {id:id,label:distName(id),date:date,cars:cars,trips:tot};
  }finally{CUR.date=d0;CUR.sDist=s0;}
}
window.__pgTasdiq=analyze;

/* ---------- RASM ----------
   R — tuman natijasi. dx berilsa: faqat shu DXSH uchun alohida rasm. */
function subR(R,dx){if(!dx)return R;var c=R.cars.filter(function(x){return (x.dx||'DXSH ko\'rsatilmagan')===dx;}),t=0;c.forEach(function(x){t+=x.df;});
  return {id:R.id,label:R.label,date:R.date,cars:c,trips:t,dx:dx};}
function dxList(R){var o=[],s={};R.cars.forEach(function(c){var k=c.dx||'DXSH ko\'rsatilmagan';if(!s[k]){s[k]=1;o.push(k);}});return o;}
function buildHTML(R){
  var logo=(document.querySelector('.letterhead img')||{}).src||'',dl=dlText();
  var groups=[],gi={};R.cars.forEach(function(c){var k=c.dx||'DXSH ko\'rsatilmagan';if(!gi[k]){gi[k]={dx:k,cars:[],t:0};groups.push(gi[k]);}gi[k].cars.push(c);gi[k].t+=c.df;});
  var F="font-family:'Segoe UI',Arial,sans-serif;";
  var tile=function(lb,v,bg,bd,c1,c2){return '<div style="width:96px;text-align:center;background:'+bg+';border:'+bd+';border-radius:14px;padding:8px 4px"><div style="font-size:12px;font-weight:800;color:'+c1+';letter-spacing:1px">'+lb+'</div><div style="font-size:32px;font-weight:900;color:'+c2+';line-height:1.1">'+v+'</div></div>';};
  var body='',n=0;
  groups.forEach(function(g){
    if(!R.dx)body+='<div style="display:flex;align-items:center;gap:12px;margin:24px 0 12px"><div style="width:8px;height:30px;border-radius:4px;background:#ea580c"></div>'
      +'<div style="font-weight:900;font-size:22px;color:#0f172a">'+E(g.dx)+'</div><div style="font-weight:700;font-size:15px;color:#475569;background:#e2e8f0;border-radius:20px;padding:4px 14px">'+g.cars.length+' ta mashina · '+g.t+' ta noaniq qatnov</div></div>';
    g.cars.forEach(function(c){
      n++;
      var trips=c.trips.map(function(t,i){
        return t.ok?'<div style="display:inline-block;vertical-align:middle;white-space:nowrap;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:12px;padding:7px 12px;margin:0 8px 8px 0">'
            +'<span style="display:inline-block;background:#059669;color:#fff;border-radius:8px;padding:2px 9px;font-weight:800;font-size:13.5px;margin-right:10px">'+(i+1)+'-qatnov ✓</span>'
            +'<span style="font-size:12.5px;font-weight:800;color:#047857;letter-spacing:.4px;margin-right:5px">KIRDI</span><span style="font-weight:900;font-size:19px;color:#064e3b;margin-right:12px">'+E(t.t||'—')+'</span>'
            +'<span style="font-size:12.5px;font-weight:800;color:#047857;letter-spacing:.4px;margin-right:5px">CHIQDI</span><span style="font-weight:900;font-size:19px;color:#064e3b">'+E(t.t2||'—')+'</span>'+(durTxt(t.t,t.t2)?'<span style="font-size:14px;font-weight:700;color:#047857;margin-left:10px">⏱ '+durTxt(t.t,t.t2)+'</span>':'')+'</div>'
          :'<div style="display:inline-block;vertical-align:middle;white-space:nowrap;background:#fff1f2;border:2px dashed #fb7185;border-radius:12px;padding:6px 12px;margin:0 8px 8px 0">'
            +'<span style="display:inline-block;background:#e11d48;color:#fff;border-radius:8px;padding:2px 9px;font-weight:800;font-size:13.5px;margin-right:10px">'+(i+1)+'-qatnov</span>'
            +'<span style="font-weight:900;font-size:16px;color:#e11d48">NOANIQ — GPS ko\'rmagan</span></div>';
      }).join('');
      body+='<div style="display:flex;align-items:center;gap:22px;background:#fff;border:1px solid #e2e8f0;border-radius:18px;padding:16px 20px;margin-bottom:12px;box-shadow:0 2px 10px rgba(15,23,42,.06)">'
        +'<div style="width:250px;flex:none"><div style="display:flex;align-items:center;gap:10px"><span style="width:30px;height:30px;border-radius:50%;background:#0f172a;color:#fff;font-weight:800;font-size:14px;display:flex;align-items:center;justify-content:center">'+n+'</span>'
        +'<span style="font-weight:900;font-size:22px;color:#0f172a;letter-spacing:.5px;border:2px solid #0f172a;border-radius:8px;padding:2px 10px;white-space:nowrap;background:#fff">'+E(c.plate)+'</span></div>'
        +(c.veh?'<div style="font-size:13.5px;color:#64748b;margin:8px 0 0 40px;white-space:nowrap">'+E(c.veh)+'</div>':'')+'</div>'
        +'<div style="display:flex;gap:8px;flex:none">'+tile('DAFTAR',c.j,'#eff6ff','1px solid #bfdbfe','#1d4ed8','#1e3a8a')+tile('GPS',c.g,'#ecfdf5','1px solid #a7f3d0','#047857','#064e3b')+tile('ORTIQCHA','+'+c.df,'#e11d48','1px solid #e11d48','#ffe4e6','#fff')+'</div>'
        +'<div style="flex:1;border-left:2px solid #f1f5f9;padding-left:20px"><div style="margin-bottom:-8px">'+trips+'</div></div>'
        +'</div>';
    });
  });
  var title=R.dx?E(R.dx):E(R.label);
  return '<div style="width:1400px;box-sizing:border-box;padding:0 0 30px;'+F+'background:#f1f5f9;color:#0f172a;-webkit-font-smoothing:antialiased">'
   +'<div style="background:#0f172a;padding:22px 40px;display:flex;align-items:center;gap:16px">'+(logo?'<img src="'+logo+'" style="width:56px;height:62px;object-fit:cover;border-radius:8px">':'')
   +'<div style="font-weight:800;font-size:15px;text-transform:uppercase;line-height:1.35;color:#fff">"Chiqindi poligonlarini boshqarish direksiyasi" davlat muassasasi<br><span style="color:#fdba74">Andijon viloyat hududiy boshqarmasi</span></div>'
   +'<div style="margin-left:auto;text-align:right;color:#cbd5e1;font-size:15px;font-weight:700">'+(R.dx?E(R.label)+' · DXSH':'Tuman bo\'yicha')+'<br><span style="color:#fff;font-size:20px;font-weight:900">'+ddmm(R.date)+'</span></div></div>'
   +'<div style="padding:24px 40px 0">'
   +'<div style="font-size:15px;font-weight:800;color:#ea580c;letter-spacing:1px;text-transform:uppercase">Daftarga ortiqcha yozilgan, GPS tasdiqlamagan qatnovlar</div>'
   +'<div style="font-weight:900;font-size:32px;color:#0f172a;margin:4px 0 14px">'+title+'</div>'
   +'<div style="display:flex;gap:12px;margin-bottom:4px">'
   +'<div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:10px 18px;font-weight:700;color:#475569">Mashinalar: <b style="font-size:22px;color:#0f172a">'+R.cars.length+'</b></div>'
   +'<div style="background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:10px 18px;font-weight:700;color:#475569">Noaniq qatnovlar: <b style="font-size:22px;color:#e11d48">'+R.trips+'</b></div>'
   +'<div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:14px;padding:10px 18px;font-weight:700;color:#9a3412">⏳ Javob muddati: <b style="font-size:22px;color:#c2410c">'+dl.date+' '+dl.time+'</b></div></div>'
   +(R.dx?'<div style="height:14px"></div>':'')
   +body
   +'<div style="margin-top:22px;background:#fff;border:1px solid #e2e8f0;border-radius:20px;padding:20px 22px;box-shadow:0 2px 10px rgba(15,23,42,.06)">'
   +'<div style="font-weight:900;font-size:21px;color:#0f172a;margin-bottom:14px">✍️ Har bir noaniq qatnovni tekshiring</div>'
   +'<div style="display:flex;gap:12px">'
   +'<div style="flex:1;background:#ecfdf5;border:1px solid #a7f3d0;border-radius:16px;padding:14px 16px"><div style="font-size:26px;line-height:1">✅</div><div style="font-weight:900;font-size:16.5px;color:#065f46;margin:8px 0 4px">Kirgan bo\'lsa</div><div style="font-size:15px;color:#334155;line-height:1.45">Sababini yozib <b>tasdiqlang</b>.</div></div>'
   +'<div style="flex:1;background:#fff1f2;border:1px solid #fecdd3;border-radius:16px;padding:14px 16px"><div style="font-size:26px;line-height:1">❌</div><div style="font-weight:900;font-size:16.5px;color:#9f1239;margin:8px 0 4px">Kirmagan bo\'lsa</div><div style="font-size:15px;color:#334155;line-height:1.45">Qatnovni <b>daftardan o\'chiring</b>.</div></div>'
   +'<div style="flex:1;background:#fff7ed;border:1px solid #fed7aa;border-radius:16px;padding:14px 16px"><div style="font-size:26px;line-height:1">👤</div><div style="font-weight:900;font-size:16.5px;color:#9a3412;margin:8px 0 4px">Javobgarlar</div><div style="font-size:15px;color:#334155;line-height:1.45">Ortiqcha yozilgan qatnov uchun <b>poligon bosh mutaxassisi</b> javobgar.</div></div>'
   +'<div style="flex:1;background:#f5f3ff;border:1px solid #ddd6fe;border-radius:16px;padding:14px 16px"><div style="font-size:26px;line-height:1">⚖️</div><div style="font-weight:900;font-size:16.5px;color:#5b21b6;margin:8px 0 4px">Intizomiy jazo</div><div style="font-size:15px;color:#334155;line-height:1.45">GPS ko\'rmagan mashina xodim tomonidan daftarga yozib qo\'yilgan bo\'lsa, <b>intizomiy jazo qo\'llaniladi</b>.</div></div>'
   +'</div>'
   +'<div style="margin-top:14px;display:flex;align-items:center;gap:14px;background:linear-gradient(90deg,#ea580c,#e11d48);border-radius:14px;padding:12px 18px;color:#fff">'
   +'<div style="font-size:28px">⏳</div><div style="font-size:16px;line-height:1.45;color:#fff"><b style="font-size:19px;color:#fff">Javob muddati: '+dl.rel+', '+dl.date+' soat '+dl.time+' gacha</b><br>Muddatda javob berilmasa, poligon bosh mutaxassisi bo\'yicha rahbar nomiga bildirgi kiritiladi.</div></div>'
   +'</div>'
   +'<div style="margin-top:10px;font-size:13px;color:#64748b">Daftarda aniq kirish vaqti yozilmagani uchun GPS ko\'rgan qatnovlar kirgan va chiqqan soati bilan «✓», daftardagi ortiqchasi «noaniq» deb ko\'rsatildi.</div></div></div>';
}
/* ---------- v8.18.8: ZAMONAVIY KARTOCHKA (telefon uchun, ko'zga tashlanadigan) ----------
   kind: 'gps' — daftarga ortiqcha yozilgan (GPS tasdiqlamagan); 'miss' — GPS'da bor, daftarga yozilmagan. */
function modernHTML(R,kind){
  var MS=kind==='miss',logo=(document.querySelector('.letterhead img')||{}).src||'';
  var dl=MS?missDl():dlText(),dlTxt=MS?(dl.rel+', '+dl.date+' yil kun yakuniga qadar'):(dl.rel+', '+dl.date+' soat '+dl.time+' gacha');
  var F="font-family:'Segoe UI',Inter,Arial,'Liberation Sans',sans-serif;",TS='text-shadow:0.3px 0 0 currentColor;';
  var A=MS?{c1:'#b91c1c',c2:'#7f1d1d',g:'linear-gradient(135deg,#dc2626 0%,#9f1239 100%)'}:{c1:'#c2410c',c2:'#7c2d12',g:'linear-gradient(135deg,#ea580c 0%,#be123c 100%)'};
  var cars=R.cars.map(function(c){return MS?{plate:c.plate,veh:c.veh,dx:c.dx,j:c.j,g:c.g,df:c.t.length,
      trips:c.t.map(function(x){return {bad:true,a:x.tin,b:x.tout};})}
    :{plate:c.plate,veh:c.veh,dx:c.dx,j:c.j,g:c.g,df:c.df,trips:c.trips.map(function(t){return t.ok?{a:t.t,b:t.t2}:{bad:true};})};});
  var groups=[],gi={};cars.forEach(function(c){var k=String(c.dx||'DXSH ko\'rsatilmagan').replace(/\s*\([^)]*\)\s*$/,'');if(!gi[k]){gi[k]={dx:k,cars:[],t:0};groups.push(gi[k]);}gi[k].cars.push(c);gi[k].t+=c.df;});
  var stat=function(lb,v,bg,fg){return '<div style="flex:1;text-align:center;background:'+bg+';border-radius:14px;padding:8px 6px"><div style="font-size:15px;font-weight:800;letter-spacing:1px;color:'+fg+'">'+lb+'</div><div style="font-size:34px;font-weight:900;line-height:1.1;color:'+fg+'">'+v+'</div></div>';};
  var body='',n=0;
  groups.forEach(function(g){
    if(!R.dx)body+='<div style="display:flex;align-items:center;gap:12px;margin:26px 0 12px"><div style="width:10px;height:34px;border-radius:5px;background:'+A.c1+'"></div><div style="font-weight:900;font-size:27px;color:#0f172a">'+E(g.dx)+'</div><div style="margin-left:auto;font-weight:800;font-size:18px;color:'+A.c2+';background:#ffe4e6;border-radius:20px;padding:5px 16px;white-space:nowrap">'+g.cars.length+' ta mashina · '+g.t+' ta qatnov</div></div>';
    g.cars.forEach(function(c){n++;
      var tr=c.trips.map(function(t,i){var d=t.a?durTxt(t.a,t.b):'';
        if(!t.bad)return '<div style="display:flex;align-items:center;gap:12px;background:#ecfdf5;border:2px solid #86efac;border-radius:12px;padding:9px 14px;margin-top:8px"><span style="background:#15803d;color:#fff;border-radius:8px;padding:3px 10px;font-weight:900;font-size:17px;white-space:nowrap">✓ '+(i+1)+'-qatnov</span><span style="font-size:22px;font-weight:900;color:#14532d;white-space:nowrap">'+E(hh(t.a)||'—')+' → '+E(hh(t.b)||'—')+'</span>'+(d?'<span style="font-size:17px;font-weight:700;color:#166534;white-space:nowrap">⏱ '+d+'</span>':'')+'<span style="margin-left:auto;font-size:16px;font-weight:800;color:#15803d">GPS ko\'rgan</span></div>';
        return '<div style="display:flex;align-items:center;gap:12px;background:#fff1f2;border:3px dashed #e11d48;border-radius:12px;padding:8px 14px;margin-top:8px"><span style="background:#e11d48;color:#fff;border-radius:8px;padding:3px 10px;font-weight:900;font-size:17px;white-space:nowrap">✕ '+(i+1)+'-qatnov</span>'
          +(MS?'<span style="font-size:22px;font-weight:900;color:#881337;white-space:nowrap">'+E(hh(t.a)||'—')+' → '+E(hh(t.b)||'—')+'</span>'+(d?'<span style="font-size:17px;font-weight:700;color:#9f1239;white-space:nowrap">⏱ '+d+'</span>':'')+'<span style="margin-left:auto;font-size:17px;font-weight:900;color:#e11d48">DAFTARGA YOZILMAGAN</span>'
             :'<span style="font-size:21px;font-weight:900;color:#e11d48">NOANIQ — GPS ko\'rmagan</span>')+'</div>';}).join('');
      body+='<div style="background:#fff;border-radius:20px;border:2px solid #e2e8f0;border-left:10px solid '+A.c1+';padding:16px 18px 16px;margin-bottom:14px;box-shadow:0 4px 14px rgba(15,23,42,.10)">'
        +'<div style="display:flex;align-items:center;gap:14px">'
        +'<span style="flex:none;width:38px;height:38px;border-radius:50%;background:#0f172a;color:#fff;font-weight:900;font-size:19px;display:flex;align-items:center;justify-content:center">'+n+'</span>'
        +'<span style="display:inline-flex;align-items:stretch;border:3px solid #0f172a;border-radius:10px;overflow:hidden;background:#fff;flex:none"><span style="background:#1d4ed8;color:#fff;font-weight:900;font-size:14px;padding:0 7px;display:flex;align-items:center">UZ</span><span style="font-weight:900;font-size:30px;color:#0f172a;letter-spacing:1px;padding:2px 12px;white-space:nowrap">'+E(c.plate)+'</span></span>'
        +'<span style="margin-left:auto;flex:none;background:'+A.g+';color:#fff;border-radius:14px;padding:6px 16px;text-align:center;box-shadow:0 3px 8px rgba(190,18,60,.35)"><span style="display:block;font-size:13px;font-weight:800;letter-spacing:1px;color:#fff">'+(MS?'YOZILMAGAN':'ORTIQCHA')+'</span><span style="display:block;font-size:34px;font-weight:900;line-height:1;color:#fff">+'+c.df+'</span></span></div>'
        +(c.veh?'<div style="font-size:18px;font-weight:600;color:#334155;margin:8px 0 0 52px">'+E(c.veh)+'</div>':'')
        +'<div style="display:flex;gap:10px;margin:12px 0 2px 52px">'+stat('DAFTAR',c.j,'#dbeafe','#1e3a8a')+stat('GPS',c.g,'#dcfce7','#14532d')+'</div>'
        +'<div style="margin-left:52px">'+tr+'</div></div>';});});
  var act=MS
    ?[['📝','Daftarga kiriting','Yozilmagan qatnovni <b>kunlik hisob daftariga kiriting</b>.','#dcfce7','#14532d'],['📤','Mas\'ul xodimga topshiring','Qatnovni <b>mas\'ul xodimga topshiring</b>.','#dbeafe','#1e3a8a']]
    :[['✅','Kirgan bo\'lsa','Sababini yozib <b>tasdiqlang</b>.','#dcfce7','#14532d'],['❌','Kirmagan bo\'lsa','Qatnovni <b>daftardan o\'chiring</b>.','#ffe4e6','#881337']];
  var card=function(x){return '<div style="flex:1;background:'+x[3]+';border-radius:16px;padding:14px 16px"><div style="display:flex;align-items:center;gap:10px"><span style="font-size:30px;line-height:1">'+x[0]+'</span><span style="font-weight:900;font-size:22px;color:'+x[4]+'">'+x[1]+'</span></div><div style="font-size:19px;color:#0f172a;line-height:1.4;margin-top:6px">'+x[2]+'</div></div>';};
  var title=E(R.dx||R.label);
  return '<div style="width:1080px;box-sizing:border-box;padding:0 0 26px;'+F+TS+'background:#f1f5f9;color:#0f172a;-webkit-font-smoothing:antialiased">'
   +'<div style="background:#0f172a;padding:18px 30px;display:flex;align-items:center;gap:14px">'+(logo?'<img src="'+logo+'" style="width:52px;height:58px;object-fit:cover;border-radius:8px">':'')
   +'<div style="font-weight:800;font-size:15px;text-transform:uppercase;line-height:1.35;color:#fff">«Chiqindi poligonlarini boshqarish direksiyasi»<br><span style="color:#fdba74">Andijon viloyat hududiy boshqarmasi</span></div>'
   +'<div style="margin-left:auto;text-align:right;color:#cbd5e1;font-size:16px;font-weight:700;white-space:nowrap">'+(R.dx?E(R.label):'Tuman bo\'yicha')+'<br><span style="color:#fff;font-size:24px;font-weight:900">'+ddmm(R.date)+'</span></div></div>'
   /* ogohlantirish */
   +'<div style="background:'+A.g+';padding:22px 30px 24px;color:#fff">'
   +'<div style="display:inline-block;background:#fff;color:'+A.c2+';font-weight:900;font-size:17px;letter-spacing:2px;border-radius:8px;padding:4px 12px">⚠️ DIQQAT! JAVOB TALAB QILINADI</div>'
   +'<div style="font-size:31px;font-weight:900;line-height:1.2;margin-top:12px;color:#fff">'+(MS?'GPS qayd etgan, daftarga yozilmagan qatnovlar':'Daftarga ortiqcha yozilgan, GPS tasdiqlamagan qatnovlar')+'</div>'
   +'<div style="display:flex;align-items:flex-end;gap:16px;margin-top:14px"><div style="font-size:40px;font-weight:900;line-height:1.1;color:#fff;flex:1">'+title+'</div>'
   +'<div style="flex:none;display:flex;gap:10px">'
   +'<div style="background:rgba(255,255,255,.18);border:2px solid rgba(255,255,255,.6);border-radius:14px;padding:6px 16px;text-align:center;color:#fff"><div style="font-size:40px;font-weight:900;line-height:1;color:#fff">'+R.trips+'</div><div style="font-size:15px;font-weight:800;color:#fff">ta qatnov</div></div>'
   +'<div style="background:rgba(255,255,255,.18);border:2px solid rgba(255,255,255,.6);border-radius:14px;padding:6px 16px;text-align:center;color:#fff"><div style="font-size:40px;font-weight:900;line-height:1;color:#fff">'+R.cars.length+'</div><div style="font-size:15px;font-weight:800;color:#fff">ta mashina</div></div></div></div></div>'
   /* muddat */
   +'<div style="background:#facc15;padding:14px 30px;display:flex;align-items:center;gap:14px;border-bottom:4px solid #0f172a"><span style="font-size:34px;line-height:1">⏳</span><div style="color:#0f172a"><div style="font-size:16px;font-weight:900;letter-spacing:2px;color:#0f172a">JAVOB MUDDATI</div><div style="font-size:27px;font-weight:900;color:#0f172a;line-height:1.2">'+dlTxt+'</div></div></div>'
   +'<div style="padding:20px 30px 0">'+body
   +'<div style="margin-top:20px;background:#fff;border-radius:20px;border:2px solid #e2e8f0;padding:18px 18px">'
   +'<div style="font-weight:900;font-size:25px;color:#0f172a;margin-bottom:12px">✍️ Nima qilish kerak'+(MS?'':' (har bir noaniq qatnov bo\'yicha)')+'</div>'
   +'<div style="display:flex;gap:12px">'+act.map(card).join('')+'</div>'
   +'<div style="display:flex;gap:12px;margin-top:12px">'
   +'<div style="flex:1;background:#fff7ed;border-radius:16px;padding:12px 16px;font-size:18px;line-height:1.4;color:#0f172a">👤 '+(MS?'Daftarga yozilmagan':'Ortiqcha yozilgan')+' qatnov uchun <b>poligon bosh mutaxassisi</b> javobgar.</div>'
   +(MS?'':'<div style="flex:1;background:#f5f3ff;border-radius:16px;padding:12px 16px;font-size:18px;line-height:1.4;color:#0f172a">⚖️ GPS ko\'rmagan mashina daftarga yozib qo\'yilgan bo\'lsa — <b>intizomiy jazo</b>.</div>')
   +'</div></div>'
   +'<div style="margin-top:16px;background:#7f1d1d;border-radius:16px;padding:16px 20px;color:#fff;display:flex;align-items:center;gap:14px"><span style="font-size:32px;line-height:1">🚨</span><div style="font-size:21px;font-weight:800;line-height:1.35;color:#fff">Muddatda bartaraf etilmasa, poligon bosh mutaxassisi bo\'yicha <span style="color:#fde047">rahbar nomiga bildirgi kiritiladi</span>.</div></div>'
   +'<div style="margin-top:10px;font-size:15px;color:#475569">'+(MS?'Kirish va chiqish vaqtlari GPS monitoring tizimidan olindi.':'Daftarda aniq kirish vaqti yozilmagani uchun GPS ko\'rgan qatnovlar «✓», daftardagi ortiqchasi «noaniq» deb ko\'rsatildi.')+'</div></div></div>';
}
/* ---------- RASMIY HUJJAT KO'RINISHI (A4) ---------- */
function docFrom(){var m=(typeof DB!=='undefined'&&DB.meta)||{};return String(m.tqFrom||'Poligonlar bo\'yicha texnik R.Boynazarovdan');}
/* v8.18.7: chiquvchi hujjatlar tartib raqami — bitta umumiy ro'yxat (barcha tumanlar, maʼlumotnoma / javob natijasi / bildirgi), har yil 1 dan.
   DB.meta.tqNo={y:yil,n:oxirgi berilgan}. «Keyingi №» maydonidan o'zgartirish mumkin. */
function noReg(){var y=new Date().getFullYear(),r=DB.meta.tqNo;if(!r||r.y!==y)r=DB.meta.tqNo={y:y,n:0};return r;}
function noNext(){return noReg().n+1;}
function noTake(){var r=noReg();r.n++;try{dirty();}catch(e){}var x=$('tqNoNext');if(x)x.value=r.n+1;return String(r.n);}
function noSet(v){v=parseInt(v,10);if(!(v>=1))return;noReg().n=v-1;try{dirty();}catch(e){}}
function docHead(label,dx,now,logo,to,no){
  return ''
   /* blanka */
   +'<div style="text-align:center">'+(logo?'<img src="'+logo+'" style="width:78px;height:86px;object-fit:cover;border-radius:4px">':'')
      +'<div style="font-size:23px;font-weight:700;text-transform:uppercase;line-height:1.3;margin-top:10px">«Chiqindi poligonlarini boshqarish direksiyasi»<br>davlat muassasasi</div>'
   +'<div style="font-size:20px;font-weight:700;text-transform:uppercase;margin-top:4px">Andijon viloyat hududiy boshqarmasi</div></div>'
   +'<div style="margin:14px 0 0;border-top:4px solid #111"></div><div style="margin:3px 0 22px;border-top:1.5px solid #111"></div>'
   /* raqam, sana, kimga */
   +'<table style="width:100%;border-collapse:collapse;font-size:18px"><tr>'
   +'<td style="vertical-align:top;width:50%">'+ddmm(isoLocal(now))+' y. &nbsp;№ '+(no?'<b style="color:#111">'+E(no)+'</b>':'________')+'</td>'
   +'<td style="vertical-align:top;text-align:right;line-height:1.45">'+(to?to:'<b style="color:#111">'+E(label)+'</b> chiqindi poligoni<br>bosh mutaxassisiga'+(dx?'<br><span style="font-size:16px">(«'+E(dx)+'» DXSH bo\'yicha)</span>':''))+'<div style="margin-top:10px">'+E(docFrom())+'</div></td></tr></table>'
  ;
}
function buildDocHTML(R){
  var logo=(document.querySelector('.letterhead img')||{}).src||'',dl=dlText(),now=new Date();
  var SF="font-family:'Times New Roman',Times,'Liberation Serif','DejaVu Serif',serif;";
  var groups=[],gi={};R.cars.forEach(function(c){var k=c.dx||'DXSH ko\'rsatilmagan';if(!gi[k]){gi[k]={dx:k,cars:[],t:0,j:0,g:0};groups.push(gi[k]);}var x=gi[k];x.cars.push(c);x.t+=c.df;x.j+=c.j;x.g+=c.g;});
  var tj=0,tg=0;R.cars.forEach(function(c){tj+=c.j;tg+=c.g;});
  var b='border:1px solid #1f2937;',td=b+'padding:7px 8px;vertical-align:middle;font-size:17px;color:#111;',th=b+'padding:8px 6px;font-size:15.5px;font-weight:700;text-align:center;background:#eef1f5;color:#111;line-height:1.25;';
  var rows='',n=0;
  groups.forEach(function(g){
    if(!R.dx)rows+='<tr><td colspan="7" style="'+b+'padding:7px 10px;background:#f6f7f9;font-size:17px;font-weight:700">DXSH: '+E(g.dx)+' <span style="font-weight:400">— '+g.cars.length+' ta texnika, '+g.t+' ta tasdiqlanmagan qatnov</span></td></tr>';
    g.cars.forEach(function(c){
      n++;var ok=c.trips.filter(function(t){return t.ok;});
      var gt=ok.length?ok.map(function(t,i){return tripLine(i,t.t,t.t2,t.n);}).join(''):'<div style="color:#555">qayd etilmagan</div>';
      rows+='<tr><td style="'+td+'text-align:center">'+n+'</td>'
        +'<td style="'+td+'font-weight:700;white-space:nowrap;letter-spacing:.3px">'+E(c.plate)+'</td>'
        +'<td style="'+td+'font-size:15px">'+E(c.veh||'—')+'</td>'
        +'<td style="'+td+'text-align:center;font-size:19px">'+c.j+'</td>'
        +'<td style="'+td+'text-align:center;font-size:19px">'+c.g+'</td>'
        +'<td style="'+td+'text-align:center;font-size:19px;font-weight:700;color:#9b1c1c">'+c.df+'</td>'
        +'<td style="'+td+'font-size:16px;line-height:1.45">'+gt+'</td>'
        +'</tr>';
    });
  });
  rows+='<tr><td colspan="3" style="'+td+'font-weight:700;text-align:right;background:#f6f7f9">JAMI:</td><td style="'+td+'text-align:center;font-weight:700;background:#f6f7f9;font-size:19px">'+tj+'</td><td style="'+td+'text-align:center;font-weight:700;background:#f6f7f9;font-size:19px">'+tg+'</td><td style="'+td+'text-align:center;font-weight:700;background:#f6f7f9;color:#9b1c1c;font-size:19px">'+R.trips+'</td><td style="'+td+'background:#f6f7f9"></td></tr>';
  var place=R.dx?(E(R.label)+' chiqindi poligoni, «'+E(R.dx)+'» DXSH'):(E(R.label)+' chiqindi poligoni');
  var li=function(n,t){return '<tr><td style="vertical-align:top;padding:0 10px 8px 0;font-weight:700;width:28px">'+n+'.</td><td style="padding:0 0 8px;text-align:justify">'+t+'</td></tr>';};
  return '<div style="width:1240px;box-sizing:border-box;background:#fff;padding:56px 78px 50px;'+SF+'color:#111;-webkit-font-smoothing:antialiased">'
   +docHead(R.label,R.dx,now,logo,null,R.no)
   /* sarlavha */
   +'<div style="text-align:center;margin:30px 0 6px;font-size:26px;font-weight:700;letter-spacing:6px">MAʼLUMOTNOMA</div>'
   +'<div style="text-align:center;font-size:19px;font-weight:700;line-height:1.35;margin-bottom:20px">kunlik hisob daftariga ortiqcha yozilgan, GPS monitoring<br>tizimida tasdiqlanmagan qatnovlar to\'g\'risida</div>'
   +'<div style="font-size:18.5px;line-height:1.55;text-align:justify;text-indent:48px;margin-bottom:16px">'+ddmm(R.date)+' yildagi kunlik hisob daftari maʼlumotlari GPS monitoring tizimi maʼlumotlari bilan solishtirilganda, '+place+'ga kirgan deb qayd etilgan qatnovlardan <b style="color:#111">'+R.cars.length+' ta texnikaning '+R.trips+' ta qatnovi</b> GPS maʼlumotlarida tasdiqlanmadi (daftarga GPS qayd etganidan ortiq yozilgan):</div>'
   /* jadval */
   +'<table style="width:100%;border-collapse:collapse">'
   +'<colgroup><col style="width:5%"><col style="width:14%"><col style="width:25%"><col style="width:9%"><col style="width:9%"><col style="width:13%"><col style="width:25%"></colgroup>'
   +'<thead><tr><th style="'+th+'">№</th><th style="'+th+'">Davlat raqami</th><th style="'+th+'">Texnika turi, hajmi</th><th style="'+th+'">Daftar<br>bo\'yicha</th><th style="'+th+'">GPS<br>bo\'yicha</th><th style="'+th+'">Ortiqcha<br>(tasdiqlan-<br>magan)</th><th style="'+th+'">GPS qayd etgan qatnovlar<br>(kirdi – chiqdi, poligonda)</th></tr></thead>'
   +'<tbody>'+rows+'</tbody></table>'
   +'<div style="font-size:15px;line-height:1.4;margin:8px 0 22px;color:#333"><i style="color:#333">Izoh: kunlik daftarda aniq kirish vaqti qayd etilmaganligi sababli GPS qayd etgan qatnovlar kirish–chiqish vaqti bilan ko\'rsatildi, daftardagi ortiqcha yozuvlar «tasdiqlanmagan» deb hisoblandi.'+gpsNote(R,R.cars.some(function(c){return c.trips.some(function(t){return t.n>1;});}))+'</i></div>'
   /* talablar */
   +'<div style="font-size:19px;font-weight:700;margin-bottom:10px">Yuqoridagilarga asosan:</div>'
   +'<table style="width:100%;border-collapse:collapse;font-size:18.5px;line-height:1.5">'
   +li(1,'Har bir tasdiqlanmagan qatnov bo\'yicha tekshiruv o\'tkazilsin: texnika poligonga haqiqatan kirgan bo\'lsa — sababi yozma ravishda asoslanib <b style="color:#111">tasdiqlansin</b>; kirmagan bo\'lsa — yozuv kunlik daftardan <b style="color:#111">o\'chirilsin</b>.')
   +li(2,'Javob <b style="color:#111">'+dl.date+' yil soat '+dl.time+' gacha</b> taqdim etilsin.')
   +li(3,'Ortiqcha yozilgan qatnovlar uchun <b style="color:#111">poligon bosh mutaxassisi</b> shaxsan javobgar hisoblanadi.')
   +li(4,'GPS qayd etmagan texnika xodim tomonidan daftarga yozib qo\'yilganligi aniqlansa, aybdor xodimga nisbatan <b style="color:#111">intizomiy jazo qo\'llaniladi</b>.')
   +li(5,'Belgilangan muddatda javob berilmasa, poligon bosh mutaxassisi bo\'yicha <b style="color:#111">rahbar nomiga bildirgi kiritiladi</b>.')
   +'</table>'
   +'<div style="margin-top:34px;border-top:1px solid #9ca3af;padding-top:8px;font-size:13px;color:#555;display:flex;justify-content:space-between"><span>Maʼlumotnoma «Poligon nazorati» dasturida GPS monitoring maʼlumotlari asosida shakllantirildi.</span><span>'+ddmm(isoLocal(now))+' '+('0'+now.getHours()).slice(-2)+':'+('0'+now.getMinutes()).slice(-2)+'</span></div>'
   +'</div>';
}
function missData(id,date,dx){
  var d0=CUR.date,s0=CUR.sDist;
  try{CUR.date=date;CUR.sDist=id;var r=missingVisitsRows();}finally{CUR.date=d0;CUR.sDist=s0;}
  var cars=[],ci={},MG=[];try{MG=mergedGpsForDay(date);}catch(e){}
  r.rows.forEach(function(x){if(x.tin&&x.tin!=='—'){for(var q=0;q<MG.length;q++){var g=MG[q];if(g.tin===x.tin&&samePlate(g.plate,x.plate)){x.n=g._n||1;break;}}}var xd=String(x.mchj||'').replace(/\s*\([^)]*\)\s*$/,'');if(dx&&xd!==dx)return;var k=x.plate;if(!ci[k]){ci[k]={plate:x.plate,veh:x.veh,dx:xd,g:x.gCnt,j:x.jCnt,t:[]};cars.push(ci[k]);}ci[k].t.push(x);});
  cars.sort(function(a,b){return (a.dx||'').localeCompare(b.dx||'')||b.t.length-a.t.length||a.plate.localeCompare(b.plate);});
  var n=0;cars.forEach(function(c){n+=c.t.length;});
  return {id:id,label:distName(id),date:date,dx:dx||'',cars:cars,trips:n};
}
function missDl(){var mt=(typeof DB!=='undefined'&&DB.meta)||{},dn=(mt.tgTpl&&mt.tgDays!=null&&mt.tgDays!=='')?+mt.tgDays:0;if(!(dn>=0))dn=0;return {date:ddmm(isoLocal(new Date(Date.now()+dn*86400000))),rel:dn===0?'bugun':dn+' kun'};}
function buildMissDocHTML(R){
  var logo=(document.querySelector('.letterhead img')||{}).src||'',now=new Date(),dl=missDl();
  var SF="font-family:'Times New Roman',Times,'Liberation Serif','DejaVu Serif',serif;";
  var groups=[],gi={};R.cars.forEach(function(c){var k=c.dx||'DXSH ko\'rsatilmagan';if(!gi[k]){gi[k]={dx:k,cars:[],t:0};groups.push(gi[k]);}gi[k].cars.push(c);gi[k].t+=c.t.length;});
  var tj=0,tg=0;R.cars.forEach(function(c){tj+=c.j;tg+=c.g;});
  var b='border:1px solid #1f2937;',td=b+'padding:7px 8px;vertical-align:middle;font-size:17px;color:#111;',th=b+'padding:8px 6px;font-size:15.5px;font-weight:700;text-align:center;background:#eef1f5;color:#111;line-height:1.25;';
  var rows='',n=0;
  groups.forEach(function(g){
    if(!R.dx)rows+='<tr><td colspan="7" style="'+b+'padding:7px 10px;background:#f6f7f9;font-size:17px;font-weight:700">DXSH: '+E(g.dx)+' <span style="font-weight:400">— '+g.cars.length+' ta texnika, '+g.t+' ta yozilmagan qatnov</span></td></tr>';
    g.cars.forEach(function(c){
      n++;
      var tt=c.t.map(function(x,i){return tripLine(i,x.tin,x.tout,x.n);}).join('');
      rows+='<tr><td style="'+td+'text-align:center">'+n+'</td>'
        +'<td style="'+td+'font-weight:700;white-space:nowrap;letter-spacing:.3px">'+E(c.plate)+'</td>'
        +'<td style="'+td+'font-size:15px">'+E(c.veh||'—')+'</td>'
        +'<td style="'+td+'text-align:center;font-size:19px">'+c.g+'</td>'
        +'<td style="'+td+'text-align:center;font-size:19px">'+c.j+'</td>'
        +'<td style="'+td+'text-align:center;font-size:19px;font-weight:700;color:#9b1c1c">'+c.t.length+'</td>'
        +'<td style="'+td+'font-size:16px;line-height:1.45">'+tt+'</td></tr>';
    });
  });
  rows+='<tr><td colspan="3" style="'+td+'font-weight:700;text-align:right;background:#f6f7f9">JAMI:</td><td style="'+td+'text-align:center;font-weight:700;background:#f6f7f9;font-size:19px">'+tg+'</td><td style="'+td+'text-align:center;font-weight:700;background:#f6f7f9;font-size:19px">'+tj+'</td><td style="'+td+'text-align:center;font-weight:700;background:#f6f7f9;color:#9b1c1c;font-size:19px">'+R.trips+'</td><td style="'+td+'background:#f6f7f9"></td></tr>';
  var place=(R.dx?'«'+E(R.dx)+'» DXSH texnikalaridan ':'')+E(R.label)+' chiqindi poligoniga';
  var li=function(n,t){return '<tr><td style="vertical-align:top;padding:0 10px 8px 0;font-weight:700;width:28px">'+n+'.</td><td style="padding:0 0 8px;text-align:justify">'+t+'</td></tr>';};
  return '<div style="width:1240px;box-sizing:border-box;background:#fff;padding:56px 78px 50px;'+SF+'color:#111;-webkit-font-smoothing:antialiased">'
   +docHead(R.label,R.dx,now,logo,null,R.no)
   +'<div style="text-align:center;margin:30px 0 6px;font-size:26px;font-weight:700;letter-spacing:6px">MAʼLUMOTNOMA</div>'
   +'<div style="text-align:center;font-size:19px;font-weight:700;line-height:1.35;margin-bottom:20px">GPS monitoring tizimida qayd etilgan, kunlik hisob<br>daftariga yozilmagan qatnovlar to\'g\'risida</div>'
   +'<div style="font-size:18.5px;line-height:1.55;text-align:justify;text-indent:48px;margin-bottom:16px">'+ddmm(R.date)+' yildagi GPS monitoring tizimi maʼlumotlari kunlik hisob daftari bilan solishtirilganda, '+place+' kirgani GPS orqali qayd etilgan <b style="color:#111">'+R.cars.length+' ta texnikaning '+R.trips+' ta qatnovi</b> kunlik hisob daftariga yozilmagani aniqlandi:</div>'
   +'<table style="width:100%;border-collapse:collapse">'
   +'<colgroup><col style="width:5%"><col style="width:14%"><col style="width:25%"><col style="width:9%"><col style="width:9%"><col style="width:13%"><col style="width:25%"></colgroup>'
   +'<thead><tr><th style="'+th+'">№</th><th style="'+th+'">Davlat raqami</th><th style="'+th+'">Texnika turi, hajmi</th><th style="'+th+'">GPS<br>bo\'yicha</th><th style="'+th+'">Daftar<br>bo\'yicha</th><th style="'+th+'">Yozilmagan</th><th style="'+th+'">Yozilmagan qatnovlar<br>(kirdi – chiqdi, poligonda)</th></tr></thead>'
   +'<tbody>'+rows+'</tbody></table>'
   +'<div style="font-size:15px;line-height:1.4;margin:8px 0 22px;color:#333"><i style="color:#333">Izoh: kirish va chiqish vaqtlari GPS monitoring tizimi maʼlumotlaridan olindi.'+gpsNote(R,R.cars.some(function(c){return c.t.some(function(x){return x.n>1;});}))+'</i></div>'
   +'<div style="font-size:19px;font-weight:700;margin-bottom:10px">Yuqoridagilarga asosan:</div>'
   +'<table style="width:100%;border-collapse:collapse;font-size:18.5px;line-height:1.5">'
   +li(1,'Yuqorida ko\'rsatilgan qatnovlar kunlik hisob daftariga <b style="color:#111">kiritilsin</b> va masʼul xodimga topshirilsin.')
   +li(2,'Kamchilik <b style="color:#111">'+dl.date+' yil kun yakuniga qadar</b> bartaraf etilsin.')
   +li(3,'Daftarga yozilmagan qatnovlar uchun <b style="color:#111">poligon bosh mutaxassisi</b> shaxsan javobgar hisoblanadi.')
   +li(4,'Belgilangan muddatda bartaraf etilmagan taqdirda, poligon bosh mutaxassisiga nisbatan intizomiy chora ko\'rish yuzasidan <b style="color:#111">rahbariyatga bildirgi kiritiladi</b>.')
   +'</table>'
   +'<div style="margin-top:34px;border-top:1px solid #9ca3af;padding-top:8px;font-size:13px;color:#555;display:flex;justify-content:space-between"><span>Maʼlumotnoma «Poligon nazorati» dasturida GPS monitoring maʼlumotlari asosida shakllantirildi.</span><span>'+ddmm(isoLocal(now))+' '+('0'+now.getHours()).slice(-2)+':'+('0'+now.getMinutes()).slice(-2)+'</span></div>'
   +'</div>';
}
/* v8.18.1: rasmiy hujjat rasmlari tiniq bo'lsin — yozuvlar biroz kattaroq va to'q (kulrang emas), rasm 3x (telefon xotirasi chegarasida) */
/* v8.18.5: telefonda butun sahifa ko'rinishida ham o'qilsin — yozuvlar ~1.3 barobar katta, qora, harf chiziqlari biroz qalinroq, chetlar torroq */
function crisp(h){var cy=(String(h).match(/[\u0400-\u04FF]/g)||[]).length>200;return '<div style="text-shadow:'+(cy?'0.55px 0 0 currentColor,0 0.3px 0 currentColor,0.25px 0.25px 0 currentColor':'0.35px 0 0 currentColor,0 0.2px 0 currentColor')+'">'+String(h).replace(/font-size:([\d.]+)px/g,function(m,n){n=+n;var k=n<14?1.4:n<20?1.32:n<24?1.2:1.1;return 'font-size:'+(Math.round(n*k*2)/2)+'px';}).replace(/padding:56px 7[08]px 50px/g,'padding:40px 44px 40px').replace(/color:#(?:555|666|64748b|475569|6b7280|94a3b8|333|334155|1f2937)\b/gi,'color:#000').replace(/color:#111\b/gi,'color:#000').replace(/\s·\s(\d+(?:[.,]\d+)?)\s(м³|m³)/g,'&nbsp;·&nbsp;$1&nbsp;$2')+'</div>';}
window.__pgCrisp=crisp;
function tgImg(html,w,sc){return new Promise(function(res,rej){
  if(!__libH2C())return rej(new Error('Rasm kutubxonasi yuklanmadi'));
  var host=document.createElement('div');host.style.cssText='position:fixed;left:-99999px;top:0;background:#fff;width:'+w+'px';host.setAttribute('data-nocyr','1');if(sc==='hi'||sc==='x3')html=crisp(html);host.innerHTML=html;document.body.appendChild(host);
  if(sc==='hi'||sc==='hiz'){var hh=host.offsetHeight||1400;sc=Math.max(2,Math.min(3,Math.sqrt(16e6/(w*hh))));}
  else if(sc==='x3'){var h3=host.offsetHeight||1400,ios=/iPhone|iPad|iPod/.test(navigator.userAgent||'')||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);sc=Math.max(2,Math.min(3,Math.sqrt((ios?16e6:40e6)/(w*h3))));}   /* v8.22.6: tiniq hujjat — kompyuterda doim 3x */
  html2canvas(host,{scale:sc||2,backgroundColor:'#ffffff',useCORS:true,imageTimeout:0,logging:false}).then(function(c){host.remove();c.toBlob(function(b){b?res({blob:b,w:c.width,h:c.height}):rej(new Error('Rasm yaratilmadi'));},'image/png');}).catch(function(e){host.remove();rej(e);});
});}
function lang(){var l=$('tgLang');return (((l&&l.value)||(DB.meta||{}).tgLang)==='cyr')?'cyr':'new';}
function caption(R){
  var dl=dlText(),HR='━━━━━━━━━━━━━━━━━━',L=E(R.label);
  return '<b>Assalomu alaykum!</b>\n\n🟠 <b>GPS TASDIQLAMAGAN QATNOVLAR</b>\n'+HR+'\n📍 <b>'+L+'</b>'+(R.dx?'\n🏢 <b>'+E(R.dx)+'</b>':'')+'\n📅 Sana: <b>'+ddmm(R.date)+'</b>\n\n'
   +'📊 <b>Tekshiruv natijasi:</b>\nKunlik daftarga yozilgan <b>'+R.cars.length+' ta mashinaning '+R.trips+' ta qatnovi</b> GPS maʼlumotlarida <b>tasdiqlanmadi</b> (daftarga GPS ko\'rganidan ortiq yozilgan).\n\n'
   +'✍️ <b>Har bir noaniq qatnovni tekshiring:</b>\n✅ Mashina haqiqatan kirgan bo\'lsa — sababini yozib <b>tasdiqlang</b>.\n❌ Kirmagan bo\'lsa — <b>daftardan o\'chiring</b>.\n\n'
   +'👤 Ortiqcha yozilgan qatnovlar uchun <b>poligon bosh mutaxassisi javobgar</b>.\n⚖️ GPS ko\'rmagan mashina xodim tomonidan daftarga yozib qo\'yilgan bo\'lsa, <b>intizomiy jazo qo\'llaniladi</b>.\n\n'
   +'<b>⏳ Javob muddati: '+dl.rel+', '+dl.date+' soat '+dl.time+' gacha</b>\n'+HR+'\n⚠️ Muddatda javob berilmasa, poligon bosh mutaxassisi bo\'yicha <b>rahbar nomiga bildirgi kiritiladi</b>.';
}
async function makeImg(R){
  var TLX=lang(),RS=design()==='rasmiy',html=RS?buildDocHTML(R):modernHTML(R,'gps');
  if(window.__pgCyrHtmlAs)html=window.__pgCyrHtmlAs(html,TLX);
  var useDoc=((DB.meta||{}).tgMode||'doc')==='doc'||R.cars.length>14;
  var img=await tgImg(html,RS?1240:1080,RS?'hi':'hiz');img.doc=RS||useDoc;img.name='gps_tasdiqlamagan_'+R.id+(R.dx?'_'+String(R.dx).replace(/[^\w\u0400-\u04FF]+/g,'_').slice(0,30):'')+'_'+R.date+'.png';return img;
}
function split(){return ((DB.meta||{}).tqSplit)==='dxsh';}
/* yuboriladigan qismlar: tuman bo'yicha bitta yoki har bir DXSH uchun alohida */
function grpOn(id){return !!(window.__pgTgGrpOn&&window.__pgTgGrpOn(id));}   /* v8.19: tuman guruhi DXSH mavzulari bilan — har DXSH o'z mavzusiga */
function parts(R){return (split()||grpOn(R.id))?dxList(R).map(function(dx){return subR(R,dx);}):[R];}
function key(R){return R.date+'|'+R.id+'|'+(R.dx||'*')+'|'+R.cars.map(function(c){return c.plate+':'+c.df;}).join(',');}
function wasSent(R){var s=(DB.meta||{}).tqSent||{};return parts(R).some(function(p){return s[key(p)];});}
async function sendOne(id,date,force,R0){
  var R=R0||analyze(id,date),o={sent:0,skip:0,none:!R.cars.length};if(o.none)return o;
  DB.meta.tqSent=DB.meta.tqSent||{};var P=parts(R),num=null;
  for(var i=0;i<P.length;i++){
    var k=key(P[i]);if(DB.meta.tqSent[k]&&!force){o.skip++;continue;}
    window.__tgRoute={dist:P[i].id,dx:(P.length>1||grpOn(P[i].id))?(P[i].dx||''):''};   /* v8.19: tuman guruhi / DXSH mavzusi */
    if(num==null&&design()==='rasmiy')num=noTake();if(num)P[i].no=P.length>1?num+'/'+(i+1):num;
    if(o.sent)await new Promise(function(res){setTimeout(res,1500);});
    var cap=caption(P[i]);
    if(window.__pgCyrHtmlAs)cap=window.__pgCyrHtmlAs(cap,lang());
    if(design()==='rasmiy'){var dh=buildDocHTML(P[i]);if(window.__pgCyrHtmlAs)dh=window.__pgCyrHtmlAs(dh,lang());var c2='📎 Aniq nusxa (fayl): ochib kattalashtiring yoki chop eting.';if(window.__pgCyrHtmlAs)c2=window.__pgCyrHtmlAs(c2,lang());
      await postDoc(dh,1240,'gps_tasdiqlamagan_'+P[i].id+(P[i].dx?'_'+String(P[i].dx).replace(/[^\w\u0400-\u04FF]+/g,'_').slice(0,30):'')+'_'+P[i].date+'.png',cap,c2);}
    else{var mh=modernHTML(P[i],'gps');if(window.__pgCyrHtmlAs)mh=window.__pgCyrHtmlAs(mh,lang());var c3='📎 Aniq nusxa (fayl): ochib kattalashtiring.';if(window.__pgCyrHtmlAs)c3=window.__pgCyrHtmlAs(c3,lang());
      await postDoc(mh,1080,'gps_tasdiqlamagan_'+P[i].id+(P[i].dx?'_'+String(P[i].dx).replace(/[^\w\u0400-\u04FF]+/g,'_').slice(0,30):'')+'_'+P[i].date+'.png',cap,c3,true);}
    DB.meta.tqSent[k]=Date.now();o.sent++;try{dirty();}catch(e){}
  }
  window.__tgRoute=null;
  if(o.sent){rec(R,num);try{await srvRemind(R,num);}catch(e){}}
  return o;
}
/* v8.17: yuborilgan maʼlumotnoma — javob holati, eslatma va bildirgi uchun (DB.meta.tqDocs) */
/* v8.19: javob muddati tugaganda server (dastur yopiq bo'lsa ham) egasiga «Poligon bosh mutaxassisi javob berdimi?» ✅/❌ yozadi */
async function srvRemind(R,num){
  var D=(DB.meta.tqDocs||{})[R.date+'|'+R.id];if(!D||!window.__fbToken)return;
  var url=((DB.meta||{}).tgUrl||'https://direksiyapoligonbot.rumaysoyim.workers.dev').trim().replace(/\/$/,''),tok=await window.__fbToken(),dd=new Date(D.dl);
  var dl=ddmm(isoLocal(dd))+' '+('0'+dd.getHours()).slice(-2)+':'+('0'+dd.getMinutes()).slice(-2);
  var r=await fetch(url+'/remind',{method:'POST',headers:{Authorization:'Bearer '+tok,'Content-Type':'application/json'},body:JSON.stringify({id:'tq-'+R.date+'-'+R.id,due:D.dl,date:R.date,dist:R.id,label:R.label,n:R.trips,m:R.cars.length,kind:'tq',no:num||D.no||'',dl:dl})});
  var j={};try{j=await r.json();}catch(e){}
  if(r.ok&&j.ok){D.srv=1;try{dirty();}catch(e){}}
}
function rec(R,num){
  var D=DB.meta.tqDocs=DB.meta.tqDocs||{},k=R.date+'|'+R.id,old=D[k]||{};
  D[k]={d:R.date,id:R.id,lb:R.label,at:Date.now(),dl:dlMs(),no:num||old.no||'',cars:R.cars.map(function(c){return {p:c.plate,dx:c.dx||'',j:c.j,g:c.g,df:c.df};})};
  try{dirty();}catch(e){}
}
function rDate(){var d=$('tgDate');return (d&&d.value)||isoLocal(new Date(Date.now()-864e5));}
function okDist(id){return id&&id!=='all'&&!/^andijon shahar/i.test(distName(id));}
function mLab(id){return (split()||(id&&grpOn(id)))?'DXSH bo\'yicha alohida rasmlar'+(id&&grpOn(id)?', guruhdagi DXSH mavzulariga':''):'tuman bo\'yicha bitta rasm';}
async function sendCur(){
  var id=CUR.sDist,date=rDate();
  if(!id||id==='all'){st('Avval yuqoridagi «Tuman bo\'yicha filtr» dan tumanni tanlang.');return;}
  if(!okDist(id)){st('Andijon shahar uchun xabar yuborilmaydi.');return;}
  var b=$('tqOne');b.disabled=true;st('⏳ Tayyorlanmoqda va yuborilmoqda…');
  try{var R=analyze(id,date),force=false;
    if(R.cars.length&&wasSent(R)){if(!confirm('Bu hisobot (yoki uning bir qismi) allaqachon yuborilgan.\n\nOK — hammasini qayta yuborish, Bekor — faqat yuborilmaganlarini.'))force=false;else force=true;}
    var r=await sendOne(id,date,force,R);
    st(r.none?('✅ '+distName(id)+' — '+ddmm(date)+': GPS tasdiqlamagan qatnov yo\'q, xabar yuborilmadi.')
      :('✅ '+distName(id)+' — '+ddmm(date)+': '+r.sent+' ta xabar yuborildi ('+mLab(id)+')'+(r.skip?', '+r.skip+' tasi oldin yuborilgan':'')+'.'));
  }catch(e){st('❌ Yuborilmadi: '+(e.message||e));}finally{b.disabled=false;}
}
async function sendAll(){
  var date=rDate(),list=(DB.districts||[]).filter(function(d){return d.active!==false&&okDist(d.id);});
  var has=list.map(function(d){return {d:d,R:analyze(d.id,date)};}).filter(function(x){return x.R.cars.length;});
  if(!has.length){st('✅ '+ddmm(date)+': hech bir tumanda GPS tasdiqlamagan qatnov yo\'q.');return;}
  var n=0;has.forEach(function(x){n+=parts(x.R).length;});
  var was=has.filter(function(x){return wasSent(x.R);});
  var msg=ddmm(date)+' holati bo\'yicha '+has.length+' ta tumanga «GPS tasdiqlamagan qatnovlar» xabari yuboriladi ('+mLab()+', jami '+n+' ta rasm): '+has.map(function(x){return x.d.name+' ('+x.R.trips+')';}).join(', ')+'.'+(was.length?'\n\n'+was.length+' ta tumanga oldin yuborilgan. OK — hammasini yuborish, Bekor — faqat yangilarini.':'\n\nDavom etamizmi?');
  var force=false;if(was.length){force=confirm(msg);}else if(!confirm(msg))return;
  var b=$('tqAll');b.disabled=true;var ok=0,sk=0,fail=[];
  for(var i=0;i<has.length;i++){
    st('⏳ '+(i+1)+'/'+has.length+': '+has[i].d.name+'…');
    try{var r=await sendOne(has[i].d.id,date,force,has[i].R);ok+=r.sent;sk+=r.skip;}catch(e){fail.push(has[i].d.name+' ('+(e.message||e)+')');}
    if(i<has.length-1)await new Promise(function(res){setTimeout(res,1500);});
  }
  st('Tugadi: '+ok+' ta xabar yuborildi'+(sk?', '+sk+' tasi oldin yuborilgan (o\'tkazildi)':'')+(fail.length?'. Xato: '+fail.join('; '):'.'));b.disabled=false;
}
function prevCss(){
  if($('tqPrevCss'))return;var c=document.createElement('style');c.id='tqPrevCss';
  c.textContent='#tqPrev{position:fixed!important;inset:0!important;z-index:2147483000!important;background:rgba(2,6,23,.88)!important;backdrop-filter:blur(4px);overflow:auto!important;padding:0 16px 30px!important;margin:0!important;text-align:center;font-family:system-ui,"Segoe UI",Arial,sans-serif!important}'
   +'#tqPrev .tq-bar{position:sticky;top:0;z-index:2;display:flex;gap:10px;align-items:center;margin:0 -16px 16px;padding:12px max(16px,calc(50% - 550px));background:rgba(2,6,23,.97)!important;border-bottom:1px solid #1e293b!important}'
   +'#tqPrev .tq-cnt{margin-right:auto;color:#e2e8f0!important;font-weight:700;font-size:15px;background:rgba(15,23,42,.9)!important;border:1px solid #334155!important;border-radius:999px;padding:7px 14px}'
   +'#tqPrev .tq-b{border:0!important;border-radius:999px!important;padding:10px 18px!important;font-weight:800!important;font-size:14.5px!important;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.35)}'
   +'#tqPrev .tq-send{background:#16a34a!important;color:#fff!important}#tqPrev .tq-x{background:#fff!important;color:#0f172a!important}'
   +'#tqPrev .tq-item{max-width:1240px;overflow-x:auto;margin:0 auto 26px;text-align:left}'
   +'#tqPrev .tq-h{color:#cbd5e1!important;font-weight:800;font-size:14px;margin:0 0 8px;letter-spacing:.3px}'
   +'#tqPrev .tq-img{display:block;width:100%;cursor:zoom-in;background:#fff!important;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.45)}'
   +'#tqPrev .tq-tg{margin:14px 0 0;max-width:640px;background:#ffffff!important;color:#0f172a!important;border-radius:18px 18px 18px 6px;padding:14px 16px 10px;font:15px/1.5 system-ui,"Segoe UI",Arial,sans-serif!important;box-shadow:0 6px 20px rgba(0,0,0,.35);white-space:normal;word-wrap:break-word}'
   +'#tqPrev .tq-tg b{font-weight:800!important;color:#0f172a!important}#tqPrev .tq-tg *{background:transparent!important}'
   +'#tqPrev .tq-tgh{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:800;color:#2481cc!important;margin-bottom:6px}'
   +'#tqPrev .tq-tm{text-align:right;font-size:12px;color:#64748b!important;margin-top:6px}';
  document.head.appendChild(c);
}
async function preview(){
  var id=CUR.sDist,date=rDate();
  if(!id||id==='all'){st('Avval yuqoridagi «Tuman bo\'yicha filtr» dan tumanni tanlang.');return;}
  var R=analyze(id,date);
  if(!R.cars.length){st('✅ '+distName(id)+' — '+ddmm(date)+': GPS tasdiqlamagan qatnov yo\'q.');return;}
  st('⏳ Rasm tayyorlanmoqda…');
  var urls=[],TLX=lang();
  try{var P=parts(R),h='',nn=String(noNext());
    for(var i=0;i<P.length;i++){P[i].no=P.length>1?nn+'/'+(i+1):nn;var img=await makeImg(P[i]),u=URL.createObjectURL(img.blob);urls.push(u);
      /* Telegram'ga aynan shu matn ketadi: tanlangan yozuvda (kirill/lotin), qalin joylari bilan */
      var cap=caption(P[i]);if(window.__pgCyrHtmlAs)cap=window.__pgCyrHtmlAs(cap,TLX);
      h+='<div class="tq-item"><div class="tq-h">'+(i+1)+'/'+P.length+' · '+E(P[i].dx||P[i].label)+'</div><img class="tq-img" src="'+u+'">'
        +'<div class="tq-tg"><div class="tq-tgh">✈️ Telegram xabari matni</div>'+cap.replace(/\n/g,'<br>')+'<div class="tq-tm">'+(TLX==='cyr'?'Кирилл':'Lotin')+' yozuvi</div></div></div>';}
    prevCss();
    var w=document.createElement('div');w.id='tqPrev';w.setAttribute('data-nocyr','1');
    w.innerHTML='<div class="tq-bar"><span class="tq-cnt">'+P.length+' ta xabar · '+mLab()+'</span><button type="button" class="tq-b tq-send" id="tqPrevSend">📨 Telegramga yuborish</button><button type="button" class="tq-b tq-x" id="tqPrevX">✕ Yopish</button></div>'+h;
    document.body.appendChild(w);w.querySelectorAll('.tq-img').forEach(zoomable);var ov=document.body.style.overflow;document.body.style.overflow='hidden';
    var close=function(){urls.forEach(function(u){URL.revokeObjectURL(u);});w.remove();document.body.style.overflow=ov;document.removeEventListener('keydown',esc);};
    var esc=function(e){if(e.key==='Escape')close();};document.addEventListener('keydown',esc);
    $('tqPrevX').onclick=close;$('tqPrevSend').onclick=function(){close();sendCur();};
    st('Ko\'rib chiqing: '+P.length+' ta rasm va xabar matni ochildi.');
  }catch(e){urls.forEach(function(u){URL.revokeObjectURL(u);});st('❌ Rasm tayyorlanmadi: '+(e.message||e));}
}
function ui(){
  var card=$('tgCard');if(!card||$('tqBox'))return;
  var c=dlCfg(),box=document.createElement('div');box.id='tqBox';
  box.style.cssText='border:2px solid #c2410c;border-radius:12px;padding:12px 14px;margin:12px 0';
  box.innerHTML='<div style="font-weight:800;color:#c2410c;margin-bottom:4px">🟠 Xodimlarga: GPS tasdiqlamagan qatnovlar (daftarda bor, GPS ko\'rmagan)</div>'
   +'<div class="hint">«Hisobot sanasi» bo\'yicha har bir tumanning daftarga ortiqcha yozilgan (GPS ko\'rmagan) qatnovlari DXSH va mashina kesimida rasm qilib yuboriladi. GPS ko\'rgan qatnovlar kirgan va chiqqan soati bilan, ortiqchasi «noaniq» deb ko\'rsatiladi. Muddatda javob berilmasa, poligon bosh mutaxassisi bo\'yicha bildirgi.</div>'
   +'<div class="row" style="gap:10px;align-items:center;margin:8px 0;flex-wrap:wrap"><label>Rasm:</label>'
   +'<select id="tqDesign"><option value="rasmiy">Rasmiy hujjat (maʼlumotnoma)</option><option value="zamonaviy">Zamonaviy kartochka</option></select>'
   +'<select id="tqSplit"><option value="tuman">Tuman bo\'yicha bitta rasm (DXSH guruhlari bilan)</option><option value="dxsh">Har bir DXSH uchun alohida rasm</option></select>'
   +'<select id="tqSendMode" title="Telegram rasmni siqadi: aniq nusxa alohida fayl bo\'lib ketadi"><option value="both">Rasm + aniq fayl (tavsiya)</option><option value="doc">Faqat aniq fayl</option><option value="photo">Faqat rasm</option></select></div>'
   +'<div class="row" style="gap:10px;align-items:center;margin:8px 0;flex-wrap:wrap">'
   +'<button class="btn ghost" id="tqPrevB">👁 Ko\'rib chiqish (tanlangan tuman)</button>'
   +'<button class="btn blue" id="tqOne">📨 Tanlangan tuman</button>'
   +'<button class="btn gold" id="tqAll">📨 Hamma tumanlar (alohida-alohida)</button></div>'
   +'<div class="row" style="gap:10px;align-items:center;margin:4px 0;flex-wrap:wrap"><label>Javob muddati:</label>'
   +'<select id="tqDlDay"><option value="0">bugun</option><option value="1">ertaga</option></select>'
   +'<input type="time" id="tqDlTime" style="width:120px"> <span class="hint" style="display:inline">gacha (standart: bugun 18:00)</span></div>'
   +'<div class="row" style="gap:10px;align-items:center;margin:4px 0;flex-wrap:wrap"><label>Keyingi hujjat №:</label><input type="number" id="tqNoNext" min="1" style="width:90px"> <span class="hint" style="display:inline">maʼlumotnoma, javob natijasi va bildirgiga tartib bilan avtomatik qo\'yiladi (har yil 1 dan)</span></div>'
   +'<div class="hint" id="tqStatus"></div>';
  var stEl=$('tgStatus');if(stEl&&stEl.parentNode===card)card.insertBefore(box,stEl);else card.appendChild(box);
  $('tqDesign').value=design();$('tqDesign').onchange=function(){DB.meta.tqDesign=this.value;try{dirty();}catch(e){}};
  $('tqSplit').value=split()?'dxsh':'tuman';$('tqSendMode').value=sendMode();$('tqSendMode').onchange=function(){DB.meta.tqSendMode=this.value;try{dirty();}catch(e){}};
  $('tqSplit').onchange=function(){DB.meta.tqSplit=this.value;try{dirty();}catch(e){}};
  $('tqDlDay').value=String(c.d>1?1:c.d);$('tqDlTime').value=c.t;
  $('tqDlDay').onchange=function(){DB.meta.tqDlDay=+this.value;try{dirty();}catch(e){}};
  $('tqDlTime').onchange=function(){if(/^\d{1,2}:\d{2}$/.test(this.value)){DB.meta.tqDlTime=this.value;try{dirty();}catch(e){}}};
  try{var md=$('tgMissDesign');if(md){md.value=(DB.meta||{}).tqMissDesign||design();md.onchange=function(){DB.meta.tqMissDesign=this.value;try{dirty();}catch(e){}};}}catch(e){}$('tqNoNext').value=noNext();$('tqNoNext').onchange=function(){noSet(this.value);this.value=noNext();};$('tqOne').onclick=sendCur;$('tqAll').onclick=sendAll;$('tqPrevB').onclick=preview;
}
var tries=0,iv=setInterval(function(){try{if(typeof DB!=='undefined'&&DB.meta&&$('tgCard')){ui();if($('tqBox'))clearInterval(iv);}}catch(e){}if(++tries>600)clearInterval(iv);},500);
window.__pgTq={modern:modernHTML,noNext:noNext,noTake:noTake,postDoc:postDoc,sendMode:sendMode,E:E,head:docHead,from:docFrom,design:design,dlMs:dlMs,lang:lang,tgImg:tgImg,rDate:rDate,doc:buildDocHTML,missData:missData,missDoc:buildMissDocHTML,sub:subR,dxList:dxList,parts:parts,analyze:analyze,html:buildHTML,caption:caption,img:makeImg,send:sendOne,preview:preview};
})();
