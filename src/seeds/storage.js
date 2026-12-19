// Storage Unit (na frente da Seeds): projetos pessoais. As portas abrem e cada projeto sai num caixote.
// Ver roteiro-animacoes.md. Único lugar do site onde IA pode ser citada (gerador de RPG).
import * as THREE from 'three';
import { box, at, mat, sign } from '../util.js';
import { sfx } from '../audio/audio.js';

const cyl = (rt, rb, h, color, seg = 16, o) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(color, o)); m.castShadow = true; return m; };
const ball = (r, color, o) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat(color, o)); m.castShadow = true; return m; };
const NONO = '#6cb9c6';

// texto público de cada projeto (em inglês, sem detalhes internos)
const PROJECTS = [
  { title: 'Nono Cards', text: 'Part of Nono, a personal Android app made for two. Little cards to keep what matters at hand.', tags: ['Kotlin', 'Jetpack Compose'],
    make(g) { [-.35, 0, .35].forEach((a, i) => { const c = at(box(.2, .3, .02, i === 1 ? '#ffffff' : NONO, .02), a * .3, .2, i * .012, g); c.rotation.z = -a; }); } },
  { title: 'Nono News', text: 'Headlines and market quotes from ten news sites, gathered in one calm, short feed.', tags: ['Kotlin', 'Cloudflare'],
    make(g) { at(box(.36, .06, .26, '#f3efe4', .02), 0, .06, 0, g); at(box(.3, .01, .05, '#3a3f4a'), 0, .095, -.07, g); for (let i = 0; i < 3; i++) at(box(.13, .01, .02, '#9aa0ab'), -.08, .095, i * .05, g); at(box(.11, .01, .11, NONO), .09, .095, .05, g); } },
  { title: 'Nonotion', text: 'Notes, lists and reminders shared by two people, always in sync.', tags: ['Kotlin', 'Room', 'Sync'],
    make(g) { at(box(.3, .07, .38, '#8e6bd8', .02), 0, .06, 0, g); at(box(.27, .05, .35, '#ffffff', .01), .01, .065, 0, g); at(box(.31, .02, .39, '#8e6bd8', .01), 0, .1, 0, g); const p = at(cyl(.016, .016, .34, '#f2b134', 8), .2, .05, 0, g); p.rotation.x = Math.PI / 2; p.rotation.z = .3; } },
  { title: 'Nono Games', text: 'Original party games for two: quick rounds on the phone, long campaigns that save, and a couple played on the living-room TV.', tags: ['Kotlin', 'Realtime', 'Wear OS'],
    make(g) { const d = at(box(.2, .2, .2, '#ffffff', .04), -.09, .12, 0, g); d.rotation.y = .5; for (const [x, y, z] of [[0, .101, 0], [.101, 0, .05], [.101, 0, -.05]]) at(ball(.022, '#22252c'), -.09 + x * .9, .12 + y, z, g); at(cyl(.03, .07, .16, '#e45d8f', 12), .14, .09, .05, g); at(ball(.05, '#e45d8f'), .14, .2, .05, g); } },
  { title: 'Living-room Media Center', text: 'An old Lenovo turned into a couch console: one menu on the TV for movies, streaming and retro games.', tags: ['PowerShell', 'Windows', 'SSH'],
    make(g) { at(box(.5, .3, .04, '#22252c', .02), 0, .24, 0, g); at(box(.44, .24, .045, '#4b9fd5', .01, { emissive: '#2f6fa8', emissiveIntensity: .5 }), 0, .24, .003, g); at(box(.06, .08, .04, '#22252c'), 0, .06, 0, g); at(box(.24, .02, .12, '#22252c', .01), 0, .015, 0, g); const t = new THREE.Mesh(new THREE.ConeGeometry(.05, .07, 3), mat('#ffffff')); t.rotation.z = -Math.PI / 2; t.rotation.y = 0; at(t, .01, .24, .03, g); } },
  { title: 'Home Network', text: 'A tiny HP Mini running Debian as the gatekeeper of the house: ad-blocking DNS, safe remote access and a control panel for the home.', tags: ['Debian', 'Bash', 'Tailscale', 'SSH'],
    make(g) { at(box(.36, .1, .26, '#3a3f4a', .03), 0, .06, 0, g); for (const x of [-.13, .13]) at(cyl(.012, .012, .24, '#22252c', 6), x, .22, -.1, g); g.userData.leds = [-.1, -.04, .02].map((x, i) => at(ball(.018, '#5dff8a', { emissive: '#2fd860', emissiveIntensity: 1 }), x, .085, .13, g)); } },
  { title: 'Arcane Planebound', text: 'A retro-style action RPG, in the spirit of old-school video games.', tags: ['Godot', 'GDScript'],
    make(g) { const s = new THREE.Group(); at(box(.06, .34, .02, '#dfe5ea', .01, { metalness: .5, roughness: .3 }), 0, .2, 0, s); at(box(.2, .04, .04, '#f2b134', .015), 0, .02, 0, s); at(box(.04, .1, .04, '#7a4b2a', .015), 0, -.05, 0, s); at(ball(.03, '#8e6bd8'), 0, -.11, 0, s); s.rotation.z = Math.PI; at(s, 0, .28, 0, g); at(cyl(.14, .18, .12, '#8a93a3', 7), 0, .06, 0, g); } },
  { title: 'Eldmere', text: 'A solo card game.', tags: ['Game design'],
    make(g) { for (let i = 0; i < 6; i++) at(box(.22, .012, .32, i === 5 ? '#4a2f8a' : '#f3efe4', .008), (i % 2) * .008, .02 + i * .014, 0, g); const gem = new THREE.Mesh(new THREE.OctahedronGeometry(.05, 0), mat('#f2b134', { flatShading: true, emissive: '#f2b134', emissiveIntensity: .3 })); at(gem, 0, .13, 0, g); gem.scale.y = .5; } },
  { title: 'AI RPG Generator', text: 'An automatic tabletop RPG adventure generator powered by AI: worlds, quests and characters on demand.', tags: ['AI', 'TypeScript'],
    make(g) { const d = new THREE.Mesh(new THREE.IcosahedronGeometry(.17, 0), mat('#e45d8f', { flatShading: true, emissive: '#e45d8f', emissiveIntensity: .35 })); d.castShadow = true; at(d, 0, .26, 0, g); g.userData.spin = d; } },
];

