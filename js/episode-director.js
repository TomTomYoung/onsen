'use strict';
// Action points use map coordinates. Destinations in the books are numbered
// like the manuscripts (1-based), local labels never leave the current scene.
const EpisodeDirector=(()=>{
  // The first actor also identifies the sprite to lay down after victory.
  const battles={
    '3.1':['teen'],'3.7':['zom'],'3.12':['zom','zom'],'3.17':['suit'],'3.22':['suit'],
    '6.8':['teen'],'8.3':['kappa','kappa'],'8.10':['kappa'],'9.2':['teddy'],
    '10.10':['B_2'],'16.5':['q9'],'19.2':['demon'],'21.3':['wolf','wolf'],
    '24.13':['school'],'30.6':['q4_2'],'30.21':['yaku','yaku'],'30.30':['sword'],'30.31':['sword']
  };
  // The player is asked to inspect a small clue in these shots.
  const closeups={
    '4.10':'ret','4.12':'wheel','4.19':'cop','7.3':'panel','11.1':'orb',
    '12.1':'cloth','19.5':'mic','23.1':'o23','29.1':'ret','29.11':'ret','30.13':'sleeve'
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
  // v5 saved an absolute index. Record discarded camera positions during
  // compilation so old saves keep their place without scheduling empty waits.
  const retired=new WeakMap();
  function resumeV5(scene,state){
    const pos=state.pos-retired.get(scene).removed.filter(i=>i<state.pos).length;
    // A save at an inspection prompt already has its authored close-up.
    const detail=scene.steps[pos-1]?.zoom;
    const cam=detail&&state.frame?.cam?.[2]===detail?state.frame.cam:EpisodeStage.wide;
    return {...state,version:6,pos,frame:{...state.frame,cam}};
  }
  function resumeV6(scene,state){
    const pos=state.pos-retired.get(scene).dropped.filter(i=>i<state.pos).length;
    const run={...state,pos,version:7};
    const step=scene.steps[pos];
    if(step?.encounter||step?.battleTrial)delete run.task;
    return run;
  }
  function compile(book,shot,i){
    const id=book.k+'.'+(i+1),date=shot.date;
    shot=EpisodeScenes.amend(id,shot);
    const steps=[],removed=[],dropped=[];
    const skipCamera=()=>removed.push(steps.length+dropped.length+removed.length);
    const skipStep=()=>dropped.push(steps.length+dropped.length);
    function add(...args){
      for(const s of args){
        if(s.task==='trial')steps.push(EpisodeTrials.compile(id,s));
        else if(s.task==='ringMatch')steps.push({encounter:{id,foes:[['wres','耕']],solo:26,flags:{pin:true}}});
        else steps.push(s);
      }
    }
    const exists=key=>shot.actors.split(' ').some(x=>x.split(',')[0].replace(/[-!?*^+]/g,'')===key.split('_')[0]);
    const detail=closeups[id];
    let music=date||/過去|昔|朝日|夜明け|回想|翌日|霊|病室|告白|母と娘|夕|取調|庭|写真|自宅|再会|明け方|葬|空席/.test(shot.loc+shot.map)||i>=book.shots.length-3?'quiet':'town';
    const beat=(focus,ms,extra={})=>add({focus,ms,...extra});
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
        skipCamera();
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
      beat('wide',400,{sound:'wood'});
      say('',hint);
      add({to:'ask'},{label:'yes'});
    }
    function fight(){
      const [enemy,move]=shot.cue[0].slice(1).split('/');
      const sprites=battles[id],foe=sprites[0];
      const foes=sprites.map((key,i)=>[
        key==='B_2'?'w10':key.split('_')[0],
        id==='21.3'?(i?'小狼':enemy):enemy+(sprites.length>1?'ＡＢ'[i]:''),
        sprites.length>1?36:id==='30.30'||id==='30.31'?50:60,7,move
      ]);
      skipStep();
      add({encounter:{id,foes,excluded:id==='10.10'?[9]:[],objective:id==='21.3'?'ゴング':undefined}});
      skipStep();skipStep();
      beat('wide',590,{foe,music,takeDown:!['24.13','30.30','30.31'].includes(id),
        move:id==='21.3'?[['o14',null]]:undefined});
      skipStep();
      if(id!=='30.30')skipStep();
    }
    function cue(){
      if(date){
        const [love,yes,no]=date;
        choice('どう答える？',[[love,'love','love'],['友人として過ごす','friends','friends']]);
        add({label:'love'});beat('wide',660,{sound:'bell'});
        say('',yes);add({to:'end'},{label:'friends'});skipCamera();say('',no);add({label:'end'});return;
      }
      if(shot.game){
        add({task:shot.game,trial:shot.trial});
        // v6 displayed a second, scripted result at these indexes.
        if(['rearGuard','chairman','rewind','bust','captain','lion','curtain','carry','sea','orchestra',
          'lantern','mirrors','trap','drum','chief','bikes','counterkick','qualifier'].includes(shot.trial))skipStep();
        if(id==='17.10')for(let j=1;j<=3;j++)beat('wide',340,{sound:'wood',caption:'拍手　'+j});
        else beat('wide',460,{sound:['4.15','25.9'].includes(id)?'snap':'bell',flash:id==='4.15'});
        return;
      }
      if(battles[id])return fight();
      if(id==='24.6'){skipCamera();skipStep();beat('wide',460,{music});return}
      if(id==='30.14'||id==='30.28'||id==='30.29'){
        const who=id==='30.14'?'teen':id==='30.28'?'H':'sword';
        if(shot.cue)choice(shot.cue[1],[[shot.cue[0]]]);
        beat(who,600,{zoom:1.56});
        beat(who,890,{zoom:1.56,hideInk:false,sound:'sweep'});
        if(id==='30.14')add({ms:310,flash:true,sound:'slash',caption:'　'});
        return;
      }
      if(id==='29.14'){
        choice(shot.cue[1],[[shot.cue[0]]]);
        beat('wide',1240,{shutter:false,sound:'snap'});
        skipCamera();
        return;
      }
      if(opening.eggs){
        skipCamera();
        choice(shot.cue[1],[[shot.cue[0]]]);
        if(id==='10.8')beat('wide',660,{eggs:5,sound:'wood'});
        else{
          beat('wide',620,{eggs:6,sound:'wood'});
          if(id==='10.7')say('','焼き目の濃い端を一つ食べる。');
          beat('wide',670,{eggs:2,sound:'wood'});
        }
        return;
      }
      if(id==='10.9'){
        beat('wide',800,{flash:true,move:[['gran',668,362,'F-',99]],sound:'sweep'});
        return;
      }
      if(id==='19.1'){
        choice('栞の立ち位置を決める',[['掲示板','poster'],['ベンチ','bench'],['すべり台','slide']]);
        for(const [label,x] of [['poster',683],['bench',395],['slide',251]]){
          add({label});beat('wide',680,{move:[['star',x,326],['pic',x,293]]});
          choice('栞がこちらを向いた。',[['撮る']]);beat('wide',340,{flash:true,sound:'snap'});
          say('栞',label==='poster'?'あ、私のライブのビラ、一緒に入ってる。':'写真にこれ、添えてくれる？　私のライブのビラ。');
          add({to:'print'});
        }
        add({label:'print'});
        return;
      }
      if(shot.cue||shot.puzzle||acting[id]){
        // Only a named detail for an interaction warrants a close-up.
        if((shot.cue||shot.puzzle)&&detail&&exists(detail)){
          beat(detail,510,{zoom:1.36});
        }else skipCamera();
      }
      if(shot.puzzle)puzzle(shot.puzzle);
      else if(shot.cue){
        const [verb,goal]=shot.cue;
        const action=verb.replace(/^[↑↓→←]　?/,'');
        if(id==='30.4')add({encounter:{id,foes:[['sword','ヨシオ']]}});
        else choice(goal,[[action==='決定'?goal:action]]);
      }
      const move=acting[id]?.filter(([key])=>exists(key));
      let sound=/撮|再生|止める|押|確認|照合|録音|調べ|見る/.test(shot.cue?.[0])?'snap':/扉|鎖|鍵|格子/.test(shot.loc+shot.cue)?'metal':/手渡|受け取|拾|読む/.test(shot.cue?.[0])?'bell':'wood';
      if(id==='6.4')sound='engine';
      if(id==='3.25'){
        beat('wide',1090,{move});
        add({ms:1150,sound:'slash',dark:true,caption:'夜明けの庭'});
        add({ms:1410,dark:true,caption:'　'});
      }else if(shot.cue||shot.puzzle||move?.length){
        beat('wide',move?.length?790:460,{sound,move,flash:/撮影|撮る|祓う|カメラ/.test(shot.cue?.[0])});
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
      beat('kappa',640,{attack:true,foe:'kappa',ranged:true,sound:'fire',flash:true});
      beat('wide',940,{takeDown:true,foe:'kappa'});
    }
    if(Array.isArray(shot.route)){
      const [body,...options]=shot.route;
      choice(body,options);
    }
    add({ms:540,focus:'wide',out:true,caption:'　'});
    const scene={...shot,stage:shot.layout?"layout."+id:id,steps};
    retired.set(scene,{removed,dropped});
    return scene;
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
  return {prepare,next,resumeV5,resumeV6};
})();
