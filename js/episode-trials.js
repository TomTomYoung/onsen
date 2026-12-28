'use strict';
// Extended encounters. Store only the combat state, never the callbacks,
// in the checkpoint. The same renderer is used in town and in the theatre.
const EpisodeTrials=(()=>{
  function play(step,run,v,ask,opt,done,go){
    const t=run.task,f=run.flags,name=step.trial;
    const p=t.phase;
    const next=(phase,note='')=>{t.phase=phase;t.note=note};
    const act=(label,fn,auto=false)=>opt(label,()=>{
      delete t.anim;delete t.note;
      fn();
    },auto);
    const move=(label,note='',phase=p+1)=>act(label,()=>next(phase,note),true);
    const hint=(label,note)=>act(label,()=>{t.note=note});
    const pose=(key,x,y,code=key,h=0)=>v.move.push([key,x,y,code,h]);
    const msg=(prompt,...labels)=>ask(t.note||prompt,...labels);
    const hit=(damage,info)=>{
      t.life=Math.max(0,t.life-damage);
      t.anim='counter';t.note=info+'　−'+damage+' HP';
    };
    const attack=(info)=>{t.anim='strike';t.note=info};
    const life=(who='悠介')=>{v.vitals=[who,t.life,100]};
    const enemy=(key,title,hp,max=100)=>{
      v.foe=key;v.opponent=[title,hp,max];v.music='battle';
      if(t.anim){v.attack=true;v.counter=t.anim==='counter';v.impact=v.counter?'lead':key}
    };
    const fight=(key,title,end,settings={})=>{
      const {max=100,floor=0,damage=25,guard='防御',strike='反撃',charge='斬り込む',warning='大振り',power=50}=settings;
      const current=t.hp??max;
      enemy(key,title,current,max);
      const swing=(amount,cost)=>{
        t.hp=Math.max(floor,current-amount);
        if(cost)hit(cost,'相打ち！');else attack(title+'に '+(current-t.hp)+' のダメージ！');
        t.ready=false;
        if(t.hp===floor&&t.life>0){
          delete t.hp;delete t.ready;
          end();
        }
      };
      if(t.ready){
        act(strike,()=>swing(power,0),true);
        if(t.life<100)act('立て直す',()=>{t.ready=false;t.life=Math.min(100,t.life+30);t.note='体勢を戻した。'});
        v.detail='隙ができた。反撃の機会！';
      }else{
        act(guard,()=>{t.ready=true;t.anim='counter';t.note=title+'の攻撃を受け止めた！'},true);
        act(charge,()=>swing(15,damage));
        v.detail=title+'　／　'+warning;
      }
    };
    t.life??=100;v.move=[];
    v.trial=name;v.trialPhase=p;
    if(!t.life){
      ask('戦闘不能。'+(name==='captain'?'保護した41人は無事だ。':'ここまでの攻略記録は残る。'));
      if(name==='captain')act('放送室前から',()=>{
        for(const key of ['cell','installed','brokenShield','emergencyUsed','freed','rearCamera','delivered'])delete f[key];
        go(7);
      });
      else act('やり直す',()=>{
        if(name==='castle')delete f.castle;
        if(name==='shadow')delete f.shadow;
        run.task={phase:0};
      });
      return;
    }
    switch(name){
      case 'chairman':{
        // A free ally can attack the hand holding a party member. Damage
        // to the chairman himself is only possible between grabs.
        life('三人');
        const hp=t.hp??100,grab=p===0||p===2,side=p===0?'右手':'左手';
        const held=p===0?'登':'直美';
        const mark=p===0?[451,301]:[272,310];
        pose('yaku',p===0?451:p===5?525:361,374,'yaku-',114);
        pose('mourning',p===2?272:p===5?468:218,379,'mourning-',110);
        pose('P',p===4?489:165,403,'P',119);
        pose('ret',grab?mark[0]:-150,mark[1],'ret',71);
        enemy('big','死蝋会会長',hp);
        msg(grab?held+'がつかまれた。動ける二人で手を離させろ！':p===4?'会長の両手が登を塞ぐ！':p===5?'もう片方の手も迫っている。':'会長が身を起こした！',
          '悠介　行動可','直美　'+(p===2?'拘束':'行動可'),'登　'+(!p?'拘束':'行動可'));
        if(grab){
          v.scene={grip:mark[0],left:p===2};
          v.detail=side+'で'+held+'を拘束中';
          act(side,()=>{next(p+1);attack(side+'が緩んだ。'+held+'が自由になった。')},true);
          act(p===0?'左手':'右手',()=>hit(30,held+'はまだつかまれている！'));
        }else if(p<4){
          act('本体',()=>{t.hp=hp-50;next(p+1);attack('手を離した隙に本体に50のダメージ！')},true);
          act('右手',()=>{next(p-1);hit(15,'会長がまた手を伸ばした。')});
          act('左手',()=>{next(p-1);hit(15,'会長がまた手を伸ばした。')});
        }else if(p===4){
          move('悠介が右手を退ける');
          hint('登が踏み込む','両手をどけなければ正面に入れない。');
        }else act('直美が左手を受け流す',()=>{f.chairmanFree=true;done()});
        break;
      }
      case 'negative':{
        const frame=t.frame??1,w=t.width||0,open=frame===2&&w===4;
        const reveals=['新聞の範囲','白い星','星のついた袖','母の顔','開いた鉄扉'];
        const replies=['新聞と同じね。右が切れてる','この星、額の裏にあった……','お母さんのブラウスだわ','もう少し右も見せて。戸は？'];
        const detail=['','片手で戸を押さえている。',reveals[w],'鉄扉は閉じ、母の姿が消えた。'];
        msg(detail[frame],'透写台','第 '+frame+' コマ','全 3 コマ');
        pose('lil',frame===1?419:245,359,'lil-',86);pose('cop',frame===1?200:292,363,'cop',124);
        pose('W',frame===3?-200:640,359,'W-',123);
        pose('passage',frame===3?-400:551,377,'passage',98);
        v.scene={negative:frame,width:w};
        v.detail=frame===2?'左端を少女の両手に合わせた。右の枠を動かせる。':detail[frame];
        if(frame<3)act('一コマ送る',()=>{t.frame=frame+1;t.crop=false},frame===1);
        if(frame>1)act('戻す',()=>{t.frame=frame-1;t.crop=false},frame===3);
        if(frame===2&&w<4)act('枠を広げる',()=>{t.width=w+1},true);
        act('紫乃に見せる',()=>{
          if(t.crop){t.note='紫乃「このとき、私の手は？」';return}
          if(open){f.proof=true;done();return}
          t.note='紫乃「'+(frame===1?'ここまでは覚えてる':frame===3?'手を放した瞬間に落ちたのかもしれない':replies[w])+'」';
        },open);
        if(open){
          v.scene.crop=t.crop;
          act(t.crop?'両手も入れる':'母だけを拡大',()=>{t.crop=!t.crop});
          if(t.crop)v.solution=v.options.length-1;
        }
        break;
      }
      case 'breaker':{
        pose('H',444,373,'H+');v.scene={breaker:p};
        msg(['夏帆が自分の輪を外した。切ってから輪を掛ける。','黒い電源線が暗くなった。夏帆の輪は手元にある。','本線なし・予備切れ。赤いマイク線が抜け、夏帆が階段の下に戻った。'][p],
          '本線　'+(p?'切':'入'),'予備　'+(p===2?'０':'残りわずか'),'記憶保持　'+(p===2?'遮断器':'手元'));
        if(!p){
          move('遮断器を切る');
          act('夏帆の輪を掛ける',()=>next(0,'「入」が記録された。時報で同じ一分に戻った。'));
        }else if(p===1){
          move('夏帆の輪を掛ける');
          act('時報を待つ',()=>next(0,'遮断器が上がった。時報の前に輪を掛けよう。'));
        }else act('本線を確認',()=>{f.powerOff=true;f.kahoForgot=true;done()});
        break;
      }
      case 'rewind':{
        life();
        const hp=t.hp??100;
        pose('o15',p>=3?-150:570,334,p===1?'o15!':'o15',78);
        msg(['側扉が開いた。恭平が腕時計に触れた。','恭平の腕時計と携帯送信機が同時に光る！','恭平の傷が消えた。腕時計と連動した機械がある。','送信機が壊れた。もう体力は戻らない。'][p],
          '腕時計　'+(p>=3?'停止':'作動'),p>=3?'送信機　破壊':'次の行動　八秒戻す');
        if(p<3)enemy('guy','佐伯恭平',hp);
        if(!p)act('たたかう',()=>{t.previous=hp;t.hp=hp-40;attack('恭平に40のダメージ！');next(1)});
        else if(p===1)act('八秒戻す',()=>{t.hp=t.previous;t.rewinds=(t.rewinds||0)+1;next(2)});
        else if(p===2){
          act('携帯送信機を狙う',()=>{next(3);attack('携帯送信機を破壊した！')},true);
          act('恭平を狙う',()=>{t.hp=hp-40;next(1);hit(20,'反撃された。腕時計が光る！')});
        }else fight('guy','佐伯恭平',()=>{f.rewinds=t.rewinds;done()},{guard:'夏帆と挟む',strike:'取り押さえる',warning:'体当たり'});
        break;
      }
      case 'bust':{
        life();
        pose('statue',[677,482,438,390,-210][p],p===3?349:243,'gov',p===3?145:85);
        pose('kid2',p>=3?171:392,391,'kid2',78);
        pose('circle',p>=3?-160:391,390,'circle',108);
        msg(['大黒が自分の胸像を巨大化した。源の足元に落下の印！','杏「源くん、いくよ！」','花が源を背後の印へ逃がす。胸像が落ちる！','杏「いまだよ、陸くん、源くん！」','試作機が割れ、里奈と悠介の攻撃が通る。'][p],
          '試作機　'+(p<4?'稼働':'破損'),p<3?'標的　源':p===3?'陸と源':'里奈と悠介');
        if(p<4)enemy('gov','大黒万作',100);
        if(!p){move('おやつ防衛軍');act('大黒を攻撃',()=>hit(32,'試作機に弾かれた！'))}
        else if(p===1){move('投げ返す');act('源だけで受ける',()=>hit(30,'大きすぎる。花に頼もう！'))}
        else if(p===2)move('花が源を逃がす');
        else if(p===3)act('巨大化 ＋ 念動',()=>{next(4);attack('さらに大きくした胸像が直撃！')});
        else fight('gov','大黒万作',()=>{f.bust=true;done()},{guard:'里奈をかばう',strike:'二人で反撃'});
        break;
      }
      case 'fortune':{
        const left=2-(t.miss||0);
        pose('school',p>=3?652:393,p>=3?285:389,'school',99);
        pose('P',p===1?312:484,380,'P',112);
        pose('log',470,p?407:242,'o14',84);
        v.scene={rope:!p,flow:p>=4};
        msg(['光「あっち！　鐘の方！」','均が金色の小槌を振りかぶった。光の進路が塞がれている。','環の車椅子が均の横へ出た。','小槌が床に刺さった。光が祭壇の裏へ走る！','留め金が外れた。環の名札の槽で光の粒が渦を巻く。'][p],
          !p?'鐘まで '+left+' 手':'撞木　落下',p>=4?'出口　環':'出口　均',p>=3?'光　レバー前':'光　祭壇前');

        if(!p){
          act('吊り綱を切る',()=>{next(1);t.miss=0},true);
          act('均を狙う',()=>{if(left===1){go(8);return}t.miss=1;t.note='足場が抜けた！　均が集めた福を使っている。'});
        }else if(p<=2){
          move(p===1?'光の前に出る':'環の受け流し');
          act('光を走らせる',()=>next(1,'小槌が道を塞いだ。撞木を落とした直後から再開。'));
        }else if(p===3)move('持ち主へ戻す');
        else act('環の槽を割る',()=>{f.returned=true;done()});
        if(p<4)hint('貯蔵槽を割る','光「出口がまだお父さんの方！」');
        break;
      }
      case 'dogs':case 'corridor':{
        life();
        const pair=name==='dogs';
        pose('dog',p===1?553:p===2?-150:623,381,'dog-',112);
        pose('dog_2',pair?p===1?636:790:-160,p===1?383:313,'dog-',107);
        msg(p===1?'二頭が同じ段に並んだ。':p===2?'もう一頭が向かってくる！':'番犬がこちらを向いた。','鉄の番犬　'+(pair&&p!==2?2:1)+' 頭',pair?'大階段':'貴賓席');
        if(pair&&!p&&!t.ready)move('大鐘を鳴らす');
        if(p===1){
          enemy('dog','鉄の番犬 × 2',100);
          act('二頭をなぎ払う',()=>{f.hounds=0;done()});
          act('一頭を狙う',()=>next(2));
        }else{
          fight(p?'dog_2':'dog','鉄の番犬',()=>{
            if(pair&&!p)next(2);else{f.hounds=pair?0:1;done()}
          },{max:50,guard:'牙をかわす',strike:'横から打つ'});
          if(pair&&!p&&v.options[0][0]==='大鐘を鳴らす')v.solution=0;
        }
        break;
      }
      case 'count':{
        msg(!p?'三人とも同じ顔、同じ青い石だ。':'船の照明の下で、どの伯爵を捕まえる？','競売船',p?'照明　点灯':'照明　消灯');
        pose('shade',p?574:-190,381,'shade');
        for(let i=0;i<3;i++)pose(['gov','gov_2','gov_3'][i],t.miss===i?-130:386+188*i,378,'gov',108);
        pose('H',t.miss===undefined?165:386+188*t.miss,396,'H');
        if(!p)move('照明をつける');
        else for(const [i,s] of ['左','中央','右'].entries())act(s+'の伯爵',()=>{
          if(i===1){f.count=true;done();return}
          t.miss=i;t.note='像が消え、体がすり抜けた。足元に影がない。';
        },i===1);
        break;
      }
      case 'lion':{
        life();enemy('wolf','鉄獅子',p===2?0:100);
        pose('ball',p?607:467,382,'orb',56);
        pose('thief',p===2?500:285,369,'thief-',109);pose('ins',p===2?578:368,370,'ins',107);
        v.move.push(['chain',p===2?540:322,324,'chain',p===2?570:360]);
        msg(['鉄獅子が前脚で宝石をかばっている。','鉄球が左前脚を押さえた。二人の足がそろった！','装甲が割れた。伯爵が船尾へ逃げていく。'][p],
          '悠介',p?'左前脚　固定':'装甲　健在','健 ＋ 牛込');
        if(!p){move('鉄球を転がす');act('口を狙う',()=>hit(35,'前脚に弾かれた！'))}
        else if(p===1)act('二人三脚',()=>{next(2);attack('突進！　鉄獅子の装甲が割れた！')});
        else act('青い石を取り戻す',()=>{f.stone=true;done()});
        break;
      }
      case 'photo':{
        life();const round=t.round||0,index=round?1:2;
        v.scene={photo:p===1?index:-1};
        const four=['gh','gh_2','gh_3','gh_4'];
        for(let i=0;i<4;i++)pose(four[i],p===2?-220:552+(i%2)*196,i<2?281:395,'gh',89);
        msg(['悪魔が分裂した。取り出し口に新しい写真がある。','背景が黒い一枠と同じ位置にいるのが本物。','本体を倒した。写真の男が外に転がり出た。'][p],
          '証明写真機',p===2?'穴　開放':'写真　'+(round+1)+' 枚目');
        if(p<2)enemy(four[index],'写真の悪魔',100-50*round);
        if(!p)move('四枚組を調べる');
        else if(p===1)for(const [i,k] of ['左上','右上','左下','右下'].entries())act(k,()=>{
          if(i!==index){hit(24,'分身だった！');return}
          t.round=round+1;next(round?2:0);attack(round?'本体を倒した！':'直撃！　悪魔がまた分裂した。');
        },i===index);
        else act('栞が封印する',()=>{f.photograph=t.round;done()});
        break;
      }
      case 'conductor':{
        life();const n=t.people??3;
        for(let i=0;i<3;i++)pose('rider'+i,i<n?140+145*i:-180,271,'W',76);
        pose('guy',p?-160:712,371,'guy',117);
        msg(!p?'車掌がボタンの前に立ちふさがる。':p===1?'扉は開いたまま。通路の先には元の座席が見える。':n?'出口が一つ、外につながった。':'全員が外へ出た。座席は空だ。','乗客　'+n+' 人',p===2?'停車　点灯':'停車　消灯');
        if(!p)fight('guy','車掌姿の悪魔',()=>next(1),{guard:'改札鋏をかわす',strike:'車掌に反撃'});
        else if(p===1){move('停車ボタンを押す');hint('降車を促す','反対の扉から同じ人が戻ってくる。')}
        else if(n){act('降車を待つ',()=>{t.people=n-1},true);hint('封印する','栞「まだお客さんがいる！」')}
        else act('封印する',()=>{f.passengers=0;done()});
        break;
      }
      case 'employees':{
        const released=p>=4;
        const title=['社員が大黒の前に転送される。里奈の目の前で攻撃が始まる！','悠介が社員をかばった。二人を呼べるのは里奈だ。','二人が里奈の元へ来たが、カメの印は天井にある。','律が三秒戻し、源がカメを取り返した！　印が床に戻った。','里奈と花の転送で二人とも園庭に着いた。'];
        msg(title[p],'社員　'+(released?'園庭':'室内 2人'),p<3?'カメ　天井':'カメ　床',released?'能力 2 / 5':'能力 5 / 5');
        pose('doc',released?-140:p>0?236:563,339,'doc',98);
        pose('tech',released?-160:p>0?126:414,302,'tech',94);
        pose('circle',405,p<3?202:391,'circle',111);
        pose('P',p===1?442:297,390,'P',113);
        v.detail=['悠介','里奈','おやつ防衛軍','里奈 ＋ 花','試作機の印が三つ消えた'][p];
        if(released)act('次の段階へ',()=>{f.staffHome=2;done()});
        else{
          move(['かばう','退勤させる','カメを取り返す','お迎え'][p]);
          act(p===2?'お迎え':'大黒を攻撃',()=>next(0,p===2?'印が天井にある。二人はまだ室内だ。':'花が社員を飛ばし、律が三秒戻した。大黒も社員も無傷だ。'));
        }
        break;
      }
      case 'soundcheck':case 'curtain':{
        const last=name==='curtain',need=last?3:1,m=t.audio||0;
        const cleared=m===need;
        life();pose('P',223,385,'P',109);
        pose('speaker',m&1?-160:482,361,'speaker',110);
        if(last)pose('speaker_2',m&2?-140:843,363,'speaker',110);
        pose('demon',cleared?654:688,379,p?'demon^':cleared?'demon':'demon?',140);
        msg(!cleared?'スピーカーから声がする。本体はまだ姿を見せない。':!last?'本体が現れた。栞がマイクを構える。':p?'律子のマイクが光った！':'幕の奥に本体が現れた。',last?'魔法少女リッちゃん':'栞',p?'封印　可能':'封印　不可','音源　残り '+((last?2:1)-(m&1)-(m>>1)));
        if(!cleared){
          for(let j=0;j<(last?2:1);j++)if(!(m>>j&1))act((last?['左','右'][j]+'の':'')+'スピーカーを壊す',()=>{t.audio=m|1<<j;attack('声が一つ消えた！')});
          act('悪魔を狙う',()=>hit(27,'響く声に惑わされた！'));
        }else if(!last)act('マイクを構える',()=>{f.mimicStopped=true;done()});
        else if(!p)fight('demon','幕の悪魔',()=>next(1),{guard:'悠介が守る',strike:'律子が攻撃',warning:'幕を降ろす'});
        else act('封印',()=>{f.ritsukoHP=1;done()});
        break;
      }
      case 'assembly':{
        life();
        const second=p>=2;
        pose('robot',p===1||p===4?465:678,372,p===1||p===4?'robot-':'robot',117);
        pose('tech',p===2?770:-144,331,'q19-',103);
        pose('H',second?370:176,383,'H');
        msg(['機械兵が検品台を通過する。','検品台に一台止まっている。','二列目の修理機が遮断機を上げた。','修理機が停止した。二列目を止めよう。','二台目が検品台で止まった。','返送した二台が後続を塞いだ。'][p],
          second?'二列目':'一列目',p===1||p===4?'遮断機　閉':'遮断機　開','返送 '+(p<2?0:p<5?1:2)+' / 2');
        if(p===5)act('奥の扉を開ける',()=>{f.returnedMachines=2;done()});
        else if(p===2){
          fight('tech','修理機',()=>next(3),{max:50,guard:'腕を押さえる',strike:'修理機を倒す'});
          hint('遮断機を下ろす','修理機がすぐに上げ直した。');
        }else if(p===1||p===4){move('返送');act('通過',()=>next(p-1))}
        else {move('遮断機を下ろす');hint('返送','検品台に機体がない。')}
        break;
      }
      case 'sea':{
        life();
        msg(['整備槽に水が流れ込んでいる。','魚男の傷がふさがっていく。','水位が下がった。銀の仕込み槍を構える。'][p],'海伯爵',p===2?'整備槽　排水済':'整備槽　満水','装備　銀の仕込み槍');
        if(p<2)enemy('mer','海伯爵',p===1?50:100);
        if(!p){move('排水弁を開ける','',2);move('魚男を攻撃','',1);v.solution=0}
        else if(p===1)move('水が流れ込む','水で全快した！　先に排水弁を。',0);
        else fight('mer','海伯爵',()=>{f.pearl=true;done()},{guard:'尾を受け流す',strike:'串刺し',warning:'尾びれの一撃'});
        break;
      }
      case 'orchestra':{
        const m=t.coats||0,n=(m&1)+(m>>1&1)+(m>>2&1);
        const health=t.crowd??100;
        v.vitals=['住人',health,100];
        for(let i=0;i<3;i++)pose('coat'+i,m>>i&1?-150:419+140*i,377,'suit',104);
        pose('skel',748,320,'skel',135);pose('orb',n===3?535:-130,363,'orb*',49);
        msg(health?n===3?'最後の一着から心臓が転がり出た！':'金管楽器が響いている。給水塔の陰には逃げ遅れた住人がいる。':'住人が倒れた。屋上の入口からやり直す。','楽団服　残り '+(3-n),'指揮者　'+(n===3?'心臓露出':'復活'));
        if(!health)act('やり直す',()=>{run.task={phase:0}});
        else if(n===3)act('心臓を狙う',()=>{f.crowd=health;done()});
        else{
          for(const [i,side] of ['左','中央','右'].entries())if(!(m>>i&1))act(side+'の楽団服',()=>{t.coats=m|1<<i;t.crowd=Math.max(0,health-12)});
          act('指揮者を狙う',()=>{t.crowd=Math.max(0,health-29);t.note='骨が集まり、指揮者が復活した！'});
        }
        break;
      }
      case 'mist':{
        life();
        const hp=t.hp??100;
        const limit=3-[1,2,4].filter(i=>(f.sealed||0)&i).length;
        const left=limit-(t.used||0);
        const rows=['浩がマントを広げた。','浩が霧になった。棺の蓋が開いている。','浩が姿を現した。残りの力を削ろう。','浩が最後の鐘を鳴らそうとしている。'];
        msg(rows[p],'霧　残り '+left+' 回','玉座の鎖　'+(p===3?'狙える':'届かない'));
        pose('vamp',736,382,p===1?'vamp?':'vamp',155);
        pose('coffin',p===1?544:-180,384,'coffin',114);
        if(p===1){
          enemy('vamp','浩',hp);
          act('開いた棺を攻撃',()=>{t.used=(t.used||0)+1;next(2,'回復が止まった。')},true);
          act('霧を攻撃',()=>{t.used=(t.used||0)+1;t.hp=100;next(0,'霧が棺に戻り、浩が全快した。')});
        }else if(p===3){
          enemy('vamp','浩',0);
          act('たたかう　玉座の鎖',()=>{f.chainCut=true;f.chimes=2;done()});
          hint('浩を討つ','最後の鐘が先だ。用務員で鎖を切る！');
        }else fight('vamp','城主・浩',()=>{if(!p){t.hp=50;next(left?1:2)}else if(left){t.hp=1;next(1)}else next(3)},{floor:p?0:50,guard:'槍で受ける',strike:'渚と攻める',warning:'吸血'});
        break;
      }
      case 'lantern':{
        life();const lit=p===0||p===2;
        if(!p)v.detail='たたかう　→　行灯を消す';
        pose('lamp',p===3?-100:477,356,'lamp',92);
        pose('shade',lit?283:-200,369,'shade');
        msg(['雪「灯りを消して！」','雪が動けるようになった。夜叉丸が火打ち石を持ち直す。','行灯に火が戻りかけている。','行灯はもう点かない。'][p],'雪　'+(lit?'夜叉丸の追撃':'行動可能'),p===3?'行灯　破壊':p===2?'再点火予告':lit?'行灯　点灯':'行灯　消灯');
        if(p!==3)enemy('red','夜叉丸',t.hp??100);
        if(!p){move('行灯を消す');act('本体を攻撃',()=>hit(28,'雪の影に斬られた！'))}
        else if(p===1)act('雪と斬り込む',()=>{t.hp=50;next(2)});
        else if(p===2){move('行灯を倒す');act('本体を追う',()=>next(0,'再点火された。雪の影が動く！'))}
        else fight('red','夜叉丸',()=>{f.locks=1;done()},{guard:'刀を払う',strike:'影を断つ'});
        break;
      }
      case 'mirrors':{
        life();const hp=t.twins??=[100,100];
        const split=hp.includes(0);
        for(let i=0;i<2;i++)pose(i?'ninja_2':'ninja',p?530+103*i:420+i*340,374,hp[i]?i?'ninja':'ninja-':'ninja^',123);
        pose('mirror',p?-200:594,329,'mirror',120);
        msg(split?'残った右近が次の手で分裂する！':'二人の右近が刀を構えている。','左　'+hp[0],p?'仕切り　開':'仕切り　閉','右　'+hp[1]);
        const drift=()=>{
          if(!hp[0]&&!hp[1]){f.locks=2;f.innerOpen=true;done();return}
          if(split){hp.fill(100);hit(20,'分裂して二人に戻った！')}
        };
        if(!p)act('仕切りを上げる',()=>{next(1);drift()},true);
        else act('霞斬り',()=>{hp.forEach((h,i)=>hp[i]=Math.max(0,h-50));drift()},true);
        for(const i of [0,1])if(hp[i])act((i?'右':'左')+'の右近',()=>{hp[i]=Math.max(0,hp[i]-50);drift()});
        break;
      }
      case 'trap':{
        life();msg(p?'長い柄が挟まり、槍蔵が中央に姿を出した。':'敷居の左右から穂先が出た。','槍蔵　'+(p?'露出':'床下'),p?'落とし戸　閉':'槍の予告　←　→');
        pose('spearMan',p?609:-140,366,'ninja',129);
        pose('blade',p?-150:424,345,'blade',88);pose('blade2',p?-150:596,345,'blade',88);
        enemy('spearMan','槍蔵',t.hp??100);
        if(!p){move('落とし戸を下ろす');act('穴を攻撃',()=>hit(26,'反対側から槍が出た！'))}
        else act('槍蔵を攻撃',()=>{t.hp=(t.hp??100)-50;if(t.hp)next(0,'槍蔵が床下に潜った。');else{f.locks=3;done()}});
        break;
      }
      case 'drum':{
        life();pose('gor',664,368,'gor',159);
        const left=t.turns??2;
        msg(['大膳が牢へ向けて太鼓を振り上げた。','太鼓が二か所を照らしている。','石灯籠が落ちた。小さな破片が悠介に当たる。'][p],
          '外錠　あと一つ',p===2?'標的　石灯籠':'標的　牢',p===2?'結　無事':'残り '+left+' 手');
        const delay=()=>{t.turns=left-1;if(!t.turns){t.turns=2;next(0,'牢が投げられた。投げる直前からやり直す。')}};
        if(!p){act('太鼓を調べる',()=>{t.phase=1;delay()},true);act('攻撃を続ける',delay)}
        else if(p===1){act('石灯籠',()=>{t.life-=10;next(2)},true);act('牢',delay)}
        else fight('gor','猿飛大膳',()=>{f.locks=4;done()},{guard:'太鼓を押さえる',strike:'雪と斬り込む',warning:'屋根投げ'});
        break;
      }
      case 'chief':{
        life();
        const trapped=p===0||p===2;
        pose('door',trapped?228:-170,379,'door',104);
        pose('F',p===0?228:393,384,'F',98);pose('H',p===2?228:503,363,'H',98);
        msg(['結「内側の錠はもう外してある！　そこの取っ手を引いて！」','格子が開き、雪が戻った。','今度は悠介が閉じ込められた。','術が封じられ、もう牢へは飛ばされない。'][p],'格子　'+(trapped?'閉':'開'),p===3?'牢送り　封印':p===2?'雪が操作':'悠介が操作');
        if(p!==3)enemy('ninja','荒井剛',p<2?100:50);
        if(!p){move('取っ手を引く');act('剛に攻撃',()=>hit(32,'格子が閉じている！'))}
        else if(p===1)act('二人で反撃',()=>{next(2);t.hp=50});
        else if(p===2){move('術封じの札を貼る');hint('取っ手を引く','開いた瞬間にまた飛ばされた。内側の札を使おう。')}
        else fight('ninja','荒井剛',()=>{f.chief=true;done()},{guard:'術を防ぐ',strike:'雪と挟む'});
        break;
      }
      case 'bikes':{
        life();const stopped=p===1||p===2;
        pose('teen',p===2?-160:840,374,'teen',109);pose('bike',stopped?-150:462,345,'bike',86);
        msg(!p?'相手のセコンドが荷台から自転車を渡そうとしている。':'今なら大男のふところに入れる。','街頭予選 1','補給　'+(p===1?'一手停止':p===2?'停止':'継続'));
        enemy('wres','自転車使い',100);
        if(!p){move('荷台を閉じる');move('セコンドを倒す','',2);v.solution=0;act('打撃',()=>hit(40,'新しい自転車で全体攻撃！'))}
        else{act('投げ',()=>{f.wins=1;done()});act('待つ',()=>next(p===1?0:2))}
        break;
      }
      case 'counterkick':{
        life();
        msg(['構えた足の向こうに相手セコンドがいる。','台車が二人の間を塞いだ。','相手が仰向けに倒れている！'][p],'街頭予選 2',p?'回復　遮断':'回復　可能',p===2?'転倒':'打撃 → 蹴り返し');
        pose('cart',p?669:380,344,'seat',110);
        pose('teen',543,379,p===2?'teen^':'teen',114);enemy('teen','蹴りの名手',p===2?50:100);
        if(!p){move('台車を動かす');hint('投げ','セコンドがすぐに回復させた。')}
        if(p===1)move('投げ');
        if(p===2){act('打撃',()=>{f.wins=2;done()});act('待つ',()=>next(1,'相手が立ち上がった。'))}
        else act('打撃',()=>hit(34,'蹴り返された！'));
        break;
      }
      case 'qualifier':{
        life('梢');const count=t.count||0;
        pose('F',502,380,p?'F':'F^',118);pose('wres',620,367,p>=2?'wres^':'wres',138);
        msg(['相棒が悠介の前に立った。梢の両肩がついた！','梢が身をひねって立ち上がった。','元セコンドの肩がついた。','敵の相棒が割り込もうとしている。','審判が床をたたく。'][p],
          '街頭予選 3',!p?'梢　'+count+' / 3':p===4?'相手　'+count+' / 3':'元タッグ王者');
        enemy('wres','元セコンド',t.hp??100);
        if(!p){
          act('肩を上げる',()=>{t.count=0;next(1)},true);
          act('耐える',()=>{t.count=count+1;if(t.count===3){t.life=0;t.note='スリー！　赤旗からもう一度。'}});
        }else if(p===1){
          move('投げ');
          act('打撃',()=>{t.hp=(t.hp??100)-25;if(t.hp===0){f.wins=3;f.qualifier='HP';done()}});
        }else if(p===2)move('押さえ込む');
        else if(p===3){move('相棒を止める');act('見守る',()=>next(1,'相棒が梢を引き離した。'))}
        else act('押さえ続ける',()=>{t.count=count+1;if(t.count===3){f.wins=3;f.qualifier='pin';done()}});
        break;
      }
      case 'tower':case 'rearGuard':case 'guardhouse':{
        life();
        if(name==='tower'){
          pose('knight',672,377,'knight',123);msg('時計塔の番人が進路を塞ぐ。','夜明けまで','鐘　0 / 3');
          fight('knight','時計塔の番人',()=>{f.chimes=1;done()},{guard:'槍で止める',strike:'串刺し'});break;
        }
        if(name==='rearGuard'){
          pose('lookout',722,374,'suit',111);msg('見張りが戸の向こうへ走る。','負傷者一人','避難中　二人');
          fight('lookout','見張り',()=>{f.rescued=3;done()},{max:50,guard:'戸を守る',strike:'勝手口へ抜ける'});break;
        }
        msg('門から警備員が飛び出した。','常世荘','正門');
        fight('swat','警備員',done,{guard:'盾を受ける',strike:'横へ回り込む',warning:'体当たり'});
        break;
      }
      case 'carry':{
        life();v.detail=t.caught?'たたかう　→　解放レバー':'';
        const captured=t.caught;
        pose('F',captured?673:292,captured?289:348,'F',92);
        pose('robot',p?-140:523,378,'robot-',111);
        pose('robot_2',730,367,'robot-',132);
        msg(captured?'紬が荷台に乗せられた。捕まえた機体に攻撃できない！':p?'二台目が紬に向いた！':'一台目が打撃を繰り出す。','残り '+(2-p)+' 台',captured?'紬　捕獲中':'紬　無事');
        if(captured){
          act('解放レバー',()=>{t.caught=false;t.ready=true;t.note='紬が降りた。駆動部が見える！'},true);
          hint('機体を攻撃','先に紬を降ろそう。');
        }else if(p&&!t.ready){
          act('捕獲アームを払う',()=>{t.ready=true},true);
          act('悠介を守る',()=>{t.caught=true});
        }else fight(p?'robot_2':'robot','運搬機',()=>p?done():next(1),{guard:'打撃を受ける',strike:'駆動部を壊す',warning:'打撃',max:50});
        break;
      }
      case 'banquet':{
        const mask=t.gifts||0;
        msg('席と同じ紋の土産を置くと、その客は呼び戻されない。','魚　'+(mask&1?'真珠':'空席'),'拳　'+(mask&2?'ベルト':'空席'),'譜面台　'+(mask&4?'楽譜':'空席'));
        for(const [i,label] of ['真珠を置く','ベルトを置く','楽譜を置く'].entries()){
          pose('gift'+i,mask>>i&1?349+i*173:-130,296,['gem','o14','o21'][i],57);
          if(!(mask>>i&1))act(label,()=>{t.gifts=mask|1<<i});
        }
        act('時計塔へ',()=>{f.gifts=mask;done()});break;
      }
      case 'crypt':{
        life();
        const mask=t.sealed||0,n=[1,2,4].filter(m=>m&mask).length;
        const guest=['海伯爵','拳闘王','指揮者'];
        const pending=[0,1,2].find(i=>!(((f.gifts??7)|(t.beaten||0))>>i&1));
        msg(!p?'銀の槍で棺を縫い留めれば、浩の回復を減らせる。':p===1?'番兵が棺から起き上がった。':p===2?'番兵を倒した。蓋が開いている。':pending===undefined?'客席は静まり返った。浩が待っている。':'手土産のない席から招待客が立ち上がった。','鐘　'+(p===3?2:1)+' / 3','封じた棺 '+n+' / 3','回復　残り '+(3-n)+' 回');
        for(let i=0;i<3;i++)pose('lid'+i,p===3?-160:403+174*i,305,mask>>i&1?'coffin^':'coffin',94);
        pose('guard',p===1?686:p===3&&pending!==undefined?710:-150,375,p===3?['mer','wolf','skel'][pending]||'ninja':'ninja',129);
        if(!p){
          for(let i=0;i<3;i++)if(!(mask>>i&1))act('棺 '+(i+1)+' を開ける',()=>{t.box=i;next(1)});
          act('玉座を開ける',()=>{f.sealed=mask;f.chimes=2;next(3)});
        }else if(p===1)fight('guard','番兵',()=>next(2),{max:50,guard:'槍を構える',strike:'番兵を打つ'});
        else if(p===2)act('銀の槍で封じる',()=>{t.sealed=mask|1<<t.box;next(0)});
        else if(pending!==undefined)fight('guard',guest[pending],()=>{t.beaten=(t.beaten||0)|1<<pending;next(3)},{guard:'受け流す',strike:'招待客を退ける'});
        else act('玉座の間へ',()=>{f.guestsFought=t.beaten||0;done()});
        break;
      }
      case 'screen':{
        msg('天井が下りている。検査鏡で二人の顔を確かめる。','残り '+(3-(t.shots||0))+' 手',p?'悠介　透明':'悠介','紫乃');
        pose('P',266,397,p?'H?':'H',108);
        act('紫乃に変装する',()=>go(21),true);
        act('仕切りを外す',()=>go(22));
        if(!p)move('透明になる','検査鏡「人がいません」');
        else act('姿を戻す',()=>next(0));
        act('そのまま撮る',()=>{
          t.shots=(t.shots||0)+1;
          if(t.shots===3){t.shots=0;next(0,'天井が落ちた。撮影台からやり直す。')}
          else t.note=p?'人がいません。悠介側の出口が開かない。':'顔が異なる。どちらの戸も開かない。';
        });break;
      }
      case 'escort':{
        const count=p+1;
        msg(p===2?'三人が廊下にそろった。':'朔が遅れている。赤い灯りが襖の前で光った。','廊下 '+count+' / 3');
        pose('H',762,347,'H',72);
        pose('F',p>=1?675:539,345,'F',68);
        pose('guy',p>=2?581:453,365,'guy',72);
        if(p<2){move(p?'朔を待つ':'静香を待つ');hint('リモコンを押す','まだ中に人がいる')}
        else act('三人で確認する',()=>{f.escaped=3;done()});
        break;
      }
      case 'ticket':{
        msg(p?'初日の最前列。用務員が座った直後の写真だ。':'栞「初めて来た日、お客さん何人いた？」',...(p?['客','用務員','客']:['半券','初日の客席']));
        for(let i=0;i<3;i++)pose('memory'+i,p?326+143*i:-190,369,['W','H','guy'][i],93);
        act('三人',()=>{f.frontRow=true;done()},true);
        for(const label of ['一人','二人'])act(label,()=>next(0,'栞「違うよ。半券、まだ持ってる？」'));
        act(p?'半券を閉じる':'最前列を思い出す',()=>next(1-p));
        break;
      }
      case 'target':{
        v.detail='たたかう　→　機械の手の端子に接続';
        const health=t.doll??100;
        v.vitals=['救助人形',health,100];
        v.scene={beam:!!health&&p<2};
        pose('F',p===2?470:479,p===2?369:245,'F-',88);
        msg(!health?'人形が動けない。射撃予告から再開。':['紬の手番。機械の手の印がある端子を選ぶ。','回収票どおり「西尾紬・損傷許容０」の表示が点いた。','章吾の乗った接続台が砲台と人形の間に入った。'][p],
          '紬',!p?'未接続':'運搬機',p===2?'射撃停止':'照準　人形');
        const fire=()=>{t.doll=Math.max(0,health-35);t.note='砲撃を受けた！　人形 −35 HP'};
        if(!health)act('やり直す',()=>{run.task={phase:0}});
        else if(!p){move('運搬機に接続');act('修理機を調べる',fire)}
        else if(p===1){move('中央の射線に入れる');act('端に寄せる',fire)}
        else act('修理機へ',()=>{f.doll=health;f.blocked=true;done()});
        break;
      }
      case 'armor':{
        life();t.doll??=f.doll??100;
        pose('P',294,382,'P',114);pose('q20',p===3?-180:721,375,'q20',116);
        pose('q19',t.removed?-170:503,311,'q19-',98);
        msg(['機械の手の印を調べる。','修理機に一つ指示できる。','装甲車が下降ボタンを塞いでいる。','砲台と装甲車が止まった。運搬機と修理機が待機に入る。'][p],
          '人形　'+t.doll+' HP',t.removed?'砲台　解体済':'砲台　停止中',p===3?'装甲車　撃破':'装甲車　稼働');
        if(!p)move('修理機に接続');
        else if(p===1){
          act('停止中の砲台を解体',()=>{t.removed=true;next(t.cleared?3:2)},true);
          if(t.doll<100)act('人形を修理',()=>{t.doll=100;next(t.cleared?0:2)});
          if(!t.cleared)move('悠介に交代','',2);
          v.solution=0;
        }else if(p===2)fight('q20','装甲車',()=>{t.cleared=true;next(t.removed?3:0)},{guard:'突進を避ける',strike:'車輪を止める',warning:'突進'});
        else act('リザルト',()=>{f.disarmed=t.removed&&t.cleared;f.doll=t.doll;done()});
        break;
      }
      case 'minister':{
        life('蘭');
        // The minister stays behind the locked door until the reply.
        pose('guard',650,372,p<2?'swat':'swat^',114);
        pose('F',p===0?206:396,390,p<2?'B':'F',112);
        if(p===0){
          msg('悠介からの連絡「最上階のメイク室に大臣がいます」','蘭','保護 40 / 43');
          move('控室へ向かう');hint('階段を下りる','メイク室は最上階だ。');
        }else if(p===1){
          msg('メイク室の前に見張りがいる。','蘭','保護 40 / 43');
          fight('guard','見張り',()=>next(2),{max:50,guard:'盾で受ける',strike:'体当たり'});
        }else{
          msg('鍵がかかっている。中に大臣がいるはずだ。','蘭','最上階・メイク室');
          act('戸越しに呼ぶ',()=>{f.rescuedMinister=true;done()});
        }break;
      }
      case 'studio':{
        const orders=[
          ['放送室の防音扉を開ける。','非常用電源を使う','扉を引く','モーターが止まっている。非常用電源は一度だけ使える。'],
          ['蘭「用務員さん、まだいます？」　悠介「……います」','スーツを脱ぐ','スーツで進む','倒れた椅子が引っかかって通れない。'],
          ['蘭を操作して、捕まっている悠介のところへ。','椅子の脇を通る','正面へ出る','隊長が正面を塞いでいる。'],
          ['悠介の手首が縛られている。','拘束を外す','電源を探す','先に用務員さんを助けよう。'],
          ['隊長が二台目の機体を動かした。悠介で映像卓を調べる。','背面カメラ','正面カメラ','盾で機体が見えない。もう一台の映像を見よう。'],
          ['蘭「同じ型だ。あれ、こっちに借りよう」','透明化して背面へ','正面から攻撃','打撃は盾で止まった。赤い電源は背中だ。'],
          ['悠介は隊長の背後に回った。','予備電源を外す','盾を引く','盾は内側から固定されている。'],
          ['予備電源を手に入れた。透明化が解けた。','蘭の機体へ運ぶ','映像卓へ戻る','取り付けるのは蘭の機体だ。']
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
        msg(q,p<4?'蘭':'悠介','保護 41 / 43','非常用電源 '+(p?'0':'1'));
        if(p===5||p===6)v.detail='背面カメラ　／　赤い予備電源';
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
        life();v.music='battle';
        pose('P',p?376:249,388,'P',120);
        pose('robot',p===2?548:p>=3?427:155,361,'robot',144);
        pose('swat',705,388,p===4?'swat^':'swat-',156);
        v.scene={shield:p<2,installed:p>0,cellX:p===2?517:p>=3?396:123,carrying:!p};
        if(p===0){
          msg('蘭の機体は停止中。取り外した予備電源を持っている。','悠介','予備電源 × 1','盾　健在');
          act('取り付ける',()=>{f.cell=false;f.installed=true;next(1)},true);
          hint('起動を試す','電力がない。赤いソケットが空だ。');
        }else if(p===1){
          msg('蘭「動いた！　盾は私に任せて！」','蘭','起動完了','盾　健在');
          enemy('swat','占拠犯の隊長',100);
          act('装甲突進',()=>{f.brokenShield=true;next(2)},true);
          act('通常攻撃',()=>hit(25,'盾に阻まれた。隊長の反撃！'));
        }else if(p===2){
          msg('盾が砕けた！　隊長が体勢を崩している。','蘭','盾　破壊');
          enemy('swat','占拠犯の隊長',100);
          act('悠介と挟む',()=>{next(3);t.hp=75;attack('二人で挟み撃ち！')});
        }else if(p===3){
          msg('隊長が機体をこちらへ向けた。','蘭 ＋ 悠介','盾　破壊');
          fight('swat','占拠犯の隊長',()=>next(4),{warning:'突進',guard:'突進を受ける',strike:'蘭と反撃',charge:'正面から攻撃',power:40});
        }else{
          msg('隊長の機体が止まった。突入班が到着する。','隊長　撃破','保護 43 / 43');
          act('二人で脱出',()=>{f.saved=43;f.captain=true;done()});
        }
        break;
      }
      case 'sentries':{
        life();
        pose('soldier',620,386,p?'ninja^':'ninja',114);
        pose('soldier2',793,354,'ninja-',111);
        msg('結が門を閉じた。山道へ抜ける足軽を止める。','番所','残り '+(2-p)+' 人');
        fight(p?'soldier2':'soldier','足軽',()=>p?done():next(1),{max:50,guard:'道を塞ぐ',strike:'雪と挟む'});
        break;
      }
      case 'shadow':{
        life();
        const m=t.lights||0;
        if(p===0){
          msg('灯りと反対側に影が伸びる。鍵穴に悠介の影を重ねよう。',
            '左穴　'+(m&1?'白':'黒'),'右穴　'+(m&2?'白':'黒'));
          v.scene={keys:m};
          for(const [s,bit] of [['左の灯り',2],['右の灯り',1]])if(!(m&bit))act(s,()=>{
            t.lights=m|bit;t.shadow=bit;
            if(t.lights===3)next(1,'襖が開いた。十兵衛「一人で二人斬れる。試してみようか」');
          },!(m&bit));
          pose('shade',t.shadow===2?411:176,366,'shade');
        }else{
          msg('影に刺さった刀を外さなければ動けない。','十兵衛',p===1?'影に刀':'影から解放');
          if(p===1){
            v.detail='影に刀が刺さった！　狙えるのは十兵衛と影の刀。';
            enemy('sam','柳生十兵衛',100);
            act('行灯を消す',()=>{f.shadow='lamp';next(2,'刀が影から抜けた！');t.ready=true},true);
            act('影の刀を壊す',()=>{f.shadow='blade';next(2,'刀を砕いた！');t.ready=true});
            act('本体を打つ',()=>hit(34,'影を縫い止められて動けない！'));
          }else{
            if(f.shadow==='lamp')pose('lamp',-150,400);
            pose('blade',-150,400);
            fight('sam','柳生十兵衛',done,{strike:'構え直しを突く',guard:'刀を払う',warning:'斬り返し'});
          }
        }break;
      }
      case 'island':{
        life();t.shore??=[100,100];const hp=t.shore;
        const side=t.side??0,bridges=t.bridges||0;
        const swords=['小刀','大刀'],keys=['sam','sam_2'];
        const names=['左岸','右岸'];
        const center=p>=3;
        const joined=p>=4;
        const x=[joined?646:center?536:167,joined?712:center?789:805];
        // Leave a cleared shore empty while the other duel is in progress.
        for(let i=0;i<2;i++){
          const waiting=!center&&hp[i]===50;
          pose(keys[i],waiting?424+i*114:x[i],waiting?268:i?385:347,
            hp[i]?(i?'sam-':'sam'):'sam^',waiting?88:135);
        }
        pose('P',center?353:p?side?574:348:440,392,side||center?'P':'P-',110);
        pose('B',center?213:469,343,'B',110);
        v.scene={bridges,joined};
        msg([bridges===3?'二枚の橋板がつながった。':'どちらの岸から攻める？','武蔵が刀を構えた。','武蔵が中央へ引いた。桟橋の先に橋板がある。','片方を倒すともう片方が分裂する。','二人が向かい合った。今なら同時に倒せる！','二本の刀が地面に落ちた。'][p],
          '左・小刀 '+hp[0],'橋板 '+((bridges&1)+(bridges>>1))+' / 2','右・大刀 '+hp[1]);
        if(p===0){
          for(let i=0;i<2;i++)if(!(bridges&1<<i))
            act(names[i]+'へ',()=>{t.side=i;next(1);t.hp=hp[i];(t.order??=[]).push(i)});
          if(bridges===3)move('決闘場へ','',3);
        }else if(p===1){
          fight(keys[side],swords[side]+'の武蔵',()=>{hp[side]=50;next(2)},{
            floor:50,guard:side?'大刀を受け流す':'小刀を見切る',strike:'反撃',damage:30,
            power:25,warning:side?'大上段':'二連突き'
          });
          v.afterAction=()=>{if(t.phase===1)hp[side]=t.hp??100};
        }else if(p===2){
          act(names[side]+'の橋板を下ろす',()=>{
            t.bridges=bridges|1<<side;
            next(0,t.bridges===3?'二枚の橋板がつながった。':names[side]+'の橋板が下りた。');
          });
        }else if(p===3){
          act('巻上機を回す',()=>next(4,'二人が向かい合った。武蔵「わしはこんなに、やりにくいか」'),true);
          for(const i of [0,1])act(swords[i]+'だけを倒す',()=>{
            t.split=(t.split||0)+1;hp[0]=hp[1]=50;hit(23,'残った武蔵が分裂！　二人に戻った。');
          });
        }else if(p===4){
          act('二人同時に斬る',()=>{hp[0]=hp[1]=0;next(5);attack('二人の武蔵を同時に倒した！')},true);
          act('巻上機を戻す',()=>next(3));
        }else act('勝利を確認',()=>{f.island={order:t.order,bridges,split:t.split||0,hp:[...hp]};done()});
        break;
      }
      case 'spear':{
        life();
        const m=t.bells||0;
        if(!p){
          msg('槍は同じ紋の出口に出る。鐘を移して稽古槍で試そう。','左の鐘　'+(m&1?'鳴':'静'),'右の鐘　'+(m&2?'鳴':'静'));
          if(m!==3){
            for(const [i,mark] of ['月','星','松','鶴'].entries())act(mark+'の穴',()=>{t.hole=i;next(1)},!(m&1)?i===0:i===1);
            v.detail='入口の紋　月・星　　出口の紋　松・月・鶴・星';
          }
        }else if(p===1){
          msg('選んだ紋に鐘を移した。','移動先　'+'月星松鶴'[t.hole]);
          act('稽古槍を入れる',()=>{
            if(t.hole<2)t.bells=m|1<<t.hole;
            next(t.bells===3?2:0,t.bells===3?'二つの鐘が鳴った。胤舜「この堂で、まだ一度も背を取られたことがない」':t.bells!==m&&t.hole<2?'鐘が鳴った！':'もう一つの紋を確認しよう。');
          });
          move('鐘を動かす','',0);v.solution=0;
        }else{
          msg('胤舜「この堂で、まだ一度も背を取られたことがない」','回転壁',p===2?'正面':'背後');
          if(p===2){
            enemy('monk','宝蔵院胤舜',100);v.detail='胤舜が槍を穴に差し込む！';
            act('回転壁を回す',()=>{next(3,'自分の槍が背後から出た！');t.ready=true},true);
            act('正面を守る',()=>hit(34,'穂先が背中に回った！'));
          }else{
            pose('hole_2',868,307,'hole',78);
            fight('monk','宝蔵院胤舜',()=>{f.bells=m;done()},{guard:'回転壁を回す',strike:'背後から打つ',warning:'穴へ槍を突く'});
          }
        }break;
      }
      case 'castle':{
        life();
        const terrain=['三の丸','二の丸','天守前','斉射停止','城投げ','城門前','勝利'];
        const labels=['櫓','砲台','鉄砲隊','信長','天守','信長','北　制圧'];
        const left=t.left??3;
        v.scene={castle:p,left};
        v.place='北・安土城　'+terrain[p];
        pose('king',p<2?1100:p>=5?740:677,385,p===6?'king^':'king',167);
        pose('drum',p>=5?-140:389,394,'drum',82);
        msg(['階段が届かない。太鼓で櫓を動かそう。','堀の向こうの砲台が道を塞いでいる。','信長「よい体じゃ。もう鉄砲を運ばせるに及ばん」','斉射が止まった。信長が構える！','信長「天守を団地に投げる！」','天守が本丸に落ち、太鼓が壊れた。信長が城門に降りてくる！','城門前で信長を倒した。北の足軽が消えていく。'][p],
          terrain[p],labels[p],p===4?'落下まで '+left+' 手':p>4?'太鼓　破壊':'太鼓　使用可');
        if(p<2){
          act(labels[p]+'を空き地へ',()=>next(p+1,p===0?'櫓の屋根が橋になった。二の丸の砲台を移そう。':''),true);
          hint(labels[p]+'を堀へ','高さが足りない。空き地なら橋が架かる。');
        }else if(p===2){
          v.detail='鉄砲隊の斉射！　太鼓で鉄砲隊をどこに戻す？';
          act('堀',()=>next(3),true);
          act('空き地',()=>hit(35,'斉射を受けた！'));
          act('信長を狙う',()=>hit(35,'鉄砲隊の援護で近づけない！'));
        }else if(p===3){
          fight('king','織田信長',()=>{
            t.beforeThrow=t.life;t.left=3;t.hp=50;next(4);
          },{floor:50,power:25,guard:'刀を受ける',strike:'雪と斬り込む',warning:'袈裟斬り'});
        }else if(p===4){
          enemy('king','織田信長',50);v.detail='落とし先　団地　／　太鼓で行き先を変えられる';
          act('無人の本丸へ',()=>{f.castle=true;next(5)},true);
          for(const label of ['団地に残す','信長を攻撃'])act(label,()=>{
            t.left--;
            if(t.left===0){
              t.retries=(t.retries||0)+1;t.life=t.beforeThrow;t.left=3;
              t.note='間に合わなかった。落下予告から再開。';
            }else t.note='天守が団地へ迫る。残り '+t.left+' 手！';
          });
        }else if(p===5){
          fight('king','織田信長',()=>next(6),{power:25,guard:'抜刀を受ける',strike:'城門で反撃',charge:'正面から攻撃',warning:'居合斬り'});
        }else act('番所へ戻る',()=>{f.nobunaga={hp:0,retries:t.retries||0};done()});
        break;
      }
      default:throw Error('Unknown encounter '+name);
    }
  }
  function draw(c,v){
    c.save();c.textBaseline='middle';c.textAlign='center';
    const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
    const text=(x,y,str,size=16,color='#fff4ca')=>{c.fillStyle=color;c.font='bold '+size+'px sans-serif';c.fillText(str,x,y)};
    const line=(x,y,X,Y,color,w)=>{c.beginPath();c.strokeStyle=color;c.lineWidth=w;c.moveTo(x,y);c.lineTo(X,Y);c.stroke()};
    const bar=(x,[name,hp,max],color)=>{
      box(x,403,300,47,'#111627ee');box(x+8,437,284,7,'#51455b');box(x+8,437,284*hp/max,7,color);
      text(x+87,422,name,16,color);text(x+223,422,'HP '+hp+' / '+max,15);
    };
    const s=v.scene||{};
    if(s.grip){
      const x=s.grip,y=331;
      // Pixel claws close over the restrained ally without hiding their face.
      for(const [dy,color] of [[6,'#241923'],[0,'#4f4033'],[-4,'#92926c']]){
        line(s.left?742:567,307+dy,x+57,343+dy,color,20);
        line(x+59,343+dy,x+20,y+dy,color,29);
      }
      box(x-30,y-13,62,41,'#291c20');box(x-26,y-9,54,33,'#7d8159');
      for(let i=0;i<4;i++){
        const dx=x-29+i*15,dy=y-12+Math.abs(1-i)*3;
        box(dx,dy,16,30,'#372a2c');box(dx+3,dy+3,11,22,'#adb07c');
        box(dx+3,dy+20,8,6,'#ebe1bd');box(dx+5,dy+26,4,4,'#b64c4a');
      }
    }
    if(s.negative){
      const right=s.negative===2?[438,629,638,664,807][s.width]:797;
      box(0,160,s.crop?495:130,275,'#07081de8');box(right,160,960-right,275,'#07081df9');
      c.strokeStyle='#f7e9ce';c.lineWidth=3;c.strokeRect(130,172,right-130,247);
      if(s.negative===2&&s.width)text(622,285,'★',15);
      if(s.negative===2&&s.width===4)text(739,204,'開いた鉄扉');
      if(!s.crop)text(288,201,s.negative===1?'片手は扉':'両手は巡査の胸');
    }
    if(s.breaker!=null){
      box(534,189,232,149,'#363d51');box(543,198,213,131,'#141c2c');
      text(650,223,'放送車　遮断器');line(613,263,686,263,'#505877',13);
      box(s.breaker?601:668,244,29,39,s.breaker?'#ff917c':'#83efd5');
      if(s.breaker===2){c.strokeStyle='#ffdd75';c.beginPath();c.arc(615,263,27,0,Math.PI*2);c.stroke()}
      text(650,308,s.breaker===2?'本線なし・予備切れ':s.breaker?'本線なし':'給電中');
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
      box(441,360,78,12,'#3b4566');text(484,183,s.beam?'照準　人形':'回収対象を検知');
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
    if(s.bridges!=null){
      for(let side=0;side<2;side++){
        const x=side?590:247;
        box(x,183,134,34,'#162635cc');
        if(s.bridges&1<<side)for(let n=0;n<8;n++)box(x+3+n*16,185,14,29,'#c5925a');
        else text(x+67,201,'橋板を上げた状態',13);
      }
      if(s.joined)line(614,218,769,218,'#ffe480',4);
    }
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
        text(238,260,'本丸　無人');text(691,260,'団地',17,p===4?'#ff928c':'#8ee9ca');
        c.beginPath();c.fillStyle='#170e1dc9';c.ellipse(x,234,66,11,0,0,2*Math.PI);c.fill();
        tower(x,231-(p===4?10*s.left:0));
      }
    }
    if(v.vitals)bar(16,v.vitals,'#8cecd2');
    if(v.opponent)bar(644,v.opponent,'#ff99a3');
    c.restore();
  }
  return {play,draw};
})();
