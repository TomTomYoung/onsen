'use strict';
// Authored exposure charts for the new five-by-five sheets. Indices inside
// the charts start at zero. 'launch' is a separate pose from impact.
const MotionClips=(()=>{
  const catalog=typeof module!=='undefined' ? require('./weapon-catalog.js') : WeaponCatalog;
  // [first contact drawing, forward reach, height above heel, sound,
  //  release drawing (-1 if held), subsequent strikes, approach style]
  const chart={
    4:[14,54,17,'wood'],
    6:[19,38,58,'metal',16],
    7:[19,54,53,'heavy',14],
    8:[14,63,36,'wood'],
    9:[15,43,42,'cloth',11],
    10:[19,34,48,'wood',14],
    11:[9,51,54,'palm',-1,[15]],
    12:[13,44,30,'wood'],
    13:[10,55,46,'heavy'],
    14:[14,39,58,'metal',11],
    15:[20,55,52,'heavy',15],
    16:[14,44,9,'heavy'],
    17:[16,56,48,'cloth'],
    18:[17,31,48,'metal',12],
    19:[12,64,44,'metal',-1,[14,16]],
    20:[9,54,44,'palm',-1,[12,19]],
    21:[14,64,49,'palm'],
    22:[11,39,47,'metal'],
    23:[10,42,6,'metal'],
    24:[14,43,11,'heavy'],
    25:[18,53,48,'metal'],
    26:[14,63,12,'metal',-1,[18]],
    27:[17,57,28,'cloth',14],
    28:[9,58,44,'palm'],
    29:[14,64,41,'metal'],
    30:[14,64,43,'wood'],
    31:[13,39,13,'heavy'],
    32:[21,54,47,'palm',18],
    33:[16,45,44,'cloth',12],
    34:[19,39,53,'metal',15],
    35:[10,54,46,'metal'],
    36:[13,40,45,'cloth'],
    37:[14,35,8,'metal'],
    38:[13,20,48,'metal'],
    39:[21,42,23,'cloth',18],
    40:[13,17,65,'cloth'],
    41:[18,35,45,'cloth',14],
    42:[17,36,45,'metal',13],
    43:[20,42,48,'heavy',19]
  };
  // Four exposure curves. Staggered attacks are given separate short stops.
  const motion=[0,6,10,14,18,22,26,30,34,37,40,42,44,46,48,54,59,64,69,74,79,85,91,98,106];
  const pitched=[0,4,8,12,16,19,22,25,28,31,34,36,38,40,42,45,48,53,58,64,71,78,85,95,105];
  const aim=[0,4,8,11,15,19,23,27,31,35,39,43,47,51,55,59,63,67,71,76,81,86,91,97,104];
  const point=[0,4,7,10,13,16,20,23,26,29,32,36,39,42,45,48,51,55,58,65,85,91,100,106,113];
  const swing=[0,4,8,12,17,21,25,29,32,35,40,42,45,49,52,55,58,61,63,66,73,80,86,93,102];
  const tug=[0,5,9,13,17,22,26,29,32,34,39,45,50,56,63,69,72,75,78,82,87,94,100,106,112];
  const list=[],assets=[];
  for(const f of catalog.families){
    const n=Number(f.code.slice(1));
    if(!chart[n])continue;
    const [index,reach,height,sound,release=-1,extra=[]]=chart[n];
    const stationary=release>=0||catalog.support.has(f.base);
    const starts=n===43?point:n===6||n===7?pitched:[28,31,37].includes(n)?tug:stationary?aim:extra.length?swing:motion;
    const contact=starts[index],weight=starts[index+1]-contact;
    const arrival=Math.max(6,Math.min(54,contact-3)),retreat=Math.max(starts[extra.at(-1)??index]+weight+1,n===28?95:n===29?88:76);
    const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
    const offset=Array.from({length:120},(_,t)=>{
      if(stationary)return [0,0];
      const dur=n===31?arrival:Math.min(19,arrival-1);
      const a=ease(1+(t-arrival)/dur),b=ease((t-retreat)/(115-retreat));
      const lift=n===31||n===37?0:Math.round(-3*Math.sin(Math.PI*a)-6*Math.sin(Math.PI*b));
      return [Math.round(100*a*(1-b)),lift];
    });
    const sheet='acts/'+f.code;
    assets.push(sheet);
    const clip={study:true,actorId:catalog.actorId(f.actor),id:f.code,weapon:f.base,sheet,
      name:f.name,move:f.name,starts,contact,weight,reach,height,offset,sound};
    if(release>=0)clip.launch=starts[release];
    if(n===28)clip.pull=starts[14];
    if(extra.length)clip.hits=[contact,...extra.map(i=>starts[i])];
    if(f.members.length>1){
      clip.variants=Object.fromEntries(f.members.map(w=>[w,sheet+'-'+w]));
      assets.push(...Object.values(clip.variants));
    }
    list.push(clip);
  }
  return {list,assets};
})();
if(typeof module!=='undefined')module.exports=MotionClips;
