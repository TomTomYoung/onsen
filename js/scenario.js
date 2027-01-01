'use strict';
// Authoring API. Lower one ordered script to plain story commands. No DOM,
// timers or game globals here: the proof reader can clone the result as JSON.
const Scenario = (()=>{
  // Retain the author calls beside the script. They never enter save data
  // or proof exports. shot() annotates the preceding cue without advancing it.
  const calls=new WeakMap();
  const valid=id=>typeof id==='string'&&/^[a-zA-Z][\w.-]*$/.test(id);
  const copy=o=>JSON.parse(JSON.stringify(o));
  // A command has one public name. Overloads preserve older, unkeyed scripts.
  const commands=Object.freeze('cut enter exit walk run stepBack slide act face strike emote pose stage camera pause say voice offer receive give put open visit choice battle shot field move screen task label jump record'.split(' '));
  const literal={
    cut:a=>typeof a[0]==='object',say:a=>typeof a[2]!=='string',
    choice:a=>Array.isArray(a[1]),pause:a=>typeof a[0]==='number',battle:a=>typeof a[0]==='object'
  };
  function validate(steps){
    if(!steps.length)throw Error('空の場面です。');
    const labels=new Set();
    for(const {label} of steps)if(label){
      if(labels.has(label))throw Error('ラベルが重複しています。 '+label);
      labels.add(label);
    }
    for(const [i,step] of steps.entries()){
      if(step.q){
        const {remaining,...q}=step.q;
        const lines=[];
        for(let j=i;j<steps.length&&lines.length<remaining;j++)if(steps[j].q)lines.push(steps[j]);
        if(lines.length!==remaining||lines.some((s,n)=>s.q?.remaining!==remaining-n))
          throw Error('会話の残り行数が合いません。 '+(i+1));
        q.talk=lines.map(s=>s.focus==null?[s.who,s.body]:[s.who,s.body,s.focus]);
        step.q=q;
      }
      for(const dest of [step.to,...(step.options||[]).map(o=>o[1])]){
        if(typeof dest==='string'&&dest&&!labels.has(dest))throw Error('移動先がありません。 '+dest);
      }
    }
  }
  // Resolve the same numbered tracks as the episode renderer, including twins.
  function castFor(shot){
    const cast={};
    for(const item of (shot.actors||'').split(' ')){
      const [data,...extra]=item.split('~'),[code,x,y,h,z]=data.split(',');
      if(!code)continue;
      const k=code.replace(/[-*!^?+]/g,'');
      let id=k,n=1;
      while(cast[id])id=k+'_'+(++n);
      cast[id]={k,code,x:+x,y:+y,h:+h||0,z:+z||0,extra:extra.join('~')};
    }
    return cast;
  }
  function build(spec,write,settings,fragment){
    const {person,chapter,history,...header}=spec;
    const scripted=person==null||spec.mode==='cues';
    if(person!=null&&(!Number.isInteger(person)||person<1||person>30||!Number.isInteger(chapter)||chapter<1))
      throw Error('person、chapter、stage、title を確認してください。');
    const {stage,title,props=[],items={},marks={}}=spec;
    const actors={...(typeof spec.actors==='object'?spec.actors:{}),...spec.performers};
    const rigs={...spec.rigs};
    const steps=[],keys=new Set(),names={...actors},objects=copy(items),exited=new Set();
    const register=(id,rig,name=id)=>{
      if(props.includes(id))return;
      actors[id]??=name;names[id]??=actors[id];rigs[id]??=rig;
    };
    const resident=spec.performers?.heroine||settings?.names?.[person-1]||'ヒロイン';
    if(person){
      register('hero','hero','悠介');register('heroine','w'+person,resident);
      register('H','hero','悠介');register('F','w'+person,resident);
    }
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
      // A one-line display name never renames the actor or changes its track.
      if(as!=null&&typeof as!=='string')fail('invalid speaker name');
      const who=as??names[id];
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
        }else if(reaction==='cryOut'&&rig==='child'&&v[3]==='child'){
          step.reaction={id,kind:reaction,ms:SpriteCycles.durationMs,loop:true};
        }else if(reaction==='startled'&&rig==='hero'&&v[2]>0){
          step.reaction={id,kind:reaction,ms:SpriteCycles.durationMs};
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
      act(key,id,kind,pos,ms=SpriteCycles.durationMs,{alongside,...opts}={}){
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
          // The costume owns the animation. 'pro', 'rush', 'swing' and
          // 'recoil' in older manuscripts are poses, not different actors.
          const rig=[from[3],rigs[who],to[3]].find(IdleSprites.canFace);
          if(!rig)fail('no combat sprites for '+who);
          const row=IdleSprites.resolve(rig,true);
          const dir=to[5]||(['rush','swing','recoil','punch'].includes(to[3])?'left':
            to[2]==null?from[5]|| (from[2]<0?'left':'right'):to[2]<0?'left':'right');
          actions.push({id:who,op:kind,row,dir});
        }
        const step=stageChange('act',ms,positions,opts);
        for(const {id,row,dir} of actions){
          const v=step.cast[id];
          v.combatRow=row;
          v.dir=dir;
          cast[id][5]=dir;
          if(kind==='brace')v.guarding=true;
        }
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
      strike(key,id,target,ms=SpriteCycles.durationMs){
        start(key);visible(id);visible(target);
        const slot=ScenarioMotion.castIndex(rigs[id]);
        if(id===target||!cast[id]||!cast[target]||slot===null)fail('invalid strike '+id);
        if(!Number.isFinite(ms)||ms<100)fail('invalid strike duration');
        emit('strike',{ms,action:{op:'strike',id,target,slot}});
      },
      // Reactions are bound to the line, with no extra button press, wait
      // or save slot. The icon never supplies a speaker name.
      emote(id,kind,ms){
        const step=steps.at(-1);
        if(!(step&&('who' in step||['say','voice'].includes(step.op)))||step.emotion||
          (step.reaction&&step.reaction.id!==id))fail('one reaction per line');
        visible(id);
        if(!cast[id])fail('reaction needs a single actor '+id);
        const mood=ScenarioMotion.emotion(id,kind,ms);
        if(!mood)fail('invalid reaction');
        // A mark on a sustained reaction may follow its clock until the line advances.
        if(step.reaction?.loop&&ms===undefined)Object.assign(mood,{loop:true,ms:step.reaction.ms});
        step.emotion=mood;
      },
      pose(key,id,sprite,ms,opts){
        start(key);const pos=cast[id];
        if(!pos)fail('cannot pose '+id);
        const {height=pos[2],angle=0}=opts??{};
        // One timed gesture, two independent cast slots. Neither actor holds
        // the contact pose into the next line or changes their saved mark.
        if(sprite==='embrace'){
          const partner=opts?.partner;
          visible(id);visible(partner);
          const child=cast[partner];
          if(pos[3]!=='akane'||child[3]!=='child'||pos[2]>=0||child[2]<=0||
             [pos,child].some(v=>v[4]||v[6]||v[7]||v[5]&&v[5]!==(v[2]<0?'left':'right'))||
             opts?.remove?.length||opts?.hold||angle||height!==pos[2])
            fail('embrace needs Akane facing Mugi');
          const scale=Math.abs(pos[2])/144;
          if(Math.abs(child[2]-109*scale)>1||Math.abs(pos[0]-child[0]-92*scale)>14*scale||
              Math.abs(child[1]-pos[1]-9*scale)>8*scale)
            fail('move Mugi beside Akane before embrace');
          const step=stageChange('pose',ms??2*SpriteCycles.durationMs,{},opts);
          step.embrace={id,partner};
          return;
        }
        // Akane has separate four-cel sequences to enter, hold and leave the bow.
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
    const source=[];
    let shared=scripted,base={},mixed=false;
    // Resolve native positions before a keyed performance. Never introduce
    // an extra cut or a new checkpoint merely to switch command syntax.
    function native(step,op){
      if(op==='cut'||step.layout||person===1&&!shared&&(step.q||step.view)){
        shared=false;cast={};base={};heights.clear();camera=step.cam||[480,254,1];
        if(person>=3){
          const view=settings?.layouts?.[step.layout||spec.layout]||spec;
          if(typeof view.actors==='string')for(const [id,v] of Object.entries(castFor(view))){
            const rig=v.k==='H'||v.k==='P'?'hero':v.k==='F'||v.k==='B'?'w'+person:v.k;
            const h=v.h||98;
            register(id,rig);
            cast[id]=[v.x,v.y,v.code.includes('-')?-h:h,rig,0];
          }
        }else if(person===1){
          const q=step.q;
          cast.hero=[q?Math.min(480,q.x||480):348,q?Math.min(352,q.y||320):350,106,'hero',0];
          cast.heroine=[628,346,-106,'w1',0];
        }
      }
      if(step.cam)camera=step.cam;
      if(typeof step.cast==='string')for(const part of step.cast.split(',')){
        if(!part)continue;
        if(part[0]==='-'){delete cast[part.slice(1)];continue}
        const [tag,...data]=part.split(' '),[id,key]=tag.split(':');
        const [x,y,h=cast[id]?.[2]??88]=data.map(Number),k=key||cast[id]?.[3]||id;
        register(id,k);cast[id]=[x,y,h,k,0];
      }
      for(const [id,x,y,pose,height] of [...(step.move||[]),...(step.direction?.move||[])]){
        if(x===null){delete cast[id];continue}
        const v=cast[id],k=rigs[id]||pose||id;
        register(id,k);cast[id]=[x,y,height||v?.[2]||98,k,0];
      }
      if(!shared)base={...cast};
    }
    function track(key){
      if(!key||cast[key]||shared)return key;
      const other={hero:'H',heroine:'F',H:'hero',F:'heroine'}[key];
      return other&&cast[other]?other:key;
    }
    function plain(op,args){
      const step=ops[op](...args);
      if('ms' in step&&(!Number.isFinite(step.ms)||step.ms<=0))throw Error('invalid duration');
      if('body' in step&&typeof step.body!=='string')throw Error('台詞は文字列で指定してください。');
      if(step.options&&(!Array.isArray(step.options)||!step.options.length||step.options.some(a=>!Array.isArray(a))))
        throw Error('選択肢を確認してください。');
      if(step.q&&(!Number.isInteger(step.q.remaining)||step.q.remaining<1))throw Error('会話の残り行数を確認してください。');
      const moves=op==='move'&&(step.direction?.move||step.move);
      const portable=moves&&(shared||scripted||person<=2||moves.some(([id])=>id==='hero'||id==='heroine'));
      // Keep existing episode moves on their native tracks. Portable moves
      // use the same gait and scale checks as walk(), even on a field map.
      if(portable){
        const changes={},actions=[];
        step.take={};
        for(const [key,x,y,pose,height] of moves){
          const id=track(key),old=cast[id];
          if(!old)fail('absent actor '+id);
          if(base[id]&&!shared)step.take[id]=base[id];
          if(x===null){delete cast[id];changes[id]=null;exited.add(id);continue}
          if(height&&Math.abs(height)!==Math.abs(old[2]))fail('actor height changed '+id);
          if(known(id)&&(x!==old[0]||y!==old[1])){
            const route=ScenarioMotion.compile('walk',id,rigs[id]||old[3],old,[x,y],{ms:step.ms},fail);
            actions.push(route.action);
            position(id,route.pos);
          }else{
            position(id,[x,y,old[2],pose||old[3]]);
            if(x!==old[0]||y!==old[1])actions.push({op:'slide',id});
          }
          const [,,h,k,a,dir]=cast[id];
          changes[id]={x,y,h,k,a,dir};
        }
        step.cast=changes;
        if(actions.length)step.action=actions[0];
        if(actions.length>1)step.actions=actions;
        mixed=true;
      }else native(step,op);
      if(scripted||shared||portable||op==='screen'&&step.flash){
        mixed=true;
        const cue='cmd.'+source.length;
        start(cue);
        Object.assign(step,{op,cue,world:copy({names,items:objects})});
        if(op==='screen'&&step.flash)step.fx=['flash',480,224];
      }
      steps.push(step);
    }
    function command(op,args){
      if(!api[op]||literal[op]?.(args))plain(op,args);
      else{
        if(op==='cut'){
          shared=true;base={};
          // Do not allow height changes within a continuous performance.
        }
        // H/F are the printed episode tracks. hero/heroine are portable names.
        const id=track;
        const a=args.slice();
        if(!shared){
          if(['walk','run','stepBack','act','face','strike','pose','say','voice','exit'].includes(op))a[1]=id(a[1]);
          if(op==='strike')a[2]=id(a[2]);
          if(op==='emote')a[0]=id(a[0]);
        }
        if(person&&op==='cut')for(const [who,pos] of Object.entries(a[3]||{})){
          if(!known(who)&&!props.includes(who)&&pos[3])register(who,pos[3]);
        }
        if(person&&op==='enter'&&!known(a[1])&&a[2]?.[3])register(a[1],a[2][3]);
        api[op](...a);
        const step=steps.at(-1);
        if(!scripted){
          mixed=true;
          if(!shared){
            const ids=new Set([...Object.keys(step.cast||{}),step.actor,step.emotion?.id,
              step.action?.id,step.action?.target,...(step.fighters||[])]);
            if(op==='emote'&&!step.op){
              step.op=source.at(-1).op;
              step.cue='cmd.'+(source.length-1);
            }
            step.take??={};
            for(const who of ids)if(who&&base[who])step.take[who]=base[who];
            step.world??=copy({names,items:objects});
          }
        }
      }
      source.push({op,args:copy(args),pos:steps.length-1});
    }
    write(Object.fromEntries(commands.map(op=>[op,(...args)=>command(op,args)])));
    if(scripted&&steps[0]?.op!=='cut')fail('first command must be a cut');
    validate(steps);
    for(const [id,item] of Object.entries(objects))if(item.offered&&!fragment)fail('unresolved offer '+id);
    const scene=scripted?{title,stage,scripted:true,version:2,steps}:{...header,steps};
    if(mixed||person===1&&steps.some(s=>s.encounter||s.task||s.record))scene.common=true;
    if(spec.onFinish)scene.onFinish=spec.onFinish;
    calls.set(scene,{source,definition:spec,history});
    return scene;
  }
  // The API input may stop while an item is being offered. A manuscript
  // must still complete every handoff. Never append a receive command.
  const define=(spec,write,settings)=>build(spec,write,settings,false);
  const fragment=(spec,write,settings)=>build(spec,write,settings,true);
  return {define,fragment,commands,castFor,history:scene=>calls.get(scene)?.history,calls:scene=>copy(calls.get(scene)?.source||[]),
    definition:scene=>copy(calls.get(scene)?.definition||{})};
})();
