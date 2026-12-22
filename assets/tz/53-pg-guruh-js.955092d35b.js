/* v8.19: TUMAN GURUHLARI (har DXSH — alohida mavzu) va MAXSUS TEXNIKALAR.
   1) Solishtirish → Telegram → «👥 Tuman guruhlari»: botni admin qilgan guruhda egasi /ulash yozadi; bu yerda guruhga tuman tanlanadi,
      DXSH mavzulari ochiladi. Shu tumanga yuboriladigan hujjatlar: jonli kirdi-chiqdi, maʼlumotnoma va javob natijasi — o'z DXSH mavzusiga (tuman hujjati DXSH larga bo'linadi);
      General ga hech narsa tushmaydi (v8.21). Xarita serverga ham yuboriladi (/grp/map).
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
function dxReg(id){var o=[],s={};(DB.mchj||[]).forEach(function(m){if(m.tumanId!==id)return;var n=clean(m.name);if(n&&!s[norm(n)]){s[norm(n)]=1;o.push(n);}});return o.sort(function(a,b){return a.localeCompare(b);});}
/* v8.19.1: tuman — GEOZONA bo'yicha. Shu tuman poligoniga (geozonasiga) oxirgi 14 kunda kirgan mashinalarning DXSHlari ham
   (boshqa tumanda ro'yxatda bo'lsa ham, masalan Andijon shahar DXSHsi Paxtaobod poligoniga tashlasa), qo'lda qo'shilganlar va bog'langan mavzular. */
var OBS={rev:-1,m:{}};
function observed(d){if(OBS.rev!==window.__dbRev)OBS={rev:window.__dbRev,m:{}};if(OBS.m[d])return OBS.m[d];var o={};
  try{Object.keys(DB.gps||{}).sort().slice(-14).forEach(function(dt){var L=DB.gps[dt];if(!Array.isArray(L))return;L.forEach(function(r){try{if(!r||distForGeo(r.geozone)!==d)return;var m=mchjForPlate(r.plate,d),n=m&&clean(m.name);if(n)o[n]=1;}catch(e){}});});}catch(e){}
  return OBS.m[d]=Object.keys(o);}
function dxOf(id,all){var o=[],s={},add=function(n){n=clean(n);var k=gk(n);if(n&&k&&!s[k]){s[k]=1;o.push(n);}};dxReg(id).forEach(add);observed(id).forEach(add);
  var g=G()[id];if(g){(g.extra||[]).forEach(add);if(g.topics)Object.keys(g.topics).forEach(function(k){if(!s[k]&&g.topics[k]&&g.topics[k].n&&k!==gk(NODX))add(g.topics[k].n);});}
  var off=(!all&&g&&g.off)||[];if(off.length)o=o.filter(function(n){return off.indexOf(gk(n))<0;});   /* ✕ bilan ro'yxatdan olinganlar */
  return o.sort(function(a,b){return a.localeCompare(b);});}
function allDx(){var o=[],s={};(DB.mchj||[]).forEach(function(m){var n=clean(m.name),k=gk(n);if(n&&k&&!s[k]){s[k]=1;o.push(n);}});return o.sort(function(a,b){return a.localeCompare(b);});}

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
    if(!hit.length){hit=L.filter(function(x){var q=gk(x.n);return !used[x.t]&&q.length>=5&&k.length>=5&&(q.indexOf(k)>=0||k.indexOf(q)>=0);});var nm2={};hit.forEach(function(x){nm2[gk(x.n)]=1;});if(Object.keys(nm2).length>1)hit=[];}
    if(hit.length){hit.sort(function(a,b){return b.t-a.t;});g.topics[k]={t:hit[0].t,n:hit[0].n};used[hit[0].t]=1;n++;}});   /* bir xil nomli bir nechta mavzu bo'lsa — eng yangisi */
  if(n)sv();return n;}
var PT=null;
function pushMap(now){clearTimeout(PT);var f=async function(){var m={},g=G();Object.keys(g).forEach(function(d){var x=fix(g[d]);if(!x||!x.chat)return;var t={},nm={};Object.keys(x.topics).forEach(function(k){t[k]=x.topics[k].t;});(x.off||[]).forEach(function(k){if(!x.topics[k])t[k]=0;});dxOf(d).forEach(function(n){nm[gk(n)]=n;});m[d]={chat:x.chat,tn:distName(d),t:t,n:nm};});
  try{await call('POST','/grp/map',{m:m});Object.keys(g).forEach(function(d){var x=g[d];if(x&&x.topics)Object.keys(x.topics).forEach(function(k){delete x.topics[k].man;});});return true;}catch(e){st('❌ Serverga saqlanmadi: '+E(e.message||e));return false;}};
  if(now)return f();PT=setTimeout(f,800);}
async function pullMap(){try{var j=await call('GET','/grp/map'),M=j.m||{},g=G(),ch=false;Object.keys(M).forEach(function(d){
    if(!g[d]&&!distOfChat(M[d].chat)){var fx=(LIST||[]).find(function(y){return String(y.id)===String(M[d].chat);});g[d]={chat:String(M[d].chat),title:fx?fx.title:String(M[d].chat),topics:{},noForum:fx?!fx.forum:false,_v:2};ch=true;}   /* serverdagi bog'lanish dasturda yo'qolgan bo'lsa — tiklanadi */
    var x=GG(d);if(!x||String(x.chat)!==String(M[d].chat))return;var T=M[d].t||{};
    Object.keys(T).forEach(function(k){var o=x.topics[k];if(o&&o.man)return;if((x.off||[]).indexOf(k)>=0)return;if(!o||o.t!==T[k]){var nm=(srvTopics(x.chat).find(function(y){return y.t===T[k];})||{}).n||(o&&o.n)||k;x.topics[k]={t:T[k],n:nm};ch=true;}});});if(ch)sv();}catch(e){}}

/* ---------- yuborish yo'li (11-s43 tgPost chaqiradi) ---------- */
var LT=0;
async function topic(dist,dx,forget){
  var g=GG(dist);if(!g||!g.chat)return null;if(dx==='__gen')return null;   /* General — faqat tuman jami */
  var nm=dx?clean(dx):NODX;if(/^DXSH ko.rsatilmagan$/i.test(nm))nm=NODX;var key=gk(nm),x=g.topics[key];if(x&&x.t)return x.t;
  if(g.noForum)return null;
  if(autoMatch(dist)&&g.topics[key])return g.topics[key].t;
  if(!forget&&Date.now()-LT>30000){try{var jl=await call('GET','/grp/list');LIST=jl.groups||LIST;LT=Date.now();}catch(e){}if(autoMatch(dist)&&g.topics[key])return g.topics[key].t;}   /* ochishdan oldin guruhdagi mavzular qayta olinadi */
  var j=await call('POST','/grp/topic',forget?{chat:g.chat,name:nm,forget:forget}:{chat:g.chat,name:nm});
  g.topics[key]={t:j.thread,n:nm};sv();pushMap();return j.thread;
}
/* v8.21.1: dastur hujjatlari (GPS tasdiqlamagan, yozilmagan qatnovlar, javob natijasi) tuman guruhiga YUBORILMAYDI — avvalgidek bot chatiga.
   Tuman guruhiga faqat server yuboradi: jonli kirdi-chiqdi va 00:30 dagi DXSH yakuni. */
