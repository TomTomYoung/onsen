'use strict';
// Run playable previews in a separate game instance. The title can be covering
// a live fight or a partially read conversation, so never swap out its S.
const EventPlay = (() => {
  const early = {level:1, weapon:'stick', milk:3};
  const hill = {level:5, weapon:'pipe', milk:5};
  const later = {level:6, weapon:'bat', milk:5};
  const point = (key,title,loadout,map,step,x,y,dir=2,extra={}) =>
    ({key,title,loadout,at:{map,step,x,y,dir,ridgeVersion:1,...extra}});
  const family=(key,event)=>({key,title:'澪の話 → '+event,loadout:later,hub:true});
  const [ask,park,report,,date]=residentPoints(residents[0]);
  const maps = [
    point('phone','管理室の電話',early,'office','ring',Office.start.x,Office.start.y,2,{introduced:true}),
    point('meet','ひなた湯の前',early,'town','meet',703,965,1),
    point('men','番台から男湯へ',early,'bandai','tap',297,325),
    point('women','番台から女湯へ',early,'bandai','scream',650,325),
    point('report','澪と裏山へ',hill,'town','report',709,965,1),
    ...Mountain.maps.map(map=>point(map,Ridges[map].title,hill,map,'climb',...Mountain.arrival(map),2,{ally:true})),
    point('summit','地獄谷の石段から源泉へ',hill,'vents','climb',2350,305,2,{ally:true}),
    point('spring','露天風呂の巨人',hill,'spring','pool',536,660,2,{sawSpring:true}),
    point('cover','澪と黒い警備機の間へ',hill,'spring','cover',636,665,1,{dry:true}),
    point('hut','源泉小屋の前',hill,'spring','cabin',232,336,2,{dry:true}),
    point('home','ひなた湯に戻る',later,'town','downhill',665,966,1,{dry:true,ally:true}),
    ask,{...park,key:'park',title:'遊び場のタヌキ'},report,
    family('morning','翌朝まで休む'),
    family('outing','史郎の外出'),
    point('stage','１号棟の集会室へ',later,'town','theatre',391,350,3,{ally:true}),
    point('hall','舞台袖から廊下へ',later,'stage','foyer',1034,540,1,{found:'wing'}),
    point('rope','幕の紐を引く直前',later,'hall','split',1100,478,3),
    point('photo','客席に戻って家族写真',later,'hall','seat',280,514,3),
    date,family('couple','夫婦の事情'),
  ];
  const battles = [
    {...point('slime','女湯のスライム',early,'women','slime',893,313,1),ch:3},
    {...point('giant','裏山の巨人',hill,'spring','lure',536,660,2,{sawSpring:true}),ch:7},
    {...park,key:'tanuki',title:'遊び場のタヌキ',ch:12},
    {...point('invader','廊下の宇宙人',later,'hall','duel',1006,526,3),ch:18},
  ];
  // Each resident's own request and story are reached through the normal town
  // interactions. Only the story field above has separate walkable scene maps.
  const approaches={
    tanuki:[418,526],punk:[1158,606],alien:[1015,594],bench:[523,401],
    slide:[312,529],bike:[1213,548],flower:[1048,606],vend:[1033,528],bath:[655,964],
  };
  function residentPoints({id,first,target}) {
    const entry=(tag,title,stage)=>({key:tag+id,title,loadout:later,id,stage});
    if(id===1)return [
      entry('ask','噴水広場の西口へ',0),
      entry('phone','管理室の電話に出る',0),
      entry('door','一号棟の野中家へ',0),
      entry('story','茜の物語を始める',3),
      {...entry('date','茜と二人で過ごす',3),date:true}
    ];
    const points=[
      entry('ask',first+'の依頼を聞く',0),
      entry('target',landmarks[target][0]+'で依頼を進める',1),
      entry('report',first+'に報告する',2),
      id===18?entry('story','砂場で栞の募集を見る',0):entry('story',first+'の物語を始める',3),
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
  const current=window.parent!==window && [...maps,...battles,...town.flat()].find(p=>p.key===params.get('eventPlay'));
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
    if(id===18&&current.key!=='story18')S.episodes={19:{met:true}};
    if(date)S.bonds[id]=1;
    S.rate=0;
    if(id===1&&stage===0){
      S.time=EpisodeVisits.slot(2,S.time);
      if(current.key==='ask1'){
        S.area=0;S.x=511;S.y=550;look=3;
      }else{
        const door=current.key==='door1',pos=door?AkaneStory[1].steps.findIndex(s=>s.visit)+1:0;
        S.akane={reserved:true,pending:door?'door':'phone',at:S.time,
          run:{version:7,ch:1,pos,flags:{},frame:{cam:[480,259,1],cast:{}}}};
        S.area=door?1:Office.area;
        Object.assign(S,door?{x:480,y:432}:Office.start);
        look=2;
      }
    }else if(id===18&&current.key==='story18'){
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
    const {at,loadout,key}=current;
    const show=['theatre','foyer','split','duel','seat'].includes(at?.step);
    const quest=current.id!=null;
    const joined=loadout===later;
    Object.assign(S.mio,{at:null,fused:joined||at?.step==='cabin',joined,
      joinDate:0,morning:show||quest,separated:show});
    if(show||quest) S.time+=1440;
    provision(loadout);
    if(current.hub){
      const couple=key==='couple';
      S.time=key==='morning'?1080:couple?1440*2+1200:1440+560;
      S.mio.morning=key!=='morning';
      if(couple){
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
  let layer,frame,callback;
  function close(){
    layer?.remove();
    layer=frame=callback=null;
  }
  function launch(p,onReturn){
    close();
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
      frame.src=url.href;
      layer.append(frame);
    }
    layer.querySelector('[data-return]').onclick=()=>callback('back');
    layer.querySelector('[data-restart]').onclick=restart;
    document.body.append(layer);
    restart();
  }
  addEventListener('message',e=>{
    if(!frame||e.source!==frame.contentWindow||e.data?.type!=='event-play')return;
    const action=e.data.action;
    if(action==='ready'&&document.activeElement!==frame) frame.focus();
    if(action==='retry') layer.querySelector('[data-restart]').click();
    if(action==='won'||action==='back') callback(action);
  });
  return {current,duel,mapsFor,requestFor,battles,description,boot,climb,launch,close,send};
})();
