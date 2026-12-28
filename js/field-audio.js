'use strict';
// Resolve the player's world coordinates, independent of camera scroll or zoom.
// The game and the listening room share this resolver and the playback engine.
const FieldMix = (() => {
  function phase(time) {
    const t=time%1440;
    return t<300 || t>=1080 ? 'night' : t<660 ? 'morning' : t<960 ? 'wind' : 'evening';
  }
  function groundAt({map,x,y,tile,hidden}) {
    if (map==='town') {
      if (y>=620 && y<943 || x>1390 && y>518 || Math.abs(x-768)<172 && y<580 ||
          y>448 && y<494 && x>450 && x<1070 || x>1070 && y<551) return 'stone';
      if (x<440 && y>385 && y<560) return 'dirt';
      return 'gravel';
    }
    if (map==='flat') return tile==='W' || tile==='E' && y>=440 ? 'stone':'wood';
    if (['bandai','common','office','stage','hall','hut','lodge'].includes(map)) return 'wood';
    if (map==='bath'||map==='women') return 'stone';
    if (map==='grotto') return y<296 || x<211 || x>909 ? 'water':'stone';
    if (map==='spring') return x>=950 && x<=1160 && y>=592 && y<=709 ? 'wood':'stone';
    if (hidden!=null) return [1,3,6,10].includes(hidden)?'metal':[0,2,9,11].includes(hidden)?'wood':'stone';
    const area=Ridges[map];
    if (!area) return 'stone';
    for(const [a,b] of [area.north,area.south]) {
      if (Math.abs(x-a)<89 && Math.abs(y-b)<90) return 'stone';
    }
    if(map==='trail'){
      if(Math.abs(x-1440)<204 && (Math.abs(y-904)<82 || Math.abs(y-1502)<82))return 'wood';
      return 'gravel';
    }
    if(map==='vents') return Math.hypot(x-1790,y-1180)<92 ? 'metal':'gravel';
    // On the forest trails only the outer verge is grass.
    for (const path of area.lanes) for(let i=1;i<path.length;i++){
      const [a,b]=path[i-1], [c,d]=path[i];
      const dx=Math.max(0,Math.min(a,c)-x,x-Math.max(a,c));
      const dy=Math.max(0,Math.min(b,d)-y,y-Math.max(b,d));
      if(dx*dx+dy*dy<54*54)return 'dirt';
    }
    return 'grass';
  }
  function layers(s) {
    const {map,x,y,time,flow,boiler,power,activity}=s;
    const out={}, day=phase(time);
    // One voice per recording even if two emitters share it.
    function put(id,gain=1,pan=0) {
      if(gain>.004 && (!out[id] || out[id].gain<gain)) out[id]={gain,pan};
    }
    function near(id,a,b,radius,strength=1,inner=35){
      const d=Math.hypot(a-x,b-y);
      const u=Math.min(1,Math.max(0,(d-inner)/(radius-inner)));
      put(id,strength*(1-u*u*(3-2*u)),.69*Math.tanh((a-x)/205));
    }
    const outdoor=['town','woods','trail','vents','spring'].includes(map);
    if(outdoor) {
      const exposure=map==='town' ? .69:map==='woods'?1:.75;
      put(day,exposure);
      if(day!=='wind')put('wind',exposure*(day==='morning' ? .46:.23));
    }
    switch(map){
      case 'town':
        put('town',day==='night' ? .3:1);
        near('fountain',768,475,439,1,104);
        if(flow)near('pipe',768,905,314,.6,87);
        if(boiler)near('boiler',889,847,315,.88,88);
        break;
      case 'office':
        put('room',.86); near('town',480,451,315,day==='night' ? .13:.36); break;
      case 'flat':
        put('room');
        if(activity){
          const {x:a,y:b,k}=activity;
          if(k==='stove')near('boil',a,b,450);
          if(k==='sink'||k==='tub')near('fountain',a,b,403,.74);
          if(k==='tub'||k==='laundry')near('bubbles',a,b,359);
          if(k==='laundry')near('pipe',a,b,370,.73);
        }
        break;
      case 'common': case 'stage': case 'hall':
        put('hall',map==='stage' ? .56:1);
        near('town',480,495,274,day==='night' ? .10:.29); break;
      case 'bandai':
        put('room');
        if(flow){
          near('fountain',152,327,520,.95,75);
          near('bubbles',152,327,331,1,60);
          near('pipe',650,173,440,.52);
        }
        if(boiler)near('boiler',285,170,355,.66);
        break;
      case 'women': case 'bath': case 'hut':
        put(map==='hut'?'room':'hall');
        if(flow){
          near('fountain',620,map==='hut'?404:285,882,1,180);
          near('bubbles',620,374,558,1,211);
          if(boiler)near('boiler',907,221,512,.58);
        }
        break;
      case 'woods':
        if(power)near('motor',1690,2040,394);
        break;
      case 'trail':
        near('river',1440+14*Math.sin(y/85),y,781,1,159);
        near('falls',1150,250,602,1,90);
        near('drain',2300,540,480,.75);
        near('fountain',445,1930,380);
        break;
      case 'grotto':
        put('cave'); near('falls',x,136,690,.98,100); break;
      case 'vents':
        near('steam',560,1670,542);
        near('steam',1150,1170,610,1.22);
        if(flow)near('pipe',1790,1180,510,1.06);
        if(power)near('motor',2580,1700,410);
        break;
      case 'spring':
        if(!s.dry)near('bubbles',556,395,608,1.5,245);
        // The inlet stays full while the saucer blocks the downstream reach.
        near('drain',1054,Math.min(y,flow?944:398),flow?606:376,flow?1:.54,56);
        if(flow)near('river',1054,Math.max(476,y),536,.73,47);
        break;
      case 'lodge':put('room');put('wind',.27);break;
      default:put([0,2,6,11].includes(s.hidden)?'room':'cave',.74);
    }
    return out;
  }
  return {layers,phase,groundAt};
})();

