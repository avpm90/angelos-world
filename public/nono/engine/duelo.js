// "Duelo das Eras": duelo de civilizações em 3 eras, por turno, com a mesa na TV e a mão no celular.
// Cartas, maravilhas, fichas e nomes são nossos. Salva no D1 (dá pra terminar outro dia).
//
// Recursos: M madeira, P pedra, B barro, V vidro, R papiro. "$n" = moedas.

import { QUEM, embaralhar, outroDe } from "./base.js";
import { Persistente } from "./persistente.js";

const nomeP = (q) => (q === "tata" ? "Nono" : "You");
const deP = (q) => (q === "tata" ? "Nono's" : "your");
const moedasTxt = (n) => `${n} coin${n === 1 ? "" : "s"}`;
const RECURSOS = ["M", "P", "B", "V", "R"];
const BASICOS = ["M", "P", "B"], RAROS = ["V", "R"];
export const SIMBOLOS = ["roda", "frasco", "pena", "globo", "compasso", "balanca", "sol"];

// ---------- cartas ----------
// [id, nome, era, tipo, custo, efeito, ganhaCorrente?, vemDaCorrente?]
// efeito: { prod:{M:1}, escolha:["V","R"], pts, esc, moedas, ciencia, barato:["M"], moedasPor:{tipo,n}, guilda }
const C = [
  // ---- Era I ----
  [1, "Sawmill", 1, "marrom", "", { prod: { M: 1 } }],
  [2, "Grove", 1, "marrom", "$1", { prod: { M: 1 } }],
  [3, "Quarry", 1, "marrom", "", { prod: { P: 1 } }],
  [4, "Pottery", 1, "marrom", "", { prod: { B: 1 } }],
  [5, "Clay Bank", 1, "marrom", "$1", { prod: { B: 1 } }],
  [6, "Glass Kiln", 1, "cinza", "$1", { prod: { V: 1 } }],
  [7, "Scribe's House", 1, "cinza", "$1", { prod: { R: 1 } }],
  [8, "Shrine", 1, "azul", "", { pts: 3 }, "lua"],
  [9, "Bathhouse", 1, "azul", "P", { pts: 3 }, "gota"],
  [10, "Playhouse", 1, "azul", "", { pts: 3 }, "mascara"],
  [11, "Inn", 1, "amarelo", "", { moedas: 4 }, "vaso"],
  [12, "Stone Depot", 1, "amarelo", "$3", { barato: ["P"] }],
  [13, "Clay Depot", 1, "amarelo", "$3", { barato: ["B"] }],
  [14, "Wood Depot", 1, "amarelo", "$3", { barato: ["M"] }],
  [15, "Guard Post", 1, "vermelho", "B", { esc: 1 }],
  [16, "Watchtower", 1, "vermelho", "", { esc: 1 }],
  [17, "Horse Stalls", 1, "vermelho", "M", { esc: 1 }, "ferradura"],
  [18, "Soldiers' Quarters", 1, "vermelho", "B", { esc: 1 }, "espada"],
  [19, "Stockade", 1, "vermelho", "$2", { esc: 1 }, "torre"],
  [20, "Craft Shop", 1, "verde", "R", { ciencia: "compasso", pts: 1 }],
  [21, "Chemist", 1, "verde", "V", { ciencia: "frasco", pts: 1 }],
  [22, "Scribe's Desk", 1, "verde", "$2", { ciencia: "pena" }, "livro"],
  [23, "Herbalist", 1, "verde", "$2", { ciencia: "roda" }, "engrenagem"],
  // ---- Era II ----
  [31, "Great Sawmill", 2, "marrom", "$2", { prod: { M: 2 } }],
  [32, "Great Pottery", 2, "marrom", "$2", { prod: { B: 2 } }],
  [33, "Great Quarry", 2, "marrom", "$2", { prod: { P: 2 } }],
  [34, "Glassblower", 2, "cinza", "", { prod: { V: 1 } }],
  [35, "Papyrus Press", 2, "cinza", "", { prod: { R: 1 } }],
  [36, "Law Court", 2, "azul", "MMV", { pts: 5 }],
  [37, "Monument", 2, "azul", "BB", { pts: 4 }, "coluna", "mascara"],
  [38, "Temple", 2, "azul", "MR", { pts: 4 }, "sol", "lua"],
  [39, "Aqueduct", 2, "azul", "PPP", { pts: 5 }, null, "gota"],
  [40, "Plaza", 2, "azul", "PM", { pts: 4 }, "palacio"],
  [41, "Forum", 2, "amarelo", "$3B", { escolha: ["V", "R"] }],
  [42, "Caravanserai", 2, "amarelo", "$2VR", { escolha: ["M", "P", "B"] }],
  [43, "Customs House", 2, "amarelo", "$4", { barato: ["V", "R"] }],
  [44, "Brewery", 2, "amarelo", "", { moedas: 6 }, "barril"],
  [45, "City Walls", 2, "vermelho", "PP", { esc: 2 }],
  [46, "Horse Farm", 2, "vermelho", "BM", { esc: 1 }, null, "ferradura"],
  [47, "Garrison", 2, "vermelho", "$3", { esc: 1 }, null, "espada"],
  [48, "Archery Range", 2, "vermelho", "PMR", { esc: 2 }, "alvo"],
  [49, "Parade Ground", 2, "vermelho", "BBV", { esc: 2 }, "capacete"],
  [50, "Library", 2, "verde", "PMV", { ciencia: "pena", pts: 2 }, null, "livro"],
  [51, "Dispensary", 2, "verde", "BBP", { ciencia: "frasco", pts: 2 }, null, "engrenagem"],
  [52, "School", 2, "verde", "MRR", { ciencia: "roda", pts: 1 }, "harpa"],
  [53, "Laboratory", 2, "verde", "MVV", { ciencia: "compasso", pts: 1 }, "lampada"],
  // ---- Era III ----
  [61, "Pantheon", 3, "azul", "BMRR", { pts: 6 }, null, "sol"],
  [62, "Gardens", 3, "azul", "BBMM", { pts: 6 }, null, "coluna"],
  [63, "Town Hall", 3, "azul", "PPPMM", { pts: 7 }],
  [64, "Palace", 3, "azul", "BPMVV", { pts: 7 }],
  [65, "Senate", 3, "azul", "BBPR", { pts: 5 }, null, "palacio"],
  [66, "Obelisk", 3, "azul", "PPV", { pts: 5 }],
  [67, "Chamber of Commerce", 3, "amarelo", "RR", { moedasPor: { tipo: "cinza", n: 3 }, pts: 3 }],
  [68, "Harbor", 3, "amarelo", "MVR", { moedasPor: { tipo: "marrom", n: 2 }, pts: 3 }],
  [69, "Lighthouse", 3, "amarelo", "BBV", { moedasPor: { tipo: "amarelo", n: 1 }, pts: 3 }, null, "vaso"],
  [70, "Arena", 3, "amarelo", "BPM", { moedasPor: { tipo: "maravilha", n: 2 }, pts: 3 }, null, "barril"],
  [71, "Arsenal", 3, "vermelho", "BBBMM", { esc: 3 }],
  [72, "Praetorium", 3, "vermelho", "$8", { esc: 3 }],
  [73, "Fortifications", 3, "vermelho", "PPBR", { esc: 2 }, null, "torre"],
  [74, "Siege Workshop", 3, "vermelho", "MMMV", { esc: 2 }, null, "alvo"],
  [75, "Circus", 3, "vermelho", "BBPP", { esc: 2 }, null, "capacete"],
  [76, "Academy", 3, "verde", "PMVV", { ciencia: "sol", pts: 3 }],
  [77, "Study", 3, "verde", "MMVR", { ciencia: "sol", pts: 3 }],
  [78, "University", 3, "verde", "BVR", { ciencia: "globo", pts: 2 }, null, "harpa"],
  [79, "Observatory", 3, "verde", "PRR", { ciencia: "globo", pts: 2 }, null, "lampada"],
  [80, "Hall of Measures", 3, "verde", "PMRV", { ciencia: "balanca", pts: 2 }],
  // ---- Guildas (Era III) ----
  [91, "Builders' Guild", 3, "roxo", "PPBMV", { guilda: "maravilha" }],
  [92, "Merchants' Guild", 3, "roxo", "BMVR", { guilda: "amarelo" }],
  [93, "Shipowners' Guild", 3, "roxo", "BBPV", { guilda: "materia" }],
  [94, "Magistrates' Guild", 3, "roxo", "MMBR", { guilda: "azul" }],
  [95, "Tacticians' Guild", 3, "roxo", "PPBR", { guilda: "vermelho" }],
  [96, "Scholars' Guild", 3, "roxo", "BBMV", { guilda: "verde" }],
  [97, "Moneylenders' Guild", 3, "roxo", "PPMM", { guilda: "moedas" }],
];
const custo = (s) => {
  const c = { $: 0 }; for (const r of RECURSOS) c[r] = 0;
  const m = s.match(/\$(\d+)/); if (m) c.$ = Number(m[1]);
  for (const ch of s.replace(/\$\d+/, "")) if (ch in c) c[ch]++;
  return c;
};
export const CARTAS = Object.fromEntries(C.map(([id, nome, era, tipo, cu, ef, ganha, vem]) =>
  [id, { id, nome, era, tipo, custo: custo(cu), ef, ganha: ganha || null, vem: vem || null }]));

