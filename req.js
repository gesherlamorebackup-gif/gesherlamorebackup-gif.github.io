/* 📩 פינת הבקשות – זהה במבנה ובתפקוד לפינת הבקשות של האתר המקורי; הפניה נשלחת לתיבת האתר דרך /api/request */
(function(){if(window.__rreq)return;window.__rreq=1;
var SUBJ={'tanach':'תנ"ך חמ"ד','mishna':'משנה – חמ"ד','halacha':'הלכה – חמ"ד','talmud':'תלמוד חמ"ד','tanach-mamlachti':'תנ"ך ממלכתי','historia':'היסטוריה ממלכתי','historia-hemed':'היסטוריה חמ"ד','ezrahut':'אזרחות','moledet':'מולדת, חברה ואזרחות','geo':'גאוגרפיה','math':'מתמטיקה','lashon':'לשון ועברית','english':'אנגלית','arabic':'ערבית','kishurim':'כישורי חיים','hagim':'תרבות ישראלית','madaim':'מדעים','fin-ed-9':'חינוך פיננסי','hinuch-taavurati-10':'חינוך תעבורתי','arabic-otiyot':'ערבית – אותיות','ulum':'علوم','riyadiyat':'رياضيات'};
function g(){var m=/\/g(\d)\//.exec(location.pathname);return m?['','א׳','ב׳','ג׳','ד׳','ה׳','ו׳','ז׳','ח׳','ט׳','י׳'][+m[1]]||'':'';}
function s(){var m=/^\/([a-z0-9-]+)\//.exec(location.pathname);return m&&SUBJ[m[1]]?SUBJ[m[1]]:'';}
var css="#rq{max-width:760px;margin:26px auto 10px;padding:16px 18px;background:#FBF7EE;border:2px solid #E6DCC5;border-radius:16px;direction:rtl}#rq h3{margin:0 0 4px;font-size:20px;color:#1F3A5F}#rq .s{margin:0 0 10px;color:#5E6470;font-size:14px}#rq label{display:block;font-weight:700;font-size:14px;margin:8px 0 3px;color:#1F3A5F}#rq input,#rq textarea{width:100%;box-sizing:border-box;border:1.5px solid #D8CCB0;border-radius:10px;padding:8px 10px;font:15px Heebo,system-ui,sans-serif;background:#fff}#rq textarea{min-height:80px}#rq .row{display:flex;gap:10px}#rq .row>div{flex:1}#rq .hp{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}#rq .go{margin-top:12px;background:#B8902F;color:#fff;border:0;border-radius:10px;padding:10px 18px;font:700 15px Heebo,system-ui,sans-serif;cursor:pointer}#rq .go:disabled{opacity:.6}#rq .er{color:#b91c1c;font-size:14px;min-height:1em}";
function place(){if(document.getElementById('rq'))return;var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
var w=document.createElement('section');w.id='rq';w.setAttribute('aria-label','בקשו חומרים חדשים');var t0=Date.now();
w.innerHTML='<form id="rqf" novalidate><h3>בקשו חומרים חדשים</h3><p class="s">חסרים לכם דף עבודה, מצגת, מבחן או משחק? כתבו מה שאתם צריכים ונכין. צריך למלא את פירוט הבקשה בלבד. אין צורך בשם; שאר השדות אופציונליים.</p>'+
'<div class="row"><div><label for="rq-g">כיתה</label><input id="rq-g" name="grade" maxlength="40" value="'+g()+'"></div><div><label for="rq-s">מקצוע</label><input id="rq-s" name="subject" maxlength="60" value="'+s()+'"></div></div>'+
'<label for="rq-d">פירוט – מה אתם צריכים?</label><textarea id="rq-d" name="details" maxlength="1500" placeholder="למשל: דף עבודה בשברים עם מחוון"></textarea>'+
'<label for="rq-c">אימייל או טלפון <small>(אופציונלי, אם תרצו מענה)</small></label><input id="rq-c" name="contact" maxlength="120" inputmode="email" autocomplete="off">'+
'<div class="hp" aria-hidden="true"><input name="website" tabindex="-1" autocomplete="off"></div><div class="er" role="alert"></div><button type="submit" class="go">שליחת הבקשה</button></form>';
var fs=document.getElementsByTagName('footer'),f=fs.length?fs[fs.length-1]:null;if(f)f.parentNode.insertBefore(w,f);else document.body.appendChild(w);
var F=w.querySelector('form'),er=w.querySelector('.er');
F.onsubmit=function(e){e.preventDefault();er.textContent='';var d={grade:F.grade.value.trim(),subject:F.subject.value.trim(),details:F.details.value.trim(),contact:F.contact.value.trim(),website:F.website.value,page:location.pathname,site:location.hostname.split('.')[0],ms:Date.now()-t0};
if(!d.details){er.textContent='כתבו בפירוט מה אתם צריכים 🙂';F.details.focus();return;}
if(d.website){er.textContent='לא ניתן לשלוח את הבקשה. רעננו ונסו שוב.';return;}
if(false){F.innerHTML='<div style="text-align:center"><div style="font-size:34px">✅</div><h3>תודה! הבקשה נשלחה</h3></div>';return;}
var b=F.querySelector('.go');b.disabled=true;b.textContent='שולח…';
fetch('/api/request',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(d),credentials:'omit'}).then(function(r){return r.json().then(function(j){return [r.status,j];});}).then(function(a){
if(a[1]&&a[1].ok&&a[1].saved){F.innerHTML='<div style="text-align:center"><div style="font-size:34px">✅</div><h3>תודה! הבקשה נשלחה</h3><p class="s">הבקשה נשמרה. נעבור עליה ונכין את החומר בהקדם.</p></div>';if(a[1].id){var confirmation=document.createElement('small');confirmation.textContent='מזהה בקשה: '+a[1].id;F.appendChild(confirmation);}return;}
b.disabled=false;b.textContent='שליחת הבקשה';er.textContent='השליחה לא הצליחה, נסו שוב.';}).catch(function(){b.disabled=false;b.textContent='שליחת הבקשה';er.textContent='השליחה לא הצליחה, בדקו את החיבור ונסו שוב.';});};}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',place);else place();})();

/* Existing-material suggestions. Matching runs locally against the site's public index. */
(function(){
'use strict';
var ready,ix,timer,seq=0;
function load(){
 if(ready)return ready;
 ready=new Promise(function(resolve,reject){
  if(window.GesherSearch)return resolve();
  var s=document.createElement('script');s.src='/search/engine.js';s.onload=resolve;s.onerror=reject;document.head.appendChild(s);
 }).then(function(){return fetch('/search/data/manifest.json',{credentials:'omit'}).then(function(r){if(!r.ok)throw Error();return r.json()})}).then(function(m){
  return Promise.all(m.files.map(function(f){return fetch('/search/data/'+f,{credentials:'omit'}).then(function(r){if(!r.ok)throw Error();return r.json()})})).then(function(p){ix=new window.GesherSearch.Index(m,p);return ix});
 }).catch(function(e){ready=null;throw e});return ready;
}
var hosts={'tanach-mishna-hemed':'','miktsoot-hub':'','tmh-hub':'/tmh-hub','tmh-komiks':'/komiks','madaim':'/madaim','riyadiyat':'/riyadiyat','ulum':'/ulum','jughrafia':'/jughrafia','fin-ed-9-hub':'/fin-ed','hinuch-taavurati-10':'/taavura','gesher-banks':'/banks'};
function pageURL(it){
 var raw=it.p||'',m=/^([^/~]+)~(\/.*)$/.exec(raw),u;
 if(m&&Object.prototype.hasOwnProperty.call(hosts,m[1]))u=hosts[m[1]]+m[2];
 else if(m)u='https://gesherlamorebackup-gif.github.io/quizzes/'+m[1]+'.sites.tab.bot'+m[2];
 else if(raw.indexOf('gesherlamorebackup-gif.github.io/')===0)u='/'+raw.split('/').slice(1).join('/');
 else return null;
 if(it.a)u+='#'+encodeURIComponent(it.a);
 return u;
}
function attach(){
 var f=document.getElementById('rqf');if(!f||document.getElementById('rq-existing'))return;
 var box=document.createElement('section');box.id='rq-existing';box.setAttribute('aria-label','חומרים קיימים באתר');box.setAttribute('aria-live','polite');box.hidden=true;f.parentNode.insertBefore(box,f.nextSibling);
 var st=document.createElement('style');st.textContent='#rq-existing{margin-top:16px;padding:16px;background:#fff;border:1px solid #d8ccb0;border-radius:12px;text-align:right;overflow-wrap:anywhere}#rq-existing h3{font-size:19px;margin:0 0 8px}#rq-existing p{font-size:14px;line-height:1.7;margin:8px 0}#rq-existing ul{padding:0;list-style:none}#rq-existing li{padding:10px 0;border-bottom:1px solid #eee}#rq-existing a{display:block;min-height:44px;line-height:1.6;color:#164e63;font-weight:700}#rq-existing small{display:block;color:#525866;line-height:1.6}#rq-existing button{font:inherit;min-height:44px;padding:8px 14px;border:1px solid #b8902f;background:white;border-radius:8px;cursor:pointer}';document.head.appendChild(st);
 var fields=['grade','subject','details'];
 function text(s,tag){var p=document.createElement(tag||'p');p.textContent=s;box.appendChild(p);return p}
 function check(){
  var n=++seq,d=f.elements.details;if(!d)return;
  var detail=d.value.trim();if(detail.length<3){box.hidden=true;box.replaceChildren();return}
  var subject=f.elements.subject.value.trim(),grade=f.elements.grade.value.trim();
  var q=subject+' '+(grade?' כיתה '+grade:'')+' '+detail;
  box.hidden=false;box.replaceChildren();text('בודקים חומרים קיימים באתר…');
  return load().then(function(){
   if(n!==seq)return;
   var r=ix.search(q),seen={},items=[];
   if(!r.relaxed.length)r.results.forEach(function(it){var u=pageURL(it),pg=u&&/\/g(\d{1,2})\//.exec(u);if(r.U.grades&&pg&&!(r.U.grades&(1<<(+pg[1]))))return;if(r.U.grades&&!(it.g&r.U.grades))return;if(/^📎?\s*חומר למידה$/.test(it.t))return;if(u&&!seen[u]&&items.length<6){seen[u]=1;items.push({it:it,url:u})}});
   box.replaceChildren();
   if(items.length){
    text('מצאנו חומרים שעשויים להתאים לבקשה','h3');text('אפשר לפתוח את החומרים כבר עכשיו. ההתאמה היא לפי מילות הבקשה, המקצוע והכיתה, ומומלץ לבדוק את התוכן. אפשר עדיין לשלוח בקשה להשלמה.');
    var ul=document.createElement('ul');box.appendChild(ul);
    items.forEach(function(x){var li=document.createElement('li'),a=document.createElement('a'),s=document.createElement('small');a.href=x.url;a.target='_blank';a.rel='noopener';a.textContent=x.it.t;s.textContent=x.it.s+' · '+window.GesherSearch.gradeLabel(x.it.g);li.appendChild(a);li.appendChild(s);ul.appendChild(li)});
   }else{text('לא נמצאה התאמה מדויקת בחיפוש האוטומטי','h3');text('ייתכן שהחומר מופיע בניסוח אחר. אפשר לשנות את פירוט הבקשה או לשלוח אותה כרגיל. החיפוש אינו מאשר שהחומר חסר באתר.');}
   text('הבדיקה מתבצעת בדפדפן בלבד, ללא שליחת הטקסט לשירות חיפוש או לשירות בינה מלאכותית. רק לחיצה על שליחת הבקשה שולחת את שדות הטופס הקיימים.');
  }).catch(function(){if(n!==seq)return;box.replaceChildren();text('בדיקת החומרים אינה זמינה כרגע','h3');text('אפשר לשלוח את הבקשה כרגיל ולנסות שוב מאוחר יותר.');var b=document.createElement('button');b.type='button';b.textContent='בדיקה חוזרת';b.onclick=check;box.appendChild(b)});
 }
 fields.forEach(function(name){f.elements[name].addEventListener('input',function(){clearTimeout(timer);timer=setTimeout(check,500)})});
 f.addEventListener('submit',function(){clearTimeout(timer);check()});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',attach);else attach();
})();

/* prefill details from ?err=<page path> (דווחו על טעות) */
(function(){
 function prefill(){
  try{
   var q=new URLSearchParams(location.search);
   var err=q.get('err');
   if(!err)return;
   var d=document.getElementById('rq-d');
   if(!d)return;
   d.value='\u05d3\u05d9\u05d5\u05d5\u05d7 \u05e2\u05dc \u05d8\u05e2\u05d5\u05ea \u05d1\u05e2\u05de\u05d5\u05d3: '+err+'\n';
   var lbl=d.closest('label')||d.previousElementSibling;
   d.focus();
  }catch(e){}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',prefill);else prefill();
})();
