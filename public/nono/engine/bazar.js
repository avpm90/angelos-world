// "Bazar Real": duelo de mercadores (mesma mecânica de um clássico de cartas pra dois; nomes, arte e textos nossos).
// Mesa na TV, mão no celular. Por turno, salva no D1 (dá pra terminar outro dia). Melhor de 3 rodadas (2 selos vencem).
//
// Mercadorias: rubi, ouro, prata, seda, esp (especiarias), couro. Camelo fica no rebanho (não conta na mão).

import { QUEM, embaralhar, outroDe } from "./base.js";
import { anotar, diarioPara } from "./diario.js";
import { Persistente } from "./persistente.js";

const nomeP = (q) => (q === "tata" ? "Nono" : "You");
export const BENS = ["rubi", "ouro", "prata", "seda", "esp", "couro"];
export const NOMES = { rubi: "Ruby", ouro: "Gold", prata: "Silver", seda: "Silk", esp: "Spices", couro: "Leather", camelo: "Camel" };
const PLURAL = { rubi: "Rubies", ouro: "Gold", prata: "Silver", seda: "Silk", esp: "Spices", couro: "Leather", camelo: "Camels" };
export const QTD = { rubi: 6, ouro: 6, prata: 6, seda: 8, esp: 8, couro: 10, camelo: 11 };
/** Fichas de cada mercadoria, a de cima primeiro (o valor cai a cada venda). */
export const FICHAS = { rubi: [7, 7, 5, 5, 5], ouro: [6, 6, 5, 5, 5], prata: [5, 5, 5, 5, 5], seda: [5, 3, 3, 2, 2, 1, 1], esp: [5, 3, 3, 2, 2, 1, 1], couro: [4, 3, 2, 1, 1, 1, 1, 1, 1] };
const BONUS = { 3: [1, 1, 2, 2, 2, 3, 3], 4: [4, 4, 5, 5, 6, 6], 5: [8, 8, 9, 10, 10] };
const CARAS = ["rubi", "ouro", "prata"]; // só vende de 2 em 2 pra cima
const MAO_MAX = 7;
const nomeQtd = (t, n) => `${n} ${n === 1 ? NOMES[t] : PLURAL[t]}`;

export class Bazar extends Persistente {
  static ID = "bazar";
  static VERSAO = 1;
  get aceitaTv() { return true; }
  novo() {
    return { versao: 1, fase: "inicio", rodada: 0, selos: { angelo: 0, tata: 0 }, partidas: { angelo: 0, tata: 0 }, log: [], resultado: null, rodadas: [] };
  }

