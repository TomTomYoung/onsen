'use strict';
// Run playable previews in a separate game instance. The title can be covering
// a live fight or a partially read conversation, so never swap out its S.
const EventPlay = (() => {
  const previews=GameStory.settings.previews;
  const {early,hill,later,approaches}=previews;
  const point=({loadout,...rest})=>({...rest,loadout:previews[loadout]});
  const maps=previews.maps.map(point),battles=previews.battles.map(point);
  function residentPoints({id,first,target}) {
    const entry=(tag,title,stage)=>({key:tag+id,title,loadout:later,id,stage});
    const {entry:setup}=GameStory.book(id+1);
    if(setup.checkpoints)return setup.checkpoints.map(([tag,title,stage,date])=>
      ({...entry(tag,title,stage),...(date?{date:true}:{})}));
    const points=[
      entry('ask',first+'の依頼を聞く',0),
      entry('target',landmarks[target][0]+'で依頼を進める',1),
      entry('report',first+'に報告する',2),
      setup.board?entry('story',setup.boardLabel,0):entry('story',first+'の物語を始める',3),
      {...entry('date',first+'と二人で過ごす',3),date:true},
    ];
    const enemy=foes.findIndex(f=>f.key===target);
    if(enemy>=0)points.push({...entry('fight',foes[enemy].name,1),enemy});
    return points;
  }
  const town=residents.map(residentPoints);
  const mapsFor=id=>id?town[id].filter(p=>p.enemy==null):maps;
  const requestFor=id=>town[id].find(p=>p.enemy!=null);
  const params=new URLSearchParams(location.search);
  const key=params.get('eventPlay')||window.ON_EMBEDDED_POINT;
  const trial=window.parent!==window&&key==='editor'&&window.ON_TRIAL;
  const current=trial?{key,loadout:later}:window.parent!==window&&[...maps,...battles,...town.flat()].find(p=>p.key===key);
  const duel = current && current.ch!=null;
  const description = p=>'Lv.'+p.loadout.level+'　'+Weapons.byId[p.loadout.weapon].name+'　牛乳'+p.loadout.milk+'本';
  // No player data crosses the frame boundary. file: pages have opaque origins.
  function send(action) {
    if(current) parent.postMessage({type:'event-play',action},'*');
  }
  function equip(id,weapon,lv){
    S.experience[id]=Growth.minimum(lv);
    if(!S.gear.owned.includes(weapon)) S.gear.owned.push(weapon);
    S.gear.equipped[id]=weapon;
  }
  function provision(loadout) {
    const {level,weapon,milk}=loadout;
    equip(-1,weapon,level);
    S.drinks=milk;
    S.hp=maxHP();
    S.mp=6;
    if(loadout===early)return;
    equip(0,'sling',level);
    equip(1,'sword',level);
    equip(2,'pipe',level);
    if(loadout===hill) {
      S.stage[1]=S.stage[2]=3;
      S.done=2;
      Party.set([0,1,2]);
    }
  }
  function climb(q){
    if(current.loadout===early) provision(hill);
    q.hp=q.max=maxHP();
    q.energy=S.mp=6;
    S.drinks=hill.milk;
  }
  function townStart({id,stage,date,enemy}){
    const r=residents[id];
    // Keep the quest giver on the map, with two recruited allies and the giant.
    const allies=[0,1,2].filter(n=>n!==id).slice(0,2);
    allies.forEach(n=>S.stage[n]=3);
    equip(-2,'hammer',later.level);
    S.track=id;
    S.stage[id]=stage;
    S.done=stage===3?3:2;
    const {entry}=GameStory.book(id+1);
    if(entry.board&&current.key!=='story'+id)S.episodes={[id+1]:{met:true}};
    if(date)S.bonds[id]=1;
    S.rate=0;
    if(id===1&&stage===0){
      S.time=EpisodeVisits.slot(2,S.time);
      if(current.key==='ask1'){
        S.area=0;S.x=511;S.y=550;look=3;
      }else{
        const door=current.key==='door1',pos=door?AkaneStory[1].steps.findIndex(s=>s.visit)+1:0;
        S.akane={reserved:true,pending:door?'door':'phone',at:S.time,
          run:{version:8,ch:1,pos,flags:{},frame:{cam:[480,259,1],cast:{}}}};
        S.area=door?1:Office.area;
        Object.assign(S,door?{x:480,y:432}:Office.start);
        look=2;
      }
    }else if(entry.board&&current.key==='story'+id){
      S.area=0;
      [S.x,S.y]=approaches.slide;
      look=3;
    }else if(stage===1){

      [S.x,S.y]=approaches[r.target];
      const goal=goalFor(id);
      look=direction(goal.x-S.x,goal.y-S.y);
    }else{
      // Use an actual occupied slot, including Akane's workshop reservation.
      S.time=EpisodeVisits.work(id,S.time).from;
      const dest=lifeAt(id,S.time,false);
      S.area=dest.area;
      S.x=480; S.y=465; look=2;
    }
    Party.set(allies);
    field.populate();
    if(duel)battle(foes.findIndex(f=>f.key===r.target));
    else if(enemy!=null)dialog(r.name,r.ask,[[landmarks[r.target][1],()=>battle(enemy),'primary']],id);
  }
  function boot(){
    document.body.classList.add('event-preview');
    const {loadout,key}=current;
    const at=duel&&window.ON_CHECKPOINT?.map===current.at?.map&&current.at?
      {...current.at,...window.ON_CHECKPOINT}:current.at;
    const show=!!current.show;
    const quest=current.id!=null;
    const joined=loadout===later;
    Object.assign(S.mio,{at:null,fused:joined||!!current.fused,joined,
      joinDate:0,morning:show||quest,separated:show});
    if(show||quest) S.time+=1440;
    provision(loadout);
    if(trial){
      // This instance is disposable. Provision it *after* the field and
      // controls exist, without ever mounting or restoring a saved game.
      S.mio.morning=true;S.rate=0;
      document.body.classList.add('script-trial');
      resize();
      Akane.trial(trial).catch(e=>parent.postMessage({type:'trial-failure',message:e.message},'*'));
      return;
    }
    if(current.hub){
      S.time=current.time;
      S.mio.morning=current.morning;
      if(current.date){
        S.dates=[0];
        S.bonds[0]=1;
        S.stage[0]=3;
        S.done=1;
      }
      S.area=Office.area;
      Object.assign(S,Office.inside);
      field.populate();
      el('familyBtn').classList.add('event-goal');
      toast('画面上の「澪の話」を開き、'+current.title.split(' → ')[1]+'を選んでください。',6500);
    }
    else if(quest)townStart(current);
    else{
      MioField.start(show?'show':'main',at,duel?key:null);
      if(at.step==='ring') MioField.begin();
    }
    send('ready');
  }
  if(current){
    addEventListener('keydown',e=>{
      if(e.key!=='Backspace'||e.target.closest?.('input,textarea'))return;
      e.preventDefault(); e.stopImmediatePropagation();
      if(!e.repeat)send('back');
    },true);
  }
  let layer,frame,callback,checkpoint;
  function close(){
    layer?.remove();
    layer=frame=callback=checkpoint=null;
  }
  function launch(p,onReturn,scene){
    close();
    if(trial&&scene?.q&&p.at&&scene.q.map===p.at.map){
      // The player may already have drained the spring on either route.
      // Carry the authored position into battle, never its dummy dialogue HP.
      const {map,step,x,y,dir,dry,route}=scene.q;
      checkpoint={map,step,x,y,dir,dry,route};
    }
    globalThis.FieldSound?.silence();
    Music.scene('quiet');
    Music.silence?.();
    callback=onReturn;
    const url=new URL(location.href);
    url.searchParams.delete('events');
    url.searchParams.set('eventPlay',p.key);
    layer=document.createElement('section');
    layer.className='ak-play';
    layer.innerHTML=`<div><button data-return title="場面一覧に戻る（Backspace）">◀ 場面一覧</button><strong>${p.title}</strong>
      <span>開始時　${description(p)}</span><button data-restart>やり直す</button></div>`;
    function restart(){
      frame?.remove();
      frame=document.createElement('iframe');
      frame.title='イベント確認　'+p.title;
      if(window.ON_GAME_HTML){
        frame.name=p.key;frame.srcdoc=window.ON_GAME_HTML;
      }else frame.src=url.href;
      layer.append(frame);
    }
    layer.querySelector('[data-return]').onclick=()=>callback('back');
    layer.querySelector('[data-restart]').onclick=restart;
    document.body.append(layer);
    restart();
  }
  addEventListener('message',e=>{
    if(!frame||e.source!==frame.contentWindow)return;
    if(e.data?.type==='request-local-scenario'&&window.ON_SCENARIO){
      frame.contentWindow.postMessage({type:'local-scenario',text:window.ON_SCENARIO,checkpoint},'*');
      return;
    }
    if(e.data?.type!=='event-play')return;
    const action=e.data.action;
    if(action==='ready'&&document.activeElement!==frame) frame.focus();
    if(action==='retry') layer.querySelector('[data-restart]').click();
    if(action==='won'||action==='back') callback(action);
  });
  return {current,trial,duel,mapsFor,requestFor,battles,description,boot,climb,launch,close,send};
})();
