// Mão do Bazar Real no PC (solo contra o Nono). A mesa da TV (?pc=1) é clicável: o mercado se escolhe lá
// (pegar / trocar / camelos) e chega aqui por mesa(msg, ctx). O painel de 620px mostra só o privado:
// a vez, a escolha pendente (troca, venda), a sua mão, seus pontos e o diário.
// Mesmas regras de botão da mão do celular (BazarTela.kt); desenho das cartas e fichas igual ao da mesa da TV.
(() => {
  const K = { fundo: '#0A0A0F', card: '#14141B', card2: '#1C1C25', borda: '#23232D', roxo: '#7B6CFF', roxoC: '#A99BFF', roxoF: '#2A2150', txt: '#F2F1F7', suave: '#9C9BB0', verde: '#3FD39A', rosa: '#FF7A90' };
  // Cores do jogo (as mesmas da TV).
  const B = { ouro: '#D9A93C', ouroC: '#F6DC8A', marfim: '#FFF1CF', tinta: '#3A1D09', magenta: '#A8204F', teal: '#1D6B72', tapete1: '#7A1238', tapete2: '#4C0A26' };
  const BENS = ['rubi', 'ouro', 'prata', 'seda', 'esp', 'couro'];
  const CARAS = ['rubi', 'ouro', 'prata'];
  const NOME = { rubi: 'Ruby', ouro: 'Gold', prata: 'Silver', seda: 'Silk', esp: 'Spices', couro: 'Leather', camelo: 'Camel' };
  const PLURAL = { rubi: 'Rubies', ouro: 'Gold', prata: 'Silver', seda: 'Silk', esp: 'Spices', couro: 'Leather', camelo: 'Camels' };
  const nq = (t, n) => `${n} ${n === 1 ? NOME[t] : PLURAL[t]}`;
  const TIPOS = {
    rubi: { il: 'ilRubi', jan: 'jRubi', mol: 'fRubi', cor: '#c21d40' },
    ouro: { il: 'ilOuro', jan: 'jOuro', mol: 'fOuro', cor: '#d9a93c' },
    prata: { il: 'ilPrata', jan: 'jPrata', mol: 'fPrata', cor: '#8b9aab' },
    seda: { il: 'ilSeda', jan: 'jSeda', mol: 'fSeda', cor: '#b02a66' },
    esp: { il: 'ilEsp', jan: 'jEsp', mol: 'fEsp', cor: '#d4692a' },
    couro: { il: 'ilCouro', jan: 'jCouro', mol: 'fCouro', cor: '#8a4f24' },
    camelo: { il: 'ilCamelo', jan: 'jCamelo', mol: 'fCamelo', cor: '#1d6b72' },
  };
  const SERIF = `'Palatino Linotype','Book Antiqua',Constantia,Georgia,serif`;
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- desenhos (copiados da mesa da TV; ids com prefixo bz- pra não colidir) ----------
  const DEFS = "<defs>\n<filter id=\"bz-papel\" x=\"0\" y=\"0\" width=\"100%\" height=\"100%\">\n<feTurbulence type=\"fractalNoise\" baseFrequency=\".9\" numOctaves=\"3\" seed=\"4\" result=\"n\"/>\n<feColorMatrix in=\"n\" type=\"matrix\" values=\"0 0 0 0 .45  0 0 0 0 .32  0 0 0 0 .15  0 0 0 .16 0\" result=\"g\"/>\n<feComposite in=\"g\" in2=\"SourceGraphic\" operator=\"in\" result=\"gg\"/>\n<feMerge><feMergeNode in=\"SourceGraphic\"/><feMergeNode in=\"gg\"/></feMerge>\n</filter>\n<filter id=\"bz-sombra\" x=\"-30%\" y=\"-30%\" width=\"160%\" height=\"160%\">\n<feDropShadow dx=\"0\" dy=\"3\" stdDeviation=\"3\" flood-color=\"#2a1405\" flood-opacity=\".45\"/>\n</filter>\n<filter id=\"bz-brilho\" x=\"-50%\" y=\"-50%\" width=\"200%\" height=\"200%\">\n<feGaussianBlur stdDeviation=\"6\"/>\n</filter>\n<linearGradient id=\"bz-gOuroBorda\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\">\n<stop offset=\"0\" stop-color=\"#fbe8a6\"/><stop offset=\".35\" stop-color=\"#d9a93c\"/>\n<stop offset=\".65\" stop-color=\"#9a6d18\"/><stop offset=\"1\" stop-color=\"#f0cf72\"/>\n</linearGradient>\n<linearGradient id=\"bz-gOuroTxt\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\">\n<stop offset=\"0\" stop-color=\"#fff4c4\"/><stop offset=\".45\" stop-color=\"#f1c75a\"/>\n<stop offset=\".55\" stop-color=\"#c38b22\"/><stop offset=\"1\" stop-color=\"#f6d77c\"/>\n</linearGradient>\n<linearGradient id=\"bz-gPapel\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\">\n<stop offset=\"0\" stop-color=\"#fbf2dd\"/><stop offset=\"1\" stop-color=\"#ecd9b2\"/>\n</linearGradient>\n<radialGradient id=\"bz-jRubi\" cx=\".5\" cy=\".55\" r=\".7\"><stop offset=\"0\" stop-color=\"#ffd9df\"/><stop offset=\"1\" stop-color=\"#e07a8c\"/></radialGradient>\n<radialGradient id=\"bz-jOuro\" cx=\".5\" cy=\".55\" r=\".7\"><stop offset=\"0\" stop-color=\"#fff3c9\"/><stop offset=\"1\" stop-color=\"#e6bb55\"/></radialGradient>\n<radialGradient id=\"bz-jPrata\" cx=\".5\" cy=\".55\" r=\".7\"><stop offset=\"0\" stop-color=\"#ffffff\"/><stop offset=\"1\" stop-color=\"#a9b6c4\"/></radialGradient>\n<radialGradient id=\"bz-jSeda\" cx=\".5\" cy=\".55\" r=\".7\"><stop offset=\"0\" stop-color=\"#ffe0ee\"/><stop offset=\"1\" stop-color=\"#c24f85\"/></radialGradient>\n<radialGradient id=\"bz-jEsp\" cx=\".5\" cy=\".55\" r=\".7\"><stop offset=\"0\" stop-color=\"#ffe6c2\"/><stop offset=\"1\" stop-color=\"#e0833a\"/></radialGradient>\n<radialGradient id=\"bz-jCouro\" cx=\".5\" cy=\".55\" r=\".7\"><stop offset=\"0\" stop-color=\"#f4dcc0\"/><stop offset=\"1\" stop-color=\"#a86b3c\"/></radialGradient>\n<radialGradient id=\"bz-jCamelo\" cx=\".5\" cy=\".6\" r=\".75\"><stop offset=\"0\" stop-color=\"#fff0c8\"/><stop offset=\".6\" stop-color=\"#f3b65a\"/><stop offset=\"1\" stop-color=\"#c8643a\"/></radialGradient>\n<linearGradient id=\"bz-mOuro\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#fff1b0\"/><stop offset=\".4\" stop-color=\"#e8b43c\"/><stop offset=\"1\" stop-color=\"#94620f\"/></linearGradient>\n<linearGradient id=\"bz-mOuroLado\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#c68a1c\"/><stop offset=\"1\" stop-color=\"#7a4f0b\"/></linearGradient>\n<linearGradient id=\"bz-mPrata\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"0\"><stop offset=\"0\" stop-color=\"#6f7d8c\"/><stop offset=\".3\" stop-color=\"#f4f7fa\"/><stop offset=\".55\" stop-color=\"#b9c4cf\"/><stop offset=\".8\" stop-color=\"#e6ebf0\"/><stop offset=\"1\" stop-color=\"#5f6c7a\"/></linearGradient>\n<linearGradient id=\"bz-mCouro\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#b8743c\"/><stop offset=\"1\" stop-color=\"#6e3d1a\"/></linearGradient>\n<linearGradient id=\"bz-mCamelo\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#e2b071\"/><stop offset=\"1\" stop-color=\"#a9703a\"/></linearGradient>\n<linearGradient id=\"bz-mLatao\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#f3cf73\"/><stop offset=\"1\" stop-color=\"#8d5e12\"/></linearGradient>\n<linearGradient id=\"bz-fRubi\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#8e1432\"/><stop offset=\"1\" stop-color=\"#4c0717\"/></linearGradient>\n<linearGradient id=\"bz-fOuro\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#9a6a12\"/><stop offset=\"1\" stop-color=\"#583a05\"/></linearGradient>\n<linearGradient id=\"bz-fPrata\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#5d6b7d\"/><stop offset=\"1\" stop-color=\"#2d3644\"/></linearGradient>\n<linearGradient id=\"bz-fSeda\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#8d1e5a\"/><stop offset=\"1\" stop-color=\"#4a0b2e\"/></linearGradient>\n<linearGradient id=\"bz-fEsp\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#b4521a\"/><stop offset=\"1\" stop-color=\"#622707\"/></linearGradient>\n<linearGradient id=\"bz-fCouro\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#6e3f1d\"/><stop offset=\"1\" stop-color=\"#3a1d09\"/></linearGradient>\n<linearGradient id=\"bz-fCamelo\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#1d6b72\"/><stop offset=\"1\" stop-color=\"#0b3439\"/></linearGradient>\n<pattern id=\"bz-padJali\" width=\"60\" height=\"60\" patternUnits=\"userSpaceOnUse\">\n<path d=\"M30 0 L60 30 L30 60 L0 30 Z\" fill=\"none\" stroke=\"#f6dc8a\" stroke-width=\"1.2\"/>\n<circle cx=\"30\" cy=\"30\" r=\"9\" fill=\"none\" stroke=\"#f6dc8a\" stroke-width=\"1.2\"/>\n<path d=\"M30 21 Q34 30 30 39 Q26 30 30 21 Z M21 30 Q30 26 39 30 Q30 34 21 30Z\" fill=\"none\" stroke=\"#f6dc8a\" stroke-width=\"1\"/>\n<circle cx=\"0\" cy=\"0\" r=\"4\" fill=\"none\" stroke=\"#f6dc8a\"/><circle cx=\"60\" cy=\"0\" r=\"4\" fill=\"none\" stroke=\"#f6dc8a\"/>\n<circle cx=\"0\" cy=\"60\" r=\"4\" fill=\"none\" stroke=\"#f6dc8a\"/><circle cx=\"60\" cy=\"60\" r=\"4\" fill=\"none\" stroke=\"#f6dc8a\"/>\n</pattern>\n<pattern id=\"bz-padBorda\" width=\"14\" height=\"10\" patternUnits=\"userSpaceOnUse\">\n<path d=\"M0 10 L7 2 L14 10\" fill=\"none\" stroke=\"#d9a93c\" stroke-width=\"1.2\"/>\n<circle cx=\"7\" cy=\"7\" r=\"1.3\" fill=\"#d9a93c\"/>\n</pattern>\n<pattern id=\"bz-padVerso\" width=\"40\" height=\"40\" patternUnits=\"userSpaceOnUse\">\n<path d=\"M20 0 Q26 14 40 20 Q26 26 20 40 Q14 26 0 20 Q14 14 20 0Z\" fill=\"none\" stroke=\"#d9a93c\" stroke-width=\"1\" opacity=\".55\"/>\n<circle cx=\"20\" cy=\"20\" r=\"2\" fill=\"#d9a93c\" opacity=\".7\"/>\n</pattern>\n<g id=\"bz-ilRubi\">\n<ellipse cx=\"0\" cy=\"48\" rx=\"46\" ry=\"7\" fill=\"#5a0a1c\" opacity=\".25\"/>\n<polygon points=\"-48,-14 -30,-36 30,-36 48,-14 0,46\" fill=\"#9b1030\"/>\n<polygon points=\"-30,-36 -14,-14 -48,-14\" fill=\"#ff8aa0\"/>\n<polygon points=\"-30,-36 30,-36 14,-14 -14,-14\" fill=\"#ffb3c1\"/>\n<polygon points=\"30,-36 48,-14 14,-14\" fill=\"#e2485f\"/>\n<polygon points=\"-48,-14 -14,-14 0,46\" fill=\"#d32a4b\"/>\n<polygon points=\"-14,-14 14,-14 0,46\" fill=\"#f04f6c\"/>\n<polygon points=\"14,-14 48,-14 0,46\" fill=\"#7d0a24\"/>\n<polygon points=\"-14,-14 -6,4 0,46\" fill=\"#b9183b\" opacity=\".7\"/>\n<polygon points=\"14,-14 6,4 0,46\" fill=\"#a0102f\" opacity=\".7\"/>\n<polygon points=\"-48,-14 -30,-36 30,-36 48,-14 0,46\" fill=\"none\" stroke=\"#4d0614\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/>\n<path d=\"M-22 -30 L22 -30\" stroke=\"#fff\" stroke-width=\"2\" opacity=\".7\" stroke-linecap=\"round\"/>\n<path d=\"M-34 -24 l8 0 M-30 -28 l0 8\" stroke=\"#fff\" stroke-width=\"2.2\" stroke-linecap=\"round\"/>\n<path d=\"M38 -44 l0 12 M32 -38 l12 0\" stroke=\"#fff\" stroke-width=\"2\" stroke-linecap=\"round\" opacity=\".9\"/>\n<g transform=\"translate(-44,30) scale(.32)\"><polygon points=\"-48,-14 -30,-36 30,-36 48,-14 0,46\" fill=\"#c21d40\" stroke=\"#4d0614\" stroke-width=\"4\"/><polygon points=\"-30,-36 30,-36 14,-14 -14,-14\" fill=\"#ffb3c1\"/></g>\n<g transform=\"translate(46,34) scale(.26)\"><polygon points=\"-48,-14 -30,-36 30,-36 48,-14 0,46\" fill=\"#c21d40\" stroke=\"#4d0614\" stroke-width=\"4\"/><polygon points=\"-30,-36 30,-36 14,-14 -14,-14\" fill=\"#ffb3c1\"/></g>\n</g>\n<g id=\"bz-ilOuro\">\n<ellipse cx=\"0\" cy=\"46\" rx=\"54\" ry=\"8\" fill=\"#5a3a05\" opacity=\".25\"/>\n<polygon points=\"-50,24 -36,4 18,4 32,24\" fill=\"url(#bz-mOuro)\" stroke=\"#6a4507\" stroke-width=\"1.5\"/>\n<polygon points=\"-50,24 32,24 32,38 -50,38\" fill=\"url(#bz-mOuroLado)\" stroke=\"#6a4507\" stroke-width=\"1.5\"/>\n<path d=\"M-30 14 L12 14\" stroke=\"#fff6c8\" stroke-width=\"2\" opacity=\".7\"/>\n<text x=\"-9\" y=\"20\" font-family=\"Palatino Linotype,serif\" font-size=\"9\" fill=\"#8a5c0c\" text-anchor=\"middle\" letter-spacing=\"1\">24K</text>\n<g transform=\"translate(30,0)\">\n<rect x=\"-20\" y=\"10\" width=\"40\" height=\"26\" fill=\"url(#bz-mOuroLado)\"/>\n<path d=\"M-20 16 h40 M-20 22 h40 M-20 28 h40\" stroke=\"#5c3b06\" stroke-width=\"1\" opacity=\".6\"/>\n<ellipse cx=\"0\" cy=\"36\" rx=\"20\" ry=\"6\" fill=\"#7a4f0b\"/>\n<ellipse cx=\"0\" cy=\"10\" rx=\"20\" ry=\"6\" fill=\"url(#bz-mOuro)\" stroke=\"#6a4507\" stroke-width=\"1.2\"/>\n<ellipse cx=\"0\" cy=\"10\" rx=\"13\" ry=\"3.6\" fill=\"none\" stroke=\"#9a6a12\" stroke-width=\"1\"/>\n</g>\n<g transform=\"translate(-8,-22)\">\n<circle r=\"26\" fill=\"#9a6a12\"/>\n<circle r=\"24\" fill=\"url(#bz-mOuro)\" stroke=\"#6a4507\" stroke-width=\"1.4\"/>\n<circle r=\"18\" fill=\"none\" stroke=\"#9a6a12\" stroke-width=\"1.2\"/>\n<path d=\"M0 -12 C6 -6 6 2 0 10 C-6 2 -6 -6 0 -12Z\" fill=\"#b5801e\"/>\n<path d=\"M-10 0 C-4 -3 4 -3 10 0 C4 3 -4 3 -10 0Z\" fill=\"#b5801e\"/>\n<circle r=\"3\" fill=\"#fff1b0\"/>\n<path d=\"M-15 -15 A21 21 0 0 1 4 -21\" stroke=\"#fff\" stroke-width=\"2.4\" fill=\"none\" opacity=\".7\" stroke-linecap=\"round\"/>\n</g>\n<path d=\"M38 -34 l0 10 M33 -29 l10 0\" stroke=\"#fff\" stroke-width=\"2\" stroke-linecap=\"round\"/>\n</g>\n<g id=\"bz-ilPrata\">\n<ellipse cx=\"0\" cy=\"48\" rx=\"50\" ry=\"7\" fill=\"#2c3440\" opacity=\".25\"/>\n<ellipse cx=\"0\" cy=\"40\" rx=\"50\" ry=\"9\" fill=\"#5f6c7a\"/>\n<ellipse cx=\"0\" cy=\"37\" rx=\"50\" ry=\"9\" fill=\"url(#bz-mPrata)\" stroke=\"#4a5563\" stroke-width=\"1.2\"/>\n<ellipse cx=\"0\" cy=\"37\" rx=\"40\" ry=\"6\" fill=\"none\" stroke=\"#7d8a98\" stroke-width=\"1\" stroke-dasharray=\"3 3\"/>\n<path d=\"M-9 -38 L9 -38 L7 -28 C20 -22 26 -6 24 10 C22 26 12 34 0 34 C-12 34 -22 26 -24 10 C-26 -6 -20 -22 -7 -28 Z\" fill=\"url(#bz-mPrata)\" stroke=\"#46515f\" stroke-width=\"1.6\"/>\n<path d=\"M24 -2 C34 -6 40 -16 46 -30 L40 -30 C36 -20 30 -14 24 -12\" fill=\"url(#bz-mPrata)\" stroke=\"#46515f\" stroke-width=\"1.4\"/>\n<path d=\"M-22 -10 C-40 -14 -42 18 -20 20\" fill=\"none\" stroke=\"#46515f\" stroke-width=\"6\"/>\n<path d=\"M-22 -10 C-40 -14 -42 18 -20 20\" fill=\"none\" stroke=\"#dfe6ed\" stroke-width=\"3\"/>\n<ellipse cx=\"0\" cy=\"-38\" rx=\"11\" ry=\"3.5\" fill=\"#cfd8e1\" stroke=\"#46515f\" stroke-width=\"1.2\"/>\n<path d=\"M0 -4 C5 2 5 10 0 16 C-5 10 -5 2 0 -4Z M0 16 C-6 10 -14 8 -18 10 C-14 16 -6 18 0 16Z M0 16 C6 10 14 8 18 10 C14 16 6 18 0 16Z\" fill=\"none\" stroke=\"#5d6a78\" stroke-width=\"1.3\"/>\n<path d=\"M-20 -6 h40 M-20 18 h40\" stroke=\"#5d6a78\" stroke-width=\"1\" stroke-dasharray=\"2 2\"/>\n<path d=\"M-10 -20 C-14 -8 -14 6 -10 22\" stroke=\"#fff\" stroke-width=\"3\" fill=\"none\" opacity=\".75\" stroke-linecap=\"round\"/>\n<path d=\"M36 -44 l0 10 M31 -39 l10 0\" stroke=\"#fff\" stroke-width=\"2\" stroke-linecap=\"round\"/>\n</g>\n<g id=\"bz-ilSeda\">\n<ellipse cx=\"0\" cy=\"48\" rx=\"54\" ry=\"7\" fill=\"#4a0b2e\" opacity=\".25\"/>\n<g transform=\"translate(-24,26)\">\n<rect x=\"-26\" y=\"-14\" width=\"52\" height=\"28\" fill=\"#1d6b72\"/>\n<path d=\"M-26 -6 h52 M-26 6 h52\" stroke=\"#f1c75a\" stroke-width=\"2\"/>\n<path d=\"M-26 0 h52\" stroke=\"#7fd0c9\" stroke-width=\"1\" stroke-dasharray=\"3 3\"/>\n<ellipse cx=\"26\" cy=\"0\" rx=\"7\" ry=\"14\" fill=\"#13484d\"/>\n<ellipse cx=\"26\" cy=\"0\" rx=\"3\" ry=\"6\" fill=\"#0a2a2d\"/>\n<rect x=\"-26\" y=\"-14\" width=\"52\" height=\"28\" fill=\"none\" stroke=\"#0a2a2d\" stroke-width=\"1.2\"/>\n</g>\n<g transform=\"translate(28,26)\">\n<rect x=\"-26\" y=\"-14\" width=\"52\" height=\"28\" fill=\"#e9a23b\"/>\n<path d=\"M-20 -14 v28 M-8 -14 v28 M4 -14 v28 M16 -14 v28\" stroke=\"#a8204f\" stroke-width=\"2.4\"/>\n<ellipse cx=\"26\" cy=\"0\" rx=\"7\" ry=\"14\" fill=\"#b87414\"/>\n<ellipse cx=\"26\" cy=\"0\" rx=\"3\" ry=\"6\" fill=\"#6e420a\"/>\n<rect x=\"-26\" y=\"-14\" width=\"52\" height=\"28\" fill=\"none\" stroke=\"#6e420a\" stroke-width=\"1.2\"/>\n</g>\n<g transform=\"translate(0,-4)\">\n<path d=\"M22 12 C36 22 48 18 52 34 L40 40 C38 28 30 26 18 16Z\" fill=\"#c2306d\" stroke=\"#5a0a32\" stroke-width=\"1.1\"/>\n<rect x=\"-28\" y=\"-15\" width=\"56\" height=\"30\" fill=\"#c2306d\"/>\n<path d=\"M-28 -15 h56 v30 h-56z\" fill=\"none\" stroke=\"#5a0a32\" stroke-width=\"1.2\"/>\n<g fill=\"#f6dc8a\">\n<circle cx=\"-18\" cy=\"-6\" r=\"2\"/><circle cx=\"-6\" cy=\"-6\" r=\"2\"/><circle cx=\"6\" cy=\"-6\" r=\"2\"/><circle cx=\"18\" cy=\"-6\" r=\"2\"/>\n<circle cx=\"-12\" cy=\"4\" r=\"2\"/><circle cx=\"0\" cy=\"4\" r=\"2\"/><circle cx=\"12\" cy=\"4\" r=\"2\"/>\n</g>\n<path d=\"M-28 11 h56\" stroke=\"#f6dc8a\" stroke-width=\"1.6\"/>\n<ellipse cx=\"28\" cy=\"0\" rx=\"7.5\" ry=\"15\" fill=\"#8d1e5a\" stroke=\"#5a0a32\" stroke-width=\"1.1\"/>\n<ellipse cx=\"28\" cy=\"0\" rx=\"3\" ry=\"6.5\" fill=\"#4a0b2e\"/>\n<path d=\"M-24 -11 h40\" stroke=\"#fff\" stroke-width=\"2\" opacity=\".5\" stroke-linecap=\"round\"/>\n</g>\n<g transform=\"translate(-40,-24)\"><path d=\"M0 -10 v8\" stroke=\"#d9a93c\" stroke-width=\"1.5\"/><circle cy=\"-1\" r=\"3\" fill=\"#d9a93c\"/><path d=\"M-4 1 L-5 14 M-2 1 L-2 15 M0 1 L0 16 M2 1 L2 15 M4 1 L5 14\" stroke=\"#d9a93c\" stroke-width=\"1.3\"/></g>\n</g>\n<g id=\"bz-ilEsp\">\n<ellipse cx=\"0\" cy=\"48\" rx=\"56\" ry=\"7\" fill=\"#622707\" opacity=\".25\"/>\n<g transform=\"translate(0,-8)\">\n<path d=\"M-22 4 Q-20 -26 0 -30 Q20 -26 22 4 Z\" fill=\"#f2b51c\"/>\n<path d=\"M-10 -20 Q0 -28 8 -22\" stroke=\"#ffe27a\" stroke-width=\"2\" fill=\"none\"/>\n<path d=\"M-26 2 h52 Q24 22 0 24 Q-24 22 -26 2Z\" fill=\"url(#bz-mLatao)\" stroke=\"#6a4507\" stroke-width=\"1.2\"/>\n<ellipse cx=\"0\" cy=\"2\" rx=\"26\" ry=\"4\" fill=\"#f6dc8a\" stroke=\"#6a4507\" stroke-width=\"1\"/>\n</g>\n<g transform=\"translate(-30,20)\">\n<path d=\"M-20 2 Q-18 -24 0 -28 Q18 -24 20 2 Z\" fill=\"#c62b1d\"/>\n<path d=\"M-8 -18 Q0 -25 6 -20\" stroke=\"#ff7a5c\" stroke-width=\"2\" fill=\"none\"/>\n<g fill=\"#7a120a\"><circle cx=\"-6\" cy=\"-8\" r=\"1.3\"/><circle cx=\"4\" cy=\"-12\" r=\"1.3\"/><circle cx=\"8\" cy=\"-4\" r=\"1.3\"/><circle cx=\"-10\" cy=\"-2\" r=\"1.3\"/></g>\n<path d=\"M-24 0 h48 Q22 20 0 22 Q-22 20 -24 0Z\" fill=\"url(#bz-mLatao)\" stroke=\"#6a4507\" stroke-width=\"1.2\"/>\n<ellipse cx=\"0\" cy=\"0\" rx=\"24\" ry=\"4\" fill=\"#f6dc8a\" stroke=\"#6a4507\" stroke-width=\"1\"/>\n<path d=\"M-16 10 h32\" stroke=\"#6a4507\" stroke-width=\"1\" stroke-dasharray=\"2 2\"/>\n</g>\n<g transform=\"translate(30,20)\">\n<path d=\"M-20 2 Q-18 -22 0 -26 Q18 -22 20 2 Z\" fill=\"#8a4a1c\"/>\n<path d=\"M-12 -6 l20 -8 M-10 -1 l22 -8\" stroke=\"#5a2c0c\" stroke-width=\"3\" stroke-linecap=\"round\"/>\n<path d=\"M-24 0 h48 Q22 20 0 22 Q-22 20 -24 0Z\" fill=\"url(#bz-mLatao)\" stroke=\"#6a4507\" stroke-width=\"1.2\"/>\n<ellipse cx=\"0\" cy=\"0\" rx=\"24\" ry=\"4\" fill=\"#f6dc8a\" stroke=\"#6a4507\" stroke-width=\"1\"/>\n<path d=\"M-16 10 h32\" stroke=\"#6a4507\" stroke-width=\"1\" stroke-dasharray=\"2 2\"/>\n</g>\n<g transform=\"translate(46,-26)\" fill=\"#6e3410\" stroke=\"#3a1a06\" stroke-width=\".8\">\n<path d=\"M0 -9 L2 -2 L9 0 L2 2 L0 9 L-2 2 L-9 0 L-2 -2Z\"/><path d=\"M6 -6 L1.5 -1 M-6 6 L-1.5 1 M6 6 L1.5 1 M-6 -6 L-1.5 -1\" stroke-width=\"2.5\"/>\n</g>\n<g transform=\"translate(-48,-22) rotate(20)\"><ellipse rx=\"3\" ry=\"7\" fill=\"#e94b2a\"/><path d=\"M0 -7 q2 -4 5 -4\" stroke=\"#3a7a2a\" stroke-width=\"1.6\" fill=\"none\"/></g>\n</g>\n<g id=\"bz-ilCouro\">\n<ellipse cx=\"0\" cy=\"48\" rx=\"50\" ry=\"7\" fill=\"#3a1d09\" opacity=\".25\"/>\n<path d=\"M-38 -8 Q-40 40 -30 42 L30 42 Q40 40 38 -8 Z\" fill=\"url(#bz-mCouro)\" stroke=\"#3a1d09\" stroke-width=\"1.6\"/>\n<path d=\"M-34 -4 Q-36 36 -27 38 L27 38 Q36 36 34 -4\" fill=\"none\" stroke=\"#e8c39a\" stroke-width=\"1.2\" stroke-dasharray=\"3 3\"/>\n<path d=\"M-26 -10 C-26 -46 26 -46 26 -10\" fill=\"none\" stroke=\"#3a1d09\" stroke-width=\"8\"/>\n<path d=\"M-26 -10 C-26 -46 26 -46 26 -10\" fill=\"none\" stroke=\"#9a5a2a\" stroke-width=\"5\"/>\n<path d=\"M-40 -10 L40 -10 L36 14 Q0 26 -36 14 Z\" fill=\"#8a4f24\" stroke=\"#3a1d09\" stroke-width=\"1.6\"/>\n<path d=\"M-35 -6 L35 -6 L32 11 Q0 22 -32 11 Z\" fill=\"none\" stroke=\"#e8c39a\" stroke-width=\"1.1\" stroke-dasharray=\"3 3\"/>\n<path d=\"M-14 2 Q0 -6 14 2 Q0 10 -14 2Z\" fill=\"none\" stroke=\"#5a2c0c\" stroke-width=\"1.4\"/>\n<rect x=\"-7\" y=\"12\" width=\"14\" height=\"16\" rx=\"3\" fill=\"url(#bz-mLatao)\" stroke=\"#5a3a05\" stroke-width=\"1.2\"/>\n<rect x=\"-3\" y=\"16\" width=\"6\" height=\"8\" rx=\"1.5\" fill=\"#5a3a05\"/>\n<path d=\"M-30 -4 Q-20 -8 -10 -6\" stroke=\"#f0c896\" stroke-width=\"2\" fill=\"none\" opacity=\".6\" stroke-linecap=\"round\"/>\n<path d=\"M40 24 C52 26 54 38 46 46\" fill=\"none\" stroke=\"#6e3d1a\" stroke-width=\"4\" stroke-linecap=\"round\"/>\n</g>\n<g id=\"bz-ilCamelo\">\n<ellipse cx=\"0\" cy=\"50\" rx=\"56\" ry=\"6\" fill=\"#5a2a0c\" opacity=\".3\"/>\n<g fill=\"#8d5a2a\">\n<path d=\"M-30 14 L-27 50 L-22 50 L-22 14Z\"/><path d=\"M24 14 L28 50 L33 50 L31 14Z\"/>\n</g>\n<path d=\"M-48 10 C-50 -4 -40 -12 -30 -12 C-24 -38 4 -40 12 -14 C20 -12 28 -8 32 -2 C34 -14 36 -28 44 -36 C48 -40 56 -40 60 -36 L66 -33 C68 -31 67 -28 64 -28 L58 -27 C54 -20 50 -4 44 8 C40 16 32 18 22 18 L-36 18 C-44 18 -48 16 -48 10Z\" fill=\"url(#bz-mCamelo)\" stroke=\"#5a3412\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/>\n<g fill=\"url(#bz-mCamelo)\" stroke=\"#5a3412\" stroke-width=\"1.2\">\n<path d=\"M-40 14 L-38 50 L-32 50 L-33 14Z\"/><path d=\"M14 14 L16 50 L22 50 L22 14Z\"/>\n</g>\n<g fill=\"#3a1d09\"><rect x=\"-39\" y=\"49\" width=\"8\" height=\"3\" rx=\"1\"/><rect x=\"15\" y=\"49\" width=\"8\" height=\"3\" rx=\"1\"/><rect x=\"-28\" y=\"49\" width=\"7\" height=\"3\" rx=\"1\"/><rect x=\"27\" y=\"49\" width=\"7\" height=\"3\" rx=\"1\"/></g>\n<path d=\"M-48 2 C-54 8 -54 16 -52 22\" stroke=\"#5a3412\" stroke-width=\"2.4\" fill=\"none\" stroke-linecap=\"round\"/>\n<path d=\"M-30 -10 C-24 -30 4 -32 10 -12 L14 8 L-32 8 Z\" fill=\"#a8204f\" stroke=\"#4a0b2e\" stroke-width=\"1.2\"/>\n<path d=\"M-31 -2 L13 -2\" stroke=\"#f1c75a\" stroke-width=\"2.4\"/>\n<path d=\"M-32 5 L14 5\" stroke=\"#1d6b72\" stroke-width=\"2.2\"/>\n<path d=\"M-26 -14 C-20 -26 2 -28 7 -14\" stroke=\"#f1c75a\" stroke-width=\"1.6\" fill=\"none\" stroke-dasharray=\"2 3\"/>\n<g fill=\"#f1c75a\"><circle cx=\"-30\" cy=\"12\" r=\"2.2\"/><circle cx=\"-20\" cy=\"12\" r=\"2.2\"/><circle cx=\"-10\" cy=\"12\" r=\"2.2\"/><circle cx=\"0\" cy=\"12\" r=\"2.2\"/><circle cx=\"10\" cy=\"12\" r=\"2.2\"/></g>\n<path d=\"M58 -30 C50 -24 40 -14 34 -4\" stroke=\"#a8204f\" stroke-width=\"1.6\" fill=\"none\"/>\n<circle cx=\"56\" cy=\"-33\" r=\"1.8\" fill=\"#2a1405\"/>\n<path d=\"M60 -38 l2 -5 l3 4\" fill=\"#c8945a\" stroke=\"#5a3412\" stroke-width=\"1\"/>\n<path d=\"M-20 -30 C-10 -36 2 -34 6 -26\" stroke=\"#fff3d8\" stroke-width=\"2\" fill=\"none\" opacity=\".55\" stroke-linecap=\"round\"/>\n</g>\n<g id=\"bz-roseta\">\n<g fill=\"none\" stroke=\"#b7882a\" stroke-width=\"1\">\n<circle r=\"7\"/><circle r=\"3\" fill=\"#b7882a\"/>\n<path d=\"M0 -12 Q4 -7 0 -3 Q-4 -7 0 -12Z M0 12 Q4 7 0 3 Q-4 7 0 12Z M-12 0 Q-7 4 -3 0 Q-7 -4 -12 0Z M12 0 Q7 4 3 0 Q7 -4 12 0Z\"/>\n</g>\n</g>\n<g id=\"bz-elefante\">\n<path d=\"M-14 6 C-16 -6 -8 -14 2 -14 C10 -14 16 -8 16 0 L16 4 C20 4 22 8 20 14 C19 10 17 9 15 9 L14 14 L10 14 L10 8 L-4 8 L-4 14 L-8 14 L-8 8 C-12 10 -14 9 -14 6Z\" fill=\"currentColor\"/>\n<path d=\"M-6 -10 C-12 -10 -14 -2 -8 0\" fill=\"none\" stroke=\"#7a0f12\" stroke-width=\"1.4\"/>\n<circle cx=\"9\" cy=\"-4\" r=\"1.2\" fill=\"#7a0f12\"/>\n</g>\n</defs>";
  const ARCO = 'M28 170 V86 C28 62 44 50 62 44 C80 38 92 30 100 16 C108 30 120 38 138 44 C156 50 172 62 172 86 V170 Z';
  function carta(tipo, w) {
    const t = TIPOS[tipo], h = Math.round(w * 1.5), nome = NOME[tipo];
    return `<svg width="${Math.round(w)}" height="${h}" viewBox="0 0 200 300" style="display:block" aria-hidden="true">
      <rect x="1" y="1" width="198" height="298" rx="16" fill="url(#bz-${t.mol})"/>
      <rect x="4" y="4" width="192" height="292" rx="13" fill="none" stroke="url(#bz-gOuroBorda)" stroke-width="2.5"/>
      <rect x="10" y="10" width="180" height="280" rx="10" fill="url(#bz-gPapel)"/>
      <rect x="14" y="14" width="172" height="272" rx="8" fill="none" stroke="${t.cor}" stroke-width="1" opacity=".55"/>
      <path d="${ARCO}" fill="url(#bz-${t.jan})"/><path d="${ARCO}" fill="url(#bz-padJali)" opacity=".12"/>
      <g transform="translate(100,112)" filter="url(#bz-sombra)"><use href="#bz-${t.il}"/></g>
      <path d="${ARCO}" fill="none" stroke="url(#bz-gOuroBorda)" stroke-width="3.2"/>
      <circle cx="100" cy="11" r="4" fill="url(#bz-gOuroBorda)"/>
      <rect x="28" y="170" width="144" height="8" fill="url(#bz-gOuroBorda)"/>
      <rect x="22" y="190" width="156" height="40" rx="6" fill="url(#bz-${t.mol})"/>
      <rect x="25" y="193" width="150" height="34" rx="4" fill="none" stroke="url(#bz-gOuroBorda)" stroke-width="1.2"/>
      <path d="M22 210 l-8 -8 v16z M178 210 l8 -8 v16z" fill="url(#bz-${t.mol})"/>
      <text x="100" y="218" text-anchor="middle" font-family="${SERIF.replace(/'/g, '')}" font-size="${nome.length > 8 ? 19 : 23}" letter-spacing="2.5" fill="#fbe8a6" style="font-variant:small-caps">${nome}</text>
      <g transform="translate(100,256)"><use href="#bz-roseta"/></g>
      <path d="M36 256 H80 M120 256 H164" stroke="#b7882a" stroke-width="1"/>
      <g transform="translate(30,30)"><circle r="11" fill="url(#bz-${t.mol})" stroke="url(#bz-gOuroBorda)" stroke-width="2"/><g transform="scale(.16)"><use href="#bz-${t.il}"/></g></g>
      <g transform="translate(170,30)"><circle r="11" fill="url(#bz-${t.mol})" stroke="url(#bz-gOuroBorda)" stroke-width="2"/><g transform="scale(.16)"><use href="#bz-${t.il}"/></g></g>
    </svg>`;
  }
  function verso(w) {
    return `<svg width="${Math.round(w)}" height="${Math.round(w * 1.5)}" viewBox="0 0 200 300" style="display:block" aria-hidden="true">
      <rect x="1" y="1" width="198" height="298" rx="16" fill="#24153f"/>
      <rect x="4" y="4" width="192" height="292" rx="13" fill="none" stroke="url(#bz-gOuroBorda)" stroke-width="2.5"/>
      <rect x="12" y="12" width="176" height="276" rx="9" fill="#33205a"/><rect x="12" y="12" width="176" height="276" rx="9" fill="url(#bz-padVerso)"/>
      <g transform="translate(100,150)"><circle r="58" fill="#24153f" stroke="url(#bz-gOuroBorda)" stroke-width="3"/>
      ${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path transform="rotate(${a})" d="M0 -46 Q9 -30 0 -18 Q-9 -30 0 -46Z" fill="#a8204f" stroke="#f1c75a" stroke-width="1.2"/>`).join('')}
      <circle r="16" fill="url(#bz-gOuroBorda)"/></g></svg>`;
  }
  function ficha(tipo, valor, d) {
    const t = TIPOS[tipo];
    return `<svg width="${d}" height="${d}" viewBox="-50 -50 100 100" style="display:block;flex:none" aria-hidden="true">
      <circle r="48" fill="url(#bz-gOuroBorda)"/><circle r="44" fill="${t.cor}"/><circle r="44" fill="url(#bz-padVerso)" opacity=".35"/>
      <circle r="36" fill="url(#bz-${t.mol})" stroke="#fbe8a6" stroke-width="1.2" stroke-dasharray="2 3"/>
      <g transform="translate(0,-20) scale(.2)"><use href="#bz-${t.il}"/></g>
      <text y="26" text-anchor="middle" font-family="Palatino Linotype,serif" font-weight="bold" font-size="36" fill="#fff4cf" stroke="#3a1d09" stroke-width=".8">${valor}</text></svg>`;
  }
  function fichaBonus(n, d, rotulo = '?') {
    const cores = { 3: '#1d6b72', 4: '#6a2c8c', 5: '#a8204f' };
    return `<svg width="${d}" height="${d}" viewBox="-50 -50 100 100" style="display:block;flex:none" aria-hidden="true">
      <path d="M0 -48 L34 -34 L48 0 L34 34 L0 48 L-34 34 L-48 0 L-34 -34Z" fill="url(#bz-gOuroBorda)"/>
      <path d="M0 -42 L30 -30 L42 0 L30 30 L0 42 L-30 30 L-42 0 L-30 -30Z" fill="${cores[n] || '#6a2c8c'}"/>
      <text y="14" text-anchor="middle" font-family="Palatino Linotype,serif" font-weight="bold" font-size="40" fill="#fff4cf">${rotulo}</text></svg>`;
  }
  function selo(d, apagado) {
    return `<svg width="${d}" height="${d}" viewBox="-50 -50 100 100" style="display:block;flex:none;${apagado ? 'opacity:.25;filter:grayscale(1)' : ''}" aria-hidden="true">
      <path d="M0 -46 C10 -48 14 -40 22 -40 C32 -42 34 -32 40 -26 C48 -20 42 -10 46 0 C48 10 40 14 40 22 C42 32 32 34 26 40 C20 48 10 42 0 46 C-10 48 -14 40 -22 40 C-32 42 -34 32 -40 26 C-48 20 -42 10 -46 0 C-48 -10 -40 -14 -40 -22 C-42 -32 -32 -34 -26 -40 C-20 -48 -10 -42 0 -46Z" fill="#9c1a22"/>
      <circle r="34" fill="#b8242d" stroke="#6e0f14" stroke-width="2"/><circle r="28" fill="none" stroke="#e8696f" stroke-width="1" stroke-dasharray="2 2"/>
      <g transform="translate(0,-4) scale(1.2)" style="color:#f6c9a0"><use href="#bz-elefante"/></g>
      <path d="M-22 18 Q0 26 22 18" fill="none" stroke="#f6c9a0" stroke-width="1.2"/></svg>`;
  }
  const ICO = {
    check: '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="#3A1D09" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    alerta: '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" style="flex:none"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="16.8" r="1.3" fill="currentColor"/></svg>',
    mais: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
    menos: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 12h14" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  };

  const CSS = `
  .bz{position:relative;height:100%;box-sizing:border-box;color:${K.txt};font-family:'Plus Jakarta Sans',system-ui,sans-serif;overflow:hidden;
    background:radial-gradient(ellipse at 40% 30%,rgba(233,162,59,.07),transparent 60%),${K.fundo}}
  .bz *{box-sizing:border-box}
  .bz-card{background:${K.card};border:1px solid ${K.borda};border-radius:20px}
  .bz-rot{font-size:11px;font-weight:700;letter-spacing:.1em;color:${K.suave};text-transform:uppercase}
  .bz-serif{font-family:${SERIF}}
  .bz-btn{all:unset;box-sizing:border-box;cursor:pointer;min-height:56px;border-radius:16px;padding:8px 14px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;
    background:${K.card2};border:1px solid ${K.borda};color:${K.txt};text-align:center;transition:transform .12s,background .15s,opacity .15s,box-shadow .15s}
  .bz-btn b{font-size:15px;font-weight:700;white-space:nowrap}
  .bz-btn small{font-size:12px;color:${K.suave};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
  .bz-btn:hover:not(:disabled){background:#252532}
  .bz-btn:active:not(:disabled){transform:scale(.98)}
  .bz-btn:focus-visible{outline:2px solid ${K.roxoC};outline-offset:2px}
  .bz-btn.on{background:${K.roxo};border-color:${K.roxoC};box-shadow:0 6px 22px rgba(123,108,255,.35)}
  .bz-btn.on small{color:#E4E0FF}
  .bz-btn.ouro.on{background:linear-gradient(180deg,#F6D77C,#C38B22);border-color:#FFF1B0;color:${B.tinta};box-shadow:0 6px 24px rgba(233,162,59,.35)}
  .bz-btn.ouro.on small{color:#5A3A05}
  .bz-btn:disabled{opacity:.42;cursor:default}
  .bz-big{all:unset;box-sizing:border-box;cursor:pointer;height:52px;padding:0 30px;border-radius:26px;background:${K.roxo};color:#fff;font-size:16px;font-weight:800;display:inline-flex;align-items:center;justify-content:center;box-shadow:0 8px 26px rgba(123,108,255,.35)}
  .bz-big:hover{filter:brightness(1.08)} .bz-big:focus-visible{outline:2px solid ${K.roxoC};outline-offset:3px}
  .bz-big.ouro{background:linear-gradient(180deg,#F6D77C,#C38B22);color:${B.tinta};box-shadow:0 8px 26px rgba(233,162,59,.3)}
  .bz-mini{all:unset;box-sizing:border-box;cursor:pointer;height:40px;padding:0 16px;border-radius:20px;border:1px solid ${K.borda};background:${K.card2};color:${K.suave};font-size:13px;font-weight:600;display:inline-flex;align-items:center}
  .bz-mini:hover{color:${K.txt}}
  .bz-passo{all:unset;box-sizing:border-box;cursor:pointer;width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#123F44;border:1px solid #2A8B93;color:${B.ouroC}}
  .bz-passo:disabled{opacity:.35;cursor:default}
  .bz-ct{all:unset;box-sizing:border-box;position:relative;display:block;border-radius:9%;transition:transform .18s cubic-bezier(.2,.9,.3,1.3),filter .15s}
  .bz-ct.pode{cursor:pointer}
  .bz-ct.pode:hover{transform:translateY(-4px)}
  .bz-ct.sel{transform:translateY(-9px)}
  .bz-ct.sel::after{content:'';position:absolute;inset:0;border-radius:8%;box-shadow:0 0 0 3px ${B.ouroC},0 10px 26px rgba(246,220,138,.45);pointer-events:none}
  .bz-ct:focus-visible{outline:2px solid ${K.roxoC};outline-offset:3px}
  .bz-ct .bz-ok{position:absolute;top:-9px;right:-9px;width:26px;height:26px;border-radius:50%;background:linear-gradient(180deg,#FFF1B0,${B.ouro});border:2px solid #6A4507;display:flex;align-items:center;justify-content:center;z-index:2}
  .bz-ct.camelo{opacity:.92}
  .bz-ct svg{filter:drop-shadow(0 8px 12px rgba(0,0,0,.45))}
  .bz-toast{position:absolute;left:50%;bottom:96px;transform:translateX(-50%);max-width:min(560px,90%);display:flex;align-items:center;gap:10px;padding:14px 20px;border-radius:16px;
    background:#3A1426;border:1px solid ${K.rosa};color:#FFE3E8;font-size:14px;font-weight:600;box-shadow:0 14px 40px rgba(0,0,0,.5);z-index:10;animation:bzSobe .25s ease-out}
  @keyframes bzSobe{from{opacity:0;transform:translate(-50%,14px)}to{opacity:1;transform:translate(-50%,0)}}
  @keyframes bzPulsa{50%{opacity:.35}}
  .bz-pulsa{animation:bzPulsa 1.2s ease-in-out infinite}
  .bz.pn{height:auto;min-height:100%;overflow:visible}
  .bz.pn .bz-toast{position:fixed;bottom:28px}
  .bz-log::-webkit-scrollbar{width:8px}.bz-log::-webkit-scrollbar-thumb{background:${K.borda};border-radius:4px}
  `;

  function preparar() {
    if (!document.getElementById('bz-estilo')) {
      const st = document.createElement('style'); st.id = 'bz-estilo'; st.textContent = CSS; document.head.appendChild(st);
    }
    if (!document.getElementById('bz-defs')) {
      const d = document.createElement('div'); d.id = 'bz-defs';
      d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
      d.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${DEFS}</svg>`;
      document.body.appendChild(d);
    }
    if (!window.__bzResize) {
      window.__bzResize = true;
      let t = null;
      window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { if (ctx.el?.isConnected) desenhar(); }, 80); });
    }
  }

  // ---------- estado local ----------
  const EU = 'angelo';
  let e = null, ctx = {}, selM = [], selH = [], camDar = 0, chaveSel = '', erro = null, erroTimer = null, pendente = null;
  let camModo = false, modoVenda = false; // vindos da mesa: "levar camelos" escolhido / abriu pra vender
  const outro = () => e?.robo || 'tata';
  const nomeDe = (q) => (q === EU ? 'You' : 'Nono');
  const trocarNomes = (s) => String(s || '').replace(/\bAngelo\b/g, 'You').replace(/\bTata\b/g, 'Nono');

  function zerarSel() { selM = []; selH = []; camDar = 0; }
  function alternar(lista, i) { const k = lista.indexOf(i); if (k >= 0) lista.splice(k, 1); else lista.push(i); }

  function textoUltima(u) {
    if (!u) return '';
    const eu = u.quem === EU, quem = eu ? 'You' : 'Nono';
    const lista = (a) => (a || []).map((t) => NOME[t] || t).join(', ');
    if (u.tipo === 'pegar') return `${quem} took ${NOME[u.cartas?.[0]] || 'a card'} from the market`;
    if (u.tipo === 'camelos') return `${quem} took ${nq('camelo', u.n)} from the market`;
    if (u.tipo === 'trocar') return `${quem} swapped ${u.cartas.length} cards: took ${lista(u.cartas)} and gave ${lista(u.deu)}`;
    if (u.tipo === 'vender') {
      const v = (u.valores || []).reduce((s, x) => s + x, 0);
      return `${quem} sold ${nq(u.t, u.n)}${v > 0 ? ` for ${v}` : ' (the pile was empty)'}${u.bonus != null ? ' and earned a bonus' : ''}`;
    }
    return '';
  }

  function desenhar() {
    const { el, mandar } = ctx;
    if (!el) return;
    preparar();
    if (!e) { el.innerHTML = `<div class="bz" style="padding:40px;color:${K.suave}">Joining the game…</div>`; return; }
    const W = el.clientWidth || 1280, H = el.clientHeight || 700;
    if (e.fase === 'inicio') telaInicio(el, mandar, W, H);
    else if (e.fase === 'fim') telaFim(el, mandar);
    else if (e.fase === 'rodada' || (pendente && e.fase === 'jogo')) telaRodada(el, mandar, pendente || e.fimRodada);
    else telaJogo(el, mandar, W, H);
    // Aviso do servidor (jogada que não vale), por cima de qualquer tela.
    if (erro) el.firstElementChild?.insertAdjacentHTML('beforeend', `<div class="bz-toast" role="alert">${ICO.alerta}<span>${esc(erro)}</span></div>`);
  }

  // ---------- começo ----------
  function telaInicio(el, mandar, W, H) {
    const cw = Math.max(90, Math.min(150, (H - 430) / 1.5));
    const leque = ['seda', 'rubi', 'ouro', 'camelo'].map((t, i) => `<div style="position:absolute;left:50%;bottom:0;transform:translateX(${(i - 1.5) * cw * 0.45 - cw / 2}px) translateY(${Math.abs(i - 1.5) * 10}px) rotate(${(i - 1.5) * 15}deg);transform-origin:50% 100%">${carta(t, cw)}</div>`).join('');
    const linha = (t, d) => `<div style="display:flex;flex-direction:column;gap:3px"><b class="bz-serif" style="font-size:17px;color:${B.ouroC};font-weight:600">${t}</b><span style="font-size:13.5px;line-height:1.45;color:#CFCDE0">${d}</span></div>`;
    el.innerHTML = `<div class="bz" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:24px;overflow-y:auto">
      <div style="position:relative;width:${cw * 2.6}px;height:${cw * 1.55}px;flex:none">${leque}</div>
      <div style="text-align:center"><h1 class="bz-serif" style="margin:0;font-size:46px;font-weight:600;color:${B.ouroC};letter-spacing:.01em">Bazar Real</h1>
        <div class="bz-serif" style="font-size:15px;letter-spacing:.2em;color:${B.marfim};font-variant:small-caps;margin-top:2px">a duel of merchants · you vs Nono</div></div>
      <div class="bz-card" style="display:grid;grid-template-columns:1fr 1fr;gap:16px 28px;padding:20px 24px;max-width:760px;width:100%">
        ${linha('The market', 'Five cards on the table. On your turn, take one, swap several, take the camels or sell.')}
        ${linha('Sell early', 'Each good has a pile of tokens. The first ones are worth more: sell first, earn more.')}
        ${linha('Big sets', 'Selling 3, 4 or 5 at once earns a hidden bonus token.')}
        ${linha('Best of 3', 'Win a round to earn a seal. Two seals win the game.')}
      </div>
      <div style="font-size:13px;color:${K.suave}">Games · you <b style="color:${K.txt}">${e.partidas?.[EU] ?? 0}</b> × <b style="color:${K.txt}">${e.partidas?.[outro()] ?? 0}</b> Nono</div>
      <button class="bz-big ouro" id="bz-comecar">Start</button></div>`;
    el.querySelector('#bz-comecar').onclick = () => mandar({ t: 'comecar' });
  }

  // ---------- partida (painel de 620px: o mercado, a banca e o Nono ficam na mesa) ----------
  // A seleção do mercado vem da mesa (selM). Aqui ficam: a vez, a escolha pendente, a sua mão, seus pontos e o diário.
  function olhar(lista) { ctx.mandar?.({ t: 'olhando', mercado: lista.slice() }); } // conta pra mesa o que está escolhido
  function cancelar() { zerarSel(); camModo = false; modoVenda = false; olhar([]); ctx.painel?.(false); desenhar(); }

  function telaJogo(el, mandar, W) {
    const o = outro(), jog = e.jog || {}, meu = jog[EU] || {};
    const mercado = e.mercado || [];
    const mao = (meu.mao || []).slice().sort((a, b) => BENS.indexOf(a) - BENS.indexOf(b));
    const minhaVez = e.vez === EU;
    const chave = mercado.join() + '|' + mao.join() + '|' + e.vez;
    if (chave !== chaveSel) { chaveSel = chave; zerarSel(); camModo = false; modoVenda = false; }

    const pegaveis = selM.filter((i) => mercado[i] && mercado[i] !== 'camelo');
    const tiposH = selH.map((i) => mao[i]);
    const maoN = mao.length;
    const pegos = pegaveis.map((i) => mercado[i]);
    const podePegar = minhaVez && pegaveis.length === 1 && selM.length === 1 && selH.length === 0 && camDar === 0 && maoN < 7;
    const conflito = tiposH.some((t) => pegos.includes(t));
    const passa = maoN - selH.length + selM.length > 7;
    const trocaOk = minhaVez && pegaveis.length >= 2 && pegaveis.length === selM.length && selH.length + camDar === selM.length && !conflito && !passa;
    const camMercado = mercado.filter((t) => t === 'camelo').length;
    const tiposDist = [...new Set(tiposH)];
    const tipoVenda = tiposDist.length === 1 ? tiposDist[0] : null;
    const vendaOk = minhaVez && selM.length === 0 && camDar === 0 && tipoVenda != null && !(CARAS.includes(tipoVenda) && selH.length < 2);
    const fichasVenda = tipoVenda ? (e.fichas?.[tipoVenda] || []).slice(0, selH.length) : [];
    const camelosOk = minhaVez && camMercado > 0 && selM.length === 0 && selH.length === 0;
    const troca = minhaVez && pegaveis.length >= 2;
    if (!troca) camDar = 0;

    const pad = 18, gap = 8;
    const larg = Math.min(W, 660) - pad * 2;
    const hw = Math.floor(Math.max(54, Math.min(86, (larg - 6 * gap) / 7)));

    // --- topo: vez, rodada e selos ---
    const selos = e.selos || {};
    const vezHtml = minhaVez
      ? `<div style="display:flex;align-items:center;gap:8px;padding:0 16px;height:40px;border-radius:20px;background:rgba(246,220,138,.12);border:1px solid ${B.ouro};color:${B.ouroC};font-weight:700;font-size:14px;flex:none"><span style="width:8px;height:8px;border-radius:50%;background:${B.ouroC}"></span>Your turn</div>`
      : `<div style="display:flex;align-items:center;gap:8px;padding:0 16px;height:40px;border-radius:20px;background:rgba(168,32,79,.18);border:1px solid ${B.magenta};color:#F2B8CB;font-weight:700;font-size:14px;flex:none"><span class="bz-pulsa" style="width:8px;height:8px;border-radius:50%;background:#F2B8CB"></span>Nono is thinking…</div>`;
    const topo = `<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
      ${vezHtml}<div style="flex:1"></div>
      <span class="bz-rot" style="white-space:nowrap">Round ${e.rodada} of 3</span>
      <span style="display:flex;align-items:center;gap:3px" title="Your seals">${[0, 1].map((k) => selo(24, k >= (selos[EU] || 0))).join('')}</span>
      <span style="font-size:12px;color:${K.suave}">×</span>
      <span style="display:flex;align-items:center;gap:3px" title="Nono's seals">${[0, 1].map((k) => selo(24, k >= (selos[o] || 0))).join('')}</span>
    </div>`;

    // --- escolha pendente (fica no topo) ---
    const bt = (id, titulo, sub, ok, ouro = false) => `<button class="bz-btn${ouro ? ' ouro' : ''}${ok ? ' on' : ''}" id="${id}" ${ok ? '' : 'disabled'} style="flex:1;min-width:0"><b>${titulo}</b><small>${sub}</small></button>`;
    const cancelarBt = '<button class="bz-mini" id="bz-cancelar" style="height:56px;border-radius:16px;flex:none">Cancel</button>';
    const caixa = (titulo, corpo) => `<div class="bz-card" style="padding:14px 16px;display:flex;flex-direction:column;gap:10px;border-color:${B.ouro};box-shadow:0 0 0 1px ${B.ouro}44,0 0 30px rgba(233,162,59,.12)">
      <b class="bz-serif" style="font-size:19px;font-weight:600;color:${B.ouroC}">${titulo}</b>${corpo}</div>`;
    const miniMerc = (lista) => `<div style="display:flex;gap:6px;flex-wrap:wrap">${lista.map((t) => `<div title="${NOME[t]}" style="filter:drop-shadow(0 6px 10px rgba(0,0,0,.45))">${carta(t, 46)}</div>`).join('')}</div>`;
    let escolha = '';
    if (minhaVez && troca) {
      const subTroca = conflito ? 'don\'t give back what you took'
        : passa ? 'hand would exceed 7'
        : selH.length + camDar < selM.length ? `give ${selM.length - selH.length - camDar} more`
        : selH.length + camDar > selM.length ? 'give fewer cards' : `${selM.length} for ${selM.length}`;
      const camelosHtml = `<div style="display:flex;align-items:center;gap:10px;padding:6px 10px 6px 8px;border-radius:30px;background:rgba(29,107,114,.28);border:1px solid #2A8B93;flex:none">
        ${carta('camelo', 26)}
        <div style="display:flex;flex-direction:column;line-height:1.1"><span class="bz-rot" style="font-size:10px;color:${B.ouroC}">camels in the swap</span>
          <b class="bz-serif" style="font-size:19px;color:${B.marfim};font-weight:600">${camDar} of ${meu.camelos || 0}</b></div>
        <button class="bz-passo" id="bz-cmenos" aria-label="Give one camel fewer" ${camDar > 0 ? '' : 'disabled'}>${ICO.menos}</button>
        <button class="bz-passo" id="bz-cmais" aria-label="Give one more camel" ${camDar < (meu.camelos || 0) && selH.length + camDar < selM.length ? '' : 'disabled'}>${ICO.mais}</button></div>`;
      escolha = caixa(`Swap ${selM.length} cards`, `
        <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap"><span style="font-size:13px;color:${K.suave}">You take</span>${miniMerc(pegos)}</div>
        <div style="font-size:13.5px;color:#CFCDE0">In return, pick ${selM.length} cards from your hand below, or camels.</div>
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">${camelosHtml}<span style="font-size:13px;color:${K.suave}">${selH.length} from hand + ${camDar} camel${camDar === 1 ? '' : 's'}</span></div>
        <div style="display:flex;gap:10px">${bt('bz-trocar', 'Confirm swap', subTroca, trocaOk, true)}${cancelarBt}</div>`);
    } else if (minhaVez && pegaveis.length === 1 && selM.length === 1) {
      escolha = caixa(`Take ${NOME[pegos[0]]}`, `
        <div style="display:flex;align-items:center;gap:12px">${miniMerc(pegos)}<span style="font-size:13.5px;color:#CFCDE0">${maoN >= 7 ? 'Your hand is full. Pick more cards on the table to swap.' : 'Or click more cards on the table to swap.'}</span></div>
        <div style="display:flex;gap:10px">${bt('bz-pegar', `Take ${NOME[pegos[0]]}`, maoN >= 7 ? 'hand full' : 'from the market', podePegar, true)}${cancelarBt}</div>`);
    } else if (minhaVez && camModo && camMercado > 0) {
      escolha = caixa(`Take ${nq('camelo', camMercado)}`, `
        <div style="display:flex;gap:10px">${bt('bz-camelos', `Take ${nq('camelo', camMercado)}`, 'all from the market', camelosOk, true)}${cancelarBt}</div>`);
    } else if (minhaVez && (selH.length || modoVenda)) {
      const subVenda = tipoVenda == null ? (selH.length ? 'matching cards only' : 'pick matching cards')
        : CARAS.includes(tipoVenda) && selH.length < 2 ? '2 or more only'
        : !fichasVenda.length ? 'pile is empty'
        : 'tokens: ' + fichasVenda.join(' + ') + (selH.length >= 3 && (e.bonusRestam?.[Math.min(5, selH.length)] || 0) > 0 ? ' + bonus' : '');
      escolha = caixa('Sell', `
        <div style="font-size:13.5px;color:#CFCDE0">Pick matching cards from your hand. Ruby, Gold and Silver sell 2 or more at a time.</div>
        <div style="display:flex;gap:10px">${bt('bz-vender', tipoVenda ? `Sell ${nq(tipoVenda, selH.length)}` : 'Sell', subVenda, vendaOk, true)}${cancelarBt}</div>`);
    } else if (minhaVez) {
      escolha = `<div class="bz-card" style="padding:12px 16px;font-size:13.5px;line-height:1.45;color:#CFCDE0">Pick from the market on the table: 1 card to take, 2 or more to swap. To sell, click matching cards in your hand.</div>`;
    }

    // --- sua mão (cartas iguais às da mesa) ---
    const cartaMao = (t, i) => {
      const s = selH.includes(i);
      return `<button class="bz-ct${minhaVez ? ' pode' : ''}${s ? ' sel' : ''}" data-h="${i}" ${minhaVez ? '' : 'tabindex="-1"'} aria-pressed="${s}" aria-label="${NOME[t]} in your hand" title="${NOME[t]}">${carta(t, hw)}${s ? `<span class="bz-ok">${ICO.check}</span>` : ''}</button>`;
    };
    const maoHtml = `<div style="display:flex;flex-direction:column;gap:4px">
      <div style="display:flex;align-items:baseline;gap:12px">
        <b class="bz-serif" style="font-size:21px;font-weight:600;color:${B.ouroC}">Your hand</b>
        <span style="font-size:13px;color:${K.suave}">${maoN} of 7${selH.length ? ` · ${selH.length} selected` : ''}</span>
        <span style="flex:1"></span>
        <span style="display:flex;align-items:center;gap:6px;font-size:13px;color:${K.suave}" title="Your camels">${carta('camelo', 18)}<b style="color:${B.marfim}">${meu.camelos || 0}</b> camel${(meu.camelos || 0) === 1 ? '' : 's'}</span>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:${gap}px;align-items:flex-end;min-height:${Math.round(hw * 1.5) + 14}px;padding-top:12px">
        ${mao.length ? mao.map(cartaMao).join('') : `<div style="align-self:center;color:${K.suave};font-size:14px">Your hand is empty. Take cards from the market.</div>`}
      </div></div>`;

    // --- pontos e diário ---
    const pts = meu.pontos || { total: 0, fichas: 0, bonus: 0 };
    const pontos = `<div class="bz-card" style="padding:12px 16px;display:flex;flex-direction:column;gap:8px">
      <div style="display:flex;align-items:baseline;gap:10px"><span class="bz-rot" style="flex:1">Your points</span><b class="bz-serif" style="font-size:26px;color:${B.ouroC};font-weight:600;line-height:1">${pts.total}</b></div>
      <div style="font-size:12.5px;color:${K.suave}">${pts.fichas} in tokens · ${pts.bonus} in bonus (${(meu.bonus || []).length}) · only you see this</div>
      ${(meu.fichas || []).length || (meu.bonus || []).length ? `<div style="display:flex;flex-wrap:wrap;gap:3px">${(meu.fichas || []).map((f) => ficha(f.t, f.v, 26)).join('')}${(meu.bonus || []).map((v) => fichaBonus(4, 26, v)).join('')}</div>` : ''}
    </div>`;
    const ult = textoUltima(e.ultima), ultimoDoNono = e.ultima && e.ultima.quem !== EU;
    const log = (e.log || []).slice().reverse();
    const diario = `<div class="bz-card" style="padding:12px 16px;display:flex;flex-direction:column;gap:8px">
      <span class="bz-rot">Diary</span>
      ${ult ? `<div style="display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:14px;background:${ultimoDoNono ? K.roxoF : K.card2};border:1px solid ${ultimoDoNono ? K.roxo : K.borda}">
        <span class="bz-rot" style="flex:none;color:${ultimoDoNono ? K.roxoC : K.suave}">${ultimoDoNono ? 'Nono' : 'You'}</span>
        <span style="font-size:13.5px;line-height:1.35">${esc(ult)}</span></div>` : ''}
      <div class="bz-log" style="max-height:220px;overflow-y:auto;display:flex;flex-direction:column;gap:6px;padding-right:4px">
        ${log.map((l, k) => `<span style="font-size:12.5px;line-height:1.4;color:${k === 0 ? K.txt : K.suave}">${esc(trocarNomes(l))}</span>`).join('') || `<span style="font-size:12.5px;color:${K.suave}">Nothing yet.</span>`}
      </div>
      <button class="bz-mini" id="bz-recomecar" style="align-self:flex-start">Restart game</button>
    </div>`;

    el.innerHTML = `<div class="bz pn" style="padding:${pad}px"><div style="max-width:${larg}px;margin:0 auto;display:flex;flex-direction:column;gap:14px">
      ${topo}${escolha}${maoHtml}${pontos}${diario}
    </div></div>`;

    // eventos
    el.querySelectorAll('button[data-h]').forEach((b) => (b.onclick = () => {
      if (!minhaVez) return;
      alternar(selH, +b.dataset.h);
      if (!troca && selM.length) { selM = []; olhar([]); } // cartas da mão sem troca = venda
      camModo = false; desenhar();
    }));
    const on = (id, f) => { const b = el.querySelector('#' + id); if (b) b.onclick = f; };
    on('bz-cancelar', cancelar);
    on('bz-cmenos', () => { if (camDar > 0) { camDar--; desenhar(); } });
    on('bz-cmais', () => { if (camDar < (meu.camelos || 0) && selH.length + camDar < selM.length) { camDar++; desenhar(); } });
    on('bz-pegar', () => { if (podePegar) { mandar({ t: 'pegar', i: selM[0] }); ctx.painel?.(false); } });
    on('bz-trocar', () => { if (trocaOk) { mandar({ t: 'trocar', pegar: selM.slice(), dar: tiposH.slice(), camelos: camDar }); ctx.painel?.(false); } });
    on('bz-camelos', () => { if (camelosOk) { mandar({ t: 'camelos' }); ctx.painel?.(false); } });
    on('bz-vender', () => { if (vendaOk) { mandar({ t: 'vender', tipo: tipoVenda, n: selH.length }); ctx.painel?.(false); } });
    on('bz-recomecar', () => { if (confirm('Restart Bazar Real from scratch? The current game will be lost.')) { pendente = null; mandar({ t: 'recomecar' }); } });
  }

  // ---------- cliques na mesa (?pc=1) -> jogada ----------
  function avisar(t) { erro = t; clearTimeout(erroTimer); erroTimer = setTimeout(() => { erro = null; desenhar(); }, 3200); }
  function daMesa(m) {
    const { mandar, painel } = ctx;
    if (!e || !mandar) return;
    const a = m.acao;
    if (a === 'comecar') { if (e.fase === 'inicio') mandar({ t: 'comecar' }); return; }
    if (a === 'nova') { if (e.fase === 'fim') mandar({ t: 'nova' }); return; }
    if (a === 'proxima') { const ia = e.fase === 'rodada'; pendente = null; if (ia) mandar({ t: 'proxima' }); else desenhar(); return; }
    if (e.fase !== 'jogo') return;
    if (pendente) { pendente = null; } // a próxima rodada já começou: volta pro jogo
    const mercado = e.mercado || [], meu = e.jog?.[EU] || {};
    const minhaVez = e.vez === EU;
    const so = (lista) => (Array.isArray(lista) ? lista : []).filter((i, k, arr) => Number.isInteger(i) && mercado[i] && mercado[i] !== 'camelo' && arr.indexOf(i) === k);
    if (a === 'mercado') {
      selM = so(m.sel); camModo = !!m.camelos && !selM.length; modoVenda = false;
      if (selM.length || camModo) selH = selM.length >= 2 ? selH : [];
      camDar = 0; return desenhar();
    }
    if (!minhaVez) { avisar('Wait for Nono to finish.'); return desenhar(); }
    if (a === 'pegar') {
      const i = m.i;
      if (!Number.isInteger(i) || !mercado[i] || mercado[i] === 'camelo' || (m.tipo && m.tipo !== mercado[i])) { avisar('The market changed. Pick again.'); return desenhar(); }
      if ((meu.mao || []).length >= 7) { selM = [i]; avisar('Your hand is full (7). Swap or sell.'); painel?.(true); return desenhar(); }
      zerarSel(); camModo = false; mandar({ t: 'pegar', i }); painel?.(false); return;
    }
    if (a === 'trocar') {
      selM = so(m.sel); selH = []; camDar = 0; camModo = false; modoVenda = false;
      if (selM.length < 2) { avisar('Pick 2 or more market cards to swap.'); return desenhar(); }
      desenhar(); painel?.(true); return;
    }
    if (a === 'camelos') {
      if (!mercado.includes('camelo')) { avisar('There are no camels in the market.'); return desenhar(); }
      zerarSel(); camModo = false; mandar({ t: 'camelos' }); painel?.(false); return;
    }
    if (a === 'vender') {
      selM = []; camDar = 0; camModo = false; modoVenda = true; olhar([]);
      desenhar(); painel?.(true); return;
    }
  }

  // ---------- fim da rodada ----------
  function telaRodada(el, mandar, f) {
    if (!f) { pendente = null; return telaJogo(el, mandar, el.clientWidth || 1280, el.clientHeight || 700); }
    const o = outro(), v = f.vencedor || null;
    const jaComecou = e.fase === 'jogo';
    const lado = (q) => {
      const p = f.pontos?.[q] || {}, det = f.detalhe?.[q] || { fichas: [], bonus: [] }, venceu = q === v;
      const linha = (t, n) => `<div style="display:flex;font-size:14px;padding:3px 0"><span style="flex:1;color:#CFCDE0">${t}</span><b>${n}</b></div>`;
      return `<div class="bz-card" style="flex:1;min-width:0;padding:18px 20px;display:flex;flex-direction:column;gap:10px;${venceu ? `border-color:${B.ouroC};box-shadow:0 0 34px rgba(246,220,138,.18)` : ''}">
        <div style="display:flex;align-items:center;gap:12px">
          <b style="font-size:20px;flex:1">${nomeDe(q)}</b>${venceu ? selo(40, false) : ''}
          <b class="bz-serif" style="font-size:38px;color:${B.ouroC};font-weight:600;line-height:1">${p.total ?? 0}</b></div>
        ${det.fichas?.length ? `<div style="display:flex;flex-wrap:wrap;gap:3px">${det.fichas.map((x) => ficha(x.t, x.v, 28)).join('')}</div>` : ''}
        <div>${linha('Goods tokens', p.fichas ?? 0)}${linha('Bonus' + (det.bonus?.length ? ` (${det.bonus.join(' + ')})` : ''), p.bonus ?? 0)}${linha(`Camel token · ${f.camelos?.[q] ?? 0} camels`, p.camelo ?? 0)}</div>
      </div>`;
    };
    const comeca = v == null ? null : v === EU ? o : EU;
    el.innerHTML = `<div class="bz" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:24px;overflow-y:auto">
      <span class="bz-rot" style="color:${B.ouroC}">${f.motivo === 'fichas' ? 'three token piles ran out' : 'the deck ran out'}</span>
      <h1 class="bz-serif" style="margin:0;font-size:36px;font-weight:600;color:${v === EU ? K.verde : v ? K.rosa : B.ouroC};text-align:center">${v == null ? `Round ${f.rodada} tied` : v === EU ? `You won round ${f.rodada}!` : `Nono won round ${f.rodada}`}</h1>
      ${f.desempate ? `<span style="font-size:13px;color:${K.suave}">tiebreak: number of ${f.desempate === 'bonus' ? 'bonus tokens' : 'tokens'}</span>` : ''}
      <div style="display:flex;gap:16px;width:100%;max-width:880px">${lado(EU)}${lado(o)}</div>
      <div style="display:flex;align-items:center;gap:14px;font-size:15px"><span class="bz-rot">Seals</span>
        <span>You <b>${e.selos?.[EU] ?? 0}</b> · Nono <b>${e.selos?.[o] ?? 0}</b></span></div>
      <button class="bz-big ouro" id="bz-prox">${jaComecou ? `Go to round ${e.rodada}` : 'Next round'}</button>
      <span style="font-size:13px;color:${K.suave};min-height:18px">${jaComecou ? 'Nono has already opened the next round.' : comeca ? (comeca === EU ? 'You go first next round.' : 'Nono goes first next round.') : ''}</span>
    </div>`;
    el.querySelector('#bz-prox').onclick = () => {
      if (jaComecou || e.fase !== 'rodada') { pendente = null; desenhar(); }
      else { pendente = null; mandar({ t: 'proxima' }); }
    };
  }

  // ---------- fim da partida ----------
  function telaFim(el, mandar) {
    const o = outro(), v = e.resultado?.vencedor, ganhei = v === EU;
    const rod = (e.rodadas || []).map((r) => `<div style="display:flex;align-items:center;gap:12px;padding:6px 0">
      <span class="bz-rot" style="flex:1">Round ${r.rodada}</span>
      <span style="font-size:15px">You <b>${r.pontos?.[EU] ?? 0}</b> × <b>${r.pontos?.[o] ?? 0}</b> Nono</span>
      ${selo(24, r.vencedor !== EU)}</div>`).join('');
    el.innerHTML = `<div class="bz" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:24px;overflow-y:auto">
      <span class="bz-rot" style="color:${B.ouroC}">end of Bazar Real</span>
      <h1 class="bz-serif" style="margin:0;font-size:44px;font-weight:600;color:${ganhei ? K.verde : K.rosa}">${ganhei ? 'You won!' : 'Nono won!'}</h1>
      <div style="display:flex;gap:10px">${selo(80, false)}${selo(80, false)}</div>
      <div class="bz-card" style="padding:12px 20px;width:100%;max-width:520px">${rod}</div>
      <div style="font-size:14px;color:${K.suave}">Games · you <b style="color:${K.txt}">${e.partidas?.[EU] ?? 0}</b> × <b style="color:${K.txt}">${e.partidas?.[o] ?? 0}</b> Nono</div>
      <button class="bz-big ouro" id="bz-nova">Play again</button></div>`;
    el.querySelector('#bz-nova').onclick = () => mandar({ t: 'nova' });
  }

  window.nonoMaos = window.nonoMaos || {};
  window.nonoMaos.bazar = {
    montar(el, mandar) {
      e = null; ctx = { ...ctx, el, mandar }; camModo = false; modoVenda = false; zerarSel(); chaveSel = ''; pendente = null; erro = null; clearTimeout(erroTimer);
      desenhar();
    },
    receber(el, m, mandar, c) {
      ctx = c ? { ...c, el, mandar } : { ...ctx, el, mandar };
      if (m.t === 'erro') {
        erro = m.texto || 'That move is not allowed.'; clearTimeout(erroTimer);
        erroTimer = setTimeout(() => { erro = null; desenhar(); }, 3200);
        return desenhar();
      }
      if (m.t !== 'estado') return;
      if (m.fase === 'rodada' && m.fimRodada) pendente = m.fimRodada;
      else if (m.fase !== 'jogo') pendente = null;
      else if (pendente && m.rodada <= pendente.rodada) pendente = null; // ainda na mesma rodada (não deveria acontecer)
      e = m; chaveSel = ''; desenhar(); // estado novo: a escolha recomeça (igual à mesa)
    },
    // Clique na mesa da TV em modo PC. ctx = { mandar, el, painel }.
    mesa(m, c) {
      if (c) ctx = { ...ctx, ...c };
      if (!m || typeof m !== 'object') return;
      daMesa(m);
    },
  };
})();
