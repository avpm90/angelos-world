// "Mensageiro das Estrelas": astrônomos rivais em 1610 (mecânica de telescópio-rondel inspirada num jogo de tabuleiro
// sobre Galileu; regras, nomes, cartas e arte nossos). Tabuleiro na TV, ações no celular. Por turno, salva no D1.
//
// Cada vez: gire o seu telescópio no disco (1ª casa grátis, cada casa a mais custa 1 florim; não pode apontar onde
// está o seu assistente) e faça a ação apontada; depois o assistente faz a ação da casa dele. As duas no nível
// que você já tem naquela ação (1 a 3). Chegar nas estrelas das trilhas melhora uma ação.
// 7 noites, 2 vezes de cada um por noite. Pontos: descobertas, Astronomia, trilhas, universidades e patronos.

import { QUEM, embaralhar, outroDe } from "./base.js";
import { anotar, diarioPara } from "./diario.js";
import { Persistente } from "./persistente.js";

const nomeP = (q) => (q === "tata" ? "Tata" : "You");
const posse = (q) => (q === "tata" ? "Tata's" : "Your");

export const ACOES = ["observar", "estudar", "escrever", "viajar", "cartas", "comerciar"];
export const NOME_ACAO = { observar: "Observe", estudar: "Study", escrever: "Write", viajar: "Travel", cartas: "Letters", comerciar: "Trade" };
export const TRILHAS = ["astro", "mat", "opt"];
export const NOME_TRILHA = { astro: "Astronomy", mat: "Mathematics", opt: "Optics" };
export const RECURSOS = ["lente", "tinta", "florim", "carta"];
const NOME_REC = { lente: ["lens", "lenses"], tinta: ["ink", "ink"], florim: ["florin", "florins"], carta: ["letter", "letters"] };
const rq = (r, n) => `${n} ${NOME_REC[r][n === 1 ? 0 : 1]}`;
export const NOITES = 7;
export const VEZES_POR_NOITE = 2; // de cada um
export const TRILHA_MAX = 14;
export const ESTRELAS_TRILHA = [4, 8, 12];
export const CUBOS = 12;
const CEU = 4;
const MAX_PATRONOS = 3;
/** Pontos de fim de jogo por trilha (pela posição). */
export function bonusTrilha(p) { return p >= 14 ? 12 : p >= 12 ? 9 : p >= 8 ? 5 : p >= 4 ? 2 : 0; }

export const UNIS = [
  { id: "padua", nome: "Padua", v: 5 },
  { id: "pisa", nome: "Pisa", v: 3 },
  { id: "florenca", nome: "Florence", v: 4 },
  { id: "veneza", nome: "Venice", v: 6 },
  { id: "roma", nome: "Rome", v: 8 },
];

