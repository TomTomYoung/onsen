'use strict';
// Coordinates in a single plane. Battle uses feet with a common drawing
// offset. The spring uses the muzzle and the actors' chests on the map.
const AttackLine=(()=>{
  function cross(a,b,p,radius){
    const dx=b.x-a.x,dy=b.y-a.y,len2=dx*dx+dy*dy;
    if(!len2)return null;
    const x=p.x-a.x,y=p.y-a.y,dot=x*dx+y*dy,cross=x*dy-y*dx;
    // A guard beside the attacker, behind the target or on either end
    // cannot intercept, even if the edge of the sprite touches the line.
    if(dot<=0||dot>=len2||cross*cross>radius*radius*len2)return null;
    const len=Math.sqrt(len2),along=dot/len,side=cross/len;
    const distance=Math.max(0,along-Math.sqrt(Math.max(0,radius**2-side**2)));
    return {x:a.x+dx*distance/len,y:a.y+dy*distance/len,distance};
  }
  const radius=u=>u.role==='giant'?39:30;
  function first(f,from,to){
    let hit=null;
    for(const u of f.units){
      if(!u.cover||u===to||u===from||!u.hp||u.bound>f.time||u.swallowed>f.time)continue;
      const p=cross(from,to,u,radius(u));
      if(p&&(!hit||p.distance<hit.distance))hit={...p,slot:u.slot};
    }
    return hit;
  }
  return {cross,radius,first};
})();
