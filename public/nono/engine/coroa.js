// "Coroa do Sul": duas casas nobres disputam o sul da Itália e a Sicília por volta de 1220 (mecânica de corte e
// castelos inspirada num jogo de tabuleiro sobre o imperador Frederico II; regras, nomes, cartas e arte nossos).
// Mapa na TV, recursos e ações no celular. Por turno, salva no D1.
//
// Cada vez, uma ação: mandar uma peça ao mapa (1 trigo), erguer um castelo onde você tem cavaleiro (3 pedras e 2
// ouros), coletar tributo (1 de cada + o que seus castelos produzem), pedir o favor do imperador (+2 favor) ou chamar
// uma carta do mercado à sua corte. 6 rodadas de 4 vezes para cada um. No fim de cada rodada, quem tem mais favor
// ganha prestígio. Ao chegar a 12 de favor, o imperador te coroa (+5 e o favor volta a zero).
// Pontos: castelos, cartas da corte, decretos cumpridos, maioria de castelos em cada região e o favor que sobrou.

import { QUEM, embaralhar, outroDe } from "./base.js";
import { anotar, diarioPara } from "./diario.js";
import { Persistente } from "./persistente.js";

const nomeP = (q) => (q === "tata" ? "Tata" : "You");
const nomeO = (q) => (q === "tata" ? "Tata" : "you");

export const RODADAS = 6;
export const VEZES = 4; // de cada um, por rodada
export const CASTELOS = 7;
export const FAVOR_COROA = 12;
export const PECAS0 = { nobre: 3, bispo: 3, cav: 4 };
export const RECURSOS = ["ouro", "pedra", "trigo", "favor"];
export const CUSTO_CASTELO = { pedra: 3, ouro: 2 };
const NOME_REC = { ouro: ["gold", "gold"], pedra: ["stone", "stones"], trigo: ["wheat", "wheat"], favor: ["favor", "favors"] };
const rq = (r, n) => `${n} ${NOME_REC[r][n === 1 ? 0 : 1]}`;
const juntar = (a) => a.length <= 1 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
const lista = (k) => juntar(Object.entries(k).filter(([, n]) => n).map(([r, n]) => rq(r, n)));
export const NOME_PECA = { nobre: "noble", bispo: "bishop", cav: "knight" };
export const ESTACOES = ["Spring", "Summer", "Autumn", "Winter"];
export const nomeRodada = (r) => `${ESTACOES[(r - 1) % 4]} of ${1220 + Math.floor((r - 1) / 4)}`;

export const REGIOES = [
  { id: "lavoro", nome: "Terra di Lavoro" },
  { id: "capitanata", nome: "Capitanata" },
  { id: "bari", nome: "Terra di Bari" },
  { id: "otranto", nome: "Terra d'Otranto" },
  { id: "basilicata", nome: "Basilicata" },
  { id: "calabria", nome: "Calabria" },
  { id: "sicilia", nome: "Sicily" },
];
const REG = Object.fromEntries(REGIOES.map((r) => [r.id, r]));

/** Projeção do mapa da TV (mesma do visual aprovado): lon/lat -> px no viewBox "-26 -36 1072 958". */
export const proj = ([lo, la]) => [Math.round((lo - 11.6) * 123 + 60), Math.round((42.55 - la) * 160 - 24)];