// ---------- maravilhas ----------
// ef: pts, esc, moedas, outroPerde, deNovo, escolha, destroi ("marrom"|"cinza"), descarte, fichasFora
const W = [
  [101, "Christ the Redeemer", "PPRV", { deNovo: true, pts: 3 }],
  [102, "Colosseum", "BBPM", { esc: 1, pts: 3, outroPerde: 3 }],
  [103, "Machu Picchu", "MPVR", { deNovo: true, moedas: 6 }],
  [104, "Petra", "MMPB", { escolha: ["V", "R"], pts: 2 }],
  [105, "Chichén Itzá", "MMPR", { fichasFora: true, pts: 4 }],
  [106, "Taj Mahal", "PPPR", { pts: 9 }],
  [107, "Great Wall", "BBBV", { esc: 2, pts: 3 }],
  [108, "Leaning Tower of Pisa", "PPMMR", { destroi: "marrom", esc: 1, pts: 3 }],
  [109, "Eiffel Tower", "PPMV", { destroi: "cinza", esc: 1, pts: 3 }],
  [110, "Statue of Liberty", "BBVVR", { descarte: true, pts: 2 }],
  [111, "Sydney Opera House", "MPRR", { escolha: ["M", "P", "B"], pts: 4 }],
  [112, "Angkor Wat", "PPBBR", { deNovo: true, pts: 3, outroPerde: 3 }],
];
export const MARAVILHAS = Object.fromEntries(W.map(([id, nome, cu, ef]) => [id, { id, nome, custo: custo(cu), ef }]));

