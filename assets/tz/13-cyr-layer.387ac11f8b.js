
(function(){
/* CYR-START */
var MAP={a:'а',b:'б',d:'д',e:'е',f:'ф',g:'г',h:'ҳ',i:'и',j:'ж',k:'к',l:'л',m:'м',n:'н',o:'о',p:'п',q:'қ',r:'р',s:'с',t:'т',u:'у',v:'в',w:'в',x:'х',y:'й',z:'з',c:'ц'};
var APOS=/['ʻʼ’‘`´]/;
var EXC={Excel:'Excel',PDF:'PDF',GPS:'GPS',Telegram:'Telegram',Firebase:'Firebase',Netlify:'Netlify',Cloudflare:'Cloudflare',HTML:'HTML',JSON:'JSON',ID:'ID',OK:'OK'};
function cw(ch,up){return up?ch.toUpperCase():ch;}
function cyrWord(s){
  var out='',i=0,n=s.length;
  while(i<n){
    var c=s[i],lc=c.toLowerCase(),nx=s[i+1]||'',ln=nx.toLowerCase(),up=c!==lc;
    if((lc==='o'||lc==='g')&&nx&&APOS.test(nx)){out+=cw(lc==='o'?'ў':'ғ',up);i+=2;continue;}
    if(lc==='s'&&ln==='h'){out+=cw('ш',up);i+=2;continue;}
    if(lc==='c'&&ln==='h'){out+=cw('ч',up);i+=2;continue;}
    if(lc==='n'&&ln==='g'){out+=cw('н',up)+(nx===ln?'г':'Г');i+=2;continue;}
    if(lc==='y'&&ln&&'ouae'.indexOf(ln)>=0){out+=cw({o:'ё',u:'ю',a:'я',e:'е'}[ln],up);i+=2;continue;}
    if(lc==='e'&&(i===0||APOS.test(s[i-1]))){out+=cw('э',up);i++;continue;}
    if(APOS.test(c)){if(i>0&&i<n-1){var pc=s[i-1];out+=(pc!==pc.toLowerCase())?'Ъ':'ъ';}i++;continue;}
    if(MAP[lc]){out+=cw(MAP[lc],up);i++;continue;}
    out+=c;i++;
  }
  return out;
}
function cyr(str){
  var keep=[];
  str=String(str).replace(/\d{2}\s?[A-Z]\s?\d{3}\s?[A-Z]{2}\b|\d[\d\s]*[A-Z]{2,3}\b/g,function(m){keep.push(m);return '\uE000'+(keep.length-1)+'\uE001';});
  str=str.replace(/[A-Za-z]+(?:['ʻʼ’‘`´][A-Za-z]+)*/g,function(w){return EXC[w]||cyrWord(w);});
  return str.replace(/\uE000(\d+)\uE001/g,function(_,i){return keep[+i];});
}
function cyrHtml(h){return String(h).split(/(<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>|<[^>]*>|&#?[a-zA-Z0-9]+;)/).map(function(p,i){return i%2?p:cyr(p);}).join('');}
/* CYR-END */
/* NEWLAT-START */
var NL_EXC={JShShIR:1,JSHSHIR:1,PINFL:1,Excel:1,PDF:1,GPS:1,Telegram:1,Firebase:1,Netlify:1,Cloudflare:1,HTML:1,JSON:1,ID:1,OK:1,DXSH:1,UZ:1,QR:1,Wialon:1,IMG:1,ISUZU:1,SAZ:1,HOWO:1,SINOTRUK:1,Chrome:1,Google:1};
var CYL={'а':'a','б':'b','в':'v','г':'g','д':'d','ж':'j','з':'z','и':'i','й':'y','к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','х':'x','ц':'ts','ч':'ç','ш':'ş','щ':'ş','ъ':'ʼ','ь':'','ы':'i','э':'e','ю':'yu','я':'ya','ё':'yo','ў':'ö','қ':'q','ғ':'ğ','ҳ':'h','е':'e'};
var PLK={'А':'A','В':'B','Е':'E','К':'K','М':'M','Н':'H','О':'O','Р':'P','С':'C','Т':'T','Х':'X','У':'Y','а':'a','в':'b','е':'e','к':'k','м':'m','н':'h','о':'o','р':'p','с':'c','т':'t','х':'x','у':'y'};
function cy2nl(w){
  var up=w===w.toUpperCase()&&w.length>1,out='';
  for(var i=0;i<w.length;i++){
    var ch=w[i],lc=ch.toLowerCase(),m=CYL[lc];
    if(lc==='е'&&(i===0||/[аеёиоуэюяўaeiou]/i.test(w[i-1])))m='ye';
    if(m===undefined){out+=ch;continue;}
    if(ch!==lc) out+= up?m.toUpperCase():m.charAt(0).toUpperCase()+m.slice(1); else out+=m;
  }
  return out;
}
var NL_DICT={'сайд':'said','шахар':'şahar','шахрихон':'şahrixon','мархамат':'marhamat','теч':'tech'};
var NLU={};
function nlCase(d,w){ if(w.length>1&&w===w.toUpperCase()) return d.toUpperCase(); if(w.charAt(0)!==w.charAt(0).toLowerCase()) return d.charAt(0).toUpperCase()+d.slice(1); return d; }
function nlWord(w){
  if(/[\u0400-\u04FF]/.test(w)){ if(/[A-Za-z]/.test(w)) return w; var lk=w.toLowerCase(),dv=NLU[lk]; if(dv===undefined)dv=NL_DICT[lk]; if(dv!==undefined) return nlCase(dv,w); return cy2nl(w); }
  if(NL_EXC[w]) return w;
  if(w===w.toUpperCase()&&w.length<=4) return w;
  var out='',i=0,n=w.length;
  while(i<n){
    var c=w[i],lc=c.toLowerCase(),nx=w[i+1]||'',ln=nx.toLowerCase(),up=c!==lc;
    if((lc==='o'||lc==='g')&&nx&&APOS.test(nx)){out+=cw(lc==='o'?'ö':'ğ',up);i+=2;continue;}
    if(lc==='s'&&ln==='h'){out+=cw('ş',up);i+=2;continue;}
    if(lc==='c'&&ln==='h'){out+=cw('ç',up);i+=2;continue;}
    if(APOS.test(c)&&i>0&&i<n-1){out+='ʼ';i++;continue;}
    out+=c;i++;
  }
  return out;
}
var NL_HAS=/(?:[sc]h|[og]['ʻʼ’‘`´]|[A-Za-z]['ʻ’‘`´][A-Za-z]|[\u0400-\u04FF])/i,NLC=new Map();
function newl(str){
  str=String(str); if(!NL_HAS.test(str)) return str;
  var hit=NLC.get(str); if(hit!==undefined) return hit;
  var res=newl0(str); if(NLC.size>6000) NLC.clear(); NLC.set(str,res); return res;
}
function newl0(str){
  var keep=[];
  str=String(str).replace(/\d[\d\s]*[A-Za-z\u0410-\u042F\u0401\u040E\u049A\u0492\u04B2]{2,3}(?![A-Za-z\u0400-\u04FF])/g,function(m){keep.push(m.replace(/[\u0400-\u04FF]/g,function(c){return PLK[c]||c;}));return '\uE000'+(keep.length-1)+'\uE001';});
  str=str.replace(/https?:\/\/\S+|\S+@\S+\.\S+/g,function(m){keep.push(m);return '\uE000'+(keep.length-1)+'\uE001';});
  str=str.replace(/[A-Za-z\u0400-\u04FF]+(?:['ʻʼ’‘`´][A-Za-z\u0400-\u04FF]+)*/g,nlWord);
  return str.replace(/\uE000(\d+)\uE001/g,function(_,i){return keep[+i];});
}
function newlHtml(h){return String(h).split(/(<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>|<[^>]*>|&#?[a-zA-Z0-9]+;)/).map(function(p,i){return i%2?p:newl(p);}).join('');}
/* NEWLAT-END */
var lang=(function(){try{var v=localStorage.getItem('pgLang');if(localStorage.getItem('pgLangV')!=='2'){localStorage.setItem('pgLangV','2');if(v!=='cyr'){v='new';localStorage.setItem('pgLang','new');}}return v==='cyr'||v==='new'?v:'lat';}catch(e){return 'new';}})(); var TITLE0=document.title;
function conv(s){return lang==='new'?newl(s):cyr(s);}
function convHtml(h){return lang==='new'?newlHtml(h):cyrHtml(h);}
window.__pgLang=function(){return lang;};window.__pgCyr=function(s){return conv(s);};window.__pgCyrHtml=function(h){return convHtml(h);};window.__pgCyrHtmlAs=function(h,m){return m==='cyr'?cyrHtml(h):(m==='new'?newlHtml(h):h);};
var SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,NOSCRIPT:1},store=new WeakMap(),ATTR=['placeholder','title','aria-label'];
function skipEl(p){return !p||SKIP[p.nodeName]||(p.closest&&p.closest('[data-nocyr]'));}
function convNode(n){var v=n.nodeValue;if(!v||!/[A-Za-z\u0400-\u04FF]/.test(v))return;var r=store.get(n);if(r&&v===r.cyr)return;if(skipEl(n.parentNode))return;var c=conv(v);if(c!==v){store.set(n,{lat:v,cyr:c});n.nodeValue=c;}}
function convAttrs(el){ATTR.forEach(function(a){var v=el.getAttribute&&el.getAttribute(a);if(!v||!/[A-Za-z\u0400-\u04FF]/.test(v))return;var last=el['__cv_'+a];if(last!==undefined&&v===last)return;var c=conv(v);if(c!==v){el.setAttribute('data-lat-'+a,v);el['__cv_'+a]=c;el.setAttribute(a,c);}});}
function walk(root){
  if(root.nodeType===3){convNode(root);return;}
  if(root.nodeType!==1||skipEl(root))return;
  var tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),n;while((n=tw.nextNode()))convNode(n);
  convAttrs(root);root.querySelectorAll('[placeholder],[title],[aria-label]').forEach(convAttrs);
}
function restore(){
  var tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,null),n;
  while((n=tw.nextNode())){var r=store.get(n);if(r&&n.nodeValue===r.cyr){n.nodeValue=r.lat;}store.delete(n);}
  ATTR.forEach(function(a){document.querySelectorAll('[data-lat-'+a+']').forEach(function(el){el.setAttribute(a,el.getAttribute('data-lat-'+a));el.removeAttribute('data-lat-'+a);});});
}
var pend=new Set(),pendA=new Set(),tm=null;
function flush(){tm=null;if(lang==='lat'){pend.clear();pendA.clear();return;}pend.forEach(function(n){try{if(document.body.contains(n))walk(n);}catch(e){}});pend.clear();pendA.forEach(function(el){try{convAttrs(el);}catch(e){}});pendA.clear();}
new MutationObserver(function(ms){
  if(lang==='lat')return;
  ms.forEach(function(m){
    if(m.type==='characterData')pend.add(m.target);
    else if(m.type==='attributes')pendA.add(m.target);
    else m.addedNodes.forEach(function(a){pend.add(a);});
  });
  if(!tm)tm=setTimeout(flush,40);
}).observe(document.body,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['title','placeholder','aria-label']});
var _al=window.alert,_cf=window.confirm;
window.alert=function(m){return _al.call(window,lang==='lat'?m:conv(m));};
window.confirm=function(m){return _cf.call(window,lang==='lat'?m:conv(m));};
var _wo=window.open;window.open=function(){var w=_wo.apply(this,arguments);try{if(w&&w.document&&!w.__pgW){w.__pgW=1;var d=w.document,dw=d.write.bind(d);d.write=function(h){return dw(lang!=='lat'?convHtml(h):h);};}}catch(e){}return w;};
function btns(){return [document.getElementById('fbLang'),document.getElementById('mLang')];}
function paint(){btns().forEach(function(b){if(!b)return;b.textContent=b.id==='mLang'?(lang==='lat'?'Yangi':lang==='new'?'Кир':'Lot'):(lang==='lat'?'🌐 Yangi lotin':lang==='new'?'🌐 Кирилл':'🌐 Lotin');});}
function setLang(l){
  if(lang!=='lat')restore();
  lang=l;localStorage.setItem('pgLang',l);
  if(l!=='lat'){document.title=conv(TITLE0);walk(document.body);}else{document.title=TITLE0;}
  paint();
}
function mk(id,parent,before){
  if(!parent||document.getElementById(id))return;
  var b=document.createElement('button');b.id=id;b.setAttribute('data-nocyr','1');b.title="Til / Тил";
  b.onclick=function(){setLang(lang==='lat'?'new':lang==='new'?'cyr':'lat');};
  parent.insertBefore(b,before||null);
}
window.__pgCy2Nl=cy2nl;
window.__pgNlSet=function(m){ NLU={}; Object.keys(m||{}).forEach(function(k){NLU[String(k).toLowerCase()]=m[k];}); NLC.clear(); if(lang==='new'){ try{restore();walk(document.body);}catch(e){} } };
window.__pgApplyLang=function(){ if(lang!=='lat'){ try{document.title=conv(TITLE0);walk(document.body);}catch(e){} } };
function init(){
  var bar=document.getElementById('fbBar');if(bar)mk('fbLang',bar,document.getElementById('fbNow'));
  var hd=document.getElementById('mHead');if(hd)mk('mLang',hd,document.getElementById('mCloud'));
  paint();if(lang!=='lat'){document.title=conv(TITLE0);walk(document.body);}
}
window.addEventListener('load',function(){try{init();}catch(e){console.error('kirill qatlami',e);}});
})();
