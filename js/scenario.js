'use strict';
// Authoring API. Lower one ordered script to plain story commands. No DOM,
// timers or game globals here: the proof reader can clone the result as JSON.
const Scenario = (()=>{
  // Retain the author calls beside the script. They never enter save data
  // or proof exports. shot() annotates the preceding cue without advancing it.
  const calls=new WeakMap();
  const valid=id=>typeof id==='string'&&/^[a-zA-Z][\w.-]*$/.test(id);
  const copy=o=>JSON.parse(JSON.stringify(o));
  function define({stage,title,actors,props=[],items={}},write){
    const steps=[],keys=new Set(),names={...actors},objects=copy(items),exited=new Set();
    const known=id=>Object.hasOwn(actors,id);
    let cast={},linked={},camera,at='setup';
    const fail=msg=>{throw Error(stage+'/'+at+' '+msg)};
    const actor=id=>{if(!known(id))fail('unknown actor '+id)};
    const present=id=>{
      actor(id);
      if(!Object.hasOwn(cast,linked[id]||id))fail('offstage actor '+id);
    };
    function visible(id){
      present(id);
      const [x,y,h]=cast[linked[id]||id];
      const [cx,cy,z]=camera;
      const left=Math.max(0,Math.min(960-960/z,cx-480/z));
      const top=Math.max(0,Math.min(536-456/z,cy-228/z));
      if(x<left||x>left+960/z||y<top||y-Math.abs(h)>top+456/z)fail('speaker outside camera '+id);
    }
    if(!stage||!title)fail('missing scene identity');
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
      const command={cue:at,op,...attrs,world:copy({names,items:objects,linked})};
      steps.push(command);
      return command;
    }
    // Coordinates are feet. A pose array is [x,y,height,sprite,rotation].
    function position(id,pos){
      if(!valid(id)||(!known(id)&&!props.includes(id)))fail('unknown track '+id);
      if(!Array.isArray(pos))fail('missing position '+id);
      const [x,y,h=cast[id]?.[2]??88,sprite,angle]=pos;
      if(![x,y,h,angle??0].every(Number.isFinite)||!h||sprite!=null&&!valid(sprite))fail('invalid pose '+id);
      cast[id]=[x,y,h,sprite||cast[id]?.[3]||id,angle??cast[id]?.[4]??0];
      exited.delete(id);
      return id+(sprite?':'+sprite:'')+' '+[x,y,h,angle].filter(n=>n!=null).join(' ');
    }
    function stageChange(op,ms,poses,options={}){
      const {cam,remove=[],group={},lanes,order,sound,fx,music,map,place}=options;
      if(!Number.isFinite(ms)||ms<=0)fail('invalid duration');
      if(cam&&(!Array.isArray(cam)||cam.length!==3||!cam.every(Number.isFinite)||cam[2]<1))fail('invalid camera');
      if(cam)camera=cam;
      const tracks=[];
      for(const id of remove){
        if(!Object.hasOwn(cast,id))fail('missing track '+id);
        delete cast[id];exited.add(id);tracks.push('-'+id);
      }
      for(const [id,pos] of Object.entries(poses)){
        delete linked[id];
        tracks.push(position(id,pos));
      }
      for(const [id,parent] of Object.entries({...linked,...group})){
        actor(id);
        if(!Object.hasOwn(cast,parent))delete linked[id];
        else if(cast[id])fail('duplicate actor in composite '+id);
        else linked[id]=parent;
      }
      for(const id of Object.keys(group))present(id);
      return emit(op,{ms,cast:tracks.join(','),...copy({cam,lanes,order,sound,fx,music,map,place})});
    }
    function speak(op,key,id,body,{as,reveal={}}={}){
      start(key);
      if(op==='say')visible(id);else actor(id);
      if(typeof body!=='string'||!body.trim())fail('empty dialogue');
      const who=op==='voice'?as??names[id]:names[id];
      for(const [person,name] of Object.entries(reveal)){
        actor(person);
        if(!name||!body.includes(name))fail('name must be introduced aloud '+person);
        names[person]=name;
      }
      emit(op,{actor:id,who,body});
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
    const api={
      cut(key,map,place,poses,cam=[480,228,1],group={}){
        start(key);
        if(!map||!place)fail('missing location');
        cast={};linked={};
        stageChange('cut',420,poses,{map,place,cam,group});
      },
      enter(key,id,pos,ms,opts){
        start(key);actor(id);
        if(cast[id]||linked[id])fail('already present '+id);
        stageChange('enter',ms,{[id]:pos},opts);
      },
      exit(key,id,ms){
        start(key);present(id);
        stageChange('exit',ms,{},{remove:[id]});
      },
      move(key,id,pos,ms,opts){
        start(key);
        if(!cast[id])fail('cannot move absent track '+id);
        stageChange('move',ms,{[id]:pos},opts);
      },
      face(key,id,direction,ms=180){
        start(key);
        if(!cast[id]||!['left','right'].includes(direction))fail('invalid facing '+id);
        const [x,y,h]=cast[id];
        stageChange('face',ms,{[id]:[x,y,Math.abs(h)*(direction==='left'?-1:1)]});
      },
      pose(key,id,sprite,ms,opts){
        start(key);const pos=cast[id];
        if(!pos)fail('cannot pose '+id);
        stageChange('pose',ms,{[id]:[...pos.slice(0,3),sprite]},opts);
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
        if(afterExit&&(!exited.has(afterExit)||linked[afterExit]))fail('must exit first '+afterExit);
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
      battle(key,{id,foe,enemy,hp=50,tell,defend,strike,weapon='bare',partner}){
        start(key);visible(foe);
        if(!id||!enemy||!tell||!defend||!strike||!Number.isFinite(hp)||hp<1)fail('incomplete battle');
        const duel={task:'duel',id,foe,weapon,music:'battle',stats:{enemy,hp,max:hp,life:90,energy:0},tell,defend,strike};
        if(partner){
          visible(partner.foe);
          if(foe===partner.foe)fail('duplicate foe');
          const saved=cast[foe];
          duel.partner={foe:partner.foe,enemy:partner.enemy,afterFirst:position(foe,partner.fallen)};
          duel.cast=position(foe,saved);
        }
        emit('battle',duel);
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
    const scene={title,stage,scripted:true,steps};
    calls.set(scene,source);
    return scene;
  }
  return {define,calls:scene=>copy(calls.get(scene)||[])};
})();
