'use strict';
(function(){
const KEY='gesher-reading-lanes-audio-v1';
let prefs={vol:0.6,music:true};
try{const s=JSON.parse(localStorage.getItem(KEY)||'{}');if(typeof s.vol==='number'&&s.vol>=0&&s.vol<=1)prefs.vol=s.vol;if(typeof s.music==='boolean')prefs.music=s.music;}catch{}
function save(){try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch{}}
let ctx=null,master=null,sfxBus=null,musBus=null,on=false,musicTimer=null,step=0;
const $=id=>document.getElementById(id);
function ensure(){
 if(ctx)return true;
 const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
 ctx=new AC();master=ctx.createGain();master.gain.value=prefs.vol;master.connect(ctx.destination);
 sfxBus=ctx.createGain();sfxBus.gain.value=0.9;sfxBus.connect(master);
 musBus=ctx.createGain();musBus.gain.value=0.22;musBus.connect(master);
 return true;}
function tone(f,t0,d,type,vol,bus,f2){
 const o=ctx.createOscillator(),g=ctx.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t0);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t0+d);
 g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(vol,t0+0.015);g.gain.exponentialRampToValueAtTime(0.0001,t0+d);
 o.connect(g);g.connect(bus||sfxBus);o.start(t0);o.stop(t0+d+0.05);}
function noise(t0,d,vol,fq,bus){
 const n=Math.floor(ctx.sampleRate*d),buf=ctx.createBuffer(1,n,ctx.sampleRate),a=buf.getChannelData(0);
 for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*(1-i/n);
 const s=ctx.createBufferSource();s.buffer=buf;const fl=ctx.createBiquadFilter();fl.type='bandpass';fl.frequency.value=fq;fl.Q.value=0.8;
 const g=ctx.createGain();g.gain.value=vol;s.connect(fl);fl.connect(g);g.connect(bus||sfxBus);s.start(t0);}
const N={C4:261.63,D4:293.66,E4:329.63,G4:392,A4:440,C5:523.25,D5:587.33,E5:659.25,G5:783.99,A3:220,G3:196,F4:349.23,E3:164.81};
const sfx={
 pick(){if(!on)return;const t=ctx.currentTime;tone(N.G4,t,0.09,'triangle',0.18);},
 roll(){if(!on)return;const t=ctx.currentTime;noise(t,0.68,0.35,220);noise(t+0.05,0.6,0.18,500);for(let i=0;i<7;i++)tone(90+i*6,t+i*0.09,0.08,'sine',0.08);},
 strike(){if(!on)return;const t=ctx.currentTime;noise(t,0.35,0.5,2400);noise(t+0.02,0.3,0.4,1200);for(let i=0;i<6;i++)tone(700+Math.random()*900,t+i*0.045,0.12,'square',0.05);},
 right(){if(!on)return;const t=ctx.currentTime;[N.C5,N.E5,N.G5].forEach((f,i)=>tone(f,t+0.2+i*0.1,0.25,'triangle',0.22));},
 wrong(){if(!on)return;const t=ctx.currentTime;tone(300,t,0.18,'sine',0.2,sfxBus,240);tone(240,t+0.18,0.28,'sine',0.2,sfxBus,190);},
 stage(){if(!on)return;const t=ctx.currentTime+0.6;[N.C5,N.E5,N.G5,N.C5*2].forEach((f,i)=>tone(f,t+i*0.12,0.3,'triangle',0.2));tone(N.C5*2,t+0.5,0.6,'sine',0.14);},
 all(){if(!on)return;const t=ctx.currentTime+0.6;[N.C5,N.D5,N.E5,N.G5,N.A4*2,N.C5*2,N.E5*2].forEach((f,i)=>tone(f,t+i*0.13,0.4,'triangle',0.22));}
};
const mel=[N.E4,N.G4,N.A4,N.G4,N.E4,N.D4,N.E4,N.G4, N.A4,N.C5,N.A4,N.G4,N.E4,N.D4,N.C4,N.D4];
const bass=[N.C4/2,N.C4/2,N.A3/2,N.A3/2,N.F4/2,N.F4/2,N.G3/2,N.G3/2];
function musicTick(){
 if(!on||!prefs.music||!ctx)return;
 const t=ctx.currentTime+0.05,i=step%16;
 tone(mel[i],t,0.38,'sine',0.5,musBus);
 if(i%2===0)tone(bass[(i>>1)%8],t,0.7,'triangle',0.45,musBus);
 step++;}
