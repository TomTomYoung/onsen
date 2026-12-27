// No external dependencies. Test all three render paths and the local-file loader.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const read = (name) => fs.readFileSync(path.join(__dirname, '..', name));
const atlas = read('assets/walk.webp');
assert.equal(atlas.toString('ascii', 8, 16), 'WEBPVP8L');
assert.equal(atlas.readUInt32LE(4) + 8, atlas.length);
const packed = atlas.readUInt32LE(21);
const width = (packed & 16383) + 1;
const height = ((packed >>> 14) & 16383) + 1;
assert.deepEqual([width, height], [88, 31 * 112]);
const hd = read('assets/walkCast.webp');
assert.equal(hd.toString('ascii',8,16), 'WEBPVP8L');
assert.equal(hd.readUInt32LE(4) + 8, hd.length);
const size = hd.readUInt32LE(21);
const hdWidth = (size & 16383) + 1, hdHeight = ((size >>> 14) & 16383) + 1;
assert.deepEqual([hdWidth, hdHeight], [264, 31 * 336]);

const src = ['data', 'art', 'mio-art', 'start'].map((file) => read('js/' + file + '.js').toString()).join('\n');
function canvas() {
  const ctx = {
    save() {}, restore() {}, translate() {}, scale() {}, fillRect() { this.painted = true; },
    drawImage(...args) { this.crop = args; },
    getImageData() { return { data: new Uint8ClampedArray(22 * 28 * 4) }; },
    putImageData() {},
  };
  return { getContext: () => ctx };
}

async function boot(search) {
  const Phaser = { Scene: class {}, Game: class {} };
  const env = {
    location: { search }, URLSearchParams, Phaser, window: { Phaser },
    W: 960, H: 540, restore() {}, worldScene() { return {}; }, addEventListener() {},
    document: { createElement: canvas, documentElement: { style: { setProperty() {} } } },
    Image: class {
      set src(url) {
        this.url = url;
        this.naturalWidth = url.endsWith('walkCast.webp') ? hdWidth : width;
        this.naturalHeight = url.endsWith('walkCast.webp') ? hdHeight : height;
        this.onload();
      }
    },
  };
  return vm.runInNewContext(src.slice(0, src.indexOf('run().catch(')) +
    '\nresize = () => {}; run().then(() => ({ art, residents, actorKey, MioArt }))', env);
}

async function check() {
  const { art, residents, actorKey, MioArt } = await boot('');
  assert.equal(art.walkCast.url, 'assets/walkCast.webp');
  assert.equal(art.walk, undefined);
  assert.equal(residents.length, 30);
  const images = new Map();
  const scene = { textures: { exists: (k) => images.has(k), addImage: (k, c) => images.set(k, c) } };
  const stage = canvas().getContext();
  function person(id, d, f) {
    MioArt.paint(stage, (p) => p.person(id, 11, 28, d, 1, f));
    const src = stage.crop[0];
    if (typeof id === 'number') assert.deepEqual([src.width,src.height],[66,84]);
    return src.getContext();
  }
  for (let id = -1; id < residents.length; id++) {
    for (let d = 0; d < 4; d++) {
      for (let f = 0; f < 4; f++) {
        const key = actorKey(scene, id, d, f);
        const expected = [art.walkCast, 66 * f, (id + 1) * 336 + 84 * d, 66, 84, 0, 0, 22, 28];
        assert.deepEqual([images.get(key).width,images.get(key).height],[66,84]);
        assert.deepEqual(images.get(key).getContext().crop, expected);
        assert.deepEqual(person(id, d, f).crop, expected);
      }
    }
  }
  assert.equal(images.size, 496);
  for (const role of ['boy', 'girl', 'dad', 'parent']) {
    const row = ['girl','boy','dad','parent'].indexOf(role);
    for (let d = 0; d < 4; d++)
      assert.deepEqual(person(role,d,0).crop, [art.castExtras, (d === 3 ? 1 : d)*66, row*84, 66,84,0,0,22,28]);
  }
  const dot = await boot('?sprites=dot');
  assert.equal(dot.art.walkCast,undefined);
  assert.equal(dot.art.walk.url,'assets/walk.webp');
  images.clear();
  for (let id=-1; id<residents.length; id++) for (let d=0; d<4; d++) for (let f=0; f<4; f++) {
    const k=dot.actorKey(scene,id,d,f);
    assert.deepEqual(images.get(k).getContext().crop,[dot.art.walk,22*f,(id+1)*112+28*d,22,28,0,0,22,28]);
  }
  const old = await boot('?sprites=classic');
  assert.equal(old.art.walk, undefined);
  assert.equal(old.art.walkCast, undefined);
  images.clear();
  const ctx = images.get(old.actorKey(scene, 0, 3, 0)).getContext();
  assert.ok(ctx.painted && !ctx.crop);
  console.log('Walk OK: 496 field and story frames, 4 supporting roles, DotEditor and classic modes.');
}
check().catch((e) => { console.error(e); process.exitCode = 1; });