/** Descobertas: tipo planeta | lua | fenomeno. ef = ganho na hora. luas = quanto conta pros patronos. */
export const DESCOBERTAS = [
  { id: "mercurio", nome: "Mercury", tipo: "planeta", pts: 3, custo: { lente: 1, florim: 1 }, ef: { opt: 1 }, texto: "Move up 1 space in Optics." },
  { id: "venus", nome: "Venus", tipo: "planeta", pts: 4, custo: { lente: 2 }, ef: { astro: 1 }, texto: "Move up 1 space in Astronomy." },
  { id: "marte", nome: "Mars", tipo: "planeta", pts: 4, custo: { lente: 2 }, ef: { carta: 1 }, texto: "Gain 1 letter." },
  { id: "jupiter", nome: "Jupiter", tipo: "planeta", pts: 7, custo: { lente: 3, florim: 1 }, ef: { astro: 1 }, texto: "Move up 1 space in Astronomy." },
  { id: "saturno", nome: "Saturn", tipo: "planeta", pts: 5, custo: { lente: 2, tinta: 1 }, ef: { opt: 1 }, texto: "Move up 1 space in Optics." },
  { id: "lua", nome: "The Moon", tipo: "lua", pts: 2, custo: { tinta: 1 }, ef: { carta: 1 }, texto: "Gain 1 letter." },
  { id: "io", nome: "Io", tipo: "lua", pts: 3, custo: { lente: 1 }, ef: {}, texto: "One of Jupiter's four moons." },
  { id: "europa", nome: "Europa", tipo: "lua", pts: 3, custo: { lente: 1, florim: 1 }, ef: { mat: 1 }, texto: "Move up 1 space in Mathematics." },
  { id: "ganimedes", nome: "Ganymede", tipo: "lua", pts: 4, custo: { lente: 2 }, ef: { astro: 1 }, texto: "Move up 1 space in Astronomy." },
  { id: "calisto", nome: "Calisto", tipo: "lua", pts: 3, custo: { lente: 1, florim: 2 }, ef: {}, luas: 2, texto: "Counts as 2 moons for patrons." },
  { id: "tita", nome: "Titan", tipo: "lua", pts: 3, custo: { lente: 2 }, ef: { opt: 1 }, texto: "Move up 1 space in Optics." },
  { id: "fases", nome: "Phases of Venus", tipo: "fenomeno", pts: 6, custo: { lente: 3, tinta: 1 }, ef: { carta: 1 }, texto: "The Earth orbits the Sun: gain 1 letter." },
  { id: "manchas", nome: "Sunspots", tipo: "fenomeno", pts: 5, custo: { lente: 2, tinta: 1 }, ef: { mat: 1 }, texto: "Move up 1 space in Mathematics." },
  { id: "vialactea", nome: "Milky Way", tipo: "fenomeno", pts: 4, custo: { lente: 2 }, ef: { astro: 1 }, texto: "Move up 1 space in Astronomy." },
  { id: "pleiades", nome: "The Pleiades", tipo: "fenomeno", pts: 3, custo: { lente: 1, tinta: 1 }, ef: { carta: 1 }, texto: "Gain 1 letter." },
  { id: "orion", nome: "Orion Nebula", tipo: "fenomeno", pts: 5, custo: { lente: 2, florim: 1 }, ef: { opt: 1 }, texto: "Move up 1 space in Optics." },
  { id: "cometa", nome: "The Comet", tipo: "fenomeno", pts: 4, custo: { lente: 1, florim: 2 }, ef: { astro: 1 }, texto: "Move up 1 space in Astronomy." },
  { id: "crateras", nome: "Lunar Craters", tipo: "fenomeno", pts: 3, custo: { lente: 1, tinta: 1 }, ef: { mat: 1 }, texto: "Move up 1 space in Mathematics." },
];
const DESC = Object.fromEntries(DESCOBERTAS.map((c) => [c.id, c]));

/** Patronos: tarefa secreta pro fim do jogo. */
export const PATRONOS = [
  { id: "duquesa", nome: "The Duchess", cor: "#25386a", pts: 8, texto: "3 moons" },
  { id: "cardeal", nome: "The Cardinal", cor: "#8e3b26", pts: 6, texto: "majority in Rome" },
  { id: "mercador", nome: "The Merchant", cor: "#3f6a3a", pts: 5, texto: "6 florins at the end" },
  { id: "doge", nome: "The Doge", cor: "#6a2c5a", pts: 5, texto: "majority in Venice" },
  { id: "granduque", nome: "The Grand Duke", cor: "#7a5a26", pts: 5, texto: "majority in Florence" },
  { id: "reitor", nome: "The Rector", cor: "#2c5a66", pts: 5, texto: "majority in Padua" },
  { id: "bispo", nome: "The Bishop", cor: "#5a2c2c", pts: 6, texto: "cubes in 4 universities" },
  { id: "embaixador", nome: "The Ambassador", cor: "#2c3f6a", pts: 6, texto: "6 cubes in universities" },
  { id: "abadessa", nome: "The Abbess", cor: "#4a3a6a", pts: 7, texto: "2 phenomena" },
  { id: "principe", nome: "The Prince", cor: "#6a1c1c", pts: 8, texto: "3 planets" },
  { id: "condessa", nome: "The Countess", cor: "#5a3a1c", pts: 8, texto: "5 discoveries" },
  { id: "matematico", nome: "The Mathematician", cor: "#4a4a2c", pts: 6, texto: "Mathematics at space 10" },
  { id: "optico", nome: "The Optician", cor: "#2c4a4a", pts: 6, texto: "Optics at space 10" },
  { id: "astrologo", nome: "The Astrologer", cor: "#1c2c5a", pts: 6, texto: "Astronomy at space 10" },
];
const PAT = Object.fromEntries(PATRONOS.map((p) => [p.id, p]));

