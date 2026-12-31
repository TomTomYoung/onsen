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
  // Small isolated examples for stationary poses and a silent wait.
  function examples(){
    return Scenario.define({stage:'example',title:'練習用　ポーズと間',actors:{hero:'悠介'},rigs:{hero:'hero'}},s=>{
      s.cut('exampleStart','west','噴水広場',{hero:[430,360,170]});
      s.pose('lookAround','hero','look',480);
      s.pause('waitHere',1200);
      s.pose('takePhone','hero','takeOut',700);
    });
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
  function entrance(slot){
    const rig=ScenarioMotion.supporting[slot],actor=extras[slot];
    return Scenario.define({stage:'extra'+slot,title:'入退場　'+actor,actors:{actor},rigs:{actor:rig}},s=>{
      s.cut('ready','play','遊び場',{actor:[1080,367,-181]});
      s.walk('walkIn','actor',{to:[488,367],ms:2250});
      s.pause('wait',2200);
      s.run('runOut','actor',{to:[-126,367]});
      s.exit('off','actor',120);
    });
  }
  function basics(slot){
    const rig=leads[slot];
    return Scenario.define({stage:'poses'+slot,title:'基本動作　'+players[slot],
      actors:{actor:players[slot]},rigs:{actor:rig}},s=>{
      s.cut('ready','play','遊び場',{actor:[466,366,slot===2?165:221,rig]},[480,262,1.7]);
      s.pose('idle','actor','idle',3200);
      for(const [kind,ms] of Object.entries({crouch:1180,inspectGround:2290,takeOut:1240,
        angry:1330,scared:1350,handsUp:1520})){
        s.pose(kind,'actor',kind,ms,{hold:false});
      }
    });
  }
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
  function practice(slot){
    const actor=AttackData[slot?slot-1:31].actor;
    return Scenario.define({stage:'practice',title:'共通動作　'+actor,
      actors:{actor,foe:'戦闘員'},rigs:{actor:'w'+slot}},s=>{
      s.cut('place','play','遊び場',{actor:[682,372,170],foe:[840,360,170,'grunt']},[427,258,1.42]);
      s.face('aboutFace','actor','left',420);
      s.walk('walkOn','actor',{to:[172,372]});
      s.run('runUp','actor',{to:[172,253]});
      s.face('turnFront','actor','down',420);
      s.run('runForward','actor',{to:[172,372]});
      // The second actor starts outside the practice close-up.
      s.camera('showOpponent',[480,228,1],420);
      s.run('runAcross','actor',{to:[473,372]});
      s.stepBack('withdraw','actor',{to:[390,372]});
      s.strike('contact','actor','foe',1200);
    });
  }
  // A menu item has its own executable script, including its initial state.
  // No track, prop, caption, ownership or flag is inherited from another item.
  function combatMark(id,kind){
    const side=id==='heroine'?-1:1;
    return [480+side*({brace:0,lunge:46,recoil:-50}[kind]),362,144*side];
  }
  function catalogue(person,op,args){
    const name=residents[person-1].name;
    const names={hero:'悠介',heroine:name,guest:'係員'};
    const costumes={hero:'hero',heroine:'w'+person,guest:'worker'};
    const solo={heroine:[480,362,-144]};
    const pair={hero:[353,362,144],heroine:[607,362,-144]};
    const guest=[480,362,-126,'worker',0,'left'];
    const bag=[394,308,36],held=[566,308,36];
    const scene=(cast,write,items={},offstage=[])=>{
      const ids=[...Object.keys(cast),...offstage].filter(id=>Object.hasOwn(names,id));
      const pick=values=>Object.fromEntries(ids.map(id=>[id,values[id]]));
      const props=[...new Set([...Object.keys(items),...Object.keys(cast).filter(id=>!ids.includes(id))])];
      return Scenario.define({stage:'catalogue'+person+'.'+op,title:'全命令の用例　'+name+'　／　'+labels[op],
        actors:pick(names),rigs:pick(costumes),props,items},s=>{
        s.cut('setup.'+op,'play','遊び場',cast);
        write(s,(...defaults)=>s[op](...(args??defaults)));
      });
    };
    const simple=(cast,...defaults)=>scene(cast,(_,run)=>run(...defaults));
    switch(op){
      case 'cut':return simple({},'landing','landing','玄関前',{});
      case 'enter':return scene({},(_,run)=>run('arrive','guest',guest,400),{},['guest']);
      case 'exit':return simple({guest},'gone','guest',400);
      case 'walk':return simple({heroine:[655,362,-144]},'approach','heroine',{to:[520,362]});
      case 'run':return simple({heroine:[725,362,-144]},'runAcross','heroine',{to:[235,362]});
      case 'stepBack':return simple({heroine:[450,362,-144]},'back','heroine',{to:[510,362]});
      case 'slide':return simple({pouch:[610,365,36]},'slideBag','pouch',[350,365,36],720);
      case 'act':{
        const id=args?.[1]??'hero';
        return simple({[id]:combatMark(id,'brace')},'ready','hero','brace',combatMark('hero','brace'),640);
      }
      case 'face':{
        const dir=args?.[2]??'up',from={left:'right',right:'left',down:'up',up:'down'}[dir];
        return simple({heroine:[480,362,from==='left'?-144:144,'w'+person,0,from]},'turn','heroine',dir,360);
      }
      case 'strike':return simple({heroine:[324,362,144],guest:[636,362,-126,'worker',0,'left']},
        'contact','heroine','guest',1100);
      case 'emote':return scene(solo,(s,run)=>{
        s.say('ask','heroine','あれ？');
        run('heroine','question');
      });
      case 'pose':return scene(solo,(s,run)=>{
        const kind=args?.[2];
        if(kind==='rise'||kind==='wake')s.pose('resting','heroine',kind==='rise'?'down':'sleep');
        run('inspect','heroine','inspectGround',1200,{hold:false});
      });
      case 'stage':return scene({},(_,run)=>run('placePair',400,pair),{},['hero','heroine']);
      case 'camera':return simple({},'closer',[460,280,1.3],650);
      case 'pause':return simple(solo,'hold',1200);
      case 'say':return simple(solo,'notice','heroine','すみません。ちょっと待ってください。');
      case 'voice':return scene({},(_,run)=>run('call','guest','受付はこちらです。'),{},['guest']);
      case 'offer':return scene({...pair,pouch:bag},(s,run)=>{
        run('show','pouch','hero','heroine',450,{pouch:[476,308,36]});
        // A standalone script must resolve an offer. The viewer stops at show.
        s.receive('finishOffer','pouch','hero','heroine',520,{pouch:held});
      },{pouch:{owner:'hero'}});
      case 'receive':return scene({...pair,pouch:[476,308,36]},(_,run)=>
        run('accept','pouch','hero','heroine',520,{pouch:held}),{pouch:{owner:'hero',offered:'heroine'}});
      case 'give':return scene({...pair,envelope:[566,303,28]},(_,run)=>
        run('giveBack','envelope','heroine','hero',500,{envelope:[394,303,28]}),{envelope:{owner:'heroine'}});
      case 'put':return scene({...solo,pouch:[439,308,36]},(_,run)=>
        run('putDown','pouch','heroine',520,{pouch:[418,365,36]}),{pouch:{owner:'heroine'}});
      case 'open':return scene({...solo,pouch:[439,308,36]},(_,run)=>
        run('unpack','pouch','heroine',380,{envelope:[429,267,28]}),
        {pouch:{owner:'heroine'},envelope:{inside:'pouch'}});
      case 'visit':return scene({},(s,run)=>{
        run('return','door');
        s.cut('arrival','landing','玄関前',{});
      });
      case 'choice':return scene({},(s,run)=>{
        run('先へ進みますか？',[['課題に進む','','accepted'],['終了する','cancel']]);
        s.task('invitation');
        s.label('cancel');
      });
      case 'battle':return scene({hero:[305,362,144],guest:[655,362,-126,'worker',0,'left']},(s,run)=>{
        run('fight',{id:'practice',foes:[['worker','係員','guest']]});
        s.exit('dismiss','guest',150);
        s.say('afterFight','hero','ここで待ち合わせだ。');
      });
      case 'shot':return scene({hero:combatMark('hero','brace')},(s,run)=>{
        s.act('stepIn','hero','lunge',combatMark('hero','lunge'),640);
        run('踏み込み',.65);
      });
      case 'field':return simple({hero:[480,362,144]},'悠介','ここで待ち合わせだ。',
        {map:'town',x:480,y:340,dir:0,remaining:1});
      case 'move':return simple({hero:[340,362,144]},680,{move:[['hero',540,362]]});
      case 'screen':return simple({},{ms:520,flash:true});
      case 'task':return simple({},'invitation');
      case 'label':return simple({},'end');
      case 'jump':return scene({},(s,run)=>{
        s.record('checked');
        run('end','checked');
        s.label('end');
      });
      case 'record':return simple({},'checked');
      default:throw Error('用例のない命令 s.'+op);
    }
  }
  function exampleRow(person,op,reduced,args){
    // Prerequisites such as a cut, sleeping pose or dialogue belong to the
    // script but aren't extra choices in the menu.
    return trace(catalogue(person,op,args),-1,reduced).findLast(r=>r.op===op);
  }
  const combatLabels={brace:'構える',lunge:'踏み込む',recoil:'のけぞる'};
  const direction={up:'奥',down:'手前',left:'左',right:'右'};
  const moods=Object.fromEntries(Object.entries(ScenarioMotion.emotions).map(([k,[name]])=>[k,name]));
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
  // The board previews the encounter, without simulating turns or granting rewards.
  function trace(scene,ch,reduced){
    const states=new Map();
    let before=null,flags={};
    ScenarioPlayer.rehearse(scene,ch,reduced,(raw,beat,run)=>{
      if(!states.has(raw))states.set(raw,{before,flags,beat});
      const state=states.get(raw);
      state.afterFlags={...run.flags};
      flags=state.afterFlags;
      if(beat)before=beat;
    });
    return Scenario.calls(scene).map(call=>{
      const step=scene.steps[call.pos],state=states.get(step);
      const next=states.get(scene.steps[call.pos+1]);
      return {...state,...call,step,ch,scene,title:scene.title,
        target:step.visit?next?.beat:step.to&&ScenarioPlayer.test(step.when,state.flags)?
          states.get(scene.steps.find(s=>s.label===step.to))?.beat:null,
        photo:call.op==='shot'?step.shot:null};
    });
  }
  const xy=v=>'('+v.x+', '+v.y+')';
  const angle=v=>v.a?'　回転 '+v.a:'';
  const pose=v=>v?xy(v)+'　'+v.k+(v.dir?'　'+direction[v.dir]:'')+'　高さ '+v.h+angle(v):'配置なし';
  function describe(row){
    const {before,beat,step,op,photo,target,flags,afterFlags}=row;
    const from=before?.frame,to=beat?.frame;
    const world=step.world,prior=from?.world||{names:{},items:{}};
    const name=id=>world.names[id]||items[id]||id;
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
      visit:()=>'本編ではここで操作をプレイヤーに返します。「到着先」で次の場面の配置を確認できます。',
      battle:()=>'現在の編成と装備で通常戦闘を開始します。勝利すると台本の続きに戻ります。',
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
      change('行き先',from?.place,target?.frame.place||step.visit);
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
  // Each row runs against a complete scene with its actors, props and flags.
  // The manuscript stays mounted behind the list and is never overwritten.
  function commandList(pane,host,viewer,person,calls,copy,reduced,choose){
    pane.innerHTML=`
      <div class="api-heading">
        <h2>API 一覧 <small id="api-total"></small></h2>
        <input type="search" id="api-find" aria-label="命令を検索" placeholder="命令名・動作で検索">
        <button id="api-unused" aria-pressed="false">未使用</button>
      </div>
      <div id="api-list" aria-label="命令を選んで実行"></div>
      <div class="api-console">
        <div class="api-line"><b id="api-selected"></b><select hidden id="api-actor" aria-label="戦闘動作の人物"></select><select hidden id="api-variant" aria-label="動作の種類"></select><span id="api-usage"></span></div>
        <label id="api-params" for="api-input"></label>
        <textarea id="api-input" rows="3" spellcheck="false" autocapitalize="off" aria-label="実行する命令と引数"></textarea>
        <div class="api-line">
          <button id="api-run" title="Ctrl / ⌘ + Enter">▶ 実行</button>
          <button id="api-copy">コピー</button>
          <button id="api-reset">用例に戻す</button>
          <span id="api-message" role="status"></span>
        </div>
      </div>`;
    const get=id=>pane.querySelector('#api-'+id),input=get('input'),items=get('list');
    const variant=get('variant'),actor=get('actor');
    actor.replaceChildren(new Option('悠介','hero'),new Option(residents[person-1].name,'heroine'));
    const variants={
      face:[2,{left:'左',right:'右',up:'奥',down:'手前'}],
      emote:[1,moods],
      act:[2,combatLabels],
      pose:[2,{...Object.fromEntries(Object.entries(ScenarioMotion.gestures).map(([k,v])=>[k,v.label])),...ActorPoses.labels}]
    };
    const msg=get('message'),buttons=new Map(),counts=new Map();
    let selected,base,stopTrial;
    const trial=document.createElement('div');
    trial.className='api-trial';trial.hidden=true;
    trial.innerHTML='<button>← 用例に戻る</button><div class="api-frame"></div><p role="status"></p>';
    host.append(trial);
    function back(){
      stopTrial?.();stopTrial=null;trial.hidden=true;viewer.hidden=false;
    }
    trial.querySelector('button').onclick=back;
    function start(r){
      const status=trial.querySelector('p');
      const source=ScenarioDraft.source(r.scene);
      const doc=ScenarioDocument.compile(source,0);
      const session=ScenarioTrial.prepare(doc,source,r.pos);
      session.trial.person=person;
      viewer.hidden=true;trial.hidden=false;
      status.textContent='本編を準備しています…';
      stopTrial=ScenarioTrial.mount(trial.querySelector('.api-frame'),session,({kind})=>{
        status.textContent=kind==='battle'?'通常戦闘　A S D F でコマンド選択　／　勝利後は A で続行':
          kind==='done'?'用例を終了しました。':'矢印で選択　／　A またはクリックで決定';
      },back,text=>{status.textContent=text});
    }
    const unused=get('unused'),find=get('find');
    for(const {op} of calls||[])counts.set(op,(counts.get(op)||0)+1);
    unused.disabled=!calls;
    function search(){
      const q=find.value.trim().toLowerCase();
      let n=0;
      for(const [op,b] of buttons){
        b.hidden=!b.textContent.toLowerCase().includes(q)||
          (unused.getAttribute('aria-pressed')==='true'&&counts.has(op));
        if(!b.hidden)n++;
      }
      get('total').textContent=n===buttons.size?'全 '+n+' 件':n+' / '+buttons.size+' 件';
      items.classList.toggle('empty',!n);
      items.classList.toggle('filtered',n<buttons.size);
      items.scrollTop=0;
    }
    find.oninput=search;
    unused.onclick=()=>{
      unused.setAttribute('aria-pressed',String(unused.getAttribute('aria-pressed')!=='true'));
      search();
    };
    const order='cut stage camera enter exit face walk run stepBack act pose strike say voice emote offer receive give open put slide move pause screen field visit shot choice task battle label jump record'.split(' ');
    for(const op of [...Scenario.commands].sort((a,b)=>order.indexOf(a)-order.indexOf(b))){
      const b=document.createElement('button');
      b.dataset.op=op;
      const title=document.createElement('span'),id=document.createElement('code');
      title.textContent=labels[op];id.textContent='s.'+op;
      b.setAttribute('aria-label',labels[op]+' s.'+op);
      b.append(title,id);
      b.onclick=()=>{
        try{
          choose({op},false);
          execute(selected);
        }catch(e){message(e.message,true)}
      };
      items.append(b);buttons.set(op,b);
    }
    search();
    function message(text,error=false){
      msg.textContent=text;msg.classList.toggle('error',error);
    }
    function show(r,args){
      back();
      selected=r;
      if(!r.modified)base=r;
      for(const [op,b] of buttons)b.setAttribute('aria-pressed',String(r.op===op));
      get('selected').textContent='s.'+r.op+'　'+labels[r.op];
      get('usage').textContent=!calls?'':counts.has(r.op)?'台本で '+counts.get(r.op)+' 件使用':'この台本では未使用';
      const options=variants[r.op];
      variant.hidden=!options||r.ch!==-1;
      actor.hidden=variant.hidden||r.op!=='act';
      if(!actor.hidden)actor.value=r.args[1];
      if(!variant.hidden){
        const [index,values]=options;
        variant.replaceChildren(...Object.entries(values).map(([key,title])=>new Option(title,key)));
        variant.value=r.args[index];
        variant.onchange=()=>{
          const args=r.args.slice();
          args[index]=variant.value;
          if(r.op==='act'){
            args[1]=actor.value;
            args[3]=combatMark(actor.value,variant.value);
          }
          if(r.op==='pose')args[3]=({sleep:2000,down:900,idle:2400})[variant.value]||
            ActorPoses.duration[variant.value]||1200;
          input.value=code({op:r.op,args})+';';
          run();
        };
      }
      if(!actor.hidden)actor.onchange=variant.onchange;
      get('params').textContent=args;
      input.value=code(r)+';';
      message('');
    }
    function execute(r){
      if(r.step.encounter||r.step.task||r.step.options)start(r);
      else if(r.step.visit||r.step.to)viewer.querySelector('#si-after').click();
      message('実行しました');
    }
    function run(){
      try{
        let r=selected;
        const text=input.value.trim();
        if(text!==code(r)+';'){
          const spec=Scenario.definition(base.scene);
          const {calls}=ScenarioDraft.read(text,spec);
          if(calls.length!==1||calls[0].op!==base.op)throw Error('s.'+base.op+' の引数を編集してください。');
          if(base.ch===-1){
            r=exampleRow(person,base.op,reduced,calls[0].args);
          }else{
            const src=Scenario.calls(base.scene);
            const i=src.findIndex(c=>c.op===base.op&&c.pos===base.pos);
            if(i<0)throw Error('用例を選び直してください。');
            const source=src.map((c,j)=>j===i?text:code(c)+';').join('\n');
            const parsed=ScenarioDraft.parse(source,spec,GameStory.settings);
            r=trace(parsed.scene,base.ch,reduced)[i];
          }
          r.modified=true;
        }
        choose(r,true);
        execute(r);
      }catch(e){message(e.message,true)}
    }
    get('run').onclick=run;
    get('reset').onclick=()=>choose(base,true);
    get('copy').onclick=async()=>message(await copy(input.value)?'コピーしました':'テキストを選択してコピーしてください');
    input.oninput=()=>{variant.hidden=actor.hidden=true;message('編集中')};
    input.onkeydown=e=>{
      if(!e.isComposing&&e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();run()}
    };
    return {show,run,destroy(){back();trial.remove();pane.replaceChildren()}};
  }
  // A trial occupies the editor's left pane. The current document stays mounted.
  function open(ch,cue,onClose){
    ScenarioEditor.open(AkanePrologue[ch??0],cue,null,onClose,{ch,cue});
  }
  function mount(host,ch,cue,{close,edit,copy,chapters=AkanePrologue,person=2,operation,cataloguePane,calls}){
    const dlg=document.createElement('section');
    dlg.id='scenarioApi';
    dlg.setAttribute('open','');
    dlg.setAttribute('aria-labelledby','si-title');
    dlg.innerHTML=`
      <div class="si-bar">
        <strong id="si-title">API 用例</strong>
        <button id="si-switch" disabled>全員の待機・移動</button>
        <button id="si-copy" disabled>命令をコピー</button>
        <button id="si-edit" disabled>用例を編集</button>
        <button id="si-close" aria-label="確認を閉じて戻る">戻る　×</button>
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
        <div id="si-cycles"></div>
        <p id="si-meter-note">バーは待機アニメの進み具合、秒数は一周の長さです。「次へ」で台詞を送っても待機は続きます。</p>
      </section>
      <div id="si-body" hidden>
        <div class="si-filter">
          <select id="si-op" aria-label="API命令で絞り込む"></select>
          <select id="si-cue" aria-label="台本の実行箇所"></select>
          <div class="si-steps">
            <button id="si-prev" aria-label="前の命令">←</button>
            <output id="si-count"></output>
            <button id="si-next" aria-label="次の命令">→</button>
          </div>
        </div>
        <div class="si-viewer">
            <canvas id="si-screen" width="960" height="600" aria-label="選択中の命令を本編の絵で再生"></canvas>
            <div class="si-controls">
              <button id="si-before">実行前</button>
              <button id="si-play">再生</button>
              <input id="si-time" aria-label="動作の進行率" type="range" min="0" max="1000">
              <button id="si-after">実行後</button>
            </div>
            <div class="si-meta"><span id="si-state"></span><span id="si-duration"></span></div>
        </div>
        <div class="si-work" tabindex="0" aria-label="用例と引数">
            <div id="si-motion" hidden>
              <div class="si-tools">
                <button id="si-backframe" aria-label="1コマ戻す">−1コマ</button>
                <button id="si-forwardframe" aria-label="1コマ進む">＋1コマ</button>
                <select id="si-rate" aria-label="再生速度"><option value="1">等速</option><option value="0.5">½ 倍速</option><option value="0.25">¼ 倍速</option></select>
                <button id="si-loop" aria-pressed="false">反復</button>
              </div>
              <output id="si-phase"></output>
            </div>
          <div class="si-detail">
            <div id="si-origin"></div>
            <h2><code id="si-method"></code><span id="si-label"></span></h2>
            <p id="si-summary" aria-live="polite"></p>
            <div id="si-args"></div>
            <pre id="si-code"></pre>
            <div id="si-diff"></div>
            <section id="si-bubbles" aria-label="感情の吹き出し">
              <div>感情の吹き出し<span>茜編の場面を再生</span></div>
              <div id="si-moods"></div>
            </section>
            <section id="si-basics" aria-label="基本動作">
              <label>基本動作<select id="si-cast" aria-label="基本動作の人物"></select></label>
              <div id="si-poses"></div>
            </section>
            <div id="si-shared">
              <select id="si-person" aria-label="共通動作の人物"></select>
              <select id="si-action" aria-label="共通動作"></select>
              <button id="si-test">試す</button>
            </div>
            <div id="si-picks" aria-label="動作を選ぶ"></div>
          </div>
        </div>
        <div class="si-bottom">
          <button id="si-all">台本順に戻す</button>
          <span>← → 命令を送る　／　Space 再生・停止　／　Esc 戻る</span>
        </div>
      </div>`;
    const $=id=>dlg.querySelector('#si-'+id);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let all=[],list=[],index=0,raf=0,progress=0,stageMs=0;
    let menu;
    const row=()=>list[index];
    const stamp=()=>row().photo?.progress??1;
    const interactive=step=>!!(step?.encounter||step?.options||step?.task);
    function stop(){
      cancelAnimationFrame(raf);raf=0;
      $('play').textContent=interactive(row()?.step)?'本編操作':'再生';
    }
    const reel=ensemble(),meters=[];
    let position=0,running=false,last=null,loopId=0;
    for(const [id,name] of Object.entries(reel.actors)){
      const item=document.createElement('div'),label=document.createElement('span');
      const meter=document.createElement('i'),period=document.createElement('small');
      label.textContent=name;
      period.textContent=(ScenarioMotion.idleProfile(id).period/1000).toFixed(2)+'秒';
      item.append(label,meter,period);
      $('cycles').append(item);meters.push({id,meter,item});
    }
    const picker=$('costume');
    const roster=['悠介',...AttackData.slice(0,30).map(a=>a.actor),'麦',...extras,
      ...'野良犬 凶暴カラス ニホンザル スズメバチの群れ イノシシ 不良中学生 不法投棄業者 巨大サワガニ ヤマビル 毒マムシ オオサンショウウオ ツキノワグマ 密漁団 円盤の偵察機 温泉ザル 大ムカデ 硫黄スライム 暴走した猿 円盤の警備機 円盤の修理機 円盤の重警備機 山の大将 滝壺の主 半グレ'.split(' '),
      ...'巨人 操られた巨人 大王 史郎 宇宙人 チンピラ 手ぬぐいタヌキ 円盤 偵察機 巨人・負傷 巨人・小型 巨人・仲間 スライム スライム・膨張'.split(' ')];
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
      $('seek').max=(compare||posture?8000:reel.duration)-1;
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
          $('seek').value=stageMs%8000;
          $('elapsed').textContent=((stageMs%8000)/1000).toFixed(1)+' / 8.0 秒';
          $('speaker').textContent=roster[i];
          if(posture){
            $('words').textContent='一時停止してバーを動かすと、倒れ込む途中や起き上がる動作を確認できます。';
            AkaneArt.comparePoses(ctx,i,stageMs);
            return;
          }
          $('words').textContent='左で待機から歩行、走行へ切り替わります。右の二つは各8コマの連続再生です。';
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
      $('switch').textContent=show?'命令一覧':'全員の待機・移動';
      $('title').textContent=show?'人物':'API 用例';
      dlg.scrollTop=0;
      if(show)paintGroup();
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
    $('seek').max=reel.duration-1;
    $('seek').oninput=()=>{
      runGroup(false);
      position=stageMs=Number($('seek').value);
      paintGroup();
    };
    function render(beat,p,label){
      const screen=$('screen');
      const caption=beat&&(beat.step.options||ScenarioPlayer.dialogue(beat.step,Commands.heroName()));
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
        const cel=clip.frames[i].cel;
        const part=cel>=24?['自然立ち','息を吸う','まぶたを下ろす','目を閉じる'][cel-24]:
          Object.values(ScenarioMotion.gestures).find(g=>g.row===Math.floor(cel/4)).label;
        $('phase').textContent=players[clip.slot]+'　'+part+'　'+(i+1)+' / '+clip.frames.length+' コマ';
      }else if(action?.steps){
        const id=action.id;
        const at=EpisodeStage.sample(r.beat.step.motion,id,n,r.beat.prev.cast[id],r.beat.frame.cast[id],reduced);
        const g=at.gait;
        let detail='';
        const cel=ScenarioGait.exposure(g);
        if(cel){
          if(cel.col===8)detail='直立';
          else if(g.running)detail='走行原画 '+(cel.col+1)+' / 8　'+(cel.col%4===3?'空中':'接地');
          else detail='原画 '+(cel.col+1)+' / 8　'+['接地','荷重','通過','振り出し'][cel.col%4];
        }
        const foot=g?.drawing||at;
        const phase=g?Math.min(action.steps,1+Math.floor(g.n))+' / '+action.steps+' 歩　'+detail:at.p===0?'開始前':'停止';
        $('phase').textContent=phase+'　足元 ('+Math.round(foot.x)+', '+Math.round(foot.y)+')';
      }else if(r.op==='act'){
        const {index,count}=ScenarioMotion.combatFrame(action.op,reduced?1:n);
        $('phase').textContent=r.step.world.names[action.id]+'　'+combatLabels[action.op]+'　'+(index+1)+' / '+count+' コマ';
      }else if(r.op==='strike'){
        const {slot,id,target}=action;
        const cast=r.beat.frame.cast;
        const hit=ScenarioMotion.strike(slot,cast[id],cast[target],n);
        const label=n===0?'構え':n===1?'停止':n<hit.gate?'踏み込み':hit.impact>.01?'命中':'戻り';
        $('phase').textContent=label+'　'+(hit.frame+1)+' / 25 コマ';
      }else $('phase').textContent='';
      if(r.beat?.step.motion.duration)$('duration').textContent=Math.round(n*r.beat.step.motion.duration)+' / '+Math.round(r.beat.step.motion.duration)+' ms';
    }
    function play(){
      if(raf)return stop();
      const r=row(),ms=r.beat?.step.motion.duration;
      if(interactive(r.step))return r.modified?menu.run():edit(r.scene,r.step.cue,true);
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
        if(progress===1&&$('loop').getAttribute('aria-pressed')==='true'){
          if(t-start>=span+420){start=t+lead;progress=0;$('time').value=0;if(lead)$('duration').textContent=''}
          raf=requestAnimationFrame(tick);return;
        }
        if(progress<1)raf=requestAnimationFrame(tick);
        else stop();
      };
      raf=requestAnimationFrame(tick);
    }
    function select(i,animate=true){
      if(i<0||i>=list.length)return;
      stop();index=i;
      const r=row(),{step,op,beat}=r,ms=beat?.step.motion.duration||0;
      $('cue').selectedIndex=i;
      $('count').textContent=(i+1)+' / '+list.length;
      $('next').disabled=i===list.length-1;
      $('prev').disabled=i===0;
      $('origin').textContent=r.title+'　/　'+step.cue;
      if(r.ch===3)$('action').value=step.cue;
      $('method').textContent='s.'+op;
      $('label').textContent=step.gesture?ScenarioMotion.gestures[step.gesture.kind].label:labels[op];
      if(r.ch>=4)$('cast').value=String(r.ch-4);
      for(const button of $('poses').children)
        button.setAttribute('aria-pressed',String(r.ch>=4&&r.step.cue===button.dataset.kind));
      const keyed=step.cue===r.args[0]&&!['shot','emote'].includes(op);
      const args=op==='choice'&&Array.isArray(r.args[1])?'見出し、選択肢［表示名・分岐先・フラグ］、設定':
        (keyed?'合図名、':'')+signature[op];
      $('args').textContent=args.split('、').slice(0,r.args.length).join(' ／ ');
      highlight($('code'),code(r));
      $('code').scrollTop=0;
      const {description,rows}=describe(r);
      $('summary').textContent=description;
      menu?.show(r,args);
      $('diff').replaceChildren();
      $('diff').scrollTop=0;
      for(const [k,a,b] of rows){
        const line=document.createElement('div');
        for(const [tag,str] of [['b',k],['span',a],['i','→'],['strong',b]]){
          const el=document.createElement(tag);el.textContent=str;line.append(el);
        }
        $('diff').append(line);
      }
      $('motion').hidden=!ms;
      for(const button of $('moods').children)
        button.setAttribute('aria-pressed',String(step.emotion?.kind===button.dataset.mood));
      $('phase').hidden=!step.emotion&&!step.gesture&&!step.reaction?.clip&&!step.action?.steps&&op!=='act'&&op!=='strike';
      for(const b of $('picks').children)b.setAttribute('aria-pressed',String(b.dataset.cue===step.cue&&Number(b.dataset.chapter)===r.ch));
      $('time').disabled=!ms;
      $('play').disabled=!ms&&!interactive(step);
      $('play').textContent=interactive(step)?'本編操作':'再生';
      $('duration').textContent=ms?'':step.encounter?'通常戦闘':step.visit?'フィールド移動':step.options?'決定待ち':'台詞送り';
      $('after').textContent=step.visit?'到着先':r.photo?'指定時点':step.encounter?'開戦時':step.options?'決定後':'実行後';
      $('before').textContent=r.photo?(ms?'開始時':'直前の場面'):'実行前';
      if(animate&&ms&&!r.photo&&!reduced&&!interactive(step)){progress=0;play()}
      else scrub(stamp());
    }
    function filter(op,keep){
      list=op?all.filter(r=>r.op===op):all;
      $('op').value=op;
      $('all').disabled=!op;
      $('cue').replaceChildren();
      let group;
      for(const [i,r] of list.entries()){
        if(!group||group.label!==r.title){
          group=document.createElement('optgroup');group.label=r.title;$('cue').append(group);
        }
        const detail=(r.step.gesture?ScenarioMotion.gestures[r.step.gesture.kind].label+' ／ '+r.step.cue:null)||(r.op==='emote'?moods[r.step.emotion.kind]+' ／ '+r.step.cue:null)||r.photo?.title||r.step.body||r.step.place||
          (r.step.action?.steps?(r.step.world.names[r.step.action.id]||'三人')+' ／ '+r.step.cue:r.step.cue);
        group.append(new Option(String(r.pos+1).padStart(3,'0')+'  s.'+r.op+'　'+detail,String(i)));
      }
      select(Math.max(0,list.indexOf(keep)));
    }
    $('close').onclick=close;
    $('op').onchange=()=>{
      const op=$('op').value;
      filter(op,op?all.find(r=>r.ch===-1&&r.op===op):row());
    };
    $('cue').onchange=()=>select($('cue').selectedIndex);
    $('all').onclick=()=>filter('',row());
    $('prev').onclick=()=>select(index-1);
    $('next').onclick=()=>select(index+1);
    $('time').oninput=()=>{
      stop();
      const n=Number($('time').value)/1000;
      stageMs=n*(row().beat?.step.motion.duration||0);
      scrub(n);
    };
    $('play').onclick=play;
    $('rate').onchange=()=>{if(raf){stop();play()}};
    $('loop').onclick=()=>{
      const on=$('loop').getAttribute('aria-pressed')==='false';
      $('loop').setAttribute('aria-pressed',String(on));
      if(on&&!raf)play();
    };
    function frame(d){
      const ms=row().beat?.step.motion.duration;
      if(!ms)return;
      stop();
      const step=row().beat.step;
      const clip=step.gesture||step.reaction?.clip;
      if(clip)return scrub(ScenarioMotion.gestureFrame(clip,progress,d));
      if(step.op==='act')return scrub(ScenarioMotion.advanceCombat(step.action.op,progress,d));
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
      if(r.step.task||r.step.options){
        const next=trace(r.scene,r.ch,reduced).find(x=>x.pos===r.pos+1);
        if(next?.beat)return render(next.beat,1,'次の命令　'+next.step.cue);
      }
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
      if(!all.length||e.metaKey||e.ctrlKey||e.altKey||e.target.matches?.('input,select'))return;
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
      const authored=[...chapters,examples()].flatMap((scene,i)=>trace(scene,i,reduced));
      // Keep the command list small. Only the selected costume's sample
      // is appended, alongside the two complete scripts and movement test.
      const group=(name,items,offset)=>{
        const group=document.createElement('optgroup');
        group.label=name;
        items.forEach((name,i)=>group.append(new Option(name,i+offset)));
        $('cast').append(group);
      };
      group('主人公・住人・麦',players,0);
      group('モブ・敵・変身姿',extras,players.length);
      const demos=Scenario.commands.map(op=>exampleRow(person,op,reduced));
      menu=commandList(cataloguePane,host,dlg,person,calls,copy,reduced,(r,modified)=>{
        if(!$('group').hidden)switchGroup(false);
        if(modified){
          list=list.slice();
          list[index]=r;
          select(index);
        }else filter(r.op,demos.find(d=>d.op===r.op));
        dlg.scrollTop=0;
        dlg.querySelector('.si-work').scrollTop=0;

      });
      let poses;
      function buildTrials(){
        all=authored.concat(trace(practice(Number($('person').value)),3,reduced),poses,demos);
        $('op').replaceChildren(new Option('全命令 · 台本順',''));
        for(const op of Scenario.commands){
          const label=labels[op];
          const count=all.filter(r=>r.op===op).length;
          $('op').add(new Option('s.'+op+'　'+label+' ('+count+')',op));
        }
      }
      function chooseCast(animate){
        const slot=Number($('cast').value),extra=slot>=players.length;
        const scene=extra?entrance(slot-players.length):basics(slot);
        const kind=row()?.step.cue;
        poses=trace(scene,slot+4,reduced);
        buildTrials();
        const choices=extra?{walkIn:'入場',wait:'待機',runOut:'退場'}:
          Object.fromEntries(Object.entries(ScenarioMotion.gestures).map(([k,v])=>[k,v.label]));
        const trial=key=>filter('',poses.find(r=>r.step.cue===key));
        $('poses').replaceChildren();
        for(const [key,label] of Object.entries(choices)){
          const b=document.createElement('button');
          b.dataset.kind=key;b.textContent=label;
          b.onclick=()=>trial(key);
          $('poses').append(b);
        }
        if(animate)trial(Object.hasOwn(choices,kind)?kind:extra?'walkIn':'idle');
      }
      $('cast').onchange=()=>chooseCast(true);
      for(let i=0;i<=30;i++)$('person').add(new Option(AttackData[i?i-1:31].actor,i));
      for(const [key,label] of Object.entries({place:'配置',aboutFace:'左を向く',walkOn:'左へ歩く',runUp:'奥へ走る',turnFront:'手前を向く',
        runForward:'手前へ走る',runAcross:'右へ走る',withdraw:'一歩下がる',contact:'攻撃して戻る'}))$('action').add(new Option(label,key));
      $('action').value='walkOn';
      function tryAction(){
        const key=$('action').value;
        buildTrials();
        filter('',all.find(r=>r.ch===3&&r.step.cue===key));
      }
      $('test').onclick=$('action').onchange=$('person').onchange=tryAction;
      chooseCast(false);
      // A thumbnail and its in-game cue call the same glyph function.
      for(const [kind,name] of Object.entries(moods)){
        const sample=authored.find(r=>r.op==='emote'&&r.step.emotion.kind===kind);
        if(!sample)continue;
        const button=document.createElement('button'),icon=document.createElement('canvas');
        button.type='button';button.dataset.mood=kind;
        button.title=sample.step.world.names[sample.step.emotion.id]+'　'+sample.step.body;
        icon.width=icon.height=56;icon.setAttribute('aria-hidden','true');
        const pen=icon.getContext('2d');
        pen.translate(28,28);ScenarioBubbles.glyph(pen,kind,.54);
        button.append(icon,name);
        button.onclick=()=>filter('emote',sample);
        $('moods').append(button);
      }
      const current=all.find(r=>r.ch===ch&&r.step.cue===cue&&(!r.step.emotion||r.op==='emote'));
      for(const [chapter,key,title] of [[0,'embrace','母娘の再会'],[0,'checkArms','麦のうなずき'],[0,'bow','茜のお辞儀'],[0,'disbelief','悠介の驚き'],[0,'flee','戦闘員の退場'],[3,'walkOn','歩く'],[0,'walkWest','広場の悠介'],[1,'help','麦の歩き'],[1,'clearDoor','茜の後退'],[0,'stop','悠介の走り'],[0,'reach','母親の走り'],
        [0,'escapeLeft','麦の逃げ道'],[0,'blockWay','男が道をふさぐ'],[0,'stepAside','一歩下がる'],[0,'runToMother','麦の走り'],[0,'walkHome','三人で帰る'],[1,'runAway','男の逃走']]){
        const b=document.createElement('button');
        b.textContent=title;b.dataset.cue=key;b.dataset.chapter=chapter;
        b.onclick=()=>filter('',all.find(r=>r.ch===chapter&&r.step.cue===key&&(!r.step.emotion||r.op==='emote')));
        $('picks').append(b);
      }
      if(!current&&!reduced)$('loop').setAttribute('aria-pressed','true');
      const first=window.ON_INSPECT==='reunion'?authored.find(r=>r.step.cue==='embrace'):
        window.ON_INSPECT==='poses'?poses.find(r=>r.step.cue==='idle'):
        demos.find(r=>r.op==='walk');
      if(operation)filter(operation,demos.find(r=>r.op===operation));
      else if(!current&&window.ON_INSPECT==='emotes'){
        filter('emote',authored.find(r=>r.op==='emote'&&r.step.emotion.kind==='anger'));
      }else filter('',current||first);
      $('loading').hidden=true;$('body').hidden=false;
      $('switch').disabled=false;
      $('edit').disabled=$('copy').disabled=false;
      const example=()=>$('group').hidden?row():{scene:reel.scene,step:ensembleAt(reel,position).beat.step};
      $('copy').onclick=async()=>{
        const r=example();
        const call=r.args?r:Scenario.calls(r.scene).find(c=>c.pos===r.scene.steps.findIndex(s=>s.cue===r.step.cue));
        if(!call)return;
        if(await copy(code(call)+';')){
          $('copy').textContent='コピーしました';
          setTimeout(()=>$('copy').textContent='命令をコピー',1500);
        }
      };
      $('edit').onclick=()=>{
        const r=example();
        edit(r.scene,r.step.cue);
      };
      if(!current&&window.ON_INSPECT==='posture'){
        picker.value='0';posture=true;stageMs=0;choose(0);switchGroup(true);
      }
      if(!current&&window.ON_INSPECT==='idle')switchGroup(true);
      if(!current&&['gait','rear'].includes(window.ON_INSPECT)){
        rear=window.ON_INSPECT==='rear';
        picker.value=rear?'32':'0';compare=true;choose(0);switchGroup(true);
      }
    }).catch(err=>{
      $('loading').textContent='命令を読み込めませんでした。'+err.message;
      console.error(err);
    });
    return destroy;
  }
  return {open,mount,paint,catalogue,basics,entrance,ensemble,ensembleAt,practice,labels};
})();
