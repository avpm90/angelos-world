// Sorocaba: onde o Angelo mora hoje. Só se chega de carro (sedan preto) saindo de casa, em Barueri.
// O prédio fica na rua de Sorocaba; clicando nele, o bonequinho entra no apartamento, que é a planta da casa
// montada numa ilhinha separada (sem teto, como maquete): cama, sofá com TV e os jogos do Nono com a Tata.
import * as THREE from 'three';
import { box, at, mat, sign, angleLerp, clamp } from '../util.js';
import { walkable } from '../world/map.js';
import { sfx } from '../audio/audio.js';
import { addBlocker } from '../world/map.js';
import { GAMES } from './games.js';
import { setupNono } from './nono.js';

const cyl = (rt, rb, h, color, seg = 12, o) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(color, o)); m.castShadow = true; m.receiveShadow = true; return m; };
const dist = (a, x, z) => Math.hypot(a.x - x, a.z - z);

/* ---------------- sedan preto ---------------- */
function buildSedan() {
  const g = new THREE.Group(), paint = '#1b1d22', glass = '#3a4656';
  at(box(1.0, .36, 2.2, paint, .18, { roughness: .35, metalness: .3 }), 0, .42, 0, g);
  at(box(.92, .34, 1.15, paint, .2, { roughness: .35, metalness: .3 }), 0, .76, -.1, g);
  at(box(.94, .2, .95, glass, .08, { roughness: .2 }), 0, .78, -.1, g);
  at(box(.7, .2, 1.17, glass, .08, { roughness: .2 }), 0, .78, -.1, g);
  at(box(1.04, .12, 2.24, '#2b2e35', .06), 0, .27, 0, g);
  for (const sx of [-1, 1]) { at(box(.2, .08, .04, '#fff3c4', .02, { emissive: '#ffd36b', emissiveIntensity: .6 }), sx * .33, .48, 1.11, g); at(box(.22, .08, .04, '#d94f4f', .02), sx * .33, .48, -1.11, g); }
  const wheels = [];
  for (const [x, z] of [[-.5, .7], [.5, .7], [-.5, -.7], [.5, -.7]]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .15, 18), mat('#15161a')); w.rotation.z = Math.PI / 2; w.castShadow = true; at(w, x, .2, z, g); wheels.push(w);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .16, 12), mat('#b9c2cc')); hub.rotation.z = Math.PI / 2; at(hub, x, .2, z, g); wheels.push(hub);
  }
  g.userData.wheels = wheels; return g;
}

/* ---------------- prédio (por fora) ---------------- */
function buildTower() {
  const g = new THREE.Group(), W = '#eef0f2', G = '#9fb6c8', D = '#2b2f38';
  at(box(8.2, 1.3, 5.2, '#d9dce0', .04), 0, .65, 0, g);                                  // térreo
  for (let f = 0; f < 4; f++) {
    const y = 1.3 + f * 1.25;
    at(box(8.0, 1.25, 5.0, W, .03), 0, y + .62, 0, g);
    for (let i = 0; i < 5; i++) { at(box(1.1, .7, .05, G, .03, { roughness: .25 }), -3.2 + i * 1.6, y + .65, 2.51, g); }
    at(box(8.1, .08, .9, '#c9ced4', .02), 0, y + .04, 2.85, g);                          // varandas
    at(box(8.1, .45, .04, '#b8d2e2', .01, { roughness: .2 }), 0, y + .3, 3.28, g);
  }
  at(box(8.4, .2, 5.4, '#c9ced4', .03), 0, 6.4, 0, g);
  at(box(1.6, 1.0, .08, D, .05), 0, .5, 2.62, g);                                          // portaria
  at(box(2.4, .1, 1.0, '#3b4150', .03), 0, 1.15, 3.05, g);                                 // marquise
  const sg = sign('SOROCABA', { w: 2.0, h: .34, bg: '#2b2f38', fg: '#f4efe4' }); at(sg, 0, 1.38, 3.12, g);
  for (const x of [-2.8, 2.8]) at(cyl(.35, .4, .6, '#8a6a4a', 10), x, .3, 3.0, g);         // vasos
  return g;
}

