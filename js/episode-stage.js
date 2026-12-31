'use strict';
// Timings live outside the checkpoint. A saved line contains the final positions,
// never a half-finished walk, callbacks, or another copy of the script.
const EpisodeStage=(()=>{
  const clamp=(x,l,h)=>Math.max(l,Math.min(x,h));
  const ease=x=>x*x*(3-2*x);
  const wide=[480,254,1];
  // A mark is tied to the words on screen, never to an index in a branch.
  // null removes a figure. An off-stage mark is also a real entrance/exit point.
  const marks={
    '3.1':[
      ['', ['H',-75,404]],
      ['通してあげて',['H',393,395]],
      ['女性は八百屋',['teen',1040,410],['suit',1040,310]]
    ],
    '3.5':[
      ['', ['yaku',1040,366],['guy',null]],
      ['倉庫街で追いつく',['yaku',757,365]]
    ],
    '3.15':[
      ['', ['F',392,367,'F',110],['H',540,372,'H-',110]],
      ['堤組。',['F',244,372],['H',665,366]]
    ],
    '3.18':[['榊が今度は',['suit',1080,370]]],
    '3.21':[
      ['', ['H',367,422]],
      ['直美が内側へ戻る',['mourning',644,382]],
      ['鉄扉が落ちる',['door',484,326]]
    ],
    '3.24':[['',['H',150,393]]],
    '4.27':[
      ['応援の警察官に大庭を引き渡し',['F',320,429,'F-']]
    ],
    '11.6':[['',['F',468,408,'F'],['H',292,415],['glow',509,409],['pin',509,409]]],
    '4.6':[['巡査が駆け寄って',['cop',598,366]]],
    '6.4':[
      ['', ['bike',-122,412],['teen',132,299],['H',737,385]],
      ['購買の隣の倉庫',['bike',392,413]],
      ['吉乃が予備の',['F',458,361]],
      ['顎紐を引いて',['H',356,347]]
    ],
    '6.7':[['',['H',690,248]]],
    '7.2':[
      ['', ['guy',null]],
      ['運転席に恭平',['guy',703,290,'guy',109]],
      ['夏帆が恭平を',['guy',507,383]]
    ],
    '8.6':[
      ['', ['H',293,406],['guy',132,393],['K',638,380]],
      ['千夏は萩乃の',['K',550,321]]
    ],
    '9.2':[
      ['奥から飛び出し',['teddy',null],['F',579,432,'F']]
    ],
    '9.7':[
      ['', ['robot',1080,362],['K',-70,309,'K',74],['kid2',-70,403,'kid2',74],
        ['J_2',-70,350,'J',74],['lil',-70,420],['J',-70,266],['P',350,382],['F',254,379]],
      ['玄関が閉まり',['robot',740,362]],
      ['背後から五人',['J',362,247],['K',258,252],['J_2',166,303],['kid2',166,418],['lil',80,378]]
    ],
    '10.3':[
      ['',['swat',496,386],['guy',1030,416],['gran',1040,353],['tag',1040,204]],
      ['追いついた警備員',['guy',258,417]],
      ['追手だった警備員',['swat',421,386]],
      ['次に現れるのは',['gran',698,353],['tag',698,204]],
      ['二人とも倒れる',['swat',447,401,'swat^'],['guy',258,417,'guy^']]
    ],
    '11.5':[
      ['', ['van',1110,304]],
      ['軽トラの音',['van',822,304]],
      ['猫を追わず',['F',395,444],['H',284,438]],
      ['環「この子',['F',438,368],['H',313,375]]
    ],
    '15.3':[['見張りが控室',['swat',1040,402]]],
    '15.6':[
      ['', ['nurse',1040,405]],
      ['大臣が鍵を開ける',['guard',null],['gov',609,361]],
      ['メイク室の扉が開いた',['nurse',860,405]],
      ['大臣を送り出し',['nurse',1030,398],['gov',1040,384]]],
    '17.1':[['楽屋口が開き',['ins',830,383,'ins',108]]],
    '17.7':[['廊下に一頭',['dog',440,407]]],
    '17.10':[['',['guy',433,243],['school',547,243],['acto',661,243],
      ['F',174,390],['star',292,400],['W',409,391],['suit',525,390],['gran',654,395]]],
    '18.6':[['',['kid2',682,374]]],
    '19.2':[
      ['', ['demon',762,-60],['B',null],['P',-86,405,'P',111]],
      ['悠介が空いた',['P',123,400]],
      ['天井から大口',['demon',762,397]],
      ['二人が出口',['W',587,659],['guy',474,659]]
    ],
    '20.1':[
      ['', ['F',1030,362]],
      ['仕切りの向こうから紬',['F',671,363]]
    ],
    '20.3':[
      ['', ['robot_2',1060,383],['robot_3',1060,231],['F',399,389],['robot',535,390]],
      ['悠介が仕切り',['robot_2',817,388],['robot_3',684,238]]
    ],
    '21.1':[
      ['', ['mer',1080,304]],
      ['深海魚の顔',['mer',819,304]],
      ['魚男が飛び出し',['mer',645,393]]
    ],
    '22.2':[
      ['', ['F',1030,362],['panel',480,-140]],
      ['面会室のガラス',['F',674,362]],
      ['今の図書室',['F',1040,362]],
      ['受験、初恋',['panel',480,166]],
      ['そこへふみが',['F',674,362]]
    ],
    '24.2':[
      ['', ['knight',172,404,'knight',85]],
      ['使者が立ち上がる',['knight',173,379,'knight',122]],
      ['使者が膝をつく',['knight',173,403,'knight',87]]
    ],
    '26.1':[
      ['', ['ninja',-75,369],['red',478,-44],['ninja_2',1050,366],['gor',1080,368]],
      ['黒装束の三人',['ninja',292,369],['red',480,354],['ninja_2',668,362]],
      ['裏口の戸が',['gor',856,366]]
    ],
    '27.3':[['握手に来た',['P',128,216],['wres',246,396,'wres',129]]],
    '28.9':[['',['oldm',674,195,'oldm',81]]],
    '28.10':[['',['oldm',674,195,'oldm',81]]],
    '28.13':[
      ['', ['oldm',421,210]],
      ['重吉が息子側',['wres_3',858,360],['wres_2',649,397],['wres',752,259]]
    ],
    '29.16':[
      ['', ['kid2',-76,398],['camera',-12,323],['pic',574,-160]],
      ['廊下で待って',['kid2',198,398],['camera',274,323]],
      ['六十枚目の端',['pic',574,313]]
    ],
    '30.3':[
      ['', ['sleeve',292,407]],
      ['手が袋へ',['sleeve',346,358]]
    ],
    '30.12':[
      ['', ['school',506,399],['teen',1040,399],['bag',1103,394]],
      ['集会所へ鉄平',['teen',633,403],['bag',696,398]],
      ['凛が手を',['school',523,403]]
    ],
    '30.13':[['',['school',523,403]]],
    '30.14':[['',['school',523,403]]],
    '30.32':[
      ['', ['cop',1040,365],['blade',686,352]],
      ['刀が足元',['blade',320,419]],
      ['駆けつけた警官に',['cop',608,377]]
    ]
  };
  // Deliberate beats on the original line. A reference to an object in
  // conversation does not by itself mean that someone picks it up.
  const performances={
    '3.18':['傷に響いて悠介が','H','crouch'],
    '4.15':['悠介が代わりに拾う','H','inspectGround'],
    '4.20':['ふざけんな……','F','angry'],
    '4.27':['紫乃が悠介の足元を確かめる','F','inspectGround'],
    '11.6':['門で環が十円を拾おうと','F','inspectGround'],
    '18.7':['泉はそのたび、しゃがんで','F','crouch'],
    '29.3':['翠が印画紙を取り出し','F','takeOut']
  };
  // Key reactions to particular authored lines. Do not infer them from
  // punctuation, speaker names, or a later proofreader's text substitution.
  const bubbles={
    '2.intro2':['ああ、そういうことかい。おーい','man','idea'],
    '2.1':['来た！　お母さん、お兄ちゃん来た！','mugi','joy'],
    '2.7':['助けてくれ！　……助けてくれ！','hero','surprise'],
    '2.12':['撃たれてからじゃ間に合わない。砲口を','hero','idea'],
    '2.19':['放送を切れ！','boss','anger'],
    '2.23':['えーっ、さっきもやったじゃん！','girl','anger'],
    '3.2':['えっ','H','surprise'],
    '4.3':['……えっ？','H','confusion'],
    '6.1':['陸、あんたの鞄は？','F','question'],
    '7.1':['今来たところだけど？','tech','question'],
    '8.4':['……美代ちゃん？','F','surprise'],
    '9.1':['あれ？ もう戻ってきたんですか？','D','question'],
    '10.1':['両方？','school','question'],
    '11.3':['じゃあ今、何が流れてるの','school','confusion'],
    '12.8':['これで帰せるんだけど……もう一か所','F','blush'],
    '13.1':['そちらこそ、どなた？','H','confusion'],
    '14.1':['どちらさま？','F','surprise'],
    '15.3':['用務員さん、どこ？','F','sweat'],
    '16.6':['なんでお皿まで持って歩いたのよ','F','exasperation'],
    '17.2':['ご主人、あの怪盗なんですか','H','surprise'],
    '18.3':['そっちは抜かないで！','F','sweat'],
    '19.4':['栞！','F','surprise'],
    '20.3':['創、係の人と先に出て！','F','sweat'],
    '21.2':['この箱、あの城の紋が入ってる。','F','fear'],
    '22.2':['じゃあ、ふみさんは一度も','H','sadness'],
    '24.5':['集会室だ！','F','idea'],
    '25.2':['好きだよ','F','heart'],
    '26.6':['次は牢を投げる気だ。','F','idea'],
    '27.11':['勝ったとこじゃなくて？','school','question'],
    '28.5':['下ろしな！','F','anger'],
    '29.12':['お母さん、これ、私が撮ったの？','F','confusion'],
    '30.7':['初めて会ったんですよね。','H','question']
  };
  // Only explicit cues change posture. References to a fall in a memory,
  // a conversation or a description of scenery do not move anyone.
  const poses={
    '3.1':[['女性は八百屋',{F:'bow'}]],
    '3.12':[['悠介が崩れ落ちる',{P:'fall'}]],
    '3.15':[['',{H:'sleep',F:'sleep'}],['悠介が起きようと',{H:'wake',F:'wake'}]],
    '4.7':[['紫乃がうなずく',{F:'nod'}]],
    '8.5':[['水車小屋の見張りたちが',{kappa:'bow'}]],
    '12.4':[['千代がうなずいた',{W_2:'nod'}]],
    '17.6':[['番犬が二頭とも倒れた',{dog:'fall',dog_2:'fall'}]],
    '24.6':[['使者を庇って富子が倒れる',{gran:'fall'}]],
    '25.4':[['帰宅した俊が撮影隊に',{guy:'bow'}]],
    '26.6':[['大膳が倒れ',{gor:'fall'}]],
    '27.1':[['先に耕が倒れる',{teen:'fall'}],['立ち上がった耕が',{teen:'rise',wres:'fall'}]],
    '28.15':[['悠介が座ったところで',{parade:'bow'}]],
    '30.33':[['悠介がうなずく',{H:'nod'}]],
    '30.34':[['その場で聞いた悠介が',{H:'nod'}]]
  };
  function direct(id,step){
    const cue=poses[id]?.find(([line])=>line?step.body?.startsWith(line):step.cut);
    if(cue){
      const perform={};
      let effectMs=0;
      for(const [actor,kind] of Object.entries(cue[1])){
        perform[actor]={kind,start:effectMs};
        effectMs+=ActorPoses.duration[kind];
      }
      step={...step,perform,effectMs};
    }
    const bubble=bubbles[id];
    if(bubble&&step.body?.startsWith(bubble[0])&&step.who&&!step.task&&!step.options){
      const [,actor,kind]=bubble;
      step={...step,emotion:ScenarioMotion.emotion(actor,kind)};
    }
    const acting=performances[id];
    if(acting&&step.body?.startsWith(acting[0])){
      const [,actor,kind]=acting;
      const rig=actor==='H'?'hero':'w'+id.split('.')[0];
      const clip=ScenarioMotion.gesture(actor,rig,kind,'idle',false);
      step={...step,reaction:{id:actor,kind,ms:clip.total,clip}};
    }
    const hit=marks[id]?.find(([line])=>line?step.body?.startsWith(line):step.cut);
    if(hit)step={...step,move:[...(step.move||[]),...hit.slice(1)],focus:'wide'};
    if(id==='3.15'){
      if(step.cut)step={...step,decor:'resting',place:'療養中'};
      if(step.body==='堤組。')step={...step,decor:'hall',map:'m3',place:'堤組　座敷'};
      if(step.body?.startsWith('今朝、御本家'))step={...step,decor:'letter',place:'堤組　封書'};
    }
    if(id==='30.3'){
      if(step.body?.startsWith('悠介に戻す'))step={...step,hideInk:true};
      if(step.body?.startsWith('一拍おいて'))step={...step,hideInk:false,effectMs:790};
    }
    if(id==='16.7'&&step.focus==='orb')step={...step,focus:'wide'};
    return step;
  }

  // Hold one composition throughout an exchange. Leave room for the header.
  // Exclude captions, points of light, offstage figures and the subject of a photo.
  function conversation(cast,person){
    const group=Object.values(cast).filter(a=>person(a.k)&&a.x>=0&&a.x<=960&&a.y>0&&a.y<=480);
    if(!group.length)return wide;
    const left=Math.min(...group.map(a=>a.x-(a.h||98)*.55));
    const right=Math.max(...group.map(a=>a.x+(a.h||98)*.55));
    const top=Math.min(...group.map(a=>a.y-(a.h||98)));
    const feet=Math.max(...group.map(a=>a.y));
    const z=clamp(Math.min(1.27,906/(right-left),361/(feet-top)),1,1.27);
    const middle=(left+right)/2;
    const y=(feet+top)/2-24/z;
    return [clamp(middle,480/z,960-480/z),clamp(y,228/z,536-228/z),z];
  }

  // Face the direction of travel, then turn to a visible partner. Keep
  // scripted back views, poses and disguises intact.
  function facing(at,cast,talk){
    const {unit:{k,code},walking,dx}=at;
    if(!['H','F'].includes(k)||/[+^?]/.test(code))return code;
    if(walking&&dx)return dx<0?k+'-':k;
    const other=k==='H'?cast.F:cast.H;
    if(!talk||!other||other.x<0||other.x>960||other.y<0||other.y>456)return code;
    return other.x<at.x?k+'-':k;
  }
  // Only linked movement shares a beat. List the order when the original
  // drawing order differs from the order the audience should see.
  const together={
    '4.6':[['lil','hand']], '4.10':[['card','card_2']],
    '6.1':[['teen','bag']], '6.4':[['bike','F','H']], '10.3':[['gran','tag']],
    '19.1':[['star','pic']], '20.10':[['robot','H']],
    '29.16':[['kid2','camera']], '30.12':[['teen','bag']]
  };
  const entrances={
    '3.5':{guy:[518,283]},'3.18':{yaku:[489,303]},
    '6.1':{guy:[1040,341],teen:[1038,266],bag:[1072,267],school:[1036,373]},
    '7.2':{guy:[683,351]},
    '17.11':{dog:[534,296]},
    'layout.23.9':{oldm:[-87,299]},
    '9.2':{F:[584,635]},'17.1':{ins:[1032,335]},'27.9':{suit:[480,600]}
  };
  // A lateral pass uses the clear strip of floor above or below the other
  // actor. The offset is zero at both marks. No change to the final hit area.
  const lanes={
    '3.1':{H:-113},'4.13':{H:-87},'6.1':{teen:-65,bag:-65},'layout.23.9':{oldm:-110},'6.4':{H:-122},
    '10.3':{guy:-157},'14.1':{W:-41},'15.3':{swat:-181},
    '15.4':{H:-174},'17.7':{thief:-109},
    '18.6':{H:-105},'21.10':{H:-101},'28.10':{F:90},
    '28.13':{wres_3:-123}
  };
  // A person leaves along a route. Props removed by a puzzle do not walk away.
  const departures={'2.9':{sister:[-90,286]},'20.3':{J:[-70,341],robot_3:[1070,221]}};
  const festival={
    '2.intro2':{driver:[1040,389],okami:[-90,346],plate:[-32,350]},
    '2.9':{sister:[-90,286]},
    '2.1':{dad:[-90,319],police:[1060,272],cop:[1130,196],woman:[570,603],guest:[297,610],boy:[556,603],tray:[586,589]},
    '2.2':{mother:[-70,301]},'2.7':{man:[671,589]},
    '2.10':{father:[1040,322]},'2.11':{fish:[1090,409]},
    '2.14':{man:[486,330],boy:[486,330],woman:[486,330]},
    '2.15':{man:[470,285],child:[470,285],woman:[470,285]},
    '2.16':{man:[-92,378]},'2.17':{mugi:[524,356]},
    '2.23':{boy:[-62,391],girl:[-62,383],mugi:[-62,381],akane:[-62,352]}
  };
  function orderFor(id,step,ids){
    if(step.order)return step.order;
    if(id==='2.intro2'&&ids.includes('okami'))return ['hero','okami'];
    if(id==='2.14'&&ids.includes('rose')&&ids.includes('hero'))return ['hero','rose'];
    if(id==='2.15'&&ids.includes('child'))return ['woman','child','man'];
    if(id==='2.14'&&ids.includes('woman'))return ['boy','man','woman'];
    if(id==='2.23'&&step.cast?.startsWith('boy 115'))return ['akane','mugi','girl','boy','hero'];
    if(id==='2.17'&&ids.includes('mugi'))return ['hero','rose','mugi'];
    if(id==='2.22'&&ids.includes('dad'))return ['dad','mugi'];
    return ids;
  }
  function stageGroups(id,step){
    if(!id.startsWith('2.'))return together[id]||[];
    const linked=[['okami','plate'],['hero','jar'],['mugi','plate'],['boy','tray'],['crab','face'],['saw','red'],['bat','red'],['oct','red'],
      ['rose','ring','lamp'],['akane','ring'],['hero','core'],['dad','bandage']];
    // At the bridge the attacker takes aim, the crab crosses the line of fire,
    // then the shot is fired on its own cue. The final double kick is one hit.
    if(id==='2.20'&&step.cast?.includes('yKick'))linked.push(['hero','rose']);
    if(id==='2.19'&&step.cast?.includes('mugi'))linked.push(['hero','mugi']);
    if(id==='2.3'&&step.cast?.includes('rider 476'))linked.push(['beetle','rider','red']);
    return linked;
  }
  function plan(id,step,before,after,reduced=false){
    if(step.cue&&step.op)return ScenarioMotion.plan(step,before,after,reduced);
    const falling=Object.entries(after.cast).some(([id,v])=>v.code?.includes('^')&&
      before.cast[id]&&!before.cast[id].code?.includes('^'));
    const base=Math.max(step.ms||step.effectMs||step.reaction?.ms||step.emotion?.ms||(step.attack?510:step.move?450:0),
      falling&&!step.attack?ActorPoses.duration.fall:0);
    const normal={duration:base};
    if(step.cut||step.map||step.attack||step.fx||step.film||step.timer)return normal;
    // Photographs, displays and board pieces are single image changes.
    if(step.task&&(!step.move?.length||['negative','photo','screen','mirrors'].includes(step.trial)))return normal;
    const camera=after.cam.some((x,i)=>x!==before.cam[i]);
    const starts=festival[id]||entrances[id]||{},ends=departures[id]||{};
    const cast=after.cast,prev=before.cast;
    const listed=step.move?.map(a=>a[0])||step.cast?.split(',').map(a=>a.split(/[ :]/)[0])||[];
    const ids=[...new Set([...listed,...Object.keys(cast),...Object.keys(ends)])];
    const festivalScene=id.startsWith('2.');
    const changed={},tracks={},beats=[];
    for(const k of ids){
      const v=cast[k],old=prev[k],from=starts[k],exit=ends[k];
      if(!v&&!(old&&exit))continue;
      const a=old||(from?{...v,x:from[0],y:from[1]}:v);
      const b=v||{...old,x:exit[0],y:exit[1]};
      const distance=Math.hypot(a.x-b.x,a.y-b.y);
      if(distance<2&&a.code===b.code&&a.h===b.h)continue;
      const lane=step.lanes?.[k]??(distance>=125&&!step.task?lanes[id]?.[k]||0:0);
      const extra=ScenarioMotion.supportingSlot(b.k,festivalScene);
      changed[k]={a,b,lane,extra,distance:Math.hypot(distance,2*lane),enter:!old,leave:!v};
    }
    if(reduced||!Object.keys(changed).length)return {duration:base||(camera?320:0)};
    if(step.task&&Object.keys(changed).length<2)return normal;
    const groups=stageGroups(id,step);
    for(const k of [...orderFor(id,step,ids),...ids]){
      if(!changed[k]||tracks[k])continue;
      const group=groups.find(g=>g.includes(k)&&g.some(x=>x!==k&&changed[x]))||[k];
      const keys=group.filter(x=>changed[x]&&!tracks[x]);
      const length=Math.max(...keys.map(x=>changed[x].distance));
      const pace=Math.max(...keys.map(k=>{
        const t=changed[k];
        if(t.extra===undefined)return 0;
        return t.distance*1000/(Math.abs(t.b.h||98)*3.55);
      }));
      const recovery=keys.some(x=>changed[x].a.posture&&!changed[x].b.posture&&!changed[x].a.code);
      const beat={keys,weight:Math.max(pace,clamp(length*1.52+220,280,980))+(recovery?720:0)};
      for(const x of keys)tracks[x]={...changed[x],beat};
      beats.push(beat);
    }
    // Establish the wider frame first. Do not pan across the actor in transit.
    const pan=camera?270:0, gap=80;
    const total=beats.reduce((n,b)=>n+b.weight,0);
    const overhead=pan+gap*(beats.length-1)+95;
    // Let exits finish before a stationary bystander bows.
    const afterMoves=step.perform&&step.move?.length&&!step.cut?step.effectMs:0;
    const duration=Math.max(base,total+overhead)+afterMoves;
    let t=pan;
    for(const beat of beats){
      beat.start=t;
      beat.end=t+=(duration-overhead-afterMoves)*beat.weight/total;
      for(const id of beat.keys){
        const track=tracks[id];
        if(track.distance>1&&(track.extra!==undefined||/^(H|F|P|B|G|L|R|Y|A|S|X)$/.test(track.b.k)||
           GaitSprites.source(IdleSprites.resolve(track.b.k,festivalScene),0)))
          track.strides=ScenarioMotion.stepsFor(track);
      }
      t+=gap;
    }
    return {duration,tracks,beats,pan,poseStart:afterMoves?duration-afterMoves:0};
  }
  function sample(motion,k,p,old,next,reduced){
    const track=motion?.tracks?.[k];
    if(reduced||motion?.fixed&&!track)return next?{unit:next,x:next.x,y:next.y,p:1,walking:false,alpha:1}:null;
    if(!track&&!next)return null;
    const {a,b,beat,enter,leave}=track||{a:old||next,b:next};
    let u=beat?clamp((p*motion.duration-beat.start)/(beat.end-beat.start),0,1):p;
    if(enter&&u===0||leave&&u===1)return null;
    if(track?.action)return ScenarioMotion.sample(track,u);
    let postureProgress;
    if(beat&&a.posture&&!b.posture&&!a.code){
      const section=Math.min(.8,720/(beat.end-beat.start));
      postureProgress=clamp(u/section,0,1);
      u=clamp((u-section)/(1-section),0,1);
    }
    const f=ease(u);
    let unit=u===0?a:b;
    if(u>0&&u<1&&a.h*b.h>0&&a.h!==b.h&&a.k===b.k)unit={...b,h:a.h+(b.h-a.h)*f};
    const walking=u>0&&u<1&&(a.x!==b.x||a.y!==b.y);
    const edge=v=>v.x<0||v.x>960||v.y<=0||v.y-Math.abs(v.h||98)>456;
    const alpha=enter&&!edge(a)?Math.min(1,4*u):leave&&!edge(b)?Math.min(1,4*(1-u)):1;
    const offset=(track?.lane||0)*4*f*(1-f);
    const stride=walking&&track?.strides?ScenarioMotion.sheetStride(track,f,u):null;
    return {unit,stride,postureProgress,dx:b.x-a.x,x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f+offset,p:u,walking,alpha};
  }
  function view(motion,p){
    return motion?.pan?Math.min(1,p*motion.duration/motion.pan):p;
  }
  return {direct,conversation,plan,sample,view,facing,marks,bubbles};
})();