/** Distância no disco (6 casas, qualquer sentido). */
export const distancia = (a, b) => { const d = Math.abs(a - b) % 6; return Math.min(d, 6 - d); };
export const custoGiro = (a, b) => Math.max(0, distancia(a, b) - 1);

/** Pagar uma descoberta no nível L de Observar: cada nível acima do 1 tira 1 lente do custo. */
export function custoDesc(c, L) {
  const k = { ...c.custo };
  if (k.lente) k.lente = Math.max(0, k.lente - (L - 1));
  return k;
}
export const podePagar = (rec, k) => Object.entries(k).every(([r, n]) => (rec[r] || 0) >= n);

export function contaLuas(desc) { return desc.reduce((s, id) => s + (DESC[id].tipo === "lua" ? DESC[id].luas || 1 : 0), 0); }
const contaTipo = (desc, t) => desc.filter((id) => DESC[id].tipo === t).length;

/** Quem tem a maioria em cada universidade e os pontos que isso dá. */
export function maiorias(unis) {
  const pts = { angelo: 0, tata: 0 }, dono = {};
  for (const u of UNIS) {
    const a = unis[u.id].angelo, t = unis[u.id].tata;
    if (!a && !t) { dono[u.id] = null; continue; }
    if (a === t) { pts.angelo += Math.floor(u.v / 2); pts.tata += Math.floor(u.v / 2); dono[u.id] = "empate"; continue; }
    const [m, o] = a > t ? ["angelo", "tata"] : ["tata", "angelo"];
    pts[m] += u.v; dono[u.id] = m;
    if (unis[u.id][o] > 0) pts[o] += Math.floor(u.v / 2);
  }
  return { pts, dono };
}

/** O patrono está cumprido? */
export function cumpre(pid, j, unis, q) {
  const dono = maiorias(unis).dono;
  const meus = UNIS.filter((u) => unis[u.id][q] > 0);
  const cubos = UNIS.reduce((s, u) => s + unis[u.id][q], 0);
  switch (pid) {
    case "duquesa": return contaLuas(j.desc) >= 3;
    case "cardeal": return dono.roma === q;
    case "mercador": return j.rec.florim >= 6;
    case "doge": return dono.veneza === q;
    case "granduque": return dono.florenca === q;
    case "reitor": return dono.padua === q;
    case "bispo": return meus.length >= 4;
    case "embaixador": return cubos >= 6;
    case "abadessa": return contaTipo(j.desc, "fenomeno") >= 2;
    case "principe": return contaTipo(j.desc, "planeta") >= 3;
    case "condessa": return j.desc.length >= 5;
    case "matematico": return j.tri.mat >= 10;
    case "optico": return j.tri.opt >= 10;
    case "astrologo": return j.tri.astro >= 10;
  }
  return false;
}

