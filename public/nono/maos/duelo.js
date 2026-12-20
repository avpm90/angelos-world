// Mão do Duelo das Eras no PC: painel de 620px por cima da mesa clicável (duelo-tv.html?pc=1). Aqui ficam o status, a carta escolhida
// com a conta do custo, as escolhas pendentes, as cidades (cartas iguais às da TV) e o diário. Você contra o Nono (sala solo).
(() => {
  const K = { fundo: '#0A0A0F', card: '#14141B', card2: '#1C1C25', borda: '#23232D', roxo: '#7B6CFF', roxoC: '#A99BFF', roxoF: '#2A2150', txt: '#F2F1F7', suave: '#9C9BB0', verde: '#3FD39A', rosa: '#FF7A90', ouro: '#F2C76B' };
  // Cores das cartas: as mesmas da TV e do celular.
  const TIPOS = { marrom: ['#8a5a32', '#5e3a1c'], cinza: ['#7b8494', '#4c5361'], azul: ['#2f6fd0', '#1b4590'], amarelo: ['#e0a52a', '#a9741a'], vermelho: ['#d0483b', '#8e2a22'], verde: ['#2c9a62', '#196640'], roxo: ['#7b3fa0', '#4d2066'] };
  const NOME_TIPO = { marrom: 'Raw material', cinza: 'Manufactured', azul: 'Civic', amarelo: 'Commerce', vermelho: 'Military', verde: 'Science', roxo: 'Guild' };
  const COR_EN = { marrom: 'brown', cinza: 'gray', azul: 'blue', amarelo: 'yellow', vermelho: 'red', verde: 'green', roxo: 'purple' };
  const ORDEM_TIPO = ['marrom', 'cinza', 'azul', 'amarelo', 'vermelho', 'verde', 'roxo'];
  const REC = ['M', 'P', 'B', 'V', 'R'];
  const NOME_R = { M: 'wood', P: 'stone', B: 'clay', V: 'glass', R: 'papyrus' };
  const SIMB = { roda: 'wheel', frasco: 'flask', pena: 'quill', globo: 'globe', compasso: 'compass', balanca: 'scales', sol: 'sun' };
  const ROMANO = ['', 'I', 'II', 'III'];
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- desenhos (mesmos símbolos da mesa da TV) ----------
  const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <linearGradient id="dl-gOuro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#d79a2b"/></linearGradient>
    <linearGradient id="dl-gMad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9783d"/><stop offset="1" stop-color="#7a4a22"/></linearGradient>
    <linearGradient id="dl-gPed" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#c9ced6"/><stop offset="1" stop-color="#7d8592"/></linearGradient>
    <linearGradient id="dl-gBar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e07b4f"/><stop offset="1" stop-color="#a5482a"/></linearGradient>
    <linearGradient id="dl-gVid" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a9f0ff"/><stop offset="1" stop-color="#2fa3c4"/></linearGradient>
    <linearGradient id="dl-gPap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf0cf"/><stop offset="1" stop-color="#d9c08a"/></linearGradient>
    <symbol id="dl-M" viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="10" rx="5" fill="url(#dl-gMad)"/><ellipse cx="18" cy="12" rx="3.2" ry="5" fill="#e3b27a"/><ellipse cx="18" cy="12" rx="1.6" ry="2.6" fill="none" stroke="#9b6431" stroke-width="1"/></symbol>
    <symbol id="dl-P" viewBox="0 0 24 24"><path d="M4 15 7 7l7-2 6 5-1 7-8 2z" fill="url(#dl-gPed)"/><path d="M7 7l7-2 1 6-8 4z" fill="#e2e6ec" opacity=".55"/></symbol>
    <symbol id="dl-B" viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="2" fill="url(#dl-gBar)"/><path d="M3 12h18M10 6v6M15 12v6" stroke="#7d3018" stroke-width="1.2"/></symbol>
    <symbol id="dl-V" viewBox="0 0 24 24"><path d="M12 3 20 12 12 21 4 12z" fill="url(#dl-gVid)"/><path d="M12 3 16 12 12 21 8 12z" fill="#fff" opacity=".35"/></symbol>
    <symbol id="dl-R" viewBox="0 0 24 24"><rect x="6" y="5" width="12" height="14" fill="url(#dl-gPap)"/><rect x="4" y="4" width="16" height="3" rx="1.5" fill="#a8823f"/><rect x="4" y="17" width="16" height="3" rx="1.5" fill="#a8823f"/><path d="M8 10h8M8 13h6" stroke="#a8823f" stroke-width="1"/></symbol>
    <symbol id="dl-moeda" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="url(#dl-gOuro)"/><circle cx="12" cy="12" r="7.3" fill="none" stroke="#b7801f" stroke-width="1.2"/></symbol>
    <symbol id="dl-escudo" viewBox="0 0 24 24"><path d="M12 2 20 5v6c0 5-3.5 8.6-8 11-4.5-2.4-8-6-8-11V5z" fill="#d94a3d"/><path d="M12 2v20c-4.5-2.4-8-6-8-11V5z" fill="#f06a55"/></symbol>
    <symbol id="dl-louro" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.5" fill="#2f6fd0"/><path d="M12 5.2l1.9 4.1 4.4.5-3.3 3 .9 4.4L12 15l-3.9 2.2.9-4.4-3.3-3 4.4-.5z" fill="#e6f0ff"/></symbol>
    <symbol id="dl-castelo" viewBox="0 0 24 24"><path d="M3 21V9h3v3h2V6h3v3h2V6h3v6h2V9h3v12z" fill="currentColor"/><rect x="10" y="15" width="4" height="6" rx="2" fill="#0007"/></symbol>
    <symbol id="dl-guilda" viewBox="0 0 24 24"><path d="M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#9b5cc4"/></symbol>
    <symbol id="dl-sc-roda" viewBox="0 0 24 24"><circle cx="12" cy="12" r="7" fill="none" stroke="#fff" stroke-width="2"/><path d="M12 5v14M5 12h14M7 7l10 10M17 7 7 17" stroke="#fff" stroke-width="1.3"/></symbol>
    <symbol id="dl-sc-frasco" viewBox="0 0 24 24"><path d="M10 4h4v5l5 9a1.5 1.5 0 0 1-1.3 2H6.3A1.5 1.5 0 0 1 5 18l5-9z" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/><path d="M7.5 15h9l1.5 3H6z" fill="#fff"/></symbol>
    <symbol id="dl-sc-pena" viewBox="0 0 24 24"><path d="M19 4C11 5 7 10 6 18l2 1c2-6 6-9 11-10-3-1-5 0-7 1 2-3 5-5 7-6z" fill="#fff"/></symbol>
    <symbol id="dl-sc-globo" viewBox="0 0 24 24"><circle cx="12" cy="12" r="7.5" fill="none" stroke="#fff" stroke-width="1.8"/><ellipse cx="12" cy="12" rx="3.2" ry="7.5" fill="none" stroke="#fff" stroke-width="1.3"/><path d="M4.5 12h15" stroke="#fff" stroke-width="1.3"/></symbol>
    <symbol id="dl-sc-compasso" viewBox="0 0 24 24"><circle cx="12" cy="5" r="2" fill="#fff"/><path d="M12 6 6 20M12 6l6 14M8 15h8" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></symbol>
    <symbol id="dl-sc-balanca" viewBox="0 0 24 24"><path d="M12 4v16M8 20h8M5 8h14" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/><path d="M5 8 3 13h4zM19 8l-2 5h4z" fill="#fff"/></symbol>
    <symbol id="dl-sc-sol" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4" fill="#fff"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></symbol>
    <symbol id="dl-fechar" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></symbol>
    <symbol id="dl-ok" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></symbol>
  </defs></svg>`;

  const CSS = `<style>
    .dl,.dl *{box-sizing:border-box}
    .dl{font-family:'Plus Jakarta Sans',system-ui,sans-serif;color:${K.txt};-webkit-font-smoothing:antialiased}
    .dl button{font:inherit}
    .dl-ic{display:inline-block;vertical-align:middle;flex:none}
    .dl-mn{position:relative;display:inline-grid;place-items:center;vertical-align:middle;flex:none}
    .dl-mn .dl-ic{position:absolute;inset:0;width:100%;height:100%}
    .dl-mn b{position:relative;font-weight:800;color:#5a3a06;line-height:1}
    .dl-mn.pt b{color:#fff}
    .dl-sci{display:inline-grid;place-items:center;border-radius:50%;background:radial-gradient(circle at 35% 30%,#4fd08f,#1d7a4b);box-shadow:inset 0 0 0 1.5px #ffffff40;flex:none}
    .dl-cst{display:inline-grid;place-items:center;border-radius:50%;background:#2a1d0f;box-shadow:0 0 0 1px #c9a865;flex:none}
    .dl-carta{position:absolute;display:block;border:0;padding:0;margin:0;border-radius:9px;overflow:hidden;text-align:left;color:#3b2a14;cursor:pointer;
      background:linear-gradient(160deg,#fbf3e1 0%,#efe0c0 55%,#e2cc9f 100%);box-shadow:0 0 0 2px #b8862f,0 0 0 4px #5a3510,0 10px 18px #000a;transition:transform .18s,box-shadow .18s,filter .18s}
    .dl-carta.solta{position:relative;flex:none}
    .dl-carta .fx{position:absolute;left:0;right:0;top:0;height:27%;display:flex;align-items:center;justify-content:center;gap:2px;flex-wrap:wrap;align-content:center;
      background:linear-gradient(180deg,var(--tc),var(--tc2));box-shadow:inset 0 -2px 0 #0003,inset 0 1px 0 #fff3;color:#fff;font-weight:800;padding:0 3px;overflow:hidden;line-height:1}
    .dl-carta .cu{position:absolute;left:4px;top:30%;display:flex;flex-direction:column;flex-wrap:wrap;gap:2px;max-height:48%;align-content:flex-start}
    .dl-carta .ar{position:absolute;left:0;right:0;top:27%;bottom:20%;display:grid;place-items:center;background:radial-gradient(circle at 50% 55%,color-mix(in srgb,var(--tc) 24%,transparent),transparent 65%)}
    .dl-carta .ar svg{width:46%;height:56%;opacity:.9;filter:drop-shadow(0 3px 4px #0004)}
    .dl-carta .nm{position:absolute;left:2px;right:2px;bottom:0;height:20%;display:grid;place-items:center;font-family:Cinzel,Georgia,serif;font-weight:700;letter-spacing:.2px;color:#3b2a14;text-align:center;line-height:1.05;border-top:1px solid #c9a86566;overflow:hidden;padding:0 2px}
    .dl-carta.livre{box-shadow:0 0 0 2px #fff3c4,0 0 0 4px #b8862f,0 0 26px #fff1b0,0 12px 22px #000a}
    .dl-carta.livre:hover{transform:translateY(-4px)}
    .dl-carta.mini{cursor:default}
    .dl-carta.mini:hover{transform:translateY(-3px)}
    .dl-carta.sel{transform:translateY(-10px);filter:none;box-shadow:0 0 0 3px ${K.roxoC},0 0 0 6px #7B6CFF66,0 0 30px ${K.roxo},0 14px 24px #000a}
        .dl-b{height:46px;padding:0 20px;border-radius:23px;border:0;background:${K.roxo};color:#fff;font-size:15px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:10px;transition:filter .15s,transform .15s}
    .dl-b:hover:not(:disabled){filter:brightness(1.1)}
    .dl-b:active:not(:disabled){transform:scale(.98)}
    .dl-b.sec{background:${K.card2};border:1px solid ${K.borda};color:${K.txt}}
    .dl-b.ouro{background:linear-gradient(180deg,#f6d57c,#d9a441);color:#3b2612}
    .dl-b:disabled{opacity:.42;cursor:default}
    .dl-b.larga{width:100%;justify-content:space-between}
    .dl-tab{flex:1;height:40px;border-radius:20px;border:0;background:transparent;color:${K.suave};font-size:13px;font-weight:700;cursor:pointer;white-space:nowrap}
    .dl-tab.on{background:${K.roxoF};color:${K.txt}}
    .dl-tab:hover:not(.on){color:${K.txt}}
    .dl-rot{font-size:11px;font-weight:800;letter-spacing:.09em;color:${K.suave};text-transform:uppercase;margin:16px 0 8px}
    .dl-cx{background:${K.card};border:1px solid ${K.borda};border-radius:20px}
    .dl-sup{background:${K.card2};border-radius:14px}
    .dl-scroll{overflow-y:auto;scrollbar-width:thin;scrollbar-color:#2c2c38 transparent}
    .dl-op{all:unset;box-sizing:border-box;cursor:pointer;transition:transform .15s,box-shadow .15s}
    .dl-op:hover{transform:translateY(-3px)}
    .dl-op:focus-visible,.dl-carta:focus-visible,.dl-b:focus-visible,.dl-tab:focus-visible{outline:2px solid ${K.roxoC};outline-offset:3px}
    @keyframes dl-pulso{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.35;transform:scale(.8)}}
    .dl-dot{display:inline-block;width:9px;height:9px;border-radius:50%;animation:dl-pulso 1.4s ease-in-out infinite;flex:none}
    .dl-clamp{display:-webkit-box;-webkit-box-orient:vertical;overflow:hidden}
  </style>`;

  const ic = (id, s = 18) => `<svg class="dl-ic" width="${s}" height="${s}" aria-hidden="true"><use href="#dl-${id}"/></svg>`;
  const moeda = (n, s = 20) => `<span class="dl-mn" style="width:${s}px;height:${s}px;font-size:${Math.round(s * 0.55)}px">${ic('moeda', s)}<b>${n}</b></span>`;
  const pontos = (n, s = 20) => `<span class="dl-mn pt" style="width:${s}px;height:${s}px;font-size:${Math.round(s * 0.55)}px">${ic('louro', s)}<b>${n}</b></span>`;
  const ciencia = (id, s = 22) => `<span class="dl-sci" style="width:${s}px;height:${s}px">${ic('sc-' + id, Math.round(s * 0.72))}</span>`;
  const recurso = (r, s = 18) => `<span class="dl-cst" style="width:${s}px;height:${s}px">${ic(r, Math.round(s * 0.78))}</span>`;

  // ---------- textos (iguais aos do celular) ----------
  function textoCarta(ef) {
    const p = [];
    if (ef.prod) for (const [r, n] of Object.entries(ef.prod)) p.push(`Produces ${n} ${NOME_R[r]}`);
    if (ef.escolha) p.push('Produces 1 at a time: ' + ef.escolha.map((r) => NOME_R[r]).join(' or '));
    if (ef.esc) p.push(`${ef.esc} shield${ef.esc > 1 ? 's' : ''} in the war`);
    if (ef.ciencia) p.push(`Science symbol: ${SIMB[ef.ciencia]}`);
    if (ef.moedas) p.push(`Gain ${ef.moedas} coins`);
    if (ef.barato) p.push('Buy ' + ef.barato.map((r) => NOME_R[r]).join(' and ') + ' for 1 coin');
    if (ef.moedasPor) p.push(`${ef.moedasPor.n} coin${ef.moedasPor.n > 1 ? 's' : ''} per ${{ cinza: 'gray card', marrom: 'brown card', amarelo: 'yellow card', maravilha: 'wonder' }[ef.moedasPor.tipo]} you own`);
    if (ef.pts) p.push(`${ef.pts} point${ef.pts > 1 ? 's' : ''}`);
    if (ef.guilda) p.push({
      maravilha: 'At the end: 2 points per wonder in the city that has the most',
      amarelo: 'Coins now and 1 point at the end per yellow card in the city that has the most',
      materia: 'Coins now and 1 point at the end per brown and gray card in the city that has the most',
      azul: 'At the end: 1 point per blue card in the city that has the most',
      vermelho: 'At the end: 1 point per red card in the city that has the most',
      verde: 'At the end: 1 point per green card in the city that has the most',
    }[ef.guilda] || 'At the end: 1 point per 3 coins in the richest city');
    return p.join('. ') + '.';
  }
  function textoMaravilha(ef) {
    const p = [];
    if (ef.deNovo) p.push('Extra turn');
    if (ef.pts) p.push(`${ef.pts} points`);
    if (ef.esc) p.push(`${ef.esc} shield${ef.esc > 1 ? 's' : ''}`);
    if (ef.moedas) p.push(`+${ef.moedas} coins`);
    if (ef.outroPerde) p.push(`the other side loses ${ef.outroPerde} coins`);
    if (ef.escolha) p.push('produces 1 at a time: ' + ef.escolha.map((r) => NOME_R[r]).join('/'));
    if (ef.destroi) p.push(`destroys 1 ${COR_EN[ef.destroi]} card of the other side`);
    if (ef.descarte) p.push('builds 1 card from the discard pile for free');
    if (ef.fichasFora) p.push('pick 1 of 3 extra progress tokens');
    const t = p.join(' · ');
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  // Ícones do efeito (faixa de cima da carta), como na TV.
  function efeito(ef, s) {
    const p = [], f = Math.max(9, Math.round(s * 0.62));
    if (ef.prod) for (const [r, n] of Object.entries(ef.prod)) for (let k = 0; k < n; k++) p.push(ic(r, s));
    if (ef.escolha) p.push(ef.escolha.map((r) => ic(r, Math.round(s * 0.8))).join(`<b style="opacity:.7;font-size:${f}px">/</b>`));
    if (ef.esc) for (let k = 0; k < ef.esc; k++) p.push(ic('escudo', s));
    if (ef.ciencia) p.push(ciencia(ef.ciencia, s + 2));
    if (ef.pts) p.push(pontos(ef.pts, s));
    if (ef.moedas) p.push(moeda(ef.moedas, s));
    if (ef.barato) p.push(ef.barato.map((r) => ic(r, Math.round(s * 0.8))).join('') + moeda(1, Math.round(s * 0.8)));
    if (ef.moedasPor) p.push(moeda(ef.moedasPor.n, Math.round(s * 0.8)) + `<span style="font-size:${f}px">/${{ cinza: 'gray', marrom: 'brown', amarelo: 'yellow', maravilha: 'wonder' }[ef.moedasPor.tipo]}</span>`);
    if (ef.guilda) p.push(ic('guilda', s) + `<span style="font-size:${f}px">${{ maravilha: 'wonders', amarelo: 'yellow', materia: 'materials', azul: 'blue', vermelho: 'red', verde: 'green', moedas: 'coins' }[ef.guilda]}</span>`);
    return p.join('');
  }
  function efeitoMaravilha(ef, s = 20) {
    const p = [];
    if (ef.pts) p.push(pontos(ef.pts, s));
    if (ef.esc) for (let k = 0; k < ef.esc; k++) p.push(ic('escudo', s));
    if (ef.moedas) p.push(moeda(ef.moedas, s));
    if (ef.escolha) p.push(ef.escolha.map((r) => recurso(r, s)).join(''));
    return p.join('');
  }
  function custoIcones(cu, s, coluna) {
    const p = [];
    if (cu.$) p.push(moeda(cu.$, s + 1));
    for (const r of REC) for (let k = 0; k < (cu[r] || 0); k++) p.push(recurso(r, s));
    if (!p.length && !coluna) return `<span style="font-size:13px;font-weight:700;color:${K.verde}">free</span>`;
    return p.join('');
  }

  // ---------- estado local ----------
  let e = null, sel = null, aba = 'eu', verMesa = false, faseAnt = null, aviso = null, avisoTimer = null, ultimoMandar = null, el0 = null, ctxAtual = null, pendAberta = false;
  const eu = () => (e?.robo === 'angelo' ? 'tata' : 'angelo');
  const nono = () => (eu() === 'angelo' ? 'tata' : 'angelo');
  const nome = (q) => (q === eu() ? 'You' : 'Nono');
  const cat = () => e.catalogo;
  const carta = (id) => cat().cartas[id];
  const marav = (id) => cat().maravilhas[id];
  const ficha = (id) => cat().fichas[id];
  // Os textos do servidor já dizem "You" / "Nono"; só garante "Nono" no lugar de "Tata".
  function troca(s) {
    return String(s ?? '').replace(/\bTata\b/g, 'Nono');
  }

  // ---------- carta do jogo ----------
  function cartaHtml(id, w, h, { cls = '', estilo = '', i = null, rotulo = '' } = {}) {
    const k = carta(id); if (!k) return '';
    const [c1, c2] = TIPOS[k.tipo] || TIPOS.cinza;
    // Mesmas proporções da carta da TV (124px: ícones 22, custo 15, nome 10,5).
    const s = Math.max(11, Math.round(w * 0.177)), cs = Math.max(11, Math.round(w * 0.15)), fn = Math.max(8, Math.round(w * 0.085 * 10) / 10);
    const arte = k.ef.ciencia ? `<svg viewBox="0 0 24 24"><use href="#dl-sc-${k.ef.ciencia}"/></svg>`
      : `<svg viewBox="0 0 24 24"><use href="#dl-${({ marrom: Object.keys(k.ef.prod || { M: 1 })[0], cinza: Object.keys(k.ef.prod || { V: 1 })[0], azul: 'louro', amarelo: 'moeda', vermelho: 'escudo', roxo: 'guilda' })[k.tipo] || 'louro'}"/></svg>`;
    const arteFundo = k.ef.ciencia ? `<span class="dl-sci" style="width:46%;aspect-ratio:1;height:auto">${arte}</span>` : arte;
    return `<button class="dl-carta ${cls}" ${i != null ? `data-i="${i}"` : ''} ${rotulo ? `aria-label="${esc(rotulo)}" title="${esc(rotulo)}"` : ''} style="width:${w}px;height:${h}px;--tc:${c1};--tc2:${c2};${estilo}">
      <span class="fx" style="font-size:${Math.round(s * 0.6)}px">${efeito(k.ef, s)}</span>
      <span class="cu">${custoIcones(k.custo, cs, true)}</span>
      <span class="ar">${arteFundo}</span>
      <span class="nm" style="font-size:${fn}px">${esc(k.nome)}</span></button>`;
  }

  // ---------- telas ----------
  function desenhar() {
    const el = el0, mandar = ultimoMandar;
    if (!el) return;
    if (!e) { el.innerHTML = `<div class="dl" style="padding:40px;color:${K.suave}">${CSS}Joining the game…</div>`; return; }
    // Guarda a rolagem do painel pra não pular a cada estado novo.
    const rol = {}; el.querySelectorAll('[data-rol]').forEach((x) => (rol[x.dataset.rol] = x.scrollTop));
    const rolEl = el.scrollTop;
    let html;
    if (e.fase === 'inicio') html = telaInicio();
    else if (e.fase === 'maravilhas') html = telaDraft();
    else if (e.fase === 'fim' && !verMesa) html = telaFim();
    else html = telaJogo();
    el.innerHTML = `<div class="dl" style="position:relative;min-height:100%">${SPRITE}${CSS}${html}</div>`;
    el.scrollTop = rolEl;
    el.querySelectorAll('[data-rol]').forEach((x) => { if (rol[x.dataset.rol] != null) x.scrollTop = rol[x.dataset.rol]; });
    ligar(el, mandar);
  }

  function placarPartidas() {
    const p = e.partidas || {};
    return `<span style="font-size:14px;color:${K.suave}">Games · you <b style="color:${K.txt}">${p[eu()] ?? 0}</b> × <b style="color:${K.txt}">${p[nono()] ?? 0}</b> Nono</span>`;
  }

  function telaInicio() {
    const itens = [
      ['On the table', 'In each age, 20 cards sit in a pyramid. You can only take the free ones, with nothing on top.'],
      ['On your turn', 'Click a glowing card on the table and choose: build it, sell it for coins or raise a wonder.'],
      ['Three ways to win', "Push the war all the way to Nono's capital, collect 6 different science symbols, or have the most points at the end of Age III."],
      ['Against Nono', 'Nono plays on the other side and explains every move in the diary, right here in this panel.'],
    ];
    return `<div class="dl-scroll" style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;padding:32px">
      <div style="text-align:center">
        <div style="font-size:12px;font-weight:800;letter-spacing:.14em;color:${K.ouro}">THREE AGES · TWO CIVILIZATIONS</div>
        <h1 style="margin:8px 0 0;font-size:38px;font-weight:800;letter-spacing:-.01em">Duelo das Eras</h1></div>
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;max-width:820px;width:100%">
        ${itens.map(([t, d]) => `<div class="dl-cx" style="padding:18px 20px"><b style="font-size:15px">${t}</b><p style="margin:6px 0 0;font-size:14px;line-height:1.5;color:${K.suave}">${d}</p></div>`).join('')}
      </div>
      ${placarPartidas()}
      <button class="dl-b" data-acao="comecar" style="min-width:220px;height:50px;border-radius:25px;font-size:16px">Start</button></div>`;
  }

  function cartaoMaravilha(id, { botao = false, pequeno = false } = {}) {
    const w = marav(id);
    const tag = botao ? `button class="dl-op" data-maravilha="${id}" aria-label="Take ${esc(w.nome)}"` : 'div';
    return `<${tag} style="display:flex;flex-direction:column;border-radius:18px;overflow:hidden;background:linear-gradient(160deg,#fbf3e1,#efe0c0 55%,#e2cc9f);color:#3b2612;box-shadow:0 0 0 1px #b8862f99,0 10px 24px #0008;${pequeno ? '' : 'min-height:210px'}">
      <div style="background:linear-gradient(180deg,#f6d57c,#c8902f);padding:${pequeno ? '10px 14px' : '14px 16px'};display:flex;align-items:center;gap:8px">
        <b style="font-size:${pequeno ? 15 : 18}px;font-weight:800;flex:1">${esc(w.nome)}</b>${efeitoMaravilha(w.ef, pequeno ? 18 : 22)}</div>
      <div style="padding:${pequeno ? '10px 14px' : '14px 16px'};display:flex;flex-direction:column;gap:12px;flex:1">
        <span style="font-size:${pequeno ? 13 : 14}px;line-height:1.45;color:#5b4126;flex:1">${esc(textoMaravilha(w.ef))}</span>
        <span style="display:flex;align-items:center;gap:4px;flex-wrap:wrap"><span style="font-size:11px;font-weight:800;letter-spacing:.08em;color:#8a5f2c;margin-right:4px">COST</span>${custoIcones(w.custo, pequeno ? 20 : 24)}</span>
      </div></${botao ? 'button' : 'div'}>`;
  }

  function telaDraft() {
    const d = e.draft || { opcoes: [], escolhe: null, grupo: 0 };
    const minha = d.escolhe === eu();
    const lista = (q) => (e.cidades[q].maravilhas || []).map((m) => `<span class="dl-sup" style="padding:8px 12px;font-size:13px;font-weight:700">${esc(marav(m.id).nome)}</span>`).join('') || `<span style="font-size:13px;color:${K.suave}">none yet</span>`;
    return `<div class="dl-scroll" data-rol="draft" style="height:100%;padding:24px 28px;display:flex;flex-direction:column;gap:18px">
      <div style="display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap">
        <div><div style="font-size:12px;font-weight:800;letter-spacing:.12em;color:${K.ouro}">WONDER PICK · ROUND ${(d.grupo ?? 0) + 1} OF 2</div>
          <h2 style="margin:6px 0 0;font-size:26px;font-weight:800">${minha ? 'Your turn: click a wonder to take it' : 'Nono is choosing…'}</h2></div>
        ${statusPilula(minha)}</div>
      ${avisoHtml()}
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;${minha ? '' : 'opacity:.6;pointer-events:none'}">
        ${d.opcoes.map((id) => cartaoMaravilha(id, { botao: minha })).join('')}</div>
      <p style="margin:0;font-size:13px;color:${K.suave}">Each side gets 4 wonders. The last one in each round goes to whoever did not pick last.</p>
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px">
        ${[eu(), nono()].map((q) => `<div class="dl-cx" style="padding:16px 18px"><div class="dl-rot" style="margin-top:0">${q === eu() ? 'Yours' : "Nono's"}</div><div style="display:flex;flex-wrap:wrap;gap:8px">${lista(q)}</div></div>`).join('')}</div>
    </div>`;
  }

  function statusPilula(minha) {
    return minha
      ? `<span style="display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 16px;border-radius:18px;background:${K.roxoF};border:1px solid ${K.roxo};font-size:13px;font-weight:700"><span class="dl-dot" style="background:${K.roxoC}"></span>Your turn</span>`
      : `<span style="display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 16px;border-radius:18px;background:${K.card};border:1px solid ${K.borda};font-size:13px;font-weight:700;color:${K.suave}"><span class="dl-dot" style="background:${K.rosa}"></span>Nono's turn</span>`;
  }
  function avisoHtml() {
    if (!aviso) return '';
    return `<div role="alert" style="background:#3A1426;border:1px solid ${K.rosa};color:${K.rosa};border-radius:14px;padding:10px 14px;font-size:14px;font-weight:700">${esc(aviso)}</div>`;
  }

  const COMO = { guerra: 'By war: the army reached the capital.', ciencia: 'By science: 6 different symbols.', pontos: 'On points, at the end of Age III.' };
  const CATS = [['azul', 'Blue'], ['verde', 'Green'], ['amarelo', 'Yellow'], ['roxo', 'Guilds'], ['maravilhas', 'Wonders'], ['fichas', 'Tokens'], ['moedas', 'Coins'], ['guerra', 'War']];
  function tituloFim() {
    const v = e.resultado?.vencedor;
    return !v ? "It's a tie!" : v === eu() ? 'You won!' : 'Nono won!';
  }
  function telaFim() {
    const r = e.resultado || {}, v = r.vencedor;
    const cor = !v ? K.ouro : v === eu() ? K.verde : K.rosa;
    const pts = r.pontos || { [eu()]: e.cidades[eu()].pontos, [nono()]: e.cidades[nono()].pontos };
    return `<div class="dl-scroll" data-rol="fim" style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:28px;text-align:center">
      <div><h1 style="margin:0;font-size:38px;font-weight:800;color:${cor}">${tituloFim()}</h1>
        <p style="margin:6px 0 0;color:${K.suave};font-size:15px">${COMO[r.como] || ''}</p></div>
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,280px));gap:16px;text-align:left;width:100%;justify-content:center">
        ${[eu(), nono()].map((q) => { const p = pts[q] || {}; const ganhou = q === v; return `<div class="dl-cx" style="padding:18px 20px;${ganhou ? `border-color:${cor}` : ''}">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px"><b style="font-size:17px">${nome(q)}</b>${ganhou ? `<span style="color:${cor}">${ic('ok', 22)}</span>` : ''}</div>
          ${CATS.map(([k, n]) => `<div style="display:flex;justify-content:space-between;font-size:14px;padding:3px 0;color:${p[k] ? K.txt : K.suave}"><span>${n}</span><b>${p[k] ?? 0}</b></div>`).join('')}
          <div style="height:1px;background:${K.borda};margin:8px 0"></div>
          <div style="display:flex;justify-content:space-between;font-size:17px;font-weight:800"><span>Total</span><span>${p.total ?? 0}</span></div></div>`; }).join('')}</div>
      ${placarPartidas()}
      <div style="display:flex;gap:12px;flex-wrap:wrap;justify-content:center">
        <button class="dl-b sec" data-acao="verMesa">See the final table</button>
        <button class="dl-b" data-acao="nova" style="min-width:200px">Play again</button></div></div>`;
  }

  // ---------- partida (painel de 620px: a mesa clicável fica com a pirâmide, a guerra e as fichas) ----------
  function guerraTxt() {
    const pos = eu() === 'angelo' ? e.guerra : -e.guerra; // > 0: você na frente
    return pos > 0 ? `war: you lead by ${pos}` : pos < 0 ? `war: Nono leads by ${-pos}` : 'war tied';
  }
  function placarTopo(q) {
    const c = e.cidades[q], vez = vezDe() === q && e.fase === 'jogo';
    return `<div style="display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:14px;min-width:0;background:${vez ? (q === eu() ? K.roxoF : '#2A1420') : K.card2};border:1px solid ${vez ? (q === eu() ? K.roxo : K.rosa) : 'transparent'}">
      <span style="font-size:13px;font-weight:800;flex:1;min-width:0">${nome(q)}</span>
      <span style="display:inline-flex;align-items:center;gap:5px;font-weight:800;font-size:15px" title="Coins">${moeda('', 20)}${c.moedas}</span>
      <span style="display:inline-flex;align-items:center;gap:5px;font-weight:800;font-size:15px" title="Points">${pontos('', 20)}${c.pontos?.total ?? 0}</span>
      <span style="display:inline-flex;align-items:center;gap:5px;font-weight:800;font-size:15px" title="Different science symbols">${ciencia('roda', 20)}${(c.simbolos || []).length}</span></div>`;
  }
  const vezDe = () => (e.pendente ? e.pendente.quem : e.vez);
  const minhaVez = () => e.fase === 'jogo' && !e.pendente && e.vez === eu();

  function ultimaDoNono() {
    const d = (e.diario || []);
    for (let k = d.length - 1; k >= 0; k--) if (d[k].q === nono() && ['construir', 'vender', 'maravilha', 'destruir', 'descarte', 'ficha'].includes(d[k].tipo)) return d[k];
    return null;
  }

  function statusHtml() {
    const final = e.fase === 'fim';
    const pend = e.pendente;
    let titulo, sub = '', cor = K.borda, fundo = K.card, ponto = '';
    if (final) { titulo = tituloFim(); sub = COMO[e.resultado?.como] || ''; cor = !e.resultado?.vencedor ? K.ouro : e.resultado.vencedor === eu() ? K.verde : K.rosa; }
    else if (pend && pend.quem === eu()) { titulo = 'Choice pending'; sub = pend.tipo === 'ficha' ? 'Click a token on the table or just below.' : 'Choose just below.'; cor = K.roxo; fundo = K.roxoF; ponto = K.roxoC; }
    else if (pend) { titulo = 'Nono is choosing…'; sub = pend.tipo === 'ficha' || pend.tipo === 'fichaFora' ? 'A progress token.' : pend.tipo === 'destruir' ? 'Which of your cards goes away.' : 'A card from the discard pile.'; ponto = K.rosa; }
    else if (minhaVez()) { titulo = 'Your turn'; sub = sel != null ? 'Choose what to do with the card.' : 'Click a glowing card on the table.'; cor = K.roxo; fundo = K.roxoF; ponto = K.roxoC; }
    else { titulo = "Nono's turn…"; sub = 'Thinking about the move.'; ponto = K.rosa; }
    const u = final ? null : ultimaDoNono();
    return `<div style="background:${fundo};border:1px solid ${cor};border-radius:18px;padding:12px 16px;display:flex;flex-direction:column;gap:4px">
      <div style="display:flex;align-items:baseline;gap:9px;flex-wrap:wrap">${ponto ? `<span class="dl-dot" style="background:${ponto};align-self:center"></span>` : ''}<b style="font-size:17px;${final ? `color:${cor}` : ''}">${titulo}</b><span style="font-size:13px;color:${K.suave}">${sub}</span></div>
      ${u ? `<div style="margin-top:4px;padding-top:7px;border-top:1px solid #ffffff12;font-size:13px;line-height:1.45">
          <span style="font-size:11px;font-weight:800;letter-spacing:.08em;color:${K.rosa}">NONO'S LAST MOVE</span> <b>${esc(troca(u.txt))}</b>
          ${u.motivo ? `<span class="dl-clamp" style="-webkit-line-clamp:3;color:${K.suave};font-style:italic;margin-top:2px" title="${esc(troca(u.motivo))}">${esc(troca(u.motivo))}</span>` : ''}</div>` : ''}
      ${final ? `<button class="dl-b" data-acao="placar" style="margin-top:6px">See the final score</button>` : ''}
    </div>`;
  }

  function telaJogo() {
    const abas = [['eu', 'Your city'], ['nono', "Nono's city"], ['diario', 'Diary']];
    const pend = e.fase === 'jogo' && e.pendente && e.pendente.quem === eu();
    const m = sel != null ? e.mesa?.[sel] : null;
    return `<div style="max-width:760px;margin:0 auto;padding:18px 20px 22px;display:flex;flex-direction:column;gap:12px">
      <div><div style="font-size:21px;font-weight:800;letter-spacing:.01em">Age ${ROMANO[e.era] || ''}</div>
        <div style="font-size:12px;color:${K.suave};font-weight:600">${e.restam} of 20 cards on the table · ${guerraTxt()}</div></div>
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px">${placarTopo(eu())}${placarTopo(nono())}</div>
      ${statusHtml()}
      ${avisoHtml()}
      ${pend ? escolhaPendente() : ''}
      ${m && m.id != null && !m.tirada ? `<div class="dl-cx" style="padding:16px 18px;border-color:${K.roxo}">${painelJogada()}</div>` : ''}
      <div class="dl-cx" style="overflow:hidden">
        <div role="tablist" style="display:flex;gap:4px;padding:6px;border-bottom:1px solid ${K.borda}">
          ${abas.map(([k, t]) => `<button role="tab" aria-selected="${aba === k}" class="dl-tab ${aba === k ? 'on' : ''}" data-aba="${k}">${t}</button>`).join('')}</div>
        <div style="padding:14px 16px 18px">${aba === 'eu' ? cidade(eu()) : aba === 'nono' ? cidade(nono()) : diario()}</div>
      </div>
    </div>`;
  }

  // A carta escolhida na mesa: o que ela faz, a conta do custo e construir / vender / erguer maravilha.
  function painelJogada() {
    const m = e.mesa[sel];
    const k = carta(m.id), eu_ = e.cidades[eu()], moedas = eu_.moedas;
    const preco = eu_.precos?.[String(m.i)];
    const pr = eu_.precoRecurso || {};
    const vez = minhaVez() && m.livre;
    let conta = '';
    if (!preco) conta = `<span style="font-size:14px;color:${K.suave}">No price right now.</span>`;
    else if (preco.corrente) conta = `<b style="font-size:15px;color:${K.verde}">Free: you have the chain card.</b>`;
    else {
      const linhas = [];
      if (preco.moedas) linhas.push(['Coin cost', preco.moedas, null]);
      for (const r of REC) { const n = preco.falta?.[r] || 0; if (n) linhas.push([`Buy ${n} ${NOME_R[r]} (${pr[r]} each)`, n * pr[r], r]); }
      conta = linhas.length
        ? linhas.map(([t, v, r]) => `<div style="display:flex;align-items:center;gap:8px;padding:4px 0;font-size:14px">${r ? recurso(r, 22) : ''}<span style="flex:1">${t}</span>${moeda(v, 22)}</div>`).join('')
          + (preco.total ? `<div style="height:1px;background:${K.borda};margin:6px 0"></div><div style="display:flex;align-items:center;font-size:15px;font-weight:800"><span style="flex:1">Total</span>${moeda(preco.total, 24)}</div>` : '')
        : `<b style="font-size:15px;color:${K.verde}">You already produce everything it needs.</b>`;
    }
    const total = preco ? preco.total : 99;
    const dispo = (eu_.maravilhas || []).filter((x) => !x.feita && !x.fora);
    const pms = eu_.precosMaravilhas || {};
    const acoes = !vez ? '' : `<div style="display:flex;flex-direction:column;gap:8px;margin-top:14px">
        <button class="dl-b larga" data-jogar="construir" ${total <= moedas ? '' : 'disabled'}><span>Build</span><span style="display:inline-flex;align-items:center;gap:6px;font-size:13px">${total === 0 ? 'free' : `${moeda(total, 22)}${total <= moedas ? `${moedas - total} left` : `<span style="color:#FFD0D8">${total - moedas} short</span>`}`}</span></button>
        <button class="dl-b sec larga" data-jogar="vender"><span>Sell</span><span style="display:inline-flex;align-items:center;gap:6px;font-size:13px;color:${K.suave}">+ ${moeda(eu_.venda, 22)}</span></button>
        ${dispo.length ? `<div class="dl-rot" style="margin:8px 0 0">Or raise a wonder</div>` + dispo.map((x) => {
          const p = pms[x.id]?.total ?? 99, w = marav(x.id);
          return `<button class="dl-b ouro larga" data-jogar="maravilha" data-w="${x.id}" ${p <= moedas ? '' : 'disabled'} title="${esc(textoMaravilha(w.ef))}" style="height:auto;min-height:50px;padding:8px 18px;text-align:left;gap:12px">
            <span style="display:flex;flex-direction:column;gap:2px;min-width:0"><span>${esc(w.nome)}</span><span style="font-size:12px;font-weight:600;opacity:.8">${esc(textoMaravilha(w.ef))}</span></span>
            <span style="display:inline-flex;align-items:center;gap:6px;font-size:13px;flex:none">${p === 0 ? 'free' : moeda(p, 22)}${p > moedas && p < 99 ? `<span style="color:#9e2f1f">${p - moedas} short</span>` : ''}</span></button>`;
        }).join('') : ''}
      </div>`;
    return `<div style="display:flex;gap:16px;align-items:flex-start">
        ${cartaHtml(m.id, 100, 139, { cls: 'solta mini' })}
        <div style="flex:1;min-width:0">
          <div style="display:flex;align-items:flex-start;gap:8px"><b style="font-size:19px;line-height:1.2;flex:1">${esc(k.nome)}</b>
            <button data-acao="fecharCarta" aria-label="Close card" title="Close" style="width:40px;height:40px;flex:none;border-radius:20px;border:1px solid ${K.borda};background:${K.card2};color:${K.suave};cursor:pointer;display:grid;place-items:center">${ic('fechar', 16)}</button></div>
          <div style="font-size:12px;font-weight:800;color:${TIPOS[k.tipo][0]};filter:brightness(1.5);margin-top:2px">${NOME_TIPO[k.tipo]} · Age ${ROMANO[k.era]}</div>
          <p style="margin:8px 0 0;font-size:13px;line-height:1.5;color:${K.txt}">${esc(textoCarta(k.ef))}</p>
          ${k.ganha ? `<p style="margin:6px 0 0;font-size:12px;font-weight:600;color:${K.verde}">Opens a chain: linked cards come free later.</p>` : ''}
          ${k.vem ? `<p style="margin:6px 0 0;font-size:12px;font-weight:600;color:${K.roxoC}">Free for whoever owns the chain card.</p>` : ''}
        </div></div>
      ${acoes}
      <div class="dl-rot">Cost breakdown</div>
      <div class="dl-sup" style="padding:12px 14px">${conta}</div>`;
  }

  function cidade(q) {
    const c = e.cidades[q], pts = c.pontos || {}, fixo = c.produz?.fixo || {}, esc_ = c.produz?.escolhas || [], pr = c.precoRecurso || {};
    const cartas = (c.cartas || []).slice().sort((a, b) => ORDEM_TIPO.indexOf(carta(a).tipo) - ORDEM_TIPO.indexOf(carta(b).tipo));
    const avisos = [];
    if (q === eu()) {
      const sciN = (e.cidades[nono()].simbolos || []).length;
      if (sciN >= 4) avisos.push(`Nono already has ${sciN} different science symbols. With 6, Nono wins on the spot.`);
      const g = eu() === 'angelo' ? -e.guerra : e.guerra;
      if (g >= 5) avisos.push(`The war is closing in on your capital (${9 - g} spaces left).`);
    }
    return `${avisos.map((a) => `<div style="background:#3A1426;border:1px solid ${K.rosa};color:${K.rosa};border-radius:14px;padding:10px 12px;font-size:13px;font-weight:700;margin-bottom:10px">${a}</div>`).join('')}
      <div style="display:flex;align-items:center;gap:14px;font-size:14px;font-weight:700;flex-wrap:wrap">
        <span style="display:inline-flex;align-items:center;gap:6px">${moeda('', 22)}${c.moedas} coins</span>
        <span style="display:inline-flex;align-items:center;gap:6px">${pontos('', 22)}${pts.total ?? 0} points</span>
        <span style="color:${K.suave};font-weight:600">sells for ${c.venda}</span></div>
      <div class="dl-rot">Produces</div>
      <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px">${REC.map((r) => `<div class="dl-sup" title="${NOME_R[r]}" style="display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 0;${fixo[r] ? '' : 'opacity:.45'}">${ic(r, 24)}<b style="font-size:14px">${fixo[r] || 0}</b></div>`).join('')}</div>
      ${esc_.length ? `<p style="margin:6px 0 0;font-size:12px;color:${K.suave}">Plus 1 at a time of: ${esc_.map((a) => a.map((r) => NOME_R[r]).join('/')).join(' · ')}</p>` : ''}
      <p style="margin:6px 0 0;font-size:12px;color:${K.suave};line-height:1.6">${q === eu() ? 'You buy' : 'Nono buys'} from the bank: ${REC.map((r) => `${NOME_R[r]} <b style="color:${K.txt}">${pr[r]}</b>`).join(' · ')}</p>
      <div class="dl-rot">Buildings · ${cartas.length}</div>
      ${cartas.length ? `<div style="display:grid;grid-template-columns:repeat(auto-fill,78px);gap:12px 10px;padding:4px 4px 6px">${cartas.map((id) => cartaHtml(id, 78, 108, { cls: 'solta mini', rotulo: `${carta(id).nome} · ${textoCarta(carta(id).ef)}` })).join('')}</div>` : `<span style="font-size:13px;color:${K.suave}">Nothing yet.</span>`}
      <div class="dl-rot">Wonders</div>
      <div style="display:flex;flex-direction:column;gap:6px">${(c.maravilhas || []).map((mv) => {
        const w = marav(mv.id), p = c.precosMaravilhas?.[mv.id]?.total;
        return `<div style="display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:12px;${mv.feita ? 'background:linear-gradient(135deg,#f6d57c,#d9a441);color:#3b2612' : `background:${K.card2}`};${mv.fora ? 'opacity:.45' : ''}">
          <div style="flex:1;min-width:0"><b style="font-size:14px">${esc(w.nome)}</b><div style="font-size:12px;line-height:1.4;${mv.feita ? 'color:#5b4126' : `color:${K.suave}`}">${esc(textoMaravilha(w.ef))}</div></div>
          ${mv.feita ? `<span style="font-size:11px;font-weight:800;letter-spacing:.06em">BUILT</span>` : mv.fora ? `<span style="font-size:11px;font-weight:800;letter-spacing:.06em">OUT</span>` : p != null ? moeda(p, 24) : ''}</div>`;
      }).join('') || `<span style="font-size:13px;color:${K.suave}">None.</span>`}</div>
      <div class="dl-rot">Science · ${(c.simbolos || []).length} of 6</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">${[0, 1, 2, 3, 4, 5, 6].map((k) => `<span style="width:36px;height:36px;border-radius:50%;border:1.5px dashed #ffffff22;display:grid;place-items:center">${c.simbolos?.[k] ? ciencia(c.simbolos[k], 34) : ''}</span>`).join('')}</div>
      ${(c.fichas || []).length ? `<div class="dl-rot">Progress tokens</div>${c.fichas.map((f) => `<div style="font-size:13px;line-height:1.45;margin-bottom:4px"><b style="color:${K.verde}">${esc(ficha(f).nome)}</b> <span style="color:${K.suave}">· ${esc(ficha(f).texto)}</span></div>`).join('')}` : ''}
      <div class="dl-rot">Points now</div>
      ${CATS.filter(([k]) => pts[k]).map(([k, n]) => `<div style="display:flex;justify-content:space-between;font-size:13px;padding:2px 0"><span style="color:${K.suave}">${k === 'moedas' ? 'Coins (1 per 3)' : n}</span><b>${pts[k]}</b></div>`).join('') || `<span style="font-size:13px;color:${K.suave}">None yet.</span>`}`;
  }

  function diario() {
    const d = (e.diario || []).slice().reverse();
    if (!d.length) return `<span style="font-size:14px;color:${K.suave}">Nothing has happened in this game yet.</span>`;
    return `<p style="margin:0 0 10px;font-size:12px;color:${K.suave}">Everything that happened, explained. Newest on top.</p>` + d.map((x, k) => {
      if (x.tipo === 'era') return `<div style="display:flex;align-items:center;gap:10px;margin:10px 0"><span style="flex:1;height:1px;background:${K.borda}"></span><b style="font-size:12px;color:${K.ouro}">${esc(troca(x.txt))}</b><span style="flex:1;height:1px;background:${K.borda}"></span></div>`;
      const cor = x.q === eu() ? K.roxoC : x.q ? K.rosa : K.ouro;
      let efx = '';
      try { if (x.maravilha) efx = 'The wonder: ' + textoMaravilha(marav(x.maravilha).ef); else if (x.carta && x.tipo !== 'vender') efx = 'The card: ' + textoCarta(carta(x.carta).ef); } catch { efx = ''; }
      return `<div class="dl-sup" style="padding:11px 13px;margin-bottom:8px;${k === 0 ? `box-shadow:inset 0 0 0 1px ${cor}` : ''}">
        <div style="display:flex;align-items:center;gap:8px"><span style="width:8px;height:8px;border-radius:50%;background:${cor};flex:none"></span><b style="font-size:14px">${esc(troca(x.txt))}</b></div>
        ${x.por ? `<p style="margin:5px 0 0;font-size:12.5px;line-height:1.45;color:${K.suave}">${esc(troca(x.por))}</p>` : ''}
        ${efx ? `<p style="margin:4px 0 0;font-size:12px;line-height:1.4;color:${K.suave};opacity:.85">${esc(efx)}</p>` : ''}
        ${x.motivo ? `<p style="margin:8px 0 0;padding:7px 10px;border-radius:10px;background:#FF7A9014;font-size:12.5px;line-height:1.45;font-style:italic">${x.q === eu() ? 'Your reason' : "Nono's reason"}: ${esc(troca(x.motivo))}</p>` : ''}</div>`;
    }).join('');
  }

  // Escolha pendente (ficha, destruir, descarte…) no topo do painel.
  function escolhaPendente() {
    const p = e.pendente, tipo = p.tipo;
    const titulo = { ficha: 'Science pair!', fichaFora: 'Extra token', destruir: 'Destroy a card', descarte: 'Build from the discard pile' }[tipo] || 'Choice';
    const sub = tipo === 'ficha' ? 'Pick a progress token (you can also click it on the table).' : tipo === 'fichaFora' ? 'Pick a progress token.' : tipo === 'destruir' ? "Pick which of Nono's cards goes away." : 'Pick a card to build for free.';
    let ops;
    if (tipo === 'ficha' || tipo === 'fichaFora') ops = `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px">${p.opcoes.map((f) => `<button class="dl-op" data-escolher="${esc(f)}" style="background:${K.card2};border:1px solid ${K.borda};border-radius:16px;padding:14px 16px;display:flex;flex-direction:column;gap:4px;min-height:80px">
        <b style="font-size:16px;color:${K.verde}">${esc(ficha(f).nome)}</b><span style="font-size:13px;line-height:1.45;color:${K.suave}">${esc(ficha(f).texto)}</span></button>`).join('')}</div>`;
    else ops = `<div style="display:flex;flex-wrap:wrap;gap:16px;justify-content:center;padding-top:8px">${[...new Set(p.opcoes)].map((id) => `<div style="display:flex;flex-direction:column;align-items:center;gap:8px;width:118px">${cartaHtml(id, 100, 139, { cls: 'solta livre', rotulo: carta(id).nome }).replace('<button class="dl-carta', `<button data-escolher="${id}" class="dl-carta`)}<span style="font-size:12px;line-height:1.35;color:${K.suave};text-align:center">${esc(textoCarta(carta(id).ef))}</span></div>`).join('')}</div>`;
    return `<div class="dl-cx" role="group" aria-label="${titulo}" style="padding:18px 18px 20px;border-color:${K.roxo};box-shadow:0 0 0 3px #7B6CFF22">
        <div style="font-size:12px;font-weight:800;letter-spacing:.1em;color:${K.roxoC}">CHOICE PENDING</div>
        <h2 style="margin:4px 0 2px;font-size:22px;font-weight:800">${titulo}</h2>
        <p style="margin:0 0 14px;font-size:14px;color:${K.suave}">${sub}</p>${ops}</div>`;
  }

  // ---------- jogadas ----------
  function jogar(j) {
    const mandar = ultimoMandar; if (!mandar) return;
    mandar(j); sel = null; mandar({ t: 'olhando', i: null });
    ctxAtual?.painel?.(false);
    desenhar();
  }
  function escolher(v) {
    const p = e?.pendente; if (!p || p.quem !== eu()) return;
    const val = p.tipo === 'ficha' || p.tipo === 'fichaFora' ? String(v) : Number(v);
    if (!p.opcoes.includes(val)) return;
    ultimoMandar?.({ t: 'escolher', v: val });
    ctxAtual?.painel?.(false);
  }
  function ligar(el, mandar) {
    el.querySelectorAll('[data-acao]').forEach((b) => (b.onclick = () => {
      const a = b.dataset.acao;
      if (a === 'comecar') mandar({ t: 'comecar' });
      else if (a === 'nova') { verMesa = false; mandar({ t: 'nova' }); }
      else if (a === 'verMesa') { verMesa = true; mandar({ t: 'verMesa', v: true }); desenhar(); }
      else if (a === 'placar') { verMesa = false; sel = null; mandar({ t: 'verMesa', v: false }); desenhar(); }
      else if (a === 'fecharCarta') escolherCarta(null);
    }));
    el.querySelectorAll('button[data-maravilha]').forEach((b) => (b.onclick = () => { mandar({ t: 'maravilha', id: Number(b.dataset.maravilha) }); ctxAtual?.painel?.(false); }));
    el.querySelectorAll('button[data-aba]').forEach((b) => (b.onclick = () => { aba = b.dataset.aba; desenhar(); }));
    el.querySelectorAll('button[data-jogar]').forEach((b) => (b.onclick = () => {
      if (sel == null || !minhaVez()) return;
      const m = { t: b.dataset.jogar, i: sel };
      if (m.t === 'maravilha') m.w = Number(b.dataset.w);
      jogar(m);
    }));
    el.querySelectorAll('[data-escolher]').forEach((b) => (b.onclick = () => escolher(b.dataset.escolher)));
  }
  function escolherCarta(i) {
    sel = i;
    ultimoMandar?.({ t: 'olhando', i }); // a mesa destaca a carta que você está olhando
    desenhar();
  }
  function mostrarAviso(t) {
    aviso = t; if (avisoTimer) clearTimeout(avisoTimer);
    avisoTimer = setTimeout(() => { aviso = null; avisoTimer = null; desenhar(); }, 5000);
    desenhar();
  }

  // Clique na mesa (página da TV com ?pc=1) -> jogada. Mensagens:
  //   {acao:'carta', i|null}  carta livre escolhida (ou menu fechado)
  //   {acao:'jogar', t:'construir'|'vender'|'maravilha', i, w?}  escolha feita no menu da carta, na mesa
  //   {acao:'maravilha', id}  maravilha do começo    {acao:'ficha', id}  ficha de progresso (par de ciência)
  //   {acao:'comecar'|'nova'|'verMesa'|'placar'}
  function mesa(msg, ctx) {
    if (ctx) { ctxAtual = ctx; if (ctx.el) el0 = ctx.el; if (ctx.mandar) ultimoMandar = ctx.mandar; }
    const mandar = ultimoMandar;
    if (!e || !mandar || !msg) return;
    const a = msg.acao;
    if (a === 'carta') {
      const i = msg.i == null ? null : Number(msg.i);
      if (i != null) { const m = e.mesa?.[i]; if (!minhaVez() || !m || !m.livre || m.id == null || m.tirada) return; }
      if (sel === i) return;
      escolherCarta(i);
    } else if (a === 'jogar') {
      const i = Number(msg.i), m = e.mesa?.[i];
      if (!minhaVez() || !m || !m.livre || m.id == null || m.tirada || !['construir', 'vender', 'maravilha'].includes(msg.t)) return;
      const j = { t: msg.t, i };
      if (j.t === 'maravilha') {
        j.w = Number(msg.w);
        if (!(e.cidades[eu()].maravilhas || []).some((x) => x.id === j.w && !x.feita && !x.fora)) return;
      }
      jogar(j);
    } else if (a === 'maravilha') {
      if (e.fase !== 'maravilhas' || e.draft?.escolhe !== eu() || !(e.draft.opcoes || []).includes(Number(msg.id))) return;
      mandar({ t: 'maravilha', id: Number(msg.id) });
    } else if (a === 'ficha') escolher(msg.id);
    else if (a === 'comecar') { if (e.fase === 'inicio') mandar({ t: 'comecar' }); }
    else if (a === 'nova') { if (e.fase === 'fim') { verMesa = false; mandar({ t: 'nova' }); } }
    else if (a === 'verMesa') { if (e.fase === 'fim') { verMesa = true; mandar({ t: 'verMesa', v: true }); desenhar(); } }
    else if (a === 'placar') { if (e.fase === 'fim') { verMesa = false; sel = null; mandar({ t: 'verMesa', v: false }); desenhar(); } }
  }

  function fontes() {
    if (document.getElementById('dl-fontes')) return;
    const l = document.createElement('link'); l.id = 'dl-fontes'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Cinzel:wght@700;900&display=swap'; // o nome das cartas, igual à mesa
    document.head.appendChild(l);
  }

  window.nonoMaos = window.nonoMaos || {};
  window.nonoMaos.duelo = {
    montar(el, mandar) {
      e = null; sel = null; aba = 'eu'; verMesa = false; faseAnt = null; aviso = null; pendAberta = false;
      el0 = el; ultimoMandar = mandar; fontes(); desenhar();
    },
    mesa,
    receber(el, m, mandar, ctx) {
      el0 = el; ultimoMandar = mandar; if (ctx) ctxAtual = ctx;
      if (m.t === 'erro' || m.t === 'aviso') { if (m.texto) { mostrarAviso(troca(m.texto)); if (m.t === 'erro') ctxAtual?.painel?.(true); } return; }
      if (m.t !== 'estado') return;
      const antes = faseAnt;
      e = m; faseAnt = m.fase;
      // Acabou com a tela aberta: primeiro a mesa como ficou, depois o placar (igual ao celular).
      if (m.fase === 'fim' && antes && antes !== 'fim') { verMesa = true; mandar({ t: 'verMesa', v: true }); }
      if (m.fase !== 'fim') verMesa = false;
      // A carta escolhida saiu da mesa (alguém pegou), a era virou ou não é mais a sua vez: fecha.
      if (sel != null) { const c = m.mesa?.[sel]; if (!c || c.tirada || c.id == null || !minhaVez()) sel = null; }
      // Escolha que não dá pra fazer na mesa (ficha extra, destruir, descarte): abre o painel sozinho.
      const pendPainel = m.fase === 'jogo' && m.pendente && m.pendente.quem === eu() && m.pendente.tipo !== 'ficha';
      if (pendPainel && !pendAberta) { pendAberta = true; ctxAtual?.painel?.(true); }
      else if (!pendPainel && pendAberta) { pendAberta = false; ctxAtual?.painel?.(false); }
      desenhar();
    },
  };
})();
