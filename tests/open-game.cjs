'use strict';
// Match the deployed origin for all browser tests, including nested EventPlay
// frames. File/portable launches are covered separately in scenario-book.cjs.
const {fileURLToPath}=require('node:url');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),origin='http://localhost:8173';
const attached=new WeakSet();
module.exports=async function openGame(page,href){
  const u=new URL(href),context=page.context();
  if(u.protocol==='file:'&&path.dirname(fileURLToPath(u))===root){
    if(!attached.has(context)){
      await context.route(origin+'/**',route=>{
        const url=new URL(route.request().url());
        const file=path.resolve(root,'.'+url.pathname);
        if(!file.startsWith(root+path.sep)||!fs.existsSync(file))return route.abort();
        return route.fulfill({path:file});
      });
      attached.add(context);
    }
    href=origin+'/'+path.basename(u.pathname)+u.search+u.hash;
  }
  await page.goto(href);
  await page.evaluate(()=>typeof storyReady==='undefined'?null:storyReady);
};
