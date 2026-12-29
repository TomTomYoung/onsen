// Verify the game entry point, not just the gallery. No save is written to the user's browser.
'use strict';
const { chromium }=require('playwright');
const assert=require('node:assert/strict');
const { pathToFileURL }=require('node:url');
const path=require('node:path');
(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try {
    const p=await b.newPage({viewport:{width:1280,height:800}});
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../index.html'))).href);
    await p.click('#q-begin');await p.click('#q-drill');
    await p.waitForFunction(()=>fight?.practice);
    await p.evaluate(()=>{field.scene.pause();if(Battle.modeName()==='オート')Battle.mode()});
    await p.keyboard.press('Space');
    const moves=['quick','pierce','charge','recover'];
    for (const [i,id] of moves.entries()){
      await p.click('[data-slot="'+i+'"]');
      await p.click('[data-move="'+id+'"]');
    }
    assert.deepEqual(await p.evaluate(()=>{
      Commands.migrate();
      const bottom=document.querySelector('.st-desc').getBoundingClientRect().top;
      if ([...document.querySelectorAll('.st-list button')].some(b=>b.getBoundingClientRect().bottom>bottom)) throw Error('Hidden skill');
      return Commands.layout(fight.units[0]);
    }),moves);
    await p.keyboard.press('Space');
    const stats=await p.evaluate(()=>{
      const ok=(cond,msg)=>{if(!cond)throw Error(msg)};
      const fresh=structuredClone(fight);
      const ready=u=>Object.assign(u,{ready:fight.time,fill:1});
      function reset(){
        Object.assign(fight,structuredClone(fresh),{focus:0,action:null,aim:null,cast:0,ridge:false,species:null});
        const u=fight.units[0];
        S.commandSlots={}; S.activeSlots={};
        Object.assign(u,{x:355,y:282,target:'enemy',mp:6,trialWeapon:'bare'});
        ready(u);return u;
      }
      const advance=n=>{while(n>0){Battle.tick(Math.min(100,n));n-=100}};
      const seen=new Set(), draw=CanvasRenderingContext2D.prototype.drawImage;
      const sheets=new Map([['partyAttacks',art.partyAttacks],...WeaponAttacks.map(c=>[c.sheet,art[c.sheet]])]
        .map(([name,img])=>[img,name]));
      CanvasRenderingContext2D.prototype.drawImage=function(img,...args){
        if (sheets.has(img)){
          const [x,y,w,h]=args;
          ok(w===128&&h===112&&x>=0&&y>=0&&x+w<=img.width&&y+h<=img.height,'source rect');
          seen.add(sheets.get(img)+'/'+x+','+y);
        }
        return draw.call(this,img,...args);
      };
      const ctx=document.createElement('canvas').getContext('2d');
      const shots=new Set();
      for(const [i,clip] of AttackData.entries()){
        if(clip.study)continue; // Extra sheets are exercised in motion-catalog.cjs.
        const hero=i>30&&!clip.sheet, giant=i===30, id=clip.actorId??i;
        const h=reset(),u=hero?h:fight.units[1], sign=i%2?-1:1;
        if (!hero) {
          Object.assign(u,{id:giant?-2:id,role:giant?'giant':'friend',trialWeapon:clip.weapon||'bare'});
          if(!giant)ok(clip.actor===residents[id].name,'cast '+i);
        }else u.trialWeapon=clip.id;
        Object.assign(u,{x:480-125*sign,y:282,target:'enemy',mp:0});
        ready(u);Battle.input(String(u.slot+1));
        const hp=fight.hp,base=Commands.power(u);
        Battle.input('a');
        const a=fight.action;
        ok(a && a.pose===i && a.sign===sign,'wrong attack '+i);
        ok(a.contact===Math.round(1000*clip.contact/60),'timing '+i);
        const out=new Set();
        for(let t=0;t<120;t++){
          const temp={...a,elapsed:Math.round(t*1000/60)},pose=AttackArt.sample(temp);
          ok(pose.tick===t,'sample '+i+' '+t);
          out.add(pose.frame);
          AttackArt.draw(ctx,a,pose,80,110);
        }
        ok(out.size===25,'skipped frame '+i);
        advance(a.contact-1);
        ok(fight.hp===hp&&!a.struck&&AttackArt.sample(a).tick<clip.contact,'early hit');
        advance(1);
        const hit=fight.fx.find(e=>e.impact);
        ok(a.struck && hit && hit.x===a.impactX && hit.y===a.impactY && AttackArt.sample(a).tick===clip.contact,'missed impact '+i);
        ok(fight.hp===hp-base && u.dealt===base && u.mp===(clip.weapon==='bat'?2:1),'damage '+i);
        shots.add(a.pose);
        // A serialized action must not replay damage on recovery.
        fight.action=JSON.parse(JSON.stringify(a));
        advance(a.hold+a.back);
        ok(!fight.action&&fight.hp===hp-base&&u.dealt===base&&u.x===480-125*sign&&u.y===282,'return '+i);
      }
      CanvasRenderingContext2D.prototype.drawImage=draw;
      let u=reset();
      const bind=(slot,id)=>Commands.equip(u,slot,id);
      bind(1,'charge');bind(2,'recover');bind(3,'quick');
      const original=fight.hp;
      Battle.input('s');ok(u.charged,'charge');
      ready(u); Battle.input('s');ok(u.actions===1&&u.fill===1,'double charge');
      u.hp=u.max-3;const milk=fight.drink;
      Battle.input('d');ok(u.hp===u.max&&u.mp===4&&fight.drink===milk&&u.charged,'recovery');
      ready(u); Battle.input('d');ok(u.mp===4&&u.ready!==null,'full HP');
      const box=fight.props.find(p=>p.type==='heal');
      Object.assign(box,{x:u.x,y:u.y});u.target=box.id;
      Battle.input('a');ok(box.spent&&u.charged,'prop consumed charge');
      ready(u);u.target='enemy';Battle.input('f');
      ok(fight.action.quick&&u.mp===3&&u.fill===.5,'quick');
      advance(1000);ok(u.charged&&fight.hp===original-9&&u.fill===.5,'quick recovery');
      ready(u);Battle.input('a');advance(2000);
      ok(!u.charged&&fight.hp===original-9-24,'charged');
      ready(u);Battle.input('a');advance(2000);
      ok(fight.hp===original-9-24-12,'charge repeated');
      u=reset();bind(1,'pierce');u.mp=1;
      Battle.input('s');ok(u.ready!==null&&u.mp===1&&!fight.action,'insufficient energy');
      u.mp=2;u.fill=.99;u.ready=null;Battle.input('s');u.x=25;advance(50);
      ok(u.mp===2&&!u.queue&&!fight.action,'range cancellation');
      u=reset();bind(1,'pierce');
      Object.assign(fight,{ridge:true,species:20,escorts:[],props:[]});
      Battle.input('s');advance(2000);
      ok(u.dealt===15&&u.mp===4,'armor pierce');
      ready(u);Battle.input('a');advance(2000);
      ok(u.dealt===15+7,'armor ignored by normal strike');
      u=reset();bind(1,'charge');u.trialWeapon='fire';
      Object.assign(fight.escorts[0],{x:555,y:240});
      Battle.input('s');ready(u);Battle.input('a');advance(fight.action.contact);
      ok(u.dealt===34+17,'charged fire damage '+u.dealt);
      // Each enemy applies its own affinity. The charged multiplier
      // remains exclusive to the first target, even across a save.
      u=reset();bind(1,'charge');u.trialWeapon='fire';
      fight.enemy.affinity={fire:150};
      Object.assign(fight.escorts[0],{x:555,y:240,affinity:{fire:50}});
      Battle.input('s');ready(u);Battle.input('a');advance(fight.action.contact-1);
      ok(u.dealt===0,'early elemental hit');
      fight.action=JSON.parse(JSON.stringify(fight.action));u.trialWeapon='katana';
      advance(1);
      ok(u.dealt===51+9&&fight.escorts[0].hp===31,'per-target fire damage '+u.dealt);
      advance(600);ok(u.dealt===60,'repeat damage');
      u=reset();u.trialWeapon='nailBat';
      Object.assign(fight,{ridge:true,species:20,escorts:[],props:[]});
      fight.enemy.affinity={puncture:150};
      Battle.input('a');advance(2000);
      ok(u.dealt===20,'puncture should still respect armor '+u.dealt);
      // When Mio is equipped, close techniques must not switch to the
      // personal towel sheet. Throwing a bottle must leave the fist empty.
      for (const id of ['knife','sword','stick','shinai','katana','bat','pipe','nailBat','fire','sling']) for (const skill of ['quick','pierce']) {
        reset();u=fight.units[1];
        Object.assign(u,{x:605,y:253,mp:6,target:'enemy',trialWeapon:id});
        ready(u);bind(0,skill);Battle.input('2');Battle.input('a');
        const a=fight.action;
        const expected={knife:34,sword:35,stick:35,shinai:35,katana:35,bat:36,pipe:36,nailBat:36}[id];
        ok(a?.slot===1&&a.pose===expected&&!a.weapon&&!a.projectile,'personal weapon returned '+skill);
        ok(a.hand===(['sling','fire'].includes(id)?null:id),'wrong close weapon '+id);
        advance(a.contact);
        ok(a.sign===-1&&a.struck&&fight.escorts[0].hp===40,'wrong mirrored strike');
        advance(a.hold+a.back);
      }
      return [shots.size,seen.size];
    });
    assert.deepEqual(stats,[37,925]);assert.deepEqual(errors,[]);
    console.log('37 full-body attacks, 925 atlas cells, hit and return, 4 skills, MP, armor, charge, splash and cancellation OK');
  } finally {await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
