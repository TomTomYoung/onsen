'use strict';
// Interactive beats in resident stories. Only plain data lives in run. Each
// render rebuilds the input handlers so saves, rewinds and previews are isolated.
const EpisodeGames=(()=>{
  const count=x=>x.toString(2).split('1').length-1;
  function view(step,run,settings=GameStory.settings){
    const words=settings.messages.games;
    const forts=[words.common.forts,words.common.forts2,words.common.forts3,words.common.forts4];
    const f=run.flags, t=run.task??={phase:0}, p=t.phase;
    const v={...step,options:[],solution:0,focus:'wide',badges:[]};
    const answer=[];
    const ask=(body,...badges)=>{v.body=body;v.badges=badges};
    function opt(label,fn,good=false){
      if(good)v.solution=answer.length;
      answer.push(fn); v.options.push([label]);
    }
    function done(){delete run.task;run.pos++}
    function go(n){run.next=n-1;run.leave=true;done()}
    function phase(i){t.phase=i;delete t.note}
    function sequence(list){
      const [title,label,alt,hint]=list[p];
      ask(t.note||title,...list.map((row,i)=>(i<p?words.sequence.ask:i===p?'▶　':'　')+row[1]));
      const yes=()=>p+1===list.length?done():phase(p+1);
      if(alt&&p%2)opt(alt,()=>t.note=hint);
      opt(label,yes,true);
      if(alt&&!(p%2))opt(alt,()=>t.note=hint);
    }
    switch(step.task){
      case 'witnesses':{
        const seen=t.seen??=[];
        if(t.speaker!=null){
          const [who,body]=step.people[t.speaker];
          v.who=who;v.body=body;v.options=[[words.witnesses.text]];
          doneTalking();
        }else{
          ask(words.witnesses.ask);
          step.people.forEach(([who],i)=>{
            if(!seen.includes(i))opt(who,()=>{t.speaker=i;seen.push(i)});
          });
        }
        function doneTalking(){
          answer.push(()=>{delete t.speaker;if(seen.length===step.people.length)done()});
        }
        break;
      }
      case 'invitation':
        ask(words.invitation.ask);
        opt(words.invitation.opt,()=>{f.dinner=true;done()});opt(words.invitation.opt2,()=>{delete f.dinner;done()});break;
      case 'homeSpell':
        ask(t.note||words.homeSpell.ask,words.homeSpell.ask2);
        opt(words.homeSpell.opt,done,true);opt(words.homeSpell.opt2,()=>t.note=words.homeSpell.opt3);
        opt(words.homeSpell.opt4,()=>t.note=words.homeSpell.opt5);break;
      case 'seats':{
        const left=3-(t.failed||0);
        const seats=[1,2,3,4];
        ask(t.note||[words.seats.ask,words.seats.ask2,words.seats.ask3][p],
          ...seats.map(n=>n+'　'+(t.a===n?'悠介':t.b===n?words.seats.ask4:words.seats.ask5)));
        v.ceiling=3-left;
        v.move=[['H',t.a?238+158*(t.a-1):118,t.a?390:440],['F',t.b?238+158*(t.b-1):826,t.b?390:441,'F-']];
        v.detail=(t.sample?words.seats.text:words.seats.text2)+words.seats.text3+left+words.seats.text4;
        if(t.sample){
          v.move=[['F',238,390,'F-'],['H',554,390]];
          ask(words.seats.ask6,words.seats.ask7,words.seats.ask8,words.seats.ask9,words.seats.ask10);
          opt(words.seats.opt,()=>{t.sample=false});
          break;
        }
        if(p<2)for(const n of seats){
          if(t.a!==n)opt(words.seats.opt2+n,()=>{t[p?'b':'a']=n;phase(p+1)},n===(p?4:2));
        }
        else opt(words.seats.opt3,()=>{
          if(t.a===2&&t.b===4)return done();
          t.failed=(t.failed||0)+1;t.a=t.b=null;phase(0);
          if(t.failed===3){t.failed=0;t.note=words.seats.opt4}
          else if(!t.hint){t.hint=true;t.note=words.seats.opt5}
          else t.note=words.seats.opt6;
        });
        opt(words.seats.opt7,()=>{t.sample=true});
        if(p)opt(words.seats.opt8,()=>{phase(0);t.a=t.b=null});
        break;
      }
      case 'statues': sequence([
        [words.statues.sequence,words.statues.sequence2,words.statues.sequence3,words.statues.sequence4],
        [words.statues.sequence5,words.statues.sequence6,words.statues.sequence7,words.statues.sequence8],
        [words.statues.sequence9,words.statues.sequence10]
      ]); break;
      case 'twins':sequence([
        [words.twins.sequence,words.twins.sequence2,words.twins.sequence3,words.twins.sequence4],
        [words.twins.sequence5,words.twins.sequence6,words.twins.sequence7,words.twins.sequence8]
      ]);break;
      case 'bus':{
        const hp=t.door??3;
        ask([words.bus.ask,words.bus.ask2,words.bus.ask3][p],
          words.bus.ask4+('■'.repeat(hp)+'□'.repeat(3-hp)),words.bus.ask5+[words.bus.ask6,words.bus.ask7,words.bus.ask8][p]);
        [words.bus.text,words.bus.text2].forEach((s,i)=>opt(s,()=>{
          t.door=hp-(i===p%2?0:2);
          if(t.door<=0){f.broken=true;go(step.dest.broken)}
          else if(p===2){f.front=true;go(step.dest.front)}
          else phase(p+1);
        },i===p%2));
        break;
      }
      case 'army':
        ask(words.army.ask,words.army.ask2,words.army.ask3,words.army.ask4);
        opt(words.army.opt,()=>{f.army='杏';phase(1)});
        opt(words.army.opt2,()=>{f.army='源';phase(1)});
        if(p){
          answer.length=v.options.length=0;
          const shield=f.army==='源';
          ask(shield?words.army.ask5:words.army.ask6,shield?words.army.ask7:words.army.ask8,shield?words.army.ask9:words.army.ask10);
          opt(shield?words.army.opt3:words.army.opt4,done);
          opt(words.army.opt5,()=>phase(0));
        }
        break;
      case 'search':{
        // Use unscaled, active exploration time. No wall-clock deadline in a save.
        f.searchMs??=0;
        const rooms=[words.search.rooms,words.search.rooms2,words.search.rooms3,words.search.rooms4,words.search.rooms5];
        const links=[[3,1],[0,2],[1],[4,0],[3]];
        const clues=[words.search.clues,words.search.clues2,words.search.clues3,words.search.clues4,words.search.clues5];
        v.move=[['H',[348,555,804,210,470][p],[390,332,400,320,378][p]]];
        v.place=rooms[p];
        ask(t.note||clues[p],...rooms.map((s,i)=>(i===p?'▶ ':'')+s));
        if(p===4)opt(words.search.opt,()=>{f.late=f.searchMs>=60000;f.metEmi=true;done()});
        for(const i of links[p])opt(rooms[i]+words.search.opt2,()=>phase(i));
        if(p!==4)opt(words.search.opt3,()=>{t.note=[words.search.opt4,words.search.opt5,words.search.opt6,words.search.opt7][p]});
        break;
      }
      case 'orders':{
        const jobs=[words.orders.jobs,words.orders.jobs2,words.orders.jobs3],people=[words.orders.people,words.orders.people2,words.orders.people3];
        ask(t.note||(words.orders.ask+(p+1)+'　'+jobs[p]+words.orders.ask2),...jobs.map((s,i)=>s+'　'+(i<p?people[i]:words.orders.ask3)));
        [words.orders.people2,words.orders.people3,words.orders.people].forEach(s=>opt(s,()=>{
          if(people[p]!==s)t.note=words.orders.opt+jobs[people.indexOf(s)]+words.orders.opt2+jobs[p]+words.orders.opt3;
          else if(p===2)done();else phase(p+1);
        },people[p]===s)); break;
      }
      case 'broadcast':{
        const turns=[
          [words.broadcast.turns,words.broadcast.turns2,words.broadcast.turns3],
          [words.broadcast.turns4,words.broadcast.turns5,words.broadcast.turns6],
          [words.broadcast.turns,words.broadcast.turns7,words.broadcast.turns8],
          [words.broadcast.turns9,words.broadcast.turns10,words.broadcast.turns11],
          [words.broadcast.turns12,words.broadcast.turns6,words.broadcast.turns5],
          [words.broadcast.turns13,words.broadcast.turns14],
          [words.broadcast.turns15,words.broadcast.turns16,words.broadcast.turns3],
          [words.broadcast.turns17,words.broadcast.turns18,words.broadcast.turns19],
          [words.broadcast.turns20,words.broadcast.turns21]
        ];
        const [q,right,wrong]=turns[p];
        v.move=[['swat',668,362,p>1?'swat^':'swat',112],['F',p<4?490:p<7?554:690,402,'F',103]];
        v.place=[0,2,6].includes(p)?words.broadcast.text:words.broadcast.text2;
        ask(t.note||q,p===0||p===2||p===6?words.broadcast.ask:words.broadcast.ask2,words.broadcast.ask3+(p<6?0:20)+' / 40',words.broadcast.ask4+(p===0?3:p<3?2:1)+words.broadcast.ask5,p<6?words.broadcast.ask6:words.broadcast.ask7);
        const miss=()=>{t.note=words.broadcast.miss+q};
        if(wrong&&p%2)opt(wrong,miss);
        opt(right,()=>{if(p===8){f.saved=40;done()}else phase(p+1)},true);
        if(wrong&&p%2===0)opt(wrong,miss);
        break;
      }
      case 'visits':{
        f.visits??=[];
        ask(p?words.visits.ask:words.visits.ask2,
          ...['階段側','廊下の奥'].map(s=>s+(f.visits.includes(s)?words.visits.ask3:words.visits.ask4)));
        if(p)opt(t.home+words.visits.opt,()=>{f.visits.push(t.home);if(f.visits.length===2)done();else phase(0)});
        else for(const s of ['階段側','廊下の奥'])if(!f.visits.includes(s))opt(s,()=>{t.home=s;phase(1)});
        break;
      }
      case 'stage':{
        const m=t.open||0,a=t.arrived||0;
        ask(t.note||[words.stage.ask,words.stage.ask2][p],
          ...[1,2].map(i=>(i===1?words.stage.ask3:words.stage.ask4)+'　'+(a&i?words.stage.ask5:m&i?words.stage.ask6:words.stage.ask7)),words.stage.ask8+((t.koito?1:0)+3*count(a))+' / 7');
        v.move=['star','guy','school','acto','W','suit'].map((key,i)=>{
          const side=i<3?1:2;
          return [key,a&side?244+i*92:(side===1?130:805),a&side?315:275+i%3*65];
        });
        if(p&&!t.koito){
          ask(words.stage.ask9);
          opt(words.stage.opt,()=>{t.koito=true;t.note=words.stage.opt2});
        }else if(p){
          opt(words.stage.opt3,()=>t.note=words.stage.opt4);
          opt(words.stage.opt5,done,true);
        }else [1,2].forEach(i=>{
          if(!(a&i))opt((i===1?words.stage.opt6:words.stage.opt7)+(m&i?words.stage.opt8:words.stage.opt9),()=>{
            if(m&i){t.arrived=a|i;if(t.arrived===3)phase(1)}else t.open=m|i;
          });
        });
        break;
      }
      case 'seatsLive':
      case 'gates':{
        const gates=step.task==='gates', names=gates?[words.gates.names,words.gates.names2,words.gates.names3]:[words.gates.names4,words.gates.names5];
        const m=t.mask||0,all=count(m)===names.length;
        ask(gates?(all?words.gates.ask:words.gates.ask2):words.gates.ask3,
          ...names.map((s,i)=>s+'　'+(m>>i&1?(gates?words.gates.ask4:words.gates.ask5):(gates?words.gates.ask6:words.gates.ask7))));
        names.forEach((s,i)=>{if(!(m>>i&1))opt(s+(gates?words.gates.opt:words.gates.opt2),()=>{
          t.mask=m|1<<i;
          if(!gates&&count(t.mask)===2){f.guests=2;done()}
        })});
        if(gates)v.move=[['knight',m&1?142:386,412],['knight_2',m&4?880:762,397]];
        // Whichever chair the player pulled first, its occupant goes first.
        else if(m)v.move=m&1?[['guy',474,659]]:[['W',587,659]];
        if(all)opt(words.gates.opt3,()=>{f.gates=m;done()});
        break;
      }
      case 'ring':
        ask(p?(f.refused?words.ring.ask:words.ring.ask2):words.ring.ask3,
          words.ring.ask4+(p?'　◎':''),words.ring.ask5+(!p?'　◎':''));
        opt(words.ring.opt,()=>{if(p){f.ring=true;done()}else phase(1)});
        if(!p){v.cancel=1;opt(words.ring.opt2,()=>{f.refused=true;phase(1)},true)}
        break;
      case 'letters':{
        const y=t.year??1;
        ask(t.note||(words.letters.ask+y+words.letters.ask2),
          words.letters.ask3+y+words.letters.ask4,words.letters.ask5+y+words.letters.ask6,words.letters.ask7+y+words.letters.ask4);
        v.detail=y===1?words.letters.text:words.letters.text2;
        opt(words.letters.opt,()=>{t.year=y===1?12:y-1;delete t.note});
        opt(words.letters.opt2,()=>{t.year=y%12+1;delete t.note});
        opt(words.letters.opt3,()=>{if(y===1){f.letter=y;done()}else t.note=y+words.letters.opt4},y===1);
        break;
      }
      case 'camera':{
        const m=t.window||0,n=count(m);
        v.move=[['camera',p?400:360+(t.lens||0)*100,p?400:325]];
        ask(t.note||words.camera.ask,...[words.camera.ask2,words.camera.ask3,words.camera.ask4].map((s,i)=>s+'　'+(m>>i&1?words.camera.ask5:words.camera.ask6)));
        v.detail=words.camera.text+(p?f.audience:n)+words.camera.text2;
        if(p)opt(words.camera.opt,done);
        else{
          [words.camera.ask2,words.camera.ask3,words.camera.ask4].forEach((s,i)=>opt(s+words.camera.opt2,()=>{
            t.note=(m>>i&1)?words.camera.opt3:words.camera.opt4;
            t.window=m|1<<i;t.lens=i;
          },n===i&&i<2));
          if(n>=2)opt(words.camera.opt5,()=>{f.audience=n*1000;phase(1);t.note=words.camera.opt6},true);
        }
        break;
      }
      case 'forts':{
        const m=f.forts||0;
        ask(words.forts.ask,...forts.map((s,i)=>s[0]+(m>>i&1?words.forts.ask2:(f.paths>>i&1)?words.forts.ask3:words.forts.ask4)));
        if(m===15)opt(words.forts.opt,()=>go(step.dest.complete));
        else forts.forEach((s,i)=>{if(!(m>>i&1))opt(s,()=>go(step.dest.fort[i]))});
        break;
      }
      case 'fortEntry':{
        const i=run.ch+1-settings.records.fort.first;
        ask(forts[i]+words.fortEntry.ask, words.fortEntry.ask2+count(f.forts||0)+' / 4');
        opt(words.fortEntry.opt,()=>{f.paths|=1<<i;done()});
        opt(words.fortEntry.opt2,()=>{f.paths|=1<<i;go(step.dest.hall)});
        break;
      }
      case 'trial':
        EpisodeTrials.play(step,run,v,ask,opt,done,go,settings.messages.trials);
        break;
      case 'slope':{
        const y=[420,346,272][p];
        v.move=[['H',480,y,'H+',92]];
        if(p<2){
          t.remaining??=12000;
          ask(p?words.slope.ask:words.slope.ask2,words.slope.ask3,words.slope.ask4);
          opt(p?words.slope.opt:words.slope.opt2,()=>phase(p+1),true);
          opt(words.slope.opt3,()=>go(step.dest.retry));
          v.timer=t;v.timeoutIndex=1;
        }else{
          ask(words.slope.ask5,words.slope.ask6,words.slope.ask7);
          opt(words.slope.opt4,()=>go(step.dest.high));opt(words.slope.opt5,()=>go(step.dest.low));
        }
        break;
      }
      case 'sumo':
        v.move=[['H',p===1?668:762,p===1?302:397]];
        ask(t.note||words.sumo.ask,p?words.sumo.ask2:words.sumo.ask3,words.sumo.ask4+(t.resets||0));
        if(p){
          opt(words.sumo.opt,()=>{f.callMother=true;go(step.dest.mother)});
          opt(words.sumo.opt2,()=>go(step.dest.ring));
        }else{
          opt(words.sumo.opt3,()=>phase(1));
          opt(words.sumo.opt2,()=>go(step.dest.ring));
          opt(words.sumo.opt4,()=>phase(2));
        }
        if(p===2){
          answer.length=v.options.length=0;
          ask(words.sumo.ask5);
          [words.sumo.text,words.sumo.text2,words.sumo.text3].forEach(s=>opt(s,()=>{
            phase(0);t.resets=(t.resets||0)+1;t.note=s+words.sumo.opt5;
          }));
        }
        break;
      case 'prints':case 'wide':{
        const wide=step.task==='wide';
        const d=f.darkroom??={left:wide?10:30,wide,last:wide?50:30};
        const i=60-d.left;
        const shown=d.sheet?i:d.last;
        v.move=[['reel',480,272,'reel',shown<50?1:shown===50?2:shown<59?3:4]];
        const desc=i=>i===60?words.wide.desc:i>=59?words.wide.desc2:i>50?words.wide.desc3:i===50?words.wide.desc4:i===49?words.wide.desc5:words.wide.desc6;
        const title=d.sheet?words.wide.title+i+words.wide.title2+desc(i):words.wide.title3+(d.wide?words.wide.title4:words.wide.title5);
        ask(!d.sheet&&d.left===1&&!d.wide?words.wide.ask:!d.sheet&&i===30?words.wide.ask2:t.note||title,words.wide.ask3+d.left+words.wide.ask4,d.sheet||words.wide.ask5,words.wide.ask6+d.last+words.wide.ask7);
        v.detail=words.wide.text+(d.last>=51&&d.wide&&!f.sawRun?words.wide.text2:d.last>=50?words.wide.text3:words.wide.text4)+'」';
        if(d.wide&&d.last>=51&&!f.sawRun){
          ask(words.wide.ask8,words.wide.ask3+d.left+words.wide.ask4,words.wide.ask6+d.last+words.wide.ask7);
          opt(words.wide.opt,()=>{f.sawRun=true;delete t.note});
          break;
        }
        if(d.last>31&&d.last<49)v.detail='';
        if(d.last===49)v.detail=words.wide.text5;
        if(d.sheet==='露光済み')opt(words.wide.opt2,()=>{d.sheet=words.wide.opt3;delete t.note});
        else if(d.sheet==='乾燥済み')opt(words.wide.opt4,()=>{
          d.last=i;delete d.sheet;
          if(i>=50)f.fifty=true;
          if(!d.left)return go(step.dest.timeout);
          t.note=i+words.wide.opt5+desc(i)+'。';
        });
        else{
          if(wide&&d.left===1)opt(words.wide.opt6,()=>{d.mother=true;done()});
          else opt(words.wide.opt7,()=>{
            d.left--;
            if(i===30){d.sheet=words.wide.opt8;delete t.note;return}
            d.last=i+1;
            if(d.last>=50)f.fifty=true;
            if(!d.left)return go(step.dest.timeout);
            t.note=d.last+words.wide.opt9+desc(d.last)+'。';
          });
          if(!wide){
            opt(words.wide.opt10,()=>{d.wide=true;go(step.dest.wide)},i===50);
            opt(words.wide.opt11,()=>go(step.dest.later));
          }else opt(words.wide.opt12,()=>{d.later=f.later=true;go(step.dest.later)});
          opt(words.wide.opt13,()=>t.note=words.wide.title+d.last+words.wide.title2+desc(d.last)+'。');
        }
        break;
      }
      default:throw Error('Unknown story action '+step.task);
    }
    if(v.encounter)return {encounter:v.encounter,onVictory:v.onVictory,options:[]};
    v.act=i=>{answer[i]();v.afterAction?.()};
    return v;
  }
  function draw(ctx,step,settings=GameStory.settings){
    const words=settings.messages.games;
    const {badges,detail,ceiling}=step;
    if(!badges)return;
    if(step.trial)EpisodeTrials.draw(ctx,step,settings.messages.trials);
    ctx.save();
    if(ceiling!=null){
      const y=82+ceiling*57;
      ctx.fillStyle='#252338';ctx.fillRect(0,0,960,y);
      ctx.fillStyle='#bd6d51';ctx.fillRect(0,y,960,5);
      ctx.fillStyle='#e2b880';
      for(let x=0;x<960;x+=40)ctx.fillRect(x,y-12,22,12);
    }
    ctx.textAlign='center';ctx.textBaseline='middle';
    function label(x,y,w,s,c){
      ctx.fillStyle='rgba(13,22,45,.93)';ctx.fillRect(x,y,w,37);
      ctx.fillStyle=c;ctx.fillRect(x,y,4,37);
      ctx.font='bold 19px sans-serif';ctx.fillText(s,x+w/2,y+19,w-15);
    }
    const w=Math.min(265,900/badges.length);
    badges.forEach((s,i)=>label(484+w*(i-badges.length/2),74,w-8,s,/済|点灯|閉鎖|▶|◎/.test(s)?'#79f4cf':'#fff1c8'));
    if(detail)label(150,119,660,detail,'#b9e9ff');
    if(step.timer)label(330,119,300,words.draw.label+Math.ceil(step.timer.remaining/1000)+words.draw.label2,'#fdd890');
    ctx.restore();
  }
  return {view,draw};
})();
