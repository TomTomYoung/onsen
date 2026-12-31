'use strict';
// Combat belongs to Battle. The trial script owns clues, routes and the
// continuation after victory. Only data, never callbacks, enters a save.
const EpisodeTrials=(()=>{
  const direct={
    chairman:['big','死蝋会会長',{chairmanFree:true}],
    rewind:['guy','佐伯恭平',{rewinds:1},'携帯送信機'],
    bust:['gov','大黒万作',{bust:true}],
    dogs:['dog','鉄の番犬',{hounds:0},null,2],
    corridor:['dog','鉄の番犬',{hounds:1}],
    lion:['wolf','鉄獅子',{stone:true},'鉄球'],
    sea:['mer','海伯爵',{pearl:true},'排水弁'],
    orchestra:['skel','骸骨楽団',{score:true}],
    mist:['vamp','城主・浩',{chainCut:true,chimes:2},'玉座の鎖'],
    lantern:['red','夜叉丸',{locks:1},'行灯'],
    mirrors:['ninja','右近',{locks:2,innerOpen:true},'仕切り',2],
    trap:['ninja','槍蔵',{locks:3},'落とし戸'],
    drum:['gor','猿飛大膳',{locks:4},'太鼓'],
    chief:['ninja','荒井剛',{chief:true}],
    bikes:['wres','自転車使い',{wins:1}],
    counterkick:['teen','蹴り技の選手',{wins:2}],
    qualifier:['wres','元セコンド',{wins:3,qualifier:'HP'}],
    tower:['knight','時計塔の番人',{chimes:1}],
    rearGuard:['suit','見張り',{rescued:3}],
    guardhouse:['swat','警備員'],
    carry:['robot','運搬機',{},null,2],
    sentries:['ninja','足軽',{},null,2],
    island:['sam','宮本武蔵',{island:true},null,2]
  };
  const mixed=new Set(['fortune','photo','conductor','employees','soundcheck','curtain','assembly',
    'crypt','armor','minister','captain','shadow','spear','castle']);
  function compile(stage,step){
    const key=step.trial,id=stage+'.'+key;
    if(!direct[key])return {...step,id,battleTrial:mixed.has(key)};
    const [sprite,name,flags,objective,count=1]=direct[key];
    const foes=Array.from({length:count},(_,i)=>[sprite,name+(count>1?'ＡＢ'[i]:'')]);
    const solo=stage.startsWith('27.')?26:undefined;
    return {encounter:{id,foes,objective,flags,solo}};
  }
  function play(step,run,v,ask,opt,done,go){
    const t=run.task,f=run.flags,name=step.trial;
    const p=t.phase;
    const next=(phase,note='')=>{t.phase=phase;t.note=note};
    const act=(label,fn,auto=false)=>opt(label,()=>{
      delete t.note;
      fn();
    },auto);
    const move=(label,note='',phase=p+1)=>act(label,()=>next(phase,note),true);
    const hint=(label,note)=>act(label,()=>{t.note=note});
    const pose=(key,x,y,code=key,h=0)=>v.move.push([key,x,y,code,h]);
    const msg=(prompt,...labels)=>ask(t.note||prompt,...labels);
    v.move=[];v.trialPhase=p;
    function fight(sprite,title,onVictory,objective){
      v.encounter={id:step.id+'.'+p,foes:[[sprite,title]],objective,
        solo:name==='minister'?14:undefined};
      v.onVictory=onVictory;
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
          if(p===1)fight('god','浅田均',()=>next(2));
          else move('光を出口へ誘導する');
          if(p===2)act('光を走らせる',()=>next(2,'光が止まった。出口を確認しよう。'));
        }else if(p===3)move('持ち主へ戻す');
        else act('環の槽を割る',()=>{f.returned=true;done()});
        if(p<4&&p!==1)hint('貯蔵槽を割る','光「出口がまだお父さんの方！」');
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
      case 'photo':{
        const round=t.round||0,index=round?1:2;
        v.scene={photo:p===1?index:-1};
        const four=['gh','gh_2','gh_3','gh_4'];
        for(let i=0;i<4;i++)pose(four[i],p===2?-220:552+(i%2)*196,i<2?281:395,'gh',89);
        msg(['悪魔が分裂した。取り出し口に新しい写真がある。','背景が黒い一枠と同じ位置にいるのが本物。','本体を倒した。写真の男が外に転がり出た。'][p],
          '証明写真機',p===2?'穴　開放':'写真　'+(round+1)+' 枚目');

        if(!p)move('四枚組を調べる');
        else if(p===1)for(const [i,k] of ['左上','右上','左下','右下'].entries())act(k,()=>{
          if(i!==index){t.note='分身だった！';return}
          t.round=round+1;next(round?3:0);
        },i===index);
        else if(p===3)fight('gh','写真の悪魔',()=>next(2));
        else act('栞が封印する',()=>{f.photograph=t.round;done()});
        break;
      }
      case 'conductor':{
        const n=t.people??3;
        for(let i=0;i<3;i++)pose('rider'+i,i<n?140+145*i:-180,271,'W',76);
        pose('guy',p?-160:712,371,'guy',117);
        msg(!p?'車掌がボタンの前に立ちふさがる。':p===1?'扉は開いたまま。通路の先には元の座席が見える。':n?'出口が一つ、外につながった。':'全員が外へ出た。座席は空だ。','乗客　'+n+' 人',p===2?'停車　点灯':'停車　消灯');
        if(!p)fight('guy','車掌姿の悪魔',()=>next(1));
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
        if(released)fight('gov','大黒万作',()=>{f.staffHome=2;done()});
        else{
          move(['出口を開ける','退勤させる','カメを取り返す','お迎え'][p]);
          act(p===2?'お迎え':'社員を呼ぶ',()=>next(0,p===2?'印が天井にある。二人はまだ室内だ。':'花が社員を飛ばし、律が三秒戻した。大黒も社員も無傷だ。'));
        }
        break;
      }
      case 'soundcheck':case 'curtain':{
        const last=name==='curtain',n=last?2:1;
        const mask=t.audio||0;
        if(mask!==(1<<n)-1){
          msg('スピーカーから声が響いている。','音響卓');
          for(let j=0;j<n;j++)if(!(mask>>j&1))act((last?['左','右'][j]+'の':'')+'音声を切る',()=>{t.audio=mask|1<<j});
        }else if(!p)fight('demon',last?'幕の悪魔':'声真似の悪魔',()=>next(1));
        else if(last)act('封印',()=>{f.ritsukoSealed=true;done()});
        else act('マイクを構える',()=>{f.mimicStopped=true;done()});
        break;
      }
      case 'assembly':{

        const second=p>=2;
        pose('robot',p===1||p===4?465:678,372,p===1||p===4?'robot-':'robot',117);
        pose('tech',p===2?770:-144,331,'q19-',103);
        pose('H',second?370:176,383,'H');
        msg(['機械兵が検品台を通過する。','検品台に一台止まっている。','二列目の修理機が遮断機を上げた。','修理機が停止した。二列目を止めよう。','二台目が検品台で止まった。','返送した二台が後続を塞いだ。'][p],
          second?'二列目':'一列目',p===1||p===4?'遮断機　閉':'遮断機　開','返送 '+(p<2?0:p<5?1:2)+' / 2');
        if(p===5)act('奥の扉を開ける',()=>{f.returnedMachines=2;done()});
        else if(p===2){
          fight('q19','修理機',()=>next(3));
        }else if(p===1||p===4){move('返送');act('通過',()=>next(p-1))}
        else {move('遮断機を下ろす');hint('返送','検品台に機体がない。')}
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

        const mask=t.sealed||0,n=[1,2,4].filter(m=>m&mask).length;
        const guest=['海伯爵','拳闘王','指揮者'];
        const pending=[0,1,2].find(i=>!(((f.gifts??7)|(t.beaten||0))>>i&1));
        msg(!p?'銀の槍で棺を縫い留めれば、浩の回復を減らせる。':p===1?'番兵が棺から起き上がった。':p===2?'番兵を倒した。蓋が開いている。':pending===undefined?'客席は静まり返った。浩が待っている。':'手土産のない席から招待客が立ち上がった。','鐘　'+(p===3?2:1)+' / 3','封じた棺 '+n+' / 3','回復　残り '+(3-n)+' 回');
        for(let i=0;i<3;i++)pose('lid'+i,p===3?-160:403+174*i,305,mask>>i&1?'coffin^':'coffin',94);
        pose('guard',p===1?686:p===3&&pending!==undefined?710:-150,375,p===3?['mer','wolf','skel'][pending]||'ninja':'ninja',129);
        if(!p){
          for(let i=0;i<3;i++)if(!(mask>>i&1))act('棺 '+(i+1)+' を開ける',()=>{t.box=i;next(1)});
          act('玉座を開ける',()=>{f.sealed=mask;f.chimes=2;next(3)});
        }else if(p===1)fight('ninja','番兵',()=>next(2));
        else if(p===2)act('銀の槍で封じる',()=>{t.sealed=mask|1<<t.box;next(0)});
        else if(pending!==undefined)fight(['mer','wolf','skel'][pending],guest[pending],()=>{t.beaten=(t.beaten||0)|1<<pending;next(3)});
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
        v.scene={beam:p<2};
        pose('F',p===2?470:479,p===2?369:245,'F-',88);
        msg(['機械の手の印がある端子を選ぶ。','「西尾紬・損傷許容０」の表示が点いた。','接続台が砲台と人形の間に入った。'][p],
          '紬',!p?'未接続':'運搬機',p===2?'射撃停止':'照準　人形');
        if(!p){move('運搬機に接続');hint('修理機を調べる','運搬機に接続しよう。')}
        else if(p===1){move('中央の射線に入れる');hint('端に寄せる','その位置では人形を守れない。')}
        else act('修理機へ',()=>{f.blocked=true;done()});
        break;
      }
      case 'armor':{

        pose('P',294,382,'P',114);pose('q20',p===3?-180:721,375,'q20',116);
        pose('q19',t.removed?-170:503,311,'q19-',98);
        msg(['機械の手の印を調べる。','修理機に一つ指示できる。','装甲車が下降ボタンを塞いでいる。','砲台と装甲車が止まった。運搬機と修理機が待機に入る。'][p],
          t.removed?'砲台　解体済':'砲台　停止中',p===3?'装甲車　撃破':'装甲車　稼働');
        if(!p)move('修理機に接続');
        else if(p===1){
          act('停止中の砲台を解体',()=>{t.removed=true;next(t.cleared?3:2)},true);

          if(!t.cleared)move('悠介に交代','',2);
          v.solution=0;
        }else if(p===2)fight('q20','装甲車',()=>{t.cleared=true;next(t.removed?3:0)});
        else act('下降ボタンを押す',()=>{f.disarmed=t.removed&&t.cleared;done()});
        break;
      }
      case 'minister':{

        // The minister stays behind the locked door until the reply.
        pose('guard',650,372,p<2?'swat':'swat^',114);
        pose('F',p===0?206:396,390,p<2?'B':'F',112);
        if(p===0){
          msg('悠介からの連絡「最上階のメイク室に大臣がいます」','蘭','保護 40 / 43');
          move('控室へ向かう');hint('階段を下りる','メイク室は最上階だ。');
        }else if(p===1){
          msg('メイク室の前に見張りがいる。','蘭','保護 40 / 43');
          fight('swat','見張り',()=>next(2));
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
        v.music='battle';
        pose('P',p?376:249,388,'P',120);
        pose('robot',p===2?548:p>=3?427:155,361,'robot',144);
        pose('swat',705,388,p===4?'swat^':'swat-',156);
        v.scene={shield:p<2,installed:p>0,cellX:p===2?517:p>=3?396:123,carrying:!p};
        if(p===0){
          msg('蘭の機体は停止中。取り外した予備電源を持っている。','悠介','予備電源 × 1','盾　健在');
          act('取り付ける',()=>{f.cell=false;f.installed=true;next(1)},true);
          hint('起動を試す','電力がない。赤いソケットが空だ。');
        }else if(p===1){
          msg('蘭「動いた！　盾は私に任せて！」','蘭','起動完了');
          act('蘭に合図する',()=>{f.brokenShield=true;next(2)});
        }else if(p===2)fight('swat','占拠犯の隊長',()=>next(3));
        else{
          msg('隊長の機体が止まった。突入班が到着する。','保護 43 / 43');
          act('二人で脱出',()=>{f.saved=43;f.captain=true;done()});
        }
        break;
      }
      case 'shadow':{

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

            act('行灯を消す',()=>{f.shadow='lamp';next(2,'刀が影から抜けた！');},true);
            act('影の刀を壊す',()=>{f.shadow='blade';next(2,'刀を砕いた！');});

          }else{
            if(f.shadow==='lamp')pose('lamp',-150,400);
            pose('blade',-150,400);
            fight('sam','柳生十兵衛',done);
          }
        }break;
      }
      case 'spear':{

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
          v.detail='胤舜が槍を穴に差し込む！';
            act('回転壁を回す',()=>{next(3,'自分の槍が背後から出た！');},true);

          }else{
            pose('hole_2',868,307,'hole',78);
            fight('monk','宝蔵院胤舜',()=>{f.bells=m;done()});
          }
        }break;
      }
      case 'castle':{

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
          hint('空き地','そこからはまだ射線が通っている。');
        }else if(p===3){
          fight('king','織田信長',()=>{t.left=3;next(4)});
        }else if(p===4){
          v.detail='落とし先　団地　／　太鼓で行き先を変えられる';
          act('無人の本丸へ',()=>{f.castle=true;next(5)},true);
          for(const label of ['団地に残す','待つ'])act(label,()=>{
            t.left--;
            if(t.left===0){
              t.retries=(t.retries||0)+1;t.left=3;
              t.note='間に合わなかった。落下予告から再開。';
            }else t.note='天守が団地へ迫る。残り '+t.left+' 手！';
          });
        }else if(p===5){
          fight('king','織田信長',()=>next(6));
        }else act('番所へ戻る',()=>{f.nobunaga={retries:t.retries||0};done()});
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
    const s=v.scene||{};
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
    c.restore();
  }
  return {compile,play,draw};
})();
