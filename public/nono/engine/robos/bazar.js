// Robô do Bazar Real: uma conta simples de valor, com um pouco de sorte.
// Vende quando junta um bom lote (ou a mão encheu), leva camelos quando tem muitos no mercado,
// senão pega a mercadoria que mais vale agora; às vezes troca camelos por duas cartas boas.
import { entre } from "../robo.js";

const CARAS = ["rubi", "ouro", "prata"];
const BENS = ["rubi", "ouro", "prata", "seda", "esp", "couro"];
const ruido = () => Math.random() * 1.5;

/** Quanto renderia vender [n] de [t] agora (fichas do topo + bônus médio). */
function renda(est, t, n) {
  const fichas = est.fichas[t].slice(0, n).reduce((s, v) => s + v, 0);
  const nb = Math.min(5, n);
  const bonus = nb >= 3 && est.bonusRestam[nb] > 0 ? { 3: 2, 4: 5, 5: 9 }[nb] : 0;
  return fichas + bonus;
}
const conta = (mao) => { const c = {}; for (const t of mao) c[t] = (c[t] || 0) + 1; return c; };

export function bazar(est, mem, quem) {
  if (est.fase === "rodada") return { m: { t: "proxima" }, ms: entre(4000, 7000), chave: "proxima" + est.rodada };
  if (est.fase !== "jogo" || est.vez !== quem) return null;
  const eu = est.jog[quem], mao = eu.mao || [], c = conta(mao);
  const ms = entre(2200, 4200);
  const camelosMercado = est.mercado.filter((x) => x === "camelo").length;

  // 1) Vender: melhor lote que vale a pena.
  let venda = null;
  for (const t of BENS) {
    const n = c[t] || 0;
    if (!n || (CARAS.includes(t) && n < 2) || !est.fichas[t].length) continue;
    const r = renda(est, t, n);
    const bom = n >= 4 || (CARAS.includes(t) && n >= 2) || (n >= 3 && r >= 7) || mao.length >= 7 || (est.esgotadas.length >= 2 && r >= 3);
    if (bom && (!venda || r + ruido() > venda.r)) venda = { t, n, r };
  }
  // A mão cheia sem lote bom: vende o que der (sempre tem um par numa mão de 7).
  if (!venda && mao.length >= 7) {
    for (const t of BENS) {
      const n = c[t] || 0;
      if (n && !(CARAS.includes(t) && n < 2)) { const r = renda(est, t, n); if (!venda || r > venda.r) venda = { t, n, r }; }
    }
  }
  if (venda && (venda.r >= 6 || mao.length >= 7 || Math.random() < 0.35)) return { m: { t: "vender", tipo: venda.t, n: venda.n }, ms };

  // 2) Muitos camelos no mercado: leva (e o outro não fica com eles).
  if (camelosMercado >= 3 || (camelosMercado >= 2 && mao.length >= 6)) return { m: { t: "camelos" }, ms };

  // 3) Pegar a melhor mercadoria (vale mais se completa um lote).
  const opcoes = est.mercado.map((t, i) => ({ t, i })).filter((x) => x.t !== "camelo");
  const valor = (t) => (est.fichas[t][0] || 0) + (c[t] || 0) * 1.6 + ruido();
  if (mao.length < 7 && opcoes.length) {
    // Troca: 2 camelos por 2 cartas boas, quando tem rebanho e a mão aguenta.
    const boas = opcoes.filter((x) => (est.fichas[x.t][0] || 0) >= 4).sort((a, b) => valor(b.t) - valor(a.t));
    if (eu.camelos >= 3 && boas.length >= 2 && mao.length <= 5 && Math.random() < 0.5)
      return { m: { t: "trocar", pegar: [boas[0].i, boas[1].i], dar: [], camelos: 2 }, ms };
    const melhor = opcoes.sort((a, b) => valor(b.t) - valor(a.t))[0];
    return { m: { t: "pegar", i: melhor.i }, ms };
  }
  if (camelosMercado) return { m: { t: "camelos" }, ms };
  if (venda) return { m: { t: "vender", tipo: venda.t, n: venda.n }, ms };
  return null;
}
