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
function hh(s){var m=String(s||'').match(/(\d{1,2})[:.](\d{2})/);return m?(('0'+m[1]).slice(-2)+':'+m[2]):'';}
function dlCfg(){var m=(typeof DB!=='undefined'&&DB.meta)||{};var t=String(m.tqDlTime||'18:00');if(!/^\d{1,2}:\d{2}$/.test(t))t='18:00';var d=+(m.tqDlDay||0);if(!(d>=0&&d<=7))d=0;return {t:t,d:d};}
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
            +'<span style="font-size:12.5px;font-weight:800;color:#047857;letter-spacing:.4px;margin-right:5px">CHIQDI</span><span style="font-weight:900;font-size:19px;color:#064e3b">'+E(t.t2||'—')+'</span></div>'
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
   +'<div style="flex:1;background:#fff7ed;border:1px solid #fed7aa;border-radius:16px;padding:14px 16px"><div style="font-size:26px;line-height:1">👤</div><div style="font-weight:900;font-size:16.5px;color:#9a3412;margin:8px 0 4px">Javobgarlar</div><div style="font-size:15px;color:#334155;line-height:1.45">Ortiqcha yozilgan qatnov uchun <b>poligon bosh mutaxassisi va poligon qorovuli</b> javobgar.</div></div>'
   +'<div style="flex:1;background:#f5f3ff;border:1px solid #ddd6fe;border-radius:16px;padding:14px 16px"><div style="font-size:26px;line-height:1">⚖️</div><div style="font-weight:900;font-size:16.5px;color:#5b21b6;margin:8px 0 4px">Intizomiy jazo</div><div style="font-size:15px;color:#334155;line-height:1.45">GPS ko\'rmagan mashina xodim tomonidan daftarga yozib qo\'yilgan bo\'lsa, <b>intizomiy jazo qo\'llaniladi</b>.</div></div>'
   +'</div>'
   +'<div style="margin-top:14px;display:flex;align-items:center;gap:14px;background:linear-gradient(90deg,#ea580c,#e11d48);border-radius:14px;padding:12px 18px;color:#fff">'
   +'<div style="font-size:28px">⏳</div><div style="font-size:16px;line-height:1.45;color:#fff"><b style="font-size:19px;color:#fff">Javob muddati: '+dl.rel+', '+dl.date+' soat '+dl.time+' gacha</b><br>Muddatda javob berilmasa, poligon bosh mutaxassisi va poligon qorovuli bo\'yicha rahbar nomiga bildirgi kiritiladi.</div></div>'
   +'</div>'
   +'<div style="margin-top:10px;font-size:13px;color:#64748b">Daftarda aniq kirish vaqti yozilmagani uchun GPS ko\'rgan qatnovlar kirgan va chiqqan soati bilan «✓», daftardagi ortiqchasi «noaniq» deb ko\'rsatildi.</div></div></div>';
}
function tgImg(html,w,sc){return new Promise(function(res,rej){
  if(!__libH2C())return rej(new Error('Rasm kutubxonasi yuklanmadi'));
  var host=document.createElement('div');host.style.cssText='position:fixed;left:-99999px;top:0;background:#fff;width:'+w+'px';host.setAttribute('data-nocyr','1');host.innerHTML=html;document.body.appendChild(host);
  html2canvas(host,{scale:sc||2,backgroundColor:'#ffffff',useCORS:true,imageTimeout:0,logging:false}).then(function(c){host.remove();c.toBlob(function(b){b?res({blob:b,w:c.width,h:c.height}):rej(new Error('Rasm yaratilmadi'));},'image/png');}).catch(function(e){host.remove();rej(e);});
});}
function lang(){var l=$('tgLang');return (((l&&l.value)||(DB.meta||{}).tgLang)==='cyr')?'cyr':'new';}
function caption(R){
  var dl=dlText(),HR='━━━━━━━━━━━━━━━━━━',L=E(R.label);
  return '<b>Assalomu alaykum!</b>\n\n🟠 <b>GPS TASDIQLAMAGAN QATNOVLAR</b>\n'+HR+'\n📍 <b>'+L+'</b>'+(R.dx?'\n🏢 <b>'+E(R.dx)+'</b>':'')+'\n📅 Sana: <b>'+ddmm(R.date)+'</b>\n\n'
   +'📊 <b>Tekshiruv natijasi:</b>\nKunlik daftarga yozilgan <b>'+R.cars.length+' ta mashinaning '+R.trips+' ta qatnovi</b> GPS maʼlumotlarida <b>tasdiqlanmadi</b> (daftarga GPS ko\'rganidan ortiq yozilgan).\n\n'
   +'✍️ <b>Har bir noaniq qatnovni tekshiring:</b>\n✅ Mashina haqiqatan kirgan bo\'lsa — sababini yozib <b>tasdiqlang</b>.\n❌ Kirmagan bo\'lsa — <b>daftardan o\'chiring</b>.\n\n'
   +'👤 Ortiqcha yozilgan qatnovlar uchun <b>poligon bosh mutaxassisi va poligon qorovuli javobgar</b>.\n⚖️ GPS ko\'rmagan mashina xodim tomonidan daftarga yozib qo\'yilgan bo\'lsa, <b>intizomiy jazo qo\'llaniladi</b>.\n\n'
   +'<b>⏳ Javob muddati: '+dl.rel+', '+dl.date+' soat '+dl.time+' gacha</b>\n'+HR+'\n⚠️ Muddatda javob berilmasa, poligon bosh mutaxassisi va poligon qorovuli bo\'yicha <b>rahbar nomiga bildirgi kiritiladi</b>.';
}
async function makeImg(R){
  var TLX=lang(),html=buildHTML(R);
  if(window.__pgCyrHtmlAs)html=window.__pgCyrHtmlAs(html,TLX);
  var useDoc=((DB.meta||{}).tgMode||'doc')==='doc'||R.cars.length>14;
  var img=await tgImg(html,1400,useDoc?3:2);img.doc=useDoc;img.name='gps_tasdiqlamagan_'+R.id+(R.dx?'_'+String(R.dx).replace(/[^\w\u0400-\u04FF]+/g,'_').slice(0,30):'')+'_'+R.date+'.png';return img;
}
function split(){return ((DB.meta||{}).tqSplit)==='dxsh';}
/* yuboriladigan qismlar: tuman bo'yicha bitta yoki har bir DXSH uchun alohida */
function parts(R){return split()?dxList(R).map(function(dx){return subR(R,dx);}):[R];}
function key(R){return R.date+'|'+R.id+'|'+(R.dx||'*')+'|'+R.cars.map(function(c){return c.plate+':'+c.df;}).join(',');}
function wasSent(R){var s=(DB.meta||{}).tqSent||{};return parts(R).some(function(p){return s[key(p)];});}
async function sendOne(id,date,force,R0){
  var R=R0||analyze(id,date),o={sent:0,skip:0,none:!R.cars.length};if(o.none)return o;
  DB.meta.tqSent=DB.meta.tqSent||{};var P=parts(R);
  for(var i=0;i<P.length;i++){
    var k=key(P[i]);if(DB.meta.tqSent[k]&&!force){o.skip++;continue;}
    if(o.sent)await new Promise(function(res){setTimeout(res,1500);});
    var img=await makeImg(P[i]),cap=caption(P[i]);
    if(window.__pgCyrHtmlAs)cap=window.__pgCyrHtmlAs(cap,lang());
    await window.__tgPost(img,cap);
    DB.meta.tqSent[k]=Date.now();o.sent++;try{dirty();}catch(e){}
  }
  return o;
}
function rDate(){var d=$('tgDate');return (d&&d.value)||isoLocal(new Date(Date.now()-864e5));}
function okDist(id){return id&&id!=='all'&&!/^andijon shahar/i.test(distName(id));}
function mLab(){return split()?'DXSH bo\'yicha alohida rasmlar':'tuman bo\'yicha bitta rasm';}
async function sendCur(){
  var id=CUR.sDist,date=rDate();
  if(!id||id==='all'){st('Avval yuqoridagi «Tuman bo\'yicha filtr» dan tumanni tanlang.');return;}
  if(!okDist(id)){st('Andijon shahar uchun xabar yuborilmaydi.');return;}
  var b=$('tqOne');b.disabled=true;st('⏳ Tayyorlanmoqda va yuborilmoqda…');
  try{var R=analyze(id,date),force=false;
    if(R.cars.length&&wasSent(R)){if(!confirm('Bu hisobot (yoki uning bir qismi) allaqachon yuborilgan.\n\nOK — hammasini qayta yuborish, Bekor — faqat yuborilmaganlarini.'))force=false;else force=true;}
    var r=await sendOne(id,date,force,R);
    st(r.none?('✅ '+distName(id)+' — '+ddmm(date)+': GPS tasdiqlamagan qatnov yo\'q, xabar yuborilmadi.')
      :('✅ '+distName(id)+' — '+ddmm(date)+': '+r.sent+' ta xabar yuborildi ('+mLab()+')'+(r.skip?', '+r.skip+' tasi oldin yuborilgan':'')+'.'));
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
async function preview(){
  var id=CUR.sDist,date=rDate();
  if(!id||id==='all'){st('Avval yuqoridagi «Tuman bo\'yicha filtr» dan tumanni tanlang.');return;}
  var R=analyze(id,date);
  if(!R.cars.length){st('✅ '+distName(id)+' — '+ddmm(date)+': GPS tasdiqlamagan qatnov yo\'q.');return;}
  st('⏳ Rasm tayyorlanmoqda…');
  var urls=[];
  try{var P=parts(R),h='';
    for(var i=0;i<P.length;i++){var img=await makeImg(P[i]),u=URL.createObjectURL(img.blob);urls.push(u);
      h+='<img src="'+u+'" style="max-width:1100px;width:100%;background:#fff;border-radius:8px;display:block;margin:0 auto 8px"><pre style="max-width:1100px;margin:0 auto 18px;text-align:left;white-space:pre-wrap;background:#fff;color:#222;border-radius:8px;padding:12px;font:14px system-ui">'+E(caption(P[i]).replace(/<[^>]+>/g,''))+'</pre>';}
    var w=document.createElement('div');w.id='tqPrev';w.style.cssText='position:fixed;inset:0;z-index:100005;background:rgba(0,0,0,.75);overflow:auto;padding:20px;text-align:center';
    w.innerHTML='<div style="margin:0 auto 10px;max-width:1100px;display:flex;gap:10px;align-items:center;justify-content:flex-end"><span style="color:#fff;margin-right:auto">'+P.length+' ta xabar · '+mLab()+'</span><button class="btn gold" id="tqPrevSend">📨 Telegramga yuborish</button><button class="btn ghost" id="tqPrevX">✕ Yopish</button></div>'+h;
    document.body.appendChild(w);
    var close=function(){urls.forEach(function(u){URL.revokeObjectURL(u);});w.remove();};
    $('tqPrevX').onclick=close;$('tqPrevSend').onclick=function(){close();sendCur();};
    st('Ko\'rib chiqing: '+P.length+' ta rasm va xabar matni ochildi.');
  }catch(e){urls.forEach(function(u){URL.revokeObjectURL(u);});st('❌ Rasm tayyorlanmadi: '+(e.message||e));}
}
function ui(){
  var card=$('tgCard');if(!card||$('tqBox'))return;
  var c=dlCfg(),box=document.createElement('div');box.id='tqBox';
  box.style.cssText='border:2px solid #c2410c;border-radius:12px;padding:12px 14px;margin:12px 0';
  box.innerHTML='<div style="font-weight:800;color:#c2410c;margin-bottom:4px">🟠 Xodimlarga: GPS tasdiqlamagan qatnovlar (daftarda bor, GPS ko\'rmagan)</div>'
   +'<div class="hint">«Hisobot sanasi» bo\'yicha har bir tumanning daftarga ortiqcha yozilgan (GPS ko\'rmagan) qatnovlari DXSH va mashina kesimida rasm qilib yuboriladi. GPS ko\'rgan qatnovlar kirgan va chiqqan soati bilan, ortiqchasi «noaniq» deb ko\'rsatiladi. Muddatda javob berilmasa, poligon bosh mutaxassisi va qorovuli bo\'yicha bildirgi.</div>'
   +'<div class="row" style="gap:10px;align-items:center;margin:8px 0;flex-wrap:wrap"><label>Rasm:</label>'
   +'<select id="tqSplit"><option value="tuman">Tuman bo\'yicha bitta rasm (DXSH guruhlari bilan)</option><option value="dxsh">Har bir DXSH uchun alohida rasm</option></select></div>'
   +'<div class="row" style="gap:10px;align-items:center;margin:8px 0;flex-wrap:wrap">'
   +'<button class="btn ghost" id="tqPrevB">👁 Ko\'rib chiqish (tanlangan tuman)</button>'
   +'<button class="btn blue" id="tqOne">📨 Tanlangan tuman</button>'
   +'<button class="btn gold" id="tqAll">📨 Hamma tumanlar (alohida-alohida)</button></div>'
   +'<div class="row" style="gap:10px;align-items:center;margin:4px 0;flex-wrap:wrap"><label>Javob muddati:</label>'
   +'<select id="tqDlDay"><option value="0">bugun</option><option value="1">ertaga</option></select>'
   +'<input type="time" id="tqDlTime" style="width:120px"> <span class="hint" style="display:inline">gacha (standart: bugun 18:00)</span></div>'
   +'<div class="hint" id="tqStatus"></div>';
  var stEl=$('tgStatus');if(stEl&&stEl.parentNode===card)card.insertBefore(box,stEl);else card.appendChild(box);
  $('tqSplit').value=split()?'dxsh':'tuman';
  $('tqSplit').onchange=function(){DB.meta.tqSplit=this.value;try{dirty();}catch(e){}};
  $('tqDlDay').value=String(c.d>1?1:c.d);$('tqDlTime').value=c.t;
  $('tqDlDay').onchange=function(){DB.meta.tqDlDay=+this.value;try{dirty();}catch(e){}};
  $('tqDlTime').onchange=function(){if(/^\d{1,2}:\d{2}$/.test(this.value)){DB.meta.tqDlTime=this.value;try{dirty();}catch(e){}}};
  $('tqOne').onclick=sendCur;$('tqAll').onclick=sendAll;$('tqPrevB').onclick=preview;
}
var tries=0,iv=setInterval(function(){try{if(typeof DB!=='undefined'&&DB.meta&&$('tgCard')){ui();if($('tqBox'))clearInterval(iv);}}catch(e){}if(++tries>600)clearInterval(iv);},500);
window.__pgTq={sub:subR,dxList:dxList,parts:parts,analyze:analyze,html:buildHTML,caption:caption,img:makeImg,send:sendOne,preview:preview};
})();
