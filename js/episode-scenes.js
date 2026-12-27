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
    switch(id){
      case '3.1':{
        const i=at('私、１号棟'),intro=a[i];
        replace(i,1,...branch('known',[['直美',intro[1].replace('私、１号棟の堤です。','用務員さん、ありがとうございます。')]],[intro]));
        break;
      }
      case '4.15':manual('seats');break;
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
      case '7.5':
        replace(1,1,choose('夏帆にどう伝える？',['噴水の裏にいます',null,'fountain'],['旅行のお金の話からします']),
          ...branch('fountain',['二人で噴水の裏へ走りながら、悠介が話す。'],['階段の下で足を止め、夏帆に向き直る。']),
          ['悠介','二度目の身代金で、三人で海に行ったって。ご主人が無線でそう言いました'],
          ['夏帆','私、それを聞いて、どうしたんですか']);
        break;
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
      case '10.5':
        replace(0,5,'廊下の先で何かが光った。',null,'搬送用エレベーターの脇に笑美が座り込んでいる。');
        manual('search');break;
      case '11.3':
        replace(at('ここで止めたら')+1,0,['光','最初に二人でつないだんです。切ったら、お母さんがもう一度いいって言うまでは、父にもつなげません'],'光が祭りの進行表を開く。');break;
      case '12.6':
        replace(at('悠介が亡母'),1,'千代が小窓の向こうの母の手を指す。紅子が純に向き直った。',
          ['紅子','「もうこの子を舞台に出さないで。楽屋で毎晩泣いてるの」。あの人、そう言ったの。私があなたに伝えたのは、反対のこと'],
          '純は千代の紙を小窓の横に置く。三人で最後まで一つずつ確かめ直した。');break;
      case '13.2':replace(at('前奏で')+1,0,['藍','ここから先、まだ書いてない']);break;
      case '14.6':replace(at('悠介が注文'),3,'老人は飴の前、斉は包装台へ。菓子職人が仕込みに入った。',null,'姉が厨房を離れられるようになる。');manual('orders');break;
      case '15.5':replace(2,a.indexOf(null)-2,'モニターの中で蘭が合図した。');manual('broadcast');break;
      case '16.3':replace(0,3,null,'二軒目で郁が返却の当番表を渡す。');manual('visits');break;
      case '17.10':replace(0,1,['千景','みんな、舞台の上にいれば元に戻れるから！']);manual('stage');break;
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
      case '20.1':replace(at('落としたの'),0,task('ring'));break;
      case '20.2':replace(1,1,'機械の手が空になっている。');break;
      case '22.3':manual('letters');break;
      case '23.9':
        replace(at('交代後なら'),1,...branch('exchange',['老人が両方の靴を脱ぎ、実に返した。'],[
          choose('百番の棚に左の靴が残っている。',['実が左靴を取る']),'老人が右靴を脱いで、実に返した。'
        ]));break;
      case '24.13':
        replace(a.indexOf(null),2,task('gates'),['元','退け！'],'最後の兵がリサの前を離れた。',null);break;
      case '25.9':replace(2,a.length);manual('camera');break;
      case '25.7':a.push({record:'privacy'});break;
      case '25.11':a.push({record:'oneReel'});break;
      case '25.13':a.push({record:'allReels'});break;
      case '26.11':
        replace(0,a.length,...branch('paths',['開けた近道を使い、番所へ戻った。'],a.slice(0,5)),null);
        manual('forts');break;
      case '26.15':
        replace(at('大膳の太鼓'),a.length,'信長が天守を持ち上げる。',null,'本丸に天守が落ちて太鼓を潰す。城門前で信長を倒した。');
        manual('castle');break;
      case '27.9':a.push('百人抜き阻止・降参勝ち');break;
      case '27.8':
        replace(1,a.length-1,'耕が打撃を返す構えを取る。',null);
        manual('ringMatch');break;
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
    if(key==='fort')f.forts|=1<<(run.ch-11);
    else if(key==='narrow51')f.darkroom={left:10,last:50,wide:false};
    else if(key==='uncover')(f.darkroom??={left:30,last:30}).wide=true;
    else if(key==='lastPrint')f.darkroom={left:0,last:60,wide:true,mother:true};
    else f[key]=true;
  }
  return {amend,record};
})();