/** Os 15 lugares onde se ergue castelo. rec = o que o castelo produz no tributo. */
export const LOCAIS = [
  { id: "gaeta", nome: "Gaeta", reg: "lavoro", rec: "trigo", ll: [13.72, 41.3] },
  { id: "napoles", nome: "Naples", reg: "lavoro", rec: "ouro", ll: [14.32, 40.9] },
  { id: "lucera", nome: "Lucera", reg: "capitanata", rec: "trigo", ll: [15.33, 41.5] },
  { id: "vieste", nome: "Vieste", reg: "capitanata", rec: "pedra", ll: [16.0, 41.84] },
  { id: "monte", nome: "Castel del Monte", reg: "bari", rec: "pedra", ll: [16.1, 41.08] },
  { id: "bari", nome: "Bari", reg: "bari", rec: "ouro", ll: [17.08, 40.95] },
  { id: "brindisi", nome: "Brindisi", reg: "otranto", rec: "ouro", ll: [17.75, 40.62] },
  { id: "otranto", nome: "Otranto", reg: "otranto", rec: "pedra", ll: [18.36, 40.08] },
  { id: "melfi", nome: "Melfi", reg: "basilicata", rec: "favor", ll: [15.5, 40.78] },
  { id: "matera", nome: "Matera", reg: "basilicata", rec: "trigo", ll: [16.58, 40.62] },
  { id: "cosenza", nome: "Cosenza", reg: "calabria", rec: "pedra", ll: [16.25, 39.3] },
  { id: "reggio", nome: "Reggio", reg: "calabria", rec: "ouro", ll: [15.78, 38.2] },
  { id: "palermo", nome: "Palermo", reg: "sicilia", rec: "favor", ll: [13.42, 38.02] },
  { id: "catania", nome: "Catania", reg: "sicilia", rec: "trigo", ll: [14.72, 37.62] },
  { id: "siracusa", nome: "Siracusa", reg: "sicilia", rec: "pedra", ll: [15.14, 37.08] },
].map((l) => { const [x, y] = proj(l.ll); return { ...l, x, y }; });
const LOC = Object.fromEntries(LOCAIS.map((l) => [l.id, l]));

/**
 * Cartas da corte. arte = ilustração (nobre, erudita, clero, cavalaria, castelo, decreto).
 * Efeitos: agora (ganha na hora: recursos ou peças na reserva), aoCav/aoNobre/aoBispo/aoCastelo (cada vez que faz isso),
 * tributo (a mais no tributo), colheita (no fim de cada rodada; "menor" = 1 do recurso que tiver menos),
 * cavGratis, desconto (no castelo), favorExtra, nobreProduz, fim (decreto: condição de fim de jogo).
 */
