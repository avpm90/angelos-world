// Lugares repaginados: Oxford Institute (castelinho preto), Pizza Tomate (um tomate de verdade),
// madeireira WoodPecker (serraria com as madeiras na calçada) e o aeroporto fofinho.
// Peças do KayKit (CC0) quando existem; o resto é feito em código no estilo arredondado.
import * as THREE from 'three';
import { box, at, mat, sign } from '../util.js';
import { addObstacle } from './map.js';
import { loadModel, scatter } from './models.js';

const MED = './models/medieval/', RES = './models/resource/', FOOD = './models/restaurant/';
const cyl = (rt, rb, h, color, seg = 20, o) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(color, o)); m.castShadow = true; m.receiveShadow = true; return m; };
const ball = (r, color, o) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), mat(color, o)); m.castShadow = true; m.receiveShadow = true; return m; };
const one = (scene, url, x, z, ry, s, solid = 0, o = {}) => scatter(scene, url, [{ x, z, ry, s }], { solid, ...o }).catch(() => {});

// prédio fica translúcido quando o bonequinho passa atrás dele (visto pela câmera)
function fader(g, x0, x1, zFront, depth = 2.3) {
  let mats = [], op = 1;
  const collect = () => { mats = []; g.traverse(o => { if (o.isMesh && !o.material.isMeshBasicMaterial) { o.material.transparent = true; mats.push(o.material); } }); };
  collect();
  return { collect, update(dt, player) {
    const hide = player.x > x0 - .6 && player.x < x1 + .6 && player.z > zFront - depth && player.z < zFront + .2;
    op += ((hide ? .3 : 1) - op) * Math.min(1, dt * 8); for (const m of mats) m.opacity = op;
  } };
}
function signPost(g, text, x, y, z, w, h, o) {   // placa em dois postes, legível dos dois lados
  for (const s of [-1, 1]) at(box(.09, y + h / 2, .09, '#3a2a1c', .03), x + s * (w / 2 - .12), (y + h / 2) / 2, z, g);
  at(box(w + .12, h + .12, .07, o.frame || '#2b1d12', .03), x, y, z, g);
  at(sign(text, { w, h, ...o }), x, y, z + .045, g); const b = sign(text, { w, h, ...o }); b.rotation.y = Math.PI; at(b, x, y, z - .045, g);
}

/* ================= Oxford Institute: castelinho preto ================= */
export function buildSchool(scene) {
  const g = new THREE.Group(); scene.add(g);
  const cx = 49, zf = 77.3, BLACK = '#34343c';
  const f = fader(g, 46.3, 51.7, zf, 2.0);
  Promise.all([
    loadModel(`${MED}building_castle_blue.gltf`, { scale: 1.55, tint: BLACK }).then(m => { m.position.set(cx, 0, 79.1); g.add(m); }),
    ...[-2.2, 2.2].map(dx => loadModel(`${MED}building_tower_A_blue.gltf`, { scale: 1.25, tint: BLACK }).then(m => { m.position.set(cx + dx, 0, 79.6); g.add(m); })),
  ]).then(f.collect).catch(() => {});
  // muralha baixa de pedra escura ligando tudo, com ameias
  at(box(5.3, .9, .3, '#2b2b33', .05), cx, .45, 80.6, g);
  for (let i = 0; i < 9; i++) at(box(.32, .26, .34, '#2b2b33', .04), cx - 2.4 + i * .6, 1.02, 80.6, g);
  // bandeirinhas amarelas e a placa (dourado no preto), virada para a câmera
  const flags = [-2.2, 0, 2.2].map((dx, i) => { at(box(.04, .9, .04, '#c9c9c9'), cx + dx, i === 1 ? 6.6 : 3.3, i === 1 ? 79.1 : 79.6, g); return at(box(.46, .28, .02, '#f2b134'), cx + dx + .26, i === 1 ? 6.9 : 3.6, i === 1 ? 79.1 : 79.6, g); });
  signPost(g, 'OXFORD INSTITUTE', cx, 1.55, 81.05, 3.3, .56, { bg: '#17171c', fg: '#f2b134', border: '#f2b134', font: 'bold 46px Georgia, serif', frame: '#17171c' });
  return {
    group: g, door: new THREE.Vector3(cx, 0, zf), labelPos: new THREE.Vector3(cx, 3.1, 79),
    update(dt, t, player) { flags.forEach((fl, i) => { fl.rotation.y = Math.sin(t * 3 + i) * .3; }); f.update(dt, player); },
  };
}

