// Modelos de Barueri: casa, madeireira, escola de inglês, ponto de ônibus e enfeites. Tudo em código.
import * as THREE from 'three';
import { box, at, mat, sign } from '../util.js';
import { addObstacle } from '../world/map.js';
import { loadModel, scatter } from '../world/models.js';

function gable(g, { x0, x1, cz, hd, wallH, rh, wall, roof, over = .28 }) {
  const sh = new THREE.Shape(); sh.moveTo(-hd, 0); sh.lineTo(hd, 0); sh.lineTo(0, rh); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: x1 - x0, bevelEnabled: false });
  geo.rotateY(Math.PI / 2); geo.translate(x0, wallH, cz);
  const fill = new THREE.Mesh(geo, mat(wall)); fill.castShadow = true; g.add(fill);
  const a = Math.atan2(rh, hd), slope = Math.hypot(hd, rh) + over;
  for (const s of [1, -1]) {
    const slab = box(x1 - x0 + over * 2, .14, slope, roof, .06);
    slab.rotation.x = s * a;
    slab.position.set((x0 + x1) / 2, wallH + rh - Math.sin(a) * slope / 2 + .06, cz + s * Math.cos(a) * slope / 2);
    g.add(slab);
  }
  at(box(x1 - x0 + over * 2 + .04, .09, .16, new THREE.Color(roof).offsetHSL(0, 0, -.06).getStyle()), (x0 + x1) / 2, wallH + rh + .09, cz, g);
}

function windowAt(g, x, y, z, w, h, facing = 1) {
  at(box(w + .14, h + .14, .07, '#ffffff'), x, y, z, g);
  at(box(w, h, .08, '#a8dcf2', 0, { roughness: .3 }), x, y, z + .005 * facing, g);
  at(box(.04, h, .09, '#ffffff'), x, y, z + .005 * facing, g);
  at(box(w, .04, .09, '#ffffff'), x, y, z + .005 * facing, g);
}

export function buildHome(scene) {
  const g = new THREE.Group(); scene.add(g);
  const wall = '#f6d9a9', x0 = 44.35, x1 = 48.65, zf = 69.0, zb = 66.4, wallH = 1.45;
  at(box(x1 - x0, wallH + .2, zf - zb, wall, .12), (x0 + x1) / 2, wallH / 2 - .1, (zf + zb) / 2, g);
  at(box(x1 - x0 + .08, .22, zf - zb + .08, '#d98f6a'), (x0 + x1) / 2, .11, (zf + zb) / 2, g); // rodapé
  gable(g, { x0, x1, cz: (zf + zb) / 2, hd: (zf - zb) / 2, wallH, rh: .95, wall, roof: '#cf5b3c' });
  // porta
  at(box(.66, 1.06, .06, '#ffffff'), 45.6, .53, zf + .01, g);
  at(box(.54, .98, .08, '#3f8f8a', .02), 45.6, .5, zf + .02, g);
  at(box(.05, .05, .05, '#f4c64a'), 45.78, .5, zf + .08, g);
  at(box(.9, .07, .36, '#cfc5b0'), 45.6, .035, zf + .2, g);
  // janelas e floreira
  windowAt(g, 47.45, .86, zf + .01, .95, .6);
  windowAt(g, 44.78, .9, zf + .01, .4, .5);
  at(box(1.1, .13, .16, '#8a5a36'), 47.45, .47, zf + .1, g);
  ['#ff7f9d', '#ffd95a', '#ff7f9d', '#ffffff', '#ffd95a'].forEach((c, i) => at(box(.11, .11, .11, c, .03), 47.05 + i * .2, .59, zf + .1, g));
  // cerquinha branca com vão na frente da porta
  for (let x = 44.15; x <= 48.9; x += .22) {
    if (x > 45.15 && x < 46.05) continue;
    at(box(.07, .34, .05, '#ffffff'), x, .17, 69.92, g);
  }
  at(box(1.02, .05, .04, '#ffffff'), 44.63, .22, 69.92, g); at(box(2.86, .05, .04, '#ffffff'), 47.48, .22, 69.92, g);
  // jardinzinho
  [[46.6, 69.45, '#ff7f9d'], [46.9, 69.6, '#ffd95a'], [48.4, 69.5, '#c9a2ff'], [44.5, 69.55, '#ffffff'], [48.1, 69.65, '#ff7f9d']].forEach(([x, z, c]) => {
    at(box(.03, .16, .03, '#4f9a4a'), x, .08, z, g); at(box(.11, .09, .11, c, .03), x, .2, z, g);
  });
  // caixa de correio
  at(box(.05, .5, .05, '#6b4a30'), 49.45, .25, 69.75, g);
  at(box(.2, .16, .3, '#d94f4f', .04), 49.45, .56, 69.75, g);

  return {
    group: g, door: new THREE.Vector3(45.6, 0, 69.75), labelPos: new THREE.Vector3(46.5, 3.0, 67.7),
    update() {},
  };
}

