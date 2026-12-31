'use strict';
const EpisodeVisits=(()=>{
  const words=GameStory.settings.messages.appointments;
  // Absolute minutes are used for appointments. The story has its own calendar.
  function work(id,now){
    for(let d=0;d<=7;d++){
      const start=midnight(now)+1440*d;
      for(const e of scheduleFor(id,start)){
        if(e.k!=='desk'||e.label!==households[id].work||now>=start+e.next)continue;
        return {from:Math.max(now,start+arrivalTime(e)),until:start+e.next,place:e.place,label:e.label};
      }
    }
  }
  function slot(k,now){
    const {entry}=GameStory.book(k);
    let t=midnight(now)+entry.departure;
    if(entry.weekdays){
      if(t<=now)t+=1440;
      while(weekday(t)>4)t+=1440;
      return t;
    }
    return t+(entry.tomorrow||t<=now?1440:0);
  }
  function open(k,launch){
    const {entry}=GameStory.book(k),id=k-1,person=residents[id],back=()=>profile(id);
    const message=(reason,actions=[])=>dialog(person.name,reason,[...actions,[words.open.dialog,back]],id);
    const p=k===2?S.akane:S.episodes?.[k];
    if(!entry.skipRequest&&S.stage[id]!==3)return message(words.open.message+person.quest+words.open.message2);
    if(entry.board&&!S.mio.hill&&!S.mio.joined)return message(words.open.message3);
    if(entry.fusion&&(!S.mio.fused||entry.requiresPartner&&S.mio.separated)){
      return message(S.mio.fused?words.open.message4:
        words.open.message5+(entry.ability?words.open.message6+entry.ability:''));
    }
    const ready=()=>open(k,launch);
    if(!entry.board&&Party.has(id))return message(words.open.message7,[
      [words.open.message8,()=>{Party.remove(id);refresh();ready()}]
    ]);
    if(p?.reserved){
      if(k===2&&!S.mio.fused)return message(words.open.message9);
      const at=p.at>=S.time?p.at:slot(k,S.time);
      const title=k===2?words.open.title:EpisodeBooks[k].title;
      return message(title+'<br>'+dayLabel(at)+'　'+fmt(at)+words.open.message10,[
        [words.open.message11,()=>{
          p.at=at;save();
          if(!waitUntil(at)||S.time<at)return;
          launch();
        },'primary'],
        [words.open.message12,()=>{delete p.reserved;delete p.at;save();back()}]
      ]);
    }
    const reserve=()=>{
      const state=k===2?(S.akane??={}):((S.episodes??={})[k]??={});
      state.reserved=true;
      state.at=slot(k,S.time);
      save();ready();
    };
    if(entry.board){
      const board=places.find(x=>x.key==='slide');
      if(S.area!==0||!reachable(board))return dialog(words.open.dialog2,words.open.dialog3,[
        [words.open.dialog4,()=>go(board),'primary'],[words.open.dialog,back]
      ]);
      return dialog(words.open.dialog2,words.open.dialog5,[
        [words.open.dialog6,reserve,'primary'],[words.open.dialog7,closePanel]
      ]);
    }
    const w=work(id,S.time);
    if(!w)return message(words.open.message13);
    const loc=lifeAt(id,S.time,false);
    if(w.from>S.time||loc.moving||loc.label!==w.label||loc.area!==S.area||!reachable(loc,90)){
      return message(address(id)+'　'+w.place+'「'+w.label+'」<br>'+dayLabel(w.from)+'　'+fmt(w.from)+' 〜 '+fmt(w.until-1),[
        [k===2?words.open.message14:words.open.message15,()=>{
          if(waitUntil(w.from)&&S.time>=w.from)go(home(person));
        },'primary']
      ]);
    }
    const at=slot(k,S.time);
    return message((k===2?words.open.message16:EpisodeBooks[k].title)+'<br>'+dayLabel(at)+'　'+fmt(at)+words.open.message10,[
      [k===2?words.open.message17:words.open.message18,reserve,'primary'],[words.open.dialog7,closePanel]
    ]);
  }
  return {open,slot,work};
})();
