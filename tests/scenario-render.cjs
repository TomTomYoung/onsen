'use strict';
// Inspect the actual Canvas output. Advancing the playhead, moving an unchanged
// sprite or letting a spectator blink cannot satisfy the combat assertions.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const page=await browser.newPage({viewport:{width:1366,height:820}}),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    const url=pathToFileURL(resolve(process.argv[2]||require.resolve('../scenario-editor.html'))).href;
    await require('./open-game.cjs')(page,url+'#api');
    await page.waitForSelector('#api-list button');
    const result=await page.evaluate(async()=>{
      const check=(ok,why)=>{if(!ok)throw Error(why)};
      const el=id=>document.getElementById(id);
      const choose=op=>document.querySelector('#api-list [data-op="'+op+'"]').click();
      const set=(id,v,event='change')=>{
        const field=el(id);field.value=v;field.dispatchEvent(new Event(event));
        check(!el('api-message').classList.contains('error'),v+' '+el('api-message').textContent);
      };
      function pixels(x,y,w,h){
        const ctx=el('si-screen').getContext('2d');
        const data=new Uint32Array(ctx.getImageData(x,y,w,h).data.buffer);
        let hash=0;
        for(const n of data)hash=(Math.imul(hash,31)+n)>>>0;
        return hash;
      }
      const names=new Map(Object.entries(window.ON_ART||{}).map(([id,url])=>[url,id]));
      const proto=CanvasRenderingContext2D.prototype,original=proto.drawImage;
      let cells=[];
      proto.drawImage=function(image,...args){
        if(args.length===8&&image.src){
          const sheet=names.get(image.src)||image.src.split('/').pop().split('.')[0];
          const {e:x,f:y,a}=this.getTransform();
          if(sheet!=='quietMouth')cells.push({sheet,x,y,a,src:args.slice(0,4).join(',')});
        }
        return original.call(this,image,...args);
      };
      const trials={brace:4,lunge:4,recoil:4};
      function testActor(k,id){
        choose('act');
        const hero=id==='hero',x=480,dir=hero?1:-1;
        set('api-actor',id);
        const ends=new Set();
        for(const [kind,length] of Object.entries(trials)){
          set('api-variant',kind);
          const tag=[k,id,kind].join('/');
          el('si-before').click();
          const frames=new Set(),images=new Set([pixels(x-75,206,150,161)]);
          let cell;
          for(let i=1;i<length;i++){
            cells=[];
            el('si-forwardframe').click();
            check(el('si-phase').textContent.includes((i+1)+' / '+length+' コマ'),tag+' step '+i);
            cell=cells.find(c=>Math.abs(c.x-x)<=51&&Math.abs(c.y-362)<2);
            check(cell&&Math.sign(cell.a)===dir,tag+' actor '+i+' '+JSON.stringify(cells));
            frames.add(cell.sheet+cell.src);
            images.add(pixels(x-75,206,150,161));
          }
          check(images.size===4&&frames.size===3,tag+' static '+images.size+'/'+frames.size);
          check(cell.x===x+dir*({brace:0,lunge:46,recoil:-50})[kind],tag+' feet');
          if(hero){
            const page=kind==='recoil'?6:5,line={brace:2,lunge:3,recoil:1}[kind];
            check(cell.sheet==='cycleHero'+page&&cell.src===[1080,line*320,360,320].join(','),tag+' hero');
          }else if(kind==='brace'){
            check(cell.sheet==='cycleIdle'+(k>>3)&&cell.src.startsWith('1008,'+(k%8*288)+','),tag+' guard');
          }else if(kind==='lunge'){
            const pose=hero?31:k-1;
            check(cell.sheet==='partyAttacks'&&cell.src===[pose%5*640+512,Math.floor(pose/5)*560+224,128,112].join(','),tag+' reach');
          }else{
            check(cell.sheet==='cyclePose'+(k>>3)&&cell.src===[144,(k%8*3+1)*144,144,144].join(','),tag+' reaction');
          }
          ends.add(pixels(x-75,206,150,161));
          for(let i=length-1;i>0;i--)el('si-backframe').click();
          check(el('si-time').value==='0',tag+' reverse');
        }
        check(ends.size===3,id+' identical endings');
      }
      try{
        testActor(0,'hero');
        for(let k=1;k<=30;k++){
          const field=el('se-person');
          field.value=k;await field.onchange({target:field});
          for(let i=0;i<300&&!document.querySelector("#api-list button");i++)await new Promise(requestAnimationFrame);
          check(document.querySelector('#api-list button'),'no menu '+k);
          testActor(k,'heroine');
        }
        // Isolate the active part of the screen for the examples, including
        // pre-existing caption/prop locations. A pause has no scripted change.
        const regions={
          cut:[12,16,180,150],enter:[405,210,150,160],exit:[405,210,150,160],
          walk:[501,214,191,153],run:[165,180,632,190],stepBack:[388,209,188,159],
          slide:[310,319,340,65],face:[407,208,150,159],strike:[330,205,261,160],
          emote:[344,20,271,188],pose:[372,205,216,166],stage:[261,200,440,173],
          camera:[5,5,150,120],say:[8,463,868,130],voice:[8,463,868,130],
          offer:[380,271,115,46],receive:[450,268,120,50],give:[385,254,184,60],
          put:[396,270,60,112],open:[399,222,52,52],
          field:[7,463,870,130],move:[264,204,354,170],screen:[22,32,160,160]
        };
        for(const [op,rect] of Object.entries(regions)){
          choose(op);
          if(op==='receive')set('si-cue','2');
          el('si-before').click();
          const frames=new Set([pixels(...rect)]);
          for(const t of [240,510,780,1000]){
            if(t===1000)el('si-after').click();else set('si-time',t,'input');
            frames.add(pixels(...rect));
          }
          const continuous=['cut','walk','run','stepBack','slide','strike','pose','camera','offer','receive','give','put','move','screen'];
          check(frames.size>=(continuous.includes(op)?3:2),op+' unchanged '+frames.size);
        }
        choose('emote');
        const moods=new Set();
        for(const btn of el('api-list').querySelectorAll('button[data-effect=emote]')){
          btn.click();set('si-time',500,'input');
          moods.add(pixels(346,0,270,208));
        }
        check(moods.size===12,'indistinguishable bubbles '+moods.size);
        for(const op of ['face','pose']){
          choose(op);
          for(const opt of [...el('api-variant').options]){
            set('api-variant',opt.value);
            el('si-before').click();
            const poses=new Set([pixels(383,197,194,180)]);
            for(const n of [90,310,535,760,980,1000]){
              set('si-time',n,'input');poses.add(pixels(383,197,194,180));
            }
            check(poses.size>1,op+' '+opt.value+' unchanged');
          }
        }
        // Typed edits must retain the same precondition as the selector.
        set('api-variant','wake');
        const wake=el('api-input').value;
        check(wake.includes('"sleep"'),'missing visible sleep');
        set('api-input',wake.replace(/"wake", \d+/, '"wake", 1150'),'input');
        el('api-run').click();
        check(!el('api-message').classList.contains('error'),'edited wake');
        el('si-before').click();const sleeping=pixels(383,197,194,180);
        el('si-after').click();check(sleeping!==pixels(383,197,194,180),'still asleep');
        choose('record');el('si-after').click();
        check(/checked.*→.*true/.test(el('si-state').textContent),'record '+el('si-state').textContent);
        choose('jump');check(el('si-state').textContent.includes('条件不成立'),'jump with no record');
        choose('label');check(el('si-state').textContent.includes('分岐先　end'),'label');
        choose('pause');
        const waiting=new Set();
        for(const t of [0,250,500,750,1000]){
          set('si-time',t,'input');
          waiting.add(pixels(209,100,615,303));
        }
        check(!el('si-time').disabled&&waiting.size===1,'unwritten actor during pause');
        choose('shot');check(el('si-state').textContent.includes('玄関前'),'shot');
        // Repeat the original failing input with no displacement. Freeze the
        // idle clock, so neither an ordinary blink nor translation can pass.
        const surface=document.createElement('canvas');surface.width=960;surface.height=456;
        const rigs=['hero',...Array.from({length:30},(_,i)=>'w'+(i+1)),'child',...ScenarioMotion.supporting,
          ...Array.from({length:24},(_,i)=>'q'+i),...Array.from({length:19},(_,i)=>'e'+i).filter(IdleSprites.canFace)];
        check(new Set(rigs.map(r=>IdleSprites.resolve(r,true))).size===142,'actor coverage');
        for(const rig of rigs)for(const dir of ['right','up']){
          const pos=[480,330,144,rig,0,dir];
          const scene=Scenario.define({stage:'still',title:'定点',actors:{actor:'一人'},rigs:{actor:rig}},s=>{
            s.cut('start','play','遊び場',{actor:pos},[480,228,1]);
            for(const kind of Object.keys(trials))s.act(kind,'actor',kind,pos,640);
          });
          for(const beat of ScenarioPlayer.rehearse(scene).beats.slice(1)){
            const frames=new Set();
            for(const t of [0,.12,.2,.28,.36,.45,.58,.69,.8,1]){
              cells=[];ScenarioInspector.paint(surface,beat,t,300);
              const c=cells.find(v=>Math.abs(v.x-480)<30&&Math.abs(v.y-330)<30);
              check(c,rig+' '+dir+' '+beat.step.cue+' '+t+' missing drawing');
              frames.add(c.sheet+c.src);
            }
            check(frames.size>=3,rig+' '+dir+' '+beat.step.cue+' static drawings');
          }
        }
        return {actors:31,clips:31*3,stationary:rigs.length*2*3,regions:Object.keys(regions).length,moods:moods.size};
      }finally{proto.drawImage=original}
    });
    console.log(result);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
