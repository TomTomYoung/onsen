// Audit the same cast, timing and camera as the theatre.
const assert=require('node:assert/strict');
const {EpisodeStage:stage,AkaneArt:festival,AkaneStory:akane,EpisodeBooks:books,
  EpisodeDirector:director,EpisodeArt:art,EpisodeGames:games,ScenarioBubbles:bubbles,
  ScenarioMotion:motionLibrary}=require('../tools/scenario-export.cjs').project();
const counts={scenes:0,speakers:0,sequenced:0},rehearsal=new Map(),people=new Set();
const visible=a=>a&&a.x>0&&a.x<960&&a.y>0&&a.y<480;
const actors=/^(other|second|grunt|hero|mother|man|akane|mugi|boy|girl|dad|rose|kid|kRun|tRun|run|vendor|H|P|B|F|K|J|D|W|yaku|suit|cop|guy|teen|sword|lil|oldm|school|gran|mourning|gh|swat|robot|dog|nurse|gov|wres|oni|teddy|knight|ins|idol|demon|mer|ninja|red|gor|star|acto|thief|kappa|kid2|chef|wolf|vamp|tech|big|god|zom)$/;
// These contacts tell the story. The crab's interception and combat impacts
// also have hand-authored timing independent of walking.
const contact=new Set(['2.14:man/rose','4.6:cop/lil','5.1:D/gh']);
function checkWalk(id,step,old,frame,m){
  if(!m.beats)return;
  people.add(Number(id.split('.')[0]));
  if(m.beats.length>1)counts.sequenced++;
  let end=m.pan;
  for(const beat of m.beats){
    assert.ok(beat.start>=end&&beat.end>beat.start&&beat.end<=m.duration,id);
    end=beat.end;
  }
  const keys=Object.keys({...frame.cast,...m.tracks});
  const sample=(k,p,reduce)=>stage.sample(m,k,p,old.cast[k],frame.cast[k],reduce);
  for(const k of keys){
    const v=frame.cast[k];
    for(const at of [sample(k,1,false),sample(k,.3,true)]){
      if(!v){assert.ok(!at);continue}
      assert.equal(at.x,v.x,id);assert.equal(at.y,v.y,id);assert.equal(at.unit.k,v.k,id);
      assert.ok(!at.walking);
    }
  }
  for(let n=1;n<40;n++){
    const onstage=[];
    for(const k of keys){
      const at=sample(k,n/40,false);
      if(id.startsWith('2.')&&at?.unit.k==='red')continue; // the festival's glowing core
      if(!visible(at)||!actors.test(at.unit.k)||at.unit.code?.includes('^')||at.unit.a)continue;
      const h=Math.abs(at.unit.h||98),face=at.y-h*.64;
      for(const a of onstage){
        if(!a.walking&&!at.walking)continue;
        const pair=id+':'+[k,a.k].sort().join('/');
        if(contact.has(pair))continue;
        const sum=h+a.h;
        assert.ok(Math.abs(at.x-a.x)>=sum*.21||Math.abs(face-a.face)>=sum*.26,
          pair+' crossed faces at '+n+'/40 on '+(step.body||step.cast||JSON.stringify(step.move)));
      }
      onstage.push({x:at.x,h,k,face,walking:at.walking});
    }
  }
}
function checkSpeaker(id,book,step,frame){
  if(!step.who)return;
  const c=frame.cast;
  const k=book?step.who===book.name?'partner':step.who==='悠介'?'lead':step.focus:
    ({'悠介':'hero','茜':c.akane?'akane':'rose','麦':'mugi','達也':'dad','鉄平':c.crab?'crab':'friend','仮面の女':'rose','ロゼ・マスカラス':'rose'})[step.who];
  const v=k==='partner'?c.F||c.B||c.mourning:k==='lead'?c.H||c.P:c[k];
  if(!visible(v)||v.a)return; // telephone, off-stage voice or fallen actor
  const [x,y,z]=frame.cam;
  const px=480+z*(v.x-Math.max(480/z,Math.min(960-480/z,x)));
  const py=228+z*(v.y-Math.max(228/z,Math.min(536-228/z,y)));
  const head=py-Math.abs(v.h||98)*z;
  assert.ok(px>20&&px<940&&head>=53&&py<=456,id+' '+step.who+' '+[px,head,py]);
  counts.speakers++;
}
function inspect(id,scene,book){
  counts.scenes++;
  const rows=[];
  rehearsal.set(id,rows);
  for(const row of scene.steps.filter(s=>s.direction&&s.body)){
    const before=stage.direct(id,row),after=stage.direct(id,{...row,body:'変更した台詞'});
    assert.deepEqual({...after},{...before,body:'変更した台詞'},id+' lost a direction after text edit');
  }
  let frame={cam:[480,259,1],cast:{}};
  for(const raw of scene.steps){
    if(raw.label||raw.record||raw.to)continue;
    const step=stage.direct(id,raw);
    assert.ok(!step.light,id);
    let old=frame;
    frame=book?art.frame(scene,old,step):{
      cast:festival.pose(step.map?{}:old.cast,step.cast),
      cam:step.cam||(step.map?[480,260,1.02]:old.cam)
    };
    if(step.map||step.cut)old=frame;
    else if(!book||step.body||step.out||step.attack){
      assert.deepEqual(frame.cam,old.cam,id+' camera moved on '+(step.cue||step.who||step.focus));
    }
    assert.ok(!step.talk||step.body,id+' empty speaker cue');
    const motion=stage.plan(id,step,old,frame);
    assert.ok(Number.isFinite(motion.duration));
    assert.ok(frame.cam.every(Number.isFinite));
    checkWalk(id,step,old,frame,motion);
    checkSpeaker(id,book,step,frame);
    rows.push({step,frame,motion});
  }
}
akane.forEach((s,i)=>inspect(s.stage,s));
for(const book of Object.values(books))for(const scene of director.prepare(book))inspect(scene.stage,scene,book);
// v5 inserted both a speaker pan and a reset on the friends branch.
const date=director.prepare(books[3]).find(s=>s.stage==='3.26');
const save={pos:10,frame:{cam:[560,310,1.48],cast:{}},idleMs:1460,flags:{friends:true},task:{phase:2}};
const resumed=director.resumeV5(date,save);
assert.equal(resumed.pos,date.steps.findIndex(s=>s.label==='friends')+1);
assert.ok(date.steps[resumed.pos].body.startsWith('二人で返却場所'));
assert.deepEqual(resumed.frame.cam,stage.wide);
assert.equal(resumed.idleMs,1460);
assert.ok(resumed.flags.friends&&resumed.task.phase===2);
assert.equal(save.pos,10);
const gestures=[...rehearsal.values()].flat().filter(r=>r.step.reaction?.clip&& !r.step.op);
assert.equal(gestures.length,7);
for(const {step,frame,motion} of gestures){
  assert.ok(visible(frame.cast[step.reaction.id]));
  assert.ok(motion.duration>=step.reaction.clip.total);
  assert.ok(!motion.beats?.length);
}
for(const [scene,id,direction] of [['2.9','sister','enter'],['2.9','sister','leave'],['2.intro2','driver','enter']]){
  const track=rehearsal.get(scene).map(r=>r.motion.tracks?.[id]).find(t=>t?.[direction]);
  assert.ok(track?.strides,scene+' '+id+' '+direction);
  assert.ok(!visible(direction==='enter'?track.a:track.b));
}
// Check every scripted bubble for missing, duplicate or off-camera listeners.
const scripted=new Set(),placed=new Map();
for(const [stageId,rows] of rehearsal){
  for(const {frame,step,motion} of rows){
    if(!step.emotion)continue;
    const {id,kind,ms}=step.emotion;
    assert.ok(!step.options&&!motion.beats&&!frame.layout,stageId);
    if(step.reaction){
      assert.ok(step.reaction.loop&&step.emotion.loop&&step.reaction.id===id,stageId);
      assert.equal(step.reaction.kind,'cryOut');
    }
    if(step.ms)assert.ok(stageId==='3.1'&&!step.body&&step.ms>0,stageId);
    assert.equal(motion.duration,step.ms||ms);
    assert.ok(Object.hasOwn(motionLibrary.emotions,kind));
    if(step.op)scripted.add(kind);
    else placed.set(stageId,(placed.get(stageId)||0)+1);
    const [cx,cy,a]=frame.cam;
    const matrix={a,transformPoint:({x,y})=>({
      x:480+(x-Math.max(480/a,Math.min(960-480/a,cx)))*a,
      y:228+(y-Math.max(228/a,Math.min(536-228/a,cy)))*a
    })};
    const box=bubbles.place(matrix,frame.cast[id],frame.cast);
    assert.ok(box&&box.cost<100,stageId+' '+id+' '+kind+' obstructed or offscreen');
    assert.ok(box.x>=43&&box.x<=917&&box.y>=93&&box.y<=417,stageId);
    assert.ok(box.tx>=0&&box.tx<=960&&box.ty>=58&&box.ty<=456,stageId);
  }
}
// The stories use a subset of the editor's full emotion library.
assert.deepEqual([...scripted].sort(),'anger blush confusion exasperation fear heart idea joy question rays sadness surprise sweat'.split(' '));
for(const [kind,[,ms]] of Object.entries(motionLibrary.emotions)){
  const mark=motionLibrary.emotion('H',kind);
  assert.equal(mark.kind,kind);
  assert.equal(mark.ms,ms);
}
assert.deepEqual([...placed.keys()].sort(),'10.1 11.3 12.8 13.1 14.1 15.3 16.6 17.2 18.3 19.4 2.1 2.12 2.19 2.23 2.7 2.intro2 20.3 21.2 22.2 24.5 25.2 26.6 27.11 28.5 29.12 3.1 3.2 30.7 4.3 6.1 7.1 8.4 9.1'.split(' '));
for(const [id,count] of placed)assert.equal(count,id==='3.1'?11:1,'emotion count '+id);
const matrix={a:1,transformPoint:v=>v};
assert.equal(bubbles.place(matrix,{x:-2,y:260,h:80}),null);
for(const x of [3,44,500,924,959])for(const y of [174,316]){
  const box=bubbles.place(matrix,{x,y,h:105});
  assert.ok(box&&box.x>=46&&box.x<=914&&box.y>=95&&box.y<=413);
  if(y===174)assert.ok(box.side);
}
const layouts=new Set([...rehearsal.values()].flat().map(row=>row.frame.layout).filter(Boolean));
assert.equal(layouts.size,45);
const intro=rehearsal.get('2.intro0');
assert.deepEqual(Object.keys(intro.find(row=>row.step.body==='キャーッ！！').frame.cast),['hero']);
assert.deepEqual(Object.keys(intro.find(row=>row.step.who==='女の子').frame.cast).sort(),['man','mugi','second']);
assert.ok(!intro.find(row=>row.step.body?.includes('現実的な対応')).frame.cast.grunt);
const rescue=intro.find(row=>row.step.encounter?.id==='2.rescue');
assert.deepEqual(Array.from(rescue.step.fighters),['hero','grunt','other']);
assert.equal(rescue.frame.cast.grunt.k,'grunt');
assert.equal(rescue.frame.cast.other.k,'rush');
assert.equal(intro.find(row=>row.step.body==='麦！').frame.cast.akane,undefined);
const family=intro.find(row=>row.step.body?.includes('行政を介入')).frame.cast;
assert.equal(family.akane.k,'akane');assert.equal(family.mugi.k,'child');
const cue=key=>intro.find(row=>row.step.cue===key);
assert.equal(cue('blockWay').frame.cast.man.h,144);
for(const key of ['stop','challenge','noticeHero','clickTongue','approach','excuse']){
  const {hero,man,second}=cue(key).frame.cast;
  assert.deepEqual([hero,man,second].map(u=>Math.abs(u.h)),[144,144,144],key);
}
assert.equal(cue('blockWay').frame.cast.mugi.h,-109);
assert.deepEqual(Object.keys(cue('walkHome').motion.tracks).sort(),['akane','hero','mugi']);
assert.equal(rehearsal.get('3.15')[0].frame.cast.F.posture,'sleep');
assert.equal(rehearsal.get('3.15')[1].frame.cast.F.posture,undefined);
assert.equal(rehearsal.get('27.1')[0].frame.cast.teen.code,'teen');
assert.equal(rehearsal.get('27.1').find(r=>r.step.body?.startsWith('先に耕が')).frame.cast.teen.posture,'down');
for(const rows of rehearsal.values())for(const {step,frame,motion} of rows){
  for(const [id,{start,kind}] of Object.entries(step.perform||{})){
    assert.ok(frame.cast[id]&&start<motion.duration,kind+' '+id);
  }
}
const landing=rehearsal.get('2.intro1');
const duels=landing.filter(r=>r.step.encounter);
assert.equal(duels.length,1);
assert.equal(duels[0].step.encounter.foes.length,1);
assert.equal(duels[0].frame.cast.man.k,'swing');
assert.equal(landing.find(r=>r.step.body?.includes('勘弁してください')).frame.cast.man.k,'offer');
assert.equal(landing.find(r=>r.step.body?.includes('この三軒')).frame.cast.man,undefined);
assert.equal(landing.find(r=>r.step.body?.includes('看板より')).frame.cast.box.k,'marked');
assert.equal(counts.scenes,442);
assert.equal(people.size,29);
const moveStages=[...akane,...Object.values(books).flatMap(b=>director.prepare(b))]
  .flatMap(s=>s.steps.filter(row=>row.direction?.move).map(()=>s.stage)).sort();
