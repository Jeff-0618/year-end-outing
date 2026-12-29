// A small drum machine for the 3D games, made of oscillators and noise: no files, nothing copied. It gets faster when the game says so.
const BASS = [55, 0, 55, 82.4, 0, 55, 0, 73.4, 65.4, 0, 65.4, 98, 0, 65.4, 73.4, 49], LEAD = [440, 0, 0, 523, 0, 0, 659, 0, 587, 0, 0, 523, 0, 392, 0, 0];
export function beat(get) { // get() → [AudioContext, where to] or null
  let next = 0, n = 0, hiss = null;
  function hit(ac, to, t, type, f, end, len, vol) { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (end) o.frequency.exponentialRampToValueAtTime(end, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0006, t + len); o.connect(g).connect(to); o.start(t); o.stop(t + len + .02); }
  function hat(ac, to, t, vol, len) { if (!hiss || hiss.sampleRate !== ac.sampleRate) { hiss = ac.createBuffer(1, ac.sampleRate * .2, ac.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = hiss; f.type = 'highpass'; f.frequency.value = 6500; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0006, t + len); s.connect(f).connect(g).connect(to); s.start(t); s.stop(t + len + .02); }
  return (bpm, vol = 1, lead = false) => { // called every frame
    const a = get(); if (!a || !bpm) { next = 0; return; } const [ac, to] = a, st = 15 / bpm; if (next < ac.currentTime - .3) next = ac.currentTime + .05;
    while (next < ac.currentTime + .14) { const k = n++ % 16; if (k % 4 === 0) hit(ac, to, next, 'sine', 128, 44, .16, .26 * vol); if (k % 8 === 4) hat(ac, to, next, .15 * vol, .12); hat(ac, to, next, (k % 2 ? .035 : .06) * vol, .04); if (BASS[k]) hit(ac, to, next, 'triangle', BASS[k] * 2, 0, st * 1.5, .1 * vol); if (lead && LEAD[k]) hit(ac, to, next, 'square', LEAD[k], 0, st * 1.2, .022 * vol); next += st; }
  };
}
