
(function(){
var $=function(i){return document.getElementById(i);};
var DEF='https://direksiyapoligonbot.rumaysoyim.workers.dev';
function url(){return (((DB.meta||{}).tgUrl)||DEF).trim().replace(/\/$/,'');}
function st(m){var e=$('tgStatus');if(e)e.textContent=m;}
async function call(path,opt){
  var tok=await window.__fbToken();opt=opt||{};opt.headers=Object.assign({Authorization:'Bearer '+tok},opt.headers||{});
  var r=await fetch(url()+path,opt),j={};try{j=await r.json();}catch(e){}
  if(!r.ok||!j.ok)throw new Error(j.error||('Server: '+r.status));return j;
}
function mode(){return (DB.meta||{}).tgRem||'4';}
function dueTime(){var m=mode();if(m==='0')return 0;if(m==='test')return Date.now()+2*60*1000;if(m==='tom'){var d=new Date();d.setDate(d.getDate()+1);d.setHours(9,0,0,0);return d.getTime();}var h=+m;if(!(h>=1&&h<=24))h=4;return Date.now()+h*3600*1000;}
window.__pgRemind=async function(distId,date,p){
  var due=dueTime();if(!due)return;
  var note;
  try{await call('/remind',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:date+'_'+distId,due:due,date:date,dist:distId,label:p.label,n:p.rows.length,m:p.bad.length,items:p.rows.map(function(r){return {plate:r.plate,tin:r.tin};})})});
    note=' · eslatma: '+(mode()==='tom'?'ertaga 09:00':mode()==='test'?'2 daqiqadan keyin (sinov)':((+mode()>=1&&+mode()<=24?+mode():4)+' soatdan keyin'));}
  catch(e){note=' · ⚠️ eslatma saqlanmadi ('+(e.message||e)+')';}
  setTimeout(function(){var e=$('tgStatus');if(e)e.textContent+=note;},150);
};
var asked={};
function apply(r){
  try{snap('Telegram tasdig\'i: '+r.label+' '+r.date,'day');}catch(e){}
  DB.journal[r.date]=DB.journal[r.date]||{};var arr=DB.journal[r.date][r.dist]=DB.journal[r.date][r.dist]||[];
  (r.items||[]).forEach(function(it){var v=(DB.vehicles||{})[it.plate]||{},mj=null;try{mj=mchjForPlate(it.plate,r.dist);}catch(e){}
    arr.push({plate:it.plate,driver:v.driver||'',m3:+v.m3||7,time:String(it.tin||'').slice(0,5),dxshId:(mj&&mj.id)?mj.id:''});});
  dirty();try{renderAll();}catch(e){}
  st('✅ '+r.label+' '+ddmm(r.date)+': '+(r.items||[]).length+' ta qatnov daftarga qo\'shildi (Ortga qaytarish mumkin).');
}
async function handle(r){
  var pl={},n=(r.items||[]).length;(r.items||[]).forEach(function(x){pl[x.plate]=(pl[x.plate]||0)+1;});
  var keys=Object.keys(pl),lines=keys.slice(0,12).map(function(k){return k+(pl[k]>1?' ×'+pl[k]:'');}).join(', ')+(keys.length>12?' …':'');
  if(!confirm('Telegramda «Yozildi» deb tasdiqlandi:\n'+r.label+' — '+ddmm(r.date)+'\n'+n+' ta qatnov ('+keys.length+' ta mashina) kunlik daftarga qo\'shilsinmi?\n\n'+lines+'\n\n«Bekor qilish» bosilsa bu so\'rov o\'chiriladi va qayta so\'ralmaydi (daftarni keyin Solishtirish → «GPS bo\'yicha daftarni to\'ldirish» orqali to\'ldirish mumkin).')){
    try{await call('/ack',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:r.id})});}catch(e){}
    return;
  }
  apply(r);
  try{await call('/ack',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:r.id})});}catch(e){}
}
window.__pgPollResults=async function(){
  if(typeof DB==='undefined'||!window.__fbToken)return;
  try{ if(window.matchMedia&&window.matchMedia('(max-width:800px)').matches)return; }catch(e){}
  try{var j=await call('/results');
    for(var i=0;i<j.items.length;i++){var r=j.items[i];if(r.status!=='ok'||asked[r.id])continue;asked[r.id]=1;await handle(r);}
  }catch(e){}
};
function ui(){
  var tm=$('tgMode');if(!tm||$('tgRem'))return;var row=tm.parentNode;
  var d=document.createElement('div');d.className='row';d.style.cssText='gap:10px;align-items:center;margin:4px 0';
  d.innerHTML='<label>Eslatma («Yozildi / Yozilmadi»):</label><select id="tgRem"><option value="3">⏰ 3 soatdan keyin</option><option value="4">⏰ 4 soatdan keyin</option><option value="5">⏰ 5 soatdan keyin</option><option value="6">⏰ 6 soatdan keyin</option><option value="tom">🌅 Ertaga 09:00 da</option><option value="test">🧪 2 daqiqadan keyin (sinov)</option><option value="0">🔕 O\'chiq</option></select>';
  row.parentNode.insertBefore(d,row.nextSibling);
  $('tgRem').onchange=function(){DB.meta.tgRem=this.value;dirty();};
}
function fill(){var s=$('tgRem');if(s&&typeof DB!=='undefined')s.value=(DB.meta||{}).tgRem||'4';}
var ra=window.renderAll;if(typeof ra==='function')window.renderAll=function(){var r=ra.apply(this,arguments);try{ui();fill();}catch(e){}return r;};
window.addEventListener('load',function(){try{ui();fill();}catch(e){}setInterval(function(){if(!document.hidden)window.__pgPollResults();},900000);});/* KV tejash: 15 daqiqada bir va faqat oyna ko'rinib turganda */
})();
