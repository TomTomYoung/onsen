'use strict';
// Authoring API. Lower one ordered script to plain story commands. No DOM,
// timers or game globals here: the proof reader can clone the result as JSON.
const Scenario = (()=>{
  // Retain the author calls beside the script. They never enter save data
  // or proof exports. shot() annotates the preceding cue without advancing it.
  const calls=new WeakMap();
  const valid=id=>typeof id==='string'&&/^[a-zA-Z][\w.-]*$/.test(id);
  const copy=o=>JSON.parse(JSON.stringify(o));
  // The three established theatre renderers have different coordinate systems.
  // Keep those native values and the order of checkpoints in a common script.
  function sequence(spec,write){
    const {person,chapter,history,...header}=spec;
    if(!Number.isInteger(person)||person<1||person>30||!Number.isInteger(chapter)||chapter<1||
       !header.title||!header.stage)throw Error('person、chapter、stage、title を確認してください。');
    const steps=[],source=[];
    const ops={
      say:(who,body,options)=>({who,body,...options}),
      choice:(body,options,params)=>({body,options,...params}),
      label:label=>({label}),jump:(to,when)=>({to,...(when?{when}:{})}),
      record:record=>({record}),battle:encounter=>({encounter}),
      task:(task,params)=>({task,...params}),
      cut:params=>({...params}),move:(ms,params)=>({ms,...params}),
      pause:ms=>({ms}),screen:params=>({...params}),
      field:(who,body,q,params)=>({who,body,q:{...q},...params})
    };
    const api={};
    for(const [op,fn] of Object.entries(ops))api[op]=(...args)=>{
      const step=fn(...args);
      if('ms' in step&&(!Number.isFinite(step.ms)||step.ms<=0))throw Error('invalid duration');
      if('body' in step&&typeof step.body!=='string')throw Error('台詞は文字列で指定してください。');
      if(step.options&&(!Array.isArray(step.options)||!step.options.length||step.options.some(a=>!Array.isArray(a))))
        throw Error('選択肢を確認してください。');
      if(step.q&&(!Number.isInteger(step.q.remaining)||step.q.remaining<1))throw Error('会話の残り行数を確認してください。');
      source.push({op,args,pos:steps.length});steps.push(step);
    };
    write(api);
    if(!steps.length)throw Error('空の場面です。');
    const labels=new Set();
    for(const {label} of steps)if(label){
      if(labels.has(label))throw Error('ラベルが重複しています。 '+label);
      labels.add(label);
    }
    for(const [i,step] of steps.entries()){
      if(step.q){
        const {remaining,...q}=step.q;
        const lines=steps.slice(i,i+remaining);
        if(lines.length!==remaining||lines.some((s,n)=>s.q?.remaining!==remaining-n))
          throw Error('会話の残り行数が合いません。 '+(i+1));
        q.talk=lines.map(s=>s.focus==null?[s.who,s.body]:[s.who,s.body,s.focus]);
        step.q=q;
      }
      for(const dest of [step.to,...(step.options||[]).map(o=>o[1])]){
        if(typeof dest==='string'&&dest&&!labels.has(dest))throw Error('移動先がありません。 '+dest);
      }
    }
    const scene={...header,steps};
    calls.set(scene,{source,definition:spec,history});
    return scene;
  }
  function define(spec,write){
    if(spec.person!=null&&spec.mode!=='cues')return sequence(spec,write);
    const {stage,title,actors,props=[],items={},rigs={},marks={}}=spec;
    const steps=[],keys=new Set(),names={...actors},objects=copy(items),exited=new Set();
    const known=id=>Object.hasOwn(actors,id);
    // A cut clears the stage, never the registered stature of an actor.
    const heights=new Map();
    let cast={},camera,at='setup';
    const fail=msg=>{throw Error(stage+'/'+at+' '+msg)};
    const actor=id=>{if(!known(id))fail('unknown actor '+id)};
    const present=id=>{
      actor(id);
      if(!Object.hasOwn(cast,id))fail('offstage actor '+id);
    };
    function visible(id){
      present(id);
      const [x,y,h]=cast[id];
      const [cx,cy,z]=camera;
      const left=Math.max(0,Math.min(960-960/z,cx-480/z));
      const top=Math.max(0,Math.min(536-456/z,cy-228/z));
      if(x<left||x>left+960/z||y<top||y-Math.abs(h)>top+456/z)fail('speaker outside camera '+id);
    }
    if(!stage||!title)fail('missing scene identity');
    for(const id of props)if(known(id))fail('actor used as prop '+id);
    for(const [id,o] of Object.entries(objects)){
      if(o.inside){
        if(o.owner||!Object.hasOwn(objects,o.inside)||objects[o.inside].inside)fail('bad container '+id);
      }else actor(o.owner);
    }
    function start(key){
      at=key;
      if(!valid(key)||keys.has(key))fail('invalid or duplicate cue');
      keys.add(key);
    }
    function emit(op,attrs){
      const command={cue:at,op,...attrs,world:copy({names,items:objects})};
      steps.push(command);
      return command;
    }
    // Coordinates are feet. A pose array is [x,y,height,sprite,rotation].
    function position(id,pos){
      if(!valid(id)||(!known(id)&&!props.includes(id)))fail('unknown track '+id);
      if(!Array.isArray(pos))fail('missing position '+id);
      const [x,y,h=cast[id]?.[2]??heights.get(id)??88,sprite,angle,dir]=pos;
      if(![x,y,h,angle??0].every(Number.isFinite)||!h||sprite!=null&&!valid(sprite))fail('invalid pose '+id);
      if(known(id)){
        const height=Math.abs(h);
        if(heights.has(id)&&heights.get(id)!==height)fail('actor height changed '+id);
        heights.set(id,height);
      }
      const key=sprite||cast[id]?.[3]||rigs[id]||id;
      if(/^w\d+$/.test(key)&&ScenarioMotion.castIndex(key)===null)fail('invalid cast slot '+key);
      if(dir!=null&&(!ScenarioMotion.directions.includes(dir)||!IdleSprites.canFace(key)&&['up','down'].includes(dir)))fail('invalid direction '+id);
      const facing=dir||(!sprite&&ScenarioMotion.supporting.includes(key)?(h<0?'left':'right'):undefined);
      cast[id]=[x,y,h,key,angle??cast[id]?.[4]??0,facing];
      exited.delete(id);
      return id+(sprite?':'+sprite:'')+' '+[x,y,h,angle].filter(n=>n!=null).join(' ');
    }
    function stageChange(op,ms,poses,options={}){
      const {cam,remove=[],sound,fx,music,map,place}=options;
      if(!Number.isFinite(ms)||ms<=0)fail('invalid duration');
      if(cam&&op!=='cut'&&op!=='camera')fail('use a separate camera cue');
      if(cam&&(!Array.isArray(cam)||cam.length!==3||!cam.every(Number.isFinite)||cam[2]<1))fail('invalid camera');
      if(cam)camera=cam;
      const tracks={},slides=[];
      if('group' in options)fail('give each actor an individual position');
      if(Object.hasOwn(options,'lanes')||Object.hasOwn(options,'order'))fail('use bend and separate movement commands');
      for(const id of remove){
        if(!Object.hasOwn(cast,id))fail('missing track '+id);
        delete cast[id];exited.add(id);tracks[id]=null;
      }
      for(const [id,pos] of Object.entries(poses)){
        const prev=cast[id];
        position(id,pos);
        const [x,y,h,k,a,dir]=cast[id];
        tracks[id]={x,y,h,k,a,...(dir?{dir}:{})};
        if(prev&&(prev[0]!==x||prev[1]!==y)){
          if(!known(id))slides.push(id);
          else if(!['walk','run','stepBack','act'].includes(op)&&!fx)
            fail('actor needs a movement command '+id);
        }
      }
      if(slides.length>1)fail('move one prop at a time');
      const action=slides.length?{op:'slide',id:slides[0]}:undefined;
      return emit(op,{ms,cast:tracks,...copy({cam,action,sound,fx,music,map,place})});
    }
    function speak(op,key,id,body,{as,reveal={},reaction}={}){
      start(key);
      if(op==='say')visible(id);else actor(id);
      if(typeof body!=='string'||!body.trim())fail('empty dialogue');
      const who=op==='voice'?as??names[id]:names[id];
      for(const [person,name] of Object.entries(reveal)){
        actor(person);
        if(!name||!body.includes(name))fail('name must be introduced aloud '+person);
        names[person]=name;
      }
      const step=emit(op,{actor:id,who,body});
      // Play a short reaction on this line without adding a second input
      // or a checkpoint. A statement on the phone cannot move the listener.
      if(reaction){
        const v=cast[id],rig=rigs[id]||v?.[3];
        if(op!=='say'||!v||!(v[3]==='look'&&rig==='hero'||Number.isInteger(ScenarioMotion.poseSlot(v[3])))||v[4]||v[6]||v[7]||['up','down'].includes(v[5])||
          !Number.isInteger(ScenarioMotion.poseSlot(rig)))fail('no reaction for '+id);
        if(reaction==='nod'||reaction==='bow'){
          step.posture={id,kind:reaction};
          step.reaction={id,kind:reaction,ms:ActorPoses.duration[reaction]};
        }else if(reaction==='startled'&&rig==='hero'&&v[2]>0){
          step.reaction={id,kind:reaction,ms:640};
        }else{
          if(!['angry','handsUp','scared'].includes(reaction))fail('invalid reaction '+reaction);
          const clip=ScenarioMotion.gesture(id,rig,reaction,'idle',false);
          step.reaction={id,kind:reaction,ms:clip.total,clip};
        }
      }
    }
    function owned(item,from){
      present(from);
      const obj=objects[item];
      if(!Object.hasOwn(objects,item)||obj.owner!==from)fail('wrong owner of '+item);
      return obj;
    }
    function handoff(op,key,item,from,to,ms,poses,opts){
      start(key);
      const obj=owned(item,from);
      if(to===from)fail('same recipient');
      present(to);
      if(op==='offer'){
        if(obj.offered)fail('already offered '+item);
        obj.offered=to;
      }else{
        if(op==='receive'?obj.offered!==to:obj.offered)fail('invalid recipient '+item);
        obj.owner=to;delete obj.offered;
      }
      const step=stageChange(op,ms,poses,opts);
      Object.assign(step,{item,giver:from,recipient:to});present(from);present(to);
    }
    function travel(op,key,id,opts={}){
      start(key);
      if(!cast[id])fail('absent actor '+id);
      if(!known(id))fail('cannot walk a prop '+id);
      if(cast[id][7])fail('stand up before moving '+id);
      if(!opts||typeof opts!=='object'||Array.isArray(opts))fail('expected route options '+id);
      if(opts.remove?.includes(id))fail('cannot remove walking actor '+id);
      const to=opts.to;
      if(typeof to==='string'&&!Object.hasOwn(marks,to))fail('unknown mark '+to);
      const {alongside,...options}=opts;
      const route=ScenarioMotion.compile(op,id,rigs[id],cast[id],typeof to==='string'?marks[to]:to,options,fail);
      const positions={[id]:route.pos},actions=[route.action];
      if(alongside!==undefined){
        if(!['walk','run'].includes(op)||!alongside||typeof alongside!=='object'||Array.isArray(alongside))fail('invalid travel partners');
        for(const [other,dest] of Object.entries(alongside)){
          present(other);
          if(cast[other][7]||id===other||opts.remove?.includes(other))fail('invalid travel partner '+other);
          const companion=ScenarioMotion.compile(op,other,rigs[other],cast[other],dest,{ms:route.duration},fail);
          positions[other]=companion.pos;
          actions.push(companion.action);
        }
      }
      const step=stageChange(op,route.duration,positions,options);
      step.action=route.action;
      if(actions.length>1)step.actions=actions;
    }
    const api={
      cut(key,map,place,poses,cam=[480,228,1]){
        if(arguments.length>5)fail('give each actor an individual position');
        start(key);
        if(!map||!place)fail('missing location');
        cast={};
        stageChange('cut',420,poses,{map,place,cam});
      },
      enter(key,id,pos,ms,opts){
        start(key);actor(id);
        if(cast[id])fail('already present '+id);
        stageChange('enter',ms,{[id]:pos},opts);
      },
      exit(key,id,ms){
        start(key);present(id);
        stageChange('exit',ms,{},{remove:[id]});
      },
      walk:(...args)=>travel('walk',...args),
      run:(...args)=>travel('run',...args),
      stepBack:(...args)=>travel('stepBack',...args),
      slide(key,id,to,ms,opts){
        start(key);
        if(!cast[id]||known(id))fail('expected visible prop '+id);
        stageChange('slide',ms,{[id]:to},opts);
      },
      act(key,id,kind,pos,ms,{alongside,...opts}={}){
        start(key);
        if(!['brace','lunge','recoil'].includes(kind))fail('invalid combat action '+id);
        if(alongside!==undefined&&(kind!=='recoil'||!alongside||typeof alongside!=='object'||
          Array.isArray(alongside)||Object.hasOwn(alongside,id)))fail('invalid recoil partner');
        const positions={[id]:pos,...alongside},actions=[];
        for(const [who,to] of Object.entries(positions)){
          present(who);
          const from=cast[who];
          if(opts.remove?.includes(who)||from[7]||!Array.isArray(to))fail('invalid combat action '+who);
          if(Math.hypot(to[0]-from[0],to[1]-from[1])>Math.abs(from[2])*.66)
            fail('combat action out of range '+who);
          actions.push({id:who,op:kind});
        }
        const step=stageChange('act',ms,positions,opts);
        step.action=actions[0];
        if(actions.length>1)step.actions=actions;
      },
      face(key,id,direction,ms=180){
        start(key);actor(id);
        const v=cast[id];
        if(!v||v[7]||!ScenarioMotion.directions.includes(direction))fail('invalid facing '+id);
        const [x,y,h,k,a]=v;
        const pos=[x,y,direction==='left'?-Math.abs(h):Math.abs(h),k,a,direction];
        stageChange('face',ms,{[id]:pos}).action={id,op:'face'};
      },
      strike(key,id,target,ms=900){
        start(key);visible(id);visible(target);
        const slot=ScenarioMotion.castIndex(rigs[id]);
        if(id===target||!cast[id]||!cast[target]||slot===null)fail('invalid strike '+id);
        if(!Number.isFinite(ms)||ms<250)fail('invalid strike duration');
        emit('strike',{ms,action:{op:'strike',id,target,slot}});
      },
      // Reactions are bound to the line, with no extra button press, wait
      // or save slot. The icon never supplies a speaker name.
      emote(id,kind,ms){
        const step=steps.at(-1);
        if(!['say','voice'].includes(step?.op)||step.emotion||step.reaction)fail('one reaction per line');
        visible(id);
        if(!cast[id])fail('reaction needs a single actor '+id);
        const mood=ScenarioMotion.emotion(id,kind,ms);
        if(!mood)fail('invalid reaction');
        step.emotion=mood;
      },
      pose(key,id,sprite,ms,opts){
        start(key);const pos=cast[id];
        if(!pos)fail('cannot pose '+id);
        const {height=pos[2],angle=0}=opts??{};
        // Akane's sustained thank-you has an authored six-cel bow.
        const sustained=sprite==='bow'&&pos[3]==='akane'&&opts?.hold===true;
        if(Object.hasOwn(ActorPoses.duration,sprite)&&!sustained){
          const rig=rigs[id]||pos[3];
          if(!known(id)||!IdleSprites.canFace(rig)||angle||pos[4]||height!==pos[2]||opts?.remove?.includes(id))
            fail('invalid posture '+id);
          if(['rise','wake'].includes(sprite)&&!pos[7]||pos[7]&&['nod','bow','fall'].includes(sprite))
            fail('invalid posture transition '+id);
          const step=stageChange('pose',ms??ActorPoses.duration[sprite],
            {[id]:[pos[0],pos[1],height,rig,0,pos[5]]},opts);
          step.posture={id,kind:sprite};
          const held=ActorPoses.held[sprite];
          if(held){
            cast[id][7]=held;
            step.cast[id].posture=held;
          }
          return;
        }
        if(pos[7])fail('stand up before posing '+id);
        if(Object.hasOwn(ScenarioMotion.gestures,sprite)){
          const rig=rigs[id]||pos[3],hold=opts?.hold??true;
          if(!known(id)||!Number.isInteger(ScenarioMotion.poseSlot(rig)))fail('no pose sheet for '+id);
          if(['up','down'].includes(pos[5])||angle||pos[4]||height!==pos[2])
            fail('basic pose needs a fixed side view '+id);
          if(typeof hold!=='boolean'||opts?.remove?.includes(id))fail('invalid hold or removal '+id);
          const clip=ScenarioMotion.gesture(id,rig,sprite,pos[6],hold);
          const step=stageChange('pose',ms??clip.total,{[id]:[pos[0],pos[1],height,rig,0,pos[5]]},opts);
          step.gesture=clip;
          if(hold&&sprite!=='idle'){
            cast[id][6]=sprite;
            step.cast[id].stance=sprite;
          }
          return;
        }
        stageChange('pose',ms,{[id]:[pos[0],pos[1],height,sprite,angle]},opts);
      },
      stage(key,ms,poses,opts){start(key);stageChange('stage',ms,poses,opts)},
      pause(key,ms){start(key);stageChange('pause',ms,{})},
      camera(key,cam,ms){start(key);stageChange('camera',ms,{},{cam})},
      say:(...args)=>speak('say',...args),
      voice:(...args)=>speak('voice',...args),
      offer:(...args)=>handoff('offer',...args),
      receive:(...args)=>handoff('receive',...args),
      give:(...args)=>handoff('give',...args),
      put(key,item,owner,ms,poses,opts){
        start(key);const obj=owned(item,owner);
        if(obj.offered||!Object.hasOwn(poses,item))fail('invalid placement '+item);
        delete obj.owner;
        obj.placed=poses[item].slice(0,2);
        Object.assign(stageChange('put',ms,poses,opts),{item,owner});
      },
      open(key,item,owner,ms,poses,{afterExit,...opts}={}){
        start(key);const obj=owned(item,owner);
        if(obj.open||obj.offered)fail('cannot open '+item);
        if(afterExit&&!exited.has(afterExit))fail('must exit first '+afterExit);
        obj.open=true;
        for(const child of Object.values(objects))if(child.inside===item){
          delete child.inside;child.owner=owner;
        }
        Object.assign(stageChange('open',ms,poses,opts),{item,owner});
      },
      visit(key,visit){start(key);emit('visit',{visit})},
      choice(key,body,label,flag){
        start(key);if(!body||!label)fail('missing choice');
        emit('choice',{body,options:[flag?[label,'',flag]:[label]]});
      },
      battle(key,{id,foes,...options}){
        start(key);
        if(!id||!foes?.length)fail('incomplete battle');
        const fighters=['hero'];
        for(const [sprite,name,actor] of foes){
          visible(actor);
          if(!sprite||!name||fighters.includes(actor))fail('invalid foe');
          fighters.push(actor);
        }
        emit('battle',{encounter:{id,...options,foes:foes.map(([sprite,name])=>[sprite,name])},fighters});
      },
      shot(title,progress=1){
        const step=steps.at(-1);
        if(!step||step.shot||step.visit||!title||!(progress>=0&&progress<=1))fail('invalid storyboard marker');
        step.shot={title,progress};
      }
    };
    const source=[];
    const record=([op,fn])=>[op,(...args)=>{
      const result=fn(...args);
      source.push({op,args:copy(args),pos:steps.length-1});
      return result;
    }];
    write(Object.fromEntries(Object.entries(api).map(record)));
    if(steps[0]?.op!=='cut')fail('first command must be a cut');
    for(const [id,item] of Object.entries(objects))if(item.offered)fail('unresolved offer '+id);
    const scene={title,stage,scripted:true,version:2,steps};
    if(spec.onFinish)scene.onFinish=spec.onFinish;
    calls.set(scene,{source,definition:copy({...spec,stage,title,actors,props,items,rigs,marks})});
    return scene;
  }
  return {define,history:scene=>calls.get(scene)?.history,calls:scene=>copy(calls.get(scene)?.source||[]),
    definition:scene=>copy(calls.get(scene)?.definition||{})};
})();
