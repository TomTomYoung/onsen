'use strict';
// CHROME=/path/to/chromium node tests/sprite-viewer.cjs [portable.html]
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const portable=process.argv[2];
const url=pathToFileURL(resolve(portable||__dirname+'/../sprites.html')).href;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROME||undefined});
  try{
    const p=await browser.newPage({viewport:{width:1280,height:800}});
    const errors=[],external=[];
    p.setDefaultTimeout(15000);
    p.on('pageerror',err=>errors.push(err.message));
    p.on('request',r=>{
      if(!r.url().startsWith('data:')&&r.url()!==url)external.push(r.url().slice(0,120));
    });
    await p.context().setOffline(true);
    await p.addInitScript(()=>{
      localStorage.setItem('onsen.spriteCycles.v1',JSON.stringify({frameCount:2,durationMs:1500,individual:true}));
      const original=CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
        this.canvas.lastSource={image,args};
        return original.call(this,image,...args);
      };
    });
    await p.goto(url);
    const loaded=()=>p.waitForFunction(()=>document.getElementById('save').disabled===false);
    await loaded();
    assert.equal(await p.locator('#list button').count(),142);
    assert.equal(await p.locator('#time').innerText(),'4コマ / 0.8秒');
    assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('onsen.spriteCycles.v1')).frameCount),2);
    const first=await p.locator('#count').innerText();
    await p.waitForFunction(old=>document.getElementById('count').textContent!==old,first);
    await p.locator('#frames button').last().click();
    assert.equal(await p.innerText('#count'),'4 / 4');
    await p.keyboard.press('ArrowRight');
    assert.equal(await p.innerText('#count'),'1 / 4');
    await p.click('#prev');
    await p.click('[data-kind="run"]');
    await loaded();
    const size=await p.locator('#stage').boundingBox();
    await p.fill('#search','戦闘員');
    await p.click('#list button:visible');
    await loaded();
    assert.equal(await p.inputValue('#who'),'80');
    assert.equal(await p.inputValue('#what'),'run');
    assert.equal(await p.innerText('#count'),'4 / 4');
    assert.deepEqual(await p.locator('#stage').boundingBox(),size);
    await p.click('#flip');
    await p.click('[data-kind="runBack"]');
    await loaded();
    assert.ok(await p.isDisabled('#flip'));
    await p.selectOption('#speed','0.25');
    assert.equal(await p.innerText('#time'),'4コマ / 3.2秒');
    await p.fill('#search','');
    await p.click('#compare');
    await p.waitForSelector('#status',{state:'hidden'});
    assert.equal(await p.locator('#gallery button').count(),12);
    await p.selectOption('#group','4');
    await p.waitForSelector('#status',{state:'hidden'});
    await p.click('#after');
    await p.waitForSelector('#status',{state:'hidden'});
    assert.equal(await p.locator('#gallery button').count(),2);
    await p.locator('#gallery button').last().click();
    await loaded();
    assert.equal(await p.inputValue('#who'),'141');
    assert.equal(await p.inputValue('#what'),'runBack');
    await p.selectOption('#group','0');
    for(const width of [960,390,320]){
      await p.setViewportSize({width,height:740});
      assert.equal(await p.evaluate(()=>document.body.scrollWidth),width);
    }
    await p.selectOption('#who','2');
    await p.selectOption('#what','holdBow');
    await loaded();
    if(portable){
      const [download]=await Promise.all([p.waitForEvent('download'),p.click('#save')]);
      assert.equal(download.suggestedFilename(),'002-野中 茜-holdBow.png');
      const info=await require('sharp')(await download.path()).metadata();
      assert.deepEqual([info.width,info.height,info.hasAlpha],[576,144,true]);
      assert.deepEqual(external,[]);
    }
    // Exercise the actual buttons, not just the list of supported keys. Check
    // the sheet, crop, exposure and canvas bounds emitted by the renderer.
    const result=await p.evaluate(async()=>{
      const $=id=>document.getElementById(id);
      const strips=[...document.querySelectorAll('#frames canvas')],images=new Set();
      let actions=0;
      const addresses=new Set();
      for(let row=0;row<142;row++){
        $('who').value=row;
        $('who').dispatchEvent(new Event('change'));
        const buttons=[...document.querySelectorAll('#motion button')];
        const extra={0:1,2:3,31:1,82:2,133:2}[row]||0;
        if(buttons.length!==(row<32?26:20)+extra)throw Error('actions '+row);
        for(const b of buttons){
          b.click();
          while($('save').disabled){
            if($('status').textContent.includes('ません'))throw Error('missing image '+row);
            await new Promise(r=>setTimeout(r,15));
          }
          const key=b.dataset.kind;
          if($('what').value!==key)throw Error('selection '+key);
          actions++;
          for(const [i,canvas] of strips.entries()){
            const {image,args}=canvas.lastSource;
            const [x,y,w,h]=args;
            const main=SpriteCycles.cell(row,key,i);
            const line=['deepBow','holdBow','endBow','phone'].indexOf(key);
            const c=main||(key==='cryOut'?IdleSprites.cryCell(i):line>=0?IdleSprites.heldCell(line,i):{
              key:'cycleShout',x:144*(i+(key==='shoutBattle'?4:0)),y:row===82?0:144,w:144,h:144
            });
            if(x!==c.x||y!==c.y||w!==c.w||h!==c.h||x+w>image.naturalWidth||y+h>image.naturalHeight)
              throw Error('crop '+[row,key,i]);
            if(!images.has(image)){
              const data=$('sheet-'+c.key);
              if(data?image.src!=='data:image/webp;base64,'+data.textContent:!image.src.endsWith('/'+c.key+'.webp'))
                throw Error('wrong image '+c.key);
              images.add(image);
            }
            addresses.add([c.key,x,y].join('/'));
          }
        }
      }
      return [images.size,actions,addresses.size];
    });
    assert.deepEqual(result,[86,3041,12164]);
    if(portable)assert.deepEqual(external,[]);
    assert.deepEqual(errors,[]);
    console.log('142 cast entries, 86 sheets, 3041 actions, 12164 frames OK',portable?'(standalone, offline)':'(game files)');
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
