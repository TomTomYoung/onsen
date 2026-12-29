'use strict';
// Interactive beats in resident stories. Only plain data lives in run. Each
// render rebuilds the input handlers so saves, rewinds and previews are isolated.
const EpisodeGames=(()=>{
  const forts=['東・影御殿','西・二天島','南・十文字槍堂','北・安土城'];
  const count=x=>x.toString(2).split('1').length-1;
  function view(step,run){
    const f=run.flags, t=run.task??={phase:0}, p=t.phase;
    const v={...step,options:[],solution:0,focus:'wide',badges:[]};
    const answer=[];
    const ask=(body,...badges)=>{v.body=body;v.badges=badges};
    function opt(label,fn,good=false){
      if(good)v.solution=answer.length;
      answer.push(fn); v.options.push([label]);
    }
    function done(){delete run.task;run.pos++}
    function go(n){run.next=n-1;run.leave=true;done()}
    function phase(i){t.phase=i;delete t.note}
    function sequence(list){
      const [title,label,alt,hint]=list[p];
      ask(t.note||title,...list.map((row,i)=>(i<p?'済　':i===p?'▶　':'　')+row[1]));
      const yes=()=>p+1===list.length?done():phase(p+1);
      if(alt&&p%2)opt(alt,()=>t.note=hint);
      opt(label,yes,true);
      if(alt&&!(p%2))opt(alt,()=>t.note=hint);
    }
    switch(step.task){
      case 'witnesses':{
        const seen=t.seen??=[];
        if(t.speaker!=null){
          const [who,body]=step.people[t.speaker];
          v.who=who;v.body=body;v.options=[['次へ']];
          doneTalking();
        }else{
          ask('最後に覚えていることを聞く');
          step.people.forEach(([who],i)=>{
            if(!seen.includes(i))opt(who,()=>{t.speaker=i;seen.push(i)});
          });
        }
        function doneTalking(){
          answer.push(()=>{delete t.speaker;if(seen.length===step.people.length)done()});
        }
        break;
      }
      case 'invitation':
        ask('朔が玄関で待っている。台所からだしの匂いがする。');
        opt('お邪魔します',()=>{f.dinner=true;done()});opt('また今度',()=>{delete f.dinner;done()});break;
      case 'homeSpell':
        ask(t.note||'玲子「先に会っておきたい人がいる」','移動呪文　ルーラ');
        opt('うち',done,true);opt('王都',()=>t.note='玲子「兵隊に見つかっちゃう」');
        opt('魔王城',()=>t.note='玲子「その前に会わなきゃいけない奴がいる」');break;
      case 'seats':{
        const left=3-(t.failed||0);
        const seats=[1,2,3,4];
        ask(t.note||['通学帽をかぶった悠介の席は？','紫乃はどの席に座る？','この並びで撮影する？'][p],
          ...seats.map(n=>n+'　'+(t.a===n?'悠介':t.b===n?'紫乃':'空席')));
        v.ceiling=3-left;
        v.move=[['H',t.a?238+158*(t.a-1):118,t.a?390:440],['F',t.b?238+158*(t.b-1):826,t.b?390:441,'F-']];
        v.detail=(t.sample?'見本　紫乃・空・悠介・空　時計　３ ← → ９':'いまの部屋　時計　９ ← → ３')+'　残り '+left+' 回';
        if(t.sample){
          v.move=[['F',238,390,'F-'],['H',554,390]];
          ask('見本を確認中','１　紫乃','２　空席','３　悠介','４　空席');
          opt('いまの部屋',()=>{t.sample=false});
          break;
        }
        if(p<2)for(const n of seats){
          if(t.a!==n)opt('席 '+n,()=>{t[p?'b':'a']=n;phase(p+1)},n===(p?4:2));
        }
        else opt('撮影',()=>{
          if(t.a===2&&t.b===4)return done();
          t.failed=(t.failed||0)+1;t.a=t.b=null;phase(0);
          if(t.failed===3){t.failed=0;t.note='天井が落ちた。座席を選ぶ直前からやり直す。'}
          else if(!t.hint){t.hint=true;t.note='紫乃「悠介君。そっちの写真、３はどっちにある？」'}
          else t.note='✕　天井が一段下がった。';
        });
        opt('見本',()=>{t.sample=true});
        if(p)opt('座り直す',()=>{phase(0);t.a=t.b=null});
        break;
      }
      case 'statues': sequence([
        ['石像の肩に残った手形を数える','四つの像を追う','二つの像を追う','二人分の手が載っているのは、どっちだ？'],
        ['糸が一本切れた。重くて走れない','香織に回り道を頼む','走って追う','足が地面を離れない。もう一方の道を塞ごう。'],
        ['鬼が止まった。双子に背中を向ける','背を寄せる']
      ]); break;
      case 'twins':sequence([
        ['双子が手を伸ばしている','鬼に背を寄せる','正面に立つ','二人とも鬼の背中にいる。'],
        ['手が届くところまで腰を落とす','しゃがむ','立ち上がる','背中が高すぎて、手が届かない。']
      ]);break;
      case 'bus':{
        const hp=t.door??3;
        ask(['前扉へ二人が同時に突っ込んでくる！','一人が窓に手をかけた！','狩野が扉に体をぶつける！'][p],
          '扉　'+('■'.repeat(hp)+'□'.repeat(3-hp)),'吉乃　'+['乗車','座席へ','悠太を保護'][p]);
        ['扉を押さえる','窓の手を払う'].forEach((s,i)=>opt(s,()=>{
          t.door=hp-(i===p%2?0:2);
          if(t.door<=0){f.broken=true;go(7)}
          else if(p===2){f.front=true;go(8)}
          else phase(p+1);
        },i===p%2));
        break;
      }
      case 'army':
        ask('号令が出る。どちらの連携を崩す？','杏　号令','源　積み木','兵隊　待機');
        opt('杏を止める',()=>{f.army='杏';phase(1)});
        opt('源を止める',()=>{f.army='源';phase(1)});
        if(p){
          answer.length=v.options.length=0;
          const shield=f.army==='源';
          ask(shield?'積み木が倒れた。兵隊が一斉に撃ってくる！':'号令が途絶えた。兵隊が止まっている。',shield?'源　転倒':'杏　沈黙',shield?'積み木　使用可':'連携　解除');
          opt(shield?'積み木を盾に進む':'録音を止める',done);
          opt('狙いを変える',()=>phase(0));
        }
        break;
      case 'search':{
        // Use unscaled, active exploration time. No wall-clock deadline in a save.
        f.searchMs??=0;
        const rooms=['居住棟','渡り廊下','別棟','階段','地下搬送機'];
        const links=[[3,1],[0,2],[1],[4,0],[3]];
        const clues=['足元に小さな箱が落ちている。','向こうにも建物がある。','どの部屋も空だ。','手すりの下に笑美の手提げがある。','搬送機の陰に人がいる。'];
        v.move=[['H',[348,555,804,210,470][p],[390,332,400,320,378][p]]];
        v.place=rooms[p];
        ask(t.note||clues[p],...rooms.map((s,i)=>(i===p?'▶ ':'')+s));
        if(p===4)opt('声を掛ける',()=>{f.late=f.searchMs>=60000;f.metEmi=true;done()});
        for(const i of links[p])opt(rooms[i]+'へ',()=>phase(i));
        if(p!==4)opt('調べる',()=>{t.note=['蓋の隅に卵焼きの焦げた端。階段へ急ごう。','奥から夕方の放送が聞こえる。','空の部屋に古い募集のビラが残っている。','持ち手の糸が地下へと続いている。'][p]});
        break;
      }
      case 'orders':{
        const jobs=['仕込み','飴','包装'],people=['菓子職人','老人','斉'];
        ask(t.note||('注文票 '+(p+1)+'　'+jobs[p]+'を頼む相手は？'),...jobs.map((s,i)=>s+'　'+(i<p?people[i]:'未')));
        ['老人','斉','菓子職人'].forEach(s=>opt(s,()=>{
          if(people[p]!==s)t.note='その人の担当は'+jobs[people.indexOf(s)]+'だ。'+jobs[p]+'を頼み直す。';
          else if(p===2)done();else phase(p+1);
        },people[p]===s)); break;
      }
      case 'broadcast':{
        const turns=[
          ['放送室','声明を読む','回答期限を読む'],
          ['蘭　装甲兵が無線を取った','体当たり','持ち上げる'],
          ['放送室','釈放要求を読む','中継を切る'],
          ['蘭　無線の応答が途絶えた。奥に二十人','パネルに接近','階段へ戻る'],
          ['蘭　閉じた展示パネル','持ち上げる','体当たり'],
          ['蘭　非常階段に救護員がいる','二十人を誘導'],
          ['蘭「もう少しだけ、延ばして！」　悠介「……要求は、次の通りであります」','同じ行を読み直す','回答期限を読む'],
          ['蘭　車いすが通れない','展示台を動かす','パネルを戻す'],
          ['蘭　通路がつながった','残り二十人を誘導']
        ];
        const [q,right,wrong]=turns[p];
        v.move=[['swat',668,362,p>1?'swat^':'swat',112],['F',p<4?490:p<7?554:690,402,'F',103]];
        v.place=[0,2,6].includes(p)?'放送室　悠介':'十二階・蘭';
        ask(t.note||q,p===0||p===2||p===6?'悠介　放送中':'蘭　十二階','保護　'+(p<6?0:20)+' / 40','原稿　残り '+(p===0?3:p<3?2:1)+'枚',p<6?'電池　■■■':'電池　■');
        const miss=()=>{t.note='避難が止まった。'+q};
        if(wrong&&p%2)opt(wrong,miss);
        opt(right,()=>{if(p===8){f.saved=40;done()}else phase(p+1)},true);
        if(wrong&&p%2===0)opt(wrong,miss);
        break;
      }
      case 'visits':{
        f.visits??=[];
        ask(p?'室内の明かりを確かめてもらう':'連絡札が足りない。次はどちらの玄関へ？',
          ...['階段側','廊下の奥'].map(s=>s+(f.visits.includes(s)?'　点灯':'　未確認')));
        if(p)opt(t.home+'の呼び鈴',()=>{f.visits.push(t.home);if(f.visits.length===2)done();else phase(0)});
        else for(const s of ['階段側','廊下の奥'])if(!f.visits.includes(s))opt(s,()=>{t.home=s;phase(1)});
        break;
      }
      case 'stage':{
        const m=t.open||0,a=t.arrived||0;
        ask(t.note||['みんな、舞台の上にいれば元に戻れるから！','七人がそろった。箱の外へ合図を送る。'][p],
          ...[1,2].map(i=>(i===1?'左牢':'右牢')+'　'+(a&i?'空':m&i?'開':'閉')),'舞台　'+((t.koito?1:0)+3*count(a))+' / 7');
        v.move=['star','guy','school','acto','W','suit'].map((key,i)=>{
          const side=i<3?1:2;
          return [key,a&side?244+i*92:(side===1?130:805),a&side?315:275+i%3*65];
        });
        if(p&&!t.koito){
          ask('六人が舞台に上がった。小糸が階段の下で待っている。');
          opt('小糸に声を掛ける',()=>{t.koito=true;t.note='小糸「先生も来るよね？」　千景「すぐ後ろにいるよ」'});
        }else if(p){
          opt('拍手を二回',()=>t.note='返事がない。小糸がたたいたのは何回だった？');
          opt('拍手を三回',done,true);
        }else [1,2].forEach(i=>{
          if(!(a&i))opt((i===1?'左':'右')+(m&i?'の三人を誘導':'の牢を開ける'),()=>{
            if(m&i){t.arrived=a|i;if(t.arrived===3)phase(1)}else t.open=m|i;
          });
        });
        break;
      }
      case 'seatsLive':
      case 'gates':{
        const gates=step.task==='gates', names=gates?['左門','正門','右門']:['左の席','右の席'];
        const m=t.mask||0,all=count(m)===names.length;
        ask(gates?(all?'増援が止まった。まだ兵がリサをかばっている。':'門が開いている限り、増援が来る！'):'栞が悪魔を引きつけている。客を出口へ！',
          ...names.map((s,i)=>s+'　'+(m>>i&1?(gates?'閉鎖':'避難済'):(gates?'増援':'客'))));
        names.forEach((s,i)=>{if(!(m>>i&1))opt(s+(gates?'を閉じる':'の椅子を引く'),()=>{
          t.mask=m|1<<i;
          if(!gates&&count(t.mask)===2){f.guests=2;done()}
        })});
        if(gates)v.move=[['knight',m&1?142:386,412],['knight_2',m&4?880:762,397]];
        // Whichever chair the player pulled first, its occupant goes first.
        else if(m)v.move=m&1?[['guy',474,659]]:[['W',587,659]];
        if(all)opt('元「退け」',()=>{f.gates=m;done()});
        break;
      }
      case 'ring':
        ask(p?(f.refused?'指輪が机に落ち、機械の手が拾った。':'右手が引っ込んだ。落ちた指輪を機械の手が拾った。'):'紬「取らないで。私、渡すつもりないから」',
          '左　機械の手'+(p?'　◎':''),'右　紬の手'+(!p?'　◎':''));
        opt('指輪を受け取る',()=>{if(p){f.ring=true;done()}else phase(1)});
        if(!p){v.cancel=1;opt('Ｓ　断る',()=>{f.refused=true;phase(1)},true)}
        break;
      case 'letters':{
        const y=t.year??1;
        ask(t.note||('誕生日の便り　'+y+' 年目　／　十二年分を照合する'),
          '詩集　'+y+'年目','封筒　'+y+'年目・未開封','便り　'+y+'年目');
        v.detail=y===1?'階段を降りたら…　　封はそのまま　　誕生日の献立':'志津ちゃんへ　　同じ日の消印　　明るい近況';
        opt('前年',()=>{t.year=y===1?12:y-1;delete t.note});
        opt('翌年',()=>{t.year=y%12+1;delete t.note});
        opt('三点を照合',()=>{if(y===1){f.letter=y;done()}else t.note=y+'年目にも封が。最初の誕生日の控えを見よう。'},y===1);
        break;
      }
      case 'camera':{
        const m=t.window||0,n=count(m);
        v.move=[['camera',p?400:360+(t.lens||0)*100,p?400:325]];
        ask(t.note||'円盤の窓へカメラを向ける',...['左','中央','右'].map((s,i)=>s+'　'+(m>>i&1?'収録':'未収録')));
        v.detail='出演料　家賃一年分 × '+(p?f.audience:n)+' 人';
        if(p)opt('請求する',done);
        else{
          ['左','中央','右'].forEach((s,i)=>opt(s+'の窓',()=>{
            t.note=(m>>i&1)?'同じ顔だ。人数は増えない。':'新しい顔が映った。出演料が加算された。';
            t.window=m|1<<i;t.lens=i;
          },n===i&&i<2));
          if(n>=2)opt('カメラを引く',()=>{f.audience=n*1000;phase(1);t.note='何列もの窓が一度に映った！'},true);
        }
        break;
      }
      case 'forts':{
        const m=f.forts||0;
        ask('番所　体力回復　／　次の行き先は？',...forts.map((s,i)=>s[0]+(m>>i&1?'　済':(f.paths>>i&1)?'　近道':'　未')));
        if(m===15)opt('中庭へ戻る',()=>go(16));
        else forts.forEach((s,i)=>{if(!(m>>i&1))opt(s,()=>go(12+i))});
        break;
      }
      case 'fortEntry':{
        const i=run.ch-11;
        ask(forts[i]+'　番所への近道を開けた。', '撃破　'+count(f.forts||0)+' / 4');
        opt('先へ進む',()=>{f.paths|=1<<i;done()});
        opt('番所に戻る',()=>{f.paths|=1<<i;go(11)});
        break;
      }
      case 'trial':
        EpisodeTrials.play(step,run,v,ask,opt,done,go);
        break;
      case 'slope':{
        const y=[420,346,272][p];
        v.move=[['H',480,y,'H+',92]];
        if(p<2){
          t.remaining??=12000;
          ask(p?'運搬台の縁が手に届く！':'車輪が溝にはまった。左右の列が開いた！','定刻まで','中央の通路');
          opt(p?'飛び乗る':'中央を走る',()=>phase(p+1),true);
          opt('飛び乗らずに待つ',()=>go(6));
          v.timer=t;v.timeoutIndex=1;
        }else{
          ask('台が傾いて車輪が溝を抜けた。坂の下は空いた。誰に声を掛ける？','運搬台　乗車','澄子　999勝');
          opt('三つ子を呼ぶ',()=>go(8));opt('役員に止めてもらう',()=>go(7));
        }
        break;
      }
      case 'ringMatch':{
        const a=t.a??2,b=t.b??2,throwing=!!t.throwing;
        v.move=[['F',p===1?509:p===2?408:337,379,p===2?'F^':'F',105],
          ['wres',p===1?449:p===2?470:604,384,p===1?'wres^':'wres',158]];
        const bars=n=>'◆'.repeat(n)+'◇'.repeat(2-n);
        ask(t.note||'耕は打撃を返す構えだ。','梢　'+bars(a),'耕　'+bars(b));
        if(p===0){
          v.detail=throwing?'耕は腰を落として投げを待っている':'耕が両腕を上げて打撃を待っている';
          ['投げ','打撃'].forEach((s,i)=>opt(s,()=>{
            t.throwing=!throwing;
            if(i===Number(throwing)){phase(1);t.note='耕の背中がついた。今だ！'}
            else {phase(2);t.note='返された！　梢の両肩がマットにつく。ワン、ツー……'}
          },i===Number(throwing)));
        }else if(p===1){
          opt('押さえ込む',()=>{
            if(!b){f.pin=true;done()}
            else {t.b=b-1;phase(0);t.note='ワン、ツー……耕が肩を上げた！'}
          });
          opt('離れる',()=>phase(0));
        }else if(p===2){
          if(a)opt('肩を上げる',()=>{t.a=a-1;phase(0);t.note='カウントが止まった！'});
          opt('耐える',()=>{phase(3);t.note='スリー！　梢の両肩がついた。'});
        }else opt('試合をやり直す',()=>{run.task={phase:0}});
        break;
      }
      case 'sumo':
        v.move=[['H',p===1?668:762,p===1?302:397]];
        ask(t.note||'重吉が軍配を返した。',p?'畳と俵の継ぎ目':'俵の外','取り直し　'+(t.resets||0));
        if(p){
          opt('澄子を呼ぶ',()=>{f.callMother=true;go(14)});
          opt('見届ける',()=>go(13));
        }else{
          opt('継ぎ目へ',()=>phase(1));
          opt('見届ける',()=>go(13));
          opt('息子を呼ぶ',()=>phase(2));
        }
        if(p===2){
          answer.length=v.options.length=0;
          ask('誰に声を掛ける？');
          ['花屋','消防団員','バレエ教師'].forEach(s=>opt(s,()=>{
            phase(0);t.resets=(t.resets||0)+1;t.note=s+'が手を緩めた。澄子「手ぇ抜くんじゃないよ」　取り直し！';
          }));
        }
        break;
      case 'prints':case 'wide':{
        const wide=step.task==='wide';
        const d=f.darkroom??={left:wide?10:30,wide,last:wide?50:30};
        const i=60-d.left;
        const shown=d.sheet?i:d.last;
        v.move=[['reel',480,272,'reel',shown<50?1:shown===50?2:shown<59?3:4]];
        const desc=i=>i===60?'誰もいない階段':i>=59?'父が枠を出た':i>50?'父が走っている':i===50?'初めて父の顔が見えた':i===49?'一階へ下りた':'箪笥で顔が見えない';
        const title=d.sheet?'第'+i+'枚　'+desc(i):'焼き枠　'+(d.wide?'全景':'左右に覆い');
        ask(!d.sheet&&d.left===1&&!d.wide?'残り1秒 → 0秒　この先は焼き直せません':!d.sheet&&i===30?'30秒 → 29秒　試し焼きでも一秒進みます':t.note||title,'残り '+d.left+' 秒',d.sheet||'未露光','渡した紙　'+d.last+' 枚目');
        v.detail='母「'+(d.last>=51&&d.wide&&!f.sawRun?'あの人、こっちに走ってきたのね。':d.last>=50?'顔が見えたわ。':'もう、お父さんの顔、見えた？')+'」';
        if(d.wide&&d.last>=51&&!f.sawRun){
          ask('母「あの人、こっちに走ってきたのね」','残り '+d.left+' 秒','渡した紙　'+d.last+' 枚目');
          opt('母とうなずき合う',()=>{f.sawRun=true;delete t.note});
          break;
        }
        if(d.last>31&&d.last<49)v.detail='';
        if(d.last===49)v.detail='暗室の外　母「……まだ？」';
        if(d.sheet==='露光済み')opt('乾かす',()=>{d.sheet='乾燥済み';delete t.note});
        else if(d.sheet==='乾燥済み')opt('手渡す',()=>{
          d.last=i;delete d.sheet;
          if(i>=50)f.fifty=true;
          if(!d.left)return go(9);
          t.note=i+'枚目を母に渡した。'+desc(i)+'。';
        });
        else{
          if(wide&&d.left===1)opt('最後の一枚を母へ',()=>{d.mother=true;done()});
          else opt('この枠で焼く',()=>{
            d.left--;
            if(i===30){d.sheet='露光済み';delete t.note;return}
            d.last=i+1;
            if(d.last>=50)f.fifty=true;
            if(!d.left)return go(9);
            t.note=d.last+'枚目　乾燥して母に渡した。'+desc(d.last)+'。';
          });
          if(!wide){
            opt('覆いを外してネガを見る',()=>{d.wide=true;go(11)},i===50);
            opt('母に残りを預ける',()=>go(7));
          }else opt('誕生日に続きを焼く',()=>{d.later=f.later=true;go(7)});
          opt('写真の確認',()=>t.note='第'+d.last+'枚　'+desc(d.last)+'。');
        }
        break;
      }
      case 'duel':{
        const {id,stats,defend,strike,tell}=step;
        // A double encounter is one saved battle. Defeating A changes the
        // active opponent without resetting the player's damage or controls.
        const second=step.partner&&t.phase===1;
        if(step.partner){
          v.partner={...step.partner,hp:second?t.hp:stats.max};
          if(second){
            v.foe=step.partner.foe;
            v.cast=step.partner.afterFirst;
            v.effectMs=310;
          }
        }
        const hp=t.hp??stats.hp,life=t.life??(id==='30.31'?f.duelLife??90:90),energy=t.energy||0;
        v.stats={...stats,hp:second?0:hp,life,energy};
        const first=id==='30.30',floor=first?50:0;
        const large=id==='9.2'&&f.army==='源';
        const combo=id==='21.3'&&!t.stopped;
        const loss=combo?55:large?18:34;
        const power=energy?(['30.6','19.2','24.13'].includes(id)?100:50):20;
        if(t.anim){
          v.attack=true;v.counter=t.anim!=='hit';v.impact=v.counter?'lead':step.foe;
          v.ranged=v.counter&&step.ranged;
        }
        const damage=(amount,cost,charge,msg)=>{
          t.anim=cost?'hurt':charge?'guard':'hit';
          t.hp=Math.max(floor,hp-amount);
          t.life=Math.max(0,life-cost);
          t.energy=charge;
          t.note=msg;
          if(!t.hp&&step.partner&&!second){
            t.phase=1;t.hp=stats.max;t.note=step.partner.enemy+'が続けて殴りかかってきた！';
            delete t.anim;
            return;
          }
          if(t.hp<=floor){if(first)f.duelLife=t.life;f.lastLife=t.life;done()}
        };
        if(!life){
          ask('倒れた。戦闘開始時点からやり直す。');
          opt('構え直す',()=>{if(id==='30.31'){delete f.duelLife;go(30)}else run.task={phase:0}});
          break;
        }
        ask(t.note||tell);
        if(!energy&&t.note)v.detail=tell;
        if(energy){
          opt(strike,()=>damage(power,0,0,strike+'！　敵に '+power+' のダメージ。'));
          if(id==='30.31')opt('攻撃を続ける',()=>damage(Math.max(0,hp-1),0,0,'ヨシオが踏みとどまった！'));
          if(life<90)opt('立て直す',()=>{t.life=Math.min(90,life+35);t.energy=0;t.note='体勢を戻した。'});
        }else{
          const guard=()=>{
            if(combo){t.stopped=true;f.wolf='gong'}
            damage(0,0,1,'攻撃を止めた。今なら動ける！');
          };
          opt(combo?'ゴングを外す':id==='21.3'?'拳をかわす':defend,guard);
          if(combo)opt('小狼を先に倒す',()=>{
            f.wolf='pup';t.stopped=true;damage(0,10,1,'セコンドを倒した。追加攻撃が止まる！');
          });
          opt('正面から攻める',()=>{
            const block=id.startsWith('30.');
            damage(block?0:Math.min(20,hp-floor-1),loss,0,(combo?'ゴングが鳴った。追加の一撃！　':'被弾！　')+'HP −'+loss);
          });
        }
        break;
      }
      default:throw Error('Unknown story action '+step.task);
    }
    v.act=i=>{answer[i]();v.afterAction?.()};
    return v;
  }
  function draw(ctx,step){
    const {badges,detail,ceiling}=step;
    if(!badges)return;
    if(step.trial)EpisodeTrials.draw(ctx,step);
    ctx.save();
    if(ceiling!=null){
      const y=82+ceiling*57;
      ctx.fillStyle='#252338';ctx.fillRect(0,0,960,y);
      ctx.fillStyle='#bd6d51';ctx.fillRect(0,y,960,5);
      ctx.fillStyle='#e2b880';
      for(let x=0;x<960;x+=40)ctx.fillRect(x,y-12,22,12);
    }
    ctx.textAlign='center';ctx.textBaseline='middle';
    function label(x,y,w,s,c){
      ctx.fillStyle='rgba(13,22,45,.93)';ctx.fillRect(x,y,w,37);
      ctx.fillStyle=c;ctx.fillRect(x,y,4,37);
      ctx.font='bold 19px sans-serif';ctx.fillText(s,x+w/2,y+19,w-15);
    }
    const w=Math.min(265,900/badges.length);
    badges.forEach((s,i)=>label(484+w*(i-badges.length/2),74,w-8,s,/済|点灯|閉鎖|▶|◎/.test(s)?'#79f4cf':'#fff1c8'));
    if(detail)label(150,119,660,detail,'#b9e9ff');
    if(step.timer)label(330,119,300,'残り '+Math.ceil(step.timer.remaining/1000)+' 秒','#fdd890');
    ctx.restore();
  }
  return {view,draw};
})();
