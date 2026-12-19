// Modelos de Barueri: casa, madeireira, escola de inglês, ponto de ônibus e enfeites. Tudo em código.
import * as THREE from 'three';
import { box, at, mat, sign } from '../util.js';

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
  // chaminé
  at(box(.34, .8, .34, '#c9715a'), 47.9, 2.2, 67.2, g);
  at(box(.42, .08, .42, '#8a4a3a'), 47.9, 2.62, 67.2, g);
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

  // fumaça da chaminé
  const puffs = [];
  const pgeo = new THREE.IcosahedronGeometry(.13, 2);
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(pgeo, new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: .8 }));
    g.add(m); puffs.push({ m, t: i / 6 });
  }
  return {
    group: g, door: new THREE.Vector3(45.6, 0, 69.75), labelPos: new THREE.Vector3(46.5, 3.0, 67.7),
    update(dt) {
      for (const p of puffs) {
        p.t = (p.t + dt * .22) % 1;
        p.m.position.set(47.9 + Math.sin(p.t * 5 + p.m.id) * .12 + p.t * .5, 2.7 + p.t * 1.5, 67.2);
        p.m.scale.setScalar(.6 + p.t * 1.3); p.m.material.opacity = .75 * (1 - p.t) ** 1.5;
      }
    },
  };
}

export function buildMill(scene) {
  const g = new THREE.Group(); scene.add(g);
  const wood = '#b9824c', dark = '#8a5a32', x0 = 51.3, x1 = 56.7, zf = 69.3, zb = 65.4, wallH = 1.7, cx = 54;
  const th = .14, dw = 1.5, dh = 1.2;
  at(box(x1 - x0, wallH, th, wood), cx, wallH / 2, zb + th / 2, g);                         // fundo
  for (const x of [x0 + th / 2, x1 - th / 2]) at(box(th, wallH, zf - zb, wood), x, wallH / 2, (zf + zb) / 2, g); // laterais
  const side = (x1 - x0 - dw) / 2;
  for (const s of [-1, 1]) at(box(side, wallH, th, wood), cx + s * (dw / 2 + side / 2), wallH / 2, zf - th / 2, g);
  at(box(dw, wallH - dh, th, wood), cx, dh + (wallH - dh) / 2, zf - th / 2, g);            // em cima do portão
  at(box(x1 - x0 - .2, .05, zf - zb - .2, '#5d4630'), cx, .03, (zf + zb) / 2, g);            // piso
  at(box(x1 - x0 - .3, wallH - .1, zf - zb - .5, '#2b2019'), cx, wallH / 2, (zf + zb) / 2 - .1, g).castShadow = false; // interior escuro
  // tábuas da fachada
  for (let x = x0 + .3; x < x1; x += .45) if (Math.abs(x - cx) > dw / 2 + .08) at(box(.04, wallH - .1, .03, dark), x, wallH / 2, zf + .01, g);
  for (const s of [-1, 1]) at(box(.12, dh + .1, .08, dark), cx + s * (dw / 2 + .04), (dh + .1) / 2, zf + .02, g);
  at(box(dw + .32, .12, .1, dark), cx, dh + .06, zf + .02, g);
  gable(g, { x0, x1, cz: (zf + zb) / 2, hd: (zf - zb) / 2, wallH, rh: .9, wall: wood, roof: '#6f7f8e', over: .22 });
  const sg = sign('WoodPecker', { w: 2.3, h: .42, bg: '#3b2a1c', fg: '#ffe9b8', border: '#ffe9b8' });
  sg.rotation.x = -.5; at(sg, cx, 1.66, zf + .32, g);
  at(box(2.4, .06, .5, '#3b2a1c'), cx, 1.64, zf + .29, g).rotation.x = -.5 + Math.PI / 2;
  // serra circular lá dentro
  at(box(1.0, .5, .6, '#6b6f78'), cx - .1, .25, zf - .75, g);
  const blade = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .03, 24), mat('#dfe5ea', { roughness: .35, metalness: .5 }));
  blade.rotation.z = Math.PI / 2; blade.rotation.y = Math.PI / 2; at(blade, cx - .1, .56, zf - .75, g);
  // pilha de toras (lado direito) e de tábuas (lado esquerdo)
  const logGeo = new THREE.CylinderGeometry(.17, .17, 1.3, 16);
  [[0, 0], [.36, 0], [.72, 0], [.18, 1], [.54, 1], [.36, 2]].forEach(([dx, row]) => {
    const l = new THREE.Mesh(logGeo, mat('#9a6b3f')); l.rotation.x = Math.PI / 2; l.castShadow = true;
    at(l, 57.35 + dx, .17 + row * .3, 68.9, g);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, 1.32, 16), mat('#e2b987')); cap.rotation.x = Math.PI / 2; at(cap, 57.35 + dx, .17 + row * .3, 68.9, g);
  });
  for (let i = 0; i < 5; i++) at(box(.7, .07, 1.5, i % 2 ? '#e2b987' : '#d6a872'), 50.55 + (i % 2) * .04, .04 + i * .075, 67.6, g);
  // toco com machado
  const stump = new THREE.Mesh(new THREE.CylinderGeometry(.2, .24, .3, 14), mat('#9a6b3f')); stump.castShadow = true; at(stump, 58.6, .15, 69.5, g);
  const axe = new THREE.Group(); at(box(.04, .5, .04, '#6b4a30'), 0, .25, 0, axe); at(box(.18, .12, .04, '#c9d1d8'), .07, .47, 0, axe);
  axe.rotation.z = -.5; at(axe, 58.55, .28, 69.5, g);

  return { group: g, blade, door: new THREE.Vector3(cx, 0, zf), labelPos: new THREE.Vector3(cx, 3.0, 67.4) };
}

