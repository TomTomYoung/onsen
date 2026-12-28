// Resolve actual combat actions at the last preview tick and on both sides of contact.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const p=await browser.newPage({viewport:{width:1280,height:800}}), errors=[];
    p.on('pageerror',err=>errors.push(err.message));
    p.setDefaultTimeout(9000);
    await p.goto(pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../index.html'))).href);
    await p.click('#q-begin');
    await p.waitForFunction(()=>S.mio.run?.after==='ring');
    await p.keyboard.press('b');
    await p.waitForSelector('.cb-target');
    await p.evaluate(()=>{field.scene.pause();if(Battle.modeName()==='オート')Battle.mode()});
    await p.keyboard.press('Space');
    await p.keyboard.press('2');
    await p.click('#status [data-slot="3"]');
    await p.locator('#status .st-list button').filter({hasText:'かばう'}).click();
    await p.keyboard.press('Space');
    await p.evaluate(()=>{
      const ok=(b,msg)=>{if(!b)throw Error(msg)};
      Commands.migrate();
      ok(Commands.layout(fight.units[1])[3]==='cover','save equipped command');
      const initial=structuredClone(fight);
      function setup(){
        Object.assign(fight,structuredClone(initial),{turn:1,cast:0,aim:null,action:null});
        Object.assign(fight.enemy,{x:740,y:270});
        fight.units.forEach((u,i)=>Object.assign(u,{x:210+i*220,y:i<2?270:370,path:[],queue:null,cover:null,fill:1,ready:fight.time}));
        return fight.units;
      }
      const step=ms=>{while(ms>0){Battle.tick(Math.min(ms,100));ms-=100}};
      function fire(victim=0,heavy=false,enemy=-1){
        fight.cast=fight.period-20;
        fight.aim={slot:victim,heavy,enemy};
        step(20);
        return fight.action;
      }
      function arm(u){
        Battle.input(String(1+u.slot));Battle.input('f');
        ok(u.cover==='input','command enters stance');
      }
      const a={x:30,y:40},b={x:0,y:0};
      ok(!AttackLine.cross(a,b,a,30)&&!AttackLine.cross(a,b,b,30)&&!AttackLine.cross(a,a,b,30),'endpoints');
      ok(AttackLine.cross(a,b,{x:11,y:23},5)?.distance===25,'diagonal tangent');
      ok(!AttackLine.cross(a,b,{x:10,y:23},5),'outside tangent');
      let [h,g,t]=setup();
      ok(!fire().intercept,'standing alone is not a guard');
      [h,g,t]=setup();
      arm(g);Battle.input('x');
      ok(!g.cover&&!fire().intercept,'cancel');
      [h,g,t]=setup();
      arm(g);Object.assign(h,{evasion:75,guard:true,shield:true});
      const before=[h.hp,g.hp,h.taken,g.taken,h.hits,g.hits].join();
      let hit=fire();
      ok(hit.intercept?.slot===1&&hit.victim===0&&hit.targetX===460,'freeze first point');
      step(hit.contact-1);
      ok(g.cover&&!hit.struck&&fight.turn===1,'no early use');
      fight.action=structuredClone(hit);
      step(1);
      ok(!g.cover&&fight.turn===2&&fight.action.struck,'spend one stance');
      ok(h.evasion===75&&h.guard&&h.shield,'protect target resources');
      ok([h.hp,g.hp,h.taken,g.taken,h.hits,g.hits].join()===before,'no damage or hits');
      fight.action=structuredClone(fight.action);
      step(hit.hold+hit.back);
      ok(!fight.action&&fight.turn===2&&fight.fx.filter(x=>x.deflect).length===1,'no duplicate on resume');
      ok(!fire().intercept,'one deflection only');
      for(const [x,y] of [[400,301],[200,270],[741,270]]){
        [h,g]=setup();arm(g);Object.assign(g,{x,y});
        const hp=h.hp;
        hit=fire();step(hit.contact);
        ok(!hit.intercept&&h.hp<hp&&g.cover,'miss or outside finite segment');
      }
      [h,g]=setup();arm(g);hit=fire(0,true);step(hit.contact);
      ok(!hit.intercept&&g.cover&&h.taken>0,'heavy passes through');
      [h,g]=setup();arm(g);ok(!fire(1).intercept,'cannot cover self');
      for(const prop of [{hp:0},{bound:1e6},{swallowed:1e6}]){
        [h,g]=setup();arm(g);Object.assign(g,prop);ok(!fire().intercept,'incapacitated guard');
      }
      [h,g,t]=setup();arm(g);Object.assign(t,{x:580,y:270,cover:'input'});
      hit=fire();step(hit.contact);
      ok(hit.intercept.slot===2&&g.cover&&!t.cover,'first in attacker order');
      [h,g,t]=setup();arm(g);Object.assign(t,{x:180,y:270});
      Object.assign(fight.escorts[0],{x:755,y:270});
      Object.assign(fight.enemy,{y:140});
      hit=fire(2,false,-2);step(hit.contact);
      ok(hit.intercept.slot===1&&hit.victim===2&&!t.taken,'escort vs non-hero');
      [h,g]=setup();arm(g);g.x=292;g.y=337;fight.cast=fight.period-1000;step(20);
      ok(fight.aim?.slot===0&&!AttackLine.first(fight,fight.enemy,h),'open lane');
      Battle.key('ArrowUp',true,false);step(300);Battle.key('ArrowUp',false,false);
      ok(AttackLine.first(fight,fight.enemy,h)?.slot===1,'walk into preview '+[g.x,g.y,g.cover,fight.focus,fight.pin]);
      h.y=132;step(20);ok(!fire().intercept,'follow final target position');
      // A guard also stops the consequences of an intercepted mountain attack.
      for(const species of [3,5,9,12,18]){
        [h,g,t]=setup();arm(g);
        MountainCombat.setup(fight,{species,tool:1,pack:[]},(id,type,name,label,x,y)=>({id,type,name,label,x,y}));
        fight.max=fight.hp;
        hit=fire();step(hit.contact);
        ok(hit.intercept?.slot===1&&!h.poison&&!h.bound&&!h.taken&&!g.taken,'mountain contact '+species);
        fight.ridge=false;
      }
      [h,g,t]=setup();Object.assign(h,{x:430,y:260});Object.assign(g,{x:200,y:260});
      Commands.equip(h,3,'cover');arm(h);
      hit=fire(1);step(hit.contact);
      ok(hit.intercept.slot===0&&hit.victim===1&&!g.taken,'hero protects an ally');
      // The CPU giant has to walk into position, too.
      [h,g]=setup();h.hp=15;Object.assign(g,{x:260,y:354,id:-2,role:'giant'});
      for(const other of fight.units.slice(2))other.hp=0;
      fight.cast=fight.period-1450;Battle.mode();step(20);
      ok(g.cover==='cpu'&&g.y===354,'giant starts off the line');
      const start={x:g.x,y:g.y};step(100);
      ok(dist(start,g)>0&&dist(start,g)<=21,'normal walking speed');
      step(1330);ok(fight.action?.intercept?.slot===1,'giant walks to interception');
      const q={map:'spring',step:'cover',after:'saveLife',talk:[['悠介','……お願いします。','land']]};
      const shot=SpringStage.transition(q,420),effect=BattleSound.effect,beats=[];
      try{
        BattleSound.effect=id=>beats.push(id);
        for(const age of [0,1569,1570,1571,2689,2690,2690,3450]){
          SpringStage.advanceShot(shot,420+age);
          ok(beats.length===Number(age>=1570)+Number(age>=2690),'two heartbeats, no replay');
        }
      }finally{BattleSound.effect=effect}
      ok(shot.until===3870&&beats.join()==='heartbeat,heartbeat'&&q.talk[0][2]==='land','save cursor');
      ok(SpringStage.beamStop({x:434,y:329})&&!SpringStage.beamStop({x:360,y:330}),'beam segment');
    });
    assert.deepEqual(errors,[]);
    console.log('Cover: UI, movement, geometry, escorts, one contact, resume, special beam and two heartbeats OK');
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