/* ---------------- apartamento (planta) ---------------- */
// converte um ponto da planta (px da imagem que o Angelo mandou) para o mundo
const K = 13 / 775, X = px => 5 + (px - 140) * K, Z = py => 88 + (py - 215) * K;
function buildApartment() {
  const g = new THREE.Group();
  const floor = (x0, y0, x1, y1, c) => at(box(X(x1) - X(x0), .03, Z(y1) - Z(y0), c, .01), (X(x0) + X(x1)) / 2, .085, (Z(y0) + Z(y1)) / 2, g).castShadow = false;
  const WOOD = '#caa47c', TILE = '#e7ecef', HALL = '#e9e2d6';
  floor(305, 220, 605, 440, WOOD); floor(605, 220, 757, 553, '#f2c9d6');   // quarto 2 rosinha floor(537, 553, 757, 735, WOOD);         // quartos
  floor(140, 418, 305, 597, TILE); floor(305, 440, 450, 673, TILE); floor(140, 597, 303, 975, TILE);       // lavanderia, banheiros, cozinha
  floor(450, 440, 537, 673, HALL); floor(303, 673, 760, 975, WOOD); floor(537, 735, 760, 760, WOOD);       // corredor e sala
  floor(760, 738, 915, 975, '#d8ccb4');                                                                     // varanda
  // paredes baixas (como a planta), com o topo escuro; cada parede também é "dura" (segs)
  const segs = [];
  const wall = (x0, y0, x1, y1, h = .5) => {
    const a = new THREE.Vector3(X(x0), 0, Z(y0)), b = new THREE.Vector3(X(x1), 0, Z(y1)), len = a.distanceTo(b); segs.push([a.x, a.z, b.x, b.z]);
    const w = box(len + .1, h, .1, '#f4f1ea', .01); w.position.set((a.x + b.x) / 2, h / 2 + .08, (a.z + b.z) / 2); w.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x); g.add(w);
    const cap = box(len + .1, .03, .11, '#2b2f38'); cap.position.set(w.position.x, h + .095, w.position.z); cap.rotation.y = w.rotation.y; g.add(cap);
  };
  [[305, 220, 757, 220], [757, 220, 757, 738], [757, 738, 915, 738], [915, 738, 915, 975], [218, 975, 915, 975], [140, 975, 155, 975], [140, 418, 140, 975], [140, 418, 305, 418], [305, 418, 305, 220],
    [605, 220, 605, 440], [305, 440, 455, 440], [530, 440, 605, 440], [537, 520, 537, 553], [537, 553, 757, 553], [537, 553, 537, 568], [537, 630, 537, 735], [537, 735, 757, 735],
    [447, 500, 447, 553], [305, 553, 450, 553], [450, 553, 450, 605], [305, 673, 450, 673], [305, 418, 305, 597], [140, 597, 240, 597],
  ].forEach(s => wall(...s));
  [[760, 738, 760, 790], [760, 930, 760, 975]].forEach(s => wall(...s, .35));                                // vidro da varanda (porta aberta no meio)
  // janelas nas paredes de fora
  const win = (x0, y0, x1, y1) => { const a = new THREE.Vector3(X(x0), 0, Z(y0)), b = new THREE.Vector3(X(x1), 0, Z(y1)), len = a.distanceTo(b); const w = box(len, .06, .14, '#8fc3e6', .01, { emissive: '#8fc3e6', emissiveIntensity: .25 }); w.position.set((a.x + b.x) / 2, .6, (a.z + b.z) / 2); w.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x); g.add(w); };
  [[390, 220, 518, 220], [632, 220, 735, 220], [173, 418, 268, 418], [757, 590, 757, 692], [915, 755, 915, 960], [775, 975, 903, 975]].forEach(s => win(...s));
  // porta de entrada
  const door = new THREE.Group(); at(box(X(218) - X(155), .9, .08, '#7a5233', .03), 0, .53, 0, door); at(box(.06, .06, .06, '#e0b13a'), .3, .55, .05, door);
  at(door, (X(155) + X(218)) / 2, 0, Z(975), g);

  /* móveis */
  const F = (o, x, y, z) => at(o, x, y, z, g);
  // quarto 1: cama de casal com a cabeceira na parede de cima
  const bed = new THREE.Group();
  at(box(2.0, .25, 2.3, '#8a6a4a', .06), 0, .2, 0, bed); at(box(1.9, .2, 2.2, '#f4f1ea', .08), 0, .42, 0, bed);
  at(box(1.95, .1, 1.3, '#6c8fb3', .04), 0, .55, .45, bed);                                   // edredom
  for (const sx of [-.45, .45]) at(box(.7, .12, .4, '#ffffff', .05), sx, .57, -.82, bed);
  at(box(2.1, .8, .12, '#6b4a30', .04), 0, .45, -1.17, bed);
  F(bed, 10.3, .08, 89.4);
  for (const x of [8.85, 11.75]) { F(box(.5, .45, .45, '#8a6a4a', .05), x, .3, 88.55); F(cyl(.1, .14, .25, '#e8d9a8', 10), x, .65, 88.55); }
  // quarto 2: cama de solteiro e guarda-roupa
  F(box(1.0, .4, 2.0, '#e8b4c4', .06), 14.65, .28, 89.5); F(box(.9, .1, 1.2, '#f28dbb', .04), 14.65, .52, 89.9); F(box(.6, .1, .32, '#ffffff', .05), 14.65, .53, 88.75);
  F(box(1.3, .02, .9, '#f7a8c4', .01), 14.0, .1, 91.2).castShadow = false;   // tapetinho rosa
  F(box(1.6, 1.4, .55, '#8a6a4a', .03), 13.4, .78, 88.45);
  // quarto 3: escritório com computador
  const desk = new THREE.Group(); F(desk, 0, 0, 0);
  at(box(2.2, .08, .7, '#6b4a30', .02), 13.6, .78, 94.1, desk); for (const x of [12.6, 14.6]) F(box(.06, .7, .6, '#3b3f48'), x, .43, 94.1);
  F(box(.95, .55, .05, '#1d1f24', .02), 13.6, 1.12, 93.9); F(box(.85, .45, .06, '#4b7fb8', .02, { emissive: '#4b7fb8', emissiveIntensity: .4 }), 13.6, 1.12, 93.93);
  F(box(.55, .5, .55, '#2b2f38', .08), 13.6, .35, 94.9);
  // banheiros
  for (const [x, z] of [[8.3, 93.15], [8.3, 95.15]]) { F(box(.45, .35, .55, '#ffffff', .1), x, .26, z); F(box(.4, .35, .15, '#ffffff', .05), x, .45, z + .3); }
  F(box(.6, .5, .4, '#ffffff', .06), 9.55, .33, 93.4); F(box(.6, .5, .4, '#ffffff', .06), 9.55, .33, 94.05);
  F(box(.9, .05, .9, '#bcd8e8', .02, { transparent: true, opacity: .6 }), 9.55, .1, 95.15);
  // lavanderia: máquina de lavar e tanque
  F(box(.65, .75, .65, '#f2f3f5', .08), 5.55, .45, 92.0); F(cyl(.22, .22, .04, '#3a4656', 16), 5.55, .55, 92.34).rotation.x = Math.PI / 2;
  F(box(.65, .6, .55, '#e3e6ea', .06), 6.6, .38, 91.75);
  // cozinha: geladeira, pia e cooktop na parede da esquerda; bancada no meio
  F(box(.65, 1.6, .7, '#d9dde2', .08), 5.45, .88, 95.6);
  F(box(.65, .75, 2.6, '#f0ece4', .04), 5.45, .45, 97.45); F(box(.7, .06, 2.65, '#3b3f48', .02), 5.45, .85, 97.45);
  F(box(.4, .05, .5, '#9aa3ad', .02), 5.45, .89, 97.0); for (const z of [98.15, 98.55]) F(cyl(.1, .1, .02, '#1d1f24', 14), 5.45, .89, z);
  F(box(.85, .8, 2.1, '#d9cdb8', .04), 7.58, .48, 97.55); F(box(.95, .06, 2.2, '#f4f1ea', .02), 7.58, .9, 97.55);
  for (const z of [96.9, 97.6, 98.3]) F(cyl(.18, .16, .65, '#2b2f38', 10), 8.3, .4, z);
  // sala: mesa de jantar
  const table = new THREE.Group(); F(table, 0, 0, 0);
  at(box(1.4, .06, .9, '#8a6a4a', .02), 10.3, .72, 98.4, table); for (const [x, z] of [[9.8, 97.7], [10.8, 97.7], [9.8, 99.1], [10.8, 99.1]]) F(box(.4, .45, .4, '#6b4a30', .05), x, .3, z);
  F(cyl(.04, .04, .7, '#4a4f58', 6), 10.3, .43, 98.4);
  // painel da TV e a TV (tela com textura)
  F(box(3.0, 1.5, .1, '#5a4636', .02), 13.6, .9, Z(745) + .08);
  F(box(2.2, .3, .5, '#3b2f28', .04), 13.6, .25, Z(745) + .32);
  const tvCanvas = document.createElement('canvas'); tvCanvas.width = 512; tvCanvas.height = 288;
  const tvTex = new THREE.CanvasTexture(tvCanvas); tvTex.colorSpace = THREE.SRGBColorSpace;
  F(box(2.1, 1.2, .06, '#111216', .03), 13.6, 1.05, Z(745) + .16);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.98, 1.1), new THREE.MeshBasicMaterial({ map: tvTex, toneMapped: false })); F(screen, 13.6, 1.05, Z(745) + .2);
  // sofá virado para a TV (de costas para a câmera)
  const sofa = new THREE.Group();
  at(box(2.5, .38, .95, '#7d8b99', .1), 0, .27, 0, sofa); at(box(2.5, .55, .25, '#6f7d8b', .08), 0, .55, .42, sofa);
  for (const sx of [-1.2, 1.2]) at(box(.2, .5, .95, '#6f7d8b', .06), sx, .38, 0, sofa);
  for (const sx of [-.55, .55]) at(box(1.0, .12, .8, '#8d9aa8', .06), sx, .5, -.05, sofa);
  F(sofa, 13.6, .08, 99.75);
  F(box(2.6, .02, 1.6, '#c9a46a', .01), 13.6, .1, 98.6).castShadow = false;                    // tapete
  F(box(1.0, .35, .5, '#6b4a30', .05), 13.6, .26, 98.25);                                      // mesinha de centro
  // varanda: churrasqueira e mesinha
  F(box(.55, 1.0, 1.9, '#b5543a', .04), X(890), .58, Z(815)); F(box(.5, .08, 1.5, '#2b2f38'), X(890), 1.1, Z(815));
  F(cyl(.45, .45, .05, '#8a6a4a', 16), 16.4, .72, 99.7); F(cyl(.05, .05, .65, '#4a4f58', 6), 16.4, .4, 99.7);
  for (const p of [[11.3, 100.3], [15.0, 97.2]]) { F(cyl(.22, .18, .4, '#c9715a', 10), p[0], .28, p[1]); F(new THREE.Mesh(new THREE.SphereGeometry(.32, 10, 8), mat('#3f8a45')), p[0], .75, p[1]); }   // plantas
  // escuridão em volta (só aparece com o bonequinho lá dentro)
  const voidG = new THREE.Group(), vm = new THREE.MeshBasicMaterial({ color: '#15171d' });
  const x0 = 5.0, x1 = 18.0, z0 = 88.0, z1 = 100.8, R = 60;
  for (const [cx, cz, w, d] of [[(x0 + x1) / 2, z0 - R / 2, x1 - x0 + 2 * R, R], [(x0 + x1) / 2, z1 + R / 2, x1 - x0 + 2 * R, R], [x0 - R / 2, (z0 + z1) / 2, R, z1 - z0], [x1 + R / 2, (z0 + z1) / 2, R, z1 - z0]]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, .02, d), vm); m.position.set(cx, .06, cz); voidG.add(m);
  }
  // os cantos fora da planta (em cima da lavanderia e da varanda) também ficam escuros
  for (const [a, b, c, d] of [[140, 215, 305, 418], [757, 215, 915, 738]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(X(c) - X(a), .02, Z(d) - Z(b)), vm); m.position.set((X(a) + X(c)) / 2, .06, (Z(b) + Z(d)) / 2); voidG.add(m); }
  voidG.visible = false;
  // móveis "pesados": retângulos [x0, z0, x1, z1] e círculos [x, z, r]
  const T = Z(745);
  const rects = [[9.25, 88.2, 11.35, 90.6], [8.55, 88.3, 9.15, 88.8], [11.45, 88.3, 12.05, 88.8], [14.1, 88.45, 15.2, 90.55], [12.55, 88.15, 14.25, 88.75],
    [12.45, 93.7, 14.75, 94.5], [8.05, 92.85, 8.55, 93.6], [8.05, 94.85, 8.55, 95.6], [9.2, 93.2, 9.9, 93.6], [9.2, 93.85, 9.9, 94.25],
    [5.15, 91.65, 5.9, 92.35], [6.25, 91.45, 6.95, 92.05], [5.1, 95.2, 5.8, 98.8], [7.1, 96.45, 8.05, 98.65], [9.55, 97.9, 11.05, 98.9],
    [12.5, T + .05, 14.7, T + .55], [13.05, 98.0, 14.15, 98.5], [12.3, 99.25, 14.9, 100.25], [X(890) - .3, Z(815) - .97, X(890) + .3, Z(815) + .97]];
  const circles = [[16.4, 99.7, .45], [11.3, 100.3, .25], [15.0, 97.2, .25]];
  return { g, bed, sofa, table, desk, door, screen, tvCanvas, tvTex, voidG, segs, rects, circles };
}

