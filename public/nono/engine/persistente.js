// Base dos jogos que salvam (versão do site: o "D1" é o localStorage do navegador).
import { Base } from "./base.js";

export class Persistente extends Base {
  get persistente() { return true; }
  get chaveSave() { return "save-" + this.constructor.ID; }
  reiniciar() { this.prontos = new Set(); if (!this.dados) this.dados = this.novo(); }
  async carregar() {
    if (this.carregado) return;
    this.carregado = true;
    const salvo = await this.sala.ler(this.chaveSave);
    if (salvo && salvo.versao === this.constructor.VERSAO) this.dados = salvo;
  }
  async salvar() { await this.sala.gravar(this.chaveSave, this.dados); }
  async recomecar() { this.dados = this.novo(); await this.salvar(); }
  async feito() { await this.salvar(); this.enviar(); }
}
