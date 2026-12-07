// Sari and the Night Ferry — audio: every sound is synthesised with the
// Web Audio API, so the game loads no sound files and makes no network
// request. A match strike, a chest chime, a rope bell and a soft river bed.
export function createAudio() {
  let ctx = null;
  let muted = false;
  let riverNodes = null;

  function ensure() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    return ctx;
  }

  function tone(freq, at, dur, type, gain) {
    const c = ensure();
    if (!c || muted) return;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, c.currentTime + at);
    g.gain.exponentialRampToValueAtTime(gain || 0.12, c.currentTime + at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + at + dur);
    osc.connect(g).connect(c.destination);
    osc.start(c.currentTime + at);
    osc.stop(c.currentTime + at + dur + 0.05);
  }

  function noise(at, dur, gain) {
    const c = ensure();
    if (!c || muted) return;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const g = c.createGain();
    g.gain.value = gain || 0.08;
    const f = c.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 1800;
    src.connect(f).connect(g).connect(c.destination);
    src.start(c.currentTime + at);
  }

  function unlock() {
    const c = ensure();
    if (c && c.state === 'suspended') c.resume();
    startRiver();
  }

  function startRiver() {
    const c = ensure();
    if (!c || riverNodes || muted) return;
    const len = c.sampleRate * 2;
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i += 1) {
      last = (last + (Math.random() * 2 - 1) * 0.02) * 0.985;
      data[i] = last * 0.6;
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 320;
    const g = c.createGain();
    g.gain.value = 0.05;
    src.connect(f).connect(g).connect(c.destination);
    src.start();
    riverNodes = { src, g };
  }

  return {
    unlock,
    toggleMute() {
      muted = !muted;
      if (riverNodes) riverNodes.g.gain.value = muted ? 0 : 0.05;
      return muted;
    },
    get muted() { return muted; },
    click() { tone(660, 0, 0.08, 'triangle', 0.05); },
    denied() { tone(196, 0, 0.18, 'sawtooth', 0.04); tone(147, 0.1, 0.22, 'sawtooth', 0.03); },
    open() { tone(523, 0, 0.25, 'triangle', 0.09); tone(659, 0.08, 0.3, 'triangle', 0.09); tone(784, 0.16, 0.4, 'triangle', 0.08); },
    light() { noise(0, 0.25, 0.1); tone(392, 0.05, 0.5, 'sine', 0.07); tone(587, 0.12, 0.6, 'sine', 0.05); },
    bell() {
      tone(523, 0, 1.4, 'sine', 0.14);
      tone(784, 0, 1.1, 'sine', 0.08);
      tone(1046, 0.02, 0.9, 'sine', 0.05);
      tone(523, 0.55, 1.4, 'sine', 0.12);
      tone(784, 0.55, 1.1, 'sine', 0.07);
    },
  };
}
