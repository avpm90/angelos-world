// "Mata Viva": cada um monta a sua mata da Mata Atlântica (mesma mecânica de um jogo de cartas de floresta;
// baralho, nomes, arte e textos nossos). Florestas na TV, mão no celular. Por turno, salva no D1.
//
// Cartas: árvore (vira uma árvore nova na mata) ou carta dividida ao meio:
//  - "v" (copa/raiz): metade de cima entra no alto de uma árvore, a de baixo no pé;
//  - "h" (lados): cada metade é um bicho que encosta do lado esquerdo ou direito do tronco.
// Na vez: comprar 2 (do monte ou da campina) OU jogar 1 carta pagando o custo com cartas da mão,
// que vão pra campina. Campina com 10+ cartas no fim da vez é varrida. 3 chuvas no terço final do monte:
// a 3ª encerra o jogo na hora. Mão até 10.

import { QUEM, embaralhar, outroDe } from "./base.js";
import { anotar, diarioPara } from "./diario.js";
import { Persistente } from "./persistente.js";

const nomeP = (q) => (q === "tata" ? "Tata" : "You");
const MAO_MAX = 10, CAMPINA_MAX = 10, MAO_INICIAL = 6;

/** Árvores: custo e tipo de ponto (a conta está em pontosDaCarta). */
export const ARVORES = {
  ipe: { nome: "Yellow Ipê", custo: 1, flor: true },
  arau: { nome: "Araucaria", custo: 2 },
  jeq: { nome: "Jequitibá", custo: 2 },
  jucara: { nome: "Juçara palm", custo: 1, fruto: true },
  embauba: { nome: "Embaúba", custo: 1, fruto: true },
  paubrasil: { nome: "Pau-brasil", custo: 3, flor: true },
};
/** Espécies: lugar (copa = em cima, raiz = embaixo, lado = esquerda/direita), tipo e custo. */
export const ESPECIES = {
  tucano: { nome: "Toco toucan", lugar: "copa", tipo: "Bird", custo: 2 },
  morpho: { nome: "Blue morpho", lugar: "copa", tipo: "Insect", custo: 1 },
  beija: { nome: "Hummingbird", lugar: "copa", tipo: "Bird", custo: 1 },
  sabia: { nome: "Rufous-bellied thrush", lugar: "copa", tipo: "Bird", custo: 1 },
  preguica: { nome: "Sloth", lugar: "copa", tipo: "Mammal", custo: 2 },
  cogumelo: { nome: "Bracket fungus", lugar: "raiz", tipo: "Fungus", custo: 1 },
  bromelia: { nome: "Bromeliad", lugar: "raiz", tipo: "Plant", custo: 1, flor: true },
  samambaia: { nome: "Tree fern", lugar: "raiz", tipo: "Plant", custo: 0 },
  mico: { nome: "Golden lion tamarin", lugar: "lado", tipo: "Mammal", custo: 2 },
  onca: { nome: "Jaguar", lugar: "lado", tipo: "Mammal", custo: 3 },
  perereca: { nome: "Green tree frog", lugar: "lado", tipo: "Amphibian", custo: 1 },
  tatu: { nome: "Armadillo", lugar: "lado", tipo: "Mammal", custo: 1 },
};
export const ARTIGO = { ipe: "a", arau: "an", jeq: "a", jucara: "a", embauba: "an", paubrasil: "a" };
const COPA = ["tucano", "morpho", "beija", "sabia", "preguica"], RAIZ = ["cogumelo", "bromelia", "samambaia"], LADO = ["mico", "onca", "perereca", "tatu"];

