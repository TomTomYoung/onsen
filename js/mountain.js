'use strict';
const Mountain = (() => {
  const maps = Object.keys(Ridges);
  const zones = {lodge:[1120,560,'旧ひなた温泉旅館 ・ 玄関広間'],grotto:[1120,560,'轟ヶ渓谷 ・ 滝裏の洞窟']};
  // The art is anchored at the foot of each flight, not the map marker.
  // Keep these bounds in world coordinates for the renderer and both maps.
  const stairs = {};
  const segments = {};
  for (const [i,map] of maps.entries()) {
    const area = Ridges[map];
    stairs[map] = {
      north: {width:178, height:197, bottom:area.north[1]+26},
      south: {width:178, height:197, bottom:area.south[1]+114},
    };
    zones[map] = [2880,2400,'裏山 '+(i+1)+'/3 ・ '+area.title];
    segments[map] = area.lanes.flatMap(line => line.slice(1).map(([x,y],j) => {
      const [a,b] = line[j];
      return [Math.min(x,a),Math.min(y,b),Math.max(x,a),Math.max(y,b)];
    }));
  }
  const has = map => Object.hasOwn(zones,map);
  function pass(map,x,y) {
    if (rooms[map])return x>137 && x<919 && y>=250 && y<658;
    if (!Ridges[map]) return x>156 && x<964 && y>(map==='lodge'?202:231) && y<493;
    const radius = map==='trail' && x>=1336 && x<=1544 ? 49 : 82;
    for (const [a,b,c,d] of segments[map]) {
      if (x<a-radius || x>c+radius || y<b-radius || y>d+radius) continue;
      if ((x-clamp(x,a,c))**2+(y-clamp(y,b,d))**2<radius**2) return true;
    }
    return false;
  }
  // One fixed encounter id per territory. A different visitor can occupy it at night.
  // The last column assigns a usable battlefield object independently of species.
  const packs = {
    woods:[
      [1440,1930,0,1],[1000,1420,2,0],[1900,620,4,2],
      [450,2000,3,0],[450,1480,5,3],[210,1070,0,2],[600,700,3,0],
      [870,530,2,1],[1380,210,1,3],[1960,1810,1,2],[2290,1610,6,3],
      [2530,1930,6,2],[2530,1370,4,1],[2680,855,3,0],[2110,900,5,1],
    ],
    trail:[
      [828,1770,7,5],[829,1118,8,6,'a'],[1736,1405,12,4,'b'],[2024,834,11,7,'c'],
      [281,2190,9,7],[445,1690,10,6],[400,1240,9,5],[198,740,11,5],
      [824,390,12,4],[1688,1028,10,6],[2490,1020,7,4],[2540,340,12,6],
      [2530,1940,8,7],[2100,2130,10,7],[2024,373,13,5],
    ],
    vents:[
      [560,1870,14,8],[1470,1190,17,9],[2350,590,18,10],
      [240,1640,15,8],[560,1090,16,9],[245,604,17,8],[940,495,14,9],
      [1320,914,13,10],[1420,2120,15,8],[1890,1710,16,9],[2140,1420,18,10],
      [2440,2180,19,10],[2620,1310,20,9],[1790,435,19,10],[2670,360,20,10],
    ],
  };
  const treasure = {
    woods:[[1240,1780],[210,2190],[210,890],[600,475],[1000,825],[1590,210],[1750,1610],[2730,2150],[2520,225]],
    trail:[[1094,694,'milk'],[1686,1162,'fund'],[2046,1713,'gloves'],[195,2190],[198,480],[980,210],[2690,825],[2530,2130],[1830,1880]],
    vents:[[240,1990],[245,335],[560,1380],[940,860],[1650,2120],[2220,2180],[2620,1050],[1790,270],[2670,215]],
  };
  const secrets = {
    woods:[[450,2190,'切り株の地下室','子供の字で「おとな立入禁止」。その下に「牛乳があまったので、のんでください」と書き足してある。'],
      [1000,530,'廃バスの車庫','落ち葉の下から、ひなた湯の送迎バス専用と書かれた車止めが出てきた。'],
      [1190,210,'狐の抜け道','小さな鳥居が並んでいる。裏から見ると、一つだけ狐の顔が彫られていた。'],
      [2530,2150,'冷蔵庫の裏','扉を外した冷蔵庫の裏に、落とし物の小銭入れが挟まっていた。']],
    trail:[[445,2180,'カワセミの巣穴','岸壁の横穴から青い鳥が飛び出した。足元の仕掛け箱に小銭が残っている。'],
      [198,1040,'崖下の作業道','落石の陰に、岩を削った階段が続いていた。工具袋が引っ掛かっている。'],
      [2690,340,'水門裏の物置','棚には古い水位の記録と、密漁者が置いていった弁当箱。']],
    grotto:[[902,268,'滝裏の横穴','水しぶきの奥に乾いた横穴がある。岩のくぼみから古い銀貨が出てきた。']],
    vents:[[245,860,'湯の花の採石場','板をどかすと一面に真っ白な結晶。木箱のふたに、採掘場で使っていた小銭が残っている。'],
      [1650,1710,'埋まった足湯','積もった葉を払うと、お湯が湧き出した。ベンチの下に栓のついた牛乳がある。'],
      [2620,2180,'廃線の整備坑','作業灯をつけると、壁一面に歴代の赤いゴンドラの写真が並んでいた。']],
    lodge:[[227,240,'帳場の隠し金庫','古い宿帳に挟まっていた鍵で金庫を開けた。売上袋にひなた湯の回数券と小銭が残っていた。']],
  };
  const rooms={};
  const finds=[
    [380,258,'子供たちの備蓄'],[674,273,'運転席'],[528,255,'小さな鳥居'],[790,285,'冷蔵庫の裏'],
    [675,267,'崖の横穴'],[222,285,'工具袋'],[864,257,'棚の弁当箱'],[186,266,'銀の器'],
    [267,252,'湯の花の木箱'],[720,265,'足湯のベンチ'],[401,253,'整備記録'],[528,259,'帳場の金庫'],
  ];
  Object.entries(secrets).forEach(([parent,rows])=>rows.forEach(([x,y,label,line])=>{
    const index=Object.keys(rooms).length,key='hidden'+parent+x;
    rooms[key]={index,x,y,label,line,parent,find:finds[index]};
    zones[key]=[1056,704,label];
  }));
  // The upper end releases the ladder or opens the gate. Both ends then work.
  const shortcuts = [
    ['森の吊り梯子',['woods',1330,1780],['woods',1600,1350]],
    ['旧バス道',['woods',1000,1030],['woods',2260,450]],
    ['河原の渡し舟',['trail',828,2110],['trail',2040,1600]],
    ['水車の作業梯子',['trail',2040,1248],['trail',2320,340]],
    ['送湯管の点検路',['vents',750,1680],['vents',2040,710]],
    ['山頂直通ロープウェイ',['woods',1690,2040],['vents',2580,1700]],
  ];
  const descriptions = [
    '丸太を渡った先に、渓谷へ続く登山道が見える。','すべり台の下にタイヤが積んである。猿の足跡が東へ続いている。',
    '幹に蜜が塗ってある。朝早くに来れば、カブトムシが集まりそうだ。','秘密基地の壁に、今夜六時集合とスプレーで書いてある。',
    '行き先は「旧ひなた温泉旅館」。運転席の窓から、山頂の赤いゴンドラが見える。','家電の山に、さっき運び込んだばかりのブラウン管テレビがある。',
    '石の狐が二匹。片方だけ、口に赤い鈴をくわえている。','','',
    '','魚影が滝の方へ消えた。水車小屋の裏からも川を渡れそうだ。','水車の軸に切れた網が巻きついている。',
    '生け簀の底に、大きな魚が食い破った穴がある。','','岩の下に古い作業道が見える。西へ回り込めそうだ。','水門の取っ手に「滝壺の水を抜く」と刻んである。',
    '網にはまだ熱が残っている。密漁団が焼いた魚の骨だ。','湯気の切れ目に、源泉へ続く太い送湯管が見えた。',
    '獣の足跡が黄色い粉の上を横切っている。','地面が鳴り、岩の間から熱湯が噴き上がった。','','',
    '管が振動している。元弁はすでに全開だ。','','大木が何本も、源泉の方から一直線になぎ倒されている。',
    '金属の破片に触れると、林の向こうで同じ色の光が瞬いた。',
  ];
  const state = () => S.mountain ??= {loot:[],secrets:[],links:[],bosses:[],flags:{}};
  const night = () => S.time%1440>=1080 || S.time%1440<300;
  const phase = () => night() ? '夜' : S.time%1440<660 ? '朝' : '昼';
  const arrival = map => rooms[map]?[528,535]:Ridges[map] ? [Ridges[map].south[0],Ridges[map].south[1]-(map==='woods'?150:104)] : [560,440];
  const chestKey = (map,i) => treasure[map][i][2] || 'chest-'+map+i;
  function migrate(q) {
    if (!q.ridgeVersion && q.map==='trail') {
      q.x+=576;
      q.y+=528;
      if(q.duel?.cam){q.duel.cam.x+=576; q.duel.cam.y+=528;}
    }
    q.ridgeVersion=1;
    const m=state();
    for (const id of q.taken) if (['gloves','milk','fund'].includes(id) && !m.loot.includes(id)) m.loot.push(id);
    q.gloves ||= m.loot.includes('gloves');
  }
  function task(q) {
    const i=maps.indexOf(q.map);
    if(rooms[q.map])return '光る場所を調べる　／　南口から戻る';
    const destination=i<0?'南口から山道へ':q.step==='downhill'?'南の石段を下りる':
      ['北東の石段から渓谷へ','どちらかの橋を渡り北東へ','送湯管をたどり北東の源泉へ'][i];
    return weekdays[weekday(S.time)]+'曜 '+fmt(S.time)+'　'+destination;
  }
  function species(map,i,base) {
    const zone=maps.indexOf(map);
    if (S.mio.joined && i===1) return [17,18,20][zone];
    if (phase()==='夜' && i%3===0) return [4,9,15][zone];
    if (phase()==='昼' && i%4===0) return [1,10,16][zone];
    return base;
  }
  function visitors(map,add) {
    if (!night()) {
      const day=weekday(S.time), weekend=day>=5;
      if (map==='woods') add('walker',day%2?1100:1960,day%2?1150:1610,weekend?'家族連れ':'登山客','visitor',{who:weekend?'boy':'parent',
        line:weekend?'売店のお菓子、全部お猿さんに持っていかれたんだって。':'梯子は上から下ろすと、次からずっと使えますよ。'});
      if (map==='trail') add('angler',weekend?2490:950,weekend?1480:1502,weekend?'釣り大会の参加者':'釣り人','visitor',
        {who:'parent',line:'滝壺の主が釣り竿ごと持っていった。水門を開けば、あいつも泳げんだろうに。'});
      if (map==='vents' && weekend) add('walker',850,700,'湯巡り客','visitor',{who:'parent',line:'旅館の帳場に、まだ宿帳があるって。'});
    }
    for (const who of [4,17,20,28]) {
      const e=lifeAt(who);
      const site=Ridges[map].sites.find(s=>s[0]===e.event?.mount);
      if (site && e.away) add('resident'+who,site[2]+76,site[3]+45,residents[who].first,'visitor',{who,line:e.label});
    }
  }
  function objects(q) {
    const map=q.map,area=Ridges[map],m=state(),out=[],idx=maps.indexOf(map);
    function add(id,x,y,label,kind,more={}){out.push({id,x,y,label,kind,r:76,...more});}
    function enemy(id,x,y,species,tool,optional=false) {
      if(q.beaten.includes(id)||m.bosses.includes(id)) return;
      const pack=MountainCombat.pack(id,species);
      const size=pack.some(i=>i!==species) ? ' ほか'+pack.length+'体' : pack.length ? ' ×'+(1+pack.length) : '';
      const label=MountainCombat.list[species][0]+size;
      add(id,x,y,label+'と戦う','robot',{species,pack,tool,optional,r:95,alert:['woods10','woods12','trail9','trail14'].includes(id)?58:89});
    }
    const room=rooms[map];
    if(room){
      const [x,y,label]=room.find;
      add('back',528,644,'外に戻る','exit',{main:true});
      add('find',x,y,label,'find',{r:86,found:m.secrets.includes(room.label)});
      return out;
    }
    if (area) {
      add('south',...area.south,['団地へ戻る','森へ戻る','渓谷へ戻る'][idx],'exit',{main:q.step==='downhill',stairs:stairs[map].south});
      add('north',...area.north,['轟ヶ渓谷へ','地獄谷へ','源泉へ'][idx],'stairs',{main:q.step!=='downhill',stairs:stairs[map].north});
      for(const [id,name,x,y,index] of area.sites) {
        if(id!=='lift') add(id,x,y,name,'site',{index,r:88});
      }
      packs[map].forEach(([x,y,base,tool,key],i)=>enemy(key||map+i,x,y,species(map,i,base),tool));
      treasure[map].forEach(([x,y],i)=>{
        const id=chestKey(map,i);
        if(!m.loot.includes(id))add(id,x,y,'宝箱を開ける','chest',{i});
      });
      shortcuts.forEach(([label,foot,top],link)=>{
        for (const p of [foot,top]) if(p[0]===map) {
          const unlocked=m.links.includes(link),upper=p===top;
          add('link'+link+Number(upper),p[1],p[2],label+(unlocked?'':upper?'を開通':'（未開通）'),'link',
            {link,upper,unlocked,to:upper?foot:top,r:85});
        }
      });
      visitors(map,add);
      if(map==='woods'){
        enemy('monkey',2680,554,21,2,true);
        if(night())enemy('gang',450,1100,23,3);
      }
    } else {
      add('outside',560,483,'山道に戻る','exit',{main:true});
      if(map==='grotto')enemy('char',560,276,22,4,true);
      else add('ledger',808,262,'古い宿帳','ledger');
    }
    for(const [x,y,label] of secrets[map]||[])add('hidden'+map+x,x,y,label,'hidden',{found:m.secrets.includes(label),r:63});
    return out;
  }
  function interact(q,n,{go,battle,menu,say,speak,notify}) {
    const m=state(),id=n.id,map=q.map,i=maps.indexOf(map);
    if(n.kind==='robot')return battle(id);
    if(n.kind==='chest'){
      globalThis.FieldSound?.action('chest');
      m.loot.push(id);
      q.taken.push(id);
      if(id==='gloves'){q.gloves=true;return say('作業用の革手袋','装備した。武器と一緒に使える。通常攻撃＋４。');}
      if(id==='milk'||n.i%3===0){S.drinks++;return say('宝箱','牛乳を１本手に入れた。');}
      if(n.i%3===2){q.energy=6;S.drinks++;return say('山の弁当箱','気合が全快した。牛乳も１本入っていた。');}
      const amount=id==='fund'?80:60+30*i;
      S.coins+=amount;
      return say('宝箱',amount+'円を手に入れた。');
    }
    if(id==='outside')return map==='lodge'?go('vents',550,391,0):go('trail',1150,245,0);
    if(id==='north')return go(maps[i+1],...arrival(maps[i+1]));
    if(id==='south'){
      const prev=maps[i-1], [x,y]=Ridges[prev].north;
      return go(prev,x,y+104,0);
    }
    if(n.kind==='link'){
      if(!n.unlocked){
        if(!n.upper)return say(n.label,n.link===5?'山頂駅で電源を入れると、団地の石段からも乗れる。':'山の上側から開通できそうだ。');
        if(n.link===5)globalThis.FieldSound?.action('power');
        m.links.push(n.link);
        return say(shortcuts[n.link][0],n.link===5?'電源が入った。これで団地の石段から山頂駅まで直通だ。':'近道が開通した。もう一度調べると反対側へ移動する。');
      }
      if(n.link===5 && n.upper)return menu('cable');
      return go(...n.to,n.upper?0:2);
    }
    if(n.kind==='hidden')return go(id,...arrival(id));
    if(id==='back'){
      const {parent,x,y}=rooms[map];
      return go(parent,x,y,0);
    }
    if(n.kind==='find'){
      const room=rooms[map];
      if(room.parent==='lodge'&&!m.flags.ledger)return say('帳場の金庫','鍵が掛かっている。広間にあった宿帳を調べてみよう。');
      if(n.found)return say(room.label,'ここは調べ終わった。');
      m.secrets.push(room.label);
      const food=['切り株の地下室','埋まった足湯','水門裏の物置'].includes(room.label);
      if(food)S.drinks+=2;
      else S.coins+=120;
      return say(room.label+'　'+m.secrets.length+'/12',room.line+(food?'　牛乳を２本手に入れた。':'　120円を手に入れた。'));
    }
    if(id==='ledger'){
      m.flags.ledger=true;
      return say('宿帳','最後のページに、団地の住所がずらりと並んでいる。裏表紙に貼ってあった帳場の鍵を手に入れた。');
    }
    if(n.kind==='visitor') {
      if(n.who===4)return shrine(speak);
      const line={17:'蜜を塗っておいたの。航平が狙っていた大きなカブトムシ、今朝もういたのよ。',
        20:'滝の写真を撮ったら、しぶきの向こうに穴が写ったの。あそこ、入れるんじゃない？',
        28:'主人と昔の建物を記録してるの。送迎バスまで残ってるなんてね。'}[n.who];
      return say(n.label,line||n.line);
    }
    if(id==='falls')return go('grotto',...arrival('grotto'));
    if(id==='inn')return go('lodge',...arrival('lodge'));
    if(id==='shrine' && Party.has(4))return shrine(speak);
    if(id==='camp')return menu('camp');
    if(id==='shop'){
      if(!m.bosses.includes('monkey'))return say('売店のおばちゃん','お菓子も牛乳も、袋ごと大きな猿に持っていかれたよ。東の道を下っていったんだけどねえ。');
      return menu('milk');
    }
    if(['pool','eggs','bbq'].includes(id)){
      q.hp=q.max;q.energy=6;
      return say(n.label,'ひと休みして、体力と気合が全快した。');
    }
    if(id==='base' && q.beaten.includes('gang'))return say(n.label,'半グレたちは逃げ出した。壁に書かれた集合時間には大きくバツがついている。');
    return say(n.label,descriptions[n.index]);
  }
  function shrine(speak) {
    const m=state();
    if(m.flags.bell)return speak([['香織','二匹とも、ちゃんと鈴を返してくれたわね。']]);
    m.flags.bell=true; S.drinks+=2;
    speak([['香織','その赤い鈴、ちょっと鳴らしてくれる？　狐の口にある方。'],
      ['用務員','ちりん。……反対側からも、ちりん。'],
      ['香織','やっぱり。片方隠して、私が探し回るのを見てたのね。'],
      ['森の稲荷社','二匹の狐の足元に、牛乳が１本ずつ置かれていた。牛乳を２本手に入れた。']]);
  }
  function win(q,d,notify,say){
    const m=state();
    for(const u of d.units)if(u.role==='friend' && (u.id!==0 || q.kind==='hike'))S.bonds[u.id]++;
    q.beaten.push(d.id);q.ignore=null;
    S.coins+=d.reward;
    if(d.stolen){S.coins+=d.stolen;}
    if(d.id==='monkey'||d.id==='char'){
      m.bosses.push(d.id);
      if(d.id==='monkey')return say('売店のおばちゃん','それ、うちの仕入れ袋！　ありがとう。これでまた売店を開けられるよ。');
      S.drinks+=3;
      return say('滝壺の主','主は網を引きちぎって滝の向こうへ帰っていった。釣り人からお礼に牛乳を３本もらった。');
    }
    notify((d.escorts.length ? '敵を全滅させた！' : d.name+'を倒した！')+'　＋'+d.reward+'円');
  }
  return {zones,rooms,maps,stairs,has,pass,packs,treasure,secrets,shortcuts,state,phase,night,migrate,arrival,task,objects,interact,win};
})();
