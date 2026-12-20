// Bonequinhos arredondados feitos em código (sem modelos externos).
import * as THREE from 'three';
import { at, damp } from './util.js';

const soft = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .78, metalness: 0, ...o });
const mesh = (geo, color, o) => { const m = new THREE.Mesh(geo, soft(color, o)); m.castShadow = true; m.receiveShadow = true; return m; };
const sph = (r, color, o) => mesh(new THREE.SphereGeometry(r, 20, 14), color, o);
const cap = (r, len, color, o) => mesh(new THREE.CapsuleGeometry(r, len, 5, 14), color, o);

/**
 * opts: skin, hair, eyes, hairStyle ('short'|'bob'|'long'|'bald'), shirt, pants, shoes,
 *       stubble (cor), mustache (cor), glasses, skirt (cor), blush, bigSmile, backpack (cor), scale
 */
export function createPerson(o = {}) {
  const skin = o.skin || '#e3b590', hair = o.hair || '#3a2a20', shirt = o.shirt || '#f6f5f0';
  const root = new THREE.Group(), skinParts = [], winter = [], legMeshes = [], tops = [], swim = [];
  const body = new THREE.Group(); root.add(body);

  // pernas
  const shoes = [], coatParts = []; let scarfRef = null;
  const legs = [-1, 1].map(sx => {
    const pivot = at(new THREE.Group(), sx * .085, .3, 0, body);
    legMeshes.push(at(cap(.07, .13, o.pants || '#3f5d86'), 0, -.12, 0, pivot));
    const shoe = at(sph(.085, o.shoes || '#2c2f36'), 0, -.255, .035, pivot); shoe.scale.set(.95, .6, 1.45); shoes.push(shoe);
    return pivot;
  });
  const skirt = o.skirt ? at(mesh(new THREE.CylinderGeometry(.15, .25, .22, 16), o.skirt), 0, .31, 0, body) : null;

  // tronco (formato de feijãozinho)
  const torso = at(cap(.17, .13, shirt), 0, .46, 0, body); torso.scale.set(1.1, 1, .8); tops.push(torso);
  if (o.swim) { // roupa de banho (escondida até deitar na praia): sunga/short, e a parte de cima do biquíni
    const tr = at(mesh(new THREE.CylinderGeometry(.185, .19, o.bikini ? .1 : .17, 16), o.swim), 0, o.bikini ? .33 : .31, 0, body); tr.scale.z = .82; swim.push(tr);
    if (o.bikini) { const tp = at(mesh(new THREE.CylinderGeometry(.192, .192, .09, 16), o.swim), 0, .53, 0, body); tp.scale.z = .82; swim.push(tp); }
    for (const m of swim) m.visible = false;
  }

  // braços (pivô no ombro)
  const arms = [-1, 1].map(sx => {
    const pivot = at(new THREE.Group(), sx * .235, .6, 0, body);
    tops.push(at(cap(.062, .05, shirt), 0, -.05, 0, pivot));
    skinParts.push(at(cap(.048, .14, skin), 0, -.17, 0, pivot), at(sph(.058, skin), 0, -.3, 0, pivot));
    if (o.coat) { const sl = at(cap(.066, .2, o.coat), 0, -.13, 0, pivot); sl.visible = false; winter.push(sl); coatParts.push(sl); }
    return pivot;
  });
  // câmera fotográfica na mão (aparece na pose 'photo')
  const camera = new THREE.Group();
  camera.add(mesh(new THREE.BoxGeometry(.17, .11, .08), '#22252c')); const lens = mesh(new THREE.CylinderGeometry(.04, .045, .07, 12), '#5a6272'); lens.rotation.x = Math.PI / 2; lens.position.z = .07; camera.add(lens);
  camera.position.set(0, -.36, .05); camera.rotation.x = 1.9; camera.visible = false; arms[0].add(camera);   // mão direita (a esquerda segura a Tata)

  if (o.backpack) { const b = at(cap(.13, .1, o.backpack), 0, .47, -.19, body); b.scale.set(1.15, 1, .7); }

  // cabeça
  const R = .235, cy = .21;
  const head = at(new THREE.Group(), 0, .63, 0, body);
  const skull = at(sph(R, skin), 0, cy, 0, head); skull.scale.set(1, .96, .95); skinParts.push(skull);
  if (o.coat) { // roupa de frio da Europa: sobretudo, cachecol e óculos escuros (escondidos até precisar)
    const c = at(cap(.19, .3, o.coat), 0, .4, 0, body); c.scale.set(1.13, 1, .88);
    const sc = at(mesh(new THREE.TorusGeometry(.13, .05, 8, 16), o.scarf || '#c9483a'), 0, .64, 0, body); sc.rotation.x = Math.PI / 2;
    const gl = new THREE.Group();
    for (const sx of [-1, 1]) { const l = at(sph(.052, '#14161c', { roughness: .25 }), sx * .088, cy + .02, .2, gl); l.scale.set(1.1, .85, .45); }
    at(mesh(new THREE.BoxGeometry(.1, .018, .02), '#14161c'), 0, cy + .035, .215, gl); head.add(gl);
    for (const m of [c, sc, gl]) { m.visible = false; winter.push(m); }
    coatParts.push(c); scarfRef = sc;
  }
  const eyes = [-1, 1].map(sx => { const e = at(sph(.03, o.eyes || '#3a2417', { roughness: .3 }), sx * .088, cy + .02, .203, head); e.scale.set(1, 1.25, .5); return e; });
  for (const sx of [-1, 1]) { const b = at(cap(.012, .055, hair), sx * .088, cy + .09, .198, head); b.rotation.z = Math.PI / 2 + sx * .12; }
  at(sph(.032, new THREE.Color(skin).offsetHSL(0, .02, -.045).getStyle()), 0, cy - .035, .222, head);
  if (o.stubble) { // barba curta por fazer: sombra arredondada no queixo e no maxilar
    const j = mesh(new THREE.SphereGeometry(R * 1.015, 20, 12, 0, Math.PI * 2, Math.PI * .6, Math.PI * .4), o.stubble);
    j.castShadow = false; j.scale.set(1, .96, .95); at(j, 0, cy, 0, head);
  }
  // sorriso
  const smile = new THREE.Mesh(new THREE.TorusGeometry(o.bigSmile ? .07 : .05, .013, 6, 12, Math.PI), soft('#6a2a2a'));
  smile.rotation.z = Math.PI; smile.rotation.x = .25; at(smile, 0, cy - .075, .21, head);
  if (o.bigSmile) { const t = at(sph(.06, '#ffffff', { roughness: .4 }), 0, cy - .098, .192, head); t.scale.set(1, .38, .45); }
  if (o.freckles) for (const [fx, fy] of [[.1, -.03], [.135, -.045], [.165, -.025], [.125, -.012]]) for (const sx of [-1, 1]) {
    const a = sx * fx / R, f = at(sph(.009, '#b9806a'), Math.sin(a) * R * 1.005, cy + fy, Math.cos(a) * R * .95, head); f.castShadow = false;
  }
  if (o.blush) for (const sx of [-1, 1]) { const b = at(sph(.04, '#f2a0a0'), sx * .145, cy - .05, .165, head); b.scale.set(1, .6, .4); }
  if (o.mustache) { const m = at(cap(.02, .12, o.mustache), 0, cy - .06, .225, head); m.rotation.z = Math.PI / 2; }
  if (o.glasses) for (const sx of [-1, 1]) at(mesh(new THREE.TorusGeometry(.05, .01, 6, 14), '#22252c'), sx * .088, cy + .02, .22, head);

  // fone de ouvido (aparece quando a playlist está tocando)
  const phones = new THREE.Group(); phones.visible = false; head.add(phones);
  { const band = mesh(new THREE.TorusGeometry(R * 1.2, .045, 8, 20, Math.PI), o.phones || '#1db954'); band.position.set(0, cy, -.01); phones.add(band);
    for (const sx of [-1, 1]) { const cup = at(sph(.13, o.phones || '#1db954'), sx * R * 1.12, cy - .01, -.01, phones); cup.scale.set(.6, 1.1, 1.1); const dot = at(sph(.07, '#f2f2f2'), sx * R * 1.22, cy - .01, -.01, phones); dot.scale.set(.5, 1, 1); } }

  // cabelo: uma calota por cima da cabeça, inclinada para trás para aparecer a testa
  const st = o.hairStyle || 'short';
  if (st !== 'bald') {
    const top = mesh(new THREE.SphereGeometry(R * 1.07, 20, 12, 0, Math.PI * 2, 0, Math.PI * (st === 'short' ? .43 : .47)), hair);
    top.scale.set(1, 1, .97); top.rotation.x = st === 'short' ? -.5 : -.32; at(top, 0, cy + .005, -.005, head);
    if (st === 'short') { const q = at(sph(.1, hair), .02, cy + .2, .08, head); q.scale.set(1.5, .55, 1); }           // topete discreto
    else {
      const len = st === 'long' ? .5 : .28;                                                                        // cabelo caindo atrás e dos lados
      const back = at(cap(.2, len, hair), 0, cy - len / 2 + .02, -.09, head); back.scale.set(1.14, 1, .62);
      const fr = at(sph(.12, hair), 0, cy + .15, .13, head); fr.scale.set(1.7, .5, .8);                             // franja
    }
  }

  if (o.hat) { // chapéu de turista
    at(mesh(new THREE.CylinderGeometry(.29, .29, .025, 18), o.hat), 0, cy + .16, 0, head);
    const dome = at(sph(.2, o.hat), 0, cy + .17, 0, head); dome.scale.set(1, .75, 1);
  }

  root.scale.setScalar(o.scale || 1);

  const baseSkin = new THREE.Color(skin), red = new THREE.Color('#e8604a'), tone = new THREE.Color(skin), shirtColor = new THREE.Color(shirt), pantsColor = new THREE.Color(o.pants || '#3f5d86');
  const P = {
    camera, burn: 0, beach: false, listening: false,
    headphones(on) { P.listening = on; phones.visible = on; },
    // descalço: o tênis vira pezinho (cor da pele, menor)
    barefoot(on) { for (const sh of shoes) { sh.material.color.set(on ? skin : (o.shoes || '#2c2f36')); sh.scale.set(on ? .7 : .95, on ? .5 : .6, on ? 1.1 : 1.45); } },
    outfit(name) {
      for (const m of winter) m.visible = name === 'europe' || (name === 'matrix' && m !== scarfRef);
      for (const m of coatParts) m.material.color.set(name === 'matrix' ? '#121316' : (o.coat || '#2f3a4f'));
      P.beach = name === 'beach'; for (const m of swim) m.visible = P.beach; if (skirt) skirt.visible = !P.beach;
      P.sunburn(P.burn);
    },
    // k: 0 normal, 1 bem vermelhinho. De roupa de banho, o tronco e as pernas também são pele.
    sunburn(k) {
      P.burn = k; tone.copy(baseSkin).lerp(red, k);
      for (const m of skinParts) m.material.color.copy(tone);
      for (const m of tops) m.material.color.copy(P.beach && swim.length ? tone : shirtColor);
      for (const m of legMeshes) m.material.color.copy(P.beach && swim.length ? tone : pantsColor);
    },
    root, head, arms, legs, body, phase: Math.random() * 6, pose: 'none', t: Math.random() * 10, blink: 2 + Math.random() * 3,
    /** speed: 0 parado, 1 andando, >1 correndo */
    update(dt, speed = 0) {
      P.t += dt; P.phase += dt * (7 + speed * 3.5) * Math.min(speed, 1.6);
      const sw = Math.sin(P.phase) * .75 * Math.min(speed, 1.3);
      const seated = P.pose === 'sit' || P.pose === 'play';   // sentado: pernas para a frente
      const ped = P.pose === 'bike' ? Math.sin(P.t * (speed > .05 ? 11 : 0)) * .45 : 0;   // pedalando
      legs[0].rotation.x = damp(legs[0].rotation.x, P.pose === 'bike' ? -1.0 + ped : seated ? -1.45 : sw, 18, dt);
      legs[1].rotation.x = damp(legs[1].rotation.x, P.pose === 'bike' ? -1.0 - ped : seated ? -1.45 : -sw, 18, dt);
      const bob = speed > .05 ? Math.abs(Math.sin(P.phase)) * .045 : Math.sin(P.t * 2.2) * .008;
      body.position.y = damp(body.position.y, bob, 20, dt);
      body.rotation.z = damp(body.rotation.z, speed > .05 ? Math.sin(P.phase) * .04 : 0, 12, dt);

      let ax = [-sw * .9, sw * .9], az = [0, 0], hx = 0;
      if (P.pose === 'hug') { ax = [-1.35, -1.35]; az = [.55, -.55]; hx = .12; }
      else if (P.pose === 'bike') { ax = [-1.15, -1.15]; az = [.15, -.15]; }
      else if (P.pose === 'punch') { ax = [-1.6, -.5]; az = [0, -.2]; }
      else if (P.pose === 'wave') { az[1] = 2.55 + Math.sin(P.t * 13) * .32; ax[1] = 0; hx = -.05; }
      else if (P.pose === 'holdR') { az[1] = .6; ax[1] = sw * .25; }      // de mãos dadas (braço do lado +x)
      else if (P.pose === 'holdL') { az[0] = -.6; ax[0] = -sw * .25; }
      else if (P.pose === 'photo') { ax[0] = -1.9; az[0] = .3; hx = -.08; if (P.holding) { az[1] = .6; ax[1] = 0; } }   // câmera na mão direita; a esquerda continua segurando a Tata
      else if (P.pose === 'eatR') { ax[0] = -2.25 + Math.sin(P.t * 9) * .18; az[0] = .5; if (P.holding) { az[1] = .6; ax[1] = 0; } }   // come com a direita
      else if (P.pose === 'eatL') { ax[1] = -2.25 + Math.sin(P.t * 9) * .18; az[1] = -.5; if (P.holding) { az[0] = -.6; ax[0] = 0; } }   // come com a esquerda
      else if (P.pose === 'play') { ax = [-1.15 + Math.sin(P.t * 11) * .08, -1.15 + Math.cos(P.t * 13) * .08]; az = [.35, -.35]; }   // controle na mão
      else if (P.pose === 'talk') { ax[1] = -1.1 + Math.sin(P.t * 6) * .12; hx = Math.sin(P.t * 9) * .04; }
      for (let i = 0; i < 2; i++) {
        arms[i].rotation.x = damp(arms[i].rotation.x, ax[i], 14, dt);
        arms[i].rotation.z = damp(arms[i].rotation.z, az[i], 14, dt);
      }
      head.rotation.x = damp(head.rotation.x, hx + (P.listening ? Math.sin(P.t * 7.5) * .09 : 0), 10, dt);
      head.rotation.z = damp(head.rotation.z, P.listening ? Math.sin(P.t * 3.75) * .1 : 0, 10, dt);   // balança a cabeça no ritmo
      camera.visible = P.pose === 'photo';

      P.blink -= dt;
      const closed = P.blink < .1;
      for (const e of eyes) e.scale.y = closed ? .15 : 1;
      if (P.blink < 0) P.blink = 2 + Math.random() * 4;
    },
  };
  return P;
}

