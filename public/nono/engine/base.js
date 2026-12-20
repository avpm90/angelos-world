// Peças comuns dos jogos (usadas por jogo.js e jogos-longos.js).

export const QUEM = ["angelo", "tata"];
export const embaralhar = (a) => {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

// Base pros jogos novos: guarda os prontos e manda o estado de cada um (cada celular vê só o que pode).
export class Base {
  constructor(sala) { this.sala = sala; this.reiniciar(); }
  jogadores(extra = () => ({})) {
    const j = {};
    for (const q of QUEM) j[q] = { on: this.sala.on(q), pronto: this.prontos.has(q), ...extra(q) };
    return j;
  }
  enviar() { for (const q of QUEM) this.sala.mandar(q, { t: "estado", ...this.estadoPara(q) }); }
  async estado() { return { t: "estado", ...this.estadoPara(QUEM[0]) }; }
  /** Os dois apertaram "pronto"? */
  pronto(quem) {
    this.prontos.add(quem);
    if (this.prontos.size < 2) { this.enviar(); return false; }
    this.prontos.clear();
    return true;
  }
  saiu() { this.prontos.clear(); }
}
export const outroDe = (q) => (q === "angelo" ? "tata" : "angelo");
