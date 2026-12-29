'use strict';
// Standalone weapon sheets share the 5 × 5 layout and 60 Hz clock of the
// party atlas. Append clips in order: a saved action stores its pose number.
const WeaponAttacks = (() => {
  // Only travel between the two planted stances. The horizontal distance
  // scales with the target's position. Lift is in native sprite pixels.
  function travel(takeoff,advance,returnAt,retreat) {
    return Array.from({length:120},(_,t)=>{
      if(t<takeoff)return [0,0];
      if(t<returnAt)return advance[t-takeoff] || [100,0];
      return retreat[t-returnAt] || [0,0];
    });
  }

  const knife={
    id:'mioKnife',sheet:'mioKnife',actorId:0,actor:'三浦 澪',weapon:'knife',
    move:'カッターの切り下ろし',sound:'slash',
    // 14th exposure, silver point at (119,49) relative to origin (60,104).
    contact:36,weight:4,reach:59,height:55,
    offset:travel(24,[
      [4,-2],[12,-5],[23,-8],[37,-10],[52,-10],[67,-8],[81,-5],[93,-2]
    ],69,[
      [97,-3],[93,-7],[86,-10],[77,-13],[66,-15],[54,-16],[42,-16],
      [30,-15],[20,-13],[12,-10],[6,-7],[2,-3]
    ]),
    starts:[
       0, 5, 8,11,14,  // guard, lower centre of gravity, draw back
      16,19,23,26,29,  // load the rear leg, spring forward
      32,33,35,36,40,  // plant, turn the wrist, cut
      42,45,49,57,63,  // follow through and gather
      68,74,81,89,100  // hop back, land, recover
    ]
  };

  const sword={
    id:'mioSword',sheet:'mioSword',actorId:0,actor:'三浦 澪',weapon:'sword',
    move:'木刀の振り下ろし',
    // Plant at tick 38. Contact near the tip on drawing 15, then cut low.
    contact:45,weight:5,reach:63,height:57,
    offset:travel(28,[
      [3,-2],[9,-5],[18,-8],[30,-11],[43,-13],[57,-13],[70,-12],
      [82,-10],[91,-7],[97,-3]
    ],72,[
      [97,-3],[93,-6],[87,-9],[79,-12],[69,-14],[59,-15],
      [48,-15],[37,-14],[27,-12],[18,-10],[10,-7],[4,-4],[1,-2]
    ]),
    starts:[
       0, 6,10,13,17,  // middle guard, raise the hilt
      20,23,26,29,32,  // both hands overhead, lift the leading knee
      35,38,41,43,45,  // land, extend and strike
      50,52,55,59,67,  // sink onto the front leg, check the swing
      72,77,85,92,103
    ]
  };

  const bat={
    id:'mioBat',sheet:'mioBat',actorId:0,actor:'三浦 澪',weapon:'bat',
    move:'金属バットのフルスイング',
    // The barrel crosses the waist on drawing 13. Let the shoulders turn
    // through the hit, keep the front foot planted until the return step.
    contact:48,weight:5,reach:59,height:36,
    offset:travel(29,[
      [3,-1],[10,-3],[21,-5],[35,-6],[50,-7],[65,-6],[79,-5],[90,-3],[97,-1]
    ],83,[
      [97,-3],[91,-6],[82,-10],[71,-13],[59,-15],[46,-16],
      [34,-15],[23,-13],[14,-10],[7,-7],[2,-3]
    ]),
    starts:[
       0, 5, 9,13,17,  // bring both hands back to the shoulder
      21,25,32,38,41,  // leg kick, stride and plant
      44,46,48,53,55,  // lead with the hips, drive through the ball
      57,60,63,66,72,  // wrap around the shoulder and start to unwind
      77,81,85,94,104
    ]
  };
  return [knife,sword,bat];
})();
if (typeof module!=='undefined') module.exports=WeaponAttacks;
