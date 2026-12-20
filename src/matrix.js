// Modo Matrix no mundo: ao fechar o CV com o Matrix ligado, a tela fica verde-escura com zeros e uns caindo,
// o Angelo e a Tata põem sobretudo preto e óculos escuros e aparecem três agentes de terno.
// A Tata solta a mão dele e briga com um; ele briga com os outros dois. PUNCH (tecla F) e JUMP (espaço, desvia).
// Derrubou os três: "SYSTEM RESTORED" e tudo volta ao normal.
import { npc } from './barueri/index.js';
import { walkable } from './world/map.js';
import { sfx } from './audio/audio.js';

const AGENT = { skin: '#dcb08e', hair: '#2a211c', hairStyle: 'short', shirt: '#f2f2f2', pants: '#17181c', shoes: '#0b0b0d', coat: '#17181c', scarf: '#17181c', scale: 1.05 };
const HP = 6, N = 3;
const PUNCH_CD = .18, PUNCH_DMG = 2;   // o soco dele: rápido e forte (2 de dano); o da Tata tira 1

export function setupMatrix({ scene, player, girl, islands }) {
  // efeito de tela: tom verde-escuro + chuva de binários (por cima do mundo, por baixo dos botões)
  const fx = document.createElement('div'); fx.id = 'matrixFx';
  const rain = document.createElement('canvas'); fx.append(rain); document.body.append(fx);
  const ctx = rain.getContext('2d'); let cols = []; const fontS = 16;
  const resize = () => { rain.width = innerWidth; rain.height = innerHeight; cols = Array.from({ length: Math.ceil(innerWidth / fontS) }, () => Math.random() * -40); };
  addEventListener('resize', () => { if (state.on) resize(); });
  const btns = document.createElement('div'); btns.id = 'fightBtns';
  btns.innerHTML = '<div class="hp"><span>AGENTS</span><i><b></b></i></div><button id="fPunch">PUNCH <small>F</small></button><button id="fJump">JUMP <small>SPACE</small></button><button id="fExit" title="Leave the Matrix">EXIT</button>';
  document.body.append(btns);
  const hpBar = btns.querySelector('.hp b');
  const banner = document.createElement('div'); banner.id = 'matrixBanner'; document.body.append(banner);
  const say = (t, ms = 2200) => { banner.textContent = t; banner.classList.add('on'); clearTimeout(say.t); say.t = setTimeout(() => banner.classList.remove('on'), ms); };

  const agents = Array.from({ length: N }, () => { const a = npc(scene, AGENT, 0, 0); a.scale = 0; a.person.outfit('matrix'); return { n: a, hp: HP, cd: 0, wind: 0, knock: null, dying: 0, dead: false }; });
  const state = { on: false, punchT: 0, tataT: 0 };
  const withTata = () => girl && girl.state === 'with' && girl.npc.scale === 1;

  const spawnSpot = (a0) => {
    for (let r = 3.5; r < 9; r += .5) for (let a = a0; a < a0 + 6.28; a += .4) {
      const x = player.x + Math.sin(a) * r, z = player.z + Math.cos(a) * r;
      if (walkable(x, z)) return { x, z };
    }
    return { x: player.x + 3, z: player.z };
  };
  const hpLeft = () => agents.reduce((s, a) => s + Math.max(0, a.hp), 0);
  const start = () => {
    if (state.on || player.riding) return;
    state.on = true; resize(); fx.classList.add('on'); btns.classList.add('on'); hpBar.style.width = '100%';
    islands.matrix = true; islands.look = null;              // sobretudo preto e óculos
    agents.forEach((A, i) => { const s = spawnSpot(player.heading + i * 2.1); Object.assign(A, { hp: HP, cd: 1.2 + i * .5, wind: 0, knock: null, dying: 0, dead: false }); A.n.x = s.x; A.n.z = s.z; A.n.scale = .01; A.n.person.pose = 'none'; A.n.person.root.visible = true; });
    sfx.pop(); say('WAKE UP. AGENTS INCOMING.', 2600);
  };
  const stop = (won) => {
    state.on = false; fx.classList.remove('on'); btns.classList.remove('on'); agents.forEach(A => { A.n.scale = 0; A.n.update(0); });
    islands.matrix = false; islands.look = null;
    if (girl) { girl.fightPos = null; if (girl.npc.person.pose === 'punch') girl.npc.person.pose = 'none'; }
    if (player.person.pose === 'punch') player.person.pose = 'none';
    if (won) say('SYSTEM RESTORED', 2600);
  };
  const alive = () => agents.filter(A => !A.dead && !A.dying);
  const hit = (A, from, dmg) => {
    A.hp -= dmg; hpBar.style.width = Math.max(0, hpLeft() / (HP * N) * 100) + '%'; sfx.bump();
    const dx = A.n.x - from.x, dz = A.n.z - from.z, d = Math.hypot(dx, dz) || 1;
    A.knock = { x: dx / d, z: dz / d, t: dmg > 1 ? .4 : .25 }; A.wind = 0; A.cd = Math.max(A.cd, .8); A.n.person.pose = 'none';
    if (A.hp <= 0) { A.dying = 1.1; sfx.pop(); }
  };
  const nearest = (p, list) => list.reduce((b, A) => { const d = Math.hypot(A.n.x - p.x, A.n.z - p.z); return d < b.d ? { A, d } : b; }, { A: null, d: 1e9 });
  const punch = () => {
    if (!state.on || state.punchT > 0) return;
    state.punchT = PUNCH_CD; player.person.pose = 'punch';
    const { A, d } = nearest(player, alive().filter(A => A !== tataFoe()));
    const T = A || nearest(player, alive()).A;
    if (T) player.heading = Math.atan2(T.n.x - player.x, T.n.z - player.z);
    if (T && Math.hypot(T.n.x - player.x, T.n.z - player.z) < 1.35) hit(T, player, PUNCH_DMG);
    void d;
  };
  const jump = () => { if (!state.on || player.hop < 1) return; player.hop = 0; player.kx = player.kz = 0; sfx.pop(); };
  // a Tata briga com o primeiro agente (enquanto ele estiver de pé)
  const tataFoe = () => (withTata() && !agents[0].dead && !agents[0].dying) ? agents[0] : null;
  btns.querySelector('#fPunch').onclick = e => { e.currentTarget.blur(); punch(); };
  btns.querySelector('#fJump').onclick = e => { e.currentTarget.blur(); jump(); };
  btns.querySelector('#fExit').onclick = e => { e.currentTarget.blur(); stop(false); };
  addEventListener('keydown', e => {
    if (!state.on || player.cvPause) return;
    if (e.code === 'KeyF') { punch(); e.preventDefault(); }
    if (e.code === 'Space') { jump(); e.preventDefault(); }
  });

  return {
    start, get on() { return state.on; },
    update(dt, t) {
      if (!state.on) return;
      // chuva de binários
      ctx.fillStyle = 'rgba(0, 12, 4, .16)'; ctx.fillRect(0, 0, rain.width, rain.height);
      ctx.font = fontS + 'px monospace'; ctx.fillStyle = '#3dff7a';
      for (let i = 0; i < cols.length; i++) {
        ctx.fillText(Math.random() < .5 ? '0' : '1', i * fontS, cols[i] * fontS);
        cols[i] += dt * 14 * (1 + (i % 3) * .3); if (cols[i] * fontS > rain.height && Math.random() < .03) cols[i] = Math.random() * -10;
      }
      const foeT = tataFoe();
      for (const A of agents) {
        const a = A.n;
        if (A.dead) continue;
        if (A.dying) {
          A.dying -= dt; a.person.root.visible = Math.sin(t * 60) > -.2;   // "glitch" piscando
          a.scale = Math.max(.001, A.dying / 1.1); a.update(dt);
          if (A.dying <= 0) { A.dead = true; a.scale = 0; a.update(dt); }
          continue;
        }
        a.scale = Math.min(1, a.scale + dt * 2.5);
        const target = A === foeT ? girl.npc : player;
        if (A.knock) { const k = A.knock; k.t -= dt; const s = 6 * dt; if (walkable(a.x + k.x * s, a.z + k.z * s)) { a.x += k.x * s; a.z += k.z * s; } if (k.t <= 0) A.knock = null; }
        else {
          const d = Math.hypot(target.x - a.x, target.z - a.z);
          a.faceTo(target, dt); A.cd -= dt;
          if (A.wind > 0) {                                     // armando o soco: dá para pular e desviar
            A.wind -= dt; a.person.pose = 'punch';
            if (A.wind <= 0) {
              if (target === player && d < 1.15 && player.hop >= 1) { const n = d || 1; player.knock((player.x - a.x) / n * 5, (player.z - a.z) / n * 5); sfx.bump(); }
              A.cd = target === player ? 1.5 : 1.2; a.person.pose = 'none';
            }
          } else if (d > .95) a.moveTo(target.x, target.z, 2.2, dt);
          else if (A.cd <= 0) A.wind = .45;
        }
        a.update(dt);
      }
      // a Tata solta a mão e vai brigar com o agente dela
      if (girl) {
        girl.fightPos = foeT ? foeT.n : null;
        if (foeT) {
          state.tataT -= dt;
          if (state.tataT <= 0 && Math.hypot(girl.npc.x - foeT.n.x, girl.npc.z - foeT.n.z) < 1.25) {
            state.tataT = 1.0; girl.npc.person.pose = 'punch'; setTimeout(() => { if (girl.npc.person.pose === 'punch') girl.npc.person.pose = 'none'; }, 250); hit(foeT, girl.npc, 1);
          }
        }
      }
      if (state.punchT > 0) { state.punchT -= dt; if (state.punchT <= 0 && player.person.pose === 'punch') player.person.pose = 'none'; }
      if (agents.every(A => A.dead)) stop(true);
    },
  };
}
