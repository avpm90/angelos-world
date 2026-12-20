// Chão 3D low-poly gerado a partir do grid do mapa.
import * as THREE from 'three';
import { W, H, grid, tile, topOf, isBuilding, places } from './map.js';
import { rng, mat, box } from '../util.js';
import { scatter } from './models.js';

const FOREST = './models/forest/';

const BASE = {
  grass: '#8fc96b', trees: '#74b05a', road: '#858b96', runway: '#5f636c',
  side: '#e6dbc4', sand: '#f3d98f', shallow: '#e9cf92', hill: '#62a257',
};

// altura dos morros: quanto mais para dentro do morro, mais alto (em degraus)
function hillHeights() {
  const d = new Map(), q = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (grid[y][x] === 'hill') {
    const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => tile(x + a, y + b) !== 'hill');
    if (edge) { d.set(y * W + x, 1); q.push([x, y]); }
  }
  while (q.length) {
    const [x, y] = q.shift(), v = d.get(y * W + x);
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + a, ny = y + b, k = ny * W + nx;
      if (tile(nx, ny) === 'hill' && !d.has(k)) { d.set(k, v + 1); q.push([nx, ny]); }
    }
  }
  return d;
}

export function buildTerrain(scene) {
  const r = rng(11);
  const hills = hillHeights();
  const land = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (grid[y][x] !== 'water') land.push([x, y, grid[y][x]]);

  /* ---- tiles ---- */
  const hillTops = [];
  const tiles = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat('#ffffff', { roughness: 1 }), land.length);
  tiles.receiveShadow = true;
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color();
  const earth = [];
  land.forEach(([x, y, t], i) => {
    let top = topOf(t);
    if (t === 'hill') { top = Math.min(hills.get(y * W + x) || 1, 4) * 0.42 + r() * 0.08; hillTops.push([x, y, top]); }
    const bottom = -0.22, h = top - bottom;
    m4.compose(p.set(x + .5, bottom + h / 2, y + .5), q, s.set(1, h, 1));
    tiles.setMatrixAt(i, m4);
    c.set(BASE[t]);
    const patch = Math.sin(x * .35 + 1.3) * Math.cos(y * .29 - .4) * .5 + Math.sin((x + y) * .11) * .5; // manchas largas
    if (t === 'grass' || t === 'trees' || t === 'hill') c.offsetHSL(patch * .012, 0, patch * .028 + (r() - .5) * .03);
    else if (t === 'side') c.offsetHSL(0, 0, ((x + y) % 2 ? .014 : -.014) + (r() - .5) * .01);
    else if (t === 'sand') c.offsetHSL(0, 0, (r() - .5) * .03);
    else c.offsetHSL(0, 0, (r() - .5) * .016);
    tiles.setColorAt(i, c);
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => tile(x + a, y + b) === 'water')) earth.push([x, y]);
  });
  tiles.instanceColor.needsUpdate = true;
  scene.add(tiles);

  /* ---- água rasinha por cima da areia molhada (dá para andar: fica no tornozelo) ---- */
  const shal = land.filter(([, , t]) => t === 'shallow');
  if (shal.length) {
    const sw = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.002, 1.002).rotateX(-Math.PI / 2), mat('#33cfd6', { roughness: .15, transparent: true, opacity: .6 }), shal.length);
    shal.forEach(([x, y], i) => { m4.compose(p.set(x + .5, -0.16, y + .5), q, s.set(1, 1, 1)); sw.setMatrixAt(i, m4); });
    sw.receiveShadow = true; scene.add(sw);
  }

  /* ---- barranco de terra na beira d'água (cara de maquete) ---- */
  const dirt = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat('#b98a5e', { roughness: 1 }), earth.length);
  earth.forEach(([x, y], i) => { m4.compose(p.set(x + .5, -0.82, y + .5), q, s.set(1, 1.2, 1)); dirt.setMatrixAt(i, m4); });
  scene.add(dirt);

  /* ---- faixas no meio das ruas e da pista ---- */
  const dashes = [];
  for (const kind of ['road', 'runway']) {
    const is = (x, y) => tile(x, y) === kind;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (!is(x, y)) continue;
      if (is(x, y + 1) && !is(x, y - 1) && !is(x, y + 2) && x % 2 === 0 && is(x - 1, y) && is(x + 1, y)) dashes.push([x + .5, y + 1, .55, .07]);
      if (is(x + 1, y) && !is(x - 1, y) && !is(x + 2, y) && y % 2 === 0 && is(x, y - 1) && is(x, y + 1)) dashes.push([x + 1, y + .5, .07, .55]);
    }
  }
  const dashMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat('#f4efe0', { roughness: 1 }), dashes.length);
  dashes.forEach(([x, z, sx, sz], i) => { m4.compose(p.set(x, 0.004, z), q, s.set(sx, .012, sz)); dashMesh.setMatrixAt(i, m4); });
  dashMesh.receiveShadow = true;
  scene.add(dashMesh);

  /* ---- árvores ---- */
  const round = [], pine = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (grid[y][x] !== 'trees' || r() > .8) continue;
    (r() < .3 ? pine : round).push({ x: x + .5 + (r() - .5) * .45, z: y + .5 + (r() - .5) * .45, s: .8 + r() * .55, tone: r() });
  }
  const trees = addTrees(scene, round, pine);
  // morros (o do Cristo): pedras e algumas árvores em cima, sem tampar a estátua nem o mirante
  const hr = rng(23), rocks = [[], [], []], hillTrees = [];
  for (const [x, y, top] of hillTops) {
    if (x >= 99 && x <= 104 && y <= 44) continue;
    const k = hr();
    if (k < .2) rocks[Math.floor(hr() * 3)].push({ x: x + .2 + hr() * .6, y: top - .04, z: y + .2 + hr() * .6, ry: hr() * 6.3, s: .7 + hr() * .9 });
    else if (k > .8) hillTrees.push({ x: x + .5 + (hr() - .5) * .4, y: top, z: y + .5 + (hr() - .5) * .4, s: .75 + hr() * .4, tone: hr() });
  }
  ['Rock_1_A', 'Rock_2_A', 'Rock_3_A'].forEach((n, i) => scatter(scene, `${FOREST}${n}_Color1.gltf`, rocks[i]));
  forest(scene, hillTrees);

  /* ---- matinho, flores e arbustos na grama ---- */
  const tufts = [], flowers = [], bushes = [];
  const inBarueri = (x, y) => x >= 37 && x <= 67 && y >= 62 && y <= 82;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (grid[y][x] !== 'grass' || isBuilding(x, y)) continue;
    const near = inBarueri(x, y), k = r();
    if (k < (near ? .5 : .12)) tufts.push([x + r(), y + r(), .7 + r() * .6]);
    if (k > (near ? .78 : .96)) { const n = 1 + Math.floor(r() * 3); for (let i = 0; i < n; i++) flowers.push([x + .15 + r() * .7, y + .15 + r() * .7, Math.floor(r() * 4)]); }
    if (near && k > .5 && k < .56) bushes.push([x + .5, y + .5, .8 + r() * .5]);
  }
  const tuft = new THREE.InstancedMesh(new THREE.ConeGeometry(.07, .2, 6), mat('#6fb14f'), tufts.length);
  tufts.forEach(([x, z, k], i) => { m4.compose(p.set(x, .09 * k, z), q, s.set(k, k, k)); tuft.setMatrixAt(i, m4); });
  scene.add(tuft);
  scatter(scene, `${FOREST}Grass_1_A_Color1.gltf`, tufts.map(([x, z, k]) => ({ x, z, ry: x * 9 + z * 5, s: .42 * k })), { shadow: false, tint: '#c4cfbd' }).then(m => { if (m.length) tuft.visible = false; }).catch(() => {});
  const fl = new THREE.InstancedMesh(new THREE.SphereGeometry(.055, 8, 6), mat('#ffffff'), flowers.length);
  const fc = ['#ffffff', '#ffd95a', '#ff8fb1', '#c9a2ff'];
  flowers.forEach(([x, z, k], i) => { m4.compose(p.set(x, .1, z), q, s.set(1, 1, 1)); fl.setMatrixAt(i, m4); fl.setColorAt(i, c.set(fc[k])); });
  if (fl.instanceColor) fl.instanceColor.needsUpdate = true;
  scene.add(fl);
  const bush = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.28, 2), mat('#4f9a4a'), bushes.length);
  bush.castShadow = true;
  bushes.forEach(([x, z, k], i) => { m4.compose(p.set(x, .16 * k, z), q.setFromEuler(new THREE.Euler(0, x * 7, 0)), s.set(k, k * .8, k)); bush.setMatrixAt(i, m4); });
  q.identity();
  scene.add(bush);
  const bb = [[], [], []]; bushes.forEach(([x, z, k], i) => bb[i % 3].push({ x, z, ry: x * 7, s: k * [.85, .6, .7][i % 3] }));
  Promise.all(['Bush_2_A', 'Bush_3_A', 'Bush_4_A'].map((n, i) => scatter(scene, `${FOREST}${n}_Color1.gltf`, bb[i], { tint: '#c4cfbd' }))).then(() => { bush.visible = false; }).catch(() => {});

  /* ---- mar ---- */
  const seaGeo = new THREE.PlaneGeometry(W + 160, H + 160, 96, 92);
  seaGeo.rotateX(-Math.PI / 2);
  const sea = new THREE.Mesh(seaGeo, mat('#48a9e0', { roughness: .55, flatShading: true }));
  sea.position.set(W / 2, -0.42, H / 2);
  sea.receiveShadow = true;
  scene.add(sea);
  const base = seaGeo.attributes.position.array.slice();

  return {
    update(t) {
      const a = seaGeo.attributes.position.array;
      for (let i = 0; i < a.length; i += 3) a[i + 1] = Math.sin(base[i] * .55 + t * 1.1) * .055 + Math.cos(base[i + 2] * .6 + t * .9) * .055;
      seaGeo.attributes.position.needsUpdate = true;
      trees.update(t);
    },
  };
}

