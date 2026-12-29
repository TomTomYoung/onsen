'use strict';
// Action points use map coordinates. Destinations in the books are numbered
// like the manuscripts (1-based), local labels never leave the current scene.
const EpisodeDirector=(()=>{
  const battles={
    '3.1':['teen','直美の前に入る','道を空ける'],
    '3.7':['zom','登と引き離す','腕を押さえる'],
    '3.12':['zom','背中を預ける','鉄扉まで押し返す'],
    '3.17':['suit','背後を守る','腕を取る'],
    '3.22':['suit','棺の陰へ','懐に飛び込む'],
    '6.8':['teen','悠太をかばう','吉乃と挟む'],
    '8.3':['kappa','水を受け流す','船着き場を抜ける'],
    '8.10':['kappa','水の腕を切る','長を打つ'],
    '9.2':['teddy','投げた玩具を防ぐ','玩具を倒す'],
    '10.10':['B_2','笑美をかばう','千代を押し返す'],
    '16.5':['q9','ぼうぎょ','蛇の口を打つ'],
    '19.2':['demon','悪魔の口を塞ぐ','栞の封印'],
    '21.3':['wolf','ゴングを外す','踏み込んで打つ','o14'],
    '24.13':['school','リサの剣を受ける','剣を弾く'],
    '30.6':['q4_2','伏せる','ヨシオと打つ'],
    '30.21':['yaku','出口を守る','二人を離す'],
    '30.30':['sword','伏せる','空振りに反撃'],
    '30.31':['sword','防御','刀を落とす']
  };
  const closeups={
    '3.3':'ping','3.4':'plate','3.5':'chain','3.8':'van','3.9':'door','3.18':'coffin','3.25':'yaku',
    '4.1':'o20','4.4':'o18','4.10':'ret','4.12':'wheel','4.15':'rabbit','4.16':'camera','4.19':'cop','4.27':'o15',
    '5.1':'gh','5.2':'o11','5.3':'K','5.4':'card','5.8':'oni','6.3':'ret','6.4':'bike','7.3':'panel','7.4':'note',
    '8.2':'o23','8.6':'K','8.13':'K','9.1':'rabbit','9.4':'teddy','10.1':'o9','10.7':'plate','10.9':'F_2',
    '11.1':'orb','11.5':'van','11.6':'glow','12.1':'cloth','12.4':'pic','13.3':'spark','14.1':'W','15.4':'mirror',
    '16.4':'glow','16.7':'orb','17.12':'thief','18.3':'sign','19.5':'mic','19.6':'photo','20.7':'ring','20.9':'q20',
    '21.8':'vbox','22.1':'o21','23.1':'o23','23.6':'o22','24.5':'chain','25.7':'clock','26.6':'drum',
    '27.5':'F','28.3':'stroller','28.10':'F','29.1':'ret','29.11':'ret','30.13':'sleeve','30.14':'ink','30.29':'ink'
  };
  const acting={
    '3.3':[['H',298,349]],'3.4':[['plate',513,341]],'3.5':[['door',509,172],['yaku',640,389],['guy',497,390]],
    '3.8':[['van',824,235]],'3.9':[['door',490,136]],'3.13':[['H',790,389],['door',498,374]],
    '3.18':[['yaku',562,371,'yaku',127]],'3.21':[['door',484,171],['yaku',238,279],['mourning',535,385]],
    '3.24':[['mourning',542,364]],'3.25':[['mourning',470,303]],
    '4.13':[['H',630,325,'H?']], '4.16':[['F',704,361],['H',390,361]],'4.18':[['cop',635,324]],
    '4.21':[['F',315,395,'F'],['F_2',664,390]],'4.26':[['H',381,373,'H?']],
    '5.3':[['K',574,278]],'5.6':[['oni',710,287]],
    '5.7':[['K',424,381],['K_2',507,367]],'5.8':[['oni',620,241,'oni?',64]],
    '6.4':[['bike',688,356],['F',754,304],['H',652,290]],'6.7':[['teen',590,273]],
    '7.2':[['guy',703,290]],'8.6':[['F',424,390],['K',525,352]],'8.8':[['guy',165,294],['H',292,329]],
    '8.11':[['lil',496,398]],'9.7':[['teddy',609,351],['robot',1080,362]],'10.6':[['H',516,355],['gran',631,357],['F',145,158]],
    '11.2':[['F',385,354]],'11.5':[['van',-179,310]],'11.7':[['door',510,196]],
    '12.6':[['o21',630,353]],'13.3':[['spark',null]],'14.1':[['W',748,254],['W_2',590,331]],
    '15.3':[['H',647,293,'H?'],['F',520,341]],'15.4':[['H',555,371,'gov',112]],
    '17.14':[['gem',469,286]],'20.6':[['robot',280,365]],
    '16.7':[['H',626,357],['F',539,345],['guy',453,365]],'17.7':[['H',605,328,'H?']],
    '18.3':[['sign',null]],'18.6':[['H',561,383]],'19.6':[['gh_3',500,298,'gh?']],
    '20.8':[['F',623,359]],'20.9':[['q20',668,364,'q20^']], '21.10':[['H',558,379]],
    '22.8':[['H',460,397]],'23.6':[['oldm',562,391],['F',456,424],['H',268,424]],'24.8':[['H',123,428]],
    '25.9':[['camera',610,324]],'26.5':[['H',519,308]],'26.6':[['gor',720,403,'gor^']],
    '27.5':[['F',396,372,'F']], '28.9':[['F',522,210]],'28.10':[['F',262,267],['H',400,228]],
    '28.11':[['H',713,291]],'28.14':[['H',575,300]],'30.13':[['sleeve',344,350]],'30.15':[['teen',631,398,'teen^']],
    '30.29':[['sword_2',605,367]],'30.32':[['sword',477,369,'sword^']]
  };
  const voices={'登':'yaku','大庭':'cop','母':'W','ヨシオ':'sword','父':'D','娘':'school','千夏':'K','美代':'lil','誠一':'guy','犬養':'suit','会長':'big','祖母':'gran','凛':'school','浩':'vamp','千代':'school','杏':'K','七海':'school','白井':'ins','長':'kappa','純':'D','老人':'oldm','重吉':'oldm','俊':'guy','剛':'guy','航平':'kid2'};
  function compile(book,shot,i){
    const id=book.k+'.'+(i+1),date=shot.date;
    shot=EpisodeScenes.amend(id,shot);
    const steps=[],add=(...args)=>steps.push(...args);
    const exists=key=>shot.actors.split(' ').some(x=>x.split(',')[0].replace(/[-!?*^+]/g,'')===key.split('_')[0]);
    const obj=closeups[id]&&exists(closeups[id])?closeups[id]:'object';
    let music=date||/過去|昔|朝日|夜明け|回想|翌日|霊|病室|告白|母と娘|夕|取調|庭|写真|自宅|再会|明け方|葬|空席/.test(shot.loc+shot.map)||i>=book.shots.length-3?'quiet':'town';
    const pan=(focus,ms=460,extra={})=>add({focus,ms,...extra});
    const opening={...shot.opening};
    if(['30.3','30.14','30.28','30.29'].includes(id))opening.hideInk=true;
    if(id==='29.14')opening.shutter=true;
    if(['10.1','10.7','10.8'].includes(id))opening.eggs=7;
    if(id==='3.18')opening.move=[['yaku',null]];
    if(id==='4.21')opening.move=[['F',315,395,'H']];
    add({cut:true,ms:710,music,...opening});
    let before='';
    function say(who,body){
      if(!body)return;
      const focus=who===book.name?'partner':who==='悠介'?'lead':voices[who];
      if(focus && (focus==='lead'||focus==='partner'||exists(focus)) && before!==focus){
        pan(focus,280,{talk:true});
        before=focus;
      }
      body=body.replace(/\s+/g,' ').trim();
      while(body){
        let n=body.length;
        if(n>49){
          n=48;
          for(let j=47;j>=22;j--)if('、。！？… 」'.includes(body[j])){n=j+1;break}
          if('」』。、？！'.includes(body[n]))n++;
        }
        add({who,body:body.slice(0,n),talk:!!who,focus:focus||'wide'});
        body=body.slice(n);
      }
    }
    function choice(body,options,extra={}){
      add({body,options,...extra});
    }
    function puzzle([body,right,wrong,hint,other]){
      add({label:'ask'});
      const wrongs=[[wrong,'no']];
      if(other)wrongs.push([other,'no']);
      const solution=(i+book.k)% (wrongs.length+1);
      wrongs.splice(solution,0,[right,'yes']);
      choice(body,wrongs,{solution});
      add({label:'no'});
      pan('wide',400,{sound:'wood'});
      say('',hint);
      add({to:'ask'},{label:'yes'});
    }
    function fight(){
      const [foe,defend,strike,part]=battles[id];
      const [enemy,move]=shot.cue[0].slice(1).split('/');
      const ranged=/発砲|水しぶき|腕|吐|演奏|社員|影|遠|鐘|水で|送信|巨大/.test(move);
      const last=id==='30.31',first=id==='30.30',hp=last?50:100;
      const stats={enemy,hp,max:100,life:90,energy:0};
      const action={foe,music:'battle'};
      pan(foe,620,{...action,stats,zoom:1.24,sound:'sweep'});
      const tell=first||last||id==='30.6'?'ヨシオは　おおきく　ふりかぶった！':enemy+'　／　'+move;
      add({task:'duel',id,...action,stats,defend,strike,tell,ranged,part});
      const defeated=!first&&!['9.10','21.9','24.13','30.31'].includes(id);
      add({label:'hit'},{...action,ms:650,attack:true,impact:part||foe,sound:'heavy',flash:true});
      pan(foe,590,{...action,stats:{...stats,hp:first?50:0},takeDown:defeated,zoom:1.17,
        move:part&&exists(part)&&!['o15','speaker'].includes(part)?[[part,null]]:undefined});
      pan('wide',550,{music});
      if(!first)choice('戦闘結果　'+enemy+'　HP 0 ／ 100',[['リザルトを閉じる']]);
    }
    function cue(){
      if(date){
        const [love,yes,no]=date;
        choice('どう答える？',[[love,'love','love'],['友人として過ごす','friends','friends']]);
        add({label:'love'});pan('partner',660,{zoom:1.52,sound:'bell'});
        say('',yes);add({to:'end'},{label:'friends'});pan('wide');say('',no);add({label:'end'});return;
      }
      if(shot.game){
        add({task:shot.game,trial:shot.trial,...(id==='27.8'||id==='6.6'||shot.trial&&!['studio','negative','breaker','count','ticket','escort'].includes(shot.trial)?{music:'battle'}:{})});
        const outcome={
          rearGuard:'負傷者一人と二人を救出',chairman:'拘束を解除　登の正面が開いた',rewind:'携帯送信機を破壊し、恭平を確保',bust:'大黒万作を撃破',
          captain:'隊長の機体を撃破　保護 43 / 43',lion:'青い石を奪還',curtain:'封印成功　律子 HP 1',
          carry:'運搬機二台を停止',sea:'海伯爵を撃破　真珠を入手',orchestra:'指揮者を撃破　楽譜を入手',
          lantern:'夜叉丸を撃破',mirrors:'右近を撃破',trap:'槍蔵を撃破',drum:'大膳を撃破',chief:'剛を撃破',
          bikes:'予選　１勝',counterkick:'予選　２勝',qualifier:'予選　３勝'
        }[shot.trial];
        if(outcome)choice('戦闘結果　'+outcome,[['リザルトを閉じる']]);
        if(id==='17.10')for(let j=1;j<=3;j++)pan('wide',340,{sound:'wood',caption:'拍手　'+j});
        else pan('wide',460,{sound:['4.15','25.9'].includes(id)?'snap':'bell',flash:id==='4.15'});
        return;
      }
      if(battles[id])return fight();
      if(id==='30.14'||id==='30.28'||id==='30.29'){
        const who=id==='30.14'?'teen':id==='30.28'?'H':'sword';
        if(shot.cue)choice(shot.cue[1],[[shot.cue[0]]]);
        pan(who,600,{zoom:1.56});
        pan(who,890,{zoom:1.56,hideInk:false,sound:'sweep'});
        if(id==='30.14')add({ms:310,flash:true,sound:'slash',caption:'　'});
        return;
      }
      if(id==='29.14'){
        choice(shot.cue[1],[[shot.cue[0]]]);
        pan('wide',1240,{shutter:false,sound:'snap'});
        pan('reel',400,{zoom:1.07});
        return;
      }
      if(opening.eggs){
        pan('wide',380);
        choice(shot.cue[1],[[shot.cue[0]]]);
        if(id==='10.8')pan('wide',660,{eggs:5,sound:'wood'});
        else{
          pan('wide',620,{eggs:6,sound:'wood'});
          if(id==='10.7')say('','焼き目の濃い端を一つ食べる。');
          pan('wide',670,{eggs:2,sound:'wood'});
        }
        return;
      }
      if(id==='10.9'){
        pan('gran',800,{flash:true,move:[['gran',668,362,'F-',99]],zoom:1.29,sound:'sweep'});
        return;
      }
      if(id==='19.1'){
        choice('栞の立ち位置を決める',[['掲示板','poster'],['ベンチ','bench'],['すべり台','slide']]);
        for(const [label,x] of [['poster',683],['bench',395],['slide',251]]){
          add({label});pan('wide',680,{move:[['star',x,326],['pic',x,293]]});
          choice('栞がこちらを向いた。',[['撮る']]);pan('wide',340,{flash:true,sound:'snap'});
          say('栞',label==='poster'?'あ、私のライブのビラ、一緒に入ってる。':'写真にこれ、添えてくれる？　私のライブのビラ。');
          add({to:'print'});
        }
        add({label:'print'});
        return;
      }
      const focus=obj==='object'&&!shot.actors.match(/[!*]|o\d|tag|panel|photo|note|card|ret|door|mirror|path|p\d|camera/)?'wide':obj;
      if(shot.cue||shot.puzzle||acting[id])pan(id==='4.15'?'wide':focus,510,{zoom:1.36});
      if(shot.puzzle)puzzle(shot.puzzle);
      else if(shot.cue){
        const [verb,goal]=shot.cue;
        const action=verb.replace(/^[↑↓→←]　?/,'');
        choice(goal,[[action==='決定'?goal:action]]);
      }
      const move=acting[id]?.filter(([key])=>exists(key));
      let sound=/撮|再生|止める|押|確認|照合|録音|調べ|見る/.test(shot.cue?.[0])?'snap':/扉|鎖|鍵|格子/.test(shot.loc+shot.cue)?'metal':/手渡|受け取|拾|読む/.test(shot.cue?.[0])?'bell':'wood';
      if(id==='6.4')sound='engine';
      if(id==='3.25'){
        pan('yaku',1090,{move,zoom:1.34});
        add({ms:1150,sound:'slash',dark:true,caption:'夜明けの庭'});
        add({ms:1410,dark:true,caption:'　'});
      }else if(shot.cue||shot.puzzle||move?.length){
        pan('wide',move?.length?790:460,{sound,move,flash:/撮影|撮る|祓う|カメラ/.test(shot.cue?.[0])});
      }
      before='';
    }
    if(id==='25.1'){
      add({to:'skip',when:'played'});
      choice('総集編で再生する、ひかりとの記憶',[['まだ二人で会っていない'],['友人','skip','friendBefore'],['好意を伝えた','skip','loveBefore']]);
      add({label:'skip'});
    }
    for(const line of shot.script){
      if(line===null){cue();continue}
      if(typeof line==='object'&&!Array.isArray(line)){add(line);continue}
      const [who,body]=Array.isArray(line)?line:['',line];
      if(id==='10.7'&&body.startsWith('真ん中を皿'))continue;
      say(who,body);
    }
    if(id==='29.7'){
      add({to:'photo',when:'fifty'});
      say('母','来年は顔、見えるかしら。');
      add({to:'finish'},{label:'photo'});
      say('','母は父の顔が見えた一枚を居間に掛けた。');
      add({label:'finish'});
    }
    if(id==='8.13'){
      pan('kappa',640,{attack:true,foe:'kappa',ranged:true,sound:'fire',flash:true});
      pan('wide',940,{takeDown:true,foe:'kappa'});
    }
    if(Array.isArray(shot.route)){
      const [body,...options]=shot.route;
      choice(body,options);
    }
    add({ms:540,focus:'wide',out:true,caption:'　'});
    return {...shot,stage:shot.layout?"layout."+id:id,steps};
  }
  const cache=new Map();
  function prepare(book){
    if(!cache.has(book.k))cache.set(book.k,book.shots.map((s,i)=>compile(book,s,i)));
    return cache.get(book.k);
  }
  function next(shot,flags,i){
    if(typeof shot.route==='number')return shot.route-1;
    if(shot.route&&!Array.isArray(shot.route)){
      const k=Object.keys(shot.route).find(k=>flags[k]);
      return (shot.route[k]||shot.route.default)-1;
    }
    return i+1;
  }
  return {prepare,next};
})();
