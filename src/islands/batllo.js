// Casa Batlló (Barcelona): fachada e interior, feitos a partir das fotos oficiais (casabatllo.es).
// Por fora: térreo e andar nobre de pedra com colunas de osso e vitrais redondos, fachada de mosaico claro com
// janelas de venezianas verdes e varandas em forma de máscara, o dorso do dragão (escamas e bolinhas) e a torre com a cruz.
// Por dentro (maquete sem teto numa ilhinha à parte): andar nobre, poço de luz, sótão e terraço.
import * as THREE from 'three';
import { box, at, mat } from '../util.js';
import { addBlocker, walkable } from '../world/map.js';
import { sfx } from '../audio/audio.js';

const cyl = (rt, rb, h, color, seg = 12, o) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(color, o)); m.castShadow = true; m.receiveShadow = true; return m; };
const ball = (r, color, o) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat(color, o)); m.castShadow = true; return m; };
const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

// mosaico (trencadís) claro com pontinhos azuis, verdes, rosa e dourados
const mosaic = (base = '#e9e7f0', n = 2600) => canvasTex(256, 384, (c, w, h) => {
  c.fillStyle = base; c.fillRect(0, 0, w, h);
  const cols = ['#4f8fd0', '#2f6fb8', '#7cc6a4', '#9fd0e6', '#e6a1c0', '#c9b7e8', '#e8c46a', '#5aa58a', '#ffffff'];
  for (let i = 0; i < n; i++) { c.fillStyle = cols[(i * 7) % cols.length]; c.globalAlpha = .35 + (i % 5) * .08; const x = (i * 73.3) % w, y = (i * 131.7) % h, r = 1 + (i % 3) * .8; c.beginPath(); c.ellipse(x, y, r * 1.3, r, i, 0, Math.PI * 2); c.fill(); }
  c.globalAlpha = 1;
});

// coluna em forma de osso: fina no meio, com nós (como uma tíbia)
function bone(h, r = .07) {
  const pts = [[r * 1.6, 0], [r * .9, h * .12], [r * 1.25, h * .2], [r * .75, h * .45], [r * 1.15, h * .62], [r * .8, h * .8], [r * 1.7, h]].map(([x, y]) => new THREE.Vector2(x, y));
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 10), mat('#ddd0b6')); m.castShadow = true; return m;
}

// varanda em forma de máscara: uma meia-casca creme com dois "olhos" vazados
function mask() {
  const g = new THREE.Group();
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(.34, .3, .3, 16, 1, true, -Math.PI / 2, Math.PI), mat('#ece4d2', { side: THREE.DoubleSide }));
  shell.castShadow = true; g.add(shell);
  at(box(.62, .05, .34, '#e2d8c2'), 0, -.15, -.12, g);
  for (const sx of [-.13, .13]) { const eye = new THREE.Mesh(new THREE.CircleGeometry(.075, 12), mat('#3b3a40')); eye.scale.set(1.3, .8, 1); eye.position.set(sx, .03, .34); g.add(eye); }
  return g;
}

// escamas do "dorso do dragão" (azul, verde e roxo furta-cor) e a fileira de bolinhas em cima
function dragonBack(len, h) {
  const g = new THREE.Group();
  const cols = ['#3f6f9a', '#4a8a80', '#5f5aa0', '#2f5f7a', '#6a8f6a'];
  for (let row = 0; row < 4; row++) for (let i = 0; i < Math.round(len / .32); i++) {
    const x = -len / 2 + i * .32 + (row % 2) * .16, y = h - row * .17, z = .1 + row * .18;
    const sc = new THREE.Mesh(new THREE.SphereGeometry(.17, 8, 6), mat(cols[(i + row) % cols.length], { roughness: .3, metalness: .2 }));
    sc.scale.set(1, .45, .8); sc.position.set(x, y + Math.sin(i * .5) * .06, z); sc.castShadow = true; g.add(sc);
  }
  const ridge = ['#7bbf4a', '#9fd05a', '#e0b13a', '#e48a3a', '#d8643a'];
  for (let i = 0; i < Math.round(len / .3); i++) at(ball(.11, ridge[Math.floor(i / Math.round(len / .3) * ridge.length)]), -len / 2 + .1 + i * .3, h + .14 + Math.sin(i * .5) * .06, .05, g);
  at(box(len, .06, .1, '#c8643a'), 0, h - .7, .72, g);                                         // borda alaranjada embaixo das escamas
  return g;
}

// torre redonda com bulbo e a cruz de quatro braços
function tower(h) {
  const g = new THREE.Group();
  const t = new THREE.Mesh(new THREE.CylinderGeometry(.3, .34, h, 16), new THREE.MeshStandardMaterial({ map: mosaic('#e8dcc0', 500), roughness: .6 })); t.position.y = h / 2; t.castShadow = true; g.add(t);
  at(ball(.32, '#d9c48a', { roughness: .4 }), 0, h + .2, 0, g).scale.set(1, .85, 1);
  at(cyl(.05, .06, .45, '#e6dcc8', 8), 0, h + .62, 0, g);
  for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const arm = box(.26, .07, .07, '#e6dcc8'); arm.position.set(x * .13, h + .86, z * .13); arm.rotation.y = z ? Math.PI / 2 : 0; g.add(arm); at(ball(.05, '#e6dcc8'), x * .27, h + .86, z * .27, g); }
  at(ball(.06, '#e6dcc8'), 0, h + 1.05, 0, g);
  return g;
}