export const CARTAS = [
  { id: "falcoeiro", nome: "The Falconer", tipo: "nobre", arte: "nobre", custo: { ouro: 2 }, pts: 2, aoCav: { favor: 1 }, texto: "Each time you send a knight, gain 1 favor.", flav: "Hunting with birds is as noble as ruling." },
  { id: "senescal", nome: "The Seneschal", tipo: "nobre", arte: "nobre", custo: { ouro: 3 }, pts: 3, tributo: { ouro: 1 }, texto: "When you collect tribute, gain 1 extra gold.", flav: "Whoever keeps the pantry keeps the castle." },
  { id: "condestavel", nome: "The Constable", tipo: "nobre", arte: "nobre", custo: { ouro: 2, trigo: 1 }, pts: 2, aoCastelo: { ouro: 2 }, texto: "Each time you build a castle, gain 2 gold.", flav: "Every wall has its price." },
  { id: "camerlengo", nome: "The Chamberlain", tipo: "nobre", arte: "nobre", custo: { ouro: 4 }, pts: 5, texto: "Keeps the keys to the royal treasury. No other effect.", flav: "Not a coin leaves without his blessing." },
  { id: "sabia", nome: "The Sage of Salerno", tipo: "erudita", arte: "erudita", custo: { ouro: 1, trigo: 1 }, pts: 3, colheita: "menor", texto: "At the end of each round, gain 1 of the resource you have the least of.", flav: "At the school of Salerno, knowledge heals." },
  { id: "tradutor", nome: "The Translator of Toledo", tipo: "erudita", arte: "erudita", custo: { ouro: 2 }, pts: 2, agora: { favor: 2 }, texto: "When she joins your court, gain 2 favor.", flav: "From Arabic to Latin, nothing is lost." },
  { id: "astrologo", nome: "The Astrologer", tipo: "erudita", arte: "erudita", custo: { ouro: 2, favor: 1 }, pts: 4, texto: "Reads the sky for the emperor. No other effect.", flav: "The stars serve the realm too." },
  { id: "poeta", nome: "The Sicilian Poet", tipo: "erudita", arte: "erudita", custo: { ouro: 1, trigo: 1 }, pts: 2, colheita: { favor: 1 }, texto: "At the end of each round, gain 1 favor.", flav: "Verses in the people's tongue, at the king's court." },
  { id: "arcebispo", nome: "The Archbishop", tipo: "clero", arte: "clero", custo: { ouro: 2, favor: 1 }, pts: 3, agora: { bispo: 1 }, texto: "When he joins your court, gain 1 extra bishop in reserve.", flav: "Crowned kings and buried emperors." },
  { id: "abade", nome: "The Abbot", tipo: "clero", arte: "clero", custo: { trigo: 2 }, pts: 2, aoBispo: { pedra: 1 }, texto: "Each time you send a bishop, gain 1 stone.", flav: "Ora et labora, and stone upon stone." },
  { id: "legado", nome: "The Papal Legate", tipo: "clero", arte: "clero", custo: { favor: 2 }, pts: 4, aoBispo: { ouro: 1 }, texto: "Each time you send a bishop, gain 1 gold.", flav: "Rome is watching closely." },
  { id: "capelao", nome: "The Chaplain", tipo: "clero", arte: "clero", custo: { ouro: 1 }, pts: 1, colheita: { trigo: 1 }, texto: "At the end of each round, gain 1 wheat.", flav: "Our daily bread, blessed." },
  { id: "teutonico", nome: "The Teutonic Knight", tipo: "cavalaria", arte: "cavalaria", custo: { ouro: 2, trigo: 1 }, pts: 3, agora: { cav: 1 }, texto: "When he joins your court, gain 1 extra knight in reserve.", flav: "Came from the north with the cross on his chest." },
  { id: "arqueiros", nome: "The Archers", tipo: "cavalaria", arte: "cavalaria", custo: { ouro: 2 }, pts: 2, cavGratis: true, texto: "Sending a knight costs no wheat.", flav: "Loyal to the emperor, and to no one else." },
  { id: "mestre", nome: "The Master-at-Arms", tipo: "cavalaria", arte: "cavalaria", custo: { ouro: 3 }, pts: 3, aoCastelo: { favor: 1 }, texto: "Each time you build a castle, gain 1 favor.", flav: "Sharp sword, guarded wall." },
  { id: "escudeiro", nome: "The Squire", tipo: "cavalaria", arte: "cavalaria", custo: { trigo: 1 }, pts: 1, agora: { cav: 1 }, texto: "When he joins your court, gain 1 extra knight in reserve.", flav: "One day, he will be a knight too." },
  { id: "monte", nome: "Castel del Monte", tipo: "castelo", arte: "castelo", custo: { pedra: 3, ouro: 2 }, pts: 6, aoCastelo: { favor: 2 }, texto: "Eight towers, eight sides. Each time you build a castle, gain 2 favor.", flav: "A crown of stone on the hill." },
  { id: "pedreiro", nome: "The Master Mason", tipo: "castelo", arte: "castelo", custo: { ouro: 2 }, pts: 2, desconto: { pedra: 1 }, texto: "Your castles cost 1 less stone.", flav: "Every stone in its place." },
  { id: "pedreira", nome: "The Trani Quarry", tipo: "castelo", arte: "castelo", custo: { ouro: 2 }, pts: 2, tributo: { pedra: 1 }, texto: "When you collect tribute, gain 1 extra stone.", flav: "The white stone of Apulia." },
  { id: "torreao", nome: "The Keep", tipo: "castelo", arte: "castelo", custo: { pedra: 2, ouro: 1 }, pts: 4, nobreProduz: 1, texto: "At tribute, each of your nobles produces 1 more.", flav: "From the top of the tower, you can see the whole realm." },
  { id: "melfi", nome: "The Diet of Melfi", tipo: "decreto", arte: "decreto", custo: { favor: 1 }, pts: 5, fim: "bispos4", texto: "End of game: with bishops in 4 regions, gain 5 prestige.", flav: "May the emperor's law hold across the realm." },
  { id: "constituicoes", nome: "The Constitutions", tipo: "decreto", arte: "decreto", custo: { favor: 2 }, pts: 6, fim: "castelos5", texto: "End of game: with 5 castles built, gain 6 prestige.", flav: "The whole realm under one law." },
  { id: "feira", nome: "The Foggia Fair", tipo: "decreto", arte: "decreto", custo: { favor: 1 }, pts: 4, fim: "ouro8", texto: "End of game: with 8 gold saved, gain 4 prestige.", flav: "Merchants from three seas in a single square." },
  { id: "cruzada", nome: "The Crusade", tipo: "decreto", arte: "decreto", custo: { favor: 2 }, pts: 5, fim: "cav3", texto: "End of game: with 3 knights on the map, gain 5 prestige.", flav: "Jerusalem without shedding blood." },
  { id: "celeiros", nome: "The Royal Granaries", tipo: "decreto", arte: "decreto", custo: { favor: 1 }, pts: 5, fim: "nobres3", texto: "End of game: with nobles in 3 castles, gain 5 prestige.", flav: "Stored wheat is peace assured." },
  { id: "duas", nome: "The Two Sicilies", tipo: "decreto", arte: "decreto", custo: { favor: 2 }, pts: 6, fim: "regioes4", texto: "End of game: with castles in 4 regions, gain 6 prestige.", flav: "From the island to the mainland, one realm." },
];
const CARTA = Object.fromEntries(CARTAS.map((c) => [c.id, c]));
export const MERCADO = 3;

