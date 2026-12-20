// O Nono: o robô entra no lugar do outro jogador, recebe o mesmo estado e responde com as mesmas mensagens.
export class Robo {
  constructor(sala, quem, cerebro) { this.sala = sala; this.quem = quem; this.cerebro = cerebro; this.mem = {}; this.timer = null; this.chave = null; this.seq = 0; }
  cancelar() { if (this.timer) clearTimeout(this.timer); this.timer = null; this.chave = null; }
  vigiar(seq) {
    if (this.vigia) clearTimeout(this.vigia);
    this.vigia = setTimeout(() => { this.vigia = null; if (seq === this.seq && this.ultimo) { this.mem.travou = (this.mem.travou || 0) + 1; this.ver(this.ultimo); } }, 9000);
  }
  ver(msg) {
    if (!msg || msg.t !== "estado") { try { this.cerebro.aviso?.(msg, this.mem, this.quem); } catch {} return; }
    const seq = ++this.seq;
    this.ultimo = msg;
    Promise.resolve().then(() => this.cerebro(msg, this.mem, this.quem)).then((acao) => {
      if (seq !== this.seq) return;
      if (!acao) return this.cancelar();
      const chave = acao.chave ?? JSON.stringify(acao.m);
      if (this.timer && chave === this.chave) return;
      this.cancelar();
      this.chave = chave;
      this.timer = setTimeout(async () => {
        this.timer = null; this.chave = null;
        for (const m of [].concat(acao.m)) { try { await this.sala.jogo.mensagem(this.quem, m); } catch (e) { console.log("Nono: move failed", e); } }
        this.vigiar(this.seq);
      }, Math.max(0, acao.ms ?? 1200));
    }).catch((e) => console.log("Nono: thinking failed", e));
  }
}
export const sortear = (a) => a[Math.floor(Math.random() * a.length)];
export const entre = (a, b) => Math.round(a + Math.random() * (b - a));
export function prontoSeEspera(est, quem, fases = ["espera", "fim"]) {
  if (!fases.includes(est.fase)) return undefined;
  if (est.jogadores?.[quem]?.pronto) return null;
  return { m: { t: "pronto" }, ms: entre(700, 1500), chave: "pronto" };
}