var DOCS_TO_GROUP=false;
window.__pgTgGrpOn=function(dist){if(!DOCS_TO_GROUP)return false;var g=dist&&GG(dist);return !!(g&&g.chat&&!g.noForum);};
window.__pgTgRoute=async function(){
  var r=window.__tgRoute;if(!DOCS_TO_GROUP||!r||!r.dist||r.dx==='__gen')return null;var g=GG(r.dist);if(!g||!g.chat)return null;   /* v8.21: General ga hech narsa — tuman bo'yicha xabar faqat sizga */
  var th=null;try{th=await topic(r.dist,r.dx);}catch(e){th=null;}
  return {chat:g.chat,thread:th,copy:DB.meta.tgGrpCopy!==false,dist:r.dist,dx:r.dx||''};
};
window.__pgTgTopicReset=async function(rt){var g=GG(rt.dist);if(g&&rt.dx!=='__gen'){var nm=rt.dx?clean(rt.dx):NODX;if(/^DXSH ko.rsatilmagan$/i.test(nm))nm=NODX;delete g.topics[gk(nm)];if(LIST)LIST.forEach(function(x){if(String(x.id)===String(g.chat)&&x.list)x.list=x.list.filter(function(y){return y.t!==rt.thread;});});sv();}var th=null;try{th=await topic(rt.dist,rt.dx,rt.thread||0);}catch(e){}return Object.assign({},rt,{thread:th});};   /* mavzu o'chirilgan: serverga ham aytiladi */
window.__pgTgSent=function(rt){var g=G()[rt.dist];if(g){g.last=Date.now();}};

