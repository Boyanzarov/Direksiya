/* v8.19: TUMAN GURUHLARI (har DXSH — alohida mavzu) va MAXSUS TEXNIKALAR.
   1) Solishtirish → Telegram → «👥 Tuman guruhlari»: botni admin qilgan guruhda egasi /ulash yozadi; bu yerda guruhga tuman tanlanadi,
      DXSH mavzulari ochiladi. Shu tumanga yuboriladigan hujjatlar: jonli kirdi-chiqdi, maʼlumotnoma va javob natijasi — o'z DXSH mavzusiga (tuman hujjati DXSH larga bo'linadi);
      General ga — faqat tumanning kunlik jami (serverda). Xarita serverga ham yuboriladi (/grp/map).
      DB.meta.tgGroups = {tumanId:{chat,title,topics:{kalit:{t,n}}}}, DB.meta.tgGrpCopy (egasiga nusxa, standart — ha).
   2) Wialon → Telegram xabarnomalari → «🔒 Maxsus texnikalar»: belgilangan mashinalar kirdi-chiqdisi hech qaysi guruhga va guruh yakuniga
      tushmaydi — faqat egasining shaxsiy chatiga «🔒 Maxsus». Ro'yxat serverda (KV nt:hide), dastur nusxasi DB.meta.ntHide. */
