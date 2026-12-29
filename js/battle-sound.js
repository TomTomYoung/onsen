'use strict';
// One Web Audio context for combat. No network fetches or speech services at play time.
const BattleSound = (() => {
  const cache = new Map(), active = new Set();
  let ctx, voices, lastVoice;
  const variants = { m: 0, f: 0 };
  function toggle(id, label) {
    const button = document.getElementById(id), key = 'onsen:' + id;
    if(!button)return ()=>true; // Standalone viewer has its own master mute.
    let on = true;
    try { on = localStorage.getItem(key) !== 'off'; } catch {}
    const render = () => {
      button.textContent = label + (on ? ' 入' : ' 切');
      button.setAttribute('aria-pressed', String(on));
    };
    button.onclick = () => {
      on = !on;
      if (!on) stop(id);
      try { localStorage.setItem(key, on ? 'on' : 'off'); } catch {}
      render();
      button.blur();
    };
    render();
    return () => on;
  }
  const soundOn = toggle('attackSound', '攻撃音');
  const voiceOn = toggle('battleVoice', '声・鳴き声');
  function arm() {
    try {
      if (!ctx) {
        ctx = new AudioContext({latencyHint:'interactive'});
        const bytes = Uint8Array.from(atob(Kiai.audio), ch => ch.charCodeAt(0));
        ctx.decodeAudioData(bytes.buffer).then(buf => { voices = buf; }).catch(() => {});
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    } catch { /* Visual effects and input still work without Web Audio. */ }
  }
  addEventListener('pointerdown', arm, true);
  addEventListener('keydown', arm, true);
  addEventListener('pagehide', () => stop());
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });

  function stop(channel) {
    for (const entry of active) {
      if (!channel || channel === entry.channel) entry.source.stop();
    }
  }
  function play(buffer, level, speed, clip, channel = clip ? 'battleVoice' : 'attackSound') {
    const source = ctx.createBufferSource(), gain = ctx.createGain();
    const entry = {source, channel};
    source.buffer = buffer;
    source.playbackRate.value = speed;
    gain.gain.value = level;
    source.connect(gain).connect(ctx.destination);
    active.add(entry);
    source.onended = () => {
      source.disconnect();
      gain.disconnect();
      active.delete(entry);
      if (lastVoice === entry) lastVoice = null;
    };
    if (clip) {
      if (lastVoice) lastVoice.source.stop();
      lastVoice = entry;
      source.start(0, ...clip);
    } else source.start();
  }

  // Build short mono effects once. Keep noise independent of combat RNG.
  function render(kind) {
    const rate = 24000, tau = 2*Math.PI;
    const seconds = {heartbeat:.47, engine:1.12, brake:.48, bell:1, swing:.15, sweep:.25, snap:.16, fire:.49, guard:.32, metal:.29, heavy:.34, slash:.21}[kind] || .19;
    const buf = ctx.createBuffer(1, Math.ceil(rate*seconds), rate);
    const data = buf.getChannelData(0);
    let seed = 137, low = 0, mid = 0;
    for (let i = 0; i < data.length; i++) {
      const t = i/rate, s = t/seconds;
      seed = Math.imul(seed, 1664525) + 1013904223 | 0;
      const noise = seed / 2147483648;
      low += .12*(noise-low);
      mid += .62*(noise-mid);
      const air = mid-low;
      const ring = (hz, decay) => Math.sin(tau*hz*t)*Math.exp(-decay*t);
      const knock = (base, bend) => Math.sin(tau*(base*t + .012*bend*(1-Math.exp(-t/.012))));
      let v;
      if(kind==='heartbeat'){
        const thump=(dt,hz)=>dt<0?0:Math.sin(tau*(hz*dt+1.6*(1-Math.exp(-32*dt))))*
          (1-Math.exp(-220*dt))*Math.exp(-16*dt);
        v=1.6*thump(t,69)+.87*thump(t-.136,82)+.28*thump(t,138);
      } else if (kind === 'engine') {
        const phase=tau*(38*t+33*t*t);
        v=(.33*Math.sin(phase)+.24*Math.sin(phase*2)+low*1.6)*(.5+.5*Math.sin(phase*3))*(.65+s);
      } else if (kind === 'brake') {
        v=(.23*Math.sin(tau*(1090*t-627*t*t))+.65*air)*Math.sin(Math.PI*s);
      } else if (kind === 'bell') {
        v=.41*ring(1175,4)+.19*ring(2354,6)+.12*ring(3527,8);
      } else if (kind === 'swing' || kind === 'sweep') {
        const wind = Math.sin(Math.PI*s);
        v = wind*wind*(1.8*low + air*(.22+.9*s));
      } else if (kind === 'snap') {
        v = (.58*knock(370,860) + .88*air)*Math.exp(-29*t);
      } else if (kind === 'fire') {
        v = (1.55*low + .5*air)*Math.exp(-7*t) + .6*knock(61,184)*Math.exp(-14*t)
          + .23*(ring(2411,28)+ring(3905,30)+ring(4720,34));
      } else if (kind === 'slash') {
        v = (noise-mid)*Math.sin(Math.PI*s)**2 + .3*ring(3230,24) + .2*ring(2177,32);
      } else {
        const hard = kind === 'heavy';
        v = (hard ? .95 : .65)*knock(hard?58:94,185)*Math.exp(-(hard?15:29)*t)
          + 1.3*air*Math.exp(-64*t) + .8*low*Math.exp(-20*t);
        if (kind === 'guard' || kind === 'metal') {
          const h = kind === 'guard' ? 1123 : 703;
          v += .43*ring(h,18) + .29*ring(h*2.72,23) + .18*ring(h*4.17,29);
        } else if (kind === 'wood') {
          v += .59*ring(495,53) + .41*ring(1360,62) + .29*ring(2181,80);
        }
      }
      data[i] = Math.tanh(v*1.6)*Math.min(1, t*1700, (1-s)*10);
    }
    return buf;
  }
  function effect(kind, volume = .36, speed = 1) {
    if (!soundOn() || document.hidden || ctx?.state !== 'running') return;
    if (!cache.has(kind)) cache.set(kind, render(kind));
    play(cache.get(kind), volume, speed);
  }
  function swing(actor, action) {
    if (actor && voiceOn() && voices && !document.hidden && ctx.state === 'running') {
      const gender = actor.role === 'friend' ? 'f' : 'm';
      const take = action.heavy ? 3 : 1 + variants[gender]++ % 2;
      const pitch = actor.role === 'giant' ? .78 : actor.role === 'friend' ? .94 + (actor.id%5)*.028 : 1;
      play(voices, action.heavy ? .34 : .41, pitch, Kiai.clips[gender + take]);
    }
    if (action.weapon === 'sling') effect('snap', .23);
    else effect(action.heavy || action.weapon === 'broom' ? 'sweep' : 'swing', .16, action.projectile ? 1.25 : 1);
  }
  const timbres = {
    bare:['hit',1], stick:['wood',1.15], sword:['wood',.92], paddle:['wood',.72],
    pipe:['metal',.92], bat:['metal',1.35], wrench:['metal',.73], hammer:['heavy',.9],
    shinai:['wood',1.33],katana:['slash',.79],nailBat:['heavy',1.15],
    knife:['slash',1], broom:['sweep',1.24], sling:['hit',1.6], fire:['fire',1],
  };
  const strikes = {
    slash:timbres.knife,cloth:['snap',.94],glove:['hit',.97],kick:['heavy',1.18],palm:['hit',1.23],
    book:['wood',.94],bag:['hit',.78],heavy:['heavy',.8],metal:['metal',1.12],wood:['wood',1.1],
  };
  function impact(action, guarded = false) {
    if (guarded) return effect('guard');
    const clip=action.pose==null?null:AttackData[action.pose];
    const item=action.weapon||action.hand;
    const equipped=item && item!=='bare' && timbres[item];
    const [kind, pitch] = equipped || strikes[clip?.sound] || timbres[clip?.weapon||item] ||
      (action.heavy ? ['heavy',1] : ['hit',1]);
    effect(kind, action.slot < 0 ? .32 : .38, pitch);
  }
  const levels = {cry:.26, effort:.21, launch:.16, impact:.38};
  function enemy(f, slot, stage, heavy = false) {
    const voice = stage === 'cry' || stage === 'effort';
    if (!(voice ? voiceOn() : soundOn()) || document.hidden || !ctx || ctx.state === 'closed') return;
    const id = EnemySound.key(f, slot);
    const key = [id, stage, heavy].join('/');
    if (!cache.has(key)) cache.set(key, EnemySound.render(ctx, id, stage, heavy));
    play(cache.get(key), levels[stage], 1, null, voice ? 'battleVoice' : 'attackSound');
  }
  return { swing, impact, effect, enemy, stop, get context() { return ctx; } };
})();
