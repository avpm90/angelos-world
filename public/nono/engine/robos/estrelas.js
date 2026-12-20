// Robô do Mensageiro das Estrelas: para cada casa do disco que dá pra apontar, soma o valor da ação do telescópio
// com a do assistente (uma conta simples, com um pouco de sorte) e escolhe a melhor. As escolhas seguem a mesma ideia:
// descoberta que mais rende, trilha que dá o que falta, universidade onde vira a maioria, patrono que dá pra cumprir.
import { entre } from "../robo.js";

const ACOES = ["observar", "estudar", "escrever", "viajar", "cartas", "comerciar"];
const UNIV = { padua: 5, pisa: 3, florenca: 4, veneza: 6, roma: 8 };
const dist = (a, b) => { const d = Math.abs(a - b) % 6; return Math.min(d, 6 - d); };
const sorte = () => Math.random() * 1.2;

function custoDesc(c, L) { const k = { ...c.custo }; if (k.lente) k.lente = Math.max(0, k.lente - (L - 1)); return k; }
const paga = (rec, k) => Object.entries(k).every(([r, n]) => (rec[r] || 0) >= n);
const gasto = (k) => Object.values(k).reduce((s, n) => s + n, 0);

/** Quanto vale cada descoberta pra mim agora. */
function valorDesc(c, eu, est) {
  let v = c.pts + 1.2; // + o efeito
  const pats = (eu.pat || []).map((p) => p.id);
  if (c.tipo === "lua" && pats.includes("duquesa")) v += 2.5;
  if (c.tipo === "planeta" && pats.includes("principe")) v += 2.5;
  if (c.tipo === "fenomeno" && pats.includes("abadessa")) v += 2.5;
  if (pats.includes("condessa")) v += 1.5;
  return v;
}
function valorAcao(a, L, eu, est, quem, fimPerto) {
  const r = eu.rec;
  switch (a) {
    case "observar": {
      let m = 0;
      for (const c of est.ceu) { const k = custoDesc(c, L); if (paga(r, k)) m = Math.max(m, valorDesc(c, eu, est) - gasto(k) * 0.55); }
      return m;
    }
    case "estudar": return L * 2.3 + (r.lente < 2 ? 0.8 : 0);
    case "escrever": return (fimPerto ? 0.6 : 1.6) + L * 0.7 + (r.carta === 0 ? 1.2 : 0) + (r.tinta === 0 ? 0.6 : 0);
    case "viajar": {
      const n = Math.min(L, r.carta, eu.cubos);
      return n ? n * 2.6 + (fimPerto ? 1 : 0) : 0;
    }
    case "cartas": return est.nPatronos > 0 && eu.nPat < 3 && !fimPerto ? 2.2 + L * 0.6 : 0.2;
    case "comerciar": return 1.6 + L * 0.8 + (r.lente < 2 ? 1.4 : 0) + (r.florim < 2 ? 0.8 : 0);
  }
  return 0;
}

/** Ganho de pontos de maioria ao pôr 1 cubo em u. */
function ganhoCubo(unis, u, quem) {
  const o = quem === "angelo" ? "tata" : "angelo";
  const meu = unis[u][quem], dele = unis[u][o], v = UNIV[u];
  const pts = (m, d) => (m === 0 && d === 0 ? 0 : m === d ? Math.floor(v / 2) : m > d ? v : Math.floor(v / 2));
  return pts(meu + 1, dele) - pts(meu, dele);
}

