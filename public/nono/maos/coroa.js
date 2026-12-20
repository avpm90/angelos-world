// Mão da Coroa do Sul no PC. O jogo se joga clicando na MESA (nuvem/src/coroa-tv.html com ?pc=1): lugares do mapa,
// peças da reserva, castelo, cartas do mercado e ações; a mesa manda nonoMesa({acao,...}) e aqui vira jogada (mesa()).
// O painel lateral (620px) fica com o que não está na mesa: sua vez, escolhas pendentes, sua corte (cartas com o mesmo
// desenho da TV), o diário e o início/fim da partida.
(() => {
  const K = { fundo: '#0A0A0F', card: '#14141B', card2: '#1C1C25', borda: '#23232D', roxo: '#7B6CFF', roxoC: '#A99BFF', roxoF: '#2A2150', txt: '#F2F1F7', suave: '#9C9BB0', verde: '#3FD39A', rosa: '#FF7A90' };
  const COR = { angelo: '#2F63D0', tata: '#C0242E' }; // no mapa (mesmas da TV)
  const CORC = { angelo: '#7FA2FF', tata: '#FF7A84' }; // na interface escura
  const OURO = '#E3B54A', OUROC = '#F3D06A';
  const RECS = ['ouro', 'pedra', 'trigo', 'favor'];
  const COR_REC = { ouro: '#F2C14E', pedra: '#B9C0CC', trigo: '#E9A55B', favor: '#C7B2FF' };
  const NOME_REC = { ouro: ['gold', 'gold'], pedra: ['stone', 'stones'], trigo: ['wheat', 'wheat'], favor: ['favor', 'favors'] };
  const NOME_PECA = { nobre: 'noble', bispo: 'bishop', cav: 'knight' };
  const NOME_PECAS = { nobre: 'nobles', bispo: 'bishops', cav: 'knights' };
  const rq = (r, n) => `${n} ${NOME_REC[r][n === 1 ? 0 : 1]}`;
  const juntar = (a) => (a.length <= 1 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
  const lista = (k) => juntar(RECS.filter((r) => k && k[r] > 0).map((r) => rq(r, k[r])));
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // O servidor já escreve "You" para o Angelo e troca "Tata" por "Nono".
  const vc = (t) => String(t ?? '');

  const REGIOES = { lavoro: 'Terra di Lavoro', capitanata: 'Capitanata', bari: 'Terra di Bari', otranto: 'Terra d\'Otranto', basilicata: 'Basilicata', calabria: 'Calabria', sicilia: 'Sicily' };
  const LOC = Object.fromEntries([
    ['gaeta', 'Gaeta', 'lavoro'], ['napoles', 'Naples', 'lavoro'], ['lucera', 'Lucera', 'capitanata'], ['vieste', 'Vieste', 'capitanata'],
    ['monte', 'Castel del Monte', 'bari'], ['bari', 'Bari', 'bari'], ['brindisi', 'Brindisi', 'otranto'], ['otranto', 'Otranto', 'otranto'],
    ['melfi', 'Melfi', 'basilicata'], ['matera', 'Matera', 'basilicata'], ['cosenza', 'Cosenza', 'calabria'], ['reggio', 'Reggio', 'calabria'],
    ['palermo', 'Palermo', 'sicilia'], ['catania', 'Catania', 'sicilia'], ['siracusa', 'Siracusa', 'sicilia'],
  ].map(([id, nome, reg]) => [id, { id, nome, reg }]));

  const COR_TIPO = { nobre: '#E3B54A', erudita: '#4FC3B0', clero: '#B48CFF', cavalaria: '#F08A5D', castelo: '#B9C0CC', decreto: '#FF7A90' };
  const NOME_TIPO = { nobre: 'Noble', erudita: 'Scholar', clero: 'Clergy', cavalaria: 'Knighthood', castelo: 'Castle', decreto: 'Decree' };

  /* ---------- desenhos ---------- */
  const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
    <linearGradient id="czOuro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF0B0"/><stop offset=".5" stop-color="#E3B54A"/><stop offset="1" stop-color="#9A6514"/></linearGradient>
    <linearGradient id="czPedra" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F2E4C4"/><stop offset="1" stop-color="#BFA57C"/></linearGradient>
    <linearGradient id="czMar" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#1E3F7A"/><stop offset=".6" stop-color="#122B5C"/><stop offset="1" stop-color="#0A1A3C"/></linearGradient>
    <symbol id="czNobre" viewBox="0 0 40 50"><ellipse cx="20" cy="46" rx="15" ry="3.5" fill="#000" opacity=".35"/><path d="M7 45C7 31 12 25 20 23C28 25 33 31 33 45Z" stroke="#1a0e06" stroke-width="1.6"/><circle cx="20" cy="16" r="7.5" stroke="#1a0e06" stroke-width="1.6"/><path d="M12 11L13 3.5L16.5 7.5L20 1.5L23.5 7.5L27 3.5L28 11Z" fill="url(#czOuro)" stroke="#4a2c06" stroke-width="1.2"/><path d="M14 33H26" stroke="#e3b54a" stroke-width="2.4"/><path d="M10 43C10 33 13 28 18 26" stroke="#fff" stroke-width="2" fill="none" opacity=".35" stroke-linecap="round"/></symbol>
    <symbol id="czBispo" viewBox="0 0 40 50"><ellipse cx="20" cy="46" rx="15" ry="3.5" fill="#000" opacity=".35"/><path d="M7 45C7 31 12 26 20 24C28 26 33 31 33 45Z" stroke="#1a0e06" stroke-width="1.6"/><path d="M12 24C11 12 16 6 20 1C24 6 29 12 28 24Z" stroke="#1a0e06" stroke-width="1.6"/><path d="M20 4V23M16 11H24" stroke="#e3b54a" stroke-width="2.2"/><path d="M20 25V44" stroke="#e3b54a" stroke-width="2.6"/><path d="M10 43C10 33 13 29 18 27" stroke="#fff" stroke-width="2" fill="none" opacity=".35" stroke-linecap="round"/></symbol>
    <symbol id="czCav" viewBox="0 0 40 50"><ellipse cx="20" cy="46" rx="15" ry="3.5" fill="#000" opacity=".35"/><path d="M7 45C7 32 12 27 20 25C28 27 33 32 33 45Z" stroke="#1a0e06" stroke-width="1.6"/><path d="M11 24V11C11 3 29 3 29 11V24Z" fill="#c9ccd2" stroke="#1a0e06" stroke-width="1.6"/><path d="M11 13H29" stroke="#1a0e06" stroke-width="2.6"/><path d="M20 16V23M17 19H23" stroke="#3a3a44" stroke-width="1.3"/><path d="M15 29H25V36C25 40 20 42 20 42C20 42 15 40 15 36Z" fill="url(#czOuro)" stroke="#4a2c06" stroke-width="1.1"/><path d="M20 30V41M16 34H24" stroke="#8a1018" stroke-width="1.6"/></symbol>
    <symbol id="czCastelo" viewBox="0 0 64 64"><ellipse cx="32" cy="58" rx="27" ry="5" fill="#000" opacity=".35"/><path d="M6 58C10 50 18 47 32 47C46 47 54 50 58 58Z" fill="#6f8a3c" stroke="#2a3010" stroke-width="1"/><path d="M14 52V30H50V52Z" fill="url(#czPedra)" stroke="#3a2410" stroke-width="1.3"/><path d="M14 30V26H18V30M22 30V26H26V30M30 30V26H34V30M38 30V26H42V30M46 30V26H50V30" fill="#e8d2a6" stroke="#3a2410" stroke-width="1"/><path d="M24 52V22H40V52Z" fill="url(#czPedra)" stroke="#3a2410" stroke-width="1.3"/><path d="M33 52V22H40V52Z" fill="#b89668" opacity=".7"/><path d="M24 22V17H27.5V22M30.5 22V17H33.5V22M36.5 22V17H40V22" fill="#e8d2a6" stroke="#3a2410" stroke-width="1"/><path d="M28 52V45C28 41 36 41 36 45V52Z" fill="#2a1a0c"/><path d="M10 52V34H18V52Z" fill="#d9c094" stroke="#3a2410" stroke-width="1.2"/><path d="M46 52V34H54V52Z" fill="#b89a6c" stroke="#3a2410" stroke-width="1.2"/><path d="M32 17V3" stroke="#3a2410" stroke-width="1.6"/><path d="M32 3.5C38 2 42 6 48 4.5L46 9L48 13.5C42 15 38 11 32 12.5Z" stroke="#1a0e06" stroke-width="1"/></symbol>
  </defs></svg>`;
  const IC = {
    ouro: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.2" fill="url(#czOuro)" stroke="#5a3a08" stroke-width="1"/><circle cx="12" cy="12" r="7.4" fill="none" stroke="#8a5a12" stroke-width=".9"/><path d="M12 7.2V16.8M7.2 12H16.8" stroke="#7a4c0c" stroke-width="1.7"/></svg>',
    pedra: '<svg viewBox="0 0 24 24"><path d="M2.5 21.5V15H11.5V21.5Z" fill="#c8bba4" stroke="#3a3028" stroke-width=".9"/><path d="M12.5 21.5V15H21.5V21.5Z" fill="#b2a48c" stroke="#3a3028" stroke-width=".9"/><path d="M7 14V7.5H17V14Z" fill="#d8ccb6" stroke="#3a3028" stroke-width=".9"/></svg>',
    trigo: `<svg viewBox="0 0 24 24"><path d="M12 22V5" stroke="#8a5a12" stroke-width="1.2" fill="none"/>${[0, 1, 2, 3].map((i) => `<ellipse cx="10.2" cy="${6 + i * 3}" rx="1.5" ry="2.5" transform="rotate(-30 10.2 ${6 + i * 3})" fill="#e7b84a" stroke="#7a4c0c" stroke-width=".5"/><ellipse cx="13.8" cy="${6 + i * 3}" rx="1.5" ry="2.5" transform="rotate(30 13.8 ${6 + i * 3})" fill="#f1c95c" stroke="#7a4c0c" stroke-width=".5"/>`).join('')}<ellipse cx="12" cy="3.6" rx="1.3" ry="2.3" fill="#f6d474" stroke="#7a4c0c" stroke-width=".5"/></svg>`,
    favor: '<svg viewBox="0 0 24 24"><path d="M3 19L3.8 7.5L8.3 12L12 4L15.7 12L20.2 7.5L21 19Z" fill="url(#czOuro)" stroke="#5a3a08" stroke-width="1"/><rect x="3" y="17.5" width="18" height="3.5" rx=".8" fill="url(#czOuro)" stroke="#5a3a08" stroke-width=".9"/><circle cx="12" cy="19.2" r="1.1" fill="#b8232c"/></svg>',
  };
  const ico = (r, t = 22) => `<span class="cz-ic" style="width:${t}px;height:${t}px">${IC[r]}</span>`;
  const peca = (t, q, w = 26) => `<svg viewBox="0 0 40 50" width="${w}" height="${Math.round(w * 1.25)}" aria-hidden="true"><use href="#cz${t === 'cav' ? 'Cav' : t === 'nobre' ? 'Nobre' : 'Bispo'}" fill="${COR[q]}"/></svg>`;
  const castelo = (q, w = 30) => `<svg viewBox="0 0 64 64" width="${w}" height="${w}" aria-hidden="true"><use href="#czCastelo" fill="${q ? COR[q] : '#888'}"/></svg>`;
  const ICO_TIPO = {
    nobre: '<path d="M4 17L5 8L9 12L12 5L15 12L19 8L20 17Z"/><rect x="4" y="17.5" width="16" height="2.5" rx=".6"/>',
    erudita: '<path d="M3 6C6 5 9 5 12 7C15 5 18 5 21 6V19C18 18 15 18 12 20C9 18 6 18 3 19Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M12 7V20" stroke="currentColor" stroke-width="1.6"/>',
    clero: '<path d="M7 21C6 12 9 6 12 2C15 6 18 12 17 21Z"/><path d="M12 6V13M9.5 9H14.5" stroke="#14141B" stroke-width="1.6"/>',
    cavalaria: '<path d="M5 4H19V12C19 17 15 20 12 21.5C9 20 5 17 5 12Z"/><path d="M12 6.5V18M8 11H16" stroke="#14141B" stroke-width="1.8"/>',
    castelo: '<path d="M5 21V9H19V21Z"/><path d="M4 9V5H7V7H10V5H14V7H17V5H20V9Z"/><path d="M10 21V16C10 14 14 14 14 16V21Z" fill="#14141B"/>',
    decreto: '<path d="M6 3H18V18C18 20 16 21 14 21H6C4 21 3 19.5 3 18.5H14V4Z"/><path d="M8 8H15M8 11H15M8 14H13" stroke="#14141B" stroke-width="1.4"/>',
  };
  const icoTipo = (t, cor, tam = 18) => `<svg viewBox="0 0 24 24" width="${tam}" height="${tam}" fill="${cor}" style="color:${cor};flex:none" aria-hidden="true">${ICO_TIPO[t]}</svg>`;
  const SVG_I = {
    peca: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a3 3 0 1 1 0 6a3 3 0 0 1 0-6Z"/><path d="M7 21c0-6 2-9 5-10c3 1 5 4 5 10Z"/></svg>',
    castelo: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M5 21V9H19V21Z"/><path d="M4 9V5H7V7H10V5H14V7H17V5H20V9"/><path d="M10 21V16C10 14 14 14 14 16V21"/></svg>',
    tributo: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/><path d="M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/></svg>',
    favor: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 18L4 7L8.5 11.5L12 4L15.5 11.5L20 7L21 18Z"/><path d="M3 21H21"/></svg>',
    passar: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M17 4a8 8 0 1 0 3 9a6 6 0 0 1-3-9Z" stroke-linejoin="round"/></svg>',
    voltar: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7l7 7"/></svg>',
    aviso: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v6M12 16.5v.5"/></svg>',
    mao: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11V5a1.5 1.5 0 0 1 3 0v5"/><path d="M12 10V4a1.5 1.5 0 0 1 3 0v6"/><path d="M15 10V6a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6h-1a6 6 0 0 1-4.6-2.2L4 14.5a1.6 1.6 0 0 1 2.4-2L9 15V11"/></svg>',
    robo: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="4" y="8" width="16" height="12" rx="4"/><path d="M12 4v4" stroke-linecap="round"/><circle cx="9" cy="14" r="1.3" fill="currentColor"/><circle cx="15" cy="14" r="1.3" fill="currentColor"/></svg>',
  };
  /* ---------- cartas com o MESMO desenho da mesa da TV (copiado de nuvem/src/coroa-tv.html por montar-arte.mjs) ---------- */
  const TV = (() => {
const CARTA={"falcoeiro":{"id":"falcoeiro","nome":"The Falconer","tipo":"nobre","arte":"nobre","custo":{"ouro":2},"pts":2,"aoCav":{"favor":1},"texto":"Each time you send a knight, gain 1 favor.","flav":"Hunting with birds is as noble as ruling."},"senescal":{"id":"senescal","nome":"The Seneschal","tipo":"nobre","arte":"nobre","custo":{"ouro":3},"pts":3,"tributo":{"ouro":1},"texto":"When you collect tribute, gain 1 extra gold.","flav":"Whoever keeps the pantry keeps the castle."},"condestavel":{"id":"condestavel","nome":"The Constable","tipo":"nobre","arte":"nobre","custo":{"ouro":2,"trigo":1},"pts":2,"aoCastelo":{"ouro":2},"texto":"Each time you build a castle, gain 2 gold.","flav":"Every wall has its price."},"camerlengo":{"id":"camerlengo","nome":"The Chamberlain","tipo":"nobre","arte":"nobre","custo":{"ouro":4},"pts":5,"texto":"Keeps the keys to the royal treasury. No other effect.","flav":"Not a coin leaves without his blessing."},"sabia":{"id":"sabia","nome":"The Sage of Salerno","tipo":"erudita","arte":"erudita","custo":{"ouro":1,"trigo":1},"pts":3,"colheita":"menor","texto":"At the end of each round, gain 1 of the resource you have the least of.","flav":"At the school of Salerno, knowledge heals."},"tradutor":{"id":"tradutor","nome":"The Translator of Toledo","tipo":"erudita","arte":"erudita","custo":{"ouro":2},"pts":2,"agora":{"favor":2},"texto":"When she joins your court, gain 2 favor.","flav":"From Arabic to Latin, nothing is lost."},"astrologo":{"id":"astrologo","nome":"The Astrologer","tipo":"erudita","arte":"erudita","custo":{"ouro":2,"favor":1},"pts":4,"texto":"Reads the sky for the emperor. No other effect.","flav":"The stars serve the realm too."},"poeta":{"id":"poeta","nome":"The Sicilian Poet","tipo":"erudita","arte":"erudita","custo":{"ouro":1,"trigo":1},"pts":2,"colheita":{"favor":1},"texto":"At the end of each round, gain 1 favor.","flav":"Verses in the people's tongue, at the king's court."},"arcebispo":{"id":"arcebispo","nome":"The Archbishop","tipo":"clero","arte":"clero","custo":{"ouro":2,"favor":1},"pts":3,"agora":{"bispo":1},"texto":"When he joins your court, gain 1 extra bishop in reserve.","flav":"Crowned kings and buried emperors."},"abade":{"id":"abade","nome":"The Abbot","tipo":"clero","arte":"clero","custo":{"trigo":2},"pts":2,"aoBispo":{"pedra":1},"texto":"Each time you send a bishop, gain 1 stone.","flav":"Ora et labora, and stone upon stone."},"legado":{"id":"legado","nome":"The Papal Legate","tipo":"clero","arte":"clero","custo":{"favor":2},"pts":4,"aoBispo":{"ouro":1},"texto":"Each time you send a bishop, gain 1 gold.","flav":"Rome is watching closely."},"capelao":{"id":"capelao","nome":"The Chaplain","tipo":"clero","arte":"clero","custo":{"ouro":1},"pts":1,"colheita":{"trigo":1},"texto":"At the end of each round, gain 1 wheat.","flav":"Our daily bread, blessed."},"teutonico":{"id":"teutonico","nome":"The Teutonic Knight","tipo":"cavalaria","arte":"cavalaria","custo":{"ouro":2,"trigo":1},"pts":3,"agora":{"cav":1},"texto":"When he joins your court, gain 1 extra knight in reserve.","flav":"Came from the north with the cross on his chest."},"arqueiros":{"id":"arqueiros","nome":"The Archers","tipo":"cavalaria","arte":"cavalaria","custo":{"ouro":2},"pts":2,"cavGratis":true,"texto":"Sending a knight costs no wheat.","flav":"Loyal to the emperor, and to no one else."},"mestre":{"id":"mestre","nome":"The Master-at-Arms","tipo":"cavalaria","arte":"cavalaria","custo":{"ouro":3},"pts":3,"aoCastelo":{"favor":1},"texto":"Each time you build a castle, gain 1 favor.","flav":"Sharp sword, guarded wall."},"escudeiro":{"id":"escudeiro","nome":"The Squire","tipo":"cavalaria","arte":"cavalaria","custo":{"trigo":1},"pts":1,"agora":{"cav":1},"texto":"When he joins your court, gain 1 extra knight in reserve.","flav":"One day, he will be a knight too."},"monte":{"id":"monte","nome":"Castel del Monte","tipo":"castelo","arte":"castelo","custo":{"pedra":3,"ouro":2},"pts":6,"aoCastelo":{"favor":2},"texto":"Eight towers, eight sides. Each time you build a castle, gain 2 favor.","flav":"A crown of stone on the hill."},"pedreiro":{"id":"pedreiro","nome":"The Master Mason","tipo":"castelo","arte":"castelo","custo":{"ouro":2},"pts":2,"desconto":{"pedra":1},"texto":"Your castles cost 1 less stone.","flav":"Every stone in its place."},"pedreira":{"id":"pedreira","nome":"The Trani Quarry","tipo":"castelo","arte":"castelo","custo":{"ouro":2},"pts":2,"tributo":{"pedra":1},"texto":"When you collect tribute, gain 1 extra stone.","flav":"The white stone of Apulia."},"torreao":{"id":"torreao","nome":"The Keep","tipo":"castelo","arte":"castelo","custo":{"pedra":2,"ouro":1},"pts":4,"nobreProduz":1,"texto":"At tribute, each of your nobles produces 1 more.","flav":"From the top of the tower, you can see the whole realm."},"melfi":{"id":"melfi","nome":"The Diet of Melfi","tipo":"decreto","arte":"decreto","custo":{"favor":1},"pts":5,"fim":"bispos4","texto":"End of game: with bishops in 4 regions, gain 5 prestige.","flav":"May the emperor's law hold across the realm."},"constituicoes":{"id":"constituicoes","nome":"The Constitutions","tipo":"decreto","arte":"decreto","custo":{"favor":2},"pts":6,"fim":"castelos5","texto":"End of game: with 5 castles built, gain 6 prestige.","flav":"The whole realm under one law."},"feira":{"id":"feira","nome":"The Foggia Fair","tipo":"decreto","arte":"decreto","custo":{"favor":1},"pts":4,"fim":"ouro8","texto":"End of game: with 8 gold saved, gain 4 prestige.","flav":"Merchants from three seas in a single square."},"cruzada":{"id":"cruzada","nome":"The Crusade","tipo":"decreto","arte":"decreto","custo":{"favor":2},"pts":5,"fim":"cav3","texto":"End of game: with 3 knights on the map, gain 5 prestige.","flav":"Jerusalem without shedding blood."},"celeiros":{"id":"celeiros","nome":"The Royal Granaries","tipo":"decreto","arte":"decreto","custo":{"favor":1},"pts":5,"fim":"nobres3","texto":"End of game: with nobles in 3 castles, gain 5 prestige.","flav":"Stored wheat is peace assured."},"duas":{"id":"duas","nome":"The Two Sicilies","tipo":"decreto","arte":"decreto","custo":{"favor":2},"pts":6,"fim":"regioes4","texto":"End of game: with castles in 4 regions, gain 6 prestige.","flav":"From the island to the mainland, one realm."}};
const IC={
 ouro:`<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10.2" fill="url(#gGold)" stroke="#5a3a08" stroke-width="1"/><circle cx="12" cy="12" r="7.4" fill="none" stroke="#8a5a12" stroke-width=".9"/><path d="M12 7.2V16.8M7.2 12H16.8" stroke="#7a4c0c" stroke-width="1.7"/><circle cx="12" cy="12" r="1.6" fill="#fff3c0"/><path d="M6 8a7 7 0 0 1 5-3.4" stroke="#fff" stroke-width="1.2" fill="none" opacity=".7" stroke-linecap="round"/></svg>`,
 pedra:`<svg viewBox="0 0 24 24"><path d="M2.5 21.5V15H11.5V21.5Z" fill="#c8bba4" stroke="#3a3028" stroke-width=".9"/><path d="M12.5 21.5V15H21.5V21.5Z" fill="#b2a48c" stroke="#3a3028" stroke-width=".9"/><path d="M7 14V7.5H17V14Z" fill="#d8ccb6" stroke="#3a3028" stroke-width=".9"/><path d="M2.5 15H11.5L10.5 16.2H3.5ZM7 7.5H17L16 8.7H8Z" fill="#fff" opacity=".5"/><path d="M4 18.5H7M15 18H18M10 11H13" stroke="#6a5a48" stroke-width=".6"/></svg>`,
 trigo:`<svg viewBox="0 0 24 24"><path d="M12 22V5M12 22L7.5 9M12 22L16.5 9" stroke="#8a5a12" stroke-width="1.1" fill="none"/>${[0,1,2,3].map(i=>`<ellipse cx="10.2" cy="${6+i*3}" rx="1.4" ry="2.4" transform="rotate(-30 10.2 ${6+i*3})" fill="#e7b84a" stroke="#7a4c0c" stroke-width=".5"/><ellipse cx="13.8" cy="${6+i*3}" rx="1.4" ry="2.4" transform="rotate(30 13.8 ${6+i*3})" fill="#f1c95c" stroke="#7a4c0c" stroke-width=".5"/>`).join('')}<ellipse cx="12" cy="3.6" rx="1.3" ry="2.3" fill="#f6d474" stroke="#7a4c0c" stroke-width=".5"/><path d="M8.5 15.5Q12 17.5 15.5 15.5" stroke="#b8232c" stroke-width="1.6" fill="none"/></svg>`,
 favor:`<svg viewBox="0 0 24 24"><path d="M3 19L3.8 7.5L8.3 12L12 4L15.7 12L20.2 7.5L21 19Z" fill="url(#gGold)" stroke="#5a3a08" stroke-width="1"/><rect x="3" y="17.5" width="18" height="3.5" rx=".8" fill="url(#gGoldV)" stroke="#5a3a08" stroke-width=".9"/><circle cx="12" cy="19.2" r="1.1" fill="#b8232c"/><circle cx="7" cy="19.2" r=".9" fill="#2f63d0"/><circle cx="17" cy="19.2" r=".9" fill="#2f63d0"/><circle cx="12" cy="4" r="1.3" fill="#fff0b0" stroke="#5a3a08" stroke-width=".5"/><circle cx="3.8" cy="7.5" r="1" fill="#fff0b0"/><circle cx="20.2" cy="7.5" r="1" fill="#fff0b0"/></svg>`,
 coroa:`<svg viewBox="0 0 24 24"><path d="M4 17L5 8L9 12L12 5L15 12L19 8L20 17Z" fill="#f3d06a" stroke="#6b4410" stroke-width="1"/><rect x="4" y="16.5" width="16" height="3" fill="#f3d06a" stroke="#6b4410" stroke-width=".9"/></svg>`,
 torre:`<svg viewBox="0 0 24 24"><path d="M6 21V8H18V21Z" fill="#f3d06a" stroke="#6b4410" stroke-width="1"/><path d="M5 8V4H8V6H10.5V4H13.5V6H16V4H19V8Z" fill="#f3d06a" stroke="#6b4410" stroke-width="1"/><path d="M10 21V16C10 13.5 14 13.5 14 16V21Z" fill="#6b4410"/></svg>`,
 pergaminho:`<svg viewBox="0 0 24 24"><path d="M6 4H18V18C18 20 16 21 14 21H6C4 21 3 19.5 3 18.5H14V5Z" fill="#f6e2a8" stroke="#6b4410" stroke-width="1"/><path d="M8 8H15M8 11H15M8 14H13" stroke="#6b4410" stroke-width="1"/><circle cx="17" cy="18" r="2.6" fill="#c0242e" stroke="#6b4410" stroke-width=".6"/></svg>`,
 olho:`<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="#f3d06a" stroke-width="1.6"/><path d="M12 5L13.6 10.4L19 12L13.6 13.6L12 19L10.4 13.6L5 12L10.4 10.4Z" fill="#f3d06a"/></svg>`
};
const ARCH="M10 185V80C12 40 72 14 120 3C168 14 228 40 230 80V185Z";
function arte(inner){
  const ros=(x,y)=>`<g transform="translate(${x} ${y})"><circle r="9" fill="url(#gCrim)" stroke="#5a3a08" stroke-width="1.2"/><circle r="5.6" fill="url(#gLapis)" stroke="#f3d06a" stroke-width=".9"/>${[0,1,2,3].map(i=>`<circle cx="${(3.2*Math.cos(i*1.5708)).toFixed(1)}" cy="${(3.2*Math.sin(i*1.5708)).toFixed(1)}" r="1.4" fill="#f6dc84"/>`).join('')}<circle r="1.2" fill="#fff4c0"/></g>`;
  const vinha=(x,s)=>`<path d="M${x} 6C${x+s*10} 14 ${x+s*4} 26 ${x+s*16} 34C${x+s*24} 40 ${x+s*30} 52 ${x+s*44} 56" stroke="#7a4a10" stroke-width="1.2" fill="none" opacity=".75"/><circle cx="${x+s*16}" cy="34" r="2.2" fill="#b8232c"/><circle cx="${x+s*44}" cy="56" r="2.2" fill="#2f55b0"/><path d="M${x+s*6} 20q${s*6} -4 ${s*8} 2q${-s*6} 2 ${-s*8} -2z" fill="#3a7a3a"/><path d="M${x+s*30} 46q${s*6} -4 ${s*8} 2q${-s*6} 2 ${-s*8} -2z" fill="#3a7a3a"/>`;
  return `<svg viewBox="0 0 240 185" preserveAspectRatio="none"><rect width="240" height="185" fill="url(#pGold)"/>
  <rect width="240" height="185" fill="url(#gGold)" opacity=".45"/>
  ${vinha(4,1)}${vinha(236,-1)}${ros(22,22)}${ros(218,22)}
  <g clip-path="url(#cArch)">${inner}<path d="${ARCH}" fill="none" stroke="#000" stroke-width="14" opacity=".18" filter="url(#fSoft)"/></g>
  <path d="${ARCH}" fill="none" stroke="#3a2206" stroke-width="5"/>
  <path d="${ARCH}" fill="none" stroke="#f6dc84" stroke-width="1.6"/>
  <rect x=".5" y=".5" width="239" height="184" fill="none" stroke="#5a3a08" stroke-width="1"/></svg>`;
}
/* ---------- ilustrações ---------- */
const ARTE={
falcoeiro: ()=>`<rect width="240" height="185" fill="url(#pDiaB)"/>
 <radialGradient id="lF" cx=".5" cy=".55" r=".6"><stop offset="0" stop-color="#fff2c0" stop-opacity=".28"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
 <rect width="240" height="185" fill="url(#lF)"/>
 <!-- árvore -->
 <g transform="translate(200 0)">
  <path d="M0 168C-3 150 3 132 -1 110M0 140C8 132 12 128 16 120" stroke="#4a2c14" stroke-width="5" fill="none" stroke-linecap="round"/>
  <circle cx="-2" cy="98" r="24" fill="#24583a"/><circle cx="-16" cy="108" r="15" fill="#2f6e44"/><circle cx="12" cy="106" r="16" fill="#1f4f33"/><circle cx="-4" cy="86" r="16" fill="#3f8a52"/><circle cx="8" cy="92" r="10" fill="#357a4a"/>
  ${[[-10,92],[4,100],[-18,106],[10,112],[0,80],[-8,112]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.6" fill="#f2c34a" stroke="#7a4a10" stroke-width=".6"/>`).join('')}
  <path d="M-14 82q6 -6 14 -4" stroke="#8fcf8a" stroke-width="1.4" fill="none" opacity=".7"/>
 </g>
 <!-- morros e chão -->
 <path d="M0 150C40 138 80 146 120 142C170 138 210 142 240 136V185H0Z" fill="#4a8a44"/>
 <path d="M0 162C60 154 140 160 240 152V185H0Z" fill="#2f6a30"/>
 <path d="M0 172C80 166 160 172 240 166V185H0Z" fill="#245626"/>
 ${Array.from({length:22},(_,i)=>{const x=8+i*10.5+(i%3)*2,y=160+(i%4)*5;return `<path d="M${x} ${y}l-2 -6M${x} ${y}l2 -7M${x} ${y}l4 -5" stroke="#7fc46e" stroke-width=".9"/>`}).join('')}
 ${[[30,170,'#f4efe2'],[60,176,'#d9414a'],[170,172,'#f4efe2'],[190,178,'#f3d06a'],[14,178,'#f3d06a'],[150,178,'#d9414a']].map(([x,y,c])=>`<g transform="translate(${x} ${y})">${[0,1,2,3,4].map(i=>`<circle cx="${(2*Math.cos(i*1.256)).toFixed(1)}" cy="${(2*Math.sin(i*1.256)).toFixed(1)}" r="1.5" fill="${c}"/>`).join('')}<circle r="1" fill="#f3b02a"/></g>`).join('')}
 <ellipse cx="128" cy="172" rx="42" ry="5" fill="#0d2a10" opacity=".45"/>
 <!-- manto azul atrás -->
 <path d="M106 102C92 120 88 150 84 170L102 173C104 144 108 120 114 104Z" fill="url(#gLapis)" stroke="#0a1436" stroke-width="1.1"/>
 <path d="M146 102C160 122 166 150 170 170L152 173C150 144 146 120 140 104Z" fill="url(#gLapis)" stroke="#0a1436" stroke-width="1.1"/>
 <path d="M88 160C92 140 96 124 104 110" stroke="#f3d06a" stroke-width="1.4" fill="none"/>
 <path d="M166 160C162 140 158 124 150 110" stroke="#f3d06a" stroke-width="1.4" fill="none"/>
 <!-- túnica -->
 <path d="M100 172C102 142 105 120 111 104L143 104C149 120 152 142 154 172Z" fill="url(#gCrim)" stroke="#3a0a0c" stroke-width="1.3"/>
 <path d="M115 110C113 130 112 150 112 170M127 108V171M139 110C141 130 142 150 142 170" stroke="#5a0a10" stroke-width="1" opacity=".6"/>
 <path d="M101 166C118 171 136 171 153 166L154 172C136 177 118 177 100 172Z" fill="url(#gGoldV)" stroke="#4a2c06" stroke-width=".8"/>
 ${[106,114,122,130,138,146].map(x=>`<circle cx="${x}" cy="170.5" r=".9" fill="#b8232c"/>`).join('')}
 <path d="M108 128H146L145 133H109Z" fill="url(#gGoldV)" stroke="#4a2c06" stroke-width=".7"/>
 <rect x="124" y="127.5" width="6" height="6" rx="1" fill="#2f55b0" stroke="#f3d06a" stroke-width=".8"/>
 <!-- gola de arminho -->
 <path d="M108 104C116 112 138 112 146 104C142 98 112 98 108 104Z" fill="#f6f1e4" stroke="#6a5a48" stroke-width=".8"/>
 ${[113,120,127,134,141].map(x=>`<path d="M${x} 104l-1 3h2z" fill="#1a1006"/>`).join('')}
 <!-- braço com luva -->
 <path d="M112 110C100 114 88 112 78 104L73 112C86 122 102 124 116 120Z" fill="url(#gCrim)" stroke="#3a0a0c" stroke-width="1.1"/>
 <path d="M80 104C78 108 76 110 74 112" stroke="#f3d06a" stroke-width="2"/>
 <path d="M66 100C64 106 70 112 76 110C80 108 80 102 76 98Z" fill="#7a4a22" stroke="#2a1606" stroke-width="1"/>
 <path d="M70 108C66 116 68 124 64 130M72 109C72 118 76 122 74 130" stroke="#8a5a2a" stroke-width=".8" fill="none"/>
 <!-- outra mão -->
 <ellipse cx="146" cy="126" rx="4.5" ry="4" fill="url(#gSkin)" stroke="#6a3a1c" stroke-width=".8"/>
 <!-- falcão -->
 <path d="M58 104L52 128L58 126L60 131L64 124Z" fill="#5a3a1c" stroke="#1a0e06" stroke-width=".8"/>
 <path d="M54 112L58 126M57 110L60 129" stroke="#c9a070" stroke-width=".6"/>
 <ellipse cx="66" cy="90" rx="10" ry="15" transform="rotate(-12 66 90)" fill="#7a5230" stroke="#1a0e06" stroke-width="1.1"/>
 <ellipse cx="68" cy="92" rx="5.5" ry="10" transform="rotate(-12 68 92)" fill="#ead6b0"/>
 ${[[66,86],[69,90],[66,94],[70,96],[67,99],[70,84]].map(([x,y])=>`<path d="M${x} ${y}q1 1.6 2 0" stroke="#5a3a1c" stroke-width=".9" fill="none"/>`).join('')}
 <path d="M58 80C52 92 54 104 60 112C62 100 64 90 66 82Z" fill="#4a2e14" stroke="#1a0e06" stroke-width=".9"/>
 <path d="M58 88L62 100M57 95L61 106" stroke="#a07a4a" stroke-width=".6"/>
 <circle cx="68" cy="72" r="7" fill="#6a4426" stroke="#1a0e06" stroke-width="1"/>
 <path d="M62 70C62 62 74 62 74 70L72 74L64 74Z" fill="url(#gCrim)" stroke="#2a0606" stroke-width=".9"/>
 <path d="M68 63C67 58 69 55 72 54C71 58 71 60 70 63" fill="url(#gGold)" stroke="#5a3a08" stroke-width=".5"/>
 <path d="M62.5 71L60 72.5L61.6 75L63.5 73.5Z" fill="#f3c24a" stroke="#3a2206" stroke-width=".6"/>
 <path d="M64 76l1 3 2 -2" stroke="#e8b84a" stroke-width="1.1" fill="none"/>
 <!-- cabeça -->
 <rect x="122" y="94" width="10" height="8" fill="url(#gSkin)"/>
 <path d="M113 84C112 72 118 66 127 66C136 66 142 72 141 84C140 92 134 98 127 98C120 98 114 92 113 84Z" fill="url(#gSkin)" stroke="#6a3a1c" stroke-width="1"/>
 <path d="M113 84C111 72 117 64 127 64C137 64 143 72 141 84C139 78 136 74 134 74C128 75 122 75 118 74C116 76 114 80 113 84Z" fill="#7a4620" stroke="#3a1a08" stroke-width=".8"/>
 <path d="M115 86C116 96 121 102 127 102C133 102 138 96 139 86C136 90 132 92 127 92C122 92 118 90 115 86Z" fill="#7a4620" stroke="#3a1a08" stroke-width=".8"/>
 <path d="M122 90Q127 92 132 90" stroke="#5a1a10" stroke-width="1.1" fill="none"/>
 <path d="M120 80.5h4M130 80.5h4" stroke="#2a1606" stroke-width="1.2" stroke-linecap="round"/>
 <path d="M127 81v5l-1.6 1" stroke="#9a5a3a" stroke-width=".9" fill="none"/>
 <circle cx="119.5" cy="86" r="2.2" fill="#e07a6a" opacity=".35"/><circle cx="134.5" cy="86" r="2.2" fill="#e07a6a" opacity=".35"/>
 <!-- coroa -->
 <path d="M114 70L115.5 56L120.5 63L127 52L133.5 63L138.5 56L140 70Z" fill="url(#gGold)" stroke="#4a2c06" stroke-width="1.1"/>
 <path d="M114 70H140L139.5 74H114.5Z" fill="url(#gGoldV)" stroke="#4a2c06" stroke-width=".8"/>
 <circle cx="127" cy="71.8" r="1.6" fill="#b8232c"/><circle cx="120" cy="71.8" r="1.2" fill="#2f55b0"/><circle cx="134" cy="71.8" r="1.2" fill="#2f55b0"/>
 <circle cx="127" cy="52" r="1.6" fill="#fff0b0" stroke="#4a2c06" stroke-width=".5"/>
 <!-- auréola sutil de luz -->
 <circle cx="127" cy="80" r="26" fill="none" stroke="#f6dc84" stroke-width="1.2" stroke-dasharray="1.5 3" opacity=".8"/>`,

sabia: ()=>`<rect width="240" height="185" fill="url(#pDiaR)"/>
 <radialGradient id="lS" cx=".55" cy=".45" r=".6"><stop offset="0" stop-color="#ffe6b0" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
 <rect width="240" height="185" fill="url(#lS)"/>
 <!-- prateleira de frascos -->
 <path d="M24 64H92" stroke="#5a3a1c" stroke-width="4"/>
 <g><path d="M32 64V52C28 50 28 44 32 42V38H36V42C40 44 40 50 36 52V64Z" fill="#7ac0b0" stroke="#1a3a34" stroke-width=".8" opacity=".95"/>
 <path d="M50 64V48H58V64Z" fill="#c78a3a" stroke="#3a1a06" stroke-width=".8"/><path d="M49 48H59V45H49Z" fill="#7a4a1c"/>
 <circle cx="76" cy="56" r="8" fill="#5a86c8" stroke="#0e2450" stroke-width=".8" opacity=".95"/><rect x="74" y="44" width="4" height="5" fill="#5a86c8" stroke="#0e2450" stroke-width=".7"/>
 <path d="M72 53a5 5 0 0 1 4 -3" stroke="#fff" stroke-width="1.1" fill="none" opacity=".8"/><path d="M30 46v4" stroke="#fff" stroke-width="1" opacity=".8"/></g>
 <!-- chão -->
 <path d="M0 158H240V185H0Z" fill="url(#pTiles)"/><path d="M0 158H240" stroke="#3a1a06" stroke-width="1.5"/>
 <path d="M0 158H240V185H0Z" fill="url(#lS)"/>
 <!-- vaso de ervas -->
 <path d="M28 158L32 136H52L56 158Z" fill="#b8643a" stroke="#4a1a06" stroke-width="1"/><path d="M30 136H54V131H30Z" fill="#c8744a" stroke="#4a1a06" stroke-width="1"/>
 ${[[-18,0],[-10,-8],[0,-12],[10,-8],[18,0],[-4,-2],[6,-4]].map(([dx,dy],i)=>`<path d="M42 131C${42+dx*.4} ${120+dy} ${42+dx} ${112+dy} ${42+dx*1.2} ${104+dy}" stroke="#2f6a30" stroke-width="1.2" fill="none"/><ellipse cx="${42+dx*1.2}" cy="${104+dy}" rx="3" ry="6" transform="rotate(${dx*3} ${42+dx*1.2} ${104+dy})" fill="${i%2?'#4a9a4a':'#3a7a3a'}" stroke="#1a3a1a" stroke-width=".5"/>`).join('')}
 <circle cx="36" cy="100" r="2" fill="#b8a0e0"/><circle cx="50" cy="98" r="2" fill="#b8a0e0"/>
 <!-- atril com livro -->
 <path d="M186 158V118M178 158H194" stroke="#4a2a12" stroke-width="4"/>
 <path d="M168 116L206 106L210 116L172 126Z" fill="#6a3a1a" stroke="#2a1006" stroke-width="1"/>
 <path d="M170 113C178 106 186 106 190 110C194 104 202 102 208 104L210 112C204 110 196 112 190 116C186 112 178 112 172 120Z" fill="#f8efd8" stroke="#4a2a12" stroke-width=".9"/>
 <path d="M175 113L187 110M176 116L187 113M193 109L205 106M194 112L206 109" stroke="#6b4526" stroke-width=".7"/>
 <path d="M193 115L199 113.5" stroke="#b8232c" stroke-width="1.2"/>
 <ellipse cx="120" cy="160" rx="38" ry="4.5" fill="#2a0a06" opacity=".45"/>
 <!-- manto vermelho atrás -->
 <path d="M104 100C92 118 86 140 84 160L104 162C104 136 108 116 116 102Z" fill="#c9a64a" stroke="#4a2c06" stroke-width="1"/>
 <path d="M136 100C148 118 154 140 156 160L136 162C136 136 132 116 124 102Z" fill="#c9a64a" stroke="#4a2c06" stroke-width="1"/>
 <!-- vestido -->
 <path d="M98 160C100 132 104 114 112 100H128C136 114 140 132 142 160Z" fill="url(#gTeal)" stroke="#0a2a24" stroke-width="1.2"/>
 <path d="M112 108C110 128 108 146 108 160M120 104V160M128 108C130 128 132 146 132 160" stroke="#0a2a24" stroke-width=".9" opacity=".55"/>
 <path d="M99 154C112 158 128 158 141 154L142 160C128 164 112 164 98 160Z" fill="url(#gGoldV)" stroke="#4a2c06" stroke-width=".7"/>
 <path d="M108 120H132" stroke="#e3b54a" stroke-width="3"/>
 <!-- véu -->
 <path d="M104 88C102 70 110 58 120 58C130 58 138 70 136 88C140 98 138 108 134 112C126 104 114 104 106 112C102 108 100 98 104 88Z" fill="#f8f4ea" stroke="#6a5a48" stroke-width="1"/>
 <path d="M106 100C110 104 116 106 120 106C124 106 130 104 134 100" stroke="#c8c0b0" stroke-width="1" fill="none"/>
 <!-- rosto -->
 <path d="M111 80C111 71 115 67 120 67C125 67 129 71 129 80C129 88 125 93 120 93C115 93 111 88 111 80Z" fill="url(#gSkin)" stroke="#6a3a1c" stroke-width=".9"/>
 <path d="M115 78.5Q117 77.5 118.5 78.5M121.5 78.5Q123 77.5 125 78.5" stroke="#2a1606" stroke-width="1" fill="none"/>
 <path d="M120 79.5v4.5l-1.3 .8" stroke="#9a5a3a" stroke-width=".8" fill="none"/>
 <path d="M117.5 87.5Q120 89 122.5 87.5" stroke="#a02a2a" stroke-width="1.1" fill="none"/>
 <circle cx="115" cy="84" r="2" fill="#e07a6a" opacity=".35"/><circle cx="125" cy="84" r="2" fill="#e07a6a" opacity=".35"/>
 <path d="M111 76C111 68 116 64 120 64C124 64 129 68 129 76C126 71 123 70 120 70C117 70 114 71 111 76Z" fill="#f8f4ea" stroke="#6a5a48" stroke-width=".8"/>
 <circle cx="120" cy="77" r="20" fill="none" stroke="#f6dc84" stroke-width="1.2" stroke-dasharray="1.5 3"/>
 <!-- braço com frasco -->
 <path d="M130 108C138 104 146 96 150 86L156 90C152 102 144 112 134 116Z" fill="url(#gTeal)" stroke="#0a2a24" stroke-width="1"/>
 <path d="M150 86L156 90" stroke="#e3b54a" stroke-width="2.4"/>
 <ellipse cx="154" cy="84" rx="4" ry="3.6" fill="url(#gSkin)" stroke="#6a3a1c" stroke-width=".8"/>
 <circle cx="156" cy="70" r="11" fill="#f3e6b0" fill-opacity=".55" stroke="#4a5a5a" stroke-width="1.1"/>
 <path d="M146.5 73C148 80 164 80 165.5 73C164 76 148 76 146.5 73Z" fill="#e8b830" opacity=".85"/>
 <path d="M147 72.5A11 11 0 0 0 165 72.5Z" fill="#e8b830" opacity=".75"/>
 <rect x="153" y="53" width="6" height="7" fill="#f3e6b0" fill-opacity=".6" stroke="#4a5a5a" stroke-width="1"/>
 <path d="M150 66a7 7 0 0 1 4 -5" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/>
 <circle cx="156" cy="70" r="16" fill="#fff6c8" opacity=".18"/>
 <!-- outra mão segurando o manto -->
 <ellipse cx="108" cy="122" rx="4" ry="3.6" fill="url(#gSkin)" stroke="#6a3a1c" stroke-width=".8"/>`,

castelo: ()=>`<linearGradient id="skyC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a5aa8"/><stop offset=".55" stop-color="#8ab6dc"/><stop offset=".9" stop-color="#f4dfaa"/></linearGradient>
 <rect width="240" height="185" fill="url(#skyC)"/>
 <circle cx="186" cy="60" r="34" fill="#fff4c8" opacity=".35"/><circle cx="186" cy="60" r="13" fill="#fff6d8"/>
 ${[[40,50,26],[80,36,18],[200,96,22]].map(([x,y,r])=>`<g opacity=".95"><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.32}" fill="#fff"/><ellipse cx="${x-r*.4}" cy="${y-r*.2}" rx="${r*.5}" ry="${r*.35}" fill="#fff"/><ellipse cx="${x+r*.3}" cy="${y-r*.25}" rx="${r*.4}" ry="${r*.3}" fill="#fff"/><ellipse cx="${x}" cy="${y+r*.12}" rx="${r*.9}" ry="${r*.16}" fill="#d8c8e0" opacity=".6"/></g>`).join('')}
 ${[[60,74],[68,70],[150,40]].map(([x,y])=>`<path d="M${x} ${y}q3 -3 6 0q3 -3 6 0" stroke="#2a2a3a" stroke-width="1" fill="none"/>`).join('')}
 <path d="M0 128C30 118 60 120 90 118C130 112 170 116 200 110C220 108 232 110 240 112V185H0Z" fill="#7a9a6a"/>
 <path d="M0 142C40 132 90 136 120 132C160 128 200 134 240 128V185H0Z" fill="#5e8a44"/>
 <path d="M0 160C60 150 140 156 240 148V185H0Z" fill="#456f30"/>
 ${[[20,150],[36,146],[206,146],[222,142],[196,152]].map(([x,y])=>`<g transform="translate(${x} ${y})"><path d="M0 8V0" stroke="#4a2c14" stroke-width="1.6"/><ellipse cx="0" cy="-3" rx="5.5" ry="4.5" fill="#6a8a4a"/><ellipse cx="-1.5" cy="-4.5" rx="3" ry="2.4" fill="#8aaa62"/></g>`).join('')}
 <ellipse cx="120" cy="142" rx="66" ry="7" fill="#1a2a10" opacity=".45"/>
 <!-- castelo octogonal -->
 <g stroke="#3a2410" stroke-width="1">
  <path d="M62 140V90L92 86V140Z" fill="url(#gStoneD)"/>
  <path d="M148 86L178 90V140H148Z" fill="#9c8058"/>
  <path d="M92 140V86H148V140Z" fill="url(#gStoneL)"/>
  <path d="M92 86H148V140H92Z" fill="url(#pBrick)"/>
  <path d="M62 90L92 86V140H62Z" fill="url(#pBrick)"/>
  <!-- torres octogonais -->
  <path d="M54 142V82H63V142Z" fill="#cdb488"/><path d="M63 142V82H70V142Z" fill="#9c8058"/><path d="M54 82H70V79H54Z" fill="#e8d6b0"/>
  <path d="M170 142V82H178V142Z" fill="#b89a6c"/><path d="M178 142V82H186V142Z" fill="#8a6e48"/><path d="M170 82H186V79H170Z" fill="#d8c49c"/>
  <path d="M82 144V76H92V144Z" fill="#f6e8c8"/><path d="M92 144V76H101V144Z" fill="#c9ae82"/><path d="M82 76H101V72H82Z" fill="#fff4dc"/>
  <path d="M139 144V76H148V144Z" fill="#e4cfa4"/><path d="M148 144V76H158V144Z" fill="#a88a5e"/><path d="M139 76H158V72H139Z" fill="#f4e4c0"/>
 </g>
 <path d="M82 104H101M139 104H158M54 106H70M170 106H186" stroke="#7a5a30" stroke-width="1"/>
 <path d="M92 104H148" stroke="#8a6a40" stroke-width="1.2"/>
 <!-- janelas -->
 ${[104,136].map(x=>`<path d="M${x-5} 100V94C${x-5} 89 ${x+5} 89 ${x+5} 94V100Z" fill="#3a2a1a"/><path d="M${x} 90V100" stroke="#e6d2a8" stroke-width="1"/>`).join('')}
 ${[104,136].map(x=>`<path d="M${x-3} 124V118C${x-3} 115 ${x+3} 115 ${x+3} 118V124Z" fill="#3a2a1a"/>`).join('')}
 <path d="M72 100V96C72 93 77 93 77 96V100Z" fill="#2a1a0c"/>
 <!-- portal -->
 <path d="M108 140V118H132V140Z" fill="#b8735a" stroke="#3a2410" stroke-width=".9"/>
 <path d="M104 118L120 104L136 118Z" fill="#c88a6a" stroke="#3a2410" stroke-width=".9"/>
 <path d="M113 140V126C113 120 127 120 127 126V140Z" fill="#2a1a0c"/>
 <path d="M104 144H136L132 140H108Z" fill="#e8d6b0" stroke="#3a2410" stroke-width=".7"/>
 <path d="M100 148H140L136 144H104Z" fill="#d8c49c" stroke="#3a2410" stroke-width=".7"/>
 <!-- bandeiras -->
 <path d="M91.5 72V54M148.5 72V54" stroke="#3a2410" stroke-width="1.4"/>
 <path d="M91.5 54.5C98 52 102 57 110 54L107 59L110 63C102 66 98 61 91.5 63Z" fill="url(#gGoldV)" stroke="#3a2410" stroke-width=".8"/>
 <circle cx="100" cy="58.5" r="2.2" fill="#1a1006"/>
 <path d="M148.5 54.5C155 52 159 57 167 54L164 59L167 63C159 66 155 61 148.5 63Z" fill="url(#gCrim)" stroke="#3a2410" stroke-width=".8"/>
 <path d="M157 56V62M154 59H160" stroke="#f3d06a" stroke-width="1.2"/>
 <!-- luz lateral -->
 <path d="M82 144V76H86V144Z" fill="#fff" opacity=".35"/>`,

melfi: ()=>`<rect width="240" height="185" fill="url(#pDiaB)"/>
 <radialGradient id="lM" cx=".5" cy=".5" r=".55"><stop offset="0" stop-color="#ffe9b0" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
 <rect width="240" height="185" fill="url(#lM)"/>
 <!-- estandartes cruzados -->
 <path d="M38 185L112 40M202 185L128 40" stroke="#4a2a12" stroke-width="4" stroke-linecap="round"/>
 <path d="M38 185L112 40M202 185L128 40" stroke="#c9944a" stroke-width="1.4" stroke-linecap="round"/>
 <path d="M106 52C88 50 72 58 54 52L60 72L48 92C66 98 82 90 96 94Z" fill="url(#gCrim)" stroke="#3a0a0c" stroke-width="1"/>
 <path d="M80 62V86M70 74H90" stroke="#f3d06a" stroke-width="2.6"/>
 <path d="M134 52C152 50 168 58 186 52L180 72L192 92C174 98 158 90 144 94Z" fill="url(#gGoldV)" stroke="#4a2c06" stroke-width="1"/>
 <g transform="translate(164 74) scale(.42)"><use href="#aguia"/></g>
 <circle cx="112" cy="40" r="3.5" fill="url(#gGold)" stroke="#4a2c06" stroke-width=".8"/><circle cx="128" cy="40" r="3.5" fill="url(#gGold)" stroke="#4a2c06" stroke-width=".8"/>
 <!-- coroa -->
 <g transform="translate(120 34)">
  <ellipse cx="0" cy="12" rx="24" ry="6" fill="#000" opacity=".25"/>
  <path d="M-22 10L-20 -12L-11 -2L0 -18L11 -2L20 -12L22 10Z" fill="url(#gGold)" stroke="#4a2c06" stroke-width="1.3"/>
  <path d="M-22 6H22V14C10 17 -10 17 -22 14Z" fill="url(#gGoldV)" stroke="#4a2c06" stroke-width="1"/>
  <circle cx="0" cy="10" r="3" fill="#b8232c" stroke="#fff0b0" stroke-width=".6"/><circle cx="-12" cy="10" r="2.2" fill="#2f55b0"/><circle cx="12" cy="10" r="2.2" fill="#2f55b0"/>
  <circle cx="0" cy="-18" r="2.6" fill="#fff0b0" stroke="#4a2c06" stroke-width=".6"/><circle cx="-20" cy="-12" r="2" fill="#fff0b0"/><circle cx="20" cy="-12" r="2" fill="#fff0b0"/>
  <path d="M-16 -4L-14 6M-6 -10L-5 6" stroke="#fff6c8" stroke-width="1.2" opacity=".7"/>
 </g>
 <!-- pergaminho -->
 <g transform="translate(0 4)">
 <ellipse cx="120" cy="176" rx="52" ry="5" fill="#000" opacity=".35"/>
 <path d="M76 64H164V160H76Z" fill="#f6e6c0" stroke="#6b4526" stroke-width="1"/>
 <path d="M76 64H164V160H76Z" fill="url(#lM)"/>
 <rect x="70" y="56" width="100" height="12" rx="6" fill="#e8d0a0" stroke="#6b4526" stroke-width="1"/>
 <ellipse cx="70" cy="62" rx="4" ry="6" fill="#c8a870" stroke="#6b4526" stroke-width="1"/><ellipse cx="170" cy="62" rx="4" ry="6" fill="#c8a870" stroke="#6b4526" stroke-width="1"/>
 <rect x="70" y="156" width="100" height="12" rx="6" fill="#e8d0a0" stroke="#6b4526" stroke-width="1"/>
 <ellipse cx="70" cy="162" rx="4" ry="6" fill="#c8a870" stroke="#6b4526" stroke-width="1"/><ellipse cx="170" cy="162" rx="4" ry="6" fill="#c8a870" stroke="#6b4526" stroke-width="1"/>
 <rect x="84" y="74" width="16" height="16" fill="#b8232c" stroke="#f3d06a" stroke-width="1"/>
 <text x="92" y="87" font-family="Cinzel Decorative" font-weight="900" font-size="14" fill="#f3d06a" text-anchor="middle">L</text>
 ${[78,83,88].map(y=>`<path d="M104 ${y}H156" stroke="#5a3a1c" stroke-width="1.6" stroke-dasharray="${5+y%7} 2 9 2 6 2"/>`).join('')}
 ${[96,102,108,114,120,126,132].map((y,i)=>`<path d="M84 ${y}H${150+(i%3)*4}" stroke="${i==3?'#b8232c':'#5a3a1c'}" stroke-width="1.5" stroke-dasharray="${6+i%4} 2 ${10-i%3} 2 7 2"/>`).join('')}
 <path d="M104 142Q112 136 118 142T132 140" stroke="#2a1a0c" stroke-width="1.2" fill="none"/>
 <!-- selo -->
 <path d="M140 146L136 172L144 166L148 174L150 148Z" fill="url(#gCrim)" stroke="#3a0a0c" stroke-width=".8"/>
 <circle cx="146" cy="142" r="11" fill="url(#gCrim)" stroke="#3a0a0c" stroke-width="1.1"/>
 <circle cx="146" cy="142" r="7.5" fill="none" stroke="#f3a0a0" stroke-width=".8" opacity=".6"/>
 <g transform="translate(146 142) scale(.16)"><use href="#aguia" opacity=".55"/></g>
 <path d="M139 136a8 8 0 0 1 6 -4" stroke="#fff" stroke-width="1.2" fill="none" opacity=".55"/>
 <!-- pena -->
 <path d="M168 150C176 130 190 112 206 100C198 118 186 136 172 152Z" fill="#f8f4ea" stroke="#6a5a48" stroke-width=".9"/>
 <path d="M206 100L166 158" stroke="#6a5a48" stroke-width=".9"/>
 </g>`
};

let AGUIA='';
(function(){
  const pena=(L,w)=>`M0 0C${w} ${-L*.3} ${w} ${-L*.82} 0 ${-L}C${-w} ${-L*.82} ${-w} ${-L*.3} 0 0Z`;
  let asas='';
  const ang=[8,26,44,62,80,98], len=[44,54,60,60,54,44];
  for(const s of [-1,1]){
    ang.forEach((a,i)=>{asas+=`<g transform="translate(${s*9} -14) rotate(${s*a})"><path d="${pena(len[i],7.5)}" stroke="#000" stroke-width="1.1"/><path d="M0 -8V${-len[i]*.78}" stroke="#d9a334" stroke-width=".9" opacity=".8"/></g>`});
    asas+=`<ellipse cx="${s*22}" cy="-24" rx="19" ry="10" transform="rotate(${s*-38} ${s*22} -24)" stroke="#000" stroke-width="1"/>`;
    asas+=`<path d="M${s*10} -20Q${s*24} -36 ${s*38} -38" stroke="#d9a334" stroke-width="1.3" fill="none" opacity=".85"/>`;
  }
  let cauda='';[-36,-18,0,18,36].forEach((a,i)=>{cauda+=`<g transform="translate(0 20) rotate(${180+a})"><path d="${pena([22,26,28,26,22][i],5.5)}" stroke="#000" stroke-width="1"/></g>`});
  AGUIA=(`
  <g id="aguia">${asas}${cauda}
    <path d="M-6 14L-16 28M-6 14L-16 28" stroke="#d9a334" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M6 14L16 28" stroke="#d9a334" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M-16 28l-5 -2M-16 28l-3 5M-16 28l2 5M16 28l5 -2M16 28l3 5M16 28l-2 5" stroke="#d9a334" stroke-width="2" stroke-linecap="round"/>
    <ellipse cx="0" cy="0" rx="11" ry="22" stroke="#000" stroke-width="1.1"/>
    <path d="M-5 -8Q0 -4 5 -8M-5 0Q0 4 5 0M-5 8Q0 12 5 8" stroke="#d9a334" stroke-width=".9" fill="none" opacity=".7"/>
    <path d="M-5 -18C-6 -26 -2 -34 4 -36C10 -37 13 -33 12 -29L6 -20Z" stroke="#000" stroke-width="1"/>
    <path d="M10 -33L21 -30L12 -26Z" fill="#d9a334" stroke="#5a3a08" stroke-width=".6"/>
    <path d="M13 -28L19 -24" stroke="#c0242e" stroke-width="1.8" stroke-linecap="round"/>
    <circle cx="6" cy="-31" r="1.7" fill="#f3d06a"/>
    <path d="M-3 -38L-2.5 -47L1.5 -42L4.5 -49L7.5 -42L11 -47L11.5 -38Z" fill="#d9a334" stroke="#5a3a08" stroke-width=".7"/>
  </g>`);
})();

function chip(tipo,n){return `<div class="chip">${IC[tipo]}<b>${n}</b></div>`}
function ptsSvg(n){return `<div class="pts"><svg viewBox="0 0 40 44"><path d="M3 3H37V22C37 33 28 39 20 42C12 39 3 33 3 22Z" fill="url(#gGold)" stroke="#3a2206" stroke-width="1.4"/><path d="M7 7H33V22C33 31 26 35.5 20 38C14 35.5 7 31 7 22Z" fill="url(#gCrim)"/><path d="M7 7H33V14C24 16 14 14 7 11Z" fill="#fff" opacity=".16"/></svg><span>${n}</span></div>`}
function carta(c){
  return `<div class="card"><div class="inner papel">
    <div class="cost">${c.custo.map(([t,n])=>chip(t,n)).join('')}</div>
    <div class="pen ${c.pen||''}"><div>${IC[c.penIc]}</div></div>
    <div class="art">${arte(ARTE[c.arte]())}</div>
    <div class="rib ${c.rib||''}"><span>${c.nome}</span></div>
    <div class="txt"><span class="cap ${c.capv?'ver':''}"><i>${c.texto[0]}</i></span>${c.texto.slice(1)}<span class="flav">${c.flav}</span></div>
    <div class="foot"><span class="k">${c.tipo}</span>${ptsSvg(c.pts)}</div>
  </div></div>`;
}
IC.cruz=`<svg viewBox="0 0 24 24"><path d="M10 2.5H14V8H19.5V12H14V21.5H10V12H4.5V8H10Z" fill="#f3d06a" stroke="#6b4410" stroke-width="1"/><circle cx="12" cy="10" r="1.4" fill="#c0242e"/></svg>`;
IC.espada=`<svg viewBox="0 0 24 24"><path d="M12 2L13.6 5V15.5H10.4V5Z" fill="#e9ecf2" stroke="#3a3a44" stroke-width=".9"/><path d="M12 3V15" stroke="#fff" stroke-width=".6" opacity=".8"/><path d="M6.5 15.5H17.5V17.3H6.5Z" fill="#f3d06a" stroke="#6b4410" stroke-width=".9"/><path d="M11 17.3H13V21H11Z" fill="#7a4a22" stroke="#3a1a06" stroke-width=".7"/><circle cx="12" cy="22" r="1.4" fill="#f3d06a" stroke="#6b4410" stroke-width=".6"/></svg>`;

ARTE.clero=()=>`<rect width="240" height="185" fill="url(#pDiaR)"/>
 <radialGradient id="lCl" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="#ffe6b0" stop-opacity=".42"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
 <rect width="240" height="185" fill="url(#lCl)"/>
 <!-- fachada da catedral -->
 <g transform="translate(120 0)">
  <path d="M-92 160V70L-70 58V160Z" fill="url(#gStoneD)" stroke="#3a2410" stroke-width="1.1"/>
  <path d="M92 160V70L70 58V160Z" fill="url(#gStoneD)" stroke="#3a2410" stroke-width="1.1"/>
  <path d="M-70 160V44L0 8L70 44V160Z" fill="url(#gStoneL)" stroke="#3a2410" stroke-width="1.3"/>
  <path d="M-70 160V44L0 8L70 44V160Z" fill="url(#pBrick)"/>
  <path d="M-62 46L0 14L62 46" stroke="#b8232c" stroke-width="3" fill="none"/>
  <circle cy="52" r="22" fill="#2a1a3a" stroke="#3a2410" stroke-width="1.4"/>
  ${Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return `<path d="M0 52L${(19*Math.cos(a)).toFixed(1)} ${(52+19*Math.sin(a)).toFixed(1)}" stroke="#f3d06a" stroke-width="1.2"/><circle cx="${(13*Math.cos(a+.26)).toFixed(1)}" cy="${(52+13*Math.sin(a+.26)).toFixed(1)}" r="3.2" fill="${['#c0242e','#2f55b0','#f3c24a','#3a8a5a'][i%4]}" opacity=".9"/>`}).join('')}
  <circle cy="52" r="5" fill="#f3d06a" stroke="#6b4410" stroke-width=".8"/>
  <circle cy="52" r="22" fill="none" stroke="#f6dc84" stroke-width="1.6"/>
  ${[-48,-30,30,48].map(x=>`<path d="M${x-6} 120V96C${x-6} 88 ${x+6} 88 ${x+6} 96V120Z" fill="#2a1a3a" stroke="#3a2410" stroke-width="1"/><path d="M${x-3} 112V99" stroke="#f3d06a" stroke-width="1" opacity=".6"/>`).join('')}
  <path d="M-62 82H62" stroke="#8a6a44" stroke-width="2"/>
  ${[-82,82].map(x=>`<path d="M${x-8} 70V58L${x} 46L${x+8} 58V70Z" fill="url(#gStoneL)" stroke="#3a2410" stroke-width="1"/><path d="M${x} 46V36M${x-4} 40H${x+4}" stroke="#f3d06a" stroke-width="1.6"/>`).join('')}
  <path d="M0 8V-4M-5 0H5" stroke="#f3d06a" stroke-width="2.2"/>
 </g>
 <path d="M0 160H240V185H0Z" fill="url(#pTiles)"/><path d="M0 160H240" stroke="#3a1a06" stroke-width="1.5"/>
 <ellipse cx="120" cy="166" rx="40" ry="5" fill="#2a0a06" opacity=".45"/>
 <!-- bispo -->
 <path d="M96 166C98 136 104 116 112 104H128C136 116 142 136 144 166Z" fill="#f8f4ea" stroke="#6a5a48" stroke-width="1.1"/>
 <path d="M104 166C106 140 110 122 116 110H124C130 122 134 140 136 166Z" fill="url(#gCrim)" stroke="#3a0a0c" stroke-width="1"/>
 <path d="M120 112V166" stroke="#f3d06a" stroke-width="5"/><path d="M114 132H126M114 150H126" stroke="#f3d06a" stroke-width="2"/>
 <path d="M101 160C114 165 126 165 139 160L140 166C126 170 114 170 100 166Z" fill="url(#gGoldV)" stroke="#4a2c06" stroke-width=".7"/>
 <path d="M106 108C112 116 128 116 134 108C130 102 110 102 106 108Z" fill="url(#gGoldV)" stroke="#4a2c06" stroke-width=".8"/>
 <path d="M111 86C111 77 115 72 120 72C125 72 129 77 129 86C129 94 125 100 120 100C115 100 111 94 111 86Z" fill="url(#gSkin)" stroke="#6a3a1c" stroke-width=".9"/>
 <path d="M112 90C113 98 116 104 120 104C124 104 127 98 128 90C126 93 123 94 120 94C117 94 114 93 112 90Z" fill="#d8d2c4" stroke="#6a5a48" stroke-width=".7"/>
 <path d="M115 84Q117 83 118.5 84M121.5 84Q123 83 125 84" stroke="#2a1606" stroke-width="1" fill="none"/>
 <path d="M120 85v4l-1.2 .7" stroke="#9a5a3a" stroke-width=".8" fill="none"/>
 <!-- mitra -->
 <path d="M110 76C109 62 114 52 120 44C126 52 131 62 130 76Z" fill="#f8f4ea" stroke="#6a5a48" stroke-width="1"/>
 <path d="M110 76C116 73 124 73 130 76" stroke="#f3d06a" stroke-width="3" fill="none"/>
 <path d="M120 47V75M114 60H126" stroke="#f3d06a" stroke-width="2.2"/>
 <circle cx="120" cy="60" r="1.8" fill="#c0242e"/>
 <!-- báculo -->
 <path d="M148 168V64" stroke="url(#gGoldV)" stroke-width="4" stroke-linecap="round"/>
 <path d="M148 66C148 50 166 48 166 60C166 68 156 70 154 62" stroke="url(#gGold)" stroke-width="4" fill="none" stroke-linecap="round"/>
 <circle cx="148" cy="70" r="3" fill="url(#gGold)" stroke="#4a2c06" stroke-width=".8"/>
 <ellipse cx="146" cy="120" rx="4.5" ry="4" fill="url(#gSkin)" stroke="#6a3a1c" stroke-width=".8"/>
 <ellipse cx="96" cy="124" rx="4.5" ry="4" fill="url(#gSkin)" stroke="#6a3a1c" stroke-width=".8"/>
 <path d="M100 118C96 126 92 130 92 130" stroke="#f8f4ea" stroke-width="7" stroke-linecap="round"/>
 <circle cx="120" cy="84" r="24" fill="none" stroke="#f6dc84" stroke-width="1.2" stroke-dasharray="1.5 3" opacity=".9"/>`;

ARTE.cavalaria=()=>`<linearGradient id="skyK" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f3f86"/><stop offset=".6" stop-color="#6f8fc8"/><stop offset="1" stop-color="#f0d49a"/></linearGradient>
 <rect width="240" height="185" fill="url(#skyK)"/>
 <circle cx="60" cy="62" r="26" fill="#fff2c0" opacity=".3"/><circle cx="60" cy="62" r="10" fill="#fff6d8"/>
 <!-- castelo ao longe -->
 <g opacity=".75" transform="translate(178 96)"><path d="M-30 40V6H-20V-6H-12V6H12V-14H22V6H30V40Z" fill="#a88f6c" stroke="#4a3420" stroke-width="1"/>${[-28,-18,14,24].map(x=>`<path d="M${x} ${x<0?-6:-14}h4v-5h-4z" fill="#a88f6c" stroke="#4a3420" stroke-width=".7"/>`).join('')}<path d="M17 -14V-26" stroke="#4a3420" stroke-width="1"/><path d="M17 -26l9 3-9 3z" fill="#c0242e"/></g>
 <path d="M0 132C40 122 80 128 120 124C170 120 210 126 240 120V185H0Z" fill="#6f8a3c"/>
 <path d="M0 150C60 142 140 148 240 140V185H0Z" fill="#4f6e2c"/>
 <path d="M0 166C80 160 160 166 240 160V185H0Z" fill="#3a5a20"/>
 ${Array.from({length:18},(_,i)=>{const x=10+i*13,y=160+(i%3)*6;return `<path d="M${x} ${y}l-2 -6M${x} ${y}l2 -7M${x} ${y}l4 -5" stroke="#8fbf5a" stroke-width=".9"/>`}).join('')}
 <ellipse cx="120" cy="170" rx="46" ry="5" fill="#0d2a10" opacity=".45"/>
 <!-- lança com flâmula -->
 <path d="M152 172L176 26" stroke="#5a3418" stroke-width="3.4" stroke-linecap="round"/>
 <path d="M176 26L180 12L172 24Z" fill="#dfe3ea" stroke="#3a3a44" stroke-width=".8"/>
 <path d="M174 34C188 34 196 40 210 38L200 46L210 54C196 56 188 50 172 50Z" fill="url(#gCrim)" stroke="#3a0a0c" stroke-width=".9"/>
 <path d="M182 38V50M176 44H190" stroke="#f3d06a" stroke-width="1.6"/>
 <!-- capa -->
 <path d="M104 94C94 116 90 144 88 170H152C150 144 146 116 136 94Z" fill="url(#gCrim)" stroke="#3a0a0c" stroke-width="1.1"/>
 <!-- cota de malha -->
 <path d="M104 170C106 140 108 118 112 98H128C132 118 134 140 136 170Z" fill="#b8bec8" stroke="#3a3a44" stroke-width="1.1"/>
 ${Array.from({length:30},(_,i)=>`<circle cx="${110+(i%6)*4+(Math.floor(i/6)%2)*2}" cy="${104+Math.floor(i/6)*6}" r="1.4" fill="none" stroke="#7a808a" stroke-width=".5"/>`).join('')}
 <!-- sobreveste branca com cruz -->
 <path d="M108 170C110 142 112 122 115 104H125C128 122 130 142 132 170Z" fill="#f6f1e4" stroke="#6a5a48" stroke-width=".9"/>
 <path d="M120 110V162M112 128H128" stroke="#1a1a1a" stroke-width="5"/>
 <path d="M108 140H132" stroke="url(#gGoldV)" stroke-width="3"/>
 <!-- elmo -->
 <path d="M110 94V72C110 58 130 58 130 72V94Z" fill="#c9ccd2" stroke="#2a2a34" stroke-width="1.3"/>
 <path d="M110 78H130" stroke="#2a2a34" stroke-width="2.6"/>
 <path d="M120 82V92M116 86H124" stroke="#3a3a44" stroke-width="1.2"/>
 <path d="M113 68C115 63 119 62 123 62" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/>
 <path d="M120 58C116 50 122 44 128 44C124 48 126 52 122 58" fill="url(#gCrim)" stroke="#3a0a0c" stroke-width=".8"/>
 <!-- escudo -->
 <g transform="translate(92 122)">
  <path d="M-16 -20H16V2C16 14 6 22 0 25C-6 22 -16 14 -16 2Z" fill="url(#gGold)" stroke="#3a2206" stroke-width="1.4"/>
  <path d="M-12 -16H12V2C12 11 5 17 0 20C-5 17 -12 11 -12 2Z" fill="#f6f1e4"/>
  <path d="M0 -16V20M-12 -3H12" stroke="#1a1a1a" stroke-width="4"/>
  <path d="M-12 -16H0V-3H-12Z" fill="#fff" opacity=".2"/>
 </g>
 <!-- manopla na lança -->
 <ellipse cx="160" cy="124" rx="5" ry="4.5" fill="#b8bec8" stroke="#2a2a34" stroke-width=".9"/>
 <path d="M134 112C142 116 150 120 158 122" stroke="#b8bec8" stroke-width="8" stroke-linecap="round"/>
 <circle cx="120" cy="80" r="26" fill="none" stroke="#f6dc84" stroke-width="1.2" stroke-dasharray="1.5 3" opacity=".8"/>`;

/* Carta do servidor -> formato do visual aprovado. */
const ARTE_DE={nobre:'falcoeiro',erudita:'sabia',clero:'clero',cavalaria:'cavalaria',castelo:'castelo',decreto:'melfi'};
const PEN_DE={nobre:['coroa',''],erudita:['olho','ver2'],clero:['cruz','ver2'],cavalaria:['espada','ver'],castelo:['torre','ver'],decreto:['pergaminho','']};
const TIPO_DE={nobre:'COURT · <b>NOBLE</b>',erudita:'COURT · <b>SCHOLAR</b>',clero:'COURT · <b>CLERGY</b>',cavalaria:'COURT · <b>KNIGHTHOOD</b>',castelo:'CASTLE · <b>BUILD</b>',decreto:'DECREE · <b>END OF GAME</b>'};
function cartaDe(c){
  const [penIc,pen]=PEN_DE[c.tipo];
  return carta({nome:c.nome,arte:ARTE_DE[c.tipo],custo:Object.entries(c.custo||{}).filter(([,n])=>n),penIc,pen,tipo:TIPO_DE[c.tipo],pts:c.pts,
    rib:(c.tipo==='castelo'||c.tipo==='clero')?'azul':'',capv:c.tipo==='erudita'||c.tipo==='decreto',texto:c.texto,flav:'“'+c.flav+'”'});
}
    const CSS = "\n.czt .papel{\n  background-image:\n    url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .42  0 0 0 0 .28  0 0 0 0 .12  0 0 0 .20 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\"),\n    url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='600' height='600'><filter id='m'><feTurbulence type='fractalNoise' baseFrequency='.012' numOctaves='3' seed='4'/><feColorMatrix values='0 0 0 0 .55  0 0 0 0 .35  0 0 0 0 .12  0 0 0 .55 -.18'/></filter><rect width='100%' height='100%' filter='url(%23m)'/></svg>\"),\n    radial-gradient(ellipse at 50% 42%, #fbf1d9 0%, #efdcb2 62%, #dcc08a 100%);\n}\n.czt .card{width:20em;height:30em;position:relative;border-radius:1em;flex:none;\n  background:linear-gradient(135deg,#fff3b8 0%,#e2b54c 18%,#8f5f14 40%,#f4d77e 58%,#a26f1a 78%,#f7e293 100%);\n  box-shadow:0 1.4em 2.6em rgba(0,0,0,.6),0 .3em .6em rgba(0,0,0,.4),0 0 0 .07em #3a2408,inset 0 0 .25em rgba(255,250,220,.9)}\n.czt .card .inner{position:absolute;inset:.5em;border-radius:.6em;overflow:hidden;display:flex;flex-direction:column;\n  box-shadow:inset 0 0 1.6em rgba(110,60,15,.5),0 0 0 .13em #4a2c0c}\n.czt .card .inner::before{content:'';position:absolute;inset:.32em;border:.07em solid rgba(120,70,20,.55);border-radius:.42em;pointer-events:none;z-index:1}\n.czt .card .art{margin:.62em .62em 0;height:15.2em;position:relative;z-index:2;filter:drop-shadow(0 .18em .25em rgba(60,30,0,.45))}\n.czt .card .art svg{width:100%;height:100%;display:block}\n.czt .rib{position:relative;z-index:4;margin:-1.35em auto 0;width:88%;height:2.45em;\n  clip-path:polygon(0 0,100% 0,95.5% 50%,100% 100%,0 100%,4.5% 50%);\n  background:linear-gradient(180deg,#fff0b0,#c89a36 45%,#7a4e10);filter:drop-shadow(0 .1em .1em rgba(0,0,0,.4))}\n.czt .rib span{position:absolute;inset:.14em .2em;display:flex;align-items:center;justify-content:center;\n  clip-path:polygon(0 0,100% 0,95.6% 50%,100% 100%,0 100%,4.4% 50%);\n  background:linear-gradient(180deg,#c9343c 0%,#9a1820 55%,#6a0c12 100%);\n  font-family:'Cinzel',serif;font-weight:700;font-size:1.08em;letter-spacing:.06em;color:#fbe8b8;\n  text-shadow:0 .06em 0 #3a0508,0 0 .4em rgba(255,200,120,.35);white-space:nowrap}\n.czt .rib.azul span{background:linear-gradient(180deg,#3b62c4 0%,#1d3a8a 55%,#0f2258 100%);text-shadow:0 .06em 0 #08123a}\n.czt .card .txt{position:relative;z-index:2;flex:1;padding:.8em 1.25em 0;font-size:1.1em;line-height:1.27;color:#2a1a0c}\n.czt .cap{float:left;width:2.25em;height:2.25em;margin:.12em .42em 0 0;position:relative;\n  background:linear-gradient(135deg,#fff0a8,#c8962c 50%,#8a5a12);border-radius:.15em;box-shadow:0 .08em .15em rgba(0,0,0,.35)}\n.czt .cap i{position:absolute;inset:.12em;background:radial-gradient(circle at 35% 30%,#3a62c0,#14296a);border-radius:.08em;\n  display:flex;align-items:center;justify-content:center;font-style:normal;\n  font-family:'Cinzel Decorative',serif;font-weight:900;font-size:1.55em;color:#f6d877;text-shadow:0 .05em 0 #6b4410}\n.czt .cap.ver i{background:radial-gradient(circle at 35% 30%,#c83a40,#6e0d14)}\n.czt .cap i::after{content:'';position:absolute;inset:.12em;border:.04em dotted rgba(246,216,119,.6);border-radius:.05em}\n.czt .flav{display:block;clear:both;margin-top:.45em;font-style:italic;font-size:.86em;color:#6b4526;text-align:center;line-height:1.2}\n.czt .foot{position:relative;z-index:2;height:3.1em;display:flex;align-items:center;justify-content:space-between;padding:0 1.05em .55em 1.2em}\n.czt .foot .k{font-family:'Cinzel',serif;font-weight:700;font-size:.72em;letter-spacing:.22em;color:#7a3f12}\n.czt .foot .k b{color:#9a1820}\n.czt .pts{width:2.9em;height:3.1em;position:relative;margin-bottom:.2em}\n.czt .pts svg{width:100%;height:100%;position:absolute;inset:0}\n.czt .pts span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding-bottom:.25em;\n  font-family:'Cinzel',serif;font-weight:900;font-size:1.25em;color:#fff4cf;text-shadow:0 .06em .05em #3a1a00}\n.czt .cost{position:absolute;top:1em;left:1em;z-index:5;display:flex;flex-direction:column;gap:.3em}\n.czt .chip{width:2.55em;height:2.55em;border-radius:50%;position:relative;\n  background:radial-gradient(circle at 40% 35%,#fff8e4,#ead3a2 70%,#c9a666);\n  box-shadow:0 0 0 .14em #b8892a,0 0 0 .22em #5a3a0e,0 .25em .35em rgba(0,0,0,.45)}\n.czt .chip svg{position:absolute;inset:.32em;width:1.9em;height:1.9em}\n.czt .chip b{position:absolute;right:-.42em;bottom:-.3em;width:1.35em;height:1.35em;border-radius:50%;\n  background:radial-gradient(circle at 35% 30%,#d8424a,#7a0e14);box-shadow:0 0 0 .09em #f0c860,0 .1em .2em rgba(0,0,0,.5);\n  font-family:'Cinzel',serif;font-weight:900;font-size:.85em;color:#fff;display:flex;align-items:center;justify-content:center}\n.czt .pen{position:absolute;top:.5em;right:1.15em;z-index:5;width:2.3em;height:3.5em;\n  clip-path:polygon(0 0,100% 0,100% 100%,50% 82%,0 100%);background:linear-gradient(90deg,#f2d27a,#a8741c);padding:.12em}\n.czt .pen div{width:100%;height:100%;clip-path:polygon(0 0,100% 0,100% 100%,50% 82%,0 100%);\n  background:linear-gradient(180deg,#2c55b6,#13286a);display:flex;justify-content:center;padding-top:.55em}\n.czt .pen.ver div{background:linear-gradient(180deg,#c4323a,#6e0d14)}\n.czt .pen.ver2 div{background:linear-gradient(180deg,#2f7a52,#123f28)}\n.czt .pen svg{width:1.35em;height:1.35em}";
    const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>  <linearGradient id="gGold" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="#fff4bc"/><stop offset=".28" stop-color="#e3b54a"/><stop offset=".52" stop-color="#9c6a18"/><stop offset=".74" stop-color="#f1d275"/><stop offset="1" stop-color="#8a5a12"/>
  </linearGradient>
  <linearGradient id="gGoldV" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#fff2b0"/><stop offset=".45" stop-color="#dcab3e"/><stop offset=".7" stop-color="#9a6514"/><stop offset="1" stop-color="#e8c264"/>
  </linearGradient>
  <linearGradient id="gCrim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d8414a"/><stop offset=".6" stop-color="#9c1820"/><stop offset="1" stop-color="#5e0a10"/></linearGradient>
  <linearGradient id="gLapis" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4670d0"/><stop offset=".6" stop-color="#1d3a8a"/><stop offset="1" stop-color="#0e1f52"/></linearGradient>
  <linearGradient id="gTeal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3f9a86"/><stop offset=".6" stop-color="#1e5f52"/><stop offset="1" stop-color="#0f3a32"/></linearGradient>
  <radialGradient id="gSkin" cx=".38" cy=".35" r=".75"><stop offset="0" stop-color="#fbe4cc"/><stop offset=".7" stop-color="#e8b996"/><stop offset="1" stop-color="#c98f6a"/></radialGradient>
  <linearGradient id="gStoneL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f3e2bf"/><stop offset="1" stop-color="#d7bd8e"/></linearGradient>
  <linearGradient id="gStoneD" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#bfa173"/><stop offset="1" stop-color="#8e7350"/></linearGradient>
  <pattern id="pDiaB" width="14" height="14" patternUnits="userSpaceOnUse">
    <rect width="14" height="14" fill="#1b3584"/>
    <path d="M7 0L14 7L7 14L0 7Z" fill="#20409a" stroke="#d6ac48" stroke-width=".55" opacity=".95"/>
    <circle cx="7" cy="7" r="1.5" fill="#f3d06a"/><circle cx="7" cy="7" r=".6" fill="#b8232c"/>
    <circle cx="0" cy="0" r=".9" fill="#f3d06a"/><circle cx="14" cy="0" r=".9" fill="#f3d06a"/><circle cx="0" cy="14" r=".9" fill="#f3d06a"/><circle cx="14" cy="14" r=".9" fill="#f3d06a"/>
  </pattern>
  <pattern id="pDiaR" width="16" height="16" patternUnits="userSpaceOnUse">
    <rect width="16" height="16" fill="#8e1820"/>
    <path d="M0 0L16 16M16 0L0 16" stroke="#d6ac48" stroke-width=".5" opacity=".8"/>
    <path d="M8 4.5l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z" fill="#f3d06a"/>
  </pattern>
  <pattern id="pGold" width="8" height="8" patternUnits="userSpaceOnUse">
    <rect width="8" height="8" fill="#d9aa44"/>
    <circle cx="2" cy="2" r=".7" fill="#9a6a1c" opacity=".7"/><circle cx="6" cy="6" r=".7" fill="#9a6a1c" opacity=".7"/>
    <circle cx="6" cy="2" r=".5" fill="#fff0b0" opacity=".7"/><circle cx="2" cy="6" r=".5" fill="#fff0b0" opacity=".7"/>
  </pattern>
  <pattern id="pTiles" width="16" height="8" patternUnits="userSpaceOnUse">
    <rect width="16" height="8" fill="#c8a06a"/><path d="M0 0h8v4H0zM8 4h8v4H8z" fill="#9a6a3c"/><path d="M0 0H16M0 4H16" stroke="#5a3a1c" stroke-width=".4"/>
  </pattern>
  <pattern id="pBrick" width="18" height="10" patternUnits="userSpaceOnUse">
    <path d="M0 0H18M0 5H18M6 0V5M15 5V10" stroke="#5a3a20" stroke-width=".55" opacity=".35" fill="none"/>
  </pattern>
  <clipPath id="cArch" clipPathUnits="userSpaceOnUse"><path d="M10 185V80C12 40 72 14 120 3C168 14 228 40 230 80V185Z"/></clipPath>
  <filter id="fSoft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.2"/></filter>${AGUIA}</defs></svg>`;
    // ids das defs/ilustrações com prefixo, pra não esbarrar em nada do app
    const pfx = (s) => s.replace(/(^|[^\w-])id="/g, '$1id="czT').replace(/url\(#/g, 'url(#czT').replace(/href="#/g, 'href="#czT');
    return { carta: (id) => (CARTA[id] ? pfx(cartaDe(CARTA[id])) : ''), CARTA, CSS: '<style>' + CSS + '</style>', DEFS: pfx(DEFS) };
  })();

  /* ---------- estado da mão ---------- */
  let e = null, erro = null, pendente = null, chaveVez = '', aviso = null, avisoChave = '', avisoTimer = null, comecarDepois = false, faseAnt = '', avisoNovo = false;
  const eu = 'angelo';
  const outro = () => e?.robo || 'tata';
  const nome = (q) => (q === eu ? 'You' : 'Nono');
  const podePagar = (k) => Object.entries(k || {}).every(([r, n]) => (e?.jog?.[eu]?.rec?.[r] || 0) >= n);
  const umA = (t) => (t === 'cav' ? 'a knight' : 'a ' + NOME_PECA[t]);

  const CSS = `<style>
    .cz{min-height:100%;box-sizing:border-box;color:${K.txt};font-family:'Plus Jakarta Sans',system-ui,sans-serif}
    .cz *{box-sizing:border-box}
    .cz button{font:inherit;color:inherit;cursor:pointer}
    .cz button:disabled{cursor:default}
    .cz-card{background:${K.card};border:1px solid ${K.borda};border-radius:18px}
    .cz-rot{font-size:11px;font-weight:800;letter-spacing:.1em;color:${K.suave};text-transform:uppercase}
    .cz-ic{display:inline-flex;flex:none}.cz-ic svg{width:100%;height:100%}
    .cz-pilula{height:40px;padding:0 16px;border-radius:20px;display:inline-flex;align-items:center;gap:8px;font-weight:800;font-size:15px;flex:none}
    .cz-btn{height:46px;padding:0 20px;border-radius:23px;border:0;background:${K.roxo};color:#fff !important;font-weight:800;font-size:15px;display:inline-flex;align-items:center;justify-content:center;gap:8px;white-space:nowrap}
    .cz-btn:disabled{background:#33334A;color:${K.suave} !important}
    .cz-btn.claro{background:${K.card2};border:1px solid ${K.borda};color:${K.txt} !important}
    .cz-op{width:100%;min-height:60px;border-radius:14px;border:1px solid ${K.borda};background:${K.card2};display:flex;align-items:center;gap:12px;padding:8px 14px;text-align:left}
    .cz-op:hover{border-color:${K.roxo};background:${K.roxoF}}
    .cz-op .t{display:block;font-weight:800;font-size:15px;line-height:1.2}
    .cz-op .s{display:block;font-size:12.5px;color:${K.suave};line-height:1.3;margin-top:2px}
    .cz-log{font-size:13px;line-height:1.5;color:${K.suave}}
    .cz-log b{color:${K.txt};font-weight:700}
    .cz-corte{display:flex;flex-wrap:wrap;gap:12px;font-size:8.6px}
    .cz-tab{width:100%;border-collapse:collapse;font-size:15px}
    .cz-tab td,.cz-tab th{padding:9px 10px;border-bottom:1px solid ${K.borda};text-align:center}
    .cz-tab td:first-child,.cz-tab th:first-child{text-align:left;color:${K.suave};font-weight:600}
    .cz-tab tr.tot td{font-size:20px;font-weight:800;border-bottom:0;color:${K.txt}}
  </style>`;
  const FONTES = 'https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@700;900&family=Cinzel:wght@500;600;700;800;900&family=EB+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&display=swap';
  function fontes() {
    if (document.querySelector('link[data-coroa-fontes]')) return;
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = FONTES; l.dataset.coroaFontes = '1'; document.head.appendChild(l);
  }

  /* ---------- telas ---------- */
  function telaInicio(el, mandar) {
    const p = e.partidas || {};
    const linha = (ic, t) => `<div style="display:flex;gap:12px;align-items:center"><span style="width:34px;height:34px;flex:none;display:flex;align-items:center;justify-content:center">${ic}</span><span style="font-size:14px;line-height:1.45;color:#D8D7E4">${t}</span></div>`;
    el.innerHTML = `${CSS}${DEFS}<div class="cz" style="padding:24px 22px">
      <div class="cz-card" style="padding:26px 24px;display:flex;flex-direction:column;gap:18px">
        <div style="display:flex;align-items:center;gap:16px">${castelo('angelo', 60)}<div><h1 style="margin:0;font-size:30px;font-weight:800">Coroa do Sul</h1>
          <div style="color:${K.suave};font-size:14px">Two houses fight for southern Italy and Sicily in 1220. You against Nono.</div></div></div>
        <div style="display:flex;flex-direction:column;gap:10px">
          ${linha(peca('cav', 'angelo', 26), 'Send a knight to a free place (1 wheat), then build a castle there (3 stones and 2 gold).')}
          ${linha(ico('ouro', 28), 'Collect tribute: 1 of each, plus what each of your castles produces. A noble in a castle produces 1 more.')}
          ${linha(icoTipo('decreto', COR_TIPO.decreto, 26), 'Call market cards to your court: points and powers. Decrees only count if fulfilled at the end.')}
          ${linha(ico('favor', 28), 'Ask for the emperor\'s favor. At 12, he crowns you (+5). At the end of each round, whoever has more favor gains prestige.')}
          ${linha(castelo('tata', 32), '6 rounds of 4 turns each. At the end, whoever has more castles in each region gains 3.')}
          ${linha(SVG_I.mao, 'You play by clicking the table: map places, pieces in your reserve, market cards and actions.')}
        </div>
        <div style="display:flex;align-items:center;gap:14px;flex-wrap:wrap">
          <button class="cz-btn" id="cz-comecar">Start</button>
          <span style="color:${K.suave};font-size:14px">Games won · you <b style="color:${K.txt}">${p.angelo ?? 0}</b> × <b style="color:${K.txt}">${p[outro()] ?? 0}</b> Nono</span>
        </div></div></div>`;
    el.querySelector('#cz-comecar').onclick = () => mandar({ t: 'comecar' });
  }

  function telaFim(el, mandar) {
    const r = e.resultado || {}, v = r.vencedor, p = r.placar || {}, o = outro();
    const ganhei = v === eu;
    const lin = (t, k) => `<tr><td>${t}</td><td>${p[eu]?.[k] ?? 0}</td><td>${p[o]?.[k] ?? 0}</td></tr>`;
    el.innerHTML = `${CSS}${DEFS}<div class="cz" style="padding:24px 22px">
      <div class="cz-card" style="padding:26px 24px;display:flex;flex-direction:column;gap:16px;align-items:center;text-align:center">
        ${castelo(v || null, 70)}
        <h1 style="margin:0;font-size:30px;font-weight:800;color:${!v ? K.txt : ganhei ? K.verde : K.rosa}">${!v ? 'Tie for the crown' : ganhei ? 'The Coroa do Sul is yours!' : 'Nono took the crown'}</h1>
        <div style="color:${K.suave};font-size:14px">${r.motivo === 'castelos' ? 'One house built all its castles.' : 'The 6 rounds are over.'}</div>
        <table class="cz-tab"><tr><th></th><th style="color:${CORC[eu]}">You</th><th style="color:${CORC[o]}">Nono</th></tr>
          ${lin('Castles, crowns and the emperor', 'prest')}${lin('Court cards', 'corte')}${lin('Decrees fulfilled', 'dec')}${lin('Lord of the regions', 'regioes')}${lin('Leftover favor', 'favor')}
          <tr class="tot"><td style="color:${K.txt}">Prestige</td><td>${p[eu]?.total ?? 0}</td><td>${p[o]?.total ?? 0}</td></tr></table>
        <div style="color:${K.suave};font-size:14px">Games won · you <b style="color:${K.txt}">${e.partidas?.[eu] ?? 0}</b> × <b style="color:${K.txt}">${e.partidas?.[o] ?? 0}</b> Nono</div>
        <button class="cz-btn" id="cz-nova">Play again</button></div></div>`;
    el.querySelector('#cz-nova').onclick = () => { comecarDepois = true; mandar({ t: 'nova' }); };
  }

  /** O que dá pra fazer num lugar do mapa agora (pela lista do servidor). */
  function opcoesDoLocal(op, id) {
    const l = LOC[id], r = [];
    if (!op || !l) return r;
    const info = { cav: 'then you can build a castle there', nobre: 'the castle produces 1 more', bispo: '+1 favor right away' };
    for (const t of ['cav', 'nobre', 'bispo']) if (op.pecas[t].lugares.includes(id))
      r.push({ ic: peca(t, eu, 28), t: `Send ${umA(t)}`, s: `${lista(op.pecas[t].custo) || 'free'} · ${info[t]}`, msg: { t: 'peca', tipo: t, local: id } });
    if (op.castelo.lugares.includes(id)) r.push({ ic: castelo(eu, 32), t: 'Build castle', s: `${lista(op.castelo.custo)} · +3 prestige`, msg: { t: 'castelo', local: id } });
    return r;
  }
  function motivoPeca(t, id) {
    const op = e.opcoes, l = LOC[id], d = e.locais?.[id]?.dono;
    if (!op.pecas[t].tem) return `You have no ${NOME_PECAS[t]} left in reserve.`;
    if (!podePagar(op.pecas[t].custo)) return `Sending ${umA(t)} costs ${lista(op.pecas[t].custo)}.`;
    if (t === 'cav') return d && d !== eu ? `${l.nome} is Nono's castle.` : `You already have a knight in ${l.nome}.`;
    if (t === 'nobre') return 'A noble can only join one of your castles that has no noble of yours yet.';
    return `You already have a bishop in ${REGIOES[l.reg]}.`;
  }
  function motivoCastelo(id) {
    const op = e.opcoes, l = LOC[id], d = e.locais?.[id]?.dono;
    if (d) return `${l.nome} already has a castle.`;
    if (!op.castelo.comCav.includes(id)) return `To build a castle in ${l.nome}, send a knight there first.`;
    if (!(e.jog[eu].castelos > 0)) return 'You have already built all your castles.';
    return `Not enough resources: a castle costs ${lista(op.castelo.custo)}.`;
  }

  function telaJogo(el, mandar) {
    const o = outro(), minhaVez = e.vez === eu && e.fase === 'jogo', op = minhaVez ? e.opcoes : null, meu = e.jog[eu];
    if (!op) pendente = null;
    const ultNono = (e.log || []).filter((t) => /\bNono\b/.test(t) && !/first\.$/.test(t)).slice(-1)[0];
    const corte = meu.corte || [];
    const ops = pendente ? opcoesDoLocal(op, pendente) : [];
    if (pendente && ops.length < 2) pendente = null;
    const lp = pendente && LOC[pendente];

    el.innerHTML = `${CSS}${DEFS}${TV.CSS}${TV.DEFS}<div class="cz" style="padding:18px 20px 22px;display:flex;flex-direction:column;gap:14px">
      <div style="display:flex;align-items:center;gap:10px">
        <span class="cz-pilula" style="background:${minhaVez ? K.roxo : K.card2};color:${minhaVez ? '#fff' : K.txt};${minhaVez ? `box-shadow:0 0 22px ${K.roxo}66` : `border:1px solid ${K.borda}`}">${minhaVez ? 'Your turn' : `${SVG_I.robo} Nono\'s turn…`}</span>
        <span style="min-width:0;flex:1;font-size:13px;color:${K.suave};line-height:1.3"><b style="color:${K.txt};font-size:15px">${esc(e.nomeRodada || '')}</b><br>round ${e.rodada} of ${e.rodadas} · turn ${e.vezNaRodada} of ${e.vezes}${e.fimPedido ? ` · <b style="color:${K.rosa}">last round</b>` : ''}</span>
        <span style="flex:none;font-size:14px;font-weight:800"><span style="color:${CORC[eu]}">You ${meu.pontos ?? 0}</span> <span style="color:${K.suave}">×</span> <span style="color:${CORC[o]}">${e.jog[o].pontos ?? 0} Nono</span></span>
      </div>

      ${aviso ? `<div class="cz-card" style="padding:12px 16px;border-color:${K.roxo};background:#1C1830;font-weight:700;font-size:14px">${esc(aviso)}</div>` : ''}
      ${erro ? `<div class="cz-card" style="padding:12px 16px;border-color:${K.rosa}88;display:flex;gap:10px;align-items:flex-start"><span style="color:${K.rosa};flex:none;margin-top:1px">${SVG_I.aviso}</span><div><div style="font-weight:800;color:${K.rosa}">Can't do that</div><div style="font-size:13.5px;line-height:1.4;margin-top:2px">${esc(erro)}</div></div></div>` : ''}

      ${lp ? `<div class="cz-card" style="padding:14px;border-color:${K.roxo};display:flex;flex-direction:column;gap:10px">
          <div style="display:flex;align-items:center;gap:8px"><b style="font-size:16px;flex:1">What to do in ${esc(lp.nome)}?</b><span style="font-size:12.5px;color:${K.suave}">${REGIOES[lp.reg]}</span></div>
          ${ops.map((x, i) => `<button class="cz-op" data-op="${i}"><span style="width:36px;display:flex;justify-content:center;flex:none">${x.ic}</span><span style="min-width:0"><span class="t">${esc(x.t)}</span><span class="s">${esc(x.s)}</span></span></button>`).join('')}
          <button class="cz-btn claro" id="cz-cancelar" style="height:40px;font-size:13px;align-self:flex-start">Cancel</button>
        </div>` : ''}

      ${minhaVez && !lp ? `<div class="cz-card" style="padding:12px 16px;display:flex;gap:12px;align-items:center"><span style="color:${K.roxoC};flex:none">${SVG_I.mao}</span><div style="font-size:13.5px;line-height:1.45;color:#D8D7E4">Play on the table: click a <b>place</b> on the map, a <b>piece</b> in your reserve, a <b>card</b> in the market or an <b>action</b> (tribute, favor, rest).</div></div>` : ''}
      ${!minhaVez ? `<div class="cz-card" style="padding:12px 16px;display:flex;gap:10px;align-items:flex-start"><span style="color:${CORC[o]};flex:none">${SVG_I.robo}</span><div style="font-size:13.5px;line-height:1.45">Nono is thinking…</div></div>` : ''}
      ${ultNono ? `<div style="display:flex;gap:8px;align-items:flex-start;font-size:13.5px;line-height:1.4"><span style="color:${CORC[o]};flex:none">${SVG_I.robo}</span><div><span class="cz-rot">Nono's last move</span><br>${esc(vc(ultNono))}</div></div>` : ''}

      <div>
        <div style="display:flex;align-items:baseline;gap:8px;margin-bottom:10px"><span class="cz-rot">Your court · ${corte.length}</span><span style="font-size:12px;color:${K.suave}">cards you have called</span></div>
        ${corte.length ? `<div class="czt cz-corte">${corte.map((id) => TV.carta(id)).join('')}</div>` : `<div style="font-size:13px;color:${K.suave}">Still empty: call cards from the market on the table.</div>`}
      </div>

      <div class="cz-card" style="padding:12px 16px"><div class="cz-rot" style="margin-bottom:6px">Diary</div>
        <div class="cz-log">${(e.log || []).slice(-8).reverse().map((t) => `<div>${esc(vc(t)).replace(/^(You|Nono)\b/, '<b>$1</b>')}</div>`).join('') || 'Nothing yet.'}</div></div>

      <button class="cz-btn claro" id="cz-recomecar" style="height:40px;padding:0 16px;font-size:13px;align-self:flex-start">New game</button>
    </div>`;

    el.querySelector('#cz-recomecar').onclick = () => { if (confirm('Abandon this game and start another?')) { comecarDepois = true; mandar({ t: 'recomecar' }); } };
    el.querySelectorAll('[data-op]').forEach((b) => (b.onclick = () => { const x = ops[+b.dataset.op]; if (x) jogar(x.msg); }));
    const c = el.querySelector('#cz-cancelar'); if (c) c.onclick = () => { pendente = null; desenhar(el, mandar); };
  }

  function desenhar(el, mandar) {
    if (!e) { el.innerHTML = `${CSS}<div class="cz" style="padding:40px;color:${K.suave}">Joining the game…</div>`; return; }
    if (e.fase === 'inicio' || !e.jog) return telaInicio(el, mandar);
    if (e.fase === 'fim') return telaFim(el, mandar);
    telaJogo(el, mandar);
    avisoNovo = false;
  }

  // ligação atual com a moldura (mandar/el/painel), pra jogar a partir dos botões do painel
  let LIG = null;
  function jogar(msg) {
    if (!LIG) return;
    erro = null; pendente = null;
    LIG.mandar(msg);
    LIG.painel?.(false);
    desenhar(LIG.el, LIG.mandar);
  }
  function falhar(t) {
    if (!LIG) return;
    erro = t; pendente = null;
    LIG.painel?.(true);
    desenhar(LIG.el, LIG.mandar);
  }

  window.nonoMaos = window.nonoMaos || {};
  window.nonoMaos.coroa = {
    montar(el, mandar) {
      e = null; erro = null; pendente = null; aviso = null; avisoChave = ''; chaveVez = ''; comecarDepois = false; faseAnt = '';
      LIG = { el, mandar, painel: LIG?.painel };
      fontes(); clearTimeout(avisoTimer); desenhar(el, mandar);
    },
    receber(el, m, mandar, ctx) {
      LIG = { el, mandar, painel: ctx?.painel || LIG?.painel };
      if (m.t === 'erro') { erro = m.texto || 'Can\'t do that.'; LIG.painel?.(true); if (e) desenhar(el, mandar); return; }
      if (m.t !== 'estado') return;
      e = m;
      if (e.fase === 'inicio' && comecarDepois) { comecarDepois = false; mandar({ t: 'comecar' }); }
      if (e.fase !== 'inicio') comecarDepois = false;
      // fim: o painel abre sozinho com o placar; quando a partida (re)começa, fecha
      if (e.fase !== faseAnt) { if (faseAnt && e.fase === 'jogo') LIG.painel?.(false); if (e.fase === 'fim') LIG.painel?.(true); faseAnt = e.fase; }
      const k = `${e.fase}|${e.turno}|${e.vez}`;
      if (k !== chaveVez) { chaveVez = k; pendente = null; erro = null; }
      // avisos: coroa do imperador e fim de rodada
      if (e.fase === 'jogo' && (e.coroou || e.fechou)) {
        const ka = JSON.stringify([e.coroou, e.fechou, e.turno]);
        if (ka !== avisoChave) {
          avisoChave = ka;
          const partes = [];
          if (e.fechou) partes.push(vc(`End of round ${e.fechou.r}${e.fechou.msgs?.length ? ': ' + e.fechou.msgs.join(', ') : ''}.`));
          if (e.coroou) partes.push(e.coroou.quem === eu ? 'The emperor crowned you: +5 prestige!' : 'The emperor crowned Nono: +5 prestige.');
          aviso = partes.join(' '); avisoNovo = true;
          clearTimeout(avisoTimer);
          avisoTimer = setTimeout(() => { aviso = null; if (el.isConnected) desenhar(el, mandar); }, 8000);
        }
      }
      desenhar(el, mandar);
    },
    /** Clique na mesa (coroa-tv.html com ?pc=1). Formatos:
     *  {acao:'local', id}            lugar do mapa sem peça escolhida: uma opção -> joga; várias -> escolha no painel
     *  {acao:'peca', tipo, local}    cav|nobre|bispo escolhido na reserva + lugar
     *  {acao:'castelo', local}       castelo escolhido na reserva + lugar
     *  {acao:'carta', i, id}         carta i do mercado -> chamar à corte
     *  {acao:'tributo'|'favor'|'passar'}
     *  {acao:'comecar'} / {acao:'nova'} (capa e fim da mesa) */
    mesa(m, ctx) {
      LIG = { el: ctx.el, mandar: ctx.mandar, painel: ctx.painel };
      if (!e || !m) return;
      if (m.acao === 'comecar') { if (e.fase === 'inicio') ctx.mandar({ t: 'comecar' }); return; }
      if (m.acao === 'nova') { if (e.fase === 'fim') { comecarDepois = true; ctx.mandar({ t: 'nova' }); } return; }
      if (e.fase !== 'jogo') return;
      const op = e.vez === eu ? e.opcoes : null;
      if (!op) return falhar('Wait: it is Nono\'s turn.');
      const l = LOC[m.local ?? m.id];
      switch (m.acao) {
        case 'local': {
          if (!l) return;
          const ops = opcoesDoLocal(op, l.id);
          if (!ops.length) return falhar(`Nothing to do in ${l.nome} right now. ${motivoPeca('cav', l.id)}`);
          if (ops.length === 1) return jogar(ops[0].msg);
          pendente = l.id; erro = null; ctx.painel(true); return desenhar(ctx.el, ctx.mandar);
        }
        case 'peca': {
          const t = m.tipo; if (!l || !op.pecas[t]) return;
          return op.pecas[t].lugares.includes(l.id) ? jogar({ t: 'peca', tipo: t, local: l.id }) : falhar(motivoPeca(t, l.id));
        }
        case 'castelo':
          if (!l) return;
          return op.castelo.lugares.includes(l.id) ? jogar({ t: 'castelo', local: l.id }) : falhar(motivoCastelo(l.id));
        case 'carta': {
          const i = Number(m.i), c = op.corte?.[i];
          if (!c || (m.id && e.mercado?.[i] !== m.id)) return falhar('The market changed. Choose again.');
          if (c.pode) return jogar({ t: 'corte', i });
          const k = TV.CARTA[e.mercado[i]];
          return falhar(`${k?.nome || 'That card'} costs ${lista(k?.custo || {})}.`);
        }
        case 'tributo': return jogar({ t: 'tributo' });
        case 'favor': return jogar({ t: 'favor' });
        case 'passar': return jogar({ t: 'passar' });
      }
    },
  };
})();