function fieldPlayer(ctx,bank,output=ctx.destination) {
  const buffers=new Map(), loops=new Map(), shots=new Set();
  const amb=ctx.createGain(), feet=ctx.createGain();
  amb.connect(output);feet.connect(output);
  let ambient=.7, steps=.7, distance=null, side=0, location='', count=0, lastGround='';
  const bytes=str=>Uint8Array.from(atob(str),c=>c.charCodeAt(0));
  // Decoding only fills the cache. A completed load cannot resurrect a stale map.
  function load(id) {
    if(buffers.has(id))return buffers.get(id);
    const sample=bank.samples[id];
    if(sample.pcm){
      const pcm=new DataView(bytes(sample.pcm).buffer);
      const b=ctx.createBuffer(1,pcm.byteLength/2,32000), data=b.getChannelData(0);
      for(let i=0;i<data.length;i++)data[i]=pcm.getInt16(i*2,true)/32768;
      buffers.set(id,b);
      return b;
    }
    buffers.set(id,null);
    ctx.decodeAudioData(bytes(sample.mp3).buffer).then(b=>{
      buffers.set(id,b);
    }).catch(()=>console.warn('環境音を読み込めませんでした',id));
    return null;
  }
  function connect(id,buffer,bus,pan=0) {
    const source=ctx.createBufferSource(), gain=ctx.createGain(), panner=ctx.createStereoPanner?.();
    source.buffer=buffer;
    source.connect(gain);
    if(panner){panner.pan.value=pan;gain.connect(panner).connect(bus);}
    else gain.connect(bus);
    const v={id,source,gain:gain.gain,panner,bus};
    source.onended=()=>{
      source.disconnect();gain.disconnect();panner?.disconnect();
      shots.delete(v);
      if(loops.get(id)===v)loops.delete(id);
    };
    return v;
  }
  function stop(bus){
    for(const v of [...loops.values(),...shots]){
      if(bus && v.bus!==bus)continue;
      v.source.stop();
      shots.delete(v);
      if(loops.get(v.id)===v)loops.delete(v.id);
    }
    if(!bus||bus===feet){distance=null;lastGround='';}
    if(!bus)location='';
  }
  function volume(a,f){
    ambient=a;steps=f;
    amb.gain.setTargetAtTime(a,ctx.currentTime,.018);
    feet.gain.setTargetAtTime(f,ctx.currentTime,.018);
    if(!a)stop(amb);
    if(!f)stop(feet);
  }
  function target(v,level,pan,now) {
    if(level!==v.level){
      v.gain.setTargetAtTime(level,now,level ? .078:.061);
      v.level=level;
      v.until=level?Infinity:now+.33;
    }
    if(v.panner && v.pan!==pan){
      v.panner.pan.setTargetAtTime(pan,now,.045);
      v.pan=pan;
    }
  }
  function sync(s) {
    if(!s || document.hidden){stop();return;}
    const key=s.place??s.map;
    if(location!==key){
      stop(feet);
      // Door and curtain cues straddle a map boundary. All other actions
      // belong to the old room, including layers scheduled for later.
      for(const v of shots) {
        if(v.crossing){v.crossing=false;continue;}
        v.source.stop(); shots.delete(v);
      }
      location=key;
    }
    if(!ambient)return;
    const now=ctx.currentTime, wanted=FieldMix.layers(s);
    for(const [name,{gain,pan}] of Object.entries(wanted)){
      const track=bank.tracks[name][0], id=track.source;
      if(!track.gain)continue;
      let v=loops.get(id);
      if(!v){
        const b=load(id);
        if(!b)continue;
        const {seconds,offset}=bank.samples[id];
        v=connect(id,b,amb,pan);
        v.name=name;
        v.gain.value=0;
        v.source.loop=true;
        v.source.loopStart=offset;
        v.source.loopEnd=offset+seconds;
        v.source.start(now+track.delayMs/1000,offset);
        loops.set(id,v);
      }
      target(v,track.gain*gain*(s.dialogue ? .65:1),pan,now);
    }
    for(const [id,v] of loops){
      if(wanted[v.name])continue;
      target(v,0,v.pan,now);
      if(now>=v.until){v.source.stop();loops.delete(id);}
    }
  }
  function play(layer,bus,level=1,rate=1,pan=0,delay=layer.delayMs){
    if(!layer.gain || document.hidden || ctx.state!=='running')return;
    const b=load(layer.source);
    if(!b)return;
    const v=connect(layer.source,b,bus,pan);
    const at=ctx.currentTime+delay/1000, start=(layer.startMs||0)/1000;
    const duration=layer.durationMs/1000||b.duration-start;
    const end=at+duration/rate;
    v.source.playbackRate.value=rate;
    v.gain.setValueAtTime(0,at);
    v.gain.linearRampToValueAtTime(level*layer.gain,at+(layer.fadeInMs||3)/1000);
    v.gain.setValueAtTime(level*layer.gain,end-(layer.fadeOutMs||16)/1000);
    v.gain.linearRampToValueAtTime(0,end);
    v.source.start(at,start,duration);
    shots.add(v);
    return v;
  }
  function action(name,crossing=false){
    if(!ambient)return;
    for(const layer of bank.tracks[name]){
      for(const v of shots)if(v.id===layer.source){v.source.stop();shots.delete(v);}
      const v=play(layer,amb);
      if(v)v.crossing=crossing;
    }
  }
  function walk(s,pixels,running,surface){
    if(!steps || !s || pixels<=0 || document.hidden)return;
    const stride=s.stride||84;
    // Land the first step after a short approach, even in a small room.
    if(distance===null)distance=stride*.62;
    distance+=pixels;
    if(distance<stride)return;
    distance%=stride;
    lastGround=surface||FieldMix.groundAt(s);
    const layer=bank.tracks['step-'+lastGround][side];
    // The editor has two footsteps on a timeline. Here contact is the clock.
    for(const v of shots)if(v.bus===feet){
      v.gain.cancelScheduledValues(ctx.currentTime);
      v.gain.setTargetAtTime(0,ctx.currentTime,.003);
      v.source.stop(ctx.currentTime+.012);
      shots.delete(v);
    }
    play(layer,feet,running?1.10:.93,(running?1.13:1)+(side ? .018:-.018),side ? .09:-.09,0);
    side=1-side;
    count++;
  }
  function state(){
    return {location,count,lastGround,context:ctx.state,loops:[...loops.values()].map(v=>({id:v.name,gain:v.level,pan:v.pan})),
      shots:[...shots].map(v=>v.id)};
  }
  volume(ambient,steps);
  return {sync,walk,action,stop,volume,state};
}