  // ---------- rodada ----------
  comecarRodada(quemComeca) {
    const d = this.dados;
    const baralho = [];
    for (const [t, n] of Object.entries(QTD)) for (let k = 0; k < (t === "camelo" ? n - 3 : n); k++) baralho.push(t);
    embaralhar(baralho);
    const jog = {};
    for (const q of QUEM) {
      const cinco = baralho.splice(0, 5);
      jog[q] = { mao: cinco.filter((c) => c !== "camelo"), camelos: cinco.filter((c) => c === "camelo").length, fichas: [], bonus: [], camelo: false };
    }
    const bonus = {};
    for (const n of [3, 4, 5]) bonus[n] = embaralhar([...BONUS[n]]);
    d.rodada += 1;
    d.fase = "jogo";
    d.vez = quemComeca;
    d.mercado = ["camelo", "camelo", "camelo", ...baralho.splice(0, 2)];
    d.baralho = baralho;
    d.descarte = [];
    d.fichas = Object.fromEntries(BENS.map((t) => [t, [...FICHAS[t]]]));
    d.bonus = bonus;
    d.jog = jog;
    d.ultima = null;
    d.fimRodada = null;
    if (d.rodada === 1) d.diario = [];
    this.registrar(`Round ${d.rodada} started. ${quemComeca === "angelo" ? "You go" : "Nono goes"} first.`);
  }
  registrar(t) { const d = this.dados; d.log.push(t); anotar(d, t); if (d.log.length > 30) d.log.shift(); }
  /** Completa o mercado com 5 cartas. Sem cartas pra completar, a rodada acaba. */
  completar() {
    const d = this.dados;
    while (d.mercado.length < 5 && d.baralho.length) d.mercado.push(d.baralho.shift());
    return d.mercado.length === 5;
  }
  esgotadas() { return BENS.filter((t) => this.dados.fichas[t].length === 0); }
  pontos(q) {
    const j = this.dados.jog[q];
    const fichas = j.fichas.reduce((s, f) => s + f.v, 0), bonus = j.bonus.reduce((s, v) => s + v, 0);
    return { fichas, bonus, camelo: j.camelo ? 5 : 0, total: fichas + bonus + (j.camelo ? 5 : 0) };
  }
  encerrarRodada(motivo) {
    const d = this.dados;
    const [a, t] = [d.jog.angelo.camelos, d.jog.tata.camelos];
    if (a !== t) d.jog[a > t ? "angelo" : "tata"].camelo = true;
    const p = { angelo: this.pontos("angelo"), tata: this.pontos("tata") };
    const cmp = (f) => f("angelo") === f("tata") ? null : f("angelo") > f("tata") ? "angelo" : "tata";
    const vencedor = cmp((q) => p[q].total) || cmp((q) => d.jog[q].bonus.length) || cmp((q) => d.jog[q].fichas.length);
    if (vencedor) d.selos[vencedor] += 1;
    const camelos = { angelo: a, tata: t };
    d.fimRodada = {
      rodada: d.rodada, motivo, vencedor, pontos: p, camelos,
      detalhe: Object.fromEntries(QUEM.map((q) => [q, { fichas: d.jog[q].fichas, bonus: d.jog[q].bonus }])),
      desempate: vencedor && p.angelo.total === p.tata.total ? (d.jog.angelo.bonus.length !== d.jog.tata.bonus.length ? "bonus" : "fichas") : null,
    };
    d.rodadas.push({ rodada: d.rodada, vencedor, pontos: { angelo: p.angelo.total, tata: p.tata.total } });
    this.registrar(vencedor ? `${nomeP(vencedor)} won round ${d.rodada} (${p.angelo.total} × ${p.tata.total}) and earned a seal.` : `Round ${d.rodada} was a tie.`);
    // Quem perdeu a rodada começa a próxima.
    d.proximo = vencedor ? outroDe(vencedor) : outroDe(d.vez);
    if (vencedor && d.selos[vencedor] >= 2) {
      d.fase = "fim";
      d.resultado = { vencedor, selos: { ...d.selos } };
      d.partidas[vencedor] += 1;
      for (const q of QUEM) this.sala.avisarVez(q, "bazar", `${nomeP(vencedor)} won Bazar Real (${d.selos.angelo} × ${d.selos.tata} in seals)!`);
    } else {
      d.fase = "rodada";
      for (const q of QUEM) this.sala.avisarVez(q, "bazar", vencedor ? `${nomeP(vencedor)} won round ${d.rodada} of Bazar Real.` : `Round ${d.rodada} of Bazar Real was a tie.`);
    }
  }
  /** Depois de cada jogada: confere o fim da rodada e passa a vez. */
  depois(q) {
    const d = this.dados;
    const esg = this.esgotadas();
    if (esg.length >= 3) return this.encerrarRodada("fichas");
    if (!this.completar()) return this.encerrarRodada("baralho");
    d.vez = outroDe(q);
    this.sala.avisarVez(d.vez, "bazar", `${nomeP(q)} played in Bazar Real. Your turn!`);
  }

