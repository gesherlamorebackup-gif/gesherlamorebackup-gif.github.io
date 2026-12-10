/* engine.js – client-side smart search for «גשר למורה». No server, no API. */
(function(root){
"use strict";
var NIQ=/[\u0591-\u05C7]/g;
var FIN={'ך':'כ','ם':'מ','ן':'נ','ף':'פ','ץ':'צ'};
function norm(s){
  s=String(s||'').toLowerCase().replace(NIQ,'');
  s=s.replace(/[ךםןףץ]/g,function(c){return FIN[c]});
  s=s.replace(/(\S)["'׳״`](?=\S)/g,'$1');            // תנ"ך -> תנכ , חמ"ד -> חמד
  s=s.replace(/[^\u05D0-\u05EA\u0620-\u064A\u0660-\u0669a-z0-9]+/g,' ');
  return s.replace(/\s+/g,' ').trim();
}
var PFX='ובהלמשכ';
var IXREF=null;
function variants(w){            // word, and word with up to 3 prefix letters stripped
  var out=[w];
  for(var i=0;i<3&&w.length-i>3&&PFX.indexOf(w[i])>=0;i++){
    var v=w.slice(i+1);
    if(v.length<=3&&IXREF&&!IXREF.vocab[v]&&!(IXREF.vocab[v+'ה']||IXREF.vocab[v+'ות'])) break;
    out.push(v);
  }
  return out;
}
function stem(w){                 // light suffix stripping
  if(w.length>=5&&/(ימ|ות|יות)$/.test(w)) return w.replace(/(יות|ימ|ות)$/,'');
  if(w.length>=5&&/ה$/.test(w)) return w.slice(0,-1);
  return w;
}
function skel(w){return w[0]+w.slice(1).replace(/[וי]/g,'')}
function dl(a,b,max){            // Damerau-Levenshtein with cutoff
  var la=a.length,lb=b.length; if(Math.abs(la-lb)>max) return max+1;
  var d=[],i,j; for(i=0;i<=la;i++){d[i]=[i];}
  for(j=0;j<=lb;j++) d[0][j]=j;
  for(i=1;i<=la;i++){var mn=99;
    for(j=1;j<=lb;j++){var c=a[i-1]===b[j-1]?0:1;
      var v=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+c);
      if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1]) v=Math.min(v,d[i-2][j-2]+1);
      d[i][j]=v; if(v<mn) mn=v;}
    if(mn>max) return max+1;}
  return d[la][lb];
}
function fuzzyEq(q,w){           // is token q a (typo) form of word w?
  if(q===w) return 0;
  if(q.length>=3&&skel(q)===skel(w)) return 0.5;
  var m=q.length>=7?2:(q.length>=4?1:0); if(!m) return 9;
  var d=dl(q,w,m); return d<=m?d:9;
}
/* ---------- dictionaries (written in plain Hebrew; normalized at load) ---------- */
var SUBJ_SYN={
 'הנדסת מחשבים':['הנדסת מחשבים'],
 'הנדסת תוכנה':['הנדסת תוכנה'],
 'ביוטכנולוגיה':['ביוטכנולוגיה','ביוטכנלוגיה'],
 'מתמטיקה':['מתמטיקה','מתימטיקה','מטמטיקה','מתמתיקה','חשבון','רياضيات','رياضيات','الرياضيات'],
 'לשון':['לשון','עברית','דקדוק','הבנת הנקרא','הבעה'],
 'ספרות':['ספרות'],'ספרות ערבית':['ספרות ערבית','אדב','أدب','الأدب'],
 'אנגלית':['אנגלית','אנגלי','english','אינגלית'],
 'ערבית':['ערבית','ערבי','عربي','العربية'],
 'תנ"ך':['תנ"ך','תנך','מקרא','חומש','תורה','נביאים'],
 'משנה':['משנה','משניות','מישנה'],
 'תלמוד':['תלמוד','גמרא','גמארא','תלמוד בבלי'],
 'הלכה':['הלכה','הלכות','דינים'],
 'מחשבת ישראל':['מחשבת ישראל','מחשבה'],
 'היסטוריה':['היסטוריה','הסטוריה','היסטוריא','היסטורייה','הסטוריא'],
 'אזרחות':['אזרחות','אזרחיות','איזרחות'],
 'גאוגרפיה':['גאוגרפיה','גיאוגרפיה','גאוגרפי','גיאוגרפי','גאגרפיה','גיאו','גאו'],
 'מדע וטכנולוגיה':['מדעים','מדע','מדע וטכנולוגיה','מוט','מו"ט','טכנולוגיה','ulum','علوم'],
 'פיזיקה':['פיזיקה','פיסיקה','פזיקה'],
 'כימיה':['כימיה','כמיה'],
 'ביולוגיה':['ביולוגיה','ביולוגייה','בילוגיה'],
 'חינוך פיננסי':['חינוך פיננסי','פיננסי','פיננסים','כלכלה','כלכלי'],
 'מולדת':['מולדת','מולדת חברה ואזרחות'],
 'כישורי חיים':['כישורי חיים','כישורים'],
 'תרבות יהודית':['תרבות יהודית','מורשת','תרבות יהודית ישראלית'],
 'חגים':['חגים','חגי ישראל','מועדים'],
 'של"ח':['של"ח','שלח','ידיעת הארץ'],
 'מדעי המחשב':['מדעי המחשב','מחשבים','תכנות'],
 'משפטים':['משפטים'],'תקשורת':['תקשורת'],'סוציולוגיה':['סוציולוגיה','סוציולוגייה'],
 'פסיכולוגיה':['פסיכולוגיה','פסיכולוגייה'],'מדעי הניהול':['מדעי הניהול','ניהול'],
 'אלקטרוניקה':['אלקטרוניקה','אלקטרוניקא'],'הוראה מתקנת':['הוראה מתקנת'],
 'אסטרטגיות למידה':['אסטרטגיות למידה','אסטרטגיות'],
 'ערבית לדוברי עברית':['ערבית לדוברי עברית']
};
var SUBJ_GROUP={'מדע וטכנולוגיה':['מדע וטכנולוגיה','פיזיקה','כימיה','ביולוגיה'],'ערבית':['ערבית','ערבית לדוברי עברית'],'לשון':['לשון'],'ספרות':['ספרות','ספרות ערבית'],'תנ"ך':['תנ"ך']};
var TYPE_SYN={
 'מבחן':['מבחן','מבחנים','בוחן','בחינה','בחינות','מבדק','מבדקים','מתכונת','מתכונות','מיצב','מיצ"ב','טסט','test','quiz','בחנים','מיבחן','מבכן'],
 'מחוון':['מחוון','מחוונים','פתרון','פתרונות','תשובות','תשובון','מחון','פיתרון','פיתרונות'],
 'דף עבודה':['דף עבודה','דפי עבודה','דף','דפים','תרגול','תרגולים','תרגיל','תרגילים','דף תרגול','worksheet','דפעבודה'],
 'שלט':['שלט','שלטים','פוסטר','פוסטרים','כרזה','כרזות'],
 'מצגת':['מצגת','מצגות','פאוורפוינט','powerpoint','שקופיות'],
 'סיכום':['סיכום','סיכומים','תקציר','סכום'],
 'משחק':['משחק','משחקים','משחקון','חידון','חידונים','game'],
 'משימה מתוקשבת':['משימה מתוקשבת','משימות מתוקשבות','מתוקשב','מתוקשבת','מתוקשבות','אונליין','מקוון','לומדה','לומדות','אינטראקטיבי','דיגיטלי'],
 'סרטון':['סרטון','סרטונים','וידאו','סרט','video'],
 'חוברת':['חוברת','חוברות','חוברת עבודה','חוברות עבודה','ספר עבודה'],
 'מערך שיעור':['מערך שיעור','מערכי שיעור','מערך','מערכים','מדריך למורה','תכנון שיעור'],
 'קומיקס':['קומיקס','קומיקסים','קומיקסיים'],
 'מאגר שאלות':['מאגר','מאגר שאלות','בנק שאלות','מאגרים','שאלות בגרות','שאלות מבגרויות'],
 'דשבורד':['דשבורד']
};
var TYPE_PL={'מבחן':'מבחנים','מחוון':'מחוונים','דף עבודה':'דפי עבודה','שלט':'שלטים','מצגת':'מצגות','סיכום':'סיכומים','משחק':'משחקים','משימה מתוקשבת':'משימות מתוקשבות','סרטון':'סרטונים','חוברת':'חוברות','מערך שיעור':'מערכי שיעור','קומיקס':'קומיקסים','מאגר שאלות':'מאגרי שאלות','דשבורד':'דשבורדים'};
var TYPE_ONE={'מבחן':'מבחן אחד','מחוון':'מחוון אחד','דף עבודה':'דף עבודה אחד','שלט':'שלט אחד','מצגת':'מצגת אחת','סיכום':'סיכום אחד','משחק':'משחק אחד','משימה מתוקשבת':'משימה מתוקשבת אחת','סרטון':'סרטון אחד','חוברת':'חוברת אחת','מערך שיעור':'מערך שיעור אחד','קומיקס':'קומיקס אחד','מאגר שאלות':'מאגר שאלות אחד','דשבורד':'דשבורד אחד'};
var STREAM_SYN={'חמ"ד':['חמ"ד','חמד','ממלכתי דתי','ממ"ד','ממד','דתי','דתיים'],'ממלכתי':['ממלכתי','ממלכתית'],'חרדי':['חרדי','חרדית','חרדים','חינוך חרדי'],'מותאם':['מותאם','מותאמת','חינוך מיוחד','מיוחד','מתקשים','שילוב','מותאמים'],'ערבית':['מגזר ערבי','בערבית','החינוך הערבי']};
var STOP=('אני רוצה רוצים רצה רציתי רוצהה מבקש מבקשת מצוא למצוא למצא תמצא תמצאי תמצאו מחפש מחפשת מחפשים חיפוש לחפש חפש תחפש תן תני תנו לי לנו לכם לך תביא תביאו הבא הביאו אפשר ניתן בבקשה יש יש לכם האם את ה של על עם או גם כל משהו איזה איזשהו איזשהי הזה הזאת הזו זה זאת זו צריך צריכה צריכים חומר חומרים חומרי ל ב מ ו ש עבור בשביל תלמידים לתלמידים לתלמידי תלמיד מורה למורה מורים כמה איפה מה שלום היי הי תודה בנושא נושא נושאים כמו קצת טוב טובים טובה חדש חדשים ממש מאוד אצלכם באתר אתר שום אין עוד הכי משו בבקשהה שיש שאפשר אותו אותה אותם ללמד שיעור לשיעור לי? הם הן הוא היא אם כן לא שאלות שאלה השבוע שבוע שבועי ספר ספרים לכיתה לכיתות כיתה כתה יחידות יחידה יח"ל יחל יח לימוד ללימוד הנושא דבר דברים קשור שקשור קשורים כללי כלליים מוכן מוכנים להדפסה הדפסה להורדה הורדה').split(' ');
/* ---------- prepared (normalized) lookups ---------- */
function prepSyn(map){var arr=[];for(var k in map){map[k].forEach(function(w){arr.push({k:k,w:norm(w),n:norm(w).split(' ').length})})}
  arr.sort(function(a,b){return b.n-a.n||b.w.length-a.w.length});return arr}
var SUBJ_L=prepSyn(SUBJ_SYN),TYPE_L=prepSyn(TYPE_SYN),STREAM_L=prepSyn(STREAM_SYN);
var STOPS={};STOP.forEach(function(w){STOPS[norm(w)]=1});
var LET={'א':1,'ב':2,'ג':3,'ד':4,'ה':5,'ו':6,'ז':7,'ח':8,'ט':9,'י':10,'יא':11,'יב':12};
var ORD={'ראשונה':1,'שנייה':2,'שניה':2,'שלישית':3,'רביעית':4,'חמישית':5,'שישית':6,'שישית':6,'שביעית':7,'שמינית':8,'תשיעית':9,'עשירית':10};
var GL='(י["״\']?[אב]|[א-י])';
function gmask(a,b){var m=0;for(var g=Math.min(a,b);g<=Math.max(a,b);g++)m|=1<<g;return m}
function L(x){return LET[x.replace(/["״']/g,'')]}
function parseGrades(raw){       // returns {mask, rest, label, bagrut}
  var s=' '+raw.replace(NIQ,'')+' ', m=0, bag=false, hit;
  var res=[
   [new RegExp('[\\sלבו](?:ה|ל|ב)?(?:כיתה|כתה|כיתות|כתות|שכבה|שכבת|קיתה|כיתא)\\s*'+GL+'[\'׳"״]?(?:\\s*(?:-|–|—|עד|ו)\\s*'+GL+'[\'׳"״]?)?(?=[\\s,.?!])','g'),function(x){m|=gmask(L(x[1]),x[2]?L(x[2]):L(x[1]))}],
   [/[\sלבו](?:ה|ל|ב)?(?:כיתה|כתה|כיתות|שכבה|שכבת)\s*(\d{1,2})(?:\s*(?:-|–|עד)\s*(\d{1,2}))?(?=[\s,.?!])/g,function(x){var a=+x[1],b=x[2]?+x[2]:a;if(a>=1&&a<=12&&b<=12)m|=gmask(a,b)}],
   [new RegExp('[\\s]'+'[לבו]?'+GL+'[\'׳"״]\\s*(?:-|–|—|עד)\\s*'+GL+'[\'׳"״]?(?=[\\s,.?!])','g'),function(x){m|=gmask(L(x[1]),L(x[2]))}],
   [new RegExp('[\\s]'+'[לבו]?'+'(י["״][אב]|[א-ט][\'׳])(?=[\\s,.?!])','g'),function(x){m|=1<<L(x[1].replace(/[\'׳]/,''))}],
   [/[\sלבו](?:ה|ל|ב)?(?:כיתה\s+|כתה\s+)?(ראשונה|שנייה|שניה|שלישית|רביעית|חמישית|שישית|שביעית|שמינית|תשיעית|עשירית)(?=[\s,.?!])/g,function(x){m|=1<<ORD[x[1]]}],
   [/[\sלבו](?:ה|ל|ב)?(?:בגרות|בגרויות|תיכון|תיכונים|על יסודי|חטיבה עליונה)(?=[\s,.?!])/g,function(x){m|=gmask(10,12); if(/בגר/.test(x[0]))bag=true}],
   [/[\sלבו](?:ה|ל|ב)?(?:חטיבת ביניים|חטיבת הביניים|חטיבה|חט"ב|חטב)(?=[\s,.?!])/g,function(){m|=gmask(7,9)}],
   [/[\sלבו](?:ה|ל|ב)?(?:יסודי|יסודית|בית ספר יסודי)(?=[\s,.?!])/g,function(){m|=gmask(1,6)}],
   [/[\sלבו](?:ה|ל|ב)?(?:גן ילדים|גני ילדים|גן|גנים|גננת|גננות|טרום חובה|קדם יסודי)(?=[\s,.?!])/g,function(){m|=1}]
  ];
  res.forEach(function(r){s=s.replace(r[0],function(){r[1](arguments);return ' '})});
  return {mask:m,rest:s.trim(),bagrut:bag};
}
var GN=['גן','א\'','ב\'','ג\'','ד\'','ה\'','ו\'','ז\'','ח\'','ט\'','י\'','י"א','י"ב'];
function gradeLabel(m,withWord){
  if(!m) return '';
  var g=[];for(var i=0;i<=12;i++) if(m&(1<<i)) g.push(i);
  if(g.length===3&&g[0]===10&&g[2]===12) return withWord?'לתיכון':'תיכון';
  if(g.length===1&&g[0]===0) return withWord?'לגן':'גן';
  var run=g.length>1&&g[g.length-1]-g[0]===g.length-1;
  if(g.length===1) return (withWord?'לכיתה ':'כיתה ')+GN[g[0]];
  if(run&&g.length===12) return withWord?'לכל הכיתות':'כל הכיתות';
  if(run) return (withWord?'לכיתות ':'כיתות ')+GN[g[0]]+'–'+GN[g[g.length-1]];
  return (withWord?'לכיתות ':'כיתות ')+g.map(function(x){return GN[x]}).join(', ');
}
/* ---------- index ---------- */
function Index(manifest, parts){
  IXREF=this; this.categories=manifest.categories||[]; this.S=manifest.S; this.ST=manifest.ST; this.T=manifest.T; this.items=[]; var self=this;
  parts.forEach(function(p){
    p.I.forEach(function(r){
      var it={H:p.H,t:r[0],d:r[1],c:p.C[r[2]],p:p.P[r[3]],a:r[4],s:manifest.S[r[5]],g:r[6],st:r[7],
              ty:r[8].split('').map(function(ch){return manifest.T[ch.charCodeAt(0)-97]}),L:r[9]};
      it.nt=' '+norm(it.t)+' '; it.nc=' '+norm(it.c)+' '; it.nd=' '+norm(it.d)+' ';
      self.items.push(it);
    });
  });
  var vocab={};
  this.items.forEach(function(it){(it.nt+it.nc).split(' ').forEach(function(w){if(w.length>=3&&!/^\d+$/.test(w)){vocab[w]=(vocab[w]||0)+1}})});
  this.vocab=vocab; this.vlist=Object.keys(vocab);
}
function wordRe(term){            // term at word start, optional Hebrew prefixes, any ending
  var t=term.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  return new RegExp(' (?:[ובהלמשכ]{0,3})'+t);
}
Index.prototype.known=function(t){var re=wordRe(t);for(var i=0;i<this.vlist.length;i++){if(re.test(' '+this.vlist[i]))return true}return false};
Index.prototype.fix=function(t){  // best vocabulary corrections for an unknown token
  var best=[],self=this,vs=variants(t);
  this.vlist.forEach(function(w){
    var bestd=9;
    variants(w).forEach(function(wv){vs.forEach(function(q){var d=fuzzyEq(stem(q),stem(wv));if(d<bestd)bestd=d;})});
    if(bestd<9) best.push({w:w,d:bestd,f:self.vocab[w]});
  });
  best.sort(function(a,b){return a.d-b.d||b.f-a.f});
  return best.slice(0,4);
};
/* ---------- query understanding ---------- */
function takeSyn(list, s){        // find dictionary words in normalized string s (whole words, optional prefixes)
  var found=[];
  list.forEach(function(e){
    var re=new RegExp('(^| )(?:[ובהלמשכ]{0,2})'+e.w.replace(/ /g,' (?:[ובהלמשכ]{0,2})')+'(?= |$)');
    var m=s.match(re);
    if(m){found.push(e.k); s=s.replace(re,' ').replace(/\s+/g,' ').trim();}
  });
  return {found:found,rest:s};
}
function fuzzySyn(list, tok){
  if(tok.length<4) return null; var best=null,bd=9;
  variants(tok).forEach(function(v,i){if(i>0&&v.length<4)return;list.forEach(function(e){if(e.n>1||e.w.length<4)return;var d=fuzzyEq(v,e.w);if(d<bd&&d<=1){bd=d;best=e.k}})});
  return best;
}

function understand(q){
  var g=parseGrades(q); var s=norm(g.rest), out={pref:/שאלות/.test(q)?['מאגר שאלות','מבחן']:null,grades:g.mask,bagrut:g.bagrut,subjects:[],types:[],streams:[],terms:[],raw:q,fixed:[]};
  var r=takeSyn(STREAM_L,s); out.streams=r.found; s=r.rest;
  r=takeSyn(TYPE_L,s); out.types=r.found; s=r.rest;
  r=takeSyn(SUBJ_L,s); out.subjects=r.found; s=r.rest;
  s.split(' ').forEach(function(tok){
    if(!tok||STOPS[tok]) return;
    if(tok.length===1) return;
    var k;
    var isKnown=IXREF&&variants(tok).some(function(v){return v.length>=3&&IXREF.vocab[v]});
    if(!isKnown&&(k=fuzzySyn(TYPE_L,tok))){out.types.push(k);out.fixed.push([tok,k]);return}
    if(!isKnown&&(k=fuzzySyn(SUBJ_L,tok))){out.subjects.push(k);out.fixed.push([tok,k]);return}
    if(STOPS[variants(tok)[1]||'']) return;
    out.terms.push(tok);
  });
  // "ערבית" next to another subject means "in Arabic" (stream)
  if(out.subjects.length>1&&out.subjects.indexOf('ערבית')>=0){out.subjects.splice(out.subjects.indexOf('ערבית'),1);out.streams.push('ערבית')}
  if(!out.subjects.length&&out.streams.indexOf('ערבית')>=0){out.streams.splice(out.streams.indexOf('ערבית'),1);out.subjects.push('ערבית')}
  if(out.types.indexOf('מאגר שאלות')>=0&&/בגר/.test(q)){out.grades|=7168}
  if(out.bagrut&&out.types.indexOf('מאגר שאלות')<0) out.terms.push('__bagrut');
  out.terms=out.terms.filter(function(t){return !/^\d+$/.test(t)||t.length>=4});
  out.types=uniq(out.types); out.subjects=uniq(out.subjects); out.streams=uniq(out.streams);
  return out;
}
var UNF={'כ':'ך','מ':'ם','נ':'ן','פ':'ף','צ':'ץ'};
function unfinal(w){return w.length>1&&UNF[w[w.length-1]]?w.slice(0,-1)+UNF[w[w.length-1]]:w}
function shown(m){
  var w=m.fz&&m.fixes&&m.fixes.length?m.fixes[0].w:m.t;
  if(IXREF){var vs=variants(w),best=null,bf=0;
    vs.forEach(function(v){var f=v.length>=3?(IXREF.vocab[v]||0):0;if(f>bf){bf=f;best=v}});
    if(best) w=best; else if(vs.length>1&&vs[1].length>=3) w=vs[1];}
  return unfinal(w);
}
function uniq(a){return a.filter(function(x,i){return a.indexOf(x)===i})}
var EXPAND={'גאומטריה':['גאומטרי','גיאומטרי','משולש','זווית','זוויות','מרובע','מקביל','שטח','היקף','מעגל','גופים','גוף','הנדסה','צורות','פיתגורס'],
 'גיאומטריה':['גאומטרי','גיאומטרי','משולש','זווית','זוויות','מרובע','מקביל','שטח','היקף','מעגל','גופים','גוף','הנדסה','צורות','פיתגורס'],
 'הנדסה':['גאומטרי','משולש','זווית','מרובע','שטח','היקף','מעגל','גופים','הנדסה'],
 'אלגברה':['משוואה','משוואות','ביטוי','ביטויים','אלגבר','פונקציה','נעלם'],
 'חגים':['חג','חגי','חנוכה','פורים','פסח','סוכות','שבועות','ראש השנה'],
 'שואה':['שואה','נאציזם','נאצי'],'כפל':['כפל','הכפל','כופל'],
 'השבוע':[],'שבת':['שבת','שבתות','שבתי']};
(function(){var o={};for(var k in EXPAND){o[norm(k)]=EXPAND[k].map(norm)}EXPAND=o})();
/* ---------- search ---------- */
Index.prototype.termMatchers=function(terms){
  var self=this;
  return terms.map(function(t){
    if(t==='__bagrut') return {t:'בגרות',soft:true,res:[wordRe('בגרות'),wordRe('שאלונ'),wordRe('מתכונת')],fz:false};
    var base=variants(t), forms=[], fz=false;
    base.forEach(function(v){forms.push(stem(v))});
    forms=uniq(forms).filter(function(f){return f.length>=2});
    var known=forms.some(function(f){return f.length>=3&&self.known(f)});
    var exact=base.some(function(v){return self.vocab[v]});
    var fixes=[];
    if(!exact&&t.length>=4){fixes=self.fix(t).filter(function(x){return known?x.d<=0.5:true}); fixes.forEach(function(x){forms.push(stem(x.w))}); fz=!known&&fixes.length>0;}
    else if(!known&&t.length>=3){fixes=self.fix(t); fixes.forEach(function(x){forms.push(stem(x.w))}); fz=fixes.length>0;}
    base.forEach(function(v){if(EXPAND[v]) EXPAND[v].forEach(function(x){forms.push(x)})});
    // keep only the longest prefix-stripped form that is known, plus fixes
    return {t:t,res:uniq(forms).map(wordRe),fz:fz,fixes:fixes,known:known};
  });
};
function streamBit(ST,name){return 1<<ST.indexOf(name)}
Index.prototype.search=function(q){
  var category=null, remainder=q, candidates=[];
  (this.categories||[]).forEach(function(c){(c.aliases||[c.name]).forEach(function(a){candidates.push({c:c,a:norm(a)})})});
  candidates.sort(function(a,b){return b.a.length-a.a.length});
  var nq=' '+norm(q)+' ';
  for(var ci=0;ci<candidates.length;ci++){
    var ca=candidates[ci], cr=new RegExp(' (?:[ובהלמשכ]{0,2})'+ca.a.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?= )');
    if(cr.test(nq)){
      category=ca.c;remainder=nq.replace(cr,' ').trim();
      var generic={'תנכ':'תנ\"ך','היסטוריה':'היסטוריה','ספרות':'ספרות'}[ca.a];
      if(generic){
        var group=this.categories.filter(function(c){return norm(c.name).indexOf(ca.a)===0});
        category=Object.assign({},category,{name:generic,subjects:[generic],stream:0,paths:group.map(function(c){return c.path})});
      }
      break;
    }
  }
  var U=understand(category?remainder:q), self=this, M=this.termMatchers(U.terms);
  U.raw=q;
  if(category) U.subjects=[];
  var subjSet=null;
  if(U.subjects.length){subjSet={};U.subjects.forEach(function(s){(SUBJ_GROUP[s]||[s]).forEach(function(x){subjSet[x]=1})})}
  var stMask=0; U.streams.forEach(function(s){if(self.ST.indexOf(s)>=0)stMask|=streamBit(self.ST,s)});
  var wantKey=U.types.indexOf('מחוון')>=0&&U.types.length>1;
  function typeOk(it){
    if(!U.types.length) return 2;
    if(wantKey){ if(it.ty[0]!=='מחוון') return 0; return U.types.some(function(T){return T!=='מחוון'&&it.ty.indexOf(T)>0})?2:1; }
    var best=0;
    U.types.forEach(function(T){
      var i=it.ty.indexOf(T);
      if(i===0) best=Math.max(best,2);
      else if(i>0&&(it.ty[0]!=='מחוון'||U.types.indexOf('מחוון')>=0)) best=Math.max(best,1);
    });
    return best;
  }
  function score(it,relax){
    if(category){
      var cp=category.path, page=it.p||'', samePage=(category.paths||[cp]).some(function(p){return page.indexOf('gesherlamorebackup-gif.github.io'+p)===0});
      var sameSubject=(category.subjects||[category.name]).indexOf(it.s)>=0;
      var sameCatalog=(it.c||'').indexOf(category.name+' › ')===0;
      if(!samePage&&!sameSubject&&!sameCatalog) return -1;
      if(/^מדור /.test(it.t)&&!sameSubject&&!sameCatalog&&(category.paths||[cp]).indexOf(page.replace(/^[^/]+/,''))<0)return -1;
      if(category.stream&&it.st&&!(category.stream&it.st))return -1;
      if(/^מדור /.test(it.t)&&(U.grades||U.streams.length||U.types.length||M.some(function(m){return !m.soft}))) return -1;
    }
    if(!relax.subj&&subjSet&&!subjSet[it.s]) return -1;
    if(!relax.grade&&U.grades&&it.g&&!(it.g&U.grades)) return -1;
    if(!relax.stream&&stMask&&!(it.st&stMask)) return -1;
    var to=typeOk(it); if(!relax.type&&!to) return -1;
    var sc=to*6+(category&&/^מדור /.test(it.t)?100:0), matched=0, need=0;
    for(var i=0;i<M.length;i++){
      var m=M[i]; if(!m.soft) need++;
      var hit=0;
      for(var j=0;j<m.res.length;j++){var re=m.res[j];
        if(re.test(it.nt)) hit=Math.max(hit,4); else if(re.test(it.nc)) hit=Math.max(hit,2); else if(re.test(it.nd)) hit=Math.max(hit,1.2);
        if(hit===4) break;}
      if(hit){ if(!m.soft) matched++; sc+=hit*(m.fz?0.7:1); }
    }
    if(need&&matched<need){ if(!relax.terms||!matched) return -1; sc-= (need-matched)*3; }
    if(U.grades&&(it.g&U.grades)) sc+=1.5; else if(U.grades) sc-=1.5;
    if(U.pref&&U.pref.indexOf(it.ty[0])>=0) sc+=3;
    if(subjSet&&subjSet[it.s]) sc+=1;
    if(stMask&&(it.st&stMask)) sc+=1;
    if(!stMask){ if(it.st&16) sc-=0.6; if(it.st&4) sc-=0.4; if(it.st&8) sc-=1.5; }
    sc-=it.t.length/400;
    return sc;
  }
  function run(relax){var r=[];for(var i=0;i<self.items.length;i++){var s=score(self.items[i],relax);if(s>=0)r.push([s,i])}
    r.sort(function(a,b){return b[0]-a[0]||a[1]-b[1]});return r.map(function(x){return self.items[x[1]]})}
  // A literal topic title wins over ambiguous type words such as "פתרון".
  // Keep an explicit grade hard for this lane; never substitute another grade.
  var literal=norm(parseGrades(q).rest).split(' ').filter(function(t){return t.length>=2&&!STOPS[t]});
  var titleHits=[];
  if(literal.length>=2&&U.grades&&!/מבחן|בוחן|מחוון|דף עבודה|מצגת|משחק|מערך שיעור|קומיקס/.test(q)){
    self.items.forEach(function(it){
      if(U.grades&&it.g&&!(it.g&U.grades))return;
      var words=it.nt.split(' ');
      var hits=literal.every(function(t){return variants(t).some(function(v){return v.length>=2&&words.some(function(w){return w===v||variants(w).indexOf(v)>=0||(v.length>=3&&w.length>=3&&skel(w)===skel(v))})})});
      if(hits)titleHits.push(it);
    });
  }
  if(titleHits.length){
    titleHits.sort(function(a,b){
      var ak=a.ty[0]==='מחוון'||a.ty[0]==='מבחן',bk=b.ty[0]==='מחוון'||b.ty[0]==='מבחן';
      return (ak?1:0)-(bk?1:0)||a.t.length-b.t.length;
    });
    U.types=[];U.fixed=[];U.terms=literal;
    if(category)U.subjects=[category.name];
    return {U:U,M:literal.map(function(t){return {t:t,res:[],fz:false,fixes:[]}}),results:titleHits,relaxed:[],category:category,literalTitle:true};
  }
  var res=run({}), relaxed=[];
  var steps=[['type','סוג'],['stream','זרם'],['grade','כיתה'],['subj','מקצוע'],['terms','נושא']];
  var rel={};
  for(var k=0;k<steps.length&&!res.length;k++){
    var st=steps[k][0];
    if(st==='type'&&!U.types.length) continue; if(st==='stream'&&!stMask) continue;
    if(st==='grade'&&!U.grades) continue; if(st==='subj'&&!subjSet) continue; if(st==='terms'&&M.length<2) continue;
    rel[st]=true; relaxed.push(steps[k][1]); res=run(rel);
  }
  if(category) U.subjects=[category.name];
  return {U:U,M:M,results:res,relaxed:relaxed,category:category};
};
/* ---------- the assistant's sentence ---------- */
function wantKeyAns(U){return U.types.indexOf('מחוון')>=0}
function answer(R){
  if(R.literalTitle)return {ok:true,text:"מצאתי "+R.results.length+" חומרים לפי הכותרת והכיתה שביקשת:"};
  var U=R.U,n=R.results.length;
  var tp=U.types.length===1?U.types[0]:null;
  var what=tp?(n===1?TYPE_ONE[tp]:n+' '+TYPE_PL[tp]):(n===1?'חומר אחד':n.toLocaleString('he-IL')+' חומרים');
  var topic=R.M.filter(function(m){return !m.soft}).map(shown);
  if(wantKeyAns(U)) {tp='מחוון'; what=n===1?TYPE_ONE[tp]:n+' '+TYPE_PL[tp];}
  var parts=[];
  if(topic.length) parts.push('ב"'+topic.join(' ')+'"');
  if(U.subjects.length) parts.push('ב'+U.subjects.join(' / '));
  if(U.streams.length) parts.push('('+U.streams.join(', ')+')');
  if(U.grades) parts.push(gradeLabel(U.grades,true));
  var desc=what+(parts.length?' '+parts.join(' '):'');
  if(!n) return {ok:false,text:'לא מצאתי חומרים מתאימים'};
  if(R.relaxed.length){
    var asked=(tp?TYPE_PL[tp]:'חומרים')+(parts.length?' '+parts.join(' '):'');
    return {ok:true,near:true,text:'לא מצאתי '+asked+' בדיוק – הנה '+(n===1?'חומר אחד קרוב':n.toLocaleString('he-IL')+' חומרים קרובים')+':'};
  }
  return {ok:true,text:'מצאתי '+desc+':'};
}
var API={shown:shown,unfinal:unfinal,norm:norm,understand:understand,parseGrades:parseGrades,gradeLabel:gradeLabel,Index:Index,answer:answer,TYPE_PL:TYPE_PL,fuzzyEq:fuzzyEq,variants:variants,stem:stem};
if(typeof module!=='undefined') module.exports=API; else root.GesherSearch=API;
})(this);
