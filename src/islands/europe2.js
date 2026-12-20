// Europa, parte nova (ao sul da rua e na ponta leste): Duomo de Milão, Rijksmuseum e casinhas de Amsterdam,
// canal de Veneza com gôndola e a barraquinha de waffle de Bruxelas. Desenhos próprios, feitos em código.
import * as THREE from 'three';
import { box, at, mat, sign } from '../util.js';
import { addObstacle } from '../world/map.js';
import { sfx } from '../audio/audio.js';

const cyl = (rt, rb, h, color, seg = 12, o) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(color, o)); m.castShadow = true; m.receiveShadow = true; return m; };
const cone = (r, h, color, seg = 8) => { const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg), mat(color)); m.castShadow = true; return m; };
const ball = (r, color, o) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat(color, o)); m.castShadow = true; return m; };
// empena triangular virada para +z (largura w, altura h, espessura d)
const gableTri = (w, h, d, color) => {
  const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
  const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }), mat(color)); m.castShadow = true; m.receiveShadow = true; return m;
};
// telhado de duas águas ao longo do eixo x
const ridgeRoof = (len, w, h, color) => { const m = gableTri(w, h, len, color); m.rotation.y = Math.PI / 2; m.position.x = -len / 2; const g = new THREE.Group(); g.add(m); return g; };

/* ---------------- Duomo de Milão (ponta leste, frente para a câmera) ---------------- */
export function duomo(scene) {
  const g = new THREE.Group(), W = '#f3efe7', S = '#e4dccd', G = '#e0b13a';
  at(box(7.4, 2.5, 5.0, W, .05), 0, 1.25, -.4, g);                         // nave
  at(box(7.0, .22, 4.7, S, .03), 0, 2.6, -.4, g);                          // terraço do telhado
  at(box(7.8, 3.0, .5, W, .04), 0, 1.5, 2.3, g);                           // fachada
  const tri = gableTri(7.8, 1.5, .5, W); tri.position.set(0, 3.0, 2.05); g.add(tri);
  // pilares da fachada com agulhas e pontinha dourada
  for (let i = 0; i < 6; i++) {
    const x = -3.7 + i * 1.48, h = 3.4 + (i === 2 || i === 3 ? .9 : i === 1 || i === 4 ? .45 : 0);
    at(box(.3, h, .3, S, .04), x, h / 2, 2.62, g);
    at(cone(.15, .9, W), x, h + .45, 2.62, g); at(ball(.05, G, { emissive: G, emissiveIntensity: .3 }), x, h + .93, 2.62, g);
  }
  // portas e janelas
  at(box(.95, 1.45, .06, '#5a4636', .2), 0, .73, 2.58, g);
  for (const x of [-1.5, 1.5, -2.95, 2.95]) at(box(.55, 1.0, .06, '#5a4636', .15), x, .5, 2.58, g);
  for (const x of [-2.2, -.75, .75, 2.2]) at(box(.4, .75, .06, '#7e8ea6', .12), x, 2.15, 2.58, g);
  const rose = new THREE.Mesh(new THREE.CircleGeometry(.42, 20), mat('#7e8ea6')); rose.position.set(0, 3.25, 2.57); g.add(rose);
  // floresta de agulhas no telhado
  for (let x = -3.3; x <= 3.31; x += .82) for (const z of [-2.75, 1.85]) { at(box(.16, .35, .16, S), x, 2.85, z, g); at(cone(.09, .75, W, 6), x, 3.4, z, g); }
  for (let z = -2; z <= 1.2; z += .8) for (const x of [-3.55, 3.55]) { at(box(.16, .35, .16, S), x, 2.85, z, g); at(cone(.09, .75, W, 6), x, 3.4, z, g); }
  // tiburio octogonal com a agulha alta e a Madonnina dourada
  at(cyl(1.0, 1.1, 1.3, W, 8), 0, 3.35, -.6, g);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; at(cone(.08, .7, W, 6), Math.cos(a) * 1.05, 4.35, -.6 + Math.sin(a) * 1.05, g); }
  at(cyl(.12, .45, 2.6, W, 8), 0, 5.3, -.6, g);
  at(ball(.13, G, { emissive: G, emissiveIntensity: .5, roughness: .3, metalness: .4 }), 0, 6.72, -.6, g);
  g.scale.setScalar(.72); g.position.set(143, 0, 6.6); scene.add(g); return g;   // do lado do Coliseu
}

