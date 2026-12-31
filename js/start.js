'use strict';
const asset = (name) => window.ON_ART?.[name] || 'assets/' + name + '.webp' + (/^cycle/.test(name)?'?v=cast4b':'');
const art = {};
const pixels = {
  sun: [
    '.....y.....',
    '..y.....y..',
    '....ooo....',
    '...oyyyo...',
    '..oyvvvyo..',
    'y.oyvvyyo.y',
    '..oyyyryo..',
    '...oyyyo...',
    '....ooo....',
    '..y.....y..',
    '.....y.....',
  ],
  map: [
    '...oo..oo..',
    '.ooggooffoo',
    'owgggofgfwo',
    'owfggoffgwo',
    'ogfffofggoo',
    'ofggfooofgo',
    'offfgoofffo',
    'ogfffofggoo',
    'owgggooggwo',
    'ooo..oo.ooo',
  ],
  book: [
    '...ooooooo.',
    '..owwwwwwo.',
    '.occccccco.',
    '.ocoooooco.',
    '.ocoyyyoco.',
    '.ocoooooco.',
    '.occccccco.',
    '.occccccco.',
    '.ooooooooc.',
    '.owwwwwwwo.',
    '.ooooooooo.',
  ],
  menu: [
    '...........',
    '.ooooooooo.',
    '.offfffffo.',
    '.ooooooooo.',
    '...........',
    '.ooooooooo.',
    '.offfffffo.',
    '.ooooooooo.',
    '...........',
    '.offfffffo.',
    '.ooooooooo.',
  ],
  heart: [
    '..ooo.ooo..',
    '.owrroprro.',
    'owrrrprrrro',
    'orrrrprrrro',
    'oprrrrrrrpo',
    '.opppppppo.',
    '..opppppo..',
    '...opppo...',
    '....opo....',
    '.....o.....',
  ],
  flag: [
    '.oo........',
    'oyyoorrooo.',
    '.oorrrrpppo',
    '.oorrprrrro',
    '.oorrpppppo',
    '.ooooooooo.',
    '.oo........',
    '.oo........',
    '.oo........',
    '.oo........',
    'oooo.......',
  ],
};
const icons = {};
function icon(key, scale) {
  if (!icons[key]) {
    const c = document.createElement('canvas');
    c.width = c.height = 11;
    const cx = c.getContext('2d');
    const pal = {
      y: '#ffb631',
      v: '#fff393',
      o: '#120f23',
      p: '#c33854',
      r: '#ff6565',
      w: '#fff9da',
      f: '#ffe3a0',
      g: '#50bc96',
      c: '#ea8555',
    };
    pixels[key].forEach((row, y) =>
      [...row].forEach((a, x) => {
        if (pal[a]) {
          cx.fillStyle = pal[a];
          cx.fillRect(x, y, 1, 1);
        }
      }),
    );
    icons[key] = c.toDataURL();
  }
  return '<img alt="" class="icon" src="' + icons[key] + '" width="' + 11 * scale + '">';
}
function resize() {
  const h = el('controls').offsetHeight;
  const zoom = Math.min(innerWidth / W, (innerHeight - h) / 600);
  el('frame').style.width = W * zoom + 'px';
  el('frame').style.height = 600 * zoom + 'px';
  el('game').style.transform = 'scale(' + zoom + ')';
  field?.scale.updateBounds();
}
function listen() {
  el('sun').innerHTML = icon('sun', 3);
  for (const [id, sym, name, fn] of [
    ['map', 'map', '地図', mapPanel],
    ['book', 'book', '住人帳', () => book()],
    ['menu', 'menu', 'メニュー', menu],
  ]) {
    const b = el(id + 'Btn');
    b.innerHTML = icon(sym, 2) + name;
    b.onclick = fn;
  }
  el('familyBtn').onclick = Mio.hub;
  el('q-status').onclick = StatusMenu.show;
  function openBag() {
    if (fight || StatusMenu.open()) return;
    if (MioField.active()) MioField.key('i',true);
    else if (!lock || el('overlay').querySelector('.main-menu')) StatusMenu.bag();
  }
  el('tips').onclick = e => {
    if (e.target.closest('#statusBtn')) StatusMenu.show();
    if (e.target.closest('#bagBtn')) openBag();
  };
  el('action').onclick = interact;
  el('goal').onclick = () => go(objective().to);
  el('stats').onclick = StatusMenu.show;
  el('clock').onclick = clockPanel;
  el('homesBtn').onclick = () => directory();
  resize();
  if (!Akane.direct) save();
  const normalized = (e) => (e.key.length === 1 ? e.key.toLowerCase() : e.key);
  addEventListener('keydown', (e) => {
    const k = normalized(e);
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if ((k === 'Enter' || k === ' ') && e.target.matches?.('#controls > button')) return;
    if (StartMenu.open()) {
      e.preventDefault();
      if (!e.repeat) StartMenu.key(k);
      return;
    }
    if (k === 'n' && !fight?.episode && !e.repeat && !el('status').querySelector('form')) {
      e.preventDefault();
      return StartMenu.show('confirm');
    }
    if (StatusMenu.open()) {
      if (el('status').querySelector('form')) {
        if (k === 'Escape') { e.preventDefault(); StatusMenu.key(k); }
        return;
      }
      e.preventDefault();
      if (!e.repeat || k.startsWith('Arrow')) StatusMenu.key(k);
      return;
    }
    if (k === ' ') {
      e.preventDefault();
      if (!e.repeat) StatusMenu.show();
      return;
    }
    if (k === 'v' || (e.target === el('music') && k === 'Enter')) {
      e.preventDefault();
      if (!e.repeat) Music.toggle();
      return;
    }
    const ok = ['a', 'z', 'Enter'].includes(k),
      x = k === 's' || k === 'x' || k === 'Escape';
    if (ok || x || k.startsWith('Arrow')) e.preventDefault();
    if (fight) {
      e.preventDefault();
      return Battle.key(k, true, e.repeat);
    }
    if (MioField.active()) return MioField.key(k, true, e.repeat);
    if (k === 'i' && !e.repeat) return openBag();
    if (lock) {
      if (k === 'p' && !e.repeat) {
        if (el('overlay').querySelector('.formation')) return closePanel();
        if (el('overlay').querySelector('[data-party]')) return partyPanel();
      }
      const calendar = el('overlay').querySelector('.schedule');
      if (calendar && (k === 'q' || k === 'e')) return calendar.onDay(k === 'q' ? -1 : 1);
      if (!e.repeat && ok)
        el('overlay')
          .querySelector('[data-i="' + selected + '"]')
          ?.click();
      else if (x && !e.repeat) cancel?.();
      else {
        const delta = {
          ArrowRight: 1,
          ArrowLeft: -1,
          ArrowDown: cols,
          ArrowUp: -cols,
        }[k];
        if (delta) {
          const all = el('overlay').querySelectorAll('[data-i]');
          let j = selected;
          for (let i = 0; i < all.length; i++) {
            j = (j + delta + all.length) % all.length;
            if (!all[j].disabled) {
              pick(j);
              break;
            }
          }
        }
      }
      return;
    }
    if (k.startsWith('Arrow') || k === 'Shift') keys[k] = true;
    if (e.repeat) return;
    if (ok) interact();
    if (x) {
      if (route) stop();
      else menu();
    }
    if (k === 'm') mapPanel();
    if (k === 't') clockPanel();
    if (k === 'h') directory();
    if (k === 'r') book();
    if (k === 'p') partyPanel();
  });
  addEventListener('keyup', (e) => {
    if (fight) Battle.key(normalized(e),false);
    else if (MioField.active()) MioField.key(normalized(e), false);
    delete keys[normalized(e)];
  });
  addEventListener('blur', () => {
    keys = {};
    MioField.blur();
    if (fight) Battle.blur();
    if (!fight || fight.story || fight.episode) save();
  });
  document.addEventListener('visibilitychange', () => {
    if(document.hidden && fight) Battle.blur();
  });
  addEventListener('pagehide', () => {
    if (!fight || fight.story || fight.episode) save();
  });
}
async function run() {
  resize();
  if (!EventPlay.current && !WeaponCatalog.request()) restore();
  addEventListener('resize', resize);
  const sheets = [...IdleSprites.names,...GaitSprites.names,...ActorPoses.names.slice(0,4),...ActorPoses.names.slice(-4),'town', 'rooms', 'office', 'baths', 'bandai', 'faces', 'enemies', 'residence', 'utility', 'atelier', 'interests', 'foyers', 'battleFoes', 'battleCast', 'battleReady', 'partyAttacks', ...WeaponAttacks.map(clip=>clip.sheet),...MotionClips.assets];
  sheets.push('stageMap', 'hallMap', 'ridgeSoil','ridgeFlora','ridgeTransit','ridgeLand0','ridgeLand1','ridgeLand2','ridgeRooms','ridgeHide0','ridgeHide1','ridgeHide2','ridgeTools','ridgeFoes', 'akD', 'springMap', 'dryPool', 'fieldProps', 'homeProps', 'castExtras');
  const sprites = new URLSearchParams(location.search).get('sprites');
  if (sprites !== 'classic') sheets.push(sprites === 'dot' ? 'walk' : 'walkCast');
  await Promise.all(
    sheets.map(
      (key) =>
        new Promise((resolve, reject) => {
          document.documentElement.style.setProperty('--' + key, 'url(' + asset(key) + ')');
          const img = new Image();
          img.onload = () => {
            if (key === 'walkCast' || key === 'walk') {
              const k = key === 'walkCast' ? 3 : 1;
              if (img.naturalWidth !== 88*k || img.naturalHeight !== (residents.length + 1)*112*k) {
                reject(Error(key + ' 画像のサイズ'));
                return;
              }
            }
            art[key] = img;
            resolve();
          };
          img.onerror = () => reject(Error(key));
          img.src = asset(key);
        }),
    ),
  );
  if (!window.Phaser) throw Error('Phaser');
  const game=new Phaser.Game({
    type: Phaser.CANVAS,
    width: W,
    height: H,
    parent: 'view',
    pixelArt: true,
    roundPixels: true,
    backgroundColor: '#1c1d32',
    banner: false,
    audio: { noAudio: true },
    scene: Object.assign(new Phaser.Scene('Field'), worldScene()),
  });
  if(EventPlay.trial)addEventListener('pagehide',()=>game.destroy(true),{once:true});
}
run().catch((e) => {
  if(window.ON_TRIAL)parent.postMessage({type:'trial-failure',message:e.message},'*');
  el('boot').innerText = '読み込み失敗（' + e.message + '）。ファイルをすべて展開して開いてください。';
});