// ---------- fichas de progresso ----------
export const FICHAS = {
  irrigacao: { nome: "Irrigation", texto: "+6 coins and 4 points" },
  engenharia: { nome: "Engineering", texto: "Wonders cost 2 fewer resources" },
  comercio: { nome: "Commerce", texto: "Coins the other side spends on resources come to you" },
  tatica: { nome: "Tactics", texto: "Each new red card gives 1 extra shield" },
  cartografia: { nome: "Cartography", texto: "Blue cards cost 2 fewer resources" },
  filosofia: { nome: "Philosophy", texto: "7 points" },
  leis: { nome: "Law", texto: "Counts as the scales symbol" },
  matematica: { nome: "Mathematics", texto: "3 points per progress token" },
  teologia: { nome: "Theology", texto: "Every new wonder gives an extra turn" },
  urbanismo: { nome: "Urbanism", texto: "+6 coins; building by chain gives +4" },
};

const CATALOGO = { cartas: CARTAS, maravilhas: MARAVILHAS, fichas: FICHAS };

// ---------- mesa de cada era ----------
const LAYOUTS = {
  1: [[-1, 1], [-2, 0, 2], [-3, -1, 1, 3], [-4, -2, 0, 2, 4], [-5, -3, -1, 1, 3, 5]],
  2: [[-5, -3, -1, 1, 3, 5], [-4, -2, 0, 2, 4], [-3, -1, 1, 3], [-2, 0, 2], [-1, 1]],
  3: [[-1, 1], [-2, 0, 2], [-3, -1, 1, 3], [-2, 2], [-3, -1, 1, 3], [-2, 0, 2], [-1, 1]],
};
function montarMesa(era, ids) {
  const linhas = LAYOUTS[era], mesa = [];
  let k = 0;
  linhas.forEach((xs, r) => xs.forEach((x) => mesa.push({ r, x, id: ids[k++], aberta: r % 2 === 0, tirada: false })));
  return mesa;
}
const cobertas = (mesa, c) => mesa.filter((o) => !o.tirada && o.r === c.r + 1 && Math.abs(o.x - c.x) === 1);
const livre = (mesa, c) => !c.tirada && cobertas(mesa, c).length === 0;

// ---------- trilha da guerra ----------
// pos > 0: a guerra está empurrando pro lado da Tata (Angelo na frente). ±9 = capital.
const MULTAS = [{ casa: 3, valor: 2 }, { casa: 6, valor: 5 }];
const pontosGuerra = (pos, q) => {
  const p = q === "angelo" ? pos : -pos;
  return p >= 6 ? 10 : p >= 3 ? 5 : p >= 1 ? 2 : 0;
};

export class Duelo extends Persistente {
  static ID = "duelo";
  static VERSAO = 1;
  get aceitaTv() { return true; }
  novo() {
    const primeiro = Math.random() < 0.5 ? "angelo" : "tata";
    const fichas = embaralhar(Object.keys(FICHAS));
    const maravilhas = embaralhar(Object.keys(MARAVILHAS).map(Number)).slice(0, 8);
    const cidade = () => ({ cartas: [], moedas: 7, maravilhas: [], fichas: [], ciencia: [], extraPts: 0 });
    return {
      versao: 1, fase: "inicio", era: 0, primeiro, vez: primeiro,
      cidades: { angelo: cidade(), tata: cidade() },
      guerra: 0, multasUsadas: [], fichasMesa: fichas.slice(0, 5), fichasFora: fichas.slice(5),
      draft: { grupos: [maravilhas.slice(0, 4), maravilhas.slice(4)], grupo: 0, passo: 0 },
      mesa: [], descarte: [], pendente: null, log: [], resultado: null, construidas: 0,
      ultimaAcao: null, partidas: { angelo: 0, tata: 0 },
    };
  }