/** Monta o baralho (sem as chuvas): 48 árvores, 45 cartas copa/raiz e 40 de lados. */
export function baralhoCompleto() {
  const cartas = [];
  let n = 0;
  const add = (c) => cartas.push({ id: ++n, ...c });
  for (const a of Object.keys(ARVORES)) for (let i = 0; i < 8; i++) add({ k: "arv", a });
  for (const c of COPA) for (const r of RAIZ) for (let i = 0; i < 3; i++) add({ k: "v", a: c, b: r });
  const pares = [];
  for (let i = 0; i < LADO.length; i++) for (let j = i; j < LADO.length; j++) pares.push([LADO[i], LADO[j]]);
  for (const [a, b] of pares) for (let i = 0; i < 4; i++) add({ k: "h", a, b });
  return cartas;
}
export const TOTAL_CARTAS = 48 + 45 + 40 + 3;

/** Custo da carta (ou da metade escolhida). */
export const custoDe = (c, metade) => (c.k === "arv" ? ARVORES[c.a].custo : ESPECIES[metade === "b" ? c.b : c.a].custo);
/** Tipos que uma carta mostra (pra o bônus de pagar com cartas do mesmo tipo). */
export const tiposDe = (c) => (c.k === "arv" ? ["Tree"] : c.k === "chuva" ? [] : [ESPECIES[c.a].tipo, ESPECIES[c.b].tipo]);

/** Pontos de toda a mata, carta por carta. Devolve { total, porArvore:[{arv, t,b,l,r}], lista }. */
export function pontuar(mata, outra) {
  const esp = [];
  for (const arv of mata) for (const s of ["t", "b", "l", "r"]) if (arv[s]) esp.push({ sp: arv[s].sp, arv });
  const conta = (sp) => esp.filter((e) => e.sp === sp).length;
  const contaTipo = (t) => esp.filter((e) => ESPECIES[e.sp].tipo === t).length;
  const nArv = (a) => mata.filter((x) => x.a === a).length;
  const flores = mata.filter((x) => ARVORES[x.a].flor).length + conta("bromelia");
  const porArvore = [];
  let total = 0;
  for (const arv of mata) {
    const encaixes = ["t", "b", "l", "r"].filter((s) => arv[s]).length;
    let pa = 0;
    switch (arv.a) {
      case "ipe": pa = Math.min(nArv("ipe"), 5); break;
      case "arau": pa = encaixes; break;
      case "jeq": pa = 3 + (encaixes === 4 ? 3 : 0); break;
      case "jucara": pa = 0; break;
      case "embauba": pa = 2; break;
      case "paubrasil": pa = 8; break;
    }
    const linha = { arv: pa };
    total += pa;
    for (const s of ["t", "b", "l", "r"]) {
      if (!arv[s]) continue;
      const sp = arv[s].sp;
      let p = 0;
      const fruto = ARVORES[arv.a].fruto;
      switch (sp) {
        case "tucano": p = 2 + (fruto ? 2 : 0); break;
        case "morpho": p = Math.min(conta("morpho"), 5); break;
        case "beija": p = Math.min(flores, 5); break;
        case "sabia": p = Math.min(contaTipo("Bird"), 5); break;
        case "preguica": p = arv.a === "embauba" ? 6 : 3; break;
        case "cogumelo": p = 0; break;
        case "bromelia": p = 1 + Math.min(conta("perereca"), 4); break;
        case "samambaia": p = 1; break;
        case "mico": p = conta("mico") >= 3 ? 5 : 0; break;
        case "onca": p = Math.min(contaTipo("Mammal"), 6); break;
        case "perereca": p = 1 + Math.min(conta("bromelia"), 4); break;
        case "tatu": p = 1; break;
      }
      // Juçara: aves nesta árvore valem +1.
      if (arv.a === "jucara" && ESPECIES[sp].tipo === "Bird") p += 1;
      linha[s] = p;
      total += p;
    }
    porArvore.push(linha);
  }
  return { total, porArvore };
}

export class Mata extends Persistente {
  static ID = "mata";
  static VERSAO = 1;
  get aceitaTv() { return true; }
  novo() {
    return { versao: 1, fase: "inicio", partidas: { angelo: 0, tata: 0 }, log: [], resultado: null };
  }