/* ================= por fora ================= */
export function batlloOutside(scene) {
  const g = new THREE.Group(), W = 4.4, D = 2.6, F = D / 2;
  const stone = '#ddd0b6';
  // térreo e andar nobre de pedra (com a galeria saliente)
  at(box(W, 1.0, D, stone, .05), 0, .5, 0, g);
  for (let i = 0; i < 4; i++) { const x = -1.5 + i; at(box(.62, .72, .06, '#4a3a30', .25), x, .4, F + .01, g); }
  at(box(W - .2, 1.05, .45, stone, .12), 0, 1.5, F + .18, g);                                   // galeria do andar nobre
  for (let i = 0; i < 6; i++) { const b = bone(1.0); b.position.set(-1.8 + i * .72, 1.0, F + .44); g.add(b); }
  for (let i = 0; i < 5; i++) at(box(.58, .55, .04, '#8fa88f', .05, { roughness: .3 }), -1.44 + i * .72, 1.4, F + .41, g);
  for (let i = 0; i < 12; i++) { const d = new THREE.Mesh(new THREE.CircleGeometry(.08, 12), mat(['#3f7fc0', '#5aa58a', '#8a6ac0', '#9fd0e6'][i % 4], { emissive: '#1d3a5a', emissiveIntensity: .2 })); d.position.set(-1.65 + i * .3, 1.8, F + .42); g.add(d); }
  // andares de cima: mosaico
  const facadeTex = mosaic();
  const upper = new THREE.Mesh(new THREE.BoxGeometry(W, 3.6, D), [mat('#e4e6f0'), mat('#e4e6f0'), mat('#e4e6f0'), mat('#e4e6f0'), new THREE.MeshStandardMaterial({ map: facadeTex, roughness: .55 }), mat('#e4e6f0')]);
  upper.position.y = 2.05 + 1.8; upper.castShadow = upper.receiveShadow = true; g.add(upper);
  for (let fl = 0; fl < 4; fl++) for (let k = 0; k < 3; k++) {
    const x = -1.35 + k * 1.35, y = 2.45 + fl * .82, small = fl === 3;
    at(box(small ? .38 : .5, small ? .4 : .55, .05, '#d8ccb0', .04), x, y, F + .01, g);     // moldura de pedra
    at(box(small ? .3 : .4, small ? .32 : .46, .06, '#3e5a54', .03), x, y, F + .02, g);      // vidro escuro
    for (const sx of [-1, 1]) at(box(.12, small ? .32 : .46, .04, '#4f7f6a', .02), x + sx * (small ? .22 : .28), y, F + .04, g);   // venezianas verdes
    if (fl < 3 && (k !== 1 || fl > 0)) { const m = mask(); m.position.set(x, y - .4, F + .02); g.add(m); }
  }
  // coroa: dorso do dragão por cima de tudo e a torre com a cruz à esquerda
  const back = dragonBack(W - .6, 6.05); back.position.set(.3, 0, F - .7); g.add(back);
  // telhado curvo (o dorso), coberto de escamas furta-cor
  const scales = canvasTex(256, 128, (c, w, h) => { const cols = ['#3f6f9a', '#4a8a80', '#5f5aa0', '#2f5f7a', '#6a8f6a', '#7a6ab0']; c.fillStyle = '#2f4f6a'; c.fillRect(0, 0, w, h); for (let j = 0; j < 9; j++) for (let i = 0; i < 18; i++) { c.fillStyle = cols[(i * 3 + j) % cols.length]; c.beginPath(); c.ellipse(i * 15 + (j % 2) * 7, j * 15, 8, 9, 0, 0, Math.PI); c.fill(); c.strokeStyle = 'rgba(255,255,255,.25)'; c.stroke(); } });
  const hump = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, W - .35, 24, 1, false, 0, Math.PI), new THREE.MeshStandardMaterial({ map: scales, roughness: .35, metalness: .15 }));
  hump.rotation.z = Math.PI / 2; hump.scale.set(1, 1, .9); hump.position.set(.17, 5.6, -.15); hump.castShadow = true; g.add(hump);
  const tw = tower(1.6); tw.position.set(-1.85, 5.65, F - .45); g.add(tw);
  const crown = mask(); crown.scale.setScalar(.8); crown.position.set(0, 5.75, F + .04); g.add(crown);  // varandinha do alto
  g.position.set(171, 0, 6.4); scene.add(g); return g;
}

/* ================= por dentro =================
   Maquete sem teto numa ilhinha à parte no mar (x 148 a 180, z 41 a 59), como um tour pela casa:
   embaixo (perto da câmera): saguão com a escada de madeira, andar nobre (com o escritório e a lareira-cogumelo)
   e a sala de jantar com o pátio interno; em cima: poço de luz, sótão e terraço. */
const X0 = 148, Z0 = 41, X1 = 180, Z1 = 59;
export const BATLLO_BOUNDS = { X0, Z0, X1, Z1 };