/* ================= Pizza Tomate: um tomate de verdade ================= */
export function buildPizzaria(scene) {
  const g = new THREE.Group(); scene.add(g);
  const cx = 12, cz = 58.1, zf = 56.4, RED = '#e23d2e', R = 2.35;
  const tom = new THREE.Group(); at(tom, cx, 0, cz, g); tom.scale.set(1.12, 1, .8);
  at(ball(R, RED, { roughness: .42 }), 0, R * .78, 0, tom).scale.y = .86;
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + .3, b = at(ball(R * .62, RED, { roughness: .42 }), Math.cos(a) * R * .5, R * .78, Math.sin(a) * R * .5, tom); b.scale.y = 1.12; }   // gomos
  at(box(4.6, .14, 3.4, '#c9c0ad', .06), cx, .05, cz, g);                                                           // calcinha de pedra embaixo
  // folhinhas e cabinho
  const top = new THREE.Group(); at(top, cx, R * 1.62, cz, g);
  for (let i = 0; i < 6; i++) { const l = new THREE.Group(); const leaf = at(box(1.25, .09, .42, '#3f8a45', .04), .7, 0, 0, l); leaf.rotation.z = -.32; l.rotation.y = i / 6 * Math.PI * 2; top.add(l); }
  at(cyl(.1, .15, .55, '#3f6a35', 10), 0, .3, 0, top).rotation.z = .2;
  // porta redonda e janelinhas redondas, na frente (rua, norte) e atrás (o lado que a câmera vê)
  for (const [z, dir] of [[zf + .14, -1], [cz + R * .8 - .12, 1]]) {
    const door = at(cyl(.55, .55, .1, '#7a3b24', 24), cx, .62, z, g); door.rotation.x = Math.PI / 2; door.scale.set(1, 1, 1.25);
    at(cyl(.62, .62, .08, '#fff6e0', 24), cx, .62, z - dir * .03, g).rotation.x = Math.PI / 2;
    at(ball(.05, '#f4c64a'), cx + .3, .6, z + dir * .07, g);
    for (const dx of [-1.45, 1.45]) {
      at(cyl(.4, .4, .08, '#fff6e0', 20), cx + dx, 1.5, z - dir * .2, g).rotation.x = Math.PI / 2;
      at(cyl(.31, .31, .1, '#ffe9a8', 20, { emissive: '#ffd36b', emissiveIntensity: .55 }), cx + dx, 1.5, z - dir * .19, g).rotation.x = Math.PI / 2;
      at(box(.04, .62, .12, '#fff6e0'), cx + dx, 1.5, z - dir * .19, g); at(box(.62, .04, .12, '#fff6e0'), cx + dx, 1.5, z - dir * .19, g);
    }
  }
  signPost(g, 'PIZZA TOMATE', cx, 2.75, cz + R * .8 + .28, 3.0, .56, { bg: '#fff6e0', fg: '#c9302c', border: '#c9302c', font: 'bold 50px Arial, sans-serif', frame: '#8a2a22' });
  at(cyl(.16, .2, .9, '#8a4a3a', 10), cx + 2.2, 3.1, cz - .4, g);                                                     // chaminé do forno
  // mesinhas, forno, caixote de tomates e cardápio na calçada (tudo sólido), deixando livre a saída da motoca
  one(scene, `${FOOD}table_round_A_decorated.gltf`, 13.7, 55.15, 0, .4, .55);
  one(scene, `${FOOD}table_round_A_decorated.gltf`, 15.35, 54.75, 1, .4, .55);
  scatter(scene, `${FOOD}chair_A.gltf`, [{ x: 12.95, z: 55.15, ry: Math.PI / 2, s: .42 }, { x: 14.5, z: 55.3, ry: -Math.PI / 2, s: .42 }, { x: 15.35, z: 55.5, ry: Math.PI, s: .42 }], { solid: .2 }).catch(() => {});
  one(scene, `${FOOD}oven.gltf`, 8.75, 55.25, 0, .55, .62);
  one(scene, `${FOOD}crate_tomatoes.gltf`, 11.75, 55.75, .3, .3, .32);
  one(scene, `${FOOD}menu.gltf`, 11.7, 54.25, .4, .95, .2);

  const f = fader(g, 9.3, 14.7, zf, 2.5);
  return {
    group: g, tomato: tom, labelPos: new THREE.Vector3(cx, 4.6, cz), door: new THREE.Vector3(cx, 0, zf),
    update(dt, t, player) { top.rotation.y = Math.sin(t * .8) * .12; tom.scale.y = 1 + Math.sin(t * 1.6) * .012; f.update(dt, player); },
  };
}