/* ---------- «Tuman guruhlari» kartasi ---------- */
var LIST=null,busy=false;
function st(t){var e=$('tgGrpSt');if(e)e.innerHTML=t;}
function badge(ok,t){return '<span style="display:inline-block;margin:0 4px 2px 0;padding:2px 8px;border-radius:99px;font-size:11.5px;font-weight:700;background:'+(ok?'#dcfce7;color:#166534':'#fee2e2;color:#991b1b')+'">'+(ok?'✓ ':'✗ ')+t+'</span>';}
function distOfChat(chat){var g=G();for(var k in g)if(g[k]&&String(g[k].chat)===String(chat))return k;return '';}
function rowsData(){var m={},o=[];(LIST||[]).forEach(function(x){m[x.id]=1;o.push(x);});var g=G();Object.keys(g).forEach(function(k){var x=g[k];if(x&&x.chat&&!m[x.chat]){m[x.chat]=1;o.push({id:x.chat,title:x.title||x.chat,old:true});}});return o;}
function dxRows(d){
  var g=GG(d),L=srvTopics(g.chat),dx=dxOf(d),h='<div style="margin:6px 0 2px 8px;padding:8px 10px;border-left:3px solid #93c5fd;background:rgba(147,197,253,.08);border-radius:6px">'
   +'<div style="font-size:12.5px;font-weight:700;margin-bottom:4px">DXSH → mavzu <span class="hint" style="font-weight:400">(General ga hech narsa tushmaydi; kunlik yakun har DXSH mavzusiga 00:30 da)</span></div>';
  if(!dx.length)return h+'<div class="hint">Bu tumanda DXSH yo\'q (Korxonalar ro\'yxati).</div></div>';
  dx.forEach(function(nm){var k=gk(nm),cur=g.topics[k],opts='<option value="">➕ yangi mavzu (o\'zi ochiladi)</option>',seen={};
    L.forEach(function(x){seen[x.t]=1;opts+='<option value="'+x.t+'"'+(cur&&cur.t===x.t?' selected':'')+'>'+E(x.n)+' (№ '+x.t+')</option>';});
    if(cur&&!seen[cur.t])opts+='<option value="'+cur.t+'" selected>'+E(cur.n||('Mavzu '+cur.t))+'</option>';
    var cid=String(g.chat).replace(/^-100/,'');h+='<div style="display:flex;gap:8px;align-items:center;padding:3px 0;flex-wrap:wrap"><span style="min-width:190px;font-weight:600">'+(cur?'✅':'⚪')+' '+E(nm)+'</span><select class="tgDxSel" data-dist="'+E(d)+'" data-k="'+E(k)+'" data-n="'+E(nm)+'" style="max-width:260px">'+opts+'</select>'+(cur?'<a href="https://t.me/c/'+E(cid)+'/'+cur.t+'" target="_blank" rel="noopener" style="font-size:12px">mavzu № '+cur.t+' ↗</a>':'')+'<button type="button" class="btn ghost tgDxOff" data-dist="'+E(d)+'" data-k="'+E(k)+'" data-n="'+E(nm)+'" title="Ro\'yxatdan olib tashlash (Telegramdagi mavzu o\'chmaydi)" style="padding:2px 9px;color:#b91c1c">✕</button></div>';});
  var have={};dx.forEach(function(n){have[gk(n)]=1;});var rest=allDx().filter(function(n){return !have[gk(n)];});
  h+='<div style="display:flex;gap:8px;align-items:center;margin-top:6px;flex-wrap:wrap"><select class="tgDxAddS" data-dist="'+E(d)+'" style="max-width:260px"><option value="">— boshqa DXSH qo\'shish —</option>'+rest.map(function(n){return '<option>'+E(n)+'</option>';}).join('')+'</select><button type="button" class="btn ghost tgDxAdd" data-dist="'+E(d)+'" style="padding:4px 10px">➕ Qo\'shish</button>'
   +((g.extra||[]).length?'<span class="hint">Qo\'lda qo\'shilgan: '+(g.extra||[]).map(function(n,i){return E(n)+' <a href="#" class="tgDxRm" data-dist="'+E(d)+'" data-i="'+i+'" style="color:#b91c1c;text-decoration:none">✕</a>';}).join(', ')+'</span>':'')+'</div>'
   +'<div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap"><button type="button" class="btn ghost tgGrpTest" data-dist="'+E(d)+'" data-m="hello" style="padding:4px 10px">🧪 Sinov xabari (General + har DXSH)</button><button type="button" class="btn ghost tgGrpTest" data-dist="'+E(d)+'" data-m="last" style="padding:4px 10px">🧪 Oxirgi qatnov namunasi</button></div>'
   +'<div style="display:flex;gap:8px;margin-top:6px;flex-wrap:wrap;align-items:center"><select class="tgBfD" data-dist="'+E(d)+'" style="max-width:120px"><option value="0">bugun</option><option value="1">kecha</option></select><button type="button" class="btn ghost tgBf" data-dist="'+E(d)+'" style="padding:4px 10px">📤 Guruhga hali tushmagan qatnovlarni yuborish</button><span class="hint">guruh ulanishidan oldingilari ham; takrorlanmaydi, maxsus va olib tashlanganlar yuborilmaydi</span></div>'
   +'<div class="hint" style="margin-top:4px">Ro\'yxat geozona bo\'yicha: shu tuman poligoniga kirgan har qaysi DXSH mashinasi (boshqa tumanniki bo\'lsa ham) o\'z DXSH mavzusiga tushadi, mavzusi yo\'q bo\'lsa o\'zi ochiladi.</div>';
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
    if(!d&&old&&!confirm(title+' guruhini '+distName(old)+' dan ajratasizmi? Ajratilsa, bu guruhga xabarlar tushmay qoladi.')){render();return;}
    if(d&&g[d]&&String(g[d].chat)!==String(chat)&&!confirm(distName(d)+' boshqa guruhga ulangan edi. Shu guruhga o\'tkazilsinmi?')){render();return;}
    var ST=DB.meta.tgGrpStash=DB.meta.tgGrpStash||{};if(keep&&keep.topics)ST[chat]=Object.assign({},ST[chat]||{},keep.topics);   /* mavzular eslab qolinadi — qayta tanlansa yangisi ochilmaydi */
    if(old)delete g[old];
    if(d){var fx=(LIST||[]).find(function(x){return String(x.id)===String(chat);});g[d]={chat:chat,title:title,topics:Object.assign({},ST[chat]||{},keep&&old===d?keep.topics:{}),noForum:fx?!fx.forum:false,_v:2};var m=autoMatch(d);
      sv();render();pushMap();st('✅ <b>'+E(title)+'</b> → '+E(distName(d))+'. '+(m?m+' ta DXSH mavjud mavzuga o\'zi bog\'landi. ':'')+'Qolganlarini ro\'yxatdan tanlang yoki «📂 Yetishmaganlarini ochish» ni bosing.');}
    else{sv();render();pushMap();st('Guruh tumandan ajratildi.');}};});
  tb.querySelectorAll('.tgDxSel').forEach(function(s){s.onchange=function(){var g=GG(this.getAttribute('data-dist')),k=this.getAttribute('data-k'),v=+this.value;if(!g)return;
    if(v){var nm=(srvTopics(g.chat).find(function(y){return y.t===v;})||{}).n||('Mavzu '+v);g.topics[k]={t:v,n:nm,man:1};}else delete g.topics[k];
    sv();render();pushMap();st(v?'✅ '+E(this.getAttribute('data-n'))+' → «'+E(g.topics[k].n)+'» mavzusi.':'⚪ '+E(this.getAttribute('data-n'))+': birinchi xabarda yangi mavzu o\'zi ochiladi.');};});
  tb.querySelectorAll('.tgGrpTop').forEach(function(b){b.onclick=function(){openTopics(this.getAttribute('data-dist'),this);};});
  tb.querySelectorAll('.tgDxAdd').forEach(function(b){b.onclick=function(){var d=this.getAttribute('data-dist'),sel=tb.querySelector('.tgDxAddS[data-dist="'+d+'"]'),n=sel&&sel.value,g=GG(d);if(!n||!g){st('Avval DXSH ni tanlang.');return;}
    g.extra=g.extra||[];if(g.extra.indexOf(n)<0)g.extra.push(n);var m=autoMatch(d);sv();render();pushMap();st('✅ '+E(n)+' '+E(distName(d))+' guruhiga qo\'shildi.'+(m?' Mavjud mavzuga o\'zi bog\'landi.':' Mavzu tanlang yoki birinchi xabarda o\'zi ochiladi.'));};});
  tb.querySelectorAll('.tgDxRm').forEach(function(a){a.onclick=function(e){e.preventDefault();var g=GG(this.getAttribute('data-dist'));if(!g||!g.extra)return;g.extra.splice(+this.getAttribute('data-i'),1);sv();render();};});
  tb.querySelectorAll('.tgDxOff').forEach(function(b){b.onclick=function(){var d=this.getAttribute('data-dist'),k=this.getAttribute('data-k'),nm=this.getAttribute('data-n'),g=GG(d);if(!g)return;
    if(!confirm(nm+' ni '+distName(d)+' guruhi ro\'yxatidan olib tashlaysizmi?\n\nTelegramdagi mavzu o\'chmaydi. Agar shu DXSH mashinasi baribir shu poligonga kirsa, kirdi-chiqdisi o\'z mavzusiga tushaveradi (geozona bo\'yicha).'))return;
    g.extra=(g.extra||[]).filter(function(x){return gk(x)!==k;});g.off=g.off||[];if(g.off.indexOf(k)<0)g.off.push(k);delete g.topics[k];sv();render();pushMap();st('✕ '+E(nm)+' ro\'yxatdan olindi.');};});
  tb.querySelectorAll('.tgBf').forEach(function(btn){btn.onclick=async function(){var d=this.getAttribute('data-dist'),sel=tb.querySelector('.tgBfD[data-dist="'+d+'"]'),back=sel&&sel.value==='1',dt=isoLocal(new Date(Date.now()-(back?864e5:0)));
    btn.disabled=true;st('⏳ Hisoblanmoqda…');
    try{await pushMap(true);var j=await call('POST','/grp/backfill',{did:d,date:dt,dry:1});
      if(!j.n){st('✅ '+E(ddmm(dt))+': guruhga tushmagan qatnov yo\'q — hammasi yuborilgan.');btn.disabled=false;return;}
      var det=Object.keys(j.byDx||{}).map(function(k){return k+' — '+j.byDx[k];}).join('\n');
      if(!confirm(ddmm(dt)+' kuni '+distName(d)+' poligoniga kirgan, guruhga hali tushmagan '+j.n+' ta qatnov o\'z DXSH mavzulariga yuboriladi:\n\n'+det+'\n\nYuborilsinmi?')){st('Bekor qilindi.');btn.disabled=false;return;}
      var tot=0,left=j.n;for(var k=0;k<15&&left>0;k++){st('⏳ Yuborilmoqda… '+tot+'/'+j.n);var r=await call('POST','/grp/backfill',{did:d,date:dt});tot+=r.sent||0;if(!r.sent)break;left=r.left||0;}
      st((left?'⚠️ ':'✅ ')+tot+' ta qatnov o\'z DXSH mavzulariga yuborildi.'+(left?' Qolgan '+left+' ta — tugmani yana bosing.':''));}
    catch(e){st('❌ '+E(e.message||e));}btn.disabled=false;};});
  tb.querySelectorAll('.tgGrpTest').forEach(function(b){b.onclick=async function(){var d=this.getAttribute('data-dist'),mode=this.getAttribute('data-m');
    if(!confirm(mode==='last'?'Har bir DXSH mavzusiga shu DXSH ning oxirgi haqiqiy qatnovi «🧪 SINOV» belgisi bilan yuborilsinmi? (hisobga olinmaydi)':'General va har bir DXSH mavzusiga «🧪 SINOV» xabari yuborilsinmi? (hisobga olinmaydi)'))return;
    this.disabled=true;st('⏳ Sinov yuborilmoqda…');try{await pushMap(true);var j=await call('POST','/grp/test',{did:d,mode:mode}),L=j.sent||[],bad=L.filter(function(x){return !x.ok;});
      st((bad.length?'⚠️ ':'✅ ')+'Sinov: '+(L.length-bad.length)+'/'+L.length+' ta mavzuga yuborildi. Guruhni oching — har xabar o\'z mavzusida turganini tekshiring.'+(bad.length?'<br>Yuborilmadi: '+bad.map(function(x){return E(x.to)+' ('+E(x.err)+')';}).join(', '):''));}
    catch(e){st('❌ '+E(e.message||e));}this.disabled=false;};});
}
async function refresh(){if(busy)return;busy=true;st('⏳ Guruhlar olinmoqda…');
  try{var j=await call('GET','/grp/list');LIST=j.groups||[];LT=Date.now();var g=G(),m=0;LIST.forEach(function(x){var d=distOfChat(x.id);if(d){g[d].title=x.title;g[d].noForum=!x.forum;}});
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
   +'<div class="hint">1) Guruh sozlamalarida <b>«Mavzular» (Topics)</b> yoqilgan bo\'lsin. 2) Botni <b>admin</b> qiling («Xabar yuborish» va «Mavzularni boshqarish»). 3) Guruhda <b>/ulash</b> yozing — General da bir marta va <b>oldin ochilgan har bir mavzu ichida</b> bir marta. 4) Shu yerda «🔄 Guruhlarni yangilash» → tumanni tanlang → DXSH larning mavzusini tekshiring.<br>Shundan keyin: har mashinaning kirdi-chiqdisi — <b>o\'z DXSH mavzusiga</b> (maʼlumotnoma, yozilmagan qatnovlar va javob natijasi guruhga emas — avvalgidek bot chatiga); har kuni 00:30 da har DXSH mavzusiga o\'z kunlik yakuni; <b>General ga hech narsa tushmaydi</b>. Yangi DXSH qo\'shilsa — mavzusi o\'zi ochiladi. Guruh ulanmagan tumanlar va eski guruhlar — avvalgidek.</div>'
   +'<div class="row" style="gap:10px;align-items:center;margin:8px 0;flex-wrap:wrap"><button type="button" class="btn blue" id="tgGrpRef">🔄 Guruhlarni yangilash</button><button type="button" class="btn ghost" id="tgTumSum" title="Eski tuman guruhlaridan qaysi biriga kechagi kunlik yakun tushmay qolgan bo\'lsa — faqat o\'shalarga yuboradi">📨 Kechagi yakun — tushmay qolgan tuman guruhlariga</button><span style="display:inline-flex;gap:6px;align-items:center;flex-wrap:wrap;padding:4px 8px;border:1px solid #c7d2fe;border-radius:10px"><span class="hint" style="margin:0">DXSH mavzulariga kunlik yakun:</span><input type="date" id="tgDsD" style="width:auto"><select id="tgDsT" style="width:auto"><option value="">barcha tuman guruhlari</option></select><button type="button" class="btn ghost" id="tgDsB" title="Tanlangan kunning kunlik yakuni har DXSH mavzusiga. Avval yuborilgan mavzuga qayta yuborilmaydi.">📨 Yuborish</button></span><label style="display:none;gap:6px;align-items:center"><input type="checkbox" id="tgGrpCopy"> Hujjatlardan menga ham nusxa (shaxsiy chatga)</label></div>'
   +'<div id="tgGrpTbl"></div><div class="hint" id="tgGrpSt" style="margin-top:6px"></div>';
  after.parentNode.insertBefore(b,after.id==='tqBox'?after.nextSibling:after);
  $('tgGrpRef').onclick=refresh;
  (function(){var dd=$('tgDsD'),sel=$('tgDsT'),iso=function(t){var x=new Date(t+5*3600e3);return x.toISOString().slice(0,10);},y=iso(Date.now()-864e5);dd.value=y;dd.max=y;dd.min=iso(Date.now()-8*864e5);
   var g=G(),nm={};dists().forEach(function(d){nm[d.id]=d.name;});Object.keys(g).forEach(function(id){if(g[id]&&g[id].chat){var o=document.createElement('option');o.value=id;o.textContent=nm[id]||g[id].title||id;sel.appendChild(o);}});
   $('tgDsB').onclick=async function(){var btn=this,dt=dd.value,did=sel.value;if(!dt){st('Sanani tanlang.');return;}   /* v8.26: /grp/daysum — takrorsiz */
    if(!confirm(dt.split('-').reverse().join('.')+' kunlik yakuni '+(did?(sel.options[sel.selectedIndex].text+' guruhidagi'):'barcha tuman guruhlaridagi')+' DXSH mavzulariga yuborilsinmi?\n\nAvval yuborilgan mavzularga qayta yuborilmaydi.'))return;
    btn.disabled=true;st('⏳ Yuborilmoqda…');var tot=0,j=null;
    try{for(var k=0;k<10;k++){j=await call('POST','/grp/daysum',{date:dt,did:did});tot+=j.sent||0;if(!j.left)break;st('⏳ Yuborilmoqda… '+tot+' ta mavzu');}
     st(tot?('✅ '+tot+' ta DXSH mavzusiga '+E(dt.split('-').reverse().join('.'))+' yakuni yuborildi.'+(j&&j.left?' Qolganlari bor — tugmani yana bosing.':'')):('ℹ️ '+E((j&&j.info)||'Yangi yakun yo\'q')+'.'));}
    catch(e){st('❌ '+E(e.message||e));}btn.disabled=false;};})();
  $('tgTumSum').onclick=async function(){var btn=this,dt=isoLocal(new Date(Date.now()-864e5));   /* v8.21.2: /nt/tumsum — takrorsiz */
    if(!confirm(ddmm(dt)+' kunlik yakuni eski tuman guruhlaridan faqat TUSHMAY QOLGANLARIGA yuborilsinmi?\n\nAvval yuborilgan guruhlarga qayta yuborilmaydi.'))return;
    btn.disabled=true;st('⏳ Yuborilmoqda…');var tot=0,j=null;
    try{for(var k=0;k<6;k++){j=await call('POST','/nt/tumsum',{date:dt});tot+=j.sent||0;if(!j.left||!j.sent)break;}
      st(tot?('✅ '+tot+' ta tuman guruhiga '+E(ddmm(dt))+' yakuni yuborildi.'+(j&&j.left?' Qolgan: '+E((j.leftNames||[]).join(', '))+' — tugmani yana bosing.':'')):('ℹ️ '+E((j&&j.info)||'Yangi yakun yo\'q')+'.'+(j&&j.left?' Yuborilmadi: '+E((j.leftNames||[]).join(', ')):'')));}
    catch(e){st('❌ '+E(e.message||e));}btn.disabled=false;};$('tgGrpCopy').checked=DB.meta.tgGrpCopy!==false;$('tgGrpCopy').onchange=function(){DB.meta.tgGrpCopy=this.checked;sv();};
  render();setTimeout(function(){if(window.__fbToken)refresh();},1500);   /* ochilganda bir marta: guruhlar va serverdagi bog'lanish */
}

/* ---------- «🔒 Maxsus texnikalar» kartasi (Wialon → Telegram xabarnomalari) ---------- */
var HL=null;
function hst(t){var e=$('ntxHideSt');if(e)e.innerHTML=t;}
function hiddenMap(){var m={};(HL||DB.meta.ntHide||[]).forEach(function(x){m[normPlate(x.p)]=x;});return m;}
function hRender(){
  var box=$('ntxHide');if(!box)return;var d=$('ntxHD').value,dx=$('ntxHX').value,m=hiddenMap();
  var dxs=d?dxOf(d,1):[],dxn='';dxs.forEach(function(n){if(gk(n)===dx)dxn=n;});$('ntxHX').innerHTML='<option value="">— DXSH —</option>'+dxs.map(function(n){return '<option value="'+E(gk(n))+'"'+(gk(n)===dx?' selected':'')+'>'+E(n)+'</option>';}).join('');
  var pl=[];if(d&&dx)(DB.mchj||[]).forEach(function(mm){if(gk(mm.name)===gk(dx))(mm.plates||[]).forEach(function(p){if(pl.indexOf(p)<0)pl.push(p);});});
  $('ntxHV').innerHTML=!d||!dx?'<div class="hint">Tuman va DXSH tanlang.</div>':(!pl.length?'<div class="hint">Bu DXSH da mashina yo\'q.</div>'
    :'<label style="display:block;margin:2px 0 6px;font-weight:700"><input type="checkbox" id="ntxHAll" style="width:auto;height:auto;appearance:auto"> hammasini belgilash</label>'+pl.map(function(p){return '<label style="display:flex;gap:8px;align-items:center;padding:3px 0;cursor:pointer"><input type="checkbox" class="ntxHp" value="'+E(p)+'" style="width:auto;height:auto;appearance:auto"'+(m[normPlate(p)]?' checked':'')+'><b>'+E(p)+'</b>'+(m[normPlate(p)]?' <span style="font-size:11px;color:#9a3412">🔒 yashirilgan</span>':'')+'</label>';}).join(''));
  var tp=$('ntxTP');if(tp){var cur=tp.value;tp.innerHTML='<option value="">— mashina —</option>'+pl.map(function(p){return '<option value="'+E(p)+'"'+(p===cur?' selected':'')+'>'+E(p)+'</option>';}).join('');}
  var a=$('ntxHAll');if(a)a.onchange=function(){var c=this.checked;$('ntxHV').querySelectorAll('.ntxHp').forEach(function(x){x.checked=c;});};
  var L=HL||DB.meta.ntHide||[];
  $('ntxHL').innerHTML=L.length?'<div style="font-weight:700;margin:8px 0 4px">Hozir yashirilgan: '+L.length+' ta</div>'+L.map(function(x,i){return '<div style="display:flex;gap:8px;align-items:center;padding:4px 0;border-top:1px solid #eef2f7"><b style="white-space:nowrap">🔒 '+E(x.p)+'</b><span style="flex:1;font-size:12px;opacity:.8">'+E(x.dx||'')+(x.to?' · '+E(ddmm(x.to))+' gacha':' · doimiy')+(x.r?' · '+E(x.r):'')+'</span><button type="button" class="ntx-btn ntxHU" data-i="'+i+'" style="margin:0">↩ Qaytarish</button></div>';}).join(''):'<div class="hint" style="margin-top:6px">Hozircha yashirilgan mashina yo\'q.</div>';
  $('ntxHL').querySelectorAll('.ntxHU').forEach(function(b){b.onclick=function(){var L2=(HL||DB.meta.ntHide||[]).slice();L2.splice(+this.getAttribute('data-i'),1);save(L2,'↩ Qaytarildi: endi bu mashina guruhlarga yana tushadi.');};});
}
/* v8.20: qatnovni tanlab olib tashlash (/nt/trips, /nt/hidetrip) */
var TR=null;
function tst(t){var e=$('ntxTSt');if(e)e.innerHTML=t;}
async function tLoad(){var p=$('ntxTP').value,d=$('ntxTD').value;if(!p){tst('Avval tuman, DXSH va mashinani tanlang.');return;}if(!d){tst('Sanani tanlang.');return;}
  tst('⏳ Qatnovlar olinmoqda…');$('ntxTV').innerHTML='';
  try{var j=await call('GET','/nt/trips?date='+encodeURIComponent(d)+'&plate='+encodeURIComponent(p));TR={d:d,p:j.plate||p,t:j.trips||[]};tDraw();tst(TR.t.length?'':'Bu kuni shu mashina poligonga kirmagan (Wialon).');}catch(e){tst('❌ '+E(e.message||e));}
  tList();}
function tDraw(){var v=$('ntxTV');if(!v||!TR)return;
  if(!TR.t.length){v.innerHTML='';return;}
  v.innerHTML='<div style="font-weight:700;margin-bottom:4px">'+E(TR.p)+' · '+E(ddmm(TR.d))+' — '+TR.t.length+' ta qatnov</div>'+TR.t.map(function(x,i){var st=x.gone?'<span style="color:#9a3412">olib tashlangan</span>':(x.sent?'guruhga yuborilgan':'hali yuborilmagan');
    return '<label style="display:flex;gap:8px;align-items:center;padding:4px 0;border-top:1px solid #eef2f7;cursor:pointer"><input type="checkbox" class="ntxTc" data-s="'+E(x.s)+'" style="width:auto;height:auto;appearance:auto"'+(x.hid?' checked':'')+'><b>'+(i+1)+'.</b> ⬇️ '+E(x.tin)+' → ⬆️ '+E(x.tout||'…')+'<span style="flex:1;font-size:12px;opacity:.8">'+E(x.geo)+' · '+st+'</span></label>';}).join('')
   +'<button type="button" class="ntx-btn" id="ntxTS" style="margin-top:8px">💾 Saqlash (belgilanganlar olib tashlanadi)</button>';
  $('ntxTS').onclick=tSave;}
async function tSave(){if(!TR)return;var sg=[].map.call(document.querySelectorAll('#ntxTV .ntxTc:checked'),function(x){return x.getAttribute('data-s');});
  if(sg.length&&sg.length===TR.t.length&&!confirm('Shu kungi barcha '+sg.length+' ta qatnov olib tashlansinmi? Butun mashinani yashirish uchun yuqoridagi «Saqlash» qulayroq.'))return;
  tst('⏳ Saqlanmoqda…');try{await call('POST','/nt/hidetrip',{date:TR.d,plate:TR.p,sigs:sg,r:($('ntxHR').value||'').trim()});tst('✅ Saqlandi: '+sg.length+' ta qatnov olib tashlanadi. Bot 5 daqiqa ichida guruhlardagi xabarlardan oladi.');TR.t.forEach(function(x){x.hid=sg.indexOf(x.s)>=0;});tDraw();tList();}catch(e){tst('❌ '+E(e.message||e));}}
async function tList(){var d=$('ntxTD').value,box=$('ntxTH');if(!d||!box)return;
  var only=[].map.call(($('ntxTP')||{options:[]}).options,function(o){return o.value;}).filter(Boolean),one=($('ntxTP')||{}).value;if(!only.length){box.innerHTML='';return;}
  try{var j=await call('GET','/nt/hidetrip?date='+encodeURIComponent(d)),L=(j.list||[]).filter(function(x){return one?normPlate(x.p)===normPlate(one):only.some(function(p){return normPlate(p)===normPlate(x.p);});});
    box.innerHTML=L.length?'<div style="font-weight:700;margin:8px 0 4px">'+E(ddmm(d))+' — olib tashlangan qatnovlar: '+L.length+' ta</div>'+L.map(function(x,i){return '<div style="display:flex;gap:8px;align-items:center;padding:4px 0;border-top:1px solid #eef2f7"><b style="white-space:nowrap">✂️ '+E(x.p)+'</b><span style="flex:1;font-size:12px;opacity:.8">kirdi '+E(String(x.s).split('|')[2]||'')+(x.r?' · '+E(x.r):'')+'</span><button type="button" class="ntx-btn ntxTU" data-i="'+i+'" style="margin:0">↩ Qaytarish</button></div>';}).join(''):'';
    box.querySelectorAll('.ntxTU').forEach(function(b){b.onclick=async function(){var x=L[+this.getAttribute('data-i')],rest=L.filter(function(y){return y.p===x.p&&y.s!==x.s;}).map(function(y){return y.s;});
      try{await call('POST','/nt/hidetrip',{date:d,plate:x.p,sigs:rest});tst('↩ Qaytarildi: '+E(x.p)+' (kirdi '+E(String(x.s).split('|')[2]||'')+') — kunlik yakunga yana qo\'shiladi.');if(TR&&TR.d===d)TR.t.forEach(function(t){if(t.s===x.s)t.hid=false;});tDraw();tList();}catch(e){tst('❌ '+E(e.message||e));}};});}
  catch(e){box.innerHTML='';}}
/* v8.21: olib tashlangan qatnovlar hisoboti (kun / oy, tuman, DXSH) — /nt/htrep */
var RR=[];
function rst(t){var e=$('ntxRS');if(e)e.innerHTML=t;}
function rUi(){if(!$('ntxRB'))return;var now=new Date();$('ntxRD').value=isoLocal(now);$('ntxRM').value=isoLocal(now).slice(0,7);
  $('ntxRB').onclick=function(){var p=$('ntxRep');p.style.display=p.style.display==='none'?'':'none';};
  $('ntxRK').onchange=function(){var m=this.value==='m';$('ntxRD').style.display=m?'none':'';$('ntxRM').style.display=m?'':'none';};
  $('ntxRT').innerHTML='<option value="">Barcha tumanlar</option>'+dists().map(function(d){return '<option value="'+E(d.id)+'">'+E(d.name)+'</option>';}).join('');
  $('ntxRT').onchange=function(){var d=this.value;$('ntxRX').innerHTML='<option value="">Barcha DXSH</option>'+(d?dxOf(d,1):allDx()).map(function(n){return '<option value="'+E(gk(n))+'">'+E(n)+'</option>';}).join('');rDraw();};
  $('ntxRT').onchange();$('ntxRX').onchange=rDraw;$('ntxRG').onclick=rLoad;$('ntxRE').onclick=rXls;}
function rRange(){if($('ntxRK').value==='m'){var m=$('ntxRM').value;if(!/^\d{4}-\d{2}$/.test(m))return null;var y=+m.slice(0,4),mo=+m.slice(5,7),last=new Date(y,mo,0).getDate();return [m+'-01',m+'-'+('0'+last).slice(-2)];}var d=$('ntxRD').value;return d?[d,d]:null;}
async function rLoad(){var r=rRange();if(!r){rst('Sanani tanlang.');return;}rst('⏳ Olinmoqda…');
  try{var j=await call('GET','/nt/htrep?from='+r[0]+'&to='+r[1]);RR=j.rows||[];rFill();rDraw();}catch(e){rst('❌ '+E(e.message||e));}}
function rFill(){RR.forEach(function(r){if(!r.dx){try{var m=mchjForPlate(r.p);if(m&&m.name)r.dx=clean(m.name);}catch(e){}}if(!r.dn&&r.geo){try{var d=distForGeo(r.geo);if(d){r.did=d;r.dn=distName(d);}}catch(e){}}});}   /* eski yozuvlarda DXSH/tuman yo'q bo'lsa — dasturdan */
function rRows(){var t=$('ntxRT').value,x=$('ntxRX').value;return RR.filter(function(r){if(t&&r.did&&r.did!==t)return false;if(t&&!r.did&&gk(r.dn||'')!==gk(distName(t)))return false;if(x&&gk(r.dx||'')!==x)return false;return true;}).sort(function(a,b){return (a.d+a.s).localeCompare(b.d+b.s);});}
function rDraw(){var box=$('ntxRL');if(!box)return;var L=rRows(),th='padding:5px 6px;text-align:left;border-bottom:1px solid #cbd5e1;font-size:12px;white-space:nowrap',td='padding:5px 6px;border-bottom:1px solid #eef2f7;font-size:12.5px;vertical-align:top';
  if(!RR.length){box.innerHTML='';rst($('ntxRL')&&RR?'Bu davrda olib tashlangan qatnov yo\'q.':'');return;}
  var per={};L.forEach(function(r){var k=r.dx||'—';per[k]=(per[k]||0)+1;});
  rst('Jami: <b>'+L.length+'</b> ta qatnov'+(Object.keys(per).length>1?' · '+Object.keys(per).map(function(k){return E(k)+' — '+per[k];}).join(', '):''));
  box.innerHTML='<table style="width:100%;border-collapse:collapse"><tr><th style="'+th+'">№</th><th style="'+th+'">Sana</th><th style="'+th+'">Tuman</th><th style="'+th+'">DXSH</th><th style="'+th+'">Mashina</th><th style="'+th+'">Kirdi → chiqdi</th><th style="'+th+'">Sabab</th><th style="'+th+'"></th></tr>'
   +L.map(function(r,i){return '<tr><td style="'+td+'">'+(i+1)+'</td><td style="'+td+'">'+E(ddmm(r.d))+'</td><td style="'+td+'">'+E(r.dn||'—')+'</td><td style="'+td+'">'+E(r.dx||'—')+'</td><td style="'+td+';font-weight:700;white-space:nowrap">'+E(r.p)+'</td><td style="'+td+';white-space:nowrap">'+E(r.tin||String(r.s).split('|')[2]||'')+' → '+E(r.tout||'…')+'</td><td style="'+td+'">'+E(r.r||'')+'</td><td style="'+td+'"><button type="button" class="ntx-btn ntxRU" data-d="'+E(r.d)+'" data-s="'+E(r.s)+'" data-p="'+E(r.p)+'" style="margin:0;padding:4px 8px">↩</button></td></tr>';}).join('')+'</table>';
  box.querySelectorAll('.ntxRU').forEach(function(b){b.onclick=async function(){var d=this.getAttribute('data-d'),sg=this.getAttribute('data-s'),p=this.getAttribute('data-p');
    if(!confirm(p+' ('+ddmm(d)+', kirdi '+(String(sg).split('|')[2]||'')+') qaytarilsinmi? Guruhdagi kunlik yakunga yana qo\'shiladi.'))return;
    var rest=RR.filter(function(r){return r.d===d&&r.p===p&&r.s!==sg;}).map(function(r){return r.s;});
    try{await call('POST','/nt/hidetrip',{date:d,plate:p,sigs:rest});RR=RR.filter(function(r){return !(r.d===d&&r.s===sg);});rDraw();try{tList();}catch(e){}}catch(e){rst('❌ '+E(e.message||e));}};});}
function rXls(){var L=rRows();if(!L.length){rst('Avval «Ko\'rsatish» ni bosing — ro\'yxat bo\'sh.');return;}
  if(!window.XLSX&&typeof __libXlsx==='function')__libXlsx();if(!window.XLSX){rst('❌ Excel kutubxonasi yuklanmadi.');return;}
  var r=rRange()||['',''],a=[['Olib tashlangan qatnovlar (guruhlarga va guruh yakunlariga kirmagan)'],['Davr: '+ddmm(r[0])+(r[1]!==r[0]?' — '+ddmm(r[1]):'')],[],['№','Sana','Tuman','DXSH','Davlat raqami','Kirdi','Chiqdi','Poligon','Sabab']];
  L.forEach(function(x,i){a.push([i+1,ddmm(x.d),x.dn||'',x.dx||'',x.p,x.tin||String(x.s).split('|')[2]||'',x.tout||'',x.geo||'',x.r||'']);});a.push([]);a.push(['Jami: '+L.length+' ta qatnov']);
  var ws=XLSX.utils.aoa_to_sheet(a);ws['!cols']=[{wch:5},{wch:11},{wch:20},{wch:26},{wch:14},{wch:10},{wch:10},{wch:32},{wch:30}];var wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'Olib tashlanganlar');
  XLSX.writeFile(wb,'olib_tashlangan_qatnovlar_'+r[0]+(r[1]!==r[0]?'_'+r[1]:'')+'.xlsx');}