/* ---------------- Rijksmuseum (Amsterdam), ao sul da rua ---------------- */
export function rijks(scene) {
  const g = new THREE.Group(), brick = '#a5523c', stone = '#ecdfc6', slate = '#5a6170', G = '#e0b13a';
  at(box(10.2, 2.3, 2.5, brick, .04), 0, 1.15, 0, g);
  for (const y of [.12, 1.2, 2.28]) at(box(10.3, .12, 2.6, stone, .02), 0, y, 0, g);    // faixas de pedra clara
  const roof = ridgeRoof(10.2, 2.6, 1.0, slate); roof.position.set(0, 2.32, -1.3); g.add(roof);
  // pavilhões das pontas, um pouco mais altos
  for (const sx of [-1, 1]) {
    at(box(1.5, 2.8, 2.7, brick, .04), sx * 4.45, 1.4, 0, g); at(box(1.6, .14, 2.8, stone, .02), sx * 4.45, 2.8, 0, g);
    const r = cone(1.15, 1.1, slate, 4); r.rotation.y = Math.PI / 4; r.scale.set(.62, .8, 1.05); at(r, sx * 4.45, 3.25, 0, g);
  }
  // as duas torres do meio, com o arco da passagem entre elas
  for (const sx of [-1, 1]) {
    at(box(1.1, 3.9, 1.1, brick, .04), sx * 1.0, 1.95, .85, g);
    for (const y of [1.2, 2.5, 3.9]) at(box(1.2, .12, 1.2, stone, .02), sx * 1.0, y, .85, g);
    const r = cone(.85, 1.7, slate, 4); r.rotation.y = Math.PI / 4; at(r, sx * 1.0, 4.75, .85, g);
    at(ball(.07, G, { emissive: G, emissiveIntensity: .4 }), sx * 1.0, 5.65, .85, g);
    at(box(.4, .7, .06, '#36404f', .12), sx * 1.0, 2.9, 1.42, g);
  }
  at(box(.95, 1.35, .3, '#2b2420', .3), 0, .68, 1.3, g);                                 // passagem em arco
  at(box(1.0, 1.0, .9, brick, .03), 0, 1.85, .85, g);
  const sg = sign('RIJKSMUSEUM', { w: 2.4, h: .34, bg: '#2b2420', fg: '#e0b13a', font: 'bold 46px Georgia, serif' }); at(sg, 0, 1.75, 1.32, g);
  // janelas em duas fileiras
  for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) for (const y of [.65, 1.75]) {
    const x = sx * (1.95 + i * .75); at(box(.42, .58, .05, stone, .05), x, y, 1.27, g); at(box(.3, .46, .06, '#56657c', .05), x, y, 1.28, g);
  }
  g.position.set(155.6, 0, 6.0); scene.add(g); return g;   // Amsterdam: lado de cima da rua
}

/* ---------------- bicicletas e tulipas na frente do Rijksmuseum ---------------- */
function amsterdam(scene) {
  const g = new THREE.Group();
  const bike = c => {
    const b = new THREE.Group();
    for (const x of [-.32, .32]) { const w = new THREE.Mesh(new THREE.TorusGeometry(.2, .025, 6, 16), mat('#1d1d22')); w.position.set(x, .22, 0); b.add(w); }
    const bar = (a, bb) => { const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...bb), m = box(.035, va.distanceTo(vb), .035, c); m.position.copy(va).add(vb).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize()); b.add(m); };
    bar([-.32, .22, 0], [0, .45, 0]); bar([0, .45, 0], [.3, .45, 0]); bar([.3, .45, 0], [.32, .22, 0]); bar([-.32, .22, 0], [0, .22, 0]); bar([0, .22, 0], [0, .5, 0]);
    at(box(.16, .04, .07, '#2a2220'), -.02, .52, 0, b); at(box(.04, .04, .3, '#1d1d22'), .3, .58, 0, b);
    at(box(.22, .14, .16, '#8a5a36', .02), -.38, .44, 0, b);                               // cestinha
    return b;
  };
  const bikes = [];
  [[151, '#2b3a5c'], [152, '#c8102e'], [153, '#e9dcc0'], [158.2, '#2f4a3a'], [159.2, '#1d1d22'], [160.2, '#c8102e']].forEach(([x, c], i) => {
    const b = bike(c); b.rotation.y = Math.PI / 2 + (i % 2 ? .12 : -.1); at(b, x, 0, 9.1, g); addObstacle(x, 9.1, .3); bikes.push({ b, x, c });
  });
  // canteiro de tulipas
  const tulipC = ['#e23d2e', '#ffd95a', '#e45d8f', '#ff7a3d', '#ffffff'];
  for (const [x0, n] of [[150.2, 12], [157.2, 12]]) {
    at(box(n * .28 + .2, .2, .42, '#7a5233', .02), x0 + n * .14, .1, 10.2, g);
    for (let i = 0; i < n; i++) { at(box(.02, .28, .02, '#3f8a45'), x0 + .14 + i * .28, .34, 10.2, g); at(ball(.08, tulipC[i % 5]), x0 + .14 + i * .28, .5, 10.2, g).scale.set(1, 1.35, 1); }
  }
  scene.add(g); return { g, bikes, make: bike };
}

