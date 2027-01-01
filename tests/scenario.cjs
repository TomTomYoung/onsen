'use strict';
const assert=require('node:assert/strict');
const {Scenario,ScenarioDraft,ScenarioPlayer:player,AkaneStory:story,ScenarioMotion:motion}=require('../tools/scenario-export.cjs').project();
for(const [ch,pos,cue,next] of [[0,19,'focusMen','practical'],[0,21,'pullBack','transform'],
  [0,42,'hearVoice','motherCalls'],[0,69,'stand','bow'],[1,34,'hallway','stepBack'],[1,53,'wideHall','runAway']]){
  const scene=story[ch];
  const saved={ch,pos,version:7,flags:{paid:true},idleMs:902};
  for(const data of [saved,{...saved,cursor:{stage:scene.stage,cue}}]){
    const old=player.upgradeAkane(scene,data);
    assert.equal(old.version,8);
    const run=player.resume(scene,story.resumeV11(story.resumeV10(story.resumeV9(story.resumeV8(old)))));
    assert.equal(scene.steps[run.pos].cue,next);
    assert.equal(run.version,12);
    assert.equal(run.idleMs,902);
    assert.ok(run.flags.paid);
  }
}
// Both named and positional saves from before the paired exit must skip
// completed action, and land on the same line when the pair is gone.
for(const [pos,cue,next] of [[29,'threat','threat'],[30,'flee','flee'],[31,'runOff','gone'],
  [32,'follow','gone'],[33,'gone','gone'],[34,'puzzled','puzzled'],[38,'safe','safe']]){
  const scene=story[0],saved={version:9,ch:0,pos,idleMs:1600,flags:{prior:true}};
  for(const data of [saved,{...saved,cursor:{stage:scene.stage,cue}}]){
    const run=player.resume(scene,story.resumeV10(story.resumeV9(data)));
    const {step,frame}=player.prepare(scene,run);
    assert.equal(step.cue,next);
    assert.equal(run.idleMs,1600);
    assert.ok(run.flags.prior);
    if(pos>30)assert.ok(!frame.cast.grunt&&!frame.cast.other);
  }
}
// Saves made before the extra two replies keep the next action, by cue or by position.
for(const [pos,cue] of [[16,'help'],[17,'phone'],[18,'call'],[19,'practical'],[25,'rescue'],[31,'gone']]){
  const scene=story[0],saved={version:10,ch:0,pos,flags:{prior:true},idleMs:4500};
  for(const data of [saved,{...saved,cursor:{stage:scene.stage,cue}}]){
    const run=player.resume(scene,story.resumeV10(data));
    assert.equal(scene.steps[run.pos].cue,cue);
    assert.equal(run.version,11);
    assert.equal(run.idleMs,4500);
    assert.ok(run.flags.prior);
  }
}
assert.equal(story.resumeV10({ch:1,pos:17,version:10}).pos,17);
// The reunion changed three replies and split one long line. No old
// checkpoint should repeat the rescue, the hug, or reset the idle clock.
for(const [pos,cue,next] of [[47,'embrace'],[48,'worried'],[53,'remember','administration'],
    [54,'administration'],[55,'nod','blunt'],[56,'blunt'],[57,'admit'],[58,'startledMother','explain'],
    [59,'explain'],[60,'unbelievable'],[61,'checkArms'],[66,'bow'],[79,'walkHome'],[80,null]]){
  const scene=story[0],save={version:11,ch:0,pos,flags:{rescued:true},idleMs:3512};
  for(const data of [save,{...save,cursor:{stage:scene.stage,cue}}]){
    const run=player.resume(scene,story.resumeV11(data));
    assert.equal(run.version,12);
    assert.equal(scene.steps[run.pos]?.cue??null,next??cue);
    assert.ok(run.flags.rescued);
    assert.equal(run.idleMs,3512);
  }
}
// Later chapters use numeric positions and keep the cast from the checkpoint.
const prior={ch:13,pos:19,version:7,frame:{cam:[620,290,1.7],cast:{hero:{x:240}}}};
const migrated=player.upgradeAkane(story[13],prior);
assert.equal(migrated.pos,16);
assert.equal(migrated.frame.cast.hero.x,240);
assert.deepEqual(migrated.frame.cam,story[13].steps.slice(0,17).findLast(s=>s.map).cam);
assert.equal(prior.frame.cam[2],1.7);
const test=write=>Scenario.define({
  stage:'test',title:'試験',actors:{hero:'悠介',kid:'女の子',mom:'女の人'},
  rigs:{hero:'hero',kid:'child'},marks:{west:[190,300]},props:['case'],
  items:{bag:{owner:'hero'},letter:{inside:'bag'}}
},s=>{
  s.cut('begin','play','遊び場',{hero:[350,300,110],kid:[500,300,90]});
  write(s);
});
assert.throws(()=>test(s=>s.say('talk','mom','麦！')),/offstage actor/);
assert.throws(()=>test(s=>s.walk('move','mom',{to:[10,12]})),/absent actor/);
assert.throws(()=>test(s=>s.pause('begin',200)),/duplicate cue/);
assert.throws(()=>test(s=>s.stage('merge',400,{},{group:{kid:'hero'}})),/individual position/);
assert.throws(()=>test(s=>s.walk('grow','hero',{to:[390,300,125]})),/actor height changed/);
assert.throws(()=>test(s=>s.run('grow','hero',{to:[390,300,125]})),/actor height changed/);
assert.throws(()=>test(s=>s.run('leave','hero',{to:[600,300],alongside:{kid:[750,300,100]}})),/actor height changed/);
assert.throws(()=>test(s=>s.run('leave','hero',{to:[600,300],alongside:{hero:[750,300]}})),/invalid travel partner/);
const hitTogether=alongside=>test(s=>s.act('hit','hero','recoil',[375,300],360,{alongside}));
assert.throws(()=>hitTogether({hero:[355,300]}),/invalid recoil partner/);
assert.throws(()=>hitTogether({mom:[520,300]}),/offstage actor/);
assert.throws(()=>hitTogether({kid:[600,300]}),/combat action out of range/);
assert.throws(()=>hitTogether({kid:[520,300,110]}),/actor height changed/);
assert.throws(()=>test(s=>s.pose('shrink','hero','look',300,{height:90})),/actor height changed/);
assert.throws(()=>test(s=>s.cut('next','west','広場',{hero:[200,290,150]})),/actor height changed/);
assert.throws(()=>test(s=>{s.exit('leave','hero',300);s.enter('return','hero',[90,250,80],400)}),/actor height changed/);
assert.throws(()=>test(s=>s.pose('bad','hero','look',300,{cam:[400,230,1.2]})),/separate camera/);
assert.throws(()=>test(s=>s.walk('bad','hero',{to:'west',cam:[400,230,1.2]})),/unknown walk option/);
const turn=test(s=>{
  s.face('left','hero','left');
  s.camera('zoom',[430,270,1.5],250);
  s.cut('next','west','広場',{hero:[200,290]});
});
assert.equal(turn.steps[1].cast.hero.h,-110);
assert.equal(turn.steps.at(-1).cast.hero.h,110);
assert.throws(()=>test(s=>s.pose('up','hero','rise')),/transition/);
assert.throws(()=>test(s=>{s.pose('drop','hero','fall');s.walk('move','hero',{to:'west'})}),/stand up/);
const prone=player.rehearse(test(s=>{
  s.pose('drop','hero','fall');s.say('wait','kid','大丈夫？');s.pose('up','hero','rise');
  s.pose('night','kid','sleep');s.say('morning','hero','朝だよ');s.pose('awake','kid','wake');
})).beats;
assert.equal(prone[2].frame.cast.hero.posture,'down');
assert.equal(prone[3].frame.cast.hero.posture,undefined);
assert.equal(prone[5].frame.cast.kid.posture,'sleep');
assert.equal(prone[6].frame.cast.kid.posture,undefined);
const mob=write=>Scenario.define({stage:'crowd',title:'脇役',actors:{x:'組員'},rigs:{x:'yaku'}},s=>{
  s.cut('start','play','遊び場',{x:[300,350,130]});write(s);
});
assert.throws(()=>mob(s=>s.pose('bad','x','scared')),/no pose sheet/);
assert.throws(()=>mob(s=>s.say('bad','x','！',{reaction:'angry'})),/no reaction/);
assert.throws(()=>test(s=>{s.say('line','hero','！',{reaction:'scared'});s.emote('kid','sweat')}),/one reaction/);
const pair=test(s=>{s.say('line','hero','！',{reaction:'scared'});s.emote('hero','sweat')});
assert.equal(pair.steps.length,2);
assert.equal(player.rehearse(pair).beats[1].step.motion.duration,1060);
assert.throws(()=>test(s=>s.say('line','hero','！',{reaction:'cryOut'})),/invalid reaction/);
const rows=ScenarioDraft.compile(ScenarioDraft.source(story[0])).rows;
const firstCry=rows.find(row=>row.step.cue==='help');
const secondCry=rows.find(row=>row.step.cue==='bruises');
assert.equal(secondCry.beat.step.loopOffset,firstCry.ms%firstCry.step.reaction.ms);
assert.equal(secondCry.step.loopOffset,undefined);
assert.equal(rows.find(row=>row.step.cue==='protest').beat.step.loopOffset,undefined);
const help=story[0].steps.find(s=>s.cue==='help');
assert.equal(help.reaction.kind,'cryOut');
assert.equal(help.reaction.id,'mugi');
assert.equal(help.emotion.kind,'rays');
assert.equal(help.emotion.id,'mugi');
assert.equal(help.emotion.ms,help.reaction.ms);
assert.ok(help.reaction.loop&&help.emotion.loop&&!help.ms);
assert.equal(Object.keys(motion.emotions).length,46);
// A speaker change, a new arrival or a second copy of a costume must
// never move another character to a new phase.
const ids=['hero','akane','child','dad','grunt','grunt_2'];
for(const key of ['breath','blink','shift']){
  assert.equal(new Set(ids.map(id=>motion.idleProfile(id)[key])).size,ids.length);
}
const samples=ids.map(id=>motion.idleAt(id,3791));
motion.idleAt('newcomer',3800);
assert.deepEqual(ids.slice().reverse().map(id=>motion.idleAt(id,3791)).reverse(),samples);
const cycles=ids.map(()=>new Set());
let simultaneous=0;
for(let t=0;t<13000;t+=20){
  const cels=ids.map((id,i)=>{
    const pose=motion.idleAt(id,t);
    cycles[i].add(pose.index);
    assert.ok(Math.abs(pose.breath-motion.idleAt(id,t+20).breath)<.06);
    return pose.index;
  });
  simultaneous=Math.max(simultaneous,cels.filter(Boolean).length);
}
assert.ok(cycles.every(set=>set.size===4)&&simultaneous>=3);
assert.throws(()=>test(s=>s.walk('bad','hero',{to:[Infinity,0]})),/invalid destination/);
assert.throws(()=>test(s=>s.camera('bad',[0,0,-1],30)),/invalid camera/);
assert.throws(()=>test(s=>{s.enter('enter','mom',[1060,300],100);s.say('t','mom','麦！')}),/outside camera/);
assert.throws(()=>test(s=>s.voice('call','mom','待って！',{reveal:{kid:'麦'}})),/introduced aloud/);
assert.throws(()=>test(s=>s.give('gift','letter','hero','kid',200,{})),/wrong owner/);
assert.throws(()=>test(s=>s.open('open','bag','hero',200,{},{afterExit:'kid'})),/exit first/);
assert.throws(()=>test(s=>s.receive('take','bag','hero','kid',100,{})),/invalid recipient/);
assert.throws(()=>test(s=>s.offer('offer','bag','hero','kid',100,{})),/unresolved offer/);
assert.throws(()=>test(s=>{s.give('a','bag','hero','kid',100,{});s.give('b','bag','hero','kid',100,{})}),/wrong owner/);
assert.throws(()=>test(s=>s.run('bad','hero',{to:'unknown'})),/unknown mark/);
assert.equal(test(s=>s.walk('north','kid',{to:[500,220]})).steps.at(-1).action.axis,'up');
assert.throws(()=>test(s=>s.walk('bad','kid',{to:[500,220],bend:90})),/reverses direction/);
assert.throws(()=>test(s=>s.stepBack('bad','hero',{to:'west'})),/exceeds one step/);
assert.throws(()=>test(s=>s.run('bad','hero',{to:'west',ms:12})),/too little time/);
assert.throws(()=>test(s=>s.run('bad','hero',{to:'west',speed:2})),/unknown run option/);
assert.throws(()=>test(s=>s.stage('bad',400,{hero:[370,300]})),/movement command/);
assert.throws(()=>test(s=>s.slide('bad','hero',[370,300],400)),/visible prop/);
assert.throws(()=>test(s=>{s.stage('bag',100,{case:[370,300]});s.walk('bad','case',{to:'west'})}),/walk a prop/);
assert.throws(()=>test(s=>s.walk('bad','hero',{to:[350,300]})),/empty route/);
assert.throws(()=>test(s=>s.run('bad','hero',{to:[350,100],bend:80})),/reverses direction/);
assert.throws(()=>test(s=>s.run('bad','hero',{to:'west',pose:'bogus'})),/unsupported stop pose/);
assert.throws(()=>test(s=>s.run('bad','hero',{to:'west',remove:['hero']})),/cannot remove walking/);
assert.throws(()=>test(s=>s.run('bad','hero',null)),/route options/);
assert.throws(()=>test(s=>s.strike('self','hero','hero')),/invalid strike/);
assert.throws(()=>test(s=>s.strike('missing','hero','mom')),/offstage actor/);
test(s=>s.face('away','kid','up'));
assert.throws(()=>test(s=>s.face('invalid','kid','north')),/invalid facing/);
assert.throws(()=>test(s=>s.emote('kid','question')),/per line/);
assert.throws(()=>test(s=>{s.say('line','hero','何？');s.emote('mom','question')}),/offstage actor/);
assert.throws(()=>test(s=>{s.say('line','hero','何？');s.emote('hero','flash')}),/invalid reaction/);
assert.throws(()=>test(s=>{s.say('line','hero','何？');s.emote('hero','sweat');s.emote('kid','sweat')}),/per line/);
// Static posture is part of the frame and must survive dialogue, seek and save.
const poses=test(s=>{
  s.pose('lower','hero','crouch');
  s.say('look','hero','ここだ');
  s.pose('search','hero','inspectGround');
  s.say('found','hero','あった');
  s.pose('up','hero','idle');
  s.pose('shrug','hero','handsUp',1300,{hold:false});
});
const sequence=player.rehearse(poses).beats;
assert.equal(sequence[2].frame.cast.hero.stance,'crouch');
assert.equal(sequence[3].step.gesture.frames[0].cel,4);
assert.equal(sequence[4].frame.cast.hero.stance,'inspectGround');
assert.equal(sequence[5].step.gesture.frames.at(-1).cel,24);
assert.ok(!sequence[5].frame.cast.hero.stance&&!sequence[6].frame.cast.hero.stance);
assert.deepEqual(Array.from(sequence[6].step.gesture.frames,f=>f.cel),[20,21,22,23]);
assert.equal(sequence[6].step.gesture.hold,false);
assert.deepEqual(player.resume(poses,{...player.start(),pos:4}).frame,sequence[3].frame);
assert.throws(()=>test(s=>{s.face('turn','hero','up');s.pose('bad','hero','angry')}),/side view/);
assert.throws(()=>test(s=>s.pose('bad','hero','scared',500,{hold:1})),/invalid hold/);
const reaction=test(s=>{s.say('line','hero','何？');s.emote('hero','question');s.shot('振り向く',.5)});
assert.equal(reaction.steps.length,2);
assert.equal(reaction.steps[1].body,'何？');
assert.equal(reaction.steps[1].ms,undefined);
assert.equal(reaction.steps[1].emotion.ms,motion.emotions.question[1]);
for(const key of [null,'constructor','toString',['heart'],'unknown']){
  assert.throws(()=>test(s=>{s.say('line','hero','何？');s.emote('kid',key)}),/invalid reaction/);
}
for(const ms of [0,-1,Infinity,NaN,'900']){
  assert.throws(()=>test(s=>{s.say('line','hero','何？');s.emote('kid','heart',ms)}),/invalid reaction/);
}
for(const kind of Object.keys(motion.emotions)){
  const scene=test(s=>{s.say('line','hero','何？');s.emote('kid',kind,1200)});
  const step=player.rehearse(scene).beats[1].step;
  assert.equal(step.emotion.id,'kid');
  assert.equal(step.motion.duration,1200);
  assert.equal(step.ms,undefined);
  assert.equal(step.actor,'hero');
}
const sample=insert=>test(s=>{
  s.voice('call','mom','麦！',{as:'女の声',reveal:{kid:'麦'}});
  if(insert)s.walk('insert','kid',{to:[415,320]});
  s.say('answer','kid',insert?'お母さん！':'うん！');
  s.shot('返事');
});
const original=sample(false),revised=sample(true);
const run=player.start();
for(let i=0;i<2;i++)player.advance(original,run,player.prepare(original,run).step);
run.idleMs=5183;
const data=player.snapshot(original,run),restored=player.resume(revised,data);
assert.equal(restored.idleMs,5183);
assert.equal(restored.pos,3);
const newLine=player.prepare(revised,restored);
assert.equal(newLine.frame.cast.kid.x,415);
assert.equal(newLine.step.who,'麦');
assert.equal(newLine.step.body,'お母さん！');
assert.throws(()=>player.advance(revised,restored,original.steps[0]),/Out of order/);
assert.equal(player.resume(original,{...data,cursor:{stage:'test',cue:'deleted'}}).pos,0);
for(const reduced of [false,true]){
  const [first,second]=story.slice(0,2).map((scene,ch)=>{
    const before=JSON.stringify(scene),reel=player.rehearse(scene,ch,reduced);
    assert.equal(JSON.stringify(scene),before);
    assert.equal(reel.shots.length,ch===0?16:8);
    assert.equal(reel.beats.length,ch===0?78:127);
    assert.equal(reel.run.pos,scene.steps.length);
    for(const beat of reel.beats){
      const {step,frame}=beat;
      for(const [id,actor] of Object.entries(frame.cast)){
        if(Object.hasOwn(frame.world.names,id))
          assert.equal(Math.abs(actor.h),id==='mugi'?109:144,step.cue+' '+id);
      }
      assert.equal(!!player.dialogue(step,'勇太'),['say','voice'].includes(step.op));
      const pos=scene.steps.findIndex(s=>s.cue===step.cue);
      const resumed=player.resume(scene,{...player.start(ch),pos});
      const after=player.prepare(scene,resumed,reduced);
      assert.deepEqual(after.frame,frame,step.cue);
    }
    return Object.fromEntries(reel.beats.map(b=>[b.step.cue,b]));
  });
  assert.equal(first.scream.step.who,'');
  assert.equal(first.letGo.step.who,'女の子');
  const cues=Object.keys(first);
  assert.deepEqual(cues.slice(cues.indexOf('help'),cues.indexOf('practical')+1),
    ['help','bruises','protest','phone','call','practical']);
  for(const [cue,id,who,body] of [
    ['help','mugi','女の子','いやー！　助けて！　殺されるー！'],
    ['bruises','mugi','女の子','服の下とかに深刻なアザとかつくられるー！！'],
    ['protest','man','チンピラ','こ、このやろう！　あらぬ誤解を生むようなことを……！！'],
    ['call','hero','悠介','こんな状況で放っておけるか！　児相に電話するからちょっと待ってろ！'],
    ['practical','second','男Ｂ','くっ、現実的な対応をとるんじゃねぇ、この野郎！']
  ]){
    const {step,frame}=first[cue];
    assert.equal(step.actor,id);
    assert.equal(step.who,who);
    assert.equal(step.body,body);
    assert.deepEqual(frame.cam,first.help.frame.cam);
    assert.equal(frame.world.names.man,'男Ａ');
  }
  assert.deepEqual(first.bruises.step.reaction,first.help.step.reaction);
  assert.deepEqual(first.bruises.step.emotion,first.help.step.emotion);
  assert.equal(first.phone.step.gesture.kind,'takeOut');
  assert.equal(first.phone.step.gesture.id,'hero');
  for(const key of cues.slice(cues.indexOf('takeCover'),cues.indexOf('safe')+1)){
    const {frame,step}=first[key];
    assert.equal(motion.facing(frame.cast.mugi),'right',key);
    assert.equal(frame.cast.mugi.k,'child',key);
    assert.ok(!step.fighters?.includes('mugi'),key);
  }
  const pair=['grunt','other'];
  assert.deepEqual(cues.slice(cues.indexOf('threat'),cues.indexOf('puzzled')+1),['threat','flee','gone','puzzled']);
  for(const id of pair){
    assert.ok(first.flee.frame.cast[id].x>960+72);
    assert.ok(!first.gone.frame.cast[id]&&!first.puzzled.frame.cast[id]);
    const hit=first.recoil.frame.cast[id];
    assert.equal(hit.k,'recoil');
    for(const beat of [first.retreat,first.threat]){
      const standing=beat.frame.cast[id];
      assert.equal(standing.k,'grunt');
      assert.equal(motion.facing(standing),'left');
      assert.deepEqual([standing.x,standing.y],[hit.x,hit.y]);
    }
  }
  if(!reduced){
    const escape=first.flee.step.motion;
    assert.equal(escape.beats.length,1);
    assert.deepEqual(Array.from(escape.beats[0].keys),pair);
    for(const p of [.01,.1,first.flee.step.shot.progress,.3,.6,.9,.99]){
      const [a,b]=pair.map(id=>motion.sample(escape.tracks[id],p).gait);
      assert.ok(a.running&&b.running&&a.sign===1&&b.sign===1);
      assert.equal(a.drawing.tick,b.drawing.tick);
      assert.ok(Math.abs(b.drawing.x-a.drawing.x-165)<1e-6);
      assert.equal(a.drawing.y-b.drawing.y,46);
    }
    const {tracks,beats}=first.recoil.step.motion;
    assert.equal(beats.length,1);
    assert.deepEqual(Array.from(beats[0].keys),pair);
    for(const id of pair){
      const track=tracks[id];
      assert.equal(track.beat,beats[0]);
      assert.equal(track.action.op,'recoil');
      assert.ok(track.b.x>track.a.x);
      for(const p of [.01,.5,.99,1])assert.equal(motion.sample(track,p).unit.k,'recoil');
    }
  }
  assert.deepEqual(cues.slice(cues.indexOf('arrive'),cues.indexOf('administration')+1),
    ['arrive','mom','reach','stepAside','runToMother','embrace','worried','lure','what','violence','objection','administration']);
  assert.equal(first.embrace.step.embrace.id,'akane');
  assert.equal(first.embrace.step.embrace.partner,'mugi');
  assert.equal(first.embrace.step.ms,1600);
  assert.equal(first.embrace.step.body,undefined);
  assert.deepEqual(first.embrace.frame.cast,first.runToMother.frame.cast);
  assert.deepEqual(first.worried.frame.cast,first.runToMother.frame.cast);
  assert.equal(first.worried.step.who,'女の人');
  assert.equal(first.lure.step.body,'ごめんね、お母さん。おもちゃにつられて悪い大人にかどわかされそうになっちゃった');
  assert.equal(first.what.step.body,'大丈夫？　怪我とかしてない？');
  assert.equal(first.objection.step.emotion.id,'hero');
  assert.equal(first.objection.step.emotion.kind,'surprise');
  assert.equal(first.mom.step.who,'麦');
  assert.equal(first.introduce.step.who,'女の人');
  assert.equal(first.prompt.step.who,'茜');
  assert.equal(player.dialogue(first.answerName.step,'勇太').who,'勇太');
  assert.equal(first.stepAside.frame.cast.mugi.x,first.turnToVoice.frame.cast.mugi.x);
  assert.ok(first.runToMother.frame.cast.mugi.x>first.stepAside.frame.cast.mugi.x);
  assert.equal(second.collector.step.partner,undefined);
  const items=cue=>second[cue].frame.world.items;
  assert.equal(items('mercy').pouch.owner,'man');
  assert.equal(items('mercy').pouch.offered,'hero');
  assert.equal(items('receiveBag').pouch.owner,'hero');
  assert.equal(items('gone').shooting.inside,'pouch');
  assert.equal(second.openBag.frame.cast.man,undefined);
  assert.equal(items('openBag').shooting.owner,'hero');
  assert.equal(items('returnShooting').shooting.owner,'vendor');
  assert.equal(items('returnFish').goldfish.owner,'fish');
  assert.equal(items('returnCandy').cotton.owner,'candy');
  assert.equal(items('promise').paper.owner,'hero');
}
console.log('Scenario API, stable saves, item ownership, all 205 visual cues and reduced motion OK');