  // ---------- contas ----------
  produz(q) {
    const c = this.dados.cidades[q], fixo = {}, escolhas = [];
    for (const r of RECURSOS) fixo[r] = 0;
    for (const id of c.cartas) {
      const ef = CARTAS[id].ef;
      if (ef.prod) for (const [r, n] of Object.entries(ef.prod)) fixo[r] += n;
      if (ef.escolha) escolhas.push(ef.escolha);
    }
    for (const m of c.maravilhas) if (m.feita && MARAVILHAS[m.id].ef.escolha) escolhas.push(MARAVILHAS[m.id].ef.escolha);
    return { fixo, escolhas };
  }
  /** Preço de cada recurso pra [q]: 2 + o que o outro produz em cartas marrons/cinzas (ou 1 com depósito). */
  precoRecurso(q) {
    const o = outroDe(q), oc = this.dados.cidades[o], minha = this.dados.cidades[q];
    const preco = {};
    for (const r of RECURSOS) {
      let n = 0;
      for (const id of oc.cartas) { const k = CARTAS[id]; if ((k.tipo === "marrom" || k.tipo === "cinza") && k.ef.prod?.[r]) n += k.ef.prod[r]; }
      preco[r] = 2 + n;
    }
    for (const id of minha.cartas) for (const r of CARTAS[id].ef.barato || []) preco[r] = 1;
    return preco;
  }
  /** Quanto [q] paga em moedas por um custo (já pensando no melhor uso das produções de escolha e descontos). */
  conta(q, cu, desconto = 0) {
    const { fixo, escolhas } = this.produz(q), preco = this.precoRecurso(q);
    const falta = {};
    for (const r of RECURSOS) falta[r] = Math.max(0, cu[r] - fixo[r]);
    let melhor = Infinity, melhorFalta = null;
    const tentar = (i, f) => {
      if (i === escolhas.length) {
        const unidades = [];
        for (const r of RECURSOS) for (let k = 0; k < f[r]; k++) unidades.push(preco[r]);
        unidades.sort((a, b) => b - a);
        const total = unidades.slice(desconto).reduce((s, v) => s + v, 0);
        if (total < melhor) { melhor = total; melhorFalta = { ...f }; }
        return;
      }
      tentar(i + 1, f);
      for (const r of escolhas[i]) if (f[r] > 0) { f[r]--; tentar(i + 1, f); f[r]++; }
    };
    tentar(0, { ...falta });
    return { recursos: melhor, moedas: cu.$, total: melhor + cu.$, falta: melhorFalta };
  }
  temCorrente(q, carta) {
    if (!carta.vem) return false;
    return this.dados.cidades[q].cartas.some((id) => CARTAS[id].ganha === carta.vem);
  }
  precoCarta(q, id) {
    const k = CARTAS[id];
    if (this.temCorrente(q, k)) return { total: 0, corrente: true, recursos: 0, moedas: 0 };
    const desc = k.tipo === "azul" && this.dados.cidades[q].fichas.includes("cartografia") ? 2 : 0;
    return this.conta(q, k.custo, desc);
  }
  precoMaravilha(q, id) {
    const desc = this.dados.cidades[q].fichas.includes("engenharia") ? 2 : 0;
    return this.conta(q, MARAVILHAS[id].custo, desc);
  }
  venda(q) { return 2 + this.dados.cidades[q].cartas.filter((id) => CARTAS[id].tipo === "amarelo").length; }
  simbolos(q) {
    const c = this.dados.cidades[q];
    const s = new Set(c.ciencia);
    if (c.fichas.includes("leis")) s.add("balanca");
    return s;
  }
  contaTipo(q, tipo) {
    const c = this.dados.cidades[q];
    if (tipo === "maravilha") return c.maravilhas.filter((m) => m.feita).length;
    if (tipo === "materia") return c.cartas.filter((id) => ["marrom", "cinza"].includes(CARTAS[id].tipo)).length;
    if (tipo === "moedas") return Math.floor(c.moedas / 3);
    return c.cartas.filter((id) => CARTAS[id].tipo === tipo).length;
  }
  /** Guildas contam a cidade que tem mais daquilo. */
  maiorDos(tipo) { return Math.max(...QUEM.map((q) => this.contaTipo(q, tipo))); }
  pontos(q) {
    const d = this.dados, c = d.cidades[q];
    const det = { azul: 0, verde: 0, amarelo: 0, roxo: 0, maravilhas: 0, fichas: 0, moedas: Math.floor(c.moedas / 3), guerra: pontosGuerra(d.guerra, q) };
    for (const id of c.cartas) {
      const k = CARTAS[id];
      if (k.tipo === "roxo") {
        const g = k.ef.guilda;
        det.roxo += g === "maravilha" ? 2 * this.maiorDos(g) : this.maiorDos(g);
      } else if (k.ef.pts) det[k.tipo === "azul" ? "azul" : k.tipo === "verde" ? "verde" : "amarelo"] += k.ef.pts;
    }
    for (const m of c.maravilhas) if (m.feita) det.maravilhas += MARAVILHAS[m.id].ef.pts || 0;
    for (const f of c.fichas) {
      if (f === "irrigacao") det.fichas += 4;
      if (f === "filosofia") det.fichas += 7;
      if (f === "matematica") det.fichas += 3 * c.fichas.length;
    }
    det.total = Object.values(det).reduce((s, v) => s + v, 0);
    return det;
  }

