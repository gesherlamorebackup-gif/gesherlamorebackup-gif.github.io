(function(){
  var ISR=['Israel','Palestine','State of Palestine','Palestinian Territories','IL','PS','ISR','PSE',''];
  var sl=document.getElementById('sl'),tm=document.getElementById('tm'),pp=document.getElementById('pp'),err=document.getElementById('err');
  var fmt=new Intl.DateTimeFormat('he-IL',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Jerusalem'});
  var map,frames=[],ids=[],idx=0,playing=true,timer=null,ready=false,firstSymbol=null;
  function notIsr(){ // true when the line is NOT between two Israel/Palestine sides
    return ['!',['all',['in',['coalesce',['get','adm0_l'],''],['literal',ISR]],['in',['coalesce',['get','adm0_r'],''],['literal',ISR]]]];
  }
  function fixStyle(s){
    s.layers=s.layers.filter(function(l){return l.id!=='boundary_disputed'&&!/shield/.test(l.id)&&l.id!=='road_shield_us'&&l.id!=='airport'&&!/^poi/.test(l.id)});
    s.layers.forEach(function(l){
      if(l.type==='symbol'){
        l.layout['text-field']=['coalesce',['get','name:he'],''];
        if(l.layout['icon-image']&&l.id.indexOf('label_')===0){}
      }
      if(l.id==='boundary_2'||l.id==='boundary_3'||l.id==='boundary_disputed'){
        l.filter=['all',l.filter,notIsr()];
      }
      if(l.id==='label_country_1'||l.id==='label_country_2'||l.id==='label_country_3'){
        l.filter=['all',l.filter,['!=',['get','iso_a2'],'PS']];
      }
    });
    return s;
  }
  function label(i){
    var f=frames[i];if(!f)return;
    var ago=Math.round((Date.now()/1000-f.time)/60);
    tm.innerHTML=fmt.format(new Date(f.time*1000))+'<small>'+(ago<=1?'עכשיו':'לפני '+ago+' דק׳')+'</small>';
  }
  function show(i){
    idx=i;sl.value=i;
    if(ready) ids.forEach(function(id,k){map.setPaintProperty(id,'raster-opacity',k===i?0.78:0)});
    label(i);
  }
  function tick(){
    if(!playing||!frames.length)return;
    var n=(idx+1)%frames.length;show(n);
    timer=setTimeout(tick,n===frames.length-1?1800:450);
  }
  function clearRadar(){ids.forEach(function(id){if(map.getLayer(id))map.removeLayer(id);if(map.getSource(id))map.removeSource(id)});ids=[]}
  function build(d){
    clearRadar();
    frames=(d.radar&&d.radar.past)||[];
    frames.forEach(function(f,k){
      var id='rad'+k;
      map.addSource(id,{type:'raster',tiles:[d.host+f.path+'/512/{z}/{x}/{y}/2/1_1.png'],tileSize:512,maxzoom:7,attribution:''});
      map.addLayer({id:id,type:'raster',source:id,paint:{'raster-opacity':0,'raster-fade-duration':0}},firstSymbol);
      ids.push(id);
    });
    sl.max=Math.max(frames.length-1,0);
    clearTimeout(timer);show(frames.length-1);
    if(playing)timer=setTimeout(tick,1500);
  }
  function load(){
    if(!ready)return;
    fetch('https://api.rainviewer.com/public/weather-maps.json',{cache:'no-store'})
      .then(function(r){if(!r.ok)throw 0;return r.json()})
      .then(function(d){err.style.display='none';build(d)})
      .catch(function(){if(!frames.length)err.style.display='block'});
  }
  try{maplibregl.setRTLTextPlugin('https://gesher-lamore.surge.sh/rain-radar/rtl.js',false)}catch(e){}
  fetch('https://tiles.openfreemap.org/styles/positron').then(function(r){return r.json()}).then(function(s){
    s=fixStyle(s);
    for(var i=0;i<s.layers.length;i++){if(s.layers[i].type==='symbol'){firstSymbol=s.layers[i].id;break}}
    map=new maplibregl.Map({container:'map',style:s,bounds:[[34.15,29.4],[35.95,33.45]],fitBoundsOptions:{padding:8},minZoom:6,maxZoom:11,attributionControl:false,dragRotate:false});
    window.__map=map;
    map.touchZoomRotate.disableRotation();
    map.addControl(new maplibregl.NavigationControl({showCompass:false}),'top-left');
    map.addControl(new maplibregl.AttributionControl({compact:false,customAttribution:'Radar: <a href="https://www.rainviewer.com" target="_blank" rel="noopener">RainViewer</a>'}));
    map.on('load',function(){ready=true;load()});
  }).catch(function(){err.style.display='block'});
  pp.addEventListener('click',function(){
    playing=!playing;pp.textContent=playing?'⏸ עצור':'▶ נגן';
    clearTimeout(timer);if(playing)timer=setTimeout(tick,300);
  });
  sl.addEventListener('input',function(){playing=false;pp.textContent='▶ נגן';clearTimeout(timer);show(+sl.value)});
  setInterval(load,5*60*1000);
})();
