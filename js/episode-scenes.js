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
        replace(at('巡査が紫乃')+1,0,change(['hand',null],['cop',554,369],['lil',525,322]));break;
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
      case '5.6':
        replace(at('手形が四つ'),3,'香織「私が一本切る。二つ移ったら走れないわ。もう一方の道は私に任せて」');
        manual('statues');break;
      case '5.7':replace(at('鬼に背を'),1,task('twins'));break;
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
      case '12.6':
        replace(at('悠介が亡母'),1,'千代が小窓の向こうの母の手を指す。紅子が純に向き直った。',
          ['紅子','「もうこの子を舞台に出さないで。楽屋で毎晩泣いてるの」。あの人、そう言ったの。私があなたに伝えたのは、反対のこと'],
          '純は千代の紙を小窓の横に置く。三人で最後まで一つずつ確かめ直した。');break;
      case '13.2':replace(at('前奏で')+1,0,['藍','ここから先、まだ書いてない']);break;
      case '14.6':replace(at('悠介が注文'),3,'老人は飴の前、斉は包装台へ。菓子職人が仕込みに入った。',null,'姉が厨房を離れられるようになる。');manual('orders');break;
      case '15.5':replace(2,a.indexOf(null)-2,'モニターの中で蘭が合図した。');manual('broadcast');break;
      case '15.6':
        replace(0,a.length,a[0],task('trial',{trial:'minister',music:'battle'}),
          ['蘭','ひなた湯の用務員さんから頼まれました'],a[3],a[4],a[5],
          choose('メイク室の扉が開いた。',['大臣を階段へ送る']),change(['gov',785,380]),{record:'ministerSafe'},a[7],a[8],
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
      case '16.3':replace(0,3,null,'二軒目で郁が返却の当番表を渡す。');manual('visits');break;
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
        replace(at('悠介が左右'),4,task('seatsLive'),'二人が出口へ走った。',null,'栞の体力が１になり、変身が解ける。');break;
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
        replace(1,5,choose('昇降台に運搬機が戻った。',['悠介を乗せる']),change(['H',625,383]),
          choose('人形を操作して昇降台を下ろそう。',['下降ボタンを押す']),change(['robot',543,350]),
          choose('鉄蓋はロックされている。',['機械の手の印を押さえる']),change(['orb',488,303,'orb!']),
          null,change(['cord',null],['cord_2',null],['orb',null]),a[3],a[4]);
        s.cue=['赤いプラグを抜く','鉄蓋が開いた。操作が悠介に戻る。'];break;
      case '22.3':manual('letters');break;
      case '23.2':
        replace(at('映写機の「一コマ'),1,choose('映写機に下足番の交代が映った。',['一コマ送る']),'男が百番の靴を脱いだ。',null);a.splice(a.lastIndexOf(null),1);
        s.cue=['一コマ送る','交代した老人の足元を追う。'];break;
      case '23.9':
        replace(at('交代後なら'),1,...branch('exchange',['老人が両方の靴を脱ぎ、実に返した。'],[
          choose('百番の棚に左の靴が残っている。',['実が左靴を取る']),'老人が右靴を脱いで、実に返した。'
        ]));break;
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
        replace(1,a.length-1,'耕が打撃を返す構えを取る。',null);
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
    if(/^26\.1[2345]$/.test(id)){
      a.unshift(task('fortEntry'));
      a.push({record:'fort'},task('forts'));
    }
    if(['4.15','15.5','17.10','26.11','27.8'].includes(id))s.actors=s.actors.replace(/ panel,[^ ]+/g,'');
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
