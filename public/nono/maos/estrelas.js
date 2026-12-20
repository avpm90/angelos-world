// Mão do Mensageiro das Estrelas no PC. A mesa (página da TV com ?pc=1) é onde se joga: disco, céu, trilhas e universidades
// são clicáveis e chegam aqui em mesa(msg). Este painel (620px) mostra só o que é seu ou secreto: a vez, a escolha de
// patrono, os seus patronos e descobertas (com o desenho das cartas da TV) e o diário.
// Mesmos comandos do celular (EstrelasTela.kt): comecar, apontar, escolha, olhando, nova.
(() => {
  const K = { fundo: '#0A0A0F', card: '#14141B', card2: '#1C1C25', borda: '#23232D', roxo: '#7B6CFF', roxoC: '#A99BFF', roxoF: '#2A2150', txt: '#F2F1F7', suave: '#9C9BB0', verde: '#3FD39A', rosa: '#FF7A90' };
  // Cores do jogo (latão, céu da noite, peças de cada um).
  const G = { latao: '#B48A45', ouro: '#D9B56D', ouroC: '#F0D48F', noite: '#1B2333', creme: '#FBF3DF', eu: '#E08A6A', euE: '#7A2E1C', nono: '#7F9CD0', nonoE: '#2C4466' };
  const ACOES = ['observar', 'estudar', 'escrever', 'viajar', 'cartas', 'comerciar'];
  const NOME_ACAO = { observar: 'Observe', estudar: 'Study', escrever: 'Write', viajar: 'Travel', cartas: 'Letters', comerciar: 'Trade' };
  const ICO_ACAO = { observar: 'olho', estudar: 'livro', escrever: 'pena', viajar: 'carroca', cartas: 'carta', comerciar: 'florim' };
  const RECS = [['lente', 'lenses', 'Lenses'], ['tinta', 'ink', 'Ink'], ['florim', 'florins', 'Florins'], ['carta', 'letters', 'Letters']];
  const TRILHAS = [['astro', 'Astronomy', '#8CA9E0', '+1 point per space'], ['mat', 'Mathematics', '#D9B56D', '+1 florin per space'], ['opt', 'Optics', '#E58A6E', '+1 lens per space']];
  const UNIS = [['padua', 'Padua', 5], ['pisa', 'Pisa', 3], ['florenca', 'Florence', 4], ['veneza', 'Venice', 6], ['roma', 'Rome', 8]];
  const TIPO = { planeta: 'planet', lua: 'moon', fenomeno: 'phenomenon' };
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const dist = (a, b) => { const d = ((a - b) % 6 + 6) % 6; return Math.min(d, 6 - d); };
  const custoGiro = (a, b) => Math.max(0, dist(a, b) - 1);
  const plural = (n, s, p) => `${n} ${n === 1 ? s : p}`;
  // Os textos do servidor falam "You"/"Tata"; aqui é "You" e "Nono".
  const fmt = (t) => String(t || '').replace(/\bTata's assistant/g, "Nono's assistant").replace(/\bTata\b/g, 'Nono');
  const doNono = (t) => /^(Nono|Nono's assistant)/.test(t);

  // ---------- ícones (os mesmos da mesa da TV) ----------
  const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <filter id="es-aq" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="7" result="d"/><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="2" result="g"/><feColorMatrix in="g" type="matrix" values="0 0 0 0 0.3  0 0 0 0 0.2  0 0 0 0 0.1  0 0 0 -1.1 0.75" result="g2"/><feComposite in="g2" in2="d" operator="in" result="g3"/><feMerge><feMergeNode in="d"/><feMergeNode in="g3"/></feMerge></filter>
    <symbol id="es-i-lente" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" fill="#cfe0e8" stroke="#3f2a17" stroke-width="1.6"/><circle cx="12" cy="12" r="5.2" fill="none" stroke="#3f2a1766" stroke-width=".8"/><path d="M8 9.5q2-3 5-2.6" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/></symbol>
    <symbol id="es-i-tinta" viewBox="0 0 24 24"><path d="M6 21h12l-1.5-8h-9z" fill="#4a4866" stroke="#cfc6b0" stroke-width="1.1"/><rect x="9" y="10" width="6" height="3" fill="#4a4866" stroke="#cfc6b0" stroke-width="1"/><path d="M14 10 L20 2.5 Q21.5 3.5 20.5 5 L15.5 11" fill="#f5ecd6" stroke="#3f2a17" stroke-width="1.1"/></symbol>
    <symbol id="es-i-florim" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5" fill="#d9b56d" stroke="#7a5a26" stroke-width="1.5"/><circle cx="12" cy="12" r="6" fill="none" stroke="#7a5a26" stroke-width=".8"/><path d="M12 7.5c-1.6 1.5-1.6 3 0 4.5 1.6-1.5 1.6-3 0-4.5zM8.5 13.5c2 .3 2.8 1.3 3.5 3 .7-1.7 1.5-2.7 3.5-3" fill="none" stroke="#7a5a26" stroke-width="1.2"/></symbol>
    <symbol id="es-i-estrela" viewBox="0 0 24 24"><path d="M12 2l2.2 7.2L21.5 12l-7.3 2.8L12 22l-2.2-7.2L2.5 12l7.3-2.8z" fill="#d9b56d" stroke="#7a5a26" stroke-width="1"/></symbol>
    <symbol id="es-i-pena" viewBox="0 0 24 24"><path d="M4 21C8 14 13 7 21 3c-1 6-5 11-11 13" fill="#f5ecd6" stroke="#3f2a17" stroke-width="1.3"/><path d="M4 21 15 9" stroke="#3f2a17" stroke-width="1"/></symbol>
    <symbol id="es-i-livro" viewBox="0 0 24 24"><path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1z" fill="#f5ecd6" stroke="#3f2a17" stroke-width="1.3"/><path d="M12 6v14" stroke="#3f2a17" stroke-width="1.1"/></symbol>
    <symbol id="es-i-carta" viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="1" fill="#f5ecd6" stroke="#3f2a17" stroke-width="1.3"/><path d="M3 6l9 7 9-7" fill="none" stroke="#3f2a17" stroke-width="1.2"/><circle cx="12" cy="15" r="2.3" fill="#8e3b26"/></symbol>
    <symbol id="es-i-carroca" viewBox="0 0 24 24"><path d="M3 9h14l2 6H3z" fill="#c9a26a" stroke="#3f2a17" stroke-width="1.3"/><circle cx="7" cy="17.5" r="2.5" fill="#f5ecd6" stroke="#3f2a17" stroke-width="1.3"/><circle cx="15" cy="17.5" r="2.5" fill="#f5ecd6" stroke="#3f2a17" stroke-width="1.3"/><path d="M19 12l3-2" stroke="#3f2a17" stroke-width="1.3"/></symbol>
    <symbol id="es-i-olho" viewBox="0 0 24 24"><path d="M2 12q10-10 20 0-10 10-20 0z" fill="#f5ecd6" stroke="#3f2a17" stroke-width="1.3"/><circle cx="12" cy="12" r="3.6" fill="#3d5a80" stroke="#3f2a17" stroke-width="1"/><circle cx="13" cy="11" r="1" fill="#fff"/></symbol>
    <symbol id="es-i-seta-e" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></symbol>
    <symbol id="es-i-seta-d" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></symbol>
    <symbol id="es-i-pessoa" viewBox="0 0 24 24"><circle cx="12" cy="8" r="4" fill="currentColor"/><path d="M4 21q0-8 8-8t8 8z" fill="currentColor"/></symbol>
  </defs></svg>`;
  const ico = (n, s = 20) => `<svg width="${s}" height="${s}" aria-hidden="true" style="flex:none"><use href="#es-i-${n}"/></svg>`;
  const brasao = (c, w = 26) => `<svg width="${w}" height="${Math.round(w * 30 / 26)}" viewBox="-14 -16 28 32" aria-hidden="true" style="flex:none"><path d="M-12 -12 H12 V2 Q12 12 0 16 Q-12 12 -12 2Z" fill="${esc(c)}" stroke="#c99a48" stroke-width="2.4"/><path d="M0 -6 l2 4 4 1-4 1-2 4-2-4-4-1 4-1z" fill="#f6dc98"/></svg>`;

  // ---------- arte das descobertas (mesmo desenho da mesa da TV) ----------
  let uid = 0;
  function planeta(r, cores, o = {}) {
    const id = 'esp' + (uid++);
    const [c1, c2, c3] = cores;
    let faixas = '', crat = '', anel1 = '', anel2 = '';
    if (o.faixas) o.faixas.forEach(([y, h, c, op]) => { faixas += `<ellipse cx="0" cy="${y * r}" rx="${r * 1.2}" ry="${h * r}" fill="${c}" opacity="${op}"/>`; });
    if (o.crateras) for (let i = 0; i < o.crateras; i++) { const a = (i * 137.5) * Math.PI / 180, d = r * (0.2 + 0.65 * ((i * 0.37) % 1)), cr = r * (0.06 + 0.1 * ((i * 0.53) % 1)); crat += `<circle cx="${Math.cos(a) * d}" cy="${Math.sin(a) * d}" r="${cr}" fill="${c3}" opacity=".45"/><circle cx="${Math.cos(a) * d - cr * .25}" cy="${Math.sin(a) * d - cr * .25}" r="${cr * .7}" fill="${c1}" opacity=".35"/>`; }
    if (o.anel) {
      anel1 = `<ellipse rx="${r * 2.05}" ry="${r * .55}" fill="none" stroke="${o.anel}" stroke-width="${r * .22}" opacity=".75" transform="rotate(-18)"/><ellipse rx="${r * 1.72}" ry="${r * .42}" fill="none" stroke="${c3}" stroke-width="${r * .05}" opacity=".6" transform="rotate(-18)"/>`;
      anel2 = `<path d="M${-r * 2.05} 0 A${r * 2.05} ${r * .55} 0 0 0 ${r * 2.05} 0" transform="rotate(-18)" fill="none" stroke="${o.anel}" stroke-width="${r * .22}" opacity=".85"/><path d="M${-r * 1.72} 0 A${r * 1.72} ${r * .42} 0 0 0 ${r * 1.72} 0" transform="rotate(-18)" fill="none" stroke="${c3}" stroke-width="${r * .05}" opacity=".7"/>`;
    }
    const fase = o.fase ? `<path d="M0 ${-r * 1.02} A${r * 1.02} ${r * 1.02} 0 0 0 0 ${r * 1.02} A${r * o.fase} ${r * 1.02} 0 0 1 0 ${-r * 1.02}" fill="#2a1d10" opacity=".55"/>` : '';
    return `<g filter="url(#es-aq)"><defs><radialGradient id="${id}" cx="35%" cy="32%" r="75%"><stop offset="0" stop-color="${c1}"/><stop offset=".55" stop-color="${c2}"/><stop offset="1" stop-color="${c3}"/></radialGradient>
      <clipPath id="${id}c"><circle r="${r}"/></clipPath>
      <radialGradient id="${id}s" cx="30%" cy="28%" r="85%"><stop offset=".45" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#2a1606" stop-opacity=".55"/></radialGradient>
      <radialGradient id="${id}h" cx="32%" cy="28%" r="40%"><stop offset="0" stop-color="#fffbe8" stop-opacity=".55"/><stop offset="1" stop-color="#fffbe8" stop-opacity="0"/></radialGradient></defs>
      ${anel1}<circle r="${r}" fill="url(#${id})"/><g clip-path="url(#${id}c)">${faixas}${crat}<circle r="${r}" fill="url(#${id}s)"/><circle r="${r}" fill="url(#${id}h)"/>${fase}</g>
      <circle r="${r}" fill="none" stroke="#3f2a17" stroke-width="${Math.max(1, r * .025)}" opacity=".7"/>${anel2}</g>`;
  }
  const P = {
    jupiter: (r) => planeta(r, ['#f6dcb0', '#d49a62', '#8a5634'], { faixas: [[-.55, .09, '#8a5634', .5], [-.25, .13, '#b8784a', .55], [.05, .07, '#f3d7a6', .6], [.3, .14, '#9b603a', .55], [.6, .08, '#b8784a', .5]] }),
    saturno: (r) => planeta(r, ['#f8e6b8', '#d8b06c', '#8f6a35'], { faixas: [[-.4, .1, '#b8904e', .5], [.1, .12, '#c99d5a', .45], [.5, .08, '#9a7440', .5]], anel: '#c8a465' }),
    lua: (r, f) => planeta(r, ['#fbf4e2', '#cfc5ad', '#7d725f'], { crateras: 11, fase: f }),
    venus: (r, f) => planeta(r, ['#fff4d6', '#ebcf8f', '#b88a44'], { fase: f }),
    io: (r) => planeta(r, ['#fff0a0', '#d8b648', '#8f6a24'], { crateras: 8 }),
    calisto: (r) => planeta(r, ['#d9cfc0', '#8d7d68', '#4b3f31'], { crateras: 14 }),
    marte: (r) => planeta(r, ['#f6c39a', '#c46a40', '#7a3522'], { crateras: 5 }),
    mercurio: (r) => planeta(r, ['#efe6da', '#a99c8c', '#5e554b'], { crateras: 12 }),
    europa: (r) => planeta(r, ['#fffaf0', '#e4dccb', '#9d8f78'], { faixas: [[-.45, .02, '#a0634a', .55], [-.1, .02, '#a0634a', .5], [.25, .025, '#a0634a', .5], [.55, .02, '#a0634a', .45]] }),
    ganimedes: (r) => planeta(r, ['#e9dcc6', '#a38c70', '#584634'], { crateras: 9, faixas: [[.2, .25, '#6e5a44', .35]] }),
    tita: (r) => planeta(r, ['#ffe2a8', '#e0a050', '#8a5a24'], { faixas: [[-.5, .2, '#f2c27a', .35], [.4, .18, '#b9773a', .3]] }),
  };
  function sol(r) {
    const k = 'ess' + (uid++);
    let s = `<defs><radialGradient id="${k}" cx="45%" cy="42%"><stop offset="0" stop-color="#fff6cf"/><stop offset=".55" stop-color="#ffd36a"/><stop offset="1" stop-color="#e08a2a"/></radialGradient>
      <radialGradient id="${k}g"><stop offset=".55" stop-color="#ffcf6a" stop-opacity=".5"/><stop offset="1" stop-color="#ffcf6a" stop-opacity="0"/></radialGradient></defs>
      <circle r="${r * 1.45}" fill="url(#${k}g)"/><g filter="url(#es-aq)"><circle r="${r}" fill="url(#${k})"/></g>`;
    [[-.35, -.2, .16], [.1, .25, .11], [.32, -.3, .09], [-.05, -.45, .07], [.42, .12, .06]].forEach(([x, y, s2]) => { s += `<circle cx="${x * r}" cy="${y * r}" r="${s2 * r * 1.5}" fill="#c8742a" opacity=".45"/><circle cx="${x * r}" cy="${y * r}" r="${s2 * r}" fill="#4a2a10" opacity=".85"/>`; });
    return s + `<circle r="${r}" fill="none" stroke="#7a4a18" stroke-width="${r * .03}" opacity=".6"/>`;
  }
  function estrelinhas(n, raio, seed, cor = '#f8ecd0') {
    let s = '';
    for (let i = 0; i < n; i++) { const a = (i * 137.508 + seed * 31) * Math.PI / 180, d = raio * Math.sqrt(((i * 0.618 + seed * 0.13) % 1)); s += `<circle cx="${(Math.cos(a) * d).toFixed(1)}" cy="${(Math.sin(a) * d).toFixed(1)}" r="${(.5 + (i % 4) * .35).toFixed(2)}" fill="${cor}" opacity="${(.35 + (i % 3) * .2).toFixed(2)}"/>`; }
    return s;
  }
  const estrela4 = (x, y, s, cor = '#fff4d0') => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -10 L2.2 -2.2 10 0 2.2 2.2 0 10 -2.2 2.2 -10 0 -2.2 -2.2z" fill="${cor}"/>`;
  const ARTE = {
    mercurio: (r) => P.mercurio(r * .55), venus: (r) => P.venus(r * .58, .01), marte: (r) => P.marte(r * .55), jupiter: (r) => P.jupiter(r * .68),
    saturno: (r) => `<g transform="translate(0 ${r * .03})">${P.saturno(r * .4)}</g>`, lua: (r) => P.lua(r * .62, .01), io: (r) => P.io(r * .55),
    europa: (r) => P.europa(r * .55), ganimedes: (r) => P.ganimedes(r * .58),
    calisto: (r) => `<g transform="translate(${-r * .55} ${r * .35})">${P.jupiter(r * .72)}</g><g transform="translate(${r * .42} ${-r * .38})">${P.calisto(r * .26)}</g><circle cx="${r * .42}" cy="${-r * .38}" r="${r * .36}" fill="none" stroke="#d9b56d" stroke-opacity=".6" stroke-dasharray="2 4"/>`,
    tita: (r) => `<g transform="translate(${-r * .48} ${r * .4}) scale(.9)">${P.saturno(r * .28)}</g><g transform="translate(${r * .3} ${-r * .25})">${P.tita(r * .36)}</g>`,
    fases: (r) => { const k = r / 98; return `<circle r="${16 * k}" fill="#ffe9a8" opacity=".9"/><circle r="${30 * k}" fill="#ffd77a" opacity=".18"/>${[[-.9, -62, -26], [-.4, -30, -66], [.4, 30, -66], [.9, 62, -26], [.01, 0, 60]].map(([f, x, y]) => `<g transform="translate(${x * k} ${y * k})">${P.venus(17 * k, f)}</g>`).join('')}<circle r="${64 * k}" fill="none" stroke="#d9b56d" stroke-opacity=".45" stroke-dasharray="2 4"/>`; },
    manchas: (r) => sol(r * .6),
    vialactea: (r) => {
      let s = `<g transform="rotate(-28)"><ellipse rx="${r * 1.2}" ry="${r * .3}" fill="#c9d4f0" opacity=".10"/><ellipse rx="${r * 1.1}" ry="${r * .17}" fill="#e8ecff" opacity=".12"/><ellipse rx="${r * .9}" ry="${r * .08}" fill="#fff" opacity=".12"/>`;
      for (let i = 0; i < 120; i++) { const x = ((i * 53) % 200 - 100) / 100 * r * 1.05, y = (((i * 97) % 100) / 100 - .5) * r * .5 * (1 - Math.abs(x) / (r * 1.3)); s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(.4 + (i % 4) * .3).toFixed(2)}" fill="#fffaf0" opacity="${(.4 + (i % 3) * .2).toFixed(2)}"/>`; }
      return s + '</g>';
    },
    pleiades: (r) => {
      const pts = [[-.3, -.25, 1.1], [.05, -.38, .9], [.3, -.12, 1], [-.05, .05, 1.3], [.38, .25, .8], [-.36, .22, .85], [.12, .36, .95]];
      return `<circle r="${r * .7}" fill="#9fb6ff" opacity=".08"/>` + pts.map(([x, y, s]) => `<circle cx="${x * r}" cy="${y * r}" r="${r * .14 * s}" fill="#bcd0ff" opacity=".25"/>` + estrela4(x * r, y * r, s * r / 70)).join('') + `<polyline points="${pts.slice(0, 4).map(([x, y]) => (x * r).toFixed(1) + ',' + (y * r).toFixed(1)).join(' ')}" fill="none" stroke="#d9b56d" stroke-opacity=".5" stroke-dasharray="2 4"/>`;
    },
    orion: (r) => {
      const k = 'eso' + (uid++);
      return `<defs><radialGradient id="${k}a" cx="45%" cy="45%"><stop offset="0" stop-color="#ffd8f0" stop-opacity=".9"/><stop offset=".35" stop-color="#d86aa0" stop-opacity=".55"/><stop offset="1" stop-color="#5a3a8a" stop-opacity="0"/></radialGradient>
        <radialGradient id="${k}b" cx="55%" cy="50%"><stop offset="0" stop-color="#9fe0ff" stop-opacity=".6"/><stop offset="1" stop-color="#3a5aa0" stop-opacity="0"/></radialGradient></defs>
        <g filter="url(#es-aq)"><ellipse cx="${-r * .1}" cy="${r * .05}" rx="${r * .75}" ry="${r * .55}" fill="url(#${k}a)" transform="rotate(-20)"/><ellipse cx="${r * .2}" cy="${-r * .1}" rx="${r * .5}" ry="${r * .38}" fill="url(#${k}b)"/></g>
        ${estrelinhas(18, r * .8, 7, '#fff')}${estrela4(-r * .08, r * .02, r / 55)}${estrela4(r * .12, -r * .06, r / 80)}${estrela4(r * .02, r * .14, r / 90)}`;
    },
    cometa: (r) => {
      const k = 'esc' + (uid++);
      return `<defs><linearGradient id="${k}" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbe8" stop-opacity=".95"/><stop offset=".4" stop-color="#bfe0ff" stop-opacity=".5"/><stop offset="1" stop-color="#bfe0ff" stop-opacity="0"/></linearGradient></defs>
        <path d="M${r * .45} ${-r * .45} Q${r * .1} ${r * .1} ${-r * .85} ${r * .7} Q${-r * .05} ${r * .05} ${r * .38} ${-r * .55}Z" fill="url(#${k})"/>
        <path d="M${r * .45} ${-r * .45} Q${-r * .1} ${r * .05} ${-r * .7} ${r * .85}" stroke="#fff" stroke-opacity=".35" stroke-width="${r * .03}" fill="none"/>
        <circle cx="${r * .45}" cy="${-r * .45}" r="${r * .14}" fill="#fffbe8" opacity=".5"/><circle cx="${r * .45}" cy="${-r * .45}" r="${r * .07}" fill="#fff"/>`;
    },
    crateras: (r) => `<g transform="translate(${r * .25} ${r * .2})">${P.lua(r * .9, .55)}</g>`,
  };
  /** Janela de telescópio (aro de latão + céu) com a arte da descoberta. `px` = tamanho na tela. */
  function janela(id, px) {
    const k = 'esj' + (uid++), R = 98;
    const arte = ARTE[id] ? ARTE[id](R) : '';
    return `<svg width="${px}" height="${px}" viewBox="-112 -112 224 224" aria-hidden="true" style="flex:none;display:block"><defs>
      <radialGradient id="${k}c" cx="50%" cy="40%" r="65%"><stop offset="0" stop-color="#34436a"/><stop offset=".7" stop-color="#1b2438"/><stop offset="1" stop-color="#0f1422"/></radialGradient>
      <linearGradient id="${k}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6dc98"/><stop offset=".45" stop-color="#b48a45"/><stop offset=".7" stop-color="#f0d48f"/><stop offset="1" stop-color="#6e5020"/></linearGradient>
      <clipPath id="${k}k"><circle r="${R}"/></clipPath></defs>
      <circle r="${R + 12}" fill="url(#${k}a)"/><circle r="${R + 5}" fill="none" stroke="#5a3f18" stroke-width="1.2"/><circle r="${R}" fill="url(#${k}c)"/>
      <g clip-path="url(#${k}k)">${estrelinhas(40, R, id.length)}${arte}<path d="M${-R} -20 A${R} ${R} 0 0 1 20 ${-R}" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="16"/></g></svg>`;
  }


  // ---------- cartas com o mesmo desenho da mesa da TV (estrelas-tv.html: .mini, selo, janelaDesc, custo) ----------
  const DESC = {
    mercurio: ['Mercury', 'planeta', 3, 'Move up 1 space in Optics.'], venus: ['Venus', 'planeta', 4, 'Move up 1 space in Astronomy.'],
    marte: ['Mars', 'planeta', 4, 'Gain 1 letter.'], jupiter: ['Jupiter', 'planeta', 7, 'Move up 1 space in Astronomy.'],
    saturno: ['Saturn', 'planeta', 5, 'Move up 1 space in Optics.'], lua: ['The Moon', 'lua', 2, 'Gain 1 letter.'],
    io: ['Io', 'lua', 3, 'One of Jupiter\'s four moons.'], europa: ['Europa', 'lua', 3, 'Move up 1 space in Mathematics.'],
    ganimedes: ['Ganymede', 'lua', 4, 'Move up 1 space in Astronomy.'], calisto: ['Calisto', 'lua', 3, 'Counts as 2 moons for patrons.'],
    tita: ['Titan', 'lua', 3, 'Move up 1 space in Optics.'], fases: ['Phases of Venus', 'fenomeno', 6, 'The Earth orbits the Sun: gain 1 letter.'],
    manchas: ['Sunspots', 'fenomeno', 5, 'Move up 1 space in Mathematics.'], vialactea: ['Milky Way', 'fenomeno', 4, 'Move up 1 space in Astronomy.'],
    pleiades: ['The Pleiades', 'fenomeno', 3, 'Gain 1 letter.'], orion: ['Orion Nebula', 'fenomeno', 5, 'Move up 1 space in Optics.'],
    cometa: ['The Comet', 'fenomeno', 4, 'Move up 1 space in Astronomy.'], crateras: ['Lunar Craters', 'fenomeno', 3, 'Move up 1 space in Mathematics.'],
  };
  /** Selo de cera com os pontos (igual ao da TV). */
  const selo = (n, s = 40) => { const k = 'essl' + (uid++); let d = ''; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, rr = i % 2 ? 27 : 30; d += (i ? 'L' : 'M') + (Math.cos(a) * rr).toFixed(1) + ' ' + (Math.sin(a) * rr).toFixed(1); }
    return `<svg width="${s}" height="${s}" viewBox="-32 -32 64 64" aria-hidden="true"><defs><radialGradient id="${k}" cx="35%" cy="30%"><stop offset="0" stop-color="#c4553a"/><stop offset="1" stop-color="#6e2414"/></radialGradient></defs>
      <path d="${d}Z" fill="url(#${k})"/><circle r="21" fill="none" stroke="#f3c8a8" stroke-opacity=".45" stroke-width="1.2"/>
      <text y="10" text-anchor="middle" font-size="27" font-family="Palatino Linotype" fill="#fbe7cf" font-weight="bold">${n}</text></svg>`; };
  /** Janela do telescópio da carta (igual à janelaDesc da TV). */
  function janelaTV(id, R = 98) {
    const k = 'esw' + (uid++), s = R / 98;
    return `<defs><radialGradient id="${k}c" cx="50%" cy="40%" r="65%"><stop offset="0" stop-color="#34436a"/><stop offset=".7" stop-color="#1b2438"/><stop offset="1" stop-color="#0f1422"/></radialGradient>
      <linearGradient id="${k}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6dc98"/><stop offset=".45" stop-color="#b48a45"/><stop offset=".7" stop-color="#f0d48f"/><stop offset="1" stop-color="#6e5020"/></linearGradient>
      <clipPath id="${k}k"><circle r="${R}"/></clipPath>
      <filter id="${k}s" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="${6 * s}" stdDeviation="${7 * s}" flood-color="#3a2108" flood-opacity=".5"/></filter></defs>
      <g filter="url(#${k}s)"><circle r="${R + 12 * s}" fill="url(#${k}a)"/></g><circle r="${R + 5 * s}" fill="none" stroke="#5a3f18" stroke-width="${1.2 * s}"/><circle r="${R}" fill="url(#${k}c)"/>
      <g clip-path="url(#${k}k)">${estrelinhas(46, R, id.length)}<ellipse cx="${-30 * s}" cy="${-60 * s}" rx="${120 * s}" ry="${34 * s}" fill="#8fa6d6" opacity=".09" transform="rotate(-25)"/>${ARTE[id] ? ARTE[id](R) : ''}
      <path d="M${-R} ${-20 * s} A${R} ${R} 0 0 1 ${20 * s} ${-R}" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="${16 * s}"/></g>
      ${Array.from({ length: 36 }, (_, i) => { const a = i / 36 * Math.PI * 2; return `<line x1="${(Math.cos(a) * (R + 6 * s)).toFixed(1)}" y1="${(Math.sin(a) * (R + 6 * s)).toFixed(1)}" x2="${(Math.cos(a) * (R + (i % 3 ? 10 : 12) * s)).toFixed(1)}" y2="${(Math.sin(a) * (R + (i % 3 ? 10 : 12) * s)).toFixed(1)}" stroke="#5a3f18" stroke-width="${.9 * s}"/>`; }).join('')}`;
  }
  /** Carta de descoberta pequena (a mesma .mini do céu da TV). */
  function miniDesc(id) {
    const [nm, tipo, pts, texto] = DESC[id] || [id, '', 0, ''];
    const nCss = nm.length > 12 ? 'font-size:15px;top:12px;padding-right:20px' : nm.length > 9 ? 'font-size:17px;top:11px;padding-right:18px' : nm.length > 6 ? 'font-size:20px;padding-right:14px' : '';
    return `<div class="mini" title="${esc(nm + ': ' + texto)}"><div class="n script" style="${nCss}">${esc(nm)}</div>
      <div style="position:absolute;top:-10px;right:-10px">${selo(pts, 40)}</div>
      <svg width="112" height="112" viewBox="-60 -60 120 120" style="position:absolute;top:38px;left:0" aria-hidden="true"><g transform="scale(.47)">${janelaTV(id)}</g></svg>
      <div class="p"><span class="sc" style="font-size:11px;color:#6b4a2b">${TIPO[tipo] || ''}</span></div></div>`;
  }
  /** Carta de patrono no mesmo papel das cartas da TV (brasão, nome à mão, selo de pontos). */
  function cartaPat(p, extra = '', tag = 'div') {
    return `<${tag} class="mini pat"${extra}><div style="position:absolute;top:-10px;right:-10px">${selo(p.pts, 40)}</div>
      <div style="display:flex;justify-content:center;margin-top:16px">${brasao(p.cor, 44)}</div>
      <div class="script" style="text-align:center;font-size:23px;line-height:1;margin-top:8px;color:#7a2e1c;padding:0 6px">${esc(p.nome)}</div>
      <div style="height:1px;margin:8px 16px;background:linear-gradient(90deg,transparent,#8a6a3f,transparent)"></div>
      <div style="text-align:center;font-size:14px;line-height:1.25;color:#4a3420;padding:0 10px">${esc(p.texto)}</div>
      ${p.ok != null ? `<div class="sc" style="position:absolute;bottom:9px;left:0;right:0;text-align:center;font-size:11px;color:${p.ok ? '#3f6a3a' : '#8a6a3f'}">${p.ok ? '✓ done' : 'not yet'}</div>` : `<div class="sc" style="position:absolute;bottom:9px;left:0;right:0;text-align:center;font-size:11px;color:#6b4a2b">at game end</div>`}</${tag}>`;
  }

  // ---------- estado local da mão ----------
  let e = null, erro = null, erroTimer = null, comecarDepois = false;
  let chavePend = '', selPat = [], ctxM = null;

  const CSS = `<style>
    .es{box-sizing:border-box;min-height:100%;padding:18px 18px 24px;font-family:'Plus Jakarta Sans',system-ui,sans-serif;color:${K.txt};background:${K.fundo};position:relative;display:flex;flex-direction:column;gap:14px;overflow-x:hidden}
    .es *{box-sizing:border-box}
    .es button{font:inherit;color:inherit;cursor:pointer}
    .es button:disabled{cursor:default}
    .es button:focus-visible{outline:2px solid ${K.roxoC};outline-offset:2px}
    .es-card{background:${K.card};border:1px solid ${K.borda};border-radius:20px;padding:16px 18px;min-width:0}
    .es-rot{font-size:11.5px;font-weight:700;letter-spacing:.09em;color:${K.suave};text-transform:uppercase}
    .es-btn{height:48px;padding:0 24px;border-radius:24px;border:0;background:${K.roxo};font-size:15px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;gap:10px;transition:filter .2s,opacity .2s}
    .es-btn:hover:not(:disabled){filter:brightness(1.12)}
    .es-btn:disabled{background:${K.card2};color:${K.suave};border:1px solid ${K.borda}}
    .es-ico{width:36px;height:36px;border-radius:18px;background:${G.creme};display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 1.5px #6b4a2b}
    .es-log{display:flex;flex-direction:column;gap:8px;font-size:13px;line-height:1.45}
    .es-toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);max-width:520px;width:max-content;background:#3A1426;border:1px solid ${K.rosa};color:${K.txt};border-radius:16px;padding:14px 20px;font-size:14px;font-weight:600;box-shadow:0 12px 40px #0009;z-index:20;text-align:center}
    .es-cartas{display:flex;flex-wrap:wrap;gap:22px 18px;padding:12px 6px 6px}
    /* cartas: mesmo papel da mesa da TV */
    .es .script{font-family:Gabriola,"Segoe Script",cursive}
    .es .sc{font-variant:small-caps;letter-spacing:.12em}
    .es .mini{width:112px;height:196px;border-radius:9px;position:relative;flex:none;color:#3f2a17;font-family:"Palatino Linotype","Book Antiqua",Georgia,serif;
      background:radial-gradient(ellipse at 30% 20%,#fffbee,transparent 60%),linear-gradient(160deg,#f4e8cb,#e2cc9a);
      box-shadow:0 0 0 1px #8a6a3f,0 0 0 4px #f1e3c3,0 0 0 5px #9c7a48,0 10px 18px rgba(40,20,5,.35)}
    .es .mini .n{position:absolute;top:8px;left:0;right:0;text-align:center;font-size:24px;line-height:1}
    .es .mini .p{position:absolute;bottom:8px;left:0;right:0;display:flex;justify-content:center;gap:4px}
    .es .mini.pat{width:124px}
    .es button.mini{all:unset;box-sizing:border-box;width:124px;height:196px;border-radius:9px;position:relative;cursor:pointer;color:#3f2a17;font-family:"Palatino Linotype","Book Antiqua",Georgia,serif;
      background:radial-gradient(ellipse at 30% 20%,#fffbee,transparent 60%),linear-gradient(160deg,#f4e8cb,#e2cc9a);
      box-shadow:0 0 0 1px #8a6a3f,0 0 0 4px #f1e3c3,0 0 0 5px #9c7a48,0 10px 18px rgba(40,20,5,.35);transition:transform .15s,box-shadow .2s}
    .es button.mini:hover{transform:translateY(-4px)}
    .es button.mini[aria-pressed="true"]{transform:translateY(-6px);box-shadow:0 0 0 1px #8a6a3f,0 0 0 4px #f1e3c3,0 0 0 6px #e08a6a,0 0 26px 6px rgba(224,138,106,.6),0 10px 18px rgba(40,20,5,.35)}
    .es button.mini:focus-visible{outline:2px solid ${K.roxoC};outline-offset:8px}
  </style>`;

  const nome = (q) => (q === 'angelo' ? 'You' : 'Nono');
  // ---------- telas ----------
  function telaInicio(el, mandar) {
    const pt = e.partidas || {};
    const itens = [['olho', 'The telescope', 'On your turn, turn the telescope on the dial and do the action it points to. The 1st space is free; each extra space costs 1 florin.'],
      ['pessoa', 'The assistant', 'Then your assistant does the action of its space. The telescope cannot point where it stands. Moving the assistant costs 1 ink.'],
      ['estrela', 'The sky and the tracks', 'Observe planets, moons and phenomena. Study the tracks (at the stars you upgrade an action), travel to universities and gain secret patrons.'],
      ['livro', '7 nights', 'Each night, each player takes 2 turns. At the end, the most points wins.']];
    el.innerHTML = `${CSS}${DEFS}<div class="es" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;padding:30px">
      <div style="display:flex;gap:14px;align-items:center">${['saturno', 'jupiter', 'fases', 'lua', 'cometa'].map((id) => janela(id, 64)).join('')}</div>
      <div style="text-align:center"><div class="es-rot">Padua · 1610</div>
        <h1 style="margin:6px 0 6px;font-size:36px;font-weight:800">Mensageiro das Estrelas</h1>
        <p style="margin:0;color:${K.suave};font-size:15px">Aim the telescope. Chart the sky. Convince the world before Nono.</p></div>
      <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;max-width:860px;width:100%">
        ${itens.map(([i, t, d]) => `<div class="es-card" style="display:flex;gap:14px;align-items:flex-start"><span class="es-ico" style="width:40px;height:40px;flex:none">${i === 'pessoa' ? `<span style="color:${G.euE};display:flex">${ico('pessoa', 22)}</span>` : ico(i, 24)}</span>
          <div><b style="font-size:15px">${t}</b><div style="color:${K.suave};font-size:13.5px;line-height:1.5;margin-top:3px">${d}</div></div></div>`).join('')}
      </div>
      <div style="font-size:14px;color:${K.suave}">Games won · you <b style="color:${K.txt}">${pt.angelo ?? 0}</b> × <b style="color:${K.txt}">${pt.tata ?? 0}</b> Nono</div>
      <button class="es-btn" id="es-comecar" style="min-width:240px">${ico('olho', 22)}Start the night</button>
    </div>`;
    el.querySelector('#es-comecar').onclick = () => mandar({ t: 'comecar' });
  }

  function telaFim(el, mandar) {
    const r = e.resultado || {}, v = r.vencedor, pl = r.placar || {};
    const titulo = !v ? 'Tie!' : v === 'angelo' ? 'You won!' : 'Nono won!';
    const cor = !v ? K.txt : v === 'angelo' ? K.verde : K.rosa;
    const empPts = v && pl.angelo && pl.tata && pl.angelo.total === pl.tata.total;
    const lado = (q) => {
      const p = pl[q] || {}, pats = e.jog?.[q]?.pat || [];
      const linha = (t, n) => `<div style="display:flex;justify-content:space-between;font-size:14px;padding:3px 0"><span style="color:${K.suave}">${t}</span><b>${n ?? 0}</b></div>`;
      return `<div class="es-card" style="flex:1;min-width:280px;max-width:420px;${q === v ? `border-color:${K.roxo};background:${K.roxoF}` : ''}">
        <div style="display:flex;align-items:center;gap:12px"><span style="width:14px;height:14px;border-radius:7px;background:${q === 'angelo' ? G.eu : G.nono}"></span>
          <b style="font-size:20px;flex:1">${nome(q)}</b><span style="font-size:36px;font-weight:800;font-variant-numeric:tabular-nums">${p.total ?? 0}</span></div>
        <div style="height:1px;background:${K.borda};margin:12px 0"></div>
        ${linha('Discoveries', p.desc)}${linha('Astronomy', p.astro)}${linha('Tracks', p.trilhas)}${linha('Universities', p.unis)}${linha('Patrons', p.patronos)}
        ${(p.pats || []).map((x) => { const pt = pats.find((y) => y.id === x.id) || {}; return `<div style="display:flex;align-items:center;gap:8px;font-size:13px;margin-top:6px;opacity:${x.ok ? 1 : .5}">${brasao(pt.cor || '#5a3f18', 18)}<span style="flex:1">${esc(pt.nome || x.id)} · <span style="color:${K.suave}">${esc(pt.texto || '')}</span></span><b>${x.ok ? '+' + x.pts : '—'}</b></div>`; }).join('')}
      </div>`;
    };
    const pt = e.partidas || {};
    el.innerHTML = `${CSS}${DEFS}<div class="es" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:30px;text-align:left">
      <div class="es-rot">End of ${e.noites || 7} nights${r.motivo === 'ceu' ? ' · the sky ran out' : ''}</div>
      <h1 style="margin:0;font-size:38px;font-weight:800;color:${cor}">${titulo}</h1>
      ${empPts ? `<div style="font-size:13px;color:${K.suave}">Tied on points: tiebreak by most discoveries.</div>` : ''}
      <div style="display:flex;gap:16px;flex-wrap:wrap;justify-content:center;width:100%">${lado('angelo')}${lado('tata')}</div>
      <div style="font-size:14px;color:${K.suave}">Games won · you <b style="color:${K.txt}">${pt.angelo ?? 0}</b> × <b style="color:${K.txt}">${pt.tata ?? 0}</b> Nono</div>
      <button class="es-btn" id="es-nova" style="min-width:240px">${ico('olho', 22)}Play again</button>
    </div>`;
    el.querySelector('#es-nova').onclick = () => { comecarDepois = true; mandar({ t: 'nova' }); };
  }

  function painelDiario() {
    const log = (e.log || []).map(fmt).slice(-8).reverse();
    return `<div class="es-card"><span class="es-rot">Night diary</span>
      <div class="es-log" style="margin-top:10px">${log.map((t, i) => `<div style="display:flex;gap:8px;${i ? `color:${K.suave}` : ''}"><span style="width:8px;height:8px;border-radius:4px;margin-top:6px;flex:none;background:${doNono(t) ? G.nono : /^(You|Your assistant)/.test(t) ? G.eu : K.borda}"></span><span>${esc(t)}</span></div>`).join('') || `<span style="color:${K.suave}">Nothing yet.</span>`}</div></div>`;
  }

  /** O que está acontecendo agora, numa frase. */
  function fraseAgora(minhaVez, p) {
    if (p) {
      const quem = p.de === 'ass' ? (minhaVez ? 'Your assistant' : "Nono's assistant") : (minhaVez ? 'You' : 'Nono');
      if (minhaVez) return p.tipo === 'patrono' ? 'Pick your patron below' : 'Choose at the table';
      const t = { observar: 'is choosing a discovery in the sky', estudar: 'is choosing spaces on the tracks', viajar: 'is choosing universities', patrono: 'is secretly choosing a patron' }[p.tipo];
      return t ? `${quem} ${t}…` : 'Nono reached a star and is upgrading an action…';
    }
    if (!minhaVez) return 'Nono is thinking…';
    if (e.giro) return 'Doing the actions…';
    return 'Click a space on the dial, at the table';
  }

  function topo(minhaVez, p) {
    const noites = e.noites || 7;
    return `<div class="es-card" style="display:flex;flex-direction:column;gap:10px;padding:14px 16px">
      <div style="display:flex;align-items:center;gap:12px">
        <span style="height:36px;padding:0 16px;border-radius:18px;display:inline-flex;align-items:center;gap:8px;font-size:14px;font-weight:800;flex:none;background:${minhaVez ? K.roxo : K.card2};border:1px solid ${minhaVez ? K.roxo : K.borda};white-space:nowrap">
          <span style="width:8px;height:8px;border-radius:4px;background:${minhaVez ? '#fff' : G.nono}"></span>${minhaVez ? 'Your turn' : "Nono's turn"}</span>
        <span style="font-size:14px;color:${minhaVez ? K.txt : K.suave};font-weight:600;min-width:0">${esc(fraseAgora(minhaVez, p))}</span>
      </div>
      <div style="display:flex;align-items:center;gap:10px"><span class="es-rot" style="font-size:10.5px;flex:none">Night ${e.noite} of ${noites} · turn ${e.vezNaNoite}</span>
        <span style="display:flex;gap:4px" aria-hidden="true">${Array.from({ length: noites }, (_, k) => `<span style="width:18px;height:6px;border-radius:3px;background:${k < e.noite - 1 ? G.latao : k === e.noite - 1 ? G.ouroC : K.card2};${k === e.noite - 1 ? `box-shadow:0 0 8px ${G.ouro}` : ''}"></span>`).join('')}</span></div>
    </div>`;
  }

  /** Na minha vez, o que fazer na mesa (as escolhas públicas ficam lá). */
  function dicaMesa(p) {
    const eu = e.jog.angelo;
    let i = 'olho', t = '', d = '';
    if (!p) {
      if (e.giro) return '';
      t = 'Turn the telescope';
      d = `Click a space on the dial, then Aim. The 1st space is free; each extra one costs 1 florin. To move the assistant (1 ink), click it first.`;
    } else if (p.tipo === 'observar') { i = 'olho'; t = 'Choose a discovery'; d = `Click a glowing card in the sky, then Chart it.${(p.L || 1) > 1 ? ` With Observe level ${p.L}, each costs ${p.L - 1} ${p.L > 2 ? 'lenses' : 'lens'} less.` : ''}`; }
    else if (p.tipo === 'estudar') { i = 'livro'; t = `Study ${p.n > 1 ? p.n + ' spaces' : '1 space'}`; d = 'Click the tracks, at the bottom of the table, then Study. At the stars you upgrade an action.'; }
    else if (p.tipo === 'viajar') { i = 'carroca'; t = `Travel: up to ${p.max > 1 ? p.max + ' cubes' : '1 cube'}`; d = `Click the universities, then Travel. Each cube costs 1 letter (you have ${plural(eu.rec.carta, 'letter', 'letters')}).`; }
    else if (p.tipo === 'melhorar') { i = 'estrela'; t = 'A star!'; d = 'Click an action on the dial, then Upgrade. It goes up one level.'; }
    else return '';
    return `<div class="es-card" style="display:flex;gap:14px;align-items:flex-start;border-color:${K.roxo};background:${K.roxoF}">
      <span class="es-ico" style="width:42px;height:42px;border-radius:21px;flex:none">${ico(i, 24)}</span>
      <div style="min-width:0"><div class="es-rot" style="color:${K.roxoC}">At the table</div><b style="font-size:17px;display:block;margin-top:2px">${t}</b>
        <div style="font-size:13.5px;color:${K.suave};line-height:1.5;margin-top:3px">${d}</div></div></div>`;
  }

  /** Cartas: escolha de patrono (segredo, só aqui). */
  function escolhaPatrono(p, eu) {
    const fica = p.fica || 1;
    return `<div class="es-card" style="display:flex;flex-direction:column;gap:12px;border-color:${K.roxo}">
      <div><span class="es-rot">Letters · ${p.de === 'ass' ? 'your assistant' : 'your telescope'}</span>
        <h2 style="margin:4px 0 2px;font-size:22px;font-weight:800">${fica > 1 ? 'Keep 2 patrons' : 'Keep 1 patron'}</h2>
        <div style="font-size:13px;color:${K.suave};line-height:1.45">Nobody sees. Complete the task by game end to earn the points. Maximum 3 (the oldest leave).</div></div>
      <div class="es-cartas" style="justify-content:center">${(p.opcoes || []).map((o) => cartaPat(o, ` data-pat="${esc(o.id)}" aria-pressed="${selPat.includes(o.id)}" aria-label="${esc(o.nome + ': ' + o.texto + ', ' + o.pts + ' points')}"`, 'button')).join('')}</div>
      ${(eu.pat || []).length ? `<div style="font-size:12.5px;color:${K.suave}">You already have: ${(eu.pat || []).map((x) => esc(x.nome)).join(', ')}</div>` : ''}
      <button class="es-btn" id="es-ok" ${selPat.length === fica ? '' : 'disabled'} style="align-self:flex-end">${ico('carta', 20)}${selPat.length < fica ? `Pick ${fica - selPat.length}` : fica > 1 ? 'Keep these' : 'Keep this'}</button></div>`;
  }

  /** A sua mão: patronos (secretos) e descobertas, com o desenho das cartas da TV. */
  function painelMao(eu) {
    const pats = eu.pat || [];
    return `<div class="es-card">
      <div style="display:flex;justify-content:space-between;align-items:baseline"><span class="es-rot">Your patrons · secret</span><span style="font-size:12px;color:${K.suave}">${plural(eu.cubos, 'cube', 'cubes')} to travel</span></div>
      ${pats.length ? `<div class="es-cartas">${pats.map((p) => cartaPat(p)).join('')}</div>` : `<div style="font-size:13px;color:${K.suave};margin-top:8px">None yet. The Letters action gives patrons.</div>`}
      <div class="es-rot" style="margin-top:16px">Your discoveries · ${eu.desc.length}</div>
      ${eu.desc.length ? `<div class="es-cartas">${eu.desc.map(miniDesc).join('')}</div>` : `<div style="font-size:13px;color:${K.suave};margin-top:8px">None yet. Observe the sky.</div>`}
    </div>`;
  }

  // ---------- partida ----------
  function telaJogo(el, mandar) {
    const eu = e.jog.angelo;
    const minhaVez = e.vez === 'angelo', p = e.pend;
    const meuPat = !!(minhaVez && p && p.tipo === 'patrono' && Array.isArray(p.opcoes));
    const chP = meuPat ? JSON.stringify(p) : '';
    if (chP !== chavePend) { chavePend = chP; selPat = []; if (meuPat) ctxM?.painel?.(true); }
    el.innerHTML = `${CSS}${DEFS}<div class="es">
      ${topo(minhaVez, p)}
      ${meuPat ? escolhaPatrono(p, eu) : minhaVez ? dicaMesa(p) : ''}
      ${painelMao(eu)}
      ${painelDiario()}
      ${erro ? `<div class="es-toast" role="alert">${esc(erro)}</div>` : ''}
    </div>`;
    if (!meuPat) return;
    const re = () => desenhar(el, mandar);
    el.querySelectorAll('button[data-pat]').forEach((b) => (b.onclick = () => {
      const id = b.dataset.pat, fica = p.fica || 1;
      if (selPat.includes(id)) selPat = selPat.filter((x) => x !== id); else { if (selPat.length >= fica) selPat.shift(); selPat.push(id); }
      re();
    }));
    const ok = el.querySelector('#es-ok');
    if (ok) ok.onclick = () => { if (selPat.length !== (p.fica || 1)) return; mandar({ t: 'escolha', ids: selPat.slice() }); ctxM?.painel?.(false); };
  }

  function mostrarErro(el, mandar, texto) {
    erro = texto; clearTimeout(erroTimer);
    erroTimer = setTimeout(() => { erro = null; desenhar(el, mandar); }, 3400);
    desenhar(el, mandar);
  }

  function desenhar(el, mandar) {
    if (!e) { el.innerHTML = `${CSS}<div class="es" style="align-items:center;justify-content:center;color:${K.suave};font-size:15px">Joining the game…</div>`; return; }
    if (e.fase === 'inicio' || !e.jog) return telaInicio(el, mandar);
    if (e.fase === 'fim') return telaFim(el, mandar);
    telaJogo(el, mandar);
  }

  /** Clique na mesa (página da TV com ?pc=1) -> jogada. Confere tudo antes de mandar; se não dá, avisa na mão. */
  function mesa(m, ctx) {
    if (!m || !ctx) return;
    ctxM = ctx;
    const { mandar, el, painel } = ctx;
    const nao = (t) => { mostrarErro(el, mandar, t); painel?.(true); };
    if (!e) return;
    if (m.acao === 'comecar') { if (e.fase === 'inicio' || !e.jog) mandar({ t: 'comecar' }); return; }
    if (m.acao === 'nova') { if (e.fase === 'fim') { comecarDepois = true; mandar({ t: 'nova' }); } return; }
    if (e.fase !== 'jogo' || !e.jog || e.vez !== 'angelo') return;
    const eu = e.jog.angelo, p = e.pend;
    const int = (x) => Number.isInteger(x) ? x : -1;
    switch (m.acao) {
      case 'mirar': { const i = int(m.casa); if (!p && !e.giro && i >= 0 && i < 6) mandar({ t: 'olhando', tel: i }); return; }
      case 'apontar': {
        if (p || e.giro) return;
        const para = int(m.casa), ass = m.assistente == null ? eu.ass : int(m.assistente);
        if (para < 0 || para > 5 || ass < 0 || ass > 5) return;
        if (para === eu.tel) return nao('The telescope must turn at least one space.');
        if (para === ass) return nao('The telescope cannot point where your assistant is.');
        const c = custoGiro(eu.tel, para);
        if (c > eu.rec.florim) return nao(`Turning there costs ${plural(c, 'florin', 'florins')}.`);
        if (ass !== eu.ass && eu.rec.tinta < 1) return nao('Moving the assistant costs 1 ink.');
        const msg = { t: 'apontar', para };
        if (ass !== eu.ass) msg.assistente = ass;
        mandar(msg); painel?.(false); return;
      }
      case 'olhar': { const i = int(m.i); if (p?.tipo === 'observar' && p.opcoes.includes(i)) mandar({ t: 'olhando', carta: i }); return; }
      case 'anotar': {
        const i = int(m.i);
        if (p?.tipo !== 'observar') return;
        if (!p.opcoes.includes(i)) return nao('You cannot afford that discovery.');
        mandar({ t: 'escolha', i }); painel?.(false); return;
      }
      case 'pular': if (p?.tipo === 'observar') { mandar({ t: 'escolha', pular: true }); painel?.(false); } return;
      case 'estudar': {
        if (p?.tipo !== 'estudar') return;
        const ts = Array.isArray(m.trilhas) ? m.trilhas.map(String) : [];
        if (ts.length !== (p.n || 1) || ts.some((t) => !TRILHAS.some(([id]) => id === t))) return nao(`Pick ${plural(p.n || 1, 'space', 'spaces')} on the tracks.`);
        mandar({ t: 'escolha', trilhas: ts }); painel?.(false); return;
      }
      case 'viajar': {
        if (p?.tipo !== 'viajar') return;
        const us = Array.isArray(m.unis) ? m.unis.map(String) : [];
        if (us.length > (p.max || 1) || us.some((u) => !UNIS.some(([id]) => id === u))) return nao(`You can place at most ${plural(p.max || 1, 'cube', 'cubes')}.`);
        if (us.length > eu.rec.carta) return nao('Not enough letters.');
        mandar({ t: 'escolha', unis: us }); painel?.(false); return;
      }
      case 'melhorar': {
        if (p?.tipo !== 'melhorar') return;
        if (!(p.opcoes || []).includes(m.qual)) return nao('That action is already at max level.');
        mandar({ t: 'escolha', acao: m.qual }); painel?.(false); return;
      }
    }
  }

  window.nonoMaos = window.nonoMaos || {};
  window.nonoMaos.estrelas = {
    montar(el, mandar) {
      e = null; erro = null; clearTimeout(erroTimer); comecarDepois = false;
      chavePend = ''; selPat = [];
      desenhar(el, mandar);
    },
    receber(el, m, mandar, ctx) {
      if (ctx) ctxM = ctx;
      if (m.t === 'erro') { mostrarErro(el, mandar, m.texto || 'That did not work.'); ctxM?.painel?.(true); return; }
      if (m.t !== 'estado') return;
      e = m;
      // "Play again": o servidor volta pro começo; aí já começa a noite.
      if (e.fase === 'inicio' && comecarDepois) { comecarDepois = false; mandar({ t: 'comecar' }); }
      if (e.fase !== 'jogo') chavePend = '';
      desenhar(el, mandar);
    },
    mesa,
  };
})();
