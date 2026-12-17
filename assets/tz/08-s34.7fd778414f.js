
/* ==================== STATE ==================== */
function isoLocal(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
const TODAY = isoLocal(new Date());
const DEF_DISTRICTS = [
 {id:'marhamat',  name:'Marhamat tumani',    active:true,  geo:['марҳамат','мархамат','marhamat']},
 {id:'shahrixon', name:'Shahrixon tumani',   active:true,  geo:['шаҳрихон','шахрихон','shahrixon','shahrihon']},
 {id:'boston',    name:"Bo'ston tumani",     active:true,  geo:['бўстон','бустон','boston']},
 {id:'xojaobod',  name:"Xo'jaobod tumani",   active:true,  geo:['хўжаобод','хужаобод','хўжабод','xojaobod',"xo'jaobod"]},
 {id:'baliqchi',  name:'Baliqchi tumani',    active:true,  geo:['балиқчи','баликчи','baliqchi']},
 {id:'ulugnor',   name:"Ulug'nor tumani",    active:true,  geo:['улуғнор','улугнор','ulugnor']},
 {id:'jalaquduq', name:'Jalaquduq tumani',   active:true,  geo:['жалақудуқ','жалакудук','жалолқудуқ','jalaquduq']},
 {id:'qorgontepa',name:"Qo'rg'ontepa tumani",active:true,  geo:['қўрғонтепа','қурғонтепа','кургантепа','qorgontepa']},
 {id:'paxtaobod', name:'Paxtaobod tumani',   active:true,  geo:['пахтаобод','пахтаабад','paxtaobod']},
 {id:'andijonsh', name:'Andijon shahar',     active:true,  geo:['андижон шаҳар','андижон шахар','andijon shahar']},
 {id:'asaka',     name:'Asaka tumani',       active:false, geo:['асака','asaka']},
 {id:'buloqboshi',name:'Buloqboshi tumani',  active:false, geo:['булоқбоши','булокбоши','buloqboshi']},
 {id:'izboskan',  name:'Izboskan tumani',    active:false, geo:['избоскан','izboskan']},
 {id:'oltinkol',  name:"Oltinko'l tumani",   active:false, geo:['олтинкўл','олтинкул','oltinkol']},
 {id:'andijontn', name:'Andijon tumani',     active:false, geo:['андижон туман','andijon tumani']},
];
// DXSH (poligon operator kompaniyalar) — har biri BITTA tuman uchun alohida yozuv (bitta DXSH bir
// nechta tumanda ishlashi mumkin, shu sabab masalan "Анд-Обод" 3 marta uchraydi). `plates` — Wialon
// hisobotlaridan olingan rasmiy davlat raqamlari ro'yxati: mashina shu ro'yxatda topilsa, o'sha
// DXSH'ga tegishli deb hisoblanadi (geozona matniga EMAS, plate raqamiga qarab aniqlanadi — chunki
// bitta DXSH mashinalari qo'shni tumanlar poligoniga ham chiqindi tashlab kelishi mumkin).
// `poligon` — shu guruh mashinalari asosan tushiradigan chiqindi poligoni nomi (faqat ma'lumot
// uchun, avtomatik aniqlashda ishlatilmaydi). "Андижон шахар чиқинди полигони" ataylab HECH BIR
// yerda ko'rsatilmagan — bu poligon tizimga tegishli emas (2026-08-14 kelishuvi).
const DEF_MCHJ = [
{id:"biotexeko_andijontn", name:"Био Тех Эко", tumanId:"andijontn", poligon:"Пахтаобод туман Маданият чиқинди полигони, Хўжаобод туман чиқинди полигони", plates:[]},
{id:"biotexeko_asaka", name:"Био Тех Эко", tumanId:"asaka", poligon:"Асака туман чиқинди полигони", plates:[]},
{id:"biotexeko_oltinkol", name:"Био Тех Эко", tumanId:"oltinkol", poligon:"Олтинкўл туман чиқинди полигони", plates:[]},
{id:"xonobodintertrans_qorgontepa", name:"Xonobod Inter Trans", tumanId:"qorgontepa", poligon:"Қўрғонтепа туман Султонобод чиқинди полигони, Жалақудуқ туман чиқинди полигони", plates:[]},
{id:"truckingsupportsystem_qorgontepa", name:"Trucking Support System", tumanId:"qorgontepa", poligon:"Қўрғонтепа туман Султонобод чиқинди полигони, Жалақудуқ туман чиқинди полигони", plates:[]},
{id:"fiorenzo_baliqchi", name:"Фиорензо", tumanId:"baliqchi", poligon:"Балиқчи туман чиқинди полигони", plates:[]},
{id:"fiorenzo_ulugnor", name:"Фиорензо", tumanId:"ulugnor", poligon:"Улуғнор туман чиқинди полигони", plates:[]},
{id:"yuksakorzubaraka_buloqboshi", name:"Юксак Орзу Барака", tumanId:"buloqboshi", poligon:"Хўжаобод туман чиқинди полигони", plates:[]},
{id:"yuksakorzubaraka_marhamat", name:"Юксак Орзу Барака", tumanId:"marhamat", poligon:"Мархамат туман чиқинди полигони", plates:[]},
{id:"yuksakorzubaraka_boston", name:"Юксак Орзу Барака", tumanId:"boston", poligon:"Бўстон туман чиқинди полигони", plates:[]},
{id:"yuksakorzubaraka_shahrixon", name:"Юксак Орзу Барака", tumanId:"shahrixon", poligon:"Шахрихон туман чиқинди полигони", plates:[]},
{id:"andijontezkortozalik_jalaquduq", name:"Андижон Тезкор Тозалик", tumanId:"jalaquduq", poligon:"Жалақудуқ туман чиқинди полигони", plates:[]},
{id:"andijontezkortozalik_paxtaobod", name:"Андижон Тезкор Тозалик", tumanId:"paxtaobod", poligon:"Пахтаобод туман Маданият чиқинди полигони", plates:[]},
{id:"andobod_izboskan", name:"Анд-Обод", tumanId:"izboskan", poligon:"Пахтаобод туман Маданият чиқинди полигони", plates:[]},
{id:"andobod_paxtaobod", name:"Анд-Обод", tumanId:"paxtaobod", poligon:"Пахтаобод туман Маданият чиқинди полигони", plates:[]},
{id:"andobod_xojaobod", name:"Анд-Обод", tumanId:"xojaobod", poligon:"Хўжаобод туман чиқинди полигони", plates:[]},
{id:"madaminsaydkamron_paxtaobod", name:"Мадамин Сайд-Камрон", tumanId:"paxtaobod", poligon:"Пахтаобод туман Маданият чиқинди полигони", plates:[]},
{id:"tozalikdabaraka_paxtaobod", name:"Тозаликда Барака", tumanId:"paxtaobod", poligon:"Пахтаобод туман Маданият чиқинди полигони", plates:[]},
{id:"biotexeko_andijonsh", name:"Био Тех Эко", tumanId:"andijonsh", poligon:"", plates:[]},
{id:"xonobodintertrans_xonobodsh", name:"Xonobod Inter Trans", tumanId:"d1787197556826", poligon:"", plates:[]},
{id:"direksiya_ozbalans", name:"Direksiya (o'z balansi / boshqa viloyat texnikasi)", tumanId:"", poligon:"", plates:[]}
];
let DB = {
  meta:{tariff:11177, chief:'A.Muzaffarov', region:'Andijon viloyati', geoMap:{}, reportEdits:{}, gpsMergeGap:15, visitMergeGap:35},
  districts: JSON.parse(JSON.stringify(DEF_DISTRICTS)),
  mchj: JSON.parse(JSON.stringify(DEF_MCHJ)),   // DXSH (poligon operatorlar) — [{id,name,tumanId,poligon,plates:[]}]
  vehicles:{},                 // plate -> {driver,m3}
  journal:{},                  // date -> distId -> [{plate,driver,m3,time}]
  gps:{},                       // date -> [{plate,tin,tout,geozone}]
  extra:{},                     // date -> distId -> {duk:{cnt,m3},obod:{cnt,m3},samo:{cnt,m3}} (qo'shimcha manbalar)
  masterList:[],                // [{name,plate,m3}] — rasmiy asosiy vositalar reestri (to'liq davlat raqamlari)
  aggJournal:{},                 // date -> distId -> {cnt,m3} — "Umumiy jurnal" (mashina-mashina emas, JAMI son) — «Kunlik daftar»dan MUSTAQIL
  visits:{}                      // distId -> [{plate,tin,toutStr,geozone,duration,probeg}] — «Tashriflar hisobot» bo'limi uchun DOIMIY saqlanadigan ma'lumot (tuman+sana bo'yicha qidirish uchun)
};
/* ==================== MA'LUMOTNI TIKLASH (ENG MUHIM TUZATISH) ====================
   ESKI XATOLIK: sahifa ochilganda DB doim yuqoridagi BO'SH standart holat bilan boshlanardi —
   na localStorage'dagi avtosaqlangan nusxadan, na ushbu faylning o'zi ichiga «🗂 Saqlash
   (dastur+ma'lumot)» bosilganda yozib qo'yilgan ma'lumotdan (pgdb-embed) HECH NARSA o'qib
   olinmasdi. Shu sabab «Saqlash»ni necha marta bossangiz ham, sahifani qayta ochganingizda —
   hatto o'sha saqlangan HTML faylning O'ZINI ochganingizda ham — hammasi bo'sh chiqib qolardi.
   Endi ochilganda quyidagi manbalardan (birinchi topilgani) avtomatik TIKLANADI:
   1) Ushbu faylning ichiga avval saqlangan ma'lumot (pgdb-embed skript — fayl ko'chirilsa ham ishlaydi).
   2) Shu brauzerda localStorage orqali oxirgi avtosaqlangan nusxa (F5/qayta ochishda ishlaydi). */
window.__pgdbRestoredFrom = null;
function __bootstrapRestoreDB(){
  // TUZATISH (2026-09-20): ilgari bu yerda FAYL ICHIDAGI (pgdb-embed) ma'lumot HAR DOIM
  // ustuvor deb olinardi — hatto u shu brauzerdagi localStorage avtosaqlashidan ESKIROQ
  // bo'lsa ham. Aynan shu sabab quyidagi holatda ma'lumot "yo'qolib qolardi": foydalanuvchi
  // faylni ochadi -> Kunlik daftarga yozuvlar kiritadi (avtomatik localStorage'ga saqlanadi,
  // lekin diskdagi faylning ICHIDAGI eski nusxa o'zgarmaydi) -> sahifani yangilaydi (F5) yoki
  // faylni qayta ochadi -> dastur yana ESKI, faylning ichiga qotib qolgan (kam yozuvli)
  // nusxani tiklab, yangi kiritilgan yozuvlarni "yo'qotib qo'ygandek" ko'rsatardi.
  // Endi ikkala manba ham o'qiladi va ular ichidagi meta.savedAt (oxirgi saqlangan vaqt)
  // solishtirilib, QAYSI BIRI YANGIROQ bo'lsa O'SHASI tiklanadi.
  function tryParse(txt){ try{ var d=JSON.parse(txt); return (d && typeof d==='object') ? d : null; }catch(e){ return null; } }
  function looksLikeDB(d){ return !!(d && (d.districts || d.mchj || d.journal || d.gps || d.visits)); }
  function savedAtMs(d){ var t=d && d.meta && d.meta.savedAt ? Date.parse(d.meta.savedAt) : NaN; return isNaN(t) ? -1 : t; }
  var embedData=null, localData=null;
  try{
    var embedEl=document.getElementById('pgdb-embed');
    var embedTxt=embedEl ? (embedEl.textContent||'').trim() : '';
    if(embedTxt && embedTxt.length>2){
      var d1=tryParse(embedTxt);
      if(looksLikeDB(d1)) embedData=d1;
    }
  }catch(e){}
  try{
    var raw=localStorage.getItem('poligonDB');
    if(raw){ var d2=tryParse(raw); if(looksLikeDB(d2)) localData=d2; }
  }catch(e){}
  var loaded=null, source=null;
  if(embedData && localData){
    // Ikkalasi ham bor — vaqt tamg'asi yangiroqni tanlaymiz. Vaqt tamg'asi bo'lmagan/teng
    // holatda xavfsizroq tomonga (fayl ichidagi, chunki u ongli ravishda saqlangan) og'amiz.
    if(savedAtMs(localData) > savedAtMs(embedData)){ loaded=localData; source="shu brauzerdagi avtosaqlash xotirasi (fayldagisidan yangiroq)"; }
    else { loaded=embedData; source="fayl ichidagi avval saqlangan ma'lumot"; }
  } else if(embedData){ loaded=embedData; source="fayl ichidagi avval saqlangan ma'lumot"; }
  else if(localData){ loaded=localData; source="shu brauzerdagi avtosaqlash xotirasi"; }
  if(loaded){
    try{ DB=normalizeDB(loaded); window.__pgdbRestoredFrom=source; }
    catch(e){ console.error('DB tiklashda xatolik:', e); }
  }
}
let CUR = {date:TODAY, dDist:null, gDist:'all', sDist:'all', unsaved:false, aiRows:[], editReport:false,
  tState:{dist:'baliqchi', from:'2025-08-01', to:'2026-06-30', showAll:false}};

let AUTOSAVE_OK=false, autoT=null;
let __lastKeyT=0; document.addEventListener('keydown',function(){__lastKeyT=Date.now();},true);
function __autosaveNow(){
  // Xavfsizlik: ma'lumot tiklanmagan va hech narsa o'zgartirilmagan bo'lsa, xotiradagi mavjud nusxani BO'SH baza bilan bosib yubormaymiz.
  if(!window.__pgdbRestoredFrom && !CUR.unsaved) return;
  let json;
  try{
    DB.meta.savedAt=new Date().toISOString();
    json=JSON.stringify(DB);
    localStorage.setItem('poligonDB',json);
    try{ localStorage.removeItem('poligonDB_gz'); }catch(e){}
    AUTOSAVE_OK=true; updSaveHint();
  }catch(e){
    // localStorage kvotasi (odatda ~5 MB) yetmasa — siqilgan (gzip) nusxa saqlanadi
    __gzSave(json).then(()=>{ AUTOSAVE_OK=true; updSaveHint(); }).catch(()=>{ AUTOSAVE_OK=false; updSaveHint(); });
  }
}
function autosave(){
  // Og'ir saqlash (bir necha MB JSON) foydalanuvchi yozayotgan paytda ISHLAMAYDI:
  // oxirgi klavisha bosilishidan 1.5 soniya o'tmaguncha kutiladi, keyin brauzer bo'sh turganda bajariladi.
  clearTimeout(autoT);
  autoT=setTimeout(function run(){
    if(Date.now()-__lastKeyT<1500){ autoT=setTimeout(run,1500); return; }
    autoT=null;
    if(typeof window.requestIdleCallback==='function') window.requestIdleCallback(__autosaveNow,{timeout:3000});
    else setTimeout(__autosaveNow,0);
  },1200);
}
window.addEventListener('pagehide',function(){ if(autoT){ clearTimeout(autoT); autoT=null; __autosaveNow(); } });
function updSaveHint(){
  const el=document.getElementById('autoHint');
  if(!el) return;
  // TUZATISH: ilgari bu yerda faqat inFrame() taxminiga qarab doim qizil ogohlantirish
  // ko'rsatilardi — hatto ma'lumot muvaffaqiyatli tiklangan/saqlangan holatda ham.
  // Endi haqiqiy holatga qarab ko'rsatiladi:
  if(window.__pgdbRestoredFrom){
    el.textContent="✅ Ma'lumot tiklandi: "+window.__pgdbRestoredFrom+". Avtosaqlash shu brauzerda ishlayapti — F5 bossangiz ham yo'qolmaydi. Boshqa kompyuterga ko'chirish uchun «🗂 Saqlash (dastur+ma'lumot)» dan foydalaning.";
    el.style.color='var(--ok)';
  } else if(inFrame()){
    el.textContent="⚠️ Siz iframe/AI muhitida ishlayapsiz — bu yerda ba'zan yuklab olish ishlamasligi mumkin. Shu brauzerda avtosaqlash baribir ishlaydi (F5 xavfsiz), lekin ish tugagach «🗂 Saqlash (dastur+ma'lumot)» bosib faylni ham olib qo'ying.";
    el.style.color='var(--bad)';
  }else{
    el.textContent = AUTOSAVE_OK ? "✅ Avtosaqlash yoqilgan — F5 bossangiz ham ma'lumot yo'qolmaydi" : "⚠️ Avtosaqlash ishlamayapti — tez-tez «Saqlash» bosib turing";
    el.style.color = AUTOSAVE_OK ? 'var(--ok)' : 'var(--bad)';
  }
}
// TUZATISH: bu ko'rsatgich (yuqoridagi sariq/qizil ogohlantirish) ilgari FAQAT birinchi
// tahrirdan (masalan bitta qatnov qo'shilgandan) KEYIN yangilanardi — shu sabab dastur ENDI
// OCHILGANDA hali hech narsa o'zgartirilmagan bo'lsa, ekranda HAR DOIM "Siz Claude/AI muhitida
// ishlayapsiz..." degan qo'rqinchli, HTML ichiga qattiq yozilgan ESKI matn ko'rinib turardi —
// hatto oddiy kompyuterda, oddiy brauzerda ochilganda ham. Endi bu ko'rsatgich dastur
// OCHILGANI ZAHOTI (hali hech narsa tahrirlanmasidan) haqiqiy holatni ko'rsatadi.
autosave();
updSaveHint();
function dirty(){CUR.unsaved=true;window.__dbRev=(window.__dbRev||0)+1;try{(window.__pgJrTouched||(window.__pgJrTouched=new Set())).add(CUR.date);}catch(e){}try{__mergedGpsCache=null;}catch(e){}try{clearGeoCache();}catch(e){}try{__mchjIndex=null;}catch(e){}try{__ownDistCache={ref:null,rev:null,byCkey:null};__ownDistsCache.clear();}catch(e){}autosave()}
let UNDO=[];
function snap(desc,scope){ // har bir o'zgarishdan OLDIN holatni eslab qoladi
  // TEZLIK: kunlik daftar amallari ('day') uchun butun baza (bir necha MB) emas, faqat shu kunning
  // daftari va mashinalar ro'yxati nusxalanadi. Og'ir amallar (import, tozalash) to'liq nusxa oladi,
  // lekin xotira to'lib ketmasligi uchun eng ko'pi bilan 6 ta to'liq nusxa saqlanadi.
  let entry;
  if(scope==='day'){
    const dt=CUR.date, day=DB.journal[dt];
    entry={d:desc||"o'zgarish",part:{date:dt,hadDay:day!==undefined,day:day===undefined?null:JSON.parse(JSON.stringify(day)),vehicles:JSON.parse(JSON.stringify(DB.vehicles)),quick:(DB.meta&&DB.meta.quickDxshId)||''}};
  }else{
    let cloned;
    try{ cloned=structuredClone(DB); }catch(e){ cloned=JSON.parse(JSON.stringify(DB)); }
    entry={s:cloned,d:desc||"o'zgarish"};
    let full=0; for(let i=UNDO.length-1;i>=0;i--){ if(UNDO[i].s && ++full>5){ UNDO.splice(i,1); } }
  }
  UNDO.push(entry);
  if(UNDO.length>60)UNDO.shift();
  updUndo();
}
function undoLast(){
  if(!UNDO.length){toast('topMsg','Qaytaradigan narsa yo\'q — hali o\'zgarish qilinmadi.','info');return;}
  const it=UNDO.pop();
  if(it.part){
    const p=it.part;
    if(p.hadDay) DB.journal[p.date]=p.day; else delete DB.journal[p.date];
    DB.vehicles=p.vehicles; DB.meta.quickDxshId=p.quick;
    if(CUR.date!==p.date){ CUR.date=p.date; const cd=document.getElementById('curDate'); if(cd) cd.value=p.date; }
    try{ clearGeoCache(); }catch(e){}
    try{ __mchjIndex=null; }catch(e){}
    window.__dbRev=(window.__dbRev||0)+1;
  } else {
  window.__dbRev=(window.__dbRev||0)+1;
  DB=it.s;
  DB.meta.geoMap=DB.meta.geoMap||{};DB.meta.reportEdits=DB.meta.reportEdits||{};DB.extra=DB.extra||{};DB.masterList=DB.masterList||[];DB.meta.gpsMergeGap=(DB.meta.gpsMergeGap!=null?DB.meta.gpsMergeGap:15);DB.meta.visitMergeGap=DB.meta.gpsMergeGap;DB.aggJournal=DB.aggJournal||{};DB.visits=DB.visits||{};DB.mchj=DB.mchj||JSON.parse(JSON.stringify(DEF_MCHJ));
  }
  autosave();updUndo();renderAll();
  toast('topMsg',`↩️ Qaytarildi: ${it.d}${UNDO.length?` · yana ${UNDO.length} qadam orqaga qaytish mumkin (Ctrl+Z)`:''}`,'ok');
}
function updUndo(){
  const b=document.getElementById('undoBtn');if(!b)return;
  b.textContent='↩️ Ortga qaytarish';
  b.style.opacity=UNDO.length?'1':'0.45';
  b.title=UNDO.length?`Oxirgi amal: ${UNDO[UNDO.length-1].d}`:'Hali o\'zgarish qilinmadi';
}
function hasAnyData(){
  try{
    if(Object.values(DB.journal).some(d=>Object.values(d).some(l=>l&&l.length))) return true;
    if(Object.values(DB.gps).some(l=>l&&l.length)) return true;
    if(Object.values(DB.extra).some(d=>Object.keys(d).length)) return true;
  }catch(e){}
  return false;
}
window.addEventListener('beforeunload',e=>{
  // Claude/AI muhitida F5/yopish = ma'lumot o'ladi, shuning uchun ma'lumot bo'lsa HAR DOIM so'raymiz
  const risky=(CUR.unsaved&&!AUTOSAVE_OK)||(inFrame()&&hasAnyData());
  if(risky){e.preventDefault();e.returnValue='';}
});

/* ==================== HELPERS ==================== */
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=n=>Math.round(n).toLocaleString('ru-RU');
const CYR2LAT={'А':'A','В':'B','С':'C','Е':'E','Н':'H','К':'K','М':'M','О':'O','Р':'P','Т':'T','Х':'X','У':'Y'};
/* TEZLIK: normPlate/ckey/extractPlate/distForGeo — dasturdagi ENG KO'P chaqiriladigan
   funksiyalar (har bir GPS va daftar qatori uchun o'nlab marta). Ular SOF funksiyalar —
   bir xil matn har doim bir xil natija beradi. Shuning uchun natija xotirada saqlanadi
   (memoizatsiya) va keyingi chaqiriqlarda qayta hisoblanmaydi. Natija AYNAN bir xil,
   faqat bir necha barobar tez. */
var __MEMO_LIMIT=200000;
function __memo1(fn){
  var cache=new Map();
  return function(x){
    var k=(x===null||x===undefined)?'\u0000':String(x);
    var v=cache.get(k);
    if(v!==undefined||cache.has(k)) return v;
    v=fn(x);
    if(cache.size>__MEMO_LIMIT) cache.clear();
    cache.set(k,v);
    return v;
  };
}
const normPlate=__memo1(function(s){
  s=String(s||'').toUpperCase().replace(/[А-ЯЁ]/g,c=>CYR2LAT[c]||c).replace(/[^A-Z0-9]/g,'');
  return s;
});
function __ckeyRaw(p){ // "60019", "019" va "19" — barchasini BITTA mashina deb taniydi (viloyat kodi va ortiqcha nollarni tashlab, asosiy raqamni oladi)
  const n=normPlate(p);
  const runs=n.match(/\d+/g);
  if(!runs) return n;
  // TUZATISH: ba'zi eski uslubdagi davlat raqamlarida harf ikki raqam guruhi ORASIDA
  // keladi (masalan "60 O 815 OA", "01 UA 156"). Bunday holda raqam ikkita alohida
  // guruhga bo'linib qoladi: "60" (viloyat kodi) va "815" (haqiqiy seriya raqami).
  // Avvalgi kod HAR DOIM faqat BIRINCHI guruhni ("60") olardi — natijada "815" o'rniga
  // "60" qaytarilib, bu mashina reestrdagi ckey-indeksda "815" ostida ko'rinmay qolardi.
  // Shu sabab daftarga qisqa "815" deb yozilganda dastur ANIQ shu mashinani emas, balki
  // ckey="815" bo'lgan BOSHQA mashinani (masalan "60 815 UAA", boshqa DXSH/tuman) topib,
  // qatnovni xato MChJga/tumaniga biriktirib qo'yardi. Endi: bir nechta guruh bo'lsa —
  // ENG UZUN guruh (haqiqiy seriya raqami odatda 3-4 xonali, viloyat kodi esa doim 2 xonali)
  // asosiy raqam deb olinadi.
  let d=runs[0];
  if(runs.length>1){
    for(const r of runs){ if(r.length>d.length) d=r; }
  } else if(d.length>=5){
    d=d.slice(2);                         // "60019" -> "019" (boshidagi 2 xonali viloyat kodi tashlanadi)
  }
  d=d.replace(/^0+(?=\d)/,'');            // "019" -> "19" (boshidagi ortiqcha nollar tashlanadi)
  return d;
}
const ckey=__memo1(__ckeyRaw);
function plateCore(raw){ return ckey(raw); } // reestrni tekshirish ham xuddi shu asosiy kalitdan foydalanadi
function ser3(p){ // davlat raqamining OXIRGI 3 raqamini qaytaradi — mashinalar aynan shu bilan farqlanadi
  const d=normPlate(p).replace(/[^0-9]/g,'');
  return d.length>=3?d.slice(-3):d.padStart(3,'0');
}
function plateLetters(p){ const m=normPlate(p).match(/[A-Z]{2,3}$/); return m?m[0]:''; }
/* v8.11: bir xil raqamli, HARFI boshqa mashinalar (60 485 FBA / 60 485 UAA) hech qachon qo'shilib ketmasin */
function vkey(p){ const c=ckey(p); if(!c) return c; const l=plateLetters(p); return l?c+'|'+l:c; }
function samePlate(a,b){ if(ckey(a)!==ckey(b)) return false; const la=plateLetters(a), lb=plateLetters(b); return !la||!lb||la===lb; }
function vgk(p,L){ const c=ckey(p); if(!c) return c; const l=plateLetters(p); if(l) return c+'|'+l; const S=L&&L[c]; if(!S||!S.size) return c; if(S.size===1) return c+'|'+[...S][0]; return c+'|?'; }
function vgKeyer(plates){ let L={}; try{ L=buildLettersByCkey((plates||[]).filter(Boolean)); }catch(e){} const f=p=>vgk(p,L); f.L=L; return f; }
function vehKeyOf(plate){
  const V=DB.vehicles||{}; if(!plate) return ''; if(V[plate]) return plate;
  const ks=Object.keys(V), np=normPlate(plate);
  const ex=ks.find(x=>normPlate(x)===np); if(ex) return ex;
  const c=ckey(plate); if(!c) return '';
  const same=ks.filter(x=>ckey(x)===c); if(!same.length) return '';
  const l=plateLetters(plate);
  if(l){ const eq=same.filter(x=>plateLetters(x)===l); if(eq.length) return eq.sort((a,b)=>b.length-a.length)[0];
         return (same.length===1&&!plateLetters(same[0]))?same[0]:''; }
  return same.length===1?same[0]:'';
}

function driverKey(s){ // haydovchi F.I.Sh. ni solishtirish uchun soddalashtiradi ("Хосанов А." -> "хосанов а")
  return String(s||'').toLowerCase().replace(/[^a-zа-яёʻ' ]/gi,' ').replace(/\s+/g,' ').trim();
}
function __extractPlateRaw(s){ // "60 478 FBA (мультилифт)" -> "60 478 FBA"; "213 VAA (мусоровоз)(А.т)" -> "213 VAA"
  const raw=String(s||'').trim();
  // to'liq shakl: 2 xonali viloyat kodi + 3 xonali seriya + harflar (masalan "60 478 FBA") — buni birinchi sinaymiz,
  // aks holda "60"dan keyin bo'shliq borligi sabab viloyat kodi yo'qolib, faqat "478 FBA" qolib ketardi
  const full=raw.match(/\b(\d{2})\s?(\d{3})\s*([A-Za-zА-Яа-яЁё]{2,3})\b/);
  if(full) return (full[1]+' '+full[2]+' '+full[3]).toUpperCase().replace(/[а-яё]/gi,c=>CYR2LAT[c.toUpperCase()]||c.toUpperCase());
  // viloyat kodisiz, lekin kamida 3 xonali seriya + harflar (masalan "478 FBA") — 2 xonali son (masalan
  // "01 UA") RAD ETILADI, chunki bu holda faqat viloyat kodi bo'lib, haqiqiy seriya raqami yo'q — chala ma'lumot
  const m=raw.match(/(\d{3,4})\s*([A-Za-zА-Яа-яЁё]{2,3})/);
  if(m) return (m[1]+' '+m[2]).toUpperCase().replace(/[а-яё]/gi,c=>CYR2LAT[c.toUpperCase()]||c.toUpperCase());
  // harf O'RTADA keladigan formatlar ("01 UA 156" — yuk ortgich/eski namuna raqamlari) ham taniladi:
  const mid=raw.match(/\b(\d{2})\s+([A-Za-zА-Яа-яЁё]{1,2})\s+(\d{3,4})\b/);
  if(mid) return (mid[1]+' '+mid[2]+' '+mid[3]).toUpperCase().replace(/[а-яё]/gi,c=>CYR2LAT[c.toUpperCase()]||c.toUpperCase());
  // MUHIM: agar butun matn FAQAT sondan iborat bo'lsa (masalan daftarga qo'lda yozilgan qisqa "648"
  // kabi) — bu foydalanuvchi ATAYLAB shu qisqa raqamni davlat raqami o'rnida kiritgan, qabul qilinadi:
  if(/^\d{2,5}$/.test(raw)) return raw;
  // Lekin GPS guruh nomi kabi UZUN/ARALASH matn ICHIDAN chiqib qolgan yolg'iz raqam ("Мархамат
  // тумани 19 (мусоровоз)" kabi) haqiqiy davlat raqami EMAS — o'zbek davlat raqamlarida har doim
  // harf bo'ladi. Bunday holatda raqamni "to'qib chiqarish" o'rniga bo'sh qaytaramiz — aks holda
  // xuddi shu turdagi SOXTA mashinalar (10,11,...,19 kabi) yaratilib, ular tasodifan boshqa
  // haqiqiy mashina bilan chalkashtirib yuborilardi (aynan shu narsa "23 ta tafovut"ning katta
  // qismini keltirib chiqargan edi).
  return '';
}
const extractPlate=__memo1(__extractPlateRaw);

/* ============================================================================
   YANGI: "DUM KALIT" (tail key) — davlat raqamining OXIRGI 3 RAQAMI + HARFLARI.
   ----------------------------------------------------------------------------
   MUAMMO (aynan shu narsa "60 332 XBA — GPSda yo'q" xatosini keltirib chiqargan):
   Wialon GPS hisobotida mashina raqami ko'pincha VILOYAT KODISIZ yoziladi
   ("332 XBA", "578 TAA", "837 OBA"), daftarda esa TO'LIQ shaklda ("60 332 XBA").
   Eski kod ularni normPlate orqali solishtirar edi: "60332XBA" !== "332XBA" —
   mos kelmasdi. Zaxira (ckey) yo'li esa faqat HARFSIZ yozuvlarni qabul qilardi,
   shuning uchun harfli qisqa GPS yozuvi umuman topilmay, "🔴 GPSda yo'q" chiqardi.

   YECHIM: har ikkala raqamni "oxirgi 3 raqam + harflar" ko'rinishiga keltiramiz:
     "60 332 XBA" -> "332|XBA"      "332 XBA" -> "332|XBA"   ✅ bir xil mashina
     "01 659 ALA" -> "659|ALA"      "659 WLA" -> "659|WLA"   ✅ har xil (harfi boshqa)
   Ya'ni HARFLAR baribir tekshiriladi — bir xil raqamli, lekin boshqa harfli
   (chindan BOSHQA) mashinalar hech qachon aralashtirilmaydi.
   ========================================================================== */
const plateTailKey=__memo1(function(p){
  const n=normPlate(__extractPlateRaw(p)||p||'');
  const digits=(n.match(/\d+/g)||[]).join('');
  const letters=(n.match(/[A-Z]{2,3}$/)||[''])[0];
  if(!digits||!letters) return '';
  return (digits.length>=3?digits.slice(-3):digits)+'|'+letters;
});
// TUZATISH: GPS fayllarda tuman nomlari apostrof bilan yoziladi («ULUG'NOR», «OLTINKO'L»),
// kalit so'zlar esa apostrofsiz — «ulug'nor» ichida «ulugnor» yo'qligi uchun moslik topilmay,
// yozuvlar «aniqlanmadi» bo'lib qolar va tahlilda ko'rinmas edi. Endi taqqoslashdan oldin
// har xil apostrof/urg'u belgilari olib tashlanadi.
function geoNorm(s){return String(s).toLowerCase().replace(/[’'ʻʼ`´‘ʹ]/g,'').replace(/\s+/g,' ').trim();}
var __geoDistCache=new Map();   // TEZLIK: geozona -> tuman (har render'da qayta izlanmaydi)
function clearGeoCache(){ try{ __geoDistCache.clear(); }catch(e){ __geoDistCache=new Map(); } }
function distForGeo(g){
  if(!g) return null;
  const __ck=String(g);
  if(__geoDistCache.has(__ck)) return __geoDistCache.get(__ck);
  const __res=__distForGeoRaw(g);
  if(__geoDistCache.size>50000) clearGeoCache();
  __geoDistCache.set(__ck,__res);
  return __res;
}
function __distForGeoRaw(g){
  if(!g) return null;
  const norm=geoNorm(g);
  if(DB.meta.geoMap[norm]) return DB.meta.geoMap[norm];
  const rawLow=String(g).toLowerCase().trim();
  if(DB.meta.geoMap[rawLow]) return DB.meta.geoMap[rawLow]; // eski (apostrofli) kalitlar ham ishlayveradi
  let best=null,bl=0;
  for(const d of DB.districts) for(const kw of (d.geo||[])){
    const k=geoNorm(kw);
    if(k && norm.includes(k) && k.length>bl){best=d.id;bl=k.length;}
  }
  if(best) return best;
  // 2-urinish (v104): kirill yozuvdagi geozona («Хонобод шахар…») lotin kalit so'zga («Xonobod shahar») va aksincha mos kelsin.
  // Ikkala tomon lotinga o'giriladi; x/h, q/k, g'/g farqlari tenglashtiriladi.
  const canon=t=>geoNorm(translitUz(String(t))).replace(/x/g,'h').replace(/q/g,'k').replace(/\s+/g,' ');
  const nT=canon(g);
  bl=0;
  for(const d of DB.districts) for(const kw of (d.geo||[])){
    const k=canon(kw);
    if(k.length>=5 && nT.includes(k) && k.length>bl){best=d.id;bl=k.length;}
  }
  return best;
}
const distName=id=>{
  const d=DB.districts.find(x=>x.id===id);
  if(d) return d.name;
  // TUZATISH: eski saqlangan ma'lumotda ba'zi tumanlar (Izboskan, Asaka, Andijon tumani va h.k.)
  // DB.districts ro'yxatida bo'lmasligi mumkin — shunda DXSH yonida "(—)" chiqib qolardi.
  // Endi standart ro'yxatdan (DEF_DISTRICTS) ham qidiriladi.
  try{ const f=DEF_DISTRICTS.find(x=>x.id===id); if(f) return f.name; }catch(e){}
  return '—';
};
// DXSH (poligon operator) — davlat raqami orqali aniqlanadi (geozona matnidan EMAS).
// MUHIM: bu yerda `ckey` ISHLATILMAYDI — u faqat RAQAMLARGA qaraydi, harflarni tashlab yuboradi
// ("60 024 HBA" va "60 024 LBA" ikkalasi ham "24" bo'lib qoladi), shu sabab ikki xil mashinani
// bitta deb aralashtirib yuborardi. Shuning uchun avval TO'LIQ (harflari bilan) aniq moslikni
// qidiramiz; faqat berilgan raqamda harf UMUMAN yo'q bo'lsa (chindan qisqa kod, masalan daftarga
// "24" deb yozilgan bo'lsa) va shu qisqa kodga FAQAT BITTA nomzod mos kelsa — o'shanda ehtiyotkorlik
// bilan ckey orqali moslashtiramiz.
// DXSH aniqlash uchun davlat raqamini yagona, ishonchli formatga keltiramiz.
// Muhim: Wialon ayrim eski yozuvlarda lotin va kirill harflarini aralashtirishi mumkin
// (masalan OBA/ОВА, TAA/ТАА). Shuning uchun CYR2LAT orqali bir xil kalitga o'tkaziladi.
function normPlateStrict(p){
  return normPlate(extractPlate(p)||p);
}
let __mchjIndex=null; // TEZLIK: plates ro'yxati endi HAR SAFAR emas, faqat 1 marta indekslanadi
function buildMchjIndex(){
  const allM=[...(DB.mchj||[]),...DEF_MCHJ];
  const exactMap=new Map(), s3Map=new Map(), ckeyMap=new Map();
  for(const m of allM){
    for(const p of (m.plates||[])){
      const ek=normPlateStrict(p);
      if(ek && !exactMap.has(ek)) exactMap.set(ek, m);
      const pn=normPlate(p), pd=(pn.match(/\d+/g)||[]).join(''), pl=plateLetters(p);
      const s3=pd.length>=3?pd.slice(-3):pd;
      if(s3 && pl){
        const k3=s3+'|'+pl;
        if(!s3Map.has(k3)) s3Map.set(k3, new Map());
        s3Map.get(k3).set(m.id, m);
      }
      const ck=ckey(p);
      if(ck){
        if(!ckeyMap.has(ck)) ckeyMap.set(ck, new Map());
        ckeyMap.get(ck).set(m.id, m);
      }
    }
  }
  return {exactMap, s3Map, ckeyMap};
}
function __mchjCompanyKey(m){
  try{return translitUz(String((m&&m.name)||'')).toLowerCase().replace(/[^a-z0-9]+/g,'');}catch(e){return String((m&&m.name)||'').toLowerCase();}
}
// Bir nechta nomzod bo'lsa: nomi bir xil KORXONA (takror kiritilgan yozuv) bitta deb hisoblanadi; aks holda ochiq tuman DXSHi.
function __pickMchjCand(cands,distId){
  if(!cands||!cands.size) return null;
  const arr=[...cands.values()];
  if(arr.length===1) return arr[0];
  if(new Set(arr.map(__mchjCompanyKey)).size===1){ const own=distId?arr.find(m=>m.tumanId===distId):null; return own||arr[0]; }
  if(distId){
    const own=arr.filter(m=>m.tumanId===distId);
    if(own.length===1) return own[0];
    if(own.length>1 && new Set(own.map(__mchjCompanyKey)).size===1) return own[0];
  }
  return null;
}
function mchjForPlate(plate, distId){
  // TEZLIK: avvalgi versiya har bir chaqiriqda (ya'ni HAR bir GPS/daftar qatori uchun) butun
  // DXSH-plates ro'yxatini (yuzlab yozuv) boshidan oxirigacha qayta normalizatsiya qilib qidirardi
  // — dastur ochilganda BARCHA tarixiy GPS yozuvlari uchun shu amal takrorlanib, sezilarli
  // sekinlik keltirib chiqarardi. Endi natija bir marta indekslanadi (__mchjIndex), keyingi barcha
  // qidiruvlar esa O(1) — deyarli bir zumda ishlaydi. Natija (qaysi DXSH qaysi mashinaga tegishli)
  // AYNAN bir xil, faqat TEZROQ hisoblanadi.
  if(!plate) return null;
  if(!__mchjIndex) __mchjIndex=buildMchjIndex();
  const extracted=extractPlate(plate)||String(plate||'').trim();
  const full=normPlateStrict(extracted);
  if(!full) return null;

  // 1) To‘liq davlat raqami bo‘yicha ANIQ moslik.
  const exact=__mchjIndex.exactMap.get(full);
  if(exact) return exact;

  // 2) Eski GPSlarda viloyat kodi tushib qolgan bo‘lsa: oxirgi 3 raqam + harflar.
  // Faqat yagona DXSH nomzodi bo‘lsa biriktiramiz — noto‘g‘ri DXSHga o'tkazmaymiz.
  const n=normPlate(extracted);
  const nums=(n.match(/\d+/g)||[]).join('');
  const letters=plateLetters(extracted);
  const s3=nums.length>=3?nums.slice(-3):nums;
  if(s3 && letters){
    const __pk=__pickMchjCand(__mchjIndex.s3Map.get(s3+'|'+letters),distId);
    if(__pk) return __pk;
  }

  // 3) Juda eski Wialon yozuvlarida kod/harflarning bir qismi tushib qolgan bo‘lishi mumkin.
  // Oxirgi 3 raqam bo‘yicha ham faqat YAGONA DXSH topilsa biriktiramiz.
  // Bu 831 OBA, 836 OBA, 572 TAA, 482 UAA kabi qisqa eski yozuvlarni ham tiklaydi.
  // MUHIM TUZATISH: bu bosqich faqat kiritilgan raqamda HARFLAR NOMA'LUM bo'lsagina ishlaydi!
  // Aks holda "659 WLA" kabi HARFLARI ANIQ ma'lum, lekin ro'yxatda aynan shu shaklda yo'q
  // raqam — shu 3 raqam bilan tugaydigan, lekin BOSHQA harfli (masalan "01 659 ALA", boshqa
  // DXSH'ga tegishli) mashinaga xato birlashtirilib qolar edi. Harflar ma'lum bo'lsa va mos
  // kelmasa — bu ANIQ boshqa mashina, hech qanday nomzodga biriktirmaymiz.
  const k=ckey(extracted);
  if(k && !letters){
    const __pk2=__pickMchjCand(__mchjIndex.ckeyMap.get(k),distId);
    if(__pk2) return __pk2;
  }

  // 4) MUHIM: MChJ reestrida yo'q mashinani faqat tumaniga qarab MChJga
  // biriktirmaymiz. Aks holda masalan 859 kabi noma'lum raqam Marhamat tumanidagi
  // yagona MChJga ("Юксак Орзу Барака") noto'g'ri birikib qoladi.
  // Tuman biriktirilishi mumkin, lekin MChJ faqat rasmiy davlat raqami mos kelganda chiqadi.
  return null;
}
function mchjForVisit(r){
  const d=(r&&r.geozone)?distForGeo(r.geozone):null;
  return mchjForPlate(r&&r.plate,d) || mchjForPlate(r&&r.grouping,d) || null;
}
const mchjName=id=>{const m=(DB.mchj||[]).find(x=>x.id===id);return m?m.name:'—';};
// Bitta plate uchun ko'rsatish uchun qisqa yorliq: "DXSH nomi (tuman)" yoki topilmasa '—'.
function mchjInfo(plate, grouping, distId){
  // {name, tuman} — DXSH to'liq nomi va u BIRIKTIRILGAN tuman nomi (topilmasa null)
  const m=mchjForPlate(plate,distId)||mchjForPlate(grouping,distId);
  if(!m) return null;
  const t=m.tumanId?distName(m.tumanId):'';
  return {name:m.name, tuman:(t && t!=='—')?t:''};
}
function mchjLabel(plate, grouping){
  const i=mchjInfo(plate,grouping);
  if(!i) return 'DXSH aniqlanmadi';
  return i.tuman?`${i.name} (${i.tuman})`:i.name;
}
// Solishtirish qatorlari uchun: matnli yorliq + alohida nom va tuman
function dxshFields(plate, grouping, distId){
  const i=mchjInfo(plate,grouping,distId);
  return {mchj:i?(i.tuman?`${i.name} (${i.tuman})`:i.name):'DXSH aniqlanmadi', dxshName:i?i.name:'', dxshTuman:i?i.tuman:''};
}
// DXSH belgisi: DXSH TO'LIQ nomi (o'zbek lotin yozuvida) va tumani — BITTA qatorda.
const __CYR2LAT={'а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','ё':'yo','ж':'j','з':'z','и':'i','й':'y','к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','х':'x','ц':'ts','ч':'ch','ш':'sh','щ':'sh','ъ':"'",'ы':'i','ь':'','э':'e','ю':'yu','я':'ya','ў':"o'",'қ':'q','ғ':"g'",'ҳ':'h'};
function translitUz(v){
  const str=String(v==null?'':v);
  if(!/[\u0400-\u04FF]/.test(str)) return str;
  const chars=Array.from(str);
  const isCyr=c=>!!c && /[\u0400-\u04FF]/.test(c);
  const isUp=c=>isCyr(c) && c!==c.toLowerCase();
  let out='';
  for(let i=0;i<chars.length;i++){
    const ch=chars[i], low=ch.toLowerCase(), m=__CYR2LAT[low];
    if(m===undefined){ out+=ch; continue; }
    if(ch!==low){
      const allCaps=isUp(chars[i+1])||isUp(chars[i-1]);
      out+=allCaps? m.toUpperCase() : m.charAt(0).toUpperCase()+m.slice(1);
    } else out+=m;
  }
  return out;
}
function dxshBadgeHtml(r){
  if(r && r.dxshName){
    const nm=translitUz(r.dxshName), full=translitUz(r.mchj||r.dxshName);
    return `<span class="dxsh-badge dxsh-2l" title="${esc(full)}"><b>${esc(nm)}</b>${r.dxshTuman?` <small>📍 ${esc(r.dxshTuman)}</small>`:''}</span>`;
  }
  if(r && r.plate && !r.mchj_ok && (!r.mchj || r.mchj==='DXSH aniqlanmadi')) return `<span class="dxsh-badge dx-unk" role="button" tabindex="0" data-pl="${esc(r.plate)}" title="Bosing — DXSH ni biriktirish" onclick="__pgDxPick(this)">DXSH aniqlanmadi ▾</span>`;
  return `<span class="dxsh-badge">${esc(translitUz((r&&r.mchj)||'DXSH aniqlanmadi'))}</span>`;
}
function bestPlateDisplay(key){
  // Har doim ENG TO'LIQ ma'lum bo'lgan davlat raqamini topib qaytaradi — hech qachon o'zidan
  // raqam TO'QIB CHIQARMAYDI. Agar hech qayerda to'liq shakli topilmasa, "❓<qisqa-kod>" deb
  // ochiqchasiga belgilaydi, shunda foydalanuvchi bu — chala aniqlangan yozuv ekanini bilib turadi.
  // MUHIM: `key` endi ba'zan "659|WLA" (asosiy raqam+harflar) shaklida bo'lishi mumkin — bir xil
  // 3 raqam bilan tugaydigan, lekin HARFLARI BOSHQA (demak — chinakam BOSHQA) ikkita mashina
  // bir-biriga aralashtirilmasligi uchun. Oddiy (harflarsiz) kalit ilgarigidek ishlayveradi.
  if(!key) return key;
  const parts=String(key).split('|');
  const core=parts[0];
  const wantLetters=(parts.length>1 && parts[1]!=='?') ? parts[1] : null;
  const okLetters=cand=> !wantLetters || plateLetters(cand)===wantLetters;
  for(const k of Object.keys(DB.vehicles)) if(ckey(k)===core && okLetters(k)) return k;
  for(const m of DB.masterList) if(ckey(m.plate)===core && okLetters(m.plate)) return m.plate;
  for(const date of Object.keys(DB.gps)){
    for(const r of DB.gps[date]){
      if(ckey(r.plate)===core && okLetters(r.plate) && /[A-Z]/i.test(r.plate) && String(r.plate).length>core.length) return r.plate;
    }
  }
  // TUZATISH: "Tashriflar hisobot" o'zining boy "DB.visits" (Wialon tashriflar) ma'lumotidan
  // to'g'ri va to'liq davlat raqamini topadi, lekin "Solishtirish" bu manbani UMUMAN
  // ko'rmas edi — shu sabab ba'zida to'liq raqam topa olmay "❓..." deb chiqarardi yoki
  // kamroq to'liq shaklni ko'rsatardi. Endi shu yerda ham DB.visits tekshiriladi.
  for(const distId of Object.keys(DB.visits||{})){
    for(const r of (DB.visits[distId]||[])){
      const p=extractPlate(r.plate)||r.plate;
      if(ckey(p)===core && okLetters(p) && /[A-Z]/i.test(p) && String(p).length>core.length) return p;
    }
  }
  for(const date of Object.keys(DB.journal)){
    for(const dist of Object.keys(DB.journal[date])){
      for(const r of DB.journal[date][dist]){
        if(ckey(r.plate)===core && okLetters(r.plate) && String(r.plate).length>core.length) return r.plate;
      }
    }
  }
  return '❓'+core;
}
// TUZATISH: oddiy bestPlateDisplay butun TARIX bo'yicha (istalgan sana, istalgan tuman)
// qidiradi — shu sabab BUGUNGI aniq voqea uchun ESKI yoki BOSHQA TUMANGA oid nomzod
// tasodifan birinchi topilib, NOTO'G'RI ko'rsatilib qolishi mumkin edi (masalan ertalab
// "576" o'zining odatiy tumaniga — Bo'ston — tegishli "TAA" sifatida ko'rinib, aslida
// AYNAN SHU KUNI Paxtaobodga kirgan "NAA" o'rniga chiqib ketardi). Endi avval FAQAT shu
// SANA (va agar berilgan bo'lsa — shu TUMAN) uchun DB.visits'da ANIQ mos yozuv izlanadi —
// bu eng ishonchli manba, chunki "Tashriflar hisobot" ham aynan shundan foydalanadi.
/* v8 TEZLIK: kun+tuman bo'yicha raqamlar indeksi (natija avvalgidek, faqat har qator uchun qayta sanalmaydi) */
const __bpdC={rev:-1,m:new Map()};
function __bpdIdx(date,distFilter){
  const rv=window.__dbRev||0; if(__bpdC.rev!==rv){__bpdC.rev=rv;__bpdC.m.clear();}
  const G=DB.gps[date]||[], jd=DB.journal[date]||{}; let jn=0; for(const d in jd) jn+=(jd[d]||[]).length;
  const key=date+'|'+(distFilter||''); let ix=__bpdC.m.get(key);
  if(ix && ix.__g===G && ix.__gn===G.length && ix.__jn===jn) return ix;
  ix=new Map(); ix.__g=G; ix.__gn=G.length; ix.__jn=jn;
  const add=pl=>{ if(!pl) return; const f=extractPlate(pl)||pl; if(!/[A-Za-z]{2,}/.test(f)) return;
    const c=ckey(f); let m=ix.get(c); if(!m){m=new Map();ix.set(c,m);} const n=normPlate(f); const e=m.get(n)||{p:f,n:0}; e.n+=1; m.set(n,e); };
  G.forEach(r=>{ if(distFilter && distFilter!=='all' && distForGeo(r.geozone)!==distFilter) return; add(r.plate); });
  Object.keys(jd).forEach(d=>{ if(distFilter && distFilter!=='all' && d!==distFilter) return; (jd[d]||[]).forEach(r=>add(r.plate)); });
  if(__bpdC.m.size>600) __bpdC.m.clear(); __bpdC.m.set(key,ix); return ix;
}
function bestPlateDisplayForDate(key,date,distFilter){
  if(!key) return key;
  const parts=String(key).split('|');
  const core=parts[0];
  const wantLetters=(parts.length>1 && parts[1]!=='?') ? parts[1] : null;
  const okLetters=cand=> !wantLetters || plateLetters(cand)===wantLetters;
  const __vl=window.__visitsOfDate?window.__visitsOfDate(date):null;
  if(__vl){
    for(const e of __vl){
      if(distFilter && distFilter!=='all' && e.d!==distFilter) continue;
      const p=e.p;
      if(ckey(p)===core && okLetters(p) && /[A-Z]/i.test(p)) return p;
    }
  } else {
  for(const distId of Object.keys(DB.visits||{})){
    if(distFilter && distFilter!=='all' && distId!==distFilter) continue;
    for(const r of (DB.visits[distId]||[])){
      if(!r||!r.tin||r.tin.date!==date) continue;
      const p=extractPlate(r.plate)||r.plate;
      if(ckey(p)===core && okLetters(p) && /[A-Z]/i.test(p)) return p;
    }
  }
  }
  // RUZIMUXAMMAD TUZATISH: bir xil 3 raqamli, lekin harfi boshqa mashinalar (60 395 JBA va 60 395 EBA)
  // reestrda bo'lsa, ro'yxatdagi BIRINCHISI emas — shu kuni shu tumanda HAQIQATAN ishlagan (GPS/daftar)
  // to'liq raqam ko'rsatiladi.
  {
    const __m=__bpdIdx(date,distFilter).get(core);
    if(__m){ let best=null; for(const e of __m.values()){ if(!okLetters(e.p)) continue; if(!best||e.n>best.n) best=e; } if(best) return best.p; }
  }
  return bestPlateDisplay(key);
}
// Xuddi shu sabab bilan — DXSH nomini ham AVVAL shu SANA+TUMAN uchun DB.visits'dan izlaymiz.
function visitsGroupingForGroupKeyDate(groupKey,date,distFilter){
  if(!groupKey) return null;
  const parts=String(groupKey).split('|');
  const core=parts[0];
  const wantLetters=(parts.length>1 && parts[1]!=='?') ? parts[1] : null;
  for(const distId of Object.keys(DB.visits||{})){
    if(distFilter && distFilter!=='all' && distId!==distFilter) continue;
    for(const r of (DB.visits[distId]||[])){
      if(!r||!r.tin||r.tin.date!==date) continue;
      const p=extractPlate(r.plate)||r.plate;
      if(ckey(p)===core && (!wantLetters || plateLetters(p)===wantLetters)){
        return r.grouping||r.plate;
      }
    }
  }
  return visitsGroupingForGroupKey(groupKey);
}
function buildLettersByCkey(plateList){
  // Bitta "asosiy raqam" (ckey) ostida NECHTA turli harf birikmasi uchrayotganini aniqlaydi.
  // Agar faqat 1 ta (yoki 0 ta) bo'lsa — bu bitta mashina, xavfsiz birlashtiriladi (masalan
  // daftarda harflarsiz "659", GPSda esa "659 WLA" — bir xil mashina, to'g'ri birlashadi).
  // Agar 2+ ta har xil harf uchrasa — bular ANIQ har xil mashinalar, ajratib ko'rsatiladi.
  const m={};
  plateList.forEach(p=>{
    const c=ckey(p), l=plateLetters(p);
    if(!c) return;
    if(!m[c]) m[c]=new Set();
    if(l) m[c].add(l);
  });
  return m;
}
function vehicleGroupKey(plate, lettersByCkey){
  const c=ckey(plate);
  if(!c) return c;
  const distinct=lettersByCkey[c];
  if(!distinct || distinct.size<=1) return c; // xavfsiz — shu raqam ostida faqat 1 xil talqin bor
  const l=plateLetters(plate);
  return l ? c+'|'+l : c+'|?'; // harflari noma'lum bo'lsa alohida "?" guruhga (noto'g'ri taxmin qilmaslik uchun)
}
function reestrFixDate(date){
  // GPS bo'lmasa ham, RASMIY REESTR asosida daftardagi qisqa/xato raqamlarni to'liq davlat raqamiga
  // keltiradi. Ikki bosqich: 1) oxirgi-3 raqami reestrdagi mashina bilan AYNAN mos bo'lsa — to'liq
  // raqamga; 2) aynan mos bo'lmasa, lekin oxirgi-3 raqami reestrdagi YAGONA mashinadan 1 belgi farq
  // qilsa (qo'lyozma xatosi, masalan "587"->"597") — o'shanga tuzatadi. Bir nechta nomzod bo'lsa
  // tegilmaydi (noto'g'ri taxmin qilmaslik uchun).
  if(!DB.masterList||!DB.masterList.length) return [];
  const day=DB.journal[date]||{};
  const jRows=[]; Object.values(day).forEach(list=>list.forEach(r=>{ if(!__ownShortRow(r,null,date)) jRows.push(r); }));
  const dlevS=(a,b)=>a.length===b.length&&[...a].filter((c,i)=>c!==b[i]).length<=1;
  const reg=DB.masterList.filter(m=>/[A-Za-z]/.test(m.plate));
  const fixes=[];
  jRows.forEach(r=>{
    const cur=extractPlate(r.plate)||r.plate;
    if(/[A-Za-z]/.test(cur)) return;          // allaqachon harfli to'liq raqam
    const s=ser3(r.plate);
    let hit=reg.filter(m=>ser3(m.plate)===s);  // aynan oxirgi-3 mos
    if(hit.length!==1){
      const near=reg.filter(m=>dlevS(ser3(m.plate),s)); // 1 belgi farq (qo'lyozma xatosi)
      if(near.length===1) hit=near; else return;
    }
    const full=hit[0].plate; const old=r.plate;
    if(String(old).toUpperCase()===full.toUpperCase()) return;
    r.plate=full;
    Object.keys(DB.vehicles).forEach(vk=>{ if(!/[A-Za-z]/.test(vk)&&ckey(vk)===ckey(old)&&!(DB.vehicles[vk]&&DB.vehicles[vk].manual)){
      const o=DB.vehicles[vk]; delete DB.vehicles[vk]; regVehicle(full,o.driver||'',o.m3||7); }});
    regVehicle(full,r.driver||'',r.m3||7);
    fixes.push(`${old} → ${full}`);
  });
  return fixes;
}
function resolveFullPlate(p,dateCtx,distId){
  // Qisqa yozilgan raqamni ("19", "648", "60.478") TO'LIQ davlat raqamiga aylantiradi.
  // ASOSIY TUZATISH (tumanlararo chalkashlik): distId (ochiq tuman) berilganda FAQAT shu
  // tumanning O'Z mashinasi qidiriladi. "814" kabi qisqa raqam turli tumanlardagi bir nechta
  // haqiqiy mashinaga mos kelishi mumkin ("60 814 OAA" — Baliqchi, "60 814 UAA" — Xo'jaobod);
  // ilgari reestrda BIRINCHI topilgani qaytarilib, qatnovlar NOTO'G'RI tumanga yozilar edi.
  // Endi: o'z tuman mashinasi -> o'sha kun GPSi (o'z geozonasi) -> aks holda taxmin qilinmaydi.
  const raw=String(p||'').trim();
  if(!raw) return '';
  if(/[A-Za-zА-Яа-яЁё]{2,}/.test(raw)) return extractPlate(raw)||raw.toUpperCase(); // allaqachon harfli to'liq shakl
  const key=ckey(raw);
  if(!key) return raw;
  const dayGps=dateCtx?(DB.gps[dateCtx]||[]):null;
  if(distId && distId!=='__all'){
    const own=districtPlateForCkey(key,distId);
    if(own) return own;
    if(dayGps) for(const r of dayGps) if(ckey(r.plate)===key&&/[A-Za-z]/.test(r.plate)&&distForGeo(r.geozone)===distId) return r.plate;
    return raw; // o'z tumanda mos mashina yo'q — begona tuman raqamini taxmin qilmaymiz
  }
  if(dayGps&&dayGps.length){
    { const __h=new Map(); for(const r of dayGps) if(ckey(r.plate)===key&&/[A-Za-z]/.test(r.plate)&&!__h.has(normPlate(r.plate))) __h.set(normPlate(r.plate),r.plate); if(__h.size===1) return [...__h.values()][0]; } // shu kun GPS tasdiqlagan
    for(const m of DB.masterList) if(ckey(m.plate)===key) return m.plate;                   // rasmiy reestr
    return raw; // boshqa kunlardan TAXMIN qilmaymiz — avto-moslash vaqt bo'yicha o'zi hal qiladi
  }
  // 1) rasmiy reestr — faqat YAGONA nomzod bo'lsa yoki barcha nomzodlar bir tumanga tegishli bo'lsa
  const ml=(DB.masterList||[]).filter(m=>ckey(m.plate)===key);
  if(ml.length===1) return ml[0].plate;
  if(ml.length>1){ const ds=new Set(ml.map(m=>m.homeDist)); if(ds.size===1) return ml[0].plate; return raw; }
  // 2) mashinalar ro'yxati — xuddi shunday yagonalik himoyasi bilan
  const vk=Object.keys(DB.vehicles).filter(k=>ckey(k)===key&&/[A-Za-z]/.test(k));
  if(vk.length===1) return vk[0];
  if(vk.length>1){ const ds=new Set(vk.map(k=>(DB.vehicles[k]||{}).homeDist)); if(ds.size===1) return vk[0]; return raw; }
  // 3) GPS yozuvlari — yagona yoki barchasi bir tuman mashinasi bo'lsa
  const gp=[]; for(const date of Object.keys(DB.gps)) for(const r of DB.gps[date])
    if(ckey(r.plate)===key&&/[A-Za-z]/.test(r.plate)&&gp.indexOf(r.plate)<0) gp.push(r.plate);
  if(gp.length===1) return gp[0];
  if(gp.length>1){
    const ds=new Set(gp.map(x=>{const o=ownershipDists(x);return o.size===1?[...o][0]:'';}));
    if(ds.size===1&&[...ds][0]) return gp[0];
  }
  return raw; // topilmadi — qisqa holicha qoladi, lekin hisob-kitob ckey orqali baribir to'g'ri birlashadi
}
// Poligonning O'Z texnikasi (yuk ortgich, buldozer...) chiqindi TASHIB KELMAYDI — GPS ro'yxatida
// chiqsa ham qatnov deb hisoblanmasligi kerak, aks holda "daftarga yozilmagan" soxta kamomad chiqadi.
const POLIGON_TEXNIKA_RE=/погрузчик|бульдозер|экскаватор|трактор|каток|автогрейдер|pogruzchik|buldozer|ekskavator|traktor/i;
function dlev1(a,b){
  // ikki raqamlar qatori orasidagi farq 1 belgidan oshmasa true (1 ta xato yozilgan/almashgan/tushib qolgan raqam)
  a=String(a);b=String(b);
  if(a===b) return true;
  const la=a.length, lb=b.length;
  if(Math.abs(la-lb)>1) return false;
  if(la===lb){
    const diff=[];
    for(let i=0;i<la;i++) if(a[i]!==b[i]) diff.push(i);
    if(diff.length===1) return true;
    if(diff.length===2&&diff[1]===diff[0]+1&&a[diff[0]]===b[diff[1]]&&a[diff[1]]===b[diff[0]]) return true; // qo'shni raqamlar o'rin almashgan
    return false;
  }
  const s=la<lb?a:b, l=la<lb?b:a;
  let i=0,j=0,skip=0;
  while(i<s.length&&j<l.length){ if(s[i]===l[j]){i++;j++;} else {if(skip)return false;skip=1;j++;} }
  return true;
}
function autoReconcile(date){
  // Daftardagi qo'lda yozilgan raqamlarni o'sha kunning GPS ro'yxati (ishonchli manba) bilan
  // moslashtiradi. O'zbek davlat raqamlari OXIRGI 3 raqam + harflar bilan farqlanadi, daftarda
  // esa harflar ko'pincha yozilmaydi va qo'lyozmada bitta raqam adashadi ("597"->"587", "794"->"784").
  // Shuning uchun uch bosqichli, ENG ISHONCHLI kalitdan kuchsizroq kalitga qarab moslaymiz:
  //   1) HAYDOVCHI — agar daftardagi haydovchi GPSdagi biror mashinada aniq ko'rinsa, o'sha
  //      haydovchining mashinasini asos qilamiz (haydovchi + oxirgi 3 raqam eng kuchli dalil);
  //   2) OXIRGI 3 RAQAM aynan teng bo'lsa — to'g'ridan-to'g'ri o'sha mashina;
  //   3) OXIRGI 3 RAQAM 1 belgiga farq qilsa (qo'lyozma xatosi) va natija BIR MA'NOLI bo'lsa —
  //      xatoni tuzatib, to'liq davlat raqamiga o'tkazamiz.
  // Har bir bosqichda faqat GPSda haqiqatan bo'lgan mashinalarga tayaniladi — dastur o'zidan
  // raqam TO'QIB CHIQARMAYDI.
  const day=DB.journal[date]||{}; const gps=DB.gps[date]||[];
  if(!gps.length) return [];
  const jRows=[]; Object.values(day).forEach(list=>list.forEach(r=>{ if(!__ownShortRow(r,null,date)) jRows.push(r); }));
  if(!jRows.length) return [];

  // GPS mashinalari: oxirgi-3 kaliti -> to'liq raqam(lar)
  const gByS3={}, gPlates=new Set();
  gps.forEach(g=>{ const s=ser3(g.plate); const full=extractPlate(g.plate)||g.plate;
    if(/[A-Za-z]/.test(full)){ gByS3[s]=gByS3[s]||new Set(); gByS3[s].add(full); gPlates.add(full); }});

  // 1-bosqich: har bir haydovchi GPSda qaysi mashina(lar)da ko'ringanini aniqlaymiz (daftar+GPS
  // ni haydovchi orqali bog'lash uchun — lekin GPSda haydovchi bo'lmasligi mumkin, shuning uchun
  // haydovchi->mashina bog'lanishini DAFTARning o'zidan, aniq yozilgan (oxirgi-3 mos) qatorlaridan quramiz)
  const drvCars={};
  jRows.forEach(r=>{ const dk=driverKey(r.driver); if(!dk) return;
    const s=ser3(r.plate);
    if(gByS3[s]&&gByS3[s].size===1){ const full=[...gByS3[s]][0];
      drvCars[dk]=drvCars[dk]||new Set(); drvCars[dk].add(full); }});

  const dlevS=(a,b)=>a.length===b.length&&[...a].filter((c,i)=>c!==b[i]).length<=1;

  // GPSdagi har bir mashinaning KIRISH VAQTLARI (daqiqada) — vaqt bo'yicha aniqlash uchun
  const gTimes={}; gps.forEach(g=>{ const full=(extractPlate(g.plate)||g.plate).toUpperCase();
    const t=toMin(g.tin); if(t!=null){ gTimes[full]=gTimes[full]||[]; gTimes[full].push(t); }});

  function resolveRow(r){
    const cur=extractPlate(r.plate)||r.plate;
    if(/[A-Za-z]/.test(cur)&&gPlates.has(cur.toUpperCase())) return null; // allaqachon to'g'ri to'liq raqam
    const s=ser3(r.plate); const dk=driverKey(r.driver);
    // a) oxirgi-3 aynan mos (bir ma'noli)
    if(gByS3[s]&&gByS3[s].size===1) return [...gByS3[s]][0];
    // b) haydovchi mashinalari ichidan oxirgi-3 mos yoki 1 belgi farq
    if(dk&&drvCars[dk]){
      const cars=[...drvCars[dk]];
      const exact=cars.filter(c=>ser3(c)===s); if(exact.length===1) return exact[0];
      const near=cars.filter(c=>dlevS(ser3(c),s)); if(near.length===1) return near[0];
    }
    // c) oxirgi-3 1 belgiga farq qiladigan nomzodlar (masalan "587" -> 597 yoki 581)
    const nearS=Object.keys(gByS3).filter(gs=>dlevS(gs,s));
    const nearCars=[]; nearS.forEach(gs=>gByS3[gs].forEach(c=>nearCars.push(c)));
    if(nearCars.length===1) return nearCars[0];
    // d) bir nechta nomzod bo'lsa — daftar VAQTI bilan GPS kirish vaqtini solishtirib hal qilamiz
    const jt=toMin(r.time);
    if(jt!=null && nearCars.length>1){
      let best=null,bd=1e9;
      nearCars.forEach(c=>{ (gTimes[c.toUpperCase()]||[]).forEach(t=>{ const d=Math.abs(t-jt); if(d<bd){bd=d;best=c;} }); });
      if(best && bd<=40) return best; // 40 daqiqa ichida eng yaqin GPS kirishi — o'sha mashina
    }
    return null;
  }

  // moslashda GPS "sig'imi"dan oshib ketmaslik uchun: har mashina uchun bo'sh (daftarda hali
  // yozilmagan) qatnovlar sonini hisoblab boramiz
  const jByFull={}; jRows.forEach(r=>{const f=extractPlate(r.plate)||r.plate; if(/[A-Za-z]/.test(f)){const k=f.toUpperCase(); jByFull[k]=(jByFull[k]||0)+1;}});
  const gByFull={}; gps.forEach(g=>{const f=(extractPlate(g.plate)||g.plate).toUpperCase(); gByFull[f]=(gByFull[f]||0)+1;});
  const cap={}; Object.keys(gByFull).forEach(k=>{cap[k]=gByFull[k]-(jByFull[k]||0);});

  const fixes=[];
  // 1-o'tish: ishonchli (bir ma'noli) mosliklar — haydovchi/aynan-3/vaqt bo'yicha
  jRows.forEach(r=>{
    const target=resolveRow(r); if(!target) return;
    const tk=target.toUpperCase();
    if((cap[tk]||0)<=0) return;              // bu mashinada bo'sh qatnov qolmagan — tegmaymiz
    const old=r.plate;
    if(String(old).toUpperCase()===tk) return;
    r.plate=target; cap[tk]--;
    if(!/[A-Za-z]/.test(String(old))){
      Object.keys(DB.vehicles).forEach(vk=>{ if(!/[A-Za-z]/.test(vk)&&ckey(vk)===ckey(old)&&!(DB.vehicles[vk]&&DB.vehicles[vk].manual)){
        const o=DB.vehicles[vk]; delete DB.vehicles[vk]; regVehicle(target,o.driver||'',o.m3||7); }});
    }
    regVehicle(target,r.driver||'',r.m3||7);
    fixes.push(`${old} → ${target}${r.driver?` (${r.driver})`:''}`);
  });
  // 2-o'tish: qolgan noaniq yozuvlar (haydovchi ham, vaqt ham yo'q). Oxirgi-3 raqami 1 belgiga
  // farq qiladigan va HALI BO'SH qatnovi bor mashinaga biriktiramiz. Bir nechta nomzod bo'lsa,
  // BO'SH QATNOVI ENG KO'P mashinaga beramiz (masalan "587": 597 da 2 ta bo'sh, 581 da 1 ta ->
  // 597 tanlanadi). Chunki har GPS qatnovi daftarda aks etishi kerak, ko'proq bo'sh qolgani —
  // ko'proq yozuv kutayotgani. Faqat aynan-3 mos yozuv borligi ustun turadi.
  const remaining=jRows.filter(r=>{ const cur=extractPlate(r.plate)||r.plate;
    return !(/[A-Za-z]/.test(cur)&&gPlates.has(cur.toUpperCase())); });
  let guard=0;
  while(guard++<200){
    let bestRow=null,bestCar=null,bestScore=-1;
    remaining.forEach(r=>{
      if(r.__done) return;
      const s=ser3(r.plate);
      Object.keys(gByS3).forEach(gs=>{ if(!dlevS(gs,s)) return;
        gByS3[gs].forEach(c=>{ const tk=c.toUpperCase(); const cp=cap[tk]||0; if(cp<=0) return;
          // ball: aynan-3 mos (+100) + qolgan bo'sh qatnov soni
          let score=cp + (gs===s?100:0);
          if(score>bestScore){bestScore=score;bestRow=r;bestCar=c;}
        });
      });
    });
    if(!bestRow) break;
    const tk=bestCar.toUpperCase(); const old=bestRow.plate; bestRow.__done=1;
    if(String(old).toUpperCase()!==tk && (cap[tk]||0)>0){
      bestRow.plate=bestCar; cap[tk]--;
      if(!/[A-Za-z]/.test(String(old))){
        Object.keys(DB.vehicles).forEach(vk=>{ if(!/[A-Za-z]/.test(vk)&&ckey(vk)===ckey(old)&&!(DB.vehicles[vk]&&DB.vehicles[vk].manual)){
          const o=DB.vehicles[vk]; delete DB.vehicles[vk]; regVehicle(bestCar,o.driver||'',o.m3||7); }});
      }
      regVehicle(bestCar,bestRow.driver||'',bestRow.m3||7);
      fixes.push(`${old} → ${bestCar}`);
    }
  }
  jRows.forEach(r=>{ delete r.__done; });
  return fixes;
}
// TASHRIFLAR NAZORATI (visits) bo'limidagi kabi — daftar yozuvini ham GPS'dagi GEOZONA orqali
// AVTOMATIK to'g'ri tumanga aniqlaydi/ko'chiradi. Foydalanuvchi rasm/AI orqali daftarga yozuv
// qo'shganda odatda faqat bitta tumanni (ochiq tab) tanlaydi — agar o'sha kun uchun GPS (geozona)
// ma'lumoti bo'lsa, bu yerda mashina raqami orqali moslab, YOZUVNI geozona ko'rsatgan HAQIQIY
// tumanga ko'chiramiz (distForGeo — xuddi GPS bo'limi va Tashriflar nazoratida ishlatiladigan
// funksiya). Agar bitta mashina bir necha marta turli geozonalarda ko'ringan bo'lsa — daftardagi
// vaqt bilan eng yaqin GPS kirish vaqti solishtiriladi; vaqt bo'lmasa va geozonalar bir xil
// tumanga tushsa (ko'pchilik holat) — o'sha tuman olinadi, aks holda tegilmaydi (xato ehtimoli bor).
function daftarAutoAssignByGeo(date){
  const gps=DB.gps[date]||[]; if(!gps.length) return [];
  const day=DB.journal[date]; if(!day) return [];
  // TUZATISH: ilgari faqat OXIRGI 3 RAQAM (ckey) bo'yicha moslashtirilardi — agar reestrda
  // bir xil raqamli, lekin HARFLARI BOSHQA ikkita mashina bo'lsa (masalan "60 362 OAA" va
  // farazan "60 362 XYZ"), ularning GPS izlari bitta guruhga aralashib, noto'g'ri mashinaning
  // yo'li asosida yozuv xato tumanga ko'chirilib qolishi mumkin edi. Endi: agar daftar
  // qatorida TO'LIQ (harfli) davlat raqami bo'lsa — FAQAT o'sha aniq mashinaning (to'liq
  // raqami ayni mos keladigan) GPS izlariga qaraladi. Faqat hali harfsiz/qisqa yozilgan
  // qatorlar uchun (masalan rasm/AI orqali "362" deb o'qilgan, hali aniqlanmagan) — oxirgi-3
  // raqam bo'yicha taxminiy moslashtirish ishlatiladi.
  const gByFull={}, gByCore={}, gByTail={};
  gps.forEach(g=>{
    const distId=distForGeo(g.geozone); if(!distId) return;
    const entry={tinMin:toMin(g.tin),distId};
    const full=extractPlate(g.plate)||g.plate||'';
    if(/[A-Za-z]/.test(full)){
      const nk=normPlate(full);
      (gByFull[nk]=gByFull[nk]||[]).push(entry);
      const tk=plateTailKey(full);              // viloyat kodisiz yozilgan GPS yozuvlari uchun
      if(tk) (gByTail[tk]=gByTail[tk]||[]).push(entry);
    }
    const k=ckey(g.plate);
    (gByCore[k]=gByCore[k]||[]).push(entry);
  });
  if(!Object.keys(gByFull).length && !Object.keys(gByCore).length) return [];
  const activeIds=new Set(activeDistricts().map(d=>d.id));
  const moves=[];
  Object.keys(day).forEach(distId=>{
    const list=day[distId]||[];
    for(let i=list.length-1;i>=0;i--){
      const r=list[i];
      const rowHasLetters=/[A-Za-z]/.test(String(r.plate||''));
      // MUHIM TUZATISH: harfsiz/qisqa yozilgan qatorlar endi ckey (faqat raqam) bo'yicha
      // BOSHQA tumanga AVTOMATIK ko'chirilmaydi. Sabab: turli tumanlarda bir xil RAQAMLI,
      // lekin HARFI boshqa mashinalar bor (masalan "60 024 HBA" va "60 024 LBA") — ckey
      // ikkalasini ham bitta deb hisoblagani uchun bitta tumanning yozuvi boshqa tumanga
      // "to'g'irlanib" ko'chib ketardi. Endi FAQAT to'liq (harfli) davlat raqami aniq mos
      // kelgandagina avtomatik ko'chiriladi.
      let cands=rowHasLetters?(gByFull[normPlate(r.plate)]||[]):[];
      if(rowHasLetters && !cands.length){
        const tk=plateTailKey(r.plate);          // "60 332 XBA" <-> GPS'dagi "332 XBA"
        if(tk) cands=gByTail[tk]||[];
      }
      if(!cands.length) continue;
      let target=null;
      const uniqDists=[...new Set(cands.map(c=>c.distId))];
      if(uniqDists.length===1){
        target=uniqDists[0];
      }else{
        const jt=toMin(r.time);
        if(jt!=null){
          let best=null,bd=1e9;
          cands.forEach(c=>{ if(c.tinMin!=null){ const d=Math.abs(c.tinMin-jt); if(d<bd){bd=d;best=c;} } });
          if(best&&bd<=60) target=best.distId;
        }
      }
      if(target && target!==distId && activeIds.has(target)){
        list.splice(i,1);
        day[target]=day[target]||[];
        day[target].push(r);
        moves.push(`${r.plate}: ${distName(distId)} → ${distName(target)}`);
      }
    }
  });
  return moves;
}
/* ============================================================================
   DUBLIKAT MASHINALARNI TOZALASH
   ----------------------------------------------------------------------------
   Rasm/AI orqali yoki GPS'dan qayta-qayta yuklanganda daftarga AYNAN bir xil
   mashina bir necha marta qo'shilib qolishi mumkin (masalan "60 029 HBA" 4 marta).
   Bu funksiya shunday ortiqcha qatorlarni olib tashlaydi:
     1-QOIDA (har doim): raqam + haydovchi + m³ + vaqt AYNAN bir xil bo'lgan
        qatorlardan faqat BITTASI qoladi — bu chindan ham takroran kiritilgan yozuv.
     2-QOIDA (GPS bor bo'lsa): mashina shu kuni shu tumanda GPS bo'yicha N marta
        poligonga kirgan bo'lsa, daftarda esa N tadan KO'P qator bo'lsa — ortiqchasi
        olib tashlanadi. GPS'da umuman ko'rinmagan mashinaga TEGILMAYDI.
   Hech qachon har xil VAQTdagi haqiqiy qatnovlar birlashtirilmaydi.
   ========================================================================== */
function __dupRowSig(r){
  return normPlate(extractPlate(r&&r.plate)||(r&&r.plate)||'')+'|'+
         driverKey(r&&r.driver)+'|'+(+(r&&r.m3)||0)+'|'+String((r&&r.time)||'').trim();
}
function __dupVehKey(p){
  return plateTailKey(p)||normPlate(extractPlate(p)||p||'')||ckey(p)||'';
}
const __manualRows=new WeakSet(); // shu seansda qo'lda qo'shilgan qatorlar avtomatik dublikat deb o'chirilmaydi
function dedupeDaftarDate(date,useGps,dryRun,auto){
  const day=DB.journal[date]; if(!day) return [];
  const removed=[];
  // GPS bo'yicha haqiqiy kirishlar soni (tuman + mashina)
  const gpsCnt={}; let hasGps=false;
  if(useGps){
    (DB.gps[date]||[]).forEach(g=>{
      const dId=distForGeo(g.geozone); if(!dId) return;
      const k=__dupVehKey(g.plate); if(!k) return;
      hasGps=true;
      const kk=dId+'||'+k;
      gpsCnt[kk]=(gpsCnt[kk]||0)+1;
    });
  }
  Object.keys(day).forEach(distId=>{
    const list=day[distId]; if(!Array.isArray(list)||list.length<2) return;
    // --- 1-QOIDA: aynan bir xil qatorlar ---
    // MUHIM TUZATISH: agar qatorda VAQT ham, HAYDOVCHI ham yozilmagan bo'lsa (ikkalasi ham
    // bo'sh), signatura faqat "raqam+m3" ga tushib qoladi — bu holda ikkita HAQIQATDA BOSHQA
    // qatnov (masalan bir moshina bir kunda 2-3 marta qatnagan, lekin vaqti/haydovchisi qo'lda
    // yozilmagan) bir xil "duplikat" deb noto'g'ri aniqlanib, avtomatik o'chirilib qolar edi —
    // aynan foydalanuvchi qo'lda kiritgan yozuvlar shu tufayl yo'qolayotgan edi. Endi: signatura
    // ANIQLASHTIRUVCHI ma'lumot (vaqt yoki haydovchi)ga ega bo'lgandagina duplikat deb hisoblanadi.
    const seen=new Set(), drop=[];
    for(let i=0;i<list.length;i++){
      const r=list[i];
      const hasTime=!!String((r&&r.time)||'').trim();
      // AVTOMATIK rejimda faqat VAQTI yozilgan aynan bir xil qatorlar dublikat deb olinadi:
      // bir mashina bir kunda bir xil haydovchi va m³ bilan bir necha marta qatnashi mumkin (haqiqiy qatnovlar).
      if(auto){ if(!hasTime || __manualRows.has(r)) continue; }
      const hasDistinguisher=hasTime || !!driverKey(r&&r.driver);
      if(!hasDistinguisher) continue; // vaqti ham, haydovchisi ham yo'q — tegilmaydi, xavfsizroq
      const sig=__dupRowSig(r);
      if(seen.has(sig)) drop.push(i); else seen.add(sig);
    }
    for(let j=drop.length-1;j>=0;j--){
      removed.push((list[drop[j]].plate||'—')+' ('+distName(distId)+')');
      if(!dryRun) list.splice(drop[j],1);
    }
    if(dryRun && drop.length){ /* dryRun'da ro'yxat o'zgarmaydi — 2-qoida taxminiy */ }
    // --- 2-QOIDA: GPS soniga qarab ortiqchasini kesish ---
    if(!hasGps) return;
    const groups={};
    list.forEach((r,i)=>{ const k=__dupVehKey(r.plate); if(!k) return; (groups[k]=groups[k]||[]).push(i); });
    const drop2=[];
    Object.keys(groups).forEach(k=>{
      const idxs=groups[k], allowed=gpsCnt[distId+'||'+k]||0;
      if(allowed>0 && idxs.length>allowed){
        // eng oxirgi (keyin qo'shilgan) qatorlar olib tashlanadi
        for(let t=allowed;t<idxs.length;t++) drop2.push(idxs[t]);
      }
    });
    drop2.sort((a,b)=>a-b);
    for(let j=drop2.length-1;j>=0;j--){
      removed.push((list[drop2[j]].plate||'—')+' ('+distName(distId)+')');
      if(!dryRun) list.splice(drop2[j],1);
    }
  });
  return removed;
}
function cleanDuplicates(){
  const date=CUR.date;
  const backup=JSON.stringify(DB.journal[date]===undefined?null:DB.journal[date]);
  snap('dublikat mashinalarni tozalash','day');
  const removed=dedupeDaftarDate(date,true,false);
  if(!removed.length){ UNDO.pop(); updUndo(); toast('jMsg','✅ Dublikat mashina topilmadi — daftar toza.','info'); return; }
  const list=removed.slice(0,25).join('\n')+(removed.length>25?'\n…va yana '+(removed.length-25)+' ta':'');
  if(!confirm('🧹 '+removed.length+' ta qator o\'chiriladi:\n\n'+list+'\n\nBular: aynan bir xil (vaqt/haydovchi bilan) takror yozuvlar yoki GPSdagi kirishlar sonidan ORTIQ qatorlar.\nDavom etilsinmi? (keyin «Ortga qaytarish» bilan tiklash mumkin)')){
    UNDO.pop(); updUndo();
    const b=JSON.parse(backup); if(b===null) delete DB.journal[date]; else DB.journal[date]=b;
    try{ clearGeoCache(); }catch(e){}
    toast('jMsg','↩️ Bekor qilindi — hech narsa o\'chirilmadi.','info'); return;
  }
  dirty(); renderAll();
  toast('jMsg',`🧹 ${removed.length} ta dublikat qator o'chirildi: ${removed.slice(0,8).join(' · ')}${removed.length>8?` …va yana ${removed.length-8} ta`:''}. Kerak bo'lsa «Ortga qaytarish» tugmasi bilan tiklang.`,'ok');
}
function runReconcile(silent,allowDedupe){
  const date=CUR.date;
  const backup=silent?null:JSON.stringify(DB.journal[date]===undefined?null:DB.journal[date]);
  snap('avto-moslash','day');
  const rf=reestrFixDate(date);                   // avval rasmiy reestr bo'yicha (GPS bo'lmasa ham ishlaydi)
  const fixes=rf.concat(autoReconcile(date));     // so'ng GPS bo'yicha aniqlik
  // Tumanga ko'chirish FAQAT foydalanuvchi tugmani bosganda (silent=false) — avtomatik rejimda kiritilgan qatorlar joyidan qo'zg'atilmaydi
  const moves=silent?[]:daftarAutoAssignByGeo(date);
  // Takroriy qatorlar faqat rasm/matn yuklangandan keyin (allowDedupe) va faqat VAQTI bor aynan bir xil qatorlar uchun olinadi
  const dups=allowDedupe?dedupeDaftarDate(date,false,false,true):[];
  const total=fixes.length+moves.length+dups.length;
  if(!total){ UNDO.pop(); updUndo(); if(!silent) toast('jMsg','Barcha yozuvlar allaqachon mos — qolgan tafovutlar haqiqiy (GPSda bor, daftarda yo\'q yoki aksincha).','info'); return 0; }
  const msg=[];
  if(fixes.length) msg.push(`🪄 ${fixes.length} ta daftar yozuvi to'liq davlat raqamiga to'g'rilandi: ${fixes.slice(0,6).join(' · ')}${fixes.length>6?` …va yana ${fixes.length-6} ta`:''}`);
  if(moves.length) msg.push(`📍 ${moves.length} ta yozuv GPS geozonasi bo'yicha to'g'ri tumanga ko'chirildi: ${moves.slice(0,6).join(' · ')}${moves.length>6?` …va yana ${moves.length-6} ta`:''}`);
  if(dups.length) msg.push(`🧹 ${dups.length} ta takroriy (dublikat) qator olib tashlandi: ${dups.slice(0,6).join(' · ')}${dups.length>6?` …va yana ${dups.length-6} ta`:''}`);
  if(!silent && !confirm('Avto-moslash quyidagilarni o\'zgartiradi:\n\n'+msg.join('\n')+'\n\nQo\'llansinmi? (keyin «Ortga qaytarish» mumkin)')){
    UNDO.pop(); updUndo();
    const b=JSON.parse(backup); if(b===null) delete DB.journal[date]; else DB.journal[date]=b;
    try{ clearGeoCache(); }catch(e){} try{ __mchjIndex=null; }catch(e){}
    toast('jMsg','↩️ Bekor qilindi — hech narsa o\'zgartirilmadi.','info'); return 0;
  }
  dirty(); renderAll();
  toast('jMsg',msg.join(' · '),'ok');
  return total;
}
// TEZLIK: "HH:MM[:SS]" -> daqiqalar; regex'siz, belgilar bo'yicha (million marta chaqirilishi mumkin)
function toMin(t){
  if(!t) return null;
  if(typeof t!=='string') t=String(t);
  const c0=t.charCodeAt(0); if(!(c0>=48&&c0<=57)) return null;
  let h=c0-48, i=1;
  const c1=t.charCodeAt(1); if(c1>=48&&c1<=57){ h=h*10+(c1-48); i=2; }
  if(t.charCodeAt(i)!==58) return null;
  const m1=t.charCodeAt(i+1), m2=t.charCodeAt(i+2);
  if(!(m1>=48&&m1<=57)||!(m2>=48&&m2<=57)) return null;
  return h*60+(m1-48)*10+(m2-48);
}
let __mergedGpsCache=null; // { key, value } — bitta render bosqichi davomida qayta ishlatiladi
const __gzLow=new Map(); // geozona matni -> kichik harfli, tozalangan shakl
const __mgcMap=new Map(); // TEZLIK: ko'p kunlik kesh (Tahlil/Jamlanma har bir kunni qayta hisoblamasin); __mergedGpsCache=null qilinsa tozalanadi
/*__NOMERGE__*/
function noMergeSet(){const a=(DB.meta&&DB.meta.noMergeDists!==undefined)?DB.meta.noMergeDists:['jalaquduq'];return new Set(Array.isArray(a)?a:[]);}
function nmSig(){return Array.from(noMergeSet()).sort().join(',');}
window.noMergeSet=noMergeSet;window.nmSig=nmSig;
/* v8 TEZLIK: kunlik GPS ro'yxatining izi (raqam, vaqt, geozona) — kun o'zgarmagan bo'lsa birlashtirish qayta qilinmaydi */
function __gpsFp(a){let h=a.length|0;for(let i=0;i<a.length;i++){const r=a[i];if(!r){h=(h*31+7)|0;continue;}const s=String(r.plate||'')+'\u0001'+String(r.tin||'')+'\u0001'+String(r.tout||'')+'\u0001'+String(r.geozone||'');for(let j=0;j<s.length;j++)h=(h*31+s.charCodeAt(j))|0;}return h;}
let __geoSigC={rev:-1,v:''};
function __geoSig(){const rv=window.__dbRev||0;if(__geoSigC.rev===rv)return __geoSigC.v;let s='';try{s=JSON.stringify(DB.meta.geoMap||{})+JSON.stringify(DB.districts||[]);}catch(e){s=String(Math.random());}let h=s.length|0;for(let j=0;j<s.length;j++)h=(h*31+s.charCodeAt(j))|0;__geoSigC={rev:rv,v:String(h)};return __geoSigC.v;}
function mergedGpsForDay(date){
  // GPS signalining jitter/shovqini tufayli bitta haqiqiy tashrif bir necha marta qisqa
  // kirish-chiqish sifatida qayd bo'lib qolishi mumkin. Shu funksiya bir xil mashina + bir xil
  // geozonada, sozlamalardagi "GPS birlashtirish oralig'i" (daqiqa) dan kamroq tanaffus bilan
  // ketma-ket kelgan yozuvlarni BITTA qatnov deb birlashtiradi. Xom yozuvlar o'zgarishsiz qoladi —
  // bu faqat HISOBLASHDA (Solishtirish/Jamlanma/Mashinalar) ishlatiladigan yig'ma ro'yxat.
  const raw=(DB.gps[date]||[]);
  const gapMin = (DB.meta.gpsMergeGap!=null && DB.meta.gpsMergeGap>=0) ? DB.meta.gpsMergeGap : 15;
  // TEZLIK: bitta render bosqichida (masalan Solishtirish bo'limi) shu funksiya bir necha marta
  // bir xil sana uchun chaqiriladi — natija renderAll() boshida tozalanadigan keshda saqlanadi,
  // shu bilan har safar butun kunlik GPS ro'yxatini qayta guruhlash/saralash oldi olinadi.
  const __nm=noMergeSet(), __key=date+'|'+gapMin+'|'+nmSig();
  const __fp=__gpsFp(raw)+'|'+__geoSig();
  const __mhit=__mgcMap.get(__key); if(__mhit&&__mhit.fp===__fp){ __mergedGpsCache={key:__key, value:__mhit.v}; return __mhit.v; }
  const groups={}; let __uid=0; const __vg=vgKeyer(raw.map(r=>r&&r.plate));
  raw.forEach(r=>{
    let gz=__gzLow.get(r.geozone); if(gz===undefined){ gz=String(r.geozone||'').toLowerCase().trim(); if(__gzLow.size>5000)__gzLow.clear(); __gzLow.set(r.geozone,gz); }
    const dz=distForGeo(r.geozone);
    const k=(dz&&__nm.has(dz))?('\u0001'+(__uid++)):(__vg(r.plate)+'|'+(dz||gz));
    (groups[k]=groups[k]||[]).push(r);
  });
  const merged=[];
  Object.values(groups).forEach(list=>{
    // TEZLIK: har bir yozuvning vaqti (daqiqada) saralashdan OLDIN bir marta hisoblanadi
    const dec=list.map(r=>({r:r,m:toMin(r.tin)}));
    dec.sort((x,y)=>(x.m??0)-(y.m??0));
    let cur=null, curEnd=null;
    dec.forEach(({r,m:tinMin})=>{
      if(cur){
        if(tinMin!=null && curEnd!=null && (tinMin-curEnd)<=gapMin && (tinMin-curEnd)>=-gapMin){
          if(r.tout && (!cur.tout || (toMin(r.tout)??0)>(toMin(cur.tout)??0))){ cur.tout=r.tout; curEnd=toMin(cur.tout); }
          cur._n=(cur._n||1)+1;
          return;
        }
      }
      if(cur) merged.push(cur);
      cur={plate:r.plate,tin:r.tin,tout:r.tout,geozone:r.geozone,_n:1};
      curEnd=cur.tout?toMin(cur.tout):toMin(cur.tin);
    });
    if(cur) merged.push(cur);
  });
  __mergedGpsCache={key:__key, value:merged};
  if(__mgcMap.size>900) __mgcMap.clear();
  __mgcMap.set(__key,{fp:__fp,v:merged});
  return merged;
}
function gpsMergeGroups(date){
  // mergedGpsForDay bilan AYNAN bir xil qoida bo'yicha ishlaydi, lekin har bir yakuniy
  // qatnovga qaysi XOM (original) yozuvlar kirganini array qilib qaytaradi.
  // Natija: [[xomYozuv1, xomYozuv2, ...], [xomYozuv3], ...] — GPS jadvalida har bir
  // qatorga "bu N ta signaldan biri" degan belgini chizish uchun ishlatiladi.
  const raw=(DB.gps[date]||[]);
  const gapMin = (DB.meta.gpsMergeGap!=null && DB.meta.gpsMergeGap>=0) ? DB.meta.gpsMergeGap : 15;
  const groups={}; const __nm=noMergeSet(); let __uid=0; const __vg=vgKeyer(raw.map(r=>r&&r.plate));
  raw.forEach(r=>{
    const dz=distForGeo(r.geozone);
    const k=(dz&&__nm.has(dz))?('\u0001'+(__uid++)):(__vg(r.plate)+'|'+(dz||String(r.geozone||'').toLowerCase().trim()));
    (groups[k]=groups[k]||[]).push(r);
  });
  const result=[];
  Object.values(groups).forEach(list=>{
    const sorted=list.slice().sort((a,b)=>(toMin(a.tin)??0)-(toMin(b.tin)??0));
    let cur=null, curEnd=null;
    sorted.forEach(r=>{
      const tinMin=toMin(r.tin);
      if(cur){
        if(tinMin!=null && curEnd!=null && (tinMin-curEnd)<=gapMin && (tinMin-curEnd)>=-gapMin){
          cur.push(r);
          const rEnd = r.tout? toMin(r.tout) : toMin(r.tin);
          if(rEnd!=null && rEnd>curEnd) curEnd=rEnd;
          return;
        }
        result.push(cur);
      }
      cur=[r]; curEnd = r.tout? toMin(r.tout) : toMin(r.tin);
    });
    if(cur) result.push(cur);
  });
  return result;
}
function parseDT(v){ // -> {date:'YYYY-MM-DD', time:'HH:MM:SS'}
  if(v==null||v==='') return null;
  const t2=(h,m,sec)=>('0'+h).slice(-2)+':'+('0'+m).slice(-2)+':'+('0'+(sec||0)).slice(-2);
  if(v instanceof Date && !isNaN(v)) return {date:v.toISOString().slice(0,10), time:t2(v.getHours(),v.getMinutes(),v.getSeconds())};
  let s=String(v).trim();
  let m=s.match(/(\d{4})-(\d{2})-(\d{2})[ T](\d{1,2}):(\d{2})(?::(\d{2}))?/);
  if(m) return {date:`${m[1]}-${m[2]}-${m[3]}`, time:t2(m[4],m[5],m[6])};
  m=s.match(/(\d{1,2})[.\/](\d{1,2})[.\/](\d{4})\s+(\d{1,2}):(\d{2})(?::(\d{2}))?/);
  if(m) return {date:`${m[3]}-${('0'+m[2]).slice(-2)}-${('0'+m[1]).slice(-2)}`, time:t2(m[4],m[5],m[6])};
  m=s.match(/(\d{4})-(\d{2})-(\d{2})/);
  if(m) return {date:m[0], time:''};
  const n=parseFloat(s);
  if(!isNaN(n)&&n>40000){const d=new Date(Math.round((n-25569)*86400*1000));return {date:d.toISOString().slice(0,10),time:t2(d.getUTCHours(),d.getUTCMinutes(),d.getUTCSeconds())};}
  return null;
}
function toast(id,text,cls){const el=$(id);el.textContent=text;el.className='msg show '+cls;setTimeout(()=>el.className='msg',6000);}
/* Zamonaviy ko'rinish: KPI (asosiy son) qiymatlari o'zgarganda 0 dan emas, joriy holatdan
   nishonga tomon "aylanib" o'zgaradi — raqamlar statik emas, jonli ko'rinadi. */
const __debounceTimers={};
function debouncedRender(fnName){
  // TEZLIK: kun/oy/yil maydonlaridan iborat sana tanlagichi (<input type="date">) bitta sana
  // tanlanganda HAR BIR bo'lak (kun, keyin oy, keyin yil) uchun ALOHIDA-ALOHIDA "onchange"
  // hodisasini chiqarishi mumkin — bu esa butun oy/davr bo'yicha OG'IR hisobotni (Oylik svod,
  // GPS tahlili, Aniq svertka va h.k.) bir sana tanlashda 2-3 MARTA qayta hisoblab chiqarardi.
  // Endi bunday chaqiriqlar 220ms ichida BITTA hisoblashga birlashtiriladi — foydalanuvchi
  // sanani tanlab bo'lgach, natija faqat BIR MARTA va tezroq chiqadi.
  clearTimeout(__debounceTimers[fnName]);
  __debounceTimers[fnName]=setTimeout(()=>{ if(typeof window[fnName]==='function') window[fnName](); }, 220);
}
function animateKpiNumbers(){ /* jiddiy uslub: raqamlar animatsiyasiz, zumda */ }
function jDay(){DB.journal[CUR.date]=DB.journal[CUR.date]||{};return DB.journal[CUR.date];}
function jList(dist){const d=jDay();d[dist]=d[dist]||[];return d[dist];}
function gDay(){DB.gps[CUR.date]=DB.gps[CUR.date]||[];return DB.gps[CUR.date];}
// TUZATISH (v7.0): sana avtomatik almashtirilishidan oldin shu kunda allaqachon ma'lumot
// bor-yo'qligini tekshirish uchun — bo'lsa, sana o'zgartirilmaydi (aks holda o'sha ma'lumot
// ko'rinishdan chiqib, "yo'qoldi" degan xato taassurot qoldiradi).
function dayHasJournal(date){
  const day=DB.journal[date]; if(!day) return false;
  return Object.values(day).some(l=>l&&l.length);
}
function dayHasGps(date){ const l=DB.gps[date]; return !!(l&&l.length); }
function exDay(){DB.extra[CUR.date]=DB.extra[CUR.date]||{};return DB.extra[CUR.date];}
function exRow(distId){const day=exDay();day[distId]=day[distId]||{duk:{cnt:0,m3:0},dxshx:{cnt:0,m3:0},obod:{cnt:0,m3:0},samo:{cnt:0,m3:0}};day[distId].dxshx=day[distId].dxshx||{cnt:0,m3:0};return day[distId];}
function setExtra(distId,cat,field,val){
  const r=exRow(distId); r[cat][field]=+val||0; dirty(); renderReport();
}

/* ==================== TABS ==================== */
// TEZKOR REJIM: bo'lim almashtirilganda ENDI faqat o'sha bo'limning o'zi chiziladi —
// boshqa 11 ta og'ir bo'lim (daftar, GPS, tahlil, cross, mashinalar...) tegilmaydi.
// Bu ikki narsani beradi: 1) MAKSIMAL TEZLIK — faqat kerakli jadval hisoblanadi;
// 2) ISHONCHLILIK — agar boshqa bir bo'limda xatolik bo'lsa ham (masalan reestr/mashinalar),
// u endi "Tashriflar hisoboti"ni ochilishiga TO'SIQ bo'lolmaydi (har biri o'z try/catch ichida).
function renderTabFast(tabKey){
  const jobs={
    // TEZLIK: renderDayList() endi bu yerda emas — chunki uni renderAll() (sana almashganda)
    // VA tab bosilganda alohida, MUHIM: FAQAT BIR MARTA chaqiradi. Ilgari renderAll() ChAQIRGANDAN
    // KEYIN yana shu yerda IKKINCHI MARTA chaqirilardi — ya'ni har bir sana almashtirishda BUTUN
    // daftar+GPS bazasi (minglab yozuv) ikki marta qaytadan sanalardi. Endi bitta marta yetarli.
    daftar:()=>{renderDaftar();},
    gps:()=>{renderGps();},
    tahlil:()=>{renderTahlil();},
    solishtirish:()=>{renderSol();},
    cross:()=>{renderCross();},
    jamlanma:()=>{renderExtraTbl();renderReport();},
    oyliksvod:()=>{renderOylikSvod();},
    mashinalar:()=>{renderVeh();renderMasterList();},
    sozlamalar:()=>{renderSoz();renderExtraTbl();},
    davrhisobot:()=>{renderDavr();},
    umumjurnal:()=>{renderUmumJurnal();},
    // Tashriflar hisoboti — faqat shu bo'lim uchun kerakli GPS-larni ochish funksiyasi.
    lokatsiya:()=>{ if(window.__pgLocRender) window.__pgLocRender(); },
    xodim:()=>{ if(window.__pgStaffRender) window.__pgStaffRender(); },
    oylik:()=>{ if(window.__pgOlRender) window.__pgOlRender(); },
    texnika:()=>{ if(window.__pgTexRender) window.__pgTexRender(); },
    hisobot:()=>{ if(window.__pgRpRender) window.__pgRpRender(); },
    tashrif:()=>{ if($('vrDist')) renderVisitReport(); }
  };
  const job=jobs[tabKey];
  if(!job) return;
  try{ job(); }
  catch(e){ console.error(`Bo'lim chizishda xatosi (${tabKey}):`,e); }
}
function renderAll(){
  // MUHIM TUZATISH: avval shu funksiya BARCHA 12 ta bo'limni har safar qayta chizardi —
  // bu og'ir edi. Keyin "renderTabFast" bilan almashtirilgan, lekin dasturning ko'p joyida
  // ("qatnov qo'shish", "o'chirish", "saqlash" va h.k. dan keyin) hali ham eski renderAll()
  // chaqirilar edi — funksiya esa hech qayerda ANIQLANMAGAN edi. Natija: har safar shu
  // amallardan biri bajarilganda brauzer konsolida "renderAll is not defined" xatosi chiqib,
  // TUGMA HECH NARSA QILMAGANDEK ko'rinardi (go'yo dastur "qotib qolgan"). Bu yerda renderAll
  // shunchaki hozir ochiq turgan bo'limni (faqat o'shani, TEZKOR usulda) qayta chizadi — bu
  // ilgarigi tezlik optimizatsiyasini SAQLAB qoladi va shu bilan birga barcha tugmalarni
  // yana ishlaydigan qiladi.
  try{ renderDayList(); }catch(e){}
  const activeTab=document.querySelector('.tab.active');
  const tabKey=activeTab?activeTab.dataset.t:'daftar';
  renderTabFast(tabKey);
}
document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>{
  document.querySelectorAll('.tab').forEach(x=>x.classList.remove('active'));
  t.classList.add('active');
  document.querySelectorAll('.panel').forEach(p=>p.classList.remove('active'));
  const map={yangilik:'p-yangilik',daftar:'p-daftar',gps:'p-gps',tahlil:'p-tahlil',solishtirish:'p-sol',cross:'p-cross',jamlanma:'p-jamlanma',oyliksvod:'p-oyliksvod',mashinalar:'p-mash',maydon:'p-maydon',dash:'p-dash',sozlamalar:'p-soz',davrhisobot:'p-davr',umumjurnal:'p-umum',tashrif:'p-tashrif',texnika:'p-texnika',hisobot:'p-hisobot',oylik:'p-oylik',lokatsiya:'p-lokatsiya',xodim:'p-xodim',wialon:'p-wialon'};
  $(map[t.dataset.t]).classList.add('active');
  try{ renderDayList(); }catch(e){}
  renderTabFast(t.dataset.t);
});
// Sana kiritishda tasodifiy xato (masalan yilni "2026" o'rniga "2006" deb yozib qo'yish) — bunday
// sanalar hisobotda kulgili natija berardi ("2006 yil 30-yanvar"). Shu sabab: 1) sana maydoniga
// oqilona chegara (min/max) qo'yildi, 2) har safar sana o'zgarganda oqilonalik tekshiriladi.
const DATE_MIN_YEAR=Math.min(2025,+TODAY.slice(0,4)-2), DATE_MAX_YEAR=(+TODAY.slice(0,4)+1);
const DATE_MIN=DATE_MIN_YEAR+'-01-01', DATE_MAX=DATE_MAX_YEAR+'-12-31';
$('curDate').min=DATE_MIN; $('curDate').max=DATE_MAX;
if($('aiDate')){$('aiDate').min=DATE_MIN; $('aiDate').max=DATE_MAX;}
function isSaneDate(iso){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const y=+iso.slice(0,4);
  return y>=DATE_MIN_YEAR && y<=DATE_MAX_YEAR;
}
function setCurDate(v){
  if(!v) return;
  if(!isSaneDate(v)){
    toast('topMsg',`⚠️ Kiritilgan sana (${v}) g'alati ko'rinadi — yil ${DATE_MIN_YEAR}–${DATE_MAX_YEAR} oralig'ida bo'lishi kerak edi. Sana o'zgartirilmadi, tekshirib qayta kiriting.`,'err');
    $('curDate').value=CUR.date;
    return;
  }
  CUR.date=v; $('curDate').value=v; syncReportDatesFromCurrentDay(); renderAll();
}
function pmSyncDay(d){
  try{const vf=$('vrFrom'),vt=$('vrTo'); if(vf&&vt&&vf.value&&vf.value===vt.value){vf.value=d;vt.value=d;}
    else if(vf&&vt&&vf.value&&vt.value&&window.__pmLastDay&&vt.value===window.__pmLastDay&&d!==vt.value){   // oraliq «oxirgi kun»ni kuzatib borgan bo'lsa — yangi kunga suriladi
      const span=Math.round((new Date(vt.value+'T12:00:00')-new Date(vf.value+'T12:00:00'))/86400000);
      vt.value=d; vf.value=__isoShift(d,-Math.max(0,span));
    } window.__pmLastDay=d;}catch(e){}
  try{window.__pgWialon&&window.__pgWialon.followDay&&window.__pgWialon.followDay(d);}catch(e){}
}
function syncReportDatesFromCurrentDay(){
  pmSyncDay(CUR.date);
  const monthStart=CUR.date.slice(0,8)+'01';
  const d=new Date(CUR.date+'T12:00:00');
  const monthEnd=new Date(d.getFullYear(),d.getMonth()+1,0);
  const monthEndIso=isoLocal(monthEnd);
  // Bitta asosiy sana tanlanganda davr hisobotlari ham shu oyga ko‘chadi.
  if($('svodFrom')) $('svodFrom').value=monthStart;
  if($('svodTo')) $('svodTo').value=monthEndIso;
  if($('drFrom')) $('drFrom').value=monthStart;
  if($('drTo')) $('drTo').value=CUR.date;
  if($('ymFrom')) $('ymFrom').value=monthStart;
  if($('ymTo')) $('ymTo').value=CUR.date;
  if($('crossFrom')) $('crossFrom').value=monthStart;
  if($('crossTo')) $('crossTo').value=CUR.date;
  if($('uaDate')) $('uaDate').value=CUR.date;
}
$('curDate').value=TODAY;
$('curDate').onchange=e=>{setCurDate(e.target.value);};
function shiftDay(n){const d=new Date(CUR.date+'T12:00:00');d.setDate(d.getDate()+n);setCurDate(isoLocal(d));}
function goToday(){setCurDate(TODAY);}
function renderDayList(){
  const days={};
  Object.entries(DB.journal).forEach(([d,obj])=>{let c=0;Object.values(obj).forEach(l=>c+=l.length);if(c){days[d]=days[d]||{j:0,g:0};days[d].j=c;}});
  Object.entries(DB.gps).forEach(([d,l])=>{if(l&&l.length){days[d]=days[d]||{j:0,g:0};days[d].g=l.length;}});
  const keys=Object.keys(days).sort().reverse();
  $('dayList').innerHTML='<option value="">🗓 Ma\'lumotli kunlar ('+keys.length+' ta)</option>'+
    keys.map(d=>`<option value="${d}" ${d===CUR.date?'selected':''}>${d.split('-').reverse().join('.')} — daftar ${days[d].j||0} · GPS ${days[d].g||0}</option>`).join('');
  $('dayMode').textContent = CUR.date===TODAY ? '' : '⚠️ Siz '+CUR.date.split('-').reverse().join('.')+' kuni uchun kiritmoqdasiz';
}

/* ==================== DAFTAR ==================== */
function activeDistricts(){return DB.districts.filter(d=>d.active);}
function mchjCellForPlate(plate,dist,overrideId){
  const forced=overrideId ? (DB.mchj||[]).find(m=>m.id===overrideId) : null;
  const m=forced||mchjForPlate(plate,dist);
  // Qo'lda tanlangan DXSH ustun turadi; bu ayniqsa reestrda yo'q begona mashinalar uchun kerak.
  if(!m) return `<span class="stat s-bad dx-unk" role="button" tabindex="0" data-pl="${esc(plate)}" title="Bosing — DXSH ni biriktirish" onclick="__pgDxPick(this)">🔴 DXSH aniqlanmadi ▾</span>`;
  return `<span class="stat s-ok">🏢 ${esc(m.name||'DXSH')}</span>`;
}
// TEZLIK: avval har bir daftar QATORI uchun shu kunning BUTUN GPS ro'yxati (yuzlab-minglab
// yozuv) regex bilan qaytadan skanerlanardi — 300+ qatorli tumanda/«Hammasi»da bu o'nlab-yuzlab
// ming ortiqcha amal (rows × gpsPerDay) va aynan shu sabab sana almashtirganda dastur "qotib
// qolgan"dek sekinlashardi. Endi kunlik GPS ro'yxati BIR MARTA (render boshida) indekslanadi —
// har bir qatorda esa shu tayyor indeksdan bevosita (deyarli bir zumda) qidiriladi. Natija
// (ekranda chiqadigan matn) ILGARIGI bilan 100% bir xil — faqat ancha tezroq hisoblanadi.
const __gpsIdxCache={date:null, raw:null, idx:null};
function buildGpsIndexForDay(date){
  const all=DB.gps[date]||[];
  if(__gpsIdxCache.date===date && __gpsIdxCache.raw===all) return __gpsIdxCache.idx;
  const idx={byNormPlate:new Map(), byCkey:new Map(), byTail:new Map()};
  all.forEach(x=>{
    const xf=extractPlate(x.plate)||x.plate||'';
    const ck=ckey(x.plate);
    if(!idx.byCkey.has(ck)) idx.byCkey.set(ck,[]);
    idx.byCkey.get(ck).push(x);
    if(/[A-Za-z]/.test(xf)){
      const np=normPlate(xf);
      if(!idx.byNormPlate.has(np)) idx.byNormPlate.set(np,[]);
      idx.byNormPlate.get(np).push(x);
      // YANGI: viloyat kodisiz yozilgan GPS yozuvlari uchun "oxirgi 3 raqam + harflar" indeksi
      const tk=plateTailKey(xf);
      if(tk){
        if(!idx.byTail.has(tk)) idx.byTail.set(tk,[]);
        idx.byTail.get(tk).push(x);
      }
    }
  });
  __gpsIdxCache.date=date; __gpsIdxCache.raw=all; __gpsIdxCache.idx=idx;
  return idx;
}
function gpsCellForPlate(plate,date,dist,__idx,__row){
  const all=DB.gps[date]||[];
  if(!all.length) return '<span class="stat s-warn">🕘 GPS tekshirilmagan</span>';
  // TUZATISH: daftardagi raqamda HARFLAR bo'lsa, GPS bilan solishtirishda ham FAQAT to'liq
  // (harfli) raqami aniq mos keladigan yozuvlar olinadi (yoki GPSda harfsiz/qisqa yozilgan
  // noaniq qatorlar — ular hali ham ehtiyot chorasi sifatida ckey bo'yicha qo'shiladi).
  // Aks holda boshqa tumandagi bir xil RAQAMLI, lekin HARFI boshqa mashina "✅ GPSda bor"
  // deb noto'g'ri ko'rsatilib qolardi.
  const idx=__idx||buildGpsIndexForDay(date);
  const plateHasLetters=/[A-Za-z]/.test(String(plate||''));
  let rows;
  if(plateHasLetters){
    let byNp=idx.byNormPlate.get(normPlate(plate))||[];
    if(!byNp.length){
      // TUZATISH: GPS'da raqam VILOYAT KODISIZ yozilgan bo'lishi mumkin ("332 XBA"),
      // daftarda esa to'liq ("60 332 XBA"). Oxirgi 3 raqam + HARFLAR mos kelsa —
      // bu aynan o'sha mashina. Harflar tekshirilgani uchun boshqa mashina bilan
      // aralashib ketmaydi.
      const tk=plateTailKey(plate);
      if(tk) byNp=idx.byTail.get(tk)||[];
    }
    const byCkRaw=idx.byCkey.get(ckey(plate))||[];
    const byCkNoLetter=byCkRaw.filter(x=>{
      const xf=extractPlate(x.plate)||x.plate||'';
      return !/[A-Za-z]/.test(xf);
    });
    rows=byNp.concat(byCkNoLetter);
  } else {
    rows=idx.byCkey.get(ckey(plate))||[];
    /* Qo'lda qo'shilgan YANGI mashina (qisqa raqam, masalan «362») GPS ga bog'lanmaydi:
       boshqa tumandagi «60 362 OAA» ning GPS i unga yozilib qolmasin → «GPSda yo'q». */
    try{ const vk=Object.keys(DB.vehicles||{}).find(k=>k===plate||normPlate(k)===normPlate(plate)); if(vk&&DB.vehicles[vk]&&DB.vehicles[vk].manual&&!/[A-Za-z]/.test(vk)) rows=[]; }catch(e){}
    try{ if(__row&&__ownShortRow(__row,dist,date)) rows=[]; }catch(e){}
  }
  const same=dist?rows.filter(x=>distForGeo(x.geozone)===dist):rows;
  if(same.length){
    const ds=[...new Set(same.map(x=>distForGeo(x.geozone)).filter(Boolean))];
    const zones=[...new Set(same.map(x=>x.geozone).filter(Boolean))];
    return `<span class="stat s-ok">✅ GPSda ${same.length} ta</span><small style="display:block;color:var(--pm-t2,#58706a);margin-top:2px">${esc(ds.map(distName).join(', ')||zones.join(', '))}</small>`;
  }
  if(rows.length){
    const ds=[...new Set(rows.map(x=>distForGeo(x.geozone)).filter(Boolean))];
    const zones=[...new Set(rows.map(x=>x.geozone).filter(Boolean))];
    return `<span class="stat s-warn">⚠️ GPSda bor — boshqa geozonada</span><small style="display:block;color:#7a5b00;margin-top:2px">${esc(ds.map(distName).join(', ')||zones.join(', '))}</small>`;
  }
  return '<span class="stat s-bad">🔴 GPSda yo‘q</span>';
}
/* ==================================================================================
   TEZLIK: qatnov qo'shilganda/tahrirlanganda ILGARI renderDaftar() BUTUN jadvalni (yuzlab
   qator) qayta yaratardi — shu sabab «Enter» bosgach ekran bir lahza qotib qolardi. Endi
   faqat O'ZGARGAN QATOR DOM'ga qo'shiladi/almashtiriladi, qolgan qatorlarga tegilmaydi.
   Ko'rinadigan natija ILGARIGI bilan bir xil. ================================================= */
function daftarRowHtml(r,i,__gpsIdx){
  const vt=(typeof reportVehicleType==='function')?reportVehicleType(r.plate,''):'';
  return `<tr><td class="num">${i+1}</td>
    <td><input value="${esc(r.plate)}" onchange="jEdit(${i},'plate',this.value)"><small style="display:block;color:var(--pm-t2,#65756f);font-weight:700">${vt?esc(vt):''}</small></td>
    <td class="pg-dxc" data-i="${i}" title="Bosing — shu qatorning DXSHini o'zgartirish">${mchjCellForPlate(r.plate,CUR.dDist,r.dxshId)}</td>
    <td><input type="number" value="${esc(r.m3)}" onchange="jEdit(${i},'m3',this.value)"></td>
    <td>${gpsCellForPlate(r.plate,CUR.date,CUR.dDist,__gpsIdx,r)}</td>
    <td><button class="btn danger sm" onclick="jDel(${i})">✕</button></td></tr>`;
}
function daftarChipCounts(){
  // sarlavha va chiplardagi sonlarni arzon yangilaydi — butun HTML qayta yaratilmaydi
  const list=jList(CUR.dDist);
  const tt=$('daftarTitle');
  if(tt) tt.textContent=`Kunlik daftar — ${distName(CUR.dDist)} · ${CUR.date} · jami ${list.length} qatnov / ${list.reduce((s,r)=>s+(+r.m3||0),0)} m³`;
  const chipsBox=$('daftarChips');
  if(chipsBox){
    const day=jDay(), tot=Object.values(day).reduce((s,l)=>s+(l?l.length:0),0);
    const chips=chipsBox.querySelectorAll('.chip');
    if(chips[0]){ const c=chips[0].querySelector('.cnt'); if(c) c.textContent=tot; }
    activeDistricts().forEach((d,k)=>{ const ch=chips[k+1]; if(ch){ const c=ch.querySelector('.cnt'); if(c) c.textContent=(day[d.id]||[]).length; } });
  }
  const opt=[...($('dayList')?.options||[])].find(o=>o.value===CUR.date);
  if(opt){
    let j=0; Object.values(jDay()).forEach(l=>{ j+=(l?l.length:0); });
    const g=(DB.gps[CUR.date]||[]).length;
    opt.textContent=`${CUR.date.split('-').reverse().join('.')} — daftar ${j} · GPS ${g}`;
  }
}
function daftarAfterAdd(){
  const tb=$('journalTbl');
  if(CUR.dDist==='__all' || !tb || !tb.rows.length){ renderDayList(); renderDaftar(); return; }
  const list=jList(CUR.dDist), i=list.length-1;
  if(i<0){ renderDaftar(); return; }
  const lastRow=tb.rows[tb.rows.length-1];
  if(lastRow && lastRow.cells.length===1) lastRow.remove(); // «Hozircha yozuv yo'q» qatori
  tb.insertAdjacentHTML('beforeend', daftarRowHtml(list[i], i, buildGpsIndexForDay(CUR.date)));
  daftarChipCounts();
  renderDayNotices();
}
function daftarUpdateRow(i){
  const tb=$('journalTbl');
  if(CUR.dDist==='__all' || !tb || !tb.rows[i+1]){ renderDaftar(); return; }
  const list=jList(CUR.dDist); if(!list[i]){ renderDaftar(); return; }
  tb.rows[i+1].outerHTML=daftarRowHtml(list[i], i, buildGpsIndexForDay(CUR.date));
  daftarChipCounts();
}
function renderDaftar(){
  const __gpsIdx=buildGpsIndexForDay(CUR.date); // TEZLIK: shu kun GPS indeksi BIR MARTA tayyorlanadi
  const acts=activeDistricts();
  // «Hammasi» rejimi: barcha tumanlarni BIRGA ko'rish (faqat KO'RISH uchun — yangi qatnov
  // qo'shishda aniq tuman tanlangan bo'lishi shart, chunki qatnov qaysi tumanga yozilishi kerak).
  if(CUR.dDist!=='__all' && (!CUR.dDist||!acts.find(d=>d.id===CUR.dDist))) CUR.dDist=acts[0]?acts[0].id:null;
  const totAll=Object.values(jDay()).reduce((s,l)=>s+(l?l.length:0),0);
  let chips=`<div class="chip ${CUR.dDist==='__all'?'active':''}" onclick="CUR.dDist='__all';renderAll()" title="Barcha tumanlarni birga ko'rish">🌐 Hammasi<span class="cnt">${totAll}</span></div>`;
  chips+=`<button class="btn sm" type="button" style="margin-left:6px" onclick="CUR.dDist='__all';renderAll();$('journalTbl').scrollIntoView({behavior:'smooth',block:'center'})">🔎 To'liq nazorat</button>`;
  chips+=acts.map(d=>{
    const c=(jDay()[d.id]||[]).length;
    return `<div class="chip ${d.id===CUR.dDist?'active':''}" onclick="CUR.dDist='${d.id}';renderAll()">${esc(d.name)}<span class="cnt">${c}</span></div>`;
  }).join('');
  $('daftarChips').innerHTML=chips;
  // vehicle chips
  const plates=Object.keys(DB.vehicles).sort();
  const counts={}; const __cvg=vgKeyer((jDay()[CUR.dDist]||[]).map(r=>r.plate)); (jDay()[CUR.dDist]||[]).forEach(r=>{const p=__cvg(r.plate);counts[p]=(counts[p]||0)+1;});
  const vehChipsEl=$('vehChips');
  if(vehChipsEl && vehChipsEl.offsetParent!==null){
    vehChipsEl.innerHTML=plates.length?plates.map(p=>{
      const v=DB.vehicles[p],c=counts[__cvg(p)]||0;
      return `<div class="vchip" onclick="chipAdd('${esc(p)}')">${esc(p)} ${c?`<span class="c">·${c}</span>`:''}<small>${esc(v.driver||'')} · ${v.m3} m³</small></div>`;
    }).join(''):'<div class="hint">Ro\'yxat bo\'sh — GPS faylni yuklang yoki «Mashinalar» bo\'limida qo\'shing.</div>';
  }
  // table
  if(CUR.dDist==='__all'){
    // ===== HAMMASI: barcha tumanlar birga (faqat ko'rish/tekshirish uchun) =====
    const rowsAll=[];
    Object.entries(jDay()).forEach(([distId,list])=>(list||[]).forEach((r,idx)=>rowsAll.push({r,distId,idx})));
    const totM3=rowsAll.reduce((s,x)=>s+(+x.r.m3||0),0);
    $('daftarTitle').textContent=`Kunlik daftar — 🌐 BARCHA TUMANLAR · ${CUR.date} · jami ${rowsAll.length} qatnov / ${totM3} m³`;
    let h='<tr><th>№</th><th>Tuman</th><th>DXSH</th><th>Davlat raqami / turi</th><th style="width:80px">m³</th><th>GPS holati</th><th>Toifa</th><th></th></tr>';
    rowsAll.sort((a,b)=>a.distId.localeCompare(b.distId));
    rowsAll.forEach((x,i)=>{
      const cat=(typeof vehCat==='function')?vehCat(x.r.plate):'chiqindi';
      const badge = cat==='assen' ? '<span class="stat s-warn">🚱 ассенизатор</span>'
                  : cat==='poligon' ? '<span class="stat s-bad">🚜 poligon texnikasi</span>'
                  : '<span class="stat s-ok">🚛 chiqindi</span>';
      const vt=(typeof reportVehicleType==='function')?reportVehicleType(x.r.plate,''):'';
      h+=`<tr><td class="num">${i+1}</td><td>${esc(distName(x.distId))}</td><td>${mchjCellForPlate(x.r.plate,x.distId,x.r.dxshId)}</td>
      <td><b>${esc(x.r.plate)}</b>${vt?` <small>${esc(vt)}</small>`:''}</td>
      <td class="num">${+x.r.m3||0}</td><td>${gpsCellForPlate(x.r.plate,CUR.date,x.distId,__gpsIdx,x.r)}</td><td>${badge}</td>
      <td><button class="btn danger sm" onclick="jDelAt('${x.distId}',${x.idx})">✕</button></td></tr>`;
    });
    if(!rowsAll.length) h+='<tr><td colspan="7" style="text-align:center;color:var(--pm-t1,#888);padding:18px">Bu kunda hech qaysi tumanda yozuv yo\'q</td></tr>';
    $('journalTbl').innerHTML=h;
    const dc=$('dupCard'); if(dc) dc.style.display='none';
    renderDayNotices();
    return;
  }
  const list=jList(CUR.dDist);
  $('daftarTitle').textContent=`Kunlik daftar — ${distName(CUR.dDist)} · ${CUR.date} · jami ${list.length} qatnov / ${list.reduce((s,r)=>s+(+r.m3||0),0)} m³`;
  let h='<tr><th>№</th><th>Davlat raqami / turi</th><th>DXSH</th><th style="width:90px">m³</th><th>GPS holati</th><th></th></tr>';
  list.forEach((r,i)=>{ h+=daftarRowHtml(r,i,__gpsIdx); });
  if(!list.length){ const od=Object.entries(jDay()).filter(([k,v])=>v&&v.length).map(([k,v])=>'<button type="button" class="btn sm" style="margin:3px" onclick="CUR.dDist=\''+k+'\';renderAll()">'+esc(distName(k))+' — '+v.length+' ta</button>').join(''); h+='<tr><td colspan="6" style="text-align:center;color:var(--pm-t1,#888);padding:18px">Hozircha yozuv yo\'q — yuqoridan mashina raqamini kiriting'+(od?'<div style="margin-top:14px;color:var(--pm-hy,#d9a441);font-weight:600">⚠️ Bu tumanda yozuv yo\'q, lekin shu kuni boshqa tumanlarda yozuvlar BOR. Ko\'rish uchun bosing:</div><div style="margin-top:6px">'+od+'</div>':'')+'</td></tr>'; }
  $('journalTbl').innerHTML=h;
  // TAKRORLAR: bir xil qatorlar guruhlari (rasm qayta qo'shilganda paydo bo'ladi)
  const dupGroups={};
  list.forEach(r=>{
    const k=[String(r.plate).trim().toUpperCase(),String(r.driver||'').trim().toLowerCase(),(+r.m3||0),String(r.time||'').trim()].join('|');
    (dupGroups[k]=dupGroups[k]||{r,n:0}).n++;
  });
  const dups=Object.entries(dupGroups).filter(([k,g])=>{ if(g.n<=1) return false; const gc=mergedGpsForDay(CUR.date).filter(x=>samePlate(x.plate,g.r.plate)&&distForGeo(x.geozone)===CUR.dDist).length; return g.n>gc; }); // faqat GPS qatnovlaridan KO'P yozilgan qatorlar takroriy hisoblanadi
  renderDayNotices();
  const dc=$('dupCard');
  if(dc){
    if(dups.length){
      dc.style.display='block';
      let dh='<tr><th>Davlat raqami</th><th>Haydovchi</th><th>m³</th><th>Vaqt</th><th>Daftarda</th><th>GPSda (shu kun/tuman)</th><th></th></tr>';
      dups.forEach(([k,g])=>{
        const gcnt=mergedGpsForDay(CUR.date).filter(x=>samePlate(x.plate,g.r.plate)&&distForGeo(x.geozone)===CUR.dDist).length;
        dh+=`<tr><td><b>${esc(g.r.plate)}</b></td><td>${esc(g.r.driver||'')}</td><td class="num">${+g.r.m3||0}</td><td>${esc(g.r.time||'')||'—'}</td><td class="num"><b>${g.n} marta</b></td><td class="num">${gcnt} qatnov</td><td><button class="btn danger sm" onclick="delOneDup('${encodeURIComponent(k)}')">− 1 ta o'chirish</button></td></tr>`;
      });
      $('dupTbl').innerHTML=dh;
    } else dc.style.display='none';
  }
}
/* Kunni bir bosishda almashtirish + sana maydonini miltillatish (avtomatik o'tishlar ko'rinarli bo'lsin) */
function goDay(d){CUR.date=d;const cd=$('curDate');if(cd)cd.value=d;pmSyncDay(d);renderAll();}
function flashDate(){const el=$('curDate');if(!el)return;el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash');setTimeout(()=>el.classList.remove('flash'),3200);}
const fmtD=d=>d.split('-').reverse().join('.');
/* «Bu kunda bo'sh, lekin boshqa kunlarda bor» ogohlantirishlari — yozuv "yo'qolib qolgan"dek
   tuyulganda foydalanuvchini bir bosishda kerakli kunga olib boradi */
function renderDayNotices(){
  const nd=$('daftarDayNotice');
  if(nd){
    const totToday=Object.values(jDay()).reduce((s,l)=>s+(l?l.length:0),0);
    const others=Object.keys(DB.journal).filter(d=>d!==CUR.date)
      .map(d=>[d,Object.values(DB.journal[d]).reduce((s,l)=>s+(l?l.length:0),0)])
      .filter(x=>x[1]>0).sort((a,b)=>a[0]<b[0]?1:-1);
    if(totToday===0&&others.length){
      nd.className='msg info show';
      nd.innerHTML=`ℹ️ <b>${fmtD(CUR.date)}</b> kunida daftar bo'sh — yozuvlaringiz YO'QOLGANI YO'Q, ular boshqa kunlarda turibdi: `+
        others.slice(0,8).map(([d,c])=>`<button class="btn sm" onclick="goDay('${d}')">📅 ${fmtD(d)} — ${c} ta</button>`).join(' ')+
        (others.length>8?` … yana ${others.length-8} kun («Ma'lumotli kunlar» ro'yxatida)`:'');
    } else nd.className='msg';
  }
  const ng=$('gpsDayNotice');
  if(ng){
    const gToday=(DB.gps[CUR.date]||[]).length;
    const gOthers=Object.keys(DB.gps).filter(d=>d!==CUR.date)
      .map(d=>[d,(DB.gps[d]||[]).length]).filter(x=>x[1]>0).sort((a,b)=>a[0]<b[0]?1:-1);
    if(gToday===0&&gOthers.length){
      ng.className='msg info show';
      ng.innerHTML=`ℹ️ <b>${fmtD(CUR.date)}</b> kunida GPS bo'sh — GPS yozuvlaringiz YO'QOLGANI YO'Q, ular boshqa kunlarda: `+
        gOthers.slice(0,8).map(([d,c])=>`<button class="btn sm" onclick="goDay('${d}')">📅 ${fmtD(d)} — ${c} ta</button>`).join(' ')+
        (gOthers.length>8?` … yana ${gOthers.length-8} kun`:'');
    } else ng.className='msg';
  }
}
function delOneDup(kEnc){
  const k=decodeURIComponent(kEnc);
  const list=jList(CUR.dDist);
  for(let i=list.length-1;i>=0;i--){
    const r=list[i];
    const rk=[String(r.plate).trim().toUpperCase(),String(r.driver||'').trim().toLowerCase(),(+r.m3||0),String(r.time||'').trim()].join('|');
    if(rk===k){ snap("takror qatorni o'chirish",'day'); list.splice(i,1); dirty(); renderAll(); return; }
  }
}
function jDelAt(distId,idx){
  snap("daftar qatorini o'chirish",'day');
  const l=DB.journal[CUR.date] && DB.journal[CUR.date][distId];
  if(l && l[idx]!==undefined){ l.splice(idx,1); dirty(); renderAll(); }
}
function chipAdd(p){
  if(CUR.dDist==='__all'){
    toast('jMsg',"🌐 «Hammasi» rejimida yangi qatnov kiritib bo'lmaydi — qatnov qaysi tumanga yozilishini bilish kerak. Avval aniq TUMANNI tanlang.",'err');
    return;
  }
  snap("qatnov qo'shish ("+p+")",'day');
  const v=DB.vehicles[p]||{driver:'',m3:7};
  const t=new Date();
  const __r={plate:p,driver:v.driver||'',m3:v.m3||7,time:('0'+t.getHours()).slice(-2)+':'+('0'+t.getMinutes()).slice(-2)}; __manualRows.add(__r); jList(CUR.dDist).push(__r);
  dirty();renderAll();
}
// TUZATISH: "01 337 FNA" (Бўстон) kabi mashinalar rasmiy reestrda yo'q, ular faqat
// GPS tarixida ko'rinadi. Foydalanuvchi hali GPS sinxronlanmagan (masalan BUGUNGI)
// kunga daftar yozayotganda — o'sha kunning GPS ro'yxati bo'sh bo'lgani uchun bunday
// mashinalarni topib bo'lmasdi. Endi BARCHA kunlar bo'yicha GPS tarixi bittа indeksga
// yig'iladi (faqat bir marta hisoblanadi va DB.gps o'zgarmagan bo'lsa keshdan olinadi),
// shunda "337" kabi qisqa raqam istalgan kunga yozilsa ham, o'sha raqam bilan tugaydigan
// BARCHA (turli tumanlarga tegishli) haqiqiy mashinalar nomzodlikka kiradi.
let __allGpsCkeyIdxCache={ref:null, map:null};
function allDatesGpsCkeyIndex(){
  const gpsRoot=DB.gps||{};
  if(__allGpsCkeyIdxCache.ref===gpsRoot) return __allGpsCkeyIdxCache.map;
  const map=new Map();
  Object.keys(gpsRoot).forEach(d=>{
    (gpsRoot[d]||[]).forEach(g=>{
      if(!g||!g.plate) return;
      const gp=extractPlate(g.plate)||g.plate;
      if(!/[A-Za-zА-Яа-яЁё]{2,}/.test(gp)) return; // faqat to'liq (harfli) raqamlar
      const k=ckey(gp);
      if(!map.has(k)) map.set(k,new Map());
      const byPlate=map.get(k);
      const npg=normPlate(gp);
      if(!byPlate.has(npg)) byPlate.set(npg,{plate:gp, geozones:[]});
      if(g.geozone) byPlate.get(npg).geozones.push(g.geozone);
    });
  });
  __allGpsCkeyIdxCache={ref:gpsRoot, map};
  return map;
}
/* ============================================================================
   ASOSIY TUZATISH — "O'Z TUMAN" INDEKSI (tumanlararo chalkashlikka qarshi).
   ----------------------------------------------------------------------------
   MUAMMO: qisqa raqam ("814", "399", "609") turli tumanlardagi bir nechta HAQIQIY
   mashinaga mos keladi ("60 814 OAA" — Baliqchi, "60 814 UAA" — Xo'jaobod;
   "60 399 JBA" — Andijon shahri). Eski kod reestr/GPSda BIRINCHI topilganini
   avtomatik qaytarardi — natijada qatnovlar NOTO'G'RI tumanga yozilib, begona
   DXSH ko'rsatilar edi (masalan Xo'jaobod daftarida "60 814 OAA / Фиорензо").
   YECHIM: har bir to'liq davlat raqami uchun uning "O'Z tumanlari" to'plami
   uchta ishonchli manbadan hisoblanadi:
     1) rasmiy reestr (masterList / VILOYAT_REESTR / GPS_QOSHIMCHA / DXSH plates)
        — homeDist / tumanId;
     2) GPS tarixi — mashina ENG KO'P ko'ringan geozona tumani (u aslida
        qaysi tumanda ishlayotganini aynan shu ko'rsatadi);
     3) reestrda ham GPSda ham yo'q mashinalar uchun — jurnal tarixi va
        DB.vehicles homeDist (masalan qo'lda kiritilgan "01 399 VMA").
   Shundan so'ng tuman kontekstida FAQAT o'z mashinalar avtomatik tanlanadi;
   begona tuman mashinasi hech qachon AVTO yozilmaydi — tanlov ro'yxati chiqadi.
   TEZLIK: indeks bir marta quriladi va dirty() (__dbRev) o'zgarganda yangilanadi.
   ========================================================================== */
let __ownDistCache={ref:null,rev:null,byCkey:null};
const __ownDistsCache=new Map();
function buildOwnershipIndex(){
  const rev=window.__dbRev||0;
  if(__ownDistCache.byCkey && __ownDistCache.ref===DB && __ownDistCache.rev===rev) return __ownDistCache;
  const byCkey=new Map(); // ckey -> Map(normPlate -> {plate, reg:Set, gps:Map(dist->n), jr:Map(dist->n), veh:Set})
  const ensure=(ck,np,plate)=>{
    let m=byCkey.get(ck); if(!m){ m=new Map(); byCkey.set(ck,m); }
    let e=m.get(np); if(!e){ e={plate:plate,reg:new Set(),gps:new Map(),jr:new Map(),veh:new Set()}; m.set(np,e); }
    return e;
  };
  const regSrc=[];
  (DB.masterList||[]).forEach(x=>{ if(x&&x.plate) regSrc.push([x.plate,x.homeDist]); });
  if(typeof VILOYAT_REESTR!=='undefined') (VILOYAT_REESTR||[]).forEach(x=>{ if(x&&x[0]) regSrc.push([x[0],x[1]]); });
  if(typeof GPS_QOSHIMCHA_REESTR!=='undefined') (GPS_QOSHIMCHA_REESTR||[]).forEach(x=>{ if(x&&x[0]) regSrc.push([x[0],x[1]]); });
  (DB.mchj||[]).forEach(m=>{ (m&&m.plates||[]).forEach(p=>regSrc.push([p,m.tumanId])); });
  regSrc.forEach(pr=>{ const p=pr[0],d=pr[1]; if(!p||!/[A-Za-z]{2,}/.test(p)) return; const e=ensure(ckey(p),normPlate(p),p); if(d) e.reg.add(d); });
  /* TEZLIK: GPS qismi (eng og'ir, ~100 ming qator) faqat GPS yoki tuman geozonalari o'zgargandagina qayta sanaladi;
     daftarga mashina kiritganda (dirty) qayta sanalmaydi */
  { const gk=Object.keys(DB.gps||{}); let tot=0; gk.forEach(k=>{ tot+=((DB.gps[k]||[]).length); });
    let gz=''; try{ gz=(DB.districts||[]).map(d=>(d.id||'')+(d.geo?JSON.stringify(d.geo).length:'')).join(',').length+'|'+JSON.stringify(DB.districts||[]).length; }catch(e){}
    const sig=gk.length+'|'+tot+'|'+gz+'|'+(window.__gpsRev||0);
    let gc=window.__ownGpsCache;
    if(!gc||gc.sig!==sig||gc.ref!==DB){
      const acc=new Map();
      gk.forEach(dt=>{ (DB.gps[dt]||[]).forEach(g=>{
        if(!g||!g.plate) return; const gp=extractPlate(g.plate)||g.plate; if(!/[A-Za-z]{2,}/.test(gp)) return;
        const d=distForGeo(g.geozone); if(!d) return;
        const np=normPlate(gp); let a=acc.get(np); if(!a){ a={plate:gp,ck:ckey(gp),m:new Map()}; acc.set(np,a); }
        a.m.set(d,(a.m.get(d)||0)+1);
      }); });
      gc=window.__ownGpsCache={sig:sig,ref:DB,acc:acc};
    }
    gc.acc.forEach((a,np)=>{ const e=ensure(a.ck,np,a.plate); a.m.forEach((n,d)=>e.gps.set(d,(e.gps.get(d)||0)+n)); });
  }
  /* v6 TEZLIK: daftar tarixi (395+ kun) har qo'shishda qayta sanalmaydi. Har bir kunning hissasi alohida
     keshlanadi (kalit: kun qatorlari soni); ochiq kun va o'zgargan kunlar qayta sanaladi. Natija bir xil. */
  { const jc=window.__ownJrCache&&window.__ownJrCache.ref===DB.journal?window.__ownJrCache:(window.__ownJrCache={ref:DB.journal,days:new Map()});
    const cur=(typeof CUR!=='undefined'&&CUR)?CUR.date:'';
    const add=(acc,p,dist)=>{ const np=normPlate(p); let a=acc.get(np); if(!a){ a={plate:p,ck:ckey(p),m:new Map()}; acc.set(np,a); } a.m.set(dist,(a.m.get(dist)||0)+1); };
    const seen=new Set(); let osig=''; let changed=false; let curC=null;
    Object.keys(DB.journal||{}).forEach(dt=>{ seen.add(dt); const day=DB.journal[dt]||{}; let sig=''; for(const dist in day) sig+=dist+':'+((day[dist]||[]).length)+',';
      let c=jc.days.get(dt);
      if(!c||c.sig!==sig||dt===cur||c.day!==day){ const acc=new Map(); Object.keys(day).forEach(dist=>{ (day[dist]||[]).forEach(r=>{ const p=r&&r.plate; if(!p||!/[A-Za-z]{2,}/.test(p)) return; add(acc,p,dist); }); }); c={sig:sig,day:day,acc:acc}; jc.days.set(dt,c); if(dt!==cur) changed=true; }
      if(dt===cur){ curC=c; } else osig+=dt+'='+sig+';';
    });
    jc.days.forEach((v,k)=>{ if(!seen.has(k)) jc.days.delete(k); });
    /* eski kunlar yig'indisi bitta keshda; faqat ochiq kun alohida qo'shiladi */
    if(changed||!jc.old||jc.osig!==osig||jc.ocur!==cur){ const oa=new Map(); jc.days.forEach((c,dt)=>{ if(dt===cur) return; c.acc.forEach((a,np)=>{ let o=oa.get(np); if(!o){ o={plate:a.plate,ck:a.ck,m:new Map()}; oa.set(np,o); } a.m.forEach((n,d)=>o.m.set(d,(o.m.get(d)||0)+n)); }); }); jc.old=oa; jc.osig=osig; jc.ocur=cur; }
    jc.old.forEach((a,np)=>{ const e=ensure(a.ck,np,a.plate); a.m.forEach((n,d)=>e.jr.set(d,(e.jr.get(d)||0)+n)); });
    if(curC) curC.acc.forEach((a,np)=>{ const e=ensure(a.ck,np,a.plate); a.m.forEach((n,d)=>e.jr.set(d,(e.jr.get(d)||0)+n)); });
  }
  Object.keys(DB.vehicles||{}).forEach(p=>{ if(!/[A-Za-z]{2,}/.test(p)) return; const v=DB.vehicles[p]||{}; const e=ensure(ckey(p),normPlate(p),p); if(v.homeDist) e.veh.add(v.homeDist); });
  const byNp=new Map(); byCkey.forEach(m=>m.forEach((e,np)=>byNp.set(np,e)));
  __ownDistCache={ref:DB,rev:rev,byCkey:byCkey,byNp:byNp};
  return __ownDistCache;
}
function ownershipDists(plate){ // mashina "o'z" hisoblangan tumanlar to'plami
  const np=normPlate(plate);
  const cacheKey=(window.__dbRev||0)+'|'+np;
  if(__ownDistsCache.has(cacheKey)) return __ownDistsCache.get(cacheKey);
  const out=new Set();
  const e=buildOwnershipIndex().byNp.get(np);
  if(e){
    e.reg.forEach(d=>out.add(d));
    let bestD='',bestN=0; e.gps.forEach((n,d)=>{ if(n>bestN){bestN=n;bestD=d;} });
    if(bestD) out.add(bestD);
    if(!e.reg.size&&!e.gps.size){ e.jr.forEach((n,d)=>out.add(d)); e.veh.forEach(d=>out.add(d)); }
  }
  if(__ownDistsCache.size>100000) __ownDistsCache.clear();
  __ownDistsCache.set(cacheKey,out);
  return out;
}
function districtPlateForCkey(key,distId){ // shu tumanning O'Z yagona harfli raqami (bo'lmasa '')
  if(!key||!distId||distId==='__all') return '';
  const m=buildOwnershipIndex().byCkey.get(key);
  if(!m) return '';
  let hit='',hits=0;
  m.forEach(e=>{ if(ownershipDists(e.plate).has(distId)){ hit=e.plate; hits++; } });
  return hits===1?hit:'';
}
/* Eski chalkashliklarni BIR MARTA to'g'rilash: jurnal tarixidagi begona qatorlar
   (masalan Xo'jaobod daftaridagi "60 814 OAA" — Baliqchi mashinasi) o'z tumanining
   haqiqiy raqamiga ("60 814 UAA") o'tkaziladi. FAQAT qat'iy 5 shart bajarilsa:
   1) qator raqamining GPS tarixi bor, lekin shu tuman geozonalarida UMUMAN ko'rinmagan
      (ya'ni mashina bu tumanda hech qachon ishlamagan — qator xato yozilgan);
   2) raqamning rasmiy uy tumani bitta va u boshqa tuman;
   3) raqam asosan O'Z uy tumanida yozilgan (begona tumandagi kam sonli qatorlar xato);
   4) shu qisqa kod (ckey) bo'yicha joriy tumanga tegishli YAGONA raqam bor;
   5) o'sha almashtiruvchi raqam shu tumanda GPS bo'yicha haqiqatan ishlaydi.
   Boshqa barcha holatlar (mashina haqiqatan kelgan, qo'lda tanlov, GPSsiz raqamlar)
   tegilmaydi — ma'lumotni buzmaslik uchun. */
function fixCrossDistrictJournal(){
  DB.meta=DB.meta||{};
  if(DB.meta.crossDistFixedV2) return 0;
  let n=0;
  const idx=buildOwnershipIndex();
  Object.keys(DB.journal||{}).forEach(date=>{
    const day=DB.journal[date]||{};
    Object.keys(day).forEach(dist=>{
      (day[dist]||[]).forEach(r=>{
        const p=r&&r.plate; if(!p||!/[A-Za-z]{2,}/.test(p)) return;
        const eP=idx.byNp.get(normPlate(p));
        if(!eP||!eP.gps.size) return;      // GPS tarixi yo'q — obyektiv asos yo'q
        if(eP.gps.has(dist)) return;       // shu tuman geozonasida ko'ringan — qonuniy qator
        const regA=[...eP.reg];
        if(regA.length!==1||regA[0]===dist) return; // uy tumani aniq va begona bo'lsa
        const jrD=eP.jr.get(dist)||0, jrA=eP.jr.get(regA[0])||0;
        if(!(jrA>jrD)) return;             // asosan uy tumanida yozilgan — bu yerdagilari adashgan
        const sib=districtPlateForCkey(ckey(p),dist);
        if(!sib||normPlate(sib)===normPlate(p)) return;
        const eS=idx.byNp.get(normPlate(sib));
        if(!eS||!eS.gps.has(dist)) return; // almashtiruvchi shu tumanda haqiqatan ishlaydi
        r.plate=sib; n++;
        const m=mchjForPlate(sib,dist);
        if(m) r.dxshId=m.id; else delete r.dxshId;
      });
    });
  });
  DB.meta.crossDistFixedV2=1;
  if(n){ try{ dirty(); }catch(e){} }
  return n;
}
/*AUTOPICK-START*/
// Bir xil raqamli bir nechta mashina bo'lsa: shu TUMANga aloqador mashinalar aniqlanadi (biriktirilgan, shu kuni GPS bilan kirgan yoki tarixda kamida 3 marta kirgan).
// Faqat BITTA aloqador mashina bo'lsa — o'zi tanlanadi. Ikki va undan ko'p bo'lsa — HAR DOIM so'raladi (masalan 608: Bio Tex ham, Madamin ham Paxtaobodga kiradi).
function __gpsTodayN(plate,distId){
  try{
    const k=ckey(plate)+'|'+(plateLetters(plate)||''); let n=0;
    (mergedGpsForDay(CUR.date)||[]).forEach(r=>{ if(distForGeo(r.geozone)===distId && ckey(r.plate)+'|'+(plateLetters(r.plate)||'')===k) n++; });
    return n;
  }catch(e){ return 0; }
}
function __gpsHint(plate){
  const d=(typeof CUR!=='undefined'&&CUR&&CUR.dDist&&CUR.dDist!=='__all')?CUR.dDist:''; if(!d) return '';
  const n=__gpsTodayN(plate,d); return n?` · 📡 shu kuni GPSda ${n} ta`:'';
}
function __relevantHere(cands,distId){
  try{
    if(!distId||!cands||cands.length<2) return null;
    const idxO=buildOwnershipIndex();
    const usedHere=x=>{ const g=idxO.byCkey.get(ckey(x[0])); if(!g) return false; const L=plateLetters(x[0]); let n=0;
      g.forEach(e=>{ if(e&&plateLetters(e.plate)===L){ n+=((e.gps&&e.gps.get&&e.gps.get(distId))||0)+((e.jr&&e.jr.get&&e.jr.get(distId))||0); } }); return n>=3; };
    const rel=cands.filter(c=>String(c[1]||'')===distId || ownershipDists(c[0]).has(distId) || __gpsTodayN(c[0],distId)>0 || usedHere(c));
    if(!rel.length) return null;
    // shu kuni GPSda kirganlar ro'yxatning boshida turadi
    rel.sort((a,b)=>__gpsTodayN(b[0],distId)-__gpsTodayN(a[0],distId));
    return rel;
  }catch(e){ return null; }
}
/*AUTOPICK-END*/
/*__MANUALELSE__*/
function __manualElsewhere(plate,distId){
  try{
    if(!distId) return false;
    if(/[A-Za-zА-Яа-яЁё]{2,}/.test(String(plate||''))) return false;
    const np=normPlate(plate);
    const k=Object.keys(DB.vehicles||{}).find(x=>x===plate||normPlate(x)===np); const v=k&&DB.vehicles[k];
    if(v&&v.manual&&v.homeDist&&v.homeDist!==distId) return true;                 // qo'lda qo'shilgan, boshqa tumanniki
    const ml=(DB.masterList||[]).find(x=>normPlate(x.plate)===np);
    if(ml&&ml.homeDist&&ml.homeDist!==distId) return true;                         // ro'yxatda boshqa tuman yozilgan
    // qisqa raqam FAQAT boshqa tumanlardagi DXSH ro'yxatida turgan bo'lsa — u shu tumanniki emas
    const inD=(DB.mchj||[]).filter(m=>(m.plates||[]).some(p=>normPlate(p)===np));
    if(inD.length && inD.every(m=>m.tumanId&&m.tumanId!==distId) && !(v&&!v.manual&&v.homeDist===distId)) return true;
  }catch(e){}
  return false;
}
/* shu tumanning O'Z to'liq (harfli) mashinalari, raqamining oxirgi 3 raqami bir xil */
function __ownFull(pl,distId){
  const ck=ckey(pl), out=[];
  const add=(p)=>{ if(/[A-Za-z]/.test(String(p||''))&&ckey(p)===ck&&!out.some(o=>normPlate(o)===normPlate(p))) out.push(p); };
  Object.keys(DB.vehicles||{}).forEach(k=>{ const v=DB.vehicles[k]; if(v&&v.homeDist===distId) add(k); });
  (DB.mchj||[]).forEach(m=>{ if(m&&m.tumanId===distId) (m.plates||[]).forEach(add); });
  return out;
}
window.__ownFull=__ownFull;
/*__OWNSHORT__*/
var __osIdx={d:'',n:-1,idx:null};
function __ownShortRow(r,distId,date){
  try{
    const pl=String((r&&r.plate)||'').trim();
    if(!pl||/[A-Za-zА-Яа-яЁё]{2,}/.test(pl)) return false;           // harfli to'liq raqam — oddiy mashina
    const vk=Object.keys(DB.vehicles||{}).find(k=>k===pl||normPlate(k)===normPlate(pl));
    const v=vk&&DB.vehicles[vk];
    if(v&&v.manual&&(!v.homeDist||!distId||v.homeDist===distId)) return true;   // qo'lda qo'shilgan yangi mashina (shu tumanniki)
    if(distId&&__ownFull(pl,distId).length===1) return false;         // shu tumanda shu raqamli O'Z mashinasi bor — alohida mashina emas
    if(r.nv) return true;                                            // «YANGI mashina» deb qo'shilgan qator
    // DXSH mos kelmasa: qisqa raqam GPS dagi boshqa DXSH ning mashinasiga to'g'ri kelsa — bu boshqa (yangi) mashina
    if(r.dxshId&&DB.mchj&&date){
      const own=DB.mchj.find(m=>m.id===r.dxshId); if(!own) return false;
      const gl=DB.gps[date]||[]; if(!gl.length) return false;
      if(__osIdx.d!==date||__osIdx.n!==gl.length){ __osIdx={d:date,n:gl.length,idx:buildGpsIndexForDay(date)}; }
      const cands=__osIdx.idx.byCkey.get(ckey(pl))||[]; if(!cands.length) return false;
      const nn=s=>String(translitUz(s||'')).toLowerCase().replace(/[^a-z0-9]/g,'');
      const on=nn(own.name);
      return !cands.some(x=>{ const m=mchjForPlate(x.plate,distForGeo(x.geozone)); return m&&(m.id===own.id||nn(m.name)===on); });
    }
  }catch(e){}
  return false;
}
window.__ownShortRow=__ownShortRow;
/* Qisqa raqamli qator shu tumanning O'Z mashinasiga tegishli bo'lsa (masalan Baliqchi'da «362» = 60 362 OAA, Fiorenzo),
   lekin boshqa tuman mashinasi (Andijon Tezkor Tozalik) bilan yozilib qolgan bo'lsa — to'g'ri mashinaga almashtiradi. */
function __fixOwnShortRows(date){
  let n=0;
  try{
    const day=(DB.journal||{})[date]||{};
    Object.keys(day).forEach(dist=>{ (day[dist]||[]).forEach(r=>{
      const pl=String(r.plate||'').trim(); if(!pl||/[A-Za-zА-Яа-яЁё]{2,}/.test(pl)) return;
      const own=__ownFull(pl,dist); if(own.length!==1) return;                                  // aniq bitta o'z mashinasi bo'lsin
      const np=normPlate(pl), vk=Object.keys(DB.vehicles||{}).find(k=>k===pl||normPlate(k)===np), v=vk&&DB.vehicles[vk];
      if(v&&v.manual&&(!v.homeDist||v.homeDist===dist)) return;                                   // shu tumanning o'z yangi mashinasi — tegilmaydi
      const full=own[0], fk=Object.keys(DB.vehicles||{}).find(k=>normPlate(k)===normPlate(full)), fv=fk?DB.vehicles[fk]:{}, mj=(typeof mchjForPlate==='function')?mchjForPlate(full,dist):null;
      r.plate=full; if(fv&&+fv.m3) r.m3=+fv.m3; if(mj&&mj.id) r.dxshId=mj.id; delete r.nv; n++;
    }); });
  }catch(e){ try{console.warn('fixOwnShortRows',e);}catch(x){} }
  return n;
}
window.__fixOwnShortRows=__fixOwnShortRows;
/*__SEEDTEZKOR__*/
var __SEED_V=[{plate:'60 682',m3:7},{plate:'60 362 MBA',m3:7}];
function __seedTz(){return (DB.mchj||[]).find(m=>m.id==='andijontezkortozalik_jalaquduq')||(DB.mchj||[]).find(m=>/tezkor/i.test(String(typeof translitUz==='function'?translitUz(m.name||''):(m.name||''))));}
function __pmSeedTezkor(){
  try{
    if(window.__pgRole==='staff'||typeof DB==='undefined'||!DB.vehicles) return 0;
    DB.meta=DB.meta||{}; if(DB.meta.seedTezkorV1) return 0;
    const tz=__seedTz(); if(!tz) return 0;
    const dist=tz.tumanId||'jalaquduq'; let n=0;
    __SEED_V.forEach(function(s){
      const np=normPlate(s.plate), key=Object.keys(DB.vehicles).find(k=>normPlate(k)===np)||s.plate, old=DB.vehicles[key]||{};
      DB.vehicles[key]=Object.assign({},old,{m3:(+old.m3>0?+old.m3:s.m3),homeDist:dist,cat:'chiqindi',tur:old.tur||'Мусоровоз',manual:true,driver:old.driver||''});
      (DB.mchj||[]).forEach(m=>{ if(Array.isArray(m.plates)) m.plates=m.plates.filter(q=>normPlate(q)!==np); });
      tz.plates=tz.plates||[]; tz.plates.push(key);
      DB.masterList=DB.masterList||[]; const ml=DB.masterList.find(x=>normPlate(x.plate)===np);
      if(ml){ ml.homeDist=dist; ml.m3=DB.vehicles[key].m3; } else DB.masterList.push({name:'Мусоровоз',plate:key,m3:DB.vehicles[key].m3,homeDist:dist});
      n++;
    });
    DB.meta.seedTezkorV1=1;
    try{__mchjIndex=null;}catch(e){} try{window.__dbRev=(window.__dbRev||0)+1;}catch(e){} try{dirty();}catch(e){}
    return n;
  }catch(e){ return 0; }
}
window.__pmSeedTezkor=__pmSeedTezkor;
/* Tezkor Tozalik tumanida (Jalaquduq) «682» / «60 682» Fiorenzo bilan yozilib qolgan qatorlar → Andijon Tezkor Tozalik */
function __pmFixSeedRows(date){
  let n=0;
  try{
    if(!DB.meta||!DB.meta.seedTezkorV1) return 0;
    const tz=__seedTz(); if(!tz) return 0;
    const list=(((DB.journal||{})[date])||{})[tz.tumanId||'jalaquduq']||[];
    const s=__SEED_V[0], np=normPlate(s.plate), ck=ckey(s.plate), key=Object.keys(DB.vehicles).find(k=>normPlate(k)===np)||s.plate, v=DB.vehicles[key]||{};
    list.forEach(function(r){
      const pl=String(r.plate||'').trim(); if(!pl||/[A-Za-zА-Яа-яЁё]{2,}/.test(pl)) return;
      if(normPlate(pl)!==np && ckey(pl)!==ck) return;
      if(r.dxshId!==tz.id||pl!==key){ r.plate=key; r.dxshId=tz.id; r.nv=1; if(!(+r.m3>0)&&+v.m3>0) r.m3=+v.m3; n++; }
    });
  }catch(e){}
  return n;
}
window.__pmFixSeedRows=__pmFixSeedRows;
function quickVehicleLookup(raw, distId){
  // Tezkor qidiruv: avval aniq qisqa-kod aliasi, keyin dastur reestri,
  // so'ng viloyat reestri va masterList. Noma'lum raqamga avtomatik 7 m³ BERILMAYDI.
  const rawText=String(raw||'').trim();
  const key=ckey(rawText), s3=ser3(rawText);
  if(!key && !s3) return null;
  const shortInput=!/[A-Za-zА-Яа-яЁё]{2,}/.test(rawText);
  // Tuman konteksti: ochiq daftar tumani (agar aniq berilmagan bo'lsa)
  distId=distId||((typeof CUR!=='undefined'&&CUR&&CUR.dDist&&CUR.dDist!=='__all')?CUR.dDist:'');

  // 1) Foydalanuvchi tasdiqlagan qisqa kod aliasi — eng yuqori ustuvorlik.
  const aliasTarget=shortInput && DB.shortPlateAliases
    ? (DB.shortPlateAliases[key] || DB.shortPlateAliases[normPlate(rawText)])
    : '';
  if(aliasTarget){
    const target=aliasTarget;
    const exactDb=Object.keys(DB.vehicles||{}).find(k=>normPlate(k)===normPlate(target));
    if(exactDb){
      const v=DB.vehicles[exactDb]||{};
      return [exactDb,v.homeDist||'',Number(v.m3)||7,v.cat||'chiqindi',v.tur||'',v.rusum||''];
    }
    if(typeof VILOYAT_REESTR!=='undefined'){
      const exactReg=VILOYAT_REESTR.find(x=>x&&x[0]&&normPlate(x[0])===normPlate(target));
      if(exactReg) return exactReg;
    }
    if(Array.isArray(DB.masterList)){
      const exactMaster=DB.masterList.find(x=>x&&x.plate&&normPlate(x.plate)===normPlate(target));
      if(exactMaster) return [exactMaster.plate,exactMaster.homeDist||'',Number(exactMaster.m3)||7,exactMaster.cat||'chiqindi',exactMaster.tur||'',exactMaster.rusum||''];
    }
  }

  // 2) Barcha manbalarni (dastur ichidagi reestr + viloyat reestri + masterList)
  // BITTA ro'yxatga yig'amiz va tanlov shu YAGONA ro'yxat ustida qilinadi.
  // TUZATISH: ilgari avval faqat dastur reestrida (DB.vehicles) qidirilib, agar u yerda
  // bitta mos yozuv topilsa — VILOYAT_REESTR/masterList'dagi boshqa bir xil raqamli
  // mashinalar UMUMAN tekshirilmasdan o'sha yozuv qaytarilardi. Natijada, masalan, "783"
  // ilgari bir marta kiritilgan bo'lsa, ikkinchi "783" mashina reestrda bo'lsa ham
  // hech qanday tanlov ko'rsatilmasdan — noto'g'ri mashinaga yozilib ketishi mumkin edi.
  let candidates=[];
  for(const k of Object.keys(DB.vehicles||{})){
    const v=DB.vehicles[k]||{};
    if(ckey(k)===key || ser3(k)===s3){
      candidates.push([k,v.homeDist||'',Number(v.m3)||7,v.cat||'chiqindi',v.tur||'',v.rusum||'']);
    }
  }
  if(typeof VILOYAT_REESTR!=='undefined'){
    for(const x of VILOYAT_REESTR){
      if(x && x[0] && (ckey(x[0])===key || ser3(x[0])===s3)) candidates.push(x);
    }
  }
  // Rasmiy reestrda yo'q, lekin GPS orqali tumani aniq ma'lum mashinalar ham nomzodlikka kiradi.
  if(typeof GPS_QOSHIMCHA_REESTR!=='undefined'){
    for(const x of GPS_QOSHIMCHA_REESTR){
      if(x && x[0] && (ckey(x[0])===key || ser3(x[0])===s3)) candidates.push(x);
    }
  }
  if(Array.isArray(DB.masterList)){
    for(const x of DB.masterList){
      if(x&&x.plate&&(ckey(x.plate)===key||ser3(x.plate)===s3)){
        candidates.push([x.plate,x.homeDist||'',Number(x.m3)||7,x.cat||'chiqindi',x.tur||'',x.rusum||'']);
      }
    }
  }
  // TUZATISH: "01 337 FNA" (Бўстон) kabi mashinalar rasmiy reestrda UMUMAN yo'q — faqat
  // GPS tarixida ma'lum. Ilgari bu manba tekshirilmagani uchun, xuddi shu oxirgi
  // raqamli, lekin BOSHQA tumanga rasman ro'yxatga olingan mashina ("60 337 TAA" — Шаҳрихон)
  // yagona nomzod bo'lib qolib, tanlov so'ralmasdan to'g'ridan-to'g'ri unga yozilib ketardi.
  // Endi BARCHA kunlar GPS tarixidagi (harfli, to'liq) raqamlar ham nomzodlikka qo'shiladi —
  // BUGUNGI kunga hali GPS sinxronlanmagan bo'lsa ham (o'tgan kunlar tarixi orqali) ikkala
  // mashina ham topilib, foydalanuvchidan aniq tanlov so'raladi.
  {
    const gpsCkeyIdx=allDatesGpsCkeyIndex();
    const entry=gpsCkeyIdx.get(key);
    if(entry){
      entry.forEach(({plate:gp, geozones})=>{
        const npg=normPlate(gp);
        const alreadyKnown=candidates.some(c=>normPlate(c[0])===npg||(ckey(c[0])===ckey(gp)&&plateLetters(c[0])===plateLetters(gp)&&plateLetters(gp)));
        if(!alreadyKnown){
          // Eng ko'p uchragan geozona bo'yicha tumanni aniqlaymiz (bir martalik xato geozonaga aldanmaslik uchun).
          const distCounts=new Map();
          geozones.forEach(gz=>{ const d=distForGeo(gz); if(d) distCounts.set(d,(distCounts.get(d)||0)+1); });
          let bestDist='', bestN=0;
          distCounts.forEach((n,d)=>{ if(n>bestN){ bestN=n; bestDist=d; } });
          candidates.push([gp, bestDist, 0, 'chiqindi', '', '']);
        }
      });
    }
  }
  // Jurnal tarixi: reestrda ham GPSda ham yo'q, lekin avval ma'lum tumanga yozilgan
  // mashinalar (masalan qo'lda kiritilgan "01 399 VMA") ham O'Z tumanida nomzod bo'ladi.
  {
    const jm=buildOwnershipIndex().byCkey.get(key);
    if(jm) jm.forEach(e=>{
      if(!/[A-Za-z]{2,}/.test(e.plate)) return;
      const npg=normPlate(e.plate);
      if(candidates.some(c=>normPlate(c[0])===npg||(ckey(c[0])===ckey(e.plate)&&plateLetters(c[0])===plateLetters(e.plate)))) return;
      let jd='',jn=0; e.jr.forEach((n,d)=>{ if(n>jn){jn=n;jd=d;} });
      candidates.push([e.plate, jd, 0, 'chiqindi', '', '']);
    });
  }

  // Bir xil mashina turli shaklda (viloyat kodi bilan yoki bilan — masalan "60 783 UAA"
  // va "783 UAA") ikki marta chiqib ketmasligi uchun — dedup kaliti sifatida OXIRGI 3 raqam +
  // harflar ishlatiladi (viloyat kodidan qat'i nazar bir xil mashina hisoblanadi). Ikkalasi
  // ham topilsa, TO'LIQ va TUMANI MA'LUM bo'lgan yozuv ustunlik qiladi.
  // TUZATISH (muhim): ilgari dedup kaliti FAQAT «oxirgi 3 raqam + harflar» edi.
  // Shu sababli BIR XIL davlat raqamli, lekin TURLI TUMANGA (turli DXSHga) tegishli
  // ikkita haqiqiy mashina bitta yozuvga birlashtirib yuborilar va tanlov KO'RSATILMASDAN
  // ulardan bittasiga — ko'pincha NOTO'G'RI mashinaga — yozilib ketardi.
  // Endi dedup faqat AYNAN BITTA mashinaning turli yozilish shakllarini birlashtiradi:
  //   - to'liq raqam ("60 783 UAA") va viloyat kodisiz shakli ("783 UAA") — bitta mashina;
  //   - tumani bo'sh yozuv, tumani ma'lum yozuv bilan birlashadi.
  // Ikkala yozuvning ham TUMANI ma'lum va ular HAR XIL bo'lsa — bu IKKI xil mashina,
  // ular alohida qoladi va foydalanuvchiga tanlov ro'yxati ko'rsatiladi.
  /* Qo'lda qo'shilgan YANGI qisqa raqamli mashina («362») faqat O'Z tumanida nomzod bo'ladi */
  candidates=candidates.filter(x=>!__manualElsewhere(x[0],distId));
  const scoreOf=x=>{
    let s=0;
    if(x[1]) s+=4; // tumani (homeDist) ma'lum
    if(/^\d{2}\s?\d{3}\s?[A-Za-z]{2,3}$/.test(String(x[0]||'').trim())) s+=2; // to'liq viloyat kodi bilan
    if(Number(x[2])>0) s+=2; // m³ ma'lum
    if(x[4]) s+=1; // turi ma'lum
    return s;
  };
  {
    const groups=new Map(); // ser3+harflar -> klasterlar ro'yxati
    const sameVehicle=(a,b)=>{
      const na=normPlate(a[0]), nb=normPlate(b[0]);
      if(na===nb) return true; // AYNAN bir xil to'liq raqam — bitta mashina (manba/tuman farqi bo'lsa ham)
      const plateOk=(na.length!==nb.length&&(na.endsWith(nb)||nb.endsWith(na)));
      if(!plateOk) return false;
      const da=String(a[1]||''), db=String(b[1]||'');
      if(da && db && da!==db) return false; // turli tuman = turli mashina
      return true;
    };
    const out=[];
    for(const x of candidates){
      const gk=ser3(x[0])+'|'+plateLetters(x[0]);
      const list=groups.get(gk)||[];
      let hit=null;
      for(const c of list){ if(sameVehicle(c.best,x)){ hit=c; break; } }
      if(hit){
        // bitta mashinaning eng to'liq yozuvini saqlaymiz
        if(scoreOf(x)>scoreOf(hit.best)){
          if(!x[1] && hit.best[1]) x=[x[0],hit.best[1],x[2],x[3],x[4],x[5]];
          hit.best=x;
        }
      }else{
        const c={best:x}; list.push(c); groups.set(gk,list); out.push(c);
      }
    }
    candidates=out.map(c=>c.best);
  }

  // To'liq raqam aniq mos kelsa — shu yetarli.
  const exact=candidates.filter(x=>normPlate(x[0])===normPlate(rawText));
  if(exact.length===1) return exact[0];
  { const rl=__relevantHere(candidates,distId); if(rl){ if(rl.length===1) return rl[0]; if(rl.length>1) return {ambiguous:true, raw:rawText, candidates:rl}; } }

  // ASOSIY TUZATISH: ochiq tuman kontekstida FAQAT shu tumanning O'Z mashinalari
  // avtomatik tanlanadi. "814" ni Xo'jaobodda terilsa — "60 814 UAA" (o'z mashinasi),
  // Baliqchida terilsa — "60 814 OAA". Begona tuman mashinalari AVTO yozilmaydi:
  // ulardan bittasi bo'lsa ham foydalanuvchiga tanlov ro'yxati ko'rsatiladi.
  let forcePicker=false;
  if(distId){
    // TUZATISH: bitta mashina bir nechta tumanga qatnashi mumkin (masalan 60 608 NBA — Andijon shahar,
    // Paxtaobod va Xo'jaobod poligonlariga). Shuning uchun shu tumanda GPS/daftar bo'yicha haqiqatan ishlagan
    // (kamida 3 marta) mashina ham «o'z» hisoblanadi — aks holda «608» yozilganda boshqa DXSHning
    // 60 608 WBA mashinasi so'ramasdan o'zi tanlanib qolardi.
    const idxO=buildOwnershipIndex();
    const usedHere=x=>{
      const g=idxO.byCkey.get(ckey(x[0])); if(!g) return false;
      const L=plateLetters(x[0]); let n=0;
      g.forEach(e=>{ if(e&&plateLetters(e.plate)===L){ n+=((e.gps&&e.gps.get&&e.gps.get(distId))||0)+((e.jr&&e.jr.get&&e.jr.get(distId))||0); } });
      return n>=3;
    };
    const own=candidates.filter(x=>ownershipDists(x[0]).has(distId)||(shortInput&&usedHere(x)));
    if(own.length) candidates=own;
    else if(candidates.length&&shortInput) forcePicker=true;
  }

  // Qisqa kod bo'lsa (harfsiz), faqat TO'LIQ (harfli) yozuvlar orasidan tanlaymiz —
  // avval qo'lda "noma'lum" sifatida kiritilgan yalang'och raqamlar hisobga olinmaydi.
  if(shortInput){
    const full=candidates.filter(x=>/[A-Za-zА-Яа-яЁё]{2,}/.test(String(x[0]||'')));
    if(full.length===1&&!forcePicker) return full[0];
    if(full.length) candidates=full;
  }

  // Chiqindi transportini ustun qo'yamiz, lekin bir nechta haqiqiy nomzod bo'lsa taxmin qilmaymiz.
  const waste=candidates.filter(x=>String(x[3]||'chiqindi').toLowerCase()==='chiqindi');
  if(waste.length) candidates=waste;
  if(!candidates.length) return null;

  // TUZATISH: ilgari ochiq turgan tumanning mashinasi AVTOMATIK tanlanardi. Endi avtomatik
  // tanlanmaydi — bir nechta nomzod bo'lsa HAR DOIM tanlov ro'yxati ko'rsatiladi (foydalanuvchi
  // o'zi bosib tanlaydi), faqat ochiq turgan tumanning o'z mashinasi ro'yxatda BIRINCHI turadi.
  if(typeof CUR!=='undefined' && CUR && CUR.dDist && CUR.dDist!=='__all'){
    const own=candidates.filter(x=>String(x[1]||'')===CUR.dDist);
    const rest=candidates.filter(x=>String(x[1]||'')!==CUR.dDist);
    if(own.length) candidates=own.concat(rest);
  }

  const byCore=candidates.filter(x=>ckey(x[0])===key);
  if(byCore.length===1&&!forcePicker) return byCore[0];
  if(candidates.length===1&&!forcePicker) return candidates[0];

  // Bir nechta nomzod bor — foydalanuvchiga tanlov ro'yxatini ko'rsatamiz
  // (masalan «783» — Paxtaobod'da ham, Qo'rg'ontepa'da ham bo'lishi mumkin).
  const ambiguousList=(byCore.length?byCore:candidates);
  if(ambiguousList.length===1&&!forcePicker) return ambiguousList[0];
  return {ambiguous:true, raw:rawText, candidates:ambiguousList};
}

// Mashinaning DXSHi texnikalar ro'yxati bo'yicha (Texnikalar ro'yxatidagi ✎ formasi bilan bir xil manba).
// guess=false bo'lsa faqat ANIQ moslik (harfsiz qisqa raqamni taxmin qilib boshqa DXSHga ulamaymiz).
function __pgListDxsh(plate, homeDist, guess){
  try{
    if(!plate) return null;
    const ns=x=>normPlateStrict(extractPlate(x)||String(x||'').trim());
    const n=ns(plate); if(!n) return null;
    const bare=!/[A-Za-zА-Яа-яЁё]{2,}/.test(String(plate));
    const cd=(typeof CUR!=='undefined'&&CUR.dDist&&CUR.dDist!=='__all')?CUR.dDist:'';
    const vk=(DB.vehicles&&DB.vehicles[plate])?plate:Object.keys(DB.vehicles||{}).find(k=>ns(k)===n);
    const v=vk?DB.vehicles[vk]:null;
    if(v&&v.dxshId){ const m=(DB.mchj||[]).find(x=>x.id===v.dxshId); if(m) return m; }
    const exs=(DB.mchj||[]).filter(m=>(m.plates||[]).some(q=>ns(q)===n));
    if(bare){
      // v5: qisqa raqam («682») hech qachon taxmin qilinmaydi — faqat SHU tumandagi aniq yozuv
      const dd=(v&&v.homeDist)||homeDist||cd;
      const own=exs.filter(m=>!m.tumanId||!dd||m.tumanId===dd);
      return own.length===1?own[0]:null;
    }
    if(exs.length){ const dd=homeDist||(v&&v.homeDist)||cd; return exs.find(m=>m.tumanId===dd)||exs[0]; }
    if(!guess) return null;
    return mchjForPlate(plate,cd) || ((homeDist||(v&&v.homeDist))?mchjForPlate(plate,homeDist||v.homeDist):null) || null;
  }catch(e){ return null; }
}
// v5: mashinani ro'yxatda boshqa DXSHga ko'chirish (eski DXSH ro'yxatidan olib tashlanadi)
function __pgRelinkDxsh(plate, dxId){
  try{
    const ns=x=>normPlateStrict(extractPlate(x)||String(x||'').trim()); const n=ns(plate); if(!n) return;
    (DB.mchj||[]).forEach(m=>{ if(Array.isArray(m.plates)) m.plates=m.plates.filter(q=>ns(q)!==n); });
    Object.keys(DB.vehicles||{}).forEach(k=>{ if(ns(k)===n){ if(dxId) DB.vehicles[k].dxshId=dxId; else delete DB.vehicles[k].dxshId; } });
    const tg=(DB.mchj||[]).find(m=>m.id===dxId); if(tg){ tg.plates=tg.plates||[]; tg.plates.push(plate); }
    try{__mchjIndex=null;}catch(e){} try{window.__dbRev=(window.__dbRev||0)+1;}catch(e){}
  }catch(e){}
}
window.__pgRelinkDxsh=__pgRelinkDxsh;
function __pgAskRelist(plate, fromName, toName){
  return confirm('«'+plate+"» texnikalar ro'yxatida «"+fromName+"» DXSHida turibdi.\nSiz «"+toName+"» ni tanladingiz.\n\nOK — ro'yxatni ham o'zgartiraman (keyingi safar o'zi shu DXSH chiqadi)\nBekor — faqat shu qatnov uchun");
}
window.__pgAskRelist=__pgAskRelist;
function renderQuickDxsh(){
  const sel=$('qDxsh');
  if(!sel) return;
  DB.meta=DB.meta||{};
  const saved=DB.meta.quickDxshId||'';
  const opts=['<option value="">DXSH tanlang (ixtiyoriy)</option>'];
  const seen=new Set();
  (DB.mchj||[]).forEach(m=>{
    if(!m||!m.id||seen.has(m.id)) return;
    seen.add(m.id);
    opts.push(`<option value="${esc(m.id)}">🏢 ${esc(m.name||m.id)}${m.tumanId?` — ${esc(distName(m.tumanId))}`:''}</option>`);
  });
  sel.innerHTML=opts.join('');
  sel.value=''; sel.dataset.touched='';   // TUZATISH: oldingi tanlov keyingi mashinaga yopishib qolmaydi
  sel.onchange=()=>{ sel.dataset.touched=sel.value?'1':''; };
}

function quickAdd(){
  try{ window.__pmSeedTezkor&&window.__pmSeedTezkor(); window.__pmFixSeedRows&&window.__pmFixSeedRows(CUR.date); }catch(e){}
  if(CUR.dDist==='__all'){ toast('jMsg',"🌐 «Hammasi» rejimida yangi qatnov kiritib bo'lmaydi — avval aniq TUMANNI tanlang.",'err'); return; }
  const input=$('qPlate');
  const raw=(input?.value||'').trim();
  if(!raw){ toast('jMsg','Mashina raqamini kiriting.','err'); if(input) input.focus(); return; }

  // 1) Reestrdagi mashina bo'lsa — uning rasmiy m³ va toifasi ishlatiladi.
  // 2) Reestrda bo'lmasa — QATNOV BARIBIR qo'shiladi, lekin m³ o'zboshimchalik bilan 7 qilinmaydi.
  //    Foydalanuvchi m³ ni qo'lda kiritadi yoki keyin jadvaldagi katakdan tahrirlaydi.
  const lookup=quickVehicleLookup(raw);
  if(lookup && lookup.ambiguous){
    showVehiclePicker(lookup.candidates, raw);
    return;
  }
  // Qisqa raqam («362») boshqa tumanning mashinasiga mos kelsa — o'zi yozib yubormaymiz:
  // tanlov oynasi chiqadi (o'sha mashina yoki «YANGI mashina» sifatida qo'shish).
  try{
    if(lookup && !/[A-Za-zА-Яа-яЁё]{2,}/.test(raw) && CUR.dDist && CUR.dDist!=='__all' && lookup[1] && String(lookup[1])!==CUR.dDist && !ownershipDists(lookup[0]).has(CUR.dDist)){
      showVehiclePicker([lookup], raw);
      return;
    }
  }catch(e){}
  hideVehiclePicker();
  finishQuickAdd(lookup, raw);
}

// Bir nechta bir xil raqamli mashina topilganda (masalan «783» — Paxtaobod'da
// ham, Marhamat'da ham bor) — tanlov ro'yxatini ko'rsatib, foydalanuvchi
// aniq qaysi birini nazarda tutganini bosib tanlaydi.
// Davlat raqami (va tumani) bo'yicha mashina qaysi DXSH/korxonaga tegishli ekanini topadi.
// Bir xil raqamli mashinalar turli DXSHda bo'lishi mumkin — shuning uchun avval TUMAN
// bo'yicha filtrlab, keyin raqam bo'yicha qidiriladi.
function dxshForPlate(plate,distId){
  try{
    const np=normPlate(plate), k=ckey(plate), s3=ser3(plate), lt=plateLetters(plate);
    const list=(DB.mchj||[]).filter(m=>m&&(!distId||!m.tumanId||m.tumanId===distId));
    const pool=list.length?list:(DB.mchj||[]);
    let hit=pool.find(m=>(m.plates||[]).some(p=>normPlate(p)===np));
    if(!hit) hit=pool.find(m=>(m.plates||[]).some(p=>ckey(p)===k&&(!lt||plateLetters(p)===lt)));
    if(!hit) hit=pool.find(m=>(m.plates||[]).some(p=>ser3(p)===s3&&(!lt||plateLetters(p)===lt)));
    return hit?(hit.name||''):'';
  }catch(e){ return ''; }
}
function showVehiclePicker(candidates, raw){
  const box=$('qVehiclePicker');
  if(!box){ toast('jMsg',`⚠️ «${raw}» bo'yicha bir nechta mashina topildi. To'liq davlat raqamini kiriting.`,'err'); return; }
  const rows=candidates.map((c,i)=>{
    const plate=esc(String(c[0]||'').trim().toUpperCase());
    const dist=esc(distName(c[1])||'—');
    const m3=Number(c[2])||0;
    const tur=c[4]?` · ${esc(c[4])}`:'';
    const rusum=c[5]?` (${esc(c[5])})`:'';
    // Bir xil raqamli mashinalarni ajratish oson bo'lishi uchun DXSH (korxona) nomi ham ko'rsatiladi.
    const dxsh=dxshForPlate(c[0],c[1]);
    const dxshTxt=dxsh?` · 🏢 ${esc(dxsh)}`:'';
    const m3Txt=m3>0?` · ${m3} m³`:' · m³ ko\'rsatilmagan';
    return `<button class="btn sm" type="button" style="text-align:left;justify-content:flex-start" onclick="pickAmbiguousVehicle(${i})"><b>${plate}</b> — ${dist}${dxshTxt}${tur}${rusum}${m3Txt}${__gpsHint(c[0])}</button>`;
  }).join('');
  /*__NEWVEH__*/
  const newBtn=`<button class="btn sm gold" type="button" style="text-align:left;justify-content:flex-start;margin-top:4px" onclick="addAsNewVehicle()">➕ Bu YANGI mashina — «${esc(raw)}» ni <b>${esc(distName(CUR.dDist)||'tanlangan tuman')}</b> ga (va pastdagi DXSH ga) yangi mashina sifatida qo'shish</button>`;
  box.dataset.raw=raw;
  window.__ambiguousCandidates=candidates;
  const headMsg=candidates.length===1
    ? `⚠️ «${esc(raw)}» — ochiq tumaningizga tegishli mashina emas. Quyidagi mashina topildi: kerak bo'lsa bosing, aks holda o'z mashinangizning TO'LIQ raqamini kiriting:`
    : `⚠️ «${esc(raw)}» bo'yicha bir nechta mashina topildi. Qaysi biri kerak — tanlang:`;
  box.innerHTML=`<div class="msg err show" style="margin-bottom:8px">${headMsg}</div><div style="display:flex;flex-direction:column;gap:6px">${rows}${newBtn}</div>`;
  box.style.display='block';
  const info=$('qVehicleInfo'); if(info) info.classList.remove('show');
}
function hideVehiclePicker(){
  const box=$('qVehiclePicker');
  if(box){ box.style.display='none'; box.innerHTML=''; }
  window.__ambiguousCandidates=null;
}
function addAsNewVehicle(){
  const box=$('qVehiclePicker'), raw=(box&&box.dataset.raw)||($('qPlate')?$('qPlate').value:'')||'';
  if(!String(raw).trim()) return;
  const m3Input=$('qM3');
  if(m3Input && String(m3Input.value||'').trim()===''){
    const v=prompt('«'+raw+'» yangi mashinaning sig\'imi necha m³? (masalan 7)','7');
    if(v===null) return;
    m3Input.value=String(v).replace(',','.');
  }
  hideVehiclePicker();
  finishQuickAdd(null, raw, {newHere:true});
}
function pickAmbiguousVehicle(i){
  const candidates=window.__ambiguousCandidates||[];
  const rec=candidates[i];
  const box=$('qVehiclePicker');
  const raw=(box&&box.dataset.raw)||(rec?rec[0]:'');
  hideVehiclePicker();
  if(rec) finishQuickAdd(rec, raw);
}

function finishQuickAdd(rec, raw, opt){
  const input=$('qPlate');
  const dxshSel=$('qDxsh');
  const m3Input=$('qM3');
  let plate='', homeDist='', m3=0, cat='chiqindi', tur='', rusum='', unknown=false;
  if(rec){
    plate=String(rec[0]).trim().toUpperCase();
    homeDist=String(rec[1]||'');
    m3=Number(rec[2])||0;
    cat=String(rec[3]||'chiqindi');
    tur=String(rec[4]||'').trim();
    rusum=String(rec[5]||'').trim();
    if(cat!=='chiqindi'){
      const label=cat==='assen'?'ассенизатор':'poligon texnikasi';
      toast('jMsg',`⚠️ ${plate} — ${label}. Bu transport chiqindi qatnovlari hisobiga kiritilmaydi.`,'err');
      if(input){input.focus();input.select();}
      return;
    }
  }else{
    unknown=true;
    // Reestrda yo'q raqamni ham qabul qilamiz. To'liq kiritilgan raqam qanday bo'lsa, shunday saqlanadi.
    plate=extractPlate(raw)||raw.replace(/\s+/g,' ').trim();
    if(!plate){ toast('jMsg',`❌ «${raw}» raqam sifatida tanilmadi.`,'err'); if(input){input.focus();input.select();} return; }
    m3=0;
    if(opt&&opt.newHere){ homeDist=(CUR.dDist&&CUR.dDist!=='__all')?CUR.dDist:''; tur='Мусоровоз'; cat='chiqindi'; }
  }

  // Noma'lum mashina uchun m³ faqat qo'lda beriladi. Bo'sh qolsa 0 saqlanadi — 7 m³ avtomatik qo'yilmaydi.
  if(unknown){
    const manual=String(m3Input?.value||'').trim().replace(',','.');
    if(manual!==''){
      const n=Number(manual);
      if(Number.isFinite(n)&&n>=0) m3=n;
      else { toast("jMsg","m³ qiymatini to'g'ri kiriting.","err"); if(m3Input){m3Input.focus();} return; }
    }
  }

  // DXSH: avval mashinaning rasmiy DXSHi, topilmasa foydalanuvchi tanlagan DXSH.
  // Tanlov DB.meta.quickDxshId orqali keyingi safarga eslab qolinadi.
  DB.meta=DB.meta||{};
  // TUZATISH (v4): DXSH avval TEXNIKALAR RO'YXATIDAN olinadi. Ro'yxatda DXSHi bo'lmasa — faqat
  // SHU qatnov uchun ochiq tanlangan DXSH ishlatiladi (oldingi tanlov endi yopishib qolmaydi).
  const explicitSel=(dxshSel&&dxshSel.dataset.touched==='1')?(dxshSel.value||''):'';
  const knownDxsh=__pgListDxsh(plate, homeDist, !unknown);
  // v5: SIZ TANLAGAN DXSH DOIM USTUN. Ro'yxatdagidan farq qilsa — ro'yxatni ham o'zgartirish so'raladi.
  const dxshId=explicitSel || (knownDxsh ? knownDxsh.id : '');
  const dxConflict=!!(explicitSel && knownDxsh && knownDxsh.id!==explicitSel);
  let dxRelist=false;
  if(dxConflict){ const to=(DB.mchj||[]).find(m=>m.id===explicitSel); dxRelist=__pgAskRelist(plate, knownDxsh.name||knownDxsh.id, (to&&to.name)||explicitSel); }
  const manualM3=unknown && String(m3Input?.value||'').trim()!=='';
  const isNew=!!(opt&&opt.newHere)||!!(unknown&&(explicitSel||manualM3));
  if(isNew&&unknown&&!homeDist){ homeDist=(CUR.dDist&&CUR.dDist!=='__all')?CUR.dDist:''; tur=tur||'Мусоровоз'; cat='chiqindi'; }
  const assignDx=!!(explicitSel && (!knownDxsh || dxRelist));   // ro'yxatda DXSHi yo'q mashina — tanlangan DXSHga biriktiriladi

  snap("qatnov qo'shish ("+plate+")",'day');
  DB.vehicles[plate]=Object.assign({},DB.vehicles[plate]||{}, {
    m3,homeDist,cat,tur,rusum,
    driver:(DB.vehicles[plate]||{}).driver||''
  });
  if(assignDx){ try{ DB.vehicles[plate].dxshId=explicitSel; __pgRelinkDxsh(plate, explicitSel); }catch(e){} }
  if(isNew){
    try{
      DB.vehicles[plate].manual=true; DB.vehicles[plate].fromDaftar=CUR.date;
      if(dxshId){ const tg=(DB.mchj||[]).find(m=>m.id===dxshId); if(tg){ tg.plates=tg.plates||[]; if(!tg.plates.some(q=>String(q).replace(/\s+/g,'').toUpperCase()===plate.replace(/\s+/g,'').toUpperCase())) tg.plates.push(plate); } }
      DB.masterList=DB.masterList||[]; if(!DB.masterList.some(x=>String(x.plate).replace(/\s+/g,'').toUpperCase()===plate.replace(/\s+/g,'').toUpperCase())) DB.masterList.push({name:'Мусоровоз',plate:plate,m3:m3,homeDist:homeDist});
      if(window.pmNk){ DB.meta.m3Override=DB.meta.m3Override||{}; DB.meta.m3Override[window.pmNk(plate)]=m3; }
      try{__mchjIndex=null;}catch(e){} try{window.__dbRev=(window.__dbRev||0)+1;}catch(e){}
    }catch(e){}
  }
  const row={plate,driver:'',m3,time:''};
  if(isNew) row.nv=1;
  if(dxshId) row.dxshId=dxshId;
  if(dxConflict&&!dxRelist) row.dxU=1;
  __manualRows.add(row); jList(CUR.dDist).push(row);
  dirty();

  if(input){ input.value=''; input.focus(); }
  if(m3Input) m3Input.value='';
  if(dxshSel){ dxshSel.value=''; dxshSel.dataset.touched=''; }
  const info=$('qVehicleInfo');
  if(info){
    const typeText=tur?` (${tur})`:'';
    const dxsh=dxshId?(DB.mchj||[]).find(m=>m.id===dxshId):null;
    const dxshText=dxsh?` · 🏢 ${dxsh.name}`:'';
    info.className='msg ok show';
    info.innerHTML=`✅ <b>${esc(plate)}</b>${esc(typeText)} · <b>${m3||0} m³</b>${esc(dxshText)}${unknown?(isNew?' · 📋 texnikalar ro\'yxatiga qo\'shildi (keyin «🚚 Texnikalar ro\'yxati»da o\'zgartirsa bo\'ladi)':' · reestrda yo\'q — m³ qo\'lda'):''}${assignDx&&!unknown?' · 📋 DXSH ro\'yxatga yozildi':''}${dxConflict&&!dxRelist?' · faqat shu qatnov uchun':''}`;
  }

  try{ daftarAfterAdd(); }catch(e){
    console.error('daftarAfterAdd:',e);
    try{ renderDayList(); renderDaftar(); }catch(e2){}
    toast('jMsg','✅ Qatnov saqlandi, lekin jadvalni yangilashda texnik xato yuz berdi.','err');
  }
  const typeText=tur?` (${tur})`:'';
  const dxshText=dxshId?` · 🏢 ${(DB.mchj||[]).find(m=>m.id===dxshId)?.name||''}`:'';
  toast('jMsg',`✅ ${plate}${typeText} — ${m3||0} m³ qo'shildi${dxshText}. Yana raqam kiriting.`,'ok');
}
document.addEventListener('keydown',function(e){const t=e.target;if(t&&t.id==='qPlate'&&e.key==='Enter'){e.preventDefault();e.stopImmediatePropagation();quickAdd();}},true);

let __jeT=0;
function jEdit(i,f,v){
  snap('qator tahriri','day');
  jList(CUR.dDist)[i][f]=f==='m3'?(+v||0):(f==='plate'?resolveFullPlate(v,null,CUR.dDist==='__all'?'':CUR.dDist):v);
  dirty();
  // Tab bosilganda fokus keyingi maydonga o'tib bo'lgach jadval yangilanadi va fokus shu joyda tiklanadi.
  clearTimeout(__jeT);
  __jeT=setTimeout(()=>{
    const ae=document.activeElement; let fx=null;
    const tbl=document.getElementById('journalTbl');
    if(ae&&tbl&&tbl.contains(ae)){ const tr=ae.closest('tr'), td=ae.closest('td'); if(tr&&td) fx={r:tr.rowIndex,c:td.cellIndex}; }
    daftarUpdateRow(i);
    if(fx&&tbl){ const tr=tbl.rows[fx.r]; const inp=tr&&tr.cells[fx.c]&&tr.cells[fx.c].querySelector('input'); if(inp){ inp.focus(); try{inp.select();}catch(e){} } }
  },0);
}
function jDel(i){snap("daftar qatorini o'chirish",'day');jList(CUR.dDist).splice(i,1);dirty();renderAll();}
function regVehicle(plate,driver,m3){
  const key=vehKeyOf(plate);
  if(!key){ if(!plateLetters(plate) && Object.keys(DB.vehicles).some(k=>ckey(k)===ckey(plate))) return; DB.vehicles[plate]={driver:driver||'',m3:m3||7}; return; }
  // TUZATISH: agar ro'yxatda mashina QISQA raqam bilan turgan bo'lsa (masalan "19"), keyin uning
  // TO'LIQ davlat raqami ma'lum bo'lsa ("60 019 XBA") — yozuvni to'liq raqamga ko'chiramiz, shunda
  // barcha jadvallar/hisobotlarda yolg'iz son o'rniga haqiqiy davlat raqami ko'rinadi.
  const plateFull=/[A-Za-z]/.test(plate), keyFull=/[A-Za-z]/.test(key);
  let use=key;
  if((plateFull&&!keyFull) || (plateFull===keyFull && plate.length>key.length)){
    DB.vehicles[plate]=DB.vehicles[key];
    if(plate!==key) delete DB.vehicles[key];
    use=plate;
  }
  if(driver&&!DB.vehicles[use].driver)DB.vehicles[use].driver=driver;
}
function journalPaste(){
  snap('daftar yuklash');
  const lines=$('jPaste').value.split(/\n+/).map(l=>l.trim()).filter(Boolean);
  let n=0,skip=0;
  for(const ln of lines){
    const parts=ln.split(/\t|;|\s{2,}/).map(s=>s.trim()).filter(Boolean);
    if(!parts.length) continue;
    let plate=extractPlate(parts[0]); if(!plate){skip++;continue;} // TUZATISH: ilgari jimgina tashlab ketilardi — endi sanab, ogohlantiramiz
    plate=resolveFullPlate(plate,CUR.date,CUR.dDist==='__all'?'':CUR.dDist); // qisqa raqam bo'lsa — O'Z tuman reestridan TO'LIQ davlat raqami topiladi
    let driver='',m3=7,time='';
    for(let i=1;i<parts.length;i++){
      const p=parts[i];
      if(/^\d{1,2}[:.]\d{2}$/.test(p)) time=p.replace('.',':');
      else if(/^\d+([.,]\d+)?\s*(m3|m³|м3|м³)?$/i.test(p)) m3=parseFloat(p.replace(',','.'))||7;
      else driver=driver?driver+' '+p:p;
    }
    jList(CUR.dDist).push({plate,driver,m3,time});
    regVehicle(plate,driver,m3); n++;
  }
  $('jPaste').value='';dirty();renderAll();
  toast('jMsg',n?`✅ ${n} ta qatnov qo'shildi (${distName(CUR.dDist)}, ${CUR.date})${skip?` · ⚠️ ${skip} ta qatorda raqam tanilmadi — ularni qo'lda kiriting`:''}`:'Hech narsa topilmadi — formatni tekshiring', n?'ok':'err');
  setTimeout(()=>runReconcile(true,true),1200);
}
function journalXlsx(inp){
  const f=inp.files[0]; inp.value=''; if(!f)return;
  if(!__libXlsx()){toast('jMsg','Excel kutubxonasi yuklanmadi (internet kerak). Nusxalab tashlash usulidan foydalaning.','err');return;}
  const rd=new FileReader();
  rd.onload=e=>{
    try{
      const wb=XLSX.read(e.target.result,{type:'array'});
      const ws=wb.Sheets[wb.SheetNames[0]];
      const rows=XLSX.utils.sheet_to_json(ws,{header:1,raw:false});
      snap('Excel yuklash');
      let n=0,skip=0;
      for(const r of rows){
        if(!r||!r.length) continue;
        let plate=extractPlate(r[0]); if(!plate||!/\d/.test(plate)){ if(String(r[0]||'').trim())skip++; continue; }
        plate=resolveFullPlate(plate,CUR.date,CUR.dDist==='__all'?'':CUR.dDist);
        jList(CUR.dDist).push({plate,driver:String(r[1]||''),m3:parseFloat(String(r[2]||'7').replace(',','.'))||7,time:String(r[3]||'')});
        regVehicle(plate,String(r[1]||''),parseFloat(r[2])||7); n++;
      }
      dirty();renderAll();
      toast('jMsg',`✅ ${n} ta qatnov yuklandi${skip?` · ⚠️ ${skip} ta qator tanilmadi`:''}`,'ok');
    }catch(err){toast('jMsg','Faylni o\'qib bo\'lmadi: '+err.message,'err');}
  };
  rd.readAsArrayBuffer(f);
}

/* ==================== AI IMAGE ==================== */
function readAsB64(f){return new Promise((res,rej)=>{const r=new FileReader();r.onload=e=>res(e.target.result.split(',')[1]);r.onerror=()=>rej(new Error('rasm o\'qilmadi'));r.readAsDataURL(f);});}
async function aiCallOnce(messages){
  const resp=await fetch('https://api.anthropic.com/v1/messages',{
    method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({model:'claude-sonnet-4-6',max_tokens:1000,messages})
  });
  return await resp.json();
}
function cleanAiPlate(raw){
  // AI qo'lyozmadan o'qigan raqamni tozalaydi: qo'shni katakdan aralashgan ortiqcha raqam/harfni
  // olib tashlaydi va O'zbekiston formatiga (2 xonali viloyat kodi + 3 xonali seriya + ixtiyoriy
  // harflar) keltiradi. Masalan "60.01848" -> "60 018", "60.018мул" -> "60 018", "01813" -> "01 813".
  let s=String(raw||'').trim();
  if(!s) return {plate:'', extra:''};
  // HAQIQIY to'liq davlat raqami: "60 597 NBA" ko'rinishi (viloyat + 3-seriya + 2-3 harf ketma-ket).
  // Faqat shu qat'iy shaklnigina "to'liq" deb qabul qilamiz — "60.018мул" kabi aralash yozuv EMAS.
  const strictFull=s.match(/\b(\d{2})[\s.,-]*(\d{3})[\s.,-]*([A-Za-zА-Яа-яЁё]{2,3})\b/);
  if(strictFull){
    const p=extractPlate(strictFull[1]+' '+strictFull[2]+' '+strictFull[3]);
    if(p && /[A-Za-z]/.test(p)) return {plate:p, extra:''};
  }
  const letters=s.match(/[A-Za-zА-Яа-яЁёʻ']{2,}/);
  const digits=s.replace(/\D/g,'');
  let plate='';
  if(digits.length>=5)      plate=digits.slice(0,2)+' '+digits.slice(2,5); // viloyat(2)+seriya(3), ortiqcha tashlanadi
  else if(digits.length===4)plate=digits.slice(0,1).padStart(2,'0')+' '+digits.slice(1,4);
  else if(digits.length)    plate=digits;                                  // 3 yoki kam — qisqa holicha (GPS to'ldiradi)
  let extra='';
  if(letters && !/^(мул|mul|кам|kam|сам|sam)$/i.test(letters[0])) extra=letters[0]; // texnika turi emas — ehtimol ism
  return {plate, extra};
}
async function aiReadOne(f){
  const b64=await readAsB64(f);
  const userContent=[
      {type:'image',source:{type:'base64',media_type:f.type||'image/jpeg',data:b64}},
      {type:'text',text:'Bu chiqindi poligoni kunlik jurnalining qo\'lyozma sahifasi (jadval, ustunlar: №, sana, tashkilot, davlat raqami, haydovchi F.I.Sh., hajm m³, xodim imzosi). FAQAT JSON obyekt qaytar, boshqa hech narsa yozma, markdown ishlatma, izoh qo\'shma. Format: {"tuman":"","sana":"","qatorlar":[{"raqam":"60.478","haydovchi":"Soliyev","m3":7,"vaqt":"10:50"}]}. QOIDALAR (JUDA MUHIM):\n1) Jadvaldagi HAR BIR QATORNI, birinchisidan oxirigacha, BITTASINI HAM TASHLAB KETMASDAN o\'qi. Nechta qator bo\'lsa "qatorlar"da AYNAN shuncha element bo\'lsin. Xat xira bo\'lsa ham taxminan o\'qib yoz, umuman o\'qib bo\'lmasa ham qatorni saqlab qol, faqat o\'sha maydonni bo\'sh ("") qoldir — qatorni O\'TKAZIB YUBORMA.\n2) "raqam" (davlat raqami) — O\'zbekiston davlat raqami: 2 xonali VILOYAT KODI + 3 xonali SERIYA (masalan "60 478", "01 813"). Bu ustundan FAQAT SHU 5 RAQAMNI ol. QATTIQ QOIDALAR:\n   a) Aynan 5 ta raqam yoz (masalan "60.478"). Agar 6 yoki undan ko\'p raqam ko\'rinsa — bu XATO: qo\'shni katakdagi familiya yoki hajm raqami aralashib ketgan, ortiqchasini TASHLA. Masalan "60.018мул" yoki "60.01848" bo\'lsa -> to\'g\'risi "60.018".\n   b) Raqam katagida raqamdan keyin HARF/SO\'Z ("мул", "Нематов", "И") ko\'rinsa — u davlat raqamining bir qismi EMAS, uni "raqam"ga QO\'SHMA (agar u haydovchi ismi bo\'lsa, "haydovchi"ga yozsang bo\'ladi).\n   c) Nuqta/probel/vergulni e\'tiborsiz qoldir, faqat raqamlarni sanab 5 taga yetkaz. 5 tadan kam aniq ko\'rinsa (masalan faqat "478") — ko\'ringancha yoz, O\'ZINGDAN TO\'QIMA.\n3) "tuman" — sahifadagi tashkilot/poligon nomini yoz (masalan Orzu, And, Marhamat), yo\'q bo\'lsa bo\'sh.\n4) "sana" — sahifadagi sanani (masalan 010726) YYYY-MM-DD ga o\'tkaz, aniqlanmasa bo\'sh.\n5) "haydovchi" familiyasi va "vaqt" (HH:MM) — o\'qiy olmasang bo\'sh qoldir, lekin qatorni tashlama. Familiyani RAQAM ustuniga aralashtirma.\n6) Pastdagi "jami"/summar qatorni "qatorlar"ga QO\'SHMA.'}
    ];
  // MUHIM TUZATISH: ilgari AI javobi token limitiga yetib QIRQILIB qolar edi (masalan 25 qatorli
  // jurnal sahifasida javob ~22-qatorda uzilib, JSON'ning oxirgi 3 qatori yo'qolar edi) — kod esa
  // xatoni bildirmasdan faqat butun saqlangan qatorlarni olib qo'ya qolardi. Endi javob uzilgan
  // bo'lsa (stop_reason === 'max_tokens'), AI'dan AYNAN uzilgan joyidan davom ettirish so'raladi
  // va bo'laklar bitta to'liq JSONga yig'iladi — bironta ham qator yo'qolmaydi.
  let full='';
  for(let step=0;step<10;step++){
    const messages=[{role:'user',content:userContent}];
    if(full) messages.push({role:'assistant',content:full});
    const data=await aiCallOnce(messages);
    if(data.error) throw new Error(data.error.message||'AI xatosi');
    const chunk=(data.content||[]).filter(c=>c.type==='text').map(c=>c.text).join('');
    full=(full+chunk).replace(/\s+$/,''); // prefill oxirida bo'shliq qolsa API xato beradi
    if(data.stop_reason!=='max_tokens') break;
  }
  let txt=full.replace(/```json|```/g,'').trim();
  let obj=null;
  const a=txt.indexOf('{'), b=txt.indexOf('[');
  if(a>-1 && (b<0||a<b)){
    try{ obj=JSON.parse(txt.slice(a,txt.lastIndexOf('}')+1)); }catch(e){}
    if(!obj){
      // JSON baribir chala bo'lsa — oxirgi TO'LIQ qatorgacha kesib, massiv/obyektni yopamiz,
      // shunda hech bo'lmasa o'qilgan qatorlar saqlanib qoladi (jimgina yo'qolmaydi)
      const body=txt.slice(a);
      const lastRow=body.lastIndexOf('}');
      if(lastRow>-1){ try{ obj=JSON.parse(body.slice(0,lastRow+1)+']}'); }catch(e){} }
    }
  }
  if(!obj && b>-1){
    try{ obj={tuman:'',sana:'',qatorlar:JSON.parse(txt.slice(b,txt.lastIndexOf(']')+1))}; }catch(e){}
  }
  if(!obj) throw new Error('AI javobini o\'qib bo\'lmadi');
  const rows=(obj.qatorlar||[]).map(r=>{
    const cp=cleanAiPlate(r.raqam);
    let driver=String(r.haydovchi||'');
    if(!driver && cp.extra) driver=cp.extra; // raqam katagiga aralashgan familiya bo'lsa, haydovchiga o'tkazamiz
    return {plate:cp.plate.toUpperCase(), driver, m3:parseFloat(r.m3)||7, time:String(r.vaqt||'')};
  });
  return {rows, tuman:String(obj.tuman||''), sana:String(obj.sana||'')};
}
async function aiReadImage(inp){
  const files=[...inp.files]; inp.value='';
  return aiProcessFiles(files);
}
async function aiProcessFiles(files){
  // rasmlarni ham fayl tanlash orqali, ham Ctrl+V (buferdan tashlash) orqali qabul qiladi
  files=(files||[]).filter(f=>f && /^image\//.test(f.type||''));
  if(!files.length){ toast('jMsg','Rasm topilmadi. Skrinshot oling va shu maydonni bosib Ctrl+V bosing, yoki fayl tanlang.','err'); return; }
  CUR.aiRows=[]; CUR.aiMeta={tuman:'',sana:''}; let errs=0;
  for(let i=0;i<files.length;i++){
    toast('jMsg',`🤖 AI o'qimoqda... ${i+1}/${files.length}-rasm (biroz kuting)`,'info');
    try{
      const res=await aiReadOne(files[i]);
      CUR.aiRows.push(...res.rows);
      if(res.tuman && !CUR.aiMeta.tuman) CUR.aiMeta.tuman=res.tuman;
      if(res.sana && !CUR.aiMeta.sana) CUR.aiMeta.sana=res.sana;
    }catch(err){ errs++; }
  }
  if(!CUR.aiRows.length){
    toast('jMsg','AI o\'qish ishlamadi. Bu funksiya faqat Claude ichida ochilganda ishlaydi — qo\'lda yoki Excel orqali kiriting.','err');
    return;
  }
  toast('jMsg',`✅ ${files.length} ta rasmdan ${CUR.aiRows.length} ta qator o'qildi${errs?` (${errs} ta rasm o'qilmadi)`:''} — tekshirib tasdiqlang`,'ok');
  renderAiModal();
}
function renderAiModal(){
  // tuman select
  const detDist=CUR.aiMeta&&CUR.aiMeta.tuman ? distForGeo(CUR.aiMeta.tuman) : null;
  const selDist=detDist||CUR.dDist;
  $('aiDist').innerHTML=activeDistricts().map(d=>`<option value="${d.id}" ${d.id===selDist?'selected':''}>${esc(d.name)}</option>`).join('');
  // sana
  const detDate=CUR.aiMeta&&/^\d{4}-\d{2}-\d{2}$/.test(CUR.aiMeta.sana)?CUR.aiMeta.sana:'';
  $('aiDate').value=detDate||CUR.date;
  // detection info
  const det=$('aiDetect');
  const msgs=[];
  if(CUR.aiMeta&&CUR.aiMeta.tuman) msgs.push(detDist?`Rasmda tuman aniqlandi: <b>${esc(distName(detDist))}</b>`:`Rasmda «${esc(CUR.aiMeta.tuman)}» deb yozilgan, ro'yxatdan topilmadi — tumanni o'zingiz tanlang`);
  if(detDate && detDate!==CUR.date) msgs.push(`⚠️ Rasmda sana <b>${detDate.split('-').reverse().join('.')}</b> — siz ochib turgan kun esa ${CUR.date.split('-').reverse().join('.')}. Qaysi to'g'ri bo'lsa, shuni qoldiring.`);
  if(msgs.length){det.innerHTML='🔎 '+msgs.join('<br>');det.className='msg info show';}
  else det.className='msg';
  $('aiModalTitle').innerHTML=`🤖 AI daftardan o'qigan ma'lumot — <b>${CUR.aiRows.length} ta qator</b> — tekshirib tasdiqlang`;
  let h='<tr><th>№</th><th>Raqam</th><th>Haydovchi</th><th>m³</th><th>Vaqt</th><th></th></tr>';
  CUR.aiRows.forEach((r,i)=>{
    h+=`<tr><td class="num">${i+1}</td>
    <td><input value="${esc(r.plate)}" onchange="CUR.aiRows[${i}].plate=this.value"></td>
    <td><input value="${esc(r.driver)}" onchange="CUR.aiRows[${i}].driver=this.value"></td>
    <td><input type="number" value="${esc(r.m3)}" onchange="CUR.aiRows[${i}].m3=+this.value"></td>
    <td><input value="${esc(r.time)}" onchange="CUR.aiRows[${i}].time=this.value"></td>
    <td><button class="btn danger sm" onclick="CUR.aiRows.splice(${i},1);renderAiModal()">✕</button></td></tr>`;
  });
  $('aiTbl').innerHTML=h;
  aiExtraPrefill();
  $('aiOverlay').classList.add('show');
}
/* Modal ichidagi «Hisobot jadvali uchun manbalar» — tanlangan tuman+sanaga bog'lanadi */
function aiExtraPrefill(){
  const dist=$('aiDist').value||CUR.dDist||'';
  const date=$('aiDate').value||CUR.date;
  const src=(DB.extra[date]&&DB.extra[date][dist])||{};
  const g=k=>({cnt:(src[k]&&+src[k].cnt)||0, m3:(src[k]&&+src[k].m3)||0});
  CUR.aiExtra={duk:g('duk'),dxshx:g('dxshx'),obod:g('obod'),samo:g('samo')};
  renderAiExtraTbl();
}
function renderAiExtraTbl(){
  const e=CUR.aiExtra; if(!e||!$('aiExtraTbl')) return;
  const cell=(k,f)=>`<td><input type="number" min="0" value="${e[k][f]||0}" onchange="CUR.aiExtra['${k}']['${f}']=+this.value||0" style="width:72px"></td>`;
  $('aiExtraTbl').innerHTML=
    '<tr><th colspan="2">"Toza hudud" DUK</th><th colspan="2">DXSH, klaster va xususiy — qo\'lda qo\'shimcha</th><th colspan="2">Obodonlashtirish boshqarmalari</th><th colspan="2">O\'z chiqindi (samovivoz)</th></tr>'+
    '<tr><th>qatnov</th><th>m³</th><th>qatnov</th><th>m³</th><th>qatnov</th><th>m³</th><th>qatnov</th><th>m³</th></tr>'+
    `<tr>${cell('duk','cnt')}${cell('duk','m3')}${cell('dxshx','cnt')}${cell('dxshx','m3')}${cell('obod','cnt')}${cell('obod','m3')}${cell('samo','cnt')}${cell('samo','m3')}</tr>`;
}
function aiConfirm(){
  const dist=$('aiDist').value||CUR.dDist;
  const date=$('aiDate').value||CUR.date;
  DB.journal[date]=DB.journal[date]||{};
  DB.journal[date][dist]=DB.journal[date][dist]||[];
  // TAKROR-HIMOYA: xuddi shu qatorlar to'plami daftarda allaqachon bo'lsa (rasm qayta qo'shilyapti) — ogohlantiramiz.
  // Ilgari bu himoya yo'q edi va bitta rasm bir necha marta qo'shilib, hisobotda «Daftar 9 / GPS 5» kabi tafovutlar chiqarardi.
  const existing=DB.journal[date][dist];
  if(existing.length && CUR.aiRows.length){
    const mkKey=(p,drv,m3)=>vkey(p)+'|'+String(drv||'').trim().toLowerCase()+'|'+(+m3||0);
    const have={}; existing.forEach(r=>{const kk=mkKey(r.plate,r.driver,r.m3);have[kk]=(have[kk]||0)+1;});
    const inc={}; CUR.aiRows.forEach(r=>{const p=resolveFullPlate(r.plate,date,dist)||r.plate;const kk=mkKey(p,r.driver,r.m3);inc[kk]=(inc[kk]||0)+1;});
    const allDup=Object.entries(inc).every(([kk,c])=>(have[kk]||0)>=c);
    if(allDup){
      if(!confirm(`DIQQAT! Qo'shmoqchi bo'lgan ${CUR.aiRows.length} ta qator (raqam + haydovchi + m³ bo'yicha) AYNAN shu ko'rinishda daftarda ALLAQACHON bor.\n\nBu rasm avval qo'shilgan bo'lishi mumkin — yana qo'shilsa, qatnovlar IKKI MARTA sanaladi!\n\nBaribir qo'shilsinmi?`)){
        closeAi(); CUR.aiRows=[];
        toast('jMsg',"ℹ️ Qo'shish bekor qilindi — takrorlanishning oldi olindi. Mavjud qatorlar «Kunlik daftar» jadvalida turibdi.",'info');
        return;
      }
    }
  }
  snap('AI daftar yuklash');
  let n=0,skip=0;
  CUR.aiRows.forEach(r=>{
    const plate=resolveFullPlate(r.plate,date,dist); // "19" kabi qisqa yozuvni O'SHA KUN GPS/reestr asosida TO'LIQ raqamga aylantiradi
    if(plate){ DB.journal[date][dist].push({...r,plate}); regVehicle(plate,r.driver,r.m3); n++; }
    else skip++; // TUZATISH: ilgari raqamsiz qatorlar jimgina yo'qolardi — endi soni aytiladi
  });
  // Modal ichida yozilgan «Hisobot jadvali uchun manbalar» — o'sha kun/tumanning DB.extra siga saqlanadi
  let exSaved=false;
  if(CUR.aiExtra){
    const anyVal=['duk','dxshx','obod','samo'].some(k=>CUR.aiExtra[k].cnt||CUR.aiExtra[k].m3);
    const hadOld=DB.extra[date]&&DB.extra[date][dist];
    if(anyVal||hadOld){
      DB.extra[date]=DB.extra[date]||{};
      DB.extra[date][dist]=Object.assign(DB.extra[date][dist]||{},JSON.parse(JSON.stringify(CUR.aiExtra)));
      exSaved=anyVal;
    }
    CUR.aiExtra=null;
  }
  CUR.aiRows=[];closeAi();dirty();
  // TUZATISH (v7.0): ilgari sana HAR DOIM AI aniqlagan kunga o'tkazilardi. Agar joriy sanada
  // ALLAQACHON GPS yozuvlari bo'lsa, bu o'sha GPS yozuvlarini ko'rinishdan chiqarib yuborardi
  // ("GPS yozuvi yo'qoldi" degan xato taassurot — aslida u DB da eski sanada turardi, faqat
  // sana boshqa kunga almashgani uchun ko'rinmasdi). Endi bunday holatda sana o'zgartirilmaydi.
  let dateChanged=false, blockedSwitch=false;
  if(CUR.date!==date){
    if(dayHasGps(CUR.date)){
      blockedSwitch=true;
    }else{
      CUR.date=date;$('curDate').value=date;dateChanged=true;
    }
  }
  CUR.dDist=dist;
  renderAll();
  if(dateChanged) flashDate();
  const blockedMsg=blockedSwitch?` · ⚠️ Diqqat: joriy sana (${CUR.date.split('-').reverse().join('.')})da GPS yozuvlari bor, shuning uchun sana avtomatik ${date.split('-').reverse().join('.')}ga o'TKAZILMADI (GPS yozuvi yo'qolib qolmasin uchun) — daftar yozuvi ${date.split('-').reverse().join('.')} kuniga saqlandi, ko'rish uchun sanani qo'lda tanlang.`:'';
  toast('jMsg',`✅ ${n} ta qatnov daftarga qo'shildi: ${distName(dist)} · ${date.split('-').reverse().join('.')}${exSaved?` · 📋 hisobot manbalari ham yozildi (Jamlanma → MA'LUMOT da ko'rinadi)`:''}${skip?` · ⚠️ ${skip} ta qator raqamsiz bo'lgani uchun qo'shilmadi — daftar bo'limida qo'lda kiriting`:''}${blockedMsg}`, (skip||blockedSwitch)?'info':'ok');
  setTimeout(()=>runReconcile(true,true),1200); // xato yozilgan raqamlarni GPS bilan moslashtirib ko'ramiz
}
function aiAddRow(){CUR.aiRows.push({plate:'',driver:'',m3:7,time:''});renderAiModal();}
function closeAi(){$('aiOverlay').classList.remove('show');}

/* ==================== GPS ==================== */
let GPS_TEXNIKA_SKIP=0;
function gpsSig(plate,tin,geozone){return vkey(plate)+'|'+String(tin||'')+'|'+(distForGeo(geozone)||geoNorm(geozone||''));}
function gpsAddRows(rows){
  snap('GPS yuklash');
  // Aniq tuman tanlansa — barcha yozuvlar shu tumanga biriktiriladi.
  // Aks holda geozonadan tuman aniqlanadi. Reestrda yo'q mashina ham GPS sifatida saqlanadi.
  const force=($('gpsForceDist')&&$('gpsForceDist').value)||'';
  let n=0, dup=0, dates={}, dupDates={};
  const seenByDay={};

  for(const r of rows){
    if(!r.plate||!r.tin) continue;

    let gpsDist=force || distForGeo(r.geozone) || '';
    if(force){
      if(r.geozone) DB.meta.geoMap[geoNorm(r.geozone)]=force;
      else {
        r.geozone=distName(force)+" (qo'lda tanlangan)";
        DB.meta.geoMap[geoNorm(r.geozone)]=force;
      }
    }

    DB.gps[r.tin.date]=DB.gps[r.tin.date]||[];
    const dayArr=DB.gps[r.tin.date];

    // O(n) duplicate tekshiruv: katta GPS fayllarda eski O(n²) some() o'rniga Set.
    let seen=seenByDay[r.tin.date];
    if(!seen){
      seen=new Map();
      dayArr.forEach((x,ix)=>{const k0=gpsSig(x.plate,x.tin,x.geozone);if(!seen.has(k0))seen.set(k0,ix);});
      seenByDay[r.tin.date]=seen;
    }
    const rTout=r.tout?r.tout.time:'';
    const sig=gpsSig(r.plate,r.tin.time,r.geozone);
    if(seen.has(sig)){
      const ex=dayArr[seen.get(sig)]; if(ex&&rTout&&!ex.tout)ex.tout=rTout;
      dup++; dupDates[r.tin.date]=(dupDates[r.tin.date]||0)+1;
      continue;
    }
    seen.set(sig,dayArr.length);

    dayArr.push({
      plate:r.plate,
      tin:r.tin.time,
      tout:r.tout?r.tout.time:'',
      geozone:r.geozone||''
    });

    // GPSda topilmagan mashinani ham ochiq mashina sifatida ro'yxatga olamiz.
    // Geozona/tanlangan tuman ma'lum bo'lsa, uning biriktirilgan tumanini ham saqlaymiz.
    const reg=lookupVehicleRegistry(r.plate);
    const m3=reg&&reg.m3?reg.m3:7;
    regVehicle(r.plate,'',m3);
    const vk=vehKeyOf(r.plate)||r.plate;
    DB.vehicles[vk]=Object.assign({},DB.vehicles[vk]||{},{
      m3,
      homeDist:(DB.vehicles[vk]&&DB.vehicles[vk].homeDist)||gpsDist||'',
      cat:(DB.vehicles[vk]&&DB.vehicles[vk].cat)||'chiqindi',
      gpsOnly:!reg
    });

    dates[r.tin.date]=(dates[r.tin.date]||0)+1; n++;
  }

  // GPS yuklangach og'ir hisobotlarni har qator uchun emas, bir marta qayta chizamiz.
  const pickDates=n?dates:dupDates;
  const best=Object.entries(pickDates).sort((a,b)=>b[1]-a[1])[0];
  let switched=false, blockedSwitch=false;
  if(best && best[0]!==CUR.date){
    if(dayHasJournal(CUR.date)){
      blockedSwitch=true;
    }else{
      CUR.date=best[0];
      const cd=document.getElementById('curDate'); if(cd) cd.value=best[0];
      switched=true;
      flashDate();
    }
  }
  CUR.gDist=force||'all';
  dirty(); renderAll();

  const fd=d=>d.split('-').reverse().join('.');
  const ds=Object.entries(dates).map(([d,c])=>`${fd(d)}: ${c} ta`).join(', ');
  const dds=Object.entries(dupDates).map(([d,c])=>`${fd(d)}: ${c} ta`).join(', ');
  const tex=GPS_TEXNIKA_SKIP; GPS_TEXNIKA_SKIP=0;
  const blockedMsg=blockedSwitch?` · ⚠️ Diqqat: joriy sana (${fd(CUR.date)})da DAFTAR yozuvlari bor, shuning uchun sana avtomatik ${fd(best[0])}ga o'TKAZILMADI — GPS ${fd(best[0])} kuniga saqlandi, ko'rish uchun sanani qo'lda tanlang.`:'';
  toast('gMsg',
    n?`✅ ${n} ta GPS qatnov yuklandi (${ds})${force?` · 📍 barchasi ${distName(force)}ga biriktirildi`:''}${dup?` · ${dup} ta takror o'tkazib yuborildi`:''}${tex?` · 🚜 ${tex} ta poligon texnikasi qatnov emasligi uchun hisobga olinmadi`:''}${switched?` · 📅 Sana avtomatik ${fd(CUR.date)} ga o'tkazildi — yozuvlar quyida`:''}${blockedMsg}`
      :(dup?`ℹ️ Bu yozuvlar ilgari yuklangan va dasturda saqlanib turibdi (${dds}) — takror qo'shilmadi, hech narsa yo'qolmagan.${blockedMsg} Boshqa kunlarni «Ma'lumotli kunlar» ro'yxatidan yoki «GPS tahlili» bo'limidan ko'ring.`
          :'Qatnov topilmadi — ustunlarni tekshiring'),
    n?'ok':'info');

  // GPS yuklash Kunlik daftarga TEGMAYDI (ilgari bu yerda avtomatik reconcile qatorlarni boshqa tumanga ko'chirib yuborardi).
  // Tafovutlar «Solishtirish» bo'limida ko'rinadi; tuzatish faqat «avto-moslash» tugmasi bilan, tasdiq so'ralib bajariladi.
}
function gpsXlsx(inp){
  const f=inp.files[0]; inp.value=''; if(!f)return;
  if(!__libXlsx()){toast('gMsg','Excel kutubxonasi yuklanmadi (internet kerak). Nusxalab tashlash usulidan foydalaning.','err');return;}
  const rd=new FileReader();
  rd.onload=e=>{
    try{
      const wb=XLSX.read(e.target.result,{type:'array',cellDates:true});
      let all=[];
      const skippedSheets=[];
      for(const sn of wb.SheetNames){
        const rows=XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,raw:true});
        // find header row
        // MUHIM (v7.1): Wialon eksportlarida ustun nomlari hisobot turiga qarab farq qilishi mumkin
        // ("Вход/Выход", "Въезд/Выезд", "Дата/время входа" va h.k.) — shuning uchun bir nechta
        // sinonim so'z qo'shildi, aks holda ba'zi Wialon fayllari "ustun topilmadi" deb rad etilardi.
        let hi=-1,ci={};
        for(let i=0;i<Math.min(rows.length,20);i++){
          const low=(rows[i]||[]).map(c=>String(c||'').toLowerCase().trim());
          const g=low.findIndex(c=>c.includes('группировка')||c.includes('машина')||c.includes('объект')||c.includes('транспорт'));
          const vin=low.findIndex(c=>c.includes('время входа')||c.includes('дата/время входа')||c.includes('вход')||c.includes('въезд'));
          if(g>-1&&vin>-1){
            hi=i; ci={g,vin,
              vout:low.findIndex(c=>c.includes('время выхода')||c.includes('дата/время выхода')||c.includes('выход')||c.includes('выезд')),
              geo:low.findIndex(c=>c.includes('геозона')||c.includes('geozona')||c.includes('зона'))};
            break;
          }
        }
        if(hi<0){ skippedSheets.push(sn); continue; }
        for(let i=hi+1;i<rows.length;i++){
          const r=rows[i]; if(!r) continue;
          if(POLIGON_TEXNIKA_RE.test(String(r[ci.g]||''))){GPS_TEXNIKA_SKIP++;continue;} // погрузчик va sh.k. — qatnov emas
          const groupingRaw=String(r[ci.g]||'').trim(); const tin=parseDT(r[ci.vin]);
          const geoZ=ci.geo>-1?String(r[ci.geo]||''):'';
          const plate=resolveFullPlate(extractPlate(groupingRaw),null,distForGeo(geoZ)||'');
          if(!plate||!tin||!/\d/.test(plate)) continue;
          all.push({plate,tin,tout:ci.vout>-1?parseDT(r[ci.vout]):null,geozone:geoZ});
        }
      }
      if(!all.length){
        const detail=skippedSheets.length?` Tekshirilgan varaqlar: ${skippedSheets.join(', ')}.`:'';
        toast('gMsg','«Группировка / Время входа» ustunlari topilmadi.'+detail+' Wialon\'dan to\'g\'ridan-to\'g\'ri chiqargan «Полигон» hisobotini yuklang.','err');
        return;
      }
      gpsAddRows(all);
    }catch(err){toast('gMsg','Faylni o\'qib bo\'lmadi: '+err.message,'err');}
  };
  rd.readAsArrayBuffer(f);
}
function ddmm(iso){ return /^\d{4}-\d{2}-\d{2}$/.test(iso||'')?iso.split('-').reverse().join('.'):(iso||''); }
// ==================== DAVR HISOBOT (fayldan, alohida — DB.gps'ga TA'SIR QILMAYDI) ====================
// Bu — mustaqil hisoblagich: foydalanuvchi Excel faylni to'g'ridan-to'g'ri shu yerga yuklaydi,
// tuman + sana oralig'i tanlanadi, fayl ICHIDAGI mos qatorlar sanaladi (dublikat TEKSHIRILMAYDI —
// foydalanuvchi aynan shunday so'radi: "Excel fayldagi qator soni — hech qanday filtrsiz").
function renderDavr(){
  const selD=$('drDist')?$('drDist').value:'';
  if($('drDist')) $('drDist').innerHTML=activeDistricts().map(d=>`<option value="${d.id}" ${d.id===selD?'selected':''}>${esc(d.name)}</option>`).join('');
  if($('drFrom')&&!$('drFrom').value) $('drFrom').value=CUR.date.slice(0,8)+'01';
  if($('drTo')&&!$('drTo').value) $('drTo').value=CUR.date;
}
function periodReportXlsx(inp){
  const f=inp.files[0]; inp.value=''; if(!f) return;
  if(!__libXlsx()){toast('drMsg','Excel kutubxonasi yuklanmadi (internet kerak).','err');return;}
  const distId=$('drDist').value, from=$('drFrom').value, to=$('drTo').value;
  if(!distId){toast('drMsg','Avval tumanni tanlang.','err');return;}
  if(!from||!to){toast('drMsg','Sana oralig\'ini (dan/gacha) to\'liq kiriting.','err');return;}
  const rd=new FileReader();
  rd.onload=e=>{
    try{
      const wb=XLSX.read(e.target.result,{type:'array',cellDates:true});
      let n=0, sheetsUsed=0;
      for(const sn of wb.SheetNames){
        const rows=XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,raw:true});
        let hi=-1,ci={};
        for(let i=0;i<Math.min(rows.length,20);i++){
          const low=(rows[i]||[]).map(c=>String(c||'').toLowerCase().trim());
          const g=low.findIndex(c=>c.includes('группировка')||c.includes('машина')||c.includes('объект')||c.includes('транспорт'));
          const vin=low.findIndex(c=>c.includes('время входа')||c.includes('дата/время входа')||c.includes('вход')||c.includes('въезд'));
          if(g>-1&&vin>-1){
            hi=i; ci={g,vin,
              geo:low.findIndex(c=>c.includes('геозона')||c.includes('geozona')||c.includes('зона'))};
            break;
          }
        }
        if(hi<0) continue;
        sheetsUsed++;
        for(let i=hi+1;i<rows.length;i++){
          const r=rows[i]; if(!r) continue;
          const tin=parseDT(r[ci.vin]); if(!tin||!tin.date) continue;
          if(tin.date<from||tin.date>to) continue;
          const geo=ci.geo>-1?String(r[ci.geo]||''):'';
          if(distForGeo(geo)!==distId) continue;
          n++;
        }
      }
      const el=$('drResult');
      if(!sheetsUsed){
        toast('drMsg','«Группировка / Время входа» ustunlari topilmadi — Wialon\'dan chiqargan «Полигон» hisobotini yuklang.','err');
        el.innerHTML='';
        return;
      }
      toast('drMsg',`✅ Fayl o'qildi.`,'ok');
      el.innerHTML=`<div class="kpi" style="display:inline-block;min-width:320px"><div class="v">${distName(distId)}, ${ddmm(from)} – ${ddmm(to)}: ${n} birlik</div></div>`;
    }catch(err){toast('drMsg','Faylni o\'qib bo\'lmadi: '+err.message,'err');}
  };
  rd.readAsArrayBuffer(f);
}
// Excel'dan to'g'ridan-to'g'ri NUSXA OLIB (Ctrl+C/Ctrl+V) joylashtirilgan qatorlarni sanaydi —
// fayl yuklashning muqobili, xuddi shu «Davr hisobot» hisoblagichi uchun (gpsPaste bilan bir xil
// mantiqda qator ichidan sana/vaqt va geozonani topadi).
function periodReportPaste(){
  const distId=$('drDist').value, from=$('drFrom').value, to=$('drTo').value;
  if(!distId){toast('drMsg','Avval tumanni tanlang.','err');return;}
  if(!from||!to){toast('drMsg','Sana oralig\'ini (dan/gacha) to\'liq kiriting.','err');return;}
  const lines=($('drPaste').value||'').split(/\n+/).filter(l=>l.trim());
  if(!lines.length){toast('drMsg','Avval Excel jadvalidan qatorlarni nusxalab, maydonga joylashtiring.','err');return;}
  let n=0;
  for(const ln of lines){
    const cells=ln.split('\t').map(s=>s.trim());
    if(cells.length<2) continue;
    let tin=null;
    for(const c of cells){ const p=parseDT(c); if(p&&p.time){tin=p;break;} }
    if(!tin||!tin.date) continue;
    if(tin.date<from||tin.date>to) continue;
    let geo='';
    for(let i=cells.length-1;i>=0;i--){
      const c=cells[i];
      if(c.length>8 && !parseDT(c) && !/^[\d\s.,:%-]+(км|km)?$/i.test(c)){geo=c;break;}
    }
    if(distForGeo(geo)!==distId) continue;
    n++;
  }
  $('drPaste').value='';
  if(!n){
    toast('drMsg','Mos qator topilmadi — nusxalangan matnda sana/vaqt va geozona ustunlari borligini, tuman va sana oralig\'ini tekshiring.','err');
    $('drResult').innerHTML='';
    return;
  }
  toast('drMsg','✅ Matn o\'qildi.','ok');
  $('drResult').innerHTML=`<div class="kpi" style="display:inline-block;min-width:320px"><div class="v">${distName(distId)}, ${ddmm(from)} – ${ddmm(to)}: ${n} birlik</div></div>`;
}
// ==================== UMUMIY JURNAL (mashina-mashina emas, JAMI son — «Kunlik daftar»dan MUSTAQIL) ====================
function aggAdd(){
  const date=$('uaDate').value, dist=$('uaDist').value, cnt=+$('uaCnt').value||0, m3=+$('uaM3').value||0;
  const plates=($('uaPlates')?$('uaPlates').value:'').split(/[,;\n]+/).map(s=>s.trim()).filter(Boolean);
  if(!date){toast('uaMsg','Sanani tanlang.','err');return;}
  if(!dist){toast('uaMsg','Tumanni tanlang.','err');return;}
  snap('Umumiy jurnal yozuvi');
  DB.aggJournal[date]=DB.aggJournal[date]||{};
  DB.aggJournal[date][dist]={cnt,m3,plates};
  setAggExtra(date,dist,cnt,m3); // MUHIM: shu son "Jamlanma (MA'LUMOT)" rasmiy hisobotiga ham (DXSH ustuniga) tushadi
  dirty(); renderAll();
  if($('uaPlates')) $('uaPlates').value='';
  toast('uaMsg',`✅ Saqlandi: ${distName(dist)}, ${ddmm(date)} — ${cnt} ta mashina, ${m3} m³${plates.length?` · ${plates.length} ta raqam GPS bilan solishtirildi`:''} · 📋 «Jamlanma (MA'LUMOT)» hisobotiga ham qo'shildi (${ddmm(date)} kunini tanlab ko'ring)`,'ok');
}
function setAggExtra(date,distId,cnt,m3){
  // «Umumiy jurnal»da kiritilgan son — «Qo'shimcha manbalar»dagi DXSH (dxshx) maydoniga yoziladi,
  // shu orqali rasmiy «Jamlanma (MA'LUMOT)» hisoboti (fullTotals) buni AVTOMATIK hisobga oladi.
  // DIQQAT: agar shu kun+tuman uchun «Kunlik daftar»da ALLAQACHON mashina-mashina yozuv bo'lsa,
  // ularning soni bilan bu yerdagi son QO'SHILIB ketadi (ikki marta hisoblanadi) — shuning uchun
  // bitta kun+tuman uchun FAQAT bitta usuldan (yoki Kunlik daftar, yoki Umumiy jurnal) foydalaning.
  DB.extra[date]=DB.extra[date]||{};
  const day=DB.extra[date];
  day[distId]=day[distId]||{duk:{cnt:0,m3:0},dxshx:{cnt:0,m3:0},obod:{cnt:0,m3:0},samo:{cnt:0,m3:0}};
  day[distId].dxshx={cnt:+cnt||0,m3:+m3||0};
}
function aggDel(date,dist){
  if(!confirm(`${distName(dist)}, ${ddmm(date)} yozuvi o'chirilsinmi? («Jamlanma (MA'LUMOT)» hisobotidagi mos son ham 0 ga qaytariladi)`)) return;
  snap('Umumiy jurnal yozuvini o\'chirish');
  delete DB.aggJournal[date][dist];
  if(!Object.keys(DB.aggJournal[date]).length) delete DB.aggJournal[date];
  setAggExtra(date,dist,0,0);
  dirty(); renderAll();
}
function gpsCountForDayDist(date,distId){
  const list=DB.gps[date]||[];
  return list.filter(r=>distForGeo(r.geozone)===distId).length;
}
// Umumiy jurnalga qo'lda yozilgan ANIQ mashina raqamlarini (agar kiritilgan bo'lsa) shu kun+tuman
// uchun yuklangan GPS ma'lumoti bilan bittama-bitta solishtiradi — qaysi biri GPSda topilgani va
// qaysi biri topilmagani ko'rinsin uchun.
function plateInGpsForDayDist(date,distId,plate){
  const list=DB.gps[date]||[];
  const plateHasLetters=/[A-Za-z]/.test(String(plate||''));
  if(plateHasLetters){
    return list.some(r=>{
      const rf=extractPlate(r.plate)||r.plate||'';
      const match=/[A-Za-z]/.test(rf) ? normPlate(rf)===normPlate(plate) : ckey(r.plate)===ckey(plate);
      return match && distForGeo(r.geozone)===distId;
    });
  }
  const key=ckey(plate);
  return list.some(r=>ckey(r.plate)===key && distForGeo(r.geozone)===distId);
}
function aggPlatesCell(date,distId,plates){
  if(!plates||!plates.length) return '<span style="color:var(--ink2)">—</span>';
  const checked=plates.map(p=>({p,ok:plateInGpsForDayDist(date,distId,p)}));
  const okN=checked.filter(x=>x.ok).length, badN=checked.length-okN;
  const summary=`${plates.length} ta &nbsp; ✅${okN}${badN?` / ❌${badN}`:''}`;
  const list=checked.map(x=>`${x.ok?'✅':'❌'} ${esc(x.p)}${x.ok?'':' — GPS tasdiqlamadi'}`).join('<br>');
  return `<details><summary style="cursor:pointer">${summary}</summary><div style="margin-top:4px;font-size:12.5px">${list}</div></details>`;
}
function renderUmumJurnal(){
  const selD=$('uaDist')?$('uaDist').value:'';
  if($('uaDist')) $('uaDist').innerHTML=activeDistricts().map(d=>`<option value="${d.id}" ${d.id===selD?'selected':''}>${esc(d.name)}</option>`).join('');
  if(!$('uaDate').value) $('uaDate').value=CUR.date;
  const tb=$('uaTbl').querySelector('tbody');
  const rows=[];
  Object.keys(DB.aggJournal).sort().reverse().forEach(date=>{
    Object.keys(DB.aggJournal[date]).forEach(distId=>{
      const rec=DB.aggJournal[date][distId];
      const gps=gpsCountForDayDist(date,distId);
      const kam=gps-(rec.cnt||0);
      rows.push({date,distId,rec,gps,kam});
    });
  });
  rows.sort((a,b)=> a.date<b.date?1:a.date>b.date?-1:distName(a.distId).localeCompare(distName(b.distId)));
  const totCnt=rows.reduce((s,r)=>s+(r.rec.cnt||0),0);
  const totM3=rows.reduce((s,r)=>s+(r.rec.m3||0),0);
  const totGps=rows.reduce((s,r)=>s+(r.gps||0),0);
  const totKam=totGps-totCnt;
  const totRow=rows.length?`<tr style="font-weight:700;background:#f3f1e7"><td colspan="2">JAMI</td>
      <td style="text-align:center">${totCnt}</td>
      <td style="text-align:center">${totM3}</td>
      <td style="text-align:center">${totGps}</td>
      <td style="text-align:center;color:${totKam>0?'var(--bad)':totKam<0?'var(--warn)':'var(--ok)'}">${totKam>0?'+':''}${totKam}</td>
      <td></td><td></td></tr>`:'';
  tb.innerHTML='<tr><th>Sana</th><th>Tuman</th><th>Mashinalar soni (Jurnal)</th><th>Hajm, m³</th><th>GPS qatnov soni</th><th>Kamomad (GPS−Jurnal)</th><th>Mashina raqamlari</th><th></th></tr>'+
    (rows.length?rows.map(r=>`<tr>
      <td>${ddmm(r.date)}</td>
      <td>${esc(distName(r.distId))}</td>
      <td style="text-align:center">${r.rec.cnt||0}</td>
      <td style="text-align:center">${r.rec.m3||0}</td>
      <td style="text-align:center">${r.gps}</td>
      <td style="text-align:center;font-weight:700;color:${r.kam>0?'var(--bad)':r.kam<0?'var(--warn)':'var(--ok)'}">${r.kam>0?'+':''}${r.kam}</td>
      <td>${aggPlatesCell(r.date,r.distId,r.rec.plates)}</td>
      <td><button class="btn danger sm" onclick="aggDel('${r.date}','${r.distId}')">✕</button></td>
    </tr>`).join(''):'<tr><td colspan="8" style="text-align:center;color:var(--ink2)">Hali yozuv kiritilmagan — yuqoridagi maydonlarga sana, tuman, mashinalar soni va hajmni kiritib «＋ Qo\'shish» tugmasini bosing.</td></tr>')
    +totRow;
  renderYigma();
}
// «Yig'ma hisobot» — tanlangan tuman (yoki barcha tumanlar) + sana oralig'i bo'yicha «Umumiy jurnal»
// yozuvlarining JAMI sonini chiqaradi.
function renderYigma(){
  if(!$('ymDist')) return;
  const selD=$('ymDist').value||'all';
  $('ymDist').innerHTML='<option value="all">🌐 Barcha tumanlar</option>'+activeDistricts().map(d=>`<option value="${d.id}" ${d.id===selD?'selected':''}>${esc(d.name)}</option>`).join('');
  if(!$('ymFrom').value) $('ymFrom').value=CUR.date.slice(0,8)+'01';
  if(!$('ymTo').value) $('ymTo').value=CUR.date;
  const dist=$('ymDist').value||'all', from=$('ymFrom').value, to=$('ymTo').value;
  let cnt=0,m3=0,gps=0;
  Object.keys(DB.aggJournal).forEach(date=>{
    if(date<from||date>to) return;
    Object.keys(DB.aggJournal[date]).forEach(distId=>{
      if(dist!=='all'&&distId!==dist) return;
      const rec=DB.aggJournal[date][distId];
      cnt+=rec.cnt||0; m3+=rec.m3||0;
      gps+=gpsCountForDayDist(date,distId);
    });
  });
  const kam=gps-cnt;
  const label=dist==='all'?'Barcha tumanlar':distName(dist);
  $('ymResult').innerHTML=`<div class="kpi" style="display:inline-block;min-width:460px"><div class="v" style="font-size:15.5px;line-height:1.6">${esc(label)}, ${ddmm(from)} – ${ddmm(to)}:<br>Jami <b>${cnt}</b> ta mashina, <b>${m3}</b> m³ &nbsp;·&nbsp; GPS <b>${gps}</b> ta qatnov &nbsp;·&nbsp; Kamomad <b style="color:${kam>0?'var(--bad)':kam<0?'var(--warn)':'var(--ok)'}">${kam>0?'+':''}${kam}</b></div></div>`;
}
// ==================== TASHRIFLAR HISOBOT (mustaqil — DB.gps'ga TA'SIR QILMAYDI) ====================
// Wialon'ning BATAFSIL (har bir kirish-chiqish alohida qator) hisobotini o'qiydi, geozona matnidan
// tumanni AVTOMATIK aniqlaydi va tuman bo'yicha DB.visits ichiga DOIMIY saqlaydi (autosave orqali),
// shu tufayli keyinchalik faylsiz ham, faqat tuman+sana tanlab, oldingi tashriflarni qidirib ko'rish mumkin.
let VISIT_DATA=[];  // [{plate,tin:{date,time},toutStr,geozone,duration,probeg}] — joriy yuklangan fayl keshi (faqat "hozir nechta o'qildi" xabari uchun)
/*__VDUP__*/ function visitDistKey(distId,r){ return normPlate(r.plate)+'|'+r.tin.date+'|'+r.tin.time; }  // tumandan MUSTAQIL kalit: eski/yangi tuman kodidagi bir xil tashrif takror hisoblanadi
function visitResolveDistrict(r){
  // 1) Eng ishonchli manba — GPS geozonasi.
  let d=distForGeo(r.geozone);
  if(d) return d;

  // 2) Geozonada tuman nomi bo'lmasa, mashinaning DXSH reestridagi tumanidan aniqlaymiz.
  // Masalan, «Анд-Обод»ning Xo'jaoboddagi mashinalari geozonada faqat «Анд-Обод»
  // deb chiqishi mumkin; bunday qatorlar endi yo'qolmaydi.
  const m=mchjForVisit(r);
  if(m && m.tumanId && activeDistricts().some(x=>x.id===m.tumanId)) return m.tumanId;

  // 3) Wialon grouping ichida tuman nomi bo'lsa.
  d=distForGeo(r.grouping);
  if(d) return d;
  return null;
}
function visitMergeIntoDB(rows){
  DB.visits=DB.visits||{};
  const seen=new Set();
  Object.keys(DB.visits).forEach(id=>(DB.visits[id]||[]).forEach(r=>seen.add(visitDistKey(id,r))));
  let added=0, unassigned=0;
  const selectedDist=($('vrDist')?.value||'__all');
  rows.forEach(r=>{
    let distId=visitResolveDistrict(r);

    // Faqat foydalanuvchi ANIQ tuman tanlagan bo'lsa va GPS/DXSH/grouping orqali aniqlab
    // bo'lmasa, tanlangan tuman fallback sifatida ishlatiladi.
    if(!distId && selectedDist!=='__all' && activeDistricts().some(d=>d.id===selectedDist)) distId=selectedDist;

    if(!distId){ unassigned++; return; }
    const key=visitDistKey(distId,r);
    if(seen.has(key)) return;
    seen.add(key);
    (DB.visits[distId]=DB.visits[distId]||[]).push(r);
    added++;
  });
  if(added){ invalidateVisitCache(); dirty(); }
  return {added,unassigned};
}

function visitDetectDist(rows){
  const cnt={};
  rows.forEach(r=>{ const d=distForGeo(r.geozone); if(d) cnt[d]=(cnt[d]||0)+1; });
  let best=null,bc=0;
  Object.keys(cnt).forEach(k=>{ if(cnt[k]>bc){bc=cnt[k];best=k;} });
  return best;
}
function visitParseRowsFromSheetRows(rows,out){
  // Wialon/Excel eksportlari ustun nomi va joylashuvi har xil bo‘lishi mumkin.
  // Avval sarlavha orqali aniqlaymiz, topilmasa qator ichidan avtomatik izlaymiz.
  const normH=v=>String(v??'').toLowerCase().replace(/[\u00a0\r\n]+/g,' ').replace(/[«»“”"'`]/g,'').replace(/[_:;|/\\-]+/g,' ').replace(/\s+/g,' ').trim();
  const has=(x,arr)=>arr.some(k=>x===k || x.includes(k));
  let hi=-1,ci={};
  const maxHeader=Math.min(rows.length,60);
  for(let i=0;i<maxHeader;i++){
    const low=(rows[i]||[]).map(normH);
    let g=low.findIndex(c=>has(c,['группировка','машина','объект','транспорт','автомобиль','vehicle','машины','гос номер','госномер','номер машины','давлат раками','davlat raqami']));
    let vin=low.findIndex(c=>has(c,['время входа','дата время входа','дата/время входа','вход','въезд','въезд в','entry','time in','kirish vaqti','kirish']));
    if(g>-1 && vin>-1){
      hi=i;
      ci={g,vin,
        vout:low.findIndex(c=>has(c,['время выхода','дата время выхода','дата/время выхода','выход','выезд','exit','time out','chiqish vaqti','chiqish'])),
        geo:low.findIndex(c=>has(c,['геозона','geozona','гео зона','зона','географическая зона','poligon','polygon'])),
        dur:low.findIndex(c=>has(c,['длительность','davomiylik','duration','продолжительность'])),
        km:low.findIndex(c=>has(c,['пробег','probeg','км','km','mileage','masofa']))};
      break;
    }
  }

  // Sarlavhasiz yoki noodatiy Excel: har bir qatordan sana/vaqt + mashina + geozona qidiramiz.
  if(hi<0){
    let found=0;
    for(let i=0;i<rows.length;i++){
      const r=rows[i]||[]; if(!r.length) continue;
      if(POLIGON_TEXNIKA_RE.test(r.map(x=>String(x??'')).join(' '))) continue;
      const cells=r.map(x=>String(x??'').trim());
      const dt=[];
      cells.forEach((c,idx)=>{const p=parseDT(c); if(p&&p.time) dt.push({idx,p});});
      if(!dt.length) continue;
      const tin=dt[0], tout=dt[1];
      let plate='';
      // 1-6 ustun ichidan haqiqiy davlat raqamini izlash; 1-2 xonali № ni olmaymiz.
      for(let k=0;k<Math.min(cells.length,6);k++){
        const q=extractPlate(cells[k]);
        if(q && /[A-Za-zА-Яа-яЁё]/.test(q) && /\d/.test(q)){plate=q;break;}
      }
      if(!plate) for(let k=0;k<Math.min(cells.length,6);k++){
        const q=extractPlate(cells[k]);
        if(q && /\d{3,}/.test(q)){plate=q;break;}
      }
      if(!plate) continue;
      let geo='';
      // sana/vaqtdan keyingi eng uzun matnli katakni geozona deb olamiz
      let best='';
      cells.forEach((c,idx)=>{
        if(dt.some(x=>x.idx===idx)) return;
        if(c.length>best.length && c.length>8 && !parseDT(c)) best=c;
      });
      geo=best;
      out.push({plate,grouping:cells[0]||plate,tin:tin.p,toutStr:tout?tout.p.time:'',geozone:geo,duration:'',probeg:''});
      found++;
    }
    return found>0;
  }

  let found=0;
  for(let i=hi+1;i<rows.length;i++){
    const r=rows[i]; if(!r) continue;
    if(POLIGON_TEXNIKA_RE.test(String(r[ci.g]||''))) continue;
    const groupingRaw=String(r[ci.g]??'').trim();
    const geoZ=ci.geo>-1?String(r[ci.geo]??'').trim():'';
    const plate=resolveFullPlate(extractPlate(groupingRaw),null,distForGeo(geoZ)||'');
    const tin=parseDT(r[ci.vin]);
    if(!plate||!tin||!tin.date||!/\d/.test(plate)) continue;
    const toutRaw=ci.vout>-1?r[ci.vout]:''; const toutP=parseDT(toutRaw);
    out.push({
      plate, grouping:groupingRaw||plate, tin,
      toutStr:toutP&&toutP.time?toutP.time:String(toutRaw??'').trim(),
      geozone:geoZ,
      duration:ci.dur>-1?String(r[ci.dur]??'').trim():'',
      probeg:ci.km>-1?String(r[ci.km]??'').trim():''
    });
    found++;
  }
  return found>0;
}
function visitFillDistSelect(){
  const sel=$('vrDist'); if(!sel) return;
  const cur=sel.value;
  const opts=['<option value="__all">🌐 Barchasi (aniqlangan tumanlar)</option>']
    .concat(activeDistricts().map(d=>`<option value="${d.id}">${esc(d.name)}</option>`));
  sel.innerHTML=opts.join('');
  if(cur && [...sel.options].some(o=>o.value===cur)) sel.value=cur;
}
function visitFillMchjSelect(){
  const sel=$('vrMchj'); if(!sel) return;
  const cur=sel.value||'__all';
  const opts=['<option value="__all">🏢 Barcha DXSH</option>']
    .concat((DB.mchj||[]).map(m=>`<option value="${esc(m.id)}">${esc(m.name)} — ${esc(distName(m.tumanId))}</option>`));
  sel.innerHTML=opts.join('');
  if(cur && [...sel.options].some(o=>o.value===cur)) sel.value=cur;
}


function visitAfterLoad(out,skipped){
  const {added,unassigned}=visitMergeIntoDB(out);
  VISIT_DATA=out;
  visitFillDistSelect();
  const auto=visitDetectDist(out);
  $('vrDist').value = auto || '__all';
  let msg=`✅ ${out.length} ta qator o'qildi, ${added} tasi saqlandi`+(added<out.length?` (${out.length-added} tasi avval ham saqlangan edi)`:'')+'.';
  if(unassigned) msg+=` ⚠️ ${unassigned} ta qatorning geozonasi hech qaysi tumanga mos kelmadi — «⚙️ Sozlamalar»da tuman kalit so'zlarini tekshiring.`;
  if(auto) msg+=` Tuman avtomatik aniqlandi: ${distName(auto)}.`;
  toast('vrMsg',msg,unassigned&&!added?'err':'ok');
  renderVisitReport();
}
function visitLoadXlsx(inp){
  const f=inp.files[0]; inp.value=''; if(!f) return;
  if(!__libXlsx()){toast('vrMsg','Excel kutubxonasi yuklanmadi (internet kerak). Nusxalab tashlash usulidan foydalaning.','err');return;}
  const rd=new FileReader();
  rd.onload=e=>{
    try{
      const wb=XLSX.read(e.target.result,{type:'array',cellDates:true});
      let out=[], used=0, skipped=[];
      for(const sn of wb.SheetNames){
        const rows=XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,raw:true});
        if(visitParseRowsFromSheetRows(rows,out)) used++; else skipped.push(sn);
      }
      if(!out.length){
        toast('vrMsg','«Группировка / Время входа» ustunlari topilmadi.'+(skipped.length?` Tekshirilgan varaqlar: ${skipped.join(', ')}.`:''),'err');
        return;
      }
      visitAfterLoad(out,skipped);
    }catch(err){toast('vrMsg','Faylni o\'qib bo\'lmadi: '+err.message,'err');}
  };
  rd.readAsArrayBuffer(f);
}
function visitLoadPaste(){
  const text=($('vrPaste').value||'').trim();
  if(!text){toast('vrMsg','Avval Excel jadvalidan qatorlarni nusxalab, maydonga joylashtiring.','err');return;}
  const rows=text.split(/\n+/).map(l=>l.split('\t'));
  let out=[];
  if(!visitParseRowsFromSheetRows(rows,out)){
    // sarlavhasiz nusxa bo'lishi mumkin — har qatordan sana/vaqt+geozonani evristik qidiramiz
    for(const cells of rows){
      const c=cells.map(s=>s.trim());
      if(c.length<3) continue;
      let tinIdx=-1, tin=null;
      for(let k=0;k<c.length;k++){ const p=parseDT(c[k]); if(p&&p.time){tinIdx=k;tin=p;break;} }
      if(!tin) continue;
      let toutStr='', geo='';
      for(let k=tinIdx+1;k<c.length;k++){
        const p=parseDT(c[k]);
        if(p&&p.time&&!toutStr){toutStr=p.time;continue;}
        if(c[k].length>8 && !p){geo=c[k];break;}
      }
      const plate=resolveFullPlate(extractPlate(c[0]),null,distForGeo(geo)||'');
      if(!plate||!/\d/.test(plate)) continue;
      out.push({plate,grouping:c[0]||plate,tin,toutStr,geozone:geo,duration:'',probeg:''});
    }
  }
  $('vrPaste').value='';
  if(!out.length){toast('vrMsg','Mos qator topilmadi — nusxalangan matnni tekshiring.','err');return;}
  visitAfterLoad(out,[]);
}
function visitInRed(hhmm){
  if(!hhmm||!/^\d{2}:\d{2}/.test(hhmm)) return false;
  const t=hhmm.slice(0,5);
  return (t>='01:00'&&t<='09:30') || (t>='18:00'&&t<='23:59');
}
const OY_UZ=['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'];
function visitDateRange(){
  let f=$('vrFrom')?$('vrFrom').value:'', t=$('vrTo')?$('vrTo').value:'';
  // TEZLIK: birinchi ochilishda butun baza (41 mingdan ortiq tashrif) emas, tanlangan kunning oxirgi 7 kuni ko'rsatiladi; xohlasangiz sanani tozalab «hammasi»ni ko'rasiz.
  if(!f && !t && !window.__vrDefSet && $('vrFrom') && $('vrTo')){ window.__vrDefSet=1; t=CUR.date; f=__isoShift(CUR.date,-6); $('vrFrom').value=f; $('vrTo').value=t; }
  return {from:f||null, to:t||null};
}
// Bir xil mashina (davlat raqami) BIR TUMANDA sozlamalardagi «qayta kirish oralig'i» (daqiqa,
// standart 35) ICHIDA qayta kirsa — bu GPS shovqini/glюkasi deb hisoblanadi: qator jadvalda
// ko'rsatiladi, lekin uning «Посещений» qiymati 0 bo'ladi (kunlik/oylik jamiga qo'shilmaydi).
// mergedGpsForDay funksiyasidagi mantiqqa o'xshash — faqat bu yerda qatorlar BIRLASHTIRILMAYDI,
// faqat sanaladigan/sanalmaydigan deb belgilanadi (r._cnt = 1 yoki 0).
/*__REENTRY_UNIFIED__*/ function visitGapMinutes(){ return (DB.meta.gpsMergeGap!=null && DB.meta.gpsMergeGap>=0) ? DB.meta.gpsMergeGap : 15; }
function computeVisitCounts(rows){
  const gapMin=visitGapMinutes();
  const groups={}; const __nm=noMergeSet(); let __uid=0; const __vg=vgKeyer((rows||[]).map(r=>r&&r.plate));
  rows.forEach(r=>{
    const k=(r._dist&&__nm.has(r._dist))?('\u0001'+(__uid++)):((r._dist||'')+'|'+__vg(r.plate));
    (groups[k]=groups[k]||[]).push(r);
    r._cnt=1; r._reentry=false;
  });
  Object.values(groups).forEach(list=>{
    list.sort((a,b)=>(a.tin.date+a.tin.time).localeCompare(b.tin.date+b.tin.time));
    let cur=null;
    list.forEach(r=>{
      const tinMin=toMin(r.tin.time);
      if(cur && r.tin.date===cur.date){
        const prevEnd=cur.toutMin!=null?cur.toutMin:cur.tinMin;
        if(tinMin!=null && prevEnd!=null && (tinMin-prevEnd)<=gapMin && (tinMin-prevEnd)>=-gapMin){
          // Qayta kirish alohida GPS tashrif sifatida SAQLANADI va 1 ta kirish hisoblanadi.
          // Faqat vizual ravishda «qayta kirish» deb belgilanadi.
          r._reentry=true;
          const toutMin=toMin(r.toutStr);
          if(toutMin!=null && (cur.toutMin==null||toutMin>cur.toutMin)) cur.toutMin=toutMin;
          return;
        }
      }
      cur={date:r.tin.date,tinMin,toutMin:toMin(r.toutStr)};
    });
  });
}

// ===== PERFORMANCE MODE: tashriflar jadvali uchun tezkor kesh + sahifalash =====
let VISIT_CACHE = new Map();
let VISIT_CACHE_VERSION = 0;
let VISIT_PAGE = 1;
const VISIT_PAGE_SIZE = 100;
function plateMatchExact(plate,q){
  // ANIQ MOSLIK: «031», «31», «60 031», «031 HBA», «60 031 HBA», «608 NBA», «60608NBA» — hammasi ishlaydi.
  // Boshidagi nollar (031, 024, 089…) tushib qolmaydi; faqat shu raqamli mashina chiqadi, o'xshashlari emas.
  const a=normPlate(plate), b=normPlate(q); if(!b) return true;
  if(a===b) return true;
  const qd=(b.match(/\d+/g)||[]).join(''), ql=b.replace(/\d/g,'');
  const pd=(a.match(/\d+/g)||[]).join(''), pl=a.replace(/\d/g,'');
  if(!qd) return ql.length>=2 && pl===ql;
  const okD=(qd.length<=3)?(ser3(plate)===qd.padStart(3,'0')):(pd===qd||pd.endsWith(qd));
  if(!okD) return false;
  if(ql) return pl===ql||pl.endsWith(ql)||pl.startsWith(ql);
  return true;
}
function invalidateVisitCache(){ VISIT_CACHE_VERSION++; VISIT_CACHE.clear(); }
function visitCacheKey(distId){
  const from=$('vrFrom')?.value||'', to=$('vrTo')?.value||'', plate=($('vrPlate')?.value||'').trim(), mchj=$('vrMchj')?.value||'__all', geo=$('vrGeo')?.value||'__all';
  return [VISIT_CACHE_VERSION,distId,from,to,plate,mchj,geo,visitGapMinutes(),pmScopeKey(),nmSig()].join('|');
}
function visitBuildCached(distId){
  const key=visitCacheKey(distId);
  const hit=VISIT_CACHE.get(key);
  if(hit) return hit;
  const out=visitBuild(distId);
  // Ekran va eksport orasida bir xil hisob-kitobdan foydalanish uchun qisqa muddatli kesh.
  VISIT_CACHE.set(key,out);
  if(VISIT_CACHE.size>8){ const first=VISIT_CACHE.keys().next().value; VISIT_CACHE.delete(first); }
  return out;
}
function visitScreenRows(D){
  let all=[];
  D.dates.slice().reverse().forEach(date=>groupRowsByVehicle(D.byDate[date],true).forEach(r=>all.push(Object.assign({},r,{_reportDate:date}))));
  return all;
}
function visitRowHTML(r,i,multiDate){
  const date=r._reportDate, red=false /* umumiy jadvalda vaqt ko'rinishi endi bir xil — qizil ramka olib tashlandi */, cnt=(r._cnt!=null?r._cnt:1), bg=plateColorHash(r.plate), isReentry=!!r._reentry;
  const style=`--vehicle-bg:${bg};${isReentry?'background:linear-gradient(90deg,#fff5f5,#fffafa);border-left:3px solid #d96b6b;':''}${(!isReentry&&red)?'color:#9b3d2f;font-weight:700;':''}`;
  const visitCell=isReentry?`<span class="vr-reentry-badge">1 · QAYTA KIRISH</span>`:`<span class="vr-visit-count">${cnt}</span>`;
  const grouping=String(reportGrouping(r)).replace(/\s+/g,' ').replace(/\(\s*/g,'(').replace(/\s*\)/g,')').trim();
  return `<tr class="${isReentry?'vr-reentry-row':'vr-vehicle-row'}" style="${style}">
    <td class="num">${i+1}</td><td class="vr-vehicle-cell"><span class="vr-vehicle-mark" style="background:${bg}"></span><span class="vr-vehicle-text">${esc(grouping)}</span></td>
    <td class="vr-mchj-cell">${esc(mchjLabel(r.plate,r.grouping))}</td>${multiDate?`<td>${esc(ddmm(date))}</td>`:''}
    <td title="${red&&!isReentry ? (r.tin.time>='01:00'&&r.tin.time<='09:30'?'01:00–09:30 maxsus nazorat vaqti':'18:00–23:59 maxsus nazorat vaqti') : ''}">${(!isReentry&&red)?`<span class="vr-special-time-wrap"><span class="vr-special-time">${esc(`${ddmm(date)} ${r.tin.time||''}`)}</span></span>`:`<span class="vr-normal-time">${esc(`${ddmm(date)} ${r.tin.time||''}`)}</span>`}</td>
    <td>${r.toutStr?`${esc(ddmm(date))} ${esc(r.toutStr)}`:'—'}</td><td class="num">${visitCell}</td><td>${esc(durOf(r)||'—')}</td><td>${esc(r.geozone||'—')}</td><td>${esc(r.probeg||'—')}</td></tr>`;
}
function renderVisitReportFast(){
  if(!$('vrDist')) return;
  try{ if(window.__pmVrSync) window.__pmVrSync(); }catch(e){}
  visitFillDistSelect(); visitFillMchjSelect();
  const distId=$('vrDist').value||'__all';
  if($('vrGap')) $('vrGap').value=visitGapMinutes();
  { const vs=$('vrScope'); if(vs) vs.innerHTML=pmScopeBar()+' <span class="hint" style="display:inline">· faqat «Barchasi» tanlanganda ishlaydi; GPS va Wialon bilan bir xil · jadvalda oxirgi kirgan mashinalar birinchi</span>'; }
  const D=visitBuildCached(distId);
  const uniqueDists=[...new Set(D.dates.flatMap(dt=>(D.byDate[dt]||[]).map(r=>r._dist).filter(Boolean)))];
  const resolvedDist=(distId!=='__all')?distId:(uniqueDists.length===1?uniqueDists[0]:null);
  const title=resolvedDist?esc(distName(resolvedDist)):('Barcha tumanlar'+((distId==='__all'&&pmScopeKey()!=='all')?' ('+pmScopeLabel()+')':'')), multiDate=D.dates.length>1, gapMin=visitGapMinutes(), S=visitMachineSummary(D);
  let h=`<div class="report vr-report vr-fast-report" style="padding:6px 2px"><div class="vr-report-heading"><div class="vr-report-subtitle vr-report-org">Chiqindi poligonlarini boshqarish direksiyasi · Andijon viloyat hududiy boshqarmasi</div><div class="vr-report-title"><span class="vr-report-location-inline" aria-hidden="true">📍</span>${title} <span class="vr-title-dash">—</span> GPS tashriflar hisoboti</div><div class="vr-report-subtitle">Poligonlar kunlik nazorat tizimi · kirish-chiqish monitoringi</div></div><div class="vr-report-print-actions no-print"><button class="btn success sm" onclick="visitPrintGeneralPDF()">🖨 UMUMIY KIRISHLAR — CHOP ETISH / PDF</button><button class="btn danger sm" onclick="showVisitControlOnly()">🟥 FAQAT QIZIL KIRISHLAR — ALOHIDA RO‘YXAT</button><button class="btn blue sm pm-owner-only" onclick="vrTgSend('all')">📨 Telegramga yuborish (umumiy)</button><button class="btn gold sm pm-owner-only" onclick="vrTgSend('plate')">📨 Tanlangan mashina</button><span id="vrTgSt" class="hint" style="display:inline"></span></div>`;
  if(!D.dates.length){ $('visitResult').innerHTML=h+`<div class="hint" style="text-align:center;padding:20px">Bu tuman (va sana oralig'i) uchun saqlangan ma'lumot topilmadi.</div></div>`; return; }
  const all=visitScreenRows(D), pages=Math.max(1,Math.ceil(all.length/VISIT_PAGE_SIZE));
  VISIT_PAGE=Math.min(Math.max(1,VISIT_PAGE),pages);
  const from=(VISIT_PAGE-1)*VISIT_PAGE_SIZE, pageRows=all.slice(from,from+VISIT_PAGE_SIZE);
  h+=`<div class="vr-list-caption">📋 GPS tashriflar ro‘yxati <span>${all.length} ta qayd · ${from+1}–${Math.min(from+pageRows.length,all.length)} ko‘rsatilmoqda</span></div>`;
  h+=`<div class="vr-table-scroll"><table class="data vr-table vr-single-table" style="width:100%"><thead><tr><th class="vr-col-no">№</th><th class="vr-col-vehicle">MASHINA / GURUHLASH</th><th class="vr-col-mchj">DXSH</th>${multiDate?'<th class="vr-col-date">SANA</th>':''}<th>KIRISH VAQTI</th><th>CHIQISH VAQTI</th><th class="num">TASHRIFLAR</th><th>DAVOMIYLIGI</th><th>GEOZONA</th><th>MASOFA</th></tr></thead><tbody>`;
  pageRows.forEach((r,j)=>{ h+=visitRowHTML(r,from+j,multiDate); });
  h+=`</tbody></table></div><div class="vr-pagination"><button class="btn ghost sm" ${VISIT_PAGE<=1?'disabled':''} onclick="VISIT_PAGE=1;renderVisitReportFast()">⏮ Birinchi</button><button class="btn ghost sm" ${VISIT_PAGE<=1?'disabled':''} onclick="VISIT_PAGE--;renderVisitReportFast()">‹ Oldingi</button><span>1–${pages} sahifa · <b>${VISIT_PAGE}</b></span><button class="btn ghost sm" ${VISIT_PAGE>=pages?'disabled':''} onclick="VISIT_PAGE++;renderVisitReportFast()">Keyingi ›</button><button class="btn ghost sm" ${VISIT_PAGE>=pages?'disabled':''} onclick="VISIT_PAGE=${pages};renderVisitReportFast()">Oxirgi ⏭</button></div>`;
  h+=`<div class="vr-month"><span>📅 <b>Hisobot davri:</b> ${esc(visitDateRangeLabel(D))}</span><span class="vr-month-sep">|</span><span>🚛 <b>Jami tashriflar:</b> ${D.total} ta</span></div>${visitMachineSummaryHTML(D)}<div class="vr-final-note"><span class="vr-final-note-icon">💡</span><div><b>Izoh:</b> ${S.reentries} ta qayta kirish hisobga olinmadi. Sababi — bir xil mashina belgilangan <b>${gapMin} daqiqalik</b> qayta kirish oralig‘ida yana qayd etilgan. Bunday yozuvlar takroriy GPS qaydi sifatida belgilanadi va umumiy tashriflar soniga qo‘shilmaydi.</div></div></div>`;
  $('visitResult').innerHTML=h;
}

function __isoShift(d,n){ const x=new Date(d+'T00:00:00'); x.setDate(x.getDate()+n); return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0'); }
function visitBuild(distId){
  let rows=[];
  // TUZATISH: tashrif «mashina egasi tumani» emas, GPS jadvalidagi HAQIQIY poligon tumaniga bog'lanadi (Solishtirish bilan bir xil hisob).
  if(window.__veBegin) window.__veBegin();
  // TEZLIK: faqat tanlangan sana oynasi (chegara kunlari bilan) nusxalanadi — minglab ortiqcha yozuv qayta ishlanmaydi.
  const __rg=visitDateRange(), __fm=__rg.from?__isoShift(__rg.from,-2):'', __tm=__rg.to?__isoShift(__rg.to,2):'';
  Object.keys(DB.visits||{}).forEach(id=>{ const arr=DB.visits[id]||[]; for(let i=0;i<arr.length;i++){ const r=arr[i], dd=r.tin&&r.tin.date;
    if(__fm&&dd<__fm) continue; if(__tm&&dd>__tm) continue;
    const e=window.__visitEffDist?window.__visitEffDist(r,id):id;
    if(distId==='__all'){ if(!pmScopeOK(e)) continue; rows.push(Object.assign({},r,{_dist:e})); } else if(e===distId) rows.push(Object.assign({},r,{_dist:e})); } });
  computeVisitCounts(rows); // sana filtridan OLDIN — chegara kunida uzilib qolmasligi uchun
  const {from,to}=visitDateRange();
  if(from) rows=rows.filter(r=>r.tin.date>=from);
  if(to) rows=rows.filter(r=>r.tin.date<=to);
  const plateQ=($('vrPlate')?$('vrPlate').value:'').trim();
  if(plateQ) rows=rows.filter(r=>plateMatchExact(r.plate,plateQ));
  const mchjQ=($('vrMchj')?$('vrMchj').value:'__all');
  if(mchjQ && mchjQ!=='__all') rows=rows.filter(r=>(mchjForVisit(r)||{}).id===mchjQ);
  rows.forEach(r=>{ r._k=r.tin.date+r.tin.time; });
  rows.sort((a,b)=>a._k<b._k?-1:(a._k>b._k?1:0));
  const byDate={};
  rows.forEach(r=>{ (byDate[r.tin.date]=byDate[r.tin.date]||[]).push(r); });
  const dates=Object.keys(byDate).sort();
  const cntSum=list=>list.reduce((s,r)=>s+(r._cnt!=null?r._cnt:1),0);
  const byMonth={};
  dates.forEach(d=>{ const mk=d.slice(0,7); byMonth[mk]=(byMonth[mk]||0)+cntSum(byDate[d]); });
  return {distId, dates, byDate, byMonth, total:cntSum(rows), totalRows:rows.length};
}
const VEHICLE_PALETTE=['#eaf3ff','#fdf1e0','#eafaf0','#f6eefc','#fff0ef','#eaf7f6','#f7f3e3','#eef1fb','#fdeef5','#eef8ea','#f4ecff','#fff7e0','#e7f5ff','#fcf0e6'];
function plateColorHash(plate){
  const s=vkey(plate||''); let hh=0;
  for(let i=0;i<s.length;i++) hh=(hh*31+s.charCodeAt(i))>>>0;
  return VEHICLE_PALETTE[hh%VEHICLE_PALETTE.length];
}
// Bir kun ichidagi qatorlarni FAQAT vaqt bo'yicha emas, balki HAR BIR MASHINA guruhi bo'yicha
// ketma-ket keladigan qilib tartiblaydi: bitta mashinaning barcha tashriflari (asosiysi va
// undan keyingi qayta kirishlari — cnt 0) doim bir-birining OSTIDA turadi, hattoki orada
// boshqa mashina kirib chiqqan bo'lsa ham. Guruhlar birinchi tashrif vaqti bo'yicha tartiblanadi.
function groupRowsByVehicle(list,newest){
  // TUZATISH: ilgari faqat ckey (oxirgi raqamlar) bo'yicha guruhlangani uchun bir xil
  // raqamli, lekin HARFLARI BOSHQA (demak chinakam BOSHQA) ikkita mashina bitta guruhga
  // ARALASHIB, ularning tashriflari/harflari bir-biriga chalkashib ketardi — xuddi
  // "⚖️ Solishtirish" bo'limida avval tuzatilgan xato kabi. Endi shu yerda ham xuddi
  // o'sha usul (vehicleGroupKey + lettersByCkey) qo'llaniladi — bir xil raqam ostida 2+ xil
  // harf uchrasa, ular ALOHIDA guruhlarga ajratiladi va harflar o'zgarmaydi/aralashmaydi.
  const lettersByCkey=buildLettersByCkey(list.map(r=>r.plate));
  const order=[], groups={};
  list.forEach(r=>{
    const k=(r._dist||'')+'|'+vehicleGroupKey(r.plate, lettersByCkey);
    if(!groups[k]){ groups[k]=[]; order.push(k); }
    groups[k].push(r);
  });
  order.forEach(k=> groups[k].sort((a,b)=>newest?(b.tin.date+b.tin.time).localeCompare(a.tin.date+a.tin.time):(a.tin.date+a.tin.time).localeCompare(b.tin.date+b.tin.time)) );
  order.sort((a,b)=>{
    const ta=groups[a][0].tin.date+groups[a][0].tin.time, tb=groups[b][0].tin.date+groups[b][0].tin.time;
    return newest?tb.localeCompare(ta):ta.localeCompare(tb);
  });
  const out=[];
  order.forEach(k=> groups[k].forEach(r=>out.push(r)));
  return out;
}
function reportDistName(id){
  const map={marhamat:'Марҳамат туман',shahrixon:'Шаҳрихон туман',boston:'Бўстон туман',xojaobod:'Хўжаобод туман',baliqchi:'Балиқчи туман',ulugnor:'Улуғнор туман',jalaquduq:'Жалақудуқ туман',qorgontepa:'Қўрғонтепа туман',paxtaobod:'Пахтаобод туман'};
  return map[id]||distName(id);
}
function reportVehicleType(plate,raw){
  const s=String(raw||'').trim();
  // Avval Wialon Группировка ichidagi turini aynan saqlaymiz.
  const par=s.match(/(\([^)]*(?:мусоровоз|мусуровоз|мультилифт|самосвал|ассенизатор|погрузчик|buldozer|musorovoz|musuravoz|multilift|samosval|assenizator)[^)]*\))/i);
  if(par) return par[1];
  // TUZATISH: bir xil raqamli, lekin HARFLARI BOSHQA mashinalar (masalan "60 394 EBA" —
  // ассенизатор va "60 394 JBA" — Мусоровоз) reestrda mavjud bo'lsa, ilgari faqat OXIRGI 3
  // RAQAM (ckey) bo'yicha qidirilib, MASSIVDAGI BIRINCHI mos yozuvning turi olinardi — bu
  // ikkinchi mashinaga birinchisining (butunlay boshqa) turini yopishtirib qo'yardi. Endi
  // avval TO'LIQ raqam bo'yicha ANIQ moslikni izlaymiz.
  if(typeof VILOYAT_REESTR!=='undefined'){
    const exact=VILOYAT_REESTR.find(x=>normPlate(x[0])===normPlate(plate));
    if(exact && exact[4]) return '('+String(exact[4]).trim()+')';
  }
  const key=ckey(plate);
  // Dastur ichidagi rasmiy viloyat reestrida tur allaqachon aniq berilgan.
  if(typeof VILOYAT_REESTR!=='undefined'){
    const matches=VILOYAT_REESTR.filter(x=>ckey(x[0])===key);
    if(matches.length===1 && matches[0][4]) return '('+String(matches[0][4]).trim()+')';
  }
  const exactM=(DB.masterList||[]).find(x=>normPlate(x.plate)===normPlate(plate));
  let m=exactM;
  if(!m){
    const ms=(DB.masterList||[]).filter(x=>ckey(x.plate)===key);
    if(ms.length===1) m=ms[0];
  }
  if(!m) return '';
  const nm=String(m.name||'');
  const p=nm.match(/\(([^)]*)\)/);
  return p?'('+p[1].trim()+')':'';
}
function reportGrouping(r){
  const raw=String(r.grouping||r.plate||'').trim();
  const plate=extractPlate(raw)||r.plate||'';
  const typ=reportVehicleType(plate,raw);
  // MUHIM TUZATISH: Wialon "Группировка" matni ko'pincha mashinaning O'Z (ma'muriy) tumani bilan
  // boshlanadi (masalan «Избоскан туман 40 964 JBA») — bu mashina qaysi tuman balansiga
  // tegishli ekanini bildiradi. Bu — mashina TASHRIF BUYURGAN geozona tumani (masalan
  // «Пахтаобод туман», chunki poligon shu yerda joylashgan) bilan BIR XIL EMAS. Ilgari bu farq
  // e'tiborga olinmay, mashinaning o'z tumani har doim geozona tumani bilan ALMASHTIRILIB
  // yuborilar edi (masalan «Избоскан туман 40 964 JBA» → noto'g'ri «Пахтаобод туман 40 964 JBA»
  // bo'lib chiqardi). Endi avval matnda ALOHIDA biror tuman nomi bor-yo'qligini TO'LIQ
  // tumanlar ro'yxati (DB.districts) bo'yicha tekshiramiz va topilsa — uni SAQLAB QOLAMIZ.
  const ownDistId=distForGeo(raw);
  let body;
  if(ownDistId){
    // Mashina nomida o'zining tumani allaqachon bor — uni o'zgartirmasdan ko'rsatamiz,
    // faqat agar turi (мусоровоз va h.k.) matnda yo'q bo'lsa, uni oxiriga qo'shamiz.
    const hasParens=/\([^)]*\)/.test(raw);
    body=(typ && !hasParens)?raw+' '+typ:raw;
  } else {
    // Guruhlash matnida hech qanday tuman nomi yo'q — bu holatda, eskicha, geozona orqali
    // aniqlangan tumanni (hisobot qaysi tuman tanlanganini) old kiritib qo'yamiz.
    const d=reportDistName(r._dist);
    if(!typ && plate && raw!==plate && raw.length>plate.length) body=d+' '+raw;
    else if(typ) body=d+' '+plate+' '+typ;
    else body=d+' '+(plate||raw);
  }
  return body;
}

function renderVehicleGpsDetail(){
  const box=$('vrVehicleDetailResult'); if(!box) return;
  const raw=($('vrVehiclePlate')?.value||'').trim();
  if(!raw){
    box.innerHTML='<div class="hint" style="padding:10px;background:#0a1512;border:1px dashed #1e6e5a;border-radius:8px">Davlat raqamini kiriting.</div>';
    delete box.dataset.plateLabel;
    return;
  }
  const key=ckey(raw);
  const rows=[];
  Object.keys(DB.visits||{}).forEach(distId=>{
    (DB.visits[distId]||[]).forEach(r=>{
      if(samePlate(r.plate,raw) || samePlate(r.grouping,raw)){
        rows.push(Object.assign({},r,{_dist:distId}));
      }
    });
  });
  rows.sort((a,b)=>(a.tin.date+a.tin.time).localeCompare(b.tin.date+b.tin.time));
  if(!rows.length){
    box.innerHTML=`<div class="msg show err">❌ «${esc(raw)}» bo‘yicha saqlangan GPS tashrif topilmadi. Excelni qayta yuklang yoki raqamni to‘liq kiriting.</div>`;
    delete box.dataset.plateLabel;
    return;
  }

  const display=extractPlate(rows[0].plate)||rows[0].plate;
  let entered=0, exited=0, reentries=0;
  const byDate={};
  const byDist={}, byGeo={}, byMchj={};
  rows.forEach(r=>{
    entered++;
    if(String(r.toutStr||'').trim()) exited++;
    if(r._reentry) reentries++;
    (byDate[r.tin.date]=byDate[r.tin.date]||[]).push(r);
    const dn=distName(r._dist)||'Nomaʼlum tuman';
    byDist[dn]=(byDist[dn]||0)+1;
    const gz=r.geozone||'Nomaʼlum geozona';
    byGeo[gz]=(byGeo[gz]||0)+1;
    const m=mchjForVisit(r);
    const mn=m?m.name:'DXSH aniqlanmadi';
    byMchj[mn]=(byMchj[mn]||0)+1;
  });
  const dateKeys=Object.keys(byDate).sort();
  const daysCount=dateKeys.length;
  const busiest=dateKeys.reduce((best,d)=>(!best||byDate[d].length>byDate[best].length)?d:best,null);
  const rangeLabel=daysCount?`${ddmm(dateKeys[0])} — ${ddmm(dateKeys[dateKeys.length-1])}`:'—';

  let h=`<div class="vrd-kpi">
    <div><b>MASHINA</b><strong>${esc(display)}</strong></div>
    <div><b>JAMI KIRISH</b><strong>${entered}</strong></div>
    <div><b>JAMI CHIQISH</b><strong>${exited}</strong></div>
    <div><b>GPS QAYDLARI</b><strong>${rows.length}</strong></div>
    <div><b>FAOL KUNLAR</b><strong>${daysCount}</strong></div>
    <div><b>QAYTA KIRISH</b><strong>${reentries}</strong></div>
    <div><b>HISOBOT DAVRI</b><strong style="font-size:13px">${esc(rangeLabel)}</strong></div>
    <div><b>ENG FAOL KUN</b><strong style="font-size:13px">${busiest?esc(ddmm(busiest))+' ('+byDate[busiest].length+' ta)':'—'}</strong></div>
  </div>`;

  const chipsBlock=(title,icon,obj)=>{
    const entries=Object.entries(obj).sort((a,b)=>b[1]-a[1]);
    if(!entries.length) return '';
    return `<div class="vrd-breakdown"><b>${icon} ${esc(title)}</b><div class="vrd-chips">${entries.map(([k,v])=>`<span class="vrd-chip">${esc(k)} <b>${v} ta</b></span>`).join('')}</div></div>`;
  };
  h+=`<div class="vrd-analytics">
    ${chipsBlock('Tumanlar bo‘yicha','🗺️',byDist)}
    ${chipsBlock('DXSH bo‘yicha','🏢',byMchj)}
    ${chipsBlock('Geozonalar bo‘yicha','📍',byGeo)}
  </div>`;

  Object.keys(byDate).sort().forEach(date=>{
    const list=byDate[date];
    h+=`<div class="vrd-day">📅 ${esc(ddmm(date))} — ${list.length} marta kirgan · ${list.filter(x=>String(x.toutStr||'').trim()).length} marta chiqqan</div>`;
    h+=`<div class="vr-table-scroll"><table class="vrd-table"><thead><tr>
      <th>№</th><th>KIRISH</th><th>CHIQISH</th><th>TUMAN</th><th>DXSH</th><th>GEOZONA</th><th>DAVOMIYLIGI</th><th>MASOFA</th><th>HOLAT</th>
    </tr></thead><tbody>`;
    list.forEach((r,i)=>{
      const re=r._reentry?'vr-reentry-detail':'';
      const m=mchjForVisit(r);
      h+=`<tr class="${re}">
        <td>${i+1}</td>
        <td><b>${esc(r.tin.time||'—')}</b></td>
        <td>${esc(r.toutStr||'—')}</td>
        <td>${esc(distName(r._dist)||'—')}</td>
        <td>${esc(m?m.name:'DXSH aniqlanmadi')}</td>
        <td>${esc(r.geozone||'—')}</td>
        <td>${esc(durOf(r)||'—')}</td>
        <td>${esc(r.probeg||'—')}</td>
        <td>${r._reentry?'<span class="vr-reentry-badge">QAYTA KIRISH</span>':'<span class="stat s-ok">ODDIY KIRISH</span>'}</td>
      </tr>`;
    });
    h+='</tbody></table></div>';
  });

  h+=`<div class="hint" style="margin-top:9px">ℹ️ Ushbu maxsus hisobot faqat tanlangan davlat raqami bo‘yicha GPS tashriflaridan tuziladi. Har bir qator — alohida kirish-chiqish qaydi. Qayta kirishlar ham hisoblanadi.</div>`;
  box.innerHTML=h;
  box.dataset.plateLabel=display;
}
function printVehicleGpsDetail(){
  const box=$('vrVehicleDetailResult');
  if(!box || !box.dataset.plateLabel){
    toast('vrMsg','Avval davlat raqamini kiriting va «Mashinani ko‘rsatish» tugmasini bosing, so‘ng chop eting.','err');
    return;
  }
  const plateDisp=box.dataset.plateLabel;
  const heading=`<div class="vr-report-heading">
      <div class="vr-report-subtitle vr-report-org">Chiqindi poligonlarini boshqarish direksiyasi · Andijon viloyat hududiy boshqarmasi</div>
      <div class="vr-report-title"><span class="vr-report-location-inline" aria-hidden="true">🚛</span>${esc(plateDisp)} <span class="vr-title-dash">—</span> Maxsus GPS harakati hisoboti</div>
      <div class="vr-report-subtitle">Har bir sana bo‘yicha kirish-chiqish soni, tuman/DXSH/geozona bo‘yicha umumiy ko‘rsatkichlar</div>
    </div>`;
  const inner=`<div class="report vr-report">${heading}${box.innerHTML}</div>`;
  let w=null;
  try{ w=window.open('','_blank','width=1400,height=900'); }catch(e){}
  if(!w || !w.document){
    const old=document.getElementById('__vrDirectPrint'); if(old) old.remove();
    const host=document.createElement('div'); host.id='__vrDirectPrint'; host.innerHTML=inner; document.body.appendChild(host);
    const cleanup=()=>{host.remove();document.body.classList.remove('vr-direct-printing');window.removeEventListener('afterprint',cleanup);};
    window.addEventListener('afterprint',cleanup); document.body.classList.add('vr-direct-printing');
    setTimeout(()=>window.print(),80);
    return true;
  }
  try{
    const styles=collectStyles();
    w.document.open();
    w.document.write(`<!doctype html><html lang="uz" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(plateDisp)} — GPS harakati</title>${styles}<style>
      @page{size:A4 landscape;margin:6mm}
      html,body{margin:0!important;padding:0!important;background:#fff!important;direction:ltr!important}
      body{font-family:Arial,Segoe UI,sans-serif;color:#111}
      .print-shell{width:100%;box-sizing:border-box}
      .vr-report-heading{display:block!important;text-align:center!important;width:100%!important;float:none!important}
      .vr-report-title{display:block!important;width:100%!important;text-align:center!important;white-space:normal!important}
      .vr-report-subtitle{display:block!important;width:100%!important;text-align:center!important;white-space:normal!important}
      .vr-table,.vrd-table{table-layout:fixed!important;width:100%!important}
      .vr-table th,.vr-table td,.vrd-table th,.vrd-table td{word-wrap:break-word!important;overflow-wrap:break-word!important;overflow:hidden!important}
      .vrd-kpi{page-break-inside:avoid;break-inside:avoid}
      .vrd-day{break-after:avoid;page-break-after:avoid}
      .vrd-table tr{break-inside:avoid;page-break-inside:avoid}
      *{box-shadow:none!important;border-radius:0!important;background-image:none!important;filter:none!important;backdrop-filter:none!important;text-shadow:none!important}
      .vr-report-heading{background:#eef5f2!important;border:1px solid #cddcd6!important;position:static!important}
      .vr-report-heading:after,.vr-report-heading:before{display:none!important;content:none!important}
      .vrd-kpi>div,.vrd-breakdown,.vrd-chip{background:#fff!important;background-image:none!important;border:1px solid #d8e5e0!important}
      .no-print{display:none!important}
      *{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}
    </style>
</head><body><div class="print-shell">${inner}</div><script>window.addEventListener('load',function(){setTimeout(function(){window.focus();window.print();},250);});<\\/script></body></html>`);
    w.document.close();
    return true;
  }catch(e){
    try{w.close();}catch(_){}
    toast('vrMsg','Chop etish oynasi ochilmadi: '+(e.message||e),'err');
    return false;
  }
}
function visitMachineSummary(D){
  // Jami kirishlar — barcha xom GPS yozuvlari. Hisobga olingan — qayta kirishlar
  // chiqarib tashlangandan keyingi haqiqiy tashriflar soni (D.total bilan bir xil hisob-kitob).
  let totalRows=0, accounted=0, reentries=0;
  D.dates.forEach(date=>{
    (D.byDate[date]||[]).forEach(r=>{
      totalRows++;
      if(r._reentry) reentries++; else accounted++;
    });
  });
  return {allMachines:totalRows, accountedMachines:accounted, reentries};
}

function visitDateRangeLabel(D){
  if(!D.dates.length) return '';
  const first=ddmm(D.dates[0]);
  const last=ddmm(D.dates[D.dates.length-1]);
  return first===last ? first : `${first} – ${last}`;
}
function visitMachineSummaryHTML(D){
  const S=visitMachineSummary(D);
  return `<div class="vr-machine-summary">
    <div class="vr-ms-item"><span class="vr-ms-icon">🚛</span><div><b>Jami kirishlar</b><strong>${S.allMachines} ta</strong></div></div>
    <div class="vr-ms-item ok"><span class="vr-ms-icon">✅</span><div><b>Hisobga olingan</b><strong>${S.accountedMachines} ta</strong></div></div>
    <div class="vr-ms-item muted"><span class="vr-ms-icon">↩️</span><div><b>Qayta kirishlar</b><strong>${S.reentries} ta <small>hisobga olinmadi</small></strong></div></div>
  </div>`;
}

/* ===== KIRISH VAQTI NAZORATI: qizil GPS vaqtlarini daftar bilan solishtirish ===== */
function visitJournalControlRow(r){
  const date=r.tin.date, dist=r._dist||distForGeo(r.geozone)||'';
  const day=DB.journal[date]||{};
  const rows=(day[dist]||[]).filter(j=>samePlate(j.plate,r.plate));
  // Ayrim eski daftar yozuvlarida tuman kaliti boshqa bo'lishi mumkin — bunday holatda
  // shu kunning barcha tumanlaridan ham izlaymiz, lekin faqat bir xil davlat raqamidan.
  const candidates=rows.length?rows:Object.values(day).flat().filter(j=>samePlate(j.plate,r.plate));
  const gpsMin=toMin(r.tin.time);
  let best=null,bestDiff=Infinity;
  candidates.forEach(j=>{
    const jm=toMin(j.time);
    const diff=(gpsMin!=null&&jm!=null)?Math.abs(gpsMin-jm):Infinity;
    if(diff<bestDiff){best=j;bestDiff=diff;}
  });
  if(!best){
    return {status:'missing',statusText:'DAFTARDA YO‘Q — YOZILSIN',journalTime:'—',diffText:'—',
      note:'GPSda qayd etilgan ushbu qatnov kunlik daftariga kiritilmagan.'};
  }
  if(!String(best.time||'').trim()){
    return {status:'notime',statusText:'DAFTARDA BOR, VAQTI YO‘Q',journalTime:'—',diffText:'—',
      note:'Mashinaga tegishli qatnov bor, ammo daftar vaqt ustunida vaqt ko‘rsatilmagan.'};
  }
  if(bestDiff<=15){
    return {status:'ok',statusText:'DAFTARDA BOR',journalTime:best.time,diffText:`${bestDiff} daq.`,note:'GPS va daftar vaqti mos.'};
  }
  return {status:'mismatch',statusText:'VAQT NOMOS',journalTime:best.time,diffText:`${bestDiff} daq.`,note:'GPS va daftar vaqti orasidagi farq 15 daqiqadan katta — qayta tekshirilsin.'};
}
function visitControlRows(D){
  const out=[];
  D.dates.forEach(date=>{
    groupRowsByVehicle(D.byDate[date]).forEach(r=>{
      const cnt=(r._cnt!=null?r._cnt:1);
      if(cnt!==0 && visitInRed(r.tin.time)) out.push(Object.assign({},r,{_reportDate:date,_control:visitJournalControlRow(r)}));
    });
  });
  return out;
}
function visitControlVehicleSummary(rows){
  const groups={};
  rows.forEach(r=>{
    const key=vkey(r.plate)||String(r.plate||'');
    if(!groups[key]) groups[key]={plate:r.plate||'—',grouping:reportGrouping(r),count:0,bg:plateColorHash(r.plate)};
    groups[key].count++;
  });
  return Object.values(groups).sort((a,b)=>b.count-a.count || String(a.plate).localeCompare(String(b.plate)));
}
function visitControlTaskText(){
  return `Bosh mutaxassis va qorovullar mazkur topshiriqning o‘z vaqtida va to‘liq bajarilishini ta’minlasin. Qizil rangli ramka bilan ajratilgan har bir kirish vaqti kunlik daftar bilan zudlik bilan solishtirilsin. Daftarda qayd etilmagan qatnovlar bo‘yicha sana, vaqt, davlat raqami, MChJ va geozona ma’lumotlari tegishli daftariga darhol va to‘liq qayd etilsin. Aniqlangan kamchiliklar zudlik bilan bartaraf etilsin. Topshiriqning bajarilishi o‘z vaqtida va to‘liq ta’minlansin hamda bajarilgan ishlar, qayd etilgan yozuvlar va bartaraf etilgan muammolar yuzasidan belgilangan tartibda hisobot taqdim etilsin.`;
}
function visitControlBlockHTML(D){
  const rows=visitControlRows(D);
  const vehicleSummary=visitControlVehicleSummary(rows);
  let h=`<section class="vr-control-section">
    <div class="vr-control-section-head"><div><b>🟥 KIRISH VAQTI NAZORATI</b><small>Faqat 01:00–09:30 va 18:00–23:59 oralig‘ida qizil ramka bilan ajratilgan GPS kirishlari</small></div></div>
    <div class="vr-control-command"><b>TOPSHIRIQ:</b> ${esc(visitControlTaskText())}</div>`;
  if(!rows.length){
    return h+`<div class="hint" style="text-align:center;padding:18px">Tanlangan tuman, sana, mashina yoki MChJ bo‘yicha qizil KIRISH VAQTI qaydlari topilmadi.</div></section>`;
  }
  h+=`<div class="vr-list-caption">🟥 Daftarga solishtirilishi shart bo‘lgan va yozilishi kerak bo‘lgan kirishlar <span>${rows.length} ta qatnov</span></div>
    <div class="vr-table-scroll"><table class="data vr-table vr-control-table"><thead><tr>
      <th>№</th><th>MASHINA</th><th>DXSH</th><th>SANA</th><th>GPS KIRISH VAQTI</th><th>GEOZONA</th><th>HOLAT / YOZILISHI KERAK</th>
    </tr></thead><tbody>`;
  rows.forEach((r,i)=>{
    const c=r._control;
    const bg=plateColorHash(r.plate);
    const statusClass=c.status==='missing'?'vr-control-missing':c.status==='ok'?'vr-control-ok':'vr-control-warn';
    const grouping=String(reportGrouping(r)).replace(/\s+/g,' ').replace(/\(\s*/g,'(').replace(/\s*\)/g,')').trim();
    h+=`<tr class="${statusClass} vr-vehicle-control-row" style="--vehicle-bg:${bg};--vehicle-border:${bg}">
      <td class="num">${i+1}</td>
      <td class="vr-vehicle-cell"><span class="vr-vehicle-mark" style="background:${bg}"></span><span class="vr-vehicle-text">${esc(grouping)}</span></td>
      <td class="vr-mchj-cell">${esc(mchjLabel(r.plate,r.grouping))}</td>
      <td>${esc(ddmm(r._reportDate))}</td>
      <td><span class="vr-special-time-wrap"><span class="vr-special-time">${esc(`${ddmm(r._reportDate)} ${r.tin.time||''}`)}</span></span></td>
      <td>${esc(r.geozone||'—')}</td>
      <td class="vr-control-status"><b>${esc(c.statusText)}</b><small>${esc(c.note)}</small></td>
    </tr>`;
  });
  h+=`</tbody></table></div>
    <div class="vr-control-machine-summary vr-control-machine-summary-separate">
      <div class="vr-machine-summary-title"><span>🚛</span><b>Mashinalar bo‘yicha kirishlar soni</b><small> — alohida ro‘yxat</small></div>
      <div class="vr-table-scroll">
      <table class="data vr-table vr-machine-count-table" style="width:100%">
        <thead><tr>
          <th>№</th><th>MASHINA</th><th>DXSH</th><th>KIRISHLAR SONI</th>
        </tr></thead><tbody>`;
  vehicleSummary.forEach((v,i)=>{
    const bg=v.bg;
    h+=`<tr class="vr-vehicle-control-row" style="--vehicle-bg:${bg};--vehicle-border:${bg}">
      <td class="num">${i+1}</td>
      <td class="vr-vehicle-cell"><span class="vr-vehicle-mark" style="background:${bg}"></span><span class="vr-vehicle-text">${esc(String(v.grouping).replace(/\s+/g,' ').replace(/\(\s*/g,'(').replace(/\s*\)/g,')').trim())}</span></td>
      <td class="vr-mchj-cell">${esc(mchjLabel(v.plate, v.grouping))}</td>
      <td class="num"><b class="vr-machine-count-badge" style="border-color:${bg};background:${bg}">${v.count} marta</b></td>
    </tr>`;
  });
  h+=`</tbody></table></div></div>
  </section>`;
  return h;
}
function visitControlReportHTML(distId){
  const D=visitBuildCached(distId);
  const uniqueDists=[...new Set(visitControlRows(D).map(r=>r._dist).filter(Boolean))];
  const title=(distId!=='__all')?esc(distName(distId)):(uniqueDists.length===1?esc(distName(uniqueDists[0])):'Barcha tumanlar');
  return `<div class="report vr-report vr-control-report" style="padding:6px 2px">
    <div class="vr-report-heading">
      <div class="vr-report-subtitle vr-report-org">Chiqindi poligonlarini boshqarish direksiyasi · Andijon viloyat hududiy boshqarmasi</div>
      <div class="vr-report-title"><span class="vr-report-location-inline" aria-hidden="true">🟥</span>${title} <span class="vr-title-dash">—</span> KIRISH VAQTI NAZORATI</div>
      <div class="vr-report-subtitle"></div>
    </div>
    <div class="vr-control-action-bar vr-control-action-top no-print"><button class="btn danger sm" onclick="visitPrintControlPDF()">🖨 QIZIL KIRISHLAR — CHOP ETISH / PDF</button><button class="btn ghost sm" onclick="visitPrintGeneralPDF()">🖨 UMUMIY KIRISHLAR — CHOP ETISH / PDF</button></div>
    ${visitControlBlockHTML(D)}
  </div>`;
}
function renderVisitControlBlock(D){ return visitControlBlockHTML(D); }

function showVisitControlOnly(){
  if(!$('visitResult') || !$('vrDist')) return;
  const distId=$('vrDist').value||'__all';
  const D=visitBuildCached(distId);
  const uniqueDists=[...new Set(visitControlRows(D).map(r=>r._dist).filter(Boolean))];
  const title=(distId!=='__all')?esc(distName(distId)):(uniqueDists.length===1?esc(distName(uniqueDists[0])):'Barcha tumanlar');
  $('visitResult').innerHTML=`<div class="report vr-report vr-control-report" style="padding:6px 2px">
    <div class="vr-report-heading">
      <div class="vr-report-subtitle vr-report-org">Chiqindi poligonlarini boshqarish direksiyasi · Andijon viloyat hududiy boshqarmasi</div>
      <div class="vr-report-title"><span class="vr-report-location-inline" aria-hidden="true">🟥</span>${title} <span class="vr-title-dash">—</span> KIRISH VAQTI NAZORATI</div>
      <div class="vr-report-subtitle"></div>
    </div>
    <div class="vr-control-action-bar vr-control-action-top"><button class="btn danger sm" onclick="visitPrintControlPDF()">🖨 QIZIL KIRISHLAR — CHOP ETISH / PDF</button><button class="btn ghost sm" onclick="visitPrintGeneralPDF()">🖨 UMUMIY KIRISHLAR — CHOP ETISH / PDF</button><button class="btn ghost sm" onclick="renderVisitReportFast()">⬅ Umumiy jadvalga qaytish</button></div>
    ${visitControlBlockHTML(D)}
  </div>`;
  const el=$('visitResult'); window.scrollTo({top:Math.max(0,el.getBoundingClientRect().top+window.scrollY-80),behavior:'smooth'});
}

let VISIT_EXCEL_MODE=false; // Excel eksporti chog'ida true bo'ladi — shunda maxsus vaqt katakchasiga to'g'ridan-to'g'ri katak darajasida qizil ramka qo'shiladi (Excel span/klass stillarini o'qimaydi)
function visitReportHTML(distId){
  const D=visitBuild(distId);
  const uniqueDists=[...new Set(D.dates.flatMap(dt=>(D.byDate[dt]||[]).map(r=>r._dist).filter(Boolean)))];
  const resolvedDist=(distId!=='__all')?distId:(uniqueDists.length===1?uniqueDists[0]:null);
  const isAll=!resolvedDist;
  const title=isAll?"Barcha tumanlar":esc(distName(resolvedDist));
  const multiDate=D.dates.length>1;
  const gapMin=visitGapMinutes();
  const S=visitMachineSummary(D);

  let h=`<div class="report vr-report" style="padding:6px 2px">
    <div class="vr-report-heading">
      <div class="vr-report-subtitle vr-report-org" style="text-transform:uppercase;letter-spacing:1.1px;font-size:9.5px!important;margin-bottom:5px!important;color:var(--pm-t2,#6b7b76)!important">Chiqindi poligonlarini boshqarish direksiyasi · Andijon viloyat hududiy boshqarmasi</div>
      <div class="vr-report-title"><span class="vr-report-location-inline" aria-hidden="true">📍</span>${title} <span class="vr-title-dash">—</span> GPS tashriflar hisoboti</div>
      <div class="vr-report-subtitle">Poligonlar kunlik nazorat tizimi · kirish-chiqish monitoringi</div>
    </div>`;

  if(!D.dates.length){
    h+=`<div class="hint" style="text-align:center;padding:20px">Bu tuman (va sana oralig'i) uchun saqlangan ma'lumot topilmadi — Excel fayl yuklang yoki boshqa tuman/sana tanlang.</div></div>`;
    return h;
  }

  // BARCHA SANALAR BIRTA YAGONA JADVALDA. Alohida kunlik/umumiy jadvallar yo'q.
  let all=[];
  D.dates.forEach(date=>{
    groupRowsByVehicle(D.byDate[date]).forEach(r=>{ if(r._reentry||(r._cnt!=null&&r._cnt===0)) return; all.push(Object.assign({},r,{_reportDate:date})); });
  });

  h+=`<div class="vr-list-caption">📋 GPS tashriflar ro‘yxati <span>${all.length} ta qayd</span></div>`;
  h+=`<table class="data vr-table vr-single-table" style="width:100%"><thead><tr>
    <th class="vr-col-no">№</th>
    <th class="vr-col-vehicle">MASHINA / GURUHLASH</th>
    <th class="vr-col-mchj">DXSH</th>
    ${multiDate?'<th class="vr-col-date">SANA</th>':''}
    <th>KIRISH VAQTI</th><th>CHIQISH VAQTI</th><th class="num">TASHRIFLAR</th><th>DAVOMIYLIGI</th><th>GEOZONA</th><th>MASOFA</th>
  </tr></thead><tbody>`;

  all.forEach((r,i)=>{
    const date=r._reportDate;
    const red=false; // Excelda ham vaqt ko'rinishi bir xil — qizil ramka yo'q
    const cnt=(r._cnt!=null?r._cnt:1);
    const bg=plateColorHash(r.plate);
    const isReentry=cnt===0;
    const style=`--vehicle-bg:${bg};${isReentry?'background:linear-gradient(90deg,#fff5f5,#fffafa);border-left:3px solid #d96b6b;':''}${(!isReentry&&red)?'color:#9b3d2f;font-weight:700;':''}`;
    const visitCell=isReentry?`<span class="vr-reentry-badge">1 · QAYTA KIRISH</span>`:`<span class="vr-visit-count">${cnt}</span>`;
    const grouping=String(reportGrouping(r)).replace(/\s+/g,' ').replace(/\(\s*/g,'(').replace(/\s*\)/g,')').trim();
    h+=`<tr class="${isReentry?'vr-reentry-row':'vr-vehicle-row'}" style="${style}">
      <td class="num">${i+1}</td>
      <td class="vr-vehicle-cell"><span class="vr-vehicle-mark" style="background:${bg}"></span><span class="vr-vehicle-text">${esc(grouping)}</span></td>
      <td class="vr-mchj-cell">${esc(mchjLabel(r.plate,r.grouping))}</td>
      ${multiDate?`<td>${esc(ddmm(date))}</td>`:''}
      <td style="${red&&!isReentry&&VISIT_EXCEL_MODE?'border:2px solid #d94a4a;background:#fff7f7;':''}" title="${red&&!isReentry ? (r.tin.time>='01:00'&&r.tin.time<='09:30'?'01:00–09:30 maxsus nazorat vaqti':'18:00–23:59 maxsus nazorat vaqti') : ''}">${(!isReentry&&red)?`<span class="vr-special-time-wrap"><span class="vr-special-time">${esc(`${ddmm(date)} ${r.tin.time||''}`)}</span></span>`:`<span class="vr-normal-time">${esc(`${ddmm(date)} ${r.tin.time||''}`)}</span>`}</td>
      <td>${r.toutStr?`${esc(ddmm(date))} ${esc(r.toutStr)}`:'—'}</td>
      <td class="num">${visitCell}</td>
      <td>${esc(durOf(r)||'—')}</td>
      <td>${esc(r.geozone||'—')}</td>
      <td>${esc(r.probeg||'—')}</td>
    </tr>`;
  });

  h+=`</tbody></table>`;
  h+=`<div class="vr-month"><span>📅 <b>Hisobot davri:</b> ${esc(visitDateRangeLabel(D))}</span><span class="vr-month-sep">|</span><span>🚛 <b>Jami tashriflar:</b> ${D.total} ta</span></div>`;
  h+=visitMachineSummaryHTML(D);
  h+=`<div class="vr-final-note"><span class="vr-final-note-icon">💡</span><div><b>Izoh:</b> ${S.reentries} ta qayta kirish hisobga olinmadi. Sababi — bir xil mashina belgilangan <b>${gapMin} daqiqalik</b> qayta kirish oralig‘ida yana qayd etilgan. Bunday yozuvlar takroriy GPS qaydi sifatida belgilanadi va umumiy tashriflar soniga qo‘shilmaydi.</div></div>`;
  h+=`</div>`;
  return h;
}
function monthLabel(mk){ const [y,m]=mk.split('-'); return `${OY_UZ[+m-1]} ${y}`; }
function renderVisitReport(){ renderVisitReportFast(); try{ renderVrDeleteDatePreview(); }catch(e){} }
function visitPrintInner(){
  const distId=$('vrDist').value;
  // Chop etish/PDF uchun rasmiy letterhead ataylab chiqarilmaydi:
  // hisobotning o'zi ixcham, professional va jadvalga maksimal joy qoldiradi.
  return `${visitReportHTML(distId)}`;
}
function visitPrintControlPDF(){
  if(!$('vrDist')) return false;
  return visitOpenStandalonePrint('control');
}
function visitPrintGeneralPDF(){
  if(!$('vrDist')) return false;
  return visitOpenStandalonePrint('general');
}
function visitOpenStandalonePrint(mode){
  if(!$('vrDist')||!$('vrDist').value){toast('vrMsg','Avval tumanni tanlang.','err');return false;}
  const distId=$('vrDist').value;
  const inner=(mode==='control') ? visitControlReportHTML(distId) : visitPrintInner();
  let w=null;
  try{ w=window.open('','_blank','width=1400,height=900'); }catch(e){}
  if(!w || !w.document){
    // Popup bloklangan bo‘lsa, shu sahifada faqat tanlangan hisobotni chop etamiz.
    const old=document.getElementById('__vrDirectPrint'); if(old) old.remove();
    const host=document.createElement('div'); host.id='__vrDirectPrint'; host.innerHTML=inner; document.body.appendChild(host);
    const cleanup=()=>{host.remove();document.body.classList.remove('vr-direct-printing');window.removeEventListener('afterprint',cleanup);};
    window.addEventListener('afterprint',cleanup); document.body.classList.add('vr-direct-printing');
    setTimeout(()=>window.print(),80);
    return true;
  }
  try{
    const styles=collectStyles();
    const modeTitle=mode==='control'?'KIRISH VAQTI NAZORATI':'UMUMIY GPS TASHRIFLAR HISOBOTI';
    w.document.open();
    w.document.write(`<!doctype html><html lang="uz" dir="ltr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${modeTitle}</title>${styles}<style>
      @page{size:A4 landscape;margin:8mm}
      html,body{margin:0!important;padding:0!important;background:#fff!important;direction:ltr!important}
      body{font-family:Arial,Segoe UI,sans-serif;color:#111}
      .print-shell{width:100%;box-sizing:border-box}
      /* Eski/soddalashtirilgan PDF drayverlarda ham to'g'ri chiqishi uchun: sarlavha
         flex o'rniga oddiy markazlashgan blok, jadval esa qat'iy (fixed) ustun kengliklari
         bilan chiziladi — bu "torayib, matn vertikal ko'rinishi" xatosining oldini oladi. */
      .vr-report-heading{display:block!important;text-align:center!important;width:100%!important;float:none!important}
      .vr-report-title{display:block!important;width:100%!important;text-align:center!important;white-space:normal!important}
      .vr-report-subtitle{display:block!important;width:100%!important;text-align:center!important;white-space:normal!important}
      .vr-table,.vrd-table{table-layout:fixed!important;width:100%!important}
      .vr-table th,.vr-table td,.vrd-table th,.vrd-table td{word-wrap:break-word!important;overflow-wrap:break-word!important;overflow:hidden!important}
      /* PDF ko'rish dasturlarida (Chrome PDF Viewer va boshqalar) og'ir CSS effektlari —
         gradient, soya (box-shadow), radius, absolute pozitsiyalangan bezak chiziqlari —
         ba'zan sahifani noto'g'ri (siqilgan/burilgan) chizib qo'yadi. Chop etishda bularning
         barchasi olib tashlanadi va oddiy, tekis (flat) ko'rinishga o'tkaziladi. */
      *{box-shadow:none!important;border-radius:0!important;background-image:none!important;filter:none!important;backdrop-filter:none!important;text-shadow:none!important}
      .vr-report-heading{background:#eef5f2!important;border:1px solid #cddcd6!important;position:static!important}
      .vr-report-heading:after,.vr-report-heading:before{display:none!important;content:none!important}
      .vr-machine-summary,.vr-machine-summary-card,.vrd-kpi>div,.vrd-breakdown,.vrd-chip{background:#fff!important;border:1px solid #d8e5e0!important}
      .letterhead{background:#274156!important}
      .vr-report{background:#fff!important}
      .no-print,.vr-control-action-bar,.vr-report-print-actions{display:none!important}
      .vr-report{border:none!important;box-shadow:none!important;padding:0!important;margin:0!important}
      .vr-report-heading{break-inside:avoid;page-break-inside:avoid}
      .vr-table{width:100%!important}
      .vr-table thead{display:table-header-group}
      .vr-table tr{break-inside:avoid;page-break-inside:avoid}
      .vr-control-command,.vr-final-note-official,.vr-machine-summary{break-inside:avoid;page-break-inside:avoid}
      .vr-machine-summary{grid-template-columns:repeat(3,minmax(0,1fr))!important}
      .vr-machine-summary-card{break-inside:avoid;page-break-inside:avoid}
      *{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}
    </style>
</head><body><div class="print-shell">${inner}</div><script>window.addEventListener('load',function(){setTimeout(function(){window.focus();window.print();},250);});<\/script>
<div id="resetModal" class="reset-modal" role="dialog" aria-modal="true" aria-labelledby="resetModalTitle">
  <div class="reset-modal-card">
    <h3 id="resetModalTitle">🗑 To‘liq tozalash</h3>
    <p>Daftar, GPS, mashinalar, hisobotlar, umumiy jurnal va <b>istorya/Ortga qaytarish</b> butunlay o‘chiriladi.</p>
    <p><b>Davom etish uchun 4 xonali parolni kiriting.</b></p>
    <input id="resetPasswordInput" type="password" inputmode="numeric" maxlength="4" autocomplete="off" placeholder="Parol" aria-label="Tozalash paroli">
    <div id="resetPasswordError" class="hint" style="color:#b3342a;min-height:20px"></div>
    <div class="reset-modal-actions">
      <button class="btn ghost" type="button" onclick="closeResetDialog()">Bekor qilish</button>
      <button class="btn danger" type="button" onclick="confirmResetDialog()">🗑 To‘liq o‘chirish</button>
    </div>
  </div>
</div>
</body></html>`);
    w.document.close();
    return true;
  }catch(e){
    try{w.close();}catch(_){}
    toast('vrMsg','Chop etish oynasi ochilmadi: '+(e.message||e),'err');
    return false;
  }
}

async function visitEnsurePdfLibraries(){
  __libH2C(); __libJsPdf();
  if(!(window.html2canvas)){
    await new Promise((resolve,reject)=>{
      const sc=document.createElement('script');
      sc.src='https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';
      sc.onload=resolve; sc.onerror=()=>reject(new Error('html2canvas yuklanmadi. Internet ulanishini tekshiring.'));
      document.head.appendChild(sc);
    });
  }
  if(!(window.jspdf&&window.jspdf.jsPDF)){
    await new Promise((resolve,reject)=>{
      const sc=document.createElement('script');
      sc.src='https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
      sc.onload=resolve; sc.onerror=()=>reject(new Error('PDF generatori yuklanmadi. Internet ulanishini tekshiring.'));
      document.head.appendChild(sc);
    });
  }
}
async function visitGeneratePDF(host){
  const msg=$('vrMsg');
  if(msg) msg.innerHTML='<div class="msg ok">⏳ Rangli PDF tayyorlanmoqda...</div>';
  try{
    await visitEnsurePdfLibraries();
    const jsPDF=(window.jspdf&&window.jspdf.jsPDF)?window.jspdf.jsPDF:null;
    if(!jsPDF || !window.html2canvas) throw new Error('PDF kutubxonalari yuklanmadi. Internet ulanishini tekshiring.');

    // The direct-print host must be visible while it is being rendered.
    const oldPos=host.style.position, oldLeft=host.style.left, oldDisplay=host.style.display, oldWidth=host.style.width;
    host.style.display='block';
    host.style.position='relative';
    host.style.left='0';
    host.style.width=Math.max(document.documentElement.clientWidth||1200, host.scrollWidth||1200)+'px';
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));

    // html2canvas keeps CSS backgrounds/colors and embedded data-URI logo.
    const canvas=await html2canvas(host,{
      backgroundColor:'#ffffff',
      scale:2,
      useCORS:true,
      allowTaint:false,
      logging:false,
      imageTimeout:15000,
      windowWidth:Math.max(host.scrollWidth,1200),
      onclone:(doc)=>{
        const root=doc.getElementById('__vrDirectPrint');
        if(root){
          root.style.display='block';
          root.style.width=(host.scrollWidth||1200)+'px';
          root.style.background='#fff';
        }
        doc.querySelectorAll('#__vrDirectPrint .letterhead').forEach(el=>{
          el.style.display='flex';
          el.style.background='linear-gradient(135deg,#274156 0%,#1e6e5a 130%)';
          el.style.color='#fff';
        });
        doc.querySelectorAll('#__vrDirectPrint .letterhead img').forEach(img=>{
          img.style.display='block';
          img.style.width='54px';
          img.style.height='60px';
        });
      }
    });

    const pdf=new jsPDF({orientation:'landscape',unit:'mm',format:'a4',compress:true});
    const pageW=297, pageH=210, margin=7;
    const usableW=pageW-margin*2, usableH=pageH-margin*2;
    const pxPerMm=canvas.width/usableW;
    const pagePxH=Math.floor(usableH*pxPerMm);
    let y=0, page=0;
    while(y<canvas.height){
      if(page>0) pdf.addPage('a4','landscape');
      const h=Math.min(pagePxH,canvas.height-y);
      const pageCanvas=document.createElement('canvas');
      pageCanvas.width=canvas.width;
      pageCanvas.height=h;
      const ctx=pageCanvas.getContext('2d');
      ctx.fillStyle='#fff';
      ctx.fillRect(0,0,pageCanvas.width,pageCanvas.height);
      ctx.drawImage(canvas,0,y,canvas.width,h,0,0,canvas.width,h);
      const imgData=pageCanvas.toDataURL('image/jpeg',0.95);
      const mmH=h/pxPerMm;
      pdf.addImage(imgData,'JPEG',margin,margin,usableW,mmH,undefined,'FAST');
      y+=h; page++;
    }

    const now=new Date();
    const pad=n=>String(n).padStart(2,'0');
    const selectedText=($('vrDist')&&$('vrDist').value&&$('vrDist').value!=='__all')?String($('vrDist').selectedOptions[0]?.textContent||''):'';
    const uniqueDists=[...new Set(Object.values(visitBuild($('vrDist').value).byDate).flat().map(r=>r._dist).filter(Boolean))];
    const autoText=uniqueDists.length===1?String(distName(uniqueDists[0])):'';
    const distText=(selectedText||autoText||'Barcha_tumanlar').replace(/[^A-Za-zА-Яа-яА-Яа-я0-9_-]+/g,'_');
    const Dpdf=visitBuild($('vrDist').value);
    const range=visitDateRangeLabel(Dpdf).replace(/[^0-9. –-]+/g,'').trim().replace(/[ –]+/g,'_');
    const name='Tashriflar_GPS_'+distText+'_'+(range||now.getFullYear()+'-'+pad(now.getMonth()+1)+'-'+pad(now.getDate()))+'.pdf';
    pdf.save(name);
    host.style.position=oldPos;
    host.style.left=oldLeft;
    host.style.display=oldDisplay;
    host.style.width=oldWidth;
    if(msg) msg.innerHTML='<div class="msg ok">✅ Rangli PDF kompyuterga saqlandi: <b>'+name+'</b></div>';
  }catch(e){
    console.error('visitGeneratePDF:',e);
    if(msg) msg.innerHTML='<div class="msg err">⚠️ PDF yaratishda xatolik: '+esc(e.message||e)+'</div>';
  }
}
function visitPrintPDF(){ visitOpenPrintWindow('download'); }
function visitDownloadPDF(){ visitOpenPrintWindow('download'); }
function visitBrowserPrint(){ visitOpenPrintWindow('print'); }
// Excel eksporti — EKRANDAGI/PDF jadval bilan AYNAN bir xil ko'rinishda: har bir sana o'z sarlavhasi
// (🗓 DD.MM.YYYY) va o'z bosh qatori (№, ГРУППИРОВКА, ВРЕМЯ ВХОДА...) bilan alohida bloklarga
// ajratilgan, har kun oxirida "Kunlik jami tashriflar" qatori, har oy oxirida "Oylik jami" qatori.
// Faqat 2+ sana tanlanganda "Umumiy ro'yxat" jamlanma jadvali qo'shiladi (bitta sanada ekrandagi
// bilan aynan bir xil bo'lib, ma'lumot ikki marta chiqib qolmasligi uchun).
function visitExportExcel(){
  if(!$('vrDist')||!$('vrDist').value){toast('vrMsg','Avval tumanni tanlang.','err');return;}
  const D=visitBuild($('vrDist').value);
  if(!D.dates.length){toast('vrMsg','Eksport qilish uchun ma\'lumot topilmadi.','err');return;}

  // Excel fayli PDF/chop etishdagi HISOBOTNING O'ZI bilan bir xil ko'rinishda yaratiladi.
  // HTML jadval .xls sifatida saqlanadi — Excel uni ranglar, markazlashuv, sarlavha va logosi bilan ochadi.
  VISIT_EXCEL_MODE=true;
  let inner;
  try{ inner=visitPrintInner(); } finally{ VISIT_EXCEL_MODE=false; }
  const css=`
    *{box-sizing:border-box} body{font-family:Arial,sans-serif;background:#fff;color:#123;margin:18px;font-size:12px}
    .letterhead{display:flex;align-items:center;gap:14px;background:#3f3f3f;color:var(--pm-fg,#fff);padding:12px 16px;border-radius:0;margin-bottom:0}
    .letterhead img{width:54px;height:54px;object-fit:contain}.lh-org{font-size:16px;font-weight:800;text-transform:uppercase}.lh-sub{font-size:11px;margin-top:4px;opacity:.9}
    .lh-rule{height:4px;background:#c6a42b;margin-bottom:12px}
    .vr-report{max-width:100%;margin:0 auto}.vr-title{text-align:center;font-size:20px;font-weight:800;margin:8px 0 2px}.vr-sub{text-align:center;color:var(--pm-t2,#52606d);margin-bottom:10px}
    .vr-sectitle{font-weight:800;font-size:14px;margin:12px 0 6px;text-align:center}.vr-date{display:inline-block;background:#245d50;color:var(--pm-fg,#fff);border-radius:14px;padding:5px 12px;font-weight:800;margin:8px 0}
    table.data,.vr-table{width:100%;border-collapse:collapse;table-layout:fixed} th{background:#eef3f5;font-weight:800;text-align:center;vertical-align:middle;border:1px solid #cbd5da;padding:7px} td{border:1px solid #d3dadd;padding:5px;text-align:center;vertical-align:middle;word-wrap:break-word}
    td.num,th.num{text-align:center}.vr-month{margin:10px 0;padding:8px 12px;background:#f3f4f5;border:1px solid #d8dce0;border-radius:8px;text-align:right;font-weight:800}
    .vr-machine-summary{display:flex;gap:10px;margin:12px 0}.vr-ms-item{flex:1;border:1px solid #d8dce0;border-radius:8px;padding:10px;text-align:center;background:#fafafa}.vr-ms-item strong{display:block;font-size:16px}.vr-ms-icon{font-size:18px}.vr-ms-item small{font-weight:400}
    @page{size:A4 landscape;margin:10mm}
    /* ===== EXCEL UCHUN MOSLASHTIRILGAN QIZIL RAMKA =====
       Excel HTML->XLS konvertorida <style> blokidagi klasslar va span'ga qo'yilgan
       border/fon ko'pincha e'tiborga olinmaydi — u faqat <td>ning o'ziga INLINE
       style="..." orqali berilgan border/fonni ishonchli o'qiydi. Shu sabab qizil
       ramka endi JavaScript orqali to'g'ridan-to'g'ri katakka (td) inline
       qo'yiladi (qarang: VISIT_EXCEL_MODE), bu yerda faqat matn rangini
       soddalashtiramiz — pastdagi ramka span'i endi shaffof.
    */
    .vr-special-time-wrap{display:inline!important;border:0!important;background:transparent!important;color:#c42f2f!important;font-weight:900!important;padding:0!important}
    .vr-special-time{display:inline!important;color:#c42f2f!important;font-weight:900!important}
    tr.vr-vehicle-row td{mso-pattern:none}
  `;
  const now=new Date();
  const distLabel=($('vrDist').value==='__all'?'Barcha tumanlar':distName($('vrDist').value));
  const range=visitDateRangeLabel(D).replace(/[^0-9. –-]+/g,'').trim().replace(/[ –]+/g,'_');
  const safe=(distLabel||'Barchasi').replace(/[\/:*?"<>|]+/g,'_');
  const name=`Tashriflar_GPS_${safe}_${range||now.toISOString().slice(0,10)}.xls`;
  const html=`<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="ProgId" content="Excel.Sheet"><title>${esc(distLabel)} — GPS tashriflar hisoboti</title><style>${css}
/* ===== GPS hisobot yozuvlarini markazga tekislash ===== */
.vr-report-heading,
.vr-report-title,
.vr-report-subtitle{
  text-align:center !important;
}
.vr-report-title{
  display:flex !important;
  align-items:center !important;
  justify-content:center !important;
  width:100% !important;
}
.vr-report-subtitle{
  display:block !important;
  width:100% !important;
  margin-left:auto !important;
  margin-right:auto !important;
}

/* ===== FINAL UI PATCH: ustunlar ichida qat'iy joylashuv ===== */
.vr-single-table{table-layout:fixed!important;width:100%!important;max-width:100%!important;border-collapse:collapse!important}
.vr-single-table th,.vr-single-table td{box-sizing:border-box!important;min-width:0!important;max-width:none!important;overflow:hidden!important}
.vr-single-table:has(th.vr-col-date) .vr-col-no{width:3%!important}
.vr-single-table:has(th.vr-col-date) .vr-col-vehicle{width:22%!important}
.vr-single-table:has(th.vr-col-date) .vr-col-mchj{width:14%!important}
.vr-single-table:has(th.vr-col-date) .vr-col-date{width:7%!important}
.vr-single-table:has(th.vr-col-date) th:nth-child(5){width:10%!important}
.vr-single-table:has(th.vr-col-date) th:nth-child(6){width:10%!important}
.vr-single-table:has(th.vr-col-date) th:nth-child(7){width:8%!important}
.vr-single-table:has(th.vr-col-date) th:nth-child(8){width:9%!important}
.vr-single-table:has(th.vr-col-date) th:nth-child(9){width:11%!important}
.vr-single-table:has(th.vr-col-date) th:nth-child(10){width:6%!important}
.vr-single-table:not(:has(th.vr-col-date)) .vr-col-no{width:3%!important}
.vr-single-table:not(:has(th.vr-col-date)) .vr-col-vehicle{width:24%!important}
.vr-single-table:not(:has(th.vr-col-date)) .vr-col-mchj{width:14%!important}
.vr-single-table:not(:has(th.vr-col-date)) th:nth-child(4){width:11%!important}
.vr-single-table:not(:has(th.vr-col-date)) th:nth-child(5){width:11%!important}
.vr-single-table:not(:has(th.vr-col-date)) th:nth-child(6){width:8%!important}
.vr-single-table:not(:has(th.vr-col-date)) th:nth-child(7){width:10%!important}
.vr-single-table:not(:has(th.vr-col-date)) th:nth-child(8){width:13%!important}
.vr-single-table:not(:has(th.vr-col-date)) th:nth-child(9){width:6%!important}
.vr-single-table .vr-vehicle-cell{white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
.vr-single-table .vr-vehicle-text{display:inline!important;white-space:nowrap!important}
.vr-single-table .vr-mchj-cell{white-space:normal!important;overflow-wrap:anywhere!important;word-break:break-word!important;line-height:1.15!important}
.vr-single-table td:has(.vr-reentry-badge){overflow:hidden!important;white-space:nowrap!important;text-align:center!important}
.vr-reentry-badge{display:inline-flex!important;align-items:center!important;justify-content:center!important;box-sizing:border-box!important;max-width:100%!important;min-width:0!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:clip!important;padding:3px 5px!important;font-size:9.5px!important;line-height:1.1!important;border-radius:999px!important}
.vr-special-time-wrap{display:inline-flex!important;box-sizing:border-box!important;max-width:100%!important;min-width:0!important;width:auto!important;overflow:hidden!important;white-space:nowrap!important;text-overflow:clip!important;padding:3px 6px!important}
.vr-single-table td:has(.vr-special-time-wrap){overflow:hidden!important;white-space:nowrap!important;text-align:center!important;padding-left:3px!important;padding-right:3px!important}
.vr-special-time{white-space:nowrap!important;overflow:hidden!important;text-overflow:clip!important}
/* ===== FINAL PROFESSIONAL GPS TABLE FIX ===== */
.vr-list-caption{margin-top:2px!important;background:linear-gradient(135deg,#f7fbf9,#eef6f2)!important;border-color:#d7e6df!important;color:#174d41!important}
.vr-single-table{table-layout:fixed!important;width:100%!important;max-width:100%!important;border-collapse:separate!important;border-spacing:0!important}
.vr-single-table th,.vr-single-table td{box-sizing:border-box!important;min-width:0!important;max-width:none!important;overflow:hidden!important}
.vr-single-table th{white-space:nowrap!important;text-overflow:clip!important;font-size:10.5px!important;padding:7px 5px!important;letter-spacing:.15px!important}
.vr-single-table td{font-size:11px!important;padding:6px 5px!important;line-height:1.2!important;overflow-wrap:anywhere!important}
/* Multi-date: № 4%, mashina 18%, MCHJ 13%, sana 8%, kirish/chiqish 13% each,
   tashrif 8%, davomiylik 8%, geozona 10%, masofa 5% = 100%. */
.vr-single-table:has(th.vr-col-date) .vr-col-no{width:4%!important}
.vr-single-table:has(th.vr-col-date) .vr-col-vehicle{width:18%!important}
.vr-single-table:has(th.vr-col-date) .vr-col-mchj{width:13%!important}
.vr-single-table:has(th.vr-col-date) .vr-col-date{width:8%!important}
.vr-single-table:has(th.vr-col-date) th:nth-child(5){width:13%!important}
.vr-single-table:has(th.vr-col-date) th:nth-child(6){width:13%!important}
.vr-single-table:has(th.vr-col-date) th:nth-child(7){width:8%!important}
.vr-single-table:has(th.vr-col-date) th:nth-child(8){width:8%!important}
.vr-single-table:has(th.vr-col-date) th:nth-child(9){width:10%!important}
.vr-single-table:has(th.vr-col-date) th:nth-child(10){width:5%!important}
/* Single-date: № 4%, mashina 20%, MCHJ 14%, kirish/chiqish 14% each,
   tashrif 8%, davomiylik 9%, geozona 11%, masofa 6% = 100%. */
.vr-single-table:not(:has(th.vr-col-date)) .vr-col-no{width:4%!important}
.vr-single-table:not(:has(th.vr-col-date)) .vr-col-vehicle{width:20%!important}
.vr-single-table:not(:has(th.vr-col-date)) .vr-col-mchj{width:14%!important}
.vr-single-table:not(:has(th.vr-col-date)) th:nth-child(4){width:14%!important}
.vr-single-table:not(:has(th.vr-col-date)) th:nth-child(5){width:14%!important}
.vr-single-table:not(:has(th.vr-col-date)) th:nth-child(6){width:8%!important}
.vr-single-table:not(:has(th.vr-col-date)) th:nth-child(7){width:9%!important}
.vr-single-table:not(:has(th.vr-col-date)) th:nth-child(8){width:11%!important}
.vr-single-table:not(:has(th.vr-col-date)) th:nth-child(9){width:6%!important}
.vr-single-table .vr-vehicle-cell{white-space:normal!important;overflow:hidden!important;text-overflow:ellipsis!important;text-align:left!important}
.vr-single-table .vr-vehicle-text{display:inline!important;white-space:normal!important;overflow-wrap:anywhere!important;word-break:break-word!important}
.vr-single-table .vr-mchj-cell{white-space:normal!important;overflow-wrap:anywhere!important;word-break:break-word!important;line-height:1.15!important}
.vr-single-table td:has(.vr-reentry-badge){overflow:hidden!important;white-space:normal!important;text-align:center!important;padding-left:3px!important;padding-right:3px!important}
.vr-reentry-badge{display:inline-flex!important;align-items:center!important;justify-content:center!important;box-sizing:border-box!important;width:100%!important;max-width:100%!important;min-width:0!important;white-space:normal!important;overflow:hidden!important;text-overflow:clip!important;padding:3px 3px!important;font-size:8.8px!important;line-height:1.05!important;border-radius:999px!important;border:1px solid #e08a8a!important;background:#fff4f4!important;color:#a83d3d!important;font-weight:800!important}
.vr-special-time-wrap{display:inline-flex!important;box-sizing:border-box!important;max-width:100%!important;min-width:0!important;width:auto!important;overflow:hidden!important;white-space:nowrap!important;text-overflow:clip!important;padding:3px 5px!important}
.vr-single-table td:has(.vr-special-time-wrap){overflow:hidden!important;white-space:nowrap!important;text-align:center!important;padding-left:3px!important;padding-right:3px!important}
.vr-special-time{white-space:nowrap!important;overflow:hidden!important;text-overflow:clip!important;font-size:10px!important}
.vr-normal-time{white-space:nowrap!important;font-size:10px!important;font-weight:700!important}
.vr-table tbody tr.vr-reentry-row td{background:linear-gradient(90deg,#fff4f4,#fffafa)!important;color:#8f3c3c!important}
.vr-table tbody tr.vr-reentry-row td:first-child{border-left:4px solid #c94b4b!important}
/* Print/PDF: faqat hisobotning o'zi; tashkilotning yuqori satri chiqarilmaydi. */
@media print{
  .vr-report-org{display:none!important}
  .vr-report-title{font-size:15px!important}
  .vr-report-subtitle:not(.vr-report-org){font-size:9px!important}
  .vr-single-table th{font-size:8px!important;padding:4px 3px!important}
  .vr-single-table td{font-size:8px!important;padding:3px 3px!important}
  .vr-normal-time,.vr-special-time{font-size:8px!important}
  .vr-reentry-badge{font-size:7.2px!important;padding:2px!important}
}
@media(max-width:900px){.vr-single-table{font-size:10px!important}.vr-single-table th,.vr-single-table td{font-size:10px!important;padding:5px 4px!important}.vr-reentry-badge{font-size:8.5px!important;padding:2px 3px!important}.vr-special-time-wrap{font-size:9.5px!important;padding:2px 4px!important}}
</style>
</head><body>${inner}</body></html>`;
  const blob=new Blob(['\ufeff',html],{type:'application/vnd.ms-excel;charset=utf-8'});
  downloadBlobFile(blob,name).then(res=>{
    if(res==='cancel') return;
    if(res==='fail') toast('vrMsg','⚠️ Excel fayl yuklanmadi. Chrome/Edge’da yuklab olishga ruxsat bering.','err');
    else toast('vrMsg','📊 Excel hisobot PDF/chop etishdagi ko\'rinish bilan bir xil shaklda yuklab olindi.','ok');
  });
}
// Sana filtri uchun tezkor tugmalar — qidirishni osonlashtiradi.
function vrQuickRange(kind){
  const today=new Date(); const iso=d=>isoLocal(d);   // mahalliy (Toshkent) sana: UTC bilan 00:00–05:00 da «kecha» chiqib qolardi
  if(kind==='all'){ $('vrFrom').value=''; $('vrTo').value=''; renderVisitReport(); return; }
  if(kind==='today'){ $('vrFrom').value=iso(today); $('vrTo').value=iso(today); renderVisitReport(); return; }
  if(kind==='week'){
    const day=(today.getDay()+6)%7; // dushanbadan boshlab
    const mon=new Date(today); mon.setDate(today.getDate()-day);
    $('vrFrom').value=iso(mon); $('vrTo').value=iso(today); renderVisitReport(); return;
  }
  if(kind==='month'){
    $('vrFrom').value=iso(new Date(today.getFullYear(),today.getMonth(),1));
    $('vrTo').value=iso(today); renderVisitReport(); return;
  }
}
// Sana tanlanganda — o'chirishdan OLDIN o'sha kunning HAQIQIY mashinalarini jadval qilib ko'rsatadi,
// shu tufayli foydalanuvchi "chindan ham shu kunning mashinalarimi?" ni ko'zi bilan tekshirib ko'radi.
function vrDeleteDateMatches(date){
  const distSel=$('vrDist')?.value||'__all';
  const targets=distSel==='__all'?Object.keys(DB.visits||{}):[distSel];
  const rows=[];
  targets.forEach(id=>{
    (DB.visits[id]||[]).forEach(r=>{
      if(r&&r.tin&&r.tin.date===date) rows.push(Object.assign({},r,{_dist:id}));
    });
  });
  rows.sort((a,b)=>(a.tin.time||'').localeCompare(b.tin.time||''));
  return rows;
}
function renderVrDeleteDatePreview(){
  const box=$('vrDeleteDatePreview'); if(!box) return;
  const date=($('vrDeleteDate')?.value||'').trim();
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)){ box.innerHTML=''; return; }
  const rows=vrDeleteDateMatches(date);
  if(!rows.length){
    box.innerHTML=`<div class="hint" style="padding:8px;background:#0a1512;border:1px dashed #1e6e5a;border-radius:8px">${esc(ddmm(date))} kunida hech qanday tashrif topilmadi — o'chiriladigan narsa yo'q.</div>`;
    return;
  }
  let h=`<div class="hint" style="margin-bottom:4px">🔎 <b>${esc(ddmm(date))}</b> kuni — <b>${rows.length}</b> ta yozuv topildi. O'CHIRISH bosilsa, faqat ANA SHU qatorlar o'chiriladi:</div>`;
  h+=`<div class="vr-table-scroll" style="max-height:260px;overflow-y:auto"><table class="data" style="width:100%"><thead><tr><th>MASHINA</th><th>DXSH / TUMAN</th><th>KIRISH</th><th>CHIQISH</th><th>GEOZONA</th></tr></thead><tbody>`;
  rows.forEach(r=>{
    const m=mchjForVisit(r);
    const dxshLabel=(m&&m.name)?m.name:distName(r._dist);
    h+=`<tr><td>${esc(r.plate||'')}</td><td>${esc(dxshLabel||'')}</td><td>${esc(r.tin.time||'')}</td><td>${esc(r.toutStr||'—')}</td><td>${esc(r.geozone||'—')}</td></tr>`;
  });
  h+=`</tbody></table></div>`;
  box.innerHTML=h;
}
// Joriy filtr (tuman + sana oralig'i + mashina raqami) bo'yicha topilgan SAQLANGAN yozuvlarni
// butunlay DB.visits'dan o'chiradi — «qidirishni osonroq qilib, o'chirish tugmasini ham qo'sh»
// so'rovi bo'yicha.
function visitDeleteDate(){
  const date=($('vrDeleteDate')?.value||'').trim();
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)){toast('vrMsg','Avval o‘chiriladigan sanani tanlang.','err');return;}
  const distSel=$('vrDist')?.value||'__all';
  const targets=distSel==='__all'?Object.keys(DB.visits||{}):[distSel];
  const rows=vrDeleteDateMatches(date);
  if(!rows.length){toast('vrMsg',`${ddmm(date)} kunida o‘chiriladigan tashrif topilmadi.`,'info');return;}
  const scope=distSel==='__all'?'barcha tumanlar':distName(distSel);
  // Tasdiqlash oynasida ENDI faqat son emas — birinchi bir nechta mashina raqami ham ko'rsatiladi,
  // shu orqali foydalanuvchi haqiqatan ham to'g'ri kun/mashinalar ekanini tasdiqlaydi.
  const sampleList=rows.slice(0,8).map(r=>`• ${r.plate} (${r.tin.time||''})`).join('\n');
  const more=rows.length>8?`\n… va yana ${rows.length-8} ta`:'';
  if(!confirm(`${ddmm(date)} kunidagi ${rows.length} ta tashrif (${scope}) BUTUNLAY o‘chirilsinmi?\n\nO'chiriladigan mashinalar:\n${sampleList}${more}\n\nBoshqa kunlarning ma’lumotlari o‘chirilmaydi.`)) return;
  snap('Tashriflar — sana bo‘yicha o‘chirish');
  let matched=0;
  targets.forEach(id=>{
    const before=(DB.visits[id]||[]).length;
    DB.visits[id]=(DB.visits[id]||[]).filter(r=>!(r&&r.tin&&r.tin.date===date));
    matched+=before-DB.visits[id].length;
    if(!DB.visits[id].length) delete DB.visits[id];
  });
  invalidateVisitCache();
  dirty();
  toast('vrMsg',`🗑 ${ddmm(date)} kunidagi ${matched} ta tashrif o‘chirildi. Boshqa kunlar saqlandi.`,'ok');
  if($('vrDeleteDatePreview')) $('vrDeleteDatePreview').innerHTML='';
  renderVisitReport();
}

function visitDeleteFiltered(){
  if(!$('vrDist')||!$('vrDist').value){toast('vrMsg','Avval tumanni tanlang.','err');return;}
  const distId=$('vrDist').value;
  const {from,to}=visitDateRange();
  const plateQ=($('vrPlate')?$('vrPlate').value:'').trim();
  const targets=distId==='__all'?Object.keys(DB.visits||{}):[distId];
  let matched=0;
  targets.forEach(id=>{
    (DB.visits[id]||[]).forEach(r=>{
      let ok=true;
      if(from && r.tin.date<from) ok=false;
      if(to && r.tin.date>to) ok=false;
      if(plateQ && !plateMatchExact(r.plate,plateQ)) ok=false;
      if(ok) matched++;
    });
  });
  if(!matched){toast('vrMsg','Joriy filtrga mos saqlangan yozuv topilmadi.','err');return;}
  if(!confirm(`${matched} ta saqlangan tashrif yozuvi BUTUNLAY o'chirilsinmi? Bu amalni ortga qaytarib bo'lmaydi.`)) return;
  snap('Tashriflar — filtr bo\'yicha o\'chirish');
  targets.forEach(id=>{
    DB.visits[id]=(DB.visits[id]||[]).filter(r=>{
      let ok=true;
      if(from && r.tin.date<from) ok=false;
      if(to && r.tin.date>to) ok=false;
      if(plateQ && !plateMatchExact(r.plate,plateQ)) ok=false;
      return !ok; // saqlanadiganlari — mos KELMAGANLARI
    });
  });
  dirty();
  toast('vrMsg',`🗑 ${matched} ta yozuv o'chirildi.`,'ok');
  renderVisitReport();
}
function gpsPaste(){
  const lines=$('gPaste').value.split(/\n+/).filter(l=>l.trim());
  const all=[];
  for(const ln of lines){
    const cells=ln.split('\t').map(s=>s.trim());
    if(cells.length<2) continue;
    if(POLIGON_TEXNIKA_RE.test(ln)){GPS_TEXNIKA_SKIP++;continue;} // poligonning o'z texnikasi — qatnov emas
    // find datetime cells
    let tin=null,tout=null,geo='',plate='';
    const dts=[];
    cells.forEach((c,idx)=>{const p=parseDT(c);if(p&&p.time)dts.push({idx,p});});
    if(dts.length){tin=dts[0].p; tout=dts[1]?dts[1].p:null;}
    // MUHIM TUZATISH: ilgari birinchi katak (ko'pincha jadvalning № — tartib raqami ustuni: 10, 11,
    // 12, ... 19) TO'G'RIDAN-TO'G'RI davlat raqami deb olinar edi, haqiqiy raqam turgan keyingi
    // katak esa umuman tekshirilmasdan qolardi. Natijada GPS ro'yxatida "19", "18", "17" kabi
    // SOXTA mashinalar paydo bo'lib, hisobot/kamomad jadvalini buzardi. Endi:
    // 1) avval HARFLI to'liq davlat raqami qidiriladi (birinchi 4 katakdan);
    // 2) topilmasa, kamida 3 xonali raqam olinadi — 1-2 xonali tartib raqami (№) hech qachon
    //    davlat raqami deb qabul qilinmaydi.
    for(let i=0;i<Math.min(cells.length,4);i++){
      const p=extractPlate(cells[i]);
      if(p && /[A-Za-z]/.test(p)){plate=p;break;}
    }
    if(!plate){
      for(let i=0;i<Math.min(cells.length,4);i++){
        const p=extractPlate(cells[i]);
        if(p && String(p).replace(/\D/g,'').length>=3){plate=p;break;}
      }
    }
    // geozone: the longest non-datetime, non-numeric cell after datetimes
    for(let i=cells.length-1;i>=0;i--){
      const c=cells[i];
      if(c.length>8 && !parseDT(c) && !/^[\d\s.,:%-]+(км|km)?$/i.test(c)){geo=c;break;}
    }
    plate=resolveFullPlate(plate,null,distForGeo(geo)||'');
    if(plate&&tin) all.push({plate,tin,tout,geozone:geo});
  }
  $('gPaste').value='';
  if(!all.length){toast('gMsg','Qator tanib olinmadi — Excel jadvalidan to\'g\'ridan-to\'g\'ri nusxalang.','err');return;}
  gpsAddRows(all);
}
function clearGpsDay(){
  snap('GPS tozalash');
  if(!confirm(CUR.date+' kungi GPS ma\'lumotlari o\'chirilsinmi?'))return;
  delete DB.gps[CUR.date];dirty();renderAll();
}

/* ==================== GPS TAHLILI (DAVR) ==================== */
function setTPeriodDefault(){
  CUR.tState.from='2025-08-01'; CUR.tState.to='2026-06-30'; renderTahlil();
}
function tahlilRows(){
  // Tanlangan DAVR (from..to) va TUMAN bo'yicha barcha kunlardagi GPS yozuvlarini yig'ib qaytaradi.
  // Signal shovqinidan kelib chiqadigan takroriy yozuvlar mergedGpsForDay() orqali bitta qatnovga
  // birlashtirilgan holda hisoblanadi (xuddi Solishtirish/Jamlanma bo'limlaridagi kabi).
  const st=CUR.tState; const rows=[];
  Object.keys(DB.gps).sort().forEach(date=>{
    if(date<st.from||date>st.to) return;
    mergedGpsForDay(date).forEach(r=>{
      if(distForGeo(r.geozone)===st.dist) rows.push({date,plate:r.plate,tin:r.tin,tout:r.tout,geozone:r.geozone});
    });
  });
  return rows;
}
function dateRange(from,to){
  // from..to oralig'idagi BARCHA kunlarni (bo'shliqsiz, ma'lumot bor-yo'qligidan qat'i nazar) qaytaradi.
  const out=[]; if(!from||!to||from>to) return out;
  let d=new Date(from+'T00:00:00'); const end=new Date(to+'T00:00:00');
  while(d<=end){ out.push(isoLocal(d)); d.setDate(d.getDate()+1); }
  return out;
}
function monthRange(from,to){
  // from..to oralig'idagi BARCHA oylarni (bo'shliqsiz, ma'lumot bor-yo'qligidan qat'i nazar) 'YYYY-MM' shaklida qaytaradi.
  const out=[]; if(!from||!to||from>to) return out;
  let y=+from.slice(0,4), m=+from.slice(5,7);
  const ey=+to.slice(0,4), em=+to.slice(5,7);
  while(y<ey||(y===ey&&m<=em)){ out.push(y+'-'+String(m).padStart(2,'0')); m++; if(m>12){m=1;y++;} }
  return out;
}
const UZ_MONTHS=['Yanvar','Fevral','Mart','Aprel','May','Iyun','Iyul','Avgust','Sentyabr','Oktyabr','Noyabr','Dekabr'];
function monthLabel(mk){ const [y,m]=mk.split('-'); return UZ_MONTHS[(+m)-1]+' '+y; }
function tahlilAgg(){
  // Tanlangan tuman/davr uchun barcha kesimlar bo'yicha yig'ilgan tahlil natijasi.
  // renderTahlil(), exportTahlilExcel() va printTahlilPDF() tomonidan qayta ishlatiladi.
  const st=CUR.tState; const rows=tahlilRows();
  const byPlate={},byMonth={},byDate={};
  const allDays=dateRange(st.from,st.to);
  const allMonths=monthRange(st.from,st.to);
  allDays.forEach(d=>{byDate[d]={cnt:0,vehicles:new Set(),plates:{}};});
  allMonths.forEach(m=>{byMonth[m]={cnt:0,vehicles:new Set(),plates:{}};});
  const __tvg=vgKeyer(rows.map(r=>r.plate));
  rows.forEach(r=>{
    const k=__tvg(r.plate);
    byPlate[k]=byPlate[k]||{plate:r.plate,cnt:0,first:r.date,last:r.date};
    byPlate[k].cnt++;
    if(r.date<byPlate[k].first) byPlate[k].first=r.date;
    if(r.date>byPlate[k].last) byPlate[k].last=r.date;
    if(String(r.plate).length>String(byPlate[k].plate).length) byPlate[k].plate=r.plate; // eng to'liq raqamni ko'rsatish

    const mk=r.date.slice(0,7);
    if(!byMonth[mk]) byMonth[mk]={cnt:0,vehicles:new Set(),plates:{}}; // davr tashqarisidagi oy bo'lsa ham yo'qotmaymiz
    byMonth[mk].cnt++; byMonth[mk].vehicles.add(k);
    if(!byMonth[mk].plates[k]||String(r.plate).length>String(byMonth[mk].plates[k]).length) byMonth[mk].plates[k]=r.plate;

    if(!byDate[r.date]) byDate[r.date]={cnt:0,vehicles:new Set(),plates:{}}; // davr tashqarisidagi kun bo'lsa ham yo'qotmaymiz
    byDate[r.date].cnt++; byDate[r.date].vehicles.add(k);
    if(!byDate[r.date].plates[k]||String(r.plate).length>String(byDate[r.date].plates[k]).length) byDate[r.date].plates[k]=r.plate;
  });
  const activeDays=Object.values(byDate).filter(d=>d.cnt>0).length;
  return {st,rows,byPlate,byMonth,byDate,allDays,allMonths,activeDays};
}
/* ===== Oylik analitika: o'rtacha, eng faol/kam faol oy, so'nggi tendensiya ===== */
function tahlilAnalytics(agg){
  const {byMonth,allMonths}=agg;
  const activeMonths=allMonths.filter(m=>((byMonth[m]||{}).cnt||0)>0);
  const totalCnt=activeMonths.reduce((s,m)=>s+byMonth[m].cnt,0);
  const avg=activeMonths.length?(totalCnt/activeMonths.length):0;
  let busiest=null,quietest=null;
  activeMonths.forEach(m=>{
    const c=byMonth[m].cnt;
    if(!busiest||c>byMonth[busiest].cnt) busiest=m;
    if(!quietest||c<byMonth[quietest].cnt) quietest=m;
  });
  let trendPct=null,trendDir=null;
  if(activeMonths.length>=2){
    const last=activeMonths[activeMonths.length-1], prev=activeMonths[activeMonths.length-2];
    const lastC=byMonth[last].cnt, prevC=byMonth[prev].cnt;
    if(prevC>0){trendPct=Math.round(((lastC-prevC)/prevC)*100);trendDir=lastC>prevC?'up':(lastC<prevC?'down':'same');}
  }
  const maxCnt=Math.max(1,...allMonths.map(m=>(byMonth[m]||{cnt:0}).cnt));
  return {avg,busiest,quietest,trendPct,trendDir,maxCnt,activeMonths};
}
function analyticsSummaryText(a){
  const parts=[];
  parts.push(`O'rtacha oyiga <b>${a.avg.toFixed(1)}</b> qatnov.`);
  if(a.busiest) parts.push(`Eng faol oy — <b>${monthLabel(a.busiest)}</b>.`);
  if(a.quietest) parts.push(`Eng kam faol oy — <b>${monthLabel(a.quietest)}</b>.`);
  if(a.trendPct!=null){
    const dir=a.trendDir==='up'?"o'sish":(a.trendDir==='down'?'pasayish':"o'zgarishsiz");
    parts.push(`So'nggi oy avvalgisiga nisbatan <b>${a.trendPct>0?'+':''}${a.trendPct}% (${dir})</b>.`);
  }
  return parts.join(' ');
}
function renderTahlilAnalytics(agg){
  const el=$('tahlilAnalyticsCard'); if(!el) return;
  const {byMonth,allMonths}=agg;
  const a=tahlilAnalytics(agg);
  let bars='';
  allMonths.forEach(m=>{
    const c=(byMonth[m]||{cnt:0}).cnt;
    const w=a.maxCnt?Math.round(c/a.maxCnt*100):0;
    bars+=`<div style="display:flex;align-items:center;gap:8px;margin:3px 0">
      <div style="width:96px;font-size:12px;color:var(--ink2);flex-shrink:0">${monthLabel(m)}</div>
      <div style="flex:1;background:#eef2f1;border-radius:6px;overflow:hidden;height:16px">
        <div style="width:${w}%;background:var(--brand);height:100%"></div>
      </div>
      <div style="width:40px;text-align:right;font-size:12.5px;font-weight:700">${c}</div>
    </div>`;
  });
  const trendTxt=a.trendPct==null?'—':(a.trendDir==='same'?"o'zgarishsiz":(a.trendDir==='up'?`+${a.trendPct}% ⬆`:`${a.trendPct}% ⬇`));
  el.innerHTML=`
    <div class="cards4" style="margin-bottom:12px">
      <div class="kpi"><div class="v">${a.avg.toFixed(1)}</div><div class="l">O'rtacha qatnov/oy</div></div>
      <div class="kpi blue"><div class="v" style="font-size:16px">${a.busiest?monthLabel(a.busiest):'—'}</div><div class="l">Eng faol oy</div></div>
      <div class="kpi warn"><div class="v" style="font-size:16px">${a.quietest?monthLabel(a.quietest):'—'}</div><div class="l">Eng kam faol oy</div></div>
      <div class="kpi ${a.trendDir==='down'?'bad':''}"><div class="v" style="font-size:16px">${trendTxt}</div><div class="l">So'nggi oy tendensiyasi</div></div>
    </div>
    ${bars||'<div class="hint">Davr tanlanmagan</div>'}`;
}
function renderTahlil(){
  const st=CUR.tState;
  $('tFrom').value=st.from; $('tTo').value=st.to;
  // faqat shu 2 ta tuman uchun chiplar (agar reestrda mavjud bo'lmasa ham nom ko'rinadi)
  let ch='';
  [['baliqchi',"Baliqchi tumani"],['ulugnor',"Ulug'nor tumani"]].forEach(([id,label])=>{
    const d=DB.districts.find(x=>x.id===id); const nm=d?d.name:label;
    ch+=`<div class="chip ${st.dist===id?'active':''}" onclick="CUR.tState.dist='${id}';renderTahlil()">${esc(nm)}</div>`;
  });
  $('tahlilChips').innerHTML=ch;

  const agg=tahlilAgg();
  const {rows,byPlate,byMonth,byDate,allDays,allMonths,activeDays}=agg;

  // Diagnostika: nega tahlil bo'sh yoki to'liq emas — sababini ochiq aytamiz
  let cntAll=0,mnD=null,mxD=null,unas=0;
  Object.keys(DB.gps).forEach(date=>{
    mergedGpsForDay(date).forEach(r=>{
      const di=distForGeo(r.geozone);
      if(di===st.dist){cntAll++; if(!mnD||date<mnD)mnD=date; if(!mxD||date>mxD)mxD=date;}
      else if(!di && r.geozone) unas++;
    });
  });
  const dgEl=$('tahlilDiag');
  if(dgEl){
    const fdd=d=>d?d.split('-').reverse().join('.'):'';
    const outside=cntAll-rows.length;
    let dh='';
    if(outside>0) dh+=`📅 Bu tuman uchun jami <b>${cntAll}</b> ta qatnov yuklangan, shundan <b>${outside}</b> tasi tanlangan davrdan TASHQARIDA qolyapti (ma'lumot ${fdd(mnD)} – ${fdd(mxD)} oralig'ida). <button class="btn sm" onclick="tahlilFitPeriod()">📅 Davrni ma'lumotga moslash</button>`;
    if(unas) dh+=`${dh?'<br>':''}⚠️ ${unas} ta GPS yozuvining geozonasi hech bir tumanga biriktirilmagan — «🛰 GPS» bo'limida o'sha kunni ochib, «Biriktirilmagan geozonalar» ro'yxatida tumanni tanlang, shunda ular tahlilga qo'shiladi.`;
    if(dh){dgEl.innerHTML=dh; dgEl.className='msg show '+(rows.length?'info':'err');}
    else dgEl.className='msg';
  }
  const avgPerDay=activeDays?(rows.length/activeDays):0;
  const periodLbl=`${st.from.split('-').reverse().join('.')} – ${st.to.split('-').reverse().join('.')}`;
  $('tahlilKpi').innerHTML=`
    <div class="kpi"><div class="v">${rows.length}</div><div class="l">Jami qatnovlar</div></div>
    <div class="kpi blue"><div class="v">${Object.keys(byPlate).length}</div><div class="l">Faol mashinalar</div></div>
    <div class="kpi warn"><div class="v">${activeDays}</div><div class="l">Faoliyat bo'lgan kunlar</div></div>
    <div class="kpi"><div class="v">${avgPerDay.toFixed(1)}</div><div class="l">O'rtacha qatnov/kun</div></div>`;

  let vh='<tr><th>Davlat raqami</th><th>DXSH</th><th>Qatnovlar soni</th><th>Birinchi qatnov</th><th>Oxirgi qatnov</th></tr>';
  Object.values(byPlate).sort((a,b)=>b.cnt-a.cnt).forEach(v=>{
    vh+=`<tr><td><b>${esc(v.plate)}</b></td><td>${esc(mchjLabel(v.plate))}</td><td class="num">${v.cnt}</td><td>${v.first.split('-').reverse().join('.')}</td><td>${v.last.split('-').reverse().join('.')}</td></tr>`;
  });
  if(!Object.keys(byPlate).length) vh+='<tr><td colspan="5" style="text-align:center;color:var(--ink2)">Bu davr/tuman uchun GPS ma\'lumoti topilmadi — «🛰 GPS» bo\'limidan tegishli kunlar uchun ma\'lumot yuklang</td></tr>';
  $('tahlilVehTbl').innerHTML=vh;
  $('tahlilVehTitle').textContent=`🚛 Mashinalar kesimida faollik — ${distName(st.dist)} (${periodLbl})`;

  // ===== Kunlar kesimida (bo'shliqsiz, kumulyativ jami bilan) =====
  let dayh='<tr><th>Sana</th><th>Hafta kuni</th><th>Qatnovlar soni</th><th>Faol mashinalar</th><th>Davlat raqamlari</th><th>O\'sib boruvchi jami</th></tr>';
  let running=0; const haftaKun=['Yak','Dush','Sesh','Chor','Pay','Jum','Shan'];
  allDays.forEach(d=>{
    const rec=byDate[d]||{cnt:0,vehicles:new Set(),plates:{}};
    running+=rec.cnt;
    const wd=haftaKun[new Date(d+'T00:00:00').getDay()];
    const rowCls=rec.cnt===0?' style="color:var(--ink2)"':'';
    const plateList=Object.values(rec.plates||{}).sort().join(', ');
    dayh+=`<tr${rowCls}><td>${d.split('-').reverse().join('.')}</td><td>${wd}</td><td class="num">${rec.cnt}</td><td class="num">${rec.vehicles.size}</td><td style="font-size:12.5px">${esc(plateList)}</td><td class="num"><b>${running}</b></td></tr>`;
  });
  if(!allDays.length) dayh+='<tr><td colspan="6" style="text-align:center;color:var(--ink2)">Davr tanlanmagan</td></tr>';
  else dayh+=`<tr style="background:#f0f4f3;font-weight:700"><td colspan="2">JAMI (${allDays.length} kun)</td><td class="num">${rows.length}</td><td class="num">${Object.keys(byPlate).length}</td><td></td><td class="num">${running}</td></tr>`;
  $('tahlilDayTbl').innerHTML=dayh;
  $('tahlilDayTitle').textContent=`📆 Kunlar kesimida faollik — ${distName(st.dist)} (${periodLbl})`;

  // ===== Oylar kesimida (bo'shliqsiz — davr ichidagi barcha oylar, qatnov + faol mashina soni + raqamlar) =====
  let mh='<tr><th>Oy</th><th>Qatnovlar soni</th><th>Faol mashinalar</th><th>Davlat raqamlari</th></tr>';
  allMonths.forEach(m=>{
    const rec=byMonth[m]||{cnt:0,vehicles:new Set(),plates:{}};
    const plateList=Object.values(rec.plates||{}).sort().join(', ');
    const rowCls=rec.cnt===0?' style="color:var(--ink2)"':'';
    mh+=`<tr${rowCls}><td>${monthLabel(m)}</td><td class="num">${rec.cnt}</td><td class="num">${rec.vehicles.size}</td><td style="font-size:12.5px">${esc(plateList)}</td></tr>`;
  });
  if(!allMonths.length) mh+='<tr><td colspan="4" style="text-align:center;color:var(--ink2)">Davr tanlanmagan</td></tr>';
  else mh+=`<tr style="background:#f0f4f3;font-weight:700"><td>JAMI (${allMonths.length} oy)</td><td class="num">${rows.length}</td><td class="num">${Object.keys(byPlate).length}</td><td></td></tr>`;
  $('tahlilMonthTbl').innerHTML=mh;
  renderTahlilAnalytics(agg);

  $('tahlilDetailBtn').textContent=st.showAll?"🙈 Yozuvlarni yashirish":"🔍 Barcha yozuvlarni ko'rsatish";
  $('tahlilDetailWrap').style.display=st.showAll?'block':'none';
  if(st.showAll){
    let dh='<tr><th>Sana</th><th>Davlat raqami</th><th>Kirish vaqti</th><th>Chiqish vaqti</th><th>Geozona</th></tr>';
    rows.slice().sort((a,b)=>(a.date+(a.tin||'')).localeCompare(b.date+(b.tin||''))).forEach(r=>{
      dh+=`<tr><td>${r.date.split('-').reverse().join('.')}</td><td><b>${esc(r.plate)}</b></td><td>${esc(r.tin||'')}</td><td>${esc(r.tout||'')}</td><td>${esc(r.geozone||'')}</td></tr>`;
    });
    if(!rows.length) dh+='<tr><td colspan="5" style="text-align:center;color:var(--ink2)">Yozuv topilmadi</td></tr>';
    $('tahlilDetailTbl').innerHTML=dh;
  }

  renderTahlilPrint(agg);
}
function renderTahlilPrint(agg){
  const {st,rows,byPlate,byMonth,byDate,allDays,allMonths,activeDays}=agg||tahlilAgg();
  const periodLbl=`${st.from.split('-').reverse().join('.')} – ${st.to.split('-').reverse().join('.')}`;
  let dayRows=''; let running=0;
  allDays.forEach((d,i)=>{
    const rec=byDate[d]||{cnt:0,vehicles:new Set(),plates:{}};
    running+=rec.cnt;
    const plateList=Object.values(rec.plates||{}).sort().join(', ');
    dayRows+=`<tr><td>${i+1}</td><td>${d.split('-').reverse().join('.')}</td><td>${rec.cnt}</td><td>${rec.vehicles.size}</td><td class="lft" style="font-size:11px">${esc(plateList)}</td><td><b>${running}</b></td></tr>`;
  });
  if(!dayRows) dayRows='<tr><td colspan="6">Ma\'lumot yo\'q</td></tr>';
  let monthRows='';
  allMonths.forEach(m=>{
    const rec=byMonth[m]||{cnt:0,vehicles:new Set(),plates:{}};
    const plateList=Object.values(rec.plates||{}).sort().join(', ');
    monthRows+=`<tr><td>${monthLabel(m)}</td><td>${rec.cnt}</td><td>${rec.vehicles.size}</td><td class="lft" style="font-size:11px">${esc(plateList)}</td></tr>`;
  });
  if(!monthRows) monthRows='<tr><td colspan="4">Ma\'lumot yo\'q</td></tr>';
  let vehRows='';
  Object.values(byPlate).sort((a,b)=>b.cnt-a.cnt).forEach((v,i)=>{
    vehRows+=`<tr><td>${i+1}</td><td class="lft">${esc(v.plate)}</td><td>${v.cnt}</td><td>${v.first.split('-').reverse().join('.')}</td><td>${v.last.split('-').reverse().join('.')}</td></tr>`;
  });
  if(!vehRows) vehRows='<tr><td colspan="5">Ma\'lumot yo\'q</td></tr>';
  const logoSrc=(document.querySelector('.letterhead img')||{}).src||'';
  $('tahlilReportArea').innerHTML=`
    <div class="rep-head"><img src="${logoSrc}">
      <div class="rep-org">"Chiqindi poligonlarini boshqarish direksiyasi" davlat muassasasi<br>Andijon viloyat hududiy boshqarmasi</div></div>
    <div class="rep-title">${esc(distName(st.dist))} — GPS monitoring tahlili<br>(${periodLbl})</div>
    <table class="official">
      <tr><td class="lft"><b>Jami qatnovlar</b></td><td>${rows.length}</td><td class="lft"><b>Faol mashinalar</b></td><td>${Object.keys(byPlate).length}</td><td class="lft"><b>Faoliyat bo'lgan kunlar</b></td><td>${activeDays} / ${allDays.length}</td></tr>
    </table>
    <h4 style="margin:16px 0 6px;font-size:13px">Kunlar kesimida (${allDays.length} kun, bo'shliqsiz)</h4>
    <table class="official"><tr><th>№</th><th>Sana</th><th>Qatnov</th><th>Faol mashina</th><th>Davlat raqamlari</th><th>O'sib boruvchi jami</th></tr>${dayRows}
      <tr class="total"><td colspan="2">Jami</td><td>${rows.length}</td><td>${Object.keys(byPlate).length}</td><td></td><td>${running}</td></tr></table>
    <h4 style="margin:16px 0 6px;font-size:13px">Oylar kesimida</h4>
    <table class="official"><tr><th>Oy</th><th>Qatnov</th><th>Faol mashina</th><th>Davlat raqamlari</th></tr>${monthRows}
      <tr class="total"><td>Jami (${allMonths.length} oy)</td><td>${rows.length}</td><td>${Object.keys(byPlate).length}</td><td></td></tr></table>
    <h4 style="margin:16px 0 6px;font-size:13px">📈 Tahliliy xulosa</h4>
    <table class="official"><tr><td class="lft" colspan="4">${analyticsSummaryText(tahlilAnalytics({byMonth,allMonths,rows}))}</td></tr></table>
    <h4 style="margin:16px 0 6px;font-size:13px">Mashinalar kesimida</h4>
    <table class="official"><tr><th>№</th><th>Davlat raqami</th><th>Qatnov</th><th>Birinchi</th><th>Oxirgi</th></tr>${vehRows}</table>
    <div class="rep-sign"><span>Poligonlar bo'yicha texnik</span><span>${window.__qrMid||'_______________'}</span><span>R.Boynazarov</span></div>`;
}
function toggleTahlilDetail(){CUR.tState.showAll=!CUR.tState.showAll;renderTahlil();}
function tahlilFitPeriod(){
  // Davrni tanlangan tuman bo'yicha MAVJUD ma'lumotning birinchi–oxirgi kuniga moslashtiradi
  const st=CUR.tState; let mn=null,mx=null;
  Object.keys(DB.gps).forEach(date=>{
    mergedGpsForDay(date).forEach(r=>{ if(distForGeo(r.geozone)===st.dist){ if(!mn||date<mn)mn=date; if(!mx||date>mx)mx=date; } });
  });
  if(!mn){toast('topMsg','Bu tuman uchun GPS yozuvi topilmadi.','info');return;}
  st.from=mn; st.to=mx; renderTahlil();
}
function printTahlilPDF(){
  document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x.dataset.t==='tahlil'));
  document.querySelectorAll('.panel').forEach(p=>p.classList.remove('active'));
  $('p-tahlil').classList.add('active');
  renderTahlilPrint(tahlilAgg());
  if(!inFrame()){
    document.body.classList.add('print-tahlil');
    setTimeout(()=>{
      try{ window.print(); }catch(e){}
      document.body.classList.remove('print-tahlil');
    },150);
    return;
  }
  // iframe/AI muhiti: alohida oynada chop etamiz
  const inner=`<div class="panel active" id="p-tahlil"><div class="card" id="tahlilPrintCard">${$('tahlilPrintWrap').outerHTML}</div></div>`;
  if(!openPrintWindow('print-tahlil',inner)) printBlockedMsg();
}
function exportTahlilExcel(){
  if(!__libXlsx()){toast('topMsg','Excel kutubxonasi yuklanmadi (internet kerak).','err');return;}
  const agg=tahlilAgg(); const {st,rows,byPlate,byMonth,byDate,allDays,allMonths}=agg;
  const wb=XLSX.utils.book_new();
  // 1) Kunlar kesimida (bo'shliqsiz, kumulyativ jami)
  let running=0;
  const ds=[['Tuman',distName(st.dist)],['Davr',`${st.from} — ${st.to}`],[],['Sana','Qatnovlar soni','Faol mashinalar','Davlat raqamlari','O\'sib boruvchi jami']];
  allDays.forEach(d=>{const rec=byDate[d]||{cnt:0,vehicles:new Set(),plates:{}};running+=rec.cnt;ds.push([d,rec.cnt,rec.vehicles.size,Object.values(rec.plates||{}).sort().join(', '),running]);});
  ds.push(['JAMI',rows.length,Object.keys(byPlate).length,'',running]);
  XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(ds),'Kunlar');
  // 2) Oylar kesimida
  const ms=[['Oy','Qatnovlar soni','Faol mashinalar','Davlat raqamlari']];
  allMonths.forEach(m=>{const rec=byMonth[m]||{cnt:0,vehicles:new Set(),plates:{}};ms.push([monthLabel(m),rec.cnt,rec.vehicles.size,Object.values(rec.plates||{}).sort().join(', ')]);});
  XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(ms),'Oylar');
  // 3) Mashinalar kesimida
  const vs=[['Davlat raqami','Qatnovlar soni','Birinchi qatnov','Oxirgi qatnov']];
  Object.values(byPlate).sort((a,b)=>b.cnt-a.cnt).forEach(v=>vs.push([v.plate,v.cnt,v.first,v.last]));
  XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(vs),'Mashinalar');
  // 4) Barcha GPS yozuvlari (batafsil)
  const aoa=[['Sana','Davlat raqami','Kirish vaqti','Chiqish vaqti','Geozona']];
  rows.slice().sort((a,b)=>(a.date+(a.tin||'')).localeCompare(b.date+(b.tin||''))).forEach(r=>aoa.push([r.date,r.plate,r.tin||'',r.tout||'',r.geozone||'']));
  XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(aoa),'Batafsil');
  XLSX.writeFile(wb,`gps_tahlil_${st.dist}_${st.from}_${st.to}.xlsx`);
}
function fillGpsForceDist(){
  const sel=$('gpsForceDist'); if(!sel) return;
  const keep=sel.value;
  sel.innerHTML='<option value="">🔍 Avtomatik (geozona bo\'yicha)</option>'+DB.districts.filter(d=>d.active).map(d=>`<option value="${d.id}">${esc(d.name)}</option>`).join('');
  if([...sel.options].some(o=>o.value===keep)) sel.value=keep;
}
function renderGps(){
  fillGpsForceDist();
  renderDayNotices();
  const rows=gDay();
  const mrg=mergedGpsForDay(CUR.date);
  const mergeGroups=gpsMergeGroups(CUR.date);
  // har bir XOM yozuvga (obyekt referensi bo'yicha) uning guruh ma'lumotini bog'laymiz:
  // {size: shu guruhda nechta xom signal bor, pos: shu yozuv guruhda nechinchi o'rinda}
  const rowMeta=new Map();
  mergeGroups.forEach(g=>{ g.forEach((r,pos)=>{ rowMeta.set(r,{size:g.length,pos}); }); });
  // chips: all + districts having rows — XOM (RAW) signal soni bo'yicha, jadvaldagi qatorlar soniga mos keladi
  /*__GPSSCOPE__*/
  const __sc=(DB.meta&&DB.meta.wialonScope==='all')?'all':((DB.meta&&DB.meta.wialonScope==='city')?'city':'ours');
  const __cid=(function(){const l=DB.districts||[];for(let i=0;i<l.length;i++){if(/^andijon\s*(shahar|sh\b)/i.test(String(l[i].name||'')))return l[i].id;}return null;})();
  const __in=d=>{ if(__sc==='all')return true; const city=!!(__cid&&d===__cid); return __sc==='city'?city:!city; };
  const perDist={},perMg={};let unm=0,unmMg=0;
  rows.forEach(r=>{const d=distForGeo(r.geozone);if(d)perDist[d]=(perDist[d]||0)+1;else unm++;});
  mrg.forEach(r=>{const d=distForGeo(r.geozone);if(d)perMg[d]=(perMg[d]||0)+1;else unmMg++;});
  let totRaw=0,totMg=0,cityRaw=0,cityMg=0;
  DB.districts.forEach(d=>{const isC=!!(__cid&&d.id===__cid);if(isC){cityRaw+=perDist[d.id]||0;cityMg+=perMg[d.id]||0;}if(__in(d.id)){totRaw+=perDist[d.id]||0;totMg+=perMg[d.id]||0;}});
  if(__in(null)){totRaw+=unm;totMg+=unmMg;}
  const chipNum=(raw,mg)=>{const re=Math.max(0,raw-mg);return `<span class="cnt">${mg}</span>`+(re?`<span class="gsub" title="${raw} xom signal − ${re} qayta kirish = ${mg} qatnov">${raw} − ${re}</span>`:'');};
  let ch=`<div class="gscope">Hisob: ${[['ours','🌾 Andijon shahrisiz'],['city','🏙 Faqat Andijon shahar'],['all','Σ Hammasi (shahar bilan)']].map(x=>`<button class="btn sm ${__sc===x[0]?'':'ghost'}" onclick="setGpsScope('${x[0]}')">${x[1]}</button>`).join(' ')} <span class="hint" style="display:inline">· raqam = hisobga olingan qatnov; kichik yozuv: xom signal − qayta kirish</span></div>`;
  ch+=`<div class="chip ${CUR.gDist==='all'?'active':''}" onclick="CUR.gDist='all';renderAll()">Hammasi${__sc==='ours'?' (A.sh.siz)':(__sc==='city'?' (faqat A.sh.)':'')}${chipNum(totRaw,totMg)}</div>`;
  DB.districts.forEach(d=>{if(perDist[d.id]){const isC=!!(__cid&&d.id===__cid);ch+=`<div class="chip ${CUR.gDist===d.id?'active':''}${isC&&__sc==='ours'?' chip-city':''}" onclick="CUR.gDist='${d.id}';renderAll()">${esc(d.name)}${isC&&__sc==='ours'?' <small>(alohida)</small>':''}${chipNum(perDist[d.id],perMg[d.id]||0)}</div>`;}});
  if(unm)ch+=`<div class="chip ${CUR.gDist==='none'?'active':''}" onclick="CUR.gDist='none';renderAll()" style="border-color:var(--bad);color:var(--bad)">Aniqlanmagan<span class="cnt">${unm}</span></div>`;
  $('gpsChips').innerHTML=ch;
  { const cb=$('clearGpsDistrictBtn'); if(cb && cb.dataset.confirmDist!==CUR.gDist) resetClearGpsBtn(); }
  const __pick=r=>{const d=distForGeo(r.geozone);return CUR.gDist==='all'?__in(d||null):(CUR.gDist==='none'?!d:d===CUR.gDist);};
  const vis=rows.filter(__pick);
  const gapMin=(DB.meta.gpsMergeGap!=null?DB.meta.gpsMergeGap:15);
  const mergedCount=mrg.filter(__pick).length;
  const rawCount=vis.length;
  const mergedOut=Math.max(0,rawCount-mergedCount);
  const __cityNote=(CUR.gDist==='all'&&__sc==='ours'&&cityRaw)?` <span class="hint" style="display:inline;color:var(--pm-hb,#6fb3ff)">· 🏙 Andijon shahar alohida (umumiy songa KIRMAYDI): ${cityRaw} xom → ${cityMg} qatnov</span>`:'';
  const __scNote=(CUR.gDist==='all'&&__sc!=='all')?` <b>(${__sc==='ours'?'Andijon shahrisiz':'faqat Andijon shahar'})</b>`:'';
  $('gpsTitle').innerHTML=`GPS qatnovlari — ${CUR.date} · <b>${rawCount} ta jami GPS</b> → <b>${mergedOut} ta signal birlashtirildi (qayta kirish)</b> → <b>${mergedCount} ta hisobga olingan qatnov</b>${__scNote}${__cityNote} <span class="hint" style="display:inline">— bir xil mashina/geozonada ${gapMin} daqiqadan yaqin tanaffusdagi signallar 1 qatnov deb birlashtiriladi. Hisob: ${rawCount} − ${mergedOut} = ${mergedCount}. «⚙️ Sozlamalar»da oraliqni o'zgartirish mumkin. Pastdagi jadvalda BARCHA xom signallar ko'rsatiladi; 🔗 belgisi bor qatorlar birlashtirilgan.</span>`;
  { const kp=$('gpsKpi'); if(kp) kp.innerHTML=`<div class="gk"><b>${rawCount}</b><span>jami GPS</span></div><div class="gk gk-w"><b>${mergedOut}</b><span>qayta kirish</span></div><div class="gk gk-ok"><b>${mergedCount}</b><span>qatnov</span></div>`+(__sc!=='all'?`<div class="gk-sc">${CUR.date} · ${__sc==='ours'?'Andijon shahrisiz':'faqat Andijon shahar'}</div>`:`<div class="gk-sc">${CUR.date} · shahar bilan</div>`); }
  // DXSH (tashkilot) bo'yicha jamlanma va filtr — oxirgi kirgan birinchi
  const __dxOf=r=>{const dd=distForGeo(r.geozone);return mchjForPlate(r.plate,dd)||null;};
  { const M={}, get=id=>M[id]||(M[id]={id,name:'',tuman:'',veh:new Set(),raw:0,mg:0,last:''});
    vis.forEach(r=>{const m=__dxOf(r),o=get(m?m.id:'_none');if(m&&!o.name){o.name=m.name;const tn=m.tumanId?distName(m.tumanId):'';o.tuman=(tn&&tn!=='—')?tn:'';}o.veh.add(vkey(r.plate));o.raw++;if(String(r.tin)>o.last)o.last=String(r.tin);});
    mrg.filter(__pick).forEach(r=>{const m=__dxOf(r);get(m?m.id:'_none').mg++;});
    const L=Object.values(M).sort((a,b)=>String(b.last).localeCompare(String(a.last)));
    const sel=CUR.gDxsh||'';
    const box=$('gpsDxsh');
    if(box){
      box.innerHTML=L.length?`<details class="gdx-box" ${window.__gdxOpen===false?'':'open'} ontoggle="window.__gdxOpen=this.open"><summary>🏢 DXSH (tashkilotlar) ro'yxati — ${L.length} ta · oxirgi kirgan birinchi${sel?` · <b>filtr: ${esc((M[sel]&&M[sel].name)||'DXSH aniqlanmadi')}</b>`:''}</summary>
        <div class="row" style="margin:6px 0"><span class="hint" style="display:inline">Qatorni bossangiz pastdagi jadval faqat shu tashkilotga tegishli qatnovlarni ko'rsatadi.</span>${sel?` <button class="btn ghost sm" onclick="CUR.gDxsh='';renderAll()">✕ DXSH filtrini olib tashlash</button>`:''}</div>
        <div style="max-height:300px;overflow:auto"><table class="data" style="width:100%"><thead><tr><th>№</th><th>DXSH (tashkilot)</th><th>Tuman</th><th>Mashina</th><th>Xom GPS</th><th>Qatnov</th><th>Oxirgi kirish</th></tr></thead><tbody>${L.map((o,i)=>`<tr style="cursor:pointer;${sel===o.id?'outline:2px solid var(--pm-acc,#19d3c1);':''}" onclick="CUR.gDxsh='${o.id}';renderAll()"><td class="num">${i+1}</td><td><b>${o.id==='_none'?'<span class="stat s-warn">DXSH aniqlanmadi</span>':esc(o.name)}</b></td><td>${esc(o.tuman)}</td><td class="num">${o.veh.size}</td><td class="num">${o.raw}</td><td class="num"><b>${o.mg}</b></td><td>${esc(o.last)}</td></tr>`).join('')}</tbody></table></div></details>`:'';
    }
  }
  let tv=vis.slice();
  { const q0=String(window.__gpsQ||'').trim().toLowerCase(); if(q0){ const qk=ckey(q0); tv=tv.filter(r=>{ if(qk&&ckey(r.plate).indexOf(qk)>=0) return true; const m=__dxOf(r); if(m&&String(m.name).toLowerCase().indexOf(q0)>=0) return true; const dd=distForGeo(r.geozone); return !!(dd&&String(distName(dd)).toLowerCase().indexOf(q0)>=0); }); } }
  if(CUR.gDxsh){ tv=tv.filter(r=>{const m=__dxOf(r);return (m?m.id:'_none')===CUR.gDxsh;}); }
  tv.sort((a,b)=>String(b.tin).localeCompare(String(a.tin)));
  let h='<tr><th>№</th><th>Mashina</th><th>DXSH (tashkilot)</th><th title="Oxirgi kirgan mashina birinchi turadi">Kirish ⬇</th><th>Chiqish</th><th>Geozona</th><th>Tuman</th><th title="Bir xil mashina va geozonada qisqa tanaffusli (GPS birlashtirish oralig\'idan kam) signallar 1 qatnov deb birlashtiriladi. «✓ yakka» — bu signal boshqasi bilan birlashmagan, alohida qatnov.">Birlashuv ⓘ</th><th></th></tr>';
  const __mob=!!(window.matchMedia&&matchMedia('(max-width:800px)').matches), LIM=window.__gpsAll?1e9:(__mob?60:300), cards=[];
  tv.forEach((r,i)=>{
    if(i>=LIM) return;
    const d=distForGeo(r.geozone);
    const ri=rows.indexOf(r);
    const __m=__dxOf(r);
    const meta=rowMeta.get(r);
    let mergeBadge='<span class="gm-one" title="Bu signal boshqa signal bilan birlashmagan — alohida qatnov">✓ yakka</span>';
    let rowStyle='';
    if(meta && meta.size>1){
      mergeBadge=`<span class="stat s-warn" style="font-size:11px;white-space:nowrap" title="Shu mashina/geozonada ${meta.size} ta yaqin signal 1 ta qatnovga birlashtirilgan">🔗 ${meta.pos+1}/${meta.size} birlashgan</span>`;
      rowStyle=' style="background:rgba(255,193,7,0.08)"';
    }
    h+=`<tr${rowStyle}><td class="num">${i+1}</td><td><b>${esc(r.plate)}</b></td><td style="font-size:12px">${__m?esc(__m.name):'<span class="stat s-warn">DXSH aniqlanmadi</span>'}</td><td>${esc(r.tin)}</td><td>${esc(r.tout)}</td><td style="font-size:12px">${esc(r.geozone)}</td>
    <td>${d?esc(distName(d)):'<span class="stat s-bad">aniqlanmadi</span>'}</td>
    <td>${mergeBadge}</td>
    <td><button class="btn danger sm" onclick="gDel(${ri})">✕</button></td></tr>`;
    cards.push(`<div class="gcard${meta&&meta.size>1?' gc-m':''}"><div class="gc-top"><b class="gc-plate">${esc(r.plate)}</b><span class="gc-time">${esc(r.tin)}${r.tout?' → '+esc(r.tout):''}</span></div><div class="gc-dx">${__m?esc(__m.name):'<span class="stat s-warn">DXSH aniqlanmadi</span>'}</div><div class="gc-ft"><span class="gc-d">${d?esc(distName(d)):'<span class="stat s-bad">tuman aniqlanmadi</span>'}</span>${mergeBadge}<button class="btn danger sm gc-del" onclick="gDel(${ri})">✕</button></div></div>`);
  });
  if(tv.length>LIM){ const more=`<button class="btn" onclick="window.__gpsAll=true;renderGps()">⬇️ Hammasini ko'rsatish (${tv.length} ta)</button>`; h+=`<tr><td colspan="9" style="text-align:center;padding:12px">Ko'rsatilgan: ${LIM} / ${tv.length} ta. ${more}</td></tr>`; cards.push(`<div class="gc-more">Ko'rsatilgan: ${LIM} / ${tv.length} ta ${more}</div>`); }
  { const gc=$('gpsCards'); if(gc) gc.innerHTML=cards.join(''); }
  window.__gpsLast={rows:tv.map(r=>({plate:r.plate,tin:r.tin,tout:r.tout,geozone:r.geozone,dx:(()=>{const m=__dxOf(r);return m?m.name:'';})(),tuman:(()=>{const dd=distForGeo(r.geozone);return dd?distName(dd):'';})()})),raw:rawCount,mg:mergedCount,re:mergedOut,date:CUR.date,scope:__sc,q:String(window.__gpsQ||'')};
  if(!tv.length)h+='<tr><td colspan="9" style="text-align:center;color:var(--pm-t1,#888);padding:18px">Bu kunga GPS ma\'lumoti yo\'q — yuqoridan yuklang</td></tr>';
  $('gpsTbl').innerHTML=h;
  // unmapped geozones panel
  const geos={};rows.forEach(r=>{if(r.geozone&&!distForGeo(r.geozone))geos[geoNorm(r.geozone)]=r.geozone;});
  const keys=Object.keys(geos);
  $('geoUnmapCard').style.display=keys.length?'block':'none';
  $('geoUnmap').innerHTML=keys.map(k=>`<div class="row"><b style="min-width:280px">${esc(geos[k])}</b> →
    <select onchange="DB.meta.geoMap['${esc(k)}']=this.value;dirty();renderAll()">
      <option value="">— tumanni tanlang —</option>
      ${DB.districts.map(d=>`<option value="${d.id}">${esc(d.name)}</option>`).join('')}
    </select></div>`).join('');
  try{renderGpsMonth();}catch(e){console.error('renderGpsMonth',e);}
}
function renderGpsMonth(){
  const box=$('gpsMonthBox'); if(!box) return;
  const months=[...new Set(Object.keys(DB.gps||{}).filter(d=>(DB.gps[d]||[]).length).map(d=>d.slice(0,7)))].sort().reverse();
  if(!months.length){box.innerHTML='';return;}
  let ym=CUR.gMonth&&months.includes(CUR.gMonth)?CUR.gMonth:(months.includes(String(CUR.date||'').slice(0,7))?String(CUR.date).slice(0,7):months[0]);
  CUR.gMonth=ym;
  const sc=(DB.meta&&DB.meta.wialonScope==='all')?'all':((DB.meta&&DB.meta.wialonScope==='city')?'city':'ours');
  const cid=(function(){const l=DB.districts||[];for(let i=0;i<l.length;i++){if(/^andijon\s*(shahar|sh\b)/i.test(String(l[i].name||'')))return l[i].id;}return null;})();
  const inSc=d=>{ if(sc==='all')return true; const city=!!(cid&&d===cid); return sc==='city'?city:!city; };
  const days=Object.keys(DB.gps).filter(d=>d.slice(0,7)===ym&&(DB.gps[d]||[]).length).sort();
  const perD={}; let unmRaw=0,unmMg=0; const dayRows=[];
  let tR=0,tM=0,cR=0,cM=0;
  days.forEach(d=>{
    let r0=0,m0=0,cr=0,cm=0;
    (DB.gps[d]||[]).forEach(r=>{const di=distForGeo(r.geozone)||'_';const o=perD[di]=perD[di]||{raw:0,mg:0};o.raw++; if(di==='_')unmRaw++; if(cid&&di===cid){cr++;cR++;} if(inSc(di==='_'?null:di)){r0++;tR++;}});
    let mg=[];try{mg=mergedGpsForDay(d);}catch(e){}
    mg.forEach(r=>{const di=distForGeo(r.geozone)||'_';perD[di]=perD[di]||{raw:0,mg:0};perD[di].mg++; if(di==='_')unmMg++; if(cid&&di===cid){cm++;cM++;} if(inSc(di==='_'?null:di)){m0++;tM++;}});
    dayRows.push({d,raw:r0,mg:m0,cr,cm});
  });
  const mx=Math.max(1,...dayRows.map(x=>x.mg));
  const nf=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
  const opts=months.map(m=>`<option value="${m}"${m===ym?' selected':''}>${esc(monthLabel(m))}</option>`).join('');
  const scName=sc==='ours'?'Andijon shahrisiz':(sc==='city'?'faqat Andijon shahar':'Hammasi (shahar bilan)');
  const ids=Object.keys(perD).sort((a,b)=>(perD[b].mg)-(perD[a].mg));
  let h=`<details class="gps-month" ${(function(){try{return localStorage.getItem('pgGpsMonthOpen')==='1'?'open':'';}catch(e){return '';}})()} ontoggle="try{localStorage.setItem('pgGpsMonthOpen',this.open?'1':'0')}catch(e){}"><summary><b>📆 Oylik umumiy — ${esc(monthLabel(ym))}</b> <span class="hint" style="display:inline">· ${days.length} kun GPS bor · hisob: ${scName}</span></summary>`;
  h+=`<div class="row" style="margin:6px 0"><label><b>Oy:</b></label> <select onchange="CUR.gMonth=this.value;renderGpsMonth()">${opts}</select></div>`;
  h+=`<div class="gm-kpi"><div><b>${nf(tR)}</b><span>jami GPS (xom)</span></div><div class="mn"><b>− ${nf(tR-tM)}</b><span>qayta kirish</span></div><div class="ok"><b>= ${nf(tM)}</b><span>hisobga olingan qatnov</span></div>${(sc==='ours'&&cR)?`<div class="ct"><b>🏙 ${nf(cM)}</b><span>Andijon shahar (alohida, umumiyga kirmaydi) · xom ${nf(cR)}</span></div>`:''}${sc!=='all'?`<div><b>Σ ${nf(Object.values(perD).reduce((s,o)=>s+o.mg,0))}</b><span>hammasi (shahar bilan)</span></div>`:''}</div>`;
  h+=`<div class="vr-table-scroll" style="max-height:340px;overflow:auto"><table class="data" style="width:100%"><thead><tr><th>Tuman</th><th>Xom GPS</th><th>Qayta kirish</th><th>Qatnov</th></tr></thead><tbody>`;
  ids.forEach(di=>{const o=perD[di],isC=!!(cid&&di===cid),name=di==='_'?'❓ Tumani aniqlanmagan':esc(distName(di))+(isC?' <small>(alohida)</small>':'');const re=Math.max(0,o.raw-o.mg);
    h+=`<tr${isC&&sc==='ours'?' style="opacity:.75"':''}><td>${name}</td><td class="num">${nf(o.raw)}</td><td class="num">${re?'− '+nf(re):'0'}</td><td class="num"><b>${nf(o.mg)}</b></td></tr>`;});
  h+=`<tr style="font-weight:800"><td>JAMI (${scName})</td><td class="num">${nf(tR)}</td><td class="num">− ${nf(tR-tM)}</td><td class="num">${nf(tM)}</td></tr></tbody></table></div>`;
  h+=`<div class="hint" style="margin:8px 0 4px">📅 Kunlar kesimi (bosilsa shu kun ochiladi):</div><div class="vr-table-scroll" style="max-height:360px;overflow:auto"><table class="data" style="width:100%"><thead><tr><th>Sana</th><th>Xom GPS</th><th>Qayta kirish</th><th>Qatnov</th><th>Andijon shahar</th><th></th></tr></thead><tbody>`;
  dayRows.forEach(x=>{h+=`<tr style="cursor:pointer" onclick="goDay('${x.d}')"><td><b>${esc(ddmm(x.d))}</b></td><td class="num">${nf(x.raw)}</td><td class="num">${x.raw-x.mg?'− '+nf(x.raw-x.mg):'0'}</td><td class="num"><b>${nf(x.mg)}</b></td><td class="num" style="color:var(--pm-hb,#6fb3ff)">${nf(x.cm)}</td><td style="width:34%"><div style="height:8px;border-radius:4px;background:linear-gradient(90deg,#4aa82b,#2b86c5);width:${Math.max(2,Math.round(x.mg*100/mx))}%"></div></td></tr>`;});
  h+=`</tbody></table></div></details>`;
  box.innerHTML=h;
}
/*__DXSH_NEWEST__*/
function pmCityId(){const l=DB.districts||[];for(let i=0;i<l.length;i++){if(/^andijon\s*(shahar|sh\b)/i.test(String(l[i].name||'')))return l[i].id;}return null;}
function pmScopeKey(){return (DB.meta&&DB.meta.wialonScope==='all')?'all':((DB.meta&&DB.meta.wialonScope==='city')?'city':'ours');}
function pmScopeOK(d){const k=pmScopeKey();if(k==='all')return true;const c=pmCityId(),city=!!(c&&d===c);return k==='city'?city:!city;}
function pmScopeLabel(){const k=pmScopeKey();return k==='ours'?'Andijon shahrisiz':(k==='city'?'faqat Andijon shahar':'shahar bilan (hammasi)');}
function pmScopeBar(){const k=pmScopeKey();return 'Hisob: '+[['ours','🌾 Andijon shahrisiz'],['city','🏙 Faqat Andijon shahar'],['all','Σ Hammasi (shahar bilan)']].map(x=>`<button class="btn sm ${k===x[0]?'':'ghost'}" onclick="setGpsScope('${x[0]}')">${x[1]}</button>`).join(' ');}
function setGpsScope(k){DB.meta=DB.meta||{};DB.meta.wialonScope=k;try{dirty();}catch(e){}try{window.__pgWialon&&window.__pgWialon.scopeRepaint&&window.__pgWialon.scopeRepaint();}catch(e){}renderAll();}
function gDel(i){snap("GPS qatorini o'chirish");gDay().splice(i,1);dirty();renderAll();}
function clearGpsDistrict(){
  const distId=CUR.gDist;
  const btn=$('clearGpsDistrictBtn');
  const setMsg=(text,cls)=>{ const el=$('gpsDistMsg'); if(el){ el.textContent=text; el.className='msg show '+(cls||'info'); } };
  if(distId==='all'||distId==='none'){
    resetClearGpsBtn();
    setMsg("Avval yuqoridagi chiplardan ANIQ BITTA tumanni tanlang (\"Hammasi\" yoki \"Aniqlanmagan\" emas) — masalan Ulug'nor tumani chipini bosing, so'ng shu tugmani qayta bosing.",'err');
    return;
  }
  let cnt=0;
  Object.keys(DB.gps).forEach(date=>{(DB.gps[date]||[]).forEach(r=>{if(distForGeo(r.geozone)===distId)cnt++;});});
  if(!cnt){
    resetClearGpsBtn();
    setMsg(`${distName(distId)} tumaniga tegishli GPS yozuvi topilmadi.`,'info');
    return;
  }
  // Ikki bosishli tasdiqlash — bu muhitda window.confirm() har doim ham ochilavermaydi,
  // shuning uchun tasdiqni tugmaning o'zi ichida so'raymiz.
  if(!btn || btn.dataset.confirmDist!==distId){
    if(btn){
      btn.dataset.confirmDist=distId;
      btn.textContent=`⚠️ ANIQ SHU TUGMANI YANA BIR MARTA BOSING — ${distName(distId)}, ${cnt} ta GPS o'chadi`;
      btn.classList.add('confirm-pending');
      clearTimeout(btn._confirmTimer);
      btn._confirmTimer=setTimeout(resetClearGpsBtn,6000);
    }
    setMsg(`⚠️ ${distName(distId)} tumaniga tegishli ${cnt} ta GPS yozuvi — BARCHA kunlar bo'yicha — butunlay o'chiriladi. Boshqa tumanlar tegilmaydi. Tasdiqlash uchun yuqoridagi tugmani YANA BIR MARTA bosing (6 soniya ichida).`,'err');
    return;
  }
  resetClearGpsBtn();
  snap("tuman bo'yicha GPS o'chirish");
  Object.keys(DB.gps).forEach(date=>{
    DB.gps[date]=(DB.gps[date]||[]).filter(r=>distForGeo(r.geozone)!==distId);
    if(!DB.gps[date].length) delete DB.gps[date];
  });
  dirty();renderAll();
  setMsg(`🗑 ${distName(distId)} tumaniga tegishli ${cnt} ta GPS yozuvi barcha kunlar bo'yicha o'chirildi (Ctrl+Z bilan qaytarish mumkin).`,'ok');
}
function resetClearGpsBtn(){
  const btn=$('clearGpsDistrictBtn'); if(!btn) return;
  clearTimeout(btn._confirmTimer);
  delete btn.dataset.confirmDist;
  btn.textContent="🗑 Yuqorida tanlangan TUMAN uchun GPS ma'lumotini butunlay o'chirish (barcha kunlar)";
  btn.classList.remove('confirm-pending');
}

/* ==================== SOLISHTIRISH ==================== */
// TUZATISH: Solishtirish jadvalida DXSH'ni aniqlashda ham "Tashriflar hisobot"dagi kabi
// DB.visits (Wialon) ning boy "grouping" matnidan qo'shimcha manba sifatida foydalanamiz —
// ba'zan DXSH faqat shu matnda (yoki to'liqroq raqamda) aniq ko'rinadi.
let __vpMemo={sig:'',m:new Map()};
function visitsPlatesForDate(date,distFilter){
  let sg=0; const vk=Object.keys(DB.visits||{}); vk.forEach(k=>{ sg+=(DB.visits[k]||[]).length; });
  const sig=vk.length+'|'+sg;
  if(__vpMemo.sig!==sig||__vpMemo.ref!==DB){ __vpMemo={sig:sig,ref:DB,m:new Map()}; }
  const ck=date+'|'+distFilter; let r=__vpMemo.m.get(ck);
  if(!r){ r=__visitsPlatesScan(date,distFilter); __vpMemo.m.set(ck,r); }
  return r.slice();
}
function __visitsPlatesScan(date,distFilter){
  // Shu KUNGA oid DB.visits (Wialon tashriflar) yozuvlaridagi davlat raqamlarini qaytaradi —
  // bular odatda TO'LIQ harflar bilan keladi. Solishtirish/"Yozilmagan qatnovlar" jadvalidagi
  // harf-guruhlash faqat o'sha kunning daftar+GPS (DB.gps) yozuvlaridan foydalanardi; agar
  // O'SHA KUNGI DB.gps yozuvida harflar bo'lmasa (masalan xom/merged signalda), dastur bir xil
  // oxirgi-3-raqamli, lekin ASLIDA BOSHQA mashinalar orasidan TASODIFIY birini tanlab qo'yardi.
  // Endi shu kunning DB.visits ma'lumoti ham hisobga olinadi — shu bilan to'g'ri mashina va DXSH
  // aniqlanadi.
  const out=[];
  Object.keys(DB.visits||{}).forEach(distId=>{
    if(distFilter && distFilter!=='all' && distId!==distFilter) return;
    (DB.visits[distId]||[]).forEach(r=>{
      if(r&&r.tin&&r.tin.date===date){ out.push(extractPlate(r.plate)||r.plate); }
    });
  });
  return out;
}
let __vgMemo={sig:'',m:new Map()};
function visitsGroupingForGroupKey(groupKey){
  if(!groupKey) return null;
  let sg=0; const vk=Object.keys(DB.visits||{}); vk.forEach(k=>{ sg+=(DB.visits[k]||[]).length; });
  const sig=vk.length+'|'+sg;
  if(__vgMemo.sig!==sig||__vgMemo.ref!==DB){ __vgMemo={sig:sig,ref:DB,m:new Map()}; }
  const ck=String(groupKey); if(__vgMemo.m.has(ck)) return __vgMemo.m.get(ck);
  const res=__visitsGroupingScan(groupKey); __vgMemo.m.set(ck,res); return res;
}
function __visitsGroupingScan(groupKey){
  const parts=String(groupKey).split('|');
  const core=parts[0];
  const wantLetters=(parts.length>1 && parts[1]!=='?') ? parts[1] : null;
  for(const distId of Object.keys(DB.visits||{})){
    for(const r of (DB.visits[distId]||[])){
      const p=extractPlate(r.plate)||r.plate;
      if(ckey(p)===core && (!wantLetters || plateLetters(p)===wantLetters)){
        return r.grouping||r.plate;
      }
    }
  }
  return null;
}
function compareDataForDate(date,distFilter,lite){
  // returns rows: {dist, plate, jCnt, jM3, gCnt, status, geo, dupExtra, rawSig}
  //   geo      — shu mashina GPS bo'yicha shu tuman/kunda ko'ringan geozona(lar)
  //   dupExtra — daftarda aynan bir xil (raqam+haydovchi+m³+vaqt) qator necha marta ORTIQCHA takrorlangan
  //              (rasm ikki marta yuklanganda paydo bo'ladi — «Daftarda ko'p» tafovutining soxta sababi bo'lishi mumkin)
  //   rawSig   — GPSning birlashtirilmagan (xom) signal soni; rawSig>gCnt bo'lsa, GPS bir necha
  //              yaqin signalni BITTA qatnovga birlashtirgan (sozlamalardagi oraliq tufayli)
  // MUHIM: bu funksiya istalgan SANA uchun ishlaydi (faqat CUR.date emas) — shu bilan
  // «⚖️ Solishtirish» jadvali va «📅 Oylik svod» bir xil, YAGONA manbadan hisoblanadi.
  distFilter = distFilter || 'all';
  const res=[];
  const dists=DB.districts.filter(d=>distFilter==='all'?true:d.id===distFilter);
  const rawGps=DB.gps[date]||[];
  const merged=mergedGpsForDay(date);
  const journalDay=DB.journal[date]||{};
  for(const d of dists){
    const dayRows=journalDay[d.id]||[];
    const distGpsRows=merged.filter(r=>distForGeo(r.geozone)===d.id);
    // MUHIM TUZATISH: bir xil 3 raqam bilan tugaydigan, lekin HARFLARI BOSHQA (demak chinakam
    // BOSHQA) ikkita mashina avval bitta qator sifatida ARALASHIB ketardi (masalan "659 WLA"
    // va "01 659 ALA" — ikki har xil DXSH'ga tegishli mashinalar bitta "659" qatoriga
    // qo'shilib, sonlar aralashib, hatto noto'g'ri DXSH ko'rsatilardi). Endi avval shu
    // tumanda uchragan barcha raqamlar tekshiriladi — bir xil asosiy raqam ostida 2+ xil
    // harf uchrasa, ular ALOHIDA qatorlarga ajratiladi.
    const lettersByCkey=buildLettersByCkey([...dayRows.map(r=>r.plate), ...distGpsRows.map(r=>r.plate), ...visitsPlatesForDate(date, d.id)]);
    const j={}, jm={}, jDupExtra={};
    const rowKeyCount={};
    dayRows.forEach(r=>{
      const p=vehicleGroupKey(r.plate, lettersByCkey); j[p]=(j[p]||0)+1; jm[p]=(jm[p]||0)+(+r.m3||0);
      const rk=p+'|'+String(r.driver||'').trim().toLowerCase()+'|'+(+r.m3||0)+'|'+String(r.time||'').trim();
      rowKeyCount[rk]=(rowKeyCount[rk]||0)+1;
    });
    Object.entries(rowKeyCount).forEach(([rk,cnt])=>{
      if(cnt>1){ const p=rk.split('|').slice(0,-3).join('|'); jDupExtra[p]=(jDupExtra[p]||0)+(cnt-1); }
    });
    const g={}, geoSet={}, rawSig={};
    distGpsRows.forEach(r=>{
      const p=vehicleGroupKey(r.plate, lettersByCkey); g[p]=(g[p]||0)+1;
      (geoSet[p]=geoSet[p]||new Set()).add(r.geozone||"geozona ko'rsatilmagan");
    });
    rawGps.forEach(r=>{ if(distForGeo(r.geozone)===d.id){ const p=vehicleGroupKey(r.plate, lettersByCkey); rawSig[p]=(rawSig[p]||0)+1; } });
    // Tuman bo'yicha umumiy sonlar (Izohda "summa teng, lekin mashinalar boshqa" xulosasi uchun)
    const distJ=Object.values(j).reduce((s,n)=>s+n,0);
    const distG=Object.values(g).reduce((s,n)=>s+n,0);
    const jKeys=Object.keys(j), gKeys=Object.keys(g);
    // "Yaqin raqam" — oxirgi 3 raqami 1 belgiga farq qiladigan, QARAMA-QARSHI ro'yxatda bor mashina
    const near1=(a,b)=>{a=ser3(a);b=ser3(b);return a.length===b.length&&[...a].filter((c,i)=>c!==b[i]).length===1;};
    const plates=new Set([...jKeys,...gKeys]);
    for(const p of plates){
      const jc=j[p]||0,gc=g[p]||0;
      let status='ok';
      if(jc===gc)status='ok';else if(jc>gc)status='warn';else status='bad';
      // bu mashina qarama-qarshi ro'yxatda YO'Q bo'lsa, lekin 1 raqam farqli mashina bor bo'lsa — "boshqa mashina/xato raqam" belgisi
      let nearOther='';
      if(jc>0 && gc===0){ const c=gKeys.filter(k=>!j[k] && near1(k,p)); if(c.length) nearOther=bestPlateDisplay(c[0]); }
      else if(gc>0 && jc===0){ const c=jKeys.filter(k=>!g[k] && near1(k,p)); if(c.length) nearOther=bestPlateDisplay(c[0]); }
      const plateDisp=bestPlateDisplayForDate(p,date,d.id);
      res.push({dist:d.id,plate:plateDisp,jCnt:jc,jM3:jm[p]||0,gCnt:gc,status,
        geo:[...(geoSet[p]||[])].join(', '), dupExtra:jDupExtra[p]||0, rawSig:rawSig[p]||0,
        distJ, distG, nearOther, ...(lite?{mchj:''}:dxshFields(plateDisp, visitsGroupingForGroupKeyDate(p,date,d.id), d.id))});
    }
  }
  return res.sort((a,b)=>a.dist.localeCompare(b.dist)||(a.status==='bad'?-1:1));
}
function compareData(){ return compareDataForDate(CUR.date, CUR.sDist); }
/* v6 TEZLIK: bir xil kun/tuman uchun solishtirish (lite) qayta-qayta hisoblanmaydi — Oylik svod, Solishtirish,
   GPS «Oylik» va jami bloklari bitta natijadan foydalanadi. Biror narsa o'zgarsa (dirty) kesh tozalanadi. */
(function(){
  var orig=compareDataForDate,C={k:'',m:new Map()};
  compareDataForDate=function(date,dist,lite){
    if(!lite) return orig.apply(this,arguments);
    var mt=DB.meta||{},k=(window.__dbRev||0)+'|'+(window.__gpsRev||0)+'|'+mt.gpsMergeGap+'|'+Object.keys(mt.geoMap||{}).length+'|'+((DB.districts||[]).length);
    if(C.k!==k){C.k=k;C.m=new Map();}
    var jd=(DB.journal||{})[date],js='';if(jd)for(var q in jd)js+=q+(jd[q]||[]).length;
    var kk=date+'|'+dist+'|'+((DB.gps||{})[date]||[]).length+'|'+js;
    var hit=C.m.get(kk);if(hit&&hit.g===(DB.gps||{})[date]&&hit.j===jd)return hit.r;
    var r=orig.apply(this,arguments);C.m.set(kk,{r:r,g:(DB.gps||{})[date],j:jd});return r;
  };
})();
function plateDetailRows(distId,plateDisp){
  // shu tuman + shu mashina uchun daftardagi va GPSdagi XOM yozuvlarni qaytaradi — kamomadni ko'z bilan tekshirish uchun
  const __j=(jDay()[distId]||[]), __g=gDay();
  const vg=vgKeyer(__j.map(r=>r.plate).concat(__g.filter(r=>distForGeo(r.geozone)===distId).map(r=>r.plate)));
  const key=vg(plateDisp);
  const jd=__j.filter(r=>vg(r.plate)===key);
  const gd=__g.filter(r=>vg(r.plate)===key&&distForGeo(r.geozone)===distId);
  return {jd,gd};
}
function toggleDetail(id){
  const el=$(id); if(!el) return;
  if(el.dataset.lz){ delete el.dataset.lz; try{ el.firstElementChild.innerHTML=detailBody(el.dataset.d,el.dataset.p); }catch(e){} }
  el.style.display = el.style.display==='none' ? '' : 'none';
}
// Solishtirishda KO'RSATILMAYDIGAN mashinalar (masalan, assenizator) — compareGlobal va undan olinadigan
// barcha hisobotlarda (yozilmagan qatnovlar, Telegram rasmi, PDF) chiqmaydi.
const COMPARE_EXCLUDED_PLATES=['60 395 EBA'];
function isExcludedPlate(plate){
  if(!plate) return false;
  const ex=extractPlate(plate)||String(plate);
  const full=normPlateStrict(ex);
  const nums=(normPlate(ex).match(/\d+/g)||[]).join('');
  const letters=plateLetters(ex);
  return COMPARE_EXCLUDED_PLATES.some(x=>{
    const xe=extractPlate(x)||x;
    if(full && full===normPlateStrict(xe)) return true;
    const xn=(normPlate(xe).match(/\d+/g)||[]).join('');
    return !!letters && letters===plateLetters(xe) && nums.slice(-3)===xn.slice(-3);
  });
}
function compareGlobal(mergedOverride,distFilter){
  // Tumanlarga bo'lib o'tirmasdan, BUTUN KUN bo'yicha: shu mashina daftarda nechta,
  // GPSda nechta qatnov qilgani solishtiriladi (geozona tumanga aniqlanmagan bo'lsa ham hisobga olinadi,
  // shuning uchun tuman noto'g'ri biriktirilgani yoki geozona tanilmagani tafovutni yashirib qo'ymaydi).
  // distFilter berilsa ('all' bo'lmasa) — faqat o'sha tumanga tegishli daftar yozuvlari va GPSning
  // o'sha tuman geozonasiga tushgan signallari hisobga olinadi (boshqa tumanlar bilan aralashmaydi).
  // Performance: tayyorlangan merged ro'yxat berilsa, GPSni qayta hisoblamaymiz.
  distFilter = distFilter || 'all';
  const merged = mergedOverride || mergedGpsForDay(CUR.date);
  // MUHIM TUZATISH: avval bir xil 3 raqam bilan tugaydigan, lekin HARFLARI BOSHQA (demak
  // chinakam BOSHQA, boshqa DXSH'ga tegishli) ikkita mashina shu yerda ham bitta qatorga
  // aralashib ketardi. Endi guruhlashdan OLDIN shu doiradagi (tuman filtri bo'yicha) barcha
  // raqamlar yig'ib chiqiladi va bir xil asosiy raqam ostida 2+ xil harf uchrasa — alohida
  // qatorlarga ajratiladi.
  const scopePlates=[];
  Object.entries(jDay()).forEach(([distId,list])=>{
    if(distFilter!=='all' && distId!==distFilter) return;
    list.forEach(r=>scopePlates.push(r.plate));
  });
  merged.forEach(r=>{
    const d=distForGeo(r.geozone);
    if(distFilter!=='all' && d!==distFilter) return;
    scopePlates.push(r.plate);
  });
  scopePlates.push(...visitsPlatesForDate(CUR.date, distFilter));
  const lettersByCkey=buildLettersByCkey(scopePlates);
  const j={}, jm={}, sInfo={};
  Object.entries(jDay()).forEach(([distId,list])=>{
    if(distFilter!=='all' && distId!==distFilter) return;
    list.forEach(r=>{
      let p; if(__ownShortRow(r,distId,CUR.date)){ p='S|'+ckey(r.plate)+'|'+distId+'|'+(r.dxshId||''); sInfo[p]={plate:r.plate,dxsh:r.dxshId,dist:distId}; } else p=vehicleGroupKey(r.plate, lettersByCkey);
      if(!p) return;
      j[p]=(j[p]||0)+1; jm[p]=(jm[p]||0)+(+r.m3||0);
    });
  });
  const g={}, gWhere={}, gTimes={};
  merged.forEach(r=>{
    const p=vehicleGroupKey(r.plate, lettersByCkey); if(!p) return;
    const d=distForGeo(r.geozone);
    if(distFilter!=='all' && d!==distFilter) return;
    g[p]=(g[p]||0)+1;
    const label=d?distName(d):(r.geozone?`❓ ${r.geozone}`:"❓ geozona ko'rsatilmagan");
    gWhere[p]=gWhere[p]||new Set(); gWhere[p].add(label);
    (gTimes[p]=gTimes[p]||[]).push({tin:r.tin||'',tout:r.tout||'',geo:label,d:d});
  });
  Object.values(gTimes).forEach(list=>list.sort((a,b)=>(toMin(a.tin)??0)-(toMin(b.tin)??0)));
  const plates=new Set([...Object.keys(j),...Object.keys(g)]);
  const res=[];
  for(const p of plates){
    const jc=j[p]||0, gc=g[p]||0;
    let status='ok';
    if(jc===gc)status='ok'; else if(jc>gc)status='warn'; else status='bad';
    // Yozilmagan qatnovlar: daftardagi yozuvlar GPSning OXIRGI kirishlariga to'g'ri keladi
    // (xodimlar aynan oxirgi kirgan vaqtni yozgan), shuning uchun yozilmagan deb
    // GPSning ENG ERTA (birinchi) qatnovlari ko'rsatiladi.
    const __gt=gTimes[p]||[]; let missingTimes=[]; if(status==='bad'){ const __dc={}; __gt.forEach(x=>{ if(x.d) __dc[x.d]=(__dc[x.d]||0)+1; }); const __pd=Object.keys(__dc).sort((a,b)=>__dc[b]-__dc[a])[0]; const __mf=!!(DB.meta&&DB.meta.matchFirst&&DB.meta.matchFirst[__pd]); missingTimes = __mf ? __gt.slice(Math.min(jc,gc)) : __gt.slice(0, Math.max(0, gc-jc)); }
    if(sInfo[p]){ const si=sInfo[p]; if(isExcludedPlate(si.plate)) continue; const mj=(DB.mchj||[]).find(m=>m.id===si.dxsh); const tn=mj&&mj.tumanId?distName(mj.tumanId):''; res.push({plate:si.plate,jCnt:jc,jM3:jm[p]||0,gCnt:0,status:'warn',gpsJoy:'',missingTimes:[],mchj:mj?(tn&&tn!=='—'?`${mj.name} (${tn})`:mj.name):'DXSH aniqlanmadi',dxshName:mj?mj.name:'',dxshTuman:tn&&tn!=='—'?tn:''}); continue; }
    const gPlateDisp=bestPlateDisplayForDate(p,CUR.date,distFilter);
    if(isExcludedPlate(gPlateDisp)) continue;
    res.push({plate:gPlateDisp, jCnt:jc, jM3:jm[p]||0, gCnt:gc, status, gpsJoy:[...(gWhere[p]||[])].join(', '), missingTimes, ...dxshFields(gPlateDisp, visitsGroupingForGroupKeyDate(p,CUR.date,distFilter), (distFilter&&distFilter!=='all'&&distFilter!=='__all')?distFilter:undefined)});
  }
  const ord={bad:0,warn:1,ok:2};
  return res.sort((a,b)=>ord[a.status]-ord[b.status]||(b.gCnt-a.gCnt)||a.plate.localeCompare(b.plate));
}
function missingVisitsRows(){
  // «Yozilmagan qatnovlar» — har bir yozilmagan qatnov ALOHIDA qatorda: davlat raqami,
  // DXSH, kirish/chiqish vaqti, joylashuvi. Bitta mashina 4 marta yozilmagan bo'lsa — 4 ta qator chiqadi.
  const distFilter = CUR.sDist || 'all';
  const merged = mergedGpsForDay(CUR.date);
  const all = compareGlobal(merged, distFilter);
  const bad = all.filter(r=>r.status==='bad');
  const rows=[];
  bad.forEach(r=>{
    const mt = r.missingTimes && r.missingTimes.length ? r.missingTimes : [{tin:'',tout:'',geo:r.gpsJoy}];
    mt.forEach(t=>rows.push({plate:r.plate, veh:(window.__pgVehLine?window.__pgVehLine(r.plate,false):''), mchj:r.mchj, tin:t.tin||'—', tout:t.tout||'—', dur:visitDuration(t.tin,t.tout), geo:t.geo||r.gpsJoy||'—', gCnt:r.gCnt, jCnt:r.jCnt}));
  });
  const distLabel = distFilter==='all' ? "Barcha tumanlar" : distName(distFilter);
  return {rows, bad, distLabel, distFilter};
}
// Hisobot HTML matnini (jadval + ogohlantirish banneri) quradi — bu HAM chop etish/PDF
// uchun (window.print), HAM rasm sifatida nusxalash (html2canvas) uchun BIR XIL manbadan
// foydalaniladi, shunda ikkalasi doim bir xil, zamonaviy ko'rinishda bo'ladi.
function visitDuration(tin,tout){
  const pt=t=>{const m=String(t||'').match(/(\d{1,2}):(\d{2})(?::(\d{2}))?/); return m?(+m[1]*3600+ +m[2]*60+(+m[3]||0)):null;};
  const a=pt(tin), b=pt(tout); if(a===null||b===null) return '—';
  let d=b-a; if(d<0) d+=86400;
  const h=Math.floor(d/3600), m=Math.floor(d%3600/60), sec=d%60;
  return (h?h+' soat ':'')+(m||h?m+' daq ':'')+sec+' s';
}
function buildMissingVisitsHTML(rows, bad, distLabel, forImage){
  // forImage=true  -> katta (1600px) rasm uchun; false -> A4 albom chop etish/PDF uchun ixcham o'lchamlar
  const S = forImage
    ? {pad:'10px 9px', hpad:'11px 7px', f:'14.5px', fp:'16px', fn:'14px', title:'21px', sub:'15px', org:'15px', warnPad:'16px 20px', warnF:'16px', warnMt:'20px', headMb:'16px', headPb:'14px', logoW:56, logoH:62}
    : (rows.length>12
      ? {pad:'2.5px 5px', hpad:'4px 5px', f:'10.5px', fp:'12px', fn:'10.5px', title:'16px', sub:'11.5px', org:'11.5px', warnPad:'6px 12px', warnF:'11.5px', warnMt:'8px', headMb:'6px', headPb:'6px', logoW:36, logoH:40}
      : {pad:'5px 6px',  hpad:'6px 5px',  f:'11.5px', fp:'13px', fn:'11.5px', title:'18px', sub:'12.5px', org:'12.5px', warnPad:'9px 14px', warnF:'12.5px', warnMt:'12px', headMb:'8px', headPb:'8px', logoW:44, logoH:49});
  const tdb = `border:1px solid #bcd6cd;padding:${S.pad};text-align:center;color:#16332b;`;
  let trs='';
  rows.forEach((r,i)=>{
    const bg = i%2 ? '#ffffff' : '#eaf5f1';
    trs+=`<tr style="background:${bg};page-break-inside:avoid;break-inside:avoid"><td style="${tdb}background:${bg};font-weight:700;font-size:${S.fn}">${i+1}</td>
      <td style="${tdb}color:#0a4636;background:${bg};font-weight:900;letter-spacing:.3px;font-size:${S.fp};white-space:nowrap">${esc(r.plate)}${r.veh?`<div style="font-size:.72em;font-weight:600;color:#3d5b52;white-space:normal;letter-spacing:0">${esc(r.veh)}</div>`:''}</td>
      <td style="${tdb}background:${bg};font-weight:600;font-size:${S.f}">${esc(r.mchj||'—')}</td>
      <td style="${tdb}background:${bg};font-weight:700;font-size:${S.f};white-space:nowrap">GPS: <span style="font-weight:900;color:#0a2e24;opacity:1">${r.gCnt}</span> · Daftar: <span style="font-weight:900;color:#0a2e24;opacity:1">${r.jCnt}</span></td>
      <td style="${tdb}background:${bg};font-weight:800;font-size:${S.f};white-space:nowrap">${esc(r.tin)}</td>
      <td style="${tdb}background:${bg};font-weight:800;font-size:${S.f};white-space:nowrap">${esc(r.tout)}</td>
      <td style="${tdb}background:${bg};font-weight:700;font-size:${S.f};white-space:nowrap">${esc(r.dur)}</td>
      <td style="${tdb}background:${bg};font-weight:600;font-size:${S.f}">${esc(r.geo)}</td></tr>`;
  });
  const th = (w,t)=>`<th style="${w?'width:'+w+';':''}border:1px solid #0e3f32;padding:${S.hpad};background:#175544;color:var(--pm-fg,#fff);font-weight:800;text-align:center;font-size:${S.f}">${t}</th>`;
  const logoSrc=(document.querySelector('.letterhead img')||{}).src||'';
  return `<div style="font-family:'Segoe UI',Arial,sans-serif;color:#16332b;background:#ffffff;${forImage?'width:1600px;padding:34px 40px;':'padding:0;width:100%;'}box-sizing:border-box;-webkit-font-smoothing:antialiased;-webkit-print-color-adjust:exact;print-color-adjust:exact">
    <div style="display:flex;align-items:center;gap:14px;border-bottom:4px solid #1e6e5a;padding-bottom:${S.headPb};margin-bottom:${S.headMb}">
      ${logoSrc?`<img src="${logoSrc}" style="width:${S.logoW}px;height:${S.logoH}px;object-fit:cover;border-radius:8px">`:''}
      <div style="font-weight:800;font-size:${S.org};text-transform:uppercase;line-height:1.3;color:#0f3d30">"Chiqindi poligonlarini boshqarish direksiyasi" davlat muassasasi<br><span style="font-weight:700;color:#255c4c">Andijon viloyat hududiy boshqarmasi</span></div>
    </div>
    <div style="text-align:center;font-weight:900;font-size:${S.title};margin:4px 0 4px;color:#0a2e24">Daftarga yozilmagan qatnovlar ro'yxati</div>
    <div style="text-align:center;font-weight:700;font-size:${S.sub};margin:0 0 ${forImage?'18px':'10px'};color:#255c4c">${esc(distLabel)} — ${ddmm(CUR.date)}</div>
    <table style="width:100%;border-collapse:collapse;table-layout:auto;font-size:${S.f};color:#16332b">
      <colgroup><col style="width:4%"><col style="width:11%"><col style="width:19%"><col style="width:11%"><col style="width:8%"><col style="width:8%"><col style="width:15%"><col></colgroup>
      <thead style="display:table-header-group"><tr>
        ${th('', '№')}${th('', 'Davlat raqami')}${th('', 'DXSH')}${th('', 'GPS / Daftar')}${th('', 'Kirish vaqti')}${th('', 'Chiqish vaqti')}${th('', 'Davomiyligi')}${th('', 'Joylashuvi')}
      </tr></thead>
      <tbody>${trs}</tbody>
    </table>
    <div style="margin-top:8px;font-size:${S.f};font-weight:600;color:#255c4c;page-break-inside:avoid;break-inside:avoid">Jami: <span style="font-weight:900;color:#0a2e24;opacity:1">${rows.length}</span> ta yozilmagan qatnov, <span style="font-weight:900;color:#0a2e24;opacity:1">${bad.length}</span> ta mashina bo'yicha.</div>
    <div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:5px;page-break-inside:avoid;break-inside:avoid">${bad.map(b=>`<div style="display:inline-flex;align-items:center;gap:6px;border:1px solid #bcd6cd;border-left:4px solid #b3261e;background:#f6fbf9;border-radius:6px;padding:${forImage?'6px 10px':'2px 8px'};font-size:${S.f};color:#255c4c;white-space:nowrap"><b style="color:#0a4636;font-size:${S.fp}">${esc(b.plate)}</b><span>GPS <span style="font-weight:900;color:#0a2e24;opacity:1">${b.gCnt}</span> · Daftar <span style="font-weight:900;color:#0a2e24;opacity:1">${b.jCnt}</span></span><b style="color:var(--pm-fg,#fff);background:#b3261e;border-radius:10px;padding:0 7px">${b.gCnt-b.jCnt} ta yozilmagan</b></div>`).join('')}</div>
    <div style="margin-top:${S.warnMt};border:2px solid #b3261e;background:#fdecea;border-radius:8px;padding:${S.warnPad};text-align:center;page-break-inside:avoid;break-inside:avoid">
      <div style="font-weight:800;font-size:${S.warnF};color:#8c1d18;line-height:1.5">⚠️ Yuqorida qayd etilgan avtomobil(lar) tegishli daftarga majburiy tartibda kiritilishi va ushbu ma'lumot zudlik bilan mas'ul xodimga yetkazilishi shart.</div>
    </div>
  </div>`;
}
function printMissingVisitsReport(){
  const {rows, bad, distLabel} = missingVisitsRows();
  if(!rows.length){ toast('topMsg','✅ Yozilmagan qatnov yo\'q — hisobot uchun ma\'lumot topilmadi.','info'); return; }
  const bodyHTML = buildMissingVisitsHTML(rows, bad, distLabel, false);
  // MUHIM: bu hisobot dasturning umumiy CSS'idan (qorong'i mavzu, animatsiyalar, boshqa
  // sinflar) BUTUNLAY MUSTAQIL — o'z ichiga oladigan, oddiy va sodda HTML/CSS bilan quriladi.
  // @page size:A4 landscape — TO'LIQ A4 albom holatida chop etiladi.
  const html = `<!DOCTYPE html><html lang="uz"><head><meta charset="UTF-8"><title>Yozilmagan qatnovlar</title>
  <style>
    @page{size:A4 landscape;margin:8mm}
    *{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    html,body{margin:0;padding:0;background:#ffffff}
    body{font-family:'Segoe UI',Arial,sans-serif;color:#16332b;width:100%}
    thead{display:table-header-group}
    tr,td,th{page-break-inside:avoid;break-inside:avoid}
  </style>
</head>
  <body>
    ${bodyHTML}
    <scr`+`ipt>window.addEventListener('load',function(){setTimeout(function(){try{window.focus();window.print();}catch(e){}},350);});</scr`+`ipt>
  </body></html>`;
  // Avval alohida oynada ochishga harakat qilamiz; brauzer/iframe uni bloklasa (masalan shu
  // Claude/AI ko'rish muhitida), YANGI OYNASIZ — joriy sahifaning o'zida to'g'ridan-to'g'ri
  // chop etish rejimiga o'tamiz (popup butunlay kerak emas, shu bois hech qachon bloklanmaydi).
  let w=null;
  try{ w=window.open('','_blank'); }catch(e){}
  if(w && w.document){
    try{
      w.document.open(); w.document.write(html); w.document.close();
      return;
    }catch(e){ try{w.close();}catch(_){}}
  }
  const oldHost=document.getElementById('__vrDirectPrint'); if(oldHost) oldHost.remove();
  const host=document.createElement('iframe'); host.id='__vrDirectPrint';
  host.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:99999;background:#fff';
  document.body.appendChild(host);
  const doc=host.contentWindow.document; doc.open(); doc.write(html); doc.close();
  const cleanup=()=>{ if(host.parentNode) host.remove(); };
  try{ host.contentWindow.addEventListener('afterprint', cleanup); }catch(e){}
  setTimeout(cleanup, 15000); // ehtiyot chorasi — chop etish oynasi ochilmasa ham osilib qolmasin
}
// «Yozilmagan qatnovlar»ni Telegram (yoki istalgan joyga Ctrl+V bilan) YUBORISH uchun ANIQ,
// TINIQ rasm (PNG) qilib clipboard'ga nusxalaydi — A4 albom nisbatida, barcha katakchalar
// markazlashtirilgan, pastida majburiy ogohlantirish matni bilan.
function copyMissingVisitsImage(){
  const {rows, bad, distLabel} = missingVisitsRows();
  if(!rows.length){ toast('topMsg','✅ Yozilmagan qatnov yo\'q — rasm uchun ma\'lumot topilmadi.','info'); return; }
  if(!__libH2C()){
    toast('topMsg','❌ Rasm yaratish kutubxonasi yuklanmadi. Internetga ulanishni tekshiring.','err');
    return;
  }
  toast('topMsg','⏳ Rasm tayyorlanmoqda...','info');
  const bodyHTML = buildMissingVisitsHTML(rows, bad, distLabel, true);
  const host=document.createElement('div');
  host.style.cssText='position:fixed;left:-99999px;top:0;background:#ffffff;width:1600px;';
  host.innerHTML=bodyHTML;
  document.body.appendChild(host);
  // TEZLIK + TINIQLIK: logging:false — konsolga keraksiz yozuvlar chiqarmaydi (ozgina tezlashtiradi).
  // scale:4 — avvalgi scale:3'ga nisbatan ANCHA yuqori piksel zichligi beradi, shuning uchun
  // Telegram rasmni o'zi biroz siqib yuborsa ham (Telegram odatda rasmni siqadi), matn va
  // chiziqlar tiniq, aniq ko'rinishda qoladi. "Assalomu alaykum" belgisi endi umuman qo'shilmaydi,
  // shuning uchun bitta grafik element kamaydi — bu ham chizishni ozgina yengillashtiradi.
  html2canvas(host,{scale:4, backgroundColor:'#ffffff', useCORS:true, imageTimeout:0, logging:false}).then(canvas=>{
    host.remove();
    canvas.toBlob(function(blob){
      if(!blob){ toast('topMsg','❌ Rasm yaratib bo\'lmadi.','err'); return; }
      if(navigator.clipboard && window.ClipboardItem){
        // Faqat rasmning O'ZI clipboard'ga yoziladi — hech qanday matn (masalan "Assalomu
        // alaykum") avtomatik izoh (caption) sifatida ham qo'shilmaydi.
        let item;
        try{
          item=new window.ClipboardItem({'image/png': blob});
        }catch(e){
          item=new window.ClipboardItem({'image/png': blob});
        }
        navigator.clipboard.write([item]).then(()=>{
          toast('topMsg',"✅ Rasm nusxalandi — endi Telegram (yoki boshqa joyga) o'tib, Ctrl+V bosing.",'ok');
        }).catch(()=>{
          downloadBlob(blob, 'yozilmagan_qatnovlar_'+isoLocal(new Date())+'.png', 'image/png');
          toast('topMsg',"⚠️ Clipboard'ga nusxalab bo'lmadi (brauzer ruxsat bermadi), shuning uchun rasm fayl sifatida yuklab olindi.",'warn');
        });
      } else {
        downloadBlob(blob, 'yozilmagan_qatnovlar_'+isoLocal(new Date())+'.png', 'image/png');
        toast('topMsg',"⬇️ Brauzeringiz clipboard'ga rasm nusxalashni qo'llamaydi, shuning uchun rasm fayl sifatida yuklab olindi.",'ok');
      }
    }, 'image/png');
  }).catch(err=>{
    host.remove();
    toast('topMsg','❌ Rasm yaratishda xatolik: '+(err&&err.message?err.message:err),'err');
  });
}
function renderGlobalBad(){
  // CUR.sDist orqali tanlangan tuman bo'lsa — bu blok ham FAQAT o'sha tumanga tegishli
  // daftar va GPS ma'lumotlarini hisoblaydi ("Hammasi" tanlansa — avvalgidek butun kun bo'yicha).
  const distFilter = CUR.sDist || 'all';
  const merged=mergedGpsForDay(CUR.date);
  let totRawGps, totGps, totJ;
  if(distFilter==='all'){
    totRawGps=(DB.gps[CUR.date]||[]).length;
    totGps=merged.length;
    totJ=Object.values(jDay()).reduce((s,l)=>s+l.length,0);
  }else{
    totRawGps=(DB.gps[CUR.date]||[]).filter(r=>distForGeo(r.geozone)===distFilter).length;
    totGps=merged.filter(r=>distForGeo(r.geozone)===distFilter).length;
    totJ=(jDay()[distFilter]||[]).length;
  }
  const mergedOut=Math.max(0,totRawGps-totGps);
  const all=compareGlobal(merged,distFilter);
  const bad=all.filter(r=>r.status==='bad');
  const warn=all.filter(r=>r.status==='warn');
  const dTitle=$('globalBadTitle'), dHint=$('globalBadHint');
  if(dTitle) dTitle.innerHTML = distFilter==='all'
    ? "🔴 Daftarga yozilmagan mashinalar — butun kun, tumandan qat'i nazar"
    : `🔴 Daftarga yozilmagan mashinalar — ${esc(distName(distFilter))}`;
  if(dHint) dHint.innerHTML = distFilter==='all'
    ? "GPS bo'yicha kirib-chiqqan, lekin kunlik daftarning <b>hech bir tumanida</b> qayd etilmagan mashinalar shu yerda chiqadi. Masalan: GPSda 60 ta qatnov, daftarda 50 ta bo'lsa — pastda o'sha tafovutdagi mashinalarning davlat raqamlari ko'rinadi."
    : `GPS bo'yicha <b>${esc(distName(distFilter))}</b>ga kirib-chiqqan, lekin shu tuman daftarida qayd etilmagan mashinalar shu yerda chiqadi. Boshqa tumanlar bu ro'yxatga aralashmaydi.`;
  $('globalBadKpi').innerHTML=`
    <div class="kpi"><div class="v">${totJ}</div><div class="l">📓 Daftar — kunlik jami</div></div>
    <div class="kpi blue"><div class="v">${totRawGps}</div><div class="l">🛰 GPS — jami xom signal</div></div>
    <div class="kpi warn"><div class="v">${mergedOut}</div><div class="l">🔗 GPS — birlashtirilgan signal</div></div>
    <div class="kpi blue"><div class="v">${totGps}</div><div class="l">🛰 GPS — hisobga olingan qatnov</div></div>
    <div class="kpi bad"><div class="v">${bad.length}</div><div class="l">🔴 Daftarga yozilmagan mashina</div></div>
    <div class="kpi warn"><div class="v">${warn.length}</div><div class="l">⚠️ Daftarda bor, GPSda kam</div></div>`;
  $('globalBadChips').innerHTML = bad.length ? bad.map(r=>
    `<div class="vchip" style="border-color:var(--bad);background:var(--badbg)"><b>${esc(r.plate)}</b>
     <small>GPS: ${r.gCnt} marta · daftar: ${r.jCnt} marta${r.gpsJoy?' · '+esc(r.gpsJoy):''}</small></div>`
  ).join('') : '<div class="hint">✅ Hammasi mos — GPSda bor mashinalarning barchasi daftarda ham qayd etilgan.</div>';
  let h='<tr><th>№</th><th>Davlat raqami</th><th>DXSH</th><th class="num">📓 Daftar</th><th class="num">🛰 GPS</th><th class="num">Yozilmagan qatnov</th><th>GPS qayerda ko\'rindi</th><th>Amallar</th></tr>';
  bad.forEach((r,i)=>{
    h+=`<tr class="r-bad"><td class="num">${i+1}</td><td><span class="plate-chip">${esc(r.plate)}</span></td>
    <td>${dxshBadgeHtml(r)}</td>
    <td class="num">${r.jCnt}</td><td class="num">${r.gCnt}</td><td class="num"><b>${r.gCnt-r.jCnt}</b></td>
    <td style="font-size:12px">${esc(r.gpsJoy)}</td>
    <td><button class="btn ghost sm" style="padding:2px 8px;font-size:11px" onclick="showGpsTimeComparison('${esc(r.plate)}')">⏰ Vaqti</button></td></tr>`;
  });
  if(!bad.length) h+='<tr><td colspan="8" style="text-align:center;color:var(--ok);padding:14px;font-weight:700">✅ Daftarga yozilmagan mashina yo\'q</td></tr>';
  $('globalBadTbl').innerHTML=h;
}
function showGpsTimeComparison(plate){
  // GPS ma'lumotlarida shu mashina uchun kirish va chiqish vaqtlarini ko'rsatadi
  const key=ckey(plate);
  const merged=mergedGpsForDay(CUR.date);
  const __L=plateLetters(plate); const gpsData=merged.filter(r=>ckey(r.plate)===key && (!__L || !plateLetters(r.plate) || plateLetters(r.plate)===__L));
  
  let modal=document.getElementById('gpsTimeModal');
  if(!modal){
    modal=document.createElement('div');
    modal.id='gpsTimeModal';
    modal.style.cssText='position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(var(--pm-k,0,0,0),0.5);display:flex;align-items:center;justify-content:center;z-index:10000';
    document.body.appendChild(modal);
  }
  
  let times='<table style="width:100%;border-collapse:collapse;font-family:Consolas,\'SFMono-Regular\',Menlo,monospace">';
  times+='<tr><th style="padding:9px 10px;text-align:left;border-bottom:2px solid #16382d;color:var(--pm-hg,#00ff9c);background:#0d1f19;font-size:12px;letter-spacing:.4px;text-transform:uppercase">Kirish vaqti</th><th style="padding:9px 10px;text-align:left;border-bottom:2px solid #16382d;color:var(--pm-hg,#00ff9c);background:#0d1f19;font-size:12px;letter-spacing:.4px;text-transform:uppercase">Chiqish vaqti</th><th style="padding:9px 10px;text-align:left;border-bottom:2px solid #16382d;color:var(--pm-hg,#00ff9c);background:#0d1f19;font-size:12px;letter-spacing:.4px;text-transform:uppercase">Joylashuvi</th></tr>';

  if(gpsData.length){
    gpsData.forEach((r,idx)=>{
      const bgColor=idx%2?'#0a1512':'#081410';
      times+=`<tr style="background:${bgColor}"><td style="padding:9px 10px;border-bottom:1px solid #123028"><span style="display:inline-block;font-weight:800;letter-spacing:1px;color:var(--pm-hg,#7CFFC4);background:#0f1f1c;border:1px solid #1e6e5a;border-radius:6px;padding:2px 8px">${esc(r.tin||'—')}</span></td>
              <td style="padding:9px 10px;border-bottom:1px solid #123028"><span style="display:inline-block;font-weight:800;letter-spacing:1px;color:var(--pm-hg,#7CFFC4);background:#0f1f1c;border:1px solid #1e6e5a;border-radius:6px;padding:2px 8px">${esc(r.tout||'—')}</span></td>
              <td style="padding:9px 10px;border-bottom:1px solid #123028;font-size:12.5px;color:var(--pm-t1,#a8ccbf)">${esc(r.geozone||'geozona ko\'rsatilmagan')}</td></tr>`;
    });
  }else{
    times+='<tr><td colspan="3" style="padding:14px;text-align:center;color:var(--pm-hg,#7fe8b8)">GPS ma\'lumoti yo\'q</td></tr>';
  }
  times+='</table>';

  modal.innerHTML=`
    <div style="background:linear-gradient(180deg,#0a1512,#071008);color:var(--pm-t0,#d8ffe9);border:1px solid #123028;border-radius:14px;padding:24px;max-width:640px;max-height:80vh;overflow-y:auto;box-shadow:0 0 46px rgba(0,255,156,.2),0 10px 40px rgba(var(--pm-k,0,0,0),.5)">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
        <h3 style="margin:0;font-size:18px;color:var(--pm-hg,#00ff9c);text-shadow:0 0 12px rgba(0,255,156,.4)">⏰ GPS Kirish-Chiqish Vaqtlari</h3>
        <button onclick="document.getElementById('gpsTimeModal').style.display='none'" style="background:none;border:none;font-size:24px;cursor:pointer;color:var(--pm-hg,#7fe8b8);line-height:1">✕</button>
      </div>
      <div style="margin-bottom:14px;padding:12px 14px;background:rgba(255,209,102,.1);border-radius:8px;border-left:4px solid #ffd166;color:var(--pm-hy,#ffe6ad)">
        <b style="color:var(--pm-t0,#fff2cf)">Mashina:</b> <span class="plate-chip">${esc(plate)}</span>${(window.__pgVehLine&&window.__pgVehLine(plate,false))?' — '+esc(window.__pgVehLine(plate,false)):''}<br style="line-height:2">
        <b style="color:var(--pm-t0,#fff2cf)">Jami GPS qatnov:</b> ${gpsData.length} ta
      </div>
      ${times}
      <div style="text-align:right;margin-top:16px">
        <button class="btn blue" onclick="document.getElementById('gpsTimeModal').style.display='none'">Yopish</button>
      </div>
    </div>
  `;
  modal.style.display='flex';
}
function detailBody(distId,plate){
  const {jd,gd}=plateDetailRows(distId,plate);
  let h='<div style="display:flex;gap:24px;flex-wrap:wrap">';
  h+='<div style="min-width:220px"><b>📓 Daftarda yozilgan:</b>';
  h+= jd.length? '<ul style="margin:5px 0 0 16px;padding:0">'+jd.map(r=>`<li>${esc(r.time||'—')} — ${esc(r.driver||'—')} — <b>${r.m3}</b> m³</li>`).join('')+'</ul>' : '<div class="hint" style="margin:4px 0 0">— yo\'q —</div>';
  h+='</div>';
  h+='<div style="min-width:260px"><b>🛰 GPS qayd etgan:</b>';
  h+= gd.length? '<ul style="margin:5px 0 0 16px;padding:0">'+gd.map(r=>`<li>${esc(r.tin)}–${esc(r.tout||'?')} <span style="color:var(--ink2);font-size:12px">· ${esc(r.geozone||'geozona ko\'rsatilmagan')}</span></li>`).join('')+'</ul>' : '<div class="hint" style="margin:4px 0 0">— yo\'q —</div>';
  h+='</div></div>';
  return h;
}
// TEZLIK: tafsilot paneli ilgari HAR BIR qator uchun oldindan hisoblanardi (butun kun ro'yxati × mashinalar soni);
// endi bo'sh joy qoldiriladi va «tafsilot» bosilgandagina to'ldiriladi.
function detailPanel(uid,distId,plate){
  return `<tr id="${uid}" style="display:none" data-lz="1" data-d="${esc(distId)}" data-p="${esc(plate)}"><td colspan="8" style="background:#fbfbf9;padding:10px 16px"></td></tr>`;
}
/* Mashinaning BIRIKTIRILGAN (tug'ma) tumanini aniqlaydi.
 * Ustuvorlik: 1) reestrdagi doimiy homeDist (DB.vehicles[...].homeDist) — bir marta qo'lda biriktiriladi;
 *             2) bo'lmasa — o'sha KUN daftarida mashina qaysi tumanga yozilgan bo'lsa, o'sha (eng ko'p yozilgani).
 * Qaytaradi: {dist, src}  — src: 'reestr' | 'daftar' | null */
function vehHomeDist(key, date, vg){
  const kf=vg||ckey;
  // 1) reestr
  for(const k of Object.keys(DB.vehicles)){
    if(kf(k)===key && DB.vehicles[k].homeDist){ return {dist:DB.vehicles[k].homeDist, src:'reestr'}; }
  }
  // 2) o'sha kun daftaridan (eng ko'p yozilgan tuman)
  const day=DB.journal[date]||{}; const cnt={};
  Object.entries(day).forEach(([distId,list])=>{
    (list||[]).forEach(r=>{ if(kf(r.plate)===key) cnt[distId]=(cnt[distId]||0)+1; });
  });
  const best=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];
  return best ? {dist:best[0], src:'daftar'} : {dist:null, src:null};
}

/* ==================== ANIQ SVERTKA (CROSS) ==================== *
 * Har bir mashina uchun shu kundagi GPS kirishlari (geozona -> tuman, vaqt) va daftar yozuvlari
 * (tuman, vaqt) ni yig'ib, ularni VAQT bo'yicha juftma-juft moslaydi. Moslashda:
 *   - avval bir xil tuman + vaqt eng yaqin bo'lganlar moslanadi (ishonchli);
 *   - so'ng tuman boshqa bo'lsa ham vaqt yaqin bo'lganlar moslanadi -> "tuman almashgan";
 *   - qolgan GPS kirishlari -> "GPS bor, daftarda yo'q";
 *   - qolgan daftar yozuvlari -> "daftarda bor, GPS yo'q".
 * Natija butun kun, barcha tumanlar bo'yicha bo'ladi. */
function crossReconcile(date, precomputedMerged){
  const tolEl=$('crossTol'); const TOL=tolEl?(+tolEl.value||45):45;
  const merged=precomputedMerged || mergedGpsForDay(date);           // [{plate,tin,tout,geozone,_n}]
  const journal=DB.journal[date]||{};

  // 1) Mashina bo'yicha GPS kirishlari
  const __vg=vgKeyer(merged.map(r=>r&&r.plate).concat(Object.values(journal).flat().map(r=>r&&r.plate)));
  const veh={};   // key -> {plate, gps:[{dist,geo,tin,tinMin,tout}], jrn:[{dist,time,timeMin,driver,m3}]}
  const ensure=k=>{ veh[k]=veh[k]||{plate:null,pl:{},gps:[],jrn:[],raw:''}; return veh[k]; };
  const __cnt=(v,pl)=>{ if(!v.raw) v.raw=String(pl||''); const f=extractPlate(pl)||pl; if(/[A-Za-z]{2,}/.test(f||'')){ const n=normPlate(f); v.pl[n]=v.pl[n]||{p:f,n:0}; v.pl[n].n++; } };
  merged.forEach(r=>{
    const k=__vg(r.plate); if(!k) return;
    const dist=distForGeo(r.geozone);           // null bo'lishi mumkin (tuman aniqlanmagan)
    { const __v=ensure(k); __cnt(__v,r.plate); __v.gps.push({dist, geo:r.geozone||"geozona ko'rsatilmagan", tin:r.tin, tinMin:toMin(r.tin), tout:r.tout||''}); }
  });
  // 2) Mashina bo'yicha daftar yozuvlari
  Object.entries(journal).forEach(([distId,list])=>{
    (list||[]).forEach(r=>{
      const k=__vg(r.plate); if(!k) return;
      { const __v=ensure(k); __cnt(__v,r.plate); __v.jrn.push({dist:distId, time:r.time||'', timeMin:toMin(r.time), driver:r.driver||'', m3:(+r.m3||0)}); }
    });
  });
  Object.keys(veh).forEach(k=>{ const v=veh[k]; const best=Object.values(v.pl).sort((a,b)=>b.n-a.n)[0]; v.plate=best?best.p:(k.slice(-2)==='|?'?(v.raw||k.split('|')[0]):bestPlateDisplay(k)); });

  // 3) Har bir mashina ichida juftlash
  const swaps=[];      // tuman almashgan: {plate, gpsDist, gpsGeo, tin, jrnDist, jTime, driver, m3, dtMin}
  const gpsOnly=[];    // GPS bor, daftarda yo'q: {plate, dist, geo, tin, tout}
  const jrnOnly=[];    // daftarda bor, GPS yo'q: {plate, dist, time, driver, m3}
  const matchedOk=[];  // to'g'ri (bir xil tuman) mos: {plate,dist,tin,jTime}
  const vehRows=[];    // jadval uchun har bir mashina xulosasi

  Object.keys(veh).forEach(k=>{
    const v=veh[k];
    const G=v.gps.map(x=>({...x,used:false}));
    const J=v.jrn.map(x=>({...x,used:false}));

    // 3a) BIR XIL TUMAN + vaqt eng yaqin (ishonchli mos). Vaqti bo'lmaganlar ham tuman bo'yicha moslanadi.
    const pairByDist=(sameDist)=>{
      // barcha mumkin bo'lgan (g,j) juftlarini vaqt farqi bo'yicha tartiblab, jadal moslaymiz
      const cand=[];
      G.forEach((g,gi)=>J.forEach((j,ji)=>{
        if(g.used||j.used) return;
        const distOk = sameDist ? (g.dist!=null && g.dist===j.dist)
                                : (g.dist!==j.dist);   // 3b bosqichida boshqa tuman
        if(!distOk) return;
        let dt;
        // TUZATISH: daftarda VAQT ko'pincha yozilmaydi. Ilgari vaqtsiz yozuv «tuman almashgan»
        // deb tan olinmasdi (dt=100000 bo'lib tashlab yuborilardi) va natijada bitta mashina
        // «GPSda bor» + «daftarda bor» bo'lib IKKI marta tafovutga tushardi. Endi vaqt yo'q
        // bo'lsa ham, mashina o'sha bo'lsa va GPS boshqa tumanni ko'rsatgan bo'lsa — bu
        // «tuman almashgan» deb tan olinadi (vaqt bo'yicha aniqlik past bo'lgani uchun 9999 balli).
        if(g.tinMin==null || j.timeMin==null) dt = sameDist ? 9998 : 9999;
        else dt = Math.abs(g.tinMin - j.timeMin);
        cand.push({gi,ji,dt});
      }));
      cand.sort((a,b)=>a.dt-b.dt);
      cand.forEach(c=>{
        const g=G[c.gi], j=J[c.ji];
        if(g.used||j.used) return;
        if(sameDist){
          // vaqt bor bo'lsa TOL ichida; vaqt yo'q bo'lsa (dt=9998) tuman bo'yicha baribir moslaymiz
          if(c.dt!==9998 && c.dt>TOL && (g.tinMin!=null&&j.timeMin!=null)) return;
          g.used=j.used=true; matchedOk.push({plate:v.plate,dist:g.dist,tin:g.tin,jTime:j.time});
        }else{
          // vaqt bor bo'lsa — TOL ichida bo'lsin; vaqt yo'q bo'lsa (dt=9999) baribir moslaymiz
          if(c.dt!==9999 && c.dt>TOL) return;
          g.used=j.used=true;
          swaps.push({plate:v.plate, gpsDist:g.dist, gpsGeo:g.geo, tin:g.tin,
                      jrnDist:j.dist, jTime:j.time, driver:j.driver, m3:j.m3,
                      dtMin:(c.dt===9999?null:c.dt), noTime:(c.dt===9999)});
        }
      });
    };
    pairByDist(true);    // avval to'g'ri tuman
    pairByDist(false);   // so'ng tuman almashganlar

    // 3c) qolganlar
    G.forEach(g=>{ if(!g.used) gpsOnly.push({plate:v.plate,dist:g.dist,geo:g.geo,tin:g.tin,tout:g.tout}); });
    J.forEach(j=>{ if(!j.used){ const hd=vehHomeDist(k,date,__vg); jrnOnly.push({plate:v.plate,dist:j.dist,time:j.time,driver:j.driver,m3:j.m3,homeDist:hd.dist,homeSrc:hd.src,gpsSeen:v.gps.length>0}); } });

    vehRows.push({plate:v.plate, key:k, gCnt:v.gps.length, jCnt:v.jrn.length,
      ok:matchedOk.filter(m=>m.plate===v.plate).length,
      swap:swaps.filter(s=>s.plate===v.plate).length,
      gOnly:G.filter(g=>!g.used).length,
      jOnly:J.filter(j=>!j.used).length,
      gps:v.gps, jrn:v.jrn});
  });

  // 3d) REESTRDA biriktirilgan, lekin bu KUN umuman faol bo'lmagan mashinalar (na daftar, na GPS).
  //     Bular ham "daftarda/GPSda yo'q, lekin reestr bo'yicha <tuman>ga biriktirilgan" deb ko'rsatiladi.
  Object.keys(DB.vehicles).forEach(pk=>{
    const hd=DB.vehicles[pk].homeDist; if(!hd) return;
    const k=__vg(pk); if(veh[k]) return;                 // allaqachon daftar yoki GPSda uchragan
    jrnOnly.push({plate:bestPlateDisplay(k), dist:null, time:'', driver:DB.vehicles[pk].driver||'',
                  m3:DB.vehicles[pk].m3||0, homeDist:hd, homeSrc:'reestr', gpsSeen:false, inactive:true});
  });

  // 4) Tumanlar kesimi jamlanmasi
  const distStat={};
  DB.districts.forEach(d=>distStat[d.id]={jrn:0,gps:0,swapIn:0,swapOut:0});
  Object.entries(journal).forEach(([distId,list])=>{ if(distStat[distId]) distStat[distId].jrn += (list||[]).length; });
  merged.forEach(r=>{ const d=distForGeo(r.geozone); if(d&&distStat[d]) distStat[d].gps++; });
  swaps.forEach(s=>{ if(s.gpsDist&&distStat[s.gpsDist]) distStat[s.gpsDist].swapIn++;   // GPS shu tumanni ko'rsatgan, daftar boshqa tuman
                     if(distStat[s.jrnDist]) distStat[s.jrnDist].swapOut++; });          // daftar shu tumanga yozgan, GPS boshqa tuman

  // 4b) QO'SHIMCHA JURNAL (extra: DUK "Toza hudud", DXSH/klaster qo'lda, Obodonlashtirish, samovivoz)
  //     — bu tuman kesimidagi qo'lda kiritilgan qatnov/m³ yig'indisi. GPS bilan SON jihatdan solishtiriladi.
  const ex=DB.extra&&DB.extra[date] ? DB.extra[date] : {};
  const extraStat={};
  DB.districts.forEach(d=>{
    const e=ex[d.id]||{};
    const cats=['duk','dxshx','obod','samo'];
    let cnt=0,m3=0; const parts={};
    cats.forEach(c=>{ const v=e[c]||{cnt:0,m3:0}; cnt+=(+v.cnt||0); m3+=(+v.m3||0); parts[c]={cnt:+v.cnt||0,m3:+v.m3||0}; });
    extraStat[d.id]={cnt,m3,parts};
  });

  return {swaps, gpsOnly, jrnOnly, matchedOk, vehRows, distStat, extraStat, TOL,
          totG:merged.length, totJ:Object.values(journal).reduce((s,l)=>s+(l?l.length:0),0)};
}

// «Davr» rejimi uchun: berilgan sana oralig'idagi HAR BIR kunni alohida crossReconcile() bilan
// hisoblab, natijalarni (tumanlar kesimi, tuman almashgan, GPS/daftar farqlari, mashina bo'yicha
// jamlanma) BITTA umumiy natijaga birlashtiradi. Shu orqali minglab GPS/daftar yozuvini bir marta
// yuklab, butun davr (masalan bir oy) bo'yicha "qaysi tumanda daftar-GPS mos, qaysi biri emas" —
// bittagina jamlanma jadvalda ko'rish mumkin bo'ladi.
function crossReconcilePeriod(from,to){
  const dateSet=new Set([...Object.keys(DB.gps),...Object.keys(DB.journal)].filter(d=>d>=from&&d<=to));
  const dates=[...dateSet].sort();
  const M={swaps:[],gpsOnly:[],jrnOnly:[],matchedOk:[],vehRows:{},distStat:{},extraStat:{},totG:0,totJ:0,
           TOL:(+($('crossTol')&&$('crossTol').value)||45), _period:true, _dates:dates};
  DB.districts.forEach(d=>{ M.distStat[d.id]={jrn:0,gps:0,swapIn:0,swapOut:0}; M.extraStat[d.id]={cnt:0,m3:0,parts:{}}; });
  dates.forEach(date=>{
    const R=crossReconcile(date);
    M.totG+=R.totG; M.totJ+=R.totJ;
    R.swaps.forEach(s=>M.swaps.push({...s,date}));
    R.gpsOnly.forEach(g=>M.gpsOnly.push({...g,date}));
    R.jrnOnly.forEach(j=>M.jrnOnly.push({...j,date}));
    R.matchedOk.forEach(m=>M.matchedOk.push({...m,date}));
    Object.keys(R.distStat).forEach(id=>{
      if(!M.distStat[id]) M.distStat[id]={jrn:0,gps:0,swapIn:0,swapOut:0};
      M.distStat[id].jrn+=R.distStat[id].jrn; M.distStat[id].gps+=R.distStat[id].gps;
      M.distStat[id].swapIn+=R.distStat[id].swapIn; M.distStat[id].swapOut+=R.distStat[id].swapOut;
    });
    Object.keys(R.extraStat).forEach(id=>{
      if(!M.extraStat[id]) M.extraStat[id]={cnt:0,m3:0,parts:{}};
      M.extraStat[id].cnt+=R.extraStat[id].cnt; M.extraStat[id].m3+=R.extraStat[id].m3;
    });
    R.vehRows.forEach(v=>{
      if(!M.vehRows[v.key]) M.vehRows[v.key]={plate:v.plate,key:v.key,gCnt:0,jCnt:0,ok:0,swap:0,gOnly:0,jOnly:0,gps:[],jrn:[]};
      const m=M.vehRows[v.key];
      m.gCnt+=v.gCnt; m.jCnt+=v.jCnt; m.ok+=v.ok; m.swap+=v.swap; m.gOnly+=v.gOnly; m.jOnly+=v.jOnly;
      m.gps=m.gps.concat(v.gps.map(g=>({...g,_date:date})));
      m.jrn=m.jrn.concat(v.jrn.map(j=>({...j,_date:date})));
    });
  });
  M.vehRows=Object.values(M.vehRows);
  return M;
}
function renderCross(){
  const mode=$('crossModeSel')?$('crossModeSel').value:'day';
  const pi=$('crossPeriodInputs'); if(pi) pi.style.display = mode==='period'?'inline':'none';
  let R, periodLabel='';
  if(mode==='period'){
    if(!$('crossFrom').value) $('crossFrom').value=CUR.date.slice(0,8)+'01';
    if(!$('crossTo').value) $('crossTo').value=CUR.date;
    const from=$('crossFrom').value, to=$('crossTo').value;
    R=crossReconcilePeriod(from,to);
    periodLabel=` (${from.split('-').reverse().join('.')} – ${to.split('-').reverse().join('.')})`;
  }else{
    R=crossReconcile(CUR.date);
  }
  const noGps=$('crossNoGps');
  if(noGps){
    if(R.totG===0){
      noGps.style.display='block';
      noGps.innerHTML = mode==='period'
        ? `⚠️ <b>Bu davrda${esc(periodLabel)} GPS ma'lumoti yo'q</b> — svertka qilish uchun avval «🛰 GPS» bo'limiga shu davrning GPS ma'lumotini (Excel yoki nusxa-tashlash orqali, kunma-kun) yuklang. GPSsiz svertka ishlamaydi.`
        : `⚠️ <b>Bu kunda (${CUR.date.split('-').reverse().join('.')}) GPS ma'lumoti yo'q</b> — svertka qilish uchun avval «🛰 GPS» bo'limiga o'sha kunning GPS chiqindilarini (Excel yoki nusxa-tashlash orqali) yuklang. GPSsiz svertka ishlamaydi.`;
    } else noGps.style.display='none';
  }

  // KPI
  const swapN=R.swaps.length, gOnlyN=R.gpsOnly.length, jOnlyN=R.jrnOnly.length, okN=R.matchedOk.length;
  $('crossKpi').innerHTML=`
    <div class="kpi blue"><div class="v">${R.totG}</div><div class="l">🛰 GPS qatnovlari (jami)</div></div>
    <div class="kpi"><div class="v">${R.totJ}</div><div class="l">📓 Daftar qatnovlari (jami)</div></div>
    <div class="kpi" style="border-left-color:var(--ok)"><div class="v">${okN}</div><div class="l">✅ To'g'ri mos (tuman+vaqt)</div></div>
    <div class="kpi warn"><div class="v">${swapN}</div><div class="l">🔀 Tuman almashgan</div></div>
    <div class="kpi bad"><div class="v">${gOnlyN}</div><div class="l">🔴 GPS bor — daftarda yo'q</div></div>
    <div class="kpi" style="border-left-color:var(--blue)"><div class="v">${jOnlyN}</div><div class="l">📓 Daftarda bor — GPS yo'q</div></div>`;

  // Tumanlar kesimi
  let dh='<tr><th>Tuman</th><th class="num">📓 Daftar</th><th class="num">🛰 GPS</th><th class="num">Farq (GPS−daftar)</th><th class="num">🔀 GPS shu, daftar boshqa</th><th class="num">🔀 Daftar shu, GPS boshqa</th></tr>';
  DB.districts.filter(d=>d.active).forEach(d=>{
    const s=R.distStat[d.id]; const diff=s.gps-s.jrn;
    const cls=diff===0?'':(Math.abs(diff)>=3?'r-bad':'r-warn');
    dh+=`<tr class="${cls}"><td>${esc(d.name)}</td><td class="num">${s.jrn}</td><td class="num">${s.gps}</td>
    <td class="num"><b>${diff>0?'+':''}${diff}</b></td><td class="num">${s.swapIn||''}</td><td class="num">${s.swapOut||''}</td></tr>`;
  });
  $('crossDistTbl').innerHTML=dh;

  // Qo'shimcha jurnal ↔ GPS jamlanma svertka
  let eh='<tr><th>Tuman</th><th class="num">🛰 GPS</th><th class="num">📓 Asosiy daftar</th><th class="num">🧾 Qo\'shimcha jurnal</th><th class="num">Σ Jami daftar</th><th class="num">Farq (GPS − jami)</th><th>Holat</th></tr>';
  let tG=0,tMain=0,tExtra=0;
  DB.districts.filter(d=>d.active).forEach(d=>{
    const gps=R.distStat[d.id].gps, main=R.distStat[d.id].jrn, extra=(R.extraStat[d.id]||{cnt:0}).cnt;
    const jami=main+extra, diff=gps-jami;
    tG+=gps; tMain+=main; tExtra+=extra;
    let st,cls;
    if(gps===0 && jami===0){ st='<span class="hint">—</span>'; cls=''; }
    else if(diff>0){ st=`<span class="stat s-bad">🔴 GPSda ${diff} ortiq — hujjatda kam</span>`; cls='r-bad'; }
    else if(diff<0){ st=`<span class="stat s-warn">⚠️ Hujjatda ${-diff} ortiq — GPSsiz</span>`; cls='r-warn'; }
    else { st='<span class="stat s-ok">✅ mos</span>'; cls='r-ok'; }
    eh+=`<tr class="${cls}"><td>${esc(d.name)}</td><td class="num">${gps}</td><td class="num">${main}</td>
    <td class="num">${extra||''}</td><td class="num"><b>${jami}</b></td>
    <td class="num"><b>${diff>0?'+':''}${diff}</b></td><td>${st}</td></tr>`;
  });
  const tJami=tMain+tExtra, tDiff=tG-tJami;
  eh+=`<tr class="total" style="font-weight:800;background:#f3efdc"><td>JAMI</td><td class="num">${tG}</td><td class="num">${tMain}</td>
  <td class="num">${tExtra}</td><td class="num">${tJami}</td><td class="num">${tDiff>0?'+':''}${tDiff}</td>
  <td>${tDiff>0?`🔴 GPSda ${tDiff} qatnov hujjatlarda yo'q`:tDiff<0?`⚠️ Hujjatda ${-tDiff} ortiq`:'✅ to\'liq mos'}</td></tr>`;
  $('crossExtraTbl').innerHTML=eh;

  const dn=id=>id?esc(distName(id)):'<span style="color:var(--bad)">❓ tuman aniqlanmagan</span>';

  // Tuman almashgan
  let sh='<tr><th>№</th><th>Sana</th><th>Mashina</th><th>Haydovchi</th><th class="num">m³</th><th>🛰 GPS tuman (geozona)</th><th>🕐 GPS vaqt</th><th>📓 Daftarga yozilgan tuman</th><th>🕐 Daftar vaqt</th><th class="num">Δ daq</th></tr>';
  R.swaps.sort((a,b)=>(a.gpsDist||'').localeCompare(b.gpsDist||'')).forEach((s,i)=>{
    sh+=`<tr class="r-warn"><td class="num">${i+1}</td><td>${esc(s.date?ddmm(s.date):CUR.date.split('-').reverse().join('.'))}</td><td><b>${esc(s.plate)}</b></td><td>${esc(s.driver||'—')}</td><td class="num">${s.m3||''}</td>
    <td>${dn(s.gpsDist)} <span class="hint" style="display:inline">${esc(s.gpsGeo)}</span></td><td>${esc(s.tin||'—')}</td>
    <td><b>${dn(s.jrnDist)}</b></td><td>${esc(s.jTime||'—')}</td><td class="num">${s.dtMin==null?'':s.dtMin}</td></tr>`;
  });
  if(!R.swaps.length) sh+='<tr><td colspan="10" style="text-align:center;color:var(--ok);padding:14px;font-weight:700">✅ Tuman almashgan qatnov topilmadi</td></tr>';
  $('crossSwapTbl').innerHTML=sh;

  // GPS bor, daftarda yo'q
  let gh='<tr><th>№</th><th>Sana</th><th>Mashina</th><th>🛰 GPS tuman</th><th>Geozona</th><th>🕐 Kirish</th><th>🕐 Chiqish</th></tr>';
  R.gpsOnly.sort((a,b)=>(a.tin||'').localeCompare(b.tin||'')).forEach((g,i)=>{
    gh+=`<tr class="r-bad"><td class="num">${i+1}</td><td>${esc(g.date?ddmm(g.date):CUR.date.split('-').reverse().join('.'))}</td><td><b>${esc(g.plate)}</b></td><td>${dn(g.dist)}</td>
    <td style="font-size:12px">${esc(g.geo)}</td><td>${esc(g.tin||'—')}</td><td>${esc(g.tout||'—')}</td></tr>`;
  });
  if(!R.gpsOnly.length) gh+='<tr><td colspan="7" style="text-align:center;color:var(--ok);padding:12px;font-weight:700">✅ Yo\'q — GPSdagi hamma qatnov daftarda bor</td></tr>';
  $('crossGpsOnlyTbl').innerHTML=gh;

  // Daftarda bor, GPS yo'q  (+ reestrga biriktirilgan tuman ko'rsatiladi)
  const srcBadge=(src)=> src==='reestr'
      ? '<span class="stat s-ok" title="Reestrda doimiy biriktirilgan">reestr</span>'
      : src==='daftar' ? '<span class="stat s-warn" title="O\'sha kun daftaridan olindi">daftar</span>' : '—';
  let jh='<tr><th>№</th><th>Sana</th><th>Mashina</th><th>Haydovchi</th><th class="num">m³</th><th>📓 Yozilgan tuman</th><th>🕐 Vaqt</th><th>📌 Biriktirilgan tuman (reestr)</th><th>Manba</th><th>Izoh</th></tr>';
  R.jrnOnly.sort((a,b)=>(a.homeDist||a.dist||'zz').localeCompare(b.homeDist||b.dist||'zz')).forEach((j,i)=>{
    const written = j.dist ? dn(j.dist) : '<span class="hint">— (daftarda yo\'q)</span>';
    const home = j.homeDist ? dn(j.homeDist) : '<span class="hint">— aniqlanmagan</span>';
    let izoh;
    if(j.inactive){
      izoh=`Reestr bo'yicha <b>${esc(distName(j.homeDist))}</b>ga biriktirilgan, lekin bu kuni na daftarda, na GPSda — <b>umuman faol emas</b>`;
    }else{
      izoh=`Daftarda bor, GPS bu qatnovni ko'rsatmadi${j.gpsSeen?' (mashinaning boshqa qatnovlari GPSda bor)':' (mashina bugun GPSda umuman yo\'q)'}`;
    }
    jh+=`<tr class="${j.inactive?'r-bad':'r-warn'}"><td class="num">${i+1}</td><td>${esc(j.date?ddmm(j.date):CUR.date.split('-').reverse().join('.'))}</td><td><b>${esc(j.plate)}</b></td><td>${esc(j.driver||'—')}</td>
    <td class="num">${j.m3||''}</td><td>${written}</td><td>${esc(j.time||'—')}</td>
    <td><b>${home}</b></td><td>${srcBadge(j.homeSrc)}</td><td style="font-size:12px">${izoh}</td></tr>`;
  });
  if(!R.jrnOnly.length) jh+='<tr><td colspan="10" style="text-align:center;color:var(--ok);padding:12px;font-weight:700">✅ Yo\'q — daftardagi hamma qatnov GPSda tasdiqlangan</td></tr>';
  $('crossJrnOnlyTbl').innerHTML=jh;

  // Mashina bo'yicha to'liq svertka
  let vh='<tr><th>Mashina</th><th class="num">🛰 GPS</th><th class="num">📓 Daftar</th><th class="num">✅ Mos</th><th class="num">🔀 Almashgan</th><th class="num">🔴 GPS ortiq</th><th class="num">📓 Daftar ortiq</th><th></th></tr>';
  R.vehRows.sort((a,b)=>(b.swap+b.gOnly+b.jOnly)-(a.swap+a.gOnly+a.jOnly)||b.gCnt-a.gCnt).forEach((v,i)=>{
    const problem=v.swap+v.gOnly+v.jOnly;
    const cls=problem===0?'r-ok':(v.gOnly>0?'r-bad':'r-warn');
    const uid='crossDet'+i;
    vh+=`<tr class="${cls}"><td><b>${esc(v.plate)}</b></td><td class="num">${v.gCnt}</td><td class="num">${v.jCnt}</td>
    <td class="num">${v.ok||''}</td><td class="num">${v.swap||''}</td><td class="num">${v.gOnly||''}</td><td class="num">${v.jOnly||''}</td>
    <td><button class="btn ghost sm" style="padding:2px 8px;font-size:11px" onclick="toggleDetail('${uid}')">🔍 tafsilot</button></td></tr>`;
    let gpsL=v.gps.length? '<ul style="margin:5px 0 0 16px;padding:0">'+v.gps.map(g=>`<li>${esc(g.tin||'—')}${g.tout?('–'+esc(g.tout)):''} · <b>${g.geozone?esc(distName(distForGeo(g.geozone))||'❓'):'❓'}</b> <span class="hint" style="display:inline">${esc(g.geozone||'')}</span></li>`).join('')+'</ul>' : '<div class="hint">— yo\'q —</div>';
    let jrnL=v.jrn.length? '<ul style="margin:5px 0 0 16px;padding:0">'+v.jrn.map(j=>`<li>${esc(j.time||'—')} · <b>${esc(distName(j.dist))}</b> · ${esc(j.driver||'—')} · ${j.m3} m³</li>`).join('')+'</ul>' : '<div class="hint">— yo\'q —</div>';
    vh+=`<tr id="${uid}" style="display:none"><td colspan="8" style="background:#fbfbf9;padding:10px 16px">
      <div style="display:flex;gap:30px;flex-wrap:wrap">
        <div style="min-width:280px"><b>🛰 GPS qayd etgan (tuman · geozona):</b>${gpsL}</div>
        <div style="min-width:280px"><b>📓 Daftarda yozilgan (tuman):</b>${jrnL}</div>
      </div></td></tr>`;
  });
  if(!R.vehRows.length) vh+='<tr><td colspan="8" style="text-align:center;color:var(--pm-t1,#888);padding:16px">Ma\'lumot yo\'q</td></tr>';
  $('crossVehTbl').innerHTML=vh;
}

function renderSol(){
  renderGlobalBad();
  const um=unmappedGpsInfo(CUR.date);
  const umCard=$('solUnmapWarn');
  if(umCard){
    if(um.count){
      umCard.style.display='block';
      umCard.innerHTML=`⚠️ <b>${um.count} ta GPS yozuvining geozonasi hech qaysi tumanga biriktirilmagan</b> — shu mashinalar aslida qatnov qilgan bo'lishi mumkin, lekin tuman aniqlanmagani uchun quyidagi jadvalda ularning GPS ustuni <b>0</b> bo'lib, «daftarga yozilmagan / GPSda kam» deb noto'g'ri chiqishi mumkin.
      <button class="btn ghost sm" style="margin-left:8px" onclick="document.querySelector('.tab[data-t=gps]').click()">🛰 GPS bo'limiga o'tib, tumanini tanlash</button>`;
    }else umCard.style.display='none';
  }
  let ch=`<div class="chip ${CUR.sDist==='all'?'active':''}" onclick="CUR.sDist='all';renderAll()">Hammasi</div>`;
  activeDistricts().forEach(d=>ch+=`<div class="chip ${CUR.sDist===d.id?'active':''}" onclick="CUR.sDist='${d.id}';renderAll()">${esc(d.name)}</div>`);
  $('solChips').innerHTML=ch;
  const rows=compareData();
  const tJ=rows.reduce((s,r)=>s+r.jCnt,0), tG=rows.reduce((s,r)=>s+r.gCnt,0);
  const rawGpsCount=(DB.gps[CUR.date]||[]).length;
  const mergedGpsCount=mergedGpsForDay(CUR.date).length;
  const mergedGpsOut=Math.max(0,rawGpsCount-mergedGpsCount);
  const badRowsForKpi=rows.filter(r=>r.status==='bad'), warnRowsForKpi=rows.filter(r=>r.status==='warn');
  const ok=rows.filter(r=>r.status==='ok').length, bad=badRowsForKpi.length, warn=warnRowsForKpi.length;
  // kamomad m3 taxmini: "GPSda kam" mashinalarda daftar reyslarining necha foizi GPSda tasdiqlanmagani nisbatida hajm olinadi
  const kamM3=warnRowsForKpi.reduce((s,r)=>s+ (r.jCnt? r.jM3*(r.jCnt-r.gCnt)/r.jCnt : 0),0);
  // MUHIM: yuqoridagi "bad"/"warn" — NOYOB MASHINA (davlat raqami) soni, REYS soni EMAS. Bitta
  // mashina bir kunda bir necha marta kirib-chiqishi mumkin, shuning uchun reys darajasidagi
  // haqiqiy tafovutni (necha REYS yozilmagan/ortiqcha, + yoki − ishorasi bilan) alohida hisoblaymiz —
  // bu «📅 Oylik svod»dagi «Daftar−GPS» ustuni bilan AYNAN bir xil hisob-kitob.
  const missingTrips=badRowsForKpi.reduce((s,r)=>s+(r.gCnt-r.jCnt),0);   // GPSda bor-u daftarga yozilmagan reyslar
  const extraTrips=warnRowsForKpi.reduce((s,r)=>s+(r.jCnt-r.gCnt),0);    // daftarda bor-u GPS tasdiqlamagan reyslar
  const netTripDiff=extraTrips-missingTrips;
  $('solKpi').innerHTML=`
    <div class="kpi"><div class="v">${tJ}</div><div class="l">📓 Daftar qatnovlari</div></div>
    <div class="kpi blue"><div class="v">${rawGpsCount}</div><div class="l">🛰 GPS — jami xom signal</div></div>
    <div class="kpi warn"><div class="v">${mergedGpsOut}</div><div class="l">🔗 GPS — birlashtirilgan signal</div></div>
    <div class="kpi blue"><div class="v">${tG}</div><div class="l">🛰 GPS — hisobga olingan qatnov</div></div>
    <div class="kpi" style="border-left-color:var(--ok)"><div class="v">${ok}</div><div class="l">✅ Mos mashinalar</div></div>
    <div class="kpi warn"><div class="v">${warn}</div><div class="l">⚠️ GPSda kam (mashina soni)</div></div>
    <div class="kpi bad"><div class="v">${bad}</div><div class="l">🔴 Daftarga yozilmagan (mashina soni)</div></div>
    <div class="kpi bad" title="GPSda bor-u daftarga yozilmagan reyslar soni"><div class="v">${missingTrips}</div><div class="l">🔴 Yozilmagan reyslar</div></div>
    <div class="kpi warn" title="Daftarda bor-u GPS tasdiqlamagan reyslar soni"><div class="v">${extraTrips}</div><div class="l">⚠️ Ortiqcha reyslar</div></div>
    <div class="kpi" style="border-left-color:${netTripDiff<0?'var(--bad)':netTripDiff>0?'var(--warn)':'var(--ok)'}" title="Musbat — daftarda ko'p (GPS tasdiqlamagan); manfiy — GPSda ko'p (daftarga yozilmagan)"><div class="v">${netTripDiff>0?'+':''}${netTripDiff}</div><div class="l">Farq (Daftar−GPS, reys)</div></div>
    <div class="kpi bad"><div class="v">≈${fmt(kamM3)}</div><div class="l">🔴 Kamomad, taxminan m³</div></div>`;
  let h='<tr><th>Tuman</th><th>Mashina</th><th>DXSH</th><th class="num">📓 Daftar</th><th class="num">m³</th><th class="num">🛰 GPS</th><th class="num">Farq</th><th>Holat</th></tr>';
  rows.forEach((r,i)=>{
    const diff=r.jCnt-r.gCnt;
    const st=r.status==='ok'?'<span class="stat s-ok">✅ mos</span>':r.status==='warn'?(r.gCnt===0?'<span class="stat s-bad">🔴 GPS yo\'q — daftarda '+diff+' ta</span>':'<span class="stat s-warn">⚠️ Ko\'p yozilgan +'+diff+'</span>'):'<span class="stat s-bad">🔴 daftarga yozilmagan −'+(r.gCnt-r.jCnt)+'</span>';
    const uid='solDet'+i;
    const btn=r.status==='ok'?'':` <button class="btn ghost sm" style="padding:2px 8px;font-size:11px" onclick="toggleDetail('${uid}')">🔍 tafsilot</button>`;
    h+=`<tr class="r-${r.status}"><td>${esc(distName(r.dist))}</td><td><span class="plate-chip">${esc(r.plate)}</span></td>
    <td>${dxshBadgeHtml(r)}</td>
    <td class="num">${r.jCnt}</td><td class="num">${r.jM3}</td><td class="num">${r.gCnt}</td>
    <td class="num"><b>${diff>0?'+':''}${diff}</b></td><td>${st}${(window.__pgHint?window.__pgHint(r,diff):'')}${btn}</td></tr>`;
    if(r.status!=='ok') h+=detailPanel(uid,r.dist,r.plate);
  });
  if(!rows.length)h+='<tr><td colspan="8" style="text-align:center;color:var(--pm-t1,#888);padding:18px">Ma\'lumot yo\'q — avval daftar va GPS ni kiriting</td></tr>';
  $('solTbl').innerHTML=h;if(window.__pgSolSummary)window.__pgSolSummary(rows);
  // TUZATISH (v7.0): ilgari "warn" (daftarda ko'p — GPSda kam, ya'ni daftar kamomadi) va "bad"
  // (GPSda ko'p — daftarga yozilmagan, ya'ni GPS ma'lumoti) BITTA "Kamomad" jadvalida
  // aralashtirib ko'rsatilardi. Bu ikkisi tabiatan boshqa-boshqa narsa, shuning uchun endi
  // ALOHIDA-ALOHIDA ikkita jadvalda ko'rsatiladi.
  const warnRows=rows.filter(r=>r.status==='warn');
  const badRows=rows.filter(r=>r.status==='bad');
  function buildKamTable(list,kind){ // kind: 'warn' yoki 'bad'
    let k='<tr><th>Tuman</th><th>Mashina</th><th>DXSH</th><th class="num">Daftar</th><th class="num">GPS</th><th class="num">Farq</th><th>Geozona</th><th>Xulosa</th></tr>';
    list.forEach((r,i)=>{
      const uid=kind+'Det'+i;
      const diff=kind==='bad' ? (r.gCnt-r.jCnt) : (r.jCnt-r.gCnt);
      let concl;
      if(kind==='bad'){
        concl=`GPSda ${diff} qatnov ortiq — daftarga yozilmagan, tekshirilsin <button class="btn ghost sm" style="padding:2px 8px;font-size:11px;margin-left:8px" onclick="showGpsTimeComparison('${esc(r.plate)}')">⏰ Vaqti</button>`;
      }else{
        concl=`Daftarda ${diff} qatnov ortiq — GPS ishlamagan bo'lishi mumkin`;
        // TEKSHIRUV (v7.1): "Daftarda ko'p" holatining ikkita eng ko'p uchraydigan SOXTA sababi bor —
        // 1) daftarda aynan bir xil qator bir necha marta takrorlangan (rasm 2 marta yuklangan);
        // 2) GPS yaqin oraliqdagi bir necha haqiqiy signalni BITTA qatnovga birlashtirib yuborgan.
        // Ikkalasini ham shu yerda ochiq ko'rsatamiz, shunda haqiqiy kamomadni soxtasidan ajratish oson bo'ladi.
        if(r.dupExtra>0){
          concl+=` · ⚠️ daftarda ${r.dupExtra} ta bir xil qator (raqam+haydovchi+m³+vaqt) takrorlangan — rasm ikki marta yuklangan bo'lishi mumkin; «📓 Kunlik daftar» bo'limidagi 🧹 takror jadvalidan tekshiring`;
        }
        if(r.rawSig>r.gCnt){
          concl+=` · ℹ️ GPS ${r.rawSig} ta xom signal yubordi, ular ${r.gCnt} taga birlashtirildi (⚙️ Sozlamalar → «GPS birlashtirish oralig'i») — agar bular aslida ALOHIDA qatnovlar bo'lsa, oraliqni kamaytiring`;
        }
      }
      k+=`<tr class="r-${r.status}"><td>${esc(distName(r.dist))}</td><td><span class="plate-chip">${esc(r.plate)}</span></td>
      <td>${dxshBadgeHtml(r)}</td>
      <td class="num">${r.jCnt}</td><td class="num">${r.gCnt}</td><td class="num"><b>${r.jCnt-r.gCnt>0?'+':''}${r.jCnt-r.gCnt}</b></td>
      <td style="font-size:12px">${esc(r.geo||'—')}</td>
      <td>${concl} <button class="btn ghost sm" style="padding:2px 8px;font-size:11px" onclick="toggleDetail('${uid}')">🔍 tafsilot</button></td></tr>`;
      k+=detailPanel(uid,r.dist,r.plate); // detailPanel colspan="7" — yangi Geozona ustuni bilan mos
    });
    if(!list.length) k+=`<tr><td colspan="8" style="text-align:center;color:var(--ok);padding:14px;font-weight:700">✅ ${kind==='bad'?'GPSda bor, daftarga yozilmagan qatnov yo\'q':'Daftar kamomadi yo\'q'} — hammasi mos!</td></tr>`;
    return k;
  }
  $('kamTbl').innerHTML=buildKamTable(warnRows,'warn');
  $('badTbl').innerHTML=buildKamTable(badRows,'bad');
}

/* ==================== JAMLANMA ==================== */
function distTotals(src){
  // {distId:{cnt,m3}}  — ASOSIY HISOBOT uchun.
  // MUHIM: ассенизатор (suyuq chiqindi) va poligon texnikasi (погрузчик/бульдозер/компактор)
  // asosiy «MA'LUMOT» jadvaliga KIRMAYDI — ular alohida, tafovut ilovasida izoh bilan ko'rsatiladi.
  const out={};
  DB.districts.forEach(d=>out[d.id]={cnt:0,m3:0,excl:0});
  if(src==='journal'){
    Object.entries(jDay()).forEach(([dist,list])=>{
      if(!out[dist])return;
      list.forEach(r=>{
        if(!vehCounts(r.plate)){ out[dist].excl++; return; }   // ассенизатор/poligon — hisobga olinmaydi
        out[dist].cnt++;out[dist].m3+=(+r.m3||0);
      });
    });
  }else{
    mergedGpsForDay(CUR.date).forEach(r=>{
      const d=distForGeo(r.geozone); if(!d||!out[d])return;
      if(!vehCounts(r.plate)){ out[d].excl++; return; }
      out[d].cnt++;
      let m3=7; const __vk=vehKeyOf(r.plate); if(__vk&&DB.vehicles[__vk]) m3=DB.vehicles[__vk].m3||7;
      out[d].m3+=m3;
    });
  }
  return out;
}
function fullTotals(src){
  // rasmiy hisobot uchun: har bir tuman uchun barcha manbalar bo'yicha jamlanma
  const dxshTot=distTotals(src);
  const ex=exDay();
  const out={};
  DB.districts.forEach(d=>{
    const toza=(ex[d.id]&&ex[d.id].duk)||{cnt:0,m3:0};
    const dxshAuto=dxshTot[d.id]||{cnt:0,m3:0};
    // DXSH/klaster/xususiy: daftar yoki GPSdan avtomatik + «Qo'shimcha manbalar»da qo'lda kiritilgani
    const dxshMan=(ex[d.id]&&ex[d.id].dxshx)||{cnt:0,m3:0};
    const dxsh={cnt:(dxshAuto.cnt||0)+(+dxshMan.cnt||0), m3:(dxshAuto.m3||0)+(+dxshMan.m3||0)};
    const obod=(ex[d.id]&&ex[d.id].obod)||{cnt:0,m3:0};
    const samo=(ex[d.id]&&ex[d.id].samo)||{cnt:0,m3:0};
    const poligonga={cnt:toza.cnt+dxsh.cnt+obod.cnt+samo.cnt, m3:toza.m3+dxsh.m3+obod.m3+samo.m3};
    out[d.id]={toza,dxsh,obod,samo,poligonga};
  });
  return out;
}
function fmtDateUz(iso){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(iso||'')) return '❓ sana noto\'g\'ri';
  const [y,m,d]=iso.split('-');const oy=['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'];
  return `${y} yil ${+d}-${oy[+m-1]}`;
}
function repEd(){
  DB.meta.reportEdits[CUR.date]=DB.meta.reportEdits[CUR.date]||{main:{},annex:{}};
  return DB.meta.reportEdits[CUR.date];
}
function setMainEdit(distId,val){const e=repEd();e.main[distId]=e.main[distId]||{};e.main[distId].izoh=val;dirty();}
function setAnnexEdit(key,field,val){const e=repEd();e.annex[key]=e.annex[key]||{};e.annex[key][field]=val;dirty();}
function toggleEditReport(){
  CUR.editReport=!CUR.editReport;
  const btn=$('editRepBtn');
  btn.textContent=CUR.editReport?'✅ Tayyor':'✏️ Hisobotni tahrirlash';
  btn.classList.toggle('gold',CUR.editReport);
  $('editHint').classList.toggle('show',CUR.editReport);
  $('editHint').style.display=CUR.editReport?'block':'none';
  renderReport();
}
function renderReport(){
  const src=$('repSrc').value;
  const ft=fullTotals(src);
  const T=DB.meta.tariff;
  const ed=repEd();
  const em=CUR.editReport;
  let sumToza={cnt:0,m3:0},sumDxsh={cnt:0,m3:0},sumObod={cnt:0,m3:0},sumSamo={cnt:0,m3:0},sumPol={cnt:0,m3:0},sumSum=0;
  let rows='';
  DB.districts.forEach((d,i)=>{
    const t=ft[d.id];
    const summa=d.active?t.poligonga.m3*T:0;
    if(d.active){
      sumToza.cnt+=t.toza.cnt;sumToza.m3+=t.toza.m3;
      sumDxsh.cnt+=t.dxsh.cnt;sumDxsh.m3+=t.dxsh.m3;
      sumObod.cnt+=t.obod.cnt;sumObod.m3+=t.obod.m3;
      sumSamo.cnt+=t.samo.cnt;sumSamo.m3+=t.samo.m3;
      sumPol.cnt+=t.poligonga.cnt;sumPol.m3+=t.poligonga.m3;
      sumSum+=summa;
    }
    const izohVal=(ed.main[d.id]&&ed.main[d.id].izoh)||'';
    const izohCell=em?`<td><input type="text" value="${esc(izohVal)}" onchange="setMainEdit('${d.id}',this.value)" style="width:100%;border:1px solid #c9c19a;padding:3px 5px;font:inherit"></td>`:`<td>${esc(izohVal)}</td>`;
    rows+=`<tr>
      ${i===0?`<td rowspan="${DB.districts.length}" style="font-weight:bold">${esc(DB.meta.region)}</td>`:''}
      <td class="lft">${esc(d.name)}</td>
      ${i===0?`<td rowspan="${DB.districts.length}">${CUR.date.split('-').reverse().join('.')}</td>`:''}
      ${d.active?`
      <td>${t.toza.cnt||0}</td><td>0</td><td>${t.toza.m3||0}</td>
      <td>${t.dxsh.cnt||0}</td><td>0</td><td>${t.dxsh.m3||0}</td>
      <td>${t.obod.cnt||0}</td><td>0</td><td>${t.obod.m3||0}</td>
      <td>${t.samo.cnt||0}</td><td>0</td><td>${t.samo.m3||0}</td>
      <td>${t.poligonga.cnt||0}</td><td>0</td><td>${t.poligonga.m3||0}</td>
      `:`<td colspan="15" class="stopped">Faoliyat to'xtatilgan</td>`}
      <td>${fmt(T)}</td><td>${d.active?fmt(summa):0}</td><td>0</td><td>${d.active?t.poligonga.m3:0}</td>${izohCell}
    </tr>`;
  });
  const adSel=$('annexDist');
  if(adSel){
    const keep=adSel.value||'all';
    adSel.innerHTML='<option value="all">Barcha tumanlar</option>'+DB.districts.filter(d=>d.active).map(d=>`<option value="${d.id}">${esc(d.name)}</option>`).join('');
    if([...adSel.options].some(o=>o.value===keep)) adSel.value=keep;
  }
  const annexDist=adSel?adSel.value:'all';
  const kamRows=compareDataAll().filter(r=>r.status!=='ok').filter(r=>annexDist==='all'||r.dist===annexDist);
  const umRep=unmappedGpsInfo(CUR.date);
  let annex='';
  if($('repKam').checked){
    annex=`<div class="rep-annex"><h4>Ilova: Daftar va GPS solishtiruvi bo'yicha aniqlangan tafovutlar${annexDist!=='all'?' — '+esc(distName(annexDist)):''} (${kamRows.length} ta)</h4>
    ${(function(){
      // "Son teng, lekin mashinalar boshqa" holatini tuman kesimida ochiq tushuntiruvchi banner
      const byD={}; kamRows.forEach(r=>{ (byD[r.dist]=byD[r.dist]||{j:r.distJ,g:r.distG,only:0}).only++; });
      const eqMismatch=Object.entries(byD).filter(([d,o])=>o.j===o.g && o.j>0);
      if(!eqMismatch.length) return '';
      return `<div class="hint" style="border:1px solid #c9c19a;background:#faf7ec;padding:8px 10px;border-radius:6px;margin-bottom:8px;color:#000">
        <b>📌 Muhim izoh:</b> quyidagi tumanlarda daftar va GPS <b>umumiy soni teng</b>, lekin bu <u>hammasi mos</u> degani EMAS — chunki ro'yxatdagi <b>mashinalar boshqa-boshqa</b>: bir qism mashina faqat daftarda, boshqasi faqat GPSda. Ular soni tasodifan teng chiqqan. Har bir mashina bo'yicha aniq sabab pastdagi «Izoh» ustunida:
        ${eqMismatch.map(([d,o])=>`<b>${esc(distName(d))}</b> (daftar ${o.j} = GPS ${o.g})`).join(', ')}.
      </div>`;
    })()}
    ${umRep.count?`<div class="hint" style="color:var(--bad);font-weight:600">⚠️ Diqqat: shu kunda ${umRep.count} ta GPS yozuvining geozonasi tumanga biriktirilmagan — GPS (qatnov)=0 ko'rsatilgan qatorlarning ba'zilari aslida shu sabab bo'lishi mumkin, ular GPS bo'limida tuzatilmaguncha ushbu ilovaga aniq xulosa sifatida tayanmang.</div>`:''}
    <table class="official"><tr><th>№</th><th>Tuman</th><th>Davlat raqami</th><th>Daftar (qatnov)</th><th>GPS (qatnov)</th><th>Farq</th><th>Aniqlangan sana</th><th>Izoh</th></tr>
    ${kamRows.length?kamRows.map((r,i)=>{
      const key=r.dist+'__'+i;
      const ov=ed.annex[key]||{};
      const plateVal=ov.plate!==undefined?ov.plate:r.plate;
      // ==== AQLLI IZOH: har bir tafovutning ANIQ sababini tushuntiradi ====
      // (foydalanuvchi savoli: "daftar 45, GPS 45 — nega farq bor?" — chunki SON teng bo'lsa ham
      //  MASHINALAR boshqa: bir qismi faqat daftarda, bir qismi faqat GPSda. Buni ochiq yozamiz.)
      function buildIzoh(){
        // Ассенизатор / poligon texnikasi — asosiy hisobotga kirmaydi, buni ochiq yozamiz
        const cat=(typeof vehCat==='function')?vehCat(r.plate):'chiqindi';
        if(cat==='assen') return `🚱 АССЕНИЗАТОР — suyuq chiqindi tashiydi. Asosiy «MA'LUMOT» hisobotiga KIRITILMAGAN (qatnov/m³ hisobiga qo'shilmaydi), faqat nazorat uchun shu ilovada ko'rsatilmoqda. Daftar ${r.jCnt}, GPS ${r.gCnt}.`;
        if(cat==='poligon') return `🚜 POLIGON TEXNIKASI (погрузчик/бульдозер/компактор) — chiqindi tashimaydi, qatnov deb hisoblanmaydi. Asosiy hisobotga kiritilmagan, faqat ma'lumot uchun.`;
        const sumEqual = r.distJ===r.distG;                 // tuman bo'yicha umumiy son teng bo'lsa
        const near = r.nearOther;                           // qarama-qarshi ro'yxatdagi 1-raqam farqli mashina
        if(r.status==='bad'){
          // GPSda bor, daftarda yo'q
          if(near) return `Bu mashina daftarga umuman yozilmagan. GPS geozonasi shuni ko'rsatgan. Daftarda unga o'xshash «${near}» bor — ehtimol daftarga xato raqam yozilgan (o'sha mashina), tekshirilsin.`;
          let base=`GPSda ${r.gCnt} marta kirgan, lekin daftarga yozilmagan — daftarga kiritilishi kerak.`;
          if(sumEqual) base+=` (Diqqat: bu tumanda daftar va GPS umumiy soni teng — ${r.distJ}=${r.distG}, ammo mashinalar boshqa: bu mashina faqat GPSda, o'rniga daftarda boshqa mashina yozilgan. Shuning uchun «son teng» bo'lsa ham tafovut bor.)`;
          if(r.rawSig>r.gCnt) base+=` GPS ${r.rawSig} ta xom signalni ${r.gCnt} taga birlashtirgan.`;
          return base;
        }else{
          // Daftarda bor, GPSda yo'q (warn)
          if(near) return `Daftarda bor, lekin GPS aynan shu raqamni ko'rmagan. GPSda unga o'xshash «${near}» bor — bu BOSHQA mashina yoki daftarga 1 raqam xato yozilgan bo'lishi mumkin, tekshirilsin.`;
          if(r.dupExtra>0) return `Daftarda ${r.dupExtra} ta bir xil qator takrorlangan (rasm ikki marta kiritilgani mumkin) — ortiqchasini o'chiring; GPSda bu mashina ${r.gCnt} marta.`;
          let base=`Daftarda ${r.jCnt} marta yozilgan, GPS bu qatnovni tasdiqlamadi (GPS ${r.gCnt}) — GPS uskunasi ishlamagan yoki daftarga ortiqcha/xato yozilgan bo'lishi mumkin.`;
          if(sumEqual) base+=` (Bu tumanda umumiy son teng — ${r.distJ}=${r.distG} — lekin mashinalar mos emas: bu mashina faqat daftarda, GPSda esa o'rniga boshqa mashina bor.)`;
          return base;
        }
      }
      const izohDefault=(r.gCnt===0&&umRep.count&&!r.nearOther)?"GPSda qayd etilmagan (geozona tumanga biriktirilmagan bo'lishi mumkin) — GPS bo'limida tekshiring":buildIzoh();
      const izohVal2=ov.izoh!==undefined?ov.izoh:izohDefault;
      const plateCell=em?`<td><input type="text" value="${esc(plateVal)}" onchange="setAnnexEdit('${key}','plate',this.value)" style="width:100px;border:1px solid #c9c19a;padding:3px 5px;font:inherit;text-align:center"></td>`:`<td>${esc(plateVal)}</td>`;
      const izohCell2=em?`<td><input type="text" value="${esc(izohVal2)}" onchange="setAnnexEdit('${key}','izoh',this.value)" style="width:100%;border:1px solid #c9c19a;padding:3px 5px;font:inherit"></td>`:`<td class="lft">${esc(izohVal2)}</td>`;
      return `<tr><td>${i+1}</td><td class="lft">${esc(distName(r.dist))}</td>${plateCell}<td>${r.jCnt}</td><td>${r.gCnt}</td><td><b>${r.jCnt-r.gCnt>0?'+':''}${r.jCnt-r.gCnt}</b></td><td>${CUR.date.split('-').reverse().join('.')}</td>${izohCell2}</tr>`;
    }).join('')
      :'<tr><td colspan="8">Tafovut aniqlanmadi — daftar va GPS ma\'lumotlari to\'liq mos.</td></tr>'}
    </table></div>`;
  }
  $('reportArea').innerHTML=`
    <div class="rep-head"><img src="${document.querySelector('.letterhead img').src}">
      <div class="rep-org">"Chiqindi poligonlarini boshqarish direksiyasi" davlat muassasasi<br>Andijon viloyat hududiy boshqarmasi</div></div>
    <div class="rep-title">${esc(DB.meta.region)}dagi qattiq maishiy chiqindi poligonlariga ${fmtDateUz(CUR.date)} kunida<br>tuzilgan shartnoma va olib kirilgan chiqindi miqdori bo'yicha<br>MA'LUMOT</div>
    <table class="official">
      <tr>
        <th rowspan="3">Hudud nomi</th><th rowspan="3">Poligon joylashgan tuman nomi</th><th rowspan="3">Sana</th>
        <th rowspan="2" colspan="3">"Toza hudud" DUK tomonidan</th>
        <th colspan="9">Shundan,</th>
        <th rowspan="2" colspan="3">Poligonga olib kirilgan chiqindi miqdori</th>
        <th rowspan="2" colspan="4">Shartnoma bo'yicha tarif</th>
        <th rowspan="3">Izoh</th>
      </tr>
      <tr>
        <th colspan="3">DXSH, klaster va xususiy chiqindi yig'uvchilar tomonidan</th>
        <th colspan="3">Obodonlashtirish boshqarmalaridan</th>
        <th colspan="3">O'z chiqindisini tashuvchilar tomonidan (самовывоз)</th>
      </tr>
      <tr>
        <th>qatnov soni</th><th>tn</th><th>m³</th>
        <th>qatnov soni</th><th>tn</th><th>m³</th>
        <th>qatnov soni</th><th>tn</th><th>m³</th>
        <th>qatnov soni</th><th>tn</th><th>m³</th>
        <th>qatnov soni</th><th>tn</th><th>m³</th>
        <th>narxi</th><th>summasi (JAMI)</th><th>tn</th><th>m³</th>
      </tr>
      ${rows}
      <tr class="total"><td colspan="3">Jami</td>
        <td>${sumToza.cnt}</td><td>0</td><td>${fmt(sumToza.m3)}</td>
        <td>${sumDxsh.cnt}</td><td>0</td><td>${fmt(sumDxsh.m3)}</td>
        <td>${sumObod.cnt}</td><td>0</td><td>${fmt(sumObod.m3)}</td>
        <td>${sumSamo.cnt}</td><td>0</td><td>${fmt(sumSamo.m3)}</td>
        <td>${sumPol.cnt}</td><td>0</td><td>${fmt(sumPol.m3)}</td>
        <td></td><td>${fmt(sumSum)}</td><td>0</td><td>${fmt(sumPol.m3)}</td><td></td></tr>
    </table>
    ${annex}
    <div class="rep-sign"><span>Poligonlar bo'yicha texnik</span><span>${window.__qrMid||'_______________'}</span><span>R.Boynazarov</span></div>`;
}
function compareDataAll(){const keep=CUR.sDist;CUR.sDist='all';const r=compareData();CUR.sDist=keep;return r;}
function unmappedGpsInfo(date){
  // Shu kundagi GPS xom yozuvlaridan qaysilarining "Геозона"si hech bir tumanga mos kelmayapti —
  // aynan shular tufayli "Solishtirish"da GPS (qatnov)=0 chiqib, aslida bo'lgan qatnov "daftarga
  // yozilmagan/GPSda yo'q" deb noto'g'ri ko'rinishi mumkin. Bu yerdan aniqlab, foydalanuvchini
  // GPS bo'limidagi «Biriktirilmagan geozonalar» ro'yxatiga yo'naltiramiz.
  const raw=DB.gps[date]||[];
  let count=0; const set=new Set();
  raw.forEach(r=>{ if(!distForGeo(r.geozone)){ count++; if(r.geozone) set.add(r.geozone); } });
  return {count, geos:[...set]};
}

/* ==================== MASHINALAR ==================== */
function vehStats(){ // tanlangan kun bo'yicha: plate-key -> {j, g, dists:{distId:cnt}}
  const st={};
  const __vg=vgKeyer(Object.values(jDay()).flat().map(r=>r&&r.plate).concat(mergedGpsForDay(CUR.date).map(r=>r.plate)).concat(Object.keys(DB.vehicles||{})));
  Object.defineProperty(st,'__vg',{value:__vg,enumerable:false});
  const get=k=>st[k]=st[k]||{j:0,g:0,dists:{}};
  Object.entries(jDay()).forEach(([dist,list])=>list.forEach(r=>{
    const o=get(__vg(r.plate)); o.j++; o.dists[dist]=(o.dists[dist]||0)+1;
  }));
  mergedGpsForDay(CUR.date).forEach(r=>{
    const o=get(__vg(r.plate)); o.g++;
    const d=distForGeo(r.geozone); if(d) o.dists[d]=Math.max(o.dists[d]||0, (o.dists[d]||0)); // gps district ko'rsatish uchun
    if(d && !o.dists[d]) o.dists[d]=0;
    if(d) o.gd=o.gd||{}, o.gd[d]=(o.gd[d]||0)+1;
  });
  return st;
}
function renderVeh(){
  renderVehAddDistSelect();
  const st=vehStats();
  const plates=Object.keys(DB.vehicles).sort((a,b)=>{
    const A=st[st.__vg(a)],B=st[st.__vg(b)];
    return ((B?B.j+B.g:0)-(A?A.j+A.g:0))||a.localeCompare(b);
  });
  // TEZLIK: avval faqat eng faol 80 ta mashina chiziladi (qolgani «Yana» tugmasi bilan); tuman tanlovi bosilganda to'ldiriladi.
  if(!window.__vehLimit) window.__vehLimit=80;
  const LIM=window.__vehLimit;
  const dname={}; DB.districts.forEach(d=>{dname[d.id]=d.name;});
  let h=`<tr><th>№</th><th>Davlat raqami</th><th>Haydovchi F.I.Sh.</th><th style="width:90px">Standart m³</th><th style="width:150px">📌 Biriktirilgan tuman</th><th style="width:170px">🏢 DXSH</th>
 <th class="num">📓 Daftar (${CUR.date})</th><th class="num">🛰 GPS</th><th>Qaysi tumanlarga kirgan</th><th></th></tr>`;
  plates.slice(0,LIM).forEach((p,i)=>{
    const v=DB.vehicles[p], o=st[st.__vg(p)];
    let dtxt='<span style="color:var(--pm-t1,#999)">—</span>';
    if(o){
      const parts=[];
      const all=new Set([...Object.keys(o.dists||{}),...Object.keys(o.gd||{})]);
      all.forEach(d=>{
        const jc=(o.dists&&o.dists[d])||0, gc=(o.gd&&o.gd[d])||0;
        parts.push(`<span class="stat ${jc===gc?'s-ok':(jc>gc?'s-warn':'s-bad')}" title="daftar ${jc} / GPS ${gc}">${esc(distName(d))} · ${Math.max(jc,gc)}</span>`);
      });
      if(parts.length) dtxt=parts.join(' ');
    }
    const hd=v.homeDist||'';
    h+=`<tr><td class="num">${i+1}</td>
 <td><b>${esc(p)}</b></td>
 <td><input value="${esc(v.driver)}" onchange="DB.vehicles['${esc(p)}'].driver=this.value;dirty()"></td>
 <td><input type="number" value="${esc(v.m3)}" onchange="DB.vehicles['${esc(p)}'].m3=+this.value||7;dirty()"></td>
 <td><select onfocus="__lzSel(this)" onmousedown="__lzSel(this)" onchange="setVehHome('${esc(p)}',this.value)"><option value="${esc(hd)}" selected>${hd?esc(dname[hd]||hd):'— biriktirilmagan —'}</option></select></td>
 <td>${esc(mchjLabel(p))}</td>
 <td class="num"><b>${o?o.j:0}</b></td><td class="num"><b>${o?o.g:0}</b></td>
 <td>${dtxt}</td>
 <td><button class="btn danger sm" onclick="delVehicle('${esc(p)}')">✕</button></td></tr>`;
  });
  if(plates.length>LIM) h+=`<tr class="pg-more-v"><td colspan="10" style="text-align:center;padding:12px">Ko'rsatilmoqda ${LIM} / ${plates.length} &nbsp; <button class="btn sm" type="button" onclick="__vehMore(100)">⬇ Yana 100 ta</button> <button class="btn sm ghost" type="button" onclick="__vehMore(100000)">Hammasini ko'rsatish</button></td></tr>`;
  if(!plates.length)h+='<tr><td colspan="10" style="text-align:center;color:var(--pm-t1,#888);padding:18px">Ro\'yxat bo\'sh — GPS faylni yuklang, ro\'yxat o\'zi to\'ladi</td></tr>';
  $('vehTbl').innerHTML=h;
}
function __vehMore(n){ window.__vehLimit=(window.__vehLimit||80)+n; renderVeh(); }
function __lzSel(s){
  if(s.__f) return; s.__f=1; const cur=s.value;
  s.innerHTML='<option value="">— biriktirilmagan —</option>'+DB.districts.map(d=>`<option value="${d.id}"${cur===d.id?' selected':''}>${esc(d.name)}</option>`).join('');
  s.value=cur;
}
/* ==================== MASHINA QO'SHISH — TUMAN BO'YICHA QIDIRUV ====================
 * ENG MUHIM QOIDA: TUMAN TANLANADI -> 3 TA RAQAM (yoki to'liq raqam) KIRITILADI ->
 * FAQAT SHU TUMANGA TEGISHLI MASHINA TOPILADI. Boshqa tumanlardagi bir xil 3 raqamli
 * mashinalar HECH QACHON bu yerda aralashmaydi (vehSearchInDistrict shuni kafolatlaydi).
 */
let _vehAddResolved=null;   // registrydan avtomatik topilgan/tanlangan yozuv
let _vehAddCandidates=null; // bir tumanda bir nechta mos mashina topilganda ro'yxat
function vehDistOptionsHTML(selected){
  return '<option value="">— Tuman tanlang —</option>'+
    DB.districts.map(d=>`<option value="${d.id}"${selected===d.id?' selected':''}>${esc(d.name)}</option>`).join('');
}
function renderVehAddDistSelect(){
  const sel=$('nVehDist'); if(!sel) return;
  const cur=sel.value;
  sel.innerHTML=vehDistOptionsHTML(cur);
  sel.value=cur; // agar hali ham mavjud bo'lsa, tanlov saqlanadi
}
function vehAddPreviewHTML(row,homeDistOverride){
  const [plate,distId,m3,cat,tur,rusum]=row;
  return `✅ Topildi: <b>${esc(plate)}</b> · ${esc(distName(homeDistOverride||distId))} · `+
    `${m3||7} m³ · ${esc(vehCatLabel(cat||'chiqindi'))}${tur?(' · '+esc(tur)):''}${rusum?(' · '+esc(rusum)):''}`;
}
function onVehAddInputChange(){
  const distId=$('nVehDist').value;
  const pInput=$('nPlate');
  const prevEl=$('nVehPreview'), candEl=$('nVehCandidates');
  _vehAddResolved=null; _vehAddCandidates=null;
  pInput.disabled=!distId;
  if(!distId){
    prevEl.style.display='none'; candEl.style.display='none';
    $('nM3').value=7; $('nM3').readOnly=true;
    return;
  }
  const raw=pInput.value.trim();
  if(!raw){
    prevEl.style.display='none'; candEl.style.display='none';
    $('nM3').value=7; $('nM3').readOnly=true;
    return;
  }
  const res=vehSearchInDistrict(distId,raw);
  if(res.type==='exact'){
    _vehAddResolved=res.row;
    prevEl.style.display='block'; prevEl.className='msg info show';
    prevEl.innerHTML=vehAddPreviewHTML(res.row);
    candEl.style.display='none';
    $('nM3').value=res.row[2]||7; $('nM3').readOnly=true;
  }else if(res.type==='multiple'){
    _vehAddCandidates=res.rows;
    prevEl.style.display='block'; prevEl.className='msg info show';
    prevEl.innerHTML=`⚠️ ${esc(distName(distId))} tumanida <b>${res.rows.length} ta</b> mos mashina topildi — birini tanlang:`;
    candEl.style.display='block';
    candEl.innerHTML=res.rows.map((r,i)=>
      `<button type="button" class="btn ghost sm" style="margin:2px" onclick="pickVehCandidate(${i})">${esc(r[0])} — ${r[2]||7} m³</button>`
    ).join('');
    $('nM3').value=7; $('nM3').readOnly=true;
  }else{
    prevEl.style.display='block'; prevEl.className='msg show err';
    prevEl.innerHTML=`❔ ${esc(distName(distId))} tumanida bunday raqam rasmiy reestrda topilmadi — davlat raqamini TO'LIQ kiritsangiz ("60 xxx XXX"), shu holicha qo'shiladi.`;
    candEl.style.display='none';
    $('nM3').readOnly=false;
  }
}
function pickVehCandidate(i){
  if(!_vehAddCandidates||!_vehAddCandidates[i]) return;
  _vehAddResolved=_vehAddCandidates[i];
  _vehAddCandidates=null;
  const distId=$('nVehDist').value;
  $('nVehPreview').className='msg info show';
  $('nVehPreview').innerHTML=vehAddPreviewHTML(_vehAddResolved,distId);
  $('nVehCandidates').style.display='none';
  $('nM3').value=_vehAddResolved[2]||7; $('nM3').readOnly=true;
}
function resetVehAddForm(){
  $('nVehDist').value=''; $('nPlate').value=''; $('nDriver').value='';
  $('nM3').value=7; $('nM3').readOnly=true;
  $('nPlate').disabled=true;
  $('nVehPreview').style.display='none'; $('nVehCandidates').style.display='none';
  _vehAddResolved=null; _vehAddCandidates=null;
}
function addVehicle(){
  const distId=$('nVehDist').value;
  if(!distId){ toast('topMsg','⚠️ Avval tumanni tanlang','err'); return; }
  const raw=$('nPlate').value.trim();
  if(!raw){ toast('topMsg','⚠️ Davlat raqamini kiriting','err'); return; }
  if(_vehAddCandidates&&_vehAddCandidates.length){
    toast('topMsg','⚠️ Bir nechta mashina topildi — ro\'yxatdan birini tanlang','err'); return;
  }
  // MASHINA IDENTIFIKATORI: TUMAN + TO'LIQ DAVLAT RAQAMI. To'liq davlat raqamlari
  // (harfli, masalan "60 568 TAA") mamlakat bo'yicha o'zi unikal bo'lgani uchun, bu yerda
  // asosiy kalit sifatida to'liq raqamning o'zi ishlatiladi, lekin har doim TANLANGAN
  // TUMAN doirasida topilgan/tasdiqlangan yozuv orqali aniqlanadi — hech qachon boshqa
  // tumandagi bir xil 3 raqamli mashina bilan aralashmaydi.
  let finalPlate, m3, cat='chiqindi', tur='', rusum='';
  if(_vehAddResolved){
    finalPlate=_vehAddResolved[0]; m3=+_vehAddResolved[2]||7; cat=_vehAddResolved[3]||'chiqindi';
    tur=_vehAddResolved[4]||''; rusum=_vehAddResolved[5]||'';
  }else{
    // Reestrda topilmadi — foydalanuvchi to'liq raqamni o'zi kiritgan bo'lishi kerak.
    if(!/[A-Za-zА-Яа-яЁё]/.test(raw)){
      toast('topMsg','⚠️ Bu raqam '+distName(distId)+' tumanida reestrda topilmadi. Davlat raqamini TO\'LIQ kiriting (masalan "60 568 TAA")','err');
      return;
    }
    finalPlate=(extractPlate(raw)||raw).toUpperCase();
    m3=+$('nM3').value||7;
  }
  // DUPLIKAT TEKSHIRUVI: TUMAN + TO'LIQ DAVLAT RAQAMI bo'yicha. To'liq davlat raqamlari
  // mamlakat bo'yicha unikal bo'lgani uchun, xuddi shu raqam allaqachon (istalgan tumanda)
  // qo'shilgan bo'lsa — bu haqiqatda AYNAN O'SHA mashina, shuning uchun duplikat deb bloklanadi.
  const dupKey=Object.keys(DB.vehicles).find(k=>normPlate(k)===normPlate(finalPlate));
  if(dupKey){
    const existDist=DB.vehicles[dupKey].homeDist||distId;
    toast('topMsg',`⚠️ Ushbu mashina ${distName(existDist)} tumanida allaqachon mavjud.`,'err');
    return;
  }
  snap("mashina qo'shish");
  DB.vehicles[finalPlate]={driver:$('nDriver').value.trim(),m3:m3,homeDist:distId,cat:cat,tur:tur,rusum:rusum};
  resetVehAddForm();
  dirty();renderAll();
}
function delVehicle(p){snap("mashinani o'chirish");if(confirm(p+' ro\'yxatdan o\'chirilsinmi?')){delete DB.vehicles[p];dirty();renderAll();}}
function setVehHome(p,distId){
  snap('biriktirilgan tuman');
  const key=Object.keys(DB.vehicles).find(k=>k===p) || vehKeyOf(p);
  if(!key) return;
  if(distId) DB.vehicles[key].homeDist=distId; else delete DB.vehicles[key].homeDist;
  dirty(); renderCross();
}

/* ==================== ASOSIY VOSITALAR REESTRI (rasmiy to'liq ro'yxat) ==================== */
// "Yuksak Orzu Baraka" MCHJ Shahrixon tumaniga qarashli texnikalar ro'yxati (yuklangan rasmdan)
/* ===== VILOYAT TEXNIKA REESTRI (rasmiy ro'yxat, 332 ta) =====
 * Format: [davlat raqami, tuman ID, m³, toifa, tur, rusum]
 * toifa: 'chiqindi' = chiqindi tashuvchi (hisobga OLINADI)
 *        'assen'    = ассенизатор (hisobotdan CHIQARILADI, faqat izoh bilan ko'rsatiladi)
 *        'poligon'  = poligon texnikasi: погрузчик/бульдозер/компактор (qatnov EMAS)
 */

// TUZATISH: quyidagi mashinalar rasmiy viloyat reestrida YO'Q — ular faqat GPS tarixida
// uchraydi (geozona nomi bo'yicha tumani aniq). Ilgari GPS ma'lumoti yuklanmagan kunda
// bunday mashina dastur uchun UMUMAN mavjud emas edi: masalan Бўстон daftariga "337"
// yozilsa, yagona nomzod "60 337 TAA" (Шаҳрихон) bo'lib qolib, tanlov so'ralmasdan
// to'g'ridan-to'g'ri o'shanga yozilib ketardi. Endi bular doimiy ro'yxatda turadi —
// GPS yuklangan-yuklanmaganidan qat'i nazar nomzodlikka kiradi va tanlov ko'rsatiladi.
let GPS_QOSHIMCHA_REESTR=[];
let VILOYAT_REESTR=[];
/*REESTR2026-START*/
let REESTR_MCHJ={};
const REESTR_VER='2026-09-01.3';
function reestrLinkDxsh(){
  let n=0; if(!DB.mchj) return 0;
  const byId={}; DB.mchj.forEach(m=>{byId[m.id]=m;});
  VILOYAT_REESTR.forEach(([plate])=>{
    const tgt=byId[REESTR_MCHJ[plate]]; if(!tgt) return;
    const np=normPlateStrict(plate); if(!np) return;
    DB.mchj.forEach(m=>{ if(m===tgt||!Array.isArray(m.plates)) return; const k=m.plates.findIndex(q=>normPlateStrict(q)===np); if(k>=0){ m.plates.splice(k,1); n++; } });
    tgt.plates=tgt.plates||[];
    if(!tgt.plates.some(q=>normPlateStrict(q)===np)){ tgt.plates.push(plate); n++; }
  });
  if(n){ try{__mchjIndex=null;}catch(e){} }
  return n;
}
/*DEDUPE-START*/
// Bir mashina bazada ikki xil yozilgan bo'lishi mumkin («60 429 JBA» va «429 JBA»): bitta qilib birlashtiriladi.
function vehDedupe(){
  const FULL=/^\d{2}\s?\d{3}\s?[A-Za-zА-Яа-я]{2,3}$/, g={};
  Object.keys(DB.vehicles||{}).forEach(k=>{ const L=plateLetters(k), c=ckey(k); if(!L||!c) return; (g[c+'|'+L]=g[c+'|'+L]||[]).push(k); });
  let merged=0;
  Object.values(g).forEach(arr=>{
    if(arr.length<2) return;
    const fulls=arr.filter(k=>FULL.test(k.trim()));
    let primary;
    if(fulls.length===1) primary=fulls[0];
    else if(fulls.length===0) primary=arr.find(k=>DB.vehicles[k].tur)||arr[0];
    else { const by={}; fulls.forEach(k=>{ by[normPlate(k)]=1; }); if(Object.keys(by).length>1) return; primary=fulls[0]; }
    arr.forEach(k=>{
      if(k===primary) return; const o=DB.vehicles[k], q=DB.vehicles[primary];
      if(!q.driver&&o.driver) q.driver=o.driver;
      if(!q.homeDist&&o.homeDist) q.homeDist=o.homeDist;
      if(!q.tur&&o.tur){ q.tur=o.tur; q.rusum=o.rusum; q.cat=o.cat; }
      if(!(+q.m3)&&+o.m3) q.m3=o.m3;
      delete DB.vehicles[k]; merged++;
    });
  });
  return merged;
}
/*DEDUPE-END*/
// Yangi texnika ro'yxatini (01.09.2026 holati) bazaga qo'llaydi: tuman, DXSH, m³, turi, rusumi.
function reestrApplyAll(){
  const dd=vehDedupe();
  const r=applyViloyatReestr();
  // poligon texnikasining (buldozer, pogruzchik, ekskavator) m³ si yo'q
  VILOYAT_REESTR.forEach(([plate,dist,m3,cat])=>{ if(cat!=='poligon') return; const np=normPlateStrict(plate); const k=Object.keys(DB.vehicles).find(x=>normPlateStrict(x)===np); if(k) DB.vehicles[k].m3=0; });
  const fx=fixShortPlates(); const dx=reestrLinkDxsh();
  DB.meta=DB.meta||{}; DB.meta.regKeys=VILOYAT_REESTR.map(function(x){return ckey(x[0])+'|'+(plateLetters(x[0])||'');}); DB.meta.reestrVer=REESTR_VER;
  try{ window.__dbRev=(window.__dbRev||0)+1; }catch(e){}
  return {added:r.added,updated:r.updated,total:r.total,dxsh:dx,short:fx,birlashtirildi:dd};
}
/*REESTR2026-END*/


// ==================== TUMAN BO'YICHA MASHINA INDEKSI ====================
// MUHIM TUZATISH: 3 xonali davlat raqami GLOBAL UNIQUE EMAS — bir xil 3 raqam
// bir nechta tumanda uchrashi mumkin (masalan 568 — Shahrixon, Jalaquduq,
// Baliqchi va h.k.da alohida-alohida haqiqiy mashinalar). Shuning uchun mashina
// identifikatori har doim TUMAN + TO'LIQ DAVLAT RAQAMI bo'lishi kerak, va qidiruv
// FAQAT tanlangan tuman doirasida olib borilishi kerak — hech qachon barcha
// tumanlar bo'yicha global qidirilmasin.
// Tezlik uchun: VILOYAT_REESTR sahifa yuklanganda BIR MARTA indekslanadi
// (vehIndex[distId].byShort[3xonali] va vehIndex[distId].byFull[to'liqRaqam]),
// shundan keyin har bir qidiruv massivni qayta-qayta filter qilmaydi.
let _vehIdxCache=null;
function vehIndex(){
  if(_vehIdxCache) return _vehIdxCache;
  const idx={};
  VILOYAT_REESTR.forEach(row=>{
    const distId=row[1]||'';
    if(!idx[distId]) idx[distId]={byShort:{},byFull:{}};
    const full=normPlate(row[0]);
    const s3=ser3(row[0]);
    idx[distId].byFull[full]=row;
    (idx[distId].byShort[s3]=idx[distId].byShort[s3]||[]).push(row);
  });
  _vehIdxCache=idx;
  return idx;
}
// VILOYAT_REESTR statik massiv, lekin ehtiyot uchun (masalan xlsx import orqali
// yangilansa) indeksni qayta qurish imkonini qoldiramiz.
function invalidateVehIndex(){ _vehIdxCache=null; }
// Tanlangan TUMAN doirasida qidiradi. Qabul qiladi: "568", "0568", "60 568 TAA",
// "60-568-TAA", "60568TAA" — barchasi bir xil natijaga olib keladi. Natija:
// {type:'none'} | {type:'exact',row} | {type:'multiple',rows:[...]}
// Boshqa tumanlardagi bir xil 3 raqamli mashinalar HECH QACHON bu natijaga
// aralashmaydi, chunki qidiruv idx[distId] ICHIDA, boshqa tumanlarga tegmasdan olib boriladi.
function vehSearchInDistrict(distId, rawInput){
  if(!distId) return {type:'none'};
  const idx=vehIndex()[distId];
  if(!idx) return {type:'none'};
  const norm=normPlate(rawInput);
  if(!norm) return {type:'none'};
  // 1) TO'LIQ raqam ANIQ mos kelsa (masalan "60568TAA") — eng ishonchli natija.
  if(idx.byFull[norm]) return {type:'exact', row:idx.byFull[norm]};
  // 1b) Viloyat kodisiz to'liq shakl kiritilgan bo'lishi mumkin ("568TAA") —
  // shu tumandagi to'liq raqamning OXIRI mos kelsa, aniq deb hisoblaymiz.
  if(norm.length>=5){
    for(const full in idx.byFull){ if(full.endsWith(norm)) return {type:'exact', row:idx.byFull[full]}; }
  }
  // 2) Qisqa 3 xonali raqam (harfli yoki harfsiz) — FAQAT shu tuman ichida qidiriladi.
  const digits=(norm.match(/\d+/g)||[]).join('');
  const letters=(norm.match(/[A-Z]{2,3}$/)||[''])[0];
  const s3=digits.length>=3?digits.slice(-3):digits;
  if(!s3) return {type:'none'};
  let cands=idx.byShort[s3]||[];
  if(letters) cands=cands.filter(r=>plateLetters(r[0])===letters);
  if(cands.length===1) return {type:'exact', row:cands[0]};
  if(cands.length>1) return {type:'multiple', rows:cands};
  return {type:'none'};
}
// Rasmiy reestr dastur ichida mavjud: foydalanuvchi alohida tugma bosmasdan ham
// qisqa raqam (masalan 964) orqali to'liq raqam va m³ ni topa oladi.
function lookupVehicleRegistry(input){
  const raw=String(input||'').trim();
  if(!raw) return null;
  const k=ckey(raw), s=ser3(raw);

  // Dasturdagi saqlangan mashinalar ro'yxati birinchi o'rinda.
  const dbMatches=Object.keys(DB.vehicles||{}).filter(p=>ckey(p)===k || ser3(p)===s);
  const exact=dbMatches.find(p=>normPlate(p)===normPlate(raw));
  if(exact){
    const v=DB.vehicles[exact]||{};
    return {
      plate:exact,
      homeDist:v.homeDist||'',
      m3:Number(v.m3)||7,
      cat:v.cat||'chiqindi',
      tur:v.tur||'',
      rusum:v.rusum||''
    };
  }
  if(plateLetters(raw)){ const sl=dbMatches.filter(p=>ckey(p)===k&&plateLetters(p)===plateLetters(raw)); if(sl.length===1){ const v=DB.vehicles[sl[0]]||{}; return {plate:sl[0],homeDist:v.homeDist||'',m3:Number(v.m3)||7,cat:v.cat||'chiqindi',tur:v.tur||'',rusum:v.rusum||''}; } }
  const full=dbMatches.filter(p=>/[A-Za-zА-Яа-яЁё]/.test(p));
  if(!/[A-Za-zА-Яа-яЁё]/.test(raw) && full.length===1){
    const p=full[0], v=DB.vehicles[p]||{};
    return {
      plate:p,
      homeDist:v.homeDist||'',
      m3:Number(v.m3)||7,
      cat:v.cat||'chiqindi',
      tur:v.tur||'',
      rusum:v.rusum||''
    };
  }

  // DBda yagona mos to'liq raqam bo'lmasa, rasmiy viloyat reestriga o'tamiz.
  if(typeof VILOYAT_REESTR!=='undefined'){
    const exactReg=VILOYAT_REESTR.find(x=>normPlate(x[0])===normPlate(raw));
    if(exactReg) return {plate:exactReg[0],homeDist:exactReg[1],m3:+exactReg[2]||7,cat:exactReg[3]||'chiqindi',tur:exactReg[4]||'',rusum:exactReg[5]||''};

    const regMatches=VILOYAT_REESTR.filter(x=>ckey(x[0])===k || ser3(x[0])===s);
    if(!/[A-Za-zА-Яа-яЁё]/.test(raw)){
      const fullReg=regMatches.filter(x=>/[A-Za-zА-Яа-яЁё]/.test(String(x[0]||'')));
      if(fullReg.length===1){
        const r=fullReg[0];
        return {plate:r[0],homeDist:r[1],m3:+r[2]||7,cat:r[3]||'chiqindi',tur:r[4]||'',rusum:r[5]||''};
      }
    }
    if(plateLetters(raw)){ const rl=regMatches.filter(x=>{ const l=plateLetters(x[0]); return ckey(x[0])===k && (!l||l===plateLetters(raw)); }); if(rl.length===1){ const r=rl[0]; return {plate:r[0],homeDist:r[1],m3:+r[2]||7,cat:r[3]||'chiqindi',tur:r[4]||'',rusum:r[5]||''}; } return null; }
    if(regMatches.length===1){
      const r=regMatches[0];
      return {plate:r[0],homeDist:r[1],m3:+r[2]||7,cat:r[3]||'chiqindi',tur:r[4]||'',rusum:r[5]||''};
    }
  }
  return null;
}
/* Mashinaning toifasini reestrdan aniqlaydi. Topilmasa 'chiqindi' deb hisoblaydi. */
function vehCat(plate){
  const k=ckey(plate);
  if(!k) return 'chiqindi';
  // TUZATISH: bir xil raqamli, lekin HARFLARI BOSHQA mashinalar (masalan "60 394 EBA" —
  // ассенизатор, "60 394 JBA" — chiqindi tashuvchisi) bo'lsa, ilgari faqat OXIRGI 3 RAQAM
  // (ckey) bo'yicha qidirilib, MASSIVDAGI BIRINCHI mos yozuvning toifasi olinardi. Bu haqiqiy
  // chiqindi mashinasini ассенизатор/poligon texnikasi deb noto'g'ri belgilab, HISOBOTDAN
  // BEXOSDAN CHIQARIB TASHLASHI mumkin edi. Endi avval TO'LIQ raqam bo'yicha ANIQ moslikni
  // izlaymiz.
  const exact=VILOYAT_REESTR.find(r=>normPlate(r[0])===normPlate(plate));
  if(exact) return exact[3];
  const matches=VILOYAT_REESTR.filter(r=>ckey(r[0])===k);
  if(matches.length===1) return matches[0][3];
  if(matches.length>1){
    // Bir nechta bir xil raqamli nomzod bor — aniq bo'lmaganda "ассенизатор/poligon" deb
    // NOTO'G'RI taxmin qilib hisobotdan chiqarib tashlamaymiz; agar ular orasida chiqindi
    // tashuvchisi bo'lsa, "chiqindi" (hisobotga KIRADIGAN) deb hisoblaymiz — xavfsizroq tomon.
    if(matches.some(r=>r[3]==='chiqindi')) return 'chiqindi';
  }
  const vExact=Object.keys(DB.vehicles).find(x=>normPlate(x)===normPlate(plate));
  const v=vExact||Object.keys(DB.vehicles).find(x=>ckey(x)===k);
  if(v && DB.vehicles[v].cat) return DB.vehicles[v].cat;
  return 'chiqindi';
}
function vehCatLabel(c){
  return c==='assen' ? '🚱 Ассенизатор' : (c==='poligon' ? '🚜 Poligon texnikasi' : '🚛 Chiqindi tashuvchi');
}
/* Hisobotga (MA'LUMOT jadvali) kiradimi? Ассенизатор va poligon texnikasi KIRMAYDI. */
function vehCounts(plate){ return vehCat(plate)==='chiqindi'; }

/* Reestrni DB.vehicles ga singdiradi: tuman (homeDist), m³, toifa (cat). */
function applyViloyatReestr(){
  let added=0, updated=0, assen=0, poligon=0;
  VILOYAT_REESTR.forEach(([plate,dist,m3,cat,tur,rusum])=>{
    // «60 CA 176» kabi harfi O'RTADA turgan poligon texnikasi raqamlari ckey bilan
    // chalkashmasligi uchun ular ANIQ raqam bo'yicha (aynan mos) qidiriladi.
    const midLetter=/^\d{2}\s*[A-Za-zА-Яа-я]{1,2}\s*\d{2,4}$/.test(plate.trim());
    // TUZATISH: "60 337 TAA" (Шаҳрихон) va "01 337 FNA" (Бўстон) kabi ikkita MUTLAQO BOSHQA
    // mashina — turli viloyat kodi VA turli harflar — oxirgi 3 raqami ("337") bir xil bo'lgani
    // uchun avval bir xil deb hisoblanardi. Natijada Бўстон reestridagi "01 337 FNA" import
    // qilinganda, dasturda allaqachon mavjud "60 337 TAA" (Шаҳрихон mashinasi) topilib, uning
    // homeDist'i "Бўстон"ga NOTO'G'RI almashtirilib yuborilardi. Endi: agar ikkala raqamda ham
    // harflar bo'lsa, ular ustama (plateLetters) BIR XIL bo'lgandagina bir xil mashina deb
    // hisoblanadi — aks holda alohida mashina sifatida qo'shiladi.
    const ckeyMatch=k=>{
      if(ckey(k)!==ckey(plate)) return false;
      const kl=plateLetters(k), pl=plateLetters(plate);
      if(kl && pl && kl!==pl) return false; // ikkalasida ham harf bor-u, mos kelmasa — boshqa mashina
      return true;
    };
    const key = midLetter
      ? Object.keys(DB.vehicles).find(k=>k.replace(/\s+/g,'').toUpperCase()===plate.replace(/\s+/g,'').toUpperCase())
      : Object.keys(DB.vehicles).find(ckeyMatch);
    if(key){
      const o=DB.vehicles[key];
      if(!midLetter && !/[A-Za-z]/.test(key) && /[A-Za-z]/.test(plate)){ DB.vehicles[plate]=o; delete DB.vehicles[key]; }
      const t=midLetter?key:(Object.keys(DB.vehicles).find(ckeyMatch)||key);
      DB.vehicles[t].homeDist=dist||DB.vehicles[t].homeDist;
      if(m3) DB.vehicles[t].m3=m3;
      DB.vehicles[t].cat=cat; DB.vehicles[t].tur=tur; DB.vehicles[t].rusum=rusum;
      updated++;
    }else{
      DB.vehicles[plate]={driver:'',m3:m3||7,homeDist:dist||'',cat:cat,tur:tur,rusum:rusum};
      added++;
    }
    if(cat==='assen') assen++; if(cat==='poligon') poligon++;
    const inMaster = midLetter
      ? DB.masterList.some(x=>x.plate.replace(/\s+/g,'').toUpperCase()===plate.replace(/\s+/g,'').toUpperCase())
      : DB.masterList.some(x=>ckeyMatch(x.plate));
    if(!inMaster) DB.masterList.push({name:(tur+' '+rusum).trim(),plate:plate,m3:m3||7});
  });
  return {added,updated,assen,poligon,total:VILOYAT_REESTR.length};
}

/* ==================== GEOZONA BO'YICHA SVERTKA (yangi) ====================
 * Maqsad: xodim daftarga yozgan qatnovni GPS GEOZONASI bilan solishtirib, mashina
 * ASLIDA qaysi tumanga kirganini aniqlaydi va daftardagi tumanni to'g'rilaydi.
 * GPS — asosiy ishonchli manba: geozona qaysi tumanni ko'rsatsa, o'sha haqiqat.
 *
 * Uch xil holat aniqlanadi:
 *   1) MOS         — daftardagi tuman GPS geozonasiga mos (tegilmaydi);
 *   2) TUMAN XATO  — daftarda boshqa tuman, GPS boshqasini ko'rsatgan -> to'g'rilanadi;
 *   3) GPSDA YO'Q  — GPS bu mashinani ko'rmagan (tegilmaydi, faqat hisobotda ko'rinadi).
 * Ассенизатор va poligon texnikasi ko'chirilmaydi (ular hisobga kirmaydi).
 */
function geoReconcile(date, apply){
  const merged=mergedGpsForDay(date);
  const journal=DB.journal[date]||{};
  // GPS: mashina -> [{dist, tin, tinMin, geo}]
  const __vg=vgKeyer(merged.map(r=>r&&r.plate).concat(Object.values(journal).flat().map(r=>r&&r.plate)));
  const gmap={};
  merged.forEach(r=>{
    const k=__vg(r.plate); if(!k) return;
    const d=distForGeo(r.geozone); if(!d) return;
    (gmap[k]=gmap[k]||[]).push({dist:d, tin:r.tin, tinMin:toMin(r.tin), geo:r.geozone||''});
  });
  const moved=[], okRows=[], noGps=[], skipped=[];
  Object.entries(journal).forEach(([distId,list])=>{
    (list||[]).forEach(r=>{
      const k=__vg(r.plate); if(!k) return;
      const cat=vehCat(r.plate);
      const info={plate:(k.slice(-2)==='|?'?r.plate:bestPlateDisplay(k)), raw:r.plate, from:distId, driver:r.driver||'', m3:+r.m3||0,
                  time:r.time||'', cat:cat};
      if(cat!=='chiqindi'){ skipped.push({...info, reason:vehCatLabel(cat)}); return; }
      const cand=gmap[k];
      if(!cand || !cand.length){ noGps.push(info); return; }
      // aynan shu tumanda GPS bormi?
      const same=cand.filter(c=>c.dist===distId);
      if(same.length){ okRows.push({...info, geo:same[0].geo}); return; }
      // yo'q -> vaqt bo'yicha eng yaqin GPS kirishini olamiz
      const jt=toMin(r.time);
      let best=cand[0], bd=1e9;
      if(jt!=null){ cand.forEach(c=>{ if(c.tinMin!=null){ const d=Math.abs(c.tinMin-jt); if(d<bd){bd=d;best=c;} } }); }
      moved.push({...info, to:best.dist, geo:best.geo, gpsTime:best.tin,
                  dtMin:(jt!=null&&best.tinMin!=null)?Math.abs(best.tinMin-jt):null, _row:r, _from:distId});
    });
  });
  if(apply && moved.length){
    snap('geozona bo\'yicha tumanni to\'g\'rilash');
    moved.forEach(mv=>{
      const src=DB.journal[date][mv._from];
      const idx=src.indexOf(mv._row);
      if(idx>-1) src.splice(idx,1);
      DB.journal[date][mv.to]=DB.journal[date][mv.to]||[];
      DB.journal[date][mv.to].push(mv._row);
    });
    dirty();
  }
  return {moved, okRows, noGps, skipped};
}

/* Tugma: avval ko'rsatadi, tasdiqlangach qo'llaydi */
function runGeoReconcile(){
  const prev=geoReconcile(CUR.date,false);
  if(!mergedGpsForDay(CUR.date).length){
    toast('jMsg',"⚠️ Bu kunda GPS ma'lumoti yo'q — avval «🛰 GPS» bo'limiga o'sha kunning GPS chiqindisini yuklang.",'err');
    return;
  }
  if(!prev.moved.length){
    toast('jMsg',`✅ Tekshirildi: daftardagi barcha qatnovlar GPS geozonasiga MOS (${prev.okRows.length} ta mos, ${prev.noGps.length} tasini GPS ko'rmagan${prev.skipped.length?`, ${prev.skipped.length} ta ассенизатор/poligon texnikasi hisobga olinmadi`:''}). Tuman xatosi topilmadi.`,'ok');
    renderGeoReport(prev); return;
  }
  const lines=prev.moved.slice(0,12).map(m=>`• ${m.plate}: ${distName(m.from)} → ${distName(m.to)}${m.gpsTime?` (GPS ${m.gpsTime})`:''}`).join('\n');
  const msg=`GPS geozonasi bo'yicha ${prev.moved.length} ta qatnov NOTO'G'RI tumanga yozilgani aniqlandi.\n\n${lines}${prev.moved.length>12?`\n…va yana ${prev.moved.length-12} ta`:''}\n\nDaftardagi tumanlarni GPS bo'yicha to'g'rilaymizmi?\n(«Ortga qaytarish» bilan qaytarish mumkin)`;
  if(confirm(msg)){
    const res=geoReconcile(CUR.date,true);
    renderAll();
    toast('jMsg',`✅ ${prev.moved.length} ta qatnov GPS geozonasi bo'yicha to'g'ri tumanga ko'chirildi.`,'ok');
    renderGeoReport(prev);
  } else {
    renderGeoReport(prev);
  }
}

/* Natijani jadval qilib ko'rsatadi */
function renderGeoReport(res){
  const box=$('geoResBox'); if(!box) return;
  box.style.display='block';
  let h=`<h3 style="margin:0 0 8px">🧭 Geozona svertkasi natijasi — ${CUR.date.split('-').reverse().join('.')}</h3>`;
  h+=`<div class="cards4" style="margin-bottom:10px">
    <div class="kpi" style="border-left-color:var(--ok)"><div class="v">${res.okRows.length}</div><div class="l">✅ Tuman mos</div></div>
    <div class="kpi warn"><div class="v">${res.moved.length}</div><div class="l">🔀 Tuman xato (to'g'rilanadi)</div></div>
    <div class="kpi bad"><div class="v">${res.noGps.length}</div><div class="l">🔴 GPS ko'rmagan</div></div>
    <div class="kpi" style="border-left-color:var(--blue)"><div class="v">${res.skipped.length}</div><div class="l">🚱 Hisobga olinmadi</div></div>
  </div>`;
  if(res.moved.length){
    h+=`<div class="hint"><b>Tuman xato yozilgan qatnovlar</b> — GPS geozonasi boshqa tumanni ko'rsatgan:</div>
    <div style="overflow:auto"><table class="data"><tr><th>№</th><th>Mashina</th><th>Haydovchi</th><th class="num">m³</th><th>📓 Daftarda</th><th>🛰 GPS geozona</th><th>To'g'ri tuman</th><th>Δ daq</th></tr>`;
    res.moved.forEach((m,i)=>{
      h+=`<tr class="r-warn"><td class="num">${i+1}</td><td><b>${esc(m.plate)}</b></td><td>${esc(m.driver||'—')}</td>
      <td class="num">${m.m3||''}</td><td>${esc(distName(m.from))}</td>
      <td style="font-size:12px">${esc(m.geo)}</td><td><b>${esc(distName(m.to))}</b></td>
      <td class="num">${m.dtMin==null?'':m.dtMin}</td></tr>`;
    });
    h+='</table></div>';
  }
  if(res.skipped.length){
    h+=`<div class="hint" style="margin-top:10px"><b>Hisobotga kirmaydigan texnika</b> (ассенизатор va poligon texnikasi) — quyida faqat ma'lumot uchun:</div>
    <div style="overflow:auto"><table class="data"><tr><th>Mashina</th><th>Toifa</th><th>Tuman (daftar)</th><th class="num">m³</th><th>Izoh</th></tr>`;
    res.skipped.forEach(s=>{
      h+=`<tr style="background:#f7f7f7"><td><b>${esc(s.plate)}</b></td><td>${esc(s.reason)}</td>
      <td>${esc(distName(s.from))}</td><td class="num">${s.m3||''}</td>
      <td style="font-size:12px;color:var(--ink2)">${s.cat==='assen'?"Ассенизатор — suyuq chiqindi tashiydi, asosiy hisobotga KIRMAYDI, faqat tafovut ro\u2019yxatida ko\u2019rsatiladi":'Poligon texnikasi — qatnov qilmaydi, hisobga olinmaydi'}</td></tr>`;
    });
    h+='</table></div>';
  }
  if(res.noGps.length){
    h+=`<div class="hint" style="margin-top:10px"><b>GPS ko'rmagan qatnovlar</b> (daftarda bor, GPSda yo'q):</div>
    <div style="overflow:auto"><table class="data"><tr><th>Mashina</th><th>Tuman</th><th>Haydovchi</th><th class="num">m³</th><th>Vaqt</th></tr>`;
    res.noGps.slice(0,40).forEach(n=>{
      h+=`<tr class="r-bad"><td><b>${esc(n.plate)}</b></td><td>${esc(distName(n.from))}</td>
      <td>${esc(n.driver||'—')}</td><td class="num">${n.m3||''}</td><td>${esc(n.time||'—')}</td></tr>`;
    });
    if(res.noGps.length>40) h+=`<tr><td colspan="5" style="text-align:center;color:var(--ink2)">…va yana ${res.noGps.length-40} ta</td></tr>`;
    h+='</table></div>';
  }
  box.innerHTML=h;
}

function loadViloyatReestr(){
  const n=VILOYAT_REESTR.length;
  if(!confirm(`Viloyat texnika reestri (${n} ta mashina) dastur bazasiga yuklansinmi?\n\n• Har bir mashinaga BIRIKTIRILGAN TUMAN o'rnatiladi\n• m³ (yuk ko'tarish quvvati) aniqlanadi\n• Ассенизатор va poligon texnikasi belgilanadi (hisobotga kirmaydi)\n\nMavjud ma'lumot yo'qolmaydi — faqat to'ldiriladi.`)) return;
  snap('viloyat reestrini yuklash');
  const r=applyViloyatReestr();
  const fx=fixShortPlates();
  dirty(); renderAll();
  toast('jMsg',`✅ Viloyat reestri yuklandi: jami ${r.total} ta mashina (${r.added} ta yangi, ${r.updated} ta yangilandi). Shundan 🚱 ${r.assen} ta ассенизатор va 🚜 ${r.poligon} ta poligon texnikasi — bular asosiy hisobotga KIRMAYDI.${fx?` 🔧 ${fx} ta qisqa raqam to'liq shaklga keltirildi.`:''}`,'ok');
}

const DEFAULT_MASTER_TEXT=[].map(r=>r.join('\t')).join('\n');
// "AND OBOD" MCHJ — Xo'jaobod tumani rasmiy texnikalar ro'yxati (14 ta), foydalanuvchi rasmidan
const DEFAULT_MASTER_ANDOBOD=[].map(r=>r.join('\t')).join('\n');
function loadDefaultMasterAndObod(){
  $('masterPaste').value=DEFAULT_MASTER_ANDOBOD;
  importMasterList();
}
function loadDefaultMasterList(){
  $('masterPaste').value=DEFAULT_MASTER_TEXT;
  importMasterList();
}
function parseMasterLine(line){
  line=line.trim(); if(!line) return null;
  const plateM=line.match(/(\d{2}\s?\d{3,4}\s?[A-ZА-ЯЎЁ]{2,3})/i);
  if(!plateM) return null;
  const plate=plateM[1].toUpperCase().replace(/[А-ЯЁ]/g,c=>CYR2LAT[c]||c).replace(/\s+/g,' ').trim();
  let rest=line.replace(plateM[0],' ');
  rest=rest.replace(/^\s*\d{1,3}[.\)]?\s*/,''); // T/p tartib raqamini olib tashlash
  let m3=7;
  const m3M=rest.match(/(\d+(?:[.,]\d+)?)\s*(?:м³|m³|m3|т)?\s*$/);
  if(m3M){ m3=parseFloat(m3M[1].replace(',','.'))||7; rest=rest.slice(0,m3M.index); }
  const name=rest.replace(/\t+/g,' ').replace(/\s{2,}/g,' ').trim();
  return {name:name||'—', plate, m3};
}
function importMasterList(){
  const text=$('masterPaste').value;
  if(!text.trim()){toast('topMsg','Avval ro\'yxatni joylashtiring.','err');return;}
  snap("Reestrni import qilish");
  let added=0, updated=0, skipped=0;
  text.split('\n').forEach(l=>{
    const r=parseMasterLine(l);
    if(!r){ if(l.trim()) skipped++; return; }
    let idx=DB.masterList.findIndex(x=>normPlate(x.plate)===normPlate(r.plate)); if(idx<0) idx=DB.masterList.findIndex(x=>samePlate(x.plate,r.plate));
    if(idx>-1){ DB.masterList[idx]=r; updated++; } else { DB.masterList.push(r); added++; }
    regVehicle(r.plate,'',r.m3); // umumiy mashinalar ro'yxatiga ham kiritib qo'yamiz
  });
  const fx=fixShortPlates(); // reestr kelgach — eski qisqa raqamlar ham darhol to'liq shaklga o'tadi
  let rf=0; Object.keys(DB.journal||{}).forEach(d=>{ rf+=reestrFixDate(d).length; }); // reestr bo'yicha xatolarni tuzatish
  dirty(); renderAll();
  toast('topMsg',`📋 Reestr yangilandi: ${added} ta yangi, ${updated} ta yangilangan${skipped?`, ${skipped} qator tanilmadi`:''}${(fx+rf)?` · 🔧 ${fx+rf} ta daftar raqami to'liq davlat raqamiga to'g'rilandi`:''}.`,(added+updated)?'ok':'err');
}
function delMasterRow(i){snap("reestr qatorini o'chirish");DB.masterList.splice(i,1);dirty();renderAll();}
function importVehRegistryXlsx(inp){
  const f=inp.files[0]; inp.value=''; if(!f)return;
  if(!__libXlsx()){toast('vehRegMsg','Excel kutubxonasi yuklanmadi (internet kerak).','err');return;}
  const rd=new FileReader();
  rd.onload=e=>{
    try{
      const wb=XLSX.read(e.target.result,{type:'array',cellDates:false});
      let best=null;
      // "Давлат рақами" + "Туман" ustunlari bor varaqni tanlaymiz (ko'p qatorli)
      for(const sn of wb.SheetNames){
        const rows=XLSX.utils.sheet_to_json(wb.Sheets[sn],{header:1,raw:true});
        let hi=-1,ci={};
        for(let i=0;i<Math.min(rows.length,12);i++){
          const low=(rows[i]||[]).map(c=>String(c||'').toLowerCase().replace(/\s+/g,' ').trim());
          const plate=low.findIndex(c=>c.includes('давлат рақами')||c.includes('давлат раками')||c.includes('davlat raqami'));
          const dist =low.findIndex(c=>c.includes('туман')||c.includes('шахар')||c.includes('shahar')||c.includes('tuman'));
          if(plate>-1&&dist>-1){
            hi=i; ci={plate,dist,
              m3:low.findIndex(c=>c.includes('қувв')||c.includes('кувв')||c.includes('м³')||c.includes('m3')||c.includes('юк кўтариш')||c.includes('yuk')),
              type:low.findIndex(c=>c.includes('тури')||c.includes('русум')||c.includes('rusum'))};
            break;
          }
        }
        if(hi<0) continue;
        const body=rows.slice(hi+1);
        if(!best || body.length>best.body.length) best={sn,ci,body};
      }
      if(!best){toast('vehRegMsg','«Давлат рақами» va «Туман/шахар» ustunlari topilmadi — fayl tuzilishini tekshiring.','err');return;}
      snap('Excel reestr import');
      const {ci,body}=best;
      let curDist=null, set=0, newv=0, m3set=0, noMap=0; const noMapNames=new Set();
      for(const r of body){
        if(!r) continue;
        const dcell=r[ci.dist]; if(dcell&&String(dcell).trim()) curDist=String(dcell).trim();
        const praw=r[ci.plate]; if(!praw) continue;
        // POLIGON texnikasini (погрузчик/бульдозер/эксковатор...) o'tkazib yuboramiz — ular qatnov qilmaydi
        const typ=ci.type>-1?String(r[ci.type]||''):'';
        if(typeof POLIGON_TEXNIKA_RE!=='undefined' && POLIGON_TEXNIKA_RE.test(typ)) continue;
        const plate=extractPlate(String(praw)) || String(praw).trim();
        if(!plate||!/\d/.test(plate)) continue;
        const distId = curDist ? distForGeo(curDist) : null;
        const m3 = ci.m3>-1 ? (+r[ci.m3]||0) : 0;
        // mashinani ro'yxatga qo'shamiz/topamiz
        regVehicle(plate,'',m3||7);
        const key=vehKeyOf(plate);
        if(!key) continue;
        const existedHome=DB.vehicles[key].homeDist;
        if(distId){ DB.vehicles[key].homeDist=distId; set++; }
        else { noMap++; if(curDist) noMapNames.add(curDist); }
        if(m3){ DB.vehicles[key].m3=m3; m3set++; }
        if(!existedHome && distId) newv++;
      }
      const fx=fixShortPlates();
      dirty(); renderAll();
      const nm=noMap?` · ⚠️ ${noMap} ta mashina tumani dastur tumanlariga biriktirilmadi (${[...noMapNames].slice(0,4).join(', ')}${noMapNames.size>4?'…':''}) — bular Andijon viloyatidan tashqari yoki tuman nomi mos kelmadi`:'';
      toast('vehRegMsg',`✅ Excel reestr yuklandi: ${set} ta mashinaga tuman biriktirildi, ${m3set} tasiga m³ o'rnatildi${nm}. Endi «🎯 Aniq svertka» va «🚛 Mashinalar»da har mashinaning biriktirilgan tumani ko'rinadi.`,'ok');
    }catch(err){toast('vehRegMsg','Faylni o\'qib bo\'lmadi: '+err.message,'err');}
  };
  rd.readAsArrayBuffer(f);
}
function renderMasterList(){
  const el=$('masterTbl'); if(!el) return;
  let h='<tr><th>№</th><th>Nomi</th><th>Davlat raqami</th><th>m³</th><th></th></tr>';
  DB.masterList.forEach((r,i)=>{
    h+=`<tr><td class="num">${i+1}</td><td>${esc(r.name)}</td><td><b>${esc(r.plate)}</b></td><td class="num">${esc(r.m3)}</td>
    <td><button class="btn danger sm" onclick="delMasterRow(${i})">✕</button></td></tr>`;
  });
  if(!DB.masterList.length) h+='<tr><td colspan="5" style="text-align:center;color:var(--pm-t1,#888);padding:14px">Reestr hali bo\'sh — pastdan ro\'yxatni joylashtiring yoki standart ro\'yxatni yuklang</td></tr>';
  el.innerHTML=h;
}
// Qisqa/qisman kiritilgan raqamlarni to'liq reestr bilan solishtirib, to'liq davlat raqamini topib beradi
function checkNumbers(){
  const raw=$('checkPaste').value;
  const lines=raw.split(/\n|,/).map(s=>s.trim()).filter(Boolean);
  if(!lines.length){toast('topMsg','Tekshirish uchun kamida bitta raqam kiriting.','err');return;}
  const rows=lines.map(line=>{
    const core=plateCore(line);
    const match=core?DB.masterList.find(m=>plateCore(m.plate)===core):null;
    return {input:line, match};
  });
  let h='<tr><th>Kiritilgan</th><th>Topilgan to\'liq raqam</th><th>Nomi</th><th>m³</th><th>Holat</th></tr>';
  rows.forEach(r=>{
    if(r.match) h+=`<tr class="r-ok"><td>${esc(r.input)}</td><td><b>${esc(r.match.plate)}</b></td><td>${esc(r.match.name)}</td><td class="num">${esc(r.match.m3)}</td><td><span class="stat s-ok">✅ Topildi</span></td></tr>`;
    else h+=`<tr class="r-bad"><td>${esc(r.input)}</td><td>—</td><td>—</td><td>—</td><td><span class="stat s-bad">❌ Reestrda yo'q</span></td></tr>`;
  });
  $('checkResult').innerHTML=h;
  CUR.lastCheck=rows.filter(r=>r.match).map(r=>r.match);
  const okN=CUR.lastCheck.length, badN=rows.length-okN;
  toast('topMsg',`🔎 Tekshirildi: ${okN} ta topildi${badN?`, ${badN} ta reestrda yo'q`:''}.`,badN?'info':'ok');
}
function checkAddToDaftar(){
  if(!CUR.dDist){toast('topMsg','Avval «Daftar» bo\'limida tuman tanlang.','err');return;}
  if(!CUR.lastCheck||!CUR.lastCheck.length){toast('topMsg','Avval yuqorida raqamlarni tekshiring.','err');return;}
  snap("Tekshirilgan mashinalarni daftarga qo'shish");
  const t=new Date();
  CUR.lastCheck.forEach(v=>{
    jList(CUR.dDist).push({plate:v.plate,driver:v.name||'',m3:v.m3||7,time:('0'+t.getHours()).slice(-2)+':'+('0'+t.getMinutes()).slice(-2)});
    regVehicle(v.plate,'',v.m3);
  });
  dirty(); renderAll();
  toast('topMsg',`✅ ${CUR.lastCheck.length} ta mashina bugungi daftarga qo'shildi.`,'ok');
}

/* ==================== SOZLAMALAR ==================== */
function renderSoz(){
  $('setTariff').value=DB.meta.tariff;
  $('setChief').value=DB.meta.chief;
  $('setRegion').value=DB.meta.region;
  $('setGpsGap').value=(DB.meta.gpsMergeGap!=null?DB.meta.gpsMergeGap:15);
  let h='<tr><th>Tuman / poligon nomi</th><th style="width:110px">Faoliyatda</th><th>GPS kalit so\'zlari (Геозона)</th><th></th></tr>';
  DB.districts.forEach((d,i)=>{
    h+=`<tr><td><input value="${esc(d.name)}" onchange="DB.districts[${i}].name=this.value;dirty();renderAll()"></td>
    <td style="text-align:center"><input type="checkbox" ${d.active?'checked':''} onchange="DB.districts[${i}].active=this.checked;dirty();renderAll()"></td>
    <td><input value="${esc((d.geo||[]).join(', '))}" onchange="DB.districts[${i}].geo=this.value.split(',').map(s=>s.trim()).filter(Boolean);dirty()"></td>
    <td><button class="btn danger sm" onclick="if(confirm('O\\'chirilsinmi?')){DB.districts.splice(${i},1);dirty();renderAll();}">✕</button></td></tr>`;
  });
  $('distTbl').innerHTML=h;
  renderMchjTbl();
}
function addDistrict(){
  snap("tuman qo'shish");
  DB.districts.push({id:'d'+Date.now(),name:'Yangi tuman',active:true,geo:[]});
  dirty();renderAll();
}
function renderMchjTbl(){
  const el=$('mchjTbl'); if(!el) return;
  const distOpts=DB.districts.map(d=>`<option value="${d.id}">${esc(d.name)}</option>`).join('');
  let h='<tr><th>DXSH nomi</th><th style="width:170px">Tuman</th><th>Davlat raqamlari (vergul bilan)</th><th>Asosiy poligon</th><th></th></tr>';
  (DB.mchj||[]).forEach((m,i)=>{
    h+=`<tr><td><input value="${esc(m.name)}" onchange="DB.mchj[${i}].name=this.value;dirty();renderAll()"></td>
    <td><select onchange="DB.mchj[${i}].tumanId=this.value;dirty();renderAll()">${distOpts.replace(`value="${m.tumanId}"`,`value="${m.tumanId}" selected`)}</select></td>
    <td><textarea rows="2" style="width:100%;min-width:260px" onchange="DB.mchj[${i}].plates=this.value.split(',').map(s=>s.trim()).filter(Boolean);dirty();renderAll()">${esc((m.plates||[]).join(', '))}</textarea>
    <div class="hint" style="margin:2px 0 0">${(m.plates||[]).length} ta mashina</div></td>
    <td><input value="${esc(m.poligon||'')}" onchange="DB.mchj[${i}].poligon=this.value;dirty()"></td>
    <td><button class="btn danger sm" onclick="if(confirm('O\\'chirilsinmi?')){DB.mchj.splice(${i},1);dirty();renderAll();}">✕</button></td></tr>`;
  });
  el.innerHTML=h;
}
function addMchj(){
  snap("DXSH qo'shish");
  DB.mchj=DB.mchj||[];
  DB.mchj.push({id:'m'+Date.now(),name:'Yangi DXSH',tumanId:(DB.districts[0]&&DB.districts[0].id)||'',poligon:'',plates:[]});
  dirty();renderAll();
}
function isBadPlate(p){return /^\d+([.,]\d+)?$/.test(String(p||'').trim())&&/[.,]/.test(String(p||'').trim());}
function cleanupBadPlates(){
  snap("xato yozuvlarni tozalash");
  let vc=0,jc=0;
  Object.keys(DB.vehicles).forEach(k=>{if(isBadPlate(k)){delete DB.vehicles[k];vc++;}});
  Object.keys(DB.journal).forEach(date=>{
    const day=DB.journal[date];
    Object.keys(day).forEach(distId=>{
      const before=day[distId].length;
      day[distId]=day[distId].filter(r=>!isBadPlate(r.plate));
      jc+=before-day[distId].length;
    });
  });
  dirty();renderAll();
  toast('topMsg',`🧹 Tozalandi: ${vc} ta xato mashina yozuvi va ${jc} ta xato daftar qatori o'chirildi.`,'ok');
}
function cleanupDupGps(){
  snap("GPS dublikatlarini tozalash");
  let removed=0;
  Object.keys(DB.gps).forEach(date=>{
    const arr=DB.gps[date]; const seen=new Set(); const kept=[];
    arr.forEach(r=>{
      const key=vkey(r.plate)+'|'+r.tin+'|'+(r.tout||'')+'|'+(r.geozone||'');
      if(seen.has(key)){removed++;return;}
      seen.add(key); kept.push(r);
    });
    DB.gps[date]=kept;
  });
  dirty();renderAll();
  toast('topMsg',removed?`🧹 ${removed} ta takroriy GPS qatori o'chirildi.`:'✅ Takroriy GPS qatori topilmadi.','ok');
}

/* ==================== SAVE / LOAD / EXPORT ==================== */
// Dastur iframe (masalan AI muhiti) ichida ochilganmi? U yerda yuklab olish/print ko'pincha bloklanadi.
function inFrame(){ try{ return window.self!==window.top; }catch(e){ return true; } }

const RESET_PIN='2304';
function normalizeDB(d){
  d.meta=Object.assign({tariff:11177, chief:'A.Muzaffarov', region:'Andijon viloyati', pin:RESET_PIN}, d.meta||{});
  d.meta.pin=RESET_PIN;
  d.meta.quickDxshId=d.meta.quickDxshId||'';
  d.meta.geoMap=d.meta.geoMap||{};d.meta.reportEdits=d.meta.reportEdits||{};d.meta.quickDxshId=d.meta.quickDxshId||'';d.extra=d.extra||{};d.masterList=d.masterList||[];d.meta.gpsMergeGap=(d.meta.gpsMergeGap!=null?d.meta.gpsMergeGap:15);d.meta.visitMergeGap=(d.meta.visitMergeGap!=null?d.meta.visitMergeGap:35);d.aggJournal=d.aggJournal||{};d.visits=d.visits||{};
  // TUZATISH: eski/qisman fayllarda "journal" yoki "gps" bo'limi umuman bo'lmasligi mumkin edi —
  // bu holda keyingi kodda "DB.journal[date]" kabi murojaatlar xatoga uchrab, butun dastur
  // ma'lumotni "yo'qotgandek" ko'rinardi. Endi bu ikkalasi doim mavjudligi kafolatlanadi
  // (mavjud ma'lumot HECH QACHON o'chirilmaydi — faqat yo'q bo'lsa bo'sh obyekt bilan to'ldiriladi).
  d.journal=d.journal||{}; d.gps=d.gps||{}; d.vehicles=d.vehicles||{};
  var __recCountBefore = (function(){ var n=0; Object.keys(d.journal).forEach(function(dt){ Object.keys(d.journal[dt]||{}).forEach(function(ds){ n+=(d.journal[dt][ds]||[]).length; }); }); return n; })();
  try{ console.log('[pgdb] journal yozuvlari soni (yuklangan/tiklangan holatda):', __recCountBefore); }catch(e){}
  // 029 uchun eski saqlangan yozuvni majburiy ravishda to'g'rilaymiz:
  // 029 -> 60 029 HBA, 6 m³, Мусоровоз. Bu localStorage eski 7 m³ ma'lumotini ham tuzatadi.
  d.vehicles=d.vehicles||{};
  // Qisqa kodlar uchun aniq rasmiy mosliklar. 029 hech qachon boshqa DXSHdagi 029 bilan
  // aralashmaydi: 029 -> 60 029 HBA (6 m³, Мусоровоз).
  d.shortPlateAliases=Object.assign({'029':'60 029 HBA'},d.shortPlateAliases||{});
  const old029=Object.keys(d.vehicles).find(k=>ckey(k)==='029');
  const old029Data=old029?d.vehicles[old029]:{};
  if(old029 && old029!=='60 029 HBA') delete d.vehicles[old029];
  d.vehicles['60 029 HBA']=Object.assign({},old029Data,d.vehicles['60 029 HBA']||{}, {m3:6,homeDist:'qorgontepa',cat:'chiqindi',tur:'Мусоровоз',rusum:'ISUZU NQR 71 PL'});
  // DXSH REESTR: eski saqlangan faylda DB.mchj mavjud bo'lsa ham, u eski/to'liq bo'lmagan
  // ro'yxat bo'lishi mumkin. Uni DEF_MCHJ bilan ID bo'yicha birlashtiramiz va standart
  // davlat raqamlarini YO'QOTMAYMIZ. Shu sabab 60 572 TAA, 60 482 UAA, 60 832 OBA
  // kabi raqamlar eski localStorage sababli yana '—' bo'lib qolmaydi.
  const savedMchj=Array.isArray(d.mchj)?d.mchj:[];
  const byId=new Map(savedMchj.map(m=>[m.id,m]));
  d.mchj=JSON.parse(JSON.stringify(DEF_MCHJ)).map(def=>{
    const old=byId.get(def.id)||{};
    const merged=Object.assign({},def,old);
    const plates=[...(def.plates||[]),...(old.plates||[])];
    const seen=new Set();
    merged.plates=plates.filter(p=>{const k=normPlateStrict(p);if(!k||seen.has(k))return false;seen.add(k);return true;});
    if(!merged.name) merged.name=def.name;
    if(!merged.tumanId) merged.tumanId=def.tumanId;
    if(!merged.poligon) merged.poligon=def.poligon;
    return merged;
  });
  // Foydalanuvchi qo'shgan, DEF_MCHJda yo'q bo'lgan yangi DXSHlar ham saqlanadi.
  const defIds=new Set(DEF_MCHJ.map(m=>m.id));
  savedMchj.filter(m=>m&&m.id&&!defIds.has(m.id)).forEach(m=>d.mchj.push(m));
  return d;
}


// Butun dasturni HOZIRGI ma'lumotlari bilan birga bitta HTML fayl sifatida yig'adi.
// Ma'lumotni joriy sahifa manbasidan (document) olib, faqat ichidagi "pgdb-embed"
// skriptni ENG YANGI DB bilan almashtiradi — shu orqali natija fayl ochilganda
// aynan hozirgi holat bilan ishga tushadi.
function buildFullAppHtml(){
  DB.meta.savedAt=new Date().toISOString();
  const doc=document.documentElement.cloneNode(true);
  /* v8: tashqi fayllar (CSS/JS) saqlanadigan bitta faylga qayta joylanadi — fayl ko'chirilsa ham ishlaydi */
  doc.querySelectorAll('script[data-pg-src]').forEach(sc=>{ const t=window.__pgAssetText(sc.getAttribute('src')); sc.removeAttribute('src'); sc.removeAttribute('data-pg-src'); sc.textContent=t; });
  doc.querySelectorAll('link[data-pg-css]').forEach(l=>{ const st=document.createElement('style'); if(l.id) st.id=l.id; st.textContent=window.__pgAssetText(l.getAttribute('href')); l.replaceWith(st); });
  doc.querySelectorAll('script').forEach(sc=>{ const t=sc.textContent||''; if((!sc.src&&/realParent\s*=\s*window\.parent/.test(t))||/ajax\/libs\/(html-to-image|html2canvas|jspdf)/.test(sc.src||'')) sc.remove(); });
  doc.querySelectorAll('#__vrDirectPrint,#svodDetailOverlay,#matrixRainCanvas').forEach(el=>el.remove());
  let embed=doc.querySelector('script#pgdb-embed');
  if(!embed) embed=doc.querySelector('script[id="pgdb-embed"]');
  if(embed){ embed.textContent=JSON.stringify(DB); }
  // Ochiq turgan modal/overlay holatlarini faylda yopiq holatda saqlaymiz.
  ['lockOverlay'].forEach(id=>{const el=doc.querySelector('#'+id); if(el){ el.classList.remove('lock-open'); el.style.display=''; }});
  ['backupOverlay','resetModal','gpsTimeModal'].forEach(id=>{const el=doc.querySelector('#'+id); if(el) el.classList.remove('show');});
  return '<!DOCTYPE html>\n'+doc.outerHTML;
}
function buildDataFileBaseName(){
  return 'poligon_nazorat_dastur_'+isoLocal(new Date());
}
function downloadBlob(content,filename,mime){
  const blob=new Blob([content],{type:mime});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url; a.download=filename; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
}
/* ---- "Fayl qayerga saqlanadi?" — haqiqiy "Saqlash..." (Save As) oynasini ochish ----
   TUZATISH: ilgari doim to'g'ridan-to'g'ri "Yuklab olinganlar" papkasiga jim (dialog'siz)
   yozib qo'yilardi — foydalanuvchi qayerga saqlanganini KO'RMAS va joyini o'zi TANLAY
   OLMAS edi. Zamonaviy Chrome/Edge brauzerlarida "File System Access API"
   (window.showSaveFilePicker) orqali WINDOWS'ning o'zining "Saqlash..." oynasini chaqirish
   mumkin — xuddi Word/Excel'dagidek, foydalanuvchi papka va nomni o'zi tanlaydi.
   Bu API mavjud bo'lmagan brauzerlarda (Firefox, Safari, mobil) avvalgidek "Yuklab
   olinganlar" papkasiga avtomatik yozib qo'yiladi. */
async function pickAndSave(content, suggestedName, mime, typeDescription, extensions){
  if(window.showSaveFilePicker){
    try{
      const handle=await window.showSaveFilePicker({
        suggestedName: suggestedName,
        types: [{ description: typeDescription, accept: { [mime]: extensions } }]
      });
      const writable=await handle.createWritable();
      await writable.write(content);
      await writable.close();
      return {ok:true, method:'picker', name:(handle.name||suggestedName)};
    }catch(e){
      if(e && (e.name==='AbortError')) return {ok:false, method:'cancelled'};
      // API mavjud-u lekin xato bersa (masalan ruxsat yo'q) — pastdagi oddiy usulga o'tamiz.
    }
  }
  try{
    downloadBlob(content, suggestedName, mime);
    return {ok:true, method:'download', name:suggestedName};
  }catch(e){
    return {ok:false, method:'failed', error:e};
  }
}
/* ---- Fayl ochish ---- */
function loadFile(){
  const inp=document.getElementById('jsonFile');
  if(inp) inp.click();
}
function loadFileGo(inputEl){
  const file=inputEl && inputEl.files && inputEl.files[0];
  if(!file) return;
  const reader=new FileReader();
  reader.onload=function(e){
    try{
      const text=String(e.target.result||'');
      let data;
      const isHtml=/<!DOCTYPE html>|<html[\s>]/i.test(text.slice(0,2000)) || /\.html?$/i.test(file.name);
      if(isHtml){
        const m=text.match(/<script[^>]*id=["']pgdb-embed["'][^>]*>([\s\S]*?)<\/script>/i);
        if(!m) throw new Error("Faylda dastur ma'lumoti (pgdb-embed) topilmadi.");
        data=JSON.parse(m[1]);
      } else {
        data=JSON.parse(text);
      }
      snap('Fayldan yuklash');
      const __beforeCnt=journalRecordCount();
      DB=normalizeDB(data);
      const __afterCnt=journalRecordCount();
      try{ console.log('[pgdb] Fayldan yuklashdan oldin:', __beforeCnt, '| yuklangandan keyin:', __afterCnt); }catch(e){}
      dirty(); renderAll();
      let __cntMsg = __afterCnt < __beforeCnt ? " ⚠️ Diqqat: yangi fayldagi jurnal yozuvlari soni ("+__afterCnt+") avvalgisidan ("+__beforeCnt+") kam — bu odatiy holat bo'lishi mumkin (masalan eskiroq faylni ataylab ochgan bo'lsangiz), lekin ishonchingiz komil bo'lmasa «Ortga qaytarish»dan foydalaning." : "";
      toast('topMsg',"✅ Ma'lumotlar fayldan muvaffaqiyatli yuklandi ("+file.name+"). Jurnal yozuvlari: "+__afterCnt+"."+__cntMsg,'ok');
    }catch(err){
      toast('topMsg','❌ Faylni o\'qishda xatolik: '+(err&&err.message?err.message:err),'err');
    } finally {
      inputEl.value='';
    }
  };
  reader.onerror=function(){
    toast('topMsg','❌ Faylni o\'qib bo\'lmadi.','err');
    inputEl.value='';
  };
  reader.readAsText(file);
}
/* ---- Faqat ma'lumotni saqlash (.json) ---- */
// TUZATISH: bu funksiya ilgari HECH QANDAY zaxira usulisiz to'g'ridan-to'g'ri yuklab olishga
// harakat qilardi. Ba'zi muhitlarda (masalan dastur iframe/WebView ichida ochilganda) brauzer
// bunday avtomatik yuklab olishni HECH QANDAY xatosiz jimgina bloklaydi — natijada tugma
// "bosiladi", lekin hech narsa saqlanmaydi va foydalanuvchi hech qanday xabar ko'rmaydi.
// Endi "🗂 Saqlash (dastur+ma'lumot)" tugmasidagi BILAN AYNAN BIR XIL, sinovdan o'tgan
// himoya qo'llaniladi: iframe/WebView aniqlansa — to'g'ridan-to'g'ri yuklashga urinilmaydi,
// buning o'rniga qo'lda saqlash oynasi (nusxalash / qayta urinish) ochiladi.
function journalRecordCount(){
  var n=0; Object.keys(DB.journal||{}).forEach(function(dt){ Object.keys(DB.journal[dt]||{}).forEach(function(ds){ n+=(DB.journal[dt][ds]||[]).length; }); }); return n;
}
function saveFile(){
  (async()=>{
  try{
    // localStorage'ga ham DARHOL yozamiz — hatto fayl saqlash nimadir sababdan
    // bekor qilinsa/ishlamay qolsa ham, shu brauzerda F5/qayta ochishda ma'lumot yo'qolmasligi uchun.
    try{ DB.meta.savedAt=new Date().toISOString(); localStorage.setItem('poligonDB', JSON.stringify(DB)); AUTOSAVE_OK=true; updSaveHint(); }catch(e){}
    try{ console.log('[pgdb] Saqlashdan oldin jurnal yozuvlari soni:', journalRecordCount()); }catch(e){}
    const json=JSON.stringify(DB);
    const fname=buildDataFileBaseName()+'.json';
    const res=await pickAndSave(json, fname, 'application/json', 'JSON fayl', ['.json']);
    if(res.method==='cancelled') return; // foydalanuvchi "Saqlash..." oynasini bekor qildi — xabar shart emas
    if(res.ok){
      const where = res.method==='picker' ? 'siz tanlagan joyga.' : "brauzeringizning «Yuklab olinganlar / Downloads» papkasiga.";
      toast('topMsg',"💾 Saqlandi: «"+res.name+"» — "+where,'ok');
      return;
    }
    showBackupOverlay(json, fname, 'application/json');
    toast('topMsg',"⚠️ Avtomatik saqlash bu qurilmada ishlamadi — ochilgan oynadan qo'lda nusxalab saqlang (ma'lumot shu brauzerda ham saqlanib qoldi).",'warn');
  }catch(e){
    toast('topMsg','❌ Faylni saqlashda xatolik: '+(e&&e.message?e.message:e),'err');
  }
  })();
}
/* ---- Zaxira nusxa (qo'lda saqlash) oynasini ochish ----
   TUZATISH: ilgari bu funksiya FAQAT "dastur+ma'lumot" (to'liq HTML) holati uchun yozilgan edi.
   Endi content/filename/mime PARAMETR sifatida beriladi — shu bilan "Saqlash (fayl)" (JSON)
   tugmasi ham xuddi shu, sinovdan o'tgan qo'lda-saqlash oynasidan foydalanishi mumkin. */
let __backupMime='text/html';
function showBackupOverlay(content, filename, mime){
  const html = content!=null ? content : buildFullAppHtml();
  __backupMime = mime || 'text/html';
  const overlay=document.getElementById('backupOverlay');
  const ta=document.getElementById('backupTa');
  const nameEl=document.getElementById('backupName');
  const fname=filename || (buildDataFileBaseName()+'.html');
  if(nameEl) nameEl.textContent=fname;
  if(ta) ta.value=html;
  if(overlay) overlay.classList.add('show');
}
function backupCopy(){
  const ta=document.getElementById('backupTa');
  const msg=document.getElementById('backupMsg');
  if(!ta) return;
  if(!ta.value){ ta.value=buildFullAppHtml(); }
  ta.style.display='';
  ta.select();
  let copied=false;
  try{ copied=document.execCommand('copy'); }catch(e){}
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(ta.value).catch(()=>{});
  }
  if(msg) msg.style.display='block';
}
function backupRetry(){
  try{
    const ta=document.getElementById('backupTa');
    const nameEl=document.getElementById('backupName');
    const html=(ta&&ta.value)?ta.value:buildFullAppHtml();
    const fname=(nameEl&&nameEl.textContent)?nameEl.textContent:(buildDataFileBaseName()+'.html');
    downloadBlob(html,fname,__backupMime||'text/html');
    toast('topMsg','⬇️ Yuklab olishga urinildi — brauzeringizning yuklashlar (Downloads) papkasini tekshiring.','ok');
  }catch(e){
    toast('topMsg','❌ Yuklab olib bo\'lmadi: '+(e&&e.message?e.message:e),'err');
  }
}
/* ---- Dastur + ma'lumotni bitta HTML fayl qilib saqlash ---- */
function saveApp(){
  (async()=>{
  try{ DB.meta.savedAt=new Date().toISOString(); localStorage.setItem('poligonDB', JSON.stringify(DB)); AUTOSAVE_OK=true; updSaveHint(); }catch(e){}
  try{ console.log('[pgdb] Saqlashdan oldin (dastur+ma\'lumot) jurnal yozuvlari soni:', journalRecordCount()); }catch(e){}
  const html=buildFullAppHtml();
  const fname=buildDataFileBaseName()+'.html';
  const res=await pickAndSave(html, fname, 'text/html', 'HTML fayl', ['.html']);
  if(res.method==='cancelled') return;
  if(res.ok){
    const where = res.method==='picker' ? 'siz tanlagan joyga.' : "brauzeringizning «Yuklab olinganlar / Downloads» papkasiga.";
    toast('topMsg',"🗂 Saqlandi: «"+res.name+"» — "+where+" Shu faylni keyin qayta ochsangiz, hozirgi ma'lumot O'ZI tiklanadi.",'ok');
  } else {
    showBackupOverlay(html, fname, 'text/html');
    toast('topMsg',"⚠️ Avtomatik saqlash bu qurilmada ishlamadi — ochilgan oynadan qo'lda saqlang.",'warn');
  }
  })();
}
/* ---- To'liq tozalash oynasi ---- */
function openResetDialog(){
  const modal=document.getElementById('resetModal');
  const input=document.getElementById('resetPasswordInput');
  const err=document.getElementById('resetPasswordError');
  if(err) err.textContent='';
  if(input) input.value='';
  if(modal) modal.classList.add('show');
  if(input) setTimeout(()=>input.focus(),50);
}
function closeResetDialog(){
  const modal=document.getElementById('resetModal');
  if(modal) modal.classList.remove('show');
}
function confirmResetDialog(){
  const input=document.getElementById('resetPasswordInput');
  const err=document.getElementById('resetPasswordError');
  const val=input?input.value:'';
  if(val!==RESET_PIN){
    if(err) err.textContent="❌ Parol noto'g'ri.";
    if(input){ input.value=''; input.focus(); }
    return;
  }
  snap("To'liq tozalash");
  DB=normalizeDB({
    meta:{tariff:11177, chief:'A.Muzaffarov', region:'Andijon viloyati', geoMap:{}, reportEdits:{}, gpsMergeGap:15, visitMergeGap:35},
    districts: JSON.parse(JSON.stringify(DEF_DISTRICTS)),
    mchj: JSON.parse(JSON.stringify(DEF_MCHJ)),
    vehicles:{}, journal:{}, gps:{}, extra:{}, masterList:[], aggJournal:{}, visits:{}
  });
  dirty(); renderAll(); closeResetDialog();
  toast('topMsg',"🗑 Barcha ma'lumotlar tozalandi.",'ok');
}
/* ==========================================================================
   TIKLANGAN YORDAMCHI FUNKSIYALAR
   Yuklangan faylda bu funksiyalar chaqirilgan, lekin ta'rifi yo'q edi (tugmalar
   "... is not defined" xatosi bilan ishlamasdi). Quyida mavjud dastur mantig'iga
   (compareDataForDate, resolveFullPlate va h.k.) tayangan holda qayta yozilgan.
   ========================================================================== */
function collectStyles(){
  let css='';
  document.querySelectorAll('style,link[data-pg-css]').forEach(s=>{ css+=(s.tagName==='LINK'?window.__pgAssetText(s.getAttribute('href')):s.textContent)+'\n'; });
  return '<style>'+css+'</style>';
}
async function downloadBlobFile(blob,name){
  try{
    if(window.showSaveFilePicker && !inFrame()){
      try{
        const h=await window.showSaveFilePicker({suggestedName:name});
        const w=await h.createWritable(); await w.write(blob); await w.close();
        return 'ok';
      }catch(e){ if(e&&e.name==='AbortError') return 'cancel'; }
    }
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a'); a.href=url; a.download=name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),2000);
    return 'ok';
  }catch(e){ console.error('downloadBlobFile:',e); return 'fail'; }
}
function printBlockedMsg(){
  toast('topMsg',"⚠️ Chop etish oynasi ochilmadi. Brauzerda qalqib chiquvchi oynalarga ruxsat bering yoki Ctrl+P bosing.",'err');
}
function openPrintWindow(bodyClass,inner){
  let w=null;
  try{ w=window.open('','_blank','width=1300,height=900'); }catch(e){}
  if(!w||!w.document){
    try{
      const old=document.getElementById('__vrDirectPrint'); if(old) old.remove();
      const host=document.createElement('div'); host.id='__vrDirectPrint'; host.innerHTML=inner; document.body.appendChild(host);
      const cleanup=()=>{host.remove();document.body.classList.remove('vr-direct-printing');window.removeEventListener('afterprint',cleanup);};
      window.addEventListener('afterprint',cleanup); document.body.classList.add('vr-direct-printing');
      setTimeout(()=>window.print(),80);
      return true;
    }catch(e){ return false; }
  }
  try{
    w.document.open();
    w.document.write(`<!doctype html><html lang="uz"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hisobot</title>${collectStyles()}<style>@page{size:A4 landscape;margin:8mm}html,body{margin:0;background:#fff!important}.no-print{display:none!important}.panel{display:block!important}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}</style></head><body class="${bodyClass||''}"><div class="print-shell">${inner}</div><script>window.addEventListener('load',function(){setTimeout(function(){window.focus();window.print();},250);});<\/script></body></html>`);
    w.document.close();
    return true;
  }catch(e){ try{w.close();}catch(_){} return false; }
}
function visitOpenPrintWindow(mode){
  if(!$('vrDist')||!$('vrDist').value){ toast('vrMsg','Avval tumanni tanlang.','err'); return false; }
  if(mode==='download'){
    const old=document.getElementById('__vrDirectPrint'); if(old) old.remove();
    const host=document.createElement('div'); host.id='__vrDirectPrint';
    host.innerHTML=`<div class="report vr-report">${visitPrintInner()}</div>`;
    host.style.cssText='position:fixed;left:-99999px;top:0;width:1400px;background:#fff';
    document.body.appendChild(host);
    visitGeneratePDF(host).catch(e=>console.error('visitGeneratePDF:',e)).then(()=>host.remove());
    return true;
  }
  return visitOpenStandalonePrint('general');
}
function fixShortPlates(){
  // Daftardagi qisqa yozilgan raqamlarni (masalan "784") reestr/GPS bo'yicha to'liq davlat raqamiga keltiradi.
  let n=0;
  Object.keys(DB.journal||{}).forEach(date=>{
    const day=DB.journal[date]||{};
    Object.keys(day).forEach(dist=>{
      (day[dist]||[]).forEach(r=>{
        const cur=String(r.plate||'').trim();
        if(!cur||/[A-Za-zА-Яа-яЁё]{2,}/.test(cur)) return;
        if(__ownShortRow(r,dist,date)) return;
        const full=resolveFullPlate(cur,date,dist);
        if(full&&full!==cur&&/[A-Za-z]/.test(full)){ r.plate=full; n++; }
      });
    });
  });
  return n;
}
function renderExtraTbl(){
  const tb=$('extraTbl'); if(!tb) return;
  const cats=['duk','dxshx','obod','samo'];
  const day=(DB.extra&&DB.extra[CUR.date])||{};
  let h='<tr><th rowspan="2">Tuman</th><th colspan="2">"Toza hudud" DUK</th><th colspan="2">DXSH, klaster va xususiy — qo\'lda qo\'shimcha</th><th colspan="2">Obodonlashtirish boshqarmalari</th><th colspan="2">O\'z chiqindi (samovivoz)</th></tr><tr>'+'<th>qatnov</th><th>m³</th>'.repeat(4)+'</tr>';
  activeDistricts().forEach(d=>{
    const r=day[d.id]||{};
    h+=`<tr><td><b>${esc(d.name)}</b></td>`;
    cats.forEach(c=>['cnt','m3'].forEach(f=>{
      const v=(r[c]&&r[c][f])||0;
      h+=`<td><input type="number" value="${v}" onchange="setExtra('${d.id}','${c}','${f}',this.value)" style="width:70px"></td>`;
    }));
    h+='</tr>';
  });
  tb.innerHTML=h;
}

/* ---------- Oylik svod ---------- */
function svodDates(from,to){
  const out=[]; if(!from||!to) return out;
  const d=new Date(from+'T12:00:00'), e=new Date(to+'T12:00:00');
  if(isNaN(d)||isNaN(e)) return out;
  let g=0; while(d<=e&&g++<800){ out.push(isoLocal(d)); d.setDate(d.getDate()+1); }
  return out;
}
function svodM3Index(){
  const byNp=new Map(), byCk=new Map(), byVk=new Map(), ckL=new Map();
  const add=(p,m)=>{ m=+m||0; if(!p||!m) return; const np=normPlate(p); if(!byNp.has(np)) byNp.set(np,m); const ck=ckey(p); const l=plateLetters(p); if(!byCk.has(ck)) byCk.set(ck,m); const vk=vkey(p); if(!byVk.has(vk)) byVk.set(vk,m); if(l){ let S=ckL.get(ck); if(!S){S=new Set();ckL.set(ck,S);} S.add(l); } };
  Object.keys(DB.vehicles||{}).forEach(p=>add(p,DB.vehicles[p].m3));
  (DB.masterList||[]).forEach(m=>add(m.plate,m.m3));
  return p=>{ const a=byNp.get(normPlate(p))||byVk.get(vkey(p)); if(a) return a; const l=plateLetters(p), S=ckL.get(ckey(p)); if(l&&S&&S.size&&!S.has(l)) return 0; if(!l&&S&&S.size>1) return 0; return byCk.get(ckey(p))||0; };
}
const __svodCache=new Map();
function svodCompute(from,to,dist){
  // Natija baza o'zgarmaguncha (dirty() hisoblagichi) qayta hisoblanmaydi.
  dist=dist||'all';
  const key=(window.__dbRev||0)+'|'+from+'|'+to+'|'+dist;
  if(__svodCache.has(key)) return __svodCache.get(key);
  const R=__svodComputeRaw(from,to,dist);
  if(__svodCache.size>=6) __svodCache.delete(__svodCache.keys().next().value);
  __svodCache.set(key,R);
  return R;
}
function __svodComputeRaw(from,to,dist){
  const m3of=svodM3Index();
  const R={from,to,dist,days:[],tot:{g:0,gM3:0,j:0,jM3:0,miss:0,extra:0},plates:new Map(),byDist:{}};
  svodDates(from,to).forEach(date=>{
    // Na daftarda, na GPSda yozuvi yo'q kunlar uchun og'ir solishtirish o'tkazilmaydi (natija baribir bo'sh).
    const jd=DB.journal[date]; const hasJ=!!jd&&Object.keys(jd).some(k=>(jd[k]||[]).length);
    const rows=(hasJ||(DB.gps[date]||[]).length)?compareDataForDate(date,dist,true):[];
    const d={date,g:0,gM3:0,j:0,jM3:0,miss:0,extra:0,badM:0,warnM:0};
    rows.forEach(r=>{
      const gm=r.gCnt*m3of(r.plate);
      d.g+=r.gCnt; d.j+=r.jCnt; d.jM3+=r.jM3; d.gM3+=gm;
      const bd=R.byDist[r.dist]||(R.byDist[r.dist]={g:0,gM3:0,j:0,jM3:0,miss:0,extra:0});
      bd.g+=r.gCnt; bd.gM3+=gm; bd.j+=r.jCnt; bd.jM3+=r.jM3;
      if(r.status==='bad'){ d.miss+=r.gCnt-r.jCnt; d.badM++; bd.miss+=r.gCnt-r.jCnt;
        const mm=(r.gCnt-r.jCnt)*m3of(r.plate); d.missM3=(d.missM3||0)+mm; bd.missM3=(bd.missM3||0)+mm; bd.badM=(bd.badM||0)+1; (R.missPl||(R.missPl=new Set())).add(normPlate(r.plate)); (bd.missPl||(bd.missPl=new Set())).add(normPlate(r.plate)); }
      else if(r.status==='warn'){ d.extra+=r.jCnt-r.gCnt; d.warnM++; bd.extra+=r.jCnt-r.gCnt; }
      const pk=normPlate(r.plate);
      let p=R.plates.get(pk); if(!p){ p={plate:r.plate,g:0,j:0}; R.plates.set(pk,p); }
      p.g+=r.gCnt; p.j+=r.jCnt;
    });
    d.diff=d.extra-d.miss;
    R.days.push(d);
    const t=R.tot; t.g+=d.g; t.gM3+=d.gM3; t.j+=d.j; t.jM3+=d.jM3; t.miss+=d.miss; t.missM3=(t.missM3||0)+(d.missM3||0); t.extra+=d.extra;
  });
  R.tot.diff=R.tot.extra-R.tot.miss;
  const all=[...R.plates.values()];
  R.unrecorded=all.filter(p=>p.g>0&&p.j===0).map(p=>p.plate).sort();  // GPSda bor, daftarda hech qachon yo'q
  R.surplus=all.filter(p=>p.j>0&&p.g===0).map(p=>p.plate).sort();     // daftarda bor, GPS hech qachon tasdiqlamagan
  return R;
}
let __svodLast=null;
/* v6: sana maydoni chala yoki noto'g'ri (masalan 31.11 — bunday kun yo'q) bo'lsa brauzer bo'sh qiymat beradi.
   Avval hisobot shu yerda to'xtab qolardi va tuman almashtirilsa ham eski tuman ko'rinib turardi.
   Endi bo'sh «Gacha» — «Dan» oyining oxiri, bo'sh «Dan» — «Gacha» oyining boshi deb olinadi. */
function svodRange(){
  let from=$('svodFrom')?$('svodFrom').value:'', to=$('svodTo')?$('svodTo').value:'', fix='';
  const ms=x=>x.slice(0,8)+'01', me=x=>isoLocal(new Date(+x.slice(0,4),+x.slice(5,7),0));
  if(!from&&!to){ from=ms(TODAY); to=me(TODAY); fix='Sana tanlanmagan — joriy oy olindi.'; }
  else if(!to){ to=me(from); fix='«Gacha» sanasi chala yoki noto\'g\'ri — '+fmtD(to)+' (oy oxiri) olindi.'; }
  else if(!from){ from=ms(to); fix='«Dan» sanasi chala yoki noto\'g\'ri — '+fmtD(from)+' (oy boshi) olindi.'; }
  if(from>to){ const t=from; from=to; to=t; fix='«Dan» «Gacha»dan keyin edi — sanalar almashtirildi.'; }
  return {from,to,fix};
}
window.svodRange=svodRange;
function renderOylikSvod(){
  const RG=svodRange(), from=RG.from, to=RG.to;
  const dist=($('svodDist')&&$('svodDist').value)||'all';
  const R=svodCompute(from,to,dist); __svodLast=R;
  const dn=dist==='all'?'Barcha tumanlar':distName(dist);
  const period=`${fmtD(from)} – ${fmtD(to)}`;
  const sgn=n=>n>0?'+'+n:String(n);
  const tipD=d=>`GPSda bor-u daftarga yozilmagan: ${d.miss} ta reys (${d.badM} ta mashina) · Daftarda bor-u GPS tasdiqlamagan: ${d.extra} ta reys (${d.warnM} ta mashina)`;
  const clr=n=>n===0?'':(n>0?'color:var(--warn)':'color:var(--bad)');
  const T=R.tot;
  const lst=a=>a.join(', ');
  const hdr=$('svodHeader');
  if(hdr){
    hdr.innerHTML=`<div class="rep-head"><img id="svodLogo" alt=""><div class="rep-org">"Chiqindi poligonlarini boshqarish direksiyasi" davlat muassasasi<br>Andijon viloyati hududiy boshqarmasi</div></div><div class="rep-title">${esc(dn)} — OYLIK SVOD HISOBOTI<br>${period}</div>
    <table class="official"><tbody><tr><td><b>Jami GPS reys</b></td><td>${T.g}</td><td><b>Jami GPS m³</b></td><td>${T.gM3}</td><td><b>Daftar reys</b></td><td>${T.j}</td><td><b>Daftar−GPS</b></td><td title="${esc(`GPSda bor-u daftarga yozilmagan: ${T.miss} ta reys · Daftarda bor-u GPS tasdiqlamagan: ${T.extra} ta reys — ⚖️ Solishtirish natijasi`)}" style="${clr(T.diff)}">${sgn(T.diff)}</td></tr>
    <tr><td><b>🔄 Yozilmagan mashina</b></td><td title="${esc(`GPSda qatnov qilgan-u, ${period} davrida daftarga birorta ham yozilmagan mashinalar:\n`+lst(R.unrecorded))}" style="color:var(--bad);font-weight:700;cursor:pointer;text-decoration:underline" onclick="showSvodVehicleDetail('${from}','${to}','${dist}')">${R.unrecorded.length} ta</td><td><b>🔄 GPS tasdiqlamagan mashina</b></td><td title="${esc(`Daftarda yozilgan-u, ${period} davrida GPS hech qachon tasdiqlamagan mashinalar:\n`+lst(R.surplus))}" style="color:var(--warn);font-weight:700;cursor:pointer;text-decoration:underline" onclick="showSvodVehicleDetail('${from}','${to}','${dist}')">${R.surplus.length} ta</td><td colspan="4" style="font-size:11px;color:var(--ink2)">(«Solishtirish» tugmasidan — davr bo'yicha noyob davlat raqamlari soni; ustiga bosib batafsilini ko'ring)</td></tr></tbody></table>`;
    const lg=$('svodLogo'), src=document.querySelector('.letterhead img'); if(lg&&src) lg.src=src.src;
  }
  let h='<tr><th>№</th><th>Sana</th><th>GPS reys</th><th>GPS m³</th><th>Daftar reys</th><th>Daftar m³</th><th>Daftar−GPS</th><th>Yozilmagan (mashina)</th><th>Ortiqcha (mashina)</th></tr>';
  R.days.forEach((d,i)=>{
    const tip=esc(tipD(d));
    const link=(n,c)=>n?`<span style="color:var(--${c});font-weight:700;cursor:pointer;text-decoration:underline" onclick="showSvodVehicleDetail('${d.date}','${d.date}','${dist}')">${n}</span>`:'0';
    h+=`<tr><td>${i+1}</td><td>${fmtD(d.date)}</td><td class="num">${d.g}</td><td class="num">${d.gM3}</td><td class="num">${d.j}</td><td class="num">${d.jM3}</td><td class="num" title="${tip}" style="font-weight:700;${clr(d.diff)}">${d.diff===0?'0':sgn(d.diff)}</td><td class="num" title="${tip}">${link(d.badM,'bad')}</td><td class="num" title="${tip}">${link(d.warnM,'warn')}</td></tr>`;
  });
  if($('svodDayTbl')) $('svodDayTbl').innerHTML=h;
  let dh='<tr><th>№</th><th>Tuman</th><th>GPS reys</th><th>GPS m³</th><th>Reys (daftar)</th><th>m³ (daftar)</th><th>Farq (Daftar−GPS)</th></tr>';
  const ids=Object.keys(R.byDist).sort((a,b)=>distName(a).localeCompare(distName(b)));
  ids.forEach((id,i)=>{ const b=R.byDist[id], df=b.extra-b.miss;
    dh+=`<tr><td>${i+1}</td><td>${esc(distName(id))}</td><td class="num">${b.g}</td><td class="num">${b.gM3||0}</td><td class="num">${b.j}</td><td class="num">${b.jM3}</td><td class="num" title="${esc(`GPSda bor-u daftarga yozilmagan: ${b.miss} ta · Daftarda bor-u GPS tasdiqlamagan: ${b.extra} ta`)}" style="${clr(df)}">${df===0?'0':sgn(df)}</td></tr>`; });
  if(ids.length>1) dh+=`<tr class="total"><td></td><td>JAMI</td><td class="num">${T.g}</td><td class="num">${T.gM3}</td><td class="num">${T.j}</td><td class="num">${T.jM3}</td><td class="num">${T.diff===0?'0':sgn(T.diff)}</td></tr>`;
  if($('svodDistTbl')) $('svodDistTbl').innerHTML=dh;
  const note=$('svodNote');
  if(note){
    note.className='msg info show no-print';
    note.innerHTML=(RG.fix?`<b style="color:var(--warn)">⚠️ ${esc(RG.fix)}</b><br>`:'')+`📌 Tanlangan tuman: <b>${esc(dn)}</b> · Davr: <b>${period}</b><br>Hisobotning asosiy raqami: <b>GPS — ${T.g} reys / ${T.gM3} m³</b> (bir xil mashina/geozonada yaqin signallar birlashtirilgan holda). Daftar nazorat uchun yonma-yon ko'rsatildi. <b>«Daftar−GPS»</b> ustuni «⚖️ Solishtirish» jadvalidagi AYNAN o'sha mashina+tuman hisob-kitobidan olinadi: manfiy — GPSda bor-u daftarga yozilmagan qatnovlar, musbat — daftarda bor-u GPS tasdiqlamagan yozuvlar.<br>🔄 <b>Yozilmagan mashina: ${R.unrecorded.length} ta</b> · <b>Ortiqcha mashina: ${R.surplus.length} ta</b> (ustiga sichqonchani olib borsangiz ro'yxati ko'rinadi).`;
  }
}
function svodSetCurrentMonth(){
  const d=new Date(TODAY+'T12:00:00');
  const a=isoLocal(new Date(d.getFullYear(),d.getMonth(),1)), b=isoLocal(new Date(d.getFullYear(),d.getMonth()+1,0));
  if($('svodFrom')) $('svodFrom').value=a; if($('svodTo')) $('svodTo').value=b;
  renderOylikSvod();
}
function showSvodVehicleDetail(from,to,dist){
  const R=svodCompute(from,to,dist||'all');
  const rows=[...R.plates.values()].sort((a,b)=>Math.abs(b.j-b.g)-Math.abs(a.j-a.g)||a.plate.localeCompare(b.plate));
  let ov=$('svodDetailOverlay');
  if(!ov){ ov=document.createElement('div'); ov.id='svodDetailOverlay'; ov.className='overlay'; ov.addEventListener('click',e=>{ if(e.target===ov) ov.classList.remove('show'); }); document.body.appendChild(ov); }
  let h=`<div class="modal"><h3>🔍 Mashinalar bo'yicha batafsil</h3><div class="hint">${fmtD(from)} – ${fmtD(to)} · ${dist==='all'?'Barcha tumanlar':esc(distName(dist))} · jami ${rows.length} ta mashina</div><div style="overflow:auto;max-height:60vh"><table class="data"><tr><th>№</th><th>Davlat raqami</th><th>GPS reys</th><th>Daftar reys</th><th>Farq</th><th>Holat</th></tr>`;
  rows.forEach((p,i)=>{ const df=p.j-p.g; const st=df===0?'<span class="stat s-ok">✅ mos</span>':(df>0?'<span class="stat s-warn">⚠️ daftarda ko\'p</span>':'<span class="stat s-bad">🔴 daftarga yozilmagan</span>');
    h+=`<tr><td>${i+1}</td><td><b>${esc(p.plate)}</b></td><td class="num">${p.g}</td><td class="num">${p.j}</td><td class="num">${df>0?'+'+df:df}</td><td>${st}</td></tr>`; });
  h+=`</table></div><div style="text-align:right;margin-top:12px"><button class="btn ghost" onclick="document.getElementById('svodDetailOverlay').classList.remove('show')">Yopish</button></div></div>`;
  ov.innerHTML=h; ov.classList.add('show');
}
function __printActivePanel(tabKey,panelId,areaId,cls){
  document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x.dataset.t===tabKey));
  document.querySelectorAll('.panel').forEach(p=>p.classList.remove('active'));
  $(panelId).classList.add('active');
  renderTabFast(tabKey);
  if(!inFrame()){
    document.body.classList.add(cls);
    const done=()=>{ document.body.classList.remove(cls); window.removeEventListener('afterprint',done); };
    window.addEventListener('afterprint',done);
    setTimeout(()=>{ try{ window.print(); }catch(e){ done(); } },120);
    return;
  }
  const area=$(areaId)||$(panelId);
  if(!openPrintWindow(cls,`<div class="panel active">${area.outerHTML}</div>`)) printBlockedMsg();
}
function printOylikSvod(){ __printActivePanel('oyliksvod','p-oyliksvod','svodPrintArea','print-svod'); }
function printPDF(){ __printActivePanel('jamlanma','p-jamlanma','reportArea','print-report'); }
function exportOylikSvodExcel(){
  if(!__libXlsx()){ toast('topMsg','Excel kutubxonasi yuklanmadi (internet kerak).','err'); return; }
  const RG=svodRange(), from=RG.from, to=RG.to, dist=$('svodDist').value||'all';
  const R=svodCompute(from,to,dist);
  const wb=XLSX.utils.book_new();
  const a=[['Oylik svod hisoboti',dist==='all'?'Barcha tumanlar':distName(dist)],['Davr',`${fmtD(from)} – ${fmtD(to)}`],[],['№','Sana','GPS reys','GPS m³','Daftar reys','Daftar m³','Daftar−GPS','Yozilmagan (mashina)','Ortiqcha (mashina)']];
  R.days.forEach((d,i)=>a.push([i+1,fmtD(d.date),d.g,d.gM3,d.j,d.jM3,d.diff,d.badM,d.warnM]));
  a.push(['','JAMI',R.tot.g,R.tot.gM3,R.tot.j,R.tot.jM3,R.tot.diff,R.unrecorded.length,R.surplus.length]);
  XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(a),'Kunlar');
  const b=[['№','Tuman','GPS reys','GPS m³','Reys (daftar)','m³ (daftar)','Farq (Daftar−GPS)']];
  Object.keys(R.byDist).forEach((id,i)=>{ const x=R.byDist[id]; b.push([i+1,distName(id),x.g,x.gM3||0,x.j,x.jM3,x.extra-x.miss]); });
  b.push(['','JAMI',R.tot.g,R.tot.gM3,R.tot.j,R.tot.jM3,R.tot.diff]);
  XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(b),'Tumanlar');
  const c=[['Davlat raqami','GPS reys','Daftar reys','Farq']];
  [...R.plates.values()].sort((p,q)=>p.plate.localeCompare(q.plate)).forEach(p=>c.push([p.plate,p.g,p.j,p.j-p.g]));
  XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(c),'Mashinalar');
  XLSX.writeFile(wb,`oylik_svod_${dist}_${from}_${to}.xlsx`);
}
function exportExcel(){
  if(!__libXlsx()){ toast('topMsg','Excel kutubxonasi yuklanmadi (internet kerak).','err'); return; }
  const wb=XLSX.utils.book_new();
  const j=[['Kunlik daftar',CUR.date],[],['№','Tuman','Davlat raqami','Haydovchi','m³','Vaqt','DXSH']];
  let n=0; Object.keys(jDay()).forEach(dist=>(jDay()[dist]||[]).forEach(r=>{ const m=(typeof mchjForPlate==='function')?mchjForPlate(r.plate,dist):null; j.push([++n,distName(dist),r.plate,r.driver||'',+r.m3||0,r.time||'',m?m.name:'']); }));
  XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(j),'Daftar');
  const g=[['Sana','Davlat raqami','Kirish','Chiqish','Geozona']];
  (DB.gps[CUR.date]||[]).forEach(r=>g.push([CUR.date,r.plate,r.tin||'',r.tout||'',r.geozone||'']));
  XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(g),'GPS');
  const s=[['Tuman','Davlat raqami','Daftar reys','Daftar m³','GPS reys','Holat']];
  compareDataForDate(CUR.date,'all').forEach(r=>s.push([distName(r.dist),r.plate,r.jCnt,r.jM3,r.gCnt,r.status==='ok'?'mos':(r.status==='warn'?'daftarda ko\'p':'daftarga yozilmagan')]));
  XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(s),'Solishtirish');
  const v=[['Davlat raqami','Haydovchi','m³','Tuman']];
  Object.keys(DB.vehicles||{}).sort().forEach(p=>{ const x=DB.vehicles[p]; v.push([p,x.driver||'',x.m3||0,x.homeDist?distName(x.homeDist):'']); });
  XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(v),'Mashinalar');
  XLSX.writeFile(wb,`poligon_${CUR.date}.xlsx`);
}

/* ---------- Kutubxonalar fayl ichiga joylangan (internetsiz ham ishlaydi, ishga tushirishni sekinlashtirmaydi) ---------- */
function __runEmbedded(id){
  const el=document.getElementById(id); if(!el) return false;
  let code=el.textContent;
  if(!code.trim()&&el.getAttribute('data-src')){ /* kutubxona alohida faylda: brauzer keşidan darhol olinadi */
    const x=new XMLHttpRequest(); x.open('GET',el.getAttribute('data-src'),false); x.send(null);
    if(!(x.status>=200&&x.status<300)) throw new Error('kutubxona yuklanmadi: '+x.status);
    code=x.responseText;
  }
  const sc=document.createElement('script'); sc.textContent=code;
  document.head.appendChild(sc); sc.remove();
  return true;
}
/* kutubxonalarni sahifa tinch turganda oldindan keşga olib qöyiş (bir marta, keyin keşdan) */
window.addEventListener('load',function(){setTimeout(function(){var go=function(){document.querySelectorAll('script[data-src]').forEach(function(e){try{fetch(e.getAttribute('data-src')).catch(function(){})}catch(x){}})};if(window.requestIdleCallback)requestIdleCallback(go,{timeout:15000});else go();},8000);});
function __libXlsx(){ if(window.XLSX) return true; try{ __runEmbedded('lib-xlsx'); }catch(e){ console.error('XLSX:',e); } window.XLSX_FAILED=!window.XLSX; return !!window.XLSX; }
function __libJsZip(){ if(window.JSZip) return true; try{ __runEmbedded('lib-jszip'); }catch(e){ console.error('JSZip:',e); } return !!window.JSZip; }
function __libH2C(){ if(window.html2canvas) return true; try{ __runEmbedded('lib-html2canvas'); }catch(e){ console.error('html2canvas:',e); } return !!window.html2canvas; }
function __libJsPdf(){ if(window.jspdf&&window.jspdf.jsPDF) return true; try{ __runEmbedded('lib-jspdf'); }catch(e){ console.error('jsPDF:',e); } return !!(window.jspdf&&window.jspdf.jsPDF); }

/* ---------- Siqilgan (gzip) avtosaqlash: baza localStorage kvotasidan katta bo'lganda ---------- */
async function __gzSave(json){
  if(!json||typeof CompressionStream==='undefined') throw new Error('gzip yo\'q');
  const cs=new Blob([json]).stream().pipeThrough(new CompressionStream('gzip'));
  const u=new Uint8Array(await new Response(cs).arrayBuffer());
  let bin=''; for(let i=0;i<u.length;i+=0x8000) bin+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));
  localStorage.setItem('poligonDB_gz',btoa(bin));
}
async function __gzLoad(b64){
  const bin=atob(b64), u=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i);
  const ds=new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'));
  return JSON.parse(await new Response(ds).text());
}
function __restoreGzIfNewer(){
  let b64=null; try{ b64=localStorage.getItem('poligonDB_gz'); }catch(e){}
  if(!b64||typeof DecompressionStream==='undefined') return;
  __gzLoad(b64).then(d=>{
    const t=x=>{ const v=x&&x.meta&&x.meta.savedAt?Date.parse(x.meta.savedAt):NaN; return isNaN(v)?-1:v; };
    if(!d||!(d.districts||d.journal||d.gps)||CUR.unsaved) return;
    if(t(d)>t(DB)){
      DB=normalizeDB(d); window.__pgdbRestoredFrom="shu brauzerdagi siqilgan avtosaqlash xotirasi";
      updSaveHint(); renderAll();
      toast('topMsg',"✅ Ma'lumotlar tiklandi: shu brauzerdagi avtosaqlash (siqilgan) nusxasi.",'ok');
    }
  }).catch(e=>console.error('gz tiklash:',e));
}

/* ==================== ISHGA TUSHIRISH ==================== */
(function initApp(){
  try{ __bootstrapRestoreDB(); }catch(e){ console.error('bootstrapRestoreDB:',e); }
  try{ syncReportDatesFromCurrentDay(); }catch(e){ console.error(e); }
  try{ renderQuickDxsh(); }catch(e){ console.error(e); }
  try{ updSaveHint(); updUndo(); }catch(e){ console.error(e); }
  if(window.__pgdbRestoredFrom){ try{ toast('topMsg',"✅ Ma'lumotlar tiklandi: "+window.__pgdbRestoredFrom+".",'ok'); }catch(e){} }
  // Saqlangan fayldagi eski (qotib qolgan) xabarlar tozalanadi
  ['qVehicleInfo','jMsg'].forEach(id=>{ const e=document.getElementById(id); if(e){ e.classList.remove('show'); e.innerHTML=''; } });
  try{ __restoreGzIfNewer(); }catch(e){ console.error(e); }
  try{
    const __fx=fixCrossDistrictJournal();
    if(__fx) setTimeout(()=>{ try{ toast('topMsg',`🔧 Eski tumanlararo chalkashlik to'g'irlandi: ${__fx} ta qator o'z tumanining to'g'ri davlat raqamiga almashtirildi.`,'ok'); }catch(e){} },900);
  }catch(e){ console.error('fixCrossDistrictJournal:',e); }
  // Dastur eng ko'p ishlatiladigan «Kunlik daftar» bo'limida ochiladi (og'ir oylik svod ishga tushirishni sekinlashtirmasin).
  setTimeout(()=>{ try{ const t=document.querySelector('.tab[data-t=daftar]'); if(t) t.click(); else renderAll(); }catch(e){ console.error('init:',e); try{renderAll();}catch(_){} } },0);
})();