export function buildSchool(scene) {
  const g = new THREE.Group(); scene.add(g);
  const x0 = 46.3, x1 = 51.7, zf = 77.3, zb = 80.75, wallH = 1.5, cx = 49;
  at(box(x1 - x0, wallH + .2, zb - zf, '#d7745a', .14), cx, wallH / 2 - .1, (zf + zb) / 2, g);
  at(box(x1 - x0 + .06, .2, zb - zf + .06, '#a9523f'), cx, .1, (zf + zb) / 2, g);
  at(box(x1 - x0 + .2, .16, zb - zf + .2, '#f4efe6'), cx, wallH + .08, (zf + zb) / 2, g);          // beiral branco
  at(box(x1 - x0 - .3, .1, zb - zf - .3, '#9aa3ad'), cx, wallH + .17, (zf + zb) / 2, g);           // laje
  // frente (norte, virada para a rua): porta e janelas
  at(box(.8, 1.1, .06, '#ffffff'), cx, .55, zf - .01, g);
  at(box(.66, 1.02, .08, '#2f5fa8', .02), cx, .52, zf - .02, g);
  at(box(1.1, .07, .34, '#cfc5b0'), cx, .035, zf - .2, g);
  for (const dx of [-1.6, 1.6]) windowAt(g, cx + dx, .88, zf - .01, .9, .55, -1);
  // fundo (sul, o lado que a câmera vê): janelas das salas
  for (const dx of [-1.7, 0, 1.7]) windowAt(g, cx + dx, .88, zb + .01, .9, .55, 1);
  // placa no telhado, virada para a câmera
  const sg = sign('OXFORD INSTITUTE', { w: 3.5, h: .62, bg: '#2f5fa8', fg: '#ffffff', border: '#ffd95a', font: 'bold 46px Arial, sans-serif' });
  at(sg, cx, wallH + .78, 78.42, g);
  at(box(3.62, .74, .08, '#1f3f73'), cx, wallH + .78, 78.37, g);
  for (const dx of [-1.4, 1.4]) at(box(.08, .5, .08, '#6b7480'), cx + dx, wallH + .4, 78.35, g);
  // mastro com bandeirinha
  at(box(.05, 1.5, .05, '#dcdcdc'), 51.3, wallH + .9, 80.3, g);
  const flag = at(box(.5, .3, .02, '#ffd95a'), 51.58, wallH + 1.45, 80.3, g);

  const mats = []; g.traverse(o => { if (o.isMesh) { o.material.transparent = true; mats.push(o.material); } });
  let op = 1;
  return {
    group: g, door: new THREE.Vector3(cx, 0, zf), labelPos: new THREE.Vector3(cx, 3.1, 79),
    update(dt, t, player) {
      flag.rotation.y = Math.sin(t * 3) * .25;
      // prédio fica translúcido quando o bonequinho passa atrás dele (calçada da frente)
      const hide = player.x > x0 - .6 && player.x < x1 + .6 && player.z > zf - 1.9 && player.z < zf + .2;
      op += ((hide ? .3 : 1) - op) * Math.min(1, dt * 8);
      for (const m of mats) m.opacity = op;
    },
  };
}

export function buildProps(scene) {
  const g = new THREE.Group(); scene.add(g);
  // postes de luz
  for (const [x, z] of [[42.6, 69.8], [50.45, 69.8], [60.5, 69.8], [63.2, 69.8], [44.5, 75.25], [54.5, 75.25]]) {
    at(box(.14, .1, .14, '#3a3f4a'), x, .05, z, g);
    at(box(.07, 1.7, .07, '#3a3f4a'), x, .85, z, g);
    at(box(.07, .07, .4, '#3a3f4a'), x, 1.7, z + (z < 72 ? .16 : -.16), g);
    at(box(.2, .12, .2, '#ffe9a8', .03, { emissive: '#ffd36b', emissiveIntensity: .7 }), x, 1.62, z + (z < 72 ? .34 : -.34), g);
  }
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
  // banco de praça perto da escola
  at(box(1.2, .07, .34, '#8a5a36'), 52.9, .42, 75.3, g); at(box(1.2, .3, .06, '#8a5a36'), 52.9, .62, 75.14, g);
  for (const dx of [-.5, .5]) at(box(.06, .36, .3, '#4a5261'), 52.9 + dx, .25, 75.3, g);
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
