'use strict';
// All reads are on one local origin so we can inspect the *decoded* WebP cells.
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const origin='http://localhost:8173';
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const p=await browser.newPage(),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.route('**/*',route=>{
      const u=new URL(route.request().url()),file=path.resolve(root,'.'+decodeURIComponent(u.pathname));
      if(u.origin!==origin||!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort();
      return route.fulfill({path:file});
    });
    await require('./open-game.cjs')(p,origin+'/index.html');
    await p.waitForSelector('.ak-entry');
    const result=await p.evaluate(async()=>{
      const check=(ok,why)=>{if(!ok)throw Error(why)};
      field.game.loop.sleep();
      el('restart').hidden=true;
      const canvas=document.createElement('canvas');
      canvas.width=canvas.height=128;
      const c=canvas.getContext('2d',{willReadFrequently:true});
      const cells=new Set(),pixels=new Set();
      const actors=['hero',...Array.from({length:30},(_,i)=>'w'+(i+1)),'child',...ScenarioMotion.supporting,
        ...Array.from({length:24},(_,i)=>'q'+i),'normal','control','e2','shiro','invader',
        'punk','tanuki','alien','drone','broken','little','pal','puddle','swollen'];
      check(actors.length===142,'roster');
      for(const [row,key] of actors.entries()){
        check(IdleSprites.resolve(key,true)===row,'identity '+key);
        for(const back of [false,true]){
          for(const run of [false,true])for(let frame=0;frame<4;frame++){
            const a=GaitSprites.source(row,frame,run,back);
            check(a.row===row&&art[a.key]?.naturalWidth>=a.x+a.w&&art[a.key].naturalHeight>=a.y+a.h,'sheet '+row);
            const id=[a.key,a.x,a.y].join('/');
            check(!cells.has(id),'alias '+id);cells.add(id);
            c.clearRect(0,0,128,128);
            c.drawImage(art[a.key],a.x,a.y,a.w,a.h,0,0,128,128);
            const px=c.getImageData(0,0,128,128);
            let count=0,edge=0,sum=0;
            for(const [i,n] of new Uint32Array(px.data.buffer).entries()){
              if(n>>>24>140){
                count++;
                if(i%128===0||i%128===127||i<128||i>=127*128)edge++;
              }
              sum=(Math.imul(31,sum)+n)>>>0;
            }
            check(count>260&&edge<2,'extent '+id+' '+count+' '+edge);
            check(!pixels.has(sum),'duplicate '+id);
            pixels.add(sum);
          }
        }
      }
      // Run the real story compiler and painter for each identity. Confirm
      // that the waiting clock on either side of a move still owns the actor.
      await AkaneArt.load();
      const watching=[],idleDraw=IdleSprites.draw,moveDraw=GaitSprites.draw;
      IdleSprites.draw=function(ctx,assets,row,idle,...args){
        const ok=idleDraw(ctx,assets,row,idle,...args);
        if(ok)check(args[2]===142,'idle stature '+row);
        if(ok)watching.push(['idle',row,idle.phase,args[5],args[4]]);
        return ok;
      };
      GaitSprites.draw=function(ctx,assets,row,tick,x,y,h,left,run,...args){
        const ok=moveDraw(ctx,assets,row,tick,x,y,h,left,run,...args);
        if(ok)check(h===142,'moving stature '+row);
        if(ok)watching.push([run?'run':'walk',row,left,args[0]]);
        return ok;
      };
      for(const [row,rig] of actors.entries()){
        const scene=Scenario.define({stage:'route',title:'移動',actors:{a:'役'},rigs:{a:rig}},s=>{
          s.cut('start','play','広場',{a:[162,340,142]});
          s.pause('still',1000);
          s.walk('out','a',{to:[739,340]});
          s.run('back','a',{to:[162,340]});
          s.pause('stop',1000);
          s.face('north','a','up');
          s.pause('waitNorth',350);
          s.walk('away','a',{to:[162,235]});
          s.say('restNorth','a','ひと休み');
          s.run('further','a',{to:[162,110]});
          s.stage('hold',800,{},{music:'battle'});
          s.face('turn','a','down');
        });
        const [,still,out,back,stop,north,wait,away,line,further,hold,turn]=ScenarioPlayer.rehearse(scene).beats;
        watching.length=0;
        for(const b of [still,out,back,stop])ScenarioPlayer.draw(c,b,.4,1234,0,5089);
        check(watching.length===4&&watching.every(a=>a[1]===row)&&
          watching.map(a=>a[0]).join()==='idle,walk,run,idle'&&watching[0][2]===watching[3][2]&&
          !watching[1][2]&&watching[2][2],'handoff '+rig+' '+JSON.stringify(watching));
        watching.length=0;
        for(const [beat,t] of [[north,1],[wait,.4],[away,0],[away,.55],[away,1],
          [line,.2],[further,0],[further,.55],[further,1],[hold,.3],[turn,1]]){
          ScenarioPlayer.draw(c,beat,t,1234,0,5089);
        }
        check(watching.length===11&&watching.every((a,i)=>a[1]===row&&!!a[3]===(i<10))&&
          watching.map(a=>a[0]).join()==='idle,idle,idle,walk,idle,idle,idle,run,idle,idle,idle'&&
          !watching[9][4]&&!watching[10][4]&&watching[1][2]===watching[5][2],
          'north '+rig+' '+JSON.stringify(watching));
      }
      IdleSprites.draw=idleDraw;GaitSprites.draw=moveDraw;
      S.area=0;S.x=720;S.y=342;S.buddy=0;S.followers=[1,2];S.mio.fused=true;S.wins[1]=2;
      field.populate();lock=false;route=null;motion=[];
      const party=[field.player,...field.partners];
      const trace=[];
      for(const [moving,sprint] of [[false,false],[true,false],[true,true],[true,false],[false,false]]){
        keys={ArrowRight:moving,Shift:sprint};
        for(let j=0;j<5;j++){
          const before={x:S.x,y:S.y},old=stepCount?fieldGait:0;
          field.tick(1000+trace.length*16,16);
          const d=dist(S,before);
          check(moving===(d>.1),'position '+d+' '+S.x+','+S.y);
          if(moving)check(Math.abs(fieldGait-GaitSprites.advance(old,16))<1e-7,'phase reset');
          for(const [row,a] of party.entries()){
            const k=a.sprite.texture.key;
            if(moving){
              const cell=GaitSprites.source(row,fieldGait,sprint);
              check(k.startsWith([cell.key,cell.y,cell.x,''].join('_')),'party '+row+' '+k);
            }else check(k.startsWith(row?'cycleIdle0_'+row*288+'_':'cycleHero0_0_'),'stop '+k);
            check(a.sprite.scaleX===a.sprite.scaleY,'stretch '+k);
          }
          trace.push(party[0].sprite.texture.key);
        }
      }
      const draw=GaitSprites.draw,seen=new Set();
      GaitSprites.draw=function(ctx,assets,row,frame,x,y,h,left,sprint,...args){
        const ok=draw(ctx,assets,row,frame,x,y,h,left,sprint,...args);
        if(ok&&ctx.canvas.closest?.('#combat'))seen.add(row+'-'+sprint);
        return ok;
      };
      Battle.town(1);
      Battle.key('ArrowRight',true);
      for(let i=0;i<6;i++)Battle.tick(30);
      Battle.key('Shift',true);
      for(let i=0;i<8;i++)Battle.tick(30);
      check(seen.has('0-false')&&seen.has('0-true'),'battle movement '+[...seen]);
      // A northward sprint settles into the rear battle stance. Enemies
      // below the hero use their own backs even while the hero is moving.
      const ready=new Set();
      IdleSprites.draw=function(ctx,assets,row,pose,x,y,h,left,battle,rear,...rest){
        const ok=idleDraw(ctx,assets,row,pose,x,y,h,left,battle,rear,...rest);
        if(ok&&battle&&rear&&ctx.canvas.closest?.('#combat'))ready.add(row);
        return ok;
      };
      const hero=fight.units[0];
      Object.assign(fight.enemy,{x:hero.x,y:hero.y+150});
      Battle.key('ArrowRight',false);
      Battle.key('ArrowUp',true);
      for(let i=0;i<4;i++)Battle.tick(25);
      Battle.key('ArrowUp',false);
      for(let i=0;i<8;i++)Battle.tick(25);
      check(ready.has(0)&&ready.has(133),'battle rear '+[...ready]);
      return {sheets:GaitSprites.names.length,cells:cells.size,pixels:pixels.size,stories:actors.length,party:party.length,frames:trace.length};
    });
    assert.deepEqual(errors,[]);
    assert.equal(result.cells,2272);
    console.log('Gait atlas, field transitions and combat OK',result);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