  comecar(quemComeca) {
    const d = this.dados;
    const cartas = embaralhar(baralhoCompleto());
    const mao = {};
    for (const q of QUEM) mao[q] = cartas.splice(0, MAO_INICIAL);
    // As 3 chuvas entram embaralhadas no terço final do monte.
    const corte = Math.floor(cartas.length * 2 / 3);
    const fim = cartas.splice(corte);
    for (let i = 0; i < 3; i++) fim.push({ id: 900 + i, k: "chuva" });
    embaralhar(fim);
    d.monte = [...cartas, ...fim];
    d.campina = [];
    d.mao = mao;
    d.mata = { angelo: [], tata: [] };
    d.chuvas = 0;
    d.varridas = 0;
    d.fase = "jogo";
    d.vez = quemComeca;
    d.ultima = null;
    d.resultado = null;
    d.log = []; d.diario = [];
    d.nArv = 0;
    this.registrar(`The forest began to grow. First turn: ${nomeP(quemComeca)}.`);
  }
  registrar(t) { const d = this.dados; d.log.push(t); anotar(d, t); if (d.log.length > 30) d.log.shift(); }

  /** Tira uma carta do monte; chuva vai pro contador (e a 3ª encerra). Devolve a carta ou null. */
  doMonte() {
    const d = this.dados;
    while (d.monte.length) {
      const c = d.monte.shift();
      if (c.k !== "chuva") return c;
      d.chuvas += 1;
      this.registrar(d.chuvas >= 3 ? "The 3rd rain fell. The forest stops growing!" : `The ${d.chuvas === 1 ? "1st" : "2nd"} rain fell.`);
      if (d.chuvas >= 3) return null;
    }
    return null;
  }
  acabou() { const d = this.dados; return d.chuvas >= 3 || (!d.monte.length && !d.campina.length); }

  encerrar(motivo) {
    const d = this.dados;
    const p = { angelo: pontuar(d.mata.angelo), tata: pontuar(d.mata.tata) };
    const [a, t] = [p.angelo.total, p.tata.total];
    let vencedor = a === t ? null : a > t ? "angelo" : "tata";
    if (!vencedor) { const na = d.mata.angelo.length, nt = d.mata.tata.length; if (na !== nt) vencedor = na > nt ? "angelo" : "tata"; }
    d.fase = "fim";
    d.resultado = { vencedor, motivo, pontos: { angelo: a, tata: t }, detalhe: { angelo: p.angelo.porArvore, tata: p.tata.porArvore } };
    if (vencedor) d.partidas[vencedor] += 1;
    this.registrar(vencedor ? `${nomeP(vencedor)} won Mata Viva (${a} × ${t})!` : `Tie in Mata Viva (${a} × ${t}).`);
    for (const q of QUEM) this.sala.avisarVez(q, "mata", vencedor ? `${nomeP(vencedor)} won Mata Viva (${a} × ${t})!` : `Mata Viva ended in a tie (${a} × ${t}).`);
  }
  /** Fim da vez: varre a campina cheia, confere o fim e passa a vez. */
  depois(q) {
    const d = this.dados;
    if (d.campina.length >= CAMPINA_MAX) { d.campina = []; d.varridas += 1; this.registrar("The meadow filled up and was swept away."); }
    if (this.acabou()) return this.encerrar(d.chuvas >= 3 ? "chuva" : "monte");
    d.vez = outroDe(q);
    this.sala.avisarVez(d.vez, "mata", `${nomeP(q)} played in Mata Viva. Your turn!`);
  }

