// Robô do Duelo das Eras: escolhe maravilhas, pega/vende cartas e constrói maravilhas por uma conta simples de valor
// (pontos, guerra quando está perto de ganhar/perder, pares de ciência, produção no começo, cartas baratas),
// tira do outro o que daria vitória na hora e evita abrir carta que dê vitória pra ele. Um pouco de sorte no meio.
import { entre } from "../robo.js";

const RECURSOS = ["M", "P", "B", "V", "R"];
const outro = (q) => (q === "angelo" ? "tata" : "angelo");
const ruido = (n = 1.2) => (Math.random() * 2 - 1) * n;
const GANHA = 1000;

// Mesmo cálculo do servidor: quanto [cid] paga em moedas por um custo.
function conta(cid, cu, desconto = 0) {
  const { fixo, escolhas } = cid.produz, preco = cid.precoRecurso;
  const falta = {};
  for (const r of RECURSOS) falta[r] = Math.max(0, (cu[r] || 0) - (fixo[r] || 0));
  let melhor = Infinity;
  const tentar = (i, f) => {
    if (i === escolhas.length) {
      const u = [];
      for (const r of RECURSOS) for (let k = 0; k < f[r]; k++) u.push(preco[r]);
      u.sort((a, b) => b - a);
      melhor = Math.min(melhor, u.slice(desconto).reduce((s, v) => s + v, 0));
      return;
    }
    tentar(i + 1, f);
    for (const r of escolhas[i]) if (f[r] > 0) { f[r]--; tentar(i + 1, f); f[r]++; }
  };
  tentar(0, { ...falta });
  return melhor + (cu.$ || 0);
}
function precoCartaDe(est, q, id) {
  const cid = est.cidades[q], k = est.catalogo.cartas[id];
  if (k.vem && cid.cartas.some((x) => est.catalogo.cartas[x].ganha === k.vem)) return 0;
  return conta(cid, k.custo, k.tipo === "azul" && cid.fichas.includes("cartografia") ? 2 : 0);
}

// ---------- valor das coisas pra [q] ----------
const posDe = (est, q) => (q === "angelo" ? est.guerra : -est.guerra);
const ptsGuerra = (p) => (p >= 6 ? 10 : p >= 3 ? 5 : p >= 1 ? 2 : 0);
function valorGuerra(est, q, esc) {
  if (!esc) return 0;
  const pos = posDe(est, q), novo = Math.min(9, pos + esc);
  if (novo >= 9) return GANHA;
  let v = esc * 1.1 + (ptsGuerra(novo) - ptsGuerra(Math.max(0, pos)));
  if (pos < 0) v += Math.min(esc, -pos) * 0.4; // tira pontos do outro
  for (const casa of [3, 6]) if (pos < casa && novo >= casa && !est.multasUsadas.includes(`${q}:${casa}`)) v += casa === 3 ? 0.8 : 1.6;
  if (pos <= -4) v += esc * (pos <= -6 ? 4 : 2.2); // o outro está perto de ganhar pela guerra
  if (novo >= 6) v += esc * 1.5; // eu estou perto de ganhar
  return v;
}
function valorCiencia(est, q, s) {
  const cid = est.cidades[q], tem = new Set(cid.simbolos), n = cid.ciencia.filter((x) => x === s).length;
  if (!tem.has(s) && tem.size + 1 >= 6) return GANHA;
  let v = 0;
  if (!tem.has(s)) v += 2 + (tem.size >= 4 ? 4 : tem.size >= 3 ? 1.5 : 0);
  if (n === 1 && est.fichasMesa.length) v += 5;
  return v * (est.era === 3 && tem.size < 4 ? 0.6 : 1);
}
function valorProducao(est, q, prod, escolha) {
  const f = est.era === 1 ? 1 : est.era === 2 ? 0.6 : 0.1, fixo = est.cidades[q].produz.fixo;
  let v = 0;
  for (const [r, n] of Object.entries(prod || {})) {
    const tenho = fixo[r] || 0, raro = r === "V" || r === "R";
    for (let k = 0; k < n; k++) v += (tenho + k === 0 ? (raro ? 3.5 : 3) : tenho + k === 1 ? (raro ? 1 : 2) : 0.5) + 0.4;
  }
  if (escolha) v += escolha.length === 2 ? 2.5 : 2;
  return v * f;
}
function contaTipo(est, q, tipo) {
  const c = est.cidades[q], cart = est.catalogo.cartas;
  if (tipo === "maravilha") return c.maravilhas.filter((m) => m.feita).length;
  if (tipo === "materia") return c.cartas.filter((id) => ["marrom", "cinza"].includes(cart[id].tipo)).length;
  if (tipo === "moedas") return Math.floor(c.moedas / 3);
  return c.cartas.filter((id) => cart[id].tipo === tipo).length;
}
const maior = (est, tipo) => Math.max(contaTipo(est, "angelo", tipo), contaTipo(est, "tata", tipo));