/** O que cada ação dá no nível L (pra mostrar no celular e na TV). */
export function resumoAcao(a, L) {
  switch (a) {
    case "observar": return L === 1 ? "take 1 discovery from the sky" : `take 1 discovery with ${L - 1} ${L > 2 ? "lenses" : "lens"} off`;
    case "estudar": return `move up ${L} space${L > 1 ? "s" : ""} on the tracks`;
    case "escrever": return L === 1 ? "+1 ink and +1 letter" : L === 2 ? "+2 ink and +1 letter" : "+2 ink and +2 letters";
    case "viajar": return `place up to ${L} cube${L > 1 ? "s" : ""} (1 letter each)`;
    case "cartas": return L === 3 ? "see 4 patrons, keep 2" : `see ${L + 1} patrons, keep 1`;
    case "comerciar": return L === 1 ? "+2 florins and +1 lens" : L === 2 ? "+3 florins and +1 lens" : "+4 florins and +2 lenses";
  }
  return "";
}

export class Estrelas extends Persistente {
  static ID = "estrelas";
  static VERSAO = 1;
  get aceitaTv() { return true; }
  novo() {
    return { versao: 1, fase: "inicio", partidas: { angelo: 0, tata: 0 }, log: [], resultado: null };
  }

  // ---------- começo ----------
  comecar(primeiro) {
    const d = this.dados;
    const baralho = embaralhar(DESCOBERTAS.map((c) => c.id));
    d.ceu = baralho.splice(0, CEU);
    d.baralho = baralho;
    d.patronos = embaralhar(PATRONOS.map((p) => p.id));
    d.unis = Object.fromEntries(UNIS.map((u) => [u.id, { angelo: 0, tata: 0 }]));
    d.jog = {};
    for (const q of QUEM) {
      d.jog[q] = {
        tel: 0, ass: q === primeiro ? 1 : 2, niv: Object.fromEntries(ACOES.map((a) => [a, 1])),
        rec: { lente: q === primeiro ? 2 : 3, tinta: 1, florim: q === primeiro ? 3 : 4, carta: 1 },
        tri: { astro: 0, mat: 0, opt: 0 }, pts: 0, desc: [], pat: [], cubos: CUBOS,
      };
    }
    // Cada um começa com 1 patrono escondido.
    for (const q of QUEM) d.jog[q].pat.push(d.patronos.shift());
    d.primeiro = primeiro;
    d.vez = primeiro;
    d.turno = 0; // vezes já jogadas (soma dos dois)
    d.fase = "jogo";
    d.fila = [];
    d.pend = null;
    d.ultima = null;
    d.giro = false;
    d.log = []; d.diario = [];
    d.resultado = null;
    this.registrar(`Night 1. ${nomeP(primeiro)} ${primeiro === "angelo" ? "go" : "goes"} first.`);
  }
  get noite() { return Math.min(NOITES, Math.floor(this.dados.turno / (2 * VEZES_POR_NOITE)) + 1); }
  registrar(t) { const d = this.dados; d.log.push(t); anotar(d, t); if (d.log.length > 30) d.log.shift(); }

