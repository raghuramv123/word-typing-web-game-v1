// Procedural game audio built with the Web Audio API – no audio files to download or host.
// Music and sound effects are switched on/off separately (see settings.jsx).
// Browsers block audio until the user interacts with the page, so the engine
// "unlocks" itself on the first click / key press.

const BPM = 66;
const EIGHTH = 60 / BPM / 2;
const MUSIC_VOL = 0.5;

// Soft, slow chord loop: Cmaj7 – Am7 – Fmaj7 – G6 (MIDI note numbers)
const CHORDS = [
  { pad: [60, 64, 67, 71], bass: 48 },
  { pad: [57, 60, 64, 67], bass: 45 },
  { pad: [53, 57, 60, 64], bass: 41 },
  { pad: [55, 59, 62, 64], bass: 43 },
];
const ARP = [0, 1, 2, 3, 2, 1, 3, 2]; // which chord note to pluck on each eighth note
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

let ctx = null;
let sfxBus = null;
let musicBus = null;
let musicIn = null;
let timer = null;
let nextTime = 0;
let step = 0;
let unlocked = false;
const cfg = { music: false, sound: false };

function ensureCtx() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    sfxBus = ctx.createGain();
    sfxBus.gain.value = 0.9;
    sfxBus.connect(ctx.destination);
  } catch {
    ctx = null;
  }
  return ctx;
}

// ------------------------------------------------------------------ sound effects
function tone(freq, { dur = 0.12, type = 'sine', vol = 0.1, delay = 0, slideTo, attack = 0.005 } = {}) {
  if (!cfg.sound || !ctx || ctx.state !== 'running') return;
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(sfxBus);
  o.start(t);
  o.stop(t + dur + 0.02);
}

// ------------------------------------------------------------------ background music
function voice(freq, t, { dur, type = 'sine', vol, attack = 0.015, hold = 0.015, detune = 0 }) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  o.detune.value = detune;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + attack);
  g.gain.setValueAtTime(vol, t + Math.max(attack, hold));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(musicIn);
  o.start(t);
  o.stop(t + dur + 0.05);
}

function playStep(s, t) {
  const chord = CHORDS[Math.floor(s / 8) % CHORDS.length];
  const i = s % 8;
  if (i === 0) {
    const bar = EIGHTH * 8;
    chord.pad.forEach((n) =>
      voice(mtof(n), t, { dur: bar + 1.0, vol: 0.03, attack: 1.2, hold: 3.0, detune: (Math.random() - 0.5) * 12 })
    );
    voice(mtof(chord.bass), t, { dur: bar + 0.6, type: 'triangle', vol: 0.05, attack: 0.4, hold: 2.5 });
  }
  // gentle plucked arpeggio on top
  voice(mtof(chord.pad[ARP[i]] + 12), t, { dur: 1.4, vol: 0.04 });
}

function scheduler() {
  if (!ctx || !musicBus || !musicIn) return;
  while (nextTime < ctx.currentTime + 0.4) {
    playStep(step, nextTime);
    nextTime += EIGHTH;
    step += 1;
  }
}

function startMusic() {
  if (!ctx || musicBus || ctx.state !== 'running') return;
  musicBus = ctx.createGain();
  musicBus.gain.setValueAtTime(0.0001, ctx.currentTime);
  musicBus.gain.linearRampToValueAtTime(MUSIC_VOL, ctx.currentTime + 2);

  const lowpass = ctx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.value = 2400;

  musicIn = ctx.createGain();
  musicIn.connect(lowpass);

  // soft echo for a spacious feel
  const delay = ctx.createDelay(1.5);
  delay.delayTime.value = EIGHTH * 3;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.35;
  const wet = ctx.createGain();
  wet.gain.value = 0.4;
  musicIn.connect(delay);
  delay.connect(feedback);
  feedback.connect(delay);
  delay.connect(wet);
  wet.connect(lowpass);

  lowpass.connect(musicBus);
  musicBus.connect(ctx.destination);

  step = 0;
  nextTime = ctx.currentTime + 0.1;
  scheduler();
  timer = setInterval(scheduler, 100);
}

function stopMusic() {
  clearInterval(timer);
  timer = null;
  if (!musicBus || !ctx) return;
  const bus = musicBus;
  musicBus = null;
  musicIn = null;
  const t = ctx.currentTime;
  bus.gain.cancelScheduledValues(t);
  bus.gain.setValueAtTime(Math.max(bus.gain.value, 0.0001), t);
  bus.gain.linearRampToValueAtTime(0.0001, t + 0.4);
  setTimeout(() => {
    try {
      bus.disconnect();
    } catch {
      /* already disconnected */
    }
  }, 600);
}

function refresh() {
  if (!ctx || !unlocked) return;
  if (cfg.music) startMusic();
  else stopMusic();
}

function unlock() {
  if (!ensureCtx()) return;
  unlocked = true;
  if (ctx.state === 'suspended') ctx.resume().then(refresh).catch(() => {});
  else refresh();
}

if (typeof window !== 'undefined') {
  ['pointerdown', 'keydown', 'touchstart'].forEach((ev) => window.addEventListener(ev, unlock, { passive: true }));
  // pause everything while the tab is in the background
  document.addEventListener('visibilitychange', () => {
    if (!ctx || !unlocked) return;
    if (document.hidden) ctx.suspend().catch(() => {});
    else ctx.resume().catch(() => {});
  });
}

// ------------------------------------------------------------------ public API
export const sound = {
  /** { music: boolean, sound: boolean } */
  configure(next) {
    cfg.music = !!next.music;
    cfg.sound = !!next.sound;
    refresh();
  },
  key: () => tone(880, { dur: 0.04, type: 'triangle', vol: 0.05 }),
  wrong: () => tone(150, { dur: 0.14, type: 'sawtooth', vol: 0.06, slideTo: 100 }),
  // word fully typed
  word: () => {
    tone(784, { dur: 0.14, vol: 0.12 });
    tone(1047, { dur: 0.22, vol: 0.1, delay: 0.08 });
  },
  // space pressed / card completed
  success: () => [523, 659, 784].forEach((f, i) => tone(f, { dur: 0.14, type: 'triangle', vol: 0.1, delay: i * 0.06 })),
  // block lands in the container
  land: () => tone(140, { dur: 0.28, vol: 0.2, slideTo: 50 }),
  start: () => [392, 523, 659].forEach((f, i) => tone(f, { dur: 0.16, type: 'triangle', vol: 0.1, delay: i * 0.09 })),
  gameOver: () =>
    [392, 330, 262, 196].forEach((f, i) => tone(f, { dur: 0.3, type: 'triangle', vol: 0.12, delay: i * 0.22 })),
  finish: () =>
    [523, 659, 784, 1047].forEach((f, i) => tone(f, { dur: 0.22, type: 'triangle', vol: 0.11, delay: i * 0.12 })),
};
