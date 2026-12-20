// Rio de Janeiro: só se chega de ônibus. Turistas vão para a praia, sempre sol na praia, chuva no Cristo.
// Ver roteiro-animacoes.md.
import * as THREE from 'three';
import { box, at, mat, sign, angleLerp, clamp } from '../util.js';
import { addObstacle, walkTile } from '../world/map.js';
import { npc } from '../barueri/index.js';
import { sfx } from '../audio/audio.js';

const cyl = (rt, rb, h, color, seg = 16, o) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(color, o)); m.castShadow = true; m.receiveShadow = true; return m; };
const ball = (r, color, o) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat(color, o)); m.castShadow = true; return m; };

function buildBus() {
  const g = new THREE.Group(), paint = '#f2b134';
  at(box(1.25, 1.05, 3.3, paint, .22), 0, .82, 0, g);
  at(box(1.27, .2, 3.32, '#ffffff', .08), 0, .62, 0, g);
  at(box(1.28, .4, 2.5, '#27303c', .08), 0, 1.02, -.1, g);                 // janelas laterais
  at(box(1.05, .46, .1, '#27303c', .05), 0, 1.0, 1.62, g);                 // para-brisa
  at(box(.9, .16, .06, '#1d2433', .03), 0, 1.3, 1.64, g);
  const dest = sign('RIO', { w: .8, h: .14, bg: '#1d2433', fg: '#ffd95a', font: 'bold 90px Arial, sans-serif' }); at(dest, 0, 1.3, 1.68, g);
  at(box(1.3, .14, 3.36, '#4a5261', .06), 0, .3, 0, g);
  for (const sx of [-1, 1]) { at(box(.22, .12, .05, '#ffe9a8', .02, { emissive: '#ffd36b', emissiveIntensity: .6 }), sx * .42, .5, 1.66, g); at(box(.22, .12, .05, '#d94f4f', .02), sx * .42, .5, -1.66, g); }
  const wheels = [];
  for (const [x, z] of [[-.62, 1.05], [.62, 1.05], [-.62, -1.05], [.62, -1.05]]) { const w = at(cyl(.26, .26, .18, '#22252c', 18), x, .26, z, g); w.rotation.z = Math.PI / 2; wheels.push(w); const h = at(cyl(.12, .12, .19, '#c9d1d8', 12), x, .26, z, g); h.rotation.z = Math.PI / 2; }
  g.userData.wheels = wheels;
  return g;
}

function shelter(g, bx, bz) {
  for (const dx of [-.9, .9]) at(box(.07, 1.3, .07, '#4a5261'), bx + dx, .65, bz, g);
  at(box(2.1, .08, .7, '#3b82c4'), bx, 1.33, bz + .15, g);
  at(box(1.9, .9, .04, '#bfe3f5', 0, { transparent: true, opacity: .55, roughness: .2 }), bx, .75, bz - .02, g);
  at(box(1.4, .07, .3, '#8a5a36'), bx, .36, bz + .08, g);
  at(box(.06, 1.8, .06, '#4a5261'), bx - 1.35, .9, bz, g);
  at(box(.66, .42, .05, '#ffffff'), bx - 1.35, 1.72, bz, g);
  at(sign('BUS', { w: .6, h: .36, bg: '#3b82c4', fg: '#ffffff', font: 'bold 150px Arial, sans-serif' }), bx - 1.35, 1.72, bz + .03, g);
}

export function palm(g, x, z, s = 1) {
  const p = new THREE.Group();
  for (let i = 0; i < 5; i++) { const seg = at(cyl(.07 - i * .006, .085 - i * .006, .42, '#a9825a', 8), Math.sin(i * .35) * .12 * i * .5, .2 + i * .38, 0, p); seg.rotation.z = -i * .06; }
  for (let i = 0; i < 7; i++) { const leaf = new THREE.Group(); const l = at(box(.9, .04, .26, '#3f9a4a', .02), .5, 0, 0, leaf); l.rotation.z = -.45; leaf.rotation.y = i * Math.PI * 2 / 7; at(leaf, .34, 2.0, 0, p); }
  for (const [a, b] of [[.26, .08], [.38, -.06]]) at(ball(.08, '#7a5233'), a, 1.9, b, p);
  p.scale.setScalar(s); p.rotation.y = x * 3; at(p, x, 0, z, g);
  if (walkTile(Math.floor(x), Math.floor(z))) addObstacle(x, z, .16);
}