  // ---------- fila de efeitos da vez ----------
  /** Faz andar a fila até precisar de uma escolha do jogador (d.pend) ou acabar a vez. */
  seguir() {
    const d = this.dados, q = d.vez, j = d.jog[q];
    while (!d.pend && d.fila.length) {
      const f = d.fila.shift();
      if (f.k === "acao") this.fazerAcao(f.a, f.L, f.de);
      else if (f.k === "melhorar") {
        const opcoes = ACOES.filter((a) => j.niv[a] < 3);
        if (opcoes.length) d.pend = { tipo: "melhorar", opcoes };
      }
    }
    if (!d.pend && !d.fila.length) this.fimDaVez();
  }
  avancar(q, t, n) {
    const j = this.dados.jog[q];
    let estrelas = 0, ganho = { pts: 0, florim: 0, lente: 0 };
    for (let k = 0; k < n && j.tri[t] < TRILHA_MAX; k++) {
      j.tri[t] += 1;
      if (t === "astro") { j.pts += 1; ganho.pts++; }
      if (t === "mat") { j.rec.florim += 1; ganho.florim++; }
      if (t === "opt") { j.rec.lente += 1; ganho.lente++; }
      if (ESTRELAS_TRILHA.includes(j.tri[t])) estrelas++;
    }
    for (let k = 0; k < estrelas; k++) this.dados.fila.unshift({ k: "melhorar" });
    return ganho;
  }
  fazerAcao(a, L, de) {
    const d = this.dados, q = d.vez, j = d.jog[q];
    const quem = de === "ass" ? `${posse(q)} assistant` : nomeP(q);
    switch (a) {
      case "observar": {
        const opcoes = d.ceu.map((id, i) => ({ i, id })).filter((x) => podePagar(j.rec, custoDesc(DESC[x.id], L))).map((x) => x.i);
        if (!opcoes.length) { this.registrar(`${quem} looked at the sky but could not afford any discovery.`); d.ultima = { quem: q, a, de, nada: true }; return; }
        d.pend = { tipo: "observar", L, opcoes, de };
        return;
      }
      case "estudar": d.pend = { tipo: "estudar", n: L, de }; return;
      case "escrever": {
        const t = L === 1 ? 1 : 2, c = L === 3 ? 2 : 1;
        j.rec.tinta += t; j.rec.carta += c;
        d.ultima = { quem: q, a, de, txt: `+${t} ink and +${c} letter${c > 1 ? "s" : ""}` };
        this.registrar(`${quem} wrote: ${d.ultima.txt}.`);
        return;
      }
      case "viajar": {
        const max = Math.min(L, j.rec.carta, j.cubos);
        if (max <= 0) { this.registrar(`${quem} wanted to travel but had no letters.`); d.ultima = { quem: q, a, de, nada: true }; return; }
        d.pend = { tipo: "viajar", max, de };
        return;
      }
      case "cartas": {
        const ver = Math.min(d.patronos.length, L === 3 ? 4 : L + 1);
        if (!ver) { this.registrar(`${quem} looked for patrons, but none were left.`); d.ultima = { quem: q, a, de, nada: true }; return; }
        const opcoes = d.patronos.splice(0, ver);
        d.pend = { tipo: "patrono", opcoes, fica: Math.min(L === 3 ? 2 : 1, opcoes.length), de };
        return;
      }
      case "comerciar": {
        const f = L + 1, l = L === 3 ? 2 : 1;
        j.rec.florim += f; j.rec.lente += l;
        d.ultima = { quem: q, a, de, txt: `+${f} florins and +${l} ${l > 1 ? "lenses" : "lens"}` };
        this.registrar(`${quem} traded: ${d.ultima.txt}.`);
        return;
      }
    }
  }
  fimDaVez() {
    const d = this.dados, q = d.vez;
    d.turno += 1;
    d.giro = false;
    const fimNoite = d.turno % (2 * VEZES_POR_NOITE) === 0;
    const ceuVazio = !d.ceu.length && !d.baralho.length;
    if (fimNoite && (d.turno >= NOITES * 2 * VEZES_POR_NOITE || ceuVazio)) return this.encerrar(ceuVazio && d.turno < NOITES * 2 * VEZES_POR_NOITE ? "ceu" : "noites");
    if (fimNoite) {
      // Passa a noite: a descoberta mais antiga do céu some (o céu muda), e entra outra.
      if (d.ceu.length && d.baralho.length) { const sai = d.ceu.shift(); d.baralho.push(sai); this.completarCeu(); }
      this.registrar(`Night ${this.noite} began.`);
    }
    d.vez = outroDe(q);
    this.sala.avisarVez(d.vez, "estrelas", `${nomeP(q)} played Mensageiro das Estrelas. Your turn!`);
  }
  completarCeu() { const d = this.dados; while (d.ceu.length < CEU && d.baralho.length) d.ceu.push(d.baralho.shift()); }

