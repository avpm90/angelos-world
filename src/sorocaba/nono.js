// Nono, o bichinho de pelúcia do casal, morando no apartamento de Sorocaba.
// Passeia sozinho pela casa; quando o Angelo entra, corre até ele ("luv u"), cumprimenta a Tata
// se ela vier junto ("luv u" de novo), solta um coraçãozinho e segue os dois pela casa. Clicar nele: pulinho e "luv u".
import * as THREE from 'three';
import { at, mat, angleLerp } from '../util.js';
import { sfx } from '../audio/audio.js';

const TEAL = '#6CB9C6', CREAM = '#F3EEDF', PINK = '#F5A3B5', INK = '#2B2B3A';

export function buildNono() {
  const g = new THREE.Group(), body = new THREE.Group(); g.add(body);
  const sph = (r, c, w = 14, h = 10) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, w, h), mat(c)); m.castShadow = true; return m; };
  at(sph(.2, TEAL), 0, .19, 0, body).scale.set(1.08, .92, .9);                       // corpo redondinho
  at(sph(.165, CREAM), 0, .17, .07, body).scale.set(1, .86, .72);                     // rosto creme grande, quase a frente toda
  const ears = [-1, 1].map(s => { const e = at(new THREE.Group(), s * .12, .32, -.02, body); const c = new THREE.Mesh(new THREE.ConeGeometry(.07, .13, 6), mat(TEAL)); c.castShadow = true; c.scale.z = .6; at(c, 0, .06, 0, e); e.rotation.z = -s * .35; return e; });   // orelhinhas triangulares
  for (const s of [-1, 1]) at(sph(.026, PINK, 8, 6), s * .09, .16, .185, body).scale.set(1, .8, .4);   // bochechas
  for (const s of [-1, 1]) { const eye = new THREE.Mesh(new THREE.TorusGeometry(.02, .006, 4, 10, Math.PI), mat(INK)); at(eye, s * .05, .2, .19, body); }   // olhinhos fechados de felicidade
  const smile = new THREE.Mesh(new THREE.TorusGeometry(.022, .005, 4, 10, Math.PI), mat(INK)); smile.rotation.z = Math.PI; at(smile, 0, .165, .192, body);
  for (const s of [-1, 1]) at(sph(.045, TEAL, 8, 6), s * .09, .025, .04, body).scale.set(1, .6, 1.3);  // pezinhos
  return { g, body, ears };
}