  // ---------- estado pra cada um (a mão do outro fica escondida) ----------
  estadoPara(q) {
    const d = this.dados;
    const quemVe = QUEM.includes(q) ? q : null;
    const base = {
      fase: d.fase, rodada: d.rodada, selos: d.selos, partidas: d.partidas, log: d.log.slice(-8), diario: diarioPara(d, q), resultado: d.resultado, rodadas: d.rodadas,
      jogadores: this.jogadores(), tv: this.sala.on("tv"), fichasValores: FICHAS,
    };
    if (!d.jog) return base;
    const jog = {};
    for (const p of QUEM) {
      const j = d.jog[p];
      jog[p] = { maoN: j.mao.length, camelos: j.camelos, nFichas: j.fichas.length, nBonus: j.bonus.length, camelo: j.camelo };
      if (p === quemVe) Object.assign(jog[p], { mao: j.mao, pontos: this.pontos(p), fichas: j.fichas, bonus: j.bonus });
    }
    return {
      ...base, vez: d.vez, mercado: d.mercado, baralho: d.baralho.length, descarte: d.descarte.length, topoDescarte: d.descarte.slice(-2),
      fichas: d.fichas, bonusRestam: { 3: d.bonus[3].length, 4: d.bonus[4].length, 5: d.bonus[5].length }, esgotadas: this.esgotadas(),
      jog, ultima: d.ultima, fimRodada: d.fimRodada,
    };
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
    // O celular conta pra TV quais cartas está escolhendo (não salva nada).
    if (m.t === "olhando") return this.sala.mandar("tv", { t: "olhando", quem, mercado: Array.isArray(m.mercado) ? m.mercado.slice(0, 5) : [] });
    if (m.t === "recomecar" || (m.t === "nova" && d.fase === "fim")) {
      const partidas = d.partidas; this.dados = this.novo(); this.dados.partidas = partidas;
      return this.feito();
    }
    if (m.t === "comecar" && d.fase === "inicio") {
      this.comecarRodada(Math.random() < 0.5 ? "angelo" : "tata");
      if (d.vez !== quem) this.sala.avisarVez(this.dados.vez, "bazar", "Bazar Real has started. Your turn!");
      return this.feito();
    }
    if (m.t === "proxima" && d.fase === "rodada") {
      this.comecarRodada(d.proximo || outroDe(quem));
      this.sala.avisarVez(this.dados.vez, "bazar", `Round ${this.dados.rodada} of Bazar Real has started. You go first!`);
      return this.feito();
    }
    if (d.fase !== "jogo" || d.vez !== quem) return;
    const j = d.jog[quem];

    if (m.t === "pegar") {
      const i = Number(m.i), t = d.mercado[i];
      if (!t || t === "camelo") return;
      if (j.mao.length >= MAO_MAX) return this.erro(quem, "Your hand already has 7 cards. Sell or swap first.");
      d.mercado.splice(i, 1); j.mao.push(t);
      d.ultima = { quem, tipo: "pegar", cartas: [t] };
      this.registrar(`${nomeP(quem)} took ${NOMES[t]} from the market.`);
    } else if (m.t === "camelos") {
      const n = d.mercado.filter((c) => c === "camelo").length;
      if (!n) return;
      d.mercado = d.mercado.filter((c) => c !== "camelo"); j.camelos += n;
      d.ultima = { quem, tipo: "camelos", n };
      this.registrar(`${nomeP(quem)} took ${nomeQtd("camelo", n)} from the market.`);
    } else if (m.t === "trocar") {
      const idx = [...new Set((m.pegar || []).map(Number))].filter((i) => i >= 0 && i < d.mercado.length);
      const dar = (m.dar || []).map(String).filter((t) => BENS.includes(t));
      const cam = Math.max(0, Math.floor(Number(m.camelos) || 0));
      if (idx.length < 2 || idx.length !== (m.pegar || []).length) return this.erro(quem, "To swap, take at least 2 cards from the market.");
      const pegou = idx.map((i) => d.mercado[i]);
      if (pegou.includes("camelo")) return this.erro(quem, "Camels can't be swapped for: use \"Take camels\".");
      if (dar.length + cam !== idx.length) return this.erro(quem, "Give back as many cards as you took.");
      if (cam > j.camelos) return this.erro(quem, "You don't have that many camels.");
      const resto = [...j.mao];
      for (const t of dar) { const k = resto.indexOf(t); if (k < 0) return this.erro(quem, "Those cards are not in your hand."); resto.splice(k, 1); }
      if (dar.some((t) => pegou.includes(t))) return this.erro(quem, "You can't give back the same goods you took.");
      if (resto.length + pegou.length > MAO_MAX) return this.erro(quem, "Your hand would go over 7 cards. Give camels instead of cards.");
      // Troca no lugar: cada carta dada entra onde estava uma pega.
      const entra = [...dar, ...Array(cam).fill("camelo")];
      idx.forEach((i, k) => { d.mercado[i] = entra[k]; });
      j.mao = [...resto, ...pegou]; j.camelos -= cam;
      d.ultima = { quem, tipo: "trocar", cartas: pegou, deu: entra };
      this.registrar(`${nomeP(quem)} swapped ${entra.length} cards with the market.`);
    } else if (m.t === "vender") {
      const t = String(m.tipo), n = Math.floor(Number(m.n) || 0);
      if (!BENS.includes(t) || n < 1) return;
      const tem = j.mao.filter((c) => c === t).length;
      if (n > tem) return;
      if (CARAS.includes(t) && n < 2) return this.erro(quem, `${NOMES[t]} can only be sold 2 or more at a time.`);
      for (let k = 0; k < n; k++) j.mao.splice(j.mao.indexOf(t), 1);
      for (let k = 0; k < n; k++) d.descarte.push(t);
      const ganhou = d.fichas[t].splice(0, n);
      for (const v of ganhou) j.fichas.push({ t, v });
      let bonus = null;
      const nb = Math.min(5, n);
      if (nb >= 3 && d.bonus[nb].length) { bonus = d.bonus[nb].shift(); j.bonus.push(bonus); }
      d.ultima = { quem, tipo: "vender", t, n, valores: ganhou, bonus: bonus != null ? nb : null };
      // Valor do bônus fica escondido: o outro só sabe que ganhou um bônus de 3/4/5 cartas.
      this.registrar(`${nomeP(quem)} sold ${nomeQtd(t, n)}${ganhou.length ? ` for ${ganhou.reduce((s, v) => s + v, 0)}` : " (no tokens left)"}${bonus != null ? " and earned a bonus" : ""}.`);
    } else return;
    this.depois(quem);
    return this.feito();
  }
}

export const JOGOS_BAZAR = { bazar: Bazar };
