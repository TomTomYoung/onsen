'use strict';
// Individual weapon sheets use the same 5 × 5 layout and 60 Hz clock as
// partyAttacks. Append new clips so saved actions retain their pose numbers.
(() => {
  // Travel is measured relative to the distance from home to first contact.
  // Only the airborne intervals translate the character between footprints.
  const offset=Array.from({length:120},()=>[0,0]);
  const forward=[
    [4,-2],[12,-5],[23,-8],[37,-10],[52,-10],[67,-8],[81,-5],[93,-2]
  ];
  const retreat=[
    [97,-3],[93,-7],[86,-10],[77,-13],[66,-15],[54,-16],[42,-16],
    [30,-15],[20,-13],[12,-10],[6,-7],[2,-3]
  ];
  offset.splice(24,forward.length,...forward);
  for(let i=32;i<69;i++)offset[i]=[100,0];
  offset.splice(69,retreat.length,...retreat);
  AttackData.push({
    id:'mioKnife',sheet:'mioKnife',actorId:0,actor:'三浦 澪',weapon:'knife',
    move:'カッターの切り下ろし',sound:'slash',
    // 14th exposure, silver point at (119,49) relative to origin (60,104).
    contact:36,weight:4,reach:59,height:55,offset,
    starts:[
       0, 5, 8,11,14,  // guard, lower centre of gravity, draw back
      16,19,23,26,29,  // load the rear leg, spring forward
      32,33,35,36,40,  // plant, turn the wrist, cut
      42,45,49,57,63,  // follow through and gather
      68,74,81,89,100  // hop back, land, recover
    ]
  });
})();
