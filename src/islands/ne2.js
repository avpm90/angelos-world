// Nordeste, as duas pontas novas da ilha (só praia, sem vila):
// Aracaju (oeste): orla de Atalaia com os arcos coloridos e o caranguejo gigante da Passarela do Caranguejo.
// Porto de Galinhas (leste): piscinas naturais com peixinhos, jangadas de vela colorida e a estátua de galinha.
import * as THREE from 'three';
import { box, at, mat } from '../util.js';
import { addObstacle } from '../world/map.js';
import { sfx } from '../audio/audio.js';
import { palm, umbrella } from '../rio/index.js';

const cyl = (rt, rb, h, color, seg = 12, o) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(color, o)); m.castShadow = true; m.receiveShadow = true; return m; };
const ball = (r, color, o) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat(color, o)); m.castShadow = true; return m; };

/* ---------------- caranguejo gigante ---------------- */
function crab() {
  const g = new THREE.Group(), C = '#e8662e', D = '#c24a1c';
  at(box(1.9, .35, 1.5, '#d9c9a3', .1), 0, .17, 0, g);                                      // pedestal
  const body = at(ball(.75, C, { roughness: .5 }), 0, .9, 0, g); body.scale.set(1.25, .55, 1);
  for (const sx of [-1, 1]) {
    const eye = new THREE.Group(); at(cyl(.04, .04, .3, D, 6), 0, .15, 0, eye); at(ball(.09, '#ffffff'), 0, .32, 0, eye); at(ball(.05, '#1d1d22'), 0, .33, .06, eye);
    at(eye, sx * .25, 1.2, .45, g);
    for (let k = 0; k < 3; k++) { const leg = at(box(.6, .07, .08, D), sx * 1.05, .6, -.35 + k * .3, g); leg.rotation.z = sx * -.55; }
  }
  // garras: cada uma com uma "pinça" de cima que abre e fecha
  const claws = [-1, 1].map(sx => {
    const c = new THREE.Group();
    at(box(.55, .12, .12, C), sx * .25, 0, 0, c);
    at(ball(.24, C, { roughness: .5 }), sx * .62, .05, 0, c).scale.set(1.1, .8, .7);
    const pin = new THREE.Group(); at(box(.36, .1, .14, D), .18, 0, 0, pin); pin.position.set(sx * .75, .2, 0); if (sx < 0) pin.rotation.y = Math.PI; c.add(pin);
    at(c, sx * .9, 1.05, .6, g); c.rotation.y = sx * -.5;
    return pin;
  });
  return { g, claws };
}

/* ---------------- arcos coloridos da orla ---------------- */
function arches() {
  const g = new THREE.Group(), cols = ['#e23d2e', '#ffd95a', '#3b82c4', '#4bb35a', '#ff7a3d'];
  cols.forEach((c, i) => {
    const a = new THREE.Mesh(new THREE.TorusGeometry(.62, .12, 8, 20, Math.PI), mat(c)); a.castShadow = true; a.position.set(i * 1.3, 1.25, 0); g.add(a);
    for (const sx of [-.62, .62]) at(box(.24, 1.25, .24, c), i * 1.3 + sx, .62, 0, g);
  });
  return g;
}

/* ---------------- galinha de Porto de Galinhas ---------------- */
function chicken() {
  const g = new THREE.Group();
  at(box(.9, .3, .9, '#c99a62', .08), 0, .15, 0, g);                                       // base de madeira
  const b = new THREE.Group();
  const body = at(ball(.55, '#f4f1e8', { roughness: .6 }), 0, .95, 0, b); body.scale.set(.85, .8, 1.15);
  for (let i = 0; i < 4; i++) at(box(.06, .3, .2, ['#e23d2e', '#3b82c4', '#ffd95a', '#4bb35a'][i]), 0, .85 + i * .02, -.5 - i * .04, b).rotation.x = -.6 - i * .18;   // rabo colorido
  for (const sx of [-1, 1]) at(ball(.25, '#ffd95a'), sx * .42, .95, -.05, b).scale.set(.35, .75, 1.1);          // asas
  at(ball(.3, '#f4f1e8'), 0, 1.55, .38, b);
  for (let k = 0; k < 3; k++) at(ball(.09, '#e23d2e'), 0, 1.86, .28 + k * .1, b);                             // crista
  const beak = new THREE.Mesh(new THREE.ConeGeometry(.08, .22, 6), mat('#f29a1f')); beak.rotation.x = Math.PI / 2; at(beak, 0, 1.53, .72, b);
  at(ball(.07, '#e23d2e'), 0, 1.38, .62, b);
  for (const sx of [-1, 1]) at(ball(.045, '#1d1d22'), sx * .17, 1.62, .6, b);
  for (const sx of [-.15, .15]) at(cyl(.035, .035, .4, '#f29a1f', 6), sx, .5, 0, b);
  g.add(b); return { g, b };
}

/* ---------------- jangada de vela colorida ---------------- */
function jangada(sailColor, stripe) {
  const g = new THREE.Group();
  for (let i = 0; i < 5; i++) at(cyl(.07, .07, 2.0, '#c99a62', 8), -.28 + i * .14, .07, 0, g).rotation.x = Math.PI / 2;
  at(cyl(.03, .03, 1.8, '#7a5233', 6), 0, .95, .2, g);
  const sail = new THREE.Shape(); sail.moveTo(0, 0); sail.lineTo(0, 1.55); sail.lineTo(1.05, 0); sail.closePath();
  const sm = new THREE.Mesh(new THREE.ShapeGeometry(sail), mat(sailColor, { side: THREE.DoubleSide })); sm.position.set(.03, .25, .2); sm.rotation.y = -Math.PI / 2; g.add(sm);
  const st = new THREE.Mesh(new THREE.ShapeGeometry((() => { const s = new THREE.Shape(); s.moveTo(0, .5); s.lineTo(0, .75); s.lineTo(.55, .5); s.closePath(); return s; })()), mat(stripe, { side: THREE.DoubleSide }));
  st.position.set(.035, .25, .2); st.rotation.y = -Math.PI / 2; g.add(st);
  return g;
}