  // ---------- estado pra cada um ----------
  estadoPara(q) {
    const d = this.dados;
    const quemVe = QUEM.includes(q) ? q : null;
    const mesa = d.mesa.map((c, i) => {
      const l = livre(d.mesa, c);
      return { i, r: c.r, x: c.x, tirada: c.tirada, aberta: c.aberta, livre: l, id: c.aberta && !c.tirada ? c.id : null };
    });
    const info = {};
    for (const p of QUEM) {
      const c = d.cidades[p];
      info[p] = {
        ...c, pontos: this.pontos(p), venda: this.venda(p), produz: this.produz(p), precoRecurso: this.precoRecurso(p),
        simbolos: [...this.simbolos(p)],
        precos: Object.fromEntries(mesa.filter((m) => m.livre && m.id).map((m) => [m.i, this.precoCarta(p, m.id)])),
        precosMaravilhas: Object.fromEntries(c.maravilhas.filter((m) => !m.feita).map((m) => [m.id, this.precoMaravilha(p, m.id)])),
      };
    }
    const pend = d.pendente;
    return {
      fase: d.fase, era: d.era, vez: d.vez, guerra: d.guerra, multasUsadas: d.multasUsadas, fichasMesa: d.fichasMesa,
      mesa, restam: mesa.filter((m) => !m.tirada).length, cidades: info, descarte: d.descarte,
      draft: d.fase === "maravilhas" ? { grupo: d.draft.grupo, opcoes: d.draft.grupos[d.draft.grupo], escolhe: this.quemEscolheDraft() } : null,
      pendente: pend ? { ...pend, opcoes: pend.quem === quemVe || !quemVe ? pend.opcoes : pend.opcoes } : null,
      log: d.log.slice(-10), diario: d.diario || [], resultado: d.resultado, ultimaAcao: d.ultimaAcao, partidas: d.partidas,
      jogadores: this.jogadores(), tv: this.sala.on("tv"),
      catalogo: CATALOGO,
    };
  }
  enviar() {
    super.enviar();
    this.sala.mandar("tv", { t: "estado", ...this.estadoPara("tv") });
  }

  // ---------- maravilhas no começo ----------
  quemEscolheDraft() {
    const d = this.dados;
    const g = d.draft.grupo, p = d.draft.passo;
    const comeca = g === 0 ? d.primeiro : outroDe(d.primeiro);
    return p === 0 ? comeca : p <= 2 ? outroDe(comeca) : comeca;
  }
  escolherMaravilha(q, id) {
    const d = this.dados, dr = d.draft;
    if (this.quemEscolheDraft() !== q || !dr.grupos[dr.grupo].includes(id)) return false;
    d.cidades[q].maravilhas.push({ id, feita: false, era: 0 });
    dr.grupos[dr.grupo] = dr.grupos[dr.grupo].filter((x) => x !== id);
    dr.passo++;
    if (dr.passo === 3) {
      // A última fica pra quem não escolheu por último.
      const ultima = dr.grupos[dr.grupo][0];
      d.cidades[this.quemEscolheDraft()].maravilhas.push({ id: ultima, feita: false, era: 0 });
      dr.grupos[dr.grupo] = [];
      dr.grupo++; dr.passo = 0;
      if (dr.grupo === 2) this.comecarEra(1, d.primeiro);
    }
    return true;
  }

