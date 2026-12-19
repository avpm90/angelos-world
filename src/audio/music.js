// Trilhas originais em estilo chiptune (dois pulsos, triângulo e ruído), compostas para este site.
// 'main' = "Hometown Hop" (16 compassos em dó maior). 'samba' = "Sambinha do Ponto" (toca no Rio).
import { audio, tone, noise } from './audio.js';

const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const hz = n => { const m = n.match(/^([A-G])(#?)(\d)$/); return 440 * 2 ** ((N[m[1]] + (m[2] ? 1 : 0) + (m[3] - 4) * 12 - 9) / 12); };

/* ---------- Hometown Hop ---------- */
// '-' segura a nota, '.' pausa
const LEAD = [
  'E5 - G5 - C6 - B5 G5', 'A5 - - E5 A5 - C6 -', 'A5 G5 F5 - A5 - C6 -', 'B5 - - - G5 . D5 .',
  'E5 G5 C6 G5 E5 - C5 -', 'E5 - A5 - C6 B5 A5 -', 'F5 - A5 - D6 C6 A5 F5', 'G5 - - - B5 - D6 -',
  'C6 - A5 - F5 - A5 C6', 'D6 - B5 - G5 - B5 D6', 'E6 - D6 C6 B5 - G5 -', 'A5 - - - E5 - A5 -',
  'F5 A5 C6 - A5 F5 A5 -', 'G5 B5 D6 - B5 G5 B5 D6', 'E6 - D6 - C6 - G5 -', 'C6 - - - . . G5 .',
].map(b => b.split(' '));
const CHORDS = ['C', 'Am', 'F', 'G', 'C', 'Am', 'Dm', 'G', 'F', 'G', 'Em', 'Am', 'F', 'G', 'C', 'C'];
const TRIAD = { C: ['C', 'E', 'G'], Am: ['A', 'C', 'E'], F: ['F', 'A', 'C'], G: ['G', 'B', 'D'], Dm: ['D', 'F', 'A'], Em: ['E', 'G', 'B'], A7: ['A', 'C#', 'G'], G7: ['G', 'B', 'F'] };

function main(i, t, STEP) {
  const bar = Math.floor(i / 8) % 16, s = i % 8, ch = TRIAD[CHORDS[bar]], bus = audio.music;
  const n = LEAD[bar][s];
  if (n !== '-' && n !== '.') {
    let len = 1; for (let k = s + 1; k < 8 && LEAD[bar][k] === '-'; k++) len++;
    tone(bus, { f: hz(n), t, d: len * STEP * .92, duty: .5, v: .15, vib: len > 2 ? 4 : 0 });
  }
  if (s % 2 === 0) tone(bus, { f: hz((s % 4 === 0 ? ch[0] : ch[2]) + '2'), t, d: STEP * 1.5, type: 'triangle', v: .42 });
  for (let k = 0; k < 2; k++) tone(bus, { f: hz(ch[(s * 2 + k) % 3] + '4') * (((s * 2 + k) % 6) > 2 ? 2 : 1), t: t + k * STEP / 2, d: STEP * .42, duty: .125, v: .03 });
  if (s === 0 || s === 4 || (s === 3 && bar % 4 === 3)) tone(bus, { f: 150, to: 45, t, d: .11, type: 'sine', v: .5 });
  if (s === 2 || s === 6) noise(bus, { t, d: .09, v: .16, f: 1800, q: .7 });
  noise(bus, { t, d: .025, v: s % 2 ? .015 : .03, f: 7500, q: 1, type: 'highpass' });
}

/* ---------- Sambinha do Ponto (semicolcheias, 16 por compasso, 8 compassos) ---------- */
const S_CH = ['C', 'A7', 'Dm', 'G7', 'C', 'A7', 'Dm', 'G7'];
const S_LEAD = [
  'G5 . E5 G5 . C6 . B5 - . A5 . G5 . E5 .', 'A5 . . G5 A5 . C#6 . E6 - - . C#6 . A5 .',
  'D6 . . C6 D6 . F6 . E6 . D6 . A5 - . .', 'B5 . D6 . F6 . E6 D6 . B5 . G5 - - . .',
  'E6 . C6 E6 . G6 . E6 - . C6 . G5 . E5 .', 'A5 . C#6 . E6 . G6 . F6 . E6 . C#6 - . .',
  'F6 . E6 D6 . A5 . D6 - . F6 . E6 . D6 .', 'B5 . G5 . D6 . B5 . C6 - - - . . G5 .',
].map(b => b.split(' '));
const TAMBORIM = [1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0, 1, 1, 0, 1, 0];          // teleco-teco
const AGOGO = ['H', 0, 0, 'H', 0, 0, 'L', 0, 'L', 0, 0, 'H', 0, 0, 'L', 0];
const CAVACO = [1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 1];
const sn = n => (n.includes('#') ? n[0] + '#' : n[0]);
function samba(i, t, STEP) {
  const bar = Math.floor(i / 16) % 8, s = i % 16, ch = TRIAD[S_CH[bar]], bus = audio.music;
  const n = S_LEAD[bar][s];
  if (n !== '-' && n !== '.') {
    let len = 1; for (let k = s + 1; k < 16 && S_LEAD[bar][k] === '-'; k++) len++;
    tone(bus, { f: hz(n), t, d: len * STEP * .9, duty: .25, v: .15, vib: len > 2 ? 5 : 0 });
  }
  // surdo: marca o tempo 2 (grave e cheio) e responde abafado no 1
  if (s === 4 || s === 12) tone(bus, { f: 110, to: 52, t, d: .22, type: 'sine', v: .55 });
  if (s === 0 || s === 8) tone(bus, { f: 95, to: 70, t, d: .06, type: 'sine', v: .3 });
  // baixo do violão de sete
  if (s === 0) tone(bus, { f: hz(sn(ch[0]) + '2'), t, d: STEP * 3, type: 'triangle', v: .4 });
  if (s === 6 || s === 14) tone(bus, { f: hz(sn(ch[2]) + '2') * (s === 14 ? 1.122 : 1), t, d: STEP * 1.6, type: 'triangle', v: .34 });
  if (s === 8) tone(bus, { f: hz(sn(ch[1]) + '2'), t, d: STEP * 2, type: 'triangle', v: .36 });
  // tamborim, agogô e cavaquinho
  if (TAMBORIM[s]) noise(bus, { t, d: .03, v: .1, f: 5200, q: 3 });
  if (AGOGO[s]) tone(bus, { f: AGOGO[s] === 'H' ? 1320 : 990, t, d: .07, type: 'triangle', v: .09 });
  if (CAVACO[s]) for (let k = 0; k < 3; k++) tone(bus, { f: hz(sn(ch[k]) + '4') * (k === 0 ? 2 : 1), t: t + k * .006, d: STEP * .7, duty: .125, v: .035 });
  noise(bus, { t, d: .018, v: s % 2 ? .012 : .022, f: 8000, q: 1, type: 'highpass' });   // ganzá
}

const TRACKS = { main: { fn: main, step: 60 / 138 / 2, bar: 8 }, samba: { fn: samba, step: 60 / 100 / 4, bar: 16 } };
let timer = null, step = 0, next = 0, cur = 'main', want = 'main';

// Se houver um arquivo de áudio em public/sounds/ com o nome da trilha (samba.mp3 para o Rio, main.mp3 para o resto do jogo), ele toca em loop
// no lugar da versão em chiptune daquela trilha.
const files = {};
(async () => { for (const name of ['samba', 'main']) for (const ext of ['mp3', 'ogg', 'm4a', 'mp4', 'wav']) { try { const r = await fetch(`./sounds/${name}.${ext}`, { method: 'HEAD' }); if (r.ok && !(r.headers.get('content-type') || '').includes('html')) { const el = new Audio(`./sounds/${name}.${ext}`); el.loop = true; el.volume = 0; files[name] = el; if (timer && want === name) useFile(name); break; } } catch { /* sem arquivo */ } } })();
let fadeT = null, ducked = false;
function useFile(name) {
  const el = files[name], bus = audio.music;
  for (const k in files) if (files[k] !== el) files[k].pause();
  if (bus) bus.gain.setTargetAtTime(el || ducked ? 0 : .15, audio.ctx.currentTime, .25);          // abaixa o chiptune enquanto o arquivo toca
  clearInterval(fadeT);
  if (el) { el.play().catch(() => {}); fadeT = setInterval(() => { el.volume = audio.muted || ducked ? 0 : Math.min(.4, el.volume + .03); }, 60); }
}

export const music = {
  get track() { return cur; },
  // silencia a trilha do jogo enquanto a playlist do Angelo toca (os efeitos continuam)
  duck(on) { ducked = on; if (audio.ctx) useFile(want); },
  // para conferir: qual arquivo está tocando (ou null se for o chiptune)
  get file() { for (const k in files) if (!files[k].paused) return `${k} t=${files[k].currentTime.toFixed(1)} vol=${files[k].volume.toFixed(2)}`; return null; },
  // troca de trilha na virada do compasso, para não cortar no meio
  setTrack(name) { if (!TRACKS[name] || name === want) return; want = name; if (audio.ctx) useFile(name); },
  start() {
    if (timer || !audio.ctx) return;
    step = 0; next = audio.ctx.currentTime + .12; useFile(want);
    timer = setInterval(() => {
      while (next < audio.ctx.currentTime + .18) {
        if (want !== cur && step % TRACKS[cur].bar === 0) { cur = want; step = 0; }
        TRACKS[cur].fn(step++, next, TRACKS[cur].step); next += TRACKS[cur].step;
      }
    }, 30);
  },
  stop() { clearInterval(timer); timer = null; },
};
