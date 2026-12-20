// Mesa da TV dentro do site: em vez de falar com o servidor, fala com a página de cima (play.html), que roda o jogo.
(() => {
  class MesaWS {
    constructor() {
      this.readyState = 0; window.__mesaWS = this;
      setTimeout(() => { this.readyState = 1; this.onopen && this.onopen({}); parent.postMessage({ nonoTv: 'open' }, '*'); }, 0);
    }
    send(d) { parent.postMessage({ nonoTv: 'send', d: String(d) }, '*'); }
    close() { this.readyState = 3; }
    addEventListener(t, f) { this['on' + t] = f; }
  }
  MesaWS.OPEN = 1;
  window.WebSocket = MesaWS;
  addEventListener('message', (e) => { const m = e.data; if (m && m.nonoTvMsg != null && window.__mesaWS && window.__mesaWS.onmessage) window.__mesaWS.onmessage({ data: m.nonoTvMsg }); });
})();