  // ---------- eras ----------
  comecarEra(era, quemComeca) {
    const d = this.dados;
    let ids;
    if (era === 3) {
      const base = embaralhar(C.filter((c) => c[2] === 3 && c[3] !== "roxo").map((c) => c[0])).slice(0, 17);
      const guildas = embaralhar(C.filter((c) => c[3] === "roxo").map((c) => c[0])).slice(0, 3);
      ids = embaralhar([...base, ...guildas]);
    } else ids = embaralhar(C.filter((c) => c[2] === era).map((c) => c[0])).slice(0, 20);
    d.era = era; d.mesa = montarMesa(era, ids); d.fase = "jogo"; d.vez = quemComeca;
    this.registrar(`Age ${["", "I", "II", "III"][era]} began. ${nomeP(quemComeca)} took the first turn.`, { tipo: "era", por: era > 1 ? "Whoever is behind in the war starts the new age (if tied, whoever did not make the last move starts)." : "Drawn at random." });
  }
  registrar(texto, extra = {}) {
    const d = this.dados;
    d.log.push(texto); if (d.log.length > 40) d.log.shift();
    // Diário explicado (aparece no celular): o que aconteceu, por quê e o efeito da carta.
    if (!d.diario) d.diario = [];
    d.diario.push({ era: d.era, txt: texto, ...extra });
    if (d.diario.length > 160) d.diario.shift();
  }
  /** Como a pessoa pagou: corrente, de graça ou moedas + recursos comprados. */
  comoPagou(preco, oQue) {
    if (preco.corrente) return `Paid nothing: already had the card that opens the chain (the small symbol in the corner of the card).`;
    if (!preco.total) return `Paid nothing: the city already produces everything ${oQue} needs.`;
    const p = [];
    if (preco.moedas) p.push(`${moedasTxt(preco.moedas)} of base cost`);
    if (preco.recursos) p.push(`${moedasTxt(preco.recursos)} buying on the market the resources the city does not produce (each resource costs 2 + how much the other side produces of it)`);
    return `Paid ${moedasTxt(preco.total)}: ${p.join(" and ")}.`;
  }

  pagar(q, preco) {
    const d = this.dados, c = d.cidades[q];
    c.moedas -= preco.total;
    const o = outroDe(q);
    if (preco.recursos > 0 && d.cidades[o].fichas.includes("comercio")) d.cidades[o].moedas += preco.recursos;
  }
  andarGuerra(q, escudos) {
    const d = this.dados, sinal = q === "angelo" ? 1 : -1;
    for (let k = 0; k < escudos; k++) {
      d.guerra = Math.max(-9, Math.min(9, d.guerra + sinal));
      for (const m of MULTAS) {
        const chave = `${q}:${m.casa}`;
        if (sinal * d.guerra >= m.casa && !d.multasUsadas.includes(chave)) {
          d.multasUsadas.push(chave);
          const o = outroDe(q);
          const perde = Math.min(d.cidades[o].moedas, m.valor);
          d.cidades[o].moedas -= perde;
          this.registrar(`${nomeP(o)} lost ${moedasTxt(perde)} in the war.`, { q: o, tipo: "multa", por: `${q === "tata" ? "Nono's" : "Your"} army passed space ${m.casa} of the war track, and whoever falls behind loses coins (only once per space).` });
        }
      }
      if (Math.abs(d.guerra) >= 9) { this.vencer(q, "guerra"); return; }
    }
  }
  ganharCiencia(q, s) {
    const d = this.dados, c = d.cidades[q];
    const tinha = c.ciencia.filter((x) => x === s).length;
    c.ciencia.push(s);
    if (this.simbolos(q).size >= 6) { this.vencer(q, "ciencia"); return; }
    if (tinha === 1 && d.fichasMesa.length) {
      d.pendente = { quem: q, tipo: "ficha", opcoes: [...d.fichasMesa] };
      this.registrar(`${nomeP(q)} matched two science symbols.`, { q, tipo: "par", por: "Two matching science symbols earn a progress token from the table." });
    }
  }
  ganharFicha(q, f) {
    const c = this.dados.cidades[q];
    c.fichas.push(f);
    if (f === "irrigacao" || f === "urbanismo") c.moedas += 6;
    if (f === "leis" && this.simbolos(q).size >= 6) this.vencer(q, "ciencia");
    this.registrar(`${nomeP(q)} took the ${FICHAS[f].nome} token.`, { q, tipo: "ficha", ficha: f, por: `Token effect: ${FICHAS[f].texto}.` });
  }
  vencer(q, como) {
    const d = this.dados;
    if (d.resultado) return;
    const pts = { angelo: this.pontos("angelo"), tata: this.pontos("tata") };
    d.resultado = { vencedor: q, como, pontos: pts };
    d.fase = "fim"; d.pendente = null;
    this.registrar(q ? `${nomeP(q)} won ${como === "guerra" ? "by war" : como === "ciencia" ? "by science" : "on points"}!` : "It's a tie!", { q, tipo: "fim", por: como === "guerra" ? "The army reached the last space of the track, the other side's capital: instant win." : como === "ciencia" ? "Collected 6 different science symbols: instant win." : `Age III ended and whoever had more points won (${pts.angelo.total} × ${pts.tata.total}).` });
    if (q) d.partidas[q] += 1;
    for (const p of QUEM) this.sala.avisarVez(p, "duelo", q ? `${nomeP(q)} won Duelo das Eras (${como === "guerra" ? "by war" : como === "ciencia" ? "by science" : "on points"})!` : "Duelo das Eras ended in a tie!");
  }
  aplicarCarta(q, id, corrente) {
    const d = this.dados, c = d.cidades[q], k = CARTAS[id], ef = k.ef;
    c.cartas.push(id);
    if (ef.moedas) c.moedas += ef.moedas;
    if (ef.moedasPor) c.moedas += ef.moedasPor.n * this.contaTipo(q, ef.moedasPor.tipo);
    if (ef.guilda && ["amarelo", "materia"].includes(ef.guilda)) c.moedas += this.maiorDos(ef.guilda);
    if (corrente && c.fichas.includes("urbanismo")) c.moedas += 4;
    if (ef.esc) this.andarGuerra(q, ef.esc + (c.fichas.includes("tatica") ? 1 : 0));
    if (!d.resultado && ef.ciencia) this.ganharCiencia(q, ef.ciencia);
  }
  aplicarMaravilha(q, id) {
    const d = this.dados, c = d.cidades[q], o = outroDe(q), ef = MARAVILHAS[id].ef;
    if (ef.moedas) c.moedas += ef.moedas;
    if (ef.outroPerde) {
      const perde = Math.min(d.cidades[o].moedas, ef.outroPerde);
      d.cidades[o].moedas -= perde;
      if (perde) this.registrar(`${nomeP(o)} lost ${moedasTxt(perde)}.`, { q: o, tipo: "multa", por: `Effect of the wonder ${MARAVILHAS[id].nome}.` });
    }
    if (ef.esc) this.andarGuerra(q, ef.esc);
    if (d.resultado) return;
    if (ef.destroi) {
      const alvos = d.cidades[o].cartas.filter((x) => CARTAS[x].tipo === ef.destroi);
      if (alvos.length) d.pendente = { quem: q, tipo: "destruir", opcoes: alvos };
    } else if (ef.descarte && d.descarte.length) d.pendente = { quem: q, tipo: "descarte", opcoes: [...d.descarte] };
    else if (ef.fichasFora && d.fichasFora.length) d.pendente = { quem: q, tipo: "fichaFora", opcoes: embaralhar([...d.fichasFora]).slice(0, 3) };
  }
  /** Depois de cada jogada: revela cartas, vê se a era acabou e passa a vez. */
  depois(q, deNovo) {
    const d = this.dados;
    for (const c of d.mesa) if (!c.tirada && !c.aberta && livre(d.mesa, c)) c.aberta = true;
    if (d.resultado || d.pendente) return;
    if (d.mesa.every((c) => c.tirada)) {
      if (d.era === 3) {
        const pa = this.pontos("angelo").total, pt = this.pontos("tata").total;
        let v = pa === pt ? null : pa > pt ? "angelo" : "tata";
        if (!v) { const aa = this.pontos("angelo").azul, at = this.pontos("tata").azul; v = aa === at ? null : aa > at ? "angelo" : "tata"; }
        this.vencer(v, "pontos");
        return;
      }
      const fraco = d.guerra > 0 ? "tata" : d.guerra < 0 ? "angelo" : outroDe(q);
      this.comecarEra(d.era + 1, fraco);
      this.sala.avisarVez(fraco, "duelo", `Age ${["", "I", "II", "III"][d.era]} of Duelo das Eras began. You go first!`);
      return;
    }
    if (deNovo) { this.registrar(`${nomeP(q)} took another turn.`, { q, tipo: "deNovo", por: "The wonder just raised (or the Theology token) gives an extra turn." }); return; }
    d.vez = outroDe(q);
    this.sala.avisarVez(d.vez, "duelo", `${nomeP(q)} played in Duelo das Eras. Your turn!`);
  }

