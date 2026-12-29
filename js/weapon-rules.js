'use strict';
// Combat data has no dependency on the drawings or their motion families.
// Equipment IDs join the shop, rules and animation registries.
const WeaponRules=(()=>{
  const attributes={neutral:'無属性',blunt:'打撃',slash:'斬撃',puncture:'刺突',shot:'射撃',fire:'火炎'};
  const entries=[
    ['bare','neutral'],
    ['stick','blunt'],['sword','blunt'],['shinai','blunt'],
    ['knife','slash'],['katana','slash'],
    ['pipe','blunt'],['bat','blunt',{gain:2}],['nailBat','puncture'],
    ['hammer','blunt'],['wrench','blunt',{ignoreArmor:true}],
    ['broom','blunt',{radius:100,splash:.5}],['paddle','blunt',{radius:125,splash:.5}],
    ['sling','shot',{flight:260}],['fire','fire',{flight:440,radius:155,splash:1}]
  ];
  for(const {id,attribute} of WeaponCatalog.trials){
    const {flight,radius,splash}=WeaponCatalog.profile(id);
    entries.push([id,attribute,{flight,radius,splash,gain:WeaponCatalog.support.has(id)?0:1}]);
  }
  const byWeapon=new Map();
  for(const [weapon,attribute,options] of entries){
    if(!attributes[attribute]||byWeapon.has(weapon))throw Error('Invalid combat data: '+weapon);
    byWeapon.set(weapon,Object.freeze({attribute,gain:1,ignoreArmor:false,flight:0,radius:0,splash:0,...options}));
  }
  const of=id=>byWeapon.get(id);
  const label=id=>attributes[of(id).attribute];
  // A missing affinity is neutral. Apply each target's own percentage
  // once, before armor. Skills and field objects have no implicit element.
  function amount(n,rule,target){
    if(!rule||rule.attribute==='neutral')return n;
    const percent=target.affinity?.[rule.attribute]??100;
    return Math.ceil(n*percent/100);
  }
  return {attributes,of,label,amount};
})();