export function setupSorocaba({ scene, ui, player, girl }) {
  const tower = buildTower(); tower.position.set(60.5, 0, 99); scene.add(tower);
  const apt = buildApartment(); scene.add(apt.g); scene.add(apt.voidG);
  ui.label('Sorocaba · home', new THREE.Vector3(60.5, 7.4, 99), { range: 14 });
  const TOWER_DOOR = { x: 60.5, z: 102.6 }, IN_DOOR = { x: (X(155) + X(218)) / 2, z: 100.2 };
  const inside = () => player.x < 25 && player.z > 82;
  /* ---------- paredes e móveis duros + caminho fino lá dentro ---------- */
  const AX0 = 5, AZ0 = 88, AX1 = 18, AZ1 = 101;
  const segD = (x, z, [ax, az, bx, bz]) => { const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz; let k = L ? ((x - ax) * dx + (z - az) * dz) / L : 0; k = Math.max(0, Math.min(1, k)); return Math.hypot(x - ax - dx * k, z - az - dz * k); };
  const blocked = (x, z, r, slack = 0) => {
    if (x < AX0 - 1 || x > AX1 + 1 || z < AZ0 - 1 || z > AZ1 + 1) return false;
    for (const sg of apt.segs) if (segD(x, z, sg) < r + .06 + slack) return true;
    const q = r + slack; for (const [x0, z0, x1, z1] of apt.rects) if (x > x0 - q && x < x1 + q && z > z0 - q && z < z1 + q) return true;
    for (const [cx, cz, cr] of apt.circles) if (Math.hypot(x - cx, z - cz) < cr + q) return true;
    return false;
  };
  addBlocker(blocked);
  const CELL = .2, GW = Math.ceil((AX1 - AX0) / CELL), GH = Math.ceil((AZ1 - AZ0) / CELL);
  const freeCell = new Uint8Array(GW * GH);
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const x = AX0 + (i + .5) * CELL, z = AZ0 + (j + .5) * CELL; freeCell[j * GW + i] = walkable(x, z) && !blocked(x, z, .22, .07) ? 1 : 0; /* folga extra nos móveis: o caminho não raspa nas quinas */ }
  const cellOf = (x, z) => [Math.max(0, Math.min(GW - 1, Math.floor((x - AX0) / CELL))), Math.max(0, Math.min(GH - 1, Math.floor((z - AZ0) / CELL)))];
  const nearestFree = (i, j) => { for (let r = 0; r < 12; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue; const a = i + di, b = j + dj; if (a >= 0 && b >= 0 && a < GW && b < GH && freeCell[b * GW + a]) return [a, b]; } return null; };
  function aptPath(sx, sz, tx, tz) {
    const s0 = nearestFree(...cellOf(sx, sz)), g0 = nearestFree(...cellOf(tx, tz)); if (!s0 || !g0) return null;
    const N = GW * GH, cost = new Float32Array(N).fill(Infinity), from = new Int32Array(N).fill(-1), open = [];
    const id = (i, j) => j * GW + i, goal = id(...g0), h = (i, j) => Math.hypot(i - g0[0], j - g0[1]);
    cost[id(...s0)] = 0; open.push([h(...s0), id(...s0)]);
    while (open.length) {
      let bi = 0; for (let k = 1; k < open.length; k++) if (open[k][0] < open[bi][0]) bi = k;
      const [, n] = open.splice(bi, 1)[0]; if (n === goal) break;
      const i = n % GW, j = (n - i) / GW;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue; const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= GW || b >= GH || !freeCell[id(a, b)]) continue;
        if (di && dj && (!freeCell[id(i + di, j)] || !freeCell[id(i, j + dj)])) continue;
        const c = cost[n] + (di && dj ? 1.414 : 1); if (c < cost[id(a, b)]) { cost[id(a, b)] = c; from[id(a, b)] = n; open.push([c + h(a, b), id(a, b)]); }
      }
    }
    if (from[goal] < 0 && goal !== id(...s0)) return null;
    const pts = []; for (let n = goal; n !== -1 && n !== id(...s0); n = from[n]) { const i = n % GW; pts.push({ x: AX0 + (i + .5) * CELL, z: AZ0 + ((n - i) / GW + .5) * CELL }); }
    pts.reverse();
    // tira pontos do meio de trechos retos (anda mais liso)
    const out = []; for (let k = 0; k < pts.length; k++) { const a = out[out.length - 1], b = pts[k], c = pts[k + 1]; if (a && c && Math.abs((b.x - a.x) * (c.z - b.z) - (b.z - a.z) * (c.x - b.x)) < 1e-6) continue; out.push(b); }
    return out.length ? out : null;
  }
  ui.label('Exit · back to the street', new THREE.Vector3(IN_DOOR.x, 1.4, 100.75), { range: 9 });
  const nono = setupNono({ scene, ui, player, girl, inside, findPath: aptPath });

  /* ---------- tela escura para entrar e sair ---------- */
  const fade = document.createElement('div'); fade.id = 'fade'; document.body.append(fade);
  let busy = false;
  const go = (x, z, heading) => {
    if (busy) return; busy = true; player.lock(1.2); player.path = null; fade.classList.add('on'); sfx.pop();
    setTimeout(() => { player.x = x; player.z = z; player.heading = heading; player.lying = null; if (girl.state === 'with') { girl.npc.x = x + .5; girl.npc.z = z; } }, 380);
    setTimeout(() => { fade.classList.remove('on'); busy = false; }, 760);
  };

  /* ---------- sedan Barueri ⇄ Sorocaba ---------- */
  const car = buildSedan(); scene.add(car);
  const PARK = { A: { x: 42.9, z: 71.8, ry: Math.PI / 2, drop: { x: 43.0, z: 70.6 } }, B: { x: 57.8, z: 104.45, ry: Math.PI / 2, drop: { x: 57.8, z: 103.3 } } };
  const toB = [[44.6, 73.55], [52.5, 73.55], [52.5, 104.45], [PARK.B.x, PARK.B.z]], toA = [[52.5, 104.45], [52.5, 73.55], [44.6, 73.55], [PARK.A.x, PARK.A.z]];
  let here = 'A', cs = 'park', path = null, leg = 0, v = 0, want = false, eng = null;
  const parkAt = p => { car.position.set(p.x, 0, p.z); car.rotation.y = p.ry; };
  parkAt(PARK.A);
  // plaquinha em cima do carro dizendo para onde ele leva
  const toSoro = new THREE.Vector3(), toHome = new THREE.Vector3();
  ui.label('Car · to Sorocaba', toSoro, { range: 9 }); ui.label('Car · back to Barueri', toHome, { range: 9 });
  const drive = (tx, tz, max, dt, brake) => {
    const dx = tx - car.position.x, dz = tz - car.position.z, d = Math.hypot(dx, dz);
    v += (Math.min(max, brake ? Math.max(1.5, d * 2.4) : max) - v) * Math.min(1, dt * 2.5);
    const s = Math.min(d, v * dt);
    if (d > 0) { car.position.x += dx / d * s; car.position.z += dz / d * s; car.rotation.y = angleLerp(car.rotation.y, Math.atan2(dx, dz), Math.min(1, dt * 6)); }
    for (const w of car.userData.wheels) w.rotation.x += s / .2;
    return d < .08;
  };

  /* ---------- TV ---------- */
  const tvc = apt.tvCanvas.getContext('2d'); let tvOn = false, tvT = 0, game = null;
  const covers = GAMES.map(gm => { const im = new Image(); im.src = gm.img; return im; });
  const drawTV = t => {
    const c = tvc, W = 512, H = 288;
    if (!tvOn) { c.fillStyle = '#0d0e12'; c.fillRect(0, 0, W, H); apt.tvTex.needsUpdate = true; return; }
    if (game !== null) {
      const gm = GAMES[game], im = covers[game];
      c.fillStyle = '#1b1830'; c.fillRect(0, 0, W, H);
      if (im.complete && im.naturalWidth) c.drawImage(im, 620, 37, 320, 320, 30, 34, 220, 220);
      c.fillStyle = '#ffffff'; c.font = 'bold 30px system-ui, sans-serif'; c.fillText(gm.name, 270, 120, 230);
      c.fillStyle = '#ffd95a'; c.font = 'bold 20px system-ui, sans-serif'; c.fillText(withTata() ? 'Angelo & Tata' : 'Angelo vs Nono', 270, 160);
      c.fillStyle = '#9fe6a0'; c.fillText(Math.sin(t * 4) > 0 ? '▶ playing...' : '', 270, 196);
    } else {
      // canal qualquer: céu, sol e mar balançando
      const sky = c.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#7cc3f0'); sky.addColorStop(1, '#ffd9a0'); c.fillStyle = sky; c.fillRect(0, 0, W, H);
      c.fillStyle = '#ffd95a'; c.beginPath(); c.arc(380, 90 + Math.sin(t) * 6, 38, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#3b82c4'; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 16) c.lineTo(x, 190 + Math.sin(x * .03 + t * 2) * 10); c.lineTo(W, H); c.fill();
      c.fillStyle = '#ffffff'; c.font = 'bold 18px monospace'; c.fillText('TV', 14, 28);
    }
    apt.tvTex.needsUpdate = true;
  };
  drawTV(0);

  /* ---------- lista de jogos (só com a Tata sentada junto) ---------- */
  const panel = document.createElement('div'); panel.id = 'games';
  panel.innerHTML = `<div class="gh"><span>PLAY WITH TATA</span><button id="gClose" title="Close">✕</button></div><p class="gnow"></p><div class="glist">${GAMES.map((gm, i) => [gm, i]).sort((p, q) => !!q[0].play - !!p[0].play).map(([gm, i]) => `<button class="gi" data-i="${i}" title="${gm.text.replace(/"/g, '&quot;')}"><i style="background-image:url('${gm.img}')"></i><span>${gm.name}</span></button>`).join('')}</div>`;
  document.body.append(panel);
  const now = panel.querySelector('.gnow');
  panel.addEventListener('click', e => {
    const p = e.target.closest('.gplay'); if (p) { openGame(p.dataset.g); return; }
    const b = e.target.closest('.gi'); if (!b) return;
    game = +b.dataset.i; sfx.start(); now.innerHTML = `<b>${GAMES[game].name}</b> ${GAMES[game].text}` + (GAMES[game].play ? `<button class="gplay" data-g="${GAMES[game].play}">▶ PLAY NOW · vs Nono</button>` : '');
    panel.querySelectorAll('.gi').forEach(x => x.classList.toggle('on', x === b));
    if (player.lying && player.lying.sofa) player.lying.pose = 'play';
  });
  panel.querySelector('#gClose').onclick = () => panel.classList.remove('on');
  // jogo de verdade: abre a mesa do Nono por cima do mundo (tela cheia); "Back" ou Esc fecha
  let gameFrame = null;
  const closeGame = () => { if (gameFrame) { gameFrame.remove(); gameFrame = null; } };
  function openGame(id) {
    closeGame(); sfx.start();
    gameFrame = document.createElement('iframe'); gameFrame.id = 'nonoGame'; gameFrame.title = 'Game'; gameFrame.src = './nono/play.html?g=' + id;
    document.body.append(gameFrame); gameFrame.focus();
  }
  addEventListener('message', e => { if (e.data && e.data.nonoGame === 'close' && gameFrame && e.source === gameFrame.contentWindow) closeGame(); });

  let want2 = null;   // 'bed' | 'sofa' | 'out' | 'in'
  const withTata = () => girl.state === 'with' && girl.npc.scale === 1;

  return {
    targets: [
      { group: car, get to() { return { x: car.position.x, z: car.position.z - 1.15 }; }, onClick: () => { if (cs === 'park') want = true; } },
      { group: tower, to: TOWER_DOOR, onClick: () => { want2 = 'in'; } },
      { group: apt.door, to: IN_DOOR, onClick: () => { want2 = 'out'; } },
      { group: apt.bed, to: { x: 10.3, z: 91.15 }, onClick: () => { want2 = 'bed'; } },
      nono.target,
      { group: apt.table, to: { x: 10.8, z: 99.6 }, onClick: () => { want2 = 'table'; } },
      { group: apt.desk, to: { x: 13.6, z: 95.45 }, onClick: () => { want2 = 'pc'; } },
      { group: apt.sofa, to: { x: 13.6, z: 98.95 }, onClick: () => { want2 = 'sofa'; } },
    ],
    get inside() { return inside(); },
    findPath: aptPath, nono,
    update(dt, t) {
      apt.voidG.visible = inside();
      nono.update(dt, t);
      // entrar / sair do apartamento e deitar / sentar quando chega no lugar
      if (want2 === 'in' && dist(player, TOWER_DOOR.x, TOWER_DOOR.z) < .6) { want2 = null; go(IN_DOOR.x, IN_DOOR.z - .3, Math.PI); }
      if (want2 === 'out' && dist(player, IN_DOOR.x, IN_DOOR.z) < .85) { want2 = null; go(TOWER_DOOR.x, TOWER_DOOR.z + .3, 0); }
      if (want2 === 'bed' && dist(player, 10.3, 91.15) < .6) { want2 = null; sfx.pop(); player.lying = { x: 9.85, z: 89.72, mx: 10.75, mz: 89.82, lift: .52, tilt: -1.25, heading: 0, bed: true, ready: false }; }
      if (want2 === 'sofa' && dist(player, 13.6, 98.95) < .6) {
        want2 = null; sfx.pop(); tvOn = true;
        player.lying = { x: 13.15, z: 99.8, mx: 14.05, mz: 99.8, lift: .12, tilt: 0, heading: Math.PI, pose: 'sit', sofa: true, ready: false };
        // lista completa sempre (os que dá para jogar contra o Nono ficam em cima)
        const tw = withTata(); panel.classList.add('on'); game = null;
        panel.querySelector('.gh span').textContent = tw ? 'PLAY WITH TATA' : 'PLAY VS NONO';
        now.textContent = tw ? 'Pick a game to play together.' : 'Pick a game to play against Nono.';
        panel.querySelectorAll('.gi').forEach(x => { x.classList.remove('on');  });
      }
      if (want2 === 'table' && dist(player, 10.8, 99.6) < .6) { want2 = null; sfx.pop(); player.lying = { x: 10.8, z: 99.15, mx: 9.8, mz: 99.15, lift: .1, tilt: 0, heading: Math.PI, pose: 'sit', ready: false }; }
      if (want2 === 'pc' && dist(player, 13.6, 95.45) < .6) {
        // no computador: ele senta na cadeira e a Tata vai deitar no quarto 2 (o rosinha)
        want2 = null; sfx.pop(); player.lying = { x: 13.6, z: 95.0, lift: .14, tilt: 0, heading: Math.PI, pose: 'sit', ready: false };
        if (withTata()) { const p = aptPath(girl.npc.x, girl.npc.z, 14.65, 90.9); player.lying.tata = { walk: true, path: p || [], x: girl.npc.x, z: girl.npc.z }; }
      }
      // a Tata vai andando pelo corredor até a cama do quarto 2 e deita
      const TW = player.lying && player.lying.tata;
      if (TW && TW.walk) {
        if (!TW.path.length || Math.hypot(girl.npc.x - TW.x, girl.npc.z - TW.z) < .06) {
          const nx = TW.path.shift();
          if (nx) { TW.x = nx.x; TW.z = nx.z; }
          else player.lying.tata = { x: 14.65, z: 89.65, lift: .5, tilt: -1.25, heading: 0, pose: 'none' };
        }
      }
      // ninguém se teletransporta em casa: se a Tata estiver longe de onde devia estar, ela vai andando pelo apartamento
      if (inside() && withTata() && !(TW && TW.walk) && girl.npc.x > AX0 && girl.npc.x < AX1 && girl.npc.z > AZ0 && girl.npc.z < AZ1) {
        const L = player.lying, M = L && L.tata;
        const goal = L ? { x: M ? M.x : (L.mx ?? L.x + 1.15), z: M ? M.z : (L.mz ?? L.z) } : { x: player.x, z: player.z };
        const far = dist(girl.npc, goal.x, goal.z);
        // o destino mudou (ele foi para outro lugar)? refaz o caminho
        if (girl.walk && girl.walkGoal && Math.hypot(girl.walkGoal.x - goal.x, girl.walkGoal.z - goal.z) > .8) girl.walk = null;
        const done = girl.arrived && Math.hypot(girl.arrived.x - goal.x, girl.arrived.z - goal.z) < .3;   /* já chegou perto desse lugar: agora só senta/deita */
        if (!done) girl.arrived = null;
        if (!girl.walk && !done && far > (L ? .7 : 1.6)) { const p = aptPath(girl.npc.x, girl.npc.z, goal.x, goal.z); if (p && p.length) { girl.walkPath = p; girl.walk = { ...p.shift() }; girl.walkGoal = goal; } }
        if (girl.walk && dist(girl.npc, girl.walk.x, girl.walk.z) < .06) { const nx = girl.walkPath.shift(); if (nx) girl.walk = { ...nx }; else { girl.walk = null; girl.arrived = girl.walkGoal; } }
        if (girl.walk && !L && dist(girl.npc, player.x, player.z) < .9) girl.walk = null;   // alcançou o Angelo: volta a dar a mão
      } else if (girl.walk) girl.walk = null;
      // na cama os dois tiram o tênis
      const bare = !!(player.lying && player.lying.bed); player.person.barefoot(bare); if (girl.npc) girl.npc.person.barefoot(bare || !!(player.lying && player.lying.tata));
      const onSofa = player.lying && player.lying.sofa;
      if (!onSofa && tvOn) { tvOn = false; game = null; panel.classList.remove('on'); drawTV(t); }
      if (tvOn && (tvT += dt) > .08) { tvT = 0; drawTV(t); }

      // sedan
      if (cs === 'park') {
        const door = { x: car.position.x, z: car.position.z - 1.15 };
        // o carro tem peso: o bonequinho não atravessa
        const dx = player.x - car.position.x, dz = player.z - car.position.z, ax = Math.abs(dx), az = Math.abs(dz);
        if (!player.riding && ax < 1.25 && az < .62) { const k = .62 - az; player.z += (dz >= 0 ? 1 : -1) * k; }
        if (want && dist(player, door.x, door.z) < .7) {
          want = false; player.riding = true; sfx.pop(); sfx.honk(); cs = 'go'; leg = 0; v = 0; path = here === 'A' ? toB : toA; eng = sfx.engine();
        }
      }
      if (cs === 'go') {
        const last = leg === path.length - 1;
        if (drive(path[leg][0], path[leg][1], 9, dt, last) && ++leg >= path.length) {
          here = here === 'A' ? 'B' : 'A'; const p = here === 'A' ? PARK.A : PARK.B;
          car.rotation.y = p.ry; player.x = p.drop.x; player.z = p.drop.z; player.heading = 0; player.riding = false; player.lock(.5); sfx.pop();
          cs = 'park'; if (eng) { eng.stop(); eng = null; }
        } else if (leg < path.length) { player.x = car.position.x; player.z = car.position.z; }
      }
      toSoro.set(car.position.x, cs === 'park' && here === 'A' ? 1.5 : -100, car.position.z); toHome.set(car.position.x, cs === 'park' && here === 'B' ? 1.5 : -100, car.position.z);
      if (cs === 'park') car.rotation.y = angleLerp(car.rotation.y, (here === 'A' ? PARK.A : PARK.B).ry, Math.min(1, dt * 3));
      if (eng) eng.set(clamp(1 - dist(player, car.position.x, car.position.z) / 24, 0, .8), v * .45 - 2);
    },
  };
}
