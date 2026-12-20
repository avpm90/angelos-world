// São Paulo: Pizza Tomate (motoca), aeroporto (aviãozinho) e a Tata. Ver roteiro-animacoes.md.
import * as THREE from 'three';
import { LOOKS } from '../person.js';
import { npc } from '../barueri/index.js';
import { buildAirport, buildPlane, buildPizzaria, buildMoto } from './build.js';
import { buildHeart } from '../barueri/build.js';
import { walkable } from '../world/map.js';
import { angleLerp, clamp } from '../util.js';
import { sfx } from '../audio/audio.js';

export function setupSaoPaulo({ scene, ui, player }) {
  const airport = buildAirport(scene), pizza = buildPizzaria(scene);
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

  /* ================= Aeroporto: aviãozinho na pista + portão de embarque ================= */
  const plane = buildPlane(); plane.position.set(19.5, 0, 42); plane.rotation.y = -Math.PI / 2; scene.add(plane);
  let gateSaid = false, propSpin = 3;
  const air = { update(dt, t) {
    const d = dist(player, airport.gatePos);
    airport.beacon.material.emissiveIntensity = Math.sin(t * 5) > .3 ? 1.6 : .15;
    airport.sock.rotation.y = Math.sin(t * 1.7) * .35;
    // os voos ficam em src/islands/index.js
    if (d > 4) gateSaid = false;
  } };

  /* ================= Tata: encontra o bonequinho e os dois seguem de mãos dadas ================= */
  const spot = { x: 10.6, z: 50.5 };
  const tata = npc(scene, LOOKS.tata, spot.x, spot.z);
  const invite = buildHeart(); invite.scale.setScalar(.22); scene.add(invite);
  const heart = buildHeart(); heart.visible = false; scene.add(heart);
  let ts = 'wait', tt = 0;
  const girl = {
    get state() { return ts; }, npc: tata,
    luv() { if (tata.scale < 1 || (girl.bubble && ui.items.includes(girl.bubble))) return; sfx.heart(); girl.bubble = ui.bubble('luv u', () => tata.headPos, { hold: 1.6, speed: 0 }); },
    update(dt, t, cam) {
      tt += dt;
      invite.visible = ts === 'wait';
      invite.position.set(tata.x, 1.6 + Math.sin(t * 3) * .08, tata.z); invite.rotation.y = t * 2;
      if (ts === 'wait') {
        tata.person.pose = dist(player, tata) < 5 ? 'wave' : 'none';
        if (dist(player, tata) < 7) tata.faceTo(player, dt); else tata.face(0, dt, 4);
        if (player.enabled && dist(player, tata) < 1.3) { ts = 'with'; tt = 0; sfx.heart(); heart.visible = true; }
      } else if (ts === 'with' && girl.fightPos) {
        // modo Matrix: solta a mão dele e vai brigar com o agente dela
        const F = girl.fightPos; tata.tilt = 0; tata.lift = 0; tata.person.holding = player.person.holding = false;
        if (Math.hypot(F.x - tata.x, F.z - tata.z) > .9) tata.moveTo(F.x, F.z, 2.6, dt); else tata.faceTo(F, dt);
        if (tata.person.pose !== 'punch') tata.person.pose = 'none';
        tata.update(dt); return;
      } else if (ts === 'with' && girl.walk) {
        tata.tilt = 0; tata.lift = 0; tata.person.pose = 'none'; tata.person.holding = player.person.holding = false;
        tata.moveTo(girl.walk.x, girl.walk.z, 2.4, dt); tata.update(dt); return;
      } else if (ts === 'with') {
        // anda ao lado dele, de mãos dadas (e entra no ônibus junto)
        if (player.lying && player.lying.tata && player.lying.tata.walk) { const M = player.lying.tata; tata.tilt = 0; tata.lift = 0; tata.person.pose = 'none'; tata.person.holding = player.person.holding = false; tata.moveTo(M.x, M.z, 2.2, dt); tata.update(dt); return; }
        if (player.lying) { const L = player.lying, M = L.tata || {}; { const tx = M.x ?? L.mx ?? L.x + 1.15, tz = M.z ?? L.mz ?? L.z, dd = Math.hypot(tx - tata.x, tz - tata.z), st = Math.min(dd, 2.5 * dt); if (dd > .001) { tata.x += (tx - tata.x) / dd * st; tata.z += (tz - tata.z) / dd * st; } } /* sobe na cama/sofá num passinho, sem pular de lugar */ tata.heading = M.heading ?? L.heading ?? 0; tata.tilt = M.tilt ?? L.tilt ?? -1.25; tata.lift = M.lift ?? L.lift ?? .34; tata.person.pose = M.pose || L.pose || 'none'; if (player.person.pose.startsWith('hold')) player.person.pose = 'none'; tata.update(dt); return; }
        tata.tilt = 0; tata.lift = 0;
        // no abraço da família ela fica na frente dele (embaixo na tela), abraçando também
        if (player.hugSpot && Math.hypot(player.x - player.hugSpot.x, player.z - player.hugSpot.z) < 1) {
          const hx = player.hugSpot.x, hz = player.hugSpot.z + .5;
          if (tata.moveTo(hx, hz, 3.4, dt)) { tata.heading = angleLerp(tata.heading, Math.PI, Math.min(1, dt * 12)); tata.person.pose = player.person.pose === 'hug' ? 'hug' : 'none'; }
          tata.update(dt); return;
        }
        if (player.riding) { tata.scale = 0; tata.x = player.x; tata.z = player.z; tata.update(dt); return; }
        if (tata.scale < 1) { tata.scale = 1; tata.x = player.x + .5; tata.z = player.z; }
        const h = player.heading; let side = 1;
        if (!walkable(player.x + Math.cos(h) * .55, player.z - Math.sin(h) * .55) && walkable(player.x - Math.cos(h) * .55, player.z + Math.sin(h) * .55)) side = -1;
        girl.side = side;   // a Tata fica do lado esquerdo dele (mão esquerda dele na mão dela), a não ser que não tenha chão
        const gap = girl.bike ? .85 : .5, tx = player.x + Math.cos(h) * gap * girl.side, tz = player.z - Math.sin(h) * gap * girl.side;   /* de bike, um pouco mais longe */
        const d = Math.hypot(tx - tata.x, tz - tata.z);
        if (d > .03) { const s = Math.min(d, (d > 1.5 ? 2.6 : Math.max(d * 9, 2)) * dt); tata.x += (tx - tata.x) / d * s; tata.z += (tz - tata.z) / d * s; }
        tata.heading = angleLerp(tata.heading, h, Math.min(1, dt * 12));
        tata.going = player.moving || (d > .15 ? 1 : 0);
        tata.person.pose = girl.treat > 0 ? (girl.side > 0 ? 'eatL' : 'eatR') : girl.side > 0 ? 'holdL' : 'holdR';
        tata.person.holding = player.person.holding = true;
        if (girl.bike) { tata.person.pose = 'bike'; tata.person.holding = player.person.holding = false; tata.lift = .22; }
        if (player.person.pose === 'none' || player.person.pose.startsWith('hold')) player.person.pose = girl.side > 0 ? 'holdR' : 'holdL';
        // ela segue junto pelo mapa todo (decisão do Angelo)
      } else if (ts === 'bye') {
        tata.faceTo(player, dt);
        if (tt > 2.6) { tata.scale = Math.max(0, tata.scale - dt * 5); if (tata.scale === 0) { ts = 'back'; sfx.pop(); } }
      } else if (ts === 'back') {
        if (dist(player, spot) > 9) { tata.x = spot.x; tata.z = spot.z; tata.scale = 1; tata.heading = 0; girl.side = undefined; ts = 'wait'; }
      }
      tata.update(dt);
      if (heart.visible) {
        const k = ts === 'with' ? tt : 9;
        if (k < 1.6) { const pop = Math.min(1, k * 4); heart.scale.setScalar(.3 * (pop + Math.sin(pop * Math.PI) * .35)); heart.position.set((tata.x + player.x) / 2, 1.6 + k * .3, (tata.z + player.z) / 2); heart.quaternion.copy(cam.quaternion); }
        else { heart.scale.multiplyScalar(Math.max(0, 1 - dt * 7)); if (heart.scale.x < .02) heart.visible = false; }
      }
    },
  };

  /* ================= Pizza Tomate: sai uma motoca com pizza, corre pelo mapa e some ================= */
  const moto = buildMoto(); moto.visible = false; scene.add(moto);
  const route = [[10.6, 55.5], [10.6, 53.5], [58.5, 53.5], [58.5, 73.5], [38.6, 73.5]];
  const front = { x: 10.6, z: 55.3 };
  let ps = 'idle', pt = 0, leg = 1, v = 0, eng = null;
  const delivery = {
    get state() { return ps; },
    trigger() { if (ps !== 'idle') return; ps = 'go'; pt = 0; leg = 1; v = 0; moto.visible = true; moto.position.set(route[0][0], 0, route[0][1]); moto.rotation.set(0, Math.PI, 0); moto.scale.setScalar(.05); sfx.meep(); eng = sfx.engine(); },
    update(dt) {
      pt += dt;
      if (ps === 'idle' && player.enabled && dist(player, front) < 1.6) delivery.trigger();
      if (ps === 'go') {
        moto.scale.setScalar(Math.min(1, moto.scale.x + dt * 5));
        const [tx, tz] = route[leg], dx = tx - moto.position.x, dz = tz - moto.position.z, d = Math.hypot(dx, dz);
        const want = Math.atan2(dx, dz), turn = Math.atan2(Math.sin(want - moto.rotation.y), Math.cos(want - moto.rotation.y));
        const max = pt < .5 ? 0 : (leg === 1 ? 3 : 10) * clamp(1 - Math.abs(turn), .35, 1);
        v += (Math.min(max, Math.max(2.5, d * 3)) - v) * Math.min(1, dt * 2.5);
        const s = Math.min(d, v * dt);
        if (d > 0) { moto.position.x += dx / d * s; moto.position.z += dz / d * s; }
        moto.rotation.y = angleLerp(moto.rotation.y, want, Math.min(1, dt * 9));
        moto.rotation.z = clamp(-turn * .5, -.4, .4) * Math.min(1, v / 5);              // deita na curva
        for (const w of moto.userData.wheels) w.rotation.x += s / .17;
        if (d < .25 && ++leg >= route.length) { ps = 'cool'; pt = 0; moto.visible = false; sfx.pop(); eng.stop(); eng = null; }
        if (eng) eng.set(clamp(1 - dist(player, moto.position) / 26, 0, 1), v);
        // a motoca também tem peso: se pegar o bonequinho, dá um tranco e buzina
        const a = moto.rotation.y, fx = Math.sin(a), fz = Math.cos(a), rx = player.x - moto.position.x, rz = player.z - moto.position.z;
        const lz = rx * fx + rz * fz, lx = rx * fz - rz * fx;
        if (Math.abs(lx) < .45 && Math.abs(lz) < .75 && v > 1.5 && player.hop >= 1) {
          let side = lx >= 0 ? 1 : -1;
          if (!walkable(player.x + fz * side * 1.2, player.z - fx * side * 1.2)) side = -side;
          sfx.bump(); sfx.meep(); player.knock(fx * v * .35 + fz * side * 5.5, fz * v * .35 - fx * side * 5.5); v *= .4;
        }
      } else if (ps === 'cool' && pt > 4 && dist(player, front) > 3) ps = 'idle';
    },
  };

  const targets = [
    // clicou na Tata: ela fala "luv u" (junto com o Angelo, ele não sai andando)
    { group: tata.person.root, get to() { return ts === 'with' ? null : spot; }, onClick: () => girl.luv() },
    { group: airport.group, to: { x: 9, z: 49.6 } },
    { group: pizza.group, to: { x: 10.6, z: 55.3 } },
    { group: plane, to: { x: 9, z: 49.6 } },
  ];
  return {
    targets, girl, delivery, plane,
    update(dt, t, cam) { air.update(dt, t); girl.update(dt, t, cam); delivery.update(dt); pizza.update(dt, t, player); },
  };
}
