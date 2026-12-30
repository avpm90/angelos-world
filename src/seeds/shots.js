// "Partes" dos projetos pessoais: telinhas recriadas em HTML/CSS, genéricas (sem prints nem dados reais).
// b = bloco colorido, t = texto, row/col = agrupadores, shot = moldura (phone | wide).
const b = (w, h, bg, x = '') => `<i style="width:${w};height:${h};background:${bg};${x}"></i>`;
const t = (s, c = '#fff', size = 7, x = '') => `<span style="color:${c};font-size:${size}px;${x}">${s}</span>`;
const row = (c, x = '') => `<div class="r" style="${x}">${c.join('')}</div>`;
const col = (c, x = '') => `<div class="c" style="${x}">${c.join('')}</div>`;
const shot = (kind, bg, body, cap) => `<figure><div class="shot ${kind}" style="background:${bg}">${body}</div><figcaption>${cap}</figcaption></figure>`;
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i));

const DARK = '#0a0a0f', SURF = '#1c1c28', LILAC = '#a99bff', MINT = '#6cb9c6', PURPLE = '#7b6cff';
const card = (c, x = '') => b('13px', '18px', c, `border:1px solid rgba(255,255,255,.35);${x}`);

export const SHOTS = {
  cards: [
    shot('wide', DARK, col([
      row([...rep(5, i => card(i === 1 ? '#5a4a8a' : '#2b2b3d', i === 1 ? 'rotate:90deg;margin:0 3px' : '')), t('40', LILAC, 11, 'margin-left:auto;font-weight:800')]),
      b('100%', '1px', '#2b2b3d'),
      row([...rep(6, i => card(['#3d6b5a', '#6b3d3d', '#3d4f6b', '#6b5f3d', '#3d6b5a', '#5a3d6b'][i], i === 3 ? 'rotate:90deg;margin:0 3px' : '')), col([t('+', '#fff', 8), t('38', MINT, 12, 'font-weight:800'), t('−', '#fff', 8)], 'margin-left:auto;align-items:center;gap:0')]),
      row(rep(7, i => card('#f3efe4', `rotate:${(i - 3) * 5}deg;margin:${Math.abs(i - 3) * 1.5}px -1px 0`)), 'justify-content:center;margin-top:auto'),
    ]), 'Game table'),
    shot('wide', DARK, row([
      col([t('MY DECK', LILAC, 6), ...rep(7, i => row([b('5px', '5px', ['#d85', '#5ad', '#6c6', '#bbb'][i % 4], 'border-radius:50%'), b(`${30 + (i * 13) % 25}px`, '4px', '#3a3a4d')]))], `background:${SURF};padding:5px;border-radius:5px;width:74px`),
      col([row(rep(4, () => b('21px', '29px', '#2b2b3d', 'border:1px solid #55557a'))), row(rep(4, () => b('21px', '29px', '#2b2b3d', 'border:1px solid #55557a'))), b('60px', '8px', LILAC, 'border-radius:8px;margin-top:auto')]),
    ]), 'Deck builder'),
    shot('phone', DARK, col([t('ROOM', LILAC, 6), ...['You', 'Friend', 'Free seat', 'Free seat'].map((s, i) => row([b('9px', '9px', i < 2 ? MINT : '#33334a', 'border-radius:50%'), t(s, i < 2 ? '#fff' : '#77779a', 6)], `background:${SURF};padding:4px;border-radius:4px`)), b('100%', '11px', LILAC, 'border-radius:8px;margin-top:auto')]), 'Lobby'),
  ],
  news: [
    shot('phone', DARK, col([
      row([col([t('USD', '#9aa', 5), t('▲', '#5d8', 7)], `background:${SURF};padding:3px 5px;border-radius:4px;gap:0`), col([t('EUR', '#9aa', 5), t('▼', '#e66', 7)], `background:${SURF};padding:3px 5px;border-radius:4px;gap:0`)]),
      row([b('14px', '6px', PURPLE, 'border-radius:6px'), b('16px', '6px', '#2b2b3d', 'border-radius:6px'), b('16px', '6px', '#2b2b3d', 'border-radius:6px')]),
      ...rep(3, i => col([b('100%', '4px', '#e8e8f0'), b(`${70 - i * 12}%`, '4px', '#e8e8f0'), row([b('9px', '4px', '#4b9fd5'), b('9px', '4px', '#d85'), b('9px', '4px', '#6c6')])], `background:${SURF};padding:5px;border-radius:5px`)),
    ]), 'Feed'),
    shot('wide', DARK, row([
      col([b('100%', '46px', 'linear-gradient(135deg,#3b2f7a,#4b9fd5)'), b('95%', '6px', '#fff'), b('70%', '6px', '#fff'), b('40%', '4px', '#77779a')], 'flex:1.4'),
      col([...rep(3, () => col([b('100%', '4px', '#d8d8e6'), b('60%', '4px', '#d8d8e6')], `background:${SURF};padding:5px;border-radius:5px`)), row([t('USD', '#9aa', 5), t('EUR', '#9aa', 5), t('RATE', '#9aa', 5)], 'margin-top:auto')], 'flex:1'),
    ]), 'Magazine view on the PC'),
  ],
  nonotion: [
    shot('wide', DARK, row([
      col([...rep(6, i => row([b('5px', '5px', i === 1 ? PURPLE : '#44445a'), b(`${22 + (i * 9) % 14}px`, '4px', i === 1 ? '#fff' : '#55556e')]))], `background:${SURF};padding:5px;border-radius:5px;width:50px`),
      col([b('100%', '22px', 'linear-gradient(90deg,#7b6cff,#e45d8f,#f2b134)'), b('60%', '7px', '#fff'), b('90%', '4px', '#8a8aa6'),
        row([b('6px', '6px', 'transparent', `border:1px solid ${LILAC}`), b('50px', '4px', '#8a8aa6')]), row([b('6px', '6px', LILAC), b('38px', '4px', '#55556e')]),
        `<svg viewBox="0 0 100 18" style="width:88px;height:16px"><path d="M2 12 C10 0 14 18 22 8 S34 2 40 11 S52 16 58 6 S70 2 78 10 S90 14 97 5" fill="none" stroke="${LILAC}" stroke-width="2" stroke-linecap="round"/></svg>`,
        b('34px', '22px', '#4b9fd5', 'position:absolute;right:8px;bottom:8px;rotate:6deg;border:2px solid #fff')], 'flex:1;position:relative'),
    ]), 'Pages, blocks and pen'),
    shot('phone', DARK, col([
      b('100%', '9px', SURF, 'border-radius:8px'),
      `<svg viewBox="0 0 60 44" style="width:100%;height:44px"><path d="M4 10 Q14 2 22 12 T40 10 T56 8 M4 26 Q16 18 26 28 T52 24 M4 40 Q12 34 22 40" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/><path d="M26 22 L50 22" stroke="#f2b134" stroke-width="6" opacity=".45"/></svg>`,
      row(rep(14, i => b('2px', `${4 + Math.abs(Math.sin(i * 1.7)) * 12}px`, i < 6 ? PURPLE : '#44445a')), 'align-items:center;gap:1.5px;justify-content:center'),
      t('tap a word to replay', '#8a8aa6', 5, 'text-align:center'),
    ]), 'Ink + synced audio'),
    shot('phone', SURF, col([t('TASKS', LILAC, 6), ...[['#e55', 44], ['#eb3', 36], ['#4b9fd5', 48], ['#5c6', 30], ['#e55', 40]].map(([c, w]) => row([b('6px', '6px', c, 'border-radius:50%'), b(`${w}px`, '4px', '#d8d8e6')]))]), 'Floating task list'),
  ],
  fitness: [
    shot('phone', DARK, col([t('THIS WEEK', MINT, 6), row(rep(7, i => b('5px', `${[14, 6, 18, 10, 16, 5, 5][i]}px`, i < 5 && i !== 1 ? MINT : '#33334a', 'border-radius:2px')), 'align-items:flex-end;gap:2px'),
      ...['Squat', 'Row'].map((s, i) => row([t(s, '#fff', 6), t('3 × 10', '#8a8aa6', 5, 'margin-left:auto')], `background:${SURF};padding:5px;border-radius:4px;${i === 0 ? `outline:1px solid ${MINT}` : ''}`))]), 'Workout of the day'),
    shot('wide', DARK, row([
      `<svg viewBox="0 0 80 90" style="width:84px;height:92px"><path d="M14 84 H66" stroke="#33334a" stroke-width="2"/><g fill="none" stroke="${MINT}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M44 30 L34 54 L54 60 L46 82"/><path d="M43 34 L60 40"/></g><circle cx="47" cy="19" r="8" fill="#f3efe4"/><path d="M12 38 q-7 12 0 24 m0 0 l-4 -5 m4 5 l5 -4" fill="none" stroke="${LILAC}" stroke-width="2" stroke-linecap="round"/></svg>`,
      col([t('Squat', '#fff', 10, 'font-weight:800'), b('66px', '4px', '#8a8aa6'), b('54px', '4px', '#55556e'), b('60px', '4px', '#55556e'), b('48px', '10px', MINT, 'border-radius:8px;margin-top:6px')], 'justify-content:center'),
    ]), 'Animated guide'),
    shot('phone', '#22252c', `<div class="c" style="position:absolute;inset:0;width:48px;height:48px;box-sizing:border-box;margin:auto;border-radius:50%;background:#000;border:3px solid ${MINT};align-items:center;justify-content:center;gap:1px">${t('REST', '#8a8aa6', 5)}${t('0:45', '#fff', 11, 'font-weight:800')}${t('♥ 118', '#e45d8f', 7)}</div>`, 'On the watch'),
  ],
  games: [
    shot('phone', DARK, col([t('GAMES', LILAC, 6), ...[['#e45d8f', 'Achou!'], ['#f2b134', 'Stop'], ['#4b9fd5', 'Dossiê'], ['#5c6', 'Rota dos Ventos']].map(([c, n]) => row([t(n, '#fff', 6, 'font-weight:800'), b('14px', '5px', 'rgba(255,255,255,.3)', 'border-radius:5px;margin-left:auto')], `background:${c};padding:6px 5px;border-radius:5px`))]), 'Game list'),
    shot('wide', '#132a3a', col([
      row(rep(9, i => b('15px', '15px', ['#e8c98f', '#d8b97f'][i % 2], i === 3 ? 'outline:2px solid #e45d8f' : i === 6 ? 'outline:2px solid #4b9fd5' : '')), 'gap:2px;justify-content:center'),
      row(rep(9, i => b('15px', '15px', ['#d8b97f', '#e8c98f'][i % 2])), 'gap:2px;justify-content:center'),
      row([t('TV = board', '#9cc', 6), t('phones = private hands', '#9cc', 6, 'margin-left:auto')]),
      row([col([row(rep(3, () => card('#f3efe4')), 'gap:1px')], 'background:#0a0a0f;padding:4px;border-radius:5px;border:1px solid #e45d8f'), col([row(rep(3, () => card('#f3efe4')), 'gap:1px')], 'background:#0a0a0f;padding:4px;border-radius:5px;border:1px solid #4b9fd5;margin-left:auto')], 'margin-top:auto'),
    ]), 'TV as the board'),
  ],
  media: [
    shot('wide', 'radial-gradient(circle at 20% 0,#1b2a55,#07090f 70%)', col([
      row([t('Home', '#fff', 11, 'font-weight:700'), t('20:45', '#fff', 11, 'margin-left:auto;font-weight:300')]),
      ...rep(2, r => row(rep(4, i => col([b('10px', '10px', ['#e45d8f', '#e55', '#4b9fd5', '#5c6', '#f2b134', '#1db954', '#a99bff', '#6cb9c6'][r * 4 + i], 'border-radius:50%'), b('20px', '3px', 'rgba(255,255,255,.5)')], `flex:1;align-items:center;justify-content:center;background:rgba(255,255,255,${r === 0 && i === 0 ? .16 : .06});border-radius:7px;height:31px;${r === 0 && i === 0 ? 'outline:1.5px solid #6c9bff' : ''}`)), 'gap:4px')),
    ]), 'Home menu, driven by a controller'),
    shot('wide', '#07090f', col([
      t('Recently played', '#9ab', 6), row(rep(6, i => b('24px', '33px', `hsl(${i * 55 + 200} 45% 45%)`, i === 0 ? 'outline:1.5px solid #6c9bff' : '')), 'gap:4px'),
      t('Save points', '#9ab', 6), row(rep(5, i => b('30px', '18px', `hsl(${i * 40 + 20} 30% 30%)`)), 'gap:3px'),
    ]), 'Library and save points'),
  ],
  network: [
    shot('phone', '#f3f4f6', col([
      col([t('Internet', '#111827', 6, 'font-weight:800'), `<svg viewBox="0 0 60 16" style="width:100%;height:14px"><path d="M0 5 H22 V13 H27 V5 H60" fill="none" stroke="#16a34a" stroke-width="2"/></svg>`], 'background:#fff;padding:4px;border-radius:5px'),
      col([t('Devices', '#111827', 6, 'font-weight:800'), ...[['#16a34a', 'PC'], ['#dc2626', 'TV'], ['#16a34a', 'Sala']].map(([c, n]) => row([b('5px', '5px', c, 'border-radius:50%'), t(n, '#374151', 5), b('14px', '6px', '#2563eb', 'border-radius:3px;margin-left:auto')]))], 'background:#fff;padding:4px;border-radius:5px'),
      row(rep(3, () => b('14px', '9px', '#e5e7eb')), 'background:#fff;padding:4px;border-radius:5px;justify-content:center'),
    ]), 'Dashboard'),
    shot('wide', '#0f1115', col([
      ...[['Internet is back · was down for 4 min', '#16a34a'], ['TV has been on for a while', '#d97706'], ['PC turned off', '#6b7280']].map(([s, c]) => row([b('3px', '14px', c), t(s, '#e5e7eb', 6)], 'background:#181b22;padding:5px;border-radius:5px')),
      row([b('16px', '6px', '#16a34a'), t('ad blocking for the whole house', '#8b93a3', 5)], 'margin-top:auto'),
    ]), 'Alerts on the phone'),
  ],
  arcane: [
    shot('wide', 'radial-gradient(circle,#3a2412,#1f1108)', col([
      t('ARCANE', '#d9b25f', 13, "font-family:Georgia,serif;font-style:italic;text-align:center;letter-spacing:2px"), t('PLANEBOUND', '#d9b25f', 9, "font-family:Georgia,serif;text-align:center;letter-spacing:3px"),
      ...['Continue', 'New Game', 'Test Field'].map((s, i) => t(s, i ? '#a68a5e' : '#f1e2b8', 7, `text-align:center;font-family:Georgia,serif;${i ? '' : 'text-decoration:underline'}`)),
    ], 'justify-content:center;height:100%'), 'Title screen'),
    shot('wide', '#3f7a3a', `<div style="position:absolute;inset:0;image-rendering:pixelated;background:repeating-conic-gradient(#3f7a3a 0 25%,#478542 0 50%) 0 0/16px 16px"></div>
      <i style="position:absolute;left:0;right:0;top:44px;height:16px;background:#c9a66b"></i>
      ${rep(5, i => `<i style="position:absolute;left:${10 + i * 34}px;top:${[14, 70, 20, 78, 12][i]}px;width:12px;height:12px;background:#2a5a2a;border-radius:2px"></i>`).join('')}
      <i style="position:absolute;left:70px;top:44px;width:10px;height:14px;background:#e8d9b0;border:2px solid #6a4a2a;border-radius:1px"></i>
      <i style="position:absolute;left:83px;top:48px;width:12px;height:3px;background:#dfe5ea"></i>
      <i style="position:absolute;left:120px;top:46px;width:12px;height:12px;background:#7b3fa0;border-radius:1px"></i>
      <div class="r" style="position:absolute;left:5px;top:5px;gap:2px">${rep(4, i => b('7px', '7px', i < 3 ? '#e23d2e' : '#5a2a2a', 'border-radius:1px')).join('')}</div>
      <div class="r" style="position:absolute;right:5px;bottom:5px;gap:2px">${rep(4, i => b('13px', '13px', ['#f3efe4', '#4b9fd5', '#333', '#5c6'][i], 'border:1.5px solid #d9b25f;border-radius:2px')).join('')}</div>`, 'Real-time combat and the grimoire'),
  ],
  eldmere: [
    shot('wide', 'linear-gradient(#1a1430,#2a1f4a)', `
      <div class="r" style="position:absolute;left:6px;top:6px">${b('14px', '14px', '#6a5a9a', 'border-radius:50%;border:1.5px solid #c39a45')}${t('20', '#ecd08a', 8, 'font-weight:800')}</div>
      <div class="r" style="position:absolute;left:6px;bottom:6px">${b('14px', '14px', '#9a7a5a', 'border-radius:50%;border:1.5px solid #c39a45')}${t('20', '#ecd08a', 8, 'font-weight:800')}${rep(4, () => b('4px', '6px', '#4b9fd5', 'border-radius:50% 50% 50% 50%/60% 60% 40% 40%')).join('')}</div>
      <div class="c" style="position:absolute;left:42px;top:16px;gap:6px">${row(rep(4, i => b('16px', '22px', ['#7a3a3a', '#3a5a7a', '#3a6a4a', '#5a3a6a'][i], 'border:1px solid #c39a45'))) + row(rep(4, i => b('16px', '22px', ['#3a6a4a', '#7a6a3a', '#3a5a7a', '#7a3a3a'][i], `border:1px solid #c39a45;${i === 1 ? 'rotate:90deg;margin:0 4px' : ''}`)))}</div>
      <i style="position:absolute;right:8px;top:14px;width:34px;height:48px;background:#3a5a7a;border:2px solid #ecd08a;border-radius:4px"></i>
      <i style="position:absolute;right:6px;bottom:6px;width:44px;height:10px;background:#c39a45;border-radius:8px"></i>`, 'Card duel'),
    shot('wide', 'linear-gradient(120deg,#2a1f4a,#5a4a3a 60%,#c39a45)', col([
      t('CHAPTER 1 · ARRIVAL', '#ecd08a', 5, 'letter-spacing:1px'), t('THE GREAT HALL', '#f1e7d0', 12, 'font-family:Georgia,serif'), t('⚑ Find your house table', '#d8cfe8', 6, 'font-style:italic'),
      ...rep(3, i => row([b('10px', '10px', ['#9a7a5a', '#6a5a9a', '#5a8a7a'][i], 'border-radius:50%;border:1px solid #ecd08a'), b(`${34 + i * 8}px`, '4px', '#f1e7d0')])),
    ]), 'Exploring the academy'),
  ],
  rpg: [
    shot('wide', 'linear-gradient(#c9d6e6,#eef3f8 55%,#dfe7f0)', `
      <svg viewBox="0 0 190 104" style="position:absolute;inset:0;width:100%;height:100%"><path d="M0 70 L40 30 L70 60 L110 20 L150 58 L190 36 V104 H0Z" fill="#b4c3d6"/><path d="M0 84 Q60 66 110 82 T190 76 V104 H0Z" fill="#f6f9fc"/><path d="M60 80 l5 -22 l5 22z M84 84 l4 -17 l4 17z" fill="#2d3a4a"/></svg>
      <div class="c" style="position:absolute;left:6px;top:5px;gap:1px">${t('THE CRUEL WINTER', '#2d3a4a', 5, 'letter-spacing:1px')}${t('Chapter I', '#1d2433', 8, 'font-family:Georgia,serif')}</div>
      <div class="c" style="position:absolute;right:6px;top:5px;gap:2px;align-items:flex-end">${t('Day 1 · morning', '#1d2433', 6)}${row(rep(10, i => b('4px', '4px', i < 3 ? '#4b9fd5' : 'rgba(29,36,51,.25)', 'border-radius:50%')), 'gap:1.5px')}</div>
      <div class="r" style="position:absolute;left:5px;right:5px;bottom:5px;background:rgba(15,20,35,.82);padding:5px;border-radius:5px">${t('T', '#ecd08a', 13, 'font-family:Georgia,serif')}${col([b('100px', '3px', '#e8e8f0'), b('84px', '3px', '#e8e8f0'), b('60px', '3px', '#e8e8f0')], 'gap:2px')}</div>`, 'On the TV: the story'),
    shot('wide', 'radial-gradient(circle,#1b2540,#0b0f1c)', col([
      row([b('30px', '30px', '#f3ead2', 'border-radius:6px;rotate:-8deg;display:grid;place-items:center'), b('30px', '30px', '#f3ead2', 'border-radius:6px;rotate:10deg')], 'justify-content:center;gap:10px'),
      t('5 + 3 talent = 8 · needed 6', '#d8deea', 6, 'text-align:center'), t('Success!', '#5dd879', 9, 'text-align:center;font-weight:800'),
    ], 'justify-content:center;height:100%'), 'Dice decide'),
    shot('phone', '#0b0f1c', col([t('YOUR MOVE', '#ecd08a', 6), ...rep(3, i => row([t(String(i + 1), '#ecd08a', 6), b(`${30 + i * 5}px`, '4px', '#d8deea')], 'background:#1b2540;padding:5px;border-radius:5px')), b('100%', '12px', 'transparent', 'border:1px dashed #5a6a8a;border-radius:5px'), t('or write your own action', '#7a88a6', 5, 'text-align:center')]), 'On the phone: choices'),
  ],
};

/* ---------- Seeds HQ: telas genéricas recriadas (NDA: sem dados reais nem detalhes internos) ---------- */
const SG = '#ffa35a', SBG = '#fff8f0', SINK = '#3f3d3b';   // paleta da marca Seeds
Object.assign(SHOTS, {
  hub: [
    shot('wide', SBG, col([
      row([b('8px', '8px', SG, 'border-radius:50%'), b('46px', '5px', SINK), b('18px', '7px', SG, 'border-radius:6px;margin-left:auto')]),
      row(rep(4, i => col([t(['DESIGN', 'CONTENT', 'REVIEW', 'DONE'][i], '#6b7480', 5), ...rep([3, 2, 2, 3][i], k => col([b('100%', '3px', '#c9d1d8'), b('60%', '3px', '#c9d1d8'), b('8px', '4px', ['#e07a3f', '#3b82c4', '#8e6bd8', SG][(i + k) % 4], 'border-radius:4px')], 'background:#fff;padding:3px;border-radius:3px;gap:2px;box-shadow:0 1px 0 #d9dee3'))], 'flex:1;gap:3px')), 'align-items:flex-start;gap:4px'),
    ]), 'Every team on one board'),
    shot('wide', SINK, col([
      row(rep(3, i => col([t(['ON TRACK', 'LATE', 'THIS WEEK'][i], '#9aa0ab', 5), t(['●●●●○', '●○○○○', '●●●○○'][i], [SG, '#e45d8f', '#f2b134'][i], 9)], 'flex:1;background:#262d3d;padding:5px;border-radius:5px;gap:2px')), 'gap:4px'),
      `<svg viewBox="0 0 180 40" style="width:100%;height:38px"><path d="M0 34 L25 28 L50 30 L75 18 L100 20 L125 10 L150 12 L180 4" fill="none" stroke="${SG}" stroke-width="2.5"/><path d="M0 36 L180 36" stroke="#3a4356"/></svg>`,
      t('the owner sees it live, no reports needed', '#9aa0ab', 5),
    ]), 'Real-time view for the owner'),
  ],
  lms: [
    shot('phone', '#ffffff', col([
      row([b('10px', '10px', SG, 'border-radius:50%'), b('30px', '4px', SINK)]),
      ...rep(3, i => col([b('100%', '14px', ['#ffd9a8', '#bfe3f5', '#d9c9ff'][i]), b('70%', '3px', SINK), row([b(`${[80, 45, 10][i]}%`, '3px', SG), b(`${[20, 55, 90][i]}%`, '3px', '#e3e7eb')], 'gap:0')], 'gap:2px')),
    ]), 'Student, on a phone'),
    shot('wide', SBG, row([
      col([t('CLASSES', '#6b7480', 5), ...rep(5, i => row([b('5px', '5px', i === 1 ? SG : '#c9d1d8', 'border-radius:50%'), b(`${28 + (i * 7) % 16}px`, '3px', i === 1 ? SINK : '#aab2bb')]))], 'background:#fff;padding:5px;border-radius:5px;width:56px'),
      col([row(rep(3, i => col([t(['DONE', 'DOING', 'TO DO'][i], '#6b7480', 5), b('100%', '16px', [SG, '#f2b134', '#e3e7eb'][i], 'border-radius:3px')], 'flex:1;gap:2px')), 'gap:4px'), ...rep(4, i => row([b('7px', '7px', '#c9d1d8', 'border-radius:50%'), b('40px', '3px', '#aab2bb'), b(`${20 + i * 12}px`, '4px', SG, 'border-radius:3px;margin-left:auto')]))], 'flex:1'),
    ]), 'School view (in progress)'),
  ],
  studio: [
    shot('wide', SBG, row([
      col([t('PAGES', '#6b7480', 5), ...rep(6, i => row([b('5px', '5px', i === 2 ? SG : '#c9d1d8'), b(`${24 + (i * 9) % 14}px`, '3px', i === 2 ? SINK : '#aab2bb')]))], 'background:#fff;padding:5px;border-radius:5px;width:50px'),
      col([b('70%', '6px', SINK), b('100%', '3px', '#aab2bb'), b('86%', '3px', '#aab2bb'), row([b('7px', '7px', 'transparent', `border:1.5px solid ${SG};border-radius:50%`), b('50px', '3px', '#aab2bb')]), row([b('7px', '7px', SG, 'border-radius:50%'), b('40px', '3px', '#aab2bb')]), b('44px', '9px', SG, 'border-radius:8px;margin-top:auto')], 'flex:1'),
      col([b('34px', '100%', '#fff', `border:2px solid ${SINK};border-radius:6px`)], 'height:100%'),
    ]), 'Editor with phone preview'),
    shot('phone', '#ffffff', col([
      b('80%', '5px', SINK), b('100%', '3px', '#aab2bb'),
      ...[['#e3e7eb', 0], [SG, 1], ['#e3e7eb', 0]].map(([c, on]) => row([b('8px', '8px', on ? SG : '#fff', `border:1.5px solid ${on ? SG : '#aab2bb'};border-radius:50%`), b('34px', '3px', '#6b7480')], `background:${on ? '#ffefdf' : '#fff8f0'};padding:4px;border-radius:4px`)),
      t('✓ Correct!', '#c9620f', 7, 'font-weight:800;text-align:center'),
    ]), 'Tap to answer, auto-corrected'),
  ],
  layout: [
    shot('wide', SBG, row([
      col([t('TEXT', '#6b7480', 5), ...rep(7, i => b(`${60 + (i * 13) % 36}%`, '3px', '#aab2bb'))], 'background:#fff;padding:6px;border-radius:4px;width:54px'),
      col([t('→', SG, 18, 'font-weight:800')], 'justify-content:center'),
      row(rep(2, p => col([b('100%', '16px', p ? '#bfe3f5' : '#ffd9a8'), b('60%', '4px', SINK), ...rep(4, i => b(`${90 - i * 9}%`, '2.5px', '#aab2bb')), b('22px', '10px', p ? '#ffd9a8' : '#d9c9ff', 'margin-top:auto')], 'flex:1;background:#fff;padding:5px;gap:3px;box-shadow:0 1px 3px rgba(0,0,0,.25)')), 'flex:1;gap:1px;align-items:stretch'),
    ]), 'From plain text to a finished spread'),
  ],
});
