// Robô da Coroa do Sul: olha as opções que o servidor manda (est.opcoes) e dá uma nota simples a cada jogada:
// castelo é o que mais vale; pra chegar lá precisa de cavaleiro num lugar livre e de pedra/ouro (tributo);
// cartas valem pelos pontos e pelo efeito; favor rende quando está perto da coroa ou da maioria da rodada.
import { entre } from "../robo.js";

const REC_VALOR = { ouro: 1, pedra: 1.1, trigo: 0.8, favor: 0.9 };
const sorte = () => Math.random() * 0.9;
const valorRec = (k) => Object.entries(k || {}).reduce((s, [r, n]) => s + (REC_VALOR[r] || 0) * n, 0);

// mesmos dados do servidor que o robô precisa (pontos e custo das cartas)
const CARTAS = {
  falcoeiro: [2, { ouro: 2 }, 1.5], senescal: [3, { ouro: 3 }, 2], condestavel: [2, { ouro: 2, trigo: 1 }, 1.8], camerlengo: [5, { ouro: 4 }, 0],
  sabia: [3, { ouro: 1, trigo: 1 }, 2], tradutor: [2, { ouro: 2 }, 1.8], astrologo: [4, { ouro: 2, favor: 1 }, 0], poeta: [2, { ouro: 1, trigo: 1 }, 2],
  arcebispo: [3, { ouro: 2, favor: 1 }, 1], abade: [2, { trigo: 2 }, 1], legado: [4, { favor: 2 }, 1], capelao: [1, { ouro: 1 }, 1.6],
  teutonico: [3, { ouro: 2, trigo: 1 }, 1], arqueiros: [2, { ouro: 2 }, 1.4], mestre: [3, { ouro: 3 }, 1.4], escudeiro: [1, { trigo: 1 }, 1],
  monte: [6, { pedra: 3, ouro: 2 }, 2], pedreiro: [2, { ouro: 2 }, 2.2], pedreira: [2, { ouro: 2 }, 2], torreao: [4, { pedra: 2, ouro: 1 }, 1],
  melfi: [5, { favor: 1 }, -2.5], constituicoes: [6, { favor: 2 }, -2.5], feira: [4, { favor: 1 }, -1.5], cruzada: [5, { favor: 2 }, -2.5],
  celeiros: [5, { favor: 1 }, -3], duas: [6, { favor: 2 }, -2.5],
};
const REG = { gaeta: "lavoro", napoles: "lavoro", lucera: "capitanata", vieste: "capitanata", monte: "bari", bari: "bari", brindisi: "otranto", otranto: "otranto", melfi: "basilicata", matera: "basilicata", cosenza: "calabria", reggio: "calabria", palermo: "sicilia", catania: "sicilia", siracusa: "sicilia" };
const REC = { gaeta: "trigo", napoles: "ouro", lucera: "trigo", vieste: "pedra", monte: "pedra", bari: "ouro", brindisi: "ouro", otranto: "pedra", melfi: "favor", matera: "trigo", cosenza: "pedra", reggio: "ouro", palermo: "favor", catania: "trigo", siracusa: "pedra" };

