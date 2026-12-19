// Bonequinhos low-poly feitos em código (sem modelos externos).
import * as THREE from 'three';
import { box, at, mat, damp } from './util.js';

/**
 * opts: skin, hair, hairStyle ('short'|'bob'|'long'|'ponytail'|'bald'), shirt, pants, shoes,
 *       stubble (cor) , mustache (cor), glasses, skirt (cor), blush, bigSmile, backpack (cor), scale
 */
export function createPerson(o = {}) {
  const skin = o.skin || '#e3b590', hair = o.hair || '#3a2a20';
  const root = new THREE.Group();
  const body = new THREE.Group(); root.add(body);

  // pernas
  const legs = [-1, 1].map(sx => {
    const pivot = at(new THREE.Group(), sx * .085, .3, 0, body);
    at(box(.135, .25, .15, o.pants || '#3f5d86', .03), 0, -.12, 0, pivot);
    at(box(.145, .08, .22, o.shoes || '#2c2f36', .03), 0, -.26, .03, pivot);
    return pivot;
  });
  if (o.skirt) at(box(.42, .2, .3, o.skirt, .05), 0, .3, 0, body);

  // tronco
  at(box(.38, .34, .24, o.shirt || '#f6f5f0', .06), 0, .47, 0, body);

  // braços (pivô no ombro)
  const arms = [-1, 1].map(sx => {
    const pivot = at(new THREE.Group(), sx * .24, .6, 0, body);
    at(box(.115, .13, .14, o.shirt || '#f6f5f0', .04), 0, -.05, 0, pivot);
    at(box(.09, .2, .105, skin, .035), 0, -.2, 0, pivot);
    return pivot;
  });

  if (o.backpack) at(box(.3, .3, .14, o.backpack, .05), 0, .47, -.18, body);

  // cabeça
  const head = at(new THREE.Group(), 0, .63, 0, body);
  at(box(.42, .4, .38, skin, .09), 0, .2, 0, head);
  const eyes = [-1, 1].map(sx => at(box(.05, .075, .03, o.eyes || '#3a2417', .012), sx * .09, .22, .185, head));
  for (const sx of [-1, 1]) at(box(.1, .024, .03, hair), sx * .09, .295, .185, head);
  at(box(.055, .07, .05, new THREE.Color(skin).offsetHSL(0, 0, -.05).getStyle(), .02), 0, .17, .195, head);
  // sorriso
  const smile = new THREE.Mesh(new THREE.TorusGeometry(o.bigSmile ? .075 : .055, .014, 4, 8, Math.PI), mat('#6a2a2a'));
  smile.rotation.z = Math.PI; at(smile, 0, .125, .192, head);
  if (o.bigSmile) at(box(.1, .028, .012, '#ffffff'), 0, .105, .194, head);
  if (o.blush) for (const sx of [-1, 1]) at(box(.06, .035, .012, '#f2a0a0'), sx * .145, .15, .188, head);

  if (o.stubble) { // barba curta por fazer: sombra no queixo, no bigode e na lateral do rosto
    at(box(.26, .06, .02, o.stubble), 0, .045, .186, head);
    at(box(.17, .022, .02, o.stubble), 0, .152, .192, head);
    for (const sx of [-1, 1]) {
      at(box(.05, .1, .02, o.stubble), sx * .15, .075, .186, head);
      at(box(.02, .15, .3, o.stubble), sx * .207, .085, .02, head);
    }
  }
  if (o.mustache) at(box(.18, .04, .03, o.mustache, .012), 0, .15, .195, head);
  if (o.glasses) {
    for (const sx of [-1, 1]) at(box(.11, .1, .02, '#22252c', .02, { transparent: true, opacity: .55 }), sx * .09, .22, .2, head);
    at(box(.07, .02, .02, '#22252c'), 0, .235, .2, head);
  }

  // cabelo
  const st = o.hairStyle || 'short';
  if (st !== 'bald') {
    at(box(.45, .12, .37, hair, .05), 0, .385, -.03, head);               // topo
    at(box(.45, .3, .1, hair, .04), 0, .27, -.165, head);                  // nuca
    for (const sx of [-1, 1]) at(box(.04, .13, .26, hair, .015), sx * .205, .315, -.03, head);
  }
  if (st === 'short') at(box(.34, .06, .16, hair, .03), .02, .44, .02, head); // topete discreto
  if (st === 'bob' || st === 'long' || st === 'ponytail') {
    const len = st === 'long' ? .62 : st === 'bob' ? .4 : .3;
    at(box(.46, len, .1, hair, .04), 0, .42 - len / 2, -.175, head);
    if (st !== 'ponytail') for (const sx of [-1, 1]) at(box(.06, len - .08, .26, hair, .025), sx * .215, .4 - (len - .08) / 2, -.04, head);
    at(box(.4, .06, .05, hair, .02), 0, .345, .175, head); // franjinha
  }
  if (st === 'ponytail') { const tail = at(box(.12, .34, .12, hair, .05), 0, .2, -.27, head); tail.rotation.x = .35; }

  root.scale.setScalar(o.scale || 1);

  const P = {
    root, head, arms, legs, body, phase: Math.random() * 6, pose: 'none', t: Math.random() * 10, blink: 2 + Math.random() * 3,
    /** speed: 0 parado, 1 andando, >1 correndo */
    update(dt, speed = 0) {
      P.t += dt; P.phase += dt * (7 + speed * 3.5) * Math.min(speed, 1.6);
      const sw = Math.sin(P.phase) * .75 * Math.min(speed, 1.3);
      legs[0].rotation.x = damp(legs[0].rotation.x, sw, 18, dt);
      legs[1].rotation.x = damp(legs[1].rotation.x, -sw, 18, dt);
      const bob = speed > .05 ? Math.abs(Math.sin(P.phase)) * .045 : Math.sin(P.t * 2.2) * .008;
      body.position.y = damp(body.position.y, bob, 20, dt);
      body.rotation.z = damp(body.rotation.z, speed > .05 ? Math.sin(P.phase) * .04 : 0, 12, dt);

      let ax = [-sw * .9, sw * .9], az = [0, 0], hx = 0;
      if (P.pose === 'hug') { ax = [-1.35, -1.35]; az = [.55, -.55]; hx = .12; }
      else if (P.pose === 'wave') { az[1] = 2.55 + Math.sin(P.t * 13) * .32; ax[1] = 0; hx = -.05; }
      else if (P.pose === 'talk') { ax[1] = -1.1 + Math.sin(P.t * 6) * .12; hx = Math.sin(P.t * 9) * .04; }
      for (let i = 0; i < 2; i++) {
        arms[i].rotation.x = damp(arms[i].rotation.x, ax[i], 14, dt);
        arms[i].rotation.z = damp(arms[i].rotation.z, az[i], 14, dt);
      }
      head.rotation.x = damp(head.rotation.x, hx, 10, dt);

      P.blink -= dt;
      const closed = P.blink < .1;
      for (const e of eyes) e.scale.y = closed ? .15 : 1;
      if (P.blink < 0) P.blink = 2 + Math.random() * 4;
    },
  };
  return P;
}