/* ================= WoodPecker: serraria, com as madeiras arrumadas na calçada ================= */
export function buildMill(scene) {
  const g = new THREE.Group(); scene.add(g);
  const cx = 54, blade = new THREE.Object3D(); let saw = null;
  loadModel(`${MED}building_lumbermill_blue.gltf`, { scale: 3.5 }).then(m => { m.position.set(cx, 0, 67.2); g.add(m); m.traverse(o => { if (o.name.includes('saw')) saw = o; }); }).catch(() => {});
  at(box(5.6, .08, 4.4, '#b89868', .04), cx, .03, 67.3, g);                                                          // chão de terra batida
  signPost(g, 'WoodPecker', cx - 2.3, 1.75, 69.8, 1.9, .44, { bg: '#3b2a1c', fg: '#ffe9b8', border: '#ffe9b8', font: 'bold 52px Arial, sans-serif' });
  // cerquinha de madeira no terreno (grama), sem fechar a entrada
  for (const [x0, x1] of [[55.6, 57.9]]) { for (let x = x0; x <= x1; x += .38) at(box(.09, .5, .07, '#a87b48', .02), x, .25, 69.92, g); at(box(x1 - x0 + .2, .07, .05, '#8a5a36'), (x0 + x1) / 2, .36, 69.92, g); at(box(x1 - x0 + .2, .07, .05, '#8a5a36'), (x0 + x1) / 2, .16, 69.92, g); }
  for (let z = 65.6; z <= 69.6; z += .4) at(box(.07, .5, .09, '#a87b48', .02), 57.95, .25, z, g);
  // madeiras e apetrechos na calçada da frente, todos sólidos e fora da passagem
  one(scene, `${RES}Wood_Log_Stack.gltf`, 51.3, 70.5, Math.PI / 2, .56, .52);
  one(scene, `${RES}Wood_Planks_Stack_Large.gltf`, 56.5, 70.5, 0, .5, .5);
  one(scene, `${RES}Wood_Planks_Stack_Medium.gltf`, 57.55, 70.45, Math.PI / 2, .46, .46);
  one(scene, `${RES}Pallet_Wood_Covered_A.gltf`, 50.2, 70.45, .2, .44, .44);
  one(scene, `${MED}wheelbarrow.gltf`, 52.35, 70.4, -.6, 2.6, .34);
  scatter(scene, `${MED}barrel.gltf`, [{ x: 55.55, z: 70.3, s: 2.5 }, { x: 55.5, z: 70.85, s: 2.2 }], { solid: .24 }).catch(() => {});
  one(scene, `${MED}crate_A_big.gltf`, 49.45, 70.35, .4, 2.4, .28);
  scatter(scene, `${RES}Wood_Log_A.gltf`, [{ x: 57.25, z: 69.0, ry: .5, s: .5 }, { x: 57.3, z: 68.1, ry: 1.9, s: .45 }]).catch(() => {});
  return { group: g, blade, door: new THREE.Vector3(cx, 0, 69.3), labelPos: new THREE.Vector3(cx, 3.0, 67.4), update() { if (saw) saw.rotation.z = blade.rotation.x; } };
}

