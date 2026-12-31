'use strict';
// The API viewer draws exactly the same stage and captions as the board.
const ScenarioInspector=(()=>{
  function text(ctx,value,x,y,width,size,color){
    ctx.fillStyle=color;
    ctx.font=size+'px Dot, sans-serif';
    let line='';
    for(const c of value){
      if(ctx.measureText(line+c).width>width&&!/[、。！？」…]/.test(c)){
        ctx.fillText(line,x,y,width);y+=size+7;line='';
      }
      line+=c;
    }
    ctx.fillText(line,x,y,width);
  }
  // Use the game's 960 x 456 surface even for a board with a caption.
  // Clipping a taller surface can round the edge of a shadow differently.
  let stage;
  function paint(canvas,beat,progress=beat.step.shot?.progress??1,idleMs){
    const ctx=canvas.getContext('2d'),s=beat.step;
    if(canvas.height===456)return ScenarioPlayer.draw(ctx,beat,progress,undefined,0,idleMs);
    if(!stage){
      stage=document.createElement('canvas');
      stage.width=960;stage.height=456;
    }
    const scene=stage.getContext('2d');
    ScenarioPlayer.draw(scene,beat,progress,undefined,0,idleMs);
    ctx.drawImage(stage,0,0);
    const bg=ctx.createLinearGradient(0,456,960,600);
    bg.addColorStop(0,'#202640');bg.addColorStop(1,'#161932');
    ctx.fillStyle=bg;ctx.fillRect(0,456,960,144);
    ctx.fillStyle='#eab572';ctx.fillRect(0,456,960,3);
    const line=ScenarioPlayer.dialogue(s,Commands.heroName());
    if(line){
      text(ctx,line.who,28,493,890,20,'#ffdc92');
      text(ctx,line.body,28,line.who?531:522,894,23,'#fff6df');
    }else if(s.options){
      text(ctx,s.body,28,503,890,20,'#ffdc92');
      text(ctx,s.options.map(([v],i)=>'ＡＳＤＦ'[i]+'　'+v).join('　　 '),28,550,900,20,'#fff6df');
    }
  }
  const leads=['hero','akane','child','w1',...Array.from({length:28},(_,i)=>'w'+(i+3))];
  const players=leads.map((rig,i)=>i<3?['悠介','茜','麦'][i]:AttackData[Number(rig.slice(1))-1].actor);
  const extras=[
    '組員 黒服 ゾンビ 大男 警官 シャツの男 剣士 不良少年',
    'おばあさん おじいさん 看護師 作業員 女子生徒 園児 男児 喪服の女性',
    '鬼 河童 クマのぬいぐるみ 福の神 怪盗 騎士 吸血鬼 狼男',
    '犬 アイドル ロボット 人食い花 骸骨 幽霊 魔人 魔女',
    'レスラー 力士 歌舞伎役者 甲冑武者 侍 僧侶 忍者 ゴリラ',
    '医師 捜査官 料理人 大臣 歌手 警備員 役者 魚人',
    '戦闘員 作業服の男 男Ｂ 母親 父親 男の子 女の子 露店の店主',
    'カニ怪人 魚怪人 ノコギリ怪人 首領 コウモリ怪人 タコ怪人 黄色い服の子 仮面の女',
    '少年 バットの少年 カブトムシ怪人 カニ変身 魚変身 イノシシ ヘビ 鎖の男'
  ].join(' ').split(' ');
  const enemies=[...'野良犬 凶暴カラス ニホンザル スズメバチの群れ イノシシ 不良中学生 不法投棄業者 巨大サワガニ ヤマビル 毒マムシ オオサンショウウオ ツキノワグマ 密漁団 円盤の偵察機 温泉ザル 大ムカデ 硫黄スライム 暴走した猿 円盤の警備機 円盤の修理機 円盤の重警備機 山の大将 滝壺の主 半グレ'.split(' '),
    ...'巨人 操られた巨人 大王 史郎 宇宙人 チンピラ 手ぬぐいタヌキ 円盤 偵察機 巨人・負傷 巨人・小型 巨人・仲間 スライム スライム・膨張'.split(' ')];
  const enemyRigs=[...Array.from({length:24},(_,i)=>'q'+i),
    ...Array.from({length:19},(_,i)=>'e'+i).filter(IdleSprites.canFace)];
  // Rehearsal only. Six actors, two of them in the same costume.
  function ensemble(){
    const actors={dad:'通行人',mugi:'麦',hero:'悠介',akane:'茜',grunt:'戦闘員Ａ',gruntB:'戦闘員Ｂ'};
    const scene=Scenario.define({stage:'idle',title:'広場の落とし物',actors,
      rigs:{hero:'hero',akane:'akane',mugi:'child',dad:'dad',grunt:'grunt',gruntB:'grunt'}},s=>{
      s.cut('start','play','遊び場',{
        dad:[89,329,173],mugi:[211,365,133],hero:[370,375,192],
        akane:[550,371,-186],grunt:[728,373,-180],gruntB:[866,334,-173]
      },[480,246,1]);
      s.say('glint','mugi','あっ、そこ、なんか光ってる！');
      s.emote('mugi','surprise');
      s.pose('inspect','hero','inspectGround',2290,{hold:false});
      s.say('coin','hero','百円玉だ。誰のだろう。');
      s.say('mine','grunt','俺のです！');
      s.say('mineToo','gruntB','俺のです！');
      s.say('two','akane','……一枚しかないよ。');
      s.emote('akane','exasperation');
      s.say('police','dad','じゃ、交番に届けようか。');
      s.say('oops','gruntB','あっ、今ポケットにありました。');
      s.emote('gruntB','sweat');
      s.say('also','grunt','俺も。');
      s.pose('hands','akane','handsUp',1520,{hold:false});
      s.pause('hold',1650);
    });
    let duration=0;
    const cuts=ScenarioPlayer.rehearse(scene).beats.slice(1).map(beat=>{
      const {step}=beat,start=duration;
      duration+=step.body?Math.max(1300,step.body.length*85+840):step.motion.duration;
      return {beat,start,end:duration};
    });
    return {scene,actors,cuts,duration};
  }
  function ensembleAt(reel,ms){
    const cut=reel.cuts.find(c=>ms<c.end)||reel.cuts.at(-1);
    const time=ms-cut.start,duration=cut.beat.step.motion.duration;
    return {beat:cut.beat,time,p:duration?Math.min(1,time/duration):1};
  }
  // These strings only fill the editable field. There is no separate program
  // for the menu, for the variant controls, or for the play button.
  const placement='s.cut("start", "play", "遊び場", ';
  const empty=placement+'{});';
  const solo=placement+'{ heroine: [480, 362, -144] });';
  const inputText={
    cut:'s.cut("landing", "landing", "玄関前", {});',
    stage:empty+'\ns.stage("placePair", 400, { hero: [353, 362, 144], heroine: [607, 362, -144] });',
    camera:empty+'\ns.camera("closer", [460, 280, 1.3], 650);',
    enter:empty+'\ns.enter("arrive", "guest", [480, 362, -126, "worker", 0, "left"], 400);',
    exit:placement+'{ guest: [480, 362, -126, "worker", 0, "left"] });\ns.exit("gone", "guest", 400);',
    walk:placement+'{ heroine: [655, 362, -144] });\ns.walk("approach", "heroine", { to: [520, 362] });',
    run:placement+'{ heroine: [725, 362, -144] });\ns.run("runAcross", "heroine", { to: [235, 362] });',
    stepBack:placement+'{ heroine: [450, 362, -144] });\ns.stepBack("back", "heroine", { to: [510, 362] });',
    strike:placement+'{ heroine: [324, 362, 144], guest: [636, 362, -126, "worker", 0, "left"] });\ns.strike("contact", "heroine", "guest");',
    say:solo+'\ns.say("notice", "heroine", "すみません。ちょっと待ってください。");',
    voice:empty+'\ns.voice("call", "heroine", "受付はこちらです。");',
    move:placement+'{ hero: [340, 362, 144] });\ns.move(680, { move: [["hero", 540, 362]] });',
    pause:empty+'\ns.pause("hold", 1200);',
    screen:empty+'\ns.screen({ ms: 520, flash: true });',
    field:empty+'\ns.field("悠介", "ここで待ち合わせだ。", { map: "town", x: 480, y: 340, dir: 0, remaining: 1 });',
    visit:empty+'\ns.visit("return", "door");',
    shot:'s.cut("landing", "landing", "玄関前", {});\ns.shot("玄関前", 1);',
    choice:empty+'\ns.choice("先へ進みますか？", [["はい", "", "accepted"], ["いいえ"]]);',
    task:empty+'\ns.task("invitation");',
    battle:placement+'{ hero: [305, 362, 144], guest: [655, 362, -126, "worker", 0, "left"] });\ns.battle("fight", { id: "practice", foes: [["worker", "係員", "guest"]] });',
    label:empty+'\ns.label("end");',
    jump:empty+'\ns.label("start");\ns.jump("start", "checked");',
    record:empty+'\ns.record("checked");'
  };
  function fillText(person,op,kind,actor=op==='act'?'hero':'heroine'){
    if(['walk','run'].includes(op)&&actor!=='heroine'){
      const rig=actor==='child'?'child':actor==='hero'?'hero':ScenarioMotion.supporting[Number(actor.slice(5))];
      const pos=op==='walk'?[655,362]:[725,362];
      const cut=placement+'{ '+actor+': ['+pos.join(', ')+', '+(rig==='child'?-109:-144)+', "'+rig+'"] });';
      return cut+'\n'+inputText[op].split('\n')[1].replace('"heroine"','"'+actor+'"');
    }
    if(Object.hasOwn(inputText,op))return inputText[op];
    if(op==='act'){
      kind??='brace';
      const side=actor==='hero'?1:-1;
      const x=480+side*({brace:0,lunge:46,recoil:-50}[kind]);
      return placement+'{ '+actor+': [480, 362, '+144*side+'] });\n'+
        code({op,args:['ready',actor,kind,[x,362,144*side],SpriteCycles.durationMs]})+';';
    }
    if(op==='face'){
      kind??='up';
      const from={left:'right',right:'left',down:'up',up:'down'}[kind];
      return placement+'{ heroine: [480, 362, '+(from==='left'?-144:144)+', "w'+person+'", 0, "'+from+'"] });\n'+
        code({op,args:['turn','heroine',kind,360]})+';';
    }
    if(op==='pose'){
      kind??='inspectGround';
      const rest={rise:'down',wake:'sleep'}[kind];
      const ms=SpriteCycles.durationMs;
      const cut=actor==='heroine'?solo:actor==='hero'?placement+'{ hero: [480, 362, 144] });':
        placement+'{ child: [480, 362, -109, "child"] });';
      return cut+'\n'+(rest?code({op,args:['resting',actor,rest]})+';\n':'')+
        code({op,args:['inspect',actor,kind,ms,{hold:false}]})+';';
    }
    // Ownership and container contents are part of the public scene header.
    // Print the header too, so deleting or changing it changes the result.
    const pair='{ hero: [353, 362, 144], heroine: [607, 362, -144], ';
    const hand=pair+'pouch: [394, 308, 36] });\ns.offer("show", "pouch", "hero", "heroine", 450, { pouch: [476, 308, 36] });';
    const bag='{ heroine: [480, 362, -144], pouch: [439, 308, 36] });';
    const [props,items,body]={
      slide:['"pouch"','{}','{ pouch: [610, 365, 36] });\ns.slide("slideBag", "pouch", [350, 365, 36], 720);'],
      offer:['"pouch"','{ pouch: { owner: "hero" } }',hand],
      receive:['"pouch"','{ pouch: { owner: "hero" } }',hand+'\ns.receive("accept", "pouch", "hero", "heroine", 520, { pouch: [566, 308, 36] });'],
      give:['"envelope"','{ envelope: { owner: "heroine" } }',pair+'envelope: [566, 303, 28] });\ns.give("giveBack", "envelope", "heroine", "hero", 500, { envelope: [394, 303, 28] });'],
      put:['"pouch"','{ pouch: { owner: "heroine" } }',bag+'\ns.put("putDown", "pouch", "heroine", 520, { pouch: [418, 365, 36] });'],
      open:['"pouch", "envelope"','{ pouch: { owner: "heroine" }, envelope: { inside: "pouch" } }',bag+'\ns.open("unpack", "pouch", "heroine", 380, { envelope: [429, 267, 28] });']
    }[op];
    return 'Scenario.define({ stage: "api", title: "API", mode: "cues", person: '+person+', chapter: 1,\n  props: ['+props+'], items: '+items+' }, s => {\n'+placement+body+'\n});';
  }
  const combatLabels={brace:'構える',lunge:'踏み込む',recoil:'のけぞる'};
  const direction={up:'奥',down:'手前',left:'左',right:'右'};
  const idleKinds={normal:'通常待機',battle:'戦闘待機',back:'通常待機・背面',battleBack:'戦闘待機・背面'};
  const movements=Object.fromEntries(['angry','scared','handsUp','nod','bow'].map(key=>
    [key,ScenarioMotion.gestures[key]?.label||ActorPoses.labels[key]]));
  const reactions={...movements,startled:'驚いてのけぞる'};
  const moods=Object.fromEntries(Object.entries(ScenarioMotion.emotions).map(([k,[name]])=>[k,name]));
  // These buttons write ordinary, editable calls. Run and copy always use
  // the entire visible field, including the setup and any preceding speech.
  const quick={idle:'待機モーション',emotion:'感情動作',emote:'フキダシ'};
  function actionKinds(key,id){
    if(key==='idle')return idleKinds;
    if(key==='emote')return moods;
    const lines=id==='hero'?reactions:movements;
    return {...movements,...Object.fromEntries(Object.entries(lines).map(([k,v])=>['say.'+k,'台詞中・'+v]))};
  }
  function actionText(person,key,kind,[id,name,rig]){
    const back=kind==='back'||kind==='battleBack';
    const height=id==='hero'?144:id==='child'?-109:-144;
    const pos=[480,362,height];
    if(rig||back)pos.push(rig||(id==='hero'?'hero':'w'+person));
    if(back)pos.push(0,'up');
    const line=(op,...args)=>code({op,args})+';';
    const cut=line('cut','start','play','遊び場',{[id]:pos});
    if(key==='idle'){
      const battle=kind==='battle'||kind==='battleBack';
      const brace=battle?line('act','ready',id,'brace',pos,SpriteCycles.durationMs)+'\n':'';
      return cut+'\n'+brace+line('pause','idle',4200);
    }
    if(key==='emotion'&&!kind.startsWith('say.'))
      return cut+'\n'+line('pose','react',id,kind,SpriteCycles.durationMs,{hold:false});
    const bubble=key==='emote';
    const words=bubble&&kind==='question'?'あれ？':'…';
    const body=cut+'\n'+(bubble?
      line('say','ask',id,words)+'\n'+line('emote',id,kind):
      line('say','react',id,words,{reaction:kind.slice(4)}));
    if(!rig)return body;
    // Give the speaker a visible name and rig when the scene has no built-in role.
    return 'Scenario.define({ stage: "api", title: "API", mode: "cues", person: '+person+', chapter: 1,\n'+
      '  actors: { '+id+': '+JSON.stringify(name)+' }, rigs: { '+id+': "'+rig+'" } }, s => {\n'+body+'\n});';
  }
  const labels={
    field:'探索の会話',move:'配置を移動する',screen:'画面演出',task:'課題を開始する',
    label:'分岐先の目印',jump:'条件で分岐する',record:'進行を記録する',
    emote:'感情の吹き出し',strike:'攻撃して戻る',
    cut:'場面を切り替える',enter:'登場させる',walk:'歩く',run:'走る',stepBack:'一歩下がる',slide:'小物を動かす',act:'戦闘動作',face:'向きを変える',
    pose:'ポーズを変える',stage:'複数の配置を変える',exit:'退場させる',camera:'カメラを動かす',
    pause:'そのまま待つ',say:'画面内で話す',voice:'画面外から話す',
    offer:'差し出す',receive:'受け取る',give:'手渡す',put:'置く',open:'開ける',
    choice:'選択肢を出す',visit:'フィールドへ戻す',battle:'通常戦闘を始める',shot:'想定図を指定する'
  };
  const items={pouch:'集金袋',shooting:'射的の封筒',goldfish:'金魚すくいの封筒',cotton:'綿あめの封筒',box:'箱',paper:'魚屋のメモ',envelope:'封筒',envelopes:'封筒三通'};
  const hand='品物、渡す人、受け取る人、時間、配置、設定';
  const signature={
    field:'話者、台詞、場所と会話の残り行数、設定',move:'時間、移動先と演出',screen:'画面演出の設定',
    task:'課題、設定',label:'ラベル名',jump:'移動先、条件',record:'記録名',
    emote:'人物、反応、時間',strike:'攻撃する人、相手、時間',
    cut:'背景、場所、配置、カメラ',enter:'人物、位置、時間、設定',walk:'人物、経路と停止姿勢',run:'人物、経路と停止姿勢',stepBack:'人物、退く位置と向き',slide:'小物、位置、時間、設定',act:'人物、動作、着地点と姿勢、時間、設定',
    face:'人物、方向、時間',pose:'人物、絵、時間、設定',stage:'時間、配置、設定',exit:'人物、時間',
    pause:'時間',camera:'カメラ、時間',say:'人物、台詞、設定',voice:'人物、台詞、設定',
    offer:hand,receive:hand,give:hand,open:'容器、所有者、時間、配置、設定',
    put:'品物、所有者、時間、配置、設定',choice:'見出し、ボタン、フラグ',
    visit:'目的地',battle:'戦闘設定',shot:'見出し、時点'
  };
  // Use actual arguments, including omitted defaults. No source parsing or eval.
  function code({op,args}){
    const format=(v,d=0)=>{
      if(v===null||typeof v!=='object')return JSON.stringify(v);
      if(Array.isArray(v))return '['+v.map(t=>format(t,d)).join(', ')+']';
      const fields=Object.entries(v).map(([k,x])=>(/^[a-zA-Z_]\w*$/.test(k)?k:JSON.stringify(k))+': '+format(x,d+1));
      if(fields.join().length<39)return '{ '+fields.join(', ')+' }';
      const pad='  '.repeat(d);
      return '{\n'+fields.map(f=>pad+'  '+f).join(',\n')+'\n'+pad+'}';
    };
    const values=args.map(x=>format(x));
    return 's.'+op+'('+values.join(', ')+')';
  }
  function highlight(el,source){
    el.replaceChildren();
    for(const token of source.split(/("(?:[^"\\]|\\.)*"|s\.\w+|-?\d+(?:\.\d+)?)/g)){
      if(!token)continue;
      const part=document.createElement('span');
      part.className=token.startsWith('"')?'si-str':token.startsWith('s.')?'si-fn':/^-?\d/.test(token)?'si-num':'';
      part.textContent=token;
      el.append(part);
    }
  }
  // Inspect the visible calls without choosing an answer or finishing a
  // task for the player. Interactive control is delegated to the game.
  function trace(scene,ch,reduced){
    const run=ScenarioPlayer.start(ch),states=[];
    let before=null;
    for(const [pos,step] of scene.steps.entries()){
      run.pos=pos;
      const flags={...run.flags};
      const beat=step.visit?null:ScenarioPlayer.prepare(scene,run,reduced);
      if(step.record)ScenarioPlayer.advance(scene,run,step);
      states.push({before,beat,flags,afterFlags:{...run.flags},step});
      if(beat)before=beat;
    }
    return Scenario.calls(scene).map(call=>{
      const state=states[call.pos],{step,flags}=state;
      return {...state,...call,scene,
        target:step.to&&ScenarioPlayer.test(step.when,flags)?states[scene.steps.findIndex(s=>s.label===step.to)]?.beat:null,
        photo:call.op==='shot'?step.shot:null};
    });
  }
  const xy=v=>'('+v.x+', '+v.y+')';
  const angle=v=>v.a?'　回転 '+v.a:'';
  const pose=v=>v?xy(v)+'　'+v.k+(v.dir?'　'+direction[v.dir]:'')+'　高さ '+v.h+angle(v):'配置なし';
  // An unlabelled track uses its identifier as the speaker name. For the
  // inspector captions, look up the displayed costume without changing the scene.
  const castNames=new Map([['child','麦'],...extras.map((name,i)=>[ScenarioMotion.supporting[i],name]),
    ...enemies.map((name,i)=>[enemyRigs[i],name])]);
  function actorName(row,id){
    const name=row.step.world.names[id];
    if(name===id){
      const rig=(row.beat?.frame.cast[id]||row.before?.frame.cast[id])?.k;
      return castNames.get(rig)||id;
    }
    return name||items[id]||id;
  }
  function describe(row){
    const {before,beat,step,op,photo,flags,afterFlags}=row;
    const from=before?.frame,to=beat?.frame;
    const world=step.world,prior=from?.world||{names:{},items:{}};
    const name=id=>actorName(row,id);
    const rows=[];
    const change=(label,a,b)=>rows.push([label,String(a),String(b)]);
    const line=step.who||name(step.actor);
    const {item,giver,recipient}=step;
    const obj=items[item]||item;
    const route=()=>{
      const {id,bend}=step.action;
      const verb={walk:'歩きます',run:'走ります',stepBack:'一歩下がります'}[op];
      if(step.actions){
        const names=step.actions.map(a=>name(a.id));
        const label=new Set(names).size===1?names[0]+names.length+'人':names.join('、');
        return label+'がそれぞれの到着位置まで同時に'+verb+'。';
      }
      const goal=to.cast[id],start=from.cast[id];
      const way=typeof row.args[2].to==='string'?row.args[2].to+' ':'';
      change('足元の位置',xy(start),way+xy(goal));
      change('立ち姿',start.k+' ／ '+direction[ScenarioMotion.facing(start)],goal.k+' ／ '+direction[ScenarioMotion.facing(goal)]);
      const path=bend?'途中で'+Math.abs(bend)+' px '+(bend>0?'手前':'奥')+'を通ります。':'';
      return name(id)+'が'+xy(goal)+'まで'+verb+'。'+path+'停止してから次の命令に進みます。';
    };
    const intro={
      field:()=>step.q.map+' の探索中の台詞を表示します。',
      move:()=>step.ms+' ミリ秒で指定した足元の座標へ移動します。',
      screen:()=>step.film?'映像を送って時刻を選びます。':'画面の効果を再生します。',
      task:()=>step.task+' の課題を開始します。選択肢を決定すると、課題の進行に応じて次へ進みます。',
      record:()=>row.args[0]+' をこの試演の進行に記録します。',
      label:()=>row.args[0]+' へジャンプしたときの再開位置です。',
      jump:()=> (step.when?'条件 '+step.when+' が成立すると、':'')+step.to+' へ移動します。',
      cut:()=>step.place+'に場面を切り替えます。',
      enter:()=>name(row.args[1])+'を指定位置に配置します。画面外から歩かせるときは次の walk か run で動かします。',
      walk:route,run:route,stepBack:route,
      emote:()=>name(step.emotion.id)+'の吹き出しに「'+moods[step.emotion.kind]+'」を'+step.emotion.ms+' ミリ秒表示します。台詞の送り方は変わりません。',
      strike:()=>name(step.action.id)+'が'+name(step.action.target)+'に踏み込み、攻撃後に元の位置へ戻ります。HPと所持品は変わりません。',
      slide:()=>name(row.args[1])+'だけを指定した位置まで動かします。',
      act:()=>step.actions?'指定した'+step.actions.length+'人が反動で同時に後ろに下がります。':
        name(row.args[1])+'が'+({brace:'身構えます。',lunge:'踏み込んで攻撃します。',recoil:'反動で後ろに下がります。'})[step.action.op],
      pose:()=>name(row.args[1])+'の足元を固定して絵を替えます。',
      face:()=>name(row.args[1])+'を'+direction[row.args[2]]+'に向けます。足元は動きません。',
      pause:()=>step.ms+' ミリ秒、立ち位置とカメラを保ちます。待機中の人物は、それぞれの周期で動き続けます。',
      stage:()=>step.fx?.[0]==='flash'?'閃光に合わせて人物の絵と配置を切り替えます。':'一つの命令で指定した絵と配置を更新します。',
      exit:()=>name(row.args[1])+'の配置を解除します。画面の外へ歩く動作は直前の walk か run で指定します。',
      camera:()=>'人物の位置を保ち、カメラの中心と倍率を切り替えます。',
      say:()=>line+'の台詞を表示し、決定を待ちます。',
      voice:()=>step.who?'人物を配置せずに「'+step.who+'」の声を出せます。':'話者名を伏せ、画面外の声だけを聞かせます。',
      offer:()=>name(giver)+'が'+name(recipient)+'に'+obj+'を差し出します。持ち主はまだ'+name(giver)+'です。',
      receive:()=>name(recipient)+'が'+name(giver)+'から'+obj+'を受け取ります。ここで持ち主が変わります。',
      give:()=>name(giver)+'から'+name(recipient)+'へ、一動作で'+obj+'を渡します。',
      put:()=>name(step.owner)+'が'+obj+'を手放し、指定した場所に置きます。',
      open:()=>name(step.owner)+'が'+obj+'を開け、中身を取り出します。',
      choice:()=>'ボタンを押すまで進行を止めます。下の変化は決定後の状態です。',
      visit:()=>'ここでフィールド操作に戻ります。',
      battle:()=>'現在の編成と装備で通常戦闘を開始します。勝利後は入力欄の次の行に進みます。',
      shot:()=>'直前の '+step.cue+' を '+Math.round(photo.progress*100)+'% の時点で想定図にします。ゲームの進行は変わりません。'
    };
    let description=intro[op]();
    if(op==='act')for(const a of step.actions||[step.action]){
      change(name(a.id)+'の動作',from.cast[a.id].guarding?'戦闘待機':'待機',combatLabels[a.op]);
    }
    if(op==='jump')change('分岐',step.when||'常に',row.target?'移動先 '+step.to:'次の行');
    if(op==='label')change('ラベル','—',step.label);
    if(op==='field')change('探索マップ',from?.place||'—',step.q.map);
    if(op==='task')change('課題',step.task,beat.step.body||'開始');
    if(step.posture){
      const {id,kind}=step.posture;
      description=name(id)+'の動作「'+ActorPoses.labels[kind]+'」を再生します。';
      change('時間','開始',(step.ms??ActorPoses.duration[kind])+' ms');
    }
    if(step.gesture){
      const {slot,id,kind,hold,from}=step.gesture;
      const target=ScenarioMotion.gestures[kind].label;
      const detail={
        idle:'待機スプライトを一巡させます。',crouch:'両足をつけて腰を落とし、両手を膝に置きます。',
        inspectGround:'腰を落とし、足元を見て、地面に指先をつけます。',
        takeOut:(slot===0?'腰袋からスマホ':'手元に小物')+'を取り出します。所持品は変わりません。',
        angry:'拳を握り、前に身を乗り出して怒ります。',
        scared:'肩をすくめて身を引き、両手を胸元に寄せます。',
        handsUp:'手のひらを見せ、両手を頭の上まで上げます。'
      };
      description=name(id)+'が'+detail[kind]+(kind==='idle'?'':hold?'次の指示までその姿勢を保ちます。':'最後に立ち姿に戻ります。');
      change('姿勢',ScenarioMotion.gestures[from].label,target+(hold?'':' → 待機'));
      change('時間','開始',step.ms+' ms');
    }
    if(op==='say'&&step.reaction&&!step.posture){
      const kind=step.reaction.kind;
      const action=kind==='startled'?'驚いてのけぞる':ScenarioMotion.gestures[kind].label;
      description+=' 台詞と一緒に「'+action+'」を再生します。';
      change('演技',action,'立ち姿に戻る');
    }
    if(op==='emote')change(name(step.emotion.id)+'の反応','なし',moods[step.emotion.kind]);
    if(op==='strike'){
      const clip=AttackData[step.action.slot?step.action.slot-1:31];
      change('動作',clip.move,'接触 '+Math.round(step.ms*clip.contact/120)+' ms');
    }
    if(photo){
      change('想定図','指定なし',photo.title);
      return {description,rows};
    }
    if(step.visit){
      change('行き先',from?.place,step.visit);
      return {description,rows};
    }
    if(step.actor){
      change('話者欄',before?.step.who||'空欄',step.who||'空欄');
      if(op==='voice')change('声の主',step.actor,'声のみ');
    }
    for(const [id,value] of Object.entries(world.names)){
      if(prior.names[id]&&prior.names[id]!==value){
        change('次の発話から',prior.names[id],value);
        description+=' 以後の呼び名は「'+value+'」です。';
      }
    }
    const holder=v=>v.inside?name(v.inside)+'の中':v.placed?'設置 ('+v.placed.join(', ')+')':
      name(v.owner)+(v.offered?'（'+name(v.offered)+'に提示）':'')+(v.open?'（開封）':'');
    for(const [id,v] of Object.entries(world.items)){
      const old=prior.items[id];
      if(old&&holder(old)!==holder(v))change(name(id),holder(old),holder(v));
    }
    if(op==='open'&&row.args[5]?.afterExit)description+=' '+name(row.args[5].afterExit)+'の退場が開封条件です。';
    if(step.encounter)change('対戦相手','',step.encounter.foes.map(f=>f[1]).join('・'));
    for(const [id,value] of Object.entries(afterFlags)){
      if(id!=='lastLife'&&flags[id]!==value)change(id,flags[id]??'未設定',value);
    }
    if(step.map)change('場所',from?.place||'開始前',to.place);
    if(!from||from.cam.join()!==to.cam.join())change('カメラ',from?.cam.join(', ')||'未設定',to.cam.join(', '));
    const old=from?.cast||{};
    for(const id of new Set([...Object.keys(to.cast),...Object.keys(old)])){
      const a=old[id],b=to.cast[id];
      if(step.action?.steps&&!step.actions&&step.action.id===id)continue;
      if(pose(a)!==pose(b))change(name(id),pose(a),pose(b));
    }
    if(step.sound)change('効果音','—',step.sound);
    if(step.music)change('曲',from?.music||'—',to.music);
    if(!rows.length)change('配置','現在の位置','変化なし');
    return {description,rows};
  }
  // The manuscript provides usage counts only.
  // The manuscript stays mounted behind the list and is never overwritten.
  function commandList(pane,host,viewer,person,calls,copy,reduced,choose){
    pane.innerHTML=`
      <div class="api-heading">
        <h2>API 一覧 <small id="api-total"></small></h2>
        <input type="search" id="api-find" aria-label="命令を検索" placeholder="命令名・動作で検索">
        <button id="api-unused" aria-pressed="false">未使用</button>
      </div>
      <div id="api-list" aria-label="命令を選んで実行"></div>
      <div id="api-split" class="se-divider" role="separator" aria-label="一覧と入力欄の高さ" aria-orientation="horizontal" tabindex="0"></div>
      <div class="api-console">
        <div class="api-line"><select id="si-op" aria-label="API 命令を選ぶ"></select><select hidden id="api-actor" aria-label="動作する人物"></select><select hidden id="api-variant" aria-label="動作の種類"></select><span id="api-usage"></span></div>
        <label id="api-params" for="api-input"></label>
        <textarea id="api-input" rows="3" spellcheck="false" autocapitalize="off" aria-label="実行する命令と引数"></textarea>
        <div class="api-line">
          <button id="api-run" title="Ctrl / ⌘ + Enter">▶ 実行</button>
          <button id="api-copy" title="入力欄の全文をコピー">コピー</button>
          <button id="api-reset">初期値に戻す</button>
          <span id="api-message" role="status"></span>
        </div>
      </div>`;
    const get=id=>pane.querySelector('#api-'+id),input=get('input'),items=get('list');
    const variant=get('variant'),actor=get('actor');
    const roles=[['hero','悠介'],['heroine',residents[person-1].name],['child','麦','child']];
    const walkers=roles.concat(extras.map((name,i)=>['extra'+i,name,ScenarioMotion.supporting[i]]));
    const cast=walkers.concat(enemies.map((name,i)=>['enemy'+i,name,enemyRigs[i]]));
    const actorsFor=key=>key==='emotion'?roles:cast;
    const variants={
      face:[2,{left:'左',right:'右',up:'奥',down:'手前'}],
      act:[2,combatLabels],
      pose:[2,{...Object.fromEntries(Object.entries(ScenarioMotion.gestures).map(([k,v])=>[k,v.label])),...ActorPoses.labels}]
    };
    const msg=get('message'),buttons=new Map(),counts=new Map(),groups=new Map();
    let active,preset,stopTrial,action;
    const trial=document.createElement('div');
    trial.className='api-trial';trial.hidden=true;
    trial.innerHTML='<button>← 入力欄に戻る</button><div class="api-frame"></div><p role="status"></p>';
    host.append(trial);
    function back(){
      stopTrial?.();stopTrial=null;trial.hidden=true;viewer.hidden=false;
    }
    trial.querySelector('button').onclick=back;
    function start(scene){
      const status=trial.querySelector('p');
      const session={text:window.ON_SCENARIO,trial:{person,ch:0,pos:0,api:scene}};
      viewer.hidden=true;trial.hidden=false;
      status.textContent='本編を準備しています…';
      stopTrial=ScenarioTrial.mount(trial.querySelector('.api-frame'),session,({kind})=>{
        status.textContent=kind==='battle'?'通常戦闘　A S D F でコマンド選択　／　勝利後は A で続行':
          kind==='done'?'入力の最後まで実行しました。':'矢印で選択　／　A またはクリックで決定';
      },back,text=>{status.textContent=text});
    }
    const unused=get('unused'),find=get('find');
    for(const {op} of calls||[])counts.set(op,(counts.get(op)||0)+1);
    unused.disabled=!calls;
    const commands=document.createElement('div');
    commands.className='api-commands';
    let heroAvailable=false;
    function search(reset=true){
      const q=find.value.trim().toLowerCase(),onlyUnused=unused.getAttribute('aria-pressed')==='true';
      let n=0;
      for(const [key,b] of buttons){
        const alias=key==='emote'?'感情の吹き出し ふきだし 吹き出し':'';
        const match=(b.textContent+' '+alias).toLowerCase().includes(q);
        const unavailable=onlyUnused&&(!b.dataset.op||counts.has(key));
        const group=groups.get(key);
        if(group){
          const allowed=actionKinds(key,heroAvailable?'hero':'heroine');
          for(const btn of group.querySelectorAll('[data-kind]')){
            const kind=btn.dataset.kind;
            btn.hidden=unavailable||!allowed[kind]||!(match||btn.textContent.includes(q)||allowed[kind].includes(q)||kind.toLowerCase().includes(q));
          }
          for(const row of group.querySelectorAll('.api-row'))row.hidden=!row.querySelector('button:not([hidden])');
          b.hidden=group.hidden=!group.querySelector('[data-kind]:not([hidden])');
        }else b.hidden=unavailable||!match;
        if(!b.hidden)n++;
      }
      commands.hidden=!commands.querySelector('button:not([hidden])');
      get('total').textContent=q||onlyUnused?n+' 件':'全 '+Scenario.commands.length+' 命令';
      items.classList.toggle('empty',!n);
      if(reset)items.scrollTop=0;
    }
    find.oninput=()=>search();
    unused.onclick=()=>{
      unused.setAttribute('aria-pressed',String(unused.getAttribute('aria-pressed')!=='true'));
      search();
    };
    // Keep every action directly accessible. A group button repeats the
    // selected input. A specific button chooses the corresponding real calls.
    function playAction(key,kind){
      if(active===key&&!kind)return run();
      const id=action?.id||(!actor.hidden&&actor.value);
      pick(key,true,kind,actorsFor(key).some(role=>role[0]===id)?id:undefined);
    }
    function makeGroup(key,header){
      const group=document.createElement('div');
      group.className='api-group';
      group.setAttribute('role','group');group.setAttribute('aria-label',quick[key]);
      group.append(header);
      const rows=document.createElement('div');
      rows.className='api-options';
      group.append(rows);
      function addRow(entries,label){
        const row=document.createElement('div');
        row.className='api-row';
        if(label){
          const caption=document.createElement('span');
          caption.textContent=label;row.append(caption);
        }
        for(const [kind,name] of entries){
          const btn=document.createElement('button');
          btn.dataset.effect=key;btn.dataset.kind=kind;
          btn.textContent=kind==='say.startled'?'驚く':name.replace(/^台詞中・/,'');
          if(kind==='say.startled')btn.title=name;
          btn.setAttribute('aria-label',name);
          btn.setAttribute('aria-pressed','false');
          btn.onclick=()=>playAction(key,kind);
          row.append(btn);
        }
        rows.append(row);
      }
      const kinds=Object.entries(actionKinds(key,'hero'));
      if(key==='emotion'){
        addRow(kinds.filter(([k])=>!k.startsWith('say.')),'単独');
        addRow(kinds.filter(([k])=>k.startsWith('say.')),'台詞中');
      }else addRow(kinds);
      groups.set(key,group);
      items.append(group);
    }
    const order='emote cut stage camera face enter exit walk run stepBack act pose strike say voice pause move offer receive give open put slide screen shot field visit choice task battle label jump record'.split(' ');
    const ops=[...Scenario.commands].sort((a,b)=>order.indexOf(a)-order.indexOf(b));
    for(const key of ['idle','emotion',...ops]){
      const b=document.createElement('button');
      const title=document.createElement('span');
      title.textContent=quick[key]||labels[key];
      b.append(title);
      if(labels[key]){
        b.dataset.op=key;
        const id=document.createElement('code');
        id.textContent='s.'+key;b.append(id);
        b.setAttribute('aria-label',title.textContent+' s.'+key);
      }
      if(quick[key]){
        b.dataset.action=key;
        b.onclick=()=>playAction(key);
        makeGroup(key,b);
      }else{
        b.onclick=()=>key===active&&input.value!==preset?run():pick(key);
        commands.append(b);
      }
      buttons.set(key,b);
    }
    items.append(commands);
    search();
    function message(text,error=false){
      msg.textContent=text;msg.classList.toggle('error',error);
    }
    function updateKinds(){
      const hero=!actor.hidden&&actor.value==='hero';
      if(heroAvailable!==hero){heroAvailable=hero;search(false)}
    }
    function show(r,args){
      const selected=action&&input.value===preset&&r.op===action.op;
      items.querySelector('[data-kind][aria-pressed=true]')?.setAttribute('aria-pressed','false');
      for(const [key,b] of buttons)b.setAttribute('aria-pressed',String(key===(selected?active:r.op)));
      pane.querySelector('#si-op').value=r.op;
      get('usage').textContent=!calls?'':counts.has(r.op)?'台本で '+counts.get(r.op)+' 件使用':'この台本では未使用';
      get('params').textContent=args;
      if(selected){
        variant.hidden=true;
        actor.hidden=false;
        actor.replaceChildren(...actorsFor(active).map(([id,name])=>new Option(name,id)));
        actor.value=action.id;
        actor.onchange=()=>pick(active,true,action.kind,actor.value);
        const btn=groups.get(active).querySelector('[data-kind="'+action.kind+'"]');
        btn.setAttribute('aria-pressed','true');
        return updateKinds();
      }
      const options=variants[r.op];
      // Preset controls rewrite the field only while it is unmodified.
      variant.hidden=!options||input.value!==preset||r.op!==active;
      const travel=['walk','run'].includes(r.op);
      actor.hidden=input.value!==preset||r.op!==active||(!travel&&!['act','pose'].includes(r.op));
      if(!actor.hidden){
        const names=r.op==='act'?roles.slice(0,2):travel?walkers:roles;
        actor.replaceChildren(...names.map(([id,name])=>new Option(name,id)));
        actor.value=r.args[1];
        actor.onchange=()=>pick(r.op,true,undefined,actor.value);
      }
      if(!variant.hidden){
        const [index,values]=options;
        variant.replaceChildren(...Object.entries(values).map(([key,title])=>new Option(title,key)));
        variant.value=r.args[index];
        actor.onchange=variant.onchange=()=>pick(r.op,true,variant.value,actor.hidden?undefined:actor.value);
      }
      updateKinds();
    }
    function clear(){
      back();
      choose([]);
      variant.hidden=actor.hidden=true;
    }
    function run(interact=true){
      clear();
      const text=input.value;
      if(!text.trim())return message('実行する命令を入力してください。',true);
      try{
        const spec={person,chapter:1,mode:'cues',stage:'api',title:'API'};
        const {scene,calls:parsed}=ScenarioDraft.parse(text,spec,GameStory.settings,Scenario.fragment);
        if(!scene.scripted)throw Error('API 欄では mode を "cues" にしてください。');
        const rows=trace(scene,0,reduced);
        for(const [i,r] of rows.entries()){
          r.raw=text.slice(parsed[i].from,parsed[i].end);
          r.line=text.slice(0,parsed[i].from).split('\n').length;
        }
        const interactive=scene.steps.some(s=>s.encounter||s.task||s.options);
        if(interact&&interactive)start(scene);
        choose(rows,interact&&!interactive);
        message('実行しました');
      }catch(e){
        clear();
        const line=e.at==null?'':text.slice(0,e.at).split('\n').length+' 行目　';
        message(line+e.message,true);
      }
    }
    function pick(op,interact=true,kind,id){
      active=op;
      action=null;
      if(quick[op]){
        id??='heroine';
        const types=actionKinds(op,id);
        if(!Object.hasOwn(types,kind))kind=op==='emote'?'question':Object.keys(types)[0];
        action={id,kind,op:op==='idle'?'pause':op==='emote'?'emote':kind.startsWith('say.')?'say':'pose'};
        preset=actionText(person,op,kind,actorsFor(op).find(role=>role[0]===id));
      }else preset=fillText(person,op,kind,id);
      input.value=preset;
      run(interact);
      input.scrollLeft=0;
      // Keep the selected call in view even when a long speaker declaration
      // or a narrow pane wraps the lines above it.
      input.scrollTop=action?input.scrollHeight:0;
    }
    get('run').onclick=()=>run();
    get('reset').onclick=()=>pick(active,false);
    get('copy').onclick=async()=>message(await copy(input.value)?'コピーしました':'テキストを選択してコピーしてください');
    input.oninput=()=>{
      clear();
      items.querySelector('[data-kind][aria-pressed=true]')?.setAttribute('aria-pressed','false');
      message('編集中');
    };
    input.onkeydown=e=>{
      if(!e.isComposing&&e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();run()}
    };
    return {show,run,pick,destroy(){back();trial.remove();pane.replaceChildren()}};
  }
  // A trial occupies the editor's left pane. The current document stays mounted.
  function open(scene,cue,onClose){
    const ch=(Scenario.definition(scene).chapter||1)-1;
    ScenarioEditor.open(scene,cue,onClose,{ch,cue});
  }
  function mount(host,ch,cue,{close,copy,person=2,operation,cataloguePane,calls,divider}){
    const dlg=document.createElement('section');
    dlg.id='scenarioApi';
    dlg.setAttribute('open','');
    dlg.setAttribute('aria-label','API プレビュー');
    dlg.innerHTML=`
      <div class="si-bar">
        <div class="si-filter">
          <select id="si-cue" aria-label="入力欄の命令"></select>
          <div class="si-steps">
            <button id="si-prev" aria-label="前の命令">‹</button>
            <output id="si-count"></output>
            <button id="si-next" aria-label="次の命令">›</button>
          </div>
        </div>
        <button id="si-switch" aria-pressed="false" disabled>全員の待機・移動</button>
      </div>
      <div id="si-loading" role="status">場面を準備しています…</div>
      <section id="si-group" hidden>
        <div class="si-controls si-roster">
          <select id="si-costume" aria-label="六人の会話または確認する人物を選ぶ" style="flex:1">
            <option value="">六人の会話・演技</option>
          </select>
          <button id="si-gait" aria-pressed="false">歩行・走行</button>
          <button id="si-posture" aria-pressed="false">倒れる・眠る・お辞儀</button>
          <button id="si-rear" aria-pressed="false" hidden>後ろ向き</button>
          <button id="si-back-cast" aria-label="前の人物">‹</button>
          <button id="si-next-cast" aria-label="次の人物">›</button>
        </div>
        <canvas id="si-ensemble" width="960" height="456" aria-label="広場の落とし物　六人の待機と演技"></canvas>
        <div id="si-caption"><b id="si-speaker"></b><span id="si-words"></span></div>
        <div class="si-controls">
          <button id="si-toggle">再生</button>
          <input id="si-seek" type="range" min="0" value="0" aria-label="場面の再生位置">
          <output id="si-elapsed"></output>
          <button id="si-skip">次へ</button>
        </div>
        <form id="si-timing" class="si-controls">
          <label>コマ数 <input id="si-frames" type="number" min="1" max="64" required></label>
          <label>総時間 <input id="si-ms" type="number" min="100" max="60000" required> ms</label>
          <label><input id="si-individual" type="checkbox"> 待機の個人差</label>
          <button type="submit">反映</button>
          <button type="button" id="si-defaults">初期値</button>
          <output id="si-frame-time" aria-live="polite"></output>
        </form>
        <div id="si-cycles"></div>
        <p id="si-meter-note">バーは待機アニメの進み具合、秒数は一周の長さです。「次へ」で台詞を送っても待機は続きます。</p>
      </section>
      <div id="si-body" hidden>
        <div class="si-viewer">
          <div class="si-film">
            <canvas id="si-screen" width="960" height="600" aria-label="選択中の命令を本編の絵で再生"></canvas>
            <div class="si-info">
              <div id="si-origin"></div>
              <p id="si-summary" aria-live="polite"></p>
            </div>
          </div>
          <div class="si-controls">
              <button id="si-before">実行前</button>
              <button id="si-play">再生</button>
              <input id="si-time" aria-label="動作の進行率" type="range" min="0" max="1000">
              <button id="si-after">実行後</button>
            </div>
            <div class="si-meta"><span id="si-state"></span><span id="si-duration"></span></div>
        </div>
        <div id="si-motion">
              <div class="si-tools">
                <button id="si-backframe" aria-label="1コマ戻す">−1コマ</button>
                <button id="si-forwardframe" aria-label="1コマ進む">＋1コマ</button>
                <select id="si-rate" aria-label="再生速度"><option value="1">等速</option><option value="0.5">½ 倍速</option><option value="0.25">¼ 倍速</option></select>
                <button id="si-loop" aria-pressed="false">反復</button>
              </div>
              <output id="si-phase"></output>
            </div>
        <div class="si-work" tabindex="0" aria-label="実行内容と引数">
          <div class="si-detail">
            <h2><code id="si-method"></code><span id="si-label"></span></h2>
            <div id="si-args"></div>
            <pre id="si-code"></pre>
            <div id="si-diff"></div>
          </div>
        </div>
      </div>`;
    const $=id=>(id==='op'?cataloguePane:dlg).querySelector('#si-'+id);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let list=[],index=0,raf=0,progress=0,stageMs=0;
    let menu;
    const row=()=>list[index];
    const stamp=()=>row().photo?.progress??1;
    const interactive=step=>!!(step?.encounter||step?.options||step?.task);
    function stop(){
      cancelAnimationFrame(raf);raf=0;
      $('play').textContent=interactive(row()?.step)?'本編操作':'再生';
    }
    let reel;
    const meters=[];
    let position=0,running=false,last=null,loopId=0;
    function loadGroup(){
      if(reel)return;
      reel=ensemble();
      $('seek').max=reel.duration-1;
      for(const [id,name] of Object.entries(reel.actors)){
        const item=document.createElement('div'),label=document.createElement('span');
        const meter=document.createElement('i'),period=document.createElement('small');
        label.textContent=name;
        period.textContent=(ScenarioMotion.idleProfile(id).period/1000).toFixed(2)+'秒';
        item.append(label,meter,period);
        $('cycles').append(item);meters.push({id,meter,item});
      }
    }
    const comparisonMs=()=>10*SpriteCycles.durationMs;
    function syncTiming(){
      $('frames').value=SpriteCycles.frameCount;
      $('ms').value=SpriteCycles.durationMs;
      $('individual').checked=SpriteCycles.settings.individual;
      $('frame-time').textContent='1コマ '+Number(SpriteCycles.frameMs.toFixed(2))+' ms';
    }
    function updateTiming(settings){
      SpriteCycles.configure(settings);
      syncTiming();
      for(const {id,item} of meters)item.lastChild.textContent=(ScenarioMotion.idleProfile(id).period/1000).toFixed(2)+'秒';
      choose(0);
    }
    syncTiming();
    $('timing').onsubmit=e=>{
      e.preventDefault();
      updateTiming({frameCount:$('frames').valueAsNumber,durationMs:$('ms').valueAsNumber,individual:$('individual').checked});
    };
    $('defaults').onclick=()=>updateTiming(SpriteCycles.defaults);
    const picker=$('costume');
    const roster=['悠介',...AttackData.slice(0,30).map(a=>a.actor),'麦',...extras,...enemies];
    roster.forEach((name,i)=>picker.add(new Option(String(i+1).padStart(3,'0')+'　'+name,String(i))));
    let compare=false,rear=false,posture=false;
    $('posture').onclick=()=>{
      posture=!posture;compare=rear=false;
      if(posture&&!picker.value)picker.value='0';
      stageMs=0;choose(0);
    };
    $('gait').onclick=()=>{
      compare=!compare;posture=false;
      if(compare&&!picker.value)picker.value='0';
      choose(0);
    };
    $('rear').onclick=()=>{rear=!rear;choose(0)};
    function choose(delta){
      loadGroup();
      const n=picker.options.length;
      picker.selectedIndex=(picker.selectedIndex+delta+n)%n;
      const single=picker.value!=='';
      if(!single)compare=rear=posture=false;
      $('posture').setAttribute('aria-pressed',String(posture));
      $('posture').textContent=posture?'通常・戦闘待機':'倒れる・眠る・お辞儀';
      $('gait').textContent=compare?'通常・戦闘待機':'歩行・走行';
      $('gait').setAttribute('aria-pressed',String(compare));
      $('rear').hidden=!single||posture;
      $('rear').textContent=rear?'正面向き':'後ろ向き';
      $('rear').setAttribute('aria-pressed',String(rear));
      $('seek').max=(compare||posture?comparisonMs():reel.duration)-1;
      for(const key of ['cycles','skip','meter-note'])$(key).hidden=single;
      paintGroup();
    }
    picker.onchange=()=>choose(0);
    $('back-cast').onclick=()=>choose(-1);
    $('next-cast').onclick=()=>choose(1);
    function paintGroup(){
      const {beat,time,p}=ensembleAt(reel,position);
      const {step}=beat;
      const canvas=$('ensemble'),ctx=canvas.getContext('2d');
      $('seek').value=position;
      $('elapsed').textContent=(position/1000).toFixed(1)+' / '+(reel.duration/1000).toFixed(1)+' 秒';
      if(picker.value!==''){
        const i=Number(picker.value),profile=ScenarioMotion.idleProfile('sample'+i);
        if(compare||posture){
          $('seek').value=stageMs%comparisonMs();
          $('elapsed').textContent=((stageMs%comparisonMs())/1000).toFixed(1)+' / '+(comparisonMs()/1000).toFixed(1)+' 秒';
          $('speaker').textContent=roster[i];
          if(posture){
            $('words').textContent='一時停止してバーを動かすと、倒れ込む途中や起き上がる動作を確認できます。';
            AkaneArt.comparePoses(ctx,i,stageMs);
            return;
          }
          $('words').textContent='左で待機から歩行、走行へ切り替わります。右の二つは各'+SpriteCycles.frameCount+'コマの連続再生です。';
          AkaneArt.compareGait(ctx,i,stageMs,rear);
          return;
        }
        AkaneArt.compareIdle(ctx,i,stageMs,rear);
        $('speaker').textContent=roster[i];
        $('words').textContent='通常 '+(profile.period/1000).toFixed(2)+'秒　／　戦闘 '+(profile.fightPeriod/1000).toFixed(2)+'秒';
        return;
      }
      ScenarioPlayer.draw(ctx,beat,p,time,0,stageMs);
      const line=ScenarioPlayer.dialogue(step,Commands.heroName());
      $('speaker').textContent=line?.who||'';
      $('words').textContent=line?.body||'';
      for(const {id,meter,item} of meters){
        const idle=ScenarioMotion.idleAt(id,stageMs);
        meter.style.transform='scaleX('+(idle?.phase??0)+')';
        item.classList.toggle('speaking',id===step.actor||id===step.gesture?.id);
      }
    }
    function advanceGroup(t){
      const dt=last===null||document.hidden?0:Math.min(100,Math.max(0,t-last));
      last=t;
      stageMs+=dt;
      position=(position+dt)%reel.duration;
      if(!document.hidden)paintGroup();
      loopId=requestAnimationFrame(advanceGroup);
    }
    function runGroup(on){
      running=on;
      $('toggle').textContent=on?'一時停止':'再生';
      cancelAnimationFrame(loopId);
      last=null;
      if(on)loopId=requestAnimationFrame(advanceGroup);
    }
    function switchGroup(show){
      stop();
      $('body').hidden=show;
      $('group').hidden=!show;
      $('switch').textContent=show?'プレビューに戻る':'全員の待機・移動';
      $('switch').setAttribute('aria-pressed',String(show));
      dlg.querySelector('.si-filter').hidden=show;
      dlg.scrollTop=0;
      if(show){loadGroup();paintGroup()}
      runGroup(show&&!reduced);
    }
    $('switch').onclick=()=>switchGroup($('group').hidden);
    $('toggle').onclick=()=>runGroup(!running);
    $('skip').onclick=()=>{
      // A manual line advance changes only the scripted track.
      const cut=reel.cuts.find(c=>position<c.end);
      position=cut.end%reel.duration;
      paintGroup();
    };
    $('seek').oninput=()=>{
      runGroup(false);
      position=stageMs=Number($('seek').value);
      paintGroup();
    };
    function render(beat,p,label){
      const screen=$('screen');
      const caption=beat&&(beat.step.options||ScenarioPlayer.dialogue(beat.step,Commands.heroName()));
      dlg.querySelector('.si-info').hidden=!!caption;
      const height=caption?600:456;
      if(screen.height!==height)screen.height=height;
      if(beat)paint(screen,beat,p,row().photo?undefined:stageMs);
      else{
        const g=screen.getContext('2d');
        g.fillStyle='#101324';g.fillRect(0,0,960,600);
      }
      $('state').textContent=label;
    }
    function scrub(n){
      progress=n;
      const r=row();
      $('time').value=Math.round(n*1000);
      render(r.beat||r.before,n,r.photo?'想定図 · '+r.photo.title:
        r.step.visit?'操作をフィールドに戻す':
        r.step.record?r.step.record+'　'+(r.flags[r.step.record]??'未設定')+' → '+(r.afterFlags[r.step.record]??'記録済み'):
        r.step.label?'分岐先　'+r.step.label:
        r.step.to?(ScenarioPlayer.test(r.step.when,r.flags)?r.step.to+' へ移動':'条件不成立・次の行へ'):
        r.step.encounter?'通常戦闘の開始位置':r.beat.step.motion.duration?'動作　'+Math.round(n*100)+'%':'命令の表示');
      const action=r.step.action;
      if(r.step.emotion){
        const {kind,id}=r.step.emotion;
        const phase=reduced?'静止':n===0?'表示前':n<.13?'出現':n===1?'終了':n>.88?'消える': '表示中';
        $('phase').textContent=r.step.world.names[id]+'　'+moods[kind]+'　'+phase;
      }else if(r.step.gesture||r.step.reaction?.clip){
        const clip=r.step.gesture||r.step.reaction.clip;
        const i=ScenarioMotion.gestureIndex(clip,reduced?1:n);
        const cel=ScenarioMotion.gestureCel(clip,reduced?1:n);
        const part=cel>=24?'待機':
          Object.values(ScenarioMotion.gestures).find(g=>g.row===Math.floor(cel/4)).label;
        $('phase').textContent=players[clip.slot]+'　'+part+'　'+(i+1)+' / '+SpriteCycles.frameCount+' コマ';
      }else if(action?.steps){
        const id=action.id;
        const at=EpisodeStage.sample(r.beat.step.motion,id,n,r.beat.prev.cast[id],r.beat.frame.cast[id],reduced);
        const g=at.gait;
        let detail='';
        const cel=ScenarioGait.exposure(g);
        if(cel){
          if(cel.col===8)detail='直立';
          else detail=(g.op==='stepBack'?'一歩下がる':g.running?'走行':'歩行')+'　'+
            ((cel.index??SpriteCycles.index(n))+1)+' / '+SpriteCycles.frameCount+' コマ';
        }
        const foot=g?.drawing||at;
        const phase=g?Math.min(action.steps,1+Math.floor(g.n))+' / '+action.steps+' 歩　'+detail:at.p===0?'開始前':'停止';
        $('phase').textContent=phase+'　足元 ('+Math.round(foot.x)+', '+Math.round(foot.y)+')';
      }else if(r.op==='act'){
        const {index,count}=ScenarioMotion.combatFrame(action.op,reduced?1:n);
        $('phase').textContent=actorName(r,action.id)+'　'+combatLabels[action.op]+'　'+(index+1)+' / '+count+' コマ';
      }else if(r.op==='strike'){
        const {slot,id,target}=action;
        const cast=r.beat.frame.cast;
        const hit=ScenarioMotion.strike(slot,cast[id],cast[target],n);
        const label=n===0?'構え':n===1?'停止':n<hit.gate?'踏み込み':hit.impact>.01?'命中':'戻り';
        $('phase').textContent=label+'　'+(SpriteCycles.index(n)+1)+' / '+SpriteCycles.frameCount+' コマ';
      }else $('phase').textContent='';
      if(r.beat?.step.motion.duration)$('duration').textContent=Math.round(n*r.beat.step.motion.duration)+' / '+Math.round(r.beat.step.motion.duration)+' ms';
    }
    function play(sequence=false){
      if(raf)return stop();
      const r=row(),ms=r?.beat?.step.motion.duration;
      if(!r)return;
      if(interactive(r.step))return menu.run();
      if(!ms)return;
      if(progress>=1)progress=0;
      // An instantaneous change such as removing a track has no in-between
      // drawing. Show its real prior frame first, explicitly labelled.
      const instant=['enter','exit','stage','open'].includes(r.op)||['down','sleep'].includes(r.step.posture?.kind);
      const compare=instant&&r.before&&!r.step.action&&!r.step.fx;
      const lead=compare?460:0;
      const span=ms/Number($('rate').value);
      let previous=performance.now(),start=previous-span*progress+(progress===0?lead:0);
      $('play').textContent='停止';
      if(lead&&progress===0){
        $('time').value=0;$('duration').textContent='';
        render(r.before,1,'実行前');
      }else scrub(progress);
      const tick=t=>{
        if(!document.hidden)stageMs+=Math.min(100,Math.max(0,t-previous));
        previous=t;
        if(t<start&&lead){
          render(r.before,1,'実行前');
          raf=requestAnimationFrame(tick);return;
        }
        scrub(Math.max(0,Math.min(1,(t-start)/span)));
        if(sequence&&progress===1&&index+1<list.length){
          let next=index+1;
          while(next+1<list.length&&list[next].pos===list[next+1].pos)next++;
          return select(next,true,true);
        }
        if(progress===1&&$('loop').getAttribute('aria-pressed')==='true'){
          if(t-start>=span+420){start=t+lead;progress=0;$('time').value=0;if(lead)$('duration').textContent=''}
          raf=requestAnimationFrame(tick);return;
        }
        if(progress<1)raf=requestAnimationFrame(tick);
        else stop();
      };
      raf=requestAnimationFrame(tick);
    }
    function select(i,animate=false,sequence=false){
      if(i<0||i>=list.length)return;
      stop();index=i;
      const r=row(),{step,op,beat}=r,ms=beat?.step.motion.duration||0;
      $('cue').selectedIndex=i;
      $('count').textContent=(i+1)+' / '+list.length;
      $('next').disabled=i===list.length-1;
      $('prev').disabled=i===0;
      $('origin').textContent=r.line+' 行目　／　'+residents[person-1].name+'　／　'+step.cue;
      $('method').textContent='s.'+op;
      $('label').textContent=labels[op];
      const keyed=step.cue===r.args[0]&&!['shot','emote'].includes(op);
      const args=op==='choice'&&Array.isArray(r.args[1])?'見出し、選択肢［表示名・分岐先・フラグ］、設定':
        (keyed?'合図名、':'')+signature[op];
      $('args').textContent=args.split('、').slice(0,r.args.length).join(' ／ ');
      highlight($('code'),r.raw);
      const {description,rows}=describe(r);
      $('summary').textContent=description;
      if(!sequence||index===list.length-1)menu.show(r,args);
      $('diff').replaceChildren();
      for(const [k,a,b] of rows){
        const line=document.createElement('div');
        for(const [tag,str] of [['b',k],['span',a],['i','→'],['strong',b]]){
          const el=document.createElement(tag);el.textContent=str;line.append(el);
        }
        $('diff').append(line);
      }
      for(const c of $('motion').querySelectorAll('button,select'))c.disabled=!ms;
      $('phase').hidden=!step.emotion&&!step.gesture&&!step.reaction?.clip&&!step.action?.steps&&op!=='act'&&op!=='strike';
      $('time').disabled=!ms;
      $('play').disabled=!ms&&!interactive(step);
      $('play').textContent=interactive(step)?'本編操作':'再生';
      $('duration').textContent=ms?'':step.encounter?'通常戦闘':step.visit?'フィールド移動':step.options?'決定待ち':'';
      $('after').textContent=r.photo?'指定時点':step.encounter?'開戦時':'実行後';
      if(animate&&ms&&!r.photo&&!reduced&&!interactive(step)){progress=0;play(sequence)}
      else scrub(stamp());
    }
    function load(rows,animate){
      stop();
      if(!$('group').hidden)switchGroup(false);
      list=rows;index=0;
      $('cue').replaceChildren();
      for(const c of $('motion').querySelectorAll('button,select'))c.disabled=true;
      for(const id of ['before','after','time','play','cue','next','prev'])$(id).disabled=!list.length;
      if(!list.length){
        for(const id of ['duration','origin','code','method','label','summary','diff','phase','args','count'])$(id).replaceChildren();
        $('time').value=0;
        render(null,0,'');
        return;
      }
      for(const [i,r] of list.entries()){
        const option=new Option(r.line+' 行目　s.'+r.op+'　'+labels[r.op],i);
        option.title=r.raw;
        $('cue').add(option);
      }
      $('op').value=list.at(-1).op;
      dlg.scrollTop=dlg.querySelector('.si-work').scrollTop=0;
      // A cut establishes the initial picture. A shot or bubble shares
      // its preceding beat. Other visible motion lines play in input order.
      const first=animate&&!reduced&&list.length>2?list.findIndex((r,i)=>
        r.op!=='cut'&&!['down','sleep'].includes(r.step.posture?.kind)&&r.beat?.step.motion.duration&&r.pos!==list[i+1]?.pos):-1;
      if(first>=0&&first!==list.length-1)select(list.length-1);
      select(first>=0?first:list.length-1,animate,true);
    }
    $('cue').onchange=()=>select($('cue').selectedIndex,true);
    $('prev').onclick=()=>select(index-1,true);
    $('next').onclick=()=>select(index+1,true);
    $('time').oninput=()=>{
      stop();
      const n=Number($('time').value)/1000;
      stageMs=n*(row().beat?.step.motion.duration||0);
      scrub(n);
    };
    $('play').onclick=()=>play();
    $('rate').onchange=()=>{if(raf){stop();play()}};
    $('loop').onclick=()=>{
      const on=$('loop').getAttribute('aria-pressed')==='false';
      $('loop').setAttribute('aria-pressed',String(on));
      if(on&&!raf)play();
    };
    function frame(d){
      const ms=row()?.beat?.step.motion.duration;
      if(!ms)return;
      stop();
      const step=row().beat.step;
      const clip=step.gesture||step.reaction?.clip;
      if(clip)return scrub(ScenarioMotion.gestureFrame(clip,progress,d));
      if(step.op==='act'||step.op==='strike'||step.posture||step.reaction)return scrub(ScenarioMotion.advanceCombat(step.action?.op,progress,d));
      if(step.action?.steps){
        return scrub(ScenarioMotion.stepFrame(step.motion,step.action,progress,d));
      }
      scrub(Math.min(1,Math.max(0,progress+d*1000/(30*ms))));
    }
    $('backframe').onclick=()=>frame(-1);
    $('forwardframe').onclick=()=>frame(1);
    $('before').onclick=()=>{
      stop();progress=0;$('time').value=0;
      const r=row();
      if((r.photo||r.op==='emote')&&r.beat.step.motion.duration){scrub(0);return}
      $('duration').textContent='';
      if(!$('phase').hidden)$('phase').textContent='開始前';
      render(r.before,1,r.before?'命令の直前':'章の開始前');
    };
    $('after').onclick=()=>{
      stop();
      const r=row();
      if(r.target)return render(r.target,1,r.op==='jump'?'移動先　'+r.step.to:'到着後の場面');
      scrub(stamp());
    };
    // A filter or a navigation button can disable itself and drop focus.
    // Keep input out of the game even while the document owns focus.
    function keydown(e){
      if(!dlg.isConnected||!dlg.contains(e.target)&&e.target!==document.body)return;
      e.stopImmediatePropagation();
      if(e.key==='Escape'){e.preventDefault();close();return}
      if(!$('group').hidden){
        if(e.target.matches?.('select'))return;
        if(picker.value!==''&&e.key.startsWith('Arrow')&&!e.target.matches?.('input')){
          e.preventDefault();choose(['ArrowUp','ArrowLeft'].includes(e.key)?-1:1);return;
        }
        if(e.key===' '&&!e.repeat&&!e.target.matches?.('input,button')){e.preventDefault();runGroup(!running)}
        if(e.key==='ArrowRight'&&!e.target.matches?.('input')){e.preventDefault();$('skip').click()}
        return;
      }
      if(!list.length||e.metaKey||e.ctrlKey||e.altKey||e.target.matches?.('input,select,button'))return;
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
        e.preventDefault();select(index+(e.key==='ArrowLeft'?-1:1));
      }else if(e.key===' '&&!$('play').disabled){
        e.preventDefault();if(!e.repeat)play();
      }
    }
    window.addEventListener('keydown',keydown,true);
    function destroy(){
      window.removeEventListener('keydown',keydown,true);
      menu?.destroy();runGroup(false);stop();dlg.remove();
    }
    host.append(dlg);
    dlg.tabIndex=-1;dlg.focus({preventScroll:true});
    Promise.all([AkaneArt.load(),document.fonts.load('23px Dot')]).then(()=>{
      if(!dlg.isConnected)return;
      menu=commandList(cataloguePane,host,dlg,person,calls,copy,reduced,load);
      divider(cataloguePane.querySelector('#api-split'));
      $('op').onchange=()=>menu.pick($('op').value,false);
      for(const op of Scenario.commands)$('op').add(new Option('s.'+op+'　'+labels[op],op));
      $('loading').hidden=true;$('body').hidden=false;
      $('switch').disabled=false;
      const mode=window.ON_INSPECT;
      const focus=cue&&calls?.find(c=>c.page===ch&&c.args[0]===cue);
      const op=operation?.key||operation||focus?.op||(mode==='emotes'?'emote':
        mode==='poses'||mode==='api'?'pose':'walk');
      menu.pick(op,!['choice','task','battle'].includes(op),operation?.kind,operation?.id);
      if(window.ON_INSPECT==='posture'){
        picker.value='0';posture=true;stageMs=0;choose(0);switchGroup(true);
      }
      if(window.ON_INSPECT==='idle')switchGroup(true);
      if(['gait','rear'].includes(window.ON_INSPECT)){
        rear=window.ON_INSPECT==='rear';
        picker.value=rear?'32':'0';compare=true;choose(0);switchGroup(true);
      }
    }).catch(err=>{
      $('loading').textContent='命令を読み込めませんでした。'+err.message;
      console.error(err);
    });
    return destroy;
  }
  return {open,mount,paint,ensemble,ensembleAt,labels};
})();
