(function(){
var d=document,h=d.documentElement;
var LINKS=[
 {grp:'תנ"ך',h:'/tmh-hub/'},
 {t:'מרכז לימוד - ראשי',h:'/tmh-hub/'},
 {t:'יסודי ממלכתי',h:'/tmh-hub/yesodi/'},
 {t:'חטיבת ביניים',h:'/tmh-hub/hativa/'},
 {t:'תיכון ממלכתי (בגרות)',h:'/tmh-hub/tichon/'},
 {t:'שאלון 1261',h:'/tmh-hub/tichon/s1261/',sub:1},
 {t:'שאלון 1262',h:'/tmh-hub/tichon/s1262/',sub:1},
 {t:'נושאים נוספים',h:'/tmh-hub/tichon/topics/',sub:1},
 {t:'סימולציות בגרות',h:'/tmh-hub/tichon/sim/',sub:1},
 {t:'מילון מושגים',h:'/tmh-hub/tichon/glossary/',sub:1},
 {t:'שלטים לכיתה',h:'/tmh-hub/posters/',sub:1},
 {t:'משחק תנ"ך: מסע בתנ"ך (שאלון 1261)',h:'https://tmh-masa-tanakh.sites.tab.bot/',ext:1,sub:1},
 {t:'משחק תנ"ך: מסע האבות (שאלון 1261)',h:'https://tmh-masa-avot.sites.tab.bot/',ext:1,sub:1},
 {t:'משחק תנ"ך: מסע בתנ"ך – שאלון 1262',h:'https://tmh-masa-1262.sites.tab.bot/',ext:1,sub:1},
 {t:'משחק תנ"ך: שייכות וזרות',h:'/tmh-hub/tichon/topics/game-shayachut/',sub:1},
 {t:'משחקי תנ"ך לבגרות (1261, 1262)',h:'/tmh-hub/games/tanakh/',sub:1},
 {grp:'היסטוריה ואזרחות',h:'/tmh-hub/historia-ezrahut/'},
 {t:'ראשי - היסטוריה ואזרחות',h:'/tmh-hub/historia-ezrahut/'},
 {t:'היסטוריה ממלכתי',h:'/tmh-hub/historia-ezrahut/historia/',sub:1},
 {t:'אזרחות',h:'/tmh-hub/historia-ezrahut/ezrahut/',sub:1},
 {t:'משחקי חזרה: היסטוריה ממלכתי',h:'/tmh-hub/games/historia/',sub:1},
 {t:'משחקי חזרה: אזרחות',h:'/tmh-hub/games/ezrahut/',sub:1},
 {grp:'משחקים',h:'/tmh-hub/tichon/#games'},
 {t:'תנ"ך: מסע בתנ"ך (שאלון 1261)',h:'https://tmh-masa-tanakh.sites.tab.bot/',ext:1},
 {t:'תנ"ך: מסע האבות (שאלון 1261)',h:'https://tmh-masa-avot.sites.tab.bot/',ext:1},
 {t:'תנ"ך: מסע בשאלון 1262',h:'https://tmh-masa-1262.sites.tab.bot/',ext:1},
 {t:'תנ"ך: שייכות וזרות',h:'/tmh-hub/tichon/topics/game-shayachut/'},
 {t:'משחקי חזרה: תנ"ך לבגרות',h:'/tmh-hub/games/tanakh/'},
 {t:'משחקי חזרה: היסטוריה ממלכתי',h:'/tmh-hub/games/historia/'},
 {t:'משחקי חזרה: אזרחות',h:'/tmh-hub/games/ezrahut/'},
 {t:'כל משחקי החזרה',h:'/tmh-hub/games/'}
];
var nav=d.createElement('nav');nav.id='site-nav';nav.setAttribute('aria-label','ניווט ראשי באתר');
var title=d.createElement('h2');title.textContent='ניווט באתר';nav.appendChild(title);
var path=location.pathname;
LINKS.forEach(function(it){
 if(it.grp){var g=d.createElement(it.h?'a':'div');g.className='grp';if(it.h)g.href=it.h;g.textContent=it.grp;nav.appendChild(g);return}
 var a=d.createElement('a');a.href=it.h;a.textContent=it.t;
 if(it.sub)a.classList.add('sub');
 if(it.ext){a.classList.add('ext');a.target='_blank';a.rel='noopener'}
 nav.appendChild(a);
});
var best=null,bestLen=0;
nav.querySelectorAll('a[href^="/"]').forEach(function(a){
 var h=a.getAttribute('href');
 if(path===h||path.indexOf(h)===0){if(h.length>bestLen){best=a;bestLen=h.length}}
});
if(best)best.classList.add('active');
var btn=d.createElement('button');btn.id='site-nav-toggle';btn.type='button';btn.innerHTML='☰ ניווט';btn.setAttribute('aria-expanded','false');btn.setAttribute('aria-controls','site-nav');
var bd=d.createElement('div');bd.id='site-nav-backdrop';
function setOpen(o){
 h.classList.toggle('sidenav-open',o);nav.classList.toggle('open',o);bd.classList.toggle('show',o);
 btn.setAttribute('aria-expanded',String(o));
 if(matchMedia('(min-width:1200px)').matches){try{localStorage.setItem('sidenav',o?'1':'0')}catch(e){}}
}
btn.onclick=function(){setOpen(!h.classList.contains('sidenav-open'))};
bd.onclick=function(){setOpen(false)};
nav.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a');if(a&&!matchMedia('(min-width:1200px)').matches)setOpen(false)});
d.addEventListener('keydown',function(e){if(e.key=='Escape'&&h.classList.contains('sidenav-open'))setOpen(false)});
d.body.appendChild(bd);d.body.appendChild(nav);d.body.appendChild(btn);
var wide=matchMedia('(min-width:1200px)').matches;
var saved=null;try{saved=localStorage.getItem('sidenav')}catch(e){}
if(location.hash==='#side-nav-open'){setOpen(true)}else{setOpen(wide?(saved===null?true:saved==='1'):false)}
})();
