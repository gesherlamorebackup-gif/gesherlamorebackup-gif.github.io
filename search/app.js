window.__dlu=window.__dlu||function(h){return ((window.__dirhost||{})[h]?'https://'+window.__dirhost[h]:'https://gesher-lamore-f3.surge.sh');};
window.__dlu=window.__dlu||function(h){return ((window.__dirhost||{})[h]?'https://'+window.__dirhost[h]:'https://gesher-lamore-f3.surge.sh');};
(function(){
"use strict";
var G=window.GesherSearch, IX=null, READY=null, STN=[];
var $=function(s){return document.querySelector(s)};
var chat=$('#chat'), form=$('#ask'), q=$('#q');
var STNAME={'ממלכתי':'ממלכתי','חמ"ד':'חמ"ד','חרדי':'חרדי','ערבית':'ערבית','מותאם':'מותאם'};
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var PHM={"tanach-mishna-hemed.sites.tab.bot":"","miktsoot-hub.sites.tab.bot":"","tmh-hub.sites.tab.bot":"/tmh-hub","tmh-komiks.sites.tab.bot":"/komiks","madaim.sites.tab.bot":"/madaim","riyadiyat.sites.tab.bot":"/riyadiyat","ulum.sites.tab.bot":"/ulum","jughrafia.sites.tab.bot":"/jughrafia","fin-ed-9-hub.sites.tab.bot":"/fin-ed","hinuch-taavurati-10.sites.tab.bot":"/taavura","gesher-banks.sites.tab.bot":"/banks"};
function mapU(u){
  var m=/^https:\/\/([a-z0-9.-]+\.sites\.tab\.bot)([^?#]*)([?#].*)?$/.exec(u); if(!m) return u;
  var host=m[1], path=m[2]||'/', rest=m[3]||'';
  if(path.indexOf('pdf-view')>=0){
    var sm=/[?&]src=([^&#]*)/.exec(rest);
    if(sm){var s=decodeURIComponent(sm[1]); return '/pdf-view.html?src='+encodeURIComponent(mapU(s));}
  }
  if(host in PHM){
    if(/\.(css|js|png|jpe?g|svg|webp|gif|ico|woff2?|ttf)$/i.test(path)) return 'https://gesher-lamore-assets.surge.sh/siteassets/'+host+path;
    return PHM[host]+path+rest;
  }
  if(/\.(pdf|docx?|pptx?|xlsx?|zip|mp3|mp4|m4a|csv|epub|pdfbin|png|jpe?g|svg|webp|gif|css|js)$/i.test(path))
    return window.__dlu(host.replace('.sites.tab.bot',''))+'/dlassets/'+host.replace('.sites.tab.bot','')+path;
  return 'https://gesherlamorebackup-gif.github.io/quizzes/'+host+path+rest;
}

function url(c){if(/^\/(?:geo|jughrafia)\//.test(c))return c;return mapU('https://'+c.replace('~','.sites.tab.bot'))}
function lurl(it,s){var m=/^(\d+)(.*)$/.exec(s);if(!m)return url(s);var h=it.H[+m[1]];return mapU('https://'+(h[0]==='!'?h.slice(1):h+'.sites.tab.bot')+m[2])}
function load(){
  if(READY) return READY;
  READY=fetch('data/manifest.json').then(function(r){return r.json()}).then(function(man){
    return Promise.all(man.files.map(function(f){return fetch('data/'+f).then(function(r){return r.json()})})).then(function(parts){
      IX=new G.Index(man,parts);STN=IX.ST;
      var c=$('#cnt'); if(c) c.textContent=IX.items.length.toLocaleString('he-IL');
      return IX;
    });
  });
  return READY;
}
var LBL={v:['👁️ צפייה','v'],p:['PDF','p'],w:['Word','w'],k:['🔑 מחוון PDF','k'],K:['🔑 מחוון Word','k'],x:['PowerPoint','w'],m:['▶️ סרטון','o'],e:['Excel','w'],z:['ZIP','w'],o:['פתיחה','o']};
function buttons(it){
  var holdMatch=/(?:ג[יא]+וגרפ|الجغراف|jughrafia|(?:^|[/~])geo(?:[/#]|$))/i.test([it.s,it.p,it.c].join(' '));
  if(holdMatch){var hd=/jughrafia/i.test(it.p||'')?'/jughrafia/':'/geo/';return '<a class="v" href="/geo/request-access/">🔒 בקשת גישה</a><a class="g" href="'+hd+'">למדור ↗</a>';}
  var out=[], hasView=false, firstOpen=null, seenGeoNotice=false, actions=[];
  var hasGeoNotice=it.L.some(function(e){return lurl(it,e.slice(1).split('|')[0])==='/geo/request-access/'});
  it.L.forEach(function(e){
    var k=e[0], rest=e.slice(1), lab=null, bar=rest.indexOf('|');
    if(bar>=0){lab=rest.slice(bar+1);rest=rest.slice(0,bar)}
    var u=lurl(it,rest), d=LBL[k]||LBL.o, text=d[0], cls=d[1];
    if(u==='/geo/request-access/'){
      if(seenGeoNotice) return;
      seenGeoNotice=true; text='🔒 בקשת גישה'; cls='v'; hasView=true;
    }
    actions.push(k);
    if(k==='o'&&u!=='/geo/request-access/'){
      lab=(lab||'').replace(/^[\s↗←→]+|[\s↗←→]+$/g,'');
      if(/משחק/.test(lab)) text='🎮 משחק';
      else if(/מתוקשב|משימה|אונליין|תרגול/.test(lab)) text='💻 '+(lab.length<22?lab.replace(/^[^\u05D0-\u05EA]+/,''):'משימה מתוקשבת');
      else if(/מצגת/.test(lab)) text='📽️ מצגת';
      else if(/קריאה|צפייה|תצוגה/.test(lab)) {text='👁️ צפייה';cls='v';hasView=true}
      else if(lab&&lab.length<=18&&!/^[⬇️\s]*$/.test(lab)) text=lab.replace(/^[⬇️\s]+/,'');
      else text='פתיחה';
      if(!firstOpen) firstOpen=out.length;
    }
    if(hasGeoNotice && u==='/jughrafia/') text='למדור הגאוגרפיה בערבית';
    if(k==='v') hasView=true;
    var dl=(k==='p'||k==='w'||k==='k'||k==='K'||k==='x'||k==='z'||k==='e');
    out.push('<a class="'+cls+'" href="'+esc(u)+'" target="_blank" rel="noopener"'+(dl?'':'')+'>'+esc(text)+'</a>');
  });
  if(!hasView&&firstOpen!==null) out[firstOpen]=out[firstOpen].replace('class="o"','class="v"');
  else if(!hasView&&out.length){ var pi=it.L.findIndex(function(e){return e[0]==='p'||e[0]==='x'}); if(pi<0)pi=0; out[pi]=out[pi].replace(/class="[a-z]+"/,'class="v"'); }
  var ORDER='voypwxmkKez';
  out=out.map(function(h,i){return [h,i,actions[i]||'o']}).sort(function(a,b){var ca=(a[0].indexOf('class="v"')>=0)?-1:ORDER.indexOf(a[2]),cb=(b[0].indexOf('class="v"')>=0)?-1:ORDER.indexOf(b[2]);return ca-cb||a[1]-b[1]}).map(function(x){return x[0]});
  var page=url(it.p)+(it.a?'#'+encodeURIComponent(it.a):'');
  out.push('<a class="g" href="'+esc(page)+'" target="_blank" rel="noopener">באתר ↗</a>');
  return out.join('');
}
function card(it){
  var tags=[];
  if(it.s) tags.push('<span class="tag s">'+esc(it.s)+'</span>');
  var gl=G.gradeLabel(it.g); if(gl) tags.push('<span class="tag">'+esc(gl)+'</span>');
  if(it.ty[0]) tags.push('<span class="tag t">'+esc(it.ty[0])+'</span>');
  (STN||[]).forEach(function(n,i){if(it.st&(1<<i)) tags.push('<span class="tag">'+esc(STNAME[n]||n)+'</span>')});
  var t=it.t.replace(/^[\u2600-\u27BF\uFE0F\u2B50\s]+|^(?:\uD83C[\uDF00-\uDFFF]|\uD83D[\uDC00-\uDEFF]|\uD83E[\uDD00-\uDEFF])[\uFE0F\s]*/,'');
  var d=it.d; if(d&&t.length>4&&d.indexOf(t)>=0) d=d.replace(t,'').replace(/^[\s·–:-]+/,'');
  if(d&&d.length<4) d='';
  it=Object.assign({},it,{d:d});
  return '<li class="card"><h3>'+esc(t)+'</h3>'+(it.d?'<p class="d">'+esc(it.d)+'</p>':'')+'<div class="tags">'+tags.join('')+'</div><div class="btns">'+buttons(it)+'</div></li>';
}
function suggestions(R){
  var out=[], raw=R.U.raw;
  R.M.forEach(function(m){
    if(m.soft) return;
    var f=IX.fix(m.t).slice(0,3);
    f.forEach(function(x){var s=raw.replace(new RegExp(m.t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i'),x.w); if(s!==raw) out.push(s)});
  });
  out=out.filter(function(x,i){return out.indexOf(x)===i}).slice(0,3);
  if(!out.length){
    var gl=G.gradeLabel(R.U.grades,true);
    if(R.U.subjects.length) out.push((R.U.types[0]?G.TYPE_PL[R.U.types[0]]:'מבחנים')+' ב'+R.U.subjects[0]+(gl?' '+gl:''));
    ['מבחן בשברים לכיתה ד\'','מצגת על ספר יהושע','דף עבודה בהלכות שבת'].forEach(function(x){if(out.length<3)out.push(x)});
  }
  return out;
}

function renderAI(box,A){
  var txt=box.querySelector('.txt');
  var badge='<span class="hint">'+(A.source==='category'?'התאמה לקטגוריה':'✨ הבנתי את השאלה')+(A.understood&&A.understood.topic?' – '+esc(A.understood.topic):'')+'</span>';
  txt.innerHTML=esc(A.answer)+badge;
  if(!A.items||!A.items.length){
  } else {
    var ul=document.createElement('ul');ul.className='cards';box.appendChild(ul);
    var h='';A.items.forEach(function(it){it.H=A.H||[];h+=card(it)});ul.innerHTML=h;
  }
  if(A.total>(A.items?A.items.length:0)){
    var b=document.createElement('button');b.type='button';b.className='more';b.textContent='הצגת כל '+A.total.toLocaleString('he-IL')+' התוצאות מהחיפוש הרגיל';
    b.onclick=function(){b.remove();box.querySelectorAll('ul.cards').forEach(function(x){x.remove()});try{render(box,IX.search(A.q))}catch(e){}};
    if(IX) box.appendChild(b);
  }
}
function addMe(text){
  var d=document.createElement('div');d.className='msg me';d.innerHTML='<div class="b">'+esc(text)+'</div>';chat.appendChild(d);
}
function addBot(){
  var d=document.createElement('div');d.className='msg bot';d.innerHTML='<div class="say"><div class="av" aria-hidden="true">✨</div><div class="txt"><span class="typing"><i></i><i></i><i></i></span></div></div>';chat.appendChild(d);return d;
}
function render(box,R){
  var A=G.answer(R), txt=box.querySelector('.txt');
  if(!R.results.length){
    var sg=suggestions(R);
    txt.innerHTML='לא מצאתי חומר שמתאים בדיוק ל"'+esc(R.U.raw)+'".'+(sg.length?'<span class="hint">אולי התכוונת ל…</span>':'<span class="hint">אפשר לנסח אחרת ולנסות שוב.</span>');
    if(sg.length){var s=document.createElement('div');s.className='sugg';s.innerHTML=sg.map(function(x){return '<button type="button">'+esc(x)+'</button>'}).join('');box.appendChild(s);}
    return;
  }
  var fixed=R.U.fixed.concat(R.M.filter(function(m){return m.fz&&m.fixes&&m.fixes.length}).map(function(m){return [m.t,G.shown(m)]}));
  txt.innerHTML=esc(A.text)+(fixed.length?'<span class="hint">(הבנתי: '+fixed.map(function(f){return esc(G.unfinal(f[1]))}).join(', ')+')</span>':'');
  var ul=document.createElement('ul');ul.className='cards';box.appendChild(ul);
  var shown=0, list=R.results;
  function more(){
    var n=Math.min(list.length,shown+(shown?20:8)), h='';
    for(var i=shown;i<n;i++) h+=card(list[i]);
    ul.insertAdjacentHTML('beforeend',h); shown=n;
    var b=box.querySelector('.more'); if(b) b.remove();
    if(shown<list.length){b=document.createElement('button');b.type='button';b.className='more';b.textContent='הצגת עוד '+Math.min(20,list.length-shown)+' (מתוך '+list.length.toLocaleString('he-IL')+')';b.onclick=more;box.appendChild(b)}
  }
  more();
}
function ask(text){
  text=(text||'').trim(); if(!text) return;
  document.body.classList.add('has'); q.placeholder='עוד משהו? כתבו כאן…'; q.rows=1;
  addMe(text); var box=addBot();
  box.scrollIntoView({block:'start',behavior:'smooth'});
  var t0=Date.now();
  function localRender(){
    load().then(function(){
      setTimeout(function(){
        try{ render(box,IX.search(text)); }catch(e){ box.querySelector('.txt').textContent='אופס, משהו השתבש. נסו שוב.'; }
        var m=chat.querySelectorAll('.msg.me'); m[m.length-1].scrollIntoView({block:'start',behavior:'smooth'});
      },Math.max(0,450-(Date.now()-t0)));
    }).catch(function(){box.querySelector('.txt').textContent='לא הצלחתי לטעון את המאגר. בדקו את החיבור ונסו שוב.'});
  }
  var done=false;
  fetch('/api/search',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({q:text})})
    .then(function(r){if(!r.ok)throw 0;return r.json()})
    .then(function(A){
      if(done||!A||!A.ok) return;
      if(A.source!=='ai'&&A.source!=='category') return; /* server fell back to engine: local render is richer */
      done=true;
      A.q=text;
      if(!STN.length&&A.stNames) STN=A.stNames;
      setTimeout(function(){
        try{ renderAI(box,A); }catch(e){ done=false; localRender(); return; }
        var m=chat.querySelectorAll('.msg.me'); m[m.length-1].scrollIntoView({block:'start',behavior:'smooth'});
      },Math.max(0,450-(Date.now()-t0)));
    })
    .catch(function(){ if(!done){ done=true; localRender(); } });
  setTimeout(function(){ if(!done){ done=true; localRender(); } },25000);
  load().catch(function(){});
}
form.addEventListener('submit',function(e){e.preventDefault();var v=q.value;q.value='';q.style.height='';ask(v);});
q.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();form.requestSubmit?form.requestSubmit():form.dispatchEvent(new Event('submit'))}});
q.addEventListener('input',function(){q.style.height='auto';q.style.height=Math.min(q.scrollHeight,120)+'px'});
document.addEventListener('click',function(e){var b=e.target.closest('.chips button,.sugg button');if(b){ask(b.textContent)}});
var p=new URLSearchParams(location.search).get('q');
fetch('/api/search-health').catch(function(){}); /* warm the AI worker while the user types */
load(); if(p) ask(p);
})();