export function umbrella(x, z, color) {
  const u = new THREE.Group();
  at(cyl(.025, .025, 1.3, '#f4f4f4', 6), 0, .65, 0, u);
  const top = new THREE.Mesh(new THREE.ConeGeometry(.75, .32, 10), mat(color)); top.castShadow = true; at(top, 0, 1.38, 0, u);
  at(box(.55, .03, 1.0, '#ffffff', .01), .55, .03, .1, u); at(box(.55, .035, .22, color, .01), .55, .035, .1, u);
  u.rotation.z = .08; u.position.set(x, -.03, z); addObstacle(x, z, .12); addObstacle(x + .55, z + .1, .3);
  return u;
}

// estátua de braços abertos no alto do morro (desenho próprio, bem simples)
function buildChrist(g) {
  const s = new THREE.Group(), stone = '#e9e7df', shade = '#d6d3c8';
  // pedestal escuro em dois degraus
  at(box(1.5, 1.5, 1.5, '#6f6a62', .08), 0, .75, 0, s); at(box(1.15, .55, 1.15, '#7d776e', .06), 0, 1.78, 0, s);
  // túnica comprida, mais larga embaixo, com as dobras na frente
  const robe = at(cyl(.3, .47, 2.0, stone, 18), 0, 3.05, 0, s); robe.scale.z = .72;
  for (const [x, w] of [[-.18, .09], [0, .07], [.17, .1]]) at(box(w, 1.7, .05, shade, .03), x, 2.95, .31, s).castShadow = false;
  const chest = at(cyl(.36, .3, .7, stone, 18), 0, 4.35, 0, s); chest.scale.z = .68;
  const shoulders = at(ball(.36, stone), 0, 4.7, 0, s); shoulders.scale.set(1.25, .45, .62);
  const sash = at(box(.14, 1.25, .06, shade, .04), .08, 4.05, .25, s); sash.rotation.z = .5; sash.castShadow = false;
  // braços abertos, retos, com a manga larga caindo por baixo e as mãos espalmadas
  for (const sx of [-1, 1]) {
    const arm = at(cyl(.1, .15, 1.45, stone, 12), sx * 1.02, 4.66, 0, s); arm.rotation.z = sx * (Math.PI / 2 + .04);
    const sleeve = at(box(1.0, .42, .26, stone, .12), sx * .82, 4.43, 0, s); sleeve.rotation.z = -sx * .2;
    at(box(.5, .3, .22, stone, .1), sx * 1.25, 4.5, 0, s);
    const hand = at(ball(.11, stone), sx * 1.86, 4.6, 0, s); hand.scale.set(1.5, .5, 1);
  }
  // cabeça levemente inclinada para a frente, com cabelo comprido e barba
  const head = new THREE.Group(); at(ball(.2, stone), 0, 0, 0, head).scale.set(.9, 1.1, .95);
  const hair = at(ball(.23, shade), 0, .02, -.05, head); hair.scale.set(.98, 1.15, .9);
  at(box(.2, .16, .1, shade, .05), 0, -.17, .1, head).castShadow = false;
  at(cyl(.1, .12, .2, stone, 10), 0, -.26, -.02, head);
  head.rotation.x = .2; at(head, 0, 5.15, .03, s);
  at(s, 102, 0, 41.5, g);
}