assert.deepEqual(Array.from(moveStages),'10.3 10.3 10.3 10.3 10.3 11.5 11.5 11.5 11.5 11.6 15.3 15.6 15.6 15.6 15.6 17.1 17.10 17.7 18.6 19.2 19.2 19.2 19.2 20.1 20.1 20.3 20.3 21.1 21.1 21.1 22.2 22.2 22.2 22.2 22.2 24.2 24.2 24.2 26.1 26.1 26.1 27.3 28.10 28.13 28.13 28.9 29.16 29.16 29.16 3.1 3.1 3.1 3.15 3.15 3.18 3.21 3.21 3.21 3.24 3.5 3.5 30.12 30.12 30.12 30.13 30.14 30.3 30.3 30.32 30.32 30.32 4.27 4.6 6.4 6.4 6.4 6.4 6.7 7.2 7.2 7.2 8.6 8.6 9.2 9.7 9.7 9.7'.split(' '));
const at=(id,prefix)=>rehearsal.get(id).find(r=>r.step.body?.startsWith(prefix));
const order=(id,key)=>rehearsal.get(id).find(r=>r.motion.tracks?.[key])?.motion.beats.map(b=>b.keys.join('+')).join(' ');
assert.equal(order('2.15','child'),'woman child man');
assert.equal(order('3.5','door'),'door yaku guy');
assert.equal(order('16.7','guy'),'H F guy');
assert.equal(at('6.4','何台集めます').step.who,'体育の先生');
assert.equal(at('7.2','噴水の裏。').step.who,'作業員');
assert.equal(at('4.6','巡査が駆け寄って').frame.cast.lil.y,348);
assert.deepEqual(Object.keys(at('layout.5.1','すみません、一号棟').frame.cast),['H']);
assert.ok(!at('layout.5.2','おい、下足番').frame.cast.F);
assert.ok(!visible(at('9.7','万々歳製薬').frame.cast.robot));
assert.equal(at('9.7','背後から五人').motion.beats.length,5);
assert.ok(!visible(at('19.2','客席に二人').frame.cast.demon));
assert.ok(!at('19.2','ほんとに来た').frame.cast.B);
assert.ok(visible(at('19.2','ほんとに来た').frame.cast.P));
for(const first of [0,1]){
  const task={task:'seatsLive'},state={flags:{},pos:0};
  games.view(task,state).act(first);
  const chosen=games.view(task,state);
  assert.equal(chosen.move[0][0],first?'W':'guy');
  chosen.act(0);assert.equal(state.flags.guests,2);
}
assert.ok(at('30.3','鳴海の顔はまだ').frame.hideInk);
assert.equal(at('30.3','一拍おいて').frame.hideInk,false);
assert.ok(at('30.3','悠介に戻す').frame.hideInk);
let routes=0;
const paths=new Set();
for(const [id,rows] of rehearsal)for(const {motion} of rows){
  for(const track of Object.values(motion.tracks||{})){
    if(!track.strides)continue;
    let start=track.beat.start;
    if(track.a.posture&&!track.b.posture&&!track.a.code){
      start+=Math.min((track.beat.end-start)*.8,720);
    }
    const mid=(start+track.beat.end)/2/motion.duration;
    const key=Object.keys(motion.tracks).find(k=>motion.tracks[k]===track);
    const at=stage.sample(motion,key,mid,track.a,track.b,false);
    assert.ok(Number.isFinite(at.stride.n)&&at.stride.n>0,id);
    assert.ok(['left','right','up','down'].includes(at.stride.dir),id);
    if(at.stride.gait){
      assert.ok(Math.abs(at.stride.gait.x-at.x)<1e-6&&Math.abs(at.stride.gait.y-at.y)<1e-6,id);
    }
    routes++;paths.add(id.split('.')[0]);
  }
}
assert.ok(routes>0&&paths.size>1);
console.log('29 stories',counts,'shared movement tracks',routes,'stories using them',paths.size);

