'use strict';
// Scripted dialogue shares a stage in the field and in event playback.
// Positions use the same half-resolution map grid as SpringStage.
// No actor, target or collision data is moved during player control.
const MioScenes=(()=>{
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  const lerp=(a,b,u)=>a+(b-a)*u;
  function beat(ms,start,length){
    if(still.matches)return 1;
    const u=clamp((ms-start)/length,0,1);
    return u*u*(3-2*u);
  }
  function scene(q){
    if(!q.talk.length)return;
    const {map,step,after}=q;
    if(map==='hut')return after==='give'?'soak':after==='join'?'window':null;
    if(map==='town' && q.kind==='main'){
      if(q.scarf==='sew')return 'sew';
      if(after==='plaza')return 'sign';
      if(step==='plaza')return 'fountain';
    }
    if(map==='stage'){
      if(step==='find')return after==='transform'?'discover':'audience';
      if(step==='foyer')return 'unzip';
    }
    if(map==='hall'){
      if(step==='seat')return 'father';
      if(after==='rescue')return 'pull';
      if(step==='kid')return after==='shoes'?'shield':'door';
      if(step==='shoes'&&after==='talk')return 'sleeve';
      if(step==='talk'&&after==='rope')return 'knock';
      if(step==='rope'&&after==='split')return 'cord';
    }
  }
  function camera(q){
    const k=scene(q);
    if(!k)return null;
    // Keep the top button row and the dialogue band outside the acting area.
    const wing=q.found==='wing';
    const [x,y,zoom]={
      soak:[359,154,.98], window:[365,117,1.07],
      sign:[413,427,1.13],sew:[399,456,1.63],fountain:[380,272,1.32],
      audience:[309,211,.78],discover:[wing?413:311,138,1.16],
      unzip:[wing?413:311,138,1.16],
      door:[331,149,.81],shield:[331,149,.81],
      sleeve:[403,208,1.39],knock:[403,214,1.30],cord:[330,191,1],
      pull:[361,196,1.07],father:[255,183,1.18]
    }[k];
    return {x:Math.max(0,2*x-480/zoom),y:Math.max(0,2*y-241/zoom),zoom};
  }
  function draw(c,q,age,paint){
    const k=scene(q),left=q.talk.length,ms=still.matches?0:age;
    const move=(a,d)=>beat(age,a,d);
    const {rect,oval,line,person,silver,giant,local,text,shoe}=paint;
    const walk=u=>u>0&&u<1?(1+GaitSprites.tick(ms)):0;
    const [speaker,,cue]=q.talk[0];
    const voice=(x,y)=>{
      if(speaker!=='史郎'&&speaker!=='史郎と巨人')return;
      const pulse=still.matches?.6:.22+.78*(.5+.5*Math.cos(ms/75))**2;
      paint.core(x,y,pulse);
    };
    if(k==='soak'||k==='window'){
      const bath=k==='soak';
      person(0,463,173,3,1.55);
      if(bath){
        // The lip of the pool hides the lower body. The silver stitches come
        // into view only after Shiro explains what his core does.
        // Walk in once. Only after the giant has stopped at the window do
        // we leave the water, returning to the field's actual interaction
        // point or the next mark beside Mio in the event viewer.
        const start={x:q.x/2,y:q.y/2},dest=q.exitPool||start;
        const enter=cue==='enterPool'?move(140,830):1;
        const leave=cue==='leavePool'?move(1330,1150):0;
        const x=lerp(lerp(start.x,310,enter),dest.x,leave);
        const y=lerp(lerp(start.y,205,enter),dest.y,leave);
        const depth=Math.min(enter*2,1,2*(1-leave));
        const dir=enter<1?2:leave>0&&!q.exitPool?0:1;
        c.save();c.beginPath();c.rect(x-24,y-58,48,58-depth*12);c.clip();
        person(-1,x,y,dir,1.64,walk(enter)||walk(leave));c.restore();
        if(depth>.6)oval(x,y-12*depth,18,1,'#bafaff');
        if(cue==='thread'){
          const thread=move(240,1150);
          for(const side of [-1,1])for(let i=0;i<19*thread;i++){
            rect(x+7+i*side,y-20+Math.round(Math.sin(i*.48)*3),2,2,i%3?'#f5ffff':'#72d7f2');
          }
        }
        voice(x+6,y-19);
      }else{
        const faceMio=left>=20||cue==='surprise'||(cue==='hire'&&move(340,240)>.5);
        person(-1,411,184,faceMio?1:2,1.6);
        voice(416,165);
      }
      if(!bath||cue==='leavePool'){
        const up=bath?move(290,730):1;
        c.save();c.beginPath();c.rect(281,0,98,85);c.clip();
        const bow=cue==='bow'?move(200,420)-move(980,460):0;
        giant(328,156+79*(1-up)+13*bow,1.16,'pal',0,false,walk(up));
        if(!bath && cue==='tear'){
          const h=71+Math.round(move(100,940)*11);
          oval(341,h,2,3,'#87eaff');rect(340,h-2,1,3,'white');
        }
        c.restore();rect(280,83,100,4,'#211d3a');rect(281,84,98,2,'#b48548');
      }
      return;
    }
    if(k==='sign'){
      // Leave a full head of clearance. Catch first, put the board down on
      // the far side next, then allow Mio to leave the doorway.
      const drop=left===7?move(160,470):1;
      const reach=left===7?move(445,185):1;
      const put=left>4?0:left===4?move(120,850):1;
      const leave=left===1?move(540,960):0;
      const sx=420+119*put,sy=352+61*drop-24*Math.sin(Math.PI*put)+50*put;
      person(-1,358,482,1,1.56);
      voice(363,463);
      person(0,420-19*leave,478-46*leave,leave?2:3,1.55,walk(leave));
      local(503,468,1,()=>{
        // Fold the near forearm up as one piece instead of drawing a second fist.
        c.scale(-1,1);
        const lift=reach*(1-put);
        if(!lift){giant(0,0,1.17,'pal',0);return;}
        const forearm=()=>{
          c.moveTo(31,-49);c.lineTo(64,-49);c.lineTo(64,-16);
          c.lineTo(38,-16);c.lineTo(32,-23);c.closePath();
        };
        c.save();c.beginPath();c.rect(-80,-140,160,153);forearm();
        c.clip('evenodd');giant(0,0,1.17,'pal',0);c.restore();
        c.save();c.translate(36,-45);c.rotate(-1.7*lift);c.translate(-36,45);
        c.beginPath();forearm();c.clip();giant(0,0,1.17,'pal',0);c.restore();
      });
      rect(sx-26,sy,52,16,'#271b31');rect(sx-25,sy+1,50,14,'#88381e');
      text('本日休業',sx,sy+11,10);
      return;
    }
    if(k==='sew'){
      person(-1,372,478,1,1.6);
      person(0,425,478,3,1.6);
      const stitch=move(220,1240);
      rect(397,462,24,9,'#612040');rect(398,463,22,7,'#ffb3ca');
      rect(400,465,17*stitch,1,'#bc4b77');
      line(400+17*stitch,464,403+17*stitch,458-4*Math.sin(stitch*13),1,'#fff9f2');
      return;
    }
    if(k==='fountain'){
      const run=q.after==='finish'&&left===1?move(320,1570):0;
      person(-1,351,295,run>.6?3:1,1.56);
      person(0,396,293,q.scarf||run>.6?3:1,1.55);
      if(q.scarf==='return'){
        const u=move(200,710);
        rect(354+16*u,278,21,7,'#aa3861');rect(355+16*u,279,19,5,'#ffb2d4');
        rect(357+16*u,280,6,2,'#f37ca3');
      }
      if(run>0&&run<1)local(580-430*run,319-3*Math.abs(Math.sin(ms/99)),1,()=>{
        oval(0,3,12,2,'#26183170');
        for(let i=0;i<21;i++){
          const y=Math.round(Math.sin(ms/94+i/4)*2);
          rect(i-8,y-10,1,7,'#822b55');rect(i-8,y-9,1,5,i%8?'#ff99bb':'#ffe4e3');
        }
      });
      return;
    }
    if(['audience','discover','unzip'].includes(k)){
      const wing=q.found==='wing', intro=k==='audience', reveal=k==='unzip';
      const x=wing?476:310;
      person('girl',308,116,intro?0:wing?1:0,1.3);
      if(intro){
        person(-1,282,307,2,1.56);
        person(0,326,307,2,1.55);
        return;
      }
      // Three distinct marks across the apron. Suzu remains on the stage.
      const approach=!reveal&&left===2?move(180,830):1;
      person(-1,x-74,171,1,1.56);
      person(0,x-32-9*(1-approach),170+56*(1-approach),approach===1?1:2,1.55,walk(approach));
      const peel=reveal?(left===6?move(190,640):1):0;
      const shrink=reveal?(left>4?0:left===4?move(220,640):1):0;
      const palm=reveal?(left>4?0:left===4?move(930,580):1):0;
      const bx=x+19;
      if(shrink<1){
        // Reveal his suit from the open collar downwards, keeping both feet fixed.
        const edge=171-45*(1-peel);
        if(peel<1){
          c.save();c.beginPath();c.rect(bx-21,edge,42,174-edge);c.clip();
          person(0,bx,171,left===1?2:3,1.55);c.restore();
        }
        if(peel>0){
          c.save();c.beginPath();c.rect(bx-22,117,44,edge-116);c.clip();
          person('dad',bx,171,3,1.55*(1-shrink));c.restore();
        }
      }
      if(shrink>0)silver(bx-32*palm,171-19*palm-14*Math.sin(Math.PI*palm),.85*shrink);
      return;
    }
    // Corridor. The bench separates the family (left) from the impostor
    // (right). Use the clear strip in front of it for the rescue.
    if(k==='father'){
      const arrive=left===3?0:left===2?move(40,730):1;
      const turn=left===3?0:left===2?move(815,360):1;
      const hug=left===3?0:left===2?move(1310,545):1;
      const suzu=left===1?move(300,660):0;
      person(0,243,183,3,1.55);
      person(-1,243,267,3,1.56);
      person('girl',150-77*suzu,172+54*suzu,3,1.26,walk(suzu));
      if(arrive>0)person('parent',34+99*arrive,251,turn>.15&&turn<1?2:1,1.64,walk(arrive));
      person('boy',196-50*hug,254,3,1.26,walk(hug));
      return;
    }
    const door=k==='door', shield=k==='shield', sleeve=k==='sleeve', pull=k==='pull';
    const knock=k==='knock', cord=k==='cord';
    const holding=q.held??(q.x>882), second=knock&&left===2&&!holding;
    const split=pull?(left===2?move(870,730):1):0;
    const retreat=pull&&left===1?move(100,840):0;
    const escort=pull&&left===1?move(990,810):0;
    const fakeX=door?lerp(566,441,move(80,1100)):441;
    const impostor=shield&&left===1?move(240,400)-move(1000,300):0;
    const walkIn=door?move(80,1100):1;
    // Go around the end of the bench before approaching the outstretched hand.
    const help=(start,duration)=>knock&&left===1?move(start,duration):cord||pull?1:0;
    const down=help(100,480), across=help(580,700);
    const mx=215+177*across-149*escort, my=140+108*down-65*Math.max(0,(escort-.85)/.15);
    person('girl',150,168,1,1.27);
    person(0,mx,my,escort?3:down<1&&down>0?0:1,1.55,walk(down)||walk(across)||walk(escort));
    if(door||shield){
      const fly=shield?(left===2?move(250,810):1):0;
      silver(235+123*fly,123-27*Math.sin(Math.PI*fly)+13*fly,.79);
      if(shield){
        const pass=left===2?move(1080,760):1;
        c.save();c.beginPath();c.rect(400,24,109,48);c.clip();
        BattleArt.draw(c,'drone',535-78*pass,71,42);
        c.restore();
      }
    }
    if(!pull||split<1){
      const tap=second?Math.sin(Math.PI*move(100,220))+Math.sin(Math.PI*move(520,220)):0;
      person('dad',fakeX-9*impostor,240-4*tap,3,1.65*(1-split),walk(walkIn)||walk(impostor));
      if((knock&&left===1)||cord){
        const hand=cord?1:move(0,290);
        line(432,219,432-22*hand,224,5,'#331f35');
        line(432,219,432-22*hand,224,3,'#ffc984');
        oval(432-22*hand,224,3,3,'#ffe0aa');
      }
      if(sleeve||knock||cord){
        shoe(fakeX-3,239-4*tap,.44);
        if(second&&tap>.25)line(fakeX-16,243,fakeX-26,241,2,'#ffdc8b');
      }
      if(sleeve){
        const enter=left===2?move(530,830):1;
        if(enter<1)silver(358+74*enter,136+87*enter,.79*(1-enter));
      }
    }
    if(cord){
      const offer=move(130,565);
      for(let j=0;j<3;j++){
        c.save();c.strokeStyle=j===0?'#633c22':'#ffd485';c.lineWidth=2;
        c.beginPath();c.ellipse(157+20*offer,153+j*3,8,6,0,0,Math.PI*2);c.stroke();c.restore();
      }
    }
    if(pull){
      const wind=left===2?move(100,630):1;
      const x=451+39*split;
      if(wind>0){
        if(split>0&&!IdleSprites.draw(c,art,132,ScenarioMotion.idleAt('invader',paint.idleMs),
          x,231,74*split,true,true))BattleArt.draw(c,'invader',x,231,74*split);
        for(let j=0;j<Math.floor(3*wind);j++)line(x-20,207+j*6,x+21,202+j*6,3,'#ffde90');
        silver(x+41*Math.cos(wind*6.28),190+14*Math.sin(wind*6.28),.71);
      }
      if(split>0)person('boy',437-22*split-219*retreat,240+34*split-20*retreat,3,1.22,retreat>0&&retreat<1?9+GaitSprites.tick(ms):0);
    }
    const hx=door?108:shield?244:sleeve?392:cord?189:pull?556:holding?493:334;
    person(-1,hx,cord?181:knock&&!holding?291:266,cord||holding||pull?3:1,1.56);
  }
  return {scene,camera,draw,beat};
})();
