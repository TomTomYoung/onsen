// Use the real file loader. It must work without readback of cross-origin canvas pixels.
const {chromium} = require('playwright');
const {resumeSave} = require('./resume.cjs');
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const game = pathToFileURL(path.resolve(process.argv[2] || path.join(__dirname,'../index.html'))).href;
(async () => {
  const b = await chromium.launch({executablePath:process.env.CHROME || undefined});
  try {
    const p = await b.newPage({viewport:{width:960,height:636}});
    const errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.addInitScript(() => localStorage.setItem('onsen:hinata:office:6',JSON.stringify({
      v:3, area:10, x:95, y:191, time:660, rate:0,
      stage:Array(30).fill(0), mio:{at:null, joined:false, fused:true},
    })));
    await p.goto(game);
    await resumeSave(p);
    await p.waitForFunction(() => !!field?.player && !lock);
    const results = await p.evaluate(() => {
      function check(value,message) { if (!value) throw Error(message); }
      check(S.area===10 && ground(S.x,S.y,10) && S.y>191, 'bed save recovery');
      check(art.castExtras.width===198 && art.castExtras.height===336, 'cast atlas');
      check(art.homeProps.width===360 && art.homeProps.height===360, 'tools atlas');
      check(art.fieldProps.width===576 && art.fieldProps.height===576, 'field atlas');
      const checked = new Set();
      for (const flat of flats) {
        const id = flat.id;
        const job = scheduleFor(id).find(row => row.k === 'desk');
        check(job, 'no desk event ' + id);
        Object.assign(S,{area:flat.area, x:480, y:505, time:Math.ceil(job.at + job.duration)});
        field.populate();
        check(field.player.sprite.displayHeight===84, 'scale ' + id);
        const resident = field.locals.find(n=>n.id===id);
        check(resident?.task?.visible, 'working pose ' + id);
        const {prop,name} = flat.spots.desk;
        tapMap(prop);
        for (let tick=0; route && tick<500; tick++) walk(50);
        check(lock && el('overlay').innerText.includes(name), 'tap missed ' + name);
        checked.add(name);
        closePanel();
        S.time = 15;
        field.populate();
        check(field.locals.some(n=>n.sprite.texture.key === 'sleep'+id),'pillow ' + id);
      }
      for (let i=1;i<=5;i++) {
        check(!ground(480,380,i) && ground(480,395,i), 'table legs');
        check(ground(480,225,i), 'door');
        Object.assign(S,{x:480,y:420,area:i});
        field.populate();
        check(field.textures.exists('common-'+i),'hall texture');
      }
      for (const a of [0,6,7,8]) {
        S.area=a;
        field.populate();
        const h=field.player.sprite.displayHeight;
        check(Math.abs(h-84*(a===8?960/1248:1))<.01,'area scale ' + a);
      }
      return checked.size;
    });
    assert.equal(results,30);
    assert.deepEqual(errors,[]);
    console.log('30 occupied desks tapped, 30 sleepers, 5 halls, imported save and map scales OK');
  } finally { await b.close(); }
})().catch(e=>{ console.error(e); process.exitCode=1; });
