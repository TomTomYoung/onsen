'use strict';
// A mechanical telephone bell. Render the same strikes offline for QA and playback.
const Landline = (() => {
  let audio, source, buffer, armed = false;
  function sample(ctx) {
    const rate = ctx.sampleRate, clip = ctx.createBuffer(1, rate * 3, rate);
    const channel = clip.getChannelData(0);
    for (let k = 0; k < 16; k++) {
      const at = Math.round(k * rate * 0.061);
      const hz = k % 2 ? 1081 : 878;
      for (let i = 0; i < rate * .25; i++) {
        const t = i / rate, w = 2 * Math.PI * hz * t;
        channel[at+i] += Math.min(1, t * 1600) * Math.exp(-23 * t) *
          (.125 * Math.sin(w) + .069 * Math.sin(w * 2.74) + .036 * Math.sin(w * 4.13));
      }
    }
    return clip;
  }
  function arm() {
    armed = true;
    try {
      audio ||= new AudioContext();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
    } catch { /* The telephone also has a visible ring and a text prompt. */ }
  }
  function ring(on) {
    if (!on || document.hidden || !armed) {
      if (source) { source.stop(); source.disconnect(); source = null; }
    } else if (!source && audio) {
      buffer ||= sample(audio);
      source = audio.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      source.connect(audio.destination);
      source.start();
    }
  }
  addEventListener('pagehide', () => ring(false));
  document.addEventListener('visibilitychange', () => { if (document.hidden) ring(false); });
  function pulse(){
    arm();
    if(!audio || document.hidden) return;
    for(const beat of [0,.66]) for(const [offset,hz] of [[0,83],[.145,61]]) {
      const t=audio.currentTime+beat+offset, osc=audio.createOscillator(), g=audio.createGain();
      osc.frequency.setValueAtTime(hz,t);
      osc.frequency.exponentialRampToValueAtTime(39,t+.14);
      g.gain.setValueAtTime(.001,t);
      g.gain.exponentialRampToValueAtTime(.38,t+.015);
      g.gain.exponentialRampToValueAtTime(.001,t+.2);
      osc.connect(g).connect(audio.destination);
      osc.start(t);osc.stop(t+.21);
    }
  }
  function knock(){
    arm();
    if(!audio || document.hidden)return;
    for(const dt of [0,.18]){
      const t=audio.currentTime+dt,osc=audio.createOscillator(),g=audio.createGain();
      osc.frequency.setValueAtTime(718,t);
      osc.frequency.exponentialRampToValueAtTime(388,t+.038);
      g.gain.setValueAtTime(.1,t);g.gain.exponentialRampToValueAtTime(.0001,t+.12);
      osc.connect(g).connect(audio.destination);osc.start(t);osc.stop(t+.13);
    }
  }
  return { arm, ring, pulse, knock, sample, reset() { ring(false); armed = false; }, get ready() { return armed; }, get sounding() { return !!source && audio?.state === 'running'; } };
})();
