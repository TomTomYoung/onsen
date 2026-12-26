'use strict';
// Slot letters belong to the controller, never to a saved action.
const Commands = (() => {
  const keys = ['a', 's', 'd', 'f'];
  const defaults = ['act', 'guard', 'skill', 'item'];
  const heroName = () => cleanName(S.heroName) || '悠介';
  const cleanName = value => Array.from(String(value ?? '').replace(/[^\p{L}\p{N}々ー]/gu, '')).slice(0,4).join('');
  function catalog(u, fused = S.mio.fused) {
    const list = {
      act: {name:'たたかう', target:'either', range:240, desc:'敵を攻撃して気合＋1。仕掛けなら操作。'},
      guard: {name:'防御', target:'self', desc:'次の攻撃を軽減。大技なら反撃。気合＋2。'},
      skill: {name:u.role === 'hero' && fused ? '全力パンチ' : '強打',
        target:'enemy', range:190, cost:3, desc:'敵１体に強力な一撃。'},
      item: {name:'牛乳', target:'self', desc:'牛乳を１本使い、HPを30回復する。'},
      throw: {name:'投石', target:'enemy', range:470, cost:1, desc:'離れた敵１体に10ダメージ。'},
      sweep: {name:'なぎ払い', target:'all', range:220, cost:2, desc:'範囲内の敵全員に12ダメージずつ。'},
      dodge: {name:'身かわし', target:'self', desc:'次の通常攻撃に対する回避率を75％にする。'},
    };
    if (u.role === 'giant') list.item = {name:'かばう', target:'hero', range:340, desc:'次の攻撃から用務員を守る。'};
    if (u.role === 'friend') {
      const kind = residents[u.id].skill, [name,desc] = skills[kind];
      list.skill = {name, desc, target:['hero','enemy','party','hero'][kind], range:[320,280,320,320][kind]};
      if (kind === 2) list.skill.desc = '範囲内の味方の次の被害を半減する。';
    }
    return list;
  }
  function power(u) {
    if (u.role !== 'hero') return u.role === 'giant' ? 12 : 8;
    if (fight?.practice) return 14;
    const q = S.mio.run;
    if (q) return S.mio.fused ? 14 : 12 + (q.gloves ? 4 : 0);
    return 10 + 2*level() + ((S.mio.hill?.gloves || S.mio.gloves) ? 4 : 0);
  }
  function layout(u) {
    const list = S.commandSlots?.[u.id];
    return Array.isArray(list) && list.length === keys.length &&
      new Set(list).size === list.length && list.every(id => Object.hasOwn(catalog(u), id)) ? list : defaults;
  }
  function equip(u, slot, id) {
    const list = layout(u).slice(), from = list.indexOf(id);
    if (!Object.hasOwn(catalog(u),id) || !keys[slot]) return false;
    if (from >= 0) list[from] = list[slot];
    list[slot] = id;
    (S.commandSlots ??= {})[u.id] = list;
    if (fight) Battle.reslot(u, list);
    save();
    return true;
  }
  const shortcut = (u,id) => keys[layout(u).indexOf(id)]?.toUpperCase();
  function rangeText(c) {
    return ({ self:'自分', hero:'用務員', party:'味方全員', all:'敵全員', enemy:'敵１体', either:'敵・仕掛け' })[c.target] +
      (c.range ? '　半径' + c.range : '');
  }
  return {keys, power, catalog, layout, equip, shortcut, rangeText, heroName, cleanName};
})();