export function setupNE2({ scene, ui, player }) {
  const g = new THREE.Group(); scene.add(g);
  /* Aracaju */
  const cr = crab(); at(cr.g, 15.5, 0, 33.4, g); cr.g.rotation.y = -.15; addObstacle(15.5, 33.4, 1.15);
  const ar = arches(); at(ar, 8.6, 0, 33.6, g); for (let i = 0; i < 5; i++) addObstacle(8.6 + i * 1.3, 33.6, .5);
  for (const [x, z, s] of [[7.2, 32.6, .9], [19.2, 33.9, 1.05], [12.2, 34.4, .85], [23.5, 33.6, 1]]) palm(g, x, z, s);
  g.add(umbrella(21.6, 33.2, '#ffd95a')); at(box(.7, .02, 1.3, '#e45d8f', .01), 22.5, .01, 33.6, g);   // guarda-sol e canga na praia de Atalaia
  ui.label('Aracaju · Orla de Atalaia', new THREE.Vector3(13.5, 3.2, 33), { range: 11 });
  /* Porto de Galinhas (lado de cima da rua) */
  const ck = chicken(); at(ck.g, 48.6, 0, 26.4, g); ck.g.rotation.y = -.35; addObstacle(48.6, 26.4, .6);
  const j1 = jangada('#e23d2e', '#ffd95a'), j2 = jangada('#3b82c4', '#ffffff'), j3 = jangada('#ffd95a', '#4bb35a');
  at(j1, 51.6, 0, 25.4, g); j1.rotation.y = Math.PI / 2 + .25; addObstacle(51.6, 25.4, .8);
  at(j2, 47.4, -.28, 20.6, g); j2.rotation.y = Math.PI / 2 - .2;
  at(j3, 53.2, -.28, 20.9, g); j3.rotation.y = Math.PI / 2 + .35;
  // recife em volta das piscinas naturais e peixinhos nadando dentro
  // pedrinhas do recife na borda das piscinas
  // piscinas naturais: pedrinhas do recife na água rasa, com peixinhos dentro
  for (const [x, z, r] of [[49.2, 22.4, .22], [50.0, 22.2, .18], [50.8, 22.3, .24], [51.4, 22.8, .2], [49.0, 23.5, .16], [51.5, 23.6, .22], [52.6, 22.3, .2], [53.4, 22.2, .17], [54.0, 22.7, .22], [52.4, 23.4, .18], [53.9, 23.6, .2]]) { const rk = at(ball(r, '#9c8a6e', { roughness: .95 }), x, -.2, z, g); rk.scale.set(1.3, .5, 1.1); }
  const fish = [[50.2, 22.9, '#ffd95a'], [50.6, 23.1, '#3b82c4'], [53.1, 22.9, '#ff7a3d'], [53.0, 23.2, '#e45d8f']].map(([x, z, c], i) => {
    const f = new THREE.Group(); at(box(.16, .06, .08, c), 0, 0, 0, f); const tail = at(box(.06, .06, .1, c), -.1, 0, 0, f); tail.rotation.y = .6;
    at(f, x, -.22, z, g); return { f, x, z, ph: i * 1.7 };
  });
  for (const [x, z, s] of [[46.6, 27.6, 1], [53.6, 27.4, .95], [47.2, 24.5, .85]]) palm(g, x, z, s);
  ui.label('Porto de Galinhas', new THREE.Vector3(50.5, 3.0, 26), { range: 11 });

  let clack = 0, crow = 0;
  return {
    targets: [
      { group: cr.g, to: { x: 15.5, z: 31.5 }, onClick: () => { if (clack <= 0) { clack = 1.4; sfx.snip(); } } },
      { group: ck.g, to: { x: 48.6, z: 27.6 }, onClick: () => { if (crow <= 0) { crow = 1.6; sfx.crow(); } } },
    ],
    update(dt, t) {
      // garras abrem e fecham devagar sempre; clicou, fazem "snip snip" rápido
      if (clack > 0) clack -= dt;
      cr.claws.forEach((p, i) => { p.rotation.z = (clack > 0 ? Math.abs(Math.sin(t * 14 + i)) * .7 : .15 + Math.sin(t * 1.5 + i) * .12) * (i ? 1 : -1); });
      // galinha: cocoricó com o pescoço esticando
      if (crow > 0) { crow -= dt; ck.b.position.y = Math.abs(Math.sin(crow * 9)) * .12; ck.b.rotation.x = -Math.sin(crow * 4) * .15; } else { ck.b.position.y = 0; ck.b.rotation.x = 0; }
      for (const j of [j2, j3]) { j.position.y = -.28 + Math.sin(t * 1.4 + j.position.x) * .04; j.rotation.z = Math.sin(t * 1.4 + j.position.x) * .05; }
      for (const f of fish) { const a = t * .9 + f.ph; f.f.position.set(f.x + Math.cos(a) * .28, -.22, f.z + Math.sin(a) * .2); f.f.rotation.y = -a; }
    },
  };
}
