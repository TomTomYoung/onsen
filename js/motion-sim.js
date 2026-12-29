'use strict';
// This page owns a separate, throwaway combat context. No save/load code,
// field scene, party clock or progress menu is mounted here.
const art={}, S={experience:{},mio:{run:{dry:true}},akane:{done:true},gear:Weapons.fresh(),commandSlots:{},coins:100};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const direction=(x,y)=>Math.abs(x)>Math.abs(y)?(x>0?1:3):y<0?2:0;
const level=id=>Growth.at(S.experience[id]||0);
const StatusMenu={open:()=>false},Milk={amount:(hp,max)=>Math.max(0,Math.min(30,max-hp))};
const MotionSim=(()=>{
  const pad=n=>String(n).padStart(2,'0');
  const allies=[{name:'悠介',id:-1,role:'hero',first:'悠介'},
    ...residents.map(r=>({...r,role:'friend'})),{name:'巨人',id:-2,role:'giant',first:'巨人'}]
    .map((v,i)=>({...v,code:pad(i),group:'ally'}));
  const extras=[
    ['slime','排水溝のスライム','体当たり',7],['giant','裏山の巨人','鉄拳',10],
    ['invader','誘拐犯の宇宙人','怪光線',11],['drone','円盤の警備機','電撃',5],
    ['tanuki','タヌキ','しっぽ払い',4],['punk','子分','体当たり',5]
  ].map(([key,name,move,power],i)=>({key,name,move,power,side:i>=4}));
  const enemies=[...foes,...extras,...MountainCombat.list.map(([name,,power,move],species)=>
    ({key:'ridge'+species,name,power,move,species}))]
    .map((v,i)=>({...v,code:'e'+pad(i+1),first:v.name,group:'enemy'}));
  const cast=allies.concat(enemies), row=(key,name,desc)=>({key,name,desc});
  function actions(a,weapon='bare'){
    if(a.group==='enemy'){
      const moves=[row('act','通常攻撃','赤い予告線に沿って味方１人を狙う。')];
      if([0,13,14,16,19].includes(a.species)){
        moves.push(row('skill',a.move,({0:'遠吠えで野良犬を呼ぶ。',13:'円盤の警備機を呼ぶ。',14:'傷ついた温泉ザルが湯で体力を回復する。',16:'悠介の投石でHPが63％以下になり、もう１体が現れる。',19:'傷ついた警備機を修理する。'})[a.species]));
        moves.push(row('heavy','大技','防御で受けると反撃できる攻撃。'));
      }else moves.push(row('skill',a.move,a.species===10?'仲間をのみ込み、しばらく行動できなくする。':'大技の予告から命中までを再生。'));
      if(a.key==='giant')moves.push(row('smash','地点攻撃','排水直後、予告した場所に拳をたたきつける。'));
      if(a.species===11)moves.push(row('rage','激怒','悠介の投石でHPが半分以下になり、攻撃力と攻撃頻度が上がる。'));
      return moves;
    }
    const u={...a,trialWeapon:weapon}, defs=Commands.catalog(u,true);
    const list=Object.entries(defs).map(([id,c])=>({...c,key:c.cover?'cover':id,command:id}));
    if(a.role==='hero')list.splice(2,0,{...Commands.catalog(u,false).skill,key:'before',command:'skill'});
    const skill=list.find(v=>v.key==='skill');
    if(a.role==='giant')skill.desc='敵１体に22ダメージ。';
    if(a.role==='hero'){
      skill.desc='合体後の固有技。通常攻撃の威力の２倍に４を加える。';
      list.find(v=>v.key==='before').desc='合体前の固有技。通常攻撃の威力に７を加える。';
    }
    if(a.role==='friend')skill.desc=['悠介のHPを16回復する。','敵１体に20ダメージ。','範囲内の味方が次に受けるダメージを半減する。','悠介の気合を３回復する。'][a.skill];
    list.find(v=>v.key==='cover').desc='敵と味方の間に入る。射線が水色に変わった位置で通常攻撃を一度弾く。';
    list.find(v=>v.key==='dodge').desc='通常攻撃を75％の確率で回避する。回避に成功した例を再生。';
    list.find(v=>v.key==='guard').desc='大技を防いで反撃する。通常攻撃は被害を４分の１に抑える。';
    const order=['act','skill','before','guard','cover','dodge','throw','sweep','item','quick','pierce','charge','recover','claw','cannon','tsubame'];
    return list.sort((x,y)=>order.indexOf(x.key)-order.indexOf(y.key));
  }
  function fighter(a,slot,x,y,weapon='bare'){
    return {role:a.role,name:a.first,id:a.id,slot,x,y,trialWeapon:weapon,hp:100,max:100,mp:6,ms:10000,
      fill:0,ready:null,path:[],queue:null,walk:0,step:0,blink:0,taken:0,hits:0,dealt:0,actions:0,dir:1};
  }
  function scene(a,move,weapon,affinity){
    S.coins=100;
    const k=move.key,hostile=a.group==='enemy',foe=hostile?a:enemies[weapon==='cuffs'?1:0];
    const cover=k==='cover',special=k==='skill',swallow=foe.species===10;
    const reactive=(special&&a.species===16)||k==='rage';
    const aid=!hostile&&special&&a.role==='friend'&&a.skill!==1;
    const solo=aid||k==='item'||k==='recover'||k==='charge',support=cover||aid||swallow;
    const rule=k==='act'&&!hostile?WeaponRules.of(weapon):null;
    const wide=cover||k==='cannon'||k==='throw'||!!rule?.flight;
    // Frame comparisons start at a distance reachable by the shortest item.
    // The game's actual equipment range still belongs to each weapon.
    const range=k==='act'&&!hostile?
      Math.min(...WeaponMotion.of(weapon).members.map(id=>Weapons.byId[id].range)):move.range;
    const gap=hostile?290:cover?334:wide?306:k==='sweep'?144:Math.min(range||208,200)-10;
    const at=480-gap/2, y=257;
    let u=fighter(hostile?allies[0]:a,0,solo?aid?389:480:at,y,weapon);
    const units=[u];
    if(support){
      const partner=a.role==='hero'||swallow?allies[1]:allies[0];
      const other=fighter(partner,1,cover?at:swallow?at+96:551,y);
      if(cover){u.x=477;u.y=310;}
      if(a.role==='friend'||a.role==='giant'){
        other.slot=0;u.slot=1;units.unshift(other);
      }else units.push(other);
    }
    const h=units[0];
    if(k==='item'||k==='recover')u.hp=44;
    if(!hostile&&k==='act')u.mp=0; // Leave space to compare the MP gained per hit.
    if(aid){h.hp=60;h.mp=1;}
    const f={id:foe.key,name:foe.name,move:foe.move,damage:foe.power,enemy:{x:480+gap/2,y},hp:300,max:300,
      units,focus:u.slot,pin:true,period:6500,time:0,cast:0,turn:1,aim:null,action:null,drink:1,
      props:[],escorts:[],fx:[],index:foe.key==='boss'?3:0,released:true,practice:false,story:false,
      species:foe.species,ridge:foe.species!=null};
    if(aid)f.enemy.x=470; // Use the midpoint as a facing cue for two allies.
    function extra(key,name,x,py,species,hp=70,max=hp){
      f.escorts.push({key,name,x,y:py,species,hp,max,damage:foe.power,move:foe.move});
      f.hp+=hp;f.max+=max;
    }
    if(foe.side){
      f.hp=f.max=0;extra(foe.key,foe.name,f.enemy.x,y);
    }else if(k==='sweep'){
      extra('punk','子分',at-148,y+4);
    }else if(k==='cannon'){
      f.enemy.x-=90;extra('punk','子分',f.enemy.x+162,y);
    }else if(rule?.radius){
      extra('punk','子分',f.enemy.x+67,y-58);
    }else if(f.ridge&&[0,13].includes(foe.species)&&!special){
      extra('ridge','仲間',f.enemy.x+82,y-54,foe.species);
    }else if(f.ridge&&foe.species===19&&special){
      extra('ridge','警備機',f.enemy.x-125,y,18,37,70);
    }else if(foe.species===14&&special)f.hp-=42;
    if(rule&&affinity){
      for(const enemy of [f.enemy,...f.escorts])enemy.affinity={...affinity};
    }
    const target=cover?units.find(v=>v!==u):swallow?units[1]:u;
    const defend=['guard','dodge','cover'].includes(k);
    const incoming=(hostile&&!reactive)||defend;
    if(reactive)f.hp=k==='rage'?155:195;
    if(special&&[8,22].includes(a.species))f.hp-=52;
    const until=k==='smash'?2650:cover?1310:hostile?850:1000;
    const plan={slot:target.slot,enemy:foe.side?-2:-1,heavy:k==='guard'||(hostile&&k!=='act')};
    if(k==='smash')Object.assign(plan,{x:target.x,y,r:91,smash:true});
    if(incoming){f.aim=plan;f.cast=f.period-until;}
    if(k==='claw'){f.aim=plan;f.cast=f.period-1350;}
    if(!hostile||reactive){
      S.mio.fused=k!=='before';
      const command=reactive?'throw':move.command;
      const row=[command,...['act','guard','skill','item'].filter(k=>k!==command)];
      S.commandSlots={[u.id]:[row.slice(0,4)]};
      u.target='enemy';
    }
    return {f,u,target,solo,hostile,wide,until,incoming,reactive};
  }
  // Run the real input, targeting, lunge, damage and counter code once.
  // Seeking only reads captured frames. It never pays costs or repeats a hit.
  function record(a,key,weapon='bare',affinity=null){
    if(key!=='act'||a.group==='enemy')weapon='bare';
    const move=actions(a,weapon).find(c=>c.key===key);
    if(!move)throw Error('Unknown motion '+a.code+'/'+key);
    const state=scene(a,move,weapon,affinity), {f,u,hostile,incoming,until}=state;
    const saved=fight,frames=[],events=[],marks=[],originals={};
    const windup=key==='cover'?170:370;
    let duration=incoming?until+1490:1820;
    const effectNames=['swing','effect','impact','enemy'];
    const note=(time,label)=>marks.push({time,label});
    fight=f;
    try{
      for(const fn of effectNames){
        originals[fn]=BattleSound[fn];
        BattleSound[fn]=(...args)=>events.push({time:f.time,fn,args:structuredClone(args)});
      }
      for(let t=0;t<=duration;t+=10){
        if(t)Battle.tick(10);
        if((!hostile||state.reactive)&&t===windup){
          u.fill=1;u.ready=t;
          Battle.input('a');
          if(f.action?.pose!=null)duration=Math.max(duration,t+f.action.contact+f.action.hold+f.action.back+250);
          if(!u.actions)throw Error('Command failed '+a.code+'/'+key);
          if(key==='dodge')u.evasion=100; // show the successful branch
          note(t,f.action?'発動':move.name);
        }
        if(key==='cover'&&t===510)u.path=[{x:u.x,y:state.target.y}];
        const act=f.action;
        if(act&&act.elapsed===0)note(t,act.counter?'反撃':act.slot<0?'攻撃':'踏み込み');
        if(act?.launch!=null&&act.elapsed>=act.launch&&act.elapsed<act.launch+10)note(t,'発射');
        if(f.fx.some(e=>e.born===t&&e.activation))note(t,'補助');
        if(f.fx.some(e=>e.born===t&&(e.impact||e.deflect))){
          note(t,state.reactive?move.name:key==='cover'?'弾く':key==='dodge'?'回避':act?.riposte?'防ぐ':act?.counter?'反撃命中':'命中');
        }else if(hostile&&t===until&&!act&&!state.reactive)note(t,key==='smash'?'命中':move.name);
        if(t&&frames.at(-1).action&&!act)note(t,'戻り');
        frames.push(structuredClone(f));
      }
    }finally{
      for(const fn of effectNames)BattleSound[fn]=originals[fn];
      fight=saved;
    }
    const impact=marks.find(m=>state.reactive?m.label===move.name:['弾く','回避','命中','防ぐ','補助'].includes(m.label))||marks[0];
    return {...state,a,move,frames,events,marks,duration,impact};
  }
  return {cast,allies,enemies,actions,record};
})();
