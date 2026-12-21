/* v8.22: «📕 Daftar topshirilmagan — rahbar uchun bildirgi».
   Tanlangan sana bo'yicha Wialon (GPS) da qatnov bor, lekin kunlik hisob daftari umuman kiritilmagan tumanlar o'zi aniqlanadi.
   Har tuman uchun alohida yoki hammasi bitta bildirgida: rasmiy blanka, tartib raqami, PNG / PDF / chop etish, bot chatiga yuborish.
   Maʼlumot: GPS — birlashtirilgan qatnovlar (mergedGpsForDay), tuman — geozona bo'yicha (distForGeo), daftar — DB.journal[sana][tuman].
   v8.22.6: tiniq chiqish — PNG va PDF 3x, chop etish haqiqiy matn (vektor).
   v8.22.5: Xonobod — «guruhga va masʼul xodimlarga taqdim etilmagan».
   v8.22.4: Xonobod shahar — poligonda xizmat shartnomasi asosidagi qorovul: bildirgi matni shunga moslangan.
   v8.22.3: logotip yo'q; kimga qismi to'liq qalin bir xil; imzo chizig'i ostida yozuv yo'q.
   v8.22.2: oxirida imzo joyi — lavozim, imzo chizig'i, ism (qo'lda imzolanadi).
   v8.22.2: «Wialon» Kirill yozuvida ham lotincha qoladi (Виалон emas).
   v8.22.2: varaq boshida faqat logotip (blanka matni yo'q); kimga — «Chiqindi poligonlarini boshqarish direksiyasi» davlat muassasasi … boshlig'i A.Artikovga.
   v8.22.1: «🔒 Maxsus» (yashirilgan) mashinalar va tanlab olib tashlangan qatnovlar hisobga olinmaydi — raqamlar guruhlardagi xabarlar bilan bir xil. */
