'use strict';
// The playable field and event viewer share these positions, light cues and cuts.
// Coordinates here are on the 672 x 472 actor grid (two map pixels per unit).
const SpringStage = (() => {
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const wreck={x:527,y:236}, hover={x:wreck.x,y:175}, aim={x:535,y:297};
  const battle={x:752,y:206,hoverY:77};
  const arrivalMs=1920;
  const cue=q=>q.talk[0]?.[2];
  const ease=t=>{const u=clamp(t,0,1);return u*u*(3-2*u);};
  const mix=(a,b,t)=>a+(b-a)*t;
  function progress(ms,start,duration){
    return reduced.matches ? 1 : ease((ms-start)/duration);
  }
  function active(q){
    return q.map==='spring' && q.talk.length>0 &&
      (q.after==='fight' || ((q.step==='cover'||q.step==='cabin') && !!cue(q)));
  }
  function patrolPose(q,age){
    const key=cue(q);
    if(q.step==='lure' && q.after==='fight'){
      if(['arrival','watch'].includes(key)){
        // Look up first. Enter the frame late, undershoot, bank and brake.
        const u=progress(age,520,1100), brake=progress(age,1460,460);
        return {x:mix(712,hover.x-9,u)+9*brake,y:hover.y-3*(1-u)+5*(u-brake),
          bank:-.14*Math.sin(Math.PI*u)+.14*(u-brake),scale:.65+.35*u,
          thrust:Math.sin(Math.PI*u)};
      }
      return ['question','search','found','refuse','charge','control'].includes(key)?hover:null;
    }
    if(['lure','rush','dry'].includes(q.step))return hover;
    if(q.step!=='cover')return null;
    if(['regroup','recover','lift'].includes(key))return hover;
    if(key==='flow'){
      // Wait for the distant bath to answer before diving toward the bridge.
      const u=progress(age,1080,1050),s=Math.sin(Math.PI*u);
      return {x:mix(hover.x,aim.x,u)+53*s,y:mix(hover.y,aim.y,u),
        bank:.18*Math.sin(Math.PI*2*u),thrust:-s};
    }
    if(key==='repel'){
      const kick=progress(age,260,200),escape=progress(age,880,910);
      return {x:aim.x+16*kick+197*escape,y:aim.y-12*kick-163*escape,
        bank:-.31*kick,scale:1-.51*escape,thrust:-escape};
    }
    return key==='landIn'||key==='land'?null:aim;
  }
  // Hold a two-shot or a triangle. The camera moves on a change of subject,
  // never in pursuit of the moving beam, and never crosses the line of attack.
  function camera(q,age){
    if(!active(q))return null;
    const key=cue(q);
    const pair=[300,235,.92], wide=[362,234,.90], bridge=[444,235,.885];
    const rescue=[431,282,1.34], bedside=[431,305,1.85];
    const cut=(a,b,start,duration)=>a.map((v,i)=>mix(v,b[i],progress(age,start,duration)));
    let view;
    if(q.after==='fight'){
      if(key==='phone')view=pair;
      else if(key==='request')view=cut(pair,wide,200,680);
      else view=wide;
    }else if(['regroup','recover','lift','flow','target','warn'].includes(key))view=bridge;
    else if(key==='shield')view=cut(bridge,rescue,30,730);
    else if(key==='hit')view=rescue;
    else if(key==='worry')view=cut(rescue,bedside,210,670);
    else if(key==='aim')view=cut(bedside,rescue,0,410);
    else if(key==='repel')view=rescue;
    else if(key==='landIn')view=cut(rescue,bedside,90,660);
    else view=bedside;
    const [x,y,zoom]=view;
    return {x:clamp(2*x-480/zoom,0,1344-960/zoom),y:2*y-241/zoom,zoom};
  }

  // Mio rounds the south rim before going up the east side to the stake.
  function toStake(ms){
    const east=progress(ms,0,690), north=progress(ms,690,1050);
    return {x:320+132*east, y:321-37*east-133*north,
      dir:north===1?3:east===1?2:1, frame:north===1?0:Math.floor(ms/89)%4};
  }
  function actors(q,ms){
    const key=cue(q), move=(start,time)=>progress(ms,start,time);
    const walk=u=>u<=0||u>=1?0:Math.floor(ms/87)%4;
    const hero={x:268,y:330,dir:2},mio={x:304,y:330,dir:2};
    if(q.after==='fight'){
      if(key==='phone'){mio.dir=1;hero.dir=1;}
      if(key==='request')mio.dir=move(150,370)<.5?1:2;
      if(key==='care'){
        const u=move(0,410);
        Object.assign(mio,{y:330-17*u,frame:walk(u),dir:move(1650,280)<.5?2:3});
        if(move(1640,260)>.5)hero.dir=1;
      }
      if(key==='arrival'){
        mio.y=313;
        hero.dir=move(470,260)<.5?2:1;
        mio.dir=move(500,300)<.5?2:1;
      }
      if(['watch','question','search','found','refuse','charge','control'].includes(key)){
        // Hide by the lantern, the two crossing the paving in succession.
        const a=key==='watch'?move(90,770):1, b=key==='watch'?move(300,830):1;
        const alarm=key==='found'?move(0,310):['refuse','charge','control'].includes(key)?1:0;
        const run=key==='control'?move(660,1040):0;
        Object.assign(hero,{x:268-105*a-5*alarm+110*run,y:330-20*a+18*alarm+10*Math.sin(run*Math.PI)+2*run,
          dir:a<1?3:run===1?2:1,frame:walk(a)||walk(run),duck:a*(1-alarm)});
        Object.assign(mio,{x:304-108*b+15*alarm+109*run,y:313-5*b+18*alarm-5*run,
          dir:b<1?3:1,frame:walk(b)||walk(run),duck:b*(1-alarm)});
      }
      return {hero,mio};
    }
    Object.assign(mio,{x:384,y:329.5,dir:2});
    Object.assign(hero,{x:317.5,y:332.5,dir:1});
    if(['regroup','recover','lift','flow','target','warn'].includes(key)){
      if(key==='flow'||key==='target')mio.dir=0;
      if(key==='warn')mio.dir=move(175,175)>.5?1:0;
      if(key==='warn')hero.x+=11*move(110,220);
      return {hero,mio};
    }
    // In play, start from the actual point the player reached. The theatre
    // performs the same crossing in full, including the arc around Mio.
    if(key==='shield'){
      const u=move(30,710), a=q.coverFrom||{x:657,y:665};
      Object.assign(hero,{x:mix(a.x/2,434.5,u),y:mix(a.y/2,329.5,u)+Math.min(25,Math.abs(a.x/2-434.5)*.30)*Math.sin(u*Math.PI),
        frame:walk(u),dir:1});
      mio.dir=1;
    }else{
      const fall=key==='hit'?move(275,490):1;
      const tend=key==='hit'?0:key==='worry'?move(70,490):1;
      const stand=key==='pulse'?(q.talk.length===3?move(80,610):1):0;
      Object.assign(hero,{x:434.5-6*fall,y:329.5+3*fall,dir:stand===1?3:1,fall:fall*(1-stand)});
      Object.assign(mio,{x:384+18*tend,y:329.5+2*tend,dir:1,frame:walk(tend),duck:tend*(1-stand)});
      if(key==='landIn'||key==='land')mio.dir=q.talk[0][0]==='澪'?2:1;
    }
    return {hero,mio};
  }
  // Use darkness rather than markers: the focus passes from the speaker
  // to the addressed actor. Keep both ends of the search beam legible.
  function focus(c,x,y,radius,strength){
    const shade=c.createRadialGradient(x,y,radius*.32,x,y,radius);
    shade.addColorStop(0,'rgba(8,11,36,0)');
    shade.addColorStop(.58,'rgba(8,11,36,'+(strength*.55)+')');
    shade.addColorStop(1,'rgba(8,11,36,'+strength+')');
    c.fillStyle=shade;c.fillRect(0,0,672,472);
  }
  function draw(c,q,t,ms,paint,ripples,flightAge){
    const {rect:r,oval:o,line,person,silver,giant,disk,patrol,local}=paint;
    const key=cue(q), who=q.talk[0][0], approach=q.after==='fight';
    const move=(start,duration)=>progress(ms,start,duration);
    const {hero,mio}=actors(q,ms);
    const ship=patrolPose(q,flightAge);
    const still=reduced.matches, bob=still?0:Math.sin(t/330);
    const dx=ship?.x,dy=ship?.y+bob, eyeY=dy-11;
    let focusPoint=[284,296,169,.23];
    const actor=(id,p)=>{
      local(p.x,p.y,1,()=>{
        if(p.fall){
          c.translate(-4*p.fall,-11*p.fall);
          c.rotate(-Math.PI/2*p.fall);
          c.translate(0,18*p.fall);
        }
        if(p.duck){
          c.translate(0,2*p.duck);
          c.scale(1,1-.17*p.duck);
        }
        person(id,0,0,p.dir,1.62,p.frame||0);
      });
    };
    if(approach){
      disk(wreck.x,wreck.y);
      const hurt=key==='injury'?move(160,520)-move(900,230):0;
      const flinch=key==='injury'?move(880,240):key==='care'?1-move(260,620):0;
      const control=key==='control'&&move(0,230)===1;
      const recoil=control&&!still?Math.sin(ms/34)*Math.max(0,1-(ms-220)/470)*4:0;
      const stand=key==='refuse'?move(230,420):['charge','control'].includes(key)?1:0;
      const gx=285+14*hurt+recoil+stand*5,gy=259.5-13*hurt+flinch*8-stand*7;
      c.save();c.beginPath();c.rect(190,90,184,139);
      c.ellipse(285,228,68,9,0,0,Math.PI*2);c.clip();
      giant(gx,gy,1.32,control?'control':'normal',still?0:t);
      // A single eye gives the first cue, before any aircraft is visible.
      if(!control){
        const look=key==='arrival'?move(85,250):['phone','care','request'].includes(key)?0:1;
        const glance=key==='search'?move(30,220)-move(390,260):0;
        const ex=gx+17,ey=gy-97+(still?0:Math.round(Math.sin(t/320)*1.716));
        const px=ex+5*look-1-8*glance,py=ey+3-5*look+5*glance;
        o(ex,ey,8,8,'#fff9dc');
        if(flinch>.6)line(ex-9,ey,ex+9,ey-1,4,'#11253d');
        else {o(px,py,3.3,4.4,'#121934');r(px-1,py-2,2,2,'#edfdff');}
      }
      c.restore();
      o(285,231,51,7,'#249e9eb0');ripples(c,285,235,t);
      if(key==='care'){
        const u=move(90,650);
        focusPoint=[mix(257,294,u),mix(184,305,u),155,.31];
      }
      if(key==='request')focusPoint=[mix(304,527,move(280,780)),mix(309,220,move(280,780)),155,.34];
      if(key==='injury'||key==='refuse')focusPoint=[287,183,160,.34];
      if(key==='arrival'){
        const gaze=move(280,980);
        focusPoint=[mix(285,dx,gaze),mix(161,dy,gaze),144,.4];
      }
      if(key==='watch')focusPoint=[hero.x+18,hero.y-20,127,.38];
      if(key==='question'||key==='charge')focusPoint=[dx,dy,144,.43];
      if(key==='search'||key==='found'){
        const u=key==='found'?1:move(1110,1080);
        const tx=mix(392,(hero.x+mio.x)/2,u),ty=mix(292,(hero.y+mio.y)/2-7,u)+12*Math.sin(Math.PI*u);
        const start=key==='found'?1:move(930,180);
        focusPoint=[mix(285,tx,start),mix(179,ty,start),138,.36+.19*start];
        if(start>0){
          c.save();c.globalAlpha=start;
          const g=c.createLinearGradient(dx,eyeY,tx,ty);
          g.addColorStop(0,'#fffac9c4');g.addColorStop(.75,'#ffed9e49');g.addColorStop(1,'#fffac824');
          c.fillStyle=g;c.beginPath();c.moveTo(dx,eyeY);c.lineTo(tx-43,ty-10);c.lineTo(tx+43,ty+10);c.fill();
          c.beginPath();c.ellipse(tx,ty,47,17,.10,0,Math.PI*2);
          c.fillStyle='#ffef9961';c.fill();c.strokeStyle='#fff0b0';c.lineWidth=1.4;c.stroke();c.restore();
        }
      }
      if(key==='charge'||key==='control'){
        const power=key==='charge'?move(1250,730):1-move(0,250);
        o(dx,eyeY,7+12*power,6+12*power,'#ff224955');o(dx,eyeY,3+4*power,3+4*power,'#ffdb72');
        if(key==='control'){
          const u=move(0,230), x=mix(dx,gx+16,u),y=mix(eyeY,gy-97,u);
          line(dx,eyeY,x,y,11,'#f8114269');line(dx,eyeY,x,y,5,'#ff1d40');line(dx,eyeY,x,y,1.5,'#fff8c8');
          focusPoint=[x,y,167,.38];
          if(!still&&ms>215&&ms<570)BattleArt.impact(c,x,y,(ms-215)/355,true,false);
        }
      }
    }else{
      const lifting=key==='lift', waiting=key==='recover'||key==='regroup';
      if(lifting||waiting){
        const step=lifting?move(220,520):0, lift=lifting?move(740,430):0;
        const walk=lifting?move(1170,750):0, lower=lifting?move(1920,360):0;
        const gx=400+63*step+106*walk, gy=257+52*step-3*Math.sin(3*Math.PI*(step+walk));
        giant(gx,gy,1.32,'pal',t);
        const x=mix(mix(wreck.x,gx,lift),607,lower),y=mix(mix(wreck.y,gy-40,lift),210,lower);
        disk(x,y);
        if(lift>0){
          c.save();c.beginPath();c.rect(gx-62,gy-48,25,32);c.rect(gx+37,gy-48,25,32);
          c.clip();giant(gx,gy,1.32,'pal',t);c.restore();
        }
        focusPoint=lifting?[x,y,154,.34]:[400,208,183,.32];
      }else{
        disk(607,210);
        const u=key==='flow'?move(20,750):1;
        const gx=569-103*u,gy=309-47*move(310,490)-3*Math.sin(3*Math.PI*u);
        // The giant steps clear of the open channel to look back at the phone.
        local(gx,gy,1,()=>{
          if(u>.5)c.scale(-1,1);
          giant(0,0,1.32,'pal',t);
        });
        if(key==='flow'){
          const follow=move(980,330);
          focusPoint=[mix(384,dx,follow),mix(310,dy,follow),163,.38];
        }else if(key==='target'||key==='warn'||key==='shield'){
          const u=key==='target'?move(640,880):1;
          focusPoint=[mix(dx,384,u),mix(eyeY,306,u),151,.45];
          if(key==='warn'){
            const head=move(0,120)-move(335,320);
            focusPoint=[384+80*head,306-150*head,162,.38];
          }
        }else focusPoint=[421,315,95,.51];
      }
    }
    if(ship){
      const speaking=who==='黒い警備機';
      patrol(dx,dy,still?0:t,{...ship,speaking});
      if(['target','warn','shield','aim'].includes(key)){
        const u=key==='target'?move(640,880):key==='aim'?move(0,390):1;
        const covered=key==='shield' && hero.x>384 && hero.y<341;
        const tx=key==='aim'?432:covered?hero.x:384,ty=key==='aim'?320:306;
        for(let j=1;j<=19*u;j++){
          const v=j/19;
          r(mix(dx,tx,v)-1,mix(eyeY,ty,v),4,2,'#ff5361');
        }
        o(dx,eyeY,8,8,'#ff163e88');o(dx,eyeY,3,3,'#fff1bb');
        if(u===1&&key!=='shield'){
          c.save();c.strokeStyle='#ff5862';c.lineWidth=1.5;
          c.beginPath();c.arc(tx,ty,18,0,2*Math.PI);c.stroke();c.restore();
        }
      }
    }
    if(key==='aim'||key==='repel'||key==='landIn'||key==='land'||key==='fuse'){
      const arrive=key==='aim'?move(555,650):1;
      const land=key==='landIn'?move(0,680):key==='land'||key==='fuse'?1:0;
      const fuse=key==='fuse'?move(70,630):0;
      const sx=mix(mix(255,388,arrive)+31*land,430,fuse);
      const sy=mix(mix(143,240,arrive)+57*land,334,fuse);
      if(fuse<1)silver(sx,sy,1.18*(1-fuse));
      if(key==='aim')focusPoint=[mix(aim.x,sx,arrive),mix(aim.y,sy,arrive),137,.38];
      if(key==='repel'){
        const u=move(0,260),bx=mix(388,aim.x,u),by=mix(218,aim.y-11,u);
        focusPoint=[dx,dy,168,.35];
        if(!still&&ms<280){line(bx-35,by-16,bx,by,7,'#39dffe');line(bx-27,by-12,bx,by,3,'#efffff');}
        if(!still&&ms>245&&ms<680)BattleArt.impact(c,dx,dy-8,(ms-245)/435,true,false);
        if(!still&&ms>270)for(let i=0;i<11;i++){
          const f=((ms-270+i*51)%560)/560;
          r(dx-12-f*(21+i*3),dy-12+f*(i*6-25),3,2,i%2?'#ff701d':'#ffe48a');
        }
      }
      if(key==='landIn')focusPoint=[sx,sy-8,100,.47];
    }
    // The sight must end at the nearest person as soon as he blocks it.
    actor(0,mio);actor(-1,hero);
    if(approach && (hero.duck||mio.duck)){
      // Pass behind the stone lantern, then spring back into view.
      c.drawImage(art.springMap,343,548,46,82,171.5,274,23,41);
    }
    if(key==='hit' && ms<520 && !still){
      const u=move(0,135),x=mix(aim.x,434,u),y=mix(aim.y-11,306,u);
      if(ms<310){
        line(aim.x,aim.y-11,x,y,15,'#ff1f497d');line(aim.x,aim.y-11,x,y,7,'#ff4437');
        line(aim.x,aim.y-11,x,y,3,'#fff99f');
      }
      if(ms>130)BattleArt.impact(c,x,y,(ms-130)/390,true,true);
    }
    if(key==='fuse'){
      const a=move(250,450),b=move(695,530);
      o(429,320,7+17*a-17*b,7+17*a-17*b,'#67fafa67');
      o(429,320,2+6*a-6*b,2+6*a-6*b,'#f1fffd');
    }
    focus(c,...focusPoint);
  }
  return {wreck,hover,aim,battle,arrivalMs,toStake,active,actors,camera,patrolPose,draw};
})();
