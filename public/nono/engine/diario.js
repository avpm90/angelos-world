// Diário da partida (aba "Diário" no celular): tudo o que aconteceu, em ordem, com quem fez.
// Cada jogo chama anotar() dentro do seu registrar(); o texto já vem pronto ("Tata pegou…").
// Na sala contra o Nono, o SalaJogo troca "Tata"/"Angelo" por "Nono" no texto e o app troca pelo nome.

// (versão do site, em inglês: "You" é o visitante, "Tata" vira "Nono" na tela)
const MARCO = /^(Round \d+ started|Night \d+|The forest began|Mata Viva has started|End of |(Spring|Summer|Autumn|Fall|Winter) of \d)/;
const ALERTA = /EPIDEMIC|rain fell|swept away|crowned|\bwon\b|\bTie\b|convinced the world|last castle|best night/i;
const QUEM = /^(You|Your|Tata|Nono)\b/;
const MAX = 150;

/** Partida que começou antes do diário existir: aproveita o log que já tinha. */
function semear(d, menos = 0) {
  if (Array.isArray(d.diario)) return;
  d.diario = [];
  const velhos = (d.log || []).slice(0, (d.log || []).length - menos);
  for (const t of velhos) empurrar(d, t);
}

function empurrar(d, txt) {
  d.nDiario = (d.nDiario || 0) + 1;
  const m = QUEM.exec(txt);
  const q = m ? (/^(You|Your)$/.test(m[1]) ? "angelo" : "tata") : null;
  const tipo = MARCO.test(txt) ? "marco" : ALERTA.test(txt) ? "alerta" : q ? "jogada" : "info";
  d.diario.push({ n: d.nDiario, q, tipo, txt });
}

export function anotar(d, txt) {
  semear(d, 1); // o registrar já pôs este texto no log
  empurrar(d, txt);
  if (d.diario.length > MAX) d.diario.splice(0, d.diario.length - MAX);
}

/** O que vai pro celular (a TV não usa). */
export function diarioPara(d, q) {
  if (q === "tv") return undefined;
  if (!Array.isArray(d.diario) && d.log?.length) { const c = { log: d.log }; semear(c); return c.diario; }
  return d.diario || [];
}
