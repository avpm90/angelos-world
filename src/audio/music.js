// "Hometown Hop": trilha original em estilo chiptune (dois pulsos, triângulo e ruído),
// composta para este site. 16 compassos em dó maior, em loop.
import { audio, tone, noise } from './audio.js';

const BPM = 138, STEP = 60 / BPM / 2; // colcheias
const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const hz = n => { const m = n.match(/^([A-G])(#?)(\d)$/); return 440 * 2 ** ((N[m[1]] + (m[2] ? 1 : 0) + (m[3] - 4) * 12 - 9) / 12); };

// '-' segura a nota, '.' pausa
const LEAD = [
  'E5 - G5 - C6 - B5 G5', 'A5 - - E5 A5 - C6 -', 'A5 G5 F5 - A5 - C6 -', 'B5 - - - G5 . D5 .',
  'E5 G5 C6 G5 E5 - C5 -', 'E5 - A5 - C6 B5 A5 -', 'F5 - A5 - D6 C6 A5 F5', 'G5 - - - B5 - D6 -',
  'C6 - A5 - F5 - A5 C6', 'D6 - B5 - G5 - B5 D6', 'E6 - D6 C6 B5 - G5 -', 'A5 - - - E5 - A5 -',
  'F5 A5 C6 - A5 F5 A5 -', 'G5 B5 D6 - B5 G5 B5 D6', 'E6 - D6 - C6 - G5 -', 'C6 - - - . . G5 .',
].map(b => b.split(' '));
const CHORDS = ['C', 'Am', 'F', 'G', 'C', 'Am', 'Dm', 'G', 'F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'C'];
const TRIAD = { C: ['C', 'E', 'G'], Am: ['A', 'C', 'E'], F: ['F', 'A', 'C'], G: ['G', 'B', 'D'], Dm: ['D', 'F', 'A'], Em: ['E', 'G', 'B'] };

let timer = null, step = 0, next = 0;

function schedule(i, t) {
  const bar = Math.floor(i / 8) % 16, s = i % 8, ch = TRIAD[CHORDS[bar]], bus = audio.music;
  // melodia
  const n = LEAD[bar][s];
  if (n !== '-' && n !== '.') {
    let len = 1; for (let k = s + 1; k < 8 && LEAD[bar][k] === '-'; k++) len++;
    tone(bus, { f: hz(n), t, d: len * STEP * .92, duty: .5, v: .15, vib: len > 2 ? 4 : 0 });
  }
  // baixo: tônica e quinta
  if (s % 2 === 0) tone(bus, { f: hz((s % 4 === 0 ? ch[0] : ch[2]) + '2'), t, d: STEP * 1.5, type: 'triangle', v: .42 });
  // arpejo em semicolcheias
  for (let k = 0; k < 2; k++) tone(bus, { f: hz(ch[(s * 2 + k) % 3] + '4') * (((s * 2 + k) % 6) > 2 ? 2 : 1), t: t + k * STEP / 2, d: STEP * .42, duty: .125, v: .03 });
  // bateria
  if (s === 0 || s === 4 || (s === 3 && bar % 4 === 3)) tone(bus, { f: 150, to: 45, t, d: .11, type: 'sine', v: .5 });
  if (s === 2 || s === 6) noise(bus, { t, d: .09, v: .16, f: 1800, q: .7 });
  noise(bus, { t, d: .025, v: s % 2 ? .015 : .03, f: 7500, q: 1, type: 'highpass' });
}

export const music = {
  start() {
    if (timer || !audio.ctx) return;
    step = 0; next = audio.ctx.currentTime + .12;
    timer = setInterval(() => { while (next < audio.ctx.currentTime + .18) { schedule(step++, next); next += STEP; } }, 30);
  },
  stop() { clearInterval(timer); timer = null; },
};
