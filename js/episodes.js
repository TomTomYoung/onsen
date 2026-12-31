'use strict';
// Keep the existing event and save APIs while using the same source as the editor.
const EpisodeBooks=Object.fromEntries(residents.slice(2).map(({id,name:full,first:name})=>{
  const k=id+1;
  return [k,{k,name,full,title:GameStory.book(k).title,shots:GameStory.scenes(k)}];
}));
