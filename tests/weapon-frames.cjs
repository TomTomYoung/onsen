// Run with Node.js and sharp, using the same WebP files as the game.
'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const sharp=require('sharp');
const clips=require('../js/weapon-attacks.js');

(async()=>{
  const images=new Set();
  for(const clip of clips){
    const {sheet,starts,contact,weight,offset,reach,height}=clip;
    assert.equal(starts.length,25);
    assert.equal(starts[0],0);
    assert.ok(starts.every((t,i)=>t<120 && (!i||t>starts[i-1])),sheet);
    assert.equal(offset.length,120);
    assert.deepEqual(offset[0],[0,0]);
    assert.deepEqual(offset[contact],[100,0]);
    assert.deepEqual(offset.at(-1),[0,0]);
    const hit=starts.indexOf(contact);
    assert.ok(hit>=0 && starts[hit+1]===contact+weight,sheet+' hit hold');

    const {data,info}=await sharp(path.join(__dirname,'../assets',sheet+'.webp'))
      .ensureAlpha().raw().toBuffer({resolveWithObject:true});
    assert.deepEqual([info.width,info.height],[640,560]);
    for(let i=0;i<25;i++){
      const label=sheet+' #'+(i+1);
      const frame=Buffer.alloc(128*112*4);
      for(let y=0;y<112;y++){
        const row=((Math.floor(i/5)*112+y)*640+(i%5)*128)*4;
        data.copy(frame,y*512,row,row+512);
      }
      for(let k=0;k<frame.length;k+=4){
        // Ignore invisible RGB padding when comparing actual drawings.
        if(!frame[k+3]){frame.writeUInt32BE(0,k);continue}
        const x=k/4%128,y=Math.floor(k/512);
        if(x===0||x===127||y===0||y>103)assert.fail(label+' touches boundary');
      }
      const pixels=frame.toString('base64');
      assert.ok(!images.has(pixels),label+' duplicate drawing');
      images.add(pixels);
      if(i===hit){
        const tip=((104-height)*128+60+reach)*4;
        assert.equal(frame[tip+3],255,label+' impact in transparent space');
      }
    }
  }
  console.log(images.size,'distinct weapon drawings, clear borders and opaque impact points OK');
})().catch(error=>{console.error(error);process.exitCode=1});