  // ---------- pontos ----------
  placar(q) {
    const d = this.dados, j = d.jog[q];
    const desc = j.desc.reduce((s, id) => s + DESC[id].pts, 0);
    const astro = j.pts;
    const trilhas = TRILHAS.reduce((s, t) => s + bonusTrilha(j.tri[t]), 0);
    const unis = maiorias(d.unis).pts[q];
    const pats = j.pat.map((id) => ({ id, ok: cumpre(id, j, d.unis, q), pts: PAT[id].pts }));
    const patronos = pats.reduce((s, p) => s + (p.ok ? p.pts : 0), 0);
    return { desc, astro, trilhas, unis, patronos, pats, total: desc + astro + trilhas + unis + patronos };
  }
  /** Pontos que todo mundo vê durante a partida: descobertas + Astronomia. */
  pontosVisiveis(q) { const j = this.dados.jog[q]; return j.pts + j.desc.reduce((s, id) => s + DESC[id].pts, 0); }
  encerrar(motivo) {
    const d = this.dados;
    const p = { angelo: this.placar("angelo"), tata: this.placar("tata") };
    const cmp = (f) => f("angelo") === f("tata") ? null : f("angelo") > f("tata") ? "angelo" : "tata";
    const vencedor = cmp((q) => p[q].total) || cmp((q) => d.jog[q].desc.length) || cmp((q) => d.jog[q].rec.florim);
    d.fase = "fim";
    d.pend = null; d.fila = [];
    d.resultado = { vencedor, placar: p, motivo };
    if (vencedor) d.partidas[vencedor] += 1;
    this.registrar(vencedor ? `${nomeP(vencedor)} convinced the world (${p.angelo.total} to ${p.tata.total}).` : `Tie at ${p.angelo.total}.`);
    for (const q of QUEM) this.sala.avisarVez(q, "estrelas", vencedor ? `${vencedor === "angelo" ? "You won" : "Tata won"} Mensageiro das Estrelas!` : "Mensageiro das Estrelas ended in a tie.");
  }

  // ---------- estado ----------
  estadoPara(q) {
    const d = this.dados;
    const base = { fase: d.fase, partidas: d.partidas, log: d.log.slice(-8), diario: diarioPara(d, q), jogadores: this.jogadores(), tv: this.sala.on("tv"), resultado: d.resultado };
    if (!d.jog) return base;
    const quemVe = QUEM.includes(q) ? q : null;
    const jog = {};
    for (const p of QUEM) {
      const j = d.jog[p];
      jog[p] = {
        tel: j.tel, ass: j.ass, niv: j.niv, rec: j.rec, tri: j.tri, desc: j.desc, cubos: j.cubos,
        nPat: j.pat.length, pontos: this.pontosVisiveis(p),
      };
      if (p === quemVe || d.fase === "fim") jog[p].pat = j.pat.map((id) => ({ ...PAT[id], ok: cumpre(id, j, d.unis, p) }));
    }
    const pend = d.pend && (quemVe === d.vez || !quemVe) ? this.pendPara(d.pend, quemVe === d.vez) : d.pend ? { tipo: d.pend.tipo, de: d.pend.de } : null;
    return {
      ...base, vez: d.vez, noite: this.noite, noites: NOITES, turno: d.turno, vezNaNoite: (Math.floor(d.turno / 2) % VEZES_POR_NOITE) + 1,
      ceu: d.ceu.map((id) => DESC[id]), baralho: d.baralho.length, nPatronos: d.patronos.length, unis: d.unis, maiorias: maiorias(d.unis),
      jog, pend, ultima: d.ultima, giro: d.giro,
    };
  }
  /** A escolha pendente, com tudo que o celular precisa pra mostrar. Patronos só pra quem está escolhendo. */
  pendPara(p, dono) {
    if (p.tipo === "patrono") return dono ? { ...p, opcoes: p.opcoes.map((id) => PAT[id]) } : { tipo: p.tipo, de: p.de, n: p.opcoes.length, fica: p.fica };
    if (p.tipo === "observar") return { ...p, custos: p.opcoes.map((i) => custoDesc(DESC[this.dados.ceu[i]], p.L)) };
    return p;
  }
  enviar() {
    super.enviar();
    this.sala.mandar("tv", { t: "estado", ...this.estadoPara("tv") });
  }

