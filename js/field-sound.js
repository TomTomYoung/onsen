'use strict';
// The two field controllers and the event viewer are mutually exclusive owners.
// No state is persisted into S. Restarting a preview cannot advance a saved walk.
globalThis.FieldSound = (() => {
  let player, page=true, owner='', current;
  const levels=[0,.34,.70,1], labels=['切','小','中','大'];
  const channels=['ambience','footsteps'], names=['環境音','足音'];
  const values=[2,2];
  function label(i){
    const b=el(channels[i]);
    b.textContent=names[i]+' '+labels[values[i]];
    b.title=names[i]+'の音量を切替（小・中・大・切）';
    b.setAttribute('aria-label',b.title+'　現在 '+labels[values[i]]);
    b.dataset.muted=String(!values[i]);
  }
  function volume(){player?.volume(levels[values[0]],levels[values[1]]);}
  function arm(){
    if(!player && BattleSound.context){
      player=fieldPlayer(BattleSound.context,FieldBank);
      volume();
    }
  }
  channels.forEach((id,i)=>{
    const key='onsen:'+id+':volume', button=el(id);
    function restore(){
      try{
        const v=localStorage.getItem(key);
        if(v!==null && levels[+v]!=null)values[i]=+v;
      }catch{}
      label(i);volume();
    }
    restore();
    button.onclick=()=>{
      values[i]=(values[i]+1)%4;
      try{localStorage.setItem(key,String(values[i]));}catch{}
      label(i);volume();button.blur();
    };
    addEventListener('storage',e=>{if(e.key===key)restore();});
  });
  function silence(){
    player?.stop();
    current=null;owner='';
  }
  function scene(q,theatre=false){
    if(q){
      const spring=q.map==='spring';
      // Match the pool, saucer and lower channel painted by RpgPaint.build.
      const flow=spring ? !['pool','lure','rush','dry'].includes(q.step) && !RpgPaint.braced(q)
        : q.map==='hut' || !!q.joined || q.kind==='hike' || (!theatre && S.mio.joined);
      return {map:q.map,x:q.x,y:q.y,flow,boiler:false,
        dry:!!q.dry||q.step==='dry'||q.step==='rush',hidden:Mountain.rooms[q.map]?.index,
        power:!theatre && !!S.mountain?.links.includes(5),
        time:theatre || q.kind==='main'&&!q.freeStarted&&!S.mio.joined ? 360:S.time,
        dialogue:!!q.talk?.length || !!q.menu || q.step==='ring',stride:88};
    }
    const id=S.area, flat=isFlat(id), bath=id===Bathhouse.menArea;
    const map=flat?'flat':bath?'bath':id===Office.area?'office':id===6?'bandai':id?'common':'town';
    const flow=!!S.mio.joined || !!S.wins[3];
    const state={map,place:map+'-'+id,x:S.x,y:S.y,time:S.time,flow,boiler:!!S.wins[3],
      dialogue:lock,stride:bath?64:84};
    if(bath){
      // Daily-life bath art is scaled to 960 x 488 below the header.
      state.x/=Bathhouse.menScale;
      state.y=(S.y-48)*630/488;
    }
    if(flat){
      const p=lifeAt(id-10);
      if(!p.moving && p.area===id && !Party.has(id-10))state.activity=p;
      if(S.y<280 || S.y>=345)state.tile=flats[id-10].parts[(S.y>=345?3:0)+Math.floor(S.x/320)]?.type;
    }
    return state;
  }
  function tick(){
    if(!player)return;
    const shot=Akane.soundScene();
    const q=S.mio.run;
    const quiet=!Akane.open()&&q?.map==='spring'&&q.after==='saveLife'&&q.talk.length===1;
    const next=!page || document.hidden || quiet ? '' : Akane.open() ? (shot?'theatre':'') :
      StartMenu.open() || EventPlay.duel ? '' : fight ? 'combat' : S.mio.at ? '' : 'field';
    if(next!==owner){
      silence();
      owner=next;
    }
    if(!next || next==='combat')return;
    const s=scene(shot||S.mio.run,!!shot);
    if(current?.map==='spring' && s.map==='spring' && !current.dry && s.dry)player.action('plug');
    current=s;
    player.sync(s);
  }
  function walk(pixels,running){
    if(!player || owner!=='field' || fight || document.hidden)return;
    const s=scene(S.mio.run);
    player.walk(s,pixels,running);
  }
  function action(name){
    if(!player || !page || document.hidden || Akane.open() || StartMenu.open())return;
    if(fight && name!=='plug')return;
    player.action(name,name==='door'||name==='cloth');
  }
  addEventListener('pointerdown',arm,true);
  addEventListener('keydown',arm,true);
  addEventListener('pagehide',()=>{page=false;silence();});
  addEventListener('pageshow',()=>{page=true;});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)silence();});
  return {tick,walk,action,silence,scene,state:()=>({owner,values:[...values],...player?.state()})};
})();
