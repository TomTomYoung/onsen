'use strict';
// Capture authored cues separately from dialogue. No field transition, game save,
// or reward handler is run here. Samples are observations, not executable commands.
const ProofStage=(()=>{
  const json=JSON.stringify;
  const round=n=>Math.round(n*1000)/1000;
  const coords=a=>[a.x,a.y,a.code||a.k,a.h,a.a].filter(x=>x!=null);
  const visible=(a,w,h)=>a&&a.x>=0&&a.x<=w&&a.y>=0&&a.y<=h;
  function movement(prev,next,note,w=960,h=536){
    const enter=[],leave=[],moved={};
    for(const k of new Set([...Object.keys(prev),...Object.keys(next)])){
      const a=prev[k],b=next[k];
      if(visible(a,w,h)&&!visible(b,w,h))leave.push(k);
      if(!visible(a,w,h)&&visible(b,w,h))enter.push(k);
      if(b&&(!a||json(coords(a))!==json(coords(b))))moved[k]=coords(b);
    }
    if(enter.length||leave.length)note('登退場',{入:enter,出:leave});
    if(Object.keys(moved).length)note('立ち位置',moved);
  }
  // Interactive HUD text and commands depend on flags and user input. Sample
  // the same solution button the theatre uses, in an isolated local run.
  function exercise(step,ch,note){
    const run={ch,pos:0,flags:{}}, commands=[];
    // Probe alternate commands including failure/retry paths. Bound work and
    // never mistake a finite search for an exhaustive list of player states.
    const seeds=[{}, {forts:15,paths:15,army:'源',searchMs:66000,known:true,withoutShiro:true}];
    if(step.task==='prints')seeds.push({darkroom:{left:1,last:50,wide:false}});
    const queue=seeds.map(flags=>({ch,pos:0,flags})),seen=new Set(),names=new Set(),targets=new Map();
    for(let head=0;head<queue.length&&seen.size<120;head++){
      const state=queue[head],token=json([state.task,state.flags]);
      if(seen.has(token))continue;
      seen.add(token);
      const probe=structuredClone(state),view=EpisodeGames.view(step,probe);
      if(view.encounter){
        view.onVictory();
        if(!probe.leave&&!probe.pos)queue.push(probe);
        continue;
      }
      const {options}=view;
      options.forEach(([label],i)=>{
        names.add(label);
        const child=structuredClone(state);
        EpisodeGames.view(step,child).act(i);
        if(child.next!=null)targets.set(label+' '+child.next,[label,child.next+1]);
        else if(!child.leave&&!child.pos)queue.push(child);
      });
    }
    note('選択肢',[...names]);
    if(targets.size)note('分岐先',[...targets.values()]);
    for(let i=0;i<180&&!run.pos&&!run.leave;i++){
      const v=EpisodeGames.view(step,run),answer=v.solution??0;
      if(v.encounter){note('戦闘',v.encounter);v.onVictory();continue}
      const row=[v.body,v.options.map(o=>o[0]),answer,v.detail,v.move];
      const last=commands.at(-1);
      if(last&&json(last[1])===json(row))last[0]++;
      else commands.push([1,row]);
      v.act(answer);
    }
    note('操作例',{種類:step.trial||step.task,手順:commands,次:run.next==null?'場面内':run.next+1});
    if(!run.pos&&!run.leave)note('変換外','操作例の上限に達しました');
  }
  const times=[0,750,1600,3000,6000];
  function collect(k,ch,scene,ctx){
    const marks=[],files=new Map(),warnings=new Set();
    const background=k===1?document.createElement('canvas'):null;
    let frame={cam:[480,259,1],cast:{}},t=0,sub='';
    const note=(type,item)=>marks.push(type+' '+(t+1)+sub+' '+json(item));
    function assetRef(type,name){
      if(name)files.set(type+' '+name,{type,name,status:'設定済み'});
    }
    const picture=(type,id)=>id&&assetRef(type,'assets/'+id+'.webp');
    function mio(s){
      const q=s.q,v=s.view;
      if(!q&&!v)return;
      const sheet=q?({office:'office',town:'town',stage:'stageMap',hall:'hallMap',hut:'baths',women:'baths',
        bath:'baths',spring:'springMap'})[q.map]:['seats','camera','album'].includes(v)?'stageMap':
        ['news','photos','school','race','zip','tickets'].includes(v)?'rooms':'office';
      picture('背景',sheet);
      if(q?.map==='spring'&&(q.dry||['rush','dry'].includes(q.step)))picture('背景','dryPool');
      if(q?.after==='meet')assetRef('SE','js/landline.js');
      if(q?.map==='spring'||q?.map==='hall'||v)picture('立ち絵','battleFoes');
      const tag=q?[q.map,q.step,q.after,q.found,q.route,s.focus]:[v,s.id];
      note('演出',tag);
      const samples=MioTheatre.inspect(ctx,s,times,background);
      for(const {ms,cast,cam} of samples){
        sub='@'+ms;
        movement(frame.cast,cast,note,960,456);
        if(json(cam)!==json(frame.cam))note('カメラ',cam);
        if(ms&&json(cast)!==json(frame.cast))note('動作順',Object.keys(cast).filter(id=>json(frame.cast[id])!==json(cast[id])));
        frame={cast,cam};
        for(const name of Object.keys(cast)){
          if(/^(dad|boy|girl|parent)/.test(name))picture('立ち絵','castExtras');
          if(/^(澪|悠介)/.test(name))picture('立ち絵',art.walkCast?'walkCast':art.walk?'walk':null);
        }
      }
      sub='';
      if(SpringStage.transition(q,0))note('動作順',q.after==='saveLife'?'合体・心音２回':'警備機の再飛来');
    }
    if(k===1){
      warnings.add('澪編の座標は各カットの5時点を記録。途中の動きはゲーム側で再現します。');
      const fight=EventPlay.battles.find(f=>f.ch===ch);
      if(fight)note('戦闘',{id:fight.key,名前:fight.title,編成:fight.loadout,開始:fight.at});
    }
    let bgm;
    for(const raw of scene.steps){
      const s=k===1?raw:EpisodeStage.direct(scene.stage||'2.'+(ch+1),raw);
      if(s.music)assetRef('BGM',s.music);
      if(s.sound)assetRef('SE',s.sound);
      if(s.who===(k===1?'澪':residents[k-1].first)||k===1&&MioTheatre.portrait(s.who))picture('顔絵','faces');
      if(k===2&&['仮面の女','ロゼ・マスカラス'].includes(s.who))picture('顔絵','akRose');
      if(s.options?.some(o=>o[2])||s.to||s.label||s.record||s.restart)
        note('分岐先',{位置:s.label,移動:s.to,条件:s.when,記録:s.record,再開:s.restart,フラグ:s.options?.map(o=>o[2])});
      if(s.task){
        exercise(s,ch,note);
        warnings.add('操作で変わる表示・選択肢は初期状態からの自動進行例です。判定と残り時間はゲーム側で計算します。');
      }
      if(s.film){note('演出','フィルムを止める');warnings.add('映像の停止時刻は再生時に操作します。')}
      if(s.encounter)note('戦闘',s.encounter);
      if(s.foe||s.attack||s.impact||s.hit||s.fx||s.takeDown!=null)
        note('戦闘',{敵:s.foe,攻撃:s.attack,命中:s.impact||s.hit,効果:s.fx,撃破:s.takeDown,
          防御:s.defend,技:s.strike,予告:s.tell,遠隔:s.ranged,音:s.sound,曲:s.music});
      if(s.ms||s.sound||s.caption||s.flash||s.dark||s.out)note('演出',{長さ:s.ms,音:s.sound,字幕:s.caption,閃光:s.flash,暗転:s.dark,終了:s.out});
      if(k===1)mio(s);
      else if(!(s.label||s.record||s.to||s.restart)){
        const id=scene.stage||'2.'+(ch+1),engine=k===2?AkaneArt:EpisodeArt;
        const prev=frame;
        frame=engine.frame(k===2?ch:scene,prev,s);
        const before=s.cut||s.map?frame:prev;
        const motion=EpisodeStage.plan(id,s,before,frame,false);
        const resources=engine.resources(frame.map,frame.cast,k);
        picture('背景',resources.background);
        resources.actors.forEach(a=>picture('立ち絵',a));
        if(frame.music!==bgm)assetRef('BGM',bgm=frame.music);
        movement(prev.cast,frame.cast,note);
        if(s.map||s.cut||json(prev.cam)!==json(frame.cam))note('カメラ',frame.cam.map(round));
        if(motion.beats)note('動作順',motion.beats.map(b=>[round(b.start),round(b.end),b.keys.map(key=>{
          const {a,b,lane}=motion.tracks[key];
          return [key,a.x,a.y,b.x,b.y,lane];
        })]));
      }
      t++;
    }
    if(scene.route!==undefined&&!Array.isArray(scene.route))note('分岐先',scene.route);
    return {memo:marks.join('\n'),assets:[...files.values()],warnings:[...warnings]};
  }
  return {collect};
})();
