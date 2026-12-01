window.HS = window.HS || {};

let ctx;
const ac = () => (ctx ??= new AudioContext());
const rnd = (a, b) => a + Math.random() * (b - a);

const tone = (f, dur, { type = 'sine', vol = .12, at = 0, to } = {}) => {
  const c = ac(), o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  o.connect(g); g.connect(c.destination);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01);
  g.gain.setValueAtTime(vol, t + dur * .7); g.gain.linearRampToValueAtTime(0, t + dur);
  o.start(t); o.stop(t + dur + .02);
};
const noise = (dur, { hp = 800, lp = 12000, vol = .3, decay = 2 } = {}) => {
  const c = ac(), b = c.createBuffer(1, c.sampleRate * dur, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, decay);
  const s = c.createBufferSource(), h = c.createBiquadFilter(), l = c.createBiquadFilter(), g = c.createGain();
  h.type = 'highpass'; h.frequency.value = hp; l.type = 'lowpass'; l.frequency.value = lp; g.gain.value = vol;
  s.buffer = b; s.connect(h); h.connect(l); l.connect(g); g.connect(c.destination); s.start();
};

HS.sfx = {
  resume: () => ac().resume(),
  thud: (v = .5) => tone(60, .16, { vol: v, to: 35 }),
  squelch: () => { tone(140, .35, { type: 'triangle', vol: .25, to: 45 }); noise(.3, { hp: 100, lp: 700, vol: .25 }); },
  shatter: () => { noise(1.2, { hp: 2500, vol: .5, decay: 4 }); for (let i = 0; i < 7; i++) tone(rnd(2500, 5200), .12, { vol: .05, at: rnd(0, .5) }); },
  shriek: (len = 1.1) => {
    tone(700, len, { type: 'sawtooth', vol: .09, to: 2400 }); tone(730, len, { type: 'sawtooth', vol: .07, to: 1900 });
    tone(1400, len * .8, { type: 'square', vol: .03, to: 600 }); noise(len, { hp: 1500, lp: 6000, vol: .25, decay: 1 });
  },
  flatline: () => tone(1000, 3.5, { vol: .08 }),
};