export const podePagar = (rec, k) => Object.entries(k).every(([r, n]) => (rec[r] || 0) >= n);
const somar = (a, k, f = 1) => { for (const [r, n] of Object.entries(k || {})) if (n) a[r] = (a[r] || 0) + n * f; };

/** Quanto o castelo custa pra quem tem estas cartas na corte. */
export function custoCastelo(corte) {
  const k = { ...CUSTO_CASTELO };
  for (const id of corte) for (const [r, n] of Object.entries(CARTA[id].desconto || {})) k[r] = Math.max(0, k[r] - n);
  return k;
}
/** Decreto cumprido? */
export function cumpreDecreto(fim, j, locais, q) {
  const meus = LOCAIS.filter((l) => locais[l.id].dono === q);
  switch (fim) {
    case "bispos4": return new Set(LOCAIS.filter((l) => locais[l.id].bispo.includes(q)).map((l) => l.reg)).size >= 4;
    case "castelos5": return meus.length >= 5;
    case "ouro8": return j.rec.ouro >= 8;
    case "cav3": return LOCAIS.filter((l) => locais[l.id].cav.includes(q)).length >= 3;
    case "nobres3": return meus.filter((l) => locais[l.id].nobre.includes(q)).length >= 3;
    case "regioes4": return new Set(meus.map((l) => l.reg)).size >= 4;
  }
  return false;
}
/** Quem manda em cada região (mais castelos) e o prestígio disso no fim. */
export function senhores(locais) {
  const pts = { angelo: 0, tata: 0 }, dono = {};
  for (const r of REGIOES) {
    const c = { angelo: 0, tata: 0 };
    for (const l of LOCAIS) if (l.reg === r.id && locais[l.id].dono) c[locais[l.id].dono]++;
    if (!c.angelo && !c.tata) { dono[r.id] = null; continue; }
    if (c.angelo === c.tata) { pts.angelo += 1; pts.tata += 1; dono[r.id] = "empate"; continue; }
    const m = c.angelo > c.tata ? "angelo" : "tata";
    pts[m] += 3; dono[r.id] = m;
  }
  return { pts, dono };
}

export class Coroa extends Persistente {
  static ID = "coroa";
  static VERSAO = 1;
  get aceitaTv() { return true; }
  novo() {
    return { versao: 1, fase: "inicio", partidas: { angelo: 0, tata: 0 }, log: [], resultado: null };
  }

