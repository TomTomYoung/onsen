'use strict';
// Combat belongs to Battle. The trial script owns clues, routes and the
// continuation after victory. Only data, never callbacks, enters a save.
const EpisodeTrials=(()=>{
  function play(step,run,v,ask,opt,done,go,words=GameStory.settings.messages.trials){
    const t=run.task,f=run.flags,name=step.trial;
    const p=t.phase;
    const next=(phase,note='')=>{t.phase=phase;t.note=note};
    const act=(label,fn,auto=false)=>opt(label,()=>{
      delete t.note;
      fn();
    },auto);
    const move=(label,note='',phase=p+1)=>act(label,()=>next(phase,note),true);
    const hint=(label,note)=>act(label,()=>{t.note=note});
    const pose=(key,x,y,code=key,h=0)=>v.move.push([key,x,y,code,h]);
    const msg=(prompt,...labels)=>ask(t.note||prompt,...labels);
    v.move=[];v.trialPhase=p;
    function fight(onVictory,guest){
      const {guests,...spec}=step.encounterSpec;
      const foes=guest==null?spec.foes:[guests[guest]];
      v.encounter={...spec,id:step.id+'.'+p,foes};
      v.onVictory=onVictory;
    }
    switch(name){
      case 'negative':{
        const frame=t.frame??1,w=t.width||0,open=frame===2&&w===4;
        const reveals=[words.negative.reveals,words.negative.reveals2,words.negative.reveals3,words.negative.reveals4,words.negative.reveals5];
        const replies=[words.negative.replies,words.negative.replies2,words.negative.replies3,words.negative.replies4];
        const detail=['',words.negative.detail,reveals[w],words.negative.detail2];
        msg(detail[frame],words.negative.msg,words.negative.msg2+frame+words.negative.msg3,words.negative.msg4);
        pose('lil',frame===1?419:245,359,'lil-',86);pose('cop',frame===1?200:292,363,'cop',124);
        pose('W',frame===3?-200:640,359,'W-',123);
        pose('passage',frame===3?-400:551,377,'passage',98);
        v.scene={negative:frame,width:w};
        v.detail=frame===2?words.negative.text:detail[frame];
        if(frame<3)act(words.negative.act,()=>{t.frame=frame+1;t.crop=false},frame===1);
        if(frame>1)act(words.negative.act2,()=>{t.frame=frame-1;t.crop=false},frame===3);
        if(frame===2&&w<4)act(words.negative.act3,()=>{t.width=w+1},true);
        act(words.negative.act4,()=>{
          if(t.crop){t.note=words.negative.act5;return}
          if(open){f.proof=true;done();return}
          t.note=words.negative.act6+(frame===1?words.negative.act7:frame===3?words.negative.act8:replies[w])+'」';
        },open);
        if(open){
          v.scene.crop=t.crop;
          act(t.crop?words.negative.act9:words.negative.act10,()=>{t.crop=!t.crop});
          if(t.crop)v.solution=v.options.length-1;
        }
        break;
      }
      case 'breaker':{
        pose('H',444,373,'H+');v.scene={breaker:p};
        msg([words.breaker.msg,words.breaker.msg2,words.breaker.msg3][p],
          words.breaker.msg4+(p?words.breaker.msg5:words.breaker.msg6),words.breaker.msg7+(p===2?'０':words.breaker.msg8),words.breaker.msg9+(p===2?words.breaker.msg10:words.breaker.msg11));
        if(!p){
          move(words.breaker.move);
          act(words.breaker.act,()=>next(0,words.breaker.next));
        }else if(p===1){
          move(words.breaker.act);
          act(words.breaker.act2,()=>next(0,words.breaker.next2));
        }else act(words.breaker.act3,()=>{f.powerOff=true;f.kahoForgot=true;done()});
        break;
      }
      case 'fortune':{
        const left=2-(t.miss||0);
        pose('school',p>=3?652:393,p>=3?285:389,'school',99);
        pose('P',p===1?312:484,380,'P',112);
        pose('log',470,p?407:242,'o14',84);
        v.scene={rope:!p,flow:p>=4};
        msg([words.fortune.msg,words.fortune.msg2,words.fortune.msg3,words.fortune.msg4,words.fortune.msg5][p],
          !p?words.fortune.msg6+left+words.fortune.msg7:words.fortune.msg8,p>=4?words.fortune.msg9:words.fortune.msg10,p>=3?words.fortune.msg11:words.fortune.msg12);

        if(!p){
          act(words.fortune.act,()=>{next(1);t.miss=0},true);
          act(words.fortune.act2,()=>{if(left===1){go(step.dest.miss);return}t.miss=1;t.note=words.fortune.act3});
        }else if(p<=2){
          if(p===1)fight(()=>next(2));
          else move(words.fortune.move);
          if(p===2)act(words.fortune.act4,()=>next(2,words.fortune.next));
        }else if(p===3)move(words.fortune.move2);
        else act(words.fortune.act5,()=>{f.returned=true;done()});
        if(p<4&&p!==1)hint(words.fortune.hint,words.fortune.hint2);
        break;
      }
      case 'count':{
        msg(!p?words.count.msg:words.count.msg2,words.count.msg3,p?words.count.msg4:words.count.msg5);
        pose('shade',p?574:-190,381,'shade');
        for(let i=0;i<3;i++)pose(['gov','gov_2','gov_3'][i],t.miss===i?-130:386+188*i,378,'gov',108);
        pose('H',t.miss===undefined?165:386+188*t.miss,396,'H');
        if(!p)move(words.count.move);
        else for(const [i,s] of [words.count.text,words.count.text2,words.count.text3].entries())act(s+words.count.act,()=>{
          if(i===1){f.count=true;done();return}
          t.miss=i;t.note=words.count.act2;
        },i===1);
        break;
      }
      case 'photo':{
        const round=t.round||0,index=round?1:2;
        v.scene={photo:p===1?index:-1};
        const four=['gh','gh_2','gh_3','gh_4'];
        for(let i=0;i<4;i++)pose(four[i],p===2?-220:552+(i%2)*196,i<2?281:395,'gh',89);
        msg([words.photo.msg,words.photo.msg2,words.photo.msg3][p],
          words.photo.msg4,p===2?words.photo.msg5:words.photo.msg6+(round+1)+words.photo.msg7);

        if(!p)move(words.photo.move);
        else if(p===1)for(const [i,k] of [words.photo.text,words.photo.text2,words.photo.text3,words.photo.text4].entries())act(k,()=>{
          if(i!==index){t.note=words.photo.act;return}
          t.round=round+1;next(round?3:0);
        },i===index);
        else if(p===3)fight(()=>next(2));
        else act(words.photo.act2,()=>{f.photograph=t.round;done()});
        break;
      }
      case 'conductor':{
        const n=t.people??3;
        for(let i=0;i<3;i++)pose('rider'+i,i<n?140+145*i:-180,271,'W',76);
        pose('guy',p?-160:712,371,'guy',117);
        msg(!p?words.conductor.msg:p===1?words.conductor.msg2:n?words.conductor.msg3:words.conductor.msg4,words.conductor.msg5+n+words.conductor.msg6,p===2?words.conductor.msg7:words.conductor.msg8);
        if(!p)fight(()=>next(1));
        else if(p===1){move(words.conductor.move);hint(words.conductor.hint,words.conductor.hint2)}
        else if(n){act(words.conductor.act,()=>{t.people=n-1},true);hint(words.conductor.hint3,words.conductor.hint4)}
        else act(words.conductor.hint3,()=>{f.passengers=0;done()});
        break;
      }
      case 'employees':{
        const released=p>=4;
        const title=[words.employees.title,words.employees.title2,words.employees.title3,words.employees.title4,words.employees.title5];
        msg(title[p],words.employees.msg+(released?words.employees.msg2:words.employees.msg3),p<3?words.employees.msg4:words.employees.msg5,released?words.employees.msg6:words.employees.msg7);
        pose('doc',released?-140:p>0?236:563,339,'doc',98);
        pose('tech',released?-160:p>0?126:414,302,'tech',94);
        pose('circle',405,p<3?202:391,'circle',111);
        pose('P',p===1?442:297,390,'P',113);
        v.detail=['悠介',words.employees.text,words.employees.text2,words.employees.text3,words.employees.text4][p];
        if(released)fight(()=>{f.staffHome=2;done()});
        else{
          move([words.employees.move,words.employees.move2,words.employees.move3,words.employees.move4][p]);
          act(p===2?words.employees.move4:words.employees.act,()=>next(0,p===2?words.employees.next:words.employees.next2));
        }
        break;
      }
      case 'soundcheck':case 'curtain':{
        const last=name==='curtain',n=last?2:1;
        const mask=t.audio||0;
        if(mask!==(1<<n)-1){
          msg(words.curtain.msg,words.curtain.msg2);
          for(let j=0;j<n;j++)if(!(mask>>j&1))act((last?[words.curtain.act,words.curtain.act2][j]+words.curtain.act3:'')+words.curtain.act4,()=>{t.audio=mask|1<<j});
        }else if(!p)fight(()=>next(1));
        else if(last)act(words.curtain.act5,()=>{f.ritsukoSealed=true;done()});
        else act(words.curtain.act6,()=>{f.mimicStopped=true;done()});
        break;
      }
      case 'assembly':{

        const second=p>=2;
        pose('robot',p===1||p===4?465:678,372,p===1||p===4?'robot-':'robot',117);
        pose('tech',p===2?770:-144,331,'q19-',103);
        pose('H',second?370:176,383,'H');
        msg([words.assembly.msg,words.assembly.msg2,words.assembly.msg3,words.assembly.msg4,words.assembly.msg5,words.assembly.msg6][p],
          second?words.assembly.msg7:words.assembly.msg8,p===1||p===4?words.assembly.msg9:words.assembly.msg10,words.assembly.msg11+(p<2?0:p<5?1:2)+' / 2');
        if(p===5)act(words.assembly.act,()=>{f.returnedMachines=2;done()});
        else if(p===2){
          fight(()=>next(3));
        }else if(p===1||p===4){move(words.assembly.move);act(words.assembly.act2,()=>next(p-1))}
        else {move(words.assembly.move2);hint(words.assembly.move,words.assembly.hint)}
        break;
      }
      case 'banquet':{
        const mask=t.gifts||0;
        msg(words.banquet.msg,words.banquet.msg2+(mask&1?words.banquet.msg3:words.banquet.msg4),words.banquet.msg5+(mask&2?words.banquet.msg6:words.banquet.msg4),words.banquet.msg7+(mask&4?words.banquet.msg8:words.banquet.msg4));
        for(const [i,label] of [words.banquet.text,words.banquet.text2,words.banquet.text3].entries()){
          pose('gift'+i,mask>>i&1?349+i*173:-130,296,['gem','o14','o21'][i],57);
          if(!(mask>>i&1))act(label,()=>{t.gifts=mask|1<<i});
        }
        act(words.banquet.act,()=>{f.gifts=mask;done()});break;
      }
      case 'crypt':{

        const mask=t.sealed||0,n=[1,2,4].filter(m=>m&mask).length;
        const {foes,guests}=step.encounterSpec;
        const pending=[0,1,2].find(i=>!(((f.gifts??7)|(t.beaten||0))>>i&1));
        msg(!p?words.crypt.msg:p===1?words.crypt.msg2:p===2?words.crypt.msg3:pending===undefined?words.crypt.msg4:words.crypt.msg5,words.crypt.msg6+(p===3?2:1)+' / 3',words.crypt.msg7+n+' / 3',words.crypt.msg8+(3-n)+words.crypt.msg9);
        for(let i=0;i<3;i++)pose('lid'+i,p===3?-160:403+174*i,305,mask>>i&1?'coffin^':'coffin',94);
        pose('guard',p===1?686:p===3&&pending!==undefined?710:-150,375,p===3&&pending!=null?guests[pending][0]:foes[0][0],129);
        if(!p){
          for(let i=0;i<3;i++)if(!(mask>>i&1))act(words.crypt.act+(i+1)+words.crypt.act2,()=>{t.box=i;next(1)});
          act(words.crypt.act3,()=>{f.sealed=mask;f.chimes=2;next(3)});
        }else if(p===1)fight(()=>next(2));
        else if(p===2)act(words.crypt.act4,()=>{t.sealed=mask|1<<t.box;next(0)});
        else if(pending!==undefined)fight(()=>{t.beaten=(t.beaten||0)|1<<pending;next(3)},pending);
        else act(words.crypt.act5,()=>{f.guestsFought=t.beaten||0;done()});
        break;
      }
      case 'screen':{
        msg(words.screen.msg,words.screen.msg2+(3-(t.shots||0))+words.screen.msg3,p?words.screen.msg4:'悠介',words.screen.msg5);
        pose('P',266,397,p?'H?':'H',108);
        act(words.screen.act,()=>go(step.dest.left),true);
        act(words.screen.act2,()=>go(step.dest.right));
        if(!p)move(words.screen.move,words.screen.move2);
        else act(words.screen.act3,()=>next(0));
        act(words.screen.act4,()=>{
          t.shots=(t.shots||0)+1;
          if(t.shots===3){t.shots=0;next(0,words.screen.next)}
          else t.note=p?words.screen.act5:words.screen.act6;
        });break;
      }
      case 'escort':{
        const count=p+1;
        msg(p===2?words.escort.msg:words.escort.msg2,words.escort.msg3+count+' / 3');
        pose('H',762,347,'H',72);
        pose('F',p>=1?675:539,345,'F',68);
        pose('guy',p>=2?581:453,365,'guy',72);
        if(p<2){move(p?words.escort.move:words.escort.move2);hint(words.escort.hint,words.escort.hint2)}
        else act(words.escort.act,()=>{f.escaped=3;done()});
        break;
      }
      case 'ticket':{
        msg(p?words.ticket.msg:words.ticket.msg2,...(p?[words.ticket.msg3,words.ticket.msg4,words.ticket.msg3]:[words.ticket.msg5,words.ticket.msg6]));
        for(let i=0;i<3;i++)pose('memory'+i,p?326+143*i:-190,369,['W','H','guy'][i],93);
        act(words.ticket.act,()=>{f.frontRow=true;done()},true);
        for(const label of [words.ticket.text,words.ticket.text2])act(label,()=>next(0,words.ticket.next));
        act(p?words.ticket.act2:words.ticket.act3,()=>next(1-p));
        break;
      }
      case 'target':{
        v.scene={beam:p<2};
        pose('F',p===2?470:479,p===2?369:245,'F-',88);
        msg([words.target.msg,words.target.msg2,words.target.msg3][p],
          words.target.msg4,!p?words.target.msg5:words.target.msg6,p===2?words.target.msg7:words.target.msg8);
        if(!p){move(words.target.move);hint(words.target.hint,words.target.hint2)}
        else if(p===1){move(words.target.move2);hint(words.target.hint3,words.target.hint4)}
        else act(words.target.act,()=>{f.blocked=true;done()});
        break;
      }
      case 'armor':{

        pose('P',294,382,'P',114);pose('q20',p===3?-180:721,375,'q20',116);
        pose('q19',t.removed?-170:503,311,'q19-',98);
        msg([words.armor.msg,words.armor.msg2,words.armor.msg3,words.armor.msg4][p],
          t.removed?words.armor.msg5:words.armor.msg6,p===3?words.armor.msg7:words.armor.msg8);
        if(!p)move(words.armor.move);
        else if(p===1){
          act(words.armor.act,()=>{t.removed=true;next(t.cleared?3:2)},true);

          if(!t.cleared)move(words.armor.move2,'',2);
          v.solution=0;
        }else if(p===2)fight(()=>{t.cleared=true;next(t.removed?3:0)});
        else act(words.armor.act2,()=>{f.disarmed=t.removed&&t.cleared;done()});
        break;
      }
      case 'minister':{

        // The minister stays behind the locked door until the reply.
        pose('guard',650,372,p<2?'swat':'swat^',114);
        pose('F',p===0?206:396,390,p<2?'B':'F',112);
        if(p===0){
          msg(words.minister.msg,words.minister.msg2,words.minister.msg3);
          move(words.minister.move);hint(words.minister.hint,words.minister.hint2);
        }else if(p===1){
          msg(words.minister.msg4,words.minister.msg2,words.minister.msg3);
          fight(()=>next(2));
        }else{
          msg(words.minister.msg5,words.minister.msg2,words.minister.msg6);
          act(words.minister.act,()=>{f.rescuedMinister=true;done()});
        }break;
      }
      case 'studio':{
        const orders=[
          [words.studio.orders,words.studio.orders2,words.studio.orders3,words.studio.orders4],
          [words.studio.orders5,words.studio.orders6,words.studio.orders7,words.studio.orders8],
          [words.studio.orders9,words.studio.orders10,words.studio.orders11,words.studio.orders12],
          [words.studio.orders13,words.studio.orders14,words.studio.orders15,words.studio.orders16],
          [words.studio.orders17,words.studio.orders18,words.studio.orders19,words.studio.orders20],
          [words.studio.orders21,words.studio.orders22,words.studio.orders23,words.studio.orders24],
          [words.studio.orders25,words.studio.orders26,words.studio.orders27,words.studio.orders28],
          [words.studio.orders29,words.studio.orders30,words.studio.orders31,words.studio.orders32]
        ];
        const [q,label,bad,note]=orders[p];
        pose('H',[746,746,746,746,363,363,765,735][p],p<4?396:350,p===6?'H?-':'H-',98);
        pose('F',p<2?170:p===2?405:p===3?692:232,p===2?425:370,p<2?'B':'F',108);
        pose('robot',p<4?1000:582,392,'robot-',158);
        pose('operator',p>0&&p<4?582:-150,376,'swat-',119);
        pose('suitRan',p<2?-220:136,401,'robot',138);
        pose('chair',463,390,'seat',80);
        pose('tv',p<4?-160:308,374,'tv',90);
        pose('ret',p===5||p===6?668:-160,289,'ret',34);
        v.scene={studio:true,door:!p,bound:p<4,cell:p>=5&&p<7,carrying:p===7,shield:p>0};
        msg(q,p<4?words.studio.msg:'悠介',words.studio.msg2,words.studio.msg3+(p?'0':'1'));
        if(p===5||p===6)v.detail=words.studio.text;
        act(label,()=>{
          if(p===0)f.emergencyUsed=true;
          if(p===3)f.freed=true;
          if(p===4)f.rearCamera=true;
          if(p===6)f.cell=true;
          if(p===7){f.delivered=true;done()}else next(p+1);
        },true);
        hint(bad,note);break;
      }
      case 'captain':{
        // Starting directly at this scene in the theatre includes the recovered pack.
        v.music='battle';
        pose('P',p?376:249,388,'P',120);
        pose('robot',p===2?548:p>=3?427:155,361,'robot',144);
        pose('swat',705,388,p===4?'swat^':'swat-',156);
        v.scene={shield:p<2,installed:p>0,cellX:p===2?517:p>=3?396:123,carrying:!p};
        if(p===0){
          msg(words.captain.msg,'悠介',words.captain.msg2,words.captain.msg3);
          act(words.captain.act,()=>{f.cell=false;f.installed=true;next(1)},true);
          hint(words.captain.hint,words.captain.hint2);
        }else if(p===1){
          msg(words.captain.msg4,words.captain.msg5,words.captain.msg6);
          act(words.captain.act2,()=>{f.brokenShield=true;next(2)});
        }else if(p===2)fight(()=>next(3));
        else{
          msg(words.captain.msg7,words.captain.msg8);
          act(words.captain.act3,()=>{f.saved=43;f.captain=true;done()});
        }
        break;
      }
      case 'shadow':{

        const m=t.lights||0;
        if(p===0){
          msg(words.shadow.msg,
            words.shadow.msg2+(m&1?words.shadow.msg3:words.shadow.msg4),words.shadow.msg5+(m&2?words.shadow.msg3:words.shadow.msg4));
          v.scene={keys:m};
          for(const [s,bit] of [[words.shadow.text,2],[words.shadow.text2,1]])if(!(m&bit))act(s,()=>{
            t.lights=m|bit;t.shadow=bit;
            if(t.lights===3)next(1,words.shadow.next);
          },!(m&bit));
          pose('shade',t.shadow===2?411:176,366,'shade');
        }else{
          msg(words.shadow.msg6,words.shadow.msg7,p===1?words.shadow.msg8:words.shadow.msg9);
          if(p===1){
            v.detail=words.shadow.text3;

            act(words.shadow.act,()=>{f.shadow='lamp';next(2,words.shadow.next2);},true);
            act(words.shadow.act2,()=>{f.shadow='blade';next(2,words.shadow.next3);});

          }else{
            if(f.shadow==='lamp')pose('lamp',-150,400);
            pose('blade',-150,400);
            fight(done);
          }
        }break;
      }
      case 'spear':{

        const m=t.bells||0;
        if(!p){
          msg(words.spear.msg,words.spear.msg2+(m&1?words.spear.msg3:words.spear.msg4),words.spear.msg5+(m&2?words.spear.msg3:words.spear.msg4));
          if(m!==3){
            for(const [i,mark] of [words.spear.text,words.spear.text2,words.spear.text3,words.spear.text4].entries())act(mark+words.spear.act,()=>{t.hole=i;next(1)},!(m&1)?i===0:i===1);
            v.detail=words.spear.text5;
          }
        }else if(p===1){
          msg(words.spear.msg6,words.spear.msg7+words.spear.msg8[t.hole]);
          act(words.spear.act2,()=>{
            if(t.hole<2)t.bells=m|1<<t.hole;
            next(t.bells===3?2:0,t.bells===3?words.spear.next:t.bells!==m&&t.hole<2?words.spear.next2:words.spear.next3);
          });
          move(words.spear.move,'',0);v.solution=0;
        }else{
          msg(words.spear.msg9,words.spear.msg10,p===2?words.spear.msg11:words.spear.msg12);
          if(p===2){
          v.detail=words.spear.text6;
            act(words.spear.act3,()=>{next(3,words.spear.next4);},true);

          }else{
            pose('hole_2',868,307,'hole',78);
            fight(()=>{f.bells=m;done()});
          }
        }break;
      }
      case 'castle':{

        const terrain=[words.castle.terrain,words.castle.terrain2,words.castle.terrain3,words.castle.terrain4,words.castle.terrain5,words.castle.terrain6,words.castle.terrain7];
        const labels=[words.castle.labels,words.castle.labels2,words.castle.labels3,words.castle.labels4,words.castle.labels5,words.castle.labels4,words.castle.labels6];
        const left=t.left??3;
        v.scene={castle:p,left};
        v.place=words.castle.text+terrain[p];
        pose('king',p<2?1100:p>=5?740:677,385,p===6?'king^':'king',167);
        pose('drum',p>=5?-140:389,394,'drum',82);
        msg([words.castle.msg,words.castle.msg2,words.castle.msg3,words.castle.msg4,words.castle.msg5,words.castle.msg6,words.castle.msg7][p],
          terrain[p],labels[p],p===4?words.castle.msg8+left+words.castle.msg9:p>4?words.castle.msg10:words.castle.msg11);
        if(p<2){
          act(labels[p]+words.castle.act,()=>next(p+1,p===0?words.castle.next:''),true);
          hint(labels[p]+words.castle.hint,words.castle.hint2);
        }else if(p===2){
          v.detail=words.castle.text2;
          act(words.castle.act2,()=>next(3),true);
          hint(words.castle.hint3,words.castle.hint4);
        }else if(p===3){
          fight(()=>{t.left=3;next(4)});
        }else if(p===4){
          v.detail=words.castle.text3;
          act(words.castle.act3,()=>{f.castle=true;next(5)},true);
          for(const label of [words.castle.text4,words.castle.text5])act(label,()=>{
            t.left--;
            if(t.left===0){
              t.retries=(t.retries||0)+1;t.left=3;
              t.note=words.castle.act4;
            }else t.note=words.castle.act5+t.left+words.castle.act6;
          });
        }else if(p===5){
          fight(()=>next(6));
        }else act(words.castle.act7,()=>{f.nobunaga={retries:t.retries||0};done()});
        break;
      }
      default:throw Error('Unknown encounter '+name);
    }
  }
  function draw(c,v,words=GameStory.settings.messages.trials){
    c.save();c.textBaseline='middle';c.textAlign='center';
    const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
    const text=(x,y,str,size=16,color='#fff4ca')=>{c.fillStyle=color;c.font='bold '+size+'px sans-serif';c.fillText(str,x,y)};
    const line=(x,y,X,Y,color,w)=>{c.beginPath();c.strokeStyle=color;c.lineWidth=w;c.moveTo(x,y);c.lineTo(X,Y);c.stroke()};
    const s=v.scene||{};
    if(s.negative){
      const right=s.negative===2?[438,629,638,664,807][s.width]:797;
      box(0,160,s.crop?495:130,275,'#07081de8');box(right,160,960-right,275,'#07081df9');
      c.strokeStyle='#f7e9ce';c.lineWidth=3;c.strokeRect(130,172,right-130,247);
      if(s.negative===2&&s.width)text(622,285,'★',15);
      if(s.negative===2&&s.width===4)text(739,204,words.draw.text);
      if(!s.crop)text(288,201,s.negative===1?words.draw.text2:words.draw.text3);
    }
    if(s.breaker!=null){
      box(534,189,232,149,'#363d51');box(543,198,213,131,'#141c2c');
      text(650,223,words.draw.text4);line(613,263,686,263,'#505877',13);
      box(s.breaker?601:668,244,29,39,s.breaker?'#ff917c':'#83efd5');
      if(s.breaker===2){c.strokeStyle='#ffdd75';c.beginPath();c.arc(615,263,27,0,Math.PI*2);c.stroke()}
      text(650,308,s.breaker===2?words.draw.text5:s.breaker?words.draw.text6:words.draw.text7);
    }
    if(s.rope)line(470,138,470,220,'#f1bf7c',5);
    if(s.flow)for(let x=174;x<565;x+=26)text(x,211+Math.sin(x*.012)*20,'✦',16,'#ffde69');
    if(s.photo!=null){
      box(250,163,194,188,'#eee9d4');
      for(let i=0;i<4;i++){
        const x=258+i%2*91,y=171+Math.floor(i/2)*88;
        box(x,y,86,83,s.photo<0?'#aaa7a1':s.photo===i?'#050512':'#98bacd');
        if(s.photo<0)text(x+43,y+43,'？',24);
        else{
          box(x+30,y+18,26,28,'#e7c9b3');box(x+30,y+15,26,10,'#393042');
          box(x+19,y+47,48,36,'#65678b');box(x+41,y+47,6,27,'#f4eff3');
        }
      }
    }
    if(s.beam!=null){
      line(717,326,s.beam?235:496,326,s.beam?'#f65e75':'#74e1d7',4);
      box(441,360,78,12,'#3b4566');text(484,183,s.beam?words.draw.text8:words.draw.text9);
    }
    if(s.studio&&s.door){
      box(495,175,221,196,'#252942');
      for(const x of [500,608]){
        box(x,180,102,185,'#777385');box(x+5,186,92,170,'#484961');
        box(x+42,260,22,10,'#dad29c');
      }
    }
    if(s.bound)for(let i=0;i<3;i++)line(711,312+i*6,781,317+i*6,'#e7bc85',4);
    if(s.shield){
      const x=s.studio?508:632;
      box(x,264,22,92,'#314957');box(x-5,268,22,79,'#91dbf9');box(x,274,15,66,'#447999');
      line(x-1,308,x+17,308,'#fbe8b9',6);
    }
    if(s.cell){
      // A second view of the rear socket on the studio monitor.
      c.save();c.translate(568,19);c.scale(.84,.84);
      box(182,162,217,111,'#8c98ad');box(186,166,209,103,'#162337');
      for(let x=190;x<392;x+=10)line(x,170,x,264,'#1c3046',1);
      for(const x of [226,322]){box(x,190,36,62,'#3f556f');box(x+5,194,26,51,'#97b5c8')}
      box(250,182,84,75,'#822d36');box(260,187,64,62,'#4f2137');
      box(270,201,44,31,'#f64b47');box(314,208,8,16,'#ead2a6');
      c.strokeStyle='#ffe196';c.strokeRect(265,196,63,42);
      line(327,217,369,184,'#ffe196',2);text(375,178,'●',12,'#e8604d');c.restore();
    }
    if(s.cell||s.carrying||s.installed){
      const x=s.cell?653:s.studio?677:s.carrying?220:(s.cellX||123);
      const y=s.cell?246:262;
      box(x,y,29,22,'#281824');box(x+4,y+4,21,14,s.installed?'#79f4cf':'#f43b37');box(x+25,y+6,7,8,'#ffe4b7');
    }
    if(s.keys!=null)for(let i=0;i<2;i++)text(178+i*232,361,s.keys&1<<i?'●':'○',28,'#fff');
    if(s.castle!=null){
      const p=s.castle;
      const tower=(x,y)=>{
        for(let i=0;i<3;i++){
          box(x-31+i*5,y-18-i*19,62-i*10,16,'#f4d8aa');
          box(x-40+i*5,y-22-i*19,80-i*10,7,'#222c46');
          for(let j=-1;j<=1;j++)box(x-3+j*12,y-14-i*19,6,10,'#5b4241');
        }
      };
      if(p<2){
        tower(p?216:625,240);
        if(p)for(let i=0;i<9;i++)box(324+i*25,218,23,22,'#925e40');
      }
      if(p===2)for(let i=0;i<5;i++){
        box(436+i*32,198,18,43,'#612d2a');box(432+i*32,191,26,8,'#202030');line(450+i*32,206,403+i*32,221,'#e2e0c9',5);
      }
      if(p>=4){
        const x=p===4?688:242;
        box(156,245,165,30,'#18203bee');box(605,245,169,30,'#18203bee');
        text(238,260,words.draw.text10);text(691,260,words.draw.text11,17,p===4?'#ff928c':'#8ee9ca');
        c.beginPath();c.fillStyle='#170e1dc9';c.ellipse(x,234,66,11,0,0,2*Math.PI);c.fill();
        tower(x,231-(p===4?10*s.left:0));
      }
    }
    c.restore();
  }
  return {play,draw};
})();
