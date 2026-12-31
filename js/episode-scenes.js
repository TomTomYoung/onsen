'use strict';
// Script beats and conditional lines are compiled once. Branch decisions are
// evaluated by the player, never baked into the cached chapter.
const EpisodeScenes=(()=>{
  const task=(name,extra={})=>({task:name,...extra});
  const choose=(body,...options)=>({body,options});
  function amend(id,source){
    const s=structuredClone(source),a=s.script;
    const replace=(from,n,...lines)=>{a.splice(from,n,...lines)};
    const at=term=>{
      const i=a.findIndex(line=>(Array.isArray(line)?line[1]:line)?.startsWith?.(term));
      if(i<0)throw Error('Missing script anchor '+id+' '+term);
      return i;
    };
    const branch=(key,yes,no)=>[
      {to:key+'Yes',when:key},...no,{to:key+'End'},{label:key+'Yes'},...yes,{label:key+'End'}
    ];
    const manual=name=>{s.game=name;delete s.puzzle};
    const trial=(name)=>{manual('trial');s.trial=name};
    const change=(...move)=>({move,ms:560,focus:'wide',sound:'wood'});
    switch(id){
      case '3.1':{
        const i=at('私、１号棟'),intro=a[i];
        replace(i,1,...branch('known',[['直美',intro[1].replace('私、１号棟の堤です。','用務員さん、ありがとうございます。')]],[intro]));
        break;
      }
      case '4.6':
        replace(4,2,choose('お母さんがまだ中にいる。',['戸を押さえる']),
          change(['lil',483,348,'lil-'],['hand',474,291,'ret',35]),
          choose('片手で戸を支えたまま、もう一方の手を上げる。',['巡査を呼ぶ']));
        replace(at('巡査が紫乃')+1,0,change(['hand',null],['cop',570,369],['lil',513,333]));break;
      case '4.10':
        replace(0,1,null,'額の隅から印画紙を抜いた。');a.splice(a.lastIndexOf(null),1);
        replace(at('「袖口を比べる'),1,choose('紫乃の手帳と印画紙の切れ端。',['袖口を比べる']),change(['card',365,259],['card_2',585,259]));
        s.actors+=' card,-200,259,144,69~切れ端　★ card,-380,259,144,69~母の袖　★';
        break;
      case '4.13':
        s.actors=s.actors.replace('H?','H');
        replace(at('透明になる'),2,choose('小窓のカメラが扉の前を映している。',['透明になる']),change(['H',408,377,'H?']));
        replace(at('カメラに布'),1,choose('カメラの死角に入った。',['布をかける']),
          change(['pin',null],['H',612,347,'H']),choose('白い枠は出ていない。',['後部扉を開ける']));break;
      case '4.15':manual('seats');break;
      case '4.17':
        delete s.puzzle;s.cue=['紫乃に見せる','一コマ目。片手は扉、もう片方は巡査に向いている。'];break;
      case '4.18':
        replace(0,6,null,'少女の両手は巡査の胸にある。その右に、母が自分の足で立っている。鉄扉は開いたままだ。',a[4]);
        s.actors='passage,551,377 W-,635,357,123 cop,292,355,118 lil-,248,354,85';trial('negative');break;
      case '4.19':
        a.pop();a.unshift(null);s.cue=['一コマ送る','少女の両手と、開いた鉄扉を確かめた。'];break;
      case '4.21':
        replace(3,1,choose('悠介が紫乃の顔を正面から見る。',['紫乃に変装する']),change(['F',315,395,'F']));
        a.splice(a.indexOf(null),1);
        replace(at('両方の鏡'),1,null);s.cue=['二人で正面を向く','両方の鏡が「撮影できます」に変わった。'];break;
      case '4.26':
        s.actors=s.actors.replace('H?','H');
        replace(at('「手錠を掛ける'),1,choose('紫乃が大庭の正面に回り込んだ。',['手錠を掛ける']));
        replace(at('支えたまま姿'),1,choose('電子音がもう一度鳴った。',['支えたまま姿を戻す']),change(['H',381,373,'H']));
        replace(at('透明になる'),1,choose('紫乃のすぐ隣で。',['透明になる']),change(['H',379,395,'H?']));
        s.cue=['鉄扉を支える','大庭の右手が背中に隠れた。'];break;
      case '6.6':replace(2,1,'扉を守りきり、吉乃が悠太を連れ出した。');manual('bus');break;
      case '6.7':
        replace(0,5,...branch('withoutShiro',[
          'バスの後ろへ回って窓の下にしゃがむ。',choose('狩野が座席を離れた。',['下から窓をたたく']),
          '外をのぞく狩野の後ろで吉乃が悠太を引き離した。立ち上がり、非常口を開ける。'
        ],[a[0],choose('姿を消して狩野を非常口へ誘う',['窓をたたく']),a[2],a[3]]),null);s.cue=null;
        a.unshift(...branch('broken',['前扉が割れた！　吉乃は車内にいる。非常口へ回ろう。'],[]));break;
      case '7.3':
        replace(7,2);replace(4,0,null);delete s.puzzle;s.cue=['時報まで見る','放送車の予備電源が減っていく。'];break;
      case '7.4':
        replace(at('夏帆が自分の輪'),a.length,null,'夏帆は階段の下で手帳を開いた。');
        s.actors=s.actors.split(' note,')[0];trial('breaker');break;
      case '7.5':
        replace(at('恭平の傷'),1);replace(at('側扉を調べる'),1,choose('中継車の前に着いた。',['側扉を調べる']));trial('rewind');
        replace(1,1,choose('夏帆にどう伝える？',['噴水の裏にいます',null,'fountain'],['旅行のお金の話からします']),
          ...branch('fountain',['二人で噴水の裏へ走りながら、悠介が話す。'],['階段の下で足を止め、夏帆に向き直る。']),
          ['悠介','二度目の身代金で、三人で海に行ったって。ご主人が無線でそう言いました'],
          ['夏帆','私、それを聞いて、どうしたんですか']);
        break;
      case '7.6':replace(at('夏帆が「録音'),1,choose('渉の声が途切れた。',['録音を保存する',null,'voiceSaved']));break;
      case '8.6':replace(2,3,null);break;
      case '8.8':
        replace(0,4,null,...branch('hall',[
          '誠一が追ってくる。萩乃が千夏と奥の部屋に入った。',
          choose('誠一が扉に手を掛けた。',['廊下で引き止める']),
          ['悠介','あのあざ、どうしたんですか。どうしてあんなに、あなたを怖がってるんですか'],
          ['萩乃','千夏ちゃんに聞いたわ。「お父さんにたたかれた」って']
        ],[
          '萩乃が廊下で誠一を止めた。千夏と奥の部屋に入り、扉を閉める。',
          choose('千夏が袖を握っている。',['隣に座る']),['千夏','お父さんにたたかれた']
        ]));
        s.cue=null;s.loc='ひなた湯　待合と奥の部屋';break;
      case '9.2':replace(a.indexOf(null),0,task('army'));break;
      case '9.11':
        replace(2,3,null,change(['statue',null],['gov',682,398,'gov^']));trial('bust');break;
      case '10.5':
        replace(0,5,'廊下の先で何かが光った。',null,'搬送用エレベーターの脇に笑美が座り込んでいる。');
        manual('search');break;
      case '11.3':
        replace(at('ここで止めたら')+1,0,['光','最初に二人でつないだんです。切ったら、お母さんがもう一度いいって言うまでは、父にもつなげません'],'光が祭りの進行表を開く。');break;
      case '11.8':
        replace(2,1,['環','昔はね、あんた、私の部屋の鍵、開ける方だったのよ'],'環が車輪を回して均と光の間に入った。巨大な撞木が揺れ始める。');break;
      case '11.9':
        replace(0,1,'均が集めた福を自分に注ぎ込んでいる。鐘が鳴れば一万人が一斉に祈り始める。');
        a.push(change(['p6',null],['god',721,388,'god^']),'貯蔵槽の福が一斉に環に戻った。均が小槌を拾おうとして袖を踏む。',
          '環が車輪に引っかかった裾を右足で払った。飛んだ靴が均の額に命中。天井から金ぴかの「開運」の額が落ちてきた。',
          '環が口を押さえた。肩が震えている。',['環','……やだ。あの晩もね、こんなふうに笑っちゃったのよ']);
        trial('fortune');break;
      case '13.2':replace(at('前奏で')+1,0,['藍','ここから先、まだ書いてない']);break;
      case '14.6':replace(at('悠介が注文'),3,'老人は飴の前、斉は包装台へ。菓子職人が仕込みに入った。',null,'姉が厨房を離れられるようになる。');manual('orders');break;
      case '15.5':replace(2,a.indexOf(null)-2,'モニターの中で蘭が合図した。');manual('broadcast');break;
      case '15.6':
        replace(0,a.length,a[0],task('trial',{trial:'minister',music:'battle'}),
          ['蘭','ひなた湯の用務員さんから頼まれました'],a[3],a[4],a[5],
          choose('メイク室の扉が開いた。',['大臣を階段へ送る']),change(['gov',722,390]),{record:'ministerSafe'},a[7],a[8],
          ['榊','大臣を確保した。君も降りろ。残りはうちの突入班が引き継ぐ'],
          ['蘭','榊さん、最初に数えた四十三人、私を入れてだよね'],['榊','そうだ'],
          ['蘭','私が今そっち行ったら、ひとり上に残るよ'],null,'補助モーターが止まり、歩行速度が下がる。');
        s.actors='F,218,396 gov,1050,391,106 nurse,849,398,101';
        s.cue=['放送室へ戻る','保護 41 / 43　非常用電源は、あと一回。'];break;
      case '15.7':
        replace(0,a.length,a[0],a[1],null);
        s.actors='F,161,354 H-,770,396 robot,1060,384,155 tv,-160,374,90,59';trial('studio');break;
      case '15.8':
        replace(0,a.length,null,'蘭と悠介が非常階段を下りる。');trial('captain');break;
      case '17.5':
        replace(at('健がもう'),0,choose('健と同じ姿になる。',['変装']),change(['H',308,385,'thief-']));
        a.push('牛込が悠介に予告状を渡した。',['牛込','これを見せろ。連中、飛びついてくるぞ。……わしなら飛びつく']);
        s.route=['千景に合図を送った。',['正面の大階段',6],['二階の貴賓席',7,'balcony']];break;
      case '17.6':
        replace(0,a.length,a[2],choose('客席が階段を見上げている。',['予告状を掲げる']),a[4],a[5],null,
          choose('番犬が二頭とも倒れた。',['透明化']),change(['thief',522,340,'H?']),['伯爵','宝石を狙って来たか。なら先に、奥方を頂こう']);
        trial('dogs');s.route=8;break;
      case '17.7':
        replace(0,a.length,choose('二階から階段が見える。',['白い手袋を小窓から出す']),
          '廊下に一頭だけ飛び込んだ。階段の扉が閉まった。',null,choose('展示台にはあと一頭。健に任せて戻ろう。',['透明化']),
          change(['thief',605,328,'H?']),a[4]);
        s.actors=s.actors.replace('thief?','thief');trial('corridor');break;
      case '17.10':replace(0,1,['千景','みんな、舞台の上にいれば元に戻れるから！']);manual('stage');break;
      case '17.11':
        replace(at('九時の鐘'),0,...branch('balcony',[
          choose('鉄の番犬が一頭、展示台の前に残っている。',['健がおとりになる']),change(['dog',445,348,'dog-',111]),
          choose('健の手袋に飛びついた！',['牛込が取り押さえる']),change(['dog',530,401,'dog^']),{record:'lastDog'}
        ],[]));break;
      case '17.12':
        replace(4,a.length-4,null,'伯爵が後ずさる。護衛の鉄獅子が飛び出した。');
        s.actors=s.actors.split(' ret,')[0].replace('shade,574','shade,-220').replaceAll('gov?','gov');trial('count');break;
      case '17.13':replace(2,a.length-2,'健が青い石を握り締める。');trial('lion');break;
      case '17.14':
        replace(18,0,choose('助手の白い手袋をはめた。',['握手する']),change(['H',378,365]));
        replace(8,3,null,a[9]);s.cue=['終演にはめ込む','青い石を取り戻した。舞台から三度の拍手が聞こえる。'];
        replace(4,1,choose('牛込と健の手錠に鍵を差し込んだ。',['二人を離す']),'牛込が手錠を持って伯爵を追う。健が劇場を支えた。');break;
      case '17.15':
        s.actors='H,392,398 cop,480,354,104 ins,668,362,104 thief,856,366 path,426,304,265,316';
        replace(11,5,choose('右舷の警察艇には健。左舷の赤い救命艇は空だ。',['シルクに変装']),change(['H',198,398,'thief-']),
          null,change(['cop',313,357]),a[14]);
        replace(at('悠介の変装'),0,change(['H',198,398,'H'],['thief',1030,361]));
        s.cue=['白い手袋を振る','左舷の救命艇から警官の目を引こう。'];break;
      case '18.13':
        replace(0,a.length,null,['悠介','波多野航平さん'],['十二歳の航平','……はい'],'泉が二枚の札を折る。',
          ...branch('father',[
            '運転席だけに明かりが残った。',choose('最後の一人。',['運転席の洋を呼ぶ']),
            ['悠介','波多野洋さん'],'返事をした洋が運転席を立つ。今度は三人で階段を上がる。'
          ],['最後の席が空いた。泉と航平が階段を上がる。地上で洋が二人を待っていた。']));break;
      case '19.2':
        replace(at('悠介が左右'),4,task('seatsLive'),'二人が出口へ走った。',null,'栞が膝をつき、変身が解ける。');break;
      case '19.3':
        replace(at('母の大庭'),2,...branch('known',[['律子','うちの娘、お世話になっちゃって']],[['律子','母の大庭律子です']]),
          ['律子','……この子、ひとりで帰ろうとしてました？'],{record:'metRitsuko'});break;
      case '19.6':s.actors=s.actors.replace(/ photo,[^ ]+/,'').replace('gh*','gh');trial('photo');break;
      case '19.7':
        replace(3,5,null,'穴を閉じた途端、マイクに「地下ライブハウス」と表示された。',choose('栞は座席から立てない。',['悠介が通知を見る']));trial('conductor');break;
      case '20.1':replace(3,0,choose('仕切り越しに、創へ合図を送る。',['三回引く']));replace(at('落としたの'),0,task('ring'));break;
      case '20.2':replace(1,1,'機械の手が空になっている。');break;
      case '20.3':
        replace(5,6,choose('東から運搬機が迫る。客と創を逃がそう。',['西の非常口を開ける']),a[6],change(['J',null],['robot_3',null]),null,'係員が避難側から防火扉を閉めた。',a[9]);trial('carriers');break;
      case '20.6':
        replace(at('「三回引き返す'),2,null,'人形が仕切りを回って悠介の前に来た。');
        s.cue=['三回引き返す','手元の輪が三回光った。朝、創が教えてくれた合図だ。'];break;
      case '20.8':
        replace(4,6,null,a[5],a[6],a[7]);trial('target');break;
      case '20.9':replace(0,a.length,null);trial('armor');break;
      case '20.10':
        replace(1,5,choose('昇降台に運搬機が戻った。',['悠介を乗せる']),change(['H',638,274]),
          choose('人形を操作して昇降台を下ろそう。',['下降ボタンを押す']),change(['robot',543,350],['H',518,258]),
          choose('鉄蓋はロックされている。',['機械の手の印を押さえる']),change(['orb',488,303,'orb!']),
          null,change(['cord',null],['cord_2',null],['orb',null]),a[3],a[4]);
        s.cue=['赤いプラグを抜く','鉄蓋が開いた。操作が悠介に戻る。'];break;
      case '22.3':manual('letters');break;
      case '24.13':
        replace(a.indexOf(null),2,task('gates'),['元','退け！'],'最後の兵がリサの前を離れた。',null);break;
      case '25.7':a.push({record:'privacy'});break;
      case '25.9':replace(2,a.length);manual('camera');break;
      case '25.11':a.push({record:'oneReel'});break;
      case '25.13':a.push({record:'allReels'});break;
      case '26.11':
        replace(0,a.length,...branch('paths',['開けた近道を使い、番所へ戻った。'],a.slice(0,5)),null);
        replace(at('山道に向かう')+1,0,'結が門を閉じた。',task('trial',{trial:'sentries',music:'battle'}),'奥から次の部隊が出てくる。');
        replace(at('番所の柵を'),1,choose('後続が山道へ向かっている。',['番所の柵を下ろす']));
        manual('forts');break;
      case '26.12':
        replace(0,a.length,'影廊下の先に二つの黒い鍵穴がある。',null,'東の足軽が消えた。');trial('shadow');break;
      case '26.13':
        replace(3,a.length-3,null,'西の敵が消える。');s.actors=s.actors.split(' path,')[0];trial('island');break;
      case '26.14':
        replace(4,a.length-4,null,'槍が床に落ちた。南の足軽が消える。');trial('spear');break;
      case '26.15':
        replace(2,a.length-2,null);s.actors=s.actors.split(' panel,')[0];trial('castle');break;
      case '27.8':
        replace(0,a.length,'梢と耕がリングの中央で向き合う。','耕が打撃を返す構えを取る。',null);
        manual('ringMatch');break;
      case '27.9':a.push('百人抜き阻止・降参勝ち');break;
      case '28.3':
        replace(9,6,null,choose('澄子が振り返った。今は俵までしか映っていない。',['画面を引く']),
          change(['stroller',736,343],['ret',null]),choose('俵の外の畳まで映った。',['再生する']),
          change(['stroller',644,342],['F',601,329,'F-']),a[11],choose('澄子が一歩、俵を出た。',['ここで止める']),
          {focus:'stroller',zoom:1.7,ms:590,move:[['ret',624,330,'ret',42]]},a[12],a[13]);
        s.actors=s.actors.split(' stroller,')[0];break;
      case '28.5':
        replace(12,3,null);delete s.route;manual('slope');break;
      case '28.12':
        replace(at('息子の名'),3,null);delete s.route;manual('sumo');break;
      case '29.5':
        s.route=6;break;
      case '29.6':
        s.title='焼き枠・一枚ずつ';s.loc='暗室　焼き枠';s.actors='reel,480,272,1,1';replace(1,2,null);delete s.route;manual('prints');break;
      case '29.8':
        s.title='五十一枚目から・狭い枠';replace(0,a.length,{record:'narrow51'},null);manual('prints');break;
      case '29.11':a.unshift({record:'uncover'});break;
      case '29.13':
        s.actors='reel,480,272,1,0';
        replace(0,a.length,null,...branch('later',[],[['母','最後の一枚だけ、私にやらせて。'],'残り一秒。母が両手で印画紙を受け取った。']));
        manual('wide');break;
      case '29.14':replace(a.indexOf(null)+1,0,{record:'lastPrint'});break;
      case '30.6':replace(0,1,'猪が背後へ回り込んだ。');break;
    }
    // Keep triggers next to the action so entry, choice and outcome use the same checkpoint.
    const input=(prompt,label,flag)=>choose(prompt,[label,null,flag]);
    const challenge=trial=>task('trial',{trial,music:'battle'});
    switch(id){
      case '3.3':a.push({record:'tableTennis'});break;
      case '3.4':
        replace(10,0,input('注文がたまった。まずどこへ？','理髪店へ届ける'),input('次の包みを取った。','詰所へ届ける'));
        a.push({record:'diner'});break;
      case '3.5':
        replace(10,2,null,a[10],{record:'matsu'});break;
      case '3.6':a.push({record:'brothers'});break;
      case '3.9':
        replace(at('会長の横に'),4,input('倒れている男にまだ息がある。','引き離す'),
          '登が男を抱え上げた。同行　負傷者一人',null,input('二人が続いた。','戸を閉める'),challenge('rearGuard'),'救急隊に三人を引き渡した。');
        s.cue=['牢を開ける','反対の牢から二人が呼んでいる。'];break;
      case '3.11':replace(at('「お前も食うか'),1,['会長','お前も食うか？']);break;
      case '3.23':trial('chairman');break;
      case '3.24':replace(4,0,input('松が門の向こうで待っている。','悠介を門の外へ'),change(['H',-110,378]));break;
      case '4.6':a.push('母親は室内で死亡。七人のうち生還したのは少女一人。犯人は逃走。');break;
      case '4.12':s.cue[1]='片側だけ二重の跡と搬入表を比べる';break;
      case '4.20':
        s.cue=['もう一度、拳を上げてみる','くしゃみの印と、拳を上げる時刻を比べる。'];
        delete s.route;a.push(task('trial',{trial:'screen'}));break;
      case '4.22':
        replace(0,1,'薄い仕切りを外した。',input('隣のボックスが空いた。','二人で片方に入る'));
        s.cue=['身を伏せて紫乃を撮る','紫乃だけが鏡に映っている。'];break;
      case '6.4':
        a[at('押忍！')][0]='体育の先生';
        a[at('何台集めます')][0]='体育の先生';
        replace(a.indexOf(null),0,input('吉乃がヘルメットの顎紐を確かめた。','門を開ける'));break;
      case '11.5':a[at('車が通り過ぎて')]='軽トラが通り過ぎるまで、ここで待つ。';break;
      case '7.1':s.cue=['手を出す','時空警察の手錠を二人で分ける'];break;
      case '7.2':a[at('噴水の裏。')][0]='作業員';break;
      case '7.3':replace(a.indexOf(null),0,'予備電源・次の時報まで。時報の直後に本線から再充電。');break;
      case '8.2':a.unshift(['千代','ここから下りられたの。あの子がいなくなった頃はね']);break;
      case '8.6':s.route[3][0]='お父さんに引き渡す';break;
      case '9.2':replace(2,0,input('サルがクマの左手を握るたびに、兵隊が動く。','サルの手を離す'),'号令が止まり、遊戯室への道が開いた。');break;
      case '9.3':a.push(input('杏がクマの左手を差し出した。','クマの手をにぎる'),['課長','伊東さん、さっきの件……予定どおりお休みください。折り返しは結構です']);break;
      case '9.4':s.cue=['クマの手をにぎる','左手に録音された伝言の続きを聞く。'];break;
      case '9.6':replace(2,2,null,'本日九時受付　園児五名・七泊。課長　正午。',a[2]);break;
      case '9.7':
        replace(0,a.length,input('万々歳製薬・受付','予約票を出す'),'玄関が閉まり、警備ロボが現れた。',a[0],
          input('味方欄に五人の名前が並んだ。','おやつ防衛軍'),['杏','せーの！'],null,'巨大な玩具が警備ロボを押しのけた。');
        s.cue=['投げる','杏、陸、源の順に行動欄が光った。'];break;
      case '9.10':trial('employees');break;
      case '10.3':replace(0,1,challenge('guardhouse'),'警備員を退けて居住棟に入った。');break;
      case '11.8':replace(3,1,input('均が光に手を伸ばした。','環が車輪を回す'),'環が均と光の間に入った。巨大な撞木が揺れ始める。');break;
      case '12.1':replace(1,1,['千代・手話','お母さんの役、いつまでですか']);break;
      case '13.3':replace(9,0,input('桃が日記に描いた場所を確かめよう。','楽器店の裏へ'));break;
      case '14.3':replace(1,0,input('受取人「桃」　代金「後払い　七年分」','預かる','box'));break;
      case '14.4':s.route[1][0]='箱を持って姉の工房へ';s.route[2][0]='桃に渡して取材席へ';break;
      case '15.1':replace(3,0,'搬入用エレベーターで十二階へ。受付が出展者二人の札を渡す。',input('受付の表示に人数が出ている。','入場者数を確認'),'来場者・出展者・係員　43名');break;
      case '15.3':
        replace(at('控室でモニターを調べる'),1,input('蘭が控室のモニターを指した。','監視卓を調べる'));
        replace(at('見張りの無線が入る'),1,['見張りの無線','放送中は監視卓の画面も中継に切り替わる。会場の監視はお前たちに任せる']);break;
      case '15.6':{
        const i=at('大臣を送り出した');
        replace(i,2,a[i+1],a[i],'非常用電源・残り一回','踊り場の受付表示　保護 41 / 43');break;
      }
      case '16.6':replace(2,0,input('リモコンの「６畳用」の下に小さなボタンがある。','？を拡大して押す'),'船室拡張中。表示が「室内３名」に替わった。');break;
      case '16.7':replace(4,4,null,task('trial',{trial:'escort'}));break;
      case '16.9':replace(4,4,null,...branch('dinner',[a[5],a[6]],['玄関で朔と別れた。']));
        s.game='invitation';delete s.puzzle;delete s.route;break;
      case '17.1':replace(at('白い手袋を'),0,input('赤い箱の合図が来た。','手袋を出す'));break;
      case '17.4':replace(5,0,['伯爵','この城で私が気に入った芸は、飽きるまで何度でも楽しめるのです']);
        replace(at('一度、二度'),1,input('一度目。小糸が踊り続けている。','拍手する'),input('二度目。まだ同じ踊りだ。','拍手する'),null);
        a.splice(a.lastIndexOf(null),1);s.cue=['拍手する','三度目。金の舞台を見よう。'];break;
      case '17.5':replace(at('今踏み込んだら'),0,['牛込','ならばわしが踏み込む']);break;
      case '17.8':replace(7,1,input('衝立の裏で合図を待つ。','手袋を出す'));break;
      case '17.11':s.cue=['劇場を持ち上げる','手錠をかけたまま黄金劇場を運ぶ。'];break;
      case '18.6':replace(3,0,input('二人と花壇に戻った。','水曜の午前２時まで待つ'));break;
      case '18.9':s.route[1][0]='書かずに点呼の列へ戻る';replace(5,0,'肩代わりの場合、申込者は最後の乗客が降りるまで運転席を離れられません。');break;
      case '24.15':a[10]=a[10].replace('「帰還」','「ルーラ」');break;
      case '19.3':
        replace(4,0,input('栞がベンチから立ち上がれない。','おぶって帰る'),change(['idol',null]),'同行　栞を背負っている');break;
      case '19.8':replace(8,4,null,a[9],a[10]);trial('soundcheck');break;
      case '19.11':trial('ticket');
        replace(at('背もたれを'),0,input('半券と同じ写真を貼った席へ。','背もたれを倒す'));
        a.push(input('階段の下に栞がいる。','檻の錠を壊す'));break;
      case '19.12':trial('curtain');a.push('律子はその場に膝をついた。');break;
      case '19.13':replace(a.indexOf(null)+1,0,'同行　栞が律子を背負っている');break;
      case '20.2':replace(0,1,input('指輪を渡す前の記録を再生する。','卓上図を調べる'),'章吾 → 紬の右腕　／　紬 → 機械の手',
        input('オルゴールが止まった。','接続を戻す'),'紬 → 自分の右腕　／　章吾 → 機械の手');break;
      case '20.3':a[at('紬を迎え')][0]='先頭の運搬機';trial('carry');replace(at('搬入口の回収票'),1,input('防火扉の向こうに創の声がした。','回収票を拾う'),'回収対象　西尾紬。損傷許容　０。搬送先　地下二階・全身接続台。');
        replace(at('実演場の救助人形を載せた')+1,0,'操作盤「接続後、自動で実演場へ戻ります」');break;
      case '20.4':replace(13,0,'章吾 → 紬の全身　／　紬 → 救助人形');break;
      case '20.5':replace(4,4,null);trial('assembly');break;
      case '20.6':replace(2,0,'全身接続中');break;
      case '20.7':a.push('名前の表示が替わる。紬・救助人形　／　章吾・紬の体');break;
      case '21.1':replace(8,2,'装備　銀の仕込み槍',null,'床に真珠の小箱が残った。');trial('sea');break;
      case '21.2':
        replace(4,0,'精肉店前で狼男が暴れてる。４号棟の屋上に骸骨がいる。');
        s.route=['先に向かうのは？',['商店街',3],['４号棟の屋上',4]];break;
      case '21.3':a.push({record:'belt'});s.route={score:5,default:4};break;
      case '21.4':
        replace(4,4,['指揮者','お嬢様に一曲！　朝まで何度でも！'],null);trial('orchestra');
        a.push({record:'score'});s.route={belt:5,default:3};break;
      case '21.6':replace(1,0,'去年の冬　病室');break;
      case '21.7':
        replace(2,0,['渚','お母さんが帰るまで、ここで待ってて']);
        replace(a.length-1,1,task('trial',{trial:'banquet'}),challenge('tower'),'一つ目の鐘が鳴った。');break;
      case '21.8':replace(0,5,a[0],null);trial('crypt');break;
      case '21.9':trial('mist');break;
      case '21.10':[a[0],a[1]]=[a[1],a[0]];break;
      case '21.11':replace(9,0,input('凪にカメラを渡す。最後の一枚は誰が撮った？','再生'));break;
      case '22.1':replace(5,0,input('転落事故の記事が貼ってある。','余白を拡大する'),'「私が押した」');break;
      case '22.6':
        replace(1,1,{place:'電話の向こう・志津',focus:'o4',zoom:1.7,sound:'bell',ms:450},
          {place:'電話の向こう・志津',who:'ふみの声',body:a[1][1]},{focus:'wide',ms:420});break;
      case '24.7':
        replace(5,3,'移動呪文「ルーラ」の行き先に「王都」「魔王城」「うち」。',null,a[6]);manual('homeSpell');break;
      case '25.1':s.cue[0]='一つ前のカットへ';break;
      case '25.6':replace(0,2,a[1],'初めて画面に顔が出た者、一人につき家賃一年分。生中継中の客席も含む');break;
      case '26.3':trial('lantern');break;
      case '26.4':
        replace(at('右近の左右に'),1,'右近が左右に分かれ、二人で道を塞ぐ。');
        trial('mirrors');break;
      case '26.5':replace(3,3,null);trial('trap');break;
      case '26.6':trial('drum');s.actors=s.actors.split(' panel,')[0];break;
      case '26.7':a.splice(a.indexOf(null)+1);break;
      case '26.8':trial('chief');break;
      case '26.12':replace(1,0,['雪','今度は要るのか、明かりが']);break;
      case '26.16':replace(4,1,input('結の店に着いた。','壊れた裏口を調べる'));replace(1,1,input('四方の兵が消えた。','番所で結に話す'));break;
      case '27.1':replace(8,0,{ms:580,caption:'試合終了',sound:'bell'},'ゴングと同時に表示が「試合終了」に替わる。');break;
      case '27.2':replace(a.indexOf(null),0,'選手・今村梢　／　セコンド・用務員');break;
      case '27.3':replace(3,3,input('予選第１試合','赤旗を調べる'),null,'勝利　１勝');trial('bikes');break;
      case '27.4':replace(4,5,null,'勝利　２勝');trial('counterkick');break;
      case '27.5':replace(4,5,null);trial('qualifier');break;
      case '27.9':a.unshift({ms:490,caption:'ワン',sound:'wood'},{ms:500,caption:'ツー',sound:'wood'});
        replace(at('ギブアップ'),0,change(['F',366,365,'F'],['suit',485,379,'suit',110]),{ms:600,caption:'ゴング',sound:'bell'});
        a.push({ms:680,caption:'百人抜き阻止・降参勝ち'});break;
      case '27.7':replace(4,0,'客席「今まで一度も休ませろなんて言わなかったぞ」「逃げるのかよ！」');a.push(input('用務員が青コーナーに戻った。梢だけで挑む。','ゴング'));break;
      case '28.12':a.unshift('継ぎ目から「澄子に声を掛ける」ことができる。');break;
      case '29.4':
        replace(0,a.length,input('明かり台に古い三十枚を重ねた。','六号棟をそろえる'),a[1],input('左端のガラスを見比べる。','ベンチの傷に合わせ直す'),a[2],input('搬出日誌がある。','日誌を開く'),a[3],null,a[4]);
        s.cue=['額を裏返す','額の裏に鉛筆の跡がある。'];break;
      case '29.5':replace(1,a.length,'写っている時間　残り30秒',input('覆いを動かしても秒数は減らない。','焼くに合わせる'),null,
        ['母','ええ。お願いします。']);s.cue=['母に確かめる','30秒 → 29秒　試し焼きでも一秒進みます。'];break;
      case '29.11':replace(at('シャッターから'),1,null);a.splice(a.lastIndexOf(null),1);break;
      case '29.12':replace(4,3,input('ガラスに映る袖と、母が持ってきた仕事着の袖を並べた。','袖口を拡大する'),a[5],null);
        s.cue=['焼き枠を広げる','左右に二寸ずつ。'];break;
      case '30.35':
        a.unshift(['悠介','お父さんは、鉄平君の昔の話を聞いて「よかった」って。'],
          ['悠介','それから、斬る前に……鉄平君の顔が「黒くなれ」って、自分で願ったそうです']);break;
      case '30.22':replace(2,3,input('油の染みた袋が三枚ある。','古い順に裏返す'),null,'残り六万、残り四万、残り二万。',a[3],a[4]);a.splice(a.lastIndexOf(null),1);break;
    }
    if(/^26\.1[2345]$/.test(id)){
      a.unshift(task('fortEntry'));
      a.push({record:'fort'},task('forts'));
    }
    if(['4.15','15.5','17.10','26.11','27.8'].includes(id))s.actors=s.actors.replace(/ panel,[^ ]+/g,'');
    // Dialogue and decisions after the playable cue has been assembled.
    switch(id){
      case '3.4':
        a.push(input('工房の裏口','直美に声を掛ける'),['直美','ちょうどよかった。そこの二台、外に出してくれる？'],
          input('引き戸の前','自転車をどける'),{ms:590,sound:'wood',place:'工房の奥　厨房'},
          ['直美','あなた、ついでに鍋、焼いといて'],['登','こないだもやったやろ'],['直美','ひと月も前よ'],
          {ms:580,sound:'fire'},['直美','……ほらね。あの人、鍋のこと言うと帰ってこられるの']);break;
      case '3.9':
        replace(at('救急隊に三人')+1,0,['担架の男','奥にも、もう一部屋ある。俺が戸を叩くと、向こうからも返ってきたんだ']);break;
      case '3.11':
        replace(at('僕も行きます'),1,['犬養','急ぐで。今夜、奥の部屋も空にする言うとる'],
          ['悠介','登さん、僕を裏門から入れてください。奥の部屋、まだ人がいます'],['登','警察には？'],
          ['悠介','場所は話しました。表に来てくれるそうです。僕、中から開けます']);break;
      case '3.12':
        replace(0,2,{ms:580,place:'約束の夜　裏門',sound:'metal'},['登','こっちや。奥の戸、開けたってくれ'],
          input('奥の部屋','掛け金を外す'),['悠介','このまま表へ。警察がいます'],input('二人が裏門を出た','大広間へ'),
          ['犬養','上の連中、どかしてくる']);break;
      case '4.28':
        s.route=['署内　白井が撮った三コマ',['捜査資料を開く',29],['二コマ目に進む',30]];replace(3,a.length);delete s.cue;break;
      case '4.29':
        replace(0,a.length,
          {label:'files'},input('駐在所　最初の救出','川から引き上げた少年の写真を見る'),
          ['大庭の供述','学校の帰り、四時十分になるとね、向こうの角から声がするんです'],
          ['少年の声','お巡りさーん！'],input('転居を知らせるはがき','巡回記録を重ねる'),
          '川沿いを何度も往復した跡がある。',['大庭の供述','誰も落ちませんでした。あんなに毎日、通ったんですけどね'],
        '一件目の監視写真。天井の下には二人。隣の写真では三人。どちらの扉の外にも制服の大庭がいる。',
          input('二件の死者　計五人','聴取記録を聞く'),['聴取官','途中で止められましたね'],['大庭','はい'],['聴取官','どうして'],
          ['大庭','開けた時、私を見てほしかったんです。自分で解いて出てくるまで、待ってました'],
          input('三件目　母が席を選び直した時刻','白井への通話を再生する'),['大庭','入口に来てください。今から私が助けます'],
          input('署内','資料を閉じる'));delete s.cue;break;
      case '4.30':
        replace(0,a.length,input('白井の写真','二コマ目に進む'),'抱き上げられた紫乃の両手が、大庭の胸を押している。右端の戸口には母。',
          input('三コマ目','二枚を重ねる'),'母の立っていた戸口が切れている。紫乃の両手は一度も大庭の背中に回っていない。',
          ['紫乃','……あの時だ。写真展の話、私が断った時']);delete s.cue;break;
      case '4.31':
        replace(18,3,'大庭の机に写真展の企画書が残った。',{ms:730,place:'旧職員棟',sound:'metal'},'巡回用の鍵で戸を開けた大庭が、一番の札の椅子を運び込んだ。');
        replace(4,2);break;
      case '4.35':
        replace(0,1,['悠介','代わりましょうか'],['紫乃','ううん。今日は私も写る。タイマー、お願い'],input('三脚のカメラ','タイマーを押して戻る'));break;
      case '7.2':
        replace(9,5,input('ハンドルの下','給電元を確認する'),'地下から給電中。',{ms:680,sound:'bell'},
          '恭平が運転席に戻った。内側から鍵を落とす音。',null,{ms:520,place:'地下　無線',sound:'snap'},['恭平','三度目は、ドア開けてやらないよ']);break;
      case '7.4':
        replace(4,5,['夏帆','……あれは、あなたのボーナスで'],input('無線機','送信を切る'),['悠介','僕の輪、外しますか'],
          ['夏帆','私、今、あの人に言い訳してた。……今の話、覚えてて。次の私に、ちゃんと話してくれますか']);break;
      case '7.6':
        replace(2,3,input('噴水広場　11:01','夏帆の携帯と並べる'),input('団地の外　12:06','広場の時計を見る'),
          {ms:770,place:'噴水広場　12:06',sound:'bell'},input('留守番電話　12:00','ここで聞く'));break;
      case '8.5':replace(16,1,'舟が水車を過ぎた。来た水路に格子が下りる。');break;
      case '8.6':
        s.loc='管理室　待合';s.map='desk';
        replace(0,2,'廊下で誠一が替えの靴を抱えて座っている。',['千夏','お父さん、ずっといたの？'],['誠一','千夏か？'],
          '千夏は萩乃の袖をつかんで、扉の前で足を止めた。',['萩乃','奥の部屋、使えますか']);
        s.route[0]='管理室の扉を開ける前に';break;
      case '8.10':a.push(['美代','……私、千夏ちゃんに会ってもいい？'],['萩乃','聞いてくるね']);break;
      case '8.12':
        replace(0,5,['美代','今日も、あそこの格子、上げに行ってたの？'],input('水路　曲がったバールが二本','美代のあとを追う'),
          ['美代','朝、ごみを出す時、ここから出るの'],input('水車の裏','石を一つ外す'),['萩乃','美代ちゃん、あの日もここ、開いたの？'],
          ['美代','私が行く。こっち、足がつくから'],null);break;
      case '9.1':
        replace(0,4,['悟','里奈がこっちに来たはずなんです。何回かけても出なくて'],{ms:460,sound:'wood'},
          input('園門','カメの玄関をくぐる'),['悟','あれ？　もう戻ってきたんですか？'],['郵便受けの紙','ままは、ここでくらします'],
          ['悠介','そうですか。じゃ、このアイス、持って帰りますね'],input('小豆アイスの保冷箱','持ち上げる'),{ms:430,sound:'metal'},
          ['郵便受けの声','あいすは、うらからです'],input('裏手の貨車','ウサギの口まで線路をたどる'));break;
      case '9.6':
        replace(3,1,['運転手','杏ちゃん、源くん、花ちゃん、律くん、陸くん！'],input('本日九時受付　園児五名・七泊','着信履歴「課長　正午」と並べる'));break;
      case '9.9':
        replace(at('里奈が記録の写し'),0,['里奈','悟、そっちに何か届いたら言って'],input('当直室の記録','写しを封筒に入れる'));break;
      case '10.5':
        replace(0,1,['館内放送','次の方、地下へどうぞ'],{ms:490,sound:'metal'},'搬送機の階数灯が一つ消えた。');
        replace(a.indexOf(null)+1,0,...branch('late',[{ms:540,sound:'metal'},'最後の灯が消え、地下で扉が閉まった。'],[]));break;
      case '10.9':
        replace(2,1,input('小箱','卵焼きの焦げた端を差し出す'),['笑美','もうちょっと、ちっちゃくしようね'],
          '包み紙で切れた指に祖母がすがりつく。笑美が息をのむと、すぐに離した。',['笑美','……まだ、私のこと、わかる？'],
          ['祖母','笑美。早く、そこからおどき'],'笑美は卵焼きを箱に戻し、袖をまくった。','ひと口で、祖母の顔が笑美と同じになった。');break;
      case '10.10':
        replace(1,1,input('千代','拘束具を受け取る'),['千代','次も止められるんだろうねえ'],['館内放送','次の方、地下へどうぞ'],
          ['千代','先に、大広間だ'],input('大広間','千代が開けた引き戸から応募者を逃がす'),['千代','あんた、気に入ったよ。私も連れておいき！']);break;
      case '11.7':
        replace(0,2,'回収係の落とした十円を招き猫の前脚が追い、壁にめり込んだ。',
          input('格子戸の前','環が十円を転がす'),{ms:630,sound:'heavy'},input('釣銭口','十円を拾い直す'),
          ['光','お母さん、ここにも十円の投入口がある'],input('点検窓','拾い直した十円を入れる'));break;
      case '11.8':
        replace(1,3,['均','光。お母さんを部屋へ連れていけ。鍵は俺が持っとく'],
          ['環','昔はね、あんた、私の部屋の鍵、開ける方だったのよ'],input('光','車椅子を父へ向ける'),input('取っ手','両手を放す'));break;
      case '11.11':a.unshift('環が自分で車輪を回す。廊下の角で、かたん。光だけが振り返る。環はもう角を曲がっている。');break;
      case '14.1':replace(2,1,input('財布を引きずる人形菓子','一体拾う'),['姉の声','桃をおぶって帰った日ね']);break;
      case '14.6':
        replace(15,4,input('店の入口','記者を通す'),['桃','祖母のところに七年通ったのは、姉です。私は、よそのお店にいました'],
          ['姉','……今しゃべってるの、誰？'],input('一皿目','妹の顔を返す'),['姉','……あんた、よく来れたね'],
          ['桃','七年分、私の店の売り上げから払う'],['姉','こっちは、私が決めていいんだね'],input('二皿目','手を引く'),
          '姉が最後の一個を切れ端と合わせて食べた。');
        replace(8,4,input('妹の顔と祖母の最期','二皿を姉の前に置く'),['桃','食べた人、今日だけ、うちの店に立ってくれませんか']);break;
      case '15.3':replace(14,0,input('控室のモニター','十二階の会場に切り替える'),{ms:420,sound:'snap'});break;
      case '15.5':
        replace(4,7,['無線','階段下で保護、四十'],input('三枚目の原稿','顔の高さまで上げる'),
          '中継が切れ、モニターに無人の会場が戻った。',['隊長','下が空だ。約束どおり、こいつを撃て'],
          input('紙の陰で変装を解いた','原稿を下ろす'),['隊長','待て！　大臣はどこだ！'],'部下が悠介の両手を縛った。');break;
      case '15.6':replace(a.lastIndexOf(null),0,input('蘭　非常階段の扉','放送室へ戻る'));break;
      case '17.9':replace(8,2,['千景','みんな、舞台の上にいれば元に戻れるから！']);break;
      case '17.10':replace(0,1,input('奈落　階段の下','左右の牢を調べる'));break;
      case '17.11':
        replace(15,5,['健','困ったね。約束の時間だ。では予告どおり、うちの家内を頂戴します'],
          input('対象　宝石 → 黄金劇場','劇場を持ち上げる'),['健','警部、そっち持って'],['牛込','押収だ！']);
        s.cue=['劇場を運ぶ','手錠をかけたまま展示台から運び出す'];break;
      case '17.15':
        replace(18,1,input('七人の拍手','変装を解く'),'牛込が胸を張って一礼する。その背後で青い警察艇が離れた。');
        replace(3,1,['小糸','先生、今日の分、これでおしまい？'],['千景','まさか。最後にもう一つ、あるわよ']);break;
      case '18.3':
        replace(4,5,input('上の札「去年の母」','上だけ抜いて泉を引き上げる'),input('古い木札　航平　五歳','写真を洋に送る'),
          ['洋','これ、あいつの五歳の誕生日に作ったやつだ。まだ持ってたのか'],input('根の先の木札','根を切らずに裏返す'),
          '「一晩」の下に最近の水曜日の日付が何重にも彫り直してある。泉の字だ。');break;
      case '18.9':
        replace(4,4,input('泉','受話器を返してもらう'),['悠介','肩代わりの場合、申込者は最後の乗客が降りるまで運転席を離れられません'],
          ['洋','……水曜の弁当、冷蔵庫の下の段だ'],{ms:410,sound:'snap'});break;
      case '19.3':replace(6,1,{ms:490,place:'商店街　栞を背負っている',move:[['J',null]]});break;
      case '19.6':replace(7,0,{ms:550,sound:'engine'},input('律子の車','栞に水を渡す'));break;
      case '19.9':a.push('楽屋の扉が頭上を通った。',input('裏返った客席','壁の時計を確かめる'));break;
      case '19.11':
        replace(3,1,choose('栞「最初の日、何人いた？」',['三人','right'],['最前列を思い出す','row']),
          {label:'row'},input('半券　初日の最前列','三席を数える'),input('栞に答える','三人'),{label:'right'},null);
        a.push(input('階段の下','檻の錠を壊して栞を出す'));break;
      case '20.3':replace(8,0,['スピーカーの男','構うな！'],'振り上げた腕が、紬を乗せた荷台の手前で止まる。',
        input('運搬機　解放レバー','レバーを引く'));break;
      case '20.11':replace(12,2,'水槽の生命維持灯は緑のままだ。',{ms:650,music:'quiet'});break;
      case '21.2':
        replace(3,7,input('４号棟２０１号室','扉越しに凪の声を確かめる'),['凪','ちゃんと鍵、掛けたよ。お父さん、ケーキ取ってくるって'],
          ['渚','まだ。お母さんが戻るまで開けちゃだめよ'],['階上の声','屋上だ、誰か来てくれ！'],{ms:490,sound:'bell'},
          ['商店街の声','精肉店の前で狼男が暴れてる！'],null);break;
      case '21.5':replace(0,2,['凪の電話','お母さん、はやく。……おなか、すいた'],input('銀の結界　傷なし','合鍵を使う'));break;
      case '21.6':replace(13,3,['凪','お父さん、どうやって我慢したの？'],['浩','僕がやめられたのは、大人になってからだ'],
        ['凪','最初は？'],{ms:1010,music:'quiet'});break;
      case '21.7':replace(4,3,['凪','つないだままにしてて'],['門番','招待状を'],input('逆さの城','食卓から持ち出した招待状を見せる'));break;
      case '22.3':replace(3,0,input('一冊目','見返しを開く'),'とどいたって。お花のところがすきだって。',
        ['しの','お母さんが感想を聞いて帰ってくると、ここに書いてたの'],input('同じ年の詩','花の出てくるページを探す'),
        ['悠介','花なんて、どのページにも……']);break;
      case '22.5':replace(0,1,['志津','私がいるって聞いて、無理して来るようなら、呼ばないでね'],input('しの','七時の待ち合わせを本人に伝える'));break;
      case '22.6':replace(4,1,'志津が携帯の電源を切る。自販機の下に宿の鍵を置いて角を曲がった。',
        input('七時　自販機の下の鍵','防犯映像で志津の行き先を調べる'),'七時前。志津が角を曲がったところで映像が途切れている。');break;
      case '24.6':
        s.cue=null;
        replace(2,1,'一撃を受けても、魔物の甲冑には傷ひとつ付かない。');
        replace(4,5,input('長椅子の下','使者の包みを開ける'),'肖像と同じ剣だ。',['玲子','三十年前に王様に返したのに、持ってきちゃったの？'],
        input('勇者の剣','玲子に渡す'),{ms:620,flash:true,sound:'metal'},{encounter:{id:'24.6',foes:[['knight','甲冑の魔物']]}},['魔物','リサ陛下、万歳！']);break;
      case '24.8':replace(0,5,input('薪割り台の横','戸を調べる'),input('鍵が掛かっている','玲子に話す'),['玲子','下がって'],
        input('戸の前','一歩退く'),{ms:550,sound:'heavy',flash:true},{ms:690,sound:'metal'});break;
      case '24.11':replace(1,3,['菓子職人','姫様のお誕生会の続きを、毎晩やらされてるんです'],
        input('牢番の鍵','牢を開ける'),input('階段の陰','職人が全員通り過ぎるまで待つ'));break;
      case '24.12':replace(1,2,input('元　階段の巨人','下がれ'),['肖像の声','パパの言うこと聞いちゃ駄目！'],
        input('悠介','壁の肖像を外す'),input('元','もう一度「下がれ」'));break;
      case '24.15':replace(10,1,input('玲子　ルーラ','４号棟前へ戻る'),{ms:710,sound:'bell',flash:true,place:'４号棟前'});break;
      case '26.9':
        replace(8,1,input('番所の地図','東　影御殿'),input('番所の地図','西　二天島'),input('番所の地図','南　十文字槍堂'),input('番所の地図','北　安土城'));break;
      case '26.10':replace(6,1,'剛は答えない。結は帳面を閉じ、自分の腰袋にしまった。');break;
      case '26.11':replace(5,0,input('番所の当番表','帳面で結の次の名前を探す'),['結','最後の持ち場は東の文庫番……'],
        input('番所の電話','警察に隠し戸の場所を伝える'));break;
      case '26.12':case '26.13':case '26.14':case '26.15':
        replace(-1,0,{ms:550,sound:'bell'},['結・電話',[
          'もう里を出てます。返した鍵、一つ足りない。……実家のだ','西の門、閉めました','そっち、もう追ってきません','今の、こっちまで揺れましたよ'
        ][Number(id.split('.')[1])-12]]);break;
      case '26.16':replace(4,0,{ms:810,place:'数日後　結の店の裏口'});break;
      case '27.1':replace(17,1,input('耕の携帯','元セコンドにかけ直す'),['梢','どこ。今から行く'],
        ['元セコンド','終バスの車庫の下だ。俺も入口にいる。今は登録した組しか入れない']);break;
      case '27.3':replace(7,2,'握手に来た相手が脇を押さえている。',['梢','脇、痛めた？　ごめんね'],
        input('灯からの動画','九十一人目の試合を見る'));break;
      case '27.4':replace(6,2,input('九十六人目','床をたたいたところで止める'),['灯','今のもだよ'],
        ['梢','八十七人目の、耕が先に倒されたところ、消さないでね'],['灯','うん。……お母さん、笑ってるよ']);break;
      case '27.10':replace(0,1,{ms:510,place:'翌日　八十七人目の病室'},input('診察を終えた耕と梢','病室の戸を開ける'));break;
      case '28.5':replace(8,4,'片方の車輪が溝にはまり、反対側が浮いた。澄子が浮いた側へ寄ると台が止まり、足を引くとまた動く。',
        '坂の下に買い物帰りの二人。',['澄子','先に下、空けな！'],'右手が上がる。朝と同じ二列が左右に開いた。');break;
      case '28.6':replace(4,3,input('澄子の家　軍配の脇','星取表の最終行を見る'),['澄子','誰に勝ったんだい、あたしは'],
        input('重吉の定規','線を一本引く'),input('定規が少しずれた','もう一本引く'));break;
      case '28.7':replace(3,1,['重吉','台が動いた分は勝ち星に数えん'],['澄子','じゃ、私ごと担いで逃げた分は？'],
        input('重吉の手元','会則をめくる'));break;
      case '29.7':replace(2,1,'母は手帳の誕生日に次の一秒を予約した。最初の欄だけ空けて、翠に鉛筆を渡す。',
        ['母','来年、あんたの字で書いといて'],['翠','じゃ、お母さんも来てね'],input('母が押さえる手帳','最初の欄に翠の名前を書く'));break;
      case '29.9':replace(4,1,['潤','これ、上に載せていい？'],input('誰もいない階段','潤が続きを描いた透明板を重ねる'),
        input('展示台','板を持ち上げて六十枚目を見る'));break;
      case '30.4':replace(3,1,['悠介','木刀でした。ご主人が、鳴海さんに向けて抜きました'],
        input('円','鳴海に電話する'),input('鳴海と合流した','二人で交番へ行く'));break;
      case '30.11':replace(1,2,'円が夫の胸の油染みをハンカチで押さえる。',['円','ほら。ポケットに入れるから'],
        ['ヨシオ','片手、空けときたかったんだよ'],input('円が手を出した','紙包みを渡す'),['円','そっちじゃないでしょ'],
        '円は包みを返して、空いた方の手をつないだ。');break;
      case '30.14':replace(0,2,input('鉄平が紙袋を差し出した','凛が手を握ったところで止める'),
        'ヨシオの右手が稽古用の竹刀をよけ、真剣の袋をつかんだ。',null,'鉄平の顔に墨。紙袋の位置は変わっていない。',{ms:550,sound:'slash'});break;
      case '30.29':replace(0,4,input('姿見　鳴海の顔','袋へ入った右手を見る'),input('紙袋を持つ鉄平','真剣の袋をつかむ手を見る'),
        input('面接室　履歴書を持つ両手','戸口の黒い顔を見る'),null,'鏡の中で刀を上げている男の顔が、真っ黒だ。');break;
      case '30.35':replace(0,5,['悠介','鉄平君が航君から金を取っていたと話したら、お父さん、『よかった』って。……喜んだんです'],
        ['凛','ほかには？'],['悠介','二人が手をつないだ時、黒くなれ、黒くなれって思ったと'],
        ['凛','私、手、離してたら……'],'円が娘の隣に座り、凛の手を取った。',['円','お父さんは、刀のほうを離せたのよ']);break;
      case '30.36':replace(1,1,['取調官','それで、高梨さん。あなたは今まで何人助けたんですか']);
        replace(6,3,['凛','八万、どうやって取ったの'],['鉄平','ちょっと、ベッド起こしてくれる？']);break;
    }
    return s;
  }
  function record(key,run){
    const f=run.flags;
    if(key==='ministerSafe')f.saved=41;
    else if(key==='lastDog'){f.hounds=0;f.lastDog=true}
    else if(key==='fort')f.forts|=1<<(run.ch-11);
    else if(key==='narrow51')f.darkroom={left:10,last:50,wide:false};
    else if(key==='uncover')(f.darkroom??={left:30,last:30}).wide=true;
    else if(key==='lastPrint')f.darkroom={left:0,last:60,wide:true,mother:true};
    else f[key]=true;
  }
  return {amend,record};
})();