  async mensagem(quem, m) {
    const d = this.dados;
    if (quem === "tv") return;
    // O celular conta pra TV qual carta está olhando (não salva nada).
    if (m.t === "olhando") return this.sala.mandar("tv", { t: "olhando", quem, i: m.i ?? null });
    // No fim, o celular escolhe se a TV mostra a mesa como ficou ou o placar.
    if (m.t === "verMesa") return this.sala.mandar("tv", { t: "verMesa", v: !!m.v });
    if (m.t === "recomecar" || (m.t === "nova" && d.fase === "fim")) {
      const partidas = d.partidas; this.dados = this.novo(); this.dados.partidas = partidas; this.dados.fase = "inicio"; // volta pro menu (adversário e TV)
      return this.feito();
    }
    if (m.t === "comecar" && d.fase === "inicio") { d.fase = "maravilhas"; return this.feito(); }
    if (d.fase === "maravilhas" && m.t === "maravilha") {
      if (!this.escolherMaravilha(quem, Number(m.id))) return;
      const prox = d.fase === "maravilhas" ? this.quemEscolheDraft() : d.vez;
      if (prox !== quem) this.sala.avisarVez(prox, "duelo", d.fase === "maravilhas" ? "Your turn to pick a wonder in Duelo das Eras." : "Duelo das Eras has begun. Your turn!");
      return this.feito();
    }
    if (d.fase !== "jogo") return;

    // Escolha pendente (ficha, destruir, descarte…)
    if (d.pendente) {
      const p = d.pendente;
      if (p.quem !== quem || m.t !== "escolher") return;
      const v = p.tipo === "ficha" || p.tipo === "fichaFora" ? String(m.v) : Number(m.v);
      if (!p.opcoes.includes(v)) return;
      d.pendente = null;
      if (p.tipo === "ficha") { d.fichasMesa = d.fichasMesa.filter((f) => f !== v); this.ganharFicha(quem, v); }
      else if (p.tipo === "fichaFora") { d.fichasFora = d.fichasFora.filter((f) => f !== v); this.ganharFicha(quem, v); }
      else if (p.tipo === "destruir") {
        const o = outroDe(quem); d.cidades[o].cartas = d.cidades[o].cartas.filter((x, i, a) => i !== a.indexOf(v)); d.descarte.push(v);
        this.registrar(`${nomeP(quem)} destroyed ${deP(o)} ${CARTAS[v].nome}.`, { q: quem, tipo: "destruir", carta: v, por: "Wonder effect: removes a card from the other side's city (it goes to the discard pile).", motivo: m.motivo });
      } else if (p.tipo === "descarte") {
        d.descarte = d.descarte.filter((x, i, a) => i !== a.indexOf(v));
        this.registrar(`${nomeP(quem)} built ${CARTAS[v].nome} for free (from the discard pile).`, { q: quem, tipo: "descarte", carta: v, por: "Wonder effect: takes a card from the discard pile and builds it without paying.", motivo: m.motivo });
        this.aplicarCarta(quem, v, false);
      }
      this.depois(quem, p.deNovo);
      return this.feito();
    }
    if (d.vez !== quem) return;
    const carta = d.mesa[Number(m.i)];
    if (!carta || !livre(d.mesa, carta)) return;
    const c = d.cidades[quem], k = CARTAS[carta.id];
    let deNovo = false;
    if (m.t === "construir") {
      const preco = this.precoCarta(quem, carta.id);
      if (preco.total > c.moedas) return this.sala.mandar(quem, { t: "erro", texto: "Not enough coins." });
      this.pagar(quem, preco);
      carta.tirada = true;
      this.registrar(`${nomeP(quem)} built ${k.nome}${preco.corrente ? " (free, through a chain)" : ""}.`, { q: quem, tipo: "construir", carta: carta.id, por: this.comoPagou(preco, "the card"), motivo: m.motivo });
      d.ultimaAcao = { quem, tipo: "construir", id: carta.id };
      this.aplicarCarta(quem, carta.id, preco.corrente);
    } else if (m.t === "vender") {
      const v = this.venda(quem);
      c.moedas += v; carta.tirada = true; d.descarte.push(carta.id);
      this.registrar(`${nomeP(quem)} sold ${k.nome} for ${moedasTxt(v)}.`, { q: quem, tipo: "vender", carta: carta.id, por: `Selling always gives 2 coins + 1 per yellow card in the city (${v - 2} yellow card${v - 2 === 1 ? "" : "s"}). The card goes to the discard pile and leaves the table.`, motivo: m.motivo });
      d.ultimaAcao = { quem, tipo: "vender", id: carta.id, moedas: v };
    } else if (m.t === "maravilha") {
      const mv = c.maravilhas.find((x) => x.id === Number(m.w) && !x.feita);
      if (!mv || d.construidas >= 7) return;
      const preco = this.precoMaravilha(quem, mv.id);
      if (preco.total > c.moedas) return this.sala.mandar(quem, { t: "erro", texto: "Not enough coins." });
      this.pagar(quem, preco);
      carta.tirada = true; mv.feita = true; mv.era = d.era; mv.carta = carta.id; d.construidas++;
      this.registrar(`${nomeP(quem)} built the wonder ${MARAVILHAS[mv.id].nome}.`, { q: quem, tipo: "maravilha", maravilha: mv.id, carta: carta.id, por: `Used the table card ${k.nome}, face down, as the base of the wonder (the card is worth nothing now). ` + this.comoPagou(preco, "the wonder"), motivo: m.motivo });
      d.ultimaAcao = { quem, tipo: "maravilha", id: mv.id };
      if (d.construidas === 7) {
        for (const p of QUEM) for (const x of d.cidades[p].maravilhas) if (!x.feita) x.fora = true;
        this.registrar("Seven wonders built: the leftover one is out of the game.", { tipo: "regra", por: "Only 7 wonders fit in a game. The eighth, which nobody built, is discarded." });
      }
      deNovo = !!MARAVILHAS[mv.id].ef.deNovo || c.fichas.includes("teologia");
      this.aplicarMaravilha(quem, mv.id);
      if (d.pendente) d.pendente.deNovo = deNovo;
    } else return;
    if (d.pendente && d.pendente.deNovo === undefined) d.pendente.deNovo = deNovo;
    this.depois(quem, deNovo);
    return this.feito();
  }
}

export const JOGOS_DUELO = { duelo: Duelo };