const TOURISTS = [
  ['#e8b48f', '#3a2a20', '#ff7a59', '#f4f4f4', '#f2e2b0'], ['#c98f65', '#1d1512', '#4bb3a8', '#3f5d86', null], ['#f3d3bd', '#b5651d', '#ffd95a', '#e45d8f', '#ffffff'],
  ['#8d5a3b', '#15100d', '#ffffff', '#5c6', '#f2b134'], ['#e8b48f', '#6b4630', '#8e6bd8', '#f4f4f4', null], ['#f3d3bd', '#ecc866', '#4b9fd5', '#f2b134', '#f2e2b0'],
  ['#c98f65', '#3a2a20', '#e45d8f', '#3f5d86', '#ffffff'], ['#e8b48f', '#9a9a9a', '#5c6', '#b59d74', '#f2e2b0'],
];

export function setupRio({ scene, ui, player, girl }) {
  const g = new THREE.Group(); scene.add(g);
  shelter(g, 104.5, 49.75);
  for (const [x, z, s] of [[97.5, 49.5, 1], [99.6, 49.4, .85], [108.6, 49.5, 1.05], [110.3, 45, .9], [110.4, 41.5, 1.1], [110.3, 56.5, .95], [117.3, 40.6, 1]]) palm(g, x, z, s);
  for (const [x, z, c] of [[113.2, 42.5, '#e45d8f'], [115.5, 45.5, '#4b9fd5'], [112.6, 48.6, '#ffd95a'], [115.8, 54.5, '#ff7a59']]) g.add(umbrella(x, z, c));
  buildChrist(g);
  ui.label('Bus Stop · wait here to go back', new THREE.Vector3(104.5, 2.3, 49.75), { range: 8 });
  ui.label('Rio Beach · tour guide days', new THREE.Vector3(114.5, 2.2, 47), { range: 12 });
  ui.label('Christ the Redeemer', new THREE.Vector3(102, 6.6, 41.5), { range: 14 });
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

  /* ================= Ônibus Barueri ⇄ Rio ================= */
  const bus = buildBus(); bus.visible = false; scene.add(bus);
  const A = { stop: { x: 65, z: 71.5 }, park: [65, 73.6], drop: { x: 65, z: 72.6 } }, B = { stop: { x: 105, z: 51.5 }, park: [107, 53.7], drop: { x: 106.4, z: 52.5 } };
  const toRio = [[104.5, 73.6], [104.5, 57], [105.2, 54.6], B.park], toBarueri = [[104.6, 54.6], [104.5, 57], [104.5, 73.6], A.park];
  let bs = 'idle', bt = 0, v = 0, leg = 0, path = null, here = 'A', armed = true, eng = null, firstRio = true;
  const drive = (tx, tz, max, dt, brake = true) => {
    const dx = tx - bus.position.x, dz = tz - bus.position.z, d = Math.hypot(dx, dz);
    v += (Math.min(max, brake ? Math.max(1.5, d * 2.4) : max) - v) * Math.min(1, dt * 2.5);
    const s = Math.min(d, v * dt);
    if (d > 0) { bus.position.x += dx / d * s; bus.position.z += dz / d * s; bus.rotation.y = angleLerp(bus.rotation.y, Math.atan2(dx, dz), Math.min(1, dt * 5)); }
    for (const w of bus.userData.wheels) w.rotation.x += s / .26;
    return d < .08;
  };
  const trip = {
    get state() { return bs; }, get riding() { return bs === 'ride'; },
    update(dt) {
      bt += dt;
      const stop = here === 'A' ? A : B, dStop = dist(player, stop.stop);
      if (dStop > 3.5 && bs === 'idle') armed = true;   // só rearma depois de se afastar do ponto a pé
      // só chama o ônibus quem para no ponto (passar andando não conta)
      trip.waitT = (bs === 'idle' && armed && dStop < 1.3 && !player.moving) ? (trip.waitT || 0) + dt : 0;
      if (bs === 'idle' && armed && player.enabled && !player.riding && trip.waitT > .7) {
        armed = false; bt = 0; v = 0; sfx.honk();
        if (here === 'A') { bs = 'arrive'; bus.visible = true; bus.position.set(55, 0, 73.6); bus.rotation.y = Math.PI / 2; }
        else bs = 'board';
        eng = sfx.engine();
      }
      if (bs === 'arrive' && drive(A.park[0], A.park[1], 7, dt)) { bs = 'board'; bt = 0; }
      if (bs === 'board') {
        // o bonequinho anda até a porta e entra
        player.lock(.3);
        const tx = bus.position.x, tz = bus.position.z + (here === 'A' ? -.95 : -1.0), dx = tx - player.x, dz = tz - player.z, d = Math.hypot(dx, dz);
        if (d > .12) { const s = Math.min(d, 3.4 * dt); player.x += dx / d * s; player.z += dz / d * s; player.heading = angleLerp(player.heading, Math.atan2(dx, dz), Math.min(1, dt * 12)); player.walkAnim = 1; }
        else { player.riding = true; sfx.pop(); bs = 'ride'; bt = 0; leg = 0; path = here === 'A' ? toRio : toBarueri; v = 0; }
      }
      if (bs === 'ride') {
        const last = leg === path.length - 1;
        if (bt > .5 && drive(path[leg][0], path[leg][1], 11, dt, last) && ++leg >= path.length) {
          here = here === 'A' ? 'B' : 'A'; const d = here === 'A' ? A.drop : B.drop;
          player.x = d.x; player.z = d.z; player.heading = 0; player.riding = false; armed = false; player.lock(.5); sfx.pop(); sfx.honk();
          bs = here === 'A' ? 'leave' : 'unload'; bt = 0; v = 0;
        } else if (leg < path.length) { player.x = bus.position.x; player.z = bus.position.z; }
      }
      if (bs === 'unload') { if (firstRio) { firstRio = false; crowd.start(); } bs = 'idle'; if (eng) { eng.stop(); eng = null; } }
      if (bs === 'leave' && bt > .8 && drive(38.6, 73.6, 8, dt, false)) { bus.visible = false; sfx.pop(); bs = 'idle'; if (eng) { eng.stop(); eng = null; } }
      if (bs === 'idle' && here === 'B') bus.rotation.y = angleLerp(bus.rotation.y, Math.PI / 2, Math.min(1, dt * 3));   // termina de estacionar
      if (eng) eng.set(clamp(1 - dist(player, bus.position) / 24, 0, .8), v * .45 - 2);
    },
  };

  /* ================= Turistas: descem do ônibus, vão para a praia e ficam lá ================= */
  const people = TOURISTS.map(([skin, hair, shirt, pants, hat], i) => {
    const n = npc(scene, { skin, hair, shirt, pants, hat, hairStyle: i % 3 === 2 ? 'long' : 'short', shoes: '#f4f4f4', blush: true, scale: .86 + (i % 4) * .04 }, 0, 0);
    n.scale = 0;
    const tx = 112.2 + (i % 4) * 1.25 + (i > 3 ? .5 : 0), tz = 43.5 + ((i * 5) % 8) * 1.55;
    return { n, wait: .5 + i * .45, step: -1, route: [[106.9, 52.6], [110.6, 51.5 + (i % 3) * .5], [tx, tz]] };
  });
  let ct = -1;
  const crowd = {
    start() { ct = 0; },
    update(dt) {
      if (ct >= 0) ct += dt;
      for (const p of people) {
        if (ct >= 0 && p.step < 0 && ct > p.wait) { p.step = 0; p.n.x = bus.position.x - .2; p.n.z = bus.position.z - 1.0; p.n.scale = .05; sfx.pop(); }
        if (p.step >= 0) {
          p.n.scale = Math.min(1, p.n.scale + dt * 5);
          if (p.step < p.route.length) { if (p.n.moveTo(p.route[p.step][0], p.route[p.step][1], 2.6, dt)) p.step++; }
          else { p.n.face(Math.PI / 2, dt, 3); p.n.person.pose = dist(player, p.n) < 2.2 ? 'wave' : 'none'; }   // olhando o mar
        }
        p.n.update(dt);
      }
    },
  };

  /* ================= Praia: sempre sol. Clicou no bonequinho: "The book is on the table" ================= */
  let said = 0;
  const beach = {
    onBeach: () => player.x >= 111 && player.z < 58,
    click() { if (!beach.onBeach() || said > 0) return false; said = 4; ui.bubble('The book is on the table', () => beach.head.set(player.x, player.y + 1.25, player.z), { hold: 2.4, speed: 17, onChar: () => sfx.blip(620) }); player.person.pose = 'talk'; return true; },
    head: new THREE.Vector3(),
    update(dt) { if (said > 0) { said -= dt; if (said <= 0 && player.person.pose === 'talk') player.person.pose = 'none'; } },
  };

  /* ================= Cristo: chegou lá, começa a chover ================= */
  const N = 260, drops = new THREE.InstancedMesh(new THREE.BoxGeometry(.02, .5, .02), new THREE.MeshBasicMaterial({ color: '#cfe3f5', transparent: true, opacity: .7 }), N);
  drops.frustumCulled = false; drops.visible = false; scene.add(drops);
  const dp = Array.from({ length: N }, () => ({ x: (Math.random() - .5) * 22, y: Math.random() * 12, z: (Math.random() - .5) * 18, s: 12 + Math.random() * 6 }));
  const cloud = new THREE.Group();
  for (const [x, y, z, r] of [[0, 0, 0, 1.6], [1.6, -.2, .3, 1.2], [-1.7, -.1, -.2, 1.3], [.5, .4, -.6, 1.2], [-.6, .1, .8, 1.1]]) at(ball(r, '#8f99a8'), x, y, z, cloud);
  cloud.position.set(102, 9.5, 42); cloud.scale.setScalar(.01); scene.add(cloud);
  const m4 = new THREE.Matrix4();
  let rain = 0, rainSnd = null;
  const christ = {
    get rain() { return rain; },
    update(dt, t) {
      const at_ = player.z > 39 && player.z < 45.4 && player.x > 99.5 && player.x < 104.5 && !player.riding;   // só no morro do Cristo (não na ilha do Nordeste)
      const keep = player.z > 39 && player.z < 48.5 && player.x > 99.5 && player.x < 104.5;
      christ.on = at_ || (christ.on && keep);
      // em Londres sempre chove: perto do palácio também (só lá e no Cristo)
      const london = player.z < 21 && player.x > 177.3 && !player.riding;   // chuva em Londres (palácio e Big Ben)   // chuva só na Inglaterra (fim da ilha)
      if (london) cloud.position.set(185, 10, 7.5); else if (christ.on) cloud.position.set(102, 9.5, 42);
      rain += ((christ.on || london ? 1 : 0) - rain) * Math.min(1, dt * 1.4);
      cloud.scale.setScalar(Math.max(.01, rain) * (london ? 1.6 : 1)); cloud.visible = rain > .02;
      drops.visible = rain > .05; drops.material.opacity = .7 * rain;
      if (drops.visible) {
        for (let i = 0; i < N; i++) { const d = dp[i]; d.y -= d.s * dt; if (d.y < 0) d.y += 12; m4.makeTranslation(player.x + d.x, d.y, player.z - 1 + d.z); drops.setMatrixAt(i, m4); }
        drops.instanceMatrix.needsUpdate = true;
      }
      if (rain > .1 && !rainSnd) rainSnd = sfx.rainLoop();
      if (rainSnd) { rainSnd.set(rain); if (rain < .03) { rainSnd.stop(); rainSnd = null; } }
    },
  };

  return {
    trip, beach, christ, crowd, get rain() { return rain; },
    update(dt, t) { trip.update(dt); crowd.update(dt); beach.update(dt); christ.update(dt, t); },
  };
}
