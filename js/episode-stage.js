'use strict';
// Timings live outside the checkpoint. A saved line contains the final positions,
// never a half-finished walk, callbacks, or another copy of the script.
const EpisodeStage=(()=>{
  const clamp=(x,l,h)=>Math.max(l,Math.min(x,h));
  const ease=x=>x*x*(3-2*x);
  const wide=[480,254,1];
  // A mark is tied to the words on screen, never to an index in a branch.
  // null removes a figure. An off-stage mark is also a real entrance/exit point.
  const marks={
    '3.1':[
      ['', ['H',-75,404]],
      ['通してあげて',['H',393,395]],
      ['女性は八百屋',['teen',1040,410],['suit',1040,310]]
    ],
    '3.5':[
      ['', ['yaku',1040,366],['guy',null]],
      ['倉庫街で追いつく',['yaku',757,365]]
    ],
    '3.18':[['榊が今度は',['suit',1080,370]]],
    '3.21':[
      ['', ['H',367,422]],
      ['直美が内側へ戻る',['mourning',644,382]],
      ['鉄扉が落ちる',['door',484,326]]
    ],
    '3.24':[['',['H',150,393]]],
    '4.6':[['巡査が駆け寄って',['cop',598,366]]],
    '5.1':[
      ['', ['gh',null]],
      ['紅い糸を掛ける',['gh',480,226,'gh?',115]],
      ['男が背中から',['gh',null]]
    ],
    '5.7':[['',['H',318,407],['F',137,398]]],
    '6.4':[
      ['', ['bike',-122,412],['teen',132,299],['H',737,385]],
      ['購買の隣の倉庫',['bike',392,413]],
      ['吉乃が予備の',['F',458,361]],
      ['顎紐を引いて',['H',356,347]]
    ],
    '6.7':[['',['H',690,248]]],
    '7.2':[
      ['', ['guy',null]],
      ['運転席に恭平',['guy',703,290,'guy',109]],
      ['夏帆が恭平を',['guy',507,383]]
    ],
    '8.6':[
      ['', ['H',293,406],['guy',132,393],['K',638,380]],
      ['千夏は萩乃の',['K',550,321]]
    ],
    '9.2':[
      ['奥から飛び出し',['teddy',null],['F',579,432,'F']]
    ],
    '9.7':[
      ['', ['robot',1080,362],['K',-70,309,'K',74],['kid2',-70,403,'kid2',74],
        ['J_2',-70,350,'J',74],['lil',-70,420],['J',-70,266],['P',350,382],['F',254,379]],
      ['玄関が閉まり',['robot',740,362]],
      ['背後から五人',['J',362,247],['K',258,252],['J_2',166,303],['kid2',166,418],['lil',80,378]]
    ],
    '10.3':[
      ['',['swat',496,386],['guy',1030,416],['gran',1040,353],['tag',1040,204]],
      ['追いついた警備員',['guy',258,417]],
      ['追手だった警備員',['swat',421,386]],
      ['次に現れるのは',['gran',698,353],['tag',698,204]],
      ['二人とも倒れる',['swat',447,401,'swat^'],['guy',258,417,'guy^']]
    ],
    '11.5':[
      ['', ['van',1110,304]],
      ['軽トラの音',['van',822,304]],
      ['猫を追わず',['F',395,444],['H',284,438]],
      ['環「この子',['F',438,368],['H',313,375]]
    ],
    '12.7':[
      ['', ['school',619,391]],
      ['千代が二人の',['school',340,420]]
    ],
    '13.5':[['',['F',367,167],['acto',649,167],['tag',207,97]],['藍がマイク',['F',476,166]]],
    '15.3':[['見張りが控室',['swat',1040,402]]],
    '15.6':[
      ['', ['nurse',1040,405]],
      ['大臣が鍵を開ける',['guard',null],['gov',609,361]],
      ['メイク室の扉が開いた',['nurse',860,405]],
      ['大臣を送り出し',['nurse',1030,398],['gov',1040,384]]],
    '17.1':[['楽屋口が開き',['ins',830,383,'ins',108]]],
    '17.7':[['廊下に一頭',['dog',440,407]]],
    '17.10':[['',['guy',433,243],['school',547,243],['acto',661,243],
      ['F',174,390],['star',292,400],['W',409,391],['suit',525,390],['gran',654,395]]],
    '18.6':[['',['kid2',682,374]]],
    '19.2':[
      ['', ['demon',762,-60],['B',null],['P',-86,405,'P',111]],
      ['悠介が空いた',['P',123,400]],
      ['天井から大口',['demon',762,397]],
      ['二人が出口',['W',587,659],['guy',474,659]]
    ],
    '20.1':[
      ['', ['F',1030,362]],
      ['仕切りの向こうから紬',['F',671,363]]
    ],
    '20.3':[
      ['', ['robot_2',1060,383],['robot_3',1060,231],['F',399,389],['robot',535,390]],
      ['悠介が仕切り',['robot_2',817,388],['robot_3',684,238]]
    ],
    '21.1':[
      ['', ['mer',1080,304]],
      ['深海魚の顔',['mer',819,304]],
      ['魚男が飛び出し',['mer',645,393]]
    ],
    '22.2':[
      ['', ['F',1030,362],['panel',480,-140]],
      ['面会室のガラス',['F',674,362]],
      ['今の図書室',['F',1040,362]],
      ['受験、初恋',['panel',480,166]],
      ['そこへふみが',['F',674,362]]
    ],
    '23.6':[['',['F',278,419],['H',130,399]],['老人がさっきの',['oldm',815,328]]],
    '24.2':[
      ['', ['knight',172,404,'knight',85]],
      ['使者が立ち上がる',['knight',173,379,'knight',122]],
      ['使者が膝をつく',['knight',173,403,'knight',87]]
    ],
    '25.3':[
      ['', ['guy',-90,354],['bag',-32,374]],
      ['俊は金具の袋',['guy',480,354],['bag',539,374]]
    ],
    '26.1':[
      ['', ['ninja',-75,369],['red',478,-44],['ninja_2',1050,366],['gor',1080,368]],
      ['黒装束の三人',['ninja',292,369],['red',480,354],['ninja_2',668,362]],
      ['裏口の戸が',['gor',856,366]]
    ],
    '27.3':[['握手に来た',['P',128,216],['wres',246,396,'wres',129]]],
    '28.9':[['',['oldm',674,195,'oldm',81]]],
    '28.10':[['',['oldm',674,195,'oldm',81]]],
    '28.13':[
      ['', ['oldm',421,210]],
      ['重吉が息子側',['wres_3',858,360],['wres_2',649,397],['wres',752,259]]
    ],
    '29.16':[
      ['', ['kid2',-76,398],['camera',-12,323],['pic',574,-160]],
      ['廊下で待って',['kid2',198,398],['camera',274,323]],
      ['六十枚目の端',['pic',574,313]]
    ],
    '30.3':[
      ['', ['sleeve',292,407]],
      ['手が袋へ',['sleeve',346,358]]
    ],
    '30.12':[
      ['', ['school',506,399],['teen',1040,399],['bag',1103,394]],
      ['集会所へ鉄平',['teen',633,403],['bag',696,398]],
      ['凛が手を',['school',523,403]]
    ],
    '30.13':[['',['school',523,403]]],
    '30.14':[['',['school',523,403]]],
    '30.32':[
      ['', ['cop',1040,365],['blade',686,352]],
      ['刀が足元',['blade',320,419]],
      ['駆けつけた警官に',['cop',608,377]]
    ]
  };
  function direct(id,step){
    const hit=marks[id]?.find(([line])=>line?step.body?.startsWith(line):step.cut);
    if(hit)step={...step,move:[...(step.move||[]),...hit.slice(1)],focus:'wide'};
    if(id==='30.3'){
      if(step.body?.startsWith('悠介に戻す'))step={...step,hideInk:true};
      if(step.body?.startsWith('一拍おいて'))step={...step,hideInk:false,effectMs:790};
    }
    if(id==='16.7'&&step.focus==='orb')step={...step,focus:'wide'};
    return step;
  }

  // Hold one composition throughout an exchange. Leave room for the header.
  // Exclude captions, points of light, offstage figures and the subject of a photo.
  function conversation(cast,person){
    const group=Object.values(cast).filter(a=>person(a.k)&&a.x>=0&&a.x<=960&&a.y>0&&a.y<=480);
    if(!group.length)return wide;
    const left=Math.min(...group.map(a=>a.x-(a.h||98)*.55));
    const right=Math.max(...group.map(a=>a.x+(a.h||98)*.55));
    const top=Math.min(...group.map(a=>a.y-(a.h||98)));
    const feet=Math.max(...group.map(a=>a.y));
    const z=clamp(Math.min(1.27,906/(right-left),361/(feet-top)),1,1.27);
    const middle=(left+right)/2;
    const y=(feet+top)/2-24/z;
    return [clamp(middle,480/z,960-480/z),clamp(y,228/z,536-228/z),z];
  }

  // Face the direction of travel, then turn to a visible partner. Keep
  // scripted back views, poses and disguises intact.
  function facing(at,cast,talk){
    const {unit:{k,code},walking,dx}=at;
    if(!['H','F'].includes(k)||/[+^?]/.test(code))return code;
    if(walking&&dx)return dx<0?k+'-':k;
    const other=k==='H'?cast.F:cast.H;
    if(!talk||!other||other.x<0||other.x>960||other.y<0||other.y>456)return code;
    return other.x<at.x?k+'-':k;
  }
  // Only linked movement shares a beat. List the order when the original
  // drawing order differs from the order the audience should see.
  const together={
    '4.6':[['lil','hand']], '4.10':[['card','card_2']],
    '6.4':[['bike','F','H']], '10.3':[['gran','tag']],
    '19.1':[['star','pic']], '20.10':[['robot','H']], '25.3':[['guy','bag']],
    '29.16':[['kid2','camera']], '30.12':[['teen','bag']]
  };
  const entrances={
    '3.5':{guy:[518,283]},'3.18':{yaku:[489,303]},
    '5.1':{gh:[480,319]},'7.2':{guy:[683,351]},
    '9.2':{F:[584,635]},'17.1':{ins:[1032,335]},'27.9':{suit:[480,600]}
  };
  // A lateral pass uses the clear strip of floor above or below the other
  // actor. The offset is zero at both marks. No change to the final hit area.
  const lanes={
    '3.1':{H:-113},'4.13':{H:-87},'6.4':{H:-122},
    '10.3':{guy:-123},'12.7':{school:-132},'15.3':{swat:-181},
    '15.4':{H:-174},'17.7':{thief:-109},
    '18.6':{H:-105},'21.10':{H:-101},'28.10':{F:90},
    '28.13':{wres_3:-123}
  };
  // A person leaves along a route. Props removed by a puzzle do not walk away.
  const departures={'5.1':{gh:[480,355]},'20.3':{J:[-70,341],robot_3:[1070,221]}};
  const festival={
    '2.1':{police:[1060,272],cop:[1130,279],woman:[570,603],guest:[297,610],boy:[556,603],tray:[586,589]},
    '2.2':{mother:[-70,301]},'2.7':{man:[671,589]},
    '2.10':{father:[1040,322]},'2.11':{fish:[1090,409]},
    '2.14':{man:[486,330],boy:[486,330],woman:[486,330]},
    '2.15':{man:[470,285],child:[470,285],woman:[470,285]},
    '2.16':{man:[-92,378]},'2.17':{mugi:[524,356]},
    '2.23':{boy:[-62,391],girl:[-62,383],mugi:[-62,381],akane:[-62,352]}
  };
  function orderFor(id,step,ids){
    if(step.order)return step.order;
    if(id==='2.14'&&ids.includes('rose')&&ids.includes('hero'))return ['hero','rose'];
    if(id==='2.15'&&ids.includes('child'))return ['woman','child','man'];
    if(id==='2.14'&&ids.includes('woman'))return ['boy','man','woman'];
    if(id==='2.23'&&step.cast?.startsWith('boy 115'))return ['akane','mugi','girl','boy','hero'];
    if(id==='2.17'&&ids.includes('mugi'))return ['hero','rose','mugi'];
    if(id==='2.22'&&ids.includes('dad'))return ['dad','mugi'];
    return ids;
  }
  function stageGroups(id,step){
    if(!id.startsWith('2.'))return together[id]||[];
    const linked=[['hero','jar'],['mugi','plate'],['boy','tray'],['crab','face'],['saw','red'],['bat','red'],['oct','red'],
      ['rose','ring','lamp'],['akane','ring'],['hero','core'],['dad','bandage']];
    // At the bridge the attacker takes aim, the crab crosses the line of fire,
    // then the shot is fired on its own cue. The final double kick is one hit.
    if(id==='2.20'&&step.cast?.includes('yKick'))linked.push(['hero','rose']);
    if(id==='2.19'&&step.cast?.includes('mugi'))linked.push(['hero','mugi']);
    if(id==='2.3'&&step.cast?.includes('rider 476'))linked.push(['beetle','rider','red']);
    return linked;
  }
  function plan(id,step,before,after,reduced=false){
    const base=step.ms||step.effectMs||(step.attack?510:step.move?450:0);
    const normal={duration:base};
    if(step.cut||step.map||step.attack||step.fx||step.film||step.timer)return normal;
    // Photographs, displays and board pieces are single image changes.
    if(step.task&&(!step.move?.length||['negative','photo','screen','mirrors'].includes(step.trial)))return normal;
    const camera=after.cam.some((x,i)=>x!==before.cam[i]);
    const starts=festival[id]||entrances[id]||{},ends=departures[id]||{};
    const cast=after.cast,prev=before.cast;
    const listed=step.move?.map(a=>a[0])||step.cast?.split(',').map(a=>a.split(/[ :]/)[0])||[];
    const ids=[...new Set([...listed,...Object.keys(cast),...Object.keys(ends)])];
    const changed={},tracks={},beats=[];
    for(const k of ids){
      const v=cast[k],old=prev[k],from=starts[k],exit=ends[k];
      if(!v&&!(old&&exit))continue;
      const a=old||(from?{...v,x:from[0],y:from[1]}:v);
      const b=v||{...old,x:exit[0],y:exit[1]};
      const distance=Math.hypot(a.x-b.x,a.y-b.y);
      if(distance<2&&a.code===b.code&&a.h===b.h)continue;
      const lane=step.lanes?.[k]??(distance>=125&&!step.task?lanes[id]?.[k]||0:0);
      changed[k]={a,b,lane,distance:Math.hypot(distance,2*lane),enter:!old,leave:!v};
    }
    if(reduced||!Object.keys(changed).length)return {duration:base||(camera?320:0)};
    if(step.task&&Object.keys(changed).length<2)return normal;
    const groups=stageGroups(id,step);
    for(const k of [...orderFor(id,step,ids),...ids]){
      if(!changed[k]||tracks[k])continue;
      const group=groups.find(g=>g.includes(k)&&g.some(x=>x!==k&&changed[x]))||[k];
      const keys=group.filter(x=>changed[x]&&!tracks[x]);
      const length=Math.max(...keys.map(x=>changed[x].distance));
      const beat={keys,weight:clamp(length*1.52+220,280,980)};
      for(const x of keys)tracks[x]={...changed[x],beat};
      beats.push(beat);
    }
    // Establish the wider frame first. Do not pan across the actor in transit.
    const pan=camera?270:0, gap=80;
    const total=beats.reduce((n,b)=>n+b.weight,0);
    const overhead=pan+gap*(beats.length-1)+95;
    const duration=Math.max(base,total+overhead);
    let t=pan;
    for(const beat of beats){
      beat.start=t;
      beat.end=t+=(duration-overhead)*beat.weight/total;
      t+=gap;
    }
    return {duration,tracks,beats,pan};
  }
  function sample(motion,k,p,old,next,reduced){
    const track=motion?.tracks?.[k];
    if(reduced)return next?{unit:next,x:next.x,y:next.y,p:1,walking:false,alpha:1}:null;
    if(!track&&!next)return null;
    const {a,b,beat,enter,leave}=track||{a:old||next,b:next};
    const u=beat?clamp((p*motion.duration-beat.start)/(beat.end-beat.start),0,1):p;
    if(enter&&u===0||leave&&u===1)return null;
    const f=ease(u);
    let unit=u===0?a:b;
    if(u>0&&u<1&&a.h*b.h>0&&a.h!==b.h&&a.k===b.k)unit={...b,h:a.h+(b.h-a.h)*f};
    const walking=u>0&&u<1&&(a.x!==b.x||a.y!==b.y);
    const alpha=enter?Math.min(1,4*u):leave?Math.min(1,4*(1-u)):1;
    const offset=(track?.lane||0)*4*f*(1-f);
    return {unit,dx:b.x-a.x,x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f+offset,p:u,walking,alpha};
  }
  function view(motion,p){
    return motion?.pan?Math.min(1,p*motion.duration/motion.pan):p;
  }
  return {direct,conversation,plan,sample,view,facing,marks};
})();