  // ---------- começo ----------
  comecar(primeiro) {
    const d = this.dados;
    d.baralho = embaralhar(CARTAS.map((c) => c.id));
    d.mercado = d.baralho.splice(0, MERCADO);
    d.descarte = [];
    d.locais = Object.fromEntries(LOCAIS.map((l) => [l.id, { dono: null, nobre: [], bispo: [], cav: [] }]));
    d.jog = {};
    for (const q of QUEM) {
      d.jog[q] = {
        rec: { ouro: 3, pedra: 2, trigo: 3, favor: q === primeiro ? 0 : 1 },
        res: { ...PECAS0 }, castelos: CASTELOS, corte: [], prest: 0, coroas: 0,
      };
    }
    d.primeiro = primeiro;
    d.vez = primeiro;
    d.turno = 0; // vezes já jogadas (soma dos dois)
    d.fase = "jogo";
    d.ultima = null;
    d.fimPedido = false;
    d.log = []; d.diario = [];
    d.resultado = null;
    this.registrar(`${nomeRodada(1)}. ${primeiro === "tata" ? "Tata goes" : "You go"} first.`);
  }
  get rodada() { return Math.min(RODADAS, Math.floor(this.dados.turno / (2 * VEZES)) + 1); }
  registrar(t) { const d = this.dados; d.log.push(t); anotar(d, t); if (d.log.length > 30) d.log.shift(); }

  // ---------- ganhos ----------
  ganhar(q, k, motivo) {
    const j = this.dados.jog[q];
    for (const [r, n] of Object.entries(k || {})) {
      if (!n) continue;
      if (r in PECAS0) j.res[r] += n;
      else j.rec[r] = (j.rec[r] || 0) + n;
    }
    this.coroar(q);
  }
  /** Chegou a 12 de favor: o imperador coroa (+5 de prestígio, favor volta a zero). */
  coroar(q) {
    const j = this.dados.jog[q];
    while (j.rec.favor >= FAVOR_COROA) {
      j.rec.favor -= FAVOR_COROA; j.prest += 5; j.coroas += 1;
      this.registrar(`The emperor crowned ${nomeO(q)}: +5 prestige!`);
      this.dados.coroou = { quem: q, n: j.coroas };
    }
  }
  gatilho(q, chave) {
    const j = this.dados.jog[q];
    for (const id of j.corte) if (CARTA[id][chave]) this.ganhar(q, CARTA[id][chave]);
  }
  /** O que o tributo daria agora (pra mostrar e pra fazer). */
  tributo(q) {
    const d = this.dados, j = d.jog[q];
    const k = { ouro: 1, pedra: 1, trigo: 1, favor: 0 };
    const extraNobre = j.corte.reduce((s, id) => s + (CARTA[id].nobreProduz || 0), 0);
    for (const l of LOCAIS) {
      const s = d.locais[l.id];
      if (s.dono !== q) continue;
      k[l.rec] += 1 + (s.nobre.includes(q) ? 1 + extraNobre : 0);
    }
    for (const id of j.corte) somar(k, CARTA[id].tributo);
    return k;
  }
  favorPedido(q) { return 2 + this.dados.jog[q].corte.reduce((s, id) => s + (CARTA[id].favorExtra || 0), 0); }

  // ---------- o que dá pra fazer ----------
  /** Lugares onde dá pra pôr cada peça. */
  lugaresPeca(q, tipo) {
    const d = this.dados;
    return LOCAIS.filter((l) => {
      const s = d.locais[l.id];
      if (tipo === "cav") return (s.dono === null || s.dono === q) && !s.cav.includes(q);
      if (tipo === "nobre") return s.dono === q && !s.nobre.includes(q);
      if (tipo === "bispo") return !LOCAIS.some((m) => m.reg === l.reg && d.locais[m.id].bispo.includes(q));
      return false;
    }).map((l) => l.id);
  }
  custoPeca(q, tipo) {
    if (tipo === "cav" && this.dados.jog[q].corte.some((id) => CARTA[id].cavGratis)) return {};
    return { trigo: 1 };
  }
  lugaresCastelo(q) {
    const d = this.dados;
    return LOCAIS.filter((l) => d.locais[l.id].dono === null && d.locais[l.id].cav.includes(q)).map((l) => l.id);
  }
  opcoes(q) {
    const d = this.dados, j = d.jog[q];
    const pecas = {};
    for (const t of ["nobre", "bispo", "cav"]) {
      const k = this.custoPeca(q, t);
      pecas[t] = { lugares: j.res[t] > 0 && podePagar(j.rec, k) ? this.lugaresPeca(q, t) : [], custo: k, tem: j.res[t] };
    }
    const kc = custoCastelo(j.corte);
    return {
      pecas,
      castelo: { lugares: j.castelos > 0 && podePagar(j.rec, kc) ? this.lugaresCastelo(q) : [], custo: kc, comCav: this.lugaresCastelo(q) },
      tributo: this.tributo(q),
      favor: this.favorPedido(q),
      corte: d.mercado.map((id, i) => ({ i, pode: podePagar(j.rec, CARTA[id].custo) })),
    };
  }

