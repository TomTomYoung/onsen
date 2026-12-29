'use strict';
const EpisodeVisits=(()=>{
  // Absolute minutes are used for appointments. The story has its own calendar.
  const departure=[null,null,960,570,1200,840,930,660,420,870,690,990,990,900,630,780,1080,1020,540,390,600,810,810,1230,1110,1050,510,960,540,900,1200];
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
    let t=midnight(now)+departure[k];
    if(k===2){
      if(t<=now)t+=1440;
      while(weekday(t)>4)t+=1440;
      return t;
    }
    return t+(k===8||k===19||t<=now?1440:0);
  }
  function open(k,launch){
    const id=k-1,person=residents[id],back=()=>profile(id);
    const message=(reason,actions=[])=>dialog(person.name,reason,[...actions,['戻る',back]],id);
    const p=k===2?S.akane:S.episodes?.[k];
    if(k!==19&&k!==3&&S.stage[id]!==3)return message('先に「'+person.quest+'」を報告しよう。');
    if(k===19&&!S.mio.hill&&!S.mio.joined)return message('まず、ひなた湯を出て澪と合流しよう。');
    if([3,4,15,17].includes(k)&&(!S.mio.fused||[4,15,17].includes(k)&&S.mio.separated)){
      return message(S.mio.fused?'史郎が戻ってから会いに行こう。':
        '裏山で史郎と合体してから始められます。'+(k===4?'必要な能力　透明化':k>=15?'必要な能力　透明化・変装':''));
    }
    const ready=()=>open(k,launch);
    if(k!==19&&Party.has(id))return message('作業の時間に、部屋で約束しよう。',[
      ['同行をやめて予定を見る',()=>{Party.remove(id);refresh();ready()}]
    ]);
    if(p?.reserved){
      if(k===2&&!S.mio.fused)return message('見回りは予約済み。先にひなた湯の裏山を調べよう。');
      const at=p.at>=S.time?p.at:slot(k,S.time);
      const title=k===2?'平日　噴水広場の西口':EpisodeBooks[k].title;
      return message(title+'<br>'+dayLabel(at)+'　'+fmt(at)+' 発',[
        ['出発する',()=>{
          p.at=at;save();
          if(!waitUntil(at)||S.time<at)return;
          launch();
        },'primary'],
        ['予約を取り消す',()=>{delete p.reserved;delete p.at;save();back()}]
      ]);
    }
    const reserve=()=>{
      const state=k===2?(S.akane??={}):((S.episodes??={})[k]??={});
      state.reserved=true;
      state.at=slot(k,S.time);
      save();ready();
    };
    if(k===19){
      const board=places.find(x=>x.key==='slide');
      if(S.area!==0||!reachable(board))return dialog('砂場の掲示板','すべり台のそばに栞の募集のビラがある。',[
        ['掲示板へ向かう',()=>go(board),'primary'],['戻る',back]
      ]);
      return dialog('砂場の掲示板','明日の朝６時半、ここで。ライブのビラ用です。　栞',[
        ['写真を撮ってくれる人、募集',reserve,'primary'],['また今度',closePanel]
      ]);
    }
    const w=work(id,S.time);
    if(!w)return message('今週の作業予定を確認できません。');
    const loc=lifeAt(id,S.time,false);
    if(w.from>S.time||loc.moving||loc.label!==w.label||loc.area!==S.area||!reachable(loc,90)){
      return message(address(id)+'　'+w.place+'「'+w.label+'」<br>'+dayLabel(w.from)+'　'+fmt(w.from)+' 〜 '+fmt(w.until-1),[
        [k===2?'仕込みに会いに行く':'作業中に会いに行く',()=>{
          if(waitUntil(w.from)&&S.time>=w.from)go(home(person));
        },'primary']
      ]);
    }
    const at=slot(k,S.time);
    return message((k===2?'放課後、噴水広場の見回りをお願い。':EpisodeBooks[k].title)+'<br>'+dayLabel(at)+'　'+fmt(at)+' 発',[
      [k===2?'手伝う':'この回を予約する',reserve,'primary'],['また今度',closePanel]
    ]);
  }
  return {open,slot,work};
})();
