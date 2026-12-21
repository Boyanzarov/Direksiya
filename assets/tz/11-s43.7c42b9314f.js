
(function(){
function st(m){var e=document.getElementById('tgStatus');if(e)e.textContent=m;}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function yesterday(){return isoLocal(new Date(Date.now()-86400000));}
function tgPrepare(id,date){
  var d0=CUR.date,s0=CUR.sDist;
  try{CUR.date=date;CUR.sDist=id;
    var r=missingVisitsRows();
    var label=distName(id);
    return {rows:r.rows,bad:r.bad,label:label,html:r.rows.length?buildMissingVisitsHTML(r.rows,r.bad,label,true):'',thanks:tgThanksHTML(label,date)};
  }finally{CUR.date=d0;CUR.sDist=s0;}
}
function tgThanksHTML(label,date){
  var logo=(document.querySelector('.letterhead img')||{}).src||'';
  return '<div style="width:1200px;box-sizing:border-box;padding:46px 60px 50px;font-family:\'Segoe UI\',Arial,sans-serif;background:#fff;color:#16332b;border:12px solid #1e6e5a;-webkit-font-smoothing:antialiased">'
  +'<div style="display:flex;align-items:center;gap:20px;border-bottom:5px solid #1e6e5a;padding-bottom:20px">'+(logo?'<img src="'+logo+'" style="width:84px;height:92px;object-fit:cover;border-radius:10px">':'')
  +'<div style="font-weight:800;font-size:23px;text-transform:uppercase;line-height:1.35;color:#0f3d30">"Chiqindi poligonlarini boshqarish direksiyasi" davlat muassasasi<br><span style="font-weight:700;color:#255c4c;font-size:21px">Andijon viloyat hududiy boshqarmasi</span></div></div>'
  +'<div style="text-align:center;margin-top:44px;font-size:22px;font-weight:700;color:#255c4c;letter-spacing:2px;text-transform:uppercase">Minnatdorchilik</div>'
  +'<div style="text-align:center;margin-top:12px;font-size:40px;font-weight:900;color:#0a2e24;line-height:1.25">'+esc(label)+'<br>poligon mutaxassislariga</div>'
  +'<div style="text-align:center;margin-top:28px;font-size:32px;font-weight:900;color:#1e6e5a">'+ddmm(date)+' holatiga</div><div style="margin:14px auto 0;max-width:900px;text-align:center;font-size:25px;line-height:1.55;color:#16332b">GPS ma\'lumotlari va kunlik daftar to\'liq mos keldi. Barcha qatnovlar o\'z vaqtida va to\'g\'ri qayd etilgani uchun chuqur minnatdorchilik bildiramiz. Sizning mas\'uliyatli va intizomli ishingiz uchun tashakkur!</div>'
  +'<div style="margin-top:50px;display:flex;justify-content:flex-end"><div style="text-align:center"><div style="font-size:19px;font-weight:700;color:#255c4c">Boshqarma boshlig\'i</div><div style="margin-top:6px;font-size:30px;font-weight:900;color:#0a2e24;border-top:3px solid #1e6e5a;padding-top:6px">A.Artikov</div></div></div></div>';
}
/* v8.18.1: rasmiy hujjat rasmlari tiniq bo'lsin — yozuvlar biroz kattaroq va to'q (kulrang emas), rasm 3x (telefon xotirasi chegarasida) */
/* v8.18.5: telefonda butun sahifa ko'rinishida ham o'qilsin — yozuvlar ~1.3 barobar katta, qora, harf chiziqlari biroz qalinroq, chetlar torroq */
function crisp(h){var cy=(String(h).match(/[\u0400-\u04FF]/g)||[]).length>200;return '<div style="text-shadow:'+(cy?'0.55px 0 0 currentColor,0 0.3px 0 currentColor,0.25px 0.25px 0 currentColor':'0.35px 0 0 currentColor,0 0.2px 0 currentColor')+'">'+String(h).replace(/font-size:([\d.]+)px/g,function(m,n){n=+n;var k=n<14?1.4:n<20?1.32:n<24?1.2:1.1;return 'font-size:'+(Math.round(n*k*2)/2)+'px';}).replace(/padding:56px 7[08]px 50px/g,'padding:40px 44px 40px').replace(/color:#(?:555|666|64748b|475569|6b7280|94a3b8|333|334155|1f2937)\b/gi,'color:#000').replace(/color:#111\b/gi,'color:#000').replace(/\s·\s(\d+(?:[.,]\d+)?)\s(м³|m³)/g,'&nbsp;·&nbsp;$1&nbsp;$2')+'</div>';}
window.__pgCrisp=crisp;
function tgImg(html,w,sc){return new Promise(function(res,rej){
  if(!__libH2C())return rej(new Error('Rasm kutubxonasi yuklanmadi'));
  var host=document.createElement('div');host.style.cssText='position:fixed;left:-99999px;top:0;background:#fff;width:'+w+'px';host.setAttribute('data-nocyr','1');if(sc==='hi')html=crisp(html);host.innerHTML=html;document.body.appendChild(host);
  if(sc==='hi'){var hh=host.offsetHeight||1400;sc=Math.max(2,Math.min(3,Math.sqrt(16e6/(w*hh))));}
  html2canvas(host,{scale:sc||2,backgroundColor:'#ffffff',useCORS:true,imageTimeout:0,logging:false}).then(function(c){host.remove();c.toBlob(function(b){b?res({blob:b,w:c.width,h:c.height}):rej(new Error('Rasm yaratilmadi'));},'image/png');}).catch(function(e){host.remove();rej(e);});
});}
window.__tgPost=tgPost;
async function tgPost(img,caption){
  var url=((DB.meta||{}).tgUrl||'https://direksiyapoligonbot.rumaysoyim.workers.dev').trim().replace(/\/$/,'');
  if(!url)throw new Error('Server manzili kiritilmagan');
  if(!window.__fbToken)throw new Error('Tizimga kirilmagan');
  var tok=await window.__fbToken();
  /* v8.19: tuman guruhi / DXSH mavzusi (Solishtirish → Telegram → «Tuman guruhlari»). Sozlanmagan bo'lsa — avvalgidek shaxsiy chatga. */
  var rt=null;try{if(window.__pgTgRoute)rt=await window.__pgTgRoute();}catch(e){rt=null;}
  var mk=function(){var fd=new FormData();fd.append('photo',img.blob,img.name||'hisobot.png');fd.append('caption',caption);fd.append('html','1');fd.append('mode',(img.doc||(img.w+img.h)>9000)?'document':'photo');
    if(rt&&rt.chat){fd.append('chat',rt.chat);if(rt.thread)fd.append('thread',String(rt.thread));if(rt.copy)fd.append('copy','1');}return fd;};
  var r=await fetch(url+'/send',{method:'POST',headers:{Authorization:'Bearer '+tok},body:mk()});
  var j={};try{j=await r.json();}catch(e){}
  if(rt&&rt.chat&&j&&j.code==='topic'&&window.__pgTgTopicReset){try{rt=await window.__pgTgTopicReset(rt);}catch(e){rt=null;}r=await fetch(url+'/send',{method:'POST',headers:{Authorization:'Bearer '+tok},body:mk()});j={};try{j=await r.json();}catch(e){}}
  if(r.ok&&j.ok&&rt&&rt.chat&&window.__pgTgSent)try{window.__pgTgSent(rt,j);}catch(e){}
  if(!r.ok||!j.ok){var em=j.error||('Server javobi: '+r.status);if(/Internal Server Error|Telegram serveri|PHOTO_|dimension/i.test(em))em+=' — «Yuborish turi» ni «📎 Fayl» ga o\'zgartirib qayta urinib ko\'ring (yoki worker.js ni v4.12 ga yangilang: u o\'zi qayta uradi va fayl sifatida yuboradi)';throw new Error(em);}
}
function tgKey(id,date,p){p=p||tgPrepare(id,date);var ok=p.rows.length===0;return date+'|'+id+'|'+(ok?'ok':p.rows.length+':'+p.bad.map(function(b){return b.plate;}).join(','));}
/* v8.19: shu tuman uchun yuboriladigan hamma narsa tuman guruhiga boradi (sozlangan bo'lsa) */
async function tgSendOne(id,date,force){var o=window.__tgRoute;window.__tgRoute=null;try{   /* v8.21.1: yozilmagan qatnovlar ro'yxati tuman guruhiga emas — avvalgidek bot chatiga */return await tgSendOne0(id,date,force);}finally{window.__tgRoute=o||null;}}
/* v8.19: tuman guruhi DXSH mavzulari bilan ulangan bo'lsa — yozilmagan qatnovlar har DXSH uchun alohida (o'z mavzusiga) */
function cleanMx(s){return String(s||'').replace(/\s*\([^)]*\)\s*$/,'');}
function grpDxs(id,date){if(!window.__tgRoute||!(window.__pgTgGrpOn&&window.__pgTgGrpOn(id)))return [''];var o=[],sd={};try{window.__pgTq.missData(id,date).cars.forEach(function(c){var k=cleanMx(c.dx);if(!sd[k]){sd[k]=1;o.push(k);}});}catch(e){}return o.length?o:[''];}
function onlyDx(M,dx,n){if(dx||n<2)return M;var c=M.cars.filter(function(x){return !cleanMx(x.dx);}),t=0;c.forEach(function(x){t+=(x.t||[]).length;});return Object.assign({},M,{cars:c,trips:t});}   /* DXSH siz mashinalar — alohida */
function grpCap(cap,dx,TLX){if(!dx)return cap;var c='🏢 <b>'+esc(dx)+'</b>\n'+cap;return window.__pgCyrHtmlAs?window.__pgCyrHtmlAs(c,TLX):c;}
async function tgSendOne0(id,date,force){
  var p=tgPrepare(id,date),ok=p.rows.length===0,m=p.bad.length;
  var key=tgKey(id,date,p);
  DB.meta.tgSent=DB.meta.tgSent||{};
  if(DB.meta.tgSent[key]&&!force)return 'skip';
  var L=esc(p.label),D=ddmm(date);
  var __tl=document.getElementById('tgLang'),TLX=(((__tl&&__tl.value)||(DB.meta||{}).tgLang)==='cyr')?'cyr':'new',CAPRAW=true;
  var cap=ok?('<b>Assalomu alaykum!</b>\n\n✅ <b>'+L+'</b> — <b>'+D+'</b> holatiga barcha qatnovlar daftarga yozilgan.\nPoligon mutaxassislariga minnatdorchilik bildiramiz. 🙏')
    :(function(){
      /* Muddat: 0 = bugunning o'zida (xabar yuborilgan kun). Xabar turi: 'ogoh' — qisqa ogohlantirish (standart), 'kecha' — batafsil, 'std' — oldingi ko'rinish */
      var mt=(DB.meta||{}),tpl=mt.tgTpl||'ogoh',dn=(mt.tgTpl&&mt.tgDays!=null&&mt.tgDays!=='')?+mt.tgDays:(tpl==='std'?3:0);if(!(dn>=0))dn=0;
      var DL=ddmm(isoLocal(new Date(Date.now()+dn*86400000))),DLs=DL+(dn===0?' (bugun)':' ('+dn+' kun)');
      if(tpl==='std')return '<b>Assalomu alaykum!</b>\n\n📋 <b>'+D+'</b> holatiga <b>yozilmagan qatnovlar</b>\n📍 <b>'+L+'</b> — '+m+' ta mashina, '+p.rows.length+' ta qatnov\n\n<blockquote>❗ Ro\'yxatdagi mashinalar qatnovlari kunlik daftarga yozilishi shart.\n✍️ Iltimos, bugunoq yozib, daftar rasmini dalil sifatida yuboring.\n⏳ Oxirgi muddat — '+DLs+'. Muddatda yozilmasa, rahbarga bildirgi yoziladi.</blockquote>';
      var TD=ddmm(isoLocal(new Date()));CAPRAW=false;
      if(tpl==='ogoh'){var K=p.rows.length,DV=(dn===0?TD:DL);
        /* 8.4: yangi ko'rinish (foydalanuvchi namunasi bo'yicha) */
        var HR='━━━━━━━━━━━━━━━━━━';
        if(TLX==='cyr'){var LC0=(window.__pgCyrHtmlAs?window.__pgCyrHtmlAs(L,'cyr'):L);
          return 'Ассалому алайкум!\n\n🔴 <b>ОГОҲЛАНТИРИШ</b>\n'+HR+'\n📍 '+LC0+'\n📅 Сана: '+D+'\n\n📊 <b>Текширув натижаси:</b>\nGPS маълумотларида қайд этилган '+m+' та машинанинг '+K+' та қатнови кунлик дафтарга киритилмаган.\n\n⏳ <b>Бартараф этиш муддати: '+DV+(dn===0?' (бугун)':' ('+dn+' кун)')+'</b>\n✅ Камчиликни тузатиб, масъул ходимга топширинг.\n'+HR+'\n⚖ <b>Белгиланган муддатда бартараф этилмаган тақдирда, полигон бош мутахассисига нисбатан интизомий чора кўриш юзасидан раҳбариятга билдирги киритилади.</b>';}
        return 'Assalomu alaykum!\n\n🔴 <b>OGOHLANTIRIŞ</b>\n'+HR+'\n📍 '+L+'\n📅 Sana: '+D+'\n\n📊 <b>Tekşiruv natijasi:</b>\nGPS maʼlumotlarida qayd etilgan '+m+' ta maşinaning '+K+' ta qatnovi kunlik daftarga kiritilmagan.\n\n⏳ <b>Bartaraf etiş muddati: '+DV+(dn===0?' (bugun)':' ('+dn+' kun)')+'</b>\n✅ Kamçilikni tuzatib, masʼul xodimga topşiring.\n'+HR+'\n⚖ <b>Belgilangan muddatda bartaraf etilmagan taqdirda, poligon boş mutaxassisiga nisbatan intizomiy çora köriş yuzasidan rahbariyatga bildirgi kiritiladi.</b>';}
      if(TLX==='cyr'){var LC=(window.__pgCyrHtmlAs?window.__pgCyrHtmlAs(L,'cyr'):L),FIXC=(dn===0?'Камчиликни <b>бугуннинг ўзида, '+TD+'</b> куни бартараф этиб, масъул ходимга етказинг.':'Камчиликни <b>'+DL+'</b> кунигача бартараф этиб, масъул ходимга етказинг.');
        return '<b>Ассалому алайкум!</b>\n\n🗓 <b>'+D+'</b> кунги дафтарда <b>ёзилмаган қатновлар</b>\n📍 <b>'+LC+'</b> — '+m+' та машина, '+p.rows.length+' та қатнов\n\n<blockquote>❗ Дафтар GPS маълумотлари билан солиштирилди ва юқоридаги қатновлар ёзилмагани аниқланди.\n✍️ '+FIXC+'\n⏳ Охирги муддат — '+DL+(dn===0?' (бугун)':' ('+dn+' кун)')+'.\n⚠️ Маълумот тўлиқ ва тўғри тақдим этилмаса, масъул ходим томонидан маълумот бермаган ходим устидан раҳбарга билдирги ёзилади.</blockquote>';}
      var FIX=(dn===0?'Kamçilikni <b>bugunning özida, '+TD+'</b> kuni bartaraf etib, masʼul xodimga yetkazing.':'Kamçilikni <b>'+DL+'</b> kunigaça bartaraf etib, masʼul xodimga yetkazing.');
      return '<b>Assalomu alaykum!</b>\n\n🗓 <b>'+D+'</b> kungi daftarda <b>yozilmagan qatnovlar</b>\n📍 <b>'+L+'</b> — '+m+' ta maşina, '+p.rows.length+' ta qatnov\n\n<blockquote>❗ Daftar GPS maʼlumotlari bilan soliştirildi va yuqoridagi qatnovlar yozilmagani aniqlandi.\n✍️ '+FIX+'\n⏳ Oxirgi muddat — '+DLs+'.\n⚠️ Maʼlumot töliq va töğri taqdim etilmasa, masʼul xodim tomonidan maʼlumot bermagan xodim ustidan rahbarga bildirgi yoziladi.</blockquote>';
    })();
  /* Yozuv: 'new' — yangi lotin, 'cyr' — kirill (Telegram > Xabar yozuvi) */
  if(CAPRAW&&window.__pgCyrHtmlAs)cap=window.__pgCyrHtmlAs(cap,TLX);
  var useDoc=((DB.meta||{}).tgMode||'doc')==='doc'||(!ok&&p.rows.length>22);
  var html=ok?p.thanks:p.html.replace('width:1600px','width:1300px').replace(/font-size:\s*([\d.]+)px/g,function(_,n){return 'font-size:'+(parseFloat(n)*1.15).toFixed(1)+'px';});
  /* Rasm: pastdagi qizil quti xabarga mos (muddat + bildirgi) */
  var __W8=null;if(!ok&&((DB.meta||{}).tgTpl||'ogoh')!=='std'){var mt2=DB.meta||{},dn2=(mt2.tgTpl&&mt2.tgDays!=null&&mt2.tgDays!=='')?+mt2.tgDays:0;if(!(dn2>=0))dn2=0;var DL2=ddmm(isoLocal(new Date(Date.now()+dn2*86400000))),SF2=(dn2===0?' (bugun)':' ('+dn2+' kun)'),SF2c=(dn2===0?' (бугун)':' ('+dn2+' кун)');
    /* 8.4: rasmdagi qizil quti xabar bilan bir xil. Matn yozuvga o'girilmasligi uchun belgi qo'yib, keyin almashtiriladi. */
    __W8=(TLX==='cyr')?'⏳ <b>Бартараф этиш муддати: '+DL2+SF2c+'</b><br>✅ Камчиликни тузатиб, масъул ходимга топширинг.<br><br>⚖ <b>Белгиланган муддатда бартараф этилмаган тақдирда, полигон бош мутахассисига нисбатан интизомий чора кўриш юзасидан раҳбариятга билдирги киритилади.</b>'
      :'⏳ <b>Bartaraf etiş muddati: '+DL2+SF2+'</b><br>✅ Kamçilikni tuzatib, masʼul xodimga topşiring.<br><br>⚖ <b>Belgilangan muddatda bartaraf etilmagan taqdirda, poligon boş mutaxassisiga nisbatan intizomiy çora köriş yuzasidan rahbariyatga bildirgi kiritiladi.</b>';
    html=html.replace(/⚠️ Yuqorida qayd etilgan avtomobil\(lar\)[^<]*/,'⟦8040⟧');}
  if(window.__pgCyrHtmlAs)html=window.__pgCyrHtmlAs(html,TLX);
  if(__W8)html=html.split('⟦8040⟧').join(__W8);
  /* Yozuvni faqat «Xabar yozuvi» belgilaydi (TLX). Dastur tili bu yerga ta'sir qilmaydi: aks holda kirill matn qayta lotinga o'girilardi. */
  /* v8.17: «Rasmiy hujjat» ko'rinishi (Solishtirish → Telegram → Rasm). DXSH bo'yicha bo'lsa — har bir DXSH uchun alohida maʼlumotnoma. */
  var TQ=window.__pgTq;
  /* v8.18.10: yozilmagan qatnovlar rasmi alohida tanlanadi (Rasmiy / Zamonaviy / Ro'yxat). Tanlanmagan bo'lsa — «Rasm» tanlovi bo'yicha. */
  var MDZ=(DB.meta||{}).tqMissDesign||(TQ&&TQ.design?TQ.design():'');
  if(!ok&&TQ&&MDZ==='rasmiy'&&TQ.missDoc){
    var MD=TQ.missData(id,date),dxs=[''],MNUM=null;
    var GON=!!(window.__tgRoute&&window.__pgTgGrpOn&&window.__pgTgGrpOn(id));   /* v8.19: tuman guruhi — har DXSH o'z mavzusiga */
    if((DB.meta||{}).tqSplit==='dxsh'||GON){var sd={};dxs=[];MD.cars.forEach(function(c){var k=c.dx||'';if(!sd[k]){sd[k]=1;dxs.push(k);}});if(!dxs.length)dxs=[''];}
    for(var qi=0;qi<dxs.length;qi++){
      var MS=dxs[qi]?TQ.missData(id,date,dxs[qi]):onlyDx(MD,'',dxs.length);if(dxs.length>1&&!MS.cars.length)continue;
      if(TQ.noTake){if(qi===0||MNUM==null)MNUM=TQ.noTake();MS.no=dxs.length>1?MNUM+'/'+(qi+1):MNUM;}
      if(window.__tgRoute)window.__tgRoute.dx=(dxs.length>1||GON)?dxs[qi]:'';
      var hq=TQ.missDoc(MS);if(window.__pgCyrHtmlAs)hq=window.__pgCyrHtmlAs(hq,TLX);
      var qn='yozilmagan_'+id+(dxs[qi]?'_'+String(dxs[qi]).replace(/[^\w\u0400-\u04FF]+/g,'_').slice(0,30):'')+'_'+date+'.png';
      var cq=cap;if(GON&&dxs[qi]){cq='🏢 <b>'+esc(dxs[qi])+'</b>\n'+cap;if(window.__pgCyrHtmlAs)cq=window.__pgCyrHtmlAs(cq,TLX);}else if(qi>0){cq='🏢 <b>'+esc(dxs[qi])+'</b> — '+L+', '+D+' ('+(qi+1)+'/'+dxs.length+')';if(window.__pgCyrHtmlAs)cq=window.__pgCyrHtmlAs(cq,TLX);}
      if(qi>0)await new Promise(function(z){setTimeout(z,1500);});
      var c2='📎 Aniq nusxa (fayl): ochib kattalashtiring yoki chop eting.';if(window.__pgCyrHtmlAs)c2=window.__pgCyrHtmlAs(c2,TLX);
      if(TQ.postDoc)await TQ.postDoc(hq,1240,qn,cq,c2);else{var iq=await tgImg(hq,1240,'hi');iq.doc=true;iq.name=qn;await tgPost(iq,cq);}
    }
  }else if(!ok&&TQ&&MDZ==='zamonaviy'&&TQ.modern&&TQ.postDoc){
    /* v8.18.8: zamonaviy kartochka (telefon uchun) — rasm + aniq fayl */
    var GZ=grpDxs(id,date),cz='📎 Aniq nusxa (fayl): ochib kattalashtiring.';if(window.__pgCyrHtmlAs)cz=window.__pgCyrHtmlAs(cz,TLX);
    for(var zi=0;zi<GZ.length;zi++){var MZ=onlyDx(TQ.missData(id,date,GZ[zi]),GZ[zi],GZ.length);if(GZ.length>1&&!MZ.cars.length)continue;var hz=TQ.modern(MZ,'miss');if(window.__pgCyrHtmlAs)hz=window.__pgCyrHtmlAs(hz,TLX);
      if(window.__tgRoute)window.__tgRoute.dx=GZ[zi];if(zi)await new Promise(function(z){setTimeout(z,1500);});
      await TQ.postDoc(hz,1080,'yozilmagan_'+id+(GZ[zi]?'_'+String(GZ[zi]).replace(/[^\w\u0400-\u04FF]+/g,'_').slice(0,30):'')+'_'+date+'.png',grpCap(cap,GZ[zi],TLX),cz,true);}
  }else if(!ok&&TQ&&TQ.postDoc){
    /* Ro'yxat (jadval) — oldingi ko'rinish: rasm + aniq fayl */
    var cr='📎 Aniq nusxa (fayl): ochib kattalashtiring.';if(window.__pgCyrHtmlAs)cr=window.__pgCyrHtmlAs(cr,TLX);
    var GR=grpDxs(id,date);
    for(var ri=0;ri<GR.length;ri++){var hr=html;
      if(GR.length>1||GR[ri]){var RW=p.rows.filter(function(x){return cleanMx(x.mchj)===GR[ri];}),BD=p.bad.filter(function(x){return cleanMx(x.mchj)===GR[ri];});if(!RW.length)continue;
        var d0=CUR.date,s0=CUR.sDist;try{CUR.date=date;CUR.sDist=id;hr=buildMissingVisitsHTML(RW,BD,p.label,true).replace('width:1600px','width:1300px').replace(/font-size:\s*([\d.]+)px/g,function(_,n){return 'font-size:'+(parseFloat(n)*1.15).toFixed(1)+'px';});}finally{CUR.date=d0;CUR.sDist=s0;}
        if(__W8)hr=hr.replace(/⚠️ Yuqorida qayd etilgan avtomobil\(lar\)[^<]*/,'⟦8040⟧');if(window.__pgCyrHtmlAs)hr=window.__pgCyrHtmlAs(hr,TLX);if(__W8)hr=hr.split('⟦8040⟧').join(__W8);}
      hr=String(hr).replace(/color:var\(--pm-fg,\s*#fff\)/g,'color:#fff');
      if(window.__tgRoute)window.__tgRoute.dx=GR[ri];if(ri)await new Promise(function(z){setTimeout(z,1500);});
      await TQ.postDoc(hr,1300,'yozilmagan_'+id+(GR[ri]?'_'+String(GR[ri]).replace(/[^\w\u0400-\u04FF]+/g,'_').slice(0,30):'')+'_'+date+'.png',grpCap(cap,GR[ri],TLX),cr,true);}
  }else{
  if(ok&&window.__tgRoute)window.__tgRoute.dx='__gen';   /* v8.19: «hammasi yozilgan» — tuman bo'yicha natija, General ga */
  var img=await tgImg(html,ok?1200:1300,useDoc?3:2);img.doc=useDoc;
  await tgPost(img,cap);
  }
  DB.meta.tgSent[key]=Date.now();dirty();
  if(!ok){try{await window.__pgRemind(id,date,p);}catch(e){}}
  return ok?'thanks':'report';
}
window.tgSendCurrent=async function(){
  var date=document.getElementById('tgDate').value||yesterday(),id=CUR.sDist;
  if(!id||id==='all'){st('Avval yuqoridan tumanni tanlang.');return;}
  if(/^andijon shahar/i.test(distName(id))){st('Andijon shahar uchun xabar yuborilmaydi (faqat GPS ko\'rinadi).');return;}
  var b=document.getElementById('tgOne');b.disabled=true;st('⏳ Tayyorlanmoqda va yuborilmoqda…');
  try{var r=await tgSendOne(id,date,false);
    if(r==='skip'){if(confirm('Bu hisobot allaqachon yuborilgan. Yana yuborasizmi?')){r=await tgSendOne(id,date,true);}else{st('Bekor qilindi.');return;}}
    st('✅ Telegramga yuborildi: '+distName(id)+' — '+ddmm(date)+(r==='thanks'?' (minnatdorchilik)':' (yozilmagan qatnovlar)'));
  }catch(e){st('❌ Yuborilmadi: '+(e.message||e));}finally{b.disabled=false;}
};
window.tgSendAll=async function(){
  var date=document.getElementById('tgDate').value||yesterday();
  var list=(DB.districts||[]).filter(function(d){return d.active!==false&&!/^andijon shahar/i.test(d.name);});
  if(!list.length){st('Yuboriladigan tuman yo\'q.');return;}
  /* 8.6: oldin yuborilganlarni oldindan aniqlab, qayta yuborishni so'raymiz (avval jimgina o'tkazib yuborilardi) */
  var sentMap=(DB.meta||{}).tgSent||{},was=[];
  list.forEach(function(d){try{if(sentMap[tgKey(d.id,date)])was.push(d);}catch(e){}});
  var force=false;
  if(was.length){
    var msg=was.length===list.length?('Bu sana ('+ddmm(date)+') uchun '+list.length+' ta tumanning hammasi oldin yuborilgan.\n\nHammasi qayta yuborilsinmi?')
      :(ddmm(date)+' holati bo\'yicha '+list.length+' ta tuman uchun xabar yuboriladi.\n'+was.length+' ta tuman bu sana uchun oldin yuborilgan: '+was.map(function(d){return d.name;}).join(', ')+'.\n\nOK — hammasini yuborish (oldin yuborilganlar ham qayta).\nBekor qilish — faqat hali yuborilmaganlarni yuborish.');
    if(was.length===list.length){if(!confirm(msg)){st('Bekor qilindi.');return;}force=true;}
    else force=confirm(msg);
  }else if(!confirm(ddmm(date)+' holati bo\'yicha '+list.length+' ta tuman uchun xabar yuboriladi. Davom etamizmi?'))return;
  var b=document.getElementById('tgAll');b.disabled=true;var sent=0,skipped=0,fail=[];
  for(var i=0;i<list.length;i++){
    st('⏳ '+(i+1)+'/'+list.length+': '+list[i].name+'…');
    try{var r=await tgSendOne(list[i].id,date,force);if(r==='skip')skipped++;else sent++;}catch(e){fail.push(list[i].name+' ('+(e.message||e)+')');}
    if(i<list.length-1)await new Promise(function(res){setTimeout(res,1500);}); /* Telegram cheklovi: guruhga ketma-ket tez yubormaslik */
  }
  st('Tugadi: '+sent+' ta yuborildi'+(skipped?', '+skipped+' ta oldin yuborilgan (o\'tkazildi)':'')+(fail.length?'. Xato: '+fail.join('; '):'.'));b.disabled=false;
};
function init(){
  var d=document.getElementById('tgDate'),u=document.getElementById('tgUrl');
  if(d&&!d.value)d.value=yesterday();
  var sm=document.getElementById('tgMode');if(sm&&typeof DB!=='undefined')sm.value=(DB.meta||{}).tgMode||'doc';
  if(u&&document.activeElement!==u&&typeof DB!=='undefined')u.value=(DB.meta||{}).tgUrl||'https://direksiyapoligonbot.rumaysoyim.workers.dev';
}
var ra=window.renderAll;if(typeof ra==='function')window.renderAll=function(){var r=ra.apply(this,arguments);try{init();}catch(e){}return r;};
try{init();}catch(e){}
})();