/* ---------------- Grand-Place de Bruxelas: casas das guildas e a prefeitura com a torre ---------------- */
export function grandPlace(scene) {
  const g = new THREE.Group(), G = '#d4a83a', stone = '#d9c9a3';
  const guild = (x, w, h, c) => {
    const hg = new THREE.Group();
    at(box(w, h, 2.2, c, .03), 0, h / 2, 0, hg);
    const tri = gableTri(w, 1.1, .2, c); tri.position.set(0, h, .9); hg.add(tri);
    const trim = gableTri(w * .8, .9, .05, G); trim.position.set(0, h + .03, 1.11); hg.add(trim);
    at(ball(.1, G, { emissive: G, emissiveIntensity: .35 }), 0, h + 1.2, 1.0, hg);                 // estatuazinha dourada no topo
    for (let y = .1; y < h; y += .95) at(box(w + .04, .07, .06, G, .02), 0, y + .85, 1.11, hg);     // frisos dourados
    for (let r = 0; r < Math.floor((h - .6) / .95); r++) for (let k = 0; k < 2; k++) {
      const wx = (k - .5) * w * .45; at(box(.36, .55, .05, '#f4ead2', .04), wx, 1.0 + r * .95, 1.11, hg); at(box(.26, .43, .06, '#3e4a5a', .03), wx, 1.0 + r * .95, 1.12, hg);
    }
    at(box(.55, .8, .06, '#2a2220', .05), 0, .4, 1.12, hg);
    at(hg, x, 0, 19.5, g);
  };
  [[149.0, 1.9, 3.6, '#3b2f2a'], [150.9, 1.8, 4.0, '#e8d8b0']].forEach(a => guild(...a));
  [[160.3, 1.9, 3.5, '#6b4a2e'], [162.2, 1.8, 4.1, '#3b2f2a']].forEach(a => guild(...a));
  // prefeitura (Hôtel de Ville): arcada embaixo, telhado alto e a torre no meio
  const th = new THREE.Group();
  at(box(7.4, 3.0, 2.4, stone, .03), 0, 1.5, 0, th);
  for (let i = 0; i < 9; i++) at(box(.5, .9, .08, '#4a3f33', .2), -3.2 + i * .8, .45, 1.2, th);                    // arcos da arcada
  for (const y of [1.5, 2.35]) for (let i = 0; i < 9; i++) { at(box(.36, .55, .05, '#f4ead2', .03), -3.2 + i * .8, y, 1.21, th); at(box(.26, .43, .06, '#3e4a5a', .03), -3.2 + i * .8, y, 1.22, th); }
  const roof = ridgeRoof(7.4, 2.5, 1.5, '#4e5563'); roof.position.set(0, 3.0, -1.25); th.add(roof);
  for (let i = 0; i < 8; i++) at(cone(.07, .5, G, 6), -3.4 + i * .97, 3.25, 1.2, th);                              // agulhinhas douradas
  at(box(1.3, 2.0, 1.3, stone, .04), 0, 4.0, .3, th);                                                           // torre
  at(box(1.4, .12, 1.4, G, .02), 0, 5.05, .3, th);
  at(cyl(.48, .58, .9, stone, 8), 0, 5.55, .3, th);
  at(cyl(.3, .4, .6, stone, 8), 0, 6.3, .3, th);
  at(cyl(.03, .2, .8, stone, 8), 0, 7.0, .3, th);
  at(ball(.12, G, { emissive: G, emissiveIntensity: .5, roughness: .3, metalness: .4 }), 0, 7.45, .3, th);        // São Miguel dourado
  for (let k = 0; k < 2; k++) at(box(.3, .45, .06, '#3e4a5a', .05), 0, 3.6 + k * .75, .96, th);
  at(th, 155.6, 0, 19.5, g);
  scene.add(g); return g;
}

