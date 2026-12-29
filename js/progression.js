'use strict';
// Cumulative experience is the only saved source of a character's level.
const Growth = (() => {
  const cap = 99, scale = 10, threshold = [0, 0];
  for (let l = 1; l < cap; ++l) threshold.push(threshold[l] + scale * Math.min(150, 20 + 10*l));
  const limit = threshold[cap];
  const xp = (id = -1) => S.experience[id] || 0;
  function at(total) {
    let lo = 1, hi = cap;
    while (lo < hi) {
      const mid = Math.ceil((lo + hi) / 2);
      if (threshold[mid] <= total) lo = mid;
      else hi = mid - 1;
    }
    return lo;
  }
  function progress(id, amount = 0) {
    const total = Math.min(limit, xp(id) + amount), lv = at(total);
    const need = lv === cap ? 0 : threshold[lv+1] - threshold[lv];
    const current = total - threshold[lv];
    return {lv, total, current, need, remaining:need-current};
  }
  const valid = id => Number.isInteger(id) && id >= -2 && id < residents.length;
  function restore(data) {
    const scores = {};
    // Convert the previous EXP units exactly once, preserving level and bar fill.
    S.expScale = scale;
    if (data.experience) {
      for (const [id, value] of Object.entries(data.experience))
        if (valid(+id) && Number.isFinite(value)) scores[+id] = clamp(Math.floor(value * (data.expScale===scale ? 1 : scale)),0,limit);
    } else {
      // The old town earned a level every three wins or completed requests.
      const count = S.done + S.wins.reduce((a,b)=>a+b,0);
      const old = Math.min(15, 1 + Math.floor(count/3));
      const q = S.mio.run || S.mio.hill;
      // Legacy mountain saves record victories but not night-time species.
      // Estimate 22 EXP per encounter. v1/v2 started in town without this story.
      const steps = q?.kind === 'main' ? q.beaten?.length || 0 : 0;
      const joined = data.v === 3 && S.mio.joined;
      const mountain = joined ? threshold[6] : scale * (steps * 22 +
        (S.mio.hill || q?.freeStarted || steps || q?.step === 'report' ? 20 : 0));
      const partial = old === 15 ? 0 : Math.floor((count%3)*(threshold[old+1]-threshold[old])/3);
      scores[-1] = Math.min(limit,Math.max(threshold[old]+partial, mountain));
      scores[0] = Math.min(scores[-1], joined ? threshold[5] : scale*steps*22);
      // Account for the larger maximum without reviving a defeated hero.
      S.experience = scores;
      const max = maxHP();
      function adjust(unit) {
        if (unit.hp > 0) unit.hp = clamp(unit.hp + max - unit.max, 1, max);
        unit.max = max;
      }
      if (q) adjust(q);
      if (q?.duel?.units) {
        adjust(q.duel.units[0]);
        for (const u of q.duel.units.slice(1)) {
          const bonus = allyMax(u.id,true) - u.max;
          if (u.hp > 0) u.hp += bonus;
          u.max += bonus;
        }
      }
      if (!S.mio.run && S.hp>0) S.hp = Math.min(max,S.hp + 4*(level()-old));
    }
    S.experience = scores;
  }
  const ridgeXp = coins => 11 + Math.floor(coins / 5);
  const townXp = key => ({slime:20, giant:60, invader:55, tanuki:16, punk:21, alien:26, boss:65})[key] ?? 18;
  function reward(d) {
    if (d.practice || Mio.replaying()) return 0;
    // Defeated members retain their slots, including reinforcements.
    const base = d.ridge ? ridgeXp(d.reward) : townXp(d.id);
    return (d.escorts || []).reduce((sum,e)=>sum + (d.ridge ?
      ridgeXp(MountainCombat.list[e.species][4]) : townXp(e.key)),base);
  }
  // Previewing a saved result must never pay out. Commit alongside the other
  // rewards when leaving a story result, or on victory in the town.
  function plan(ids, amount) {
    if (Mio.replaying() || !amount) return [];
    return [...new Set(ids)].filter(valid).map(id=>{
      const before = progress(id), after = progress(id, amount);
      return {id, before, after, gain:after.total-before.total, up:after.lv-before.lv};
    });
  }
  function award(rows) {
    for (const row of rows) {
      S.experience[row.id] = row.after.total;
      if (row.id !== -1 || !row.up) continue;
      const q = S.mio.run;
      if (q) { q.hp = q.max = maxHP(); q.energy = 6; }
      else { S.hp = maxHP(); S.mp = 6; }
    }
  }
  function report(d) {
    if (d.practice || Mio.replaying()) return '';
    const rows = d.growth || plan(d.units.map(u=>u.id), reward(d));
    if (!rows.length) return '';
    const info = rows.map(({id,before,after,up,gain})=>{
      const name = d.units.find(u=>u.id===id).name;
      const level = up ? 'Lv.'+before.lv+' → '+after.lv : 'Lv.'+after.lv;
      return '<span class="'+(up?'up':'')+'">'+name+'　'+level+
        (after.lv===cap?' MAX':up?' ↑':'　あと'+after.remaining)+'</span>';
    });
    return '<div class="growth"><b>'+(rows.some(r=>r.gain)?'EXP ＋'+Math.max(...rows.map(r=>r.gain)):'EXP MAX')+
      '</b>'+info.join('')+'</div>';
  }
  const allyMax = (id,story) => (id===-2?48:story?36:40) + (level(id)-1)*3;
  return {cap,scale,limit,minimum:lv=>threshold[lv],at,progress,restore,plan,award,reward,report,allyMax};
})();

