// Modelos de São Paulo: aeroporto, aviãozinho, Pizza Tomate e a motoca de entrega. Tudo em código.
import * as THREE from 'three';
import { box, at, mat, sign } from '../util.js';
import { loadModel } from '../world/models.js';

const cyl = (rt, rb, h, color, seg = 18, o) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(color, o)); m.castShadow = true; m.receiveShadow = true; return m; };
const ball = (r, color, o) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), mat(color, o)); m.castShadow = true; return m; };
const capsule = (r, len, color, o) => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 16), mat(color, o)); m.castShadow = true; return m; };

export function buildAirport(scene) {
  const g = new THREE.Group(); scene.add(g);
  const x0 = 4.3, x1 = 13.7, zb = 44.4, zf = 48.8, h = 1.6, cx = 9;
  at(box(x1 - x0, h, zf - zb, '#e9eef2', .16), cx, h / 2, (zf + zb) / 2, g);
  at(box(x1 - x0 + .2, .18, zf - zb + .2, '#3b82c4', .08), cx, h + .08, (zf + zb) / 2, g);            // faixa azul do telhado
  at(box(x1 - x0 - .4, .1, zf - zb - .4, '#cfd6dd', .04), cx, h + .2, (zf + zb) / 2, g);
  at(box(x1 - x0 - 1, .72, .08, '#9fd3ee', .03, { roughness: .25 }), cx, .98, zf + .01, g);            // vidraça
  for (let x = x0 + 1; x < x1 - .6; x += 1.05) at(box(.07, .76, .1, '#ffffff'), x, .98, zf + .02, g);
  at(box(1.3, 1.1, .1, '#2f5fa8', .04), cx, .55, zf + .03, g);                                         // porta
  at(box(.04, 1.0, .11, '#dfe9f2'), cx, .55, zf + .04, g);
  at(box(1.7, .07, .4, '#cfc5b0'), cx, .035, zf + .25, g);
  const sg = sign('AIRPORT', { w: 3.2, h: .62, bg: '#2f5fa8', fg: '#ffffff', border: '#ffffff', font: 'bold 58px Arial, sans-serif' });
  at(sg, cx, h + .72, 47.62, g); at(box(3.32, .74, .08, '#1f3f73', .03), cx, h + .72, 47.57, g);
  for (const dx of [-1.3, 1.3]) at(box(.08, .5, .08, '#6b7480'), cx + dx, h + .4, 47.55, g);
  // torre de controle
  at(cyl(.42, .5, 3.1, '#e9eef2'), 5.2, 1.55, 45.3, g);
  at(cyl(.75, .6, .55, '#27303c', 18, { roughness: .3 }), 5.2, 3.35, 45.3, g);
  at(cyl(.82, .82, .12, '#3b82c4'), 5.2, 3.68, 45.3, g);
  at(cyl(.03, .03, .5, '#6b7480', 6), 5.2, 3.98, 45.3, g);
  const beacon = at(ball(.08, '#ff5a4d', { emissive: '#ff2d20', emissiveIntensity: 1 }), 5.2, 4.25, 45.3, g);
  // biruta
  at(cyl(.03, .03, 1.5, '#dcdcdc', 6), 15.5, .75, 44.3, g);
  const sock = at(new THREE.Mesh(new THREE.ConeGeometry(.16, .7, 10, 1, true), mat('#ff7a3d', { side: THREE.DoubleSide })), 15.85, 1.45, 44.3, g);
  sock.rotation.z = Math.PI / 2;
  // placa do portão de embarque
  at(box(.07, 1.5, .07, '#4a5261'), 18.4, .75, 49.3, g);
  at(box(1.3, .5, .06, '#ffffff', .04), 18.4, 1.45, 49.3, g);
  at(sign('GATE ✈', { w: 1.2, h: .42, bg: '#f2b134', fg: '#1d2433', font: 'bold 120px Arial, sans-serif' }), 18.4, 1.45, 49.34, g);

  return { group: g, beacon, sock, labelPos: new THREE.Vector3(cx, 3.2, 46.6), gatePos: new THREE.Vector3(17, 0, 50.5), gateLabel: new THREE.Vector3(18.4, 2.1, 49.3) };
}