export function setupStorage({ scene, ui, player }) {
  const g = new THREE.Group(); scene.add(g);
  const x0 = 44.2, x1 = 49.8, zf = 56.4, zb = 59.7, h = 1.45, cx = 47;
  at(box(x1 - x0, h + .2, zb - zf, '#dfe3e8', .12), cx, h / 2 - .1, (zf + zb) / 2, g);
  for (let x = x0 + .25; x < x1; x += .25) for (const z of [zf - .01, zb + .01]) at(box(.035, h - .1, .03, '#c5cbd3'), x, h / 2, z, g).castShadow = false;   // chapa ondulada
  at(box(x1 - x0 + .2, .18, zb - zf + .2, '#8e6bd8', .07), cx, h + .09, (zf + zb) / 2, g);
  at(box(x1 - x0 - .3, .1, zb - zf - .3, '#cfd6dd', .04), cx, h + .2, (zf + zb) / 2, g);
  // portas de enrolar: 3 na frente (norte), que abrem, e 3 de enfeite no fundo (lado da câmera)
  const doors = [];
  for (let i = 0; i < 3; i++) {
    const dx = cx - 1.8 + i * 1.8;
    for (const [z, front] of [[zf - .03, true], [zb + .03, false]]) {
      at(box(1.36, 1.14, .06, '#6b7480', .03), dx, .57, z, g);
      const d = new THREE.Group(); at(box(1.24, 1.06, .08, '#f08a3c', .03), 0, -.53, 0, d);
      for (let k = 1; k < 6; k++) at(box(1.24, .02, .09, '#c96a24'), 0, -k * .176, 0, d).castShadow = false;
      at(d, dx, 1.08, z, g); if (front) doors.push(d);
    }
  }
  const sg = sign('STORAGE UNIT', { w: 3.3, h: .6, bg: '#4a2f8a', fg: '#ffffff', border: '#f08a3c', font: 'bold 50px Arial, sans-serif' });
  at(sg, cx, h + .76, 57.72, g); at(box(3.42, .72, .08, '#2f1d5c', .03), cx, h + .76, 57.67, g);
  for (const dx of [-1.3, 1.3]) at(box(.08, .5, .08, '#6b7480'), cx + dx, h + .4, 57.65, g);
  ui.label('Storage Unit · personal projects', new THREE.Vector3(cx, 3.2, 58));

  const mats = []; g.traverse(o => { if (o.isMesh) { o.material.transparent = true; mats.push(o.material); } });
  let op = 1;

  // cada projeto: um caixote com o objeto em cima, espalhados na calçada
  const items = PROJECTS.map((p, i) => {
    const grp = new THREE.Group(), obj = new THREE.Group();
    at(box(.52, .3, .52, '#c99a62', .04), 0, .15, 0, grp);
    for (const s of [-1, 1]) { at(box(.54, .05, .05, '#a87b48', .015), 0, .15 + s * .1, .25, grp); at(box(.54, .05, .05, '#a87b48', .015), 0, .15 + s * .1, -.25, grp); }
    p.make(obj); obj.scale.setScalar(1.25); at(obj, 0, .3, 0, grp);
    grp.visible = false; scene.add(grp);
    const door = cx - 1.8 + Math.floor(i / 3) * 1.8;
    return { p, grp, obj, x: 43.5 + i, z: 54.5, from: { x: door, z: zf - .3 }, k: -1, pos: new THREE.Vector3(43.5 + i, 1.15, 54.5) };
  });

  const card = document.getElementById('card');
  let state = 'closed', st = 0, open = 0, current = null;
  const front = { x: cx, z: 55 };
  const api = {
    get state() { return state; }, items,
    update(dt, t) {
      st += dt;
      const dFront = Math.hypot(player.x - front.x, player.z - front.z);
      if (state === 'closed' && player.enabled && dFront < 4.2 && player.z < 56.2 && player.z > 53.8) { state = 'opening'; st = 0; sfx.pop(); }
      if (state !== 'closed') open = Math.min(1, open + dt * 1.6);
      doors.forEach(d => { d.scale.y = 1 - open * .88; });
      // os caixotes pulam para fora, um de cada vez
      items.forEach((it, i) => {
        if (state === 'closed') return;
        const start = .5 + i * .16;
        if (it.k < 0 && st > start) { it.k = 0; it.grp.visible = true; sfx.pop(); }
        if (it.k >= 0 && it.k < 1) it.k = Math.min(1, it.k + dt / .55);
        if (it.k >= 0) {
          const e = 1 - (1 - it.k) ** 3;
          it.grp.position.set(it.from.x + (it.x - it.from.x) * e, .07 + Math.sin(it.k * Math.PI) * 1.1, it.from.z + (it.z - it.from.z) * e);
          it.grp.scale.setScalar(.3 + .7 * e);
        }
        const near = it === current;
        // o projeto escolhido sobe e cresce, para aparecer por cima do bonequinho
        it.lift = (it.lift || 0) + ((near ? 1 : 0) - (it.lift || 0)) * Math.min(1, dt * 9);
        it.obj.position.y = .3 + it.lift * (.95 + Math.sin(t * 4) * .05); it.obj.scale.setScalar(1.25 + it.lift * .75);
        it.obj.rotation.y += dt * (near ? 2.2 : .5);
        if (it.obj.userData.leds) it.obj.userData.leds.forEach((l, j) => { l.material.emissiveIntensity = Math.sin(t * 9 + j * 2) > 0 ? 1.4 : .1; });
        if (it.obj.userData.spin) it.obj.userData.spin.rotation.x += dt * 1.5;
      });
      if (state === 'opening' && st > .5 + items.length * .16 + .6) state = 'open';

      // cartão do projeto mais perto
      let best = null, bd = 1.05;
      if (state !== 'closed') for (const it of items) { if (it.k < 1) continue; const d = Math.hypot(player.x - it.x, player.z - it.z); if (d < bd) { bd = d; best = it; } }
      if (best !== current) {
        current = best;
        if (best) {
          card.innerHTML = `<h2></h2><p></p><div class="tags"></div>`;
          card.querySelector('h2').textContent = best.p.title; card.querySelector('p').textContent = best.p.text;
          for (const tg of best.p.tags) { const s = document.createElement('span'); s.textContent = tg; card.querySelector('.tags').append(s); }
          card.classList.add('on'); sfx.blip(880);
        } else card.classList.remove('on');
      }

      const hide = player.x > x0 - 1.6 && player.x < x1 + 1.6 && player.z > zf - 2.6 && player.z < zf + .2;
      op += ((hide ? .28 : 1) - op) * Math.min(1, dt * 8);
      for (const m of mats) m.opacity = op;
    },
  };
  api.targets = [{ group: g, to: { x: cx, z: 55.5 } }, ...items.map(it => ({ group: it.grp, to: { x: it.x, z: 55.4 } }))];
  return api;
}