// Both direct encounters and those embedded in a puzzle use the normal host.
const all=[...akane,...Object.values(books).flatMap(b=>director.prepare(b))];
const events=all.flatMap(s=>s.steps);
assert.equal(events.filter(s=>s.encounter).length,55);
assert.equal(events.filter(s=>s.battleTrial).length,14);
for(const step of events){
  assert.ok(!step.stats&&!step.partner&&!step.counter&&!step.reply&&step.task!=='duel');
  if(step.encounter)assert.ok(!step.options&&step.encounter.foes.length>0);
  assert.ok(!step.options?.some(([name])=>/リザルトを閉じる|通常攻撃|たたかう/.test(name)));
}
// A v6 prompt restarts combat. A v6 result resumes after it, with no second reward.
const first=director.prepare(books[3])[0];
const shop=rehearsal.get('3.1');
const encounter=shop.find(r=>r.step.encounter).step.encounter;
assert.deepEqual(Array.from(encounter.foes,f=>f[0]),['teen','punk','q23']);
assert.equal(encounter.spectators[0].sprite,'w3');
const gate=shop.slice(shop.findIndex(r=>r.frame.map==='naomiGate'));
const praise=gate.findIndex(r=>r.step.body==='へえー、立派なお宅ですねえ');
assert.ok(praise>0);
for(const r of gate.slice(0,praise+2)){
  assert.deepEqual(Object.keys(r.frame.cast).sort(),['F','H']);
  assert.equal(r.frame.cue,'carry');
  assert.doesNotMatch(r.frame.place,/堤組|黒服/);
}
const suits=r=>Object.values(r.frame.cast).filter(a=>a.k==='suit');
const [gap,pair,question,rest,wait,bow,greeting,hero,beat,naomi,apology]=gate.slice(praise+1);
assert.equal(gap.step.ms,300);
for(const [r,n] of [[pair,2],[rest,4]]){
  assert.equal(suits(r).length,n);
  assert.equal(r.motion.beats.length,1);
  assert.equal(r.motion.beats[0].keys.length,2);
  assert.ok(Object.values(r.motion.tracks).every(t=>t.enter&&t.strides));
}
assert.equal(suits(question).length,2);
assert.equal(suits(wait).filter(a=>a.x<480).length,2);
for(const r of [bow,greeting])assert.equal(suits(r).filter(a=>a.bowing).length,4);
assert.equal(greeting.step.body,'姐さん、お帰りなさいませ！！');
assert.ok(beat.step.ms>0&&!beat.step.emotion);
assert.deepEqual([question,hero,naomi].map(r=>[r.step.emotion.id,r.step.emotion.kind]),
  [['H','question'],['H','surprise'],['F','surprise']]);
assert.match(apology.step.body,/反社の総本山/);
const oldFight={version:6,pos:6,task:{hp:25},flags:{prior:true}};
const upgrade=state=>director.resumeShop(first,director.resumeV6(first,state));
const rejoin=upgrade(oldFight);
assert.equal(first.steps[rejoin.pos].encounter.id,'3.1');
assert.ok(!rejoin.task&&rejoin.flags.prior);
assert.equal(upgrade({...oldFight,pos:11}).pos,rejoin.pos+1);
assert.equal(first.steps[director.resumeShop(first,{version:7,pos:21}).pos].backdrop,'naomiGate');
for(const [ch,pos,id] of [[14,23,'2.fish'],[20,23,'2.rose'],[22,9,'2.centipede']]){
  const run=akane.resumeV8({version:8,ch,pos,flags:{prior:true}});
  assert.equal(akane[ch].steps[run.pos].encounter.id,id);
  assert.ok(run.flags.prior);
}
