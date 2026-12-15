
(function(){
  function isStaff(){return window.__pgRole==='staff';}
  function E(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  var CSS='.dfs-t{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:8px 0 12px}'
   +'.dfs-k{border:1px solid var(--pm-bord,rgba(150,185,255,.2));background:var(--pm-surface,rgba(255,255,255,.04));border-radius:16px;padding:10px 12px;text-align:center}'
   +'.dfs-k b{display:block;font-size:26px;font-weight:800;line-height:1.15;color:var(--pm-t0,#eaf1ff)}.dfs-k span{font-size:12px;font-weight:700;color:var(--pm-t2,#8294b8)}'
   +'.dfs-k.g{border-color:rgba(52,211,153,.6)}.dfs-k.r{border-color:rgba(255,107,122,.65)}.dfs-k.y{border-color:rgba(241,178,74,.7)}.dfs-k.b{border-color:rgba(77,141,255,.6)}'
   +'.dfs-tb{width:100%;border-collapse:collapse}.dfs-tb th,.dfs-tb td{padding:7px 9px;border-bottom:1px solid rgba(var(--pm-w,150,185,255),.12);text-align:center;font-size:13px}.dfs-tb th{font-size:11.5px;text-transform:uppercase;letter-spacing:.06em;color:var(--pm-t2,#8294b8)}'
   +'.dfs-tb td:first-child,.dfs-tb th:first-child{text-align:left}.dfs-tb tr.dfs-r{cursor:pointer}.dfs-tb tr.dfs-r:hover td{background:rgba(var(--pm-w,150,185,255),.07)}.dfs-tb tr.dfs-sel td{background:rgba(25,211,193,.12);font-weight:800}'
   +'.dfs-tb tr.dfs-sum td{font-weight:800;border-top:2px solid rgba(var(--pm-w,150,185,255),.3)}'
   +'.dfs-d{border:1px solid rgba(var(--pm-w,150,185,255),.2);border-radius:14px;padding:8px 12px;margin:8px 0}.dfs-d>summary{cursor:pointer;font-weight:800}'
   +'.gcnt{margin-left:5px;font-size:11px;font-weight:800;padding:1px 7px;border-radius:999px;border:1px solid currentColor;opacity:.95}.gcnt.eq{color:#34d399}.gcnt.mi{color:#f1b24a}.gcnt.ex{color:#ff6b7a}'
   +'@media (max-width:800px){.dfs-tb{font-size:12px}.dfs-tb th,.dfs-tb td{padding:6px 5px}.dfs-wrap{overflow-x:auto}}';
  var st=document.createElement('style');st.id='pm-dfsum-css';st.textContent=CSS;document.head.appendChild(st);
  function agg(rows){var a={j:0,g:0,ok:0,noG:0,miss:0,vJ:0,vNo:0};rows.forEach(function(r){var j=r.jCnt||0,g=r.gCnt||0;a.j+=j;a.g+=g;a.ok+=Math.min(j,g);a.noG+=Math.max(0,j-g);a.miss+=Math.max(0,g-j);if(j>0)a.vJ++;if(j>0&&g===0)a.vNo++;});return a;}
  var cache=null,cacheKey='';
  function compute(){
    var date=CUR.date,merged=mergedGpsForDay(date),acts=activeDistricts();
    var key=date+'|'+acts.map(function(d){return (jDay()[d.id]||[]).length;}).join(',')+'|'+merged.length+'|'+(DB.meta&&DB.meta.gpsMergeGap)+'|'+(window.nmSig?window.nmSig():'')+'|'+(window.__dbRev||0)+'|'+(DB.gps[date]||[]).length;
    if(cache&&cacheKey===key)return cache;
    var all=compareGlobal(merged,'all'),per={};
    acts.forEach(function(d){try{per[d.id]=compareGlobal(merged,d.id);}catch(e){per[d.id]=[];}});
    cache={all:all,per:per,A:agg(all),acts:acts};cacheKey=key;return cache;
  }
  function byDx(rows){var m={};rows.forEach(function(r){var j=r.jCnt||0,g=r.gCnt||0;if(!j&&!g)return;var k=r.mchj||'DXSH aniqlanmagan';var a=m[k]||(m[k]={name:k,veh:0,j:0,g:0,ok:0,noG:0,miss:0,rows:[]});if(j>0)a.veh++;a.j+=j;a.g+=g;a.ok+=Math.min(j,g);a.noG+=Math.max(0,j-g);a.miss+=Math.max(0,g-j);a.rows.push(r);});return Object.keys(m).map(function(k){return m[k];}).sort(function(a,b){return (b.j-a.j)||(b.g-a.g);});}
  function opn(k){return (window.__dfsOpen&&window.__dfsOpen[k]?'open':'')+' ontoggle="window.__dfsOpen=window.__dfsOpen||{};window.__dfsOpen[\''+k+'\']=this.open"';}
  function paint(){
    try{
      if(isStaff())return;var tt=document.getElementById('daftarTitle');if(!tt)return;
      var pn=document.getElementById('p-daftar');if(pn&&pn.offsetParent===null)return;
      var card=tt.closest('.card');if(!card)return;
      var box=document.getElementById('dfSum');
      var __so=(function(){var pp=document.getElementById('p-daftar');var on=pp&&pp.getAttribute('data-pmseg-on');if(!on){try{on=localStorage.getItem('pgSeg_p-daftar');}catch(e){}}if(!on)on='daftar';return on!=='hisob';})();if(__so){if(box)box.dataset.stale='1';else window.__dfsStale=1;return;}   /* v6: «Hisob» bo'limi yopiq — keyin */
      if(box)box.dataset.stale='';
      if(!box){box=document.createElement('div');box.id='dfSum';box.className='card';box.style.marginBottom='14px';card.parentNode.appendChild(box);}
      var host=card.parentNode;if(host.lastElementChild!==box)host.appendChild(box);   /* hisob paneli sahifaning OXIRIDA: daftar jadvali tepada qoladi */
      var C=compute(),A=C.A,date=CUR.date;
      var sel=CUR.dDist,isD=!!(sel&&sel!=='__all'&&C.per[sel]),scopeRows=isD?C.per[sel]:C.all,S=agg(scopeRows);
      var scopeName=isD?distName(sel):'Barcha tumanlar';
      var geoNote=isD?(' <small style="font-weight:600;opacity:.8">· GPS — '+E(scopeName)+' geozonasi bo\'yicha</small>'):'';
      var rowsHtml=C.acts.map(function(d){var rr=C.per[d.id]||[],a=agg(rr);if(!a.j&&!a.g&&d.id!==sel)return '';
        return '<tr class="dfs-r '+(d.id===sel?'dfs-sel':'')+'" onclick="CUR.dDist=\''+E(d.id)+'\';renderAll()"><td>'+E(d.name)+'</td><td>'+a.j+'</td><td>'+a.g+'</td><td>'+a.ok+'</td><td>'+(a.noG?'<span class="stat s-bad">'+a.noG+'</span>':'0')+'</td><td>'+(a.miss?'<span class="stat s-warn">'+a.miss+'</span>':'0')+'</td><td>'+(a.j-a.g)+'</td></tr>';}).join('');
      var sumD=C.acts.reduce(function(s,d){var a=agg(C.per[d.id]||[]);return {j:s.j+a.j,g:s.g+a.g};},{j:0,g:0});
      var unas=Math.max(0,A.g-sumD.g);
      if(unas)rowsHtml+='<tr><td>❓ Tumani aniqlanmagan geozona (GPS)</td><td>—</td><td>'+unas+'</td><td>—</td><td>—</td><td>—</td><td>—</td></tr>';
      /* ---- DXSH kesimi (tanlangan tuman / barcha tumanlar) ---- */
      var DX=byDx(scopeRows);
      var dxHtml=DX.map(function(x){return '<tr><td style="text-align:left"><b>'+E(x.name)+'</b></td><td>'+x.veh+'</td><td>'+x.j+'</td><td>'+x.g+'</td><td>'+x.ok+'</td><td>'+(x.noG?'<span class="stat s-bad">'+x.noG+'</span>':'0')+'</td><td>'+(x.miss?'<span class="stat s-warn">'+x.miss+'</span>':'0')+'</td><td>'+(x.j-x.g)+'</td></tr>';}).join('');
      /* ---- ro'yxatlar: DXSH bo'yicha guruhlangan, oxirida JAMI ---- */
      function grp(rows,kind){
        var pick=rows.filter(function(r){var j=r.jCnt||0,g=r.gCnt||0;return kind==='noG'?j>g:g>j;});
        var groups=byDx(pick).map(function(x){return x;}),qty=pick.reduce(function(s,r){return s+(kind==='noG'?(r.jCnt-r.gCnt):(r.gCnt-r.jCnt));},0);
        var cols=kind==='noG'?['Mashina','Daftar','GPS','GPSda yo\'q','Holat']:['Mashina','GPS','Daftar','Yozilmagan','GPS joyi'];
        var head='<tr>'+cols.map(function(c){return '<th>'+c+'</th>';}).join('')+'</tr>';
        var body='';
        groups.forEach(function(gp){
          var q=gp.rows.reduce(function(s,r){return s+(kind==='noG'?(r.jCnt-r.gCnt):(r.gCnt-r.jCnt));},0);
          body+='<tr class="dfs-g"><td colspan="5" style="text-align:left;font-weight:800;background:rgba(var(--pm-w,150,185,255),.07)">🏢 '+E(gp.name)+' — '+gp.rows.length+' ta mashina · '+q+' qatnov</td></tr>';
          gp.rows.slice().sort(function(a,b){return kind==='noG'?(((a.gCnt||0)-(b.gCnt||0))||((b.jCnt-b.gCnt)-(a.jCnt-a.gCnt))):((b.gCnt-b.jCnt)-(a.gCnt-a.jCnt));}).forEach(function(r){
            if(kind==='noG')body+='<tr><td><b>'+E(r.plate)+'</b></td><td>'+r.jCnt+'</td><td>'+(r.gCnt||0)+'</td><td><span class="stat s-bad">'+(r.jCnt-r.gCnt)+'</span></td><td>'+((r.gCnt||0)===0?'GPS umuman yo\'q':'GPS da kam')+'</td></tr>';
            else body+='<tr><td><b>'+E(r.plate)+'</b></td><td>'+r.gCnt+'</td><td>'+(r.jCnt||0)+'</td><td><span class="stat s-warn">'+(r.gCnt-r.jCnt)+'</span></td><td>'+E(r.gpsJoy||'—')+'</td></tr>';});
        });
        var summ=groups.map(function(gp){return E(gp.name)+': <b>'+gp.rows.reduce(function(s,r){return s+(kind==='noG'?(r.jCnt-r.gCnt):(r.gCnt-r.jCnt));},0)+'</b>';}).join(' · ');
        var foot=pick.length?'<tr class="dfs-sum"><td colspan="5" style="text-align:left">JAMI: '+pick.length+' ta mashina · '+qty+' qatnov</td></tr>':'';
        var title=kind==='noG'?'🔴 Daftarda bor, GPS da YO\'Q / kam':'🟡 GPS da bor, daftarda YO\'Q (yozilmagan)';
        var bc=kind==='noG'?'rgba(255,107,122,.75)':'rgba(241,178,74,.8)';
        return '<details class="dfs-d" style="border-left:5px solid '+bc+'" '+opn(kind)+'><summary>'+title+' — '+pick.length+' ta mashina ('+qty+' qatnov) <small style="font-weight:600;opacity:.8">· '+E(scopeName)+'</small></summary>'
          +(pick.length?'<div class="dfs-wrap"><table class="dfs-tb"><thead>'+head+'</thead><tbody>'+body+foot+'</tbody></table></div><div style="margin-top:6px;font-size:13px"><b>DXSH bo\'yicha:</b> '+summ+' · <b>umumiy: '+qty+'</b></div>':'<div class="hint">'+(kind==='noG'?'Hammasi GPS bilan tasdiqlangan.':'GPS dagi hamma qatnov daftarga yozilgan.')+'</div>')+'</details>';
      }
      function okList(rows){var r3=rows.filter(function(r){return (r.jCnt||0)===(r.gCnt||0)&&r.jCnt>0;});
        return '<details class="dfs-d" '+opn('ok')+'><summary>✅ GPS bilan mos — '+r3.length+' ta mashina ('+r3.reduce(function(s,r){return s+r.jCnt;},0)+' qatnov)</summary>'+(r3.length?'<div class="dfs-wrap"><table class="dfs-tb"><thead><tr><th>Mashina</th><th>DXSH</th><th>Daftar = GPS</th></tr></thead><tbody>'+r3.map(function(r){return '<tr><td><b>'+E(r.plate)+'</b></td><td>'+E(r.mchj||'—')+'</td><td>'+r.jCnt+'</td></tr>';}).join('')+'</tbody></table></div>':'')+'</details>';}
      box.innerHTML='<h3 style="margin:0 0 4px">📊 Kunlik hisob — '+E(scopeName)+' · '+E(date)+geoNote+'</h3>'
       +'<div class="hint" style="margin-bottom:6px">Daftarga yozilgan qatnovlar GPS (qayta kirishsiz, hisobga olingan qatnov) bilan mashina bo\'yicha solishtirilgan. '+(isD?'<b>'+E(scopeName)+'</b> tanlangan: raqamlar faqat shu tuman daftari va shu tuman geozonasi GPS i bo\'yicha.':'Tuman chipini yoki jadvaldagi tuman qatorini bossangiz, hisob shu tumanga o\'tadi.')+'</div>'
       +'<div class="dfs-t"><div class="dfs-k b"><b>'+S.j+'</b><span>daftarga yozilgan qatnov ('+S.vJ+' mashina)</span></div><div class="dfs-k b"><b>'+S.g+'</b><span>GPS qatnov (hisobga olingan)</span></div><div class="dfs-k g"><b>'+S.ok+'</b><span>✅ GPS da bor (tasdiqlangan)</span></div><div class="dfs-k r"><b>'+S.noG+'</b><span>🔴 daftarda bor, GPS da yo\'q</span></div><div class="dfs-k y"><b>'+S.miss+'</b><span>🟡 GPS da bor, daftarda yo\'q</span></div></div>'
       +grp(scopeRows,'noG')+grp(scopeRows,'miss')
       +'<details class="dfs-d" '+opn('dx')+'><summary>🏢 DXSH bo\'yicha — '+E(scopeName)+' ('+DX.length+' ta DXSH)</summary><div class="dfs-wrap"><table class="dfs-tb"><thead><tr><th>DXSH</th><th>Mashina (daftar)</th><th>Daftar</th><th>GPS</th><th>✅ GPS bor</th><th>🔴 GPSda yo\'q</th><th>🟡 Yozilmagan</th><th>Farq</th></tr></thead><tbody>'+dxHtml
       +'<tr class="dfs-sum"><td style="text-align:left">JAMI — '+E(scopeName)+'</td><td>'+S.vJ+'</td><td>'+S.j+'</td><td>'+S.g+'</td><td>'+S.ok+'</td><td>'+S.noG+'</td><td>'+S.miss+'</td><td>'+(S.j-S.g)+'</td></tr></tbody></table></div></details>'
       +okList(scopeRows)
       +'<details class="dfs-d" '+opn('tum')+'><summary>🗺 Tumanlar kesimi (butun kun)</summary><div class="dfs-wrap"><table class="dfs-tb"><thead><tr><th>Tuman</th><th>Daftar</th><th>GPS</th><th>✅ GPS bor</th><th>🔴 GPSda yo\'q</th><th>🟡 Yozilmagan</th><th>Farq (daftar − GPS)</th></tr></thead><tbody>'+rowsHtml
       +'<tr class="dfs-sum"><td>Jami (butun kun)</td><td>'+A.j+'</td><td>'+A.g+'</td><td>'+A.ok+'</td><td>'+A.noG+'</td><td>'+A.miss+'</td><td>'+(A.j-A.g)+'</td></tr></tbody></table></div></details>';
      document.querySelectorAll('#daftarChips .gcnt').forEach(function(e){e.remove();});   /* chiplardagi «GPS n» belgilari olib tashlandi */
    }catch(e){try{console.warn('dfSum',e);}catch(x){}}
  }
  var pend=false;function sched(){if(pend)return;pend=true;setTimeout(function(){pend=false;paint();},30);}
  document.addEventListener('click',function(){setTimeout(function(){var b=document.getElementById('dfSum');if((b&&b.dataset.stale==='1')||window.__dfsStale){window.__dfsStale=0;paint();}},60);},true);
  function wrap(n){var f=window[n];if(typeof f==='function'&&!f.__dfw){var w=function(){if(n==='renderDaftar'){try{var sd=window.__pmSeedTezkor&&window.__pmSeedTezkor();var fs2=window.__pmFixSeedRows&&window.__pmFixSeedRows(CUR.date);var fx=(window.__fixOwnShortRows&&window.__fixOwnShortRows(CUR.date))+(fs2||0);if(fx){try{dirty();}catch(e){}try{toast('topMsg','🔧 '+fx+' ta qatorda qisqa raqam shu tumanning o\'z mashinasiga almashtirildi.','ok');}catch(e){}}}catch(e){}}var r=f.apply(this,arguments);sched();return r;};w.__dfw=1;window[n]=w;}}
  function hook(){['renderDaftar','daftarChipCounts','daftarAfterAdd','daftarUpdateRow'].forEach(wrap);}
  function wrapAll(){var f=window.renderAll;if(typeof f==='function'&&!f.__sdw){var w=function(){try{window.__pmSeedTezkor&&window.__pmSeedTezkor();}catch(e){}return f.apply(this,arguments);};w.__sdw=1;window.renderAll=w;}}
  hook();wrapAll();setInterval(function(){hook();wrapAll();},2000);
  window.pmDfSummary=function(){cache=null;paint();};
})();