/* ---------------- Big Ben e o Parlamento (Londres), lado de baixo da rua, tamanho moderado ---------------- */
export function bigben(scene) {
  const g = new THREE.Group(), S = '#d8c48f', D = '#b8a26c', G = '#d9b44a', slate = '#4a5060';
  // Parlamento: prédio comprido com janelinhas góticas e agulhinhas
  at(box(7.2, 1.6, 1.8, S, .03), 3.9, .8, 0, g);
  at(box(7.3, .12, 1.9, D, .02), 3.9, 1.62, 0, g);
  for (let i = 0; i < 14; i++) { const x = .6 + i * .5; at(box(.08, 1.3, .06, D), x, .75, .93, g); if (i % 2 === 0) at(cone(.07, .45, D, 4), x, 1.9, .85, g); at(box(.22, .6, .05, '#5b6578', .04), x + .25, .9, .92, g); }
  const roof = ridgeRoof(7.2, 1.6, .5, slate); roof.position.set(3.9, 1.68, -.8); g.add(roof);
  // torre Victoria (a quadrada, na outra ponta)
  at(box(1.3, 3.0, 1.3, S, .03), 7.6, 1.5, 0, g); for (const [x, z] of [[-.55, .55], [.55, .55], [-.55, -.55], [.55, -.55]]) at(cone(.1, .6, D, 4), 7.6 + x, 3.3, z, g);
  // Big Ben (torre Elizabeth)
  at(box(1.0, 3.4, 1.0, S, .03), 0, 1.7, 0, g);
  for (let y = .4; y < 3.4; y += .45) at(box(1.04, .05, 1.04, D), 0, y, 0, g);
  at(box(1.15, 1.0, 1.15, S, .04), 0, 3.9, 0, g);
  for (const [x, z, ry] of [[0, .58, 0], [0, -.58, Math.PI], [.58, 0, Math.PI / 2], [-.58, 0, -Math.PI / 2]]) {
    const face = new THREE.Group(); face.position.set(x, 3.9, z); face.rotation.y = ry; g.add(face);
    const ring = new THREE.Mesh(new THREE.CircleGeometry(.4, 24), mat(G)); ring.position.z = .005; face.add(ring);
    const dial = new THREE.Mesh(new THREE.CircleGeometry(.33, 24), mat('#f6f1e2', { emissive: '#fff3c4', emissiveIntensity: .25 })); dial.position.z = .01; face.add(dial);
    const h1 = box(.03, .2, .01, '#1d1d22'); h1.position.set(0, .08, .02); face.add(h1); const h2 = box(.02, .26, .01, '#1d1d22'); h2.position.set(.08, 0, .02); h2.rotation.z = -1.1; face.add(h2);
  }
  at(box(1.2, .14, 1.2, G, .02), 0, 4.45, 0, g);
  at(box(.9, .6, .9, S, .03), 0, 4.8, 0, g);
  const sp = cone(.62, 1.6, slate, 4); sp.rotation.y = Math.PI / 4; at(sp, 0, 5.9, 0, g);
  at(ball(.08, G, { emissive: G, emissiveIntensity: .4 }), 0, 6.75, 0, g);
  g.position.set(179.8, 0, 18.7); scene.add(g); return g;
}