export function buildMill(scene) {
  // WoodPecker: galpão novo (modelo do Blender, public/models/woodpecker.glb) no mesmo lugar, com a mesma serra girando
  // e a mesma placa do site; o resto da mecânica (clique, cavalinho, som) não muda.
  const g = new THREE.Group(); scene.add(g);
  const zf = 69.3, cx = 54;
  // a serra: grupo fixo virado de lado + pivô que gira em rotation.x (como a lâmina antiga)
  const holder = new THREE.Group(); holder.rotation.y = Math.PI / 2; g.add(holder);
  const blade = new THREE.Group(); holder.add(blade);
  loadModel('./models/woodpecker.glb', { scale: .9 }).then(m => {
    m.position.set(cx, 0, 68.25); g.add(m); m.updateMatrixWorld(true);
    const hide = /^(placaPoste|placaFundo|placaTexto|picaPau|bico)/;
    const parts = []; m.traverse(o => { if (o.isMesh && hide.test(o.name)) o.visible = false; if (o.isMesh && /^(serra|dente|eixo)/.test(o.name)) parts.push(o); });
    const c = new THREE.Box3(); parts.forEach(p => c.expandByObject(p)); const ctr = c.getCenter(new THREE.Vector3());
    holder.position.copy(g.worldToLocal(ctr.clone())); holder.updateMatrixWorld(true);
    parts.forEach(p => blade.attach(p));
  });
  // pilha de toras, de tabuas e o carrinho do modelo sao pesados (o bonequinho nao atravessa)
  addObstacle(51.5, 69.6, .95); addObstacle(57, 69.7, .8); addObstacle(56, 70.5, .45);
  const sg = sign('WoodPecker', { w: 2.3, h: .42, bg: '#3b2a1c', fg: '#ffe9b8', border: '#ffe9b8' });
  sg.rotation.x = -.5; at(sg, cx, 1.66, zf + .32, g);
  at(box(2.4, .06, .5, '#3b2a1c'), cx, 1.64, zf + .29, g).rotation.x = -.5 + Math.PI / 2;
  return { group: g, blade, door: new THREE.Vector3(cx, 0, zf), labelPos: new THREE.Vector3(cx, 3.6, 67.4) };
}

export function buildSchool(scene) {
  // Oxford Institute: castelinho preto (public/models/oxford.glb) no FIM DA RUA de Barueri (ponta oeste), com o portão
  // virado para a rua, de frente para quem vem andando. No lugar antigo da escola ficam só árvores e arbustos.
  const g = new THREE.Group(); scene.add(g);
  const cx = 35.9, cz = 73.5;
  loadModel('./models/oxford.glb', { scale: .62 }).then(m => { m.rotation.y = Math.PI / 2; m.position.set(cx, 0, cz); g.add(m); });
  const F = './models/forest/';
  scatter(scene, F + 'Tree_1_A_Color1.gltf', [{ x: 47.4, z: 78.6, s: 1.0, ry: .4 }, { x: 50.8, z: 79.8, s: .9, ry: 1.3 }], { tint: '#a9b8a2' }).catch(() => {});
  scatter(scene, F + 'Tree_2_A_Color1.gltf', [{ x: 49.2, z: 80.2, s: .85, ry: 2.2 }], { tint: '#a9b8a2' }).catch(() => {});
  scatter(scene, F + 'Bush_2_A_Color1.gltf', [{ x: 48.6, z: 77.8, s: .9 }, { x: 51.2, z: 78.0, s: .8, ry: 1 }], { tint: '#c4cfbd' }).catch(() => {});
  return {
    group: g, door: new THREE.Vector3(cx + .5, 0, cz), labelPos: new THREE.Vector3(cx - .3, 5.2, cz),
    update() {},
  };
}

export function buildProps(scene) {
  const g = new THREE.Group(); scene.add(g);
  // os postes de luz agora são modelos do KayKit (src/world/street.js)
  // ponto de ônibus (o ônibus para o Rio ainda vem)
  const bx = 65, bz = 69.75;
  for (const dx of [-.9, .9]) at(box(.07, 1.3, .07, '#4a5261'), bx + dx, .65, bz, g);
  at(box(2.1, .08, .7, '#3b82c4'), bx, 1.33, bz + .15, g);
  at(box(1.9, .9, .04, '#bfe3f5', 0, { transparent: true, opacity: .55, roughness: .2 }), bx, .75, bz - .02, g);
  at(box(1.4, .07, .3, '#8a5a36'), bx, .36, bz + .08, g);
  for (const dx of [-.6, .6]) at(box(.06, .34, .26, '#4a5261'), bx + dx, .17, bz + .08, g);
  at(box(.06, 1.8, .06, '#4a5261'), bx - 1.35, .9, bz, g);
  const bs = sign('BUS', { w: .6, h: .36, bg: '#3b82c4', fg: '#ffffff', font: 'bold 150px Arial, sans-serif' });
  at(box(.66, .42, .05, '#ffffff'), bx - 1.35, 1.72, bz, g); at(bs, bx - 1.35, 1.72, bz + .03, g);
  // banco de praça (fora do caminho do carro para Sorocaba)
  addObstacle(48.0, 75.25, .34); addObstacle(48.8, 75.25, .34);
  at(box(1.2, .07, .34, '#8a5a36'), 48.4, .42, 75.3, g); at(box(1.2, .3, .06, '#8a5a36'), 48.4, .62, 75.14, g);
  for (const dx of [-.5, .5]) at(box(.06, .36, .3, '#4a5261'), 48.4 + dx, .25, 75.3, g);
  return { busPos: new THREE.Vector3(bx, 0, 71.5), busLabel: new THREE.Vector3(bx, 2.3, bz) };
}