export const LOOKS = {
  angelo: { skin: '#dfae88', hair: '#3b2a20', eyes: '#3a2417', hairStyle: 'short', stubble: '#c0947a', shirt: '#f7f6f1', pants: '#3f5d86', shoes: '#30333b', bigSmile: true, coat: '#2f3a4f', scarf: '#c9483a', swim: '#2f6fa8' },
  // família (visual genérico de propósito). Alturas: pai > Angelo > irmã > Tata > mãe
  mom: { skin: '#f3d3bd', hair: '#6b4630', hairStyle: 'bob', shirt: '#e8785e', skirt: '#e8785e', pants: '#f3d3bd', shoes: '#8a4b3a', blush: true, scale: .86 },
  dad: { skin: '#d8a884', hair: '#4a3526', eyes: '#4f9a52', hairStyle: 'short', shirt: '#4b7fb8', pants: '#b59d74', shoes: '#4a3a2c', scale: 1.08 },
  sister: { skin: '#e9c1a3', hair: '#ecc866', hairStyle: 'long', shirt: '#5fb3a8', pants: '#5a7fb0', shoes: '#f4f4f4', blush: true, scale: .95 },
  tata: { phones: '#f28dbb', skin: '#f3d3bd', hair: '#3a2820', eyes: '#3a2417', hairStyle: 'long', freckles: true, coat: '#b9895a', scarf: '#f3efe4', swim: '#7b1f3a', bikini: true, shirt: '#7b1f3a', skirt: '#7b1f3a', pants: '#f3d3bd', shoes: '#2c2226', scale: .9 },
  student: { skin: '#e0b08c', hair: '#2e2420', hairStyle: 'short', shirt: '#ffffff', pants: '#2f4f8a', shoes: '#d94f4f', backpack: '#e0503f', blush: true, scale: .68 },
};