/* ---------------- Casa Batlló (Barcelona), lado de cima da rua ---------------- */
export function batllo(scene) {
  const g = new THREE.Group();
  // fachada de mosaico: pontinhos azuis, verdes e rosa num fundo claro
  const cv = document.createElement('canvas'); cv.width = 256; cv.height = 320; const c = cv.getContext('2d');
  c.fillStyle = '#cfe3ec'; c.fillRect(0, 0, 256, 320);
  const cols = ['#5fa8d3', '#3f7fb8', '#7cc6a4', '#e6a1c0', '#f2d27a', '#9bb7e0', '#ffffff'];
  for (let i = 0; i < 900; i++) { c.fillStyle = cols[i % cols.length]; c.beginPath(); c.arc((i * 73) % 256 + Math.sin(i) * 4, (i * 131) % 320, 3 + (i % 3), 0, Math.PI * 2); c.fill(); }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const body = new THREE.Mesh(new THREE.BoxGeometry(4.4, 4.6, 2.6), [mat('#e6dccb'), mat('#e6dccb'), mat('#e6dccb'), mat('#e6dccb'), new THREE.MeshStandardMaterial({ map: tex, roughness: .7 }), mat('#e6dccb')]);
  body.position.y = 2.3; body.castShadow = body.receiveShadow = true; g.add(body);
  // térreo de pedra com arcos ondulados
  at(box(4.5, 1.3, 2.7, '#e9dfcd', .2), 0, .65, 0, g);
  for (let i = 0; i < 4; i++) { at(box(.75, .9, .06, '#5a3b2c', .25), -1.5 + i * 1.0, .5, 1.36, g); at(box(.85, .12, .1, '#d8ccb5', .06), -1.5 + i * 1.0, 1.0, 1.38, g); }
  // varandinhas brancas em forma de máscara
  for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) {
    const x = -1.3 + k * 1.3, y = 1.9 + r * .95;
    const b = at(box(.62, .32, .3, '#f4f1ea', .12), x, y, 1.42, g);
    for (const sx of [-.13, .13]) at(box(.12, .1, .06, '#5a4a40', .03), x + sx, y + .03, 1.58, g);
    at(box(.38, .5, .05, '#3e6b5a', .06), x, y + .35, 1.31, g);
  }
  // telhado de escamas (o dorso do dragão) e a torrezinha com a cruz
  for (let i = 0; i < 9; i++) { const sc = new THREE.Mesh(new THREE.SphereGeometry(.32, 10, 8), mat(['#5fa8a0', '#3f7fb8', '#c97ba0', '#e0b13a'][i % 4], { roughness: .4 })); sc.scale.set(1, .7, 1.3); sc.position.set(-1.9 + i * .48, 4.75 + Math.sin(i * .7) * .12, 0); sc.castShadow = true; g.add(sc); }
  at(cyl(.22, .26, 1.0, '#e6dccb', 10), -1.7, 5.3, .5, g); at(new THREE.Mesh(new THREE.SphereGeometry(.24, 10, 8), mat('#d9b44a')), -1.7, 5.9, .5, g);
  at(box(.06, .5, .06, '#d9b44a'), -1.7, 6.3, .5, g); at(box(.3, .06, .06, '#d9b44a'), -1.7, 6.35, .5, g); at(box(.06, .06, .3, '#d9b44a'), -1.7, 6.35, .5, g);
  g.position.set(171, 0, 6.4); scene.add(g); return g;
}

/* ---------------- Veneza: pracinha, canal, ponte e gôndola ---------------- */
function venice(scene) {
  const g = new THREE.Group();
  // postes listrados de amarrar gôndola
  for (const [x, z] of [[123.7, 18.85], [127.9, 18.85], [137.1, 18.85], [141.1, 18.85], [125.8, 17.15], [139.3, 17.15]]) { for (let k = 0; k < 4; k++) at(cyl(.07, .07, .3, k % 2 ? '#ffffff' : '#2b5fa8', 8), x, -.05 + k * .3, z, g); at(ball(.08, '#e0b13a'), x, 1.15, z, g); }
  // ponte de pedra em arco sobre o canal
  const br = new THREE.Group(), N = 12;
  for (let i = 0; i <= N; i++) {
    const k = i / N, z = -1.5 + k * 3, y = .25 + Math.sin(k * Math.PI) * 1.5;
    at(box(1.7, .22, .34, '#efe6d6', .03), 0, y, z, br);
    for (const sx of [-.8, .8]) at(box(.1, .38, .3, '#e2d6c0', .02), sx, y + .28, z, br);
  }
  at(br, 132.5, 0, 18, g);
  // gôndola com gondoleiro
  const gon = new THREE.Group();
  at(box(.5, .22, 2.6, '#17171b', .1), 0, .1, 0, gon);
  for (const s of [-1, 1]) { const tip = at(box(.3, .2, .5, '#17171b', .08), 0, .25, s * 1.45, gon); tip.rotation.x = s * -.55; }
  at(box(.04, .26, .2, '#d7dde3', .02), 0, .5, 1.68, gon);                                       // ferro da proa
  at(box(.42, .12, .5, '#8a2a3a', .04), 0, .24, .1, gon);                                       // banquinho vermelho
  const man = new THREE.Group();
  for (let k = 0; k < 4; k++) at(box(.3, .1, .2, k % 2 ? '#1f2a44' : '#ffffff'), 0, .72 + k * .1, 0, man);
  at(box(.26, .4, .18, '#1d1d22'), 0, .45, 0, man);
  at(ball(.13, '#e8b48a'), 0, 1.22, 0, man);
  at(cyl(.2, .2, .03, '#e9cf7a', 16), 0, 1.33, 0, man); at(cyl(.12, .12, .1, '#e9cf7a', 16), 0, 1.39, 0, man); at(cyl(.125, .125, .03, '#c8102e', 16), 0, 1.36, 0, man);
  const oar = box(.04, 1.9, .04, '#8a5a36'); oar.rotation.x = .5; at(oar, .22, .7, .2, man);
  at(man, 0, .2, -.8, gon);
  gon.position.set(125.5, 0, 18); g.add(gon);
  scene.add(g); return { g, gon, man };
}