function addTrees(scene, round, pine) {
  // clareira em volta dos prédios (o castelo do Oxford fica no meio da mata, no fim da rua)
  const free = t => !places.some(p => p.kind === 'building' && t.x > p.x - 1.3 && t.x < p.x + p.w + 1.3 && t.z > p.y - 1.3 && t.z < p.y + p.h + 1.3);
  round = round.filter(free); pine = pine.filter(free);
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(), c = new THREE.Color();
  const greens = ['#3f8a45', '#4c9a4d', '#5aa856', '#357a3f'];
  const all = [...round, ...pine];
  const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(.07, .1, .5, 10), mat('#7a5233'), all.length);
  all.forEach((t, i) => { m4.compose(p.set(t.x, .25 * t.s, t.z), q, s.set(t.s, t.s, t.s)); trunk.setMatrixAt(i, m4); });
  trunk.castShadow = true;
  const crown = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.48, 2), mat('#ffffff'), round.length);
  round.forEach((t, i) => {
    m4.compose(p.set(t.x, (.5 + .3) * t.s, t.z), q.setFromEuler(new THREE.Euler(t.tone * 3, t.tone * 9, 0)), s.set(t.s, t.s * (.85 + t.tone * .3), t.s));
    crown.setMatrixAt(i, m4); crown.setColorAt(i, c.set(greens[Math.floor(t.tone * 4)]));
  });
  q.identity();
  const cone = new THREE.InstancedMesh(new THREE.ConeGeometry(.4, 1.05, 14), mat('#ffffff'), pine.length);
  pine.forEach((t, i) => {
    m4.compose(p.set(t.x, (.35 + .52) * t.s, t.z), q, s.set(t.s, t.s, t.s));
    cone.setMatrixAt(i, m4); cone.setColorAt(i, c.set(greens[Math.floor(t.tone * 4)]).offsetHSL(.02, 0, -.04));
  });
  for (const m of [crown, cone]) { m.castShadow = true; m.receiveShadow = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; scene.add(m); }
  scene.add(trunk);
  // quando os modelos do KayKit carregam, eles entram no lugar das árvores feitas em código
  forest(scene, all).then(ok => { if (ok) for (const m of [trunk, crown, cone]) m.visible = false; });
  return { update() {} };
}