export function coroa(est, mem, quem) {
  if (est.fase !== "jogo" || est.vez !== quem || !est.opcoes) return null;
  const o = est.opcoes, eu = est.jog[quem], outro = quem === "angelo" ? "tata" : "angelo", ele = est.jog[outro];
  const r = eu.rec, locais = est.locais;
  const restam = (est.rodadas - est.rodada) * est.vezes + (est.vezes - est.vezNaRodada) + 1; // minhas vezes até o fim (contando esta)
  const fimPerto = restam <= 3 || est.fimPedido;
  const RV = 0.5; // quanto vale 1 recurso em pontos
  // recurso que já sobra vale menos (não adianta juntar 30 pedras)
  const rv = (rec, n = 1) => { const t = r[rec] || 0; return t < 4 ? 0.6 : t < 7 ? 0.4 : t < 10 ? 0.2 : 0.05; };
  const somaRv = (k) => Object.entries(k || {}).reduce((s, [rec, n]) => s + rv(rec) * n, 0);
  const tributosFuturos = Math.max(0, (restam - 1) / 3.5);
  const cands = [];
  const add = (m, v) => cands.push({ m, v: v + sorte() });
  const kc = o.castelo.custo, custoCast = (kc.pedra || 0) + (kc.ouro || 0);

  // castelo: 3 de prestígio + maioria na região + o que vai produzir
  for (const l of o.castelo.lugares) {
    const reg = REG[l];
    let meus = 0, dele = 0;
    for (const [id, s] of Object.entries(locais)) if (REG[id] === reg && s.dono) (s.dono === quem ? meus++ : dele++);
    const swing = meus + 1 > dele && meus <= dele ? (meus === dele ? 2 : 1) : meus + 1 === dele ? 1 : 0;
    const v = 3 + swing + tributosFuturos * RV * (REC[l] === "favor" ? 1.2 : 1) - somaRv(kc) + 1.2;
    add({ t: "castelo", local: l }, v);
  }
  // cavaleiro num lugar livre (prepara castelo)
  const livresComCav = o.castelo.comCav.length;
  for (const l of o.pecas.cav.lugares) {
    if (locais[l].dono) continue;
    if (eu.castelos - livresComCav <= 0 || restam <= 1) continue;
    const v = (livresComCav ? 0.8 : 3) + (locais[l].cav.length ? -0.6 : 0) + (est.fimPedido ? -3 : 0) - (o.pecas.cav.custo.trigo ? RV : 0);
    add({ t: "peca", tipo: "cav", local: l }, v);
  }
  // nobre: +1 no tributo daquele castelo pelo resto do jogo
  for (const l of o.pecas.nobre.lugares) add({ t: "peca", tipo: "nobre", local: l }, tributosFuturos * RV * 1.1 - RV + (eu.corte.includes("celeiros") ? 1.5 : 0));
  // bispo: +1 favor e decreto de bispos
  const querBispo = eu.corte.includes("melfi");
  for (const l of o.pecas.bispo.lugares) add({ t: "peca", tipo: "bispo", local: l }, 0.6 + (querBispo ? 2.5 : 0) + (r.favor + 1 >= 12 ? 4 : 0) + eu.corte.filter((id) => id === "abade" || id === "legado").length * 0.5);
  // tributo
  {
    const k = o.tributo;
    let v = somaRv(k) * (restam <= 1 ? 0.3 : 1);
    if ((r.pedra < (kc.pedra || 0) || r.ouro < (kc.ouro || 0)) && livresComCav) v += 0.8;
    add({ t: "tributo" }, v);
  }
  // favor
  {
    const f = o.favor;
    let v = f * 0.45 + (r.favor + f >= 12 ? 5 : 0) + (r.favor + f > ele.rec.favor && r.favor <= ele.rec.favor ? 1 : 0);
    add({ t: "favor" }, v);
  }
  // cartas
  for (const c of o.corte) {
    if (!c.pode) continue;
    const id = est.mercado[c.i], dados = CARTAS[id];
    if (!dados) continue;
    const [pts, custo, efeito] = dados;
    let v = pts - somaRv(custo);
    if (efeito >= 0) v += efeito * Math.min(1, restam / 10);
    else v += decretoChance(id, est, quem, restam) * pts - pts; // decreto só vale se cumprir
    add({ t: "corte", i: c.i }, v);
  }
  add({ t: "passar" }, 0.2);
  cands.sort((a, b) => b.v - a.v);
  return { m: cands[0].m, ms: entre(1600, 3400) };
}

/** Chance (0..1) de cumprir o decreto até o fim. */
function decretoChance(id, est, quem, restam) {
  const locais = est.locais, eu = est.jog[quem];
  const meus = Object.entries(locais).filter(([, s]) => s.dono === quem).map(([l]) => l);
  const f = (tenho, preciso) => tenho >= preciso ? 1 : Math.max(0, Math.min(1, (restam / 3) / (preciso - tenho) * 0.6));
  switch (id) {
    case "melfi": return f(new Set(Object.entries(locais).filter(([, s]) => s.bispo.includes(quem)).map(([l]) => REG[l])).size, 4);
    case "constituicoes": return f(meus.length, 5);
    case "feira": return f(Math.floor(eu.rec.ouro / 2), 4);
    case "cruzada": return f(Object.values(locais).filter((s) => s.cav.includes(quem)).length, 3);
    case "celeiros": return f(meus.filter((l) => locais[l].nobre.includes(quem)).length, 3);
    case "duas": return f(new Set(meus.map((l) => REG[l])).size, 4);
  }
  return 0;
}