export const LOOKS = {
  angelo: { skin: '#dfae88', hair: '#3b2a20', eyes: '#3a2417', hairStyle: 'short', stubble: '#a67c63', shirt: '#f7f6f1', pants: '#3f5d86', shoes: '#30333b', bigSmile: true },
  // família: visual genérico por enquanto (pendente com o Angelo)
  mom: { skin: '#e6b995', hair: '#6b4630', hairStyle: 'bob', shirt: '#e8785e', skirt: '#e8785e', pants: '#e6b995', shoes: '#8a4b3a', blush: true, scale: .95 },
  dad: { skin: '#dcaa84', hair: '#9a9a9a', hairStyle: 'short', mustache: '#8a8a8a', glasses: true, shirt: '#4b7fb8', pants: '#b59d74', shoes: '#4a3a2c', scale: 1.04 },
  sister: { skin: '#e3b590', hair: '#4a3223', hairStyle: 'ponytail', shirt: '#f0c64d', pants: '#5a7fb0', shoes: '#f4f4f4', blush: true, scale: .93 },
  student: { skin: '#e0b08c', hair: '#2e2420', hairStyle: 'short', shirt: '#ffffff', pants: '#2f4f8a', shoes: '#d94f4f', backpack: '#e0503f', blush: true, scale: .68 },
};