  // ---------- fim da vez / rodada ----------
  fimDaVez() {
    const d = this.dados, q = d.vez;
    d.turno += 1;
    const fimRodada = d.turno % (2 * VEZES) === 0;
    if (fimRodada) {
      const r = d.turno / (2 * VEZES);
      this.fecharRodada(r);
      if (r >= RODADAS || d.fimPedido) return this.encerrar(r >= RODADAS ? "rodadas" : "castelos");
      this.registrar(`${nomeRodada(r + 1)} began.`);
    }
    d.vez = outroDe(q);
    this.sala.avisarVez(d.vez, "coroa", `${nomeP(q)} played Coroa do Sul. Your turn!`);
  }
  fecharRodada(r) {
    const d = this.dados;
    const fa = d.jog.angelo.rec.favor, ft = d.jog.tata.rec.favor;
    const msgs = [];
    if (fa || ft) {
      if (fa === ft) { d.jog.angelo.prest += 1; d.jog.tata.prest += 1; msgs.push("the emperor thanked both (+1)"); }
      else { const m = fa > ft ? "angelo" : "tata"; d.jog[m].prest += 2; msgs.push(`the emperor thanked ${nomeO(m)} (+2)`); }
    }
    for (const q of QUEM) {
      const j = d.jog[q];
      for (const id of j.corte) {
        const c = CARTA[id].colheita;
        if (!c) continue;
        if (c === "menor") { const r0 = ["ouro", "pedra", "trigo", "favor"].reduce((a, b) => (j.rec[b] < j.rec[a] ? b : a)); this.ganhar(q, { [r0]: 1 }); }
        else this.ganhar(q, c);
      }
    }
    // o mercado muda: a carta mais antiga sai
    if (d.mercado.length && d.baralho.length) { d.descarte.push(d.mercado.shift()); this.completarMercado(); }
    this.registrar(`End of ${nomeRodada(r)}${msgs.length ? ": " + msgs.join(", ") : ""}.`);
    d.fechou = { r, msgs };
  }
  completarMercado() {
    const d = this.dados;
    while (d.mercado.length < MERCADO) {
      if (!d.baralho.length) { if (!d.descarte.length) break; d.baralho = embaralhar(d.descarte); d.descarte = []; }
      d.mercado.push(d.baralho.shift());
    }
  }

