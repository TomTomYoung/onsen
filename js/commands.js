'use strict';
// Slot letters belong to the controller, never to a saved action.
const Commands = (() => {
  const keys = ['a', 's', 'd', 'f'];
  const presets = [
    ['act', 'guard', 'skill', 'item'],
    ['act', 'throw', 'sweep', 'dodge'],
    ['act', 'guard', 'throw', 'item'],
    ['act', 'dodge', 'skill', 'sweep'],
  ];
  const extra = {
    quick: {name:'速攻',target:'enemy',range:190,cost:1,desc:'通常の75％の威力で攻撃。次のゲージが半分たまる。'},
    pierce: {name:'貫き打ち',target:'enemy',range:190,cost:2,desc:'甲羅や装甲の軽減を無視。通常の125％の威力で攻撃。'},
    charge: {name:'力ため',target:'self',desc:'次の「たたかう」で狙った敵への威力が２倍。重ねがけ不可。'},
    recover: {name:'深呼吸',target:'self',cost:2,desc:'気合を使って自分のHPを18回復。牛乳を温存できる。'},
  };
  const count = presets.length;
  const validIndex = i => Number.isInteger(i) && i >= 0 && i < count;
  const bank = u => validIndex(S.activeSlots?.[u.id]) ? S.activeSlots[u.id] : 0;
  const heroName = () => cleanName(S.heroName) || '悠介';
  const cleanName = value => Array.from(String(value ?? '').replace(/[^\p{L}\p{N}々ー]/gu, '')).slice(0,4).join('');
  function catalog(u, fused = S.mio.fused) {
    const weapon = Weapons.get(u);
    const strike = AttackArt.details(u,weapon.id)?.move || weapon.name;
    const list = {
      act: WeaponCatalog.support.has(weapon.id)
        ? {name:weapon.name,target:'self',strike,desc:WeaponCatalog.assists[weapon.id]}
        : {name:'たたかう', target:'either', range:weapon.range, strike, desc:strike+'で攻撃。気合＋'+WeaponRules.of(weapon.id).gain+'。仕掛けは半径240で操作。'},
      guard: {name:'防御', target:'self', desc:'次の攻撃を軽減。大技なら反撃。気合＋2。'},
      skill: {name:u.role === 'hero' && fused ? '全力パンチ' : '強打',
        target:'enemy', range:190, cost:3, desc:'敵１体に強力な一撃。'},
      item: {name:'牛乳', target:'self', desc:'牛乳を１本使い、HPを30回復する。'},
      throw: {name:'投石', target:'enemy', range:470, cost:1, desc:'離れた敵１体に10ダメージ。'},
      sweep: {name:'なぎ払い', target:'all', range:220, cost:2, desc:'範囲内の敵全員に12ダメージずつ。'},
      dodge: {name:'身かわし', target:'self', desc:'次の通常攻撃に対する回避率を75％にする。'},
    };
    if (u.role === 'friend') {
      const kind = residents[u.id].skill, [name,desc] = skills[kind];
      list.skill = {name, desc, target:['hero','enemy','party','hero'][kind], range:[320,280,320,320][kind]};
      if (kind === 2) list.skill.desc = '範囲内の味方の次の被害を半減する。';
    }
    if (u.role === 'hero' && S.akane?.done) {
      list.claw = {name:'挟み止め',target:'enemy',range:245,cost:2,
        desc:'ガニメデキャンサーに変身。狙った敵の通常攻撃の予告を止める。'};
      list.cannon = {name:'貫通砲',target:'enemy',range:560,cost:3,
        desc:'テッポウウオに変身。狙った敵と同じ直線上の敵を撃つ。'};
      list.tsubame = {name:'ツバメキック',target:'enemy',range:290,cost:3,
        desc:'茜と特訓した両足蹴り。敵１体に強力な一撃。'};
    }
    // Retain the giant's original F binding and all saved skill indices.
    list[u.role==='giant'?'item':'cover']={name:'かばう',target:'self',cover:true,
      desc:'敵と味方の間で通常攻撃を一度弾く。構えたまま移動可。Ｘで解除。'};
    return {...list,...extra};
  }
  function power(u, weapon = Weapons.get(u)) {
    const growth = level(u.id)-1;
    if (u.role !== 'hero') return (u.role === 'giant' ? 12 : 8) + growth + weapon.atk;
    const gloves = S.mio.run?.gloves || S.mio.hill?.gloves || S.mio.gloves;
    return (fight?.practice || S.mio.fused ? 12 : 10) + 2*growth + (gloves?4:0) + weapon.atk;
  }
  function valid(list, actorId) {
    return Array.isArray(list) && list.length === keys.length && new Set(list).size === keys.length &&
      list.every(id => (typeof id==='string' && Object.hasOwn(extra,id)) || presets.some(p => p.includes(id)) || (id==='cover'&&actorId!=='-2') ||
        (actorId === '-1' && S.akane?.done && ['claw','cannon','tsubame'].includes(id)));
  }
  function migrate() {
    // Old saves contain one ASDF row per actor. Preserve it as slot 1.
    const slots = S.commandSlots, active = S.activeSlots;
    S.commandSlots = {};
    S.activeSlots = {};
    const actor = id => ['-2','-1'].includes(id) || Object.hasOwn(residents,id) && Number.isInteger(residents[id]?.id);
    for (const [id, index] of Object.entries(active || {})) {
      if (actor(id) && validIndex(index)) S.activeSlots[id] = index;
    }
    for (const [id, value] of Object.entries(slots || {})) {
      if (!actor(id)) continue;
      const banks = valid(value,id) ? [value] : value;
      S.commandSlots[id] = presets.map((row, i) => valid(banks?.[i],id) ? banks[i] : row.slice());
    }
  }
  function layout(u, index = bank(u)) {
    return S.commandSlots?.[u.id]?.[index] ?? presets[index];
  }
  function switchTo(u, index = (bank(u) + 1) % count) {
    if (!validIndex(index) || bank(u) === index) return;
    (S.activeSlots ??= {})[u.id] = index;
    if (fight) Battle.reslot(u, layout(u));
    save();
  }
  function equip(u, slot, id) {
    if (!Object.hasOwn(catalog(u),id) || !keys[slot]) return false;
    const list = layout(u).slice(), from = list.indexOf(id);
    if (from >= 0) list[from] = list[slot];
    list[slot] = id;
    const banks = (S.commandSlots ??= {})[u.id] ??= presets.map(row => row.slice());
    banks[bank(u)] = list;
    if (fight) Battle.reslot(u, list);
    save();
    return true;
  }
  const shortcut = (u,id) => keys[layout(u).indexOf(id)]?.toUpperCase();
  function rangeText(c) {
    return ({ self:'自分', hero:'用務員', party:'味方全員', all:'敵全員', enemy:'敵１体', either:'敵・仕掛け' })[c.target] +
      (c.range ? '　半径' + c.range : '');
  }
  return {keys, count, bank, switchTo, migrate, power, catalog, layout, equip, shortcut, rangeText, heroName, cleanName};
})();
