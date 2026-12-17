
(function(){
  window.pmMergeDB=function(dst,src){
    var st={journal:0,gpsDays:0,gpsRows:0,visits:0,photos:0,vehicles:0};
    dst.journal=dst.journal||{};dst.gps=dst.gps||{};dst.visits=dst.visits||{};
    Object.keys(src.journal||{}).forEach(function(d){if(!dst.journal[d]){dst.journal[d]=src.journal[d];st.journal++;}});
    Object.keys(src.gps||{}).forEach(function(d){
      var a=src.gps[d]||[];if(!a.length)return;
      if(!dst.gps[d]||!dst.gps[d].length){dst.gps[d]=a.slice();st.gpsDays++;st.gpsRows+=a.length;return;}
      var seen={};dst.gps[d].forEach(function(x){seen[gpsSig(x.plate,x.tin,x.geozone)]=1;});
      a.forEach(function(x){var k=gpsSig(x.plate,x.tin,x.geozone);if(!seen[k]){seen[k]=1;dst.gps[d].push(x);st.gpsRows++;}});
    });
    Object.keys(src.visits||{}).forEach(function(dist){
      var a=src.visits[dist]||[];dst.visits[dist]=dst.visits[dist]||[];var seen={};
      var key=function(v){return vkey(v.plate)+'|'+(v.tin?v.tin.date+' '+v.tin.time:'')+'|'+(v.geozone||'');};
      dst.visits[dist].forEach(function(v){seen[key(v)]=1;});
      a.forEach(function(v){var k=key(v);if(!seen[k]){seen[k]=1;dst.visits[dist].push(v);st.visits++;}});
    });
    Object.keys(src.staffPhoto||{}).forEach(function(k){dst.staffPhoto=dst.staffPhoto||{};if(!dst.staffPhoto[k]){dst.staffPhoto[k]=src.staffPhoto[k];st.photos++;}});
    Object.keys(src.vehicles||{}).forEach(function(k){dst.vehicles=dst.vehicles||{};var ex=Object.keys(dst.vehicles).some(function(x){return vkey(x)===vkey(k);});if(!ex){dst.vehicles[k]=src.vehicles[k];st.vehicles++;}});
    try{window.__pgWialon&&window.__pgWialon.bustMerged&&window.__pgWialon.bustMerged();}catch(e){}
    try{invalidateVisitCache();}catch(e){}
    return st;
  };
  function nowCounts(){var j=Object.keys(DB.journal||{}).length,g=Object.keys(DB.gps||{}).filter(function(d){return (DB.gps[d]||[]).length;}).length,v=0;Object.keys(DB.visits||{}).forEach(function(k){v+=(DB.visits[k]||[]).length;});return {j:j,g:g,v:v};}
  function rng(a){a=a.sort();return a.length?a[0]+' — '+a[a.length-1]:'—';}
  function esc2(s){return String(s).replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c];});}
  function stTxt(st){return 'Qo\'shildi: daftar '+st.journal+' kun, GPS '+st.gpsDays+' yangi kun (+'+st.gpsRows+' qator), tashrif '+st.visits+', rasm '+st.photos+', mashina '+st.vehicles+'.';}
  window.pmRecoverOpen=function(){
    var old=document.getElementById('pmRecM');if(old)old.remove();
    var m=document.createElement('div');m.id='pmRecM';
    m.style.cssText='position:fixed;inset:0;z-index:2147483200;background:rgba(0,6,20,.62);display:grid;place-items:center;padding:14px;backdrop-filter:blur(3px)';
    var c=nowCounts();
    m.innerHTML='<div style="background:var(--pm-s1,#fff);color:var(--pm-t0,#10202a);border:1px solid rgba(var(--pm-w,14,62,84),.25);border-radius:22px;width:min(760px,96vw);max-height:92vh;overflow:auto;padding:20px 22px;box-shadow:0 30px 90px rgba(0,0,0,.5)">'
    +'<div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h2 style="margin:0;font-size:21px">🛟 Ma\'lumotni tiklash</h2><button class="btn ghost sm" id="pmRecX">✕ Yopish</button></div>'
    +'<div id="pmRecNow" style="margin:10px 0;padding:10px 12px;border-radius:12px;background:rgba(var(--pm-w,14,62,84),.07)">Dasturda hozir: <b>'+c.j+' kun daftar</b>, <b>'+c.g+' kun GPS</b>, <b>'+c.v+' tashrif yozuvi</b>.</div>'
    +'<div style="margin:6px 0 12px;font-size:13.5px;line-height:1.5;color:var(--pm-t1,#47636d)">Bu vosita hech narsani <b>o\'chirmaydi</b> va almashtirmaydi — faqat dasturda <b>yo\'q</b> ma\'lumotni qo\'shadi. Avval bulutni tekshiring.</div>'
    +'<div style="border:1px solid rgba(var(--pm-w,14,62,84),.2);border-radius:14px;padding:12px;margin-bottom:12px"><b>1) ☁️ Bulutdan tiklash (tavsiya)</b><div style="font-size:13px;margin:4px 0 8px;color:var(--pm-t1,#47636d)">Bulutdagi barcha daftar, GPS va tashriflar o\'qiladi (ro\'yxatga qaramasdan), dasturda yo\'q bo\'lganlari qo\'shiladi.</div><button class="btn" id="pmRecScan">☁️ Bulutni tekshirish</button><div id="pmRecCloud" style="margin-top:10px;font-size:13.5px;line-height:1.55"></div></div>'
    +'<div style="border:1px solid rgba(var(--pm-w,14,62,84),.2);border-radius:14px;padding:12px"><b>2) 📂 Zaxira fayldan birlashtirib tiklash</b><div style="font-size:13px;margin:4px 0 8px;color:var(--pm-t1,#47636d)">Oldin «💾 Saqlash (fayl)» yoki «🗂 Saqlash (dastur+ma\'lumot)» bilan olingan fayl (<code>poligon_nazorat_dastur_…json</code> yoki <code>.html</code>) — Yuklamalar (Downloads) papkasidan qidiring. Joriy ma\'lumot o\'chmaydi, fayldagisi qo\'shiladi. (Oddiy «Faylni ochish» tugmasini ishlatmang — u hammasini almashtiradi.)</div><input type="file" id="pmRecFile" accept=".json,.html,.htm"><div id="pmRecFileMsg" style="margin-top:8px;font-size:13.5px"></div></div>'
    +'<div id="pmRecMsg" style="margin-top:12px;font-size:14px;font-weight:700"></div></div>';
    document.body.appendChild(m);
    document.getElementById('pmRecX').onclick=function(){m.remove();};
    var cloudDocs=null;
    document.getElementById('pmRecScan').onclick=async function(){
      var box=document.getElementById('pmRecCloud'),btn=this;btn.disabled=true;box.innerHTML='⏳ Bulutdagi hujjatlar o\'qilmoqda… (bir necha soniya)';
      try{
        if(!window.__pgRecoverScan)throw new Error('bulut hali ulanmagan — tizimga kirib, sahifa to\'liq yuklanishini kuting');
        cloudDocs=await window.__pgRecoverScan();
        var J=[],G=[],V=0,P=0;cloudDocs.forEach(function(v,id){var p=id.split('/');if(p[0]==='journal')J.push(p[1]);else if(p[0]==='gps'){if(v.d&&String(v.d).length>2)G.push(p[1]);}else if(p[0]==='visits')V++;else if(p[0]==='photos')P++;});
        var mj=J.filter(function(d){return !(DB.journal||{})[d];}),mg=G.filter(function(d){return !((DB.gps||{})[d]&&DB.gps[d].length);});
        box.innerHTML='Bulutda: <b>'+J.length+' kun daftar</b> ('+rng(J.slice())+'), <b>'+G.length+' kun GPS</b> ('+rng(G.slice())+'), tashrif bo\'laklari: '+V+'.<br>Dasturda <b>yo\'q</b>: <b>'+mj.length+' kun daftar</b>, <b>'+mg.length+' kun GPS</b> (tashrif va GPS qatorlari kunlar ichida ham tekshiriladi).'
          +'<div style="margin-top:8px"><button class="btn" id="pmRecApply">✅ Bulutdagini birlashtirib tiklash</button></div>';
        document.getElementById('pmRecApply').onclick=async function(){
          this.disabled=true;var ms=document.getElementById('pmRecMsg');ms.textContent='⏳ Qo\'shilmoqda…';
          try{var st=await window.__pgRecoverApply(cloudDocs);var c2=nowCounts();ms.innerHTML='✅ Tayyor. '+stTxt(st)+'<br>Endi dasturda: <b>'+c2.j+' kun daftar</b>, <b>'+c2.g+' kun GPS</b>, <b>'+c2.v+' tashrif</b>. Bulutga saqlanmoqda — sahifani yopmang.';var nw=document.getElementById('pmRecNow');if(nw)nw.innerHTML='Dasturda hozir: <b>'+c2.j+' kun daftar</b>, <b>'+c2.g+' kun GPS</b>, <b>'+c2.v+' tashrif yozuvi</b>.';}
          catch(e){ms.style.color='#d33d3d';ms.textContent='❌ '+(e.message||e);}
        };
      }catch(e){box.innerHTML='<span style="color:#d33d3d">❌ '+esc2(e.message||e)+'</span>';}
      btn.disabled=false;
    };
    document.getElementById('pmRecFile').onchange=function(){
      var f=this.files&&this.files[0],inp=this,msg=document.getElementById('pmRecFileMsg');if(!f)return;
      var rd=new FileReader();
      rd.onload=function(e){
        try{
          var text=String(e.target.result||''),data;
          var isHtml=/<!DOCTYPE html>|<html[\s>]/i.test(text.slice(0,2000))||/\.html?$/i.test(f.name);
          if(isHtml){var mm=text.match(/<script[^>]*id=["']pgdb-embed["'][^>]*>([\s\S]*?)<\/script>/i);if(!mm)throw new Error('faylda dastur ma\'lumoti topilmadi');data=JSON.parse(mm[1]);}else data=JSON.parse(text);
          var J=Object.keys(data.journal||{}).length,G=Object.keys(data.gps||{}).length;
          if(!J&&!G&&!Object.keys(data.visits||{}).length)throw new Error('fayl bo\'sh yoki noto\'g\'ri turdagi');
          try{snap('Fayldan birlashtirib tiklash');}catch(x){}
          var proc=function(){var st=window.pmMergeDB(DB,data);try{dirty();}catch(x){}try{renderAll();}catch(x){}var c2=nowCounts();msg.innerHTML='✅ '+esc2(f.name)+' ('+J+' kun daftar, '+G+' kun GPS). '+stTxt(st)+'<br>Endi dasturda: <b>'+c2.j+' kun daftar</b>, <b>'+c2.g+' kun GPS</b>.';var nw=document.getElementById('pmRecNow');if(nw)nw.innerHTML='Dasturda hozir: <b>'+c2.j+' kun daftar</b>, <b>'+c2.g+' kun GPS</b>, <b>'+c2.v+' tashrif yozuvi</b>.';};
          proc();
        }catch(err){msg.style.color='#d33d3d';msg.textContent='❌ '+(err.message||err);}
        inp.value='';
      };
      rd.readAsText(f);
    };
  };
  /* sidebar tugmasi, Sozlamalar kartasi va "bulutda ko'proq" ogohlantirishi */
  function ensure(){
    var sb=document.querySelector('.sb-btns');
    if(sb&&!document.getElementById('pmRecBtn')){var b=document.createElement('button');b.type='button';b.id='pmRecBtn';b.className='btn ghost sm';b.style.cssText='width:100%;margin-top:6px';b.textContent='🛟 Ma\'lumotni tiklash';b.onclick=window.pmRecoverOpen;sb.parentNode.insertBefore(b,sb.nextSibling);}
    var sp=document.getElementById('p-soz');
    if(sp&&!document.getElementById('pmRecCard')){var d=document.createElement('div');d.id='pmRecCard';d.className='card';d.innerHTML='<h3 style="margin:0 0 6px">🛟 Ma\'lumotni tiklash</h3><div class="hint" style="margin-bottom:8px">Kunlar yoki GPS ko\'rinmay qolsa: bulutdagi va zaxira fayldagi ma\'lumotni dasturga <b>birlashtirib</b> tiklaydi (hech narsani o\'chirmaydi).</div><button class="btn" onclick="pmRecoverOpen()">🛟 Tiklash oynasini ochish</button>';sp.insertBefore(d,sp.firstChild);}
  }
  var gapDone=false;
  function gapBar(cj,cg,lj,lg){
    if(document.getElementById('pmGapBar'))return;
    var b=document.createElement('div');b.id='pmGapBar';
    b.style.cssText='position:fixed;left:0;right:0;top:0;z-index:2147483100;background:#b3342f;color:#fff;font:700 13.5px system-ui,sans-serif;padding:9px 14px;display:flex;gap:12px;align-items:center;justify-content:center;flex-wrap:wrap;text-align:center';
    b.innerHTML='<span>⚠️ Bulutda ma\'lumot ko\'proq: daftar '+cj+' kun (dasturda '+lj+'), GPS '+cg+' kun (dasturda '+lg+').</span><button class="btn sm" style="background:#fff;color:#b3342f" id="pmGapGo">🛟 Tiklash</button><button class="btn ghost sm" style="color:#fff;border-color:rgba(255,255,255,.6)" id="pmGapX">✕</button>';
    document.body.appendChild(b);
    document.getElementById('pmGapGo').onclick=function(){b.remove();window.pmRecoverOpen();};
    document.getElementById('pmGapX').onclick=function(){b.remove();};
  }
  async function gapCheck(){
    if(gapDone)return;var fb=document.getElementById('fbNow');
    if(!(fb&&fb.style.display&&fb.style.display!=='none'&&typeof DB!=='undefined'&&DB&&window.__pgCloudCounts))return;
    gapDone=true;
    try{
      var cc=await window.__pgCloudCounts();if(!cc)return;
      var c=nowCounts();
      if(cc.journal>c.j+2||cc.gps>c.g+2)gapBar(cc.journal,cc.gps,c.j,c.g);else{try{localStorage.setItem('pgKnown',JSON.stringify({j:c.j,g:c.g}));}catch(e){}}
    }catch(e){}
  }
  setInterval(function(){try{ensure();gapCheck();}catch(e){}},3000);
})();
