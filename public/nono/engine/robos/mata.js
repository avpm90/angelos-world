// Robô da Mata Viva: experimenta cada jogada possível, mede quanto a mata ganharia de pontos
// (menos o custo em cartas) e joga a melhor; se nada vale a pena, compra 2.
import { entre } from "../robo.js";
import { ARVORES, ESPECIES, custoDe, tiposDe, pontuar } from "../mata.js";

const MAO_MAX = 10;

/** Todas as jogadas legais com a mão atual. */
function jogadas(mao, mata) {
  const out = [];
  for (const c of mao) {
    if (c.k === "arv") { out.push({ c, metade: "a", arvore: null, lado: null }); continue; }
    for (const metade of ["a", "b"]) {
      const sp = metade === "b" ? c.b : c.a;
      const lugar = ESPECIES[sp].lugar;
      const lados = lugar === "copa" ? ["t"] : lugar === "raiz" ? ["b"] : ["l", "r"];
      mata.forEach((arv, i) => { for (const l of lados) if (!arv[l]) { out.push({ c, metade, arvore: i, lado: l }); break; } });
    }
  }
  return out;
}
/** Valor de uma carta na mão como pagamento (quanto menos útil, melhor pra pagar). */
const valorNaMao = (c) => (c.k === "arv" ? ARVORES[c.a].custo + 1.5 : 1 + Math.max(ESPECIES[c.a].custo, ESPECIES[c.b].custo) * 0.4);

function simular(mata, j) {
  const m = mata.map((a) => ({ ...a }));
  if (j.c.k === "arv") m.push({ id: j.c.id, a: j.c.a });
  else m[j.arvore] = { ...m[j.arvore], [j.lado]: { sp: j.metade === "b" ? j.c.b : j.c.a } };
  return pontuar(m).total;
}

export function mata(est, mem, quem) {
  if (est.fase !== "jogo" || est.vez !== quem) return null;
  const eu = est.jog[quem], mao = eu.mao || [], mata = eu.mata || [];
  const ms = entre(2200, 4200);
  const agora = pontuar(mata).total;
  const fimPerto = est.chuvas >= 2 || est.monte < 12;

  let melhor = null;
  for (const j of jogadas(mao, mata)) {
    const custo = custoDe(j.c, j.metade);
    if (mao.length - 1 < custo) continue;
    const resto = mao.filter((x) => x.id !== j.c.id).sort((a, b) => valorNaMao(a) - valorNaMao(b));
    const tipo = j.c.k === "arv" ? "Tree" : ESPECIES[j.metade === "b" ? j.c.b : j.c.a].tipo;
    // Prefere pagar com cartas do mesmo tipo (dá bônus), se houver o bastante.
    const mesmos = resto.filter((x) => tiposDe(x).includes(tipo));
    const paga = custo > 0 && mesmos.length >= custo ? mesmos.slice(0, custo) : resto.slice(0, custo);
    let ganho = simular(mata, j) - agora;
    // Árvore nova abre lugares: vale mais no começo.
    if (j.c.k === "arv") { const livres = mata.reduce((s, a) => s + ["t", "b", "l", "r"].filter((l) => !a[l]).length, 0); ganho += fimPerto ? 0 : Math.max(0, 3 - mata.length) * 1.4 + (livres < 3 ? 1 : -0.6); }
    if (j.metade && j.c.k !== "arv") { const sp = j.metade === "b" ? j.c.b : j.c.a; if (sp === "cogumelo" && !fimPerto) ganho += 1.5; if (sp === "tatu") ganho += 0.8; }
    const gasto = paga.reduce((s, x) => s + valorNaMao(x), 0) * (fimPerto ? 0.4 : 0.75);
    const nota = ganho - gasto + Math.random() * 0.8;
    if (!melhor || nota > melhor.nota) melhor = { j, paga, nota };
  }
  const podeComprar = mao.length < MAO_MAX && (est.monte > 0 || est.campina.length > 0);
  if (melhor && (melhor.nota > 0.6 || !podeComprar || (fimPerto && melhor.nota > -0.5))) {
    const { j, paga } = melhor;
    const m = { t: "jogar", carta: j.c.id, metade: j.metade, paga: paga.map((x) => x.id) };
    if (j.arvore != null) { m.arvore = j.arvore; m.lado = j.lado; }
    return { m, ms };
  }
  if (podeComprar) {
    const cabe = Math.min(2, MAO_MAX - mao.length);
    // Pega da campina as árvores (se tiver poucas) e cartas baratas; o resto do monte.
    const boas = [...est.campina].sort((a, b) => (b.k === "arv" ? 2 : 0) - (a.k === "arv" ? 2 : 0)).filter((c) => c.k === "arv" && mata.length < 6);
    const de = boas.slice(0, cabe).map((c) => c.id);
    while (de.length < cabe) { if (est.monte > 0) de.push("monte"); else { const c = est.campina.find((x) => !de.includes(x.id)); if (!c) break; de.push(c.id); } }
    if (de.filter((x) => x === "monte").length > est.monte) return { m: { t: "comprar", de: de.filter((x) => x !== "monte").concat(est.monte ? ["monte"] : []).slice(0, cabe) }, ms };
    if (de.length) return { m: { t: "comprar", de }, ms };
  }
  if (melhor) {
    const { j, paga } = melhor;
    const m = { t: "jogar", carta: j.c.id, metade: j.metade, paga: paga.map((x) => x.id) };
    if (j.arvore != null) { m.arvore = j.arvore; m.lado = j.lado; }
    return { m, ms };
  }
  return mao.length ? { m: { t: "descartar", carta: mao[0].id }, ms } : null;
}
