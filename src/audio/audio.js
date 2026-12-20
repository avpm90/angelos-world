// Web Audio: tudo gerado em código (trilha chiptune original + efeitos).
let ctx = null, master = null, musicBus = null, sfxBus = null, noiseBuf = null, pulses = {};
let muted = false;

export function initAudio() {
  if (ctx) { ctx.resume(); return ctx; }
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain(); master.gain.value = .9; master.connect(ctx.destination);
  setTimeout(preloadSwords, 0);   // sons das espadas do Coliseu
  musicBus = ctx.createGain(); musicBus.gain.value = .15; musicBus.connect(master);
  sfxBus = ctx.createGain(); sfxBus.gain.value = .6; sfxBus.connect(master);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  for (const duty of [.125, .25, .5]) {
    const n = 48, re = new Float32Array(n), im = new Float32Array(n);
    for (let k = 1; k < n; k++) re[k] = 2 / (k * Math.PI) * Math.sin(k * Math.PI * duty);
    pulses[duty] = ctx.createPeriodicWave(re, im);
  }
  return ctx;
}
// Arquivos de áudio (música escolhida, croissant gravado). No celular o som só toca se for liberado num toque:
// unlockClips() é chamado no Press Start. O volume vai por um ganho do Web Audio, porque o iPhone ignora el.volume.
const clips = [];
const blades = {};
// sons escolhidos pelo Angelo (public/sounds)
const FILES = { colosseum: './sounds/colosseum.mp3', bigben: './sounds/big%20ben.mp3', milan: './sounds/milan.mp3', chicken: './sounds/chicken.mp3' };
let duckUntil = 0;   // enquanto toca o som de um ponto turístico, a chuva fica baixinha
function loadBlade(n) { if (blades[n] !== undefined || !ctx) return; blades[n] = null; fetch(FILES[n] || `./sounds/kenney/${n}.ogg`).then(r => r.arrayBuffer()).then(a => ctx.decodeAudioData(a)).then(b => { blades[n] = b; }).catch(() => { delete blades[n]; }); }
export function preloadSwords() { for (const n of ['colosseum', 'bigben', 'milan', 'chicken', 'drawKnife1', 'knifeSlice', 'drawKnife3']) loadBlade(n); }
export function clip(url, gainValue = 1, loop = false) {
  const el = new Audio(url); el.loop = loop; el.preload = 'auto';
  const c = { el, gain: null, value: gainValue, set(v, k = .2) { c.value = v; if (c.gain) c.gain.gain.setTargetAtTime(v, ctx.currentTime, k); } };
  clips.push(c); if (ctx) wire(c); return c;
}
function wire(c) { if (c.gain) return; try { c.gain = ctx.createGain(); c.gain.gain.value = c.value; ctx.createMediaElementSource(c.el).connect(c.gain).connect(master); } catch { c.gain = null; } }
export function unlockClips() {
  for (const c of clips) {
    wire(c); if (!c.el.paused) continue;
    if (c.gain) c.gain.gain.value = 0;                      // liberado em silêncio
    const back = () => { if (c.gain) c.gain.gain.value = c.value; };
    const p = c.el.play(); if (p) p.then(() => { if (!c.keep) { c.el.pause(); c.el.currentTime = 0; } back(); }).catch(back); else back();
  }
}

export const audio = {
  get ctx() { return ctx; }, get music() { return musicBus; }, get sfx() { return sfxBus; }, get noise() { return noiseBuf; },
  pulse: d => pulses[d], get muted() { return muted; },
  toggle() { muted = !muted; if (master) master.gain.setTargetAtTime(muted ? 0 : .9, ctx.currentTime, .03); return muted; },
};

/* ---------- utilitários ---------- */
export function tone(bus, { f, t, d, type = 'square', duty, v = .2, to, a = .004, vib = 0 }) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  if (duty) o.setPeriodicWave(pulses[duty]); else o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  if (vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 7; lg.gain.value = vib; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + d + .05); }
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a);
  g.gain.setValueAtTime(v, t + Math.max(a, d * .6)); g.gain.exponentialRampToValueAtTime(.0005, t + d);
  o.connect(g).connect(bus); o.start(t); o.stop(t + d + .03);
}
export function noise(bus, { t, d, v = .2, f = 3000, q = 1, type = 'bandpass', to }) {
  const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; s.loop = true; fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
  if (to) fl.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + d);
  s.connect(fl).connect(g).connect(bus); s.start(t, Math.random() * .5); s.stop(t + d + .03);
}