const Weapons = (() => {
  // Attack radius applies to enemies only. Interacting with a lever always
  // requires getting within the original 240 units.
  const list = [
    ['bare','素手',0,0,190,0,'装備を外し、本人の得意な攻撃に戻す。'],
    ['stick','木の棒',0,2,240,0,'最初の装備。扱いやすく、標準的な間合い。'],
    ['knife','カッター',60,3,150,-21,'敵に近づいて素早く斬る。行動間隔が短い。'],
    ['sword','木刀',100,6,245,0,'踏み込んで振り下ろす。手数と威力の両立。'],
    ['pipe','鉄パイプ',140,8,260,9,'長い間合いから殴る。木刀より一撃が重い。'],
    ['sling','パチンコ',120,2,460,-4,'その場から石を撃つ。離れた敵を狙える。'],
    ['broom','竹ぼうき',160,4,300,0,'横に払う。標的の周囲100にも半分のダメージ。'],
    ['bat','金属バット',200,9,235,3,'振り抜いて打つ。通常攻撃で気合が２増える。'],
    ['fire','火炎瓶',240,5,360,16,'投げて着火。標的の周囲155にも同じダメージ。'],
    ['hammer','ハンマー',260,14,175,23,'大きく振りかぶる。近距離で強力な一撃。'],
    ['wrench','大レンチ',320,10,195,4,'力を込めて打つ。甲羅や装甲の軽減を無視。'],
    ['paddle','湯かき棒',450,12,315,8,'長い柄で払う。標的の周囲125にも半分のダメージ。'],
    ['shinai','竹刀',80,4,245,-12,'木刀と同じ間合いで、次の行動が早く回る。'],
    ['katana','日本刀',360,11,245,0,'木刀と同じ構えから刃を振り下ろす。'],
    ['nailBat','釘バット',300,12,235,13,'横に振り抜き、突き出た釘を打ち込む。'],
  ].map(([id,name,price,atk,range,delay,desc])=>{
    if(!WeaponRules.of(id)||!WeaponMotion.of(id))throw Error('Unclassified weapon: '+id);
    return {id,name,price,atk,range,delay,desc};
  });
  const trials=WeaponCatalog.trials.map(({id,name})=>{
    const f=WeaponMotion.of(id), stats=WeaponCatalog.profile(id);
    return {id,name,trial:true,actorId:WeaponCatalog.actorId(f.actor),price:null,
      atk:stats.atk,range:stats.range,delay:0,desc:f.cue};
  });
  const all=list.concat(trials);
  const byId=Object.fromEntries(all.map(w=>[w.id,w]));
  if(Object.keys(byId).length!==all.length)throw Error('Duplicate equipment ID');
  const available=u=>fight?.practice?list.concat(trials.filter(w=>w.actorId===u.id)):list;
  const fresh = () => ({owned:['bare','stick'], equipped:{'-1':'stick'}});
  function restore() {
    const gear = S.gear;
    S.gear = fresh();
    if (Array.isArray(gear?.owned))
      for (const w of list) if (w.price && gear.owned.includes(w.id)) S.gear.owned.push(w.id);
    for (const [id,key] of Object.entries(gear?.equipped || {}))
      if (Number.isInteger(+id) && +id>=-2 && +id<residents.length && S.gear.owned.includes(key))
        S.gear.equipped[+id] = key;
  }
  const get = u => byId[u.trialWeapon || S.gear.equipped[u.id]] || byId.bare;
  const owns = w => S.gear.owned.includes(w.id);
  const interval = (base,w) => Math.round(base * (100+w.delay)/100);
  const baseTime = (id,story) => id===-2 ? 3220 : id===-1 ? (story?2070:2100) : (story?3180:2820);
  function equip(u,w) {
    if (!w || byId[w.id]!==w || (w.trial && (!fight?.practice || w.actorId!==u.id)) || (fight && !fight.practice) || Mio.replaying()) return false;
    if (fight?.practice) {
      u.trialWeapon = w.id;
      u.queue = null;
    } else {
      if (!owns(w)) {
        if (S.coins < w.price) return false;
        S.coins -= w.price;
        S.gear.owned.push(w.id);
      }
      S.gear.equipped[u.id] = w.id;
      save();
    }
    u.ms = interval(baseTime(u.id, fight ? fight.story : !!S.mio.run),w);
    return true;
  }
  return {list,all,available,byId,fresh,restore,owns,get,equip,interval,baseTime};
})();