(function(){
function $(i){return document.getElementById(i);}
function T(){return window.__pgTq;}
function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function p2(n){return ('0'+n).slice(-2);}
function cleanDx(s){return String(s||'').replace(/\s*\([^)]*\)\s*$/,'');}
function owner(){return !(window.__pgRole&&window.__pgRole!=='owner');}
function sv(){try{dirty();}catch(e){}}
function st(t){var e=$('ndSt');if(e)e.innerHTML=t;}
var WE='&#87;&#105;&#97;&#108;&#111;&#110;';function wq(h){return String(h).replace(/Wialon/g,WE);}function wu(h){return String(h).replace(/Wialon/g,'<span data-nocyr="1">Wialon</span>');}
function hm(x){x=String(x||'');var m=x.match(/(\d{1,2}):(\d{2})/);return m?p2(m[1])+':'+m[2]:'';}
function dists(){return (DB.districts||[]).filter(function(d){return d.active!==false&&!/^andijon shahar/i.test(d.name);});}
function yday(){var e=$('tgDate');return (e&&e.value)||isoLocal(new Date(Date.now()-864e5));}
function WK(){try{return (((DB.meta&&DB.meta.tgUrl)||'https://direksiyapoligonbot.rumaysoyim.workers.dev')+'').trim().replace(/\/$/,'');}catch(e){return 'https://direksiyapoligonbot.rumaysoyim.workers.dev';}}
async function call(path){var t=await window.__fbToken(),r=await fetch(WK()+path,{headers:{Authorization:'Bearer '+t}}),j={};try{j=await r.json();}catch(e){}if(!r.ok||j.ok===false)throw new Error(j.error||('Server javobi: '+r.status));return j;}
/* serverdagi kalit bilan bir xil: "123|ABC" (worker ntPlate) */
var L2L={'А':'A','В':'B','Е':'E','К':'K','М':'M','Н':'H','О':'O','Р':'P','С':'C','Т':'T','Х':'X','У':'Y'};
function pk(g){var s=String(g||'').toUpperCase().replace(/[АВЕКМНОРСТХУ]/g,function(c){return L2L[c]||c;}),m=s.match(/(?:\b(\d{2})\s+)?\b(\d{3})\s*([A-Z]{3})\b/);return m?m[2]+'|'+m[3]:'';}
function hms(x){var m=String(x||'').match(/(\d{1,2}):(\d{2})(?::(\d{2}))?/);return m?p2(m[1])+':'+m[2]+':'+(m[3]||'00'):'';}
/* guruhlarga ko'rinmaydiganlar: maxsus ro'yxat (muddati bilan) + shu kun tanlab olib tashlangan qatnovlar */
async function hidden(date){var H={},S={},w=[];
  var hl=null;try{hl=(await call('/nt/hide')).list||[];}catch(e){hl=(DB.meta&&DB.meta.ntHide)||null;if(!hl)w.push('maxsus ro\'yxat');}
  (hl||[]).forEach(function(x){var k=x&&(x.k||pk(x.p));if(k&&(!x.to||date<=x.to))H[k]=1;});
  try{((await call('/nt/hidetrip?date='+encodeURIComponent(date))).list||[]).forEach(function(x){if(x&&x.s)S[String(x.s)]=1;});}catch(e){w.push('olib tashlangan qatnovlar');}
  return {H:H,S:S,warn:w};}
function visible(F){if(!F)return function(){return true;};return function(r){var k=pk(r.plate);if(!k)return true;if(F.H[k])return false;var t=hms(r.tin);return !(t&&F.S[k+'|'+t]);};}

/* tanlangan kun: tumanlar bo'yicha Wialon qatnovlari va daftar holati */
function scan(date,F){
  var G=[];try{G=mergedGpsForDay(date)||[];}catch(e){G=[];}
  var ok=visible(F),J=(DB.journal||{})[date]||{},by={},act={};dists().forEach(function(d){act[d.id]=1;});scan.off=0;
  G.forEach(function(r){var d=null;try{d=distForGeo(r.geozone);}catch(e){}if(!d||!act[d])return;if(!ok(r)){scan.off++;return;}(by[d]=by[d]||[]).push(r);});
  return dists().map(function(d){var rows=by[d.id]||[],jl=Array.isArray(J[d.id])?J[d.id].length:0,cars={};
    rows.forEach(function(r){var p=r.plate;var c=cars[p]=cars[p]||{p:p,dx:'',t:[]};c.t.push(r);});
    Object.keys(cars).forEach(function(p){var m=null;try{m=mchjForPlate(p,d.id);}catch(e){}cars[p].dx=cleanDx(m&&m.name)||'DXSH aniqlanmagan';cars[p].t.sort(function(a,b){return String(a.tin).localeCompare(String(b.tin));});});
    var L=Object.keys(cars).map(function(k){return cars[k];}).sort(function(a,b){return a.dx.localeCompare(b.dx)||b.t.length-a.t.length||a.p.localeCompare(b.p);});
    return {id:d.id,name:d.name,trips:rows.length,cars:L,j:jl,miss:rows.length>0&&jl===0};});
}
function numFor(key){var M=DB.meta.ndNo=DB.meta.ndNo||{};if(!M[key]&&T().noTake){M[key]=T().noTake();sv();}return M[key]||'';}
function boss(){return window.__pgTqBoss?window.__pgTqBoss():'<b style="color:#111">Andijon viloyat hududiy boshqarmasi</b><br>boshlig\'i A.Artikovga';}
var ORG='<b style="color:#111">«Chiqindi poligonlarini boshqarish direksiyasi»<br>davlat muassasasi</b><br>';
function toWho(){var b=boss();return /direksiya/i.test(String(b).replace(/<[^>]*>/g,''))?b:ORG+b;}
function fromWho(){try{return T().from?T().from():'';}catch(e){return '';}}
function logo(){return (document.querySelector('.letterhead img')||{}).src||'';}
/* faqat shu bildirgi uchun bosh qism: logotip, raqam va sana, kimga / kimdan (blanka matni takrorlanmaydi) */
function head(no){var now=new Date();
  return '<table style="width:100%;border-collapse:collapse;font-size:18px"><tr>'
   +'<td style="vertical-align:top;width:45%">'+ddmm(isoLocal(now))+' y. &nbsp;№ '+(no?'<b style="color:#111">'+E(no)+'</b>':'________')+'</td>'
   +'<td style="vertical-align:top;text-align:right;line-height:1.45">'+'<div style="font-weight:700;color:#111">'+toWho()+'</div>'+(fromWho()?'<div style="margin-top:10px">'+E(fromWho())+'</div>':'')+'</td></tr></table>';}
var SF="font-family:'Times New Roman',Times,'Liberation Serif','DejaVu Serif',serif;";
/* imzo joyi: «Poligonlar bo'yicha texnik ____ R.Boynazarov» (kimdan qatoridan olinadi) */
function signer(){var f=String(fromWho()||'').trim(),m=f.match(/^(.*\S)\s+([A-ZА-ЯЁЎҚҒҲ]\.\s?\S+?)(?:dan|дан)$/);return m?{pos:m[1],name:m[2]}:{pos:'Poligonlar bo\'yicha texnik',name:'R.Boynazarov'};}
function sign(){var g=signer();return '<table style="width:100%;border-collapse:collapse;margin-top:46px;font-size:18.5px"><tr>'
  +'<td style="width:42%;vertical-align:bottom;font-weight:700">'+E(g.pos)+'</td>'
  +'<td style="width:30%;vertical-align:bottom;text-align:center"><div style="border-bottom:1px solid #111;height:30px;margin:0 18px"></div></td>'
  +'<td style="width:28%;vertical-align:bottom;text-align:right;font-weight:700">'+E(g.name)+'</td></tr></table>';}
function frame(inner){return wq('<div style="width:1240px;box-sizing:border-box;background:#fff;padding:56px 78px 50px;'+SF+'color:#111;-webkit-font-smoothing:antialiased">'+inner+sign()
  +'<div style="margin-top:34px;border-top:1px solid #9ca3af;padding-top:8px;font-size:13px;color:#555;display:flex;justify-content:space-between"><span>«Poligon nazorati» dasturida GPS monitoring (Wialon) maʼlumotlari asosida shakllantirildi.</span><span>'+ddmm(isoLocal(new Date()))+' '+p2(new Date().getHours())+':'+p2(new Date().getMinutes())+'</span></div></div>');}
var b='border:1px solid #1f2937;',td=b+'padding:7px 8px;vertical-align:middle;font-size:17px;color:#111;',th=b+'padding:8px 6px;font-size:15px;font-weight:700;text-align:center;background:#eef1f5;color:#111;line-height:1.25;';
function B(x){return '<b style="color:#111">'+x+'</b>';}
function times(c){var a=c.t.map(function(r){return hm(r.tin)+(r.tout?'–'+hm(r.tout):'');});return a.length>6?a.slice(0,6).join(', ')+' …':a.join(', ');}

/* xizmat shartnomasi asosida ishlaydigan qorovul (rasmiy bosh mutaxassis emas) — hozircha faqat Xonobod shahar */
function isContract(R){return /xonobod|хонобод/i.test(String(R&&R.name||''));}
var P0='<div style="font-size:18.5px;line-height:1.6;text-align:justify;text-indent:48px;margin-top:20px">';
function pContract(lb){return P0+E(lb)+' chiqindi poligonida '+B('xizmat shartnomasi')+' asosida faoliyat olib borayotgan poligon qorovuli kunlik beriladigan maʼlumotlarni to\'liq taqdim etmayotganligi sababli shartnoma talablarini to\'liq bajarmayotganligi uchun ushbu xizmat shartnomasi bo\'yicha poligon qorovuliga nisbatan '+B('tegishli chora ko\'rib berishingizni')+' so\'rayman.</div>';}
/* bitta tuman */
function htmlOne(R,date,no){
  var rows='',n=0;R.cars.forEach(function(c){n++;rows+='<tr><td style="'+td+'text-align:center">'+n+'</td><td style="'+td+'font-weight:700;white-space:nowrap">'+E(c.p)+'</td><td style="'+td+'font-size:16px">'+E(c.dx)+'</td><td style="'+td+'text-align:center;font-weight:700">'+c.t.length+'</td><td style="'+td+'font-size:15px">'+E(times(c))+'</td></tr>';});
  rows+='<tr><td colspan="3" style="'+td+'text-align:right;font-weight:700;background:#f6f7f9">JAMI: '+R.cars.length+' ta texnika</td><td style="'+td+'text-align:center;font-weight:700;background:#f6f7f9">'+R.trips+'</td><td style="'+td+'background:#f6f7f9"></td></tr>';
  var lb=R.name;
  return frame(head(no)
   +'<div style="text-align:center;margin:30px 0 6px;font-size:26px;font-weight:700;letter-spacing:6px">BILDIRGI</div>'
   +'<div style="text-align:center;font-size:19px;font-weight:700;line-height:1.35;margin-bottom:20px;color:#b91c1c">'+E(lb)+' chiqindi poligoni bo\'yicha '+ddmm(date)+' kungi<br>kunlik hisob daftari taqdim etilmaganligi to\'g\'risida</div>'
   +'<div style="font-size:18.5px;line-height:1.6;text-align:justify;text-indent:48px">'+B(ddmm(date)+' yil')+' kuni '+E(lb)+' chiqindi poligoniga GPS monitoring (Wialon) tizimi orqali '+B(R.cars.length+' ta texnikaning '+R.trips+' ta qatnovi')+' aniqlangan. Biroq ushbu kun bo\'yicha '+B('kunlik hisob daftari')+' '+(isContract(R)?'xizmat shartnomasi asosida faoliyat olib borayotgan poligon qorovuli':'poligon bosh mutaxassisi')+' tomonidan belgilangan tartibda guruhga '+(isContract(R)?'va masʼul xodimlarga ':'')+B('taqdim etilmagan')+'. Natijada qatnovlarni kunlik hisob daftari bilan solishtirish imkoni bo\'lmadi.</div>'
   +'<div style="font-size:18.5px;line-height:1.6;margin:10px 0 12px">Wialon orqali aniqlangan qatnovlar:</div>'
   +'<table style="width:100%;border-collapse:collapse"><colgroup><col style="width:5%"><col style="width:16%"><col style="width:27%"><col style="width:10%"><col style="width:42%"></colgroup>'
   +'<thead><tr><th style="'+th+'">№</th><th style="'+th+'">Davlat raqami</th><th style="'+th+'">DXSH</th><th style="'+th+'">Qatnov</th><th style="'+th+'">Kirish–chiqish vaqtlari</th></tr></thead><tbody>'+rows+'</tbody></table>'
   +(isContract(R)?pContract(lb):P0+'Yuqoridagilarni inobatga olib, '+E(lb)+' chiqindi poligoni bosh mutaxassisiga nisbatan '+B('intizomiy chora ko\'rish')+' masalasini ko\'rib chiqishingizni so\'rayman.</div>'));
}
function ending(L){var off=L.filter(function(R){return !isContract(R);}),con=L.filter(isContract),h='';
  if(off.length)h+=P0+'Yuqoridagilarni inobatga olib, '+(con.length?off.map(function(R){return E(R.name);}).join(', ')+' chiqindi poligon'+(off.length>1?'lari':'i')+' bosh mutaxassis'+(off.length>1?'lariga':'iga'):'ushbu chiqindi poligonlari bosh mutaxassislariga')+' nisbatan '+B('intizomiy chora ko\'rish')+' masalasini ko\'rib chiqishingizni so\'rayman.</div>';
  con.forEach(function(R){h+=pContract(R.name);});return h;}
/* bir nechta tuman — bitta bildirgi */
function htmlAll(L,date,no){
  var rows='',n=0,tc=0,tt=0;L.forEach(function(R){n++;tc+=R.cars.length;tt+=R.trips;var dx={};R.cars.forEach(function(c){dx[c.dx]=(dx[c.dx]||0)+c.t.length;});
    rows+='<tr><td style="'+td+'text-align:center">'+n+'</td><td style="'+td+'font-weight:700">'+E(R.name)+'</td><td style="'+td+'text-align:center">'+R.cars.length+'</td><td style="'+td+'text-align:center;font-weight:700">'+R.trips+'</td><td style="'+td+'font-size:15px">'+Object.keys(dx).map(function(k){return E(k)+' — '+dx[k];}).join('; ')+'</td></tr>';});
  rows+='<tr><td colspan="2" style="'+td+'text-align:right;font-weight:700;background:#f6f7f9">JAMI:</td><td style="'+td+'text-align:center;font-weight:700;background:#f6f7f9">'+tc+'</td><td style="'+td+'text-align:center;font-weight:700;background:#f6f7f9">'+tt+'</td><td style="'+td+'background:#f6f7f9"></td></tr>';
  return frame(head(no)
   +'<div style="text-align:center;margin:30px 0 6px;font-size:26px;font-weight:700;letter-spacing:6px">BILDIRGI</div>'
   +'<div style="text-align:center;font-size:19px;font-weight:700;line-height:1.35;margin-bottom:20px;color:#b91c1c">'+ddmm(date)+' kungi kunlik hisob daftarini<br>taqdim etmagan chiqindi poligonlari to\'g\'risida</div>'
   +'<div style="font-size:18.5px;line-height:1.6;text-align:justify;text-indent:48px">'+B(ddmm(date)+' yil')+' kuni quyidagi '+B(L.length+' ta')+' chiqindi poligoniga GPS monitoring (Wialon) tizimi orqali jami '+B(tc+' ta texnikaning '+tt+' ta qatnovi')+' aniqlangan. Biroq ushbu poligonlar '+(L.some(isContract)?'masʼul xodimlari':'bosh mutaxassislari')+' tomonidan '+B('kunlik hisob daftari')+' belgilangan tartibda guruhga '+B('taqdim etilmagan')+'. Natijada qatnovlarni kunlik hisob daftari bilan solishtirish imkoni bo\'lmadi.</div>'
   +'<table style="width:100%;border-collapse:collapse;margin-top:16px"><colgroup><col style="width:5%"><col style="width:25%"><col style="width:11%"><col style="width:10%"><col style="width:49%"></colgroup>'
   +'<thead><tr><th style="'+th+'">№</th><th style="'+th+'">Poligon (tuman)</th><th style="'+th+'">Texnika</th><th style="'+th+'">Qatnov</th><th style="'+th+'">DXSH bo\'yicha qatnovlar</th></tr></thead><tbody>'+rows+'</tbody></table>'
   +ending(L));
}
function cap(lines){var L=T().lang(),c=wq(lines.join('\n'));return window.__pgCyrHtmlAs?window.__pgCyrHtmlAs(c,L):c;}
function c2(){var c='📎 Aniq nusxa (fayl): ochib kattalashtiring yoki chop eting.';return window.__pgCyrHtmlAs?window.__pgCyrHtmlAs(c,T().lang()):c;}
var SEND={sharp:true,btn:'📨 Bot chatiga yuborish (Telegram)',ask:'Bildirgi bot chatiga (shaxsiy) yuborilsinmi?',okMsg:'✅ Bildirgi bot chatiga yuborildi.',route:null};
function openOne(R,date){if(!window.__pgTqShowDoc){alert('Dastur to\'liq yuklanmadi — sahifani yangilang.');return;}
  var no=numFor(date+'|'+R.id),HR='━━━━━━━━━━━━━━━━━━';
  return window.__pgTqShowDoc('📕 Bildirgi — '+R.name+', '+ddmm(date),htmlOne(R,date,no),'bildirgi_daftar_'+R.id+'_'+date,Object.assign({},SEND,{c2:c2(),cap:cap(['📕 <b>BILDIRGI</b>'+(no?' · № '+E(no):''),HR,'📍 <b>'+E(R.name)+'</b>','📅 '+ddmm(date)+': kunlik hisob daftari <b>taqdim etilmagan</b>','🛰 Wialon: <b>'+R.trips+'</b> ta qatnov (<b>'+R.cars.length+'</b> ta texnika)'])}));}
function openAll(L,date){if(!window.__pgTqShowDoc){alert('Dastur to\'liq yuklanmadi — sahifani yangilang.');return;}
  var no=numFor(date+'|*'),HR='━━━━━━━━━━━━━━━━━━',tt=0;L.forEach(function(R){tt+=R.trips;});
  return window.__pgTqShowDoc('📕 Bildirgi — daftar topshirmaganlar, '+ddmm(date),htmlAll(L,date,no),'bildirgi_daftar_hammasi_'+date,Object.assign({},SEND,{c2:c2(),cap:cap(['📕 <b>BILDIRGI</b>'+(no?' · № '+E(no):''),HR,'📅 '+ddmm(date)+': kunlik hisob daftari <b>taqdim etilmagan</b> poligonlar — '+L.length+' ta',L.map(function(R){return '• '+E(R.name)+' — '+R.trips+' ta qatnov';}).join('\n')])}));}

var LAST=null;
function offTxt(){return LAST&&LAST.off?'<br>🔒 Maxsus va olib tashlangan qatnovlar hisobga olinmadi: '+LAST.off+' ta.':'';}
function render(){var box=$('ndList');if(!box||!LAST)return;var date=LAST.date,miss=LAST.rows.filter(function(r){return r.miss;}),ok=LAST.rows.filter(function(r){return !r.miss&&r.trips;}),none=LAST.rows.filter(function(r){return !r.trips;});
  if(!miss.length){box.innerHTML=wu('<div class="hint" style="padding:6px 0">✅ '+E(ddmm(date))+': Wialon da qatnov bo\'lgan barcha tumanlar kunlik daftarni kiritgan.'+offTxt()+'</div>');return;}
  var h='<table style="width:100%;border-collapse:collapse;font-size:13.5px;margin-top:6px"><tr style="text-align:left;color:#475569;font-size:12px"><th style="padding:6px 4px">Tuman (poligon)</th><th style="padding:6px 4px">Wialon</th><th style="padding:6px 4px">Daftar</th><th></th></tr>';
  miss.forEach(function(r){h+='<tr style="border-top:1px solid #e2e8f0"><td style="padding:7px 4px;font-weight:700">'+E(r.name)+'</td><td style="padding:7px 4px">'+r.trips+' ta qatnov · '+r.cars.length+' ta texnika</td><td style="padding:7px 4px;color:#b91c1c;font-weight:700">kiritilmagan</td><td style="padding:7px 4px;text-align:right"><button type="button" class="btn ghost ndOne" data-id="'+E(r.id)+'" style="padding:4px 10px">📝 Bildirgi</button></td></tr>';});
  h+='</table>'+(miss.length>1?'<div style="margin-top:8px"><button type="button" class="btn ghost" id="ndAll">📝 Hammasi bitta bildirgida ('+miss.length+' ta tuman)</button></div>':'')
   +'<div class="hint" style="margin-top:6px">Daftar kiritgan: '+ok.length+' ta tuman'+(none.length?' · Wialon da qatnov yo\'q: '+none.length+' ta':'')+'. Daftar keyinroq kiritilsa — tuman bu ro\'yxatdan o\'zi chiqadi.'+offTxt()+'</div>';
  box.innerHTML=wu(h);
  box.querySelectorAll('.ndOne').forEach(function(bn){bn.onclick=function(){var id=this.getAttribute('data-id'),R=miss.find(function(x){return x.id===id;});if(R)openOne(R,date);};});
  var a=$('ndAll');if(a)a.onclick=function(){openAll(miss,date);};
}
function check(){var d=$('ndDate').value;if(!/^\d{4}-\d{2}-\d{2}$/.test(d||'')){st('Sanani tanlang.');return;}
  st('⏳ Tekshirilmoqda…');$('ndList').innerHTML='';
  hidden(d).then(function(F){try{LAST={date:d,rows:scan(d,F),off:scan.off||0,warn:F.warn};render();var m=LAST.rows.filter(function(r){return r.miss;}).length;
    st((m?'⚠️ '+E(ddmm(d))+': '+m+' ta tuman kunlik daftarni kiritmagan.':'')+(F.warn.length?'<br>❗ Serverdan olinmadi: '+E(F.warn.join(', '))+' — ular hisobga olinib qolgan bo\'lishi mumkin. Qayta tekshiring.':''));}catch(e){st('❌ '+E(e.message||e));}});}
function ui(){
  if(!owner()||$('ndBox'))return;var after=$('tgGrpBox')||$('tqBox');if(!after)return;
  var bx=document.createElement('div');bx.id='ndBox';bx.style.cssText='border:2px solid #b91c1c;border-radius:12px;padding:12px 14px;margin:12px 0';
  bx.innerHTML=wu('<div style="font-weight:800;color:#b91c1c;margin-bottom:4px">📕 Daftar topshirilmagan — rahbar uchun bildirgi</div>'
   +'<div class="hint">Tanlangan kunda Wialon (GPS) da qatnov bor, lekin kunlik hisob daftari umuman kiritilmagan tumanlar o\'zi aniqlanadi. Har tuman uchun alohida yoki hammasi bitta bildirgida — rasmiy blanka, tartib raqami, PNG / PDF / chop etish, bot chatiga yuborish. Andijon shahar, 🔒 maxsus mashinalar va olib tashlangan qatnovlar kiritilmaydi (guruhlardagi raqamlar bilan bir xil).</div>'
   +'<div class="row" style="gap:10px;align-items:center;margin:8px 0;flex-wrap:wrap"><label>Sana:</label><input type="date" id="ndDate" style="max-width:170px"><button type="button" class="btn blue" id="ndChk">🔎 Tekshirish</button></div>'
   +'<div id="ndList"></div><div class="hint" id="ndSt" style="margin-top:6px"></div>');
  after.parentNode.insertBefore(bx,after.nextSibling);
  $('ndDate').value=yday();$('ndChk').onclick=check;$('ndDate').onchange=function(){$('ndList').innerHTML='';st('');};
  try{if(window.__pgColl)window.__pgColl(bx);}catch(e){}
}
var n=0,iv=setInterval(function(){try{if(typeof DB!=='undefined'&&DB.meta&&window.__pgTq){ui();if($('ndBox'))clearInterval(iv);}}catch(e){}if(++n>2400)clearInterval(iv);},700);
window.__pgNoDaftar={isContract:isContract,head:head,scan:scan,hidden:hidden,visible:visible,htmlOne:htmlOne,htmlAll:htmlAll,openOne:openOne,openAll:openAll};
})();
