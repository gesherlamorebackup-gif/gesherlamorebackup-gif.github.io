(function(){
var D=document,R=D.documentElement,LS=window.localStorage;
var PAL=[["כחול","#1F3C70"],["ירוק","#1B5E4B"],["סגול","#4B2E83"],["בורדו","#7A1F3D"],["גרפיט","#2F3A44"]];
var HOL=[ // start (ערב חג), end, name, emoji, search, key
["2026-12-04","2026-12-12","חנוכה","🕎","חנוכה","hanukkah"],
["2027-01-22","2027-01-23","ט\"ו בשבט","🌳","ט\"ו בשבט","tubishvat"],
["2027-03-22","2027-03-23","פורים","🎭","פורים","purim"],
["2027-04-21","2027-04-29","פסח","🍷","פסח","pesach"],
["2027-05-11","2027-05-12","יום העצמאות","🇮🇱","יום העצמאות","atzmaut"],
["2027-05-24","2027-05-25","ל\"ג בעומר","🔥","ל\"ג בעומר","lag"],
["2027-06-10","2027-06-12","שבועות","🌾","שבועות","shavuot"]];
function q(n){var m=new RegExp("[?&]"+n+"=([^&]*)").exec(location.search);return m?decodeURIComponent(m[1]):null}
function get(k){try{return LS.getItem(k)}catch(e){return null}}
function set(k,v){try{LS.setItem(k,v)}catch(e){}}
function apply(){
 var m=get("gt-mode")||(window.matchMedia&&matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light");
 R.setAttribute("data-th",m);
 var c=get("gt-col");if(c){R.style.setProperty("--n",c)}else R.style.removeProperty("--n");
 var b=D.getElementById("gt-mode");if(b)b.textContent=m==="dark"?"☀️ מצב בהיר":"🌙 מצב כהה";
 var s=D.querySelectorAll(".gt-sw");for(var i=0;i<s.length;i++)s[i].setAttribute("aria-pressed",String((c||PAL[0][1])===PAL[i][1]));
}
function bar(){
 var el=D.createElement("div");el.id="gt-bar";el.setAttribute("role","toolbar");el.setAttribute("aria-label","מראה האתר");
 var h='<div class="gt-l"><img src="/icon.png" alt="">גשר למורה</div><div class="gt-r"><button id="gt-mode" type="button"></button><span>צבע האתר:</span>';
 for(var i=0;i<PAL.length;i++)h+='<button type="button" class="gt-sw" title="'+PAL[i][0]+'" aria-label="צבע '+PAL[i][0]+'" style="background:'+PAL[i][1]+'" data-c="'+PAL[i][1]+'"></button>';
 h+='</div>';el.innerHTML=h;D.body.insertBefore(el,D.body.firstChild);
 el.addEventListener("click",function(e){var t=e.target;
  if(t.id==="gt-mode"){set("gt-mode",R.getAttribute("data-th")==="dark"?"light":"dark");apply()}
  else if(t.getAttribute&&t.getAttribute("data-c")){set("gt-col",t.getAttribute("data-c"));apply()}});
}
function today(){var p=q("date");var d=p?new Date(p+"T12:00:00"):new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate())}
function pd(s){var a=s.split("-");return new Date(+a[0],+a[1]-1,+a[2])}
function pick(){var t=today(),f=q("hol"),best=null;
 for(var i=0;i<HOL.length;i++){var h=HOL[i];if(f){if(h[5]===f)return {h:h,days:Math.round((pd(h[0])-t)/864e5)};continue}
  var s=pd(h[0]),e=pd(h[1]),ds=Math.round((s-t)/864e5);
  if(t>e)continue; if(ds>45)continue; best={h:h,days:ds};break}
 return best}
function dstr(x){return x.getDate()+"."+(x.getMonth()+1)}
function upcoming(){
 var host=D.querySelector("header.hero");if(!host||!(location.pathname==="/"||location.pathname==="/index.html"))return;
 var p=pick();if(!p)return;var h=p.h,s=pd(h[0]),e=pd(h[1]);
 var txt=p.days>1?"בעוד "+p.days+" ימים":p.days===1?"מחר בערב":p.days===0?"ערב החג הערב":"החג כבר כאן";
 if(p.days<0&&today()>e)txt="";
 var sec=D.createElement("section");sec.id="gt-up";sec.setAttribute("aria-label","מתקרב: "+h[2]);
 sec.innerHTML='<div class="gt-c"><div class="gt-fl" aria-hidden="true">'+h[3]+'</div><div class="gt-k">מתקרב בלוח השנה</div><h2><span aria-hidden="true">'+h[3]+'</span>'+h[2]+'</h2><p class="gt-d">'+dstr(s)+' עד '+dstr(e)+(txt?'<b>'+txt+'</b>':'')+'</p><div class="gt-g" id="gt-g"></div><button class="gt-b" type="button" id="gt-s">חפשו את כל חומרי '+h[2]+'</button></div>';
 host.parentNode.insertBefore(sec,host.nextSibling);
 D.getElementById("gt-s").onclick=function(){var i=D.getElementById("q");if(i){i.value=h[4];i.dispatchEvent(new Event("input",{bubbles:true}));i.focus();window.scrollTo({top:0,behavior:"smooth"})}};
 fetch("/theme/holidays.json").then(function(r){return r.json()}).then(function(j){var L=j[h[5]];if(!L)return;var g=D.getElementById("gt-g"),o="";
  for(var i=0;i<L.length;i++)o+='<a href="'+L[i].u+'">'+L[i].t+'<small>'+L[i].n+'</small></a>';g.innerHTML=o}).catch(function(){});
}
function init(){
 if(!(location.pathname==="/"||location.pathname==="/index.html"))R.setAttribute("data-gen","1");
 bar();apply();upcoming();
}
apply();
if(D.readyState==="loading")D.addEventListener("DOMContentLoaded",init);else init();
})();