// aviãozinho pequeno e fofinho (nariz para +z)
export function buildPlane() {
  const g = new THREE.Group();
  const body = at(capsule(.42, 1.5, '#ffffff'), 0, .78, 0, g); body.rotation.x = Math.PI / 2; body.scale.set(1, 1, 1.05);
  const stripe = at(capsule(.425, 1.2, '#e8504a'), 0, .72, -.05, g); stripe.rotation.x = Math.PI / 2; stripe.scale.set(1.01, 1, .42);
  at(box(3.4, .1, .75, '#ffffff', .05), 0, .7, .15, g);                                   // asas
  for (const sx of [-1, 1]) at(box(.5, .12, .78, '#e8504a', .05), sx * 1.5, .7, .15, g);
  at(box(1.25, .08, .45, '#ffffff', .04), 0, .92, -1.05, g);                              // estabilizador
  const fin = at(box(.1, .62, .5, '#e8504a', .05), 0, 1.22, -1.05, g); fin.rotation.x = -.25;
  const glass = at(ball(.3, '#27303c', { roughness: .25 }), 0, 1.02, .55, g); glass.scale.set(1, .7, 1.2);
  for (const sx of [-1, 1]) for (const z of [-.15, .15]) { const w = at(ball(.085, '#9fd3ee', { roughness: .3 }), sx * .4, .88, z, g); w.scale.set(.35, 1, 1); }
  at(ball(.14, '#e8504a'), 0, .78, 1.2, g);
  const prop = new THREE.Group(); at(box(1.1, .1, .03, '#3a3f4a', .02), 0, 0, 0, prop); at(box(.1, 1.1, .03, '#3a3f4a', .02), 0, 0, 0, prop); at(prop, 0, .78, 1.3, g);
  for (const [x, z] of [[-.45, .25], [.45, .25], [0, -.95]]) {
    at(box(.05, .4, .05, '#6b7480'), x, .3, z, g);
    const w = at(cyl(.13, .13, .09, '#22252c'), x, .13, z, g); w.rotation.z = Math.PI / 2;
  }
  g.userData.prop = prop;
  return g;
}

export function buildPizzaria(scene) {
  // Pizza Tomate: o tomatão (modelo do Blender, public/models/pizzatomate.glb) no mesmo lugar da pizzaria antiga.
  const g = new THREE.Group(); scene.add(g);
  const x0 = 9.3, x1 = 14.7, zf = 56.4, zb = 59.7, cx = 12, cz = (zf + zb) / 2;
  const tomato = new THREE.Object3D();
  const mats = [];
  loadModel('./models/pizzatomate.glb').then(m => {
    // o tomatão fica onde era o prédio; a placa fica virada para a câmera
    const tom = () => { const b = new THREE.Box3(); m.updateMatrixWorld(true); m.traverse(o => { if (o.isMesh && /^(tomate|gomo)/.test(o.name)) b.expandByObject(o); }); return b; };
    const sz = tom().getSize(new THREE.Vector3());
    m.scale.setScalar(5.2 / Math.max(sz.x, sz.z));
    const bb2 = tom(), c = bb2.getCenter(new THREE.Vector3());
    m.position.set(cx - c.x, -bb2.min.y, cz - c.z); g.add(m);
    m.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; mats.push(o.material); } });
  });
  let op = 1;
  return {
    group: g, tomato, labelPos: new THREE.Vector3(cx, 4.6, 58), door: new THREE.Vector3(cx - 1.4, 0, zf),
    update(dt, t, player) {
      const hide = player.x > x0 - .6 && player.x < x1 + .6 && player.z > zf - 2.3 && player.z < zf + .2;
      op += ((hide ? .3 : 1) - op) * Math.min(1, dt * 8);
      for (const m of mats) m.opacity = op;
    },
  };
}

// motoca de entrega com caixa de pizza (frente para +z)
export function buildMoto() {
  const g = new THREE.Group(), red = '#d8473a';
  const wheels = [];
  for (const z of [.42, -.42]) { const w = at(cyl(.17, .17, .1, '#22252c'), 0, .17, z, g); w.rotation.z = Math.PI / 2; wheels.push(w); const hub = at(cyl(.07, .07, .11, '#c9d1d8', 10), 0, .17, z, g); hub.rotation.z = Math.PI / 2; }
  at(box(.2, .16, .7, red, .07), 0, .3, -.05, g);                         // assoalho
  at(box(.26, .5, .12, red, .06), 0, .52, .34, g).rotation.x = -.2;       // escudo da frente
  at(box(.26, .26, .46, red, .1), 0, .5, -.3, g);                         // corpo de trás
  at(box(.24, .07, .4, '#2b2b2b', .03), 0, .66, -.26, g);                 // banco
  at(box(.5, .04, .04, '#3a3f4a'), 0, .86, .3, g);                        // guidão
  at(box(.05, .3, .05, '#3a3f4a'), 0, .72, .32, g);
  at(ball(.07, '#ffe9a8', { emissive: '#ffd36b', emissiveIntensity: .8 }), 0, .66, .43, g);
  // baú com as pizzas
  at(box(.42, .34, .4, '#ffffff', .05), 0, .86, -.52, g);
  at(box(.44, .05, .42, red, .02), 0, 1.05, -.52, g);
  at(box(.36, .04, .36, '#e2b987', .01), 0, 1.1, -.52, g); at(box(.36, .04, .36, '#d6a872', .01), 0, 1.145, -.52, g);
  // entregador
  const torso = at(capsule(.13, .16, '#ffffff'), 0, .93, -.16, g); torso.rotation.x = .25;
  at(ball(.17, red, { roughness: .4 }), 0, 1.26, -.08, g);
  at(box(.24, .09, .06, '#27303c', .03), 0, 1.27, .07, g);
  for (const sx of [-1, 1]) {
    const arm = at(capsule(.04, .26, '#ffffff'), sx * .17, .95, .08, g); arm.rotation.x = -1.1; arm.rotation.z = sx * .25;
    const leg = at(capsule(.055, .2, '#3f5d86'), sx * .13, .58, -.02, g); leg.rotation.x = -1.0;
  }
  g.userData.wheels = wheels;
  return g;
}