async function load(){try{var j=await call('GET','/nt/hide');HL=(j.list||[]).map(function(x){return {p:x.p,r:x.r,to:x.to,dx:x.dx,at:x.at};});DB.meta.ntHide=HL;sv();hRender();hst('');}catch(e){hst('❌ '+E(e.message||e));hRender();}}
async function save(L,ok){hst('⏳ Saqlanmoqda…');try{await call('POST','/nt/hide',{list:L});HL=L;DB.meta.ntHide=L;sv();hRender();hst('✅ '+ok);}catch(e){hst('❌ '+E(e.message||e));}}
function hideUi(){
  if(!owner()||$('ntxHide'))return;var grid=document.querySelector('#wlNt .ntx-grid');if(!grid)return;
  if(!$('ntxHideCss')){var cs=document.createElement('style');cs.id='ntxHideCss';cs.textContent='#wlNt #ntxHide input[type=checkbox]{appearance:auto;-webkit-appearance:auto;width:16px;height:16px;background:none;border-radius:3px;margin:0;flex:none}#wlNt #ntxHide input[type=checkbox]::after{content:none;display:none}';document.head.appendChild(cs);}   /* oddiy belgi katakchasi (almashtirgich emas) */
  var c=document.createElement('section');c.className='ntx-card';c.id='ntxHide';
  c.innerHTML='<h4>🔒 Maxsus texnikalar (guruhlarga tushmaydi)</h4><details style="margin:-4px 0 8px"><summary style="cursor:pointer;font-size:12px;opacity:.75">ℹ️ Qanday ishlaydi?</summary><small style="display:block;opacity:.75;margin-top:4px;line-height:1.4">Belgilangan mashinalarning kirdi-chiqdisi <b>hech qaysi guruhga</b> va guruhdagi kunlik yakunga tushmaydi — faqat sizning shaxsiy chatingizga «🔒 Maxsus» bo\'lib keladi, kun oxirida alohida «Maxsus yakun». Dasturdagi hisobotlar o\'zgarmaydi.</small></details>'
   +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><select id="ntxHD"><option value="">— tuman —</option>'+dists().map(function(d){return '<option value="'+E(d.id)+'">'+E(d.name)+'</option>';}).join('')+'</select><select id="ntxHX"><option value="">— DXSH —</option></select></div>'
   +'<div id="ntxHV" style="margin:8px 0;max-height:220px;overflow:auto"></div>'
   +'<div style="display:grid;grid-template-columns:1fr 150px;gap:8px"><input class="ntx-in" id="ntxHR" placeholder="Sababi (ixtiyoriy)"><input class="ntx-in" type="date" id="ntxHT" title="Qaysi sanagacha (bo\'sh — doimiy)"></div>'
   +'<div style="margin-top:8px"><button type="button" class="ntx-btn" id="ntxHS">💾 Saqlash</button><button type="button" class="ntx-btn" id="ntxHRf">🔄 Serverdan yangilash</button></div>'
   +'<div class="ntx-out" id="ntxHideSt"></div><div id="ntxHL"></div>'
   +'<div style="margin-top:12px;padding-top:10px;border-top:1px dashed rgba(110,125,150,.4)"><b>✂️ Qatnovni tanlab olib tashlash</b><details style="margin:2px 0 8px"><summary style="cursor:pointer;font-size:12px;opacity:.75">ℹ️ Qanday ishlaydi?</summary><small style="display:block;opacity:.75;margin-top:4px;line-height:1.4">Mashinaning shu kungi qatnovlaridan keraklisini belgilang (masalan 3 tadan 2 tasini). Bot 5 daqiqa ichida ularni guruhlardagi xabardan olib tashlaydi va guruhdagi kunlik yakunlarga qo\'shmaydi — ular faqat sizga «🔒 Maxsus» bo\'lib keladi. Telegram 48 soatdan eski xabarni o\'chirishga ruxsat bermaydi (unda xabar matni almashtiriladi). «↩ Qaytarish» — yakunga yana qo\'shiladi, guruhga qayta yuborilmaydi. Dasturdagi hisobotlar o\'zgarmaydi.</small></details>'
   +'<div style="display:grid;grid-template-columns:1fr 150px auto;gap:8px;align-items:center"><select id="ntxTP"><option value="">— mashina —</option></select><input class="ntx-in" type="date" id="ntxTD"><button type="button" class="ntx-btn" id="ntxTL" style="margin:0">📋 Qatnovlar</button></div>'
   +'<div id="ntxTV" style="margin:8px 0"></div><div class="ntx-out" id="ntxTSt"></div><div id="ntxTH"></div></div>'
   +'<div style="margin-top:12px;padding-top:10px;border-top:1px dashed rgba(110,125,150,.4)"><button type="button" class="ntx-btn" id="ntxRB" style="margin:0">📊 Olib tashlanganlar hisoboti</button><div id="ntxRep" style="display:none;margin-top:8px">'
   +'<div style="display:grid;grid-template-columns:110px 1fr;gap:8px;align-items:center"><select id="ntxRK"><option value="d">Kun</option><option value="m">Oy</option></select><input class="ntx-in" type="date" id="ntxRD"><span></span><input class="ntx-in" type="month" id="ntxRM" style="display:none"></div>'
   +'<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px"><select id="ntxRT"><option value="">Barcha tumanlar</option></select><select id="ntxRX"><option value="">Barcha DXSH</option></select></div>'
   +'<div style="margin-top:8px"><button type="button" class="ntx-btn" id="ntxRG">🔎 Ko\'rsatish</button><button type="button" class="ntx-btn" id="ntxRE">⬇ Excel</button></div><div class="ntx-out" id="ntxRS"></div><div id="ntxRL" style="overflow:auto;max-height:420px"></div></div></div>';
  grid.appendChild(c);
  rUi();
  function tReset(){TR=null;$('ntxTV').innerHTML='';tst('');tList();}   /* boshqa tuman/DXSH/mashina tanlansa — oldingi ro'yxat yopiladi */
  $('ntxHD').onchange=function(){$('ntxHX').value='';hRender();tReset();};$('ntxHX').onchange=function(){hRender();tReset();};$('ntxTP').onchange=tReset;$('ntxHRf').onclick=load;
  $('ntxTD').value=isoLocal(new Date());$('ntxTL').onclick=tLoad;$('ntxTD').onchange=function(){$('ntxTV').innerHTML='';tList();};
  $('ntxHS').onclick=function(){var d=$('ntxHD').value,dk=$('ntxHX').value,dx='';if(!d||!dk){hst('Avval tuman va DXSH ni tanlang.');return;}dxOf(d,1).forEach(function(n){if(gk(n)===dk)dx=n;});dx=dx||dk;
    var on={},offAll={};$('ntxHV').querySelectorAll('.ntxHp').forEach(function(x){offAll[normPlate(x.value)]=1;if(x.checked)on[normPlate(x.value)]=x.value;});
    var r=$('ntxHR').value.trim(),to=$('ntxHT').value,L=(HL||DB.meta.ntHide||[]).filter(function(x){var k=normPlate(x.p);return !offAll[k]||on[k];});
    var have={};L.forEach(function(x){have[normPlate(x.p)]=x;});
    Object.keys(on).forEach(function(k){if(have[k]){if(r)have[k].r=r;if(to)have[k].to=to;}else L.push({p:on[k],r:r,to:to,dx:dx,at:Date.now()});});
    save(L,'Saqlandi: '+Object.keys(on).length+' ta mashina yashirildi ('+dx+'). Server keyingi tekshiruvdan boshlab qo\'llaydi.');};
  hRender();var dt=document.getElementById('wlNt');if(dt&&dt.open){load();tList();}else if(dt)dt.addEventListener('toggle',function f(){if(dt.open){load();tList();dt.removeEventListener('toggle',f);}});
}
/* v8.21.1: «Tuman guruhlari» va «Xodimlarga: GPS tasdiqlamagan» bo'limlari yig'iladi — sarlavhasini bosganda ochiladi (standart: yopiq) */
function coll(box){if(!box||box.getAttribute('data-coll'))return;var h=box.firstElementChild;if(!h)return;box.setAttribute('data-coll','1');
  var mk=document.createElement('span');mk.style.cssText='float:right;font-size:13px;opacity:.7';h.appendChild(mk);h.style.cursor='pointer';h.title='Ochish / yopish';
  var set=function(open){[].forEach.call(box.children,function(c){if(c===h)return;if(open){if(c.getAttribute('data-cl')){c.style.display=c.getAttribute('data-pd')||'';c.removeAttribute('data-cl');}}else if(!c.getAttribute('data-cl')){c.setAttribute('data-pd',c.style.display||'');c.setAttribute('data-cl','1');c.style.display='none';}});mk.textContent=open?'▾ yopish':'▸ ochish';h.style.marginBottom=open?'4px':'0';box.setAttribute('data-open',open?'1':'');};
  h.addEventListener('click',function(){set(!box.getAttribute('data-open'));});set(false);}
window.__pgColl=coll;
var n=0,iv=setInterval(function(){try{if(typeof DB!=='undefined'&&DB.meta){grpUi();hideUi();coll($('tgGrpBox'));coll($('tqBox'));}}catch(e){}if(++n>2400)clearInterval(iv);},700);
window.__pgGrp={gk:gk,autoMatch:autoMatch,pushMap:pushMap,topic:topic,refresh:refresh,render:render,dxOf:dxOf,load:load,hRender:hRender};
})();
