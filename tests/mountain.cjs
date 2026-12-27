const {chromium}=require('playwright');
const {resumeSave}=require('./resume.cjs');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const assert=require('node:assert/strict');
const url=pathToFileURL(path.resolve(process.argv[2]||path.join(__dirname,'../index.html'))).href;
(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROME||undefined});
  const p=await b.newPage({viewport:{width:960,height:636}});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  try{
    await p.goto(url);
    await p.click('#q-begin');
    const sheet=require('node:fs').readFileSync(path.join(__dirname,'../assets/ridgeFoes.webp'),'base64');
    const check=await p.evaluate(async data=>{
      const atlas=new Image();atlas.src='data:image/webp;base64,'+data;await atlas.decode();
      const q=S.mio.run;
      const assert=(v,msg)=>{if(!v)throw Error(msg);};
      S.rate=0;S.time=535;
      Object.assign(q,{map:'woods',x:1440,y:2130,step:'climb',talk:[],after:'',ally:true});
      const all=[],found=new Set();
      for(const [map,[w,h]] of Object.entries(Mountain.zones)){
        q.map=map;
        [q.x,q.y]=Mountain.arrival(map);
        MioField.tick(0,0);
        const list=Mountain.objects(q);
        const seen=new Set(),cols=Math.ceil(w/10);
        const pending=[[q.x,q.y].map(v=>Math.round(v/10))];
        while(pending.length){
          const [a,b]=pending.pop(),key=b*cols+a;
          if(seen.has(key)||!MioField.pass(10*a,10*b))continue;
          seen.add(key);
          pending.push([a-1,b],[a+1,b],[a,b+1],[a,b-1]);
        }
        for(const o of list){
          const k=Math.round(o.y/10)*cols+Math.round(o.x/10);
          assert(seen.has(k),map+' unreachable '+o.id);
          if(o.kind==='robot')found.add(o.species);
        }
        if(Ridges[map]){
          assert(w===2880&&h===2400,map);
          // Four walkers must fit at a fresh entrance, after a saved game and
          // while turning on the same walkable path used by click navigation.
          const checkParty=(leader,trail)=>{
            const team=[leader,...hikingParty(leader,trail,3,MioField.pass)];
            assert(team.length===4,map+' party');
            for(const [i,p] of team.entries()){
              assert(MioField.pass(p.x,p.y),map+' off trail');
              assert(team.slice(0,i).every(a=>Math.abs(a.x-p.x)>=52||Math.abs(a.y-p.y)>=88),
                map+' party overlap');
            }
          };
          checkParty(q,[]);
          for(const lane of Ridges[map].lanes){
            const trail=[];
            let before={x:lane[0][0],y:lane[0][1]};
            for(const [x,y] of lane.slice(1)){
              const a=before;
              const count=Math.ceil(Math.hypot(x-a.x,y-a.y)/12);
              for(let k=1;k<=count;k++){
                const p={x:a.x+(x-a.x)*k/count,y:a.y+(y-a.y)*k/count,dir:direction(x-a.x,y-a.y)};
                recordTrail(trail,p,p.dir,before,340);
                checkParty(p,trail);
                before=p;
              }
            }
          }
          for(const n of list.filter(n=>n.kind==='site'||n.link===5)){
            const p=MountainArt.landmark(n);
            assert(p.x-p.w/2>=0&&p.x+p.w/2<=w&&p.y-p.h>=0&&p.y<=h,map+' cropped '+n.id);
            assert(p.w<=(n.link===5?520:360),map+' upscaled '+n.id);
          }
          assert(seen.size>20000,map+' reachable area');
          assert(list.filter(n=>n.kind==='robot'&&!n.optional).length===15,map+' packs');
          assert(list.filter(n=>n.kind==='chest').length===9,map+' loot');
          for(const o of list.filter(n=>n.kind==='robot')){
            const i=o.species, canvas=document.createElement('canvas');
            canvas.width=200;canvas.height=180;
            const c=canvas.getContext('2d');
            c.drawImage(atlas,i%6*200,Math.floor(i/6)*180,200,180,0,0,200,180);
            const alpha=c.getImageData(0,0,200,180).data.filter((_,j)=>j%4===3);
            assert(alpha[0]===0 && alpha.filter(x=>x>100).length>3000,o.label);
          }
        }
        all.push(...list);
      }
      const stations=all.filter(n=>n.link===5).map(MountainArt.landmark);
      assert(stations.length===2&&stations[0].w===stations[1].w&&stations[0].w>210,'cabin size');
      assert(MountainArt.fieldWidth.length===MountainCombat.list.length,'field sizes');
      assert(MountainArt.fieldWidth[0]===56&&MountainArt.width[0]===100,'separate field and battle art');
      assert(art.ridgeSoil.width===960&&!art.mountWoods&&!art.mountTrail&&!art.mountVents,'native terrain');
      assert(!Mountain.pass('trail',1440,1200),'river');
      assert(Mountain.pass('trail',1440,904)&&Mountain.pass('trail',1440,1502),'bridges');
      assert(all.filter(o=>o.kind==='hidden').length===12,'hidden');
      assert(all.filter(o=>o.kind==='link'&&o.upper).length===6,'links');
      assert(found.size===23,'species '+[...found]);
      const visitors=[];
      for(const [who,map] of [[4,'woods'],[17,'woods'],[20,'trail'],[28,'vents']]){
        let slot;
        for(let day=0;day<7;day++){
          const e=scheduleFor(who,day*1440).find(row=>row.mount);
          if(e){slot=day*1440+arrivalTime(e)+1;break;}
        }
        S.time=slot;q.map=map;
        const o=Mountain.objects(q).find(o=>o.id==='resident'+who);
        assert(o,'visitor '+who);
        visitors.push(o.label);
      }
      S.time=1180;q.map='woods';
      assert(Mountain.objects(q).find(n=>n.species===23),'gang');
      S.time=520;
      assert(!Mountain.objects(q).find(n=>n.species===23),'day');
      return [found.size,visitors];
    },sheet);
    console.log('Both bridges and all areas reachable',check);
    await p.evaluate(()=>{
      const q=S.mio.run;
      const at=(map,id)=>{
        Object.assign(q,{map,talk:[],after:'',menu:null,ignore:null});
        const o=Mountain.objects(q).find(o=>o.id===id);
        if(!o)throw Error(map+' '+id);
        Object.assign(q,{x:o.x,y:o.y});
        MioField.tick(0,0);
        MioField.key('a',true);
        MioField.key('a',false);
        if(fight)throw Error('Unexpected fight at '+id);
      };
      for(const map of Object.keys(Mountain.zones)){
        if(map==='lodge')at(map,'ledger');
        for(const o of Mountain.objects({...q,map}).filter(o=>['hidden','chest'].includes(o.kind))){
          at(map,o.id);
          if(o.kind==='hidden'){
            if(q.map!==o.id)throw Error('no room '+o.id);
            at(o.id,'find');
            at(o.id,'back');
            if(q.map!==map||q.x!==o.x||q.y!==o.y)throw Error('lost return '+o.id);
          }
        }
      }
      if(!q.gloves || S.mountain.loot.length!==27 || S.mountain.secrets.length!==12)throw Error(JSON.stringify(S.mountain));
      for(const [i,[,a,z]] of Mountain.shortcuts.entries()){
        at(z[0],'link'+i+'1');
        if(!S.mountain.links.includes(i))throw Error('locked '+i);
        at(a[0],'link'+i+'0');
        if(q.map!==z[0]||q.x!==z[1]||q.y!==z[2])throw Error('wrong landing '+i);
      }
      at('woods','shop');
      if(!q.talk.length)throw Error('early shop');
      at('trail','falls');
      if(q.map!=='grotto')throw Error('grotto');
      at('grotto','outside');if(q.map!=='trail')throw Error('grotto exit');
      at('vents','inn');
      if(q.map!=='lodge')throw Error('lodge');
      at('lodge','outside');if(q.map!=='vents')throw Error('lodge exit');
      at('woods','camp');
      MioField.tick(0,0);
    });
    await p.click('[data-do=night]');
    assert(await p.evaluate(()=>Mountain.night()&&S.mio.run.beaten.length===0));
    await p.reload();await resumeSave(p);
    assert.deepEqual(await p.evaluate(()=>[S.mountain.loot.length,S.mountain.secrets.length,S.mountain.links.length]),[27,12,6]);
    console.log('27 loot, 12 secrets, 6 links, two interiors, camp and reload OK');
    const checked=await p.evaluate(()=>{
      const q=S.mio.run;S.time=530;
      const attacks=new Set(),objects=new Set();
      const tick=ms=>{while(ms>0){Battle.tick(Math.min(ms,100));ms-=100;}};
      for(let i=0;i<24;i++){
        if(i===23)S.time=1180;
        const map=i===22?'grotto':i===23||i===21||i<7?'woods':i<14?'trail':'vents';
        Object.assign(q,{map,talk:[],menu:null,step:'climb',hp:32,energy:6});
        const o=Mountain.objects(q).find(n=>n.species===i);
        if(!o)throw Error('missing '+i);
        Object.assign(q,{x:o.x,y:o.y+50});
        Battle.story(o.id,o);
        const f=fight,h=f.units[0],prop=f.props[0];
        if(!MioField.pass(prop.x+f.cam.x,prop.y+f.cam.y))throw Error('tool inaccessible '+o.id);
        if(f.species===19)f.escorts[0].hp-=5,f.hp-=5;
        if(f.species===14)f.hp-=5;
        f.cast=f.period-10;
        tick(860);
        if(!f.turn || f.turn<2)throw Error('stuck '+i);
        if(i===0||i===13)if(!f.escorts[0])throw Error('no reinforcement');
        if(i===10&&!f.units[1].swallowed)throw Error('no swallow');
        if(i===12&&!h.bound)throw Error('no net');
        if(i===3&&!h.poison)throw Error('no poison');
        if(i===1&&!f.stolen)throw Error('no theft');
        attacks.add(i);
        h.target=prop.id;
        h.ready=f.time;h.fill=1;
        if(h.bound)tick(2300);
        if(f.action)tick(900);
        if(dist(h,prop)>240)throw Error('tool out of reach '+o.id+' '+dist(h,prop));
        Battle.input('a');
        tick(220);
        if(!prop.spent)throw Error('unused tool '+i+' '+prop.tool);
        objects.add(prop.tool);
        if(i===22&&!(f.dryUntil>f.time))throw Error('not drained');
        if(i===16&&!f.escorts[0])throw Error('no split');
        Battle.reset();q.duel=null;
      }
      return [attacks.size,objects.size];
    });
    assert.deepEqual(checked,[24,11]);
    console.log('24 combatants and all 11 objects used in running battles');
    for(const [map,id] of [['woods','monkey'],['grotto','char']]){
      await p.evaluate(([map,id])=>{
        S.time=543;
        const q=S.mio.run;
        Object.assign(q,{map,hp:32,energy:6,talk:[],menu:null});
        const target=Mountain.objects(q).find(n=>n.id===id);
        Object.assign(q,{x:target.x,y:target.y+57});
        MioField.tick(0,20);MioField.key('a',true);MioField.key('a',false);
        if(fight.id!==id)throw Error('boss '+id);
        if(id==='char'){
          fight.units[0].target=fight.props[0].id;Battle.input('a');
          for(let i=0;i<8;i++)Battle.tick(100);
        }
        save();
      },[map,id]);
      await p.reload();await resumeSave(p);
      await p.waitForFunction(id=>fight?.id===id,id);
      assert.equal(await p.evaluate(()=>{
        const h=fight.units[0];
        for(let j=0;j<410&&!fight.result;j++){
          if(!h.queue&&!fight.action){
            h.target=fight.id==='char'&&!fight.props[0].spent?fight.props[0].id:'enemy';
            Battle.input(h.target==='enemy' && h.mp>=3?'d':'a');
          }
          Battle.tick(100);
        }
        return fight.result;
      }),'won');
      await p.keyboard.press('a');
      assert(await p.evaluate(id=>S.mountain.bosses.includes(id),id));
    }
    await p.evaluate(()=>{
      const q=S.mio.run;
      Object.assign(q,{map:'woods',x:2520,y:355,talk:[],after:''});
      MioField.tick(0,0);MioField.key('a',true);
      if(q.menu!=='milk')throw Error('shop closed');
      Object.assign(q,{map:'trail',x:252,y:1170,menu:null,beaten:['b'],taken:['gloves']});
      delete q.ridgeVersion;
      save();
    });
    await p.reload();await resumeSave(p);
    assert.deepEqual(await p.evaluate(()=>[S.mio.run.x,S.mio.run.y,S.mio.run.beaten]),[828,1698,['b']]);
    await p.evaluate(()=>{
      Object.assign(S.mio,{joined:true,morning:true,fused:true});
      Object.assign(S.mio.run,{kind:'hike',step:'explore',map:'woods',x:1440,y:2240});
      MioField.tick(0,0);
    });
    await p.keyboard.press('a');
    await p.waitForFunction(()=>!lock&&!S.mio.run);
    await p.keyboard.press('a');
    await p.locator('#overlay').getByRole('button',{name:'ロープウェイで山頂駅へ'}).click();
    assert.deepEqual(await p.evaluate(()=>[S.mio.run.map,S.mio.run.kind,S.mountain.bosses.length]),['vents','hike',2]);
    await p.keyboard.press('a');
    await p.click('[data-do=descend]');
    await p.waitForFunction(()=>!lock&&!S.mio.run);
    assert.deepEqual(errors,[]);
    console.log('Optional bosses, shop reopening, old save, summit travel after the main story OK');
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1);});