function valorCarta(est, q, id) {
  const k = est.catalogo.cartas[id], ef = k.ef, cid = est.cidades[q];
  let v = 0;
  if (ef.esc) { const g = valorGuerra(est, q, ef.esc + (cid.fichas.includes("tatica") ? 1 : 0)); if (g >= GANHA) return GANHA; v += g; }
  if (ef.ciencia) { const c = valorCiencia(est, q, ef.ciencia); if (c >= GANHA) return GANHA; v += c; }
  if (ef.pts) v += ef.pts;
  if (ef.prod || ef.escolha) v += valorProducao(est, q, ef.prod, ef.escolha);
  if (ef.moedas) v += ef.moedas * 0.45;
  if (ef.barato) v += (est.era === 1 ? 1.6 : est.era === 2 ? 1.3 : 0.3) * ef.barato.length;
  if (ef.moedasPor) v += ef.moedasPor.n * contaTipo(est, q, ef.moedasPor.tipo) * 0.4;
  if (ef.guilda) {
    const n = maior(est, ef.guilda);
    v += (ef.guilda === "maravilha" ? 2 * n : n) + 0.5;
    if (ef.guilda === "amarelo" || ef.guilda === "materia") v += n * 0.4;
  }
  if (k.ganha && est.era < 3) v += est.era === 1 ? 1.4 : 1;
  if (k.tipo === "amarelo") v += 0.3; // vender fica mais caro
  return v;
}
function valorMaravilha(est, q, id) {
  const ef = est.catalogo.maravilhas[id].ef, cid = est.cidades[q], o = est.cidades[outro(q)];
  let v = 0;
  if (ef.esc) { const g = valorGuerra(est, q, ef.esc); if (g >= GANHA) return GANHA; v += g; }
  v += ef.pts || 0;
  if (ef.moedas) v += ef.moedas * 0.45;
  if (ef.outroPerde) v += Math.min(ef.outroPerde, o.moedas) * 0.4;
  if (ef.deNovo || cid.fichas.includes("teologia")) v += 3.5;
  if (ef.escolha) v += valorProducao(est, q, null, ef.escolha) + 0.5;
  if (ef.destroi) v += o.cartas.some((x) => est.catalogo.cartas[x].tipo === ef.destroi) ? 2 : 0;
  if (ef.descarte) v += Math.max(0, ...est.descarte.map((x) => valorCarta(est, q, x))) * 0.8;
  if (ef.fichasFora) v += 4;
  return v;
}
// Maravilha no draft (sem saber o jogo): valor fixo aproximado.
function valorDraft(est, id) {
  const ef = est.catalogo.maravilhas[id].ef;
  return (ef.pts || 0) + (ef.esc || 0) * 1.8 + (ef.moedas || 0) * 0.45 + (ef.outroPerde ? 1 : 0) + (ef.deNovo ? 4 : 0)
    + (ef.escolha ? 2.5 : 0) + (ef.destroi ? 1.5 : 0) + (ef.descarte ? 3 : 0) + (ef.fichasFora ? 4 : 0);
}
function valorFicha(est, q, f) {
  const cid = est.cidades[q], tem = new Set(cid.simbolos);
  const v = {
    leis: !tem.has("balanca") && tem.size + 1 >= 6 ? GANHA : 3 + (tem.size >= 4 ? 4 : 0),
    filosofia: 7, irrigacao: 6, matematica: 3 * (cid.fichas.length + 1) + (est.era < 3 ? 2 : 0),
    urbanismo: 3 + (est.era < 3 ? 1.5 : 0), engenharia: est.era < 3 ? 4 : 2, comercio: 3,
    tatica: posDe(est, q) >= 2 || est.era < 3 ? 4 : 2, cartografia: est.era < 3 ? 4 : 2.5,
    teologia: cid.maravilhas.filter((m) => !m.feita && !m.fora).length * 1.8,
  };
  return (v[f] ?? 2) + ruido(0.8);
}

