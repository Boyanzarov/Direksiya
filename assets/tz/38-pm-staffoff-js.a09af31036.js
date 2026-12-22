
(function(){
  var DEF="Wialon'dan javob kelmayapti: ulanish ma'lumotlari (login/parol) almashtirilgan. Ma'lumot vaqtincha ko'rsatilmaydi.";
  var css=document.createElement('style');css.id='pm-staffoff-css';
  css.textContent='body.pm-staff-off.role-staff #p-gps>*:not(.pm-soff),body.pm-staff-off.role-staff #p-tashrif>*:not(.pm-soff),body.pm-staff-off.role-staff #dayList{display:none!important}.pm-soff{padding:22px 20px;margin:12px 0;border:1.5px solid #e0a4a4;background:#fff4f4;color:#7a1f1f;border-radius:14px;font-size:15px;line-height:1.5}.pm-soff h3{margin:0 0 8px;font-size:18px;color:#a32020}';
  document.head.appendChild(css);
  function isStaff(){return window.__pgRole==='staff'&&document.body.classList.contains('role-staff');}   /* ikkalasi mos bo'lsa — haqiqiy xodim */
  var known=false,started=false;
  function off(){return !!(typeof DB!=='undefined'&&DB.meta&&DB.meta.staffGpsOff===true);}
  function waiting(){return isStaff()&&!known;}
  function msg(){return (DB.meta&&DB.meta.staffGpsMsg)||DEF;}
  function esc(t){return String(t).replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c];});}
  function gate(){
    if(window.__pgRole&&!isStaff()){try{localStorage.removeItem('pgWasStaff');}catch(e){}document.documentElement.classList.remove('pm-pre');document.body.classList.remove('pm-staff-off');['p-gps','p-tashrif'].forEach(function(id){var q=document.getElementById(id),x=q&&q.querySelector(':scope>.pm-soff');if(x)x.remove();});}
    if(!isStaff()||typeof DB==='undefined')return;
    try{localStorage.setItem('pgWasStaff','1');}catch(e){}
    if(!started&&window.__pgStaffLoad&&document.getElementById('fbNow')){started=true;Promise.resolve().then(function(){return window.__pgStaffLoad('9999-01-01','9999-01-02');}).catch(function(){}).then(function(){known=true;gate();});setTimeout(function(){known=true;},10000);}
    var wt=waiting(),on=off()||wt;document.body.classList.toggle('pm-staff-off',on);if(known)document.documentElement.classList.remove('pm-pre');
    ['p-gps','p-tashrif'].forEach(function(id){
      var p=document.getElementById(id);if(!p)return;var b=p.querySelector(':scope>.pm-soff');
      if(on){if(!b){b=document.createElement('div');b.className='pm-soff';p.insertBefore(b,p.firstChild);}b.style.setProperty('display','block','important');b.style.setProperty('order','-1','important');var h=wt&&!off()?'<h3>⏳ Yuklanmoqda…</h3>':'<h3>❌ Wialon ulanishida muammo</h3>'+esc(msg());if(b.__h!==h){b.innerHTML=h;b.__h=h;}}
      else if(b)b.remove();
    });
  }
  window.__pgStaffGate=gate;
  function WK(){try{return (((DB.meta&&DB.meta.tgUrl)||localStorage.getItem('pgWorker')||'https://direksiyapoligonbot.rumaysoyim.workers.dev')+'').trim().replace(/\/$/,'');}catch(e){return 'https://direksiyapoligonbot.rumaysoyim.workers.dev';}}
  var ntBusy=false;
  function hintOf(e){e=String(e||'');if(/chat not found/i.test(e))return ' → guruh ID noto\'g\'ri yoki bot guruhda yo\'q';if(/thread not found/i.test(e))return ' → mavzu raqami noto\'g\'ri';if(/not enough rights|have no rights/i.test(e))return ' → botga shu mavzuga yozish huquqi bering';if(/kicked|blocked|forbidden/i.test(e))return ' → bot guruhdan chiqarilgan yoki bloklangan';return '';}
  async function ntCall(method,body,path){var t=await window.__fbToken(),r=await fetch(WK()+(path||'/nt/cfg'),{method:method,headers:Object.assign({Authorization:'Bearer '+t},body?{'Content-Type':'application/json'}:{}),body:body?JSON.stringify(body):undefined}),j={};try{j=await r.json();}catch(e){}if(!r.ok||j.ok===false)throw new Error(j.error||('Server javobi: '+r.status));return j;}
  function ntUi(){
    if(isStaff()||typeof DB==='undefined'||!DB.meta||document.getElementById('wlNt')||typeof window.__fbToken!=='function')return;
    var anchor=document.getElementById('wlStaffGate')||document.getElementById('wlFeedTog');if(!anchor)return;
    if(!document.getElementById('wlNtCss')){var cs=document.createElement('style');cs.id='wlNtCss';cs.textContent=`
#wlNt{margin:0 0 12px;border-radius:16px;border:1px solid rgba(110,125,150,.28);background:linear-gradient(180deg,rgba(255,255,255,.75),rgba(245,247,251,.75));box-shadow:0 6px 22px rgba(15,30,60,.07);font-size:13px;overflow:hidden}
#wlNt>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:10px;padding:12px 16px;font-weight:700;font-size:14px;user-select:none}
#wlNt>summary::-webkit-details-marker{display:none}
#wlNt>summary::after{content:'▾';margin-left:auto;opacity:.55;transition:transform .2s}
#wlNt[open]>summary::after{transform:rotate(180deg)}
#wlNt .ntx-badge{font-size:11px;font-weight:700;padding:3px 10px;border-radius:99px;background:#e8ecf3;color:#5a6679}
#wlNt .ntx-badge.on{background:#dff6e6;color:#157a3b}
#wlNt .ntx-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px;padding:4px 14px 14px}
#wlNt .ntx-card{background:rgba(255,255,255,.85);border:1px solid rgba(110,125,150,.22);border-radius:14px;padding:12px 14px}
#wlNt .ntx-card h4{margin:0 0 8px;font-size:13.5px}
#wlNt .ntx-row{display:flex;align-items:flex-start;gap:10px;padding:6px 0;cursor:pointer}
#wlNt .ntx-row small{display:block;opacity:.65;font-weight:400;margin-top:1px;line-height:1.35}
#wlNt input[type=checkbox]{appearance:none;-webkit-appearance:none;flex:none;width:38px;height:22px;border-radius:99px;background:#c5ccd8;position:relative;cursor:pointer;transition:background .2s;margin:1px 0 0}
#wlNt input[type=checkbox]::after{content:'';position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:left .2s}
#wlNt input[type=checkbox]:checked{background:#1f9d55}
#wlNt input[type=checkbox]:checked::after{left:19px}
#wlNt .ntx-in,#wlNt select{width:100%;box-sizing:border-box;padding:8px 10px;border:1px solid rgba(110,125,150,.35);border-radius:10px;font-size:13px;background:#fff}
#wlNt .ntx-btn{padding:8px 14px;border-radius:10px;border:1px solid rgba(110,125,150,.35);background:#fff;cursor:pointer;font-size:12.5px;font-weight:600;margin:0 6px 6px 0}
#wlNt .ntx-btn:hover{background:#eef2f8}
#wlNt .ntx-out{white-space:pre-wrap;font-size:12.5px;margin-top:4px;line-height:1.45}
#wlNt .ntx-st{padding:0 16px 12px;font-size:12px;opacity:.8}`;document.head.appendChild(cs);}
    var d=document.createElement('details');d.id='wlNt';
    d.innerHTML=`<summary>📲 Telegram xabarnomalari <span class="ntx-badge" id="wlNtBadge">…</span></summary>
<div class="ntx-grid">
 <section class="ntx-card"><h4>🗑 Poligon qatnovlari (Wialon)</h4>
  <label class="ntx-row"><input type="checkbox" id="wlNtOn"><span><b>Kirdi-chiqdi xabarnomasi</b><small>Mashina raqami, DXSH, poligon, kirdi/chiqdi vaqti, bugungi oldingi kirishlari</small></span></label>
  <label class="ntx-row"><input type="checkbox" id="wlNtSum"><span><b>Kun almashganda yakun</b><small>00:00 dan keyin o'tgan kunning umumiy yakuni (tumanlar va DXSH bo'yicha)</small></span></label>
  <label class="ntx-row"><input type="checkbox" id="wlNtTumG"><span><b>Eski tuman guruhlariga yuborish</b><small>Yoqilgan — «Tumanlar bo'yicha guruhlar» ro'yxatidagi eski guruhlarga (Paxtaobod tumani, Xo'jaobod tumani…) kirdi-chiqdi va kunlik yakun («MASHINALAR») boradi. O'chirilgan — ularga hech narsa bormaydi. DXSH mavzulari va asosiy POLIGON guruhi bunga bog'liq emas.</small></span></label>
  <div style="margin-top:6px"><small style="opacity:.7">Xabar berish usuli</small><select id="wlNtMode"><option value="hour">🕐 Soatma-soat</option><option value="now">⚡ Darhol</option></select><small style="opacity:.6;display:block;margin-top:3px">Soatma-soat: har soat boshida o'tgan soatdagi qatnovlar bitta xabarda. Darhol: har 3–5 daqiqada yangilari.</small></div>
  <small style="opacity:.7">Yozuv (poligon xabarlari)</small>
  <select class="ntx-in" id="wlNtScript"><option value="new">Yangi lotin (ç ş ö ğ)</option><option value="cyr">Кирилл</option><option value="lat">Oddiy lotin (o', sh, ch)</option></select>
  <div style="margin-top:6px"><button type="button" class="ntx-btn" id="wlNtTest">Sinov xabari yuborish</button><button type="button" class="ntx-btn" id="wlNtSumNow">Tanlangan kun yakunini yuborish</button></div>
  <div class="ntx-out" id="wlNtTestOut"></div>
 </section>
<section class="ntx-card"><h4>🏘 Tumanlar bo'yicha guruhlar</h4>
  <small style="opacity:.7">Har tuman uchun alohida guruh: shu tuman poligoniga kirgan mashinalar o'sha guruhga ham tushadi (umumiy guruhga oldingidek keladi). Tuman nomini va guruh havolasini (yoki ID sini) yozing.</small>
  <button type="button" class="ntx-btn" id="wlNtTumTgl" style="margin:8px 0;width:100%">📋 Tumanlar ro'yxati</button>
  <div id="wlNtTum" style="margin:0 0 8px;display:none"></div>
  <input class="ntx-in" id="wlNtTumName" placeholder="Tuman nomi (masalan: Marhamat tumani)">
  <input class="ntx-in" id="wlNtTumLink" placeholder="Guruh havolasi: https://t.me/c/1234567890/206 yoki -100…">
  <div style="margin-top:6px"><button type="button" class="ntx-btn" id="wlNtTumAdd">➕ Tuman qo'shish</button><button type="button" class="ntx-btn" id="wlNtTumTest">Tuman guruhlariga sinov</button><button type="button" class="ntx-btn" id="wlNtTumDiag">🔍 Tekshirish</button></div>
  <div class="ntx-out" id="wlNtTumOut"></div>
  <small style="opacity:.6">Yangi qo'shilgan tumanda o'sha kungacha bo'lgan qatnovlar yuborilmaydi, faqat yangilari. Bot guruhda a'zo (admin) bo'lishi kerak.</small>
 </section>
  <section class="ntx-card"><h4>🚜 Texnikalar (GPSMonitor)</h4>
  <label class="ntx-row"><input type="checkbox" id="wlNtGm"><span><b>Harakatga chiqdi / to'xtadi</b><small>To'xtaganda: qachon yurgani, necha km, motochas (GPSMonitor hisoblagichidan). Kun almashgach (00:05 da) o'tgan kunning yakuni: avval ishga chiqqanlar, keyin ishlamaganlar alohida</small></span></label>
  <small style="opacity:.7">Texnikalar xabarlari boshqa guruhga ketsin (bo'sh qoldirsangiz — umumiy guruhga). Mavzuga: <b>-100…/mavzu</b></small>
  <input class="ntx-in" id="wlNtGmChat" placeholder="-100… (texnikalar guruhi ID si)">
  <small style="opacity:.7">Yozuv (texnika xabarlari)</small>
  <select class="ntx-in" id="wlNtGmScript"><option value="new">Yangi lotin (ç ş ö ğ)</option><option value="cyr">Кирилл</option><option value="lat">Oddiy lotin (o', sh, ch)</option></select>
  <div style="margin-top:6px"><button type="button" class="ntx-btn" id="wlNtGmTest">🚜 Texnika sinovi</button></div>
  <div style="margin-top:6px"><small style="opacity:.7">Yakunini yuborish sanasi</small> <input type="date" id="wlNtGmDate" class="ntx-in" style="max-width:170px;display:inline-block"> <button type="button" class="ntx-btn" id="wlNtGmFinal">🌙 Texnika yakunini yuborish</button></div>
  <div style="margin-top:6px"><button type="button" class="ntx-btn" id="wlNtFuel">⛽ Buldozer yoqilg'isi (namuna)</button> <small style="opacity:.7">tanlangan sana · 1 motochas = 29 l</small></div>
  <div class="ntx-out" id="wlNtGmOut"></div>
 </section>
 <section class="ntx-card"><h4>👥 Kimga yuboriladi</h4>
  <small style="opacity:.7">Guruh yoki shaxs ID si (vergul bilan). Mavzuga: <b>-100…/mavzu</b></small>
  <input class="ntx-in" id="wlNtChats" placeholder="-1004390069529/206">
  <label class="ntx-row"><input type="checkbox" id="wlNtSkip"><span><b>Faqat guruhga yuborish</b><small>Botdagi shaxsiy chatimga yubormaslik</small></span></label>
  <small style="opacity:.6">Xodim shaxsan olishi uchun avval botga /start bosadi. Guruhga qo'shilgan xodimlarga ID shart emas.</small>
 </section>
</div><div class="ntx-st" id="wlNtSt">⏳ Holat o'qilmoqda…</div>`;
    anchor.insertAdjacentElement('afterend',d);
    var on=d.querySelector('#wlNtOn'),sm=d.querySelector('#wlNtSum'),tgx=d.querySelector('#wlNtTumG'),st=d.querySelector('#wlNtSt'),ch=d.querySelector('#wlNtChats'),sk=d.querySelector('#wlNtSkip'),gm=d.querySelector('#wlNtGm'),gmc=d.querySelector('#wlNtGmChat'),md=d.querySelector('#wlNtMode'),sc=d.querySelector('#wlNtScript'),gsc=d.querySelector('#wlNtGmScript'),gdt=d.querySelector('#wlNtGmDate'),bd=d.querySelector('#wlNtBadge'),tum=[],tl=d.querySelector('#wlNtTum'),tn=d.querySelector('#wlNtTumName'),tk=d.querySelector('#wlNtTumLink');
    function dNorm(x){try{if(typeof translitUz==='function'&&/[\u0400-\u04FF]/.test(String(x)))x=translitUz(String(x));}catch(e){}return String(x||'').toLowerCase().replace(/[’'ʻʼ`´‘ʹ]/g,'').replace(/ç/g,'ch').replace(/ş/g,'sh').replace(/ö/g,'o').replace(/ğ/g,'g').replace(/tumani\b/g,'tuman').replace(/shahri\b/g,'shahar').replace(/x/g,'h').replace(/q/g,'k').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();}
    function findDist(name){var L=(typeof DB!=='undefined'&&DB.districts)||[],n=dNorm(name),i,ex=null,part=[];for(i=0;i<L.length;i++){var x=dNorm(L[i].name);if(x===n){ex=L[i];break;}if(x&&n&&(x.indexOf(n)===0||n.indexOf(x)===0))part.push(L[i]);}if(ex)return ex;if(part.length===1)return part[0];var w=n.split(' ')[0],c2=L.filter(function(d){var y=dNorm(d.name);return w.length>=4&&y.split(' ')[0]===w&&(/shahar/.test(y)===/shahar/.test(n));});return c2.length===1?c2[0]:null;}
    function linkAll(){tum.forEach(function(t){var f=findDist(t.name);t.did=f?String(f.id):'';t.dn=f?String(f.name):'';});}
    function esc2(x){return String(x).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
    var editI=-1;
    function rTum(){try{linkAll();}catch(e){}var tg=d.querySelector('#wlNtTumTgl');if(tg)tg.textContent='📋 Tumanlar ro\'yxati ('+tum.length+') '+(tl.style.display==='none'?'▾':'▴');tl.innerHTML=tum.length?tum.map(function(t,i){var sc2=t.script||'';return '<div style="border:1px solid rgba(120,130,150,.25);border-radius:10px;padding:6px 8px;margin-bottom:5px">'+(editI===i?'<div style="display:flex;flex-direction:column;gap:4px"><input class="ntx-in" data-en="'+i+'" value="'+esc2(t.name)+'" placeholder="Tuman nomi" style="padding:4px 6px;font-size:12.5px"><input class="ntx-in" data-ec="'+i+'" value="'+esc2(t.chat)+'" placeholder="Guruh havolasi yoki ID" style="padding:4px 6px;font-size:12px"><div><button type="button" class="ntx-btn" data-ok="'+i+'" style="padding:3px 9px">✔ Saqlash</button><button type="button" class="ntx-btn" data-no="'+i+'" style="padding:3px 9px">Bekor</button></div></div>':'<div style="display:flex;justify-content:space-between;gap:6px;align-items:baseline"><b style="font-size:12.5px">📍 '+esc2(t.name)+' <button type="button" data-ed="'+i+'" title="Nomini o\'zgartirish" style="border:0;background:none;cursor:pointer;font-size:13px;padding:0 2px">✏️</button></b><small style="opacity:.55">'+esc2(t.chat)+'</small></div>')+'<small style="display:block;'+(t.did?'opacity:.6':'color:#c0392b')+'">'+(t.did?'🔗 saytdagi tuman: '+esc2(t.dn||t.did):'⚠️ saytda bunday tuman topilmadi — nomini saytdagi tuman nomi bilan bir xil yozing')+'</small><div style="display:flex;gap:4px;margin-top:4px;align-items:center"><select class="ntx-in" data-s="'+i+'" style="flex:1;min-width:0;padding:3px 4px;font-size:12px"><option value=""'+(sc2===''?' selected':'')+'>Yozuv: umumiy</option><option value="new"'+(sc2==='new'?' selected':'')+'>Yangi lotin</option><option value="cyr"'+(sc2==='cyr'?' selected':'')+'>Кирилл</option><option value="lat"'+(sc2==='lat'?' selected':'')+'>Oddiy lotin</option></select><button type="button" class="ntx-btn" data-t="'+i+'" title="Namuna xabarlar yuborish" style="padding:3px 7px">🧪 Sinov</button><button type="button" class="ntx-btn" data-n="'+i+'" title="Hozirgi yakunni yuborish" style="padding:3px 7px">📊 Yakuniy</button><button type="button" class="ntx-btn" data-i="'+i+'" title="O\'chirish" style="padding:3px 7px">✖</button></div></div>';}).join(''):'<small style="opacity:.6">Hali tuman qo\'shilmagan.</small>';
      tl.querySelectorAll('select').forEach(function(sl){sl.onchange=function(){tum[+sl.dataset.s].script=sl.value;save();};});
      tl.querySelectorAll('button').forEach(function(b){b.onclick=function(){if(b.dataset.ed!==undefined){editI=+b.dataset.ed;rTum();return;}if(b.dataset.no!==undefined){editI=-1;rTum();return;}if(b.dataset.ok!==undefined){var ix=+b.dataset.ok,nn=tl.querySelector('[data-en="'+ix+'"]').value.trim(),cc=tl.querySelector('[data-ec="'+ix+'"]').value.trim();if(!nn||!cc){d.querySelector('#wlNtTumOut').textContent='⚠️ Nom va guruh havolasi bo\'sh bo\'lmasin';return;}tum[ix].name=nn;tum[ix].chat=cc;editI=-1;linkAll();rTum();save();return;}var o=d.querySelector('#wlNtTumOut'),k=b.dataset.t!==undefined?'t':b.dataset.n!==undefined?'n':'';if(k){var nm=tum[+(b.dataset.t||b.dataset.n)].name;o.textContent='⏳ '+nm+' guruhiga yuborilmoqda…';var site=null;try{site=window.__ntRows?window.__ntRows():null;}catch(e){}var req=k==='t'?ntCall('POST',{scope:'tum',name:nm},'/nt/test'):ntCall('POST',{name:nm,site:site},'/nt/tum');req.then(function(j){if(k==='t'){o.textContent=(j.results||[]).map(function(r){return (r.ok?'✅ ':'❌ ')+r.who+(r.ok?' — yetib bordi (3 ta namuna xabar: ulanish, kirdi-chiqdi, yakun)':' — '+(r.error||'xato')+hintOf(r.error));}).join('\n');}else{o.textContent=j.ok?'✅ '+nm+' guruhiga yuborildi ('+j.date+' · manba: '+(j.src==='sayt'?'sayt hisobi':'server fayli')+' · '+j.visits+' ta qatnov, shu tumanga '+j.matched+' ta) · server fayli: '+j.server.visits+' ta, shu tumanga '+j.server.matched+' ta'+(j.server.synced?'':' · ⚠️ tuman qoidalari serverga hali kelmagan'):'❌ '+(j.error||'xato');}}).catch(function(e){o.textContent='❌ '+(e.message||e);});return;}tum.splice(+b.dataset.i,1);rTum();save();};});}
    function badge(){var n=(on.checked?1:0)+(gm.checked?1:0);bd.textContent=n?('✅ Yoqilgan'+(on.checked&&gm.checked?' (qatnov + texnika)':on.checked?' (qatnov)':' (texnika)')):'O\'chiq';bd.className='ntx-badge'+(n?' on':'');}
    ntCall('GET').then(function(j){on.checked=!!j.cfg.on;sm.checked=!!j.cfg.sum;tgx.checked=!j.cfg.tumOff;ch.value=(j.cfg.chats||[]).join(', ');sk.checked=!!j.cfg.skipOwner;gm.checked=!!j.cfg.gm;gmc.value=j.cfg.gmChat||'';md.value=j.cfg.mode||'hour';tum=(j.cfg.tum||[]).slice();var hadNoId=tum.some(function(t){return !t.did;});linkAll();rTum();if(hadNoId&&tum.some(function(t){return t.did;}))setTimeout(save,300);sc.value=j.cfg.script||'new';gsc.value=j.cfg.gmScript||'new';badge();st.textContent=j.cfg.on||j.cfg.gm?'Yoqilgan paytgacha bo\'lgan qatnovlar yuborilmaydi, faqat yangilari.':'Hozir o\'chiq.';}).catch(function(e){bd.textContent='⚠️';st.textContent='⚠️ Holatni o\'qib bo\'lmadi: '+(e.message||e)+' (Cloudflare Worker yangi versiyasi joylanganmi?)';});
    function save(){if(ntBusy)return;ntBusy=true;badge();st.textContent='⏳ Saqlanmoqda…';ntCall('POST',{on:on.checked,sum:sm.checked,tumOff:!tgx.checked,chats:ch.value,skipOwner:sk.checked,gm:gm.checked,gmChat:gmc.value,script:sc.value,gmScript:gsc.value,mode:md.value,tum:(linkAll(),tum)}).then(function(j){st.textContent='✅ Saqlandi. Yoqilgan paytgacha bo\'lgan qatnovlar yuborilmaydi, faqat yangilari.';}).catch(function(e){st.textContent='❌ '+(e.message||e);}).then(function(){ntBusy=false;});}
    on.onchange=save;sm.onchange=save;tgx.onchange=save;ch.onchange=save;sk.onchange=save;gm.onchange=save;gmc.onchange=save;sc.onchange=save;gsc.onchange=save;md.onchange=save;
    d.querySelector('#wlNtTumDiag').onclick=function(){var o=d.querySelector('#wlNtTumOut');o.textContent='⏳ Tekshirilmoqda…';ntCall('POST',null,'/nt/tumdiag').then(function(j){o.textContent=(j.lines||[]).join('\n');}).catch(function(e){o.textContent='❌ '+(e.message||e)+' (Cloudflare\'da yangi worker joylanganmi?)';});};
    d.querySelector('#wlNtTumTgl').onclick=function(){tl.style.display=tl.style.display==='none'?'block':'none';rTum();};
    d.querySelector('#wlNtTumAdd').onclick=function(){var o=d.querySelector('#wlNtTumOut'),n=tn.value.trim(),l=tk.value.trim();if(!n||!l){o.textContent='⚠️ Tuman nomi va guruh havolasini yozing';return;}tum.push({name:n,chat:l});linkAll();tn.value='';tk.value='';o.textContent='⏳ Saqlanmoqda…';ntBusy=false;ntCall('POST',{on:on.checked,sum:sm.checked,tumOff:!tgx.checked,chats:ch.value,skipOwner:sk.checked,gm:gm.checked,gmChat:gmc.value,script:sc.value,gmScript:gsc.value,mode:md.value,tum:tum}).then(function(j){tum=(j.cfg&&j.cfg.tum)||tum;rTum();o.textContent='✅ Qo\'shildi. «Tuman guruhlariga sinov» ni bosib tekshiring.';}).catch(function(e){o.textContent='❌ '+(e.message||e);});};
    d.querySelector('#wlNtTumTest').onclick=function(){var o=d.querySelector('#wlNtTumOut');o.textContent='⏳ Yuborilmoqda…';ntCall('POST',{scope:'tum'},'/nt/test').then(function(j){o.textContent=(j.results||[]).filter(function(r){return /^Tuman:/.test(r.who);}).map(function(r){return (r.ok?'✅ ':'❌ ')+r.who+(r.ok?' — yetib bordi':' — '+(r.error||'xato')+hintOf(r.error));}).join('\n')||'Tuman qo\'shilmagan';}).catch(function(e){o.textContent='❌ '+(e.message||e);});};
    d.querySelector('#wlNtSumNow').onclick=function(){var o=d.querySelector('#wlNtTestOut');o.textContent='⏳ Yakun tayyorlanmoqda…';Promise.resolve().then(function(){var mg=null,st=null;try{mg=window.__ntMergeCfg?window.__ntMergeCfg():null;}catch(e){}try{st=window.__ntRows?window.__ntRows():null;}catch(e){}return ntCall('POST',{merge:mg,site:st},'/nt/sum');}).then(function(j){o.textContent=j.ok?'✅ Yuborildi ('+(j.date||'')+'): '+j.visits+' ta qatnov (qayta kirişlar ayirilgan)'+(j.fromSite?' · sayt hisobi (aynan bir xil)':' · ⚠️ sayt sonlari kelmadi')+' · birlaştiriş '+(j.merge?j.merge.gap+' daq, '+j.merge.kw+' ta ayrim tuman'+(j.merge.fresh?'':' (sayt sozlamasi yetib kelmadi!)'):''):'❌ '+(j.error||'xato');}).catch(function(e){o.textContent='❌ '+(e.message||e);});};
    (function(){var t=new Date(Date.now()+5*3600e3-86400e3);gdt.value=t.toISOString().slice(0,10);})();
    d.querySelector('#wlNtFuel').onclick=function(){var o=d.querySelector('#wlNtGmOut');o.textContent='⏳ Buldozer hisoboti olinmoqda…';ntCall('POST',{date:gdt.value||''},'/nt/fuel').then(function(j){o.textContent=j.ok?('✅ Yuborildi: '+Math.round(j.motoSec/60)+' daq motochas → '+String(j.litr).replace('.',',')+' litr'):('❌ '+(j.error||'xato'));}).catch(function(e){o.textContent='❌ '+(e.message||e);});};
    d.querySelector('#wlNtGmFinal').onclick=function(){var o=d.querySelector('#wlNtGmOut');o.textContent='⏳ Kechagi yakun tayyorlanmoqda (GPSMonitor hisobotlari)…';(function step(n){ntCall('POST',{date:gdt.value||''},'/nt/gmfinal').then(function(j){if(!j.ok){o.textContent='❌ '+(j.error||'xato');return;}if(j.sent){o.textContent='✅ Kechagi yakun yuborildi ('+j.done+'/'+j.total+')';return;}if(n>6){o.textContent='⏳ '+j.done+'/'+j.total+' tayyor — tugmani yana bosing';return;}o.textContent='⏳ '+j.done+'/'+j.total+' tayyor…';step(n+1);}).catch(function(e){o.textContent='❌ '+(e.message||e);});})(0);};
    d.querySelector('#wlNtGmTest').onclick=function(){var o=d.querySelector('#wlNtGmOut');o.textContent='⏳ GPSMonitor\'dan o\'qilmoqda…';(function step(n,rs){ntCall('POST',{reset:rs},'/nt/gmtest').then(function(j){if(!j.ok){o.textContent='❌ '+(j.error||'xato');return;}if(j.partial){if(n>8){o.textContent='⏳ '+j.done+'/'+j.total+' tekshirildi — tugmani yana bosing';return;}o.textContent='⏳ Texnikalar tekshirilmoqda: '+j.done+'/'+j.total+'…';step(n+1,false);return;}o.textContent=j.sent?'✅ Sinov xabari yuborildi · texnika: '+j.units+' · tekshirildi: '+j.withEh+' · bugun ishlagan: '+j.worked:'❌ GPSMonitor o\'qildi ('+j.units+' ta texnika), lekin Telegramga yetib bormadi — guruh ID va botni tekshiring';}).catch(function(e){o.textContent='❌ '+e.message;});})(0,true);};
    d.querySelector('#wlNtTest').onclick=function(){var o=d.querySelector('#wlNtTestOut');o.textContent='⏳ Yuborilmoqda…';ntCall('POST',{scope:'poligon'},'/nt/test').then(function(j){o.textContent=(j.results||[]).map(function(r){return (r.ok?'✅ ':'❌ ')+r.who+(r.ok?' — yetib bordi':' — '+(r.error||'xato')+hintOf(r.error));}).join('\n')+'\nHolat: kirdi-chiqdi '+(j.cfg.on?'YOQILGAN':'O\'CHIQ (belgilang!)')+' · texnika '+(j.cfg.gm?'yoqilgan':'o\'chiq')+' · usul: '+(j.cfg.mode==='now'?'DARHOL':'SOATMA-SOAT (tezroq kerak bo\'lsa «Darhol» ni tanlang)')+(j.diag?'\nWialon fayli: '+j.diag.visits+' qatnov · oxirgi chiqish '+j.diag.lastExit+' (hozir '+j.diag.nowTk+') · ichkarida turgan (chiqmagan): '+j.diag.open:'');}).catch(function(e){o.textContent='❌ '+(e.message||e)+' (Cloudflare\'da yangi worker joylanganmi?)';});};
  }
  function owner(){
    if(isStaff()||typeof DB==='undefined'||!DB.meta||document.getElementById('wlStaffGate'))return;
    var anchor=document.getElementById('wlFeedTog');if(!anchor)return;
    var d=document.createElement('div');d.id='wlStaffGate';d.style.cssText='margin:0 0 10px;padding:8px 10px;border:1px solid var(--line,#d6dbe3);border-radius:10px;font-size:12.5px';
    d.innerHTML='<label style="display:flex;gap:6px;align-items:center;cursor:pointer"><input type="checkbox" id="wlStaffGateCb"> 🔒 <b>Xodimlarga GPS va Tashriflarni yopish</b> (xodim o\'rniga xabar ko\'radi; siz ko\'rishda davom etasiz). Yoqilmasa ham, Wialon ishlamay qolsa xodimlar xato xabarini ko\'rmaydi — oxirgi olingan GPS ko\'rinadi.</label><input type="text" id="wlStaffGateMsg" style="width:100%;margin-top:6px;padding:5px 8px" placeholder="Xodimga ko\'rinadigan xabar"><div class="wl-s" style="margin-top:4px">Xodimlar sahifasi har 5 daqiqada yoki qayta ochilganda yangilanadi.</div>';
    anchor.insertAdjacentElement('afterend',d);
    var cb=d.querySelector('#wlStaffGateCb'),tx=d.querySelector('#wlStaffGateMsg');
    cb.checked=off();tx.value=(DB.meta.staffGpsMsg)||DEF;
    function save(){DB.meta.staffGpsOff=cb.checked?true:false;DB.meta.staffGpsMsg=tx.value.trim()||DEF;try{window.dirty();}catch(e){}try{window.__pgWialon.pill(cb.checked?'🔒 Xodimlarga GPS va Tashriflar yopildi':'🔓 Xodimlarga GPS va Tashriflar ochildi','ok',4500);}catch(e){}}
    cb.onchange=save;tx.onchange=save;
  }
  function clearPre(){try{localStorage.removeItem('pgWasStaff');}catch(e){}document.documentElement.classList.remove('pm-pre');}
  function wrapOnUser(){try{if(window.__pgOnUser&&!window.__pgOnUser.__so){var po=window.__pgOnUser;window.__pgOnUser=function(u){if(!u)clearPre();return po.apply(this,arguments);};window.__pgOnUser.__so=1;}}catch(e){}}
  document.addEventListener('click',function(e){if(e.target&&e.target.closest&&e.target.closest('#fbOut'))clearPre();},true);
  setInterval(function(){try{wrapOnUser();gate();owner();ntUi();}catch(e){}},1500);
})();
