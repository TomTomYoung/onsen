'use strict';
// Keep one playhead per track. A keyboard or pointer gesture starts playback.
const Music = (() => {
  const pref = 'onsen:music:volume';
  const tracks = {}, levels = [0, .16, .34, .58], labels = ['切', '小', '中', '大'];
  let level = 2, unlocked = false, wanted = 'town', fadeTimer, victory = false, blocked = false;
  const button = document.getElementById('music');
  try {
    const value = localStorage.getItem(pref);
    if (value != null && levels[+value] != null) level = +value;
  } catch {}
  function label() {
    button.textContent = '♪ BGM　' + (blocked && level ? '再生' : labels[level]);
    button.title = 'V　BGMの音量を切替（小・中・大・切）';
  }
  function track(key) {
    if (!tracks[key]) {
      const a = new Audio(window.ON_MUSIC?.[key] || 'music/' + key + '.mp3');
      a.volume = 0;
      a.loop = key !== 'victory';
      if (!a.loop) a.onended = () => {
        if (wanted === key) { victory = false; switchTo('town'); }
      };
      tracks[key] = a;
    }
    return tracks[key];
  }
  function sync() {
    // The standalone editor contains no external soundtrack files.
    if(window.ON_EMBEDDED_POINT&&!window.ON_MUSIC)return;
    clearInterval(fadeTimer);
    if (!unlocked || document.hidden || !level) {
      for (const a of Object.values(tracks)) { a.pause(); a.volume = 0; }
      return;
    }
    if (wanted === 'quiet') {
      const levels = Object.values(tracks).map(a=>[a,a.volume]);
      const start = performance.now();
      fadeTimer = setInterval(()=>{
        const remaining = Math.max(0,1-(performance.now()-start)/550);
        for (const [a,v] of levels) {
          a.volume=v*remaining;
          if (!remaining) a.pause();
        }
        if (!remaining) clearInterval(fadeTimer);
      },16);
      return;
    }
    const a = track(wanted);
    if (a.paused) a.play().then(() => { blocked = false; label(); }).catch(e => {
      if (a === tracks[wanted] && e.name !== 'AbortError') { blocked = true; label(); }
    });
    const original = Object.values(tracks).map(t => [t, t.volume]);
    const start = performance.now();
    fadeTimer = setInterval(() => {
      const t = Math.min(1, (performance.now() - start) / 260);
      for (const [item, v] of original) {
        item.volume = (1 - t) * v + t * (item === a ? levels[level] : 0);
        if (t === 1 && item !== a) item.pause();
      }
      if (t === 1) clearInterval(fadeTimer);
    }, 16);
  }
  function switchTo(key) {
    if (wanted === key) return;
    wanted = key;
    if (key !== 'town' && tracks[key]) tracks[key].currentTime = 0;
    sync();
  }
  function unlock(e) {
    if (e.target === button || (e.key || '').toLowerCase() === 'v') return;
    if (!unlocked || blocked) { unlocked = true; sync(); }
  }
  function toggle() {
    if(window.ON_EMBEDDED_POINT&&!window.ON_MUSIC)return;
    unlocked = true;
    if (!blocked) level = (level + 1) % levels.length;
    blocked = false;
    if (!level && victory) { victory = false; wanted = 'town'; }
    try { localStorage.setItem(pref, level); } catch {}
    label();
    sync();
    button.blur();
  }
  button.onclick = toggle;
  addEventListener('pointerdown', unlock, true);
  addEventListener('keydown', unlock, true);
  document.addEventListener('visibilitychange', sync);
  addEventListener('pagehide', () => { for (const a of Object.values(tracks)) a.pause(); });
  addEventListener('pageshow', sync);
  label();
  return {
    toggle,
    silence() {
      clearInterval(fadeTimer);
      for (const a of Object.values(tracks)) { a.pause(); a.volume = 0; }
    },
    combat() { victory = false; switchTo('battle'); },
    result(won) {
      victory = won && level > 0;
      switchTo(victory ? 'victory' : 'town');
    },
    field() { if (!victory) switchTo('town'); },
    scene(key) { if (['town','battle','quiet','victory'].includes(key)) switchTo(key); },
    get cue() { return wanted; },
  };
})();
