// Drive normal pathfinding, command queue, contact frames and results.
// No party stats, damage, outcomes or progression are patched here.
module.exports=()=>{
  window.playBattle=(finish=true,retry=true)=>{
    const d=fight;
    if(!d?.episode||Akane.open()||StatusMenu.open())throw Error('Expected playable encounter '+d?.episode?.id);
    const u=d.units[0],k=Commands.shortcut(u,'act')?.toLowerCase();
    if(!k)throw Error('No basic attack equipped');
    let target;
    for(let i=0;i<1500&&!d.result;i++){
      const e=Battle.enemies()[0];
      if(e&&!d.action&&!u.queue){
        if(e.id!==target||(!u.path?.length&&Math.hypot(e.x-u.x,e.y-u.y)>165)){
          Battle.point(e.x,e.y-22);
          target=e.id;
        }
        if(Math.hypot(e.x-u.x,e.y-u.y)<179)Battle.key(k,true);
      }
      Battle.tick(100);
    }
    if(retry&&d.result==='lost'){Battle.option(0);return playBattle(finish,false)}
    if(d.result!=='won')throw Error(JSON.stringify([d.episode.id,d.result,d.time,d.hp,u.hp,u.x,u.y,u.target,u.path?.length,d.notice]));
    if(finish)Battle.option(0);
    return d.episode.id;
  };
};