// cavalinho de madeira (brinquedo), olhando para +z
export function buildHorse() {
  const g = new THREE.Group(), wood = '#e0ab6e', dark = '#8a5630';
  at(box(.2, .2, .46, wood, .05), 0, .36, 0, g);
  for (const [x, z] of [[-.07, .17], [.07, .17], [-.07, -.17], [.07, -.17]]) at(box(.06, .28, .06, wood, .015), x, .14, z, g);
  const neck = at(box(.14, .28, .14, wood, .04), 0, .54, .2, g); neck.rotation.x = .45;
  at(box(.15, .15, .28, wood, .04), 0, .68, .33, g);
  for (const sx of [-1, 1]) { at(box(.04, .08, .04, dark), sx * .05, .79, .25, g); at(box(.03, .04, .03, '#2b2019'), sx * .078, .7, .36, g); }
  at(box(.05, .3, .1, dark, .02), 0, .6, .12, g).rotation.x = .45;
  at(box(.05, .22, .05, dark, .02), 0, .34, -.26, g).rotation.x = -.5;
  at(box(.22, .05, .2, '#d94f4f', .02), 0, .475, -.02, g);
  for (const sx of [-1, 1]) at(box(.04, .05, .56, '#d94f4f', .02), sx * .07, .025, 0, g); // base de balanço
  g.scale.setScalar(1.5);
  return g;
}

// SUV da irmã (olhando para +z)
export function buildSUV() {
  const g = new THREE.Group(), paint = '#f4f3ee', glass = '#27303c';
  at(box(1.02, .44, 2.05, paint, .2), 0, .46, 0, g);
  at(box(.96, .4, 1.3, paint, .18), 0, .82, -.2, g);
  at(box(.98, .22, 1.0, glass, .08), 0, .85, -.2, g);            // janelas laterais
  at(box(.76, .22, 1.32, glass, .08), 0, .85, -.2, g);             // para-brisa e vidro de trás
  at(box(1.06, .14, 2.1, '#4a5261', .07), 0, .3, 0, g);           // para-choques e saia
  at(box(.7, .04, .9, '#4a5261'), 0, 1.02, -.2, g);               // bagageiro
  for (const sx of [-1, 1]) {
    at(box(.2, .1, .04, '#ffe9a8', .02, { emissive: '#ffd36b', emissiveIntensity: .6 }), sx * .34, .5, 1.03, g);
    at(box(.2, .1, .04, '#d94f4f', .02), sx * .34, .5, -1.03, g);
  }
  const wheels = [];
  for (const [x, z] of [[-.5, .64], [.5, .64], [-.5, -.64], [.5, -.64]]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(.21, .21, .16, 18), mat('#22252c')); w.rotation.z = Math.PI / 2; w.castShadow = true;
    at(w, x, .21, z, g); wheels.push(w);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .17, 12), mat('#c9d1d8')); hub.rotation.z = Math.PI / 2; at(hub, x, .21, z, g); wheels.push(hub);
  }
  g.userData.wheels = wheels;
  return g;
}

export function buildHeart() {
  const s = new THREE.Shape();
  s.moveTo(0, .3); s.bezierCurveTo(0, .33, -.05, .45, -.25, .45); s.bezierCurveTo(-.55, .45, -.55, .1, -.55, .1);
  s.bezierCurveTo(-.55, -.1, -.35, -.32, 0, -.5); s.bezierCurveTo(.35, -.32, .55, -.1, .55, .1);
  s.bezierCurveTo(.55, .1, .55, .45, .25, .45); s.bezierCurveTo(.1, .45, 0, .33, 0, .3);
  const geo = new THREE.ExtrudeGeometry(s, { depth: .22, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 3, curveSegments: 14 });
  geo.center();
  return new THREE.Mesh(geo, mat('#ff4d6d', { roughness: .5, emissive: '#ff2d55', emissiveIntensity: .35 }));
}
