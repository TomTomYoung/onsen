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
  return { arm, ring, sample, reset() { ring(false); armed = false; }, get ready() { return armed; }, get sounding() { return !!source && audio?.state === 'running'; } };
})();