  estadoPara(q) {
    const d = this.dados;
    const base = { fase: d.fase, partidas: d.partidas, log: d.log.slice(-8), diario: diarioPara(d, q), resultado: d.resultado, jogadores: this.jogadores(), tv: this.sala.on("tv") };
    if (!d.mata) return base;
    const jog = {};
    for (const p of QUEM) {
      jog[p] = { maoN: d.mao[p].length, mata: d.mata[p], pontos: pontuar(d.mata[p]) };
      if (p === q) jog[p].mao = d.mao[p];
    }
    return { ...base, vez: d.vez, monte: d.monte.length, campina: d.campina, chuvas: d.chuvas, jog, ultima: d.ultima };
  }
  enviar() {
    super.enviar();
    this.sala.mandar("tv", { t: "estado", ...this.estadoPara("tv") });
  }

  erro(q, texto) { this.sala.mandar(q, { t: "erro", texto }); }
  async mensagem(quem, m) {
    const d = this.dados;
    if (quem === "tv") return;
    // O celular conta pra TV qual carta/lugar está escolhendo (não salva nada).
    if (m.t === "olhando") { const c = d.mao?.[quem]?.find((x) => x.id === Number(m.carta)); return this.sala.mandar("tv", { t: "olhando", quem, carta: c ? { id: c.id, k: c.k, a: c.a, b: c.b } : null, arvore: Number.isInteger(m.arvore) ? m.arvore : null, lado: typeof m.lado === "string" ? m.lado.slice(0, 1) : null, metade: m.metade === "b" ? "b" : m.metade === "a" ? "a" : null, campina: Array.isArray(m.campina) ? m.campina.slice(0, 2).map(Number) : [] }); }
    if (m.t === "recomecar" || (m.t === "nova" && d.fase === "fim")) {
      const partidas = d.partidas; this.dados = this.novo(); this.dados.partidas = partidas;
      return this.feito();
    }
    if (m.t === "comecar" && d.fase === "inicio") {
      this.comecar(Math.random() < 0.5 ? "angelo" : "tata");
      if (this.dados.vez !== quem) this.sala.avisarVez(this.dados.vez, "mata", "Mata Viva has started. Your turn!");
      return this.feito();
    }
    if (d.fase !== "jogo" || d.vez !== quem) return;
    const mao = d.mao[quem];

    if (m.t === "comprar") {
      // m.de: lista de até 2 fontes: "monte" ou o id de uma carta da campina.
      const de = Array.isArray(m.de) ? m.de.slice(0, 2) : [];
      if (!de.length) return;
      const ids = de.filter((x) => x !== "monte").map(Number);
      if (new Set(ids).size !== ids.length || ids.some((id) => !d.campina.find((c) => c.id === id))) return this.erro(quem, "That card is no longer in the meadow.");
      const cabe = MAO_MAX - mao.length;
      if (cabe <= 0) return this.erro(quem, "Your hand already has 10 cards. Play a card.");
      if (de.length > cabe) return this.erro(quem, `Only ${cabe} more card${cabe === 1 ? "" : "s"} fit in your hand.`);
      if (de.includes("monte") && !d.monte.length) return this.erro(quem, "The draw pile is empty.");
      const pegou = [];
      let doMonte = 0;
      for (const x of de) {
        if (x === "monte") {
          const c = this.doMonte();
          if (d.chuvas >= 3) break;
          if (c) { mao.push(c); doMonte++; }
        } else {
          const k = d.campina.findIndex((c) => c.id === Number(x));
          const [c] = d.campina.splice(k, 1); mao.push(c); pegou.push(c);
        }
      }
      d.ultima = { quem, tipo: "comprar", monte: doMonte, campina: pegou.map((c) => c.id) };
      if (doMonte + pegou.length === 0) this.registrar(`${nomeP(quem)} went to the draw pile and found only rain.`);
      else this.registrar(`${nomeP(quem)} drew ${doMonte + pegou.length} card${doMonte + pegou.length === 1 ? "" : "s"}${pegou.length ? " (from the meadow)" : ""}.`);
      this.depois(quem);
      return this.feito();
    }

    if (m.t === "jogar") {
      const c = mao.find((x) => x.id === Number(m.carta));
      if (!c) return;
      const metade = m.metade === "b" ? "b" : "a";
      const paga = [...new Set((m.paga || []).map(Number))];
      const custo = custoDe(c, metade);
      if (paga.length !== custo) return this.erro(quem, `That card costs ${custo} card${custo === 1 ? "" : "s"}.`);
      if (paga.includes(c.id) || paga.some((id) => !mao.find((x) => x.id === id))) return this.erro(quem, "Pay with cards from your hand.");
      const mata = d.mata[quem];
      let onde = null, sp = null, lado = null;
      if (c.k === "arv") {
        onde = mata.length;
      } else {
        sp = metade === "b" ? c.b : c.a;
        const lugar = ESPECIES[sp].lugar;
        const i = Number(m.arvore);
        const arv = mata[i];
        if (!arv) return this.erro(quem, "Choose a tree in your forest.");
        lado = lugar === "copa" ? "t" : lugar === "raiz" ? "b" : m.lado === "r" ? "r" : "l";
        if (arv[lado]) return this.erro(quem, "That spot on the tree is already taken.");
        onde = i;
      }
      // Paga: as cartas vão pra campina.
      const pagas = paga.map((id) => mao.find((x) => x.id === id));
      d.mao[quem] = mao.filter((x) => x.id !== c.id && !paga.includes(x.id));
      d.campina.push(...pagas);
      const bonusTipo = c.k === "arv" ? "Tree" : ESPECIES[sp].tipo;
      const bonus = custo > 0 && pagas.every((p) => tiposDe(p).includes(bonusTipo));
      let compras = 0, daCampina = null;
      const compra = () => { if (d.mao[quem].length >= MAO_MAX || d.chuvas >= 3) return; const n = this.doMonte(); if (n) { d.mao[quem].push(n); compras++; } };
      if (c.k === "arv") {
        mata.push({ id: c.id, a: c.a });
        // Orelha-de-pau: cada uma na mata dá 1 carta quando você planta uma árvore.
        const cogs = mata.reduce((s, x) => s + (x.b?.sp === "cogumelo" ? 1 : 0), 0);
        for (let k = 0; k < cogs; k++) compra();
        this.registrar(`${nomeP(quem)} planted ${ARTIGO[c.a]} ${ARVORES[c.a].nome}.`);
      } else {
        mata[onde][lado] = { id: c.id, sp, carta: { k: c.k, a: c.a, b: c.b }, metade };
        // Tatu: ao jogar, pega 1 carta da campina (a escolhida, ou a de cima).
        if (sp === "tatu" && d.campina.length && d.mao[quem].length < MAO_MAX) {
          let k = d.campina.findIndex((x) => x.id === Number(m.pegar));
          if (k < 0) k = d.campina.length - 1;
          const [x] = d.campina.splice(k, 1); d.mao[quem].push(x); daCampina = x.id;
        }
        this.registrar(`${nomeP(quem)} placed ${/^[AEIOU]/.test(ESPECIES[sp].nome) ? "an" : "a"} ${ESPECIES[sp].nome} on ${ARTIGO[mata[onde].a]} ${ARVORES[mata[onde].a].nome}.`);
      }
      if (bonus) compra();
      d.ultima = { quem, tipo: "jogar", carta: c.id, sp, arvore: onde, lado, bonus, compras, daCampina, pagas: paga };
      this.depois(quem);
      return this.feito();
    }

    // Sem jogada possível (mão cheia e nada cabe): descarta 1 carta na campina.
    if (m.t === "descartar") {
      const k = mao.findIndex((x) => x.id === Number(m.carta));
      if (k < 0) return;
      const [c] = mao.splice(k, 1); d.campina.push(c);
      d.ultima = { quem, tipo: "descartar", carta: c.id };
      this.registrar(`${nomeP(quem)} dropped a card in the meadow.`);
      this.depois(quem);
      return this.feito();
    }
  }
}

export const JOGOS_MATA = { mata: Mata };