(function(){
function $(i){return document.getElementById(i);}
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function WK(){try{return (((DB.meta&&DB.meta.tgUrl)||'https://direksiyapoligonbot.rumaysoyim.workers.dev')+'').trim().replace(/\/$/,'');}catch(e){return 'https://direksiyapoligonbot.rumaysoyim.workers.dev';}}
async function call(method,path,body){var t=await window.__fbToken(),r=await fetch(WK()+path,{method:method,headers:Object.assign({Authorization:'Bearer '+t},body?{'Content-Type':'application/json'}:{}),body:body?JSON.stringify(body):undefined}),j={};try{j=await r.json();}catch(e){}
  if(r.status===404&&!j.error)throw new Error('Serverdagi bot eski — worker v10.53 ni o\'rnating');if(!r.ok||j.ok===false)throw new Error(j.error||('Server javobi: '+r.status));return j;}
function sv(){try{dirty();}catch(e){}}
function owner(){return !(window.__pgRole&&window.__pgRole!=='owner');}
function clean(s){return String(s||'').replace(/\s*\([^)]*\)\s*$/,'').trim();}
function norm(s){return clean(s).toLowerCase().replace(/[ʻʼ'`‘’]/g,'').replace(/\s+/g,' ');}
function G(){DB.meta.tgGroups=DB.meta.tgGroups||{};return DB.meta.tgGroups;}
function dists(){return (DB.districts||[]).filter(function(d){return d.active!==false;});}
function dxOf(id){var o=[],s={};(DB.mchj||[]).forEach(function(m){if(m.tumanId!==id)return;var n=clean(m.name);if(n&&!s[norm(n)]){s[norm(n)]=1;o.push(n);}});return o.sort(function(a,b){return a.localeCompare(b);});}

/* ---------- DXSH ↔ mavzu kaliti (serverdagi grpKey bilan bir xil) ---------- */
var CY={'а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','ё':'yo','ж':'j','з':'z','и':'i','й':'y','к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','х':'x','ц':'ts','ч':'ch','ш':'sh','щ':'sh','ъ':'','ы':'i','ь':'','э':'e','ю':'yu','я':'ya','ў':'o','қ':'q','ғ':'g','ҳ':'h'};
function gk(s){var x=String(s||'');try{x=x.normalize('NFKC');}catch(e){}x=x.replace(/\s*\([^)]*\)\s*$/,'').toLowerCase();
  x=x.replace(/[а-яёўқғҳ]/g,function(c){return CY[c]!==undefined?CY[c]:c;}).replace(/ç/g,'ch').replace(/ş/g,'sh').replace(/ö/g,'o').replace(/ğ/g,'g');
  return x.replace(/\b(mchj|ooo|xk|qk|ok|ff|mas.uliyati\s+cheklangan\s+jamiyati?)\b/g,' ').replace(/[^a-z0-9]+/g,'').replace(/y/g,'i');}
var NODX='DXSH aniqlanmagan';
function fix(g){if(!g||g._v===2)return g;var t={};Object.keys(g.topics||{}).forEach(function(k){var x=g.topics[k];if(k==='__gen'||!x||!x.t)return;var kk=gk(x.n||k);if(kk&&!t[kk])t[kk]={t:x.t,n:x.n||k};});g.topics=t;g._v=2;return g;}
function GG(d){var g=G()[d];return g?fix(g):null;}
function srvTopics(chat){var x=(LIST||[]).find(function(y){return String(y.id)===String(chat);});return (x&&x.list)||[];}
function autoMatch(d){   /* guruhdagi mavjud mavzular DXSH nomi bilan solishtiriladi */
  var g=GG(d);if(!g)return 0;var L=srvTopics(g.chat),n=0,used={};Object.keys(g.topics).forEach(function(k){used[g.topics[k].t]=1;});
  dxOf(d).forEach(function(nm){var k=gk(nm);if(!k||g.topics[k])return;
    var hit=L.filter(function(x){return !used[x.t]&&gk(x.n)===k;});
    if(!hit.length)hit=L.filter(function(x){var q=gk(x.n);return !used[x.t]&&q.length>=5&&k.length>=5&&(q.indexOf(k)>=0||k.indexOf(q)>=0);});
    if(hit.length===1){g.topics[k]={t:hit[0].t,n:hit[0].n};used[hit[0].t]=1;n++;}});
  if(n)sv();return n;}
var PT=null;
function pushMap(now){clearTimeout(PT);var f=async function(){var m={},g=G();Object.keys(g).forEach(function(d){var x=fix(g[d]);if(!x||!x.chat)return;var t={};Object.keys(x.topics).forEach(function(k){t[k]=x.topics[k].t;});m[d]={chat:x.chat,tn:distName(d),t:t};});
  try{await call('POST','/grp/map',{m:m});Object.keys(g).forEach(function(d){var x=g[d];if(x&&x.topics)Object.keys(x.topics).forEach(function(k){delete x.topics[k].man;});});return true;}catch(e){st('❌ Serverga saqlanmadi: '+E(e.message||e));return false;}};
  if(now)return f();PT=setTimeout(f,800);}
async function pullMap(){try{var j=await call('GET','/grp/map'),M=j.m||{},g=G(),ch=false;Object.keys(M).forEach(function(d){var x=GG(d);if(!x||String(x.chat)!==String(M[d].chat))return;var T=M[d].t||{};
    Object.keys(T).forEach(function(k){var o=x.topics[k];if(o&&o.man)return;if(!o||o.t!==T[k]){var nm=(srvTopics(x.chat).find(function(y){return y.t===T[k];})||{}).n||(o&&o.n)||k;x.topics[k]={t:T[k],n:nm};ch=true;}});});if(ch)sv();}catch(e){}}

/* ---------- yuborish yo'li (11-s43 tgPost chaqiradi) ---------- */
async function topic(dist,dx){
  var g=GG(dist);if(!g||!g.chat)return null;if(dx==='__gen')return null;   /* General — faqat tuman jami */
  var nm=dx?clean(dx):NODX;if(/^DXSH ko.rsatilmagan$/i.test(nm))nm=NODX;var key=gk(nm),x=g.topics[key];if(x&&x.t)return x.t;
  if(g.noForum)return null;
  if(autoMatch(dist)&&g.topics[key])return g.topics[key].t;
  var j=await call('POST','/grp/topic',{chat:g.chat,name:nm});
  g.topics[key]={t:j.thread,n:nm};sv();pushMap();return j.thread;
}
window.__pgTgGrpOn=function(dist){var g=dist&&GG(dist);return !!(g&&g.chat&&!g.noForum);};
window.__pgTgRoute=async function(){
  var r=window.__tgRoute;if(!r||!r.dist)return null;var g=GG(r.dist);if(!g||!g.chat)return null;
  var th=null;try{th=await topic(r.dist,r.dx);}catch(e){th=null;}
  return {chat:g.chat,thread:th,copy:DB.meta.tgGrpCopy!==false,dist:r.dist,dx:r.dx||''};
};
window.__pgTgTopicReset=async function(rt){var g=GG(rt.dist);if(g&&rt.dx!=='__gen'){delete g.topics[gk(rt.dx?clean(rt.dx):NODX)];sv();}var th=null;try{th=await topic(rt.dist,rt.dx);}catch(e){}return Object.assign({},rt,{thread:th});};
window.__pgTgSent=function(rt){var g=G()[rt.dist];if(g){g.last=Date.now();}};

/* ---------- «Tuman guruhlari» kartasi ---------- */
var LIST=null,busy=false;
function st(t){var e=$('tgGrpSt');if(e)e.innerHTML=t;}
function badge(ok,t){return '<span style="display:inline-block;margin:0 4px 2px 0;padding:2px 8px;border-radius:99px;font-size:11.5px;font-weight:700;background:'+(ok?'#dcfce7;color:#166534':'#fee2e2;color:#991b1b')+'">'+(ok?'✓ ':'✗ ')+t+'</span>';}
function distOfChat(chat){var g=G();for(var k in g)if(g[k]&&String(g[k].chat)===String(chat))return k;return '';}
function rowsData(){var m={},o=[];(LIST||[]).forEach(function(x){m[x.id]=1;o.push(x);});var g=G();Object.keys(g).forEach(function(k){var x=g[k];if(x&&x.chat&&!m[x.chat]){m[x.chat]=1;o.push({id:x.chat,title:x.title||x.chat,old:true});}});return o;}
function dxRows(d){
  var g=GG(d),L=srvTopics(g.chat),dx=dxOf(d),h='<div style="margin:6px 0 2px 8px;padding:8px 10px;border-left:3px solid #93c5fd;background:rgba(147,197,253,.08);border-radius:6px">'
   +'<div style="font-size:12.5px;font-weight:700;margin-bottom:4px">DXSH → mavzu <span class="hint" style="font-weight:400">(General — faqat tumanning kunlik jami)</span></div>';
  if(!dx.length)return h+'<div class="hint">Bu tumanda DXSH yo\'q (Korxonalar ro\'yxati).</div></div>';
  dx.forEach(function(nm){var k=gk(nm),cur=g.topics[k],opts='<option value="">➕ yangi mavzu (o\'zi ochiladi)</option>',seen={};
    L.forEach(function(x){seen[x.t]=1;opts+='<option value="'+x.t+'"'+(cur&&cur.t===x.t?' selected':'')+'>'+E(x.n)+'</option>';});
    if(cur&&!seen[cur.t])opts+='<option value="'+cur.t+'" selected>'+E(cur.n||('Mavzu '+cur.t))+'</option>';
    h+='<div style="display:flex;gap:8px;align-items:center;padding:3px 0;flex-wrap:wrap"><span style="min-width:190px;font-weight:600">'+(cur?'✅':'⚪')+' '+E(nm)+'</span><select class="tgDxSel" data-dist="'+E(d)+'" data-k="'+E(k)+'" data-n="'+E(nm)+'" style="max-width:260px">'+opts+'</select></div>';});
  return h+'</div>';
}
function render(){
  var tb=$('tgGrpTbl');if(!tb)return;var R=rowsData();
  if(!R.length){tb.innerHTML='<div class="hint" style="padding:8px 0">Hali guruh ulanmagan. Guruhda botni admin qiling va <b>/ulash</b> deb yozing, keyin «🔄 Guruhlarni yangilash» ni bosing.</div>';return;}
  var opts=function(sel){return '<option value="">— tuman tanlanmagan —</option>'+dists().map(function(d){return '<option value="'+E(d.id)+'"'+(d.id===sel?' selected':'')+'>'+E(d.name)+'</option>';}).join('');};
  var h='<table style="width:100%;border-collapse:collapse;font-size:13.5px"><tr style="text-align:left;color:#475569;font-size:12px"><th style="padding:6px 4px">Guruh</th><th style="padding:6px 4px">Holati</th><th style="padding:6px 4px">Tuman</th><th style="padding:6px 4px">DXSH mavzulari</th></tr>';
  R.forEach(function(x){var d=distOfChat(x.id),g=d?GG(d):null,dx=d?dxOf(d):[],n=0;if(g)dx.forEach(function(nm){if(g.topics[gk(nm)])n++;});
    h+='<tr style="border-top:1px solid #e2e8f0"><td style="padding:7px 4px;font-weight:700">'+E(x.title)+'</td><td style="padding:7px 4px">'+(x.old?'<span class="hint">yangilang</span>':badge(x.forum,'Mavzular')+badge(x.admin,'Bot admin')+badge(x.topics,'Mavzu huquqi'))+'</td>'
      +'<td style="padding:7px 4px"><select data-chat="'+E(x.id)+'" data-title="'+E(x.title)+'" class="tgGrpSel">'+opts(d)+'</select></td>'
      +'<td style="padding:7px 4px">'+(d?('<b>'+n+'/'+dx.length+'</b> bog\'langan'+(n<dx.length?' <button type="button" class="btn ghost tgGrpTop" data-dist="'+E(d)+'" style="padding:4px 10px;margin-left:6px">📂 Yetishmaganlarini ochish</button>':'')):'<span class="hint">tuman tanlang</span>')+'</td></tr>'
      +(d?'<tr><td colspan="4">'+dxRows(d)+'</td></tr>':'');});
  tb.innerHTML=h+'</table>';
  tb.querySelectorAll('.tgGrpSel').forEach(function(s){s.onchange=function(){var chat=this.getAttribute('data-chat'),title=this.getAttribute('data-title'),d=this.value,g=G(),old=distOfChat(chat),keep=old&&g[old]&&String(g[old].chat)===String(chat)?fix(g[old]):null;
    if(d&&g[d]&&String(g[d].chat)!==String(chat)&&!confirm(distName(d)+' boshqa guruhga ulangan edi. Shu guruhga o\'tkazilsinmi?')){render();return;}
    if(old)delete g[old];
    if(d){var fx=(LIST||[]).find(function(x){return String(x.id)===String(chat);});g[d]={chat:chat,title:title,topics:keep&&old===d?keep.topics:{},noForum:fx?!fx.forum:false,_v:2};var m=autoMatch(d);
      sv();render();pushMap();st('✅ <b>'+E(title)+'</b> → '+E(distName(d))+'. '+(m?m+' ta DXSH mavjud mavzuga o\'zi bog\'landi. ':'')+'Qolganlarini ro\'yxatdan tanlang yoki «📂 Yetishmaganlarini ochish» ni bosing.');}
    else{sv();render();pushMap();st('Guruh tumandan ajratildi.');}};});
  tb.querySelectorAll('.tgDxSel').forEach(function(s){s.onchange=function(){var g=GG(this.getAttribute('data-dist')),k=this.getAttribute('data-k'),v=+this.value;if(!g)return;
    if(v){var nm=(srvTopics(g.chat).find(function(y){return y.t===v;})||{}).n||('Mavzu '+v);g.topics[k]={t:v,n:nm,man:1};}else delete g.topics[k];
    sv();render();pushMap();st(v?'✅ '+E(this.getAttribute('data-n'))+' → «'+E(g.topics[k].n)+'» mavzusi.':'⚪ '+E(this.getAttribute('data-n'))+': birinchi xabarda yangi mavzu o\'zi ochiladi.');};});
  tb.querySelectorAll('.tgGrpTop').forEach(function(b){b.onclick=function(){openTopics(this.getAttribute('data-dist'),this);};});
}
async function refresh(){if(busy)return;busy=true;st('⏳ Guruhlar olinmoqda…');
  try{var j=await call('GET','/grp/list');LIST=j.groups||[];var g=G(),m=0;LIST.forEach(function(x){var d=distOfChat(x.id);if(d){g[d].title=x.title;g[d].noForum=!x.forum;}});
    await pullMap();Object.keys(g).forEach(function(d){m+=autoMatch(d);});sv();render();if(m)await pushMap(true);
    st(LIST.length?'✅ '+LIST.length+' ta guruh topildi.'+(m?' '+m+' ta DXSH mavjud mavzuga o\'zi bog\'landi.':''):'Hali guruh yo\'q: guruhda botni admin qiling va <b>/ulash</b> deb yozing.');}
  catch(e){st('❌ '+E(e.message||e));}busy=false;}
async function openTopics(d,btn){
  var g=GG(d);if(!g)return;if(g.noForum){st('⚠️ Bu guruhda «Mavzular» yoqilmagan: guruh sozlamalarida yoqing, guruhda /ulash ni qayta yozing va «Guruhlarni yangilash» ni bosing.');return;}
  autoMatch(d);var L=dxOf(d).filter(function(nm){return !g.topics[gk(nm)];}),made=0,err='';if(btn)btn.disabled=true;
  for(var i=0;i<L.length;i++){st('⏳ Mavzu: '+E(L[i])+' ('+(i+1)+'/'+L.length+')…');
    try{await topic(d,L[i]);made++;}catch(e){err=e.message||String(e);break;}
    await new Promise(function(z){setTimeout(z,350);});}
  if(btn)btn.disabled=false;render();await pushMap(true);
  st(err?'❌ '+E(err):'✅ '+E(distName(d))+': '+made+' ta yangi mavzu ochildi. Mavjud mavzular qayta ochilmadi.');
}
function grpUi(){
  if(!owner()||$('tgGrpBox'))return;var after=$('tqBox')||$('tgStatus');if(!after)return;
  var b=document.createElement('div');b.id='tgGrpBox';b.style.cssText='border:2px solid #2563eb;border-radius:12px;padding:12px 14px;margin:12px 0';
  b.innerHTML='<div style="font-weight:800;color:#1d4ed8;margin-bottom:4px">👥 Tuman guruhlari — har bir DXSH uchun alohida mavzu</div>'
   +'<div class="hint">1) Guruh sozlamalarida <b>«Mavzular» (Topics)</b> yoqilgan bo\'lsin. 2) Botni <b>admin</b> qiling («Xabar yuborish» va «Mavzularni boshqarish»). 3) Guruhda <b>/ulash</b> yozing — General da bir marta va <b>oldin ochilgan har bir mavzu ichida</b> bir marta. 4) Shu yerda «🔄 Guruhlarni yangilash» → tumanni tanlang → DXSH larning mavzusini tekshiring.<br>Shundan keyin: har mashinaning kirdi-chiqdisi, maʼlumotnoma va javob natijalari — <b>o\'z DXSH mavzusiga</b>; kun oxirida har DXSH mavzusiga o\'z jami, <b>General ga — faqat tumanning jami</b>. Yangi DXSH qo\'shilsa — mavzusi o\'zi ochiladi. Guruh ulanmagan tumanlar va eski guruhlar — avvalgidek.</div>'
   +'<div class="row" style="gap:10px;align-items:center;margin:8px 0;flex-wrap:wrap"><button type="button" class="btn blue" id="tgGrpRef">🔄 Guruhlarni yangilash</button><label style="display:flex;gap:6px;align-items:center"><input type="checkbox" id="tgGrpCopy"> Hujjatlardan menga ham nusxa (shaxsiy chatga)</label></div>'
   +'<div id="tgGrpTbl"></div><div class="hint" id="tgGrpSt" style="margin-top:6px"></div>';
  after.parentNode.insertBefore(b,after.id==='tqBox'?after.nextSibling:after);
  $('tgGrpRef').onclick=refresh;$('tgGrpCopy').checked=DB.meta.tgGrpCopy!==false;$('tgGrpCopy').onchange=function(){DB.meta.tgGrpCopy=this.checked;sv();};
  render();
}

/* ---------- «🔒 Maxsus texnikalar» kartasi (Wialon → Telegram xabarnomalari) ---------- */
var HL=null;
function hst(t){var e=$('ntxHideSt');if(e)e.innerHTML=t;}
function hiddenMap(){var m={};(HL||DB.meta.ntHide||[]).forEach(function(x){m[normPlate(x.p)]=x;});return m;}
function hRender(){
  var box=$('ntxHide');if(!box)return;var d=$('ntxHD').value,dx=$('ntxHX').value,m=hiddenMap();
  var dxs=d?dxOf(d):[];$('ntxHX').innerHTML='<option value="">— DXSH —</option>'+dxs.map(function(n){return '<option'+(n===dx?' selected':'')+'>'+E(n)+'</option>';}).join('');
  var pl=[];if(d&&dx)(DB.mchj||[]).forEach(function(mm){if(mm.tumanId===d&&norm(mm.name)===norm(dx))(mm.plates||[]).forEach(function(p){if(pl.indexOf(p)<0)pl.push(p);});});
  $('ntxHV').innerHTML=!d||!dx?'<div class="hint">Tuman va DXSH tanlang.</div>':(!pl.length?'<div class="hint">Bu DXSH da mashina yo\'q.</div>'
    :'<label style="display:block;margin:2px 0 6px;font-weight:700"><input type="checkbox" id="ntxHAll" style="width:auto;height:auto;appearance:auto"> hammasini belgilash</label>'+pl.map(function(p){return '<label style="display:flex;gap:8px;align-items:center;padding:3px 0;cursor:pointer"><input type="checkbox" class="ntxHp" value="'+E(p)+'" style="width:auto;height:auto;appearance:auto"'+(m[normPlate(p)]?' checked':'')+'><b>'+E(p)+'</b>'+(m[normPlate(p)]?' <span style="font-size:11px;color:#9a3412">🔒 yashirilgan</span>':'')+'</label>';}).join(''));
  var a=$('ntxHAll');if(a)a.onchange=function(){var c=this.checked;$('ntxHV').querySelectorAll('.ntxHp').forEach(function(x){x.checked=c;});};
  var L=HL||DB.meta.ntHide||[];
  $('ntxHL').innerHTML=L.length?'<div style="font-weight:700;margin:8px 0 4px">Hozir yashirilgan: '+L.length+' ta</div>'+L.map(function(x,i){return '<div style="display:flex;gap:8px;align-items:center;padding:4px 0;border-top:1px solid #eef2f7"><b style="white-space:nowrap">🔒 '+E(x.p)+'</b><span style="flex:1;font-size:12px;opacity:.8">'+E(x.dx||'')+(x.to?' · '+E(ddmm(x.to))+' gacha':' · doimiy')+(x.r?' · '+E(x.r):'')+'</span><button type="button" class="ntx-btn ntxHU" data-i="'+i+'" style="margin:0">↩ Qaytarish</button></div>';}).join(''):'<div class="hint" style="margin-top:6px">Hozircha yashirilgan mashina yo\'q.</div>';
  $('ntxHL').querySelectorAll('.ntxHU').forEach(function(b){b.onclick=function(){var L2=(HL||DB.meta.ntHide||[]).slice();L2.splice(+this.getAttribute('data-i'),1);save(L2,'↩ Qaytarildi: endi bu mashina guruhlarga yana tushadi.');};});
}
async function load(){try{var j=await call('GET','/nt/hide');HL=(j.list||[]).map(function(x){return {p:x.p,r:x.r,to:x.to,dx:x.dx,at:x.at};});DB.meta.ntHide=HL;sv();hRender();hst('');}catch(e){hst('❌ '+E(e.message||e));hRender();}}
async function save(L,ok){hst('⏳ Saqlanmoqda…');try{await call('POST','/nt/hide',{list:L});HL=L;DB.meta.ntHide=L;sv();hRender();hst('✅ '+ok);}catch(e){hst('❌ '+E(e.message||e));}}
function hideUi(){
  if(!owner()||$('ntxHide'))return;var grid=document.querySelector('#wlNt .ntx-grid');if(!grid)return;
  var c=document.createElement('section');c.className='ntx-card';c.id='ntxHide';
  c.innerHTML='<h4>🔒 Maxsus texnikalar (guruhlarga tushmaydi)</h4><small style="display:block;opacity:.75;margin:-4px 0 8px;line-height:1.4">Belgilangan mashinalarning kirdi-chiqdisi <b>hech qaysi guruhga</b> va guruhdagi kunlik yakunga tushmaydi — faqat sizning shaxsiy chatingizga «🔒 Maxsus» bo\'lib keladi, kun oxirida alohida «Maxsus yakun». Dasturdagi hisobotlar o\'zgarmaydi.</small>'
   +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><select id="ntxHD"><option value="">— tuman —</option>'+dists().map(function(d){return '<option value="'+E(d.id)+'">'+E(d.name)+'</option>';}).join('')+'</select><select id="ntxHX"><option value="">— DXSH —</option></select></div>'
   +'<div id="ntxHV" style="margin:8px 0;max-height:220px;overflow:auto"></div>'
   +'<div style="display:grid;grid-template-columns:1fr 150px;gap:8px"><input class="ntx-in" id="ntxHR" placeholder="Sababi (ixtiyoriy)"><input class="ntx-in" type="date" id="ntxHT" title="Qaysi sanagacha (bo\'sh — doimiy)"></div>'
   +'<div style="margin-top:8px"><button type="button" class="ntx-btn" id="ntxHS">💾 Saqlash</button><button type="button" class="ntx-btn" id="ntxHRf">🔄 Serverdan yangilash</button></div>'
   +'<div class="ntx-out" id="ntxHideSt"></div><div id="ntxHL"></div>';
  grid.appendChild(c);
  $('ntxHD').onchange=function(){$('ntxHX').value='';hRender();};$('ntxHX').onchange=hRender;$('ntxHRf').onclick=load;
  $('ntxHS').onclick=function(){var d=$('ntxHD').value,dx=$('ntxHX').value;if(!d||!dx){hst('Avval tuman va DXSH ni tanlang.');return;}
    var on={},offAll={};$('ntxHV').querySelectorAll('.ntxHp').forEach(function(x){offAll[normPlate(x.value)]=1;if(x.checked)on[normPlate(x.value)]=x.value;});
    var r=$('ntxHR').value.trim(),to=$('ntxHT').value,L=(HL||DB.meta.ntHide||[]).filter(function(x){var k=normPlate(x.p);return !offAll[k]||on[k];});
    var have={};L.forEach(function(x){have[normPlate(x.p)]=x;});
    Object.keys(on).forEach(function(k){if(have[k]){if(r)have[k].r=r;if(to)have[k].to=to;}else L.push({p:on[k],r:r,to:to,dx:dx,at:Date.now()});});
    save(L,'Saqlandi: '+Object.keys(on).length+' ta mashina yashirildi ('+dx+'). Server keyingi tekshiruvdan boshlab qo\'llaydi.');};
  hRender();var dt=document.getElementById('wlNt');if(dt&&dt.open)load();else if(dt)dt.addEventListener('toggle',function f(){if(dt.open){load();dt.removeEventListener('toggle',f);}});
}
var n=0,iv=setInterval(function(){try{if(typeof DB!=='undefined'&&DB.meta){grpUi();hideUi();}}catch(e){}if(++n>2400)clearInterval(iv);},700);
window.__pgGrp={gk:gk,autoMatch:autoMatch,pushMap:pushMap,topic:topic,refresh:refresh,render:render,dxOf:dxOf,load:load,hRender:hRender};
})();