  // ---------- pontos ----------
  placar(q) {
    const d = this.dados, j = d.jog[q];
    const castelos = LOCAIS.filter((l) => d.locais[l.id].dono === q).length;
    const corte = j.corte.filter((id) => !CARTA[id].fim).reduce((s, id) => s + CARTA[id].pts, 0);
    const decretos = j.corte.filter((id) => CARTA[id].fim).map((id) => ({ id, ok: cumpreDecreto(CARTA[id].fim, j, d.locais, q), pts: CARTA[id].pts }));
    const dec = decretos.reduce((s, x) => s + (x.ok ? x.pts : 0), 0);
    const regioes = senhores(d.locais).pts[q];
    const favor = Math.floor(j.rec.favor / 2);
    const prest = j.prest; // castelos (3 cada), coroas e agradecimentos do imperador
    return { prest, castelos, corte, decretos, dec, regioes, favor, total: prest + corte + dec + regioes + favor };
  }
  encerrar(motivo) {
    const d = this.dados;
    const p = { angelo: this.placar("angelo"), tata: this.placar("tata") };
    const cmp = (f) => f("angelo") === f("tata") ? null : f("angelo") > f("tata") ? "angelo" : "tata";
    const vencedor = cmp((q) => p[q].total) || cmp((q) => p[q].castelos) || cmp((q) => d.jog[q].corte.length);
    d.fase = "fim";
    d.resultado = { vencedor, placar: p, motivo };
    if (vencedor) d.partidas[vencedor] += 1;
    this.registrar(vencedor ? `${nomeP(vencedor)} won the Coroa do Sul (${p.angelo.total} × ${p.tata.total}).` : `Tie at ${p.angelo.total}.`);
    for (const q of QUEM) this.sala.avisarVez(q, "coroa", vencedor ? `${nomeP(vencedor)} won the Coroa do Sul!` : "The Coroa do Sul ended in a tie.");
  }

  // ---------- estado ----------
  estadoPara(q) {
    const d = this.dados;
    const base = { fase: d.fase, partidas: d.partidas, log: d.log.slice(-8), diario: diarioPara(d, q), jogadores: this.jogadores(), tv: this.sala.on("tv"), resultado: d.resultado };
    if (!d.jog) return base;
    const jog = {};
    for (const p of QUEM) {
      const j = d.jog[p];
      const pl = this.placar(p);
      jog[p] = { rec: j.rec, res: j.res, castelos: j.castelos, erguidos: pl.castelos, corte: j.corte, prest: j.prest, coroas: j.coroas, pontos: pl.total, placar: pl };
    }
    const est = {
      ...base, vez: d.vez, rodada: this.rodada, rodadas: RODADAS, nomeRodada: nomeRodada(this.rodada), turno: d.turno,
      vezNaRodada: Math.floor((d.turno % (2 * VEZES)) / 2) + 1, vezes: VEZES,
      mercado: d.mercado, baralho: d.baralho.length, locais: d.locais, senhores: senhores(d.locais), jog,
      ultima: d.ultima, fimPedido: d.fimPedido, coroou: d.coroou || null, fechou: d.fechou || null,
    };
    if (QUEM.includes(q) && d.fase === "jogo" && d.vez === q) est.opcoes = this.opcoes(q);
    return est;
  }
  enviar() {
    super.enviar();
    this.sala.mandar("tv", { t: "estado", ...this.estadoPara("tv") });
  }