// ---------- mesa ----------
const tampa = (c, o) => !o.tirada && o.r === c.r + 1 && Math.abs(o.x - c.x) === 1;
/** Cartas abertas que ficam livres pro outro se eu tirar a carta [i]. */
function abreParaOutro(est, i) {
  return est.mesa.filter((c) => !c.tirada && !c.livre && c.id != null &&
    est.mesa.every((o) => !tampa(c, o) || o.i === i));
}

export function duelo(est, mem, quem) {
  const espera = entre(1500, 3500);
  const o = outro(quem);

  if (est.fase === "maravilhas") {
    const dr = est.draft;
    if (!dr || dr.escolhe !== quem || !dr.opcoes?.length) return null;
    const id = [...dr.opcoes].sort((a, b) => valorDraft(est, b) + ruido(1.5) - valorDraft(est, a) - ruido(1.5))[0];
    return { m: { t: "maravilha", id }, ms: espera, chave: `mv:${id}` };
  }
  if (est.fase !== "jogo") return null;

  const eu = est.cidades[quem], ele = est.cidades[o];
  const p = est.pendente;
  if (p) {
    if (p.quem !== quem || !p.opcoes?.length) return null;
    let v;
    if (p.tipo === "ficha" || p.tipo === "fichaFora") v = [...p.opcoes].sort((a, b) => valorFicha(est, quem, b) - valorFicha(est, quem, a))[0];
    else if (p.tipo === "destruir") v = [...p.opcoes].sort((a, b) => valorCarta(est, o, b) - valorCarta(est, o, a) + ruido(0.5))[0];
    else if (p.tipo === "descarte") v = [...p.opcoes].sort((a, b) => valorCarta(est, quem, b) - valorCarta(est, quem, a) + ruido(0.5))[0];
    else v = p.opcoes[Math.floor(Math.random() * p.opcoes.length)];
    return { m: { t: "escolher", v }, ms: espera, chave: `esc:${p.tipo}:${v}` };
  }
  if (est.vez !== quem) return null;

  const livres = est.mesa.filter((c) => c.livre && c.id != null);
  if (!livres.length) return null;
  const tirarPeso = est.era === 3 ? 0.4 : 0.33; // quanto vale 1 moeda gasta
  const feitas = Object.values(est.cidades).reduce((s, c) => s + c.maravilhas.filter((m) => m.feita).length, 0);

  // O que cada carta valeria pro outro (pra negar) e o perigo de abrir carta boa pra ele.
  const proOutro = (id, i) => {
    const pr = i != null && ele.precos[i] ? ele.precos[i].total : precoCartaDe(est, o, id);
    if (pr > ele.moedas) return 0;
    return valorCarta(est, o, id);
  };
  const negar = (c) => { const v = proOutro(c.id, c.i); return v >= GANHA ? 300 : v * 0.3; };
  const abrir = (c) => {
    let pen = 0;
    for (const n of abreParaOutro(est, c.i)) { const v = proOutro(n.id); pen += v >= GANHA ? 400 : v * 0.15; }
    return pen;
  };

  const opcoes = [];
  for (const c of livres) {
    const base = negar(c) - abrir(c);
    const pr = eu.precos[c.i];
    if (pr && pr.total <= eu.moedas) {
      const v = valorCarta(est, quem, c.id);
      opcoes.push({ m: { t: "construir", i: c.i }, v: (v >= GANHA ? GANHA * 2 : v) - pr.total * tirarPeso + base + ruido() });
    }
    if (feitas < 7) for (const mv of eu.maravilhas) {
      if (mv.feita || mv.fora) continue;
      const pm = eu.precosMaravilhas[mv.id];
      if (!pm || pm.total > eu.moedas) continue;
      const v = valorMaravilha(est, quem, mv.id);
      // enterrar carta que eu também queria custa um pouco
      opcoes.push({ m: { t: "maravilha", i: c.i, w: mv.id }, v: (v >= GANHA ? GANHA * 2 : v) - pm.total * tirarPeso + base - valorCarta(est, quem, c.id) * 0.15 + 0.5 + ruido() });
    }
    const venda = eu.venda * (eu.moedas < 4 ? 0.55 : 0.38);
    opcoes.push({ m: { t: "vender", i: c.i }, v: venda + base - 1.5 + ruido(0.6) });
  }
  opcoes.sort((a, b) => b.v - a.v);

  // Por que o Nono fez essa jogada (aparece no diário pra vocês pegarem o esquema).
  const motivo = (m) => {
    const c = livres.find((x) => x.i === m.i);
    if (!c) return null;
    const k = est.catalogo.cartas[c.id], n = negar(c);
    const tambem = n >= 300 ? "" : n >= 1.2 ? " It also took a card off the table that would have been good for you." : "";
    if (n >= 300) return `Took this card so you could not win with it on your next move.`;
    if (m.t === "vender") return eu.moedas < 4 ? "Was low on coins and needed money to build later." + tambem
      : "No free card was worth taking right now; selling earns coins and also removes the card from the table." + tambem;
    if (m.t === "maravilha") {
      const w = est.catalogo.maravilhas[m.w];
      if (valorMaravilha(est, quem, m.w) >= GANHA) return `The wonder ${w.nome} won the game on the spot.`;
      return `The wonder ${w.nome} was worth more than any card.${w.ef.deNovo ? " It also gives an extra turn." : ""}` + tambem;
    }
    if (valorCarta(est, quem, c.id) >= GANHA) return "This card won the game on the spot.";
    const gratis = eu.precos[c.i]?.corrente ? " It came free through a chain." : "";
    const porTipo = {
      marrom: "To produce this resource: whoever produces it does not have to buy it, and it makes the same resource pricier for you.",
      cinza: "To produce glass or papyrus, which are rare: no need to buy them, and they get pricier for you.",
      verde: "Chasing science symbols: two matching ones earn a progress token, and six different ones win the game.",
      vermelho: "To advance in the war: if the army reaches your capital, it wins on the spot (and you lose coins along the way).",
      azul: "For points: a blue card is guaranteed points at the end.",
      amarelo: "For coins or discounts: with yellow cards, selling and buying resources gets better.",
      roxo: "A guild: gives points (or coins) based on what the cities have.",
    }[k.tipo] || "It was the most valuable card right now.";
    return porTipo + gratis + tambem;
  };
  const m = opcoes[0]?.m || { t: "vender", i: livres[0].i };
  m.motivo = motivo(m);
  return { m, ms: espera, chave: `${est.era}:${est.restam}:${JSON.stringify(m)}` };
}