/* ---------- efeitos ---------- */
const on = () => ctx && ctx.state === 'running';
export const sfx = {
  start() { if (!on()) return; const t = ctx.currentTime; [523, 659, 784, 1047].forEach((f, i) => tone(sfxBus, { f, t: t + i * .07, d: .14, duty: .25, v: .16 })); },
  blip(f = 880) { if (!on()) return; tone(sfxBus, { f: f * (1 + (Math.random() - .5) * .12), t: ctx.currentTime, d: .045, duty: .25, v: .07 }); },
  step() { if (!on()) return; noise(sfxBus, { t: ctx.currentTime, d: .035, v: .035, f: 900, q: .8 }); },
  heart() { if (!on()) return; const t = ctx.currentTime; [659, 784, 988, 1319, 1568].forEach((f, i) => tone(sfxBus, { f, t: t + i * .09, d: .32, type: 'triangle', v: .2 })); },
  bye() { if (!on()) return; const t = ctx.currentTime; tone(sfxBus, { f: 784, t, d: .2, duty: .5, v: .13, vib: 6 }); tone(sfxBus, { f: 587, t: t + .22, d: .34, duty: .5, v: .13, vib: 6 }); },
  pop() { if (!on()) return; tone(sfxBus, { f: 300, to: 900, t: ctx.currentTime, d: .09, type: 'sine', v: .12 }); },
  clop() { if (!on()) return; const t = ctx.currentTime; tone(sfxBus, { f: 520, to: 260, t, d: .06, type: 'triangle', v: .22 }); noise(sfxBus, { t, d: .04, v: .1, f: 1800, q: 2 }); },
  bump() { if (!on()) return; const t = ctx.currentTime; tone(sfxBus, { f: 180, to: 70, t, d: .14, type: 'triangle', v: .4 }); noise(sfxBus, { t, d: .07, v: .18, f: 700, q: .8 }); tone(sfxBus, { f: 500, to: 1100, t: t + .08, d: .16, duty: .25, v: .08 }); },
  meep() { if (!on()) return; const t = ctx.currentTime; for (const k of [0, .13]) tone(sfxBus, { f: 880, t: t + k, d: .08, duty: .25, v: .09 }); },
  // motorzinho da motoca: devolve um controle para ajustar volume/tom e parar
  engine() {
    if (!on()) return { set() {}, stop() {} };
    const o = ctx.createOscillator(), l = ctx.createOscillator(), lg = ctx.createGain(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = 'sawtooth'; o.frequency.value = 95; l.type = 'square'; l.frequency.value = 27; lg.gain.value = 18; l.connect(lg).connect(o.frequency);
    f.type = 'lowpass'; f.frequency.value = 900; g.gain.value = 0; o.connect(f).connect(g).connect(sfxBus); o.start(); l.start();
    return {
      set(vol, speed) { g.gain.setTargetAtTime(vol * .16, ctx.currentTime, .05); o.frequency.setTargetAtTime(80 + speed * 9, ctx.currentTime, .08); },
      stop() { g.gain.setTargetAtTime(0, ctx.currentTime, .08); o.stop(ctx.currentTime + .4); l.stop(ctx.currentTime + .4); },
    };
  },
  // chuva: ruído filtrado em loop, com controle de volume
  rainLoop() {
    if (!on()) return { set() {}, stop() {} };
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noiseBuf; s.loop = true; f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = .35; g.gain.value = 0;
    s.connect(f).connect(g).connect(sfxBus); s.start();
    return { set(k) { g.gain.setTargetAtTime(k * (ctx.currentTime < duckUntil ? .05 : .22), ctx.currentTime, .15); }, stop() { g.gain.setTargetAtTime(0, ctx.currentTime, .1); s.stop(ctx.currentTime + .6); } };
  },
  shutter() { if (!on()) return; const t = ctx.currentTime; noise(sfxBus, { t, d: .03, v: .3, f: 5000, q: 1 }); noise(sfxBus, { t: t + .09, d: .05, v: .25, f: 2500, q: 1 }); tone(sfxBus, { f: 1800, t, d: .02, type: 'square', v: .05 }); },
  // espadas (Coliseu): sons de lâmina do pacote RPG Audio do Kenney (CC0, public/sounds/kenney); sem eles, o som feito em código
  swords(guards = false) {
    if (!on()) return; const t = ctx.currentTime;
    // som de batalha escolhido pelo Angelo (public/sounds/colosseum.mp3); sem ele, as espadas do Kenney
    if (!guards && blades.colosseum) { const b = ctx.createBufferSource(), g = ctx.createGain(); b.buffer = blades.colosseum; g.gain.value = .9; b.connect(g).connect(sfxBus); b.start(t); return; }
    const seq = [['drawKnife1', 0], ['knifeSlice', .3], ['drawKnife3', .58]];
    if (seq.every(([n]) => blades[n])) { for (const [n, k] of seq) { const b = ctx.createBufferSource(), g = ctx.createGain(); b.buffer = blades[n]; g.gain.value = .9; b.connect(g).connect(sfxBus); b.start(t + k); } return; }
    for (const [n] of seq) loadBlade(n);
    for (const k of [0, .34]) {
      noise(sfxBus, { t: t + k, d: .2, v: .3, f: 2500, to: 11000, q: 3, type: 'bandpass' });                    // o "psh" da lâmina raspando
      for (const [f, v] of [[3140, .09], [4710, .06], [6630, .04], [8150, .03]]) tone(sfxBus, { f: f * (1 + k * .15), t: t + k + .05, d: .55, type: 'sine', v, a: .002, vib: 14 });   // o "xiiin" que fica tinindo
    }
  },
  // gondoleiro cantando (melodia original, voz de "laaa" com vibrato)
  gondola() {
    if (!on()) return; const t = ctx.currentTime;
    const n = [[392, 0, .35], [440, .35, .35], [494, .7, .35], [523, 1.05, .9], [494, 2.0, .3], [440, 2.3, .3], [392, 2.6, .3], [440, 2.9, 1.1]];
    for (const [fq, k, d] of n) { tone(sfxBus, { f: fq, t: t + k, d, type: 'triangle', v: .13, a: .05, vib: 6 }); tone(sfxBus, { f: fq / 2, t: t + k, d, type: 'sine', v: .05, a: .05 }); }
  },
  // som de um ponto turístico (arquivo do Angelo); sem o arquivo, o sino feito em código
  landmark(n, fallback = 'bell') { if (!on()) return; if (blades[n]) { const b = ctx.createBufferSource(), g = ctx.createGain(); b.buffer = blades[n]; g.gain.value = 1.6; b.connect(g).connect(sfxBus); b.start(); duckUntil = ctx.currentTime + blades[n].duration; return; } loadBlade(n); sfx[fallback](); },
  // sino do Duomo
  bell() { if (!on()) return; const t = ctx.currentTime; for (const k of [0, .9]) for (const [fq, v] of [[196, .16], [392, .07], [588, .04], [988, .02]]) tone(sfxBus, { f: fq, t: t + k, d: 1.6, type: 'sine', v, a: .003 }); },
  // caranguejo: snip snip
  snip() { if (!on()) return; const t = ctx.currentTime; for (const k of [0, .16, .5, .66]) { noise(sfxBus, { t: t + k, d: .04, v: .28, f: 4200, q: 2 }); tone(sfxBus, { f: 1500, t: t + k, d: .03, type: 'square', v: .04 }); } },
  // galinha: cocoricó
  crow() { if (!on()) return; const t = ctx.currentTime; for (const [f0, f1, k, d] of [[700, 900, 0, .14], [800, 1000, .18, .14], [900, 1250, .36, .5], [1150, 820, .9, .35]]) tone(sfxBus, { f: f0, to: f1, t: t + k, d, type: 'sawtooth', v: .07, a: .01, vib: 18 }); },
  // mordida no waffle
  munch() { if (!on()) return; const t = ctx.currentTime; for (const k of [0, .28, .56]) noise(sfxBus, { t: t + k, d: .09, v: .22, f: 1400, q: .8 }); },
  honk() { if (!on()) return; const t = ctx.currentTime; for (const k of [0, .16]) { tone(sfxBus, { f: 440, t: t + k, d: .11, duty: .5, v: .1 }); tone(sfxBus, { f: 554, t: t + k, d: .11, duty: .5, v: .1 }); } },
  // serra circular: zumbido que sobe, morde a madeira e desce
  saw(d = 2.4) {
    if (!on()) return;
    const t = ctx.currentTime, o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain(), fl = ctx.createBiquadFilter();
    o.type = 'sawtooth'; o2.type = 'square';
    for (const [osc, k] of [[o, 1], [o2, 2.02]]) {
      osc.frequency.setValueAtTime(140 * k, t); osc.frequency.exponentialRampToValueAtTime(520 * k, t + .5);
      osc.frequency.setValueAtTime(520 * k, t + .7); osc.frequency.exponentialRampToValueAtTime(400 * k, t + .9);
      osc.frequency.setValueAtTime(400 * k, t + d - .7); osc.frequency.exponentialRampToValueAtTime(560 * k, t + d - .45); osc.frequency.exponentialRampToValueAtTime(110 * k, t + d);
    }
    fl.type = 'bandpass'; fl.frequency.value = 1700; fl.Q.value = .7;
    lfo.type = 'square'; lfo.frequency.value = 38; lg.gain.value = .035;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.1, t + .25); g.gain.setValueAtTime(.1, t + d - .4); g.gain.linearRampToValueAtTime(0, t + d);
    lfo.connect(lg).connect(g.gain);
    o.connect(fl); o2.connect(fl); fl.connect(g).connect(sfxBus);
    for (const n of [o, o2, lfo]) { n.start(t); n.stop(t + d + .05); }
    noise(sfxBus, { t: t + .7, d: d - 1.2, v: .09, f: 4200, q: .6 }); // serragem voando
  },
};