function startMusic(){stopMusic();if(!on||!prefs.music)return;musicTick();musicTimer=setInterval(musicTick,420);}
function stopMusic(){if(musicTimer){clearInterval(musicTimer);musicTimer=null;}}
function ui(){
 const b=$('sndBtn'),st=$('sndState');
 b.setAttribute('aria-pressed',String(on));
 b.className=on?'snd-on':'snd-off';
 st.textContent=on?'🔊 הַצְּלִילִים פְּעִילִים. לְהַשְׁתָּקָה לִלְחֹץ':'🔇 הַצְּלִילִים כְּבוּיִים. לְהַדְלָקָה לִלְחֹץ';
}
function setOn(v){
 if(v&&!ensure()){$('sndNote').textContent='הַדַּפְדְּפָן אֵינוֹ תּוֹמֵךְ בְּצְלִילִים.';return;}
 on=v;ui();
 if(on){ctx.resume&&ctx.resume();master.gain.value=prefs.vol;startMusic();sfx.pick();$('sndNote').textContent='';}
 else{stopMusic();if(ctx)ctx.suspend&&ctx.suspend();}
}
function build(){
 const css=document.createElement('style');
 css.textContent='body{padding-bottom:200px}#sndDock{position:fixed;inset-block-end:12px;inset-inline-start:12px;z-index:50;background:#fff;color:#263c58;border:2px solid #263c58;border-radius:16px;padding:10px 12px;display:flex;flex-direction:column;gap:6px;max-width:260px;box-shadow:0 4px 14px rgba(38,60,88,.25);font-size:15px}#sndBtn{font:inherit;font-weight:700;border-radius:12px;border:2px solid #263c58;padding:10px 12px;min-height:48px;cursor:pointer}#sndBtn.snd-off{background:#fff0e8;color:#263c58}#sndBtn.snd-on{background:#263c58;color:#fff}#sndDock label{display:flex;gap:8px;align-items:center;font-size:14px}#sndDock input[type=range]{width:100%;min-height:28px}#sndNote{margin:0;font-size:13px;min-height:0}@media(max-width:560px){#sndDock{max-width:200px;padding:8px}}';
 document.head.appendChild(css);
 const d=document.createElement('div');d.id='sndDock';d.setAttribute('role','group');d.setAttribute('aria-label','צְלִילִים');
 d.innerHTML='<button id="sndBtn" type="button" aria-pressed="false"><span id="sndState"></span></button><label><span>עוֹצְמָה</span><input id="sndVol" type="range" min="0" max="100" step="5" aria-label="עוֹצְמַת צְלִילִים"></label><label><input id="sndMus" type="checkbox"> מוּזִיקַת רֶקַע</label><p id="sndNote" role="status"></p>';
 document.body.appendChild(d);
 $('sndVol').value=Math.round(prefs.vol*100);$('sndMus').checked=prefs.music;
 $('sndBtn').onclick=()=>setOn(!on);
 $('sndVol').oninput=e=>{prefs.vol=Number(e.target.value)/100;save();if(master)master.gain.value=prefs.vol;};
 $('sndMus').onchange=e=>{prefs.music=e.target.checked;save();if(on){prefs.music?startMusic():stopMusic();}};
 const st=document.querySelector('#settings p');if(st&&/צְלִילִים/.test(st.textContent))st.textContent='אֵין הַקְרָאָה בְּקוֹל. אֶפְשָׁר לְהַדְלִיק צְלִילִים וּמוּזִיקָה בַּלַּחְצָן שֶׁבְּתַחְתִּית הַמָּסָךְ. אֶפְשָׁר לִקְרֹא יַחַד עִם מְבֻגָּר.';
 ui();
 // hooks, without touching game.js
 $('lanes').addEventListener('click',e=>{if(e.target.closest('.lane')&&!e.target.closest('.lane').disabled)sfx.pick();});
 $('roll').addEventListener('click',()=>{if(!$('roll').disabled)sfx.roll();},true);
 const fb=$('feedback');let last='';
 new MutationObserver(()=>{
  const c=fb.className,tx=fb.textContent;if(!c.includes('good')&&!c.includes('wrong')){last='';return;}const key=c+'|'+tx;if(key===last)return;last=key;
  if(c.includes('good')){sfx.strike();sfx.right();if(/36/.test(tx)&&/הִשְׁלַמְתֶּם/.test(tx))sfx.all();else sfx.stage();}
  else if(c.includes('wrong')){sfx.wrong();}
 }).observe(fb,{attributes:true,childList:true,characterData:true,subtree:true});
 document.addEventListener('visibilitychange',()=>{if(!ctx)return;if(document.hidden){stopMusic();}else if(on){startMusic();}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
})();