export function setupBatlloInside({ scene, ui, player, girl, building }) {
  const g = new THREE.Group(); scene.add(g);
  const segs = [], rects = [], circles = [];
  const floor = (x0, z0, x1, z1, mtl) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, .03, z1 - z0), mtl); m.position.set((x0 + x1) / 2, .085, (z0 + z1) / 2); m.receiveShadow = true; g.add(m); return m; };
  // parede (com colisão); vários segmentos com vãos = portas
  const wall = (x0, z0, x1, z1, h = .5, m = '#f1ece2', collide = true) => {
    const len = Math.hypot(x1 - x0, z1 - z0), w = new THREE.Mesh(new THREE.BoxGeometry(len + .12, h, .14), typeof m === 'string' ? mat(m) : m);
    w.position.set((x0 + x1) / 2, h / 2 + .08, (z0 + z1) / 2); w.rotation.y = -Math.atan2(z1 - z0, x1 - x0); w.castShadow = true; w.receiveShadow = true; g.add(w);
    if (collide) segs.push([x0, z0, x1, z1]); return w;
  };
  const rep = (t, x, y) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); return t; };

  /* ---------- texturas ---------- */
  const parquet = rep(canvasTex(128, 128, (c) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#b5793e' : '#c78c50'; c.fillRect(i * 16, j * 16, 16, 16); c.fillStyle = 'rgba(0,0,0,.1)'; if ((i + j) % 2) c.fillRect(i * 16 + 7, j * 16, 1, 16); else c.fillRect(i * 16, j * 16 + 7, 16, 1); } }), 12, 9);
  const marble = rep(canvasTex(128, 128, (c) => { c.fillStyle = '#ece8e0'; c.fillRect(0, 0, 128, 128); c.strokeStyle = 'rgba(120,120,130,.35)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(0, i * 15); c.bezierCurveTo(40, i * 15 + 10, 80, i * 15 - 12, 128, i * 15 + 5); c.stroke(); } }), 4, 4);
  const checker = rep(canvasTex(128, 128, (c) => { c.fillStyle = '#f2efe8'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#2b2b30'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.save(); c.translate(i * 16 + 8, j * 16 + 8); c.rotate(Math.PI / 4); c.fillRect(-3, -3, 6, 6); c.restore(); } }), 8, 6);
  const terra = rep(canvasTex(64, 64, (c) => { c.fillStyle = '#c98458'; c.fillRect(0, 0, 64, 64); c.fillStyle = '#a86a44'; for (let i = 0; i <= 4; i++) { c.fillRect(i * 16, 0, 1, 64); c.fillRect(0, i * 16, 64, 1); } }), 10, 7);
  const hydraulic = rep(canvasTex(128, 128, (c) => { c.fillStyle = '#efe3c8'; c.fillRect(0, 0, 128, 128); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * 32 + 16, y = j * 32 + 16; c.fillStyle = '#c9822e'; c.beginPath(); c.arc(x, y, 9, 0, Math.PI * 2); c.fill(); c.fillStyle = '#4f8a5a'; for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(x + Math.cos(k * Math.PI / 2) * 12, y + Math.sin(k * Math.PI / 2) * 12, 5, 2.5, k * Math.PI / 2, 0, Math.PI * 2); c.fill(); } } }), 5, 5);
  const blueDiamonds = (dark, light, rows = 16) => canvasTex(128, 256, (c) => {
    for (let j = 0; j < rows; j++) for (let i = 0; i < 8; i++) {
      const col = new THREE.Color(dark).lerp(new THREE.Color(light), j / (rows - 1));        // escuro em cima, claro embaixo
      c.fillStyle = (i + j) % 3 === 0 ? '#ffffff' : '#' + col.getHexString(); c.save(); c.translate(i * 16 + 8, j * 16 + 8); c.rotate(Math.PI / 4); c.fillRect(-7, -7, 14, 14); c.restore();
    }
  });
  const lightwell = new THREE.MeshStandardMaterial({ map: blueDiamonds('#1f4f9a', '#cfe8f6'), roughness: .3 });
  const lobbyTiles = new THREE.MeshStandardMaterial({ map: blueDiamonds('#5f8fca', '#e9f1f8', 10), roughness: .35 });

  /* ================= SAGUÃO (x 148-156, z 50-59) ================= */
  floor(148, 50, 156, 59, new THREE.MeshStandardMaterial({ map: marble, roughness: .4 }));
  wall(148, 50, 148, 54.2, .7, '#e6dccb'); wall(148, 55.6, 148, 59, .7, '#e6dccb');                       // parede oeste com a porta da rua
  const door = new THREE.Group(); at(box(.1, 1.0, 1.25, '#7a5233', .04), 0, .58, 0, door); at(ball(.045, '#e0b13a'), .07, .58, .4, door); at(door, 148.05, 0, 54.9, g);
  wall(148, 50, 151.5, 50, 1.7, lobbyTiles); wall(153.1, 50, 156, 50, 1.7, lobbyTiles);                  // parede de azulejos com a passagem para o poço de luz
  for (const x of [149.3, 155]) { const t = new THREE.Mesh(new THREE.SphereGeometry(.42, 16, 10), mat('#c9a86a', { transparent: true, opacity: .75, roughness: .2 })); t.scale.set(1.2, .55, .5); t.position.set(x, 1.95, 50.15); g.add(t); }   // claraboias de "casco de tartaruga"
  wall(148, 59, 156, 59, .45, '#ddd0b6');
  wall(156, 50, 156, 59, .9, '#e6dccb');                                                               // o andar nobre fica em cima: sobe pela escada
  // escada de madeira com o corrimão em forma de espinha (subindo para o norte)
  const stairs = new THREE.Group(); g.add(stairs);
  for (let i = 0; i < 9; i++) at(box(2.0, .1 + i * .13, .45, i % 2 ? '#8a5a32' : '#9a6a3a', .02), 154.85, (.1 + i * .13) / 2 + .08, 54.4 - i * .45, stairs);
  rects.push([153.85, 50.55, 155.85, 54.65]);
  for (let i = 0; i < 18; i++) { const z = 54.5 - i * .22, y = .75 + i * .065; at(ball(.06, '#6b3f22'), 153.8, y, z, stairs); at(cyl(.025, .03, y - .1, '#7a4a2a', 6), 153.8, (y - .1) / 2 + .08, z, stairs); }   // "vértebras" do corrimão
  at(box(.7, .9, .06, '#e2d6bf', .2), 150.5, .53, 58.85, g);                                              // grade da entrada (detalhe)

  /* ================= ANDAR NOBRE (x 156-168, z 50-59) ================= */
  floor(156, 50, 168, 59, new THREE.MeshStandardMaterial({ map: parquet, roughness: .65 }));
  wall(156, 50, 168, 50, 1.5, '#ece2d0');                                                              // parede norte com as portas de carvalho
  for (const x of [158.3, 165.4]) {                                                                       // portas de carvalho com vidrinhos coloridos
    at(box(1.7, 1.35, .06, '#a8743e', .1), x, .76, 50.1, g);
    for (let i = 0; i < 9; i++) { const d = new THREE.Mesh(new THREE.CircleGeometry(.07 + (i % 3) * .02, 12), mat(['#4f8fd0', '#e8c46a', '#7cc6a4', '#e6a1c0', '#9fd0e6'][i % 5], { emissive: '#3a4a5a', emissiveIntensity: .35 })); d.position.set(x - .6 + i * .15, 1.02 + Math.sin(i) * .14, 50.15); g.add(d); }
    for (const sx of [-.42, .42]) at(box(.05, 1.2, .07, '#7a4a2a'), x + sx, .7, 50.14, g);
  }
  for (let i = 0; i < 22; i++) { const w = new THREE.Mesh(new THREE.SphereGeometry(.16, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat('#e7dcc6')); w.scale.set(1.6, .5, 1); w.position.set(156.3 + i * .55, 1.58 + Math.sin(i * .8) * .07, 50.12); g.add(w); }   // teto ondulado lembrado na sanca
  wall(168, 50, 168, 53, .9, '#ece2d0'); wall(168, 54.6, 168, 59, .9, '#ece2d0');                         // passagem para a sala de jantar
  // galeria: a janela grande sobre o Passeig de Gràcia (colunas de osso, vidros, vitrais redondos)
  wall(156, 59, 168, 59, .3, '#ddd0b6');
  for (let i = 0; i < 9; i++) { const b = bone(1.15, .06); b.position.set(156.6 + i * 1.35, .1, 58.85); g.add(b); }
  for (let i = 0; i < 8; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(1.15, .7, .04), mat('#d6e8ef', { transparent: true, opacity: .45, roughness: .1 })); p.position.set(157.27 + i * 1.35, .78, 58.88); g.add(p); at(box(1.15, .05, .06, '#a8743e'), 157.27 + i * 1.35, .42, 58.88, g); }
  for (let i = 0; i < 34; i++) { const d = new THREE.Mesh(new THREE.CircleGeometry(.09, 12), mat(['#3f7fc0', '#5aa58a', '#8a6ac0', '#9fd0e6', '#e8c46a'][i % 5], { emissive: '#1d3a5a', emissiveIntensity: .3 })); d.position.set(156.4 + i * .34, 1.3 + Math.sin(i * .7) * .05, 58.9); g.add(d); }
  // escritório do Sr. Batlló, separado por uma parede baixa ondulada, com a lareira em forma de cogumelo
  for (let i = 0; i < 6; i++) wall(159.6, 50 + i * .55, 159.6 + Math.sin(i) * .08, 50 + (i + 1) * .55, .55, '#e7dcc6');
  const shroom = new THREE.Mesh(new THREE.SphereGeometry(.95, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat('#e2d2b2', { side: THREE.DoubleSide })); shroom.scale.set(1, 1.2, .75); shroom.position.set(157.4, .08, 51.0); shroom.castShadow = true; g.add(shroom);
  const opening = new THREE.Mesh(new THREE.CircleGeometry(.45, 16, 0, Math.PI), mat('#2a1d18')); opening.position.set(157.4, .1, 51.72); g.add(opening);
  const fire = new THREE.Mesh(new THREE.ConeGeometry(.15, .38, 8), mat('#ffb347', { emissive: '#ff7a1a', emissiveIntensity: 1.4 })); fire.position.set(157.4, .3, 51.4); g.add(fire);
  for (const x of [156.75, 158.05]) at(box(.32, .24, .5, '#c9b48e', .05), x, .2, 51.55, g);
  rects.push([156.3, 50.1, 158.5, 51.9]);
  at(box(1.0, .06, .55, '#8a5a36', .02), 158.4, .62, 53.2, g); at(box(.4, .45, .4, '#6b4a30', .06), 158.4, .3, 53.75, g); rects.push([157.85, 52.9, 158.95, 53.5]);   // escrivaninha
  // sala: sofá da época, mesinha redonda e um lustre de cristal pendurado
  at(box(1.8, .42, .7, '#8a5a6a', .14), 164, .29, 56.9, g); at(box(1.8, .5, .14, '#7a4a5a', .07), 164, .58, 57.28, g); rects.push([163.1, 56.55, 164.9, 57.35]);
  at(cyl(.45, .45, .05, '#8a5a36', 18), 164, .52, 55.4, g); at(cyl(.05, .05, .44, '#6b4a30', 8), 164, .3, 55.4, g); circles.push([164, 55.4, .47]);
  const chand = new THREE.Group(); for (let r = 0; r < 3; r++) for (let k = 0; k < 10 - r * 3; k++) { const a = k / (10 - r * 3) * Math.PI * 2; at(new THREE.Mesh(new THREE.OctahedronGeometry(.07), mat('#ffffff', { emissive: '#fff3c4', emissiveIntensity: .6, roughness: .1 })), Math.cos(a) * (.45 - r * .14), -r * .14, Math.sin(a) * (.45 - r * .14), chand); }
  at(cyl(.012, .012, 1.0, '#9a8a6a', 4), 0, .5, 0, chand); at(chand, 162.2, 2.15, 54.2, g);

  /* ================= SALA DE JANTAR E PÁTIO (x 168-180, z 50-59) ================= */
  floor(168, 50, 173.2, 59, new THREE.MeshStandardMaterial({ map: parquet, roughness: .65 }));
  floor(173.2, 50, 180, 59, new THREE.MeshStandardMaterial({ map: hydraulic, roughness: .7 }));
  wall(168, 50, 173.2, 50, 1.4, '#ece2d0');
  wall(173.2, 50, 173.2, 53.6, .55, mat('#cfe3ec', { transparent: true, opacity: .55 })); wall(173.2, 55.4, 173.2, 59, .55, mat('#cfe3ec', { transparent: true, opacity: .55 }));   // vidraça para o pátio
  wall(168, 59, 180, 59, .35, '#ddd0b6'); wall(180, 50, 180, 59, .45, '#ddd0b6');
  at(box(2.4, .07, 1.1, '#7a4a2a', .03), 170.6, .78, 55, g); at(cyl(.12, .2, .7, '#6b3f22', 8), 170.6, .43, 55, g);
  for (const [x, z] of [[169.7, 54.2], [170.6, 54.2], [171.5, 54.2], [169.7, 55.8], [170.6, 55.8], [171.5, 55.8]]) { at(box(.42, .5, .42, '#8a5a36', .08), x, .33, z, g); at(box(.42, .5, .08, '#7a4a2a', .03), x, .75, z + (z < 55 ? -.18 : .18), g); }
  rects.push([169.3, 53.9, 171.9, 56.1]);
  // pátio: jardineiras de trencadís, pérgola e a fachada de trás (jardim vertical com varandas onduladas)
  const backFacade = wall(173.2, 50, 180, 50, 2.6, '#f4f1ea');
  for (let fl = 0; fl < 3; fl++) for (let k = 0; k < 3; k++) {
    const x = 174.3 + k * 2.2, y = .7 + fl * .75;
    at(box(1.2, .5, .05, '#3e5a54', .04), x, y, 50.16, g);
    const rail = new THREE.Mesh(new THREE.TorusGeometry(.6, .03, 6, 14, Math.PI), mat('#ffffff')); rail.rotation.x = Math.PI / 2; rail.position.set(x, y - .28, 50.2); g.add(rail);
    for (let p = 0; p < 4; p++) at(ball(.08, ['#3f8a45', '#5aa856', '#e45d8f', '#c04f9a'][(p + k + fl) % 4]), x - .45 + p * .3, y - .2, 50.3, g);
  }
  void backFacade;
  const planterMat = new THREE.MeshStandardMaterial({ map: mosaic('#e8c88a', 900), roughness: .5 });
  for (const [x, z] of [[174.2, 51.2], [179, 51.2], [174.2, 58], [179, 58]]) { const p = new THREE.Mesh(new THREE.BoxGeometry(1.0, .55, .7), planterMat); p.position.set(x, .36, z); p.castShadow = true; g.add(p); for (let k = 0; k < 4; k++) at(ball(.2, k % 2 ? '#3f8a45' : '#4c9a4d'), x - .3 + k * .2, .75, z, g); rects.push([x - .5, z - .35, x + .5, z + .35]); }
  for (const [x, z] of [[175.5, 53.6], [178.4, 53.6], [175.5, 56.4], [178.4, 56.4]]) { at(cyl(.06, .06, 1.9, '#8a6a4a', 6), x, 1.03, z, g); circles.push([x, z, .1]); }
  for (let i = 0; i < 8; i++) at(box(3.3, .05, .1, '#9a7a52'), 176.95, 1.98, 53.6 + i * .4, g);
  at(box(3.5, .03, 3.4, '#5aa856', .01, { transparent: true, opacity: .55 }), 176.95, 2.05, 55, g);     // trepadeira da pérgola

  /* ================= POÇO DE LUZ (x 148-156, z 41-50) ================= */
  floor(148, 41, 156, 50, mat('#d9dde2'));
  const tall = (x0, z0, x1, z1) => wall(x0, z0, x1, z1, 2.8, lightwell);
  tall(148, 41, 156, 41); tall(148, 41, 148, 50);
  for (let fl = 0; fl < 3; fl++) for (const x of [149.6, 152, 154.4]) {                                     // janelas: maiores embaixo, menores em cima
    const s = 1 - fl * .28; at(box(.8 * s, .9 * s, .05, '#8a6a3a', .05), x, .65 + fl * .85, 41.1, g); at(box(.62 * s, .7 * s, .06, '#cfe3ec', .03), x, .65 + fl * .85, 41.12, g);
  }
  for (let fl = 0; fl < 3; fl++) for (const z of [43, 46.5]) { const s = 1 - fl * .28; at(box(.05, .9 * s, .8 * s, '#8a6a3a', .05), 148.1, .65 + fl * .85, z, g); at(box(.06, .7 * s, .62 * s, '#cfe3ec', .03), 148.12, .65 + fl * .85, z, g); }
  wall(156, 41, 156, 50, .55, '#ece2d0');
  const lift = new THREE.Group();
  at(box(1.3, 2.3, 1.3, '#7a4a2a', .06), 0, 1.23, 0, lift);
  for (const [x, z, ry] of [[0, .66, 0], [0, -.66, 0], [.66, 0, Math.PI / 2], [-.66, 0, Math.PI / 2]]) { const p = box(.85, 1.4, .03, '#cfe3ec', .03, { transparent: true, opacity: .55 }); p.position.set(x, 1.25, z); p.rotation.y = ry; lift.add(p); }
  at(box(1.42, .1, 1.42, '#5a3a22'), 0, 2.43, 0, lift); at(ball(.08, '#e0b13a'), 0, 2.55, 0, lift);
  at(lift, 152, 0, 45.6, g); rects.push([151.35, 44.95, 152.65, 46.25]);
  for (let i = 0; i < 5; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(.45, .025, 6, 12, Math.PI), mat('#f4f1ea')); r.position.set(149.2 + i * 1.6, .45, 49.9); g.add(r); }   // grade ondulada branca

  /* ================= SÓTÃO (x 156-168, z 41-50): arcos catenários brancos ================= */
  floor(156, 41, 168, 50, new THREE.MeshStandardMaterial({ map: checker, roughness: .5 }));
  wall(156, 41, 168, 41, .55, '#fbf9f4');
  wall(168, 41, 168, 44.6, .55, '#fbf9f4'); wall(168, 46.2, 168, 50, .55, '#fbf9f4');                     // passagem para o terraço
  for (let i = 0; i < 7; i++) {
    const x = 157.3 + i * 1.5, pts = [];   // a porta do andar nobre fica entre dois arcos
    for (let k = 0; k <= 28; k++) { const u = k / 28, z = 41.5 + u * 8.0, s = (u - .5) * 2; pts.push(new THREE.Vector3(x, .1 + 2.5 * (Math.cosh(1.3) - Math.cosh(1.3 * s)) / (Math.cosh(1.3) - 1), z)); }   // arco catenário
    const arch = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, .12, 6), mat('#fbf9f4')); arch.castShadow = true; g.add(arch);
    circles.push([x, 41.6, .2], [x, 49.4, .2]);
  }
  at(box(1.4, .06, .65, '#a8743e', .02), 161.8, .56, 45.6, g); for (const [x, z] of [[161.25, 45.4], [162.35, 45.4], [161.25, 45.8], [162.35, 45.8]]) at(box(.06, .46, .06, '#8a5a36'), x, .31, z, g);
  rects.push([161.05, 45.22, 162.55, 45.98]);

  /* ================= TERRAÇO (x 168-180, z 41-50) ================= */
  floor(168, 41, 180, 50, new THREE.MeshStandardMaterial({ map: terra, roughness: .8 }));
  wall(168, 41, 180, 41, .4, '#c98458'); wall(180, 41, 180, 50, .4, '#c98458');
  const db = dragonBack(10.6, .75); db.position.set(174, 0, 41.25); g.add(db);
  const hump = new THREE.Mesh(new THREE.CylinderGeometry(.7, .7, 10.6, 18, 1, false, 0, Math.PI), mat('#3f6f9a', { roughness: .35 })); hump.rotation.z = Math.PI / 2; hump.scale.set(1, 1, .6); hump.position.set(174, .1, 41.2); g.add(hump);
  const chim = (cx, cz, n) => {
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, x = cx + Math.cos(a) * .3, z = cz + Math.sin(a) * .3;
      const c = new THREE.Mesh(new THREE.CylinderGeometry(.13, .19, 1.6, 8), new THREE.MeshStandardMaterial({ map: mosaic(['#e8dcc0', '#cfe0e8', '#e6d4e8'][i % 3], 300), roughness: .5 }));
      c.position.set(x, .88, z); c.rotation.y = i; c.castShadow = true; g.add(c);
      at(ball(.16, ['#5aa58a', '#e48a3a', '#4f8fd0', '#e6a1c0'][i % 4]), x, 1.75, z, g); at(cyl(.03, .07, .26, '#3a3a40', 6), x, 1.98, z, g);
    }
    at(cyl(.42, .55, .25, '#f4f1ea', 12), cx, .2, cz, g); circles.push([cx, cz, .6]);
  };
  chim(170.4, 43.2, 4); chim(174.2, 43, 3); chim(177.6, 44.6, 4); chim(171.6, 47.6, 3);
  const tw = tower(1.5); tw.position.set(178.9, .08, 42.2); g.add(tw); circles.push([178.9, 42.2, .42]);
  for (const x of [175.2, 176.6]) { at(box(.9, 1.3, .9, '#f4f1ea', .2), x, .73, 48.6, g); at(box(.4, .8, .05, '#f4f1ea', .1), x, .48, 49.08, g); rects.push([x - .45, 48.15, x + .45, 49.05]); }   // casinhas brancas da saída do terraço

  /* ================= ANDARES: escada (térreo ↔ andar nobre) e elevador (todos) ================= */
  // chegada da escada no andar nobre: o vão com os últimos degraus e o corrimão de espinha
  const down = new THREE.Group(); g.add(down);
  at(box(.85, .03, 1.8, '#2a1d18'), 156.55, .1, 56.5, down);
  for (let i = 0; i < 4; i++) at(box(.2, .05, 1.6, i % 2 ? '#8a5a32' : '#9a6a3a', .01), 156.9 - i * .2, .1 - i * .012, 56.5, down);
  for (let i = 0; i < 9; i++) { const z = 55.6 + i * .225; at(ball(.06, '#6b3f22'), 156.55, .72 + Math.sin(i * .7) * .04, z, down); }
  for (const z of [55.6, 57.4]) at(cyl(.025, .03, .6, '#7a4a2a', 6), 156.55, .4, z, down);
  rects.push([156.1, 55.55, 157.0, 57.45]);
  // elevador de madeira: o grande do poço de luz e um igual, menor, no andar nobre e no sótão
  const liftN = lift.clone(); liftN.scale.setScalar(.7); liftN.position.set(166.9, 0, 51.2); g.add(liftN); rects.push([166.45, 50.75, 167.35, 51.65]);
  const liftA = lift.clone(); liftA.scale.setScalar(.7); liftA.position.set(158.05, 0, 46.6); g.add(liftA); rects.push([157.6, 46.15, 158.5, 47.05]);
  // parapeito baixo na frente do sótão e do terraço (no andar de cima a parede alta do andar nobre some)
  const parapet = wall(156, 50, 180, 50, .25, '#fbf9f4', false);

  /* ---------- escuridão em volta, legendas ---------- */
  const vm = new THREE.MeshBasicMaterial({ color: '#15171d' }), voidG = new THREE.Group(), R = 70;
  for (const [cx, cz, w, d] of [[(X0 + X1) / 2, Z0 - R / 2, X1 - X0 + 2 * R, R], [(X0 + X1) / 2, Z1 + R / 2, X1 - X0 + 2 * R, R], [X0 - R / 2, (Z0 + Z1) / 2, R, Z1 - Z0], [X1 + R / 2, (Z0 + Z1) / 2, R, Z1 - Z0]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, .02, d), vm); m.position.set(cx, .06, cz); voidG.add(m); }
  voidG.visible = false; scene.add(voidG);
  const labels = [];
  for (const [t, x, y, z, f] of [['Lobby', 151.8, 2.4, 57, 0], ['Noble Floor', 162.8, 2.6, 54.5, 1], ["Mr. Batlló's Office", 157.6, 2.0, 52.2, 1], ['Dining Room', 170.6, 1.9, 55, 1], ['Inner Courtyard', 176.9, 2.6, 55, 1], ['Light Well', 152, 3.3, 45.6, 0], ['Attic', 162, 3.0, 45.6, 2], ['Rooftop', 174, 2.6, 45.6, 2],
    ['Exit · back to the street', 148.2, 1.6, 54.9, 0], ['Stairs · up to the Noble Floor', 154.85, 1.9, 52.6, 0], ['Stairs · down to the Lobby', 156.55, 1.3, 56.5, 1], ['Lift', 152, 3.0, 46.3, 0], ['Lift', 166.9, 2.0, 51.2, 1], ['Lift', 158.05, 2.0, 46.6, 2]]) labels.push({ it: ui.label(t, new THREE.Vector3(x, y, z), { range: 8 }), f });

  /* ---------- paredes e móveis duros + caminho fino lá dentro ---------- */
  const segD = (x, z, [ax, az, bx, bz]) => { const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz; let k = L ? ((x - ax) * dx + (z - az) * dz) / L : 0; k = Math.max(0, Math.min(1, k)); return Math.hypot(x - ax - dx * k, z - az - dz * k); };
  const blocked = (x, z, r, slack = 0) => {
    if (x < X0 - 1 || x > X1 + 1 || z < Z0 - 1 || z > Z1 + 1) return false;
    for (const sg of segs) if (segD(x, z, sg) < r + .07 + slack) return true;
    const q = r + slack; for (const [x0, z0, x1, z1] of rects) if (x > x0 - q && x < x1 + q && z > z0 - q && z < z1 + q) return true;
    for (const [cx, cz, cr] of circles) if (Math.hypot(x - cx, z - cz) < cr + q) return true;
    return false;
  };
  addBlocker(blocked);
  const CELL = .2, GW = Math.ceil((X1 - X0) / CELL), GH = Math.ceil((Z1 - Z0) / CELL), free = new Uint8Array(GW * GH);
  for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const x = X0 + (i + .5) * CELL, z = Z0 + (j + .5) * CELL; free[j * GW + i] = walkable(x, z) && !blocked(x, z, .22, .07) ? 1 : 0; }
  const cellOf = (x, z) => [Math.max(0, Math.min(GW - 1, Math.floor((x - X0) / CELL))), Math.max(0, Math.min(GH - 1, Math.floor((z - Z0) / CELL)))];
  const nearestFree = (i, j) => { for (let r = 0; r < 16; r++) for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) { if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue; const a = i + di, b = j + dj; if (a >= 0 && b >= 0 && a < GW && b < GH && free[b * GW + a]) return [a, b]; } return null; };
  function findPath(sx, sz, tx, tz) {
    const s0 = nearestFree(...cellOf(sx, sz)), g0 = nearestFree(...cellOf(tx, tz)); if (!s0 || !g0) return null;
    const N = GW * GH, cost = new Float32Array(N).fill(Infinity), from = new Int32Array(N).fill(-1), done = new Uint8Array(N), open = [];
    const id = (i, j) => j * GW + i, goal = id(...g0), h = (i, j) => Math.hypot(i - g0[0], j - g0[1]);
    cost[id(...s0)] = 0; open.push([h(...s0), id(...s0)]);
    while (open.length) {
      let bi = 0; for (let k = 1; k < open.length; k++) if (open[k][0] < open[bi][0]) bi = k;
      const [, n] = open.splice(bi, 1)[0]; if (done[n]) continue; done[n] = 1; if (n === goal) break;
      const i = n % GW, j = (n - i) / GW;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue; const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= GW || b >= GH || !free[id(a, b)]) continue;
        if (di && dj && (!free[id(i + di, j)] || !free[id(i, j + dj)])) continue;
        const c = cost[n] + (di && dj ? 1.414 : 1); if (c < cost[id(a, b)]) { cost[id(a, b)] = c; from[id(a, b)] = n; open.push([c + h(a, b), id(a, b)]); }
      }
    }
    if (from[goal] < 0 && goal !== id(...s0)) return null;
    const pts = []; for (let n = goal; n !== -1 && n !== id(...s0); n = from[n]) { const i = n % GW; pts.push({ x: X0 + (i + .5) * CELL, z: Z0 + ((n - i) / GW + .5) * CELL }); }
    pts.reverse();
    const out = []; for (let k = 0; k < pts.length; k++) { const a = out[out.length - 1], b = pts[k], c = pts[k + 1]; if (a && c && Math.abs((b.x - a.x) * (c.z - b.z) - (b.z - a.z) * (c.x - b.x)) < 1e-6) continue; out.push(b); }
    return out.length ? out : null;
  }

  /* ---------- entrar e sair ---------- */
  const OUT_DOOR = { x: 171, z: 9.7 }, IN_SPOT = { x: 149.0, z: 54.9 }, EXIT_TO = { x: 148.7, z: 54.9 };
  let busy = false, want = null;
  const go = (x, z, heading) => {
    const fade = document.getElementById('fade');
    if (busy) return; busy = true; player.lock(1.2); player.path = null; if (fade) fade.classList.add('on'); sfx.pop();
    setTimeout(() => { player.x = x; player.z = z; player.heading = heading; player.lying = null; if (girl && girl.state === 'with') { girl.npc.x = x + .5; girl.npc.z = z; } }, 380);
    setTimeout(() => { if (fade) fade.classList.remove('on'); busy = false; }, 760);
  };
  const inside = () => player.x > X0 - 1 && player.x < X1 + 1 && player.z > Z0 - 1 && player.z < Z1 + 1;
  // três andares: 0 térreo (saguão + poço de luz), 1 andar nobre (salas, jantar, pátio), 2 em cima (sótão + terraço).
  // Só o andar em que o Angelo está aparece; os outros ficam escuros.
  const FL = [[148, 41, 156, 59], [156, 50, 180, 59], [156, 41, 180, 50]];
  const FLOOR_NAME = ['Ground Floor', 'Noble Floor', 'Attic & Rooftop'];
  const floorAt = (x, z) => x < 156 ? 0 : z >= 50 ? 1 : 2;
  const bb = new THREE.Box3(), cv = new THREE.Vector3();
  const parts = [...g.children].map(o => {
    if (o === parapet) return { o, f: [2] };
    bb.setFromObject(o).getCenter(cv);
    if (Math.abs(cv.z - 50) < .25 && cv.x > 156.2) return { o, f: [1] };   // parede alta entre o andar nobre e o sótão: só do andar nobre
    return { o, f: FL.map(([a, b, c, d], i) => cv.x > a - .25 && cv.x < c + .25 && cv.z > b - .25 && cv.z < d + .25 ? i : -1).filter(i => i >= 0) };
  });
  const covers = FL.map(([a, b, c, d]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(c - a, .02, d - b), vm); m.position.set((a + c) / 2, .13, (b + d) / 2); m.visible = false; scene.add(m); return m; });
  let shown = -1;
  const showFloor = (f) => {
    if (f === shown) return; shown = f;
    for (const p of parts) p.o.visible = f < 0 || p.f.includes(f);
    covers.forEach((c, i) => { c.visible = f >= 0 && i !== f; });
    for (const l of labels) l.it.el.style.display = f < 0 || l.f === f ? '' : 'none';
  };
  // pontos de chegada de cada andar (na frente do elevador / da escada)
  const LIFT_AT = [{ x: 152, z: 46.7 }, { x: 166.9, z: 52.1 }, { x: 158.05, z: 47.55 }];
  const STAIR_LOW = { x: 154.85, z: 55.25 }, STAIR_TOP = { x: 157.55, z: 56.5 };
  const choice = document.getElementById('choice');
  let menuAt = null;
  const closeMenu = () => { if (menuAt) { menuAt = null; choice.classList.remove('on'); } };
  const openLift = (f) => {
    menuAt = LIFT_AT[f]; sfx.pop();
    choice.innerHTML = '<h2>Lift · which floor?</h2>';
    for (const k of [2, 1, 0]) {
      if (k === f) continue;
      const b = document.createElement('button'); b.textContent = FLOOR_NAME[k];
      b.onclick = () => { closeMenu(); sfx.bell(); go(LIFT_AT[k].x, LIFT_AT[k].z, 0); };
      choice.append(b);
    }
    choice.classList.add('on');
  };
  // porta da rua: um arco escuro na frente do térreo, com a plaquinha
  const outDoor = new THREE.Mesh(new THREE.BoxGeometry(.7, .8, .06), mat('#3a2a22')); outDoor.position.set(171.5, .45, 7.76); scene.add(outDoor);
  ui.label('Go inside', new THREE.Vector3(171.5, 1.4, 8.0), { range: 5 });
  return {
    get inside() { return inside(); }, findPath, bounds: { X0, Z0, X1, Z1 },
    get floorName() { return FLOOR_NAME[floorAt(player.x, player.z)]; },
    // centro do andar atual (a câmera se inclina para ele)
    get center() { const [a, b, c, d] = FL[floorAt(player.x, player.z)]; return { x: (a + c) / 2, z: (b + d) / 2 }; },
    targets: [
      { group: outDoor, to: OUT_DOOR, onClick: () => { want = 'in'; } },
      ...(building ? [{ group: building, to: OUT_DOOR, onClick: () => { want = 'in'; } }] : []),
      { group: door, to: EXIT_TO, onClick: () => { want = 'out'; } },
      { group: stairs, to: STAIR_LOW, onClick: () => { if (floorAt(player.x, player.z) === 0) want = 'up'; } },
      { group: down, to: STAIR_TOP, onClick: () => { if (floorAt(player.x, player.z) === 1) want = 'down'; } },
      ...[lift, liftN, liftA].map((l, f) => ({ group: l, to: LIFT_AT[f], onClick: () => { if (inside() && floorAt(player.x, player.z) === f) want = 'lift' + f; } })),
    ],
    update(dt, t) {
      voidG.visible = inside();
      showFloor(inside() ? floorAt(player.x, player.z) : -1);
      if (!inside() && want && want.startsWith('lift')) want = null;
      if (want === 'up' && Math.hypot(player.x - STAIR_LOW.x, player.z - STAIR_LOW.z) < .7) { want = null; go(STAIR_TOP.x, STAIR_TOP.z, Math.PI / 2); }
      if (want === 'down' && Math.hypot(player.x - STAIR_TOP.x, player.z - STAIR_TOP.z) < .7) { want = null; go(STAIR_LOW.x, STAIR_LOW.z, 0); }
      if (want && want.startsWith('lift')) { const f = +want[4]; if (Math.hypot(player.x - LIFT_AT[f].x, player.z - LIFT_AT[f].z) < .7) { want = null; openLift(f); } }
      if (menuAt && Math.hypot(player.x - menuAt.x, player.z - menuAt.z) > 1.8) closeMenu();
      fire.scale.y = 1 + Math.sin(t * 9) * .12; chand.rotation.y = t * .2;
      if (want === 'in' && Math.hypot(player.x - OUT_DOOR.x, player.z - OUT_DOOR.z) < .7) { want = null; go(IN_SPOT.x + .5, IN_SPOT.z, Math.PI / 2); }
      if (want === 'out' && Math.hypot(player.x - EXIT_TO.x, player.z - EXIT_TO.z) < .9) { want = null; go(OUT_DOOR.x, OUT_DOOR.z + .2, 0); }
    },
  };
}