export function setupNono({ scene, ui, player, girl, inside, findPath }) {
  const n = buildNono(); scene.add(n.g);
  const N = { x: 12.2, z: 95.6, heading: 0, path: null, state: 'wander', t: 0, wait: 1.5, hop: 0, repath: 0, y: 0, up: 0 };
  // onde ele sobe quando os dois deitam ou sentam: chão perto (g) e o lugar em cima (p, altura y, de frente para h)
  const perchFor = (L) => {
    if (!L) return null;
    if (L.bed) return { g: { x: 10.3, z: 90.95 }, p: { x: 10.3, z: 89.25 }, y: .5, h: 0 };
    if (L.sofa) return { g: { x: 12.6, z: 98.9 }, p: { x: 12.65, z: 99.75 }, y: .5, h: Math.PI };
    if (L.tata) return L.tata.walk ? null : { g: { x: 14.65, z: 90.95 }, p: { x: 14.95, z: 89.25 }, y: .44, h: 0 };
    if (Math.hypot(L.x - 10.8, L.z - 99.15) < .5) return { g: { x: 9.8, z: 97.15 }, p: { x: 9.8, z: 97.7 }, y: .45, h: 0 };
    return null;
  };
  const head = new THREE.Vector3();
  const headPos = () => head.set(N.x, .75 + N.y, N.z);
  const say = (txt) => { ui.bubble(txt, headPos, { hold: 1.8, speed: 0 }); };
  const withTata = () => girl && girl.state === 'with' && girl.npc.scale === 1;
  let wasInside = false, greetStep = 0;

  const walkTo = (x, z) => { N.path = findPath(N.x, N.z, x, z); };
  // desce da cama/sofá/cadeira num pulinho, de volta ao chão de onde subiu
  const climbDown = () => { N.down = { fx: N.x, fz: N.z, fy: N.y, tx: (N.ground || N).x, tz: (N.ground || N).z, k: 0 }; N.up = 0; N.hop = .5; N.path = null; };
  const step = (dt, speed) => {
    if (!N.path || !N.path.length) return false;
    const p = N.path[0], dx = p.x - N.x, dz = p.z - N.z, d = Math.hypot(dx, dz);
    if (d < .06) { N.path.shift(); return !!N.path.length; }
    const s = Math.min(d, speed * dt); N.x += dx / d * s; N.z += dz / d * s;
    N.heading = angleLerp(N.heading, Math.atan2(dx, dz), Math.min(1, dt * 10));
    return true;
  };
  // ponto atrás do Angelo (ou do lado do sofá/cama quando ele está deitado ou sentado)
  const followSpot = () => {
    const L = player.lying;
    if (L) return { x: (L.x + (L.mx ?? L.x)) / 2 - .9, z: L.z + .7 };
    return { x: player.x - Math.sin(player.heading) * .75 - .45, z: player.z - Math.cos(player.heading) * .75 + .2 };
  };

  return {
    target: { group: n.g, to: null, onClick: () => { N.hop = .6; sfx.pop(); say('luv u'); } },
    get state() { return N.state; },
    get pos() { return N; }, headPos,
    update(dt, t) {
      const isIn = inside();
      n.g.visible = true;
      // chegou em casa: o Nono corre para cumprimentar
      if (isIn && !wasInside) { N.state = 'greet'; greetStep = 0; N.repath = 0; }
      if (!isIn && wasInside) { N.state = 'wander'; N.path = null; N.wait = 1; }
      wasInside = isIn;

      let moving = false;
      if (N.down) {
        const D = N.down; D.k = Math.min(1, D.k + dt * 2.5);
        N.x = D.fx + (D.tx - D.fx) * D.k; N.z = D.fz + (D.tz - D.fz) * D.k; N.y = D.fy * (1 - D.k);
        if (D.k >= 1) N.down = null;
        moving = true;
      } else       if (N.state === 'wander') {
        if (N.path && N.path.length) moving = step(dt, .9);
        else if ((N.wait -= dt) <= 0) { N.wait = 2 + Math.random() * 3; walkTo(6 + Math.random() * 11, 89 + Math.random() * 11); }
      } else if (N.state === 'greet') {
        const d = Math.hypot(player.x - N.x, player.z - N.z);
        if ((N.repath -= dt) <= 0) { N.repath = .4; walkTo(player.x, player.z + .5); }
        if (d > .8 && (d > 1.8 || (N.path && N.path.length))) moving = step(dt, 2.4);
        else {
          N.heading = angleLerp(N.heading, Math.atan2(player.x - N.x, player.z - N.z), Math.min(1, dt * 10));
          if (greetStep === 0) { greetStep = 1; N.t = 0; N.hop = .6; sfx.heart(); say('luv u'); }
          N.t += dt;
          if (greetStep === 1 && N.t > 1.9) { if (withTata()) { greetStep = 2; N.t = 0; N.hop = .6; sfx.heart(); say('luv u'); } else greetStep = 3; }
          if (greetStep === 2 && N.t > 1.9) greetStep = 3;
          if (greetStep === 3) { N.state = 'follow'; N.path = null; }
        }
      } else if (N.state === 'follow' && perchFor(player.lying)) {
        // vai até o pé da cama / sofá / cadeira e sobe num pulinho
        const P = perchFor(player.lying);
        const key = P.p.x + ',' + P.p.z;
        if (N.up > 0 && N.perch !== key) climbDown();
        N.perch = key;
        if (N.up <= 0) {
          const d = Math.hypot(P.g.x - N.x, P.g.z - N.z);
          if (d > .12) { if ((N.repath -= dt) <= 0) { N.repath = .5; walkTo(P.g.x, P.g.z); } moving = step(dt, 2) || d > .3; if ((!N.path || !N.path.length) && d < .5) { const s = Math.min(d, 2 * dt); N.x += (P.g.x - N.x) / d * s; N.z += (P.g.z - N.z) / d * s; } }
          else { N.up = .001; N.hop = .6; N.from = { x: N.x, z: N.z }; N.ground = { x: P.g.x, z: P.g.z }; sfx.pop(); }
        } else {
          N.up = Math.min(1, N.up + dt * 2.2);
          const k = N.up; N.x = N.from.x + (P.p.x - N.from.x) * k; N.z = N.from.z + (P.p.z - N.from.z) * k; N.y = P.y * Math.min(1, k * 1.4);
          N.heading = angleLerp(N.heading, P.h, Math.min(1, dt * 8));
        }
      } else if (N.state === 'follow') {
        if (N.up > 0) climbDown();   // desce quando eles levantam
        const f = followSpot(), d = Math.hypot(f.x - N.x, f.z - N.z);
        if (d > .35 && (N.repath -= dt) <= 0) { N.repath = .5; walkTo(f.x, f.z); }
        if (d > .2) moving = step(dt, d > 2 ? 2.6 : 1.7);
        else N.heading = angleLerp(N.heading, Math.atan2(player.x - N.x, player.z - N.z), Math.min(1, dt * 6));
      }

      // pulinho, passinhos e orelhas balançando
      N.hop = Math.max(0, N.hop - dt);
      const jump = N.hop > 0 ? Math.sin((1 - N.hop / .6) * Math.PI) * .22 : 0;
      const bob = moving ? Math.abs(Math.sin(t * 13)) * .05 : Math.sin(t * 2.4) * .008;
      n.g.position.set(N.x, .1 + N.y + bob + jump, N.z); n.g.rotation.y = N.heading;
      n.body.rotation.z = moving ? Math.sin(t * 13) * .08 : 0;
      n.body.scale.set(1 + (moving ? 0 : Math.sin(t * 2.4) * .02), 1 - (moving ? 0 : Math.sin(t * 2.4) * .02), 1);
      n.ears.forEach((e, i) => { e.rotation.x = Math.sin(t * (moving ? 13 : 2.4) + i) * (moving ? .25 : .06); });
    },
  };
}