  // ---------- jogadas ----------
  limpar() { this.dados.coroou = null; this.dados.fechou = null; }
  erro(q, texto) { this.sala.mandar(q, { t: "erro", texto }); }
  async mensagem(quem, m) {
    const d = this.dados;
    if (quem === "tv") return;
    if (m.t === "olhando") {
      const loc = LOC[m.local] ? m.local : null;
      const carta = Number.isInteger(m.carta) && m.carta >= 0 && m.carta < MERCADO ? m.carta : null;
      return this.sala.mandar("tv", { t: "olhando", quem, local: loc, carta, acao: typeof m.acao === "string" ? m.acao.slice(0, 12) : null, peca: ["nobre", "bispo", "cav"].includes(m.peca) ? m.peca : null });
    }
    if (m.t === "recomecar" || (m.t === "nova" && d.fase === "fim")) {
      const partidas = d.partidas; this.dados = this.novo(); this.dados.partidas = partidas;
      return this.feito();
    }
    if (m.t === "comecar" && d.fase === "inicio") {
      this.comecar(Math.random() < 0.5 ? "angelo" : "tata");
      if (this.dados.vez !== quem) this.sala.avisarVez(this.dados.vez, "coroa", "Coroa do Sul has started. Your turn!");
      return this.feito();
    }
    if (d.fase !== "jogo" || d.vez !== quem) return;
    const j = d.jog[quem], n = nomeP(quem);

    if (m.t === "peca") {
      const tipo = String(m.tipo), local = String(m.local);
      if (!(tipo in PECAS0) || !LOC[local]) return;
      if (j.res[tipo] <= 0) return this.erro(quem, `You have no ${NOME_PECA[tipo]}s left in reserve.`);
      const k = this.custoPeca(quem, tipo);
      if (!podePagar(j.rec, k)) return this.erro(quem, "Sending a piece costs 1 wheat.");
      if (!this.lugaresPeca(quem, tipo).includes(local)) {
        const txt = tipo === "nobre" ? "A noble can only join one of your castles that has no noble of yours yet."
          : tipo === "bispo" ? "You already have a bishop in that region." : "A knight goes to a free place or one of your castles, one per place.";
        return this.erro(quem, txt);
      }
      this.limpar();
      somar(j.rec, k, -1);
      j.res[tipo] -= 1;
      d.locais[local][tipo].push(quem);
      let extra = "";
      if (tipo === "bispo") { this.ganhar(quem, { favor: 1 }); extra = " (+1 favor)"; this.gatilho(quem, "aoBispo"); }
      if (tipo === "cav") this.gatilho(quem, "aoCav");
      if (tipo === "nobre") this.gatilho(quem, "aoNobre");
      d.ultima = { quem, a: "peca", tipo, local };
      this.registrar(`${n} sent a ${NOME_PECA[tipo]} to ${LOC[local].nome}${extra}.`);
    } else if (m.t === "castelo") {
      const local = String(m.local);
      if (!LOC[local]) return;
      if (j.castelos <= 0) return this.erro(quem, "You have already built all your castles.");
      if (!this.lugaresCastelo(quem).includes(local)) return this.erro(quem, "You need one of your knights on a free place.");
      const k = custoCastelo(j.corte);
      if (!podePagar(j.rec, k)) return this.erro(quem, `A castle costs ${lista(k)}.`);
      this.limpar();
      somar(j.rec, k, -1);
      const s = d.locais[local];
      s.dono = quem;
      // os cavaleiros que estavam lá voltam pra reserva de cada um
      for (const p of s.cav) d.jog[p].res.cav += 1;
      s.cav = [];
      j.castelos -= 1;
      j.prest += 3;
      this.gatilho(quem, "aoCastelo");
      d.ultima = { quem, a: "castelo", local };
      this.registrar(`${n} built a castle in ${LOC[local].nome} (+3 prestige).`);
      if (j.castelos === 0 && !d.fimPedido) { d.fimPedido = true; this.registrar(`${n} built the last castle: the game ends at the end of this round.`); }
    } else if (m.t === "tributo") {
      this.limpar();
      const k = this.tributo(quem);
      this.ganhar(quem, k);
      d.ultima = { quem, a: "tributo", k };
      this.registrar(`${n} collected tribute: ${lista(k)}.`);
    } else if (m.t === "favor") {
      this.limpar();
      const f = this.favorPedido(quem);
      this.ganhar(quem, { favor: f });
      d.ultima = { quem, a: "favor", n: f };
      this.registrar(`${n} asked for the emperor's favor (+${f}).`);
    } else if (m.t === "corte") {
      const i = Number(m.i);
      if (!(i >= 0 && i < d.mercado.length)) return;
      const c = CARTA[d.mercado[i]];
      if (!podePagar(j.rec, c.custo)) return this.erro(quem, c.custo && Object.keys(c.custo).length ? `${c.nome} costs ${lista(c.custo)}.` : "Not enough resources.");
      this.limpar();
      somar(j.rec, c.custo, -1);
      d.mercado.splice(i, 1);
      j.corte.push(c.id);
      this.completarMercado();
      if (c.agora) this.ganhar(quem, c.agora);
      d.ultima = { quem, a: "corte", carta: c.id };
      this.registrar(`${n} called ${c.nome} to court.`);
    } else if (m.t === "passar") {
      this.limpar();
      this.ganhar(quem, { ouro: 1 });
      d.ultima = { quem, a: "passar" };
      this.registrar(`${n} rested (+1 gold).`);
    } else return;
    this.fimDaVez();
    return this.feito();
  }
}

export const JOGOS_COROA = { coroa: Coroa };