/* ================= Aeroporto fofinho ================= */
export function buildAirport(scene) {
  const g = new THREE.Group(); scene.add(g);
  const x0 = 4.3, x1 = 13.7, zb = 44.4, zf = 48.8, cx = 9, cz = (zb + zf) / 2, H = 1.25, L = x1 - x0, D = zf - zb;
  at(box(L, H + .2, D, '#fff6e6', .2), cx, H / 2 - .1, cz, g);
  // teto curvo (meio cilindro deitado) azul-claro, com uma faixa branca
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(D / 2 + .12, D / 2 + .12, L + .2, 28, 1, false, 0, Math.PI), mat('#7cc4ea', { side: THREE.DoubleSide }));
  roof.rotation.z = Math.PI / 2; roof.scale.set(.62, 1, 1); roof.castShadow = true; at(roof, cx, H, cz, g);
  for (const sx of [-1, 1]) { const cap = at(cyl(D / 2 + .1, D / 2 + .1, .12, '#fff6e6', 28), cx + sx * (L / 2 + .02), H, cz, g); cap.rotation.z = Math.PI / 2; cap.scale.set(.62, 1, 1); }
  const band = new THREE.Mesh(new THREE.CylinderGeometry(D / 2 + .16, D / 2 + .16, .5, 28, 1, true, 0, Math.PI), mat('#ffffff', { side: THREE.DoubleSide })); band.rotation.z = Math.PI / 2; band.scale.set(.62, 1, 1); at(band, cx, H, cz, g);
  // janelões em arco e porta com toldinho listrado
  for (let i = 0; i < 6; i++) { const x = x0 + .95 + i * 1.5; if (i === 2 || i === 3) continue; at(box(.95, .7, .1, '#9fd9f5', .3, { roughness: .25 }), x, .72, zf + .01, g); at(box(1.07, .82, .06, '#ffffff', .32), x, .72, zf - .02, g); }
  at(box(1.5, 1.05, .1, '#3b82c4', .28), cx, .52, zf + .03, g); at(box(.05, .95, .12, '#dfe9f2'), cx, .5, zf + .04, g);
  for (let i = 0; i < 6; i++) { const s = at(box(.34, .06, .7, i % 2 ? '#ffffff' : '#ff7a59', .02), cx - .85 + i * .34, 1.22, zf + .32, g); s.rotation.x = .4; }
  at(box(1.9, .07, .45, '#cfc5b0'), cx, .035, zf + .27, g);
  const sg = sign('AIRPORT', { w: 2.6, h: .5, bg: '#ffffff', fg: '#3b82c4', border: '#3b82c4', font: 'bold 60px Arial, sans-serif' });
  at(sg, cx, 1.62, zf + .09, g); at(box(2.72, .62, .1, '#3b82c4', .08), cx, 1.62, zf + .03, g);
  // torre de controle redondinha
  at(cyl(.44, .56, 2.7, '#fff6e6', 22), 5.2, 1.35, 45.3, g);
  for (const y of [.9, 1.7]) at(cyl(.5, .52, .12, '#ff7a59', 22), 5.2, y, 45.3, g);
  const cab = at(ball(.82, '#27303c', { roughness: .25 }), 5.2, 3.05, 45.3, g); cab.scale.y = .62;
  at(cyl(.86, .86, .12, '#fff6e6', 24), 5.2, 2.72, 45.3, g);
  const cap2 = at(ball(.8, '#7cc4ea'), 5.2, 3.42, 45.3, g); cap2.scale.y = .42;
  at(cyl(.03, .03, .45, '#6b7480', 6), 5.2, 3.95, 45.3, g);
  const beacon = at(ball(.09, '#ff5a4d', { emissive: '#ff2d20', emissiveIntensity: 1 }), 5.2, 4.2, 45.3, g);
  // biruta listrada
  at(cyl(.03, .03, 1.5, '#dcdcdc', 6), 15.5, .75, 44.3, g);
  const sock = new THREE.Group(); at(sock, 15.5, 1.45, 44.3, g);
  for (let i = 0; i < 5; i++) { const s = at(cyl(.17 - i * .025, .145 - i * .025, .17, i % 2 ? '#ffffff' : '#ff7a59', 12), .12 + i * .17, 0, 0, sock); s.rotation.z = Math.PI / 2; s.castShadow = false; }
  // cones e luzinhas na beira da pista
  const lights = [];
  for (let x = 4; x <= 23; x += 1.9) for (const z of [41.08, 42.92]) {
    if ((Math.round(x / 1.9) + (z > 42 ? 1 : 0)) % 2) { const c = new THREE.Mesh(new THREE.ConeGeometry(.11, .3, 10), mat('#ff7a3d')); at(c, x, .15, z, g); at(cyl(.085, .1, .05, '#ffffff', 10), x, .14, z, g); at(box(.26, .03, .26, '#ff7a3d', .01), x, .015, z, g); }
    else lights.push(at(ball(.06, '#ffe9a8', { emissive: '#ffd36b', emissiveIntensity: 1 }), x, .07, z, g));
  }
  // placa do portão de embarque
  at(box(.07, 1.5, .07, '#4a5261'), 18.4, .75, 49.3, g); addObstacle(18.4, 49.3, .12);
  at(box(1.3, .5, .06, '#ffffff', .04), 18.4, 1.45, 49.3, g);
  at(sign('GATE ✈', { w: 1.2, h: .42, bg: '#f2b134', fg: '#1d2433', font: 'bold 120px Arial, sans-serif' }), 18.4, 1.45, 49.34, g);
  g.userData.lights = lights;
  return { group: g, beacon, sock, lights, labelPos: new THREE.Vector3(cx, 3.2, 46.6), gatePos: new THREE.Vector3(17, 0, 50.5), gateLabel: new THREE.Vector3(18.4, 2.1, 49.3) };
}