// espalha as quatro árvores do KayKit Forest nos pontos dados ({ x, y?, z, s, tone })
async function forest(scene, list) {
  const kinds = [[], [], [], []], H = [.34, .31, .4, .27];   // escala para cada modelo ficar com a altura das árvores antigas
  list.forEach((t, i) => { const k = Math.floor(t.tone * 4) % 4; kinds[k].push({ x: t.x, y: (t.y || 0) + .08 * t.s, z: t.z, ry: t.tone * 40 + i, s: t.s * H[k] }); });
  try { await Promise.all(kinds.map((spots, k) => scatter(scene, `${FOREST}Tree_${k + 1}_A_Color1.gltf`, spots, { tint: '#a9b8a2' }))); return true; } catch { return false; }
}

// prédios fora de Barueri: bloquinhos simples de maquete (ainda sem detalhe)
export function buildPlaceholders(scene, skip) {
  const tint = { carreira: '#e07a3f', rio: '#f2b134', seeds: '#2f9e5b', pessoal: '#8e6bd8', off: '#e45d8f', transporte: '#3b82c4', geral: '#8a93a3' };
  for (const pl of places) {
    if (pl.kind !== 'building' || skip.has(pl.name)) continue;
    const h = .9 + Math.min(pl.w, pl.h) * .22;
    const g = new THREE.Group();
    const body = box(pl.w - .5, h, pl.h - .5, '#f1ede4', .18);
    body.position.y = h / 2;
    const roof = box(pl.w - .25, .2, pl.h - .25, tint[pl.group] || '#8a93a3', .09);
    roof.position.y = h + .08; roof.castShadow = true;
    g.add(body, roof);
    g.position.set(pl.x + pl.w / 2, tile(pl.x, pl.y) === 'hill' ? 1.3 : topOf(tile(pl.x, pl.y)), pl.y + pl.h / 2);
    scene.add(g);
  }
}