/* ---------------- barraquinha de waffle (Bruxelas) ---------------- */
function waffleStand(scene) {
  const g = new THREE.Group();
  at(box(2.4, 1.1, 1.3, '#f6e7c8', .05), 0, .55, 0, g);
  at(box(2.5, .1, 1.4, '#8a5a36', .02), 0, 1.12, 0, g);
  for (const z of [.72, -.72]) for (let i = 0; i < 6; i++) { const s = at(box(.42, .05, .5, i % 2 ? '#c8102e' : '#ffd95a', .02), -1.05 + i * .42, 1.5, z * 1.08, g); s.rotation.x = z > 0 ? .45 : -.45; }
  for (const [x, z] of [[-1.15, .6], [1.15, .6], [-1.15, -.6], [1.15, -.6]]) at(box(.06, .9, .06, '#8a5a36'), x, 1.55, z, g);
  at(box(2.5, .08, 1.5, '#ffd95a', .02), 0, 2.0, 0, g);
  // waffle gigante no telhado, inclinado para a câmera
  const wf = new THREE.Group();
  at(box(1.2, .14, .8, '#d9a441', .05), 0, 0, 0, wf);
  for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) at(box(.16, .05, .16, '#b9822c'), -.44 + i * .22, .08, -.22 + k * .22, wf);
  at(ball(.12, '#ffffff'), .2, .14, 0, wf).scale.set(1, .5, 1);
  wf.rotation.x = .9; at(wf, 0, 2.45, .2, g);
  const sg = sign('WAFFLES', { w: 1.5, h: .32, bg: '#2a1f18', fg: '#ffd95a' }); at(sg, 0, .8, .66, g);
  g.scale.setScalar(.75); g.position.set(152.2, 0, 14.75); scene.add(g); return g;
}

// waffle que o bonequinho segura e vai comendo
function handWaffle() {
  const w = new THREE.Group();
  at(box(.22, .04, .16, '#d9a441', .02), 0, 0, 0, w);
  for (let i = 0; i < 3; i++) at(box(.04, .02, .12, '#b9822c'), -.07 + i * .07, .025, 0, w);
  return w;
}

