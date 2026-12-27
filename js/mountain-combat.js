'use strict';
const MountainCombat = (() => {
  // Atlas order. Values are base HP, power, signature action, reward and cast time.
  const list = [
    ['野良犬',26,4,'遠吠え',30,3200],['凶暴カラス',24,3,'ひったくり',30,2350],
    ['ニホンザル',31,5,'石つぶて',35,2800],['スズメバチの群れ',26,3,'毒針',35,2380],
    ['イノシシ',39,7,'一直線に突進',45,3900],['不良中学生',33,4,'爆竹と木刀',40,3000],
    ['不法投棄業者',48,8,'テレビ投げ',55,4150],['巨大サワガニ',36,6,'はさみ撃ち',45,3550],
    ['ヤマビル',30,4,'吸血',40,2950],['毒マムシ',35,4,'二連毒牙',50,2900],
    ['オオサンショウウオ',45,5,'丸のみ',65,3400],['ツキノワグマ',56,8,'熊の爪',70,3800],
    ['密漁団',42,5,'投網',65,3150],['円盤の偵察機',31,5,'増援要請',65,2850],
    ['温泉ザル',45,5,'湯治',60,3400],['大ムカデ',43,4,'三連噛み',65,3200],
    ['硫黄スライム',44,5,'分裂',75,3600],['暴走した猿',51,6,'首輪の放電',75,3050],
    ['円盤の警備機',46,7,'電撃',80,3100],['円盤の修理機',39,4,'応急修理',85,3500],
    ['円盤の重警備機',63,9,'二連装砲',100,4200],['山の大将',112,8,'袋たたき',350,3450],
    ['滝壺の主',148,10,'激流と吸収',500,3950],['半グレ',57,7,'鎖で拘束',110,3100],
  ];
  const tools=[['蜂の巣','巣を落とす'],['丸太','転がす'],['廃タイヤ','はめる'],['消火器','噴射する'],
    ['水門','水を抜く'],['落石','岩を落とす'],['釣り竿','引き寄せる'],['バーベキューコンロ','火を放つ'],
    ['間欠泉','噴き上げる'],['送湯管のバルブ','蒸気を放つ'],['円盤の残骸','短絡させる']];
  // Companions by lead species. Dogs, scouts and sulphur slimes can also
  // summon during combat. The first dog on the trail still begins alone.
  const packs = {
    0:[0], 1:[1,1], 2:[2], 4:[4], 5:[5,5], 6:[5,5],
    7:[7], 8:[8,8], 9:[8], 12:[12,12], 14:[14], 15:[8],
    17:[17], 18:[13,18], 19:[18], 20:[18,19], 23:[5,5]
  };
  const pack = (id,i) => id==='woods0' ? [] : packs[i] || [];
  function escort(species,hp) {
    const [name,base]=list[species];
    const max=hp ?? Math.ceil(base*.55);
    return {species,name,hp:max,max};
  }
  function setup(f,n,object){
    const i=n.species,[name,hp,damage,move,reward,period]=list[i];
    const veteran=S.mio.joined && !n.optional;
    Object.assign(f,{ridge:true,species:i,name,hp:hp+(veteran?18:0),damage:damage+(veteran?2:0),
      move,reward:reward+(veteran?30:0),period,face:f.units[0].x<f.enemy.x?-1:1});
    const [label,action]=tools[n.tool],h=f.units[0];
    h.target='enemy';
    const o=object('tool'+n.tool,'ridge',label,action,h.x+f.face*135,h.y+46);
    o.tool=n.tool;
    f.props=[o];
    f.escorts=(n.pack || pack(n.id,i)).map(s=>escort(s,i===19 ? 26 : undefined));
    if(n.tool===8)f.eruptAt=4800;
  }
  function mitigate(f,t,u,n){
    if(f.exposed>f.time)return n;
    if(f.dryUntil>f.time)return Math.ceil(n*1.6);
    if((t.species===7 && (u.x-t.x)*f.face>=0)||t.species===20)return Math.max(1,Math.ceil(n*.55));
    return n;
  }
  function summon(f,i,hp,{fx,reinforce,say}){
    const ally=escort(i,hp);
    reinforce(ally);
    fx(ally,'参戦！','#ffdda1');
    say(f.name+'の'+f.move+'！　'+ally.name+'が加わった。');
  }
  function hit(f,t,api){
    if(t.slot!==-1)return;
    const lead=EnemyGroup.lead(f);
    if(!lead.hp)return;
    if(f.species===16 && !f.escorts.length && lead.hp<=lead.max*.63)summon(f,16,16,api);
    if(f.species===11&&!f.angry && lead.hp<=lead.max/2){
      f.angry=true;f.period=2400;f.damage+=4;
      api.fx(f.enemy,'激怒！','#ff8374');
    }
  }
  function recover(f,slot,n,fx){
    const unit=slot===-1 ? EnemyGroup.lead(f) : EnemyGroup.at(f,slot);
    const gain=Math.min(n,unit.max-unit.hp);
    if(gain<=0||unit.hp<=0)return;
    EnemyGroup.adjust(f,slot,gain);
    fx(unit,'＋'+gain,'#99ffb7');
  }
  function attack(f,attacker,target,a,covered,api){
    const {fx,say,lunge}=api;
    const i=attacker.species,[,,power,move]=list[i];
    const base=attacker.slot===-1?f.damage:power;
    if(f.blind){
      f.blind=false;f.turn++;fx(attacker,'空振り');say('消火剤で視界を失っている。');return;
    }
    if((i===0||i===13)&&!f.escorts.length){
      summon(f,i===0?0:18,i===0?13:24,api);f.turn++;return;
    }
    if(i===14 && attacker.hp<attacker.max && f.turn%2===1){
      recover(f,attacker.slot,13,fx);say('温泉ザルは湯に浸かって傷を癒やした。');f.turn++;return;
    }
    if(i===19){
      const damaged=api.enemies().find(e=>e.slot!==attacker.slot && e.hp<e.max);
      if(damaged){
        recover(f,damaged.slot,12,fx);
        say('修理機が'+damaged.name+'を修理した。');f.turn++;return;
      }
    }
    if(i===10 && !covered)target=f.units.find(u=>u.slot && u.hp && !(u.swallowed>f.time))||target;
    const heavy=a.heavy,amount=heavy?base*2+2:base;
    lunge(attacker.slot,target.slot,amount,heavy);
    Object.assign(f.action,{species:i,covered,projectile:[2,5,6,12,18,20].includes(i)});
    if(f.action.projectile)f.action.contact=390;
    say(attacker.name+'　'+move+' → '+target.name,1500);
  }
  function contact(f,a,target,{hurt,fx,say}){
    const i=a.species,origin=EnemyGroup.at(f,a.slot),hp=target.hp,defended=target.guard;
    hurt(target,a.amount,a.heavy,false,a.covered);
    const lost=hp-target.hp;
    if(defended||!lost)return;
    if(i===1 && !f.stolen){
      f.stolen=Math.min(S.coins,30);
      S.coins-=f.stolen;
      fx(target,'−'+f.stolen+'円','#ffae82',113);
      say('カラスに小銭を奪われた！　倒すと取り戻せる。');
    }
    if(i===3||i===9){
      target.poison=3;target.venom=f.time+1200;
      fx(target,'毒','#d7a1fc',114);
    }
    if(i===4||i===5||i===17||i===20){
      const dx=target.x-origin.x,dy=target.y-origin.y,len=Math.hypot(dx,dy)||1;
      for(const u of f.units){
        if(!u.hp||u===target)continue;
        const x=u.x-origin.x,y=u.y-origin.y;
        const inLine=x*dx+y*dy>0 && Math.abs(x*dy-y*dx)/len<54;
        if(i===4?inLine:dist(u,target)<135)hurt(u,Math.ceil(a.amount*.6),false,false);
      }
    }
    if(i===8||i===22)recover(f,a.slot,lost+(i===22?3:0),fx);
    if(i===7||i===9||i===15||i===21){
      const count=i===15?2:1;
      for(let k=0;k<count&&target.hp;k++)hurt(target,Math.ceil(a.amount*.5),false,false);
      fx(target,(count+1)+'連撃','#ffcd77',128);
    }
    if(i===10&&target.slot&&target.hp){
      target.swallowed=f.time+3900;target.bound=target.swallowed;
      say(target.name+'がのみ込まれた！　しばらく戦えない。');
    }
    if([12,18,23].includes(i)&&target.hp){
      target.bound=f.time+(i===18?950:1750);
      fx(target,i===18?'感電':'拘束','#a2f8ff',112);
    }
  }
  function use(f,o,u,api){
    const {damage,enemies,fx,say,hurt,spot}=api, i=o.tool;
    const all=n=>{for(const t of enemies())damage(n,u,t);};
    const stun=ms=>{f.cast=-ms;f.aim=null;};
    f.fx.push({burst:true,x:o.x,y:o.y,r:i===8?120:74,born:f.time});
    switch(i){
      case 0:
        all(21);
        for(const v of f.units)if(v.hp&&dist(v,o)<160)hurt(v,3,false,false);
        say('蜂が敵と巣の近くの仲間に襲いかかった！');break;
      case 1:
        for(const t of enemies()){
          const p=EnemyGroup.at(f,t.slot);
          const dx=p.x-o.x,dy=p.y-o.y,d=Math.hypot(dx,dy)||1;
          Object.assign(p,spot(p.x+dx*65/d,p.y+dy*65/d));
          damage(16,u,t);
        }
        stun(460);say('転がる丸太で敵を押し戻した。');break;
      case 2:stun(2450);fx(f.enemy,'足止め');say('廃タイヤがはまって身動きが取れない！');break;
      case 3:f.blind=true;say('消火剤を噴射！　次の敵の攻撃は外れる。');break;
      case 4:
        f.dryUntil=f.time+7400;stun(1800);
        say('水が引いた！　水が戻るまで敵が無防備になる。');break;
      case 5:damage(30,u);break;
      case 6:{
        const t=enemies()[0],p=EnemyGroup.at(f,t.slot);
        Object.assign(p,spot(u.x+(u.x<t.x?64:-64),u.y));
        f.exposed=f.time+5400;
        damage(14,u,t);say('針が掛かった！　引き寄せて守りを崩した。');break;
      }
      case 7:all(13);f.burn={owner:u.slot,left:3,next:f.time+1150};break;
      case 8:f.eruptAt=0;all(27);stun(900);say('噴出口を敵の方へ向けた！');break;
      case 9:f.exposed=f.time+5600;all(17);say('噴き出した蒸気で装甲をはがした。');break;
      case 10:
        for(const t of enemies())damage([13,18,19,20].includes(t.species)?32:18,u,t);
        stun(1200);break;
    }
  }
  function tick(f,{hurt,say,fx,damage,enemies}){
    if(f.dryUntil && f.time>=f.dryUntil){
      f.dryUntil=0;f.props[0].spent=false;say('水が戻った。水門をもう一度開けられる。');
    }
    if(f.eruptAt && f.time>=f.eruptAt){
      const o=f.props[0];
      f.fx.push({burst:true,x:o.x,y:o.y,r:120,born:f.time});
      for(const v of f.units)if(v.hp&&dist(v,o)<=120)hurt(v,5,false,false);
      for(const t of enemies())if(dist(t,o)<=120)damage(15,f.units[0],t);
      f.eruptAt=f.time+4800;
      say('間欠泉が噴き上がった！');
    }
    if(f.burn?.left && f.time>=f.burn.next){
      f.burn.left--;f.burn.next=f.time+1150;
      for(const t of enemies())damage(4,f.units[f.burn.owner],t);
    }
    for(const u of f.units){
      if(u.hp && u.poison && f.time>=u.venom){
        u.poison--;u.venom=f.time+1200;hurt(u,2,false,false);fx(u,'毒','#dba1ff',112);
      }
      if(u.swallowed && u.swallowed<=f.time){u.swallowed=0;fx(u,'復帰！');}
    }
    if(f.aim && (!f.units[f.aim.slot].hp || f.units[f.aim.slot].swallowed>f.time))f.aim=null;
  }
  return {list,tools,pack,setup,mitigate,hit,attack,contact,use,tick};
})();