// aviãozinho gordinho com carinha (nariz para +z)
export function buildPlane() {
  const g = new THREE.Group();
  const body = at(ball(.62, '#ffffff'), 0, .86, 0, g); body.scale.set(.86, .86, 1.75);
  const belly = at(ball(.6, '#ff7a59'), 0, .74, -.05, g); belly.scale.set(.8, .6, 1.6);
  const wing = at(box(3.3, .13, .8, '#ffffff', .065), 0, .82, .12, g); wing.castShadow = true;
  for (const sx of [-1, 1]) at(box(.55, .15, .84, '#ff7a59', .07), sx * 1.45, .82, .12, g);
  at(box(1.3, .1, .48, '#ffffff', .05), 0, 1.02, -.98, g);
  const fin = at(box(.12, .62, .5, '#ff7a59', .06), 0, 1.3, -.98, g); fin.rotation.x = -.25;
  const glass = at(ball(.36, '#27303c', { roughness: .2 }), 0, 1.22, .42, g); glass.scale.set(1, .62, 1.05);
  // carinha: olhos, bochechas e sorriso no nariz
  for (const sx of [-1, 1]) { at(ball(.07, '#1d2433'), sx * .2, .98, .98, g); at(ball(.025, '#ffffff'), sx * .2 + .02, 1.0, 1.04, g); const ch = at(ball(.07, '#ffb3b3'), sx * .32, .84, .9, g); ch.scale.set(1, .6, .5); }
  const smile = new THREE.Mesh(new THREE.TorusGeometry(.1, .018, 6, 12, Math.PI), mat('#1d2433')); smile.rotation.z = Math.PI; smile.rotation.x = -.35; at(smile, 0, .84, 1.03, g);
  at(ball(.13, '#ff7a59'), 0, .72, 1.1, g);
  const prop = new THREE.Group(); at(box(1.0, .11, .03, '#3a3f4a', .02), 0, 0, 0, prop); at(box(.11, 1.0, .03, '#3a3f4a', .02), 0, 0, 0, prop); at(prop, 0, .72, 1.22, g);
  for (const [x, z] of [[-.45, .25], [.45, .25], [0, -.9]]) { at(box(.05, .4, .05, '#6b7480'), x, .32, z, g); const w = at(cyl(.14, .14, .1, '#22252c', 14), x, .14, z, g); w.rotation.z = Math.PI / 2; }
  g.userData.prop = prop;
  return g;
}
