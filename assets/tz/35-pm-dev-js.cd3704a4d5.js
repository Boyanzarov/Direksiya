
(function(){
  /* ===== Kirgan qurilmalar: «Boshqa qurilmalarni chiqarish» (shu qurilma qoladi) + ochiq qolgan oynalar nazorati ===== */
  var LS=localStorage,SS=sessionStorage,PATH='devices/owner',BEAT_MS=240000,ACTIVE_MS=720000;
  function rnd(){return Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-4);}
  var devId=LS.getItem('pgDevId');if(!devId){devId='d'+rnd();try{LS.setItem('pgDevId',devId);}catch(e){}}
  var sid=SS.getItem('pgSid');if(!sid){sid='s'+rnd();try{SS.setItem('pgSid',sid);}catch(e){}}
  function standalone(){try{return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;}catch(e){return false;}}
  function devName(){var ua=navigator.userAgent||'',br=/Edg\//.test(ua)?'Edge':/OPR\//.test(ua)?'Opera':/YaBrowser/.test(ua)?'Yandex':/Firefox/.test(ua)?'Firefox':/Chrome\//.test(ua)?'Chrome':/Safari/.test(ua)?'Safari':'Brauzer',os=/Android/.test(ua)?'Android':/iPhone|iPad/.test(ua)?'iPhone':/Windows/.test(ua)?'Windows':/Mac OS/.test(ua)?'Mac':/Linux/.test(ua)?'Linux':'';return br+(os?' · '+os:'')+(standalone()?' (ilova)':'');}
  var NAME=devName(),S=null,ref=null,F=null,unsub=null,state={d:{},seen:0},started=false,blocked=false,beatT=0,lastBeat=0;
  function now(){return Date.now();}
  function myAct(){try{return now()-(window.__pgIdleMs?window.__pgIdleMs():0);}catch(e){return now();}}
  function ago(ts){var s=Math.max(0,Math.round((now()-ts)/1000));return s<60?'hozirgina':s<3600?Math.floor(s/60)+' daq. oldin':Math.floor(s/3600)+' soat oldin';}
  function others(){var l=state.d.list||{},out=[];Object.keys(l).forEach(function(id){if(id===sid)return;var e=l[id]||{};if(now()-(+e.t||0)<ACTIVE_MS)out.push({id:id,dev:e.d,n:e.n||'?',t:+e.t||0,same:e.d===devId});});return out.sort(function(a,b){return b.t-a.t;});}
  /* ---- bazaga yozish ---- */
  async function beat(){
    if(!F||!ref||blocked)return;
    try{var upd={};var l=state.d.list||{};Object.keys(l).forEach(function(id){if(id!==sid&&now()-(+(l[id]||{}).t||0)>3*86400000)upd[id]=F.deleteField();});
      upd[sid]={d:devId,n:NAME,t:now(),a:myAct()};await F.setDoc(ref,{list:upd},{merge:true});lastBeat=now();}catch(e){}
  }
  async function kickOthers(){
    if(!F||!ref)throw new Error('Ulanmagan');
    var snap=await F.getDoc(ref),d=snap.exists()?snap.data():{},E=(+d.epoch||0)+1,l=d.list||{};
    var upd={epoch:E,keepSid:sid,keepDev:devId,at:now(),by:NAME};
    Object.keys(l).forEach(function(id){var e=l[id]||{};if(e.d&&e.d!==devId)upd['kicked.'+e.d]=E;if(id!==sid)upd['list.'+id]=F.deleteField();});
    try{await F.updateDoc(ref,upd);}catch(e){var nested={epoch:E,keepSid:sid,keepDev:devId,at:now(),by:NAME,kicked:{},list:{}};Object.keys(l).forEach(function(id){var e2=l[id]||{};if(e2.d&&e2.d!==devId)nested.kicked[e2.d]=E;});nested.list[sid]={d:devId,n:NAME,t:now()};await F.setDoc(ref,nested,{merge:true});}
    SS.setItem('pgTabE',String(E));LS.setItem('pgDevLE',String(E));blocked=false;hideOv();
    return E;
  }
  /* ---- oynalar ---- */
  function ov(){var o=document.getElementById('pmDevOv');if(!o){o=document.createElement('div');o.id='pmDevOv';o.innerHTML='<div class="box"></div>';document.body.appendChild(o);}return o;}
  function showOv(h,p,btns){var o=ov(),b=o.querySelector('.box');b.innerHTML='<h3></h3><p></p>';b.querySelector('h3').textContent=h;b.querySelector('p').textContent=p;(btns||[]).forEach(function(x){var e=document.createElement('button');e.type='button';e.textContent=x[0];if(x[2])e.className=x[2];e.onclick=x[1];b.appendChild(e);});o.classList.add('on');}
  function hideOv(){var o=document.getElementById('pmDevOv');if(o)o.classList.remove('on');}
  async function kickedOut(){
    if(window.__pgDevOut)return;window.__pgDevOut=true;
    showOv('Bu qurilmadan chiqarildingiz','Boshqa qurilmada «Boshqa qurilmalarni chiqarish» bosildi. Bir necha soniyadan keyin kirish ekraniga o\'tasiz; kerak bo\'lsa qayta kiring.',[]);
    try{if(window.CUR&&CUR.unsaved){var nb=document.getElementById('fbNow');if(nb)nb.click();await new Promise(function(r){setTimeout(r,4000);});}}catch(e){}
    try{var u={};u['kicked.'+devId]=F.deleteField();u['list.'+sid]=F.deleteField();await F.updateDoc(ref,u);}catch(e){}
    try{LS.removeItem('pgDevLE');SS.removeItem('pgTabE');}catch(e){}
    try{var ob=document.getElementById('fbOut');if(ob)ob.click();else location.reload();}catch(e){location.reload();}
  }
  function blockTab(){
    if(blocked)return;blocked=true;
    showOv('Bu oyna endi faol emas','Boshqa oynada ish davom etyapti. Ikki oynada bir vaqtda ishlash ma\'lumot bir-biriga urilib, sahifa o\'zi yangilanib ketishiga sabab bo\'ladi.',[
      ['✅ Shu oynada ishlash',function(){kickOthers().then(function(){location.reload();}).catch(function(e){alert('Bo\'lmadi: '+(e&&e.message||e));});}],
      ['Bu oynani yopish',function(){try{window.close();}catch(e){}showOv('Oynani yoping','Brauzer o\'zi yopmadi: bu oynani qo\'lda yoping.',[]);},'g']
    ]);
  }
  /* ---- ogohlantirish paneli ---- */
  function bar(){var b=document.getElementById('pmDevBar');if(!b){b=document.createElement('div');b.id='pmDevBar';document.body.appendChild(b);}return b;}
  function paintBar(){
    try{
      var o=others(),b=bar(),key=o.map(function(x){return x.id;}).sort().join(',');
      if(!o.length||blocked||SS.getItem('pgDevBanX')===key){b.classList.remove('on');return;}
      var txt=o.slice(0,3).map(function(x){return x.n+(x.same?' (shu qurilmaning boshqa oynasi)':'')+' · '+ago(x.t);}).join('; ');
      b.innerHTML='<span>⚠️ Boshqa joyda ham kirilgan: <b></b>. Sahifa o\'zi yangilanishi shundan bo\'lishi mumkin.</span><button type="button" class="k">🚪 Boshqalarni chiqarish</button><button type="button" class="x">✕</button>';
      b.querySelector('b').textContent=txt;
      b.querySelector('.k').onclick=doKick;b.querySelector('.x').onclick=function(){SS.setItem('pgDevBanX',key);b.classList.remove('on');};
      b.classList.add('on');
    }catch(e){}
  }
  async function doKick(){
    var o=others();if(!confirm('Boshqa qurilmalar va oynalar ('+(o.length||'hammasi')+') tizimdan chiqariladi. Shu qurilma qoladi. Davom etasizmi?'))return;
    try{await kickOthers();var b=document.getElementById('pmDevBar');if(b)b.classList.remove('on');var st=document.getElementById('pmDevSt');if(st)st.textContent='✅ Boshqa qurilmalar chiqarildi.';paintCard();}catch(e){alert('Bo\'lmadi: '+(e&&e.message||e));}
  }
  /* ---- Sozlamalar kartasi ---- */
  function card(){
    try{
      if(window.__pgRole==='staff')return;var sp=document.getElementById('p-soz');if(!sp)return;
      var ex=document.getElementById('pmDevCard');
      if(ex){if(sp.firstElementChild!==ex&&(ex.__mv||0)<4){ex.__mv=(ex.__mv||0)+1;sp.insertBefore(ex,sp.firstChild);}return;}
      var d=document.createElement('div');d.id='pmDevCard';d.className='card';
      d.innerHTML='<h3 style="margin:0 0 6px">📱 Kirgan qurilmalar</h3><div class="hint" style="margin-bottom:8px">Bir nechta qurilma yoki oynada bir vaqtda ishlasangiz, ma\'lumotlar bir-biriga urilib, sahifa o\'zi yangilanib ketadi. Boshqa qurilmalarda ochiq qolgan seansni shu yerdan yopasiz: <b>shu qurilma qoladi</b>.</div><div id="pmDevL"></div><button class="btn" type="button" id="pmDevKick" style="margin-top:8px">🚪 Boshqa qurilmalarni chiqarish</button><div id="pmDevSt" class="hint" style="margin-top:8px;font-weight:700"></div>';
      sp.insertBefore(d,sp.firstChild);d.querySelector('#pmDevKick').onclick=doKick;paintCard();
    }catch(e){}
  }
  function paintCard(){
    var L=document.getElementById('pmDevL');if(!L)return;
    var l=state.d.list||{},rows=[{id:sid,n:NAME,t:now(),me:true}];
    Object.keys(l).forEach(function(id){if(id!==sid){var e=l[id]||{};if(now()-(+e.t||0)<7*86400000)rows.push({id:id,n:e.n||'?',t:+e.t||0,same:e.d===devId});}});
    L.innerHTML='';rows.sort(function(a,b){return (b.me?1:0)-(a.me?1:0)||b.t-a.t;}).forEach(function(r){var on=r.me||now()-r.t<ACTIVE_MS,e=document.createElement('div');e.className='dv'+(on?' on':'');e.innerHTML='<i></i><b></b><small></small>'+(r.me?'<em>shu oyna</em>':'');e.querySelector('b').textContent=r.n+(r.same&&!r.me?' (shu qurilmaning boshqa oynasi)':'');e.querySelector('small').textContent=r.me?'hozir':ago(r.t);L.appendChild(e);});
    var k=document.getElementById('pmDevKick');if(k)k.disabled=false;
  }
  /* ---- kuzatuv ---- */
  function onDoc(snap){
    var d=(snap&&snap.exists&&snap.exists())?snap.data():{};state.d=d||{};state.seen=now();var E=+d.epoch||0;
    if(LS.getItem('pgDevLE')===null)LS.setItem('pgDevLE',String(E));
    if(SS.getItem('pgTabE')===null)SS.setItem('pgTabE',String(E));
    var myDev=+LS.getItem('pgDevLE'),myTab=+SS.getItem('pgTabE');
    var k=d.kicked&&d.kicked[devId];
    if(k&&+k>myDev){kickedOut();return;}
    if(E>myTab){
      if(d.keepSid===sid){SS.setItem('pgTabE',String(E));}
      else if(d.keepDev===devId){blockTab();}
      else{SS.setItem('pgTabE',String(E));}
    }
    paintBar();paintCard();
  }
  function start(){
    if(started)return;
    try{
      if(window.__pgRole==='staff'||!window.__pgRole)return;
      var nb=document.getElementById('fbNow');if(!nb||getComputedStyle(nb).display==='none')return;
      if(typeof window.__pgFS!=='function')return;var x=window.__pgFS();if(!x||!x.F||!x.fs)return;
      F=x.F;ref=F.doc(x.fs,PATH);started=true;
      unsub=F.onSnapshot(ref,onDoc,function(){});
      beat();beatT=setInterval(function(){if(!document.hidden||now()-lastBeat>2.5*BEAT_MS)beat();},BEAT_MS);
      document.addEventListener('visibilitychange',function(){if(!document.hidden&&now()-lastBeat>60000)beat();});
    }catch(e){}
  }
  /* chiqishda o'z yozuvini olib tashlash va eslab qolgan raqamlarni tozalash */
  function wrapBye(){
    try{
      if(window.__pgBye&&!window.__pgBye.__dev){var prev=window.__pgBye;window.__pgBye=function(){var p;try{p=prev();}catch(e){}var job=Promise.resolve(p).then(function(){try{LS.removeItem('pgDevLE');SS.removeItem('pgTabE');}catch(e){}if(F&&ref&&navigator.onLine!==false){var u={};u['list.'+sid]=F.deleteField();return F.updateDoc(ref,u).catch(function(){});}});return Promise.race([job,new Promise(function(r){setTimeout(r,800);})]);};window.__pgBye.__dev=1;}
      if(!window.__pgOnUser||!window.__pgOnUser.__dev){var po=window.__pgOnUser;window.__pgOnUser=function(u){try{if(!u){LS.removeItem('pgDevLE');SS.removeItem('pgTabE');}}catch(e){}if(po)return po.apply(this,arguments);};window.__pgOnUser.__dev=1;}
    }catch(e){}
  }
  setInterval(function(){wrapBye();start();card();if(started){paintBar();paintCard();}},2500);
  /* yetakchi: eng oxirgi faol (ishlatilgan) oyna — Wialon arxivini faqat shu o'qiydi va yozadi */
  function isLeader(){
    if(!started||!state.seen||blocked)return !blocked;
    var l=state.d.list||{},me=myAct(),best=null;
    Object.keys(l).forEach(function(id){if(id===sid)return;var e=l[id]||{};if(now()-(+e.t||0)>ACTIVE_MS)return;var a=+e.a||0;if(a>me+5000||(Math.abs(a-me)<=5000&&id<sid))best=id;});
    return !best;
  }
  function activity(){if(started&&!blocked&&now()-lastBeat>20000)beat();}
  window.__pgDev={beat:beat,isLeader:isLeader,activity:activity,known:function(){return started&&!!state.seen;},sid:sid,devId:devId,name:NAME,kick:kickOthers,state:function(){return state;},others:others,start:start};
})();
