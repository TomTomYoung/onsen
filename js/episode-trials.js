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
        if(frame<3)act('一コマ送る',()=>{t.frame=frame+1},frame===1);
        if(frame>1)act('戻す',()=>{t.frame=frame-1},frame===3);
        if(frame===2&&w<4)act('枠を広げる',()=>{t.width=w+1},true);
        act('紫乃に見せる',()=>{
          if(open){f.proof=true;done();return}
          t.note='紫乃「'+(frame===1?'ここまでは覚えてる':frame===3?'この前の写真、もう一度見ていい？':replies[w])+'」';
        },open);
        break;
      }
      case 'breaker':{
        pose('H',444,373,'H+');v.scene={breaker:p};
        msg(['夏帆が自分の輪を外した。時報の前に、どの状態を残す？','黒い電源線が暗くなった。夏帆の輪は手元にある。','時報。赤いマイク線が抜けた。夏帆が階段の下に戻った。'][p],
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
      case 'carriers':{
        life();
        pose('robot',p?-220:550,372,'robot-',122);pose('robot_2',745,353,'robot-',126);
        pose('F',319,333,'F',105);
        msg(p?'二台目が紬に向いた！':'先頭の一台が腕を振り上げた。','運搬機　'+(2-p)+' 台','悠介　打撃','紬　捕獲');
        fight(p?'robot_2':'robot','運搬機',()=>p?done():next(1),{guard:p?'捕獲アームを払う':'打撃を受ける',strike:'駆動部を壊す',warning:p?'捕獲':'打撃',max:50});
        break;
      }
      case 'target':{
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
        if(p<2)pose('gov',-300,340);
        pose('guard',650,372,p<2?'swat':'swat^',114);
        pose('F',p===0?206:396,390,p<2?'B':'F',112);
        if(p===0){
          msg('悠介からの連絡「最上階のメイク室に大臣がいます」','蘭','保護 40 / 43');
          move('控室へ向かう');hint('階段を下りる','メイク室は最上階だ。');
        }else if(p===1){
          msg('メイク室の前に見張りがいる。','蘭','保護 40 / 43');
          fight('guard','見張り',()=>next(2),{max:50,guard:'盾で受ける',strike:'体当たり'});
        }else{
          pose('gov',584,336,'gov',102);
          msg('鍵がかかっている。中に大臣がいるはずだ。','蘭','メイク室');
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
    if(s.negative){
      const right=s.negative===2?[438,629,638,664,807][s.width]:797;
      box(0,160,130,275,'#07081de8');box(right,160,960-right,275,'#07081df9');
      c.strokeStyle='#f7e9ce';c.lineWidth=3;c.strokeRect(130,172,right-130,247);
      if(s.negative===2&&s.width)text(622,285,'★',15);
      if(s.negative===2&&s.width===4)text(739,204,'開いた鉄扉');
      text(288,201,s.negative===1?'片手は扉':'両手は巡査の胸');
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