  // ---------- jogadas ----------
  erro(q, texto) { this.sala.mandar(q, { t: "erro", texto }); }
  async mensagem(quem, m) {
    const d = this.dados;
    if (quem === "tv") return;
    if (m.t === "olhando") {
      const tel = Number(m.tel);
      return this.sala.mandar("tv", { t: "olhando", quem, tel: tel >= 0 && tel < 6 ? tel : null, carta: Number.isInteger(m.carta) ? m.carta : null });
    }
    if (m.t === "recomecar" || (m.t === "nova" && d.fase === "fim")) {
      const partidas = d.partidas; this.dados = this.novo(); this.dados.partidas = partidas;
      return this.feito();
    }
    if (m.t === "comecar" && d.fase === "inicio") {
      this.comecar(Math.random() < 0.5 ? "angelo" : "tata");
      if (this.dados.vez !== quem) this.sala.avisarVez(this.dados.vez, "estrelas", "Mensageiro das Estrelas has started. Your turn!");
      return this.feito();
    }
    if (d.fase !== "jogo" || d.vez !== quem) return;
    const j = d.jog[quem];

    if (m.t === "apontar" && !d.pend && !d.fila.length && !d.giro) {
      const para = Number(m.para);
      let ass = m.assistente == null ? j.ass : Number(m.assistente);
      if (!(para >= 0 && para < 6) || !(ass >= 0 && ass < 6)) return;
      if (para === j.tel) return this.erro(quem, "The telescope must turn at least one space.");
      const mudaAss = ass !== j.ass;
      if (ass === para) return this.erro(quem, "The telescope cannot point where your assistant is.");
      const custo = custoGiro(j.tel, para);
      if (j.rec.florim < custo) return this.erro(quem, `Turning there costs ${rq("florim", custo)}.`);
      if (mudaAss && j.rec.tinta < 1) return this.erro(quem, "Moving the assistant costs 1 ink.");
      j.rec.florim -= custo;
      if (mudaAss) { j.rec.tinta -= 1; j.ass = ass; }
      j.tel = para;
      d.giro = true;
      const a = ACOES[para], b = ACOES[j.ass];
      this.registrar(`${nomeP(quem)} pointed the telescope at ${NOME_ACAO[a]}${custo ? ` (paid ${rq("florim", custo)})` : ""}${mudaAss ? ` and sent the assistant to ${NOME_ACAO[b]}` : ""}.`);
      d.ultima = { quem, a, de: "tel" };
      d.fila = [{ k: "acao", a, L: j.niv[a], de: "tel" }, { k: "acao", a: b, L: j.niv[b], de: "ass" }];
      this.seguir();
      return this.feito();
    }

    const p = d.pend;
    if (!p || m.t !== "escolha") return;
    const quemTxt = p.de === "ass" ? `${posse(quem)} assistant` : nomeP(quem);
    if (p.tipo === "observar") {
      if (m.pular) { d.pend = null; this.registrar(`${quemTxt} looked at the sky and noted nothing.`); d.ultima = { quem, a: "observar", de: p.de, nada: true }; }
      else {
        const i = Number(m.i);
        if (!p.opcoes.includes(i)) return this.erro(quem, "You cannot afford that discovery.");
        const c = DESC[d.ceu[i]], k = custoDesc(c, p.L);
        if (!podePagar(j.rec, k)) return this.erro(quem, "Not enough resources for that discovery.");
        for (const [r, n] of Object.entries(k)) j.rec[r] -= n;
        d.ceu.splice(i, 1);
        j.desc.push(c.id);
        d.pend = null;
        let extra = "";
        for (const [t, n] of Object.entries(c.ef)) {
          if (TRILHAS.includes(t)) { this.avancar(quem, t, n); extra = ` and moved up in ${NOME_TRILHA[t]}`; }
          else { j.rec[t] += n; extra = ` and gained ${rq(t, n)}`; }
        }
        this.completarCeu();
        d.ultima = { quem, a: "observar", de: p.de, desc: c.id };
        this.registrar(`${quemTxt} discovered ${c.nome} (${c.pts} points)${extra}.`);
      }
    } else if (p.tipo === "estudar") {
      const ts = Array.isArray(m.trilhas) ? m.trilhas.map(String) : [];
      if (ts.length !== p.n || ts.some((t) => !TRILHAS.includes(t))) return this.erro(quem, `Pick ${p.n} space${p.n > 1 ? "s" : ""} on the tracks.`);
      d.pend = null;
      const ganho = { pts: 0, florim: 0, lente: 0 };
      // estrelas entram na fila na ordem certa (a última casa por último)
      const fila = d.fila; d.fila = [];
      for (const t of ts) { const g = this.avancar(quem, t, 1); for (const k in g) ganho[k] += g[k]; }
      d.fila = [...d.fila, ...fila];
      const cont = {}; for (const t of ts) cont[t] = (cont[t] || 0) + 1;
      const txt = Object.entries(cont).map(([t, n]) => `${NOME_TRILHA[t]} +${n}`).join(", ");
      d.ultima = { quem, a: "estudar", de: p.de, txt };
      this.registrar(`${quemTxt} studied: ${txt}.`);
    } else if (p.tipo === "viajar") {
      const us = Array.isArray(m.unis) ? m.unis.map(String) : [];
      if (us.length > p.max || us.some((u) => !d.unis[u])) return this.erro(quem, `Place up to ${p.max} cube${p.max > 1 ? "s" : ""}.`);
      if (us.length > j.rec.carta || us.length > j.cubos) return this.erro(quem, "Not enough letters.");
      for (const u of us) { d.unis[u][quem] += 1; j.rec.carta -= 1; j.cubos -= 1; }
      d.pend = null;
      const nomes = us.map((u) => UNIS.find((x) => x.id === u).nome);
      d.ultima = { quem, a: "viajar", de: p.de, unis: us };
      this.registrar(us.length ? `${quemTxt} traveled and won over ${nomes.join(", ")}.` : `${quemTxt} chose not to travel.`);
    } else if (p.tipo === "patrono") {
      const ids = (Array.isArray(m.ids) ? m.ids : [m.id]).map(String);
      const unicos = [...new Set(ids)];
      if (unicos.length !== p.fica || unicos.some((id) => !p.opcoes.includes(id))) return this.erro(quem, p.fica > 1 ? "Pick 2 patrons." : "Pick 1 patron.");
      if (j.pat.length + unicos.length > MAX_PATRONOS) {
        // devolve os mais antigos pra caber
        const sai = j.pat.splice(0, j.pat.length + unicos.length - MAX_PATRONOS);
        d.patronos.push(...sai);
      }
      j.pat.push(...unicos);
      d.patronos.push(...p.opcoes.filter((id) => !unicos.includes(id)));
      d.pend = null;
      d.ultima = { quem, a: "cartas", de: p.de, n: unicos.length };
      this.registrar(`${quemTxt} gained ${unicos.length > 1 ? "2 new patrons" : "a new patron"}.`);
    } else if (p.tipo === "melhorar") {
      const a = String(m.acao);
      if (!p.opcoes.includes(a)) return this.erro(quem, "Pick an action that can still be upgraded.");
      j.niv[a] += 1;
      d.pend = null;
      d.ultima = { quem, a: "melhorar", de: "tel", acao: a, nivel: j.niv[a] };
      this.registrar(`${nomeP(quem)} reached a star and upgraded ${NOME_ACAO[a]} to level ${j.niv[a]}.`);
    } else return;
    this.seguir();
    return this.feito();
  }
}

export const JOGOS_ESTRELAS = { estrelas: Estrelas };
