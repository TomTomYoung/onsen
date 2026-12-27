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
    '3.23':['big','右手を止める','登と同時に打つ'],
    '6.8':['teen','悠太をかばう','吉乃と挟む'],
    '7.5':['guy','送信機を狙う','手錠を掛ける','o15'],
    '8.3':['kappa','水を受け流す','船着き場を抜ける'],
    '8.10':['kappa','水の腕を切る','長を打つ'],
    '9.2':['teddy','号令の前に止める','玩具を倒す'],
    '9.10':['gov','社員をかばう','社員を退勤させる'],
    '9.11':['gov','源をかばう','カメを取り返す'],
    '10.10':['B_2','笑美をかばう','千代を押し返す'],
    '11.9':['god','小槌を防ぐ','貯蔵槽を壊す','p6'],
    '15.8':['swat','盾を受け流す','蘭と背後を取る'],
    '16.5':['q9','吸い込みに耐える','蛇の口を打つ'],
    '17.13':['wolf','鉄球を転がす','左前脚を崩す'],
    '19.2':['demon','客の椅子を引く','口を封じる'],
    '19.8':['demon','スピーカーを切る','本物の声を届ける','speaker'],
    '19.12':['demon','出口を開ける','幕を封じる'],
    '21.1':['mer','排水弁を開く','海伯爵を討つ'],
    '21.3':['wolf','ゴングを外す','踏み込んで打つ','o14'],
    '21.4':['skel','音の間を待つ','心臓を狙う','orb'],
    '21.9':['vamp','鎖を外す','玉座を崩す'],
    '24.13':['school','門の鎖を下ろす','兵を切り離す'],
    '26.3':['red','行灯を消す','影を断つ','lamp'],
    '26.4':['ninja','仕切りを上げる','本体を打つ'],
    '26.12':['sam','行灯を消す','影から抜ける','lamp'],
    '26.13':['sam','巻上機を回す','二刀の間へ'],
    '26.14':['monk','回転壁を回す','槍を押さえる'],
    '27.3':['wres','荷台を閉じる','自転車を止める','bike'],
    '30.6':['q4_2','伏せる','ヨシオと打つ'],
    '30.21':['yaku','出口を守る','二人を離す'],
    '30.30':['sword','伏せる','空振りに反撃'],
    '30.31':['sword','防御','刀を弾く']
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
    '3.3':[['H',298,349]],'3.4':[['plate',513,341]],'3.5':[['door',509,172],['yaku',610,387],['guy',470,392]],
    '3.8':[['van',824,235]],'3.9':[['door',490,136]],'3.13':[['door',498,374],['H',790,389]],
    '3.18':[['yaku',562,371,'yaku',127]],'3.21':[['door',484,171],['yaku',315,330],['mourning',433,387]],
    '3.24':[['mourning',542,364]],'3.25':[['mourning',470,303]],
    '4.13':[['H',630,325,'H?']], '4.16':[['F',704,361],['H',390,361]],'4.18':[['cop',635,324]],
    '4.21':[['F',315,395,'F'],['F_2',664,390]],'4.26':[['H',693,373,'H?']],
    '5.1':[['gh',557,249,'gh']], '5.3':[['K',540,306]],'5.6':[['oni',710,287]],
    '5.7':[['K',309,380],['K_2',406,360]],'5.8':[['oni',620,241,'oni?',64]],
    '6.4':[['bike',688,356],['F',676,316],['H',578,329]],'6.7':[['teen',590,273]],
    '7.2':[['guy',703,290]],'8.6':[['K',479,359],['F',386,387]],'8.8':[['guy',165,294],['H',292,329]],
    '8.11':[['lil',610,398]],'9.7':[['teddy',680,316]],'10.6':[['gran',589,357],['H',492,355],['F',145,158]],
    '11.2':[['F',385,354]],'11.5':[['van',125,310]],'11.7':[['door',510,196]],
    '12.6':[['o21',630,353]],'13.3':[['spark',null]],'14.1':[['W',748,254],['W_2',590,331]],
    '15.3':[['H',647,293,'H?'],['F',520,341]],'15.4':[['H',555,371,'gov',112]],
    '16.7':[['H',626,357],['F',547,336],['guy',487,353]],'17.7':[['H',605,328,'H?']],
    '18.3':[['sign',null]],'18.6':[['H',561,383]],'19.6':[['gh_3',500,298,'gh?']],
    '20.8':[['F',623,359]],'20.9':[['q20',668,364,'q20^']], '21.10':[['H',558,379]],
    '22.8':[['H',460,397]],'23.6':[['oldm',224,301]],'24.8':[['H',123,428]],
    '25.9':[['camera',610,324]],'26.5':[['H',519,308]],'26.6':[['gor',720,403,'gor^']],
    '27.5':[['F',396,372,'F']], '28.9':[['F',522,210]],'28.10':[['F',262,267],['H',400,228]],
    '28.11':[['H',713,291]],'28.14':[['H',575,300]],'30.13':[['sleeve',344,350]],'30.15':[['teen',631,398,'teen^']],
    '30.29':[['sword_2',605,367]],'30.32':[['sword',477,369,'sword^']]
  };
  const voices={'登':'yaku','大庭':'cop','母':'W','ヨシオ':'sword','父':'D','娘':'school','千夏':'K','美代':'lil','誠一':'guy','犬養':'suit','会長':'big','祖母':'gran','凛':'school','浩':'vamp','千代':'school','杏':'K','七海':'school','白井':'ins','長':'kappa','純':'D','老人':'oldm','重吉':'oldm','俊':'guy','剛':'guy','航平':'kid2'};
  function compile(book,shot,i){
    const id=book.k+'.'+(i+1),date=shot.date;
    const steps=[],add=(...args)=>steps.push(...args);
    const exists=key=>shot.actors.split(' ').some(x=>x.split(',')[0].replace(/[-!?*^+]/g,'')===key.split('_')[0]);
    const obj=closeups[id]&&exists(closeups[id])?closeups[id]:'object';
    let music=date||/過去|昔|朝日|夜明け|回想|翌日|霊|病室|告白|母と娘|夕|取調|庭|写真|自宅|再会|明け方|葬|空席/.test(shot.loc+shot.map)||i>=book.shots.length-3?'quiet':'town';
    const pan=(focus,ms=460,extra={})=>add({focus,ms,...extra});
    const opening={};
    if(['30.14','30.28','30.29'].includes(id))opening.hideInk=true;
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
        pan(focus,280,{zoom:1.29});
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
        add({who,body:body.slice(0,n),focus:focus||before||'wide',zoom:1.29});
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
      add({label:'defend'});
      const tell=id==='30.30'||last?'ヨシオは　おおきく　ふりかぶった！':enemy+'　／　'+move;
      choice(tell,[[defend,'block'],['正面から攻める','miss']],{...action,stats});
      add({label:'miss'},{...action,stats,attack:true,counter:true,ms:630,sound:ranged?'fire':'heavy',ranged});
      const hurt={...stats,life:34};
      choice('体勢を崩した。もう一撃来る！',[[defend,'wounded'],['攻め続ける','down']],{...action,stats:hurt});
      add({label:'down'},{...action,attack:true,counter:true,ms:590,sound:'heavy',stats:{...hurt,life:0}});
      choice('もう一度、相手の初動から。',[['構え直す','defend']]);
      for(let x of [true,false]){
        const state=x?hurt:stats;
        add({label:x?'wounded':'block'});
        add({...action,attack:true,counter:true,ranged,impact:part||'lead',ms:660,stats:state,sound:'guard'});
        choice('今なら動ける。',[[strike,'hit']],{...action,stats:{...state,energy:1}});
      }
      const defeated=!first&&!['9.10','21.9','24.13','30.31'].includes(id);
      add({label:'hit'},{...action,ms:650,attack:true,impact:part||foe,sound:'heavy',flash:true});
      pan(foe,590,{...action,stats:{...stats,hp:first?50:0},takeDown:defeated,zoom:1.17,
        move:part&&exists(part)&&!['o15','speaker'].includes(part)?[[part,null]]:undefined});
      pan('wide',550,{music});
    }
    function cue(){
      if(date){
        const [love,yes,no]=date;
        choice('どう答える？',[[love,'love','love'],['友人として過ごす','friends','friends']]);
        add({label:'love'});pan('partner',660,{zoom:1.52,light:true,sound:'bell'});
        say('',yes);add({to:'end'},{label:'friends'});pan('wide');say('',no);add({label:'end'});return;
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
      if(id==='17.10'){
        puzzle(shot.puzzle);
        for(let j=0;j<3;j++)pan('wide',340,{sound:'wood',caption:'拍手　'+(j+1)});
        return;
      }
      if(id==='4.15')pan('wide',420);

      const focus=obj==='object'&&!shot.actors.match(/[!*]|o\d|tag|panel|photo|note|card|ret|door|mirror|path|p\d|camera/)?'wide':obj;
      if(shot.cue||shot.puzzle||acting[id])pan(id==='4.15'?'wide':focus,510,{light:true,zoom:1.36});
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
    if(id==='10.5'){
      choice('階段に笑美の手提げが落ちている。',[['地下へ急ぐ'],['先に別棟を捜す','delay','late']]);
      add({to:'stairs'},{label:'delay'});
      say('','別棟の部屋を一つずつ開けて回った。誰もいない。遠くで夕方の放送が鳴る。');
      add({label:'stairs'});
    }
    if(id==='25.1'){
      add({to:'skip',when:'played'});
      choice('総集編で再生する、ひかりとの記憶',[['まだ二人で会っていない'],['友人','skip','friendBefore'],['好意を伝えた','skip','loveBefore']]);
      add({label:'skip'});
    }
    for(const line of shot.script){
      if(line===null){cue();continue}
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
    return {...shot,steps};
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
