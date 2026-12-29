'use strict';
// The first member is the equipment in the source drawings. A family owns
// the grip, swing and contact phase. Stats and hit effects stay on the item.
const WeaponMotion=(()=>{
  const families=[
    ['personal','固有攻撃',['bare']],
    ['overhead','両手振り下ろし',['sword','stick','shinai','katana']],
    ['level','両手横振り',['bat','pipe','nailBat']],
    ['heavy','工具の叩きつけ',['wrench','hammer']],
    ['sweep','長柄の払い',['broom','paddle']],
    ['cut','片手斬り',['knife']],
    ['shot','引き撃ち',['sling']],
    ['throw','片手投げ',['fire']]
  ].map(([id,name,members])=>({id,name,members,base:members[0]}));
  const byWeapon=new Map();
  for(const family of families)for(const id of family.members){
    if(byWeapon.has(id))throw Error('Duplicate weapon motion: '+id);
    byWeapon.set(id,family);
  }
  const of=id=>byWeapon.get(id);
  const same=(a,b)=>!!of(a)&&of(a)===of(b);

  // First-pass equipment on actors without dedicated drawings. The empty
  // hand, path and contact point are the same for every member of the family.
  function angle(id,t,active){
    if(!active)return -.27;
    switch(of(id)?.id){
      case 'overhead':return -1.46+2.23*t*t;
      case 'level':return -.38+1.15*t;
      case 'heavy':return -1.85+2.62*t*t*t;
      case 'sweep':return .15+.62*t;
      default:return -.86+1.63*t;
    }
  }
  return {families,of,same,angle};
})();