export function estrelas(est, mem, quem) {
  if (est.fase !== "jogo" || est.vez !== quem) return null;
  const eu = est.jog[quem], ms = entre(2000, 3800);
  const fimPerto = est.noite >= est.noites - 1;
  const p = est.pend;
  if (p) {
    if (p.tipo === "observar") {
      let melhor = null;
      for (const i of p.opcoes) { const c = est.ceu[i]; const v = valorDesc(c, eu, est) - gasto(custoDesc(c, p.L)) * 0.4 + sorte(); if (!melhor || v > melhor.v) melhor = { v, i }; }
      return melhor ? { m: { t: "escolha", i: melhor.i }, ms } : { m: { t: "escolha", pular: true }, ms };
    }
    if (p.tipo === "estudar") {
      const tri = { ...eu.tri }, ts = [];
      const pats = (eu.pat || []).map((x) => x.id);
      for (let k = 0; k < p.n; k++) {
        const v = (t) => {
          if (tri[t] >= 14) return -9;
          let x = t === "astro" ? 1.2 : t === "opt" ? (eu.rec.lente < 3 ? 1.6 : 0.9) : (eu.rec.florim < 3 ? 1.3 : 0.8);
          if ([3, 7, 11].includes(tri[t])) x += 1.5; // a próxima casa é estrela
          if ((pats.includes("matematico") && t === "mat") || (pats.includes("optico") && t === "opt") || (pats.includes("astrologo") && t === "astro")) x += tri[t] < 10 ? 1.4 : 0;
          return x + Math.random() * 0.5;
        };
        const t = ["astro", "mat", "opt"].sort((a, b) => v(b) - v(a))[0];
        ts.push(t); tri[t]++;
      }
      return { m: { t: "escolha", trilhas: ts }, ms };
    }
    if (p.tipo === "viajar") {
      const unis = JSON.parse(JSON.stringify(est.unis)), us = [];
      const pats = (eu.pat || []).map((x) => x.id);
      const alvo = { cardeal: "roma", doge: "veneza", granduque: "florenca", reitor: "padua" };
      for (let k = 0; k < p.max; k++) {
        let melhor = null;
        for (const u of Object.keys(UNIV)) {
          let v = ganhoCubo(unis, u, quem) + Math.random() * 0.6;
          if (Object.entries(alvo).some(([pid, uu]) => uu === u && pats.includes(pid))) v += 2;
          if (pats.includes("bispo") && unis[u][quem] === 0) v += 1.5;
          if (!melhor || v > melhor.v) melhor = { v, u };
        }
        if (melhor.v <= 0.3 && !pats.includes("embaixador")) break;
        us.push(melhor.u); unis[melhor.u][quem]++;
      }
      return { m: { t: "escolha", unis: us }, ms };
    }
    if (p.tipo === "patrono") {
      const v = (pt) => pt.pts + Math.random() * 2 - (["matematico", "optico", "astrologo"].includes(pt.id) ? 2 : 0) - (["mercador"].includes(pt.id) ? 1 : 0);
      const ids = [...p.opcoes].sort((a, b) => v(b) - v(a)).slice(0, p.fica).map((x) => x.id);
      return { m: { t: "escolha", ids }, ms };
    }
    if (p.tipo === "melhorar") {
      const pref = ["observar", "estudar", "viajar", "comerciar", "escrever", "cartas"];
      const a = pref.find((x) => p.opcoes.includes(x)) || p.opcoes[0];
      return { m: { t: "escolha", acao: a }, ms };
    }
    return null;
  }
  if (est.giro) return null;
  // Escolher pra onde apontar (e às vezes mudar o assistente).
  let melhor = null;
  for (let para = 0; para < 6; para++) {
    if (para === eu.tel) continue;
    const custo = Math.max(0, dist(eu.tel, para) - 1);
    if (custo > eu.rec.florim) continue;
    for (let ass = 0; ass < 6; ass++) {
      if (ass === para) continue;
      const muda = ass !== eu.ass;
      if (muda && (eu.rec.tinta < 1)) continue;
      const a = ACOES[para], b = ACOES[ass];
      const recDepois = { ...eu.rec, florim: eu.rec.florim - custo, tinta: eu.rec.tinta - (muda ? 1 : 0) };
      const eu2 = { ...eu, rec: recDepois };
      let v = valorAcao(a, eu.niv[a], eu2, est, quem, fimPerto) + valorAcao(b, eu.niv[b], eu2, est, quem, fimPerto) * 0.9;
      v -= custo * 0.9 + (muda ? 1.4 : 0);
      v += sorte();
      if (!melhor || v > melhor.v) melhor = { v, para, ass };
    }
  }
  if (!melhor) {
    // Sem florim pra nada: gira 1 casa pra um lado que não seja o assistente.
    const para = [(eu.tel + 1) % 6, (eu.tel + 5) % 6].find((x) => x !== eu.ass);
    return { m: { t: "apontar", para }, ms };
  }
  const m = { t: "apontar", para: melhor.para };
  if (melhor.ass !== eu.ass) m.assistente = melhor.ass;
  return { m, ms };
}