export function setupEurope2({ scene, ui, player, girl }) {
  const am = amsterdam(scene), ve = venice(scene), ws = waffleStand(scene);
  ui.label('Venice', new THREE.Vector3(132.5, 3.4, 19.5), { range: 13 });
  ui.label('Waffles', new THREE.Vector3(152.2, 2.5, 14.75), { range: 7 });
  const dist = (a, x, z) => Math.hypot(a.x - x, a.z - z);

  // gôndola indo e voltando no canal; clicou, o gondoleiro canta
  let gx = 125.5, gdir = 1, sing = 0, bubble = null;
  // waffle: clicou na barraquinha, o bonequinho vai até lá e come
  // waffle na mão direita do Angelo e na mão livre da Tata
  let wantWaffle = false, eat = 0; const wf = handWaffle(); wf.visible = false; wf.position.set(0, -.34, .08); player.person.arms[0].add(wf);
  // bicicletas de Amsterdam: clicou numa, os dois pegam bike (somem do bicicletário) e pedalam pela Europa, mais rápido.
  // Clicar no bicicletário de novo devolve; sair da Europa (avião, Casa Batlló por dentro) também devolve.
  let wantBike = null, riding = [];
  const myBike = am.make('#c8102e'), herBike = am.make('#2b3a5c');
  for (const [bk, who] of [[myBike, player.obj], [herBike, girl && girl.npc.person.root]]) { if (!who) continue; bk.rotation.y = -Math.PI / 2; bk.position.y = -.22; bk.visible = false; who.add(bk); }
  const mount = (i) => {
    const take = [i]; const withHer = girl && girl.state === 'with' && girl.npc.scale === 1;
    if (withHer) { const j = am.bikes.map((b, k) => k).filter(k => k !== i).sort((a, b) => Math.abs(am.bikes[a].x - am.bikes[i].x) - Math.abs(am.bikes[b].x - am.bikes[i].x))[0]; take.push(j); }
    riding = take; take.forEach(k => { am.bikes[k].b.visible = false; });
    player.bike = true; myBike.visible = true; sfx.pop();
    if (withHer) { girl.bike = true; herBike.visible = true; }
  };
  const park = () => {
    riding.forEach(k => { am.bikes[k].b.visible = true; }); riding = [];
    player.bike = false; myBike.visible = herBike.visible = false; if (girl) girl.bike = false;
    if (player.person.pose === 'bike') player.person.pose = 'none';
  };
  const wf2 = handWaffle(); wf2.visible = false; wf2.position.set(0, -.34, .08); if (girl) girl.npc.person.arms[1].add(wf2);

  return {
    targets: [
      { group: ve.gon, get to() { return { x: Math.max(123.5, Math.min(141.5, ve.gon.position.x)), z: 16.3 }; }, onClick: () => { if (sing <= 0) { sing = 3.6; sfx.gondola(); bubble = ui.bubble('♪ ♪ ♪', () => new THREE.Vector3(ve.gon.position.x, 1.75, 18), { hold: 2.6, speed: 0 }); } } },
      { group: ws, to: { x: 153.7, z: 15.0 }, onClick: () => { wantWaffle = true; } },
      ...am.bikes.map(({ b, x }, i) => ({ group: b, to: { x, z: 9.75 }, onClick: () => { wantBike = player.bike ? 'park' : i; } })),
    ],
    update(dt, t) {
      // gôndola: desliza devagar, balança um pouquinho e vira nas pontas
      gx += gdir * dt * .9; if (gx > 140.3) gdir = -1; if (gx < 124.7) gdir = 1;
      ve.gon.position.x = gx; ve.gon.position.y = Math.sin(t * 1.7) * .03; ve.gon.rotation.y += ((gdir > 0 ? Math.PI / 2 : -Math.PI / 2) - ve.gon.rotation.y) * Math.min(1, dt * 2);
      ve.man.rotation.z = Math.sin(t * 1.4) * .06;
      if (sing > 0) { sing -= dt; ve.man.rotation.y = Math.sin(t * 5) * .2; } else ve.man.rotation.y = 0;
      // bicicletas
      if (wantBike !== null && player.z > 9.3 && player.z < 10.3 && Math.abs(player.x - (wantBike === 'park' ? player.x : am.bikes[wantBike].x)) < .7 && player.x > 150 && player.x < 161) {
        if (wantBike === 'park') park(); else if (!player.bike) mount(wantBike);
        wantBike = null;
      }
      if (player.bike) {
        const inEurope = player.z < 22 && player.x > 100 && !player.lying && !player.riding;
        if (!inEurope) park();
        else if (player.person.pose === 'none' || player.person.pose.startsWith('hold')) player.person.pose = 'bike';
        if (girl && girl.bike && girl.state !== 'with') { girl.bike = false; herBike.visible = false; }
      }
      // waffle
      if (wantWaffle && eat <= 0 && dist(player, 153.7, 15.0) < 1.2) {
        wantWaffle = false; eat = 3.2; wf.visible = true; wf.scale.setScalar(1); sfx.pop(); setTimeout(() => sfx.munch(), 500); setTimeout(() => sfx.munch(), 1700);
        if (girl && girl.state === 'with') { wf2.visible = true; wf2.scale.setScalar(1); girl.treat = 3.2; }
      }
      if (eat > 0) {
        eat -= dt; const k = Math.max(.15, eat / 3.2); wf.scale.x = k; wf2.scale.x = k;
        if (!player.lying && !player.riding) player.person.pose = 'eatR';
        if (girl) girl.treat = girl.state === 'with' ? eat : 0;
        if (eat <= 0) { wf.visible = wf2.visible = false; player.person.pose = 'none'; }
      }
      if (dist(player, 153.7, 15.0) > 6) wantWaffle = false;
    },
  };
}
